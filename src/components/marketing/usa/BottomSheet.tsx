"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import MaterialIcon from "@/components/yodaara/MaterialIcon";

/* A phone bottom sheet in place of the native <select> picker (user, 9 Nov 2026: "dropdowns should bottom
   sheet instead of native drop down style in phone"). Portalled to <body> so a sticky or blurred parent can
   not trap it; it stays mounted so it can slide out. Escape, the scrim and the close button all close it,
   the page stops scrolling underneath (Lenis too), and focus goes back to the button that opened it. */
/* `wide` (the test explanations): a bottom sheet on phones, a full-height drawer from the right on desktop
   (user, 13 Nov 2026: "for mobile bottom sheet style okay but in desktop make it side drawer") */
const DRAWER = "min-[900px]:inset-y-0 min-[900px]:left-auto min-[900px]:right-0 min-[900px]:max-h-none min-[900px]:w-[min(560px,92vw)] min-[900px]:rounded-none min-[900px]:rounded-l-[28px] min-[900px]:pb-0";

export function BottomSheet({ open, onClose, title, children, wide = false }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  const panel = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    opener.current = document.activeElement as HTMLElement | null;
    const lenis = (window as unknown as { lenis?: { stop: () => void; start: () => void } }).lenis;
    lenis?.stop();
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    /* focus the chosen row (not the close button), without a focus ring for touch and mouse users */
    const t = window.setTimeout(() => {
      const target = panel.current?.querySelector<HTMLElement>("[aria-checked=true]") ?? panel.current?.querySelector<HTMLElement>("[role=radio]");
      target?.focus({ preventScroll: false, focusVisible: false } as FocusOptions);
    }, 60);
    return () => {
      window.clearTimeout(t);
      document.removeEventListener("keydown", onKey);
      root.style.overflow = prev;
      lenis?.start();
      opener.current?.focus({ preventScroll: true });
    };
  }, [open, onClose]);

  if (typeof document === "undefined") return null;
  return createPortal(
    <div className={`fixed inset-0 z-[95] ${open ? "" : "pointer-events-none"}`} aria-hidden={!open} inert={!open}>
      <div onClick={onClose} className={`absolute inset-0 bg-[#0a1712]/40 transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`} />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        data-lenis-prevent
        className={`absolute inset-x-0 bottom-0 flex max-h-[82svh] ${wide ? DRAWER : ""} flex-col rounded-t-[28px] bg-white pb-[max(16px,env(safe-area-inset-bottom))] ${open ? `shadow-[0_-24px_60px_-30px_rgba(10,23,18,.45)] ${wide ? "min-[900px]:shadow-[-24px_0_60px_-30px_rgba(10,23,18,.45)]" : ""}` : ""} transition-[transform,visibility] duration-[420ms] ease-[cubic-bezier(.32,.72,0,1)] motion-reduce:transition-none ${open ? "visible translate-y-0 min-[900px]:translate-x-0" : `invisible translate-y-full ${wide ? "min-[900px]:translate-x-full min-[900px]:translate-y-0" : ""}`}`}
      >
        <span aria-hidden className={`mx-auto mt-3 h-1 w-10 shrink-0 rounded-full bg-[#d5dbd3] ${wide ? "min-[900px]:hidden" : ""}`} />
        <div className={`flex shrink-0 items-center justify-between gap-4 px-[var(--gutter)] pb-3 pt-4 ${wide ? "min-[900px]:px-8 min-[900px]:pb-5 min-[900px]:pt-7" : ""}`}>
          <p className="t-title-sm">{title}</p>
          <button type="button" onClick={onClose} aria-label="Close" className="grid h-10 w-10 place-items-center rounded-full bg-[#f2f6ef] text-ink">
            <MaterialIcon name="close" className="h-5 w-5" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain border-t border-hair">{children}</div>
      </div>
    </div>,
    document.body,
  );
}

/* One row per choice, the chosen one ticked; picking a row reports it and the caller closes the sheet. */
export function SheetOptions<T extends string>({ options, value, onSelect }: { options: readonly { value: T; label: string; meta?: string }[]; value: T; onSelect: (v: T) => void }) {
  return (
    <ul role="radiogroup" className="px-[var(--gutter)] py-2">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <li key={o.value}>
            <button
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onSelect(o.value)}
              className={`flex min-h-[52px] w-full items-center justify-between gap-4 border-b border-hair py-3 text-left last:border-b-0 ${on ? "font-semibold text-ink" : "text-ink-2"}`}
            >
              <span className="text-[16px] leading-snug">{o.label}</span>
              <span className="flex shrink-0 items-center gap-3">
                {o.meta && <span className="t-caption tabular-nums">{o.meta}</span>}
                <span className={`grid h-6 w-6 place-items-center rounded-full ${on ? "bg-brand text-white" : "border border-hair-strong"}`}>
                  {on && <MaterialIcon name="check" className="h-4 w-4" />}
                </span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
