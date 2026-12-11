"use client";

import { useEffect } from "react";
import { useRegion } from "@/context/region.context";

/* The site is one static build, so every tab title is written with the root layout's "· Mr Yoda India"
   template. A US visitor (Charan, call of 10 Nov 2026: the US log-in tab read "Mr Yoda India") sees
   "· Mr Yoda" instead: this rewrites the title on load and whenever Next sets a new one. India unchanged. */
/* also Joey's India SEO titles on the Yodaara pages ("Autism Test for Children in India | …") */
const fix = (t: string) => t.replace(/Mr Yoda India/g, "Mr Yoda").replace(/ in India\b/g, "");

export function RegionTitle() {
  const { country } = useRegion();
  useEffect(() => {
    if (country !== "USA") return;
    const apply = () => { const next = fix(document.title); if (next !== document.title) document.title = next; };
    apply();
    const observer = new MutationObserver(apply);
    observer.observe(document.head, { subtree: true, childList: true, characterData: true });
    return () => observer.disconnect();
  }, [country]);
  return null;
}
