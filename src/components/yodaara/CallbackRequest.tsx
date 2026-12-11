"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { heroIndia } from "@/lib/yodaara/content";
import { useRegion } from "@/context/region.context";
import { createPortal } from "react-dom";
import { Close } from "@/components/marketing/ui";
import YdIcon from "./YdIcon";

/* ---------- Request a callback (India brief, Joey, 2026-10-12) ----------
   "Request a callback" sits in the hero, the three ways to start, the closing band and the panel
   page. Every one of those links opens this one dialog through a window event, so a button anywhere
   on a Yodaara page needs no shared state. Parent name, mobile, city and a best time to call, then a
   thank-you. No backend yet, like the site's other forms: the dev team wires the submit. A bottom
   sheet on phones; Escape and the backdrop close it, Lenis pauses while it is up. */

const EVENT = "yd:callback";

export const openCallback = () => window.dispatchEvent(new CustomEvent(EVENT));

export function CallbackButton({ className = "", children }: { className?: string; children: ReactNode }) {
  return (
    <button type="button" onClick={openCallback} className={className}>
      {children}
    </button>
  );
}

const TIMES = ["Morning", "Afternoon", "Evening"] as const;

const fieldClass =
  "mt-2 w-full rounded-2xl border border-line bg-cream/45 px-4 py-3.5 text-base text-ink outline-none transition-[border-color,background-color,box-shadow] duration-300 placeholder:text-ink-soft/45 hover:border-ink/20 focus:border-orange focus:bg-paper focus:shadow-[0_0_0_4px_rgba(226,86,30,0.09)]";

