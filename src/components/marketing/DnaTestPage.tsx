"use client";

import { useState } from "react";
import { useCart } from "./CartProvider";
import { useRegion } from "@/context/region.context";
import { Wrap, Section, Label, Dot } from "./Shared";
import { Check, Plus, ArrowRight } from "./ui";
import Reveal from "./Reveal";
import { getDnaPrice, savePct, type DnaProduct, type Tone, DNA_CATALOG_PRODUCTS } from "@/lib/dna-data";
import { DNA_ICONS } from "./dna-visuals";
import { geneticSample, sampleNoteFor } from "@/lib/region-features";
import { doctorListingHref } from "@/lib/care-links";

const TONE_DOT: Record<Tone, string> = { optimal: "bg-optimal", fine: "bg-fine", attention: "bg-attention" };
const TONE_TEXT: Record<Tone, string> = { optimal: "text-accentink", fine: "text-fine", attention: "text-attention" };

function IconBadge({ slug, className = "" }: { slug: string; className?: string }) {
  const v = DNA_ICONS[slug];
  if (!v) return null;
  return (
    <span className={`grid place-items-center rounded-2xl ${className}`} style={{ backgroundColor: v.bg }}>
      <svg viewBox="0 0 24 24" fill="none" stroke={v.tone} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="h-7 w-7">
        {v.icon}
      </svg>
    </span>
  );
}

