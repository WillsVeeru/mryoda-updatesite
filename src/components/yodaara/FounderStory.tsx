import IndiaTextPassages from "@/components/yodaara/IndiaTextPassages";
import MaterialIcon from "./MaterialIcon";
import Image from "next/image";
import { VideoDialog } from "./VideoDialog";

/* ---------- Founder story (India brief item 11, 2026-10-12) ----------
   Sudhakar's photo (the still from yodaara.com's founder block) on the left with a play mark; the
   eyebrow, headline, his quote verbatim, the attribution and "Watch the story" on the right. The photo
   and the button both open the founder video (YouTube, the link the user gave) in a dialog. */
export type FounderContent = {
  eyebrow: string;
  headline: string;
  quote: string;
  name: string;
  role: string;
  video: string;
  videoId: string;
  videoTitle: string;
};

export default function FounderStory({ content }: { content: FounderContent }) {
  return (
    <VideoDialog
      videoId={content.videoId}
      title={content.videoTitle}
      trigger={(play) => (
        <section aria-labelledby="yd-founder-h" className="yd-founder-editorial relative bg-paper py-16 sm:py-20 xl:py-28">
          <div className="site-container grid gap-8 lg:grid-cols-2 lg:items-center lg:gap-6">
            <button
              type="button"
              onClick={play}
              aria-label={`Play the video: ${content.videoTitle}`}
              className="gs-fade group relative block aspect-[16/10] overflow-hidden rounded-[24px] bg-ink text-left"
            >
              <Image
                src="/yodaara/images/founder-story.jpg"
                alt=""
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover object-[60%_center] transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
              <span aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0)_55%,rgba(0,0,0,.35))]" />
              {/* the play mark */}
              <span aria-hidden className="absolute bottom-5 left-5 grid h-14 w-14 place-items-center rounded-full bg-cream text-ink shadow-[0_14px_30px_-12px_rgba(0,0,0,.55)] transition-transform duration-300 group-hover:scale-105 sm:bottom-6 sm:left-6 sm:h-16 sm:w-16">
                <MaterialIcon name="play_arrow" className="h-6 w-6" />
              </span>
            </button>
            <div className="gs-fade">
              <p className="yd-section-eyebrow t-eyebrow">{content.eyebrow}</p>
              <h2 id="yd-founder-h" className="mt-4 text-balance t-h2 text-[clamp(28px,3.4vw,48px)]">
                {content.headline}
              </h2>
              <blockquote className="mt-6 text-[clamp(17px,1.5vw,21px)] font-medium leading-[1.6] text-ink">
                <IndiaTextPassages text={`\u201C${content.quote}\u201D`} />
              </blockquote>
              <p className="mt-6 text-[15px] text-ink-2 sm:text-[16px]">
                <span className="font-semibold text-ink">{content.name}</span>, {content.role}
              </p>
              <button type="button" onClick={play} className="ybtn ybtn-primary mt-8 max-sm:w-full">
                <MaterialIcon name="play_arrow" className="h-6 w-6" />
                {content.video}
              </button>
            </div>
          </div>
        </section>
      )}
    />
  );
}
