"use client";

import { useState, type ReactNode } from "react";
import Reveal from "./Reveal";
import { Wrap, Section, SectionHead, Label } from "./Shared";
import { TLink, Check } from "./ui";
import { useRegion } from "@/context/region.context";
import { hiddenInRegion } from "@/lib/region-features";
import { membershipSheetFor, planFor } from "@/lib/membership";
import { CATS, testsFor, getPrice } from "@/lib/shop-data";
import { DNA_CATALOG_PRODUCTS, getDnaPrice, savePct } from "@/lib/dna-data";
import { PGX_CATALOG_TESTS, medmatchPrice } from "@/lib/medmatch-data";
import { available, catalogById, priceStr, wasStr, type CatalogItem } from "@/lib/catalog";
import { fratPage, panelHero } from "@/lib/yodaara/content";

/* ============================================================
   Pricing (/pricing): the whole catalog on one page.
   Every price is pulled live from the shared data files
   (shop-data, dna-data, medmatch-data, catalog) and follows the
   India catalog, so this page cannot drift from what checkout charges.
   ============================================================ */

/* ---------- shared row: name + meta on the left, price + CTA on the right ---------- */
interface PriceRowProps {
  href: string;
  name: string;
  meta?: string;
  price?: string;
  was?: string;
  cta?: string;
  chip?: ReactNode;
}
function PriceRow({ href, name, meta, price, was, cta = "Book Now", chip }: PriceRowProps) {
  return (
    <li className="flex items-center gap-5 border-t border-hair px-6 py-4 first:border-t-0 max-[720px]:flex-wrap max-[720px]:gap-y-2.5 max-[600px]:px-5">
      <div className="min-w-0 flex-1 max-[720px]:basis-full">
        <a href={href} className="t-title-sm transition-colors hover:text-accentink">
          {name}
        </a>
        {meta && <p className="mt-0.5 t-caption">{meta}</p>}
      </div>
      {chip}
      <div className="flex items-baseline gap-2 whitespace-nowrap tabular-nums">
        {was && <span className="t-price-was">{was}</span>}
        {price && <span className="t-price font-18">{price}</span>}
      </div>
      <a
        href={href}
        className="btn-secondary whitespace-nowrap px-4 py-2 font-14 active:translate-y-px"
      >
        {cta}
      </a>
    </li>
  );
}

/* white card that holds a run of rows */
const RowCard = ({ children }: { children: ReactNode }) => (
  <ul className="overflow-hidden rounded-[24px] border border-hair-strong bg-white shadow-[0_30px_70px_-45px_rgba(13,56,43,.5)]">
    {children}
  </ul>
);

const SaveChip = ({ pct }: { pct: number }) =>
  pct > 0 ? (
    <span className="whitespace-nowrap rounded-full bg-brand/10 px-2.5 py-1 t-chip text-accentink max-[720px]:hidden">
      Save {pct}%
    </span>
  ) : null;

/* ---------- hero ---------- */
const JUMPS: readonly [string, string][] = [
  ["#lab-tests", "Lab tests"],
  ["#dna-decoder", "DNA Decoder"],
  ["#yodaara", "Yodaara"],
  ["#medmatch", "MedMatch"],
];

function PricingHero() {
  const { country } = useRegion();
  const jumps = JUMPS.filter(([h]) => !hiddenInRegion(h.replace("#", "/"), country));
  return (
    <section className="border-b border-hair bg-card-2 pb-16 pt-[96px] max-[900px]:pt-[72px] max-[600px]:pb-12 max-[600px]:pt-14">
      <Wrap>
        <Reveal className="max-w-[760px]">
          <Label>Pricing</Label>
          <h1 className="mt-[18px] t-h1 font-56">
            Transparent pricing. No surprises.
          </h1>
          <p className="mt-5 max-w-[620px] t-lead">
            Every test, every panel, and every available price in one place.
          </p>
          <p className="mt-4 t-caption">
            {country === "India" ? "Prices are shown in Indian rupees." : "Prices are shown in US dollars."}
          </p>
          <div className="mt-8 flex flex-wrap gap-2">
            {jumps.map(([h, t]) => (
              <a
                key={h}
                href={h}
                className="rounded-full border border-hair-strong bg-white px-4 py-2 font-14 font-medium text-ink transition-colors hover:border-brand/55 hover:text-accentink"
              >
                {t}
              </a>
            ))}
          </div>
        </Reveal>
      </Wrap>
    </section>
  );
}

