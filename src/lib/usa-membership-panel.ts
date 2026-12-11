import source from "./usa-panel-content.json";
import type { UsaTestPackage } from "./usa-test-packages";

// Preserve the supplied inventory, order, measured/calculated labels and draft status.
export const USA_PANEL = source;
export type UsaPanelCategory = (typeof source.categories)[number];
/* the URL slug of a category: /what-we-test/<slug>/ (11 Nov 2026) */
export const panelSlug = (name: string) => name.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const images = ["heart-and-cholesterol", "blood-sugar-and-diabetes", "liver-health", "kidney-health", "bone-and-vitamin-d", "thyroid", "hormones-and-adrenal", "nutrition-and-b-vitamins", "anemia-and-blood", "gut-and-immune-ibd", "bone-and-vitamin-d", "blood-sugar-and-diabetes", "hormones-and-adrenal", "hereditary-cancer-risk", "anemia-and-blood", "kidney-health", "kidney-health"];
const icons: UsaTestPackage["icon"][] = ["heart", "drop", "liver", "kidney", "bone", "thyroid", "hormones", "vitamins", "blood", "shield", "bone", "gut", "hormones", "shield", "blood", "kidney", "kidney"];
export const USA_MEMBERSHIP_CATEGORIES: UsaTestPackage[] = source.categories.map((category, i) => ({
  name: category.name,
  slug: `membership-category-${i + 1}`,
  imageSlug: images[i],
  description: "Tested at both of your yearly visits. Open any test to see what it measures, why it matters and what your result can tell you.",
  genes: 0,
  bloodTests: category.sourceCount,
  icon: icons[i],
  membershipCategory: category,
}));

/* Package-level copy from Praveen's "Final Panel Website Content" (mail of 6 Nov 2026), set in the membership
   framing Charan asked for (one membership, the full panel at two visits a year): his "one-time panel", "$299"
   and "Add to Cart" are not used. Wording otherwise his. */
export const USA_MEMBERSHIP_GUIDE = {
  included: "164 biomarkers at each of your two yearly visits: 66 measured tests, 63 calculated results and 35 profile results (complete blood count 16, urinalysis 11, urine microscopy 8).",
  types: "Measured tests are run directly on your sample. Calculated results are worked out from measured values (for example, eGFR from creatinine) and are not separate lab tests. Profile results are the individual readings from a single lab profile, such as a complete blood count.",
  receive: [
    "Results for all 164 biomarkers after each visit, grouped by health area in MyHealth.",
    "Calculated results are labeled separately from measured tests, so you can see which values were worked out from others.",
    "Your two visits side by side, so you can see what changed.",
    "Your results describe your health at the time of testing. They cannot predict every future condition or rule out disease, and tumor markers in this panel are not used on their own to screen for or diagnose cancer.",
  ],
  before: [
    "Plan to fast before your blood draw. Water is fine. Fasting matters for glucose, insulin, triglycerides and the insulin-resistance scores. Your booking confirmation will give the exact fasting time.",
    "Book a morning appointment if you can. Cortisol and testosterone are highest in the morning.",
    "If you have periods, note the first day of your last period. Estradiol, progesterone, LH and FSH change across the cycle.",
    "Avoid hard exercise the day before your test. It can temporarily raise creatine kinase (CK) and some liver enzymes.",
    "Tell us about any medications and supplements. High-dose biotin can affect some hormone and thyroid results, so you may be asked to pause it before testing.",
    "For the urine tests, a clean-catch, midstream sample gives the most reliable results.",
  ],
  whoFor: [
    "Designed for adults who want a broad, detailed view of their current health.",
    "Some results apply only to certain people. For example, PSA tests are relevant to people with a prostate.",
    "Tumor markers (AFP, CEA, CA 19-9, CA 15-3) are not cancer screening tests on their own. Any raised result should be followed up with your clinician.",
  ],
  disclaimer: "Testing gives information about your health at the time of testing. It cannot predict every future condition or rule out disease. Results should be reviewed with a qualified clinician.",
} as const;
