import type { Metadata } from "next";
import { CareFlow } from "@/components/marketing/CareFlow";

export const metadata: Metadata = { title: "Pharmacy" };

export default function Page() {
  return <CareFlow entry="epaharmacy.html" title="Pharmacy" />;
}
