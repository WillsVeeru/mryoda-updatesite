"use client";

/* Pin the building on a map (8 Dec, Shali): move the map so the pin sits on the building; the area and PIN code fill in
   from the map. The same free basemap as the Mr Yoda centres map (OpenFreeMap Positron in the Snazzy palette, through
   MapLibre), and OpenStreetMap Nominatim for search and the address under the pin (light use only, per its policy).
   The live site can swap in its own maps provider behind the same props. */

import { useEffect, useRef, useState } from "react";
import type maplibregl from "maplibre-gl";
import { VECTOR_STYLE, applySnazzyPalette } from "@/components/marketing/CentresMap";
import { cx } from "./ui";

const CENTRE: [number, number] = [78.3866, 17.4344]; // Yoda Longevity, Inorbit Mall Road, Madhapur (lng, lat)
const inHyd = (la: number, lo: number) => la > 17.2 && la < 17.65 && lo > 78.2 && lo < 78.75;
const NOM = "https://nominatim.openstreetmap.org/";
type NomAddr = Record<string, string | undefined>;
const areaOf = (a: NomAddr = {}) => [...new Set([a.road, a.neighbourhood || a.residential || a.quarter, a.suburb || a.city_district].filter(Boolean))].slice(0, 3).join(", ");
const pinOf = (a: NomAddr = {}) => (String(a.postcode || "").match(/\d{6}/) || [""])[0];

export function MapPick({ start, onPick }: { start?: { lat?: number; lng?: number } | null; onPick: (r: { lat: number; lng: number; area: string; pin: string }) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const pick = useRef(onPick); pick.current = onPick;
  const [st, setSt] = useState<{ t: string; bad?: boolean }>({ t: start?.lat ? "Pinned on the map. Move the map to change it." : "Move the map so the pin sits on your building." });
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [res, setRes] = useState<{ name: string; lat: number; lng: number }[]>([]);

  useEffect(() => {
    let dead = false, n = 0, t: ReturnType<typeof setTimeout>;
    import("maplibre-gl").then(({ default: ml }) => {
      if (dead || !box.current) return;
      const m = new ml.Map({ container: box.current, style: VECTOR_STYLE, center: start?.lat ? [start.lng!, start.lat] : CENTRE, zoom: start?.lat ? 16.5 : 13.5, attributionControl: { compact: true }, cooperativeGestures: false });
      map.current = m;
      m.addControl(new ml.NavigationControl({ showCompass: false }), "bottom-right");
      m.on("load", () => { applySnazzyPalette(m); setLoading(false); });
      m.on("error", () => setLoading(false));
      const look = async () => {
        const c = m.getCenter(), k = ++n;
        if (!inHyd(c.lat, c.lng)) { setSt({ t: "Home collection is in Hyderabad. Move the pin inside the city.", bad: true }); return; }
        setSt({ t: "Finding the address…" });
        try {
          const r = await (await fetch(`${NOM}reverse?format=jsonv2&addressdetails=1&zoom=18&accept-language=en&lat=${c.lat.toFixed(6)}&lon=${c.lng.toFixed(6)}`)).json();
          if (k !== n || dead) return;
          const a = r.address || {}, area = areaOf(a), pin = pinOf(a);
          setSt({ t: area ? `Pinned: ${area}${pin ? ", " + pin : ""}. Now add your flat number and building below.` : "Pinned. Add the area and PIN code yourself." });
          pick.current({ lat: +c.lat.toFixed(6), lng: +c.lng.toFixed(6), area, pin });
        } catch {
          if (k === n && !dead) { setSt({ t: "Pinned. We could not read the address here, so add the area and PIN code yourself." }); pick.current({ lat: +c.lat.toFixed(6), lng: +c.lng.toFixed(6), area: "", pin: "" }); }
        }
      };
      m.on("movestart", () => box.current?.setAttribute("data-moving", "true"));
      /* the first look-up waits for a move, so a saved pin is not overwritten on open */
      m.on("moveend", () => { box.current?.removeAttribute("data-moving"); clearTimeout(t); t = setTimeout(look, 500); });
    }).catch(() => setLoading(false));
    return () => { dead = true; clearTimeout(t); map.current?.remove(); map.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (q.trim().length < 3) { setRes([]); return; }
    const h = setTimeout(async () => {
      try {
        const r = await (await fetch(`${NOM}search?format=jsonv2&limit=5&countrycodes=in&viewbox=78.2,17.65,78.75,17.2&bounded=1&accept-language=en&q=${encodeURIComponent(q)}`)).json();
        setRes((r || []).map((x: { display_name: string; lat: string; lon: string }) => ({ name: x.display_name.split(", ").filter((p) => !/^(Telangana|India|\d{6})$/.test(p)).slice(0, 4).join(", "), lat: +x.lat, lng: +x.lon })));
      } catch { setRes([]); }
    }, 450);
    return () => clearTimeout(h);
  }, [q]);

  const locate = () => {
    if (!navigator.geolocation) return setSt({ t: "This browser cannot share your location. Search or move the map instead.", bad: true });
    setSt({ t: "Finding you…" });
    navigator.geolocation.getCurrentPosition((p) => map.current?.jumpTo({ center: [p.coords.longitude, p.coords.latitude], zoom: 17 }), () => setSt({ t: "Location is off. Search or move the map instead.", bad: true }), { enableHighAccuracy: true, timeout: 10000 });
  };

  return (
    <div className="mb-4">
      <div className="mb-2.5 flex gap-2 max-[600px]:flex-col">
        <div className="relative flex-1">
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search your building, street or area" aria-label="Search for your address on the map" autoComplete="off" className="h-11 w-full rounded-full border border-hair-strong bg-white px-4 font-14 outline-none focus:border-accentink" />
          {res.length > 0 && (
            <ul role="listbox" className="absolute inset-x-0 top-12 z-10 overflow-hidden rounded-[16px] border border-hair-strong bg-white shadow-lg">
              {res.map((r) => <li key={r.name + r.lat}><button type="button" onClick={() => { map.current?.jumpTo({ center: [r.lng, r.lat], zoom: 17 }); setRes([]); setQ(""); }} className="block w-full px-4 py-2.5 text-left font-14 hover:bg-[#ecf7ee]">{r.name}</button></li>)}
            </ul>
          )}
        </div>
        <button type="button" onClick={locate} className="btn-secondary min-h-11 px-4 py-2 font-14">Use my location</button>
      </div>
      <div className="relative h-[260px] overflow-hidden rounded-[18px] bg-[#edf0eb] max-[600px]:h-[220px]">
        {/* maplibre's own CSS sets .maplibregl-map to position: relative, so the map fills an absolute wrapper */}
        <div className="absolute inset-0"><div ref={box} role="application" aria-label="Map. Move the map to put the pin on your building." className="h-full w-full" /></div>
        <svg viewBox="0 0 36 44" aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 h-11 w-9 -translate-x-1/2 -translate-y-full drop-shadow"><path d="M18 1C8.6 1 1 8.4 1 17.6 1 30 18 43 18 43s17-13 17-25.4C35 8.4 27.4 1 18 1Z" fill="#08711F" stroke="#fff" strokeWidth="2" /><circle cx="18" cy="17" r="5.5" fill="#fff" /></svg>
        {loading && <p className="absolute inset-0 grid place-items-center t-caption">Loading the map…</p>}
      </div>
      <p role="status" className={cx("mt-2 t-caption", st.bad && "text-attention")}>{st.t}</p>
    </div>
  );
}
