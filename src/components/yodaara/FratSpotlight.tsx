import IndiaTextPassages from "@/components/yodaara/IndiaTextPassages";
import Image from "next/image";
import Link from "next/link";
import BookLink from "./BookLink";
import { ArrowRight } from "./MaterialIcon";

/* ---------- FRAT spotlight (India brief item 7, 2026-10-12) ----------
   In the brief's order and the page's split: the eyebrow, headline and body on the left with the FRAT
   family photograph on the right; then the two stats large in the brand accent over hairlines (stat 2 keeps
   its full wording, Joey's rule); the price
   line with Book FRAT and See it inside the full panel; and the pregnancy band, whose link opens the
   FRAT page until a pregnancy page exists (user, 2026-10-12). The source line and the "one marker, not a
   diagnosis" note were removed on 15 Oct (Joey's trimming); their copy stays in lib/yodaara/content.ts. */
export type FratContent = {
  eyebrow: string;
  headline: string;
  body: string;
  stats: { value: string; text: string }[];
  source: string;
  disclaimer: string;
  priceLabel: string;
  price: string;
  was: string;
  primary: string;
  secondary: string;
  pregnancy: string;
  pregnancyLink: string;
};

export default function FratSpotlight({ content }: { content: FratContent }) {
  return (
    <section aria-labelledby="yd-frat-h" className="yd-frat-editorial relative bg-paper py-16 sm:py-20 xl:py-28">
      <div className="site-container">
        <div className="yd-frat-intro grid gap-8 lg:grid-cols-2 lg:items-center lg:gap-6">
          <div className="gs-fade lg:pr-10">
            <p className="yd-section-eyebrow t-eyebrow">{content.eyebrow}</p>
            <h2 id="yd-frat-h" className="mt-4 max-w-[640px] text-balance t-h2 text-[clamp(28px,3.4vw,48px)]">
              {content.headline}
            </h2>
            <p className="mt-6 max-w-[600px] t-lead text-ink-soft"><IndiaTextPassages text={content.body} /></p>
          </div>
          <div className="gs-fade relative aspect-[4/3] overflow-hidden rounded-[24px]">
            <Image
              src="/yodaara/images/india-frat-family.webp"
              alt="A mother and child sharing a reassuring moment in a sunlit consultation room"
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
        </div>

        <ul className="yd-frat-stats gs-fade mt-12 grid gap-8 sm:mt-16 lg:grid-cols-2 lg:gap-6">
          {content.stats.map((stat) => (
            <li key={stat.value} className="border-t border-ink/15 pt-6">
              <p className="text-[clamp(48px,5.4vw,80px)] font-semibold leading-none tracking-[-0.04em] text-accentink tabular-nums">
                {stat.value}
              </p>
              <p className="mt-4 max-w-[460px] text-[16px] leading-[1.6] text-ink-2 sm:text-[17px]">{stat.text}</p>
            </li>
          ))}
        </ul>

        <div className="yd-frat-booking gs-fade mt-10 flex flex-col gap-6 sm:mt-12 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="t-label text-ink-2">{content.priceLabel}</p>
            <p className="mt-1.5 flex items-baseline gap-2.5">
              <span className="t-price text-[32px]">{content.price}</span>
              <span className="t-price-was">{content.was}</span>
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <BookLink item="frat" className="ybtn ybtn-primary">
              {content.primary}
              <ArrowRight className="h-4 w-4" />
            </BookLink>
            <Link href="/yodaara/panel#cat-1" className="ybtn ybtn-ghost">
              {content.secondary}
            </Link>
          </div>
        </div>

        <div className="yd-pregnancy-note gs-fade mt-12 flex flex-col gap-4 rounded-[24px] bg-cream p-6 sm:mt-14 sm:p-8 lg:flex-row lg:items-center lg:justify-between lg:gap-10">
          <p className="max-w-[720px] text-[16px] leading-[1.6] text-ink sm:text-[17px]">{content.pregnancy}</p>
          <Link
            href="/yodaara/frat"
            className="inline-flex shrink-0 items-center gap-2 text-[16px] font-semibold text-ink underline decoration-ink/30 underline-offset-[6px] transition-colors hover:text-accentink hover:decoration-accentink"
          >
            {content.pregnancyLink}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
