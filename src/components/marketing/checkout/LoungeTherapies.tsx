"use client";

/* Therapies on a Longevity booking, and the home blood-draw window (24 Nov 2026; Chaitanya's launch
   requirements BKG-01 and OUT-02, see lib/lounge.ts).
   A therapy is a request: the physician clears it at the consultation, and the approved session is added and
   paid for at the centre. Rows follow the checkout's slot rows (SlotList) and show the starting price and time;
   "Details" on each row opens the same drawer as the Care page, so a therapy can be read about where it is
   picked (checkout and cart). */

import { useState } from "react";
import { ArrowRight, Check } from "../ui";
import { TherapyDrawer } from "../TherapyDrawer";
import { loungeDrawWindows } from "@/lib/lounge";
import { LOUNGE_CARE_SERVICES, LOUNGE_THERAPY_ALT, therapyByKey, therapyImage } from "@/lib/lounge-care-data";
import { THERAPY_NOTE, therapyFrom, therapyTime } from "@/lib/lounge-therapy-details";

const GROUPS = [...new Set(LOUNGE_CARE_SERVICES.map((s) => s.category))];
/* the pill used for payment methods and family members in the checkout */
const pill = (on: boolean) => `rounded-full px-5 py-2.5 font-14 font-medium transition-colors ${on ? "bg-accentink text-white" : "border border-hair-strong bg-white text-ink hover:bg-[#ecf7ee]"}`;

export { THERAPY_NOTE };

/* `note={false}` where the page already says it (the cart's summary) */
export function LoungeTherapyPicker({ value, onToggle, note = true }: { value: readonly string[]; onToggle: (key: string) => void; note?: boolean }) {
  const [group, setGroup] = useState(() => therapyByKey(value[0] ?? "")?.category ?? GROUPS[0]);
  /* the details drawer: the last therapy stays in it while it slides shut */
  const [detail, setDetail] = useState<string | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const rows = LOUNGE_CARE_SERVICES.filter((s) => s.category === group);
  return (
    <div data-lounge-therapies>
      <div role="tablist" aria-label="Care" className="flex flex-wrap gap-2">
        {GROUPS.map((g) => {
          const on = g === group;
          const n = LOUNGE_CARE_SERVICES.filter((s) => s.category === g && value.includes(s.key)).length;
          return (
            <button key={g} type="button" role="tab" aria-selected={on} onClick={() => setGroup(g)} className={pill(on)}>
              {g}
              {n > 0 && <span className={`ml-2 inline-grid h-5 min-w-5 place-items-center rounded-full px-1 text-[13px] font-semibold tabular-nums ${on ? "bg-white/20" : "bg-brand/15 text-accentink"}`}>{n}</span>}
            </button>
          );
        })}
      </div>
      <div role="group" aria-label={`${group} therapies`} className="mt-4 grid gap-2">
        {rows.map((s) => {
          const on = value.includes(s.key);
          return (
            /* two controls side by side in one row: the tick (the whole left part) and Details */
            <div key={s.key} className={`flex items-stretch rounded-[12px] border transition-colors ${on ? "border-brand/40 bg-brand/10" : "border-hair-strong bg-white hover:bg-[#ecf7ee]"}`}>
              <button type="button" role="checkbox" aria-checked={on} data-therapy={s.key} onClick={() => onToggle(s.key)} className="flex min-w-0 flex-1 items-center gap-4 rounded-l-[12px] py-3 pl-4 pr-2 text-left max-[600px]:gap-3 max-[600px]:pl-3">
                <span aria-hidden className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 transition-colors ${on ? "border-accentink bg-accentink text-white" : "border-hair-strong bg-white"}`}>
                  {on && <Check className="h-3.5 w-3.5" />}
                </span>
                <img src={therapyImage(s.key)} alt={LOUNGE_THERAPY_ALT[s.key] ?? ""} loading="lazy" decoding="async" className="h-[60px] w-12 shrink-0 rounded-[10px] object-cover max-[420px]:hidden" />
                <span className="min-w-0 flex-1">
                  <span className="block font-15 font-semibold text-ink">{s.title}</span>
                  <span className="mt-0.5 block t-caption">{s.includes.join(" · ")}</span>
                  <span className="mt-1 hidden font-14 font-semibold tabular-nums text-ink max-[600px]:block">{therapyFrom(s.key)}<span className="font-normal text-ink-3"> · {therapyTime(s.key)}</span></span>
                </span>
                <span className="shrink-0 text-right max-[600px]:hidden">
                  <span className="block font-15 font-semibold tabular-nums text-ink">{therapyFrom(s.key)}</span>
                  <span className="block t-caption">{therapyTime(s.key)}</span>
                </span>
              </button>
              <button type="button" data-therapy-info={s.key} aria-label={`${s.title}: details`} onClick={() => { setDetail(s.key); setDetailOpen(true); }} className="inline-flex shrink-0 items-center gap-1 rounded-r-[12px] border-l border-hair px-4 font-14 font-medium text-accentink transition-colors hover:text-emerald max-[600px]:px-3">
                Details <ArrowRight className="h-3.5 w-3.5 max-[600px]:hidden" />
              </button>
            </div>
          );
        })}
      </div>
      {note && <p className="mt-4 t-caption">{THERAPY_NOTE}</p>}
      <TherapyDrawer id={detail} open={detailOpen} onClose={() => setDetailOpen(false)} book={false} />
    </div>
  );
}

/* the morning windows that fit before the chosen session */
export function LoungeDrawWindows({ start, value, onChange }: { start: string; value: string; onChange: (w: string) => void }) {
  const windows = loungeDrawWindows(start);
  if (!start) return <p className="t-caption">Choose your session first. The collection times follow it.</p>;
  return (
    <div role="radiogroup" aria-label="Home collection time" data-lounge-draw className="flex flex-wrap gap-2">
      {windows.map((w) => (
        <button key={w} type="button" role="radio" aria-checked={value === w} onClick={() => onChange(w)} className={pill(value === w)}>{w}</button>
      ))}
    </div>
  );
}
