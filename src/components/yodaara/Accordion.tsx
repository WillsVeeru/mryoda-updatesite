"use client";

import { useState, type ReactNode } from "react";

export type AccordionItem = {
  title: ReactNode;
  meta?: ReactNode;
  content: ReactNode;
};

export default function Accordion({
  items,
  defaultOpen = -1,
  variant = "card",
  className = "",
}: {
  items: AccordionItem[];
  defaultOpen?: number;
  variant?: "card" | "editorial";
  className?: string;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const editorial = variant === "editorial";

  return (
    <div
      className={
        editorial
          ? `border-y border-cream/20 ${className}`
          : `divide-y divide-line overflow-hidden rounded-3xl border border-line bg-paper ${className}`
      }
    >
      {items.map((item, i) => {
        const isOpen = open === i;
        return (
          <div
            key={i}
            className={`group ${editorial ? "gs-faq-row border-b border-cream/20 last:border-b-0" : ""}`}
          >
            <button
              type="button"
              onClick={() => setOpen(isOpen ? -1 : i)}
              aria-expanded={isOpen}
              aria-controls={`accordion-panel-${i}`}
              className={
                editorial
                  ? "flex w-full items-center gap-3 py-6 text-left transition-colors hover:text-orange sm:gap-8 sm:py-9"
                  : "flex w-full items-center gap-5 px-6 py-6 text-left transition-colors hover:bg-apricot/60 sm:px-8"
              }
            >
              {editorial && (
                <span className="w-7 shrink-0 t-eyebrow sm:w-9">
                  {String(i + 1).padStart(2, "0")}
                </span>
              )}
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span
                    className={`font-display ${
                      editorial
                        ? "text-[clamp(1.2rem,5.6vw,2.45rem)] font-medium leading-tight text-cream"
                        : "t-title"
                    }`}
                  >
                    {item.title}
                  </span>
                  {item.meta}
                </div>
              </div>
              <span
                className={`relative grid shrink-0 place-items-center rounded-full border transition-all duration-500 ${
                  editorial ? "h-10 w-10 sm:h-11 sm:w-11" : "h-9 w-9"
                } ${
                  isOpen
                    ? "rotate-180 border-orange bg-orange text-cream"
                    : editorial
                      ? "border-cream/25 text-cream group-hover:border-orange group-hover:text-orange"
                      : "border-ink/20 text-ink group-hover:border-orange group-hover:text-orange"
                }`}
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path
                    d="M3 5l4 4 4-4"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </button>
            <div
              id={`accordion-panel-${i}`}
              className={`acc-panel ${isOpen ? "open" : ""}`}
            >
              <div>
                <div
                  className={
                    editorial
                      ? "max-w-2xl pb-7 pl-10 pr-0 text-base leading-relaxed text-cream/72 sm:pb-9 sm:pl-[68px] sm:pr-4 sm:text-[1.05rem]"
                      : "px-6 pb-7 pt-0 leading-relaxed text-ink-soft sm:px-8"
                  }
                >
                  {item.content}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
