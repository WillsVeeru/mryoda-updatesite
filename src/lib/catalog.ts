/* Unified bookable catalog for the cart + checkout. Merges every priced item
   across Shop, DNA Decoder, MedMatch and Yodaara into one region-aware model so
   the cart, "add more tests" and "frequently bought together" share it.
   Prices stay as the source strings (₹ / $); numeric helpers parse them for totals. */

import { TESTS, INDIA_SHOP_TESTS } from "./shop-data";
import { DNA_CATALOG_PRODUCTS, DNA_DECODER_BASIC, DISEASE_PANELS_IN } from "./dna-data";
import { PGX_CATALOG_TESTS } from "./medmatch-data";
import { USA_TEST_PACKAGES, USA_PACKAGE_PRICE } from "./usa-test-packages";
import { PREMIUM_VISIT_PANEL_TOTAL } from "./premium-visit-panel";

export type Source = "shop" | "dna" | "medmatch" | "yodaara" | "package" | "membership" | "lounge";

export interface CatalogItem {
  id: string; // unique cart key: `${source}:${slug}`
  slug: string;
  name: string;
  source: Source;
  href: string;
  cat: string;
  sample: string; // Blood / Saliva / Cheek swab / Imaging
  priceUSD: string;
  wasUSD: string;
  priceIN: string;
  wasIN: string;
  regions?: readonly string[]; // undefined = available in both India and USA
  desc?: string; // one-line description; only hand-written items carry one
  slotsRequired?: number; // collections the checkout must book for this test (GTT = 3); absent = 1
  complimentary?: true; // added free alongside another item; never addable or billable on its own
  included?: true; // a membership benefit (a Premium testing visit): ₹0, one per cart, arrives by link, never offered in "add more"
  /* an included line the membership only part-covers (India's Premium visit 2): the amount covered.
     Its price is what is left to pay and its struck price the tests' full value */
  cover?: number;
  /* the tests an included visit books, by name, and their biomarker count (India's Premium visit 2) */
  visitTests?: readonly string[];
  visitMarkers?: number;
}

const shopItems: CatalogItem[] = [...TESTS, ...INDIA_SHOP_TESTS].map((t) => ({
  id: `shop:${t.slug}`,
  slug: t.slug,
  name: t.name,
  source: "shop",
  href: t.href,
  cat: t.cat,
  sample: t.sample ?? (t.cat.startsWith("Radiology") ? "Imaging" : "Blood"),
  priceUSD: t.price,
  wasUSD: t.was,
  priceIN: t.priceIN,
  wasIN: t.wasIN,
  regions: t.regions,
  slotsRequired: t.slotsRequired,
}));

/* DNA Decoder Basic and the India disease panels are cart-only (sold from the DNA Decoder page, no detail pages yet) */
const dnaItems: CatalogItem[] = [...DNA_CATALOG_PRODUCTS, DNA_DECODER_BASIC, ...DISEASE_PANELS_IN].map((p) => ({
  id: `dna:${p.slug}`,
  slug: p.slug,
  name: p.name,
  source: "dna",
  href: p.href,
  cat: p.kicker,
  sample: "Saliva",
  priceUSD: p.priceUS,
  wasUSD: p.wasUS,
  priceIN: p.priceIN,
  wasIN: p.wasIN,
  regions: p.regions,
}));

const medItems: CatalogItem[] = PGX_CATALOG_TESTS.map((t) => ({
  id: `medmatch:${t.slug}`,
  slug: t.slug,
  name: t.name,
  source: "medmatch",
  href: t.href,
  cat: "Pharmacogenomics",
  sample: "Cheek swab",
  priceUSD: t.memberUS,
  wasUSD: t.listUS,
  priceIN: t.memberIN,
  wasIN: t.listIN,
}));

/* Yodaara: the two individually priced offerings are the panel and FRAT. Both regions book them through
   the main cart (India since 14 Oct; the USA since 11 Nov 2026, Charan's call of 10 Nov). The panel's USD
   price is the $3,099 placeholder (lib/yodaara/pricing.ts); a custom selection is priced per line in the cart. */
