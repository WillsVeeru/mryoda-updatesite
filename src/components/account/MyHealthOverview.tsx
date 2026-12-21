"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { beneficiaryUser } from "@/lib/usa-membership";
import { useAccount } from "@/context/account.context";
import { useRegion, type Country } from "@/context/region.context";
import { getOrders, type Order } from "@/lib/orders";
import { membershipCheckoutHref, membershipSheetFor, planFor, stageMembershipPurchase } from "@/lib/membership";
import { catalogById, VISIT_SUGGESTED_IN } from "@/lib/catalog";
import { ALL_PARAMS, RECHECK_GROUPS } from "@/lib/visit2";
import { doctorListingHref } from "@/lib/care-links";
import { PREMIUM_VISIT_PANEL_TOTAL } from "@/lib/premium-visit-panel";
import { MY_HEALTH_HREF } from "@/lib/site";
import { beginNavigation } from "@/lib/route-loader-boot";
import { isPreviewState, myHealthFor, previewSummary, PREVIEW_LABELS, visitBookId, type MyHealthSummary, type PreviewState, type Visit } from "@/lib/myhealth";
import { TIER, tierOf } from "@/components/marketing/MembershipTierCard";
import { upgradeHref, upgradeQuote } from "@/components/marketing/MembershipUpgrade";
import { PlanDrawer } from "@/components/marketing/PlanDrawer";

/* ============================================================
   My Health overview, the launch bridge (2026-10-07). Three blocks in the account shell:
   the membership strip, one "Now" card with the single next step, and the two Premium
   testing visits as divider rows. Everything it links to already exists: the visit checkout
   (/checkout/?add=<visit SKU>), /track-order, Orders and Reports. India's visit 2 (22 Oct) is the
   risk tests My Health picks, ₹1,000 covered, or the Yoda Suraksha Package when nothing is flagged;
   once visit 1's results are in, India also lists the suggested specialty packages and gene panels.
   State comes from src/lib/myhealth.ts; ?state=<preview> shows any state for QC.
   ============================================================ */

/* India's visit 2 with risks found opens the planner (the member chooses the rechecks); every other visit books straight away */
const bookHref = (v: Pick<Visit, "n" | "form">) => (v.n === 2 && v.form === "risk" ? VISIT2_PLANNER : `/checkout/?add=${visitBookId(v)}`);
const VISIT2_PLANNER = "/account/myhealth/visit-2/";
const trackHref = (id?: string) => (id ? `/track-order?id=${encodeURIComponent(id)}` : "/account/orders");
const ORDERS = "/account/orders";
const REPORTS = "/account/reports";
const fmtDate = (ms: number) => new Date(ms).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }).replace("Sept", "Sep");
const fmtDay = (ms: number) => new Date(ms).toLocaleDateString("en-GB", { day: "numeric", month: "short" }).replace("Sept", "Sep");
const fmtMonth = (ms: number) => new Date(ms).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
const whereLabel = (w?: "home" | "lab") => (w === "lab" ? "Lab visit" : "Home collection");

const CheckGlyph = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden>
    <path d="M9.55 15.15 18.02 6.68a1 1 0 0 1 1.41 1.41l-9.17 9.2a1 1 0 0 1-1.42 0l-4.3-4.3a1 1 0 1 1 1.42-1.42Z" />
  </svg>
);

type Action = { label: string; href: string; gold?: boolean };
type NowCopy = { eyebrow: string; title: string; body: string; cta: Action; link?: Action | "measured"; tone?: "good" };

