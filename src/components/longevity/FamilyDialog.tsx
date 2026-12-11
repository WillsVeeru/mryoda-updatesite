"use client";

/* Add (or edit) a family member: name, gender, date of birth, an optional mobile number and, under 18, a parent or
   guardian. Saved to the Mr Yoda account's family, so they show in "Book for" here and in the main shop. */

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Close } from "@/components/marketing/ui";
import { ageOn, ineligible, sexBad, sexFor, sexLabel, type Person, type Sex, type VisitItem } from "@/lib/longevity/store";
import { realName, usePeople } from "./usePeople";
import { cx, toast } from "./ui";

export const FIELD = "h-12 w-full rounded-[14px] border border-hair-strong bg-white px-4 font-15 text-ink outline-none transition-colors focus:border-accentink focus:ring-2 focus:ring-brand/20";
export const FLABEL = "mb-1.5 block font-14 font-medium text-ink";

export function SexField({ name, value, onChange, compact }: { name: string; value: Sex; onChange: (s: Sex) => void; compact?: boolean }) {
  return (
    <fieldset className={compact ? "" : "mb-4"}>
      <legend className={cx(FLABEL, compact && "sr-only")}>Gender</legend>
      <div className="flex gap-2">
        {(["m", "f"] as Sex[]).map((s) => (
          <label key={s} className={cx("inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center rounded-full border px-4 font-14 font-medium transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand/40", value === s ? "border-accentink bg-accentink text-white" : "border-hair-strong bg-white text-ink hover:bg-[#ecf7ee]")}>
            <input type="radio" name={name} value={s} checked={value === s} onChange={() => onChange(s)} className="sr-only" />{sexLabel(s)}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function FamilyDialog({ it, edit, onClose, onSaved }: { it?: VisitItem | null; edit?: Person | null; onClose: () => void; onSaved?: (p: Person) => void }) {
  const { people, user, addPerson, editPerson } = usePeople();
  const today = new Date().toISOString().slice(0, 10);
  const [name, setName] = useState(edit?.name ?? "");
  const [sex, setSex] = useState<Sex>(edit?.sex ?? sexFor(it));
  const [dob, setDob] = useState(edit?.dob ?? "");
  const [mob, setMob] = useState(edit?.mobile ?? "");
  const [guard, setGuard] = useState(realName(user?.name));
  const [err, setErr] = useState("");
  const first = useRef<HTMLInputElement>(null);
  const minor = !!dob && ageOn(dob) < 18;
  useEffect(() => {
    first.current?.focus();
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", k); return () => document.removeEventListener("keydown", k);
  }, [onClose]);
  const save = () => {
    const nm = name.trim(), m = mob.replace(/\D/g, "");
    if (!nm) return setErr("Add their full name.");
    if (!sex) return setErr("Choose their gender.");
    if (!dob) return setErr("Add their date of birth.");
    if (dob > today) return setErr("The date of birth is in the future.");
    if (minor && !guard.trim()) return setErr("Add the parent or guardian's name.");
    if (m && !/^[6-9]\d{9}$/.test(m)) return setErr("Check their mobile number: 10 digits, starting with 6, 7, 8 or 9.");
    if (m && m === people[0].mobile) return setErr("That is your own number. Add theirs, or leave it empty.");
    if (m && people.some((p) => !p.me && p.mobile === m && p.id !== edit?.id)) return setErr("Another family member has this number.");
    if (it) { const sb = sexBad(it, { sex }); if (sb) return setErr(`${sb}. Check the gender.`); const bad = ineligible(it, { dob }); if (bad) return setErr(`${bad}. Choose an eligible guest.`); }
    const v = { name: nm, sex, dob, mobile: m };
    let p: Person;
    if (edit) { editPerson(edit.id, v); p = { ...edit, ...v }; } else p = addPerson(v);
    onClose(); onSaved?.(p); toast(edit ? `${nm}'s details are saved.` : `${nm} saved to your family.`, !it);
  };
  if (typeof document === "undefined") return null;
  return createPortal(
    <div className="fixed inset-0 z-[96] grid place-items-center bg-[#0a1712]/45 p-4" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div role="dialog" aria-modal="true" aria-labelledby="fam-h" data-lenis-prevent className="relative max-h-[92svh] w-full max-w-[480px] overflow-y-auto rounded-[28px] bg-white p-8 max-[600px]:p-6">
        <button type="button" onClick={onClose} aria-label="Close" className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full hover:bg-brand/10"><Close className="h-4.5 w-4.5" /></button>
        <h2 id="fam-h" className="t-title-lg pr-10">{edit ? "Edit family member" : "Add a family member"}</h2>
        <p className="mt-2 mb-6 t-secondary">Their gender and date of birth help us show the right Horizon and services for them.</p>
        <div className="mb-4"><label htmlFor="fm-n" className={FLABEL}>Full name</label><input ref={first} id="fm-n" autoComplete="off" value={name} onChange={(e) => setName(e.target.value)} className={FIELD} /></div>
        <SexField name="fm-sx" value={sex} onChange={(s) => { setSex(s); const b = it ? sexBad(it, { sex: s }) : ""; setErr(b ? `${b}. Check the gender.` : ""); }} />
        <div className="mb-4"><label htmlFor="fm-d" className={FLABEL}>Date of birth</label><input id="fm-d" type="date" max={today} value={dob} onChange={(e) => { setDob(e.target.value); const b = it && e.target.value ? ineligible(it, { dob: e.target.value }) : ""; setErr(b ? `${b}. Choose an eligible guest.` : ""); }} className={FIELD} /></div>
        <div className="mb-4">
          <label htmlFor="fm-m" className={FLABEL}>Their mobile number <span className="font-normal text-ink-3">optional</span></label>
          <div className="flex items-center rounded-[14px] border border-hair-strong focus-within:border-accentink"><span className="pl-4 font-15 text-ink-2">+91</span><input id="fm-m" inputMode="numeric" maxLength={10} autoComplete="off" placeholder="10-digit mobile number" value={mob} onChange={(e) => setMob(e.target.value.replace(/\D/g, ""))} className="h-12 w-full rounded-[14px] bg-transparent px-3 font-15 outline-none" /></div>
          <p className="mt-1.5 t-caption">With their own number they can sign in to see their bookings and reports. Leave it empty for children; you can add it later.</p>
        </div>
        {minor && <div className="mb-4"><label htmlFor="fm-g" className={FLABEL}>Parent or guardian&apos;s name</label><input id="fm-g" value={guard} onChange={(e) => setGuard(e.target.value)} className={FIELD} /><p className="mt-1.5 t-caption">A parent or guardian comes with anyone under 18.</p></div>}
        {err && <p role="alert" className="mb-4 font-14 font-medium text-attention">{err}</p>}
        <button type="button" onClick={save} className="btn-primary btn-deep min-h-12 w-full">{edit ? "Save changes" : "Save family member"}</button>
      </div>
    </div>,
    document.body,
  );
}
