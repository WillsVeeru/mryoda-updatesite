import type { Metadata } from "next";
import { DnaDecoder } from "@/components/marketing/DnaDecoder";
import { DnaDecoderGate } from "@/components/marketing/usa/gates";

export const metadata: Metadata = {
  title: "DNA Decoder",
  description:
    "Discover your genetic blueprint. One DNA sample reveals your hereditary disease risk, medication response and carrier status. Physician-reviewed, plain-language reports.",
};

export default function DnaDecoderPage() {
  return (
    <main>
      <DnaDecoderGate>
        <DnaDecoder />
      </DnaDecoderGate>
    </main>
  );
}
