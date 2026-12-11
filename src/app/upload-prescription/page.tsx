import type { Metadata } from "next";
import { UploadPrescriptionPage } from "@/components/marketing/UploadPrescriptionPage";

export const metadata: Metadata = {
  title: "Upload Prescription",
  description:
    "Some tests need a doctor's note. Upload a photo or PDF (JPG, PNG, or PDF, up to 10MB) and our team verifies it, usually within an hour.",
};

export default function Page() {
  return (
    <main data-canvas="white">
      <UploadPrescriptionPage />
    </main>
  );
}
