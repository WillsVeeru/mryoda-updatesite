"use client";

import { useEffect, useState, useRef } from "react";
import gsap from "gsap";
import Reveal from "../Reveal";
import { useRegion } from "@/context/region.context";
import { planFor } from "@/lib/membership";
import { Wrap, Section, SectionHead } from "../Shared";
import { Check } from "../ui";
import { FEATURE_PANELS, getDnaPrice } from "@/lib/dna-data";
import { WhatItReveals } from "../DnaReveals";
import { DnaPackages } from "../DnaPackages";
import { HomeFaq } from "../HomeFaq";
import { DNA_FAQS_US, DNA_FAQS_ON_PAGE } from "@/lib/faq-data";

/* ============================================================
   DNA Decoder (/dna-decoder)
   Hero · What it reveals · Sample report · How it works ·
   Pricing (feature panels) · FAQ
   Product data + detail pages live in @/lib/dna-data + /dna-tests/[slug].
   ============================================================ */

/* ---------- Hero: cinematic black HUD banner with a clickable report-area slider.
   Four plain-language modes (fitness, nutrition, medication, disease risk); clicking a
   dot swaps the copy, HUD readout and cards. Only the fitness mode ships a photo for now. */

/* frosted glass card shell (dark enough to read over the lit figure or plain black) */
function Glass({ className = "", style, children }: { className?: string; style?: React.CSSProperties; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement | null>(null);
  /* every card kind loops on its own: the gauge sweeps, the sparkline draws, meter segments and level bars fill */
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    /* hidden cards (display:none on phones) skip their loops: getTotalLength throws on a non-rendered SVG */
    if (el.getClientRects().length === 0) return;
    const ctx = gsap.context(() => {
      const arc = el.querySelector<SVGCircleElement>("[data-ac-arc]");
      if (arc) {
        const C = 2 * Math.PI * 30;
        const pct = Number(arc.dataset.pct || 0);
        gsap.timeline({ repeat: -1, repeatDelay: 0.6 })
          .fromTo(arc, { strokeDashoffset: C }, { strokeDashoffset: C * (1 - pct / 100), duration: 1.4, ease: "power2.out" })
          .to(arc, { strokeDashoffset: C, duration: 0.5, ease: "power2.in" }, "+=2.2");
      }
      const spark = el.querySelector<SVGPolylineElement>("[data-ac-spark]");
      if (spark) {
        const len = spark.getTotalLength();
        gsap.set(spark, { strokeDasharray: len });
        gsap.timeline({ repeat: -1, repeatDelay: 0.5 })
          .fromTo(spark, { strokeDashoffset: len }, { strokeDashoffset: 0, duration: 1.6, ease: "power1.inOut" })
          .fromTo("[data-ac-dot]", { scale: 0.4, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: "back.out(2)", transformOrigin: "50% 50%" }, "-=0.1")
          .to("[data-ac-dot]", { scale: 1.8, opacity: 0, duration: 0.8, ease: "power1.out" }, "+=1.4")
          .to(spark, { strokeDashoffset: -len, duration: 0.9, ease: "power1.in" }, "<");
      }
      const segs = el.querySelectorAll<HTMLElement>("[data-ac-seg][data-on=\"1\"]");
      if (segs.length) {
        gsap.timeline({ repeat: -1, repeatDelay: 0.6 })
          .fromTo(segs, { scaleX: 0 }, { scaleX: 1, duration: 0.5, stagger: 0.18, ease: "power2.out", transformOrigin: "0% 50%" })
          .to(segs, { scaleX: 0, duration: 0.4, stagger: 0.08, ease: "power2.in", transformOrigin: "0% 50%" }, "+=2");
      }
      const lvls = el.querySelectorAll<HTMLElement>("[data-ac-lvl][data-on=\"1\"]");
      if (lvls.length) {
        gsap.timeline({ repeat: -1, repeatDelay: 0.6 })
          .fromTo(lvls, { scaleX: 0 }, { scaleX: 1, duration: 0.45, stagger: 0.08, ease: "power2.out", transformOrigin: "0% 50%" })
          .to(lvls, { scaleX: 0, duration: 0.35, stagger: 0.05, ease: "power2.in", transformOrigin: "0% 50%" }, "+=2");
      }
    }, el);
    return () => ctx.revert();
  }, []);
  return (
    <div ref={ref} style={style} className={`relative rounded-2xl bg-white/80 p-4 ring-1 ring-black/[.06] backdrop-blur-md shadow-[0_30px_70px_-40px_rgba(10,23,18,.35)] ${className}`}>
      <span aria-hidden className="absolute right-3 top-3 h-1.5 w-1.5 rounded-full bg-brand" />
      {children}
    </div>
  );
}

