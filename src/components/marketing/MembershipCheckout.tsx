"use client";

import { UsaPayment, UsaWhoAndWhere, bookingGap, bookingSummary, cardGap, emptyBooking, emptyCard, type UsaBooking, type UsaCard } from "./checkout/UsaMembershipBooking";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useAccount } from "@/context/account.context";
import { useRegion } from "@/context/region.context";
import {
  clearMembershipPurchase,
  membershipCheckoutHref,
  membershipSheetFor,
  planFor,
  planIdsFor,
  plansFor,
  stageMembershipPurchase,
  type MembershipPlanDef,
  type MembershipPlanId,
} from "@/lib/membership";
import { saveOrder, newOrderId } from "@/lib/orders";
import { entitlementFor } from "@/lib/usa-membership";
import { WINDOWS } from "./checkout/UsaMembershipBooking";
import { MY_HEALTH_HREF } from "@/lib/site";
import { MembershipBenefitsCard } from "./MembershipBenefits";
import { useMembershipPurchasePlan } from "./useMembershipPurchasePlan";
import { ArrowRight } from "./ui";
import { MembershipTierCard, TIER, tierOf } from "./MembershipTierCard";
import { upgradeQuote } from "./MembershipUpgrade";

/* ============================================================
   Membership checkout, rebuilt 2026-09-23 from the Mr Yoda app's Figma hand-off
   (page "01 - Mr Yoda App · Handoff", flows 04 - Membership: Plans, Pay, Welcome;
   user: "change membership checkout page design according to figma screen keep
   six panel"). The app's warm membership theme carries over: the cream wash on
   the canvas, the dark gold membership card, plan rows with gold badges and green
   radios, the cream Benefits card, the Confirm card, the payment-method rows and
   the summary bar with one green button. The plan line-up stays the region's
   sheet (six in the USA). Poppins stands in for the app's SF Compact Rounded.
   ============================================================ */

/* ---- the app's tokens (02 - Design System · Colours) ---- */
const INK = "#1C1E1C";
const INK3 = "#5B655F";
const LINE = "#E3E8E1";
const BTN_GREEN = "#278436";
const CARD = `rounded-[32px] border border-[${LINE}] bg-white`;

function loginHref(planId: MembershipPlanId): string {
  return `/login?next=${encodeURIComponent(membershipCheckoutHref(planId))}`;
}

/* "23 Sep 2026", as the hand-off writes it (en-GB spells September "Sept", so it is trimmed) */
const fmtDate = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }).replace("Sept", "Sep");
const fmtMonth = (d: Date) => d.toLocaleDateString("en-GB", { month: "short", year: "numeric" }).replace("Sept", "Sep");
const plusYear = (d: Date) => new Date(d.getFullYear() + 1, d.getMonth(), d.getDate());
/* the membership card spells months out: "March 2024", "1 March 2027" */
const fmtMonthLong = (d: Date) => d.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
const fmtDateLong = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

/* ---- small parts ---- */
const Coin = ({ className = "h-4 w-auto" }: { className?: string }) => (
  <img src="/membership/gem.png" alt="" aria-hidden className={className} />
);

