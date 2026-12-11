"use client";

import { useEffect } from "react";
import { useCart } from "./CartProvider";
import { useRegion } from "@/context/region.context";
import { IncludedMembershipCard } from "./MembershipTierCard";
import { COMPLIMENTARY_MYHEALTH_US_ID, frequentlyBoughtWith, fmt, priceStr, wasStr, unitPrice, unitWas, FREE_MEMBERSHIP_THRESHOLD_IN, type CatalogItem, sampleFor, visit2Benefit } from "@/lib/catalog";
import { useAccount } from "@/context/account.context";
import { Close, ArrowRight, CartIcon } from "./ui";
import { VisitCartBlock } from "@/components/longevity/VisitCartBlock";

/* ============================================================
   The cart drawer: a plain white panel, rows divided by hairlines rather than cards in
   cards, a quantity stepper on every line, quiet "Add" pills for the suggestions, and a
   summary that reads like a receipt.
   ============================================================ */

const SMALL = "t-eyebrow text-ink-2";

/* the brief's ₹9,999 rule (2026-09-23), India, non-members: how far the cart is from a free year of
   Initial Membership, then the confirmation once it is in. Shared by the drawer and the cart page. */
export function FreeMembershipNudge({ sub, country, member, className = "" }: { sub: number; country: string; member: boolean; className?: string }) {
  if (country !== "India" || member || sub <= 0) return null;
  const earned = sub >= FREE_MEMBERSHIP_THRESHOLD_IN;
  const pct = Math.min(100, Math.round((sub / FREE_MEMBERSHIP_THRESHOLD_IN) * 100));
  return (
    <div data-free-membership={earned ? "earned" : "progress"} className={`rounded-[14px] bg-brand/10 px-4 py-3 ${className}`}>
      <p className="text-[13px] font-medium leading-snug text-accentink">
        {earned ? "A free year of Initial Membership is included with this order." : `Add ${fmt(FREE_MEMBERSHIP_THRESHOLD_IN - sub, country)} more for a free year of Initial Membership.`}
      </p>
      {!earned && (
        <div className="mt-2 h-1 overflow-hidden rounded-full bg-brand/15">
          <div className="h-full rounded-full bg-brand transition-[width] duration-500" style={{ width: `${pct}%` }} />
        </div>
      )}
    </div>
  );
}

