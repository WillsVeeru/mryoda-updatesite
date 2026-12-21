"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { getOrdersWithDemo, statusOf, phaseOf, isLoungeOrder, isLongevityTestOrder, displayDate, PHASE_COLOR, LIVE_PHASES, PHASE_SAMPLES, type Order, type OrderPhase } from "@/lib/orders";
import { TESTS } from "@/lib/shop-data";
import { PREMIUM_VISIT_PANEL_TOTAL } from "@/lib/premium-visit-panel";
import { catalogById, isVisitId } from "@/lib/catalog";
import { TEST_SAMPLE } from "@/lib/longevity/data";
import { MemberTests, BookingTimeline, PaymentSummary, TestTracking, LoungeVisit } from "@/components/marketing/TrackOrder";
import OrderFeedback, { getFeedback, wasSkipped, type OrderFeedbackEntry } from "./OrderFeedback";
import { Sym, GSym } from "./AcIcon";


const money = (n: number, country: string) =>
  country === "India" ? `₹${Math.round(n).toLocaleString("en-IN")}` : `$${n.toFixed(2)}`;
const fmtDate = (ms: number) =>
  new Date(ms).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

/* biomarker count per booked test, looked up in the shop catalog by a
   punctuation-tolerant name match; unmatched tests count as one marker */
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
/* count markers, expanding "Everything in <other test>" rollup entries */
const RAW_MARKERS = new Map(TESTS.map((t) => [norm(t.name), t.markers]));
const countMarkers = (key: string, seen: Set<string>): number => {
  const ms = RAW_MARKERS.get(key);
  if (!ms || seen.has(key)) return 1;
  seen.add(key);
  return ms.reduce((s, m) => {
    const roll = /^everything in\s+/i.test(m) ? norm(m.replace(/^everything in\s+/i, "")) : null;
    return s + (roll && RAW_MARKERS.has(roll) ? countMarkers(roll, seen) : 1);
  }, 0);
};
const MARKER_COUNTS = new Map([...RAW_MARKERS.keys()].map((k) => [k, countMarkers(k, new Set())]));
/* booking names that differ from the catalog's */
const NAME_ALIASES: Record<string, string> = { "lipid panel": "lipid profile", "thyroid panel tsh": "full thyroid panel" };
const markersFor = (name: string): number => {
  const n = NAME_ALIASES[norm(name)] ?? norm(name);
  const exact = MARKER_COUNTS.get(n);
  if (exact) return exact;
  for (const [k, v] of MARKER_COUNTS) if (k.startsWith(n) || n.startsWith(k)) return v;
  return 1;
};

type OStatus = "pending" | "completed" | "cancelled";
const STATUS_TABS: [OStatus | "all", string][] = [["all", "All"], ["pending", "Ongoing"], ["completed", "Completed"], ["cancelled", "Cancelled"]];
const noSubscribe = () => () => {};

/* the status pill: the phase's colour, a pulsing dot while it is moving, a check once complete */
function PhasePill({ phase, label }: { phase: OrderPhase; label: string }) {
  return (
    <span className="oc-status" style={{ ["--sc" as string]: PHASE_COLOR[phase] }}>
      {LIVE_PHASES.includes(phase) ? <span className="oc-live" /> : phase === "completed" ? <GSym n="check_circle" className="oc-status-ic" /> : <span className="oc-dot" />}
      {label}
    </span>
  );
}


