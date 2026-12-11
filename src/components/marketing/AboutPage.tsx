"use client";

import Reveal from "./Reveal";
import { Wrap, Section, SectionHead } from "./Shared";
import { ArrowRight, Pin } from "./ui";
import { LeadershipGrid } from "./LeadershipTeam";
import { CITY_ART, useSelectedCity } from "@/lib/city";

/* ============================================================
   About (/about): why Mr Yoda exists, the lab behind it, the
   frustration it fixes, the wider product family, and how to
   reach us. Dark photo hero, then alternating light / dark /
   tinted bands, closing on a shop CTA panel.
   ============================================================ */

const DARK_GRADIENT = "bg-[linear-gradient(160deg,#123527_0%,#0A1F16_100%)]";

/* ---------- S1 · Why we exist: full-bleed hero under the header ---------- */
function AboutHero() {
  const city = useSelectedCity();
  const cityArt = CITY_ART[city];
  return (
    <section className="relative isolate -mt-[5rem] flex min-h-[88svh] flex-col overflow-hidden bg-[#0A1F16] text-white max-[600px]:-mt-[4.75rem]">
      <picture>
        <source media="(max-width: 600px)" srcSet={cityArt.heroMobile} />
        <img
          src={cityArt.hero}
          sizes="100vw"
          alt={cityArt.alt}
          fetchPriority="high"
          className="absolute inset-0 -z-10 h-full w-full object-cover object-center max-[600px]:object-[62%_center]"
        />
      </picture>
      {/* emerald scrims: left wash for the copy, base wash for the fold */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(7,26,18,.88)_0%,rgba(7,26,18,.62)_46%,rgba(7,26,18,.2)_78%,rgba(7,26,18,.34)_100%)]"
      />
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-56 bg-[linear-gradient(0deg,rgba(7,26,18,.9),transparent)]" />

      <Wrap className="flex w-full flex-1 flex-col pb-16 pt-[170px] max-[900px]:pt-[140px] max-[600px]:pb-12 max-[600px]:pt-[120px]">
        <Reveal className="my-auto max-w-[720px]">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 t-eyebrow text-brand-bright backdrop-blur-md">
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-brand-bright" /> About Mr Yoda
          </span>
          <h1 className="mt-6 t-h1 font-56 text-white [text-shadow:0_2px_28px_rgba(0,0,0,.45)] max-[600px]:font-40">
            We built Mr. Yoda because getting tested shouldn&rsquo;t be complicated.
          </h1>
          <p className="mt-6 max-w-[620px] t-lead text-white/90 [text-shadow:0_1px_14px_rgba(0,0,0,.4)]">
            Mr. Yoda runs on the same lab infrastructure trusted by hospitals and physicians across India.
            NABL-accredited processing, doctor-reviewed results, and reports built to be read by you, not just your
            doctor.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <a
              href="/shop-tests"
              className="inline-flex items-center gap-2.5 rounded-full bg-white px-7 py-3.5 font-15 font-semibold text-[#0A1F16] transition-colors hover:bg-[#ecf7ee]"
            >
              Explore tests <ArrowRight className="h-4 w-4" />
            </a>
            <a href="/membership" className="btn-secondary-dark px-7 py-3.5 font-semibold">
              See memberships
            </a>
            <a
              href="#contact"
              className="btn-secondary-dark px-7 py-3.5 font-semibold"
            >
              Contact us
            </a>
          </div>
        </Reveal>
      </Wrap>
    </section>
  );
}

/* ---------- S2 · The lab behind every order ---------- */
const LAB_PROOF: readonly [string, string][] = [
  ["NABL", "Accredited processing"],
  ["Doctor-reviewed", "Every result, before it reaches you"],
  ["Plain English", "Reports built to be read by you"],
];

