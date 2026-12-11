"use client";

import { useRegion } from "@/context/region.context";

/* A price that follows the visitor's region, for the server-rendered Yodaara pages (get started, FRAT):
   the USA keeps its dollar figure, India shows the India brief's price (2026-10-12). */
export default function RegionPrice({ usd, inr }: { usd: string; inr: string }) {
  const { country } = useRegion();
  return <>{country === "USA" ? usd : inr}</>;
}
