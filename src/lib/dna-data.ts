/* Shared DNA product catalog: powers the /dna-decoder sections (feature panels +
   popular tests) and the generated /dna-tests/[slug] detail pages.
   Prices are regional: USD for the USA, hand-set ₹ points for India (same Save-20%
   pattern as the lab catalog). Pure data only, so icons and art live in dna-visuals. */

export type Tone = "optimal" | "fine" | "attention";

export interface DnaFinding {
  label: string;
  value: string;
  tone: Tone;
}
export interface DnaCover {
  group: string;
  note: string;
}
export interface DnaFaq {
  q: string;
  a: string;
}
export interface DnaDetail {
  intro: string; // hero sub-paragraph on the detail page
  coversTitle: string;
  covers: readonly DnaCover[]; // gene groups the report reads
  forYou: readonly string[]; // who it is for / when to consider
  findings: readonly DnaFinding[]; // sample-report preview rows
  sampleNote: string; // sample type, turnaround, what is included
  faqs: readonly DnaFaq[];
}
export interface DnaProduct {
  slug: string;
  href: string; // /dna-tests/<slug>
  name: string;
  kind: "panel" | "single";
  kicker: string; // category label (also the layman area for single tests)
  tagline: string; // short card blurb
  blurb: string; // one-line "area · plain description" for the popular card
  chip: string; // trait / gene count pill on the art header
  genes: string;
  turnaround: string;
  priceUS: string;
  wasUS: string;
  priceIN: string;
  wasIN: string;
  featured?: boolean;
  regions?: readonly string[]; // undefined = sold in India and the USA
  detail: DnaDetail;
}

export const getDnaPrice = (p: DnaProduct, country: string) =>
  country === "India" ? { price: p.priceIN, was: p.wasIN } : { price: p.priceUS, was: p.wasUS };

/* rounded discount for the "Save X%" badge, computed from the actual (region-aware)
   price and was so the claim stays honest in both USD and INR. */
export const savePct = (price: string, was: string) => {
  const n = (s: string) => parseFloat(s.replace(/[^0-9.]/g, ""));
  const p = n(price);
  const w = n(was);
  return !w || w <= p ? 0 : Math.round(((w - p) / w) * 100);
};

