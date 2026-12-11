import type { Metadata } from "next";
import { AboutPage } from "@/components/marketing/AboutPage";
import { AboutGate } from "@/components/marketing/usa/gates";

export const metadata: Metadata = {
  title: "About Mr Yoda",
  description:
    "Mr Yoda provides NABL-accredited processing, doctor-reviewed results, home collection, and partner lab access across India.",
};

export default function About() {
  return (
    <main>
      <AboutGate>
        <AboutPage />
      </AboutGate>
    </main>
  );
}
