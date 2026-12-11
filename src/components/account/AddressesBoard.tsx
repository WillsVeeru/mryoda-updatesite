"use client";

import { useEffect, useRef, useState } from "react";
import { useAccount, type Address } from "@/context/account.context";
import AddressMap from "./AddressMap";
import { AcIcon, Sym } from "./AcIcon";

const XIc = () => <AcIcon name="close" />;
const CheckIc = () => <AcIcon name="check" />;

const LABELS = ["Home", "Work", "Other"];
const fullAddress = (a: Address) => [a.line, a.city, a.state, a.pincode].filter(Boolean).join(", ");

const DEMO_ADDRESSES: Address[] = [
  { id: "demo1", label: "Home", line: "Flat 402, Lotus Residency, Road No. 12, Banjara Hills", city: "Hyderabad", state: "Telangana", pincode: "500034" },
  { id: "demo2", label: "Work", line: "Mr Yoda Health, 3rd Floor, Cyber Towers, HITEC City", city: "Hyderabad", state: "Telangana", pincode: "500081" },
];

export default function AddressesBoard() {
  const { addresses: ctx, addAddress, removeAddress } = useAccount();
  const [hydrated, setHydrated] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [addSent, setAddSent] = useState(false);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const firstFieldRef = useRef<HTMLSelectElement | null>(null);

  useEffect(() => setHydrated(true), []);

  useEffect(() => {
    if (!addOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setAddOpen(false); };
    window.addEventListener("keydown", onKey);
    const t = window.setTimeout(() => (firstFieldRef.current || dialogRef.current)?.focus(), 30);
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", onKey); window.clearTimeout(t); triggerRef.current?.focus(); };
  }, [addOpen]);

  const isReal = ctx.length > 0;
  const list = isReal ? ctx : DEMO_ADDRESSES;

  const openAdd = (e: React.MouseEvent) => { triggerRef.current = e.currentTarget as HTMLElement; setAddSent(false); setAddOpen(true); };
  const submitAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const f = e.currentTarget as HTMLFormElement;
    const val = (name: string) => (f.elements.namedItem(name) as HTMLInputElement | HTMLSelectElement)?.value?.trim() || "";
    addAddress({
      label: val("label") || "Home",
      line: val("line"),
      city: val("city"),
      state: val("state"),
      pincode: val("pincode"),
    });
    setAddSent(true);
    window.setTimeout(() => setAddOpen(false), 1400);
  };

  return (
    <>
      <div className="pg-head">
        <div>
          <h1 className="pg-title">Saved addresses</h1>
          <p className="pg-sub">Where we collect samples and deliver kits.</p>
        </div>
      </div>

      {!isReal && hydrated && (
        <p className="set-note" style={{ margin: 0 }}><Sym n="info" />These are example addresses. Add your own below — it&apos;ll be saved to your account and used at checkout.</p>
      )}

      <div className="adr-grid">
        {list.map((a, i) => (
          <div className={`adr-card${i === 0 ? " is-default" : ""}`} key={a.id}>
            <AddressMap query={fullAddress(a)} />
            <span className="adr-veil" aria-hidden="true" />

            <div className="adr-head">
              <span className="adr-label">{a.label}</span>
              {i === 0 && <span className="adr-tag">Default</span>}
            </div>
            <div className="adr-body">
              <p>{a.line}</p>
              <p>{[a.city, a.state, a.pincode].filter(Boolean).join(", ")}</p>
            </div>
            <div className="adr-actions">
              {i !== 0 && <button className="adr-btn"><Sym n="check_circle" />Set default</button>}
              <button className="adr-btn"><Sym n="edit" />Edit</button>
              {isReal && <button className="adr-btn adr-remove" onClick={() => removeAddress(a.id)} aria-label="Remove address"><Sym n="delete" /></button>}
            </div>
          </div>
        ))}

        <button className="adr-add" onClick={openAdd}>
          <span className="adr-add-ic"><Sym n="add_location_alt" /></span>
          Add address
        </button>
      </div>

      {addOpen && (
        <div className="rv-overlay" onClick={() => setAddOpen(false)}>
          <div className="rv-scrim" aria-hidden="true" />
          <div className="rp-up fam-modal" role="dialog" aria-modal="true" aria-label="Add address" tabIndex={-1} ref={dialogRef} onClick={(e) => e.stopPropagation()}>
            <div className="rp-up-head">
              <h2 className="rp-up-title">Add address</h2>
              <button type="button" className="rv-close" onClick={() => setAddOpen(false)} aria-label="Close"><XIc /></button>
            </div>
            {addSent ? (
              <div className="rp-up-done" role="status">
                <span className="rp-up-done-ic" aria-hidden="true"><CheckIc /></span>
                <p className="rp-up-done-t">Address saved</p>
                <p className="rp-up-done-s">It&apos;s ready to use at your next checkout.</p>
              </div>
            ) : (
              <form onSubmit={submitAdd}>
                <label className="fam-field">
                  <span className="fam-field-lbl">Label</span>
                  <select name="label" ref={firstFieldRef} className="fam-input fam-select" defaultValue="Home">
                    {LABELS.map((l) => <option key={l} value={l}>{l}</option>)}
                  </select>
                </label>
                <label className="fam-field">
                  <span className="fam-field-lbl">Address</span>
                  <input name="line" type="text" required placeholder="Flat / house no, building, street, area" className="fam-input" />
                </label>
                <div className="form-grid-2">
                  <label className="fam-field">
                    <span className="fam-field-lbl">City</span>
                    <input name="city" type="text" required placeholder="Hyderabad" className="fam-input" />
                  </label>
                  <label className="fam-field">
                    <span className="fam-field-lbl">State</span>
                    <input name="state" type="text" placeholder="Telangana" className="fam-input" />
                  </label>
                </div>
                <label className="fam-field">
                  <span className="fam-field-lbl">PIN code</span>
                  <input name="pincode" type="text" inputMode="numeric" placeholder="500034" className="fam-input" />
                </label>
                <div className="rp-up-actions">
                  <button type="button" className="rp-up-cancel" onClick={() => setAddOpen(false)}>Cancel</button>
                  <button type="submit" className="btn-primary rp-up-submit">Save address</button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
