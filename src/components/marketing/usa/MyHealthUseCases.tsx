"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import Link from "next/link";
import { useInView } from "framer-motion";
import { membershipDisplay } from "../MembershipTierCard";
import { Wrap } from "../Shared";

/* ---------- What members see in My Health: one section, four tabs (Joey's notes, 2026-10-19) ----------
   The four use cases (chronic risk, athletic, fertility, nutrition and medication) were four repeated
   blocks of photo + text + a small "In My Health" box; Joey: "My Health is what we're selling, but nobody
   sees it". Now one section: tabs, the case's headline and its one My Health line on the left, and on the
   right a phone with the screen a member actually sees for that case. Approved on the design canvas
   "My Health Use Cases" the same day. The section around the phone uses the site's own type (t-h2, t-lead,
   Poppins); only the screens inside it follow the My Health Home design system (user, same day): paper
   ground, ink type, Tenor Sans for numbers, status words with their marks, hairline cards, no shadows. Under 1024px the screen sits under the copy as a card, without the phone frame. Readings are
   illustrative sample data. The tabs advance by themselves while the section is on screen, until someone
   picks one (never with reduced motion).
   21 Oct (Joey's V2 notes): the button names what you join, "Get Initial Membership · ₹999/year", so Initial Membership
   is the obvious first step; a soft lifestyle photo per case sits behind the phone, faded into the card, no faces. */

export type UseCaseKind = "chronic" | "athletic" | "fertility" | "nutrition";
export type UseCase = { kind: UseCaseKind; title: string; myHealth: string };

const TAB: Record<UseCaseKind, string> = {
  chronic: "Chronic risk",
  athletic: "Athletic",
  fertility: "Fertility",
  nutrition: "Nutrition and medication",
};

/* My Health Home tokens */
const C = {
  paper: "#f5f2eb",
  ink: "#1c1814",
  ink2: "#3f372e",
  muted: "#6b6257",
  hair: "rgba(28,24,20,.10)",
  hairStrong: "rgba(28,24,20,.18)",
  cream: "#fbf9f4",
  tile: "#ebe6da",
  optimal: "#1f8a4c",
  range: "#2b92cc",
  fine: "#d39b1c",
  attention: "#c8453a",
  attentionInk: "#a93d33",
};
const TENOR = membershipDisplay.className;
const ADVANCE_MS = 7000;

const Arrow = ({ size = 16 }: { size?: number }) => (
  <svg aria-hidden width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);
const Glyph = ({ d }: { d: string }) => (
  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[12px]" style={{ background: C.tile }}>
    <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={C.ink} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  </span>
);
const DNA = "M8 3c0 6 8 6 8 12s-8 6-8 6M16 3c0 6-8 6-8 12M9 7h6M9 17h6";
/* a status: the mark and the word, the word in attention ink only for Needs attention */
const Status = ({ tone, children, note }: { tone: keyof typeof C; children: ReactNode; note?: string }) => (
  <span className="flex items-center gap-2 text-[13px]">
    <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: C[tone] }} />
    <span className="font-medium" style={{ color: tone === "attention" ? C.attentionInk : C.ink }}>{children}</span>
    {note && <span style={{ color: C.muted }}>· {note}</span>}
  </span>
);
const Value = ({ n, unit, color }: { n: string; unit: string; color?: string }) => (
  <span className="flex items-baseline gap-1.5">
    <span className={`${TENOR} text-[40px] leading-none tabular-nums`} style={{ color: color ?? C.ink }}>{n}</span>
    <span className="text-[13px]" style={{ color: C.muted }}>{unit}</span>
  </span>
);
const Card = ({ children, tint = true }: { children: ReactNode; tint?: boolean }) => (
  <div className="rounded-[20px] p-4" style={{ border: `1px solid ${C.hair}`, background: tint ? C.cream : "transparent" }}>{children}</div>
);
const RouteTile = ({ title, note, d }: { title: string; note: string; d?: string }) => (
  <div className="flex items-center gap-3 rounded-[16px] px-4 py-3.5" style={{ border: `1px solid ${C.hair}` }}>
    {d && <Glyph d={d} />}
    <span className="min-w-0 flex-1">
      <span className="block text-[15px] font-medium">{title}</span>
      <span className="block text-[13px]" style={{ color: C.muted }}>{note}</span>
    </span>
    <Arrow />
  </div>
);
const ScreenHead = ({ title }: { title: string }) => (
  <div className="flex items-center gap-2.5">
    <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={C.ink} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M15 6l-6 6 6 6" /></svg>
    <span className="text-[15px] font-medium">{title}</span>
  </div>
);

