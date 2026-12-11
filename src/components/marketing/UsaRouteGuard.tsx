"use client";
import { useEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { useRegion } from "@/context/region.context";
import { CATALOG } from "@/lib/catalog";
const oldTestPaths = new Set(CATALOG.filter(item => item.source === "shop").map(item => item.href.split(/[?#]/)[0].replace(/\/$/, "")));
export function UsaRouteGuard({ children }: { children: ReactNode }) {
  const { country } = useRegion();
  const pathname = usePathname().replace(/\/$/, "");
  /* /pricing (the single-test price list) and /upload-prescription (doctor's notes for single tests) go too:
     the USA sells the membership and the panel cards only (user, 6 Nov 2026) */
  const redirect = country === "USA" && (pathname === "/shop-tests" || pathname === "/pricing" || pathname === "/upload-prescription" || pathname.startsWith("/tests/") || oldTestPaths.has(pathname));
  useEffect(() => { if (redirect) window.location.replace("/membership#plans"); }, [redirect]);
  if (redirect) return <div role="status" className="py-24 text-center"><p>Every biomarker is included in the membership.</p><a href="/membership#plans" className="btn-primary mt-5 px-6 py-3">See membership</a></div>;
  return children;
}
