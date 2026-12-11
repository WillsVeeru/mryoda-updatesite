"use client";

import { ORGANS, type ShopTest } from "@/lib/shop-data";
import { CONCERNS, emptyShopFilters, findableTags, matchesShopKind, shopFilterCount, SHOP_TYPES, type ShopFilters } from "@/lib/shop-filters";
import chipIcons from "@/lib/generated/shop-filter-material-symbols.json";

/* ---- the filters, the market's way (2026-10-14, see shop-filters.ts) ----
   Test-type tabs whose counts add up, then one single-select concern row and a separate organ row (picking
   one clears the other, as lab sites keep them apart). The concern and organ rows also sit on Explore
   Tests (ConcernRows); the dialog adds the type tabs on top. Rows scroll sideways on phones. */

const chip = (on: boolean) =>
  `inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border pl-3 pr-4 text-[13.5px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
    on ? "border-brand/50 bg-brand/10 font-semibold text-accentink" : "border-hair-strong bg-white text-ink-2 hover:border-brand/40 hover:bg-[#f3f7f3]"
  }`;
/* a small icon in each concern and organ chip (user, 2026-10-14): Google Material Symbols Rounded, keyed by
   the concern key or organ name. Material has no liver, so the two liver chips use the Streamline liver the
   account pages already show (a line icon, drawn with a stroke). */
const CHIP_ICONS: Record<string, { viewBox: string; body: string; line?: boolean } | undefined> = chipIcons;
function ChipIcon({ name }: { name: string }) {
  const g = CHIP_ICONS[name];
  if (!g) return null;
  return g.line ? (
    <svg viewBox={g.viewBox} className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden dangerouslySetInnerHTML={{ __html: g.body }} />
  ) : (
    <svg viewBox={g.viewBox} className="size-4 shrink-0" fill="currentColor" aria-hidden dangerouslySetInnerHTML={{ __html: g.body }} />
  );
}

const ROW = "flex flex-wrap gap-2 max-[600px]:-mx-[var(--gutter)] max-[600px]:flex-nowrap max-[600px]:overflow-x-auto max-[600px]:px-[var(--gutter)] max-[600px]:pb-1 max-[600px]:[scrollbar-width:none]";

/* the concern row and the organ row: single-select, one or the other */
export function ConcernRows({ value, onChange, tests, className = "" }: { value: ShopFilters; onChange: (next: ShopFilters) => void; tests: readonly ShopTest[]; className?: string }) {
  const concerns = CONCERNS.filter(([key]) => tests.some((t) => findableTags(t).conditions.includes(key)));
  const organs = ORGANS.filter((o) => tests.some((t) => findableTags(t).organs.includes(o)));
  const pickConcern = (key: string) => onChange({ ...value, concern: value.concern === key ? "" : key, organ: "" });
  const pickOrgan = (organ: string) => onChange({ ...value, organ: value.organ === organ ? "" : organ, concern: "" });
  return (
    <div className={`grid gap-4 ${className}`}>
      <div role="group" aria-label="Health concern">
        <p className="mb-2 text-[12.5px] font-semibold uppercase tracking-[.08em] text-muted">Health concern</p>
        <div className={ROW}>
          {concerns.map(([key, label]) => (
            <button key={key} type="button" aria-pressed={value.concern === key} onClick={() => pickConcern(key)} className={chip(value.concern === key)}>
              <ChipIcon name={key} />
              {label}
            </button>
          ))}
        </div>
      </div>
      <div role="group" aria-label="By organ">
        <p className="mb-2 text-[12.5px] font-semibold uppercase tracking-[.08em] text-muted">By organ</p>
        <div className={ROW}>
          {organs.map((organ) => (
            <button key={organ} type="button" aria-pressed={value.organ === organ} onClick={() => pickOrgan(organ)} className={chip(value.organ === organ)}>
              <ChipIcon name={organ} />
              {organ}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* the type tabs: counts come from `pool` (what the search and the concern already match) and add up */
export function TypeTabs({ value, onChange, pool, idPrefix = "search-type" }: { value: ShopFilters; onChange: (next: ShopFilters) => void; pool: readonly ShopTest[]; idPrefix?: string }) {
  return (
    <div role="tablist" aria-label="Test type" className="inline-flex max-w-full gap-1 rounded-full bg-[#F3F6F3] p-1.5 max-[600px]:grid max-[600px]:w-full max-[600px]:grid-cols-2 max-[600px]:rounded-[24px]">
      {SHOP_TYPES.map(([kind, label]) => (
        <button key={kind} id={`${idPrefix}-${kind}`} type="button" role="tab" aria-selected={value.kind === kind} onClick={() => onChange({ ...value, kind })}
          className={`flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-full px-4 text-[14px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand max-[600px]:px-2.5 max-[600px]:text-[13px] ${value.kind === kind ? "bg-white text-accentink shadow-sm" : "text-muted hover:text-ink"}`}>
          {label}
          <span className="text-[12px] font-normal tabular-nums">{pool.filter((t) => matchesShopKind(t, kind)).length}</span>
        </button>
      ))}
    </div>
  );
}

/* the search dialog's filter block: type tabs, then the concern and organ rows */
export function SearchFilters({ value, onChange, tests, pool }: { value: ShopFilters; onChange: (next: ShopFilters) => void; tests: readonly ShopTest[]; pool: readonly ShopTest[] }) {
  const count = shopFilterCount(value);
  return (
    <section className="mb-7 grid gap-5 border-b border-hair-strong pb-6" aria-label="Search filters" data-search-filters>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <TypeTabs value={value} onChange={onChange} pool={pool} />
        {count > 0 && (
          <button type="button" onClick={() => onChange(emptyShopFilters())} className="min-h-11 px-2 text-[13px] font-medium text-accentink underline underline-offset-4">
            Clear all
          </button>
        )}
      </div>
      <ConcernRows value={value} onChange={onChange} tests={tests} />
    </section>
  );
}
