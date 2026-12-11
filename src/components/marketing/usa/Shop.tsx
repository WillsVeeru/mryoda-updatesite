"use client";

import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import Reveal from "../Reveal";
import { ExploreBanner } from "../ExploreBanner";
import { useCart } from "../CartProvider";
import { ArrowRight, Check, Chevron, Close, Plus, Search } from "../ui";
import { MemberPriceStrip } from "../MemberPriceStrip";
import { Wrap, Section, SectionHead } from "../Shared";
import {
  CATS,
  CONDITIONS,
  ORGANS,
  REGION_BANDS,
  REGION_META,
  SEARCH_MAPPINGS,
  byPopularity,
  getPrice,
  inBand,
  matchMapping,
  memberPriceUS,
  testsFor,
  type SearchMapping,
  type ShopTest,
} from "@/lib/shop-data";
import { searchTests } from "@/lib/shop-filters";
import { useRegion } from "@/context/region.context";
import { AddToCartButton } from "../AddToCart";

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

/* ---------- Sidebar primitives: collapsible group, checkbox row, radio row ---------- */
function FilterGroup({ title, defaultOpen = false, children }: { title: string; defaultOpen?: boolean; children: React.ReactNode }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-hair-strong">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center justify-between py-4 text-left t-label font-semibold"
      >
        {title}
        <Chevron className={`h-4 w-4 text-muted transition-transform duration-[250ms] ${open ? "rotate-180" : ""}`} />
      </button>
      <div className={`grid transition-[grid-template-rows] duration-[300ms] ease-[cubic-bezier(.22,.7,.3,1)] ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
        <div className="overflow-hidden">
          <div className="grid gap-3 pb-5">{children}</div>
        </div>
      </div>
    </div>
  );
}
function CheckRow({ checked, onClick, label, count }: { checked: boolean; onClick: () => void; label: string; count?: number }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={checked} className="flex items-center gap-3 text-left">
      <span
        aria-hidden
        className={`grid h-[18px] w-[18px] shrink-0 place-items-center rounded-[5px] border transition-colors ${
          checked ? "border-ink bg-ink text-white" : "border-hair-strong bg-white"
        }`}
      >
        {checked && (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" className="h-3 w-3">
            <path d="m5 12 5 5 9-10" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </span>
      <span className={`t-secondary ${checked ? "font-semibold text-ink" : ""}`}>{label}</span>
      {count !== undefined && <span className="t-caption font-normal">({count})</span>}
    </button>
  );
}
function RadioRow({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={active} className="flex items-center gap-3 text-left">
      <span
        aria-hidden
        className={`h-[18px] w-[18px] shrink-0 rounded-full border bg-white transition-[border] ${
          active ? "border-[6px] border-ink" : "border-hair-strong"
        }`}
      />
      <span className={`t-secondary ${active ? "font-semibold text-ink" : ""}`}>{label}</span>
    </button>
  );
}

/* the 6 "core" categories spotlighted as quick-filter pills, mirroring the
   home page's category grid. Every other catalog category (radiology, men's/
   women's/sexual health, bone & joint, allergy, liver & kidney) still shows
   under "All" and via search - it's just not pinned to a pill. */
const CORE_PILLS: readonly { label: string; cat: string }[] = [
  { label: "Foundational", cat: CATS[0] },
  { label: "Hormones", cat: CATS[1] },
  { label: "Heart", cat: CATS[2] },
  { label: "Nutrients", cat: CATS[3] },
  { label: "Energy", cat: CATS[4] },
  { label: "Immunity", cat: CATS[5] },
];

/* ---------- Full-width smart search: auto-suggest maps symptoms, conditions
   and test names straight to panels, live-filtering the grid below. ---------- */
function ExploreSearch({
  q,
  onChange,
  regionalTests,
  country,
  onPick,
  glass = false,
}: {
  q: string;
  onChange: (v: string) => void;
  regionalTests: readonly ShopTest[];
  country: string;
  onPick: (mapping: SearchMapping) => void;
  glass?: boolean | "light"; // frosted style over the banner photo: true = dark glass, "light" = pale glass
}) {
  const [focus, setFocus] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!focus) return;
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setFocus(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setFocus(false);
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [focus]);

  const s = q.trim().toLowerCase();
  const mapping = useMemo(() => matchMapping(s), [s]);
  const tests = useMemo(() => {
    if (s.length < 2) return [];
    return searchTests(regionalTests, s).slice(0, 5);
  }, [regionalTests, s]);
  const open = focus && s.length >= 2 && (!!mapping || tests.length > 0);
  const nameOf = (slug: string) => {
    const t = regionalTests.find((x) => x.slug === slug);
    return t ? t.consumerName ?? t.name : undefined;
  };

  return (
    <div ref={ref} className="relative">
      <div
        className={`flex h-16 items-center gap-3 rounded-full border pl-6 pr-2 transition-[border-color,box-shadow,background-color] max-[600px]:h-14 max-[600px]:pl-5 ${
          glass === "light"
            ? "border-[#d4ddd6] bg-white/[.7] shadow-[0_16px_40px_-26px_rgba(10,23,18,.3)] backdrop-blur-md focus-within:border-brand focus-within:bg-white/90 focus-within:ring-4 focus-within:ring-brand/10"
            : glass
              ? "border-white/25 bg-white/12 shadow-[0_24px_60px_-30px_rgba(3,10,7,.65)] backdrop-blur-xl focus-within:border-white/60 focus-within:bg-white/[.16] focus-within:ring-4 focus-within:ring-white/15"
            : "border-hair-strong bg-white shadow-[0_16px_40px_-24px_rgba(10,23,18,.35)] focus-within:border-brand focus-within:ring-4 focus-within:ring-brand/10"
        }`}
      >
        <Search className={`h-5 w-5 shrink-0 ${glass === true ? "text-white/70" : "text-muted-2"}`} />
        <input
          type="search"
          value={q}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocus(true)}
          placeholder="Search symptoms, conditions or tests..."
          aria-label="Search symptoms, conditions or tests"
          className={`h-full min-w-0 flex-1 bg-transparent font-16 outline-none [&::-webkit-search-cancel-button]:hidden max-[600px]:text-ellipsis max-[600px]:placeholder:text-[13px] ${
            glass === true ? "text-white placeholder:text-white/60" : "text-ink placeholder:text-muted-2"
          }`}
        />
        {q && (
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label="Clear search"
            className={`grid h-9 w-9 shrink-0 place-items-center rounded-full transition-colors ${glass === true ? "text-white/80 hover:bg-white/15" : "text-muted hover:bg-[#ecf7ee]"}`}
          >
            <Close className="h-4 w-4" />
          </button>
        )}
      </div>
      {open && (
        <div className="absolute inset-x-0 top-[calc(100%+12px)] z-50 overflow-hidden rounded-[22px] border border-hair-strong bg-white text-left ring-1 ring-black/[.04] shadow-[0_40px_90px_-28px_rgba(10,23,18,.45)]">
          {mapping && (
            <div className="border-b border-hair px-2 pb-2 pt-2">
              <p className="px-3 pb-1 pt-2 t-eyebrow text-ink-3">Suggested for you</p>
              <button
                type="button"
                onClick={() => onPick(mapping)}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-[#ecf7ee]"
              >
                <span aria-hidden className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand/10 text-accentink">
                  <SparkleIcon className="h-3.5 w-3.5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate t-label">{mapping.label}</span>
                  <span className="block truncate t-caption font-normal">{mapping.slugs.map(nameOf).filter(Boolean).join(", ")}</span>
                </span>
                <ArrowRight className="h-4 w-4 shrink-0 text-muted-2" />
              </button>
            </div>
          )}
          {tests.length > 0 && (
            <div className="px-2 pb-2 pt-1">
              {!mapping && <p className="px-3 pb-1 pt-2 t-eyebrow text-ink-3">Tests &amp; panels</p>}
              {tests.map((t) => {
                const { price } = getPrice(t, country);
                return (
                  <div key={t.slug} className="group flex items-center rounded-xl transition-colors hover:bg-[#ecf7ee]">
                    <button
                      type="button"
                      onClick={() => {
                        onChange(t.name);
                        setFocus(false);
                      }}
                      className="flex min-w-0 flex-1 items-center gap-3 rounded-xl px-3 py-2.5 text-left"
                    >
                      <span aria-hidden className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-emerald text-white">
                        <Check className="h-3.5 w-3.5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate t-label">{t.consumerName ?? t.name}</span>
                        <span className="block truncate t-caption font-normal">{t.cat}</span>
                      </span>
                      <span className="shrink-0 t-label font-semibold tabular-nums">{price}</span>
                    </button>
                    <AddToCartButton slug={t.slug} name={t.consumerName ?? t.name} size={32} className="mr-2 ml-2" />
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ---------- Health assistant: "Not sure? Talk to our health assistant." ----------
   No live chat backend here - a quick-pick panel that routes a symptom straight
   into the same smart-search mapping ExploreSearch uses, so every pick resolves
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
const PAGE_SIZE = 12; // four rows of the 3-up grid per page
/* results ordering, driven by the header's sort control */
type SortKey = "popular" | "price-asc" | "price-desc" | "az";
const SORTS: readonly [SortKey, string][] = [
  ["popular", "Popularity"],
  ["price-asc", "Price: Low to High"],
  ["price-desc", "Price: High to Low"],
  ["az", "Name: A to Z"],
];
/* the numbered pager: every page up to 7; beyond that, ends + neighbors with ellipses */
function pageList(cur: number, total: number): (number | "…")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const keep = [...new Set([1, 2, cur - 1, cur, cur + 1, total - 1, total].filter((p) => p >= 1 && p <= total))].sort((a, b) => a - b);
  const out: (number | "…")[] = [];
  keep.forEach((p, i) => {
    if (i && p - keep[i - 1] > 1) out.push("…");
    out.push(p);
  });
  return out;
}
export function ShopTests() {
  const { add, remove, items } = useCart();
  const inCart = useMemo(() => new Set(items.map((l) => l.id)), [items]);
  const { country } = useRegion();
  const bands = REGION_BANDS[country] ?? REGION_BANDS.USA;
  const region = REGION_META[country] ?? REGION_META.USA;
  const [cats, setCats] = useState<string[]>([]); // empty = all; pills set this to [] or [one cat]
  const [band, setBand] = useState<string>("all");
  const [panels, setPanels] = useState(true);
  const [singles, setSingles] = useState(true);
  const [gender, setGender] = useState<"all" | "male" | "female">("all");
  const [organs, setOrgans] = useState<string[]>([]);
  const [conditions, setConditions] = useState<string[]>([]);
  const [q, setQ] = useState("");
  const [spotlight, setSpotlight] = useState<readonly string[] | null>(null); // a smart-search pick: show exactly these slugs, in order
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const toggle = (list: string[], set: (v: string[]) => void, v: string) =>
    set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  const [detail, setDetail] = useState<ShopTest | null>(null); // "what's included" drawer: the test being inspected
  /* the browsable catalog and category list for the selected country
     (radiology & imaging currently runs in India only) */
  const regionalTests = useMemo(() => testsFor(country), [country]);
  const stripTests = useMemo(() => byPopularity(regionalTests).slice(0, 10), [regionalTests]); // banner strip
  const regionalCats = useMemo(() => CATS.filter((c) => regionalTests.some((t) => t.cat === c)), [regionalTests]);
  useEffect(() => {
    // drop selections that no longer exist after a country switch
    setCats((cs) => cs.filter((c) => regionalCats.includes(c)));
    setOrgans((os) => os.filter((o) => regionalTests.some((t) => t.organs.includes(o))));
    setConditions((cs) => cs.filter((c) => regionalTests.some((t) => t.conditions.includes(c))));
  }, [regionalCats, regionalTests]);
  useEffect(() => {
    // arriving from global search: /shop-tests?q=term seeds the search box
    const seeded = new URLSearchParams(window.location.search).get("q");
    if (!seeded) return;
    setQ(seeded);
    const t = setTimeout(() => document.getElementById("catalog")?.scrollIntoView(), 80);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    // the navbar's expanding search bar filters this catalog live via a window event
    const on = (e: Event) => {
      setSpotlight(null);
      setQ(((e as CustomEvent<string>).detail ?? "").toString());
    };
    window.addEventListener("shop-search", on);
    return () => window.removeEventListener("shop-search", on);
  }, []);
  useEffect(() => {
    // the sitewide "Talk to me" FAB opens this page's health assistant
    const on = () => setAssistantOpen(true);
    window.addEventListener("open-health-assistant", on);
    return () => window.removeEventListener("open-health-assistant", on);
  }, []);
  useEffect(() => {
    // arriving from a home category tile: /shop-tests?cat=name pre-filters that category
    const seeded = new URLSearchParams(window.location.search).get("cat");
    if (!seeded) return;
    const match = CATS.find((c) => c.toLowerCase() === seeded.toLowerCase());
    if (!match) return;
    setCats([match]);
    const t = setTimeout(() => document.getElementById("catalog")?.scrollIntoView(), 80);
    return () => clearTimeout(t);
  }, []);
  const filtered = useMemo(() => {
    if (spotlight) return spotlight.map((slug) => regionalTests.find((t) => t.slug === slug)).filter((t): t is ShopTest => !!t);
    const s = q.trim().toLowerCase();
    const hits = s ? new Set(searchTests(regionalTests, s)) : null;
    return regionalTests.filter(
      (t) =>
        (cats.length === 0 || cats.includes(t.cat)) &&
        inBand(t, band, country) &&
        ((panels && t.kind === "panel") || (singles && t.kind === "single")) &&
        (gender === "all" || !t.gender || t.gender === gender) &&
        (organs.length === 0 || t.organs.some((o) => organs.includes(o))) &&
        (conditions.length === 0 || t.conditions.some((c) => conditions.includes(c))) &&
        (!hits || hits.has(t)) // same matcher as the global search panel
    );
  }, [spotlight, regionalTests, cats, band, panels, singles, gender, organs, conditions, q, country]);
  /* a spotlight pick keeps its own curated order; otherwise the sort control decides:
     popularity (default), price either way, or name. Prices sort on the numeric value
     of the region's price string. */
  const [sort, setSort] = useState<SortKey>("popular");
  const sorted = useMemo(() => {
    if (spotlight) return filtered;
    const base = byPopularity(filtered);
    if (sort === "popular") return base;
    const num = (t: ShopTest) => parseFloat(getPrice(t, country).price.replace(/[^0-9.]/g, "")) || 0;
    const name = (t: ShopTest) => t.consumerName ?? t.name;
    return [...base].sort((a, b) =>
      sort === "price-asc" ? num(a) - num(b) : sort === "price-desc" ? num(b) - num(a) : name(a).localeCompare(name(b))
    );
  }, [spotlight, filtered, sort, country]);
  /* pagination: 12 cards per page (four rows of three). Any change to the result set
     (filters, search, country, spotlight) snaps back to page 1 via the effect below. */
  const [page, setPage] = useState(1);
  useEffect(() => setPage(1), [sorted]);
  const pageCount = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const current = Math.min(page, pageCount); // guards a stale page while filters shrink the set
  const paged = useMemo(() => sorted.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE), [sorted, current]);
  const resultsRef = useRef<HTMLDivElement>(null);
  const gotoPage = (p: number) => {
    setPage(Math.min(Math.max(1, p), pageCount));
    // after the new page paints, return to the top of the results (under the sticky chrome)
    requestAnimationFrame(() => {
      const el = resultsRef.current;
      if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 130, behavior: "smooth" });
    });
  };
  const browsing =
    !spotlight && cats.length === 0 && q.trim() === "" && band === "all" && panels && singles && gender === "all" && organs.length === 0 && conditions.length === 0;
  const reset = () => {
    setSpotlight(null);
    setCats([]);
    setBand("all");
    setPanels(true);
    setSingles(true);
    setGender("all");
    setOrgans([]);
    setConditions([]);
    setQ("");
    setSort("popular");
  };
  const selectPill = (cat: string) => {
    setSpotlight(null);
    setCats(cat ? [cat] : []);
  };
  const onSearchChange = (v: string) => {
    setSpotlight(null);
    setQ(v);
  };
  const pickMapping = (mapping: SearchMapping) => {
    setQ("");
    setCats([]);
    setSpotlight(mapping.slugs);
    setAssistantOpen(false);
    const t = setTimeout(() => document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" }), 60);
    return () => clearTimeout(t);
  };
  /* organ / condition lists limited to what the regional catalog actually covers */
  const regionalOrgans = useMemo(() => ORGANS.filter((o) => regionalTests.some((t) => t.organs.includes(o))), [regionalTests]);
  const regionalConditions = useMemo(
    () => CONDITIONS.filter((c) => regionalTests.some((t) => t.conditions.includes(c))),
    [regionalTests]
  );
  /* the "More filters" badge counts refinements beyond category, since category
     is already visible via the pills */
  const moreFiltersCount =
    organs.length + conditions.length + (gender !== "all" ? 1 : 0) + (band !== "all" ? 1 : 0) + (!panels || !singles ? 1 : 0);
  useEffect(() => {
    if (!filtersOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setFiltersOpen(false);
    document.addEventListener("keydown", onKey);
    // restore whatever value another overlay may have set, not just ""
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = prev;
    };
  }, [filtersOpen]);
  const countOf = (c: string) => regionalTests.filter((t) => t.cat === c).length;
  const filterPanel = (
    <>
              <FilterGroup title="Test type" defaultOpen>
                <CheckRow checked={panels} onClick={() => setPanels(!panels)} label="Packages" count={regionalTests.filter((t) => t.kind === "panel").length} />
                <CheckRow checked={singles} onClick={() => setSingles(!singles)} label="Single markers" count={regionalTests.filter((t) => t.kind === "single").length} />
              </FilterGroup>
              <FilterGroup title="Category" defaultOpen>
                {regionalCats.map((c) => (
                  <CheckRow key={c} checked={cats.includes(c)} onClick={() => toggle(cats, setCats, c)} label={c} count={countOf(c)} />
                ))}
              </FilterGroup>
              <FilterGroup title="Gender">
                {(
                  [
                    ["all", "Everyone"],
                    ["male", "Men"],
                    ["female", "Women"],
                  ] as const
                ).map(([value, label]) => (
                  <RadioRow key={value} active={gender === value} onClick={() => setGender(value)} label={label} />
                ))}
              </FilterGroup>
              <FilterGroup title="By organ">
                {regionalOrgans.map((o) => (
                  <CheckRow
                    key={o}
                    checked={organs.includes(o)}
                    onClick={() => toggle(organs, setOrgans, o)}
                    label={o}
                    count={regionalTests.filter((t) => t.organs.includes(o)).length}
                  />
                ))}
              </FilterGroup>
              <FilterGroup title="By health condition">
                {regionalConditions.map((c) => (
                  <CheckRow
                    key={c}
                    checked={conditions.includes(c)}
                    onClick={() => toggle(conditions, setConditions, c)}
                    label={c}
                    count={regionalTests.filter((t) => t.conditions.includes(c)).length}
                  />
                ))}
              </FilterGroup>
              <FilterGroup title="Price">
                {bands.map(([value, label]) => (
                  <RadioRow key={value} active={band === value} onClick={() => setBand(value)} label={label} />
                ))}
              </FilterGroup>
    </>
  );
  return (
    <>
      {/* banner — the sliced photo card: headline, drifting test strip, then the search bar + category chips docked inside */}
      <ExploreBanner headline={`${region.tests} tests.`} accent="One place to find yours." tests={stripTests}>
        <ExploreSearch glass="light" q={q} onChange={onSearchChange} regionalTests={regionalTests} country={country} onPick={pickMapping} />
        <div className="mt-4 hidden justify-end max-[900px]:flex max-[600px]:mt-3">
          {/* opens the filter sheet only where the left sidebar is hidden (<=900px) */}
          <button
            type="button"
            onClick={() => setFiltersOpen(true)}
            className="hidden shrink-0 items-center gap-2 rounded-full border border-[#d4ddd6] bg-white/[.6] px-4 py-2.5 text-[14px] font-semibold text-ink backdrop-blur-md transition-colors hover:border-[#bccbc0] hover:bg-white/85 max-[900px]:inline-flex"
          >
            Filters
            {moreFiltersCount > 0 && (
              <span className="grid h-5 min-w-5 place-items-center rounded-full bg-brand px-1 text-[12px] font-semibold text-white">{moreFiltersCount}</span>
            )}
          </button>
        </div>
      </ExploreBanner>

      <section id="catalog" className="scroll-mt-24 pb-[118px] max-[900px]:pb-[84px] max-[600px]:pb-16">
        <Wrap className="mt-8 max-[600px]:mt-6">
          <div className="grid grid-cols-[264px_1fr] items-start gap-12 max-[1100px]:gap-8 max-[900px]:grid-cols-1">
            {/* left sidebar filters (desktop) — always visible beside the cards, never a modal.
                The <aside> itself is the sticky element so its containing block is the full-height
                grid row (giving it room to pin); a capped height + internal scroll keeps a long
                filter list fully reachable while it stays stuck to the top on scroll. */}
            <aside className="sticky top-24 self-start max-h-[calc(100svh-7rem)] overflow-y-auto pr-1 [-ms-overflow-style:none] [scrollbar-width:thin] max-[900px]:hidden">
              <div className="flex items-center justify-between border-b border-hair-strong pb-4">
                <h2 className="t-title-sm">Filters</h2>
                <button type="button" onClick={reset} className="t-secondary underline underline-offset-2 transition-colors hover:text-ink">
                  Clear all
                </button>
              </div>
              {filterPanel}
            </aside>

            {/* results column */}
            <div ref={resultsRef} className="min-w-0">
              {/* result chips: a smart-search spotlight or a free-text query */}
              {(spotlight || q) && (
                <div className="mb-6">
                  <span className="inline-flex items-center gap-2.5 rounded-full border border-hair-strong bg-white py-2 pl-4 pr-2 t-label font-semibold shadow-[0_10px_30px_-18px_rgba(10,23,18,.35)]">
                    {spotlight ? "Suggested for you" : <>Results for &ldquo;{q}&rdquo;</>}
                    <button type="button" onClick={reset} aria-label="Clear" className="grid h-6 w-6 place-items-center rounded-full text-muted transition-colors hover:bg-[#ecf7ee]">
                      <Close className="h-3.5 w-3.5" />
                    </button>
                  </span>
                </div>
              )}
              {/* results header — mirrors the sidebar's Filters row so both columns share a
                  ruled baseline, and gives the grid a count + sort context at a glance */}
              {sorted.length > 0 && (
                <div className="mb-6 flex items-center justify-between gap-3">
                  <h2 className="t-title-sm">
                    {sorted.length} {sorted.length === 1 ? "test" : "tests"}
                  </h2>
                  {/* sort control — hidden for a spotlight pick, which keeps its curated order */}
                  {!spotlight && (
                    <label className="flex items-center gap-2 t-caption">
                      <span className="max-[600px]:hidden">Sort by</span>
                      <span className="relative">
                        <select
                          value={sort}
                          onChange={(e) => setSort(e.target.value as SortKey)}
                          aria-label="Sort results"
                          className="appearance-none rounded-full border border-hair-strong bg-white py-2 pl-4 pr-9 text-[13px] font-semibold text-ink outline-none transition-colors hover:bg-[#ecf7ee] focus:border-brand focus:ring-2 focus:ring-brand/15"
                        >
                          {SORTS.map(([k, t]) => (
                            <option key={k} value={k}>
                              {t}
                            </option>
                          ))}
                        </select>
                        <Chevron className="pointer-events-none absolute right-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
                      </span>
                    </label>
                  )}
                </div>
              )}
              {sorted.length > 0 ? (
                <>
                <div className="grid grid-cols-3 items-start gap-6 max-[1100px]:grid-cols-2 max-[600px]:grid-cols-1">
                  {paged.map((t, i) => {
                    const { price, was } = getPrice(t, country);
                    return (
                      <Fragment key={t.slug}>
                        <Reveal delay={(i % 3) * 55} className="h-full">
                          <article className="group relative flex h-full flex-col rounded-[24px] bg-[#F3F6F3] px-6 pb-6 pt-5 transition-[background-color,transform,box-shadow] duration-200 ease-[cubic-bezier(.22,.7,.3,1)] hover:-translate-y-[3px] hover:bg-[#EEF3EF] hover:shadow-[0_28px_56px_-30px_rgba(10,23,18,.28)] max-[600px]:px-5 max-[600px]:pb-5 max-[600px]:pt-[18px]">
                            {/* fixed two-line header (title [+ featured chip] + optional clinical), top-aligned:
                                content starts high and every card's description begins at the same baseline, so
                                badges, price and CTA align across every row. The chip is a flex sibling of the
                                title, so it never overlaps the title at any width. Reserve applies from the 2-up
                                breakpoint only; single-column mobile stays natural and tight. */}
                            <div className="card-head-2">
                              <div className="flex items-start gap-2">
                                <h3 className="line-clamp-2 min-w-0 flex-1 t-title">
                                  {/* stretched link: the whole card navigates to the test page, while the
                                      Add / Remove control sits above it (relative z-[1]) */}
                                  <a href={t.href} className="transition-colors after:absolute after:inset-0 after:content-[''] group-hover:text-accentink">
                                    {t.consumerName ?? t.name}
                                  </a>
                                </h3>
                              </div>
                            </div>
                            <div className="mt-3 flex flex-wrap items-center gap-2">
                              <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-white px-2.5 py-1.5 t-chip">
                                {t.markers.length} {t.markers.length === 1 ? "marker" : "markers"}
                              </span>
                              <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-white px-2.5 py-1.5 t-chip">
                                <ClockIcon /> Results in 24-48hrs
                              </span>
                            </div>
                            {/* member price: the app handoff's gold strip (2026-10-14) */}
                            <MemberPriceStrip price={memberPriceUS(t)} className="mt-3" />
                            <div className="mt-3 flex items-center justify-between gap-3">
                              <div className="flex items-baseline gap-2.5 whitespace-nowrap">
                                <span className="t-price text-[28px]">{price}</span>
                              <span className="t-price-was">{was}</span>
                              </div>
                              {inCart.has(`shop:${t.slug}`) ? (
                                <button
                                  type="button"
                                  onClick={() => remove(`shop:${t.slug}`)}
                                  aria-label={`Remove ${t.name} from cart`}
                                  className="relative z-[1] grid h-11 w-11 shrink-0 place-items-center rounded-full border border-[#f0cdc8] bg-[#fcecea] text-[#b8453b] shadow-[0_8px_20px_-14px_rgba(10,23,18,.35)] transition-colors hover:border-[#e7bab3] hover:bg-[#f9dedb]"
                                >
                                  <Close className="h-4 w-4" />
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => add(`shop:${t.slug}`, 1, { quiet: true })}
                                  aria-label={`Add ${t.name} to cart`}
                                  className="relative z-[1] grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-ink shadow-[0_8px_20px_-14px_rgba(10,23,18,.35)] transition-colors group-hover:bg-brand group-hover:text-white active:translate-y-px"
                                >
                                  <Plus className="h-5 w-5" />
                                </button>
                              )}
                            </div>
                          </article>
                        </Reveal>
                        {/* promo banner — after the 6th card on the first page of the default browse view */}
                        {browsing && current === 1 && i === 5 && sorted.length > 6 && (
                          <div key="promo" className="relative col-span-full h-[260px] overflow-hidden rounded-[24px] max-[600px]:h-[300px]">
                            <img src="/hero.jpg" alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover object-[center_30%]" />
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
                    );
                  })}
                </div>
                {/* pager — prev / numbered pills / next, brand-green active page */}
                {pageCount > 1 && (
                  <nav aria-label="Results pages" className="mt-12 flex items-center justify-center gap-2 max-[600px]:mt-9">
                    <button
                      type="button"
                      onClick={() => gotoPage(current - 1)}
                      disabled={current === 1}
                      aria-label="Previous page"
                      className="grid h-10 w-10 place-items-center rounded-full border border-hair-strong bg-white text-ink transition-colors hover:bg-[#ecf7ee] disabled:pointer-events-none disabled:opacity-35"
                    >
                      <ArrowRight className="h-4 w-4 rotate-180" />
                    </button>
                    {pageList(current, pageCount).map((p, i) =>
                      p === "…" ? (
                        <span key={`gap-${i}`} aria-hidden className="px-1 text-[14px] text-ink-3">
                          …
                        </span>
                      ) : (
                        <button
                          key={p}
                          type="button"
                          onClick={() => gotoPage(p)}
                          aria-current={p === current ? "page" : undefined}
                          className={`h-10 min-w-10 rounded-full px-3 text-[14px] font-semibold tabular-nums transition-colors ${
                            p === current ? "border border-brand/40 bg-brand/15 text-accentink" : "border border-hair-strong bg-white text-ink hover:bg-[#ecf7ee]"
                          }`}
                        >
                          {p}
                        </button>
                      )
                    )}
                    <button
                      type="button"
                      onClick={() => gotoPage(current + 1)}
                      disabled={current === pageCount}
                      aria-label="Next page"
                      className="grid h-10 w-10 place-items-center rounded-full border border-hair-strong bg-white text-ink transition-colors hover:bg-[#ecf7ee] disabled:pointer-events-none disabled:opacity-35"
                    >
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </nav>
                )}
                </>
              ) : (
                /* empty state */
                <div className="rounded-[22px] border border-hair-strong bg-white px-8 py-16 text-center">
                  <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-card-2 text-muted">
                    <Search className="h-5 w-5" />
                  </span>
                  <h3 className="mt-5 t-title">No tests match your filters</h3>
                  <p className="mx-auto mt-2 max-w-[420px] t-secondary">
                    Try a marker like &ldquo;iron&rdquo;, a symptom like &ldquo;fatigue&rdquo;, or broaden the category and price filters.
                  </p>
                  <button type="button" onClick={reset} className="btn-secondary mt-7">
                    Clear all filters
                  </button>
                </div>
              )}
            </div>
          </div>
        </Wrap>
      </section>

      {/* filter sheet — only where the left sidebar is hidden (<=900px); no desktop modal */}
      {filtersOpen && (
        <div className="fixed inset-0 z-[95] min-[901px]:hidden" data-lenis-prevent>
          <button aria-label="Close filters" onClick={() => setFiltersOpen(false)} className="absolute inset-0 bg-[#0a1712]/45 backdrop-blur-sm" />
          <div className="absolute inset-x-0 bottom-0 top-16 flex flex-col overflow-hidden rounded-t-[24px] bg-white">
            <div className="flex items-center justify-between border-b border-hair-strong bg-white py-3 pl-5 pr-3">
              <span className="t-title-sm">Filters</span>
              <div className="flex items-center gap-1">
                <button type="button" onClick={reset} className="px-3 py-2 t-secondary underline underline-offset-2">
                  Clear all
                </button>
                <button type="button" onClick={() => setFiltersOpen(false)} aria-label="Close filters" className="grid h-10 w-10 place-items-center rounded-full text-ink hover:bg-[#ecf7ee]">
                  <Close className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-6">{filterPanel}</div>
            <div className="border-t border-hair-strong bg-white p-4">
              <button type="button" onClick={() => setFiltersOpen(false)} className="btn-primary w-full">
                Show {filtered.length} {filtered.length === 1 ? "test" : "tests"}
              </button>
            </div>
          </div>
        </div>
      )}
      <HealthAssistant open={assistantOpen} onClose={() => setAssistantOpen(false)} onPick={pickMapping} />
      <IncludedDrawer test={detail} onClose={() => setDetail(null)} />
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
  ["How fast do results arrive?", "Blood panels land in your account in about a day, in plain language with your personal ranges. Imaging reports are typically ready within 24 hours of your scan."],
  ["Is the price on the page the final price?", "Yes. Collection, lab fees and the physician review are all included, and prices are shown in your local currency. In the USA, tests are HSA and FSA eligible."],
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
    quote: "Booked a full body package on Sunday night and a phlebotomist was at my door by 7 am. Results were in my account the next day, explained in plain words.",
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