export function DnaTestPage({ product }: { product: DnaProduct }) {
  const { add } = useCart();
  const { country } = useRegion();
  const [open, setOpen] = useState(-1);
  const { price, was } = getDnaPrice(product, country);
  const d = product.detail;
  const related = DNA_CATALOG_PRODUCTS.filter((p) => p.slug !== product.slug).slice(0, 4);

  return (
    <>
      {/* ---- hero ---- */}
      <section className="pb-20 pt-10 max-[600px]:pb-14 max-[600px]:pt-6">
        <Wrap>
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 font-13 text-muted-2">
            <a href="/dna-decoder" className="transition-colors hover:text-ink">DNA Decoder</a>
            <span aria-hidden>/</span>
            <span className="text-ink-2">{product.name}</span>
          </nav>
          <div className="mt-10 grid grid-cols-[1.1fr_1fr] items-start gap-16 max-[1100px]:gap-10 max-[900px]:grid-cols-1">
            {/* copy */}
            <div>
              <div className="flex items-center gap-4">
                <IconBadge slug={product.slug} className="h-12 w-12" />
                <Label>{product.kicker}</Label>
              </div>
              <h1 className="mt-5 font-56 font-semibold leading-[1.04] tracking-[-.03em] max-[600px]:font-40">{product.name}</h1>
              <div className="mt-5 flex flex-wrap items-center gap-2">
                {[product.genes, product.turnaround, country === "India" ? geneticSample(country, "dna").kit : "Home saliva kit"].map((c) => (
                  <span key={c} className="rounded-full border border-hair-strong bg-white px-3 py-1.5 font-13 font-semibold text-ink-2">
                    {c}
                  </span>
                ))}
              </div>
              <p className="mt-6 max-w-[540px] font-18 leading-[1.55] text-muted tracking-[-.01em]">{d.intro}</p>
              <div className="mt-7 flex items-baseline gap-3">
                <span className="font-48 font-semibold tracking-[-.03em] text-ink tabular-nums max-[600px]:font-40">{price}</span>
                <span className="font-20 text-muted-2 line-through tabular-nums">{was}</span>
                <span className="rounded-full bg-brand/10 px-2.5 py-1 font-13 font-semibold text-accentink">Save {savePct(price, was)}%</span>
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => add(`dna:${product.slug}`)}
                  className="btn-primary rounded-xl px-8 py-4 font-16 active:translate-y-px"
                >
                  Book now
                </button>
                {/* a full-page link on purpose, so the route loader shows like everywhere else */}
                {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
                <a
                  href="/dna-tests"
                  className="rounded-xl border border-hair-strong bg-white px-7 py-4 font-16 font-semibold text-ink transition-colors hover:bg-[#ecf7ee]"
                >
                  See all DNA tests
                </a>
                {country === "India" && <a href={doctorListingHref()} className="rounded-xl border border-hair-strong bg-white px-7 py-4 font-16 font-semibold text-ink transition-colors hover:bg-[#ecf7ee]">Discuss with a doctor</a>}
              </div>
              <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 font-13 font-semibold text-ink-2">
                {["Physician reviewed", "Encrypted, private results", country === "India" ? "Genetic counsellor support" : "HSA / FSA eligible"].map((t) => (
                  <span key={t} className="inline-flex items-center gap-2"><Dot /> {t}</span>
                ))}
              </div>
            </div>
            {/* what it reveals */}
            <div className="relative overflow-hidden rounded-[24px] bg-emerald p-9 max-[600px]:p-6">
              <div aria-hidden className="pointer-events-none absolute -right-16 -top-16 h-[240px] w-[240px] rounded-full bg-[#35B34A]/25 blur-[80px]" />
              <div className="relative">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-20 font-semibold text-white">{d.coversTitle}</h2>
                  <span className="rounded-full border border-white/20 bg-white/10 px-2.5 py-1 font-12 font-semibold text-white/80">{product.genes}</span>
                </div>
                <ul className="mt-6 grid gap-5">
                  {d.covers.map((c) => (
                    <li key={c.group} className="flex items-start gap-3">
                      <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-white/12 text-brand-bright">
                        <Check className="h-3 w-3" />
                      </span>
                      <span>
                        <span className="block font-15 font-semibold text-white">{c.group}</span>
                        <span className="mt-1 block font-14 leading-[1.5] text-[#a7c4b5]">{c.note}</span>
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="mt-6 border-t border-white/10 pt-5 font-13 leading-[1.6] text-[#9cbcab]">{sampleNoteFor(d.sampleNote, country)}</p>
              </div>
            </div>
          </div>
        </Wrap>
      </section>

      {/* ---- sample report preview + who it is for ---- */}
      <Section tint>
        <Wrap>
          <div className="grid grid-cols-[1fr_1fr] gap-6 max-[900px]:grid-cols-1">
            {/* preview */}
            <Reveal>
              <div className="rounded-[24px] border border-hair-strong bg-white p-8 max-[600px]:p-6">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <span className="font-12 font-semibold uppercase tracking-[.12em] text-muted-2">Sample report</span>
                    <h2 className="mt-1.5 font-24 font-semibold tracking-[-.02em] text-ink">A look at your results</h2>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-brand/10 px-3 py-1.5 font-12 font-semibold text-accentink">
                    <span className="h-1.5 w-1.5 rounded-full bg-brand" /> Physician reviewed
                  </span>
                </div>
                <ul className="mt-6 grid gap-3.5">
                  {d.findings.map((f) => (
                    <li key={f.label} className="flex items-center justify-between gap-3 border-t border-hair pt-3.5 first:border-t-0 first:pt-0">
                      <span className="inline-flex items-center gap-2.5 font-15 font-medium text-ink">
                        <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${TONE_DOT[f.tone]}`} />
                        {f.label}
                      </span>
                      <span className={`shrink-0 font-14 font-semibold ${TONE_TEXT[f.tone]}`}>{f.value}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-6 rounded-xl bg-card-2 p-4 font-13 leading-[1.6] text-ink-2">
                  A sample of the plain-language report you receive. Every result is reviewed by a physician, yours to keep, and written to hand to your doctor. It is a risk signal, not a diagnosis.
                </p>
              </div>
            </Reveal>
            {/* who it is for */}
            <Reveal delay={70}>
              <div className="flex h-full flex-col rounded-[24px] border border-hair-strong bg-white p-8 max-[600px]:p-6">
                <span className="font-12 font-semibold uppercase tracking-[.12em] text-muted-2">Who it is for</span>
                <h2 className="mt-1.5 font-24 font-semibold tracking-[-.02em] text-ink">Worth it if</h2>
                <ul className="mt-6 grid gap-4">
                  {d.forYou.map((t) => (
                    <li key={t} className="flex items-start gap-3 font-16 leading-snug text-ink-2">
                      <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand/10 text-accentink">
                        <Check className="h-3.5 w-3.5" />
                      </span>
                      {t}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto flex items-baseline gap-3 border-t border-hair pt-6">
                  <span className="font-32 font-semibold tracking-[-.03em] text-ink tabular-nums">{price}</span>
                  <span className="font-16 text-muted-2 line-through tabular-nums">{was}</span>
                  <button
                    type="button"
                    onClick={() => add(`dna:${product.slug}`)}
                    className="btn-primary ml-auto px-6 py-3 active:translate-y-px"
                  >
                    Book now
                  </button>
                </div>
              </div>
            </Reveal>
          </div>
        </Wrap>
      </Section>

      {/* ---- FAQ ---- */}
      <Section>
        <Wrap>
          <Reveal className="mb-10">
            <Label>Questions</Label>
            <h2 className="font-40 mt-[18px]">Good to know</h2>
          </Reveal>
          <Reveal>
            {d.faqs.map((f, i) => {
              const isOpen = open === i;
              return (
                <div key={f.q} className="border-b border-hair-strong">
                  <button
                    type="button"
                    onClick={() => setOpen(isOpen ? -1 : i)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center gap-5 px-1 py-[26px] text-left font-16 font-semibold tracking-[-.015em] text-ink"
                  >
                    {f.q}
                    <Plus className={`ml-auto h-5 w-5 shrink-0 text-muted transition-transform duration-[250ms] ${isOpen ? "rotate-45" : ""}`} />
                  </button>
                  <div className={`grid transition-[grid-template-rows] duration-[320ms] ease-[cubic-bezier(.22,.7,.3,1)] ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                    <div className="overflow-hidden">
                      <div className="max-w-[760px] px-1 pb-7 pr-10 font-16 leading-[1.6] text-ink-2">{f.a}</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </Reveal>
        </Wrap>
      </Section>

      {/* ---- related DNA tests ---- */}
      <Section tint>
        <Wrap>
          <Reveal className="mb-10 flex items-end justify-between gap-6 max-[600px]:flex-col max-[600px]:items-start max-[600px]:gap-5">
            <div>
              <Label>Keep exploring</Label>
              <h2 className="font-40 mt-[18px]">Other DNA tests</h2>
            </div>
            {/* a full-page link on purpose, so the route loader shows like everywhere else */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a
              href="/dna-tests"
              className="inline-flex shrink-0 items-center gap-2 rounded-full border border-hair-strong bg-white px-5 py-2.5 font-14 font-semibold text-ink transition-colors hover:border-brand/55 hover:bg-[#ecf7ee] max-[600px]:px-4"
            >
              View all <ArrowRight className="h-4 w-4" />
            </a>
          </Reveal>
          <div className="grid grid-cols-4 gap-6 max-[900px]:grid-cols-2 max-[600px]:grid-cols-1">
            {related.map((p, i) => {
              const rp = getDnaPrice(p, country);
              return (
                <Reveal key={p.slug} delay={(i % 4) * 55} className="h-full">
                  <article className="group relative flex h-full flex-col rounded-[22px] border border-hair-strong bg-white p-7 transition-[border-color,transform,box-shadow] duration-200 ease-[cubic-bezier(.22,.7,.3,1)] hover:-translate-y-[3px] hover:border-[#d6d9d1] hover:shadow-[0_24px_50px_-28px_rgba(10,23,18,.45)] max-[600px]:p-6">
                    <IconBadge slug={p.slug} className="h-11 w-11" />
                    <h3 className="mt-5 font-18 font-semibold tracking-[-.02em] transition-colors group-hover:text-accentink">
                      <a href={p.href} className="after:absolute after:inset-0 after:content-['']">{p.name}</a>
                    </h3>
                    <p className="mt-1.5 font-13 text-muted-2">{p.kicker}</p>
                    <div className="mt-6 flex items-baseline gap-2 border-t border-hair pt-5">
                      <span className="font-22 font-semibold tracking-[-.02em] text-ink tabular-nums">{rp.price}</span>
                      <span className="font-13 text-muted-2 line-through tabular-nums">{rp.was}</span>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </Wrap>
      </Section>
    </>
  );
}
