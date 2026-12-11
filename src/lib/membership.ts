import type { Country } from "@/context/region.context";

/* Plan ids are stable keys: they travel in the checkout URL (?plan=), the staged-purchase storage and
   the account record, so they never change once shipped. The line-up follows the client's
   "Memberships & panels" plan sheets (2026-09-15, one per region; copy verbatim). "annual" was the
   club's only plan before that and is read as an alias of "initial". */
export type MembershipPlanId = "initial" | "premium" | "dna-decoder" | "medmatch" | "medmatch-plus" | "nutrigenomics" | "sports-genetics" | "yodaara";
export type MembershipPlanKind = "membership" | "panel";

export interface MembershipPlanDef {
  id: MembershipPlanId;
  kind: MembershipPlanKind;
  /* short name for pills and the plan selector */
  label: string;
  /* heading, as on the plan sheet */
  name: string;
  /* the brief's one-line italic tagline under the price ("The door in.") */
  tagline: string;
  price: number;
  /* Unconfirmed offers are display-only and cannot activate a membership. */
  pricingPending?: boolean;
  priceLabel: string;
  /* the higher list price shown struck through beside priceLabel (USA offer pricing, 6 Nov 2026) */
  listPriceLabel?: string;
  cadence: string;
  duration: string;
  billingLabel: string;
  supportingCopy: string;
  /* the plan sheet's bullet list, verbatim */
  points: readonly string[];
  /* the report time shown next to the price (Praveen, 22 Oct: "Report in 4 Weeks" on the India panel plans) */
  reportTime?: string;
  /* Premium: how the two visits differ, when they do (India from 22 Oct); the plan drawer shows it in
     place of the "same panel at every visit" note */
  visitRule?: string;
  /* the plan the sheet sets apart (its dark card) */
  highlight: boolean;
  bestValue: boolean;
  /* the card photo (public/plans, 3:2). Generated 2026-09-23 as one matched set: soft light, muted
     teal and sage, one subject per plan. India's MedMatch shares the MedMatch Plus photo. */
  image: string;
  /* the Plan details drawer's "Know more" link (brief 2026-09-23): memberships point at My Health,
     panel plans at their product page; Sports Genetics has no page yet and reads about DNA Decoder. */
  knowMore: { label: string; href: string };
}

export type IncludedIcon = "myhealth" | "discount" | "family" | "counsellor" | "home" | "ticket";
export interface IncludedBenefit {
  icon: IncludedIcon;
  text: string;
}
/* one region's plan sheet: the shared benefits strip, the plans and the small print */
export interface MembershipSheet {
  title: string;
  subtitle: string;
  includedLabel: string;
  included: readonly IncludedBenefit[];
  plans: readonly MembershipPlanDef[];
  footnotes: readonly string[];
}

const YEAR = { cadence: "year", duration: "12 months", billingLabel: "One-time payment" } as const;

