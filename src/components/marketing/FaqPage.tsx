"use client";

import { useEffect, useMemo, useState } from "react";
import { useRegion, type Country } from "@/context/region.context";
import { hiddenInRegion } from "@/lib/region-features";
import { useSelectedCity } from "@/lib/city";
import Reveal from "./Reveal";
import {
  DNA_FAQS,
  DNA_FAQS_US,
  DNA_FAQS_ON_PAGE,
  HOME_FAQS_US,
  INDIA_CITY_FAQS,
  LOCATION_FAQS_US,
  MEDMATCH_FAQS,
  MEDMATCH_FAQS_US,
  MEDMATCH_FAQS_ON_PAGE,
  MYHEALTH_FAQS_IN,
  MYHEALTH_FAQS_ON_PAGE,
  MYHEALTH_FAQS_US,
  YODAARA_FAQS,
  YODAARA_FAQS_US,
  YODAARA_FAQS_ON_PAGE,
  type FaqItem,
} from "@/lib/faq-data";
import { Wrap, Section, Label } from "./Shared";
import { ArrowRight, Chevron } from "./ui";

/* ============================================================
   FAQs (/faqs): the general questions from the India spec plus the
   DNA Decoder questions that do not fit on its page, behind topic
   filters; single-column accordion with a contact band underneath.
   A #dna-decoder, #medmatch, #yodaara or #myhealth hash opens the page on that filter;
   the My Health questions follow the visitor's region.
   ============================================================ */

const FAQS: readonly [string, string][] = [
  [
    "How do I book a test?",
    "Search for the test or package you need, add it to your cart, choose home collection or a nearby lab, and pick a time that works for you.",
  ],
  ["Is home collection free?", "Yes, included on every booking, no minimum order value."],
  [
    "How do I get my reports?",
    "Reports are sent to your account and on WhatsApp, usually within 6 hours for routine tests.",
  ],
  [
    "Do I need to fast before my test?",
    "Depends on the test. Fasting requirements are shown clearly on the test page.",
  ],
  [
    "Can I book for a family member?",
    "Yes. Add family members under My Family and Friends, then book on their behalf.",
  ],
  [
    "What if I need to reschedule?",
    "Reschedule up to 2 hours before your slot, free of charge, from your Orders page.",
  ],
  [
    "Do some tests need a doctor's prescription?",
    "A small number require a prescription by law. Upload it during checkout.",
  ],
  ["Can I customize a package?", "Yes. Add or remove specific tests from any package."],
  ["Is my data safe?", "Yes. All results are encrypted, reviewed only by the authorizing physician."],
];

type Topic = { key: string; label: string; items: readonly FaqItem[] };
/* the header's city pill names collection centres; the sheet's city FAQs are per city, so the two
   Hyderabad centres fold into Hyderabad */
const faqCityFor = (serviceCity: string): string => (serviceCity === "Ameerpet (HQ)" || serviceCity === "Miyapur" ? "Hyderabad" : serviceCity);
const INDIA_FAQ_CITIES = INDIA_CITY_FAQS.map((c) => c.city);
const indiaCityItems = (city: string) => INDIA_CITY_FAQS.find((c) => c.city === city)?.items ?? INDIA_CITY_FAQS[0].items;

