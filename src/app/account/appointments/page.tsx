import type { Metadata } from "next";
import { CareFlow } from "@/components/marketing/CareFlow";

export const metadata: Metadata = { title: "Appointments" };

export default function AppointmentsPage() {
  return <CareFlow entry="my-appointments.html" title="Appointments" account />;
}
