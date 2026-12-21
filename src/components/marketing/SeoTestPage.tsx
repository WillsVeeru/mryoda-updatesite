"use client";

import Reveal from "./Reveal";
import { Wrap, Section, SectionHead, Label } from "./Shared";
import { ArrowRight, Check } from "./ui";
import { useRegion } from "@/context/region.context";
import { TESTS, getPrice } from "@/lib/shop-data";
import type { SeoTestData } from "@/lib/seo-tests";
import { doctorListingHref } from "@/lib/care-links";

/* ============================================================
   SEO test landing page (/tests/vitamin-d-test etc.): a stat-led
   hero, the "why test" case, the real catalog tests that answer
   the search, a four-step how-it-works strip, and a closing CTA
   into the full catalog. Data lives in src/lib/seo-tests.ts.
   ============================================================ */

const TRUST: readonly string[] = ["Physician reviewed", "Home collection", "Results in 24-48 hrs"];

const STEPS: readonly [string, string][] = [
  ["Book online", "Pick your test and a collection slot in about two minutes."],
  ["Sample collection", "A certified phlebotomist draws at your home, or visit a nearby hub."],
  ["Results in 24-48 hrs", "Clear, plain-language results land in your secure dashboard."],
  ["Physician reviewed", "A licensed physician reviews every report and flags what matters."],
];

/* ---------- Hero: deep emerald band, the stat line as the headline ---------- */
function Hero({ data, bookHref }: { data: SeoTestData; bookHref: string }) {
  const { country } = useRegion();
  return (
    <section className="relative overflow-hidden bg-[linear-gradient(160deg,#123527_0%,#0A1F16_100%)] py-[128px] text-white max-[900px]:py-[96px] max-[600px]:py-[72px]">
      {/* soft brand glow, top-right */}
      <div
        aria-hidden
        className="absolute -right-40 -top-48 h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(87,196,110,.18),transparent_65%)]"
      />
      <Wrap className="relative">
        <Reveal className="max-w-[840px]">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 font-12 font-semibold uppercase tracking-[.14em] text-brand-bright">
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-brand-bright" /> {data.eyebrow}
          </span>
          <h1 className="mt-6 font-48 font-semibold leading-[1.08] tracking-[-.025em] text-white">{data.heroStat}</h1>
          <p className="mt-6 max-w-[560px] font-18 leading-[1.6] tracking-[-.012em] text-white/75">
            One draw, at home or at a hub near you. Physician reviewed, with clear results in 24-48 hours.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <a
              href={bookHref}
              className="inline-flex items-center gap-2.5 rounded-full bg-white py-3 pl-7 pr-2.5 font-15 font-semibold text-ink transition-colors hover:bg-[#e9efe9]"
            >
              Book the test
              <span className="grid h-9 w-9 place-items-center rounded-full bg-emerald text-white">
                <ArrowRight className="h-4 w-4 -rotate-45" />
              </span>
            </a>
            <a
              href="/shop-tests"
              className="group inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-3.5 font-15 font-semibold text-white transition-colors hover:border-white/50"
            >
              Explore all tests
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </a>
            {country === "India" && <a href={doctorListingHref()} className="inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-3.5 font-15 font-semibold text-white transition-colors hover:border-white/50">Discuss with a doctor <ArrowRight className="h-4 w-4" /></a>}
          </div>
          <div className="mt-10 flex flex-wrap gap-x-7 gap-y-3">
            {TRUST.map((t) => (
              <span key={t} className="inline-flex items-center gap-2 font-14 font-medium text-white/80">
                <Check className="h-[15px] w-[15px] text-brand-bright" /> {t}
              </span>
            ))}
          </div>
        </Reveal>
      </Wrap>
    </section>
  );
}

/* ---------- Why test: heading left, the case in one large paragraph right ---------- */
function WhyTest({ data }: { data: SeoTestData }) {
  return (
    <Section>
      <Wrap>
        <Reveal>
          <div className="grid grid-cols-[minmax(0,400px)_minmax(0,1fr)] items-end gap-14 max-[900px]:grid-cols-1 max-[900px]:gap-7">
            <div>
              <Label>Why test</Label>
              <h2 className="mt-[18px] font-40">{data.whyTitle}</h2>
            </div>
            <p className="font-22 leading-[1.55] tracking-[-.015em] text-ink-2">{data.whyTest}</p>
          </div>
        </Reveal>
      </Wrap>
    </Section>
  );
}