export function CartDrawer() {
  const { items, lines, subtotal, savings, remove, add, drawerOpen, closeDrawer, count } = useCart();
  const { country } = useRegion();
  const { user } = useAccount();

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeDrawer();
    document.addEventListener("keydown", onKey);
    // fully pause Lenis while open so the page behind is frozen and the drawer
    // scrolls natively (no smooth-scroll fighting the inner list = no jank)
    const lenis = (window as unknown as { lenis?: { stop: () => void; start: () => void } }).lenis;
    lenis?.stop();
    return () => {
      document.removeEventListener("keydown", onKey);
      lenis?.start();
    };
  }, [drawerOpen, closeDrawer]);

  const rows = lines();
  const sub = subtotal(country);
  const save = savings(country);
  const v2 = visit2Benefit(items, country);
  const fbt = frequentlyBoughtWith(items.map((l) => l.id), country, 3);

  return (
    <div className={`fixed inset-0 z-[90] ${drawerOpen ? "" : "pointer-events-none"}`} aria-hidden={!drawerOpen}>
      {/* backdrop */}
      <div onClick={closeDrawer} className={`absolute inset-0 bg-[#0a1712]/40 transition-opacity duration-300 ${drawerOpen ? "opacity-100" : "opacity-0"}`} />
      {/* panel */}
      <aside
        role="dialog"
        aria-label="Cart"
        data-lenis-prevent
        className={`absolute right-0 top-0 flex h-full w-[480px] max-w-[94vw] flex-col overflow-hidden bg-white ${drawerOpen ? "shadow-[0_30px_90px_-30px_rgba(10,23,18,.45)]" : "shadow-none"} transition-[translate,box-shadow] duration-[380ms] ease-[cubic-bezier(.22,.7,.3,1)] ${drawerOpen ? "translate-x-0" : "translate-x-full"}`}
      >
        {/* header */}
        <div className="flex items-center justify-between gap-3 border-b border-black/[.06] px-7 py-5 max-[600px]:px-5">
          <div className="flex items-baseline gap-3">
            <h2 className="t-title-lg">Your cart</h2>
            {count > 0 && (
              <span className="t-caption tabular-nums">
                {count} {count === 1 ? "item" : "items"}
              </span>
            )}
          </div>
          <button onClick={closeDrawer} aria-label="Close cart" className="grid h-10 w-10 place-items-center rounded-full text-ink transition-colors hover:bg-brand/10">
            <Close className="h-4.5 w-4.5" />
          </button>
        </div>

        {country !== "USA" && <VisitCartBlock onOpen={closeDrawer} className="mx-7 mt-5 max-[600px]:mx-5" />}

        {rows.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-5 px-8 text-center">
            <span className="grid h-16 w-16 place-items-center rounded-full bg-[#F4F7F4] text-ink-3">
              <CartIcon className="h-7 w-7" />
            </span>
            <div>
              <p className="t-title-sm">Nothing here yet.</p>
              <p className="mt-1.5 t-secondary">Find a test that fits.</p>
            </div>
            <a href={country === "USA" ? "/membership#plans" : "/shop-tests"} onClick={closeDrawer} className="btn-primary px-6 py-3">
              Find a test <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        ) : (
          <>
            {/* lines */}
            <div data-lenis-prevent className="flex-1 overflow-y-auto overscroll-contain px-7 max-[600px]:px-5">
              <ul>
                {rows.map(({ line, item }) => {
                  const unit = unitPrice(item, country);
                  const was = unitWas(item, country);
                  /* the complimentary Metabolic Profile: tagged, priced "Free", and without a remove
                     control because it comes and goes with the DNA Decoder panel that earns it */
                  const free = Boolean(line.complimentary);
                  /* an included Premium visit: ₹0 by the membership, labelled "Included", still removable;
                     India's visit 2 with risk tests is part-covered, so it shows what is left to pay */
                  const included = Boolean(item.included) && unit === 0;
                  if (line.id === COMPLIMENTARY_MYHEALTH_US_ID) {
                    return (
                      <li key={item.id} className="my-3">
                        <IncludedMembershipCard compact title="My Health" note="Included with your Autism Decoder Panel" />
                      </li>
                    );
                  }
                  return (
                    <li key={item.id} className={free ? "my-3 flex items-start gap-3.5 rounded-[18px] border border-brand/25 bg-[linear-gradient(135deg,rgba(53,179,74,.10),rgba(53,179,74,.04))] px-4 py-4" : "flex items-start gap-4 border-b border-black/[.06] py-5"}>
                      {free && (
                        <span aria-hidden className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-accentink shadow-[0_8px_20px_-12px_rgba(10,23,18,.45)] ring-1 ring-brand/20">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                            <path d="M3.5 11.5h17v9a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1v-9Z" />
                            <path d="M2.5 7.5h19v4h-19zM12 7.5v14" />
                            <path d="M12 7.5c-1.2-2.6-3.2-4-4.6-3.2-1.5.9-.7 3.2 4.6 3.2Zm0 0c1.2-2.6 3.2-4 4.6-3.2 1.5.9.7 3.2-4.6 3.2Z" />
                          </svg>
                        </span>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="font-15 font-semibold leading-snug tracking-[-.01em] text-ink">
                          {item.name}
                          {line.qty > 1 && <span className="ml-2 t-caption tabular-nums">× {line.qty}</span>}
                          {free && <span className="ml-2 inline-flex items-center rounded-full bg-brand/12 px-2 py-[2px] align-middle t-chip text-accentink">Complimentary</span>}
                        </p>
                        <p className={`mt-1.5 ${SMALL}`}>{sampleFor(item, country)}</p>
                        {(free || item.included) && item.desc && <p className="mt-1 t-caption text-accentink">{item.desc}</p>}
                        {item.visitTests && <p className="mt-1 t-caption text-ink-2">{item.visitTests.join(" · ")}</p>}
                      </div>
                      <div className="shrink-0 text-right leading-tight">
                        {free || included ? (
                          <span className="inline-flex items-center rounded-full bg-brand/15 px-3 py-1 t-chip text-accentink">{included ? "Included" : "Free"}</span>
                        ) : (
                          <>
                            <span className="block t-price font-15">{fmt(unit * line.qty, country)}</span>
                            {was > unit && <span className="mt-0.5 block t-price-was">{fmt(was * line.qty, country)}</span>}
                          </>
                        )}
                      </div>
                      {free ? (
                        <span aria-hidden className="-mr-2 h-8 w-8 shrink-0" />
                      ) : (
                        <button type="button" onClick={() => remove(item.id)} aria-label={`Remove ${item.name}`} className="-mr-2 grid h-8 w-8 shrink-0 place-items-center rounded-full text-ink-3 transition-colors hover:bg-brand/10 hover:text-ink">
                          <Close className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>

              {/* frequently bought together */}
              {fbt.length > 0 && (
                <div className="py-6">
                  <p className={SMALL}>Frequently bought together</p>
                  <ul className="mt-2">
                    {fbt.map((c: CatalogItem) => (
                      <li key={c.id} className="flex items-center justify-between gap-4 border-b border-black/[.06] py-3.5 last:border-b-0">
                        <div className="min-w-0">
                          <span className="block truncate t-label">{c.name}</span>
                          <span className="mt-0.5 flex items-baseline gap-2">
                            <span className="t-price font-14">{priceStr(c, country)}</span>
                            <span className="t-price-was">{wasStr(c, country)}</span>
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => add(c.id, 1, { quiet: true })}
                          aria-label={`Add ${c.name} to cart`}
                          className="btn-secondary shrink-0 px-4 py-1.5 font-14"
                        >
                          Add
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* summary */}
            <div className="border-t border-black/[.06] bg-[#FAFBF9] px-7 pb-6 pt-5 max-[600px]:px-5">
              <FreeMembershipNudge sub={sub} country={country} member={Boolean(user?.member)} className="mb-4" />
              {save > 0 && (
                <div className="flex items-center justify-between font-14">
                  <span className="text-ink-2">You save</span>
                  <span className="font-semibold text-accentink tabular-nums">{fmt(save, country)}</span>
                </div>
              )}
              {v2.benefit > 0 && (
                <div className="flex items-center justify-between font-14">
                  <span className="text-ink-2">Premium visit 2 benefit</span>
                  <span className="font-semibold text-accentink tabular-nums">- {fmt(v2.benefit, country)}</span>
                </div>
              )}
              <div className="mt-2 flex items-baseline justify-between">
                <span className="t-label">Subtotal</span>
                <span className="t-price font-24">{fmt(sub, country)}</span>
              </div>
              <p className="mt-1 t-caption">Collection and taxes calculated at checkout.</p>
              <div className="mt-5 grid grid-cols-[1fr_1.5fr] gap-3">
                <a href="/cart" onClick={closeDrawer} className="btn-secondary h-12">
                  View cart
                </a>
                <a href="/checkout" onClick={closeDrawer} className="btn-primary h-12 gap-2">
                  Checkout <ArrowRight className="h-4 w-4" />
                </a>
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
