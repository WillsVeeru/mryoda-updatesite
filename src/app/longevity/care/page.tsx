import type { Metadata } from "next";
import { LoungeCarePage } from "@/components/marketing/Lounge";
import { UsaHiddenGate } from "@/components/marketing/usa/gates";

export const metadata: Metadata = {
  title: "Care · Yoda Longevity",
  description: "Longevity, regenerative and skin care at Yoda Longevity, Madhapur: what each service is and what it includes. Your physician recommends what comes next, based on what the assessment shows.",
};

export default function Page() {
  return (
    <main>
      <UsaHiddenGate>
        <LoungeCarePage />
      </UsaHiddenGate>
    </main>
  );
}