/* the one next step, worded for the member; `markers` is the region's word (parameters / biomarkers) */
function nowCopy(s: MyHealthSummary, markers: string, country: Country): NowCopy {
  const { kind, visit, next } = s.now;
  const renews = s.renewsAt ? fmtDate(s.renewsAt) : "renewal";
  const n = visit?.n ?? 1;
  if (country === "USA") {
    if (kind === "join") return { eyebrow: "Membership", title: "One membership. Two yearly visits.", body: "The full panel at both visits, with results by body system in MyHealth. $299 a year at launch.", cta: { label: "Join membership", href: "/membership" }, link: "measured" };
    if (kind === "upgrade" || kind === "panel") return { eyebrow: "Your account", title: kind === "upgrade" ? "Your existing membership is retained." : `${s.planName} is active.`, body: "Your purchased plan stays on your account. Join the Biomarker Membership any time for two visits a year.", cta: { label: "Your orders", href: ORDERS }, link: "measured" };
    if (kind === "book") return { eyebrow: "Your visits", title: `Review collection for visit ${n}.`, body: "Both visits run the full biomarker panel. Pick a day and a 2-hour window, at home or at one of our Dallas-area labs.", cta: { label: "Review collection", href: bookHref({ n }) }, link: "measured" };
    if (kind === "ready") return { eyebrow: "Results", title: "Your results are ready.", body: `Visit ${n} · view the reported analytes by body system.${next?.lock === "timing" ? " Timing for your second included visit is awaiting confirmation." : ""}`, cta: { label: "View results", href: REPORTS }, tone: "good" };
    if (kind === "complete") return { eyebrow: "Your visits", title: "Both included visits are complete.", body: "Review your results and changes between visits. Renewal and any additional testing terms will be confirmed separately.", cta: { label: "View results", href: REPORTS } };
  }
  switch (kind) {
    case "join":
      return { eyebrow: "Membership", title: "My Health is a member benefit.", body: country === "USA" ? `Join to open My Health. Premium adds two testing visits a year, 100+ ${markers} at each, for you or one family member.` : `Join to open My Health. Premium adds two testing visits a year for you or one family member: a 100+ biomarker check, then the risk tests My Health picks, up to ₹1,000.`, cta: { label: "View plans", href: "/membership" }, link: "measured" };
    case "upgrade": {
      const { pay, premium } = upgradeQuote(country);
      const sym = premium.priceLabel.replace(/[\d.,\s]/g, "");
      const payLabel = `${sym}${pay.toLocaleString(country === "USA" ? "en-US" : "en-IN")}`;
      return { eyebrow: "Premium", title: "Testing visits are a Premium benefit.", body: country === "USA" ? `Upgrade for ${payLabel} to add two testing visits a year, 100+ ${markers} at each, for you or one family member. Your Initial year is credited.` : `Upgrade for ${payLabel} to add two testing visits a year for you or one family member: a 100+ biomarker check, then the risk tests My Health picks, up to ₹1,000. Your Initial year is credited.`, cta: { label: "Upgrade to Premium", href: upgradeHref(), gold: true }, link: "measured" };
    }
    case "panel":
      return { eyebrow: "Your plan", title: `${s.planName} is active.`, body: `Testing visits come with Premium Membership. Your ${s.planName} panel and every Initial benefit stay active until ${renews}.`, cta: { label: "Explore tests", href: "/shop-tests" }, link: { label: "Your orders", href: ORDERS } };
    case "book":
      return n === 1
        ? { eyebrow: "Now", title: "Book your first testing visit.", body: `100+ ${markers} in one visit, at home or at a centre. Included in your Premium Membership, for you or one family member.`, cta: { label: "Book visit 1", href: bookHref({ n: 1 }) }, link: "measured" }
        : visit?.form === "risk"
          ? { eyebrow: "Now", title: "Your second visit: recheck what visit 1 found.", body: `Visit 1 found ${ALL_PARAMS.length} parameters outside the range, and your visit 2 plan already has a test for each. Keep what you want, remove the rest or add other tests. Your ₹1,000 membership benefit applies to the rechecks. Book any time before ${renews}.`, cta: { label: "Plan visit 2", href: bookHref(visit) }, link: "measured" }
          : visit?.form === "clear"
            ? { eyebrow: "Now", title: "No risks found. Visit 2 is a Yoda Suraksha check.", body: `Your visit 1 results show nothing My Health needs to recheck, so your second visit is the Yoda Suraksha Package, included in Premium. You can add other tests to the same visit at member prices. Book any time before ${renews}.`, cta: { label: "Book visit 2", href: bookHref(visit) }, link: "measured" }
            : { eyebrow: "Now", title: "Your second testing visit is available.", body: `Book it any time before your membership renews on ${renews}. The same panel, so your results can be compared.`, cta: { label: "Book visit 2", href: bookHref({ n: 2 }) }, link: "measured" };
    case "booked":
      return { eyebrow: "Booked", title: `Visit ${n} is booked.`, body: `${whereLabel(visit?.where)} · ${visit?.when ?? "slot to be confirmed"} · for ${visit?.forName ?? s.firstName}.${visit?.where === "lab" ? "" : " We will message you when your phlebotomist is on the way."}`, cta: { label: "View booking", href: trackHref(visit?.orderId) }, link: { label: "Your orders", href: ORDERS } };
    case "progress":
      return { eyebrow: "In progress", title: "Your health assessment is in progress.", body: `Sample collected · ${visit?.when ?? ""}. Your report lands in Reports as soon as the lab approves it.`, cta: { label: "Track order", href: trackHref(visit?.orderId) }, link: { label: "Your orders", href: ORDERS } };
    case "ready":
      return { eyebrow: "Results", title: "Your results are ready.", body: `Visit ${n} · ${visit?.when ?? ""} · ${PREMIUM_VISIT_PANEL_TOTAL} ${markers}.${next?.availableFrom ? ` Your second visit opens on ${fmtDate(next.availableFrom)}.` : ""}`, cta: { label: "View results", href: REPORTS }, link: { label: "Download PDF", href: REPORTS }, tone: "good" };
    case "complete":
      return { eyebrow: "This year", title: "Both visits done for this year.", body: `Your membership renews on ${renews}. Until then every other test is 10% off for you and your family.`, cta: { label: "Explore tests", href: "/shop-tests" }, link: { label: "View results", href: REPORTS } };
  }
}

