"use client";

import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Reveal from "./Reveal";
import { ExploreBanner } from "./ExploreBanner";
import { useCart } from "./CartProvider";
import { ArrowRight, CartIcon, Check, Chevron, Close, DnaIcon, Plus, Search } from "./ui";
import { MemberPriceStrip } from "./MemberPriceStrip";
import { Wrap, Section, SectionHead } from "./Shared";
import {
  INDIA_CHIPS,
  SEARCH_MAPPINGS,
  byPopularity,
  getPrice,
  memberPriceIN,
  markerCount,
  searchScore,
  type SearchMapping,
  type ShopTest,
} from "@/lib/shop-data";
import { useRegion } from "@/context/region.context";
import { concernForQuery, concernLabel, emptyShopFilters, focusOf, isGeneticBlood, matchesShopFilters, matchesShopKind, orderResults, searchTests, SHOP_TYPES, readShopFilters, shopFilterCount, shopResultsHref, type ShopFilters, type ShopSort } from "@/lib/shop-filters";

import { exploreTestsFor, exploreCartId } from "@/lib/india-genetic-tests";
import { USA_TEST_PACKAGES, type UsaTestPackage } from "@/lib/usa-test-packages";
import { PackageDrawer } from "./usa/TestPackages";
import { fmt } from "@/lib/catalog";
import { doctorListingHref } from "@/lib/care-links";

