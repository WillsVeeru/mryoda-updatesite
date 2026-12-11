import {
  heroIndia,
  trustIndia,
  bookingIndia,
  systemsIndia,
  waysIndia,
  fratIndia,
  myHealthIndia,
  founderIndia,
  signsIndia,
  closingIndia,
  panelHeroIndia,
  panelIncludesIndia,
  panelReachIndia,
  panelTestsIndia,
  panelCategoriesIndia,
  panelBuildIndia,
} from "./content";
import { YD_PANEL_PRICE_US, YD_PANEL_WAS_US } from "./pricing";

/* ---------- Yodaara USA in the India design (user, 11 Nov 2026: "carry same design as India, with USA faces") ----------
   The US pages render India's layouts. The words are India's (Joey's brief) wherever they hold for the US; only what
   is India-only changes here: rupee prices, "Mr Yoda Initial Membership" (not sold in the US; the user chose "a year of
   My Health included" with the panel, Charan to confirm), the family 10% benefit, "across India" collection, Premium.
   Prices: panel $3,099 ($3,699 struck, lib/yodaara/pricing.ts), FRAT $179 ($189 struck, catalog). */
const usd = (n: number) => `$${n.toLocaleString("en-US")}`;
const PANEL = usd(YD_PANEL_PRICE_US);
const PANEL_WAS = usd(YD_PANEL_WAS_US);
const FRAT = "$179";
const FRAT_WAS = "$189";
const COLLECTION = "Home collection in a 2-hour window, or at one of our Dallas-area labs";

export const heroUS = {
  ...heroIndia,
  subline: "21 tests across 8 body systems. One sample, collected at home. With 12 months of My Health included.",
  chips: ["21 tests", "8 body systems", "Home collection", "Genetic counsellor consultation", "12 months of My Health"],
};

export const trustUS = ["Home collection in a 2-hour window", trustIndia[1], trustIndia[2], trustIndia[3]];

export const bookingUS = {
  ...bookingIndia,
  body: "Testing tells you what is going on. A care plan runs for months. Results need follow-up and retests need tracking. A year of My Health comes with the panel, so all of it stays in one place.",
  cards: [
    bookingIndia.cards[0],
    {
      title: "My Health, 12 months",
      points: [bookingIndia.cards[1].blocks![0].heading],
      blocks: [bookingIndia.cards[1].blocks![0]],
    },
  ],
  upgrade: "Want two testing visits a year as well? Add the Biomarker membership.",
  link: { label: "See the Biomarker membership", href: "/membership" },
};

export const systemsUS = systemsIndia;

export const waysUS = {
  ...waysIndia,
  cards: [
    waysIndia.cards[0],
    { ...waysIndia.cards[1], title: "FRAT test", text: "One blood test that checks whether folate can reach your child's brain.", price: FRAT, was: FRAT_WAS },
    { ...waysIndia.cards[2], title: "Autism Decoder Panel + My Health", text: "The complete picture across 8 body systems, plus 12 months of My Health." },
  ],
};

export const fratUS = { ...fratIndia, priceLabel: "FRAT test", price: FRAT, was: FRAT_WAS };
export const myHealthUS = myHealthIndia;
export const founderUS = founderIndia;
export const signsUS = signsIndia;
export const closingUS = { ...closingIndia, body: "Book the Autism Decoder Panel with 12 months of My Health, and meet your care team this week." };

export const panelHeroUS = {
  ...panelHeroIndia,
  subline: "21 tests across 8 categories. One sample, collected at home. Comes with 12 months of My Health.",
  cardLabel: "Autism Decoder Panel + My Health",
  price: PANEL,
  was: PANEL_WAS,
  points: ["21 tests", "Home collection", "Genetic counsellor walkthrough", "12 months of My Health"],
  secondary: "Build a custom panel",
  microcopy: "Already done some of these tests? Switch them off below and the price drops with them.",
};

export const panelIncludesUS = {
  ...panelIncludesIndia,
  items: [
    panelIncludesIndia.items[0],
    COLLECTION,
    panelIncludesIndia.items[2],
    panelIncludesIndia.items[3],
    "12 months of My Health",
    panelIncludesIndia.items[5],
  ],
};

export const panelReachUS = panelReachIndia;
export const panelTestsUS = panelTestsIndia;
export const panelCategoriesUS = panelCategoriesIndia;

export const panelBuildUS = {
  ...panelBuildIndia,
  body: "Every test starts selected. Switch off anything your child has done in the last 6 or 12 months and the price drops with it. Upload that report, so your doctor sees the full picture.",
  full: { label: "Autism Decoder Panel", price: PANEL, note: "Includes 12 months of My Health", cta: "Book now" },
  custom: { ...panelBuildIndia.custom, label: "Your custom panel", note: "Each test you keep adds its share of the full panel's price", cta: "Book this panel" },
  underCard: "Prefer the full panel? It comes with 12 months of My Health.",
};
