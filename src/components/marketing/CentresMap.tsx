"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */

import { useEffect, useMemo, useRef, useState } from "react";
import type maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { MAP_STYLE, loadMaps } from "@/lib/map-style";
import { type Centre, directionsUrl, mapsPinUrl } from "@/lib/centres-data";
import { ArrowRight, Pin } from "./ui";

/* ============================================================
   CentresMap: one Google Map for every listed centre.

   Live map: needs NEXT_PUBLIC_GOOGLE_MAPS_API_KEY. Put it in .env.local
   (`NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=...`) and restart `next dev` / rebuild —
   the site is a static export, so the key is inlined at build time and a key
   added later does nothing until the next build. Restrict it by HTTP referrer.

   No key: a real map still renders, through MapLibre GL with OpenFreeMap's
   free "Positron" vector style (OpenStreetMap data, no key, attribution shown).
   On load its layers are recoloured to the client's Snazzy values (water
   #e9e9e9, land #f5f5f5, roads #ffffff, parks #dedede, transit #f2f2f2, muted
   labels, no POI icons), so both maps read the same. The exact Snazzy JSON on
   Google Maps takes over the moment a key is configured.

   Neither available (WebGL missing or the style failed to load): the finished fallback panel
   below renders instead — styled street pattern, a brand pin per centre and an
   "Open in Google Maps" link — so the page never looks broken.

   Uses the legacy google.maps.Map + Marker so the JSON MAP_STYLE applies
   (AdvancedMarkerElement needs a mapId, which disables JSON styles).
   ============================================================ */

interface Props {
  centres: readonly Centre[];
  activeId: string | null;
  onSelect: (id: string | null) => void;
  className?: string;
}

type Status = "loading" | "ready" | "vector" | "fallback";

/* Hyderabad, used only until the first marker effect centres the map */
const DEFAULT_CENTER = { lat: 17.385, lng: 78.4867 };

/* ---------- pin glyph (shared by the live markers and the fallback) ---------- */
const PIN_PATH = "M18 1.5C9.4 1.5 2.5 8.3 2.5 16.8 2.5 27.6 18 42.5 18 42.5S33.5 27.6 33.5 16.8C33.5 8.3 26.6 1.5 18 1.5Z";

const pinSvg = (fill: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="36" height="44" viewBox="0 0 36 44"><path d="${PIN_PATH}" fill="${fill}" stroke="#ffffff" stroke-width="2"/><circle cx="18" cy="17" r="5.5" fill="#ffffff"/></svg>`;

const pinIcon = (g: any, active: boolean) => {
  const s = active ? 1.25 : 1;
  return {
    url: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(pinSvg(active ? "#0D382B" : "#35B34A"))}`,
    scaledSize: new g.maps.Size(36 * s, 44 * s),
    anchor: new g.maps.Point(18 * s, 44 * s),
  };
};

/* OpenFreeMap "Positron": free vector basemap on OpenStreetMap data, no key; attribution is required */
export const VECTOR_STYLE = "https://tiles.openfreemap.org/styles/positron";

/* Recolour the Positron layers to the Snazzy palette in src/lib/map-style.ts:
   water #e9e9e9, landscape #f5f5f5, roads #ffffff, poi #f5f5f5, parks #dedede,
   transit #f2f2f2, administrative #fefefe, label fill #333 lightened, white
   halo, icons hidden. Every set is wrapped so an unknown layer never throws. */