/* ---------- 1 · lab test panels, grouped into 6 pricing groups with filter pills ---------- */
/* The shop's finer categories fold into 6 groups on this page. Every test
   appears exactly once: unmapped shop categories land in Foundational health. */
const GROUPS: readonly string[] = [
  "Foundational health",
  "Hormones & thyroid",
  "Heart & metabolic",
  "Nutrients & vitamins",
  "Energy & fatigue",
  "Immunity & inflammation",
];
const GROUP_OF: Record<string, string> = {
  "Foundational health": "Foundational health",
  "Liver & kidney": "Foundational health",
  "Radiology & imaging": "Foundational health",
  "Hormones & thyroid": "Hormones & thyroid",
  "Women's health": "Hormones & thyroid",
  "Men's health": "Hormones & thyroid",
  "Heart & metabolic": "Heart & metabolic",
  "Nutrients & vitamins": "Nutrients & vitamins",
  "Bone & joint": "Nutrients & vitamins",
  "Energy & fatigue": "Energy & fatigue",
  "Immunity & inflammation": "Immunity & inflammation",
  "Allergy & sensitivity": "Immunity & inflammation",
  "Sexual health": "Immunity & inflammation",
};
const groupOf = (cat: string) => GROUP_OF[cat] ?? GROUPS[0];

function LabPricing() {
  const { country } = useRegion();
  const [picked, setPicked] = useState("All");
  const visible = testsFor(country);
  const groups = GROUPS.filter((g) => visible.some((t) => groupOf(t.cat) === g));
  /* if the region switch ever empties the picked group, fall back to All */
  const active = groups.includes(picked) ? picked : "All";
  const shown = active === "All" ? groups : [active];

  return (
    <Section id="lab-tests">
      <Wrap>
        <SectionHead
          eyebrow="Lab test panels"
          title="Every panel, priced up front."
          action={<TLink href="/shop-tests">Explore tests</TLink>}
        >
          {visible.length} physician-authorized tests available in {country === "India" ? "India" : "the USA"}, with
          routine results in about 6 hours.
        </SectionHead>

        <Reveal className="mb-10 flex flex-wrap gap-2">
          {["All", ...groups].map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setPicked(c)}
              aria-pressed={active === c}
              className={`rounded-full border px-4 py-2 font-14 font-medium transition-colors ${
                active === c
                  ? "border-accentink bg-accentink text-white"
                  : "border-hair-strong bg-white text-ink hover:bg-[#ecf7ee]"
              }`}
            >
              {c}
            </button>
          ))}
        </Reveal>

        <div className="grid gap-10">
          {shown.map((group) => {
            /* stable sort by the shop's category order keeps sibling tests together
               (e.g. imaging at the end of Foundational health) */
            const tests = visible
              .filter((t) => groupOf(t.cat) === group)
              .sort((a, b) => CATS.indexOf(a.cat) - CATS.indexOf(b.cat));
            return (
              <Reveal key={group}>
                <div className="mb-4 flex items-baseline justify-between gap-4">
                  <h3 className="t-title-lg">{group}</h3>
                  <span className="t-caption">
                    {tests.length} {tests.length === 1 ? "test" : "tests"}
                  </span>
                </div>
                <RowCard>
                  {tests.map((t) => {
                    const { price, was } = getPrice(t, country);
                    return (
                      <PriceRow
                        key={t.slug}
                        href={t.href}
                        name={t.name}
                        meta={`${t.markers.length} ${t.markers.length === 1 ? "marker" : "markers"} · results in 24-48 hrs`}
                        price={price}
                        was={was}
                      />
                    );
                  })}
                </RowCard>
              </Reveal>
            );
          })}
        </div>
      </Wrap>
    </Section>
  );
}

