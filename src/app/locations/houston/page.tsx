import type { Metadata } from "next";
import { LocationPage } from "@/components/marketing/LocationPage";
import { HOUSTON } from "@/lib/locations-data";

export const metadata: Metadata = {
  robots: { index: false, follow: true },
  title: "Lab Testing in Houston",
  description: "USA membership information. Collection coverage, confirmed centres and appointment details are awaiting verification.",
  keywords: ["blood test houston", "at home blood draw houston", "lab test houston"],
};

export default function HoustonPage() {
  return (
    <main>
      <LocationPage location={HOUSTON} />
    </main>
  );
}
