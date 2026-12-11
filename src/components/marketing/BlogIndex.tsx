"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Reveal from "./Reveal";
import { Wrap, Section } from "./Shared";
import { Chevron, Close, Search } from "./ui";
import { useRegion } from "@/context/region.context";
import { ARTICLE_CATEGORIES, articleScore, articlesFor, categoryKey, categoryOffered, dateValue, popularArticles, type Article } from "@/lib/blog-data";
import { ArticleCard } from "./blog-ui";
import { BlogHeroCarousel } from "./BlogHeroCarousel";

/* ============================================================
   INDEX  ·  /blog — no hero banner: the "Popular stories"
   carousel is the hero. Below it, category pills, search, a
   "Published" date filter and a sort control drive the grid.
   Everything is client-side (static export); the state lives
   in the URL (?cat=&q=&when=&sort=) via history.replaceState.
   A search sorts by relevance unless the visitor picks another
   order; "Relevance" is only offered while a query is present.
   ============================================================ */

type SortKey = "relevance" | "newest" | "oldest" | "popular" | "az";
const SORTS: readonly [SortKey, string][] = [
  ["relevance", "Relevance"],
  ["newest", "Newest first"],
  ["oldest", "Oldest first"],
  ["popular", "Most popular"],
  ["az", "Title: A to Z"],
];
const WHENS: readonly [string, string][] = [
  ["all", "Any time"],
  ["30d", "Last 30 days"],
  ["6m", "Last 6 months"],
  ["year", "This year"],
];

const TAB = "shrink-0 whitespace-nowrap rounded-full border px-4 py-2 font-14 font-medium transition-colors";
const TAB_ON = "border-accentink bg-accentink text-white";
const TAB_OFF = "border-hair-strong bg-white text-ink hover:bg-[#ecf7ee]";
const SELECT =
  "appearance-none rounded-full border border-hair-strong bg-white py-2 pl-4 pr-9 font-13 font-semibold text-ink outline-none transition-colors hover:bg-[#ecf7ee] focus:border-brand focus:ring-2 focus:ring-brand/15";

/* [earliest, latest] publish time allowed by a "Published" preset; yNNNN = one calendar year */
function dateBounds(when: string): [number, number] {
  if (when === "all") return [-Infinity, Infinity];
  const year = /^y(\d{4})$/.exec(when);
  if (year) {
    const y = Number(year[1]);
    return [new Date(y, 0, 1).getTime(), new Date(y, 11, 31, 23, 59, 59).getTime()];
  }
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  if (when === "year") d.setMonth(0, 1);
  else if (when === "6m") d.setMonth(d.getMonth() - 6);
  else d.setDate(d.getDate() - 30);
  return [d.getTime(), Infinity];
}

const byNewest = (a: Article, b: Article) => dateValue(b.publishedAt) - dateValue(a.publishedAt);

interface Filters {
  cat: string;
  q: string;
  when: string;
  sort: SortKey;
}
const DEFAULTS: Filters = { cat: "all", q: "", when: "all", sort: "newest" };
const NO_PARAMS: Partial<Filters> = {};

/* The URL's ?cat=&q=&when=&sort=, read through useSyncExternalStore: the server
   renders the defaults and the client picks a deep link up during hydration without
   a mismatch. The snapshot is cached per search string so its reference is stable. */
let urlKey: string | null = null;
let urlSnapshot: Partial<Filters> = NO_PARAMS;
const readUrlFilters = (): Partial<Filters> => {
  const search = window.location.search;
  if (urlKey !== search) {
    urlKey = search;
    const p = new URLSearchParams(search);
    const f: Partial<Filters> = {};
    const c = p.get("cat");
    if (c) f.cat = c;
    const q = p.get("q");
    if (q) f.q = q;
    const w = p.get("when");
    if (w && (w === "all" || w === "year" || w === "6m" || w === "30d" || /^y\d{4}$/.test(w))) f.when = w; // unknown values keep "Any time"
    const s = p.get("sort");
    if (s && SORTS.some(([k]) => k === s) && (s !== "relevance" || f.q)) f.sort = s as SortKey; // relevance needs a query
    urlSnapshot = f;
  }
  return urlSnapshot;
};
/* fired after this component rewrites the URL so the store re-reads it (replaceState has no event) */
const URL_EVENT = "mryoda:blog-url";
const onUrlChange = (cb: () => void) => {
  window.addEventListener("popstate", cb);
  window.addEventListener(URL_EVENT, cb);
  return () => {
    window.removeEventListener("popstate", cb);
    window.removeEventListener(URL_EVENT, cb);
  };
};
const serverUrlFilters = () => NO_PARAMS;

