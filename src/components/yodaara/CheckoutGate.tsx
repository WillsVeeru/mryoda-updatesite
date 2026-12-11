"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useRegion } from "@/context/region.context";
import { useCart } from "@/components/marketing/CartProvider";
import { useAddAndGo } from "./BookLink";
import { openCallback } from "./CallbackRequest";

/* India books through the main cart now (user, 2026-10-14), so an old /yodaara/checkout link forwards:
   the panel or FRAT into the cart and on to /cart, the screening call or a custom panel to Request a
   callback (on the Yodaara page it came from). The USA keeps this checkout. It waits for the cart to
   load, which is also when a saved region has been applied, so a USA visitor is never forwarded. */
export default function CheckoutGate({ children }: { children: ReactNode }) {
  const { country } = useRegion();
  const { hydrated } = useCart();
  const params = useSearchParams();
  const router = useRouter();
  const addAndGo = useAddAndGo();
  const done = useRef(false);
  const india = country === "India";
  const item = params.get("item");
  const custom = params.has("categories") || params.has("tests");

  /* the USA forwards too since 11 Nov 2026, except the screening call, which still books here */
  const forward = india || item !== "screening";
  useEffect(() => {
    if (!forward || !hydrated || done.current) return;
    done.current = true;
    if ((item === "panel" || item === "frat") && !custom) {
      addAndGo(item, true);
    } else if (india) {
      router.replace(item === "panel" ? "/yodaara/panel/" : "/yodaara/");
      openCallback();
    } else {
      router.replace("/yodaara/panel/");
    }
  }, [forward, india, hydrated, item, custom, addAndGo, router]);

  if (forward) return <div className="h-[28rem]" aria-busy="true" />;
  return <>{children}</>;
}
