"use client";

import { useState } from "react";
import Reveal from "./Reveal";
import { Wrap, Section, SectionHead, Label } from "./Shared";
import { ArrowRight, Check, Home, Pin } from "./ui";
import { useCart } from "./CartProvider";
import { CoverageChecker } from "./CoverageChecker";
import { HomeFaq } from "./HomeFaq";
import { TESTS, REGION_META, getPrice, type ShopTest } from "@/lib/shop-data";
import { CENTRES, directionsUrl, telHref } from "@/lib/centres-data";
import { CentresMap } from "./CentresMap";
import type { IndiaCityLocation } from "@/lib/locations-data";

/* ============================================================
   India city landing page (/locations/<city>): the India twin of
   LocationPage.tsx. Hero, the two ways to give a sample, popular
   packages with ₹ prices, the home-collection PIN list, the shared
   coverage checker pre-filled with the city's sample PIN, the
   walk-in centre, a three-step how-it-works, FAQs, closing CTA.
   Everything renders from the location record, so the prerendered
   (India) HTML carries the full page for crawlers.
   ============================================================ */

const DARK_PANEL =
  "relative overflow-hidden rounded-[32px] bg-[linear-gradient(160deg,#123527_0%,#0A1F16_100%)] text-white shadow-[0_30px_70px_-45px_rgba(13,56,43,.5)] max-[600px]:rounded-[24px]";

const HERO_CHIPS: readonly string[] = [
  `${REGION_META.India.tests} tests`,
  "Free home sample collection",
  "Reports in about 6 hours",
  "NABL-accredited labs",
];

/* "82% off" from the INR pair, the MRP-vs-price framing used on the home cards */
const pctOff = (price: string, was: string) => {
  const p = parseFloat(price.replace(/[^0-9.]/g, ""));
  const w = parseFloat(was.replace(/[^0-9.]/g, ""));
  if (!p || !w || w <= p) return null;
  return `${Math.round(((w - p) / w) * 100)}% off`;
};

const bySlugs = (slugs: readonly string[]) =>
  slugs.map((slug) => TESTS.find((t) => t.slug === slug)).filter((t): t is ShopTest => Boolean(t));

/* ---------- Hero ---------- */
function CityHero({ loc }: { loc: IndiaCityLocation }) {
  return (
    <section className="pt-4 max-[600px]:pt-3">
      <Wrap>
        <Reveal>
          <div className={`${DARK_PANEL} px-14 py-20 max-[900px]:px-9 max-[900px]:py-16 max-[600px]:px-6 max-[600px]:py-12`}>
            <div
              aria-hidden
              className="pointer-events-none absolute -right-32 -top-40 h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(77,183,72,.28),transparent_65%)]"
            />
            <div className="relative max-w-[720px]">
              <span className="block font-12 font-semibold uppercase tracking-[.14em] text-brand-bright">
                Locations · {loc.city}
              </span>
              <h1 className="font-56 mt-5 font-semibold leading-[1.05] tracking-[-.03em] text-white max-[600px]:font-40">{loc.h1}</h1>
              <p className="mt-6 max-w-[620px] font-18 leading-[1.6] tracking-[-.012em] text-white/80">{loc.intro}</p>
              <div className="mt-7 flex flex-wrap gap-2.5">
                {HERO_CHIPS.map((chip) => (
                  <span
                    key={chip}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 font-13 font-semibold text-white/90"
                  >
                    <Check className="h-3.5 w-3.5 text-brand-bright" /> {chip}
                  </span>
                ))}
              </div>
              <div className="mt-9 flex flex-wrap items-center gap-3">
                <a
                  href="/shop-tests"
                  className="inline-flex items-center gap-2.5 rounded-full bg-white px-7 py-3.5 font-15 font-semibold text-ink transition-colors hover:bg-[#e9efe7]"
                >
                  Browse tests <ArrowRight className="h-4 w-4" />
                </a>
                <a
                  href="#coverage"
                  className="inline-flex items-center gap-2 rounded-full border border-white/25 px-7 py-3.5 font-15 font-semibold text-white transition-colors hover:bg-white/10"
                >
                  Check my PIN code
                </a>
              </div>
            </div>
          </div>
        </Reveal>
      </Wrap>
    </section>
  );
}

