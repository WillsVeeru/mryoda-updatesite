import type { Metadata } from "next";
import { CareFlow } from "@/components/marketing/CareFlow";
import { accountOrderStyles } from "@/lib/account-order-styles";

export const metadata: Metadata = { title: "Medicine orders" };

export default function MedicineOrdersPage() {
  return <CareFlow entry="epaharmacy.html#orders" title="Medicine orders" account accountOrderStyles={accountOrderStyles()} />;
}
