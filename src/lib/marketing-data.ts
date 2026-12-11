/* ===========================================
   Mr Yoda Health — marketing content
   Ported from mryoda-cbc-next (app/lib/data.js)
=========================================== */

export type Spec = readonly [label: string, value: string];

export const SPECS: readonly Spec[] = [
  ["Sample", "Blood draw"],
  ["Collection", "Home or lab"],
  ["Results", "~6 hours"],
  ["Eligible age", "18 and over"],
  ["Payment", "UPI / Cards"],
  ["Fasting", "Not required"],
];

export type MarkerTab = "rbc" | "wbc" | "plt";
export type Tab = readonly [key: MarkerTab, label: string, count: number];

export const TABS: readonly Tab[] = [
  ["rbc", "Red blood cells", 7],
  ["wbc", "White blood cells", 6],
  ["plt", "Platelets", 2],
];

export type Marker = readonly [
  abbr: string,
  name: string,
  sub: string,
  body: string,
  range: string,
];

export const MARKERS: Record<MarkerTab, readonly Marker[]> = {
  rbc: [
    ["RBC", "Red Blood Cell count", "Oxygen-carrying cells", "The number of red blood cells in a volume of blood. RBCs carry oxygen from your lungs to the rest of your body. A low count can indicate anemia or blood loss; a high count can point to dehydration or other conditions.", "4.2–5.4 M/µL (women) · 4.7–6.1 M/µL (men)"],
    ["HGB", "Hemoglobin", "Oxygen-binding protein", "The protein inside red blood cells that binds oxygen. Hemoglobin is the headline number for diagnosing anemia. Low levels mean your blood carries less oxygen, often causing fatigue and shortness of breath.", "12.0–15.5 g/dL (women) · 13.5–17.5 g/dL (men)"],
    ["HCT", "Hematocrit", "Proportion of red cells", "The percentage of your blood made up of red blood cells. It moves in tandem with hemoglobin and helps confirm anemia or, when elevated, dehydration or polycythemia.", "36–46% (women) · 41–53% (men)"],
    ["MCV", "Mean Corpuscular Volume", "Average red cell size", "The average size of your red blood cells. MCV helps classify the type of anemia. Small cells (low MCV) often mean iron deficiency, while large cells (high MCV) can point to B12 or folate deficiency.", "80–100 fL"],
    ["MCH", "Mean Corpuscular Hemoglobin", "Hemoglobin per cell", "The average amount of hemoglobin inside each red blood cell. Read alongside MCV, it helps pinpoint the cause and character of an anemia.", "27–33 pg"],
    ["MCHC", "Mean Corpuscular Hgb Concentration", "Hemoglobin concentration", "The concentration of hemoglobin within a given volume of red cells. It refines the picture of red-cell health and certain anemias.", "32–36 g/dL"],
    ["RDW", "Red Cell Distribution Width", "Variation in cell size", "How much your red blood cells vary in size. A high RDW can be an early clue to nutritional anemias, sometimes before other markers change.", "11.5–14.5%"],
  ],
  wbc: [
    ["WBC", "White Blood Cell count", "Total immune cells", "The total number of white blood cells, your immune system’s front line. A high count often signals infection or inflammation; a low count can indicate certain illnesses or medication effects.", "4.5–11.0 K/µL"],
    ["NEU", "Neutrophils", "First-responder cells", "The most abundant white cells, first to respond to bacterial infection and tissue injury. Elevated neutrophils commonly accompany acute infection or stress.", "40–60% of WBC"],
    ["LYM", "Lymphocytes", "Viral defense cells", "Cells central to your immune memory and defense against viruses. Shifts in lymphocytes can reflect viral infections and other immune activity.", "20–40% of WBC"],
    ["MON", "Monocytes", "Clean-up cells", "Larger immune cells that clear debris and dead cells and help coordinate the immune response, often elevated during chronic infections or recovery.", "2–8% of WBC"],
    ["EOS", "Eosinophils", "Allergy & parasite cells", "Immune cells linked to allergic reactions and parasitic infections. Elevated eosinophils may point to allergies, asthma or certain infections.", "1–4% of WBC"],
    ["BAS", "Basophils", "Inflammatory cells", "The rarest white cells, involved in inflammatory and allergic responses. They’re reported as part of the full differential for completeness.", "0.5–1% of WBC"],
  ],
  plt: [
    ["PLT", "Platelet count", "Clotting cells", "Cell fragments that clump together to stop bleeding. A low count raises bleeding risk, while a high count can be linked to inflammation or clotting disorders.", "150–400 K/µL"],
    ["MPV", "Mean Platelet Volume", "Average platelet size", "The average size of your platelets, a clue to how actively your bone marrow is producing them. Read with the platelet count, it adds context to clotting health.", "7.5–11.5 fL"],
  ],
};

