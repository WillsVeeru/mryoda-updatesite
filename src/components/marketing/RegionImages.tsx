"use client";

import { useEffect } from "react";
import { useRegion } from "@/context/region.context";

/* ============================================================
   US photos (user, 11 Nov 2026: "US faces audit" + "there is no using of mascot for USA site").
   These pictures are India's: Indian people, and the Mr Yoda mascot scenes (some with the Charminar).
   The USA shows the same scenes with American people and no mascot (Nano Banana Pro edits; originals in
   05_Assets/US site photos - no mascot - 2026-11-11), served from /us/<same path>. They are used in a dozen
   components and data files (menu, login, sign-up, blog, DNA pages), so instead of threading the region
   through each one, this swaps exactly these files for US visitors: img src/srcset and inline background
   images, on mount and on every DOM change, before the browser paints. India is untouched.
   ============================================================ */
export const US_PHOTOS: readonly string[] = [
  "/character/mryoda-active-wellness.jpg",
  "/character/mryoda-cbc-guide.jpg",
  "/character/mryoda-dna-lab.jpg",
  "/character/mryoda-family-guidance.jpg",
  "/character/mryoda-home-collection.jpg",
  "/character/mryoda-login-active-portrait.jpg",
  "/character/mryoda-login-collection-portrait.jpg",
  "/character/mryoda-login-family-portrait.jpg",
  "/character/mryoda-medmatch.jpg",
  "/character/mryoda-prevention.jpg",
  "/character/mryoda-report-guidance.jpg",
  "/character/mryoda-vitamin-d.jpg",
  "/imagesbazaar/dna-complete-sm1120577.jpg",
  "/imagesbazaar/dna-cancer-genetics-sm1123680.jpg",
  "/imagesbazaar/dna-dermacare-sm914915.jpg",
  "/imagesbazaar/dna-tricocare-sm910097.jpg",
  "/imagesbazaar/dna-nutrigenomics-sm678645.jpg",
  "/imagesbazaar/dna-cardiovascular-sm1020557.jpg",
];
const toUs = (path: string) => `/us${path}`;
const swap = (value: string) => {
  let out = value;
  for (const p of US_PHOTOS) if (out.includes(p) && !out.includes(toUs(p))) out = out.split(p).join(toUs(p));
  return out;
};

function apply(root: ParentNode) {
  root.querySelectorAll<HTMLImageElement | HTMLSourceElement>("img, source").forEach((el) => {
    for (const attr of ["src", "srcset"] as const) {
      const v = el.getAttribute(attr);
      if (v && US_PHOTOS.some((p) => v.includes(p))) {
        const next = swap(v);
        if (next !== v) el.setAttribute(attr, next);
        /* the old alt text can name the mascot or Hyderabad; the US picture has neither */
        if (el instanceof HTMLImageElement && /Mr Yoda|Hyderabad|mascot/i.test(el.alt)) el.alt = "";
      }
    }
  });
  root.querySelectorAll<HTMLElement>("[style*='background']").forEach((el) => {
    const v = el.style.backgroundImage;
    if (v && US_PHOTOS.some((p) => v.includes(p))) el.style.backgroundImage = swap(v);
  });
}

export function RegionImages() {
  const { country } = useRegion();
  useEffect(() => {
    if (country !== "USA") return;
    apply(document);
    const observer = new MutationObserver((records) => {
      for (const r of records) {
        if (r.type === "attributes" && r.target instanceof Element) apply(r.target.parentNode ?? document);
        else r.addedNodes.forEach((n) => { if (n instanceof Element) { apply(n); if (n.matches("img, source")) apply(n.parentNode ?? document); } });
      }
    });
    observer.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["src", "srcset", "style"] });
    return () => observer.disconnect();
  }, [country]);
  return null;
}
