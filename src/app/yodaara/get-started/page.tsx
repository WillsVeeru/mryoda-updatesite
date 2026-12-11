import RegionBackLink from "@/components/yodaara/RegionBackLink";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Reveal from "@/components/yodaara/Reveal";
import RegionPrice from "@/components/yodaara/RegionPrice";
import BookLink from "@/components/yodaara/BookLink";
import { entryPoints, reports, stories } from "@/lib/yodaara/content";

export const metadata: Metadata = {
  title: "Get Started · Yodaara",
  description:
    "Choose a screening call, the standalone FRAT test, or the complete Autism Decoder Panel as your first step with Yodaara.",
};

const entryMeta = [
  {
    item: "screening" as const,
    price: "$99",
    priceIN: "Free",
    /* India: the call is free only with FRAT or the panel (user, 2026-10-14) */
    noteIN: "With FRAT or the panel",
    tile: "entry-price-screening text-ink",
    tag: "Start here",
  },
  {
    item: "frat" as const,
    price: "$179",
    priceIN: "₹12,999",
    tile: "entry-price-frat text-ink",
    tag: "Fast answer",
  },
  {
    item: "panel" as const,
    price: "$3,099",
    priceIN: "₹1,00,000",
    tile: "entry-price-panel text-cream",
    tag: "Complete picture",
  },
];

const reportJourney = [
  {
    number: "01",
    title: "We let you know",
    body: reports.notification,
  },
  {
    number: "02",
    title: "Understand every finding",
    body: "Results are organized by system, explained in plain language, and paired with physician context and a recommended next step.",
  },
  {
    number: "03",
    title: "Review it together",
    body: reports.after[0].body,
  },
];

const reportPreview = [
  { label: "Findings organized by system", value: "8 categories" },
  { label: "Physician notes", value: "Included" },
  { label: "Recommended next steps", value: "Included" },
];

