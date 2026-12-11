"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import BookLink from "./BookLink";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import RegionBackLink from "./RegionBackLink";
import IndiaPanelExplorer from "./IndiaPanelExplorer";
import PanelIncludes, { type PanelIncludesContent } from "./PanelIncludes";
import PanelReach, { type PanelReachContent } from "./PanelReach";
import Accordion from "./Accordion";
import PanelConfigurator from "./PanelConfigurator";
import { useYdCopy } from "@/lib/yodaara/useYdCopy";
import { ArrowRight } from "@/components/marketing/ui";

gsap.registerPlugin(ScrollTrigger);

type PanelCategory = {
  name: string;
  description: string;
  count: number;
  tests: { name: string; detail: string }[];
};

type PanelHeroIndia = {
  eyebrow: string;
  headline: string;
  subline: string;
  cardLabel: string;
  price: string;
  points: string[];
  primary: string;
  secondary: string;
  microcopy: string;
};

type Props = {
  panelHeroIndia: PanelHeroIndia;
  panelIncludesIndia: PanelIncludesContent;
  panelReachIndia: PanelReachContent;
  panelTestsIndia: { headline: string; body: string };
  panelCategoriesIndia: PanelCategory[];
  panelBuildIndia: { headline: string; body: string };
  panelHero: {
    headline: string;
    subline: string;
    price: string;
    cta: string;
    stats: { value: string; label: string }[];
  };
  panelCategories: PanelCategory[];
  guardrails: { clinical: string; minimum: string };
  faqSummary: { q: string; a: string }[];
};

// One brand tint per category — a single hue stepped down in weight, so the
// composition graphic and the index read as one system.
const TINTS = [
  "bg-orange",
  "bg-orange/80",
  "bg-orange/66",
  "bg-orange/52",
  "bg-orange/40",
  "bg-orange/30",
  "bg-orange/22",
  "bg-orange/16",
];

/* India (14 Oct): one colour per category, taken from the user's screenshot of the bars */
const TINTS_INDIA = [
  "bg-[#de694f]",
  "bg-[#e59061]",
  "bg-[#e0ad6d]",
  "bg-[#a4bc7f]",
  "bg-[#6ba69b]",
  "bg-[#6790b4]",
  "bg-[#8879a9]",
  "bg-[#bc7790]",
];

/* composition graphic — one bar per test, grouped by category */
function PanelComposition({
  categories,
  tints,
  className = "mx-auto w-full max-w-[420px] lg:ml-auto",
}: {
  categories: PanelCategory[];
  tints: string[];
  className?: string;
}) {
  return (
    <div className={className}>
      <div className="flex items-baseline justify-between">
        <span className="t-eyebrow text-ink-3">
          Panel composition
        </span>
        <span className="t-label font-semibold text-accentink tabular-nums">
          21 / 21
        </span>
      </div>

      <div
        role="img"
        aria-label="21 tests grouped across 8 categories"
        className="mt-5 flex flex-col gap-2.5"
      >
        {categories.map((cat, i) => (
          <div key={cat.name} className="flex items-center gap-4">
            <span className="w-6 shrink-0 text-[13px] font-semibold text-ink-3">
              {String(i + 1).padStart(2, "0")}
            </span>
            <span className="flex flex-1 gap-1.5">
              {Array.from({ length: cat.count }).map((_, j) => (
                <span
                  key={j}
                  className={`p-chip h-4 flex-1 rounded-[0.3rem] ${tints[i % tints.length]}`}
                />
              ))}
              {/* keep rows visually comparable */}
              {Array.from({ length: 5 - cat.count }).map((_, j) => (
                <span key={`e${j}`} className="h-4 flex-1" />
              ))}
            </span>
          </div>
        ))}
      </div>

      <p className="mt-5 border-t border-line pt-4 t-secondary">
        Every test in the panel, grouped by the system it looks at — one
        sample, one appointment.
      </p>
    </div>
  );
}

