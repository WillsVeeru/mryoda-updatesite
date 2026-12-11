import type { Metadata } from "next";
import PricingPage from "@/components/marketing/PricingPage";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Every test, every panel, every price. Self-pay, no insurance required. Clear pricing, no surprises.",
};

export default function Pricing() {
  return (
    <main data-canvas="white">
      <PricingPage />
    </main>
  );
}