type Pill = { tone: "none" | "live" | "done" | "muted" | "gold"; label: string };
function rowCopy(v: Visit, markers: string, country: Country): { status: string; pill: Pill; cta?: Action } {
  if (country === "USA" && v.state === "locked") return { status: v.lock === "premium" ? "Join the membership to book this visit" : v.lock === "timing" ? "Book 3 to 6 months after visit 1" : "The full panel again at your second visit", pill: { tone: "muted", label: "Later" } };
  if (country === "USA" && v.state === "ready") return { status: "Results ready · full biomarker panel", pill: { tone: "done", label: "Completed" }, cta: { label: "View results", href: REPORTS } };
  switch (v.state) {
    case "available":
      return { status: v.form === "risk" ? `Not booked · ${ALL_PARAMS.length} parameters to recheck` : v.form === "clear" ? "Not booked · Yoda Suraksha Package" : "Not booked", pill: { tone: "none", label: "Not booked" }, cta: { label: v.form === "risk" ? "Plan visit" : "Book visit", href: bookHref(v) } };
    case "booked":
      return { status: `${v.when ?? "Slot to be confirmed"} · ${whereLabel(v.where)} · for ${v.forName}`, pill: { tone: "live", label: "Booked" }, cta: { label: "View booking", href: trackHref(v.orderId) } };
    case "progress":
      return { status: `Sample collected · ${v.when ?? ""} · at the lab`, pill: { tone: "live", label: "Processing" }, cta: { label: "Track order", href: trackHref(v.orderId) } };
    case "ready":
      return { status: `Results ready · ${v.when ?? ""} · ${v.form === "risk" ? "your rechecks" : v.form === "clear" ? "Yoda Suraksha Package" : `${PREMIUM_VISIT_PANEL_TOTAL} ${markers}`}`, pill: { tone: "done", label: "Completed" }, cta: { label: "View results", href: REPORTS } };
    case "locked":
      if (v.lock === "premium") return { status: "Included with Premium", pill: { tone: "gold", label: "Premium" } };
      if (v.lock === "gap" && v.availableFrom) return { status: `Available from ${fmtDate(v.availableFrom)}`, pill: { tone: "muted", label: `From ${fmtDay(v.availableFrom)}` } };
      return { status: "Available after your first visit", pill: { tone: "muted", label: "Not yet" } };
  }
}

/* the saved orders as the raw string (stable between reads, so useSyncExternalStore never loops);
   the query string the same way, for the ?state= previews */
