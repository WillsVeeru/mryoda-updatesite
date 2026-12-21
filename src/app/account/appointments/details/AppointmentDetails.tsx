"use client";

import { useSearchParams } from "next/navigation";
import { CareFlow } from "@/components/marketing/CareFlow";

export function AppointmentDetails() {
  const params = useSearchParams();
  const id = params.get("id") || "";
  const prescription = params.get("prescription") === "1";
  return <CareFlow key={`${id}-${prescription}`} entry={`appointment-details.html?id=${encodeURIComponent(id)}${prescription ? "&prescription=1" : ""}`} title="Appointment details" account />;
}
