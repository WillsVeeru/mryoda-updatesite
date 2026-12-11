"use client";

import { useCart } from "./CartProvider";
import { Close, Plus } from "./ui";

/* ============================================================
   The small round cart toggle that sits at the end of a search result row:
   a plus that adds the test, then a pale red cross that takes it out again.
   Adds are quiet (the cart drawer stays shut) so a visitor can keep picking
   from the same list; the provider shows the "added to cart" confirmation.
   ============================================================ */

export function AddToCartButton({
  slug,
  name,
  className = "",
  size = 36,
  cartId: providedCartId,
}: {
  slug: string;
  name: string;
  className?: string;
  size?: 32 | 36;
  cartId?: string;
}) {
  const { add, remove, items } = useCart();
  const cartId = providedCartId ?? `shop:${slug}`;
  const added = items.some((l) => l.id === cartId);
  const box = size === 32 ? "h-8 w-8" : "h-9 w-9";
  return (
    <button
      type="button"
      onClick={() => (added ? remove(cartId) : add(cartId, 1, { quiet: true }))}
      aria-label={added ? `Remove ${name} from cart` : `Add ${name} to cart`}
      title={added ? "Remove from cart" : "Add to cart"}
      className={`relative z-[1] grid ${box} shrink-0 place-items-center rounded-full border transition-colors active:translate-y-px ${
        added
          ? "border-[#f0cdc8] bg-[#fcecea] text-[#b8453b] hover:border-[#e7bab3] hover:bg-[#f9dedb]"
          : "border-hair-strong bg-white text-ink hover:border-brand hover:bg-brand hover:text-white"
      } ${className}`}
    >
      {added ? <Close className="h-3.5 w-3.5" /> : <Plus className={size === 32 ? "h-3.5 w-3.5" : "h-4 w-4"} />}
    </button>
  );
}