const subscribeStorage = (cb: () => void) => {
  window.addEventListener("storage", cb);
  return () => window.removeEventListener("storage", cb);
};
const readOrdersRaw = () => {
  try {
    return JSON.stringify(getOrders());
  } catch {
    return "";
  }
};
const subscribeNone = () => () => {};
const readSearch = () => window.location.search;
const empty = () => "";

export default function MyHealthOverview() {
  const { user, members, hydrated } = useAccount();
  const [person, setPerson] = useState("");
  const selected = members.find(m=>m.id===person) ?? members.find(m=>m.relation==="Myself") ?? members[0];
  const { country } = useRegion();
  const [drawer, setDrawer] = useState(false);
  const ordersRaw = useSyncExternalStore(subscribeStorage, readOrdersRaw, empty);
  const search = useSyncExternalStore(subscribeNone, readSearch, empty);

  const preview = useMemo<PreviewState | null>(() => {
    const p = new URLSearchParams(search).get("state");
    return isPreviewState(p) ? p : null;
  }, [search]);
  const summary = useMemo<MyHealthSummary | null>(() => {
    if (!hydrated) return null;
    if (preview) return previewSummary(preview, country, (user?.name || "Shali").trim().split(/\s+/)[0]);
    if (!user) return null;
    let orders: Order[] = [];
    try {
      orders = ordersRaw ? (JSON.parse(ordersRaw) as Order[]) : [];
    } catch {
      /* unreadable store: the page reads as nothing booked */
    }
    if (country === "USA" && selected) {
      const own = orders.filter(o=>o.items.some(it=>it.memberId ? it.memberId===selected.id : (it.memberName || o.contact.name)===selected.name));
      return myHealthFor(beneficiaryUser(selected,user),own,country);
    }
    return myHealthFor(user, orders, country);
  }, [hydrated, preview, user, country, ordersRaw, selected]);

  /* signed out (and not previewing): sign in, then come back here */
  useEffect(() => {
    if (!hydrated || preview || user) return;
    window.location.replace(`/login?next=${encodeURIComponent(MY_HEALTH_HREF)}`);
  }, [hydrated, preview, user]);

  /* both regions count biomarkers since 22 Oct (Praveen's Premium mail); India said "parameters" before */
  const markers = "biomarkers";
  const sheet = membershipSheetFor(country);
  const premiumPlan = planFor(country, "premium");
  const tier = summary && summary.tier !== "none" ? tierOf(summary.planId) : null;

  /* the drawer's button: visitors join Premium, Initial members upgrade, members see the plans page */
  const joinLabel = country === "USA" ? "Join membership" : !summary || summary.tier === "none" ? "Join Premium" : summary.tier === "initial" ? "Upgrade" : "View plans";
  const onJoin = () => {
    beginNavigation();
    if (country === "USA" || !summary || summary.tier === "none") {
      stageMembershipPurchase("premium");
      window.location.assign(membershipCheckoutHref("premium"));
    } else if (summary.tier === "initial") window.location.assign(upgradeHref());
    else window.location.assign("/membership");
  };

  return (
    <div className="mho" data-entrance="children">
      <div className="pg-head">
        <div>
          <h1 className="pg-title">My Health</h1>
          <p className="pg-sub">Your health testing, visits and results, all in one place.</p>
        </div>
      </div>

      {country === "USA" && members.length > 1 && <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label="Membership for">
        {members.map(m=><button key={m.id} aria-pressed={selected?.id===m.id} onClick={()=>setPerson(m.id)} className={`rounded-full border px-4 py-2 font-14 ${selected?.id===m.id ? "bg-accentink text-white" : "bg-white text-ink"}`}>{m.name}</button>)}
      </div>}
      {preview && (
        <p className="mho-preview">
          Preview · {PREVIEW_LABELS[preview]}. <a href={MY_HEALTH_HREF}>Show my own My Health</a>
        </p>
      )}

      {!summary ? (
        <Skeleton />
      ) : (
        <>
          {tier && <Strip s={summary} tier={tier} country={country} />}
          <NowCard copy={(() => { const copy=nowCopy(summary, markers, country); if(country === "USA" && selected && copy.cta?.href.startsWith("/checkout")) return {...copy,cta:{...copy.cta,href:`${copy.cta.href}&member=${encodeURIComponent(selected.id)}`}}; return copy; })()} onMeasured={() => setDrawer(true)} />
          {summary.tier !== "none" && <VisitsCard s={summary} markers={markers} country={country} memberId={country === "USA" ? selected?.id : undefined} />}
          {country === "India" && summary.tier === "premium" && summary.visits[0]?.state === "ready" && summary.visits[1]?.form !== "clear" && <FlaggedCare />}
          {country === "India" && summary.tier === "premium" && summary.visits[0]?.state === "ready" && <Suggested />}
        </>
      )}

      <PlanDrawer plan={premiumPlan} sheet={sheet} open={drawer} onClose={() => setDrawer(false)} onJoin={onJoin} joinLabel={joinLabel} />
    </div>
  );
}

