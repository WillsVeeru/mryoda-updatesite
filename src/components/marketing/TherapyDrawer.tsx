"use client";

/* A therapy's details, in the site's side drawer (the shell follows PlanDrawer: Mr Yoda shows details in
   drawers, not on separate pages, and Sudhakar asked for "tap/click side drawers with a short, accurate
   explanation" on the 28 Oct call). Photograph of the real machine, what it is, the options with time and
   price, what a session is like, why people choose it and what to know first. Prices are placeholders
   (lib/lounge-therapy-details.ts). */

import { useEffect, useRef } from "react";
import Link from "next/link";
import { Check, Close, Plus } from "./ui";
import { useLoungeTherapies } from "./useLoungeTherapies";
import { LOUNGE_THERAPY_ALT, therapyByKey, therapyImage } from "@/lib/lounge-care-data";
import { THERAPY_NOTE, therapyDetail, therapyFrom, therapyPrice, therapyTime } from "@/lib/lounge-therapy-details";

export function TherapyDrawer({ id, open, onClose, book = true, add = true }: { /* the last opened therapy stays while the drawer slides out */ id: string | null; open: boolean; onClose: () => void; /* false inside the cart, checkout and tracking, where "Book your Horizon" has no place */ book?: boolean; /* false after booking (tracking): read only */ add?: boolean }) {
  const closeBtn = useRef<HTMLButtonElement>(null);
  const { keys, toggle } = useLoungeTherapies();
  const sv = id ? therapyByKey(id) : undefined;
  const d = id ? therapyDetail(id) : undefined;
  const added = Boolean(id && keys.includes(id));

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const lenis = (window as unknown as { lenis?: { stop: () => void; start: () => void } }).lenis;
    lenis?.stop();
    closeBtn.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      lenis?.start();
    };
  }, [open, onClose]);

  const h = "t-title-sm";
  return (
    <div className={`fixed inset-0 z-[90] ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
      <div onClick={onClose} className={`absolute inset-0 bg-[#0a1712]/40 backdrop-blur-[2px] transition-opacity duration-[480ms] ease-out ${open ? "opacity-100" : "opacity-0"}`} />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={sv ? `${sv.title} details` : "Therapy details"}
        data-lenis-prevent
        data-therapy-drawer={id ?? ""}
        className={`absolute right-0 top-0 flex h-full w-[600px] max-w-[94vw] flex-col overflow-hidden bg-[#f7f9f6] will-change-transform ${open ? "shadow-[-30px_0_80px_-40px_rgba(10,23,18,.45)]" : "shadow-none"} transition-[translate,box-shadow] duration-[560ms] ease-[cubic-bezier(.32,.72,0,1)] motion-reduce:transition-none ${open ? "translate-x-0" : "translate-x-full"}`}
      >
        {sv && d && (
          <>
            <div className="flex items-center justify-between gap-4 border-b border-hair-strong px-10 py-6 max-[600px]:px-5 max-[600px]:py-4">
              <span className="t-title">Therapy details</span>
              <button ref={closeBtn} type="button" onClick={onClose} aria-label="Close" className="grid h-12 w-12 shrink-0 place-items-center rounded-[14px] border border-hair-strong bg-white text-[#15692F] transition-colors hover:bg-[#ecf7ee]">
                <Close className="h-5 w-5" />
              </button>
            </div>

            <div data-lenis-prevent className={`flex-1 overflow-y-auto overscroll-contain px-10 pb-10 pt-8 transition-[opacity,transform] duration-[520ms] ease-[cubic-bezier(.32,.72,0,1)] motion-reduce:transition-none max-[600px]:px-5 max-[600px]:pt-6 ${open ? "translate-x-0 opacity-100 delay-[90ms]" : "translate-x-6 opacity-0"}`}>
              <img src={therapyImage(sv.key)} alt={LOUNGE_THERAPY_ALT[sv.key] ?? ""} width={960} height={1200} decoding="async" className="aspect-[16/11] w-full rounded-[24px] bg-[#F3F6F3] object-cover object-[50%_58%] max-[600px]:rounded-[20px]" />
              <h2 className="mt-7 t-h3">{sv.title}</h2>
              <p className="mt-3 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                <span className="t-price text-[30px]">{therapyFrom(sv.key)}</span>
                {therapyTime(sv.key) && <span className="t-secondary">· {therapyTime(sv.key)}</span>}
              </p>
              <p className="mt-4 t-lead">{sv.description}</p>
              {d.equipment && <p className="mt-3 t-secondary"><span className="font-medium text-ink">In the room:</span> {d.equipment}.</p>}

              <h3 className={`mt-9 ${h}`}>Options and prices</h3>
              <ul data-therapy-options className="mt-3 border-t border-hair-strong">
                {d.options.map((o) => (
                  <li key={o.name} className="flex items-baseline justify-between gap-5 border-b border-hair py-3.5">
                    <span className="min-w-0">
                      <span className="block t-label">{o.name}</span>
                      {o.minutes && <span className="mt-0.5 block t-caption">{o.minutes} minutes</span>}
                    </span>
                    <span className="shrink-0 font-16 font-semibold tabular-nums text-ink">{therapyPrice(o)}</span>
                  </li>
                ))}
              </ul>

              <h3 className={`mt-9 ${h}`}>What a session is like</h3>
              <ol className="mt-4 grid gap-4">
                {d.session.map((t, i) => (
                  <li key={t} className="grid grid-cols-[28px_minmax(0,1fr)] gap-3">
                    <span aria-hidden className="grid h-7 w-7 place-items-center rounded-full bg-brand/12 text-[13px] font-semibold tabular-nums text-accentink">{i + 1}</span>
                    <span className="t-body">{t}</span>
                  </li>
                ))}
              </ol>

              <h3 className={`mt-9 ${h}`}>Often chosen for</h3>
              <ul className="mt-4 grid gap-2.5">
                {d.goodFor.map((t) => (
                  <li key={t} className="flex items-start gap-2.5 t-secondary"><Check className="mt-[3px] h-4 w-4 shrink-0 text-accentink" /><span>{t}</span></li>
                ))}
              </ul>

              <h3 className={`mt-9 ${h}`}>Good to know</h3>
              <ul className="mt-4 grid gap-2.5">
                {[...d.know, ...(sv.note && !d.know.includes(sv.note) ? [sv.note] : [])].map((t) => (
                  <li key={t} className="flex items-start gap-3 t-secondary"><span aria-hidden className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-ink-3" /><span>{t}</span></li>
                ))}
              </ul>

              <p className="mt-8 border-t border-hair-strong pt-6 t-caption">{THERAPY_NOTE}</p>
            </div>

            <div className="flex items-center gap-3 border-t border-hair-strong bg-white px-10 py-4 max-[600px]:px-5">
              {add && <button type="button" aria-pressed={added} data-drawer-add onClick={() => toggle(sv.key)} className={`btn-secondary min-h-12 flex-1 gap-1.5 px-5 font-14 ${added ? "!border-brand/40 !bg-brand/10 !text-accentink" : ""}`}>
                {added ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                <span className="whitespace-nowrap">{added ? "Added" : "Add to my visit"}</span>
              </button>}
              {book ? (
                <Link href="/longevity#book" onClick={onClose} className="btn-primary btn-deep min-h-12 flex-1 whitespace-nowrap px-5 font-14">Book your Horizon</Link>
              ) : (
                <button type="button" onClick={onClose} className="btn-primary btn-deep min-h-12 flex-1 whitespace-nowrap px-5 font-14">Done</button>
              )}
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
