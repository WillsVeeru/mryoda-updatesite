import type { Metadata } from "next";
import FamilyBoard from "@/components/account/FamilyBoard";

export const metadata: Metadata = {
  title: "Family",
  description: "Your family health circle, activity and shared goals.",
};

export default function AccountFamilyPage() {
  return <FamilyBoard />;
}
