"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import gsap from "gsap";
import Reveal from "../Reveal";
import { CostGraphic, type CostKind } from "../medmatch-graphics";
import { HomeFaq } from "../HomeFaq";
import { MEDMATCH_FAQS_US, MEDMATCH_FAQS_ON_PAGE } from "@/lib/faq-data";
import { useCart } from "../CartProvider";
import { useRegion } from "@/context/region.context";
import { planFor } from "@/lib/membership";
import { MembershipPlanCard } from "../MembershipPlanCard";
import { Wrap, Section, SectionHead, Label } from "../Shared";
import { ArrowRight, Check, Chevron, Plus } from "../ui";
import { PGX_TESTS, medmatchPrice } from "@/lib/medmatch-data";

/* ============================================================
   MedMatch (/medmatch): pharmacogenomics product page.
   Fresh single-story layout:
   Hero (medication + DNA strand) · The problem (metabolism levels) · Who needs this · Pricing + CTA.
   One cheek swab shows how your genes respond to 260+ medications.
   ============================================================ */

/* MedMatch is sold as the Comprehensive PGx kit, so every price and CTA on this
   page reads from that single source: the number shown always matches the cart. */
const COMP_PGX = PGX_TESTS.find((t) => t.slug === "comprehensive-pgx")!;
const medPrice = (country: string) => {
  const { member, list } = medmatchPrice(COMP_PGX, country);
  return { price: member, was: list };
};

/* ---------- Hero: full-width banner over the medication photo ---------- */
function MedHero() {
  const { country } = useRegion();
  const { price } = medPrice(country);
  /* the hero speaks for the MedMatch panel (user, 2026-09-24): the kit once, or the plan with a year of membership */
  const plan = planFor(country, country === "USA" ? "medmatch-plus" : "medmatch");
  /* two-speed parallax: the photo eases down slowly while the copy drifts up */
  const secRef = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: secRef, offset: ["start start", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const copyY = useTransform(scrollYProgress, [0, 1], [0, -70]);
  return (
    // full-bleed banner: the photo runs edge to edge, mirrored so the capsule sits on
    // the right, and the copy holds the light left side in dark warm ink.
    <section ref={secRef} id="med-hero" className="relative isolate -mt-[5rem] flex min-h-[100svh] flex-col overflow-hidden bg-[#F2ECE3] text-[#231a04] max-[600px]:-mt-[4.75rem]">
      {/* on small screens the photo becomes a bottom band under the copy */}
      <motion.img
        src="/medmatch-hero.jpg"
        fetchPriority="high"
        alt="A hand holding a single capsule up to the light"
        style={reduce ? undefined : { y: imgY }}
        className="absolute inset-0 -z-10 h-full w-full -scale-x-100 object-cover object-right max-[900px]:inset-y-auto max-[900px]:bottom-0 max-[900px]:h-[38%] max-[900px]:object-[35%_center] max-[900px]:[mask-image:linear-gradient(180deg,transparent_0,#000_30%)]"
      />
      {/* a light wash behind the copy keeps the dark ink crisp where the wall darkens */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(242,236,227,.7)_0%,rgba(242,236,227,.35)_38%,rgba(242,236,227,0)_60%)] max-[900px]:hidden" />

      {/* copy, left-anchored */}
      <Wrap className="flex w-full flex-1 flex-col justify-center pb-20 pt-[150px] max-[900px]:justify-start max-[900px]:pb-[36svh] max-[900px]:pt-[124px] max-[600px]:pt-[106px]">
        <motion.div style={reduce ? undefined : { y: copyY }}>
        <Reveal className="max-w-[620px]">
          <span className="t-eyebrow">MedMatch Panel</span>
          <h1 className="mt-5 t-h1 font-56 leading-[1.05] text-[#231a04] max-[600px]:font-40">
          The right medication for your body, not just your condition.
          </h1>
          <p className="mt-6 max-w-[540px] t-lead text-[#453510]">
          One cheek swab reads how your genes process 260+ medications, so every prescription starts from your biology, not the population average. With membership, you also get a 100+ biomarker blood panel and a year of My Health, where any new prescription can be checked against your results.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a href="#pricing" className="btn-primary active:translate-y-px">
              Choose the panel
            </a>
            {/* the site-wide TestDrawer catches this link and opens the panel's details in the side panel */}
            <a href={COMP_PGX.href} data-hero-details className="btn-secondary">
              View panel details
            </a>
          </div>
          <p className="mt-4 max-w-[560px] t-caption text-[#453510]/80">
          {plan.priceLabel} a year for the panel with membership
          </p>
        </Reveal>
        </motion.div>
      </Wrap>
    </section>
  );
}

