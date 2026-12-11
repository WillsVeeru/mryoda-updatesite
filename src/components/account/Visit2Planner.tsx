"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { useRegion } from "@/context/region.context";
import { useCart } from "@/components/marketing/CartProvider";
import { CATALOG, available, fmt, type CatalogItem } from "@/lib/catalog";
import { MY_HEALTH_HREF } from "@/lib/site";
import { beginNavigation } from "@/lib/route-loader-boot";
import {
  ALL_PARAMS, RECHECK_GROUPS, VISIT1_DATE, VISIT2_BENEFIT_IN, VISIT2_PLAN_KEY, defaultPlan, mrpOf, plannedTests, readPlan, savePlan, totalsOf,
  type AbnormalParam, type Visit2Plan,
} from "@/lib/visit2";

/* ============================================================
   Premium visit 2 planner (22 Oct 2026). Every parameter visit 1 found outside the range is listed by
   body area with the test that rechecks it, all added to start with. The member keeps full control:
   untick a parameter (the plan swaps to a cheaper test when one still covers the rest), remove or add
   back a whole test, add any other test or package. The summary recalculates on every change and shows
   the ₹1,000 membership benefit as a threshold: within it, or how far above it. How an amount above
   ₹1,000 is charged is not confirmed yet, so the page says that instead of a price. Continue hands the
   selection to the cart (CartProvider.bookVisit2) and opens the checkout.
   ============================================================ */

const inr = (n: number) => fmt(n, "India");
/* packages suggested before the member types anything: the India health checks */
const SUGGESTED = ["shop:india-yoda-suraksha-plus", "shop:india-yoda-suraksha-comprehensive", "shop:india-full-body-checkup", "shop:india-vitamin-wellness-panel"];
/* the saved plan as the raw string (stable between reads), the same pattern as My Health's orders */
const subscribeStorage = (cb: () => void) => {
  window.addEventListener("storage", cb);
  return () => window.removeEventListener("storage", cb);
};
const readRaw = () => {
  try {
    return window.localStorage.getItem(VISIT2_PLAN_KEY) ?? "";
  } catch {
    return "";
  }
};
const emptyRaw = () => "";

