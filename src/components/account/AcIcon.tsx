import type { SVGProps } from "react";
import icons from "@/lib/generated/account-icons.json";
import google from "@/lib/generated/account-material-symbols.json";

/* Streamline glyphs for the My Account boards (user, 2026-09-17: "every icon should be replaced from
   Streamline HQ in account pages except the left side menu icons"). Synced by
   scripts/streamline-icons.mjs (the account-icons set, Flex Line, pinned) into src/lib/generated/.
   Flex icons sit on a 14-unit grid, so the stroke is scaled to keep the same on-screen weight as a
   24-unit icon. Size comes from CSS: `.sl-ic` is 1em square and follows the font-size rules the
   Material Symbols glyphs used to obey; other call sites size the svg through their container rule. */
type Glyph = { viewBox: string; body: string };
const GLYPHS: Record<string, Glyph | undefined> = icons;

type Props = Omit<SVGProps<SVGSVGElement>, "name"> & { name: string; strokeWidth?: number };

export function AcIcon({ name, className = "", strokeWidth = 1.6, ...rest }: Props) {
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
      {...rest}
      dangerouslySetInnerHTML={{ __html: g.body }}
    />
  );
}

/* The boards were written against Material Symbols names (`<Sym n="calendar_month" />`); this keeps
   those call sites and maps each name to its Streamline glyph. */
const SYM: Record<string, string> = {
  info: "info",
  check_circle: "check-circle",
  delete: "trash",
  edit: "pencil",
  add_location_alt: "pin-add",
  person_add: "user-add",
  add_circle: "add-circle",
  calendar_month: "calendar",
  checklist: "checklist",
  medical_services: "medical-bag",
  science: "flask",
  trending_down: "trend-down",
  wb_sunny: "sun",
  receipt_long: "receipt",
  shopping_bag: "bag",
  mail: "mail",
  verified: "verified",
  workspace_premium: "medal",
  badge: "id-card",
  emergency: "emergency",
  compare: "lab",
  dna: "dna",
  scan: "xray",
  upload: "upload",
  arrow_upward: "arrow-up",
  redeem: "gift",
  account_balance_wallet: "wallet",
  credit_card: "card",
  account_balance: "bank",
  payments: "cash",
  schedule: "clock",
  undo: "undo",
  cancel: "x-circle",
  group: "users",
  expand_more: "chevron-down",
  star: "star",
};

export const Sym = ({ n, className = "" }: { n: string; className?: string }) => (
  <AcIcon name={SYM[n] ?? n} className={`sl-ic ${className}`.trim()} />
);

/* Google's Material Symbols Rounded, vendored as SVG (user, 2026-10-14: "the completed icon check take
   from google icons and even that down arrow for all members also"): the filled check_circle on the
   Completed order pill and expand_more on the members filter. Sized like the Streamline glyphs (1em). */
const GOOGLE: Record<string, string | undefined> = google;
export const GSym = ({ n, className = "" }: { n: keyof typeof google; className?: string }) => (
  <svg viewBox="0 -960 960 960" fill="currentColor" className={`sl-ic ${className}`.trim()} aria-hidden dangerouslySetInnerHTML={{ __html: GOOGLE[n] ?? "" }} />
);
