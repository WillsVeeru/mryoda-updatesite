"use client";

/* Checkout step 3, "Date and time" (pre-launch review 32 and later): each Horizon's window and place (one window for everyone,
   or one each), session times (suggested after the guest's Horizon), the complimentary meal, the fasting blood sample
   (home on the Horizon day or earlier, at the lounge for the 8:00 window, or skipped), the advanced tests' home collection
   window, and the collection address (a saved Mr Yoda address, or a new one pinned on the map). */

import { Fragment, useEffect, useState } from "react";
import { Check, InfoCircle } from "@/components/marketing/ui";
import { HZ_MIN, byId, colTxt, dayLabel, days, hzWin, label, labTxt } from "@/lib/longevity/data";
import { colFix, hzTaken, useVisitVersion, visit, type VisitItem } from "@/lib/longevity/store";
import { LAB, addrOk, colDayOf, colWins, hzWait, hzWhen, hzs, labPast, labs, needAddr, ownHz, placeSessions, type Addr } from "@/lib/longevity/checkout";
import { FIELD, FLABEL } from "./FamilyDialog";
import { MapPick } from "./MapPick";
import { usePeople } from "./usePeople";
import { SUBH } from "./StepWho";
import { Chip, DayStrip, HorizonPicker, LINKBTN, Note, SlotPicker, cx } from "./ui";

export interface SavedAddr { id: string; label: string; flat: string; area: string; pin: string }
const ROW = "rounded-[18px] border border-hair-strong bg-white px-5 py-4";
const TIME = (on: boolean, off?: boolean) => cx("min-h-11 rounded-full border px-3 font-14 font-medium tabular-nums transition-colors",
  on ? "border-accentink bg-accentink text-white" : off ? "cursor-not-allowed border-transparent bg-[#F4F7F4] text-muted-2 line-through" : "border-hair-strong bg-white text-ink hover:bg-[#ecf7ee]");