/* filled glyphs for each catalog category, shared with the home hero rail */
export const CAT_GLYPHS: readonly React.ReactNode[] = [
  <path key="0" d="M12 2.5s6.5 7 6.5 11.5a6.5 6.5 0 1 1-13 0C5.5 9.5 12 2.5 12 2.5Z" />,
  <path key="1" d="M12 2.5 20 7v10l-8 4.5L4 17V7z" />,
  <path key="2" d="M12 21S3 14.5 3 8.8A4.8 4.8 0 0 1 12 6a4.8 4.8 0 0 1 9 2.8C21 14.5 12 21 12 21Z" />,
  <path key="3" d="M20 3C9 4 3 10 3 19c0 .6.4 1 1 1 9 0 15-6 16-17 0-.6-.4-1-1-1Z" />,
  <path key="4" d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z" />,
  <path key="5" d="M12 2 4 5v6c0 5 3.4 8.6 8 10 4.6-1.4 8-5 8-10V5z" />,
  <path key="6" d="M9 2h6v2h-1v5.2l4.6 8A2 2 0 0 1 16.87 20H7.13a2 2 0 0 1-1.73-2.99L10 9.2V4H9V2Z" />,
  <path key="7" d="M12 2a6 6 0 1 0 .01 0ZM11 13.9h2V16h2v2h-2v3h-2v-3H9v-2h2v-2.1Z" />,
  <path key="8" d="M14 3h7v7h-2V6.41l-4.1 4.1-1.41-1.41L17.59 5H14V3ZM10 9a6 6 0 1 0 .01 0Z" />,
  <path key="9" d="M11 2h2v7.17l5.07-5.07 1.42 1.42-5.08 5.07H22v2h-7.59l5.08 5.07-1.42 1.42L13 14.01V22h-2v-7.99l-5.07 5.07-1.42-1.42 5.08-5.07H2v-2h7.59L4.51 5.52l1.42-1.42L11 9.17V2Z" />,
  <path key="10" d="M17.73 3a2.6 2.6 0 0 1 2.6 2.6c0 .77-.34 1.46-.87 1.94a2.6 2.6 0 0 1-1.73 4.54c-.2 0-.4-.02-.59-.07l-5.5 5.5c.05.19.07.39.07.59a2.6 2.6 0 1 1-4.54 1.73A2.6 2.6 0 1 1 5.44 15.3c.2 0 .4.02.59.07l5.5-5.5a2.62 2.62 0 0 1-.07-.59 2.6 2.6 0 0 1 4.54-1.73c.48-.53 1.17-.87 1.94-.87Z" />,
  <path key="11" d="M8.5 7a5.5 5.5 0 0 1 3.5 1.26A5.5 5.5 0 1 1 12 16.74 5.5 5.5 0 1 1 8.5 7Z" />,
  <path key="12" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 5.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9Zm0 2.8a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4Z" />,
];
const ClockIcon = ({ className = "h-3.5 w-3.5" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.5V12l3 2" />
  </svg>
);
const SparkleIcon = ({ className = "h-4 w-4" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
    <path d="M12 2l1.8 5.9L20 10l-6.2 2.1L12 18l-1.8-5.9L4 10l6.2-2.1L12 2Zm7 11 .9 2.9L23 17l-3.1 1.1L19 21l-.9-2.9L15 17l3.1-1.1L19 13Z" />
  </svg>
);

/* ---------- Health assistant: "Not sure? Talk to our health assistant." ----------
   No live chat backend here - a quick-pick panel that routes a symptom straight
   into the catalog’s curated test mappings, so every pick resolves
   to real, bookable panels rather than a simulated conversation. */
function HealthAssistant({ open, onClose, onPick }: { open: boolean; onClose: () => void; onPick: (mapping: SearchMapping) => void }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = prev;
    };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[90]" data-lenis-prevent>
      <button aria-label="Close health assistant" onClick={onClose} className="absolute inset-0 bg-[#0a1712]/45 backdrop-blur-sm" />
      <div className="absolute inset-x-3 bottom-3 mx-auto max-w-[420px] overflow-hidden rounded-[24px] border border-hair-strong bg-white shadow-[0_40px_90px_-24px_rgba(10,23,18,.5)] min-[601px]:inset-x-auto min-[601px]:bottom-6 min-[601px]:right-6">
        <div className="flex items-center justify-between gap-3 border-b border-hair-strong px-6 py-5">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-emerald text-white">
              <SparkleIcon />
            </span>
            <div>
              <p className="t-title-sm">Not sure which test is right?</p>
              <p className="t-caption font-normal">Tell us what&rsquo;s going on</p>
            </div>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-[#ecf7ee]">
            <Close className="h-4 w-4" />
          </button>
        </div>
        <div className="max-h-[50vh] overflow-y-auto p-4">
          <div className="grid gap-2">
            {SEARCH_MAPPINGS.map((m) => (
              <button
                key={m.label}
                type="button"
                onClick={() => onPick(m)}
                className="flex items-center justify-between gap-3 rounded-2xl border border-hair-strong bg-white px-4 py-3 text-left transition-colors hover:border-brand/55 hover:bg-[#ecf7ee]"
              >
                <span className="t-label">{m.label}</span>
                <ArrowRight className="h-4 w-4 shrink-0 text-muted-2" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- Page ---------- */
/* results ordering, driven by the header's sort control */
type SortKey = ShopSort;
const SORTS: readonly [SortKey, string][] = [
  ["popular", "Popularity"],
  ["price-asc", "Price: Low to High"],
  ["price-desc", "Price: High to Low"],
  ["az", "Name: A to Z"],
];
const QUICK_ACTIONS: readonly {
  title: string;
  sub: string;
  href: string;
  external?: boolean;
  icon: React.ReactNode;
}[] = [
  {
    title: "Book on call",
    sub: "+91 9135 353 535 · 7 AM–9 PM",
    href: "tel:+919135353535",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="h-[22px] w-[22px]" aria-hidden>
        <path d="M5.2 4h3.4l1.7 4.3-2.1 1.6a12.3 12.3 0 0 0 5.9 5.9l1.6-2.1L20 15.4v3.4a1.6 1.6 0 0 1-1.7 1.6C10.9 19.9 4.1 13.1 3.6 5.7A1.6 1.6 0 0 1 5.2 4Z" />
      </svg>
    ),
  },
  {
    title: "Book on WhatsApp",
    sub: "Chat with our care team",
    href: "https://wa.me/919135353535",
    external: true,
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-[22px] w-[22px]" aria-hidden>
        <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.44-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.07c.15.2 2.09 3.2 5.07 4.49.71.3 1.26.49 1.7.62.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2-1.41.25-.7.25-1.29.18-1.41-.08-.13-.27-.2-.57-.35Zm-5.42 7.4A9.87 9.87 0 0 1 7.02 20.4l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26C2.17 6.44 6.6 2 12.05 2a9.8 9.8 0 0 1 6.99 2.9 9.82 9.82 0 0 1 2.89 7c0 5.45-4.44 9.88-9.88 9.88Z" />
      </svg>
    ),
  },
  {
    title: "My orders",
    sub: "Track and manage bookings",
    href: "/account/orders",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="h-[22px] w-[22px]" aria-hidden>
        <path d="M21 8 12 3 3 8v8l9 5 9-5V8Z" />
        <path d="m3 8 9 5 9-5" />
        <path d="M12 13v8" />
      </svg>
    ),
  },
  {
    title: "Membership",
    sub: "Save 10% on every test",
    href: "/membership",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="h-[22px] w-[22px]" aria-hidden>
        <rect x="3" y="5" width="18" height="14" rx="2.5" />
        <path d="M3 10h18" />
        <path d="M7 15h4" />
      </svg>
    ),
  },
];

export function ShopTests() {
  const { add, remove, items, count, subtotal, openDrawer } = useCart();
  const inCart = useMemo(() => new Set(items.map((l) => l.id)), [items]);
  const { country } = useRegion();
  const [cartBarHiddenAtEnd, setCartBarHiddenAtEnd] = useState(false);
  useEffect(() => {
    let lastY = window.scrollY;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        const y = window.scrollY;
        if (y === lastY) return;
        const scrollingDown = y > lastY;
        lastY = y;
        const catalog = document.getElementById("catalog");
        if (!catalog) return;
        const atCatalogEnd = catalog.getBoundingClientRect().bottom <= window.innerHeight + 8;
        if (scrollingDown && atCatalogEnd) setCartBarHiddenAtEnd(true);
        else if (!scrollingDown && !atCatalogEnd) setCartBarHiddenAtEnd(false);
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);
  const showCartBar = count > 0 && !cartBarHiddenAtEnd;
  const [filters, setFilters] = useState<ShopFilters>(emptyShopFilters);
  const [q, setQ] = useState("");
  const [spotlight, setSpotlight] = useState<readonly string[] | null>(null);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [detail, setDetail] = useState<ShopTest | null>(null);
  const [pkg, setPkg] = useState<UsaTestPackage | null>(null);
  const [packageOpen, setPackageOpen] = useState(false);
  const closePackage = useCallback(() => {
    setPackageOpen(false);
    const url = new URL(window.location.href);
    if (url.searchParams.has("package")) {
      url.searchParams.delete("package");
      window.history.replaceState(window.history.state, "", url);
    }
  }, []);
  const regionalTests = useMemo(() => exploreTestsFor(country), [country]);
  const stripTests = useMemo(() => byPopularity(regionalTests).slice(0, 10), [regionalTests]);
  useEffect(() => {
    const hydrate = () => {
      const params = new URLSearchParams(window.location.search);
      const next = readShopFilters(params);
      const query = params.get("q") ?? "";
      setFilters(next);
      setQ(query);
      setSpotlight(null);
      const linkedPackage = country === "India" ? USA_TEST_PACKAGES.find((p) => p.slug === params.get("package") && p.genes > 0 && p.bloodTests > 0) : undefined;
      if (linkedPackage) setPkg(linkedPackage);
      setPackageOpen(Boolean(linkedPackage));
    };
    hydrate();
    window.addEventListener("popstate", hydrate);
    return () => window.removeEventListener("popstate", hydrate);
  }, [country]);
  /* a gene + blood package picked in the search dialog opens its drawer here, without a reload */
  useEffect(() => {
    const onPackage = (e: Event) => {
      const slug = (e as CustomEvent<string>).detail;
      const linked = USA_TEST_PACKAGES.find((p) => p.slug === slug && p.genes > 0 && p.bloodTests > 0);
      if (!linked) return;
      setPkg(linked);
      setPackageOpen(true);
    };
    window.addEventListener("explore-open-package", onPackage);
    return () => window.removeEventListener("explore-open-package", onPackage);
  }, []);
  useEffect(() => {
    const on = () => setAssistantOpen(true);
    window.addEventListener("open-health-assistant", on);
    return () => window.removeEventListener("open-health-assistant", on);
  }, []);
  const matching = useMemo(() => {
    const source = spotlight
      ? spotlight.map((slug) => regionalTests.find((t) => t.slug === slug)).filter((t): t is ShopTest => !!t)
      : regionalTests;
    /* the same matcher as the search dialog, so its "See all" count lands on this list */
    const hits = q.trim() ? new Set(searchTests(source, q)) : null;
    return source.filter((t) => matchesShopFilters(t, { ...filters, kind: "all" }) && (!hits || hits.has(t)));
  }, [spotlight, regionalTests, filters, q]);
  const filtered = useMemo(() => matching.filter((t) => matchesShopKind(t, filters.kind)), [matching, filters.kind]);
  /* a spotlight pick keeps its own curated order; otherwise the sort control decides: popularity
     (default), price either way, or name; under a concern (picked, or named by the search) the tests
     made for it come first, then the packages that include it (2026-10-14, see shop-filters.ts) */
  const [sort, setSort] = useState<SortKey>("popular");
  const concern = !spotlight && !filters.organ ? filters.concern || (q.trim() ? concernForQuery(q) : "") : "";
  const sorted = useMemo(() => {
    if (spotlight && sort === "popular") return filtered;
    return orderResults(byPopularity(filtered), sort, country, concern);
  }, [spotlight, filtered, sort, country, concern]);
  const refinementCount = shopFilterCount({ ...filters, kind: "all" });
  const browsing = !spotlight && !q.trim() && refinementCount === 0;
  /* a search, a filter or a suggestion splits the results into Blood Tests and Genomic Tests (genes + blood),
     each shown only when it has a match (2026-10-29, same as the search dialog), genomic first (user, 2026-10-30);
     browsing keeps one grid */
  const blood = useMemo(() => browsing ? sorted : sorted.filter((t) => !isGeneticBlood(t)), [browsing, sorted]);
  const genomic = useMemo(() => browsing ? [] : sorted.filter(isGeneticBlood), [browsing, sorted]);
  const grouped = Boolean(concern) && sort === "popular";
  const focusedCount = grouped ? blood.filter((t) => focusOf(t, concern) === 0).length : 0;
  const syncUrl = (next: ShopFilters, query: string) => window.history.replaceState(window.history.state, "", shopResultsHref(query, next));
  const reset = () => {
    const next = { ...emptyShopFilters(), kind: filters.kind };
    setSpotlight(null);
    setFilters(next);
    setQ("");
    setSort("popular");
    syncUrl(next, "");
  };
  const selectKind = (kind: ShopFilters["kind"]) => {
    const next = { ...filters, kind };
    setFilters(next);
    syncUrl(next, q);
  };
  const openSearch = () => {
    syncUrl(filters, q);
    window.dispatchEvent(new CustomEvent("open-global-search", { detail: q }));
  };
  const pickMapping = (mapping: SearchMapping) => {
    const slugs = regionalTests.filter((t) => mapping.slugs.includes(t.slug) || mapping.synonyms.some((term) => searchScore(t, term) > 0)).map((t) => t.slug);
    const next = emptyShopFilters();
    setFilters(next);
    setQ("");
    setSpotlight(slugs);
    setAssistantOpen(false);
    syncUrl(next, "");
    requestAnimationFrame(() => document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" }));
  };
  /* one catalog card; a genomic test (genes + blood) gets the green treatment everywhere on the page */
  const renderCard = (t: ShopTest, i: number) => {
    const { price, was } = getPrice(t, country);
    const count = markerCount(t);
    const cartId = exploreCartId(t);
    const gene = isGeneticBlood(t);
    return (
      <Reveal delay={(i % 3) * 55} className="h-full">
        <article className={`group relative isolate flex h-full flex-col overflow-hidden rounded-[24px] px-6 pb-6 pt-5 transition-[background-color,transform,box-shadow] duration-200 ease-[cubic-bezier(.22,.7,.3,1)] hover:-translate-y-[3px] max-[600px]:px-5 max-[600px]:pb-5 max-[600px]:pt-[18px] ${gene
          ? "bg-[linear-gradient(135deg,#F6FBF7_0%,#E9F5EC_100%)]"
          : "bg-[#F3F6F3] hover:bg-[#EEF3EF] hover:shadow-[0_28px_56px_-30px_rgba(10,23,18,.28)]"}`}>
          {/* a genomic test: soft green card, DNA mark and label, no stroke or shadow; the hover deepens the green */}
          {gene && <span aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(135deg,#EEF8F0_0%,#DDF0E2_100%)] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />}
          {gene && (
            <div className="mb-3 flex items-center gap-2.5">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/75 text-accentink transition-transform duration-300 group-hover:scale-[1.06]">
                <DnaIcon className="h-[18px] w-[18px]" />
              </span>
              <span className="font-mono text-[11px] font-medium uppercase tracking-[.12em] text-accentink">Genomic Test</span>
            </div>
          )}
          {/* fixed two-line header (title [+ featured chip] + optional clinical), top-aligned:
              content starts high and every card's description begins at the same baseline, so
              badges, price and CTA align across every row. The chip is a flex sibling of the
              title, so it never overlaps the title at any width. Reserve applies from the 2-up
              breakpoint only; single-column mobile stays natural and tight. */}
          <div className="min-h-[72px] max-[600px]:min-h-0">
            <div className="flex items-start gap-2">
              <h3 className="min-w-0 flex-1 t-title">
                {/* stretched link: the whole card navigates to the test page, while the
                    Add / Remove control sits above it (relative z-[1]) */}
                <a href={t.href} onClick={t.packageSlug ? (e) => {
                  const selected = USA_TEST_PACKAGES.find((p) => p.slug === t.packageSlug);
                  if (selected) { e.preventDefault(); setPkg(selected); setPackageOpen(true); }
                } : undefined} className="transition-colors after:absolute after:inset-0 after:content-[''] group-hover:text-accentink">
                  {t.consumerName ?? t.name}
                </a>
              </h3>
            </div>
          </div>
          <div className="mt-auto flex min-h-11 flex-wrap items-center gap-2 pt-3">
            {t.packageSlug && <span className="text-[14px] text-ink-2"><span className="tabular-nums">{t.geneCount}</span> Genes <span aria-hidden="true" className="px-1.5 text-muted">·</span> <span className="tabular-nums">{t.bloodTestCount}</span> Blood tests</span>}
            {count > 0 && <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-white px-2.5 py-1.5 t-chip">
              {count} {count === 1 ? "marker" : "markers"}
            </span>}
            {t.reportsIn && <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1.5 t-chip">
              <ClockIcon /> Reports in {t.reportsIn}
            </span>}
          </div>
          {/* member price: the app handoff's gold strip (2026-10-14) */}
          <MemberPriceStrip price={memberPriceIN(t)} className="mt-3" />
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-baseline gap-2.5 whitespace-nowrap">
              <span className="t-price text-[28px]">{price}</span>
            {was && <span className="t-price-was">MRP {was}</span>}
            </div>
            {inCart.has(cartId) ? (
              <button
                type="button"
                onClick={() => remove(cartId)}
                aria-label={`Remove ${t.name} from cart`}
                className="relative z-[1] grid h-11 w-11 shrink-0 place-items-center rounded-full border border-[#f0cdc8] bg-[#fcecea] text-[#b8453b] shadow-[0_8px_20px_-14px_rgba(10,23,18,.35)] transition-colors hover:border-[#e7bab3] hover:bg-[#f9dedb]"
              >
                <Close className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => add(cartId, 1, { quiet: true })}
                aria-label={`Add ${t.name} to cart`}
                className="relative z-[1] grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-ink shadow-[0_8px_20px_-14px_rgba(10,23,18,.35)] transition-colors group-hover:bg-brand group-hover:text-white active:translate-y-px"
              >
                <Plus className="h-5 w-5" />
              </button>
            )}
          </div>
        </article>
      </Reveal>
    );
  };
  const sectionHead = (label: string, n: number, first: boolean) => (
    <h2 className={`mb-4 font-mono text-[12px] font-medium uppercase tracking-[.14em] text-muted-2 ${first ? "" : "mt-12 max-[600px]:mt-10"}`}>
      {label} · {n}
    </h2>
  );

  return (
    <>
      {/* banner — the sliced photo card: headline, drifting test strip, then the search bar + concern chips docked inside */}
      <ExploreBanner headline={`${regionalTests.length} tests.`} accent="One place to find yours." tests={stripTests}>
        <button type="button" onClick={openSearch} aria-label="Search tests and filters" aria-haspopup="dialog" className="flex min-h-16 w-full items-center gap-4 rounded-2xl border border-[#d4ddd6] bg-white/80 px-6 text-left shadow-[0_12px_32px_-24px_rgba(10,23,18,.25)] backdrop-blur-md transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand max-[600px]:min-h-14 max-[600px]:gap-3 max-[600px]:px-4">
          <Search className="h-5 w-5 shrink-0 text-muted" />
          <span className={`min-w-0 flex-1 truncate text-[16px] ${q ? "text-ink" : "text-muted"}`}>{q || "Search tests, markers or symptoms..."}</span>
          <ArrowRight className="h-5 w-5 shrink-0 text-accentink" />
        </button>
        {filters.chip && <p className="mt-3 text-center t-secondary">{INDIA_CHIPS.find((c) => c.name === filters.chip)?.tagline}</p>}
      </ExploreBanner>

      {/* quick access strip — sits between the banner and the search bar */}
      <section className="pt-5 max-[600px]:pt-4">
        <Wrap>
          <div className="grid grid-cols-4 gap-3 max-[1100px]:grid-cols-2 max-[600px]:gap-2.5">
            {QUICK_ACTIONS.map((a, i) => (
              <Reveal key={a.title} delay={i * 60} className="h-full">
                <a
                  href={a.href}
                  {...(a.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="group flex h-full items-center gap-4 rounded-[20px] border border-hair-strong bg-white p-5 shadow-[0_16px_40px_-32px_rgba(10,23,18,.35)] transition-[transform,border-color,box-shadow] duration-500 ease-[cubic-bezier(.22,1,.36,1)] hover:-translate-y-1 hover:border-emerald/35 hover:shadow-[0_24px_50px_-28px_rgba(16,45,36,.42)] max-[600px]:flex-col max-[600px]:items-start max-[600px]:gap-3 max-[600px]:rounded-[16px] max-[600px]:p-4"
                >
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-[13px] bg-brand/12 text-emerald transition-[background-color,color] duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:bg-brand group-hover:text-white max-[600px]:h-10 max-[600px]:w-10">
                    {a.icon}
                  </span>
                  <span className="min-w-0 flex-1 max-[600px]:flex-none">
                    <span className="block truncate t-label font-semibold max-[600px]:whitespace-normal max-[600px]:leading-snug">{a.title}</span>
                    <span className="mt-0.5 block truncate t-caption font-normal max-[600px]:hidden">{a.sub}</span>
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-muted transition-[transform,color] duration-300 group-hover:translate-x-0.5 group-hover:text-emerald max-[900px]:hidden" />
                </a>
              </Reveal>
            ))}
          </div>
        </Wrap>
      </section>

      <section id="catalog" className="scroll-mt-24 pb-[118px] max-[900px]:pb-[84px] max-[600px]:pb-16">
        <Wrap className="mt-8 max-[600px]:mt-6">
          <div>
            {/* results column */}
            <div className="min-w-0">
              {/* result chips: a smart-search spotlight or a free-text query */}
              {(spotlight || q || refinementCount > 0) && (
                <div className="mb-6">
                  <span className="inline-flex max-w-full items-center gap-2.5 [overflow-wrap:anywhere] rounded-full border border-hair-strong bg-white py-2 pl-4 pr-2 t-label font-semibold shadow-[0_10px_30px_-18px_rgba(10,23,18,.35)]">
                    {spotlight ? "Suggested for you" : q ? <>Results for &ldquo;{q}&rdquo;</> : filters.concern ? concernLabel(filters.concern) : filters.organ ? filters.organ : filters.chip || `${refinementCount} filters applied`}
                    <button type="button" onClick={reset} aria-label="Clear" className="grid h-6 w-6 place-items-center rounded-full text-muted transition-colors hover:bg-[#ecf7ee]">
                      <Close className="h-3.5 w-3.5" />
                    </button>
                  </span>
                </div>
              )}
              {/* the concern and organ rows live in the search dialog only (user, 2026-10-14: "remove these in
                  explore test page"); a concern picked there shows here as the result chip and the grouping */}
              <div className="mb-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-4 border-b border-hair-strong pb-5">
                <div role="tablist" aria-label="Test type" className="inline-flex max-w-full justify-between gap-1 rounded-full bg-[#F3F6F3] p-1.5 max-[600px]:grid max-[600px]:w-full max-[600px]:grid-cols-2 max-[600px]:rounded-[24px]">
                  {SHOP_TYPES.map(([kind, label]) => (
                    <button key={kind} id={`catalog-tab-${kind}`} type="button" role="tab" aria-selected={filters.kind === kind} aria-controls="catalog-results" tabIndex={filters.kind === kind ? 0 : -1}
                      onClick={() => selectKind(kind)}
                      onKeyDown={(e) => {
                        if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
                        e.preventDefault();
                        const kinds = SHOP_TYPES.map(([key]) => key);
                        const next = e.key === "Home" ? kinds[0] : e.key === "End" ? kinds[kinds.length - 1] : kinds[(kinds.indexOf(kind) + (e.key === "ArrowRight" ? 1 : kinds.length - 1)) % kinds.length];
                        selectKind(next);
                        document.getElementById(`catalog-tab-${next}`)?.focus();
                      }}
                      className={`flex min-h-11 items-center justify-center gap-2 rounded-full px-4 text-[14px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand max-[600px]:px-2.5 whitespace-nowrap max-[600px]:text-[13px] ${filters.kind === kind ? "bg-white text-accentink shadow-sm" : "text-muted hover:text-ink"}`}>
                      {label}<span className="text-[12px] font-normal tabular-nums max-[360px]:hidden">{matching.filter((t) => matchesShopKind(t, kind)).length}</span>
                    </button>
                  ))}
                </div>
                <label className="ml-auto flex items-center gap-3 t-caption">
                  <span>Sort by</span>
                  <span className="relative">
                    <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} aria-label="Sort results"
                      className="min-h-11 appearance-none rounded-full border border-hair-strong bg-white py-2 pl-4 pr-9 text-[13px] font-semibold text-ink outline-none transition-colors hover:bg-[#ecf7ee] focus:border-brand focus:ring-2 focus:ring-brand/15">
                      {SORTS.map(([key, title]) => <option key={key} value={key}>{title}</option>)}
                    </select>
                    <Chevron className="pointer-events-none absolute right-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
                  </span>
                </label>
              </div>
              <div id="catalog-results" role="tabpanel" aria-labelledby={`catalog-tab-${filters.kind}`} tabIndex={0}>
                <p aria-live="polite" className="sr-only">{sorted.length} {filters.kind === "all" ? "tests" : filters.kind === "panel" ? "packages" : filters.kind === "genetic" ? "genetic and blood packages" : "single tests"}</p>
              {sorted.length > 0 ? (
                <>
                {genomic.length > 0 && (
                  <>
                    {sectionHead("Genomic Tests", genomic.length, true)}
                    <div className="grid grid-cols-3 items-start gap-6 max-[1100px]:grid-cols-2 max-[600px]:grid-cols-1">
                      {genomic.map((t, i) => <Fragment key={t.slug}>{renderCard(t, i)}</Fragment>)}
                    </div>
                  </>
                )}
                {!browsing && blood.length > 0 && sectionHead("Blood Tests", blood.length, genomic.length === 0)}
                {blood.length > 0 && (
                <div className="grid grid-cols-3 items-start gap-6 max-[1100px]:grid-cols-2 max-[600px]:grid-cols-1">
                  {blood.map((t, i) => (
                      <Fragment key={t.slug}>
                        {grouped && focusedCount > 0 && i === focusedCount && (
                          <h3 className="col-span-full mt-4 t-label font-semibold text-muted">Packages that include it</h3>
                        )}
                        {renderCard(t, i)}
                        {/* promo banner — after the 6th card on the first page of the default browse view */}
                        {browsing && i === 5 && sorted.length > 6 && (
                          <div key="promo" className="relative col-span-full h-[260px] overflow-hidden rounded-[24px] max-[600px]:h-[300px]">
                            <img src="/character/mryoda-active-wellness.jpg" alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover object-center" />
                            {/* the scrim is left-heavy on wide screens; under 600px the copy spans the whole photo, so a flat darker veil keeps it legible */}
                            <div aria-hidden className="absolute inset-0 bg-[linear-gradient(90deg,rgba(9,18,13,.72)_0%,rgba(9,18,13,.35)_55%,rgba(9,18,13,.1)_100%)] max-[600px]:bg-[linear-gradient(90deg,rgba(9,18,13,.78)_0%,rgba(9,18,13,.62)_100%)]" />
                            <div className="relative flex h-full flex-col justify-center p-10 max-[600px]:p-6">
                              <h3 className="max-w-[480px] t-h3 text-white">
                                Guessing isn&rsquo;t a plan. Testing is.
                              </h3>
                              <p className="mt-3 max-w-[420px] t-secondary text-white/90">
                                See why members baseline every year and track what actually changes.
                              </p>
                              <a
                                href="/#why"
                                className="btn-secondary mt-6 w-max"
                              >
                                Learn more
                              </a>
                            </div>
                          </div>
                        )}
                      </Fragment>
                  ))}
                </div>
                )}
                {/* pager — prev / numbered pills / next, brand-green active page */}
                </>
              ) : (
                /* empty state */
                <div className="rounded-[22px] border border-hair-strong bg-white px-8 py-16 text-center">
                  <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-card-2 text-muted">
                    <Search className="h-5 w-5" />
                  </span>
                  <h3 className="mt-5 t-title">No tests match your filters</h3>
                  <p className="mx-auto mt-2 max-w-[420px] t-secondary">
                    Try a marker like &ldquo;iron&rdquo;, a symptom like &ldquo;fatigue&rdquo;, or another health concern.
                  </p>
                  <button type="button" onClick={reset} className="btn-secondary mt-7">
                    Clear all filters
                  </button>
                </div>
              )}
              </div>
            </div>
          </div>
        </Wrap>
      </section>


      {/* the Create Your Own Package section that sat here left on 2026-09-17 (user: "no need building panel
          option in india region") */}

      <HealthAssistant open={assistantOpen} onClose={() => setAssistantOpen(false)} onPick={pickMapping} />
      <PackageDrawer pkg={pkg} open={packageOpen} onClose={closePackage} inCart={Boolean(pkg && inCart.has(`package:${pkg.slug}`))} sellable={country === "India"} onToggle={(p) => {
        const id = `package:${p.slug}`;
        if (inCart.has(id)) remove(id);
        else { add(id, 1, { quiet: true }); closePackage(); }
      }} />
      <IncludedDrawer test={detail} onClose={() => setDetail(null)} />
      <div
        aria-hidden={!showCartBar}
        className={`pointer-events-none fixed inset-x-0 bottom-5 z-[55] flex justify-center px-4 transition-[opacity,transform,visibility] duration-300 ease-[cubic-bezier(.22,.7,.3,1)] max-[600px]:bottom-4 motion-reduce:transition-none ${
          showCartBar ? "visible translate-y-0 opacity-100" : "invisible translate-y-4 opacity-0"
        }`}
      >
        <div className="pointer-events-auto flex w-full max-w-[600px] items-center gap-3 rounded-[20px] border border-hair-strong bg-white/95 p-3 shadow-[0_16px_44px_-18px_rgba(10,23,18,.28)] backdrop-blur-xl">
          <span aria-hidden className="grid h-11 w-11 shrink-0 place-items-center rounded-[14px] bg-brand/10 text-accentink">
            <CartIcon className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1 leading-tight">
            <p className="truncate text-[13px] text-muted">{count} {count === 1 ? "item" : "items"} in cart</p>
            <p className="mt-0.5 truncate text-[18px] font-semibold tabular-nums text-ink">{fmt(subtotal(country), country)}</p>
          </div>
          <button
            type="button"
            disabled={!showCartBar}
            onClick={openDrawer}
            className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-brand px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[#2a9d40] disabled:pointer-events-none max-[380px]:px-3"
          >
            View Cart <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </>
  );
}

/* ---------- "What's included" drawer ----------
   Right-side glass drawer (same pattern and treatment as the site menu drawer):
   the selected test's name up top, the full inclusion list as ruled rows, and a
   sticky "View Full Test Page" CTA pinned to the bottom. */
function IncludedDrawer({ test, onClose }: { test: ShopTest | null; onClose: () => void }) {
  const open = !!test;
  // retain the last test through the slide-out so content doesn't vanish mid-animation
  const lastRef = useRef<ShopTest | null>(null);
  if (test) lastRef.current = test;
  const t = test ?? lastRef.current;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    // lock the page behind the drawer, restoring whatever another overlay set
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!t) return null;
  const name = t.consumerName ?? t.name;
  return (
    <div className={`fixed inset-0 z-[80] ${open ? "" : "pointer-events-none"}`} aria-hidden={!open} data-lenis-prevent>
      <button
        aria-label="Close"
        tabIndex={open ? 0 : -1}
        onClick={onClose}
        className={`absolute inset-0 bg-[#0a1712]/45 backdrop-blur-sm transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`What's included in ${name}`}
        className={`absolute right-0 top-0 flex h-full w-[480px] max-w-[94vw] flex-col overflow-hidden rounded-l-[28px] border-l border-white/60 bg-white/85 backdrop-blur-2xl backdrop-saturate-150 shadow-[inset_0_1px_0_rgba(255,255,255,.6),0_24px_80px_-20px_rgba(10,23,18,.5)] transition-transform duration-[380ms] ease-[cubic-bezier(.22,.7,.3,1)] ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* header — eyebrow + test name left, close button right */}
        <div className="flex items-start justify-between gap-3 px-7 pb-5 pt-6 max-[600px]:px-5">
          <div className="min-w-0">
            <p className="t-eyebrow">What&rsquo;s included</p>
            <h2 className="mt-2 t-h3">{name}</h2>
            {t.clinical && <p className="mt-1.5 t-secondary">{t.clinical}</p>}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center whitespace-nowrap rounded-full bg-card-2 px-3 py-1.5 t-chip">
                {t.markers.length} {t.markers.length === 1 ? "marker" : "markers"}
              </span>
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-card-2 px-3 py-1.5 t-chip">
                <ClockIcon /> Results in 24-48hrs
              </span>
            </div>
          </div>
          <button
            aria-label="Close"
            onClick={onClose}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-[#0a1712] transition-colors hover:bg-brand/10"
          >
            <Close className="h-5 w-5" />
          </button>
        </div>

        {/* the inclusion list — ruled rows, scrollable */}
        <div className="min-h-0 flex-1 overflow-y-auto px-7 pb-6 max-[600px]:px-5">
          {t.kind === "panel" ? (
            <ul className="border-t border-black/[.06]">
              {t.markers.map((m) => (
                <li key={m} className="flex items-start gap-3 border-b border-black/[.06] py-3 t-secondary">
                  <span aria-hidden className="mt-[2px] grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full bg-brand/12 text-accentink">
                    <Check className="h-3 w-3" />
                  </span>
                  {m}
                </li>
              ))}
            </ul>
          ) : (
            <p className="border-t border-black/[.06] pt-4 t-secondary">{t.markers[0]}</p>
          )}
        </div>

        {/* sticky base CTA */}
        <div className="border-t border-black/[.06] px-7 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-5 max-[600px]:px-5">
          <a
            href={t.href}
            className="btn-primary w-full"
          >
            View Full Test Page <ArrowRight className="h-4 w-4" />
          </a>
          <a href={doctorListingHref()} className="btn-secondary mt-3 w-full px-5 py-3.5 text-center text-sm">Discuss this test with a doctor</a>
        </div>
      </div>
    </div>
  );
}

/* ---------- What is a biomarker (visual cards, in the how-it-works style) ---------- */
const NumChip = ({ n }: { n: number }) => (
  <span className="absolute left-5 top-5 z-[2] grid h-9 w-9 place-items-center rounded-[10px] bg-[#10201a]/30 font-15 font-semibold text-white backdrop-blur-md">
    {n}
  </span>
);
export function BiomarkerBasics() {
  return (
    <Section tint line>
      <Wrap>
        <Reveal className="mb-14 text-center max-[600px]:mb-10">
          <h2 className="font-40">What is a biomarker, and why test it?</h2>
          <p className="mx-auto mt-4 max-w-[640px] font-18 text-muted tracking-[-.01em]">
            A biomarker is a measurable signal from your body: hemoglobin, cholesterol, TSH, vitamin D. Together they sketch
            how you&rsquo;re actually operating.
          </p>
        </Reveal>
        <div className="grid grid-cols-3 gap-7 max-[1100px]:gap-5 max-[900px]:grid-cols-1 max-[900px]:gap-y-12">
          {/* 1 — early signals: a marker drifting toward a threshold */}
          <Reveal>
            <div className="relative h-[380px] overflow-hidden rounded-2xl bg-[#D7E8DC] max-[600px]:h-[340px]">
              <NumChip n={1} />
              <div className="absolute -bottom-6 left-1/2 w-[min(280px,86%)] -translate-x-1/2 rounded-[18px] bg-white p-5 shadow-[0_30px_60px_-30px_rgba(10,23,18,.35)]">
                <div className="font-14 font-semibold">Ferritin · 5-year view</div>
                <svg viewBox="0 0 240 104" className="mt-3 w-full" aria-hidden>
                  <line x1="0" y1="80" x2="240" y2="80" stroke="#DD6E54" strokeWidth="1.5" strokeDasharray="3 6" opacity=".55" />
                  <polyline points="0,22 40,26 80,34 120,46 160,62 200,80 240,94" fill="none" stroke="#D7A24A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                  <circle cx="120" cy="46" r="4" fill="#D7A24A" />
                  <circle cx="210" cy="84" r="4" fill="#DD6E54" />
                </svg>
                <div className="mt-3 grid gap-1.5 font-12 leading-[1.4] text-muted">
                  <span className="inline-flex items-center gap-2"><span aria-hidden className="h-1.5 w-1.5 shrink-0 rounded-full bg-fine" />Testing flags the slide here</span>
                  <span className="inline-flex items-center gap-2"><span aria-hidden className="h-1.5 w-1.5 shrink-0 rounded-full bg-attention" />Symptoms only show up here</span>
                </div>
              </div>
            </div>
            <h3 className="mt-6 font-26 font-semibold tracking-[-.02em]">They&rsquo;re early signals</h3>
            <p className="mt-2.5 font-16 leading-[1.55] text-muted">Markers drift months or years before symptoms do. Testing catches the slide while it&rsquo;s still easy to turn around.</p>
          </Reveal>
          {/* 2 — baseline vs averages: personal range bar */}
          <Reveal delay={65}>
            <div className="relative h-[380px] overflow-hidden rounded-2xl bg-[#D5E6F2] max-[600px]:h-[340px]">
              <NumChip n={2} />
              <div className="absolute -bottom-6 left-1/2 w-[min(280px,86%)] -translate-x-1/2 rounded-[18px] bg-white p-5 shadow-[0_30px_60px_-30px_rgba(10,23,18,.35)]">
                <div className="font-14 font-semibold">Vitamin D · your range</div>
                <div className="mt-4">
                  <div className="font-12 text-muted">Population range</div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-card-2">
                    <span aria-hidden className="ml-[8%] block h-full w-[78%] rounded-full bg-[#dfe6df]" />
                  </div>
                </div>
                <div className="mt-3.5">
                  <div className="font-12 text-muted">Where you feel best</div>
                  <div className="relative mt-1.5 h-2 rounded-full bg-card-2">
                    <span aria-hidden className="absolute left-[44%] top-0 h-full w-[24%] rounded-full bg-optimal/70" />
                    <span aria-hidden className="absolute left-[53%] top-1/2 h-3.5 w-3.5 -translate-y-1/2 rounded-full border-2 border-white bg-emerald shadow-[0_2px_8px_rgba(10,23,18,.35)]" />
                  </div>
                </div>
                <p className="mt-4 font-12 leading-[1.5] text-muted">In range for everyone isn&rsquo;t the same as right for you.</p>
              </div>
            </div>
            <h3 className="mt-6 font-26 font-semibold tracking-[-.02em]">Your baseline beats averages</h3>
            <p className="mt-2.5 font-16 leading-[1.55] text-muted">Lab ranges describe a population, not you. Testing while you feel fine sets your baseline, so a later shift stands out early.</p>
          </Reveal>
          {/* 3 — act on it: a change, then a retest that confirms it */}
          <Reveal delay={130}>
            <div className="relative h-[380px] overflow-hidden rounded-2xl bg-[#EFE6D2] max-[600px]:h-[340px]">
              <NumChip n={3} />
              <div className="absolute -bottom-6 left-1/2 w-[min(280px,86%)] -translate-x-1/2 rounded-[18px] bg-white p-5 shadow-[0_30px_60px_-30px_rgba(10,23,18,.35)]">
                <div className="flex items-center justify-between gap-2">
                  <div className="font-14 font-semibold">Ferritin · retest</div>
                  <span className="rounded-full bg-brand/10 px-2 py-0.5 font-12 font-semibold text-accentink">+38%</span>
                </div>
                <svg viewBox="0 0 240 104" className="mt-3 w-full" aria-hidden>
                  <line x1="90" y1="6" x2="90" y2="98" stroke="#99A09B" strokeWidth="1.5" strokeDasharray="3 6" opacity=".6" />
                  <polyline points="0,80 45,82 90,78 135,62 180,44 240,30" fill="none" stroke="#35B34A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                  <circle cx="240" cy="30" r="4" fill="#35B34A" />
                </svg>
                <div className="mt-3 grid gap-1.5 font-12 leading-[1.4] text-muted">
                  <span>Week 0 · started iron, changed breakfast</span>
                  <span className="inline-flex items-center gap-2"><span aria-hidden className="h-1.5 w-1.5 shrink-0 rounded-full bg-optimal" />Week 8 · the retest confirms it worked</span>
                </div>
              </div>
            </div>
            <h3 className="mt-6 font-26 font-semibold tracking-[-.02em]">Numbers you can act on</h3>
            <p className="mt-2.5 font-16 leading-[1.55] text-muted">Sleep, diet, training and medication all move markers. A retest a few months later shows whether the change worked.</p>
          </Reveal>
        </div>
      </Wrap>
    </Section>
  );
}

/* ---------- Shop FAQ ---------- */
const SHOP_FAQS: readonly [string, string][] = [
  ["Do I need a doctor's referral?", "No. A licensed physician reviews and authorizes every order, so there's no separate appointment or paperwork before you book."],
  ["How do I give my sample?", "Book a home visit and a certified phlebotomist comes to you, or walk into any of 2,000+ partner labs. In India, imaging tests like X-rays and MRIs happen at accredited partner centres."],
  ["How fast do results arrive?", "Routine blood-test reports usually land in your account and on WhatsApp within about 6 hours. Imaging turnaround is shown on the test page."],
  ["Is the price on the page the final price?", "Yes. Collection, lab fees and the physician review are all included. Mr Yoda Club members get a further 10% off, capped at ₹1,000 per order."],
  ["How often should I retest?", "Most members baseline once a year and retest specific markers after a change in training, diet or medication. Your report suggests a sensible retest window for anything out of range."],
  ["Is my health data private?", "Your results are encrypted, visible only to you and the reviewing physician, and never sold or shared with employers or insurers."],
];
export function ShopFaq() {
  const [openFaq, setOpenFaq] = useState(-1);
  return (
    <Section id="faq" className="scroll-mt-24">
      <Wrap>
        <SectionHead eyebrow="FAQ" title="Common questions" />
        <Reveal>
          {SHOP_FAQS.map(([question, answer], i) => {
            const isOpen = openFaq === i;
            return (
              <div key={question} className="border-b border-hair-strong">
                <button
                  onClick={() => setOpenFaq(isOpen ? -1 : i)}
                  className="flex w-full items-center gap-5 px-1 py-[26px] text-left font-16 font-semibold tracking-[-.015em] text-ink"
                >
                  {question}
                  <Plus className={`ml-auto h-5 w-5 shrink-0 text-muted transition-transform duration-[250ms] ${isOpen ? "rotate-45" : ""}`} />
                </button>
                <div className={`grid transition-[grid-template-rows] duration-[320ms] ease-[cubic-bezier(.22,.7,.3,1)] ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                  <div className="overflow-hidden">
                    <div className="max-w-[720px] px-1 pb-7 pr-10 font-16 text-ink-2">{answer}</div>
                  </div>
                </div>
              </div>
            );
          })}
        </Reveal>
      </Wrap>
    </Section>
  );
}

/* ---------- Testimonials (dark band, auto-scrolling gradient cards) ---------- */
const REVIEWS: readonly { quote: string; name: string; grad: string }[] = [
  {
    quote: "Booked a full body package on Sunday night and a phlebotomist was at my door by 7 am. The report arrived in about 6 hours, explained in plain words.",
    name: "Rahul M.",
    grad: "bg-[radial-gradient(120%_140%_at_15%_95%,#57C46E_0%,#2f9552_50%,#157347_100%)]",
  },
  {
    quote: "Mr Yoda makes tracking so easy and simple. It's so nice to see all my markers and every report in one centralized place.",
    name: "Sonia H.",
    grad: "bg-[radial-gradient(130%_130%_at_50%_55%,#2e7a66_0%,#4FA877_65%,#6CBCA3_100%)]",
  },
  {
    quote: "All my family accounts connect and everything is accurate and up to date. I love being able to add my partner and work on our goals together.",
    name: "Alex C.",
    grad: "bg-[radial-gradient(130%_130%_at_50%_35%,#5b83b8_0%,#7fa3d3_60%,#a9c4e4_100%)]",
  },
  {
    quote: "I finally understand my thyroid numbers. The report shows my personal range, not just the lab's, and tells me what to do next.",
    name: "Priya S.",
    grad: "bg-[radial-gradient(120%_140%_at_80%_15%,#0D382B_0%,#155c40_55%,#35B34A_100%)]",
  },
  {
    quote: "The physician review is real. I got a call about my ferritin before I had even opened the report.",
    name: "Meghna R.",
    grad: "bg-[radial-gradient(130%_130%_at_20%_20%,#D7A24A_0%,#b3802f_55%,#7c5416_100%)]",
  },
  {
    quote: "Transparent pricing and no surprise fees at the lab. The retest reminder actually got me to go back and fix my vitamin D.",
    name: "Daniel K.",
    grad: "bg-[radial-gradient(120%_140%_at_70%_80%,#35B34A_0%,#1b6f4c_45%,#133024_100%)]",
  },
];
export function Testimonials() {
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [perView, setPerView] = useState(3);
  useEffect(() => {
    const on = () => setPerView(window.innerWidth <= 600 ? 1 : window.innerWidth <= 900 ? 2 : 3);
    on();
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);
  const max = REVIEWS.length - perView;
  useEffect(() => {
    // a wider viewport can shrink the range; keep the index in bounds
    setIdx((i) => Math.min(i, max));
  }, [max]);
  useEffect(() => {
    // auto-advance one card at a time, wrapping to the start; hovering pauses
    if (paused) return;
    const id = setInterval(() => setIdx((i) => (i >= max ? 0 : i + 1)), 3500);
    return () => clearInterval(id);
  }, [paused, max]);
  const step = (d: number) => setIdx((i) => (i + d < 0 ? max : i + d > max ? 0 : i + d));
  return (
    <section className="bg-[linear-gradient(180deg,#133024_0%,#0A1812_100%)] py-[118px] max-[900px]:py-[84px] max-[600px]:py-16">
      <Wrap>
        <Reveal className="mb-14 text-center max-[600px]:mb-10">
          <span className="block font-12 font-semibold uppercase tracking-[.14em] text-brand-bright">Reviews</span>
          <h2 className="mt-[18px] font-40 text-white">Read what people say</h2>
        </Reveal>
        <div
          className="overflow-hidden [--n:3] max-[900px]:[--n:2] max-[600px]:[--n:1]"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <div
            className="flex gap-7 transition-transform duration-[650ms] ease-[cubic-bezier(.22,.7,.3,1)]"
            style={{ transform: `translateX(calc(${idx} * (100% + 28px) / var(--n) * -1))` }}
          >
            {REVIEWS.map((r) => (
              <figure
                key={r.name}
                className={`flex h-[440px] w-[calc((100%_-_(var(--n)_-_1)*28px)/var(--n))] shrink-0 flex-col rounded-[24px] p-9 text-center max-[600px]:h-[400px] max-[600px]:p-7 ${r.grad}`}
              >
                <div aria-hidden className="pt-3 font-16 tracking-[.4em] text-white">
                  ★★★★★
                </div>
                <blockquote className="grid flex-1 place-items-center">
                  <p className="mx-auto max-w-[400px] font-18 leading-[1.55] tracking-[-.01em] text-white">{r.quote}</p>
                </blockquote>
                <figcaption className="pb-3 font-mono text-[12px] font-medium uppercase tracking-[.14em] text-white/85">{r.name}</figcaption>
              </figure>
            ))}
          </div>
        </div>
        <div className="mt-10 flex justify-center gap-3">
          <button
            type="button"
            onClick={() => step(-1)}
            aria-label="Previous reviews"
            className="grid h-11 w-11 place-items-center rounded-full border border-white/15 bg-white/10 text-white transition-colors hover:bg-white/20"
          >
            <Chevron className="h-4 w-4 rotate-90" />
          </button>
          <button
            type="button"
            onClick={() => step(1)}
            aria-label="Next reviews"
            className="grid h-11 w-11 place-items-center rounded-full border border-white/15 bg-white/10 text-white transition-colors hover:bg-white/20"
          >
            <Chevron className="h-4 w-4 -rotate-90" />
          </button>
        </div>
      </Wrap>
    </section>
  );
}

/* ---------- Trust statement (soft gradient, centered manifesto, mark, twin columns) ---------- */
export function TrustStatement() {
  return (
    <section className="relative overflow-hidden py-[150px] max-[900px]:py-[100px] max-[600px]:py-20">
      {/* soft blurred wash */}
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[#EDF3EC]">
        <div className="absolute -left-[10%] -top-[30%] h-[80%] w-[55%] rounded-full bg-[#D7E8DC] blur-[130px]" />
        <div className="absolute -right-[12%] top-[10%] h-[75%] w-[50%] rounded-full bg-[#EFE6D2]/80 blur-[140px]" />
        <div className="absolute -bottom-[35%] left-[25%] h-[70%] w-[55%] rounded-full bg-white/70 blur-[120px]" />
      </div>
      <Wrap className="relative">
        <Reveal>
          <h2 className="mx-auto max-w-[900px] text-center font-48 font-semibold leading-[1.14] tracking-[-.025em] text-ink max-[600px]:font-32">
            From a team of physicians and builders: Mr&nbsp;Yoda is testing that shares the work of understanding your health
          </h2>
        </Reveal>
        <Reveal delay={80} className="mt-16 flex justify-center max-[600px]:mt-10">
          <img src="/Logo.png" alt="Mr Yoda Health" className="h-16 w-16 max-[600px]:h-12 max-[600px]:w-12" />
        </Reveal>
        <Reveal delay={140}>
          <div className="mx-auto mt-16 grid max-w-[880px] grid-cols-2 gap-14 max-[900px]:gap-10 max-[600px]:mt-10 max-[600px]:grid-cols-1 max-[600px]:gap-7">
            <p className="font-16 leading-[1.65] text-ink-2">
              Behind every lab report is a person trying to make sense of it. Too often, you&rsquo;re handed a table of numbers
              and reference ranges, and left to work out what they mean on your own.
            </p>
            <p className="font-16 leading-[1.65] text-ink-2">
              Our mission is to make testing plain: personal ranges, clear language, and a licensed physician reviewing every
              result. We built what we wanted for our own families, and we hold it to that standard.
            </p>
          </div>
          <p className="mt-14 text-center font-16 leading-[1.6] text-muted max-[600px]:mt-10">
            Mr Yoda Health,
            <br />
            the founding team
          </p>
        </Reveal>
      </Wrap>
    </section>
  );
}