/* ---------- Two ways to give a sample ---------- */
function WaysToTest({ loc }: { loc: IndiaCityLocation }) {
  const centre = loc.centre;
  return (
    <Section>
      <Wrap>
        <SectionHead eyebrow="Sample collection" title="Two ways to give a sample.">
          Book online in minutes. Fasting instructions, reminders and reports all live in your account and on WhatsApp.
        </SectionHead>
        <div className="grid grid-cols-2 gap-6 max-[900px]:grid-cols-1">
          <Reveal className="h-full">
            <div className="flex h-full flex-col rounded-[28px] border border-hair-strong bg-white p-8 max-[600px]:p-6">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-brand/10 text-accentink">
                <Home className="h-5 w-5" />
              </span>
              <h3 className="font-24 mt-5 font-semibold tracking-[-.02em]">Home sample collection</h3>
              <p className="mt-2.5 font-15 leading-[1.55] text-muted">{loc.homeCollectionNote}</p>
            </div>
          </Reveal>
          <Reveal delay={80} className="h-full">
            <div className="flex h-full flex-col rounded-[28px] border border-hair-strong bg-white p-8 max-[600px]:p-6">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-brand/10 text-accentink">
                <Pin className="h-5 w-5" />
              </span>
              <h3 className="font-24 mt-5 font-semibold tracking-[-.02em]">Walk in at {centre?.area ?? loc.city}</h3>
              <p className="mt-2.5 font-15 leading-[1.55] text-muted">{loc.walkInNote}</p>
              {centre && (
                <div className="mt-5 rounded-[14px] bg-card-2 p-4">
                  <p className="font-14 font-semibold text-ink">{centre.name}</p>
                  <p className="mt-1 font-13 leading-[1.5] text-muted">{centre.address}</p>
                  {centre.hours && <p className="mt-1 font-13 text-muted">{centre.hours}</p>}
                </div>
              )}
            </div>
          </Reveal>
        </div>
        <Reveal delay={120}>
          <p className="mt-8 flex items-start gap-2.5 font-15 leading-[1.55] text-muted">
            <Pin className="mt-0.5 h-[18px] w-[18px] shrink-0 text-accentink" />
            <span>
              {loc.serviceArea}{" "}
              <a href="#coverage" className="font-semibold text-accentink hover:opacity-75">
                Check your PIN code below, e.g. {loc.samplePin}.
              </a>
            </span>
          </p>
        </Reveal>
      </Wrap>
    </Section>
  );
}

/* ---------- Popular packages ---------- */
function FeaturedTestCard({ test, delay }: { test: ShopTest; delay: number }) {
  const { add, openDrawer } = useCart();
  const { price, was } = getPrice(test, "India");
  const off = pctOff(price, was);
  return (
    <Reveal delay={delay} className="h-full">
      <article className="group relative flex h-full flex-col rounded-[24px] border border-hair-strong bg-white px-6 pb-6 pt-5 transition-[border-color,transform,box-shadow] duration-200 ease-[cubic-bezier(.22,.7,.3,1)] hover:-translate-y-[3px] hover:border-[#d6d9d1] hover:shadow-[0_28px_56px_-30px_rgba(10,23,18,.42)] max-[600px]:px-5 max-[600px]:pb-5">
        <h3 className="font-20 font-semibold leading-[1.2] tracking-[-.02em] text-ink">
          {/* stretched link: the whole card opens the test in the drawer; Book Now sits above it */}
          <a href={test.href} className="transition-colors after:absolute after:inset-0 after:content-[''] group-hover:text-accentink">
            {test.consumerName ?? test.name}
          </a>
        </h3>
        {test.clinical && <p className="mt-1.5 font-13 leading-[1.45] text-muted-2">{test.clinical}</p>}
        <p className="mt-2.5 line-clamp-2 font-15 leading-[1.45] text-muted">{test.desc}</p>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="whitespace-nowrap rounded-full bg-card-2 px-3 py-1.5 font-12 font-semibold text-ink-2">
            Reports in {test.reportsIn ?? "6 hours"}
          </span>
          {off && <span className="whitespace-nowrap rounded-full bg-optimal-tint px-3 py-1.5 font-12 font-semibold text-optimal">{off}</span>}
        </div>
        <div className="mt-auto flex items-baseline gap-2.5 pt-4">
          <span className="font-28 font-bold tracking-[-.03em] text-accentink tabular-nums">{price}</span>
          <span className="font-14 text-muted-2 line-through tabular-nums">{was}</span>
        </div>
        <button
          type="button"
          onClick={() => {
            add(`shop:${test.slug}`);
            openDrawer();
          }}
          className="relative z-[1] mt-4 w-full rounded-full bg-brand px-5 py-3.5 font-15 font-semibold text-white transition-colors hover:bg-[#2a9d40] active:translate-y-px"
        >
          Book Now
        </button>
      </article>
    </Reveal>
  );
}