/* ---------- the four screens ---------- */
function ChronicScreen({ india }: { india: boolean }) {
  return (
    <>
      <ScreenHead title="Your results" />
      <div>
        <div className="text-[16px] font-medium">LDL cholesterol</div>
        <div className="mt-2"><Value n="118" unit="mg/dL" /></div>
        <div className="mt-2.5"><Status tone="attention" note="Healthy under 100">Needs attention</Status></div>
      </div>
      <Card>
        <div className="text-[13px]" style={{ color: C.muted }}>Your last three reports</div>
        <svg role="img" aria-label="LDL rising across three reports: 98 in March 2025, 106 in September 2025, 118 in March 2026" viewBox="0 0 318 150" className="mt-2 block h-auto w-full">
          <rect x="0" y="92" width="318" height="40" fill="#b5d3bb" opacity="0.45" />
          <line x1="0" y1="92" x2="318" y2="92" stroke={C.optimal} strokeOpacity="0.5" strokeDasharray="3 4" />
          <text x="316" y="86" textAnchor="end" fontSize="12" fill={C.muted}>Healthy under 100</text>
          <polyline points="40,98 159,74 278,38" fill="none" stroke={C.attention} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="40" cy="98" r="5" fill={C.cream} stroke={C.ink} strokeWidth="2" />
          <circle cx="159" cy="74" r="5" fill={C.cream} stroke={C.ink} strokeWidth="2" />
          <circle cx="278" cy="38" r="6" fill={C.attention} />
          <text x="40" y="84" textAnchor="middle" fontSize="14" fill={C.ink}>98</text>
          <text x="159" y="60" textAnchor="middle" fontSize="14" fill={C.ink}>106</text>
          <text x="278" y="22" textAnchor="middle" fontSize="14" fill={C.attentionInk}>118</text>
          <text x="40" y="146" textAnchor="middle" fontSize="12" fill={C.muted}>Mar 2025</text>
          <text x="159" y="146" textAnchor="middle" fontSize="12" fill={C.muted}>Sep 2025</text>
          <text x="278" y="146" textAnchor="middle" fontSize="12" fill={C.muted}>Mar 2026</text>
        </svg>
      </Card>
      <p className="text-[15px] leading-[1.5]" style={{ color: C.ink2 }}>Up 20 since March 2025, three reports in a row. Caught while it is still early.</p>
      {india && <a href="/find-doctors/flow/?step=doctor-listing.html%3Fspecialty%3DCardiology%26city%3DHyderabad%26screen%3D1" className="inline-flex min-h-10 items-center justify-center rounded-full px-4 text-[13px] font-medium no-underline" style={{ background: C.ink, color: C.paper }}>Talk to a cardiologist</a>}
      <RouteTile title="Heart genes" note="Higher than average risk · DNA Decoder" d={DNA} />
      <div className="flex items-center justify-between gap-3 rounded-[20px] px-4 py-3.5" style={{ border: "1px solid #e4dccd", background: "#eee8de" }}>
        <span>
          <span className="block text-[15px] font-medium">Retest at visit 2</span>
          <span className="block text-[13px]" style={{ color: C.muted }}>Mid-December</span>
        </span>
        <span className="inline-flex min-h-10 items-center rounded-full px-4 text-[13px] font-medium" style={{ background: C.ink, color: C.paper }}>Book visit 2</span>
      </div>
    </>
  );
}

