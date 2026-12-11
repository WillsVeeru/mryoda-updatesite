import type { Metadata } from "next";
import ReportsBoard from "@/components/account/ReportsBoard";

export const metadata: Metadata = {
  title: "Reports",
  description: "View and download your health reports, grouped by specialty.",
};

export default function AccountReportsPage() {
  return <ReportsBoard />;
}
