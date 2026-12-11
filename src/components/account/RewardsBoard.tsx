"use client";

import { useEffect, useState } from "react";
import { useAccount } from "@/context/account.context";
import { useRegion } from "@/context/region.context";
import { normalizeMembershipPlanId, planFor } from "@/lib/membership";
import { Sym } from "./AcIcon";

/* ---------- Club Rewards — the loyalty screen behind the membership card ----------
   Styled as a native account-portal page: light canvas, white hairline cards,
   ink type and brand-green accents, matching the other boards. Content follows
   the approved spec (tier + progress, balance, gained/redeemed/available,
   activity ledger, redeem CTA). Demo data, like the rest of the portal. */


const TIER = {
  toNext: 72, // % progress to Platinum
  ptsLeft: "2,550",
};

const BALANCE = { available: "12,450", trend: "+8.4%" };

const STATS: readonly { label: string; value: string; green?: boolean }[] = [
  { label: "Total Gained", value: "18,200" },
  { label: "Redeemed", value: "5,750" },
  { label: "Available", value: "12,450", green: true },
];

const ACTIVITY: readonly { title: string; date: string; amount: string; kind: "earn" | "redeem" }[] = [
  { title: "Purchase Bonus", date: "Today, 2:40 PM", amount: "+350 pts", kind: "earn" },
  { title: "Birthday Reward", date: "Oct 14, 2025", amount: "+500 pts", kind: "earn" },
  { title: "Redeemed: Free Coffee", date: "Oct 12, 2025", amount: "-150 pts", kind: "redeem" },
  { title: "Referral Bonus", date: "Oct 08, 2025", amount: "+1,000 pts", kind: "earn" },
  { title: "Redeemed: 20% Discount", date: "Sep 28, 2025", amount: "-800 pts", kind: "redeem" },
];

const card = "rounded-[24px] border border-hair-strong bg-white shadow-[0_16px_40px_-32px_rgba(10,23,18,.3)]";

export function RewardsBoard() {
  const { user, hydrated } = useAccount();
  const { country } = useRegion();
  const [barIn, setBarIn] = useState(false);

  // members only: this screen sits behind the membership card
  useEffect(() => {
    if (!hydrated) return;
    if (!user) window.location.replace("/login");
  }, [hydrated, user]);

  // let the tier progress bar sweep in on mount
  useEffect(() => {
    const t = setTimeout(() => setBarIn(true), 150);
    return () => clearTimeout(t);
  }, []);

  if (!hydrated || !user) return null;

  const redeemable = country === "India" ? "₹1,245" : "$124.50";

  /* the tier reads the stored plan from the region's plan sheet; a legacy or
     out-of-region plan id falls back to the region's Initial Membership */
  const plan = user.member ? planFor(country, normalizeMembershipPlanId(user.membershipPlan) ?? "initial") : null;
  const isIndia = country === "India";

  return (
    <div className="set">
      {/* shared account page head (the .set root supplies the 22px block rhythm) */}
      <div className="pg-head">
        <div>
          <h1 className="pg-title">{isIndia ? "Club Rewards" : "Rewards"}</h1>
          <p className="pg-sub">{isIndia ? "Mr Yoda Club · " : ""}Points, tier progress and recent activity.</p>
        </div>
        <div className="pg-actions">
          <a href="/shop-tests" className="pg-btn is-primary">
            <Sym n="redeem" />
            Redeem Points Now
          </a>
        </div>
      </div>

      <div className="grid gap-[22px]">
        {/* tier + balance side by side */}
        <div className="grid grid-cols-2 items-stretch gap-[18px] max-[900px]:grid-cols-1">
          {/* loyalty tier */}
          <section className={`${card} !p-[clamp(18px,2.2vw,24px)]`}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="t-chip uppercase tracking-[.08em]">Loyalty Tier</p>
                <h2 className="!mt-1.5 flex items-center gap-2 t-title">
                  <Sym n="workspace_premium" className="!text-[22px] text-brand" />
                  {plan ? plan.name : "No membership yet"}
                </h2>
              </div>
              <span
                className={`rounded-full !px-3 !py-1 t-chip uppercase tracking-[.06em] ${plan ? "bg-brand/10 text-accentink" : "bg-[#eceee9] text-ink-2"}`}
              >
                {plan ? plan.label : "Not a member"}
              </span>
            </div>
            <div className="!mt-6 flex items-center justify-between font-13">
              <span className="text-ink-2">{TIER.toNext}% to Platinum</span>
              <span className="font-semibold text-ink">{TIER.ptsLeft} pts left</span>
            </div>
            <div className="!mt-2 h-2 overflow-hidden rounded-full bg-[#eceee9]">
              <div
                className="h-full rounded-full bg-brand transition-[width] duration-[1100ms] ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none"
                style={{ width: barIn ? `${TIER.toNext}%` : "4%" }}
              />
            </div>
          </section>

          {/* available point balance */}
          <section className={`${card} !p-[clamp(18px,2.2vw,24px)]`}>
            <p className="t-caption">Available Point Balance</p>
            <div className="!mt-2 flex items-center justify-between gap-3">
              <p className="t-price text-[38px]">
                {BALANCE.available} <span className="text-[15px] font-medium tracking-normal text-ink-2">pts</span>
              </p>
              <span className="inline-flex items-center gap-1 rounded-full bg-brand/10 !px-2.5 !py-1 t-chip text-accentink">
                <Sym n="arrow_upward" className="!text-[13px]" />
                {BALANCE.trend}
              </span>
            </div>
            <p className="!mt-3 t-caption">Est. Redeemable Value: {redeemable}</p>
          </section>

        </div>

        {/* gained / redeemed / available */}
        <div className="grid grid-cols-3 gap-[14px] max-[480px]:grid-cols-1">
          {STATS.map((s) => (
            <div key={s.label} className={`${card} !px-5 !py-[18px]`}>
              <p className="truncate t-chip uppercase tracking-[.08em]">{s.label}</p>
              <p className={`!mt-1.5 t-price text-[clamp(20px,2vw,26px)] ${s.green ? "text-accentink" : "text-ink"}`}>
                {s.value} <span className="text-[13px] font-medium tracking-normal text-ink-2">pts</span>
              </p>
            </div>
          ))}
        </div>

        {/* activity ledger — full width at the bottom */}
        <section className={`${card} !p-3`}>
          <h3 className="!px-3 !pb-1 !pt-3 t-title-sm">Recent Rewards Activity</h3>
          {ACTIVITY.map((a) => {
            const earn = a.kind === "earn";
            return (
              <div
                key={`${a.title}-${a.date}`}
                className="flex items-center gap-4 rounded-[12px] border-t border-hair !px-3 !py-3.5 transition-colors first-of-type:border-t-0 hover:bg-[#ecf7ee]"
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate t-label">{a.title}</span>
                  <span className="!mt-0.5 block t-caption">{a.date}</span>
                </span>
                <span className={`shrink-0 font-14 font-semibold tabular-nums ${earn ? "text-accentink" : "text-ink-2"}`}>{a.amount}</span>
              </div>
            );
          })}
          <p className="!px-3 !pb-2 !pt-2 t-caption">Points apply automatically at checkout.</p>
        </section>
      </div>
    </div>
  );
}
