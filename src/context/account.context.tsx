"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { useRegion } from "./region.context";
import type { MembershipPlanId } from "@/lib/membership";

/* Client-side mock account: sign-in (any email works), family members and saved
   addresses, all persisted to localStorage. Guest checkout works with user === null.
   No backend — this is a demo, so "auth" just remembers a name/email locally. */

export interface User {
  name: string;
  email: string;
  phone?: string;
  /* USA sign-up details (6 Nov 2026, as Function Health asks): legal name is `name`; date of birth
     (YYYY-MM-DD) and biological sex decide which tests apply, the testing state where we can collect */
  dob?: string;
  sex?: "Female" | "Male";
  testingState?: string;
  member?: boolean; // Mr Yoda Club member (extra savings)
  membershipPlan?: MembershipPlanId;
  membershipStartedAt?: number;
  /* when the paid year ends; an upgrade restarts the year but keeps membershipStartedAt */
  membershipRenewsAt?: number;
}
export interface Entitlement { plan: MembershipPlanId; startedAt: number; renewsAt: number }
export interface Member {
  dob?: string;
  memberships?: Entitlement[];
  id: string;
  name: string;
  relation: string; // Myself / Spouse / Child / Parent / Other
  age?: string;
  gender?: string; // Female / Male / Other
  /* their own mobile number (Yoda Longevity booking, 9 Dec 2026): with it they can sign in later and see their own reports */
  phone?: string;
}
export interface Address {
  id: string;
  label: string; // Home / Work / Other
  line: string;
  city: string;
  state: string;
  pincode: string;
}

interface AccountContextValue {
  user: User | null;
  signIn: (u: {
    name?: string;
    email?: string;
    phone?: string;
    dob?: string;
    sex?: "Female" | "Male";
    testingState?: string;
    member?: boolean;
    membershipPlan?: MembershipPlanId;
    membershipStartedAt?: number;
    membershipRenewsAt?: number;
  }) => void;
  signOut: () => void;
  /* change the signed-in user's details in place (Yoda Longevity checkout: name, email, date of birth, gender) */
  updateUser: (patch: Partial<User>) => void;
  members: Member[];
  addMember: (m: Omit<Member, "id">) => Member;
  updateMember: (id: string, patch: Partial<Member>) => void;
  removeMember: (id: string) => void;
  addresses: Address[];
  addAddress: (a: Omit<Address, "id">) => Address;
  removeAddress: (id: string) => void;
  hydrated: boolean;
}

const Ctx = createContext<AccountContextValue | null>(null);
const KEY = "mryoda_account_v1";
const vaultKey = (key: string, email: string) => `${key}:profile:${email.trim().toLowerCase()}`;

let seq = 0;
const uid = (p: string) => `${p}_${Date.now().toString(36)}_${(seq++).toString(36)}`;

interface Persisted {
  user: User | null;
  members: Member[];
  addresses: Address[];
}

export function AccountProvider({ children }: { children: ReactNode }) {
  const { country } = useRegion();
  const storageKey = country === "USA" ? `${KEY}_USA` : KEY;
  const [user, setUser] = useState<User | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) {
        const p = JSON.parse(raw) as Persisted;
        setUser(p.user ?? null);
        setMembers(p.members ?? []);
        setAddresses(p.addresses ?? []);
      }
    } catch {
      /* ignore */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      const snapshot = JSON.stringify({ user, members, addresses } satisfies Persisted);
      window.localStorage.setItem(storageKey, snapshot);
      if (country === "USA" && user?.email) window.localStorage.setItem(vaultKey(storageKey, user.email), snapshot);
    } catch {
      /* ignore */
    }
  }, [user, members, addresses, hydrated]);

  const signIn: AccountContextValue["signIn"] = useCallback((u) => {
    let saved: Persisted | null = null;
    if (country === "USA" && u.email) {
      try { saved = JSON.parse(localStorage.getItem(vaultKey(storageKey, u.email)) || "null"); } catch { /* empty account */ }
      if (user?.email?.toLowerCase() === (u.email ?? "").toLowerCase()) saved = { user, members, addresses };
      if (saved?.user) u = { ...saved.user, ...Object.fromEntries(Object.entries(u).filter(([,v]) => v !== undefined)) };
      const same = user?.email?.toLowerCase() === (u.email ?? "").toLowerCase();
      if (!same) { setMembers(saved?.members ?? []); setAddresses(saved?.addresses ?? []); }
    }
    const fromEmail = u.email ? u.email.split("@")[0].replace(/[._-]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()) : "";
    const name = u.name?.trim() || fromEmail || "Member";
    // Membership is granted only by the completed membership checkout.
    setUser({
      name,
      email: u.email ?? "",
      phone: u.phone,
      dob: u.dob,
      sex: u.sex,
      testingState: u.testingState,
      member: u.member ?? false,
      membershipPlan: u.membershipPlan,
      membershipStartedAt: u.membershipStartedAt,
      membershipRenewsAt: u.membershipRenewsAt,
    });
    // seed a "Myself" member if none exists yet
    const age = u.dob ? String(Math.floor((Date.now() - Date.parse(u.dob)) / 31557600000)) : undefined;
    setMembers((prev) => (prev.some((m) => m.relation === "Myself") ? prev : [{ id: uid("mem"), name, relation: "Myself", age, dob: u.dob, gender: u.sex }, ...prev]));
  }, [country, storageKey, user, members, addresses]);

  const signOut = useCallback(() => {
    if (country === "USA" && user?.email) localStorage.setItem(vaultKey(storageKey, user.email), JSON.stringify({user,members,addresses}));
    setUser(null);
    if (country === "USA") { setMembers([]); setAddresses([]); }
  }, [country, storageKey, user, members, addresses]);

  const updateUser = useCallback((patch: Partial<User>) => setUser((u) => (u ? { ...u, ...patch } : u)), []);

  const addMember: AccountContextValue["addMember"] = useCallback((m) => {
    const created: Member = { id: uid("mem"), ...m };
    setMembers((prev) => [...prev, created]);
    return created;
  }, []);
  const updateMember = useCallback(
    (id: string, patch: Partial<Member>) => setMembers((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m))),
    [],
  );
  const removeMember = useCallback((id: string) => setMembers((prev) => prev.filter((m) => m.id !== id)), []);

  const addAddress: AccountContextValue["addAddress"] = useCallback((a) => {
    const created: Address = { id: uid("addr"), ...a };
    setAddresses((prev) => [...prev, created]);
    return created;
  }, []);
  const removeAddress = useCallback((id: string) => setAddresses((prev) => prev.filter((a) => a.id !== id)), []);

  const value: AccountContextValue = {
    user,
    signIn,
    signOut,
    updateUser,
    members,
    addMember,
    updateMember,
    removeMember,
    addresses,
    addAddress,
    removeAddress,
    hydrated,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAccount(): AccountContextValue {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAccount must be used within an AccountProvider");
  return ctx;
}
