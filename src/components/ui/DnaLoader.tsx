"use client";

import { useEffect, useRef } from "react";

/**
 * Glowing DNA particle loader — a rotating double helix drawn from luminous
 * particles on a canvas, with connecting rungs and a field of drifting sparks.
 * Self-contained (no assets), DPR-aware, additive-blended for bloom, and it
 * honors prefers-reduced-motion by rendering a single static frame.
 */
export function DnaLoader({ width = 560, height = 230, className = "" }: { width?: number; height?: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // fit inside small viewports, keep the helix proportions
    const w = Math.min(width, Math.max(280, window.innerWidth - 48));
    const h = Math.round(height * (w / width));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx.scale(dpr, dpr);

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const N = 44; // particle pairs along the helix
    const margin = 26;
    const span = w - margin * 2;
    const midY = h / 2;
    const amp = h * 0.3;
    const twists = 2.2; // full turns across the span

    // ambient sparks rising slowly around the helix
    const sparks = Array.from({ length: 24 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 0.8 + Math.random() * 1.6,
      speed: 6 + Math.random() * 12, // px/s upward
      tw: Math.random() * Math.PI * 2,
    }));

    let raf = 0;
    const t0 = performance.now();

    const draw = (now: number) => {
      const t = reduce ? 0.9 : (now - t0) / 1000;
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter"; // additive: overlapping glows bloom

      // drifting sparks
      for (const s of sparks) {
        const twinkle = 0.3 + 0.3 * Math.sin(t * 2.2 + s.tw);
        let y = (s.y - t * s.speed) % h;
        if (y < 0) y += h;
        ctx.shadowColor = "rgba(87,196,110,.9)";
        ctx.shadowBlur = 10;
        ctx.fillStyle = `rgba(130,225,160,${twinkle * 0.35})`;
        ctx.beginPath();
        ctx.arc(s.x, y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      const phase = t * 1.7; // helix rotation
      for (let i = 0; i < N; i++) {
        const u = i / (N - 1);
        const x = margin + u * span;
        const a = u * Math.PI * 2 * twists + phase;
        const y1 = midY + Math.sin(a) * amp;
        const y2 = midY + Math.sin(a + Math.PI) * amp;
        const d1 = (Math.cos(a) + 1) / 2; // fake depth: 1 = front, 0 = back
        const d2 = 1 - d1;

        // base-pair rung every third step, fading with strand depth
        if (i % 3 === 1) {
          const g = ctx.createLinearGradient(x, y1, x, y2);
          g.addColorStop(0, `rgba(150,240,180,${0.08 + 0.22 * d1})`);
          g.addColorStop(1, `rgba(150,240,180,${0.08 + 0.22 * d2})`);
          ctx.shadowBlur = 0;
          ctx.strokeStyle = g;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(x, y1);
          ctx.lineTo(x, y2);
          ctx.stroke();
        }

        // the two strand particles: front ones larger, brighter, glowier
        for (const [y, d] of [
          [y1, d1],
          [y2, d2],
        ] as const) {
          const r = 1.5 + 2.7 * d;
          const glow = 6 + 16 * d;
          ctx.shadowColor = "rgba(87,196,110,.95)";
          ctx.shadowBlur = glow;
          ctx.fillStyle = `rgba(${Math.round(150 + 90 * d)},255,${Math.round(175 + 55 * d)},${0.3 + 0.65 * d})`;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (!reduce) raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [width, height]);

  return <canvas ref={ref} role="status" aria-label="Loading" className={className} />;
}
