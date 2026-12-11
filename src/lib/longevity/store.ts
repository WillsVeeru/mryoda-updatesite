"use client";

/* The Yoda Longevity visit (the pre-launch site's "Your visit" cart), its bookings and the rules that join them.
   Kept in localStorage so the visit follows the guest across pages, like the main Mr Yoda cart (mryoda_cart_v1).
   Front-end stand-in until the booking system is connected: bookings live on this device only, as Mr Yoda orders do.
   People (you and your family) and addresses are the Mr Yoda account's own (context/account.context.tsx). */

import { useSyncExternalStore } from "react";
import { CARDS, HZ_MIN, ARRIVALS, firstKey, gone, hzTakenDemo, keyOf } from "./data";

export type ItemType = "horizon" | "session" | "addon" | "card" | "request";
export interface Screening { id: string; state: string; answers: Record<string, string | undefined> }
export interface VisitItem {
  key: string; // stable id for React lists
  type: ItemType;
  id: string;
  name: string;
  price: number; // the full fee
  when?: string;
  unit?: string; // the room: one booking per room and time
  day?: string | null;
  m?: number | null; // minutes after 8 am
  dur?: number;
  /* Horizon: numbered place 1 to 6 in its window, the meal, and the fasting sample (home window col on colDay, or at the lounge, or skipped) */
  place?: number | null;
  meal?: boolean;
  col?: number;
  colDay?: string;
  fast?: "lounge" | "skip";
  /* who it is for: "me" or a family member id; guest is their name once the booking is made */
  pid?: string | null;
  guest?: string;
  guestDob?: string;
  auto?: boolean; // a session time the checkout suggested by itself
  /* advanced tests: the home collection day and window */
  labDay?: string;
  labWin?: number;
  addr?: string;
  /* requests: the option asked about */
  opt?: string;
  fee?: number | null;
  /* membership card: the people it is for */
  holders?: string[];
  holderNames?: string[];
  screen?: Screening;
}
export interface Booking { ref: string; mobile: string; made: string; items: (VisitItem & { paid: number })[]; total: number; cancelReq?: string; changed?: boolean }

const VISIT_KEY = "mryoda_longevity_visit_v1";
const BOOKINGS_KEY = "mryoda_longevity_bookings_v1";
const load = <T,>(k: string, d: T): T => { try { const v = JSON.parse(localStorage.getItem(k) || "null"); return v ?? d; } catch { return d; } };

let seq = 0;
export const newKey = () => `v${Date.now().toString(36)}${(seq++).toString(36)}`;

/* ---------- the store: one list, mutated in place by the booking steps, then emitted ---------- */
let items: VisitItem[] | null = null;
let version = 0;
const subs = new Set<() => void>();
function read(): VisitItem[] {
  if (items) return items;
  if (typeof window === "undefined") return [];
  items = load<VisitItem[]>(VISIT_KEY, []).map((i) => {
    if (!i.key) i.key = newKey();
    /* a Horizon saved on an old window picks its window again */
    if (i.type === "horizon") { i.dur = HZ_MIN; if (i.m != null && !(ARRIVALS as readonly number[]).includes(i.m)) Object.assign(i, { day: null, m: null, place: null, when: "Date and arrival time chosen at checkout" }); }
    return i;
  });
  return items;
}
function emit() {
  try { localStorage.setItem(VISIT_KEY, JSON.stringify(read())); } catch { /* full or private */ }
  version++;
  subs.forEach((f) => f());
}
if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => { if (e.key === VISIT_KEY) { items = null; version++; subs.forEach((f) => f()); } if (e.key === BOOKINGS_KEY) { version++; subs.forEach((f) => f()); } });
}
const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };

export const visit = {
  get items() { return read(); },
  add(it: Omit<VisitItem, "key">) { read().push({ ...it, key: newKey() } as VisitItem); emit(); },
  insert(i: number, it: VisitItem) { read().splice(i, 0, it); emit(); },
  remove(i: number) { read().splice(i, 1); emit(); },
  clear() { items = []; emit(); },
  /* save after an in-place change (the steps change items directly, as on the pre-launch site) */
  save() { try { localStorage.setItem(VISIT_KEY, JSON.stringify(read())); } catch { /* ignore */ } },
  emit,
};

/* re-render on any visit or booking change; the value is a counter, read the data from `visit` */
export function useVisitVersion() {
  return useSyncExternalStore(subscribe, () => version, () => -1);
}