export function StepTime({ addr, setAddr, saved, err, onContinue }: { addr: Addr; setAddr: (a: Addr) => void; saved: SavedAddr[]; err: string[]; onContinue: () => void }) {
  const v = useVisitVersion();
  const { person, meName } = usePeople();
  const items = visit.items, H = hzs(), S = items.filter((i) => i.type === "session");
  const [open, setOpen] = useState<string | null>(() => H.find((h) => !h.day)?.key ?? null);
  const [tmode, setTmode] = useState<"all" | "each" | null>(null);
  const [moveNote, setMoveNote] = useState<{ key: string; t: string } | null>(null);
  const [labDaySel, setLabDay] = useState<string | null>(null);
  /* the address form stays open until Done, so it never folds away mid-typing */
  const [editAddr, setEditAddr] = useState(() => !addrOk(addr));

  /* sessions take the first free time after their guest's Horizon; again whenever a Horizon moves */
  useEffect(() => { if (placeSessions()) visit.emit(); }, [v]);

  const whoOf = (it: VisitItem) => { const p = person(it.pid); return p ? (p.me ? meName || "You" : p.name) : it.guest || "You"; };
  const many = new Set([...H, ...S].map(whoOf)).size > 1;
  const allSame = H.length > 1 && H.every((h) => h.day && h.place && h.day === H[0].day && h.m === H[0].m);
  const mode = H.length < 2 ? null : tmode ?? (H.some((h) => h.day) && !allSame ? "each" : "all");
  const oneWin = mode === "all";
  const openKey = oneWin && open && H.some((h) => h.key === open) ? H[0].key : open;

  const setHz = (x: VisitItem, day: string, m: number, place: number | null) => { Object.assign(x, { day, m, place }); colFix(x); if (x.m === 0 && x.col == null && !x.fast) x.fast = "lounge"; x.when = hzWhen(x); };
  const done = () => { setOpen(null); visit.emit(); };

  const row = ({ it, title, sub, set, note }: { it: VisitItem; title: React.ReactNode; sub: string; set: boolean; note?: string }) => {
    const on = openKey === it.key;
    return (
      <div className={ROW} data-row={it.key}>
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0"><p className="t-label">{title}</p><p className={cx("t-caption", set && "text-accentink")}>{sub}</p>{note && <p className="mt-1 t-caption">{note}</p>}</div>
          <button type="button" aria-expanded={on} onClick={() => { setMoveNote(null); setOpen(on ? null : it.key); }} className={cx("min-h-10 shrink-0 px-5 font-14", on || set ? "btn-secondary" : "btn-primary btn-deep")}>{on ? "Close" : set ? "Change" : "Choose"}</button>
        </div>
        {on && (
          <div className="mt-5 border-t border-hair pt-5">
            {moveNote?.key === it.key && <Note tone="warn" className="mb-4">{moveNote.t}</Note>}
            {it.type === "horizon" ? hzPick(it) : (
              <SlotPicker therapy={byId(it.id)!} day={it.day || ownHz(it)?.day} self={it} hz={ownHz(it)} onPick={(day, m) => { Object.assign(it, { day, m }); delete it.auto; it.when = `${dayLabel(day)}, ${label(m)}`; done(); }} />
            )}
          </div>
        )}
      </div>
    );
  };

  /* the family row's Change moves everyone in that window together, to the free places of the new window (8 Dec call) */
  const hzPick = (it: VisitItem) => {
    const group = oneWin && it === H[0], others = H.filter((x) => x !== it);
    return (
      <HorizonPicker it={it} others={group ? [] : others} group={group ? H.length : 0}
        onPick={(day, m, place, places) => {
          setHz(it, day, m, place);
          const left: VisitItem[] = [];
          if (group) {
            const used = new Set<number>([place]), tk = hzTaken(day, m);
            others.forEach((x, k) => { const f = places?.[k + 1] || [1, 2, 3, 4, 5, 6].find((n) => !tk.has(n) && !used.has(n)); if (f) { used.add(f); setHz(x, day, m, f); } else { left.push(x); Object.assign(x, { day: null, m: null, place: null }); delete x.col; x.when = "Date and arrival time chosen at checkout"; } });
          }
          done();
          if (left.length) { const n = others.length + 1 - left.length; setMoveNote({ key: left[0].key, t: `The ${hzWin(m)} window on ${dayLabel(day)} had places for ${n} of your ${others.length + 1} guests. Choose a window for ${left.map(whoOf).join(" and ")}.` }); setTmode("each"); setOpen(left[0].key); }
        }}
        onAll={group ? null : (day, m, places) => { setHz(it, day, m, places[0]); others.filter((x) => !x.day).forEach((x, k) => setHz(x, day, m, places[k + 1])); done(); }} />
    );
  };

  /* fasting blood sample: one home visit per Horizon day for everyone that day */
  const byDay: Record<string, VisitItem[]> = {};
  H.forEach((h) => { if (h.day && h.place) (byDay[h.day] = byDay[h.day] || []).push(h); });
  const dayKeys = Object.keys(byDay).sort();
  const colSet = (d: string, f: (h: VisitItem) => void) => { byDay[d].forEach((h) => { f(h); h.when = hzWhen(h); }); visit.emit(); };
  const colRow = (d: string, list: VisitItem[]) => {
    const first = list.reduce((a, b) => (b.m! < a.m! ? b : a)), early = list.every((h) => h.m === 0);
    const cd = list.every((h) => colDayOf(h) === colDayOf(list[0])) ? colDayOf(list[0]) : d, W = colWins(first, cd), ds = days(14).filter((x) => x.key <= d);
    const cur = list.every((h) => h.col === list[0].col) ? list[0].col ?? null : null, lounge = list.every((h) => h.fast === "lounge"), skip = list.every((h) => h.fast === "skip");
    const head = <><h3 className={SUBH}>Fasting blood sample{dayKeys.length > 1 ? ` · Horizon on ${dayLabel(d)}` : ""}</h3><p className="-mt-2 mb-3 t-caption">{skip ? "Skipped" : `${list.length > 1 ? "One home visit for everyone, on" : "Collected at home on"} your Horizon day or any day before it${early ? ", or at the lounge when you arrive" : ""}.`}</p></>;
    if (skip) return <div>{head}<Note tone="warn">Some results need the fasting sample, so they will not be in your report. <button type="button" className={LINKBTN} onClick={() => colSet(d, (h) => { if (h.m === 0) h.fast = "lounge"; else delete h.fast; })}>Add it back</button></Note></div>;
    const sum = cur != null ? `Home collection on ${dayLabel(cd)}, ${colTxt(cur)}` : lounge ? `At the lounge on ${dayLabel(d)}, when your Horizon starts` : "";
    return (
      <div>
        {head}
        <div className={cx(ROW, "grid grid-cols-[minmax(0,1fr)] gap-4")}>
          <p className="font-14 font-semibold">Collection day</p>
          <DayStrip list={ds} value={cd} label="Collection day" onChange={(k) => colSet(d, (h) => { if (k === d) delete h.colDay; else h.colDay = k; if (h.fast === "lounge" && k !== d) delete h.fast; if (h.col != null && k === d && h.col + 30 > 480 + h.m!) delete h.col; })} />
          <p className="font-14 font-semibold">{dayLabel(cd)}{cd === d ? ", your Horizon day" : ""}</p>
          {W.length || (early && cd === d) ? (
            <div className="grid grid-cols-3 gap-2 max-[600px]:grid-cols-2">
              {early && cd === d && <button type="button" aria-pressed={lounge} onClick={() => colSet(d, (h) => { h.fast = "lounge"; delete h.col; delete h.colDay; })} className={TIME(lounge)}>At the lounge</button>}
              {W.map((w) => <button key={w.t} type="button" disabled={w.off} aria-pressed={cur === w.t} onClick={() => colSet(d, (h) => { h.col = w.t; delete h.fast; })} className={TIME(cur === w.t, w.off)}>{colTxt(w.t)}</button>)}
            </div>
          ) : <p className="t-caption">No home collection window before this arrival time. Choose an earlier day.</p>}
          {sum && <p className="flex items-center gap-2 font-14 text-accentink"><Check className="h-4 w-4" />{sum}</p>}
        </div>
        <button type="button" className={cx(LINKBTN, "mt-2")} onClick={() => colSet(d, (h) => { h.fast = "skip"; delete h.col; delete h.colDay; })}>Skip the fasting sample</button>
      </div>
    );
  };

  /* advanced tests: one home collection for everyone's tests, a preferred 2-hour window */
  const L = labs();
  const labCur = L.length && L.every((x) => x.labDay === L[0].labDay && x.labWin === L[0].labWin) ? L[0] : null;
  const labDay = labDaySel || labCur?.labDay || H.find((h) => h.day && h.place)?.day || days(14)[0].key;

  /* the collection address: a saved Mr Yoda address, or a new one pinned on the map */
  const savedOk = saved.filter((x) => addrOk(x));
  const showForm = !addrOk(addr) || editAddr;

  return (
    <div>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-2.5">
        {mode && (
          <div role="radiogroup" aria-label="Horizon times" className="mb-2 flex flex-wrap gap-2">
            {([["all", "Same time for everyone"], ["each", "Separate times"]] as const).map(([k, t]) => <Chip key={k} role="radio" aria-checked={mode === k} on={mode === k} onClick={() => { if (mode === k) return; setTmode(k); setMoveNote(null); setOpen(k === "all" && !allSame ? H[0].key : null); }}>{t}</Chip>)}
          </div>
        )}
        {oneWin
          ? row({ it: H[0], title: <>Horizon <span className="font-normal text-ink-3">· {H.map(whoOf).join(", ")}</span></>, sub: allSame ? `${dayLabel(H[0].day!)}, ${hzWin(H[0].m!)}` : `Choose one window for all ${H.length}`, set: allSame })
          : H.map((it) => { const ok = !!(it.day && it.place); return <Fragment key={it.key}>{row({ it, title: <>{it.name}{many && <span className="font-normal text-ink-3"> · {whoOf(it)}</span>}</>, sub: ok ? `${dayLabel(it.day!)}, ${hzWin(it.m!)} · place ${it.place}` : it.day ? "Choose a place" : "Choose a window", set: ok })}</Fragment>; })}
        {S.map((it) => { const h = ownHz(it), inHz = !!h && it.day === h.day && it.m! < h.m! + HZ_MIN;
          return <Fragment key={it.key}>{row({ it, title: <>{it.name}{many && <span className="font-normal text-ink-3"> · {whoOf(it)}</span>}</>, sub: it.day ? `${dayLabel(it.day)}, ${label(it.m!)}${it.auto ? " · suggested" : ""}` : hzWait(it) ? "Set after the Horizon window" : "Choose a time", set: !!it.day, note: inHz ? `During ${h!.name}: any pending tests and the consultation follow this session.` : undefined })}</Fragment>; })}
      </div>

      {H.some((h) => h.day) && (
        <label className="mt-4 flex min-h-11 cursor-pointer items-center gap-3 font-15">
          <input type="checkbox" className="h-5 w-5 accent-[#08711F]" checked={H.every((h) => h.meal)} onChange={(e) => { H.forEach((h) => { h.meal = e.target.checked; if (h.day) h.when = hzWhen(h); }); visit.emit(); }} />
          Complimentary meal after the Horizon
        </label>
      )}

      {dayKeys.map((d) => <Fragment key={d}>{colRow(d, byDay[d])}</Fragment>)}

      {L.length > 0 && (
        <div>
          <h3 className={SUBH}>Advanced tests · home collection</h3>
          <p className="-mt-2 mb-3 t-caption">{L.map((x) => x.name).join(", ")}{many ? " · " + [...new Set(L.map(whoOf))].join(", ") : ""}</p>
          <div className={cx(ROW, "grid grid-cols-[minmax(0,1fr)] gap-4")}>
            <DayStrip value={labDay} onChange={setLabDay} label="Collection day for the advanced tests" />
            {/* two-hour windows are too long for two columns on narrow phones: one column there, no mid-time wrap */}
            <div className="grid grid-cols-3 gap-2 max-[600px]:grid-cols-2 max-[440px]:grid-cols-1">
              {LAB.map((t) => { const on = labCur?.labDay === labDay && labCur?.labWin === t, off = labPast(labDay, t);
                return <button key={t} type="button" disabled={off} aria-pressed={on} onClick={() => { L.forEach((it) => { it.labDay = labDay; it.labWin = t; it.when = `${dayLabel(labDay)}, ${labTxt(t)} · home collection`; }); visit.emit(); }} className={TIME(on, off)}>{labTxt(t)}</button>; })}
            </div>
            <p className="t-caption">Preferred window. Mr Yoda confirms the exact time after booking.</p>
          </div>
        </div>
      )}

      {needAddr() && (
        <div>
          <h3 className={SUBH}>{!addr.savedId && savedOk.length > 0 && showForm ? "New collection address" : "Collection address"}</h3>
          {savedOk.length > 0 && (
            <div className="mb-3 max-w-[520px]">
              <label htmlFor="ad-sel" className={FLABEL}>Saved addresses</label>
              <select id="ad-sel" className={FIELD} value={addr.savedId || "__new"} onChange={(e) => { const x = savedOk.find((s) => s.id === e.target.value); setEditAddr(!x);
                setAddr(x ? { flat: x.flat, area: x.area, pin: x.pin, savedId: x.id, label: x.label } : { flat: "", area: "", pin: "" }); }}>
                {savedOk.map((x) => <option key={x.id} value={x.id}>{x.label || "Home"}: {x.flat}, {x.area}</option>)}
                <option value="__new">Add a new address</option>
              </select>
            </div>
          )}
          {!showForm ? (
            <div className="flex items-center justify-between gap-4 rounded-[18px] border border-hair-strong bg-white px-5 py-4">
              <div className="min-w-0"><p className="t-label">{addr.flat}</p><p className="t-caption">{addr.area}, Hyderabad {addr.pin}{addr.lat ? " · pinned on the map" : ""}</p></div>
              <button type="button" onClick={() => setEditAddr(true)} className="font-14 font-medium text-accentink hover:underline">Edit</button>
            </div>
          ) : (
            <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
              <p className="t-caption">Hyderabad only. Pin your building on the map, then add the flat number.</p>
              <MapPick start={addr.lat ? addr : null} onPick={(r) => setAddr({ ...addr, lat: r.lat, lng: r.lng, ...(r.area ? { area: r.area } : {}), ...(r.pin ? { pin: r.pin } : {}), savedId: undefined })} />
              <div><label htmlFor="ad-fl" className={FLABEL}>Flat, building and street</label><input id="ad-fl" autoComplete="address-line1" placeholder="Flat 402, Lake View Apartments, Road 12" value={addr.flat} onChange={(e) => setAddr({ ...addr, flat: e.target.value, savedId: undefined })} className={FIELD} /></div>
              <div className="grid grid-cols-[1.6fr_1fr] gap-4 max-[600px]:grid-cols-1">
                <div><label htmlFor="ad-ar" className={FLABEL}>Area or locality</label><input id="ad-ar" autoComplete="address-line2" value={addr.area} onChange={(e) => setAddr({ ...addr, area: e.target.value, savedId: undefined })} className={FIELD} /></div>
                <div><label htmlFor="ad-pin" className={FLABEL}>PIN code</label><input id="ad-pin" inputMode="numeric" maxLength={6} autoComplete="postal-code" value={addr.pin} onChange={(e) => setAddr({ ...addr, pin: e.target.value.replace(/\D/g, ""), savedId: undefined })} className={FIELD} /></div>
              </div>
              {editAddr && addrOk(addr) && <button type="button" onClick={() => setEditAddr(false)} className="justify-self-start font-14 font-medium text-accentink hover:underline">Done</button>}
            </div>
          )}
        </div>
      )}

      {err.length > 0 && <div role="alert" className="mt-6 grid gap-1.5 rounded-[16px] bg-attention-tint px-5 py-4 font-14 font-medium text-attention">{err.map((t) => <p key={t} className="flex gap-2"><InfoCircle className="mt-[2px] h-4 w-4 shrink-0" />{t}</p>)}</div>}
      <button type="button" onClick={onContinue} className="btn-primary btn-deep mt-8 min-h-12 px-8">Continue</button>
    </div>
  );
}