/* ---------- The problem: the statement and its three costs (copy + photos) ---------- */
interface ProblemSlide {
  label: string;
  eyebrow: string;
  title: string;
  body: readonly string[];
  img: string;
  imgPos: string;
  shade: string; // deep tone sampled from the photo (kept for reuse)
}
const PROBLEM_SLIDES: readonly ProblemSlide[] = [
  {
    label: "The problem",
    eyebrow: "The problem",
    title: "Same prescription, different bodies.",
    body: [
      "Different bodies process drugs differently. The enzymes that clear a medication are built from your genes, so a dose that suits one person can underdeliver for another, or overwhelm them.",
      "Without that information, prescribing often begins as educated trial and error. And trial and error has a price.",
    ],
    img: "/theproblem.webp",
    imgPos: "object-[50%_30%]",
    shade: "#1F2322",
  },
  {
    label: "Time",
    eyebrow: "What it costs · 02",
    title: "Time",
    body: [
      "Weeks of guess and check while a medication that never suited your biology runs its course.",
      "Every switch restarts the clock: a new dose, a new wait, another review.",
    ],
    img: "/thetime.webp",
    imgPos: "object-[42%_45%]",
    shade: "#371D18",
  },
  {
    label: "Money",
    eyebrow: "What it costs · 03",
    title: "Money",
    body: [
      "Repeat consultations, switched prescriptions, and refills for something that was never going to work.",
      "The bill keeps growing while the answer stays one swab away.",
    ],
    img: "/themoney.webp",
    imgPos: "object-[center_30%]",
    shade: "#16233C",
  },
  {
    label: "Health",
    eyebrow: "What it costs · 04",
    title: "Health",
    body: [
      "Side effects you didn't need, and untreated symptoms while the search for the right drug drags on.",
      "This is the cost that matters most, and the one MedMatch was built to help remove.",
    ],
    img: "/thehealth.webp",
    imgPos: "object-[55%_32%]",
    shade: "#162536",
  },
];
/* ---------- The problem: the statement, then "What it costs" as three cards
   that fill the container width, fixed in place, each with a looping infographic. ---------- */
