"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAccount } from "@/context/account.context";
import {
  MEMBERSHIP_BENEFITS,
  MEMBERSHIP_SHEET_IN,
  planFor,
  membershipCheckoutHref,
  stageMembershipPurchase,
  type MembershipPlanDef,
  type MembershipPlanId,
} from "@/lib/membership";
import { Wrap } from "./Shared";
import { HomeFaq } from "./HomeFaq";
import { MembershipCard } from "./MembershipCard";
import { IncludedGlyph } from "./MembershipOptions";
import { MembershipPlanSelector } from "./MembershipPlanSelector";
import { KIND_LABEL, PlanDetailsButton, PlanDrawer } from "./PlanDrawer";
import { useMembershipPurchasePlan } from "./useMembershipPurchasePlan";
import { ArrowRight, Check } from "./ui";
import { beginNavigation } from "@/lib/route-loader-boot";

/* the two memberships the sheet leads with; the step copy below reads their prices from the data */
const INITIAL_PLAN = planFor("India", "initial");
const PREMIUM_PLAN = planFor("India", "premium");

const STEPS = [
  {
    number: "01",
    title: "Choose your plan",
    detail: `Initial Membership at ${INITIAL_PLAN.priceLabel}, Premium at ${PREMIUM_PLAN.priceLabel}, or a panel plan, each for 12 months and paid once.`,
  },
  {
    number: "02",
    title: "Verify your mobile number",
    detail: "Already signed in? You move straight to the membership summary.",
  },
  {
    number: "03",
    title: "Start using every benefit",
    detail: "Savings and wallet rewards apply automatically while your plan is active.",
  },
] as const;

/* the floating header's clearance when a hash lands on a section without its own scroll-mt (matches the plans' scroll-mt-[96px]) */
const HASH_HEADER_OFFSET = 96;

/* the hero's tile placeholders mute the tile text into bars of this colour; the CTA and price ones use the page's skeleton grey */
const BAR = "rounded-md bg-[#eef4ea] text-transparent";
const BAR_GREY = "rounded-md bg-[#e5eddf] text-transparent";

const FAQS = [
  {
    question: "Who does one membership cover?",
    answer: "You and the family members saved in your Mr Yoda account while your membership is active.",
  },
  {
    question: "How does the 10% test discount work?",
    answer: "It is applied to eligible tests at checkout and is capped at ₹1,000 on each order.",
  },
  {
    question: "When do wallet rewards arrive?",
    answer: "Five percent of the net paid amount is returned as wallet balance after an eligible completed booking.",
  },
  {
    question: "Can I change my mind?",
    answer: "The membership fee is refundable within seven days when no membership benefit has been used.",
  },
] as const;

/* one plan from the India sheet as a frosted-glass card over the plans section's colour field;
   the plan the sheet sets apart (highlight) takes dark glass. Name, price, cadence, billing line and
   bullets are the sheet's data, never retyped here. The whole card is the plan-details control: click,
   Enter or Space anywhere on it opens the PlanDrawer on that plan, and hovering lifts and brightens the
   whole card. Choose and the details arrow (PlanDrawer) stop the click so Choose only purchases. The
   arrow sits top-right on the name row, clear of Choose; the name keeps room for it (pr-14) and, from
   600px up, reserves two lines so the four price rows stay level when a long name wraps beside it.
   Light glass is bright (white at .74, .9 on hover) with a crisp inner top highlight so it does not read
   dull over the colour field; the dark card is near-solid deep green (.92) lit by a soft top-left radial
   (white .08 to transparent) so it is not a flat slab. The radial is the article's background-image and
   the tint its background-color, so no extra layer sits between the glass and the text. */
