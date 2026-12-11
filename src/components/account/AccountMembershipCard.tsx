"use client";

import { useState, type ReactNode } from "react";
import { useAccount } from "@/context/account.context";
import { useRegion } from "@/context/region.context";
import { membershipSheetFor, normalizeMembershipPlanId, planFor } from "@/lib/membership";
import { MembershipTierCard, TIER, tierOf, type MemberTier } from "@/components/marketing/MembershipTierCard";
import { UpgradeToPremium } from "@/components/marketing/MembershipUpgrade";
import { MembershipBenefitsCard } from "@/components/marketing/MembershipBenefits";

/* ============================================================
   The account's membership header, three states from the app's Figma
   (Account · Initial, Account · Premium, Account · No membership):
   - no membership: a plain white identity card with a "Join the Club" pill, then the bronze
     "Become a member" promo
   - Initial: the emerald membership card, then the Upgrade to Premium card
   - Premium: the bronze-gold membership card
   Members also get their Benefits card beside it (below on narrower screens).
   ============================================================ */

const ArrowChev = () => (
  <svg viewBox="0 0 18 18" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="m7 4 5 5-5 5" />
  </svg>
);

export function AccountMembershipCard({ avatarSrc, avatarAction, className = "" }: { avatarSrc?: string; avatarAction?: ReactNode; className?: string }) {
  /* the member card is a demo card ("Your name", generic avatar); the photo props only feed the
     no-membership identity card */
  const { user } = useAccount();
  const { country } = useRegion();
  const [now] = useState(() => Date.now());
  const name = user?.name || "Your name";
  const email = user?.email || "";

  if (!user?.member) {
    const initial = planFor(country, country === "USA" ? "premium" : "initial");
    const sheet = membershipSheetFor(country);
    const perks = sheet.included.filter((b) => b.icon !== "ticket").slice(0, 3).map((b) => b.text).join(", ");
    return (
      <div data-account-membership="none" className={`grid gap-4 min-[1280px]:grid-cols-2 ${className}`}>
        <div className="flex flex-col justify-between gap-5 rounded-[32px] border border-[#E3E8E1] bg-white p-6 max-[600px]:p-5">
          <div className="flex items-center gap-3.5">
            <span className="relative shrink-0">
              <span className="grid h-16 w-16 place-items-center overflow-hidden rounded-full bg-[#F3F6F3] p-[2px] ring-1 ring-[#E3E8E1]">
                <img src={avatarSrc ?? "/membership/avatar-yoda.png"} alt="" className="h-full w-full rounded-full object-cover" />
              </span>
              {avatarAction}
            </span>
            <div className="min-w-0">
              <p className="truncate font-22 font-semibold text-[#1C1E1C] max-[600px]:font-20">{name}</p>
              <p className="truncate font-14 font-medium text-[#5B655F]">{email}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex h-10 items-center rounded-full border border-[#E3E8E1] bg-[#F3F6F3] px-3.5 font-14 font-medium text-[#5B655F]">No membership</span>
            <a href="/membership" className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#278436] px-4 font-14 font-semibold !text-white transition-[filter] hover:brightness-110">
              {country === "USA" ? "Join membership" : "Join the Club"} <ArrowChev />
            </a>
          </div>
        </div>

        <div
          className="relative overflow-hidden rounded-[32px] p-6 text-white ring-1 ring-[#A38A5F]/60 max-[600px]:p-5"
          style={{ backgroundImage: "linear-gradient(180deg,rgba(114,70,30,1) 0%,rgba(114,70,30,.32) 100%), url(/membership/card-texture.webp)", backgroundSize: "cover", backgroundPosition: "center" }}
        >
          <div aria-hidden className="absolute inset-0 bg-black/30" />
          <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,.55),rgba(0,0,0,.12)_55%,rgba(0,0,0,0))]" />
          <img src="/membership/gem.png" alt="" aria-hidden className="absolute right-6 top-6 h-10 w-auto drop-shadow-[0_6px_14px_rgba(0,0,0,.45)]" />
          <div className="relative max-w-[440px] pr-20">
            <p className="font-14 font-medium text-[#F1E6D2]">Mr Yoda membership</p>
            <h2 className="mt-1 font-24 font-semibold text-[#FEFEFA]">Become a member</h2>
            <p className="mt-2 font-15 text-[#F5EBDC]/90">{perks}.</p>
          </div>
          <div className="relative mt-6 flex items-end justify-between gap-4">
            <div>
              <p className="font-14 font-medium text-[#F1E6D2]">{country === "USA" ? "Membership pricing" : `From, per ${initial.cadence}`}</p>
              <p className="font-22 font-bold text-[#FFF7EA]">{initial.priceLabel}</p>
            </div>
            <a href="/membership" className="inline-flex h-11 items-center gap-1.5 rounded-full bg-[linear-gradient(90deg,#C9A970,#F6EAD2_60%,#C29657)] px-5 font-15 font-semibold !text-[#3A2508] transition-[filter] hover:brightness-105">
              {country === "USA" ? "View membership" : "View plans"} <ArrowChev />
            </a>
          </div>
        </div>
      </div>
    );
  }

  const planId = normalizeMembershipPlanId(user.membershipPlan) ?? "initial";
  const tier = tierOf(planId);
  const plan = planFor(country, planId);
  /* the plan's own rows beyond the shared benefits (Premium's visits, a panel's tests) */
  const shared = membershipSheetFor(country).included.map((b) => b.text.toLowerCase());
  const extras = plan.points.filter((p) => !/^all .*benefits$/i.test(p) && !shared.includes(p.toLowerCase()));
  const start = new Date(user.membershipStartedAt ?? now);
  const renewsAt = user.membershipRenewsAt ? new Date(user.membershipRenewsAt) : new Date(start.getFullYear() + 1, start.getMonth(), start.getDate());
  const until = renewsAt.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }).replace("Sept", "Sep");
  /* layout (QC 2026-09-30): row 1 = the card and a partner of the same height (Upgrade for Initial,
     the plan's extras for Premium and panels); row 2 = the shared benefits across the full width */
  return (
    <div data-account-membership={tier} className={`grid gap-4 ${className}`}>
      <div className="grid gap-4 min-[1280px]:grid-cols-2">
        <MembershipTierCard
          tier={tier}
          name={name}
          planLabel={country === "USA" && planId === "initial" ? "Legacy membership" : plan.label}
          since={country === "USA" && !user.membershipStartedAt ? "Not confirmed" : start.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}
          renewalLabel="Renews"
          renews={renewsAt.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
          active
        />
        {country === "USA" ? (
          <PlanExtrasCard tier={tier} title={planId === "initial" ? "Existing membership" : "Your membership"} items={planId === "initial" ? ["Your existing plan is retained.", "Updated entitlements need confirmation before booking."] : extras} until={until} />
        ) : planId === "initial" ? (
          <UpgradeToPremium />
        ) : (
          <PlanExtrasCard tier={tier} title={plan.kind === "panel" ? "Your plan includes" : `What ${plan.label} adds`} items={extras} until={until} />
        )}
      </div>
      <MembershipBenefitsCard id="acc-benefits" country={country} tier={tier} title="Your benefits" columns />
    </div>
  );
}