/* ---------- bookings ---------- */
export const bookings = {
  all(): Booking[] { return typeof window === "undefined" ? [] : load<Booking[]>(BOOKINGS_KEY, []); },
  add(b: Booking) { const a = bookings.all(); a.unshift(b); bookings.save(a); },
  save(list: Booking[]) { try { localStorage.setItem(BOOKINGS_KEY, JSON.stringify(list)); } catch { /* ignore */ } version++; subs.forEach((f) => f()); },
};
export const digits = (phone?: string) => (phone || "").replace(/\D/g, "").slice(-10);

/* places held by other guests in a window: the demo set plus any place in a booking saved on this device. own = a booking's own place, left out */
export function hzTaken(day: string, m: number, own?: { day?: string | null; m?: number | null; place?: number | null }) {
  const t = hzTakenDemo(day, m);
  bookings.all().forEach((b) => !b.cancelReq && b.items.forEach((i) => { if (i.type === "horizon" && i.day === day && i.m === m && i.place) t.add(i.place); }));
  if (own && own.day === day && own.m === m && own.place) t.delete(own.place);
  return t;
}

/* a card in this visit, or one this mobile number bought in the last year (QC 3 Dec) */
export function memberCard(mobile?: string) {
  const mob = digits(mobile); if (!mob) return null;
  const year = 365 * 864e5;
  for (const bk of bookings.all()) {
    if (digits(bk.mobile) !== mob || bk.cancelReq || Date.now() - new Date(bk.made).getTime() > year) continue;
    const c = bk.items.find((i) => i.type === "card");
    if (c) { const until = new Date(new Date(bk.made).getTime() + year); return { ...c, ref: bk.ref, until, untilLabel: until.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) }; }
  }
  return null;
}

/* ---------- prices: cardholders pay half on wellness sessions, never on Horizon; requests carry no charge ---------- */
export interface Me { name: string; mobile?: string }
const cardOf = (me: Me) => read().find((i) => i.type === "card") || memberCard(me.mobile);
export function cardInfo(me: Me) { const c = cardOf(me); if (!c) return null; const k = CARDS.find((x) => x.id === c.id); return { name: c.name, people: k?.people || 1 }; }
/* who gets member prices: the card's named people once chosen; before that you, then guests in order */
export function memberGuests(me: Me) {
  const c = cardInfo(me); if (!c) return [];
  const ci = cardOf(me); if (ci?.holderNames?.length) return ci.holderNames.slice();
  const nm = me.name.trim() || "You", order = [nm];
  read().forEach((x) => { if (x.type !== "session") return; const g = (x.guest || "").trim() || nm; if (!order.includes(g)) order.push(g); });
  return order.slice(0, c.people);
}
export function covered(it: VisitItem, me: Me) {
  if (it.type !== "session" || !cardInfo(me)) return false;
  return memberGuests(me).includes((it.guest || "").trim() || me.name.trim() || "You");
}
export const notCovered = (it: VisitItem, me: Me) => it.type === "session" && !!cardInfo(me) && !covered(it, me);
export const priceOf = (it: VisitItem, me: Me) => (covered(it, me) ? Math.round(it.price / 2) : it.price);
export const total = (me: Me) => read().reduce((a, b) => a + priceOf(b, me), 0);
export const saved = (me: Me) => read().reduce((a, b) => a + (b.price - priceOf(b, me)), 0);

/* everything with a time */
export const slots = () => read().filter((i) => i.day && i.m != null) as (VisitItem & { day: string; m: number })[];
export function issues(atPay = false) {
  const out: string[] = [];
  if (atPay && read().some((i) => (i.type === "session" || i.type === "horizon") && !i.day)) out.push("Choose a date and time for each Horizon and session.");
  if (slots().some((s) => s.day < firstKey() || gone(s.day, s.m))) out.push("Some times in your visit have passed. Choose new times for them.");
  return out;
}

