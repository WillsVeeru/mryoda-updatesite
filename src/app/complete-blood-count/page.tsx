import type { Metadata } from "next";
import { TopBuyBar, SubNav, MobileBar } from "@/components/marketing/Chrome";
import { TestConsultLink } from "@/components/marketing/TestConsultLink";
import {
  Hero,
  HeroBand,
  Specs,
  Overview,
  Markers,
  HowItWorks,
  FrequentlyBought,
  Capture,
} from "@/components/marketing/Sections";

export const metadata: Metadata = {
  title: "Complete Blood Count (CBC) Test",
  description:
    "Order a Complete Blood Count (CBC) blood test from Mr Yoda. 15+ markers across red cells, white cells and platelets. NABL-accredited lab, free home collection, reports in about 6 hours.",
};

export default function CompleteBloodCountPage() {
  return (
    <>
      <TopBuyBar />
      <SubNav />
      <main>
        <Hero />
        <TestConsultLink />
        <HeroBand />
        <Specs />
        <Overview />
        <Markers />
        <HowItWorks />
        <FrequentlyBought />
        <Capture />
      </main>
      <MobileBar />
    </>
  );
}
