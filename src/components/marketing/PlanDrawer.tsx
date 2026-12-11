"use client";

import { useEffect, useRef } from "react";
import { ArrowRight, Check, Close } from "./ui";
import { IncludedGlyph } from "./MembershipOptions";
import type { MembershipPlanDef, MembershipSheet } from "@/lib/membership";
import { PREMIUM_VISIT_PANEL, PREMIUM_VISIT_PANEL_TOTAL } from "@/lib/premium-visit-panel";
import { IncludedGroup, MeasureGlyph, ConditionGlyph } from "./IncludedGroup";
import { useRegion } from "@/context/region.context";
import { USA_MEMBERSHIP_GUIDE, USA_PANEL } from "@/lib/usa-membership-panel";
import { UsaBiomarkerDetails } from "./UsaBiomarkerDetails";

/* ---------- Plan details drawer ----------
   The Explore Tests drawer chrome (600px sheet from the right, #f7f9f6, header bar with a close
   square, Escape and overlay close, Lenis paused) carrying one plan from the client's plan sheet:
   kind, name, price, the plan's own bullets, the region's shared benefits and the small print, then
   the Join action. Opened from the arrow that appears on a plan card (PlanDetailsButton). Copy is
   the sheet's; the three headings below ("Plan details", "What this plan includes", the join label)
   are the drawer's own. */
export const KIND_LABEL: Record<MembershipPlanDef["kind"], string> = { membership: "Membership", panel: "Panel + membership" };

