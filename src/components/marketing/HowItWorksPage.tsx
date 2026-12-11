"use client";

import Reveal from "./Reveal";
import { Wrap, Section, Label } from "./Shared";
import { ArrowRight, Check } from "./ui";
import { useRegion } from "@/context/region.context";

/* ============================================================
   How It Works (/how-it-works): the full journey from booking
   to results in three numbered steps, plus two practical
   support sections and a closing CTA into the test catalog.
   ============================================================ */

const STEPS: readonly {
  h: string;
  body: string;
  img: string;
  alt: string;
  pos: string;
  chip: string;
}[] = [
  {
    h: "Pick your test in under a minute.",
    body: "Search by name, condition, or symptom. Browse by health area: foundational health, hormones, heart, vitamins, energy, or immunity. Not sure where to start? The health assistant helps narrow it down. Every test shows the price, what it measures, and how long results take before you add it to your cart.",
    img: "/character/mryoda-prevention.jpg",
    alt: "Mr Yoda guiding a preventive health checkup",
    pos: "object-center",
    chip: "Price and turnaround shown up front",
  },
  {
    h: "A phlebotomist at your door. Or walk in near you.",
    body: "After checkout, pick your collection method. Home draw: a certified phlebotomist comes to your address at the time you choose. Morning, evening, weekend. Walk-in: visit one of our collection hubs during operating hours. The draw takes 5-10 minutes. Your phlebotomist handles everything from there.",
    img: "/character/mryoda-home-collection.jpg",
    alt: "Mr Yoda arriving at an Indian home with a sample collection kit",
    pos: "object-center",
    chip: "The draw takes 5-10 minutes",
  },
  {
    h: "Your results, explained. Not just reported.",
    body: "Results land in your account within 24-48 hours for most panels. Every biomarker comes with a plain-language explanation: what the number means, whether it is in range, and what to consider if it is not. A licensed physician reviews every report before it reaches you. Share with your doctor in one tap, download a PDF, or ask the AI health assistant follow-up questions.",
    img: "/character/mryoda-report-guidance.jpg",
    alt: "Mr Yoda explaining a clear personal health report",
    pos: "object-center",
    chip: "Results in 24-48 hours",
  },
];

/* USA (call of 6 Nov 2026, Charan): one membership, no single tests. Join, visit 1 and results in 24-48 hours,
   visit 2 three to six months later with the full panel again, then retest what still needs a look */
const STEPS_US: typeof STEPS = [
  {
    h: "Join the membership.",
    body: "One membership covers 150+ biomarkers across 17 categories, tested at two visits a year. Join for yourself or a family member, anywhere we collect. Open any test to see what it measures and why it matters.",
    img: "/how-step-1.jpg",
    alt: "A member joining Mr Yoda on her phone",
    pos: "object-[60%_center]",
    chip: "150+ biomarkers · 2 visits a year",
  },
  {
    h: "A phlebotomist at your door. Or visit our lab.",
    body: "Pick a day and a 2-hour arrival window. A certified phlebotomist comes to the address you choose, or visit one of our two Dallas-area labs. The draw takes 5-10 minutes, and every sample is processed in our own lab.",
    img: "/how-step-2.jpg",
    alt: "A phlebotomist visiting a member at home",
    pos: "object-[50%_40%]",
    chip: "2-hour arrival windows",
  },
  {
    h: "Results in 24-48 hours. Then see what changed.",
    body: "Results land in MyHealth 24-48 hours after your sample reaches our lab, grouped by body system and explained in plain language. Three to six months later, visit 2 runs the full panel again so you can see what improved. Retest anything that still needs a closer look.",
    img: "/how-step-3.jpg",
    alt: "A member reading her results in MyHealth",
    pos: "object-[55%_35%]",
    chip: "Results in 24-48 hours",
  },
];
const COLLECTION_TIPS: readonly string[] = [
  "Fast 8-12 hours if required (your confirmation email will specify)",
  "Stay hydrated, water is fine during a fast",
  "Wear short sleeves or sleeves that roll up easily",
  "Your phlebotomist verifies identity, explains the draw, and labels samples in front of you",
  "The draw takes 5-10 minutes, most people feel a brief pinch",
  "Samples travel to the lab the same day in temperature-controlled packaging",
];

const AFTER_RESULTS: readonly string[] = [
  "Every marker flagged as in range, low, or high with a plain-language explanation",
  "Trends appear after your second test showing how numbers move over time",
  "The AI health assistant answers follow-up questions",
  "Share a secure link or PDF with your doctor",
  "Retest reminders suggested from your results and risk factors",
];

/* ---------- Hero: quiet light opener with a three-step index ---------- */
function Hero() {
  const usa = useRegion().country === "USA";
  const index: readonly [string, string][] = [
    ["#step-1", usa ? "Join" : "Choose a test"],
    ["#step-2", "Give a sample"],
    ["#step-3", usa ? "Results and visit 2" : "Read your results"],
  ];
  return (
    <section className="pb-[96px] pt-[104px] max-[900px]:pb-[72px] max-[900px]:pt-[76px] max-[600px]:pb-14 max-[600px]:pt-14">
      <Wrap>
        <Reveal className="max-w-[820px]">
          {!usa && <Label>How it works</Label>}
          <h1 className={`${usa ? "" : "mt-[18px]"} t-h1 font-64 max-[600px]:font-40`}>
            {usa ? <>How membership works.</> : <>Answers, not data. <span className="text-accentink">Here is how.</span></>}
          </h1>
          <p className="mt-6 max-w-[620px] t-lead">
            {usa
              ? "One membership, two visits a year, results in 24-48 hours. No referral and no doctor\u2019s appointment first."
              : <>From booking to results in three steps. No referral. No appointment at a doctor&apos;s office first. No decoding your results with a search engine.</>}
          </p>
          <div className="mt-10 flex flex-wrap gap-3 max-[600px]:mt-8">
            {index.map(([href, t], i) => (
              <a
                key={href}
                href={href}
                className="group inline-flex items-center gap-2.5 rounded-full border border-hair-strong bg-white px-5 py-2.5 t-label transition-colors hover:border-brand/55 hover:bg-[#ecf7ee]"
              >
                <span className="t-chip tabular-nums text-accentink">0{i + 1}</span>
                {t}
              </a>
            ))}
          </div>
        </Reveal>
      </Wrap>
    </section>
  );
}

