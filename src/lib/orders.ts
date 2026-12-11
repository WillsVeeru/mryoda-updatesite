/* Client-side order store (localStorage). Checkout writes an order here; the
   confirmation view and /track-order read it. No backend — demo only. */

export interface OrderItem {
  id: string;
  name: string;
  qty: number;
  unit: number; // numeric unit price in the order's currency
  source: string;
  sample: string;
  memberName?: string;
  memberId?: string;
  /* a test sampled at a different time than the rest of the order carries its own
     slot (and the moment it was, or will be, drawn); otherwise the order's applies */
  collection?: { date?: string; slot?: string; at?: number };
  /* a test drawn more than once (the GTT: fasting, then one and two hours after the
     glucose drink) books one slot per draw; `collection` mirrors the first draw for
     single-slot readers */
  collections?: { date?: string; slot?: string; at?: number }[];
  /* added free alongside another item (the DNA Decoder Metabolic Profile); never billed */
  complimentary?: boolean;
  /* explicit progress for this test (index into the eight booking steps, see
     BOOKING_STEPS), so one report can be completed while another sample is still
     to be collected */
  stage?: BookingStage;
}
/* A therapy on a Longevity booking (24 Nov 2026). The customer asks for it when booking; what happens next is
   recorded at the centre, in the Lounge staff app (Chaitanya's launch requirements, OUT-02 and the "Wellness"
   screen: the physician clears it at the consultation, reception takes payment, the wellness technician
   records the session as started, completed, stopped, declined or unavailable). The website only SHOWS that
   record: `status`, `when` and `paidIN` arrive with the order from the Lounge order API once it is connected.
   Until then every therapy on a saved order is "requested". */
export type TherapyStatus = "requested" | "approved" | "booked" | "done" | "declined";
export interface LoungeTherapy {
  key: string;
  title: string;
  status?: TherapyStatus;
  /* the session's time once booked or done, as the centre records it ("14 Dec, 12:10 PM") */
  when?: string;
  /* what was paid at the centre, in rupees */
  paidIN?: number;
}
export const THERAPY_STATUS: Record<TherapyStatus, { label: string; note: string; color: string }> = {
  requested: { label: "Requested", note: "Your physician confirms this at your consultation.", color: "#7A8A9E" },
  approved: { label: "Approved", note: "Approved by your physician. Reception gives you a time and takes payment.", color: "#3FA79A" },
  booked: { label: "Session booked", note: "Your session is booked.", color: "#3F7FC1" },
  done: { label: "Completed", note: "Session completed.", color: "var(--st-optimal)" },
  declined: { label: "Not advised", note: "Your physician did not advise this for now, and will explain why.", color: "#8A8F98" },
};

/* the testing process, in order: a booking moves through these eight states */
export const BOOKING_STEPS = ["Assigned", "Confirmed", "Enroute", "Arrived", "Sample Collected", "Delivered to Lab", "Processing", "Completed"] as const;
export type BookingStage = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
export const ENROUTE_STEP = 2;
export const COLLECTED_STEP = 4;
export interface Order {
  id: string;
  createdAt: number;
  country: string; // India | USA (drives currency formatting on the track page)
  items: OrderItem[];
  subtotal: number;
  savings: number;
  fee: number; // collection fee (0 for home in India / free tiers)
  total: number;
  collection: { type: "home" | "lab"; label: string; date?: string; slot?: string };
  contact: { name: string; email: string; phone: string };
  payment: { method: string };
  preferredDoctor?: string; // reports are auto-shared with this doctor once ready
  /* a Yodaara booking: the child's first name and how FRAT's doctor's authorisation is handled */
  yodaara?: { child?: string; authorisation: "consult" | "upload"; prescription?: string };
  status?: "pending" | "completed" | "cancelled"; // explicit override; else derived from timeline
  /* the Premium visit 2 planner's membership benefit on its recheck tests (₹1,000 at most) */
  benefit?: number;
  /* a Yoda Lounge booking (lib/lounge.ts): the session, the places it takes (one per person) and
     where the blood sample is taken; `paidNow` is set when the booking was reserved with a part payment */
  lounge?: {
    date: string; start: string; end: string; places: number; blood: "lounge" | "home"; where: string; homeAddress?: string; paidNow?: number;
    /* 24 Nov 2026: the home blood draw's morning window, and the therapies asked for with the visit
       (requests the physician confirms at the consultation; never billed online) */
    bloodWindow?: string;
    therapies?: LoungeTherapy[];
  };
}

