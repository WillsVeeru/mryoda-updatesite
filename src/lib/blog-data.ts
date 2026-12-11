/* ============================================================
   Blog content for the Mr Yoda Health marketing site.
   Plain-language, medically sober articles. Every article is
   reviewed by Dr. Praveen and points to a relevant product page.
   Content gives general ranges only, never a diagnosis or dosing,
   and always sends the reader back to their physician.

   Each article carries a category (the /blog tabs), an ISO publish
   date, a popularity rank (1 = most read; ranks 1-3 form the
   "Popular stories" carousel), a cover, tags and the references
   listed at the end of the article. Articles marked `draft` were
   seeded for review and show a "Draft for review" chip in dev.
   ============================================================ */

import type { Country } from "@/context/region.context";
import { offersProduct } from "@/lib/region-features";
import { queryTokens, tokenHit } from "@/lib/shop-data";

export type ArticleCategory = "Diagnostics" | "DNA Decoder" | "MedMatch" | "Yodaara" | "Other";

/** Tab order on /blog. `key` is the ?cat= value; `source` is the region-features
    product key, so a category disappears wherever its product is not offered. */
export const ARTICLE_CATEGORIES: readonly { key: string; label: ArticleCategory; source?: "dna" | "medmatch" | "yodaara" }[] = [
  { key: "diagnostics", label: "Diagnostics" },
  { key: "dna-decoder", label: "DNA Decoder", source: "dna" },
  { key: "medmatch", label: "MedMatch", source: "medmatch" },
  { key: "yodaara", label: "Yodaara", source: "yodaara" },
  { key: "other", label: "Other" },
];

export interface ArticleReference {
  /** citation text shown to the reader */
  label: string;
  /** publisher, e.g. "MedlinePlus" */
  source: string;
  href: string;
}

export interface ArticleCover {
  src: string;
  alt: string;
  /** literal Tailwind object-position class (portrait files need one) */
  pos?: string;
}

export interface ArticleSection {
  h: string;
  paras: string[];
}

export interface ArticleLink {
  /** where the in-article CTA sends the reader */
  href: string;
  /** the page name, used on the CTA button and card */
  label: string;
  /** one line that frames the CTA */
  blurb: string;
}

export interface ArticleCta {
  /** action-first button label, e.g. "Book a thyroid panel" */
  label: string;
  /** where the booking CTA sends the reader */
  href: string;
}

export interface Article {
  slug: string;
  title: string;
  dek: string;
  targetKeyword: string;
  category: ArticleCategory;
  /** ISO calendar date, e.g. "2026-08-27" (no time, no zone) */
  publishedAt: string;
  updatedAt?: string;
  /** 1 = most popular; the three lowest ranks form the hero carousel */
  popularity: number;
  cover: ArticleCover;
  tags: readonly string[];
  references: readonly ArticleReference[];
  /** omit = shown in both regions */
  regions?: readonly Country[];
  /** seeded for review; shows a "Draft for review" chip outside production */
  draft?: boolean;
  linksTo: ArticleLink;
  cta: ArticleCta;
  readMinutes: number;
  reviewer: string;
  sections: ArticleSection[];
  takeaways: string[];
}

export const REVIEWER = "Dr. Praveen";
export const AUTHOR = "Mr Yoda Team";

/* shared references (real, stable topic pages) */
const REF = {
  mlpBloodTesting: { label: "What You Need to Know About Blood Testing", source: "MedlinePlus", href: "https://medlineplus.gov/lab-tests/what-you-need-to-know-about-blood-testing/" },
  mlpLabResults: { label: "How to Understand Your Lab Results", source: "MedlinePlus", href: "https://medlineplus.gov/lab-tests/how-to-understand-your-lab-results/" },
  nhsBloodTests: { label: "Blood tests", source: "NHS", href: "https://www.nhs.uk/conditions/blood-tests/" },
} as const;

