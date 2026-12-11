import { testsFor, type ShopTest } from "./shop-data";
import { USA_TEST_PACKAGES, USA_PACKAGE_PRICE } from "./usa-test-packages";

// The homepage uses these packages in both regions. Explore adds only the twelve
// with both measurements, and only in India; names, counts and prices stay shared.
const AREAS: Record<string, { cat: string; organs: string[]; conditions: string[] }> = {
  "heart-and-cholesterol": { cat: "Heart & metabolic", organs: ["Heart"], conditions: ["Heart risk", "High cholesterol"] },
  "blood-sugar-and-diabetes": { cat: "Heart & metabolic", organs: ["Blood"], conditions: ["Diabetes"] },
  "iron-overload": { cat: "Nutrients & vitamins", organs: ["Blood", "Liver"], conditions: ["Liver health"] },
  "liver-health": { cat: "Liver & kidney", organs: ["Liver"], conditions: ["Liver health"] },
  "kidney-health": { cat: "Liver & kidney", organs: ["Kidney"], conditions: ["Kidney health"] },
  thyroid: { cat: "Hormones & thyroid", organs: ["Thyroid"], conditions: ["Thyroid disorders"] },
  "anemia-and-blood": { cat: "Foundational health", organs: ["Blood"], conditions: ["Anemia"] },
  "nutrition-and-b-vitamins": { cat: "Nutrients & vitamins", organs: ["Blood"], conditions: ["Fatigue & energy"] },
  "bone-and-vitamin-d": { cat: "Bone & joint", organs: ["Bone"], conditions: ["Bone health"] },
  "hormones-and-adrenal": { cat: "Hormones & thyroid", organs: ["Adrenal", "Reproductive"], conditions: [] },
  "hereditary-cancer-risk": { cat: "Foundational health", organs: [], conditions: ["Cancer screening"] },
  "heart-rhythm-and-muscle": { cat: "Heart & metabolic", organs: ["Heart"], conditions: ["Heart risk"] },
};

export const INDIA_GENETIC_TESTS: readonly ShopTest[] = USA_TEST_PACKAGES
  .filter((pkg) => pkg.genes > 0 && pkg.bloodTests > 0)
  .map((pkg) => ({
    slug: `genetic-${pkg.slug}`,
    packageSlug: pkg.slug,
    href: `/shop-tests/?kind=genetic&package=${pkg.slug}#catalog`,
    name: pkg.name,
    desc: pkg.description,
    price: USA_PACKAGE_PRICE.priceUSD,
    was: USA_PACKAGE_PRICE.wasUSD,
    priceIN: USA_PACKAGE_PRICE.priceIN,
    wasIN: USA_PACKAGE_PRICE.wasIN,
    kind: "panel",
    geneCount: pkg.genes,
    bloodTestCount: pkg.bloodTests,
    markerCount: 0,
    markers: [],
    tags: ["genetic", "genes", "dna", "blood", "genetic + blood"],
    regions: ["India"],
    ...AREAS[pkg.slug],
  }));

export const exploreTestsFor = (country: string): ShopTest[] =>
  country === "India" ? [...testsFor(country), ...INDIA_GENETIC_TESTS] : testsFor(country);

export const exploreCartId = (test: ShopTest): string =>
  test.packageSlug ? `package:${test.packageSlug}` : `shop:${test.slug}`;
