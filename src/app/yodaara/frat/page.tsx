import RegionBackLink from "@/components/yodaara/RegionBackLink";
import IndiaTextPassages from "@/components/yodaara/IndiaTextPassages";
import type { Metadata } from "next";
import RegionPrice from "@/components/yodaara/RegionPrice";
import RegionFratImage from "@/components/yodaara/RegionFratImage";
import Link from "next/link";
import Reveal from "@/components/yodaara/Reveal";
import { fratPage } from "@/lib/yodaara/content";
import BookLink from "@/components/yodaara/BookLink";

export const metadata: Metadata = {
  title: "FRAT Test · Yodaara",
  description:
    "One blood draw. One of the most consistent biomarkers identified in autism research.",
};

const CARD_SHADOW = "shadow-[0_36px_90px_-44px_rgba(43,33,24,0.4)]";

export default function FratPage() {
  return (
    <>
      {/* ---------------- CENTERED HERO ---------------- */}
      <section className="yd-secondary-hero relative overflow-hidden bg-cream pb-16 pt-32 sm:pt-36 lg:pb-20">
        <div className="site-container flex flex-col items-center text-center">
          <RegionBackLink />
          <Reveal effect="fade">
            <span className="yd-section-eyebrow inline-flex items-center t-eyebrow">
              FRAT Test
            </span>
          </Reveal>
          <Reveal effect="up" delay={80}>
            <h1 className="mt-6 max-w-[760px] t-h1 font-56 max-[600px]:font-40">
              {fratPage.headline}
            </h1>
          </Reveal>
          <Reveal effect="up" delay={160}>
            <p className="mt-7 max-w-2xl t-lead">
              {fratPage.subhead}
            </p>
          </Reveal>
          <Reveal effect="up" delay={240}>
            <div className="mt-9 flex flex-col items-center gap-6 sm:flex-row sm:justify-center">
              <span className="flex flex-col items-center sm:items-start">
                <span className="t-price text-[clamp(1.65rem,2.3vw,2.15rem)]">
                  <RegionPrice usd={fratPage.price} inr="₹12,999" />
                </span>
                <span className="mt-2 t-eyebrow text-ink-3">
                  <RegionPrice usd="One-time payment" inr="With 12 months Initial Membership" />
                </span>
              </span>
              <span aria-hidden className="hidden h-11 w-px bg-line sm:block" />
              <BookLink item="frat" className="ybtn ybtn-primary">
                {fratPage.cta}
              </BookLink>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------------- STACKED FEATURE CARDS ---------------- */}
      <section className="yd-feature-stack site-container relative flex flex-col gap-6 pb-20 lg:pb-28">
        {/* card 1 — what FRAT is: visual left, text right */}
        <div
          className={`lg:sticky rounded-[2rem] border border-ink/8 bg-paper p-5 sm:rounded-[2.75rem] sm:p-8 lg:p-12 ${CARD_SHADOW}`}
          style={{ top: "calc(88px)" }}
        >
          <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-14">
            <Reveal effect="clip">
              <div className="img-zoom relative aspect-[4/3] overflow-hidden rounded-[1.5rem] sm:rounded-[1.9rem]">
                <RegionFratImage
                  fill
                  preload
                  sizes="(max-width: 1024px) 100vw, 46vw"
                  className="object-cover"
                />
                <div className="pointer-events-none absolute inset-0 bg-ink/10" />
              </div>
            </Reveal>

            <div>
              <Reveal effect="fade">
                <span className="yd-section-eyebrow inline-flex items-center t-eyebrow">
                  What FRAT is
                </span>
              </Reveal>
              <Reveal effect="up" delay={80}>
                <p className="font-editorial mt-5 text-[clamp(1.15rem,1.7vw,1.5rem)] leading-[1.55] text-ink">
                  <IndiaTextPassages text={fratPage.whatItIs} />
                </p>
              </Reveal>
            </div>
          </div>
        </div>

        {/* card 2 — why it matters first: text left, tile right */}
        <div
          className={`lg:sticky rounded-[2rem] border border-ink/8 bg-paper p-5 sm:rounded-[2.75rem] sm:p-8 lg:p-12 ${CARD_SHADOW}`}
          style={{ top: "calc(102px)" }}
        >
          <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-14">
            <div className="order-2 lg:order-1">
              <Reveal effect="fade">
                <span className="yd-section-eyebrow inline-flex items-center t-eyebrow">
                  Why it matters first
                </span>
              </Reveal>
              <Reveal effect="up" delay={80}>
                <h2 className="mt-4 max-w-[640px] t-h2 text-ink">
                  The fastest, lowest-commitment first step.
                </h2>
              </Reveal>
              <Reveal effect="up" delay={150}>
                <p className="mt-5 max-w-[34rem] t-lead">
                  {fratPage.whyFirst}
                </p>
              </Reveal>
            </div>

            <Reveal effect="scale" className="order-1 lg:order-2">
              <div className="flex aspect-[4/3] flex-col justify-center rounded-[1.5rem] bg-apricot/70 p-8 text-center sm:rounded-[1.9rem]">
                <p className="t-h3 text-[clamp(2.2rem,4.5vw,3.6rem)] text-accentink">
                  One blood draw.
                </p>
                <p className="mt-4 t-eyebrow text-ink-3">
                  Results in weeks, not a waitlist
                </p>
              </div>
            </Reveal>
          </div>
        </div>

        {/* card 3 — where it fits: tile left, text right */}
        <div
          className={`lg:sticky rounded-[2rem] border border-ink/8 bg-paper p-5 sm:rounded-[2.75rem] sm:p-8 lg:p-12 ${CARD_SHADOW}`}
          style={{ top: "calc(116px)" }}
        >
          <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-14">
            <Reveal effect="scale">
              <Link
                href="/yodaara/panel"
                className="group flex aspect-[4/3] flex-col justify-between rounded-[1.5rem] bg-orange-deep p-7 text-cream transition-all duration-[400ms] hover:shadow-lift sm:rounded-[1.9rem] sm:p-9"
              >
                <p className="max-w-[16ch] t-h3 text-[clamp(1.6rem,3vw,2.5rem)] text-cream">
                  One test. A fast, focused answer.
                </p>
                <span className="inline-flex items-center gap-2 text-[14px] font-semibold text-cream">
                  Explore the full panel
                </span>
              </Link>
            </Reveal>

            <div>
              <Reveal effect="fade">
                <span className="yd-section-eyebrow inline-flex items-center t-eyebrow">
                  Where it fits
                </span>
              </Reveal>
              <Reveal effect="up" delay={80}>
                <p className="mt-5 max-w-[34rem] t-lead">
                  {fratPage.whereItFits}
                </p>
              </Reveal>
              <Reveal effect="up" delay={160}>
                <BookLink item="frat" className="ybtn ybtn-primary mt-8">
                  {fratPage.cta}
                </BookLink>
              </Reveal>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
