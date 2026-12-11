import type { Metadata } from "next";
import { Signup } from "@/components/marketing/Signup";

export const metadata: Metadata = {
  title: "Create your account",
  description: "Create a Mr Yoda account to manage your membership, family profiles and results.",
};

export default function SignupRoute() {
  return (
    <main>
      <Signup />
    </main>
  );
}
