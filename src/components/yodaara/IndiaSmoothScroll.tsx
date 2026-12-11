"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/* Smooth, weighted scrolling for the India Yodaara pages (user, 15 Oct: "breathing space layout, animations
   using gsap" after roveia.com, which runs Lenis with GSAP ScrollTrigger). Lenis drives the native scroll on
   GSAP's ticker, so every ScrollTrigger reveal stays in step. Overlays already pause it through window.lenis
   (CallbackDialog, VideoDialog, TestDrawer) and mark their own scroll areas with data-lenis-prevent.
   Reduced motion keeps the browser's own scrolling. */
export default function IndiaSmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    (window as unknown as { lenis?: Lenis }).lenis = lenis;

    return () => {
      gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.destroy();
      delete (window as unknown as { lenis?: Lenis }).lenis;
    };
  }, []);

  return null;
}
