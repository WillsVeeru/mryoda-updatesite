import IndiaDisclosure from "./IndiaDisclosure";
import Link from "next/link";
import { ArrowRight } from "./MaterialIcon";

/* ---------- Membership callout (India brief item 5, 2026-10-12) ----------
   Plain and text-led like the sections above: the eyebrow and headline on the left, the body on the
   right (the shared split); the four benefits as text columns under a hairline, no cards, so the rhythm
   changes after the card grid; then the two closing lines and the link to /membership in one row at the
   foot. Columns sit on the same edges as the grids above (the third column starts where the body does).
   Phones: everything in one column. Replaces the one-line membership strip in India. */
export type MembershipCalloutContent = {
  eyebrow: string;
  headline: string;
  body: string;
  tiles: { title: string; text: string }[];
  footer: string;
  upgrade: string;
  link: string;
};

export default function MembershipCallout({ content }: { content: MembershipCalloutContent }) {
  return (
    <section aria-labelledby="yd-membership-h" className="yd-membership-editorial relative bg-cream py-16 sm:py-20 xl:py-28">
      <div className="site-container">
        <div className="yd-membership-layout">
          <div className="gs-fade"><p className="yd-section-eyebrow t-eyebrow">{content.eyebrow}</p><h2 id="yd-membership-h" className="t-h2 mt-4">{content.headline}</h2><p className="t-lead text-ink-soft mt-6">{content.body}</p></div>
          <div className="gs-fade yd-membership-benefits">{content.tiles.map((tile,i) => <IndiaDisclosure key={tile.title} title={tile.title} number={String(i+1).padStart(2,"0")} defaultOpen={i===0}><p>{tile.text}</p></IndiaDisclosure>)}</div>
        </div>
        <div className="yd-membership-footer gs-fade"><div><p>{content.footer}</p><p>{content.upgrade}</p></div><Link href="/membership" className="yd-text-link">{content.link}<ArrowRight /></Link></div>
      </div>
    </section>
  );
}