function LabSection() {
  return (
    <Section>
      <Wrap>
        <div className="grid grid-cols-[1fr_1.15fr] items-start gap-16 max-[900px]:grid-cols-1 max-[900px]:gap-8">
          <Reveal>
            <span className="block t-eyebrow">The lab</span>
            <h2 className="mt-[18px] t-h2">The same lab your hospital trusts.</h2>
          </Reveal>
          <Reveal delay={90}>
            <p className="t-lead">
              Every test on this platform is processed on the same lab infrastructure trusted by hospitals and
              physicians across India, with NABL-accredited processing at every step.
            </p>
            <p className="mt-5 t-lead">
              The same quality standards. The same turnaround. The only difference is who placed the order: you.
            </p>
          </Reveal>
        </div>
        <div className="mt-14 grid grid-cols-3 gap-4 max-[760px]:grid-cols-1">
          {LAB_PROOF.map(([big, small], i) => (
            <Reveal key={big} delay={i * 80} className="h-full">
              <div className="h-full rounded-[24px] border border-hair-strong bg-white p-7">
                <div className="t-h3">{big}</div>
                <p className="mt-1.5 t-secondary">{small}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Wrap>
    </Section>
  );
}

/* ---------- S3 · Why we built this: dark band ---------- */
const FIXES = [
  "Booking a routine checkup meant losing half a day",
  "Decoding a report meant a follow-up call to someone who could explain it",
  "Knowing which test to even ask for meant guessing",
] as const;

function WhySection() {
  return (
    <Section className={`${DARK_GRADIENT} text-white`}>
      <Wrap>
        <div className="grid grid-cols-2 items-center gap-16 max-[900px]:grid-cols-1 max-[900px]:gap-10">
          <Reveal>
            <span className="block t-eyebrow text-brand-bright">Why we built this</span>
            <h2 className="mt-[18px] t-h2 text-white">It started with a simple frustration.</h2>
            <p className="mt-6 t-lead text-white/90">
              Booking a routine checkup meant losing half a day, decoding a report meant a follow-up call to someone
              who could explain it, and knowing which test to even ask for meant guessing.
            </p>
            <p className="mt-4 t-lead text-white/90">
              Mr. Yoda fixes each of those, one at a time.
            </p>
          </Reveal>
          <Reveal delay={110}>
            <div className="rounded-[28px] border border-white/12 bg-white/[.06] p-8 shadow-[0_30px_70px_-45px_rgba(0,0,0,.8)] backdrop-blur-sm max-[600px]:p-6">
              <span className="t-eyebrow text-brand-bright">What we fixed</span>
              <ol className="mt-6 grid gap-5">
                {FIXES.map((step, i) => (
                  <li key={step} className="flex items-center gap-4">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-bright/15 t-chip tabular-nums text-brand-bright">
                      0{i + 1}
                    </span>
                    <span className="t-label text-white">{step}.</span>
                  </li>
                ))}
              </ol>
              <p className="mt-7 border-t border-white/10 pt-6 t-secondary text-white/85">
                Two minutes to book. A phlebotomist at your door. A report you can actually read.
              </p>
            </div>
          </Reveal>
        </div>
      </Wrap>
    </Section>
  );
}

/* ---------- S4 · Where we operate ---------- */
function CoverageSection() {
  return (
    <Section tint line>
      <Wrap>
        <SectionHead eyebrow="Where we are" title="Home collection and partner labs across India.">
          Today we operate through home collection and partner labs across India, with dedicated programs for genetic
          testing through DNA Decoder, medication matching through MedMatch, and developmental health through Yodaara.
          Prefer to walk in?{" "}
          <a href="/centres" className="font-semibold text-accentink underline decoration-accentink/30 underline-offset-4 hover:decoration-accentink">
            Find a centre near you
          </a>
          , or see{" "}
          <a href="/locations/hyderabad" className="font-semibold text-accentink underline decoration-accentink/30 underline-offset-4 hover:decoration-accentink">
            what we offer in Hyderabad
          </a>
          .
        </SectionHead>
        <div className="grid grid-cols-3 gap-4 max-[760px]:grid-cols-1">
          {(["Free home collection", "Partner labs in your city", "Reports in about 6 hours"] as const).map((item, i) => (
            <Reveal key={item} delay={i * 80} className="h-full">
              <div className="flex h-full items-center gap-4 rounded-[24px] border border-hair-strong bg-white p-6">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-emerald/10 text-accentink">
                  <Pin className="h-5 w-5" />
                </span>
                <div className="t-title-sm">{item}</div>
              </div>
            </Reveal>
          ))}
        </div>
      </Wrap>
    </Section>
  );
}

/* ---------- S4b · Leadership ---------- */
function LeadershipSection() {
  return (
    <Section line>
      <Wrap>
        <SectionHead eyebrow="Our leadership team" title="The people behind Mr. Yoda.">
          Healthcare, technology and operations leaders working to make diagnostics more accessible, reliable and
          patient-focused.
        </SectionHead>
        <LeadershipGrid />
      </Wrap>
    </Section>
  );
}

/* ---------- S5 · The wider product family ---------- */
const PRODUCTS: readonly { name: string; href: string; desc: string }[] = [
  {
    name: "DNA Decoder",
    href: "/dna-decoder",
    desc: "Genetic testing for disease risk, medication response and carrier status.",
  },
  {
    name: "MedMatch",
    href: "/medmatch",
    desc: "Reads how your body processes common medications, before you ever take them.",
  },
  {
    name: "Yodaara",
    href: "/yodaara",
    desc: "Our dedicated program for autism and developmental health.",
  },
];

function ProductsSection() {
  return (
    <Section line>
      <Wrap>
        <SectionHead eyebrow="Beyond blood work" title="One platform. Multiple ways to understand your body." />
        <div className="grid grid-cols-3 gap-4 max-[900px]:grid-cols-1">
          {PRODUCTS.map((p, i) => (
            <Reveal key={p.name} delay={i * 80} className="h-full">
              <a
                href={p.href}
                className="group flex h-full flex-col rounded-[24px] border border-hair-strong bg-white p-7 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_30px_70px_-45px_rgba(13,56,43,.5)]"
              >
                <h3 className="t-title-lg">{p.name}</h3>
                <p className="mt-2.5 t-secondary">{p.desc}</p>
                <span className="mt-auto inline-flex items-center gap-1.5 pt-7 t-label text-accentink">
                  Explore {p.name}
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-[3px]" />
                </span>
              </a>
            </Reveal>
          ))}
        </div>
      </Wrap>
    </Section>
  );
}

/* ---------- S6 · Contact ---------- */
const CONTACT_CARDS: readonly { label: string; value: string; desc: string; href?: string }[] = [
  { label: "Phone", value: "+91 9135 353 535", desc: "7 AM to 9 PM, all days", href: "tel:+919135353535" },
  { label: "Email", value: "talktome@mryoda.com", desc: "Read by a human, every day", href: "mailto:talktome@mryoda.com" },
  { label: "Headquarters", value: "Ameerpet, Hyderabad", desc: "Telangana, India" },
  { label: "Hours", value: "7 AM to 9 PM", desc: "All days of the week" },
];

function ContactSection() {
  return (
    <Section id="contact" tint line>
      <Wrap>
        <SectionHead eyebrow="Contact us" title="Talk to a person, not a portal.">
          Call, write, or walk in. Every channel below is answered by a human.
        </SectionHead>
        <div className="grid grid-cols-4 gap-4 max-[1000px]:grid-cols-2 max-[600px]:grid-cols-1">
          {CONTACT_CARDS.map((c, i) => {
            const inner = (
              <>
                <span className="t-eyebrow">{c.label}</span>
                <span className="mt-3 break-words t-title-sm">{c.value}</span>
                <p className="mt-1.5 t-secondary">{c.desc}</p>
              </>
            );
            const cls =
              "group flex h-full flex-col rounded-[24px] border border-hair-strong bg-white p-7 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_30px_70px_-45px_rgba(13,56,43,.5)]";
            return (
              <Reveal key={c.label} delay={i * 80} className="h-full">
                {c.href ? (
                  <a href={c.href} className={cls}>
                    {inner}
                  </a>
                ) : (
                  <div className={cls}>{inner}</div>
                )}
              </Reveal>
            );
          })}
        </div>
      </Wrap>
    </Section>
  );
}

/* ---------- Closing CTA ---------- */
function ClosingCta() {
  return (
    <Section line>
      <Wrap>
        <Reveal>
          <div className={`relative overflow-hidden rounded-[28px] px-12 py-16 text-white shadow-[0_30px_70px_-45px_rgba(13,56,43,.5)] max-[760px]:px-7 max-[760px]:py-12 ${DARK_GRADIENT}`}>
            <div aria-hidden className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand-bright/15 blur-[90px]" />
            <div className="relative flex items-center justify-between gap-8 max-[900px]:flex-col max-[900px]:items-start">
              <div className="max-w-[560px]">
                <h2 className="t-h3 text-white">Your first test is a few clicks away.</h2>
                <p className="mt-3 t-body text-white/90">
                  Pick a package or a membership, book a home visit, and read a report that finally makes sense.
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-3">
                <a
                  href="/shop-tests"
                  className="inline-flex items-center gap-2.5 rounded-full bg-white px-7 py-3.5 font-15 font-semibold text-[#0A1F16] transition-colors hover:bg-[#ecf7ee]"
                >
                  Explore tests <ArrowRight className="h-4 w-4" />
                </a>
                <a href="/membership" className="btn-secondary-dark px-7 py-3.5 font-semibold">
                  See memberships
                </a>
              </div>
            </div>
          </div>
        </Reveal>
      </Wrap>
    </Section>
  );
}

export function AboutPage() {
  return (
    <>
      <AboutHero />
      <LabSection />
      <WhySection />
      <CoverageSection />
      <LeadershipSection />
      <ProductsSection />
      <ContactSection />
      <ClosingCta />
    </>
  );
}
