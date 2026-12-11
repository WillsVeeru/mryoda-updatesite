import type { Metadata } from "next";
import { AccountBookings } from "@/components/longevity/AccountBookings";

export const metadata: Metadata = {
  title: "Yoda Longevity",
  description: "Your Yoda Longevity visits, how to get ready, and your results.",
};

export default function AccountLongevityPage() {
  return <AccountBookings />;
}
