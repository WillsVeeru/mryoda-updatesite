"use client";

import Image from "next/image";
import Link from "next/link";
import BookLink from "./BookLink";
import { ArrowRight } from "@/components/marketing/ui";
import { handwritten } from "@/lib/yodaara/fonts";
import LineIcon from "./LineIcon";

/* ---------- India hero (Joey's India content, 2026-10-12; layout from the user's two references) ----------
   A light, warm hero: the copy in Poppins, a close-up of a child looking up fading into the cream, and a
   handwritten note (the reference's arcs and caps line were removed, user 2026-10-12). One reading
   order: headline (Joey dropped the eyebrow in his revised doc), subhead, what the booking includes as five icon tiles, then the two ways
   in, with the no-referral line under them. "Request a callback" floats as a glass pill at the bottom
   right instead (CallbackFloat, user 2026-10-12). Only the layout follows the reference: every colour is Yodaara's
   own (the brand gradient button, ink, cream, orange accents), user, 2026-10-12: "dont change brand
   colors".
   Desktop (xl, 1280 up): copy left, photo on the right 56%, five tiles in a row with short dividers.
   Small laptops (lg, 1024 to 1279): the same, with the copy at 55% and a smaller photo on the right.
   Tablets (sm to lg): the photo is a band on top, the copy below, tiles still in a row.
   Phone: the photo band with the child on the right and the note top left;
   the tiles as a two-column list with hairlines (the fifth spans the last row) and full-width buttons,
   as in the phone reference.
   Class hooks (gs-hero-*) are the ones HomeExperience's load-in and scroll motion already drive. */

export type HeroIndia = {
  headline: string;
  subline: string;
  chips: string[];
  primary: string;
  secondary: string;
  microcopy: string;
  note: string[];
};

/* the brand cream (--color-cream); the fades below are drawn in it so the photo melts into the page */
const CREAM = "#faf5ec";
const fade = (deg: number, from = "", to = "00") => `linear-gradient(${deg}deg, ${CREAM}${from} 0%, ${CREAM}${to} 100%)`;

/* the tiles' glyphs, in the order of the inclusions (shared set: LineIcon.tsx) */
const TILE_ICONS = ["flask", "nodes", "home", "counsellor", "calendar"];

function Heart({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 30" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M16 27C9 21.6 3.6 16.8 3.6 10.6 3.6 6.8 6.4 4 10 4c2.6 0 4.6 1.5 6 3.7C17.4 5.5 19.4 4 22 4c3.6 0 6.4 2.8 6.4 6.6 0 6.2-5.4 11-12.4 16.4z" />
    </svg>
  );
}

/* the tile borders on phones: a two-column list with inner hairlines only; the fifth tile spans the
   last row. From sm up the tiles are five equal cells (--tile wide) with the circle (--dot) and label
   centred in each, and the row is pulled left by half the spare cell width, so the first circle starts
   exactly on the copy's left edge, the circles are evenly spaced and the short dividers fall midway
   (user, 2026-10-12: "make sure the alignment"). */
function tileClass(i: number, count: number) {
  const last = i === count - 1 && count % 2 === 1;
  const phone = [
    i < count - (last ? 1 : 2) ? "max-sm:border-b" : "",
    !last && i % 2 === 0 ? "max-sm:border-r max-sm:pr-3" : "",
    !last && i % 2 === 1 ? "max-sm:pl-4" : "",
    last ? "max-sm:col-span-2" : "",
  ].join(" ");
  const divider = i > 0 ? "sm:before:absolute sm:before:left-0 sm:before:top-3 sm:before:h-12 sm:before:w-px sm:before:bg-line" : "";
  return `relative flex items-center gap-3.5 border-line py-4 text-left sm:flex-col sm:gap-0 sm:px-1 sm:py-0 sm:text-center ${phone} ${divider}`;
}

