"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type FocusEvent } from "react";
import { ArrowRight, Chevron } from "./ui";
import { PauseIcon, PlayIcon } from "./ExploreBanner";
import { Byline, CategoryChip, DraftChip, Meta } from "./blog-ui";
import type { Article } from "@/lib/blog-data";

/* ============================================================
   Popular stories: the three most-read articles as full-width
   slides that double as the blog's hero. Native scroll-snap
   gives swipe on phones; arrows, dots and keyboard drive it on
   desktop. Autoplay (~6s) rests while hovered, focused, off
   screen, in a hidden tab, when the visitor pauses it, or under
   prefers-reduced-motion; its clock restarts whenever a hold ends
   or the visitor scrolls the rail, so a slide is never yanked away
   right after an interaction.
   ============================================================ */

const AUTOPLAY_MS = 6000;
const ARROW = "grid h-11 w-11 place-items-center rounded-full border border-hair-strong bg-white text-ink transition-colors hover:bg-[#ecf7ee] disabled:opacity-40";

export function BlogHeroCarousel({ items }: { items: readonly Article[] }) {
  const railRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const indexRef = useRef(0);
  const [paused, setPaused] = useState(false);
  const [reduce, setReduce] = useState(false);
  const reduceRef = useRef(false);
  // reasons the autoplay is currently resting
  const hold = useRef({ user: false, hover: false, focus: false, offscreen: false, hidden: false, lastNav: 0 });
  const n = items.length;

  /* distance between slide starts (slides are full width plus the track gap) */
  const stride = () => {
    const el = railRef.current;
    if (!el) return 0;
    const slides = el.querySelectorAll<HTMLElement>("[data-slide]");
    return slides.length > 1 ? slides[1].offsetLeft - slides[0].offsetLeft : el.clientWidth;
  };

  /* restart the autoplay clock: the end of a hold or a manual scroll counts as fresh navigation */
  const rest = useCallback(() => {
    hold.current.lastNav = Date.now();
  }, []);

  const go = useCallback(
    (i: number, smooth = true) => {
      const el = railRef.current;
      if (!el || n === 0) return;
      const to = ((i % n) + n) % n;
      hold.current.lastNav = Date.now();
      el.scrollTo({ left: to * stride(), behavior: smooth && !reduceRef.current ? "smooth" : "auto" });
    },
    [n],
  );

  /* index follows the scroll position (swipe, arrows, autoplay all end up here);
     any scroll, including a swipe, restarts the autoplay clock */
  useEffect(() => {
    const el = railRef.current;
    if (!el) return;
    const onScroll = () => {
      rest();
      const s = stride();
      if (!s) return;
      const i = Math.max(0, Math.min(n - 1, Math.round(el.scrollLeft / s)));
      indexRef.current = i;
      setIndex(i);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    el.addEventListener("scrollend", rest);
    const onResize = () => go(indexRef.current, false);
    window.addEventListener("resize", onResize);
    return () => {
      el.removeEventListener("scroll", onScroll);
      el.removeEventListener("scrollend", rest);
      window.removeEventListener("resize", onResize);
    };
  }, [n, go, rest]);

  /* autoplay: one ticker that checks every rest condition */
  useEffect(() => {
    if (n < 2) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const applyMq = () => {
      reduceRef.current = mq.matches;
      setReduce(mq.matches);
    };
    applyMq();
    mq.addEventListener("change", applyMq);
    const onVis = () => {
      hold.current.hidden = document.visibilityState !== "visible";
      if (!hold.current.hidden) rest();
    };
    onVis();
    document.addEventListener("visibilitychange", onVis);
    const el = railRef.current;
    const io = new IntersectionObserver(
      ([e]) => {
        hold.current.offscreen = !e.isIntersecting;
        if (e.isIntersecting) rest();
      },
      { threshold: 0.25 },
    );
    if (el) io.observe(el);
    hold.current.lastNav = Date.now();
    const t = window.setInterval(() => {
      const h = hold.current;
      if (reduceRef.current || h.user || h.hover || h.focus || h.offscreen || h.hidden) return;
      if (Date.now() - h.lastNav < AUTOPLAY_MS - 250) return;
      go(indexRef.current + 1);
    }, 500);
    return () => {
      mq.removeEventListener("change", applyMq);
      document.removeEventListener("visibilitychange", onVis);
      io.disconnect();
      window.clearInterval(t);
    };
  }, [n, go, rest]);

  const toggle = () => {
    hold.current.user = !hold.current.user;
    if (!hold.current.user) rest();
    setPaused(hold.current.user);
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      go(indexRef.current + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(indexRef.current - 1);
    }
  };
  /* keyboard focus inside the carousel rests the autoplay; a mouse click on an arrow
     leaves focus on the button too, but that should not park the carousel for good */
  const onFocus = (e: FocusEvent<HTMLDivElement>) => {
    let visible = true;
    try {
      visible = (e.target as Element).matches(":focus-visible");
    } catch {
      /* older engines: treat every focus as keyboard focus */
    }
    hold.current.focus = visible;
  };
  const onBlur = (e: FocusEvent<HTMLDivElement>) => {
    if (wrapRef.current?.contains(e.relatedTarget as Node | null)) return;
    hold.current.focus = false;
    rest();
  };

  if (n === 0) return null;
  const playing = !reduce && !paused && n > 1;

  return (
    <div
      ref={wrapRef}
      onPointerEnter={() => {
        hold.current.hover = true;
      }}
      onPointerLeave={() => {
        hold.current.hover = false;
        rest();
      }}
      onFocus={onFocus}
      onBlur={onBlur}
      onKeyDown={onKey}
    >
      {/* heading row: the small eyebrow names the blog, the visible title is the page's H1 */}
      <div className="mb-6 flex items-end justify-between gap-6">
        <div>
          <span className="block t-eyebrow">The Mr Yoda blog</span>
          <h1 className="mt-2 t-h3">Popular stories</h1>
        </div>
        {n > 1 && (
          <div className="flex items-center gap-2">
            <span className="mr-1 t-chip tabular-nums max-[600px]:hidden" aria-hidden>
              {index + 1} / {n}
            </span>
            <button type="button" onClick={() => go(indexRef.current - 1)} aria-label="Previous story" className={`${ARROW} max-[600px]:hidden`}>
              <Chevron className="h-4 w-4 rotate-90" />
            </button>
            <button type="button" onClick={() => go(indexRef.current + 1)} aria-label="Next story" className={`${ARROW} max-[600px]:hidden`}>
              <Chevron className="h-4 w-4 -rotate-90" />
            </button>
            {!reduce && (
              <button
                type="button"
                onClick={toggle}
                aria-label={paused ? "Play" : "Pause"}
                aria-pressed={paused}
                className="grid h-11 w-11 place-items-center rounded-full bg-[#E9EEE9] text-ink transition-colors hover:bg-[#ecf7ee]"
              >
                {paused ? <PlayIcon className="h-4 w-4" /> : <PauseIcon className="h-4 w-4" />}
              </button>
            )}
          </div>
        )}
      </div>

      {/* track */}
      <div
        ref={railRef}
        data-lenis-prevent
        role="region"
        aria-roledescription="carousel"
        aria-label="Popular stories"
        aria-live={playing ? "off" : "polite"}
        className="flex snap-x snap-mandatory gap-6 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {items.map((a, i) => (
          /* off-screen slides leave the Tab order and the accessibility tree; only the current one is reachable */
          <article
            key={a.slug}
            data-slide
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${n}`}
            aria-hidden={i !== index || undefined}
            className="w-full shrink-0 snap-start"
          >
            <a
              href={`/blog/${a.slug}`}
              tabIndex={i === index ? undefined : -1}
              className="group grid h-full items-stretch overflow-hidden rounded-[28px] border border-hair-strong bg-card-2 md:grid-cols-[1.35fr_1fr]"
            >
              <div className="relative aspect-[16/10] overflow-hidden max-[900px]:aspect-[16/11] max-[600px]:aspect-[4/3]">
                <img
                  src={a.cover.src}
                  alt={a.cover.alt}
                  loading={i === 0 ? "eager" : "lazy"}
                  className={`absolute inset-0 h-full w-full object-cover transition-transform duration-[900ms] ease-[cubic-bezier(.22,.7,.3,1)] group-hover:scale-[1.045] ${a.cover.pos ?? "object-center"}`}
                />
              </div>
              <div className="flex flex-col justify-center p-10 max-[900px]:p-7 max-[600px]:p-6">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <CategoryChip category={a.category} />
                  <DraftChip article={a} />
                  <Meta article={a} />
                </div>
                <h2 className="mt-4 t-h3 transition-colors group-hover:text-accentink">{a.title}</h2>
                <p className="mt-4 t-lead">{a.dek}</p>
                <div className="mt-7 flex items-center justify-between gap-4 border-t border-hair pt-5">
                  <Byline reviewer={a.reviewer} />
                  <span className="inline-flex shrink-0 items-center gap-1.5 t-label text-accentink">
                    Read
                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-[3px]" />
                  </span>
                </div>
              </div>
            </a>
          </article>
        ))}
      </div>

      {/* dots: each 8px dot sits in a 24px-tall button padded to at least 24px wide (WCAG 2.5.8 target size) */}
      {n > 1 && (
        <div className="mt-3 flex items-center justify-center">
          {items.map((a, i) => {
            const on = i === index;
            return (
              <button key={a.slug} type="button" onClick={() => go(i)} aria-label={`Go to story ${i + 1}`} aria-current={on ? "true" : undefined} className="group/dot grid h-6 place-items-center px-2">
                <span aria-hidden className={`block h-2 rounded-full transition-[width,background-color] duration-300 ${on ? "w-7 bg-ink" : "w-2 bg-[#cfd6d0] group-hover/dot:bg-[#aab3ac]"}`} />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