/* India */
export const MEMBERSHIP_PLANS: Partial<Record<MembershipPlanId, MembershipPlanDef>> & { initial: MembershipPlanDef } = {
  initial: {
    id: "initial",
    kind: "membership",
    label: "Initial",
    name: "Initial Membership",
    tagline: "The door in.",
    price: 999,
    priceLabel: "₹999",
    ...YEAR,
    supportingCopy: "Every shared membership benefit, ready the day you join.",
    points: ["All shared membership benefits"],
    highlight: false,
    bestValue: false,
    image: "/plans/initial.webp",
    knowMore: { label: "Know more about My Health", href: "/myhealth" },
  },
  premium: {
    id: "premium",
    kind: "membership",
    label: "Premium",
    name: "Premium Membership",
    /* "in full" came off on 22 Oct: visit 2 is now the risk tests My Health picks, not the full panel again */
    tagline: "Twice a year, guided by My Health.",
    price: 4999,
    priceLabel: "₹4,999",
    ...YEAR,
    /* the two visits as Praveen's "Premium Plus Plan (₹4,999)" mail sets them (approved 16 Oct, received 22 Oct):
       visit 1 the full check, visit 2 the risk biomarkers My Health predicts, up to ₹1,000 */
    supportingCopy: "Two free health check visits a year, for yourself or one selected family member. Visit 1 is a comprehensive health check of 100+ biomarkers. Visit 2 covers the risk biomarkers My Health predicts for you, up to ₹1,000. Any other test is added on at 10% off.",
    points: ["All Initial Membership benefits","2 free testing visits per year","Visit 1: Comprehensive health check, 100+ biomarkers","Visit 2: My Health predicted-risk biomarkers, up to ₹1,000","Add-on tests at 10% off","For self or one selected family member"],
    visitRule: "Visit 1 measures the full panel below. Visit 2 rechecks what visit 1 found outside the range: you choose the tests, and the ₹1,000 membership benefit applies to them (how amounts above ₹1,000 are charged is being confirmed). If no risk is found, Visit 2 is the Yoda Suraksha Package instead. Any other test can be added to the same visit at 10% off, paid by you.",
    highlight: true,
    bestValue: false,
    image: "/plans/premium.webp",
    knowMore: { label: "Know more about My Health", href: "/myhealth" },
  },
  "dna-decoder": {
    id: "dna-decoder",
    kind: "panel",
    label: "DNA Decoder",
    name: "DNA Decoder",
    tagline: "What you inherited, decoded.",
    price: 49999,
    priceLabel: "₹49,999",
    ...YEAR,
    supportingCopy: "DNA Decoder Basic and a 100+ biomarker panel, with every Initial Membership benefit for a full year.",
    /* Praveen's "Website Content Updates – Plan Inclusions" (22 Oct), verbatim */
    points: ["DNA Decoder Basic: Genetic health risks with personalised diet and workout guidance.","100+ Biomarker Panel: Assess your current health status."],
    reportTime: "Report in 4 Weeks",
    highlight: false,
    bestValue: false,
    image: "/plans/dna-decoder.webp",
    knowMore: { label: "Know more about DNA Decoder", href: "/dna-decoder" },
  },
  medmatch: {
    id: "medmatch",
    kind: "panel",
    label: "MedMatch",
    name: "MedMatch",
    tagline: "The right medicine, the first time.",
    price: 24999,
    priceLabel: "₹24,999",
    ...YEAR,
    supportingCopy: "MedMatch and a 100+ biomarker panel, with every Initial Membership benefit for a full year.",
    /* Praveen's "Website Content Updates – Plan Inclusions" (22 Oct), verbatim */
    points: ["MedMatch: Understand how your body may respond to 300+ common medications.","100+ Biomarker Panel: Assess your current health status."],
    reportTime: "Report in 4 Weeks",
    highlight: false,
    bestValue: false,
    image: "/plans/medmatch-plus.webp",
    knowMore: { label: "Know more about MedMatch", href: "/medmatch" },
  },
  /* the fifth India card (Praveen, call of 22 Oct 2026): Nutrigenomics ₹16,999, the 100+ biomarker panel
     plus a nutrigenomics gene test, after MedMatch. Its first line is ours until Praveen sends the copy */
  nutrigenomics: {
    id: "nutrigenomics",
    kind: "panel",
    label: "Nutrigenomics",
    name: "Nutrigenomics",
    tagline: "Eat for the body you actually have.",
    price: 16999,
    priceLabel: "₹16,999",
    ...YEAR,
    supportingCopy: "The Nutrigenomics gene test and a 100+ biomarker blood panel, with every Initial Membership benefit.",
    points: ["Nutrigenomics: How your genes shape what you should eat.","100+ Biomarker Panel: Assess your current health status."],
    highlight: false,
    bestValue: false,
    image: "/plans/nutrigenomics.webp",
    knowMore: { label: "Know more about Nutrigenomics", href: "/dna-tests/nutrigenomics" },
  },
};

