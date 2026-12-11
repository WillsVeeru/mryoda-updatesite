import { Tenor_Sans } from "next/font/google";
import type { MembershipPlanId } from "@/lib/membership";

/* the card's display face (the My Health portal pairs Tenor Sans with Poppins) */
const display = Tenor_Sans({ weight: "400", subsets: ["latin"], display: "swap", variable: "--font-tenor" });
export const membershipDisplay = display;

/* ============================================================
   Two membership looks, taken from the Mr Yoda app's Figma hand-off
   (Membership · Plans · Initial = deep emerald, Plans · Premium = bronze gold;
   Cart · Member · Initial, Account · Initial / Premium). Every membership surface on
   the site (checkout, welcome, member cart, benefits) reads its colours from here, so a
   member sees one family for the tier they hold. Panel plans wear the gold family.
   ============================================================ */

export type MemberTier = "initial" | "premium";
export const tierOf = (planId: MembershipPlanId | undefined | null): MemberTier => (planId === "initial" || !planId ? "initial" : "premium");

export interface TierTheme {
  /* card ground + hairline */
  cardBg: string;
  cardRing: string;
  cardShadow: string;
  /* chip on the card */
  chip: string;
  chipText: string;
  dot: string;
  /* small label + date gradient text */
  label: string;
  date: string;
  /* plan-row badge (dark pill) */
  badge: string;
  badgeRing: string;
  /* price text, ink for copy under it */
  price: string;
  priceSub: string;
  /* selected plan row */
  rowOn: string;
  rowOff: string;
  /* benefits / surfaces */
  surface: string;
  surfaceRing: string;
  glow: string;
  tile: string;
  tileInk: string;
  divider: string;
  /* accent used for check ticks and soft pills */
  tick: string;
  soft: string;
  softInk: string;
  /* whole-page wash behind the flow */
  wash: string;
  gem: boolean;
  /* the bronze gem re-tinted green for Initial (filter, so one image serves both tiers) */
  coin: string;
}

export const TIER: Record<MemberTier, TierTheme> = {
  initial: {
    cardBg: "linear-gradient(180deg,rgba(13,56,43,1) 0%,rgba(18,74,46,.55) 100%), url(/membership/card-texture.webp)",
    cardRing: "ring-[#6F9A73]/60",
    cardShadow: "shadow-[0_30px_70px_-40px_rgba(13,56,43,.65)]",
    chip: "border-[#8FD39A]/45 bg-white/10",
    chipText: "text-[#CFF1D4]",
    dot: "bg-[#8FD39A]",
    label: "bg-[linear-gradient(90deg,#B9D9BE,#F1FFF3,#B9D9BE)]",
    date: "bg-[linear-gradient(90deg,#A9DDB2,#E9FFED_55%,#8FD39A)]",
    badge: "bg-[linear-gradient(135deg,#165642,#0D382B)]",
    badgeRing: "border-[#8FD39A]/70",
    price: "text-[#14502E]",
    priceSub: "text-[#2F7443]", /* 4.9:1 on the selected row tint #E3F3E5 */
    rowOn: "border-[1.5px] border-[#35B34A] bg-[linear-gradient(180deg,#E3F3E5,rgba(255,255,255,0)_80%)] shadow-[0_18px_40px_-30px_rgba(20,80,46,.55)]",
    rowOff: "border border-[#E3E8E1] bg-[linear-gradient(180deg,#EEF6EF,rgba(255,255,255,0)_70%)] hover:border-[#35B34A]/50",
    surface: "border-[#CFE3D1] bg-[linear-gradient(180deg,#EAF5EB,#FFFFFF)]",
    surfaceRing: "",
    glow: "bg-[#35B34A]/[.12]",
    tile: "bg-[#E3F1E5]",
    tileInk: "text-[#14502E]",
    divider: "divide-[#2E5B3D]/20",
    tick: "text-[#278436]",
    soft: "bg-[#E6F4E7]",
    softInk: "text-[#14502E]",
    wash: "bg-[#F8F8F8] bg-[linear-gradient(180deg,rgba(214,236,217,.85)_0%,rgba(232,244,234,.45)_40%,rgba(248,248,248,0)_100%)] bg-no-repeat [background-size:100%_820px]",
    gem: false,
    coin: "hue-rotate-[95deg] saturate-[.85]",
  },
  premium: {
    cardBg: "linear-gradient(180deg,rgba(114,70,30,1) 0%,rgba(114,70,30,.32) 100%), url(/membership/card-texture.webp)",
    cardRing: "ring-[#A38A5F]/60",
    cardShadow: "shadow-[0_30px_70px_-40px_rgba(60,35,10,.55)]",
    chip: "border-[#D6A14A]/40 bg-white/10",
    chipText: "text-[#F4B640]",
    dot: "bg-[#F4B640]",
    label: "bg-[linear-gradient(90deg,#E5D0C1,#F6EAD2,#E5D0C1)]",
    date: "bg-[linear-gradient(90deg,#C9A970,#F6EAD2_45%,#F6EAD2_65%,#C29657)]",
    badge: "bg-[linear-gradient(135deg,#71451D,#382C14)]",
    badgeRing: "border-[#E2C27A]",
    price: "text-[#6B3B12]",
    priceSub: "text-[#7A5B2E]", /* 5.2:1 on the row tint #F2E9D8 */
    rowOn: "border-[1.5px] border-[#D9B56C] bg-[linear-gradient(180deg,#F2E9D8,rgba(255,255,255,0)_70%)] shadow-[0_18px_40px_-30px_rgba(120,80,20,.5)]",
    rowOff: "border border-[#E3E8E1] bg-[linear-gradient(180deg,#F2E9D8,rgba(255,255,255,0)_70%)] hover:border-[#D9B56C]/60",
    surface: "border-[#DCCBA5] bg-[linear-gradient(180deg,#FBF4E4,#FFFFFF)]",
    surfaceRing: "",
    glow: "bg-[#B7804F]/[.14]",
    tile: "bg-[#F3EAD8]",
    tileInk: "text-[#8A6A2E]",
    divider: "divide-[#8D7E6D]/25",
    tick: "text-[#C9902F]",
    soft: "bg-[#F6F0E3]",
    softInk: "text-[#6A5B45]",
    wash: "bg-[#F8F8F8] bg-[linear-gradient(180deg,rgba(243,233,211,.75)_0%,rgba(247,240,225,.4)_40%,rgba(248,248,248,0)_100%)] bg-no-repeat [background-size:100%_820px]",
    gem: true,
    coin: "",
  },
};

