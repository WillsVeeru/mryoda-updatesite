import type { Metadata } from "next";
import { MyHealthPage } from "@/components/marketing/MyHealthPage";
import { MyHealthGate } from "@/components/marketing/usa/gates";
import { MyHealthMemberRedirect } from "@/components/marketing/MyHealthMemberRedirect";

export const metadata: Metadata = {
  title: "My Health",
  description: "One dashboard. Every result, mapped to you. Biological age, tracked over time. A plan that changes as your numbers do.",
};

export default function MyHealthRoute() {
  return (
    <main>
      <MyHealthMemberRedirect />
      <MyHealthGate>
        <MyHealthPage />
      </MyHealthGate>
    </main>
  );
}
