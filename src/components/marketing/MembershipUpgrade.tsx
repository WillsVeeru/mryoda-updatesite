"use client";

import { useAccount } from "@/context/account.context";
import { useRegion } from "@/context/region.context";
import { normalizeMembershipPlanId, planFor, membershipCheckoutHref } from "@/lib/membership";
import { ArrowRight } from "./ui";
import { tierOf } from "./MembershipTierCard";

/* the member's current tier, for any surface that needs to know "Initial, upgradeable?" */
export function useMemberTier() {
  const { user } = useAccount();
  const { country } = useRegion();
  const planId = user?.member ? normalizeMembershipPlanId(user.membershipPlan) ?? "initial" : null;
  return { member: Boolean(user?.member), planId, tier: planId ? tierOf(planId) : null, canUpgrade: country === "India" && planId === "initial" };
}

/* "Upgrade to Premium": shown to Initial members only (account, cart and tests checkout).
   Premium is priced as the difference to the Initial year already paid. */
export function upgradeQuote(country: "India" | "USA") {
  const initial = planFor(country, "initial");
  const premium = planFor(country, "premium");
  return { initial, premium, pay: Math.max(0, premium.price - initial.price), full: premium.priceLabel, credit: initial.priceLabel };
}

export const upgradeHref = () => `${membershipCheckoutHref("premium")}&upgrade=1`;

export function UpgradeToPremium({ className = "", compact = false }: { className?: string; compact?: boolean }) {
  const { canUpgrade } = useMemberTier();
  const { country } = useRegion();
  if (!canUpgrade) return null;
  const { premium, pay } = upgradeQuote(country);
  const sym = premium.priceLabel.replace(/[\d.,\s]/g, "");
  const payLabel = `${sym}${pay.toLocaleString(country === "USA" ? "en-US" : "en-IN")}`;
  const extras = premium.points.filter((p) => !/initial membership benefits/i.test(p)).slice(0, 3);
  /* compact: one slim row for the cart and checkout summaries, which are sticky and must stay
     shorter than the window; the full card is for the account */
  if (compact) {
    return (
      <a
        href={upgradeHref()}
        data-upgrade-premium="compact"
        className={`group flex items-center gap-2.5 rounded-[18px] border border-[#D9B56C]/70 bg-[linear-gradient(90deg,#F6ECD6,#FFFFFF)] py-3 pl-3 pr-3.5 transition-[border-color,box-shadow] hover:border-[#C9902F] hover:shadow-[0_14px_30px_-22px_rgba(120,80,20,.55)] ${className}`}
      >
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[11px] bg-[linear-gradient(135deg,#71451D,#382C14)]">
          <img src="/membership/gem.png" alt="" aria-hidden className="h-3.5 w-auto" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block whitespace-nowrap font-15 font-semibold text-[#2B2418]">Upgrade to Premium</span>
          <span className="block text-balance text-[13px] leading-snug text-[#6A5B45]">{extras[0]}</span>
        </span>
        <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap font-15 font-semibold text-[#6B3B12]">
          {payLabel} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </span>
      </a>
    );
  }
  return (
    <div
      data-upgrade-premium
      className={`relative flex flex-col overflow-hidden rounded-[32px] border border-[#D9B56C]/70 bg-[linear-gradient(180deg,#F6ECD6,#FFFFFF_85%)] p-6 max-[600px]:p-5 ${className}`}
    >
      <span aria-hidden className="pointer-events-none absolute -right-8 -top-10 h-32 w-32 rounded-full bg-[#B7804F]/[.16] blur-[50px]" />
      <div className="relative flex items-start gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-[14px] bg-[linear-gradient(135deg,#71451D,#382C14)]">
          <img src="/membership/gem.png" alt="" aria-hidden className="h-4 w-auto" />
        </span>
        <div className="min-w-0">
          <p className="font-16 font-semibold text-[#2B2418]">Upgrade to Premium</p>
          <p className="mt-0.5 font-14 text-[#6A5B45]">Your Initial year is credited. Pay only the difference.</p>
        </div>
      </div>
      <ul className="relative mb-4 mt-3 grid gap-1.5">
        {extras.map((p) => (
          <li key={p} className="flex items-start gap-2 font-14 text-[#2B2418]">
            <svg viewBox="0 0 24 24" className="mt-0.5 h-4 w-4 shrink-0 text-[#C9902F]" fill="currentColor" aria-hidden>
              <path d="M9.55 15.15 18.02 6.68a1 1 0 0 1 1.41 0 1 1 0 0 1 0 1.41l-9.17 9.2a1 1 0 0 1-1.42 0l-4.3-4.3a1 1 0 0 1 0-1.42 1 1 0 0 1 1.42 0l3.59 3.58Z" />
            </svg>
            {p}
          </li>
        ))}
      </ul>
      <a
        href={upgradeHref()}
        className="relative mt-auto inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-full bg-[linear-gradient(135deg,#71451D,#382C14)] font-15 font-semibold !text-[#FEFEFA] transition-[filter,transform] hover:brightness-110 active:translate-y-px"
      >
        Upgrade for {payLabel} <ArrowRight className="h-4 w-4" />
      </a>
    </div>
  );
}