/* USA */
export const USA_MEMBERSHIP_PLANS: Partial<Record<MembershipPlanId, MembershipPlanDef>> & { initial: MembershipPlanDef } = {
  initial: {
    id: "initial",
    kind: "membership",
    label: "Initial",
    name: "Initial Membership",
    tagline: "The door in.",
    price: 99,
    priceLabel: "$99",
    ...YEAR,
    supportingCopy: "A full year of MyHealth access and a standing discount for your whole family. No testing visit required to start.",
    points: ["MyHealth access","10% off all tests for the whole family"],
    highlight: false,
    bestValue: false,
    image: "/plans/initial.webp",
    knowMore: { label: "Know more about My Health", href: "/myhealth" },
  },
  /* Prices (call of 6 Nov 2026, Charan): a list price struck through and a lower offer price. These are
     placeholders ($599 list, $499 offer; Yodaara $3,699 / $3,099) until Charan confirms after Naushad's call */
  premium: {
    id: "premium", // Stable existing key; the USA offer no longer has tiers.
    kind: "membership",
    label: "Biomarker membership",
    name: "Biomarker Membership",
    tagline: "One panel. Twice a year.",
    /* $299: Praveen's panel price (website content mail, 6 Nov 2026), kept per user; $399 struck as the launch offer */
    price: 299,
    priceLabel: "$299",
    listPriceLabel: "$399",
    ...YEAR,
    supportingCopy: "One membership with two testing visits each year. The full 150+ biomarker panel at both visits, processed in our own lab, with results in MyHealth to follow changes over time.",
    points: ["2 testing visits a year", "150+ biomarkers across 17 categories", "The full panel at both visits", "Results and trends in MyHealth"],
    reportTime: "Results in 24-48 hours",
    visitRule: "The full panel is included at both visits, so you can see what changed. Your second visit falls three to six months after the first. Results arrive 24-48 hours after your sample reaches our lab.",
    highlight: true,
    bestValue: false,
    image: "/plans/premium.webp",
    knowMore: { label: "See every biomarker", href: "/what-we-test" }, // the full panel's own page (9 Nov 2026, replaces the drawer)
  },
  "dna-decoder": {
    id: "dna-decoder",
    kind: "panel",
    label: "DNA Decoder",
    name: "DNA Decoder",
    tagline: "What you inherited, decoded.",
    price: 499,
    priceLabel: "$499",
    listPriceLabel: "$599",
    cadence: "",
    duration: "Read once, keep for life",
    billingLabel: "One-time payment",
    supportingCopy: "300+ genes in one panel, from one saliva kit at home: your inherited health risks, with diet and workout guidance built on them.",
    points: ["300+ genes, one panel", "Inherited health risks", "Diet and workout guidance", "Saliva kit at home"],
    highlight: false,
    bestValue: false,
    image: "/plans/dna-decoder.webp",
    knowMore: { label: "Know more about DNA Decoder", href: "/dna-decoder" },
  },
  "medmatch-plus": {
    id: "medmatch-plus",
    kind: "panel",
    label: "MedMatch Plus",
    name: "MedMatch Plus",
    tagline: "The right dose, the first time.",
    price: 499,
    priceLabel: "$499",
    listPriceLabel: "$599",
    cadence: "",
    duration: "Read once, keep for life",
    billingLabel: "One-time payment",
    supportingCopy: "How your genes may shape your response to 260+ medications, with the comprehensive panel and its specialist sub-panels.",
    points: ["260+ medications checked", "Comprehensive and specialist panels", "Share results with your doctor", "Cheek swab at home"],
    highlight: false,
    bestValue: false,
    image: "/plans/medmatch-plus.webp",
    knowMore: { label: "Know more about MedMatch", href: "/medmatch" },
  },
  nutrigenomics: {
    id: "nutrigenomics",
    kind: "panel",
    label: "Nutrigenomics",
    name: "Nutrigenomics",
    tagline: "Eat for the body you actually have.",
    price: 499,
    priceLabel: "$499",
    listPriceLabel: "$599",
    cadence: "",
    duration: "Read once, keep for life",
    billingLabel: "One-time payment",
    supportingCopy: "How your genes shape the way you process food and nutrients, turned into a plan you can eat by.",
    points: ["How your genes shape what you eat", "Nutrient and food guidance", "Saliva kit at home"],
    highlight: false,
    bestValue: false,
    image: "/plans/nutrigenomics.webp",
    knowMore: { label: "Know more about Nutrigenomics", href: "/dna-tests/nutrigenomics" },
  },
  "sports-genetics": {
    id: "sports-genetics",
    kind: "panel",
    label: "Sports Genetics",
    name: "Sports Genetics",
    tagline: "Train with your biology, not against it.",
    price: 499,
    priceLabel: "$499",
    listPriceLabel: "$599",
    cadence: "",
    duration: "Read once, keep for life",
    billingLabel: "One-time payment",
    supportingCopy: "Genetic insights into exercise, recovery and performance, so your training fits the body you have.",
    points: ["Exercise and recovery insights", "Training built on your genes", "Saliva kit at home"],
    highlight: false,
    bestValue: false,
    image: "/plans/sports-genetics.webp",
    knowMore: { label: "Know more about DNA Decoder", href: "/dna-decoder" },
  },
  /* Yodaara on the USA home (call of 6 Nov 2026: "Yodaara also needed"); the autism decoder panel, paid in full */
  yodaara: {
    id: "yodaara",
    kind: "panel",
    label: "Yodaara",
    name: "Yodaara",
    tagline: "Clear answers for your child.",
    price: 3099,
    priceLabel: "$3,099",
    listPriceLabel: "$3,699",
    cadence: "",
    duration: "One full panel",
    billingLabel: "One-time payment",
    supportingCopy: "The Autism Decoder panel for children: 21 tests across 8 body systems. Choose the full panel or only the tests your child needs.",
    points: ["Autism Decoder panel for children", "21 tests across 8 body systems", "Choose the tests you need"],
    highlight: false,
    bestValue: false,
    image: "/yodaara.jpg",
    knowMore: { label: "Know more about Yodaara", href: "/yodaara" },
  },
};