function AthleticScreen() {
  return (
    <>
      <ScreenHead title="Wearables" />
      <div className="text-[16px] font-medium">Recovery and endurance</div>
      <Card>
        <div className="flex items-center justify-between text-[14px]" style={{ color: C.ink2 }}><span>Recovery · HRV</span><span className="text-[13px]" style={{ color: C.muted }}>7 days</span></div>
        <div className="mt-2"><Value n="62" unit="ms" /></div>
        <div className="mt-2"><Status tone="range" note="Up 6 this week">In range</Status></div>
        <svg role="img" aria-label="HRV over 7 days, rising from 54 to 62" viewBox="0 0 306 54" className="mt-3 block h-auto w-full">
          <polyline points="4,40 54,44 104,34 154,36 204,24 254,26 302,14" fill="none" stroke={C.ink} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="302" cy="14" r="4" fill={C.ink} />
        </svg>
        <div className="mt-3 flex gap-4 pt-3 text-[13px]" style={{ borderTop: `1px solid ${C.hair}`, color: C.muted }}>
          <span>Resting heart rate <b className="font-medium" style={{ color: C.ink }}>54 bpm</b></span>
          <span>Sleep <b className="font-medium" style={{ color: C.ink }}>7h 20m</b></span>
        </div>
      </Card>
      <Card>
        <div className="text-[14px]" style={{ color: C.ink2 }}>Endurance · VO₂ max</div>
        <div className="mt-2"><Value n="41" unit="ml/kg/min" /></div>
        <div className="mt-2"><Status tone="fine" note="Healthy above 44">Fine for now</Status></div>
        <div className="mt-3.5 flex justify-between text-[13px]"><span style={{ color: C.ink2 }}>Zone 2 this week</span><span style={{ color: C.muted }}>95 of 150 min</span></div>
        <div className="mt-1.5 h-1.5 rounded-full" style={{ background: "#efebe3" }}><div className="h-1.5 w-[63%] rounded-full" style={{ background: C.ink }} /></div>
      </Card>
      <RouteTile title="Sports genes" note="Built more for endurance · DNA Decoder" d={DNA} />
      <div className="text-[13px]" style={{ color: C.muted }}>From your Oura ring and Apple Health</div>
    </>
  );
}

/* the fertility screen's parts */
const Person = ({ who, tint }: { who: string; tint: string }) => (
  <div className="flex items-center gap-2.5 rounded-[16px] p-3" style={{ border: `1px solid ${C.hair}` }}>
    <span className="grid h-9 w-9 place-items-center rounded-full text-[14px] font-semibold" style={{ background: tint }}>{who[0]}</span>
    <span className="text-[14px] font-medium">{who}</span>
  </div>
);
const Row = ({ label, children, last }: { label: string; children: ReactNode; last?: boolean }) => (
  <div className="py-3.5" style={last ? undefined : { borderBottom: `1px solid ${C.hair}` }}>
    <div className="text-[13px]" style={{ color: C.muted }}>{label}</div>
    <div className="mt-1.5 grid grid-cols-2 gap-3">{children}</div>
  </div>
);
const Num = ({ n, note, low }: { n: string; note: string; low?: boolean }) => (
  <span className="flex items-baseline gap-1.5">
    <span className={`${TENOR} text-[24px] tabular-nums`} style={{ color: low ? C.attentionInk : C.ink }}>{n}</span>
    <span className="text-[13px]" style={{ color: low ? C.attentionInk : C.muted }}>{note}</span>
  </span>
);

function FertilityScreen() {
  return (
    <>
      <ScreenHead title="Family" />
      <div className="text-[16px] font-medium">You and your partner</div>
      <div className="grid grid-cols-2 gap-3"><Person who="You" tint={C.tile} /><Person who="Partner" tint="#e9d9b4" /></div>
      <div className="rounded-[20px] px-4 py-1" style={{ border: `1px solid ${C.hair}`, background: C.cream }}>
        <Row label="Carrier screen · 21 conditions">
          <Status tone="optimal">Looks clear</Status>
          <Status tone="fine">Carrier · CFTR</Status>
        </Row>
        <Row label="Thyroid · TSH"><Num n="2.1" note="In range" /><Num n="1.8" note="In range" /></Row>
        <Row label="Vitamin D · ng/mL" last><Num n="18" note="Low" low /><Num n="32" note="In range" /></Row>
      </div>
      <p className="text-[15px] leading-[1.5]" style={{ color: C.ink2 }}>Only one of you carries a CFTR change. Both results sit together, ready to talk through with your doctor.</p>
      <RouteTile title="View both reports" note="One shared account" />
    </>
  );
}

