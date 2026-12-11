"use client";

import { Fragment, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import Reveal from "./Reveal";
import { useCart } from "./CartProvider";
import { useRegion } from "@/context/region.context";
import { Wrap, Section, Label } from "./Shared";
import { ArrowRight, Close, Plus, Search } from "./ui";
import { queryTokens, tokenHit } from "@/lib/shop-data";
import { beginNavigation } from "@/lib/route-loader-boot";
import { DNA_CATALOG_PRODUCTS, getDnaPrice, savePct, type DnaProduct } from "@/lib/dna-data";
import { PGX_CATALOG_TESTS, medmatchPrice, type PgxTest } from "@/lib/medmatch-data";
import { DNA_ICONS, PANEL_ART } from "./dna-visuals";
import { geneticSample, sampleNoteFor } from "@/lib/region-features";

/* ============================================================
   All-tests index pages (/dna-tests and /medmatch-tests): one generic shell,
   a light header (back button + breadcrumb, eyebrow, title, intro, live search)
   over a responsive card grid. Every card title is a stretched link to the
   item's detail href, which the global TestDrawer intercepts and opens as the
   side drawer; the round add disc sits above that link (relative z-[1]) and
   adds quietly, like the shop grid. ?q= seeds the box (read as an external
   store so the prerendered markup hydrates cleanly) and is written back as
   the visitor types, so a filtered view survives a reload (static export:
   window.location, never useSearchParams).
   ============================================================ */

/* the URL's ?q= as a read-only external store: "" while prerendering, the real
   value after hydration; no state update inside an effect */
const subscribeNoop = () => () => {};
const readUrlQuery = () => new URLSearchParams(window.location.search).get("q") ?? "";
const serverQuery = () => "";

interface CatalogIndexProps<T> {
  eyebrow: string;
  title: string;
  intro: string;
  crumbs: readonly (readonly [string, string])[]; // linked breadcrumb steps: [label, href]
  current: string; // the last, unlinked breadcrumb
  backHref: string; // where the back button lands when there is no history
  placeholder: string;
  emptyHint: string;
  noun: readonly [string, string]; // singular, plural for the count header
  items: readonly T[];
  keyOf: (item: T) => string;
  nameOf: (item: T) => string;
  hay: (item: T) => string; // searchable body text (name is matched separately)
  renderCard: (item: T) => ReactNode;
}

function CatalogIndex<T>({ eyebrow, title, intro, crumbs, current, backHref, placeholder, emptyHint, noun, items, keyOf, nameOf, hay, renderCard }: CatalogIndexProps<T>) {
  const urlQuery = useSyncExternalStore(subscribeNoop, readUrlQuery, serverQuery);
  const [typed, setQ] = useState<string | null>(null); // null until the visitor edits the box
  const q = typed ?? urlQuery;
  const query = q.trim();

  /* once the visitor has typed, keep ?q= in step (a shared link is left untouched until then) */
  useEffect(() => {
    if (typed === null) return;
    const url = new URL(window.location.href);
    if (query) url.searchParams.set("q", query);
    else url.searchParams.delete("q");
    const next = url.pathname + url.search + url.hash;
    if (next !== window.location.pathname + window.location.search + window.location.hash) {
      window.history.replaceState(window.history.state, "", next);
    }
  }, [typed, query]);

  /* every token must match (AND); a name hit outranks a body hit; ties keep catalog order */
  const results = useMemo(() => {
    const tokens = queryTokens(query);
    if (tokens.length === 0) return items;
    const ranked: { item: T; score: number }[] = [];
    for (const item of items) {
      const name = nameOf(item).toLowerCase();
      const body = `${name} ${hay(item)}`.toLowerCase();
      let score = 0;
      for (const tok of tokens) {
        if (tokenHit(name, tok)) score += 3;
        else if (tokenHit(body, tok)) score += 1;
        else {
          score = 0;
          break;
        }
      }
      if (score > 0) ranked.push({ item, score });
    }
    return ranked.sort((a, b) => b.score - a.score).map((r) => r.item);
  }, [items, query, nameOf, hay]);

  const n = results.length;
  const goBack = () => {
    if (window.history.length > 1) window.history.back();
    else {
      beginNavigation();
      window.location.assign(backHref);
    }
  };

  return (
    <>
      {/* ---- header: wayfinding row, title, search ---- */}
      <section className="border-b border-hair bg-card-2 pb-12 pt-8 max-[600px]:pb-9 max-[600px]:pt-5">
        <Wrap>
          <div className="flex items-center gap-4 max-[600px]:gap-3">
            <button
              type="button"
              onClick={goBack}
              aria-label="Go back"
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white ring-1 ring-hair-strong transition-colors hover:bg-white/70 hover:ring-[#cfd2cb]"
            >
              <ArrowRight className="h-[18px] w-[18px] rotate-180 text-ink" />
            </button>
            <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 font-13 text-muted-2">
              {crumbs.map(([label, href]) => (
                <Fragment key={href}>
                  <a href={href} className="transition-colors hover:text-ink">
                    {label}
                  </a>
                  <span aria-hidden>/</span>
                </Fragment>
              ))}
              <span className="text-ink-2">{current}</span>
            </nav>
          </div>

          <div className="mt-9 max-w-[820px] max-[600px]:mt-7">
            <Label>{eyebrow}</Label>
            <h1 className="mt-[18px] font-48 font-semibold leading-[1.05] tracking-[-.03em] text-ink max-[600px]:font-36">{title}</h1>
            <p className="mt-5 max-w-[620px] font-18 leading-[1.6] tracking-[-.01em] text-muted">{intro}</p>
          </div>

          <div className="mt-8 flex h-16 max-w-[720px] items-center gap-3 rounded-full border border-hair-strong bg-white pl-6 pr-2 shadow-[0_16px_40px_-24px_rgba(10,23,18,.35)] transition-[border-color,box-shadow] focus-within:border-brand focus-within:ring-4 focus-within:ring-brand/10 max-[600px]:h-14 max-[600px]:pl-5">
            <Search className="h-5 w-5 shrink-0 text-muted-2" />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") setQ("");
              }}
              placeholder={placeholder}
              aria-label={placeholder}
              autoComplete="off"
              className="h-full min-w-0 flex-1 bg-transparent font-16 text-ink outline-none placeholder:text-muted-2 [&::-webkit-search-cancel-button]:hidden"
            />
            {q && (
              <button
                type="button"
                onClick={() => setQ("")}
                aria-label="Clear search"
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-[#ecf7ee]"
              >
                <Close className="h-4 w-4" />
              </button>
            )}
          </div>
        </Wrap>
      </section>

      {/* ---- results ---- */}
      <Section className="!pt-12 max-[600px]:!pt-8">
        <Wrap>
          {n > 0 && (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-18 font-semibold tracking-[-.01em] text-ink">
                {n} {n === 1 ? noun[0] : noun[1]}
              </h2>
              {query && (
                <span className="inline-flex items-center gap-2.5 rounded-full border border-hair-strong bg-white py-2 pl-4 pr-2 font-14 font-semibold text-ink shadow-[0_10px_30px_-18px_rgba(10,23,18,.35)]">
                  Results for &ldquo;{query}&rdquo;
                  <button type="button" onClick={() => setQ("")} aria-label="Clear" className="grid h-6 w-6 place-items-center rounded-full text-muted transition-colors hover:bg-[#ecf7ee]">
                    <Close className="h-3.5 w-3.5" />
                  </button>
                </span>
              )}
            </div>
          )}
          {n > 0 ? (
            <div className="grid grid-cols-3 gap-6 max-[1100px]:grid-cols-2 max-[600px]:grid-cols-1">
              {results.map((item, i) => (
                <Reveal key={keyOf(item)} delay={(i % 3) * 55} className="h-full">
                  {renderCard(item)}
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="rounded-[24px] border border-hair-strong bg-white p-10 text-center max-[600px]:p-7">
              <p className="font-18 font-semibold text-ink">No matches for &ldquo;{query}&rdquo;</p>
              <p className="mt-2 font-15 text-muted">{emptyHint}</p>
              <button
                type="button"
                onClick={() => setQ("")}
                className="mt-6 rounded-full border border-hair-strong bg-white px-5 py-2.5 font-14 font-semibold text-ink transition-colors hover:border-brand/55 hover:bg-[#ecf7ee]"
              >
                Clear search
              </button>
            </div>
          )}
        </Wrap>
      </Section>
    </>
  );
}

/* ---------- the round add / remove disc (shop grid parity, 44px) ---------- */
function AddDisc({ id, name }: { id: string; name: string }) {
  const { add, remove, items } = useCart();
  const added = items.some((l) => l.id === id);
  return added ? (
    <button
      type="button"
      onClick={() => remove(id)}
      aria-label={`Remove ${name} from cart`}
      title="Remove from cart"
      className="relative z-[1] grid h-11 w-11 shrink-0 place-items-center rounded-full border border-[#f0cdc8] bg-[#fcecea] text-[#b8453b] transition-colors hover:border-[#e7bab3] hover:bg-[#f9dedb]"
    >
      <Close className="h-4 w-4" />
    </button>
  ) : (
    <button
      type="button"
      onClick={() => add(id, 1, { quiet: true })}
      aria-label={`Add ${name} to cart`}
      title="Add to cart"
      className="relative z-[1] grid h-11 w-11 shrink-0 place-items-center rounded-full border border-hair-strong bg-white text-ink transition-colors group-hover:border-brand group-hover:bg-brand group-hover:text-white active:translate-y-px"
    >
      <Plus className="h-5 w-5" />
    </button>
  );
}

const CARD =
  "group relative flex h-full flex-col rounded-[22px] border border-hair-strong bg-white transition-[border-color,transform,box-shadow] duration-200 ease-[cubic-bezier(.22,.7,.3,1)] hover:-translate-y-[3px] hover:border-[#d6d9d1] hover:shadow-[0_24px_50px_-28px_rgba(10,23,18,.45)]";
const CHIP = "rounded-full border border-hair-strong bg-white px-3 py-1.5 font-12 font-semibold text-ink-2";
const EYEBROW = "inline-flex items-center gap-2 font-12 font-semibold uppercase tracking-[.12em] text-[#123527]/70";

/* ---------- DNA Decoder panel card: cover photo, kicker, name, blurb, chips, price ---------- */
function DnaCard({ p }: { p: DnaProduct }) {
  const { country } = useRegion();
  const { price, was } = getDnaPrice(p, country);
  const art = PANEL_ART[p.slug];
  const icon = DNA_ICONS[p.slug];
  return (
    <article className={`${CARD} overflow-hidden`}>
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#e9ebe8]">
        {art ? (
          <img
            src={art.img}
            alt=""
            loading="lazy"
            className={`absolute inset-0 h-full w-full object-cover ${art.imgPos} transition-transform duration-500 ease-[cubic-bezier(.22,.7,.3,1)] group-hover:scale-[1.03]`}
          />
        ) : (
          icon && (
            <span className="absolute inset-0 grid place-items-center" style={{ backgroundColor: icon.bg }}>
              <svg viewBox="0 0 24 24" fill="none" stroke={icon.tone} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="h-14 w-14">
                {icon.icon}
              </svg>
            </span>
          )
        )}
        {p.featured && (
          <span className="absolute left-4 top-4 rounded-full bg-brand px-2.5 py-1 font-12 font-semibold text-white shadow-[0_8px_20px_-10px_rgba(10,23,18,.6)]">Most chosen</span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-7 max-[600px]:p-6">
        <span className={EYEBROW}>{p.kicker}</span>
        <h3 className="mt-3 font-20 font-semibold leading-[1.2] tracking-[-.02em] text-ink transition-colors group-hover:text-accentink">
          <a href={p.href} className="after:absolute after:inset-0 after:content-['']">
            {p.name}
          </a>
        </h3>
        <p className="mt-3 line-clamp-3 font-14 leading-[1.55] text-muted">{p.tagline}</p>
        <div className="mb-6 mt-4 flex flex-wrap gap-2">
          {[p.genes, p.turnaround, geneticSample(country, "dna").kit].map((c) => (
            <span key={c} className={CHIP}>
              {c}
            </span>
          ))}
        </div>
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-hair pt-5">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="font-22 font-semibold tracking-[-.02em] text-ink tabular-nums">{price}</span>
            <span className="font-13 text-muted-2 line-through tabular-nums">{was}</span>
            <span className="rounded-full bg-brand/10 px-2 py-0.5 font-12 font-semibold text-accentink">Save {savePct(price, was)}%</span>
          </div>
          <AddDisc id={`dna:${p.slug}`} name={p.name} />
        </div>
      </div>
    </article>
  );
}

/* ---------- MedMatch PGx test card: eyebrow, name, descriptor, chips, member price ---------- */
function PgxCard({ t }: { t: PgxTest }) {
  const { country } = useRegion();
  const { list, member } = medmatchPrice(t, country);
  return (
    <article className={`${CARD} p-7 max-[600px]:p-6`}>
      <div className="flex items-start justify-between gap-3">
        <span className={EYEBROW}>
          <span className="h-1.5 w-1.5 rounded-full bg-[#3E8F63]" />
          Pharmacogenomics
        </span>
        {t.featured && <span className="shrink-0 rounded-full bg-brand/10 px-2.5 py-1 font-12 font-semibold text-accentink">Most complete</span>}
      </div>
      <h3 className="mt-4 font-20 font-semibold leading-[1.2] tracking-[-.02em] text-ink transition-colors group-hover:text-accentink">
        <a href={t.href} className="after:absolute after:inset-0 after:content-['']">
          {t.name}
        </a>
      </h3>
      <p className="mt-3 font-14 leading-[1.55] text-muted">{t.plain}</p>
      <div className="mb-6 mt-4 flex flex-wrap gap-2">
        {[t.genes, t.turnaround, geneticSample(country, "medmatch").kit].map((c) => (
          <span key={c} className={CHIP}>
            {c}
          </span>
        ))}
      </div>
      <div className="mt-auto flex items-center justify-between gap-3 border-t border-hair pt-5">
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <span className="font-22 font-semibold tracking-[-.02em] text-ink tabular-nums">{member}</span>
          <span className="font-13 text-muted-2 line-through tabular-nums">{list}</span>
          <span className="rounded-full bg-brand/10 px-2 py-0.5 font-12 font-semibold text-accentink">Member price</span>
        </div>
        <AddDisc id={`medmatch:${t.slug}`} name={t.name} />
      </div>
    </article>
  );
}

const dnaKey = (p: DnaProduct) => p.slug;
const dnaName = (p: DnaProduct) => p.name;
/* everything printed on a card is matchable, including the turnaround and sample chips */
const dnaHay = (p: DnaProduct) =>
  `${p.kicker} ${p.tagline} ${p.blurb} ${p.chip} ${p.genes} ${p.turnaround} Saliva kit ${p.detail.intro} ${p.detail.covers.map((c) => `${c.group} ${c.note}`).join(" ")} ${p.detail.forYou.join(" ")}`;

export function DnaAllPanels() {
  return (
    <CatalogIndex<DnaProduct>
      eyebrow="DNA Decoder"
      title="All DNA Decoder panels."
      intro="Every report we offer, from the complete panel to focused skin, hair, nutrition, heart and cancer-risk reads. Same five-minute saliva kit for all of them."
      crumbs={[["DNA Decoder", "/dna-decoder"]]}
      current="All panels"
      backHref="/dna-decoder#plans"
      placeholder="Search panels by area, trait or gene"
      emptyHint="Try a body area, a trait or a gene."
      noun={["panel", "panels"]}
      items={DNA_CATALOG_PRODUCTS}
      keyOf={dnaKey}
      nameOf={dnaName}
      hay={dnaHay}
      renderCard={(p) => <DnaCard p={p} />}
    />
  );
}

const pgxKey = (t: PgxTest) => t.slug;
const pgxName = (t: PgxTest) => t.name;
const pgxHay = (t: PgxTest) => `${t.plain} ${t.genes} ${t.turnaround} Cheek swab ${t.detail.note} ${t.detail.intro} ${t.detail.covers.join(" ")} ${t.detail.forYou.join(" ")}`;

export function MedAllTests() {
  return (
    <CatalogIndex<PgxTest>
      eyebrow="MedMatch"
      title="All MedMatch tests."
      intro="Every pharmacogenomic test on the menu. One cheek swab, reviewed by a physician, priced for members."
      crumbs={[["MedMatch", "/medmatch"]]}
      current="All tests"
      backHref="/medmatch#panels"
      placeholder="Search tests by medicine, gene or condition"
      emptyHint="Try a medicine, a gene or a condition."
      noun={["test", "tests"]}
      items={PGX_CATALOG_TESTS}
      keyOf={pgxKey}
      nameOf={pgxName}
      hay={pgxHay}
      renderCard={(t) => <PgxCard t={t} />}
    />
  );
}
