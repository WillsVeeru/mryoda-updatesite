"use client";

/* Checkout step 2, "Who is coming" (pre-launch review 32 and later): your details, who each item is for (one tap per item
   on a person; people who are not the right age or already have a Horizon cannot be tapped), the card's members, and the
   health questions for wellness sessions. Once complete, each part folds into one line with Edit (8 Dec). */

import { useState } from "react";
import { Check, Chevron as ChevronDown, InfoCircle, Plus } from "@/components/marketing/ui";
import { CARDS, CARD_RULE, QS, byId, qShort, type Answer } from "@/lib/longevity/data";
import { ageOn, fits, forable, ineligible, normFor, rule, sexBad, sexFor, visit, type Person, type Sex, type VisitItem } from "@/lib/longevity/store";
import { flagged, hqPeople, type HQ } from "@/lib/longevity/checkout";
import { FIELD, FLABEL, FamilyDialog, SexField } from "./FamilyDialog";
import { usePeople } from "./usePeople";
import { Chip, Note, cx, toast } from "./ui";

export const SUBH = "mt-8 mb-3 t-title-sm first:mt-0";
const SUM = "flex items-center justify-between gap-4 rounded-[18px] border border-hair-strong bg-white px-5 py-4";
const fmtDob = (d: string) => new Date(d + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export function cardNames(c: VisitItem, P: Person[], meName: string) {
  const k = CARDS.find((x) => x.id === c.id);
  c.holders = (c.holders || []).filter((id) => P.some((p) => p.id === id));
  c.holderNames = c.holders.map((id) => { const p = P.find((x) => x.id === id)!; return p.me ? meName || "You" : p.name; });
  c.when = c.holderNames.length ? `For ${c.holderNames.join(", ")} · one year` : `${k?.who || ""} · one year`;
}

export function StepWho({ HQ, setHQ, err, onContinue }: { HQ: HQ; setHQ: (h: HQ) => void; err: string[]; onContinue: () => void }) {
  const { user, people: P, person, meName, noteSex, addPerson, updateUser } = usePeople();
  const [editContact, setEditContact] = useState(false);
  const [guestsEdit, setGuestsEdit] = useState(false);
  const [whoOpen, setWhoOpen] = useState<string | null>(null);
  const [newFor, setNewFor] = useState<string | null>(null);
  const [nf, setNf] = useState<{ name: string; dob: string; mob: string; sex: Sex; err: string }>({ name: "", dob: "", mob: "", sex: "", err: "" });
  const [famCard, setFamCard] = useState(false);
  const [hqSome, setHqSome] = useState<Record<string, boolean>>({});
  normFor(P);
  const items = visit.items, today = new Date().toISOString().slice(0, 10);
  const email = user?.email || "", dob = user?.dob || "";
  const needDob = items.some((it) => it.pid === "me" && rule(it));
  const contactOk = !!meName && /\S+@\S+\.\S+/.test(email) && (!needDob || !!dob);
  /* the details fold into one line only when they were complete on arrival, or after Done / Continue (never mid-typing) */
  const [contactOpen, setContactOpen] = useState(() => !contactOk);
  const complete = contactOk && !editContact && !contactOpen;
  const rows = items.filter(forable);
  const hasHz = (pid: string, it: VisitItem) => items.some((x) => x !== it && x.type === "horizon" && x.pid === pid);
  const allSet = rows.length > 0 && !guestsEdit && whoOpen == null && newFor == null && rows.every((it) => it.pid && person(it.pid) && fits(it, { ...person(it.pid)!, dob: person(it.pid)!.me ? dob : person(it.pid)!.dob }));
  const nameOf = (p: Person) => (p.me ? "You" : p.name);
  const setFor = (it: VisitItem, pid: string) => { it.pid = pid; noteSex(it, pid); setWhoOpen(null); setGuestsEdit(false); normFor(P); visit.emit(); };

  const addNew = (it: VisitItem) => {
    const name = nf.name.trim(), mob = nf.mob.replace(/\D/g, ""), e = (t: string) => setNf({ ...nf, err: t });
    if (!name) return e("Add their full name."); if (!nf.sex) return e("Choose their gender."); const sb = sexBad(it, { sex: nf.sex }); if (sb) return e(`${sb}. Check the gender.`);
    if (!nf.dob) return e("Add their date of birth."); if (nf.dob > today) return e("The date of birth is in the future."); if (mob && !/^[6-9]\d{9}$/.test(mob)) return e("Check their mobile number: 10 digits.");
    const bad = ineligible(it, { dob: nf.dob }); if (bad) return e(`${bad}. Check the date of birth.`);
    const p = addPerson({ name, sex: nf.sex, dob: nf.dob, mobile: mob });
    it.pid = p.id; setNewFor(null); setWhoOpen(null); setNf({ name: "", dob: "", mob: "", sex: "", err: "" }); visit.emit(); toast(`${name} saved to your family.`, true);
  };

  /* card members (8 Dec call): a card belongs to named people */
  const card = items.find((i) => i.type === "card");
  const k = card ? CARDS.find((x) => x.id === card.id) || CARDS[0] : null;
  if (card && !card.holders) card.holders = ["me"];
  if (card) cardNames(card, P, meName);
  const cardWhy = (p: Person) => {
    if (!card || !k || card.holders!.includes(p.id) || k.people === 1) return "";
    const age = (q: Person) => (q.me ? (dob ? ageOn(dob) : null) : q.dob ? ageOn(q.dob) : null);
    if (card.id === "c-4") { const a = age(p); if (a != null && a < 7) return "Ages 7 and over"; } // Family: any four people, family or friends (10 Dec)
    return card.holders!.length >= k.people ? "Card is full" : "";
  };

  const HP = hqPeople(meName), many = HP.length > 1;
  const answer = (key: string, q: string, v: Answer) => setHQ({ ...HQ, [key]: { ...(HQ[key] || {}), [q]: v } });

  return (
    <div>
      {/* your details */}
      {complete ? (
        <div className={SUM}><div className="min-w-0"><p className="t-label">{meName}</p><p className="t-caption">{email}{needDob ? " · born " + fmtDob(dob) : ""} · +91 {(user?.phone || "").replace(/\D/g, "").slice(-10)}</p></div><button type="button" onClick={() => setEditContact(true)} className="font-14 font-medium text-accentink hover:underline">Edit</button></div>
      ) : (
        <div>
          <h3 className={SUBH}>Your details</h3>
          <p className="-mt-2 mb-4 t-caption">For the booking confirmation and reports.</p>
          <div className="grid grid-cols-2 gap-4 max-[600px]:grid-cols-1">
            <div><label htmlFor="g-nm" className={FLABEL}>Full name</label><input id="g-nm" autoComplete="name" value={meName} onChange={(e) => updateUser({ name: e.target.value })} className={FIELD} /></div>
            <div><label htmlFor="g-em" className={FLABEL}>Email</label><input id="g-em" type="email" autoComplete="email" value={email} onChange={(e) => updateUser({ email: e.target.value.trim() })} className={FIELD} /></div>
            {needDob && <div><label htmlFor="g-dob" className={FLABEL}>Your date of birth</label><input id="g-dob" type="date" autoComplete="bday" max={today} value={dob} onChange={(e) => updateUser({ dob: e.target.value })} className={FIELD} /></div>}
          </div>
          {contactOk && <button type="button" onClick={() => { setEditContact(false); setContactOpen(false); }} className="mt-3 font-14 font-medium text-accentink hover:underline">Done</button>}
        </div>
      )}

      {/* guests */}
      {rows.length > 0 && <h3 className={SUBH}>Guests</h3>}
      {allSet ? (
        <div className={SUM}>
          <div className="min-w-0"><p className="t-label">{[...new Set(rows.map((it) => nameOf(person(it.pid)!)))].join(", ")}</p><p className="t-caption">{rows.map((it) => `${it.name}: ${nameOf(person(it.pid)!)}`).join(" · ")}</p></div>
          <button type="button" onClick={() => setGuestsEdit(true)} className="font-14 font-medium text-accentink hover:underline">Edit</button>
        </div>
      ) : rows.length > 0 && (
        <div className="grid gap-2.5">
          {rows.map((it) => {
            const r = rule(it), p = it.pid ? person(it.pid) : null, open = whoOpen === it.key || !it.pid || newFor === it.key;
            return (
              <div key={it.key} className={cx("rounded-[18px] border px-5 py-4", open ? "border-hair-strong bg-white" : "border-hair-strong bg-white")}>
                <div className="flex items-center justify-between gap-3">
                  <span className="t-label">{it.name}</span>
                  {p ? <button type="button" aria-expanded={open} onClick={() => { setWhoOpen(whoOpen === it.key ? null : it.key); setNewFor(null); }} className="inline-flex min-h-9 items-center gap-1 rounded-full bg-[#ecf7ee] px-3.5 font-14 font-medium text-accentink">{nameOf(p)}<ChevronDown className="h-4 w-4" /></button>
                    : <span className="t-caption">Who is it for?</span>}
                </div>
                {open && (
                  <div role="radiogroup" aria-label={`Who ${it.name} is for`} className="mt-3 flex flex-wrap gap-2">
                    {P.map((q) => {
                      const qq = { ...q, dob: q.me ? dob : q.dob };
                      const why = !fits(it, qq) ? ineligible(it, qq) || r?.[2] || "" : it.type === "horizon" && hasHz(q.id, it) ? `${q.me ? "You have" : q.name + " has"} a Horizon in this visit`
                        : it.type !== "horizon" && items.some((x) => x !== it && x.type === it.type && x.id === it.id && x.pid === q.id) ? `${q.me ? "You have" : q.name + " has"} ${it.name} already` : "";
                      const short = !why ? "" : sexBad(it, qq) ? `For ${sexFor(it) === "m" ? "men" : "women"}` : !fits(it, qq) ? (r && r[0] >= 18 ? "18+" : `Ages ${r?.[0]}–${r?.[1]}`) : it.type === "horizon" ? "Has a Horizon" : "Already added";
                      return <Chip key={q.id} role="radio" aria-checked={it.pid === q.id} on={it.pid === q.id} disabled={!!why} title={why || undefined} aria-label={why ? `${nameOf(q)}, ${why}` : undefined} small={short || undefined} onClick={() => setFor(it, q.id)}>{nameOf(q)}</Chip>;
                    })}
                    <Chip on={newFor === it.key} onClick={() => { setNewFor(newFor === it.key ? null : it.key); setNf({ name: "", dob: "", mob: "", sex: sexFor(it), err: "" }); }}><Plus className="h-4 w-4" />New</Chip>
                  </div>
                )}
                {newFor === it.key && (
                  <div className="mt-4 grid gap-3 rounded-[16px] bg-[#F6FBF7] p-4">
                    <SexField name={"nsx-" + it.key} value={nf.sex} onChange={(s) => setNf({ ...nf, sex: s })} compact />
                    <div className="grid grid-cols-[1.4fr_1fr_1fr] gap-2.5 max-[700px]:grid-cols-1">
                      <input value={nf.name} onChange={(e) => setNf({ ...nf, name: e.target.value })} placeholder="Full name" aria-label="Full name" autoComplete="off" className={FIELD} />
                      <input type="date" max={today} value={nf.dob} onChange={(e) => { const v = e.target.value, bad = v ? ineligible(it, { dob: v }) : ""; setNf({ ...nf, dob: v, err: bad ? `${bad}. Check the date of birth.` : "" }); }} aria-label="Date of birth" className={FIELD} />
                      <input type="tel" inputMode="numeric" maxLength={10} value={nf.mob} onChange={(e) => setNf({ ...nf, mob: e.target.value.replace(/\D/g, "") })} placeholder="Mobile (optional)" aria-label="Their mobile number, optional" autoComplete="off" className={FIELD} />
                    </div>
                    <p className="t-caption">With their own number they can sign in later and see their reports.{nf.dob && ageOn(nf.dob) < 18 ? " Under 18: you are their guardian for this visit." : ""}</p>
                    {nf.err && <p role="alert" className="font-14 font-medium text-attention">{nf.err}</p>}
                    <button type="button" onClick={() => addNew(it)} className="btn-primary btn-deep min-h-11 justify-self-start">Add</button>
                  </div>
                )}
              </div>
            );
          })}
          {guestsEdit && <button type="button" onClick={() => { setGuestsEdit(false); setWhoOpen(null); setNewFor(null); }} className="justify-self-end font-14 font-medium text-accentink hover:underline">Done</button>}
        </div>
      )}

      {/* card members */}
      {card && k && (
        <>
          <h3 className={SUBH}>Card members</h3>
          <div className="rounded-[18px] border border-hair-strong bg-white px-5 py-4">
            <div className="flex items-center justify-between gap-3"><span className="t-label">{card.name}</span><span className={cx("t-caption", card.holders!.length > 0 && "text-accentink")}>{k.people === 1 ? (card.holders!.length ? "In their name" : "Who is it for?") : `${card.holders!.length} of ${k.people} chosen`}</span></div>
            <p className="mt-1 t-caption">{CARD_RULE[card.id]}</p>
            <div role="group" aria-label={`Who the ${card.name} is for`} className="mt-3 flex flex-wrap gap-2">
              {P.map((p) => { const on = card.holders!.includes(p.id), w = cardWhy(p); return (
                <Chip key={p.id} role={k.people === 1 ? "radio" : "checkbox"} aria-checked={on} on={on} disabled={!!w} title={w || undefined} small={w || undefined}
                  onClick={() => { card.holders = k.people === 1 ? [p.id] : on ? card.holders!.filter((x) => x !== p.id) : card.holders!.concat(p.id); cardNames(card, P, meName); visit.emit(); }}>{nameOf(p)}</Chip>); })}
              <Chip onClick={() => setFamCard(true)}><Plus className="h-4 w-4" />New</Chip>
            </div>
          </div>
          {famCard && <FamilyDialog onClose={() => setFamCard(false)} onSaved={(p) => { if (k.people === 1) card.holders = [p.id]; else if (card.holders!.length < k.people) card.holders!.push(p.id); visit.emit(); }} />}
        </>
      )}

      {/* health check */}
      {HP.length > 0 && (
        <>
          <h3 className={SUBH}>Health check</h3>
          <p className="-mt-1 mb-4 font-14 font-medium text-attention">If you have chest pain or severe difficulty breathing now, seek emergency care immediately.</p>
          <div className="grid gap-3">
            {HP.map((p) => {
              const A = HQ[p.key] || {}, f = flagged(p, HQ), allNo = p.qs.every((q) => A[q] === "no"), some = hqSome[p.key] || p.qs.some((q) => A[q] && A[q] !== "no");
              if (allNo && !some) return (
                <div key={p.key} className={SUM}><span className="flex items-center gap-2.5 font-15"><Check className="h-5 w-5 shrink-0 text-accentink" /><span><b className="font-semibold">{many ? p.who : "You"}</b> · eligible for {p.devs.map((d) => byId(d)!.name).join(", ")}</span></span><button type="button" onClick={() => setHqSome({ ...hqSome, [p.key]: true })} className="font-14 font-medium text-accentink hover:underline">Edit</button></div>
              );
              return (
                <div key={p.key} className="rounded-[18px] border border-hair-strong bg-white px-5 py-4">
                  {many && <p className="mb-2 t-label">{p.who}</p>}
                  {some ? (
                    <>
                      {p.qs.map((q) => (
                        <fieldset key={q} className="border-b border-hair py-3.5 last-of-type:border-b-0">
                          <legend className="float-left mb-2.5 w-full font-15 leading-relaxed text-ink">{QS[q][0]}</legend>
                          <div role="group" className="clear-both inline-flex overflow-hidden rounded-full border border-hair-strong max-[600px]:flex">
                            {([["no", "No"], ["yes", "Yes"], ["unsure", "Not sure"]] as [Answer, string][]).map(([v, l]) => (
                              <button key={v} type="button" aria-pressed={A[q] === v} onClick={() => answer(p.key, q, v)} className={cx("min-h-10 min-w-[84px] px-4 font-14 font-medium transition-colors max-[600px]:flex-1 [&+&]:border-l [&+&]:border-hair-strong", A[q] === v ? "bg-accentink text-white" : "bg-white text-ink hover:bg-[#ecf7ee]")}>{l}</button>
                            ))}
                          </div>
                        </fieldset>
                      ))}
                      {f.length > 0 && <Note tone="warn" className="mt-3">Based on {many ? `${p.who}'s` : "your"} answers, {many ? "they are" : "you're"} currently ineligible for {f.map((d) => byId(d)!.name).join(" and ")}. You can still book and pay. The lounge doctor reviews the answers in person before use and may suggest another session; if the doctor declines it, that session is refunded in full.</Note>}
                    </>
                  ) : (
                    <>
                      <ul className="grid list-disc gap-1.5 pl-5 t-secondary">{p.qs.map((q) => <li key={q}>{qShort(QS[q][0])}</li>)}</ul>
                      <div className="mt-4 flex flex-wrap gap-2.5">
                        <button type="button" onClick={() => { setHQ({ ...HQ, [p.key]: Object.fromEntries(p.qs.map((q) => [q, "no" as Answer])) }); setHqSome({ ...hqSome, [p.key]: false }); }} className="btn-primary btn-deep min-h-11 px-5 py-2.5 font-14">None of these apply</button>
                        <button type="button" onClick={() => setHqSome({ ...hqSome, [p.key]: true })} className="btn-secondary min-h-11 px-5 py-2.5 font-14">Some apply</button>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}

      {err.length > 0 && <div role="alert" className="mt-6 grid gap-1.5 rounded-[16px] bg-attention-tint px-5 py-4 font-14 font-medium text-attention">{err.map((t) => <p key={t} className="flex gap-2"><InfoCircle className="mt-[2px] h-4 w-4 shrink-0" />{t}</p>)}</div>}
      <button type="button" onClick={() => { if (contactOk) { setEditContact(false); setContactOpen(false); } onContinue(); }} className="btn-primary btn-deep mt-8 min-h-12 px-8">Continue</button>
    </div>
  );
}