const yodaaraItems: CatalogItem[] = [
  {
    id: "yodaara:autism-decoder",
    slug: "autism-decoder",
    name: "Autism Decoder Panel",
    source: "yodaara",
    href: "/yodaara/panel",
    cat: "Autism care",
    sample: "Blood",
    priceUSD: "$3,099",
    wasUSD: "$3,699",
    /* Joey's India brief: ₹1,00,000 with 12 months Initial Membership, no struck price (user, 2026-10-14) */
    priceIN: "₹1,00,000",
    wasIN: "₹1,00,000",
  },
  {
    id: "yodaara:frat",
    slug: "frat",
    name: "FRAT IgG test",
    source: "yodaara",
    href: "/yodaara/frat",
    cat: "Autism care",
    sample: "Blood",
    priceUSD: "$179",
    wasUSD: "$189",
    /* India brief (Joey, 2026-10-12): FRAT + 12 months Initial Membership, ₹12,999 (₹14,999 struck) */
    priceIN: "₹12,999",
    wasIN: "₹14,999",
  },
];

/* The "What we test" packages: eighteen health areas, each a package of its own (blood work,
   gene analysis, or both), on sale in both regions since 2026-09-17; the sample follows what the
   package reads. Prices are the placeholder pair in usa-test-packages.ts until the client's list
   arrives. */
const packageItems: CatalogItem[] = USA_TEST_PACKAGES.map((pkg) => ({
  id: `package:${pkg.slug}`,
  slug: pkg.slug,
  name: pkg.name,
  source: "package",
  href: "/membership#plans",
  cat: "Health area",
  sample: pkg.genes === 0 ? "Blood" : pkg.bloodTests === 0 ? "Saliva" : "Blood + saliva",
  priceUSD: USA_PACKAGE_PRICE.priceUSD,
  wasUSD: USA_PACKAGE_PRICE.wasUSD,
  priceIN: USA_PACKAGE_PRICE.priceIN,
  wasIN: USA_PACKAGE_PRICE.wasIN,
  desc: pkg.description,
}));

/* Yoda Lounge (20 Nov 2026): the Horizon Assessments, booked as a Lounge session in the checkout (lib/lounge.ts).
   India only. Prices are the pre-launch site's: the founding offer against the regular price. Horizon for
   Children went on sale there by 9 Dec (review 44), at ₹18,000 against ₹20,000. */
const loungeItems: CatalogItem[] = [
  { slug: "horizon-men", name: "Horizon for Men", desc: "Heart, metabolic, prostate and fitness. About 150 minutes at Yoda Longevity." },
  { slug: "horizon-women", name: "Horizon for Women", desc: "Hormones, bone, breast and metabolic. About 150 minutes at Yoda Longevity." },
  { slug: "horizon-children", name: "Horizon for Children", desc: "Ages 7 to 17. Growth, vision, hearing and dental, with a paediatrician.", price: "₹18,000", was: "₹20,000" },
].map((h: { slug: string; name: string; desc: string; price?: string; was?: string }) => ({
  id: `lounge:${h.slug}`,
  slug: h.slug,
  name: h.name,
  source: "lounge" as const,
  href: "/longevity",
  cat: "Yoda Longevity",
  sample: "Yoda Longevity visit",
  priceUSD: "$0",
  wasUSD: "$0",
  priceIN: h.price ?? "₹22,500",
  wasIN: h.was ?? "₹25,000",
  regions: ["India"],
  desc: h.desc,
}));

/* Complimentary items: catalog-only rows the cart adds by itself next to the item that
   earns them (see CartProvider's reconcile). Hand-written, not a DnaProduct, so nothing
   generates a page, showcase card or pricing row for them. India only. */
