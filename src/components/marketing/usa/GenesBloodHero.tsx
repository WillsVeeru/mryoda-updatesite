"use client";

import { Fragment, useEffect, useRef } from "react";
import { ArrowRight } from "../ui";
import type { StreamlineIcon } from "./TestPackages";
import metricIcons from "@/lib/generated/usa-card-metric-icons.json";
import accountIcons from "@/lib/generated/account-icons.json";

/* ---------- Home hero: "See it coming. Catch it starting." (Joey's brief, Teams 16 Oct 2026) ----------
   Content and timeline logic from Joey's brief; the look from the user's 16 Oct style reference, a sculptural
   infographic: solid gradient volumes with a fine dot grid, a thin glowing line riding each top edge, a
   straight-cut side, outlined icon badges on long hairline leaders, and a ticked instrument axis, set on a light
   stage (user, 16 Oct: "no black bg").
   Here the genes wall (deep green → mint) stands from birth at a raised level, the risk is there early; the
   blood wall (plum → rose) stands low and level through the silent years, in front, then rises; where it reaches
   the genes wall is "Caught early", and from there one mint wall carries on. Nothing was added to or taken
   from the brief's copy; the badges carry its four labels.
   Motion is the brief's: desktop plays the timeline once, then the pointer scrubs it back and forth; phones and
   other no-hover screens loop it, 9 s of animation and a 2.5 s hold on the final state; reduced motion shows the
   final state. The join line stays put throughout. Phones get their own drawing so the labels stay legible.
   (Same day, dropped: a "Matiz" hue-timeline restyle, a flat minimal pass, and a light translucent-ribbon pass
   that "did not match the reference at all".)
   19 Oct (user: "add the model image that existed previously, show this graph and all, but those gradients should
   be the background image, blurred"; picked "photo + glass graph"; then "instead of the face image use this kind of
   wide image, her placement based on the data on top of it"): a wide sky photograph with her on the right fills the
   stage, placed so her face sits clear of the words and the walls (right of the headline, over the end of the
   timeline). Each wall is frosted glass over it: a pre-blurred copy of the same photo, laid exactly over the real
   one and clipped to the wall, under a light tint of the wall's own colours.
   21 Oct (Joey's V2 notes: "make the person behind the graph. Bigger, warmer and clearly Indian, with the genes and
   bloodlines flowing through her"): a person large behind the graph, the walls crossing her; the button names what you
   join ("Get Initial Membership · ₹999/year", as in the My Health section). The user kept the centred layout and a
   light, airy photo: an Indian woman by a window at home, centred between the words and the walls. */

const ICONS = { ...(metricIcons as Record<string, StreamlineIcon>), ...(accountIcons as Record<string, StreamlineIcon>) };
const DNA = ICONS["Genes"];
const DROP = ICONS["Blood tests"];

const STAGE = "#f7f9f5";
const INK = "#1d241f";
/* both walls stay saturated to their far end, so they hold their shape on the light stage */
const GENES = { stops: ["#1f5636", "#2f7446", "#4f9a62", "#7cc08b", "#a9dcb3"], edge: "#ecfaee", node: "#2f7446" };
const BLOOD = { stops: ["#4a1b3a", "#7a3457", "#a34d6c", "#c96f8b", "#e4a0b4"], edge: "#ffe3ea", node: "#8e4259" };
const CATCH = "#2a8a3e";

const LOOP_MS = 9000;
const HOLD_MS = 2500;
const INTRO_MS = 5200;

/* the opening, one beat after another (user, 21 Oct, after Joey's in-person notes: "more cinematic, reveal one after
   other, more watchable instead of all the text at a time, more depth"), in seconds from the first paint: the photo
   comes up out of a light veil while it settles from a slight zoom; the headline rises word by word, one sentence and
   then the other; the subline; the drawing; the timeline plays; the join row arrives as genes and blood meet. CSS
   runs the words and fades (so the page still shows everything if the script never runs), the script runs the photo
   (its frosted copy inside the walls has to move with it) and the timeline. Reduced motion, or a scroll, a tap or a
   key before the end, shows everything at once. */
const BEAT = { veil: 1.8, line1: 0.35, line2: 0.95, word: 0.09, sub: 1.65, graph: 2.15, timeline: 2.6, row: 6.1 };
/* depth: the photo settles from this zoom; on scroll it drifts slower than the words and the walls, and grows a little;
   on laptops it leans away from the pointer */
const DEPTH = { intro: 1.1, base: 1.035, introMs: 2800, scrollZoom: 0.07, scrollDrift: 0.3, words: 90, graph: 36, lean: 12 };

/* the walls' top edges in timeline units: u runs 0 → 1 across the years, v 0 → 1 from the top of the drawing
   down to the timeline. One set of shapes, scaled into each drawing, so the leaders always land on an edge. */