/* radial arc-ring gauge */
function ArcGauge({ pct, value, unit }: { pct: number; value: string; unit: string }) {
  const R = 30;
  const C = 2 * Math.PI * R;
  return (
    <div className="relative h-[84px] w-[84px] shrink-0">
      <svg viewBox="0 0 72 72" className="h-full w-full -rotate-90">
        <circle cx="36" cy="36" r={R} fill="none" stroke="rgba(10,23,18,.1)" strokeWidth="6" />
        <circle data-ac-arc data-pct={pct} cx="36" cy="36" r={R} fill="none" stroke="#57C46E" strokeWidth="6" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - pct / 100)} />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center leading-none">
        <div>
          <div className="text-[20px] font-semibold text-ink">{value}</div>
          <div className="text-[10px] font-semibold uppercase tracking-[.12em] text-ink-3">{unit}</div>
        </div>
      </div>
    </div>
  );
}

/* recovery-style sparkline (area + line) */
function Spark() {
  return (
    <svg viewBox="0 0 180 50" preserveAspectRatio="none" className="mt-3 h-[60px] w-full">
      <defs>
        <linearGradient id="dna-spark" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#57C46E" stopOpacity=".38" />
          <stop offset="1" stopColor="#57C46E" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M2 40 L28 36 L54 39 L80 27 L106 31 L132 17 L178 8 L178 50 L2 50 Z" fill="url(#dna-spark)" />
      <polyline data-ac-spark points="2,40 28,36 54,39 80,27 106,31 132,17 178,8" fill="none" stroke="#57C46E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <circle data-ac-dot cx="178" cy="8" r="2.5" fill="#57C46E" />
    </svg>
  );
}

const HUD = "text-[11px] font-semibold uppercase tracking-[.14em] text-ink-3";
type Card =
  | { kind: "arc"; label: string; big: string; sub: string; pct: number; value: string; unit: string }
  | { kind: "spark"; label: string; tag: string; foot1: string; foot2: string }
  | { kind: "meter"; label: string; value: string; sub: string; filled: number }
  | { kind: "list"; label: string; rows: readonly [string, string, string][] };

/* list rows read as colour-coded levels instead of text verdicts */
const LEVEL: Record<string, number> = { ok: 3, warn: 2, avoid: 1 };
const LEVEL_BG: Record<string, string> = { ok: "bg-[#57C46E]", warn: "bg-[#E4B73B]", avoid: "bg-[#E4894A]" };

function AnalysisCard({ data, className = "", style }: { data: Card; className?: string; style?: React.CSSProperties }) {
  if (data.kind === "arc")
    return (
      <Glass className={`w-[206px] ${className}`} style={style}>
        <div className={HUD}>{data.label}</div>
        <div className="mt-2 flex items-center gap-3.5">
          <ArcGauge pct={data.pct} value={data.value} unit={data.unit} />
          <div className="text-[15px] font-semibold leading-tight text-ink">{data.big}</div>
        </div>
      </Glass>
    );
  if (data.kind === "spark")
    return (
      <Glass className={`w-[214px] ${className}`} style={style}>
        <div className="flex items-center justify-between pr-4">
          <div className={HUD}>{data.label}</div>
          <span className="rounded-full bg-brand/12 px-2 py-0.5 text-[11px] font-semibold text-accentink">{data.tag}</span>
        </div>
        <Spark />
      </Glass>
    );
  if (data.kind === "meter")
    return (
      <Glass className={`w-[206px] ${className}`} style={style}>
        <div className="flex items-center justify-between pr-4">
          <div className={HUD}>{data.label}</div>
          <span className="text-[14px] font-semibold text-ink">{data.value}</span>
        </div>
        <div className="mt-3.5 flex gap-1.5">
          {[0, 1, 2, 3, 4].map((k) => (
            <span key={k} data-ac-seg data-on={k < data.filled ? 1 : 0} className={`h-2.5 flex-1 rounded-full ${k < data.filled ? "bg-brand" : "bg-black/10"}`} />
          ))}
        </div>
      </Glass>
    );
  return (
    <Glass className={`w-[206px] ${className}`} style={style}>
      <div className={HUD}>{data.label}</div>
      <div className="mt-3 grid gap-2.5">
        {data.rows.map(([name, , tone]) => {
          const lvl = LEVEL[tone] ?? 3;
          return (
            <div key={name} className="flex items-center gap-3">
              <span className="w-[74px] shrink-0 truncate text-[12px] font-medium text-ink-2">{name}</span>
              <div className="flex flex-1 gap-1">
                {[0, 1, 2].map((k) => (
                  <span key={k} data-ac-lvl data-on={k < lvl ? 1 : 0} className={`h-1.5 flex-1 rounded-full ${k < lvl ? LEVEL_BG[tone] ?? LEVEL_BG.ok : "bg-black/10"}`} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </Glass>
  );
}

/* ---- the four report areas: photo plus three analysis cards each; the hero rotates through them ---- */
interface Trait {
  name: string;
  value: string;
  note: string;
}
interface HeroCat {
  key: string;
  label: string; // plain-language name shown on the slider
  eyebrow: string;
  image: string | null;
  imgPos: string;
  traits: readonly Trait[];
  cards: readonly [Card, Card, Card];
}
const CATS: readonly HeroCat[] = [
  {
    key: "fitness",
    label: "Fitness", // physical endurance
    eyebrow: "Athlete report",
    image: "/dna-hero/fitness.jpg",
    imgPos: "object-[62%_center] max-[900px]:object-[70%_center] max-[600px]:object-[74%_center]",
    traits: [
      { name: "Endurance potential", value: "Elite", note: "how far and how hard your body can go" },
      { name: "Recovery speed", value: "Fast", note: "how quickly you bounce back after effort" },
      { name: "Injury risk", value: "Low", note: "how resilient your tendons and joints are" },
    ],
    cards: [
      { kind: "meter", label: "Injury risk", value: "Low", sub: "tendon and collagen", filled: 2 },
      { kind: "arc", label: "Endurance", big: "Elite aerobic", sub: "oxygen-use genetics", pct: 82, value: "82", unit: "%ile" },
      { kind: "spark", label: "Recovery speed", tag: "Fast", foot1: "7 day load", foot2: "38% less fatigue" },
    ],
  },
  {
    key: "nutrition",
    label: "Nutrition",
    eyebrow: "Nutrition report",
    image: "/dna-hero/nutrition.jpg",
    imgPos: "object-[62%_center] max-[900px]:object-[70%_center] max-[600px]:object-[74%_center]",
    traits: [
      { name: "How you handle carbs", value: "Balanced", note: "how your body turns food into energy" },
      { name: "Caffeine clearance", value: "Fast", note: "how quickly coffee leaves your system" },
      { name: "Vitamins you may miss", value: "Vitamin D", note: "where your diet may fall short" },
    ],
    cards: [
      { kind: "meter", label: "Caffeine", value: "Fast", sub: "clears quickly", filled: 4 },
      { kind: "arc", label: "Carbs", big: "Balanced", sub: "blood-sugar genes", pct: 64, value: "64", unit: "%ile" },
      { kind: "spark", label: "Blood sugar", tag: "Steady", foot1: "after meals", foot2: "low spikes" },
    ],
  },
  {
    key: "medication",
    label: "Medication",
    eyebrow: "Medication report",
    image: "/dna-hero/medication.jpg",
    imgPos: "object-[62%_center] max-[900px]:object-[70%_center] max-[600px]:object-[74%_center]",
    traits: [
      { name: "How you process medicine", value: "260+ drugs", note: "so a prescription can start from your biology" },
      { name: "Right dose for you", value: "Standard", note: "whether you need more or less than average" },
      { name: "Reactions to avoid", value: "Low risk", note: "medicines worth steering clear of" },
    ],
    cards: [
      { kind: "meter", label: "Dose sensitivity", value: "Standard", sub: "most drugs typical", filled: 3 },
      { kind: "arc", label: "Metabolism", big: "Normal", sub: "how fast you clear drugs", pct: 58, value: "58", unit: "%ile" },
      { kind: "list", label: "Common medicines", rows: [["Ibuprofen", "Standard", "ok"], ["Codeine", "Avoid", "avoid"], ["Statins", "Lower dose", "warn"]] },
    ],
  },
  {
    key: "disease",
    label: "Disease risk",
    eyebrow: "Health report",
    image: "/dna-hero/risk.jpg",
    imgPos: "object-[62%_center] max-[900px]:object-[70%_center] max-[600px]:object-[74%_center]",
    traits: [
      { name: "Heart and metabolism", value: "Low risk", note: "your long-term cardiovascular outlook" },
      { name: "Type 2 diabetes", value: "Low", note: "how your genes handle blood sugar" },
      { name: "Inherited cancer risk", value: "Screened", note: "40+ genes worth keeping an eye on" },
    ],
    cards: [
      { kind: "meter", label: "Type 2 diabetes", value: "Low", sub: "metabolic genes", filled: 1 },
      { kind: "arc", label: "Heart risk", big: "Low", sub: "lipid and BP genes", pct: 22, value: "22", unit: "%ile" },
      { kind: "list", label: "Hereditary cancer", rows: [["BRCA2", "Screened", "ok"], ["Lynch", "Typical", "ok"]] },
    ],
  },
];
const CARD_POS = [
  "left-[64%] top-[12%] rotate-[-1.5deg]",
  "left-[78%] top-[43%] rotate-[1.5deg]",
  "left-[53%] top-[53%] rotate-[-1.5deg]",
];

const HERO_STRIP = ["300+ genes, one panel", "saliva swab at home", "report in about 3 weeks", "read once, keep for life"] as const;
function DnaHero() {
  const { country } = useRegion();
  /* the hero speaks for the DNA Decoder Panel (user, 2026-09-24): its kit price once, or the plan with a year of membership */
  const completePanel = FEATURE_PANELS.find((panel) => panel.slug === "dna-decoder-complete") ?? FEATURE_PANELS[0];
  const plan = planFor(country, "dna-decoder");
  // the four report areas take turns: photos cross-fade and each set of cards fades in with a quick stagger
  const [active, setActive] = useState(0);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  useEffect(() => {
    const t = setTimeout(() => setActive((a) => (a + 1) % CATS.length), 7000);
    return () => clearTimeout(t);
  }, [active]);
  // the stat strip glides right to left along the bottom edge; tripled so the loop never jumps
  const stripRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const strip = stripRef.current;
    if (!strip || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const glide = gsap.to(strip, { xPercent: -33.3334, duration: 18, ease: "none", repeat: -1 });
    return () => { glide.kill(); };
  }, []);
  const EASE = "ease-[cubic-bezier(.3,.6,.2,1)]";
  return (
    <section id="dna-hero" className="relative isolate -mt-[5rem] h-[max(760px,100svh)] overflow-hidden [clip-path:polygon(0_0,100%_0,100%_100%,0_calc(100%-3vw))] bg-[#e8e4db] text-ink max-[600px]:-mt-[4.75rem] max-[600px]:h-[max(820px,100svh)]">
      {/* the photo, with a left-to-dark wash so the copy always reads and soft top/bottom shade */}
      {CATS.map((c, k) => (
        <img
          key={c.key}
          src={c.image ?? ""}
          alt=""
          aria-hidden
          className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-[2200ms] ease-[cubic-bezier(.4,0,.2,1)] ${c.imgPos} ${active === k ? "opacity-100" : "opacity-0"}`}
        />
      ))}
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,#e8e4db_0%,rgba(232,228,219,.92)_26%,rgba(232,228,219,.55)_46%,transparent_66%)]" />
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(232,228,219,.55)_0%,transparent_16%,transparent_72%,rgba(232,228,219,.75)_100%)]" />
      {/* phones: the copy spans the photo, so a top-down light wash keeps the longer subline readable (2026-09-24) */}
      <div aria-hidden className="pointer-events-none absolute inset-0 hidden bg-[linear-gradient(180deg,rgba(232,228,219,.97)_0%,rgba(232,228,219,.9)_44%,rgba(232,228,219,.45)_68%,transparent_88%)] max-[600px]:block" />

      {/* copy: headline, body, one CTA and the stat strip */}
      <div className="absolute left-[6%] top-1/2 z-20 w-[48%] -translate-y-1/2 pt-[40px] max-[900px]:w-[64%] max-[600px]:left-5 max-[600px]:w-[calc(100%-40px)]">
        <span className="t-eyebrow">DNA Decoder Panel</span>
        <h1 className="mt-5 max-w-[690px] t-h1 text-[clamp(42px,4.4vw,68px)] leading-[1.05] max-[600px]:mt-4 max-[600px]:text-[40px]">
          The one test you never have to take twice.
        </h1>
        <p className="mt-6 max-w-[660px] t-lead max-[600px]:mt-5">
          One saliva sample reads the genes behind your inherited risk, how you respond to medicines, what you could pass on, and how you should eat and train. Choose the panel with membership and we add a 100+ biomarker blood panel and a year of My Health, so you see where you stand today and what to watch for tomorrow.
        </p>
        <div className="mt-7 flex flex-wrap items-center gap-3">
          <a
            href="#plans"
            className="btn-primary shadow-[0_18px_36px_-18px_rgba(53,179,74,.8)] transition-[background-color,transform] hover:-translate-y-0.5 hover:bg-[#2a9d40] active:translate-y-0"
          >
            Choose the panel
          </a>
          {/* the site-wide TestDrawer catches this link and opens the panel's details in the side panel */}
          <a href={completePanel.href} data-hero-details className="btn-secondary">
            View panel details
          </a>
        </div>
        <p className="mt-4 max-w-[600px] t-caption text-ink-2">
          {plan.priceLabel} a year for the panel with membership
        </p>
      </div>

      {/* analysis cards for every area, stacked at the same three spots; the active set is shown */}
      {CATS.map((c, k) =>
        c.cards.map((cd, j) => {
          const on = mounted && k === active;
          return (
            <div key={`${c.key}-${cd.label}`} className={`absolute z-10 max-[900px]:hidden ${CARD_POS[j]} ${on ? "" : "pointer-events-none"}`}>
              <AnalysisCard
                data={cd}
                className={`transition-[opacity,transform] duration-[700ms] ${EASE} ${on ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"}`}
                style={{ transitionDelay: on ? `${150 + j * 120}ms` : "0ms" }}
              />
            </div>
          );
        })
      )}
      {/* stat strip: a continuous loop along the sloped bottom edge, on a soft light band. The band is
          anchored at the higher left corner and rotated by the edge angle (atan(3vw / 100vw) = 1.718deg) */}
      <div className="absolute bottom-[3vw] left-0 z-20 w-[101%] origin-bottom-left rotate-[1.718deg] border-t border-black/[.06] bg-[linear-gradient(180deg,rgba(255,255,255,0)_0%,rgba(255,255,255,.5)_40%,rgba(255,255,255,.78)_100%)] backdrop-blur-sm">
        <div className="overflow-hidden py-5 [-webkit-mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)] [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)] max-[600px]:py-4">
          <div ref={stripRef} className="flex w-max items-center gap-x-10 whitespace-nowrap will-change-transform max-[600px]:gap-x-7">
            {Array.from({ length: 3 }, (_, r) =>
              HERO_STRIP.map((t, i) => (
                <span key={`${r}-${i}`} aria-hidden={r > 0} className="inline-flex items-center gap-x-10 t-label text-[17px] max-[600px]:gap-x-7 max-[600px]:text-[15px]">
                  {t}
                  <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-brand" />
                </span>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- What it reveals (Superpower-style step cards: photo + glass chip,
   phone mockups on quiet and emerald grounds, number chips, title + copy below) ---------- */

/* ---------- DNA Decoder vs blood work: two kinds of answers, side by side ---------- */
const VS_ROWS: readonly [string, string][] = [
  ["Current levels", "Inherited risk"],
  ["Changes constantly", "Never changes"],
  ["Retest again and again", "Test once, keep forever"],
  ["Catches what's happening now", "Reveals what could happen next"],
];
function DnaVsBlood() {
  return (
    <Section id="vs-blood" className="scroll-mt-[96px] bg-[#f2f4ef] !py-[clamp(72px,7vw,104px)]">
      <Wrap>
        <SectionHead align="center" eyebrow="Two kinds of answers" title="Blood work tells you today. DNA tells you tomorrow.">
          Both matter. One shows what&apos;s happening in your body right now. The other shows what to watch for years before it appears.
        </SectionHead>

        {/* one compact comparison: blood work on the left, DNA Decoder on the right under a soft green wash */}
        <Reveal className="relative mx-auto max-w-[980px] overflow-hidden rounded-[24px] border border-hair bg-[linear-gradient(135deg,#ffffff_0%,#f6faf7_100%)] shadow-[0_24px_60px_-40px_rgba(13,56,43,.35)] max-[600px]:rounded-[18px]">
          <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 w-1/2 bg-[linear-gradient(180deg,rgba(53,179,74,.14)_0%,rgba(53,179,74,.05)_55%,rgba(53,179,74,.02)_100%)]" />
          <div className="relative grid grid-cols-2">
            <div className="flex items-center gap-3 border-b border-hair px-8 py-5 max-[600px]:px-4 max-[600px]:py-4">
              <h3 className="t-title-sm text-ink-2">Blood work</h3>
            </div>
            <div className="flex items-center gap-3 border-b border-l border-hair px-8 py-5 max-[600px]:px-4 max-[600px]:py-4">
              <h3 className="t-title-sm text-accentink">DNA Decoder</h3>
            </div>
          </div>
          {VS_ROWS.map(([b, d], i) => (
            <div key={b} className={`relative grid grid-cols-2 ${i ? "border-t border-hair" : ""}`}>
              <div className="flex items-center px-8 py-4 t-body max-[600px]:px-4">{b}</div>
              <div className="flex items-center gap-3 border-l border-hair px-8 py-4 t-body font-medium text-ink max-[600px]:px-4">
                <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand/15 text-[#15692F]">
                  <Check className="h-3 w-3" />
                </span>
                {d}
              </div>
            </div>
          ))}
        </Reveal>
        <Reveal>
          <p className="mx-auto mt-7 max-w-[720px] text-center t-body">
            Take both, and you see your whole health: the moment you&apos;re in, and the road ahead.
          </p>
        </Reveal>
      </Wrap>
    </Section>
  );
}

/* ---------- How it works (editorial bento: numbered photo tiles, a dark copy
   tile with the CTA, and a big turnaround stat, after the Perplexity-style grid) ---------- */
const HOW_STEPS: readonly { title: string; copy: string }[] = [
  { title: "Order at home", copy: "No clinic, no appointment, no waiting room. Choose your panel and we’ll deliver your kit to your door." },
  { title: "Swab in five minutes", copy: "A quick, painless saliva sample at your kitchen table. Seal it, and we’ll pick it up from your home. No post office, no shipping." },
  { title: "Get answers you can act on", copy: "A physician reviews every result and writes it in plain words, with clear next steps you can hand straight to your own doctor." },
];
function DnaHowItWorks() {
  const trackRef = useRef<HTMLDivElement | null>(null);
  /* the steps glide right to left in a seamless loop: the track holds three copies and moves by one third;
     hovering pauses it, reduced motion leaves it still */
  useEffect(() => {
    const track = trackRef.current;
    if (!track || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const glide = gsap.to(track, { xPercent: -33.3334, duration: 24, ease: "none", repeat: -1 });
    const pause = () => glide.pause();
    const play = () => glide.play();
    track.addEventListener("mouseenter", pause);
    track.addEventListener("mouseleave", play);
    return () => {
      track.removeEventListener("mouseenter", pause);
      track.removeEventListener("mouseleave", play);
      glide.kill();
    };
  }, []);
  return (
    <Section id="how" tint className="!py-[clamp(72px,7vw,104px)]">
      <Wrap>
        <Reveal className="mx-auto mb-14 max-w-[720px] text-center max-[600px]:mb-10">
          <h2 className="t-h2">How it works</h2>
          <p className="mx-auto mt-5 max-w-[560px] t-lead">Three simple steps, all from home.</p>
        </Reveal>
      </Wrap>
      <Reveal
        variant="fade"
        className="relative overflow-hidden py-2 [-webkit-mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)] [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]"
      >
        <div ref={trackRef} className="flex w-max gap-x-20 will-change-transform max-[600px]:gap-x-12">
          {[...HOW_STEPS, ...HOW_STEPS, ...HOW_STEPS].map((s, i) => (
            <div key={i} aria-hidden={i >= HOW_STEPS.length} className="w-[420px] shrink-0 max-[600px]:w-[300px]">
              <span className="t-eyebrow">{String((i % HOW_STEPS.length) + 1).padStart(2, "0")}</span>
              <h3 className="mt-3 t-title-lg">{s.title}</h3>
              <p className="mt-3 t-body">{s.copy}</p>
            </div>
          ))}
        </div>
      </Reveal>
    </Section>
  );
}

/* ---------- Feature panels (plans and pricing, dark art-header product cards).
   Deep-green section; every card is dark emerald with a colored art header for
   identity. The whole card links to its detail page; Book now (z-[1]) adds to cart. */
function DnaPanels() {
  return <DnaPackages membershipPlanIds={["dna-decoder", "sports-genetics"]} special={FEATURE_PANELS} specialTitle="Panels" title="Four flagship reports. One kit." intro="Choose the report that fits what you want to understand. Every option begins with the same five-minute home saliva kit." />;
}



export function DnaDecoder() {
  return (
    <>
      <DnaHero />
      <WhatItReveals />
      <DnaPanels />
      <DnaHowItWorks />
      <DnaVsBlood />
      <HomeFaq items={DNA_FAQS_US.slice(0, DNA_FAQS_ON_PAGE)} moreHref="/faqs#dna-decoder" compact />
    </>
  );
}
