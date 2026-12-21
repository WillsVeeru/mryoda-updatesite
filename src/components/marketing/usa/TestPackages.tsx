"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { USA_TEST_PACKAGES, type PackageIconKey, type UsaTestPackage } from "@/lib/usa-test-packages";
import { catalogById, priceStr, wasStr } from "@/lib/catalog";
import { USA_TEST_PACKAGE_INCLUDES } from "@/lib/usa-test-package-includes";
import { useCart } from "../CartProvider";
import { useRegion } from "@/context/region.context";
import { Section, Wrap } from "../Shared";
import { IncludedGroup, ConditionGlyph } from "../IncludedGroup";
import { ArrowRight, Check, Close, Plus, Chevron } from "../ui";
import usaIcons from "@/lib/generated/usa-test-package-icons.json";
import metricIcons from "@/lib/generated/usa-card-metric-icons.json";

import { USA_MEMBERSHIP_CATEGORIES } from "@/lib/usa-membership-panel";
import { UsaBiomarkerDetails } from "../UsaBiomarkerDetails";
import { doctorListingHref } from "@/lib/care-links";

type Package = UsaTestPackage;

/* Card icons (2026-09-16, "do same for usa what we test cards, replace icons with flex line"):
   Streamline Flex Line icons, resolved per package name by scripts/streamline-icons.mjs from the
   usa-test-packages set in scripts/streamline-icons.manifest.json and written to
   src/lib/generated/usa-test-package-icons.json. The hand-drawn paths below are the fallback for a
   package the sync has not covered. */
export type StreamlineIcon = { hash: string; name: string; family: string; viewBox: string; body: string; webUrl: string; source: string };
const STREAMLINE_ICONS: Record<string, StreamlineIcon | undefined> = usaIcons;
/* the gene and blood-test glyphs every card carries, the usa-card-metrics set of the same manifest */
const METRIC_ICONS: Record<string, StreamlineIcon | undefined> = metricIcons;

/* a synced icon in the current text colour; Flex icons sit on a 14-unit grid, so the stroke is scaled
   to keep the 1.5/24 weight the hand-drawn glyphs have, whatever grid the icon uses */
export function StreamlineSvg({ icon, className, strokeWidth = 1.5 }: { icon: StreamlineIcon; className?: string; strokeWidth?: number }) {
  const unit = Number(icon.viewBox.split(/\s+/)[2]) || 24;
  return (
    <svg
      viewBox={icon.viewBox}
      fill="none"
      stroke="currentColor"
      strokeWidth={+((strokeWidth * unit) / 24).toFixed(2)}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: icon.body }}
    />
  );
}

const ICON_PATHS: Record<PackageIconKey, string> = {
  baseline: "M12 3 4 6v6c0 4 3 7 8 9 5-2 8-5 8-9V6l-8-3ZM12 8v8m-4-4h8",
  heart: "M12 20S3 15 3 9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6-9 11-9 11Z",
  drop: "M12 3S5 11 5 15a7 7 0 0 0 14 0c0-4-7-12-7-12ZM9 15a3 3 0 0 0 3 3",
  iron: "m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3ZM9 9v6m0-6h5m-5 3h4m3 1h3",
  liver: "M3 7c4-2 7-2 10-1l7 1c2 1 1 5-2 6l-6 1-6 5c-2 1-3-1-3-3V7Zm9-1v8m0-4 5-1",
  kidney: "M8 3C2 3 2 12 4 16c2 4 6 3 6 0v-3c-3-1-3-3-1-5 2-2 1-5-1-5Zm8 0c6 0 6 9 4 13-2 4-6 3-6 0v-3c3-1 3-3 1-5-2-2-1-5 1-5ZM10 15v6m4-6v6",
  thyroid: "M12 9C5 1 2 7 5 15c2 5 6 3 7-1 1 4 5 6 7 1 3-8 0-14-7-6Zm0-5v15",
  blood: "M10 3S4 10 4 14a6 6 0 0 0 12 0c0-4-6-11-6-11Zm7 1s-2 3-2 4a2 2 0 0 0 4 0c0-1-2-4-2-4Zm-9 9h4m-2-2v4",
  vitamins: "m5 12 7-7a5 5 0 0 1 7 7l-7 7a5 5 0 0 1-7-7Zm3-3 7 7",
  bone: "M7 3a3 3 0 0 1 3 4l7 7a3 3 0 1 1 4 4 3 3 0 1 1-5 2l-8-8a3 3 0 1 1-4-4 3 3 0 0 1 3-5Z",
  hormones: "M8 5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm14 5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm-9 9a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM8 6l8 3M6 8l3 8m4 1 4-5",
  shield: "M12 3 4 6v6c0 4 3 7 8 9 5-2 8-5 8-9V6l-8-3Zm-4 9 3 3 5-6",
  pulse: "M2 12h5l3-8 4 16 3-8h5",
  brain: "M12 6c-2-5-7-3-7 1-4 1-3 6-1 7-1 4 4 7 8 4 4 3 9 0 8-4 2-1 3-6-1-7 0-4-5-6-7-1Zm0 0v12M5 7l3 2m-4 5 4-1m11-6-3 2m4 5-4-1",
  clot: "M12 3S5 11 5 15a7 7 0 0 0 14 0c0-4-7-12-7-12Zm-3 9 6 5m0-5-6 5m3-7v9",
  eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Zm14 0a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z",
  gut: "M8 3v4c-6-2-7 6-3 8v4c0 3 5 3 5 0v-8c0-3 4-3 4 0v8c0 3 5 3 5 0V9c0-4-3-6-6-4V3M5 15h3m8-6h3m-3 6h3",
  carrier: "M7 3c0 9 10 9 10 18M17 3c0 9-10 9-10 18M7 4h10M8 8h8m-8 8h8m-9 4h10",
};