export const ORDERS_KEY = "mryoda_orders_v1";
const KEY = ORDERS_KEY;
let seq = 0;

export function newOrderId(): string {
  const n = Math.floor(1000 + Math.random() * 9000);
  return `MY${new Date().getFullYear().toString().slice(2)}-${n}${(seq++ % 10)}`;
}

function allOrders(): Order[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Order[]) : [];
  } catch {
    return [];
  }
}

export function getOrders(): Order[] {
  const all = allOrders();
  if (typeof window === "undefined") return all;
  if (localStorage.getItem("mryoda_country") !== "USA") return all.filter(o => o.country !== "USA");
  try {
    const email = JSON.parse(localStorage.getItem("mryoda_account_v1_USA") || "null")?.user?.email?.toLowerCase();
    return email ? all.filter(o => o.country === "USA" && o.contact.email.toLowerCase() === email) : [];
  } catch { return []; }
}

export function saveOrder(order: Order): void {
  if (typeof window === "undefined") return;
  try {
    const all = allOrders();
    window.localStorage.setItem(KEY, JSON.stringify([order, ...all]));
    window.dispatchEvent(new Event("storage"));
  } catch {
    /* ignore */
  }
}

export function getOrder(id: string): Order | undefined {
  return getOrders().find((o) => o.id.toLowerCase() === id.trim().toLowerCase());
}

/* Mark an order cancelled. Saved orders are updated in place. Demo orders are
   never written into the saved store (consumers treat saved orders as proof of
   real bookings) — their cancellation is a separate id list applied on merge. */
const CANCELLED_DEMO_KEY = "mryoda_cancelled_demo_v1";

function cancelledDemoIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(CANCELLED_DEMO_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function cancelOrder(id: string): void {
  if (typeof window === "undefined") return;
  try {
    const saved = allOrders();
    const idx = saved.findIndex((o) => o.id === id);
    if (idx >= 0) {
      saved[idx] = { ...saved[idx], status: "cancelled" };
      window.localStorage.setItem(KEY, JSON.stringify(saved.slice(0, 30)));
    } else if (DEMO_ORDERS.some((o) => o.id === id)) {
      const ids = cancelledDemoIds();
      if (!ids.includes(id)) window.localStorage.setItem(CANCELLED_DEMO_KEY, JSON.stringify([...ids, id]));
    }
  } catch {
    /* ignore */
  }
}

/* ---- Yoda Longevity bookings (24 Nov 2026) ---- */
/* a booking that is only a Longevity visit (a membership joined with it does not change that) */
/* advanced tests booked at the Yoda Longevity checkout (genetic and gut tests carried out by Mr Yoda) */
export const isLongevityTestOrder = (o: Order): boolean => o.items.length > 0 && o.items.every((it) => it.source === "Yoda Longevity");
export const isLoungeOrder = (o: Order): boolean =>
  Boolean(o.lounge) && o.items.every((it) => it.complimentary || it.source === "lounge" || it.source === "membership");
/* when the session starts, in the viewer's local time */
export const loungeStartMs = (o: Order): number =>
  o.lounge ? new Date(`${o.lounge.date}T00:00:00`).getTime() + slotStartMinutes(o.lounge.start) * 60000 : 0;
/* Move a booking to another session (BKG-04 "change options"). The saved order is updated in place:
   the session, the order's collection line and each Horizon line's slot. The home blood draw keeps its
   window only if the caller passes one that still fits. */
export function rescheduleLounge(id: string, next: { date: string; start: string; end: string; bloodWindow?: string }): void {
  if (typeof window === "undefined") return;
  try {
    const saved = allOrders();
    const idx = saved.findIndex((o) => o.id === id);
    const o = saved[idx];
    if (!o?.lounge) return;
    const slot = `${next.start} - ${next.end}`;
    const lounge = { ...o.lounge, date: next.date, start: next.start, end: next.end };
    if (lounge.blood === "home") lounge.bloodWindow = next.bloodWindow;
    saved[idx] = {
      ...o,
      lounge,
      items: o.items.map((it) => (it.source === "lounge" ? { ...it, collection: { date: next.date, slot } } : it)),
      collection: isLoungeOrder(o) ? { ...o.collection, date: next.date, slot } : o.collection,
    };
    window.localStorage.setItem(KEY, JSON.stringify(saved));
    window.dispatchEvent(new Event("storage"));
  } catch {
    /* ignore */
  }
}

/* ---- demo orders: shown when the account has no real bookings yet. Shared by
   the orders board and /track-order so Track links from demo cards resolve. ---- */
const DEMO_NOW = 1783200000000;
const DEMO_TEN = ["Complete Blood Count (CBC)", "Lipid Panel", "Liver Function Test", "Kidney Function Test", "HbA1c", "Thyroid Panel (TSH)", "Vitamin D, 25-OH", "Vitamin B12", "Iron & Ferritin", "hs-CRP"];
const DAY = 86400000;
const mkDemo = (id: string, days: number, items: { name: string; unit: number; who: string; sample?: string; collection?: OrderItem["collection"]; stage?: OrderItem["stage"] }[], coll: Order["collection"], method: string, status?: Order["status"]): Order => {
  const subtotal = items.reduce((s, it) => s + it.unit, 0);
  const createdAt = DEMO_NOW - days * DAY;
  return {
    id, createdAt, country: "India",
    items: items.map((it, i) => ({ id: `${id}-${i}`, name: it.name, qty: 1, unit: it.unit, source: "shop", sample: it.sample ?? "Blood", memberName: it.who, collection: it.collection, stage: it.stage })),
    subtotal, savings: Math.round(subtotal * 0.15), fee: 0, total: subtotal,
    collection: coll, contact: { name: items[0].who, email: "shali@testgo.com", phone: "+91 98765 43210" }, payment: { method }, status,
  };
};
export const DEMO_ORDERS: Order[] = [
  /* the ongoing booking: six tests over three collection slots, each at a different point of the
     process (lab work finished, processing, delivered, phlebotomist en route, slot confirmed) so
     the tracker shows how tests in one order move independently */
  mkDemo("MY26-4821", 1, [
    { name: "Complete Blood Count (CBC)", unit: 399, who: "Shali", collection: { date: "8 Jul", slot: "7:00–9:00 AM", at: DEMO_NOW - DAY + 4 * DAY + 4.5 * 3600000 }, stage: 6 },
    { name: "HbA1c", unit: 319, who: "Shali", collection: { date: "8 Jul", slot: "7:00–9:00 AM", at: DEMO_NOW - DAY + 4 * DAY + 4.5 * 3600000 }, stage: 7 },
    { name: "Lipid Panel", unit: 359, who: "Shali", collection: { date: "8 Jul", slot: "7:00–9:00 AM", at: DEMO_NOW - DAY + 4 * DAY + 4.5 * 3600000 }, stage: 5 },
    { name: "Vitamin D & B12", unit: 719, who: "Shali", collection: { date: "9 Jul", slot: "7:00–9:00 AM", at: DEMO_NOW - DAY + 5 * DAY + 4.5 * 3600000 }, stage: 2 },
    { name: "Thyroid Panel (TSH)", unit: 439, who: "Shali", collection: { date: "9 Jul", slot: "7:00–9:00 AM", at: DEMO_NOW - DAY + 5 * DAY + 4.5 * 3600000 }, stage: 2 },
    { name: "Kidney Function Test", unit: 449, who: "Shali", collection: { date: "9 Jul", slot: "5:00–6:00 PM", at: DEMO_NOW - DAY + 5 * DAY + 14.5 * 3600000 }, stage: 1 },
  ], { type: "home", label: "Home collection", date: "8 Jul", slot: "7:00–9:00 AM" }, "UPI", "pending"),
  mkDemo("MY26-4655", 5, DEMO_TEN.map((name, i) => ({
    name, unit: [399, 359, 449, 449, 319, 439, 359, 399, 439, 319][i], who: "Shali", sample: i > 7 ? "Urine" : "Blood",
    collection: i > 7 ? { date: "10 Jul", slot: "6:30–8:30 AM", at: DEMO_NOW - 5 * DAY + 6 * DAY + 4 * 3600000 } : undefined,
    stage: i > 7 ? 1 : 6,
  })), { type: "home", label: "Home collection", date: "9 Jul", slot: "6:30–8:30 AM" }, "Card", "pending"),
  mkDemo("MY26-4460", 12, [{ name: "Full Thyroid Panel", unit: 799, who: "Shali" }], { type: "lab", label: "Lab visit — Jubilee Hills", date: "24 Jun", slot: "11:30 AM" }, "Card", "completed"),
  mkDemo("MY26-4300", 21, [{ name: "Lipid Panel", unit: 359, who: "Ananya Rao" }], { type: "home", label: "Home collection", date: "15 Jun", slot: "8:00–10:00 AM" }, "UPI", "completed"),
  mkDemo("MY26-4390", 18, [{ name: "HbA1c", unit: 319, who: "Shali" }], { type: "home", label: "Home collection" }, "COD", "cancelled"),
];

/* saved bookings first, demo orders filling in behind them, so the orders
   views always show ongoing, completed and cancelled examples. Only one
   ongoing order ever shows: the most recent in-progress booking wins
   (saved orders are stored newest-first and outrank the demo one). */
export function getOrdersWithDemo(): Order[] {
  const saved = getOrders();
  if (typeof window !== "undefined" && localStorage.getItem("mryoda_country") === "USA") return saved;
  const ids = new Set(saved.map((o) => o.id));
  const cancelled = new Set(cancelledDemoIds());
  const demo = DEMO_ORDERS.filter((o) => !ids.has(o.id))
    .map((o) => (cancelled.has(o.id) ? { ...o, status: "cancelled" as const } : o));
  const merged = [...saved, ...demo];
  let ongoingSeen = false;
  return merged.filter((o) => {
    if (statusOf(o) !== "pending") return true;
    if (ongoingSeen) return false;
    ongoingSeen = true;
    return true;
  });
}

export interface TimelineStep {
  label: string;
  note: string;
  done: boolean;
  current: boolean;
}

/* A plausible mock progression. A freshly placed order shows Placed + Confirmed
   as done and the rest upcoming, with the collection date carried through. */
/* checkout stores the raw <input type="date"> value (YYYY-MM-DD) while demo orders carry
   "8 Jul"; every surface renders both the way the tracker reads dates ("14 Sep") */
export const displayDate = (d?: string): string | undefined => {
  if (!d) return d;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d);
  if (!m) return d;
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
};
/* "14 Sep, 7:00 - 9:00 AM" for any collection-shaped value; undefined when no date is set */
export const whenOf = (c: { date?: string; slot?: string }): string | undefined =>
  c.date ? `${displayDate(c.date)}${c.slot ? `, ${c.slot}` : ""}` : undefined;

