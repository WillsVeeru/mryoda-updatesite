"use client";

import { useRegion } from "@/context/region.context";
import * as IN from "./content";
import * as US from "./content-us";

/* The Yodaara story pages run India's design in both regions (11 Nov 2026); this picks the copy for the visitor's
   region. The names match the India exports, so a component can destructure them in place of its imports. */
export function useYdCopy() {
  const { country } = useRegion();
  const us = country === "USA";
  return {
    us,
    heroIndia: us ? US.heroUS : IN.heroIndia,
    trustIndia: us ? US.trustUS : IN.trustIndia,
    bookingIndia: us ? US.bookingUS : IN.bookingIndia,
    systemsIndia: us ? US.systemsUS : IN.systemsIndia,
    waysIndia: us ? US.waysUS : IN.waysIndia,
    fratIndia: us ? US.fratUS : IN.fratIndia,
    myHealthIndia: us ? US.myHealthUS : IN.myHealthIndia,
    founderIndia: us ? US.founderUS : IN.founderIndia,
    signsIndia: us ? US.signsUS : IN.signsIndia,
    closingIndia: us ? US.closingUS : IN.closingIndia,
    panelHeroIndia: us ? US.panelHeroUS : { ...IN.panelHeroIndia, was: "" },
    panelIncludesIndia: us ? US.panelIncludesUS : IN.panelIncludesIndia,
    panelReachIndia: us ? US.panelReachUS : IN.panelReachIndia,
    panelTestsIndia: us ? US.panelTestsUS : IN.panelTestsIndia,
    panelCategoriesIndia: us ? US.panelCategoriesUS : IN.panelCategoriesIndia,
    panelBuildIndia: us ? US.panelBuildUS : IN.panelBuildIndia,
  };
}

/* photos with people: the USA shows the same pictures with American families (Nano Banana Pro edits, 11 Nov 2026) */
const US_PHOTOS = new Set(["hero-center", "sample-hands", "blocks-hands", "mother-reading", "video-call"]);
// US-only replacements with their own file name (15 Nov: hero = two kids running on a windy hill)
const US_RENAME: Record<string, string> = { "hero-center": "hero-field" };
export const ydPhoto = (name: string, us: boolean) =>
  us && US_PHOTOS.has(name) ? `/yodaara/images/redesign/us/${US_RENAME[name] ?? name}.jpg` : `/yodaara/images/redesign/${name}.jpg`;
