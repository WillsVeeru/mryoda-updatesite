"use client";

import { useEffect, useRef } from "react";

/**
 * Brand line loader — the green `line-loader.json` Lottie animation carried over
 * from the Mr Yoda My Health app. lottie-web is dynamically imported so it only
 * loads when a loader is actually shown (keeps it out of the initial page bundle),
 * and the animation itself is decorative, so any failure fails silent.
 *
 * `tint="white"` recolours every fill and stroke to white for dark or frosted
 * surfaces, keeping the original shade gradation as an alpha gradation (the
 * darkest green becomes solid white, the lightest a faint white), so the
 * animation's trail still reads.
 */
type LottieColorNode = { c: { k: unknown }; o?: { k: unknown } };

function whiten(data: unknown): unknown {
  const nodes: LottieColorNode[] = [];
  const walk = (o: unknown) => {
    if (!o || typeof o !== "object") return;
    const n = o as Record<string, unknown> & { ty?: string; c?: { k?: unknown } };
    if ((n.ty === "fl" || n.ty === "st") && n.c && Array.isArray(n.c.k) && typeof n.c.k[0] === "number") nodes.push(n as unknown as LottieColorNode);
    for (const k in n) walk(n[k]);
  };
  walk(data);
  if (!nodes.length) return data;
  const lum = (n: LottieColorNode) => {
    const [r, g, b] = n.c.k as number[];
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const ls = nodes.map(lum);
  const lo = Math.min(...ls);
  const hi = Math.max(...ls);
  nodes.forEach((n, i) => {
    const t = hi > lo ? (ls[i] - lo) / (hi - lo) : 0; // 0 = darkest (the head), 1 = lightest (the tail)
    const a = 1 - 0.72 * t;
    n.c.k = [1, 1, 1, 1];
    if (!n.o) return;
    if (typeof n.o.k === "number") n.o.k = n.o.k * a;
    else if (Array.isArray(n.o.k)) {
      for (const kf of n.o.k as { s?: unknown }[]) {
        if (Array.isArray(kf.s)) kf.s = (kf.s as number[]).map((v) => v * a);
      }
    }
  });
  return data;
}

export function LottieLoader({
  size = 132,
  className = "",
  src = "/lottie/line-loader.json",
  tint,
  onReady,
}: {
  size?: number;
  className?: string;
  src?: string;
  tint?: "white";
  onReady?: () => void; // fires once the animation is on screen
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let anim: { destroy: () => void; goToAndStop: (value: number, isFrame?: boolean) => void } | null = null;
    let cancelled = false;
    (async () => {
      try {
        const [{ default: lottie }, res] = await Promise.all([
          import("lottie-web"),
          fetch(src),
        ]);
        let animationData = await res.json();
        if (tint === "white") animationData = whiten(animationData);
        if (cancelled || !ref.current) return;
        /* reduced motion: a still frame of the mark instead of the loop */
        const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        anim = lottie.loadAnimation({
          container: ref.current,
          renderer: "svg",
          loop: !still,
          autoplay: !still,
          animationData,
        });
        if (still) anim.goToAndStop(Math.round(((animationData as { op?: number }).op ?? 60) * 0.35), true);
        onReady?.();
      } catch {
        /* loader is decorative — ignore failures */
      }
    })();
    return () => {
      cancelled = true;
      anim?.destroy();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src, tint]);

  return (
    <div
      ref={ref}
      role="status"
      aria-label="Loading"
      className={className}
      style={{ width: size, height: size }}
    />
  );
}
