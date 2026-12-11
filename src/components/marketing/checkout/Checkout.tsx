"use client";

import { UsaPayment, UsaWhoAndWhere, bookingGap, bookingSummary, cardGap, emptyBooking, emptyCard, type UsaBooking, type UsaCard } from "./UsaMembershipBooking";
import { UpgradeToPremium } from "../MembershipUpgrade";
import { OrderMembershipPicker, useOrderMembership } from "../MembershipPicker";
import { useStickyFit } from "../useStickyFit";
import { setOrderMembership } from "@/lib/membership";
import { MY_HEALTH_HREF } from "@/lib/site";
import { beneficiaryUser } from "@/lib/usa-membership";
import { myHealthFor } from "@/lib/myhealth";
import { WINDOWS } from "./UsaMembershipBooking";
import { useEffect, useState } from "react";
import { useCart } from "../CartProvider";
import { useRegion } from "@/context/region.context";
import { useAccount } from "@/context/account.context";
import { Wrap } from "../Shared";
import { Check, ArrowRight, Plus, Chevron } from "../ui";
import { IncludedMembershipCard } from "../MembershipTierCard";
import { catalogById, COMPLIMENTARY_MEMBERSHIP_ID, COMPLIMENTARY_MYHEALTH_US_ID, fmt, unitPrice, memberDiscountBase, isVisitId, sampleFor, visit2Benefit } from "@/lib/catalog";
import { newOrderId, saveOrder, getOrders, displayDate, whenOf, type Order, type OrderItem } from "@/lib/orders";
import { beginNavigation } from "@/lib/route-loader-boot";
import { LoungeSessionBoard, type LoungePick } from "./LoungeSession";
import { LOUNGE_ADDRESS, LOUNGE_ADVANCE_IN, LOUNGE_PICK_KEY, LOUNGE_SESSIONS, loungeDays, loungeDrawWindows, loungeFree, loungeSessionLabel } from "@/lib/lounge";
import { LoungeDrawWindows, LoungeTherapyPicker } from "./LoungeTherapies";
import { useLoungeTherapies } from "../useLoungeTherapies";
import { therapyByKey } from "@/lib/lounge-care-data";
import { therapyFrom } from "@/lib/lounge-therapy-details";

/* the session chosen on the Lounge page, if it is still a bookable day and session */
const loungePickFromPage = (): LoungePick => {
  try {
    const raw = typeof window === "undefined" ? null : window.sessionStorage.getItem(LOUNGE_PICK_KEY);
    const p = raw ? (JSON.parse(raw) as Partial<LoungePick>) : null;
    if (p && typeof p.date === "string" && typeof p.start === "string" && loungeDays().includes(p.date) && LOUNGE_SESSIONS.some((x) => x.start === p.start)) return { date: p.date, start: p.start };
  } catch {
    /* unreadable: start empty */
  }
  return { date: "", start: "" };
};

const MEMBER_RATE = 0.1;
const STEPS = ["Details", "Confirm", "Collection & slot", "Payment"] as const;
const SLOTS = ["7:00 - 9:00 AM", "9:00 - 11:00 AM", "11:00 AM - 1:00 PM", "2:00 - 4:00 PM", "4:00 - 6:00 PM", "6:00 - 8:00 PM"];
/* tests drawn more than once (catalog `slotsRequired`): the GTT books three timed draws,
   each with its own date and slot, on top of the order's single collection slot */
type Draw = { date: string; slot: string };
const DRAW_LABELS: Record<number, readonly string[]> = { 3: ["Draw 1 · fasting", "Draw 2 · 1 hour", "Draw 3 · 2 hours"] };
const DRAW_INTRO: Record<number, string> = { 3: "Fasting draw first, then one and two hours after the glucose drink. Book all three slots on the same day, in order." };
const COUNT_WORDS = ["", "one", "two", "three", "four", "five", "six"];
const drawLabel = (n: number, i: number) => DRAW_LABELS[n]?.[i] ?? `Draw ${i + 1}`;
/* chronological key: ISO dates sort as text, slots by their position in SLOTS */
const drawKey = (d: Draw) => `${d.date}#${String(SLOTS.indexOf(d.slot)).padStart(2, "0")}`;
const drawsInOrder = (ds: Draw[]) => ds.every((d, i) => i === 0 || drawKey(ds[i - 1]) < drawKey(d));
/* the timed draws belong to one visit: same date, and not a date that has already passed */
const drawsSameDay = (ds: Draw[]) => ds.every((d) => d.date === ds[0].date);
const drawsNotPast = (ds: Draw[]) => ds.every((d) => d.date >= todayISO());
const LAB_CITIES: Record<string, readonly string[]> = {
  India: ["Hyderabad"],
};
const RELATIONS = ["Myself", "Spouse", "Child", "Parent", "Other"];
const emailOk = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim());
const phoneOk = (p: string) => p.replace(/\D/g, "").length >= 10;
const pad2 = (n: number) => String(n).padStart(2, "0");
const isoOffset = (days: number) => {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
};
const todayISO = () => isoOffset(0);

const field =
  "w-full rounded-[14px] border border-hair-strong bg-white px-4 py-3 font-15 text-ink outline-none transition-colors focus:border-brand placeholder:text-ink-3";
const label = "block font-14 font-medium text-ink";

/* ---------- pickers ----------
   Modelled on the appointment-list reference: day tabs with a green underline (Today,
   Tomorrow, then weekday + date), period headings, one full-width row per slot with a
   clock and a check circle, and a summary line of what is selected. Slots already past
   today are greyed with "Passed". Both controls are radiogroups for keyboard users. */
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAYS_AHEAD = 7; // a week of tabs fits a 1440 column without scrolling; phones swipe
const SLOT_START_HOUR = [7, 9, 11, 14, 16, 18];
const SLOT_PERIODS: readonly { name: string; from: number; to: number }[] = [
  { name: "Morning", from: 0, to: 2 },
  { name: "Afternoon", from: 2, to: 4 },
  { name: "Evening", from: 4, to: 6 },
];
const dayWord = (iso: string, i: number) => (i === 0 ? "Today" : i === 1 ? "Tomorrow" : WEEKDAYS[new Date(`${iso}T12:00:00`).getDay()]);
const longDay = (iso: string) => {
  if (!iso) return "";
  const d = new Date(`${iso}T12:00:00`);
  return `${WEEKDAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]}`;
};

