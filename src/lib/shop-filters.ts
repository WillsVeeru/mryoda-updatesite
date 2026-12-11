import { INDIA_CHIPS, ORGANS, getPrice, searchScore, type ShopTest } from "./shop-data";

/* ---- the search filters, the market's way (user, 2026-10-14, after a check of 15 lab sites: 1mg,
   Apollo, Redcliffe, Thyrocare, Lal, Metropolis, Orange, Healthians, PharmEasy, Quest, Labcorp …) ----
   1. Test type first, as tabs whose counts add up: All = Packages + Single tests + Genetic + Blood.
   2. One single-select health concern (Men's and Women's health are concerns, not a gender filter).
   3. Organs as their own single-select row, never combined with a concern.
   4. Price is a sort, not a filter. Category, gender and price-band filters are gone.
   5. Under a concern, the tests made for it come first, then the packages that include it.
   Notes and sources: MrYoda/Website/03_Research/Search filters benchmark - 2026-10-14.md */
export type ShopFilters = {
  concern: string; // a CONCERNS key, or ""
  organ: string; // an ORGANS name, or ""
  chip: string; // the homepage concern chip that brought the visitor here
  kind: "all" | "panel" | "single" | "genetic";
};
export type ShopSort = "popular" | "price-asc" | "price-desc" | "az";

export const SHOP_TYPES = [["all", "All"], ["panel", "Packages"], ["single", "Single tests"], ["genetic", "Genetic + Blood"]] as const;

/* genes AND blood in one product: the homepage gene+blood packages (gene and blood-test counts) and the
   mryoda.com gene panels, whose names say gene/DNA and whose marker lists are blood tests (user,
   2026-10-14: the eight ₹14,999-₹16,999 gene panels were missing from "Genetic + Blood") */
export const isGeneticBlood = (test: ShopTest): boolean =>
  ((test.geneCount ?? 0) > 0 || /gene panel|genetic|\bdna\b/i.test(test.name)) &&
  ((test.bloodTestCount ?? 0) > 0 || (test.markers?.length ?? 0) > 0);

/* the three types never overlap, so their counts add up to All */
export const matchesShopKind = (test: ShopTest, kind: ShopFilters["kind"]): boolean =>
  kind === "all" ||
  (kind === "genetic" ? isGeneticBlood(test) : kind === "panel" ? test.kind === "panel" && !isGeneticBlood(test) : test.kind === "single");

/* the concern row, in the order Indian lab sites lead with; the label is what the chip says. A concern
   only shows when some test answers it. */
export const CONCERNS: readonly (readonly [string, string])[] = [
  ["General checkup", "Full body"], ["Diabetes", "Diabetes"], ["Thyroid disorders", "Thyroid"], ["Heart risk", "Heart"],
  ["High cholesterol", "Cholesterol"], ["Liver health", "Liver"], ["Kidney health", "Kidney"], ["Fatigue & energy", "Vitamins & energy"],
  ["Anemia", "Anaemia"], ["Bone health", "Bones"], ["Joint pain", "Joints"], ["Women's health", "Women's health"],
  ["Men's health", "Men's health"], ["PCOS & periods", "PCOS"], ["Pregnancy", "Pregnancy"], ["Hormones", "Hormones"],
  ["Fever & infection", "Fever & infection"], ["Allergies", "Allergy"], ["Cancer screening", "Cancer screening"],
  ["Blood clotting", "Blood clotting"], ["Prostate health", "Prostate"], ["Stress & sleep", "Stress"],
];
export const concernLabel = (key: string) => CONCERNS.find(([k]) => k === key)?.[1] ?? key;

/* a typed search that names a concern ("sugar test", "thyroid") gets the same tests-first grouping */
const CONCERN_WORDS: [string, RegExp][] = [
  ["Diabetes", /diabet|sugar|glucose|hba1c/], ["Thyroid disorders", /thyroid|\btsh\b/], ["High cholesterol", /cholesterol|lipid/],
  ["Heart risk", /heart|cardiac/], ["Liver health", /liver/], ["Kidney health", /kidney|renal/], ["Anemia", /an(a)?emi|haemoglobin|hemoglobin/],
  ["Bone health", /\bbone|calcium/], ["Fatigue & energy", /fatigue|tired|vitamin/], ["Pregnancy", /pregnan/], ["PCOS & periods", /pcos|pcod|period/],
  ["Fever & infection", /fever|dengue|malaria|typhoid|infection/], ["Women's health", /\bwomen|female/], ["Men's health", /\bmen\b|\bmale/],
  ["Allergies", /allerg/], ["Cancer screening", /cancer|tumou?r/], ["Hormones", /hormone/],
];
export const concernForQuery = (q: string): string => CONCERN_WORDS.find(([, re]) => re.test(q.toLowerCase()))?.[0] ?? "";

/* a typed search: the tests its words match, best first, then the tests the catalog tags for the concern
   those words name (user, 2026-10-29: "PCOD" should bring the PCOS blood packages, not only the gene panel) */
