"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { Wrap } from "./Shared";
import { ArrowRight, Chevron } from "./ui";
import { getOrdersWithDemo, statusOf, progressOf, cancelOrder, collectionOf, collectionsOf, collectionSlots, whenOf, displayDate, BOOKING_STEPS, ENROUTE_STEP, COLLECTED_STEP, LAST_STEP, stageOf, tatHoursFor, isLoungeOrder, loungeStartMs, rescheduleLounge, THERAPY_STATUS, type LoungeTherapy, type TherapyStatus, type Order, type OrderItem } from "@/lib/orders";
import { TherapyDrawer } from "./TherapyDrawer";
import { therapyDetail, therapyFrom } from "@/lib/lounge-therapy-details";
import { LoungeSessionBoard, type LoungePick } from "./checkout/LoungeSession";
import { LoungeDrawWindows, THERAPY_NOTE } from "./checkout/LoungeTherapies";
import { LOUNGE_SESSIONS, loungeDays, loungeDrawWindows, loungeFree } from "@/lib/lounge";
import { downloadOrderReport } from "@/components/account/ReportsBoard";
import { fmt, catalogById, isVisitId } from "@/lib/catalog";
import { beginNavigation } from "@/lib/route-loader-boot";

/* Track-details styling: one colour for the whole tracker on every order. Reached steps
   are brand green, steps not reached yet are grey, and red is kept for a cancelled booking.
   Test thumbnails cycle. */
const STEP_COLOR = "#35B34A";
const STEP_NOTES_HOME = [
  "Your health test has been booked and assigned.",
  "Lab technician has accepted and scheduled sample collection.",
  "Your phlebotomist is on the way to your address.",
  "Your phlebotomist has arrived at your address.",
  "Sample successfully drawn at your chosen location.",
  "Your sample has been handed over to the lab.",
  "Your vials are queued in the analysers and being processed.",
  "Approved and signed digital copy is ready to download.",
];
const STEP_NOTES_LAB = [
  "Your health test has been booked and assigned.",
  "Your visit slot at the centre is confirmed.",
  "Head to the centre for your slot.",
  "You have checked in at the centre.",
  "Sample successfully drawn at the centre.",
  "Your sample has been handed over to the lab.",
  "Your vials are queued in the analysers and being processed.",
  "Approved and signed digital copy is ready to download.",
];
/* a Yoda Longevity visit (24 Nov 2026): the same eight positions, named for the visit. It rests on
   "Confirmed" until the session starts (lib/orders.ts timeline). */
const LOUNGE_STEP_LABELS = ["Booked", "Confirmed", "Blood sample", "Arrived", "Assessment", "Consultation", "Report signed", "Report ready"];
const loungeStepNotes = (order: Order) => [
  "Your Horizon is booked and your place is held.",
  "Payment verified. Your session is confirmed.",
  order.lounge?.blood === "home" ? "A phlebotomist collects your sample at home, before your visit." : "Taken at Yoda Longevity when you arrive.",
  "Reception checks you in and gives you a wristband.",
  "You move through the rooms booked for you.",
  "Your physician takes you through every result.",
  "Your physician signs your report.",
  "Your signed report is printed for you and opens in My Health.",
];
const stepsFor = (order: Order) => {
  if (isLoungeOrder(order)) {
    const notes = loungeStepNotes(order);
    return LOUNGE_STEP_LABELS.map((label, i) => ({ label, note: notes[i], color: STEP_COLOR }));
  }
  const notes = order.collection.type === "home" ? STEP_NOTES_HOME : STEP_NOTES_LAB;
  return BOOKING_STEPS.map((label, i) => ({ label, note: notes[i], color: STEP_COLOR }));
};
const STEP_MIN = [0, 33, 118, 134, 138, 243, 300, 438]; // synthesized per-step times, minutes after booking
/* a test drawn in its own slot dates its steps from Enroute onwards relative to that draw */
const STEP_AFTER_DRAW_MIN = [0, 0, -20, -4, 0, 105, 160, 300];
export const stepTime = (order: Order, i: number, item?: OrderItem, draw = 0) => {
  /* a Longevity booking is booked and confirmed as it is paid; the later steps are dated from the session */
  if (order.lounge && (item ? item.source === "lounge" : isLoungeOrder(order))) return i <= 1 ? order.createdAt + i * 60000 : loungeStartMs(order) + (i - 3) * 20 * 60000;
  const at = item?.collections?.[draw]?.at ?? item?.collection?.at;
  return at && i >= ENROUTE_STEP ? at + STEP_AFTER_DRAW_MIN[i] * 60000 : order.createdAt + STEP_MIN[i] * 60000;
};
const THUMBS = ["/orders/thumb-pink.svg", "/orders/thumb-blue.svg", "/orders/thumb-green.svg"];
const GREEN_INK = "#08711F"; // AA-safe brand green on light surfaces
/* the complimentary DNA Decoder Metabolic Profile is tagged wherever a test is named */
const FreeTag = () => (
  <span className="ml-2 rounded-full px-2 py-0.5 align-middle t-chip" style={{ background: "rgba(53,179,74,.12)", color: GREEN_INK }}>Complimentary</span>
);

const dShort = (ms: number) => new Date(ms).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "2-digit" });
const tShort = (ms: number) => new Date(ms).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
const dLong = (ms: number) => new Date(ms).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