/* ---- the four flagship feature panels ---- */
export const FEATURE_PANELS: readonly DnaProduct[] = [
  {
    slug: "dna-decoder-complete",
    href: "/dna-tests/dna-decoder-complete",
    name: "DNA Decoder Panel",
    kind: "panel",
    kicker: "The complete panel",
    tagline: "Your complete genetic picture: disease risk, medication response, family planning and nutrition. The full story in a single test.",
    blurb: "The complete kit · every report from one sample",
    chip: "300+ insights",
    genes: "300+ genes",
    turnaround: "~3 weeks",
    priceUS: "$299", wasUS: "$399", priceIN: "₹11,999", wasIN: "₹14,999",
    featured: true,
    detail: {
      intro:
        "One home saliva kit, read once, and it keeps mattering for the rest of your life. DNA Decoder brings together every report we offer, from hereditary disease risk to how you handle medicines and food, all reviewed by a physician and written in plain language.",
      coversTitle: "What your DNA reveals",
      covers: [
        { group: "Disease risk", note: "Inherited risk across 40+ cancers and conditions like heart disease and type 2 diabetes." },
        { group: "Medication response", note: "How you process 260+ common drugs, with dose and sensitivity flags." },
        { group: "Carrier status", note: "Variants you could pass on across 100+ inherited conditions." },
        { group: "Nutrition and wellness", note: "90+ food traits, from caffeine to the vitamins you tend to run low on." },
      ],
      forYou: [
        "You want the full picture from a single sample",
        "You are planning ahead for your health and your family",
        "You would rather read your DNA once than test piece by piece",
      ],
      findings: [
        { label: "BRCA2 screen", value: "Reviewed", tone: "fine" },
        { label: "Medication flags", value: "3 to discuss", tone: "attention" },
        { label: "Carrier variants", value: "1 found", tone: "fine" },
      ],
      sampleNote:
        "One five-minute saliva swab at home · report in about three weeks · kit delivery and home pickup included.",
      faqs: [
        { q: "What is included that the single reports are not?", a: "DNA Decoder is every report in one kit, plus the wellness traits that the focused panels leave out. You also get lifetime updates as the science behind your variants grows." },
        { q: "Do I have to read all of it at once?", a: "No. Your report is organized by area, so you can open disease risk today and come back to nutrition or medication response whenever you like. Nothing expires." },
        { q: "What support comes with the results?", a: "Every finding comes with a plain-language report you can take straight to your genetic counselor, and a physician reviews each result before it reaches you." },
      ],
    },
  },
  {
    slug: "dermacare",
    href: "/dna-tests/dermacare",
    name: "DermaCare",
    kind: "panel",
    kicker: "Skin panel",
    tagline: "How your skin ages, heals, and handles the sun. So your routine finally works with your genes instead of guessing with the latest trend.",
    blurb: "Skin health · aging, sun and breakouts",
    chip: "35+ skin traits",
    genes: "35+ genes",
    turnaround: "~2 weeks",
    priceUS: "$119", wasUS: "$149", priceIN: "₹4,499", wasIN: "₹5,499",
    detail: {
      intro:
        "Your skin follows a script written in your genes. DermaCare reads the traits behind aging, sun damage and breakouts, so the products and habits you invest in are the ones your skin will actually answer to.",
      coversTitle: "What your skin genes reveal",
      covers: [
        { group: "Collagen and aging", note: "How quickly your skin breaks down collagen, and where fine lines tend to start." },
        { group: "Sun sensitivity", note: "Your burn risk and how your skin handles UV and pigmentation." },
        { group: "Acne and inflammation", note: "Your tendency toward breakouts, redness and sensitive-skin flares." },
        { group: "Barrier and hydration", note: "How well your skin holds moisture and defends against irritants." },
      ],
      forYou: [
        "You are building a skincare routine and tired of guessing",
        "You want to protect against sun damage and early aging",
        "Your skin reacts and you have never known why",
      ],
      findings: [
        { label: "Collagen breakdown", value: "Faster", tone: "fine" },
        { label: "Sun sensitivity", value: "High", tone: "attention" },
        { label: "Acne tendency", value: "Low", tone: "optimal" },
      ],
      sampleNote: "One five-minute saliva swab at home · report in about two weeks · kit delivery and home pickup included.",
      faqs: [
        { q: "Can this replace a dermatologist?", a: "No, and it is not meant to. DermaCare shows the tendencies written in your genes so you and a dermatologist can build a routine that fits, rather than a diagnosis of any skin condition." },
        { q: "Will it tell me which products to buy?", a: "It points to what your skin needs, like stronger sun protection or gentler actives, in plain language. It does not sell you products or push a single brand." },
      ],
    },
  },
  {
    slug: "tricocare",
    href: "/dna-tests/tricocare",
    name: "TrichoCare",
    kind: "panel",
    kicker: "Hair panel",
    tagline: "What your genes reveal about hair fall, early greying, and growth. Real answers before you spend more on products that weren't made for you.",
    blurb: "Hair health · hair loss, graying and growth",
    chip: "25+ hair traits",
    genes: "25+ genes",
    turnaround: "~2 weeks",
    priceUS: "$109", wasUS: "$139", priceIN: "₹4,299", wasIN: "₹5,299",
    detail: {
      intro:
        "Before you spend another year on serums and supplements, TrichoCare reads the genes behind hair loss, graying and growth. It is the difference between guessing and knowing what your hair will respond to.",
      coversTitle: "What your hair genes reveal",
      covers: [
        { group: "Hair loss and thinning", note: "Your genetic risk for pattern thinning and how early it may begin." },
        { group: "Early graying", note: "How likely your hair is to gray ahead of your peers." },
        { group: "Growth and thickness", note: "Your natural growth cycle, density and strand strength." },
        { group: "Scalp health", note: "Your tendency toward dandruff, oiliness and a sensitive scalp." },
      ],
      forYou: [
        "You have noticed more hair loss and want to act early",
        "Graying started young and you want to understand it",
        "You are spending on hair products with no real plan",
      ],
      findings: [
        { label: "Thinning risk", value: "Moderate", tone: "fine" },
        { label: "Early graying", value: "Likely", tone: "attention" },
        { label: "Growth cycle", value: "Healthy", tone: "optimal" },
      ],
      sampleNote: "One five-minute saliva swab at home · report in about two weeks · kit delivery and home pickup included.",
      faqs: [
        { q: "Can it tell me if I will go bald?", a: "It reads your genetic risk for pattern thinning, not a certainty. Genes set the tendency; stress, diet and care all play a part, which is why acting early matters most." },
        { q: "Is this useful if my hair looks fine now?", a: "Yes. The value is in seeing a tendency before it shows, so you can protect the hair you have rather than react once thinning has started." },
      ],
    },
  },
  {
    slug: "nutrigenomics",
    href: "/dna-tests/nutrigenomics",
    name: "Nutrigenomics",
    kind: "panel",
    kicker: "Nutrition panel",
    tagline: "How food actually works for your body: caffeine, carbs, salt, and the vitamins you're most likely running low on. Eat for the body you have.",
    blurb: "Nutrition · caffeine, carbs and vitamins",
    chip: "90+ food traits",
    genes: "90+ genes",
    turnaround: "~2 weeks",
    priceUS: "$99", wasUS: "$129", priceIN: "₹3,999", wasIN: "₹4,999",
    detail: {
      intro:
        "The same meal lands differently in different bodies. Nutrigenomics reads how yours handles caffeine, carbs, salt and fat, and which vitamins you are built to run short on, so eating well finally gets personal.",
      coversTitle: "What your nutrition genes reveal",
      covers: [
        { group: "Caffeine and carbs", note: "How fast you clear caffeine and how your body handles carbohydrates." },
        { group: "Vitamins you may miss", note: "Where you are prone to running low, like vitamin D and B12." },
        { group: "Salt, sugar and fat", note: "Your sensitivity to sodium, sugar and saturated fat." },
        { group: "Weight and metabolism", note: "How your genes shape fullness, snacking and how you respond to exercise." },
      ],
      forYou: [
        "You want to eat for your body, not the latest diet",
        "You take supplements without knowing if you need them",
        "You are fine-tuning energy, weight or training",
      ],
      findings: [
        { label: "Caffeine clearance", value: "Fast", tone: "optimal" },
        { label: "Vitamin D", value: "Runs low", tone: "fine" },
        { label: "Salt sensitivity", value: "Higher", tone: "attention" },
      ],
      sampleNote: "One five-minute saliva swab at home · report in about two weeks · kit delivery and home pickup included.",
      faqs: [
        { q: "Will this give me a meal plan?", a: "It gives you the traits a good plan should be built on, like fast caffeine clearance or a tendency to run low on vitamin D, in plain language. It is guidance for you and a dietitian, not a rigid diet." },
        { q: "Should I start taking supplements based on it?", a: "Use it as a conversation starter with your physician. It flags where you may run low, but a blood test confirms your current levels before you add anything." },
      ],
    },
  },
];

