"use client";

import { Fragment, createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { LottieLoader } from "@/components/ui/LottieLoader";

/* Region = the header's India/USA switch. It drives currency and catalog scope:
   India runs the full catalog (including radiology) priced in ₹; the USA runs
   300+ blood, swab and urine tests priced in $. Persisted under the same
   localStorage key the LocationSwitcher always used, hydrated post-mount to
   avoid SSR mismatch. A first visit is placed by detectCountry() below. */
export type Country = "India" | "USA";
export const COUNTRY_KEY = "mryoda_country";
const GEO_ASKED_KEY = "mryoda_geo_asked";

/* The visitor's region from their device, with no permission prompt (call of 6 Nov 2026, Charan: "based on
   location it should show the US website automatically"): the time zone first (America/* and Pacific/Honolulu
   are the USA, Asia/Kolkata and Asia/Calcutta are India), then the browser language (en-US), else India,
   the India-first default. A link can force it with ?region=usa or ?region=india. */
function detectCountry(): Country {
  try {
    const q = new URLSearchParams(window.location.search).get("region")?.toLowerCase();
    if (q === "usa" || q === "us") return "USA";
    if (q === "india" || q === "in") return "India";
  } catch { /* ignore */ }
  let tz = "";
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch { /* ignore */ }
  if (/^Asia\/(Kolkata|Calcutta)$/.test(tz)) return "India";
  if (/^America\//.test(tz) || tz === "Pacific/Honolulu" || /^US\//.test(tz)) return "USA";
  const langs = typeof navigator !== "undefined" ? navigator.languages ?? [navigator.language] : [];
  if (langs.some((l) => /^en-US$/i.test(l)) && !langs.some((l) => /-IN$/i.test(l))) return "USA";
  return "India";
}
const regionParam = () => { try { return new URLSearchParams(window.location.search).get("region"); } catch { return null; } };

const RegionContext = createContext<{ country: Country; setCountry: (c: Country) => void }>({
  country: "India",
  setCountry: () => {},
});

/* How long the switch overlay holds: long enough to mask the region's page
   design swapping in (the USA variants are lazy chunks), short enough to feel
   snappy. The last 300ms are the fade-out. */
const SWITCH_HOLD_MS = 1150;
const SWITCH_FADE_MS = 350;

export function RegionProvider({ children }: { children: ReactNode }) {
  const [country, setCountryState] = useState<Country>("India");
  const [resolved, setResolved] = useState(false);
  const countryRef = useRef<Country>("India");
  countryRef.current = country;

  // brand loader shown while the site re-dresses for the other region
  const [switching, setSwitching] = useState<Country | null>(null);
  const [leaving, setLeaving] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const setCountry = useCallback((c: Country) => {
    if (countryRef.current !== c) {
      timers.current.forEach(clearTimeout);
      setLeaving(false);
      setSwitching(c);
      timers.current = [
        setTimeout(() => setLeaving(true), SWITCH_HOLD_MS),
        setTimeout(() => {
          setSwitching(null);
          setLeaving(false);
        }, SWITCH_HOLD_MS + SWITCH_FADE_MS),
      ];
    }
    setCountryState(c);
    try {
      window.localStorage.setItem(COUNTRY_KEY, c);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    let saved: string | null = null;
    try { saved = window.localStorage.getItem(COUNTRY_KEY); } catch { /* Storage may be unavailable. */ }
    /* a ?region= link wins; otherwise respect the visitor's own earlier choice; otherwise detect it */
    const chosen: Country = regionParam() ? detectCountry() : saved === "India" || saved === "USA" ? saved : detectCountry();
    setCountryState(chosen);
    setResolved(true);
    try {
      window.localStorage.setItem(COUNTRY_KEY, chosen);
      window.localStorage.setItem(GEO_ASKED_KEY, "1");
    } catch { /* ignore */ }
  }, []);

  return (
    <RegionContext.Provider value={{ country, setCountry }}>
      {resolved ? <Fragment key={country}>{children}</Fragment> : <div role="status" className="grid min-h-screen place-items-center bg-[#FAFAF7] text-ink">Loading your region…</div>}
      {/* region-switch overlay: clean white field with a faint brand glow while
          prices, catalog and page designs flip to the chosen region */}
      {switching && (
        <div
          aria-live="polite"
          className={`fixed inset-0 z-[200] grid place-items-center bg-white transition-opacity duration-300 ease-out ${
            leaving ? "opacity-0" : "opacity-100"
          }`}
        >
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(560px_360px_at_50%_44%,rgba(53,179,74,.10),transparent_70%)]" />
          <div className="relative flex flex-col items-center">
            <LottieLoader src="/lottie/color-loader.json" size={170} className="-my-6" />
            <p className="mt-3 font-12 font-semibold uppercase tracking-[.22em] text-muted">Changing region</p>
            <p className="mt-1.5 font-22 font-semibold tracking-[-.02em] text-emerald">{switching === "USA" ? "United States" : "India"}</p>
            <p className="mt-1 font-13 text-muted">
              {switching === "USA" ? "USA membership · two yearly visits" : "Prices in ₹ · 3,600+ tests"}
            </p>
          </div>
        </div>
      )}
    </RegionContext.Provider>
  );
}

export const useRegion = () => useContext(RegionContext);
