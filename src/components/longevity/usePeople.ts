"use client";

/* You and your family for the Yoda Longevity booking: the Mr Yoda account's user and family members
   (context/account.context.tsx), in the booking's terms (id "me" for you, sex m / f, date of birth). */

import { useCallback, useMemo } from "react";
import { useAccount, type Member } from "@/context/account.context";
import { ageOn, digits, sexFor, type Me, type Person, type Sex, type VisitItem } from "@/lib/longevity/store";

const toSex = (g?: string): Sex => (g === "Male" ? "m" : g === "Female" ? "f" : "");
const toGender = (s: Sex) => (s === "m" ? "Male" : s === "f" ? "Female" : undefined);
/* "Member" is the account's stand-in name for a phone-only sign-in: the booking asks for the real name */
export const realName = (n?: string) => (n && n.trim() !== "Member" ? n.trim() : "");

export function usePeople() {
  const { user, members, addMember, updateMember, updateUser, signIn, hydrated } = useAccount();
  const meName = realName(user?.name);
  const people: Person[] = useMemo(() => [
    { id: "me", name: meName || "You", sex: toSex(user?.sex), dob: user?.dob || "", me: true, mobile: digits(user?.phone) },
    ...members.filter((m) => m.relation !== "Myself").map((m: Member) => ({ id: m.id, name: m.name, sex: toSex(m.gender), dob: m.dob || "", mobile: digits(m.phone) })),
  ], [meName, user?.sex, user?.dob, user?.phone, members]);
  const person = useCallback((pid?: string | null) => people.find((p) => p.id === pid) || null, [people]);
  const me: Me = { name: meName, mobile: digits(user?.phone) };
  /* remember who a Horizon for Men / Women was picked for, so next time it fills in by itself */
  const noteSex = useCallback((it: VisitItem, pid?: string | null) => {
    const sx = sexFor(it); if (!sx || !pid) return;
    if (pid === "me") { if (!user?.sex) updateUser({ sex: toGender(sx) as "Male" | "Female" }); }
    else { const m = members.find((x) => x.id === pid); if (m && !m.gender) updateMember(pid, { gender: toGender(sx) }); }
  }, [members, updateMember, updateUser, user?.sex]);
  const addPerson = useCallback((p: { name: string; sex: Sex; dob: string; mobile?: string }) => {
    const age = ageOn(p.dob);
    const m = addMember({ name: p.name, relation: age < 18 ? "Child" : "Other", dob: p.dob, age: String(age), gender: toGender(p.sex), ...(p.mobile ? { phone: `+91 ${p.mobile}` } : {}) });
    return { id: m.id, name: p.name, sex: p.sex, dob: p.dob, mobile: p.mobile } as Person;
  }, [addMember]);
  const editPerson = useCallback((id: string, p: { name: string; sex: Sex; dob: string; mobile?: string }) => {
    updateMember(id, { name: p.name, dob: p.dob, age: String(ageOn(p.dob)), gender: toGender(p.sex), phone: p.mobile ? `+91 ${p.mobile}` : undefined });
  }, [updateMember]);
  return { user, hydrated, people, person, me, meName, noteSex, addPerson, editPerson, updateUser, signIn };
}
