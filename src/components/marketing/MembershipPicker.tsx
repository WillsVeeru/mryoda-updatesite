"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { useAccount } from "@/context/account.context";
import { useRegion } from "@/context/region.context";
import { COMPLIMENTARY_MEMBERSHIP_ID, FREE_MEMBERSHIP_THRESHOLD_IN, fmt } from "@/lib/catalog";
import {
  ORDER_MEMBERSHIP_EVENT,
  benefitsFor,
  membershipSheetFor,
  planFor,
  readOrderMembership,
  setOrderMembership,
  type OrderMembershipPlanId,
} from "@/lib/membership";
import { useCart } from "./CartProvider";
import { IncludedGlyph } from "./MembershipOptions";
import { TIER } from "./MembershipTierCard";
import { Close } from "./ui";

/* ============================================================
   Membership in the order summary, for non-members (user 2026-09-30, after the app's
   Cart / Membership box): Initial, then Premium, one under the other; pick one to add it to this
   order. Member prices (10%) apply to the tests at once and the plan is paid with the order; the
   checkout starts the membership when the order is placed. Each plan has "See benefits", a pop-up
   with the plan's benefits and an Add / Remove button, so nobody leaves the checkout to read them.
   Not offered to members, nor when the order already earns the free Initial year (India, ₹9,999+).
   ============================================================ */

const subscribe = (cb: () => void) => {
  window.addEventListener("storage", cb);
  window.addEventListener(ORDER_MEMBERSHIP_EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(ORDER_MEMBERSHIP_EVENT, cb);
  };
};
const serverChoice = () => null;

/* the membership riding on this order: the plan (or null), its price, and whether it is offered at all */
export function useOrderMembership() {
  const { user } = useAccount();
  const { items } = useCart();
  const { country } = useRegion();
  const chosen = useSyncExternalStore(subscribe, readOrderMembership, serverChoice);
  // USA pricing and mixed-product membership bundles are not approved yet.
  // Ignore an old staged add-on in USA without deleting India's saved selection.
  const offered = country !== "USA" && !user?.member && !items.some((l) => l.id === COMPLIMENTARY_MEMBERSHIP_ID);
  const planId = offered ? chosen : null;
  const plan = planId ? planFor(country, planId) : null;
  return { offered, planId, plan, fee: plan?.price ?? 0 };
}

