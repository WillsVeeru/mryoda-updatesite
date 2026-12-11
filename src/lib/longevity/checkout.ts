"use client";

/* The checkout's rules (pre-launch checkout.html, review 44), apart from its screens: who the health questions are for,
   the suggested session times, the fasting sample and home collection windows, and every problem that stops a booking,
   in plain words. Steps: 1 sign in, 2 who is coming, 3 date and time, 4 payment. */

import { COL_WINS, DEV_QS, HZ_FREE, LAB_WINS, byId, colTxt, dayLabel, days, gone, hzWin, keyOf, label, mealTxt, screenOf, taken, times, type Answer } from "./data";
import { ageOn, fits, forable, hzTaken, rule, slots, visit, type Person, type VisitItem } from "./store";

export type HQ = Record<string, Record<string, Answer>>;
export interface Addr { flat: string; area: string; pin: string; lat?: number; lng?: number; savedId?: string; label?: string }

export const hzs = () => visit.items.filter((i) => i.type === "horizon");
export const labs = () => visit.items.filter((i) => i.type === "addon");
export const colDayOf = (it: VisitItem) => it.colDay || it.day!;
/* home collection windows on a day: on the Horizon day they end before arrival; today's windows start an hour from now */
export function colWins(it: VisitItem, cd?: string) {
  const d = cd || it.day!, same = d === it.day, now = new Date(), soon = d === keyOf(now) ? now.getHours() * 60 + now.getMinutes() + 60 : -1;
  return COL_WINS.filter((t) => !same || t + 30 <= 480 + (it.m ?? 0)).map((t) => ({ t, off: t <= soon }));
}
export const labPast = (day: string, t: number) => { const now = new Date(); return day === keyOf(now) && t <= now.getHours() * 60 + now.getMinutes() + 60; };
export const LAB = LAB_WINS;
export const hzWhen = (it: VisitItem) => `${dayLabel(it.day!)}, ${hzWin(it.m!)}${it.place ? " · place " + it.place : ""}${it.meal ? " · " + mealTxt(it.m!) : ""}${it.col != null ? " · home collection " + (it.colDay && it.colDay !== it.day ? dayLabel(it.colDay) + ", " : "") + colTxt(it.col) : it.fast === "lounge" ? " · fasting sample at the lounge" : it.fast === "skip" ? " · fasting sample skipped" : ""}`;
export const needAddr = () => hzs().some((h) => h.day && h.place && !h.fast) || labs().length > 0;
export const addrOk = (a: Addr) => !!(a.flat.trim() && a.area.trim() && /^\d{6}$/.test(a.pin.trim()));

/* the Horizon of the person a session is for: only that person's own Horizon limits their session times */
export const ownHz = (it: VisitItem) => hzs().find((h) => h.day && h.pid && h.pid === it.pid) || null;
/* a session waits for its guest's Horizon window before a time is suggested */
export const hzWait = (it: VisitItem) => it.type === "session" && hzs().some((h) => !h.pid || (h.pid === it.pid && !(h.day && h.place)));
/* the first free time for a session: on the guest's own Horizon day from 90 minutes after arrival, else the first open day;
   skips taken slots, the same room in this visit and the guest's own other times */
export function suggest(it: VisitItem, extra: (Partial<VisitItem> & { day: string; m: number })[]) {
  const t = byId(it.id); if (!t) return null;
  const hz = ownHz(it), mine = [...slots().filter((x) => x !== it), ...extra];
  const ds = [...new Set([hz?.day, ...hzs().filter((h) => h.day).map((h) => h.day), ...days(14).map((d) => d.key)].filter(Boolean) as string[])];
  for (const day of ds) for (const s of times(t)) {
    if (hz && hz.day === day && s.m < hz.m! + HZ_FREE) continue;
    if (taken(t.id, day, s.m) || gone(day, s.m) || mine.some((x) => x.unit === it.unit && x.day === day && x.m === s.m)) continue;
    if (mine.some((x) => x.pid === it.pid && x.day === day && x.type !== "horizon" && s.m < x.m + (x.dur || 60) && x.m < s.m + t.min)) continue;
    return { day, m: s.m, dur: t.min };
  }
  return null;
}
/* sessions take the first free time after their guest's Horizon by themselves (auto); Change makes it the guest's own pick.
   Re-placed each time a Horizon moves, so they always fit. Returns true when anything moved. */
