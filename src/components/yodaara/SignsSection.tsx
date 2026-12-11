import BookLink from "./BookLink";
import MaterialIcon, { ArrowRight } from "./MaterialIcon";

const signIcons = ["visibility", "chat_bubble", "record_voice_over", "repeat", "hearing", "groups"] as const;

/* ---------- Signs parents notice first (India brief item 13, 2026-10-12) ----------
   Text-led like the rest of the page: the headline, the six signs as cream cards (3 x 2 on desktop,
   2 per row on phones), the reassurance line, and a button that books the free screening call (the
   brief's quiz does not exist yet; user's call). */
export type SignsContent = {
  headline: string;
  signs: string[];
  reassurance: string;
  cta: string;
};

export default function SignsSection({ content }: { content: SignsContent }) {
  return (
    <section aria-labelledby="yd-signs-h" className="yd-signs-editorial relative bg-paper py-16 sm:py-20 xl:py-28">
      <div className="site-container yd-signs-layout">
        <div className="gs-fade"><h2 id="yd-signs-h" className="t-h2">{content.headline}</h2><p className="yd-signs-reassurance">{content.reassurance}</p><BookLink item="screening" className="ybtn ybtn-primary">{content.cta}<ArrowRight /></BookLink></div>
        <ul className="yd-sign-list gs-fade">{content.signs.map((sign,i) => <li key={sign}><span className="yd-sign-icon"><MaterialIcon name={signIcons[i]} gradientId={`yd-sign-gradient-${i}`} className="h-7 w-7" /></span><span>{sign}</span></li>)}</ul>
      </div>
    </section>
  );
}