function FeaturedTests({ loc }: { loc: IndiaCityLocation }) {
  const featured = bySlugs(loc.featuredSlugs);
  const more = bySlugs(loc.moreSlugs);
  return (
    <Section id="tests" tint line>
      <Wrap>
        <SectionHead
          eyebrow={`Popular in ${loc.city}`}
          title={`What ${loc.city} books most.`}
          action={
            <a href="/shop-tests" className="group inline-flex items-center gap-1.5 font-15 font-semibold text-accentink">
              See all tests <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-[3px]" />
            </a>
          }
        >
          MRP shown next to our price, NABL-accredited processing, and every report explained in plain words.
        </SectionHead>
        <div className="grid grid-cols-3 items-start gap-6 max-[1100px]:grid-cols-2 max-[600px]:grid-cols-1">
          {featured.map((t, i) => (
            <FeaturedTestCard key={t.slug} test={t} delay={(i % 3) * 55} />
          ))}
        </div>
        {more.length > 0 && (
          <Reveal delay={80} className="mt-12">
            <Label>Also booked often in {loc.city}</Label>
            <ul className="mt-4 flex flex-wrap gap-2.5">
              {more.map((t) => (
                <li key={t.slug}>
                  <a
                    href={t.href}
                    className="inline-flex items-center gap-2 rounded-full border border-hair-strong bg-white px-4 py-2 font-14 font-semibold text-ink transition-colors hover:border-brand/55 hover:text-accentink"
                  >
                    {t.name}
                    <span className="font-13 font-semibold text-accentink tabular-nums">{getPrice(t, "India").price}</span>
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>
        )}
      </Wrap>
    </Section>
  );
}

/* ---------- Home collection PINs ----------
   Renders from the same `coverage` array the checker reads, so the page and the
   checker cannot drift apart. */
function ServiceAreaPins({ loc }: { loc: IndiaCityLocation }) {
  return (
    <Section>
      <Wrap>
        <SectionHead eyebrow="Service area" title={`Home sample collection across ${loc.city}.`}>
          Home visits are booked by PIN code. These are the {loc.city} codes we cover today, the same list the checker below runs
          on.
        </SectionHead>
        <Reveal>
          <ul className="flex flex-wrap gap-2.5">
            {loc.coverage.map((c) => (
              <li key={c.code}>
                <span
                  title={c.kind === "hub" ? `${c.area}: walk-in collection nearby` : `${c.area}: home sample collection`}
                  className="inline-flex items-center gap-2 rounded-full border border-hair-strong bg-white px-4 py-2 font-14 font-semibold text-ink-2"
                >
                  {c.area.replace(new RegExp(`, ${loc.city}$`), "")}
                  <span className="text-muted-2 tabular-nums">{c.code}</span>
                </span>
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={80}>
          <p className="mt-6 flex items-start gap-2.5 font-14 leading-[1.55] text-muted">
            <Home className="mt-0.5 h-4 w-4 shrink-0 text-accentink" />
            Not on the list yet? Type your PIN code below and we will tell you the moment home collection reaches your area.
          </p>
        </Reveal>
      </Wrap>
    </Section>
  );
}

/* ---------- The walk-in centre ---------- */
function CentreSection({ loc }: { loc: IndiaCityLocation }) {
  const centre = loc.centre;
  const b = loc.business;
  /* the map's selected pin, as on the Diagnostics Centres page: clicking a pin opens
     its popup (address + Directions); the popup's close button clears it */
  const [activeId, setActiveId] = useState<string | null>(null);
  const toggle = (id: string | null) => setActiveId((prev) => (id !== null && prev === id ? null : id));
  if (!centre) return null;
  const title = centre.area ? `Walk in at ${centre.name}, ${centre.area}.` : `Walk in at ${centre.name}.`;
  return (
    <Section id="centre" line>
      <Wrap>
        <SectionHead eyebrow="Diagnostics centre" title={title}>
          Prefer to come to us? The centre is open {b.hoursLabel}. Call ahead if you want to check anything before you come.
        </SectionHead>
        {/* card beside the map on wide screens; below 1100px the card sits above the map.
            The card's own two columns (details beside the address) need about 640px of
            card, so they follow the card's width via a container query rather than the
            viewport: a 500px card beside the map stacks, a full-width card at 1024 does not */}
        <div className="grid grid-cols-[1.05fr_1fr] gap-6 max-[1100px]:grid-cols-1">
          <Reveal className="@container">
            <article className="grid grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] gap-10 rounded-[28px] border border-hair-strong bg-white p-8 @max-[640px]:grid-cols-1 @max-[640px]:gap-7 max-[600px]:p-6">
              <div>
                <span className="grid h-12 w-12 place-items-center rounded-full bg-brand/10 text-accentink">
                  <Pin className="h-5 w-5" />
                </span>
                <h3 className="font-24 mt-5 font-semibold tracking-[-.02em]">{centre.name}</h3>
                <p className="mt-2 font-16 leading-[1.55] text-muted">
                  {b.streetAddress}
                  <br />
                  {b.locality}, {b.region} {b.postalCode}
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <a
                    href={telHref(centre.phone)}
                    className="inline-flex items-center gap-2.5 rounded-full bg-emerald px-6 py-3 font-15 font-semibold text-white transition-colors hover:bg-[#124a35]"
                  >
                    Call now
                  </a>
                  <a
                    href={directionsUrl(centre)}
                    target="_blank"
                    rel="noopener"
                    className="group inline-flex items-center gap-2 rounded-full border border-hair-strong bg-white px-6 py-3 font-15 font-semibold text-ink transition-colors hover:border-brand/55 hover:bg-[#ecf7ee]"
                  >
                    Directions <ArrowRight className="h-4 w-4 -rotate-45 transition-transform duration-200 group-hover:translate-x-[2px]" />
                  </a>
                </div>
              </div>
              <dl className="grid content-start gap-4 border-l border-hair pl-10 font-15 @max-[640px]:border-l-0 @max-[640px]:border-t @max-[640px]:pl-0 @max-[640px]:pt-6">
                <div>
                  <dt className="font-13 font-semibold uppercase tracking-[.12em] text-muted-2">Phone</dt>
                  <dd className="mt-1 font-semibold text-ink">
                    <a href={telHref(centre.phone)} className="transition-colors hover:text-accentink">
                      {centre.phone}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="font-13 font-semibold uppercase tracking-[.12em] text-muted-2">Hours</dt>
                  <dd className="mt-1 font-semibold text-ink">{b.hoursLabel}</dd>
                </div>
                <div>
                  <dt className="font-13 font-semibold uppercase tracking-[.12em] text-muted-2">Email</dt>
                  <dd className="mt-1 font-semibold text-ink">
                    <a href={`mailto:${b.email}`} className="transition-colors hover:text-accentink">
                      {b.email}
                    </a>
                  </dd>
                </div>
              </dl>
            </article>
          </Reveal>
          {/* the same styled map the Diagnostics Centres page uses, showing this city's centres */}
          <div className="min-h-[380px] max-[900px]:min-h-[300px]">
            <CentresMap centres={CENTRES.filter((c) => c.city === centre.city)} activeId={activeId} onSelect={toggle} className="h-full min-h-[380px] max-[900px]:min-h-[300px]" />
          </div>
        </div>
      </Wrap>
    </Section>
  );
}

/* ---------- How it works, in India terms ---------- */
const STEPS: readonly { title: string; body: string }[] = [
  {
    title: "Book online",
    body: "Pick a test or package, choose home collection or a walk-in at Ameerpet, and select a slot. Prices and fasting instructions are shown before you pay.",
  },
  {
    title: "Give your sample",
    body: "A trained phlebotomist comes to your door with a sealed, single-use kit, or you walk into our centre during opening hours. The draw takes a few minutes.",
  },
  {
    title: "Reports in about 6 hours",
    body: "Routine reports reach your account and WhatsApp in about 6 hours, with every marker explained in plain language.",
  },
];

function HowItWorks({ loc }: { loc: IndiaCityLocation }) {
  return (
    <Section tint line>
      <Wrap>
        <SectionHead
          eyebrow={`How it works in ${loc.city}`}
          title="Three steps, from booking to report."
          action={
            <a href="/how-it-works" className="group inline-flex items-center gap-1.5 font-15 font-semibold text-accentink">
              See how it works <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-[3px]" />
            </a>
          }
        />
        <ol className="grid grid-cols-3 gap-6 max-[900px]:grid-cols-1">
          {STEPS.map((s, i) => (
            <Reveal key={s.title} as="li" delay={i * 70} className="h-full">
              <div className="flex h-full flex-col rounded-[24px] border border-hair-strong bg-white p-7 max-[600px]:p-6">
                <span aria-hidden className="block select-none font-48 font-bold leading-none tracking-[-.04em] text-emerald/15">
                  0{i + 1}
                </span>
                <h3 className="font-22 mt-4 font-semibold tracking-[-.02em] text-ink">{s.title}</h3>
                <p className="mt-2.5 font-15 leading-[1.6] text-muted">{s.body}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </Wrap>
    </Section>
  );
}

/* ---------- Closing CTA ---------- */
function ClosingCta({ loc }: { loc: IndiaCityLocation }) {
  return (
    <Section>
      <Wrap>
        <Reveal>
          <div className={`${DARK_PANEL} px-14 py-16 text-center max-[600px]:px-6 max-[600px]:py-12`}>
            <div
              aria-hidden
              className="pointer-events-none absolute -left-28 -bottom-40 h-[380px] w-[380px] rounded-full bg-[radial-gradient(circle,rgba(77,183,72,.24),transparent_65%)]"
            />
            <div className="relative mx-auto max-w-[560px]">
              <h2 className="font-40 text-white">Ready to book a test in {loc.city}?</h2>
              <p className="mt-4 font-18 leading-[1.6] text-white/75">
                Pick a package, choose a home collection slot, and get a report you can actually read.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <a
                  href="/shop-tests"
                  className="inline-flex items-center gap-2.5 rounded-full bg-white px-8 py-4 font-16 font-semibold text-ink transition-colors hover:bg-[#e9efe7]"
                >
                  Browse all tests <ArrowRight className="h-4 w-4" />
                </a>
                <a
                  href="/centres"
                  className="inline-flex items-center gap-2 rounded-full border border-white/25 px-7 py-4 font-16 font-semibold text-white transition-colors hover:bg-white/10"
                >
                  Find our centre
                </a>
              </div>
            </div>
          </div>
        </Reveal>
      </Wrap>
    </Section>
  );
}

export function CityPageIndia({ location }: { location: IndiaCityLocation }) {
  return (
    <>
      <CityHero loc={location} />
      <WaysToTest loc={location} />
      <FeaturedTests loc={location} />
      <ServiceAreaPins loc={location} />
      <CoverageChecker defaultZip={location.samplePin} heading={`Check your ${location.city} PIN code.`} />
      <CentreSection loc={location} />
      <HowItWorks loc={location} />
      <HomeFaq items={location.faqs} compact />
      <ClosingCta loc={location} />
    </>
  );
}