/* the order the sheets list the plans in */
const INDIA_PLAN_IDS: readonly MembershipPlanId[] = ["initial", "premium", "dna-decoder", "medmatch", "nutrigenomics"];
const USA_PLAN_IDS: readonly MembershipPlanId[] = ["premium", "dna-decoder", "medmatch-plus", "nutrigenomics", "sports-genetics", "yodaara"];
const ALL_PLAN_IDS: readonly MembershipPlanId[] = ["initial", "premium", "dna-decoder", "medmatch", "medmatch-plus", "nutrigenomics", "sports-genetics", "yodaara"];

/* the section headline, sublines, shared-benefits strips and small print. Titles, taglines, plan
   descriptions and bullets follow the client's homepage brief ("MrYoda Landing page - US and India",
   2026-09-16) word for word; the plan sheets' "Proposed pricing" / "to be confirmed" notes are not shown. */
export const MEMBERSHIP_SHEET_IN: MembershipSheet = {
  title: "Your health membership.",
  subtitle: "Family benefits. Personal testing.",
  includedLabel: "Included in both plans",
  included: [
    { icon: "myhealth", text: "MyHealth access" },
    { icon: "counsellor", text: "1 genetic counsellor consultation for specialized packages" },
    { icon: "discount", text: "10% off tests for all family members" },
    /* "Free home sample collection" came off on 16 Oct: it is no longer a membership benefit (Joey's correction) */
  ],
  plans: INDIA_PLAN_IDS.map((id) => MEMBERSHIP_PLANS[id]!),
  /* the ₹999 minimum ticket condition is the plan sheet's, not the homepage brief's: kept as small print */
  footnotes: ["₹999 minimum ticket condition applies.", "Family discounts cover all family members.", "Included testing follows each plan's allowance."],
};
export const MEMBERSHIP_SHEET_US: MembershipSheet = {
  title: "Your health membership.",
  subtitle: "One full panel. Two visits each year.",
  includedLabel: "Your membership includes",
  included: [
    { icon: "myhealth", text: "MyHealth access" },
    { icon: "home", text: "The full panel at both visits" },
    { icon: "ticket", text: "Results in 24-48 hours" },
  ],
  plans: USA_PLAN_IDS.map((id) => USA_MEMBERSHIP_PLANS[id]!),
  footnotes: ["Biomarker results arrive 24-48 hours after your sample reaches our lab. Genetic panels report in about 3 weeks."],
};
export const membershipSheetFor = (country: Country): MembershipSheet => (country === "USA" ? MEMBERSHIP_SHEET_US : MEMBERSHIP_SHEET_IN);

export type MembershipPlan = MembershipPlanDef;

/* the plans a region sells, and a safe lookup that falls back to the Initial Membership */
export const plansFor = (country: Country): Partial<Record<MembershipPlanId, MembershipPlanDef>> & { initial: MembershipPlanDef } =>
  country === "USA" ? USA_MEMBERSHIP_PLANS : MEMBERSHIP_PLANS;
export const planIdsFor = (country: Country): readonly MembershipPlanId[] => (country === "USA" ? USA_PLAN_IDS : INDIA_PLAN_IDS);
export const planFor = (country: Country, id: MembershipPlanId): MembershipPlanDef => plansFor(country)[id] ?? plansFor(country).initial;

export const DEFAULT_MEMBERSHIP_PLAN_ID: MembershipPlanId = "initial";
// Kept as the canonical headline offer for existing membership references (India's ₹999 club plan).
export const MEMBERSHIP_PLAN = MEMBERSHIP_PLANS.initial;

export const MEMBERSHIP_BENEFITS = [
  {
    title: "Free home collection",
    detail: "A trained phlebotomist comes to you on every eligible test booking.",
  },
  {
    title: "10% off every test",
    detail: "Save up to ₹1,000 per order across the Mr Yoda testing catalogue.",
  },
  {
    title: "5% back in your wallet",
    detail: "Earn wallet balance on the net amount paid and use it on a future booking.",
  },
  {
    title: "Your whole family is covered",
    detail: "Your membership supports you and the family members in your account.",
  },
] as const;

/* what every USA plan includes, in the plan sheet's words */
export const USA_MEMBERSHIP_BENEFITS = [
  { title: "Two included visits a year", detail: "The same fixed biomarker panel at both visits." },
  { title: "Results in MyHealth", detail: "Review results by body system and follow changes over time." },
] as const;
export const benefitsFor = (country: Country): readonly { title: string; detail: string }[] => (country === "USA" ? USA_MEMBERSHIP_BENEFITS : MEMBERSHIP_BENEFITS);

