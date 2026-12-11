"use client";

import { MyHealthExperience, type MyHealthContent, type SystemItem } from "./MyHealthExperience";
import { MYHEALTH_FAQS_IN, MYHEALTH_FAQS_ON_PAGE } from "@/lib/faq-data";

/* My Health · India. The page itself lives in MyHealthExperience (shared with the
   US variant); this file carries the India voice: warmer, family-first, rooted in how
   households already share health information. Not a translated copy of the US page. */

const SYSTEMS: readonly SystemItem[] = [
  { id: "heart", name: "Heart", tracks: "Cholesterol ratios, cardiac markers, blood pressure", insight: "Your LDL has dropped 12% since your last test. Your cardiac inflammation is stable.", state: 2 },
  { id: "liver", name: "Liver", tracks: "ALT, AST, bilirubin, albumin", insight: "Your liver enzymes are in range. No signs of fatty liver or inflammation.", state: 3 },
  { id: "kidney", name: "Kidneys", tracks: "Creatinine, eGFR, electrolytes", insight: "Your kidney function markers are healthy across the board.", state: 3 },
  { id: "thyroid", name: "Thyroid", tracks: "TSH, T3, T4", insight: "Your TSH is trending upward over three tests. Worth discussing with your doctor.", state: 1 },
  { id: "metabolic", name: "Metabolic", tracks: "Glucose, HbA1c, insulin", insight: "Your fasting glucose is normal, but your HbA1c has increased slightly. Early signal to watch.", state: 1 },
  { id: "immune", name: "Immune", tracks: "CBC differentials, CRP, ESR", insight: "Your white blood cell count is normal. No signs of active infection or chronic inflammation.", state: 2 },
  { id: "nutritional", name: "Nutritional", tracks: "Vitamin D, B12, iron, calcium", insight: "Your vitamin D is at 18. That is low. Supplementation and retesting in 3 months recommended.", state: 0 },
] as const;

const CONTENT: MyHealthContent = {
  prompt: {
    headline: "Let’s personalise this for you.",
    subline: "Just your name, that’s all we need for now.",
    field: "Your name",
    button: "Show me",
    skip: "Skip, just show me an example",
  },
  hero: {
    headline: (name) => (name ? `${name}, your whole health story, finally in one place.` : "Your whole health story, finally in one place."),
    subline: "Every report, explained simply. Shared with family the way you already do, without the group chat confusion.",
    cta: "Subscribe",
    ctaHref: "/membership",
  },
  body: {
    label: "Your body systems",
    headline: (name) => (name ? `${name}’s reports, mapped to their body.` : "Your reports, mapped to your body."),
    body: "Tap into any system. Heart, liver, kidneys, thyroid, and more, scored from actual reports. Anything that needs attention shows in colour, before a single number has to be read and decoded.",
    sampleLabel: (name) => (name ? `This is an example. ${name}’s actual reports will look like this once tested.` : "This is an example. Your actual reports will look like this once tested."),
  },
  systems: SYSTEMS,
  bioAge: {
    label: "Biological age",
    headline: () => "The number that matters more than the one on your birth certificate.",
    body: "Calculated from blood work, genetics, and everyday vitals together. Watch it shift with every test, not just read once and forgotten.",
    callouts: ["Blood work", "Genetics", "Everyday vitals"],
  },
  sorted: {
    label: "Reports, sorted",
    headline: "Every marker sorted, so you don’t have to Google it.",
    body: "Four simple states. No more staring at a PDF wondering if a number is bad.",
    states: [
      { state: "Needs a look", meaning: "Outside the expected range" },
      { state: "Fine for now", meaning: "Slightly outside range, worth watching" },
      { state: "In range", meaning: "Normal" },
      { state: "Optimal", meaning: "Better than normal" },
    ],
  },
  plan: {
    label: "What to do next",
    headline: "Not just numbers. What they actually mean for you.",
    body: "Which test to repeat, and when. Which supplement the reports suggest. When it’s worth calling a doctor rather than waiting it out.",
  },
  roadmap: {
    label: "Longevity roadmap",
    headline: "One score. And exactly why it isn’t 100.",
    body: "The whole health profile as a single number. If it’s 71, the dashboard shows precisely what accounts for the other 29, and what would close the gap.",
  },
  genetics: {
    label: "Genetics, in plain language",
    headline: "What DNA Decoder and MedMatch reveal, once tested.",
    body: "Genetic risk maps to the same body systems as blood work. No technical gene names, no confusing reports. Just what it means and for which part of the body. Upload a prescription and MedMatch shows whether the medicine suits your genetics.",
  },
  eatMove: {
    label: "Eat and Move",
    eat: "A meal plan built from biomarkers, DNA, diet preference, and regional cuisine. Photograph a meal, it logs itself.",
    move: "Activity suggestions based on reports and conditions. Log a workout, a walk, or a sport.",
  },
  everyday: [
    {
      label: "Supplements and medicines",
      headline: "Everyone’s medicines, in one place.",
      body: "Log by photographing the strip or bottle. Especially useful for tracking a parent’s daily medication, or your own.",
      finePrint: "Only supplement suggestions come from here. Any medicine is always prescribed by a doctor, never by this platform.",
    },
    { label: "Wearables", headline: "Daily numbers, next to your reports.", body: "Connect Oura or Whoop. Heart rate, steps, sleep, and more, sitting beside the blood work that explains them." },
    { label: "Family", headline: "One account for the whole family.", body: "Switch between profiles for parents, spouse, children. See everyone’s reports without separate logins or forwarded PDFs." },
    { label: "Consultations", headline: "Talk to a doctor who already has your reports.", body: "Book a doctor, nutritionist, or therapist. They see the full profile before the appointment starts, no repeating your history." },
    { label: "Recheck", headline: "A reminder when it’s time again.", body: "Reports flag which tests to repeat, and when. One tap books it." },
    { label: "Already tested elsewhere", headline: "Upload it. Start here anyway.", body: "A report from any other lab updates the profile the same way a Mr. Yoda test would." },
  ],
  faqs: MYHEALTH_FAQS_IN,
  faqsOnPage: MYHEALTH_FAQS_ON_PAGE,
};

export function MyHealthPage() {
  return <MyHealthExperience content={CONTENT} />;
}