/* ---------- The three steps: big numbers, alternating photo rows ---------- */
function Steps() {
  const steps = useRegion().country === "USA" ? STEPS_US : STEPS;
  return (
    <Section line>
      <Wrap>
        <div className="space-y-[120px] max-[900px]:space-y-20 max-[600px]:space-y-14">
          {steps.map((s, i) => {
            const flip = i % 2 === 1;
            return (
              <div
                key={s.h}
                id={`step-${i + 1}`}
                className="grid scroll-mt-28 grid-cols-2 items-center gap-x-20 gap-y-9 max-[1100px]:gap-x-12 max-[900px]:grid-cols-1"
              >
                <Reveal>
                  <span
                    aria-hidden
                    className="block select-none font-96 font-bold leading-[.9] tracking-[-.04em] text-emerald/10"
                  >
                    0{i + 1}
                  </span>
                  <h2 className="mt-5 max-w-[560px] t-h2">{s.h}</h2>
                  <p className="mt-5 max-w-[560px] t-body">{s.body}</p>
                </Reveal>
                <Reveal delay={90} className={flip ? "min-[901px]:order-first" : ""}>
                  <div className="relative overflow-hidden rounded-[28px] shadow-[0_30px_70px_-45px_rgba(13,56,43,.5)]">
                    <img src={s.img} alt={s.alt} loading="lazy" className={`h-[440px] w-full object-cover max-[600px]:h-[320px] ${s.pos}`} />
                    <div
                      aria-hidden
                      className="absolute inset-0 bg-[linear-gradient(180deg,transparent_55%,rgba(10,24,18,.55)_100%)]"
                    />
                    <span className="absolute bottom-5 left-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#0a1812]/45 px-4 py-2 t-chip text-white backdrop-blur-md">
                      <Check className="h-[14px] w-[14px] text-brand-bright" />
                      {s.chip}
                    </span>
                  </div>
                </Reveal>
              </div>
            );
          })}
        </div>
      </Wrap>
    </Section>
  );
}

/* ---------- Support: collection day tips + what happens after results ---------- */
function Support() {
  const usa = useRegion().country === "USA";
  return (
    <Section tint line>
      <Wrap>
        <div className="grid grid-cols-2 gap-6 max-[900px]:grid-cols-1">
          <Reveal>
            <div className="h-full rounded-[28px] border border-hair-strong bg-white p-10 max-[600px]:p-6">
              {!usa && <Label>The draw</Label>}
              <h2 className={`${usa ? "" : "mt-4"} t-h3`}>Collection day tips</h2>
              <ul className="mt-8 space-y-[18px]">
                {COLLECTION_TIPS.map((t) => (
                  <li key={t} className="flex items-start gap-3.5">
                    <span className="mt-px grid h-6 w-6 shrink-0 place-items-center rounded-full bg-emerald/[.07] text-accentink">
                      <Check className="h-[13px] w-[13px]" />
                    </span>
                    <span className="t-secondary">{t}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
          <Reveal delay={90}>
            <div className="h-full rounded-[28px] bg-[linear-gradient(160deg,#123527_0%,#0A1F16_100%)] p-10 text-white shadow-[0_30px_70px_-45px_rgba(13,56,43,.5)] max-[600px]:p-6">
              {!usa && (
                <span className="block t-eyebrow text-brand-bright">
                  The report
                </span>
              )}
              <h2 className={`${usa ? "" : "mt-4"} t-h3 text-white`}>After results arrive</h2>
              <ul className="mt-8 space-y-[18px]">
                {AFTER_RESULTS.map((t) => (
                  <li key={t} className="flex items-start gap-3.5">
                    <span className="mt-px grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white/10 text-brand-bright">
                      <Check className="h-[13px] w-[13px]" />
                    </span>
                    <span className="t-secondary text-white/90">{t}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </Wrap>
    </Section>
  );
}

/* ---------- Close: one headline, one button, into the catalog ---------- */
function Close() {
  const usa = useRegion().country === "USA";
  return (
    <section className="bg-[linear-gradient(160deg,#123527_0%,#0A1F16_100%)] py-[118px] max-[900px]:py-[84px] max-[600px]:py-16">
      <Wrap>
        <Reveal className="mx-auto max-w-[640px] text-center">
          <h2 className="t-h2 text-white">
            {usa ? "Two visits a year between you and answers." : "Three steps between you and answers."}
          </h2>
          <p className="mt-5 t-lead text-white/85">
            {usa ? "No referral. No waiting room. Results in 24-48 hours, explained in plain language." : "No referral. No waiting room. Results explained in plain language within 24-48 hours for most panels."}
          </p>
          <a
            href={usa ? "/membership/checkout?plan=premium" : "/shop-tests"}
            className="btn-primary group mt-10 px-9 py-4 font-16 max-[600px]:mt-8"
          >
            {usa ? "Join membership" : "Book a Test"}
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </a>
        </Reveal>
      </Wrap>
    </section>
  );
}

export function HowItWorksPage() {
  return (
    <>
      <Hero />
      <Steps />
      <Support />
      <Close />
    </>
  );
}
