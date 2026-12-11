import type { Metadata } from "next";
import { WhatWeTestGate } from "@/components/marketing/usa/gates";

export const metadata: Metadata = {
  title: "What we test",
  description: "Every biomarker in the Mr Yoda membership: 164 biomarkers across 17 categories, tested at both of your yearly visits.",
};

/* USA only (9 Nov 2026): the membership's full panel on its own page, in place of the plan card's drawer.
   India visitors are sent home. */
export default function WhatWeTestRoute() {
  return (
    <main data-canvas="white">
      <WhatWeTestGate />
    </main>
  );
}
