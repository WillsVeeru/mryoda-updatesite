import { panelCategories } from "./content";

/* USA price of the Autism Decoder Panel (user, 11 Nov 2026: "$3,099 everywhere", the home plan card's
   figure, $3,699 struck). Charan's call of 10 Nov: each test carries a value, the full panel adds up to the
   panel price and removing a test takes its value off. Placeholder until Charan confirms. */
export const YD_PANEL_PRICE_US = 3099;
export const YD_PANEL_WAS_US = 3699;

/* each test's weight (the panel builder's old example figures); a custom selection pays its share */
const WEIGHT: Record<string, number> = {
  "Chromosomal Microarray (CMA 750K)": 375,
  "Whole Exome Sequencing": 575,
  "Fragile X (FMR1)": 150,
  "FRAT IgG": 200,
};
const weightOf = (name: string) => WEIGHT[name] ?? 70;
export const YD_ALL_TESTS: readonly string[] = panelCategories.flatMap((c) => c.tests.map((t) => t.name));
const WEIGHT_TOTAL = YD_ALL_TESTS.reduce((sum, n) => sum + weightOf(n), 0);

/* the full panel is the panel price; fewer tests are their share of it, to the dollar */
export function ydPanelPriceUS(names: readonly string[]): number {
  const chosen = YD_ALL_TESTS.filter((n) => names.includes(n));
  if (chosen.length === YD_ALL_TESTS.length) return YD_PANEL_PRICE_US;
  return Math.round((chosen.reduce((sum, n) => sum + weightOf(n), 0) / WEIGHT_TOTAL) * YD_PANEL_PRICE_US);
}
