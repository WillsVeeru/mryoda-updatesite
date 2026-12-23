"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Reveal from "./Reveal";
import { useCart } from "./CartProvider";
import { Button, TLink, ArrowRight, Chevron, Check, Home, Pin } from "./ui";
import { Wrap, Section, Label, SectionHead, Dot, AppBadges } from "./Shared";
import { Logo } from "./Chrome";
import { SPECS, TABS, MARKERS, PRODUCTS, type MarkerTab } from "@/lib/marketing-data";
import { useRegion } from "@/context/region.context";
import socialIcons from "@/lib/generated/footer-social-icons.json";
import { hiddenInRegion } from "@/lib/region-features";
import { TESTS, getPrice } from "@/lib/shop-data";

const CBC_TEST = TESTS.find((t) => t.slug === "complete-blood-count")!;

/* ---------- Hero ---------- */
export function Hero() {
  const { add } = useCart();
  const { country } = useRegion();
  const cbc = getPrice(CBC_TEST, country);
  return (
    <section id="top" className="bg-[linear-gradient(180deg,#fafaf7,#fff_60%)]">
      <Wrap className="grid grid-cols-[1fr_1.22fr] gap-12 items-center pt-[84px] pb-24 max-[900px]:grid-cols-1 max-[900px]:gap-0 max-[900px]:pt-14 max-[900px]:pb-[72px] max-[600px]:pt-10 max-[600px]:pb-12">
        <div>
          <div className="flex gap-2 items-center font-13 text-muted-2 mb-8">
            <a href="#" className="hover:text-ink">Lab tests</a> / <a href="#" className="hover:text-ink">Foundational health</a> / <span className="text-muted">CBC</span>
          </div>
          <Label>Foundational health</Label>
          <h1 className="font-64 mt-[18px] tracking-[-.038em] leading-[1.02]">
            Complete Blood Count
          </h1>
          <p className="font-20 text-muted mt-6 max-w-[480px] tracking-[-.012em]">
            The most ordered blood test in medicine. One draw measures 15+ markers across your red cells, white cells and platelets, screening for anemia, infection, inflammation and clotting.
          </p>
          <div className="flex items-baseline gap-3 mt-[34px]">
            <span className="font-32 font-semibold text-ink tracking-[-.03em] tabular-nums">{cbc.price}</span>
            <span className="font-16 text-muted-2 line-through tabular-nums">{cbc.was}</span>
            <span className="font-13 font-semibold text-accentink bg-brand/10 rounded-full px-[11px] py-1">Save 20%</span>
          </div>
          <div className="flex gap-3 mt-6 flex-wrap">
            <Button lg onClick={() => add("shop:complete-blood-count")}>Add to cart</Button>
            <a href="#how" className="inline-flex items-center justify-center rounded-full border border-hair-strong bg-white text-ink font-semibold font-16 px-7 py-[15px] hover:border-brand/55 hover:bg-[#ecf7ee] transition-colors">How it works</a>
          </div>
          <div className="flex gap-[18px] flex-wrap mt-[30px] font-14 text-muted">
            {["NABL-accredited lab", "Physician-reviewed", "Free home collection"].map((t) => (
              <span key={t} className="inline-flex items-center gap-[7px]"><Dot /> {t}</span>
            ))}
          </div>
        </div>

        <Reveal className="relative max-[600px]:hidden">
          <span className="absolute -top-4 left-1/2 -translate-x-1/2 z-[3] inline-flex items-center gap-1.5 bg-[#e8f8ee] text-accentink border border-brand/30 font-12 font-semibold tracking-[-.005em] px-[14px] py-1.5 rounded-full shadow-[0_4px_12px_-4px_rgba(10,23,18,.16)] whitespace-nowrap">
            <Home className="w-[14px] h-[14px]" /> Home collection available
          </span>
          <img
            src="/herocard.png"
            width="1500"
            height="1041"
            alt="Sample CBC report: 15+ markers shown against their reference ranges, physician reviewed"
            className="w-full h-auto block [filter:drop-shadow(0_26px_44px_rgba(8,40,28,.34))]"
          />
        </Reveal>
      </Wrap>
    </section>
  );
}

/* ---------- Hero photo band ---------- */
export function HeroBand() {
  return (
    <Reveal as="section" className="relative border-y border-hair-strong bg-[#eceee8] overflow-hidden">
      <img src="/character/mryoda-active-wellness.jpg" width="1535" height="1024" alt="Mr Yoda encouraging active wellness in Hyderabad" className="w-full h-[clamp(240px,32vw,420px)] object-cover object-center block" />
      <span className="absolute bottom-[22px] left-[max(28px,calc((100vw-1280px)/2+28px))] max-[600px]:left-5 max-[600px]:bottom-4 inline-flex items-center gap-[9px] bg-white/[.86] backdrop-blur-[10px] border border-hair-strong rounded-full px-4 py-[9px] max-[600px]:py-2 max-[600px]:px-[13px] font-13 max-[600px]:font-12 font-medium text-ink tracking-[-.01em] shadow-[0_1px_2px_rgba(10,23,18,.04),0_10px_30px_-14px_rgba(10,23,18,.16)]">
        <Dot className="shrink-0" />
        <span className="max-[600px]:hidden">One standard blood draw · processed by NABL-accredited laboratories</span>
        <span className="hidden max-[600px]:inline">Processed by NABL-accredited labs</span>
      </span>
    </Reveal>
  );
}

/* ---------- Spec strip ---------- */
export function Specs() {
  return (
    <Wrap>
      <div className="grid grid-cols-6 border-y border-hair-strong max-[1024px]:grid-cols-3 max-[600px]:grid-cols-2">
        {SPECS.map(([k, v]) => (
          <div key={k} className="px-[22px] py-[26px] border-r border-hair last:border-r-0 max-[1024px]:[&:nth-child(3n)]:border-r-0 max-[600px]:[&:nth-child(odd)]:border-r max-[600px]:[&:nth-child(even)]:border-r-0">
            <span className="block font-12 font-semibold tracking-[.08em] uppercase text-muted-2">{k}</span>
            <b className="block font-16 text-ink font-semibold mt-[7px] tracking-[-.01em]">{v}</b>
          </div>
        ))}
      </div>
    </Wrap>
  );
}