/* ---------- people: you and your family (the Mr Yoda account's members) ---------- */
export type Sex = "m" | "f" | "";
export interface Person { id: string; name: string; sex: Sex; dob: string; me?: boolean; mobile?: string }
export const sexFor = (it?: VisitItem | null): Sex => (it && it.type === "horizon" ? ({ men: "m", women: "f" } as Record<string, Sex>)[it.id] || "" : "");
export const sexLabel = (s: Sex) => ({ m: "Male", f: "Female", "": "" })[s];
export const sexBad = (it: VisitItem | null | undefined, p?: { sex?: Sex } | null) => { const s = sexFor(it); return s && p && p.sex && p.sex !== s ? `${it!.name} is for ${s === "m" ? "men" : "women"}` : ""; };
export const ageOn = (dob: string, day?: string | null) => { const b = new Date(dob + "T00:00:00"), d = day ? new Date(day + "T00:00:00") : new Date(); let a = d.getFullYear() - b.getFullYear(); if (d.getMonth() < b.getMonth() || (d.getMonth() === b.getMonth() && d.getDate() < b.getDate())) a--; return a; };
export const forable = (it: VisitItem) => it.type !== "card" && it.type !== "request";
export function rule(it: VisitItem): [number, number, string] | null {
  if (it.type === "horizon") return it.id === "children" ? [7, 17, `${it.name} is for ages 7 to 17`] : [18, 200, `${it.name} is for adults, 18 and over`];
  if (it.type === "session") return [18, 200, `${it.name} is for adults, 18 and over`];
  return null;
}
export function ineligible(it: VisitItem, p?: { dob?: string; sex?: Sex } | null) { const r = rule(it), a = r && p?.dob ? ageOn(p.dob, it.day) : null; return (a != null && r && (a < r[0] || a > r[1]) ? r[2] : "") || sexBad(it, p); }
/* can this person have this item? The age rule on the visit day; you without a date of birth count as an adult */
export function fits(it: VisitItem, p: Person) { if (sexBad(it, p)) return false; const r = rule(it); if (!r) return true; if (!p.dob) return p.me ? r[0] >= 18 : true; const a = ageOn(p.dob, it.day); return a >= r[0] && a <= r[1]; }
/* fill in who each item is for, so most families never choose (7 Dec): a Horizon goes to the only person of the right age without one
   (Men / Women start with you); sessions and tests start with you */
export function normFor(P: Person[]) {
  const used = new Set<string>(), person = (pid?: string | null) => P.find((p) => p.id === pid) || null;
  read().forEach((it) => { if (it.pid && !person(it.pid)) it.pid = null; if (it.type === "horizon" && it.pid) used.add(it.pid); });
  read().forEach((it) => {
    if (!forable(it)) return;
    if (it.type === "horizon" && !it.pid) {
      const sx = sexFor(it);
      const c = P.filter((p) => !used.has(p.id) && fits(it, p) && (it.id === "children" ? !p.me : p.me ? !p.sex || p.sex === sx : p.sex === sx));
      const pick = c.find((p) => p.me) || (c.length === 1 ? c[0] : null);
      it.pid = pick ? pick.id : null; if (pick) used.add(pick.id);
    } else if (it.pid === undefined) it.pid = "me";
    const p = person(it.pid); it.guest = p ? p.name : "";
  });
}
/* the fasting sample is on the Horizon day or an earlier one, never later; called after a Horizon moves (8 Dec call) */
export function colFix(it: VisitItem) {
  if (it.colDay && it.day && it.colDay >= it.day) { if (it.colDay > it.day) delete it.col; delete it.colDay; }
  if (it.col != null && !it.colDay && it.m != null && it.col + 30 > 480 + it.m) delete it.col;
  if (it.m !== 0 && it.fast === "lounge") delete it.fast;
}
export const todayKey = () => keyOf(new Date());

/* ---------- the old Mr Yoda cart lines for the lounge (23 Nov booking: "lounge:horizon-men", "lounge:horizon-women") ----------
   A stale cart or an old "?add=lounge:..." link puts that Horizon in the visit instead; returns true when it did. */
export function addHorizon(h: { id: string; name: string; price: number }) {
  visit.add({ type: "horizon", id: h.id, unit: "horizon", name: h.name, price: h.price, day: null, m: null, dur: HZ_MIN, meal: true, when: "Date and arrival time chosen at checkout" });
}
export function fromLounge(catalogId: string, plans: readonly { id: string; name: string; price: number }[]) {
  const m = /^lounge:horizon-(men|women|children)$/.exec(catalogId); if (!m) return false;
  const h = plans.find((x) => x.id === m[1]); if (!h) return false;
  if (!read().some((i) => i.type === "horizon" && i.id === h.id)) addHorizon(h);
  return true;
}
