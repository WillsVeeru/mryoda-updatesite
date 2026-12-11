import type { Metadata } from "next";
import { BookPage } from "@/components/longevity/BookPage";
import { UsaHiddenGate } from "@/components/marketing/usa/gates";

export const metadata: Metadata = {
  title: "Book your visit · Yoda Longevity",
  description: "Book the Horizon Assessment, wellness sessions, clinical treatments and membership cards at Yoda Longevity, Madhapur, Hyderabad. A place where time and ageing slow down.",
};

export default function LongevityBookRoute() {
  return (
    <main>
      <UsaHiddenGate>
        <BookPage />
      </UsaHiddenGate>
    </main>
  );
}
