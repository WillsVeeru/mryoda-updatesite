import type { Metadata } from "next";
import { TrackOrder } from "@/components/marketing/TrackOrder";

export const metadata: Metadata = {
  title: "Track your order",
  description: "Follow your test from booking to report: order placed, confirmed, sample collected, at the lab and report ready.",
};

export default function TrackOrderRoute() {
  return (
    <main>
      <TrackOrder />
    </main>
  );
}