/* ---- the membership strip: the tier card's surface, one row tall ---- */
function Strip({ s, tier, country }: { s: MyHealthSummary; tier: "initial" | "premium"; country: Country }) {
  const t = TIER[tier];
  return (
    <div className={`mho-strip ring-1 ${t.cardRing} ${t.cardShadow}`} data-tier={tier} style={{ backgroundImage: t.cardBg, backgroundSize: "cover", backgroundPosition: "center" }}>
      <span aria-hidden className="absolute inset-0 bg-black/35" />
      <span aria-hidden className="absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,.35),rgba(0,0,0,.08))]" />
      <div className="mho-strip-l">
        <span className="mho-coin" aria-hidden><img src="/membership/gem.png" alt="" /></span>
        <div className="min-w-0">
          <p className="mho-strip-t">{s.planName}</p>
          <p className="mho-strip-s">Active · for {s.firstName || "you"}{s.startedAt ? ` · member since ${fmtMonth(s.startedAt)}` : ""}</p>
        </div>
      </div>
      {s.renewsAt && (
        <div className="mho-strip-r">
          <p className="mho-strip-k">{country === "USA" ? "Recorded end date" : "Renews"}</p>
          <p className="mho-strip-v">{fmtDate(s.renewsAt)}</p>
        </div>
      )}
    </div>
  );
}

/* ---- the Now card: one headline, one primary button ---- */
function NowCard({ copy, onMeasured }: { copy: NowCopy; onMeasured: () => void }) {
  return (
    <section className="set-card mho-now" data-tone={copy.tone} aria-labelledby="mho-now-title">
      <span className="mho-eyebrow">{copy.eyebrow}</span>
      <h2 id="mho-now-title" className="mho-title">{copy.title}</h2>
      <p className="mho-body">{copy.body}</p>
      <div className="mho-actions">
        <a href={copy.cta.href} className={`pg-btn ${copy.cta.gold ? "mho-gold" : "is-primary"}`}>{copy.cta.label}</a>
        {copy.link === "measured" ? (
          <button type="button" className="mho-link" onClick={onMeasured}>What&apos;s measured</button>
        ) : copy.link ? (
          <a href={copy.link.href} className="mho-link">{copy.link.label}</a>
        ) : null}
      </div>
    </section>
  );
}

