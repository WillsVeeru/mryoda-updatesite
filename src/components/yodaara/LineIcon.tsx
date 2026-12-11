import type { ReactNode } from "react";

/* Hand-drawn line glyphs for the India Yodaara pages (2026-10-12), on a 24 grid with round caps, drawn
   in currentColor so each section tints them (the brand accent). Hand-drawn because the Streamline
   plan no longer downloads new Flex Line icons. One set, so every section's icons share a weight. */
const GLYPHS: Record<string, ReactNode> = {
  // a flask: the tests
  flask: (
    <>
      <path d="M9 3h6M10 3.2v5.6L5 17.6A2.3 2.3 0 0 0 7 21h10a2.3 2.3 0 0 0 2-3.4l-5-8.8V3.2" />
      <path d="M7.2 14.5h9.6" />
    </>
  ),
  // a hub and four nodes: the body systems
  nodes: (
    <>
      <circle cx="12" cy="12" r="2.3" />
      <circle cx="12" cy="4.2" r="1.7" />
      <circle cx="12" cy="19.8" r="1.7" />
      <circle cx="4.2" cy="12" r="1.7" />
      <circle cx="19.8" cy="12" r="1.7" />
      <path d="M12 5.9v3.8M12 14.3v3.8M5.9 12h3.8M14.3 12h3.8" />
    </>
  ),
  // a house: home collection
  home: (
    <>
      <path d="M3.5 11 12 4l8.5 7" />
      <path d="M5.8 9.3v10c0 .4.3.7.7.7h3.6v-5.6h3.8V20h3.6c.4 0 .7-.3.7-.7v-10" />
    </>
  ),
  // a person and a speech bubble: the genetic counsellor
  counsellor: (
    <>
      <circle cx="8.6" cy="9" r="3" />
      <path d="M3.4 20.2c.6-3.1 2.7-5 5.2-5s4.6 1.9 5.2 5" />
      <path d="M14.6 3.6h5.2c.6 0 1 .4 1 1v3.6c0 .6-.4 1-1 1h-2.3l-2.1 1.9V9.2h-.8c-.6 0-1-.4-1-1V4.6c0-.6.4-1 1-1z" />
    </>
  ),
  // a calendar: the 12-month membership
  calendar: (
    <>
      <rect x="3.5" y="5" width="17" height="15.5" rx="2.2" />
      <path d="M3.5 9.6h17M8 3v4M16 3v4" />
      <path d="M7.6 13.2h1.8M11.1 13.2h1.8M14.6 13.2h1.8M7.6 16.6h1.8M11.1 16.6h1.8" />
    </>
  ),
};

export default function LineIcon({
  name,
  className = "h-6 w-6",
  strokeWidth = 1.4,
}: {
  name: keyof typeof GLYPHS | string;
  className?: string;
  strokeWidth?: number;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      {GLYPHS[name]}
    </svg>
  );
}
