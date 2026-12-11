import indiaShopCatalog from "./generated/india-shop-catalog.json";

/* Shared test catalog: powers /shop-tests and the generated /tests/[slug] pages.
   Prices are regional: USD for the USA, hand-set ₹ price points for India (Indian
   diagnostics pricing, not an FX conversion). Both follow the Save-20% pattern. */
export interface ShopTest {
  slug: string;
  href: string; // CBC keeps its bespoke page; everything else gets /tests/<slug>
  name: string;
  consumerName?: string; // plain-English override shown on the Explore Tests card; falls back to `name`
  clinical?: string; // small clinical-composition subtitle, shown only when it adds info beyond the name
  desc: string;
  price: string; // discounted (USD)
  was: string; // original (USD)
  priceIN: string; // discounted (INR)
  wasIN: string; // MRP (INR)
  memberIN?: string; // Mr Yoda Club member price (INR); falls back to 10% off the discounted price
  markerCount?: number; // explicit source count; zero means not published
  sourceUrl?: string;
  sourceDate?: string;
  sample?: string;
  reportsIn?: string; // turnaround shown on cards, e.g. "6 hours"
  cat: string;
  kind: "panel" | "single";
  packageSlug?: string; // existing homepage package; retains its package cart identity and drawer
  geneCount?: number;
  bloodTestCount?: number;
  gender?: "male" | "female"; // absent = relevant to everyone
  organs: readonly string[]; // organ / system the test looks at
  conditions: readonly string[]; // health concerns it helps investigate
  tags: readonly string[]; // symptom / marker synonyms for search
  markers: readonly string[]; // what's measured / included
  chips?: readonly string[]; // India condition-tag layer: which homepage chips surface this test
  regions?: readonly string[]; // absent = available everywhere
  featured?: boolean;
  slotsRequired?: number; // timed collections the checkout must book (GTT = 3); absent = one draw
}
/* ---- India condition-tag layer: the ten homepage category chips ----
   Each chip carries the one-line value prop shown under it; tests opt in
   via their `chips` field, and /shop-tests?chip=<name> pre-filters to it. */
export interface IndiaChip {
  name: string;
  tagline: string;
}
export const INDIA_CHIPS: readonly IndiaChip[] = [
  { name: "Full Body Checkup", tagline: "The checkup you keep meaning to book. Sixty plus parameters, one visit, one clear report." },
  { name: "Fever", tagline: "Fever that won't explain itself. Dengue, malaria, typhoid, and a complete blood count, without leaving home." },
  { name: "Diabetes", tagline: "Diabetes doesn't always come with symptoms. This is how you catch it before it catches you." },
  { name: "Thyroid", tagline: "Tired, gaining weight, can't sleep well. Before you blame stress, check your thyroid." },
  { name: "Heart", tagline: "Heart disease builds quietly for years. These are the numbers that catch it early." },
  { name: "Vitamin", tagline: "Low on energy for months with no clear reason. Often it's a number, not a mystery." },
  { name: "Women's Health", tagline: "Built around the questions every woman asks her doctor and rarely gets time to fully answer." },
  { name: "Senior Citizen", tagline: "The checkup built for a parent who insists they're perfectly fine." },
  { name: "Allergy", tagline: "Stop guessing what you're reacting to. Find out, properly, once." },
  { name: "Pregnancy", tagline: "Every stage of pregnancy has its own checklist. This is yours." },
];
/* member price: explicit memberIN when set, else 10% off the discounted price
   (the Mr Yoda Club discount), formatted like the other INR strings (the catalog's "₹1799" → "₹1,799") */
export const memberPriceIN = (t: ShopTest): string => {
  const v = t.memberIN ? parseFloat(t.memberIN.replace(/[^0-9.]/g, "")) : Math.round(parseFloat(t.priceIN.replace(/[^0-9.]/g, "")) * 0.9);
  return `₹${v.toLocaleString("en-IN")}`;
};
/* USA member price: the same 10% Club discount on the discounted USD price,
   whole dollars when it lands on one, cents otherwise */
