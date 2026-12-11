"use client";

import { useEffect, useRef } from "react";

/**
 * A decorative Lottie animation from public/lottie/iconscout/, synced from IconScout by
 * scripts/iconscout-lottie.mjs (npm run lottie). Pass the `src` from a set's index
 * (src/lib/generated/*-lottie.json). lottie-web is dynamically imported so it stays out of the
 * initial bundle; the animation runs while on screen (`play="view"`), while its hover target is
 * hovered (`play="hover"`: the element itself, or the nearest `[data-lottie-hover]` ancestor, so
 * a whole card can drive its icon) or always. A hovered icon finishes its cycle when the pointer
 * leaves, then rests on its first frame. Visitors who prefer reduced motion get a still frame.
 * `tint="brand"` recolours every fill and stroke onto the site's greens (dark → light by the
 * original luminance; near-white fills are kept so cut-outs stay cut-outs), so icons from
 * different IconScout packs read as one set. Decorative by default (aria-hidden); pass `label`
 * to expose it as an image. Failures fail silent: the layout keeps its box, nothing else.
 */
type Anim = {
  destroy: () => void;
  play: () => void;
  pause: () => void;
  goToAndStop: (value: number, isFrame?: boolean) => void;
  setSpeed: (speed: number) => void;
  addEventListener: (name: string, cb: () => void) => void;
  removeEventListener: (name: string, cb: () => void) => void;
  loop: boolean;
  totalFrames: number;
};

/* the brand ramp the card icons use, darkest first */
const BRAND: [number, number, number][] = [
  [0x12 / 255, 0x35 / 255, 0x27 / 255],
  [0x2a / 255, 0xa3 / 255, 0x47 / 255],
  [0x4e / 255, 0xd0 / 255, 0x6a / 255],
];
const ACCENT: [number, number, number] = [0x15 / 255, 0x69 / 255, 0x2f / 255];
const mix = (a: number[], b: number[], t: number) => a.map((v, i) => v + (b[i] - v) * t);
const ramp = (t: number) => (t < 0.5 ? mix(BRAND[0], BRAND[1], t * 2) : mix(BRAND[1], BRAND[2], (t - 0.5) * 2));
const lum = ([r, g, b]: number[]) => 0.2126 * r + 0.7152 * g + 0.0722 * b;

type ColorNode = { ty: string; c: { k: unknown } };
function tintBrand(data: unknown): unknown {
  const nodes: ColorNode[] = [];
  const walk = (o: unknown) => {
    if (!o || typeof o !== "object") return;
    const n = o as Record<string, unknown> & { ty?: string; c?: { k?: unknown } };
    if ((n.ty === "fl" || n.ty === "st") && n.c && n.c.k !== undefined) nodes.push(n as unknown as ColorNode);
    for (const k in n) walk(n[k]);
  };
  walk(data);
  /* every colour the icon uses, static or keyframed, so the ramp spans the whole icon */
  const colors: number[][] = [];
  const each = (n: ColorNode, fn: (c: number[]) => number[]) => {
    const k = n.c.k;
    if (Array.isArray(k) && typeof k[0] === "number") n.c.k = fn(k as number[]);
    else if (Array.isArray(k)) for (const kf of k as { s?: unknown; e?: unknown }[]) {
      if (Array.isArray(kf.s) && typeof kf.s[0] === "number") kf.s = fn(kf.s as number[]);
      if (Array.isArray(kf.e) && typeof kf.e[0] === "number") kf.e = fn(kf.e as number[]);
    }
  };
  for (const n of nodes) each(n, (c) => { colors.push(c); return c; });
  const keep = (c: number[]) => lum(c) > 0.93; // white and near-white: masks and cut-outs
  const ls = colors.filter((c) => !keep(c)).map(lum);
  if (!ls.length) return data;
  const lo = Math.min(...ls);
  const hi = Math.max(...ls);
  for (const n of nodes) each(n, (c) => {
    if (keep(c)) return c;
    const t = hi > lo ? (lum(c) - lo) / (hi - lo) : -1;
    const [r, g, b] = t < 0 ? ACCENT : ramp(t);
    return [r, g, b, c[3] ?? 1];
  });
  return data;
}

export function LottieAnimation({
  src,
  className = "",
  play = "view",
  loop = true,
  speed = 1,
  tint,
  label,
}: {
  src: string;
  className?: string;
  play?: "view" | "hover" | "always";
  loop?: boolean;
  speed?: number;
  tint?: "brand";
  label?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !src) return;
    let anim: Anim | null = null;
    let cancelled = false;
    let io: IntersectionObserver | null = null;
    let target: Element | null = null;
    /* hover: play looped while over the target; on leave finish the current cycle, then rest */
    const onComplete = () => { if (anim) { anim.goToAndStop(0, true); anim.loop = loop; } };
    const onEnter = () => { if (anim) { anim.loop = loop; anim.play(); } };
    const onLeave = () => { if (anim) anim.loop = false; };
    (async () => {
      try {
        const [{ default: lottie }, res] = await Promise.all([import("lottie-web"), fetch(src)]);
        let animationData = await res.json();
        if (tint === "brand") animationData = tintBrand(animationData);
        if (cancelled || !ref.current) return;
        const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        anim = lottie.loadAnimation({ container: el, renderer: "svg", loop, autoplay: false, animationData }) as unknown as Anim;
        anim.setSpeed(speed);
        if (still) {
          anim.goToAndStop(Math.round(anim.totalFrames * 0.35), true);
          return;
        }
        if (play === "always") anim.play();
        else if (play === "hover") {
          anim.goToAndStop(0, true);
          anim.addEventListener("complete", onComplete);
          target = el.closest("[data-lottie-hover]") ?? el;
          target.addEventListener("pointerenter", onEnter);
          target.addEventListener("pointerleave", onLeave);
        } else {
          io = new IntersectionObserver(([e]) => (e.isIntersecting ? anim?.play() : anim?.pause()), { threshold: 0.2 });
          io.observe(el);
        }
      } catch {
        /* decorative: ignore */
      }
    })();
    return () => {
      cancelled = true;
      io?.disconnect();
      target?.removeEventListener("pointerenter", onEnter);
      target?.removeEventListener("pointerleave", onLeave);
      anim?.removeEventListener("complete", onComplete);
      anim?.destroy();
    };
  }, [src, play, loop, speed, tint]);

  return <div ref={ref} className={className} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} />;
}
