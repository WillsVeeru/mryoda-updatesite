"use client";

import { useSearchParams } from "next/navigation";
import { CareFlow } from "@/components/marketing/CareFlow";

export function AppointmentDetails() {
  const id = useSearchParams().get("id") || "";
  return <CareFlow key={id} entry={`appointment-details.html?id=${encodeURIComponent(id)}`} title="Appointment details" account />;
}
