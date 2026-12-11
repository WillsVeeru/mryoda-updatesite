"use client";

import { usePathname } from "next/navigation";
import { useRegion } from "@/context/region.context";

export function OrderSections({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { country } = useRegion();
  const medicines = pathname.includes("/medicines");
  return (
    <>
      {country !== "USA" && !pathname.replace(/\/$/, "").endsWith("/track") && (
        <nav className="ord-fgroup" aria-label="Order type" style={{ marginBottom: 20, width: "fit-content" }}>
          <a className={`ord-fbtn${!medicines ? " is-on" : ""}`} href="/account/orders/" aria-current={!medicines ? "page" : undefined}>Tests</a>
          <a className={`ord-fbtn${medicines ? " is-on" : ""}`} href="/account/orders/medicines/" aria-current={medicines ? "page" : undefined}>Medicines</a>
        </nav>
      )}
      {children}
    </>
  );
}
