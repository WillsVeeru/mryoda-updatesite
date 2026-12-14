import type { Metadata } from "next";
import { Suspense } from "react";
import { AppointmentDetails } from "./AppointmentDetails";

export const metadata: Metadata = { title: "Appointment details" };

export default function AppointmentDetailsPage() {
  return <Suspense fallback={<p>Loading appointment details…</p>}><AppointmentDetails /></Suspense>;
}