export type ResultStatus = "ok" | "low" | "high";
// [name, unit-label, value, unit, normLeft%, normRight%, markLeft%, status, statusLabel, lowEnd, highEnd]
export type Result = readonly [
  name: string,
  unitLabel: string,
  val: string,
  unit: string,
  nl: number,
  nr: number,
  ml: number,
  status: ResultStatus,
  statusLabel: string,
  lo: string,
  hi: string,
];

export const RESULTS: readonly Result[] = [
  ["Hemoglobin", "grams per deciliter", "14.6", "g/dL", 18, 14, 52, "ok", "In range", "12.0", "17.5"],
  ["White blood cells", "thousands per µL", "7.1", "K/µL", 16, 18, 44, "ok", "In range", "4.5", "11.0"],
  ["Hematocrit", "percent of blood volume", "38.2", "%", 20, 16, 22, "low", "Slightly low", "36", "53"],
  ["Platelets", "thousands per µL", "412", "K/µL", 18, 20, 84, "high", "Slightly high", "150", "400"],
  ["MCV", "femtoliters", "89", "fL", 16, 16, 50, "ok", "In range", "80", "100"],
];

export type Product = readonly [
  img: string,
  alt: string,
  title: string,
  body: string,
  price: string, // USD
  priceIN: string, // INR
];

export const PRODUCTS: readonly Product[] = [
  ["prod-cmp.jpg", "Fresh greens, avocado and vegetables", "Metabolic Panel (CMP)", "14 markers covering glucose, kidney and liver function.", "$55", "₹559"],
  ["prod-iron.jpg", "Fresh spinach leaves", "Iron & Ferritin", "Pinpoint the cause behind a low or borderline CBC.", "$42", "₹439"],
  ["prod-thyroid.jpg", "Golden softgel supplement capsules", "Thyroid Panel (TSH)", "Check thyroid function, a common cause of fatigue.", "$49", "₹439"],
  ["prod-vitamin.jpg", "Fresh mandarin orange segments", "Vitamin D & B12", "Two nutrients that drive energy and red-cell health.", "$58", "₹719"],
];

export type Review = readonly [
  avatar: string,
  quote: string,
  who: string,
  meta: string,
];

export const REVIEWS: readonly Review[] = [
  ["review-jordan.jpg", "“Booked at breakfast, sample collected at home by ten, report on WhatsApp the same evening. It actually explained what my slightly low hematocrit meant instead of leaving me to Google it.”", "Arjun M.", "Verified · Hyderabad"],
  ["review-priya.jpg", "“I track mine every year now. Seeing the trend line across draws is so much more useful than a single in-range stamp on one day.”", "Priya R.", "Verified · Vizag"],
  ["review-daniel.jpg", "“Paid by UPI, the phlebotomist arrived on time, and the whole visit took ten minutes. This is how routine testing should work.”", "Dinesh K.", "Verified · Guntur"],
];

export type Faq = readonly [question: string, answer: string];

export const FAQS: readonly Faq[] = [
  ["What exactly does a CBC measure?", "A Complete Blood Count measures the cells in your blood: red blood cells and their characteristics (hemoglobin, hematocrit, MCV, MCH, MCHC, RDW), white blood cells with a full differential (neutrophils, lymphocytes, monocytes, eosinophils, basophils), and platelets (count plus mean platelet volume), 15+ markers in all."],
  ["Do I need to fast before a CBC?", "No. A standalone CBC does not require fasting, so you can eat and drink as normal. The only exception is if you’ve bundled it with a panel that does require fasting (such as a metabolic or lipid panel), in which case follow the fasting instructions for that panel."],
  ["How soon will I get my results?", "Most CBC reports are ready in about 6 hours from when your sample reaches the lab. You’ll be notified on your account and WhatsApp when your physician-reviewed results are available."],
  ["Do I need a doctor’s order or appointment?", "No. A CBC needs no prescription. Book online, and a trained phlebotomist collects your sample at home for free, or walk into a partner lab near you."],
  ["What does an out-of-range result mean?", "An out-of-range value doesn’t automatically mean something is wrong. Recent illness, hydration, even time of day can nudge counts. Your report flags anything outside the reference range, explains what it could mean in plain language, and suggests next steps, including when to follow up with your own doctor."],
  ["Is the lab reliable?", "Yes. Your sample is processed on NABL-accredited lab infrastructure, the same standard used for tests ordered by hospitals and physicians across India, and every result is reviewed by a licensed physician before release."],
  ["How can I pay?", "UPI, all major credit and debit cards, net banking, or your Mr Yoda wallet balance. Prices are what you see on the page, with no surprises at checkout."],
  ["How is my health data kept private?", "Your results and personal information are encrypted, never sold, and only shared with people you choose, in line with India’s DPDP Act. You control access from inside your account."],
];
