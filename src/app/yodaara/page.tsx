import type { Metadata } from "next";
import HomeExperience from "@/components/yodaara/HomeExperience";
import {
  hero,
  heroIndia,
  trustIndia,
  bookingIndia,
  systemsIndia,
  waysIndia,
  fratIndia,
  myHealthIndia,
  founderIndia,
  signsIndia,
  closingIndia,
  whyEarly,
  fratIntro,
  panelIntro,
  panelCategories,
} from "@/lib/yodaara/content";

/* SEO from the India brief (Joey, 2026-10-12): one title per URL, and the site is India-first. The title
   is absolute so the root layout's "· Mr Yoda India" template does not change Joey's wording. */
export const metadata: Metadata = {
  title: { absolute: "Autism Test for Children in India | Autism Decoder Panel | Yodaara" },
  description:
    "Book the Autism Decoder Panel: 21 lab tests across 8 body systems from one sample, collected at home anywhere in India. Includes 12 months of Mr Yoda Initial Membership.",
  keywords: [
    "autism test for child",
    "autism test India",
    "autism blood test",
    "developmental delay test",
    "FRAT test",
    "autism screening",
  ],
};

export default function YodaaraPage() {
  return (
    <HomeExperience
      hero={hero}
      heroIndia={heroIndia}
      trustIndia={trustIndia}
      bookingIndia={bookingIndia}
      systemsIndia={systemsIndia}
      waysIndia={waysIndia}
      fratIndia={fratIndia}
      myHealthIndia={myHealthIndia}
      founderIndia={founderIndia}
      signsIndia={signsIndia}
      closingIndia={closingIndia}
      whyEarly={whyEarly}
      fratIntro={fratIntro}
      panelIntro={panelIntro}
      panelCategories={panelCategories}
    />
  );
}