export const ARTICLES: readonly Article[] = [
  /* 1 ────────────────────────────────────────────────────── */
  {
    slug: "what-does-a-cbc-test-show",
    title: "Understanding your CBC report, without the jargon",
    dek: "The complete blood count is the most ordered blood test in the world. Here is what each part of it is really measuring.",
    targetKeyword: "what does cbc test show",
    readMinutes: 6,
    reviewer: REVIEWER,
    linksTo: {
      href: "/complete-blood-count",
      label: "Complete Blood Count (CBC)",
      blurb: "Order a CBC and get plain-language results in about a day.",
    },
    cta: { label: "Book a CBC", href: "/complete-blood-count" },
    category: "Diagnostics",
    publishedAt: "2026-08-14",
    updatedAt: "2026-09-02",
    popularity: 2,
    cover: { src: "/character/mryoda-cbc-guide.jpg", alt: "Mr Yoda walking through a complete blood count report", pos: "object-center" },
    tags: ["CBC", "blood count", "anemia", "hemoglobin"],
    references: [
      { label: "Complete Blood Count (CBC)", source: "MedlinePlus", href: "https://medlineplus.gov/lab-tests/complete-blood-count-cbc/" },
      { label: "Anemia", source: "MedlinePlus", href: "https://medlineplus.gov/anemia.html" },
      { label: "Anaemia fact sheet", source: "World Health Organization", href: "https://www.who.int/news-room/fact-sheets/detail/anaemia" },
      REF.nhsBloodTests,
    ],
    sections: [
      {
        h: "It counts three families of cells",
        paras: [
          "A complete blood count, or CBC, looks at the cells floating in your blood. Those cells fall into three groups: red blood cells, which carry oxygen; white blood cells, which run your immune defense; and platelets, which help your blood clot. A single tube of blood is enough to count all three.",
          "The value of a CBC is that these three lines tell very different stories. One panel can hint at anemia, an infection, and a clotting problem at the same time. That is why it shows up in almost every checkup, hospital admission, and workup for unexplained symptoms.",
          "The test itself is quick. A single small draw, usually from a vein in your arm, gives the lab enough to run the whole count. Most people need no special preparation for a CBC alone, though if it is bundled with other tests you may be asked to fast. The analysis is automated and fast, which is part of why results often come back within a day.",
        ],
      },
      {
        h: "Red cells and hemoglobin: the oxygen line",
        paras: [
          "The red cell numbers are usually the first thing people look at. Hemoglobin is the protein that carries oxygen, and hematocrit is the share of your blood made up of red cells. When both run low, the general term is anemia, which can leave you tired, pale, or short of breath on stairs that never used to bother you.",
          "The CBC also reports the size and content of your red cells. MCV describes how large the average red cell is, and RDW describes how much the cell sizes vary. These extra numbers help a physician tell one cause of anemia from another, for example low iron versus low vitamin B12. On their own the labels mean little; together they point toward a cause worth investigating.",
          "The opposite can also happen. When red cell values run high, it can reflect something as simple as dehydration, or living at high altitude, or in some cases a condition that deserves a closer look. As always, the number is a prompt to understand the context rather than a conclusion in itself.",
        ],
      },
      {
        h: "White cells: the immune line",
        paras: [
          "White blood cells are your body's responders. A CBC gives a total white cell count and, when a differential is included, breaks that total into types such as neutrophils, lymphocytes, monocytes, eosinophils, and basophils. Each type tends to rise in different situations.",
          "A higher white cell count often accompanies an infection or inflammation. A lower count can follow certain viral illnesses or medications. The pattern across the five types adds context. Because so many everyday things nudge these numbers, a single reading outside the range is rarely alarming by itself. It is the pattern, your symptoms, and any trend over time that matter.",
          "A useful example is the split between neutrophils and lymphocytes. Neutrophils tend to lead the response to bacterial infections, while lymphocytes are more central to viral ones. A physician reading the differential uses these tendencies as gentle hints, never as proof, since the same shift can have many causes.",
        ],
      },
      {
        h: "Platelets: the clotting line",
        paras: [
          "Platelets are tiny cell fragments that plug small injuries and start the clotting process. The CBC reports how many you have. Too few can mean easier bruising or bleeding, while a high count can show up during inflammation or after some infections.",
          "As with the other lines, one value slightly outside the reference range is common and often harmless. Your physician reads the platelet count alongside the rest of the panel rather than in isolation.",
        ],
      },
      {
        h: "Why the reference ranges are not pass or fail",
        paras: [
          "Every result sits next to a reference range, which is simply the middle band where most healthy people fall. Ranges shift slightly with age, sex, pregnancy, altitude, and even the lab that ran the sample. A value just outside the band is not automatically a problem, and a value inside it does not rule everything out.",
          "This is why a CBC is a screening tool, not a diagnosis. It flags where to look next. A result that stands out usually leads to a conversation, a repeat test, or a more specific follow-up rather than an immediate answer.",
        ],
      },
      {
        h: "Questions worth asking about your CBC",
        paras: [
          "When you review a CBC with a physician, a few questions help turn a page of numbers into something useful. Ask which values, if any, sit outside the reference range, and by how much, since a result a whisker outside the band is read very differently from one far beyond it. Ask whether the finding fits your symptoms, or whether it is more likely an incidental blip worth simply rechecking.",
          "It is also worth asking how this result compares with any earlier CBC you have had. A single count is a snapshot, but the direction of travel over months or years often tells a clearer story than any one figure. If something does look off, ask what the sensible next step is, whether that is a repeat test, a more specific follow-up, or simply keeping an eye on it.",
          "Finally, ask when you should test again. For a healthy baseline, a CBC is not something most people need often, while an ongoing issue may call for a closer rhythm of checks. Your physician can set an interval that matches your situation rather than a generic schedule, which is far more useful than testing on a hunch.",
        ],
      },
      {
        h: "When a CBC is worth ordering",
        paras: [
          "A CBC is a reasonable baseline if you feel persistently tired, notice easy bruising, are recovering from an illness, or simply want a general health snapshot. It is also standard before many procedures and during the monitoring of ongoing conditions.",
          "Whatever prompts the test, read the results with a physician. They can place the numbers against your history and symptoms, decide whether anything needs a second look, and spare you the anxiety of interpreting a lone out-of-range value on your own.",
        ],
      },
    ],
    takeaways: [
      "A CBC counts three cell families: red cells, white cells, and platelets.",
      "Red cell values screen for anemia; white cells reflect immune activity; platelets relate to clotting.",
      "Extra labels like MCV and RDW help point toward a cause, not a diagnosis.",
      "A value just outside the reference range is common and often harmless.",
      "Always review your results with a physician who knows your history.",
    ],
  },

  /* 2 ────────────────────────────────────────────────────── */
  {
    slug: "normal-vitamin-d-levels",
    title: "Vitamin D deficiency is more common in India than most people realize",
    dek: "Plenty of sunshine, yet low numbers everywhere — often down to desk jobs and limited outdoor time. Here is how to read your result and what the ranges mean.",
    targetKeyword: "normal vitamin d levels",
    readMinutes: 5,
    reviewer: REVIEWER,
    linksTo: {
      href: "/tests/vitamin-d-test",
      label: "Vitamin D Test",
      blurb: "Check your vitamin D level from home and see where you stand.",
    },
    cta: { label: "Book a vitamin D test", href: "/tests/vitamin-d-test" },
    category: "Diagnostics",
    publishedAt: "2026-07-29",
    popularity: 3,
    regions: ["India"],
    cover: { src: "/character/mryoda-vitamin-d.jpg", alt: "Mr Yoda in the morning sun with a vitamin D reminder", pos: "object-center" },
    tags: ["vitamin D", "vitamins", "bone health", "deficiency"],
    references: [
      { label: "Vitamin D Test", source: "MedlinePlus", href: "https://medlineplus.gov/lab-tests/vitamin-d-test/" },
      { label: "Vitamin D: Fact Sheet for Consumers", source: "NIH Office of Dietary Supplements", href: "https://ods.od.nih.gov/factsheets/VitaminD-Consumer/" },
      { label: "Vitamin D", source: "NHS", href: "https://www.nhs.uk/conditions/vitamins-and-minerals/vitamin-d/" },
      { label: "Vitamin D", source: "MedlinePlus", href: "https://medlineplus.gov/vitamind.html" },
    ],
    sections: [
      {
        h: "What the test actually measures",
        paras: [
          "When a lab checks your vitamin D, it usually measures a form called 25-hydroxyvitamin D, written as 25-OH D. This is the storage form that best reflects how much vitamin D your body has built up from sunlight, food, and supplements over the past several weeks.",
          "In most reports the result is given in nanograms per milliliter, shortened to ng/mL. Some labs use nanomoles per liter instead, or nmol/L, which produces larger numbers for the same level. Check which unit your report uses before comparing it to any figure you read online.",
          "There is a second form, called 1,25-dihydroxyvitamin D, that some people see mentioned. It is the active form, but it is not the one used for routine screening because it does not reflect your overall stores as well. For everyday testing, 25-OH D is the number that matters, and it is the one almost every general vitamin D test reports.",
        ],
      },
      {
        h: "The general ranges",
        paras: [
          "Guidelines vary between organizations, but a widely used framework in ng/mL looks roughly like this. Below 20 is generally described as deficient. Between 20 and 30 is often called insufficient. Around 30 to 50 is the range many clinicians consider sufficient for most adults. Very high readings, well above the sufficient band, can be a sign of over-supplementation.",
          "These bands are a guide, not a verdict. The right target can differ depending on your age, bone health, pregnancy, and other conditions, which is exactly why the number is best interpreted by someone who knows your history.",
          "It also helps to know that expert bodies do not fully agree on where the lines sit. Some set the sufficient threshold a little lower, others a little higher, and the debate is ongoing. So rather than fixating on a single cutoff, it is more useful to know roughly which band you fall into and whether you are trending up or down over time.",
        ],
      },
      {
        h: "Why levels drop",
        paras: [
          "Vitamin D is often called the sunshine vitamin because your skin makes it in response to sunlight. Levels tend to fall when you spend most of your day indoors, live in a cloudier or higher-latitude climate, cover most of your skin, or have darker skin, which needs more sun to make the same amount.",
          "Diet plays a smaller role, since few foods carry much vitamin D naturally. Age matters too, because the skin becomes less efficient at making it over time. None of these factors alone confirms a low level, but together they explain why a large share of people test lower than they expect.",
        ],
      },
      {
        h: "What low levels can feel like",
        paras: [
          "Low vitamin D is often quiet, with no clear symptoms at all. When symptoms do appear they tend to be vague, such as tiredness, aching muscles, or a general sense of being run down. Over a long period, low levels can affect how your body handles calcium and bone strength.",
          "Because these signs overlap with so many other things, symptoms alone cannot tell you your level. A blood test is the only way to know the actual number.",
          "This is part of why testing is worthwhile even when you feel fine. Vitamin D supports how your body absorbs and uses calcium, which matters for bone strength over the long run. A quiet, low-grade shortfall can persist for years without ever producing an obvious symptom, so a measurement often tells you more than how you feel does.",
        ],
      },
      {
        h: "When to retest, and what can move the number",
        paras: [
          "Because 25-OH D reflects several weeks of accumulated vitamin D, it changes slowly, so there is little point testing it too often. If you are correcting a low level, a repeat check a few months later usually shows whether your routine is working. Once you are in a comfortable range, an occasional test, perhaps once a year or as your physician suggests, is enough to confirm you are holding steady.",
          "A few everyday things nudge the number in predictable ways. Levels tend to be higher at the end of a sunny summer and lower after a long winter spent mostly indoors, so the season you test in is worth noting. Starting or stopping a supplement, a change in how much time you spend outside, and shifts in body weight can all move the result between one test and the next.",
          "When you get the number, a short conversation covers the essentials. Ask which band you fall into, whether your result explains any symptoms you have noticed, and what a sensible plan looks like if it is low. Ask too when to retest, so you are checking often enough to see progress but not so often that normal variation muddies the picture.",
        ],
      },
      {
        h: "If your level comes back low",
        paras: [
          "A low result is common and usually manageable, but the right response depends on how low it is and on the rest of your health. This is a case where more is not automatically better. Very high doses taken without guidance can push levels too far and cause problems of their own.",
          "Bring the number to a physician or pharmacist. They can advise on a sensible plan, whether through more sunlight, diet, or a supplement dose suited to you, and suggest when to retest. Because 25-OH D reflects several weeks of history, a repeat test is usually spaced a few months out rather than repeated quickly.",
          "If you already take a supplement, testing helps you check that it is doing what you expect, neither too little nor too much. Levels can be brought into range and then maintained with a steady, sensible routine rather than large corrective doses. The aim is a stable, healthy level, confirmed by an occasional test, rather than a number chased as high as possible.",
        ],
      },
    ],
    takeaways: [
      "Vitamin D is usually reported as 25-OH D in ng/mL, so check your units first.",
      "A common framework: under 20 deficient, 20 to 30 insufficient, roughly 30 to 50 sufficient.",
      "Indoor lifestyles, cloudier climates, darker skin, and older age all lower levels.",
      "Symptoms are often vague or absent, so a blood test is the only way to know.",
      "Do not self-prescribe high doses. Discuss a plan and a retest time with a clinician.",
    ],
  },

  /* 3 ────────────────────────────────────────────────────── */
  {
    slug: "hba1c-explained",
    title: "HbA1c explained: your 3-month blood sugar snapshot",
    dek: "One number that summarizes months of blood sugar, no fasting required. Here is what HbA1c is and how the ranges work.",
    targetKeyword: "what is hba1c",
    readMinutes: 5,
    reviewer: REVIEWER,
    linksTo: {
      href: "/tests/hba1c-test",
      label: "HbA1c Test",
      blurb: "Get your three-month blood sugar average with a simple blood draw.",
    },
    cta: { label: "Book an HbA1c test", href: "/tests/hba1c-test" },
    category: "Diagnostics",
    publishedAt: "2026-06-17",
    popularity: 5,
    cover: { src: "/character/mryoda-report-guidance.jpg", alt: "Mr Yoda explaining a three-month blood sugar report", pos: "object-center" },
    tags: ["HbA1c", "blood sugar", "diabetes", "prediabetes"],
    references: [
      { label: "Hemoglobin A1C (HbA1c) Test", source: "MedlinePlus", href: "https://medlineplus.gov/lab-tests/hemoglobin-a1c-hba1c-test/" },
      { label: "Understanding A1C", source: "American Diabetes Association", href: "https://diabetes.org/about-diabetes/a1c" },
      { label: "Diabetes Testing", source: "Centers for Disease Control and Prevention", href: "https://www.cdc.gov/diabetes/diabetes-testing/index.html" },
      { label: "Diabetes fact sheet", source: "World Health Organization", href: "https://www.who.int/news-room/fact-sheets/detail/diabetes" },
    ],
    sections: [
      {
        h: "What HbA1c measures",
        paras: [
          "HbA1c, sometimes written A1c, measures how much sugar has attached to the hemoglobin inside your red blood cells. Hemoglobin is the protein that carries oxygen, and when blood sugar is higher, more of it sticks to that protein. The result is reported as a percentage.",
          "Because the sugar stays attached for the life of the cell, the test captures an average rather than a single moment. That makes it very different from a fingerstick reading, which only shows your level right now.",
          "You may also see the result reported a second way, in units called mmol/mol, which some labs and countries use alongside the percentage. The two describe the same thing on different scales, so if your report looks unfamiliar, check which unit is being shown before comparing it to a target.",
        ],
      },
      {
        h: "Why it reflects about three months",
        paras: [
          "Red blood cells live for roughly three months before your body replaces them. At any given time your blood holds cells of many different ages, so the amount of sugar stuck to them reflects your average blood sugar across that span.",
          "This is why HbA1c is often called a three-month snapshot. A single sugary meal the night before will not swing it, and there is no need to fast for the test. It smooths out the daily ups and downs into one figure.",
          "It is worth knowing that recent weeks count for more than older ones. Because your body is constantly replacing red cells, the most recent month or so has the biggest influence on the result. So if your blood sugar has changed lately, the HbA1c will lean toward that recent pattern rather than weighting all three months equally.",
        ],
      },
      {
        h: "How the ranges work",
        paras: [
          "A commonly used framework puts an HbA1c below 5.7 percent in the normal range. From 5.7 to 6.4 percent is often described as prediabetes, a zone where blood sugar is higher than ideal but not yet in the diabetes range. A result of 6.5 percent or above, usually confirmed on a second test, is one of the standard thresholds for diabetes.",
          "These cutoffs are guidelines, and a single result near a boundary is not the whole picture. Clinicians confirm and interpret them alongside your symptoms, other tests, and history rather than treating one number as final.",
          "For people already managing diabetes, HbA1c plays a slightly different role. Instead of being a screening threshold, it becomes a way to see how well blood sugar has been controlled over recent months, and a target is usually set individually with a physician. The same number, then, can be read as a screen or as a progress check depending on the situation.",
        ],
      },
      {
        h: "What it is good at, and what it is not",
        paras: [
          "HbA1c is convenient and stable. No fasting, no timing around meals, and one draw covers months of trend. That makes it a strong tool for screening and for tracking how blood sugar changes over time.",
          "It does have blind spots. Because it depends on red blood cells, anything that changes how long those cells live can skew the result. Recent blood loss, some anemias, pregnancy, and certain hemoglobin variants can make the number read higher or lower than your true average. In those cases a physician may lean on other tests instead.",
          "HbA1c also will not catch short, sharp swings in blood sugar. Two people can share the same average yet have very different day-to-day patterns, one steady and one full of highs and lows. That is why HbA1c is often paired with other measures, such as a fasting glucose or day-to-day readings, when a fuller picture is needed.",
        ],
      },
      {
        h: "What else can move your HbA1c",
        paras: [
          "A few things beyond blood sugar can shift an HbA1c reading, which is why context matters. Because the test depends on red blood cells and how long they live, anything that shortens or lengthens their lifespan can tilt the result. Recent blood loss or a transfusion, iron deficiency, pregnancy, and certain inherited hemoglobin variants are common examples a physician will keep in mind.",
          "Day-to-day life has less effect than many people expect. You do not need to fast, a single heavy meal will not swing the figure, and short-term stress or a poor night of sleep will not meaningfully change it. That stability is exactly what makes the test useful, but it also means a genuinely changed result usually reflects a real shift in your average blood sugar rather than a one-off.",
        ],
      },
      {
        h: "When to retest, and what to ask",
        paras: [
          "HbA1c is a slow-moving number, so it is rechecked in months, not days. If a result lands in the prediabetes band, a repeat test after a few months of changes to diet and activity shows whether the trend is bending in the right direction. For someone already managing diabetes, a check every few months is a common rhythm, adjusted by a physician to the situation.",
          "A few questions make the result more useful. Ask which band your number falls in and whether it needs confirming on a second test. Ask whether anything in your health might be skewing it higher or lower, and what a realistic target looks like for you. Then agree on when to test next, so you can watch the direction of travel rather than react to a single reading.",
        ],
      },
      {
        h: "Reading your result",
        paras: [
          "If your HbA1c comes back in the prediabetes range, it is best seen as an early warning rather than a diagnosis, and often one that responds well to changes in diet, activity, and weight. A result in the diabetes range calls for a proper clinical assessment.",
          "Whatever your number, discuss it with a physician. They can confirm it if needed, factor in anything that might skew red blood cells, and help you decide on next steps and when to retest. HbA1c is usually rechecked every few months, not week to week.",
        ],
      },
    ],
    takeaways: [
      "HbA1c measures sugar bound to hemoglobin and is reported as a percentage.",
      "It reflects roughly three months of average blood sugar, with no fasting needed.",
      "A common framework: under 5.7 normal, 5.7 to 6.4 prediabetes, 6.5 and above diabetes.",
      "Conditions that affect red blood cells can skew the result higher or lower.",
      "Confirm and interpret any borderline or high result with a physician.",
    ],
  },

  /* 4 ────────────────────────────────────────────────────── */
  {
    slug: "blood-tests-that-catch-problems-early",
    title: "Why an annual full body checkup actually matters",
    dek: "Some of the most useful tests flag trouble long before you feel a thing. Here is why one visit a year is worth it.",
    targetKeyword: "preventive blood tests",
    readMinutes: 7,
    reviewer: REVIEWER,
    linksTo: {
      href: "/shop-tests",
      label: "Explore Tests",
      blurb: "Browse physician-authorized panels and build your own baseline.",
    },
    cta: { label: "Book a preventive panel", href: "/shop-tests" },
    category: "Diagnostics",
    publishedAt: "2026-08-27",
    popularity: 1,
    cover: { src: "/character/mryoda-prevention.jpg", alt: "Mr Yoda guiding a preventive full body checkup", pos: "object-center" },
    tags: ["preventive care", "full body checkup", "annual health check", "screening"],
    references: [
      { label: "Health Checkup", source: "MedlinePlus", href: "https://medlineplus.gov/healthcheckup.html" },
      { label: "NHS Health Check", source: "NHS", href: "https://www.nhs.uk/conditions/nhs-health-check/" },
      { label: "Noncommunicable diseases fact sheet", source: "World Health Organization", href: "https://www.who.int/news-room/fact-sheets/detail/noncommunicable-diseases" },
      REF.mlpLabResults,
    ],
    sections: [
      {
        h: "Why early matters",
        paras: [
          "Many of the conditions that shape long-term health are quiet for years. Blood sugar drifts up, cholesterol builds, or a nutrient slowly runs low while you feel completely normal. By the time symptoms arrive, the process has often been underway for a long time.",
          "Preventive blood tests are useful because they can catch these shifts early, while they are still easy to act on. None of them diagnoses anything on its own. They give you and your physician a baseline and an early signal. Below are five that come up again and again in preventive care.",
          "One idea ties them all together. A single result is a snapshot, but a series of results is a trend, and a trend is far more revealing. Establishing your numbers while you feel healthy gives you a personal reference point, so that a later change stands out clearly even if every value still sits inside the normal range.",
        ],
      },
      {
        h: "1. A lipid panel for heart risk",
        paras: [
          "A lipid panel measures cholesterol and triglycerides, including LDL, the fraction most linked to the buildup that narrows arteries. Raised levels usually cause no symptoms for years, which is exactly why measuring them matters.",
          "Some people also add ApoB, a marker that counts the number of harmful cholesterol particles and that many clinicians find informative alongside standard LDL. A lipid panel gives your physician the numbers to estimate cardiovascular risk and decide whether anything needs attention.",
        ],
      },
      {
        h: "2. HbA1c for blood sugar",
        paras: [
          "HbA1c reflects your average blood sugar over about three months. It is one of the standard ways to spot prediabetes, the in-between zone where blood sugar is higher than ideal but has not reached the diabetes range.",
          "Catching that early band is valuable because it often responds well to changes in diet, movement, and weight. A simple draw, no fasting required, can surface a trend years before it would otherwise announce itself. Because the number reflects roughly three months of blood sugar, it also smooths out the odd indulgent week and shows the underlying direction of travel.",
        ],
      },
      {
        h: "3. hs-CRP for hidden inflammation",
        paras: [
          "High-sensitivity C-reactive protein, or hs-CRP, is a sensitive marker of inflammation in the body. Persistently raised levels have been linked with cardiovascular risk and can add context to a heart workup.",
          "Because many everyday things can nudge it, including a recent cold or injury, hs-CRP is read as part of a bigger picture rather than on its own. Interpreted with the rest of your results, it can help refine an estimate of long-term risk.",
        ],
      },
      {
        h: "4. TSH for thyroid function",
        paras: [
          "TSH is the front-line thyroid test. The thyroid sets much of your metabolic pace, and an underactive or overactive gland can quietly drive fatigue, weight change, mood shifts, and more.",
          "Thyroid problems are common, treatable, and easy to miss because the symptoms are so ordinary. A TSH check is a low-effort way to rule the thyroid in or out when something feels off, or simply to establish a baseline.",
        ],
      },
      {
        h: "5. Ferritin and vitamin D for nutrient stores",
        paras: [
          "Ferritin reflects your body's iron stores and can fall well before a standard blood count looks abnormal. Low iron is a frequent and very fixable cause of fatigue, hair thinning, and reduced stamina.",
          "Vitamin D is another common quiet shortfall, especially for people who spend most of their time indoors. Both are easy to measure and, when low, straightforward to address with guidance. Together they cover two of the most common nutrient gaps behind everyday tiredness.",
        ],
      },
      {
        h: "Questions to bring to your physician",
        paras: [
          "Preventive tests are most valuable as the start of a conversation, so it helps to arrive with a few questions ready. Ask which of these markers make sense for you given your age, family history, and any symptoms, since the right panel for one person is not the right panel for another. There is little point testing something you and your physician have no plan to act on.",
          "When results come back, ask how yours compare with any earlier numbers, because a value drifting within the normal range can still be a meaningful trend. Ask whether anything sits outside the expected band, what might explain it, and whether it needs a repeat check or a more specific follow-up. If everything looks healthy, ask how often you should recheck to keep the baseline current.",
          "It also helps to be clear about what these tests will not do. None of them diagnoses a condition on its own, and a single flagged value is a prompt to look closer, not a verdict. Kept in that frame, a preventive panel gives your physician a head start and gives you a set of numbers to build on over the years.",
        ],
      },
      {
        h: "How to use these",
        paras: [
          "You do not need every test at once. A sensible approach is to establish a baseline, then repeat the relevant ones over time so you can watch the trend, which is often more telling than any single reading. Many people find it practical to group a few of these into one draw, since a single appointment can cover heart, blood sugar, thyroid, and nutrient markers together.",
          "Decide what to check, and how often, with a physician who can tailor it to your age, family history, and goals. They can also make sense of anything that comes back outside the expected range and advise on what, if anything, to do next. Preventive testing is at its best as a conversation starter, giving your next appointment a clear focus rather than a blank page.",
        ],
      },
    ],
    takeaways: [
      "Many serious conditions stay silent for years, which is why baselines are useful.",
      "Lipids and ApoB track heart risk; HbA1c tracks blood sugar trends.",
      "hs-CRP flags hidden inflammation and adds context to a heart workup.",
      "TSH screens a common, treatable cause of fatigue and weight change.",
      "Ferritin and vitamin D catch two of the most common nutrient gaps early.",
      "Choose which tests and how often with a physician, and watch the trend over time.",
    ],
  },

  /* 5 ────────────────────────────────────────────────────── */
  {
    slug: "thyroid-symptoms-women-ignore",
    title: "Thyroid symptoms women ignore",
    dek: "Thyroid problems are common in women and easy to dismiss because the signs look like ordinary life. Here is what to watch for.",
    targetKeyword: "thyroid symptoms women",
    readMinutes: 6,
    reviewer: REVIEWER,
    linksTo: {
      href: "/tests/thyroid-test",
      label: "Thyroid Test",
      blurb: "Check your thyroid with a simple blood test and know for sure.",
    },
    cta: { label: "Book a thyroid panel", href: "/tests/thyroid-test" },
    category: "Diagnostics",
    publishedAt: "2026-05-20",
    popularity: 4,
    cover: { src: "/blog-thyroid.webp", alt: "A woman in soft window light, lost in thought", pos: "object-[50%_42%]" },
    tags: ["thyroid", "TSH", "women's health", "fatigue"],
    references: [
      { label: "TSH (Thyroid-stimulating Hormone) Test", source: "MedlinePlus", href: "https://medlineplus.gov/lab-tests/tsh-thyroid-stimulating-hormone-test/" },
      { label: "Hypothyroidism (Underactive)", source: "American Thyroid Association", href: "https://www.thyroid.org/hypothyroidism/" },
      { label: "Underactive thyroid (hypothyroidism)", source: "NHS", href: "https://www.nhs.uk/conditions/underactive-thyroid-hypothyroidism/" },
      { label: "Thyroid Diseases", source: "MedlinePlus", href: "https://medlineplus.gov/thyroiddiseases.html" },
    ],
    sections: [
      {
        h: "Why the thyroid matters",
        paras: [
          "The thyroid is a small gland in your neck that sets the pace of your metabolism. When it makes too little hormone, everything tends to slow down. When it makes too much, everything speeds up. Either way, the effects reach your energy, weight, mood, skin, and cycle.",
          "Thyroid conditions are more common in women, and the risk rises with age and around big hormonal shifts such as pregnancy and menopause. They are also very treatable, which makes recognizing them worthwhile.",
          "What makes them tricky is that the gland tends to drift slowly rather than fail overnight. Symptoms often build over months, each one small enough to explain away, until they add up to a picture that is easy to see in hindsight but hard to spot in the moment. That slow onset is the main reason thyroid problems go unnoticed for so long.",
        ],
      },
      {
        h: "The underactive signs that get brushed off",
        paras: [
          "An underactive thyroid, where the gland makes too little hormone, is the more common pattern. Its signs are easy to attribute to a busy life: persistent tiredness that sleep does not fix, feeling cold when others are comfortable, gradual weight gain, dry skin, and hair that thins or sheds.",
          "There is often a mental side too, such as low mood, brain fog, or a general flatness. Because each of these has many possible causes, they rarely trigger a thyroid check on their own. It is the cluster, arriving together and lingering, that is worth paying attention to.",
        ],
      },
      {
        h: "The overactive signs",
        paras: [
          "An overactive thyroid, where the gland makes too much hormone, tends to look like the opposite. Think unexpected weight loss, a racing or pounding heart, feeling hot and sweaty, shakiness, trouble sleeping, and anxiety or irritability that seems out of proportion.",
          "These symptoms can be mistaken for stress or too much caffeine. As with the underactive pattern, no single one confirms anything, but several together deserve a proper look. Some people also notice a change in the neck itself, such as mild swelling, or in the eyes, and those signs are worth mentioning to a clinician even if everything else feels minor.",
        ],
      },
      {
        h: "The clues tied to your cycle",
        paras: [
          "Thyroid hormone and the menstrual cycle are closely linked, so changes here are an important and often overlooked clue. Periods can become heavier, lighter, more frequent, or less predictable when thyroid levels drift.",
          "Thyroid issues can also affect fertility and can surface or shift during and after pregnancy. If your cycle changes noticeably alongside other symptoms on this list, it is a reasonable reason to raise the thyroid with a clinician. Because the thyroid and the reproductive hormones are so intertwined, a check often makes sense when planning a pregnancy or when periods change without an obvious explanation.",
        ],
      },
      {
        h: "Why these symptoms get ignored",
        paras: [
          "The core problem is that thyroid symptoms are ordinary. Tiredness, weight change, and low mood are things almost everyone feels at some point, and they are easy to explain away as stress, aging, or a hard season of life.",
          "That is precisely why a blood test is so useful. It replaces guesswork with a measurement and can settle the question either way, rather than leaving you to wonder whether the fatigue means something. If the thyroid turns out to be normal, that is genuinely useful information too, since it points you and your physician toward looking elsewhere for the cause.",
        ],
      },
      {
        h: "When to test, and what to ask",
        paras: [
          "There is no need to test the moment a single symptom appears, since almost everyone feels tired or run down from time to time. What tips the balance toward a check is a cluster of the signs above arriving together and lingering for weeks, or symptoms that show up around a major hormonal shift such as after childbirth or during the transition to menopause. Those are reasonable moments to raise the thyroid with a clinician.",
          "A few questions help you make sense of the result. Ask whether your TSH sits inside the reference range and, if it is borderline, whether a repeat test in a few weeks would clarify the direction. Ask whether a fuller panel, adding free T4, free T3, or antibodies, would add anything useful in your case, and whether your symptoms fit the pattern the numbers show.",
          "If the thyroid turns out to be working normally, that is worth knowing too, because it steers you and your physician toward other explanations rather than leaving the question open. Either way, agree on when to recheck. Thyroid levels can drift over time, so a marker that looks fine today may be worth revisiting if symptoms return or change.",
        ],
      },
      {
        h: "What the test looks at",
        paras: [
          "The front-line thyroid test is TSH, a hormone from the pituitary that signals the thyroid. A fuller panel can add free T4 and free T3, the thyroid's own hormones, and sometimes antibodies that point to an autoimmune cause. Together they show whether the gland is underactive, overactive, or working normally.",
          "One reassuring point is that TSH often moves before you feel your worst, which is what makes the test valuable for catching a shift early. A borderline result may simply prompt a repeat check a few weeks later to see which way things are heading, rather than any immediate action.",
          "If your symptoms fit, a thyroid test is a low-effort next step. Review the results with a physician, who can interpret the pattern, order anything further if needed, and guide treatment. A thyroid test describes how your gland is working. It does not replace a clinical assessment.",
        ],
      },
    ],
    takeaways: [
      "The thyroid sets your metabolic pace, and problems are more common in women.",
      "Underactive signs include fatigue, feeling cold, weight gain, dry skin, and low mood.",
      "Overactive signs include weight loss, a racing heart, feeling hot, and anxiety.",
      "Cycle changes are a common and overlooked clue worth mentioning to a clinician.",
      "TSH is the front-line test; a fuller panel adds T4, T3, and sometimes antibodies.",
      "A test measures how your thyroid works; a physician interprets and guides treatment.",
    ],
  },

  /* 6 ────────────────────────────────────────────────────── */
  {
    slug: "at-home-blood-testing-how-it-works",
    title: "At-home blood testing: how it works",
    dek: "Ordering a blood test from your couch sounds too easy. Here is the real process, from booking to results, and where it fits.",
    targetKeyword: "at home blood test",
    readMinutes: 6,
    reviewer: REVIEWER,
    linksTo: {
      href: "/how-it-works",
      label: "How It Works",
      blurb: "See the full process from booking to physician-reviewed results.",
    },
    cta: { label: "Book an at-home test", href: "/shop-tests" },
    category: "Diagnostics",
    publishedAt: "2026-04-22",
    popularity: 7,
    cover: { src: "/character/mryoda-home-collection.jpg", alt: "Mr Yoda arriving at a home with a sample collection kit", pos: "object-center" },
    tags: ["home collection", "how it works", "phlebotomist", "booking"],
    references: [REF.mlpBloodTesting, REF.nhsBloodTests, REF.mlpLabResults],
    sections: [
      {
        h: "The idea in one line",
        paras: [
          "At-home blood testing brings the parts of a lab visit that can travel to you, and keeps the parts that must stay in a lab where they belong. You choose a test online, a sample is collected without a clinic trip, and the analysis happens in the same kind of accredited lab a hospital would use.",
          "The result is a process that is more convenient without cutting corners on the science. Here is how each step actually works.",
          "The appeal is easy to see. Skipping the travel, the waiting room, and the time off work removes a lot of the friction that keeps people from testing at all. For anyone who has put off a checkup simply because scheduling it felt like a chore, that convenience is the whole point, and it does not come at the cost of a proper result.",
        ],
      },
      {
        h: "Step one: choose and book",
        paras: [
          "You start by picking the test or panel you want and booking online. Behind the scenes, the order is reviewed and authorized by a physician, which is what makes it a legitimate lab order rather than a novelty.",
          "You pick a time and place that suits you, usually your home, and enter a few basic health details. Some tests have simple preparation, such as fasting for a set number of hours, and those instructions are shared before your appointment. Following them matters, because a fasting test read after a meal can come back misleadingly high, so a little planning here protects the quality of your result.",
        ],
      },
      {
        h: "Step two: the sample",
        paras: [
          "There are two common ways a sample gets collected. In the first, a trained phlebotomist comes to your home and draws blood the same way a clinic would, into proper tubes, then hands it off to the lab.",
          "In the second, a small kit lets you collect a few drops yourself, often from a fingertip, and mail it back. Which method applies depends on the test, since some markers need a full venous draw while others work from a smaller sample. Either way, the goal is a clean sample that reaches the lab in good condition.",
        ],
      },
      {
        h: "Step three: the lab",
        paras: [
          "This is the part that does not change. Your sample is processed in an accredited laboratory using the same instruments and quality controls behind tests ordered in a hospital or clinic. The convenience is in the collection, not the analysis.",
          "Turnaround depends on the test, but many common panels are ready in about a day once the sample arrives. More specialized tests can take longer. Behind the scenes, accredited labs run regular quality checks and calibrations, which is the machinery that lets a result you collected at home carry the same weight as one drawn in a clinic.",
        ],
      },
      {
        h: "Step four: your results",
        paras: [
          "Results are delivered securely, usually to an online account, and good services present them in plain language with your values shown against reference ranges rather than as a wall of numbers. Many also have a physician review the results.",
          "Clear presentation helps you understand what you are looking at, but it is a starting point for a conversation, not a diagnosis. Anything unexpected is worth discussing with a physician who can place it against your history. Good services make it easy to download or share your results, so you can bring them to an appointment and pick up the conversation without repeating the test.",
        ],
      },
      {
        h: "Questions to ask before you order",
        paras: [
          "A little planning before you book makes the whole process smoother. Check whether the test needs any preparation, such as fasting or timing around a medication, and whether it uses a home visit from a phlebotomist or a self-collection kit, since that changes what your appointment looks like. Confirm the lab is accredited and that a physician reviews the order and the results, because that quiet layer of oversight is what makes the number trustworthy.",
          "It is also worth thinking ahead about the result itself. Ask how and when results are delivered, whether you can download or share them easily, and what support is on offer if something comes back unexpected. Knowing in advance how you will get an ambiguous value interpreted saves a lot of worry later, and it means you can take a clear next step rather than sit with an open question.",
        ],
      },
      {
        h: "Is it accurate, and where are the limits",
        paras: [
          "When a sample is collected correctly and run in an accredited lab, at-home testing is designed to meet the same standards as testing ordered in a clinic. The main variables are collection quality and correct preparation, which is why clear instructions matter.",
          "There are a few practical things you can do to keep the result clean. Follow any fasting or timing instructions, stay hydrated before a blood draw, and if you are collecting a sample yourself, take your time and follow the kit steps in order. Small habits like these make the difference between a sample the lab can run smoothly and one that has to be repeated.",
          "At-home testing does not replace everything. Urgent symptoms, a physical examination, imaging, and complex care still need a clinic or hospital. Think of home testing as an easy way to screen, to establish a baseline, and to track trends, with your physician as the place you take the results.",
        ],
      },
    ],
    takeaways: [
      "You order online, a sample is collected without a clinic trip, and an accredited lab runs it.",
      "Orders are authorized by a physician behind the scenes.",
      "Samples come either from a home visit by a phlebotomist or a small self-collection kit.",
      "The lab analysis is the same standard as a clinic; only the collection changes.",
      "Many common panels return in about a day, presented against reference ranges.",
      "Home testing is great for screening and tracking, but urgent care still needs a clinic.",
    ],
  },

  /* 7 ────────────────────────────────────────────────────── */
  {
    slug: "blood-test-without-a-doctor",
    title: "Blood test without a doctor: what you can order",
    dek: "You can order many blood tests yourself, no appointment first. Here is how direct-access testing works and where its limits are.",
    targetKeyword: "blood test without doctor",
    readMinutes: 6,
    reviewer: REVIEWER,
    linksTo: {
      href: "/shop-tests",
      label: "Explore Tests",
      blurb: "See every panel you can order yourself, with transparent pricing.",
    },
    cta: { label: "Book a test yourself", href: "/shop-tests" },
    category: "Diagnostics",
    publishedAt: "2026-03-25",
    popularity: 8,
    cover: { src: "/blog-nodoctor.webp", alt: "A young man looking ahead, considering his next step", pos: "object-[50%_28%]" },
    tags: ["direct-access testing", "self-ordered tests", "physician review", "booking"],
    references: [REF.mlpBloodTesting, REF.mlpLabResults, REF.nhsBloodTests],
    sections: [
      {
        h: "What direct-access testing means",
        paras: [
          "For a long time, most blood tests started with a doctor's visit and a referral. Direct-access testing changes the entry point. You can choose a test yourself, order it online, and get your results, without booking an appointment first.",
          "It is worth being precise about what this does and does not mean. You are ordering the test directly, but there is still a physician involved in the background, and there is still a clear line where a professional needs to step in. Both matter.",
        ],
      },
      {
        h: "There is still a physician behind it",
        paras: [
          "In most places, a blood test is a medical order, so a licensed physician reviews and authorizes the tests offered for self-ordering. That authorization is what keeps the process legitimate and the lab work properly requisitioned.",
          "So the more accurate phrase is testing without a doctor's appointment rather than testing with no doctor at all. You skip the referral visit, but the medical oversight that makes a lab order valid is still there. The rules differ from place to place, and some tests are restricted no matter what, but for the common panels this quiet layer of authorization is what separates a legitimate service from a gimmick.",
        ],
      },
      {
        h: "What you can typically order",
        paras: [
          "The tests best suited to self-ordering are the well-established ones with clear, widely used reference ranges. That includes a complete blood count, cholesterol and other lipids, HbA1c for blood sugar, thyroid tests such as TSH, and common nutrients like vitamin D, B12, and ferritin.",
          "These are the everyday panels people use to build a baseline, keep an eye on a known area of interest, or check on a symptom. They are informative and low-risk to run, which is why they make up the bulk of direct-access menus. More specialized or higher-stakes tests, on the other hand, tend to stay within a clinical setting, because interpreting them safely usually needs a fuller picture of your health.",
        ],
      },
      {
        h: "When self-ordering fits well",
        paras: [
          "Self-ordering shines for a few clear jobs. Establishing a baseline while you feel healthy gives you something to compare against later. Tracking a metric over time, such as watching cholesterol or an iron level respond to changes, is easier when you can test on your own schedule.",
          "It is also useful for peace of mind and for privacy, since some people prefer to check certain things discreetly. In all of these cases you are gathering information, which is a sensible thing to do. It can also make a later appointment more efficient, because you arrive with recent numbers in hand rather than spending the visit arranging tests you could have done in advance.",
        ],
      },
      {
        h: "Where a doctor is still essential",
        paras: [
          "The limits are just as important as the freedom. If you have urgent or severe symptoms, do not order a test and wait. Seek medical care. Testing is not the right tool for an emergency.",
          "You also need a professional to interpret and act on results, especially anything abnormal or unexpected. A number outside the range can have many explanations, and turning a result into a diagnosis or a treatment plan is a clinical judgment, not something to attempt from a search engine. Ongoing conditions and prescriptions belong with a physician too.",
          "It also helps to be honest with yourself about anxiety. If you know that an ambiguous result will worry you, it is worth planning in advance how you will get it interpreted, so a single unexpected value does not send you spiraling. A brief conversation with a clinician usually resolves far more uncertainty than hours of searching ever will.",
        ],
      },
      {
        h: "What can affect your result",
        paras: [
          "Ordering a test yourself puts more of the preparation in your hands, and small details can change what the number shows. Fasting tests, such as some glucose and lipid panels, need to be taken after the stated hours without food, since eating beforehand can push the result higher. Hydration, the time of day, recent exercise, and certain supplements can all nudge specific markers, so it is worth reading the instructions for each test rather than assuming they are all the same.",
        ],
      },
      {
        h: "When to retest, and questions to ask",
        paras: [
          "How often to repeat a test depends on what you are watching. A one-off baseline taken while you feel well may not need repeating for a year or more, while a marker you are actively tracking, such as an iron level you are trying to raise, may warrant a check after a few months to see the trend. Testing too often rarely adds much and can turn normal variation into needless worry.",
          "When you take a result to a physician, a few questions focus the conversation. Ask whether anything sits outside the expected range and what might explain it, whether the finding fits any symptoms, and whether it needs confirming or following up. Ask too what a sensible retest interval would be. That way the numbers you gathered on your own schedule feed directly into a clear plan rather than sitting unread.",
        ],
      },
      {
        h: "How to do it well",
        paras: [
          "Used sensibly, direct-access testing puts useful information in your hands and can make a later conversation with your physician more focused and productive. The key is to treat the result as data, not as an answer.",
          "Order tests that match a clear question, follow any preparation instructions, and take anything surprising to a physician. That combination gives you the convenience of ordering yourself with the safety of proper interpretation.",
        ],
      },
    ],
    takeaways: [
      "Direct-access testing lets you order many tests without a referral appointment.",
      "A physician still authorizes the tests in the background, so it is oversight, not no doctor at all.",
      "Well-established panels suit self-ordering: CBC, lipids, HbA1c, thyroid, and common nutrients.",
      "It works well for baselines, tracking trends, and private peace-of-mind checks.",
      "Urgent symptoms need care now, not a test, and abnormal results need professional interpretation.",
      "Treat results as data to bring to a physician, not as a diagnosis.",
    ],
  },
  /* 8 · DNA Decoder ─────────────────────────────────────────── */
  {
    slug: "what-a-dna-test-can-and-cannot-tell-you",
    title: "What a DNA test can and cannot tell you",
    dek: "Your DNA never changes, which is what makes reading it once so useful, and also why it is easy to over-read. Here is what a genetic report is really saying.",
    targetKeyword: "what does a dna test tell you",
    category: "DNA Decoder",
    publishedAt: "2026-07-08",
    popularity: 6,
    draft: true,
    cover: { src: "/character/mryoda-dna-lab.jpg", alt: "Mr Yoda in a lab beside a DNA helix", pos: "object-center" },
    tags: ["DNA", "genetics", "hereditary risk", "saliva test"],
    references: [
      { label: "What is genetic testing?", source: "MedlinePlus Genetics", href: "https://medlineplus.gov/genetics/understanding/testing/genetictesting/" },
      { label: "Direct-to-Consumer Genetic Testing", source: "MedlinePlus Genetics", href: "https://medlineplus.gov/genetics/understanding/dtcgenetictesting/" },
      { label: "Genetic and genomic testing", source: "NHS", href: "https://www.nhs.uk/conditions/genetic-and-genomic-testing/" },
      { label: "Genetic Testing FAQ", source: "National Human Genome Research Institute", href: "https://www.genome.gov/FAQ/Genetic-Testing" },
    ],
    readMinutes: 6,
    reviewer: REVIEWER,
    linksTo: {
      href: "/dna-decoder",
      label: "DNA Decoder",
      blurb: "Read your DNA once, with a physician's review, and keep the answers for life.",
    },
    cta: { label: "Explore DNA Decoder", href: "/dna-decoder" },
    sections: [
      {
        h: "Blood work tells you today. DNA tells you what to watch for.",
        paras: [
          "A blood test is a snapshot. Your cholesterol this month, your blood sugar this quarter, your vitamin D after a winter indoors. Those numbers move, which is exactly why they are worth repeating. DNA is different. The sequence you were born with does not change, so a genetic report describes tendencies you carry rather than the state you are in today.",
          "Both kinds of answer matter, and they answer different questions. Blood work catches what is happening now. A genetic report points at what could happen next, sometimes years before anything shows up in a routine panel. Read together, they give you the moment you are in and the road ahead.",
          "Because the code itself is fixed, most people only need to read it once. What improves over time is the interpretation, as research adds meaning to variants we already know about. A good genetic report is therefore written to be kept and revisited, not repeated every year like a lipid panel.",
        ],
      },
      {
        h: "What a report like this actually covers",
        paras: [
          "Clinical-grade panels usually look at a handful of things. Inherited disease risk: variants linked to a higher chance of certain cancers, heart conditions and type 2 diabetes. Medication response: how the enzymes built from your genes process common drugs. Carrier status: variants you carry without symptoms but could pass on to a child. And nutrition and wellness traits, from how you handle caffeine and lactose to the vitamins you tend to run low on. Some reports add ancestry.",
          "The DNA Decoder panel, for example, reads more than 700,000 markers from a single saliva swab and reports on inherited risk across 40+ conditions, response to 260+ medications, carrier status for 100+ inherited conditions and 90+ food and nutrient traits. Every report is reviewed by a physician before it reaches you, and it is written to be handed to your own doctor.",
        ],
      },
      {
        h: "Risk is not a diagnosis",
        paras: [
          "This is the single most common misunderstanding about genetic testing. A variant associated with higher risk raises a probability. It does not mean the condition will develop. Many people who carry a risk variant never develop the condition, and many people who develop the condition carry none of the known variants. Most common diseases are shaped by many genes acting together, plus decades of diet, activity, sleep, stress and environment.",
          "The reverse is also true. A report with nothing flagged does not rule a condition out, because no panel reads every gene or every variant. Treat a clear result as reassuring context, not a guarantee, and keep doing the ordinary screening your age and history call for.",
          "This is why physician review matters. A flagged variant only becomes useful once someone turns it into a plan: confirmatory testing where it is warranted, screening that starts earlier or happens more often, or lifestyle changes that carry more weight for you than for the average person.",
        ],
      },
      {
        h: "Where genetic testing tends to be most useful",
        paras: [
          "A few situations make a genetic report especially worthwhile. A family history of a condition that appeared early, such as a parent or sibling with heart disease or cancer before 50. Planning a family, where carrier status for inherited conditions can inform decisions for both partners. Starting or switching medicines, particularly mental-health or heart medicines, where drug-response genes can shorten trial and error.",
          "It is also a reasonable choice for someone who simply wants a baseline: a single reading that stays relevant, sits beside their routine labs and gives their physician one more source of context over the years.",
        ],
      },
      {
        h: "What it cannot tell you",
        paras: [
          "A genetic report does not tell you what is going on in your body right now. It cannot see an infection, a low iron level or a rising blood sugar. Those are jobs for blood work. It cannot cover every gene or condition, and it cannot predict anything with certainty, because environment and lifestyle shape so much of what your genes are allowed to do.",
          "It is also not a way to investigate symptoms. If something feels wrong, that deserves an appointment and, usually, ordinary tests first. Genetic results add context to a physician's judgment; they do not replace it.",
        ],
      },
      {
        h: "Samples, timing and privacy",
        paras: [
          "Most reports use a simple saliva swab you do at home in about five minutes, with the kit delivered and picked up from your door. Results typically take two to three weeks from the day the sample reaches the lab. No referral is needed, because a licensed physician authorizes the order for you.",
          "Privacy deserves a direct question of any provider. Ask whether your data is encrypted, whether it is stored separately from your name, who can see it, whether it is ever sold or shared with employers or insurers, and whether you can have it permanently deleted. With DNA Decoder the answers are yes, yes, only you and the reviewing physician, never, and yes, at any time.",
        ],
      },
      {
        h: "How to read your report with your doctor",
        paras: [
          "Bring the report to your physician rather than acting on it alone. Start with the actionable findings, the ones that change screening, medicines or follow-up, and ask what confirmatory testing, if any, makes sense. Pair the report with your routine labs, so tendencies and current numbers are read side by side.",
          "Then keep it. A genetic report is one of the few results that is still relevant a decade later, and its value grows every time a new medicine is prescribed or a new question comes up.",
        ],
      },
    ],
    takeaways: [
      "Blood work shows what is happening now; DNA shows inherited tendencies that do not change.",
      "A risk variant raises a probability. It is not a diagnosis, and a clear result is not a guarantee.",
      "Clinical panels cover disease risk, medication response, carrier status and nutrition traits.",
      "Genetic results cannot investigate symptoms or replace ordinary screening.",
      "Ask any provider how your data is stored, who sees it and whether it can be deleted.",
      "Read the report with a physician and keep it: it stays relevant for life.",
    ],
  },

  /* 9 · MedMatch ─────────────────────────────────────────────── */
  {
    slug: "pharmacogenomics-why-medicines-work-differently",
    title: "Why the same medicine works differently for different people",
    dek: "The enzymes that clear a drug are built from your genes. Pharmacogenomic testing reads them, so a prescription can start from your biology instead of trial and error.",
    targetKeyword: "pharmacogenomic testing",
    category: "MedMatch",
    publishedAt: "2026-06-03",
    popularity: 9,
    draft: true,
    cover: { src: "/character/mryoda-medmatch.jpg", alt: "Mr Yoda matching a medicine to a genetic report", pos: "object-center" },
    tags: ["pharmacogenomics", "PGx", "medication response", "cheek swab"],
    references: [
      { label: "What is pharmacogenomics?", source: "MedlinePlus Genetics", href: "https://medlineplus.gov/genetics/understanding/genomicresearch/pharmacogenomics/" },
      { label: "Table of Pharmacogenetic Associations", source: "U.S. Food and Drug Administration", href: "https://www.fda.gov/medical-devices/precision-medicine/table-pharmacogenetic-associations" },
      { label: "Clinical Pharmacogenetics Implementation Consortium (CPIC) guidelines", source: "CPIC", href: "https://cpicpgx.org/" },
      { label: "Pharmacogenomics", source: "National Human Genome Research Institute", href: "https://www.genome.gov/genetics-glossary/Pharmacogenomics" },
    ],
    readMinutes: 6,
    reviewer: REVIEWER,
    linksTo: {
      href: "/medmatch",
      label: "MedMatch",
      blurb: "One cheek swab shows how your genes handle common medicines, for your doctor to use at every prescription.",
    },
    cta: { label: "Explore MedMatch", href: "/medmatch" },
    sections: [
      {
        h: "Same dose, different bodies",
        paras: [
          "Two people can take the same medicine at the same dose and have completely different experiences. One feels better within weeks. The other gets side effects and no benefit, switches, waits, and switches again. This is not imagined and it is rarely about willpower. Much of it comes down to the enzymes that break a drug down, and those enzymes are built from your genes.",
          "Without that information, prescribing often begins as educated trial and error. The prescriber starts with the dose that suits most people and adjusts from there. For many medicines that works well enough. For some, especially antidepressants, certain heart medicines and some pain relievers, the wait between attempts is where the real cost sits.",
        ],
      },
      {
        h: "What pharmacogenomics measures",
        paras: [
          "Pharmacogenomics, often shortened to PGx, looks at the genes that influence how you respond to medicines. Many of them code for liver enzymes with names like CYP2D6 and CYP2C19. Variations in these genes can make an enzyme work slowly, normally or unusually fast, which changes how much of a drug stays active in your body and for how long.",
          "A report usually describes this as a metabolizer type. A poor metabolizer clears a drug slowly, so a standard dose can build up. A rapid or ultra-rapid metabolizer clears it quickly, so the same dose may do little. For a few medicines that must be activated by the enzyme first, the pattern flips. The report translates each type into practical notes a prescriber can use.",
        ],
      },
      {
        h: "Where it tends to matter most",
        paras: [
          "Mental health is the clearest example. Finding an antidepressant that suits you can take several attempts, each one weeks long, and CYP2D6 and CYP2C19 are involved in processing many of the common options. Heart medicines are another: how you respond to certain statins, blood thinners and aspirin can be shaped by your genes. Pain relief is a third, from everyday NSAIDs to opioids such as codeine and tramadol, which rely on CYP2D6 to become active.",
          "Regulators and clinical groups now publish guidance on these links. The U.S. FDA maintains a table of pharmacogenetic associations, and the Clinical Pharmacogenetics Implementation Consortium publishes dosing guidelines that clinicians use. A good PGx report is built on that evidence rather than on the provider's own claims.",
        ],
      },
      {
        h: "What a result does not do",
        paras: [
          "A pharmacogenomic report does not choose your medicine or set your dose. Your prescriber does, weighing your genes alongside everything else that matters: your kidney and liver function, your age, the other medicines you take and how they interact, and your history. Not every medicine has a known gene link, so a report will be silent on many prescriptions, and that silence is not a green light or a red flag.",
          "Above all, never stop or change a medicine because of a genetic result on your own. Bring the report to the person who prescribes for you and let them decide what, if anything, should change.",
        ],
      },
      {
        h: "The test itself",
        paras: [
          "MedMatch uses one cheek swab, done at home in about a minute, with prepaid return packaging. Focused panels, for heart, mental-health or pain medicines, report in around two weeks from the day the swab reaches the lab; the Comprehensive panel, which reads 50+ variants across every major category, takes about three. A licensed physician authorizes the order and reviews the report before it reaches you, and it arrives as a doctor-ready PDF.",
          "Your genes do not change, so the result does not expire. One test keeps informing prescriptions for the rest of your life, which is why it is worth storing the report somewhere you and your care team can find it.",
        ],
      },
      {
        h: "How to use the report",
        paras: [
          "Share it with your prescriber and your pharmacist, and mention it whenever a new medicine is being considered. It is most useful before starting a mental-health medicine, when several medicines are being taken together, or after a medicine that did nothing or caused side effects you did not need. Ask your clinician to note your metabolizer types in your records so the information travels with you.",
        ],
      },
    ],
    takeaways: [
      "The enzymes that clear a medicine are built from your genes, which is why the same dose suits some people and not others.",
      "A PGx report describes metabolizer types for genes such as CYP2D6 and CYP2C19, in notes a prescriber can use.",
      "The evidence is strongest for mental-health, heart and pain medicines.",
      "The report informs a prescriber; it never chooses a medicine or a dose on its own.",
      "Never stop or change a medicine because of a genetic result without your prescriber.",
      "Your genes do not change, so one cheek swab stays useful for life.",
    ],
  },

  /* 10 · Yodaara ─────────────────────────────────────────────── */
  {
    slug: "early-developmental-signs-in-children",
    title: "Early developmental signs in children: what to notice and what to do next",
    dek: "Not responding to their name, fewer words than peers, big reactions to small changes. None of these alone mean anything specific, but together they deserve a real answer rather than another wait and see.",
    targetKeyword: "early signs of autism in children",
    category: "Yodaara",
    publishedAt: "2026-02-18",
    popularity: 10,
    draft: true,
    cover: { src: "/character/mryoda-family-guidance.jpg", alt: "Mr Yoda guiding a family with a young child", pos: "object-center" },
    tags: ["child development", "autism", "developmental delay", "FRAT", "folate"],
    references: [
      { label: "Signs and Symptoms of Autism Spectrum Disorder", source: "Centers for Disease Control and Prevention", href: "https://www.cdc.gov/autism/signs-symptoms/index.html" },
      { label: "Signs of autism", source: "NHS", href: "https://www.nhs.uk/conditions/autism/signs/" },
      { label: "Autism spectrum disorders fact sheet", source: "World Health Organization", href: "https://www.who.int/news-room/fact-sheets/detail/autism-spectrum-disorders" },
      { label: "Cerebral folate transport deficiency", source: "MedlinePlus Genetics", href: "https://medlineplus.gov/genetics/condition/cerebral-folate-transport-deficiency/" },
      { label: "Child Development", source: "MedlinePlus", href: "https://medlineplus.gov/childdevelopment.html" },
    ],
    readMinutes: 7,
    reviewer: REVIEWER,
    linksTo: {
      href: "/yodaara",
      label: "Yodaara",
      blurb: "A doctor-led first step for families who have noticed something, in weeks rather than a waitlist.",
    },
    cta: { label: "Explore Yodaara", href: "/yodaara" },
    sections: [
      {
        h: "The things parents quietly keep track of",
        paras: [
          "Most parents notice more than they say out loud. Under 18 months it might be limited babbling, not turning to their name by around 12 months, or little pointing or reaching to share something interesting. Between 18 months and 3 years it can look like speech that is delayed or slips backwards, limited eye contact, repetitive movements, or a strong need for routine. From 3 onwards, difficulty with back-and-forth conversation, trouble reading faces, intense narrow interests, or strong reactions to textures, sounds and clothing tags.",
          "Every child develops differently, and none of these signs confirms anything on its own. Together, though, they are often the reason families finally start looking for answers, and that instinct deserves to be taken seriously rather than parked for another six months.",
        ],
      },
      {
        h: "Why earlier tends to help",
        paras: [
          "A child's brain builds most of its neural architecture before the age of five. That does not mean a door closes at five. It means the earliest years usually offer the fastest response to the right support, so the sooner a family understands what is actually going on, the more options they have. Whether a child is 2 or 12, knowing what is driving their symptoms changes what you can do next.",
          "The practical obstacle is time. A developmental pediatrician can take months to see, and much of the advice families receive in the meantime is to watch and wait. A doctor-led screening conversation that happens in weeks is a way to start without giving up the specialist route.",
        ],
      },
      {
        h: "Symptoms are not always the whole story",
        paras: [
          "Behaviour is what parents can see, but in some children specific, testable biology contributes to it. Research has linked several factors to developmental symptoms in a subset of children: antibodies that interfere with how folate reaches the brain, low levels of nutrients such as folate, vitamin B12 and vitamin D, gut imbalance, inflammation and oxidative stress. None of these applies to every child, and none of them explains autism on its own.",
          "What makes them worth checking is that they can be measured, and several can be treated when they are found. A blood or urine result does not change a child's diagnosis, but it can add a piece of the picture that behaviour alone cannot show.",
        ],
      },
      {
        h: "What a biological screen can look at",
        paras: [
          "A broad screen looks across several systems at once instead of chasing one referral at a time. Genetic tests such as a chromosomal microarray, a standard first-tier test for developmental delay, and Fragile X screening. Folate transport, including the folate receptor autoantibody test. Metabolic markers, immune and inflammatory markers, nutrient levels, gut bacterial balance, exposure to common heavy metals and markers of oxidative stress.",
          "Yodaara's Autism Decoder Panel gathers 21 such tests across 8 categories from a single sample, with a specialist walking the family through what the results mean. Families do not have to start there. Some begin with a single test, some with a screening call, and a specialist can help decide what fits what you are seeing.",
        ],
      },
      {
        h: "About the FRAT test",
        paras: [
          "FRAT, the folate receptor autoantibody test, is a blood test that looks for antibodies that can block folate from crossing into the brain. When that happens, brain folate can run low even though blood folate looks normal, a condition called cerebral folate deficiency. Folate receptor antibodies have been reported more often in children with autism than in other children, which is why they are one of the more consistent findings in autism research.",
          "FRAT is one marker, not a diagnosis. Its appeal is that it is fast and low-commitment: a single blood draw that can point toward a treatable contributor before a family decides on a broader panel. A positive result is a reason to talk to a specialist about next steps, not a conclusion in itself.",
        ],
      },
      {
        h: "Testing sits alongside therapy, not instead of it",
        paras: [
          "Findings from a blood test address biology, for example a folate pathway issue. Therapy addresses behaviour, communication and skill-building. Most care plans include both, working together, and supplements never replace speech or behavioural support. Be wary of anyone who suggests otherwise.",
          "A screening call is often the simplest first step: a structured, doctor-led conversation of around thirty minutes that screens for early autism traits, with no lab work and no commitment. It gives a family a clearer sense of whether, and which, testing makes sense.",
        ],
      },
      {
        h: "How to start",
        paras: [
          "Write down what you have noticed, with rough dates, so the picture is concrete rather than a feeling. Share it with your child's pediatrician. If the answer is to wait and you are not comfortable waiting, you do not need a referral to book a screening call. You also do not need to have this figured out today. One conversation is enough to begin.",
        ],
      },
    ],
    takeaways: [
      "Early signs differ by age; none confirms anything alone, but together they justify a real look.",
      "The earliest years tend to respond fastest to the right support, and the door does not close at five.",
      "In some children, testable biology such as folate transport or nutrient levels contributes to symptoms.",
      "A broad screen looks across genetic, metabolic, immune, nutritional and gut systems at once.",
      "FRAT is a single, fast blood test for folate receptor antibodies: one marker, not a diagnosis.",
      "Testing complements therapy; a doctor-led screening call is a low-commitment first step.",
    ],
  },

  /* 11 · Other ───────────────────────────────────────────────── */
  {
    slug: "how-to-prepare-for-a-blood-test",
    title: "How to prepare for a blood test: fasting, water, timing and medicines",
    dek: "A little preparation makes results more reliable and the draw easier. Here is what to do the night before, the morning of, and right after.",
    targetKeyword: "how to prepare for a blood test",
    category: "Other",
    publishedAt: "2025-11-19",
    popularity: 11,
    draft: true,
    cover: { src: "/character/mryoda-active-wellness.jpg", alt: "Mr Yoda out for a morning walk with a water bottle", pos: "object-center" },
    tags: ["fasting", "blood draw", "home collection", "preparation"],
    references: [
      { label: "Fasting for a Blood Test", source: "MedlinePlus", href: "https://medlineplus.gov/lab-tests/fasting-for-a-blood-test/" },
      REF.mlpBloodTesting,
      REF.nhsBloodTests,
      REF.mlpLabResults,
    ],
    readMinutes: 5,
    reviewer: REVIEWER,
    linksTo: {
      href: "/how-it-works",
      label: "How it works",
      blurb: "See how booking, home collection and physician-reviewed results fit together.",
    },
    cta: { label: "See how it works", href: "/how-it-works" },
    sections: [
      {
        h: "Why preparation changes the numbers",
        paras: [
          "Reference ranges assume a standard set of conditions. Blood sugar and triglycerides rise after a meal, so a fasting result read against a fasting range can look abnormal if you ate on the way. Dehydration concentrates the blood and makes veins harder to find. A hard workout the day before can push muscle and liver enzymes up. Some hormones, such as cortisol, follow the clock, which is why morning draws are the norm.",
          "None of this makes a test fragile. It simply means a few small habits the day before help your result reflect you, not your breakfast.",
        ],
      },
      {
        h: "Fasting: when it is needed and how to do it",
        paras: [
          "Not every test needs fasting. Fasting glucose, lipid panels and some metabolic panels usually do, typically for 8 to 12 hours; a CBC, thyroid panel or vitamin D test on their own usually do not. Your booking confirmation will say which applies, and if a bundle includes one fasting test you fast for the whole draw.",
          "Fasting means no food and no drinks other than water. Water is fine, and encouraged. Coffee, tea, juice, chewing gum and mints all count as breaking the fast. The easiest approach is an early morning slot: finish dinner by around 8 or 9 in the evening, sleep, and have the draw first thing. If you take medicines for diabetes, ask your physician how to handle them around a fast before the day arrives.",
        ],
      },
      {
        h: "Water, sleep, exercise and alcohol",
        paras: [
          "Drink water normally the day before and a glass or two in the hour before the draw. It makes the vein easier to find and the draw quicker. Keep to your usual sleep, and skip intense exercise for about 24 hours if your panel includes liver enzymes or a marker such as creatine kinase, since a heavy session can nudge them upward. Avoid alcohol for 24 hours before, particularly for liver and triglyceride tests.",
        ],
      },
      {
        h: "Medicines and supplements",
        paras: [
          "Do not stop a prescribed medicine for a blood test unless the physician who prescribed it tells you to. Most medicines are taken as usual; a few, such as thyroid hormone, are sometimes timed around the draw, and your prescriber can advise. Note every medicine and supplement you take on the booking form so the reviewing physician can read your results in context.",
          "One supplement deserves a special mention: high-dose biotin, often sold for hair and nails, can interfere with some laboratory methods, including certain thyroid and hormone assays. If you take it, tell us at booking, and ask your physician whether to pause it for a couple of days beforehand.",
        ],
      },
      {
        h: "On the day: what the draw is like",
        paras: [
          "Wear short sleeves or sleeves that roll up easily. Whether a phlebotomist comes to your home or you walk into a collection hub, they will verify your identity, explain the draw, and label your samples in front of you. The draw itself takes 5 to 10 minutes and most people feel a brief pinch. If needles make you anxious or you have felt faint before, say so: lying down and looking away helps, and the phlebotomist would rather know.",
          "Samples travel to the lab the same day in temperature-controlled packaging, which is part of why home collection produces the same quality of result as a walk-in visit.",
        ],
      },
      {
        h: "Afterwards",
        paras: [
          "Keep gentle pressure on the site for a few minutes and leave the dressing on for an hour or so. A small bruise is common and fades in a few days. If you fasted, eat soon after; bringing a snack is a good habit. Results for most panels land in your account within 24 to 48 hours, with every marker flagged as in range, low or high alongside a plain-language explanation, and a licensed physician reviews the report before it reaches you.",
          "Read the results with your own physician, especially anything flagged. A single value outside the range is common and often harmless, and the context of your history is what turns numbers into a decision.",
        ],
      },
    ],
    takeaways: [
      "Fast 8 to 12 hours only when your confirmation says so; water is always fine.",
      "Skip alcohol and hard exercise for about 24 hours before liver or muscle-marker tests.",
      "Never stop a prescribed medicine for a test unless your prescriber says to; list everything you take.",
      "High-dose biotin can interfere with some assays, so mention it at booking.",
      "The draw takes 5 to 10 minutes; hydration and short sleeves make it easier.",
      "Most results arrive within 24 to 48 hours, physician-reviewed, and belong in a conversation with your doctor.",
    ],
  },
];

