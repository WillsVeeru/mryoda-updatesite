"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

/* ============================================================
   MedMatch · "What it costs" infographics. Three small looping SVG
   animations in brand greens on white: Time is a dial whose sweep keeps
   restarting, Money a bar chart that keeps growing, Health a pulse line
   that keeps redrawing. Everything renders in its starting state, so the
   loops begin without a jump; reduced motion is shown the finished frame.
   ============================================================ */

export type CostKind = "time" | "money" | "health";

const INK = "#15692F";
const BRAND = "#35B34A";
const TRACK = "rgba(21,105,47,.14)";
const DIAL_R = 58;
const DIAL_LEN = +(2 * Math.PI * DIAL_R).toFixed(2);
const BARS = [38, 58, 74, 96, 122];
const PULSE_D = "M30 100 H96 l10 -14 l10 14 h18 l12 -40 l12 66 l10 -26 h20 l10 -12 l10 12 H270";
const f = (v: number) => v.toFixed(2); // fixed strings: identical on server and client

export function CostGraphic({ kind }: { kind: CostKind }) {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = ref.current;
    if (!svg) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = gsap.context(() => {
      if (kind === "time") {
        if (still) {
          gsap.set("[data-arc]", { strokeDashoffset: DIAL_LEN * 0.3 });
          gsap.set("[data-hand]", { rotation: 252, svgOrigin: "150 100" });
          return;
        }
        /* sweep: hand and arc advance together for 300°, then the "switch": the arc
           lifts away while the hand completes the turn, and the sweep starts again */
        const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.5, defaults: { ease: "none" } });
        tl.fromTo("[data-hand]", { rotation: 0 }, { rotation: 300, duration: 3.6, svgOrigin: "150 100" }, 0)
          .fromTo("[data-arc]", { strokeDashoffset: DIAL_LEN, opacity: 1 }, { strokeDashoffset: DIAL_LEN * (1 - 300 / 360), duration: 3.6 }, 0)
          .to("[data-hand]", { rotation: 360, duration: 0.6, ease: "power3.inOut", svgOrigin: "150 100" }, 3.6)
          .to("[data-arc]", { opacity: 0, duration: 0.45, ease: "power2.out" }, 3.6)
          .fromTo("[data-ping]", { scale: 0.7, opacity: 0.6 }, { scale: 1.6, opacity: 0, duration: 0.9, ease: "power2.out", svgOrigin: "150 100", immediateRender: false }, 3.6);
      }
      if (kind === "money") {
        if (still) {
          gsap.set("[data-bar]", { scaleY: 1, transformOrigin: "50% 100%" });
          gsap.set("[data-line]", { strokeDashoffset: 0 });
          gsap.set("[data-dot]", { opacity: 1 });
          return;
        }
        /* rise one after another with the trend line and its markers, hold, then settle
           back down in reverse order, ready to grow again */
        gsap.set("[data-bar]", { scaleY: 0.08, transformOrigin: "50% 100%" });
        gsap.set("[data-dot]", { opacity: 0 });
        const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.45 });
        tl.to("[data-bar]", { scaleY: 1, duration: 0.9, ease: "power3.out", stagger: 0.26 }, 0)
          .to("[data-line]", { strokeDashoffset: 0, duration: 1.9, ease: "power1.inOut" }, 0.15)
          .to("[data-dot]", { opacity: 1, duration: 0.3, stagger: 0.26 }, 0.5)
          .to({}, { duration: 1.1 })
          .to("[data-dot]", { opacity: 0, duration: 0.25, stagger: { each: 0.06, from: "end" } })
          .to("[data-line]", { strokeDashoffset: 420, duration: 0.7, ease: "power2.inOut" }, "<")
          .to("[data-bar]", { scaleY: 0.08, duration: 0.6, ease: "power2.inOut", stagger: { each: 0.06, from: "end" } }, "<0.1");
      }
      if (kind === "health") {
        const path = svg.querySelector<SVGPathElement>("[data-pulse]");
        const head = svg.querySelector<SVGCircleElement>("[data-head]");
        if (!path) return;
        const len = path.getTotalLength();
        if (still) {
          gsap.set(path, { strokeDasharray: len, strokeDashoffset: 0 });
          return;
        }
        /* the line draws itself with a glowing head riding its tip, beats at the peak,
           then dissolves and draws again */
        gsap.set(path, { strokeDasharray: len, strokeDashoffset: len, opacity: 1 });
        const prog = { t: 0 };
        const place = () => {
          if (!head) return;
          const pt = path.getPointAtLength(prog.t * len);
          head.setAttribute("cx", f(pt.x));
          head.setAttribute("cy", f(pt.y));
        };
        place();
        const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.6 });
        tl.to(prog, { t: 1, duration: 2.6, ease: "power1.inOut", onUpdate: place }, 0)
          .to(path, { strokeDashoffset: 0, duration: 2.6, ease: "power1.inOut" }, 0)
          .fromTo("[data-head]", { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0)
          .fromTo("[data-beat]", { scale: 0.5, opacity: 0.7 }, { scale: 2.4, opacity: 0, duration: 1, ease: "power2.out", svgOrigin: "150 60", immediateRender: false }, 1.3)
          .to("[data-head]", { opacity: 0, duration: 0.3 }, 2.4)
          .to(path, { opacity: 0, duration: 0.55, ease: "power2.in" }, 2.9)
          .set(path, { strokeDashoffset: len })
          .set(path, { opacity: 1 });
      }
    }, svg);
    return () => ctx.revert();
  }, [kind]);

  const common = { ref, viewBox: "0 0 300 200", className: "h-full w-full", "aria-hidden": true as const };

  if (kind === "time") {
    return (
      <svg {...common}>
        <circle cx="150" cy="100" r={DIAL_R} fill="none" stroke={TRACK} strokeWidth="6" />
        <circle data-arc cx="150" cy="100" r={DIAL_R} fill="none" stroke={BRAND} strokeWidth="6" strokeLinecap="round" strokeDasharray={DIAL_LEN} strokeDashoffset={DIAL_LEN} transform="rotate(-90 150 100)" />
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2;
          const r1 = 68, r2 = i % 3 === 0 ? 76 : 73;
          return <line key={i} x1={f(150 + Math.sin(a) * r1)} y1={f(100 - Math.cos(a) * r1)} x2={f(150 + Math.sin(a) * r2)} y2={f(100 - Math.cos(a) * r2)} stroke={INK} strokeOpacity={i % 3 === 0 ? 0.55 : 0.28} strokeWidth="2" strokeLinecap="round" />;
        })}
        <circle data-ping cx="150" cy="100" r={DIAL_R} fill="none" stroke={BRAND} strokeWidth="2" opacity="0" />
        <line data-hand x1="150" y1="100" x2="150" y2="52" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="150" cy="100" r="4.5" fill={INK} />
      </svg>
    );
  }
  if (kind === "money") {
    return (
      <svg {...common}>
        <line x1="40" y1="156" x2="260" y2="156" stroke={TRACK} strokeWidth="2" />
        {BARS.map((h, i) => (
          <rect key={i} data-bar x={56 + i * 40} y={156 - h} width="22" height={h} rx="6" fill={i === BARS.length - 1 ? BRAND : INK} fillOpacity={i === BARS.length - 1 ? 1 : 0.22 + i * 0.16} />
        ))}
        <polyline data-line points={BARS.map((h, i) => `${67 + i * 40},${148 - h}`).join(" ")} fill="none" stroke={BRAND} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="420" strokeDashoffset="420" />
        {BARS.map((h, i) => (
          <circle key={i} data-dot cx={67 + i * 40} cy={148 - h} r="4" fill="#fff" stroke={BRAND} strokeWidth="2.5" opacity="0" />
        ))}
      </svg>
    );
  }
  return (
    <svg {...common}>
      <line x1="30" y1="100" x2="270" y2="100" stroke={TRACK} strokeWidth="2" strokeDasharray="4 6" />
      <path data-pulse d={PULSE_D} fill="none" stroke={BRAND} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle data-beat cx="150" cy="60" r="10" fill="none" stroke={BRAND} strokeWidth="2" opacity="0" />
      <circle data-head cx="30" cy="100" r="5" fill={BRAND} opacity="0" />
    </svg>
  );
}
