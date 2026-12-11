import type { Metadata } from "next";
import { ShopTests } from "@/components/marketing/Shop";
import { ShopGate } from "@/components/marketing/usa/gates";

export const metadata: Metadata = {
  title: "Explore Tests",
  description:
    "3,600+ tests. One place to find yours. Search by test name, condition, or symptom — transparent pricing, free home collection, and plain-language reports in about 6 hours.",
};

export default function ShopTestsPage() {
  return (
    <main data-canvas="white">
      <ShopGate>
        <ShopTests />
      </ShopGate>
    </main>
  );
}