function NutritionScreen({ india }: { india: boolean }) {
  return (
    <>
      <ScreenHead title="Eat and take" />
      <div className="text-[16px] font-medium">Today</div>
      <Card>
        <div className="flex items-center gap-3">
          <Glyph d="M3 11h18a9 9 0 0 1-18 0zM8 7c0-1.5 1-2 1-3.5M12 7c0-1.5 1-2 1-3.5M16 7c0-1.5 1-2 1-3.5" />
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] font-medium">Lunch</span>
            <span className="block text-[13px]" style={{ color: C.muted }}>{india ? "Rice, sambar, appalam" : "Deli sandwich, chips"}</span>
          </span>
        </div>
        <div className="mt-3"><Status tone="attention">High in salt</Status></div>
        <p className="mt-1.5 text-[13px] leading-[1.5]" style={{ color: C.ink2 }}>Your blood pressure was 138/88 at your last visit. {india ? "Swap the appalam for a salad." : "Swap the chips for a salad."}</p>
      </Card>
      <Card>
        <div className="flex items-center gap-3">
          <Glyph d="M10.5 20.5l-7-7a4.95 4.95 0 0 1 7-7l7 7a4.95 4.95 0 0 1-7 7zM7 10l7 7" />
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] font-medium">Atorvastatin 10 mg</span>
            <span className="block text-[13px]" style={{ color: C.muted }}>Take at night</span>
          </span>
        </div>
        <div className="mt-3"><Status tone="fine">Check with your doctor</Status></div>
        <p className="mt-1.5 text-[13px] leading-[1.5]" style={{ color: C.ink2 }}>Your SLCO1B1 gene can raise the chance of muscle aches on this medicine. MedMatch</p>
      </Card>
      <div className="flex items-center gap-3 rounded-[16px] px-4 py-3.5" style={{ border: `1px solid ${C.hair}` }}>
        <Glyph d="M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5V9zM16 10h1.5a2.5 2.5 0 0 1 0 5H16" />
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] font-medium">{india ? "Masala chai, 2 cups" : "Coffee, 2 cups"}</span>
          <span className="block text-[13px]" style={{ color: C.muted }}>You clear caffeine slowly · one before noon</span>
        </span>
      </div>
      <div className="text-[13px]" style={{ color: C.muted }}>Checked against your reports, DNA Decoder and MedMatch</div>
    </>
  );
}

