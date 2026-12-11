import type { Metadata } from "next";
import { MembershipCheckout } from "@/components/marketing/MembershipCheckout";

/* one head for both regions (static export), so no region's branding or prices here */
export const metadata: Metadata = {
  title: "Membership checkout",
  description: "Review your Mr Yoda membership or panel order before you join. One payment covers 12 months.",
  robots: { index: false, follow: false },
};

export default function MembershipCheckoutRoute() {
  return (
    <main data-canvas="dark">
      <MembershipCheckout />
    </main>
  );
}
