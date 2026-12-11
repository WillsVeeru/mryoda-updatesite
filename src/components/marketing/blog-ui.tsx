"use client";

import { ArrowRight, Check, LeafMark } from "./ui";
import { AUTHOR, categoryKey, formatDate, type Article, type ArticleCategory } from "@/lib/blog-data";

/* ============================================================
   Shared blog pieces: category chip, meta line, bylines, the
   booking CTA band and the article card used by the index,
   the carousel and "You may also like".
   ============================================================ */

/* literal class strings per category (Tailwind never sees runtime-built names) */
const CATEGORY_CHIP: Record<ArticleCategory, string> = {
  Diagnostics: "bg-optimal-tint text-accentink",
  "DNA Decoder": "bg-[#EEF0FF] text-[#3B47B8]",
  MedMatch: "bg-[#fdf3e2] text-[#8a5a12]",
  Yodaara: "bg-[#FDE9E3] text-[#B4471F]",
  Other: "bg-card-2 text-ink-2",
};

export function CategoryChip({ category, asLink = false, className = "" }: { category: ArticleCategory; asLink?: boolean; className?: string }) {
  const cls = `inline-flex w-fit items-center rounded-full px-3 py-1 t-chip ${CATEGORY_CHIP[category]} ${className}`;
  if (asLink) {
    return (
      <a href={`/blog/?cat=${categoryKey(category)}`} className={`${cls} transition-opacity hover:opacity-80`}>
        {category}
      </a>
    );
  }
  return <span className={cls}>{category}</span>;
}

/* shows only outside production so the client knows which stories were seeded for review */
export function DraftChip({ article, className = "" }: { article: Article; className?: string }) {
  if (!article.draft || process.env.NODE_ENV === "production") return null;
  return <span className={`inline-flex w-fit items-center rounded-full border border-dashed border-[#c9a227] bg-[#fff8e1] px-2.5 py-0.5 t-chip text-[#7a5d00] ${className}`}>Draft for review</span>;
}

/** "Aug 27, 2026 · 6 min read" */
export function Meta({ article, className = "" }: { article: Article; className?: string }) {
  return (
    <span className={`inline-flex flex-wrap items-center gap-x-2 t-caption ${className}`}>
      <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time>
      <span aria-hidden>·</span>
      <span>{article.readMinutes} min read</span>
    </span>
  );
}

/* ---------- reviewer byline ---------- */
export function Byline({ reviewer, className = "" }: { reviewer: string; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 t-chip text-accentink ${className}`}>
      <span aria-hidden className="grid h-6 w-6 place-items-center rounded-full bg-optimal-tint text-accentink">
        <Check className="h-[13px] w-[13px]" />
      </span>
      Medically reviewed by {reviewer}
    </span>
  );
}

/* ---------- author line ---------- */
export function AuthorLine({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 t-chip text-ink ${className}`}>
      <span aria-hidden className="grid h-6 w-6 place-items-center rounded-full bg-card-2">
        <LeafMark className="h-4 w-4" />
      </span>
      {AUTHOR}
    </span>
  );
}

/* ---------- brand-green booking CTA band ---------- */
export function CtaBand({ article, className = "" }: { article: Article; className?: string }) {
  return (
    <div className={`flex flex-col items-start gap-5 rounded-[24px] border border-hair-strong bg-optimal-tint p-8 max-[600px]:p-6 sm:flex-row sm:items-center sm:justify-between ${className}`}>
      <p className="max-w-[420px] t-title-sm">{article.linksTo.blurb}</p>
      <a href={article.cta.href} className="btn-primary shrink-0 px-7 py-3.5">
        {article.cta.label}
        <ArrowRight className="h-4 w-4" />
      </a>
    </div>
  );
}

/* ---------- article card (index grid, related stories) ---------- */
export function ArticleCard({ article, eager = false }: { article: Article; eager?: boolean }) {
  return (
    <a href={`/blog/${article.slug}`} className="group flex h-full flex-col overflow-hidden rounded-[24px] border border-hair-strong bg-white transition-[box-shadow,border-color] duration-300 hover:border-brand/55 hover:shadow-[0_28px_60px_-40px_rgba(10,23,18,.4)]">
      <div className="relative aspect-[16/10] overflow-hidden bg-card-2">
        <img
          src={article.cover.src}
          alt={article.cover.alt}
          loading={eager ? "eager" : "lazy"}
          className={`h-full w-full object-cover transition-transform duration-[800ms] ease-[cubic-bezier(.22,.7,.3,1)] group-hover:scale-[1.05] ${article.cover.pos ?? "object-center"}`}
        />
      </div>
      <div className="flex flex-1 flex-col p-6 max-[600px]:p-5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <CategoryChip category={article.category} />
          <DraftChip article={article} />
          <Meta article={article} />
        </div>
        <h3 className="mt-3 t-title-lg transition-colors group-hover:text-accentink">{article.title}</h3>
        <p className="mt-2.5 flex-1 t-secondary [display:-webkit-box] [-webkit-box-orient:vertical] [-webkit-line-clamp:2] overflow-hidden">{article.dek}</p>
        <div className="mt-5 flex items-center justify-between gap-3 border-t border-hair pt-4">
          <span className="t-chip">Reviewed by {article.reviewer}</span>
          <span className="inline-flex items-center gap-1.5 t-chip text-accentink">
            Read
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-[3px]" />
          </span>
        </div>
      </div>
    </a>
  );
}