export function applySnazzyPalette(map: maplibregl.Map) {
  const style = map.getStyle();
  if (!style?.layers) return;
  const set = (id: string, prop: string, value: unknown, layout = false) => {
    try {
      if (layout) map.setLayoutProperty(id, prop, value);
      else map.setPaintProperty(id, prop, value);
    } catch {
      /* layer or property absent in this style version */
    }
  };
  for (const layer of style.layers) {
    const id = layer.id;
    const src = (layer as { "source-layer"?: string })["source-layer"] ?? "";
    const lower = id.toLowerCase();
    if (layer.type === "background") set(id, "background-color", "#f5f5f5");
    else if (layer.type === "fill") {
      if (src === "water" || lower.includes("water")) set(id, "fill-color", "#e9e9e9");
      else if (lower.includes("park") || lower.includes("wood") || lower.includes("grass") || lower.includes("cemetery")) set(id, "fill-color", "#dedede");
      else if (src === "landcover" || src === "landuse" || lower.includes("residential") || lower.includes("land")) set(id, "fill-color", "#f5f5f5");
      else if (src === "building" || lower.includes("building")) { set(id, "fill-color", "#efefef"); set(id, "fill-outline-color", "#e6e6e6"); }
      else if (src === "aeroway" || lower.includes("aeroway")) set(id, "fill-color", "#f2f2f2");
    } else if (layer.type === "fill-extrusion") set(id, "fill-extrusion-color", "#efefef");
    else if (layer.type === "line") {
      if (src === "transportation" || lower.includes("road") || lower.includes("highway") || lower.includes("street") || lower.includes("path") || lower.includes("bridge") || lower.includes("tunnel")) {
        if (lower.includes("rail") || lower.includes("transit")) set(id, "line-color", "#f2f2f2");
        else if (lower.includes("casing") || lower.includes("outline")) set(id, "line-color", "#ededed");
        else set(id, "line-color", "#ffffff");
      } else if (src === "boundary" || lower.includes("boundary") || lower.includes("admin")) set(id, "line-color", "#e2e2e2");
      else if (src === "waterway" || lower.includes("water")) set(id, "line-color", "#e9e9e9");
      else if (lower.includes("rail") || lower.includes("transit")) set(id, "line-color", "#f2f2f2");
    } else if (layer.type === "symbol") {
      set(id, "text-color", "#6f6f6f");
      set(id, "text-halo-color", "#ffffff");
      set(id, "text-halo-width", 1.2);
      set(id, "icon-opacity", 0);
    }
  }
}

/* a pin as a DOM element for maplibregl.Marker */
const makePinEl = (active: boolean) => {
  const el = document.createElement("div");
  el.className = "cm-pin";
  el.style.width = active ? "45px" : "36px";
  el.style.height = active ? "55px" : "44px";
  el.style.cursor = "pointer";
  el.style.transition = "width .25s, height .25s";
  el.innerHTML = pinSvg(active ? "#0D382B" : "#35B34A").replace('width="36" height="44"', 'width="100%" height="100%"');
  return el;
};

const PinGlyph = ({ fill, className = "" }: { fill: string; className?: string }) => (
  <svg viewBox="0 0 36 44" className={className} aria-hidden="true">
    <path d={PIN_PATH} fill={fill} stroke="#ffffff" strokeWidth="2" />
    <circle cx="18" cy="17" r="5.5" fill="#ffffff" />
  </svg>
);

const esc = (s: string) => s.replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch] as string);

/* every centre shares the brand name, so a pin's accessible name carries its area (or city) */
const pinName = (c: Centre) => `${c.name}, ${c.area ?? c.city}`;
const pinLabel = (c: Centre) => `Show ${pinName(c)} on the map`;

/* popup geometry: the popup is pinned above the marker (anchor "bottom") and lifted
   PIN_POPUP_GAP px so its tip clears the enlarged 55px active pin; the fly-to lands
   the pin POPUP_ROOM px below the panel's centre so the bubble has room above it in
   the 300px phone panel */
const PIN_POPUP_GAP = 58;
const POPUP_ROOM = 72;

/* how long a style/tile fetch may hang before the finished fallback panel takes over */
const LOAD_TIMEOUT_MS = 12000;

/* the fallback panel names its pins only while the labels cannot collide */
const MAX_LABELLED_PINS = 3;