const PhoneIcon = ({ className = "h-5 w-5" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
    <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8 10a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2z" />
  </svg>
);

const PayRow = ({ k, v, accent }: { k: string; v: string; accent?: boolean }) => (
  <div className="flex items-center justify-between gap-4">
    <dt className="font-14 text-ink-2">{k}</dt>
    <dd className="font-14 font-semibold tabular-nums" style={{ color: accent ? GREEN_INK : undefined }}>{v}</dd>
  </div>
);

/* The three mockup-style panels are exported so the account orders board can
   render the same design inside a card's expanded View section. */

export function MemberTests({ order }: { order: Order }) {
  const names = [...new Set(order.items.map((it) => it.memberName || order.contact.name))];
  return (
    <div className="rounded-[24px] bg-white p-6 ring-1 ring-hair-strong max-[600px]:p-5">
      <div className="flex items-center justify-between gap-4 border-b border-hair pb-4">
        <span className="font-14 text-ink-2">Member</span>
        <span className="font-15 font-semibold text-ink">{names.join(", ")}</span>
      </div>
      <ul className="mt-5 grid gap-5">
        {order.items.map((it, i) => (
          <li key={it.id} className="flex items-center gap-4">
            <span className="h-12 w-12 shrink-0 rounded-[14px] bg-cover bg-center" style={{ backgroundImage: `url(${THUMBS[i % THUMBS.length]})` }} aria-hidden />
            <span className="min-w-0 flex-1">
              <span className="block font-16 font-semibold text-ink">
                {it.name}
                {it.complimentary && <FreeTag />}
              </span>
              <DeliveryLine order={order} item={it} />
              {/* a test drawn more than once (the GTT) lists each timed draw */}
              {it.collections && it.collections.length > 1 && (
                <span className="mt-1 grid gap-0.5 font-13 text-ink-2">
                  {collectionsOf(order, it).map((c, di, all) => (
                    <span key={di}>Draw {di + 1} of {all.length} · {whenOf(c) ?? "slot to be confirmed"}</span>
                  ))}
                </span>
              )}
            </span>
            {names.length > 1 && it.memberName && <span className="shrink-0 t-caption">{it.memberName}</span>}
            {reportReady(order, it) && <DownloadReport order={order} item={it} />}
          </li>
        ))}
      </ul>
    </div>
  );
}

const DownloadIcon = ({ className = "h-4 w-4" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
    <path d="M12 3v12m0 0 4.5-4.5M12 15l-4.5-4.5M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
  </svg>
);

/* Turnaround (TAT): the hours a test's report is promised within, shown on its row */
const tatLabel = (testName: string) => { const h = tatHoursFor(testName); return h >= 48 ? `${h / 24} days` : `${h}h`; };
const HOUR = 3600000;
/* round a time up to the next full hour, in the viewer's local time */
const ceilHour = (ms: number) => { const d = new Date(ms); d.setMinutes(0, 0, 0); if (d.getTime() < ms) d.setHours(d.getHours() + 1); return d.getTime(); };
const atLabel = (ms: number) => `${new Date(ms).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}, ${new Date(ms).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}`;
/* one line under the test name: the collection, then — highlighted — when the report is
   promised (collection + TAT, rounded up to the hour) or, once it is out, when it came */
function DeliveryLine({ order, item, draw }: { order: Order; item: OrderItem; draw?: number }) {
  if (statusOf(order) === "cancelled") return null;
  const stage = stageOf(order, item);
  const when = whenOf(collectionOf(order, item, draw)) ?? null;
  /* a Horizon is a visit, not a sample with a turnaround: its line is the session */
  if (item.source === "lounge") return <span className="block font-13 text-ink-2">Session {when ?? "to be confirmed"}</span>;
  /* a drawn sample is dated by the same clock as the tracker's steps; an upcoming one by its slot */
  const collectedMs = stepTime(order, COLLECTED_STEP, item, draw);
  const collected = stage >= COLLECTED_STEP ? `Collected ${atLabel(collectedMs)}` : when ? `Collection ${when}` : order.country === "USA" ? "Kit on its way to your address" : "Slot to be confirmed";
  const dueMs = ceilHour(collectedMs + tatHoursFor(item.name) * HOUR);
  const delivery = reportReady(order, item)
    ? `Delivered ${atLabel(stepTime(order, LAST_STEP, item, draw))}`
    : when || stage >= COLLECTED_STEP ? `Delivered by ${atLabel(dueMs)}` : `Delivered within ${tatLabel(item.name)} of collection`;
  return (
    <span className="block font-13 text-ink-2">
      {collected} · <span className="whitespace-nowrap font-semibold" style={{ color: GREEN_INK }}>{delivery}</span>
    </span>
  );
}
/* a completed test's approved report is downloaded straight from its row */
const reportReady = (order: Order, item: OrderItem) => statusOf(order) !== "cancelled" && stageOf(order, item) === LAST_STEP;
function DownloadReport({ order, item, draw = 0 }: { order: Order; item: OrderItem; draw?: number }) {
  const download = () => downloadOrderReport({
    orderId: order.id, testName: item.name, memberName: item.memberName || order.contact.name, sample: item.sample,
    collectedMs: stepTime(order, COLLECTED_STEP, item, draw), reportedMs: stepTime(order, LAST_STEP, item, draw),
  });
  return (
    <button type="button" onClick={download} aria-label={`Download ${item.name} report`} className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 t-chip text-white transition-[filter] hover:brightness-110" style={{ background: GREEN_INK }}>
      <DownloadIcon className="h-3.5 w-3.5" />Download
    </button>
  );
}

type TimelineRow = { label: string; note: string; color: string; i: number; reached: boolean; current: boolean };

function TimelineRows({ rows, timeFor }: { rows: TimelineRow[]; timeFor: (i: number) => number }) {
  return (
    <ol>
      {rows.map((r, idx) => {
        const last = idx === rows.length - 1;
        const ts = timeFor(r.i);
        return (
          <li key={r.label} className="grid grid-cols-[86px_20px_1fr] gap-x-4 max-[600px]:grid-cols-[80px_16px_1fr] max-[600px]:gap-x-3">
            <div className="pt-0.5 text-right">
              {r.reached ? (
                <>
                  <p className="font-13 font-semibold text-ink-2">{dShort(ts)}</p>
                  <p className="font-13 text-ink-2">{tShort(ts)}</p>
                </>
              ) : (
                <p className="pt-0.5 t-chip uppercase tracking-[.06em] text-ink-3 max-[600px]:tracking-[.02em]">Pending</p>
              )}
            </div>
            <div className="flex flex-col items-center">
              <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: r.reached ? r.color : "#D4DAD4" }} />
              {!last && <span className="mb-1.5 mt-1.5 w-[7px] flex-1 rounded-full" style={{ background: r.reached ? `linear-gradient(180deg, ${r.color}, ${r.color}55)` : "#E6EAE6" }} />}
            </div>
            <div className={last ? "" : "pb-8"}>
              <p className={`font-16 font-semibold ${r.reached ? "text-ink" : "text-ink-3"}`}>
                {r.label}
                {r.current && <span className="ml-2 rounded-full bg-brand/10 px-2 py-0.5 align-middle t-chip text-accentink">In progress</span>}
              </p>
              <p className="mt-1 t-caption">{r.note}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function BookingTimeline({ order }: { order: Order }) {
  const status = statusOf(order);
  const steps = progressOf(order);
  const ui = stepsFor(order);
  /* cancelled orders: first two steps happened, then a terminal red step */
  const rows: TimelineRow[] = status === "cancelled"
    ? [...ui.slice(0, 2).map((s, i) => ({ ...s, i, reached: true, current: false })),
       { label: "Order cancelled", note: "This booking was cancelled; no charge applied.", color: "#C24A3A", i: 2, reached: true, current: false }]
    : ui.map((s, i) => ({ ...s, i, reached: steps[i].done || steps[i].current, current: status === "pending" && steps[i].current }));

  return (
    <div className="rounded-[24px] bg-white p-6 ring-1 ring-hair-strong max-[600px]:p-5">
      <h3 className="t-title">Booking Timeline</h3>
      <div className="mt-6">
        <TimelineRows rows={rows} timeFor={(i) => stepTime(order, i)} />
      </div>
    </div>
  );
}

/* Multi-test orders: every test is tracked on its own, because samples can be drawn
   at different times (a fasting test on a second morning, urine after blood). Tests
   are listed under the slot they were, or will be, collected in; each row is an
   accordion that opens into the same dated timeline the single-test view uses. */
type Draw = { index: number; total: number }; // which of a test's timed draws this row stands for
function TestRow({ order, item, index, showMember, open, onToggle, draw }: { order: Order; item: OrderItem; index: number; showMember: boolean; open: boolean; onToggle: () => void; draw?: Draw }) {
  const status = statusOf(order);
  const steps = progressOf(order, item, draw?.index);
  const stage = stageOf(order, item);
  const ready = reportReady(order, item);
  const all = stepsFor(order);
  const ui = all[stage];
  const rows: TimelineRow[] = all.map((s, i) => ({ ...s, i, reached: steps[i].done || steps[i].current, current: !ready && status === "pending" && steps[i].current }));
  const chip = ready ? { bg: "rgba(53,179,74,.12)", fg: GREEN_INK } : { bg: "#F3F6F3", fg: "#1c2a22" };

  return (
    <li className="py-5 first:pt-0 last:pb-0">
      {/* the name toggles the steps; the status chip and, once the report is out, its download
          sit beside it so nothing needs opening. On phones they drop under the name. */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5">
        <button type="button" onClick={onToggle} aria-expanded={open} className="flex min-w-0 flex-1 items-center gap-4 text-left">
          <span className="h-12 w-12 shrink-0 rounded-[14px] bg-cover bg-center" style={{ backgroundImage: `url(${THUMBS[index % THUMBS.length]})` }} aria-hidden />
          <span className="min-w-0 flex-1">
            <span className="block font-16 font-semibold text-ink">
              {item.name}
              {draw && <span className="ml-2 font-13 font-normal text-ink-2">Draw {draw.index + 1} of {draw.total}</span>}
              {item.complimentary && <FreeTag />}
              {showMember && item.memberName && <span className="ml-2 font-13 font-normal text-ink-2">{item.memberName}</span>}
            </span>
            <DeliveryLine order={order} item={item} draw={draw?.index} />
          </span>
        </button>
        <span className="flex shrink-0 items-center gap-2 max-[600px]:order-last max-[600px]:w-full max-[600px]:pl-16">
          <span className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 t-chip" style={{ background: chip.bg, color: chip.fg }}>
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: ui.color }} />
            {ui.label}
          </span>
          {ready && <DownloadReport order={order} item={item} draw={draw?.index} />}
        </span>
        <button type="button" onClick={onToggle} aria-expanded={open} aria-label={`${open ? "Hide" : "Show"} tracking for ${item.name}`} className="-m-1 shrink-0 p-1">
          <Chevron className={`h-[18px] w-[18px] text-ink-3 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
        </button>
      </div>
      {open && (
        <div className="mt-6 pl-16 max-[600px]:pl-0">
          <TimelineRows rows={rows} timeFor={(i) => stepTime(order, i, item, draw?.index)} />
        </div>
      )}
    </li>
  );
}

export function TestTracking({ order }: { order: Order }) {
  /* the first test still in progress starts open; the others sit closed */
  /* rows are keyed by test and draw (`id#draw`), so opening one GTT draw leaves the other two closed */
  const [openId, setOpenId] = useState<string | null>(() => {
    const first = order.items.find((it) => stageOf(order, it) < LAST_STEP) ?? order.items[0];
    return first ? `${first.id}#0` : null;
  });
  const names = [...new Set(order.items.map((it) => it.memberName || order.contact.name))];
  const slots = collectionSlots(order);
  const ready = order.items.filter((it) => stageOf(order, it) === LAST_STEP).length;

  return (
    <div className="rounded-[24px] bg-white p-6 ring-1 ring-hair-strong max-[600px]:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 className="t-title">Tests in this order</h3>
        <span className="font-14 font-semibold tabular-nums" style={{ color: GREEN_INK }}>{ready} of {order.items.length} reports ready</span>
      </div>
      <p className="mt-1 font-14 text-ink-2">
        {names.length === 1 && <>For {names[0]} · </>}
        {slots.length > 1 ? "Samples given at different times are tracked separately." : "Each test is tracked on its own."}
      </p>
      <div className="mt-6 grid gap-7">
        {slots.map((slot, si) => {
          /* a test drawn more than once appears under each of its draws' slots */
          const tests = order.items.flatMap((it) =>
            collectionsOf(order, it)
              .map((c, di, all) => ({ it, key: `${it.id}#${di}`, draw: all.length > 1 ? { index: di, total: all.length } : undefined, slotKey: `${c.date ?? ""}|${c.slot ?? ""}` }))
              .filter((r) => r.slotKey === slot.key),
          );
          return (
            <section key={slot.key} aria-label={slots.length > 1 ? `Collection ${si + 1}` : undefined}>
              {slots.length > 1 && (
                <div className="mb-5 flex items-center justify-between gap-4 border-b border-hair pb-4">
                  <span className="font-14 text-ink-2">Collection {si + 1}</span>
                  <span className="text-right font-14 font-semibold text-ink">{whenOf(slot) ?? "Slot to be confirmed"}</span>
                </div>
              )}
              <ul className="divide-y divide-hair">
                {tests.map(({ it, key, draw }) => (
                  <TestRow key={key} order={order} item={it} index={order.items.indexOf(it)} showMember={names.length > 1} open={openId === key} onToggle={() => setOpenId(openId === key ? null : key)} draw={draw} />
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}

export function PaymentSummary({ order }: { order: Order }) {
  const status = statusOf(order);
  const cancelled = status === "cancelled";
  const subtotal = order.total - order.fee + order.savings;
  /* India's visit 2: the ₹1,000 Premium covers on its risk tests, shown apart from the discount */
  const cover = (order.benefit ?? 0) + order.items.reduce((s, it) => s + (isVisitId(it.id) ? (catalogById(it.id)?.cover ?? 0) * it.qty : 0), 0);
  const pay = cancelled
    ? { label: "No charge", bg: "rgba(200,74,58,.12)", fg: "#B23E22" }
    : status !== "completed" && order.payment.method === "COD"
      ? { label: "Pay on collection", bg: "rgba(217,164,34,.15)", fg: "#8A6414" }
      : { label: "Paid", bg: "rgba(53,179,74,.12)", fg: GREEN_INK };
  const txn = cancelled ? "—" : `TXN_${order.id.replace(/[^a-z0-9]/gi, "").slice(-6).toUpperCase()}`;

  return (
    <div className="rounded-[24px] bg-white p-6 ring-1 ring-hair-strong max-[600px]:p-5">
      <div className="flex items-center justify-between gap-4">
        <h3 className="t-title">Payment Summary</h3>
        <span className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 t-chip" style={{ background: pay.bg, color: pay.fg }}>
          <span className="h-1.5 w-1.5 rounded-full bg-current" />{pay.label}
        </span>
      </div>
      <dl className="mt-5 grid gap-3 border-b border-hair pb-5">
        <PayRow k="Subtotal" v={fmt(subtotal, order.country)} />
        {!isLoungeOrder(order) && <PayRow k={order.collection.type === "home" ? "Home collection" : "Lab visit"} v={order.fee === 0 ? "Free" : fmt(order.fee, order.country)} accent={order.fee === 0} />}
        {cover > 0 && <PayRow k="Premium visit cover" v={`-${fmt(cover, order.country)}`} accent />}
        {!(cover > 0 && order.savings - cover <= 0) && <PayRow k="Discount" v={`-${fmt(Math.max(0, order.savings - cover), order.country)}`} accent />}
        <PayRow k="Taxes" v={fmt(0, order.country)} />
      </dl>
      <div className="flex items-center justify-between gap-4 pt-4">
        <span className="font-16 font-semibold text-ink">Total Amount</span>
        <span className="t-price font-20" style={{ color: GREEN_INK }}>{fmt(order.total, order.country)}</span>
      </div>
      {order.lounge?.paidNow && !cancelled && (
        <dl className="mt-3 grid gap-3">
          <PayRow k="Paid now" v={fmt(order.lounge.paidNow, order.country)} />
          <PayRow k="At Yoda Longevity" v={fmt(order.total - order.lounge.paidNow, order.country)} />
        </dl>
      )}
      <div className="mt-5 border-t border-hair pt-5">
        <h4 className="font-15 font-semibold text-ink">Payment Details</h4>
        <dl className="mt-3 grid gap-3">
          <PayRow k="Payment Method" v={order.payment.method} />
          <PayRow k="Transaction ID" v={txn} />
          <PayRow k="Payment Date & Time" v={`${dLong(order.createdAt)} • ${tShort(order.createdAt)}`} />
          <PayRow k="Payment Type" v={order.payment.method === "COD" ? "Cash on collection" : "Online Payment"} />
        </dl>
      </div>
    </div>
  );
}

/* every therapy status with a sample time, for review: /track-order/?therapies=all (as ?pills=all does for
   the order pills). Shown on the booking's own therapies, or on five samples if it has none. */
const noSub = () => () => {};
const STATUS_ORDER: TherapyStatus[] = ["requested", "approved", "booked", "done", "declined"];
const SAMPLE_THERAPIES: LoungeTherapy[] = [
  { key: "longevity-oxygen-inhalation", title: "Oxygen and inhalation" },
  { key: "longevity-light-therapy", title: "Light therapy" },
  { key: "regenerative-iv-therapy", title: "IV therapy and NAD+" },
  { key: "longevity-heat-cold", title: "Heat and cold" },
  { key: "skin-pigmentation-tone", title: "Pigmentation and tone" },
];
const sampleStatuses = (list: LoungeTherapy[] | undefined, day: string): LoungeTherapy[] =>
  (list?.length ? [...list, ...SAMPLE_THERAPIES.filter((s) => !list.some((t) => t.key === s.key))].slice(0, 5) : SAMPLE_THERAPIES).map((t, i) => {
    const status = STATUS_ORDER[i % STATUS_ORDER.length];
    return { ...t, status, ...(status === "booked" ? { when: `${day}, 12:10 PM` } : status === "done" ? { when: `${day}, 11:40 AM`, paidIN: therapyDetail(t.key)?.options[0].priceIN } : {}) };
  });

/* one therapy on the booking: what the centre has recorded for it, and its details */
function TherapyRecord({ t, country, onDetails }: { t: LoungeTherapy; country: string; onDetails: () => void }) {
  const st = THERAPY_STATUS[t.status ?? "requested"];
  const line = t.status === "booked" && t.when ? `Your session is on ${t.when}. Pay at the centre.` : t.status === "done" ? `Completed${t.when ? ` on ${t.when}` : ""}${t.paidIN ? ` · ${fmt(t.paidIN, country)} paid at the centre` : ""}.` : st.note;
  return (
    <li data-therapy-record={t.key} data-status={t.status ?? "requested"} className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 border-b border-hair py-4 last:border-b-0 last:pb-0">
      <span className="min-w-0 flex-1 basis-[240px]">
        <span className="block font-15 font-semibold text-ink">{t.title}</span>
        <span className="mt-1 block t-caption">{line}</span>
        <span className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
          {!["done", "declined"].includes(t.status ?? "requested") && <span className="font-13 tabular-nums text-ink-2">{therapyFrom(t.key)}</span>}
          <button type="button" onClick={onDetails} className="inline-flex min-h-11 items-center gap-1 font-14 font-medium text-accentink transition-colors hover:text-emerald">Details <ArrowRight className="h-3.5 w-3.5" /></button>
        </span>
      </span>
      <span className="inline-flex shrink-0 items-center gap-2 rounded-full px-3.5 py-1.5 t-chip" style={{ background: `color-mix(in srgb, ${st.color} 14%, #fff)`, color: `color-mix(in srgb, ${st.color} 62%, #000)` }}>
        <span className="h-1.5 w-1.5 rounded-full" style={{ background: st.color }} />{st.label}
      </span>
    </li>
  );
}

/* the visit on a Yoda Longevity booking: both appointments, each therapy's record and the change option.
   Shared with the account's orders board. */
export function LoungeVisit({ order, onChange }: { order: Order; onChange?: () => void }) {
  const pl = order.lounge;
  const [detail, setDetail] = useState<string | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const review = useSyncExternalStore(noSub, () => new URLSearchParams(window.location.search).get("therapies") === "all", () => false);
  /* the clock is read once, when the panel opens */
  const [now] = useState(() => Date.now());
  if (!pl) return null;
  const row = "flex items-start justify-between gap-6 font-14";
  const canChange = Boolean(onChange) && statusOf(order) === "pending" && loungeStartMs(order) > now;
  const therapies = review ? sampleStatuses(pl.therapies, displayDate(pl.date) ?? "") : pl.therapies ?? [];
  return (
    <div data-lounge-visit className="rounded-[24px] bg-white p-6 ring-1 ring-hair-strong max-[600px]:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="t-title">Your visit</h3>
        {canChange && <button type="button" data-lounge-change onClick={onChange} className="btn-secondary px-5 py-2.5 font-14">Change session</button>}
      </div>
      <dl className="mt-5 grid gap-3">
        <div className={row}><dt className="text-ink-2">Session</dt><dd className="max-w-[62%] text-right font-semibold text-ink">{displayDate(pl.date)} · {pl.start} - {pl.end}</dd></div>
        <div className={row}><dt className="text-ink-2">Where</dt><dd className="max-w-[62%] text-right font-medium text-ink-2">{pl.where}</dd></div>
        {pl.places > 1 && <div className={row}><dt className="text-ink-2">Places</dt><dd className="font-medium text-ink-2">{pl.places} people</dd></div>}
        <div className={row}><dt className="text-ink-2">Blood sample</dt><dd className="max-w-[62%] text-right font-medium text-ink-2">{pl.blood === "home" ? `At home · ${displayDate(pl.date)}${pl.bloodWindow ? ` · ${pl.bloodWindow}` : ""}${pl.homeAddress ? ` · ${pl.homeAddress}` : ""}` : "At Yoda Longevity, when you arrive"}</dd></div>
      </dl>
      {therapies.length > 0 && (
        <div data-lounge-visit-therapies className="mt-5 border-t border-hair pt-5">
          <p className="font-15 font-semibold text-ink">Your therapies</p>
          <ul className="mt-1">
            {therapies.map((t) => (
              <TherapyRecord key={t.key} t={t} country={order.country} onDetails={() => { setDetail(t.key); setDetailOpen(true); }} />
            ))}
          </ul>
          <p className="mt-4 t-caption">{THERAPY_NOTE}</p>
        </div>
      )}
      <div data-lounge-notify className="mt-5 border-t border-hair pt-5">
        <p className="font-15 font-semibold text-ink">How you will hear from us</p>
        <p className="mt-1.5 t-caption">
          We message {order.contact.phone || "your phone"} and {order.contact.email} when your booking is confirmed{therapies.length > 0 ? ", when your physician approves a therapy (with the session time and the amount to pay at the centre)" : ""} and when your report is ready. This page shows the same updates.
        </p>
      </div>
      <TherapyDrawer id={detail} open={detailOpen} onClose={() => setDetailOpen(false)} book={false} add={false} />
    </div>
  );
}

/* Change session: the same day board as the checkout. The home blood draw's time follows the new session. */
function ChangeSessionDialog({ order, onKeep, onConfirm }: { order: Order; onKeep: () => void; onConfirm: (next: { date: string; start: string; end: string; bloodWindow?: string }) => void }) {
  const pl = order.lounge!;
  const [pick, setPick] = useState<LoungePick>(() => (loungeDays().includes(pl.date) ? { date: pl.date, start: pl.start } : { date: "", start: "" }));
  const [windowPick, setWindowPick] = useState(pl.bloodWindow ?? "");
  const bloodWindow = loungeDrawWindows(pick.start).includes(windowPick) ? windowPick : "";
  const same = pick.date === pl.date && pick.start === pl.start && (pl.blood !== "home" || bloodWindow === (pl.bloodWindow ?? ""));
  /* the booking's own places are already counted as its own, so its current session stays open to it */
  const fits = Boolean(pick.date && pick.start) && ((pick.date === pl.date && pick.start === pl.start) || loungeFree(pick.date, pick.start) >= pl.places);
  const ready = fits && !same && (pl.blood !== "home" || Boolean(bloodWindow));

  useEffect(() => {
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onKeep(); };
    window.addEventListener("keydown", onKey);
    return () => { document.documentElement.style.overflow = prev; window.removeEventListener("keydown", onKey); };
  }, [onKeep]);

  return (
    <div data-lenis-prevent className="fixed inset-0 z-[90] grid place-items-center bg-black/45 p-4" role="dialog" aria-modal="true" aria-label="Change session" onClick={onKeep}>
      <div className="max-h-[90vh] w-full max-w-[600px] overflow-auto overscroll-contain rounded-[24px] bg-white p-7 shadow-2xl max-[600px]:p-5" onClick={(e) => e.stopPropagation()}>
        <h3 className="t-title-lg">Change your session</h3>
        <p className="mt-1 font-14 text-ink-2">Booking {order.id} · now {displayDate(pl.date)}, {pl.start} - {pl.end}</p>
        <div className="mt-6"><LoungeSessionBoard value={pick} onChange={setPick} places={pl.places} dayCount={5} compact /></div>
        {pl.blood === "home" && (
          <div className="mt-6">
            <p className="font-14 font-medium text-ink">Home blood collection time</p>
            <div className="mt-2.5"><LoungeDrawWindows start={pick.start} value={bloodWindow} onChange={setWindowPick} /></div>
          </div>
        )}
        <div className="mt-7 flex flex-wrap justify-end gap-3">
          <button type="button" onClick={onKeep} className="btn-secondary px-6 py-3 font-14">Keep current session</button>
          <button
            type="button"
            data-lounge-change-confirm
            disabled={!ready}
            onClick={() => onConfirm({ date: pick.date, start: pick.start, end: LOUNGE_SESSIONS.find((x) => x.start === pick.start)?.end ?? "", ...(pl.blood === "home" ? { bloodWindow } : {}) })}
            className="btn-primary px-7 py-3 font-14 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Confirm new session
          </button>
        </div>
      </div>
    </div>
  );
}

function OrderCard({ order, onCancelRequest, onChangeSession }: { order: Order; onCancelRequest?: () => void; onChangeSession?: () => void }) {
  const slots = collectionSlots(order);
  const slotText = slots.length > 1
    ? slots.map((sl, i) => (
        <span key={i}>
          {i > 0 && " · "}
          <span className="whitespace-nowrap">{whenOf(sl) ?? sl.slot ?? ""}</span>
        </span>
      ))
    : order.collection.slot ? `${order.collection.slot}${order.collection.date ? ` · ${displayDate(order.collection.date)}` : ""}` : "Scheduling in progress";
  /* several tests are tracked one by one (samples can be drawn at different times);
     a lone test, or a cancelled order, keeps the single booking timeline */
  const perTest = order.items.length > 1 && statusOf(order) !== "cancelled";
  return (
    <div className="grid gap-5">
      {/* order summary */}
      <div className="rounded-[24px] bg-white p-6 ring-1 ring-hair-strong max-[600px]:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="t-title-sm tabular-nums">ID: {order.id}</p>
            <p className="mt-1 font-14 text-ink-2">{order.collection.type === "home" ? "Home sample collection" : order.collection.label}</p>
          </div>
          <div className="text-right">
            <p className="font-13 text-ink-2">Booked on</p>
            <p className="font-15 font-semibold text-ink">{dLong(order.createdAt)}</p>
          </div>
        </div>
        <div className="mt-4 flex items-center justify-between gap-4 border-t border-hair pt-4">
          <span className="shrink-0 font-14 text-ink-2">{isLoungeOrder(order) ? "Session" : slots.length > 1 ? "Collection slots" : "Slots"}</span>
          <span className="text-right font-14 font-semibold text-ink">{slotText}</span>
        </div>
      </div>

      {order.lounge && statusOf(order) !== "cancelled" && <LoungeVisit order={order} onChange={onChangeSession} />}

      <div className="grid grid-cols-2 items-start gap-5 max-[860px]:grid-cols-1">
        <div className="grid gap-5">
          {perTest ? <TestTracking key={order.id} order={order} /> : <><MemberTests order={order} /><BookingTimeline order={order} /></>}
        </div>
        <div className="grid gap-5">
          <PaymentSummary order={order} />
          {/* assistance */}
          <a href="tel:+919135353535" className="flex items-center gap-4 rounded-[24px] bg-white p-6 ring-1 ring-hair-strong transition-colors hover:bg-[#ecf7ee] max-[600px]:p-5">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full" style={{ background: "rgba(53,179,74,.12)", color: GREEN_INK }}><PhoneIcon /></span>
            <span className="min-w-0 flex-1">
              <span className="block font-16 font-semibold text-ink">Need assistance?</span>
              <span className="block font-13 text-ink-2">Speak instantly with our medical support crew</span>
            </span>
            <ArrowRight className="h-4 w-4 shrink-0 text-ink-3" />
          </a>
        </div>
      </div>

      {/* ongoing orders can be cancelled from here */}
      {onCancelRequest && statusOf(order) === "pending" && (
        <button onClick={onCancelRequest} className="justify-self-start rounded-full border border-attention/40 px-6 py-3 font-14 font-semibold text-attention transition-colors hover:bg-attention/10">
          {isLoungeOrder(order) ? "Cancel this booking" : "Cancel this order"}
        </button>
      )}
    </div>
  );
}

/* refund line icon: card with a return arrow */
const RefundIcon = ({ className = "h-5 w-5" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
    <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
    <path d="M2.5 9.5h19" />
    <path d="M10.5 15.5H7.5m0 0 1.3-1.3M7.5 15.5l1.3 1.3" />
  </svg>
);

function CancelDialog({ order, onKeep, onConfirm }: { order: Order; onKeep: () => void; onConfirm: (remarks: string) => void }) {
  const [remarks, setRemarks] = useState("");
  const [showErr, setShowErr] = useState(false);
  const amount = fmt(order.total, order.country);

  /* house overlay pattern (see Shop's HealthAssistant): lock page scroll and
     opt out of Lenis so the wheel scrolls the dialog, not the page behind it */
  useEffect(() => {
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onKeep(); };
    window.addEventListener("keydown", onKey);
    return () => { document.documentElement.style.overflow = prev; window.removeEventListener("keydown", onKey); };
  }, [onKeep]);

  return (
    <div data-lenis-prevent className="fixed inset-0 z-[90] grid place-items-center bg-black/45 p-4" role="dialog" aria-modal="true" aria-label="Cancel order" onClick={onKeep}>
      <div className="max-h-[90vh] w-full max-w-[600px] overflow-auto overscroll-contain rounded-[24px] bg-white p-7 shadow-2xl max-[600px]:p-5" onClick={(e) => e.stopPropagation()}>
        <h3 className="t-title-lg">Hold on! Are you sure?</h3>
        <p className="mt-1 font-14 text-ink-2">Cancelling order {order.id} can&apos;t be undone.</p>

        <div className="mt-6 grid gap-4">
          <div className="flex items-baseline justify-between gap-4">
            <span className="font-14 font-semibold text-ink">You&apos;ll lose the reward points earned on this order.</span>
            <span className="shrink-0 font-14 font-semibold text-ink tabular-nums">₹0.00</span>
          </div>
          <div className="flex items-baseline justify-between gap-4">
            <span className="font-14 font-semibold text-ink">The applied cashback amount will be refundable.</span>
            <span className="shrink-0 font-14 font-semibold text-ink tabular-nums">₹0.00</span>
          </div>
        </div>

        <div className="my-5 border-t border-dashed border-hair-strong" />

        <div className="flex items-center justify-between gap-4">
          <span className="flex min-w-0 items-center gap-3 font-14 font-semibold text-ink">
            <RefundIcon className="h-5 w-5 shrink-0" />
            Your order cancellation amount is {amount}, refund amount is {amount}
          </span>
          <span className="shrink-0 font-14 font-semibold text-ink tabular-nums">{amount}</span>
        </div>

        <label className="mt-6 block">
          <span className="font-14 font-semibold text-ink">Remarks <span className="text-attention">*</span></span>
          <textarea
            value={remarks}
            onChange={(e) => { setRemarks(e.target.value); setShowErr(false); }}
            rows={3}
            placeholder="Please provide a reason for cancellation"
            className="mt-2 w-full resize-none rounded-[14px] border border-hair-strong bg-white p-3.5 font-14 text-ink outline-none placeholder:text-ink-3 focus:border-brand"
          />
        </label>
        {showErr && <p className="mt-1 font-13 font-semibold text-attention">Please provide a reason for cancellation.</p>}

        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button
            onClick={() => (remarks.trim() ? onConfirm(remarks.trim()) : setShowErr(true))}
            className="rounded-full border border-attention/50 px-6 py-3 font-14 font-semibold text-attention transition-colors hover:bg-attention/10"
          >
            Cancel order
          </button>
          <button onClick={onKeep} className="btn-primary px-7 py-3 font-14">
            Keep order
          </button>
        </div>
      </div>
    </div>
  );
}

export function TrackOrder() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [changeOpen, setChangeOpen] = useState(false);

  useEffect(() => {
    const all = getOrdersWithDemo(); // same list as the orders board
    setOrders(all);
    const params = new URLSearchParams(window.location.search);
    const qId = params.get("id");
    setSelectedId(qId && all.some((o) => o.id === qId) ? qId : all[0]?.id ?? null);
    setLoaded(true);
  }, []);

  const selected = useMemo(() => orders.find((o) => o.id === selectedId) ?? null, [orders, selectedId]);

  return (
    <section className="bg-[#FAFAF7] py-14 max-[600px]:py-9">
      <Wrap className="max-w-[880px]">
        <div className="flex items-center gap-4">
          <button
            onClick={() => {
              if (window.history.length > 1) window.history.back();
              else {
                beginNavigation();
                window.location.assign("/account/orders");
              }
            }}
            aria-label="Go back"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white ring-1 ring-hair-strong transition-colors hover:bg-[#ecf7ee]"
          >
            <ArrowRight className="h-[18px] w-[18px] rotate-180 text-ink" />
          </button>
          <div>
            <h1 className="t-h2">Track your order</h1>
            <p className="mt-1 t-body">Live collection and report status, with your recent orders below.</p>
          </div>
        </div>

        <div className="mt-8">
          {!loaded ? (
            <p className="font-15 text-ink-2">Loading…</p>
          ) : selected ? (
            <>
              <OrderCard order={selected} onCancelRequest={() => setCancelOpen(true)} onChangeSession={() => setChangeOpen(true)} />
              {orders.length > 1 && (
                <div className="mt-8">
                  <h2 className="mb-3 t-title-sm">Your recent orders</h2>
                  <ul className="grid gap-2.5">
                    {orders.map((o) => (
                      <li key={o.id}>
                        <button
                          onClick={() => setSelectedId(o.id)}
                          className={`flex w-full items-center justify-between gap-4 rounded-[16px] px-5 py-4 text-left ring-1 transition-colors ${o.id === selectedId ? "bg-white ring-accentink/25" : "bg-white ring-hair-strong hover:bg-[#ecf7ee]"}`}
                        >
                          <span className="min-w-0">
                            <span className="font-15 font-semibold text-ink tabular-nums">{o.id}</span>
                            <span className="ml-2 font-13 text-ink-2">{o.items.length} {o.items.length === 1 ? "test" : "tests"} · {new Date(o.createdAt).toLocaleDateString(undefined, { day: "numeric", month: "short" })}</span>
                          </span>
                          <span className="inline-flex items-center gap-2 font-14 font-semibold text-ink tabular-nums">{fmt(o.total, o.country)} <ArrowRight className="h-4 w-4 text-ink-3" /></span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          ) : (
            <div className="rounded-[28px] bg-white p-12 text-center ring-1 ring-hair-strong max-[600px]:p-8">
              <h2 className="t-title-lg">No orders yet</h2>
              <p className="mt-2 t-secondary">When you place an order it will appear here with live status.</p>
              <a href="/shop-tests" className="btn-primary mt-6 px-7 py-3.5">Browse tests</a>
            </div>
          )}
        </div>
      </Wrap>

      {changeOpen && selected?.lounge && (
        <ChangeSessionDialog
          order={selected}
          onKeep={() => setChangeOpen(false)}
          onConfirm={(next) => {
            rescheduleLounge(selected.id, next);
            setOrders(getOrdersWithDemo());
            setChangeOpen(false);
          }}
        />
      )}

      {cancelOpen && selected && (
        <CancelDialog
          order={selected}
          onKeep={() => setCancelOpen(false)}
          onConfirm={() => {
            cancelOrder(selected.id);
            setOrders(getOrdersWithDemo());
            setCancelOpen(false);
          }}
        />
      )}
    </section>
  );
}
