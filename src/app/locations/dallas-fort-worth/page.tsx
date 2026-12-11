import type { Metadata } from "next";
import { LocationPage } from "@/components/marketing/LocationPage";
import { DALLAS_FORT_WORTH } from "@/lib/locations-data";

export const metadata: Metadata = {
  robots: { index: false, follow: true },
  title: "Lab Testing in Dallas-Fort Worth",
  description: "USA membership information. Collection coverage, confirmed centres and appointment details are awaiting verification.",
  keywords: ["blood test dallas", "at home blood draw dallas", "lab test fort worth", "mobile phlebotomy dallas"],
};

export default function DallasFortWorthPage() {
  return (
    <main>
      <LocationPage location={DALLAS_FORT_WORTH} />
    </main>
  );
}
