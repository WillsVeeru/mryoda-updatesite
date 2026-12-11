import type { Metadata } from "next";
import { CustomerQueriesPage } from "@/components/marketing/CustomerQueriesPage";

export const metadata: Metadata = {
  title: "Customer queries",
  description: "Ask us about a booking, a report, home collection, membership or a payment. Tell us what you need and a person gets back to you.",
};

export default function Page() {
  return (
    <main data-canvas="white">
      <CustomerQueriesPage />
    </main>
  );
}