export function PackageIcon({ pkg, className = "h-6 w-6", strokeWidth = 1.5 }: { pkg: Package; className?: string; strokeWidth?: number }) {
  const remote = STREAMLINE_ICONS[pkg.name];
  if (remote) return <StreamlineSvg icon={remote} className={className} strokeWidth={strokeWidth} />;
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d={ICON_PATHS[pkg.icon]} />
    </svg>
  );
}

/* the two measures every card carries: a helix for the genes read, a drop for the blood work.
   Synced from Streamline like the card icons (usa-card-metrics); the hand-drawn paths are the fallback. */
const GeneIcon = ({ className = "h-4 w-4" }: { className?: string }) => {
  const remote = METRIC_ICONS["Genes"];
  if (remote) return <StreamlineSvg icon={remote} className={className} />;
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M7 3c0 9 10 9 10 18M17 3c0 9-10 9-10 18M8.2 6.5h7.6M7.2 10.5h9.6M7.2 13.5h9.6M8.2 17.5h7.6" />
    </svg>
  );
};
const BloodIcon = ({ className = "h-4 w-4" }: { className?: string }) => {
  const remote = METRIC_ICONS["Blood tests"];
  if (remote) return <StreamlineSvg icon={remote} className={className} />;
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M12 3.5S5.5 11 5.5 15a6.5 6.5 0 0 0 13 0c0-4-6.5-11.5-6.5-11.5Z" />
      <path d="M9.4 15.2a2.6 2.6 0 0 0 2.6 2.6" />
    </svg>
  );
};

const kindOf = (pkg: Package) => (pkg.genes === 0 ? "Blood tests only" : pkg.bloodTests === 0 ? "Gene analysis only" : "Blood + gene analysis");

/* ---------- Package details drawer ----------
   The Explore Tests sheet: 600px from the right, Escape and overlay close, Lenis paused. */
/* a count tile: the number over its label, the label carrying the gene or blood glyph */
function StatTile({ value, label, icon }: { value: number; label: string; icon: React.ReactNode }) {
  return (
    <div className="min-w-[100px] rounded-[16px] bg-[#f2f6ef] px-4 py-3 text-center">
      <p className="t-stat text-[26px]">{value}</p>
      <p className="mt-1.5 flex items-center justify-center gap-1.5 whitespace-nowrap t-caption font-normal">
        <span className="text-accentink">{icon}</span>
        {label}
      </p>
    </div>
  );
}


/* every package is its own cart line (`package:<slug>` in the catalog); the card's round button and
   the drawer's action both toggle that one line */