/* ---- single-focus popular DNA tests ---- */
export const POPULAR_DNA: readonly DnaProduct[] = [
  {
    slug: "rheumatology-dna",
    href: "/dna-tests/rheumatology-dna",
    name: "Rheumatology DNA",
    kind: "single",
    kicker: "Joints and immune system",
    tagline: "Your genetic risk for arthritis and autoimmune conditions, often visible before the first symptom.",
    blurb: "Joints and immune system · arthritis and autoimmune risk",
    chip: "35+ genes",
    genes: "35+ genes",
    turnaround: "~2 weeks",
    priceUS: "$89", wasUS: "$119", priceIN: "₹3,499", wasIN: "₹4,499",
    detail: {
      intro:
        "Autoimmune and joint conditions often run quietly in families for years before anyone notices. This report reads the genes behind rheumatoid arthritis, lupus and related conditions, so you can watch the right signs early.",
      coversTitle: "What this report reveals",
      covers: [
        { group: "Rheumatoid arthritis", note: "Your inherited risk, including the HLA-DRB1 markers most tied to it." },
        { group: "Autoimmune tendency", note: "Genetic signals for lupus, psoriasis and related conditions." },
        { group: "Inflammation drive", note: "How strongly your immune system tends toward chronic inflammation." },
      ],
      forYou: [
        "Autoimmune or joint problems run in your family",
        "You have early aches you want to understand",
        "You want to catch a treatable condition before it advances",
      ],
      findings: [
        { label: "Rheumatoid arthritis", value: "Elevated", tone: "attention" },
        { label: "Lupus signals", value: "Typical", tone: "optimal" },
        { label: "Inflammation drive", value: "Moderate", tone: "fine" },
      ],
      sampleNote: "One five-minute saliva swab at home · report in about two weeks · reviewed by a physician · kit and postage included.",
      faqs: [
        { q: "Does a high risk mean I will get arthritis?", a: "No. It means your genes carry more of the known risk, not a diagnosis. Many people with elevated risk never develop the condition, which is exactly why early awareness helps." },
        { q: "What do I do with an elevated result?", a: "Bring it to your physician. It is most useful alongside your symptoms and simple blood markers, and it can prompt earlier checks if joint pain or fatigue appear." },
      ],
    },
  },
  {
    slug: "cardiovascular-dna",
    href: "/dna-tests/cardiovascular-dna",
    name: "DNA Decoder Cardiovascular Panel",
    kind: "single",
    kicker: "Heart and blood vessels",
    tagline: "Inherited risk for heart attack, rhythm problems and high cholesterol, read from a single sample.",
    blurb: "Heart and blood vessels · heart attack and cholesterol risk",
    chip: "60+ genes",
    genes: "60+ genes",
    turnaround: "~2 weeks",
    priceUS: "$99", wasUS: "$129", priceIN: "₹3,999", wasIN: "₹4,999",
    detail: {
      intro:
        "Heart disease is the risk families pass down most often, and much of it is manageable when it is seen early. This report reads the genes behind heart attacks, cholesterol and rhythm problems, so prevention can start well ahead of symptoms.",
      coversTitle: "What this report reveals",
      covers: [
        { group: "Coronary artery disease", note: "Your inherited risk of heart attack, including the 9p21 risk region." },
        { group: "Familial cholesterol", note: "Genetic causes of very high LDL that standard tests can miss." },
        { group: "Heart rhythm", note: "Variants linked to inherited arrhythmias and sudden cardiac risk." },
      ],
      forYou: [
        "Heart disease or early heart attacks run in your family",
        "Your cholesterol is stubbornly high",
        "You want a head start on prevention",
      ],
      findings: [
        { label: "Coronary risk (9p21)", value: "Elevated", tone: "attention" },
        { label: "Familial cholesterol", value: "Not detected", tone: "optimal" },
        { label: "Rhythm variants", value: "Typical", tone: "optimal" },
      ],
      sampleNote: "One five-minute saliva swab at home · report in about two weeks · reviewed by a physician · kit and postage included.",
      faqs: [
        { q: "How is this different from a lipid panel?", a: "A lipid panel measures your cholesterol today; this reads the inherited risk behind it. Together they give a fuller picture, and the genetic view can flag causes a blood test alone would miss." },
        { q: "Can I lower a genetic heart risk?", a: "Often, yes. Genes set the starting point, but diet, exercise, blood pressure and, where needed, medication all move the odds. Seeing the risk early is what makes those choices count." },
      ],
    },
  },
  {
    slug: "nephrology-dna",
    href: "/dna-tests/nephrology-dna",
    name: "Nephrology DNA",
    kind: "single",
    kicker: "Kidney health",
    tagline: "Inherited kidney disease and filtration risk, so quiet problems are caught while they are still manageable.",
    blurb: "Kidney health · inherited kidney disease and filtration",
    chip: "25+ genes",
    genes: "25+ genes",
    turnaround: "~2 weeks",
    priceUS: "$89", wasUS: "$119", priceIN: "₹3,499", wasIN: "₹4,499",
    detail: {
      intro:
        "Kidneys rarely complain until a lot of function is already lost. This report reads the genes behind inherited kidney disease and filtration problems, so you can protect them long before routine tests would raise a flag.",
      coversTitle: "What this report reveals",
      covers: [
        { group: "Polycystic kidney disease", note: "Your risk for the most common inherited kidney condition, PKD." },
        { group: "Filtration and function", note: "Genetic signals tied to how well your kidneys filter over time." },
        { group: "Stone and mineral risk", note: "Tendencies toward kidney stones and mineral imbalance." },
      ],
      forYou: [
        "Kidney disease runs in your family",
        "You have high blood pressure or diabetes",
        "You want to protect kidney function early",
      ],
      findings: [
        { label: "PKD variants", value: "Not detected", tone: "optimal" },
        { label: "Filtration risk", value: "Moderate", tone: "fine" },
        { label: "Stone tendency", value: "Higher", tone: "attention" },
      ],
      sampleNote: "One five-minute saliva swab at home · report in about two weeks · reviewed by a physician · kit and postage included.",
      faqs: [
        { q: "Why test kidneys if I feel fine?", a: "Kidney disease is famously silent, and feeling fine is normal until function is well reduced. A genetic view can prompt simple monitoring years before symptoms appear." },
        { q: "What if I already have high blood pressure or diabetes?", a: "Then this is especially useful, since both put extra strain on your kidneys. Knowing your inherited risk helps you and your physician watch them more closely." },
      ],
    },
  },
  {
    slug: "diabetes-dna",
    href: "/dna-tests/diabetes-dna",
    name: "Diabetes DNA",
    kind: "single",
    kicker: "Blood sugar and insulin",
    tagline: "Your type 2 diabetes risk and how your body handles sugar, with time to change the outcome.",
    blurb: "Blood sugar and insulin · type 2 diabetes risk",
    chip: "45+ genes",
    genes: "45+ genes",
    turnaround: "~2 weeks",
    priceUS: "$79", wasUS: "$99", priceIN: "₹2,999", wasIN: "₹3,749",
    detail: {
      intro:
        "Type 2 diabetes builds slowly, and the years before it are exactly when it is easiest to prevent. This report reads the genes behind blood sugar and insulin, so you can act while small changes still make the biggest difference.",
      coversTitle: "What this report reveals",
      covers: [
        { group: "Type 2 diabetes risk", note: "Your inherited risk, including the TCF7L2 marker most linked to it." },
        { group: "Insulin and blood sugar", note: "How your body tends to manage glucose and insulin response." },
        { group: "Weight and metabolism", note: "Genetic traits that shape weight gain and how you burn energy." },
      ],
      forYou: [
        "Diabetes runs in your family",
        "You want to prevent rather than manage it",
        "You are working on weight, energy or blood sugar",
      ],
      findings: [
        { label: "Type 2 risk (TCF7L2)", value: "Elevated", tone: "attention" },
        { label: "Insulin response", value: "Typical", tone: "optimal" },
        { label: "Weight tendency", value: "Higher", tone: "fine" },
      ],
      sampleNote: "One five-minute saliva swab at home · report in about two weeks · reviewed by a physician · kit and postage included.",
      faqs: [
        { q: "If my risk is high, is diabetes inevitable?", a: "Not at all. Type 2 diabetes is one of the most preventable conditions, and genes are only part of the story. Seeing the risk early gives diet, movement and weight the time to change the outcome." },
        { q: "Does this replace an HbA1c test?", a: "No. This reads inherited risk, while an HbA1c shows your blood sugar now. They work best together, and a high genetic risk is a good reason to check your HbA1c regularly." },
      ],
    },
  },
  {
    slug: "cancer-genetics-dna",
    href: "/dna-tests/cancer-genetics-dna",
    name: "Hereditary Cancer Panel",
    kind: "single",
    kicker: "Inherited cancer risk",
    tagline: "Screens for inherited risk across the most commonly inherited cancers, including BRCA, once for a lifetime of earlier answers.",
    blurb: "Inherited cancer risk · 40+ genes including BRCA",
    chip: "40+ genes",
    genes: "40+ genes",
    turnaround: "~3 weeks",
    priceUS: "$149", wasUS: "$189", priceIN: "₹5,999", wasIN: "₹7,499",
    detail: {
      intro:
        "About one in ten cancers is inherited, and for those, knowing early changes everything. This report screens 40+ hereditary cancer genes, including BRCA1 and BRCA2, so you and your physician can plan screening around your real risk.",
      coversTitle: "What this report reveals",
      covers: [
        { group: "Breast and ovarian", note: "BRCA1 and BRCA2 and related genes behind hereditary breast and ovarian cancer." },
        { group: "Colorectal (Lynch)", note: "The Lynch syndrome genes tied to colorectal and related cancers." },
        { group: "Other hereditary cancers", note: "Additional genes linked to prostate, pancreatic and more." },
      ],
      forYou: [
        "Cancer runs in your family, especially before age 50",
        "You want screening built around your real risk",
        "You are planning ahead for yourself and relatives",
      ],
      findings: [
        { label: "BRCA1 / BRCA2", value: "1 to discuss", tone: "attention" },
        { label: "Lynch (MLH1)", value: "Typical", tone: "optimal" },
        { label: "Other genes", value: "Screened", tone: "fine" },
      ],
      sampleNote: "One five-minute saliva swab at home · report in about three weeks · reviewed by a physician with a counselor call included.",
      faqs: [
        { q: "Does a finding mean I have cancer?", a: "No. It means you carry an inherited variant that raises risk, not a diagnosis. Most people with a finding never develop the cancer, and earlier screening is what makes the difference." },
        { q: "Should my family be tested too?", a: "Possibly. Inherited variants are shared, so a finding can matter for parents, siblings and children. The included counselor call helps you decide who to tell and what to do next." },
      ],
    },
  },
];

