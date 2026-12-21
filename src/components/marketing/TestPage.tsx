"use client";

import { useCart } from "./CartProvider";
import { useRegion } from "@/context/region.context";
import { Wrap, Label, Dot } from "./Shared";
import { Check } from "./ui";
import { getPrice, markerCount, type ShopTest } from "@/lib/shop-data";
import { doctorListingHref } from "@/lib/care-links";

/* Generic product page for catalog tests (the CBC keeps its bespoke long-form page). Type on the site
   system since 2026-09-17: t-h1 title, t-lead description, t-price, chips, the green primary for the one
   action and the outline for the rest. */
export function TestPage({ test }: { test: ShopTest }) {
  const { add } = useCart();
  const { country } = useRegion();
  const { price, was } = getPrice(test, country);
  const offered = !test.regions || test.regions.includes(country);
  const sourced = Boolean(test.sourceUrl);
  const count = markerCount(test);
  const priceNumber = Number(price.replace(/[^0-9.]/g, ""));
  const wasNumber = Number(was.replace(/[^0-9.]/g, ""));
  const saving = wasNumber > priceNumber ? Math.round((1 - priceNumber / wasNumber) * 100) : 0;
  const imaging = test.cat === "Radiology & imaging";
  return (
    <section className="pb-24 pt-10 max-[600px]:pb-16 max-[600px]:pt-6">
      <Wrap>
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 t-caption font-normal">
          <a href="/shop-tests" className="transition-colors hover:text-ink">Lab tests</a>
          <span aria-hidden>/</span>
          <a href="/shop-tests" className="transition-colors hover:text-ink">{test.cat}</a>
          <span aria-hidden>/</span>
          <span className="text-ink">{test.name}</span>
        </nav>
        <div className="mt-10 grid grid-cols-[1.1fr_1fr] items-center gap-16 max-[1100px]:gap-10 max-[900px]:grid-cols-1">
          {/* copy */}
          <div>
            <Label>{test.cat}</Label>
            <h1 className="mt-4 t-h1 font-56 leading-[1.05] max-[600px]:font-40">{test.name}</h1>
            {test.regions && (
              <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-brand/10 px-3 py-1.5 t-chip text-accentink">
                Currently available in {test.regions.join(", ")}
              </p>
            )}
            <p className="mt-5 max-w-[520px] t-lead">{test.desc}</p>
            <div className="mt-7 flex items-baseline gap-3">
              <span className="t-price font-48 max-[600px]:font-40">{price}</span>
              {was && <span className="t-price-was text-[18px]">{was}</span>}
              {(!sourced || saving > 0) && <span className="rounded-full bg-brand/10 px-2.5 py-1 t-chip text-accentink">Save {sourced ? saving : 20}%</span>}
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              {offered ? (
                <button
                  type="button"
                  onClick={() => add(`shop:${test.slug}`)}
                  className="btn-primary px-8 py-4 text-[16px] active:translate-y-px"
                >
                  Add to cart
                </button>
              ) : (
                <span className="inline-flex items-center rounded-full border border-hair-strong bg-card-2 px-6 py-4 text-[16px] font-medium text-ink-3">Not offered in your region yet</span>
              )}
              <a
                href="/shop-tests"
                className="btn-secondary px-7 py-4 text-[16px]"
              >
                Browse all tests
              </a>
              {country === "India" && <a href={doctorListingHref()} className="btn-secondary px-7 py-4 text-[16px]">Discuss this test with a doctor</a>}
            </div>
            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 t-caption text-ink-2">
              {(sourced ? [test.sample, test.reportsIn ? `Reports in ${test.reportsIn}` : undefined].filter(Boolean) : imaging
                ? ["Accredited imaging centres", "Radiologist-reported", "Report in ~24 hours"]
                : ["CLIA-certified lab", "Physician-reviewed", country === "India" ? "Home collection included" : "HSA / FSA eligible"]
              ).map((t) => (
                <span key={t} className="inline-flex items-center gap-2"><Dot /> {t}</span>
              ))}
            </div>
          </div>
          {/* what's included */}
          <div className="relative overflow-hidden rounded-[24px] bg-emerald p-9 max-[600px]:p-6">
            <div aria-hidden className="pointer-events-none absolute -right-16 -top-16 h-[240px] w-[240px] rounded-full bg-[#35B34A]/25 blur-[80px]" />
            <div className="relative">
              <div className="flex items-center justify-between gap-3">
                <h2 className="t-title text-white">{sourced && !test.markers.length ? "Test details" : imaging ? "What's included" : "What's measured"}</h2>
                {!imaging && count > 0 && (
                  <span className="rounded-full border border-white/20 bg-white/10 px-2.5 py-1 t-chip text-white">
                    {count} {count === 1 ? "marker" : "markers"}
                  </span>
                )}
              </div>
              {sourced && !test.markers.length && <p className="mt-5 t-secondary text-white/90">{test.desc}</p>}
              <ul className="mt-5 grid gap-3">
                {test.markers.map((m) => (
                  <li key={m} className="flex items-start gap-3 t-secondary text-white/90">
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-white/12 text-brand-bright">
                      <Check className="h-3 w-3" />
                    </span>
                    {m}
                  </li>
                ))}
              </ul>
              <p className="mt-6 border-t border-white/10 pt-5 t-caption font-normal text-white/80">
                {sourced ? [test.sample, test.reportsIn ? `Reports in ${test.reportsIn}` : undefined].filter(Boolean).join(" · ") : imaging
                  ? "Performed at accredited partner imaging centres across India · radiologist report in ~24 hours · bring any prior scans along."
                  : "Results in ~1 day with your personal ranges · home visit or any of 2,000+ partner labs · no fasting unless bundled with a metabolic panel."}
              </p>
            </div>
          </div>
        </div>
      </Wrap>
    </section>
  );
}