const cartIdOf = (pkg: Package) => `package:${pkg.slug}`;

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function PackageDrawer({ pkg, open, onClose, inCart, onToggle, sellable }: { pkg: Package | null; open: boolean; onClose: () => void; inCart: boolean; onToggle: (pkg: Package) => void; sellable: boolean }) {
  const closeBtn = useRef<HTMLButtonElement>(null);
  const sheet = useRef<HTMLElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const item = pkg ? catalogById(cartIdOf(pkg)) : undefined;
  const { country } = useRegion();
  const includes = pkg ? USA_TEST_PACKAGE_INCLUDES[pkg.slug] : undefined;
  const conditions = pkg?.conditions ?? includes?.conditions ?? [];
  /* while open: Escape closes, Tab cycles inside the sheet (aria-modal on its own traps nothing),
     the page behind stops scrolling (overflow hidden on the document, as the Explore Tests sheet
     does, plus Lenis paused when it runs: a stopped Lenis still lets wheel, touch and keyboard
     scrolling through the sheet's own data-lenis-prevent subtree), and focus goes back to the row
     that opened the sheet when it closes */
  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key !== "Tab" || !sheet.current) return;
      const nodes = [...sheet.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((n) => n.offsetParent !== null);
      if (nodes.length === 0) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      const inside = sheet.current.contains(document.activeElement);
      if (e.shiftKey && (document.activeElement === first || !inside)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (document.activeElement === last || !inside)) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    const lenis = (window as unknown as { lenis?: { stop: () => void; start: () => void } }).lenis;
    const root = document.documentElement;
    const prevOverflow = root.style.overflow;
    lenis?.stop();
    root.style.overflow = "hidden";
    closeBtn.current?.focus();
    body.current?.scrollTo({ top: 0 });
    return () => {
      document.removeEventListener("keydown", onKey);
      lenis?.start();
      root.style.overflow = prevOverflow;
      opener?.focus({ preventScroll: true });
    };
  }, [open, onClose]);

  return (
    <div className={`fixed inset-0 z-[90] ${open ? "" : "pointer-events-none"}`} aria-hidden={!open} inert={!open}>
      <div onClick={onClose} className={`absolute inset-0 bg-[#0a1712]/40 backdrop-blur-[2px] transition-opacity duration-[480ms] ease-out ${open ? "opacity-100" : "opacity-0"}`} />
      <aside
        ref={sheet}
        role="dialog"
        aria-modal="true"
        aria-label={pkg ? `${pkg.name} details` : "Package details"}
        data-lenis-prevent
        className={`absolute right-0 top-0 flex h-full w-[600px] max-w-[94vw] flex-col overflow-hidden overscroll-contain bg-[#f7f9f6] will-change-transform ${open ? "shadow-[-30px_0_80px_-40px_rgba(10,23,18,.45)]" : "shadow-none"} transition-[translate,box-shadow] duration-[560ms] ease-[cubic-bezier(.32,.72,0,1)] motion-reduce:transition-none ${open ? "translate-x-0" : "translate-x-full"}`}
      >
        {pkg && (
          <>
            <div className="flex items-center justify-between gap-4 border-b border-hair-strong px-10 py-6 max-[600px]:px-5 max-[600px]:py-4">
              <span className="t-title">Health area</span>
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

            <div ref={body} data-lenis-prevent className="flex-1 overflow-y-auto overscroll-contain px-10 pb-10 pt-10 max-[600px]:px-5 max-[600px]:pt-7">
              <div className="flex items-start gap-5">
                <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-[#f4f8f3] text-brand ring-1 ring-[#e3ece0]">
                  <PackageIcon pkg={pkg} className="h-9 w-9" />
                </span>
                <div className="min-w-0 pt-1">
                  {!pkg.membershipCategory && <p className="t-eyebrow">{kindOf(pkg)}</p>}
                  <h2 className={`${pkg.membershipCategory ? "pt-3" : "mt-2"} t-h3`}>{pkg.name}</h2>
                </div>
              </div>
              <p className="mt-6 t-body">{pkg.description}</p>

              {pkg.membershipCategory ? (
                <div className="mt-8">
                  <p className="mb-4 t-secondary">{pkg.bloodTests} biomarkers · Tested at both visits · Results in 24-48 hours</p>
                  <UsaBiomarkerDetails category={pkg.membershipCategory} />
                </div>
              ) : <>
              <div className="mt-8 flex flex-wrap gap-3">
                <StatTile value={pkg.genes} label="Genes" icon={<GeneIcon className="h-3.5 w-3.5" />} />
                <StatTile value={pkg.bloodTests} label="Blood tests" icon={<BloodIcon className="h-3.5 w-3.5" />} />
                {item && (
                  <div className="min-w-[100px] rounded-[16px] bg-[#f2f6ef] px-4 py-3 text-center">
                    <p className="t-title-sm leading-[26px]">{item.sample}</p>
                    <p className="mt-1.5 t-caption font-normal">Sample</p>
                  </div>
                )}
              </div>

              {/* what the package includes: only the measures this package has; the lists come from
                  usa-test-package-includes.ts (the package's own fields win if the client fills them in),
                  and the first group opens by itself */}
              <h3 className="mt-10 t-eyebrow">What this package includes</h3>
              <div key={pkg.slug} className="mt-4 grid gap-3">
                {pkg.bloodTests > 0 && (
                  <IncludedGroup title="Blood tests" count={pkg.bloodTests} unit={pkg.bloodTests === 1 ? "lab measurement" : "lab measurements"} icon={<BloodIcon className="h-5 w-5" />} items={pkg.bloodTestNames ?? includes?.bloodTestNames} defaultOpen />
                )}
                {pkg.genes > 0 && (
                  <IncludedGroup title="Genes analyzed" count={pkg.genes} unit={pkg.genes === 1 ? "gene" : "genes"} icon={<GeneIcon className="h-5 w-5" />} items={pkg.geneNames ?? includes?.geneNames} variant="chips" defaultOpen={pkg.bloodTests === 0} />
                )}
                {conditions.length > 0 && (
                  <IncludedGroup title="Possible conditions" count={conditions.length} unit={conditions.length === 1 ? "condition" : "conditions"} icon={<ConditionGlyph className="h-5 w-5" />} items={conditions} variant="chips" />
                )}
              </div>

              {/* the brief's own reading note; the DNA sentence only where there is no blood work */}
              <p className="mt-7 t-secondary">
                Genes shows the number of genes analyzed for that area. Blood tests shows the number of lab measurements taken from your sample.
                {pkg.bloodTests === 0 && " A high gene count with no blood tests means the condition is identified through DNA, not through a number in your bloodwork."}
              </p>
              </>}
            </div>

            {pkg.membershipCategory && <div className="border-t border-hair-strong px-10 py-6 max-[600px]:px-5"><a href="/membership/checkout?plan=premium" className="btn-secondary h-14 w-full">Join membership <ArrowRight className="h-5 w-5" /></a></div>}

            {/* the brief prices nothing here; the catalog sells each area as a package in both regions (placeholder
                prices), so the price and cart footer shows wherever the package is on sale */}
            {sellable && (
            <div className="flex items-center justify-between gap-6 border-t border-hair-strong bg-[#f7f9f6] px-10 py-6 max-[600px]:flex-col max-[600px]:items-stretch max-[600px]:gap-3 max-[600px]:px-5 max-[600px]:py-4">
              <p className="flex items-baseline gap-2.5 whitespace-nowrap">
                <span className="t-price text-[30px]">{item && priceStr(item, country)}</span>
                {item && wasStr(item, country) && (
                  <span className="t-price-was">
                    <span className="sr-only">was </span>
                    <span className="line-through">{wasStr(item, country)}</span>
                  </span>
                )}
              </p>
              <button
                type="button"
                onClick={() => onToggle(pkg)}
                className={`inline-flex items-center justify-center gap-2.5 whitespace-nowrap rounded-full px-8 py-4 text-[15px] font-medium transition-colors ${
                  inCart ? "border border-[#f0cdc8] bg-[#fcecea] text-[#b8453b] hover:bg-[#f9dedb]" : "border border-hair-strong bg-white text-ink hover:border-brand/55 hover:bg-[#ecf7ee]"
                }`}
              >
                {inCart ? (
                  <>
                    Remove from cart <Close className="h-4 w-4" />
                  </>
                ) : (
                  <>
                    Add to cart <Plus className="h-4 w-4" />
                  </>
                )}
              </button>
            </div>
            )}
            {sellable && country === "India" && !pkg.membershipCategory && (
              <div className="border-t border-hair-strong bg-[#f7f9f6] px-10 pb-6 pt-4 max-[600px]:px-5 max-[600px]:pb-4">
                <a href={doctorListingHref()} className="btn-secondary w-full px-5 py-3.5 text-center text-sm">Discuss this test with a doctor</a>
              </div>
            )}
          </>
        )}
      </aside>
    </div>
  );
}

