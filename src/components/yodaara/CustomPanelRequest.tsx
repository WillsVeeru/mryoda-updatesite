"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { Close } from "@/components/marketing/ui";
import { panelBuildIndia } from "@/lib/yodaara/content";
import YdIcon from "./YdIcon";

/* ---------- Request this panel (India brief page 2, section 5; Joey, 2026-10-12) ----------
   The custom panel's request form, opened from the configurator's summary card. Parent name, a
   mobile number verified by a 6-digit code, city, the selected tests and the uploaded reports
   (both carried over from the configurator, read only), a best time to call, then the brief's
   thank-you. No backend yet, like the site's other forms: any 6 digits verify on screen and the
   dev team wires the SMS and the submit (user, 2026-10-19). Same shell as the callback dialog: a
   bottom sheet on phones; Escape and the backdrop close it, Lenis pauses while it is up. */

const copy = panelBuildIndia;
type Time = (typeof copy.form.times)[number];

const fieldClass =
  "mt-2 w-full rounded-2xl border border-line bg-cream/45 px-4 py-3.5 text-base text-ink outline-none transition-[border-color,background-color,box-shadow] duration-300 placeholder:text-ink-soft/45 hover:border-ink/20 focus:border-orange focus:bg-paper focus:shadow-[0_0_0_4px_rgba(226,86,30,0.09)]";
const MOBILE = /^[6-9][0-9]{9}$/;
const noop = () => () => {};