export default function OrdersBoard() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [open, setOpen] = useState<Set<string>>(new Set());
  const [statusFilter, setStatusFilter] = useState<OStatus | "all">("all");
  const pillsPreview = useSyncExternalStore(noSubscribe, () => new URLSearchParams(window.location.search).get("pills") === "all", () => false);
  const [member, setMember] = useState("all");
  /* feedback: which orders have been rated, and the one the popup is open for */
  const [rated, setRated] = useState<Record<string, OrderFeedbackEntry>>({});
  const [rateFor, setRateFor] = useState<Order | null>(null);

  useEffect(() => {
    const all = getOrdersWithDemo();
    setOrders(all);
    setHydrated(true);
    const given: Record<string, OrderFeedbackEntry> = {};
    for (const o of all) {
      const f = getFeedback(o.id);
      if (f) given[o.id] = f;
    }
    setRated(given);
    /* once an order completes, ask about it: the newest completed order not yet rated or put off */
    const due = [...all].sort((a, b) => b.createdAt - a.createdAt).find((o) => statusOf(o) === "completed" && !given[o.id] && !wasSkipped(o.id));
    if (!due) return;
    const t = window.setTimeout(() => setRateFor(due), 700);
    return () => window.clearTimeout(t);
  }, []);

  const toggle = (id: string) =>
    setOpen((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });

  const whoOf = (o: Order) => o.items.map((it) => it.memberName || o.contact.name);
  const members = [...new Set(orders.flatMap(whoOf))];
  const filtered = orders.filter((o) =>
    (statusFilter === "all" || statusOf(o) === statusFilter) &&
    (member === "all" || whoOf(o).includes(member))
  );

  if (hydrated && orders.length === 0) {
    return (
      <div className="empty">
        <span className="empty-ic"><Sym n="receipt_long" /></span>
        <p className="empty-t">No test orders yet</p>
        <p className="empty-s">When you book a test it&apos;ll show up here, with live status from booking to report-ready.</p>
        <a className="btn-primary" href="/shop-tests"><Sym n="shopping_bag" />Browse tests</a>
      </div>
    );
  }

  return (
    <>
      <div className="pg-head">
        <div>
          <h1 className="pg-title">Test orders</h1>
          <p className="pg-sub">Every test you&apos;ve booked, with live collection and report status.</p>
        </div>
      </div>

      {/* filters */}
      <div className="ord-filters">
        <div className="ord-fgroup" role="tablist" aria-label="Filter by status">
          {STATUS_TABS.map(([k, label]) => (
            <button key={k} role="tab" aria-selected={statusFilter === k} className={`ord-fbtn${statusFilter === k ? " is-on" : ""}`} onClick={() => setStatusFilter(k)}>{label}</button>
          ))}
        </div>
        {members.length > 1 && (
          <label className="ord-member">
            <Sym n="group" className="ord-member-ic" />
            <select value={member} onChange={(e) => setMember(e.target.value)} aria-label="Filter by family member">
              <option value="all">All members</option>
              {members.map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
            <GSym n="expand_more" className="ord-member-chev" />
          </label>
        )}
      </div>

      {/* review strip (temporary, for the status-colour review on 14 Oct): every phase side by side */}
      {hydrated && pillsPreview && (
        <div className="oc-pill-review" aria-label="Every order status">
          {PHASE_SAMPLES.map((p) => <PhasePill key={p.phase} phase={p.phase} label={p.label} />)}
        </div>
      )}

      {!hydrated ? null : filtered.length === 0 ? (
        <div className="ord-none">No orders match these filters.</div>
      ) : (
        <div className="ord-list">
          {filtered.map((o) => {
            const status = statusOf(o);
            const pill = phaseOf(o);
            const expanded = open.has(o.id);
            const names = [...new Set(whoOf(o))];
            /* a Premium testing visit (launch bridge): the fixed panel's count, and "Included" where paid orders show an amount */
            const isVisit = (it: { id: string }) => isVisitId(it.id);
            const included = o.total === 0 && o.items.some(isVisit);
            /* India's visit 2 counts its own tests (the risk tests, or the Yoda Suraksha Package) */
            const markers = o.items.reduce((s, it) => s + (isVisit(it) ? o.country === "USA" ? 164 : catalogById(it.id)?.visitMarkers ?? PREMIUM_VISIT_PANEL_TOTAL : markersFor(it.name)), 0);
            const title = o.items.length > 1 ? `${o.items[0].name} & ${o.items.length - 1} more` : o.items[0].name;
            /* advanced tests from a Yoda Longevity booking are paid at its checkout */
            const ylTest = isLongevityTestOrder(o);
            const amountLabel = included ? "Amount" : status === "completed" || (ylTest && status !== "cancelled") ? "Amount Paid" : status === "pending" ? "Amount Payable" : "Amount";

            return (
              <article className="ord-card oc" key={o.id} style={{ ["--sc" as string]: PHASE_COLOR[pill.phase] }}>
                {/* id + booked date + status */}
                <div className="oc-row">
                  <div className="oc-col">
                    <span className="oc-id">ID: {o.id}</span>
                    <span className="oc-muted">Booked on {fmtDate(o.createdAt)}</span>
                  </div>
                  <PhasePill phase={pill.phase} label={pill.label} />
                </div>

                {/* who + collection type */}
                <div className="oc-row">
                  <div className="oc-col">
                    <span className="oc-label">Booked for</span>
                    <span className="oc-name">{names.join(", ")}</span>
                  </div>
                  <span className="oc-coll-chip">{isLoungeOrder(o) ? "Yoda Longevity visit" : o.collection.type === "home" ? "Home collection" : "Lab visit"}</span>
                </div>

                {/* tests summary */}
                <div className="oc-row oc-test">
                  <span className={`oc-thumb t-${status}`} aria-hidden="true" />
                  <div className="oc-col">
                    <span className="oc-test-t">{title}</span>
                    {/* a Longevity booking is a visit: its line is the session, not a count of blood markers */}
                    <span className="oc-muted">{o.lounge && isLoungeOrder(o) ? `Session ${displayDate(o.lounge.date)} · ${o.lounge.start} - ${o.lounge.end}${o.lounge.therapies?.length ? ` · ${o.lounge.therapies.length} ${o.lounge.therapies.length === 1 ? "therapy" : "therapies"} requested` : ""}` : ylTest ? `Booked with Yoda Longevity · ${o.items.length === 1 ? (TEST_SAMPLE[o.items[0].name] || o.items[0].sample || "sample").toLowerCase() + " sample" : o.items.length + " tests"} collected at home` : `${markers} essential health ${markers === 1 ? "biomarker" : "biomarkers"}`}</span>
                  </div>
                </div>

                {/* expandable detail: the same track-details panels as /track-order */}
                {expanded && (
                  <div className="oc-row oc-detail">
                    {o.lounge && status !== "cancelled" && <div className="mb-4 w-full"><LoungeVisit order={o} /></div>}
                    <div className="grid w-full grid-cols-2 items-start gap-4 max-[860px]:grid-cols-1">
                      <div className="grid gap-4">
                        {/* several tests track one by one (samples may be drawn at different times) */}
                        {o.items.length > 1 && status !== "cancelled" ? <TestTracking order={o} /> : <><MemberTests order={o} /><BookingTimeline order={o} /></>}
                      </div>
                      <PaymentSummary order={o} />
                    </div>
                  </div>
                )}

                {/* amount + actions */}
                <div className="oc-row oc-foot">
                  <div className="oc-col">
                    <span className="oc-label">{amountLabel}</span>
                    <span className="oc-amt num">{included ? "Included" : money(o.total, o.country)}</span>
                  </div>
                  <div className="oc-actions">
                    {status === "completed" &&
                      (rated[o.id] ? (
                        <span className="oc-rated" title="You rated this order"><Sym n="star" />{rated[o.id].overall}/5</span>
                      ) : (
                        <button className="oc-btn" onClick={() => setRateFor(o)}>Rate</button>
                      ))}
                    {status !== "pending" && <button className="oc-btn" onClick={() => toggle(o.id)}>{expanded ? "Hide" : "View"}</button>}
                    {status === "pending"
                      ? <a className="oc-btn is-primary" href={`/track-order?id=${encodeURIComponent(o.id)}`}>Track</a>
                      : included
                        ? <a className="oc-btn is-primary" href="/account/reports">View results</a>
                        : <a className="oc-btn is-primary" href="/shop-tests">Reorder</a>}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {rateFor && (
        <OrderFeedback
          order={rateFor}
          onClose={() => setRateFor(null)}
          onSaved={(entry) => setRated((r) => ({ ...r, [rateFor.id]: entry }))}
        />
      )}
    </>
  );
}
