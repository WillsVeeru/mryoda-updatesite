import type { Metadata } from "next";
import { AtHomeOptions } from "@/components/marketing/ComparePages";

export const metadata: Metadata = {
  title: "At-home blood testing: your options compared",
  description:
    "Mail-in finger-prick kits, phlebotomists who come to your door, and lab-visit networks compared on sample quality, panel breadth, speed, and price transparency.",
  keywords: ["at home blood test comparison", "best at home blood test", "everlywell vs labcorp"],
};

export default function AtHomeOptionsPage() {
  return (
    <main>
      <AtHomeOptions />
    </main>
  );
}