type Pt = [number, number];
type Edge = { start: Pt; curves: [Pt, Pt, Pt][] };
const GENES_EDGE: Edge = {
  start: [0, 0.2],
  curves: [
    [[0.08, 0.17], [0.14, 0.23], [0.22, 0.2]],
    [[0.3, 0.17], [0.36, 0.23], [0.44, 0.2]],
    [[0.52, 0.17], [0.58, 0.22], [0.64, 0.21]],
    [[0.72, 0.2], [0.78, 0.42], [0.86, 0.46]],
    [[0.9, 0.475], [0.95, 0.46], [1, 0.46]],
  ],
};
const BLOOD_EDGE: Edge = {
  start: [0, 0.74],
  curves: [
    [[0.09, 0.76], [0.15, 0.72], [0.24, 0.74]],
    [[0.33, 0.76], [0.4, 0.72], [0.48, 0.74]],
    [[0.54, 0.755], [0.58, 0.68], [0.63, 0.61]],
    [[0.67, 0.55], [0.71, 0.52], [0.76, 0.5]],
    [[0.8, 0.485], [0.83, 0.47], [0.86, 0.46]],
  ],
};
const MEET: Pt = [0.86, 0.46];

/* v on an edge at u, from its own curves */
function vAt(r: Edge, u: number): number {
  let p0 = r.start;
  for (const [c1, c2, p1] of r.curves) {
    if (u <= p1[0] + 1e-9) {
      let lo = 0;
      let hi = 1;
      for (let i = 0; i < 40; i++) {
        const t = (lo + hi) / 2;
        const x = (1 - t) ** 3 * p0[0] + 3 * (1 - t) ** 2 * t * c1[0] + 3 * (1 - t) * t * t * c2[0] + t ** 3 * p1[0];
        if (x < u) lo = t;
        else hi = t;
      }
      const t = (lo + hi) / 2;
      return (1 - t) ** 3 * p0[1] + 3 * (1 - t) ** 2 * t * c1[1] + 3 * (1 - t) * t * t * c2[1] + t ** 3 * p1[1];
    }
    p0 = p1;
  }
  return p0[1];
}

/* left: on laptops the label sits left of its badge, so the first two point in towards her face and it stays clear
   between the second and the third (21 Oct) */
type Badge = { text: string; lines: string[]; icon: StreamlineIcon; on: "genes" | "blood" | "meet"; u: number; at: number; left?: boolean };
const BADGES: Badge[] = [
  { text: "Risk spotted", lines: ["Risk", "spotted"], icon: ICONS["warning"], on: "genes", u: 0.1, at: 0.08, left: true },
  { text: "Report says normal", lines: ["Report says", "normal"], icon: ICONS["checklist"], on: "blood", u: 0.36, at: 0.36, left: true },
  { text: "Change begins", lines: ["Change", "begins"], icon: ICONS["arrow-up"], on: "blood", u: 0.62, at: 0.62 },
  { text: "Caught early", lines: ["Caught", "early"], icon: ICONS["check-circle"], on: "meet", u: MEET[0], at: MEET[0] },
];

type Geo = {
  w: number;
  h: number;
  x0: number;
  x1: number;
  top: number;
  axis: number;
  font: number;
  axisFont: number;
  badgeY: number;
  badgeR: number;
  stacked: boolean; // phone: badge labels under the badge, on two lines
  axisLabels: [string, number, "start" | "middle" | "end"][];
};
const DESKTOP: Geo = {
  w: 1000,
  h: 430,
  x0: 60,
  x1: 960,
  top: 120,
  axis: 380,
  font: 13,
  axisFont: 12.5,
  badgeY: 44,
  badgeR: 17,
  stacked: false,
  axisLabels: [["Born", 0, "start"], ["Silent years", 0.36, "middle"], ["Early change", 0.7, "middle"], ["Before symptoms", 1, "end"]],
};
const PHONE: Geo = {
  w: 360,
  h: 340,
  x0: 14,
  x1: 346,
  top: 112,
  axis: 304,
  font: 10.5,
  axisFont: 10,
  badgeY: 22,
  badgeR: 12,
  stacked: true,
  axisLabels: [["Born", 0, "start"], ["Silent years", 0.3, "middle"], ["Early change", 0.58, "middle"], ["Before symptoms", 1, "end"]],
};

const X = (g: Geo, u: number) => g.x0 + (g.x1 - g.x0) * u;
const Y = (g: Geo, v: number) => g.top + (g.axis - g.top) * v;
const edgeD = (g: Geo, r: Edge) =>
  `M${X(g, r.start[0]).toFixed(1)} ${Y(g, r.start[1]).toFixed(1)} ` +
  r.curves.map(([a, b, c]) => `C${X(g, a[0]).toFixed(1)} ${Y(g, a[1]).toFixed(1)} ${X(g, b[0]).toFixed(1)} ${Y(g, b[1]).toFixed(1)} ${X(g, c[0]).toFixed(1)} ${Y(g, c[1]).toFixed(1)}`).join(" ");
const wallD = (g: Geo, r: Edge) => {
  const end = r.curves[r.curves.length - 1][2];
  return `${edgeD(g, r)} L${X(g, end[0]).toFixed(1)} ${g.axis} L${X(g, r.start[0]).toFixed(1)} ${g.axis} Z`;
};

function Stops({ colors, opacities }: { colors: string[]; opacities?: number[] }) {
  return (
    <>
      {colors.map((c, i) => (
        <stop key={c} offset={i / (colors.length - 1)} stopColor={c} stopOpacity={opacities?.[i] ?? 1} />
      ))}
    </>
  );
}
/* the glass tint along each wall (user, 19 Oct: "more glossy, the background blur more visible"): strongest at the
   start, where the white lane names sit, thinning towards the meeting point */
const TINT = [0.62, 0.48, 0.38, 0.3, 0.26];