/* InfoWindow content lives outside React, hence inline styles */
const infoHtml = (c: Centre) =>
  `<div style="font-family:var(--font-poppins),system-ui,sans-serif;color:#2D2D2D;padding:4px 6px 6px;max-width:240px">` +
  `<div style="font-size:14px;font-weight:500;line-height:1.3">${esc(c.name)}</div>` +
  `<div style="margin-top:4px;font-size:12.5px;line-height:1.45;color:#6E756F">${esc(c.address)}</div>` +
  `<a href="${directionsUrl(c)}" target="_blank" rel="noopener noreferrer" style="display:inline-block;margin-top:8px;font-size:12.5px;font-weight:500;color:#0A7A26;text-decoration:none">Directions &rarr;</a>` +
  `</div>`;

/* ---------- fallback panel ---------- */

/* decorative street pattern in the same pale-grey palette as MAP_STYLE */
const StreetPattern = () => (
  <svg className="absolute inset-0 h-full w-full" viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <pattern id="cm-grid" width="40" height="40" patternUnits="userSpaceOnUse">
        <path d="M40 0H0V40" fill="none" stroke="#ebebeb" strokeWidth="1" />
      </pattern>
      <radialGradient id="cm-glow" cx="50%" cy="46%" r="40%">
        <stop offset="0" stopColor="#35B34A" stopOpacity=".16" />
        <stop offset="1" stopColor="#35B34A" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width="800" height="600" fill="#f5f5f5" />
    <rect width="800" height="600" fill="url(#cm-grid)" />
    <path d="M560 40c70-30 170-10 210 50 30 45 10 110-40 130-70 30-150 0-190-50-30-40-20-105 20-130Z" fill="#e6ebe2" />
    <path d="M-20 470c90-40 200-20 280 30 60 40 140 40 200 0 90-60 200-40 360 20v120H-20Z" fill="#e9e9e9" />
    <g fill="#ececec">
      <rect x="60" y="70" width="150" height="100" rx="12" />
      <rect x="250" y="60" width="130" height="90" rx="12" />
      <rect x="60" y="220" width="120" height="130" rx="12" />
      <rect x="240" y="210" width="160" height="110" rx="12" />
      <rect x="450" y="230" width="120" height="120" rx="12" />
      <rect x="620" y="260" width="130" height="90" rx="12" />
      <rect x="440" y="80" width="90" height="100" rx="12" />
    </g>
    <g fill="none" stroke="#ffffff" strokeLinecap="round">
      <path d="M-20 190H820" strokeWidth="16" />
      <path d="M-20 380H820" strokeWidth="12" />
      <path d="M220 -20V620" strokeWidth="14" />
      <path d="M420 -20V620" strokeWidth="10" />
      <path d="M600 -20V620" strokeWidth="10" />
      <path d="M-20 60L820 520" strokeWidth="18" />
      <path d="M40 -20C120 140 80 300 300 620" strokeWidth="8" />
    </g>
    <rect width="800" height="600" fill="url(#cm-glow)" />
  </svg>
);

/* Place pins inside the panel: a single centre sits near the middle; several are
   spread by normalised lat/lng. The band starts below the chips in the top corners
   (a pin's head reaches 44px above its point) and ends above the Google Maps link;
   labelled sets keep a wider side margin so their name pills stay inside the frame. */
function fallbackPositions(centres: readonly Centre[], labelled: boolean): { id: string; x: number; y: number }[] {
  if (centres.length === 0) return [];
  if (centres.length === 1) return [{ id: centres[0].id, x: 50, y: 46 }];
  const lats = centres.map((c) => c.lat);
  const lngs = centres.map((c) => c.lng);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs);
  const maxLng = Math.max(...lngs);
  const spanLat = maxLat - minLat || 1;
  const spanLng = maxLng - minLng || 1;
  const PAD_X = labelled ? 22 : 14;
  const PAD_TOP = 32;
  const PAD_BOTTOM = 20;
  return centres.map((c) => ({
    id: c.id,
    x: PAD_X + ((c.lng - minLng) / spanLng) * (100 - 2 * PAD_X),
    y: PAD_TOP + ((maxLat - c.lat) / spanLat) * (100 - PAD_TOP - PAD_BOTTOM),
  }));
}

