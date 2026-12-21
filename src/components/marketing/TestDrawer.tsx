"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useCart } from "./CartProvider";
import { useRegion } from "@/context/region.context";
import { TESTS, INDIA_SHOP_TESTS, getPrice, memberPriceIN } from "@/lib/shop-data";
import { DNA_CATALOG_PRODUCTS, DNA_PAGE_ONLY_PRODUCTS, getDnaPrice } from "@/lib/dna-data";
import { PGX_CATALOG_TESTS, medmatchPrice } from "@/lib/medmatch-data";
import { Close, Check } from "./ui";
import { geneticSample, sampleNoteFor } from "@/lib/region-features";
import { doctorListingHref } from "@/lib/care-links";

/* ============================================================
   Detail drawer: clicking any test, DNA panel or MedMatch card opens
   the essentials in a side panel instead of navigating to its page.
   One document-level click handler catches every link whose href is
   one of those pages, so no card needs wiring. Modifier clicks still
   open the page in a new tab. The pages themselves stay as fallbacks.
   ============================================================ */

const MAX_CHIPS = 12;

interface DrawerItem {
  cartId: string;
  kindLabel: string; // header bar title, e.g. "Test details"
  eyebrow: string;
  name: string;
  sub?: string;
  desc: string;
  price: string;
  was: string;
  check: string; // the reassurance line next to the check mark
  pills: readonly [string, string][]; // [value, label] pairs, e.g. ["6 hours", "Reports in"]
  chipsTitle: string;
  chips: readonly string[];
  memberNote?: string;
}

const pct = (price: string, was: string) => {
  const p = parseFloat(price.replace(/[^0-9.]/g, ""));
  const w = parseFloat(was.replace(/[^0-9.]/g, ""));
  return w > p ? Math.round(((w - p) / w) * 100) : 0;
};
const clean = (href: string) => href.replace(/\/+$/, "") || "/";
/* the India catalog (the mryoda.com tests at /tests/india-…) opens here too, so a card on Explore Tests or a
   search result shows the drawer instead of the older full page (user, 2026-10-14) */
const DRAWER_TESTS = [...TESTS, ...INDIA_SHOP_TESTS];