export function MyHealthUseCases({ cases, joinPrice, onJoin, india }: { cases: readonly UseCase[]; joinPrice: string; onJoin: () => void; india: boolean }) {
  const [active, setActive] = useState(0);
  const [held, setHeld] = useState(false); // someone picked a tab: stop advancing
  const [paused, setPaused] = useState(false); // pointer or focus inside: wait
  const root = useRef<HTMLElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const inView = useInView(root, { amount: 0.45 });

  useEffect(() => {
    if (india || held || paused || !inView) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setTimeout(() => setActive((a) => (a + 1) % cases.length), ADVANCE_MS);
    return () => window.clearTimeout(t);
  }, [active, held, paused, inView, cases.length, india]);

  const pick = (i: number) => { setHeld(true); setActive(i); };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (active + step + cases.length) % cases.length;
    pick(next);
    tabs.current[next]?.focus();
  };
  const c = cases[active];
  const screenFor = (kind: UseCaseKind) => (kind === "chronic" ? <ChronicScreen india={india} /> : kind === "athletic" ? <AthleticScreen /> : kind === "fertility" ? <FertilityScreen /> : <NutritionScreen india={india} />);

  return (
    <section
      id="my-health-cases"
      ref={root}
      aria-labelledby="mh-cases-title"
      className="scroll-mt-[96px] [font-family:var(--font-poppins),sans-serif] py-[var(--section-y)]"
      style={{ color: C.ink }}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {/* a card in the site's margins rather than a full-width band (user, 2026-10-19: "make in card instead of
          full width section"), in My Health's paper; no edge or shadow (house rule) */}
      <Wrap>
      <div className="mh-cases-card relative isolate grid items-center gap-x-[clamp(48px,6vw,112px)] gap-y-[var(--head-gap)] overflow-hidden rounded-[32px] px-[var(--mhc-pad)] py-[clamp(28px,5vw,80px)] [--mhc-pad:clamp(16px,5vw,80px)] min-[1024px]:grid-cols-[minmax(0,1fr)_auto] max-[600px]:rounded-[24px]" style={{ background: C.paper }}>
        {/* the case's photo as the section's backdrop, blended in like a film still (user, 21 Oct, after Joey: "add
            those pictures back, blended in a cinematic way, visible without disturbing the content"): on laptops it
            fills the right of the card behind the phone and fades out before the words; on phones it rises behind
            the screen card, which sits on it as a solid card. It crossfades with the tab and drifts slowly in. */}
        <div aria-hidden className="mh-case-film pointer-events-none absolute inset-0 -z-[1]">
          {cases.map((it, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={it.kind} src={`/myhealth/cases/${it.kind}.jpg`} alt="" className={i === active ? "is-on" : undefined} />
          ))}
        </div>
        <div className="flex min-w-0 flex-col items-start">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/myhealth/myhealth-logo.svg" alt="My Health" className="h-[22px] w-auto min-[1024px]:h-[26px]" />
          <div
            role="tablist"
            aria-label="What My Health shows you"
            onKeyDown={onKey}
            className="-mx-[var(--mhc-pad)] mt-6 flex max-w-[calc(100%+2*var(--mhc-pad))] gap-2 overflow-x-auto px-[var(--mhc-pad)] [scrollbar-width:none] min-[1024px]:mx-0 min-[1024px]:mt-9 min-[1024px]:max-w-none min-[1024px]:flex-wrap min-[1024px]:overflow-visible min-[1024px]:px-0"
          >
            {cases.map((it, i) => (
              <button
                key={it.kind}
                ref={(n) => { tabs.current[i] = n; }}
                type="button"
                role="tab"
                id={`mh-tab-${it.kind}`}
                aria-selected={i === active}
                aria-controls="mh-cases-panel"
                tabIndex={i === active ? 0 : -1}
                onClick={() => pick(i)}
                className="min-h-11 shrink-0 cursor-pointer rounded-full px-[18px] text-[14px] font-medium transition-colors duration-200"
                style={i === active ? { background: C.ink, color: C.paper, border: `1px solid ${C.ink}` } : { background: "transparent", color: C.ink2, border: `1px solid ${C.hairStrong}` }}
              >
                {TAB[it.kind]}
              </button>
            ))}
          </div>
          {/* all four headlines share one slot (the inactive ones hidden), so the column is always as tall as the longest */}
          <div className="grid w-full">
            {cases.map((it, i) => (
              <div key={it.kind} aria-hidden={i !== active} className={`[grid-area:1/1] ${i === active ? "mh-case-copy" : "invisible"}`}>
                <h2 id={i === active ? "mh-cases-title" : undefined} className="t-h2 mt-8 max-w-[700px] [text-wrap:balance] min-[1024px]:mt-12">{it.title}</h2>
                <p className="t-lead mt-4 max-w-[680px] [text-wrap:pretty] min-[1024px]:mt-5">{it.myHealth}</p>
              </div>
            ))}
          </div>
          <div className="mt-9 flex flex-wrap gap-3 max-[1023px]:hidden">
            <button type="button" onClick={onJoin} className="inline-flex min-h-12 cursor-pointer items-center justify-center rounded-full px-6 text-[14px] font-medium transition-colors duration-200 hover:bg-[#3a3129]" style={{ background: C.ink, color: C.paper }}>
              {india ? `Get Initial Membership · ${joinPrice}/year` : "Join membership"}
            </button>
            <Link href="/myhealth" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-[22px] text-[14px] font-medium no-underline transition-colors duration-200 hover:border-[#1c1814]" style={{ border: `1px solid ${C.hairStrong}`, color: C.ink }}>
              See My Health <Arrow />
            </Link>
          </div>
        </div>

        {/* the screen: in an iPhone Pro Max front view from 1024px (user, 2026-10-19: "use iPhone 18 Pro Max
            front view instead of the dummy phone look"), a plain card below that; the device is drawn in CSS
            (globals.css, .mh-iphone): titanium edge, black bezel, Dynamic Island, status bar, side buttons */}
        <div id="mh-cases-panel" role="tabpanel" aria-labelledby={`mh-tab-${c.kind}`} className="relative min-w-0">
          <div className="mh-iphone relative z-[1]">
            <span aria-hidden className="mh-iphone-btn mh-btn-action" />
            <span aria-hidden className="mh-iphone-btn mh-btn-vol-up" />
            <span aria-hidden className="mh-iphone-btn mh-btn-vol-down" />
            <span aria-hidden className="mh-iphone-btn mh-btn-side" />
            <span aria-hidden className="mh-iphone-btn mh-btn-camera" />
            <div className="mh-iphone-bezel">
              <div className="mh-iphone-screen">
                <div aria-hidden className="mh-iphone-status">
                  <span>9:41</span>
                  <span className="mh-iphone-island" />
                  <span className="flex items-center gap-1.5">
                    <svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor"><rect x="0" y="8" width="3" height="4" rx="1" /><rect x="5" y="5.5" width="3" height="6.5" rx="1" /><rect x="10" y="3" width="3" height="9" rx="1" /><rect x="15" y="0" width="3" height="12" rx="1" /></svg>
                    <svg width="16" height="12" viewBox="0 0 16 12" fill="currentColor"><path d="M8 2.6c2.4 0 4.6.9 6.2 2.5l1.3-1.3A10.6 10.6 0 0 0 8 .7 10.6 10.6 0 0 0 .5 3.8l1.3 1.3A8.7 8.7 0 0 1 8 2.6zm0 3.7c1.4 0 2.6.5 3.6 1.4l1.3-1.3A7 7 0 0 0 8 4.4a7 7 0 0 0-4.9 2l1.3 1.3c1-.9 2.2-1.4 3.6-1.4zM8 10a1.4 1.4 0 1 0 0 2.8A1.4 1.4 0 0 0 8 10z" /></svg>
                    <svg width="27" height="13" viewBox="0 0 27 13" fill="none"><rect x="0.5" y="0.5" width="23" height="12" rx="3.8" stroke="currentColor" strokeOpacity="0.4" /><rect x="2" y="2" width="20" height="9" rx="2.6" fill="currentColor" /><path d="M25 4.5v4c.8-.3 1.3-1.1 1.3-2s-.5-1.7-1.3-2z" fill="currentColor" fillOpacity="0.45" /></svg>
                  </span>
                </div>
                <div className="grid">
                  {cases.map((it, i) => (
                    <div key={it.kind} aria-hidden={i !== active} className={`[grid-area:1/1] flex flex-col gap-4 px-[18px] py-[22px] min-[1024px]:px-5 min-[1024px]:pb-6 min-[1024px]:pt-1 ${i === active ? "mh-case-screen" : "invisible"}`}>
                      {screenFor(it.kind)}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
          {/* progress: which case of four */}
          <div aria-hidden className="mt-4 flex justify-center gap-1.5 min-[1024px]:mt-5">
            {cases.map((it, i) => (
              <span key={it.kind} className="h-1.5 rounded-full transition-all duration-300" style={{ width: i === active ? 22 : 6, background: i === active ? C.ink : C.hairStrong }} />
            ))}
          <div className="mt-6 flex flex-col gap-3 min-[600px]:flex-row min-[1024px]:hidden">
            <button type="button" onClick={onJoin} className="flex min-h-12 cursor-pointer items-center justify-center rounded-full px-6 text-[14px] font-medium transition-colors duration-200 hover:bg-[#3a3129]" style={{ background: C.ink, color: C.paper }}>
              {india ? `Get Initial Membership · ${joinPrice}/year` : "Join membership"}
            </button>
            <Link href="/myhealth" className="flex min-h-12 items-center justify-center gap-2 rounded-full px-[22px] text-[14px] font-medium no-underline transition-colors duration-200 hover:border-[#1c1814]" style={{ border: `1px solid ${C.hairStrong}`, color: C.ink }}>
              See My Health <Arrow />
            </Link>
          </div>
          </div>
        </div>
      </div>
      </Wrap>
    </section>
  );
}
