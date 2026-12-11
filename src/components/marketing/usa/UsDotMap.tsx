"use client";

import { US_DOTS, US_MAP_W, US_MAP_H } from "./us-dots";

/* ============================================================
   The dotted map of the contiguous United States with brand-green
   pins, shared by the About footprint and the Contact page. Labels
   only show once the map itself is at least 640px wide (the wrapper
   is a container); below that a chip list of the pinned places is
   rendered under the map instead.
   ============================================================ */

export type MapPin = { name: string; x: number; y: number; hq?: boolean };
type Side = "left" | "below";

const labelAttrs = (side?: Side) =>
  side === "left" ? { x: -15, y: -3, textAnchor: "end" as const } : side === "below" ? { x: 0, y: 24, textAnchor: "middle" as const } : { x: 15, y: -3, textAnchor: "start" as const };

export function UsDotMap({ pins, labelSide = {}, ariaLabel }: { pins: readonly MapPin[]; labelSide?: Record<string, Side>; ariaLabel: string }) {
  return (
    <div className="@container">
      <svg viewBox={`0 0 ${US_MAP_W} ${US_MAP_H}`} className="block h-auto w-full" role="img" aria-label={ariaLabel}>
        <g fill="#C6D9CB">
          {Array.from({ length: US_DOTS.length / 2 }, (_, i) => (
            <circle key={i} cx={US_DOTS[i * 2]} cy={US_DOTS[i * 2 + 1]} r="2.4" />
          ))}
        </g>
        {pins.map((p) => (
          <g key={p.name} transform={`translate(${p.x} ${p.y})`}>
            <circle r="16" fill="rgba(53,179,74,.16)" />
            {/* the headquarters pin carries an extra ring */}
            {p.hq && <circle r="22" fill="none" stroke="#35B34A" strokeWidth="1.5" strokeDasharray="3 4" />}
            <path d="M0 6C0 6 -9 -2 -9 -8a9 9 0 0 1 18 0c0 6 -9 14 -9 14Z" fill={p.hq ? "#0D382B" : "#35B34A"} stroke="#fff" strokeWidth="1.5" />
            <circle cy="-8" r="3.2" fill="#fff" />
            <text {...labelAttrs(labelSide[p.name])} fill="#1c2a22" fontSize="15" fontWeight="600" fontFamily="inherit" className="hidden @min-[640px]:inline" style={{ letterSpacing: "-.01em" }}>{p.name}</text>
          </g>
        ))}
      </svg>
      <ul className="mt-4 flex flex-wrap justify-center gap-2 @min-[640px]:hidden" aria-hidden>
        {pins.map((p) => (
          <li key={p.name} className="inline-flex items-center gap-1.5 rounded-full border border-hair-strong bg-white px-3 py-1 font-12 font-semibold text-ink">
            <span className={`h-1.5 w-1.5 rounded-full ${p.hq ? "bg-emerald" : "bg-brand"}`} />{p.name}
          </li>
        ))}
      </ul>
    </div>
  );
}
