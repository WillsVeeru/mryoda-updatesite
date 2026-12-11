"use client";

import { useMemo, useState } from "react";
import { useCart } from "./CartProvider";
import { FreeMembershipNudge } from "./CartDrawer";
import { useRegion } from "@/context/region.context";
import { useAccount } from "@/context/account.context";
import { Wrap } from "./Shared";
import { Check, Plus, ArrowRight, Close, Search } from "./ui";
import { IncludedMembershipCard, MemberChip, TIER, tierOf } from "./MembershipTierCard";
import { UpgradeToPremium } from "./MembershipUpgrade";
import { OrderMembershipPicker, useOrderMembership } from "./MembershipPicker";
import { useStickyFit } from "./useStickyFit";
import { LoungeTherapyPicker } from "./checkout/LoungeTherapies";
import { useLoungeTherapies } from "./useLoungeTherapies";
import { therapyByKey } from "@/lib/lounge-care-data";
import { therapyFrom } from "@/lib/lounge-therapy-details";
import { planFor } from "@/lib/membership";
import { VisitCartBlock } from "@/components/longevity/VisitCartBlock";
import { COMPLIMENTARY_MYHEALTH_US_ID,
  CATALOG,
  catalogById,
  frequentlyBoughtWith,
  available,
  fmt,
  priceStr,
  wasStr,
  unitPrice,
  unitWas,
  type CatalogItem,
  memberDiscountBase,
  sampleFor,
  visit2Benefit,
} from "@/lib/catalog";

export const MEMBER_RATE = 0.1;
const SOURCE_LABEL: Record<string, string> = { shop: "Lab test", dna: "DNA Decoder", medmatch: "MedMatch", yodaara: "Yodaara", package: "Health area package" };

