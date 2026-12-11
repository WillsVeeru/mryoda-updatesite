"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useRegion } from "@/context/region.context";
import { offersProduct } from "@/lib/region-features";

/* Region gates: routes whose DESIGN differs by region render through these.
   India (the default, and what the static export prerenders) renders inline;
   the USA variants — the page designs carried over from the mryodanew project —
   are code-split and only download when the visitor's region is USA. First
   paint always shows India, then swaps after hydration once the saved region
   is known (the same behavior region-aware prices already have). */
const HomeUsa = dynamic(() => import("./HomeUsa").then((m) => m.HomeUsa), { ssr: false });
const DnaDecoderUsa = dynamic(() => import("./DnaDecoder").then((m) => m.DnaDecoder), { ssr: false });
const MedMatchUsa = dynamic(() => import("./MedMatch").then((m) => m.MedMatch), { ssr: false });
const MyHealthUsa = dynamic(() => import("./MyHealthPage").then((m) => m.MyHealthPage), { ssr: false });
const AboutUsa = dynamic(() => import("./AboutPage").then((m) => m.AboutPage), { ssr: false });
const WhatWeTestUsa = dynamic(() => import("./WhatWeTestPage").then((m) => m.WhatWeTestPage), { ssr: false });
const WhatWeTestAreaUsa = dynamic(() => import("./WhatWeTestArea").then((m) => m.WhatWeTestArea), { ssr: false });
const ContactUsa = dynamic(() => import("./ContactPage").then((m) => m.ContactPage), { ssr: false });
/* the two home sections that follow the membership content on "/" (USA variants) */
const ExploreTestingUsa = dynamic(() => import("./Home").then((m) => m.ExploreTesting), { ssr: false });
const HowItWorksUsa = dynamic(() => import("./Home").then((m) => m.HowItWorksHome), { ssr: false });

/* pages the region does not offer send the visitor home */
function HomeRedirect() {
  const router = useRouter();
  useEffect(() => { router.replace("/"); }, [router]);
  return null;
}

function Gate({ usa, children }: { usa: ReactNode; children: ReactNode }) {
  const { country } = useRegion();
  return country === "USA" ? <>{usa}</> : <>{children}</>;
}

/* the former home design (hero, plans, care pathways, My Health, trust); unrouted since 2026-09-15,
   when the Become a member page took over "/" */
export const HomeGate = ({ children }: { children: ReactNode }) => <Gate usa={<HomeUsa />}>{children}</Gate>;
function MembershipInclusionsRedirect() {
  const router = useRouter();
  useEffect(() => { router.replace("/membership#plans"); }, [router]);
  return null;
}
export const ShopGate = ({ children }: { children: ReactNode }) => <Gate usa={<MembershipInclusionsRedirect />}>{children}</Gate>;
export const DnaDecoderGate = ({ children }: { children: ReactNode }) => <Gate usa={<DnaDecoderUsa />}>{children}</Gate>;
/* MedMatch: both regions render the India layout since 11 Nov 2026 (user); MedMatchUsa is kept for rollback */
export const MedMatchGate = ({ children }: { children: ReactNode }) => <>{children}</>;
void MedMatchUsa;
/* wraps a page whose content only exists for India (walk-in centres, city landing pages) */
export const UsaHiddenGate = ({ children }: { children: ReactNode }) => <Gate usa={<HomeRedirect />}>{children}</Gate>;
/* wraps a product's catalog pages: they render wherever the product is on sale (src/lib/region-features.ts) */
export function HiddenProductGate({ source, children }: { source: string; children: ReactNode }) {
  const { country } = useRegion();
  return offersProduct(source, country) ? <>{children}</> : <HomeRedirect />;
}
export const MyHealthGate = ({ children }: { children: ReactNode }) => <Gate usa={<MyHealthUsa />}>{children}</Gate>;
export const AboutGate = ({ children }: { children: ReactNode }) => <Gate usa={<AboutUsa />}>{children}</Gate>;
/* /what-we-test exists only for the USA (9 Nov 2026); India goes home */
export const WhatWeTestGate = () => <Gate usa={<WhatWeTestUsa />}><HomeRedirect /></Gate>;
export const WhatWeTestAreaGate = ({ slug }: { slug: string }) => <Gate usa={<WhatWeTestAreaUsa slug={slug} />}><HomeRedirect /></Gate>;
export const ContactGate = ({ children }: { children: ReactNode }) => <Gate usa={<ContactUsa />}>{children}</Gate>;
/* "/" and /membership have no gate of their own since 2026-09-15: both regions render the one
   membership page (src/components/marketing/usa/MembershipPage.tsx), which reads its plans, prices,
   currency and catalog from the region, so the routes import it directly and it is prerendered.
   Only the two home sections that sit under it on "/" still differ by design: India's come from
   Home.tsx as children, the USA's are the code-split variants above. */
export const HomeSectionsGate = ({ children }: { children: ReactNode }) => (
  <Gate
    usa={
      <>
        <ExploreTestingUsa />
        <HowItWorksUsa />
      </>
    }
  >
    {children}
  </Gate>
);

/* the same two sections, one at a time, so the home can place a section between them (16 Oct) */
export const PathwaysGate = ({ children }: { children: ReactNode }) => <Gate usa={<ExploreTestingUsa />}>{children}</Gate>;
export const HowItWorksGate = ({ children }: { children: ReactNode }) => <Gate usa={<HowItWorksUsa />}>{children}</Gate>;
