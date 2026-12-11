"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Reveal from "./Reveal";
import { Wrap, Section, Label } from "./Shared";
import { ArrowRight, Check } from "./ui";
import { useRegion } from "@/context/region.context";
import { hiddenInRegion } from "@/lib/region-features";
import { articlesFor, formatDate, relatedArticles, type Article } from "@/lib/blog-data";
import { ArticleCard, AuthorLine, Byline, CategoryChip, CtaBand, DraftChip } from "./blog-ui";
import { ShareBar } from "./ShareBar";

/* ============================================================
   ARTICLE  ·  /blog/[slug] — editorial header with sharing,
   a 720px reading column (18px / 1.75), the booking CTA after
   the second section, key takeaways, numbered references, the
   medical disclaimer, tags and sharing again, then a dark CTA
   band and "You may also like". Product CTAs respect the
   visitor's region.
   ============================================================ */

const TAG = "inline-flex items-center rounded-full border border-hair-strong bg-white px-3.5 py-1.5 t-chip transition-colors hover:border-brand/55 hover:bg-[#ecf7ee]";

export function BlogArticle({ article }: { article: Article }) {
  const { country } = useRegion();
  const router = useRouter();
  /* the route is static for both regions; an article the visitor's region does not offer
     (DNA Decoder / MedMatch pieces in the USA, India-only pieces) sends them to the index */
  const offered = articlesFor(country).some((a) => a.slug === article.slug);
  useEffect(() => {
    if (!offered) router.replace("/blog");
  }, [offered, router]);
  const ctaHidden = hiddenInRegion(article.cta.href, country);
  const related = relatedArticles(article, articlesFor(country), 3);
  if (!offered) return null;

  return (
    <>
      {/* header */}
      <Section className="!pb-0">
        <Wrap>
          <Reveal className="mx-auto max-w-[720px]">
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/blog" className="group inline-flex items-center gap-1.5 t-eyebrow text-ink-2 transition-colors hover:text-accentink">
              <ArrowRight className="h-3.5 w-3.5 -scale-x-100 transition-transform duration-200 group-hover:-translate-x-[3px]" />
              All stories
            </a>
            <div className="mt-6 flex flex-wrap items-center gap-2">
              <CategoryChip category={article.category} asLink />
              <DraftChip article={article} />
            </div>
            <h1 className="mt-4 t-h1 font-48 max-[600px]:font-36">{article.title}</h1>
            <p className="mt-5 t-lead">{article.dek}</p>
            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-hair pt-6">
              <AuthorLine />
              <Byline reviewer={article.reviewer} />
              <span className="inline-flex flex-wrap items-center gap-x-2 t-caption">
                <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time>
                {article.updatedAt && (
                  <>
                    <span aria-hidden>·</span>
                    <span>
                      Updated <time dateTime={article.updatedAt}>{formatDate(article.updatedAt)}</time>
                    </span>
                  </>
                )}
                <span aria-hidden>·</span>
                <span>{article.readMinutes} min read</span>
              </span>
            </div>
            <ShareBar title={article.title} dek={article.dek} compact className="mt-5" />
          </Reveal>
          <Reveal variant="image" className="mx-auto mt-12 max-w-[960px] max-[600px]:mt-8">
            <figure className="relative aspect-[2/1] overflow-hidden rounded-[28px] border border-hair-strong bg-card-2 max-[600px]:aspect-[4/3] max-[600px]:rounded-[20px]">
              <img src={article.cover.src} alt={article.cover.alt} className={`absolute inset-0 h-full w-full object-cover ${article.cover.pos ?? "object-center"}`} />
            </figure>
          </Reveal>
        </Wrap>
      </Section>

      {/* body */}
      <Section className="!pt-14 max-[600px]:!pt-10">
        <Wrap>
          <article className="mx-auto max-w-[720px]">
            {article.sections.flatMap((s, i) => {
              const section = (
                <Reveal key={s.h} as="section" className={i === 0 ? "" : "mt-12"}>
                  <h2 className="t-h3">{s.h}</h2>
                  {s.paras.map((p, j) => (
                    <p key={j} className="mt-4 font-18 leading-[1.75] tracking-[-.005em] text-ink-2">
                      {p}
                    </p>
                  ))}
                </Reveal>
              );
              // booking CTA mid-article, after the second section (not where the region hides the product)
              return i === 1 && !ctaHidden
                ? [
                    section,
                    <Reveal key="cta-mid" className="mt-12">
                      <CtaBand article={article} />
                    </Reveal>,
                  ]
                : [section];
            })}

            {/* takeaways */}
            <Reveal className="mt-14">
              <div className="rounded-[24px] border border-hair-strong bg-card-2 p-8 max-[600px]:p-6">
                <Label>Key takeaways</Label>
                <ul className="mt-5 grid gap-4">
                  {article.takeaways.map((t) => (
                    <li key={t} className="flex items-start gap-3">
                      <span aria-hidden className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-optimal-tint text-accentink">
                        <Check className="h-[14px] w-[14px]" />
                      </span>
                      <span className="t-body">{t}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>

            {/* references */}
            {article.references.length > 0 && (
              <Reveal as="section" id="references" aria-labelledby="references-h" className="mt-12 border-t border-hair pt-8">
                <h2 id="references-h" className="t-title-lg">
                  References
                </h2>
                <ol className="mt-5 grid list-decimal gap-3 pl-5 t-secondary marker:font-medium marker:text-ink-3">
                  {article.references.map((r) => (
                    <li key={r.href}>
                      <a href={r.href} target="_blank" rel="noopener noreferrer" className="font-medium text-ink-2 underline decoration-hair-strong underline-offset-[3px] transition-colors hover:text-accentink hover:decoration-current">
                        {r.label}
                      </a>
                      <span className="text-ink-3"> — {r.source}</span>
                    </li>
                  ))}
                </ol>
              </Reveal>
            )}

            {/* medical disclaimer */}
            <p className="mt-8 t-caption">
              This article is general information reviewed by {article.reviewer}. It is not a diagnosis or medical advice. Always discuss your results and any changes to your care with
              your own physician.
            </p>

            {/* tags + share again */}
            <div className="mt-10 flex flex-wrap items-center justify-between gap-5 border-t border-hair pt-6">
              <ul className="flex flex-wrap gap-2" aria-label="Tags">
                {article.tags.map((t) => (
                  <li key={t}>
                    <a href={`/blog/?q=${encodeURIComponent(t)}`} className={TAG}>
                      {t}
                    </a>
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap items-center gap-3">
                <span className="t-eyebrow text-ink-2">Share this article</span>
                <ShareBar title={article.title} dek={article.dek} compact />
              </div>
            </div>
          </article>
        </Wrap>
      </Section>

      {/* CTA band */}
      {!ctaHidden && (
        <section className="bg-[linear-gradient(160deg,#123527_0%,#0A1F16_100%)] py-[96px] max-[900px]:py-[72px] max-[600px]:py-14">
          <Wrap>
            <Reveal className="mx-auto max-w-[720px] text-center">
              <Label className="!text-brand-bright">Put this to use</Label>
              <h2 className="mt-4 t-h3 text-white">{article.linksTo.blurb}</h2>
              <p className="mx-auto mt-4 max-w-[520px] t-lead text-white/90">
                Physician-authorized, with plain-language results you can actually read and hand to your own doctor.
              </p>
              <a href={article.cta.href} className="btn-primary mt-8 px-7 py-3.5">
                {article.cta.label}
                <ArrowRight className="h-4 w-4" />
              </a>
            </Reveal>
          </Wrap>
        </section>
      )}

      {/* you may also like: stays white so the page runs cleanly into the white footer */}
      {related.length > 0 && (
        <Section className={ctaHidden ? "border-t border-hair" : ""}>
          <Wrap>
            <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-4">
              <div>
                <Label>Keep reading</Label>
                <h2 className="mt-3 t-h3">You may also like</h2>
              </div>
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
              <a href="/blog" className="group inline-flex items-center gap-1.5 t-label text-accentink">
                All stories
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-[3px]" />
              </a>
            </Reveal>
            <div className="grid gap-6 md:grid-cols-3">
              {related.map((a, i) => (
                <Reveal key={a.slug} delay={i * 60}>
                  <ArticleCard article={a} />
                </Reveal>
              ))}
            </div>
          </Wrap>
        </Section>
      )}
    </>
  );
}
