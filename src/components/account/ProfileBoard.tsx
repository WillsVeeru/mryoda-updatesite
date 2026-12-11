"use client";

import { useEffect, useRef, useState } from "react";
import { useRegion } from "@/context/region.context";
import { useAccount } from "@/context/account.context";
import { AccountMembershipCard } from "./AccountMembershipCard";
import { AcIcon, Sym } from "./AcIcon";

const RELATIONS = ["Spouse", "Parent", "Child", "Sibling", "Grandparent", "Friend", "Other"];

type FieldDef = { key: string; label: string; type?: string; options?: string[] };
const PROFILE_DEFAULT: Record<string, string> = {
  name: "Shali", email: "shali@testgo.com", phone: "+91 98765 43210",
  dob: "12 Mar 1994", sex: "Male", blood: "O+", height: "165 cm", weight: "58 kg",
};
const PROFILE_FIELDS: FieldDef[] = [
  { key: "name", label: "Full name" },
  { key: "email", label: "Email address", type: "email" },
  { key: "phone", label: "Phone", type: "tel" },
  { key: "dob", label: "Date of birth" },
  { key: "sex", label: "Sex at birth", options: ["Male", "Female", "Intersex", "Prefer not to say"] },
  { key: "blood", label: "Blood type", options: ["O+", "O−", "A+", "A−", "B+", "B−", "AB+", "AB−", "Unknown"] },
  { key: "height", label: "Height" },
  { key: "weight", label: "Weight" },
];
const EMERGENCY_INIT: Record<string, string> = {
  name: "Mahesh Rao", relation: "Parent", phone: "+91 99887 76655", email: "mahesh.rao@email.com",
};
const EMERGENCY_FIELDS: FieldDef[] = [
  { key: "name", label: "Contact name" },
  { key: "relation", label: "Relationship", options: RELATIONS },
  { key: "phone", label: "Phone", type: "tel" },
  { key: "email", label: "Email (optional)", type: "email" },
];

/* ---------------- helpers ---------------- */

function SectionHead({ icon, title, children }: { icon: string; title: string; children?: React.ReactNode }) {
  return (
    <div className="set-head">
      <span className="set-head-ic" aria-hidden="true"><Sym n={icon} /></span>
      <h2 className="set-head-title">{title}</h2>
      {children && <div className="set-head-right">{children}</div>}
    </div>
  );
}

const CheckIc = () => <AcIcon name="check" />;
const CamIc = () => <AcIcon name="camera" />;
const EditIc = () => <AcIcon name="pencil" />;

function InfoRows({ fields, data }: { fields: FieldDef[]; data: Record<string, string> }) {
  return (
    <div className="set-info-grid">
      {fields.map((f) => (
        <div className="set-info" key={f.key}>
          <span className="set-info-lbl">{f.label}</span>
          <span className="set-info-val">{data[f.key] || "—"}</span>
        </div>
      ))}
    </div>
  );
}

function EditFields({ fields, draft, set }: { fields: FieldDef[]; draft: Record<string, string>; set: React.Dispatch<React.SetStateAction<Record<string, string>>> }) {
  return (
    <div className="set-grid">
      {fields.map((f) => (
        <label className="fam-field" key={f.key}>
          <span className="fam-field-lbl">{f.label}</span>
          {f.options ? (
            <select className="fam-input fam-select" value={draft[f.key]} onChange={(e) => set({ ...draft, [f.key]: e.target.value })}>
              {f.options.map((o) => <option key={o}>{o}</option>)}
            </select>
          ) : (
            <input className="fam-input" type={f.type || "text"} value={draft[f.key]} onChange={(e) => set({ ...draft, [f.key]: e.target.value })} />
          )}
        </label>
      ))}
    </div>
  );
}

