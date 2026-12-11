"use client";

import { useState } from "react";
import { useAccount } from "@/context/account.context";

/* USA membership checkout steps (call of 6 Nov 2026, Charan):
   1. Who is being tested: the account holder or a family member, who may live somewhere else ("book from
      New York for a Dallas address": any address we serve).
   2. Collection: at home through Getlabs, which returns 2-hour arrival windows (5-7, 6-8, 7-9 ... up to 2 pm),
      or at one of our two Dallas-area locations. Specialist panels ship a kit to the address instead.
   3. Payment through Stripe: credit / debit card, plus Google Pay and Apple Pay quick checkout.
   Demo: every valid ZIP is covered and the windows below are generated; the backend swaps in the Getlabs
   availability API and Stripe. */

const INK = "#1C1E1C";
const INK3 = "#5B655F";
export const US_CARD = "rounded-[32px] border border-[#E3E8E1] bg-white";
const FIELD = "mt-1.5 w-full rounded-[14px] border border-[#D9DED8] bg-white px-4 py-3 font-15 text-[#1C1E1C] outline-none transition-colors placeholder:text-[#8A938D] focus:border-[#35B34A]";
const LABEL = "block font-14 font-medium text-[#1C1E1C]";
const pill = (on: boolean) => `rounded-[16px] border px-4 py-3 text-left font-15 transition-colors ${on ? "border-[1.5px] border-[#35B34A] bg-[#F2FAF3]" : "border-[#E3E8E1] bg-white hover:bg-[#FAFBF9]"}`;

export const US_LABS = [
  { id: "carrollton", name: "Mr Yoda Carrollton", line: "Carrollton, TX", hours: "Mon-Sat · 6 am-2 pm" },
  { id: "irving", name: "Mr Yoda Irving", line: "Irving, TX", hours: "Mon-Sat · 6 am-2 pm" },
] as const;
/* Getlabs-style 2-hour arrival windows, starting on the hour from 5 am, last one 12-2 pm */
export const WINDOWS = [5, 6, 7, 8, 9, 10, 11, 12].map((h) => ({ id: `w${h}`, start: h, label: `${fmtHour(h)} - ${fmtHour(h + 2)}` }));
function fmtHour(h: number) { const ap = h >= 12 ? "pm" : "am"; const v = h % 12 || 12; return `${v} ${ap}`; }
const dayLabel = (d: Date) => d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
function nextDays(n: number) {
  const out: Date[] = []; const d = new Date(); d.setHours(0, 0, 0, 0);
  while (out.length < n) { d.setDate(d.getDate() + 1); if (d.getDay() !== 0) out.push(new Date(d)); }
  return out;
}

export type UsaBooking = {
  memberId: string;
  mode: "home" | "lab";
  line1: string; city: string; state: string; zip: string;
  labId: string;
  date: string; // YYYY-MM-DD
  windowId: string;
};
export const emptyBooking = (memberId = ""): UsaBooking => ({ memberId, mode: "home", line1: "", city: "", state: "", zip: "", labId: "", date: "", windowId: "" });
const zipOk = (z: string) => /^\d{5}$/.test(z.trim());
const addressOk = (b: UsaBooking) => Boolean(b.line1.trim() && b.city.trim() && b.state.trim() && zipOk(b.zip));

