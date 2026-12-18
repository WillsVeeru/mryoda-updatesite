import type { Metadata } from "next";
import { CareFlow } from "@/components/marketing/CareFlow";

export const metadata: Metadata = { title: "Doctor on Call" };

export default function DoctorOnCallFlowPage() {
  return <CareFlow entry="find-doctors.html" title="Doctor on Call" />;
}
