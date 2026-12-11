import type { Metadata } from "next";
import { LongevityCheckout } from "@/components/longevity/Checkout";
import { UsaHiddenGate } from "@/components/marketing/usa/gates";

export const metadata: Metadata = {
  title: "Checkout · Yoda Longevity",
  description: "Sign in, choose who is coming and when, and book your Yoda Longevity visit.",
  robots: { index: false },
};

export default function LongevityCheckoutRoute() {
  return (
    <main>
      <UsaHiddenGate>
        <LongevityCheckout />
      </UsaHiddenGate>
    </main>
  );
}
