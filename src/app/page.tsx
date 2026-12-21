import { MembershipPage } from "@/components/marketing/usa/MembershipPage";
import { ExploreTesting } from "@/components/marketing/Home";
import { PathwaysGate } from "@/components/marketing/usa/gates";
import { HomeCareSearch, HomeCareSection } from "@/components/marketing/HomeCareEntry";
/* loaded with the page, not after it (16 Oct: the deferred chunk left the section missing in a browser) */
import { HowItWorksHome as HowItWorksPinned } from "@/components/marketing/usa/Home";

/* The Become a member page is the home page for now (2026-09-15: "make become a member is main home
   page ... and hide main home page as of now"), and both regions render the one membership page
   (2026-09-15: "same usa home design for india page also but plans will change"): it reads its
   plans, prices, currency and catalog from the visitor's region, so it is imported directly and the
   static export prerenders it. Our care pathways and How it works (each region's own variant from
   the former home: PathwaysGate picks the region's pathways; How it works is the pinned photo-card
   version for both regions since 16 Oct) follow the membership content, with the shared-benefits
   cards between them, above the FAQ.
   The former home (HomeHero, MembershipOptions, ExploreTesting, MyHealthPreview, WhyItMatters and
   the USA HomeUsa composition) stays in the code, unrouted; put HomeGate back here to restore it.
   So does India's Mr Yoda Club page, src/components/marketing/MembershipSalesPage.tsx. */
export default function HomePage() {
  return (
    <main data-canvas="white">
      <MembershipPage
        afterHero={<HomeCareSearch />}
        afterMemberships={<HomeCareSection />}
        pathways={
          <PathwaysGate>
            <ExploreTesting />
          </PathwaysGate>
        }
        beforeFaq={<HowItWorksPinned />}
      />
    </main>
  );
}
