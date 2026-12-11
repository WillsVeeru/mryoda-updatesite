import Image from "next/image";

/* ---------- Panel reach (India brief page 2, item 18, 2026-10-14) ----------
   Light and plain: the lab photo on the left column, filling the section's height; on the right column
   (the same edge as the hero bars and the booking list) the headline, Joey's line and the six figures
   in a 3x2 grid of hairline rows. The figures count up on entry through the page's [data-count] hook.
   Phones: photo on top (3:2), two figures per row. */
export type PanelReachContent = {
  headline: string;
  line: string;
  stats: { value: string; label: string }[];
};

export default function PanelReach({ content }: { content: PanelReachContent }) {
  return (
    <section aria-labelledby="yd-panel-reach-h" className="yd-panel-reach-in relative bg-cream py-16 sm:py-20 xl:py-28">
      <div className="site-container grid gap-10 lg:grid-cols-2 lg:gap-6">
        <div className="p-fade relative aspect-[3/2] overflow-hidden rounded-[24px] lg:aspect-auto">
          <Image
            src="/yodaara/images/panel.jpg"
            alt="A pipette dispensing a sample into a laboratory tray"
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover object-[45%_50%]"
          />
        </div>

        <div className="p-fade">
          <h2 id="yd-panel-reach-h" className="t-h2">{content.headline}</h2>
          <p className="mt-6 max-w-[560px] t-lead text-ink-soft">{content.line}</p>
          <dl className="mt-10 grid grid-cols-2 border-t border-line sm:grid-cols-3">
            {content.stats.map((stat) => (
              <div key={stat.label} className="border-b border-line py-6 pr-4">
                <dt className="sr-only">{stat.label}</dt>
                <dd>
                  <span data-count={stat.value} className="block t-stat text-[clamp(28px,2.7vw,40px)]">
                    {stat.value}
                  </span>
                  <span className="mt-2 block text-[14px] leading-[1.5] text-ink-soft">{stat.label}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
