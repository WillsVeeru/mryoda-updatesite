"use client";

/* Shared pieces of the Yoda Longevity booking, in Mr Yoda's design: the side panel, the toast, chips,
   the date strip and the two time pickers (a session's times, and a Horizon's windows with numbered places). */

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowRight, Check, Close, InfoCircle } from "@/components/marketing/ui";
import { ARRIVALS, HZ_FREE, HZ_MIN, days, gone, hzWin, inr, label, taken, times } from "@/lib/longevity/data";
import { hzTaken, slots as visitSlots, type VisitItem } from "@/lib/longevity/store";

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
export const LINKBTN = "inline-flex min-h-9 items-center gap-1 font-14 font-medium text-accentink underline-offset-4 hover:underline";

/* ---------- events: open the visit panel, and a short message (with "View your visit") ---------- */
export const openVisit = () => window.dispatchEvent(new Event("yl:open-visit"));
export const toast = (msg: string, plain = false) => window.dispatchEvent(new CustomEvent("yl:toast", { detail: { msg, plain } }));

export function Toast() {
  const [t, setT] = useState<{ msg: string; plain: boolean; n: number } | null>(null);
  useEffect(() => {
    let h: ReturnType<typeof setTimeout>;
    const on = (e: Event) => { const d = (e as CustomEvent).detail; setT((x) => ({ msg: d.msg, plain: d.plain, n: (x?.n ?? 0) + 1 })); clearTimeout(h); h = setTimeout(() => setT(null), 3800); };
    const off = () => setT(null);
    window.addEventListener("yl:toast", on); window.addEventListener("yl:open-visit", off);
    return () => { window.removeEventListener("yl:toast", on); window.removeEventListener("yl:open-visit", off); clearTimeout(h); };
  }, []);
  const co = typeof window !== "undefined" && /\/longevity\/checkout/.test(window.location.pathname);
  return (
    <div role="status" aria-live="polite" className={cx("pointer-events-none fixed inset-x-0 z-[95] flex justify-center px-4", co ? "top-24" : "bottom-6")}>
      {t && (
        <div key={t.n} className="pointer-events-auto flex max-w-[560px] items-center gap-4 rounded-full bg-[#0a1712] py-2.5 pl-5 pr-2.5 text-white shadow-[0_24px_60px_-24px_rgba(10,23,18,.6)] animate-[pop_.3s_ease] max-[600px]:rounded-[20px] max-[600px]:py-3">
          <Check className="h-4 w-4 shrink-0 text-[#57C46E]" />
          <span className="font-14 leading-snug">{t.msg}</span>
          {!t.plain && !co && <button type="button" onClick={openVisit} className="shrink-0 rounded-full bg-white px-4 py-2 font-14 font-medium text-ink hover:bg-[#ecf7ee]">View your visit</button>}
        </div>
      )}
    </div>
  );
}

/* ---------- a right-hand panel (same shell as the Mr Yoda cart drawer) ---------- */
export function Panel({ open, onClose, label: lbl, children, foot, wide }: { open: boolean; onClose: () => void; label: string; children: ReactNode; foot?: ReactNode; wide?: boolean }) {
  const box = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key !== "Tab" || !box.current) return;
      const f = [...box.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex='-1'])")].filter((x) => x.offsetParent !== null);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    };
    document.addEventListener("keydown", key);
    const html = document.documentElement, was = html.style.overflow; html.style.overflow = "hidden";
    requestAnimationFrame(() => box.current?.querySelector<HTMLElement>("[data-close]")?.focus({ preventScroll: true }));
    return () => { document.removeEventListener("keydown", key); html.style.overflow = was; prev?.focus?.({ preventScroll: true }); };
  }, [open, onClose]);
  return (
    <div className={cx("fixed inset-0 z-[92]", !open && "pointer-events-none")} aria-hidden={!open}>
      <div onClick={onClose} className={cx("absolute inset-0 bg-[#0a1712]/40 transition-opacity duration-300", open ? "opacity-100" : "opacity-0")} />
      <aside ref={box} role="dialog" aria-modal="true" aria-label={lbl} data-lenis-prevent className={cx("absolute right-0 top-0 flex h-full max-w-[100vw] flex-col overflow-hidden bg-white transition-[translate,box-shadow] duration-[380ms] ease-[cubic-bezier(.22,.7,.3,1)]", wide ? "w-[560px]" : "w-[500px]", open ? "translate-x-0 shadow-[0_30px_90px_-30px_rgba(10,23,18,.45)]" : "translate-x-full")}>
        <div className="flex items-center justify-between gap-3 border-b border-black/[.06] px-7 py-5 max-[600px]:px-5">
          <h2 className="t-title-lg">{lbl}</h2>
          <button type="button" data-close onClick={onClose} aria-label="Close" className="grid h-10 w-10 place-items-center rounded-full text-ink transition-colors hover:bg-brand/10"><Close className="h-4.5 w-4.5" /></button>
        </div>
        {open && <div data-lenis-prevent className="flex-1 overflow-y-auto overscroll-contain px-7 pb-8 max-[600px]:px-5">{children}</div>}
        {open && foot && <div className="border-t border-black/[.06] bg-white px-7 py-5 max-[600px]:px-5">{foot}</div>}
      </aside>
    </div>
  );
}