/* Every article is routed. The India brief's three-article order lives on as
   popularity ranks 1-3 (the "Popular stories" carousel); India-only wording is
   scoped with `regions`. */
export const BLOG_ARTICLES: readonly Article[] = ARTICLES;

/** Look up one article by slug. */
export const getArticle = (slug: string): Article | undefined => BLOG_ARTICLES.find((a) => a.slug === slug);

/** The other articles, newest first (legacy helper kept for compatibility; the
    article page uses relatedArticles). */
export const otherArticles = (slug: string, count = 3): Article[] =>
  [...BLOG_ARTICLES].filter((a) => a.slug !== slug).sort((a, b) => dateValue(b.publishedAt) - dateValue(a.publishedAt)).slice(0, count);

export const categoryOf = (key: string) => ARTICLE_CATEGORIES.find((c) => c.key === key);
export const categoryKey = (label: ArticleCategory) => ARTICLE_CATEGORIES.find((c) => c.label === label)!.key;

/** true when the visitor's region offers the product behind a category (Diagnostics and Other always) */
export const categoryOffered = (label: ArticleCategory, country: Country) => {
  const c = ARTICLE_CATEGORIES.find((x) => x.label === label);
  return !c?.source || offersProduct(c.source, country);
};

/** the articles a visitor in this region should see */
export const articlesFor = (country: Country): Article[] =>
  BLOG_ARTICLES.filter((a) => (!a.regions || a.regions.includes(country)) && categoryOffered(a.category, country));

