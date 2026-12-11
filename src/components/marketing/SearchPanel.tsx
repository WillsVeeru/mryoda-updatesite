"use client";

import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { useRegion } from "@/context/region.context";
import { hiddenInRegion } from "@/lib/region-features";
import { AddToCartButton } from "./AddToCart";
import { TESTS, byPopularity, getPrice, searchScore, queryTokens, tokenHit, REGION_META, type ShopTest } from "@/lib/shop-data";
import { ArrowRight, Close, DnaIcon, Search } from "./ui";
import { SearchFilters } from "./SearchFilters";
import { concernForQuery, emptyShopFilters, focusOf, isGeneticBlood, matchesShopFilters, matchesShopKind, orderResults, readShopFilters, searchTests, shopFilterCount, shopResultsHref, type ShopFilters, type ShopSort } from "@/lib/shop-filters";
import { exploreTestsFor, exploreCartId } from "@/lib/india-genetic-tests";
import { beginNavigation } from "@/lib/route-loader-boot";
import { USA_PANEL, panelSlug } from "@/lib/usa-membership-panel";

/* USA (6 Nov 2026): no single tests are sold, so search finds the membership's 164 biomarkers by name,
   category or possible condition; a hit opens that test on /what-we-test (?biomarker=<n>) */
const USA_BIOMARKERS = USA_PANEL.categories.flatMap((c) => c.tests.map((t) => ({ n: t.sourceNumber, cat: c.name, name: t.name, conditions: ("possibleConditions" in t ? (t.possibleConditions as string[]) : []) })));
function searchBiomarkers(q: string) {
  const s = q.trim().toLowerCase();
  if (!s) return [];
  const score = (b: (typeof USA_BIOMARKERS)[number]) => {
    const n = b.name.toLowerCase(), cat = b.cat.toLowerCase();
    const wordStart = (text: string) => text.startsWith(s) || text.includes(` ${s}`) || text.includes(`(${s}`);
    if (n.startsWith(s)) return 0;
    if (wordStart(n)) return 1;
    if (wordStart(cat)) return 2;
    if (n.includes(s)) return 3;
    if (b.conditions.some((c) => c.toLowerCase().includes(s))) return 4;
    return 9;
  };
  return USA_BIOMARKERS.map((b) => ({ b, k: score(b) })).filter((x) => x.k < 9).sort((a, z) => a.k - z.k).map((x) => x.b);
}

/* Global search: a full-width drawer that slides down from the top of the page.
   Opened from the header search icon, Cmd/Ctrl+K or "/", and deep-linkable via
   /#search or /#search=term. Results are region-aware (catalog + prices) and use
   the same matcher as the shop page (searchScore in shop-data), so the
   "Search the full catalog" handoff always agrees with what the panel showed. */

const RECENT_KEY = "mryoda_recent_searches";
const MAX_RECENT = 6;
const MAX_TESTS = 8;
const MAX_PAGES = 5;

const TRENDING = ["Fatigue", "Vitamin D", "Thyroid", "Cholesterol", "Heart health", "Iron", "Full body checkup"];

const POPULAR_SLUGS = ["complete-blood-count", "complete-wellness", "thyroid-panel", "vitamin-d-b12", "energy-panel"];

