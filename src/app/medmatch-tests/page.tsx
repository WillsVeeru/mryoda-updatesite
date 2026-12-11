import type { Metadata } from "next";
import { MedAllTests } from "@/components/marketing/CatalogIndex";
import { Capture } from "@/components/marketing/Sections";
import { HiddenProductGate } from "@/components/marketing/usa/gates";

export const metadata: Metadata = {
  title: "All MedMatch tests",
  description:
    "Every MedMatch pharmacogenomic test. Search by medicine, gene or condition; one sample, physician-reviewed.",
};

export default function MedMatchTestsPage() {
  return (
    <main data-canvas="white">
      <HiddenProductGate source="medmatch">
        <MedAllTests />
        <Capture />
      </HiddenProductGate>
    </main>
  );
}