/* ---------- chips ---------- */
export function Chip({ on, children, className, small, ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement> & { on?: boolean; small?: ReactNode }) {
  return (
    <button type="button" {...rest} className={cx("inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border px-4 font-14 font-medium transition-colors disabled:cursor-not-allowed",
      on ? "border-accentink bg-accentink text-white" : "border-hair-strong bg-white text-ink hover:bg-[#ecf7ee] disabled:bg-[#F4F7F4] disabled:text-muted disabled:hover:bg-[#F4F7F4]", className)}>
      {children}{small && <small className={cx("font-13 font-medium", on ? "text-white/75" : "text-ink-3")}>{small}</small>}
    </button>
  );
}
export function Note({ children, tone = "info", className }: { children: ReactNode; tone?: "info" | "warn" | "ok"; className?: string }) {
  return (
    <p className={cx("flex items-start gap-2.5 rounded-[14px] px-4 py-3 font-14 leading-relaxed", tone === "warn" ? "bg-[#FDF1DC] text-[#6b4b12]" : tone === "ok" ? "bg-[#ecf7ee] text-ink" : "bg-[#F4F7F4] text-ink-2", className)}>
      {tone === "ok" ? <Check className="mt-[3px] h-4 w-4 shrink-0 text-accentink" /> : <InfoCircle className="mt-[2px] h-4 w-4 shrink-0" />}
      <span>{children}</span>
    </p>
  );
}

/* ---------- the date strip ---------- */
export function DayStrip({ value, onChange, list = days(14), label: lbl = "Choose a date" }: { value: string; onChange: (k: string) => void; list?: ReturnType<typeof days>; label?: string }) {
  const el = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ l: true, r: false });
  const sync = () => { const x = el.current; if (x) setEdge({ l: x.scrollLeft <= 2, r: x.scrollLeft + x.clientWidth >= x.scrollWidth - 2 }); };
  useEffect(() => {
    const x = el.current; if (!x) return;
    const on = x.querySelector<HTMLElement>("[aria-pressed='true']");
    if (on) { const l = on.offsetLeft - x.offsetLeft; if (l < x.scrollLeft) x.scrollLeft = l - 40; else if (l + on.offsetWidth > x.scrollLeft + x.clientWidth) x.scrollLeft = l + on.offsetWidth - x.clientWidth + 40; }
    sync();
  }, [value]);
  const by = () => Math.max(132, (el.current?.clientWidth ?? 300) - 96);
  return (
    <div role="group" aria-label={lbl} className="relative">
      <div ref={el} onScroll={sync} data-lenis-prevent-horizontal className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {list.map((d) => {
          const on = d.key === value;
          return (
            <button key={d.key} type="button" aria-pressed={on} onClick={() => onChange(d.key)} className={cx("flex min-w-[62px] shrink-0 flex-col items-center rounded-[16px] border px-2 py-2.5 transition-colors", on ? "border-accentink bg-accentink text-white" : "border-hair-strong bg-white text-ink hover:bg-[#ecf7ee]")}>
              <small className={cx("font-13 font-medium", on ? "text-white/80" : "text-ink-3")}>{d.dow}</small>
              <strong className="text-[19px] font-semibold leading-tight tabular-nums">{d.d}</strong>
              <small className={cx("font-13 font-medium", on ? "text-white/80" : "text-ink-3")}>{d.mon}</small>
            </button>
          );
        })}
      </div>
      {!edge.l && <button type="button" tabIndex={-1} aria-hidden onClick={() => el.current?.scrollBy({ left: -by(), behavior: "smooth" })} className="absolute left-0 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full border border-hair-strong bg-white shadow-sm max-[600px]:hidden"><ArrowRight className="h-4 w-4 rotate-180" /></button>}
      {!edge.r && <button type="button" tabIndex={-1} aria-hidden onClick={() => el.current?.scrollBy({ left: by(), behavior: "smooth" })} className="absolute right-0 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full border border-hair-strong bg-white shadow-sm max-[600px]:hidden"><ArrowRight className="h-4 w-4" /></button>}
    </div>
  );
}
export const SUBLAB = "font-14 font-semibold text-ink";

/* ---------- a session's time picker ----------
   hz = the guest's own Horizon: its first 90 minutes are tests, so sessions that day start 90 minutes after arrival;
   a session still inside the rest of the Horizon can be booked, with a note that pending tests and the consultation follow it. */