export const memberPriceUS = (t: ShopTest): string => {
  const v = parseFloat(t.price.replace(/[^0-9.]/g, "")) * 0.9;
  return Number.isInteger(Math.round(v * 100) / 100) ? `$${Math.round(v)}` : `$${v.toFixed(2)}`;
};
/* display order for the sidebar filter lists */
export const ORGANS: readonly string[] = [
  "Blood", "Heart", "Liver", "Kidney", "Thyroid", "Bone", "Lungs", "Brain", "Spine",
  "Abdomen", "Breast", "Prostate", "Adrenal", "Reproductive", "Immune system",
];
export const CONDITIONS: readonly string[] = [
  "General checkup", "Fatigue & energy", "Heart risk", "High cholesterol", "Diabetes",
  "Thyroid disorders", "Anemia", "Stress & sleep", "Bone health", "Hair loss",
  "Autoimmune", "Breathing issues", "Abdominal pain", "Headache", "Back pain", "Cancer screening",
  "Liver health", "Kidney health", "Allergies", "Joint pain", "PCOS & periods", "Fertility",
  "Prostate health", "Sexual health", "Pregnancy", "Fever & infection", "Hormones", "Blood clotting",
];
export const CATS: readonly string[] = [
  "Foundational health",
  "Hormones & thyroid",
  "Heart & metabolic",
  "Nutrients & vitamins",
  "Energy & fatigue",
  "Immunity & inflammation",
  "Liver & kidney",
  "Women's health",
  "Men's health",
  "Allergy & sensitivity",
  "Bone & joint",
  "Sexual health",
  "Radiology & imaging",
];
export const TESTS: readonly ShopTest[] = [
  /* ---- India packages: the pre-bundled panels behind the homepage chips ---- */
  { slug: "full-body-basic", href: "/tests/full-body-basic", name: "Full Body Basic", clinical: "CBC + LFT + Lipid + Kidney + Thyroid + Glucose + Iron + more", desc: "The essentials, done right. Nine critical aspects of health in a single blood draw, sixty plus parameters in one clear report.", price: "$69", was: "$379", priceIN: "₹999", wasIN: "₹5,535", reportsIn: "6 hours", cat: CATS[0], kind: "panel", organs: ["Blood", "Heart", "Liver", "Kidney", "Thyroid", "Bone"], conditions: ["General checkup", "Fatigue & energy"], tags: ["full body", "checkup", "annual", "complete", "health package"], markers: ["Complete Blood Count (CBC)", "Liver Function Test (LFT)", "Lipid Profile", "Kidney Profile (Creatinine + eGFR)", "Thyroid Profile", "Glucose (Fasting)", "HbA1c", "Random Glucose", "Iron Studies (Serum Iron + TIBC)", "Calcium", "Uric Acid"], chips: ["Full Body Checkup"], regions: ["India"], featured: true },
  { slug: "full-body-plus", href: "/tests/full-body-plus", name: "Full Body Plus", clinical: "Basic + CRP + ESR + Complete Urine Examination", desc: "Basic, plus the things people usually find out they're missing: inflammation markers and a complete urine examination.", price: "$99", was: "$439", priceIN: "₹1,499", wasIN: "₹6,435", reportsIn: "6 hours", cat: CATS[0], kind: "panel", organs: ["Blood", "Heart", "Liver", "Kidney", "Thyroid", "Immune system"], conditions: ["General checkup", "Fatigue & energy"], tags: ["full body", "checkup", "annual", "urine", "inflammation"], markers: ["Everything in Full Body Basic", "CRP", "ESR", "Complete Urine Examination"], chips: ["Full Body Checkup"], regions: ["India"], featured: true },
  { slug: "full-body-comprehensive", href: "/tests/full-body-comprehensive", name: "Full Body Comprehensive", clinical: "Plus + Vitamin D + Vitamin B12 + ECG", desc: "The complete picture. Everything in Plus, with Vitamin D, Vitamin B12 and a resting ECG.", price: "$169", was: "$739", priceIN: "₹2,499", wasIN: "₹10,825", reportsIn: "6 hours", cat: CATS[0], kind: "panel", organs: ["Blood", "Heart", "Liver", "Kidney", "Thyroid", "Bone"], conditions: ["General checkup", "Heart risk", "Fatigue & energy"], tags: ["full body", "checkup", "comprehensive", "vitamin", "ecg"], markers: ["Everything in Full Body Plus", "Vitamin D, 25-OH", "Vitamin B12", "ECG (12-lead)"], chips: ["Full Body Checkup", "Senior Citizen"], regions: ["India"], featured: true },
  { slug: "fever-panel", href: "/tests/fever-panel", name: "Fever Panel Basic", clinical: "Dengue NS1 + Malaria Pf/Pv + CBC with Platelets", desc: "When fever won't explain itself, guessing isn't a plan. Dengue, malaria and a complete blood count, without leaving home.", price: "$49", was: "$69", priceIN: "₹749", wasIN: "₹999", reportsIn: "6 hours", cat: CATS[5], kind: "panel", organs: ["Blood", "Immune system"], conditions: ["General checkup"], tags: ["fever", "dengue", "malaria", "typhoid", "chills", "viral"], markers: ["Dengue NS1 Rapid Test", "Malaria Pf/Pv Rapid Test", "CBC + Platelet Count"], chips: ["Fever"], regions: ["India"], featured: true },
  { slug: "fever-panel-plus", href: "/tests/fever-panel-plus", name: "Fever Panel Plus", clinical: "Dengue NS1 + IgM + Malaria + CBC + inflammation & liver markers", desc: "The wider net for a fever that keeps coming back: dengue antibodies, malaria, blood counts, plus inflammation and liver markers.", price: "$59", was: "$79", priceIN: "₹899", wasIN: "₹1,199", reportsIn: "6 hours", cat: CATS[5], kind: "panel", organs: ["Blood", "Liver", "Immune system"], conditions: ["General checkup", "Liver health"], tags: ["fever", "dengue", "malaria", "igm", "persistent fever"], markers: ["Dengue NS1 + IgM", "Malaria Pf/Pv Rapid Test", "CBC + Platelet Count", "CRP", "ESR", "SGPT (ALT)", "SGOT (AST)"], chips: ["Fever"], regions: ["India"] },
  { slug: "diabetes-panel", href: "/tests/diabetes-panel", name: "Diabetes Panel", clinical: "Fasting Glucose + HbA1c + Insulin", desc: "Fasting glucose, HbA1c, and insulin together, catching the pattern, not just a single number on a single day.", price: "$65", was: "$89", priceIN: "₹999", wasIN: "₹1,332", reportsIn: "6 hours", cat: CATS[2], kind: "panel", organs: ["Blood"], conditions: ["Diabetes"], tags: ["diabetes", "sugar", "glucose", "insulin", "hba1c", "prediabetes"], markers: ["Glucose (Fasting)", "HbA1c", "Fasting Insulin"], chips: ["Diabetes"], regions: ["India"], featured: true },
  { slug: "heart-panel", href: "/tests/heart-panel", name: "Heart Panel", clinical: "Lipid Profile + ratios + hs-CRP", desc: "Cholesterol, triglycerides, and the ratios that predict risk years before a cardiologist ever sees you.", price: "$59", was: "$79", priceIN: "₹899", wasIN: "₹1,199", reportsIn: "6 hours", cat: CATS[2], kind: "panel", organs: ["Heart"], conditions: ["Heart risk", "High cholesterol"], tags: ["heart", "cholesterol", "triglycerides", "cardiac", "bp"], markers: ["Total cholesterol", "HDL cholesterol", "LDL cholesterol", "VLDL cholesterol", "Triglycerides", "Cholesterol / HDL ratio", "Non-HDL cholesterol", "hs-CRP"], chips: ["Heart", "Senior Citizen"], regions: ["India"] },
  { slug: "vitamin-panel", href: "/tests/vitamin-panel", name: "Vitamin Panel", clinical: "Vitamin D + Vitamin B12 + Iron Studies", desc: "Vitamin D, B12, and iron, three of the most common deficiencies in Indian adults, checked in one draw.", price: "$85", was: "$115", priceIN: "₹1,299", wasIN: "₹1,732", reportsIn: "6 hours", cat: CATS[3], kind: "panel", organs: ["Blood", "Bone"], conditions: ["Fatigue & energy", "Bone health", "Anemia"], tags: ["vitamin", "vitamin d", "b12", "iron", "deficiency", "tired"], markers: ["Vitamin D, 25-OH", "Vitamin B12", "Serum Iron", "TIBC", "Ferritin"], chips: ["Vitamin"], regions: ["India"] },
  { slug: "senior-citizen-panel", href: "/tests/senior-citizen-panel", name: "Senior Citizen Panel", clinical: "Heart + Kidney + Liver + Bone + Metabolic markers", desc: "The checkup built for a parent who insists they're perfectly fine. Markers across heart, kidney, liver, bone, and metabolic health, in one visit.", price: "$145", was: "$195", priceIN: "₹2,199", wasIN: "₹2,932", reportsIn: "6 hours", cat: CATS[0], kind: "panel", organs: ["Heart", "Kidney", "Liver", "Bone", "Blood"], conditions: ["General checkup", "Heart risk", "Bone health", "Kidney health"], tags: ["senior", "elderly", "parents", "old age", "checkup"], markers: ["Lipid Profile", "Kidney Profile (Creatinine + eGFR + Electrolytes)", "Liver Function Test (LFT)", "Calcium + Vitamin D", "Glucose (Fasting) + HbA1c", "CBC", "Uric Acid", "TSH"], chips: ["Senior Citizen"], regions: ["India"] },
  { slug: "allergy-panel-environmental", href: "/tests/allergy-panel-environmental", name: "Allergy Panel, Environmental", desc: "Stop guessing what you're reacting to. Twelve of the most common environmental triggers in Indian homes, screened together.", price: "$199", was: "$265", priceIN: "₹2,999", wasIN: "₹3,999", reportsIn: "24 hours", cat: CATS[9], kind: "panel", organs: ["Immune system", "Lungs"], conditions: ["Allergies", "Breathing issues"], tags: ["allergy", "dust", "sneezing", "dander", "pollen", "asthma"], markers: ["House dust mite", "Cockroach", "House dust", "Cat dander", "Dog dander", "Pigeon feathers", "Mugwort", "Ragweed", "Acacia", "Bermuda grass", "Mesquite", "Alternaria", "Timothy grass"], chips: ["Allergy"], regions: ["India"] },
  { slug: "allergy-panel-food", href: "/tests/allergy-panel-food", name: "Allergy Panel, Food", desc: "Find out, properly, once. Thirteen everyday foods screened in one draw when meals keep disagreeing with you.", price: "$199", was: "$265", priceIN: "₹2,999", wasIN: "₹3,999", reportsIn: "24 hours", cat: CATS[9], kind: "panel", organs: ["Immune system", "Abdomen"], conditions: ["Allergies", "Abdominal pain"], tags: ["allergy", "food", "bloating", "intolerance", "rash", "wheat", "peanut"], markers: ["Wheat", "Peanut", "Milk", "Soyabean", "Rice", "Chickpea", "Almond", "Tomato", "Gluten", "Orange", "Grape", "Banana", "Kiwi"], chips: ["Allergy"], regions: ["India"] },
  { slug: "pregnancy-panel", href: "/tests/pregnancy-panel", name: "Pregnancy Panel", desc: "Built around what your doctor actually needs to see at each trimester: blood picture, sugars, thyroid, infections and immunity.", price: "$99", was: "$135", priceIN: "₹1,499", wasIN: "₹1,999", reportsIn: "6 hours", cat: CATS[7], kind: "panel", gender: "female", organs: ["Blood", "Thyroid", "Reproductive"], conditions: ["Fertility", "General checkup"], tags: ["pregnancy", "pregnant", "trimester", "antenatal", "anc"], markers: ["CBC", "Blood Group + Rh", "Glucose (Fasting)", "TSH", "HBsAg", "HIV 1 & 2", "VDRL", "Rubella IgG", "Complete Urine Examination"], chips: ["Pregnancy", "Women's Health"], regions: ["India"] },
  { slug: "womens-health-panel", href: "/tests/womens-health-panel", name: "Women's Health Panel", clinical: "Hormones + Thyroid + Iron + CBC", desc: "Hormones, thyroid function, iron stores, and a complete blood picture. Built around the questions every woman asks her doctor.", price: "$119", was: "$159", priceIN: "₹1,799", wasIN: "₹2,399", reportsIn: "6 hours", cat: CATS[7], kind: "panel", gender: "female", organs: ["Reproductive", "Thyroid", "Blood"], conditions: ["General checkup", "Fatigue & energy", "PCOS & periods"], tags: ["women", "hormones", "periods", "checkup", "wellness"], markers: ["Estradiol (E2)", "FSH", "LH", "Prolactin", "TSH", "Free T4", "Ferritin", "Serum Iron", "Vitamin D, 25-OH", "Hemoglobin", "CBC"], chips: ["Women's Health"], regions: ["India"], featured: true },
  /* ---- Individual tests ---- */
  { slug: "complete-blood-count", href: "/complete-blood-count", name: "Complete Blood Count (CBC)", desc: "The most ordered blood test in medicine. A full count of your red cells, white cells and platelets, screening for anemia, infection and clotting.", price: "$47.20", was: "$59", priceIN: "₹399", wasIN: "₹499", reportsIn: "6 hours", cat: CATS[0], kind: "panel", organs: ["Blood"], conditions: ["Anemia", "General checkup"], tags: ["anemia", "infection", "immune", "hemoglobin", "platelets"], markers: ["Hemoglobin", "Hematocrit", "Red blood cell count", "White blood cell count", "Platelet count", "MCV", "MCH", "MCHC", "RDW", "Neutrophils", "Lymphocytes", "Monocytes", "Eosinophils", "Basophils"], chips: ["Fever", "Full Body Checkup"], featured: true },
  { slug: "vitamin-d", href: "/tests/vitamin-d", name: "Vitamin D (25-OH)", desc: "Low energy, low mood, and bone pain often trace back to one number. The most common deficiency in Indian adults, despite plenty of sunshine.", price: "$45", was: "$59", priceIN: "₹899", wasIN: "₹1,199", reportsIn: "6 hours", cat: CATS[3], kind: "single", organs: ["Bone"], conditions: ["Fatigue & energy", "Bone health"], tags: ["vitamin d", "bones", "mood", "energy", "deficiency"], markers: ["Vitamin D, 25-OH"], chips: ["Vitamin"] },
  { slug: "vitamin-b12", href: "/tests/vitamin-b12", name: "Vitamin B12", desc: "Fatigue, tingling hands, poor concentration, often it's B12, not stress. Especially common on vegetarian diets.", price: "$39", was: "$52", priceIN: "₹649", wasIN: "₹899", reportsIn: "6 hours", cat: CATS[3], kind: "single", organs: ["Blood", "Brain"], conditions: ["Fatigue & energy", "Anemia"], tags: ["b12", "tingling", "numbness", "concentration", "vegetarian"], markers: ["Vitamin B12"], chips: ["Vitamin"] },
  { slug: "tsh-test", href: "/tests/tsh-test", name: "TSH (Thyroid)", desc: "One test, a clear answer on your metabolism. The single best first look at your thyroid.", price: "$25", was: "$34", priceIN: "₹299", wasIN: "₹399", reportsIn: "6 hours", cat: CATS[1], kind: "single", organs: ["Thyroid"], conditions: ["Thyroid disorders", "Fatigue & energy"], tags: ["tsh", "thyroid", "metabolism", "weight"], markers: ["TSH"], chips: ["Thyroid"] },
  { slug: "metabolic-panel", href: "/tests/metabolic-panel", name: "Metabolic Panel (CMP)", desc: "14 markers covering blood sugar, kidney and liver function to check your core metabolic health.", price: "$55", was: "$69", priceIN: "₹559", wasIN: "₹699", cat: CATS[0], kind: "panel", organs: ["Liver", "Kidney"], conditions: ["Diabetes", "General checkup"], tags: ["blood sugar", "glucose", "kidney", "liver"], markers: ["Glucose (fasting)", "Calcium", "Sodium", "Potassium", "Chloride", "Carbon dioxide", "BUN", "Creatinine", "eGFR", "Albumin", "Total protein", "ALT (SGPT)", "AST (SGOT)", "ALP", "Total bilirubin"] },
  { slug: "lipid-panel", href: "/tests/lipid-panel", name: "Lipid Profile", desc: "Cholesterol and triglycerides, the numbers your heart depends on.", price: "$39", was: "$49", priceIN: "₹359", wasIN: "₹449", reportsIn: "6 hours", cat: CATS[0], kind: "panel", organs: ["Heart"], conditions: ["Heart risk", "High cholesterol"], tags: ["cholesterol", "heart", "ldl", "hdl"], markers: ["Total cholesterol", "HDL cholesterol", "LDL cholesterol (calculated)", "VLDL cholesterol", "Triglycerides", "Non-HDL cholesterol", "Cholesterol / HDL ratio"], chips: ["Heart"] },
  { slug: "complete-wellness", href: "/tests/complete-wellness", name: "Complete Wellness", consumerName: "Full Body Check", clinical: "CBC + CMP + Lipid + Thyroid + more", desc: "Our broadest panel with 40+ markers across blood, metabolism, hormones and nutrients.", price: "$179", was: "$224", priceIN: "₹1,999", wasIN: "₹2,499", cat: CATS[0], kind: "panel", organs: ["Blood", "Heart", "Liver", "Kidney", "Thyroid"], conditions: ["General checkup"], tags: ["everything", "hormones", "baseline", "checkup", "full body"], markers: ["Hemoglobin", "Hematocrit", "Red blood cell count", "White blood cell count", "Platelet count", "MCV, MCH, MCHC", "RDW", "Differential (5-part)", "ESR", "Glucose (fasting)", "HbA1c", "Total cholesterol", "HDL cholesterol", "LDL cholesterol", "VLDL cholesterol", "Triglycerides", "Non-HDL cholesterol", "ALT (SGPT)", "AST (SGOT)", "ALP", "GGT", "Total & Direct bilirubin", "Albumin", "Total protein", "BUN", "Creatinine", "eGFR", "Uric acid", "Sodium", "Potassium", "Chloride", "Calcium", "Phosphorus", "TSH", "Free T4", "Vitamin D, 25-OH", "Vitamin B12", "Folate (B9)", "Serum iron", "Ferritin", "TIBC", "Transferrin saturation", "hs-CRP", "Magnesium"] },
  { slug: "thyroid-panel", href: "/tests/thyroid-panel", name: "Thyroid Panel", clinical: "TSH + T3 + T4", desc: "TSH, T3, and T4 in one panel. Tired, gaining weight, can't sleep well — before you blame stress, check your thyroid.", price: "$49", was: "$61", priceIN: "₹499", wasIN: "₹665", reportsIn: "6 hours", cat: CATS[1], kind: "panel", organs: ["Thyroid"], conditions: ["Thyroid disorders", "Fatigue & energy"], tags: ["fatigue", "weight", "thyroid", "tired", "t3", "t4"], markers: ["TSH", "T3", "T4"], chips: ["Thyroid"], featured: true },
  { slug: "full-thyroid-panel", href: "/tests/full-thyroid-panel", name: "Full Thyroid Panel", clinical: "TSH + Free T3 + Free T4 + TPO antibodies", desc: "TSH plus free T3 and T4 for the complete picture when something feels off.", price: "$79", was: "$99", priceIN: "₹799", wasIN: "₹999", cat: CATS[1], kind: "panel", organs: ["Thyroid"], conditions: ["Thyroid disorders", "Fatigue & energy"], tags: ["fatigue", "thyroid", "t3", "t4"], markers: ["TSH", "Free T4", "Free T3", "TPO antibodies"] },
  { slug: "testosterone", href: "/tests/testosterone", name: "Testosterone (Total & Free)", desc: "Total and free testosterone to check energy, mood, muscle and drive.", price: "$59", was: "$74", priceIN: "₹599", wasIN: "₹749", cat: CATS[1], kind: "single", gender: "male", organs: ["Reproductive"], conditions: ["Fatigue & energy"], tags: ["energy", "drive", "muscle", "hormones", "libido"], markers: ["Total testosterone", "Free testosterone", "SHBG"] },
  { slug: "morning-cortisol", href: "/tests/morning-cortisol", name: "Morning Cortisol", desc: "A morning cortisol reading to see how stress is landing on your body.", price: "$52", was: "$65", priceIN: "₹519", wasIN: "₹649", cat: CATS[1], kind: "single", organs: ["Adrenal"], conditions: ["Stress & sleep"], tags: ["stress", "sleep", "burnout", "cortisol"], markers: ["Cortisol (8am draw)"] },
  { slug: "heart-health-panel", href: "/tests/heart-health-panel", name: "Heart Health Panel", clinical: "Lipid Panel + hs-CRP + Lp(a) + ApoB", desc: "Lipids plus hs-CRP inflammation for a fuller view of cardiovascular risk.", price: "$69", was: "$86", priceIN: "₹719", wasIN: "₹899", cat: CATS[2], kind: "panel", organs: ["Heart"], conditions: ["Heart risk", "High cholesterol"], tags: ["heart", "cholesterol", "inflammation", "blood pressure"], markers: ["Total cholesterol", "HDL cholesterol", "LDL cholesterol", "VLDL cholesterol", "Triglycerides", "Non-HDL cholesterol", "Cholesterol / HDL ratio", "hs-CRP", "Lipoprotein(a)", "Apolipoprotein B"] },
  { slug: "hba1c", href: "/tests/hba1c", name: "HbA1c", desc: "Your average blood sugar over the last three months, the standard for diabetes screening.", price: "$35", was: "$44", priceIN: "₹319", wasIN: "₹399", reportsIn: "6 hours", cat: CATS[2], kind: "single", organs: ["Blood"], conditions: ["Diabetes"], tags: ["blood sugar", "diabetes", "glucose", "a1c"], markers: ["Hemoglobin A1c"], chips: ["Diabetes"] },
  // PLACEHOLDER PRICE, client to confirm (₹599 / ₹899 and the USD pair are stand-ins, not quoted rates)
  { slug: "glucose-tolerance-test", href: "/tests/glucose-tolerance-test", name: "Glucose Tolerance Test (GTT)", clinical: "Fasting + 1-hour + 2-hour glucose", desc: "Three timed blood sugar readings, fasting and then one and two hours after a glucose drink, to see how your body handles sugar.", price: "$39", was: "$59", priceIN: "₹599", wasIN: "₹899", reportsIn: "6 hours", cat: CATS[2], kind: "single", organs: ["Blood"], conditions: ["Diabetes"], tags: ["gtt", "ogtt", "glucose tolerance", "sugar tolerance", "gestational", "gestational diabetes", "blood sugar", "prediabetes"], markers: ["Glucose (Fasting)", "Glucose (1 hour)", "Glucose (2 hour)"], chips: ["Diabetes"], regions: ["India"], slotsRequired: 3 },
  { slug: "apob", href: "/tests/apob", name: "ApoB", desc: "A particle-count view of cholesterol many cardiologists prefer to LDL alone.", price: "$45", was: "$56", priceIN: "₹479", wasIN: "₹599", cat: CATS[2], kind: "single", organs: ["Heart"], conditions: ["Heart risk", "High cholesterol"], tags: ["heart", "cholesterol", "lipoprotein"], markers: ["Apolipoprotein B"] },
  { slug: "vitamin-d-b12", href: "/tests/vitamin-d-b12", name: "Vitamin D & B12", desc: "Vitamin D and B12 levels, two nutrients that drive your energy, mood and red-cell health.", price: "$58", was: "$73", priceIN: "₹719", wasIN: "₹899", cat: CATS[3], kind: "panel", organs: ["Bone", "Blood"], conditions: ["Fatigue & energy", "Bone health"], tags: ["energy", "mood", "bones", "vitamin d", "b12"], markers: ["Vitamin D, 25-OH", "Vitamin B12"] },
  { slug: "iron-ferritin", href: "/tests/iron-ferritin", name: "Iron & Ferritin", desc: "Ferritin and iron levels to pinpoint the cause of fatigue, hair loss or a borderline blood count.", price: "$42", was: "$53", priceIN: "₹439", wasIN: "₹549", cat: CATS[3], kind: "panel", organs: ["Blood"], conditions: ["Anemia", "Fatigue & energy", "Hair loss"], tags: ["fatigue", "hair loss", "anemia", "iron", "tired"], markers: ["Ferritin", "Serum iron", "TIBC", "Transferrin saturation"] },
  { slug: "magnesium-zinc", href: "/tests/magnesium-zinc", name: "Magnesium & Zinc", desc: "Two minerals behind sleep, recovery and immunity that diets often miss.", price: "$44", was: "$55", priceIN: "₹479", wasIN: "₹599", cat: CATS[3], kind: "panel", organs: ["Bone"], conditions: ["Stress & sleep", "Bone health"], tags: ["sleep", "recovery", "immunity", "minerals"], markers: ["Magnesium (RBC)", "Zinc"] },
  { slug: "energy-panel", href: "/tests/energy-panel", name: "Energy Panel", clinical: "Thyroid + Iron + Vitamin D + B12", desc: "Thyroid, iron and vitamin D together, the three usual suspects behind fatigue.", price: "$89", was: "$111", priceIN: "₹959", wasIN: "₹1,199", cat: CATS[4], kind: "panel", organs: ["Thyroid", "Blood"], conditions: ["Fatigue & energy"], tags: ["fatigue", "tired", "energy", "exhausted"], markers: ["TSH", "Free T4", "Ferritin", "Serum iron", "TIBC", "Transferrin saturation", "Vitamin D, 25-OH", "Vitamin B12", "Folate (B9)", "Hemoglobin", "hs-CRP", "Magnesium"] },
  { slug: "b-complex", href: "/tests/b-complex", name: "B-Complex", clinical: "B1 + B2 + B6 + Folate + B12", desc: "The B vitamins that drive energy metabolism, checked in one draw.", price: "$38", was: "$48", priceIN: "₹399", wasIN: "₹499", cat: CATS[4], kind: "panel", organs: ["Blood"], conditions: ["Fatigue & energy"], tags: ["energy", "metabolism", "b vitamins"], markers: ["Vitamin B1 (Thiamine)", "Vitamin B2 (Riboflavin)", "Vitamin B6", "Folate (B9)", "Vitamin B12"] },
  { slug: "hs-crp", href: "/tests/hs-crp", name: "hs-CRP", desc: "A sensitive inflammation marker linked to heart risk and recovery.", price: "$32", was: "$40", priceIN: "₹319", wasIN: "₹399", cat: CATS[5], kind: "single", organs: ["Heart", "Immune system"], conditions: ["Heart risk"], tags: ["inflammation", "heart", "recovery"], markers: ["High-sensitivity C-reactive protein"] },
  { slug: "ana-screen", href: "/tests/ana-screen", name: "ANA Screen", desc: "An antibody screen your physician may use when autoimmune symptoms linger.", price: "$65", was: "$81", priceIN: "₹639", wasIN: "₹799", cat: CATS[5], kind: "single", organs: ["Immune system"], conditions: ["Autoimmune"], tags: ["autoimmune", "joint pain", "antibody"], markers: ["ANA screen (IFA)", "Titer & pattern if positive"] },
  /* Radiology & imaging — currently India only, performed at partner imaging centres */
  { slug: "chest-xray", href: "/tests/chest-xray", name: "Chest X-ray (Digital)", desc: "A digital chest X-ray, often the first look at your lungs and heart.", price: "$45", was: "$56", priceIN: "₹359", wasIN: "₹449", cat: CATS[12], kind: "single", organs: ["Lungs", "Heart"], conditions: ["Breathing issues"], tags: ["x-ray", "lungs", "cough", "chest", "imaging"], markers: ["PA view, digital", "Radiologist report in 24 hours"], regions: ["India"] },
  { slug: "ecg-12-lead", href: "/tests/ecg-12-lead", name: "ECG (12-lead)", desc: "A resting 12-lead ECG to check your heart's rhythm and electrical activity.", price: "$29", was: "$36", priceIN: "₹239", wasIN: "₹299", cat: CATS[12], kind: "single", organs: ["Heart"], conditions: ["Heart risk"], tags: ["heart", "rhythm", "palpitations", "ecg", "ekg"], markers: ["Resting 12-lead trace", "Cardiologist-reviewed report"], regions: ["India"] },
  { slug: "ultrasound-abdomen", href: "/tests/ultrasound-abdomen", name: "Ultrasound, Whole Abdomen", desc: "Liver, gallbladder, kidneys, pancreas and spleen assessed in one scan.", price: "$119", was: "$149", priceIN: "₹1,199", wasIN: "₹1,499", cat: CATS[12], kind: "single", organs: ["Abdomen", "Liver", "Kidney"], conditions: ["Abdominal pain"], tags: ["ultrasound", "liver", "kidney", "stomach pain", "imaging"], markers: ["Whole abdomen & pelvis survey", "Radiologist report in 24 hours"], regions: ["India"] },
  { slug: "echocardiogram", href: "/tests/echocardiogram", name: "2D Echocardiogram", desc: "An ultrasound of the heart assessing chambers, valves and pumping function.", price: "$199", was: "$249", priceIN: "₹1,999", wasIN: "₹2,499", cat: CATS[12], kind: "single", organs: ["Heart"], conditions: ["Heart risk", "Breathing issues"], tags: ["heart", "echo", "breathlessness", "valve", "imaging"], markers: ["2D echo with Doppler", "Ejection fraction & valve report"], regions: ["India"] },
  { slug: "ct-brain", href: "/tests/ct-brain", name: "CT Scan, Brain (Plain)", desc: "A plain CT of the brain for headaches, trauma and neurological workups.", price: "$239", was: "$299", priceIN: "₹2,399", wasIN: "₹2,999", cat: CATS[12], kind: "single", organs: ["Brain"], conditions: ["Headache"], tags: ["ct", "scan", "headache", "brain", "imaging"], markers: ["Plain CT, axial series", "Radiologist report in 24 hours"], regions: ["India"] },
  { slug: "mri-lumbar-spine", href: "/tests/mri-lumbar-spine", name: "MRI, Lumbar Spine", desc: "High-resolution MRI for persistent lower-back pain and nerve symptoms.", price: "$559", was: "$699", priceIN: "₹5,599", wasIN: "₹6,999", cat: CATS[12], kind: "single", organs: ["Spine"], conditions: ["Back pain"], tags: ["mri", "back pain", "spine", "sciatica", "imaging"], markers: ["1.5T MRI, multiplanar series", "Radiologist report in 24 hours"], regions: ["India"] },
  { slug: "dexa-bone-density", href: "/tests/dexa-bone-density", name: "DEXA Bone Density", desc: "The standard scan for osteoporosis risk and bone strength.", price: "$199", was: "$249", priceIN: "₹1,999", wasIN: "₹2,499", cat: CATS[12], kind: "single", organs: ["Bone"], conditions: ["Bone health"], tags: ["bone", "osteoporosis", "dexa", "calcium", "imaging"], markers: ["Hip & spine T-scores", "FRAX risk summary"], regions: ["India"] },
  { slug: "mammography", href: "/tests/mammography", name: "Mammography (Bilateral)", desc: "A screening mammogram with radiologist reporting, recommended from age 40.", price: "$159", was: "$199", priceIN: "₹1,599", wasIN: "₹1,999", cat: CATS[12], kind: "single", gender: "female", organs: ["Breast"], conditions: ["Cancer screening"], tags: ["breast", "screening", "mammogram", "imaging"], markers: ["Bilateral digital views", "BI-RADS graded report"], regions: ["India"] },
  /* Liver & kidney */
  { slug: "liver-function-panel", href: "/tests/liver-function-panel", name: "Liver Function Test (LFT)", desc: "Whether your liver is keeping up, before symptoms ever show. Seven markers from enzymes to bilirubin, in one draw.", price: "$49", was: "$61", priceIN: "₹479", wasIN: "₹599", reportsIn: "6 hours", cat: CATS[6], kind: "panel", organs: ["Liver"], conditions: ["Liver health", "General checkup"], tags: ["liver", "sgpt", "sgot", "jaundice", "fatty liver"], markers: ["ALT (SGPT)", "AST (SGOT)", "ALP", "GGT", "Total & Direct bilirubin", "Albumin", "Total protein"] },
  { slug: "kidney-function-panel", href: "/tests/kidney-function-panel", name: "Kidney Function Test (KFT)", desc: "Catches early kidney signs while there's still time to act. Creatinine, eGFR and electrolytes in one draw.", price: "$45", was: "$56", priceIN: "₹439", wasIN: "₹549", reportsIn: "6 hours", cat: CATS[6], kind: "panel", organs: ["Kidney"], conditions: ["Kidney health"], tags: ["kidney", "creatinine", "urea", "egfr"], markers: ["BUN", "Creatinine", "eGFR", "Uric acid", "Electrolytes (Na, K, Cl)"] },
  { slug: "uric-acid", href: "/tests/uric-acid", name: "Uric Acid", desc: "A single marker behind gout and joint pain, worth checking if attacks recur.", price: "$25", was: "$31", priceIN: "₹199", wasIN: "₹249", cat: CATS[6], kind: "single", organs: ["Kidney"], conditions: ["Joint pain", "Kidney health"], tags: ["gout", "joint pain", "uric", "toe"], markers: ["Serum uric acid"] },
  /* Women's health */
  { slug: "womens-hormone-panel", href: "/tests/womens-hormone-panel", name: "Women's Hormone Panel", clinical: "Estradiol + FSH + LH + Prolactin + TSH + Testosterone", desc: "Six hormones behind cycles, mood and energy, timed to your cycle day.", price: "$99", was: "$124", priceIN: "₹1,119", wasIN: "₹1,399", cat: CATS[7], kind: "panel", gender: "female", organs: ["Reproductive", "Thyroid"], conditions: ["PCOS & periods", "Fertility", "Fatigue & energy"], tags: ["periods", "hormones", "irregular", "mood", "cycle"], markers: ["Estradiol (E2)", "FSH", "LH", "Prolactin", "TSH", "Total testosterone"] },
  { slug: "pcos-panel", href: "/tests/pcos-panel", name: "PCOS Panel", clinical: "Hormones + Insulin + Glucose + Thyroid", desc: "The hormone and insulin picture your physician needs when PCOS is suspected.", price: "$119", was: "$149", priceIN: "₹1,279", wasIN: "₹1,599", cat: CATS[7], kind: "panel", gender: "female", organs: ["Reproductive"], conditions: ["PCOS & periods", "Hair loss"], tags: ["pcos", "acne", "irregular periods", "weight"], markers: ["LH", "FSH", "Total testosterone", "Free testosterone", "DHEA-S", "Fasting insulin", "Glucose (fasting)", "TSH", "Prolactin", "17-OH progesterone"] },
  { slug: "amh", href: "/tests/amh", name: "AMH (Ovarian Reserve)", desc: "A single marker of ovarian reserve, useful when planning ahead.", price: "$69", was: "$86", priceIN: "₹999", wasIN: "₹1,249", cat: CATS[7], kind: "single", gender: "female", organs: ["Reproductive"], conditions: ["Fertility"], tags: ["fertility", "egg reserve", "planning", "amh"], markers: ["Anti-Mullerian hormone"] },
  { slug: "womens-wellness-panel", href: "/tests/womens-wellness-panel", name: "Women's Wellness Panel", clinical: "Hormones + Thyroid + Iron + Vitamin D + CBC", desc: "Hormones, thyroid, iron stores, vitamin D and a complete blood picture, together in one draw.", price: "$129", was: "$161", priceIN: "₹1,439", wasIN: "₹1,799", cat: CATS[7], kind: "panel", gender: "female", organs: ["Reproductive", "Thyroid", "Blood"], conditions: ["General checkup", "Fatigue & energy", "PCOS & periods"], tags: ["women", "wellness", "annual", "checkup", "hormones"], markers: ["Estradiol (E2)", "FSH", "LH", "Prolactin", "TSH", "Free T4", "Ferritin", "Serum iron", "Vitamin D, 25-OH", "Vitamin B12", "Hemoglobin", "Hematocrit", "White blood cell count", "Platelet count"] },
  /* Men's health */
  { slug: "psa-prostate", href: "/tests/psa-prostate", name: "PSA (Prostate)", desc: "The standard prostate screening marker, recommended from age 50 or earlier with family history.", price: "$39", was: "$49", priceIN: "₹399", wasIN: "₹499", cat: CATS[8], kind: "single", gender: "male", organs: ["Prostate"], conditions: ["Prostate health", "Cancer screening"], tags: ["prostate", "psa", "urination", "screening"], markers: ["Total PSA"] },
  { slug: "mens-health-panel", href: "/tests/mens-health-panel", name: "Men's Health Panel", clinical: "Testosterone + Lipid + HbA1c + PSA + Vitamin D + TSH", desc: "Testosterone, heart markers, blood sugar and PSA in one annual check.", price: "$109", was: "$136", priceIN: "₹1,199", wasIN: "₹1,499", cat: CATS[8], kind: "panel", gender: "male", organs: ["Reproductive", "Heart", "Prostate"], conditions: ["General checkup", "Fatigue & energy", "Prostate health"], tags: ["men", "testosterone", "checkup", "annual"], markers: ["Total testosterone", "Free testosterone", "SHBG", "Total cholesterol", "HDL & LDL cholesterol", "Triglycerides", "HbA1c", "Glucose (fasting)", "Total PSA", "Vitamin D, 25-OH", "TSH", "hs-CRP"] },
  /* Allergy & sensitivity */
  { slug: "total-ige", href: "/tests/total-ige", name: "Total IgE", desc: "A first-line allergy marker when itching, hives or sneezing keep returning.", price: "$35", was: "$44", priceIN: "₹359", wasIN: "₹449", cat: CATS[9], kind: "single", organs: ["Immune system"], conditions: ["Allergies"], tags: ["allergy", "ige", "itching", "hives"], markers: ["Total IgE"] },
  { slug: "respiratory-allergy-panel", href: "/tests/respiratory-allergy-panel", name: "Respiratory Allergy Panel", desc: "Dust, pollen, mould and pet dander screened together for sneezing and wheeze.", price: "$129", was: "$161", priceIN: "₹1,439", wasIN: "₹1,799", cat: CATS[9], kind: "panel", organs: ["Lungs", "Immune system"], conditions: ["Allergies", "Breathing issues"], tags: ["dust", "pollen", "sneezing", "asthma", "wheeze"], markers: ["Total IgE", "Dust mite mix", "Pollen mix", "Mould mix", "Pet dander (cat & dog)"] },
  { slug: "food-allergy-panel", href: "/tests/food-allergy-panel", name: "Food Allergy Panel", desc: "Common food triggers screened in one draw when meals keep disagreeing with you.", price: "$139", was: "$174", priceIN: "₹1,519", wasIN: "₹1,899", cat: CATS[9], kind: "panel", organs: ["Immune system", "Abdomen"], conditions: ["Allergies", "Abdominal pain"], tags: ["food", "bloating", "intolerance", "rash"], markers: ["Total IgE", "Milk & egg", "Wheat & gluten", "Nuts mix", "Seafood mix", "Soy"] },
  /* Bone & joint */
  { slug: "bone-health-panel", href: "/tests/bone-health-panel", name: "Bone Health Panel", clinical: "Calcium + Vitamin D + Phosphorus + PTH", desc: "Calcium, vitamin D and PTH together, the core inputs to bone strength.", price: "$59", was: "$74", priceIN: "₹639", wasIN: "₹799", cat: CATS[10], kind: "panel", organs: ["Bone"], conditions: ["Bone health"], tags: ["bones", "calcium", "osteoporosis", "fracture"], markers: ["Calcium", "Vitamin D, 25-OH", "Phosphorus", "ALP", "PTH"] },
  { slug: "rheumatoid-factor", href: "/tests/rheumatoid-factor", name: "Rheumatoid Factor (RA)", desc: "An antibody check for persistent joint pain and morning stiffness.", price: "$38", was: "$48", priceIN: "₹359", wasIN: "₹449", cat: CATS[10], kind: "single", organs: ["Immune system", "Bone"], conditions: ["Joint pain", "Autoimmune"], tags: ["joint pain", "arthritis", "stiffness", "ra"], markers: ["RA factor (quantitative)"] },
  /* Sexual health */
  { slug: "sexual-health-screen", href: "/tests/sexual-health-screen", name: "Sexual Health Screen", clinical: "HIV + Syphilis + Hepatitis B & C + Chlamydia/Gonorrhea", desc: "A discreet, comprehensive STI screen with private results only you can see.", price: "$149", was: "$186", priceIN: "₹1,599", wasIN: "₹1,999", cat: CATS[11], kind: "panel", organs: ["Reproductive", "Immune system"], conditions: ["Sexual health"], tags: ["std", "sti", "discreet", "screening"], markers: ["HIV 1 & 2 (4th gen)", "Syphilis (RPR)", "Hepatitis B (HBsAg)", "Hepatitis C antibody", "Chlamydia & Gonorrhea (urine PCR)"] },
  { slug: "hiv-screen", href: "/tests/hiv-screen", name: "HIV Screen (4th Gen)", desc: "The current-generation antigen and antibody test, accurate from 4 weeks after exposure.", price: "$45", was: "$56", priceIN: "₹479", wasIN: "₹599", cat: CATS[11], kind: "single", organs: ["Immune system"], conditions: ["Sexual health"], tags: ["hiv", "screening", "discreet", "window period"], markers: ["HIV 1 & 2 antigen/antibody"] },
];
/* the catalog a visitor can actually browse in a given country */
/* A fixed India showcase, verified against 50 public Mr Yoda product pages on 2026-10-12.
   Legacy products remain addressable for existing links/carts; the USA catalog is unchanged. */
