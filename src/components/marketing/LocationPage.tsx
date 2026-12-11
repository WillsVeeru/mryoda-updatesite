"use client";

import Reveal from "./Reveal";
import { Wrap, Section, SectionHead } from "./Shared";
import { ArrowRight, Check, Home, Pin } from "./ui";
import { useCart } from "./CartProvider";
import { useRegion } from "@/context/region.context";
import { CoverageChecker } from "./CoverageChecker";
import { HomeFaq } from "./HomeFaq";
import { TESTS, getPrice, type ShopTest } from "@/lib/shop-data";
import type { MetroLocation } from "@/lib/locations-data";

/* ============================================================
   City landing page (/locations/*): one component, three metros.
   Hero, ways to test, featured tests with region-aware prices,
   service area ZIP chips, the shared coverage checker pre-filled
   with the metro's sample ZIP, then a closing CTA to /shop-tests.
   ============================================================ */

const HERO_CHIPS = ["60+ panels", "Results in 24-48 hours", "HSA/FSA eligible"] as const;

function LocationHero({ loc, pending = false }: { loc: MetroLocation; pending?: boolean }) {
  return (
    <section className="pt-4 max-[600px]:pt-3">
      <Wrap>
        <Reveal>
          <div className="relative overflow-hidden rounded-[32px] bg-[linear-gradient(160deg,#123527_0%,#0A1F16_100%)] px-14 py-20 text-white shadow-[0_30px_70px_-45px_rgba(13,56,43,.5)] max-[900px]:px-9 max-[900px]:py-16 max-[600px]:rounded-[24px] max-[600px]:px-6 max-[600px]:py-12">
            {/* soft brand glow, top right */}
            <div
              aria-hidden
              className="pointer-events-none absolute -right-32 -top-40 h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(77,183,72,.28),transparent_65%)]"
            />
            <div className="relative max-w-[680px]">
              <span className="block font-12 font-semibold uppercase tracking-[.14em] text-brand-bright">
                Locations · {loc.metro}
              </span>
              <h1 className="font-56 mt-5 font-semibold leading-[1.05] tracking-[-.03em] text-white max-[600px]:font-40">
                {loc.h1}
              </h1>
              <p className="mt-6 max-w-[600px] font-18 leading-[1.6] tracking-[-.012em] text-white/80">{loc.intro}</p>
              <div className="mt-7 flex flex-wrap gap-2.5">
                {(pending ? ["Two yearly visits", "The full panel each time", "Home or lab collection"] : HERO_CHIPS).map((chip) => (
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
                  href={pending ? "/membership" : "/shop-tests"}
                  className="inline-flex items-center gap-2.5 rounded-full bg-white px-7 py-3.5 font-15 font-semibold text-ink transition-colors hover:bg-[#e9efe7]"
                >
                  {pending ? "View membership" : "Browse tests"} <ArrowRight className="h-4 w-4" />
                </a>
                <a
                  href="#coverage"
                  className="inline-flex items-center gap-2 rounded-full border border-white/25 px-7 py-3.5 font-15 font-semibold text-white transition-colors hover:bg-white/10"
                >
                  Check my ZIP
                </a>
              </div>
            </div>
          </div>
        </Reveal>
      </Wrap>
    </section>
  );
}

function WaysToTest({ loc }: { loc: MetroLocation }) {
  const both = loc.homeDraw && (loc.walkIn || Boolean(loc.walkInNote));
  return (
    <Section>
      <Wrap>
        <SectionHead
          eyebrow={`How it works in ${loc.metro}`}
          title={both ? "Two ways to give a sample." : "Testing that comes to you."}
        >
          Book online in minutes. Fasting instructions, reminders and results all live in your account.
        </SectionHead>
        <div className={`grid gap-6 ${both ? "grid-cols-2 max-[900px]:grid-cols-1" : "grid-cols-1 max-w-[720px]"}`}>
          {loc.homeDraw && (
            <Reveal className="h-full">
              <div className="flex h-full flex-col rounded-[28px] border border-hair-strong bg-white p-8 max-[600px]:p-6">
                <span className="grid h-12 w-12 place-items-center rounded-full bg-brand/10 text-accentink">
                  <Home className="h-5 w-5" />
                </span>
                <h3 className="font-24 mt-5 font-semibold tracking-[-.02em]">Home draw</h3>
                <p className="mt-2.5 font-15 leading-[1.55] text-muted">{loc.homeDrawNote}</p>
              </div>
            </Reveal>
          )}
          {(loc.walkIn || loc.walkInNote) && (
            <Reveal delay={80} className="h-full">
              <div className={`flex h-full flex-col rounded-[28px] border border-hair-strong p-8 max-[600px]:p-6 ${loc.walkIn ? "bg-white" : "border-dashed bg-card-2"}`}>
                <span className={`grid h-12 w-12 place-items-center rounded-full ${loc.walkIn ? "bg-brand/10 text-accentink" : "bg-ink/5 text-muted"}`}>
                  <Pin className="h-5 w-5" />
                </span>
                <h3 className="font-24 mt-5 font-semibold tracking-[-.02em]">
                  Walk-in collection
                  {!loc.walkIn && <span className="ml-3 align-middle rounded-full bg-ink/8 px-3 py-1 font-12 font-semibold text-muted">Planned</span>}
                </h3>
                <p className="mt-2.5 font-15 leading-[1.55] text-muted">{loc.walkInNote}</p>
                {loc.hub && (
                  <div className="mt-5 rounded-[14px] bg-card-2 p-4">
                    <p className="font-14 font-semibold text-ink">{loc.hub.name}</p>
                    <p className="mt-1 font-13 leading-[1.5] text-muted">{loc.hub.address}</p>
                    <p className="mt-1 font-13 text-muted">{loc.hub.hours}</p>
                  </div>
                )}
              </div>
            </Reveal>
          )}
        </div>
        <Reveal delay={120}>
          <p className="mt-8 flex items-start gap-2.5 font-15 leading-[1.55] text-muted">
            <Pin className="mt-0.5 h-[18px] w-[18px] shrink-0 text-accentink" />
            <span>
              {loc.serviceArea}{" "}
              <a href="#coverage" className="font-semibold text-accentink hover:opacity-75">
                Check your ZIP below{loc.sampleZip ? `, e.g. ${loc.sampleZip}` : ""}.
              </a>
            </span>
          </p>
        </Reveal>
      </Wrap>
    </Section>
  );
}

function FeaturedTestCard({ test, delay }: { test: ShopTest; delay: number }) {
  const { country } = useRegion();
  const { add, openDrawer } = useCart();
  const { price, was } = getPrice(test, country);
  return (
    <Reveal delay={delay} className="h-full">
      <article className="group relative flex h-full flex-col rounded-[24px] border border-hair-strong bg-white px-6 pb-6 pt-5 transition-[border-color,transform,box-shadow] duration-200 ease-[cubic-bezier(.22,.7,.3,1)] hover:-translate-y-[3px] hover:border-[#d6d9d1] hover:shadow-[0_28px_56px_-30px_rgba(10,23,18,.42)] max-[600px]:px-5 max-[600px]:pb-5">
        <h3 className="font-20 font-semibold leading-[1.2] tracking-[-.02em] text-ink">
          {/* stretched link: the whole card opens the test page; Book Now sits above it */}
          <a href={test.href} className="transition-colors after:absolute after:inset-0 after:content-[''] group-hover:text-accentink">
            {test.consumerName ?? test.name}
          </a>
        </h3>
        <p className="mt-2.5 line-clamp-2 font-15 leading-[1.45] text-muted">{test.desc}</p>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="whitespace-nowrap rounded-full bg-card-2 px-3 py-1.5 font-12 font-semibold text-ink-2">
            {test.markers.length} {test.markers.length === 1 ? "marker" : "markers"}
          </span>
          <span className="whitespace-nowrap rounded-full bg-card-2 px-3 py-1.5 font-12 font-semibold text-ink-2">
            Results in 24-48hrs
          </span>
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

function FeaturedTests({ loc }: { loc: MetroLocation }) {
  const featured = loc.featuredSlugs
    .map((slug) => TESTS.find((t) => t.slug === slug))
    .filter((t): t is ShopTest => Boolean(t));
  return (
    <Section tint line>
      <Wrap>
        <SectionHead
          eyebrow="Popular panels"
          title={`What ${loc.metro} books most.`}
          action={
            <a href="/shop-tests" className="group inline-flex items-center gap-1.5 font-15 font-semibold text-accentink">
              See all tests <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-[3px]" />
            </a>
          }
        >
          Transparent pricing, physician-authorized, and every result explained in plain words.
        </SectionHead>
        <div className="grid grid-cols-3 items-start gap-6 max-[1100px]:grid-cols-2 max-[600px]:grid-cols-1">
          {featured.map((t, i) => (
            <FeaturedTestCard key={t.slug} test={t} delay={(i % 3) * 55} />
          ))}
        </div>
      </Wrap>
    </Section>
  );
}

/* Chip list of every ZIP the coverage checker recognizes for this metro.
   It renders from the same locations-data `coverage` array the checker
   reads, so the page and the checker cannot drift apart. */
function ServiceAreaZips({ loc }: { loc: MetroLocation }) {
  return (
    <Section>
      <Wrap>
        <SectionHead eyebrow="Service area" title="Service area ZIP codes.">
          Home draws are booked by ZIP. These are the {loc.metro} codes we cover today, the same list the checker below
          runs on.
        </SectionHead>
        <Reveal>
          <ul className="flex flex-wrap gap-2.5">
            {loc.coverage.map((c) => (
              <li key={c.code}>
                <span
                  title={c.area}
                  className="inline-flex items-center rounded-full border border-hair-strong bg-white px-4 py-2 font-14 font-semibold text-ink-2 tabular-nums"
                >
                  {c.code}
                </span>
              </li>
            ))}
          </ul>
        </Reveal>
        {loc.coverageNote && (
          <Reveal delay={80}>
            <p className="mt-6 flex items-start gap-2.5 font-14 leading-[1.55] text-muted">
              <Home className="mt-0.5 h-4 w-4 shrink-0 text-accentink" />
              {loc.coverageNote}
            </p>
          </Reveal>
        )}
      </Wrap>
    </Section>
  );
}

function ClosingCta({ loc }: { loc: MetroLocation }) {
  return (
    <Section>
      <Wrap>
        <Reveal>
          <div className="relative overflow-hidden rounded-[32px] bg-[linear-gradient(160deg,#123527_0%,#0A1F16_100%)] px-14 py-16 text-center text-white shadow-[0_30px_70px_-45px_rgba(13,56,43,.5)] max-[600px]:rounded-[24px] max-[600px]:px-6 max-[600px]:py-12">
            <div
              aria-hidden
              className="pointer-events-none absolute -left-28 -bottom-40 h-[380px] w-[380px] rounded-full bg-[radial-gradient(circle,rgba(77,183,72,.24),transparent_65%)]"
            />
            <div className="relative mx-auto max-w-[560px]">
              <h2 className="font-40 text-white">Ready to test in {loc.metro}?</h2>
              <p className="mt-4 font-18 leading-[1.6] text-white/75">
                Pick a panel, book a slot, and get results you can actually understand.
              </p>
              <a
                href="/shop-tests"
                className="mt-8 inline-flex items-center gap-2.5 rounded-full bg-white px-8 py-4 font-16 font-semibold text-ink transition-colors hover:bg-[#e9efe7]"
              >
                Browse all tests <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </Reveal>
      </Wrap>
    </Section>
  );
}

export function LocationPage({ location }: { location: MetroLocation }) {
  const { country } = useRegion();
  if (country === "USA") return <>
    <LocationHero loc={{ ...location, h1: `USA membership in ${location.metro}`, intro: "Collection availability is checked for the recipient’s address. Current service areas, centres and appointment details are awaiting verification." }} pending />
    <CoverageChecker heading="Check the recipient’s ZIP" />
  </>;
  return (
    <>
      <LocationHero loc={location} />
      <WaysToTest loc={location} />
      <FeaturedTests loc={location} />
      <ServiceAreaZips loc={location} />
      <CoverageChecker defaultZip={location.sampleZip} heading={`Check your ${location.metro} ZIP.`} />
      {location.faqs && location.faqs.length > 0 && <HomeFaq items={location.faqs} moreHref="/faqs#locations" compact />}
      <ClosingCta loc={location} />
    </>
  );
}