export function SlotPicker({ therapy: t, cta = "Use this time", onPick, day: d0, self, hz }: { therapy: { id: string; name: string; min: number; block: number }; cta?: string; onPick: (day: string, m: number) => void; day?: string | null; self?: VisitItem; hz?: VisitItem | null }) {
  const ds = days(14);
  const [day, setDay] = useState(ds.some((d) => d.key === d0) ? d0! : ds[0].key);
  const [m, setM] = useState<number | null>(self && self.day === day && self.m != null ? self.m : null);
  const sl = () => visitSlots().filter((x) => x !== self);
  const hzBusy = (dy: string, sm: number) => !!hz && hz.day === dy && hz.m != null && sm < hz.m + HZ_FREE && hz.m < sm + t.min;
  const hzLate = (dy: string, sm: number) => !!hz && hz.day === dy && hz.m != null && sm >= hz.m + HZ_FREE && sm < hz.m + HZ_MIN;
  const late = m != null && hzLate(day, m), ov = m != null ? sl().find((x) => x !== hz && x.day === day && m < x.m + (x.dur || 0) && x.m < m + t.min) : null;
  const lead = hz && hz.day === day && hz.m != null ? `Your ${hz.name} starts at ${label(hz.m)}. Sessions that day start from ${label(hz.m + HZ_FREE)}.` : "";
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
      <p className={SUBLAB}>Choose a date</p>
      <DayStrip value={day} onChange={(k) => { setDay(k); setM(null); }} />
      <p className={cx(SUBLAB, "mt-2")}>Choose a time</p>
      {lead && <p className="t-caption -mt-2">{lead}</p>}
      <div className="grid grid-cols-4 gap-2 max-[600px]:grid-cols-3">
        {times(t).map((s) => {
          const busy = hzBusy(day, s.m), off = taken(t.id, day, s.m) || !!sl().find((x) => x.unit === t.id && x.day === day && x.m === s.m) || gone(day, s.m) || busy;
          const over = !off && sl().some((x) => x.day === day && s.m < x.m + (x.dur || 0) && x.m < s.m + t.min);
          const on = m === s.m;
          return (
            <button key={s.m} type="button" disabled={off} aria-pressed={on} onClick={() => setM(s.m)} aria-label={`${s.label}${busy ? ", during your Horizon tests" : off ? ", not available" : over ? ", overlaps your visit" : ""}`}
              className={cx("min-h-11 rounded-full border font-14 font-medium tabular-nums transition-colors", on ? "border-accentink bg-accentink text-white" : off ? "cursor-not-allowed border-transparent bg-[#F4F7F4] text-muted-2 line-through" : over ? "border-dashed border-[#D7A24A] bg-white text-ink hover:bg-[#ecf7ee]" : "border-hair-strong bg-white text-ink hover:bg-[#ecf7ee]")}>
              {s.label}
            </button>
          );
        })}
      </div>
      {late && <Note tone="warn">This overlaps your {hz!.name} at {label(hz!.m!)}. If you still want to book it, any tests or consultation still pending are done after this session.</Note>}
      {!late && ov && <Note tone="warn">This overlaps {ov.name} at {label(ov.m)}. Keep it only if it is for another guest.</Note>}
      <div className="flex items-center justify-between gap-3 border-t border-hair pt-4 max-[480px]:flex-col max-[480px]:items-stretch">
        <span className="t-caption">Slots include time to reset the room. Your care team confirms suitability before the session.</span>
        <button type="button" disabled={m == null} onClick={() => m != null && onPick(day, m)} className="btn-primary btn-deep min-h-11 shrink-0 disabled:cursor-not-allowed disabled:opacity-40">{cta}</button>
      </div>
    </div>
  );
}

/* ---------- a Horizon's windows and numbered places (Chaitanya's prototype, 7 Dec call) ----------
   others = the other Horizons in the visit (their places show as held); group = one window for that many guests (8 Dec call). */