/* ---------- What we test ----------
   The 18 health areas the membership covers, in the page's own voice: Poppins light display sizes,
   ink and muted type, hairline cards that lift on hover the way the Explore Tests cards do. Each
   card opens the details sheet; the gene and blood-test counts carry their own icons. */
/* the rail behind the What-we-test carousel (user, 2026-09-17: "instead showing every 18 cards all at
   once make them carousel with left and right arrow at top along indicator dots at bottom"). Cards
   keep the old grid's widths (four across from 1300px, then three, two, one) through calc(), so one
   page is exactly one former grid row; native scroll-snap does the motion, the arrows and dots call
   scrollTo, and the scroll position drives the dots. Pages are derived from how many cards fit, so a
   resize re-counts them. */
function useRail(count: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(0);
  const [pages, setPages] = useState(1);
  const metrics = useCallback(() => {
    const el = ref.current;
    const first = el?.firstElementChild as HTMLElement | null;
    if (!el || !first) return null;
    const gap = parseFloat(getComputedStyle(el).columnGap || "0") || 0;
    const perView = Math.max(1, Math.round((el.clientWidth + gap) / (first.getBoundingClientRect().width + gap)));
    return { el, pageW: el.clientWidth + gap, pages: Math.max(1, Math.ceil(count / perView)) };
  }, [count]);
  const sync = useCallback(() => {
    const m = metrics();
    if (!m) return;
    setPages(m.pages);
    setPage(Math.min(m.pages - 1, Math.round(m.el.scrollLeft / m.pageW)));
  }, [metrics]);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const raf = window.requestAnimationFrame(sync);
    el.addEventListener("scroll", sync, { passive: true });
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => {
      window.cancelAnimationFrame(raf);
      el.removeEventListener("scroll", sync);
      ro.disconnect();
    };
  }, [sync]);
  /* the arrows and dots drive the rail themselves: an ease-in-out over 700ms with snapping switched
     off for the ride, so the browser's smooth scroll and the mandatory snap points never fight (user,
     2026-09-17: "moving of cards will smooth with ease instead of jerky"). The destination is always a
     card start, so snapping back on afterwards never nudges the rail. */
  const anim = useRef<number | null>(null);
  useEffect(() => () => { if (anim.current) window.cancelAnimationFrame(anim.current); }, []);
  const go = (p: number) => {
    const m = metrics();
    if (!m) return;
    const el = m.el;
    const to = Math.min(Math.max(0, Math.min(m.pages - 1, p)) * m.pageW, el.scrollWidth - el.clientWidth);
    const from = el.scrollLeft;
    if (anim.current) window.cancelAnimationFrame(anim.current);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || Math.abs(to - from) < 1) {
      el.scrollLeft = to;
      return;
    }
    el.style.scrollSnapType = "none";
    const t0 = performance.now();
    const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const tick = (now: number) => {
      const k = Math.min(1, (now - t0) / 700);
      el.scrollLeft = from + (to - from) * ease(k);
      if (k < 1) anim.current = window.requestAnimationFrame(tick);
      else {
        anim.current = null;
        el.style.scrollSnapType = "";
      }
    };
    anim.current = window.requestAnimationFrame(tick);
  };
  return [ref, { page, pages, go }] as const;
}

