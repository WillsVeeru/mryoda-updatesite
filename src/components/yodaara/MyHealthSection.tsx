import Link from "next/link";
import { ArrowRight } from "./MaterialIcon";

/* ---------- My Health (India brief item 10, 2026-10-12) ----------
   Text only (user's pick): the eyebrow and headline on the left, the body on the right; the three
   points under hairlines on the page's four-column grid, so the third starts on the body's edge; then
   "See how My Health works" to /myhealth. */
export type MyHealthContent = {
  eyebrow: string;
  headline: string;
  body: string;
  points: string[];
  link: string;
};

export default function MyHealthSection({ content }: { content: MyHealthContent }) {
  return (
    <section aria-labelledby="yd-myhealth-h" className="yd-myhealth-editorial relative bg-cream py-16 sm:py-20 xl:py-28">
      <div className="site-container yd-myhealth-layout">
        <div className="gs-fade"><p className="yd-section-eyebrow t-eyebrow">{content.eyebrow}</p><h2 id="yd-myhealth-h" className="mt-4 t-h2">{content.headline}</h2><p className="mt-6 t-lead text-ink-soft">{content.body}</p><Link href="/myhealth" className="yd-text-link mt-8">{content.link}<ArrowRight /></Link></div>
        <ol className="yd-health-timeline gs-fade">{content.points.map((point,i) => <li key={point}><span className="yd-number">{String(i+1).padStart(2,"0")}</span><p>{point}</p></li>)}</ol>
      </div>
    </section>
  );
}