const ClockIcon = ({ className = "h-[18px] w-[18px]" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.5V12l3 2" />
  </svg>
);

function DayTabs({ value, onChange, ariaLabel }: { value: string; onChange: (iso: string) => void; ariaLabel: string }) {
  const days = Array.from({ length: DAYS_AHEAD }, (_, i) => isoOffset(i));
  const [more, setMore] = useState(() => Boolean(value) && !days.includes(value));
  return (
    <div>
      <div role="radiogroup" aria-label={ariaLabel} data-lenis-prevent className="flex overflow-x-auto border-b border-hair [scrollbar-width:none] [&::-webkit-scrollbar]:hidden max-[600px]:[mask-image:linear-gradient(90deg,#000_88%,transparent)]">
        {days.map((iso, i) => {
          const on = value === iso;
          const d = new Date(`${iso}T12:00:00`);
          return (
            <button
              key={iso}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onChange(iso)}
              className={`relative min-w-[84px] shrink-0 flex-1 px-2 pb-3 pt-1.5 text-center transition-colors ${on ? "text-accentink" : "text-ink-2 hover:text-ink"}`}
            >
              <span className="block font-13 font-semibold leading-none">{dayWord(iso, i)}</span>
              <span className="mt-1.5 block font-22 font-semibold leading-none tabular-nums">{d.getDate()}</span>
              <span className={`mt-1 block font-13 leading-none ${on ? "text-accentink" : "text-ink-2"}`}>{MONTHS[d.getMonth()]}</span>
              {on && <span aria-hidden className="absolute inset-x-1 -bottom-px h-[3px] rounded-full bg-accentink" />}
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setMore(true)}
          aria-expanded={more}
          className={`relative min-w-[96px] shrink-0 px-2 pb-3 pt-1.5 text-center font-13 font-semibold leading-none transition-colors ${more ? "text-accentink" : "text-ink-2 hover:text-ink"}`}
        >
          Other date
          <span className="mt-1.5 block font-13 font-medium leading-none text-ink-2">Calendar</span>
          {more && <span aria-hidden className="absolute inset-x-1 -bottom-px h-[3px] rounded-full bg-accentink" />}
        </button>
      </div>
      {more && <input type="date" value={value} min={todayISO()} onChange={(e) => onChange(e.target.value)} aria-label={`${ariaLabel} (calendar)`} className={`${field} mt-3 max-w-[260px]`} />}
    </div>
  );
}

/* one row per slot. `marks` labels auto-selected rows (the GTT's later draws); `needAfter` is how
   many later slots a pick must leave free that day (two for the GTT). */
function SlotList({ value, onChange, date, marks = {}, needAfter = 0, ariaLabel }: { value: string; onChange: (slot: string) => void; date: string; marks?: Record<string, string>; needAfter?: number; ariaLabel: string }) {
  const isToday = date === todayISO();
  const nowHour = new Date().getHours();
  return (
    <div role="radiogroup" aria-label={ariaLabel} className="grid gap-5">
      {SLOT_PERIODS.map((period) => (
        <div key={period.name}>
          <p className="font-15 font-semibold text-ink">{period.name}</p>
          <div className="mt-2.5 grid gap-2">
            {SLOTS.slice(period.from, period.to).map((sl, k) => {
              const i = period.from + k;
              const passed = isToday && SLOT_START_HOUR[i] <= nowHour;
              const tooLate = i + needAfter >= SLOTS.length;
              const disabled = passed || tooLate;
              const on = value === sl;
              const mark = marks[sl];
              const lit = on || Boolean(mark);
              return (
                <button
                  key={sl}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  disabled={disabled}
                  onClick={() => onChange(sl)}
                  className={`flex w-full items-center gap-3 rounded-[12px] border px-4 py-3.5 text-left transition-colors ${
                    lit ? "border-brand/40 bg-brand/10" : disabled ? "cursor-not-allowed border-hair bg-card-2/70 text-ink-3" : "border-hair-strong bg-white hover:bg-[#ecf7ee]"
                  }`}
                >
                  <ClockIcon className={`h-[18px] w-[18px] shrink-0 ${lit ? "text-accentink" : disabled ? "text-ink-3" : "text-ink-2"}`} />
                  <span className={`font-15 font-semibold ${disabled ? "text-ink-3" : "text-ink"}`}>{sl}</span>
                  <span className="ml-auto flex items-center gap-3">
                    {passed && <span className="t-caption">Passed</span>}
                    {!passed && tooLate && <span className="t-caption">No later slots</span>}
                    {mark && <span className="rounded-full bg-brand/12 px-2.5 py-1 t-chip text-accentink">{mark}</span>}
                    <span aria-hidden className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 transition-colors ${lit ? "border-accentink bg-accentink text-white" : "border-hair-strong bg-white"}`}>
                      {lit && <Check className="h-3.5 w-3.5" />}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

function SelectedLine({ label, when }: { label: string; when: string }) {
  return (
    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-hair bg-card-2/60 px-4 py-3">
      <div>
        <span className="block t-eyebrow text-ink-2">{label}</span>
        <span className="mt-0.5 block font-15 font-semibold text-ink">{when}</span>
      </div>
      <span className="grid h-7 w-7 place-items-center rounded-full bg-accentink text-white"><Check className="h-3.5 w-3.5" /></span>
    </div>
  );
}

/* native select with our own, centred chevron */
function SelectField({ className = "", children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <span className="relative block">
      <select {...props} className={`${field} appearance-none pr-11 ${className}`}>
        {children}
      </select>
      <Chevron className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-2" />
    </span>
  );
}

function StepShell({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="t-h3">{title}</h2>
      {sub && <p className="mt-1.5 t-secondary">{sub}</p>}
      <div className="mt-6">{children}</div>
    </div>
  );
}

function Toggle({ on, ...rest }: { on: boolean } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...rest}
      className={`rounded-[16px] border p-4 text-left transition-colors ${on ? "border-accentink bg-[#EDF3EF] ring-1 ring-accentink" : "border-hair-strong bg-white hover:bg-[#ecf7ee]"} ${rest.className ?? ""}`}
    />
  );
}

export function Checkout() {
  const { lines, subtotal, savings, assign, clear, hydrated } = useCart();
  const { country } = useRegion();
  const { user, signIn, members, addMember } = useAccount();
  /* USA cart (specialist panels ship a kit): who is tested + kit address, then card / Google Pay / Apple Pay,
     the same steps as the membership checkout (6 Nov 2026) */
  const [usB, setUsB] = useState<UsaBooking>(() => emptyBooking());
  const [usCard, setUsCard] = useState<UsaCard>(emptyCard);
  const usSelf = members.find((m) => m.relation === "Myself")?.id ?? "";
  const usBooking = usB.memberId ? usB : { ...usB, memberId: usSelf };

  const rows = lines();
  /* a blood draw needs a home or lab booking: the membership visits, and Yodaara's panel and FRAT (USA cart
     since 11 Nov 2026); everything else in a US cart is a mailed kit */
  const usVisit = country === "USA" && rows.some((r) => isVisitId(r.item.id) || (r.item.source === "yodaara" && r.item.sample === "Blood"));
  const usKit = !usVisit;
  useEffect(()=>{
    if (country !== "USA") return;
    const id = new URLSearchParams(location.search).get("member");
    if (id && members.some(m=>m.id===id)) setUsB(b=>({...b,memberId:id}));
  },[country,members]);
  const sub = subtotal(country);
  const save = savings(country);
  /* India's visit 2: what Premium covers on its risk tests (the line's price is what is left) */
  const cover = rows.reduce((s, { line, item }) => s + (item.cover ?? 0) * line.qty, 0);
  /* a non-member can add Initial or Premium to this order (cart or checkout summary): member prices
     apply now, the plan is paid with the order and starts when it is placed */
  const { plan: joinPlan, fee: joinFee } = useOrderMembership();
  const { ref: summaryRef, top: summaryTop } = useStickyFit<HTMLDivElement>();
  /* an included visit's top-up (India visit 2) is paid as is: the 10% applies to the rest */
  const memberOff = country === "India" && (user?.member || joinPlan) ? memberDiscountBase(rows.map(({ line }) => line), country) * MEMBER_RATE : 0;
  /* the Premium visit 2 planner's ₹1,000 benefit on its recheck lines (the part above it is shown; its charging rule is not confirmed) */
  const v2 = visit2Benefit(rows.map(({ line }) => line), country);
  const total = Math.max(0, sub - memberOff - v2.benefit) + joinFee;

  /* nothing to pay (an included Premium visit booked from MyHealth): the last step books, no payment method */
  const freeOrder = rows.length > 0 && total === 0;
  const stepNames = freeOrder ? [...STEPS.slice(0, 3), "Book"] : STEPS;

  const [step, setStep] = useState(0);
  const [placed, setPlaced] = useState<Order | null>(null);

  // account / contact
  const [signinEmail, setSigninEmail] = useState("");
  const [gName, setGName] = useState("");
  const [gEmail, setGEmail] = useState("");
  const [gPhone, setGPhone] = useState("");
  const contact = user
    ? { name: user.name, email: user.email, phone: user.phone ?? gPhone }
    : { name: gName, email: gEmail, phone: gPhone };

  // members
  const selfMember = { id: "self", name: contact.name || "Myself", relation: "Myself" };
  const allMembers = members.length ? members : [selfMember];
  const defaultMemberId = allMembers[0]?.id ?? "self";
  const memberName = (id?: string) => allMembers.find((m) => m.id === (id ?? defaultMemberId))?.name ?? selfMember.name;
  const [showAddMember, setShowAddMember] = useState(false);
  const [mName, setMName] = useState("");
  const [mRel, setMRel] = useState("Child");
  const [mAge, setMAge] = useState("");

  // collection
  const [collType, setCollType] = useState<"home" | "lab">("home");
  const [line1, setLine1] = useState("");
  const [city, setCity] = useState("");
  const [stateN, setStateN] = useState("");
  const [pincode, setPincode] = useState("");
  const [labCity, setLabCity] = useState(LAB_CITIES[country]?.[0] ?? "");
  const [date, setDate] = useState("");
  const [slot, setSlot] = useState("");
  /* per-test timed draws (GTT): explicit picks per draw; a draw without its own date follows the order date */
  const [draws, setDraws] = useState<Record<string, Draw[]>>({});
  const multiRows = rows.filter(({ item }) => (item.slotsRequired ?? 1) > 1);
  /* a cart of only timed-draw tests has no separate order slot: the first draw is the order's collection */
  const onlyMulti = rows.length > 0 && multiRows.length === rows.length;
  const drawsFor = (id: string, n: number): Draw[] => Array.from({ length: n }, (_, i) => ({ date: draws[id]?.[i]?.date || date, slot: draws[id]?.[i]?.slot ?? "" }));
  const setDrawDates = (id: string, n: number, iso: string) =>
    setDraws((prev) => {
      const cur = Array.from({ length: n }, (_, k) => prev[id]?.[k] ?? { date: "", slot: "" });
      return { ...prev, [id]: cur.map((d) => ({ ...d, date: iso })) };
    });
  /* choosing a draw fills the draws after it with the next slots, so the usual case is one tap;
     the later chips stay editable */
  const setDrawSlot = (id: string, n: number, i: number, sl: string) =>
    setDraws((prev) => {
      const cur = Array.from({ length: n }, (_, k) => prev[id]?.[k] ?? { date: "", slot: "" });
      const start = SLOTS.indexOf(sl);
      cur[i] = { ...cur[i], slot: sl };
      for (let k = i + 1; k < n; k++) cur[k] = { ...cur[k], slot: SLOTS[start + (k - i)] ?? "" };
      return { ...prev, [id]: cur };
    });
  const drawsState = (id: string, n: number) => {
    const ds = drawsFor(id, n);
    const filled = ds.every((d) => d.date && d.slot);
    const sameDay = filled && drawsSameDay(ds);
    const notPast = filled && drawsNotPast(ds);
    return { ds, filled, sameDay, notPast, ordered: filled && drawsInOrder(ds) && sameDay && notPast };
  };
  const drawsValid = multiRows.every(({ item }) => drawsState(item.id, item.slotsRequired ?? 1).ordered);
  const [preferredDoctor, setPreferredDoctor] = useState("");

  /* Yodaara (user, 2026-10-14): its bookings come through this checkout now, so the questions its own
     checkout asked come with them: the parent or guardian (the contact), the child's first name and how
     FRAT's doctor's authorisation is handled (the panel includes FRAT). India only, as the items are. */
  const ydRows = rows.filter(({ line, item }) => item.source === "yodaara" && !line.complimentary);
  const hasYd = ydRows.length > 0;
  const onlyYd = hasYd && rows.every(({ line, item }) => line.complimentary || item.source === "yodaara");
  const [ydChild, setYdChild] = useState("");
  const [ydAuth, setYdAuth] = useState<"consult" | "upload">("consult");
  const [ydRx, setYdRx] = useState(""); // the prescription file's name
  const ydValid = !hasYd || ydAuth === "consult" || Boolean(ydRx);

  /* Yoda Lounge (20 Nov 2026): a Horizon booking is a session at the Lounge, not a home or lab collection.
     One place for each booked person; the blood sample is taken at the Lounge or at home that morning. */
  const loungeRows = country === "India" ? rows.filter(({ item }) => item.source === "lounge") : [];
  const hasLounge = loungeRows.length > 0;
  const onlyLounge = hasLounge && rows.every(({ line, item }) => line.complimentary || item.source === "lounge");
  const loungePlaces = loungeRows.reduce((n, { line }) => n + line.qty, 0);
  /* a Lounge booking carries no member discount, so it is left out of the "join and save" figure */
  const loungeValue = loungeRows.reduce((n, { line, item }) => n + unitPrice(item, country) * line.qty, 0);
  const [lounge, setLounge] = useState<LoungePick>(loungePickFromPage);
  const [loungeBlood, setLoungeBlood] = useState<"lounge" | "home">("lounge");
  /* at home: a morning window that fits before the session (it resets when the session no longer allows it) */
  const [drawPick, setDrawPick] = useState("");
  const drawWindow = loungeDrawWindows(lounge.start).includes(drawPick) ? drawPick : "";
  /* therapies asked for with the visit: requests the physician confirms, nothing charged here */
  const { keys: therapyKeys, toggle: toggleTherapy, clear: clearTherapies } = useLoungeTherapies();
  const therapies = hasLounge ? therapyKeys.flatMap((k) => { const t = therapyByKey(k); return t ? [{ key: t.key, title: t.title }] : []; }) : [];
  const loungeValid = !hasLounge || Boolean(lounge.date && lounge.start && loungeFree(lounge.date, lounge.start) >= loungePlaces && (loungeBlood === "lounge" || drawWindow));
  const loungeWhen = lounge.date && lounge.start ? `${longDay(lounge.date)} · ${loungeSessionLabel(lounge.start)}` : "";
  /* part payment (off until LOUNGE_ADVANCE_IN is set): the advance for each person now, the balance at the Lounge */
  const [payPart, setPayPart] = useState(false);
  const loungeAdvance = hasLounge && LOUNGE_ADVANCE_IN ? LOUNGE_ADVANCE_IN * loungePlaces : 0;
  const canPayPart = loungeAdvance > 0 && loungeAdvance < total;
  const payNow = payPart && canPayPart ? loungeAdvance : total;
  const stepLabels = stepNames.map((s, i) => (i === 2 && hasLounge ? (onlyLounge ? "Your session" : "Session & collection") : s));

  // payment (a Lounge booking is confirmed only once it is paid, so no cash on collection)
  const methods = country === "India" ? ["UPI", "Card", "Netbanking", "Wallet balance", "Cash on collection"].filter((m) => !(hasLounge && m === "Cash on collection")) : ["Card"];
  const [method, setMethod] = useState(methods[0]);
  const [upi, setUpi] = useState("");
  const [bank, setBank] = useState("");
  const [cardNo, setCardNo] = useState("");
  const [cardName, setCardName] = useState("");
  const [exp, setExp] = useState("");
  const [cvv, setCvv] = useState("");
  const [err, setErr] = useState("");

  /* Yodaara (user, 21 Oct: "keep the questions how like in the previous separate checkout"): its own checkout
     required the phone, as the care team calls to coordinate the visit, so a Yodaara order needs one here too */
  const accountValid = (country !== "USA" || phoneOk(contact.phone ?? "")) && (Boolean(user) || (gName.trim() && emailOk(gEmail))) && (!hasYd || phoneOk(contact.phone ?? ""));
  const addressOk = Boolean(line1.trim() && city.trim() && pincode.trim());
  /* a home blood draw before the Lounge visit needs the address, unless the other tests' home visit already asks for it */
  const loungeHomeAddress = hasLounge && loungeBlood === "home" && (onlyLounge || collType === "lab");
  const collectionValid = country === "USA"
    ? bookingGap(usBooking, usKit) === ""
    : loungeValid && (!loungeHomeAddress || addressOk) && (onlyLounge || Boolean((onlyMulti || (date && slot)) && drawsValid && (collType === "lab" ? labCity : addressOk)));

  if (hydrated && rows.length === 0 && !placed) {
    return (
      <section className="bg-[#FAFAF7] py-[110px] max-[600px]:py-16">
        <Wrap>
          <div className="mx-auto max-w-[520px] rounded-[28px] bg-white p-12 text-center ring-1 ring-hair-strong max-[600px]:p-8">
            <h1 className="t-h3">Nothing to check out</h1>
            <p className="mt-2 t-secondary">{country === "USA" ? "Review membership inclusions or choose a specialist panel to get started." : "Your cart is empty. Add a test to get started."}</p>
            <a href={country === "USA" ? "/membership#plans" : "/shop-tests"} className="btn-primary mt-6 px-7 py-3.5">{country === "USA" ? "View membership" : "Browse tests"}</a>
          </div>
        </Wrap>
      </section>
    );
  }

  const doSignIn = () => {
    if (country === "USA") { window.location.assign("/login?next=%2Fcheckout"); return; }
    if (!emailOk(signinEmail)) return;
    signIn({ email: signinEmail.trim() });
  };
  const doAddMember = () => {
    if (!mName.trim()) return;
    const created = addMember({ name: mName.trim(), relation: mRel, age: mAge.trim() || undefined });
    setMName("");
    setMAge("");
    setShowAddMember(false);
    return created.id;
  };

  const placeOrder = (wallet?: "google" | "apple") => {
    setErr("");
    if (usVisit) {
      const recipient = members.find(m=>m.id===usBooking.memberId);
      if (!user || !recipient) return setErr("Choose the member who is being tested.");
      const own = getOrders().filter(o=>o.items.some(i=>i.memberId ? i.memberId===recipient.id : (i.memberName||o.contact.name)===recipient.name));
      const state = myHealthFor(beneficiaryUser(recipient,user),own,"USA");
      const n = rows.some(r=>r.item.id==="membership:premium-visit-2") ? 2 : 1;
      if (state.visits.find(v=>v.n===n)?.state !== "available") return setErr("This visit is not available for this person. Check their bookings in MyHealth.");
    }
    if (country === "USA") { const gap = bookingGap(usBooking, usKit) || (wallet || freeOrder ? "" : cardGap(usCard)); if (gap) return setErr(gap); }
    if (country === "India" && !freeOrder && method === "UPI" && !upi.includes("@")) return setErr("Enter a valid UPI ID, like name@bank.");
    if (country === "India" && !freeOrder && method === "Netbanking" && !bank) return setErr("Choose your bank.");
    if (country === "India" && !freeOrder && (method === "Card" || method === "HSA / FSA") && (cardNo.replace(/\s/g, "").length < 12 || cvv.length < 3 || !exp)) return setErr("Check your card number, expiry and CVV.");
    if (!contact.phone?.trim()) return setErr("Add a contact number for collection updates.");
    if (!loungeValid) return setErr(lounge.start && loungeBlood === "home" && !drawWindow ? "Choose a time for your home blood collection." : "Choose your session at Yoda Longevity. The one you picked may have filled up.");
    if (!drawsValid) return setErr("Choose all three collection slots for the Glucose Tolerance Test: the same day, from today onwards, in order.");
    const order: Order = {
      id: newOrderId(),
      createdAt: Date.now(),
      country,
      items: rows.map(({ line, item }) => {
        const n = item.slotsRequired ?? 1;
        const it: OrderItem = {
          id: item.id,
          name: item.name,
          qty: line.qty,
          unit: line.complimentary ? 0 : unitPrice(item, country),
          source: item.source,
          sample: sampleFor(item, country),
          memberId: country === "USA" ? usBooking.memberId : line.memberId,
          memberName: item.source === "yodaara" ? ydChild.trim() || "Your child" : country === "USA" ? memberName(usBooking.memberId) : memberName(line.memberId),
        };
        if (line.complimentary) it.complimentary = true;
        if (item.source === "lounge") it.collection = { date: lounge.date, slot: loungeSessionLabel(lounge.start) };
        if (n > 1) {
          /* one slot per timed draw; `collection` mirrors the first for single-slot readers */
          it.collections = drawsFor(item.id, n).map((d) => ({ date: d.date, slot: d.slot }));
          it.collection = it.collections[0];
        }
        return it;
      }).concat(
        joinPlan
          ? [{ id: `membership:${joinPlan.id}`, name: `${joinPlan.name} · 1 year`, qty: 1, unit: joinFee, source: "membership", sample: "No sample", memberName: contact.name }]
          : [],
      ),
      subtotal: sub + joinFee,
      savings: save + memberOff + v2.benefit,
      ...(v2.benefit > 0 ? { benefit: v2.benefit } : {}),
      fee: 0,
      total,
      collection: country === "USA" ? { type: usKit ? "home" : usBooking.mode, label: bookingSummary(usBooking, usKit), date: usKit ? "" : usBooking.date, slot: usKit ? "" : WINDOWS.find(w=>w.id===usBooking.windowId)?.label } : onlyLounge ? { type: "lab", label: LOUNGE_ADDRESS, date: lounge.date, slot: loungeSessionLabel(lounge.start) } : {
        type: collType,
        label: collType === "home" ? `${line1}, ${city} ${pincode}`.trim() : `${labCity} lab center`,
        date: onlyMulti ? drawsFor(multiRows[0].item.id, multiRows[0].item.slotsRequired ?? 1)[0].date : date,
        slot: onlyMulti ? drawsFor(multiRows[0].item.id, multiRows[0].item.slotsRequired ?? 1)[0].slot : slot,
      },
      contact,
      payment: { method: freeOrder ? "Included in membership" : method },
      preferredDoctor: preferredDoctor.trim() || undefined,
      yodaara: hasYd ? { child: ydChild.trim() || undefined, authorisation: ydAuth, prescription: ydAuth === "upload" ? ydRx : undefined } : undefined,
      lounge: hasLounge
        ? {
            date: lounge.date,
            start: lounge.start,
            end: LOUNGE_SESSIONS.find((x) => x.start === lounge.start)?.end ?? "",
            places: loungePlaces,
            blood: loungeBlood,
            where: LOUNGE_ADDRESS,
            ...(loungeBlood === "home" ? { homeAddress: `${line1}, ${city} ${pincode}`.trim(), bloodWindow: drawWindow } : {}),
            ...(therapies.length ? { therapies } : {}),
            ...(payNow < total ? { paidNow: payNow } : {}),
          }
        : undefined,
    };
    saveOrder(order);
    /* a membership added in the order summary starts now (a guest's contact details become the account) */
    if (joinPlan) {
      const start = new Date(order.createdAt);
      signIn({ name: contact.name, email: contact.email, phone: contact.phone, member: true, membershipPlan: joinPlan.id, membershipStartedAt: order.createdAt, membershipRenewsAt: new Date(start.getFullYear() + 1, start.getMonth(), start.getDate()).getTime() });
      setOrderMembership(null);
    }
    /* the ₹9,999 rule: the complimentary Initial Membership in the order starts the buyer's membership */
    if (user && !user.member && order.items.some((it) => it.id === COMPLIMENTARY_MEMBERSHIP_ID)) {
      signIn({ name: user.name, email: user.email, phone: user.phone, member: true, membershipPlan: "initial", membershipStartedAt: order.createdAt });
    }
    setPlaced(order);
    clear();
    if (hasLounge) clearTherapies();
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  };

  /* ---------- confirmation ---------- */
  if (placed) {
    const pl = placed.lounge;
    const placedOnlyLounge = Boolean(pl) && placed.items.every((it) => it.complimentary || it.source === "lounge" || it.source === "membership");
    return (
      <section className="bg-[#FAFAF7] py-14 max-[600px]:py-9">
        <Wrap>
          <div className="mx-auto max-w-[680px]">
            <div className="rounded-[28px] bg-white p-9 text-center ring-1 ring-hair-strong max-[600px]:p-6">
              <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-brand/12 text-accentink"><Check className="h-7 w-7" /></span>
              <h1 className="mt-5 t-h3">{placedOnlyLounge ? "Booking confirmed" : "Order confirmed"}</h1>
              <p className="mt-2 t-secondary">Thanks {placed.contact.name.split(" ")[0] || "there"}. A confirmation has been sent to {placed.contact.email}.</p>
              <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-card-2 px-4 py-2 t-label">Order <span className="tabular-nums text-accentink">{placed.id}</span></div>
              <div className="mt-6 grid gap-3 border-t border-hair pt-6 text-left">
                {pl && (
                  <>
                    <div data-lounge-confirm className="flex items-start justify-between gap-6 font-14"><span className="text-ink-2">Yoda Longevity session</span><span className="max-w-[62%] text-right font-semibold text-ink">{displayDate(pl.date)} · {pl.start} - {pl.end}</span></div>
                    <div className="flex items-start justify-between gap-6 font-14"><span className="text-ink-2">Where</span><span className="max-w-[62%] text-right font-medium text-ink-2">{pl.where}</span></div>
                    {pl.places > 1 && <div className="flex items-center justify-between font-14"><span className="text-ink-2">Places</span><span className="font-medium text-ink-2">{pl.places} people</span></div>}
                    <div data-lounge-confirm-blood className="flex items-start justify-between gap-6 font-14"><span className="text-ink-2">Blood sample</span><span className="max-w-[62%] text-right font-medium text-ink-2">{pl.blood === "home" ? `At home · ${displayDate(pl.date)}${pl.bloodWindow ? ` · ${pl.bloodWindow}` : ""}${pl.homeAddress ? ` · ${pl.homeAddress}` : ""}` : "At Yoda Longevity, when you arrive"}</span></div>
                    {pl.therapies && pl.therapies.length > 0 && (
                      <div data-lounge-confirm-therapies className="flex items-start justify-between gap-6 font-14"><span className="text-ink-2">Therapies requested</span><span className="max-w-[62%] text-right font-medium text-ink-2">{pl.therapies.map((t) => t.title).join(", ")}</span></div>
                    )}
                  </>
                )}
                {!placedOnlyLounge && (
                  <>
                    <div className="flex items-center justify-between font-14"><span className="text-ink-2">{pl ? "Other tests" : "Collection"}</span><span className="font-semibold text-ink">{placed.collection.type === "home" ? "Home visit" : "Lab visit"}</span></div>
                    <div className="flex items-start justify-between gap-6 font-14"><span className="text-ink-2">Where</span><span className="max-w-[62%] text-right font-medium text-ink-2">{placed.collection.label}</span></div>
                    <div className="flex items-center justify-between font-14"><span className="text-ink-2">When</span><span className="font-medium text-ink-2">{displayDate(placed.collection.date)} · {placed.collection.slot}</span></div>
                  </>
                )}
                <div className="flex items-start justify-between gap-6 font-14"><span className="text-ink-2">Paid</span><span className="max-w-[62%] text-right font-semibold text-ink tabular-nums">{placed.total === 0 ? "Nothing to pay · included in your membership" : pl?.paidNow ? `${fmt(pl.paidNow, placed.country)} now · ${fmt(placed.total - pl.paidNow, placed.country)} at the Lounge · ${placed.payment.method}` : `${fmt(placed.total, placed.country)} · ${placed.payment.method}`}</span></div>
                {placed.items.filter((it) => it.source === "membership" && !it.complimentary && it.unit > 0 && !isVisitId(it.id)).map((it) => (   /* a joined plan, not an included visit */
                  <div key={it.id} className="flex items-center justify-between font-14"><span className="text-ink-2">Membership</span><span className="font-semibold text-accentink">{it.name.replace(/ · 1 year$/, "")} · active now</span></div>
                ))}
                {placed.preferredDoctor && (
                  <div className="flex items-start justify-between gap-6 font-14"><span className="text-ink-2">Preferred doctor</span><span className="max-w-[62%] text-right font-medium text-ink-2">{placed.preferredDoctor} · report will be shared automatically</span></div>
                )}
              </div>
              <ul className="mt-6 grid gap-2 border-t border-hair pt-6 text-left">
                {placed.items.map((it) => (
                  <li key={it.id} className="grid gap-1 font-14">
                    <div className="flex items-center justify-between gap-3">
                      <span className="min-w-0 truncate text-ink-2">{it.name} <span className="text-ink-3">· {it.memberName}</span></span>
                      {it.complimentary ? (
                        <span className="shrink-0 font-semibold text-accentink">Complimentary</span>
                      ) : it.unit === 0 && it.source === "membership" ? (
                        <span className="shrink-0 font-semibold text-accentink">Included</span>
                      ) : isVisitId(it.id) ? (
                        <span className="shrink-0 tabular-nums text-ink">{fmt(it.unit * it.qty, placed.country)} <span className="text-accentink">· {catalogById(it.id)?.cover ? `${fmt(catalogById(it.id)!.cover!, placed.country)} covered` : "part covered"}</span></span>
                      ) : (
                        <span className="shrink-0 tabular-nums text-ink">{fmt(it.unit * it.qty, placed.country)}</span>
                      )}
                    </div>
                    {it.collections && it.collections.length > 1 && (
                      <ul className="grid gap-0.5 pl-3 font-13 text-ink-2">
                        {it.collections.map((c, i) => (
                          <li key={i} className="flex items-center justify-between gap-3">
                            <span>{drawLabel(it.collections!.length, i)}</span>
                            <span className="text-right text-ink-2">{whenOf(c) ?? "Slot to be confirmed"}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
              {pl && (
                <div data-lounge-next className="mt-6 border-t border-hair pt-6 text-left">
                  <h2 className="font-15 font-semibold text-ink">What happens next</h2>
                  <ul className="mt-3 grid gap-2.5">
                    {[
                      `Your booking reference and preparation notes are on their way to ${placed.contact.email}.`,
                      "Your visit is confirmed at least 48 hours ahead.",
                      ...(pl.blood === "home" ? [`A phlebotomist collects your blood sample at home${pl.bloodWindow ? ` between ${pl.bloodWindow.replace(" - ", " and ")}` : ""}, before your visit.`] : []),
                      `Arrive by ${pl.start}. Reception checks you in and gives you a wristband.`,
                      ...(pl.therapies?.length ? ["Your physician confirms your therapies at the consultation. You get a message with the session time and the amount, which is paid at the centre."] : []),
                      "Your signed report is printed for you, and the same report opens in My Health.",
                    ].map((t) => (
                      <li key={t} className="flex items-start gap-2.5 t-secondary"><Check className="mt-[3px] h-4 w-4 shrink-0 text-accentink" /><span>{t}</span></li>
                    ))}
                  </ul>
                  <p className="mt-4 t-caption">Every update is sent to {placed.contact.phone} and {placed.contact.email}, and shows in Track your booking. Need a different time? Change your session there.</p>
                </div>
              )}
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <a href={`/track-order?id=${encodeURIComponent(placed.id)}`} className="btn-primary gap-1.5 px-7 py-3.5">{placedOnlyLounge ? "Track your booking" : "Track your order"} <ArrowRight className="h-4 w-4" /></a>
                {/* an included visit, or a membership that started with this order: My Health is the next stop */}
                {placed.total === 0 || placed.items.some((it) => it.source === "membership" && !it.complimentary && (it.unit > 0 || isVisitId(it.id)))
                  ? <a href={MY_HEALTH_HREF} className="btn-secondary px-7 py-3.5">Open My Health</a>
                  : <a href={country === "USA" ? "/membership#plans" : "/shop-tests"} className="btn-secondary px-7 py-3.5">Keep exploring</a>}
              </div>
            </div>
          </div>
        </Wrap>
      </section>
    );
  }

  /* the home address: the home visit's, and a Lounge booking's morning blood draw */
  const addressFields = (
    <div className="grid grid-cols-2 gap-3 max-[600px]:grid-cols-1">
      <label className="col-span-2 grid gap-1.5 max-[600px]:col-span-1"><span className={label}>Address</span><input value={line1} onChange={(e) => setLine1(e.target.value)} className={field} placeholder="Flat, building, street" /></label>
      <label className="grid gap-1.5"><span className={label}>City</span><input value={city} onChange={(e) => setCity(e.target.value)} className={field} placeholder="City" /></label>
      <label className="grid gap-1.5"><span className={label}>State</span><input value={stateN} onChange={(e) => setStateN(e.target.value)} className={field} placeholder="State" /></label>
      <label className="grid gap-1.5"><span className={label}>{country === "India" ? "Pincode" : "ZIP"}</span><input value={pincode} onChange={(e) => setPincode(e.target.value)} className={field} placeholder={country === "India" ? "500016" : "22102"} /></label>
    </div>
  );

  /* ---------- summary rail ---------- */
  const Summary = (
    <aside className="rounded-[24px] bg-white p-6 ring-1 ring-hair-strong">
      <h2 className="t-title-sm">Order summary</h2>
      {/* the membership slot at the top: Initial members see the upgrade, non-members the plans */}
      <UpgradeToPremium compact className="mt-4" />
      <OrderMembershipPicker sub={sub - loungeValue} save={(sub - loungeValue) * MEMBER_RATE} className="mt-4" />
      <ul className="mt-4 grid gap-2.5 border-t border-hair pt-4">
        {rows.map(({ line, item }) => line.id === COMPLIMENTARY_MYHEALTH_US_ID ? (
          <li key={item.id}>
            <IncludedMembershipCard compact title="My Health" note="Included with your Autism Decoder Panel" />
          </li>
        ) : (
          <li key={item.id} className="flex items-start justify-between gap-3 font-14">
            <span className="min-w-0">
              <span className="block truncate text-ink-2">{item.name}</span>
              {item.included ? (
                <span className="t-chip text-accentink">{item.cover ? `${fmt(item.cover, country)} covered by Premium · ${item.visitTests?.join(", ") ?? ""}` : country === "USA" ? (usVisit ? "Included membership visit · full 164-biomarker panel" : "Specialist panel · kit to your door") : item.visitTests ? `Included in Premium · ${item.visitTests.join(", ")}` : "Included with your My Health membership"}</span>
              ) : line.complimentary ? (
                <span className="t-chip text-accentink">Complimentary · {line.parentId ? (line.parentId.startsWith("dna:") ? "included with your DNA Decoder panel" : `included with your ${catalogById(line.parentId)?.name ?? "order"}`) : (item.desc ?? "included with this order").replace(/^Free with/, "free with")}</span>
              ) : line.visit2 ? (
                <span className="t-chip text-accentink">Visit 2 recheck · ₹1,000 benefit</span>
              ) : item.source === "lounge" ? (
                <span className="t-caption">{loungeWhen || "Yoda Longevity visit · about 150 minutes"}{line.qty > 1 ? ` · ${line.qty} people` : ""}</span>
              ) : (
                line.qty > 1 && <span className="t-caption">Qty {line.qty}</span>
              )}
            </span>
            {line.complimentary || (item.included && unitPrice(item, country) === 0) ? (
              <span className="shrink-0 font-semibold text-accentink">{item.included ? "Included" : "Free"}</span>
            ) : (
              <span className="shrink-0 tabular-nums text-ink">{fmt(unitPrice(item, country) * line.qty, country)}</span>
            )}
          </li>
        ))}
      </ul>
      {therapies.length > 0 && (
        <div data-lounge-summary-therapies className="mt-4 border-t border-hair pt-4">
          <p className="font-14 text-ink-2">Therapies requested</p>
          <ul className="mt-2 grid gap-1.5">
            {therapies.map((t) => (
              <li key={t.key} className="flex items-start justify-between gap-3 font-14"><span className="min-w-0 text-ink">{t.title}</span><span className="shrink-0 tabular-nums text-ink-2">{therapyFrom(t.key)}</span></li>
            ))}
          </ul>
          <p className="mt-2 t-caption">Paid at the centre, once your physician approves. Not in today&rsquo;s total.</p>
        </div>
      )}
      <div className="mt-4 grid gap-2 border-t border-hair pt-4 font-14">
        <div className="flex items-center justify-between text-ink-2"><span>Subtotal</span><span className="tabular-nums text-ink">{fmt(sub, country)}</span></div>
        {cover > 0 && <div className="flex items-center justify-between text-accentink"><span>Covered by Premium</span><span className="tabular-nums">{fmt(cover, country)}</span></div>}
        {v2.benefit > 0 && <div className="flex items-center justify-between text-accentink"><span>Premium visit 2 benefit</span><span className="tabular-nums">- {fmt(v2.benefit, country)}</span></div>}
        {v2.above > 0 && <div className="flex items-center justify-between text-[#8A6414]"><span>Above the ₹1,000 benefit</span><span className="tabular-nums">{fmt(v2.above, country)}</span></div>}
        {memberOff > 0 && <div className="flex items-center justify-between text-accentink"><span>Mr Yoda Club (10%)</span><span className="tabular-nums">- {fmt(memberOff, country)}</span></div>}
        {joinPlan && <div data-order-membership-line className="flex items-center justify-between text-ink-2"><span>{joinPlan.name} · 1 year</span><span className="tabular-nums text-ink">{fmt(joinFee, country)}</span></div>}
        {!onlyLounge && <div className="flex items-center justify-between text-ink-2"><span>Collection</span><span className="font-semibold text-accentink">{country === "USA" ? (usVisit ? "Collection included" : "Kit shipping included") : "Free"}</span></div>}
      </div>
      <div className="mt-4 flex items-baseline justify-between border-t border-hair pt-4">
        <span className="t-title-sm">Total</span>
        <span className="t-price font-22">{fmt(total, country)}</span>
      </div>
      {payNow < total && (
        <div data-lounge-paynow className="mt-3 grid gap-1.5 font-14">
          <div className="flex items-center justify-between text-ink"><span className="font-semibold">Pay now</span><span className="font-semibold tabular-nums">{fmt(payNow, country)}</span></div>
          <div className="flex items-center justify-between text-ink-2"><span>At Yoda Longevity</span><span className="tabular-nums">{fmt(total - payNow, country)}</span></div>
        </div>
      )}
      {v2.above > 0 && <p className="mt-2 t-caption text-[#8A6414]">How amounts above the ₹1,000 visit 2 benefit are charged is still being confirmed. This total counts them as paid by you.</p>}
      {save + v2.benefit > 0 && <p className="mt-2 t-chip text-accentink">You are saving {fmt(save + memberOff + v2.benefit, country)} today.</p>}
    </aside>
  );

  return (
    <section className="bg-[#FAFAF7] py-12 max-[600px]:py-8">
      <Wrap>
        <h1 className="t-h2">Checkout</h1>
        {/* stepper */}
        <div className="mt-6 flex flex-wrap items-center gap-2">
          {stepLabels.map((s, i) => {
            const done = i < step;
            const cur = i === step;
            return (
              <button
                key={s}
                type="button"
                onClick={() => i <= step && setStep(i)}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 font-14 font-medium transition-colors ${cur ? "bg-accentink text-white" : done ? "bg-brand/10 text-accentink" : "bg-white text-ink-2 ring-1 ring-hair-strong"}`}
              >
                <span className={`grid h-5 w-5 place-items-center rounded-full text-[13px] font-semibold ${cur ? "bg-white/20" : done ? "bg-brand/20" : "bg-card-2"}`}>{done ? <Check className="h-3 w-3" /> : i + 1}</span>
                {s}
              </button>
            );
          })}
        </div>

        <div className="mt-8 grid grid-cols-[1fr_360px] items-start gap-8 max-[1000px]:grid-cols-1">
          <div className="rounded-[24px] bg-white p-8 ring-1 ring-hair-strong max-[600px]:p-5">
            {/* STEP 0 — ACCOUNT */}
            {step === 0 && (
              <StepShell title={hasYd ? "Tell us about your family" : "Your details"} sub={hasYd ? "We only ask for what we need to coordinate the appointment and share results." : "Sign in for member pricing and saved history, or continue as a guest."}>
                {user ? (
                  <div className="grid gap-4">
                    <div className="flex items-center gap-3 rounded-[16px] bg-[#EDF3EF] p-4">
                      <span className="grid h-10 w-10 place-items-center rounded-full bg-accentink font-15 font-semibold text-white">{user.name.charAt(0).toUpperCase()}</span>
                      <div className="min-w-0"><p className="font-15 font-semibold text-ink">Signed in as {user.name}</p><p className="truncate t-caption">{user.email}{user.member ? " · Club member" : ""}</p></div>
                      <Check className="ml-auto h-5 w-5 text-accentink" />
                    </div>
                    {(hasYd || country === "USA") && !user.phone && (
                      <label className="grid gap-1.5"><span className={label}>Mobile number</span><input value={gPhone} onChange={(e) => setGPhone(e.target.value)} type="tel" inputMode="tel" autoComplete="tel" className={field} placeholder={country === "USA" ? "+1 …" : "+91 …"} /></label>
                    )}
                  </div>
                ) : (
                  <div className="grid gap-6">
                    <div className="rounded-[16px] border border-hair-strong p-5">
                      <p className="font-15 font-semibold text-ink">Have an account?</p>
                      <div className="mt-3 flex flex-wrap gap-2.5">
                        <input value={signinEmail} onChange={(e) => setSigninEmail(e.target.value)} type="email" placeholder="you@email.com" aria-label="Email" className={`${field} flex-1 min-w-[220px]`} />
                        <button onClick={doSignIn} className="btn-secondary rounded-[14px] px-6 py-3">Sign in</button>
                      </div>
                      <p className="mt-2 t-caption">{country === "USA" ? "Continue with email. Your selection stays in place." : "Members save 10% on every order."}</p>
                    </div>
                    <div className="relative text-center"><span className="relative z-[1] bg-white px-3 t-eyebrow text-ink-2">or continue as guest</span><span className="absolute inset-x-0 top-1/2 h-px bg-hair" /></div>
                    <div className="grid grid-cols-2 gap-3 max-[600px]:grid-cols-1">
                      <label className="grid gap-1.5"><span className={label}>{hasYd ? "Parent or guardian name" : "Full name"}</span><input value={gName} onChange={(e) => setGName(e.target.value)} className={field} placeholder="Your name" /></label>
                      <label className="grid gap-1.5"><span className={label}>Email</span><input value={gEmail} onChange={(e) => setGEmail(e.target.value)} type="email" className={field} placeholder="you@email.com" /></label>
                      <label className="grid gap-1.5 col-span-2 max-[600px]:col-span-1"><span className={label}>Mobile number</span><input value={gPhone} onChange={(e) => setGPhone(e.target.value)} type="tel" inputMode="tel" autoComplete="tel" className={field} placeholder={country === "India" ? "+91 …" : "+1 …"} /></label>
                    </div>
                  </div>
                )}
                {hasYd && (
                  <p className="mt-5 flex items-start gap-2.5 t-caption">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-accentink" />
                    Your contact details are used only to coordinate this booking and provide access to results.
                  </p>
                )}
              </StepShell>
            )}

            {/* STEP 1 — MEMBERS */}
            {step === 1 && (
              <StepShell title="Confirm what you’re booking." sub={onlyYd ? "Who it is for, and how FRAT’s doctor’s authorisation is handled." : "Assign each test to a family member. You can add more people."}>
                <ul className="grid gap-3">
                  {/* the complimentary line is not assigned on its own: it follows its DNA Decoder panel's member */}
                  {rows.filter(({ line }) => !line.complimentary).map(({ line, item }) => {
                    const freebie = rows.find((r) => r.line.complimentary && r.line.parentId === item.id);
                    return (
                    <li key={item.id} className="rounded-[16px] border border-hair-strong p-4">
                      <p className="font-15 font-semibold text-ink">{item.name}</p>
                      {freebie && <p className="mt-1 t-chip text-accentink">Includes {freebie.item.name} · complimentary, for the same member</p>}
                      {item.source === "yodaara" ? (
                        <p className="mt-2 t-caption">For {ydChild.trim() || "your child"}</p>
                      ) : (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {allMembers.map((m) => {
                          const on = (line.memberId ?? defaultMemberId) === m.id;
                          return (
                            <button key={m.id} onClick={() => { assign(item.id, m.id); if(country === "USA") setUsB(b=>({...b,memberId:m.id})); }} className={`rounded-full px-4 py-2 font-14 font-medium transition-colors ${on ? "bg-accentink text-white" : "border border-hair-strong bg-white text-ink hover:bg-[#ecf7ee]"}`}>
                              {m.name} <span className={on ? "text-white/85" : "text-ink-3"}>· {m.relation}</span>
                            </button>
                          );
                        })}
                      </div>
                      )}
                    </li>
                    );
                  })}
                </ul>
                {hasYd && (
                  <div className="mt-4 grid gap-5 rounded-[16px] border border-hair-strong p-5 max-[600px]:p-4">
                    <label className="grid max-w-[360px] gap-1.5">
                      <span className={label}>Child&rsquo;s first name <span className="font-normal text-ink-3">· Optional</span></span>
                      <input value={ydChild} onChange={(e) => setYdChild(e.target.value)} autoComplete="off" className={field} placeholder="First name" />
                    </label>
                    <fieldset>
                      <legend className={label}>Doctor&rsquo;s authorisation</legend>
                      <p className="mt-1 t-caption">FRAT needs a doctor&rsquo;s authorisation. Pick either option and we will guide the next step. It will not delay your booking.</p>
                      <div className="mt-3 grid grid-cols-2 gap-3 max-[600px]:grid-cols-1">
                        <Toggle on={ydAuth === "consult"} onClick={() => setYdAuth("consult")} aria-pressed={ydAuth === "consult"}>
                          <span className="flex flex-wrap items-center gap-2 font-15 font-semibold text-ink">Quick doctor consult <span className="rounded-full bg-brand/12 px-2.5 py-[3px] t-chip text-accentink">Recommended</span></span>
                          <span className="mt-1 block t-caption">Let Yodaara arrange a quick clinical intake.</span>
                        </Toggle>
                        <Toggle on={ydAuth === "upload"} onClick={() => setYdAuth("upload")} aria-pressed={ydAuth === "upload"}>
                          <span className="block font-15 font-semibold text-ink">Upload a prescription</span>
                          <span className="mt-1 block t-caption">Use an existing doctor&rsquo;s prescription.</span>
                        </Toggle>
                      </div>
                      {ydAuth === "upload" && (
                        <label className="mt-3 grid gap-1.5">
                          <span className={label}>Prescription file <span className="font-normal text-ink-3">· PDF, JPG or PNG</span></span>
                          <input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={(e) => setYdRx(e.target.files?.[0]?.name ?? "")} className={`${field} file:mr-3 file:rounded-full file:border-0 file:bg-accentink file:px-4 file:py-1.5 file:font-14 file:font-medium file:text-white`} />
                        </label>
                      )}
                    </fieldset>
                  </div>
                )}
                {onlyYd ? null : showAddMember ? (
                  <div className="mt-4 rounded-[16px] bg-card-2 p-4">
                    <div className="grid grid-cols-[1.4fr_1fr_.8fr] gap-2.5 max-[600px]:grid-cols-1">
                      <input value={mName} onChange={(e) => setMName(e.target.value)} placeholder="Name" aria-label="Member name" className={field} />
                      <SelectField value={mRel} onChange={(e) => setMRel(e.target.value)} aria-label="Relation">{RELATIONS.filter((r) => r !== "Myself").map((r) => <option key={r}>{r}</option>)}</SelectField>
                      <input value={mAge} onChange={(e) => setMAge(e.target.value)} placeholder="Age" aria-label="Age" className={field} />
                    </div>
                    <div className="mt-2.5 flex gap-2">
                      <button onClick={doAddMember} className="btn-primary px-5 py-2.5 font-14">Add member</button>
                      <button onClick={() => setShowAddMember(false)} className="btn-secondary px-5 py-2.5 font-14">Cancel</button>
                    </div>
                  </div>
                ) : (
                  <button onClick={() => setShowAddMember(true)} className="btn-secondary mt-4 gap-1.5 px-5 py-2.5 font-14"><Plus className="h-4 w-4" /> Add a family member</button>
                )}
                {hasLounge && (
                  <div className="mt-8 border-t border-hair pt-8">
                    <h3 className="t-title-sm">Add therapies to your visit <span className="font-normal text-ink-3">· Optional</span></h3>
                    <p className="mt-1.5 t-secondary">Care that follows the findings. Tell us what you would like to try.</p>
                    <div className="mt-5"><LoungeTherapyPicker value={therapyKeys} onToggle={toggleTherapy} /></div>
                  </div>
                )}
              </StepShell>
            )}

            {/* STEP 2 — COLLECTION */}
            {step === 2 && country === "USA" && <div className="grid gap-4"><UsaWhoAndWhere kit={usKit} draw={usVisit && !rows.some((r) => isVisitId(r.item.id))} value={usBooking} onChange={(b) => { setUsB(b); setErr(""); }} /></div>}
            {step === 2 && country === "India" && (
              <StepShell
                title={onlyLounge ? "Choose your session at Yoda Longevity." : hasLounge ? "Choose your Yoda Longevity session and collection." : "Choose collection. Home visit or walk into a partner lab."}
                sub={hasLounge ? `${LOUNGE_ADDRESS}. Your visit takes about 150 minutes.` : "Pick your slot. Morning, afternoon, or evening, 7 days a week."}
              >
                {hasLounge && (
                  <div data-lounge-step className={onlyLounge ? "" : "mb-8 border-b border-hair pb-8"}>
                    <LoungeSessionBoard value={lounge} onChange={setLounge} places={loungePlaces} />
                    {loungeWhen && <SelectedLine label="Your session" when={loungeWhen} />}
                    <div className="mt-6">
                      <p className={label}>Blood sample</p>
                      <div role="radiogroup" aria-label="Where the blood sample is taken" className="mt-2.5 grid grid-cols-2 gap-3 max-[600px]:grid-cols-1">
                        <Toggle on={loungeBlood === "lounge"} role="radio" aria-checked={loungeBlood === "lounge"} onClick={() => setLoungeBlood("lounge")}>
                          <span className="block font-15 font-semibold text-ink">At Yoda Longevity</span>
                          <span className="mt-1 block t-caption">Taken when you arrive.</span>
                        </Toggle>
                        <Toggle on={loungeBlood === "home"} role="radio" aria-checked={loungeBlood === "home"} onClick={() => setLoungeBlood("home")}>
                          <span className="block font-15 font-semibold text-ink">At home, that morning</span>
                          <span className="mt-1 block t-caption">A phlebotomist comes to you before your visit.</span>
                        </Toggle>
                      </div>
                      {loungeBlood === "home" && (
                        <div className="mt-5">
                          <p className={label}>Collection time{lounge.date ? ` · ${longDay(lounge.date)}` : ""}</p>
                          <div className="mt-2.5"><LoungeDrawWindows start={lounge.start} value={drawWindow} onChange={setDrawPick} /></div>
                          {lounge.start && <p className="mt-2.5 t-caption">Morning times that finish before your {lounge.start} session.</p>}
                        </div>
                      )}
                      {loungeHomeAddress && <div className="mt-5">{addressFields}</div>}
                    </div>
                  </div>
                )}
                {!onlyLounge && (<>
                {hasLounge && <p className="mb-4 font-15 font-semibold text-ink">Your other tests</p>}
                <div className="grid grid-cols-2 gap-3 max-[600px]:grid-cols-1">
                  <Toggle on={collType === "home"} onClick={() => setCollType("home")}>
                    <span className="font-15 font-semibold text-ink">Home visit</span>
                    <span className="mt-1 block t-caption">A phlebotomist comes to you. <b className="font-semibold text-accentink">Free</b></span>
                  </Toggle>
                  <Toggle on={collType === "lab"} onClick={() => setCollType("lab")}>
                    <span className="font-15 font-semibold text-ink">Lab visit</span>
                    <span className="mt-1 block t-caption">Walk in to a partner centre. <b className="font-semibold text-accentink">Free</b></span>
                  </Toggle>
                </div>

                <div className="mt-6">
                  {collType === "home" ? addressFields : (
                    <label className="grid gap-1.5"><span className={label}>Choose a lab center</span>
                      <SelectField value={labCity} onChange={(e) => setLabCity(e.target.value)} aria-label="Lab city">{(LAB_CITIES[country] ?? []).map((c) => <option key={c}>{c}</option>)}</SelectField>
                    </label>
                  )}
                </div>

                {!onlyMulti && (
                  <div className="mt-5 rounded-[18px] border border-hair-strong bg-white p-5 max-[600px]:p-4">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className={label}>Preferred date</span>
                      {country === "India" && <span className="t-caption">Times in IST</span>}
                    </div>
                    <div className="mt-2"><DayTabs value={date} onChange={setDate} ariaLabel="Preferred date" /></div>
                    <p className={`${label} mt-5`}>Time slot · morning, afternoon, or evening, 7 days a week</p>
                    <div className="mt-3"><SlotList value={slot} onChange={setSlot} date={date} ariaLabel="Time slot" /></div>
                    {date && slot && <SelectedLine label="Selected slot" when={`${longDay(date)} · ${slot}`} />}
                  </div>
                )}

                {/* tests drawn more than once book one slot per draw (the GTT: fasting, +1 hour, +2 hours) */}
                {multiRows.map(({ item }) => {
                  const n = item.slotsRequired ?? 1;
                  const { ds, filled, ordered, sameDay, notPast } = drawsState(item.id, n);
                  return (
                    <div key={item.id} className="mt-5 rounded-[18px] border border-brand/30 bg-brand/5 p-5">
                      <p className="font-15 font-semibold text-ink">{item.name} needs {COUNT_WORDS[n] ?? n} collections</p>
                      <p className="mt-1 t-caption">{DRAW_INTRO[n] ?? "Choose a date and time slot for each draw, in order."}</p>
                      <div className="mt-4">
                        <span className={label}>Day of the draws</span>
                        <div className="mt-2">
                          <DayTabs value={ds[0].date} onChange={(iso) => setDrawDates(item.id, n, iso)} ariaLabel={`${item.name} collection day`} />
                        </div>
                      </div>
                      <p className={`${label} mt-5`}>Pick the first draw; the next {COUNT_WORDS[n - 1] ?? n - 1} slots follow</p>
                      <div className="mt-3">
                        <SlotList
                          value={ds[0].slot}
                          onChange={(sl) => setDrawSlot(item.id, n, 0, sl)}
                          date={ds[0].date}
                          needAfter={n - 1}
                          marks={Object.fromEntries(ds.map((d, i) => [d.slot, drawLabel(n, i)]).filter(([sl]) => Boolean(sl)))}
                          ariaLabel={`${drawLabel(n, 0)} time slot`}
                        />
                      </div>
                      {filled && <SelectedLine label="Selected draws" when={`${longDay(ds[0].date)} · ${ds.map((d) => d.slot).join(", ")}`} />}
                      {filled && !ordered && (
                        <p className="mt-3 font-13 font-semibold text-attention">
                          {!sameDay ? "Book all three draws on the same day." : !notPast ? "Choose a date from today onwards." : "Choose the draws in order: fasting first, then 1 hour, then 2 hours."}
                        </p>
                      )}
                    </div>
                  );
                })}

                {/* preferred doctor: reports are auto-shared once ready */}
                <div className="mt-5 rounded-[18px] border border-hair bg-card-2/50 p-5">
                  <label className="grid gap-1.5">
                    <span className={label}>Preferred doctor (optional)</span>
                    <input value={preferredDoctor} onChange={(e) => setPreferredDoctor(e.target.value)} className={field} placeholder="Dr. name, clinic or hospital" />
                  </label>
                  <p className="mt-2.5 t-caption">
                    Have your reports reviewed by a doctor you trust. We&rsquo;ll share a copy automatically once it&rsquo;s ready.
                  </p>
                </div>
                </>)}
              </StepShell>
            )}

            {/* STEP 3 — PAYMENT */}
            {step === 3 && country === "USA" && !freeOrder && <div className="grid gap-4"><UsaPayment card={usCard} onCard={(c) => { setUsCard(c); setErr(""); }} onExpress={(w) => placeOrder(w)} /></div>}
            {step === 3 && freeOrder && (
              <StepShell title="Confirm your booking" sub="Nothing to pay: this visit is included in your membership.">
                <ul className="grid gap-2.5">
                  {rows.map(({ line, item }) => (
                    <li key={item.id} className="flex items-start justify-between gap-4 rounded-[16px] border border-hair-strong p-4">
                      <span className="min-w-0">
                        <span className="block font-15 font-semibold text-ink">{item.name}</span>
                        <span className="mt-1 block t-caption">For {memberName(line.memberId)}{item.desc ? ` · ${item.desc}` : ""}</span>
                      </span>
                      <span className="shrink-0 rounded-full bg-brand/15 px-3 py-1 t-chip text-accentink">{item.included ? "Included" : "Free"}</span>
                    </li>
                  ))}
                </ul>
                {err && <p className="mt-4 rounded-[12px] bg-attention/10 px-4 py-3 font-14 font-semibold text-attention">{err}</p>}
                <p className="mt-4 inline-flex items-center gap-2 t-caption"><Check className="h-4 w-4 text-accentink" /> Change or cancel any time before collection.</p>
              </StepShell>
            )}

            {step === 3 && country === "India" && !freeOrder && (
              <StepShell title="Payment" sub="This is a demo. No card is charged and no data leaves your browser.">
                {canPayPart && (
                  <div data-lounge-pay role="radiogroup" aria-label="How much to pay now" className="mb-6 grid grid-cols-2 gap-3 max-[600px]:grid-cols-1">
                    <Toggle on={!payPart} role="radio" aria-checked={!payPart} onClick={() => setPayPart(false)}>
                      <span className="block font-15 font-semibold text-ink">Pay in full</span>
                      <span className="mt-1 block t-caption">{fmt(total, country)} now. Nothing to pay at the centre.</span>
                    </Toggle>
                    <Toggle on={payPart} role="radio" aria-checked={payPart} onClick={() => setPayPart(true)}>
                      <span className="block font-15 font-semibold text-ink">Reserve with a part payment</span>
                      <span className="mt-1 block t-caption">{fmt(loungeAdvance, country)} now, {fmt(total - loungeAdvance, country)} at the centre.</span>
                    </Toggle>
                  </div>
                )}
                <div className="flex flex-wrap gap-2">
                  {methods.map((m) => (
                    <button key={m} onClick={() => setMethod(m)} className={`rounded-full px-5 py-2.5 font-14 font-medium transition-colors ${method === m ? "bg-accentink text-white" : "border border-hair-strong bg-white text-ink hover:bg-[#ecf7ee]"}`}>{m}</button>
                  ))}
                </div>
                <div className="mt-6">
                  {method === "UPI" && (
                    <label className="grid gap-1.5"><span className={label}>UPI ID</span><input value={upi} onChange={(e) => setUpi(e.target.value)} className={field} placeholder="name@bank" /></label>
                  )}
                  {method === "Netbanking" && (
                    <label className="grid gap-1.5"><span className={label}>Bank</span><SelectField value={bank} onChange={(e) => setBank(e.target.value)} aria-label="Bank"><option value="">Choose your bank</option>{["HDFC Bank", "ICICI Bank", "State Bank of India", "Axis Bank", "Kotak Mahindra"].map((b) => <option key={b}>{b}</option>)}</SelectField></label>
                  )}
                  {(method === "Card" || method === "HSA / FSA") && (
                    <div className="grid grid-cols-2 gap-3 max-[600px]:grid-cols-1">
                      <label className="col-span-2 grid gap-1.5 max-[600px]:col-span-1"><span className={label}>{method === "HSA / FSA" ? "HSA / FSA card number" : "Card number"}</span><input value={cardNo} onChange={(e) => setCardNo(e.target.value.replace(/[^0-9 ]/g, "").slice(0, 19))} inputMode="numeric" className={field} placeholder="1234 5678 9012 3456" /></label>
                      <label className="col-span-2 grid gap-1.5 max-[600px]:col-span-1"><span className={label}>Name on card</span><input value={cardName} onChange={(e) => setCardName(e.target.value)} className={field} placeholder="Full name" /></label>
                      <label className="grid gap-1.5"><span className={label}>Expiry</span><input value={exp} onChange={(e) => setExp(e.target.value.replace(/[^0-9/]/g, "").slice(0, 5))} className={field} placeholder="MM/YY" /></label>
                      <label className="grid gap-1.5"><span className={label}>CVV</span><input value={cvv} onChange={(e) => setCvv(e.target.value.replace(/[^0-9]/g, "").slice(0, 4))} inputMode="numeric" className={field} placeholder="123" /></label>
                    </div>
                  )}
                </div>
                {err && <p className="mt-4 rounded-[12px] bg-attention/10 px-4 py-3 font-14 font-semibold text-attention">{err}</p>}
                <p className="mt-4 inline-flex items-center gap-2 t-caption"><Check className="h-4 w-4 text-accentink" /> {hasLounge ? "Encrypted, PCI-style checkout." : "Encrypted, PCI-style checkout. Cancel any time before collection."}</p>
              </StepShell>
            )}

            {country === "USA" && !freeOrder && err && <p role="alert" className="mt-4 rounded-[12px] bg-attention/10 px-4 py-3 font-14 font-semibold text-attention">{err}</p>}

            {/* nav buttons */}
            <div className="mt-8 flex items-center justify-between gap-3 border-t border-hair pt-6">
              <button
                onClick={() => {
                  if (step === 0) {
                    beginNavigation();
                    window.location.href = "/cart";
                  } else setStep(step - 1);
                }} className="btn-secondary px-6 py-3">
                {step === 0 ? "Back to cart" : "Back"}
              </button>
              {step < 3 ? (
                <button
                  onClick={() => setStep(step + 1)}
                  disabled={(step === 0 && !accountValid) || (step === 1 && !ydValid) || (step === 2 && !collectionValid)}
                  className="btn-primary gap-1.5 px-8 py-3 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Continue <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button onClick={() => placeOrder()} className="btn-primary px-8 py-3 active:translate-y-px disabled:opacity-50">{freeOrder ? "Confirm booking" : `Pay ${fmt(payNow, country)}`}</button>
              )}
            </div>
          </div>

          <div ref={summaryRef} style={{ top: summaryTop }} className="sticky max-[1000px]:static">{Summary}</div>
        </div>
      </Wrap>
    </section>
  );
}