export default function Visit2Planner() {
  const { country } = useRegion();
  const { bookVisit2 } = useCart();
  const raw = useSyncExternalStore(subscribeStorage, readRaw, emptyRaw);
  const [edited, setEdited] = useState<Visit2Plan | null>(null);
  /* the member's edits this visit, else the saved plan, else everything recommended */
  const plan = useMemo<Visit2Plan>(() => edited ?? (raw ? readPlan() : defaultPlan()), [edited, raw]);
  const setPlan = (fn: (p: Visit2Plan) => Visit2Plan) => {
    const next = fn(plan);
    setEdited(next);
    savePlan(next);
  };
  const [q, setQ] = useState("");

  const tests = useMemo(() => plannedTests(plan), [plan]);
  const totals = useMemo(() => totalsOf(plan, country), [plan, country]);
  const kept = tests.filter((t) => !t.removed);
  const removed = tests.filter((t) => t.removed);
  const keepSet = new Set(plan.params);
  const over = totals.above > 0;
  const fill = Math.min(1, totals.recheckMrp / VISIT2_BENEFIT_IN);

  const toggleParam = (id: string) =>
    setPlan((p) => ({ ...p, params: p.params.includes(id) ? p.params.filter((x) => x !== id) : [...p.params, id] }));
  const setTestRemoved = (id: string, off: boolean) =>
    setPlan((p) => ({ ...p, removed: off ? [...new Set([...p.removed, id])] : p.removed.filter((x) => x !== id) }));
  const toggleExtra = (id: string) =>
    setPlan((p) => ({ ...p, extras: p.extras.includes(id) ? p.extras.filter((x) => x !== id) : [...p.extras, id] }));
  const reset = () => setPlan(() => defaultPlan());

  const recheckIds = new Set(tests.map((t) => t.item.id));
  const results = useMemo<CatalogItem[]>(() => {
    const term = q.trim().toLowerCase();
    const pool = CATALOG.filter((c) => !c.complimentary && !c.included && available(c, country) && c.source === "shop" && c.id.startsWith("shop:india-") && !recheckIds.has(c.id));
    if (!term) return SUGGESTED.map((id) => pool.find((c) => c.id === id)).filter((c): c is CatalogItem => Boolean(c));
    return pool.filter((c) => `${c.name} ${c.cat}`.toLowerCase().includes(term)).slice(0, 8);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, country, tests]);

  const goCheckout = () => {
    bookVisit2(kept.map((t) => t.item.id), plan.extras);
    beginNavigation();
    window.location.assign("/checkout/");
  };
  const nothing = kept.length === 0 && plan.extras.length === 0;

  return (
    <div className="v2p" data-entrance="children">
      <div className="pg-head">
        <div>
          <p className="v2p-eyebrow">Premium · Visit 2</p>
          <h1 className="pg-title">Plan your visit 2</h1>
          <p className="pg-sub">
            Visit 1 on {VISIT1_DATE} found {ALL_PARAMS.length} parameters outside the range. We added a test for each. Keep what you want to recheck, remove the rest, or add other tests. You do not have to book them all.
          </p>
        </div>
        <a href={MY_HEALTH_HREF} className="v2p-back">Back to My Health</a>
      </div>

      <div className="v2p-grid">
        <div className="v2p-main">
          {RECHECK_GROUPS.map((g) => {
            const gTests = tests.filter((t) => t.groupId === g.id);
            const keptCount = g.params.filter((x) => keepSet.has(x.id)).length;
            return (
              <section key={g.id} className="set-card v2p-group" aria-labelledby={`v2p-${g.id}`}>
                <div className="v2p-ghead">
                  <h2 id={`v2p-${g.id}`} className="v2p-gtitle">{g.name}</h2>
                  <span className="v2p-gcount">{keptCount} of {g.params.length} to recheck</span>
                </div>
                <ul className="v2p-params">
                  {g.params.map((x) => <ParamRow key={x.id} p={x} on={keepSet.has(x.id)} onToggle={() => toggleParam(x.id)} />)}
                </ul>
                <div className="v2p-tests">
                  {gTests.length === 0 ? (
                    <p className="v2p-none">Not rechecking this area. Tick a parameter to add its test back.</p>
                  ) : (
                    gTests.map((t) => (
                      <div key={t.item.id} className="v2p-test" data-removed={t.removed || undefined}>
                        <div className="min-w-0">
                          <p className="v2p-tname">{t.item.name}</p>
                          <p className="v2p-tsub">{t.removed ? "Removed from this visit" : `Rechecks ${t.params.length} ${t.params.length === 1 ? "parameter" : "parameters"}`} · MRP {inr(t.mrp)}</p>
                        </div>
                        {t.removed ? (
                          <button type="button" className="pg-btn is-primary v2p-tbtn" onClick={() => setTestRemoved(t.item.id, false)}>Add back</button>
                        ) : (
                          <button type="button" className="pg-btn v2p-tbtn" onClick={() => setTestRemoved(t.item.id, true)}>Remove</button>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </section>
            );
          })}

          <section className="set-card" aria-labelledby="v2p-more">
            <div className="v2p-ghead">
              <h2 id="v2p-more" className="v2p-gtitle">Add other tests or packages</h2>
              <span className="v2p-gcount">Paid by you · not part of the ₹1,000 benefit</span>
            </div>
            <input
              type="search"
              className="v2p-search"
              placeholder="Search tests and packages"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              aria-label="Search tests and packages"
            />
            <div className="v2p-results">
              {results.length === 0 ? (
                <p className="v2p-none">No test matches “{q}”.</p>
              ) : (
                results.map((c) => {
                  const on = plan.extras.includes(c.id);
                  return (
                    <div key={c.id} className="v2p-test" data-added={on || undefined}>
                      <div className="min-w-0">
                        <p className="v2p-tname">{c.name}</p>
                        <p className="v2p-tsub">{c.cat} · MRP {inr(mrpOf(c))}</p>
                      </div>
                      <button type="button" className={`pg-btn v2p-tbtn${on ? "" : " is-primary"}`} onClick={() => toggleExtra(c.id)}>{on ? "Remove" : "Add"}</button>
                    </div>
                  );
                })
              )}
            </div>
            {plan.extras.length > 0 && (
              <div className="v2p-added">
                <p className="v2p-label">Added to this visit</p>
                {plan.extras.map((id) => {
                  const c = CATALOG.find((x) => x.id === id);
                  if (!c) return null;
                  return (
                    <div key={id} className="v2p-test">
                      <div className="min-w-0">
                        <p className="v2p-tname">{c.name}</p>
                        <p className="v2p-tsub">MRP {inr(mrpOf(c))} · member prices apply at checkout</p>
                      </div>
                      <button type="button" className="pg-btn v2p-tbtn" onClick={() => toggleExtra(id)}>Remove</button>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        <aside className="v2p-aside" aria-label="Visit 2 summary">
          <section className="set-card v2p-sum">
            <h2 className="v2p-gtitle">Your visit 2</h2>
            <div className="v2p-meter" aria-hidden>
              <span style={{ width: `${fill * 100}%` }} data-over={over || undefined} />
            </div>
            <p className="v2p-status" data-over={over || undefined}>
              {totals.recheckMrp === 0
                ? "No recheck tests selected"
                : over
                  ? `${inr(totals.above)} above your ${inr(VISIT2_BENEFIT_IN)} benefit`
                  : `Within your ${inr(VISIT2_BENEFIT_IN)} benefit`}
            </p>
            <dl className="v2p-rows">
              <div><dt>Recheck tests · {totals.tests} tests, {totals.params} parameters</dt><dd>{inr(totals.recheckMrp)}</dd></div>
              <div className="is-good"><dt>Membership benefit (up to {inr(VISIT2_BENEFIT_IN)})</dt><dd>−{inr(totals.benefit)}</dd></div>
              {over && <div className="is-warn"><dt>Above the benefit</dt><dd>{inr(totals.above)}</dd></div>}
              {plan.extras.length > 0 && <div><dt>Other tests · {plan.extras.length}</dt><dd>{inr(totals.extrasMrp)}</dd></div>}
            </dl>
            {over && <p className="v2p-note">How amounts above {inr(VISIT2_BENEFIT_IN)} are charged is still being confirmed. You see it again at checkout, before you pay.</p>}
            {removed.length > 0 && <p className="v2p-note">{removed.length} recommended {removed.length === 1 ? "test" : "tests"} removed. You can add {removed.length === 1 ? "it" : "them"} back above.</p>}
            <button type="button" className="pg-btn is-primary v2p-cta" disabled={nothing} onClick={goCheckout}>
              Continue to checkout
            </button>
            <button type="button" className="mho-link v2p-reset" onClick={reset}>Reset to the recommended tests</button>
            <p className="v2p-small">Amounts are MRP. Other tests get member prices at checkout.</p>
          </section>
        </aside>
      </div>

      {/* phones: the running total and the next step stay in view while the list scrolls */}
      <div className="v2p-bar" role="region" aria-label="Visit 2 total">
        <div className="min-w-0">
          <p className="v2p-bar-t" data-over={over || undefined}>{totals.recheckMrp === 0 ? "No recheck tests" : over ? `${inr(totals.above)} above the ${inr(VISIT2_BENEFIT_IN)} benefit` : `Within the ${inr(VISIT2_BENEFIT_IN)} benefit`}</p>
          <p className="v2p-bar-s">{totals.tests} tests · MRP {inr(totals.recheckMrp + totals.extrasMrp)}</p>
        </div>
        <button type="button" className="pg-btn is-primary" disabled={nothing} onClick={goCheckout}>Continue</button>
      </div>
    </div>
  );
}

function ParamRow({ p, on, onToggle }: { p: AbnormalParam; on: boolean; onToggle: () => void }) {
  return (
    <li>
      <label className="v2p-param" data-off={!on || undefined}>
        <input type="checkbox" checked={on} onChange={onToggle} />
        <span className="v2p-pname">{p.name}</span>
        <span className="v2p-pval">{p.value}{p.unit ? <small> {p.unit}</small> : null}</span>
        <span className="v2p-pflag" data-flag={p.flag}>{p.flag === "high" ? "High" : "Low"}</span>
        <span className="v2p-prange">Healthy {p.range}</span>
      </label>
    </li>
  );
}
