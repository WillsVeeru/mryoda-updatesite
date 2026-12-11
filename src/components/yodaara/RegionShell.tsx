"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { useRegion } from "@/context/region.context";
import IndiaSmoothScroll from "./IndiaSmoothScroll";
import IndiaHeadingReveal from "./IndiaHeadingReveal";

/* the India story pages get Lenis smooth scrolling (15 Oct); checkout and the USA pages keep native scroll */
const SMOOTH_PAGES = ["home", "panel", "frat", "get-started"];

/** Scope the India layout refinements without changing any USA style rules. */
export default function RegionShell({ children }: { children: ReactNode }) {
  const { country } = useRegion();
  const pathname = usePathname();
  const page = pathname.replace(/\/$/, "").split("/")[2] || "home";
  /* the story pages wear India's design in both regions since 11 Nov 2026 (user: "same design as India, USA faces"),
     so their styles (scoped to data-region="India") apply to US visitors too; data-country keeps the real region */
  const story = SMOOTH_PAGES.includes(page);
  return (
    <main
      className="yodaara-root grain -mt-[5rem] max-[600px]:-mt-[4.75rem]"
      data-region={story ? "India" : country}
      data-country={country}
      data-yodaara-page={page}
    >
      {story && <IndiaSmoothScroll key={page} />}
      {/* home splits its headings in HomeExperience; the other story pages share this */}
      {story && page !== "home" && <IndiaHeadingReveal key={`h-${page}`} />}
      {children}
    </main>
  );
}
