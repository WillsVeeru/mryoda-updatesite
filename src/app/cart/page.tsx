import type { Metadata } from "next";
import { CartPage } from "@/components/marketing/CartPage";

export const metadata: Metadata = {
  title: "Your cart",
  description: "Review your tests, add more, and check out. Region-aware pricing with home or lab collection.",
};

export default function Cart() {
  return (
    <main data-canvas="soft">
      <CartPage />
    </main>
  );
}