/* resolve a page path to the item shown in the drawer, region-aware for prices */
function itemForPath(path: string, country: string): DrawerItem | undefined {
  const test = DRAWER_TESTS.find((t) => clean(t.href) === path);
  if (test) {
    const { price, was } = getPrice(test, country);
    return {
      cartId: `shop:${test.slug}`,
      kindLabel: test.kind === "panel" ? "Package details" : "Test details",
      eyebrow: `${test.kind === "panel" ? "Package" : "Test"} · ${test.cat}`,
      name: test.name,
      sub: test.clinical,
      desc: test.desc,
      price,
      was,
      check: "Free home sample collection, physician reviewed",
      pills: [
        [test.reportsIn ?? "6 hours", "Reports in"],
        [test.cat.startsWith("Radiology") ? "Imaging" : "Blood", "Sample"],
      ],
      chipsTitle: test.kind === "panel" ? `Tests included (${test.markers.length})` : "Possible conditions",
      chips: test.kind === "panel" ? test.markers : test.conditions,
      memberNote: country === "India" ? `Members pay ${memberPriceIN(test)}` : undefined,
    };
  }
  const dna = DNA_CATALOG_PRODUCTS.find((p) => clean(p.href) === path);
  const pageOnly = dna ? undefined : DNA_PAGE_ONLY_PRODUCTS.find((p) => clean(p.href) === path);
  if (pageOnly) {
    /* the DNA Decoder page's own panels (no detail page): the longer description, and no Book now until priced */
    const { price, was } = getDnaPrice(pageOnly, country);
    return {
      cartId: `dna:${pageOnly.slug}`,
      kindLabel: "Panel details",
      eyebrow: `DNA Decoder · ${pageOnly.kicker}`,
      name: pageOnly.name,
      desc: pageOnly.detail.intro,
      price,
      was,
      check: country === "India" ? "Blood sample at home or at a centre, physician reviewed" : "Saliva kit delivered, home pickup included, physician reviewed",
      pills: [[pageOnly.turnaround, "Report in"], [geneticSample(country, "dna").chip, "Sample"]],
      chipsTitle: pageOnly.detail.coversTitle,
      chips: pageOnly.detail.covers.map((c) => c.group),
    };
  }
  if (dna) {
    const { price, was } = getDnaPrice(dna, country);
    return {
      cartId: `dna:${dna.slug}`,
      kindLabel: "Panel details",
      eyebrow: `DNA Decoder · ${dna.kicker}`,
      name: dna.name,
      sub: dna.genes,
      desc: dna.tagline,
      price,
      was,
      check: country === "India" ? "Blood sample at home or at a centre, physician reviewed" : "Saliva kit delivered, home pickup included, physician reviewed",
      pills: [[dna.turnaround, "Report in"], [geneticSample(country, "dna").chip, "Sample"]],
      chipsTitle: dna.detail.coversTitle || "What it reads",
      chips: dna.detail.covers.map((c) => c.group),
    };
  }
  const med = PGX_CATALOG_TESTS.find((t) => clean(t.href) === path);
  if (med) {
    const { list, member } = medmatchPrice(med, country);
    return {
      cartId: `medmatch:${med.slug}`,
      kindLabel: "Test details",
      eyebrow: "MedMatch · Pharmacogenomics",
      name: med.name,
      sub: med.genes,
      desc: med.plain,
      price: member,
      was: list,
      check: country === "India" ? "Blood sample at home or at a centre, physician reviewed" : "Cheek swab at home, physician reviewed",
      pills: [[med.turnaround, "Report in"], [geneticSample(country, "medmatch").chip, "Sample"]],
      chipsTitle: "What it looks at",
      chips: med.detail.covers,
    };
  }
  return undefined;
}

const KNOWN_PATHS = new Set([...DRAWER_TESTS.map((t) => clean(t.href)), ...DNA_CATALOG_PRODUCTS.map((p) => clean(p.href)), ...DNA_PAGE_ONLY_PRODUCTS.map((p) => clean(p.href)), ...PGX_CATALOG_TESTS.map((t) => clean(t.href))]);

