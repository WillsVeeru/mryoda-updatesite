import Link from "next/link";
import { ArrowRight } from "./MaterialIcon";
import { CallbackButton } from "./CallbackRequest";
import BookLink, { type YdBookItem } from "./BookLink";

/* ---------- Three ways to start (India brief item 6, 2026-10-12) ----------
   "Start where you are." over three cards in a row, equal heights, each with its title, Joey's line,
   the FRAT price where the brief gives one (₹12,999 with ₹14,999 struck), and its booking button at the
   foot. The recommended panel card is the brand charcoal with a cream button and a Recommended pill;
   the other two are cream cards with outline buttons. The callback line sits under the row and opens
   the callback dialog. Phones: the cards stack in the brief's order. */
export type WaysContent = {
  headline: string;
  cards: { title: string; text: string; cta: string; href: string; book?: YdBookItem; price?: string; was?: string; recommended?: boolean }[];
  callback: string[];
};

export default function ThreeWays({ content }: { content: WaysContent }) {
  return (
    <section aria-labelledby="yd-ways-h" className="yd-ways-editorial relative bg-cream py-16 sm:py-20 xl:py-28">
      <div className="site-container">
        <h2 id="yd-ways-h" className="gs-fade text-balance t-h2 text-[clamp(28px,3.4vw,48px)]">
          {content.headline}
        </h2>

        <ul className="mt-10 grid gap-3 sm:mt-12 sm:gap-4 lg:grid-cols-3 lg:gap-6">
          {content.cards.map((card) => {
            const dark = card.recommended;
            return (
              <li key={card.title} className="gs-fade">
                <article
                  className={`flex h-full flex-col rounded-[24px] p-6 sm:p-8 ${dark ? "bg-[#2b2118] text-cream" : "bg-paper"}`}
                >
                  {/* the pill row: on desktop every card keeps it, so the three titles line up */}
                  {dark ? (
                    <span className="mb-4 inline-flex h-7 items-center self-start rounded-full border border-cream/25 px-3 text-[13px] font-medium text-cream/90">
                      Recommended
                    </span>
                  ) : (
                    <span aria-hidden className="mb-4 hidden h-7 lg:block" />
                  )}
                  <h3 className={`text-balance t-title-lg ${dark ? "!text-cream" : ""}`}>{card.title}</h3>
                  <p className={`mt-3 text-[15px] leading-[1.6] sm:text-[16px] ${dark ? "text-cream/75" : "text-ink-soft"}`}>{card.text}</p>
                  {card.price && (
                    <p className="mt-5 flex items-baseline gap-2.5">
                      <span className="t-price text-[28px]">{card.price}</span>
                      {card.was && <span className="t-price-was">{card.was}</span>}
                    </p>
                  )}
                  <div className="mt-auto pt-7">
                    {/* booking cards go through BookLink (main cart in India); the panel card opens its page */}
                    {card.book ? (
                      <BookLink item={card.book} className={`ybtn w-full sm:w-auto ${dark ? "ybtn-light" : "ybtn-ghost"}`}>
                        {card.cta}
                        <ArrowRight className="h-4 w-4" />
                      </BookLink>
                    ) : (
                      <Link href={card.href} className={`ybtn w-full sm:w-auto ${dark ? "ybtn-light" : "ybtn-ghost"}`}>
                        {card.cta}
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    )}
                  </div>
                </article>
              </li>
            );
          })}
        </ul>

        <p className="gs-fade mt-8 text-[16px] leading-[1.6] text-ink-2 sm:mt-10">
          {content.callback[0]}{" "}
          <CallbackButton className="font-semibold text-accentink underline decoration-accentink/50 underline-offset-4 transition-colors hover:decoration-accentink">
            {content.callback[1]}
          </CallbackButton>{" "}
          {content.callback[2]}
        </p>
      </div>
    </section>
  );
}