/* ---------- Overview ---------- */
const OV_ICONS = [
  { color: "#1aa54a", svg: (<><path d="M5.37164 8.23022H3.05037c-0.78509 0 -1.30258 -0.80008 -0.92337 -1.47852C3.54938 4.20692 5.6007 1.71441 7.93747 0.552416c0.34775 -0.172921 0.72915 0.105699 0.70399 0.489194l-0.23447 3.57432c0.96249 0.03522 1.98681 0.11305 2.86001 0.26286 0.6022 0.10332 0.9091 0.72403 0.6276 1.25951 -0.9425 1.79307 -2.98452 4.6421 -6.34037 7.25 -0.35386 0.275 -0.85877 0.0089 -0.83108 -0.4347 0.10056 -1.6114 0.28428 -3.23944 0.64849 -4.72338Z" strokeLinecap="round" strokeLinejoin="round" /></>) },
  { color: "#0e9152", svg: (<><path d="M0.959867 10.2685C1.114 11.7092 2.2727 12.8679 3.71266 13.0284 4.78221 13.1476 5.88037 13.25 7 13.25s2.21779 -0.1024 3.2873 -0.2216c1.44 -0.1605 2.5987 -1.3192 2.7528 -2.7599 0.1138 -1.06348 0.2099 -2.15535 0.2099 -3.2685 0 -1.11316 -0.0961 -2.20502 -0.2099 -3.26853 -0.1541 -1.44065 -1.3128 -2.59936 -2.7528 -2.759861C9.21779 0.852392 8.11963 0.75 7 0.75S4.78221 0.852392 3.71266 0.971609C2.2727 1.13211 1.114 2.29082 0.959867 3.73147 0.846083 4.79498 0.75 5.88684 0.75 7c0 1.11315 0.096084 2.20502 0.209867 3.2685Z" strokeLinecap="round" strokeLinejoin="round" /><path d="M10.0821 7.76021c0.1604 -0.86751 0.0058 -1.97267 -0.38635 -2.76288 -0.86754 -0.16039 -1.9727 -0.00582 -2.76293 0.3864" strokeLinecap="round" strokeLinejoin="round" /><path d="M9.44678 5.36328S7.08869 8.95273 6.5625 8.68253c-1.02224 -0.52491 -1.59662 -1.51261 -2.65625 -1.51261 -0.88303 0 -2.78125 3.39678 -2.78125 3.39678" strokeLinecap="round" strokeLinejoin="round" /></>) },
  { color: "#0c7d6e", svg: (<><path d="M13 7c0 1.02246 -2.6863 4.625 -6 4.625 -3.31371 0 -6 -3.60254 -6 -4.625s2.68629 -4.625 6 -4.625c3.3137 0 6 3.60254 6 4.625" strokeLinecap="round" strokeLinejoin="round" /><path d="M7.00045 8.84612c1.18154 0 1.84615 -0.66462 1.84615 -1.84616s-0.66461 -1.84615 -1.84615 -1.84615 -1.84615 0.66461 -1.84615 1.84615 0.66461 1.84616 1.84615 1.84616" strokeLinecap="round" strokeLinejoin="round" /></>) },
  { color: "#15925f", svg: (<><rect x="1" y="2.5" width="12" height="10.5" rx="2" strokeLinecap="round" strokeLinejoin="round" /><path d="M1 5.5h12M4.5 1v2.5M9.5 1v2.5" strokeLinecap="round" strokeLinejoin="round" /><path d="m4.8 9.2 1.6 1.6 2.8-3.3" strokeLinecap="round" strokeLinejoin="round" /></>) },
  { color: "#0b7458", svg: (<><path d="M1 12.5 5 8l2.5 2.5L13 4.5" strokeLinecap="round" strokeLinejoin="round" /><path d="M9.5 4.5H13V8" strokeLinecap="round" strokeLinejoin="round" /></>) },
];
const OV_ITEMS: readonly [string, string][] = [
  ["Annual wellness checkups", ""],
  ["Establishing your personal health baseline", ""],
  ["Routine preventive health screening", ""],
  ["Monitoring overall metabolic health", ""],
  ["Tracking changes over time", ""],
];
export function Overview() {
  return (
    <Section id="overview">
      <Wrap>
        <div className="grid grid-cols-2 gap-16 items-start max-[900px]:grid-cols-1 max-[900px]:gap-10">
          <Reveal>
            <Label>Overview</Label>
            <h2 className="font-40 mt-[18px]">Why this test matters</h2>
            <p className="font-18 text-ink-2 mt-5 tracking-[-.012em]">Many common health conditions can develop without noticeable symptoms.</p>
            <p className="font-18 text-ink-2 mt-5 tracking-[-.012em]">This panel helps establish a baseline of your metabolic health by evaluating blood sugar, kidney function, and electrolyte balance, giving you valuable information to support preventive care and healthier lifestyle decisions.</p>
            <TLink href="#tested" className="mt-7">See every marker measured</TLink>
          </Reveal>
          <Reveal>
            <Label className="text-muted-2">Ideal for</Label>
            <ul className="grid gap-8 mt-6">
              {OV_ITEMS.map(([b, p], i) => (
                <li key={b} className="flex gap-[14px] items-start">
                  <span className="shrink-0 w-[34px] h-[34px] mt-0.5" style={{ color: OV_ICONS[i].color }}>
                    <svg viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1" className="w-[34px] h-[34px]">{OV_ICONS[i].svg}</svg>
                  </span>
                  <div>
                    <b className="text-ink font-semibold font-16 tracking-[-.01em]">{b}</b>
                    {p && <p className="text-muted font-14 mt-1">{p}</p>}
                  </div>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

      </Wrap>
    </Section>
  );
}

/* ---------- What's measured (tabs + accordion) ---------- */
const CHIP: Record<MarkerTab, string> = {
  rbc: "bg-[#e6f6ec] text-[#0c7a32]",
  wbc: "bg-[#e1f4f1] text-[#0a8073]",
  plt: "bg-[#e3f3f7] text-[#15788f]",
};
export function Markers() {
  const [tab, setTab] = useState<MarkerTab>("rbc");
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const key = (i: number) => `${tab}-${i}`;
  return (
    <Section id="tested" tint line>
      <Wrap>
        <SectionHead eyebrow="What's measured" title="Every marker, explained">
          Select a cell line, then open any marker for what it measures and its typical reference range.
        </SectionHead>
        {/* the health areas at a glance, before the marker-level detail */}
        <Reveal className="mb-12 grid grid-cols-4 gap-5 max-[1100px]:grid-cols-2 max-[600px]:grid-cols-1 max-[600px]:mb-9">
          {(
            [
              ["Blood Sugar", "bg-[#e6f6ec] text-[#0c7a32]", "Measures your current blood glucose level to help evaluate metabolic health and identify potential concerns that may require follow-up."],
              ["Kidney Health", "bg-[#e1f4f1] text-[#0a8073]", "Evaluates how well your kidneys filter waste and maintain healthy fluid balance."],
              ["Electrolytes", "bg-[#e3f3f7] text-[#15788f]", "Measures key minerals that help regulate hydration, nerve signaling, muscle function, and acid-base balance."],
              ["Calcium", "bg-[#fdf2e3] text-[#a05e12]", "Evaluates calcium levels that support healthy bones, muscles, nerves, and heart function."],
            ] as const
          ).map(([area, chip, shows]) => (
            <div key={area} className="rounded-[18px] border border-hair-strong bg-white p-6">
              <span className={`inline-flex items-center rounded-lg px-[10px] py-1.5 font-12 font-bold tracking-[.05em] ${chip}`}>{area}</span>
              <p className="mt-3.5 font-14 leading-[1.55] text-ink-2">{shows}</p>
            </div>
          ))}
        </Reveal>
        <Reveal className="flex gap-7 mb-[18px] border-b border-hair-strong max-[600px]:gap-5">
          {TABS.map(([k, t, n]) => (
            <button key={k} onClick={() => setTab(k)} className={`relative pb-4 font-15 font-semibold flex items-center gap-2 tracking-[-.01em] transition-colors ${tab === k ? "text-ink" : "text-muted hover:text-ink"}`}>
              {t} <span className="font-12 text-muted-2 font-medium">{n}</span>
              <span className={`absolute left-0 right-0 -bottom-px h-0.5 bg-ink origin-left transition-transform duration-[250ms] ease-[cubic-bezier(.22,.7,.3,1)] ${tab === k ? "scale-x-100" : "scale-x-0"}`} />
            </button>
          ))}
        </Reveal>
        <Reveal key={tab}>
          {MARKERS[tab].map(([abbr, name, sub, body, range], i) => {
            const isOpen = !!open[key(i)];
            return (
              <div key={abbr} className="border-b border-hair-strong">
                <button onClick={() => setOpen((o) => ({ ...o, [key(i)]: !o[key(i)] }))} className="w-full flex items-center gap-5 py-6 px-1 text-left">
                  <span className={`shrink-0 min-w-[56px] inline-flex items-center justify-center font-bold font-12 tracking-[.05em] px-[10px] py-1.5 rounded-lg ${CHIP[tab]}`}>{abbr}</span>
                  <span className="font-semibold text-ink font-16 tracking-[-.01em]">
                    {name}
                    <small className="block font-normal text-muted font-14 mt-[3px] tracking-normal">{sub}</small>
                  </span>
                  <Chevron className={`ml-auto shrink-0 w-5 h-5 transition-transform duration-[250ms] ${isOpen ? "rotate-180 text-ink" : "text-muted-2"}`} />
                </button>
                <div className={`grid transition-[grid-template-rows] duration-[320ms] ease-[cubic-bezier(.22,.7,.3,1)] ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                  <div className="overflow-hidden">
                    <div className="pl-[74px] pr-[60px] pb-[26px] font-16 text-ink-2 max-w-[760px] max-[600px]:px-0">
                      {body}
                      <div className="mt-3.5 font-14 text-muted"><b className="text-ink font-semibold">Typical range</b> · {range}</div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </Reveal>
        {/* every test in the panel, as chips */}
        <Reveal className="mt-11 max-[600px]:mt-9">
          <p className="font-12 font-semibold tracking-[.08em] uppercase text-muted-2">Tests included</p>
          <div className="mt-3.5 flex flex-wrap gap-2">
            {CBC_TEST.markers.map((m) => (
              <span key={m} className="rounded-full border border-hair-strong bg-white px-3.5 py-1.5 font-13 font-medium text-ink-2">
                {m}
              </span>
            ))}
          </div>
        </Reveal>
      </Wrap>
    </Section>
  );
}

/* ---------- How it works (visual step cards: photos + in-app mockups) ---------- */
const StepChip = ({ n }: { n: number }) => (
  <span className="absolute left-5 top-5 z-[2] grid h-9 w-9 place-items-center rounded-[10px] bg-[#10201a]/30 font-15 font-semibold text-white backdrop-blur-md">
    {n}
  </span>
);
const PHONE_ROWS: readonly [string, string, string, string][] = [
  ["Hemoglobin", "14.6", "bg-optimal", "text-accentink"],
  ["White cells", "7.1", "bg-optimal", "text-accentink"],
  ["Hematocrit", "38.2", "bg-fine", "text-fine"],
  ["Platelets", "412", "bg-attention", "text-attention"],
];
const NEXT_STEPS: readonly [string, string, React.ReactNode][] = [
  ["Add iron-rich foods", "Lifts ferritin over 8-12 weeks", (<path key="leaf" d="M19 5C10.5 5.8 6 10.3 6 17c0 .5.3.8.8.8C13.5 17.8 18 13.3 19 5.8c0-.5-.4-.9-1-.8Z" strokeLinejoin="round" />)],
  ["Vitamin D, 2000 IU", "Supports morning energy", (<g key="sun"><circle cx="12" cy="12" r="3.5" /><path d="M12 4v2M12 18v2M4 12h2M18 12h2M6.3 6.3l1.4 1.4M16.3 16.3l1.4 1.4M17.7 6.3l-1.4 1.4M7.7 16.3l-1.4 1.4" strokeLinecap="round" /></g>)],
  ["Retest in 3 months", "Confirms the trend", (<g key="re"><path d="M4.5 12a7.5 7.5 0 1 1 2.2 5.3" strokeLinecap="round" /><path d="M4.5 17.5V12H10" strokeLinecap="round" strokeLinejoin="round" /></g>)],
];
export function HowItWorks() {
  // Pinned horizontal-scroll section: the runway is taller than the viewport, the
  // content sticks, and vertical scroll progress drives the track's translateX.
  // Under 900px the pin is disabled and the track becomes a native swipeable row.
  const runwayRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const runway = runwayRef.current;
    const track = trackRef.current;
    if (!runway || !track) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      if (window.innerWidth <= 900) {
        track.style.transform = "";
        return;
      }
      const rect = runway.getBoundingClientRect();
      const runwayLen = rect.height - window.innerHeight;
      const p = runwayLen > 0 ? Math.min(1, Math.max(0, -rect.top / runwayLen)) : 0;
      const dist = Math.max(0, track.scrollWidth - window.innerWidth);
      track.style.transform = `translate3d(${(-p * dist).toFixed(1)}px,0,0)`;
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, []);
  return (
    <section id="how" ref={runwayRef} className="relative h-[330vh] max-[900px]:h-auto max-[900px]:py-16">
      <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden max-[900px]:static max-[900px]:h-auto max-[900px]:overflow-visible">
        <Wrap className="w-full">
          <Reveal className="mb-12 text-center max-[600px]:mb-8">
            <h2 className="font-40">How it works</h2>
            <p className="mx-auto mt-4 max-w-[560px] font-18 text-muted tracking-[-.01em]">
              No appointment, no referral, no paperwork. Just choose, draw and review.
            </p>
          </Reveal>
        </Wrap>
        <div
          ref={trackRef}
          className="flex gap-8 pl-[calc(max(0px,(100vw-var(--page-max))/2)+var(--gutter))] pr-[calc(max(0px,(100vw-var(--page-max))/2)+var(--gutter))] will-change-transform max-[900px]:flex-col max-[900px]:gap-12 max-[900px]:px-6 max-[600px]:gap-10 max-[600px]:px-4">
          {/* 1 — order: photo with confirmation chip */}
          <Reveal className="w-[520px] shrink-0 max-[900px]:w-full">
            <div className="relative h-[clamp(320px,46vh,440px)] overflow-hidden rounded-2xl max-[600px]:h-[380px]">
              <StepChip n={1} />
              <img
                src="/character/mryoda-prevention.jpg"
                alt="Mr Yoda helping a member plan a preventive checkup"
                className="absolute inset-0 h-full w-full object-cover object-center"
              />
              <div className="absolute inset-x-5 top-[40%] rounded-xl bg-[#101c16]/55 p-4 text-white backdrop-blur-md">
                <div className="flex items-start gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white/12">
                    <Pin className="h-[18px] w-[18px]" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2 font-15 font-semibold leading-tight">
                      Home visit confirmed
                      <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-white text-[#0D382B]">
                        <Check className="h-3 w-3" />
                      </span>
                    </div>
                    <div className="mt-1 font-13 text-white/70">Friday, 11:00am · phlebotomist assigned</div>
                  </div>
                </div>
              </div>
            </div>
            <h3 className="mt-6 font-26 font-semibold tracking-[-.02em]">Order your test</h3>
            <p className="mt-2.5 font-16 leading-[1.55] text-muted">Book online in minutes. A licensed physician authorizes every order.</p>
          </Reveal>
          {/* 2 — sample collection: photo with collected chip */}
          <Reveal delay={65} className="w-[520px] shrink-0 max-[900px]:w-full">
            <div className="relative h-[clamp(320px,46vh,440px)] overflow-hidden rounded-2xl max-[600px]:h-[380px]">
              <StepChip n={2} />
              <img
                src="/character/mryoda-home-collection.jpg"
                alt="Mr Yoda arriving for a home sample collection"
                className="absolute inset-0 h-full w-full object-cover object-center"
              />
              <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgba(9,20,14,.08),rgba(9,20,14,.4))]" />
              <div className="absolute inset-x-5 bottom-5 rounded-xl bg-[#101c16]/55 p-4 text-white backdrop-blur-md">
                <div className="flex items-start gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white/12">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-[18px] w-[18px]" aria-hidden>
                      <path d="M12 3s6 6.7 6 10.7a6 6 0 0 1-12 0C6 9.7 12 3 12 3Z" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2 font-15 font-semibold leading-tight">
                      Sample collected
                      <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-white text-[#0D382B]">
                        <Check className="h-3 w-3" />
                      </span>
                    </div>
                    <div className="mt-1 font-13 text-white/70">One quick draw · sealed and tracked to the lab</div>
                  </div>
                </div>
              </div>
            </div>
            <h3 className="mt-6 font-26 font-semibold tracking-[-.02em]">Sample collection</h3>
            <p className="mt-2.5 font-16 leading-[1.55] text-muted">One quick draw, at home or at a partner lab near you.</p>
          </Reveal>
          {/* 3 — lab analysis: status panel on deep emerald */}
          <Reveal delay={130} className="w-[520px] shrink-0 max-[900px]:w-full">
            <div className="relative h-[clamp(320px,46vh,440px)] overflow-hidden rounded-2xl bg-[linear-gradient(160deg,#16412F_0%,#0A1F16_100%)] max-[600px]:h-[380px]">
              <StepChip n={3} />
              <div className="absolute inset-x-6 top-1/2 -translate-y-1/2 rounded-2xl border border-white/12 bg-white/[.07] p-5 text-white backdrop-blur-md">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-13 font-semibold text-white/75">Lab status</span>
                  <span className="rounded-full bg-brand-bright/15 px-2.5 py-1 font-12 font-semibold text-brand-bright">NABL-accredited</span>
                </div>
                <ul className="mt-4 grid gap-3.5">
                  {(
                    [
                      ["Sample received", "barcode verified at intake", true],
                      ["Analysis in progress", "automated counts, human review", true],
                      ["Quality check", "flags anything out of range", false],
                    ] as const
                  ).map(([t, sub, done]) => (
                    <li key={t} className="flex items-start gap-3">
                      <span className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full ${done ? "bg-brand text-white" : "bg-white/12 text-white/60"}`}>
                        {done ? <Check className="h-3 w-3" /> : <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-current" />}
                      </span>
                      <span className="min-w-0">
                        <span className="block font-14 font-semibold leading-tight">{t}</span>
                        <span className="mt-0.5 block font-12 text-white/65">{sub}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <h3 className="mt-6 font-26 font-semibold tracking-[-.02em]">Laboratory analysis</h3>
            <p className="mt-2.5 font-16 leading-[1.55] text-muted">Your sample is processed at a NABL-accredited laboratory.</p>
          </Reveal>
          {/* 4 — secure digital report: app mockup on quiet gray */}
          <Reveal delay={195} className="w-[520px] shrink-0 max-[900px]:w-full">
            <div className="relative h-[clamp(320px,46vh,440px)] overflow-hidden rounded-2xl bg-[#EDEFED] max-[600px]:h-[380px]">
              <StepChip n={4} />
              <div className="absolute -bottom-8 left-1/2 top-10 w-[240px] -translate-x-1/2 rounded-[32px] bg-white p-2 shadow-[0_30px_60px_-30px_rgba(10,23,18,.35)]">
                <div className="h-full overflow-hidden rounded-[24px] border border-hair px-4 pt-3">
                  <div className="flex items-center justify-between font-12 font-semibold text-ink">
                    <span>9:41</span>
                    <span className="flex gap-1" aria-hidden>
                      <span className="h-1.5 w-1.5 rounded-full bg-ink/80" />
                      <span className="h-1.5 w-1.5 rounded-full bg-ink/50" />
                      <span className="h-1.5 w-1.5 rounded-full bg-ink/25" />
                    </span>
                  </div>
                  <div className="mt-4 font-16 font-semibold">Your results</div>
                  <div className="mt-0.5 font-12 text-muted">Complete Blood Count · 15 markers</div>
                  <ul className="mt-2.5">
                    {PHONE_ROWS.map(([name, val, dot, tone]) => (
                      <li key={name} className="flex items-center justify-between border-t border-hair py-2.5 first:border-t-0">
                        <span className="inline-flex items-center gap-2 font-13 text-ink-2">
                          <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${dot}`} />
                          {name}
                        </span>
                        <span className={`font-13 font-semibold tabular-nums ${tone}`}>{val}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="flex gap-7 border-t border-hair pt-3.5">
                    <div>
                      <div className="font-22 font-semibold tracking-[-.02em] tabular-nums">15+</div>
                      <div className="font-12 text-muted">markers</div>
                    </div>
                    <div>
                      <div className="font-22 font-semibold tracking-[-.02em]">~1 day</div>
                      <div className="font-12 text-muted">to results</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <h3 className="mt-6 font-26 font-semibold tracking-[-.02em]">Secure digital report</h3>
            <p className="mt-2.5 font-16 leading-[1.55] text-muted">Every marker explained in plain language, with routine reports in your account in about 6 hours.</p>
          </Reveal>
          {/* 5 — review results: photo with next-steps overlay */}
          <Reveal delay={260} className="w-[520px] shrink-0 max-[900px]:w-full">
            <div className="relative h-[clamp(320px,46vh,440px)] overflow-hidden rounded-2xl max-[600px]:h-[380px]">
              <StepChip n={5} />
              <img src="/kiwi-bg.jpg" alt="Fresh kiwi, up close" className="absolute inset-0 h-full w-full object-cover" />
              <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgba(9,20,14,.12),rgba(9,20,14,.42))]" />
              <div className="absolute inset-x-5 top-1/2 -translate-y-1/2 rounded-xl bg-[#101c16]/60 p-4 text-white backdrop-blur-md">
                <div className="font-13 font-semibold text-white/75">Your next steps</div>
                <ul className="mt-3 grid gap-3.5">
                  {NEXT_STEPS.map(([t, sub, icon]) => (
                    <li key={t} className="flex items-start gap-3">
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white/12">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-4 w-4">{icon}</svg>
                      </span>
                      <span className="min-w-0">
                        <span className="block font-14 font-semibold leading-tight">{t}</span>
                        <span className="mt-0.5 block font-12 text-white/65">{sub}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <h3 className="mt-6 font-26 font-semibold tracking-[-.02em]">Review results &amp; next steps</h3>
            <p className="mt-2.5 font-16 leading-[1.55] text-muted">Physician reviewed, with next steps you can share with your doctor.</p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ---------- Frequently bought ---------- */
export function FrequentlyBought() {
  const { country } = useRegion();
  return (
    <Section tint line>
      <Wrap>
        <SectionHead eyebrow="Pairs well with" title="Frequently bought together">
          Customers who order a CBC often add these foundational panels for a fuller picture.
        </SectionHead>
        <div className="grid grid-cols-4 gap-6 max-[900px]:grid-cols-2 max-[600px]:flex max-[600px]:gap-[14px] max-[600px]:overflow-x-auto max-[600px]:snap-x max-[600px]:pb-2 no-scrollbar">
          {PRODUCTS.map(([img, alt, title, body, priceUS, priceIN], i) => (
            <Reveal key={title} delay={i * 65} className="group flex flex-col overflow-hidden border border-hair-strong rounded-[18px] bg-white transition-[border-color,transform] duration-200 ease-[cubic-bezier(.22,.7,.3,1)] hover:border-[#d6d9d1] hover:-translate-y-[3px] max-[600px]:flex-[0_0_45%] max-[600px]:snap-start">
              <div className="h-[150px] bg-card-2 border-b border-hair-strong overflow-hidden">
                <img src={`/${img}`} width="640" height="420" alt={alt} loading="lazy" className="w-full h-full object-cover block transition-transform duration-[400ms] ease-[cubic-bezier(.22,.7,.3,1)] group-hover:scale-[1.04]" />
              </div>
              <div className="p-[22px] flex flex-col flex-1">
                <h4 className="font-16 font-semibold">{title}</h4>
                <p className="font-14 text-muted mt-2 flex-1">{body}</p>
                <div className="flex items-center justify-between mt-[18px]">
                  <span className="font-semibold text-ink font-16 tracking-[-.02em] tabular-nums">{country === "India" ? priceIN : priceUS}</span>
                  <span className="inline-flex items-center gap-1.5 font-semibold text-accentink font-15">Add</span>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </Wrap>
    </Section>
  );
}

/* ---------- Capture (kiwi) ---------- */
export function Capture() {
  return (
    <section className="relative overflow-hidden bg-[#0a1f17] py-[118px] max-[900px]:py-[84px] max-[600px]:py-16">
      <div className="absolute inset-0 bg-[url(/dnafooter.webp)] bg-cover bg-center blur-[7px] scale-[1.08]" />
      <div className="absolute inset-0 bg-[rgba(8,28,20,.8)]" />
      <Wrap className="relative z-[1]">
        <Reveal className="text-center max-w-[560px] mx-auto">
          <Label className="!text-[#4fd36a]">Members get more</Label>
          <h2 className="t-h2 mt-4 !text-white">Get 10% off your first test</h2>
          <p className="t-body mt-4 text-white/90">Member pricing, new panel launches, and practical guides to reading your own bloodwork.</p>
          <form onSubmit={(e) => e.preventDefault()}>
            <div className="flex gap-2.5 mt-7">
              <input type="email" required placeholder="you@email.com" aria-label="Email address" className="flex-1 border border-hair-strong px-5 py-3.5 font-15 rounded-full text-ink outline-none bg-white transition-colors focus:border-brand" />
              <Button type="submit">Get my code</Button>
            </div>
            <small className="block t-caption font-normal text-white/75 mt-4">By subscribing you agree to our Terms &amp; Privacy Policy. Unsubscribe anytime.</small>
          </form>
        </Reveal>
      </Wrap>
    </section>
  );
}

/* ---------- Footer ---------- */
const chip = (c: string) => `/shop-tests?chip=${encodeURIComponent(c)}`;
const FOOT: readonly [string, readonly { label: string; href: string }[]][] = [
  [
    "Health Tests",
    [
      { label: "All Tests", href: "/shop-tests" },
      { label: "Full Body Checkup", href: chip("Full Body Checkup") },
      { label: "Fever", href: chip("Fever") },
      { label: "Diabetes", href: chip("Diabetes") },
      { label: "Thyroid", href: chip("Thyroid") },
      { label: "Heart", href: chip("Heart") },
      { label: "Women's Health", href: chip("Women's Health") },
      { label: "Senior Citizen", href: chip("Senior Citizen") },
    ],
  ],
  [
    "Products",
    [
      { label: "DNA Decoder", href: "/dna-decoder" },
      { label: "DNA Panels", href: "/dna-tests" },
      { label: "MedMatch", href: "/medmatch" },
      { label: "MedMatch Tests", href: "/medmatch-tests" },
      { label: "Yodaara", href: "/yodaara" },
      { label: "Consult a doctor", href: "/find-doctors" },
      { label: "Medicines", href: "/epharmacy" },
    ],
  ],
  [
    "Platform",
    [
      { label: "My Health", href: "/myhealth" },
      { label: "How It Works", href: "/how-it-works" },
      { label: "Upload Prescription", href: "/upload-prescription" },
      { label: "Track an Order", href: "/track-order" },
    ],
  ],
  [
    "Company",
    [
      { label: "About Us", href: "/about" },
      { label: "Contact Us", href: "/about#contact" },
      { label: "Customer Queries", href: "/customer-queries" },
      { label: "Diagnostics Centres", href: "/centres" },
      { label: "Tests in Hyderabad", href: "/locations/hyderabad" },
      { label: "Blog", href: "/blog" },
      { label: "FAQs", href: "/faqs" },
    ],
  ],
  [
    "Legal",
    [
      { label: "Privacy Policy", href: "/legal/privacy-policy" },
      { label: "Terms and Conditions", href: "/legal/terms-and-conditions" },
      { label: "Refund Policy", href: "/legal/refund-policy" },
      { label: "Cancellation Policy", href: "/legal/cancellation-policy" },
      { label: "Cookie Policy", href: "/legal/cookie-policy" },
    ],
  ],
];
/* the brand's social profiles, the same five in both regions (the URLs mryoda.com links, 2026-09-17).
   The marks are Streamline Logos Solid glyphs synced by scripts/streamline-icons.mjs (footer-social set)
   into src/lib/generated/footer-social-icons.json; a network the sync has not covered shows its initial. */
const SOCIAL = [
  { name: "Instagram", href: "https://www.instagram.com/mryodaofficial/" },
  { name: "Facebook", href: "https://www.facebook.com/MrYodaOfficial" },
  { name: "X", href: "https://x.com/mryoda_official" },
  { name: "YouTube", href: "https://www.youtube.com/@mryoda_official" },
  { name: "Threads", href: "https://www.threads.com/@mryodaofficial" },
] as const;
type SocialGlyphData = { viewBox: string; body: string };
const SOCIAL_GLYPHS: Record<string, SocialGlyphData | undefined> = socialIcons;
function SocialGlyph({ name }: { name: string }) {
  const g = SOCIAL_GLYPHS[name];
  if (!g) return <span aria-hidden className="font-13 font-semibold leading-none">{name[0]}</span>;
  return <svg viewBox={g.viewBox} className="h-4 w-4" fill="currentColor" aria-hidden dangerouslySetInnerHTML={{ __html: g.body }} />;
}
function FooterSocial() {
  return (
    <ul aria-label="Mr Yoda Health on social media" className="mt-8 flex flex-wrap items-center gap-2.5">
      {SOCIAL.map((s) => (
        <li key={s.name}>
          <a
            href={s.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${s.name} (opens in a new tab)`}
            title={s.name}
            className="grid h-10 w-10 place-items-center rounded-full border border-black/[.08] bg-black/[.03] text-muted transition-colors hover:border-black/[.18] hover:bg-white hover:text-ink"
          >
            <SocialGlyph name={s.name} />
          </a>
        </li>
      ))}
    </ul>
  );
}
/* ---------- accreditation strip, the very bottom of the footer card ----------
   (user, 2026-09-17: "add lab accreditation logos in footer, take those info from live mryoda.com and
   testgo.com"; then "place real svgs or icons"). The names come from the live sites: mryoda.com
   declares the India lab NABL-accredited and its testing under ICMR guidelines; testgo.com describes
   the US lab as CLIA-certified, COLA-accredited and HIPAA-compliant. India shows the bodies' real
   marks (public/accreditations/: ICMR's official SVG, NABL's seal traced from its official bitmap),
   painted in the footer's ink through a CSS mask so they sit as quietly as the grey logos on
   mryoda.com. CLIA, COLA and HIPAA publish no mark of their own, so those keep a drawn emblem with
   the name beside it. The strip shows the region's own accreditations, no heading. */
type Accreditation = {
  name: string;
  caption: string;
  regions: readonly string[];
  /* a real mark: its file and box (the file's own aspect ratio) */
  art?: { src: string; box: string };
  emblem?: "rosette" | "hex" | "shield";
};
const ACCREDITATIONS: readonly Accreditation[] = [
  { name: "NABL", caption: "Accredited laboratory", regions: ["India"], art: { src: "/accreditations/nabl.svg", box: "h-[56px] w-[40px]" } },
  { name: "ICMR", caption: "Testing under ICMR guidelines", regions: ["India"], art: { src: "/accreditations/icmr.svg", box: "h-[44px] w-[100px]" } },
  { name: "CLIA", caption: "Certified laboratory", regions: ["USA"], emblem: "rosette" },
  { name: "COLA", caption: "Laboratory accreditation", regions: ["USA"], emblem: "hex" },
  { name: "HIPAA", caption: "Compliant data handling", regions: ["USA"], emblem: "shield" },
];
function AccreditationEmblem({ kind }: { kind: NonNullable<Accreditation["emblem"]> }) {
  const common = { viewBox: "0 0 48 48", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, className: "h-10 w-10 shrink-0", "aria-hidden": true };
  switch (kind) {
    case "rosette": // a scalloped certificate seal with a check
      return (
        <svg {...common}>
          <polygon points="24.0,7.5 27.8,9.9 32.2,9.7 34.3,13.7 38.3,15.8 38.1,20.2 40.5,24.0 38.1,27.8 38.3,32.2 34.3,34.3 32.2,38.3 27.8,38.1 24.0,40.5 20.2,38.1 15.8,38.3 13.7,34.3 9.7,32.2 9.9,27.8 7.5,24.0 9.9,20.2 9.7,15.7 13.7,13.7 15.7,9.7 20.2,9.9" />
          <circle cx="24" cy="24" r="10.5" strokeDasharray="1.4 2.3" />
          <path d="m18.6 24.4 3.8 3.8 7.2-8" strokeWidth="1.9" />
        </svg>
      );
    case "hex": // a hexagonal badge with a star
      return (
        <svg {...common}>
          <polygon points="24.0,7.5 38.3,15.8 38.3,32.2 24.0,40.5 9.7,32.2 9.7,15.7" />
          <polygon points="24.0,16.9 25.9,21.8 31.2,22.2 27.1,25.5 28.5,30.6 24.0,27.8 19.5,30.6 20.9,25.5 16.8,22.2 22.1,21.8" fill="currentColor" stroke="none" />
        </svg>
      );
    case "shield": // a shield with a padlock
      return (
        <svg {...common}>
          <path d="M24 6.5 38 11.3v10.4c0 9.2-5.9 15.7-14 19.3-8.1-3.6-14-10.1-14-19.3V11.3Z" />
          <rect x="18.6" y="22.4" width="10.8" height="8.6" rx="1.7" />
          <path d="M20.7 22.4v-2.6a3.3 3.3 0 0 1 6.6 0v2.6" />
        </svg>
      );
  }
}
function FooterAccreditations({ country }: { country: string }) {
  const list = ACCREDITATIONS.filter((a) => a.regions.includes(country));
  if (!list.length) return null;
  return (
    <ul aria-label="Accreditations" className="flex flex-wrap items-center gap-x-12 gap-y-5 border-t border-black/[.07] px-[var(--card-pad-xl)] py-6 text-muted max-[600px]:gap-x-8">
      {list.map((a) =>
        a.art ? (
          <li key={a.name}>
            {/* the mark as a mask over the current ink, so any real logo takes the footer's grey */}
            <span
              role="img"
              aria-label={`${a.name}: ${a.caption}`}
              title={`${a.name} · ${a.caption}`}
              className={`block bg-current ${a.art.box}`}
              style={{
                WebkitMaskImage: `url(${a.art.src})`,
                maskImage: `url(${a.art.src})`,
                WebkitMaskSize: "contain",
                maskSize: "contain",
                WebkitMaskRepeat: "no-repeat",
                maskRepeat: "no-repeat",
                WebkitMaskPosition: "center",
                maskPosition: "center",
              }}
            />
          </li>
        ) : (
          <li key={a.name} className="flex items-center gap-3">
            <AccreditationEmblem kind={a.emblem!} />
            <div className="leading-tight">
              <p className="t-label font-semibold">{a.name}</p>
              <p className="mt-0.5 t-caption">{a.caption}</p>
            </div>
          </li>
        ),
      )}
    </ul>
  );
}
/* the bottom bar's India / US switch, the same region state the header drives */
function FooterCountryToggle() {
  const { country, setCountry } = useRegion();
  return (
    <div role="group" aria-label="Choose your country" className="flex items-center gap-0.5 rounded-full border border-black/[.08] bg-black/[.04] p-0.5">
      {([["India", "🇮🇳"], ["USA", "🇺🇸"]] as const).map(([c, flag]) => {
        const on = c === country;
        return (
          <button
            key={c}
            type="button"
            onClick={() => setCountry(c)}
            aria-pressed={on}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-semibold leading-none transition-colors ${
              on ? "bg-white text-ink shadow-sm" : "text-ink-2 hover:text-ink"
            }`}
          >
            <span aria-hidden>{flag}</span>
            {c}
          </button>
        );
      })}
    </div>
  );
}
const FOOT_BG = "/footer-grass.jpg";

export function Footer() {
  const path = usePathname() || "/";
  const { country } = useRegion();
  // the USA has its own Contact Us page; India's contact block still lives on the About page
  const hrefFor = (href: string) => (href === "/about#contact" && country === "USA" ? "/contact" : href);
  // auth pages (/login, /signup) are full-bleed with no site chrome
  if (path.startsWith("/login") || path.startsWith("/signup")) return null;
  return (
    <footer className="relative overflow-hidden bg-[var(--footer-canvas)] py-[var(--footer-gap)]">
      {/* the prairie behind the card: drawn wider than the viewport so the grass fills the footer's full width, its horizon meeting the short fade at the top */}
      <img src={FOOT_BG} alt="" loading="lazy" className="absolute bottom-0 left-1/2 h-full w-[130%] min-w-full -translate-x-1/2 object-cover object-bottom" />
      {/* a long, held fade from the page ground into the grass, so the join never reads as an edge */}
      <div aria-hidden className="absolute inset-x-0 top-0 h-[220px] bg-[linear-gradient(180deg,var(--footer-canvas)_0%,var(--footer-canvas)_18%,transparent_100%)] max-[600px]:h-[150px]" />
      <Wrap className="relative">
        <div className="overflow-hidden rounded-[28px] border border-black/[.05] bg-[#FBF9F4] shadow-[0_40px_90px_-40px_rgba(10,23,18,.45)] max-[600px]:rounded-[22px]">
          <div className="grid grid-cols-[minmax(0,1.15fr)_minmax(0,3fr)] gap-14 p-[var(--card-pad-xl)] max-[1000px]:grid-cols-1 max-[1000px]:gap-10">
            <div>
              {/* a full-page link on purpose, so the route loader shows like everywhere else */}
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
              <a href="/" className="inline-flex items-center" aria-label="Mr Yoda Health home">
                <Logo className="block h-[40px] w-auto" />
              </a>
              <p className="mt-6 max-w-[340px] t-body">
                Lab testing on your terms: physician-backed, transparently priced, and built to be understood.
              </p>
              {/* social profiles, both regions */}
              <FooterSocial />
            </div>
            <nav aria-label="Footer" className="grid grid-cols-[repeat(5,auto)] justify-between gap-x-10 gap-y-10 max-[1400px]:grid-cols-[repeat(3,auto)] max-[600px]:grid-cols-2 max-[600px]:gap-x-5">
              {FOOT.map(([h, links]) => (
                <div key={h}>
                  <h5 className="mb-5 font-15 font-semibold text-ink">{country === "USA" && h === "Health Tests" ? "Membership" : h}</h5>
                  <ul className="space-y-0.5">
                    {(country === "USA" && h === "Health Tests" ? [{ label: "Biomarker membership", href: "/membership" }, { label: "What we test", href: "/what-we-test" }, { label: "Join membership", href: "/membership/checkout?plan=premium" }] : links.filter((l) => !hiddenInRegion(l.href, country))).map((l) => (
                      <li key={l.label}>
                        <a href={hrefFor(l.href)} className="block whitespace-nowrap py-1 t-secondary transition-colors hover:text-ink max-[600px]:whitespace-normal">
                          {l.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
          </div>
          {/* bottom bar: copyright · region switch · store badges */}
          <div className="flex flex-wrap items-center justify-between gap-5 border-t border-black/[.07] px-[var(--card-pad-xl)] py-6">
            <p className="t-caption">© 2026 Mr Yoda Health. All rights reserved.</p>
            <FooterCountryToggle />
            <div className="flex items-center gap-4">
              {/* the App Store QR the client supplied (public/appstore-qr.svg, 2026-09-17), on a white
                  tile so it scans against the card's cream */}
              <img
                src="/appstore-qr.svg"
                alt="QR code: download the Mr Yoda app from the App Store"
                width={84}
                height={84}
                className="h-[84px] w-[84px] rounded-[10px] bg-white p-1.5 ring-1 ring-black/[.08]"
              />
              <AppBadges small />
            </div>
          </div>
          {/* accreditations: the very bottom of the card, the region's own */}
          <FooterAccreditations country={country} />
        </div>
      </Wrap>
    </footer>
  );
}
