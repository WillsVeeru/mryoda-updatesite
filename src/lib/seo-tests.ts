/* SEO test landing pages (/tests/<slug>): each entry pairs search-intent copy
   with the real catalog tests (shop-data TESTS) a visitor can actually book.
   The static route folders under src/app/tests/<slug>/ read from this table. */
export interface SeoTestData {
  slug: string;
  metaTitle: string;
  metaDescription: string;
  keywords: readonly string[];
  eyebrow: string; // hero label, e.g. "Vitamin D test"
  heroStat: string; // the stat line used as the page headline
  whyTitle: string; // heading for the "Why test" section
  whyTest: string; // body copy for the "Why test" section
  featured: readonly string[]; // catalog TESTS slugs to feature, in display order
}

export const SEO_TESTS: readonly SeoTestData[] = [
  {
    slug: "vitamin-d-test",
    metaTitle: "Vitamin D Test",
    metaDescription:
      "Check your vitamin D levels with a single at-home blood draw. Physician reviewed, results in 24-48 hours. Book a vitamin D deficiency test with Mr Yoda.",
    keywords: ["vitamin d test", "vitamin d blood test", "check vitamin d levels", "vitamin d deficiency test"],
    eyebrow: "Vitamin D test",
    heroStat: "42% of the population is vitamin D deficient. Most don't know it until something else goes wrong.",
    whyTitle: "Why test your vitamin D",
    whyTest:
      "Vitamin D affects your bones, immune system, mood, and energy. Low levels are linked to fatigue, depression, frequent illness, and long-term bone loss. A single blood draw measures where you stand.",
    featured: ["vitamin-d-b12", "energy-panel", "bone-health-panel"],
  },
  {
    slug: "thyroid-test",
    metaTitle: "Thyroid Test",
    metaDescription:
      "Book a thyroid blood test covering TSH, Free T3, Free T4, and thyroid antibodies. Home sample collection, physician reviewed, results in 24-48 hours.",
    keywords: ["thyroid test", "thyroid panel", "TSH test", "thyroid blood test"],
    eyebrow: "Thyroid test",
    heroStat: "60% of people with a thyroid disorder have no idea. They blame stress, aging, or bad sleep.",
    whyTitle: "Why test your thyroid",
    whyTest:
      "Your thyroid controls metabolism, energy, weight, and mood. When it is off, everything feels off, but symptoms mimic a dozen other things. This panel measures TSH, Free T3, Free T4, and thyroid antibodies.",
    featured: ["thyroid-panel", "full-thyroid-panel"],
  },
  {
    slug: "testosterone-test",
    metaTitle: "Testosterone Test",
    metaDescription:
      "Measure total and free testosterone with one at-home blood draw. Physician reviewed, private results in 24-48 hours. Book a testosterone test with Mr Yoda.",
    keywords: ["testosterone test", "testosterone levels", "low testosterone test", "testosterone blood test"],
    eyebrow: "Testosterone test",
    heroStat: "Testosterone drops about 1% per year after 30. Most men never check until something breaks.",
    whyTitle: "Why test testosterone",
    whyTest:
      "Testosterone affects energy, muscle, mood, sleep, weight, and heart health. Low levels are common and treatable, but you can't fix what you haven't measured. This test covers total and free testosterone.",
    featured: ["testosterone", "mens-health-panel"],
  },
  {
    slug: "cholesterol-test",
    metaTitle: "Cholesterol Test",
    metaDescription:
      "Go beyond a basic lipid screen. Cholesterol ratios, ApoB, and cardiac inflammation markers from one home blood draw, physician reviewed in 24-48 hours.",
    keywords: ["cholesterol test", "lipid panel", "cholesterol blood test", "heart health blood test"],
    eyebrow: "Cholesterol test",
    heroStat: "Half of all heart attacks happen in people whose cholesterol looked normal on a basic screen.",
    whyTitle: "Why test beyond the basics",
    whyTest:
      "A standard check gives four numbers. This panel breaks down the ratios that predict risk: LDL particle count, HDL function, triglycerides, and cardiac inflammation markers. The numbers your cardiologist watches.",
    featured: ["heart-health-panel", "lipid-panel", "apob"],
  },
  {
    slug: "hba1c-test",
    metaTitle: "HbA1c Test",
    metaDescription:
      "HbA1c shows your three-month blood sugar average and catches prediabetes a fasting glucose can miss. Home draw, physician reviewed, results in 24-48 hours.",
    keywords: ["a1c test", "hba1c test", "blood sugar test", "prediabetes test", "diabetes blood test"],
    eyebrow: "HbA1c test",
    heroStat: "80% of people with prediabetes don't know. HbA1c catches what fasting glucose misses.",
    whyTitle: "Why test HbA1c",
    whyTest:
      "Fasting glucose shows one morning. HbA1c shows three months. It measures the average sugar attached to red blood cells, catching patterns a single reading can't. The test that separates prediabetes from normal.",
    featured: ["hba1c", "metabolic-panel"],
  },
  {
    slug: "std-testing",
    metaTitle: "STD Testing at Home",
    metaDescription:
      "Confidential STI testing for HIV, hepatitis B and C, syphilis, chlamydia, and gonorrhea. A phlebotomist comes to you. Private, encrypted results in 24-48 hours.",
    keywords: ["std testing", "sti test", "std test at home", "confidential std testing"],
    eyebrow: "STD testing",
    heroStat: "Most STIs have no symptoms. The only way to know is to test.",
    whyTitle: "Why test for STIs",
    whyTest:
      "Screens for HIV, hepatitis B and C, syphilis, chlamydia, gonorrhea, and herpes. A phlebotomist comes to your door. Results are private, encrypted, and visible only to you and the reviewing physician.",
    featured: ["sexual-health-screen", "hiv-screen"],
  },
  {
    slug: "iron-test",
    metaTitle: "Iron Test",
    metaDescription:
      "A complete iron panel: ferritin, serum iron, TIBC, and transferrin saturation from one home blood draw. Physician reviewed, results in 24-48 hours.",
    keywords: ["iron test", "ferritin test", "iron deficiency test", "iron panel blood test"],
    eyebrow: "Iron test",
    heroStat: "Iron deficiency is the most common nutritional deficiency in the world. And one of the easiest to miss.",
    whyTitle: "Why test your iron",
    whyTest:
      "Fatigue, brain fog, hair loss, cold hands, and shortness of breath can all trace back to iron. This panel measures ferritin, serum iron, TIBC, and transferrin saturation for the complete picture.",
    featured: ["iron-ferritin", "complete-blood-count", "energy-panel"],
  },
];

export const seoTestBySlug = (slug: string): SeoTestData | undefined => SEO_TESTS.find((t) => t.slug === slug);
