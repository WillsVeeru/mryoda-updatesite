"use client";

import { useEffect, useId, useState, type ReactNode } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import MaterialIcon from "./MaterialIcon";

/** Keep the original copy in the document; reveal detail only when requested. */
export default function IndiaDisclosure({ title, children, number, meta, defaultOpen = false, className = "" }: {
  title: string; children: ReactNode; number?: string; meta?: ReactNode; defaultOpen?: boolean; className?: string;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  useEffect(() => {
    const timer = window.setTimeout(() => ScrollTrigger.refresh(), 400);
    return () => window.clearTimeout(timer);
  }, [open]);
  return (
    <div className={`yd-disclosure ${className}`} data-open={open}>
      <h3>
        <button id={`${id}-trigger`} type="button" className="yd-disclosure-trigger" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
          {number && <span className="yd-number">{number}</span>}
          <span className="yd-disclosure-title">{title}</span>
          {meta && <span className="yd-disclosure-meta">{meta}</span>}
          <MaterialIcon name="expand_more" className="yd-disclosure-chevron h-5 w-5" />
        </button>
      </h3>
      <div id={id} role="region" aria-labelledby={`${id}-trigger`} aria-hidden={!open} inert={!open} className="yd-disclosure-body">
        <div><div className="yd-disclosure-content">{children}</div></div>
      </div>
    </div>
  );
}
