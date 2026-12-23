"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import careSearch from "../../../public/care-flows/care-search";
import { Wrap } from "./Shared";

function subscribe(onChange: () => void) {
  const storage = (event: StorageEvent) => { if (event.key === careSearch.emergencyStorageKey || event.key === null) onChange(); };
  window.addEventListener(careSearch.emergencyEvent, onChange);
  window.addEventListener("storage", storage);
  window.addEventListener("pageshow", onChange);
  return () => {
    window.removeEventListener(careSearch.emergencyEvent, onChange);
    window.removeEventListener("storage", storage);
    window.removeEventListener("pageshow", onChange);
  };
}
export function useCareEmergency(enabled = true) {
  const active = useSyncExternalStore(subscribe, careSearch.isEmergencyActive, () => false);
  useEffect(() => {
    if (!enabled) return;
    const params = new URLSearchParams(window.location.search);
    if (["q", "symptoms", "concern", "reason"].some(key => careSearch.hasEmergencySymptoms(params.get(key) || ""))) careSearch.setEmergencyActive(true);
  }, [enabled]);
  return active;
}
export function CareEmergencyNotice({ active, canSearch = false }: { active: boolean; canSearch?: boolean }) {
  const notice = useRef<HTMLElement>(null);
  useEffect(() => { if (active) notice.current?.scrollIntoView({ block: "start" }); }, [active]);
  const startDifferentConcern = () => careSearch.setEmergencyActive(false);
  return <Wrap className="my-4"><aside ref={notice} data-care-emergency-notice hidden={!active} role={active ? "alert" : "note"} className="scroll-mt-24 rounded-2xl border border-red-300 bg-red-50 p-5 text-red-950">
    <p className="font-semibold">{active ? "Seek emergency care now" : "Chest pain, breathlessness or stroke signs?"}</p>
    <p className="mt-1 text-sm">{active ? careSearch.emergencyMessage : "Face drooping, arm weakness or slurred speech may be stroke signs. Call 108 or go to the nearest emergency department. Do not wait for an online appointment."}</p>
    <a className="mt-3 inline-block rounded-full bg-red-800 px-5 py-2 font-semibold text-white" href="tel:108">Call 108</a>
    {active && <div className="mt-3 flex flex-wrap items-center gap-4 text-sm"><a href="/find-doctors/#specialties-heading" onClick={startDifferentConcern} className="font-semibold underline">Browse specialties for a different concern</a>{canSearch && <span>Or edit your search above and select Find care.</span>}</div>}
  </aside></Wrap>;
}
