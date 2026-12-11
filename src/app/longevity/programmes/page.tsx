import type { Metadata } from "next";
import { LoungeProgrammesPage } from "@/components/marketing/Lounge";
import { UsaHiddenGate } from "@/components/marketing/usa/gates";

export const metadata: Metadata = {
  title: "90-day programmes · Yoda Longevity",
  description: "Horizon Vitality, Metabolic, Fertility and Hormonal: 90-day programmes with a personal plan, clinical follow-up and regular reviews with your physician.",
};

export default function Page() {
  return (
    <main>
      <UsaHiddenGate>
        <LoungeProgrammesPage />
      </UsaHiddenGate>
    </main>
  );
}