export default function CustomPanelRequest({
  open,
  onClose,
  selected,
  counts,
  reports,
}: {
  open: boolean;
  onClose: () => void;
  selected: { category: string; tests: string[] }[];
  counts: { tests: number; total: number; categories: number };
  reports: { test: string; file: string }[];
}) {
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  const [wasOpen, setWasOpen] = useState(open);
  const [sent, setSent] = useState(false);
  const [time, setTime] = useState<Time>(copy.form.times[0]);
  const [mobile, setMobile] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [code, setCode] = useState("");
  const [verified, setVerified] = useState(false);
  const [needsVerify, setNeedsVerify] = useState(false);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const codeInput = useRef<HTMLInputElement>(null);
  const opener = useRef<Element | null>(null);

  /* each opening starts a fresh request; a verified number stays verified */
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setSent(false);
      setNeedsVerify(false);
    }
  }

  useEffect(() => {
    if (!open) return;
    opener.current = document.activeElement;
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
      (opener.current as HTMLElement | null)?.focus?.();
    };
  }, [open, onClose]);

  const sendCode = () => {
    setCodeSent(true);
    setCode("");
    window.setTimeout(() => codeInput.current?.focus(), 0);
  };
  const changeNumber = () => {
    setVerified(false);
    setCodeSent(false);
    setCode("");
  };

  if (!mounted) return null;
  return createPortal(
    <div data-yd-panel-request className={`fixed inset-0 z-[95] ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-[#2b2118]/45 backdrop-blur-[2px] transition-opacity duration-[420ms] ease-out ${open ? "opacity-100" : "opacity-0"}`}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="yd-panel-request-h"
        className={`yodaara-root absolute left-1/2 top-1/2 flex max-h-[min(92svh,820px)] w-[min(560px,94vw)] -translate-x-1/2 flex-col overflow-hidden rounded-[28px] !bg-paper shadow-[0_40px_120px_-40px_rgba(43,33,24,.6)] transition-[opacity,translate] duration-[420ms] ease-[cubic-bezier(.22,.7,.3,1)] max-[640px]:top-auto max-[640px]:bottom-0 max-[640px]:w-full max-[640px]:max-h-[92svh] max-[640px]:rounded-b-none max-[640px]:rounded-t-[28px] ${
          open
            ? "-translate-y-1/2 opacity-100 max-[640px]:translate-y-0"
            : "-translate-y-[46%] opacity-0 max-[640px]:translate-y-full"
        }`}
      >
        <div className="flex items-start justify-between gap-6 px-6 pt-6 sm:px-8 sm:pt-8">
          <div>
            <span className="t-eyebrow">{copy.custom.label}</span>
            <h2 id="yd-panel-request-h" className="mt-2 t-h3">
              {sent ? "Request sent" : copy.custom.cta}
            </h2>
          </div>
          <button
            ref={closeBtn}
            type="button"
            onClick={onClose}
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
              {copy.thanks}
            </div>
            <button type="button" onClick={onClose} className="ybtn ybtn-ghost mt-6">
              Close
            </button>
          </div>
        ) : (
          <form
            data-lenis-prevent
            className="overflow-y-auto overscroll-contain px-6 pb-8 pt-3 sm:px-8 sm:pb-10"
            onSubmit={(e) => {
              e.preventDefault();
              if (!verified) {
                setNeedsVerify(true);
                return;
              }
              setSent(true);
            }}
          >
            <p className="t-secondary">
              {counts.tests} of {counts.total} tests across {counts.categories} {counts.categories === 1 ? "category" : "categories"}. {copy.custom.price}.
            </p>
            <label className="mt-6 block t-label font-semibold">
              {copy.form.parent}
              <input name="parent" required autoComplete="name" className={fieldClass} />
            </label>

            {/* mobile, then the 6-digit code */}
            <div className="mt-4">
              <label htmlFor="yd-pr-mobile" className="flex items-center justify-between gap-3 t-label font-semibold">
                {copy.form.mobile}
                {verified && (
                  <span className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-accentink">
                    <YdIcon name="check" className="h-3.5 w-3.5" strokeWidth={2.4} />
                    Verified
                  </span>
                )}
              </label>
              <div className="flex items-start gap-2">
                <span className="relative block flex-1">
                  <span aria-hidden className="pointer-events-none absolute left-4 top-1/2 mt-1 -translate-y-1/2 text-base text-ink-3">+91</span>
                  <input
                    id="yd-pr-mobile"
                    name="mobile"
                    type="tel"
                    inputMode="numeric"
                    required
                    pattern="[6-9][0-9]{9}"
                    maxLength={10}
                    autoComplete="tel-national"
                    title="A 10-digit Indian mobile number"
                    value={mobile}
                    readOnly={verified}
                    onChange={(e) => {
                      setMobile(e.target.value.replace(/\D/g, ""));
                      setCodeSent(false);
                    }}
                    className={`${fieldClass} pl-[3.4rem] ${verified ? "bg-cream/20 text-ink-2" : ""}`}
                  />
                </span>
                {verified ? (
                  <button type="button" onClick={changeNumber} className="ybtn ybtn-ghost mt-2 shrink-0">
                    Change
                  </button>
                ) : (
                  <button type="button" onClick={sendCode} disabled={!MOBILE.test(mobile)} className="ybtn ybtn-ghost mt-2 shrink-0 disabled:pointer-events-none disabled:opacity-40">
                    {codeSent ? "Resend" : "Send OTP"}
                  </button>
                )}
              </div>
              {codeSent && !verified && (
                <div className="mt-3 rounded-2xl border border-line bg-cream/30 p-4">
                  <label htmlFor="yd-pr-code" className="block t-secondary">
                    Enter the 6-digit code sent to +91 {mobile}
                  </label>
                  <div className="mt-1 flex items-start gap-2">
                    <input
                      ref={codeInput}
                      id="yd-pr-code"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={6}
                      value={code}
                      onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                      className={`${fieldClass} flex-1 tracking-[0.4em]`}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setVerified(true);
                        setNeedsVerify(false);
                      }}
                      disabled={code.length !== 6}
                      className="ybtn ybtn-primary mt-2 shrink-0 disabled:pointer-events-none disabled:opacity-40"
                    >
                      Verify
                    </button>
                  </div>
                </div>
              )}
              {needsVerify && !verified && (
                <p role="alert" className="mt-2 text-[14px] font-medium text-accentink">
                  Verify your mobile number to send the request.
                </p>
              )}
            </div>

            <label className="mt-4 block t-label font-semibold">
              {copy.form.city}
              <input name="city" required autoComplete="address-level2" className={fieldClass} />
            </label>

            {/* carried over from the configurator */}
            <div className="mt-5">
              <p className="t-label font-semibold">{copy.form.tests}</p>
              <ul className="mt-2 grid gap-2 rounded-2xl border border-line bg-cream/30 p-4">
                {selected.map((group) => (
                  <li key={group.category} className="t-secondary">
                    <span className="font-semibold text-ink">{group.category}:</span> {group.tests.join(", ")}
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-5">
              <p className="t-label font-semibold">{copy.form.reports}</p>
              {reports.length ? (
                <ul className="mt-2 grid gap-2 rounded-2xl border border-line bg-cream/30 p-4">
                  {reports.map((r) => (
                    <li key={r.test} className="flex items-start gap-2 t-secondary">
                      <YdIcon name="check" className="mt-1 h-3.5 w-3.5 shrink-0 text-accentink" strokeWidth={2.4} />
                      <span className="min-w-0 break-words">
                        <span className="font-semibold text-ink">{r.test}:</span> {r.file}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 t-secondary">None uploaded.</p>
              )}
            </div>

            <fieldset className="mt-5">
              <legend className="t-label font-semibold">{copy.form.time}</legend>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {copy.form.times.map((t) => (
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
              {copy.form.cta}
            </button>
          </form>
        )}
      </div>
    </div>,
    document.body
  );
}
