import type { Metadata } from "next";
import { CareFlow } from "@/components/marketing/CareFlow";

export const metadata: Metadata = { title: "ePharmacy" };

export default function Page() {
  return <CareFlow entry="epaharmacy.html" title="ePharmacy" />;
}