export function TestDrawer() {
  const [path, setPath] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const { add } = useCart();
  const { country } = useRegion();
  const closeBtn = useRef<HTMLButtonElement | null>(null);
  const close = useCallback(() => setOpen(false), []);

  /* intercept clicks on catalog links anywhere on the page */
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.closest("[data-test-drawer]")) return;
      let p: string;
      try {
        p = clean(new URL(a.getAttribute("href") || "", window.location.origin).pathname);
      } catch {
        return;
      }
      if (!KNOWN_PATHS.has(p)) return;
      e.preventDefault();
      setPath(p);
      setOpen(true);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  /* escape closes; the page behind is frozen while the drawer is open */
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    const lenis = (window as unknown as { lenis?: { stop: () => void; start: () => void } }).lenis;
    lenis?.stop();
    closeBtn.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      lenis?.start();
    };
  }, [open, close]);

  const item = path ? itemForPath(path, country) : undefined;
  const extra = item ? Math.max(0, item.chips.length - MAX_CHIPS) : 0;

  const book = () => {
    if (!item) return;
    add(item.cartId); // opens the cart drawer
    close();
  };

  const saving = item ? pct(item.price, item.was) : 0;

  return (
    <div data-test-drawer className={`fixed inset-0 z-[90] ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
      <div onClick={close} className={`absolute inset-0 bg-[#0a1712]/40 transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`} />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={item ? `${item.name} details` : "Details"}
        data-lenis-prevent
        className={`absolute right-0 top-0 flex h-full w-[600px] max-w-[94vw] flex-col overflow-hidden bg-[#f7f9f6] ${open ? "shadow-[-30px_0_80px_-40px_rgba(10,23,18,.45)]" : "shadow-none"} transition-[translate,box-shadow] duration-[420ms] ease-[cubic-bezier(.22,.7,.3,1)] ${open ? "translate-x-0" : "translate-x-full"}`}
      >
        {item && (
          <>
            {/* header bar */}
            <div className="flex items-center justify-between gap-4 border-b border-hair-strong px-10 py-6 max-[600px]:px-5 max-[600px]:py-4">
              <span className="t-title">{item.kindLabel}</span>
              <button ref={closeBtn} type="button" onClick={close} aria-label="Close" className="grid h-12 w-12 shrink-0 place-items-center rounded-[14px] border border-hair-strong bg-white text-[#15692F] transition-colors hover:bg-[#ecf7ee]">
                <Close className="h-5 w-5" />
              </button>
            </div>

            <div data-lenis-prevent className="flex-1 overflow-y-auto overscroll-contain px-10 pb-12 pt-10 max-[600px]:px-5 max-[600px]:pt-7">
              {/* title */}
              <span className="t-eyebrow">{item.eyebrow}</span>
              <h2 className="mt-3 t-h2">{item.name}</h2>
              {item.sub && <p className="mt-3 t-lead">{item.sub}</p>}

              {/* meta row */}
              <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3 t-label font-semibold">
                <span className="inline-flex items-center gap-2.5">
                  <span className="grid h-6 w-6 place-items-center rounded-full border-[1.5px] border-[#15692F] text-[#15692F]">
                    <Check className="h-3 w-3" />
                  </span>
                  {item.check}
                </span>
                {item.pills.map(([value, label]) => (
                  <span key={label} className="inline-flex items-center gap-2.5 border-l border-hair-strong pl-5">
                    <span className="rounded-[8px] border border-hair-strong bg-white px-2.5 py-1 text-[14px] font-semibold text-ink tabular-nums">{value}</span>
                    <span>{label}</span>
                  </span>
                ))}
              </div>

              <p className="mt-8 t-lead">{item.desc}</p>
              {country === "India" && <a href={doctorListingHref()} className="btn-secondary mt-6 w-full px-6 py-4 text-center text-[15px]">Discuss this test with a doctor</a>}

              {/* what it covers (skipped for a panel whose list is not written yet) */}
              {item.chips.length > 0 && (
                <>
                  <hr className="my-9 border-hair-strong" />
                  <p className="t-title-sm">{item.chipsTitle}:</p>
                  <div className="mt-4 flex flex-wrap gap-2.5">
                    {item.chips.slice(0, MAX_CHIPS).map((c) => (
                      <span key={c} className="rounded-[6px] bg-[#e9f0ea] px-3.5 py-2 text-[13px] font-semibold uppercase tracking-[.1em] text-ink-2">{c}</span>
                    ))}
                    {extra > 0 && <span className="rounded-[6px] bg-white px-3.5 py-2 text-[13px] font-semibold uppercase tracking-[.1em] text-ink-3 ring-1 ring-hair-strong">+{extra} more</span>}
                  </div>
                </>
              )}

              {/* price + book */}
              {item.price ? (
              <>
              <div className="mt-10 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="t-price text-[32px]">{item.price}</span>
                {item.was && item.was !== item.price && <span className="t-price-was text-[16px]">{item.was}</span>}
                {saving > 0 && <span className="t-chip text-accentink">Save {saving}%</span>}
                {item.memberNote && <span className="ml-auto t-caption text-accentink">{item.memberNote}</span>}
              </div>
              <button type="button" onClick={book} className="btn-primary mt-4 w-full px-8 py-5 text-[17px] active:translate-y-px max-[600px]:py-4 max-[600px]:font-17">
                Book now
              </button>
              </>
              ) : (
                /* not priced yet (Sports Genetics in India): enquire instead of booking */
                <>
                  <p className="mt-10 t-title-sm">Price on request</p>
                  <a href="/contact/" className="btn-primary mt-4 w-full px-8 py-5 text-[17px] max-[600px]:py-4">
                    Enquire
                  </a>
                </>
              )}
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
