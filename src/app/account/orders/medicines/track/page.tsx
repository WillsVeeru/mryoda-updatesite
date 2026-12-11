import type { Metadata } from "next";
import { CareFlow } from "@/components/marketing/CareFlow";
import { accountOrderStyles } from "@/lib/account-order-styles";

export const metadata: Metadata = { title: "Track medicine order" };

export default function TrackMedicineOrderPage() {
  return <CareFlow entry="epaharmacy.html?order-track=1#orders" title="Track medicine order" account accountOrderStyles={accountOrderStyles()} />;
}
