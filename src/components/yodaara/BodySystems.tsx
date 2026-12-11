import IndiaDisclosure from "./IndiaDisclosure";
import Link from "next/link";
import { ArrowRight } from "./MaterialIcon";

/* ---------- The 8 body systems (India brief item 4, 2026-10-12) ----------
   A calm static grid (user's pick over the drifting column): the eyebrow and headline on the left, the
   body on the right (the same split as the booking section above), then the eight categories as cream
   cards on the paper ground, 4 x 2 on desktop and 2 x 4 on phones: the number, the name, Joey's one
   line and the test count. Each card opens its category on the panel page (#cat-i, as before), and
   "See every test in the panel" sits under the grid. No price here (the India brief has none). */
export type SystemsContent = {
  eyebrow: string;
  headline: string;
  body: string;
  cards: { name: string; line: string; count: number }[];
  link: string;
};

export default function BodySystems({ content }: { content: SystemsContent }) {
  return (
    <section id="panel" aria-labelledby="yd-systems-h" className="yd-systems-editorial relative bg-paper py-16 sm:py-20 xl:py-28">
      <div className="site-container">
        <div className="yd-editorial-heading gs-fade">
          <div><p className="yd-section-eyebrow t-eyebrow">{content.eyebrow}</p><h2 id="yd-systems-h" className="mt-4 t-h2">{content.headline}</h2></div>
          <p className="t-lead text-ink-soft">{content.body}</p>
        </div>
        <div className="yd-system-directory gs-fade">
          {content.cards.map((card, i) => (
            <IndiaDisclosure key={card.name} title={card.name} number={String(i + 1).padStart(2, "0")} meta={`${card.count} ${card.count === 1 ? "test" : "tests"}`}>
              <div className="yd-system-detail"><p>{card.line}</p><Link href={`/yodaara/panel#cat-${i}`} aria-label={`${card.name}: ${card.count} ${card.count === 1 ? "test" : "tests"}, see them on the panel page`}><ArrowRight className="h-5 w-5" /></Link></div>
            </IndiaDisclosure>
          ))}
        </div>
        <div className="gs-fade mt-8"><Link href="/yodaara/panel/" className="yd-text-link">{content.link}<ArrowRight /></Link></div>
      </div>
    </section>
  );
}
