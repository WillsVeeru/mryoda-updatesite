"use client";

import { useEffect, useRef, useState } from "react";
import type { MembershipPlanDef } from "@/lib/membership";
import styles from "./MedMatchPanelHero.module.css";

export function MedMatchBookingFloat({ plan, onBuy }: {
  plan: Pick<MembershipPlanDef, "name" | "priceLabel" | "cadence">;
  onBuy: () => void;
}) {
  const [visible, setVisible] = useState(false);
  const floatRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const float = floatRef.current;
    if (!float) return;
    const measure = () => {
      document.body.style.setProperty("--medmatch-float-height", `${Math.ceil(float.getBoundingClientRect().height)}px`);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(float);
    measure();
    return () => {
      observer.disconnect();
      document.body.style.removeProperty("--medmatch-float-height");
    };
  }, []);

  useEffect(() => {
    const hero = document.getElementById("med-hero");
    if (!hero) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      setVisible(hero.getBoundingClientRect().bottom <= 0);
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
  }, []);

  return (
    <div ref={floatRef} className={styles.bookingFloat} data-medmatch-booking-float data-visible={visible} aria-hidden={!visible} inert={!visible}>
      <div id="medmatch-floating-summary" className={styles.floatSummary}>
        <span className={styles.floatName}>{plan.name} + membership</span>
        <span className={styles.floatPrice}>{plan.priceLabel} <span>/ {plan.cadence}</span></span>
      </div>
      <button type="button" onClick={onBuy} aria-describedby="medmatch-floating-summary" className="btn-primary h-13 shrink-0 px-6">
        Buy now
      </button>
    </div>
  );
}
