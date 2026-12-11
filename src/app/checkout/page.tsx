import type { Metadata } from "next";
import { Checkout } from "@/components/marketing/checkout/Checkout";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Assign tests to family members, choose home or lab collection, select a time slot, and pay securely.",
};

export default function CheckoutRoute() {
  return (
    <main data-canvas="paper">
      <Checkout />
    </main>
  );
}
