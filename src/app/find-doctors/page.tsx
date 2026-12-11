import type { Metadata } from "next";
import { CareFlow } from "@/components/marketing/CareFlow";

export const metadata: Metadata = { title: "Find Doctors" };

export default function Page() {
  return <CareFlow entry="find-doctors.html" title="Find Doctors" />;
}