/* what is still missing, in the order the steps read; "" when the booking is complete */
export function bookingGap(b: UsaBooking, kit: boolean): string {
  if (!b.memberId) return "Choose who is being tested.";
  if (kit) return addressOk(b) ? "" : "Enter the address to ship the kit to.";
  if (b.mode === "home" && !addressOk(b)) return "Enter the collection address, with a 5-digit ZIP.";
  if (b.mode === "lab" && !b.labId) return "Choose a location.";
  if (!b.date || !b.windowId) return "Choose a day and arrival window.";
  const window = WINDOWS.find(w => w.id === b.windowId);
  if (!window || (b.mode === "lab" && window.start < 6)) return "Choose an arrival window within the lab opening hours.";
  if (b.date < new Date().toLocaleDateString("en-CA") || new Date(`${b.date}T12:00:00`).getDay() === 0) return "Choose an available collection day.";
  return "";
}
export function bookingSummary(b: UsaBooking, kit: boolean): string {
  const where = kit || b.mode === "home" ? `${b.line1.trim()}, ${b.city.trim()}, ${b.state.trim()} ${b.zip.trim()}` : US_LABS.find((l) => l.id === b.labId)?.name ?? "";
  if (kit) return `Kit ships to ${where}`;
  const w = WINDOWS.find((x) => x.id === b.windowId);
  const d = b.date ? dayLabel(new Date(`${b.date}T12:00:00`)) : "";
  return `${b.mode === "home" ? "Home visit" : "Lab visit"} · ${d}, ${w?.label ?? ""} · ${where}`;
}

