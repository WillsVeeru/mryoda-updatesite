import type { Metadata } from "next";
import { FindDoctorsLanding } from "./v2/FindDoctorsLanding";

export const metadata: Metadata = { title: "Find Doctors" };

export default function Page() {
  return <FindDoctorsLanding />;
}
