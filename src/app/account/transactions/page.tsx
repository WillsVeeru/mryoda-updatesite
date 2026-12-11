import type { Metadata } from "next";
import TransactionsBoard from "@/components/account/TransactionsBoard";

export const metadata: Metadata = {
  title: "Payments & transactions",
  description: "A record of every payment made on your account.",
};

export default function AccountTransactionsPage() {
  return <TransactionsBoard />;
}