const COST_KIND: Record<string, CostKind> = { Time: "time", Money: "money", Health: "health" };
function MedProblem() {
  const [intro, ...costs] = PROBLEM_SLIDES;
  return (
    <Section id="problem">
      <Wrap>
        <Reveal>
          <div className="flex items-end justify-between gap-8 max-[900px]:flex-col max-[900px]:items-start">
            <div className="max-w-[720px]">
              <Label>{intro.eyebrow}</Label>
              <h2 className="mt-[18px] t-h2">{intro.title}</h2>
              <p className="mt-5 t-lead">{intro.body.join(" ")}</p>
            </div>
            <a href="#who" className="btn-secondary shrink-0">
              See how MedMatch fixes this <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </Reveal>
        <Reveal delay={80}>
          <Label className="mt-14 max-[600px]:mt-10">What it costs</Label>
        </Reveal>
        <div className="mt-6 grid grid-cols-3 gap-6 max-[900px]:grid-cols-1">
          {costs.map((c, i) => (
            <Reveal key={c.title} delay={i * 80} className="h-full">
              <article className="flex h-full flex-col rounded-[24px] bg-[#F3F6F3] p-2">
                <div className="aspect-[3/2] w-full overflow-hidden rounded-[18px] bg-white">
                  <CostGraphic kind={COST_KIND[c.title] ?? "health"} />
                </div>
                <div className="p-6 pt-5 max-[600px]:p-5 max-[600px]:pt-4">
                  <h3 className="t-title">{c.title}</h3>
                  <p className="mt-3 t-secondary">{c.body.join(" ")}</p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </Wrap>
    </Section>
  );
}

/* ---------- Who needs this: the four moments (copy) ---------- */
const WHO = [
  {
    t: "You take multiple medications",
    body: "Every added prescription raises the odds of an interaction or a dose that no longer fits. One report helps your care team align them all at once.",
    icon: <path d="M7 3h6a3 3 0 0 1 3 3v3M7 3v18m0-18H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h1m9-9h3a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-5a2 2 0 0 1-2-2v-3" strokeLinecap="round" strokeLinejoin="round" />,
  },
  {
    t: "You're starting a new prescription",
    body: "Begin from information about how your genes may respond, instead of the default. Understand which medications your body may struggle with.",
    icon: <path d="M9 3h6v4H9zM7 7h10v12a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V7Zm5 4v6m-3-3h6" strokeLinecap="round" strokeLinejoin="round" />,
  },
  {
    t: "You've had a bad reaction",
    body: "Side effects that outweighed the benefit, or a drug that simply did nothing. Your genes can often help explain why, and how to avoid a repeat.",
    icon: <path d="M12 4 3 19h18L12 4Zm0 6v4m0 3.5v.5" strokeLinecap="round" strokeLinejoin="round" />,
  },
  {
    t: "You're starting mental health medication",
    body: "Antidepressant trial and error is one of the most common frustrations in care. MedMatch can give your clinician a more informed starting point.",
    icon: <><path d="M12 3a7 7 0 0 1 7 7c0 2-.8 3.6-2 4.7-.4.4-.6.9-.6 1.5V17a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2v-.6c0-.6-.2-1.1-.7-1.6A6.9 6.9 0 0 1 5 10a7 7 0 0 1 7-7Z" strokeLinejoin="round" /><path d="M9.9 9.7a2.2 2.2 0 1 1 3.8 1.5c-.5.6-1.2 1-1.2 1.8v.3" strokeLinecap="round" /></>,
  },
] as const;
/* ---------- Who needs this: one full-height photo stage. The four moments
   reveal one at a time as the page scrolls past it (GSAP ScrollTrigger reads
   the wrapper's scroll progress and steps the active item), heading and body
   centred one under the other with the section label above each, and a
   segmented rule below; the photo zooms in slowly across the whole scroll.
   Reduced motion keeps the stepping but swaps instantly. ---------- */
const WHO_STEP_VH = 85; // scroll distance per moment, in viewport heights
function MedWho() {
  const wrapRef = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    let ctx: gsap.Context | undefined;
    let cancelled = false;
    (async () => {
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      ctx = gsap.context(() => {
        const items = gsap.utils.toArray<HTMLElement>("[data-who-item]", wrap);
        const segs = gsap.utils.toArray<HTMLElement>("[data-who-seg]", wrap);
        const photo = wrap.querySelector<HTMLElement>("[data-who-photo]");
        const n = items.length;
        gsap.set(items, { opacity: 0, y: 24 });
        gsap.set(items[0], { opacity: 1, y: 0 });
        let current = 0;
        const show = (next: number) => {
          if (next === current) return;
          const k = reduce ? 0 : 1;
          const leaving = items[current];
          /* start clean: whatever was mid-flight stops, everything but the pair is hidden */
          gsap.killTweensOf(items);
          items.forEach((el, i) => {
            if (i !== next && i !== current) gsap.set(el, { opacity: 0, y: 24 });
          });
          gsap.to(leaving, { opacity: 0, y: -24, duration: 0.4 * k, ease: "power2.in" });
          gsap.fromTo(items[next], { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.75 * k, ease: "power3.out", delay: 0.2 * k });
          current = next;
        };
        ScrollTrigger.create({
          trigger: wrap,
          start: "top top",
          end: "bottom bottom",
          onUpdate: (self) => {
            const p = self.progress;
            show(Math.min(n - 1, Math.floor(p * n)));
            segs.forEach((s, i) => gsap.set(s, { scaleX: Math.max(0, Math.min(1, p * n - i)) }));
            if (photo && !reduce) gsap.set(photo, { scale: 1 + p * 0.22 });
          },
        });
      }, wrap);
    })();
    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, [reduce]);

  return (
    <section id="who" ref={wrapRef} className="relative bg-[#0b1f16] text-white" style={{ height: `calc(100svh + ${WHO.length * WHO_STEP_VH}svh)` }}>
      <div className="sticky top-0 flex h-[100svh] flex-col overflow-hidden">
        <img data-who-photo src="/medmatch-who.jpg" alt="" className="absolute inset-0 h-full w-full object-cover object-center will-change-transform" />
        <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgba(8,24,17,.5)_0%,rgba(8,24,17,.36)_50%,rgba(8,24,17,.66)_100%)]" />
        <Wrap className="relative flex h-full w-full flex-col pb-10 pt-[112px] max-[600px]:pb-8 max-[600px]:pt-[96px]">
          {/* the moments, stacked in place; one shows at a time */}
          <div className="relative flex-1">
            {WHO.map((w) => (
              <div key={w.t} data-who-item className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <Label className="mb-6 !text-white max-[600px]:mb-4">Who needs this</Label>
                <h3 className="max-w-[900px] t-h2 text-white [text-shadow:0_2px_28px_rgba(0,0,0,.45)]">{w.t}</h3>
                <p className="mt-6 max-w-[640px] t-lead text-white/90 [text-shadow:0_1px_18px_rgba(0,0,0,.4)] max-[600px]:mt-4">{w.body}</p>
              </div>
            ))}
          </div>
          {/* progress: one segment per moment, filled as the scroll moves through it */}
          <div className="mx-auto flex w-full max-w-[720px] gap-2">
            {WHO.map((w) => (
              <span key={w.t} className="relative h-px flex-1 overflow-hidden bg-white/25">
                <span data-who-seg className="absolute inset-0 origin-left bg-white" style={{ transform: "scaleX(0)" }} />
              </span>
            ))}
          </div>
        </Wrap>
      </div>
    </section>
  );
}