function Step({ n, title, sub, children }: { n: number; title: string; sub?: string; children: React.ReactNode }) {
  return (
    /* phones: no card around the step, so its option boxes are not cards in a card (house rule) */
    <section className={`${US_CARD} p-5 max-[600px]:rounded-none max-[600px]:border-0 max-[600px]:border-t max-[600px]:border-[#E3E8E1] max-[600px]:bg-transparent max-[600px]:px-0 max-[600px]:pb-2 max-[600px]:pt-6`} aria-labelledby={`us-step-${n}`}>
      <div className="flex items-center gap-3">
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#0D382B] font-14 font-semibold text-white">{n}</span>
        <h3 id={`us-step-${n}`} className="font-18 font-semibold" style={{ color: INK }}>{title}</h3>
      </div>
      {sub && <p className="mt-2 font-14" style={{ color: INK3 }}>{sub}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

/* Several people on one membership checkout (user, 6 Nov 2026: "adding a family member should increase the price"):
   each person ticked gets their own membership and their own visit 1, at their own address if they live elsewhere.
   `multi` turns step 1 into a multi-select and adds a person switcher to step 2; `value` is the open person's visit. */
export type UsaMulti = { unavailable?: string[]; people: string[]; active: string; onToggle: (id: string) => void; onActive: (id: string) => void; priceEach: string };
/* `draw` = a one-off blood draw that is not a membership visit (Yodaara's panel or FRAT, 11 Nov 2026): the same
   booking, worded for one appointment */
export function UsaWhoAndWhere({ kit, value, onChange, multi, draw = false }: { kit: boolean; value: UsaBooking; onChange: (b: UsaBooking) => void; multi?: UsaMulti; draw?: boolean }) {
  const { members, addMember } = useAccount();
  const [adding, setAdding] = useState(false);
  const [np, setNp] = useState({ first: "", last: "", relation: "Spouse", dob: "", sex: "" as "" | "Female" | "Male" });
  const [npErr, setNpErr] = useState("");
  const set = (patch: Partial<UsaBooking>) => onChange({ ...value, ...patch });
  const days = nextDays(6);
  const saveNew = () => {
    if (!np.first.trim() || !np.last.trim()) return setNpErr("Enter their first and last name as on their ID.");
    if (!np.dob) return setNpErr("Enter their date of birth.");
    const birth = new Date(`${np.dob}T12:00:00`);
    if (!Number.isFinite(birth.getTime()) || np.dob > new Date().toLocaleDateString("en-CA")) return setNpErr("Enter a valid date of birth that is not in the future.");
    if (!np.sex) return setNpErr("Choose their biological sex.");
    const age = String(Math.floor((Date.now() - Date.parse(np.dob)) / 31557600000));
    const m = addMember({ name: `${np.first.trim()} ${np.last.trim()}`, relation: np.relation, age, dob: np.dob, gender: np.sex });
    if (multi) multi.onToggle(m.id); else set({ memberId: m.id });
    setAdding(false); setNpErr(""); setNp({ first: "", last: "", relation: "Spouse", dob: "", sex: "" });
  };

  return (
    <>
      <Step n={1} title="Who is being tested?" sub={multi ? `Tick everyone joining. Each person gets their own membership with two visits, ${multi.priceEach} per person. Family members can live anywhere we collect.` : kit ? "Each kit is for one person. Family members can live anywhere we ship." : draw ? "Choose who the sample is from. Family members can live anywhere we collect." : "The membership is for one person. Family members can live anywhere we collect."}>
        <div className="grid gap-2.5">
          {members.map((m) => (
            <button key={m.id} disabled={multi?.unavailable?.includes(m.id)} type="button" role={multi ? "checkbox" : undefined} aria-checked={multi ? multi.people.includes(m.id) : undefined} aria-pressed={multi ? undefined : value.memberId === m.id} onClick={() => (multi ? multi.onToggle(m.id) : set({ memberId: m.id }))} className={`${pill(multi ? multi.people.includes(m.id) : value.memberId === m.id)} ${multi ? "relative pr-12" : ""}`}>
              {multi && <span aria-hidden className={`absolute right-4 top-1/2 grid h-5 w-5 -translate-y-1/2 place-items-center rounded-[6px] border ${multi.people.includes(m.id) ? "border-[#278436] bg-[#278436] text-white" : "border-[#C9D1C8] bg-white"}`}>{multi.people.includes(m.id) && <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 10.5l3.2 3.2L15 7" /></svg>}</span>}
              <span className="block font-16 font-semibold" style={{ color: INK }}>{m.relation === "Myself" ? `${m.name} (you)` : m.name}</span>
              <span className="block font-14" style={{ color: INK3 }}>{multi?.unavailable?.includes(m.id) ? "Membership active" : [m.relation === "Myself" ? null : m.relation, m.age ? `${m.age} yrs` : null, m.gender].filter(Boolean).join(" · ") || "Account holder"}</span>
            </button>
          ))}
          {!adding ? (
            <button type="button" onClick={() => setAdding(true)} className="rounded-[16px] border border-dashed border-[#C9D1C8] px-4 py-3 text-left font-15 font-medium text-[#0D382B] hover:bg-[#FAFBF9]">+ Add a family member</button>
          ) : (
            <div className="grid gap-3 rounded-[16px] border border-[#E3E8E1] p-4">
              <div className="grid grid-cols-2 gap-3 max-[420px]:grid-cols-1">
                <label className={LABEL}>First name<input value={np.first} onChange={(e) => setNp({ ...np, first: e.target.value })} className={FIELD} /></label>
                <label className={LABEL}>Last name<input value={np.last} onChange={(e) => setNp({ ...np, last: e.target.value })} className={FIELD} /></label>
              </div>
              <div className="grid grid-cols-2 gap-3 max-[420px]:grid-cols-1">
                <label className={LABEL}>Relation
                  <select value={np.relation} onChange={(e) => setNp({ ...np, relation: e.target.value })} className={FIELD}>
                    {["Spouse", "Parent", "Child", "Sibling", "Other"].map((r) => <option key={r}>{r}</option>)}
                  </select>
                </label>
                <label className={LABEL}>Date of birth<input type="date" value={np.dob} max={new Date().toISOString().slice(0, 10)} onChange={(e) => setNp({ ...np, dob: e.target.value })} className={FIELD} /></label>
              </div>
              <div className="flex gap-3" role="radiogroup" aria-label="Biological sex">
                {(["Female", "Male"] as const).map((v) => <button key={v} type="button" role="radio" aria-checked={np.sex === v} onClick={() => setNp({ ...np, sex: v })} className={`flex-1 ${pill(np.sex === v)} text-center`}>{v}</button>)}
              </div>
              {npErr && <p className="font-14 text-[#B3261E]">{npErr}</p>}
              <div className="flex gap-3">
                <button type="button" onClick={saveNew} className="h-11 flex-1 rounded-full bg-[#0D382B] font-15 font-semibold text-white">Add person</button>
                <button type="button" onClick={() => { setAdding(false); setNpErr(""); }} className="h-11 flex-1 rounded-full border border-[#E3E8E1] font-15 font-semibold" style={{ color: INK }}>Cancel</button>
              </div>
            </div>
          )}
        </div>
      </Step>

      <Step n={2} title={kit ? "Where should we send the kit?" : draw ? "Where and when" : "Visit 1: where and when"} sub={kit ? "We ship the collection kit to this address. Results arrive in MyHealth." : draw ? "A phlebotomist comes to you in a 2-hour window, or visit one of our Dallas-area labs." : "Results in 24-48 hours after your sample reaches our lab. Book visit 2 in MyHealth, 3-6 months later."}>
        {multi && multi.people.length === 0 && <p role="status" className="font-14" style={{ color: INK3 }}>Select at least one person above to enter their visit details.</p>}
        <fieldset disabled={Boolean(multi && multi.people.length === 0)} className={multi && multi.people.length === 0 ? "mt-4 opacity-50" : ""}>
        <legend className="sr-only">{members.find((m) => m.id === value.memberId)?.name ?? "Recipient"}: {kit ? "Kit address" : "Visit details"}</legend>
        {multi && multi.people.length > 1 && (
          <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Visit details for">
            {multi.people.map((id) => {
              const m = members.find((x) => x.id === id); const on = multi.active === id;
              return <button key={id} type="button" aria-pressed={on} aria-label={`Visit details for ${m?.name ?? "person"}`} onClick={() => multi.onActive(id)} className={`rounded-full border px-4 py-2 font-14 ${on ? "border-[#0D382B] bg-[#0D382B] font-semibold text-white" : "border-[#E3E8E1] bg-white"}`} style={on ? undefined : { color: INK }}>{m?.name ?? "Person"}</button>;
            })}
          </div>
        )}
        {multi && multi.people.length > 0 && <p className="mb-3 font-14 font-medium" style={{ color: INK }}>Visit for {members.find((m) => m.id === value.memberId)?.name}</p>}
        {!kit && (
          <div className="grid grid-cols-2 gap-2.5">
            <button type="button" aria-pressed={value.mode === "home"} onClick={() => set({ mode: "home", windowId: "" })} className={pill(value.mode === "home")}>
              <span className="block font-16 font-semibold" style={{ color: INK }}>At home</span>
              <span className="block font-14" style={{ color: INK3 }}>A phlebotomist comes to you</span>
            </button>
            <button type="button" aria-pressed={value.mode === "lab"} onClick={() => set({ mode: "lab", windowId: "" })} className={pill(value.mode === "lab")}>
              <span className="block font-16 font-semibold" style={{ color: INK }}>At a lab</span>
              <span className="block font-14" style={{ color: INK3 }}>Dallas area, 2 locations</span>
            </button>
          </div>
        )}
        {(kit || value.mode === "home") && (
          <div className={`grid gap-3 ${kit ? "" : "mt-4"}`}>
            <label className={LABEL}>Street address<input value={value.line1} onChange={(e) => set({ line1: e.target.value })} autoComplete="street-address" placeholder="1200 Main St, Apt 4" className={FIELD} /></label>
            <div className="grid grid-cols-[1.4fr_.7fr_.9fr] gap-3 max-[480px]:grid-cols-2">
              <label className={`${LABEL} max-[480px]:col-span-2`}>City<input value={value.city} onChange={(e) => set({ city: e.target.value })} autoComplete="address-level2" className={FIELD} /></label>
              <label className={LABEL}>State<input value={value.state} onChange={(e) => set({ state: e.target.value.toUpperCase().slice(0, 2) })} autoComplete="address-level1" placeholder="TX" className={FIELD} /></label>
              <label className={LABEL}>ZIP<input value={value.zip} onChange={(e) => set({ zip: e.target.value.replace(/\D/g, "").slice(0, 5), windowId: "" })} inputMode="numeric" autoComplete="postal-code" placeholder="75201" className={FIELD} /></label>
            </div>
            {!kit && zipOk(value.zip) && <p className="font-14 font-medium text-[#14502E]">Home collection available at {value.zip}.</p>}
          </div>
        )}
        {!kit && value.mode === "lab" && (
          <div className="mt-4 grid gap-2.5">
            {US_LABS.map((l) => (
              <button key={l.id} type="button" aria-pressed={value.labId === l.id} onClick={() => set({ labId: l.id })} className={pill(value.labId === l.id)}>
                <span className="block font-16 font-semibold" style={{ color: INK }}>{l.name}</span>
                <span className="block font-14" style={{ color: INK3 }}>{l.line} · {l.hours}</span>
              </button>
            ))}
          </div>
        )}
        {!kit && (value.mode === "lab" ? Boolean(value.labId) : zipOk(value.zip)) && (
          <div className="mt-5">
            <p className={LABEL}>Day</p>
            <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
              {days.map((d) => {
                const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
                const on = value.date === iso;
                return (
                  <button key={iso} type="button" aria-pressed={on} onClick={() => set({ date: iso, windowId: "" })} className={`shrink-0 rounded-[14px] border px-3.5 py-2.5 text-center font-14 ${on ? "border-[1.5px] border-[#35B34A] bg-[#F2FAF3] font-semibold" : "border-[#E3E8E1] bg-white"}`} style={{ color: INK }}>
                    {d.toLocaleDateString("en-US", { weekday: "short" })}<br />{d.toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                  </button>
                );
              })}
            </div>
            {value.date && (
              <>
                <p className={`${LABEL} mt-4`}>Arrival window</p>
                <p className="font-14" style={{ color: INK3 }}>{value.mode === "home" ? "Your phlebotomist arrives within this 2-hour window. Fasting visits are best early." : "Arrive any time within this window."}</p>
                <div className="mt-2 grid grid-cols-2 gap-2 min-[520px]:grid-cols-4">
                  {WINDOWS.filter(w => value.mode !== "lab" || w.start >= 6).map((w) => (
                    <button key={w.id} type="button" aria-pressed={value.windowId === w.id} onClick={() => set({ windowId: w.id })} className={`rounded-[14px] border px-2 py-2.5 font-14 ${value.windowId === w.id ? "border-[1.5px] border-[#35B34A] bg-[#F2FAF3] font-semibold" : "border-[#E3E8E1] bg-white"}`} style={{ color: INK }}>{w.label}</button>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
        </fieldset>
      </Step>
    </>
  );
}

export type UsaCard = { number: string; exp: string; cvc: string; zip: string };
export const emptyCard: UsaCard = { number: "", exp: "", cvc: "", zip: "" };
export function cardGap(c: UsaCard): string {
  if (c.number.replace(/\D/g, "").length < 15) return "Enter your card number.";
  if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(c.exp)) return "Enter the expiry as MM/YY.";
  if (c.cvc.length < 3) return "Enter the card's security code.";
  if (!/^\d{5}$/.test(c.zip)) return "Enter the card's billing ZIP.";
  return "";
}

export function UsaPayment({ card, onCard, onExpress }: { card: UsaCard; onCard: (c: UsaCard) => void; onExpress: (wallet: "google" | "apple") => void }) {
  const set = (patch: Partial<UsaCard>) => onCard({ ...card, ...patch });
  return (
    <Step n={3} title="Payment" sub="Paid securely through Stripe. One payment covers the full year.">
      <div className="grid grid-cols-2 gap-2.5">
        <button type="button" onClick={() => onExpress("google")} aria-label="Pay with Google Pay" className="flex h-12 items-center justify-center gap-1.5 rounded-full bg-black font-16 font-medium text-white hover:bg-[#222]">
          <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" aria-hidden><path fill="#4285F4" d="M23.52 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.58-5.17 3.58-8.81z" /><path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.94-2.9l-3.88-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.28v3.1A12 12 0 0 0 12 24z" /><path fill="#FBBC05" d="M5.29 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.28a12 12 0 0 0 0 10.8l4.01-3.1z" /><path fill="#EA4335" d="M12 4.75c1.76 0 3.34.6 4.59 1.8l3.44-3.44A11.94 11.94 0 0 0 12 0 12 12 0 0 0 1.28 6.6l4.01 3.1C6.23 6.86 8.88 4.75 12 4.75z" /></svg>
          Pay
        </button>
        <button type="button" onClick={() => onExpress("apple")} aria-label="Pay with Apple Pay" className="flex h-12 items-center justify-center gap-1 rounded-full bg-black font-16 font-medium text-white hover:bg-[#222]">
          <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="currentColor" aria-hidden><path d="M16.37 12.73c-.03-2.6 2.12-3.85 2.22-3.91a4.78 4.78 0 0 0-3.76-2.03c-1.6-.16-3.13.94-3.94.94-.82 0-2.07-.92-3.4-.9a5.03 5.03 0 0 0-4.25 2.58c-1.82 3.15-.47 7.8 1.3 10.36.87 1.25 1.9 2.65 3.25 2.6 1.31-.05 1.8-.84 3.38-.84 1.57 0 2.02.84 3.4.81 1.4-.02 2.29-1.27 3.14-2.53a11.1 11.1 0 0 0 1.43-2.93 4.5 4.5 0 0 1-2.77-4.15zM13.78 5.1A4.5 4.5 0 0 0 14.84 1.8a4.6 4.6 0 0 0-2.98 1.54 4.3 4.3 0 0 0-1.09 3.18 3.8 3.8 0 0 0 3.01-1.42z" /></svg>
          Pay
        </button>
      </div>
      <div className="my-4 flex items-center gap-4 font-14" style={{ color: INK3 }} aria-hidden>
        <span className="h-px flex-1 bg-[#E3E8E1]" />or pay by card<span className="h-px flex-1 bg-[#E3E8E1]" />
      </div>
      <div className="grid gap-3">
        <label className={LABEL}>Card number
          <input value={card.number} onChange={(e) => set({ number: e.target.value.replace(/\D/g, "").slice(0, 16).replace(/(\d{4})(?=\d)/g, "$1 ") })} inputMode="numeric" autoComplete="cc-number" placeholder="1234 1234 1234 1234" className={FIELD} />
        </label>
        <div className="grid grid-cols-3 gap-3">
          <label className={LABEL}>Expiry<input value={card.exp} onChange={(e) => { const d = e.target.value.replace(/\D/g, "").slice(0, 4); set({ exp: d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d }); }} inputMode="numeric" autoComplete="cc-exp" placeholder="MM/YY" className={FIELD} /></label>
          <label className={LABEL}>CVC<input value={card.cvc} onChange={(e) => set({ cvc: e.target.value.replace(/\D/g, "").slice(0, 4) })} inputMode="numeric" autoComplete="cc-csc" placeholder="123" className={FIELD} /></label>
          <label className={LABEL}>Billing ZIP<input value={card.zip} onChange={(e) => set({ zip: e.target.value.replace(/\D/g, "").slice(0, 5) })} inputMode="numeric" autoComplete="billing postal-code" placeholder="75201" className={FIELD} /></label>
        </div>
        <p className="font-13" style={{ color: INK3 }}>Credit and debit cards accepted. Demo: use 4242 4242 4242 4242, any future date.</p>
      </div>
    </Step>
  );
}