function SheetPlanCard({
  plan,
  onChoose,
  onDetails,
}: {
  plan: MembershipPlanDef;
  onChoose: (plan: MembershipPlanDef) => void;
  onDetails: (plan: MembershipPlanDef) => void;
}) {
  const dark = plan.highlight;
  return (
    <article
      role="button"
      tabIndex={0}
      aria-label={`${plan.name} plan details`}
      onClick={() => onDetails(plan)}
      onKeyDown={(e) => {
        /* only the card itself: Enter on the nested Choose button must not also open the drawer */
        if (e.target !== e.currentTarget) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onDetails(plan);
        }
      }}
      className={`group relative flex h-full cursor-pointer flex-col rounded-[28px] border p-7 backdrop-blur-2xl backdrop-saturate-[1.2] transition-[transform,background-color,border-color,box-shadow] duration-[220ms] ease-out hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-4 motion-reduce:transition-none max-[600px]:p-6 ${
        dark
          ? "border-white/15 bg-[#123527]/[.92] bg-[radial-gradient(120%_90%_at_0%_0%,rgba(255,255,255,.08),transparent_55%)] text-white shadow-[0_24px_60px_-40px_rgba(13,56,43,.55)] hover:border-white/30 hover:bg-[#123527]/[.97] hover:shadow-[0_32px_70px_-36px_rgba(13,56,43,.6)] focus-visible:outline-brand-bright"
          : "border-white/90 bg-white/[.74] text-emerald shadow-[inset_0_1px_0_rgba(255,255,255,.9),0_24px_60px_-40px_rgba(13,56,43,.35)] hover:border-brand/40 hover:bg-white/[.9] hover:shadow-[inset_0_1px_0_rgba(255,255,255,.9),0_32px_70px_-36px_rgba(13,56,43,.45)] focus-visible:outline-accentink"
      }`}
    >
      <PlanDetailsButton onClick={() => onDetails(plan)} dark={dark} className="top-5 right-7 bottom-auto max-[600px]:right-6" />
      <h3 className={`pr-14 font-22 font-semibold tracking-[-.02em] min-[600px]:min-h-[2.15em] ${dark ? "text-white" : "text-emerald"}`}>{plan.name}</h3>
      <p className="mt-5 flex flex-wrap items-baseline gap-x-2">
        <span className="text-[clamp(36px,2.9vw,44px)] font-semibold leading-none tracking-[-.045em] tabular-nums">{plan.priceLabel}</span>
        <span className={`font-15 ${dark ? "text-white/70" : "text-[#425b49]"}`}>/ {plan.cadence}</span>
        {plan.reportTime && <span className={`ml-1 self-center rounded-full px-2.5 py-1 font-13 font-medium ${dark ? "bg-white/[.12] text-white/90" : "bg-[#e5eddf] text-emerald"}`}>{plan.reportTime}</span>}
      </p>
      <p className={`mt-3 font-14 ${dark ? "text-white/70" : "text-[#425b49]"}`}>
        {plan.billingLabel} · {plan.duration}
      </p>
      <ul className={`mt-6 grid gap-3 border-t pt-6 ${dark ? "border-white/[.14]" : "border-[#123527]/[.12]"}`}>
        {plan.points.map((pt) => (
          <li key={pt} className={`flex items-start gap-3 font-15 leading-[1.5] ${dark ? "text-white/85" : "text-[#2f4636]"}`}>
            <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full ${dark ? "bg-brand-bright/[.18] text-brand-bright" : "bg-brand/10 text-accentink ring-1 ring-brand/15"}`}>
              <Check className="h-3 w-3" />
            </span>
            {pt}
          </li>
        ))}
      </ul>
      <div className="mt-auto pt-8">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation(); // the card around it opens the details drawer; Choose only purchases
            onChoose(plan);
          }}
          aria-label={`Choose ${plan.name}`}
          className={`group/choose flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-full bg-brand px-6 font-16 font-semibold text-white transition-[background-color,transform] hover:bg-[#2a9d40] active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-4 ${
            dark ? "focus-visible:outline-brand-bright" : "focus-visible:outline-accentink"
          }`}
        >
          Choose
          <ArrowRight className="h-4 w-4 transition-transform group-hover/choose:translate-x-0.5" />
        </button>
      </div>
    </article>
  );
}

/* `beforeFaq`: sections a route places ahead of the FAQ (the home puts Our care pathways and How it works there) */
export function MembershipSalesPage({ beforeFaq }: { beforeFaq?: ReactNode } = {}) {
  const router = useRouter();
  const { user, hydrated } = useAccount();
  const { planId: stagedPlanId, ready: purchaseHydrated } = useMembershipPurchasePlan();
  const active = Boolean(user?.member);
  const selectedPlanId = active && user?.membershipPlan ? user.membershipPlan : stagedPlanId;
  const selectedPlan = planFor("India", selectedPlanId);
  const controlsReady = hydrated && purchaseHydrated;

  /* the hero button and every plan card's Choose share this: members open their My Health,
     everyone else stages the plan and heads to the membership checkout (via login when signed out) */
  const purchase = (planId: MembershipPlanId) => {
    if (!controlsReady) return;
    beginNavigation(); // every branch below leaves the page
    if (active) {
      router.push("/account");
      return;
    }

    stageMembershipPurchase(planId);
    const checkoutHref = membershipCheckoutHref(planId);
    if (user) {
      router.push(checkoutHref);
      return;
    }

    router.push(`/login?next=${encodeURIComponent(checkoutHref)}`);
  };
  const addMembership = () => purchase(selectedPlanId);
  const choosePlan = (plan: MembershipPlanDef) => purchase(plan.id);

  /* the plan-details drawer: a card's arrow opens it on that plan; the last plan stays mounted while
     the sheet slides out. Its Choose runs the same purchase flow as the card's Choose. */
  const [detailsPlan, setDetailsPlan] = useState<MembershipPlanDef | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const showPlanDetails = (plan: MembershipPlanDef) => {
    setDetailsPlan(plan);
    setDetailsOpen(true);
  };
  const closePlanDetails = useCallback(() => setDetailsOpen(false), []);

  /* /#plans, /#explore-testing, /#how-it-works (any hash whose section exists): the browser jumps to
     the section before hydration, then the hero's plan controls and the Simple value price replace
     their skeletons above it and push it down. Once the controls are in, line the target up again
     (sections with their own scroll-mt land through scrollIntoView, the rest take the floating
     header's clearance), and once more after 300ms when the layout has settled. Only with a hash. */
  useEffect(() => {
    if (!controlsReady) return;
    let id = window.location.hash.slice(1);
    if (!id) return;
    try {
      id = decodeURIComponent(id);
    } catch {
      /* a malformed hash lands nowhere, as in the browser */
    }
    const land = () => {
      const el = document.getElementById(id);
      if (!el) return;
      if (parseFloat(getComputedStyle(el).scrollMarginTop) > 0) el.scrollIntoView({ block: "start" });
      else window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - HASH_HEADER_OFFSET });
    };
    land();
    const t = window.setTimeout(land, 300);
    return () => window.clearTimeout(t);
  }, [controlsReady]);

  return (
    <div className="relative -mt-[5rem] overflow-hidden bg-[#fbfcf8] pt-[80px] text-emerald">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[820px] bg-[radial-gradient(circle_at_76%_22%,rgba(53,179,74,.09),transparent_34%),radial-gradient(circle_at_10%_24%,rgba(193,216,173,.16),transparent_38%)]" />
      <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[.22] [background-image:linear-gradient(rgba(33,86,46,.08)_1px,transparent_1px),linear-gradient(90deg,rgba(33,86,46,.08)_1px,transparent_1px)] [background-size:80px_80px]" />

      <section className="relative border-b border-[#dce5d8] pb-16 pt-14 max-[900px]:pb-14 max-[600px]:pt-10">
        <Wrap>
          <div className="grid grid-cols-[.92fr_1.08fr] items-center gap-[clamp(54px,7vw,110px)] max-[1040px]:grid-cols-1">
            <div className="max-w-[650px]">
              <div className="inline-flex items-center gap-2 rounded-full border border-brand/20 bg-brand/[.06] px-4 py-2.5 text-[14px] font-bold uppercase tracking-[.2em] text-accentink">
                <span className="h-1.5 w-1.5 rounded-full bg-brand" />
                Mr Yoda Club
              </div>
              <h1 className="mt-7 max-w-[640px] text-[clamp(46px,5.7vw,82px)] font-semibold leading-[.98] tracking-[-.055em] text-emerald">
                Better care for your whole family.
              </h1>
              <p className="mt-7 max-w-[590px] font-20 leading-[1.65] text-[#425b49]">
                Four yearly plans, paid once. Every active membership makes eligible bookings simpler with collection at home, lower test prices and rewards that come back to you.
              </p>


              {!controlsReady ? (
                <div aria-hidden className="mt-9 grid max-w-[590px] animate-pulse grid-cols-2 gap-3 max-[520px]:grid-cols-1 motion-reduce:animate-none">
                  {/* one tile per India plan, each laid out exactly like a MembershipPlanSelector tile (same
                      padding, type sizes and text, the text muted into bars), so the hero is the same height
                      before and after the selector hydrates and a hash landing below it does not move */}
                  {MEMBERSHIP_SHEET_IN.plans.map((plan) => (
                    <div key={plan.id} className="flex min-h-[132px] flex-col rounded-[22px] border border-[#dce5d8] bg-white p-5 text-left">
                      <span className="flex flex-col items-start gap-2">
                        <span className={`font-15 font-bold uppercase tracking-[.14em] ${BAR}`}>{plan.label}</span>
                        <span className="flex flex-wrap items-center gap-2">
                          <span className={`rounded-full px-2.5 py-1 font-12 font-semibold tracking-[-.01em] ${BAR}`}>{KIND_LABEL[plan.kind]}</span>
                          {plan.bestValue && <span className={`rounded-full px-3 py-1 font-14 font-bold ${BAR}`}>Best value</span>}
                        </span>
                      </span>
                      <span className="mt-auto block pt-4 text-[clamp(28px,2.4vw,36px)] font-semibold leading-none tracking-[-.04em] text-transparent">
                        <span className={BAR}>{plan.priceLabel}</span>
                        <span className="ml-1.5 font-16 font-medium tracking-normal">/{plan.cadence}</span>
                      </span>
                      <span className="mt-2 block font-14 leading-[1.45] text-transparent">
                        <span className={BAR}>{plan.billingLabel}</span>
                      </span>
                    </div>
                  ))}
                </div>
              ) : !active ? (
                <MembershipPlanSelector
                  tone="light"
                  value={selectedPlanId}
                  onChange={stageMembershipPurchase}
                  className="mt-9 max-w-[590px]"
                />
              ) : (
                <div className="mt-9 flex min-h-[132px] max-w-[590px] items-center justify-between gap-5 rounded-[22px] border border-brand/25 bg-brand/[.08] p-5">
                  <div>
                    <p className="font-15 font-bold uppercase tracking-[.14em] text-accentink">Membership active</p>
                    <p className="mt-2 font-20 font-semibold text-emerald">{selectedPlan.label} plan</p>
                  </div>
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand text-[#031007]">
                    <Check className="h-5 w-5" />
                  </span>
                </div>
              )}

              {!controlsReady ? (
                /* the CTA row for the default plan, laid out like the real one (pill + two-line price note in a
                   wrapping row) so it wraps at the same width and keeps the hero's height while hydrating */
                <div aria-hidden className="mt-8 flex flex-wrap items-center gap-4 animate-pulse motion-reduce:animate-none">
                  <span className="inline-flex min-h-14 items-center justify-center gap-3 rounded-full bg-[#e5eddf] px-8 font-16 font-semibold text-transparent">
                    Add {INITIAL_PLAN.label.toLowerCase()} plan to cart
                    <span className="h-4.5 w-4.5" />
                  </span>
                  <span className="font-15 leading-[1.5] text-transparent">
                    <span className={`block w-fit font-semibold ${BAR_GREY}`}>{INITIAL_PLAN.priceLabel} / {INITIAL_PLAN.cadence}</span>
                    <span className={BAR_GREY}>{INITIAL_PLAN.billingLabel}</span>
                  </span>
                </div>
              ) : (
                <>
                  <div className="mt-8 flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={addMembership}
                      className="group inline-flex min-h-14 items-center justify-center gap-3 rounded-full bg-brand px-8 font-16 font-semibold text-white shadow-[0_16px_32px_-18px_rgba(53,179,74,.45)] transition-[transform,background-color] hover:-translate-y-0.5 hover:bg-[#2a9d40] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accentink"
                    >
                      {active ? "Open your membership" : `Add ${selectedPlan.label.toLowerCase()} plan to cart`}
                      <ArrowRight className="h-4.5 w-4.5 transition-transform group-hover:translate-x-0.5" />
                    </button>
                    {!active && (
                      <p className="font-15 leading-[1.5] text-[#425b49]">
                        <span className="block font-semibold text-emerald">{selectedPlan.priceLabel} / {selectedPlan.cadence}</span>
                        {selectedPlan.billingLabel}
                      </p>
                    )}
                  </div>
                </>
              )}
            </div>

            <div className="relative mx-auto w-full max-w-[650px] py-12 max-[1040px]:mt-4 max-[1040px]:max-w-[620px]">
              <div aria-hidden className="absolute inset-[8%] rounded-full bg-brand/10 blur-[90px]" />
              {controlsReady ? (
                <MembershipCard plan={selectedPlan} className="relative rotate-[-1.5deg] transition-transform duration-500 hover:rotate-0 hover:scale-[1.01]" />
              ) : (
                /* the card's own footprint (600px cap, 1.6 aspect, 24px radius under 600px) so the column is the same height before and after */
                <div aria-hidden className="relative mx-auto w-full max-w-[600px]">
                  <div className="aspect-[1.6] animate-pulse rounded-[30px] border border-[#dce5d8] bg-[#eaf0e5] max-[600px]:rounded-[24px] motion-reduce:animate-none" />
                </div>
              )}
            </div>
          </div>
        </Wrap>
      </section>

      {/* the client's India plan sheet: the shared-benefits strip, the four plans and the small print.
          /membership#plans (the home page's Compare plans) lands here, clear of the floating header. */}
      <section id="plans" className="relative scroll-mt-[96px] border-b border-[#dce5d8] py-[120px] max-[700px]:py-20">
        <Wrap>
          <div className="flex items-end justify-between gap-12 max-[850px]:flex-col max-[850px]:items-start">
            <div className="max-w-[720px]">
              <p className="text-[14px] font-bold uppercase tracking-[.22em] text-accentink">Plans</p>
              <h2 className="mt-5 text-[clamp(38px,4.6vw,62px)] font-semibold leading-[1.02] tracking-[-.045em] text-emerald">{MEMBERSHIP_SHEET_IN.title}</h2>
            </div>
            <p className="max-w-[420px] font-18 leading-[1.7] text-[#425b49]">{MEMBERSHIP_SHEET_IN.subtitle}</p>
          </div>

          {/* no colour field behind the cards (2026-09-15, on request: "remove bg behind plans cards"):
              the strip and the cards sit straight on the club page's canvas */}
          <div className="relative mt-14">
            <div className="relative rounded-[30px] border border-white/90 bg-white/[.74] px-8 py-7 shadow-[inset_0_1px_0_rgba(255,255,255,.9),0_24px_60px_-40px_rgba(13,56,43,.3)] backdrop-blur-2xl backdrop-saturate-[1.2] max-[600px]:px-6 max-[600px]:py-6">
              <p className="text-[13px] font-bold uppercase tracking-[.18em] text-accentink">{MEMBERSHIP_SHEET_IN.includedLabel}</p>
              <ul className="mt-5 grid grid-cols-5 gap-x-6 gap-y-5 max-[1100px]:grid-cols-3 max-[600px]:grid-cols-2">
                {MEMBERSHIP_SHEET_IN.included.map((benefit) => (
                  <li key={benefit.text} className="flex items-center gap-3 font-15 leading-[1.45] text-emerald max-[600px]:flex-col max-[600px]:items-start">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand/10 text-accentink ring-1 ring-brand/15">
                      <IncludedGlyph icon={benefit.icon} />
                    </span>
                    {benefit.text}
                  </li>
                ))}
              </ul>
            </div>

            <div className="relative mt-5 grid grid-cols-4 gap-4 max-[1100px]:grid-cols-2 max-[600px]:grid-cols-1">
              {MEMBERSHIP_SHEET_IN.plans.map((plan) => (
                <SheetPlanCard key={plan.id} plan={plan} onChoose={choosePlan} onDetails={showPlanDetails} />
              ))}
            </div>
          </div>

          <p className="mt-8 max-w-[720px] font-14 leading-[1.6] text-[#425b49]">{MEMBERSHIP_SHEET_IN.footnotes.join(" ")}</p>
        </Wrap>

        <PlanDrawer plan={detailsPlan} sheet={MEMBERSHIP_SHEET_IN} open={detailsOpen} onClose={closePlanDetails} onJoin={choosePlan} joinLabel="Choose" />
      </section>

      <section className="relative py-[120px] max-[700px]:py-20">
        <Wrap>
          <div className="flex items-end justify-between gap-12 max-[850px]:flex-col max-[850px]:items-start">
            <div className="max-w-[720px]">
              <p className="text-[14px] font-bold uppercase tracking-[.22em] text-accentink">Everything included</p>
              <h2 className="mt-5 text-[clamp(38px,4.6vw,62px)] font-semibold leading-[1.02] tracking-[-.045em] text-emerald">Membership designed around repeat care.</h2>
            </div>
            <p className="max-w-[420px] font-18 leading-[1.7] text-[#425b49]">Every current Club benefit for one household account.</p>
          </div>

          <div className="mt-14 grid grid-cols-4 gap-4 max-[1040px]:grid-cols-2 max-[620px]:grid-cols-1">
            {MEMBERSHIP_BENEFITS.map((benefit, index) => (
              <article key={benefit.title} className="group flex min-h-[300px] flex-col rounded-[26px] border border-[#dce5d8] bg-white p-7 transition-[border-color,transform,background-color] hover:-translate-y-1 hover:border-brand/35 hover:bg-[#f5f9f1]">
                <div className="flex items-center justify-between">
                  <span className="grid h-11 w-11 place-items-center rounded-full bg-brand/10 text-accentink ring-1 ring-brand/15"><Check className="h-5 w-5" /></span>
                  <span aria-hidden className="font-14 font-semibold tabular-nums text-[#425b49]">0{index + 1}</span>
                </div>
                <h3 className="mt-auto pt-12 text-(length:--clamp-22) font-semibold tracking-[-.025em] text-emerald max-[1300px]:text-(length:--clamp-20)">{benefit.title}</h3>
                <p className="mt-3 font-16 leading-[1.65] text-[#425b49]">{benefit.detail}</p>
              </article>
            ))}
          </div>
        </Wrap>
      </section>

      <section className="relative border-y border-[#dce5d8] bg-[#f0f5eb] py-24 max-[700px]:py-16">
        <Wrap>
          <div className="grid grid-cols-[.8fr_1.2fr] items-center gap-20 max-[900px]:grid-cols-1 max-[900px]:gap-12">
            <div>
              <p className="text-[14px] font-bold uppercase tracking-[.22em] text-accentink">Simple value</p>
              {controlsReady ? (
                <>
                  <p className="mt-5 text-[clamp(58px,8vw,108px)] font-semibold leading-none tracking-[-.065em] text-emerald">{selectedPlan.priceLabel}</p>
                  <p className="mt-3 font-18 text-[#425b49]">/{selectedPlan.cadence} · {selectedPlan.supportingCopy}</p>
                </>
              ) : (
                /* the default plan's price and line at the real type sizes, muted into bars, so this section
                   (above the home's hash targets) is the same height before and after the price hydrates */
                <div aria-hidden className="animate-pulse motion-reduce:animate-none">
                  <p className="mt-5 text-[clamp(58px,8vw,108px)] font-semibold leading-none tracking-[-.065em] text-transparent">
                    <span className="rounded-[24px] bg-[#e5eddf]">{INITIAL_PLAN.priceLabel}</span>
                  </p>
                  <p className="mt-3 font-18 text-transparent">
                    <span className={BAR_GREY}>/{INITIAL_PLAN.cadence} · {INITIAL_PLAN.supportingCopy}</span>
                  </p>
                </div>
              )}
            </div>
            <div className="grid grid-cols-3 gap-4 max-[650px]:grid-cols-1">
              <div className="rounded-[22px] border border-[#dce5d8] bg-white p-6">
                <p className="font-28 font-semibold tracking-[-.035em] text-accentink">Every booking</p>
                <p className="mt-2 font-16 leading-[1.6] text-[#425b49]">Home sample collection included on eligible orders.</p>
              </div>
              <div className="rounded-[22px] border border-[#dce5d8] bg-white p-6">
                <p className="font-28 font-semibold tracking-[-.035em] text-accentink">Up to ₹1,000</p>
                <p className="mt-2 font-16 leading-[1.6] text-[#425b49]">Maximum 10% test discount on each order.</p>
              </div>
              <div className="rounded-[22px] border border-[#dce5d8] bg-white p-6">
                <p className="font-28 font-semibold tracking-[-.035em] text-accentink">5% back</p>
                <p className="mt-2 font-16 leading-[1.6] text-[#425b49]">Wallet rewards on the net eligible amount paid.</p>
              </div>
            </div>
          </div>
        </Wrap>
      </section>

      <section className="relative py-[120px] max-[700px]:py-20">
        <Wrap>
          <div className="grid grid-cols-[.8fr_1.2fr] gap-20 max-[900px]:grid-cols-1 max-[900px]:gap-12">
            <div>
              <p className="text-[14px] font-bold uppercase tracking-[.22em] text-accentink">How it works</p>
              <h2 className="mt-5 text-[clamp(38px,4vw,56px)] font-semibold leading-[1.04] tracking-[-.045em] text-emerald">From cart to covered in three steps.</h2>
            </div>
            <ol className="border-t border-[#dce5d8]">
              {STEPS.map((step) => (
                <li key={step.number} className="grid grid-cols-[70px_1fr] gap-5 border-b border-[#dce5d8] py-7">
                  <span className="font-15 font-semibold text-accentink tabular-nums">{step.number}</span>
                  <div>
                    <h3 className="font-22 font-semibold tracking-[-.02em] text-emerald">{step.title}</h3>
                    <p className="mt-2 max-w-[580px] font-16 leading-[1.65] text-[#425b49]">{step.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </Wrap>
      </section>

      {beforeFaq}

      {/* the questions, in the same FAQ block every inner page uses */}
      <HomeFaq items={FAQS.map((item) => ({ q: item.question, a: item.answer }))} moreHref="/faqs" compact />

    </div>
  );
}
