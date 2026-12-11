"use client";

import { HomeHero, MyHealthPreview, WhyItMatters, HowItWorksHome, ExploreTesting } from "./Home";
import { MembershipOptions } from "../MembershipOptions";
import { HomeFaq, FAQ_HOME_US } from "../HomeFaq";

/* The USA home page, composed exactly as mryodanew's app/page.tsx did. */
export function HomeUsa() {
  return (
    <>
      <HomeHero />
      <MembershipOptions />
      <MyHealthPreview />
      <WhyItMatters />
      <ExploreTesting />
      <HowItWorksHome />
      <HomeFaq items={FAQ_HOME_US} />
    </>
  );
}