export function PlanDrawer({
  plan,
  sheet,
  open,
  onClose,
  onJoin,
  joinLabel = "Join",
}: {
  /* the last opened plan stays while the sheet slides out, so it does not empty mid-animation */
  plan: MembershipPlanDef | null;
  sheet: MembershipSheet;
  open: boolean;
  onClose: () => void;
  onJoin: (plan: MembershipPlanDef) => void;
  joinLabel?: string;
}) {
  const closeBtn = useRef<HTMLButtonElement>(null);
  const { country } = useRegion();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const lenis = (window as unknown as { lenis?: { stop: () => void; start: () => void } }).lenis;
    lenis?.stop();
    closeBtn.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      lenis?.start();
    };
  }, [open, onClose]);

  return (
    <div className={`fixed inset-0 z-[90] ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
      <div onClick={onClose} className={`absolute inset-0 bg-[#0a1712]/40 backdrop-blur-[2px] transition-opacity duration-[480ms] ease-out ${open ? "opacity-100" : "opacity-0"}`} />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={plan ? `${plan.name} plan details` : "Plan details"}
        data-lenis-prevent
        className={`absolute right-0 top-0 flex h-full w-[600px] max-w-[94vw] flex-col overflow-hidden bg-[#f7f9f6] will-change-transform ${open ? "shadow-[-30px_0_80px_-40px_rgba(10,23,18,.45)]" : "shadow-none"} transition-[translate,box-shadow] duration-[560ms] ease-[cubic-bezier(.32,.72,0,1)] motion-reduce:transition-none ${open ? "translate-x-0" : "translate-x-full"}`}
      >
        {plan && (
          <>
            <div className="flex items-center justify-between gap-4 border-b border-hair-strong px-10 py-6 max-[600px]:px-5 max-[600px]:py-4">
              <span className="t-title">Plan details</span>
              <button
                ref={closeBtn}
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="grid h-12 w-12 shrink-0 place-items-center rounded-[14px] border border-hair-strong bg-white text-[#15692F] transition-colors hover:bg-[#ecf7ee]"
              >
                <Close className="h-5 w-5" />
              </button>
            </div>

            <div data-lenis-prevent className={`flex-1 overflow-y-auto overscroll-contain px-10 pb-12 pt-10 transition-[opacity,transform] duration-[520ms] ease-[cubic-bezier(.32,.72,0,1)] motion-reduce:transition-none max-[600px]:px-5 max-[600px]:pt-7 ${open ? "translate-x-0 opacity-100 delay-[90ms]" : "translate-x-6 opacity-0"}`}>
              <span className="inline-flex rounded-full bg-[#e9f0ea] px-3 py-1.5 t-eyebrow">{country === "USA" && plan.kind === "panel" ? "Specialist panel" : KIND_LABEL[plan.kind]}</span>
              <h2 className="mt-4 t-h2">{plan.name}</h2>
              <p className="mt-5 flex flex-wrap items-baseline gap-x-2 gap-y-2">
                <span className={`t-price ${plan.pricingPending ? "text-[26px]" : "text-[40px]"}`}>{plan.priceLabel}</span>
                {plan.cadence && <span className="t-secondary">/ {plan.cadence}</span>}
                {plan.listPriceLabel && <s className="t-secondary text-ink-2"><span className="sr-only">Was </span>{plan.listPriceLabel}</s>}
                {plan.reportTime && <span className="ml-1 self-center rounded-full bg-brand/12 px-2.5 py-1 t-chip text-accentink">{plan.reportTime}</span>}
              </p>
              <p className="mt-2 t-secondary">
                {plan.billingLabel} · {plan.duration}
              </p>
              {/* the brief's tagline, upright (2026-09-16, "dont use italic font") */}
              <p className="mt-5 t-lead font-medium text-ink">{plan.tagline}</p>
              <p className="mt-3 t-lead">{plan.supportingCopy}</p>
              {/* the brief's "know more" (2026-09-23): a plain text link out to the plan's own page */}
              {plan.knowMore.href !== "#plan-details" && <a
                href={plan.knowMore.href}
                className="group/km mt-4 inline-flex items-center gap-2 t-label font-semibold text-[#15692F] underline decoration-[#15692F]/30 underline-offset-[5px] transition-colors hover:text-[#0D382B] hover:decoration-[#0D382B]/50"
              >
                {plan.knowMore.label}
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover/km:translate-x-0.5" />
              </a>}

              <hr className="my-9 border-hair-strong" />

              <p className="t-title-sm">What this plan includes</p>
              <ul className="mt-4 grid gap-3">
                {plan.points.map((pt) => (
                  <li key={pt} className="flex items-start gap-3 t-secondary">
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand/15 text-accentink">
                      <Check className="h-3 w-3" />
                    </span>
                    {pt}
                  </li>
                ))}
              </ul>

              {/* Premium: what each testing visit measures, as the package drawer's accordion (2026-09-16,
                  "show the 100+ biomarkers as list with accordion for premium plans both regions along with
                  possible conditions"). The region's own word: the USA sheet counts biomarkers, India parameters. */}
              {country === "USA" && plan.id === "premium" && <div className="mt-8 grid gap-3">
                <h3 className="t-title-sm">Every biomarker, at both visits</h3>
                <p className="t-secondary">{plan.visitRule}</p>
                {USA_PANEL.categories.map((category) => <details key={category.name} data-biomarker-category className="rounded-[20px] border border-hair bg-white px-5 py-4">
                  <summary className="cursor-pointer t-label">{category.name} · {category.sourceCount}</summary>
                  <div className="mt-2"><UsaBiomarkerDetails category={category} flat /></div>
                </details>)}
              </div>}
              {/* Praveen's package content (6 Nov 2026), in the membership framing */}
              {country === "USA" && plan.id === "premium" && (() => {
                const G = USA_MEMBERSHIP_GUIDE;
                const list = (items: readonly string[]) => (
                  <ul className="mt-3 grid gap-2.5">
                    {items.map((t) => (
                      <li key={t} className="flex items-start gap-3 t-secondary">
                        <span aria-hidden className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-ink-2" />{t}
                      </li>
                    ))}
                  </ul>
                );
                return (
                  <div className="mt-9 grid gap-8">
                    <section><h3 className="t-title-sm">What&rsquo;s included</h3><p className="mt-3 t-secondary">{G.included}</p><p className="mt-2 t-caption">{G.types}</p></section>
                    <section><h3 className="t-title-sm">What you&rsquo;ll receive</h3>{list(G.receive)}</section>
                    <section><h3 className="t-title-sm">Before each visit</h3>{list(G.before)}</section>
                    <section><h3 className="t-title-sm">Who it&rsquo;s for</h3>{list(G.whoFor)}</section>
                    <p className="t-caption">{G.disclaimer}</p>
                  </div>
                );
              })()}
              {country !== "USA" && plan.id === "premium" && (() => {
                const unit = /parameter/i.test(plan.points.join(" ")) ? "parameters" : "biomarkers";
                return (
                  <>
                    <p className="mt-8 t-title-sm">{plan.visitRule ? "What visit 1 measures" : "What each testing visit measures"}</p>
                    <p className="mt-2 t-secondary">
                      {PREMIUM_VISIT_PANEL_TOTAL} {unit} across {PREMIUM_VISIT_PANEL.groups.length} body systems, from one blood draw and a urine sample.
                    </p>
                    {/* the brief's rules (2026-09-23): the panel is fixed, add-ons at 10% off, non-members pay full price;
                        India's visits differ from 22 Oct (visitRule) */}
                    <p className="mt-2 t-caption">
                      {plan.visitRule ?? "The panel is fixed and the same at every visit. Members add any other test at 10% off. Not a member? The same panel can be booked once at full price."}
                    </p>
                    <div key={plan.id} className="mt-4 grid gap-3">
                      {PREMIUM_VISIT_PANEL.groups.map((g, i) => (
                        <IncludedGroup key={g.title} title={g.title} count={g.items.length} unit={unit} icon={<MeasureGlyph />} items={g.items} defaultOpen={i === 0} />
                      ))}
                      <IncludedGroup title="Possible conditions" count={PREMIUM_VISIT_PANEL.conditions.length} unit="conditions" icon={<ConditionGlyph />} items={PREMIUM_VISIT_PANEL.conditions} variant="chips" />
                    </div>
                  </>
                );
              })()}

              <p className="mt-8 t-title-sm">{sheet.includedLabel}</p>
              <ul className="mt-4 grid gap-3">
                {sheet.included.map((b) => (
                  <li key={b.text} className="flex items-center gap-3 t-secondary">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white text-accentink ring-1 ring-hair-strong">
                      <IncludedGlyph icon={b.icon} />
                    </span>
                    {b.text}
                  </li>
                ))}
              </ul>

              <p className="mt-8 t-caption">{sheet.footnotes.join(" ")}</p>

              <button
                type="button"
                onClick={() => onJoin(plan)}
                className="btn-secondary mt-10 h-14 w-full text-[16px]"
              >
                {joinLabel}{!plan.pricingPending && ` · ${plan.priceLabel}`}
                <ArrowRight className="h-5 w-5 -rotate-45" />
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}

/* the round arrow a plan card shows on hover (always on touch widths); place it inside a
   `group relative` card, it positions itself bottom-right */
export function PlanDetailsButton({ onClick, dark = false, className = "" }: { onClick: () => void; dark?: boolean; className?: string }) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      aria-label="Plan details"
      className={`absolute bottom-5 right-5 z-[2] grid h-10 w-10 place-items-center rounded-full border transition-[opacity,background-color,transform] duration-200 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 max-[1000px]:opacity-100 hover:-translate-y-px ${
        dark ? "border-white/35 bg-white/10 text-white hover:bg-white/20" : "border-hair-strong bg-white text-ink hover:bg-[#ecf7ee]"
      } ${className}`}
    >
      <ArrowRight className="h-4 w-4" />
    </button>
  );
}
