import type { Metadata } from "next";
import { RewardsBoard } from "@/components/account/RewardsBoard";

export const metadata: Metadata = {
  title: "Club Rewards",
};

export default function RewardsPage() {
  return <RewardsBoard />;
}