export default function ProfileBoard() {
  const { user } = useAccount();
  const { country } = useRegion();

  const [avatar, setAvatar] = useState("/images/profile2.png");
  const [saved, setSaved] = useState<null | "profile" | "emergency">(null);

  const [profile, setProfile] = useState(PROFILE_DEFAULT);
  const [emergency, setEmergency] = useState(EMERGENCY_INIT);
  const [editProfile, setEditProfile] = useState(false);
  const [editEmergency, setEditEmergency] = useState(false);
  const [draftProfile, setDraftProfile] = useState(PROFILE_DEFAULT);
  const [draftEmergency, setDraftEmergency] = useState(EMERGENCY_INIT);

  const savedTimer = useRef<number | undefined>(undefined);
  const objUrl = useRef<string | null>(null);

  /* seed the profile from the signed-in account (falls back to demo values) */
  useEffect(() => {
    if (!user) return;
    setProfile((p): Record<string,string> => country === "USA" ? {name:user.name,email:user.email,phone:user.phone ?? "",dob:user.dob ?? "",sex:user.sex ?? "",blood:"",height:"",weight:""} : { ...p, name: user.name || p.name, email: user.email || p.email, phone: user.phone || p.phone });
    if (country === "USA") setEmergency({name:"",relation:"",phone:"",email:""});
  }, [user, country]);

  useEffect(() => () => {
    if (savedTimer.current) window.clearTimeout(savedTimer.current);
    if (objUrl.current) URL.revokeObjectURL(objUrl.current);
  }, []);

  const flashSaved = (which: "profile" | "emergency") => {
    setSaved(which);
    if (savedTimer.current) window.clearTimeout(savedTimer.current);
    savedTimer.current = window.setTimeout(() => setSaved(null), 2400);
  };
  const startProfile = () => { setDraftProfile(profile); setEditProfile(true); };
  const startEmergency = () => { setDraftEmergency(emergency); setEditEmergency(true); };
  const saveProfile = (e: React.FormEvent) => { e.preventDefault(); setProfile(draftProfile); setEditProfile(false); flashSaved("profile"); };
  const saveEmergency = (e: React.FormEvent) => { e.preventDefault(); setEmergency(draftEmergency); setEditEmergency(false); flashSaved("emergency"); };

  const onPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (objUrl.current) URL.revokeObjectURL(objUrl.current);
    const u = URL.createObjectURL(f);
    objUrl.current = u;
    setAvatar(u);
  };

  return (
    <div className="set" data-entrance="children">
      <span className="set-live" role="status" aria-live="polite">
        {saved === "profile" ? "Profile saved" : saved === "emergency" ? "Emergency contact saved" : ""}
      </span>

      <div className="pg-head">
        <div>
          <h1 className="pg-title">Profile</h1>
          <p className="pg-sub">Your details, emergency contact and membership status.</p>
        </div>
      </div>

      {/* ---------- identity: the membership card (no membership / Initial / Premium, app Figma) ---------- */}
      <AccountMembershipCard
        avatarSrc={avatar}
        avatarAction={
          <label title="Change photo" className="absolute -bottom-1 -right-1 grid h-9 w-9 cursor-pointer place-items-center rounded-full bg-white text-[#1C1E1C] shadow-[0_2px_8px_rgba(0,0,0,.25)] before:absolute before:-inset-1 before:rounded-full before:content-[''] [&_svg]:h-[18px] [&_svg]:w-[18px]">
            <input type="file" accept="image/*" hidden onChange={onPhoto} aria-label="Change profile photo" />
            <CamIc />
          </label>
        }
      />

      {/* ---------- sections ---------- */}
      <div className="set-main">
        {/* Profile Information */}
        <section className="set-section set-card">
          <SectionHead icon="badge" title="Profile Information">
            {!editProfile && (saved === "profile"
              ? <span className="set-saved"><CheckIc />Saved</span>
              : <button type="button" className="set-edit" onClick={startProfile}><EditIc />Edit</button>)}
          </SectionHead>
          {editProfile ? (
            <form onSubmit={saveProfile}>
              <EditFields fields={PROFILE_FIELDS} draft={draftProfile} set={setDraftProfile} />
              <div className="set-actions">
                <button type="button" className="set-cancel" onClick={() => setEditProfile(false)}>Cancel</button>
                <button type="submit" className="btn-primary set-save">Save changes</button>
              </div>
            </form>
          ) : (
            <InfoRows fields={PROFILE_FIELDS} data={profile} />
          )}
        </section>

        {/* Emergency Contact */}
        <section className="set-section set-card">
          <SectionHead icon="emergency" title="Emergency Contact">
            {!editEmergency && (saved === "emergency"
              ? <span className="set-saved"><CheckIc />Saved</span>
              : <button type="button" className="set-edit" onClick={startEmergency}><EditIc />Edit</button>)}
          </SectionHead>
          {editEmergency ? (
            <form onSubmit={saveEmergency}>
              <EditFields fields={EMERGENCY_FIELDS} draft={draftEmergency} set={setDraftEmergency} />
              <div className="set-actions">
                <button type="button" className="set-cancel" onClick={() => setEditEmergency(false)}>Cancel</button>
                <button type="submit" className="btn-primary set-save">Save changes</button>
              </div>
            </form>
          ) : (
            <InfoRows fields={EMERGENCY_FIELDS} data={emergency} />
          )}
          <p className="set-note"><Sym n="info" />Your emergency contact may be shown to first responders and shared with your care team in a medical emergency.</p>
        </section>
      </div>
    </div>
  );
}
