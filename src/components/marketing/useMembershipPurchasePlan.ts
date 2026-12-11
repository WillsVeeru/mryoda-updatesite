"use client";

import { useSyncExternalStore } from "react";
import {
  DEFAULT_MEMBERSHIP_PLAN_ID,
  MEMBERSHIP_CART_EVENT,
  readCheckoutMembershipPurchase,
  readMembershipPurchase,
} from "@/lib/membership";

const subscribeToPurchase = (onStoreChange: () => void) => {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener("popstate", onStoreChange);
  window.addEventListener(MEMBERSHIP_CART_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener("popstate", onStoreChange);
    window.removeEventListener(MEMBERSHIP_CART_EVENT, onStoreChange);
  };
};

const subscribeToClient = () => () => {};
const getServerPlan = () => DEFAULT_MEMBERSHIP_PLAN_ID;
const getClientReady = () => true;
const getServerReady = () => false;

export function useMembershipPurchasePlan(checkout = false) {
  const ready = useSyncExternalStore(subscribeToClient, getClientReady, getServerReady);
  const planId = useSyncExternalStore(
    subscribeToPurchase,
    checkout ? readCheckoutMembershipPurchase : readMembershipPurchase,
    getServerPlan,
  );
  return { planId, ready };
}