export function HorizonPicker({ it, others = [], own, onPick, onAll, group = 0 }: {
  it: VisitItem; others?: VisitItem[]; own?: { day?: string | null; m?: number | null; place?: number | null };
  onPick: (day: string, m: number, place: number, places?: number[] | null) => void; onAll?: ((day: string, m: number, places: number[]) => void) | null; group?: number;
}) {
  const ds = days(14), pend = others.filter((x) => !x.day);
  const [day, setDay] = useState(ds.some((d) => d.key === it.day) ? it.day! : ds[0].key);
  const [sel, setSel] = useState<{ m: number; p: number } | null>(it.day === day && it.place && it.m != null ? { m: it.m, p: it.place } : null);
  const freeIn = (m: number) => { const T = hzTaken(day, m, own), held = others.filter((x) => x.day === day && x.m === m && x.place).map((x) => x.place); return [1, 2, 3, 4, 5, 6].filter((p) => !T.has(p) && !held.includes(p)); };
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
      <p className={SUBLAB}>Choose a date</p>
      <DayStrip value={day} onChange={(k) => { setDay(k); setSel(null); }} />
      <p className={cx(SUBLAB, "mt-2")}>Choose a window and a place</p>
      <p className="-mt-1 flex flex-wrap gap-x-5 gap-y-1 t-caption">
        <span className="inline-flex items-center gap-1.5"><i className="h-3 w-3 rounded-full border border-hair-strong bg-white" />Available</span>
        <span className="inline-flex items-center gap-1.5"><i className="h-3 w-3 rounded-full bg-accentink" />Selected</span>
        <span className="inline-flex items-center gap-1.5"><i className="h-3 w-3 rounded-full bg-[#E3E7E3]" />Taken</span>
        {others.length > 0 && <span className="inline-flex items-center gap-1.5"><i className="h-3 w-3 rounded-full bg-[#BFE3C6]" />Your guests</span>}
      </p>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-2.5">
        {ARRIVALS.map((m) => {
          const g = gone(day, m), T = hzTaken(day, m, own), free = g ? [] : freeIn(m), on = sel?.m === m;
          const rest = on ? free.filter((p) => p !== sel!.p) : [], nxt = on ? rest.filter((p) => p > sel!.p).concat(rest.filter((p) => p < sel!.p)) : [];
          const gp = on && group > 1 ? [sel!.p, ...nxt.slice(0, group - 1)] : null, short = !!gp && gp.length < group;
          return (
            <div key={m} className={cx("rounded-[18px] border px-4 py-3.5", on ? "border-accentink bg-[#F6FBF7]" : "border-hair-strong bg-white", !free.length && "opacity-70")}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-15 font-semibold tabular-nums text-ink">{hzWin(m)}</p>
                  <p className="t-caption">{g ? "Time passed" : free.length ? `${free.length} of 6 places left` : "Full"}</p>
                </div>
                <div role="group" aria-label={`Places, ${hzWin(m)}`} className="flex gap-1.5">
                  {[1, 2, 3, 4, 5, 6].map((p) => {
                    const held = others.find((x) => x.day === day && x.m === m && x.place === p), off = g || T.has(p) || !!held, me = on && (gp && !short ? gp.includes(p) : sel!.p === p);
                    return (
                      <button key={p} type="button" disabled={off} aria-pressed={me} onClick={() => setSel({ m, p })} title={held ? `Held for ${held.guest || "another guest"}` : undefined}
                        aria-label={`Place ${p}${held ? `, held for ${held.guest || "another guest"} in this visit` : off ? ", taken" : ""}`}
                        className={cx("grid h-9 w-9 place-items-center rounded-full font-13 font-semibold tabular-nums transition-colors max-[380px]:h-8 max-[380px]:w-8", me ? "bg-accentink text-white" : held ? "bg-[#BFE3C6] text-accentink" : off ? "cursor-not-allowed bg-[#E3E7E3] text-muted-2" : "border border-hair-strong bg-white text-ink hover:bg-[#ecf7ee]")}>
                        {p}
                      </button>
                    );
                  })}
                </div>
              </div>
              {on && (
                <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 border-t border-hair pt-3.5">
                  <span className="inline-flex items-center gap-2 font-14 font-medium text-ink"><Check className="h-4 w-4 text-accentink" />{gp && !short ? `Places ${gp.slice().sort((a, b) => a - b).join(", ")} for your ${group} guests` : `Place ${sel!.p} selected`}</span>
                  <div className="flex flex-wrap items-center gap-2">
                    {short && <span className="t-caption">Only {gp!.length} {gp!.length > 1 ? "places" : "place"} left here for {group} guests</span>}
                    {!gp && pend.length > 0 && onAll && (nxt.length >= pend.length
                      ? <button type="button" onClick={() => onAll(day, m, [sel!.p, ...nxt.slice(0, pend.length)])} className="btn-secondary min-h-10 px-4 py-2 font-14">Same window for all {pend.length + 1}</button>
                      : <span className="t-caption">Only {rest.length + 1} {rest.length ? "places" : "place"} left here for {pend.length + 1} guests</span>)}
                    <button type="button" disabled={short} onClick={() => onPick(day, m, sel!.p, gp)} className="btn-primary btn-deep min-h-10 px-5 py-2 font-14 disabled:opacity-40">{gp ? `Use for all ${group}` : "Use this place"}</button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export const priceLine = (p: number, was?: number) => (
  <span className="whitespace-nowrap tabular-nums"><span className="font-15 font-semibold text-ink">{inr(p)}</span>{was != null && was !== p && <s className="ml-2 font-13 text-ink-3">{inr(was)}</s>}</span>
);
