"use client";

import { useEffect, useState, type RefObject } from "react";

/* floating controls step aside (India Yodaara pages, user 16 Oct audit: "no overlapping elements, buttons
   comfortably accessible"): the bottom-right stack (Fabs) and the home's booking pill. From 1024 one fades out
   whenever any of its buttons would sit over a link or button of the page. On phones, where full-width buttons
   and FAQ rows would keep it hidden for good, it tucks away while the reader scrolls down and comes back on the
   way up instead, like a phone browser's own toolbar. Read once per frame on scroll; the first read waits a frame. */
export function useFabDodge(ref: RefObject<HTMLDivElement | null>, on: boolean) {
  const [hide, setHide] = useState(false);
  useEffect(() => {
    if (!on) return;
    const phone = window.matchMedia("(max-width: 1023px)");
    const targets = "main a[href], main button, main [role='button'], main input, main select, main textarea, footer a[href], footer button";
    const shown = (el: Element) => {
      const cs = getComputedStyle(el);
      return cs.visibility !== "hidden" && Number(cs.opacity) > 0.05;
    };
    let lastY = window.scrollY;
    let down = false;
    let raf = 0;
    const run = () => {
      raf = 0;
      const stack = ref.current;
      if (!stack) return;
      const y = window.scrollY;
      if (Math.abs(y - lastY) > 6) {
        down = y > lastY;
        lastY = y;
      }
      const pad = 8;
      const boxes = [...stack.children].filter(shown).map((c) => c.getBoundingClientRect()).filter((r) => r.width);
      let hit = false;
      if (boxes.length && !phone.matches)
        for (const el of document.querySelectorAll(targets)) {
          if (stack.contains(el)) continue;
          const r = el.getBoundingClientRect();
          if (!r.width || r.bottom < 0 || r.top > window.innerHeight) continue;
          if (boxes.some((b) => r.left < b.right + pad && r.right > b.left - pad && r.top < b.bottom + pad && r.bottom > b.top - pad) && shown(el)) {
            hit = true;
            break;
          }
        }
      setHide(hit || (phone.matches && down && y > 80));
    };
    const queue = () => {
      if (!raf) raf = window.requestAnimationFrame(run);
    };
    queue();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, [ref, on]);
  return on && hide;
}
