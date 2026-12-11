import type { Metadata } from "next";
import { MrYodaVsQuest } from "@/components/marketing/ComparePages";

export const metadata: Metadata = {
  title: "Mr Yoda vs. Quest Diagnostics",
  description:
    "How Mr Yoda compares with Quest Diagnostics on home draws, referrals, pricing, turnaround, and results. A factual side-by-side to help you pick the right way to test.",
};

export default function MrYodaVsQuestPage() {
  return (
    <main>
      <MrYodaVsQuest />
    </main>
  );
}