const Check = ({ className = "h-3.5 w-3.5" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
    <path d="M9.55 15.15 18.02 6.68a1 1 0 0 1 1.41 0 1 1 0 0 1 0 1.41l-9.17 9.2a1 1 0 0 1-1.42 0l-4.3-4.3a1 1 0 0 1 0-1.42 1 1 0 0 1 1.42 0l3.59 3.58Z" />
  </svg>
);

const TierBadge = ({ id, label }: { id: OrderMembershipPlanId; label: string }) => {
  const t = TIER[id];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border py-[3px] pl-1.5 pr-2 text-[13px] font-medium text-[#FEFEFA] ${t.badge} ${t.badgeRing}`}>
      <img src="/membership/gem.png" alt="" aria-hidden className={`h-2.5 w-auto ${t.coin}`} /> {label}
    </span>
  );
};

/* the plan's own extras, beyond the benefits every plan shares */
const extrasOf = (points: readonly string[], shared: readonly string[]) =>
  points.filter((p) => !/^all .*benefits/i.test(p) && !shared.includes(p.toLowerCase()));

export function OrderMembershipPicker({ sub, save, className = "" }: { sub: number; save: number; className?: string }) {
  const { country } = useRegion();
  const { offered, planId } = useOrderMembership();
  const [info, setInfo] = useState<OrderMembershipPlanId | null>(null);
  if (!offered || sub <= 0) return null;
  const shared = membershipSheetFor(country).included.map((b) => b.text.toLowerCase());
  /* one short line per plan (fits the narrow checkout card); the full list is in See benefits */
  const lineFor = (id: OrderMembershipPlanId) =>
    id === "initial" ? "10% off every test" : `+ ${(extrasOf(planFor(country, "premium").points, shared)[0] ?? "2 free testing visits").replace(/ (per|a) year$/i, "")}`;
  const box =
    planId === "initial"
      ? "border-[#8FD39A] bg-[linear-gradient(180deg,#E6F4E7,#FFFFFF_85%)]"
      : planId === "premium"
        ? "border-[#D9B56C] bg-[linear-gradient(180deg,#F6ECD6,#FFFFFF_85%)]"
        : "border-hair-strong bg-[#FAFBF9]";
  const toFree = country === "India" ? FREE_MEMBERSHIP_THRESHOLD_IN - sub : 0;
  const chosen = planId ? planFor(country, planId) : null;
  return (
    <div data-order-membership={planId ?? "none"} className={`rounded-[18px] border p-3.5 transition-colors ${box} ${className}`}>
      <p className="font-15 font-semibold text-ink">{chosen ? `Member prices on · saving ${fmt(save, country)}` : `Join and save ${fmt(save, country)} on this order`}</p>
      {!chosen && <p className="mt-0.5 text-[13px] leading-snug text-ink-2">Add a membership to this order. One payment, member prices right away.</p>}
      <div role="radiogroup" aria-label="Add a membership" className="mt-3 grid gap-2">
        {(["initial", "premium"] as const).map((id) => {
          const plan = planFor(country, id);
          const t = TIER[id];
          const on = planId === id;
          return (
            <div
              key={id}
              data-order-plan-row={id}
              className={`rounded-[14px] border bg-white transition-[border-color,box-shadow] ${
                on ? `border-[1.5px] ${id === "initial" ? "border-[#35B34A]" : "border-[#C9902F]"} shadow-[0_10px_24px_-18px_rgba(28,30,28,.45)]` : "border-hair-strong hover:border-[#35B34A]/55"
              }`}
            >
              <button
                type="button"
                role="radio"
                aria-checked={on}
                data-order-plan={id}
                onClick={() => setOrderMembership(on ? null : id)}
                className="flex w-full items-center gap-3 px-3 pb-1.5 pt-3 text-left"
              >
                <span
                  aria-hidden
                  className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border ${on ? `border-transparent text-white ${id === "initial" ? "bg-[#278436]" : "bg-[#9A6B25]"}` : "border-[#C9D1C8] bg-white"}`}
                >
                  {on && <Check />}
                </span>
                <span className="min-w-0 flex-1">
                  <TierBadge id={id} label={plan.label} />
                </span>
                <span className="shrink-0 text-right">
                  <span className={`font-17 font-semibold ${t.price}`}>{plan.priceLabel}</span>
                  <span className={`ml-1 text-[13px] font-medium ${t.priceSub}`}>/ {plan.cadence}</span>
                </span>
              </button>
              <div className="flex items-center justify-between gap-3 pb-1 pl-11 pr-1.5">
                <span className="min-w-0 text-[13px] leading-snug text-ink-2">{lineFor(id)}</span>
                <button
                  type="button"
                  data-order-plan-info={id}
                  onClick={() => setInfo(id)}
                  aria-haspopup="dialog"
                  className="shrink-0 whitespace-nowrap rounded-full px-2 py-2.5 text-[13px] font-medium text-accentink underline-offset-2 hover:underline"
                >
                  See benefits
                </button>
              </div>
            </div>
          );
        })}
      </div>
      {chosen ? (
        <p className="mt-2.5 flex items-center justify-between gap-2 text-[13px] text-ink-2">
          <span>{chosen.name} added · starts when you place the order</span>
          <button type="button" onClick={() => setOrderMembership(null)} className="-my-2.5 -mr-2 shrink-0 px-2 py-3 font-medium text-accentink underline-offset-2 hover:underline">
            Remove
          </button>
        </p>
      ) : (
        toFree > 0 && <p className="mt-2.5 text-[13px] text-ink-2">Or add {fmt(toFree, country)} more and Initial is free for a year.</p>
      )}
      {info && <BenefitsPopup planId={info} chosen={planId === info} onClose={() => setInfo(null)} />}
    </div>
  );
}

/* the plan's benefits in a pop-up (a bottom sheet on phones), with Add / Remove for this order */
function BenefitsPopup({ planId, chosen, onClose }: { planId: OrderMembershipPlanId; chosen: boolean; onClose: () => void }) {
  const { country } = useRegion();
  const closeBtn = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const lenis = (window as unknown as { lenis?: { stop: () => void; start: () => void } }).lenis;
    lenis?.stop();
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    closeBtn.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      lenis?.start();
      html.style.overflow = prev;
      opener?.focus?.();
    };
  }, [onClose]);

  const plan = planFor(country, planId);
  const sheet = membershipSheetFor(country);
  const details = benefitsFor(country);
  const detailFor = (text: string) => details.find((d) => text.toLowerCase().includes(d.title.toLowerCase().split(" ")[0]))?.detail;
  const shared = sheet.included.filter((b) => b.icon !== "ticket");
  const extras = extrasOf(plan.points, shared.map((b) => b.text.toLowerCase()));
  const t = TIER[planId];
  const act = () => {
    setOrderMembership(chosen ? null : planId);
    onClose();
  };

  return createPortal(
    <div data-benefits-popup={planId} className="fixed inset-0 z-[95]">
      <div onClick={onClose} className="absolute inset-0 animate-[fadeIn_.25s_ease-out] bg-[#0a1712]/45 backdrop-blur-[2px]" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="mp-popup-title"
        className="absolute left-1/2 top-1/2 flex max-h-[min(88svh,760px)] w-[min(520px,94vw)] -translate-x-1/2 -translate-y-1/2 animate-[riseIn_.32s_cubic-bezier(.22,.7,.3,1)] flex-col overflow-hidden rounded-[28px] bg-white shadow-[0_40px_120px_-40px_rgba(10,23,18,.6)] max-[640px]:bottom-0 max-[640px]:top-auto max-[640px]:w-full max-[640px]:translate-y-0 max-[640px]:rounded-b-none"
      >
        {/* head: the tier's card colours, plan, price */}
        <div
          className="relative px-6 pb-5 pt-5 text-white max-[640px]:px-5"
          style={{ backgroundImage: t.cardBg, backgroundSize: "cover", backgroundPosition: "center" }}
        >
          <div aria-hidden className="absolute inset-0 bg-black/35" />
          <div className="relative flex items-start justify-between gap-4">
            <div>
              <span className="text-[13px] font-semibold uppercase tracking-[.18em] text-white/85">Mr Yoda membership</span>
              <h2 id="mp-popup-title" className="mt-1 font-24 font-semibold text-[#FEFEFA]">{plan.name}</h2>
              <p className="mt-1.5 flex items-baseline gap-1.5">
                <span className="font-22 font-semibold text-[#FFF7EA]">{plan.priceLabel}</span>
                <span className="font-14 text-white/85">/ {plan.cadence} · {plan.duration}</span>
              </p>
            </div>
            <button
              ref={closeBtn}
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="grid h-11 w-11 shrink-0 place-items-center rounded-[14px] border border-white/25 bg-white/10 text-white transition-colors hover:bg-white/20"
            >
              <Close className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div data-lenis-prevent className="overflow-y-auto overscroll-contain px-6 pb-2 pt-4 max-[640px]:px-5">
          {extras.length > 0 && (
            <section className="pb-4">
              <h3 className="font-16 font-semibold text-ink">{planId === "premium" ? "What Premium adds" : "Your plan"}</h3>
              <ul className="mt-2.5 grid gap-2">
                {extras.map((x) => (
                  <li key={x} className="flex items-start gap-2.5 font-15 text-ink">
                    <Check className={`mt-0.5 h-4 w-4 shrink-0 ${t.tick}`} /> {x}
                  </li>
                ))}
              </ul>
            </section>
          )}
          <section className={extras.length > 0 ? "border-t border-hair pt-4" : ""}>
            <h3 className="font-16 font-semibold text-ink">{planId === "premium" ? "Plus everything in Initial" : sheet.includedLabel}</h3>
            <ul className="mt-1 divide-y divide-hair">
              {shared.map((b) => (
                <li key={b.text} className="flex items-center gap-4 py-3">
                  <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-[14px] ${t.tile} ${t.tileInk}`}>
                    <span className="[&_svg]:h-5 [&_svg]:w-5"><IncludedGlyph icon={b.icon} /></span>
                  </span>
                  <span className="min-w-0">
                    <span className="block font-15 font-medium text-ink">{b.text}</span>
                    {detailFor(b.text) && <span className="mt-0.5 block text-[13px] leading-snug text-ink-2">{detailFor(b.text)}</span>}
                  </span>
                </li>
              ))}
            </ul>
          </section>
          <p className="pb-3 pt-2 text-[13px] leading-snug text-ink-3">{plan.billingLabel} covers {plan.duration}. {sheet.footnotes.join(" ")}</p>
        </div>

        <div className="border-t border-hair px-6 pb-[max(16px,env(safe-area-inset-bottom))] pt-4 max-[640px]:px-5">
          <button
            type="button"
            data-popup-add={planId}
            onClick={act}
            className={chosen ? "btn-secondary h-12 w-full" : "btn-primary h-12 w-full"}
          >
            {chosen ? `Remove ${plan.label} from this order` : `Add ${plan.label} to this order · ${plan.priceLabel}`}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
