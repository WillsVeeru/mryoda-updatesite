/* My Health launch bridge (2026-10-07): the member's two Premium testing visits, derived from the
   membership on the account and the orders that carry a visit SKU. No store of its own: a visit is
   "booked" because an order holds `membership:premium-visit-N`, "in progress" because that order's
   sample is at the lab, "ready" because the order completed. The standalone My Health product
   replaces the page later (src/lib/site.ts, MY_HEALTH_HREF); nothing here outlives it. */
import type { User } from "@/context/account.context";
import type { Country } from "@/context/region.context";
import { VISIT2_PLAN_ID, VISIT2_RISK_ID, VISIT2_SURAKSHA_ID, visitIdsOf } from "@/lib/catalog";
import { normalizeMembershipPlanId, planFor, type MembershipPlanId } from "@/lib/membership";
import { COLLECTED_STEP, LAST_STEP, collectionOf, stageOf, statusOf, whenOf, type Order } from "@/lib/orders";

export const PREMIUM_VISITS = 2;
/* decision 2 (7 Oct 2026, "twice a year"): the second visit opens six months after the first one's
   sample was drawn */
export const VISIT_GAP_MONTHS = 6;

export type VisitState = "locked" | "available" | "booked" | "progress" | "ready";
/* why a visit is locked: not on this plan, waiting for the first visit, or inside the six-month gap */
export type VisitLock = "premium" | "after-first" | "gap" | "timing";
export interface Visit {
  n: number;
  state: VisitState;
  lock?: VisitLock;
  availableFrom?: number;
  orderId?: string;
  /* "12 Oct, 7:00 - 9:00 AM", the slot the sample is (or was) drawn in */
  when?: string;
  where?: "home" | "lab";
  forName?: string;
  collectedAt?: number;
  /* India's visit 2 (22 Oct): the risk tests My Health predicts ("risk"), or the Yoda Suraksha Package
     when visit 1 shows no risk ("clear") */
  form?: Visit2Form;
}
export type Visit2Form = "risk" | "clear";
/* the SKU a visit books: India's visit 2 by its form, every other visit its own */
export const visitBookId = (v: Pick<Visit, "n" | "form">): string =>
  v.n === 2 && v.form ? (v.form === "clear" ? VISIT2_SURAKSHA_ID : VISIT2_RISK_ID) : visitIdsOf(v.n)[0];
export type MyHealthTier = "none" | "initial" | "premium" | "panel";
/* the one thing the page asks the member to do next */
export type NowKind = "join" | "upgrade" | "panel" | "book" | "booked" | "progress" | "ready" | "complete";
export interface MyHealthSummary {
  tier: MyHealthTier;
  planId: MembershipPlanId | null;
  planName: string;
  firstName: string;
  startedAt?: number;
  renewsAt?: number;
  visits: Visit[];
  now: { kind: NowKind; visit?: Visit; next?: Visit };
}

/* en-GB spells September "Sept"; the site writes "Sep" */
const trimSept = (s?: string) => s?.replace("Sept", "Sep");

export const addMonths = (ms: number, months: number): number => {
  const d = new Date(ms);
  d.setMonth(d.getMonth() + months);
  return d.getTime();
};
/* checkout stores collection dates as YYYY-MM-DD; demo orders carry "8 Jul" (no year), which is left alone */
const isoToMs = (d?: string): number | undefined => {
  const m = d ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(d) : null;
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])).getTime() : undefined;
};

/* the live order for visit N: the newest one that was not cancelled (orders are stored newest-first,
   so a cancelled visit simply frees the slot for a new booking) */
export function visitOrder(orders: readonly Order[], n: number): Order | undefined {
  const ids = visitIdsOf(n);
  return orders.find((o) => statusOf(o) !== "cancelled" && o.items.some((it) => ids.includes(it.id)));
}

function visitFromOrder(n: number, order: Order): Visit {
  const ids = visitIdsOf(n);
  const item = order.items.find((it) => ids.includes(it.id))!;
  const stage = stageOf(order, item);
  const coll = collectionOf(order, item);
  const state: VisitState =
    statusOf(order) === "completed" || stage >= LAST_STEP ? "ready" : stage >= COLLECTED_STEP ? "progress" : "booked";
  return {
    n,
    state,
    orderId: order.id,
    when: trimSept(whenOf(coll)),
    where: order.collection.type,
    forName: item.memberName || order.contact.name,
    collectedAt: coll.at ?? isoToMs(coll.date) ?? order.createdAt,
    form: item.id === VISIT2_RISK_ID || item.id === VISIT2_PLAN_ID ? "risk" : item.id === VISIT2_SURAKSHA_ID ? "clear" : undefined,
  };
}

