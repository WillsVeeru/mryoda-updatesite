import type { Metadata } from "next";
import { CentresPage } from "@/components/marketing/CentresPage";
import { UsaHiddenGate } from "@/components/marketing/usa/gates";

export const metadata: Metadata = {
  title: "Diagnostics Centres",
  description:
    "Find your nearest Mr Yoda diagnostics centre on the map. Search by centre, area or PIN code, then call or get directions in one tap.",
};

export default function Page() {
  return (
    <main data-canvas="white">
      <UsaHiddenGate>
        <CentresPage />
      </UsaHiddenGate>
    </main>
  );
}
