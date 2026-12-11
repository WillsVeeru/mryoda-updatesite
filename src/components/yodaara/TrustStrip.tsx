/* ---------- Trust strip (India brief item 2, 2026-10-12) ----------
   Four reassurances in a slim near-white band right under the hero: text only (the user dropped the
   icons), in ink, balanced so no line ends on a lone word. Desktop: four columns with hairline dividers,
   the first line on the same left edge as the hero copy. Phones and tablets: a 2 x 2 grid with inner
   hairlines only, like the hero's tiles. */
export default function TrustStrip({ items }: { items: string[] }) {
  return (
    <section aria-label="Why families book with Yodaara" className="relative border-y border-line bg-paper">
      <ul className="gs-fade site-container grid grid-cols-2 lg:grid-cols-4">
        {items.map((text, i) => (
          <li
            key={text}
            className={`flex items-center py-5 lg:py-7 ${
              /* phones and tablets: inner hairlines of a 2 x 2 grid */
              i < 2 ? "max-lg:border-b max-lg:border-line" : ""
            } ${i % 2 === 0 ? "max-lg:border-r max-lg:border-line max-lg:pr-4" : "max-lg:pl-5"} ${
              /* desktop: a hairline before every column but the first */
              i > 0 ? "lg:border-l lg:border-line lg:pl-6 xl:pl-8" : ""
            } ${i < items.length - 1 ? "lg:pr-6 xl:pr-8" : ""}`}
          >
            <span className="text-balance text-[14px] font-medium leading-snug text-ink sm:text-[15px]">{text}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
