"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

/* Small looping infographics for the DNA panel cards, one per panel, drawn in the brand greens.
   Markup is the resting state; GSAP loops from it and is skipped for reduced motion. */
const G = "#35B34A";
const G2 = "#8FD9A0";
const G3 = "#DDF0E2";

type Kind = "helix" | "skin" | "hair" | "nutrition" | "heart" | "scan" | "joint" | "kidney" | "glucose";

const KIND_BY_SLUG: Record<string, Kind> = {
  "dna-decoder-complete": "helix",
  dermacare: "skin",
  tricocare: "hair",
  nutrigenomics: "nutrition",
  "cardiovascular-dna": "heart",
  "cancer-genetics-dna": "scan",
  "rheumatology-dna": "joint",
  "nephrology-dna": "kidney",
  "diabetes-dna": "glucose",
};

const HELIX_RUNGS = [16, 40, 64, 88, 112, 136, 160];
const STRANDS = [50, 70, 90, 110, 130];
const BARS = [26, 44, 34, 52];
const SCAN_COLS = [30, 54, 78, 102, 126, 150];
const SCAN_ROWS = [22, 40, 58];

export function PanelGraphic({ slug, className = "" }: { slug: string; className?: string }) {
  const kind: Kind = KIND_BY_SLUG[slug] ?? "helix";
  const ref = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      switch (kind) {
        case "helix":
          /* rungs shrink and grow in sequence, reading as a slow rotation */
          gsap.fromTo("[data-g-rung]", { scaleX: 1 }, { scaleX: 0.08, duration: 1.1, ease: "sine.inOut", yoyo: true, repeat: -1, stagger: { each: 0.16, yoyo: true, repeat: -1 }, transformOrigin: "50% 50%" });
          break;
        case "skin":
          gsap.to("[data-g-rays]", { rotation: 360, duration: 22, ease: "none", repeat: -1, transformOrigin: "50% 50%" });
          gsap.fromTo("[data-g-layer]", { y: 0 }, { y: -3, duration: 1.8, ease: "sine.inOut", yoyo: true, repeat: -1, stagger: 0.25 });
          break;
        case "hair":
          gsap.fromTo("[data-g-strand]", { x: -4 }, { x: 4, duration: 1.7, ease: "sine.inOut", yoyo: true, repeat: -1, stagger: 0.18 });
          break;
        case "nutrition":
          gsap.fromTo("[data-g-bar]", { scaleY: 0.45 }, { scaleY: 1, duration: 1.5, ease: "sine.inOut", yoyo: true, repeat: -1, stagger: 0.22, transformOrigin: "50% 100%" });
          break;
        case "heart": {
          const path = el.querySelector<SVGPathElement>("[data-g-ecg]");
          if (path) {
            const len = path.getTotalLength();
            gsap.set(path, { strokeDasharray: len });
            gsap.timeline({ repeat: -1, repeatDelay: 0.3 })
              .fromTo(path, { strokeDashoffset: len }, { strokeDashoffset: 0, duration: 1.6, ease: "power1.inOut" })
              .to(path, { strokeDashoffset: -len, duration: 1.1, ease: "power1.in" }, "+=0.5");
          }
          break;
        }
        case "scan":
          /* a wave of attention sweeps the grid, column by column */
          gsap.fromTo("[data-g-cell]", { fill: G3, scale: 0.85 }, { fill: G, scale: 1, duration: 0.5, ease: "sine.inOut", yoyo: true, repeat: -1, repeatDelay: 1.2, stagger: { each: 0.12, from: "start", yoyo: true, repeat: -1, repeatDelay: 1.2 }, transformOrigin: "50% 50%" });
          break;
        case "joint":
          gsap.fromTo("[data-g-ring]", { scale: 0.5, opacity: 0.6 }, { scale: 1.9, opacity: 0, duration: 1.8, ease: "power1.out", repeat: -1, stagger: 0.6, transformOrigin: "50% 50%" });
          break;
        case "kidney":
          gsap.fromTo("[data-g-drop]", { y: -10, opacity: 0 }, { y: 22, opacity: 1, duration: 1.4, ease: "power1.in", repeat: -1, stagger: 0.45 });
          break;
        case "glucose": {
          const marker = el.querySelector<SVGCircleElement>("[data-g-marker]");
          const path = el.querySelector<SVGPathElement>("[data-g-curve]");
          if (marker && path) {
            const len = path.getTotalLength();
            const t = { v: 0 };
            gsap.to(t, {
              v: 1, duration: 4, ease: "none", repeat: -1,
              onUpdate: () => { const pt = path.getPointAtLength(t.v * len); marker.setAttribute("cx", String(pt.x)); marker.setAttribute("cy", String(pt.y)); },
            });
          }
          break;
        }
      }
    }, el);
    return () => ctx.revert();
  }, [kind]);

  const common = { viewBox: "0 0 180 80", className, "aria-hidden": true as const, ref };

  if (kind === "skin") {
    return (
      <svg {...common}>
        <g data-g-rays>
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i * Math.PI) / 4;
            return <line key={i} x1={48 + Math.cos(a) * 15} y1={30 + Math.sin(a) * 15} x2={48 + Math.cos(a) * 21} y2={30 + Math.sin(a) * 21} stroke={G2} strokeWidth="2" strokeLinecap="round" />;
          })}
        </g>
        <circle cx={48} cy={30} r={9} fill={G} />
        {[54, 62, 70].map((y, i) => (
          <path key={y} data-g-layer d={`M78 ${y} C 100 ${y - 8}, 124 ${y + 6}, 148 ${y - 4} S 168 ${y - 2}, 176 ${y}`} fill="none" stroke={i === 0 ? G : i === 1 ? G2 : G3} strokeWidth="2.5" strokeLinecap="round" />
        ))}
      </svg>
    );
  }
  if (kind === "hair") {
    return (
      <svg {...common}>
        {STRANDS.map((x, i) => (
          <path key={x} data-g-strand d={`M${x} 8 C ${x - 10} 30, ${x + 12} 46, ${x - 4} 74`} fill="none" stroke={i % 2 ? G2 : G} strokeWidth="2.5" strokeLinecap="round" />
        ))}
      </svg>
    );
  }
  if (kind === "nutrition") {
    return (
      <svg {...common}>
        {BARS.map((h, i) => (
          <rect key={i} data-g-bar x={46 + i * 26} y={68 - h} width={14} height={h} rx={7} fill={i === 1 || i === 3 ? G : G2} />
        ))}
        <line x1={38} y1={69} x2={150} y2={69} stroke={G3} strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === "heart") {
    const d = "M8 42 H52 L64 42 L72 18 L82 62 L92 42 H120 L128 34 L134 48 L140 42 H172";
    return (
      <svg {...common}>
        <path d={d} fill="none" stroke={G3} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <path data-g-ecg d={d} fill="none" stroke={G} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (kind === "scan") {
    return (
      <svg {...common}>
        {SCAN_ROWS.map((y) => SCAN_COLS.map((x) => <circle key={`${x}-${y}`} data-g-cell cx={x} cy={y} r={5} fill={G} />))}
      </svg>
    );
  }
  if (kind === "joint") {
    return (
      <svg {...common}>
        <path d="M30 26 C 60 22, 76 34, 90 40 S 122 52, 150 54" fill="none" stroke={G3} strokeWidth="10" strokeLinecap="round" />
        {[0, 1, 2].map((i) => <circle key={i} data-g-ring cx={90} cy={40} r={12} fill="none" stroke={G2} strokeWidth="2" />)}
        <circle cx={90} cy={40} r={7} fill={G} />
      </svg>
    );
  }
  if (kind === "kidney") {
    return (
      <svg {...common}>
        <path d="M70 20 C 52 20, 46 44, 58 56 C 66 64, 76 58, 84 62 C 100 70, 118 56, 118 40 C 118 26, 104 16, 92 20 C 84 23, 78 20, 70 20 Z" fill={G3} />
        {[76, 90, 104].map((x, i) => <circle key={x} data-g-drop cx={x} cy={26 + i * 4} r={3.5} fill={G} />)}
      </svg>
    );
  }
  if (kind === "glucose") {
    const d = "M8 50 C 30 50, 40 24, 60 26 S 92 60, 112 52 S 150 26, 172 34";
    return (
      <svg {...common}>
        <line x1={8} y1={40} x2={172} y2={40} stroke={G3} strokeWidth="1.5" strokeDasharray="3 4" strokeLinecap="round" />
        <path data-g-curve d={d} fill="none" stroke={G2} strokeWidth="2.5" strokeLinecap="round" />
        <circle data-g-marker cx={172} cy={34} r={5} fill={G} />
      </svg>
    );
  }
  /* helix: two crossing waves with rungs between them */
  return (
    <svg {...common}>
      <path d="M8 22 C 32 22, 32 58, 56 58 S 80 22, 104 22 S 128 58, 152 58 S 172 30, 176 26" fill="none" stroke={G} strokeWidth="2.5" strokeLinecap="round" />
      <path d="M8 58 C 32 58, 32 22, 56 22 S 80 58, 104 58 S 128 22, 152 22 S 172 50, 176 54" fill="none" stroke={G2} strokeWidth="2.5" strokeLinecap="round" />
      {HELIX_RUNGS.map((x) => (
        <line key={x} data-g-rung x1={x - 9} y1={40} x2={x + 9} y2={40} stroke={G3} strokeWidth="2.5" strokeLinecap="round" />
      ))}
    </svg>
  );
}

/* ---------- "What it reveals" graphics: one per report area, same palette and loop style ---------- */
export type RevealKind = "risk" | "meds" | "carrier" | "ancestry";
const ANCESTRY = [62, 22, 11, 5];
const MEDS: readonly [string, number, string][] = [["Standard", 118, G], ["Lower dose", 82, "#D7A24A"], ["Avoid", 46, "#9AA79E"]];

export function RevealGraphic({ kind, className = "" }: { kind: RevealKind; className?: string }) {
  const ref = useRef<SVGSVGElement | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      switch (kind) {
        case "risk": {
          /* the gauge sweeps to its reading, holds, and resets */
          const arc = el.querySelector<SVGCircleElement>("[data-g-arc]");
          if (arc) {
            const len = 2 * Math.PI * 30;
            gsap.set(arc, { strokeDasharray: len });
            gsap.timeline({ repeat: -1, repeatDelay: 0.4 })
              .fromTo(arc, { strokeDashoffset: len }, { strokeDashoffset: len * 0.28, duration: 1.6, ease: "power2.inOut" })
              .fromTo("[data-g-gauge-dot]", { scale: 0 }, { scale: 1, duration: 0.35, ease: "back.out(2)", transformOrigin: "50% 50%" }, "-=0.2")
              .to(arc, { strokeDashoffset: len, duration: 0.6, ease: "power2.in" }, "+=1.8")
              .to("[data-g-gauge-dot]", { scale: 0, duration: 0.25 }, "<");
          }
          break;
        }
        case "meds":
          gsap.fromTo("[data-g-med]", { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: "power2.out", stagger: 0.18, repeat: -1, repeatDelay: 1.8, yoyo: true, transformOrigin: "0% 50%" });
          break;
        case "carrier": {
          /* two markers travel from the parents down to the child, then the child pulses */
          const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.6 });
          tl.fromTo("[data-g-inherit-a]", { attr: { cx: 52, cy: 22 }, opacity: 0 }, { attr: { cx: 90, cy: 58 }, opacity: 1, duration: 1.2, ease: "power1.inOut" }, 0)
            .fromTo("[data-g-inherit-b]", { attr: { cx: 128, cy: 22 }, opacity: 0 }, { attr: { cx: 90, cy: 58 }, opacity: 1, duration: 1.2, ease: "power1.inOut" }, 0.15)
            .to(["[data-g-inherit-a]", "[data-g-inherit-b]"], { opacity: 0, duration: 0.2 }, 1.35)
            .fromTo("[data-g-child-ring]", { scale: 0.6, opacity: 0.7 }, { scale: 2.2, opacity: 0, duration: 1, ease: "power1.out", transformOrigin: "50% 50%" }, 1.3);
          break;
        }
        case "ancestry":
          gsap.fromTo("[data-g-anc]", { scaleX: 0 }, { scaleX: 1, duration: 1.1, ease: "power2.out", stagger: 0.14, repeat: -1, repeatDelay: 2, yoyo: true, transformOrigin: "0% 50%" });
          break;
      }
    }, el);
    return () => ctx.revert();
  }, [kind]);

  const common = { viewBox: "0 0 180 80", className, "aria-hidden": true as const, ref };

  if (kind === "risk") {
    return (
      <svg {...common}>
        <circle cx={90} cy={44} r={30} fill="none" stroke={G3} strokeWidth="6" />
        <circle data-g-arc cx={90} cy={44} r={30} fill="none" stroke={G} strokeWidth="6" strokeLinecap="round" transform="rotate(-90 90 44)" />
        <circle data-g-gauge-dot cx={90} cy={44} r={5} fill={G} />
      </svg>
    );
  }
  if (kind === "meds") {
    return (
      <svg {...common}>
        {MEDS.map(([label, w, color], i) => (
          <g key={label}>
            <rect x={30} y={16 + i * 20} width={120} height={10} rx={5} fill={G3} />
            <rect data-g-med x={30} y={16 + i * 20} width={w} height={10} rx={5} fill={color} />
          </g>
        ))}
      </svg>
    );
  }
  if (kind === "carrier") {
    return (
      <svg {...common}>
        <line x1={52} y1={22} x2={90} y2={58} stroke={G3} strokeWidth="2" strokeLinecap="round" />
        <line x1={128} y1={22} x2={90} y2={58} stroke={G3} strokeWidth="2" strokeLinecap="round" />
        <circle cx={52} cy={22} r={9} fill="none" stroke={G2} strokeWidth="2.5" />
        <circle cx={128} cy={22} r={9} fill="none" stroke={G2} strokeWidth="2.5" />
        <circle data-g-child-ring cx={90} cy={58} r={9} fill="none" stroke={G} strokeWidth="1.5" opacity={0} />
        <circle cx={90} cy={58} r={9} fill={G} />
        <circle data-g-inherit-a cx={90} cy={58} r={3.5} fill={G} opacity={0} />
        <circle data-g-inherit-b cx={90} cy={58} r={3.5} fill={G} opacity={0} />
      </svg>
    );
  }
  return (
    <svg {...common}>
      {ANCESTRY.map((pct, i) => (
        <g key={pct}>
          <rect x={30} y={10 + i * 17} width={120} height={8} rx={4} fill={G3} />
          <rect data-g-anc x={30} y={10 + i * 17} width={(120 * pct) / 100} height={8} rx={4} fill={i === 0 ? G : G2} />
        </g>
      ))}
    </svg>
  );
}