function Radio({ on }: { on: boolean }) {
  return (
    <span aria-hidden className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border bg-white ${on ? "border-2 border-[#35B34A]" : "border-[1.5px] border-[#C9D1C8]"}`}>
      {on && <span className="h-3 w-3 rounded-full bg-[#35B34A]" />}
    </span>
  );
}

const CheckGlyph = ({ className = "h-5 w-5" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
    <path d="M9.55 15.15 18.02 6.68a1 1 0 0 1 1.41 0 1 1 0 0 1 0 1.41l-9.17 9.2a1 1 0 0 1-1.42 0l-4.3-4.3a1 1 0 0 1 0-1.42 1 1 0 0 1 1.42 0l3.59 3.58Z" fill="currentColor" />
  </svg>
);

/* payment marks, from the hand-off's Methods rows */
const VisaMark = () => (
  <svg viewBox="0 0 24 8" className="h-2.5 w-7" aria-hidden>
    <path fill="#1A1F71" d="M9.11.14 5.97 7.63H3.92L2.37 1.65C2.28 1.28 2.2 1.15 1.91.99 1.45.74.68.5 0 .36L.05.14h3.3c.43 0 .81.28.9.76l.82 4.34L7.08.14h2.03Zm8.04 5.05c.01-1.98-2.74-2.09-2.72-2.97 0-.27.26-.56.82-.63a3.66 3.66 0 0 1 1.91.34l.34-1.59A5.2 5.2 0 0 0 15.69 0c-1.92 0-3.27 1.02-3.28 2.48-.01 1.08.96 1.68 1.7 2.04.76.37 1.01.6 1.01.93-.01.5-.6.72-1.16.73-.97.02-1.54-.26-1.99-.47l-.35 1.64c.45.21 1.29.39 2.16.4 2.04 0 3.37-1.01 3.38-2.56Zm5.07 2.44H24L22.43.14h-1.66a.89.89 0 0 0-.83.55l-2.92 6.94h2.04l.4-1.12h2.49l.24 1.12Zm-2.17-2.66 1.02-2.82.59 2.82h-1.61ZM12 .14l-1.6 7.49H8.46L10.06.14H12Z" />
  </svg>
);
const MastercardMark = () => (
  <svg viewBox="0 0 22 14" className="h-3.5 w-6" aria-hidden>
    <circle cx="6.8" cy="6.8" r="6.8" fill="#EB001B" />
    <circle cx="15.2" cy="6.8" r="6.8" fill="#F79E1B" />
    <path d="M11 1.4a6.78 6.78 0 0 1 0 10.8 6.78 6.78 0 0 1 0-10.8Z" fill="#FF5F00" />
  </svg>
);
const GPayMark = () => (
  <svg viewBox="0 0 24 10" className="h-2.5 w-6" aria-hidden>
    <path fill="#4285F4" d="M3.96 0a3.97 3.97 0 0 0-3.54 2.18A3.97 3.97 0 0 0 3.96 7.93c1.07 0 1.97-.35 2.63-.96.75-.69 1.18-1.71 1.18-2.92 0-.27-.02-.54-.07-.8H3.96v1.53h2.14a1.83 1.83 0 0 1-.79 1.2 2.4 2.4 0 0 1-1.35.38 2.37 2.37 0 0 1-2.23-1.64 2.4 2.4 0 0 1 0-1.52A2.37 2.37 0 0 1 3.96 1.6c.6 0 1.14.21 1.57.61l1.17-1.16A3.96 3.96 0 0 0 3.96 0Z" />
    <path fill="#5F6368" d="M11.9 1.05c.7 0 1.28.19 1.72.57.45.38.67.9.67 1.57v3.15h-1.05v-.71h-.05a2.1 2.1 0 0 1-1.81.88c-.6 0-1.1-.18-1.5-.53a1.7 1.7 0 0 1-.6-1.33c0-.56.21-1.01.64-1.34.42-.33 1-.5 1.71-.5.6 0 1.1.11 1.5.33v-.22c0-.35-.14-.63-.41-.86a1.44 1.44 0 0 0-.97-.35c-.56 0-1 .24-1.33.71l-.97-.61c.53-.77 1.34-1.16 2.45-1.16Zm-1.51 3.63c0 .26.11.48.34.65.22.17.48.26.78.26.42 0 .8-.16 1.13-.47.33-.31.5-.68.5-1.1-.32-.26-.77-.39-1.35-.39-.42 0-.77.1-1.05.3-.23.2-.35.45-.35.75ZM20.5 1.24l-3.5 8.05h-1.08l1.3-2.82-2.3-5.23h1.14l1.66 4.01h.02l1.62-4.01h1.14Z" />
  </svg>
);
const ShieldMark = () => (
  <svg viewBox="0 0 24 24" className="h-5 w-5 text-[#0D382B]" fill="currentColor" aria-hidden>
    <path d="M10.95 12.7 9.55 11.3a1 1 0 0 0-1.4 0 1 1 0 0 0 0 1.43l2.1 2.12a1 1 0 0 0 1.4 0l4.25-4.25a1 1 0 0 0 0-1.42 1 1 0 0 0-1.42 0l-3.53 3.52ZM12 21.9c-2.32-.58-4.23-1.9-5.74-3.96A11.4 11.4 0 0 1 4 11.1V5.3l8-3 8 3v5.8c0 2.5-.75 4.78-2.26 6.84-1.5 2.06-3.42 3.38-5.74 3.96Z" />
  </svg>
);
const CardMark = () => (
  <svg viewBox="0 0 24 24" className="h-5 w-5 text-[#0D382B]" fill="currentColor" aria-hidden>
    <path d="M22 6v12c0 .55-.2 1.02-.59 1.41-.39.4-.86.59-1.41.59H4c-.55 0-1.02-.2-1.41-.59A1.93 1.93 0 0 1 2 18V6c0-.55.2-1.02.59-1.41C2.98 4.2 3.45 4 4 4h16c.55 0 1.02.2 1.41.59.4.39.59.86.59 1.41ZM4 8h16V6H4v2Zm0 4v6h16v-6H4Z" />
  </svg>
);
const UpiMark = () => (
  <svg viewBox="0 0 24 24" className="h-5 w-5 text-[#0D382B]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M4 9h16M4 15h16M9 4l-2 16M17 4l-2 16" />
  </svg>
);

type Method = { id: string; title: string; sub: string; mark: React.ReactNode };
const methodsFor = (country: string): Method[] =>
  country === "USA"
    ? [
        { id: "card", title: "Credit or debit card", sub: "Visa, Mastercard, Amex, Discover", mark: <CardMark /> },
      ]
    : [
        { id: "upi", title: "UPI", sub: "Google Pay, PhonePe or any UPI app", mark: <UpiMark /> },
        { id: "visa", title: "Visa ending in 4242", sub: "Saved credit card", mark: <VisaMark /> },
        { id: "netbanking", title: "Netbanking", sub: "All major banks", mark: <CardMark /> },
        { id: "wallet", title: "Wallet balance", sub: "₹0 available", mark: <ShieldMark /> },
      ];

/* ---- one plan row (the app's Plan / Initial, Plan / Premium) ---- */
/* ---- the plan an upgrading member holds now (not selectable) ---- */
function CurrentPlanCard({ plan, since }: { plan: MembershipPlanDef; since: string }) {
  const t = TIER.initial;
  return (
    <div data-current-plan className="relative flex w-full items-start gap-3 rounded-[18px] border border-[#E3E8E1] bg-white bg-[linear-gradient(180deg,#EEF6EF,rgba(255,255,255,0)_70%)] p-3.5">
      <span className="min-w-0 flex-1">
        <span className={`inline-flex items-center gap-1.5 rounded-full border py-[5px] pl-2 pr-2.5 font-14 font-medium text-[#FEFEFA] ${t.badge} ${t.badgeRing}`}>
          <Coin className={`h-3 w-auto ${t.coin}`} /> {plan.label}
        </span>
        <span className="mt-2 block font-18 font-medium" style={{ color: INK }}>{plan.name}</span>
        <span className="mt-1 flex items-baseline gap-1.5">
          <span className={`font-26 font-semibold ${t.price}`}>{plan.priceLabel}</span>
          {plan.cadence && <span className={`font-14 font-medium ${t.priceSub}`}>/ {plan.cadence}</span>}
        </span>
        <span className="mt-1.5 block font-14" style={{ color: INK3 }}>Member since {since}</span>
      </span>
      <span className="shrink-0 rounded-full bg-[#E6F4E7] px-2.5 py-1 text-[13px] font-medium text-[#14502E]">Your plan now</span>
    </div>
  );
}

function PlanRow({ plan, selected, onSelect, usa = false }: { plan: MembershipPlanDef; selected: boolean; onSelect: () => void; usa?: boolean }) {
  /* USA panels are sold on their own, not bundled with the membership */
  const badge = plan.kind === "panel" ? (usa || plan.pricingPending ? "Specialist panel" : "Panel + membership") : plan.label;
  const benefit = plan.points.slice(0, 2).join(" · ");
  const t = TIER[tierOf(plan.id)];
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      data-plan={plan.id}
      className={`group relative flex w-full items-start gap-3 rounded-[18px] bg-white p-3.5 text-left transition-[box-shadow,border-color] ${selected ? t.rowOn : t.rowOff}`}
    >
      <span className="min-w-0 flex-1">
        <span className={`inline-flex items-center gap-1.5 rounded-full border py-[5px] pl-2 pr-2.5 font-14 font-medium text-[#FEFEFA] ${t.badge} ${t.badgeRing}`}>
          <Coin className={`h-3 w-auto ${t.coin}`} /> {badge}
        </span>
        <span className="mt-2 block font-18 font-medium" style={{ color: INK }}>{plan.name}</span>
        <span className="mt-1 flex items-baseline gap-1.5">
          <span className={`font-26 font-semibold ${t.price}`}>{plan.priceLabel}</span>
          {plan.cadence && <span className={`font-14 font-medium ${t.priceSub}`}>/ {plan.cadence}</span>}
        </span>
        <span className="mt-1.5 block font-14" style={{ color: INK3 }}>{benefit}</span>
      </span>
      <Radio on={selected} />
    </button>
  );
}