export function CallbackDialog() {
  /* the USA uses the same form since 11 Nov 2026 (Yodaara shares India's design): a US number, +1 */
  const { country } = useRegion();
  const us = country === "USA";
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState(false);
  const [time, setTime] = useState<(typeof TIMES)[number]>("Morning");
  const closeBtn = useRef<HTMLButtonElement>(null);
  const opener = useRef<Element | null>(null);

  useEffect(() => {
    setMounted(true);
    const onOpen = () => {
      opener.current = document.activeElement;
      setSent(false);
      setOpen(true);
    };
    window.addEventListener(EVENT, onOpen);
    return () => window.removeEventListener(EVENT, onOpen);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const lenis = (window as unknown as { lenis?: { stop: () => void; start: () => void } }).lenis;
    lenis?.stop();
    closeBtn.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      lenis?.start();
      (opener.current as HTMLElement | null)?.focus?.();
    };
  }, [open]);

  if (!mounted) return null;
  return createPortal(
    <div data-yd-callback className={`fixed inset-0 z-[95] ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
      <div
        onClick={() => setOpen(false)}
        className={`absolute inset-0 bg-[#2b2118]/45 backdrop-blur-[2px] transition-opacity duration-[420ms] ease-out ${open ? "opacity-100" : "opacity-0"}`}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="yd-callback-h"
        className={`yodaara-root absolute left-1/2 top-1/2 flex max-h-[min(92svh,760px)] w-[min(520px,94vw)] -translate-x-1/2 flex-col overflow-hidden rounded-[28px] !bg-paper shadow-[0_40px_120px_-40px_rgba(43,33,24,.6)] transition-[opacity,translate] duration-[420ms] ease-[cubic-bezier(.22,.7,.3,1)] max-[640px]:top-auto max-[640px]:bottom-0 max-[640px]:w-full max-[640px]:max-h-[92svh] max-[640px]:rounded-b-none max-[640px]:rounded-t-[28px] ${
          open
            ? "-translate-y-1/2 opacity-100 max-[640px]:translate-y-0"
            : "-translate-y-[46%] opacity-0 max-[640px]:translate-y-full"
        }`}
      >
        <div className="flex items-start justify-between gap-6 px-6 pt-6 sm:px-8 sm:pt-8">
          <div>
            <span className="t-eyebrow">Yodaara by Mr Yoda</span>
            <h2 id="yd-callback-h" className="mt-2 t-h3">
              {sent ? "Request sent" : "Request a callback"}
            </h2>
          </div>
          <button
            ref={closeBtn}
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-[14px] border border-line bg-paper text-ink transition-colors hover:border-ink/30"
          >
            <Close className="h-5 w-5" />
          </button>
        </div>

        {sent ? (
          <div className="px-6 pb-8 pt-5 sm:px-8 sm:pb-10">
            <div className="flex gap-3 rounded-2xl border border-line bg-cream/35 p-4 t-body">
              <span aria-hidden className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-ink text-cream">
                <YdIcon name="check" className="h-3.5 w-3.5" strokeWidth={2.2} />
              </span>
              Thank you. Our team will call you in the {time.toLowerCase()} and help you decide.
            </div>
            <button type="button" onClick={() => setOpen(false)} className="ybtn ybtn-ghost mt-6">
              Close
            </button>
          </div>
        ) : (
          <form
            data-lenis-prevent
            className="overflow-y-auto overscroll-contain px-6 pb-8 pt-3 sm:px-8 sm:pb-10"
            onSubmit={(e) => {
              e.preventDefault();
              setSent(true);
            }}
          >
            <p className="t-secondary">Not sure which fits? Our team will help you decide.</p>
            <label className="mt-6 block t-label font-semibold">
              Parent name
              <input name="parent" required autoComplete="name" className={fieldClass} />
            </label>
            <label className="mt-4 block t-label font-semibold">
              Mobile number
              <span className="relative block">
                <span aria-hidden className="pointer-events-none absolute left-4 top-1/2 mt-1 -translate-y-1/2 text-base text-ink-3">{us ? "+1" : "+91"}</span>
                <input
                  name="mobile"
                  type="tel"
                  inputMode="numeric"
                  required
                  pattern={us ? "[2-9][0-9]{9}" : "[6-9][0-9]{9}"}
                  maxLength={10}
                  autoComplete="tel-national"
                  title={us ? "A 10-digit US phone number" : "A 10-digit Indian mobile number"}
                  className={`${fieldClass} pl-[3.4rem]`}
                />
              </span>
            </label>
            <label className="mt-4 block t-label font-semibold">
              City
              <input name="city" required autoComplete="address-level2" className={fieldClass} />
            </label>
            <fieldset className="mt-5">
              <legend className="t-label font-semibold">Best time to call</legend>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {TIMES.map((t) => (
                  <label
                    key={t}
                    className={`cursor-pointer rounded-2xl border px-3 py-3 text-center t-label font-semibold transition-colors has-[:focus-visible]:shadow-[0_0_0_4px_rgba(226,86,30,0.18)] ${
                      time === t ? "border-orange bg-apricot/55 text-ink" : "border-line bg-paper text-ink-2 hover:border-ink/25"
                    }`}
                  >
                    <input type="radio" name="time" value={t} checked={time === t} onChange={() => setTime(t)} className="sr-only" />
                    {t}
                  </label>
                ))}
              </div>
            </fieldset>
            <button type="submit" className="ybtn ybtn-primary mt-7 w-full">
              Request a callback
            </button>
          </form>
        )}
      </div>
    </div>,
    document.body
  );
}

/* ---------- the floating callback pill (user, 2026-10-12: "bring this to bottom right like a glass,
   fixed while scrolling" and then "simplify the request call back card") ----------
   One frosted pill, a phone glyph and "Request a callback", riding at the foot of the site's floating
   stack (Fabs: back-to-top and support sit above it), so it never moves the page. The whole pill opens
   the callback dialog. It rises in after the hero has loaded. Colours are Yodaara's own, written out
   because the stack lives outside the .yodaara-root scope. */
export function CallbackFloat() {
  const [ready, setReady] = useState(false);
  const [past, setPast] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setReady(true), 1200);
    // phones: the pill waits until the hero has scrolled away, so it never sits on the hero's own content (15 Oct)
    const phone = window.matchMedia("(max-width: 1023px)");
    const check = () => setPast(!phone.matches || window.scrollY > window.innerHeight * 0.75);
    check();
    window.addEventListener("scroll", check, { passive: true });
    phone.addEventListener("change", check);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("scroll", check);
      phone.removeEventListener("change", check);
    };
  }, []);
  const shown = ready && past;

  return (
    <button
      type="button"
      data-yd-callback-float
      onClick={openCallback}
      className={`inline-flex h-12 items-center gap-2.5 rounded-full border border-white/70 bg-[#faf5ec]/75 pl-4 pr-5 text-[15px] font-semibold text-[#2b2118] shadow-[0_18px_40px_-22px_rgba(43,33,24,.5)] backdrop-blur-xl backdrop-saturate-150 transition-[opacity,transform,background-color] duration-500 ease-[cubic-bezier(.22,.7,.3,1)] hover:bg-[#faf5ec]/95 motion-reduce:transition-none ${
        shown ? "pointer-events-auto translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0"
      }`}
    >
      <YdIcon name="screening" className="h-[18px] w-[18px] text-[#b03e10]" strokeWidth={1.8} />
      {heroIndia.callback[1]}
    </button>
  );
}
