"use client";

import { useEffect } from "react";
import { useAccount } from "@/context/account.context";
import { beginNavigation } from "@/lib/route-loader-boot";
import { MY_HEALTH_HREF } from "@/lib/site";

/* The marketing /myhealth page is the public door. A signed-in member's "My Health" is their account
   overview (launch bridge, 2026-10-07), so members who land here are sent on; visitors read the page. */
export function MyHealthMemberRedirect() {
  const { user, hydrated } = useAccount();
  useEffect(() => {
    if (!hydrated || !user?.member) return;
    beginNavigation();
    window.location.replace(MY_HEALTH_HREF);
  }, [hydrated, user]);
  return null;
}