export function CentresMap({ centres, activeId, onSelect, className = "" }: Props) {
  const elRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const markersRef = useRef<Map<string, any>>(new Map());
  const infoRef = useRef<any>(null);
  const vectorRef = useRef<{ lib: typeof maplibregl; map: maplibregl.Map; popup: maplibregl.Popup | null } | null>(null);
  const vMarkersRef = useRef<Map<string, maplibregl.Marker>>(new Map());
  const switchingRef = useRef(false);
  const onSelectRef = useRef(onSelect);
  const [status, setStatus] = useState<Status>("loading");

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  /* 1. boot the map once: Google (with the Snazzy style) when a key is present,
        otherwise MapLibre on OpenFreeMap tiles; the fallback panel only if both fail. */
  useEffect(() => {
    let cancelled = false;
    const vMarkers = vMarkersRef.current;
    const bootVector = () =>
      import("maplibre-gl")
        .then((mod) => {
          const lib = (mod.default ?? mod) as typeof maplibregl;
          if (cancelled || !elRef.current || vectorRef.current) return;
          const map = new lib.Map({
            container: elRef.current,
            style: VECTOR_STYLE,
            center: [DEFAULT_CENTER.lng, DEFAULT_CENTER.lat],
            zoom: 11,
            attributionControl: false,
            cooperativeGestures: true, // plain wheel scrolls the page; Ctrl/Cmd + wheel zooms the map
            pitchWithRotate: false,
            dragRotate: false,
          });
          map.touchZoomRotate.disableRotation();
          map.addControl(new lib.NavigationControl({ showCompass: false, visualizePitch: false }), "top-left");
          map.addControl(new lib.AttributionControl({ compact: true }), "bottom-right"); // the style carries the OpenFreeMap / OpenMapTiles / OSM credit
          /* a style or tile request that fails or hangs before "load" would leave a blank
             canvas under "Loading map…" forever: any pre-load error, or LOAD_TIMEOUT_MS
             without a load event, shows the finished fallback panel instead. A late load
             still promotes the panel to the live map. */
          const loadTimer = window.setTimeout(() => {
            if (!cancelled && !vectorRef.current) setStatus("fallback");
          }, LOAD_TIMEOUT_MS);
          map.once("load", () => {
            window.clearTimeout(loadTimer);
            if (cancelled) {
              map.remove(); // unmounted before the style arrived: the cleanup never saw this map
              return;
            }
            applySnazzyPalette(map);
            vectorRef.current = { lib, map, popup: null };
            setStatus("vector");
          });
          map.on("error", () => {
            if (!vectorRef.current && !cancelled) {
              window.clearTimeout(loadTimer);
              setStatus("fallback");
            }
          });
          map.once("remove", () => window.clearTimeout(loadTimer));
        })
        .catch(() => {
          if (!cancelled) setStatus("fallback");
        });
    loadMaps()
      .then(() => {
        const g = (window as any).google;
        if (cancelled || !g?.maps || !elRef.current) return;
        mapRef.current = new g.maps.Map(elRef.current, {
          center: DEFAULT_CENTER,
          zoom: 13,
          styles: MAP_STYLE,
          disableDefaultUI: true,
          zoomControl: true,
          clickableIcons: false,
          gestureHandling: "cooperative",
          keyboardShortcuts: true,
          backgroundColor: "#f5f5f5",
        });
        infoRef.current = new g.maps.InfoWindow({ maxWidth: 260 });
        infoRef.current.addListener("closeclick", () => onSelectRef.current(null));
        setStatus("ready");
      })
      .catch(() => {
        if (!cancelled) void bootVector();
      });
    return () => {
      cancelled = true;
      if (vectorRef.current) {
        vectorRef.current.map.remove();
        vectorRef.current = null;
        vMarkers.clear();
      }
    };
  }, []);

  /* 2b. vector markers: one per listed centre; refit when the list changes */
  useEffect(() => {
    if (status !== "vector" || !vectorRef.current) return;
    const { lib, map } = vectorRef.current;
    vMarkersRef.current.forEach((m) => m.remove());
    vMarkersRef.current.clear();
    centres.forEach((c) => {
      const el = makePinEl(false);
      el.addEventListener("click", (ev) => { ev.stopPropagation(); onSelectRef.current(c.id); });
      el.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); ev.stopPropagation(); onSelectRef.current(c.id); }
      });
      const marker = new lib.Marker({ element: el, anchor: "bottom" }).setLngLat([c.lng, c.lat]).addTo(map);
      /* after addTo: Marker.addTo overwrites aria-label with the generic "Map marker" */
      el.setAttribute("role", "button");
      el.setAttribute("tabindex", "0");
      el.setAttribute("aria-label", pinLabel(c));
      el.setAttribute("title", pinName(c));
      vMarkersRef.current.set(c.id, marker);
    });
    if (centres.length > 1) {
      const b = new lib.LngLatBounds();
      centres.forEach((c) => b.extend([c.lng, c.lat]));
      map.fitBounds(b, { padding: 56, maxZoom: 15, duration: 0 });
    } else if (centres.length === 1) {
      map.jumpTo({ center: [centres[0].lng, centres[0].lat], zoom: 15 });
    }
  }, [centres, status]);

  /* 3b. vector active pin: darker + larger, fly to it and open its popup */
  useEffect(() => {
    if (status !== "vector" || !vectorRef.current) return;
    const state = vectorRef.current;
    const { lib, map } = state;
    switchingRef.current = true;
    vMarkersRef.current.forEach((m, id) => {
      const on = id === activeId;
      const el = m.getElement();
      el.style.width = on ? "45px" : "36px";
      el.style.height = on ? "55px" : "44px";
      el.style.zIndex = on ? "10" : "1";
      el.setAttribute("aria-pressed", on ? "true" : "false");
      el.innerHTML = pinSvg(on ? "#0D382B" : "#35B34A").replace('width="36" height="44"', 'width="100%" height="100%"');
    });
    state.popup?.remove();
    state.popup = null;
    const active = activeId ? centres.find((c) => c.id === activeId) : undefined;
    if (active) {
      map.flyTo({ center: [active.lng, active.lat], offset: [0, POPUP_ROOM], zoom: Math.max(map.getZoom(), 14), duration: 600 });
      /* explicit anchor: with the automatic one MapLibre flipped the popup below the
         pin in short panels and the fixed upward offset then landed it on the pin.
         focusAfterOpen off: the popup is rebuilt whenever the list changes, and the
         default focus jump took the caret out of the search box after one keystroke */
      const popup = new lib.Popup({ anchor: "bottom", offset: PIN_POPUP_GAP, closeButton: true, closeOnClick: false, focusAfterOpen: false, maxWidth: "260px" })
        .setLngLat([active.lng, active.lat])
        .setHTML(infoHtml(active))
        .addTo(map);
      popup.on("close", () => {
        if (!switchingRef.current && state.popup === popup) onSelectRef.current(null);
      });
      state.popup = popup;
    }
    const t = window.setTimeout(() => { switchingRef.current = false; }, 0);
    return () => window.clearTimeout(t);
  }, [activeId, centres, status]);

  /* 2. Google markers: one per listed centre; refit the viewport when the list changes */
  useEffect(() => {
    if (status !== "ready") return;
    const g = (window as any).google;
    const map = mapRef.current;
    if (!g?.maps || !map) return;
    markersRef.current.forEach((m) => m.setMap(null));
    markersRef.current.clear();
    infoRef.current?.close();
    centres.forEach((c) => {
      const marker = new g.maps.Marker({
        position: { lat: c.lat, lng: c.lng },
        map,
        title: c.name,
        icon: pinIcon(g, false),
        optimized: false,
        zIndex: 1,
      });
      marker.addListener("click", () => onSelectRef.current(c.id));
      markersRef.current.set(c.id, marker);
    });
    if (centres.length > 1) {
      const b = new g.maps.LatLngBounds();
      centres.forEach((c) => b.extend({ lat: c.lat, lng: c.lng }));
      map.fitBounds(b, 64);
      g.maps.event.addListenerOnce(map, "idle", () => {
        if ((map.getZoom() ?? 0) > 16) map.setZoom(16);
      });
    } else if (centres.length === 1) {
      map.setCenter({ lat: centres[0].lat, lng: centres[0].lng });
      map.setZoom(15);
    }
  }, [centres, status]);

  /* 3. Google active pin: darker + larger, pan to it and open its info bubble */
  useEffect(() => {
    if (status !== "ready") return;
    const g = (window as any).google;
    const map = mapRef.current;
    if (!g?.maps || !map) return;
    markersRef.current.forEach((m, id) => {
      const on = id === activeId;
      m.setIcon(pinIcon(g, on));
      m.setZIndex(on ? 10 : 1);
    });
    const active = activeId ? centres.find((c) => c.id === activeId) : undefined;
    const marker = activeId ? markersRef.current.get(activeId) : undefined;
    if (active && marker) {
      map.panTo({ lat: active.lat, lng: active.lng });
      infoRef.current?.setContent(infoHtml(active));
      infoRef.current?.open({ map, anchor: marker });
    } else {
      infoRef.current?.close();
    }
  }, [activeId, centres, status]);

  /* ---------- fallback data ---------- */
  /* with many pins the name labels collide and clip; the selected pin keeps its label */
  const labelAll = centres.length <= MAX_LABELLED_PINS;
  const positions = useMemo(() => fallbackPositions(centres, labelAll), [centres, labelAll]);
  const byId = useMemo(() => new Map(centres.map((c) => [c.id, c])), [centres]);
  const cities = useMemo(() => Array.from(new Set(centres.map((c) => c.city))), [centres]);
  const linkTarget = (activeId && byId.get(activeId)) || centres[0];
  const showFallback = status === "loading" || status === "fallback";
  const countLabel = `${centres.length} ${centres.length === 1 ? "centre" : "centres"}`;

  return (
    <div role="region" aria-label="Map of Mr Yoda diagnostics centres" className={className}>
      {/* the panel owns its positioning context, so the parent's layout classes
          (sticky / static / height / order) can never let the absolute layers escape */}
      <div className="relative isolate h-full w-full overflow-hidden rounded-[28px] border border-hair-strong bg-[#f5f5f5] max-[600px]:rounded-[22px]">
        {/* live map mounts here; sits under the fallback until ready */}
        <div
          ref={elRef}
          data-lenis-prevent
          aria-hidden={showFallback}
          /* inline because maplibre-gl.css sets .maplibregl-map { position: relative } unlayered,
             which beats Tailwind's layered `absolute` and collapsed the map to 0px tall */
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
          className="[&_img]:max-w-none [&_canvas]:max-w-none! [&_.maplibregl-ctrl-group]:rounded-[12px] [&_.maplibregl-ctrl-group]:border-0 [&_.maplibregl-ctrl-group]:shadow-[0_10px_26px_-14px_rgba(10,23,18,.45)] [&_.maplibregl-ctrl-attrib]:rounded-tl-[10px] [&_.maplibregl-ctrl-attrib]:bg-white/85 [&_.maplibregl-ctrl-attrib]:text-[10px] [&_.maplibregl-ctrl-attrib]:text-muted [&_.maplibregl-popup-content]:rounded-[16px] [&_.maplibregl-popup-content]:p-2 [&_.maplibregl-popup-content]:shadow-[0_18px_40px_-20px_rgba(10,23,18,.45)] [&_.maplibregl-popup-close-button]:right-2 [&_.maplibregl-popup-close-button]:top-1.5 [&_.maplibregl-popup-close-button]:text-[18px] [&_.maplibregl-popup-close-button]:text-muted"
        />

        {showFallback && (
          /* z-10: the live map's zoom control (z-index 2 in maplibre-gl.css) would
             otherwise paint through the panel */
          <div className="absolute inset-0 z-10">
            <StreetPattern />

            {/* viewport label: the city list only while it fits on one line */}
            {centres.length > 0 && (
              <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1.5 font-12 font-semibold text-ink-2 ring-1 ring-black/[.05] backdrop-blur-sm">
                {cities.length <= MAX_LABELLED_PINS ? `${cities.join(", ")} · ${countLabel}` : countLabel}
              </span>
            )}
            {status === "loading" && (
              <span className="absolute right-4 top-4 rounded-full bg-white/90 px-3 py-1.5 font-12 font-semibold text-muted ring-1 ring-black/[.05] backdrop-blur-sm">
                Loading map…
              </span>
            )}

            {/* pins */}
            {positions.map(({ id, x, y }) => {
              const c = byId.get(id);
              if (!c) return null;
              const on = id === activeId;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelect(id)}
                  aria-pressed={on}
                  aria-label={pinLabel(c)}
                  title={labelAll || on ? undefined : pinName(c)}
                  style={{ left: `${x}%`, top: `${y}%` }}
                  className={`group absolute -translate-x-1/2 -translate-y-full focus-visible:outline-none ${on ? "z-10" : "z-0"}`}
                >
                  <span
                    aria-hidden
                    className="pointer-events-none absolute left-1/2 top-full h-2.5 w-7 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#0a1712]/20 blur-[3px]"
                  />
                  <span
                    className={`block origin-bottom transition-transform duration-300 ease-[cubic-bezier(.22,.7,.3,1)] ${
                      on ? "scale-125" : "group-hover:scale-110"
                    }`}
                  >
                    <PinGlyph fill={on ? "#0D382B" : "#35B34A"} className="h-11 w-9 drop-shadow-[0_10px_14px_rgba(10,23,18,.28)]" />
                  </span>
                  {(labelAll || on) && (
                    /* phones: of several pins only the selected one is labelled, the 350px panel cannot fit two pills */
                    <span
                      className={`absolute left-1/2 top-[calc(100%+10px)] -translate-x-1/2 whitespace-nowrap rounded-full bg-white px-3 py-1.5 font-13 font-semibold text-ink shadow-[0_12px_28px_-16px_rgba(10,23,18,.45)] ring-1 transition-[box-shadow,color] group-focus-visible:ring-brand ${
                        on ? "ring-brand" : "ring-black/[.06]"
                      } ${!on && centres.length > 1 ? "max-[600px]:hidden" : ""}`}
                    >
                      {c.name}
                      {c.area ? <span className="font-normal text-muted"> · {c.area}</span> : null}
                    </span>
                  )}
                </button>
              );
            })}

            {/* open the real thing */}
            {linkTarget && (
              <a
                href={mapsPinUrl(linkTarget)}
                target="_blank"
                rel="noopener noreferrer"
                className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 font-13 font-semibold text-ink shadow-[0_14px_32px_-18px_rgba(10,23,18,.45)] ring-1 ring-black/[.05] transition-colors hover:bg-[#ecf7ee]"
              >
                <Pin className="h-4 w-4 text-accentink" />
                Open in Google Maps
                <ArrowRight className="h-3.5 w-3.5 -rotate-45" />
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
