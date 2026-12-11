"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import Reveal from "./Reveal";
import { ArrowRight, Check } from "./ui";
import { PlanDrawer, KIND_LABEL } from "./PlanDrawer";
import { useRegion } from "@/context/region.context";
import { membershipSheetFor, planFor, membershipCheckoutHref, stageMembershipPurchase, type MembershipPlanId } from "@/lib/membership";
import { beginNavigation } from "@/lib/route-loader-boot";

/* ---------- A panel plan on its product page (brief 2026-09-23; light card since 2026-09-24, user: "make it lighter card instead of dark") ----------
   The product pages sold only one-time kits; the client's plan sheet also sells each panel as a yearly
   plan with the membership built in (DNA Decoder $499 a year / ₹49,999; MedMatch Plus $499 / MedMatch
   ₹24,999). This card carries one plan: its own bullets and copy from src/lib/membership.ts, Choose plan
   stages it and goes to the membership checkout, Plan details opens the same drawer as the landing
   page. The one-time kit stays on the page as the pay-once option, which the note under the buttons says. */
export function MembershipPlanCard({
  planId,
  note = "Prefer to pay once? Every kit below is available without a membership.",
  className = "",
}: {
  planId: MembershipPlanId;
  note?: string;
  className?: string;
}) {
  const { country } = useRegion();
  const router = useRouter();
  const plan = planFor(country, planId);
  const sheet = membershipSheetFor(country);
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const choose = () => {
    beginNavigation();
    stageMembershipPurchase(plan.id);
    router.push(membershipCheckoutHref(plan.id));
  };

  return (
    <>
      <Reveal className={`mx-auto max-w-[1120px] ${className || "mt-14 max-[600px]:mt-10"}`}>
        <article
          className="relative grid grid-cols-[minmax(0,5fr)_minmax(0,7fr)] overflow-hidden rounded-[28px] border border-hair-strong bg-white text-ink shadow-[0_30px_70px_-40px_rgba(10,23,18,.6)] max-[900px]:grid-cols-1"
          aria-labelledby="dna-plan-h"
        >
          {/* the plan's photo, the same one the landing page card wears */}
          <div className="relative min-h-[260px] max-[900px]:aspect-[16/9] max-[900px]:min-h-0">
            <img src={plan.image} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
            <span aria-hidden className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-r from-transparent to-white/80 max-[900px]:hidden" />
            <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-20 bg-gradient-to-t from-white/90 to-transparent max-[900px]:block" />
          </div>

          <div className="flex flex-col p-10 max-[900px]:p-7 max-[600px]:p-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex rounded-full bg-[#F3F6F3] px-3 py-1.5 t-eyebrow text-ink-2">{KIND_LABEL[plan.kind]}</span>
              <span className="inline-flex rounded-full bg-brand/12 px-3 py-1.5 t-eyebrow text-accentink">Membership included</span>
            </div>
            <h3 id="dna-plan-h" className="mt-5 t-h3">
              {plan.name} + a year of membership
            </h3>
            <p className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="t-price font-40">{plan.priceLabel}</span>
              <span className="t-secondary">/ {plan.cadence}</span>
              {plan.reportTime && <span className="self-center rounded-full bg-brand/12 px-2.5 py-1 t-chip text-accentink">{plan.reportTime}</span>}
              <span className="t-caption">{plan.billingLabel} · {plan.duration}</span>
            </p>
            <p className="mt-4 max-w-[540px] t-body">{plan.supportingCopy}</p>
            <ul className="mt-6 grid gap-2.5 max-[600px]:gap-2">
              {plan.points.map((pt) => (
                <li key={pt} className="flex items-start gap-3 t-secondary">
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand/12 text-accentink">
                    <Check className="h-3 w-3" />
                  </span>
                  {pt}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button type="button" onClick={choose} className="btn-primary h-13 px-7">
                Choose plan · {plan.priceLabel}
                <ArrowRight className="h-4 w-4 -rotate-45" />
              </button>
              <button type="button" onClick={() => setOpen(true)} className="btn-secondary h-13 px-6">
                Plan details
              </button>
            </div>
            <p className="mt-6 t-caption">{note}</p>
          </div>
        </article>
      </Reveal>
      <PlanDrawer plan={plan} sheet={sheet} open={open} onClose={close} onJoin={choose} joinLabel="Choose" />
    </>
  );
}

/* the DNA Decoder page's instance, leading its "Choose your panel" section */
export function DnaMembershipPlan() {
  return <MembershipPlanCard planId="dna-decoder" />;
}
