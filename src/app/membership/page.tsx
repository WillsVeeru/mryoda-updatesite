import type { Metadata } from "next";
import { MembershipPage } from "@/components/marketing/usa/MembershipPage";

/* The static export prerenders one head for both regions, so the metadata stays on what both plan
   sheets share (the title, which is the same in each; MyHealth access; family test discounts; the
   12-month term) and carries no region's prices. */
export const metadata: Metadata = {
  title: "Memberships & panels",
  description:
    "Mr Yoda memberships and panels: MyHealth access, family test discounts and included testing. One payment covers 12 months.",
};

export default function MembershipRoute() {
  return (
    <main data-canvas="white">
      {/* One region-aware page for both regions (2026-09-15, "same usa home design for india page
          also but plans will change"): the plans, prices, currency and catalog come from the
          visitor's region. India's Mr Yoda Club page (MembershipSalesPage) stays in the code,
          unrouted, like the former home. */}
      <MembershipPage />
    </main>
  );
}
