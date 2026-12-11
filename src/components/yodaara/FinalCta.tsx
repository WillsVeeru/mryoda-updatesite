import Link from "next/link";
import { ArrowRight } from "./MaterialIcon";
import { CallbackButton } from "./CallbackRequest";

/* ---------- Final CTA (India brief item 15, 2026-10-12) ----------
   The page closes on a charcoal band on the FAQ's white ground (the brand charcoal of the recommended card and the buttons):
   the headline and body in cream on the left, a cream "Book the panel" and an outline "Request a
   callback" (opens the callback dialog) on the right; stacked on phones. */
export type ClosingContent = {
  headline: string;
  body: string;
  primary: string;
  secondary: string;
};

export default function FinalCta({ content }: { content: ClosingContent }) {
  return (
    <section aria-labelledby="yd-closing-h" className="yd-final-cta relative bg-white pb-16 sm:pb-20 xl:pb-28">
      <div className="site-container">
        <div className="gs-fade flex flex-col gap-8 rounded-[28px] bg-[#2b2118] px-6 py-10 text-cream sm:px-10 sm:py-14 xl:flex-row xl:items-end xl:justify-between xl:gap-6 xl:px-14 xl:py-16">
          <div>
            <h2 id="yd-closing-h" className="max-w-[640px] text-balance t-h2 !text-cream text-[clamp(28px,3.4vw,48px)]">
              {content.headline}
            </h2>
            <p className="mt-5 max-w-[560px] text-[clamp(16px,1.3vw,19px)] leading-[1.6] text-cream/75">{content.body}</p>
          </div>
          <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
            <Link href="/yodaara/panel/" className="ybtn ybtn-light">
              {content.primary}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <CallbackButton className="ybtn border border-cream/40 text-cream transition-[border-color,transform] hover:-translate-y-0.5 hover:border-cream">
              {content.secondary}
            </CallbackButton>
          </div>
        </div>
      </div>
    </section>
  );
}