function Stepper({ qty, onDec, onInc }: { qty: number; onDec: () => void; onInc: () => void }) {
  return (
    <div className="inline-flex items-center rounded-full border border-hair-strong bg-white">
      <button type="button" onClick={onDec} aria-label="Decrease" className="grid h-9 w-9 place-items-center rounded-full text-ink-2 transition-colors hover:bg-[#ecf7ee]">
        <span className="h-[1.5px] w-3.5 rounded bg-current" />
      </button>
      <span className="w-7 text-center font-15 font-semibold text-ink tabular-nums">{qty}</span>
      <button type="button" onClick={onInc} aria-label="Increase" className="grid h-9 w-9 place-items-center rounded-full text-ink-2 transition-colors hover:bg-[#ecf7ee]">
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
}

/* searchable catalog picker to add more tests */
function AddMore({ country, inCart, onAdd }: { country: string; inCart: Set<string>; onAdd: (id: string) => void }) {
  const [q, setQ] = useState("");
  const results = useMemo(() => {
    const term = q.trim().toLowerCase();
    return CATALOG.filter((c) => !c.complimentary && !c.included && available(c, country) && !inCart.has(c.id) && (term === "" || c.name.toLowerCase().includes(term) || c.cat.toLowerCase().includes(term))).slice(0, term ? 12 : 6);
  }, [q, country, inCart]);
  return (
    <div className="rounded-[20px] border border-hair-strong bg-white p-5 max-[600px]:p-4">
      <div className="flex items-center justify-between gap-3">
        <h3 className="t-title-sm">Add more tests</h3>
        <span className="t-caption">Bundle and save on collection</span>
      </div>
      <div className="mt-3 flex items-center gap-2 rounded-full border border-hair-strong bg-card-2 px-4 py-2.5">
        <Search className="h-4 w-4 text-ink-3" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search tests, panels or scans" aria-label="Search tests" className="w-full bg-transparent font-15 text-ink outline-none placeholder:text-ink-3" />
      </div>
      <ul className="mt-3 grid grid-cols-1 gap-2">
        {results.map((c) => (
          <li key={c.id} className="flex items-center gap-3 rounded-[14px] bg-card-2 p-3">
            <span className="min-w-0 flex-1">
              <span className="block truncate t-label">{c.name}</span>
              <span className="t-caption">{SOURCE_LABEL[c.source]} · {priceStr(c, country)}</span>
            </span>
            <button onClick={() => onAdd(c.id)} className="btn-secondary shrink-0 gap-1 px-4 py-2 font-14">
              <Plus className="h-3.5 w-3.5" /> Add
            </button>
          </li>
        ))}
        {results.length === 0 && <li className="rounded-[14px] bg-card-2 p-4 text-center t-secondary">No matches. Try another term.</li>}
      </ul>
    </div>
  );
}

export function CartPage() {
  const { items, lines, subtotal, savings, setQty, remove, add, count, hydrated } = useCart();
  const { country } = useRegion();
  const { user } = useAccount();

  const rows = lines();
  const inCart = useMemo(() => new Set(items.map((l) => l.id)), [items]);
  const sub = subtotal(country);
  /* a Yoda Lounge booking carries no member discount, so it is left out of the "join and save" figure */
  const loungeValue = rows.reduce((n, { line, item }) => (item.source === "lounge" ? n + unitPrice(item, country) * line.qty : n), 0);
  const save = savings(country);
  const cover = rows.reduce((s, { line, item }) => s + (item.cover ?? 0) * line.qty, 0);
  /* a non-member can add Initial or Premium to this order: member prices apply at once, the plan is paid with it */
  const { offered: joinOffered, plan: joinPlan, fee: joinFee } = useOrderMembership();
  const { ref: summaryRef, top: summaryTop } = useStickyFit<HTMLElement>();
  /* an included visit's top-up (India visit 2) is paid as is: the 10% applies to the rest */
  const memberOff = user?.member || joinPlan ? memberDiscountBase(items, country) * MEMBER_RATE : 0;
  const v2 = visit2Benefit(items, country);
  const total = Math.max(0, sub - memberOff - v2.benefit) + joinFee;
  const fbt = frequentlyBoughtWith(items.map((l) => l.id), country, 4);
  /* a Horizon in the cart: therapies can be added to the visit here too, each with its details (24 Nov 2026) */
  const hasLounge = country === "India" && rows.some(({ item }) => item.source === "lounge");
  const { keys: therapyKeys, toggle: toggleTherapy } = useLoungeTherapies();
  const therapies = hasLounge ? therapyKeys.flatMap((k) => { const t = therapyByKey(k); return t ? [t] : []; }) : [];
  /* member view (Figma Cart · Member · Initial / Premium): tier colours, a chip, a member price on every line */
  const member = Boolean(user?.member);
  const tier = tierOf(user?.membershipPlan);
  const theme = TIER[tier];
  const memberLabel = `Club member · ${planFor(country, user?.membershipPlan ?? "initial").label}`;

  if (hydrated && rows.length === 0) {
    return (
      <section className="bg-[#FAFAF7] py-[110px] max-[600px]:py-16">
        <Wrap>
          <div className="mx-auto max-w-[520px] rounded-[28px] bg-white p-12 text-center ring-1 ring-hair-strong max-[600px]:p-8">
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-card-2 text-ink-3"><Search className="h-7 w-7" /></span>
            <h1 className="mt-5 t-h3">Nothing here yet.</h1>
            <p className="mt-2 t-secondary">Find a test that fits.</p>
            <a href={country === "USA" ? "/membership#plans" : "/shop-tests"} className="btn-primary mt-6 px-7 py-3.5">{country === "USA" ? "View membership" : "Find a test"}</a>
          </div>
          {country !== "USA" && <VisitCartBlock className="mx-auto mt-5 max-w-[520px] text-left" />}
        </Wrap>
      </section>
    );
  }

  return (
    <section className={`py-14 max-[600px]:py-9 ${member ? theme.wash : "bg-[#FAFAF7]"}`}>
      <Wrap>
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 t-caption">
          <a href={country === "USA" ? "/membership#plans" : "/shop-tests"} className="transition-colors hover:text-ink">{country === "USA" ? "Membership" : "Shop"}</a>
          <span aria-hidden>/</span>
          <span className="text-ink-2">Cart</span>
        </nav>
        <h1 className="mt-4 t-h2">Your cart</h1>
        <p className="mt-1.5 t-secondary">{count} {count === 1 ? "item" : "items"}{!hydrated ? " · loading" : ""}</p>
        {country !== "USA" && <VisitCartBlock className="mt-5 max-w-[640px]" />}
        {member && (
          <div data-member-strip={tier} className="mt-4 flex flex-wrap items-center gap-3">
            <MemberChip tier={tier} label={memberLabel} />
            <span className={`font-14 font-medium ${theme.softInk}`}>Member prices applied</span>
          </div>
        )}

        <div className="mt-8 grid grid-cols-[1fr_380px] items-start gap-8 max-[1000px]:grid-cols-1">
          {/* left: items + add more + fbt (min-w-0: without it a long row pushed the column ~40px past a phone screen) */}
          <div className="grid min-w-0 grid-cols-1 gap-4">
            <ul className="grid grid-cols-1 gap-3">
              {rows.map(({ line, item }) => {
                /* the complimentary Metabolic Profile follows its DNA Decoder panel: no stepper,
                   no remove, "Free" instead of a price */
                const free = Boolean(line.complimentary);
                /* an included Premium visit (booked from MyHealth): no stepper, no member price, "Included";
                   India's visit 2 with risk tests is part-covered and shows what is left to pay */
                const included = Boolean(item.included);
                const toPay = included && unitPrice(item, country) > 0;
                const parent = line.parentId ? catalogById(line.parentId) : undefined;
                /* the panel's year of My Health (USA) is drawn as the Initial membership card */
                if (line.id === COMPLIMENTARY_MYHEALTH_US_ID) {
                  return (
                    <li key={item.id}>
                      <IncludedMembershipCard title="My Health" note={`Included with your ${parent?.name ?? "Autism Decoder Panel"}: results, care plan and retests in one place.`} />
                    </li>
                  );
                }
                return (
                <li key={item.id} className={`rounded-[20px] p-5 ring-1 max-[600px]:p-4 ${free ? "bg-[linear-gradient(135deg,rgba(53,179,74,.10),rgba(53,179,74,.03))] ring-brand/30" : "bg-white ring-hair-strong"}`}>
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <h3 className="t-title-sm">
                        {item.name}
                        {free && <span className="ml-2 inline-flex items-center rounded-full bg-brand/12 px-2.5 py-[3px] align-middle t-chip text-accentink">Complimentary</span>}
                      </h3>
                      {item.visitTests && <p className="mt-1.5 t-caption text-ink-2">{item.visitTests.join(" · ")}</p>}
                      <div className="mt-2 flex flex-wrap items-center gap-3">
                        <span className="inline-flex items-center rounded-full bg-card-2 px-2.5 py-[3px] t-chip uppercase tracking-[.08em]">{sampleFor(item, country)}</span>
                        <a href={item.href} className="inline-flex items-center gap-1 t-chip text-accentink transition-colors hover:text-emerald">View details <ArrowRight className="h-3.5 w-3.5" /></a>
                      </div>
                    </div>
                    {!free && (
                      <button onClick={() => remove(item.id)} aria-label={`Remove ${item.name}`} className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-ink-3 transition-colors hover:bg-[#ecf7ee] hover:text-ink">
                        <Close className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  {member && !free && !included && !line.visit2 && item.source !== "lounge" && (
                    <span data-member-price className={`mt-3 inline-flex items-center gap-2 rounded-full bg-[linear-gradient(90deg,var(--mp-a),transparent)] py-1.5 pl-2.5 pr-5 font-14 font-medium ${theme.softInk}`} style={{ ["--mp-a" as string]: tier === "initial" ? "#DDF0E0" : "#F6EBD3" }}>
                      <img src="/membership/gem.png" alt="" aria-hidden className={`h-3 w-auto ${theme.coin}`} />
                      Member price {fmt(unitPrice(item, country) * (1 - MEMBER_RATE) * line.qty, country)}
                    </span>
                  )}
                  {/* FRAT (on its own or in the panel) needs a doctor's authorisation; the checkout asks how (user, 2026-10-14) */}
                  {/* USA: a custom panel does not bring the year of My Health; say so where the price is decided (11 Nov 2026) */}
                  {item.source === "yodaara" && line.custom?.length ? (
                    <p className="mt-3 t-caption text-ink-2">{line.custom.length} of 21 tests. 12 months of My Health comes with the full panel only. <a href="/yodaara/panel/#configurator" className="font-semibold text-accentink hover:underline">Switch back to the full panel</a></p>
                  ) : null}
                  {item.source === "yodaara" && !free && (!line.custom || line.custom.includes("FRAT IgG")) && (
                    <p className="mt-3 t-caption text-ink-2">FRAT needs a doctor&rsquo;s authorisation. We arrange a quick clinical intake after you book. It will not delay your booking.</p>
                  )}
                  <div className={`${member && !free && !included && !line.visit2 && item.source !== "lounge" ? "mt-3" : "mt-4"} flex items-center justify-between gap-4 border-t border-hair pt-4`}>
                    {free || included ? (
                      <span className="inline-flex items-center gap-2 t-caption text-accentink">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 shrink-0" aria-hidden><path d="M3.5 11.5h17v9a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1v-9Z" /><path d="M2.5 7.5h19v4h-19zM12 7.5v14" /><path d="M12 7.5c-1.2-2.6-3.2-4-4.6-3.2-1.5.9-.7 3.2 4.6 3.2Zm0 0c1.2-2.6 3.2-4 4.6-3.2 1.5.9.7 3.2-4.6 3.2Z" /></svg>
                        {parent ? `Included with ${parent.name}` : item.desc}
                        {line.qty > 1 && <span className="ml-2 font-semibold text-ink tabular-nums">× {line.qty}</span>}
                      </span>
                    ) : line.visit2 ? (
                      /* a recheck chosen in the visit 2 planner: one of each, edited back in the planner */
                      <a href="/account/myhealth/visit-2/" className="inline-flex items-center gap-2 t-caption text-accentink">Visit 2 recheck · counts toward the ₹1,000 benefit · Edit</a>
                    ) : (
                      <Stepper qty={line.qty} onDec={() => setQty(item.id, line.qty - 1)} onInc={() => setQty(item.id, line.qty + 1)} />
                    )}
                    <span className="shrink-0 text-right leading-tight">
                      {free || (included && !toPay) ? (
                        <span className="inline-flex items-center rounded-full bg-brand/15 px-3.5 py-1.5 font-14 font-semibold text-accentink">{included ? "Included" : "Free"}</span>
                      ) : (
                        <>
                          <span className="t-price font-18">{fmt(unitPrice(item, country) * line.qty, country)}</span>
                          {unitWas(item, country) > unitPrice(item, country) && (
                            <span className="ml-2 t-price-was">{fmt(unitWas(item, country) * line.qty, country)}</span>
                          )}
                        </>
                      )}
                    </span>
                  </div>
                </li>
                );
              })}
            </ul>

            {hasLounge && (
              <div data-cart-therapies>
                <h3 className="t-title-sm">Add therapies to your visit <span className="font-normal text-ink-3">· Optional</span></h3>
                <p className="mb-4 mt-1.5 t-secondary">Care that follows the findings. Open Details to read about each one.</p>
                <LoungeTherapyPicker value={therapyKeys} onToggle={toggleTherapy} />
              </div>
            )}

            <AddMore country={country} inCart={inCart} onAdd={(id) => add(id)} />

            {fbt.length > 0 && (
              <div>
                <h3 className="mb-3 t-title-sm">Frequently bought together</h3>
                <div className="grid grid-cols-2 gap-3 max-[600px]:grid-cols-1">
                  {fbt.map((c: CatalogItem) => (
                    <div key={c.id} className="flex items-center justify-between gap-3 rounded-[16px] bg-white p-4 ring-1 ring-hair-strong">
                      <span className="min-w-0">
                        <span className="block truncate t-label">{c.name}</span>
                        <span className="t-price font-14">{priceStr(c, country)}<span className="ml-1.5 t-price-was">{wasStr(c, country)}</span></span>
                      </span>
                      <button onClick={() => add(c.id)} className="btn-secondary shrink-0 gap-1 px-4 py-2 font-14">
                        <Plus className="h-3.5 w-3.5" /> Add
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* right: summary */}
          <aside ref={summaryRef} style={{ top: summaryTop }} className={`sticky rounded-[24px] p-6 ring-1 max-[1000px]:static ${member ? `border-0 bg-white ${tier === "initial" ? "ring-[#8FD39A]/70" : "ring-[#D9B56C]/70"}` : "bg-white ring-hair-strong"}`}>
            <h2 className="t-title">Order summary</h2>
            {joinOffered ? (
              <OrderMembershipPicker sub={sub - loungeValue} save={(sub - loungeValue) * MEMBER_RATE} className="mt-4" />
            ) : (
              <FreeMembershipNudge sub={sub} country={country} member={Boolean(user?.member)} className="mt-4" />
            )}
            {/* Initial members: the upgrade offer in the same highlighted slot the free-membership nudge uses */}
            <UpgradeToPremium compact className="mt-4" />
            <div className="mt-4 grid gap-2.5 border-t border-hair pt-4 font-15">
              <div className="flex items-center justify-between text-ink-2"><span>Subtotal</span><span className="tabular-nums text-ink">{fmt(sub, country)}</span></div>
              {/* India's visit 2: the Premium cover on its risk tests reads apart from bundle savings */}
              {cover > 0 && <div className="flex items-center justify-between text-accentink"><span>Covered by Premium</span><span className="tabular-nums">- {fmt(cover, country)}</span></div>}
              {/* Premium visit 2 planner: the ₹1,000 benefit on the recheck tests, and the part above it (its
                  charging rule is still being confirmed, so it is shown, not decided) */}
              {v2.benefit > 0 && <div className="flex items-center justify-between text-accentink"><span>Premium visit 2 benefit</span><span className="tabular-nums">- {fmt(v2.benefit, country)}</span></div>}
              {v2.above > 0 && <div className="flex items-center justify-between text-[#8A6414]"><span>Above the ₹1,000 benefit</span><span className="tabular-nums">{fmt(v2.above, country)}</span></div>}
              {save - cover > 0 && <div className="flex items-center justify-between text-accentink"><span>Bundle savings</span><span className="tabular-nums">- {fmt(save - cover, country)}</span></div>}
              {memberOff > 0 ? (
                <div className="flex items-center justify-between text-accentink"><span className="inline-flex items-center gap-1.5"><img src="/membership/gem.png" alt="" aria-hidden className={`h-3 w-auto ${member ? theme.coin : ""}`} />Mr Yoda Club (10%)</span><span className="tabular-nums">- {fmt(memberOff, country)}</span></div>
              ) : (
                <div className="flex items-center justify-between text-ink-2"><span>Mr Yoda Club (10%)</span><span className="t-caption">{member ? "On other tests" : joinOffered ? "Join above to apply" : "Sign in to apply"}</span></div>
              )}
              {joinPlan && <div data-order-membership-line className="flex items-center justify-between text-ink-2"><span>{joinPlan.name} · 1 year</span><span className="tabular-nums text-ink">{fmt(joinFee, country)}</span></div>}
              <div className="flex items-center justify-between text-ink-2"><span>Collection</span><span className="t-caption">At checkout</span></div>
            </div>
            {therapies.length > 0 && (
              <div data-cart-summary-therapies className="mt-4 border-t border-hair pt-4">
                <p className="font-15 text-ink-2">Therapies requested</p>
                <ul className="mt-2 grid gap-1.5">
                  {therapies.map((t) => (
                    <li key={t.key} className="flex items-start justify-between gap-3 font-14"><span className="min-w-0 text-ink">{t.title}</span><span className="shrink-0 tabular-nums text-ink-2">{therapyFrom(t.key)}</span></li>
                  ))}
                </ul>
                <p className="mt-2 t-caption">Paid at the centre, once your physician approves. Not in today&rsquo;s total.</p>
              </div>
            )}
            <div className="mt-4 flex items-baseline justify-between border-t border-hair pt-4">
              <span className="t-title-sm">Total</span>
              <span className="t-price font-24">{fmt(total, country)}</span>
            </div>
            {v2.above > 0 && <p className="mt-2 t-caption text-[#8A6414]">How amounts above the ₹1,000 visit 2 benefit are charged is still being confirmed. This total counts them as paid by you.</p>}
            <a href="/checkout" className="btn-primary mt-5 w-full gap-1.5 py-3.5 active:translate-y-px">
              Proceed to checkout <ArrowRight className="h-4 w-4" />
            </a>
            <a href={country === "USA" ? "/membership#plans" : "/shop-tests"} className="btn-secondary mt-2.5 w-full py-3.5">{country === "USA" ? "View membership" : "Continue shopping"}</a>
            <ul className="mt-5 grid gap-2 border-t border-hair pt-5 t-caption">
              {["Physician-reviewed results", country === "India" ? "Free home collection" : "At-home or lab collection", "Secure checkout"].map((t) => (
                <li key={t} className="inline-flex items-center gap-2"><Check className="h-3.5 w-3.5 text-accentink" /> {t}</li>
              ))}
            </ul>
          </aside>
        </div>
      </Wrap>
    </section>
  );
}
