"use client";

import MaterialIcon from "./MaterialIcon";
import icons from "@/lib/generated/yodaara-checkout-icons.json";

/* Streamline Flex Line glyphs for the Yodaara checkout (user, 2026-09-17: "replace icons from Streamline
   HQ instead of generated illustrations and icons ... take flex line only"), synced by
   scripts/streamline-icons.mjs (the yodaara-checkout set) into src/lib/generated/. Flex icons sit on a
   14-unit grid, so the stroke is scaled to keep the same on-screen weight as a 24-unit icon. */
type Glyph = { viewBox: string; body: string };
const GLYPHS: Record<string, Glyph | undefined> = icons;

export default function YdIcon({ name, className = "h-5 w-5", strokeWidth = 1.6 }: { name: string; className?: string; strokeWidth?: number }) {
  const material: Record<string, Parameters<typeof MaterialIcon>[0]["name"]> = {
    check: "check", "arrow-right": "arrow_forward", "arrow-left": "arrow_back", close: "close",
    screening: "call", frat: "science", panel: "description", card: "credit_card", shield: "verified_user",
    cart: "description", home: "home", clinic: "location_on", physician: "person", upload: "arrow_forward",
    prescription: "description", phone: "smartphone", bank: "account_balance", lock: "lock", calendar: "calendar_month",
  };
  /* Google Material Symbols in both regions since 11 Nov 2026 (the Yodaara pages share India's design) */
  if (material[name]) return <MaterialIcon name={material[name]} className={className} />;
  const g = GLYPHS[name];
  if (!g) return null;
  const unit = Number(g.viewBox.split(/\s+/)[2]) || 24;
  return (
    <svg
      viewBox={g.viewBox}
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={+((strokeWidth * unit) / 24).toFixed(2)}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      dangerouslySetInnerHTML={{ __html: g.body }}
    />
  );
}
