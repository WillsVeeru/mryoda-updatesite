import type { Metadata } from "next";
import { FindDoctorsLanding } from "./FindDoctorsLanding";

export const metadata: Metadata = {
  title: "Find your doctor · A little more care",
  description: "Find a specialist, explore consultation options, and choose care that fits your day with Mr Yoda.",
};

export default function Page() {
  return <FindDoctorsLanding />;
}