export const COMPLIMENTARY_DNA_ID = "dna:metabolic-profile-complimentary";
export const COMPLIMENTARY_MEMBERSHIP_ID = "membership:initial-complimentary";
export const COMPLIMENTARY_SCREENING_ID = "yodaara:screening-call-complimentary";
/* USA: the full Autism Decoder Panel comes with 12 months of My Health (user, 11 Nov 2026; Charan to confirm) */
export const COMPLIMENTARY_MYHEALTH_US_ID = "membership:myhealth-yodaara-complimentary";
/* cart value (discounted prices, before member discount) that earns the free membership, India only */
export const FREE_MEMBERSHIP_THRESHOLD_IN = 9999;
const complimentaryItems: CatalogItem[] = [
  {
    id: COMPLIMENTARY_DNA_ID,
    slug: "metabolic-profile-complimentary",
    name: "DNA Decoder Metabolic Profile",
    source: "dna",
    href: "/dna-decoder",
    cat: "Metabolic profile",
    sample: "Saliva",
    priceUSD: "$0",
    wasUSD: "$0",
    priceIN: "₹0",
    wasIN: "₹0", // no notional MRP, so "You save" and order savings stay honest
    regions: ["India"],
    desc: "Included free with any DNA Decoder panel",
    complimentary: true,
  },
  /* the brief's rule (2026-09-23): an India cart of ₹9,999 or more earns a free year of Initial
     Membership, whatever tests are in it. Activated by the checkout when the order is placed. */
  {
    id: COMPLIMENTARY_MEMBERSHIP_ID,
    slug: "initial-membership-complimentary",
    name: "Initial Membership · 1 year",
    source: "membership",
    href: "/membership",
    cat: "Membership",
    sample: "No sample",
    priceUSD: "$0",
    wasUSD: "$0",
    priceIN: "₹0",
    wasIN: "₹0",
    regions: ["India"],
    desc: "Free with orders of ₹9,999 or more",
    complimentary: true,
  },
  /* Yodaara (user, 2026-10-14): the doctor-led screening call is free only with the Autism Decoder Panel or
     FRAT, so it rides along with them in an India cart; on its own it is booked through Request a callback */
  {
    id: COMPLIMENTARY_SCREENING_ID,
    slug: "screening-call-complimentary",
    name: "Yodaara screening call",
    source: "yodaara",
    href: "/yodaara",
    cat: "Autism care",
    sample: "No sample",
    priceUSD: "$0",
    wasUSD: "$0",
    priceIN: "₹0",
    wasIN: "₹0",
    regions: ["India"],
    desc: "Free with the Autism Decoder Panel or FRAT",
    complimentary: true,
  },
  /* USA (user, 11 Nov 2026: "customer should feel he will get membership"): the full panel's year of My Health
     shows as its own line under the panel in the cart, drawer and checkout, so it is visibly part of the order */
  {
    id: COMPLIMENTARY_MYHEALTH_US_ID,
    slug: "myhealth-yodaara-complimentary",
    name: "My Health · 12 months",
    source: "membership",
    href: "/myhealth",
    cat: "Membership",
    sample: "No sample",
    priceUSD: "$0",
    wasUSD: "$0",
    priceIN: "₹0",
    wasIN: "₹0",
    regions: ["USA"],
    desc: "Included with the Autism Decoder Panel: results, care plan and retests in one place",
    complimentary: true,
  },
];

/* Premium testing visits (2026-09-30): the two a year that Premium includes, booked from MyHealth's
   "Book visit N", a link to /checkout/?add=membership:premium-visit-N that lands in checkout with the
   visit already in the cart (CartProvider reads `add`). ₹0, one per cart, not in search or "add more". */
export const premiumVisitId = (n: number) => `membership:premium-visit-${n}`;
const visitItems: CatalogItem[] = [1, 2].map((n) => ({
  id: premiumVisitId(n),
  slug: `premium-visit-${n}`,
  name: `Testing visit ${n} · Premium`,
  source: "membership",
  href: "/membership",
  cat: "Premium membership",
  sample: "Blood + urine",
  priceUSD: "$0",
  wasUSD: "$0",
  priceIN: "₹0",
  wasIN: "₹0",
  desc: `Included in your Premium membership · ${PREMIUM_VISIT_PANEL_TOTAL} biomarkers in one visit`,
  included: true,
}));

/* India's visit 2 (Praveen's "Premium Plus Plan (₹4,999)" mail, approved 16 Oct 2026, received 22 Oct):
   not the full panel again but the risk biomarkers My Health predicts from visit 1, ₹1,000 of them
   covered, the rest paid; with no risk found, the Yoda Suraksha Package instead, fully covered.
   VISIT2_RISK_TESTS is a fixed DEMO list until My Health's backend sends the member's own (Chaitanya
   and Durga, 22 Oct); the cart, checkout and orders read the price and cover from these two rows. */
