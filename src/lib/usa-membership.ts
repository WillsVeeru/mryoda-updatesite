import type { Member, User, Entitlement } from "@/context/account.context";
export function entitlementFor(member: Member | undefined, user: User | null): Entitlement | undefined {
  const saved = member?.memberships?.find(e => e.plan === "premium" && e.renewsAt > Date.now());
  if (saved) return saved;
  if (member?.relation === "Myself" && user?.member && user.membershipPlan === "premium" && (!user.membershipRenewsAt || user.membershipRenewsAt > Date.now())) return {plan:"premium",startedAt:user.membershipStartedAt ?? Date.now(),renewsAt:user.membershipRenewsAt ?? Date.now()+365*86400000};
}
export function beneficiaryUser(member: Member, user: User): User {
  const e = entitlementFor(member,user);
  return {...user,name:member.name,member:!!e,membershipPlan:e?.plan,membershipStartedAt:e?.startedAt,membershipRenewsAt:e?.renewsAt};
}
