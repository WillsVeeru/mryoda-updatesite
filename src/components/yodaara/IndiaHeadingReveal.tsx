"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, SplitText);

/* Section headings on the India panel / FRAT / get-started pages rise line by line from behind a mask, the
   same motion as the India home (HomeExperience does its own). After roveia.com (user, 15 Oct). The hero
   (first section) keeps its own entrance, headings already split into [data-w] words keep theirs, and text,
   sizes and wrapping are untouched: SplitText only wraps the lines and re-splits on resize. */
export default function IndiaHeadingReveal() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let ctx: gsap.Context | undefined;
    let cancelled = false;

    document.fonts.ready.then(() => {
      if (cancelled) return;
      ctx = gsap.context(() => {
        const main = document.querySelector("main.yodaara-root");
        const sections = main ? Array.from(main.querySelectorAll("section")).filter((s) => !s.parentElement?.closest("section")) : [];
        sections.slice(1).forEach((section) => {
          section.querySelectorAll<HTMLElement>("h2").forEach((h2) => {
            if (h2.querySelector("[data-w]")) return;
            SplitText.create(h2, {
              type: "lines",
              mask: "lines",
              autoSplit: true,
              onSplit: (self) =>
                gsap.from(self.lines, {
                  yPercent: 105,
                  duration: 1.05,
                  ease: "power4.out",
                  stagger: 0.09,
                  scrollTrigger: { trigger: h2, start: "top 90%", once: true },
                }),
            });
          });
        });
      });
    });

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, []);

  return null;
}
