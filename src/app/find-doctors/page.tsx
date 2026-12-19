import type { Metadata } from "next";
import { CareFlow } from "@/components/marketing/CareFlow";
import { FindDoctorsHero } from "./v2/FindDoctorsLanding";
import s from "./v2/landing.module.css";

export const metadata: Metadata = { title: "Find Doctors" };

export default function Page() {
  return <CareFlow entry="find-doctors.html" title="Find Doctors" landingHero={<div className={s.page}><FindDoctorsHero /></div>} />;
}