export function searchTests(tests: readonly ShopTest[], q: string): ShopTest[] {
  const hits = tests
    .map((t) => ({ t, score: searchScore(t, q) }))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score || Number(Boolean(b.t.featured)) - Number(Boolean(a.t.featured)))
    .map((r) => r.t);
  const concern = concernForQuery(q);
  if (!concern) return hits;
  const seen = new Set(hits);
  const tagged = tests.filter((t) => !seen.has(t) && findableTags(t).conditions.includes(concern));
  return [...hits, ...tagged.sort((a, b) => focusOf(a, concern) - focusOf(b, concern))];
}

export const emptyShopFilters = (): ShopFilters => ({ concern: "", organ: "", chip: "", kind: "all" });

export function readShopFilters(params: URLSearchParams): ShopFilters {
  const kind = params.get("kind");
  const chip = INDIA_CHIPS.find((c) => c.name.toLowerCase() === params.get("chip")?.toLowerCase())?.name;
  const find = (value: string | null, options: readonly string[]) => (value ? options.find((v) => v.toLowerCase() === value.toLowerCase()) ?? "" : "");
  const gender = params.get("gender"); // links from before 14 Oct: gender became a concern
  const concern = find(params.get("concern") ?? params.get("condition"), CONCERNS.map(([k]) => k)) ||
    (gender === "female" ? "Women's health" : gender === "male" ? "Men's health" : "");
  return {
    concern,
    organ: concern ? "" : find(params.get("organ"), ORGANS),
    chip: chip ?? "",
    kind: kind === "panel" || kind === "single" || kind === "genetic" ? kind : "all",
  };
}

export function shopFilterCount(f: ShopFilters): number {
  return Number(Boolean(f.concern)) + Number(Boolean(f.organ)) + Number(Boolean(f.chip)) + Number(f.kind !== "all");
}

/* ---- what a test can be found by (user, 2026-10-14: filters should "match what a test contains") ----
   A test shows under an organ or a condition when it is tagged with it OR when its name or marker list
   shows it measures something for it: Diabetes finds every package with HbA1c or glucose, not only the
   six diabetes-focused tests. The scraped search tags are noisy (a weight-loss panel tagged "Pregnancy,
   Prostrate"), so they are not read. Broad conditions (fever, pregnancy, general checkup) look only at the
   test's own name and description, so a full-body package with a CRP is not a "fever" test. */