/* ---------- 2 · DNA Decoder feature panels ---------- */
function DnaPricing() {
  const { country } = useRegion();
  return (
    <Section id="dna-decoder" tint line>
      <Wrap>
        <SectionHead
          eyebrow="DNA Decoder"
          title="Read your DNA once. Priced once."
          action={<TLink href="/dna-decoder">About DNA Decoder</TLink>}
        >
          {country === "India" ? "One blood sample per panel, collected at home or at a centre, physician-reviewed." : "One home saliva kit per panel, physician-reviewed, with the kit and return postage included."}
        </SectionHead>
        <Reveal>
          <RowCard>
            {DNA_CATALOG_PRODUCTS.map((p) => {
              const { price, was } = getDnaPrice(p, country);
              return (
                <PriceRow
                  key={p.slug}
                  href={p.href}
                  name={p.name}
                  meta={`${p.kicker} · ${p.genes} · report in ${p.turnaround.replace("~", "about ")}`}
                  price={price}
                  was={was}
                  chip={<SaveChip pct={savePct(price, was)} />}
                />
              );
            })}
          </RowCard>
        </Reveal>
      </Wrap>
    </Section>
  );
}

/* ---------- 3 · Yodaara autism care ---------- */
function YodaaraPricing() {
  const { country } = useRegion();
  const items = ["yodaara:autism-decoder", "yodaara:frat"]
    .map(catalogById)
    .filter((c): c is CatalogItem => c !== undefined && available(c, country));
  const PANEL_META = "21 tests across 8 categories · blood sample";
  const FRAT_META = "Folate receptor antibody test · blood sample";
  /* the catalog only prices Yodaara for India; elsewhere the rows quote what the Yodaara
     pages and checkout themselves show, so the number is the same on every screen */
  const rows =
    items.length > 0
      ? items.map((c) => ({
          key: c.id,
          href: c.href,
          name: c.name,
          meta: c.slug === "autism-decoder" ? PANEL_META : FRAT_META,
          price: priceStr(c, country),
          was: wasStr(c, country),
        }))
      : [
          { key: "yodaara:autism-decoder", href: "/yodaara/panel", name: "Autism Decoder Panel", meta: PANEL_META, price: panelHero.price, was: undefined },
          { key: "yodaara:frat", href: "/yodaara/frat", name: "FRAT IgG test", meta: FRAT_META, price: fratPage.price, was: undefined },
        ];
  return (
    <Section id="yodaara" line>
      <Wrap>
        <SectionHead
          eyebrow="Yodaara"
          title="Autism care, priced clearly."
          action={<TLink href="/yodaara">About Yodaara</TLink>}
        >
          {country === "India"
            ? "Doctor-led from the first screen to the full panel, with free home collection across India."
            : "Doctor-led from the first screen to the full panel."}
        </SectionHead>
        <Reveal>
          <RowCard>
            <PriceRow
              href="/yodaara/get-started"
              name="CARS screening"
              meta="Childhood Autism Rating Scale · a doctor-led first screen of your child's daily behavior"
              cta="Talk to an expert"
            />
            {rows.map((r) => (
              <PriceRow key={r.key} href={r.href} name={r.name} meta={r.meta} price={r.price} was={r.was} />
            ))}
          </RowCard>
        </Reveal>
      </Wrap>
    </Section>
  );
}

/* ---------- 4 · MedMatch pharmacogenomics ---------- */
function MedMatchPricing() {
  const { country } = useRegion();
  return (
    <Section id="medmatch" tint line>
      <Wrap>
        <SectionHead
          eyebrow="MedMatch"
          title={country === "India" ? "Medicine panels, one blood sample each." : "Medicine panels, one swab each."}
          action={<TLink href="/medmatch">About MedMatch</TLink>}
        >
          {country === "India" ? "How your genes handle common medicines, read from one blood sample and reviewed by a physician." : "How your genes handle common medicines, read from a cheek swab at home and reviewed by a physician."}
        </SectionHead>
        <Reveal>
          <RowCard>
            {PGX_CATALOG_TESTS.map((t) => {
              const { list, member } = medmatchPrice(t, country);
              return (
                <PriceRow
                  key={t.slug}
                  href={`/medmatch-tests/${t.slug}`}
                  name={t.name}
                  meta={`${t.genes} · report in ${t.turnaround.replace("~", "about ")}`}
                  price={member}
                  was={list}
                />
              );
            })}
          </RowCard>
        </Reveal>
      </Wrap>
    </Section>
  );
}

