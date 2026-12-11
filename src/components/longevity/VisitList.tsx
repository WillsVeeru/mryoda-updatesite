"use client";

/* The visit, grouped by day and sorted by time (cart QC 3 Dec). Used by the "Your visit" panel and the checkout summary.
   In the panel each line has Book for, Add for another guest, Change (a timed line) and Remove with Undo;
   in the checkout summary (compact) each line is one row with its time, guest and a remove button. */

import { useState } from "react";
import { Close, InfoCircle, Plus } from "@/components/marketing/ui";
import { HZ_MIN, byId, clock, dayLabel, firstKey, gone, hzWin, label, mealTxt } from "@/lib/longevity/data";
import { cardInfo, colFix, forable, ineligible, newKey, normFor, notCovered, priceOf, slots, visit, type VisitItem } from "@/lib/longevity/store";
import { FamilyDialog } from "./FamilyDialog";
import { usePeople } from "./usePeople";
import { HorizonPicker, SlotPicker, cx, priceLine, toast } from "./ui";

type Row = { it: VisitItem; i: number };

export function VisitList({ compact = false }: { compact?: boolean }) {
  const { people, person, me, noteSex } = usePeople();
  const [undo, setUndo] = useState<Row | null>(null);
  const [edit, setEdit] = useState<number | null>(null);
  const [famFor, setFamFor] = useState<number | null>(null);
  normFor(people);
  const items = visit.items;
  const all: Row[] = items.map((it, i) => ({ it, i }));
  const H = all.filter((x) => x.it.type === "horizon" && x.it.day);
  const byDay: Record<string, Row[]> = {};
  all.filter((x) => (x.it.type === "session" || x.it.type === "horizon") && x.it.day).forEach((x) => (byDay[x.it.day!] = byDay[x.it.day!] || []).push(x));
  Object.values(byDay).forEach((g) => g.sort((a, b) => a.it.m! - b.it.m!));
  /* advanced tests follow their guest's Horizon (else the first) */
  const loose: Row[] = [];
  all.filter((x) => x.it.type === "addon").forEach((x) => {
    const h = H.find((y) => x.it.guest && y.it.guest === x.it.guest) || H.slice().sort((a, b) => (a.it.day! + a.it.m).localeCompare(b.it.day! + b.it.m))[0];
    if (!h) { loose.push(x); return; }
    const g = byDay[h.it.day!]; let k = g.indexOf(h) + 1; while (g[k] && g[k].it.type === "addon") k++; g.splice(k, 0, x);
  });
  const groups: [string, Row[]][] = Object.keys(byDay).sort().map((d) => [dayLabel(d), byDay[d]]);
  if (loose.length) groups.push(["Tests", loose]);
  const untimed = all.filter((x) => (x.it.type === "session" || x.it.type === "horizon") && !x.it.day); if (untimed.length) groups.push(["Date and time chosen at checkout", untimed]);
  const cd = all.filter((x) => x.it.type === "card"); if (cd.length) groups.push(["Membership", cd]);
  const rq = all.filter((x) => x.it.type === "request"); if (rq.length) groups.push(["Requests · we call you", rq]);
  const S = slots();

  const sub = (it: VisitItem) => it.type === "session" ? (it.day ? label(it.m!) : "") : it.type === "horizon" ? (it.day ? `${hzWin(it.m!)}${it.place ? " · place " + it.place : ""}${it.meal ? " · " + mealTxt(it.m!) : ""}${it.col != null ? ` · home collection ${clock(it.col)} AM` : ""}` : "") : it.type === "addon" ? (it.labWin != null && it.when ? it.when : "Home collection · window chosen at checkout") : it.when || "";
  const note = (it: VisitItem) => {
    if (it.day && it.m != null && (it.day < firstKey() || gone(it.day, it.m))) return "This time has passed. Choose a new time.";
    if (notCovered(it, me)) { const c = cardInfo(me)!; return `Full price: your ${c.name} covers ${c.people === 1 ? "one person" : c.people + " people"}.`; }
    if (it.day && it.m != null) {
      const same = (x: VisitItem) => !it.pid || !x.pid || x.pid === it.pid, okHz = (x: VisitItem) => x.type === "horizon" && it.type !== "horizon" && it.m! >= x.m! + 90;
      const o = S.find((x) => x !== it && same(x) && !okHz(x) && x.day === it.day && it.m! < x.m + (x.dur || 0) && x.m < it.m! + (it.dur || 0) && (x.m < it.m! || (x.m === it.m && items.indexOf(x) < items.indexOf(it))));
      if (o && it.pid && o.pid) return `Same time as ${o.name}${it.guest ? " for " + it.guest : ""}. Change one of the times.`;
      if (o) return `Same time as ${o.name}. Fine for another guest, ${compact ? "choose who in step 2" : "you choose who at checkout"}.`;
    }
    return "";
  };
  const line = (it: VisitItem) => it.type === "request" ? <span className="t-caption">No charge now</span> : priceLine(priceOf(it, me), it.price);
  const remove = (i: number) => { setEdit(null); setUndo({ it: items[i], i }); visit.remove(i); };
  const dup = (i: number) => {
    const c: VisitItem = JSON.parse(JSON.stringify(items[i]));
    (["day", "m", "place", "col", "colDay", "fast", "addr", "screen", "guest", "auto", "labDay", "labWin"] as const).forEach((k) => delete c[k]);
    c.pid = null; c.key = newKey();
    if (c.type === "session" || c.type === "horizon") { c.day = null; c.m = null; c.when = c.type === "horizon" ? "Date and arrival time chosen at checkout" : "Time chosen at checkout"; }
    visit.insert(i + 1, c); toast(`${c.name} added for another guest. Choose who it is for.`);
  };
  const bookFor = (i: number, v: string) => {
    if (v === "__add") { setFamFor(i); return; }
    items[i].pid = v; noteSex(items[i], v); normFor(people); visit.emit();
  };

  if (!items.length && !undo) return null;
  return (
    <div>
      {undo && (
        <div className="mt-4 flex items-center justify-between gap-3 rounded-[14px] bg-[#F4F7F4] px-4 py-3 font-14">
          <span>{undo.it.name} removed.</span>
          <button type="button" onClick={() => { visit.insert(Math.min(undo.i, visit.items.length), undo.it); setUndo(null); }} className="font-medium text-accentink hover:underline">Undo</button>
        </div>
      )}
      {groups.map(([h, g]) => (
        <div key={h} className="border-b border-black/[.06] py-4 last:border-b-0">
          <h4 className="t-eyebrow text-ink-3">{h}</h4>
          {g.map(({ it, i }) => {
            const n = note(it);
            if (compact) {
              const tm = it.type === "horizon" ? (it.day ? hzWin(it.m!) : "Time at checkout") : it.type === "session" ? (it.day ? label(it.m!) : "Time at checkout") : sub(it);
              return (
                <div key={it.key} className="mt-3 grid grid-cols-[minmax(0,1fr)_auto] gap-x-3">
                  <div className="min-w-0"><p className="font-15 font-medium leading-snug text-ink">{it.name}</p><p className="t-caption">{[tm, it.guest && it.type !== "card" ? it.guest : ""].filter(Boolean).join(" · ")}</p></div>
                  <div className="flex items-start gap-1">{line(it)}<button type="button" onClick={() => remove(i)} aria-label={`Remove ${it.name}`} className="-mt-1.5 grid h-8 w-8 place-items-center rounded-full text-ink-3 hover:bg-brand/10 hover:text-ink"><Close className="h-3.5 w-3.5" /></button></div>
                  {n && <p className="col-span-2 mt-1.5 flex gap-1.5 t-caption text-[#8a5a10]"><InfoCircle className="mt-[2px] h-3.5 w-3.5 shrink-0" />{n}</p>}
                </div>
              );
            }
            const st = sub(it), fa = forable(it), chg = (it.type === "session" || it.type === "horizon") && !!it.day, p = it.pid ? person(it.pid) : null, bad = p ? ineligible(it, p) : "";
            return (
              <div key={it.key} className="mt-3 rounded-[18px] border border-hair-strong p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0"><p className="font-15 font-semibold leading-snug text-ink">{it.name}</p>{st && <p className="mt-0.5 t-caption">{st}</p>}</div>
                  {line(it)}
                </div>
                {fa && (
                  <label className="mt-3 flex items-center gap-3">
                    <span className="shrink-0 t-caption">Book for</span>
                    <select value={it.pid || ""} onChange={(e) => bookFor(i, e.target.value)} aria-label={`Book ${it.name} for`} className="h-10 min-w-0 flex-1 rounded-full border border-hair-strong bg-white px-4 font-14 text-ink outline-none focus:border-accentink">
                      {!it.pid && <option value="" disabled>Choose a guest</option>}
                      {people.map((q) => <option key={q.id} value={q.id}>{q.name}{q.me && q.name !== "You" ? " (you)" : ""}</option>)}
                      <option value="__add">+ Add a family member</option>
                    </select>
                  </label>
                )}
                {it.type === "horizon" && it.id === "children" && <p className="mt-2 t-caption">For children aged 7 to 17, attending with a parent or guardian.</p>}
                {bad && <p className="mt-2 font-13 font-medium text-attention">{bad}. Choose an eligible guest.</p>}
                {n && <p className="mt-2 flex gap-1.5 t-caption text-[#8a5a10]"><InfoCircle className="mt-[2px] h-3.5 w-3.5 shrink-0" />{n}</p>}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                  {fa ? <button type="button" onClick={() => dup(i)} className="inline-flex min-h-9 items-center gap-1 font-14 font-medium text-accentink hover:underline"><Plus className="h-4 w-4" />Add for another guest</button> : <span />}
                  <span className="flex gap-4">
                    {chg && <button type="button" onClick={() => setEdit(edit === i ? null : i)} className="min-h-9 font-14 font-medium text-ink-2 hover:text-ink">{edit === i ? "Keep this time" : "Change"}</button>}
                    <button type="button" onClick={() => remove(i)} className="min-h-9 font-14 font-medium text-ink-2 hover:text-ink">Remove</button>
                  </span>
                </div>
                {edit === i && (
                  <div className="mt-4 border-t border-hair pt-4">
                    {it.type === "horizon"
                      ? <HorizonPicker it={it} others={items.filter((x) => x !== it && x.type === "horizon")} onPick={(day, m, place) => { Object.assign(it, { day, m, place }); colFix(it); it.when = `${dayLabel(day)}, ${hzWin(m)} · place ${place}${it.meal ? " · " + mealTxt(m) : ""}`; setEdit(null); visit.emit(); }} />
                      : <SlotPicker therapy={byId(it.id) ?? { id: it.id, name: it.name, min: it.dur || 30, block: 40 }} day={it.day} self={it} onPick={(day, m) => { Object.assign(it, { day, m }); delete it.auto; it.when = `${dayLabel(day)}, ${label(m)}`; setEdit(null); visit.emit(); }} />}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ))}
      {famFor != null && <FamilyDialog it={items[famFor]} onClose={() => setFamFor(null)} onSaved={(p) => { const it = visit.items[famFor]; if (it) { it.pid = p.id; visit.emit(); } }} />}
    </div>
  );
}
export const HZ_DUR = HZ_MIN;
export const cxx = cx;