export function myHealthFor(user: User | null, orders: readonly Order[], country: Country, now = Date.now()): MyHealthSummary {
  const firstName = (user?.name ?? "").trim().split(/\s+/)[0] ?? "";
  if (!user?.member) return { tier: "none", planId: null, planName: "", firstName, visits: [], now: { kind: "join" } };

  const planId = normalizeMembershipPlanId(user.membershipPlan) ?? "initial";
  const plan = planFor(country, planId);
  const startedAt = user.membershipStartedAt;
  const renewsAt = user.membershipRenewsAt ?? (country === "India" && startedAt ? addMonths(startedAt, 12) : undefined);
  const base = { planId, planName: plan.name, firstName, startedAt, renewsAt };

  if (planId !== "premium") {
    const tier: MyHealthTier = planId === "initial" ? "initial" : "panel";
    const visits: Visit[] = [1, 2].map((n) => ({ n, state: "locked", lock: "premium" }));
    return { ...base, tier, visits, now: { kind: tier === "initial" ? "upgrade" : "panel" } };
  }

  const o1 = visitOrder(orders.filter(o => o.country === country), 1);
  const v1: Visit = o1 ? visitFromOrder(1, o1) : { n: 1, state: "available" };
  const o2 = visitOrder(orders.filter(o => o.country === country), 2);
  let v2: Visit;
  if (o2) v2 = visitFromOrder(2, o2);
  else if (v1.state !== "ready") v2 = { n: 2, state: "locked", lock: "after-first" };
  else if (country === "USA") {
    const from = addMonths(v1.collectedAt ?? now, 3);
    v2 = now < from ? {n:2,state:"locked",lock:"gap",availableFrom:from} : {n:2,state:"available"};
  }
  else {
    const from = addMonths(v1.collectedAt ?? now, VISIT_GAP_MONTHS);
    /* India: My Health's risk prediction decides visit 2's form; until its backend lands every member
       reads as "risk found" (the demo list in catalog.ts) */
    v2 = now < from ? { n: 2, state: "locked", lock: "gap", availableFrom: from } : { n: 2, state: "available", ...(country === "India" ? { form: "risk" as const } : {}) };
  }

  const nowCard: MyHealthSummary["now"] =
    v1.state === "available" ? { kind: "book", visit: v1 }
    : v1.state === "booked" || v1.state === "progress" ? { kind: v1.state, visit: v1 }
    : v2.state === "available" ? { kind: "book", visit: v2 }
    : v2.state === "locked" ? { kind: "ready", visit: v1, next: v2 }
    : v2.state === "ready" ? { kind: "complete", visit: v2 }
    : { kind: v2.state, visit: v2 };

  return { ...base, tier: "premium", visits: [v1, v2], now: nowCard };
}

/* ---- ?state= previews for QC and demos (the same convention as the My Health portal's ?plan=) ---- */
export const PREVIEW_STATES = ["active", "booked", "progress", "ready", "visit2", "visit2clear", "complete", "initial", "none"] as const;
export type PreviewState = (typeof PREVIEW_STATES)[number];
export const PREVIEW_LABELS: Record<PreviewState, string> = {
  active: "Membership active, nothing booked",
  booked: "Visit 1 booked",
  progress: "Visit 1 in progress",
  ready: "Visit 1 results ready",
  visit2: "Visit 2 available",
  visit2clear: "Visit 2 available, no risk found",
  complete: "Both visits done",
  initial: "Initial member",
  none: "No membership",
};
export const isPreviewState = (v: unknown): v is PreviewState => typeof v === "string" && (PREVIEW_STATES as readonly string[]).includes(v);

export function previewSummary(state: PreviewState, country: Country, firstName = "Shali", now = Date.now()): MyHealthSummary {
  const DAY = 86400000;
  const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10);
  const slot = (ms: number) => trimSept(whenOf({ date: iso(ms), slot: "7:00 - 9:00 AM" }));
  if (state === "none") return myHealthFor(null, [], country, now);
  const startedAt = now;
  const renewsAt = addMonths(now, 12);
  const base = { firstName, startedAt, renewsAt };
  if (state === "initial") {
    return { ...base, tier: "initial", planId: "initial", planName: planFor(country, "initial").name, visits: [1, 2].map((n) => ({ n, state: "locked", lock: "premium" })), now: { kind: "upgrade" } };
  }
  const premium = { ...base, tier: "premium" as const, planId: "premium" as const, planName: planFor(country, "premium").name };
  const v1At = now + 5 * DAY;
  const v1Done = now - 2 * DAY;
  const booked = (n: number, at: number, st: VisitState): Visit => ({ n, state: st, orderId: n === 1 ? "MY26-5102" : "MY26-7310", when: slot(at), where: "home", forName: firstName, collectedAt: at });
  switch (state) {
    case "active":
      return { ...premium, visits: [{ n: 1, state: "available" }, { n: 2, state: "locked", lock: "after-first" }], now: { kind: "book", visit: { n: 1, state: "available" } } };
    case "booked": {
      const v1 = booked(1, v1At, "booked");
      return { ...premium, visits: [v1, { n: 2, state: "locked", lock: "after-first" }], now: { kind: "booked", visit: v1 } };
    }
    case "progress": {
      const v1 = booked(1, v1Done, "progress");
      return { ...premium, visits: [v1, { n: 2, state: "locked", lock: "after-first" }], now: { kind: "progress", visit: v1 } };
    }
    case "ready": {
      const v1 = booked(1, v1Done, "ready");
      const v2: Visit = country === "USA" ? { n: 2, state: "locked", lock: "timing" } : { n: 2, state: "locked", lock: "gap", availableFrom: addMonths(v1Done, VISIT_GAP_MONTHS) };
      return { ...premium, visits: [v1, v2], now: { kind: "ready", visit: v1, next: v2 } };
    }
    case "visit2":
    case "visit2clear": {
      const v1 = booked(1, now - 190 * DAY, "ready");
      const v2: Visit = { n: 2, state: "available", ...(country === "India" ? { form: state === "visit2clear" ? ("clear" as const) : ("risk" as const) } : {}) };
      return { ...premium, visits: [v1, v2], now: { kind: "book", visit: v2 } };
    }
    case "complete": {
      const v1 = booked(1, now - 200 * DAY, "ready");
      const v2: Visit = { ...booked(2, now - 10 * DAY, "ready"), ...(country === "India" ? { form: "risk" as const } : {}) };
      return { ...premium, visits: [v1, v2], now: { kind: "complete", visit: v2 } };
    }
  }
}
