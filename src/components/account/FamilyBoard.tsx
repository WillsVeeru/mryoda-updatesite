"use client";

import { useEffect, useRef, useState } from "react";
import { useAccount } from "@/context/account.context";
import { AcIcon, Sym } from "./AcIcon";

const XIc = () => <AcIcon name="close" />;
const CheckIc = () => <AcIcon name="check" />;

const RELATIONS = ["Spouse", "Parent", "Child", "Sibling", "Grandparent", "Friend", "Other"];
const TONES = ["#3BA7D9", "#D7588A", "#35B34A", "#E0962E", "#7E6CDC"];
const initialsOf = (name: string) => name.split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("") || "NM";

type Row = { id: string; name: string; relation: string; initials: string; tone: string; avatar: string; access: string; owner: boolean };
const DEMO_MEMBERS: Row[] = [
  { id: "you", name: "Shali (You)", relation: "You", initials: "SH", tone: "#3BA7D9", avatar: "/images/profile2.png", access: "Full access · owner", owner: true },
  { id: "ananya", name: "Ananya Rao", relation: "Sister", initials: "AR", tone: "#D7588A", avatar: "", access: "Shared goals & activity", owner: false },
  { id: "mahesh", name: "Mahesh Rao", relation: "Father", initials: "MR", tone: "#35B34A", avatar: "", access: "Shared goals & activity", owner: false },
  { id: "kamala", name: "Kamala Rao", relation: "Mother", initials: "KR", tone: "#E0962E", avatar: "", access: "Shared goals & reports", owner: false },
];

export default function FamilyBoard() {
  const { members: ctx, addMember, removeMember } = useAccount();
  const [addOpen, setAddOpen] = useState(false);
  const [addSent, setAddSent] = useState(false);
  const triggerRef = useRef<HTMLElement | null>(null);
  const addNameRef = useRef<HTMLInputElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!addOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setAddOpen(false); return; }
      if (e.key === "Tab" && dialogRef.current) {
        const f = dialogRef.current.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])');
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener("keydown", onKey);
    const t = window.setTimeout(() => (addNameRef.current || dialogRef.current)?.focus(), 30);
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", onKey); window.clearTimeout(t); triggerRef.current?.focus(); };
  }, [addOpen]);

  const isReal = ctx.length > 0;
  const members: Row[] = isReal
    ? ctx.map((m, i) => ({
        id: m.id,
        name: m.relation === "Myself" ? `${m.name} (You)` : m.name,
        relation: m.relation === "Myself" ? "You" : m.relation,
        initials: initialsOf(m.name),
        tone: TONES[i % TONES.length],
        avatar: m.relation === "Myself" ? "/images/profile2.png" : "",
        access: m.relation === "Myself" ? "Full access · owner" : "Shared goals & activity",
        owner: m.relation === "Myself",
      }))
    : DEMO_MEMBERS;

  const openAdd = (e: React.MouseEvent) => { triggerRef.current = e.currentTarget as HTMLElement; setAddSent(false); setAddOpen(true); };
  const submitAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.currentTarget as HTMLFormElement;
    const name = (form.elements.namedItem("name") as HTMLInputElement)?.value?.trim() || "New Member";
    const rel = (form.elements.namedItem("relation") as HTMLSelectElement)?.value || "Family";
    addMember({ name, relation: rel });
    setAddSent(true);
    window.setTimeout(() => setAddOpen(false), 1500);
  };

  return (
    <div className="set" data-entrance="children">
      <div className="pg-head">
        <div>
          <h1 className="pg-title">Family members</h1>
          <p className="pg-sub">People in your care circle. Add family so you can book tests and share reports on their behalf.</p>
        </div>
        <div className="pg-actions">
          <button type="button" className="pg-btn is-primary" onClick={openAdd}><Sym n="person_add" />Add member</button>
        </div>
      </div>

      <section className="set-card">
        <ul className="set-members">
          {members.map((m) => (
            <li className="set-member" key={m.id}>
              <span className="set-mava" style={{ ["--tone" as string]: m.tone }}>
                {m.avatar ? <img src={m.avatar} alt="" /> : m.initials}
              </span>
              <div className="set-mid">
                <span className="set-mname">{m.name}</span>
                <span className="set-mrel">{m.relation} · {m.access}</span>
              </div>
              {m.owner
                ? <span className="set-mtag is-owner">Owner</span>
                : isReal
                  ? <button type="button" className="set-mmanage" onClick={() => removeMember(m.id)}>Remove</button>
                  : <button type="button" className="set-mmanage">Manage</button>}
            </li>
          ))}
        </ul>
        <button type="button" className="set-add" onClick={openAdd}>
          <span className="set-add-ic" aria-hidden="true"><Sym n="person_add" /></span>
          Add member
        </button>
      </section>

      {/* ---- Add member modal ---- */}
      {addOpen && (
        <div className="rv-overlay" onClick={() => setAddOpen(false)}>
          <div className="rv-scrim" aria-hidden="true" />
          <div className="rp-up fam-modal" role="dialog" aria-modal="true" aria-label="Add family member" tabIndex={-1} ref={dialogRef} onClick={(e) => e.stopPropagation()}>
            <div className="rp-up-head">
              <h2 className="rp-up-title">Add family member</h2>
              <button type="button" className="rv-close" onClick={() => setAddOpen(false)} aria-label="Close"><XIc /></button>
            </div>
            {addSent ? (
              <div className="rp-up-done" role="status">
                <span className="rp-up-done-ic" aria-hidden="true"><CheckIc /></span>
                <p className="rp-up-done-t">Member added</p>
                <p className="rp-up-done-s">They&apos;ve been added to your family circle.</p>
              </div>
            ) : (
              <form onSubmit={submitAdd}>
                <label className="fam-field">
                  <span className="fam-field-lbl">Full name</span>
                  <input name="name" ref={addNameRef} type="text" required placeholder="e.g. Arjun Rao" className="fam-input" />
                </label>
                <label className="fam-field">
                  <span className="fam-field-lbl">Relationship</span>
                  <select name="relation" className="fam-input fam-select" defaultValue="">
                    <option value="" disabled>Select relationship</option>
                    {RELATIONS.map((r) => <option key={r} value={r}>{r}</option>)}
                  </select>
                </label>
                <p className="rp-up-note"><Sym n="info" />New members start with a private profile; you choose what they can see.</p>
                <div className="rp-up-actions">
                  <button type="button" className="rp-up-cancel" onClick={() => setAddOpen(false)}>Cancel</button>
                  <button type="submit" className="btn-primary rp-up-submit">Add member</button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
