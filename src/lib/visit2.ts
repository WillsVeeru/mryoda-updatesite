/* Premium Membership · Visit 2 planner (India, 22 Oct 2026).

   Visit 2 rechecks what visit 1 found outside the range. Every abnormal parameter is mapped to the
   tests in the India catalog that measure it, the cheapest test that covers the parameters the member
   keeps is added to the plan, and the member can untick parameters, remove or re-add whole tests and
   add any other test or package. The ₹1,000 membership benefit is a threshold on the MRP of the
   recheck tests the member keeps; how an amount above it is charged is NOT decided yet (Naidu's
   "Premium Plus Membership Plan Benefits" document, 22 Oct), so the planner and the checkout show the
   amount above the threshold and say the rule is being confirmed.

   VISIT1_ABNORMAL is a DEMO member (30 parameters outside the range) until My Health's backend sends
   each member's own visit 1 results (Chaitanya, Durga). */
import { catalogById, isIndia, type CatalogItem } from "./catalog";

export const VISIT2_BENEFIT_IN = 1000;
export const VISIT2_PLAN_KEY = "mryoda_visit2_plan_v1";

export type Flag = "high" | "low";
export interface AbnormalParam {
  id: string;
  name: string;
  value: string;
  unit: string;
  range: string;
  flag: Flag;
}
/* a body area on the visit 1 report and the tests that can recheck its parameters, cheapest first is
   not assumed: the planner picks the cheapest test that covers every parameter the member keeps */
export interface RecheckGroup {
  id: string;
  name: string;
  params: readonly AbnormalParam[];
  tests: readonly { id: string; covers: readonly string[] }[];
}

const p = (id: string, name: string, value: string, unit: string, range: string, flag: Flag): AbnormalParam => ({ id, name, value, unit, range, flag });

