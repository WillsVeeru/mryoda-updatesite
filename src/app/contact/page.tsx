import type { Metadata } from "next";
import { CustomerQueriesPage } from "@/components/marketing/CustomerQueriesPage";
import { ContactGate } from "@/components/marketing/usa/gates";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Have a question about your account, testing process, or reports? Connect with our team and we'll assist you.",
};

/* USA renders its Contact Us page; India keeps its customer queries form here */
export default function ContactRoute() {
  return (
    <main>
      <ContactGate>
        <CustomerQueriesPage />
      </ContactGate>
    </main>
  );
}
