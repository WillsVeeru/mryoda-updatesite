import type { Metadata } from "next";
import { HowItWorksPage } from "@/components/marketing/HowItWorksPage";

export const metadata: Metadata = {
  title: "How It Works",
  description:
    "Book a lab test with Mr Yoda: pick your test, choose home or partner-lab collection, and receive routine reports in about 6 hours.",
};

export default function Page() {
  return (
    <main>
      <HowItWorksPage />
    </main>
  );
}