let lastSig = "";
export function placeSessions() {
  const S = visit.items.filter((i) => i.type === "session"), extra: (Partial<VisitItem> & { day: string; m: number })[] = [];
  S.forEach((it) => { if (it.auto) { it.day = null; it.m = null; } });
  S.forEach((it) => { if (!it.day && !hzWait(it)) { const x = suggest(it, extra); if (x) { Object.assign(it, { day: x.day, m: x.m, auto: true }); it.when = `${dayLabel(x.day)}, ${label(x.m)}`; extra.push({ pid: it.pid, unit: it.unit, ...x }); } } });
  const sig = JSON.stringify(visit.items.map((i) => [i.day, i.m]));
  if (sig === lastSig) return false;
  lastSig = sig; visit.save(); return true;
}

/* health questions, one set per person with a session (Chaitanya's prototype, 4 Dec) */
export interface HqPerson { key: string; who: string; devs: string[]; qs: string[] }
export const keyFor = (it: VisitItem, meName: string) => (!it.guest || it.guest === meName ? "__me" : it.guest);
export function hqPeople(meName: string): HqPerson[] {
  const out: HqPerson[] = [];
  visit.items.forEach((it) => { if (it.type !== "session" || !DEV_QS[it.id]) return;
    const k = keyFor(it, meName); let p = out.find((x) => x.key === k);
    if (!p) out.push(p = { key: k, who: k === "__me" ? meName || "You" : k, devs: [], qs: [] });
    if (!p.devs.includes(it.id)) p.devs.push(it.id); });
  out.forEach((p) => { p.qs = [...new Set(p.devs.flatMap((d) => DEV_QS[d]))]; });
  return out;
}
export const flagged = (p: HqPerson, HQ: HQ) => p.devs.filter((d) => ["review", "high"].includes(screenOf(d, HQ[p.key])));

/* everything timed, for the clash checks and the confirmation */
export const timed = () => visit.items.filter((it) => it.day && it.m != null).map((it) => ({ who: it.guest, name: it.name, day: it.day!, m: it.m!, dur: it.dur || 0, it }));

/* the problems that belong to step 3 (date and time); the rest are about who is coming */
export const isTime = (t: string) => /^Choose a (date|time|place|home collection window)|was just taken|collection address|fasting sample| has .+ at .+ and .+ at /.test(t);