/* the plan-specific rows, in the tier's surface, sized to sit beside the membership card */
function PlanExtrasCard({ tier, title, items, until }: { tier: MemberTier; title: string; items: readonly string[]; until: string }) {
  const t = TIER[tier];
  return (
    <section data-plan-extras className={`relative flex flex-col overflow-hidden rounded-[32px] border p-6 max-[600px]:p-5 ${t.surface}`}>
      <span aria-hidden className={`pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full blur-[60px] ${t.glow}`} />
      <h2 className="relative font-20 font-semibold text-[#1C1E1C]">{title}</h2>
      <ul className="relative mb-5 mt-4 grid gap-2.5">
        {items.map((x) => (
          <li key={x} className="flex items-start gap-2.5 font-15 text-[#2B2418]">
            <svg viewBox="0 0 24 24" fill="currentColor" className={`mt-0.5 h-4 w-4 shrink-0 ${t.tick}`} aria-hidden>
              <path d="M9.55 15.15 18.02 6.68a1 1 0 0 1 1.41 0 1 1 0 0 1 0 1.41l-9.17 9.2a1 1 0 0 1-1.42 0l-4.3-4.3a1 1 0 0 1 0-1.42 1 1 0 0 1 1.42 0l3.59 3.58Z" />
            </svg>
            {x}
          </li>
        ))}
      </ul>
      <p className={`relative mt-auto border-t pt-4 font-14 text-[#6A5B45] ${tier === "initial" ? "border-[#2E5B3D]/20" : "border-[#8D7E6D]/25"}`}>{until ? `Active until ${until}` : "Visit eligibility and membership terms will be confirmed in your account."}</p>
    </section>
  );
}