export const INDIA_SHOP_TESTS = indiaShopCatalog as readonly ShopTest[];
export const testsFor = (country: string) => country === "India" ? [...INDIA_SHOP_TESTS] : TESTS.filter((t) => !t.regions || t.regions.includes(country));
export const markerCount = (t: ShopTest) => t.markerCount ?? t.markers.length;
/* ---- Explore Tests: popularity order + a smart-search synonym table ----
   POPULARITY_ORDER is the "members book this first" ranking used to sort the
   card grid; anything not listed keeps the catalog's natural order after it. */
const POPULARITY_ORDER: readonly string[] = [
  "full-body-basic", "full-body-plus", "full-body-comprehensive", "fever-panel", "complete-blood-count",
  "diabetes-panel", "thyroid-panel", "vitamin-panel", "heart-panel", "womens-health-panel",
  "senior-citizen-panel", "vitamin-d", "hba1c", "pregnancy-panel", "fever-panel-plus",
  "vitamin-b12", "tsh-test", "lipid-panel", "liver-function-panel", "kidney-function-panel",
];
export const popularityRank = (slug: string) => {
  const i = POPULARITY_ORDER.indexOf(slug);
  return i === -1 ? POPULARITY_ORDER.length : i;
};
export const byPopularity = (tests: readonly ShopTest[]) => [...tests].sort((a, b) => popularityRank(a.slug) - popularityRank(b.slug));

