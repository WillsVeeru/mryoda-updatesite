import type { Metadata } from "next";
import { LoungeHome } from "@/components/marketing/Lounge";
import { UsaHiddenGate } from "@/components/marketing/usa/gates";

export const metadata: Metadata = {
  title: "Yoda Longevity",
  description:
    "The Horizon Assessment at Yoda Longevity, Madhapur, Hyderabad. Nine areas in one visit of about 150 minutes, then one physician reads it all together. Book your session with Mr Yoda.",
};

export default function LoungePage() {
  return (
    <main>
      <UsaHiddenGate>
        <LoungeHome />
      </UsaHiddenGate>
    </main>
  );
}
