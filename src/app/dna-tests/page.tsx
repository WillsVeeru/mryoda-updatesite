import type { Metadata } from "next";
import { DnaAllPanels } from "@/components/marketing/CatalogIndex";
import { Capture } from "@/components/marketing/Sections";
import { HiddenProductGate } from "@/components/marketing/usa/gates";

export const metadata: Metadata = {
  title: "All DNA Decoder panels",
  description:
    "Every DNA Decoder panel in one place. Search by body area, trait or gene; one sample, physician-reviewed reports.",
};

export default function DnaTestsPage() {
  return (
    <main data-canvas="white">
      <HiddenProductGate source="dna">
        <DnaAllPanels />
        <Capture />
      </HiddenProductGate>
    </main>
  );
}