/* Symptom / condition search mappings for the Explore Tests smart search.
   Deliberately plain data (no logic) so a content editor could own this table:
   each row is one synonym group -> the panels to spotlight, in order. */
export interface SearchMapping {
  label: string; // shown in the suggestion dropdown and as a health-assistant quick pick
  synonyms: readonly string[]; // words/phrases a visitor might type
  slugs: readonly string[]; // tests to spotlight, in this order
}
export const SEARCH_MAPPINGS: readonly SearchMapping[] = [
  { label: "Full body checkup", synonyms: ["full body", "checkup", "complete checkup", "annual"], slugs: ["full-body-basic", "full-body-plus", "full-body-comprehensive"] },
  { label: "Fever", synonyms: ["fever", "dengue", "malaria", "typhoid", "chills"], slugs: ["fever-panel", "fever-panel-plus"] },
  { label: "Diabetes", synonyms: ["diabetes", "sugar", "gtt", "glucose tolerance"], slugs: ["diabetes-panel", "hba1c", "glucose-tolerance-test"] },
  { label: "Tired or low energy", synonyms: ["tired", "fatigue", "low energy", "exhausted"], slugs: ["thyroid-panel", "vitamin-panel", "energy-panel"] },
  { label: "Vitamin D", synonyms: ["vitamin d"], slugs: ["vitamin-d", "vitamin-panel"] },
  { label: "Cholesterol", synonyms: ["cholesterol"], slugs: ["heart-panel", "lipid-panel"] },
  { label: "Pregnancy & fertility", synonyms: ["pregnant", "pregnancy", "fertility"], slugs: ["pregnancy-panel", "womens-health-panel", "amh"] },
  { label: "Women's health", synonyms: ["women", "periods", "pcos"], slugs: ["womens-health-panel", "pcos-panel"] },
  { label: "Senior citizen", synonyms: ["senior", "elderly", "parents"], slugs: ["senior-citizen-panel", "full-body-comprehensive"] },
  { label: "Allergies", synonyms: ["allergy", "allergies"], slugs: ["allergy-panel-environmental", "allergy-panel-food", "total-ige"] },
  { label: "Iron & anemia", synonyms: ["iron", "anemia"], slugs: ["vitamin-panel", "complete-blood-count"] },
  { label: "Thyroid", synonyms: ["thyroid"], slugs: ["thyroid-panel", "tsh-test"] },
];
/* first mapping whose synonym is contained in (or contains) the query */
export const matchMapping = (q: string): SearchMapping | undefined => {
  const s = q.trim().toLowerCase();
  if (s.length < 2) return undefined;
  return SEARCH_MAPPINGS.find((m) => m.synonyms.some((syn) => s.includes(syn) || syn.includes(s)));
};
/* ---- shared text search, used by the global search panel AND the shop page
   so the two surfaces always agree on what matches ---- */