export default function IndiaHero({ hero }: { hero: HeroIndia }) {
  return (
    <section data-yd-hero-in className="gs-hero-section relative overflow-hidden text-ink xl:min-h-svh" style={{ backgroundColor: CREAM }}>
      {/* ---- the photo: right 56% on desktop; below lg a band on top with the child framed small and to
           the right (the frame keeps the photo's 4:5, so the child is never over-zoomed) ---- */}
      <div className="relative pt-14 sm:pt-20 lg:absolute lg:inset-y-0 lg:right-0 lg:w-[44%] lg:pt-0 xl:w-[56%]">
        {/* overflow-hidden: the load-in zooms the photo from 1.14 to 1; unclipped, its edge showed past the
            cream fade as a vertical line between the copy and the photo (user, 2026-10-12) */}
        <div className="gs-hero-frame relative ml-auto aspect-[4/5] w-[74%] overflow-hidden sm:mr-0 sm:w-[54%] lg:absolute lg:left-0 lg:right-0 lg:top-[16%] lg:w-auto xl:absolute xl:bottom-[-10%] xl:left-[10%] xl:right-0 xl:top-[6%] xl:mr-0 xl:w-auto xl:aspect-auto">
          <Image
            src="/yodaara/images/hero-child-in.jpg"
            alt="A young child looking up and smiling in soft window light"
            fill
            preload
            sizes="(min-width: 1280px) 50vw, 74vw"
            className="gs-hero-img object-cover object-[50%_10%]"
          />
          {/* the photo melts into the cream on every side but the right */}
          <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-[34%] xl:w-[40%]" style={{ background: `linear-gradient(90deg, ${CREAM} 0%, ${CREAM}cc 30%, ${CREAM}00 100%)` }} />
          <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[18%]" style={{ background: fade(180) }} />
          <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[30%] xl:h-[34%]" style={{ background: fade(0) }} />
        </div>

        {/* the handwritten note: top left on phones, top right from sm up */}
        <p className={`${handwritten.className} pointer-events-none absolute left-[20px] top-[92px] -rotate-[8deg] text-[23px] leading-[1.05] text-accentink sm:left-auto sm:right-[6%] sm:top-[16%] sm:text-right sm:text-[30px] xl:right-[5%] xl:top-[15%] xl:text-[clamp(28px,2.4vw,36px)]`}>
          {hero.note.map((line) => (
            <span key={line} className="block">{line}</span>
          ))}
          <Heart className="ml-[22%] mt-2 h-7 w-7 sm:ml-auto sm:mr-[12%] xl:h-8 xl:w-8" />
        </p>

      </div>

      {/* ---- the copy ---- */}
      <div className="gs-hero-copy site-container relative z-10 -mt-6 pb-14 sm:-mt-10 sm:pb-16 lg:mt-0 lg:pb-20 lg:pt-32 xl:flex xl:min-h-svh xl:flex-col xl:justify-center xl:pb-14 xl:pt-28">
        <div className="lg:max-w-[55%] xl:max-w-[min(720px,56%)]">
          <h1 className="gs-hero text-[clamp(26px,7vw,34px)] font-medium leading-[1.15] tracking-[-0.03em] text-ink sm:text-[clamp(38px,4.2vw,62px)] sm:leading-[1.07]">
            {hero.headline}
          </h1>
          <p className="gs-hero mt-4 max-w-[40rem] text-[16px] leading-[1.6] text-ink-soft sm:mt-6 sm:text-[clamp(17px,1.35vw,20px)] xl:mt-7">
            {hero.subline}
          </p>

          <ul aria-label="Included with the booking" className="gs-hero mt-5 grid grid-cols-2 sm:mt-8 sm:ml-[calc((var(--dot)-var(--tile))/2)] sm:grid-cols-[repeat(5,var(--tile))] sm:[--dot:60px] sm:[--tile:7rem] md:[--tile:8rem] lg:[--tile:6.4rem] xl:[--dot:66px] xl:[--tile:8.75rem]">
            {hero.chips.map((chip, i) => (
              <li key={chip} className={tileClass(i, hero.chips.length)}>
                <span className="grid h-[52px] w-[52px] shrink-0 place-items-center rounded-full bg-cream-deep text-accentink sm:h-[var(--dot)] sm:w-[var(--dot)]">
                  <LineIcon name={TILE_ICONS[i]} className="h-6 w-6 sm:h-[27px] sm:w-[27px]" />
                </span>
                <span className="text-[15px] font-medium leading-[1.35] text-ink sm:mt-3 sm:text-[14px] xl:text-[15px]">{chip}</span>
              </li>
            ))}
          </ul>

          <div className="gs-hero mt-7 flex flex-col gap-3 sm:mt-9 sm:flex-row sm:flex-wrap sm:items-center sm:gap-5">
            <Link href="/yodaara/panel/" className="ybtn ybtn-primary">
              {hero.primary}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <BookLink item="screening" className="ybtn ybtn-ghost">
              {hero.secondary}
            </BookLink>
          </div>
          <p className="gs-hero mt-4 text-center text-[13px] text-ink-soft sm:text-left sm:text-[14px]">{hero.microcopy}</p>

        </div>
      </div>
    </section>
  );
}