/* ---------- Why take MedMatch: four adopted benefits ---------- */
const MED_BENEFITS = [
  {
    title: "Fewer surprises",
    body: "Information on which medications your genes may not tolerate well, so your clinician can weigh the risk of adverse reactions.",
  },
  {
    title: "A more informed start",
    body: "Help your clinician choose a fitting medication and dose sooner, rather than through trial and error.",
  },
  {
    title: "Options suited to you",
    body: "Surface treatment alternatives that align with your genetic profile, for your care team to consider.",
  },
  {
    title: "Less waste",
    body: "Reduce the rounds of guess and check that drive avoidable appointments, refills, and costs.",
  },
] as const;

function MedBenefits() {
  return (
    <Section id="benefits" tint line>
      <Wrap>
        <SectionHead eyebrow="Why MedMatch" title="Why Take a MedMatch Test" />
        <div className="grid grid-cols-4 gap-5 max-[1100px]:grid-cols-2 max-[700px]:grid-cols-1">
          {MED_BENEFITS.map((benefit, i) => (
            <Reveal key={benefit.title} delay={i * 65} className="h-full">
              <article className="flex h-full flex-col rounded-[24px] border border-hair-strong bg-white p-7 shadow-[0_18px_42px_-32px_rgba(10,23,18,.35)] max-[600px]:p-6">
                <span className="t-eyebrow">0{i + 1}</span>
                <h3 className="mt-7 t-title">{benefit.title}</h3>
                <p className="mt-3 flex-1 t-secondary">{benefit.body}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </Wrap>
    </Section>
  );
}

/* ---------- Four flagship MedMatch panels, backed by the shared PGx catalog ---------- */
const LANDING_PANELS = [
  {
    slug: "comprehensive-pgx",
    title: "Comprehensive PGx",
    badge: "Most complete",
    copy: "How your genes process medications across every major category. The full pharmacogenomic picture in one report.",
  },
  {
    slug: "cardiovascular-pgx",
    title: "Cardiovascular PGx",
    badge: null,
    copy: "Focused on medications for blood pressure, cholesterol, clotting, and heart health.",
  },
  {
    slug: "diabetes-pgx",
    title: "Diabetes PGx",
    badge: null,
    copy: "Focused on how your body responds to medications used in blood sugar and metabolic management.",
  },
  {
    slug: "psychiatric-pgx",
    title: "Psychiatric PGx",
    badge: null,
    copy: "Focused on antidepressants and mental health medications. Where genetic guidance can matter most.",
  },
] as const;

function MedPanels() {
  const { add } = useCart();
  const { country } = useRegion();
  /* one row: the rail scrolls sideways, a card at a time from the arrows in the header */
  const railRef = useRef<HTMLDivElement>(null);
  const step = (dir: 1 | -1) => {
    const el = railRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>("article");
    el.scrollBy({ left: dir * (card ? card.getBoundingClientRect().width + 24 : el.clientWidth * 0.8), behavior: "smooth" });
  };

  return (
    <Section id="panels" line className="overflow-hidden">
      <Wrap>
        <SectionHead
          eyebrow="Choose your panel"
          title="MedMatch Panels"
          action={
            <div className="flex gap-2 max-[600px]:hidden">
              <button type="button" onClick={() => step(-1)} aria-label="Previous panels" className="grid h-11 w-11 place-items-center rounded-full border border-hair-strong bg-white text-ink transition-colors hover:bg-[#ecf7ee]">
                <Chevron className="h-4 w-4 rotate-90" />
              </button>
              <button type="button" onClick={() => step(1)} aria-label="Next panels" className="grid h-11 w-11 place-items-center rounded-full border border-hair-strong bg-white text-ink transition-colors hover:bg-[#ecf7ee]">
                <Chevron className="h-4 w-4 -rotate-90" />
              </button>
            </div>
          }
        />
      </Wrap>
      {/* the rail starts at the container's left edge and runs to the viewport edge */}
      <div
        ref={railRef}
        className="-mb-10 -mt-3 flex snap-x snap-mandatory gap-6 overflow-x-auto pb-14 pt-3 pl-[calc(max(0px,(100vw-var(--page-max))/2)+var(--gutter))] pr-[var(--gutter)] [scroll-padding-left:calc(max(0px,(100vw-var(--page-max))/2)+var(--gutter))] [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {LANDING_PANELS.map((item, i) => {
          const panel = PGX_TESTS.find((test) => test.slug === item.slug)!;
          const { member } = medmatchPrice(panel, country);
          const featured = item.slug === "comprehensive-pgx"; // the flagship card stands out

          return (
            <Reveal key={item.slug} delay={i * 65} className="w-[min(440px,84vw)] shrink-0 snap-start">
              <article
                className={`flex h-full flex-col rounded-[26px] p-8 max-[600px]:p-6 ${
                  featured
                    ? /* the home page's featured card: the deep green with a soft top-left light (user, 21 Oct: colour consistency) */ "bg-[#123527] bg-[radial-gradient(120%_90%_at_0%_0%,rgba(255,255,255,.1),rgba(255,255,255,0)_62%)] text-white shadow-[inset_0_1px_0_rgba(255,255,255,.22),0_24px_60px_-40px_rgba(10,23,18,.55)] ring-1 ring-white/10"
                    : "border border-hair-strong bg-white shadow-[0_22px_52px_-36px_rgba(10,23,18,.4)]"
                }`}
              >
                {item.badge && (
                  <span className={`self-start rounded-full px-3 py-1.5 t-chip ${featured ? "bg-white/15 text-white ring-1 ring-white/20" : "bg-brand/10 text-accentink"}`}>
                    {item.badge}
                  </span>
                )}
                <h3 className={`t-title-lg ${item.badge ? "mt-6" : ""} ${featured ? "text-white" : ""}`}>{item.title}</h3>
                <p className={`mt-3 flex-1 t-body ${featured ? "text-white/90" : ""}`}>{item.copy}</p>
                <div className={`mt-8 border-t pt-6 ${featured ? "border-white/15" : "border-hair"}`}>
                  <span className={`block t-price text-[28px] ${featured ? "text-white" : ""}`}>{member}</span>
                  {/* two equal buttons, fitted to the card */}
                  <div className="mt-5 grid grid-cols-2 gap-2.5">
                    <a
                      href={panel.href}
                      className={`inline-flex items-center justify-center gap-2 rounded-full border px-4 py-3 text-[14px] font-medium transition-colors ${
                        featured ? "border-white/30 text-white hover:bg-white/10" : "border-hair-strong text-ink hover:bg-[#ecf7ee]"
                      }`}
                    >
                      View panel <ArrowRight className="h-3.5 w-3.5" />
                    </a>
                    <button
                      type="button"
                      onClick={() => add("medmatch:" + panel.slug)}
                      className={`inline-flex items-center justify-center rounded-full px-4 py-3 text-[14px] font-medium transition-colors ${
                        featured ? "bg-white text-[#123527] hover:bg-[#eaf5ec]" : "bg-brand text-white hover:bg-[#2a9d40]"
                      }`}
                    >
                      Order kit
                    </button>
                  </div>
                </div>
              </article>
            </Reveal>
          );
        })}
      </div>
    </Section>
  );
}

