import Image from "next/image";

/* ---------- Specialists (India brief item 12, 2026-10-12) ----------
   The headline and body, then the three people: portrait cards in a row from sm up (photo, name,
   role), a compact list on phones (a small photo beside the name and role) so three tall portraits
   don't stack. Only the three the brief names; others need their written consent first. */
export type SpecialistsContent = {
  headline: string;
  body: string;
  people: { name: string; role: string; img: string }[];
};

export default function Specialists({ content }: { content: SpecialistsContent }) {
  return (
    <section aria-labelledby="yd-team-h" className="yd-specialists-editorial relative bg-cream py-16 sm:py-20 xl:py-28">
      <div className="site-container">
        <div className="gs-fade grid gap-5 lg:grid-cols-2 lg:items-end lg:gap-6">
          <h2 id="yd-team-h" className="text-balance t-h2 text-[clamp(28px,3.4vw,48px)]">
            {content.headline}
          </h2>
          <p className="max-w-[560px] t-lead text-ink-soft lg:pb-1.5">{content.body}</p>
        </div>

        <ul className="mt-10 grid gap-4 sm:mt-14 sm:grid-cols-3 sm:gap-6">
          {content.people.map((person) => (
            <li key={person.name} className="gs-fade flex items-center gap-4 sm:block">
              <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-[18px] bg-cream-deep sm:aspect-[6/7] sm:h-auto sm:w-full sm:rounded-[24px]">
                <Image src={person.img} alt={person.name} fill sizes="(min-width: 640px) 33vw, 96px" className="object-cover object-top" />
              </div>
              <div className="sm:mt-5">
                <h3 className="text-[18px] font-semibold leading-snug text-ink sm:text-[20px]">{person.name}</h3>
                <p className="mt-1 text-[15px] leading-snug text-ink-soft sm:text-[16px]">{person.role}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