export const VISIT2_COVER_IN = 1000;
export const VISIT2_RISK_ID = "membership:premium-visit-2-risk";
export const VISIT2_SURAKSHA_ID = "membership:premium-visit-2-suraksha";
/* the Visit 2 planner's booking (22 Oct, later the same day): a ₹0 marker line that makes the order
   visit 2, followed by the member's chosen recheck tests as ordinary lines flagged `visit2` (the
   ₹1,000 benefit is worked out from those lines, see visit2Benefit). The two SKUs above stay for
   orders placed before it */
export const VISIT2_PLAN_ID = "membership:premium-visit-2-plan";
/* the blood tests among the sample member's flagged results in the My Health portal (ApoB, vitamin D, hs-CRP;
   homocysteine is not in the India catalog and VO₂ max is not a lab test), so the portal's "Book visit 2"
   lands on the same tests it lists */
const VISIT2_RISK_TESTS = ["shop:apob", "shop:vitamin-d", "shop:hs-crp"];
const SURAKSHA = shopItems.find((s) => s.id === "shop:india-yoda-suraksha-package");
const riskTests = VISIT2_RISK_TESTS.map((id) => shopItems.find((s) => s.id === id)).filter((s): s is CatalogItem => Boolean(s));
const riskValue = riskTests.reduce((sum, t) => sum + parseFloat(t.priceIN.replace(/[^0-9.]/g, "")), 0);
const inr = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");
/* a test's biomarker count: its markers list, or 1 for a single test that lists none */
const markersOf = (id: string) => Math.max(1, [...INDIA_SHOP_TESTS, ...TESTS].find((t) => `shop:${t.slug}` === id)?.markers.length ?? 1);
const visit2India: CatalogItem[] = [
  {
    id: VISIT2_RISK_ID,
    slug: "premium-visit-2-risk",
    name: "Testing visit 2 · Premium",
    source: "membership",
    href: "/account/myhealth",
    cat: "Premium membership",
    sample: "Blood",
    priceUSD: "$0",
    wasUSD: "$0",
    priceIN: inr(Math.max(0, riskValue - VISIT2_COVER_IN)),
    wasIN: inr(riskValue),
    regions: ["India"],
    desc: `Your My Health risk tests · ${inr(Math.min(riskValue, VISIT2_COVER_IN))} covered by Premium`,
    included: true,
    cover: Math.min(riskValue, VISIT2_COVER_IN),
    visitTests: riskTests.map((t) => t.name),
    visitMarkers: riskTests.reduce((n, t) => n + markersOf(t.id), 0),
  },
  {
    id: VISIT2_SURAKSHA_ID,
    slug: "premium-visit-2-suraksha",
    name: "Testing visit 2 · Premium",
    source: "membership",
    href: "/account/myhealth",
    cat: "Premium membership",
    sample: "Blood + urine",
    priceUSD: "$0",
    wasUSD: "$0",
    priceIN: "₹0",
    wasIN: "₹0",
    regions: ["India"],
    desc: "No risk found · Yoda Suraksha Package, included in your Premium membership",
    included: true,
    visitTests: [SURAKSHA?.name ?? "Yoda Suraksha Package"],
    visitMarkers: markersOf("shop:india-yoda-suraksha-package"),
  },
  {
    id: VISIT2_PLAN_ID,
    slug: "premium-visit-2-plan",
    name: "Testing visit 2 · Premium",
    source: "membership",
    href: "/account/myhealth/visit-2/",
    cat: "Premium membership",
    sample: "Blood + urine",
    priceUSD: "$0",
    wasUSD: "$0",
    priceIN: "₹0",
    wasIN: "₹0",
    regions: ["India"],
    desc: "Your visit 2 rechecks, chosen in My Health · ₹1,000 membership benefit",
    included: true,
    visitMarkers: 0,
  },
];
/* the mail's "additional recommendations": specialty packages and gene panels for the member's risk
   profile, shown in My Health once visit 1's results are in. A DEMO pick for the demo risks above
   (sugar, lipids, inflammation) until the backend recommends per member */