const Coin = ({ className = "h-4 w-auto" }: { className?: string }) => (
  <img src="/membership/gem.png" alt="" aria-hidden className={className} />
);

/* the membership card, a demo card by design (user reference 2026-09-30): "Your name" beside a
   generic avatar, the status pill, the plan in large display type over a spaced MEMBERSHIP line, then
   Member since and Renews under a hairline. No real person's photo or name. */
const CARD_INK: Record<MemberTier, { title: string; sub: string; label: string; pill: string; ring: string; face: string }> = {
  initial: {
    title: "text-[#E6F6E9]",
    sub: "text-[#C8E4CE]",
    label: "text-[#BFD8C4]",
    pill: "border-[#8FD39A]/55 text-[#DDF5E1]",
    ring: "bg-[linear-gradient(135deg,#6F9A73,#D8F5DC,#4E8A5B,#BDEBC6)]",
    face: "bg-[#123F2C] text-[#CFEFD5]",
  },
  premium: {
    title: "text-[#F1E4CE]",
    sub: "text-[#DDCDB3]",
    label: "text-[#D4C4AC]",
    pill: "border-[#D6A14A]/55 text-[#F3E6CF]",
    ring: "bg-[linear-gradient(135deg,#97782B,#FFDE72,#7C6F2A,#FFD272)]",
    face: "bg-[#3A2A17] text-[#EBD9B8]",
  },
};