const topicsFor = (country: Country, city: string): readonly Topic[] => {
  /* the USA reads the SEO sheet's sets; India keeps its own */
  const us = country === "USA";
  return ([
    { key: "general", label: "General", items: us ? HOME_FAQS_US : FAQS.map(([q, a]) => ({ q, a })) },
    { key: "dna-decoder", label: "DNA Decoder", items: (us ? DNA_FAQS_US : DNA_FAQS).slice(DNA_FAQS_ON_PAGE) },
    { key: "medmatch", label: "MedMatch", items: (us ? MEDMATCH_FAQS_US : MEDMATCH_FAQS).slice(MEDMATCH_FAQS_ON_PAGE) },
    /* India: the full Yodaara list (the page shows all of it too); USA: the questions past its first five */
    { key: "yodaara", label: "Yodaara", items: us ? YODAARA_FAQS_US.slice(YODAARA_FAQS_ON_PAGE) : YODAARA_FAQS },
    { key: "myhealth", label: "My Health", items: (us ? MYHEALTH_FAQS_US : MYHEALTH_FAQS_IN).slice(MYHEALTH_FAQS_ON_PAGE) },
    /* Locations: the USA lists all six states; India shows one city at a time (the sheet's ten questions repeat per city) */
    { key: "locations", label: "Locations", items: us ? LOCATION_FAQS_US.flatMap((st) => st.items) : indiaCityItems(city) },
  ] as readonly Topic[]).filter((t) => !((t.key === "dna-decoder" && hiddenInRegion("/dna-decoder", country)) || (t.key === "medmatch" && hiddenInRegion("/medmatch", country)))); // topics follow the region's product list
};
const TOPIC_KEYS = ["general", "dna-decoder", "medmatch", "yodaara", "myhealth", "locations"];
const topicFromHash = () => {
  if (typeof window === "undefined") return "all";
  const h = window.location.hash.replace(/^#/, "");
  return TOPIC_KEYS.includes(h) ? h : "all";
};

function FaqRow({ q, a, open, onToggle }: { q: string; a: string; open: boolean; onToggle: () => void }) {
  return (
    <div className="border-b border-hair-strong">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-4 py-6 text-left"
      >
        <span className="t-title-sm">{q}</span>
        <Chevron className={`h-5 w-5 shrink-0 text-ink-2 transition-transform duration-[250ms] ${open ? "rotate-180" : ""}`} />
      </button>
      <div className={`grid transition-[grid-template-rows] duration-[300ms] ease-[cubic-bezier(.22,.7,.3,1)] ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
        <div className="overflow-hidden">
          <p className="max-w-[720px] pb-7 t-body">{a}</p>
        </div>
      </div>
    </div>
  );
}

export function FaqPage() {
  const [open, setOpen] = useState(0);
  const [topic, setTopic] = useState("all");
  // the hash decides the opening filter; it is only readable on the client
  useEffect(() => {
    setTopic(topicFromHash());
  }, []);
  const choose = (key: string) => {
    setTopic(key);
    setOpen(0);
    window.history.replaceState(null, "", key === "all" ? window.location.pathname : `#${key}`);
  };
  const { country } = useRegion();
  /* India's Locations topic follows the header's city until the visitor picks another city here */
  const serviceCity = useSelectedCity();
  const [pickedCity, setPickedCity] = useState<string | null>(null);
  const city = pickedCity ?? faqCityFor(serviceCity);
  const TOPICS = useMemo(() => topicsFor(country, city), [country, city]);
  const items: readonly FaqItem[] = topic === "all" ? TOPICS.flatMap((t) => t.items) : (TOPICS.find((t) => t.key === topic)?.items ?? []);
  /* FAQPage schema for the region's questions; region is client-side, so the script is rendered here */
  const jsonLd = useMemo(
    () =>
      JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: TOPICS.flatMap((t) => t.items).map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
          }).replace(/</g, "\\u003c"),
    [TOPICS],
  );
  return (
    <>
      {jsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />}
      <Section className="!pb-0">
        <Wrap>
          <Reveal className="mx-auto max-w-[640px] text-center">
            <Label>FAQs</Label>
            <h1 className="mt-[18px] t-h1 font-56 max-[600px]:font-40">
              Questions, answered plainly.
            </h1>
            <p className="mx-auto mt-5 max-w-[520px] t-lead">
              Booking, reports, fasting, rescheduling and everything in between.
            </p>
          </Reveal>
        </Wrap>
      </Section>
      <Section className="!pt-12">
        <Wrap>
          {/* topic filters */}
          <div className="mx-auto mb-8 flex max-w-[820px] flex-wrap gap-2" role="tablist" aria-label="FAQ topics">
            {[{ key: "all", label: "All" }, ...TOPICS].map((t) => {
              const on = topic === t.key;
              return (
                <button
                  key={t.key}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => choose(t.key)}
                  className={`rounded-full border px-4 py-2 font-14 font-medium transition-colors ${on ? "border-accentink bg-accentink text-white" : "border-hair-strong bg-white text-ink hover:bg-[#ecf7ee]"}`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
          {topic === "locations" && country === "India" && (
            <div className="mx-auto -mt-3 mb-8 flex max-w-[820px] flex-wrap items-center gap-2" role="tablist" aria-label="City">
              <span className="mr-1 t-caption">City</span>
              {INDIA_FAQ_CITIES.map((c) => {
                const on = city === c;
                return (
                  <button
                    key={c}
                    type="button"
                    role="tab"
                    aria-selected={on}
                    data-city={c}
                    onClick={() => {
                      setPickedCity(c);
                      setOpen(0);
                    }}
                    className={`rounded-full border px-3.5 py-1.5 font-13 font-medium transition-colors ${on ? "border-ink bg-ink text-white" : "border-hair-strong bg-white text-ink-2 hover:bg-[#f3f6f3]"}`}
                  >
                    {c}
                  </button>
                );
              })}
            </div>
          )}
          <div className="mx-auto max-w-[820px] border-t border-hair-strong">
            {items.map((f, i) => (
              /* keyed by position too: "Do I need a referral?" is asked under DNA Decoder, MedMatch and Yodaara alike */
              <FaqRow key={`${i}-${f.q}`} q={f.q} a={f.a} open={open === i} onToggle={() => setOpen(open === i ? -1 : i)} />
            ))}
          </div>
          <Reveal className="mx-auto mt-14 max-w-[820px]">
            <div className="flex flex-wrap items-center justify-between gap-6 rounded-[28px] bg-[linear-gradient(135deg,#133024_0%,#0A1812_100%)] px-10 py-9 text-white max-[600px]:px-6">
              <div className="max-w-[480px]">
                <h2 className="t-title-lg text-white">Still have a question?</h2>
                <p className="mt-2 t-secondary text-white/90">
                  {/* USA: email only until there is a US number (6 Nov 2026) */}
                  {country === "USA" ? "Write to talktome@mryoda.com and we'll get back to you." : "Call +91 9135 353 535, 7 AM to 9 PM, all days, or write to talktome@mryoda.com."}
                </p>
              </div>
              <a
                href="/about#contact"
                className="btn-primary shrink-0 px-7 py-3.5"
              >
                Contact us <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </Reveal>
        </Wrap>
      </Section>
    </>
  );
}