export const VISIT1_DATE = "14 June 2026";
export const RECHECK_GROUPS: readonly RecheckGroup[] = [
  {
    id: "lipids", name: "Heart & lipids",
    params: [
      p("tc", "Total cholesterol", "236", "mg/dL", "under 200", "high"),
      p("ldl", "LDL cholesterol", "162", "mg/dL", "under 100", "high"),
      p("hdl", "HDL cholesterol", "36", "mg/dL", "over 40", "low"),
      p("tg", "Triglycerides", "214", "mg/dL", "under 150", "high"),
      p("vldl", "VLDL cholesterol", "43", "mg/dL", "under 30", "high"),
      p("nonhdl", "Non-HDL cholesterol", "200", "mg/dL", "under 130", "high"),
    ],
    tests: [{ id: "shop:india-lipid-profile", covers: ["tc", "ldl", "hdl", "tg", "vldl", "nonhdl"] }],
  },
  {
    id: "sugar", name: "Blood sugar",
    params: [p("hba1c", "HbA1c", "6.1", "%", "under 5.7", "high"), p("fbs", "Fasting glucose", "112", "mg/dL", "70 – 99", "high")],
    tests: [{ id: "shop:india-hba1c", covers: ["hba1c"] }, { id: "shop:india-fbs-glucose-fasting", covers: ["fbs"] }],
  },
  {
    id: "liver", name: "Liver",
    params: [
      p("alt", "SGPT (ALT)", "68", "U/L", "under 45", "high"),
      p("ast", "SGOT (AST)", "52", "U/L", "under 40", "high"),
      p("alp", "Alkaline phosphatase", "142", "U/L", "44 – 130", "high"),
      p("bili", "Total bilirubin", "1.6", "mg/dL", "0.3 – 1.2", "high"),
      p("ggt", "GGT", "74", "U/L", "under 55", "high"),
    ],
    tests: [{ id: "shop:india-liver-function-testlft", covers: ["alt", "ast", "alp", "bili", "ggt"] }],
  },
  {
    id: "kidney", name: "Kidney",
    params: [
      p("creat", "Creatinine", "1.4", "mg/dL", "0.7 – 1.3", "high"),
      p("urea", "Blood urea", "48", "mg/dL", "15 – 40", "high"),
      p("uric", "Uric acid", "7.9", "mg/dL", "3.5 – 7.2", "high"),
      p("egfr", "eGFR", "68", "mL/min", "over 90", "low"),
    ],
    tests: [
      { id: "shop:india-renal-function-tests", covers: ["creat", "urea", "uric", "egfr"] },
      { id: "shop:india-serum-creatinine", covers: ["creat", "egfr"] },
    ],
  },
  {
    id: "blood", name: "Blood count",
    params: [
      p("hb", "Haemoglobin", "11.8", "g/dL", "13 – 17", "low"),
      p("mcv", "MCV", "76", "fL", "80 – 100", "low"),
      p("rdw", "RDW", "15.8", "%", "11.5 – 14.5", "high"),
      p("plt", "Platelets", "142", "×10³/µL", "150 – 410", "low"),
    ],
    tests: [{ id: "shop:india-cbccomplete-blood-count", covers: ["hb", "mcv", "rdw", "plt"] }],
  },
  {
    id: "inflammation", name: "Inflammation",
    params: [p("crp", "C-reactive protein", "8.2", "mg/L", "under 5", "high"), p("esr", "ESR", "28", "mm/hr", "under 20", "high")],
    tests: [{ id: "shop:india-c-reactive-protein-crp", covers: ["crp"] }, { id: "shop:india-esr-erythrocyte-sedimentation-rate", covers: ["esr"] }],
  },
  {
    id: "thyroid", name: "Thyroid",
    params: [p("tsh", "TSH", "5.9", "µIU/mL", "0.4 – 4.5", "high"), p("t4", "T4", "4.6", "µg/dL", "5.0 – 12.0", "low")],
    tests: [{ id: "shop:india-thyroid-profile-t3-t4-tsh", covers: ["tsh", "t4"] }],
  },
  {
    id: "vitamins", name: "Vitamins & minerals",
    params: [p("vitd", "Vitamin D (25-OH)", "18", "ng/mL", "30 – 100", "low"), p("b12", "Vitamin B12", "168", "pg/mL", "200 – 900", "low"), p("ca", "Calcium", "8.2", "mg/dL", "8.6 – 10.3", "low")],
    tests: [
      { id: "shop:india-25-hydroxy-vitamin-d", covers: ["vitd"] },
      { id: "shop:india-vitamin-b12", covers: ["b12"] },
      { id: "shop:india-calcium-total", covers: ["ca"] },
    ],
  },
  {
    id: "urine", name: "Urine",
    params: [p("uprot", "Urine protein", "Trace", "", "nil", "high"), p("pus", "Pus cells", "8 – 10", "/hpf", "0 – 5", "high")],
    tests: [{ id: "shop:india-cue-complete-urine-examination", covers: ["uprot", "pus"] }],
  },
];
export const ALL_PARAMS: readonly AbnormalParam[] = RECHECK_GROUPS.flatMap((g) => g.params);

/* the planner's state, saved in the browser so a member can leave and come back: the parameters kept
   for a recheck (everything abnormal, to start), the tests removed by hand, the other tests added */
export interface Visit2Plan {
  params: string[];
  removed: string[];
  extras: string[];
}
export const defaultPlan = (): Visit2Plan => ({ params: ALL_PARAMS.map((x) => x.id), removed: [], extras: [] });

const num = (s: string) => {
  const n = parseFloat(String(s).replace(/[^0-9.]/g, ""));
  return Number.isNaN(n) ? 0 : n;
};
/* MRP: the struck price when the catalog has one, else the listed price (the verified India tests list one price) */
export const mrpOf = (c: CatalogItem) => num(c.wasIN) || num(c.priceIN);