export function MembershipTierCard({
  tier,
  planLabel,
  since,
  renews,
  renewalLabel = "Renews",
  active,
  name = "Your name",
  className = "",
}: {
  tier: MemberTier;
  /* the plan in display type: "Premium", "Initial", "DNA Decoder" */
  planLabel: string;
  /* "March 2024" */
  since: string;
  /* "1 March 2027" */
  renews: string;
  renewalLabel?: string;
  active: boolean;
  name?: string;
  className?: string;
}) {
  const t = TIER[tier];
  const ink = CARD_INK[tier];
  return (
    <div
      data-membership-card={tier}
      className={`relative flex min-h-[236px] flex-col overflow-hidden rounded-[28px] px-6 pb-5 pt-5 text-white ring-1 max-[600px]:px-5 ${t.cardShadow} ${t.cardRing} ${className}`}
      style={{ backgroundImage: t.cardBg, backgroundSize: "cover", backgroundPosition: "center" }}
    >
      <div aria-hidden className="absolute inset-0 bg-black/35" />
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,.35),rgba(0,0,0,.05)_45%,rgba(0,0,0,.3))]" />

      <div className="relative flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full p-[2px] ${ink.ring}`}>
            <span className={`grid h-full w-full place-items-center rounded-full ${ink.face}`}>
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <circle cx="12" cy="8.5" r="3.6" />
                <path d="M4.8 19.6c1.2-3.3 4-5 7.2-5s6 1.7 7.2 5" />
              </svg>
            </span>
          </span>
          <span className="truncate font-18 font-medium text-[#FEFEFA]">{name}</span>
        </div>
        <span className={`shrink-0 rounded-full border bg-black/15 px-3 py-1 font-14 font-medium ${ink.pill}`}>{active ? "Active" : "Preview"}</span>
      </div>

      <div className="relative my-auto py-5 text-center">
        <p className={`${display.className} text-[clamp(34px,3.2vw,44px)] leading-[1.05] ${ink.title}`}>{planLabel}</p>
        <p className={`mt-2 pl-[.5em] text-[13px] font-semibold uppercase tracking-[.5em] ${ink.sub}`}>Membership</p>
      </div>

      <div className="relative flex items-end justify-between gap-4 border-t border-white/15 pt-4">
        <div>
          <p className={`font-14 ${ink.label}`}>Member since</p>
          <p className="mt-0.5 font-17 font-semibold text-[#FEFEFA]">{since}</p>
        </div>
        <div className="text-right">
          <p className={`font-14 ${ink.label}`}>{renewalLabel}</p>
          <p className="mt-0.5 font-17 font-semibold text-[#FEFEFA]">{renews}</p>
        </div>
      </div>
    </div>
  );
}

/* small "Club member · Initial" pill for the cart and the account strip */
export function MemberChip({ tier, label, className = "" }: { tier: MemberTier; label: string; className?: string }) {
  const t = TIER[tier];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border py-[5px] pl-2 pr-3 font-14 font-medium text-[#FEFEFA] ${t.badge} ${t.badgeRing} ${className}`}>
      <Coin className={`h-3 w-auto ${t.coin}`} /> {label}
    </span>
  );
}

/* A membership that comes with an order (USA: the Autism Decoder Panel's 12 months of My Health, 11 Nov 2026),
   shown in the cart, the drawer and the checkout summary as a small Initial card: the same emerald ground and
   texture, light sheen, gem "Membership" pill, Tenor title and spaced MEMBERSHIP line as the Figma hand-off's
   Membership · Plans · Initial card (user: "same picture, same colours, same gradient"). */
export function IncludedMembershipCard({
  title,
  note,
  term = "12 months",
  compact = false,
  className = "",
}: {
  title: string;
  note: string;
  term?: string;
  compact?: boolean;
  className?: string;
}) {
  const t = TIER.initial;
  const ink = CARD_INK.initial;
  return (
    <div
      data-membership-card="included"
      className={`relative overflow-hidden text-white ring-1 ${compact ? "rounded-[16px]" : "rounded-[22px]"} ${t.cardRing} ${t.cardShadow} ${className}`}
      style={{ backgroundImage: t.cardBg, backgroundSize: "cover", backgroundPosition: "center" }}
    >
      <div aria-hidden className="absolute inset-0 bg-black/30" />
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,.28),rgba(0,0,0,.04)_45%,rgba(0,0,0,.26))]" />
      {/* the card's soft diagonal light, as on the hand-off card */}
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(115deg,transparent_35%,rgba(255,255,255,.10)_52%,transparent_68%)]" />
      <div className={`relative flex items-start justify-between gap-4 ${compact ? "px-4 pt-4" : "px-5 pt-5 max-[600px]:px-4"}`}>
        <div className="min-w-0">
          <MemberChip tier="initial" label="Membership" />
          <p className={`${display.className} ${compact ? "mt-2.5 text-[20px]" : "mt-3 text-[26px] max-[600px]:text-[22px]"} leading-[1.1] ${ink.title}`}>{title}</p>
          <p className={`mt-1.5 ${compact ? "text-[13px]" : "text-[14px]"} leading-[1.45] ${ink.sub}`}>{note}</p>
        </div>
        <div className="shrink-0 text-right">
          <p className={`${compact ? "font-15" : "font-17"} font-semibold text-[#FEFEFA]`}>Included</p>
          <p className={`mt-0.5 text-[13px] ${ink.label}`}>Free</p>
        </div>
      </div>
      <div className={`relative mt-4 flex items-center justify-between gap-3 border-t border-white/15 ${compact ? "px-4 py-2.5" : "px-5 py-3 max-[600px]:px-4"}`}>
        <span className={`text-[13px] ${ink.label}`}>{term} · starts when you book</span>
        <span className={`pl-[.5em] text-[11px] font-semibold uppercase tracking-[.45em] ${ink.sub}`}>Membership</span>
      </div>
    </div>
  );
}
