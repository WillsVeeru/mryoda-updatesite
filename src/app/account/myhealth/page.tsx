import type { Metadata } from "next";
import MyHealthOverview from "@/components/account/MyHealthOverview";

export const metadata: Metadata = {
  title: "My Health",
  description: "Your membership, your included testing visits and your results, all in one place.",
};

export default function AccountMyHealthPage() {
  return <MyHealthOverview />;
}