/* ---------- 5 · what is included with every order ---------- */
const INCLUDED: readonly string[] = [
  "Physician authorization and review",
  "Plain-language AI-powered report",
  "Home collection or walk-in",
  "Secure results in your account",
  "One-tap sharing with your doctor",
];

function Included() {
  return (
    <Section line>
      <Wrap>
        <SectionHead eyebrow="Every order" title="What is included.">
          The price you see is the whole price. Every test comes with all of this.
        </SectionHead>
        <ul className="grid grid-cols-5 gap-4 max-[1100px]:grid-cols-3 max-[700px]:grid-cols-1">
          {INCLUDED.map((item, i) => (
            <Reveal as="li" key={item} delay={i * 55} className="h-full">
              <div className="flex h-full items-start gap-3 rounded-[20px] border border-hair-strong bg-white p-5">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand/10 text-accentink">
                  <Check className="h-4 w-4" />
                </span>
                <span className="t-label">{item}</span>
              </div>
            </Reveal>
          ))}
        </ul>
      </Wrap>
    </Section>
  );
}

/* ---------- 6 + 7 · payment and membership ---------- */
function PaymentMembers() {
  /* both cards were written for India; the USA reads its payment methods and its member benefits
     from the plan sheet instead of the club's rupee terms */
  const { country } = useRegion();
  const usa = country === "USA";
  return (
    <Section tint line>
      <Wrap>
        <div className="grid grid-cols-2 gap-6 max-[900px]:grid-cols-1">
          <Reveal className="h-full">
            <div className="flex h-full flex-col rounded-[28px] border border-hair-strong bg-white p-9 max-[600px]:p-6">
              <Label>Payment</Label>
              <h3 className="mt-4 t-title-lg">Pay the way you like.</h3>
              <p className="mt-3 t-body">
                {usa
                  ? "All major credit and debit cards, and Mr Yoda wallet balance."
                  : "UPI, all major credit and debit cards, net banking, Mr Yoda wallet balance, and cash on collection."}
              </p>
            </div>
          </Reveal>
          <Reveal delay={80} className="h-full">
            <div className="flex h-full flex-col rounded-[28px] bg-[linear-gradient(160deg,#123527_0%,#0A1F16_100%)] p-9 text-white shadow-[0_30px_70px_-45px_rgba(13,56,43,.5)] max-[600px]:p-6">
              <span className="block t-eyebrow text-brand-bright">Members</span>
              <h3 className="mt-4 t-title-lg text-white">Members pay less. Always.</h3>
              <p className="mt-3 t-body text-white/90">
                {usa ? (
                  <>
                    {membershipSheetFor(country).included.map((b) => b.text).join(", ")}. Membership starts at{" "}
                    {planFor(country, "initial").priceLabel} for {planFor(country, "initial").duration}.
                  </>
                ) : (
                  "Free home collection on every booking, 10% off all tests capped at ₹1,000 per order, and 5% back on the net paid amount as wallet balance. One membership covers the member and their family for a year."
                )}
              </p>
            </div>
          </Reveal>
        </div>
      </Wrap>
    </Section>
  );
}

export default function PricingPage() {
  const { country } = useRegion();
  const dna = !hiddenInRegion("/dna-decoder", country);
  const medmatch = !hiddenInRegion("/medmatch", country);
  return (
    <>
      <PricingHero />
      <LabPricing />
      {dna && <DnaPricing />}
      <YodaaraPricing />
      {medmatch && <MedMatchPricing />}
      <Included />
      <PaymentMembers />
    </>
  );
}