export default function GetStartedPage() {
  return (
    <>
      {/* ---------------- CENTERED HERO ---------------- */}
      <section className="yd-secondary-hero relative overflow-hidden bg-cream pb-16 pt-32 sm:pt-36 lg:pb-20">
        <div className="site-container flex flex-col items-center text-center">
          <RegionBackLink />
          <Reveal effect="fade">
            <span className="yd-section-eyebrow inline-flex items-center t-eyebrow">
              Get Started
            </span>
          </Reveal>
          <Reveal effect="up" delay={80}>
            <h1 className="mt-6 max-w-[760px] t-h1 font-56 max-[600px]:font-40">
              Three entry points
            </h1>
          </Reveal>
          <Reveal effect="up" delay={160}>
            <p className="mt-7 max-w-2xl t-lead">
              Start with the level of support that feels right today. You can
              review your choice in your cart before sharing any personal details.
            </p>
          </Reveal>
        </div>
      </section>

      {/* ---------------- STACKED ENTRY CARDS ---------------- */}
      <section
        id="entry-points"
        className="site-container relative flex scroll-mt-24 flex-col gap-8 pb-20 sm:gap-10 lg:pb-28"
      >
        {entryPoints.map((ep, i) => {
          const meta = entryMeta[i];
          const textFirst = i % 2 === 1;
          const isPanel = i === 2;
          return (
            <Reveal
              key={ep.title}
              effect="up"
            >
              <article className="yd-entry-card rounded-[2rem] border border-line/90 bg-paper p-5 shadow-[0_28px_70px_-52px_rgba(43,33,24,0.32)] sm:rounded-[2.5rem] sm:p-8 lg:p-10">
                <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-14">
                  <div className={textFirst ? "order-1 lg:order-2" : ""}>
                  <div
                    className={`entry-price-card group relative isolate flex aspect-[4/3] flex-col justify-between overflow-hidden rounded-[1.5rem] p-7 shadow-[0_28px_70px_-42px_rgba(43,33,24,0.4)] sm:rounded-[1.9rem] sm:p-9 ${meta.tile}`}
                  >
                    <div
                      aria-hidden
                      className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
                    >
                      <span className="entry-price-aurora absolute inset-[-45%]" />
                      <span className="entry-price-light absolute -inset-x-1/2 inset-y-[-30%]" />
                      <span className="entry-price-glass absolute inset-0" />
                    </div>

                    <div className="relative z-10 flex items-center justify-between gap-4">
                      <span className="inline-flex rounded-full border border-current/15 bg-paper/20 px-3 py-1.5 text-[13px] font-semibold uppercase tracking-[0.14em] backdrop-blur-md">
                        {meta.tag}
                      </span>
                      <span className="text-[13px] font-semibold tracking-[0.12em] opacity-85">
                        {String(i + 1).padStart(2, "0")} / 03
                      </span>
                    </div>

                    <div className="relative z-10">
                      <p className="text-[clamp(2.6rem,5.5vw,4.2rem)] font-semibold leading-none tracking-[-0.02em] tabular-nums">
                        <RegionPrice usd={meta.price} inr={meta.priceIN} />
                      </p>
                      <p className="mt-3 max-w-[24ch] text-[13px] font-semibold uppercase tracking-[0.14em] opacity-85">
                        {meta.noteIN ? <RegionPrice usd={ep.commitment} inr={meta.noteIN} /> : ep.commitment}
                      </p>
                      <div
                        aria-hidden
                        className="mt-6 h-px w-full overflow-hidden bg-current/15"
                      >
                        <span className="entry-price-signal block h-full w-1/3" />
                      </div>
                    </div>
                  </div>
                  </div>

                  <div className={textFirst ? "order-2 lg:order-1" : ""}>
                    <span className="yd-section-eyebrow inline-flex items-center t-eyebrow">
                      {String(i + 1).padStart(2, "0")} — Entry point
                    </span>
                    <h2 className="mt-4 max-w-[640px] t-h2 text-ink">
                      {ep.title}
                    </h2>
                    <p className="mt-5 max-w-[34rem] t-lead">
                      {ep.what}
                    </p>
                    <div className="mt-8 flex flex-wrap items-center gap-4">
                      <BookLink item={meta.item} className="ybtn ybtn-primary">
                        Choose this
                      </BookLink>
                      {isPanel && (
                        <Link
                          href="/yodaara/panel#configurator"
                          className="group inline-flex items-center gap-2 border-b border-ink/30 pb-1 t-label font-semibold transition-colors hover:border-orange hover:text-orange"
                        >
                          Customize it in the configurator
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            </Reveal>
          );
        })}
      </section>

      {/* ---------------- AFTER BOOKING ---------------- */}
      <section className="after-booking yd-light relative isolate overflow-hidden bg-ink py-20 text-cream sm:py-24 lg:py-28">
        <div aria-hidden className="after-booking-grid absolute inset-0" />
        <div
          aria-hidden
          className="after-booking-orb absolute -left-48 top-16 h-[30rem] w-[30rem] rounded-full"
        />
        <div
          aria-hidden
          className="after-booking-orb after-booking-orb-secondary absolute -right-52 bottom-0 h-[34rem] w-[34rem] rounded-full"
        />

        <div className="site-container relative">
          <div className="grid items-end gap-7 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
            <div>
              <Reveal effect="fade">
                <span className="yd-section-eyebrow inline-flex items-center t-eyebrow">
                  After your booking
                </span>
              </Reveal>
              <Reveal effect="up" delay={80}>
                <h2 className="mt-4 max-w-[640px] t-h2">
                  Your results, translated into a clear next step.
                </h2>
              </Reveal>
            </div>
            <Reveal effect="up" delay={140}>
              <p className="max-w-[38rem] t-lead lg:pb-1">
                {reports.access}
              </p>
            </Reveal>
          </div>

          <div className="mt-12 grid items-start gap-10 lg:mt-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
            <Reveal effect="scale">
              <div className="after-booking-portal relative overflow-hidden rounded-[2rem] border border-cream/14 bg-[#f8f1e7] text-ink sm:rounded-[2.5rem]">
                <span
                  aria-hidden
                  className="after-booking-sheen pointer-events-none absolute inset-y-0 -left-1/2 w-1/2"
                />

                <div className="relative flex items-center justify-between gap-4 border-b border-ink/10 px-5 py-4 sm:px-7">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-orange" />
                    <span className="h-2 w-2 rounded-full bg-[#efb35e]" />
                    <span className="h-2 w-2 rounded-full bg-[#7cabc4]" />
                  </div>
                  <span className="t-eyebrow text-ink-3">
                    Private health portal
                  </span>
                </div>

                <div className="relative p-5 sm:p-7 lg:p-8">
                  <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
                    <div>
                      <p className="t-eyebrow">
                        Autism Decoder Panel
                      </p>
                      <h3 className="mt-3 max-w-[520px] t-title-lg">
                        Your report is ready.
                      </h3>
                    </div>
                    <span className="inline-flex w-fit items-center gap-2 rounded-full bg-[#e8f0e8] px-3.5 py-2 t-chip text-[#486c4f]">
                      <span className="after-booking-status-dot h-2 w-2 rounded-full bg-[#5a8d64]" />
                      Physician reviewed
                    </span>
                  </div>

                  <div className="mt-7 rounded-[1.4rem] border border-ink/8 bg-white/65 p-4 sm:p-5">
                    <div className="flex items-center justify-between gap-4 text-[15px]">
                      <span className="font-semibold">Report complete</span>
                      <span className="t-price text-[18px]">
                        100%
                      </span>
                    </div>
                    <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-ink/8">
                      <span className="after-booking-fill block h-full rounded-full bg-gradient-to-r from-orange via-[#ef9b53] to-[#72a9c6]" />
                    </div>
                  </div>

                  <div className="mt-4 overflow-hidden rounded-[1.4rem] border border-ink/8 bg-white/55">
                    {reportPreview.map((item, index) => (
                      <div
                        key={item.label}
                        className={`after-booking-row flex items-center justify-between gap-5 px-4 py-4 transition-colors duration-300 hover:bg-white/70 sm:px-5 ${
                          index > 0 ? "border-t border-ink/8" : ""
                        }`}
                      >
                        <span className="flex items-center gap-3 t-label">
                          <span className="grid h-6 w-6 place-items-center rounded-full bg-orange/10 text-[12px] font-bold text-accentink">
                            ✓
                          </span>
                          {item.label}
                        </span>
                        <span className="shrink-0 t-secondary text-ink-3">
                          {item.value}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-5 flex items-center gap-3 rounded-[1.25rem] bg-ink px-4 py-4 text-cream sm:px-5">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-orange text-sm font-semibold">
                      →
                    </span>
                    <div>
                      <p className="text-sm font-semibold">
                        Next: specialist walkthrough
                      </p>
                      <p className="mt-0.5 t-caption text-cream/80">
                        Review the findings and shape the care plan together.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>

            <div>
              <Reveal effect="fade" delay={80}>
                <p className="yd-section-eyebrow t-eyebrow">
                  From result to next step
                </p>
              </Reveal>

              <div className="relative mt-5">
                <span
                  aria-hidden
                  className="absolute bottom-8 left-[2.125rem] top-8 w-px -translate-x-1/2 bg-gradient-to-b from-orange via-cream/20 to-transparent sm:left-[2.375rem]"
                />
                <div className="space-y-3">
                  {reportJourney.map((item, index) => (
                    <Reveal
                      key={item.number}
                      effect="right"
                      delay={100 + index * 90}
                    >
                      <article className="after-booking-step group relative grid grid-cols-[2.3rem_minmax(0,1fr)] gap-4 rounded-[1.5rem] border border-transparent p-4 transition-all duration-500 hover:border-cream/10 hover:bg-cream/[0.04] sm:p-5">
                        <span className="relative z-10 grid h-9 w-9 place-items-center rounded-full border border-cream/18 bg-ink text-[13px] font-semibold text-peach transition-all duration-500 group-hover:border-orange group-hover:bg-orange group-hover:text-cream">
                          {item.number}
                        </span>
                        <div>
                          <h3 className="t-title-lg">
                            {item.title}
                          </h3>
                          <p className="mt-2 max-w-xl t-secondary">
                            {item.body}
                          </p>
                        </div>
                      </article>
                    </Reveal>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <Reveal effect="up" delay={220}>
            <div className="mt-10 flex flex-col gap-3 rounded-[1.5rem] border border-cream/12 bg-cream/[0.045] px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
              <p className="t-title-sm">
                One account. Every report. Your care plan stays with you.
              </p>
              <span className="shrink-0 t-secondary">
                Secure, connected, physician-reviewed
              </span>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------------- STORIES FROM FAMILIES ---------------- */}
      <section className="relative overflow-hidden bg-cream">
        <div className="site-container grid items-center gap-10 py-20 lg:grid-cols-[1fr_0.9fr] lg:gap-16 lg:py-28">
          <div>
            <Reveal effect="fade">
              <span className="yd-section-eyebrow inline-flex items-center t-eyebrow">
                Stories from families
              </span>
            </Reveal>
            <Reveal effect="up" delay={80}>
              <h2 className="mt-4 max-w-[640px] t-h2 text-ink">
                {stories.headline}
              </h2>
            </Reveal>
            <Reveal effect="up" delay={150}>
              <p className="font-editorial mt-7 max-w-xl border-l-2 border-orange py-1 pl-6 text-[clamp(1.05rem,1.35vw,1.25rem)] leading-relaxed text-ink">
                {stories.interim}
              </p>
            </Reveal>
          </div>
          <Reveal effect="clip" delay={120}>
            <div className="img-zoom relative aspect-[5/4] overflow-hidden rounded-[2rem] shadow-lift">
              <Image
                src="/yodaara/images/stories.jpg"
                alt="A parent and child sharing a warm, close moment together"
                fill
                sizes="(max-width: 1024px) 100vw, 45vw"
                className="object-cover"
              />
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
