import type { Metadata } from "next";
import { LocationPage } from "@/components/marketing/LocationPage";
import { VIRGINIA } from "@/lib/locations-data";

export const metadata: Metadata = {
  robots: { index: false, follow: true },
  title: "Lab Testing in Virginia",
  description: "USA membership information. Collection coverage, confirmed centres and appointment details are awaiting verification.",
  keywords: ["blood test virginia", "at home blood draw virginia", "lab test virginia"],
};

export default function VirginiaPage() {
  return (
    <main>
      <LocationPage location={VIRGINIA} />
    </main>
  );
}
