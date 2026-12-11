"use client";

import { useEffect, useRef, useState } from "react";
import { useRegion, type Country } from "@/context/region.context";
import { Chevron, Check } from "./ui";

/* Country-code picker used on the auth pages. The site region drives the phone
   prefix (+91 India / +1 USA), but the header switch is hidden on /login and
   /signup, so this lets a person pick their code (and region) right on the form.
   Selecting persists via the region context, keeping currency in sync. */
const OPTIONS: { c: Country; code: string; label: string; flag: string }[] = [
  { c: "India", code: "+91", label: "India", flag: "🇮🇳" },
  { c: "USA", code: "+1", label: "United States", flag: "🇺🇸" },
];

export function CountryCodeSelect() {
  const { country, setCountry } = useRegion();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const cur = OPTIONS.find((o) => o.c === country) ?? OPTIONS[1];

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Country code, currently ${cur.label} ${cur.code}`}
        className="-ml-1 flex items-center gap-1.5 rounded-[9px] py-2 pl-1 pr-0.5 font-15 font-semibold text-ink-2 outline-none transition-colors hover:text-ink"
      >
        <span className="text-[16px] leading-none">{cur.flag}</span>
        <span>{cur.code}</span>
        <Chevron className={`h-3.5 w-3.5 text-muted-2 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div
          role="listbox"
          className="absolute left-0 top-[calc(100%+10px)] z-20 w-[220px] overflow-hidden rounded-[14px] border border-hair-strong bg-white py-1.5 shadow-[0_24px_60px_-24px_rgba(10,23,18,.45)]"
        >
          {OPTIONS.map((o) => (
            <button
              key={o.c}
              type="button"
              role="option"
              aria-selected={o.c === country}
              onClick={() => {
                setCountry(o.c);
                setOpen(false);
              }}
              className={`flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left font-14 transition-colors hover:bg-[#ecf7ee] ${o.c === country ? "font-semibold text-ink" : "text-ink-2"}`}
            >
              <span className="text-[17px] leading-none">{o.flag}</span>
              <span className="flex-1">{o.label}</span>
              <span className="font-13 text-muted-2">{o.code}</span>
              {o.c === country && <Check className="h-4 w-4 text-accentink" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