/* ISO date helpers built from parts (no time zone), so server and client agree */
export const dateValue = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).getTime();
};
/** "Aug 27, 2026", the same en-US shape the account pages use */
export const formatDate = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
};

/** rank order, newest first among equals */
export const popularArticles = (list: readonly Article[], n = 3): Article[] =>
  [...list].sort((a, b) => a.popularity - b.popularity || dateValue(b.publishedAt) - dateValue(a.publishedAt)).slice(0, n);

/** "You may also like": same category first, then shared tags, then popularity; never the article itself */
export const relatedArticles = (a: Article, list: readonly Article[], n = 3): Article[] => {
  const score = (b: Article) =>
    (b.category === a.category ? 4 : 0) + b.tags.filter((t) => a.tags.includes(t)).length * 2 - b.popularity / 100;
  return list
    .filter((b) => b.slug !== a.slug)
    .sort((x, y) => score(y) - score(x))
    .slice(0, n);
};

/* full-text search: precomputed once per article, AND across tokens, title hits outrank body hits */
const hayOf = (a: Article) =>
  `${a.title} ${a.dek} ${a.category} ${a.tags.join(" ")} ${a.sections.map((s) => `${s.h} ${s.paras.join(" ")}`).join(" ")} ${a.takeaways.join(" ")}`.toLowerCase();
const HAY = new Map(ARTICLES.map((a) => [a.slug, hayOf(a)] as const));

/** 0 = no match; otherwise title 4 / dek, tags, category 2 / body 1 per token */
export const articleScore = (a: Article, q: string) => {
  const tokens = queryTokens(q);
  if (!tokens.length) return 0;
  const title = a.title.toLowerCase();
  const head = `${a.dek} ${a.category} ${a.tags.join(" ")}`.toLowerCase();
  const hay = HAY.get(a.slug) ?? hayOf(a);
  let s = 0;
  for (const t of tokens) {
    if (tokenHit(title, t)) s += 4;
    else if (tokenHit(head, t)) s += 2;
    else if (tokenHit(hay, t)) s += 1;
    else return 0;
  }
  return s;
};
