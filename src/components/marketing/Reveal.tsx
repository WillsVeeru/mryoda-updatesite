"use client";

import { useEffect, useLayoutEffect, useRef, type ElementType, type ReactNode } from "react";
import gsap from "gsap";

/**
 * Scroll reveal, GSAP-driven. Wrap any block and it eases in as it enters the
 * viewport: a slow rise on a power3 ease by default, or one of the variants.
 *
 * - `variant`   up (default) · fade · left · right · scale · words · image
 *               "words" splits a plain-string child into words that rise through
 *               a mask, one after another. "image" clip-reveals the block from the
 *               top edge while its first child settles from a gentle over-scale.
 * - `stagger`   animate the direct children one after another (seconds between).
 * - `parallax`  light scroll-linked drift (±n percent) across the block's travel.
 * - `immediate` play on mount instead of on scroll (hero intros).
 * - `delay`     milliseconds, kept from the old API.
 *
 * Blocks already inside the viewport on mount just show (no flash, no race);
 * everything is skipped for prefers-reduced-motion; distances shrink on phones.
 */
type Variant = "up" | "fade" | "left" | "right" | "scale" | "words" | "image";

interface RevealProps {
  children: ReactNode;
  delay?: number;
  as?: ElementType;
  className?: string;
  variant?: Variant;
  stagger?: number;
  parallax?: number;
  immediate?: boolean;
  [key: string]: unknown;
}

const isPhone = () => window.matchMedia("(max-width: 700px)").matches;

const fromVars = (variant: Variant, phone: boolean): gsap.TweenVars => {
  const d = phone ? 0.6 : 1;
  switch (variant) {
    case "fade":
      return { opacity: 0 };
    case "left":
      return { x: -44 * d, opacity: 0 };
    case "right":
      return { x: 44 * d, opacity: 0 };
    case "scale":
      return { scale: 0.94, opacity: 0 };
    case "words":
      return { yPercent: 110, opacity: 0 };
    case "image":
      return { clipPath: "inset(0% 0% 100% 0%)" };
    default:
      return { y: 44 * d, opacity: 0 };
  }
};

const TO: gsap.TweenVars = { x: 0, y: 0, yPercent: 0, opacity: 1, scale: 1, clipPath: "inset(0% 0% 0% 0%)" };

export default function Reveal({
  children,
  delay = 0,
  as: Tag = "div",
  className = "",
  variant = "up",
  stagger,
  parallax,
  immediate = false,
  ...rest
}: RevealProps) {
  const ref = useRef<HTMLElement | null>(null);
  const armed = useRef(false);

  const words = variant === "words" && typeof children === "string";
  const effective: Variant = variant === "words" && !words ? "up" : variant;

  const targetsOf = (el: HTMLElement) =>
    words ? el.querySelectorAll("[data-w]") : stagger ? el.children : el;

  /* decide synchronously, before paint, whether this block animates; if so hide it now */
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const inView = el.getBoundingClientRect().top < window.innerHeight;
    if (reduce || (inView && !immediate)) return;
    armed.current = true;
    gsap.set(targetsOf(el), fromVars(effective, isPhone()));
    if (effective === "image" && el.firstElementChild) gsap.set(el.firstElementChild, { scale: 1.1 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [immediate, stagger, effective, words]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const ctx = gsap.context(() => {});
    let cancelled = false;
    (async () => {
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      ctx.add(() => {
        if (armed.current) {
          const targets = targetsOf(el);
          const trigger = immediate ? {} : { scrollTrigger: { trigger: el, start: "top bottom", once: true } };
          gsap.to(targets, {
            ...TO,
            duration: words ? 0.9 : effective === "image" ? 1.05 : 0.85,
            ease: words ? "power4.out" : "power3.out",
            delay: delay / 1000,
            stagger: words ? 0.07 : stagger ?? 0,
            clearProps: effective === "image" ? "" : "all",
            ...trigger,
          });
          if (effective === "image" && el.firstElementChild) {
            gsap.to(el.firstElementChild, { scale: 1, duration: 1.3, ease: "power3.out", delay: delay / 1000, ...trigger });
          }
        }
        if (parallax && !isPhone()) {
          gsap.fromTo(
            el,
            { yPercent: -parallax },
            { yPercent: parallax, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 1.2 } },
          );
        }
      });
    })();
    return () => {
      cancelled = true;
      ctx.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [delay, immediate, stagger, words, effective, parallax]);

  return (
    <Tag ref={ref} className={className} {...rest}>
      {words
        ? (children as string).split(" ").map((w, i, arr) => (
            <span key={i} className="inline-block overflow-hidden pb-[.12em] -mb-[.12em] align-bottom">
              <span data-w className="inline-block">
                {w}
                {i < arr.length - 1 ? " " : ""}
              </span>
            </span>
          ))
        : children}
    </Tag>
  );
}
