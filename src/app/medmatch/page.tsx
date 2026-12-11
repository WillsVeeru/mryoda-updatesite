import type { Metadata } from "next";
import { MedMatch } from "@/components/marketing/MedMatch";
import { MedMatchGate } from "@/components/marketing/usa/gates";

export const metadata: Metadata = {
  title: "MedMatch",
  description:
    "The same medicine doesn't work the same way for everyone. MedMatch reads how your body processes common medications from one sample, so your doctor can prescribe with more confidence the first time.",
};

export default function MedMatchPage() {
  return (
    <main>
      <MedMatchGate>
        <MedMatch />
      </MedMatchGate>
    </main>
  );
}