/* the slot a given test is drawn in: its own when it was sampled separately, else the order's.
   A test with several timed draws answers for the requested draw (the first by default). */
export const collectionOf = (order: Order, item?: OrderItem, draw = 0) => {
  const own = item?.collections?.length ? item.collections[Math.min(draw, item.collections.length - 1)] : item?.collection;
  return {
    date: own?.date ?? order.collection.date,
    slot: own?.slot ?? order.collection.slot,
    at: own?.at,
  };
};

/* every slot a test is drawn in: one per timed draw, else its single collection */
export const collectionsOf = (order: Order, item: OrderItem) =>
  item.collections?.length ? item.collections.map((_, i) => collectionOf(order, item, i)) : [collectionOf(order, item)];

/* the distinct collection slots across an order's tests, in booking order; a test drawn
   three times contributes three slots */
/* minutes after midnight for a slot's start ("7:00 - 9:00 AM" -> 420, "11:00 AM - 1:00 PM" -> 660,
   "2:00 - 4:00 PM" -> 840); the period at the end applies to a start written without one */
export function slotStartMinutes(slot?: string): number {
  if (!slot) return Number.MAX_SAFE_INTEGER;
  const [start = "", end = ""] = slot.split(/\s*-\s*/);
  const m = /(\d{1,2})(?::(\d{2}))?\s*(AM|PM)?/i.exec(start);
  if (!m) return Number.MAX_SAFE_INTEGER;
  let h = Number(m[1]);
  const min = Number(m[2] ?? 0);
  const period = (m[3] ?? /(AM|PM)/i.exec(end)?.[1] ?? "").toUpperCase();
  if (period === "PM" && h < 12) h += 12;
  if (period === "AM" && h === 12) h = 0;
  return h * 60 + min;
}

/* every distinct collection slot on the order, chronological (date, then slot start) */
export function collectionSlots(order: Order): { date?: string; slot?: string; key: string }[] {
  const out: { date?: string; slot?: string; key: string }[] = [];
  for (const it of order.items) {
    for (const c of collectionsOf(order, it)) {
      const key = `${c.date ?? ""}|${c.slot ?? ""}`;
      if (!out.some((o) => o.key === key)) out.push({ date: c.date, slot: c.slot, key });
    }
  }
  return out.sort((x, y) => (x.date ?? "").localeCompare(y.date ?? "") || slotStartMinutes(x.slot) - slotStartMinutes(y.slot));
}

