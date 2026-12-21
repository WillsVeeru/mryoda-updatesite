"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import gsap from "gsap";
import { Wrap } from "./Shared";
import { Check } from "./ui";
import type { ShopTest } from "@/lib/shop-data";

/* ============================================================
   Explore Tests · banner. A light card over the photo: the headline on
   top, a strip of frosted test cards drifting right-to-left beneath it,
   then the search bar (passed in as children so each region keeps
   its own filter logic). A small pause control sits in the bottom-right
   corner and stops the strip.
   ============================================================ */

const CARD_W = 340;
const GAP = 20;
const SPEED = 72; // px per second

/* a stable four-point sparkline per test, so server and client draw the same one */
function points(seed: string) {
  let h = 7;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return Array.from({ length: 4 }, (_, i) => {
    h = (h * 1103515245 + 12345) >>> 0;
    return 8 + ((h >>> (8 + i)) % 20);
  });
}
function Spark({ seed }: { seed: string }) {
  const ys = points(seed);
  const xs = [4, 32, 60, 88];
  return (
    <svg viewBox="0 0 92 36" className="h-8 w-[82px] shrink-0 text-white" aria-hidden>
      <polyline points={xs.map((x, i) => `${x},${ys[i]}`).join(" ")} fill="none" stroke="currentColor" strokeOpacity=".7" strokeWidth="1.5" strokeLinejoin="round" />
      {xs.map((x, i) => (
        <circle key={i} cx={x} cy={ys[i]} r="3.4" fill="currentColor" />
      ))}
    </svg>
  );
}

