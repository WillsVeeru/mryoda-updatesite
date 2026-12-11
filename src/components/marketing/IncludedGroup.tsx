"use client";

import { useState, type ReactNode } from "react";
import { Check, Chevron } from "./ui";

/* one "what's included" card for the drawers: icon, title and count in the head; with a list the head
   is an accordion button (some lists run to 43 tests or 73 genes) and the body opens with the FAQ's
   grid-rows ease. Measurements list as the Explore Tests drawer's ruled check rows; short labels
   (genes, conditions) as chips. Shared by the package drawer (TestPackages) and the plan drawer. */
export function IncludedGroup({
  title,
  count,
  unit,
  icon,
  items,
  variant = "rows",
  defaultOpen = false,
}: {
  title: string;
  count: number;
  unit: string;
  icon: ReactNode;
  items?: readonly string[];
  variant?: "rows" | "chips";
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const hasList = Boolean(items && items.length);
  const head = (
    <>
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-[14px] bg-[#f4f8f3] text-brand ring-1 ring-[#e3ece0]">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block t-label text-[16px]">{title}</span>
        <span className="mt-0.5 block t-caption font-normal tabular-nums">
          {count} {unit}
        </span>
      </span>
      {hasList && <Chevron className={`h-5 w-5 shrink-0 transition-transform duration-[250ms] ${open ? "rotate-180 text-ink" : "text-muted-2"}`} />}
    </>
  );
  return (
    <section className="rounded-[20px] border border-hair bg-white">
      {hasList ? (
        <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex w-full items-center gap-4 px-5 py-4 text-left">
          {head}
        </button>
      ) : (
        <div className="flex items-center gap-4 px-5 py-4">{head}</div>
      )}
      {hasList && (
        <div className={`grid transition-[grid-template-rows] duration-[320ms] ease-[cubic-bezier(.22,.7,.3,1)] ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
          <div className="overflow-hidden" aria-hidden={!open}>
            {variant === "rows" ? (
              <ul className="border-t border-hair px-5 pb-2">
                {items!.map((it) => (
                  <li key={it} className="flex items-start gap-3 border-b border-black/[.06] py-3 t-secondary last:border-b-0">
                    <span aria-hidden className="mt-[2px] grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full bg-brand/12 text-accentink">
                      <Check className="h-3 w-3" />
                    </span>
                    {it}
                  </li>
                ))}
              </ul>
            ) : (
              <ul className="flex flex-wrap gap-2.5 border-t border-hair px-5 pb-5 pt-4">
                {items!.map((it) => (
                  <li key={it} className="rounded-[6px] bg-[#e9f0ea] px-3.5 py-2 text-[13px] font-semibold uppercase tracking-[.1em] text-ink-2">
                    {it}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

/* the small glyphs the drawers put in a group head */
export const MeasureGlyph = ({ className = "h-5 w-5" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M12 3.5S5.5 11 5.5 15a6.5 6.5 0 0 0 13 0c0-4-6.5-11.5-6.5-11.5Z" />
    <path d="M9.4 15.2a2.6 2.6 0 0 0 2.6 2.6" />
  </svg>
);
export const ConditionGlyph = ({ className = "h-5 w-5" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M12 3 4 6v6c0 4 3 7 8 9 5-2 8-5 8-9V6l-8-3Zm0 5v5m0 3v.5" />
  </svg>
);