export function timeline(order: Order, item?: OrderItem, draw?: number): TimelineStep[] {
  const home = order.collection.type === "home";
  const coll = collectionOf(order, item, draw);
  const draws = item && draw === undefined ? collectionsOf(order, item) : [];
  const scheduled = draws.length > 1
    ? `Scheduled in ${draws.length} draws: ${draws.map((c) => whenOf(c) ?? "slot to be confirmed").join(" · ")}`
    : coll.date ? `Scheduled ${whenOf(coll)}` : "Scheduling in progress.";
  const notes = [
    "We have received your booking and assigned it.",
    home ? "Slot confirmed and phlebotomist assigned." : "Your visit slot is confirmed.",
    home ? "Your phlebotomist is on the way." : "Head to the centre for your slot.",
    home ? "Your phlebotomist has arrived." : "You have checked in at the centre.",
    scheduled,
    "Your sample has reached the lab.",
    "Your sample is being analysed.",
    "Report available in your account and shared with your doctor.",
  ];
  const steps = BOOKING_STEPS.map((label, i) => ({ label, note: notes[i] }));
  const ageMin = (Date.now() - order.createdAt) / 60000;
  // demo pacing: advance one step roughly every few minutes, capped before
  // "Completed" — an order only completes via an explicit status override.
  // A test with its own stage (sampled separately) follows that instead.
  const base = Math.min(2 + Math.floor(ageMin / 3), steps.length - 2);
  let reached: number = item?.stage ?? base;
  /* a Longevity visit happens on its session day: it stays at "Confirmed" until the session starts,
     then moves through the visit (arrive, assessment, consultation, report), not on the booking's age */
  const loungeVisit = Boolean(order.lounge) && (item ? item.source === "lounge" : isLoungeOrder(order));
  /* an advanced test booked with a Yoda Longevity visit is collected in a window chosen days ahead: it stays
     "booked" until that window opens, then follows the usual pacing from there (9 Dec QC: it showed
     "Phlebo on the way" days early, because the pacing ran from the booking time) */
  const ylTest = isLongevityTestOrder(order) && coll.date;
  if (ylTest) {
    const sinceColl = (Date.now() - (new Date(`${coll.date}T00:00:00`).getTime() + Math.min(slotStartMinutes(coll.slot), 24 * 60) * 60000)) / 60000;
    reached = sinceColl < 0 ? 0 : item?.stage ?? Math.min(2 + Math.floor(sinceColl / 3), steps.length - 2);
  } else if (loungeVisit) {
    const sinceStart = (Date.now() - loungeStartMs(order)) / 60000;
    reached = sinceStart < 0 ? 1 : Math.min(3 + Math.floor(sinceStart / 20), steps.length - 2);
  } else if (item && item.stage === undefined && order.items.length > 1 && base > COLLECTED_STEP) {
    // tests drawn together move as one until the lab has them, then each is analysed on
    // its own schedule: spread the order's tests across the lab steps so a booking with
    // several tests shows where every one of them stands (one may already be completed)
    const idx = Math.max(0, order.items.findIndex((it) => it.id === item.id));
    const spread = [0, -1, 1, -2, 0, -1, 1][idx % 7];
    reached = Math.max(COLLECTED_STEP + 1, Math.min(steps.length - 1, base + spread));
  }
  return steps.map((s, i) => ({ ...s, done: i < reached, current: i === reached }));
}

export type OrderStatus = NonNullable<Order["status"]>;

export const statusOf = (o: Order): OrderStatus =>
  o.status ?? (timeline(o)[timeline(o).length - 1].current ? "completed" : "pending");

/* status-consistent steps: an explicit status override wins over the demo
   pacing, so the orders board and /track-order always tell the same story */
export function progressOf(o: Order, item?: OrderItem, draw?: number): TimelineStep[] {
  const steps = timeline(o, item, draw);
  if (!o.status) return steps;
  if (o.status === "completed") return steps.map((s, i, a) => ({ ...s, done: i < a.length - 1, current: i === a.length - 1 }));
  // pending: an individual test may already be completed while others are still at the
  // lab or yet to be drawn, so per-test steps are returned as they are; the order as a
  // whole follows the pacing short of the final step
  if (item) return steps;
  const cur = Math.min(steps.findIndex((s) => s.current), steps.length - 2);
  return steps.map((s, i) => ({ ...s, done: i < cur, current: i === cur }));
}