export interface PlannedTest {
  item: CatalogItem;
  groupId: string;
  mrp: number;
  /* the kept parameters this test rechecks */
  params: AbnormalParam[];
  removed: boolean;
}
/* the tests the plan books: per group, for the kept parameters, the cheapest set of tests that covers
   them (a single test when one covers them all, else one per uncovered parameter) */
export function plannedTests(plan: Visit2Plan): PlannedTest[] {
  const keep = new Set(plan.params);
  const out: PlannedTest[] = [];
  for (const g of RECHECK_GROUPS) {
    const kept = g.params.filter((x) => keep.has(x.id));
    if (!kept.length) continue;
    const need = new Set(kept.map((x) => x.id));
    const options = g.tests.map((t) => ({ t, item: catalogById(t.id) })).filter((o): o is { t: (typeof g.tests)[number]; item: CatalogItem } => Boolean(o.item));
    const byPrice = [...options].sort((a, b) => mrpOf(a.item) - mrpOf(b.item));
    /* one test that covers every kept parameter, the cheapest of them; else, one at a time, the test
       that covers the most still-needed parameters (the cheaper on a tie) */
    const whole = byPrice.find((o) => [...need].every((c) => o.t.covers.includes(c)));
    const chosen: typeof options = whole ? [whole] : [];
    if (whole) need.clear();
    while (need.size) {
      let best: (typeof options)[number] | undefined;
      let bestHits = 0;
      for (const o of byPrice) {
        const hits = o.t.covers.filter((c) => need.has(c)).length;
        if (hits > bestHits) { best = o; bestHits = hits; }
      }
      if (!best) break;
      chosen.push(best);
      best.t.covers.forEach((c) => need.delete(c));
    }
    for (const o of chosen)
      out.push({ item: o.item, groupId: g.id, mrp: mrpOf(o.item), params: kept.filter((x) => o.t.covers.includes(x.id)), removed: plan.removed.includes(o.item.id) });
  }
  return out;
}

export interface Visit2Totals {
  recheckMrp: number;
  benefit: number;
  /* the part of the recheck tests' MRP above the ₹1,000 threshold; the charging rule is not confirmed */
  above: number;
  extrasMrp: number;
  tests: number;
  params: number;
}
export function totalsOf(plan: Visit2Plan, country: string): Visit2Totals {
  const kept = plannedTests(plan).filter((t) => !t.removed);
  const recheckMrp = kept.reduce((s, t) => s + t.mrp, 0);
  const benefit = isIndia(country) ? Math.min(VISIT2_BENEFIT_IN, recheckMrp) : 0;
  const extrasMrp = plan.extras.reduce((s, id) => { const c = catalogById(id); return c ? s + mrpOf(c) : s; }, 0);
  return { recheckMrp, benefit, above: Math.max(0, recheckMrp - VISIT2_BENEFIT_IN), extrasMrp, tests: kept.length, params: kept.reduce((s, t) => s + t.params.length, 0) };
}

export function readPlan(): Visit2Plan {
  try {
    const raw = window.localStorage.getItem(VISIT2_PLAN_KEY);
    if (!raw) return defaultPlan();
    const v = JSON.parse(raw) as Partial<Visit2Plan>;
    const known = new Set(ALL_PARAMS.map((x) => x.id));
    return {
      params: Array.isArray(v.params) ? v.params.filter((x) => known.has(x)) : defaultPlan().params,
      removed: Array.isArray(v.removed) ? v.removed.filter((x) => typeof x === "string") : [],
      extras: Array.isArray(v.extras) ? v.extras.filter((x) => typeof x === "string" && Boolean(catalogById(x))) : [],
    };
  } catch {
    return defaultPlan();
  }
}
export function savePlan(plan: Visit2Plan) {
  try {
    window.localStorage.setItem(VISIT2_PLAN_KEY, JSON.stringify(plan));
  } catch {
    /* private mode: the plan lives for this page only */
  }
}