/* ---------- Pricing + closing CTA ---------- */
/* the last section on the page, on plain white ground. Its top padding is short because the
   compact FAQ above already carries its own bottom padding; the bottom padding is full so the
   price block sits as far from the footer card as it does from the FAQ (the footer adds ~56px). */
function MedPricing() {
  const { add } = useCart();
  const { country } = useRegion();
  const { price, was } = medPrice(country);
  return (
    <section id="pricing" className="relative bg-white pt-[72px] pb-[118px] max-[900px]:pt-14 max-[900px]:pb-[84px] max-[600px]:pt-10 max-[600px]:pb-16">
      <Wrap className="relative z-[1]">
        <Reveal>
          <div className="mx-auto grid max-w-[1210px] grid-cols-[1.15fr_.85fr] items-start gap-x-16 gap-y-12 max-[900px]:grid-cols-1 max-[900px]:gap-y-10">
            <div>
              <Label>Pricing</Label>
              <h2 className="mt-[18px] max-w-[600px] t-h2">Stop guessing. Start from your biology.</h2>
              <p className="mt-5 max-w-[560px] t-lead">
                One five-minute swab, read once, that can guide every prescription you&rsquo;re given for years to come.
              </p>
            </div>

            {/* the price, plainly: no panel, a rule to set it apart from the copy */}
            <div className="border-l border-hair-strong pl-16 max-[900px]:border-l-0 max-[900px]:border-t max-[900px]:pl-0 max-[900px]:pt-10">
              {/* the one-time kit price (the sale price the cart charges, list price struck): it was labelled
                  "member price" although it is not the membership plan; the plan itself follows below (brief 2026-09-23) */}
              <Label>Pay once</Label>
              <div className="mt-4 flex flex-wrap items-end gap-x-4 gap-y-2">
                <span className="t-price font-56 max-[600px]:font-48">{price}</span>
                <span className="pb-1 t-price-was text-[18px]">{was}</span>
              </div>
              <button
                type="button"
                onClick={() => add("medmatch:comprehensive-pgx")}
                className="btn-primary group mt-8 w-full px-8 py-4 text-[16px] active:translate-y-px"
              >
                Order your kit · {price} <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </button>
              <p className="mt-4 t-caption font-normal">
                {country === "India"
                  ? "Prepaid home sample kit · physician authorized and reviewed"
                  : "HSA and FSA eligible · physician authorized and reviewed"}
              </p>
            </div>
          </div>
        </Reveal>
        {/* the real membership plan for this panel, linked in (brief 2026-09-23): MedMatch Plus $499 a year in
            the USA, MedMatch ₹24,999 a year in India */}
        <MembershipPlanCard planId={country === "USA" ? "medmatch-plus" : "medmatch"} note="Prefer to pay once? The kit above is yours without a membership." className="mt-16 max-[600px]:mt-12" />
      </Wrap>
    </section>
  );
}


export function MedMatch() {
  return (
    <>
      <MedHero />
      <MedProblem />
      <MedWho />
      <MedBenefits />
      <MedPanels />
      <HomeFaq items={MEDMATCH_FAQS_US.slice(0, MEDMATCH_FAQS_ON_PAGE)} moreHref="/faqs#medmatch" compact />
      <MedPricing />
    </>
  );
}
