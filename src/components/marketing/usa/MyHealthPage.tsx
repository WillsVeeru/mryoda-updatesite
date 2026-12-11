"use client";

import { MyHealthExperience, type MyHealthContent, type SystemItem } from "../MyHealthExperience";
import { MYHEALTH_FAQS_US, MYHEALTH_FAQS_ON_PAGE } from "@/lib/faq-data";

/* My Health · United States. The page itself lives in MyHealthExperience (shared with
   the India variant); this file carries the US voice: direct, one clean action, the
   products as features rather than a pricing wall. */

const SYSTEMS: readonly SystemItem[] = [
  { id: "heart", name: "Heart", tracks: "Cholesterol ratios, cardiac inflammation, blood pressure markers", insight: "Your LDL has dropped 12% since your last test. Your cardiac inflammation is stable.", state: 2 },
  { id: "liver", name: "Liver", tracks: "ALT, AST, bilirubin, albumin, GGT", insight: "Your liver enzymes are in range. No signs of fatty liver or inflammation.", state: 3 },
  { id: "kidney", name: "Kidneys", tracks: "Creatinine, BUN, GFR, electrolytes", insight: "Your kidney function markers are healthy across the board.", state: 3 },
  { id: "thyroid", name: "Thyroid", tracks: "TSH, Free T3, Free T4, antibodies", insight: "Your TSH is trending upward over three tests. Worth discussing with your doctor.", state: 1 },
  { id: "metabolic", name: "Metabolism", tracks: "Glucose, HbA1c, insulin, metabolic panel", insight: "Your fasting glucose is normal, but your HbA1c has increased slightly. Early signal to watch.", state: 1 },
  { id: "immune", name: "Immune", tracks: "CBC differentials, CRP, ESR", insight: "Your white blood cell count is normal. No signs of active infection or chronic inflammation.", state: 2 },
  { id: "nutritional", name: "Nutritional", tracks: "Vitamin D, B12, iron, folate, magnesium", insight: "Your vitamin D is at 18. That is low. Supplementation and retesting in 3 months recommended.", state: 0 },
  { id: "hormonal", name: "Hormonal", tracks: "Testosterone/estrogen, cortisol, DHEA", insight: "Your testosterone is in the lower-normal range. Trending down over two tests.", state: 1 },
  { id: "blood", name: "Blood", tracks: "RBC, WBC, hemoglobin, hematocrit, platelets", insight: "Your hemoglobin is 14.6. In range. No signs of anemia.", state: 2 },
  { id: "bone", name: "Bone", tracks: "Calcium, vitamin D, alkaline phosphatase", insight: "Calcium is normal. Vitamin D is low, which can affect bone density long term.", state: 1 },
  { id: "digestive", name: "Digestive", tracks: "Gut microbiome, if tested", insight: "Your gut bacteria diversity is moderate. Fiber intake may help improve balance.", state: 2 },
] as const;

const CONTENT: MyHealthContent = {
  prompt: {
    headline: "Let’s make this yours.",
    subline: "Just your first name. Nothing else.",
    field: "First name",
    button: "Show me",
    skip: "Skip, just show me a sample",
  },
  hero: {
    headline: (name) => (name ? `${name}, here’s what your body has been trying to tell you.` : "Here’s what your body has been trying to tell you."),
    subline: "One dashboard. Every result, mapped to you specifically. Biological age, tracked over time. A plan that changes as your numbers do.",
    cta: "Subscribe",
    ctaHref: "/membership",
  },
  body: {
    label: "Your body systems",
    headline: (name) => (name ? `${name}’s results, mapped to their body.` : "Your results, mapped to your body."),
    body: "Click into any system. Heart, liver, kidneys, thyroid, metabolism, and more, each scored from actual biomarkers. Anything worth a second look shows up in color before a single number does.",
    sampleLabel: (name) => (name ? `Illustrative example. ${name}’s actual results will look like this once testing is complete.` : "Illustrative example. Your actual results will look like this once testing is complete."),
  },
  systems: SYSTEMS,
  bioAge: {
    label: "Biological age",
    headline: (name) => (name ? `${name}’s calendar age is fixed. This number isn’t.` : "Your calendar age is fixed. This number isn’t."),
    body: "Calculated from blood biomarkers, genetics, and everyday vitals together. Not how many birthdays. How the body is actually performing. Watch it shift from one test to the next.",
    callouts: ["Blood biomarkers", "Genetics", "Everyday vitals"],
  },
  sorted: {
    label: "Blood work, sorted",
    headline: "Every marker sorted, not just listed.",
    body: "Four states, so it’s clear at a glance where things stand. Retest and the trend line shows which direction things are moving.",
    states: [
      { state: "Worth a look", meaning: "Outside the expected range" },
      { state: "Fine for now", meaning: "Just outside range, keep an eye on it" },
      { state: "In range", meaning: "Normal" },
      { state: "Optimal", meaning: "Better than normal" },
    ],
  },
  plan: {
    label: "The action plan",
    headline: "What to actually do about it.",
    body: "Results become specific next steps. Which marker to retest, and when. Which supplement the numbers suggest. When something is worth a conversation with a doctor rather than a change made alone.",
  },
  roadmap: {
    label: "Longevity roadmap",
    headline: "One score. And the reason behind every point.",
    body: "A full health profile as a single number out of 100, with the gap explained. At 71, the dashboard shows exactly which results account for the other 29, and what would close it.",
  },
  genetics: {
    label: "Genetics, in plain language",
    headline: "What DNA Decoder and MedMatch add, once tested.",
    body: "Genetic risk maps to the same body systems as blood work, no gene variant codes, no research paper. Just which conditions relate to which system. Photograph a prescription and MedMatch shows whether it suits your genetics, needs a dose adjustment, or is worth a doctor’s review first.",
  },
  eatMove: {
    label: "Eat and Move",
    eat: "A meal plan shaped by biomarkers, DNA, diet type, cuisine, and allergies. Photograph a meal and it logs the calories and macros automatically.",
    move: "Activity suggestions based on results and conditions. Log a workout, or the sport actually played.",
  },
  everyday: [
    {
      label: "Supplements and medication",
      headline: "One place for everything taken daily.",
      body: "Log by photographing the bottle or typing it in. Recommendations come from blood work and DNA.",
      finePrint: "Supplements only. Prescription medication is always a doctor’s call, never a recommendation from here.",
    },
    { label: "Wearables", headline: "Daily numbers, next to lab numbers.", body: "Connect Oura or Whoop. Heart rate, steps, sleep, calories, SpO2, and stress, sitting beside the bloodwork that explains them." },
    { label: "Family", headline: "One account, everyone looked after.", body: "Switch profiles and the dashboard updates for that person. Everyone’s results and plans in one place." },
    { label: "Consultations", headline: "Talk to someone who already has the results.", body: "Book a doctor, nutritionist, therapist, or fitness specialist. They open the full profile before the call starts." },
    { label: "Recheck", headline: "A nudge when it’s time again.", body: "Results flag which tests to repeat, and when. One tap adds them to the cart." },
    { label: "Already tested elsewhere", headline: "Upload it. Start here anyway.", body: "A report from any lab updates the profile the same way a Mr. Yoda test would." },
  ],
  faqs: MYHEALTH_FAQS_US,
  faqsOnPage: MYHEALTH_FAQS_ON_PAGE,
};

export function MyHealthPage() {
  return <MyHealthExperience content={CONTENT} />;
}
