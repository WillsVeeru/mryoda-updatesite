import Link from "next/link";
import { ArrowRight } from "./MaterialIcon";

/* ---------- How it works (India brief item 9, 2026-10-12) ----------
   The headline, then the four steps as numbered columns under a hairline (one row on desktop, two
   columns on tablets, one on phones), on the same column edges as the sections above, then the
   charcoal button to the panel page. */
export type HowContent = {
  headline: string;
  steps: { title: string; text: string }[];
  cta: string;
};

export default function HowItWorks({ content }: { content: HowContent }) {
  return (
    <section aria-labelledby="yd-how-h" className="yd-journey-editorial relative bg-paper py-16 sm:py-20 xl:py-28">
      <div className="site-container">
        <h2 id="yd-how-h" className="gs-fade max-w-[760px] text-balance t-h2 text-[clamp(28px,3.4vw,48px)]">
          {content.headline}
        </h2>

        <ol className="yd-journey-rail gs-fade mt-10 grid gap-x-6 gap-y-8 sm:mt-14 sm:grid-cols-2 lg:grid-cols-4">
          {content.steps.map((step, i) => (
            <li key={step.title} className="border-t border-ink/15 pt-5 sm:pt-6">
              <span className="text-[28px] font-semibold leading-none tracking-[-0.03em] text-accentink tabular-nums">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-4 text-balance text-[18px] font-semibold leading-snug text-ink sm:text-[19px]">{step.title}</h3>
              <p className="mt-2.5 text-[15px] leading-[1.6] text-ink-soft sm:text-[16px]">{step.text}</p>
            </li>
          ))}
        </ol>

        <div className="gs-fade mt-10 sm:mt-12">
          <Link href="/yodaara/panel/" className="ybtn ybtn-primary max-sm:w-full">
            {content.cta}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