function Glyph({ icon, x, y, size, color }: { icon: StreamlineIcon; x: number; y: number; size: number; color: string }) {
  return (
    <svg x={x - size / 2} y={y - size / 2} width={size} height={size} viewBox={icon.viewBox} style={{ color }} overflow="visible">
      <g fill="none" stroke="currentColor" strokeWidth={1.1} strokeLinecap="round" strokeLinejoin="round" dangerouslySetInnerHTML={{ __html: icon.body }} />
    </svg>
  );
}

function Drawing({ geo, id, className, frost }: { geo: Geo; id: string; className: string; frost: string }) {
  const g = geo;
  const meet: Pt = [X(g, MEET[0]), Y(g, MEET[1])];
  const minor: number[] = [];
  for (let k = 0; k <= 40; k++) minor.push(k / 40);
  return (
    <svg
      data-gb-svg={id}
      viewBox={`0 0 ${g.w} ${g.h}`}
      className={className}
      role="img"
      aria-label="Two walls over a lifetime. The genes wall shows a risk from birth. The blood wall reads normal for years, then rises. Where they meet, before symptoms, it is caught early."
      style={{ fontFamily: "var(--font-poppins), sans-serif" }}
    >
      <defs>
        <linearGradient id={`gb-g-${id}`} gradientUnits="userSpaceOnUse" x1={X(g, 0)} x2={meet[0]} y1="0" y2="0">
          <Stops colors={GENES.stops} opacities={TINT} />
        </linearGradient>
        <linearGradient id={`gb-b-${id}`} gradientUnits="userSpaceOnUse" x1={X(g, 0)} x2={meet[0]} y1="0" y2="0">
          <Stops colors={BLOOD.stops} opacities={TINT} />
        </linearGradient>
        {/* gloss: a bright sheen falling from each wall's top edge, and a faint diagonal glint across the glass */}
        <linearGradient id={`gb-gloss-${id}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity={0.62} />
          <stop offset="0.16" stopColor="#ffffff" stopOpacity={0.24} />
          <stop offset="0.42" stopColor="#ffffff" stopOpacity={0} />
          <stop offset="1" stopColor="#ffffff" stopOpacity={0.12} />
        </linearGradient>
        <linearGradient id={`gb-glint-${id}`} x1="0" x2="1" y1="0" y2="0.35">
          <stop offset="0.18" stopColor="#ffffff" stopOpacity={0} />
          <stop offset="0.3" stopColor="#ffffff" stopOpacity={0.2} />
          <stop offset="0.36" stopColor="#ffffff" stopOpacity={0} />
          <stop offset="0.62" stopColor="#ffffff" stopOpacity={0} />
          <stop offset="0.7" stopColor="#ffffff" stopOpacity={0.14} />
          <stop offset="0.75" stopColor="#ffffff" stopOpacity={0} />
        </linearGradient>
        <pattern id={`gb-dots-${id}`} width={g.w > 500 ? 6 : 5} height={g.w > 500 ? 6 : 5} patternUnits="userSpaceOnUse">
          <circle cx={1.4} cy={1.4} r={g.w > 500 ? 0.85 : 0.65} fill="#000" />
        </pattern>
        <radialGradient id={`gb-orb-${id}`}>
          <stop offset="0" stopColor="#ffffff" stopOpacity={0.95} />
          <stop offset="0.3" stopColor={CATCH} stopOpacity={0.28} />
          <stop offset="1" stopColor={CATCH} stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`gb-beam-${id}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={INK} stopOpacity={0} />
          <stop offset="0.3" stopColor={INK} stopOpacity={0.35} />
          <stop offset="1" stopColor={INK} stopOpacity={0.1} />
        </linearGradient>
        {/* the glass frosts a little lighter towards the axis */}
        <linearGradient id={`gb-frost-${id}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity={0} />
          <stop offset="1" stopColor="#ffffff" stopOpacity={0.18} />
        </linearGradient>
        <clipPath id={`gb-gwall-${id}`}>
          <path d={wallD(g, GENES_EDGE)} />
        </clipPath>
        <clipPath id={`gb-bwall-${id}`}>
          <path d={wallD(g, BLOOD_EDGE)} />
        </clipPath>
        <clipPath id={`gb-gclip-${id}`}>
          <rect data-gb-gclip x={0} y={0} width={X(g, 0)} height={g.h} />
        </clipPath>
        <clipPath id={`gb-bclip-${id}`}>
          <rect data-gb-bclip x={0} y={0} width={X(g, 0)} height={g.h} />
        </clipPath>
      </defs>

      {/* the instrument axis: fine ticks, a major tick and a label at each stage */}
      <line x1={X(g, 0)} y1={g.axis} x2={X(g, 1)} y2={g.axis} stroke={INK} strokeOpacity={0.25} strokeWidth={1} />
      {minor.map((u) => (
        <line key={u} x1={X(g, u)} y1={g.axis} x2={X(g, u)} y2={g.axis + 4} stroke={INK} strokeOpacity={0.16} strokeWidth={1} />
      ))}
      {g.axisLabels.map(([label, u, anchor]) => (
        <g key={label}>
          <line x1={X(g, u)} y1={g.axis} x2={X(g, u)} y2={g.axis + 9} stroke={INK} strokeOpacity={0.45} strokeWidth={1} />
          <text x={X(g, u)} y={g.axis + 26} textAnchor={anchor} fontSize={g.axisFont} fill="#5f6862" letterSpacing="0.02em">
            {label}
          </text>
        </g>
      ))}

      {/* the faint outline of the whole journey, so it reads before it is drawn */}
      <path d={edgeD(g, GENES_EDGE)} fill="none" stroke={INK} strokeOpacity={0.1} strokeWidth={1.2} strokeDasharray="2 5" />
      <path d={edgeD(g, BLOOD_EDGE)} fill="none" stroke={INK} strokeOpacity={0.1} strokeWidth={1.2} strokeDasharray="2 5" />

      {/* genes wall (behind), revealed with time: the blurred photo through green glass */}
      <g clipPath={`url(#gb-gclip-${id})`}>
        <g clipPath={`url(#gb-gwall-${id})`}>
          <image data-gb-photo href={frost} x={0} y={0} width={g.w} height={g.h} preserveAspectRatio="none" />
          {g.stacked && <rect x={0} y={0} width={g.w} height={g.h} fill={STAGE} fillOpacity={PHONE_VEIL} />}
        </g>
        <path d={wallD(g, GENES_EDGE)} fill={`url(#gb-g-${id})`} />
        <path d={wallD(g, GENES_EDGE)} fill={`url(#gb-frost-${id})`} />
        <path d={wallD(g, GENES_EDGE)} fill={`url(#gb-gloss-${id})`} />
        <path d={wallD(g, GENES_EDGE)} fill={`url(#gb-glint-${id})`} />
        <path d={wallD(g, GENES_EDGE)} fill={`url(#gb-dots-${id})`} opacity={0.07} />
        <path d={edgeD(g, GENES_EDGE)} fill="none" stroke="#ffffff" strokeWidth={g.w > 500 ? 9 : 6} strokeOpacity={0.32} strokeLinecap="round" />
        <path d={edgeD(g, GENES_EDGE)} fill="none" stroke="#ffffff" strokeWidth={g.w > 500 ? 1.8 : 1.4} strokeLinecap="round" />
      </g>
      {/* blood wall (in front), revealed with time; it ends where it meets the genes wall. Its own glass covers
          the genes glass where they overlap */}
      <g clipPath={`url(#gb-bclip-${id})`}>
        <g clipPath={`url(#gb-bwall-${id})`}>
          <image data-gb-photo href={frost} x={0} y={0} width={g.w} height={g.h} preserveAspectRatio="none" />
          {g.stacked && <rect x={0} y={0} width={g.w} height={g.h} fill={STAGE} fillOpacity={PHONE_VEIL} />}
        </g>
        <path d={wallD(g, BLOOD_EDGE)} fill={`url(#gb-b-${id})`} />
        <path d={wallD(g, BLOOD_EDGE)} fill={`url(#gb-frost-${id})`} />
        <path d={wallD(g, BLOOD_EDGE)} fill={`url(#gb-gloss-${id})`} />
        <path d={wallD(g, BLOOD_EDGE)} fill={`url(#gb-glint-${id})`} />
        <path d={wallD(g, BLOOD_EDGE)} fill={`url(#gb-dots-${id})`} opacity={0.07} />
        <path d={edgeD(g, BLOOD_EDGE)} fill="none" stroke="#ffffff" strokeWidth={g.w > 500 ? 9 : 6} strokeOpacity={0.32} strokeLinecap="round" />
        <path d={edgeD(g, BLOOD_EDGE)} fill="none" stroke="#ffffff" strokeWidth={g.w > 500 ? 1.8 : 1.4} strokeLinecap="round" />
      </g>

      {/* lane names on the walls themselves */}
      <g data-gb-lanes>
        <Glyph icon={DNA} x={X(g, 0) + (g.w > 500 ? 20 : 13)} y={Y(g, 0.2) + (g.w > 500 ? 26 : 19)} size={g.w > 500 ? 15 : 11} color="#ffffff" />
        <text x={X(g, 0) + (g.w > 500 ? 34 : 23)} y={Y(g, 0.2) + (g.w > 500 ? 30.5 : 22.5)} fontSize={g.font - 2} fontWeight={600} letterSpacing="0.16em" fill="#ffffff" fillOpacity={0.92} style={{ textTransform: "uppercase" }}>
          Genes
        </text>
        <Glyph icon={DROP} x={X(g, 0) + (g.w > 500 ? 20 : 13)} y={Y(g, 0.74) + (g.w > 500 ? 26 : 19)} size={g.w > 500 ? 15 : 11} color="#ffffff" />
        <text x={X(g, 0) + (g.w > 500 ? 34 : 23)} y={Y(g, 0.74) + (g.w > 500 ? 30.5 : 22.5)} fontSize={g.font - 2} fontWeight={600} letterSpacing="0.16em" fill="#ffffff" fillOpacity={0.92} style={{ textTransform: "uppercase" }}>
          Blood
        </text>
      </g>

      {/* the playhead: a beam down the cut face of the walls */}
      <g data-gb-head>
        <rect x={-0.75} y={g.top - 26} width={1.5} height={g.axis - g.top + 26} fill={`url(#gb-beam-${id})`} />
        <circle cy={g.axis} r={3} fill={INK} opacity={0.6} />
      </g>

      {/* caught early: light where the walls meet */}
      <g data-gb-merge opacity={0} style={{ transition: "opacity .5s ease" }}>
        <circle cx={meet[0]} cy={meet[1]} r={g.w > 500 ? 46 : 30} fill={`url(#gb-orb-${id})`} />
        <circle className="gb-ring" cx={meet[0]} cy={meet[1]} r={g.w > 500 ? 15 : 10} fill="none" stroke={CATCH} strokeWidth={1.2} style={{ transformOrigin: `${meet[0]}px ${meet[1]}px` }} />
        <circle cx={meet[0]} cy={meet[1]} r={g.w > 500 ? 5.5 : 4} fill={CATCH} stroke="#fff" strokeWidth={1.5} />
      </g>

      {/* the badges: outlined circles with their icon, a label, and a hairline leader down to the moment */}
      {BADGES.map((b) => {
        const bx = X(g, b.u);
        const v = b.on === "genes" ? vAt(GENES_EDGE, b.u) : b.on === "blood" ? vAt(BLOOD_EDGE, b.u) : MEET[1];
        const ny = Y(g, v);
        const node = b.on === "genes" ? GENES.node : b.on === "blood" ? BLOOD.node : CATCH;
        const r = g.badgeR;
        const labelTop = g.stacked ? g.badgeY + r + 13 : g.badgeY;
        const leaderTop = g.stacked ? labelTop + g.font * 1.25 * b.lines.length - 2 : g.badgeY + r + 4;
        const left = !g.stacked && b.left;
        const pillW = r * 2 + 8 + 9 + b.text.length * g.font * 0.56 + 12;
        return (
          <g key={b.text} data-gb-event data-at={b.at} opacity={0.22} style={{ transition: "opacity .45s ease" }}>
            <line x1={bx} y1={leaderTop} x2={bx} y2={ny - 4} stroke={INK} strokeOpacity={0.32} strokeWidth={1} />
            <circle cx={bx} cy={ny} r={g.w > 500 ? 4.5 : 3.5} fill="#ffffff" stroke={node} strokeWidth={1.8} />
            {/* a soft pill behind the badge and its label, so the words read over the photo (21 Oct) */}
            {!g.stacked && (
              <rect x={left ? bx + r + 4 - pillW : bx - r - 4} y={g.badgeY - r - 4} width={pillW} height={r * 2 + 8} rx={r + 4} fill="#ffffff" fillOpacity={0.78} />
            )}
            <circle cx={bx} cy={g.badgeY} r={r} fill="#ffffff" stroke={INK} strokeOpacity={0.6} strokeWidth={1.1} />
            <Glyph icon={b.icon} x={bx} y={g.badgeY} size={r * 1.05} color={INK} />
            {g.stacked ? (
              <text x={bx} y={labelTop} textAnchor="middle" fontSize={g.font} fill={INK} fillOpacity={0.86}>
                {b.lines.map((line, i) => (
                  <tspan key={line} x={bx} dy={i === 0 ? 0 : g.font * 1.25}>
                    {line}
                  </tspan>
                ))}
              </text>
            ) : (
              <text x={left ? bx - r - 9 : bx + r + 9} y={g.badgeY + g.font * 0.36} textAnchor={left ? "end" : "start"} fontSize={g.font} fill={INK} fillOpacity={0.86}>
                {b.text}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

const ease = (t: number) => 0.5 - Math.cos(Math.PI * Math.min(1, Math.max(0, t))) / 2;

/* the light veil over the photo below 1024px, where the words stack over her */
const PHONE_VEIL = 0.5;
/* where her face should land, as a share of the stage's width: centred under the words on every layout */
const FACE_AT = { wide: 0.49, stacked: 0.5 };

/* faceX: the centre of her face as a share of the photo's width; head: the top of her hair and her chin as shares of
   its height */
export type HeroPhoto = { src: string; frost: string; aspect: number; faceX: number; head?: [number, number] };

/* one sentence, word by word, each rising out of its own mask */
function Rise({ text, at }: { text: string; at: number }) {
  return (
    <>
      {text.split(" ").map((w, i, all) => (
        <Fragment key={i}>
          <span className="gb-mask">
            <span className="gb-word" style={{ animationDelay: `${(at + i * BEAT.word).toFixed(2)}s` }}>
              {w}
            </span>
          </span>
          {i < all.length - 1 && " "}
        </Fragment>
      ))}
    </>
  );
}

export function GenesBloodHero({ initialPrice, premiumPrice, onJoin, photo }: { initialPrice: string; premiumPrice: string; onJoin: () => void; photo: HeroPhoto }) {
  const rootRef = useRef<HTMLElement>(null);
  const vizRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const wordsRef = useRef<HTMLDivElement>(null);
  const graphRef = useRef<HTMLDivElement>(null);
  const belowWordsRef = useRef<HTMLDivElement>(null);
  const aboveGraphRef = useRef<HTMLDivElement>(null);

  /* the photo covers the stage and slides sideways so her face lands at FACE_AT (never leaving an edge bare); on
     laptops it also slides up or down, zooming in a little when it has no spare height, so her head sits centred in
     the open band between the words and the walls, or, when the band is shorter than her head, starts just under
     the words (the walls may cross her chin, the words never cross her hair). That base is measured on resize from
     two still markers (the words and the walls move); every frame then adds the depth: the opening zoom, the scroll
     drift and the pointer lean, about her face, clamped so no edge shows. The frosted copy inside each drawing is
     laid exactly over the photo in the drawing's own units, every frame, so the walls stay glass over her */
  useEffect(() => {
    const root = rootRef.current;
    const stage = stageRef.current;
    if (!root || !stage) return;
    const svgs = [...root.querySelectorAll<SVGSVGElement>("[data-gb-svg]")];
    const wideMq = window.matchMedia("(min-width: 1024px)");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let base = { dw: 0, dh: 0, ox: 0, oy: 0, cx: 0, cy: 0 };
    const layout = () => {
      const sr = root.getBoundingClientRect();
      const cover = Math.max(sr.width / photo.aspect, sr.height);
      let dh = cover;
      let oy = (sr.height - dh) / 2;
      const a = belowWordsRef.current;
      const b = aboveGraphRef.current;
      if (wideMq.matches && photo.head && a && b) {
        const [t, bt] = photo.head;
        const gw = b.getBoundingClientRect().width || sr.width;
        const above = a.getBoundingClientRect().top - sr.top + 12;
        const below = b.getBoundingClientRect().top - sr.top + (DESKTOP.top * Math.min(gw, 1060)) / DESKTOP.w;
        const top = Math.max(above, (above + below - (bt - t) * cover) / 2);
        const need = t * cover > top ? (sr.height - top) / (1 - t) : top / t;
        dh = Math.min(cover * 1.25, Math.max(cover, need));
        oy = Math.min(0, Math.max(sr.height - dh, top - t * dh));
      }
      const dw = dh * photo.aspect;
      const target = (wideMq.matches ? FACE_AT.wide : FACE_AT.stacked) * sr.width;
      const ox = Math.min(0, Math.max(sr.width - dw, target - photo.faceX * dw));
      const faceY = photo.head ? (photo.head[0] + photo.head[1]) / 2 : 0.45;
      base = { dw, dh, ox, oy, cx: ox + photo.faceX * dw, cy: oy + faceY * dh };
      last = "";
    };
    let last = "";
    const t0 = performance.now();
    let lean = { x: 0, y: 0 };
    let leanTo = { x: 0, y: 0 };
    const frame = (now: number) => {
      const sr = root.getBoundingClientRect();
      const s = still ? 0 : Math.min(1, Math.max(0, -sr.top / Math.max(1, sr.height)));
      const k = still ? 1 : Math.min(1, (now - t0) / DEPTH.introMs);
      const intro = 1 - Math.pow(1 - k, 3);
      lean = { x: lean.x + (leanTo.x - lean.x) * 0.06, y: lean.y + (leanTo.y - lean.y) * 0.06 };
      const z = (DEPTH.intro + (DEPTH.base - DEPTH.intro) * intro) * (1 + DEPTH.scrollZoom * s);
      const dw = base.dw * z;
      const dh = base.dh * z;
      const ox = Math.min(0, Math.max(sr.width - dw, base.cx - (base.cx - base.ox) * z - lean.x * DEPTH.lean));
      const oy = Math.min(0, Math.max(sr.height - dh, base.cy - (base.cy - base.oy) * z - lean.y * DEPTH.lean * 0.6 + s * sr.height * DEPTH.scrollDrift));
      // the words lift away first, the walls a little behind them
      if (!still) {
        const w = wordsRef.current;
        const g = graphRef.current;
        if (w) {
          w.style.transform = `translate3d(0, ${(-s * DEPTH.words).toFixed(1)}px, 0)`;
          w.style.opacity = `${Math.max(0, 1 - s * 1.5).toFixed(3)}`;
        }
        if (g) g.style.transform = `translate3d(${(lean.x * 4).toFixed(2)}px, ${(-s * DEPTH.graph + lean.y * 3).toFixed(2)}px, 0)`;
      }
      const key = `${dw.toFixed(1)}|${dh.toFixed(1)}|${ox.toFixed(1)}|${oy.toFixed(1)}|${sr.top.toFixed(1)}|${lean.x.toFixed(3)}`;
      if (key === last) return;
      last = key;
      stage.style.backgroundSize = `${dw.toFixed(1)}px ${dh.toFixed(1)}px`;
      stage.style.backgroundPosition = `${ox.toFixed(1)}px ${oy.toFixed(1)}px`;
      const px = sr.left + ox;
      const py = sr.top + oy;
      for (const svg of svgs) {
        const r = svg.getBoundingClientRect();
        if (!r.width) continue; // the other drawing (desktop or phone) is hidden
        const kk = (svg.dataset.gbSvg === "d" ? DESKTOP : PHONE).w / r.width;
        for (const img of svg.querySelectorAll<SVGImageElement>("[data-gb-photo]")) {
          img.setAttribute("x", ((px - r.left) * kk).toFixed(2));
          img.setAttribute("y", ((py - r.top) * kk).toFixed(2));
          img.setAttribute("width", (dw * kk).toFixed(2));
          img.setAttribute("height", (dh * kk).toFixed(2));
        }
      }
    };
    layout();
    document.fonts?.ready.then(layout);
    const ro = new ResizeObserver(layout);
    ro.observe(root);
    // run while the hero is on screen
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(root);
    let raf = 0;
    const loop = (now: number) => {
      if (visible) frame(now);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const canLean = !still && window.matchMedia("(hover: hover) and (min-width: 1024px)").matches;
    const onMove = (e: PointerEvent) => {
      const r = root.getBoundingClientRect();
      leanTo = { x: ((e.clientX - r.left) / r.width - 0.5) * 2, y: ((e.clientY - r.top) / r.height - 0.5) * 2 };
    };
    const onOut = () => (leanTo = { x: 0, y: 0 });
    if (canLean) {
      root.addEventListener("pointermove", onMove);
      root.addEventListener("pointerleave", onOut);
    }
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onOut);
    };
  }, [photo.aspect, photo.faceX, photo.head]);

  /* the opening hands over to the page the moment someone moves on: a scroll, a tap or a key shows it all */
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const done = window.setTimeout(off, (BEAT.row + 1.2) * 1000);
    function skip() {
      root!.dataset.gbSkip = "1";
      off();
    }
    function off() {
      window.clearTimeout(done);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", skip);
      root!.removeEventListener("pointerdown", skip);
    }
    const onScroll = () => {
      if (window.scrollY > 24) skip();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("keydown", skip);
    root.addEventListener("pointerdown", skip);
    return off;
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    const viz = vizRef.current;
    if (!root || !viz) return;
    const svgs = [...root.querySelectorAll<SVGSVGElement>("[data-gb-svg]")].map((svg) => ({
      geo: svg.dataset.gbSvg === "d" ? DESKTOP : PHONE,
      gclip: svg.querySelector<SVGRectElement>("[data-gb-gclip]")!,
      bclip: svg.querySelector<SVGRectElement>("[data-gb-bclip]")!,
      head: svg.querySelector<SVGGElement>("[data-gb-head]")!,
      merge: svg.querySelector<SVGGElement>("[data-gb-merge]")!,
      events: [...svg.querySelectorAll<SVGGElement>("[data-gb-event]")],
    }));

    let last = -1;
    const render = (p: number) => {
      p = Math.min(1, Math.max(0, p));
      if (Math.abs(p - last) < 0.0005) return;
      last = p;
      // the genes risk is there from birth, so its wall runs ahead; blood rises steadily to the meeting point
      const gu = p < MEET[0] ? Math.min(MEET[0], p * 1.25) : p;
      for (const s of svgs) {
        s.gclip.setAttribute("width", `${X(s.geo, gu) + 1}`);
        s.bclip.setAttribute("width", `${X(s.geo, Math.min(MEET[0], p)) + 1}`);
        s.head.setAttribute("transform", `translate(${X(s.geo, p)} 0)`);
        s.head.style.opacity = p >= 0.999 ? "0" : "1";
        for (const e of s.events) e.setAttribute("opacity", p >= Number(e.dataset.at) - 0.002 ? "1" : "0.22");
        s.merge.setAttribute("opacity", p >= MEET[0] ? "1" : "0");
      }
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      render(1);
      return;
    }

    // only animate while the hero is on screen
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(root);

    let raf = 0;
    const noHover = window.matchMedia("(hover: none), (max-width: 1023.98px)").matches;
    if (noHover) {
      // phones: 9 s of animation, a 2.5 s hold on the final state, then again (brief); the first run waits its beat
      const t0 = performance.now() + BEAT.timeline * 1000;
      const loop = (now: number) => {
        if (visible) {
          const t = now < t0 ? 0 : (now - t0) % (LOOP_MS + HOLD_MS);
          render(ease(t / LOOP_MS));
        }
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
      return () => {
        cancelAnimationFrame(raf);
        io.disconnect();
      };
    }

    // desktop: play through once, then the pointer scrubs; leaving eases back to the final state
    let target = 1;
    let shown = 0;
    let hovering = false;
    let introStart = performance.now() + BEAT.timeline * 1000;
    const tick = (now: number) => {
      if (introStart) {
        const t = (now - introStart) / INTRO_MS;
        if (t >= 0) shown = ease(t);
        if (t >= 1) introStart = 0;
      } else {
        shown += (target - shown) * (hovering ? 0.22 : 0.08);
      }
      if (visible) render(shown);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const onMove = (e: PointerEvent) => {
      const r = viz.getBoundingClientRect();
      const g = DESKTOP;
      const left = r.left + (r.width * g.x0) / g.w;
      const span = (r.width * (g.x1 - g.x0)) / g.w;
      hovering = true;
      introStart = 0;
      target = Math.min(1, Math.max(0, (e.clientX - left) / span));
    };
    const onLeave = () => {
      hovering = false;
      target = 1;
    };
    viz.addEventListener("pointermove", onMove);
    viz.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      viz.removeEventListener("pointermove", onMove);
      viz.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <section ref={rootRef} aria-labelledby="gb-hero-h" className="relative -mt-[4.75rem] overflow-hidden text-ink [font-family:var(--font-poppins),sans-serif]" style={{ backgroundColor: STAGE }}>
      {/* the stage: the region's portrait, and a soft mist behind the words so they read over the face. On narrow
          screens the portrait crops to the face itself, so it sits under a light veil there (PHONE_VEIL, also laid
          inside the phone drawing's glass so the walls still match what is around them) */}
      <div ref={stageRef} aria-hidden className="pointer-events-none absolute inset-0 bg-cover bg-no-repeat will-change-[background-position,background-size]" style={{ backgroundImage: `url(${photo.src})`, backgroundPosition: "33% 50%" }} />
      <div aria-hidden className="pointer-events-none absolute inset-0 lg:hidden" style={{ backgroundColor: STAGE, opacity: PHONE_VEIL }} />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 max-lg:hidden"
        style={{
          background:
            "radial-gradient(56% 30% at 50% 20%, rgba(247,249,245,.55) 0%, rgba(247,249,245,.3) 50%, rgba(247,249,245,0) 100%), linear-gradient(0deg, rgba(247,249,245,.86) 0%, rgba(247,249,245,.62) 17%, rgba(247,249,245,0) 33%)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 lg:hidden"
        style={{
          background:
            "radial-gradient(130% 26% at 50% 24%, rgba(247,249,245,.82) 0%, rgba(247,249,245,.5) 55%, rgba(247,249,245,0) 100%), linear-gradient(0deg, rgba(247,249,245,.8) 0%, rgba(247,249,245,.5) 22%, rgba(247,249,245,0) 40%)",
        }}
      />
      {/* the light the photo comes up out of, first beat of the opening */}
      <div aria-hidden className="gb-veil pointer-events-none absolute inset-0" style={{ backgroundColor: STAGE }} />
      <div className="relative mx-auto flex min-h-[min(100svh,1080px)] max-w-[1180px] flex-col justify-center px-[var(--gutter)] pb-8 pt-[calc(4.75rem+28px)] lg:pb-10 lg:pt-[calc(4.75rem+32px)]">
        <div ref={wordsRef} className="will-change-transform">
          <h1 id="gb-hero-h" aria-label="See it coming. Catch it starting." className="mx-auto max-w-[980px] text-center text-[clamp(34px,4.8vw,68px)] font-medium leading-[1.04] tracking-[-0.03em] text-ink [text-wrap:balance]">
            <span aria-hidden>
              <Rise text="See it coming." at={BEAT.line1} /> <Rise text="Catch it starting." at={BEAT.line2} />
            </span>
          </h1>
          <p className="gb-fade mx-auto mt-4 max-w-[700px] text-center text-[clamp(16px,1.3vw,19px)] leading-[1.55] text-ink-2 lg:mt-5" style={{ animationDelay: `${BEAT.sub}s` }}>
            Genes see the risk. Blood sees the start. One membership reads both.
          </p>
        </div>
        {/* still markers for the photo's placement (the words and the walls above and below them move) */}
        <div ref={belowWordsRef} aria-hidden className="h-0" />

        {/* on tall screens the spare height opens here, between the words and the walls, where her face sits */}
        <div aria-hidden className="hidden lg:block lg:min-h-7 lg:max-h-[220px] lg:flex-1" />
        <div ref={aboveGraphRef} aria-hidden className="mx-auto h-0 w-full max-w-[1060px]" />
        <div ref={graphRef} className="will-change-transform">
          <div className="gb-fade" style={{ animationDelay: `${BEAT.graph}s`, animationDuration: "1.2s" }}>
            <div ref={vizRef} className="mx-auto mt-5 w-full max-w-[1060px] lg:mt-0">
              <Drawing geo={DESKTOP} id="d" className="hidden h-auto w-full lg:block" frost={photo.frost} />
              <Drawing geo={PHONE} id="p" className="mx-auto block h-auto w-full max-w-[480px] lg:hidden" frost={photo.frost} />
            </div>
          </div>
        </div>

        <div className="gb-fade mt-3 flex flex-col items-center gap-x-5 gap-y-2.5 text-center sm:flex-row sm:justify-center lg:mt-5" style={{ animationDelay: `${BEAT.row}s` }}>
          <p className="text-[18px] font-medium text-ink">One membership reads both.</p>
          <span aria-hidden className="hidden h-1 w-1 rounded-full bg-ink/25 sm:block" />
          <p className="text-[15px] text-ink-2">
            Initial {initialPrice} · Premium {premiumPrice} a year
          </p>
          <button
            type="button"
            onClick={onJoin}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-accentink px-7 py-4 text-[15px] font-medium leading-none text-white transition-colors hover:bg-[#065a18] sm:ml-2"
          >
            Get Initial Membership · {initialPrice}/year
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
      <style>{`
        @keyframes gb-breathe { 0%, 100% { transform: scale(1); opacity: .6; } 50% { transform: scale(1.6); opacity: .08; } }
        .gb-ring { animation: gb-breathe 2.6s ease-in-out infinite; }
        .gb-mask { display: inline-block; overflow: hidden; vertical-align: top; padding-bottom: 0.12em; margin-bottom: -0.12em; }
        .gb-word { display: inline-block; animation: gb-rise 1.05s cubic-bezier(.2,.75,.15,1) both; }
        @keyframes gb-rise { from { transform: translate3d(0, 108%, 0); } to { transform: none; } }
        .gb-fade { animation: gb-fade 1s cubic-bezier(.2,.75,.15,1) both; }
        @keyframes gb-fade { from { opacity: 0; transform: translate3d(0, 18px, 0); filter: blur(6px); } to { opacity: 1; transform: none; filter: none; } }
        .gb-veil { opacity: 0; animation: gb-veil ${BEAT.veil}s cubic-bezier(.4,0,.2,1) both; }
        @keyframes gb-veil { from { opacity: 1; } to { opacity: 0; } }
        [data-gb-skip] .gb-word, [data-gb-skip] .gb-fade, [data-gb-skip] .gb-veil { animation: none; }
        @media (prefers-reduced-motion: reduce) { .gb-ring, .gb-word, .gb-fade, .gb-veil { animation: none; } }
      `}</style>
    </section>
  );
}