export const VISIT_SUGGESTED_IN: readonly string[] = ["dna:dna-decoder-basic", "shop:india-weight-loss-gene-panel", "shop:india-yoda-suraksha-comprehensive"];
/* every SKU that books visit N: the shared one, plus India's two visit-2 forms */
export const visitIdsOf = (n: number): readonly string[] => (n === 2 ? [premiumVisitId(2), VISIT2_RISK_ID, VISIT2_SURAKSHA_ID, VISIT2_PLAN_ID] : [premiumVisitId(n)]);
export const isVisitId = (id: string) => id.startsWith("membership:premium-visit");

export const CATALOG: readonly CatalogItem[] = [...shopItems, ...dnaItems, ...medItems, ...yodaaraItems, ...packageItems, ...loungeItems, ...complimentaryItems, ...visitItems, ...visit2India];

export const catalogById = (id: string): CatalogItem | undefined => CATALOG.find((c) => c.id === id);

/* ---- complimentary rule: every DNA Decoder kit in an India cart earns one Metabolic Profile ---- */
export const isIndia = (country: string) => country === "India";
export const triggersComplimentary = (c: CatalogItem) => c.source === "dna" && !c.complimentary;
/* how many complimentary profiles a cart earns: the total DNA kit quantity in India, none elsewhere */
export const complimentaryDnaQty = (lines: readonly { id: string; qty: number }[], country: string): number =>
  isIndia(country)
    ? lines.reduce((n, l) => {
        const c = catalogById(l.id);
        return c && triggersComplimentary(c) ? n + l.qty : n;
      }, 0)
    : 0;

/* ---- Yodaara rule: the panel or FRAT in an India cart brings the free screening call ---- */
export const SCREENING_PARENTS: readonly string[] = ["yodaara:autism-decoder", "yodaara:frat"];

/* ---- free-membership rule: the paid lines' value at or above the threshold, India only ---- */
export const paidCartValue = (lines: readonly { id: string; qty: number }[], country: string): number =>
  lines.reduce((sum, l) => {
    const c = catalogById(l.id);
    /* a Lounge booking is priced on its own: it does not count towards the free-membership threshold */
    return c && !c.complimentary && c.source !== "lounge" ? sum + unitPrice(c, country) * l.qty : sum;
  }, 0);
export const earnsFreeMembership = (lines: readonly { id: string; qty: number }[], country: string): boolean =>
  isIndia(country) && paidCartValue(lines, country) >= FREE_MEMBERSHIP_THRESHOLD_IN;

/* ---- pricing helpers ---- */
export const num = (s: string): number => {
  const n = parseFloat(String(s).replace(/[^0-9.]/g, ""));
  return Number.isNaN(n) ? 0 : n;
};

export const unitPrice = (c: CatalogItem, country: string) => num(isIndia(country) ? c.priceIN : c.priceUSD);
export const unitWas = (c: CatalogItem, country: string) => num(isIndia(country) ? c.wasIN : c.wasUSD);
export const priceStr = (c: CatalogItem, country: string) => (isIndia(country) ? c.priceIN : c.priceUSD);
export const wasStr = (c: CatalogItem, country: string) => (isIndia(country) ? c.wasIN : c.wasUSD);

export const fmt = (n: number, country: string): string =>
  isIndia(country)
    ? "₹" + Math.round(n).toLocaleString("en-IN")
    : "$" + n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });

export const available = (c: CatalogItem, country: string) =>
  (!c.regions || c.regions.includes(country)) && !(country === "USA" && (c.source === "shop" || c.source === "package"));
/* the sample shown on a cart line: India reads DNA Decoder and MedMatch from blood (Praveen, 22 Oct 2026) */
export const sampleFor = (c: CatalogItem, country: string): string =>
  isIndia(country) && (c.source === "dna" || c.source === "medmatch") && c.sample !== "No sample" ? "Blood" : c.sample;

/* the value the 10% member discount applies to: an included visit's top-up and the visit 2 recheck
   lines (they carry the ₹1,000 benefit instead) are left out, and so is a Lounge booking (its
   founding offer is the price) */
export const memberDiscountBase = (lines: readonly { id: string; qty: number; visit2?: boolean }[], country: string): number =>
  lines.reduce((sum, l) => {
    const c = catalogById(l.id);
    return c && !c.included && !l.visit2 && c.source !== "lounge" ? sum + unitPrice(c, country) * l.qty : sum;
  }, 0);
