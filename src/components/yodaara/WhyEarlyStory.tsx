"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// useLayoutEffect on the client, useEffect during SSR rendering
const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

type Step = { title: string; body: string };
/* India (Joey's India brief, item 8): the third chapter shows two age cards instead of the quote */
type AgeCard = { label: string; title: string; body: string };

// Chapter beats (timeline progress 0..1), aligned with the video narrative:
// 0-.20 child enters left · .20-.40 stops, looks up & waves · .40-.68 runs
// right · .68-.84 stops, smiles & blinks · .84-1 runs out right.
const BEATS = {
  titleIn: 0.01,
  titleOut: 0.15,
  bodyIn: 0.19,
  wordsAt: 0.22,
  wordsAmount: 0.22,
  bodyOut: 0.48,
  quoteIn: 0.53,
  quoteOut: 0.64,
  stepsIn: 0.67,
  steps: [
    { in: 0.68, out: 0.76 },
    { in: 0.79, out: 0.87 },
    { in: 0.9, out: null },
  ] as { in: number; out: number | null }[],
};
const STEP_SWITCH = [0.775, 0.885];
// The video reaches its final frame here and holds it until the unpin.
const VIDEO_END = 0.96;

export default function WhyEarlyStory({
  eyebrow,
  headline,
  body,
  body2,
  ages,
  steps,
}: {
  eyebrow: string;
  headline: string;
  body: string;
  body2?: string;
  ages?: AgeCard[];
  steps: Step[];
}) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useIsomorphicLayoutEffect(() => {
    const section = sectionRef.current;
    const video = videoRef.current;
    if (!section || !video) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      // Reduced motion: no pinning, natural flow, a single static video frame
      // (mid-run, where the child is centered and visible in any crop).
      mm.add("(prefers-reduced-motion: reduce)", () => {
        video.pause();
        const showFrame = () => {
          try {
            video.currentTime = (video.duration || 10) * 0.54;
          } catch {
            /* metadata not ready */
          }
        };
        if (video.readyState >= 1) showFrame();
        else video.addEventListener("loadedmetadata", showFrame, { once: true });
        return () => video.removeEventListener("loadedmetadata", showFrame);
      });

      mm.add(
        {
          motion: "(prefers-reduced-motion: no-preference)",
          small: "(max-width: 640px)",
        },
        (mmCtx) => {
        const { motion, small } = mmCtx.conditions as {
          motion: boolean;
          small: boolean;
        };
        if (!motion) return;
        section.dataset.pinned = "true";

        const words = gsap.utils.toArray<HTMLElement>(".story-word", section);
        const chapterTitle = section.querySelector(".story-ch-title");
        const chapterBody = section.querySelector(".story-ch-body");
        const chapterQuote = section.querySelector(".story-ch-quote");
        const chapterSteps = section.querySelector(".story-ch-steps");
        const stepEls = gsap.utils.toArray<HTMLElement>(".story-step", section);
        const rail = section.querySelector(".story-rail");
        const counterCurrent = section.querySelector(".story-counter-current");
        const counterWrap = section.querySelector(".story-counter");

        // Hold the first frame, paused, until the section is entered.
        video.pause();
        let videoDuration = 0;
        let targetTime = 0;
        const onMeta = () => {
          videoDuration = video.duration || 0;
          try {
            video.currentTime = 0;
          } catch {
            /* noop */
          }
        };
        if (video.readyState >= 1) onMeta();
        else video.addEventListener("loadedmetadata", onMeta, { once: true });

        // Smooth scrubbing: scroll only moves the target; a ticker eases the
        // playhead toward it and never issues a seek while one is pending —
        // stacked-up seeks are what make scrubbed video look jerky.
        const smoothSeek = () => {
          if (!videoDuration || video.seeking) return;
          const delta = targetTime - video.currentTime;
          const gap = Math.abs(delta);
          if (gap < 0.008) return;
          const next =
            gap < 0.06 ? targetTime : video.currentTime + delta * 0.24;
          try {
            video.currentTime = next;
          } catch {
            /* noop */
          }
        };
        gsap.ticker.add(smoothSeek);

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "+=375%",
            pin: true,
            scrub: 0.25,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              // Scroll only updates the seek target; the smoothSeek ticker
              // writes video.currentTime. No React state is touched in here.
              if (videoDuration) {
                const vp = Math.min(self.progress / VIDEO_END, 1);
                targetTime = Math.min(
                  vp * videoDuration,
                  Math.max(videoDuration - 0.05, 0)
                );
              }
              if (counterCurrent) {
                const step =
                  self.progress >= STEP_SWITCH[1]
                    ? 2
                    : self.progress >= STEP_SWITCH[0]
                      ? 1
                      : 0;
                const label = String(step + 1).padStart(2, "0");
                if (counterCurrent.textContent !== label) {
                  counterCurrent.textContent = label;
                }
              }
            },
          },
        });

        const inState = { opacity: 0, y: 56 };
        const enter = { opacity: 1, y: 0, duration: 0.05, ease: "power1.out" };
        const exitState = { opacity: 0, y: -56, duration: 0.05, ease: "power1.in" };

        if (chapterTitle) {
          tl.fromTo(
            chapterTitle,
            { opacity: 0, y: 44, scale: 0.97 },
            { opacity: 1, y: 0, scale: 1, duration: 0.06, ease: "power1.out" },
            BEATS.titleIn
          ).to(chapterTitle, { ...exitState }, BEATS.titleOut);
        }
        if (chapterBody) {
          tl.fromTo(chapterBody, inState, enter, BEATS.bodyIn).to(
            chapterBody,
            { ...exitState },
            BEATS.bodyOut
          );
        }
        if (words.length) {
          tl.fromTo(
            words,
            { opacity: 0.18 },
            { opacity: 1, duration: 0.04, stagger: { amount: BEATS.wordsAmount } },
            BEATS.wordsAt
          );
        }
        if (chapterQuote) {
          tl.fromTo(chapterQuote, inState, enter, BEATS.quoteIn).to(
            chapterQuote,
            { ...exitState },
            BEATS.quoteOut
          );
        }
        if (chapterSteps) {
          tl.fromTo(
            chapterSteps,
            { opacity: 0 },
            { opacity: 1, duration: 0.04 },
            BEATS.stepsIn
          );
        }
        stepEls.forEach((el, index) => {
          const beat = BEATS.steps[index] ?? BEATS.steps[BEATS.steps.length - 1];
          tl.fromTo(
            el,
            { opacity: 0, y: 64 },
            { opacity: 1, y: 0, duration: 0.05, ease: "power1.out" },
            beat.in
          );
          if (beat.out !== null) {
            tl.to(
              el,
              { opacity: 0, y: -64, duration: 0.045, ease: "power1.in" },
              beat.out
            );
          }
        });
        if (counterWrap) {
          tl.fromTo(counterWrap, { opacity: 0 }, { opacity: 1, duration: 0.04 }, BEATS.stepsIn);
        }
        if (rail) {
          tl.fromTo(rail, { scaleX: 0 }, { scaleX: 1, duration: 1, ease: "none" }, 0);
        }
        // On portrait crops, pan the video with the child: he holds the left
        // third until ~40%, runs to the right third by ~68%, then stays there.
        if (small) {
          tl.set(video, { objectPosition: "24% 78%" }, 0).to(
            video,
            { objectPosition: "76% 78%", duration: 0.28, ease: "none" },
            0.4
          );
        }
        // pad so beats map 1:1 to scroll progress
        tl.to({}, { duration: Math.max(0.001, 1 - tl.duration()) });

        return () => {
          gsap.ticker.remove(smoothSeek);
          video.removeEventListener("loadedmetadata", onMeta);
          section.removeAttribute("data-pinned");
        };
      }
      );
    }, section);

    return () => ctx.revert();
  }, []);

  const words = body.split(/\s+/);

  return (
    <section
      ref={sectionRef}
      className="early-matters-section relative overflow-clip text-ink"
    >
      {/* scroll-scrubbed animated background */}
      <video
        ref={videoRef}
        className="early-matters-video"
        muted
        playsInline
        preload="auto"
        aria-hidden="true"
        tabIndex={-1}
      >
        <source src="/yodaara/videos/running-boy.mp4" type="video/mp4" />
      </video>

      <div className="early-matters-content site-container relative z-[2]">
        {/* top chrome */}
        <div className="story-chrome-top flex items-center justify-between">
          <span className="inline-flex items-center t-eyebrow">
            {eyebrow}
          </span>
          <span className="story-hint t-eyebrow text-ink-3">
            Scroll to read
          </span>
        </div>

        {/* chapters — kept in the upper area so the running child stays clear */}
        <div className="story-stage">
          <div className="story-chapter story-ch-title">
            <h2 className="max-w-[640px] t-h2">
              {headline}
            </h2>
          </div>

          <div className="story-chapter story-ch-body">
            <p
              aria-label={body}
              className="story-body max-w-3xl text-[clamp(1.15rem,1.8vw,1.6rem)] font-medium leading-[1.6]"
            >
              <span aria-hidden>
                {words.map((word, index) => (
                  <span key={index} className="story-word">
                    {word}{" "}
                  </span>
                ))}
              </span>
            </p>
          </div>

          <div className="story-chapter story-ch-quote">
            {ages ? (
              <div className="grid max-w-4xl gap-6 sm:grid-cols-2 sm:gap-10">
                {ages.map((age) => (
                  <div key={age.title} className="border-l-2 border-orange py-1 pl-6">
                    <p className="t-eyebrow text-ink-3">{age.label}</p>
                    <h3 className="mt-2 t-title-lg">{age.title}</h3>
                    <p className="mt-3 text-[clamp(1rem,1.25vw,1.15rem)] leading-[1.6] text-ink-2">{age.body}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="font-editorial max-w-3xl border-l-2 border-orange py-1 pl-6 text-[clamp(1.3rem,2.3vw,2.05rem)] leading-[1.45] text-ink">
                {body2}
              </p>
            )}
          </div>

          <div className="story-chapter story-ch-steps">
            <ol className="story-steps">
              {steps.map((step, index) => (
                <li key={step.title} className="story-step">
                  <span aria-hidden className="story-ghost font-display">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="story-step-content relative w-full max-w-2xl">
                    <div className="story-step-head flex items-center gap-4">
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-orange font-display text-sm text-cream sm:h-12 sm:w-12">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="t-eyebrow text-ink-3">
                        Step {index + 1} of {steps.length}
                      </span>
                    </div>
                    <h3 className="mt-5 t-title-lg">
                      {step.title}
                    </h3>
                    <p className="mt-4 max-w-xl t-body">
                      {step.body}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* bottom chrome */}
        <div className="story-chrome-bottom items-center gap-5">
          <span className="h-px flex-1 overflow-hidden bg-ink/10">
            <span className="story-rail block h-full w-full origin-left bg-orange" />
          </span>
          <span
            aria-hidden
            className="story-counter min-w-16 text-right font-display text-lg font-medium text-ink-3"
          >
            <span className="story-counter-current text-orange">01</span> /{" "}
            {String(steps.length).padStart(2, "0")}
          </span>
        </div>
      </div>
    </section>
  );
}
