import type { Country } from "@/context/region.context";

/* Products a region does not sell. Every entry point to a hidden product checks this set: header and
   menu links, footer, search, About and My Health cards, pricing and FAQ topics, and the product routes
   themselves send visitors home (usa/gates.tsx). DNA Decoder and MedMatch were hidden for the USA from
   2026-09-11 to 2026-09-15 ("unhide enable dna decoder and medmatch pages again"); to hide a product
   again add its catalog source ("dna", "medmatch") back here. */
export const USA_HIDDEN_PRODUCTS: ReadonlySet<string> = new Set([]);

const HIDDEN_PATH = /^\/(dna-decoder|medmatch|dna-tests|medmatch-tests)(\/|#|\?|$)/;
/* pages whose content only exists for India (city landing pages, walk-in centres); hidden for USA visitors
   regardless of which products are on sale there */
const INDIA_ONLY_PATH = /^\/(locations\/hyderabad|centres|longevity|find-doctors|epharmacy)(\/|#|\?|$)/;
const USA_RETIRED_SHOP_PATH = /^\/(shop-tests|tests|pricing|upload-prescription)(\/|#|\?|$)/;

/* pages that exist only for the USA (the membership's full panel, 9 Nov 2026) */
const USA_ONLY_PATH = /^\/what-we-test(\/|#|\?|$)/;

/* true when a link points at a product or page the visitor's region does not offer */
export const hiddenInRegion = (href: string, country: Country) =>
  (country !== "USA" && USA_ONLY_PATH.test(href)) ||
  country === "USA" && ((USA_HIDDEN_PRODUCTS.size > 0 && HIDDEN_PATH.test(href)) || INDIA_ONLY_PATH.test(href) || USA_RETIRED_SHOP_PATH.test(href));

/* true when a catalog source (shop, dna, medmatch, yodaara) is offered in the region */
export const offersProduct = (source: string, country: Country) => !(country === "USA" && USA_HIDDEN_PRODUCTS.has(source));

/* the sample a genetic test needs: India's DNA Decoder and MedMatch panels are read from blood (Praveen,
   call of 22 Oct 2026: "blood, not swab"; his panel document says the same); the USA ships a home
   saliva kit (DNA) or a cheek swab (MedMatch) */
export type GeneticKind = "dna" | "medmatch";
export const geneticSample = (country: Country | string, kind: GeneticKind) =>
  country === "India"
    ? { chip: "Blood", kit: "Blood sample", phrase: "one blood sample", note: "One blood sample, collected at home or at a centre" }
    : kind === "dna"
      ? { chip: "Saliva", kit: "Saliva kit", phrase: "one home saliva kit", note: "" }
      : { chip: "Cheek swab", kit: "Cheek swab", phrase: "one cheek swab", note: "" };
/* a product's sample line, in the region's terms: India swaps the saliva / swab opening for blood */
export const sampleNoteFor = (note: string, country: Country | string) =>
  country === "India" ? note.replace(/^One (five-minute )?(home )?(saliva (swab|kit)|cheek swab)( at home)?/i, "One blood sample, collected at home or at a centre") : note;
