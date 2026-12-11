import { Fragment } from "react";
import Link from "next/link";
import { ArrowRight } from "./MaterialIcon";

/* ---------- What your booking includes (India brief item 3, 2026-10-12) ----------
   Plain and text-led, like the hero and the trust strip: the headline on the left and the body on the
   right, on the same two columns as the cards below (the body starts on the second card's edge); then
   the two parts of every booking as two paper cards on the cream (no borders or shadows), joined by a
   small "+" since a booking is always panel + membership; each point a hairline-divided row; the
   charcoal button below. Phones: one column, the cards stacked with the "+" between them and a
   full-width button. (A reference-led version with icons and an emerald membership card was tried and
   turned down by the user: "whole section as before".) */
export type BookingIncludesContent = {
  headline: string;
  body: string;
  cards: { title: string; points: string[] }[];
  cta: string;
};

export default function BookingIncludes({ content }: { content: BookingIncludesContent }) {
  return (
    <section aria-labelledby="yd-booking-h" className="yd-booking-editorial relative bg-cream py-16 sm:py-20 xl:py-28">
      <div className="site-container yd-booking-layout">
        <div className="gs-fade yd-booking-intro">
          <h2 id="yd-booking-h" className="t-h2">{content.headline}</h2>
          <p className="t-lead text-ink-soft">{content.body}</p>
          <Link href="/yodaara/panel/" className="ybtn ybtn-primary">{content.cta}<ArrowRight /></Link>
        </div>
        <div className="yd-booking-pair gs-fade">
          {content.cards.map((card, i) => (
            <Fragment key={card.title}>
              {i === 1 && <span aria-hidden className="yd-booking-plus">+</span>}
              <article>
                <span aria-hidden className="yd-number">{String(i + 1).padStart(2, "0")}</span>
                <h3>{card.title}</h3>
                <ul>{card.points.map(point => <li key={point}>{point}</li>)}</ul>
              </article>
            </Fragment>
          ))}
        </div>
      </div>
    </section>
  );
}