export default function PanelExperience({
  panelHero,
  panelCategories,
  guardrails,
  faqSummary,
}: Props) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [active, setActive] = useState(0);
  /* Joey's panel page (India brief, page 2) runs in both regions since 11 Nov 2026 (user: "same design as India");
     `india` is the design switch, the copy (US prices, My Health in place of Initial Membership) comes from useYdCopy.
     The original USA layout below stays for rollback. */
  const { panelHeroIndia, panelIncludesIndia, panelReachIndia, panelTestsIndia, panelCategoriesIndia, panelBuildIndia } = useYdCopy();
  const india = true;

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      // Reduced motion: everything visible, nothing animates.
      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(root.querySelectorAll(".p-fade, .p-stagger > *, .p-chip"), {
          clearProps: "all",
          opacity: 1,
        });
        root.querySelectorAll<HTMLElement>("[data-count]").forEach((el) => {
          el.textContent = el.dataset.count ?? el.textContent;
        });
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // entrance fades
        gsap.utils
          .toArray<HTMLElement>(root.querySelectorAll(".p-fade"))
          .forEach((el) => {
            gsap.fromTo(
              el,
              { y: india ? 18 : 34, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: india ? 0.6 : 0.9,
                ease: "power3.out",
                scrollTrigger: { trigger: el, start: "top 86%", once: true },
              }
            );
          });

        // staggered groups
        gsap.utils
          .toArray<HTMLElement>(root.querySelectorAll(".p-stagger"))
          .forEach((group) => {
            gsap.fromTo(
              group.children,
              { y: 28, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.75,
                ease: "power3.out",
                stagger: 0.055,
                scrollTrigger: { trigger: group, start: "top 85%", once: true },
              }
            );
          });

        // composition graphic: each test square pops in
        const chips = gsap.utils.toArray<HTMLElement>(root.querySelectorAll(".p-chip"));
        if (chips.length) {
          gsap.fromTo(
            chips,
            { scale: 0.4, opacity: 0 },
            {
              scale: 1,
              opacity: 1,
              duration: 0.5,
              ease: "back.out(2)",
              stagger: { each: 0.03, from: "start" },
              scrollTrigger: { trigger: chips[0], start: "top 92%", once: true },
            }
          );
        }

        // Numbers count up on entry. The real value is server-rendered, so it
        // is only zeroed for tiles still below the fold — no-JS visitors and
        // anything already on screen keep the true figure.
        root.querySelectorAll<HTMLElement>("[data-count]").forEach((el) => {
          const target = el.dataset.count ?? "";
          const digits = Number(target.replace(/[^0-9]/g, ""));
          const suffix = target.replace(/[0-9,]/g, "");
          if (!digits) return;
          if (el.getBoundingClientRect().top < window.innerHeight) return;
          el.textContent = "0" + suffix;
          const proxy = { v: 0 };
          gsap.to(proxy, {
            v: digits,
            duration: 1.6,
            ease: "power2.out",
            scrollTrigger: { trigger: el, start: "top 92%", once: true },
            onUpdate: () => {
              // same locale as the authored target, so grouping never flips
              el.textContent = Math.round(proxy.v).toLocaleString("en-US") + suffix;
            },
            onComplete: () => {
              el.textContent = target;
            },
          });
        });

        // hero image parallax
        const media = root.querySelector<HTMLElement>(".p-band-media");
        if (media) {
          gsap.fromTo(
            media,
            { yPercent: -8 },
            {
              yPercent: 8,
              ease: "none",
              scrollTrigger: {
                trigger: media.closest("section"),
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            }
          );
        }
        const band = root.querySelector<HTMLElement>(".p-band");
        if (band) {
          gsap.fromTo(
            band,
            { clipPath: "inset(18% 0% 18% 0%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              ease: "none",
              scrollTrigger: {
                trigger: band,
                start: "top 88%",
                end: "top 34%",
                scrub: 0.6,
              },
            }
          );
        }
      });

      // Sticky index: highlight whichever category owns the reading line.
      // Measured live from getBoundingClientRect (not from ScrollTrigger's
      // cached start/end) so short panels and in-flight entrance transforms
      // can't leave the wrong item lit after an index link is clicked.
      mm.add("(min-width: 1024px)", () => {
        const panels = gsap.utils.toArray<HTMLElement>(
          root.querySelectorAll("[data-cat-index]")
        );
        if (!panels.length) return;

        // just below the floating navbar — matches the panels' scroll-mt
        const READING_LINE = 150;
        let raf = 0;
        const update = () => {
          raf = 0;
          let best = 0;
          let bestDistance = Number.POSITIVE_INFINITY;
          panels.forEach((panel, index) => {
            const r = panel.getBoundingClientRect();
            const distance =
              r.top > READING_LINE
                ? r.top - READING_LINE
                : r.bottom < READING_LINE
                  ? READING_LINE - r.bottom
                  : 0;
            if (distance < bestDistance) {
              bestDistance = distance;
              best = index;
            }
          });
          setActive(best);
        };
        const onScroll = () => {
          if (!raf) raf = requestAnimationFrame(update);
        };
        update();
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onScroll);

        return () => {
          window.removeEventListener("scroll", onScroll);
          window.removeEventListener("resize", onScroll);
          if (raf) cancelAnimationFrame(raf);
        };
      });
    }, root);

    return () => ctx.revert();
    // India and USA render different sections, so the motion is bound again when the region changes
  }, [india]);

  return (
    <div ref={rootRef}>
      {/* ---------------- HERO ----------------
          India (item 16, bars back 14 Oct): the copy with the price card under it on the left
          (₹1,00,000 with the four inclusions, Book now and Request a custom panel, the microcopy), the
          composition bars on the right. USA keeps the composition graphic and its example price. */}
      {india ? (
        <section aria-labelledby="yd-panel-h1" className="yd-india-panel-hero relative bg-cream pb-16 pt-28 sm:pt-32 lg:pb-24">
          {/* two columns (user, 14 Oct): headline + subline left, the bars right, both starting on one
              line; under them one wide price card on the same two columns: label, price and buttons on
              the left, the four points on the right (the points start on the bars' edge). The back link
              sits above the grid. Phones: copy, bars, then the card (price, points, buttons). */}
          <div className="site-container">
            <div className="p-fade"><RegionBackLink /></div>
            <div className="grid items-start gap-10 lg:grid-cols-2 lg:gap-x-6 lg:gap-y-14">
              <div className="p-fade lg:pr-10">
                <p className="yd-section-eyebrow t-eyebrow">{panelHeroIndia.eyebrow}</p>
                <h1 id="yd-panel-h1" className="mt-5 max-w-[680px] text-balance t-h1 text-[clamp(36px,4.2vw,58px)] leading-[1.06]">
                  {panelHeroIndia.headline}
                </h1>
                <p className="mt-6 max-w-[560px] t-lead text-ink-soft">{panelHeroIndia.subline}</p>
              </div>

              <div className="p-fade">
                <PanelComposition categories={panelCategoriesIndia} tints={TINTS_INDIA} className="w-full" />
              </div>

              <div className="p-fade grid rounded-[28px] bg-paper p-6 sm:p-8 lg:col-span-2 lg:grid-cols-2 lg:gap-x-6 xl:p-10">
                <div className="lg:col-start-1 lg:row-start-1">
                  <p className="t-label text-ink-2">{panelHeroIndia.cardLabel}</p>
                  <p className="mt-2 t-price text-[clamp(36px,3.6vw,48px)]">
                    {panelHeroIndia.price}
                    {panelHeroIndia.was && <s className="ml-3 align-middle text-[18px] font-normal text-ink-3"><span className="sr-only">Was </span>{panelHeroIndia.was}</s>}
                  </p>
                </div>
                <ul className="mt-6 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0">
                  {panelHeroIndia.points.map((point) => (
                    <li key={point} className="border-t border-line py-3 text-[15px] text-ink-2 sm:text-[16px] lg:first:border-t-0 lg:first:pt-0">
                      {point}
                    </li>
                  ))}
                </ul>
                <div className="mt-6 lg:col-start-1 lg:row-start-2 lg:pr-10">
                  <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                    <BookLink item="panel" className="ybtn ybtn-primary">
                      {panelHeroIndia.primary}
                      <ArrowRight className="h-4 w-4" />
                    </BookLink>
                    <Link href="#configurator" className="ybtn ybtn-ghost">
                      {panelHeroIndia.secondary}
                    </Link>
                  </div>
                  <p className="mt-5 text-[14px] leading-[1.55] text-ink-soft text-pretty">{panelHeroIndia.microcopy}</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      ) : (
      <section className="relative overflow-hidden bg-gradient-to-b from-apricot/45 via-cream to-cream pb-16 pt-28 sm:pt-32 lg:pb-24">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-[14vw] -top-[16vw] h-[46vw] w-[46vw] rounded-full bg-apricot/60 blur-3xl"
        />
        <div className="site-container relative grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <div>
            <span className="yd-section-eyebrow p-fade inline-flex items-center t-eyebrow">
              The Autism Decoder Panel
            </span>
            <h1 className="p-fade mt-5 max-w-[760px] t-h1 font-56 max-[600px]:font-40">
              {panelHero.headline}
            </h1>
            <p className="p-fade mt-6 max-w-xl t-lead">
              {panelHero.subline}
            </p>

            <div className="p-fade mt-9 flex flex-wrap items-center gap-6">
              <span className="flex flex-col">
                <span className="t-price text-[clamp(1.65rem,2.3vw,2.15rem)]">
                  {panelHero.price}
                </span>
                <span className="mt-2 t-eyebrow text-ink-3">
                  Example pricing
                </span>
              </span>
              <span aria-hidden className="hidden h-11 w-px bg-line sm:block" />
              <Link href="#configurator" className="ybtn ybtn-primary">
                {panelHero.cta}
              </Link>
            </div>
          </div>

          {/* composition graphic — one square per test, grouped by category */}
          <div className="p-fade">
            <PanelComposition categories={panelCategories} tints={TINTS} />
          </div>
        </div>
      </section>
      )}

      {/* India item 17: everything in one booking, straight after the price */}
      {india && <PanelIncludes content={panelIncludesIndia} />}

      {/* ---------------- PANEL REACH ----------------
          India (item 18): photo beside the six figures, light. USA keeps the bento tiles and the
          full-bleed photo band. */}
      {india ? <PanelReach content={panelReachIndia} /> : (
      <>
      <section className="yd-panel-reach relative z-10 -mt-5 bg-transparent pb-16 sm:-mt-7 sm:pb-20 lg:-mt-9 lg:pb-24">
        <div className="site-container">
          <div className="p-stagger grid gap-3 rounded-[2rem] border border-line/80 bg-paper/75 p-3 shadow-[0_34px_90px_-48px_rgba(43,33,24,0.45)] backdrop-blur-sm sm:grid-cols-2 sm:gap-4 sm:rounded-[2.5rem] sm:p-4 lg:grid-cols-[1.1fr_0.9fr_0.9fr] lg:grid-rows-2">
            <div className="relative overflow-hidden rounded-[1.5rem] bg-ink p-7 text-cream sm:col-span-2 sm:rounded-[2rem] sm:p-9 lg:col-span-1 lg:row-span-2">
              <div
                aria-hidden
                className="absolute -right-20 -top-24 h-64 w-64 rounded-full bg-orange/20 blur-3xl"
              />
              <div className="relative flex h-full flex-col">
                <p className="yd-section-eyebrow t-eyebrow text-cream/85">
                  Panel reach
                </p>
                <h2 className="mt-4 max-w-[640px] t-h2 text-cream">
                  The whole picture, in one coordinated panel.
                </h2>

                <div className="mt-9 grid grid-cols-2 divide-x divide-cream/15 border-t border-cream/15 pt-6 lg:mt-auto">
                  {panelHero.stats.slice(0, 2).map((stat, i) => (
                    <div key={stat.label} className={i === 0 ? "pr-5" : "pl-5"}>
                      <div
                        data-count={stat.value}
                        className="t-stat text-[clamp(2.3rem,4vw,3.5rem)] text-cream"
                      >
                        {stat.value}
                      </div>
                      <p className="mt-2 t-eyebrow text-cream/80">
                        {stat.label}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {panelHero.stats.slice(2).map((stat, i) => (
              <div
                key={stat.label}
                className={`relative min-h-40 overflow-hidden rounded-[1.5rem] border border-ink/[0.06] p-6 sm:min-h-44 sm:p-7 ${
                  i === 0 || i === 3
                    ? "bg-apricot/70"
                    : "bg-gradient-to-br from-paper to-cream-deep/45"
                }`}
              >
                <span
                  aria-hidden
                  className="absolute right-5 top-4 font-display text-5xl leading-none text-ink/[0.035]"
                >
                  {String(i + 3).padStart(2, "0")}
                </span>
                <div className="relative flex h-full flex-col justify-between">
                  <span className="h-1.5 w-8 rounded-full bg-orange" />
                  <div className="mt-8">
                    <div
                      data-count={stat.value}
                      className="t-stat text-[clamp(1.8rem,3vw,2.7rem)]"
                    >
                      {stat.value}
                    </div>
                    <p className="mt-2 t-eyebrow text-ink-3">
                      {stat.label}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- FULL-BLEED IMAGE BAND ---------------- */}
      <section className="yd-panel-photo relative bg-cream">
        <div className="p-band relative h-[56svh] min-h-[340px] w-full overflow-hidden lg:h-[72svh]">
          <div className="p-band-media absolute inset-x-0 -top-[12%] -bottom-[12%]">
            <Image
              src="/yodaara/images/panel.jpg"
              alt="A pipette dispensing a sample into a laboratory tray"
              fill
              sizes="100vw"
              className="object-cover"
            />
          </div>
          {/* gradient scrim keeps the caption legible without flattening the photo */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/25 to-ink/10" />

          <div className="absolute inset-x-0 bottom-0">
            <div className="site-container pb-10 sm:pb-14">
              <p className="font-editorial max-w-3xl text-[clamp(1.2rem,2.4vw,2.1rem)] leading-[1.4] text-cream">
                Genetic, metabolic, immunological, nutritional and more —
                evaluated together instead of chased down one referral at a
                time.
              </p>
            </div>
          </div>
        </div>
      </section>
      </>
      )}

      {/* ---------------- CATEGORY EXPLORER ---------------- */}
      <section className="yd-panel-tests relative bg-cream pt-16 pb-20 lg:pt-24 lg:pb-28">
        <div className="site-container">
          <div className="yd-section-head grid items-end gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
            <div>
              <span className="yd-section-eyebrow p-fade inline-flex items-center t-eyebrow">
                What&apos;s inside
              </span>
              <h2 className="p-fade mt-4 max-w-[640px] t-h2 text-ink">
                {india ? panelTestsIndia.headline : "Eight systems, examined together."}
              </h2>
            </div>
            <p className="p-fade max-w-[36rem] t-lead lg:pb-1">
              {india ? panelTestsIndia.body : (
                <>
                  Each category looks at a different system that can drive symptoms.
                  Here is every test in the panel and what it looks for.
                </>
              )}
            </p>
          </div>

          {/* India (item 19): Joey's own test text */}
          {india ? <IndiaPanelExplorer categories={panelCategoriesIndia} /> : (
          <div className="yd-category-layout mt-14 grid gap-10 lg:mt-20 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-16">
            {/* sticky index */}
            <nav aria-label="Categories" className={india ? "yd-category-index" : "hidden lg:block"}>
              <ol className="sticky top-28 flex flex-col gap-1">
                {panelCategories.map((cat, i) => {
                  const on = i === active;
                  return (
                    <li key={cat.name}>
                      <a
                        href={`#cat-${i}`}
                        onClick={() => setActive(i)}
                        aria-current={on ? "true" : undefined}
                        className={`flex items-start gap-3 rounded-xl px-3.5 py-3 t-secondary leading-snug transition-all duration-500 ${
                          on
                            ? "bg-gradient-to-r from-apricot to-apricot/25 font-medium text-ink"
                            : "text-ink-soft hover:bg-cream-deep/40 hover:text-ink"
                        }`}
                      >
                        <span
                          className={`mt-0.5 text-[13px] font-semibold transition-colors duration-500 ${
                            on ? "text-accentink" : "text-ink-3"
                          }`}
                        >
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        {cat.name}
                      </a>
                    </li>
                  );
                })}
              </ol>
            </nav>

            {/* category panels */}
            <div className="flex flex-col gap-5">
              {panelCategories.map((cat, i) => (
                <article
                  key={cat.name}
                  id={`cat-${i}`}
                  data-cat-index={i}
                  className="p-fade scroll-mt-28 overflow-hidden rounded-[1.75rem] border border-line bg-paper sm:rounded-[2rem]"
                >
                  <header className="relative flex items-start justify-between gap-5 border-b border-line bg-gradient-to-r from-apricot/40 via-paper to-paper p-6 sm:p-8">
                    <div>
                      <span className="text-[13px] font-semibold text-accentink">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <h3 className="mt-2 max-w-[520px] t-title-lg">
                        {cat.name}
                      </h3>
                      <p className="mt-3 max-w-[44ch] t-body">
                        {cat.description}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-cream-deep px-3.5 py-1.5 t-chip text-ink-3">
                      {cat.count} {cat.count === 1 ? "test" : "tests"}
                    </span>
                  </header>

                  <ul className="divide-y divide-line/70">
                    {cat.tests.map((t) => (
                      <li
                        key={t.name}
                        className="grid gap-2 px-6 py-6 transition-colors duration-300 hover:bg-apricot/20 sm:grid-cols-[0.9fr_1.1fr] sm:gap-8 sm:px-8"
                      >
                        <p className="t-title-sm">
                          {t.name}
                        </p>
                        <p className="t-body">
                          {t.detail}
                        </p>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
          )}
        </div>
      </section>

      {/* ---------------- CONFIGURATOR ---------------- */}
      <section
        id="configurator"
        className="scroll-mt-24 border-t border-line bg-cream-deep/40 py-20 lg:py-28"
      >
        <div className="site-container">
          <div className="yd-section-head grid items-end gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
            <div>
              <span className="yd-section-eyebrow p-fade inline-flex items-center t-eyebrow">
                Build your panel
              </span>
              {/* India (item 20): Joey's heading and body */}
              <h2 className="p-fade mt-4 max-w-[640px] t-h2 text-ink">
                {india ? panelBuildIndia.headline : "Keep it whole, or shape it."}
              </h2>
            </div>
            <p className="p-fade max-w-[36rem] t-lead lg:pb-1">
              {india
                ? panelBuildIndia.body
                : "Every category starts selected. Switch a whole category off, or toggle individual tests — the price and the panel update as you go."}
            </p>
          </div>

          <div className="mt-12 lg:mt-16">
            <PanelConfigurator />
          </div>

          {/* the guardrail cards are not in the India brief: its FRAT and 4-category notes sit in the summary card */}
          {!india && <div className="p-stagger mt-12 grid gap-5 md:grid-cols-2">
            <div className="flex h-full gap-5 rounded-[1.75rem] border border-line bg-paper p-7">
              <span aria-hidden className="mt-1 h-9 w-1 shrink-0 rounded-full bg-orange" />
              <div>
                <h3 className="t-title-sm">
                  Clinical guardrail
                </h3>
                <p className="mt-2.5 t-body">
                  {guardrails.clinical}
                </p>
              </div>
            </div>
            <div className="flex h-full gap-5 rounded-[1.75rem] border border-line bg-paper p-7">
              <span aria-hidden className="mt-1 h-9 w-1 shrink-0 rounded-full bg-orange" />
              <div>
                <h3 className="t-title-sm">
                  Minimum viable combination
                </h3>
                <p className="mt-2.5 t-body">
                  {guardrails.minimum}
                </p>
              </div>
            </div>
          </div>}
        </div>
      </section>

      {/* ---------------- FAQ ---------------- */}
      <section className="yd-panel-faq yd-light relative overflow-hidden bg-ink text-cream">
        <div
          aria-hidden
          className="pointer-events-none absolute -left-[10vw] -top-[18vw] h-[46vw] w-[46vw] rounded-full bg-[radial-gradient(circle,rgba(226,86,30,0.22)_0%,rgba(226,86,30,0.08)_42%,transparent_72%)]"
        />
        <div className="site-container relative grid gap-8 py-16 sm:gap-10 sm:py-20 lg:grid-cols-[0.62fr_1.38fr] lg:gap-16 lg:py-32">
          <h2 className="p-fade t-h2">
            FAQ
          </h2>
          <div className="p-fade">
            <Accordion
              defaultOpen={0}
              variant="editorial"
              items={faqSummary.map((item) => ({
                title: item.q,
                content: item.a,
              }))}
            />
          </div>
        </div>
      </section>
    </div>
  );
}