export const MEMBERSHIP_CHECKOUT_PATH = "/membership/checkout";
export const MEMBERSHIP_CART_KEY = "mryoda_membership_cart_v1";
export const MEMBERSHIP_CART_EVENT = "mryoda:membership-cart-change";

/* legacy ids from before the plan sheets: the club's single "annual" plan is today's Initial Membership */
const PLAN_ALIASES: Record<string, MembershipPlanId> = { annual: "initial" };

export function isMembershipPlanId(value: unknown): value is MembershipPlanId {
  return typeof value === "string" && (ALL_PLAN_IDS as readonly string[]).includes(value);
}
/* a stored or URL plan value → a current plan id, or null when it is not one */
export function normalizeMembershipPlanId(value: unknown): MembershipPlanId | null {
  if (isMembershipPlanId(value)) return value;
  if (typeof value === "string" && value in PLAN_ALIASES) return PLAN_ALIASES[value];
  return null;
}

function purchaseRegion(): "USA" | "India" {
  try { return typeof window !== "undefined" && window.localStorage.getItem("mryoda_country") === "USA" ? "USA" : "India"; } catch { return "India"; }
}
const purchaseKey = () => purchaseRegion() === "USA" ? `${MEMBERSHIP_CART_KEY}_USA` : MEMBERSHIP_CART_KEY;
const purchaseDefault = (): MembershipPlanId => purchaseRegion() === "USA" ? "premium" : DEFAULT_MEMBERSHIP_PLAN_ID;

export function stageMembershipPurchase(planId: MembershipPlanId = DEFAULT_MEMBERSHIP_PLAN_ID): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      purchaseKey(),
      JSON.stringify({ id: `membership-${planId}`, plan: planId, quantity: 1, addedAt: Date.now() }),
    );
  } catch {
    /* URL return flow still works when storage is unavailable. */
  }
  window.dispatchEvent(new Event(MEMBERSHIP_CART_EVENT));
}

export function readMembershipPurchase(): MembershipPlanId {
  if (typeof window === "undefined") return purchaseDefault();
  try {
    const raw = window.localStorage.getItem(purchaseKey());
    if (!raw) return purchaseDefault();
    const saved = JSON.parse(raw) as { id?: unknown; plan?: unknown };
    const plan = normalizeMembershipPlanId(saved.plan);
    if (plan) return plan;
  } catch {
    /* A missing or malformed intent (including a retired plan saved earlier) falls back to the Initial Membership. */
  }
  return purchaseDefault();
}

export function readCheckoutMembershipPurchase(): MembershipPlanId {
  if (typeof window === "undefined") return purchaseDefault();
  const queryPlan = normalizeMembershipPlanId(new URLSearchParams(window.location.search).get("plan"));
  return queryPlan ?? readMembershipPurchase();
}

export function membershipCheckoutHref(planId: MembershipPlanId): string {
  return `${MEMBERSHIP_CHECKOUT_PATH}?plan=${planId}`;
}

export function clearMembershipPurchase(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(purchaseKey());
  } catch {
    /* ignore unavailable storage */
  }
  window.dispatchEvent(new Event(MEMBERSHIP_CART_EVENT));
}

/* a membership added to a tests order from the cart / checkout order summary (non-members, 2026-09-30):
   Initial, Premium or none. Paid with the order; the checkout starts the membership when it is placed. */
export const ORDER_MEMBERSHIP_KEY = "mryoda_order_membership_v1";
export const ORDER_MEMBERSHIP_EVENT = "mryoda:order-membership-change";
export type OrderMembershipPlanId = "initial" | "premium";

export function readOrderMembership(): OrderMembershipPlanId | null {
  if (typeof window === "undefined") return null;
  try {
    const v = window.localStorage.getItem(ORDER_MEMBERSHIP_KEY);
    return v === "initial" || v === "premium" ? v : null;
  } catch {
    return null;
  }
}

export function setOrderMembership(planId: OrderMembershipPlanId | null): void {
  if (typeof window === "undefined") return;
  try {
    if (planId) window.localStorage.setItem(ORDER_MEMBERSHIP_KEY, planId);
    else window.localStorage.removeItem(ORDER_MEMBERSHIP_KEY);
  } catch {
    /* the choice lasts for this page only when storage is unavailable */
  }
  window.dispatchEvent(new Event(ORDER_MEMBERSHIP_EVENT));
}
