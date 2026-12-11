"use client";

import { useRegion } from "@/context/region.context";
import { planIdsFor, plansFor, type MembershipPlanId } from "@/lib/membership";

interface MembershipPlanSelectorProps {
  value: MembershipPlanId;
  onChange: (plan: MembershipPlanId) => void;
  className?: string;
  tone?: "light" | "dark";
}

/* the option grid: two columns; three from 1000px when a region sells five or more plans
   (the USA's six); one below 520px. Below 1000px a third column leaves ~120px of tile content,
   too narrow for the longest plan label and the "Panel + membership" pill. Literal class strings
   so Tailwind generates them. */
const gridClass = (count: number) =>
  count >= 5
    ? "grid-cols-2 min-[1000px]:grid-cols-3 max-[520px]:grid-cols-1"
    : count > 1
      ? "grid-cols-2 max-[520px]:grid-cols-1"
      : "grid-cols-1";

export function MembershipPlanSelector({ value, onChange, className = "", tone = "dark" }: MembershipPlanSelectorProps) {
  const light = tone === "light";
  const { country } = useRegion();
  const PLAN_IDS = planIdsFor(country);
  const plans = plansFor(country);
  return (
    <fieldset className={className}>
      <legend className="sr-only">Select a membership plan</legend>
      <div className={`grid gap-3 ${gridClass(PLAN_IDS.length)}`}>
        {PLAN_IDS.map((planId) => {
          const plan = plans[planId] ?? plans.initial;
          const selected = value === planId;
          return (
            <button
              key={planId}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(planId)}
              className={`flex min-h-[132px] flex-col rounded-[22px] border p-5 text-left transition-[border-color,background-color,transform] hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-brand-bright ${
                selected
                  ? "border-brand bg-brand/[.1] shadow-[inset_0_0_0_1px_rgba(53,179,74,.35)]"
                  : light ? "border-[#cfddc8] bg-white hover:border-brand/50 hover:bg-[#ecf7ee]" : "border-white/[.16] bg-white/[.045] hover:border-white/30 hover:bg-white/[.07]"
              }`}
            >
              {/* label above, pills under it in every tile: when they share a line the pill wraps in
                  some tiles and not others, and the price rows in one grid row stop lining up */}
              <span className="flex flex-col items-start gap-2">
                <span className={`t-eyebrow ${light ? "" : selected ? "text-brand-bright" : "text-[#dce5df]"}`}>
                  {plan.label}
                </span>
                <span className="flex flex-wrap items-center gap-2">
                  {/* the plan sheet's kind, as on the home cards; sits where the "Best value" pill sat */}
                  <span
                    className={`rounded-full px-2.5 py-1 t-chip ${
                      light ? (selected ? "bg-brand/15 text-accentink" : "bg-[#eef4ea] text-ink-2") : "bg-white/[.1] text-white/85"
                    }`}
                  >
                    {plan.kind === "panel" ? (country === "USA" ? "Specialist panel" : "Panel + membership") : "Membership"}
                  </span>
                  {plan.bestValue && PLAN_IDS.length > 1 && (
                    <span className="rounded-full bg-brand px-3 py-1 font-14 font-semibold text-[#031007]">Best value</span>
                  )}
                </span>
              </span>
              {/* price and billing sit at the foot of the tile (mt-auto): tiles in a grid row are the
                  same height, so the price rows line up even when one label takes two lines */}
              <span className={`mt-auto block pt-4 t-price text-[clamp(28px,2.4vw,36px)] ${light ? "text-emerald" : "text-white"}`}>
                {plan.priceLabel}
                {plan.cadence && <span className={`ml-1.5 font-16 font-medium tracking-normal ${light ? "text-ink-2" : "text-[#b8c6bd]"}`}>/{plan.cadence}</span>}
              </span>
              <span className={`mt-2 block font-14 leading-[1.45] ${light ? "text-ink-2" : "text-[#c3d0c8]"}`}>{plan.billingLabel}</span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
