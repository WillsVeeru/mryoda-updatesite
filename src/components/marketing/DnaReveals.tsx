"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import Reveal from "./Reveal";
import { Wrap, Section, Label } from "./Shared";

/* ============================================================
   DNA Decoder · What it reveals: a card carousel that steps one card
   right-to-left every few seconds, spotlighting the centre card. The
   centre card turns white, gains a caption pill above and an overview
   panel below; the others sit back in grey. Items are tripled so the
   loop never jumps. Hover pauses it; a click brings a card to centre.
   Image areas are placeholders for now.
   ============================================================ */

const ITEMS: readonly { title: string; copy: string; image?: string; imagePos?: string }[] = [
  {
    title: "Genetic disease risk",
    image: "/reveals/genetic-risk.jpg",
    imagePos: "object-[50%_58%]",
    copy: "See your inherited risk for conditions that run in families, the ones your family history only hints at. Hereditary cancers, inherited heart conditions, and more, flagged early enough to actually act on.",
  },
  {
    title: "Chronic disease risk",
    image: "/reveals/chronic-disease.jpg",
    imagePos: "object-[50%_35%]",
    copy: "Diabetes, heart disease, and other conditions that build slowly over years. Your genes carry clues about your risk long before any symptom does. Know now, not after a diagnosis.",
  },
  {
    title: "Knowing the right medicine",
    image: "/reveals/right-medicine.jpg",
    imagePos: "object-[50%_40%]",
    copy: "Discover how your body is built to handle 260+ medications, before you ever take them. Fewer bad reactions, less trial and error, for every prescription you’ll ever be given.",
  },
  {
    title: "Knowing the right food",
    image: "/reveals/right-food.jpg",
    imagePos: "object-[50%_60%]",
    copy: "How your body actually processes food: caffeine, carbs, salt, and the vitamins you’re most likely running low on. Eat for the genes you have, not a generic diet plan.",
  },
  {
    title: "Knowing the right workout",
    image: "/reveals/right-workout.jpg",
    imagePos: "object-[50%_55%]",
    copy: "How your body responds to exercise: recovery time, injury risk, and endurance potential. Train with your biology, not against it.",
  },
];

const N = ITEMS.length;
const COPIES = 3;
const HOLD_MS = 3400; // matches the reference: ~3.4s still, then a ~0.8s slide
const GAP = 42; // reference spacing between cards

