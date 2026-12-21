import type { Metadata } from "next";
import { PrescriptionsBoard } from "@/components/account/PrescriptionsBoard";

export const metadata: Metadata = { title: "Prescriptions" };

export default function PrescriptionsPage() {
  return <PrescriptionsBoard />;
}