/* Non-catalog destinations the search should also surface */
const PAGES: readonly { href: string; name: string; desc: string; keys: string }[] = [
  { href: "/shop-tests", name: "Explore Tests", desc: "Browse the full catalog", keys: "shop catalog browse all tests lab prices panels explore" },
  { href: "/dna-decoder", name: "DNA Decoder", desc: "Genetics and trait insights", keys: "dna genetics genes decoder traits reports" },
  { href: "/medmatch", name: "MedMatch", desc: "Match medications to your biology", keys: "medmatch medication medicine prescription match" },
  { href: "/yodaara", name: "Yodaara", desc: "Autism screening and support for kids", keys: "yodaara autism cars screening kids child development" },
  { href: "/myhealth", name: "My Health", desc: "Your results, trends and history", keys: "myhealth my health dashboard results reports trends account" },
  { href: "/membership", name: "Memberships & panels", desc: "Plans, panels and what each one includes", keys: "membership memberships member club join subscribe plans plan premium initial panel panels benefits discount family" },
  { href: "/how-it-works", name: "How it works", desc: "Book, draw, results, next steps", keys: "how it works process booking sample draw collection" },
  { href: "/pricing", name: "Pricing", desc: "Every test, every panel, every price", keys: "pricing price cost how much panels fees" },
  { href: "/about", name: "About Mr Yoda", desc: "The platform, the lab, the mission", keys: "about company lab testgo contact support mission" },
  { href: "/blog", name: "Blog", desc: "Plain-language guides to your biomarkers", keys: "blog articles guides stories learn cbc vitamin d thyroid hba1c dna decoder medmatch yodaara" },
  { href: "/centres", name: "Diagnostics Centres", desc: "Walk-in partner labs near you", keys: "centre center lab walk in hyderabad ameerpet address hours directions map" },
  { href: "/dna-tests", name: "All DNA Decoder panels", desc: "Every DNA Decoder panel, searchable", keys: "dna panels all catalog dermacare tricocare nutrigenomics cancer heart" },
  { href: "/medmatch-tests", name: "All MedMatch tests", desc: "Every pharmacogenomic test", keys: "medmatch pgx pharmacogenomics tests all catalog medicines" },
  { href: "/locations/hyderabad", name: "Blood tests in Hyderabad", desc: "Home sample collection, packages and our Ameerpet centre", keys: "hyderabad city location near me home collection ameerpet secunderabad banjara hills kukatpally hitec city centre" },
  { href: "/about#contact", name: "Contact", desc: "Support, press and partnerships", keys: "contact support email help press partnerships reach us" },
];

function rankTests(tests: readonly ShopTest[], q: string): ShopTest[] {
  return tests
    .map((t) => ({ t, score: searchScore(t, q) }))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score || Number(Boolean(b.t.featured)) - Number(Boolean(a.t.featured)))
    .map((r) => r.t);
}

function rankPages(pages: typeof PAGES, q: string) {
  const tokens = queryTokens(q);
  if (tokens.length === 0) return [];
  return pages.map((p) => {
    const hay = `${p.name} ${p.desc} ${p.keys}`.toLowerCase();
    const name = p.name.toLowerCase();
    let score = 0;
    for (const tok of tokens) {
      if (tokenHit(name, tok)) score += 3;
      else if (tokenHit(hay, tok)) score += 1;
      else return { p, score: 0 };
    }
    return { p, score };
  })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.p);
}

/* Highlight the first query token inside a result name */
function Hi({ text, q }: { text: string; q: string }) {
  const tok = queryTokens(q)[0] ?? "";
  const i = tok ? text.toLowerCase().indexOf(tok) : -1;
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <mark className="rounded-[3px] bg-brand/15 text-inherit">{text.slice(i, i + tok.length)}</mark>
      {text.slice(i + tok.length)}
    </>
  );
}

