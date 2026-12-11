"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */

import { useEffect, useRef, useState } from "react";
import { MAP_STYLE, MAPS_KEY, loadMaps } from "@/lib/map-style";

/* decorative faux street-map (fallback when no API key / geocode fails) */
const AdrMap = () => (
  <svg className="adr-map" viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="320" height="200" fill="#edf0eb" />
    <g stroke="#ffffff" strokeWidth="9" fill="none" strokeLinecap="round">
      <path d="M-10 82 H330" /><path d="M-10 146 H330" />
      <path d="M104 -10 V210" /><path d="M262 -10 V210" />
      <path d="M20 -14 L 210 214" />
    </g>
    <g fill="#e2e6df">
      <rect x="20" y="24" width="62" height="46" rx="6" /><rect x="122" y="22" width="70" height="46" rx="6" />
      <rect x="206" y="20" width="46" height="40" rx="6" /><rect x="122" y="98" width="54" height="38" rx="6" />
      <rect x="200" y="94" width="52" height="42" rx="6" /><rect x="24" y="156" width="52" height="30" rx="6" />
      <rect x="120" y="158" width="44" height="30" rx="6" />
    </g>
    <circle cx="256" cy="122" r="78" fill="#35B34A" opacity="0.12" />
  </svg>
);
/* location pin — same icon as the sidebar's Addresses item (filled green) */
const Pin = () => (
  <span className="adr-pin" aria-hidden="true">
    <svg viewBox="0 0 14 14" fill="none">
      <path fill="#09bf37" fillRule="evenodd" clipRule="evenodd" d="M6.93722 0C3.80576 0 1.23714 2.5168 1.0172 5.72468c-0.102785 1.49922 0.21676 3.08733 1.15424 4.36982 1.05391 1.4418 2.1306 2.4316 3.78024 3.576 0.63337 0.4393 1.46296 0.4393 2.09633 0 1.64964 -1.1444 2.72629 -2.1342 3.78029 -3.576 0.9374 -1.28249 1.257 -2.8706 1.1542 -4.36982C12.7626 2.5168 10.1939 0 7.06247 0h-0.12525Z" />
      <path fill="#033f0f" fillRule="evenodd" clipRule="evenodd" d="M6.99984 4.30005c-0.58151 0 -1.07112 0.16432 -1.41511 0.50831s-0.50831 0.8336 -0.50831 1.41511c0 0.58152 0.16432 1.07112 0.50831 1.41511s0.8336 0.50832 1.41511 0.50832c0.58151 0 1.07112 -0.16433 1.41511 -0.50832s0.50832 -0.83359 0.50832 -1.41511c0 -0.58151 -0.16433 -1.07112 -0.50832 -1.41511s-0.8336 -0.50831 -1.41511 -0.50831Z" />
    </svg>
  </span>
);

/* Interactive Google map for an address; shows the decorative map until the real
   one is ready (and permanently if there's no key or geocoding fails). */
export default function AddressMap({ query }: { query: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!MAPS_KEY) return;
    let cancelled = false;
    loadMaps()
      .then(() => {
        const g = (window as any).google;
        if (cancelled || !g?.maps || !ref.current) return;
        new g.maps.Geocoder().geocode({ address: query }, (res: any, status: string) => {
          if (cancelled || !ref.current || status !== "OK" || !res?.[0]) return;
          const center = res[0].geometry.location;
          const map = new g.maps.Map(ref.current, {
            center,
            zoom: 15,
            disableDefaultUI: true,
            clickableIcons: false,
            gestureHandling: "cooperative",
            styles: MAP_STYLE as any,
          });
          new g.maps.Marker({ position: center, map });
          setReady(true);
        });
      })
      .catch(() => { /* keep the decorative fallback */ });
    return () => { cancelled = true; };
  }, [query]);

  return (
    <>
      {MAPS_KEY && <div ref={ref} className="adr-map adr-gmap" aria-hidden="true" />}
      {!ready && (<><AdrMap /><Pin /></>)}
    </>
  );
}