/* ---------- Featured catalog tests: real products, region-aware prices ---------- */
function FeaturedTests({ data }: { data: SeoTestData }) {
  const { country } = useRegion();
  const tests = data.featured
    .map((slug) => TESTS.find((t) => t.slug === slug))
    .filter((t) => t !== undefined)
    .filter((t) => !t.regions || t.regions.includes(country));
  const cols = tests.length >= 3 ? "grid-cols-3" : "grid-cols-2";
  return (
    <Section tint line id="book">
      <Wrap>
        <SectionHead eyebrow="Book a test" title="Tests that cover this">
          Every panel is drawn once, run in a certified lab, and reviewed by a licensed physician.
        </SectionHead>
        <div className={`grid ${cols} gap-5 max-[1100px]:grid-cols-2 max-[700px]:grid-cols-1`}>
          {tests.map((t, i) => {
            const { price, was } = getPrice(t, country);
            return (
              <Reveal key={t.slug} delay={i * 60} className="h-full">
                {/* the card surface opens the test page; Book Now stays independently clickable */}
                <article className="group relative flex h-full flex-col rounded-[24px] border border-hair-strong bg-white p-7 shadow-[0_30px_70px_-45px_rgba(13,56,43,.5)] transition-[transform,box-shadow] duration-200 ease-[cubic-bezier(.22,.7,.3,1)] hover:-translate-y-[3px] hover:shadow-[0_36px_80px_-45px_rgba(13,56,43,.6)]">
                  <h3 className="font-22 font-semibold tracking-[-.02em] text-ink">
                    <a href={t.href} className="after:absolute after:inset-0 after:content-['']">
                      {t.name}
                    </a>
                  </h3>
                  {t.clinical && <p className="mt-1.5 font-13 font-semibold text-accentink">{t.clinical}</p>}
                  <p className="mt-3 flex-1 font-14 leading-[1.55] text-muted">{t.desc}</p>
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center whitespace-nowrap rounded-full bg-card-2 px-3 py-1.5 font-12 font-semibold text-ink-2">
                      {t.markers.length} {t.markers.length === 1 ? "marker" : "markers"}
                    </span>
                    <span className="inline-flex items-center whitespace-nowrap rounded-full bg-card-2 px-3 py-1.5 font-12 font-semibold text-ink-2">
                      Results in 24-48 hrs
                    </span>
                  </div>
                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-hair-strong pt-5">
                    <span className="font-20 font-semibold tabular-nums text-ink">
                      {price} <s className="ml-1 font-14 font-medium text-muted-2">{was}</s>
                    </span>
                    <a
                      href={t.href}
                      className="relative z-[1] inline-flex items-center gap-2.5 rounded-full bg-brand py-2 pl-5 pr-2 font-14 font-semibold text-white transition-colors hover:bg-[#2a9d40] active:translate-y-px"
                    >
                      Book Now
                      <span className="grid h-8 w-8 place-items-center rounded-full bg-white/15">
                        <ArrowRight className="h-3.5 w-3.5 -rotate-45" />
                      </span>
                    </a>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </Wrap>
    </Section>
  );
}

/* ---------- How it works: four numbered steps ---------- */
function HowItWorks() {
  return (
    <Section line>
      <Wrap>
        <SectionHead eyebrow="How it works" title="From booking to answers">
          No clinic queues, no cryptic PDFs. Just a clear path from sample to result.
        </SectionHead>
        <div className="grid grid-cols-4 gap-5 max-[1100px]:grid-cols-2 max-[600px]:grid-cols-1">
          {STEPS.map(([title, copy], i) => (
            <Reveal key={title} delay={i * 60} className="h-full">
              <div className="h-full rounded-[24px] border border-hair-strong bg-white p-6">
                <span className="font-13 font-semibold tabular-nums text-accentink">0{i + 1}</span>
                <h3 className="mt-3 font-18 font-semibold tracking-[-.015em] text-ink">{title}</h3>
                <p className="mt-2 font-14 leading-[1.55] text-muted">{copy}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Wrap>
    </Section>
  );
}

/* ---------- Closing CTA into the full catalog ---------- */
function ClosingCta() {
  return (
    <Section className="pt-0">
      <Wrap>
        <Reveal>
          <div className="rounded-[28px] bg-[linear-gradient(160deg,#123527_0%,#0A1F16_100%)] px-8 py-16 text-center shadow-[0_30px_70px_-45px_rgba(13,56,43,.5)] max-[600px]:py-12">
            <h2 className="font-40 text-white">Not sure where to start?</h2>
            <p className="mx-auto mt-4 max-w-[440px] font-16 leading-[1.6] text-white/70">
              Browse the full catalog, filter by symptom or organ, and book in minutes.
            </p>
            <a
              href="/shop-tests"
              className="mt-8 inline-flex items-center gap-2.5 rounded-full bg-white py-3 pl-7 pr-2.5 font-15 font-semibold text-ink transition-colors hover:bg-[#e9efe9]"
            >
              Explore all tests
              <span className="grid h-9 w-9 place-items-center rounded-full bg-emerald text-white">
                <ArrowRight className="h-4 w-4 -rotate-45" />
              </span>
            </a>
          </div>
        </Reveal>
      </Wrap>
    </Section>
  );
}

export default function SeoTestPage({ data }: { data: SeoTestData }) {
  const first = TESTS.find((t) => t.slug === data.featured[0]);
  return (
    <>
      <Hero data={data} bookHref={first?.href ?? "/shop-tests"} />
      <WhyTest data={data} />
      <FeaturedTests data={data} />
      <HowItWorks />
      <ClosingCta />
    </>
  );
}