export const DNA_PRODUCTS: readonly DnaProduct[] = [...FEATURE_PANELS, ...POPULAR_DNA];

export const DNA_CATALOG_SLUGS = [
  "dna-decoder-complete",
  "cardiovascular-dna",
  "cancer-genetics-dna",
  "dermacare",
  "tricocare",
  "nutrigenomics",
] as const;

export const DNA_CATALOG_PRODUCTS: readonly DnaProduct[] = DNA_CATALOG_SLUGS.map(
  (slug) => DNA_PRODUCTS.find((product) => product.slug === slug)!,
);

/* DNA Decoder Basic (live on mryoda.com: "Decode DNA, Detect Early", ₹16,999, 5 weeks, saliva kit).
   India only, and sold from the DNA Decoder page's packages section (2026-10-13, user's package order:
   Comprehensive ₹49,999, Basic, DermaCare, TrichoCare, Nutrigenomics). It has no /dna-tests detail page
   yet: it joins the cart catalog only, so it is not in DNA_CATALOG_SLUGS. The tagline is a placeholder
   until Joey sends the panel's own copy. */
export const DNA_DECODER_BASIC: DnaProduct = {
  slug: "dna-decoder-basic",
  href: "/dna-tests/dna-decoder-basic", // no page yet: the site-wide TestDrawer opens it as a side panel
  name: "DNA Decoder Basic",
  kind: "panel",
  kicker: "Decode DNA, detect early",
  tagline: "The essential DNA Decoder read: a first look at what your genes say about your health, from one saliva sample.",
  blurb: "Essential panel · decode DNA, detect early",
  chip: "Essential panel",
  genes: "Essential panel",
  turnaround: "~5 weeks",
  priceUS: "",
  wasUS: "",
  priceIN: "₹16,999",
  wasIN: "",
  regions: ["India"],
  detail: {
    intro: "The essential DNA Decoder read from one saliva sample.",
    coversTitle: "What it covers",
    covers: [],
    forYou: [],
    findings: [],
    sampleNote: "One five-minute saliva swab at home · report in about five weeks · kit delivery and home pickup included.",
    faqs: [],
  },
};

