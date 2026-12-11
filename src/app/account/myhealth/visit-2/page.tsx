import type { Metadata } from "next";
import Visit2Planner from "@/components/account/Visit2Planner";

export const metadata: Metadata = {
  title: "Plan your visit 2",
  description: "Your Premium visit 2: the tests for what visit 1 found outside the range, chosen by you, with the ₹1,000 membership benefit.",
};

export default function Visit2PlannerPage() {
  return <Visit2Planner />;
}