/* the visit 2 planner lines in a cart: their MRP total, the ₹1,000 benefit on it and the part above it
   (how that part is charged is not confirmed yet; the checkout says so) */
export const VISIT2_BENEFIT_CAP = 1000;
export function visit2Benefit(lines: readonly { id: string; qty: number; visit2?: boolean }[], country: string) {
  const mrp = lines.reduce((sum, l) => {
    const c = l.visit2 ? catalogById(l.id) : undefined;
    return c ? sum + num(isIndia(country) ? c.wasIN || c.priceIN : c.priceUSD) * l.qty : sum;
  }, 0);
  const price = lines.reduce((sum, l) => {
    const c = l.visit2 ? catalogById(l.id) : undefined;
    return c ? sum + unitPrice(c, country) * l.qty : sum;
  }, 0);
  const benefit = isIndia(country) ? Math.min(VISIT2_BENEFIT_CAP, price) : 0;
  return { mrp, price, benefit, above: Math.max(0, mrp - VISIT2_BENEFIT_CAP) };
}

/* ---- frequently bought together ---- */
const PAIRS: Record<string, readonly string[]> = {
  "shop:complete-blood-count": ["shop:iron-ferritin", "shop:vitamin-d-b12", "shop:metabolic-panel"],
  "shop:metabolic-panel": ["shop:hba1c", "shop:lipid-panel", "shop:complete-wellness"],
  "shop:lipid-panel": ["shop:apob", "shop:heart-health-panel", "shop:hs-crp"],
  "shop:thyroid-panel": ["shop:energy-panel", "shop:iron-ferritin", "shop:vitamin-d-b12"],
  "shop:full-thyroid-panel": ["shop:energy-panel", "shop:vitamin-d-b12", "shop:iron-ferritin"],
  "shop:hba1c": ["shop:lipid-panel", "shop:metabolic-panel", "shop:apob"],
  "shop:vitamin-d-b12": ["shop:iron-ferritin", "shop:magnesium-zinc", "shop:b-complex"],
  "shop:iron-ferritin": ["shop:vitamin-d-b12", "shop:complete-blood-count", "shop:energy-panel"],
  "shop:testosterone": ["shop:morning-cortisol", "shop:full-thyroid-panel", "shop:complete-wellness"],
  "shop:heart-health-panel": ["shop:apob", "shop:hba1c", "shop:hs-crp"],
  "dna:dna-decoder-complete": ["dna:nutrigenomics", "dna:cardiovascular-dna", "dna:cancer-genetics-dna"],
  "dna:cardiovascular-dna": ["dna:diabetes-dna", "shop:lipid-panel", "shop:apob"],
  "dna:diabetes-dna": ["shop:hba1c", "dna:cardiovascular-dna", "shop:metabolic-panel"],
  "dna:nutrigenomics": ["shop:vitamin-d-b12", "dna:dna-decoder-complete", "shop:iron-ferritin"],
  "medmatch:comprehensive-pgx": ["medmatch:cardiovascular-pgx", "medmatch:psychiatric-pgx", "dna:dna-decoder-complete"],
  "yodaara:frat": ["yodaara:autism-decoder"],
};

const POPULAR: readonly string[] = [
  "shop:complete-wellness",
  "shop:vitamin-d-b12",
  "shop:lipid-panel",
  "shop:thyroid-panel",
  "shop:hba1c",
  "shop:iron-ferritin",
];

export function frequentlyBoughtWith(cartIds: readonly string[], country: string, limit = 4): CatalogItem[] {
  const inCart = new Set(cartIds);
  const picked = new Set<string>();
  for (const id of cartIds) for (const s of PAIRS[id] ?? []) if (!inCart.has(s)) picked.add(s);
  for (const s of POPULAR) {
    if (picked.size >= limit) break;
    if (!inCart.has(s)) picked.add(s);
  }
  return [...picked]
    .map(catalogById)
    .filter((c): c is CatalogItem => Boolean(c) && !c!.complimentary && available(c as CatalogItem, country))
    .slice(0, limit);
}