/* DNA Decoder page, India packages (2026-10-13, Sudhakar on WhatsApp: "comprehensive panel, other special
   panels, and the disease specific panels", 3 categories). Names, prices and turnaround from mryoda.com
   (/dna-decoder/tests). These sell from the DNA Decoder page only: no /dna-tests detail pages yet, so
   they join the cart catalog (src/lib/catalog.ts) but not DNA_CATALOG_SLUGS. Each `blurb` is
   "area · purpose", shortened from the live site's description. */
type IndiaOnlyInput = Omit<DnaProduct, "kind" | "href" | "chip" | "priceUS" | "wasUS" | "wasIN" | "regions" | "detail"> & { intro?: string; covers?: readonly string[] };
const indiaOnly = ({ intro, covers = [], ...p }: IndiaOnlyInput): DnaProduct => ({
  ...p,
  kind: "panel",
  href: `/dna-tests/${p.slug}`, // no page yet: the site-wide TestDrawer opens it as a side panel
  chip: p.genes,
  priceUS: "",
  wasUS: "",
  wasIN: "",
  regions: ["India"],
  detail: {
    intro: intro ?? p.tagline,
    coversTitle: "What it covers",
    covers: covers.map((group) => ({ group, note: "" })),
    forYou: [],
    findings: [],
    sampleNote: `Saliva kit · report in ${p.turnaround.replace("~", "about ")}.`,
    faqs: [],
  },
});