export function problems({ P, meName, email, myDob, HQ, addr }: { P: Person[]; meName: string; email: string; myDob: string; HQ: HQ; addr: Addr }) {
  const out: string[] = [], items = visit.items, H = hzs(), person = (pid?: string | null) => P.find((p) => p.id === pid) || null;
  items.forEach((it) => { if ((it.type === "session" || it.type === "horizon") && !it.day) out.push(`Choose a ${it.type === "horizon" ? "date, window and place" : "time"} for ${it.name}${it.guest ? " (" + it.guest + ")" : ""}.`); });
  /* a place someone else took meanwhile: only that Horizon's place is cleared, to pick again (7 Dec call) */
  H.forEach((h) => { if (!h.day || !h.place) return; const dup = H.some((x) => x !== h && x.day === h.day && x.m === h.m && x.place === h.place && H.indexOf(x) < H.indexOf(h));
    if (hzTaken(h.day, h.m!).has(h.place) || dup) { out.push(`Place ${h.place} in the ${hzWin(h.m!)} window on ${dayLabel(h.day)} was just taken. Choose another place for ${h.guest || h.name}.`); h.place = null; h.when = hzWhen(h); visit.save(); } });
  H.forEach((h) => { if (h.day && !h.place && !out.some((x) => x.includes("was just taken") && x.includes(h.guest || h.name))) out.push(`Choose a place for ${h.name}${h.guest ? " (" + h.guest + ")" : ""}.`); });
  { const need = [...new Set(H.filter((it) => it.day && it.col == null && !(it.fast === "lounge" && it.m === 0) && it.fast !== "skip").map((it) => it.day!))];
    need.forEach((d) => out.push(`Choose a time for the fasting sample${need.length > 1 ? " for the Horizon on " + dayLabel(d) : ""}, or skip it.`)); }
  if (labs().some((x) => !x.labDay || x.labWin == null)) out.push("Choose a home collection window for the advanced tests.");
  { const seen: Record<string, 1> = {}; items.forEach((it) => { if (!["session", "addon"].includes(it.type) || !it.pid) return; const k = it.type + it.id + it.pid; if (seen[k]) out.push(`${it.name} is listed twice for ${it.guest || "you"}. Choose another guest or remove one.`); seen[k] = 1; }); }
  if (needAddr()) { if (!addr.flat.trim() || !addr.area.trim()) out.push("Add the collection address."); else if (!/^\d{6}$/.test(addr.pin.trim())) out.push("Add a 6-digit PIN code for the collection address."); }
  { const c = items.find((i) => i.type === "card"); if (c && !(c.holders || []).length) out.push(`Choose who the ${c.name} is for.`); }
  if (!meName.trim()) out.push("Add your full name.");
  if (!/\S+@\S+\.\S+/.test(email)) out.push("Add an email address for your confirmation.");
  const Fo = items.filter(forable);
  Fo.forEach((it) => { if (!it.pid) out.push(`Choose who ${it.name} is for.`); });
  const today = new Date().toISOString().slice(0, 10);
  if (Fo.some((it) => it.pid === "me" && rule(it))) { if (!myDob) out.push("Add your date of birth."); else if (myDob > today) out.push("Your date of birth is in the future."); }
  Fo.forEach((it) => { const p = person(it.pid); if (!p) return; const dob = p.me ? myDob : p.dob, r = rule(it); if (!r || !dob || dob > today) return;
    const a = ageOn(dob, it.day); if (a < r[0] || a > r[1]) out.push(`${r[2]}. ${p.me ? "You" : p.name} would be ${a}${it.day ? " on " + dayLabel(it.day) : ""}. Choose an eligible guest.`); });
  Fo.forEach((it) => { const p = person(it.pid); if (p && !fits(it, { ...p, dob: p.me ? myDob : p.dob }) && it.type === "horizon" && p.sex && !out.some((x) => x.startsWith(it.name))) out.push(`${it.name} is for ${it.id === "men" ? "men" : "women"}. Choose an eligible guest.`); });
  const hzBy: Record<string, VisitItem[]> = {}; Fo.filter((it) => it.type === "horizon" && it.pid).forEach((it) => { (hzBy[it.pid!] = hzBy[it.pid!] || []).push(it); });
  Object.values(hzBy).forEach((L) => { if (L.length > 1) out.push(`${L[0].guest || "You"} has ${L.length} Horizons in this visit. Choose another guest for one of them.`); });
  const HP = hqPeople(meName);
  HP.forEach((p) => { const A = HQ[p.key] || {}, left = p.qs.filter((q) => !A[q]).length; if (left) out.push(`Answer the health questions${HP.length > 1 ? " for " + p.who : ""} (${left} left).`); });
  /* the same person cannot be in two places at once; a session from 90 minutes into their own Horizon is fine */
  const T = timed().map((t) => ({ ...t, who: t.it.pid || t.it.guest })), seen = new Set<string>();
  const okLate = (a: (typeof T)[number], b: (typeof T)[number]) => { const [h, o] = a.it.type === "horizon" ? [a, b] : b.it.type === "horizon" ? [b, a] : []; return !!h && o!.it.type !== "horizon" && o!.m >= h.m + HZ_FREE; };
  T.forEach((a, x) => T.forEach((b, y) => { if (y <= x || a.who !== b.who || a.day !== b.day || !(a.m < b.m + b.dur && b.m < a.m + a.dur) || okLate(a, b)) return; const k = a.name + b.name + a.day; if (seen.has(k)) return; seen.add(k);
    out.push(`${a.it.guest || "You"} has ${a.name} at ${label(a.m)} and ${b.name} at ${label(b.m)} on ${dayLabel(a.day)}. Change a time, or choose who each one is for.`); }));
  return out;
}