const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
export const queryTokens = (q: string) => q.toLowerCase().split(/\s+/).filter((t) => /[a-z0-9]/.test(t)); // "&" or "/" alone never has to match
/* short tokens ("d", "b6") must match a whole word so "d" doesn't hit "Digital" */
export const tokenHit = (text: string, tok: string) =>
  tok.length >= 3 ? text.includes(tok) : new RegExp(`(^|[^a-z0-9])${escapeRe(tok)}([^a-z0-9]|$)`).test(text);
const searchHay = (t: ShopTest) =>
  `${t.name} ${t.desc} ${t.cat} ${t.organs.join(" ")} ${t.conditions.join(" ")} ${t.tags.join(" ")} ${t.markers.join(" ")}`.toLowerCase();
/* every token must match somewhere (AND); name hits outrank body hits. 0 = no match. */
export const searchScore = (t: ShopTest, q: string) => {
  const tokens = queryTokens(q);
  if (tokens.length === 0) return 0;
  const name = t.name.toLowerCase();
  const hay = searchHay(t);
  let score = 0;
  for (const tok of tokens) {
    if (tokenHit(name, tok)) score += 3;
    else if (tokenHit(hay, tok)) score += 1;
    else return 0;
  }
  return score;
};
export const getPrice = (t: ShopTest, country: string) =>
  country === "India" ? { price: t.priceIN, was: t.wasIN } : { price: t.price, was: t.was };
