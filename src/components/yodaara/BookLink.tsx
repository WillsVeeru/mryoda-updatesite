"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { MouseEvent, ReactNode } from "react";
import { useRegion } from "@/context/region.context";
import { useCart } from "@/components/marketing/CartProvider";
import { openCallback } from "./CallbackRequest";

/* ---------- Booking buttons (user, 2026-10-14) ----------
   "yodaara checkout flow should bring to main cart checkout flow". In India the Autism Decoder Panel and
   FRAT go into the site's main cart and on to /cart; the cart adds the free screening call that comes with
   either (and the ₹9,999 rule's free year of Initial Membership). The screening call on its own is not free,
   so "Book a screening call" opens Request a callback. The USA books the panel and FRAT through the cart
   too since 11 Nov 2026 (Charan's call: Yodaara's separate details step belongs in the main cart). */
export type YdBookItem = "screening" | "frat" | "panel";
export const YD_CART_ID = { frat: "yodaara:frat", panel: "yodaara:autism-decoder" } as const;

/* put the item in the cart once (a second tap does not make it two) and go to the cart page */
export function useAddAndGo() {
  const { add, items } = useCart();
  const router = useRouter();
  return (item: "frat" | "panel", replace = false, custom?: string[] | null) => {
    const id = YD_CART_ID[item];
    if (custom !== undefined) add(id, 1, { silent: true, custom });
    else if (!items.some((l) => l.id === id)) add(id, 1, { silent: true });
    if (replace) router.replace("/cart/");
    else router.push("/cart/");
  };
}

export default function BookLink({ item, className = "", children }: { item: YdBookItem; className?: string; children: ReactNode }) {
  const { country } = useRegion();
  const addAndGo = useAddAndGo();
  /* the screening call on its own: India opens Request a callback; the USA keeps the Yodaara checkout for it,
     as the callback form is India's (+91) */
  if (item === "screening" && country !== "India") {
    return (
      <Link href="/yodaara/checkout?item=screening" className={className}>
        {children}
      </Link>
    );
  }
  if (item === "screening") {
    return (
      <button type="button" onClick={openCallback} className={className}>
        {children}
      </button>
    );
  }
  /* a real link, so a new tab or a copied address still works: the cart reads ?add= on load */
  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    addAndGo(item);
  };
  return (
    <a href={`/cart/?add=${YD_CART_ID[item]}`} onClick={onClick} className={className}>
      {children}
    </a>
  );
}
