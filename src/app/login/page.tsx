import type { Metadata } from "next";
import { Login } from "@/components/marketing/Login";

export const metadata: Metadata = {
  title: "Log in",
  description: "Log in to Mr Yoda to manage your membership and results.",
};

export default function LoginRoute() {
  return (
    <main>
      <Login />
    </main>
  );
}
