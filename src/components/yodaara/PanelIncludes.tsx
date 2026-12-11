/* ---------- Everything in one booking (India brief page 2, item 17, 2026-10-14) ----------
   Plain and text-led like the approved landing sections: the headline on the left, Joey's seven
   inclusions on the right as hairline rows, on the same two columns as the hero above (the list starts
   on the price card's edge). No icons or numbers. Phones: one column, headline then list. */
export type PanelIncludesContent = {
  headline: string;
  items: string[];
};

export default function PanelIncludes({ content }: { content: PanelIncludesContent }) {
  return (
    <section aria-labelledby="yd-panel-includes-h" className="yd-panel-includes relative bg-paper py-16 sm:py-20 xl:py-28">
      <div className="site-container grid gap-8 lg:grid-cols-2 lg:gap-6">
        <h2 id="yd-panel-includes-h" className="p-fade t-h2 lg:pr-10">{content.headline}</h2>
        <ul className="p-fade border-b border-line">
          {content.items.map((item) => (
            <li key={item} className="border-t border-line py-4 text-[16px] leading-[1.6] text-ink-2 sm:py-5 sm:text-[17px]">
              {item}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