/* ---- the two visits as divider rows ---- */
function VisitsCard({ s, markers, country, memberId }: { s: MyHealthSummary; markers: string; country: Country; memberId?: string }) {
  return (
    <section className="set-card" aria-labelledby="mho-visits-title">
      <div className="mho-vhead">
        <h2 id="mho-visits-title" className="mho-vtitle">Your visits</h2>
        <p className="mho-vsub">{country === "India" ? `Visit 1 · 100+ ${markers} · Visit 2 · rechecks what visit 1 found, ₹1,000 benefit` : "2 visits a year · the full panel at both visits"}</p>
      </div>
      <div className="mho-rows">
        {s.visits.map((v) => {
          const r = rowCopy(v, markers, country);
          return (
            <div key={v.n} className="mho-row" data-state={v.state}>
              <span className="mho-n" aria-hidden>{v.state === "ready" ? <CheckGlyph /> : v.n}</span>
              <div className="min-w-0">
                <p className="mho-vt">Testing visit {v.n}</p>
                <p className="mho-vs">{r.status}</p>
              </div>
              <span className="mho-pill" data-tone={r.pill.tone}>{r.pill.label}</span>
              {r.cta ? <a href={memberId && r.cta.href.startsWith("/checkout") ? `${r.cta.href}&member=${encodeURIComponent(memberId)}` : r.cta.href} className="pg-btn">{r.cta.label}</a> : <span className="mho-noact" aria-hidden />}
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* ---- India: the specialty packages and gene panels suggested for the member's risk profile ---- */
const DEMO_GROUP_SPECIALTY: Record<string, string> = {
  lipids: "Cardiology", sugar: "Endocrinology", liver: "Hepatology", kidney: "Nephrology",
  blood: "Haematology", thyroid: "Endocrinology", urine: "Urology",
};

function FlaggedCare() {
  return <section className="set-card" aria-labelledby="mho-flagged-care-title">
    <div className="mho-vhead"><h2 id="mho-flagged-care-title" className="mho-vtitle">Discuss flagged results</h2><p className="mho-vsub">Sample visit 1 results · demo specialty routes pending clinical approval</p></div>
    <div className="mho-rows">{RECHECK_GROUPS.map(group => {
      const specialty = DEMO_GROUP_SPECIALTY[group.id] ?? "General Physician";
      return <div className="mho-row" key={group.id} data-state="suggest">
        <span className="mho-n" aria-hidden>!</span>
        <div className="min-w-0"><p className="mho-vt">{group.name}</p><p className="mho-vs">{group.params.length} flagged sample results · Suggested: {specialty}</p></div>
        <span className="mho-noact" aria-hidden />
        <a className="pg-btn" href={doctorListingHref(specialty)}>Find {specialty}</a>
      </div>;
    })}</div>
  </section>;
}

function Suggested() {
  const items = VISIT_SUGGESTED_IN.map(catalogById).filter((c): c is NonNullable<typeof c> => Boolean(c));
  return (
    <section className="set-card" aria-labelledby="mho-sugg-title">
      <div className="mho-vhead">
        <h2 id="mho-sugg-title" className="mho-vtitle">Suggested for you</h2>
        <p className="mho-vsub">From your visit 1 risk assessment · 10% off for members</p>
      </div>
      <div className="mho-rows">
        {items.map((c) => (
          <div key={c.id} className="mho-row" data-state="suggest">
            <span className="mho-n" aria-hidden>{c.source === "dna" || /gene/i.test(c.name) ? "G" : "P"}</span>
            <div className="min-w-0">
              <p className="mho-vt">{c.name}</p>
              <p className="mho-vs">{c.source === "dna" || /gene/i.test(c.name) ? "Gene panel" : "Specialty package"} · {c.priceIN}</p>
            </div>
            <span className="mho-noact" aria-hidden />
            <a href={c.href} className="pg-btn">View</a>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---- loading: the three blocks hold their shape until the account and orders hydrate ---- */
function Skeleton() {
  const sk = (w: number | string, h = 14, extra: React.CSSProperties = {}) => <span className="mho-sk" style={{ width: w, height: h, ...extra }} />;
  return (
    <>
      <div className="mho-strip is-loading" aria-hidden>
        <div className="mho-strip-l">{sk(40, 40, { borderRadius: "50%" })}<div>{sk(170)}{sk(230, 11, { marginTop: 8 })}</div></div>
        <div className="mho-strip-r">{sk(56, 10)}{sk(90, 14, { marginTop: 8 })}</div>
      </div>
      <section className="set-card" aria-hidden>
        {sk(48, 10)}{sk("60%", 20, { marginTop: 12 })}{sk("84%", 14, { marginTop: 12 })}{sk(150, 46, { borderRadius: 999, marginTop: 18 })}
      </section>
      <section className="set-card" aria-hidden>
        {sk(120, 18)}
        <div className="mho-rows">
          {[1, 2].map((n) => (
            <div key={n} className="mho-row">
              {sk(34, 34, { borderRadius: "50%" })}
              <div>{sk(120)}{sk(220, 11, { marginTop: 8 })}</div>
              {sk(80, 24, { borderRadius: 999 })}
              {sk(110, 38, { borderRadius: 999 })}
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
