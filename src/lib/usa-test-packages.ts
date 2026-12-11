/** USA landing-page packages from the supplied "MrYoda Landing page - US and India" brief (the
 * "What we test" table: name, plain-terms line, genes analyzed, blood tests). Each is sold as its
 * own package (client, 2026-09-16: "these are separate packages"), so every row carries a slug that
 * is its cart key (`package:<slug>`, see src/lib/catalog.ts).
 */
/* the hand-drawn fallback glyph each package points at (src/components/marketing/usa/TestPackages.tsx) */
export const PACKAGE_ICON_KEYS = ["baseline", "heart", "drop", "iron", "liver", "kidney", "thyroid", "blood", "vitamins", "bone", "hormones", "shield", "pulse", "brain", "clot", "eye", "gut", "carrier"] as const;
export type PackageIconKey = (typeof PACKAGE_ICON_KEYS)[number];

export type UsaTestPackage = {
  imageSlug?: string;
  membershipCategory?: import("./usa-membership-panel").UsaPanelCategory;
  name: string;
  slug: string;
  /** the brief's "In plain terms" line */
  description: string;
  genes: number;
  bloodTests: number;
  icon: PackageIconKey;
  /** What the package includes, for the details drawer. The brief (2026-09-16) gives only the counts
   *  above; these lists are waiting on the client, and the drawer shows each section as soon as its
   *  list is filled in. */
  bloodTestNames?: readonly string[];
  geneNames?: readonly string[];
  conditions?: readonly string[];
};

export const USA_TEST_PACKAGES = [
  { name: "Basic Health Screen", slug: "basic-health-screen", description: "Everyday blood tests for the most common health issues, the routine checkup every plan starts with. 43 blood and lab tests, no genetic component.", genes: 0, bloodTests: 43, icon: "baseline" },
  { name: "Heart & Cholesterol", slug: "heart-and-cholesterol", description: "Checks the fats in your blood and the inherited genes that control them.", genes: 6, bloodTests: 31, icon: "heart" },
  { name: "Blood Sugar & Diabetes", slug: "blood-sugar-and-diabetes", description: "Measures your blood sugar control and screens for inherited diabetes.", genes: 10, bloodTests: 13, icon: "drop" },
  { name: "Iron Overload", slug: "iron-overload", description: "Checks how much iron your body stores and the main gene behind iron overload.", genes: 6, bloodTests: 5, icon: "iron" },
  { name: "Liver Health", slug: "liver-health", description: "Blood tests for liver function plus inherited causes of liver disease.", genes: 11, bloodTests: 16, icon: "liver" },
  { name: "Kidney Health", slug: "kidney-health", description: "Measures kidney filtering and looks for inherited kidney risk.", genes: 12, bloodTests: 10, icon: "kidney" },
  { name: "Thyroid", slug: "thyroid", description: "Checks thyroid hormone levels and inherited or autoimmune thyroid problems.", genes: 6, bloodTests: 10, icon: "thyroid" },
  { name: "Anemia & Blood", slug: "anemia-and-blood", description: "A full blood count plus inherited causes of anemia and blood disorders.", genes: 7, bloodTests: 17, icon: "blood" },
  { name: "Nutrition & B-Vitamins", slug: "nutrition-and-b-vitamins", description: "Checks vitamin B12, folate, and the genes that handle them.", genes: 7, bloodTests: 8, icon: "vitamins" },
  { name: "Bone & Vitamin D", slug: "bone-and-vitamin-d", description: "Measures calcium, vitamin D, and minerals, with inherited bone-mineral genes.", genes: 6, bloodTests: 5, icon: "bone" },
  { name: "Hormones & Adrenal", slug: "hormones-and-adrenal", description: "Checks sex and stress hormones with inherited hormone-pathway genes.", genes: 3, bloodTests: 22, icon: "hormones" },
  { name: "Hereditary Cancer Risk", slug: "hereditary-cancer-risk", description: "Screens for inherited cancer risk, guiding earlier and more precise screening.", genes: 28, bloodTests: 3, icon: "shield" },
  { name: "Heart Rhythm & Muscle", slug: "heart-rhythm-and-muscle", description: "Screens for inherited heart-muscle and heart-rhythm conditions.", genes: 50, bloodTests: 1, icon: "pulse" },
  { name: "Brain & Memory", slug: "brain-and-memory", description: "Screens for inherited Alzheimer's and dementia risk.", genes: 7, bloodTests: 0, icon: "brain" },
  { name: "Blood Clotting", slug: "blood-clotting", description: "Screens for an inherited tendency to form dangerous blood clots.", genes: 5, bloodTests: 0, icon: "clot" },
  { name: "Eye Health", slug: "eye-health", description: "Screens for inherited eye conditions such as macular degeneration.", genes: 6, bloodTests: 0, icon: "eye" },
  { name: "Gut & Immune / IBD", slug: "gut-and-immune-ibd", description: "Screens for inherited inflammatory bowel disease risk.", genes: 5, bloodTests: 0, icon: "gut" },
  { name: "Reproductive Carrier Screening", slug: "reproductive-carrier-screening", description: "For couples: are you a silent carrier of a condition you could pass to a child?", genes: 73, bloodTests: 0, icon: "carrier" },
] as const satisfies readonly UsaTestPackage[];

/* PLACEHOLDER PRICE, 2026-09-16: the brief lists no prices for the eighteen packages. Every package
   is priced the same on purpose so it reads as a placeholder, not a quote; replace with the client's
   list when it arrives (a per-package map can slot in here). The rupee pair was added 2026-09-17 when
   India's cards gained prices and Add buttons (user: "pricing and add buttons in india what we test
   cards also"); it mirrors the dollar pair's discount and is just as much a placeholder. */
export const USA_PACKAGE_PRICE = { priceUSD: "$149", wasUSD: "$179", priceIN: "₹3,999", wasIN: "₹4,799" } as const;
