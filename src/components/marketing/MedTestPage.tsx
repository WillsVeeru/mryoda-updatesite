"use client";

import { useCart } from "./CartProvider";
import { useRegion } from "@/context/region.context";
import { Wrap, Section } from "./Shared";
import { Check, ArrowRight } from "./ui";
import Reveal from "./Reveal";
import { medmatchPrice, type PgxTest, PGX_CATALOG_TESTS } from "@/lib/medmatch-data";
import { geneticSample, sampleNoteFor } from "@/lib/region-features";
import { doctorListingHref } from "@/lib/care-links";

/* Detail page for a single MedMatch PGx panel, in the light pastel-medical
   MedMatch style. Reached from the /medmatch test menu "View details" button. */
export function MedTestPage({ test }: { test: PgxTest }) {
  const { add } = useCart();
  const { country } = useRegion();
  const { list, member } = medmatchPrice(test, country);
  const d = test.detail;
  /* the four tests after this one in catalog order (wrapping), so every page suggests different neighbours */
  const idx = PGX_CATALOG_TESTS.findIndex((t) => t.slug === test.slug);
  const related = [...PGX_CATALOG_TESTS.slice(idx + 1), ...PGX_CATALOG_TESTS.slice(0, Math.max(idx, 0))].filter((t) => t.slug !== test.slug).slice(0, 4);

  return (
    <>
      {/* hero */}
      <section className="bg-[#F3F6F3] pb-16 pt-6 max-[600px]:pb-12">
        <Wrap>
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 font-13 text-muted-2">
            <a href="/medmatch" className="transition-colors hover:text-ink">MedMatch</a>
            <span aria-hidden>/</span>
            <a href="/medmatch#panels" className="transition-colors hover:text-ink">Panels</a>
            <span aria-hidden>/</span>
            <span className="text-ink-2">{test.name}</span>
          </nav>
          <div className="mt-9 grid grid-cols-[1.1fr_1fr] items-start gap-14 max-[1100px]:gap-10 max-[900px]:grid-cols-1">
            {/* copy */}
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-white/70 px-3.5 py-1.5 font-12 font-semibold uppercase tracking-[.12em] text-[#123527]/70 backdrop-blur-sm">
                <span className="h-1.5 w-1.5 rounded-full bg-[#3E8F63]" /> MedMatch · Pharmacogenomics
              </span>
              <h1 className="mt-5 font-48 font-semibold leading-[1.05] tracking-[-.03em] text-ink max-[600px]:font-36">{test.name}</h1>
              <div className="mt-5 flex flex-wrap items-center gap-2">
                {[test.genes, test.turnaround, geneticSample(country, "medmatch").kit].map((c) => (
                  <span key={c} className="rounded-full border border-[#123527]/12 bg-white/60 px-3 py-1.5 font-13 font-semibold text-[#123527]/75">
                    {c}
                  </span>
                ))}
              </div>
              <p className="mt-6 max-w-[540px] font-18 leading-[1.55] text-muted tracking-[-.01em]">{d.intro}</p>
              <div className="mt-7 flex items-baseline gap-3">
                <span className="font-48 font-semibold tracking-[-.03em] text-ink tabular-nums max-[600px]:font-40">{member}</span>
                <span className="font-20 text-muted-2 line-through tabular-nums">{list}</span>
                <span className="rounded-full bg-brand/10 px-2.5 py-1 font-13 font-semibold text-accentink">Member price</span>
              </div>
              <div className="mt-7 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => add(`medmatch:${test.slug}`)}
                  className="btn-primary px-8 py-4 font-16 active:translate-y-px"
                >
                  Book now
                </button>
                {/* a full-page link on purpose, so the route loader shows like everywhere else */}
                {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
                <a
                  href="/medmatch-tests"
                  className="rounded-full border border-[#123527]/20 bg-white/60 px-7 py-4 font-16 font-semibold text-[#123527] transition-colors hover:bg-white/90"
                >
                  See all panels
                </a>
                {country === "India" && <a href={doctorListingHref()} className="rounded-full border border-[#123527]/20 bg-white/60 px-7 py-4 font-16 font-semibold text-[#123527] transition-colors hover:bg-white/90">Discuss with a doctor</a>}
              </div>
              <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 font-13 font-semibold text-[#123527]/70">
                {["Physician authorized and reviewed", "Encrypted, private results", country === "India" ? "Prepaid home kit" : "HSA / FSA eligible"].map((t) => (
                  <span key={t} className="inline-flex items-center gap-2"><span className="h-[5px] w-[5px] rounded-full bg-[#3E8F63]" /> {t}</span>
                ))}
              </div>
            </div>
            {/* what it looks at */}
            <div className="relative overflow-hidden rounded-[24px] bg-emerald p-9 text-white max-[600px]:p-6">
              <div aria-hidden className="pointer-events-none absolute -right-16 -top-16 h-[240px] w-[240px] rounded-full bg-[#35B34A]/25 blur-[80px]" />
              <div className="relative">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-20 font-semibold text-white">What it looks at</h2>
                  <span className="rounded-full border border-white/20 bg-white/10 px-2.5 py-1 font-12 font-semibold text-white/80">{test.genes}</span>
                </div>
                <ul className="mt-6 grid gap-3.5">
                  {d.covers.map((c) => (
                    <li key={c} className="flex items-start gap-3 font-15 leading-snug text-white/85">
                      <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-white/12 text-brand-bright">
                        <Check className="h-3 w-3" />
                      </span>
                      {c}
                    </li>
                  ))}
                </ul>
                <p className="mt-6 border-t border-white/10 pt-5 font-13 leading-[1.6] text-[#9cbcab]">{sampleNoteFor(d.note, country)}</p>
              </div>
            </div>
          </div>
        </Wrap>
      </section>

      {/* who it is for */}
      <Section id="who">
        <Wrap>
          <div className="grid grid-cols-[1fr_1.1fr] items-center gap-14 max-[1100px]:gap-10 max-[900px]:grid-cols-1">
            <div>
              <span className="font-12 font-semibold uppercase tracking-[.12em] text-muted-2">Who it is for</span>
              <h2 className="mt-2 font-36 font-semibold leading-[1.1] tracking-[-.03em] text-ink max-[600px]:font-30">Worth it if</h2>
              <p className="mt-4 max-w-[440px] font-16 leading-[1.6] text-muted">
                Pharmacogenomics is one input for your care team, not a diagnosis. Never start, stop or change a medicine on your own.
              </p>
            </div>
            <ul className="grid gap-3.5">
              {d.forYou.map((t) => (
                <Reveal key={t}>
                  <li className="flex items-start gap-4 rounded-[18px] bg-[#F1F4F2] p-5 max-[600px]:p-4">
                    <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-white text-accentink">
                      <Check className="h-4 w-4" />
                    </span>
                    <span className="font-16 leading-snug text-ink-2">{t}</span>
                  </li>
                </Reveal>
              ))}
            </ul>
          </div>
        </Wrap>
      </Section>

      {/* other panels */}
      <Section tint>
        <Wrap>
          <Reveal className="mb-9 flex items-end justify-between gap-6 max-[600px]:flex-col max-[600px]:items-start max-[600px]:gap-4">
            <div>
              <span className="font-12 font-semibold uppercase tracking-[.12em] text-muted-2">Keep exploring</span>
              <h2 className="mt-2 font-36 font-semibold leading-[1.1] tracking-[-.03em] text-ink max-[600px]:font-30">Other panels</h2>
            </div>
            {/* a full-page link on purpose, so the route loader shows like everywhere else */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a
              href="/medmatch-tests"
              className="inline-flex shrink-0 items-center gap-2 rounded-full border border-hair-strong bg-white px-5 py-2.5 font-14 font-semibold text-ink transition-colors hover:border-brand/55 hover:bg-[#ecf7ee]"
            >
              View all <ArrowRight className="h-4 w-4" />
            </a>
          </Reveal>
          <div className="grid grid-cols-4 gap-5 max-[900px]:grid-cols-2 max-[600px]:grid-cols-1">
            {related.map((t) => {
              const rp = medmatchPrice(t, country);
              return (
                <Reveal key={t.slug} className="h-full">
                  <a
                    href={t.href}
                    className="group flex h-full flex-col rounded-[20px] border border-hair-strong bg-white p-6 transition-[border-color,transform,box-shadow] duration-200 ease-[cubic-bezier(.22,.7,.3,1)] hover:-translate-y-[3px] hover:border-[#d6d9d1] hover:shadow-[0_24px_50px_-28px_rgba(10,23,18,.45)]"
                  >
                    <h3 className="font-16 font-semibold leading-snug tracking-[-.01em] text-ink transition-colors group-hover:text-accentink">{t.name}</h3>
                    <p className="mt-1.5 font-12 text-muted-2">{t.genes}</p>
                    <div className="mt-auto flex items-baseline gap-2 pt-6">
                      <span className="font-18 font-semibold tracking-[-.02em] text-ink tabular-nums">{rp.member}</span>
                      <span className="font-13 text-muted-2 line-through tabular-nums">{rp.list}</span>
                    </div>
                  </a>
                </Reveal>
              );
            })}
          </div>
        </Wrap>
      </Section>
    </>
  );
}
