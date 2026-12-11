"use client";

import { useEffect, useRef, useState } from "react";
import { useFabDodge } from "@/hooks/useFabDodge";
import BookLink from "./BookLink";
import MaterialIcon from "./MaterialIcon";

/* the booking pill rises once the hero has scrolled away. heroSelector names the hero to watch: the reference home
   (16 Oct) passes its pin wrapper, which stays on screen for as long as its pin holds. It steps aside like the
   floating stack, so it never sits on a card's own button. */
export default function IndiaBookingFloat({ heroSelector = "[data-yd-hero-in]" }: { heroSelector?: string }) {
  const [past, setPast] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const dodge = useFabDodge(ref, past);
  const visible = past && !dodge;
  useEffect(() => {
    const hero = document.querySelector(heroSelector);
    if (!hero) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      setPast(hero.getBoundingClientRect().bottom <= 0);
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    const observer = new ResizeObserver(schedule);
    observer.observe(hero);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    schedule();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.cancelAnimationFrame(frame);
    };
  }, [heroSelector]);

  return (
    <div ref={ref} className="yd-home-booking-float" data-visible={visible} aria-hidden={!visible} inert={!visible}>
      <BookLink item="panel" className="ybtn ybtn-primary">
        Book Autism Decoder Panel
        <MaterialIcon name="arrow_forward" className="h-4 w-4" />
      </BookLink>
    </div>
  );
}