export const priceValue = (t: ShopTest, country: string) => parseFloat(getPrice(t, country).price.replace(/[^0-9.]/g, ""));
export const REGION_BANDS: Record<string, readonly [string, string][]> = {
  USA: [
    ["all", "All prices"],
    ["low", "Under $50"],
    ["mid", "$50 to $100"],
    ["high", "Over $100"],
  ],
  India: [
    ["all", "All prices"],
    ["low", "Under ₹500"],
    ["mid", "₹500 to ₹1,000"],
    ["high", "Over ₹1,000"],
  ],
};
const BAND_LIMITS: Record<string, [number, number]> = { USA: [50, 100], India: [500, 1000] };
export const inBand = (t: ShopTest, band: string, country: string) => {
  const p = priceValue(t, country);
  const [lo, hi] = BAND_LIMITS[country] ?? BAND_LIMITS.USA;
  if (band === "low") return p < lo;
  if (band === "mid") return p >= lo && p <= hi;
  if (band === "high") return p > hi;
  return true;
};
/* catalog scope per region — India runs the full diagnostics range, the USA
   is currently limited to blood, swab and urine collection */
export const REGION_META: Record<string, { tests: string; scope: string }> = {
  India: { tests: "3,600+", scope: "blood, urine, swab and radiology" },
  USA: { tests: "300+", scope: "blood, swab and urine" },
};
