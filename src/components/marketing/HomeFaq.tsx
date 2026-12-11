"use client";

import { useState } from "react";
import Reveal from "./Reveal";
import { ArrowRight, Chevron } from "./ui";
import { Wrap, Section, Label } from "./Shared";
import { HOME_FAQS_US } from "@/lib/faq-data";

/* ---------- Home FAQ: five region-specific questions, the rest live on /faqs ---------- */
export type HomeFaqItem = { q: string; a: string };

export const FAQ_HOME_IN: readonly HomeFaqItem[] = [
  {
    q: "How do I book a full body checkup in Hyderabad?",
    a: "Book a full body checkup in Hyderabad online in a few clicks. Pick a package covering 60+ parameters, choose a home sample collection slot, and get your complete health report digitally.",
  },
  {
    q: "What does a fever test package in Hyderabad include?",
    a: "A fever test package in Hyderabad covers dengue, malaria, typhoid, and a Complete Blood Count (CBC) to identify the exact cause of unexplained fever, without leaving home.",
  },
  {
    q: "How can I book a diabetes test in Hyderabad?",
    a: "Book a diabetes test in Hyderabad covering HbA1c and fasting blood sugar. Since diabetes often shows no early symptoms, this test helps catch it before complications develop.",
  },
  {
    q: "When should I book a thyroid test in Hyderabad?",
    a: "Tired, gaining weight, or sleeping poorly? Don’t blame stress. Book a thyroid test in Hyderabad (TSH, T3, T4) to get clear, accurate answers about your thyroid health.",
  },
  {
    q: "What is included in a heart checkup in Hyderabad?",
    a: "A heart checkup in Hyderabad includes a lipid profile and ECG to assess cardiac risk factors early, since heart disease can build up silently over years without symptoms.",
  },
];

export const FAQ_HOME_US: readonly HomeFaqItem[] = HOME_FAQS_US;

/* Two columns: the heading and the link to the full FAQ page stay put on the left while
   the questions open one at a time on the right. Stacks under 1000px. */
/* `compact` matches the 40px section-heading scale used on inner pages; the home keeps the large display size */
export function HomeFaq({ items, moreHref = "/faqs", compact = false }: { items: readonly HomeFaqItem[]; moreHref?: string; compact?: boolean }) {
  const [open, setOpen] = useState<number | null>(null);
  /* compact (inner pages): centred head, the accordion beneath, the link to the full page last */
  if (compact) {
    return (
      <Section id="faqs" className="bg-white">
        <Wrap>
          <div className="mx-auto mb-[var(--head-gap)] max-w-[720px] text-center">
            <Reveal variant="fade">
              <Label>FAQ</Label>
            </Reveal>
            <Reveal as="h2" variant="words" className="mt-4 t-h2">
              Frequently asked questions
            </Reveal>
          </div>
          <div className="mx-auto max-w-[860px]">
        <Reveal className="border-t border-hair-strong">
          {items.map((item, i) => {
            const isOpen = open === i;
            return (
              <div key={item.q} className="border-b border-hair-strong">
                <h3 className="m-0">
                  <button
                    type="button"
                    onClick={() => setOpen(isOpen ? null : i)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center gap-6 py-6 text-left max-[600px]:gap-4 max-[600px]:py-5"
                  >
                    <span className="t-title-sm">{item.q}</span>
                    <Chevron className={`ml-auto h-5 w-5 shrink-0 transition-transform duration-[250ms] ${isOpen ? "rotate-180 text-ink" : "text-ink-3"}`} />
                  </button>
                </h3>
                <div className={`grid transition-[grid-template-rows] duration-[320ms] ease-[cubic-bezier(.22,.7,.3,1)] ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                  <div className="overflow-hidden">
                    <p className="max-w-[680px] pb-7 pr-12 t-body max-[600px]:pr-0">{item.a}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </Reveal>
          </div>
          <Reveal delay={120} className="mt-12 text-center max-[600px]:mt-9">
            <a
                  href={moreHref}
                  className="btn-secondary"
                >
                  More frequently asked questions <ArrowRight className="h-4 w-4" />
                </a>
          </Reveal>
        </Wrap>
      </Section>
    );
  }
  return (
    <Section id="faqs" className="bg-white !py-[clamp(88px,8.5vw,128px)]">
      <Wrap>
        <div className="grid grid-cols-[minmax(0,4fr)_minmax(0,8fr)] gap-x-[clamp(48px,6vw,112px)] gap-y-10 max-[1000px]:grid-cols-1">
          <div className="relative">
            <div className="sticky top-[132px] max-[1000px]:static">
              <Reveal variant="fade">
                <Label>FAQ</Label>
              </Reveal>
              <Reveal as="h2" variant="words" className="mt-5 font-64 font-semibold leading-[.98] tracking-[-.045em] text-ink max-[600px]:font-40">
                Frequently asked questions
              </Reveal>
              <Reveal delay={120} className="mt-9 max-[1000px]:mt-7">
                <a
                  href={moreHref}
                  className="inline-flex items-center gap-2.5 whitespace-nowrap rounded-full border border-hair-strong bg-white px-7 py-3.5 text-(length:--clamp-15) font-semibold text-ink transition-colors hover:bg-[#ecf7ee] min-[1001px]:max-[1100px]:px-5 min-[1001px]:max-[1100px]:text-(length:--clamp-14)"
                >
                  More frequently asked questions <ArrowRight className="h-4 w-4" />
                </a>
              </Reveal>
            </div>
          </div>
          <Reveal className="border-t border-hair-strong">
            {items.map((item, i) => {
              const isOpen = open === i;
              return (
                <div key={item.q} className="border-b border-hair-strong">
                  <h3 className="m-0">
                    <button
                      type="button"
                      onClick={() => setOpen(isOpen ? null : i)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center gap-6 py-6 text-left max-[600px]:gap-4 max-[600px]:py-5"
                    >
                      <span className="t-title-sm">{item.q}</span>
                      <Chevron className={`ml-auto h-5 w-5 shrink-0 transition-transform duration-[250ms] ${isOpen ? "rotate-180 text-ink" : "text-ink-3"}`} />
                    </button>
                  </h3>
                  <div className={`grid transition-[grid-template-rows] duration-[320ms] ease-[cubic-bezier(.22,.7,.3,1)] ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                    <div className="overflow-hidden">
                      <p className="max-w-[680px] pb-7 pr-12 t-body max-[600px]:pr-0">{item.a}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </Reveal>
        </div>
      </Wrap>
    </Section>
  );
}