/* ---- report delivery: which tests have their approved report out, and the
   turnaround time (TAT) each test is promised within ---- */
export const LAST_STEP = BOOKING_STEPS.length - 1;

/* the step a test sits on now (the final step once its report is delivered) */
export const stageOf = (order: Order, item: OrderItem): number => {
  const steps = progressOf(order, item);
  const cur = steps.findIndex((s) => s.current);
  return cur < 0 ? steps.length - 1 : cur;
};

/* ---- the order's status pill (user, 2026-10-14: the live site shows every in-progress order in one
   gold "pending" pill, "Reports generated" included, with 2:1 text) ----
   One phase per order, each with its own colour, so the pill says where the booking really is:
   booked (slate) → collection (blue, live) → at the lab (gold, live) → reports partly ready (teal, live)
   → completed (green, check); cancelled (coral) and refunded (grey) end it. An ongoing order follows its
   earliest test, except that any report already out is news, so "partly ready" wins. The pill text is the
   colour darkened 62% toward black (4.9:1 or better on its 14% tint). */
export type OrderPhase = "booked" | "collection" | "lab" | "partial" | "completed" | "cancelled" | "refunded";
export const PHASE_COLOR: Record<OrderPhase, string> = {
  booked: "#7A8A9E",
  collection: "#3F7FC1",
  lab: "var(--st-fine)",
  partial: "#3FA79A",
  completed: "var(--st-optimal)",
  cancelled: "var(--st-attention)",
  refunded: "#8A8F98",
};
/* phases still moving, whose pill carries a pulsing dot */
export const LIVE_PHASES: OrderPhase[] = ["collection", "lab", "partial"];
export function phaseOf(o: Order): { phase: OrderPhase; label: string } {
  const status = statusOf(o);
  if (status === "cancelled") return { phase: "cancelled", label: "Cancelled" };
  if (status === "completed") return { phase: "completed", label: "Completed" };
  const stages = o.items.map((it) => stageOf(o, it));
  const ready = stages.filter((s) => s === LAST_STEP).length;
  if (ready > 0 && ready < stages.length) return { phase: "partial", label: "Reports partly ready" };
  const home = o.collection.type === "home";
  const first = Math.min(...stages);
  if (first <= 0) return { phase: "booked", label: "Order booked" };
  if (first === 1) return { phase: "collection", label: home ? "Phlebo assigned" : "Visit confirmed" };
  if (first === ENROUTE_STEP) return { phase: "collection", label: home ? "Phlebo on the way" : "Visit due" };
  if (first === 3) return { phase: "collection", label: home ? "Phlebo arrived" : "Checked in" };
  if (first === COLLECTED_STEP) return { phase: "lab", label: "Sample collected" };
  if (first === 5) return { phase: "lab", label: "At the lab" };
  if (first === 6) return { phase: "lab", label: "Processing" };
  return { phase: "completed", label: "Completed" };
}
/* every phase with a sample label, for the review strip on /account/orders?pills=all */
export const PHASE_SAMPLES: { phase: OrderPhase; label: string }[] = [
  { phase: "booked", label: "Order booked" },
  { phase: "collection", label: "Phlebo on the way" },
  { phase: "lab", label: "At the lab" },
  { phase: "partial", label: "Reports partly ready" },
  { phase: "completed", label: "Completed" },
  { phase: "cancelled", label: "Cancelled" },
  { phase: "refunded", label: "Refunded" },
];

/* promised turnaround per test in hours, from sample collection to the approved report;
   anything not listed is promised within a day */
const TAT_HOURS: [RegExp, number][] = [
  [/complete blood count|\bcbc\b/i, 6],
  [/lipid/i, 12],
  [/liver|kidney|renal/i, 12],
  [/hba1c|glucose/i, 24],
  [/thyroid|tsh/i, 24],
  [/vitamin|b12/i, 48],
  [/iron|ferritin/i, 24],
  [/crp/i, 24],
];
export const tatHoursFor = (testName: string): number => TAT_HOURS.find(([re]) => re.test(testName))?.[1] ?? 24;