function ClockIcon({ className = "h-[15px] w-[15px]" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const MONO_LABEL = "font-mono text-[12px] font-medium uppercase tracking-[.14em] text-muted-2";
const CHIP =
  "inline-flex max-w-full items-center gap-2 rounded-full border border-hair-strong bg-white px-4 py-2 font-14 text-ink-2 transition-colors hover:border-brand/55 hover:bg-[#ecf7ee]";

const readRecent = (): string[] => {
  try {
    const saved = JSON.parse(window.localStorage.getItem(RECENT_KEY) ?? "[]");
    return Array.isArray(saved) ? saved.filter((r): r is string => typeof r === "string").slice(0, MAX_RECENT) : [];
  } catch {
    return [];
  }
};

export function SearchPanel({
  open,
  instant = false,
  seed,
  onClose,
}: {
  open: boolean;
  instant?: boolean; // skip the slide-in (deep-link landings render already open)
  seed?: string;
  onClose: () => void;
}) {
  const { country, setCountry } = useRegion();
  const [q, setQ] = useState("");
  const [filters, setFilters] = useState<ShopFilters>(emptyShopFilters);
  const [sort, setSort] = useState<ShopSort>("popular");
  const india = country === "India";
  const [recent, setRecent] = useState<string[]>([]);
  const [active, setActive] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const seedApplied = useRef(false);

  /* on open: remember the trigger for focus return, hydrate recents, focus the input */
  useEffect(() => {
    if (!open) return;
    returnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setRecent(readRecent());
    if (open && india) {
      const inShop = window.location.pathname.replace(/\/$/, "") === "/shop-tests";
      const params = new URLSearchParams(window.location.search);
      setFilters(inShop ? readShopFilters(params) : emptyShopFilters());
      setSort("popular");
      setQ(inShop ? params.get("q") ?? seed ?? "" : seed ?? "");
    } else if (open && seed !== undefined && !seedApplied.current) {
      seedApplied.current = true;
      setQ(seed);
    }
    const t = setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 20);
    return () => {
      clearTimeout(t);
      returnFocus.current?.focus({ preventScroll: true });
    };
  }, [open, seed, india]);


  /* Esc closes; page scroll locks while open (restoring whatever lock a lower
     overlay, e.g. the shop filter drawer, had already applied) */
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !e.isComposing) onClose();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = prev;
    };
  }, [open, onClose]);

  const region = REGION_META[country] ?? REGION_META.USA;
  const regional = useMemo(() => country === "USA" ? [] : exploreTestsFor(country), [country]);
  const pages = useMemo(() => PAGES.filter((p) => !hiddenInRegion(p.href, country)), [country]);
  const popular = useMemo(
    () => india ? regional.slice(0, 5) : POPULAR_SLUGS.map((s) => regional.find((t) => t.slug === s)).filter((t): t is ShopTest => Boolean(t)),
    [regional, india]
  );
  const s = q.trim();
  const refining = india && shopFilterCount(filters) > 0;
  const hasSearch = Boolean(s) || refining;
  /* India: the search and the concern / organ narrow the pool, the type tabs split it (their counts add
     up), and under a concern the tests made for it come first (2026-10-14, see shop-filters.ts) */
  const candidates = useMemo(() => india ? regional.filter((t) => matchesShopFilters(t, { ...filters, kind: "all" })) : regional, [regional, filters, india]);
  /* the whole catalog before anything is typed or picked, so the type tabs show real counts from the start;
     results only show once there is a search or a filter (hasSearch) */
  const pool = useMemo(() => s ? searchTests(candidates, s) : india || refining ? byPopularity(candidates) : [], [candidates, s, refining, india]);
  const concern = india && !filters.organ ? filters.concern || (s ? concernForQuery(s) : "") : "";
  const testHits = useMemo(
    () => india ? orderResults(pool.filter((t) => matchesShopKind(t, filters.kind)), sort, country, concern) : pool,
    [india, pool, filters.kind, sort, country, concern]
  );
  const pageHits = useMemo(() => s && !refining ? rankPages(pages, s).slice(0, MAX_PAGES) : [], [pages, s, refining]);
  /* matches that exist in the catalog but not in the visitor's region */
  const elsewhere = useMemo(
    () => (s ? rankTests(TESTS, s).filter((t) => t.regions && !t.regions.includes(country)) : []),
    [s, country]
  );
  /* blood tests and genomic tests (genes + blood) in sections of their own, each shown only when it has a
     match (2026-10-29); every matching genomic test shows, alongside the first blood tests (user, 2026-10-29:
     "if the test have in genomic tests those all should visible"). Genomic tests come first (user, 2026-10-30:
     "we are more focused on that"); the arrow keys run through the genomic cards, then the blood rows */
  const bloodHits = useMemo(() => testHits.filter((t) => !isGeneticBlood(t)), [testHits]);
  const genomicHits = useMemo(() => testHits.filter(isGeneticBlood), [testHits]);
  const bloodShown = bloodHits.slice(0, MAX_TESTS);
  const genomicShown = genomicHits;
  const shown = [...genomicShown, ...bloodShown];
  /* the tests made for the concern, then the packages that include it, while the list keeps its own order */
  const grouped = Boolean(concern) && sort === "popular";
  const focusedCount = grouped ? bloodShown.filter((t) => focusOf(t, concern) === 0).length : 0;
  const usaHits = useMemo(() => (india ? [] : searchBiomarkers(s)), [india, s]);
  const usaShown = usaHits.slice(0, 8);
  const catalogLinks = india
    ? testHits.length > shown.length ? [{ href: shopResultsHref(s, filters), label: `See all ${testHits.length} in Explore Tests` }] : []
    : [{ href: "/membership#plans", label: "See membership" }];
  const shopHref = catalogLinks[0]?.href ?? (india ? shopResultsHref(s, filters) : "/membership#plans");
  // Arrow navigation follows the rendered test rows, typed result links, then pages.
  const rows = hasSearch && (shown.length || pageHits.length)
    ? [...shown.map((t) => t.href), ...catalogLinks.map((link) => link.href), ...pageHits.map((p) => p.href)]
    : [];
  const pageIdx = (i: number) => shown.length + catalogLinks.length + i;

  useEffect(() => setActive(-1), [q, country, filters]);
  useEffect(() => {
    if (active >= 0) document.getElementById(`gs-row-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const remember = (term: string) => {
    const v = term.trim().slice(0, 80);
    if (!v) return;
    const next = [v, ...recent.filter((r) => r.toLowerCase() !== v.toLowerCase())].slice(0, MAX_RECENT);
    setRecent(next);
    try {
      window.localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    } catch {
      /* storage unavailable: recents just don't persist */
    }
  };
  const clearRecent = () => {
    setRecent([]);
    try {
      window.localStorage.removeItem(RECENT_KEY);
    } catch {
      /* ignore */
    }
  };
  const pick = () => {
    remember(s);
    onClose();
  };
  const go = (href: string) => {
    pick();
    beginNavigation();
    window.location.assign(href);
  };
  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing) return; // let the IME own Enter/arrows while composing
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, rows.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, -1));
    } else if (e.key === "Enter") {
      if (active >= 0 && rows[active]) go(rows[active]);
      else if (hasSearch) go(shopHref);
    }
  };
  /* keep Tab cycling inside the dialog while it is open */
  const trapTab = (e: React.KeyboardEvent) => {
    if (e.key !== "Tab" || !panelRef.current) return;
    const els = Array.from(panelRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), summary')).filter((el) => !el.closest('details:not([open])') || el.tagName === "SUMMARY").filter((el) => el.getClientRects().length > 0);
    if (els.length === 0) return;
    const first = els[0];
    const last = els[els.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const rowCls = (on: boolean) =>
    `flex w-full items-center gap-4 rounded-xl px-3 py-3 text-left transition-colors hover:bg-[#ecf7ee] ${on ? "bg-card-2" : ""}`;

  /* a gene + blood package opens Explore Tests' package drawer in place when the visitor is already
     there (elsewhere the link opens Explore Tests with that drawer up); every other test opens the
     site's test drawer, which catches the link */
  const openTest = (e: React.MouseEvent, t: ShopTest) => {
    if (t.packageSlug && window.location.pathname.replace(/\/$/, "") === "/shop-tests") {
      e.preventDefault();
      window.dispatchEvent(new CustomEvent("explore-open-package", { detail: t.packageSlug }));
    }
    pick();
  };

  /* a test row: the row itself opens the test, and the disc on the right puts it in the
     cart (or takes it out) without leaving the search */
  const testRow = (t: ShopTest, opts?: { id?: string; selected?: boolean; highlight?: boolean }) => {
    const { price, was } = getPrice(t, country);
    return (
      <div
        key={t.slug}
        role="presentation"
        className={`group flex items-center rounded-xl transition-colors hover:bg-[#ecf7ee] ${opts?.selected ? "bg-card-2" : ""}`}
      >
        <a
          id={opts?.id}
          role="option"
          aria-selected={Boolean(opts?.selected)}
          href={t.href}
          onClick={(e) => openTest(e, t)}
          className="flex min-w-0 flex-1 items-center gap-4 rounded-xl px-3 py-3 text-left"
        >
          <span className="min-w-0 flex-1">
            <span className="block truncate font-15 font-semibold text-ink">
              {opts?.highlight ? <Hi text={t.name} q={s} /> : t.name}
            </span>
            <span className="block truncate font-13 text-muted">
              {t.cat} · {india && isGeneticBlood(t) ? "Genetic + Blood" : t.packageSlug ? "Genetic + Blood" : t.kind === "panel" ? "Package" : "Single test"}
            </span>
          </span>
          <span className="shrink-0 text-right">
            <span className="block font-15 font-semibold tabular-nums text-ink">{price}</span>
            {opts?.highlight && was && <span className="block font-12 tabular-nums text-muted-2 line-through">{was}</span>}
          </span>
        </a>
        <AddToCartButton slug={t.slug} cartId={exploreCartId(t)} name={t.name} className="mr-3 ml-2" />
      </div>
    );
  };

  /* a genomic test: its own soft green card with the DNA mark, so it reads apart from the blood tests at a
     glance; no stroke or shadow, the hover deepens the green (2026-10-29) */
  const genomicCard = (t: ShopTest, i: number) => {
    const { price, was } = getPrice(t, country);
    const id = i;
    const on = active === id;
    return (
      <div
        key={t.slug}
        role="presentation"
        className="group relative isolate flex items-center overflow-hidden rounded-2xl bg-[linear-gradient(135deg,#F6FBF7_0%,#E9F5EC_100%)]"
      >
        <span
          aria-hidden
          className={`absolute inset-0 -z-10 bg-[linear-gradient(135deg,#EEF8F0_0%,#DDF0E2_100%)] transition-opacity duration-300 group-hover:opacity-100 ${on ? "opacity-100" : "opacity-0"}`}
        />
        <a
          id={`gs-row-${id}`}
          role="option"
          aria-selected={on}
          href={t.href}
          onClick={(e) => openTest(e, t)}
          className="flex min-w-0 flex-1 items-center gap-3.5 rounded-2xl py-4 pl-4 pr-2 text-left"
        >
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/75 text-accentink transition-transform duration-300 group-hover:scale-[1.06]">
            <DnaIcon className="h-[22px] w-[22px]" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-mono text-[11px] font-medium uppercase tracking-[.12em] text-accentink">Genomic Test</span>
            <span className="mt-0.5 block font-15 font-semibold text-ink [overflow-wrap:anywhere] line-clamp-2">
              <Hi text={t.name} q={s} />
            </span>
            <span className="block font-13 text-ink-3">
              {t.cat} · {t.geneCount ? `${t.geneCount} genes + blood` : "Genes + blood"}
            </span>
          </span>
          <span className="shrink-0 text-right">
            <span className="block font-15 font-semibold tabular-nums text-ink">{price}</span>
            {was && <span className="block font-12 tabular-nums text-ink-3 line-through">{was}</span>}
          </span>
        </a>
        <AddToCartButton slug={t.slug} cartId={exploreCartId(t)} name={t.name} className="mr-4 ml-1" />
      </div>
    );
  };

  const elsewhereNote = (hasLocal: boolean) =>
    elsewhere.length > 0 && (
      <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl bg-[#EFF5F0] px-4 py-3 font-13 leading-relaxed text-ink-2">
        <span>
          {elsewhere.length === 1 ? (
            <>
              <b className="font-semibold text-ink">{elsewhere[0].name}</b> is available in India.
            </>
          ) : (
            <>
              <b className="font-semibold text-ink">{elsewhere.length}</b> {hasLocal ? "more matches are" : "matches are"} available in
              India, including {elsewhere[0].name}.
            </>
          )}
        </span>
        <button
          type="button"
          onClick={() => setCountry("India")}
          className="-m-2 p-2 font-semibold text-accentink underline-offset-2 hover:underline"
        >
          Switch region
        </button>
      </div>
    );

  const discovery = (
              <div className="grid gap-9 max-[600px]:gap-7">
                {(india || recent.length > 0) && (
                  <div>
                    <div className="flex items-baseline justify-between">
                      <p className={MONO_LABEL}>Recent searches</p>
                      <button
                        type="button"
                        onClick={clearRecent}
                        className="-m-2 p-2 font-13 font-semibold text-muted transition-colors hover:text-ink"
                      >
                        Clear
                      </button>
                    </div>
                    {recent.length === 0 && <p className="mt-3 text-[14px] text-muted">Your recent searches will appear here.</p>}
                    <div className="mt-3.5 flex flex-wrap gap-2">
                      {recent.map((r) => (
                        <button key={r} type="button" onClick={() => setQ(r)} className={CHIP}>
                          <ClockIcon className="h-[15px] w-[15px] shrink-0 text-muted-2" />
                          <span className="min-w-0 truncate">{r}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                <div>
                  <p className={MONO_LABEL}>Trending</p>
                  <div className="mt-3.5 flex flex-wrap gap-2">
                    {TRENDING.map((t) => (
                      <button key={t} type="button" onClick={() => setQ(t)} className={CHIP}>
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 -rotate-45 text-accentink" />
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-[1.25fr_1fr] gap-x-14 gap-y-8 border-t border-hair pt-8 max-[900px]:grid-cols-1">
                  <div>
                    <p className={MONO_LABEL}>Popular tests</p>
                    <div className="mt-2.5 -mx-3">
                      {popular.map((t) => testRow(t))}
                    </div>
                  </div>
                  <div>
                    <p className={MONO_LABEL}>Explore</p>
                    <div className="mt-2.5 -mx-3">
                      {(india ? pages.slice(0, 6) : pages).map((p) => (
                        <a key={p.href} href={p.href} onClick={pick} className={rowCls(false)}>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate font-15 font-semibold text-ink">{p.name}</span>
                            <span className="block truncate font-13 text-muted">
                              {p.href === "/shop-tests" ? india ? `${regional.length} tests` : `${region.tests} tests across ${region.scope}` : p.desc}
                            </span>
                          </span>
                          <ArrowRight className="h-4 w-4 shrink-0 text-muted-2" />
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
  );

  const twoUp = india && !pageHits.length;
  const sortControl = india && (
    <label className="flex items-center gap-2 font-13 text-muted">
      Sort
      <select value={sort} onChange={(e) => setSort(e.target.value as ShopSort)} aria-label="Sort results"
        className="min-h-10 rounded-full border border-hair-strong bg-white px-3 font-13 font-semibold text-ink outline-none focus:border-brand">
        <option value="popular">Popular</option>
        <option value="price-asc">Price: low to high</option>
        <option value="price-desc">Price: high to low</option>
      </select>
    </label>
  );

  return (
    <div
      className={`fixed inset-0 z-[95] ${open ? "" : "pointer-events-none"}`}
      aria-hidden={!open}
      inert={!open}
      data-lenis-prevent
    >
      {/* backdrop */}
      <button
        type="button"
        aria-label="Close search"
        tabIndex={-1}
        onClick={onClose}
        className={`absolute inset-0 h-full w-full bg-[#0a1712]/45 backdrop-blur-sm transition-opacity duration-[400ms] ${
          open ? "opacity-100" : "opacity-0"
        }`}
      />
      {/* drawer */}
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Search"
        onKeyDown={trapTab}
        /* full screen on every width (user, 2026-10-14: "change it to full screen instead of like a pop up") */
        className={`absolute inset-0 flex h-[100dvh] flex-col overflow-hidden bg-white ease-[cubic-bezier(.22,.7,.3,1)] ${
          instant ? "" : "transition-[transform,visibility] duration-[480ms]"
        } ${open ? "visible translate-y-0" : "invisible -translate-y-[102%]"}`}
      >
        {/* input row */}
        <div className="border-b border-hair-strong">
          <div className="mx-auto flex w-full max-w-[var(--page-max)] items-center gap-4 px-[var(--gutter)] max-[600px]:gap-3">
            <Search className="h-6 w-6 shrink-0 text-muted max-[600px]:h-5 max-[600px]:w-5" />
            <input
              ref={inputRef}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder={india ? "Search tests, markers or symptoms..." : "Search biomarkers or conditions..."}
              aria-label="Search tests and pages"
              role="combobox"
              aria-expanded={rows.length > 0}
              aria-controls="gs-results"
              aria-activedescendant={active >= 0 ? `gs-row-${active}` : undefined}
              aria-autocomplete="list"
              className="h-[84px] min-w-0 flex-1 bg-transparent font-24 font-medium tracking-[-.01em] text-ink outline-none placeholder:text-muted-2 max-[600px]:h-16 max-[600px]:font-18"
            />
            {q && (
              <button
                type="button"
                onClick={() => {
                  setQ("");
                  inputRef.current?.focus({ preventScroll: true });
                }}
                aria-label="Clear search"
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-[#ecf7ee]"
              >
                <Close className="h-[18px] w-[18px]" />
              </button>
            )}
            <kbd className="shrink-0 rounded-lg border border-hair-strong px-2.5 py-1.5 font-mono text-[11px] font-medium uppercase tracking-[.08em] text-muted-2 max-[900px]:hidden">
              esc
            </kbd>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close search"
              className="grid h-10 w-10 shrink-0 place-items-center rounded-[9px] text-ink transition-colors hover:bg-[#ecf7ee]"
            >
              <Close />
            </button>
          </div>
        </div>

        {/* results count for screen readers */}
        <p aria-live="polite" className="sr-only">
          {hasSearch ? `${testHits.length} tests and ${pageHits.length} pages${s ? ` match ${s}` : " match your filters"}` : ""}
        </p>

        {/* body */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <div className="mx-auto w-full max-w-[var(--page-max)] px-[var(--gutter)] pb-12 pt-8 max-[600px]:pb-9 max-[600px]:pt-6">
            {india && <SearchFilters value={filters} onChange={setFilters} tests={regional} pool={pool} />}
            {!hasSearch ? (
              /* ---------- empty state: recents, trending, popular, explore ---------- */
              discovery
            ) : shown.length === 0 && pageHits.length === 0 && usaShown.length === 0 ? (
              /* ---------- no matches ---------- */
              <div className="py-6">
                <p className="font-20 font-semibold text-ink [overflow-wrap:anywhere]">{s ? <>No matches for &ldquo;{s}&rdquo;</> : "No tests match your filters"}</p>
                <p className="mt-1.5 font-14 text-muted">
                  Try a symptom, a marker or a test name, like &ldquo;fatigue&rdquo; or &ldquo;ferritin&rdquo;.
                </p>
                {india && elsewhereNote(false)}
                {!india && <>
                <p className={`mt-7 ${MONO_LABEL}`}>Try one of these</p>
                <div className="mt-3.5 flex flex-wrap gap-2">
                  {TRENDING.map((t) => (
                    <button key={t} type="button" onClick={() => setQ(t)} className={CHIP}>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 -rotate-45 text-accentink" />
                      {t}
                    </button>
                  ))}
                </div>
                </>}
              </div>
            ) : (
              /* ---------- results ---------- */
              <div id="gs-results" role="listbox" aria-label="Search results" className={`grid gap-x-14 gap-y-8 ${!india || pageHits.length ? "grid-cols-[1.4fr_1fr] max-[900px]:grid-cols-1" : "grid-cols-1"}`}>
                <div>
                  {usaShown.length > 0 && (
                    <section aria-label="Membership biomarkers">
                      <p className={MONO_LABEL}>In your membership · {usaHits.length}</p>
                      <div className="mt-2.5 -mx-3">
                        {usaShown.map((b) => (
                          <a key={b.n} href={`/what-we-test/${panelSlug(b.cat)}/?biomarker=${b.n}`} onClick={pick} className={rowCls(false)}>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate font-15 font-semibold text-ink"><Hi text={b.name} q={s} /></span>
                              <span className="block truncate font-13 text-muted">{b.cat} · Included 2X a year</span>
                            </span>
                            <ArrowRight className="h-4 w-4 shrink-0 text-muted-2" />
                          </a>
                        ))}
                      </div>
                    </section>
                  )}
                  {genomicShown.length > 0 && (
                    <section aria-label="Genomic tests">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className={MONO_LABEL}>Genomic Tests · {genomicHits.length}</p>
                        {sortControl}
                      </div>
                      <div className={`mt-3.5 grid gap-3 ${twoUp ? "grid-cols-2 max-[900px]:grid-cols-1" : ""}`}>
                        {genomicShown.map((t, i) => genomicCard(t, i))}
                      </div>
                    </section>
                  )}
                  {bloodShown.length > 0 && (
                    <section aria-label="Blood tests" className={genomicShown.length ? "mt-8" : ""}>
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className={MONO_LABEL}>Blood Tests · {bloodHits.length}</p>
                        {!genomicShown.length && sortControl}
                      </div>
                      <div className={`mt-2.5 -mx-3 ${twoUp ? "grid grid-cols-2 gap-x-8 max-[900px]:grid-cols-1" : ""}`}>
                        {bloodShown.map((t, i) => (
                          <Fragment key={t.slug}>
                            {grouped && focusedCount > 0 && i === focusedCount && (
                              <p className={`${MONO_LABEL} col-span-full mt-4 px-3`}>Packages that include it</p>
                            )}
                            {testRow(t, { id: `gs-row-${genomicShown.length + i}`, selected: active === genomicShown.length + i, highlight: true })}
                          </Fragment>
                        ))}
                      </div>
                    </section>
                  )}
                  {shown.length === 0 && india && (
                    <p className="py-2 font-14 text-muted [overflow-wrap:anywhere]">
                      No tests match &ldquo;{s}&rdquo; in the {country} catalog.
                    </p>
                  )}
                  {india && elsewhereNote(shown.length > 0)}
                  <div className="mt-4 flex flex-wrap gap-2">
                    {catalogLinks.map((link, i) => (
                      <a key={link.href} id={`gs-row-${shown.length + i}`} role="option" aria-selected={active === shown.length + i} href={link.href} onClick={pick}
                        className={`inline-flex min-h-11 items-center gap-2 rounded-xl px-3 py-2 font-14 font-semibold text-accentink transition-colors [overflow-wrap:anywhere] hover:bg-[#ecf7ee] ${india ? "border border-hair-strong" : ""} ${active === shown.length + i ? "bg-card-2" : ""}`}>
                        {link.label}<ArrowRight className="h-4 w-4 shrink-0" />
                      </a>
                    ))}
                  </div>
                </div>
                {pageHits.length > 0 && (
                  <div>
                    <p className={MONO_LABEL}>Pages</p>
                    <div className="mt-2.5 -mx-3">
                      {pageHits.map((p, i) => (
                        <a
                          key={p.href}
                          id={`gs-row-${pageIdx(i)}`}
                          role="option"
                          aria-selected={active === pageIdx(i)}
                          href={p.href}
                          onClick={pick}
                          className={rowCls(active === pageIdx(i))}
                        >
                          <span className="min-w-0 flex-1">
                            <span className="block truncate font-15 font-semibold text-ink">
                              <Hi text={p.name} q={s} />
                            </span>
                            <span className="block truncate font-13 text-muted">{p.desc}</span>
                          </span>
                          <ArrowRight className="h-4 w-4 shrink-0 text-muted-2" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
            {india && hasSearch && <div className="mt-9 border-t border-hair-strong pt-8">{discovery}</div>}
          </div>
        </div>
      </div>
    </div>
  );
}