export function WhatItReveals() {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [current, setCurrent] = useState(N); // start in the middle copy
  const pausedRef = useRef(false); // hover pauses without re-rendering
  const [restartKey, setRestartKey] = useState(0); // a click restarts the cadence
  const reduce = useRef(false);
  const currentRef = useRef(current); // live index for the resize handler
  useEffect(() => {
    currentRef.current = current;
  }, [current]);

  /* x that puts card `idx` in the centre of the viewport */
  const xFor = useCallback((idx: number) => {
    const vp = viewportRef.current;
    const track = trackRef.current;
    if (!vp || !track) return 0;
    const card = track.firstElementChild as HTMLElement | null;
    const w = card ? card.getBoundingClientRect().width : 377;
    return vp.clientWidth / 2 - (idx * (w + GAP) + w / 2);
  }, []);

  useEffect(() => {
    reduce.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const track = trackRef.current;
    if (!track) return;
    gsap.set(track, { x: xFor(currentRef.current) });
    const onResize = () => gsap.set(track, { x: xFor(currentRef.current) });
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* slide to the current card; after passing the middle copy, jump back silently */
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const tween = gsap.to(track, {
      x: xFor(current),
      duration: reduce.current ? 0 : 0.8,
      ease: "power3.out",
      overwrite: true,
      onComplete: () => {
        if (current >= 2 * N) {
          const wrapped = current - N;
          gsap.set(track, { x: xFor(wrapped) });
          setCurrent(wrapped);
        }
      },
    });
    return () => {
      tween.kill();
    };
  }, [current, xFor]);

  /* auto-advance on a steady beat; the silent rewind does not disturb it */
  useEffect(() => {
    if (reduce.current) return;
    const id = setInterval(() => {
      if (!pausedRef.current) setCurrent((c) => c + 1);
    }, HOLD_MS + 800);
    return () => clearInterval(id);
  }, [restartKey]);

  const cards = Array.from({ length: N * COPIES }, (_, idx) => ITEMS[idx % N]);

  return (
    <Section id="reveals" className="overflow-hidden bg-[#e6e6e6] !py-[clamp(72px,7vw,104px)]">
      <Wrap>
        <div className="max-w-[920px]">
          <Reveal variant="fade">
            <Label>What it reveals</Label>
          </Reveal>
          <Reveal as="h2" variant="words" className="mt-[18px] t-h2">
            One sample. Five answers that last a lifetime.
          </Reveal>
          <Reveal delay={120}>
            <p className="mt-6 max-w-[620px] t-lead">
              Most tests expire the moment you take them. This one doesn&apos;t, because your DNA doesn&apos;t. Here&apos;s what your report holds.
            </p>
          </Reveal>
        </div>
      </Wrap>

      {/* the carousel runs full-bleed; the centre card is the one in focus */}
      <div
        ref={viewportRef}
        className="relative mt-16 max-[600px]:mt-10"
        onMouseEnter={() => { pausedRef.current = true; }}
        onMouseLeave={() => { pausedRef.current = false; }}
      >
        {/* the caption stays put above the centre slot; only its counter changes */}
        <div className="mx-auto mb-2 flex h-12 w-[377px] max-w-[78vw] items-center justify-between rounded-xl bg-white px-[18px] t-label text-[16px]">
          <span>What it reveals</span>
          <span key={current % N} className="tabular-nums [animation:fadeIn_.4s_ease]">
            {String((current % N) + 1).padStart(2, "0")} / {String(N).padStart(2, "0")}
          </span>
        </div>
        <div ref={trackRef} className="flex items-start will-change-transform" style={{ gap: GAP }}>
          {cards.map((it, idx) => {
            const active = idx === current;
            return (
              <div key={idx} aria-hidden={idx < N || idx >= 2 * N} className="w-[377px] shrink-0 max-[600px]:w-[78vw]">
                {/* card */}
                <button
                  type="button"
                  onClick={() => { setCurrent(idx); setRestartKey((k) => k + 1); }}
                  aria-label={`Show ${it.title}`}
                  aria-current={active ? "true" : undefined}
                  className={`block w-full rounded-2xl p-4 text-left transition-[background-color,translate] duration-700 ease-[cubic-bezier(.22,.7,.3,1)] hover:translate-y-1.5 ${active ? "bg-white" : "bg-[#f1f1f1]"}`}
                >
                  {/* image slot: a photo where we have one, a placeholder otherwise; inactive cards sit back */}
                  <div className={`relative aspect-[344/310] w-full overflow-hidden rounded-xl transition-colors duration-500 ${active ? "bg-[#d9d9d9]" : "bg-[#e4e4e4]"}`}>
                    {it.image && (
                      <img
                        src={it.image}
                        alt=""
                        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${it.imagePos ?? "object-center"} ${active ? "opacity-100" : "opacity-45"}`}
                      />
                    )}
                  </div>
                  <p className={`mt-2 t-title-sm transition-colors duration-500 ${active ? "text-ink" : "text-ink-3"}`}>{it.title}</p>
                </button>
                {/* overview, centre card only */}
                <div
                  aria-hidden={!active}
                  className={`mt-2.5 rounded-2xl bg-white p-[18px] transition-[opacity,transform] duration-500 ${active ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-2 opacity-0"}`}
                >
                  <p className="t-eyebrow text-ink-3">Overview</p>
                  <p className="mt-2 t-secondary text-ink">{it.copy}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Section>
  );
}