/* ---- a label / value line in the Confirm card ---- */
const Row = ({ label, value }: { label: string; value: string }) => (
  <div className="flex items-baseline justify-between gap-4 font-15">
    <span style={{ color: INK3 }}>{label}</span>
    <span className="text-right font-medium" style={{ color: INK }}>{value}</span>
  </div>
);

export function MembershipCheckout() {
  const router = useRouter();
  const { user, members, hydrated, signIn, updateMember } = useAccount();
  const [complete, setComplete] = useState(false);
  const [upgraded, setUpgraded] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const activatingRef = useRef(false);
  const { planId: requestedPlanId, ready: purchaseHydrated } = useMembershipPurchasePlan(true);
  const { country } = useRegion();
  const usa = country === "USA";
  const sheet = membershipSheetFor(country);
  const plans = plansFor(country);
  const planIds = planIdsFor(country);
  const selectedPlan = planFor(country, usa && requestedPlanId === "initial" ? "premium" : requestedPlanId);
  const selectedPlanId = selectedPlan.id;
  const methods = useMemo(() => methodsFor(country), [country]);
  /* the chosen method, falling back to the region's first when the region (and so the list) changes */
  const [pickedMethod, setMethod] = useState<string | null>(null);
  const method = pickedMethod && methods.some((m) => m.id === pickedMethod) ? pickedMethod : methods[0].id;
  const [today] = useState(() => new Date());
  const family = members.filter((m) => m.relation !== "Myself").length;
  const first = (user?.name ?? "").trim().split(/\s+/)[0] || "there";
  /* an Initial member arriving from "Upgrade to Premium": Premium only, priced as the difference */
  const upgrading = Boolean(!usa && user?.member && (user.membershipPlan ?? "initial") === "initial");
  /* USA: who is tested, the visit (or kit address) and the card; the account holder is preselected */
  const [booking, setBooking] = useState<UsaBooking>(() => emptyBooking());
  const [card, setCard] = useState<UsaCard>(emptyCard);
  const [payErr, setPayErr] = useState("");
  const [bookedVisits, setBookedVisits] = useState<{ memberId: string; who: string; line: string }[]>([]);
  const selfId = members.find((m) => m.relation === "Myself")?.id ?? "";
  /* several people: each ticked person gets their own membership and visit 1 (user, 6 Nov 2026) */
  // null means untouched; an empty array means the user explicitly unchecked everyone.
  const [group, setGroup] = useState<{ people: string[] | null; active: string; visits: Record<string, UsaBooking> }>({ people: null, active: "", visits: {} });
  const activeMembers = usa ? members.filter(m => entitlementFor(m,user)).map(m=>m.id) : [];
  const defaultPeople = selfId && !activeMembers.includes(selfId) ? [selfId] : [];
  const people = (group.people ?? defaultPeople).filter((id) => members.some((m) => m.id === id));
  const activeId = people.includes(group.active) ? group.active : people[0] ?? "";
  const visitFor = (id: string): UsaBooking => ({ ...(group.visits[id] ?? emptyBooking(id)), memberId: id });
  const kit = selectedPlan.kind === "panel";
  const multiMembership = usa && !kit;
  const usBooking = multiMembership ? (activeId ? visitFor(activeId) : emptyBooking()) : { ...booking, memberId: booking.memberId || selfId };
  const nPeople = multiMembership ? people.length : 1;
  const nameOf = (id: string) => members.find((m) => m.id === id)?.name ?? "";
  const togglePerson = (id: string) => {
    setGroup((g) => {
      const cur = g.people ?? defaultPeople;
      const on = cur.includes(id);
      const next = on ? cur.filter((x) => x !== id) : [...cur, id];
      return { ...g, people: next, active: on ? (next.includes(g.active) ? g.active : next[0] ?? "") : id };
    });
    setPayErr("");
  };
  const updateBooking = (b: UsaBooking) => {
    if (multiMembership) {
      if (!activeId) return;
      setGroup((g) => ({ ...g, visits: { ...g.visits, [activeId]: { ...b, memberId: activeId } } }));
    } else setBooking(b);
    setPayErr("");
  };

  const draftKey = usa && user?.email ? `mryoda_usa_checkout:${user.email.toLowerCase()}:${selectedPlanId}` : "";
  const [loadedDraft, setLoadedDraft] = useState("");
  useEffect(() => {
    if (!draftKey || complete) return;
    try {
      const draft = JSON.parse(sessionStorage.getItem(draftKey) || "null");
      setGroup(draft?.group ?? {people:null,active:"",visits:{}});
      setBooking(draft?.booking ?? emptyBooking());
    } catch { /* use empty draft */ }
    setLoadedDraft(draftKey);
  }, [draftKey, complete]);
  useEffect(() => {
    if (draftKey && loadedDraft === draftKey && !complete) sessionStorage.setItem(draftKey,JSON.stringify({group,booking}));
  }, [draftKey,loadedDraft,group,booking,complete]);

  useEffect(() => {
    if (!hydrated || !purchaseHydrated || complete) return;
    if (!user) {
      router.replace(loginHref(selectedPlanId));
      return;
    }
    if (!usa && user?.member && !upgrading) {
      router.replace("/account");
      return;
    }
    if (upgrading && selectedPlanId !== "premium") {
      stageMembershipPurchase("premium");
      return;
    }
    window.history.replaceState(window.history.state, "", membershipCheckoutHref(selectedPlanId));
    stageMembershipPurchase(selectedPlanId);
  }, [complete, hydrated, purchaseHydrated, router, selectedPlanId, upgrading, user, usa]);

  const selectPlan = (planId: MembershipPlanId) => {
    window.history.replaceState(window.history.state, "", membershipCheckoutHref(planId));
    stageMembershipPurchase(planId);
  };

  const activate = (wallet?: "google" | "apple") => {
    if (selectedPlan.pricingPending || !user || activatingRef.current) return;
    const activatedAt = new Date();
    if (usa) {
      const selectedVisits = multiMembership ? people.map(visitFor) : [usBooking];
      if (!selectedVisits.length) { setPayErr("Choose at least one person to join."); return; }
      if (multiMembership && people.some(id => activeMembers.includes(id))) { setPayErr("A selected person already has an active membership. Choose a family member who is joining."); return; }
      for (const visit of selectedVisits) {
        const gap = bookingGap(visit, kit);
        if (gap) {
          setPayErr(`${nameOf(visit.memberId) || "Recipient"}: ${gap}`);
          if (multiMembership) setGroup((g) => ({ ...g, active: visit.memberId }));
          document.getElementById("us-step-2")?.scrollIntoView({ behavior: "smooth", block: "center" });
          return;
        }
      }
      const gap = wallet ? "" : cardGap(card);
      if (gap) { setPayErr(gap); return; }
      setPayErr("");
      const visits = selectedVisits.map((visit) => ({ ...visit, who: nameOf(visit.memberId) || user.name, line: bookingSummary(visit, kit) }));
      const order = { visits, quantity: visits.length, priceEach: selectedPlan.price, total: selectedPlan.price * visits.length, plan: selectedPlanId, paidWith: wallet ?? "card", at: activatedAt.getTime() };
      setBookedVisits(visits);
      for (const visit of visits) {
        saveOrder({id:newOrderId(),createdAt:order.at,country:"USA",items:[{id:kit ? `membership:${selectedPlanId}` : "membership:premium-visit-1",name:kit?selectedPlan.name:"Biomarker Membership · Visit 1",qty:1,unit:selectedPlan.price,source:"membership",sample:kit?"Kit":"Blood + urine",memberId:visit.memberId,memberName:visit.who}],subtotal:selectedPlan.price,savings:0,fee:0,total:selectedPlan.price,collection:{type:visit.mode,label:visit.line,date:kit?undefined:visit.date,slot:kit?undefined:WINDOWS.find(w=>w.id===visit.windowId)?.label},contact:{name:user.name,email:user.email,phone:user.phone??""},payment:{method:wallet??"card"},status:"pending"});
        if (!kit) {
          const m = members.find(m=>m.id===visit.memberId)!;
          updateMember(m.id,{memberships:[...(m.memberships??[]),{plan:selectedPlanId,startedAt:order.at,renewsAt:plusYear(activatedAt).getTime()}]});
        }
      }
      if (draftKey) sessionStorage.removeItem(draftKey);
      try {
        window.localStorage.setItem("mryoda_usa_order_v2", JSON.stringify(order));
        // Retain the single-visit shape for older readers; the order contains every recipient.
        window.localStorage.setItem("mryoda_usa_visit_v1", JSON.stringify({ ...visits[0], plan: order.plan, paidWith: order.paidWith, at: order.at }));
      } catch { /* optional demo persistence */ }
    }
    activatingRef.current = true;
    setSubmitting(true);
    try {
      /* an upgrade keeps the original member-since date */
      if (!usa || (!kit && people.includes(selfId))) signIn({ name: user.name, email: user.email, phone: user.phone, dob: user.dob, sex: user.sex, testingState: user.testingState, member: true, membershipPlan: selectedPlanId, membershipStartedAt: upgrading ? user.membershipStartedAt ?? activatedAt.getTime() : activatedAt.getTime(), membershipRenewsAt: plusYear(activatedAt).getTime() });
      setUpgraded(upgrading);
      clearMembershipPurchase();
      setComplete(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      activatingRef.current = false;
      setSubmitting(false);
    }
  };

  const tier = tierOf(selectedPlanId);
  const theme = TIER[tier];
  const shell = `relative -mt-[5rem] min-h-[100svh] pt-[112px] ${theme.wash}`;

  if (!hydrated || !purchaseHydrated || ((!user || (!usa && user?.member && !upgrading)) && !complete)) {
    return (
      <div className={`${shell} grid place-items-center px-6`}>
        <span className="font-15" style={{ color: INK3 }}>Opening secure membership checkout…</span>
      </div>
    );
  }

  const quote = upgradeQuote(country);
  const sym = selectedPlan.priceLabel.replace(/[\d.,\s]/g, "");
  const usd = (amount: number) => `$${amount.toLocaleString("en-US")}`;
  const dueLabel = upgrading ? `${sym}${quote.pay.toLocaleString("en-IN")}` : usa ? usd(selectedPlan.price * nPeople) : selectedPlan.priceLabel;
  const listPrice = Number(selectedPlan.listPriceLabel?.replace(/[^\d.]/g, "") ?? 0);
  const payLabel = upgrading ? `Upgrade · Pay ${dueLabel}` : `Pay ${dueLabel}`;

  /* ---------- Welcome (the app's Membership · Welcome) ---------- */
  if (complete) {
    /* built from the region's plan sheet (audit 2026-09-30: the fixed India list promised "doctor review
       and priority slots", which no plan includes, and the USA one promised visits to Initial members) */
    const homeCollection = sheet.included.some((b) => b.icon === "home");
    const visits = selectedPlan.points.find((p) => /testing visits/i.test(p));
    const premiumAdds = selectedPlan.points.filter((p) => !/^all .*benefits/i.test(p)).map((p) => (/testing visits/i.test(p) ? `${p}, ready to book` : p));
    const changes = upgraded ? premiumAdds : [
      "Member prices apply automatically at checkout",
      "My Health is open for you and your family",
      ...(homeCollection ? ["Free home sample collection on every booking"] : []),
      ...(visits ? [`${visits}, ready to book`] : []),
      ...(selectedPlan.kind === "panel" ? [`${selectedPlan.name.replace(/ Membership$/, "")} testing is included`] : []),
    ];
    return (
      <div data-co-shell className={`${shell} pb-24`}>
        <div className="mx-auto w-full max-w-[560px] px-5">
          <p className="text-center font-22 font-semibold" style={{ color: INK }}>Welcome</p>
          <div className={`mx-auto mt-8 grid h-24 w-24 place-items-center rounded-full ${theme.soft}`}>
            <span className={`grid h-[72px] w-[72px] place-items-center rounded-full text-white ${tier === "initial" ? "bg-[linear-gradient(135deg,#6FCB82,#14502E)] shadow-[0_18px_40px_-20px_rgba(20,80,46,.8)]" : "bg-[linear-gradient(135deg,#F6DFAE,#C9902F)] shadow-[0_18px_40px_-20px_rgba(201,144,47,.8)]"}`}>
              <CheckGlyph className="h-9 w-9" />
            </span>
          </div>
          <h1 className="mt-6 text-center font-26 font-semibold" style={{ color: INK }}>
            {upgraded ? `You're Premium now, ${first}` : selectedPlan.id === "premium" ? `Welcome to My Health, ${first}` : usa ? `Welcome to Mr Yoda, ${first}` : `Welcome to the Club, ${first}`}
          </h1>
          <p className="mx-auto mt-3 max-w-[440px] text-center font-15" style={{ color: INK3 }}>
            {selectedPlan.id === "premium"
              ? usa
                ? `${bookedVisits.length > 1 ? `Your ${bookedVisits.length} Biomarker Memberships are` : "Your Biomarker Membership is"} active until ${fmtDate(plusYear(today))}. Visit 1 is booked for each person; book visit 2 in MyHealth three to six months later.`
                : `Your Premium Membership is active until ${fmtDate(plusYear(today))}. Your two testing visits are ready in My Health: a 100+ biomarker check first, then the risk tests My Health picks for you.`
              : usa ? `Your ${selectedPlan.name} order is confirmed. Results arrive in MyHealth.` : `Your membership is active until ${fmtDate(plusYear(today))}. Member prices now apply to every booking for you and your family.`}
          </p>
          {usa && bookedVisits.length > 0 && <section aria-label="Confirmed bookings" className="mx-auto mt-4 grid max-w-[460px] gap-3">
            {bookedVisits.map((visit) => <div key={visit.memberId} className="rounded-[18px] bg-white px-4 py-3 font-15" style={{ color: INK }}>
              <p className="font-semibold">{visit.who}</p>
              <p className="mt-1" style={{ color: INK3 }}>{visit.line}</p>
            </div>)}
            <p className="text-center font-15 font-medium" style={{ color: INK }}>Total paid: {usd(selectedPlan.price * bookedVisits.length)}{bookedVisits.length > 1 ? ` · ${bookedVisits.length} people · ${selectedPlan.priceLabel} each` : ""}</p>
          </section>}
          <div className="mt-8">
            <MembershipTierCard tier={tier} name={usa ? bookedVisits.map(v=>v.who).join(" & ") : user?.name} planLabel={selectedPlan.label} since={fmtMonthLong(user?.membershipStartedAt ? new Date(user.membershipStartedAt) : today)} renews={fmtDateLong(user?.membershipRenewsAt ? new Date(user.membershipRenewsAt) : plusYear(today))} active />
          </div>
          <section className={`${CARD} mt-6 p-5`} aria-labelledby="mc-changes">
            <h2 id="mc-changes" className="font-20 font-semibold" style={{ color: INK }}>What changes now</h2>
            <ul className="mt-4 grid gap-3">
              {changes.map((c) => (
                <li key={c} className="flex items-start gap-3 font-15" style={{ color: INK }}>
                  <CheckGlyph className={`mt-0.5 h-5 w-5 shrink-0 ${theme.tick}`} /> {c}
                </li>
              ))}
            </ul>
          </section>
          {/* every plan opens My Health (launch bridge: the account overview); the account is the quiet second way */}
          <a href={MY_HEALTH_HREF} className="mt-6 flex h-[52px] w-full items-center justify-center gap-1.5 rounded-full font-16 font-semibold text-white transition-colors hover:brightness-110" style={{ backgroundColor: BTN_GREEN }}>
            Open My Health <ArrowRight className="h-4 w-4" />
          </a>
          <a href="/account" className="mt-3 flex h-[52px] w-full items-center justify-center rounded-full border border-[#E3E8E1] bg-white font-16 font-semibold text-[#1C1E1C] transition-colors hover:border-[#35B34A]/55 hover:bg-[#ECF7EE]">
            Go to my account
          </a>
          <p className="mt-4 text-center font-14" style={{ color: INK3 }}>Demo {usa ? "checkout" : "membership activation"}. No real payment was taken.</p>
        </div>
      </div>
    );
  }

  /* ---------- Plans + Confirm ---------- */
  return (
    <div data-co-shell className={`${shell} pb-[140px] min-[1000px]:pb-24`}>
      <div className="mx-auto w-full max-w-[1180px] px-5 min-[1000px]:px-8">
        {/* top bar: the app's back circle and screen title */}
        <div className="flex items-center gap-3">
          <a href="/membership" aria-label="Back to membership" className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[#E3E8E1] bg-white text-[#1C1E1C] transition-colors hover:bg-[#F3F6F3]">
            <svg viewBox="0 0 18 18" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M11 3 5 9l6 6" /></svg>
          </a>
          <h1 className="font-22 font-semibold" style={{ color: INK }}>{upgrading ? "Upgrade to Premium" : "Membership"}</h1>
        </div>

        <div className="mt-5 grid items-start gap-6 min-[1000px]:grid-cols-[minmax(0,1fr)_420px] min-[1000px]:gap-8">
          {/* left: card, plans, benefits */}
          <div className="grid gap-4">
            <MembershipTierCard tier={tier} planLabel={selectedPlan.label} since={fmtMonthLong(upgrading && user?.membershipStartedAt ? new Date(user.membershipStartedAt) : today)} renews={fmtDateLong(plusYear(today))} active={false} />

            <fieldset>
              <legend className="sr-only">Choose your plan</legend>
              {upgrading ? (
                /* upgrade: the plan held now, then Premium, read as "from -> to" */
                <div className="relative grid gap-2.5 min-[700px]:grid-cols-2">
                  <CurrentPlanCard plan={plans.initial} since={user?.membershipStartedAt ? fmtMonth(new Date(user.membershipStartedAt)) : fmtMonth(today)} />
                  <PlanRow plan={selectedPlan} selected onSelect={() => selectPlan("premium")} />
                  <span aria-hidden className="absolute left-1/2 top-1/2 z-10 grid h-9 w-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-[#E3E8E1] bg-white text-[#6B3B12] shadow-[0_8px_20px_-10px_rgba(28,30,28,.35)]">
                    <ArrowRight className="h-4 w-4 rotate-90 min-[700px]:rotate-0" />
                  </span>
                </div>
              ) : (
                <div className="grid gap-2.5 min-[700px]:grid-cols-2">
                  {planIds.map((id) => {
                    const plan = plans[id] ?? plans.initial;
                    return <PlanRow key={id} plan={plan} usa={usa} selected={id === selectedPlanId} onSelect={() => selectPlan(id)} />;
                  })}
                </div>
              )}
            </fieldset>

            <MembershipBenefitsCard country={country} tier={tier} />
            <p className="px-1 font-14" style={{ color: INK3 }}>
              {`${selectedPlan.billingLabel} covers ${selectedPlan.duration}.`} {sheet.footnotes.join(" ")}
            </p>
          </div>

          {/* right: confirm membership */}
          <aside className="grid gap-4" aria-labelledby="mc-confirm">
            <h2 id="mc-confirm" className="px-1 font-22 font-semibold min-[1000px]:mt-1" style={{ color: INK }}>Confirm membership</h2>
            <section className={`${CARD} p-5`}>
              <div className="flex items-center justify-between gap-3">
                <p className="font-20 font-semibold" style={{ color: INK }}>{selectedPlan.name}</p>
                {selectedPlan.label !== selectedPlan.name && <span className={`shrink-0 rounded-full px-3 py-1 font-14 font-medium ${theme.soft} ${theme.softInk}`}>{selectedPlan.label}</span>}
              </div>
              <div className="mt-4 grid gap-3">
                <Row label="Billing" value={usa && kit ? selectedPlan.billingLabel : `${selectedPlan.billingLabel} · until ${fmtDate(plusYear(today))}`} />
                <Row label="Covers" value={usa ? (kit ? "One person" : `${nPeople} ${nPeople === 1 ? "person" : "people"} · 2 visits each`) : family > 0 ? `You + ${family} family member${family > 1 ? "s" : ""}` : "You and your family"} />
                {multiMembership && <Row label="Memberships" value={`${nPeople} × ${selectedPlan.priceLabel} per year`} />}
                <Row label="Starts" value={`Today · ${fmtDate(today)}`} />
                {usa && selectedPlan.listPriceLabel && <Row label="List price" value={usd(listPrice * nPeople)} />}
                {usa && selectedPlan.listPriceLabel && <Row label="Launch offer" value={`- ${usd((listPrice - selectedPlan.price) * nPeople)}`} />}
                <hr className="border-[#E3E8E1]" />
                {upgrading && <Row label="Premium, one year" value={selectedPlan.priceLabel} />}
                {upgrading && <Row label="Initial year credited" value={`- ${quote.credit}`} />}
                <Row label="Total today" value={dueLabel} />
              </div>
              <ul className="mt-4 grid gap-2 border-t border-[#E3E8E1] pt-4">
                {selectedPlan.points.map((pt) => (
                  <li key={pt} className="flex items-start gap-2.5 font-14" style={{ color: INK }}>
                    <CheckGlyph className="mt-px h-4 w-4 shrink-0 text-[#35B34A]" /> {pt}
                  </li>
                ))}
              </ul>
            </section>

            {usa ? (
              <>
                <UsaWhoAndWhere kit={kit} value={usBooking} onChange={updateBooking} multi={multiMembership ? {
                  unavailable: activeMembers, people, active: activeId, onToggle: togglePerson,
                  onActive: (id) => setGroup((g) => ({ ...g, active: id })),
                  priceEach: selectedPlan.priceLabel,
                } : undefined} />
                <UsaPayment card={card} onCard={(c) => { setCard(c); setPayErr(""); }} onExpress={(w) => activate(w)} />
                <p className="px-1 font-14" style={{ color: INK3 }}>By paying you agree to the membership terms. Refundable within seven days if no visit has taken place.</p>
              </>
            ) : (<>
            <p className="px-1 font-15" style={{ color: INK3 }}>Pay with</p>
            <div role="radiogroup" aria-label="Payment method" className="grid gap-2.5">
              {methods.map((m) => {
                const on = method === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => setMethod(m.id)}
                    className={`flex w-full items-center gap-3.5 rounded-[20px] px-4 py-3.5 text-left transition-colors ${on ? "border-[1.5px] border-[#35B34A] bg-[#F2FAF3]" : "border border-[#E3E8E1] bg-white hover:bg-[#FAFBF9]"}`}
                  >
                    <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-[12px] ${on ? "bg-white" : "bg-[#F3F6F3]"}`}>{m.mark}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-16 font-semibold" style={{ color: INK }}>{m.title}</span>
                      <span className="block font-14" style={{ color: INK3 }}>{m.sub}</span>
                    </span>
                    <Radio on={on} />
                  </button>
                );
              })}
              {<button type="button" className="flex w-full items-center gap-3.5 rounded-[24px] border border-dashed border-[#C9D1C8] px-4 py-3.5 text-left transition-colors hover:bg-white/60">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#0D382B] text-white">
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><path d="M12 5v14M5 12h14" /></svg>
                </span>
                <span className="font-16 font-medium text-[#0D382B]">Add a new UPI ID or card</span>
              </button>}
            </div>
            <p className="px-1 font-14 text-[#5B655F]">
              Payments encrypted and PCI-compliant · UPI, cards and netbanking
            </p>
            <p className="px-1 font-14" style={{ color: INK3 }}>By joining you agree to the membership terms. Refundable within seven days if no benefit has been used.</p>

            </>)}
            {/* summary bar: pinned to the bottom on phones; on wide screens it sticks to the bottom of the
                window while this column is in view, so Pay is always reachable (the column is taller than the screen) */}
            <div data-pay-bar className="fixed inset-x-0 bottom-0 z-[40] border-t border-[#E3E8E1] bg-[#FAFBF9]/95 px-4 pb-[max(16px,env(safe-area-inset-bottom))] pt-4 backdrop-blur-[10px] min-[1000px]:sticky min-[1000px]:bottom-4 min-[1000px]:rounded-[24px] min-[1000px]:border min-[1000px]:bg-[#FAFBF9] min-[1000px]:px-4 min-[1000px]:pb-4 min-[1000px]:shadow-[0_18px_50px_-24px_rgba(28,30,28,.35)] min-[1000px]:backdrop-blur-none">
              <div className="mx-auto flex max-w-[1180px] items-end justify-between gap-4 min-[1000px]:max-w-none">
                <div>
                  <p className="font-14 font-medium" style={{ color: INK3 }}>Total today</p>
                  <p className="font-20 font-semibold" style={{ color: INK }}>{dueLabel}</p>
                </div>
                <p className="font-14" style={{ color: INK3 }}>{usa ? "Secure payment by Stripe" : "Cancel anytime"}</p>
              </div>
              <button
                type="button"
                onClick={() => activate()}
                disabled={submitting || selectedPlan.pricingPending}
                data-pay
                className="mx-auto mt-3 flex h-[52px] w-full max-w-[1180px] items-center justify-center rounded-full font-16 font-semibold text-white transition-[filter,transform] hover:brightness-110 active:translate-y-px disabled:opacity-70 min-[1000px]:max-w-none"
                style={{ backgroundColor: BTN_GREEN }}
              >
                {submitting ? "Processing…" : payLabel}
              </button>
              {payErr && <p role="alert" className="mx-auto mt-2 max-w-[1180px] text-center font-14 text-[#B3261E] min-[1000px]:max-w-none">{payErr}</p>}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