export function BlogIndex() {
  const { country } = useRegion();
  const list = useMemo(() => articlesFor(country), [country]);
  const popular = useMemo(() => popularArticles(list, 3), [list]);

  // filters = defaults, overridden by the URL, overridden by what the visitor changes here
  const fromUrl = useSyncExternalStore(onUrlChange, readUrlFilters, serverUrlFilters);
  const [edits, setEdits] = useState<Partial<Filters>>({});
  const f: Filters = { ...DEFAULTS, ...fromUrl, ...edits };
  const { cat, q, when } = f;
  const query = q.trim();
  // the sort defaults to relevance while searching and to newest otherwise; a picked
  // "relevance" cannot outlive its query, so it reads as newest once the box is empty
  const sortDefault: SortKey = query ? "relevance" : "newest";
  const picked = edits.sort ?? fromUrl.sort;
  const sort: SortKey = picked === undefined ? sortDefault : picked === "relevance" && !query ? "newest" : picked;
  const preSearchSort = useRef<SortKey | null>(null);
  const setCat = (v: string) => setEdits((e) => ({ ...e, cat: v }));
  const setWhen = (v: string) => setEdits((e) => ({ ...e, when: v }));
  const setSort = (v: SortKey) => setEdits((e) => ({ ...e, sort: v }));
  /* starting a search selects Relevance (remembering the order in use); clearing it restores that order */
  const setQ = (v: string) => {
    const next = v.trim();
    let sortNext: SortKey | undefined;
    if (next && !query) {
      preSearchSort.current = sort;
      sortNext = "relevance";
    } else if (!next && query && sort === "relevance") {
      sortNext = preSearchSort.current ?? "newest";
    }
    setEdits((e) => (sortNext ? { ...e, q: v, sort: sortNext } : { ...e, q: v }));
  };
  const touched = Object.keys(edits).length > 0;

  // categories the region offers; a deep link to a hidden category falls back to All
  const tabs = useMemo(
    () => [{ key: "all", label: "All" }, ...ARTICLE_CATEGORIES.filter((c) => categoryOffered(c.label, country)).map((c) => ({ key: c.key, label: c.label as string }))],
    [country],
  );
  const activeCat = tabs.some((t) => t.key === cat) ? cat : "all";

  // once the visitor changes something (or the URL carries a category this region does not
  // offer), the URL follows the state shown so a filtered view can be shared as seen
  useEffect(() => {
    if (!touched && cat === activeCat) return;
    const p = new URLSearchParams();
    if (activeCat !== "all") p.set("cat", activeCat);
    if (query) p.set("q", query);
    if (when !== "all") p.set("when", when);
    if (sort !== sortDefault) p.set("sort", sort);
    const qs = p.toString();
    const next = `${window.location.pathname}${qs ? `?${qs}` : ""}${window.location.hash}`;
    if (next !== `${window.location.pathname}${window.location.search}${window.location.hash}`) {
      window.history.replaceState(null, "", next);
      window.dispatchEvent(new Event(URL_EVENT));
    }
  }, [touched, cat, activeCat, query, when, sort, sortDefault]);
  const countFor = (key: string) => (key === "all" ? list.length : list.filter((a) => categoryKey(a.category) === key).length);

  // specific years present in the data (the current year is already "This year")
  const years = useMemo(() => {
    const thisYear = String(new Date().getFullYear());
    return [...new Set(list.map((a) => a.publishedAt.slice(0, 4)))].filter((y) => y !== thisYear).sort().reverse();
  }, [list]);

  // category → date → search → sort (a search defaults to relevance; any other order can be picked)
  const visible = useMemo(() => {
    const [minT, maxT] = dateBounds(when);
    const scores = new Map<string, number>();
    const rows = list.filter((a) => {
      if (activeCat !== "all" && categoryKey(a.category) !== activeCat) return false;
      const t = dateValue(a.publishedAt);
      if (t < minT || t > maxT) return false;
      if (!query) return true;
      const s = articleScore(a, query);
      if (s > 0) scores.set(a.slug, s);
      return s > 0;
    });
    return rows.sort((a, b) => {
      switch (sort) {
        case "relevance":
          return (scores.get(b.slug) ?? 0) - (scores.get(a.slug) ?? 0) || byNewest(a, b);
        case "oldest":
          return dateValue(a.publishedAt) - dateValue(b.publishedAt);
        case "popular":
          return a.popularity - b.popularity || byNewest(a, b);
        case "az":
          return a.title.localeCompare(b.title);
        default:
          return byNewest(a, b);
      }
    });
  }, [list, activeCat, when, query, sort]);

  const filtered = activeCat !== "all" || query !== "" || when !== "all" || sort !== sortDefault;
  const reset = () => setEdits({ ...DEFAULTS });
  const n = visible.length;

  return (
    <>
      {/* popular stories carousel = the hero */}
      <section className="pt-8 max-[600px]:pt-5">
        <Wrap>
          <BlogHeroCarousel items={popular} />
        </Wrap>
      </section>

      {/* toolbar + library */}
      <Section id="stories" className="!pt-16 max-[600px]:!pt-12">
        <Wrap>
          <Reveal variant="fade">
            <div className="flex flex-wrap items-center justify-between gap-4">
              {/* one pressed toggle per category (not tabs: nothing here is a tabpanel) */}
              <div role="group" aria-label="Story categories" data-lenis-prevent className="flex max-w-full gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {tabs.map((t) => {
                  const on = activeCat === t.key;
                  return (
                    <button key={t.key} type="button" aria-pressed={on} onClick={() => setCat(t.key)} className={`${TAB} ${on ? TAB_ON : TAB_OFF}`}>
                      {t.label}
                      <span className={`ml-1.5 tabular-nums ${on ? "text-white/80" : "text-ink-3"}`}>{countFor(t.key)}</span>
                    </button>
                  );
                })}
              </div>
              <div className="flex h-12 w-[340px] items-center gap-3 rounded-full border border-hair-strong bg-white pl-5 pr-2 transition-[border-color,box-shadow] focus-within:border-brand focus-within:ring-4 focus-within:ring-brand/10 max-[900px]:w-full">
                <Search className="h-5 w-5 shrink-0 text-ink-3" />
                <input
                  type="search"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search articles"
                  aria-label="Search articles"
                  className="h-full min-w-0 flex-1 bg-transparent font-15 text-ink outline-none placeholder:text-ink-3 [&::-webkit-search-cancel-button]:hidden"
                />
                {q && (
                  <button type="button" onClick={() => setQ("")} aria-label="Clear search" className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-ink-2 transition-colors hover:bg-[#ecf7ee]">
                    <Close className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-hair pt-6">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="t-title-sm" aria-live="polite">
                  {n} {n === 1 ? "story" : "stories"}
                  {query && <span className="font-medium text-ink-2"> for &ldquo;{query}&rdquo;</span>}
                </h2>
                {filtered && (
                  <button type="button" onClick={reset} className="inline-flex items-center gap-2 rounded-full border border-hair-strong bg-white py-1.5 pl-3.5 pr-2 t-chip text-ink transition-colors hover:bg-[#ecf7ee]">
                    Clear filters
                    <span className="grid h-5 w-5 place-items-center rounded-full bg-card-2 text-ink-2">
                      <Close className="h-3 w-3" />
                    </span>
                  </button>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <label className="flex items-center gap-2 t-caption">
                  <span>Published</span>
                  <span className="relative">
                    <select value={when} onChange={(e) => setWhen(e.target.value)} aria-label="Filter by publish date" className={SELECT}>
                      {WHENS.map(([k, t]) => (
                        <option key={k} value={k}>
                          {t}
                        </option>
                      ))}
                      {years.map((y) => (
                        <option key={y} value={`y${y}`}>
                          {y}
                        </option>
                      ))}
                    </select>
                    <Chevron className="pointer-events-none absolute right-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-2" />
                  </span>
                </label>
                <label className="flex items-center gap-2 t-caption">
                  <span>Sort by</span>
                  <span className="relative">
                    <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} aria-label="Sort stories" className={SELECT}>
                      {SORTS.filter(([k]) => k !== "relevance" || query).map(([k, t]) => (
                        <option key={k} value={k}>
                          {t}
                        </option>
                      ))}
                    </select>
                    <Chevron className="pointer-events-none absolute right-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-2" />
                  </span>
                </label>
              </div>
            </div>
          </Reveal>

          {n > 0 ? (
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {visible.map((a, i) => (
                <Reveal key={a.slug} delay={(i % 3) * 60}>
                  <ArticleCard article={a} eager={i < 3} />
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-[24px] border border-hair-strong bg-card-2 px-8 py-16 text-center">
              <p className="t-title-lg">No stories match that yet.</p>
              <p className="mx-auto mt-2 max-w-[420px] t-secondary">Try another topic, widen the date range, or clear the search.</p>
              <button type="button" onClick={reset} className="btn-secondary mt-6 px-6 py-3">
                Clear filters
              </button>
            </div>
          )}
        </Wrap>
      </Section>
    </>
  );
}
