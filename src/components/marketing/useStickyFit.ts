"use client";

import { useEffect, useRef, useState } from "react";

/* a sticky sidebar that may be taller than the window (order summaries with the membership box):
   it sticks at `base` px from the top while it fits, otherwise at a negative top so it pins by its
   bottom edge, keeping the checkout button reachable. Returns the ref and the `top` to apply. */
export function useStickyFit<T extends HTMLElement>(base = 96, gap = 16) {
  const ref = useRef<T>(null);
  const [top, setTop] = useState(base);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => setTop(Math.min(base, window.innerHeight - el.offsetHeight - gap));
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    window.addEventListener("resize", fit);
    fit();
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", fit);
    };
  }, [base, gap]);
  return { ref, top };
}
