"use client";

import { useRegion } from "@/context/region.context";
import { doctorListingHref } from "@/lib/care-links";
import { Wrap } from "./Shared";

export function TestConsultLink() {
  const { country } = useRegion();
  if (country !== "India") return null;
  return <Wrap><div className="flex flex-wrap items-center justify-between gap-4 border-b border-hair-strong py-5">
    <p className="text-sm text-ink-2">Questions about this test or your results? Discuss them with a doctor.</p>
    <a href={doctorListingHref()} className="btn-secondary px-6 py-3 text-sm">Discuss this test with a doctor</a>
  </div></Wrap>;
}
