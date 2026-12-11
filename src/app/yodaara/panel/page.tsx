import type { Metadata } from "next";
import PanelExperience from "@/components/yodaara/PanelExperience";
import {
  panelHero,
  panelHeroIndia,
  panelIncludesIndia,
  panelReachIndia,
  panelTestsIndia,
  panelCategoriesIndia,
  panelBuildIndia,
  panelCategories,
  guardrails,
  faqSummary,
} from "@/lib/yodaara/content";

/* SEO from the India brief (Joey, 2026-10-12): one title per URL and the site is India-first; absolute,
   so the root layout's "· Mr Yoda India" template does not change the wording */
export const metadata: Metadata = {
  title: { absolute: "Autism Decoder Panel: 21 Tests for Autism and Developmental Delay | Yodaara" },
  description:
    "21 tests across 8 body systems from one sample. Genetic, metabolic, immune and nutritional testing for children, with home collection across India and 12 months of Mr Yoda Initial Membership.",
};

export default function PanelPage() {
  return (
    <PanelExperience
      panelHero={panelHero}
      panelHeroIndia={panelHeroIndia}
      panelIncludesIndia={panelIncludesIndia}
      panelReachIndia={panelReachIndia}
      panelTestsIndia={panelTestsIndia}
      panelCategoriesIndia={panelCategoriesIndia}
      panelBuildIndia={panelBuildIndia}
      panelCategories={panelCategories}
      guardrails={guardrails}
      faqSummary={faqSummary}
    />
  );
}
