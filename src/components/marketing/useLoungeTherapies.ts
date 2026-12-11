"use client";

/* The therapies a visitor has added to a Longevity visit (lib/lounge.ts): read on the care page, the
   booking card and the checkout, so one choice shows everywhere. */

import { useCallback, useMemo, useSyncExternalStore } from "react";
import { LOUNGE_THERAPIES_EVENT, LOUNGE_THERAPIES_KEY, readLoungeTherapies, writeLoungeTherapies } from "@/lib/lounge";
import { LOUNGE_CARE_SERVICES } from "@/lib/lounge-care-data";

const subscribe = (cb: () => void) => {
  window.addEventListener(LOUNGE_THERAPIES_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(LOUNGE_THERAPIES_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
};
const snapshot = () => {
  try {
    return window.sessionStorage.getItem(LOUNGE_THERAPIES_KEY) ?? "";
  } catch {
    return "";
  }
};
const serverSnapshot = () => "";

export function useLoungeTherapies() {
  const raw = useSyncExternalStore(subscribe, snapshot, serverSnapshot);
  /* only keys that are still care services, in the care page's order */
  const keys = useMemo(() => {
    void raw;
    const picked = new Set(readLoungeTherapies());
    return LOUNGE_CARE_SERVICES.filter((s) => picked.has(s.key)).map((s) => s.key);
  }, [raw]);
  const toggle = useCallback((key: string) => {
    const cur = readLoungeTherapies();
    writeLoungeTherapies(cur.includes(key) ? cur.filter((k) => k !== key) : [...cur, key]);
  }, []);
  const clear = useCallback(() => writeLoungeTherapies([]), []);
  return { keys, toggle, clear };
}
