import type { Metadata } from "next";
import LoungeMoved from "@/components/marketing/LoungeMoved";

export const metadata: Metadata = { title: "Yoda Longevity", robots: { index: false, follow: true }, alternates: { canonical: "/longevity/" } };

export default function Page() {
  return <LoungeMoved to="/longevity/" />;
}