export const PauseIcon = ({ className = "h-4 w-4" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
    <rect x="6" y="5" width="4.2" height="14" rx="1.2" />
    <rect x="13.8" y="5" width="4.2" height="14" rx="1.2" />
  </svg>
);
export const PlayIcon = ({ className = "h-4 w-4" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
    <path d="M8 5.6v12.8c0 .9 1 1.5 1.8 1L19 12.9a1.1 1.1 0 0 0 0-1.8L9.8 4.6C9 4.1 8 4.7 8 5.6Z" />
  </svg>
);

function StripCard({ t, variant }: { t: ShopTest; variant: "spark" | "pill" }) {
  const n = t.markerCount ?? t.markers.length;
  return (
    <a
      href={t.href}
      className="group flex w-[340px] shrink-0 flex-col justify-between rounded-[20px] bg-[#0a1712]/[.24] p-5 text-white shadow-[0_18px_44px_-30px_rgba(10,23,18,.35)] backdrop-blur-2xl backdrop-saturate-[1.25] transition-colors duration-500 hover:bg-[#0a1712]/[.34] max-[600px]:w-[260px] max-[600px]:p-4"
    >
      <div className="flex items-center justify-between gap-5">
        <p className="min-w-0 t-title text-white">{t.consumerName ?? t.name}</p>
        {variant === "pill" && n > 0 ? (
          <span className="inline-flex shrink-0 items-center gap-2 rounded-full bg-white/20 px-3.5 py-1.5 t-chip whitespace-nowrap text-white">
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-white" />
            {n} {n === 1 ? "marker" : "markers"}
          </span>
        ) : (
          <Spark seed={t.slug} />
        )}
      </div>
      <p className="mt-4 inline-flex items-center gap-2 t-caption text-white/90">
        <span className="grid h-4 w-4 place-items-center rounded-full bg-white text-[#0a1712]">
          <Check className="h-2.5 w-2.5" />
        </span>
        {t.reportsIn ? `Reports in ${t.reportsIn}` : "Physician reviewed"}
      </p>
    </a>
  );
}

type CareBannerCard = { title: string; description: string; href: string };

export function ExploreBanner({ headline, accent, tests = [], careCards, backgroundImage = "/explore-bg.jpg", children }: { headline: string; accent: string; tests?: readonly ShopTest[]; careCards?: readonly CareBannerCard[]; backgroundImage?: string; children: ReactNode }) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const tweens = useRef<gsap.core.Tween[]>([]);
  const hover = useRef(false);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);

  /* the strip glides right-to-left forever */
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const track = trackRef.current;
    if (!track) return;
    const half = track.scrollWidth / 2;
    tweens.current = [gsap.to(track, { x: -half, duration: half / SPEED, ease: "none", repeat: -1 })];
    return () => {
      tweens.current.forEach((t) => t.kill());
      tweens.current = [];
    };
  }, [tests, careCards]);

  const apply = () => {
    const stop = pausedRef.current || hover.current;
    tweens.current.forEach((t) => (stop ? t.pause() : t.play()));
  };
  const toggle = () => {
    pausedRef.current = !pausedRef.current;
    setPaused(pausedRef.current);
    apply();
  };

  const cards = [...tests, ...tests];

  return (
    <section className="relative z-30 pt-4 max-[600px]:pt-3">
      <Wrap>
        <div className="relative rounded-[32px] max-[600px]:rounded-[24px]">
          {/* photo, clipped in its own layer so the search dropdown can overflow the card;
              a faint white wash at the foot keeps the search bar and pills clean */}
          <div aria-hidden className="absolute inset-0 overflow-hidden rounded-[32px] bg-[#eef4ef] max-[600px]:rounded-[24px]">
            <img src={backgroundImage} alt="" className="absolute inset-0 h-full w-full object-cover object-[left_center] max-[600px]:object-[62%_center]" />
            {/* the artwork steps back a little behind the search + pills */}
            <div className={careCards ? "absolute inset-0 bg-[linear-gradient(90deg,rgba(243,246,243,.92)_0%,rgba(243,246,243,.76)_30%,rgba(243,246,243,.16)_60%,transparent_80%)] max-[600px]:bg-[linear-gradient(180deg,rgba(243,246,243,.9)_0%,rgba(243,246,243,.52)_38%,transparent_72%)]" : "absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,.08)_0%,rgba(255,255,255,.04)_40%,rgba(255,255,255,.5)_100%)]"} />
          </div>

          <div className="relative flex flex-col px-12 pb-14 pt-14 max-[900px]:px-9 max-[900px]:pb-11 max-[900px]:pt-11 max-[600px]:px-5 max-[600px]:pb-8 max-[600px]:pt-8">
            {/* left-aligned so the headline sits on the sky and leaves the face clear */}
            <h1 className={`max-w-[600px] font-56 font-medium leading-[1.04] tracking-[-.03em] max-[900px]:font-40 max-[600px]:font-32 ${careCards ? "text-[#173d2c]" : "text-white [text-shadow:0_2px_24px_rgba(10,23,18,.25)]"}`}>
              {headline} <span className={careCards ? "text-[#275b41]" : "text-white/85"}>{accent}</span>
            </h1>

            {/* the strip runs edge to edge across the card, fading out at both ends */}
            <div
              className="relative -mx-12 mt-[184px] overflow-hidden max-[900px]:-mx-9 max-[900px]:mt-28 max-[600px]:-mx-5 max-[600px]:mt-14"
              aria-label={careCards ? "Doctor specialties" : "Popular tests"}
              onMouseEnter={() => {
                hover.current = true;
                apply();
              }}
              onMouseLeave={() => {
                hover.current = false;
                apply();
              }}
            >
              {/* edge fades sit over the strip; a mask here would cut the artwork out of the cards' backdrop */}
              <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 z-10 w-[6%] bg-[linear-gradient(90deg,rgba(255,255,255,.7),rgba(255,255,255,0))]" />
              <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 z-10 w-[6%] bg-[linear-gradient(270deg,rgba(255,255,255,.7),rgba(255,255,255,0))]" />
              <div ref={trackRef} className="flex w-max will-change-transform" style={{ gap: GAP, paddingLeft: GAP }}>
                {careCards ? [...careCards, ...careCards].map((card, i) => (
                  <div key={card.title + i} aria-hidden={i >= careCards.length} style={{ width: CARD_W }} className="flex max-[600px]:!w-[260px]">
                    <a href={card.href} tabIndex={i >= careCards.length ? -1 : undefined} className="flex h-[128px] w-full flex-col justify-between rounded-[20px] border border-[#d9e5dc] bg-[#f3f6f3]/95 p-5 text-[#123c2e] shadow-sm backdrop-blur-md transition-colors hover:bg-[#eaf2ec]">
                      <span className="text-[22px] font-medium leading-tight tracking-tight">{card.title}</span>
                      <span className="flex items-center justify-between gap-4 text-[14px] font-medium text-[#187236]">Find doctors <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></span>
                    </a>
                  </div>
                )) : cards.map((t, i) => (
                  <div key={t.slug + i} aria-hidden={i >= tests.length} style={{ width: CARD_W }} className="flex max-[600px]:!w-[260px]">
                    <StripCard t={t} variant={i % 3 === 1 ? "pill" : "spark"} />
                  </div>
                ))}
              </div>
            </div>

            {/* search + quick-filter pills, docked at the bottom */}
            <div className="mx-auto w-full max-w-[880px] pt-12 max-[600px]:pt-8">{children}</div>

            <button
              type="button"
              onClick={toggle}
              aria-label={paused ? "Play the card strip" : "Pause the card strip"}
              className="absolute bottom-14 right-12 grid h-11 w-11 place-items-center rounded-full border border-[#d9e2db] bg-white/[.62] text-ink backdrop-blur-md transition-colors hover:bg-white/90 max-[900px]:hidden"
            >
              {paused ? <PlayIcon /> : <PauseIcon />}
            </button>
          </div>
        </div>
      </Wrap>
    </section>
  );
}