type Rule = [string, RegExp, "content" | "name"];
const R = {
  diabetes: /hba1c|glucose|\bfbs\b|\bppbs\b|\brbs\b|insulin|blood sugar|homa/,
  cholesterol: /lipid|cholesterol|\bldl\b|\bhdl\b|triglycer|apolipoprotein/,
  heart: /lipid|cholesterol|troponin|cpk-?mb|hs-?crp|high sensitive reactive|homocysteine|apolipoprotein|\becg\b|2d echo|cardiac|\bheart\b/,
  thyroid: /thyroid|\btsh\b|\bt3\b|\bt4\b/,
  anemia: /\bcbc\b|\bcbp\b|complete blood (count|picture)|haemoglobin|hemoglobin|\biron\b|ferritin|tibc|vitamin b12|folate|ana?emia/,
  bone: /vitamin d|25 hydroxy|calcium|phosph|\bbone\b|densitometry/,
  liver: /\bliver\b|\blft\b|sgot|sgpt|bilirubin|\bggt\b|albumin/,
  kidney: /kidney|renal|\brft\b|\bkft\b|creatinine|\burea\b|\bbun\b|egfr|uric acid|microalbumin|urine examination|\bcue\b/,
  clotting: /aptt|prothrombin|\binr\b|coagul|clotting|fibrinogen|d-?dimer/,
  hormones: /testosterone|cortisol|estradiol|progesterone|prolactin|\bfsh\b|\blh\b|dhea|\bamh\b|hormone/,
};
const ORGAN_RULES: Rule[] = [
  ["Blood", /\bcbc\b|\bcbp\b|complete blood|haemoglobin|hemoglobin|blood group|aptt|prothrombin|\besr\b|ferritin|\biron\b/, "content"],
  ["Heart", R.heart, "content"],
  ["Liver", R.liver, "content"],
  ["Kidney", R.kidney, "content"],
  ["Thyroid", R.thyroid, "content"],
  ["Bone", R.bone, "content"],
  ["Adrenal", /cortisol|adrenal|dhea/, "content"],
  ["Reproductive", /estradiol|progesterone|testosterone|\bfsh\b|\blh\b|prolactin|\bamh\b|\bhcg\b|pcos|pcod/, "content"],
  ["Prostate", /\bpsa\b|prostate/, "content"],
  ["Immune system", /\bige\b|c-reactive|\bcrp\b|\bana\b|immun/, "content"],
];
const CONDITION_RULES: Rule[] = [
  ["Diabetes", R.diabetes, "content"],
  ["High cholesterol", R.cholesterol, "content"],
  ["Heart risk", R.heart, "content"],
  ["Thyroid disorders", R.thyroid, "content"],
  ["Anemia", R.anemia, "content"],
  ["Bone health", R.bone, "content"],
  ["Liver health", R.liver, "content"],
  ["Kidney health", R.kidney, "content"],
  ["Fatigue & energy", /vitamin b12|vitamin d|25 hydroxy|ferritin|\biron\b/, "content"],
  ["Allergies", /\bige\b|allerg/, "content"],
  ["Cancer screening", /cancer|\bpsa\b|ca\s?-?\s?125|ca 15|ca 19|\bcea\b|\bafp\b|tumou?r marker/, "content"],
  ["Joint pain", /uric acid|rheumat|\bra factor|anti-?ccp|arthrit|\bjoint/, "content"],
  ["PCOS & periods", /pcos|pcod|\bamh\b|prolactin|\blh\b|\bfsh\b|estradiol|progesterone/, "content"],
  ["Prostate health", /\bpsa\b|prostate/, "content"],
  ["Stress & sleep", /cortisol/, "content"],
  ["Hormones", R.hormones, "content"],
  ["Blood clotting", R.clotting, "content"],
  ["Pregnancy", /pregnan|\bhcg\b|double marker|triple marker|antenatal|maternal/, "name"],
  ["Fever & infection", /fever|infection|dengue|malaria|typhoid|widal|culture|c-reactive|\bcrp\b|\besr\b|sedimentation/, "name"],
  ["General checkup", /blood group|blood typing/, "name"],
];
const FEMALE_ONLY = new Set(["PCOS & periods", "Pregnancy", "Breast"]);
const MALE_ONLY = new Set(["Prostate health", "Prostate"]);
const findable = new WeakMap<ShopTest, { organs: string[]; conditions: string[] }>();
export function findableTags(test: ShopTest): { organs: string[]; conditions: string[] } {
  const hit = findable.get(test);
  if (hit) return hit;
  const name = [test.name, test.consumerName, test.clinical, test.desc].filter(Boolean).join(" ").toLowerCase();
  /* a single marker has no marker list: its search synonyms stand in (its description can mention other
     organs, "produced by the liver") */
  const content = [test.name, test.consumerName, test.clinical, ...(test.markers?.length ? test.markers : test.tags)].filter(Boolean).join(" ").toLowerCase();
  /* gendered tags never land on a test for the other sex (a men's package measures FSH and LH too) */
  const fits = (tag: string) => !(test.gender === "male" && FEMALE_ONLY.has(tag)) && !(test.gender === "female" && MALE_ONLY.has(tag));
  const pick = (own: readonly string[], rules: Rule[]) => [...new Set([...own, ...rules.filter(([tag, re, scope]) => fits(tag) && re.test(scope === "name" ? name : content)).map(([tag]) => tag)])];
  const conditions = pick(test.conditions, CONDITION_RULES);
  if (test.gender === "female" || test.cat === "Women's health") conditions.push("Women's health");
  if (test.gender === "male" || test.cat === "Men's health") conditions.push("Men's health");
  const tags = { organs: pick(test.organs, ORGAN_RULES), conditions };
  findable.set(test, tags);
  return tags;
}

export function matchesShopFilters(test: ShopTest, f: ShopFilters): boolean {
  const { organs, conditions } = findableTags(test);
  return (!f.concern || conditions.includes(f.concern)) &&
    (!f.organ || organs.includes(f.organ)) &&
    matchesShopKind(test, f.kind) &&
    (!f.chip || (test.chips ?? []).includes(f.chip));
}

/* how directly a test answers a concern: 0 a single test for it, 1 a package made for it (tagged with it
   or named after it), 2 a package that includes it among other things */
export function focusOf(test: ShopTest, concern: string): 0 | 1 | 2 {
  if (test.kind === "single") return 0;
  const words = CONCERN_WORDS.find(([key]) => key === concern)?.[1];
  return test.conditions.includes(concern) || (words?.test((test.consumerName ?? test.name).toLowerCase()) ?? false) ? 1 : 2;
}

/* the results' order: price or name when asked; otherwise the order given (popularity or search score),
   with the tests made for the concern first */
export function orderResults(tests: readonly ShopTest[], sort: ShopSort, country: string, concern: string): ShopTest[] {
  const num = (t: ShopTest) => parseFloat(getPrice(t, country).price.replace(/[^0-9.]/g, "")) || 0;
  const name = (t: ShopTest) => t.consumerName ?? t.name;
  if (sort === "price-asc") return [...tests].sort((a, b) => num(a) - num(b));
  if (sort === "price-desc") return [...tests].sort((a, b) => num(b) - num(a));
  if (sort === "az") return [...tests].sort((a, b) => name(a).localeCompare(name(b)));
  return concern ? [...tests].sort((a, b) => focusOf(a, concern) - focusOf(b, concern)) : [...tests];
}

export function shopResultsHref(q: string, f: ShopFilters): string {
  const params = new URLSearchParams();
  if (q.trim()) params.set("q", q.trim());
  if (f.concern) params.set("concern", f.concern);
  if (f.organ) params.set("organ", f.organ);
  if (f.chip) params.set("chip", f.chip);
  if (f.kind !== "all") params.set("kind", f.kind);
  return `/shop-tests/${params.size ? `?${params}` : ""}#catalog`;
}
