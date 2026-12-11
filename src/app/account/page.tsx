import type { Metadata } from "next";
import ProfileBoard from "@/components/account/ProfileBoard";

export const metadata: Metadata = {
  title: "Profile",
  description: "Manage your profile, emergency contact, family, privacy, consent and support.",
};

export default function AccountProfilePage() {
  return <ProfileBoard />;
}