/* Sports Genetics: sold as a USA plan; the India price is not set yet, so the card asks visitors to enquire */
export const SPORTS_GENETICS_IN = indiaOnly({
  slug: "sports-genetics-in",
  name: "Sports Genetics",
  kicker: "Sports panel",
  tagline: "Recovery time, injury risk and endurance potential, read from your genes.",
  blurb: "Sports · recovery, injury risk and endurance",
  genes: "Sports panel",
  turnaround: "~5 weeks",
  priceIN: "",
});

export const DISEASE_PANELS_IN: readonly DnaProduct[] = [
  indiaOnly({ slug: "dd-cancer-genetics", intro: "Cancer begins with changes in the DNA of normal cells. Some cancers run in families: 5 to 10% of cases have an inherited component. Finding inherited variants helps estimate cancer risk, so prevention, monitoring and care can start earlier.", name: "Cancer Risk", kicker: "Cancer", tagline: "Inherited cancer risk, so screening can start early.", blurb: "Cancer · inherited cancer risk", genes: "Cancer genes", turnaround: "~6 weeks", priceIN: "₹25,000" }),
  indiaOnly({ slug: "dd-nephrology", intro: "Better genetic testing has uncovered many gene variations linked to kidney problems. This panel reads them for a clearer picture of inherited kidney disorders.", name: "Kidney Health", kicker: "Kidneys", tagline: "Genes linked to inherited kidney disorders.", blurb: "Kidneys · inherited kidney disorders", genes: "Kidney genes", turnaround: "~6 weeks", priceIN: "₹25,000" }),
  indiaOnly({ slug: "dd-pulmonary", intro: "Covers a range of inherited respiratory disorders, designed by our scientific team.", covers: ["Cystic fibrosis", "Myasthenic syndrome"], name: "Lung Health", kicker: "Lungs", tagline: "Inherited lung conditions, like cystic fibrosis.", blurb: "Lungs · inherited respiratory conditions", genes: "Lung genes", turnaround: "~6 weeks", priceIN: "₹25,000" }),
  indiaOnly({ slug: "dd-diabetes-obesity", intro: "Evaluates the genetic factors that can lead to insulin resistance and beta cell dysfunction, across a wide range of diabetes conditions and obesity.", name: "Diabetes & Weight", kicker: "Blood sugar and weight", tagline: "Genes behind insulin resistance, diabetes and obesity.", blurb: "Blood sugar and weight · diabetes and obesity risk", genes: "Metabolic genes", turnaround: "4 to 6 weeks", priceIN: "₹25,000" }),
  indiaOnly({ slug: "dd-rheumatology", intro: "Helps pinpoint and tell apart types of arthritis, improving how the condition is managed and how its course is predicted. Uses next-generation sequencing (NGS).", covers: ["Arthritis"], name: "Arthritis & Joints", kicker: "Joints", tagline: "Finds your type of arthritis to guide treatment.", blurb: "Joints · arthritis and autoimmune conditions", genes: "Joint genes", turnaround: "4 to 6 weeks", priceIN: "₹25,000" }),
  indiaOnly({ slug: "dd-neurology", intro: "Evaluates the genetic basis of how the nervous system works, for a thorough look at the factors behind neurological conditions.", name: "Brain & Nerves", kicker: "Brain and nerves", tagline: "Inherited conditions of the brain and nerves.", blurb: "Brain and nerves · inherited neurological conditions", genes: "Neuro genes", turnaround: "4 to 6 weeks", priceIN: "₹25,000" }),
];

/* sold from the DNA Decoder page only; the TestDrawer and the cart catalog read them alongside the catalog */
export const DNA_PAGE_ONLY_PRODUCTS: readonly DnaProduct[] = [DNA_DECODER_BASIC, SPORTS_GENETICS_IN, ...DISEASE_PANELS_IN];

export const dnaProductBySlug = (slug: string) => DNA_CATALOG_PRODUCTS.find((p) => p.slug === slug);
