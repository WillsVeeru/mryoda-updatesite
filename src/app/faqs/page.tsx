import type { Metadata } from "next";
import { FaqPage } from "@/components/marketing/FaqPage";

export const metadata: Metadata = {
  title: "Frequently Asked Questions (FAQs)",
  description:
    "Read frequently asked questions (FAQs) about lab tests, including testing options, preparation, results, costs, and what to expect before and after your test.",
};

export default function Page() {
  return (
    <main data-canvas="white">
      <FaqPage />
    </main>
  );
}