export function UsaTestPackages() {
  const { add, remove, items } = useCart();
  const { country } = useRegion();
  /* the catalog sells the eighteen areas as packages in both regions since 2026-09-17 (user: "pricing and
     add buttons in india what we test cards also"); the flag stays so a region could opt out again */
  const sellable = country !== "USA";
  const packages: readonly Package[] = country === "USA" ? USA_MEMBERSHIP_CATEGORIES : USA_TEST_PACKAGES;
  const inCart = useMemo(() => new Set(items.map((l) => l.id)), [items]);
  const toggle = (p: Package) => (inCart.has(cartIdOf(p)) ? remove(cartIdOf(p)) : add(cartIdOf(p), 1, { quiet: true }));
  /* the open package is kept while the sheet slides out, so it does not empty mid-animation */
  const [pkg, setPkg] = useState<Package | null>(null);
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const [railRef, rail] = useRail(packages.length);
  const show = (p: Package) => {
    setPkg(p);
    setOpen(true);
  };
  /* adding from the sheet closes it: the confirmation toast (and its View cart) then sits on the page,
     not on top of a second modal fighting it for Escape and the scroll lock */
  const toggleFromSheet = (p: Package) => {
    const adding = !inCart.has(cartIdOf(p));
    toggle(p);
    if (adding) close();
  };

  return (
    <>
      <Section id="what-we-test" className="scroll-mt-[96px] bg-white [font-family:var(--font-poppins),sans-serif]">
        <Wrap>
          <div className="mb-8 flex items-end justify-between gap-10 max-[760px]:flex-col max-[760px]:items-start max-[760px]:gap-6">
            <div>
              <h2 className="t-h2">What we test</h2>
            </div>
            <p className="max-w-[440px] t-body">
              {country === "USA" ? "The full panel at both yearly visits. Explore what each biomarker measures and what your results can tell you." : "Here’s what that looks like, broken down by what you’d actually want to know."}
            </p>
          </div>

          {/* the three figures as a plain row under the heading, no card around them (user, 2026-09-16:
              "remove white box and rearrange"): hairline dividers between them on wide screens, a wrapped
              list without dividers on phones */}
          <dl className="mb-10 flex flex-wrap items-start gap-y-6 max-[780px]:gap-y-5">
            {(country === "USA" ? [["150+", "biomarkers"], ["17", "categories"], ["2X", "included yearly"]] : [
              ["Nearly 600,000", "genes analyzed"],
              ["150,000", "with clinical relevance"],
              ["15,000", "conditions understood"],
            ]).map(([value, label], i) => (
              <div key={label} className={`pr-12 max-[900px]:pr-8 ${i > 0 ? "border-l border-hair-strong pl-12 max-[900px]:pl-8 max-[780px]:border-l-0 max-[780px]:pl-0" : ""}`}>
                <dd className="t-stat">{value}</dd>
                <dt className="mt-2 t-secondary">{label}</dt>
              </div>
            ))}
          </dl>

          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <p className="t-secondary">{country === "USA" ? "17 categories. One membership panel." : "18 health areas. A clearer picture of you."}</p>
            <div className="flex flex-wrap items-center gap-5">
              <p className="flex items-center gap-4 t-caption">
                {country === "USA" ? "Included at both visits" : <>
                <span className="flex items-center gap-1.5">
                  <GeneIcon className="h-4 w-4 text-accentink" /> Gene analysis
                </span>
                <span className="flex items-center gap-1.5">
                  <BloodIcon className="h-4 w-4 text-accentink" /> Blood testing
                </span>
                </>}
              </p>
              {/* the carousel's arrows, at the top right of the cards */}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => rail.go(rail.page - 1)}
                  disabled={rail.page === 0}
                  aria-label="Previous health areas"
                  className="grid h-10 w-10 place-items-center rounded-full border border-hair-strong bg-white text-ink transition-colors hover:border-brand hover:bg-brand hover:text-white disabled:pointer-events-none disabled:opacity-35"
                >
                  <Chevron className="h-4 w-4 rotate-90" />
                </button>
                <button
                  type="button"
                  onClick={() => rail.go(rail.page + 1)}
                  disabled={rail.page >= rail.pages - 1}
                  aria-label="Next health areas"
                  className="grid h-10 w-10 place-items-center rounded-full border border-hair-strong bg-white text-ink transition-colors hover:border-brand hover:bg-brand hover:text-white disabled:pointer-events-none disabled:opacity-35"
                >
                  <Chevron className="h-4 w-4 -rotate-90" />
                </button>
              </div>
            </div>
          </div>

          {/* one card per health area, four across from 1300px (user, 2026-09-16: "grid style rich and
              clean", then "4 grid instead of three"), three to 1050px, two to 700px, then one; a page of the
              carousel is one such row: the
              green glyph on its pale disc with the details arrow opposite, the name, then a foot pinned to
              the card's bottom so every row lines up: the two count tiles, and price beside the cart
              button. The plain-terms line and what the package includes live in the sheet. */}
          {/* since 2026-09-17 the row is a carousel (see useRail): the same widths, one page at a time. The rail
              sets the column count and the total gap per breakpoint as CSS variables, and each card sizes itself
              from them (a plain calc() width in a class did not survive the Tailwind build).
              Vertical padding keeps the hover lift and shadow inside the scrollport, and the margins take it
              back out of the layout. */}
          <div
            ref={railRef}
            aria-roledescription="carousel"
            aria-label="What we test"
            className="-mb-8 -mt-2 flex snap-x snap-mandatory gap-[var(--grid-gap)] overflow-x-auto pb-12 pt-2 [--wwt-cols:4] [--wwt-gaps:calc(3*var(--grid-gap))] max-[1300px]:[--wwt-cols:3] max-[1300px]:[--wwt-gaps:calc(2*var(--grid-gap))] max-[1050px]:[--wwt-cols:2] max-[1050px]:[--wwt-gaps:var(--grid-gap)] max-[700px]:[--wwt-cols:1] max-[700px]:[--wwt-gaps:0px] [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {packages.map((p) => {
              const id = cartIdOf(p);
              const item = catalogById(id);
              const added = inCart.has(id);
              const selected = open && pkg?.slug === p.slug;
              return (
                <article
                  key={p.slug}
                  data-selected={selected || undefined}
                  style={{ width: "calc((100% - var(--wwt-gaps)) / var(--wwt-cols))" }}
                  className={`group relative isolate flex shrink-0 snap-start flex-col overflow-hidden rounded-[28px] border bg-[#F3F6F3] p-[var(--card-pad)] transition-[background-color,translate,box-shadow,border-color] duration-200 ease-[cubic-bezier(.22,.7,.3,1)] hover:-translate-y-[3px] hover:bg-[#EEF3EF] hover:shadow-[0_28px_56px_-30px_rgba(10,23,18,.28)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${
                    selected ? "border-brand shadow-[0_0_0_3px_rgba(53,179,74,.14)]" : "border-transparent"
                  }`}
                >
                  {/* the card, pared down (user, 2026-09-16: "simplify cards just Icon + Category name /
                      10 Genes · 13 Blood tests / thin divider / $149 $179 Add + enough"): icon and name on one
                      row, the two measures as one line, a hairline, then price and the cart button. The kind
                      line and the round chevron now live only in the drawer; the whole card still opens it. Hover:
                      green border and icon, the name stays dark; measures a shade darker than ink-2, the
                      price regular weight (user's tweaks, 2026-09-16). Then: measures as plain text without the small
                      icons, the old price readable at 15px, an "Add +" pill instead of the floating circle (Added
                      turns into Remove on hover), a two-line title reserve from the 2-up breakpoint so cards stay
                      one height, and a brand border with a soft ring on the card whose drawer is open. Colours flipped
                      2026-09-16 ("make background of the section white and cards ... flip the colors"): white
                      section, sage cards. 2026-09-17: the card grew (28px radius, 32px padding, 272px minimum) and
                      took the Explore Tests catalog cards' ground and hover (user: "make card color same as ...
                      explore tests page cards colors and hover"): #F3F6F3, no border, lifting to #EEF3EF with the
                      same soft shadow; only the card whose drawer is open keeps a brand border and ring. It also
                      took the plans section's type: Poppins, a light name, thin numerals; the small glyph became
                      the large faint one behind the name. */}
                  {/* the area's glyph, large and faint in the card's top-right corner (user, 2026-09-17: "icons
                      should be big ... light blended green", then "bring those icons to the right side"): a
                      negative z-index inside the card's own stacking context keeps it above the sage ground and
                      under the type */}
                  {/* 2026-09-18 (user: the green "dominates", the lines "should connect"): the glyph is now a shade
                      of the card itself, the card's deep-green ink at 7% through the element's opacity (an alpha
                      stroke colour doubled up wherever two paths overlapped), drawn heavier so the Flex icon's
                      hairline gaps close at this size */}
                  {/* 2026-09-23 (user: "redesign What we test cards also with pictures light color simple and
                      clean"): the faint glyph gave way to a picture, one per area, generated in a single soft
                      matte-clay style on the card's own pale ground so it reads as part of the card. It bleeds to
                      the card's edges like the plan cards' photos and lifts a touch on hover. */}
                  <div className="relative -mx-[var(--card-pad)] -mt-[var(--card-pad)] aspect-[3/2] overflow-hidden bg-[#EEF3EF]">
                    <img
                      src={`/what-we-test/${p.imageSlug ?? p.slug}.webp`}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-[600ms] ease-[cubic-bezier(.22,.7,.3,1)] group-hover:scale-[1.03]"
                    />
                  </div>
                  <h3 className="pt-6 t-title" style={{ minHeight: 80 }}>
                    {/* the whole card opens the sheet; the cart button sits above this layer */}
                    <button type="button" onClick={() => show(p)} className="text-left after:absolute after:inset-0 after:content-['']">
                      {p.name}
                    </button>
                  </h3>
                  {/* 2026-09-23 (user: "add dna and blood icons before text in cards"): the legend's two glyphs
                      return in front of each count, in the accent green the legend uses */}
                  <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 t-secondary">
                    {p.membershipCategory ? <span>{p.bloodTests} biomarkers · 2X yearly</span> : <>
                    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                      <GeneIcon className="h-4 w-4 shrink-0 text-accentink" />
                      <span><span className="tabular-nums text-ink">{p.genes}</span> Genes</span>
                    </span>
                    <span aria-hidden="true" className="text-ink-3">·</span>
                    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                      <BloodIcon className="h-4 w-4 shrink-0 text-accentink" />
                      <span><span className="tabular-nums text-ink">{p.bloodTests}</span> Blood tests</span>
                    </span>
                    </>}
                  </p>

                  <div className="mt-auto pt-8">
                    <div className="flex items-center justify-between gap-3 border-t border-[#123527]/[.16] pt-5">
                      {sellable ? (
                        <>
                          <p className="flex items-baseline gap-2 whitespace-nowrap">
                            <span className="t-price text-[clamp(24px,1.8vw,28px)]">{item && priceStr(item, country)}</span>
                            {item && wasStr(item, country) && (
                              <span className="t-price-was">
                                <span className="sr-only">was </span>
                                <span className="line-through">{wasStr(item, country)}</span>
                              </span>
                            )}
                          </p>
                          {added ? (
                            <button
                              type="button"
                              onClick={() => remove(id)}
                              aria-label={`Remove ${p.name} from cart`}
                              className="group/pill relative z-[1] inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full border border-brand/40 bg-brand/10 px-5 text-[15px] font-medium text-accentink transition-colors hover:border-[#e7bab3] hover:bg-[#fcecea] hover:text-[#b8453b]"
                            >
                              <Check className="h-3.5 w-3.5 group-hover/pill:hidden" />
                              <Close className="hidden h-3.5 w-3.5 group-hover/pill:block" />
                              <span className="group-hover/pill:hidden">Added</span>
                              <span className="hidden group-hover/pill:inline">Remove</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => add(id, 1, { quiet: true })}
                              aria-label={`Add ${p.name} to cart`}
                              className="relative z-[1] inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full border border-hair-strong bg-white px-5 text-[15px] font-medium text-ink transition-colors hover:border-brand/55 hover:bg-[#ecf7ee] active:translate-y-px"
                            >
                              Add
                              <Plus className="h-4 w-4" />
                            </button>
                          )}
                        </>
                      ) : (
                        <>
                          <span className="t-secondary">What it checks, and how</span>
                          <span aria-hidden="true" className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-hair-strong bg-white text-ink transition-[border-color,color,background-color] duration-200 group-hover:border-brand group-hover:bg-brand group-hover:text-white">
                            <ArrowRight className="h-3.5 w-3.5" />
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {country === "USA" && <p className="mt-6 t-caption">Every biomarker comes with your membership and is tested at both visits. Results arrive 24-48 hours after your sample reaches our lab.</p>}

          {/* one dot per page; the current one stretches into a short brand-green bar */}
          <div role="group" aria-label="Health area pages" className="mt-6 flex flex-wrap items-center justify-center gap-2">
            {Array.from({ length: rail.pages }, (_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => rail.go(i)}
                aria-label={`Go to page ${i + 1} of ${rail.pages}`}
                aria-current={i === rail.page ? "true" : undefined}
                className={`h-2 rounded-full transition-[width,background-color] duration-300 ${i === rail.page ? "w-6 bg-brand" : "w-2 bg-[#d5dbd3] hover:bg-[#b9c3b7]"}`}
              />
            ))}
          </div>

          {/* the reading note that sat here ("Genes shows the number of genes analyzed…") was removed on
              2026-09-23: the "idea behind every panel" section above now tells that story */}
        </Wrap>
      </Section>
      <PackageDrawer pkg={pkg} open={open} onClose={close} inCart={!!pkg && inCart.has(cartIdOf(pkg))} onToggle={toggleFromSheet} sellable={sellable} />
    </>
  );
}
