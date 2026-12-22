"use client";

import { useEffect, useRef, useState, useCallback, type FormEvent } from "react";
import gsap from "gsap";
import { usePathname } from "next/navigation";
import { useCart } from "./CartProvider";
import { useVisitVersion, visit } from "@/lib/longevity/store";
import { openVisit } from "@/components/longevity/ui";
import { useRegion, type Country } from "@/context/region.context";
import { hiddenInRegion } from "@/lib/region-features";
import { useAccount } from "@/context/account.context";
import { TESTS, getPrice } from "@/lib/shop-data";
import { SearchPanel } from "./SearchPanel";
import { Button, Search, CartIcon, ArrowUp, Pin, Chevron, Check, Close } from "./ui";
import { CITIES, setCityPreference, shortCity, useSelectedCity, type ServiceCity } from "@/lib/city";
import { CallbackFloat } from "@/components/yodaara/CallbackRequest";
import { useFabDodge } from "@/hooks/useFabDodge";

/* 3×3 grid of small rounded rectangles — the menu trigger, sits inside a circle button */
function DotsGrid({ className = "h-[17px] w-[17px]" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      {[4.5, 12, 19.5].map((y) =>
        [4.5, 12, 19.5].map((x) => <rect key={`${x}-${y}`} x={x - 1.7} y={y - 1.7} width="3.4" height="3.4" rx="1.1" />)
      )}
    </svg>
  );
}

const CBC = TESTS.find((t) => t.slug === "complete-blood-count")!;

const NAV: readonly [string, string][] = [
  ["/what-we-test", "What we test"], // USA only (hiddenInRegion)
  ["/shop-tests", "Explore Tests"],
  ["/dna-decoder", "DNA Decoder"],
  ["/medmatch", "MedMatch"],
  ["/yodaara", "Yodaara"],
  ["/longevity", "Longevity"], // India only (hiddenInRegion)
  ["/myhealth", "My Health"],
  ["/find-doctors", "Consult a doctor"],
  ["/epharmacy", "Medicines"],
];
const TEST_NAV = NAV.filter(([href]) => !["/myhealth", "/find-doctors", "/epharmacy"].includes(href));
const CARE_NAV = NAV.filter(([href]) => href === "/find-doctors" || href === "/epharmacy");
const SUBNAV: readonly [string, string][] = [
  ["#overview", "Overview"],
  ["#tested", "What's measured"],
  ["#how", "How it works"],
];

/* strip the trailing slash the static export adds, so "/shop-tests/" matches "/shop-tests" */
const normalizePath = (p: string) => (p.length > 1 ? p.replace(/\/$/, "") : p);
/* is this nav link the current page? sub-pages light up their parent nav item
   (e.g. /tests/* and the CBC page → Explore Tests, /dna-tests/* → DNA Decoder) */
function isNavActive(norm: string, href: string): boolean {
  if (href === "/shop-tests") return norm === "/shop-tests" || norm.startsWith("/tests") || norm === "/complete-blood-count";
  if (href === "/dna-decoder") return norm === "/dna-decoder" || norm.startsWith("/dna-tests");
  if (href === "/medmatch") return norm === "/medmatch" || norm.startsWith("/medmatch-tests");
  if (href === "/yodaara") return norm === "/yodaara" || norm.startsWith("/yodaara/");
  if (href === "/longevity") return norm === "/longevity" || norm.startsWith("/longevity/");
  if (href === "/what-we-test") return norm === "/what-we-test" || norm.startsWith("/what-we-test/");
  if (href === "/find-doctors") return norm === "/find-doctors" || norm.startsWith("/find-doctors/");
  if (href === "/epharmacy") return norm === "/epharmacy" || norm.startsWith("/epharmacy/");
  if (href === "/myhealth") return norm === "/myhealth" || norm.startsWith("/account/myhealth");
  return norm === href;
}

function HeaderNavGroup({ title, items, norm, clear }: { title: string; items: readonly [string, string][]; norm: string; clear: boolean }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const active = items.some(([href]) => isNavActive(norm, href));
  useEffect(() => {
    if (!open) return;
    const closeOutside = (event: PointerEvent) => { if (!ref.current?.contains(event.target as Node)) setOpen(false); };
    const closeEscape = (event: KeyboardEvent) => { if (event.key === "Escape") { setOpen(false); ref.current?.querySelector("button")?.focus(); } };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeEscape);
    return () => { document.removeEventListener("pointerdown", closeOutside); document.removeEventListener("keydown", closeEscape); };
  }, [open]);
  return <div ref={ref} className="relative">
    <button type="button" aria-expanded={open} aria-haspopup="true" onClick={() => setOpen(value => !value)} className={`relative flex items-center gap-1 whitespace-nowrap px-2.5 py-2 text-[14px] font-medium transition-colors max-[1340px]:px-2 max-[1340px]:text-[13.5px] after:absolute after:bottom-[3px] after:left-1/2 after:h-[2px] after:w-[calc(100%-20px)] after:-translate-x-1/2 after:rounded-full after:bg-brand after:content-[''] ${active || open ? "after:opacity-100" : "after:opacity-0 hover:after:opacity-100"} ${clear ? "text-white/90 hover:text-white" : "text-[#586159] hover:text-[#0a1712]"}`}>
      {title}<Chevron className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`} />
    </button>
    {open && <div className="absolute left-0 top-[calc(100%+10px)] z-[90] min-w-[240px] rounded-[18px] border border-[#dfebe2] bg-white p-2 shadow-[0_18px_50px_#0a171226]" aria-label={`${title} links`}>
      {items.map(([href, label]) => <a key={href} href={href} onClick={() => setOpen(false)} aria-current={isNavActive(norm, href) ? "page" : undefined} className={`block rounded-xl px-4 py-3 text-sm font-medium transition-[background-color,padding-left,color] duration-200 hover:bg-[#edf7ef] hover:!pl-4 ${isNavActive(norm, href) ? "bg-[#edf7ef] text-[#187a39] !pl-4" : "text-[#173d2c]"}`}>{label}</a>)}
    </div>}
  </div>;
}

/* true once the viewport's bottom edge is within `px` of the page's end: the FAQ block and the
   footer on most pages. Recomputed on scroll and resize; the first read waits a frame so it never
   sets state inside the effect itself. */
function useNearEnd(px: number) {
  const [near, setNear] = useState(false);
  useEffect(() => {
    const on = () => setNear(document.documentElement.scrollHeight - (window.scrollY + window.innerHeight) < px);
    const raf = window.requestAnimationFrame(on);
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
    };
  }, [px]);
  return near;
}
/* Has the page scrolled? One boolean with a dead band (on past `on`, off again only under `off`), read
   once per frame, so the header never flips back and forth around a threshold and never re-renders
   on every scroll event. (2026-09-17: the old header condensed to a narrower green pill on the way
   down and sprang back to full width on any 4px upward move, which read as a width jerk.) */
function useScrolled(on = 40, off = 6) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    let raf = 0;
    let cur = false;
    const read = () => {
      raf = 0;
      const y = window.scrollY;
      const next = cur ? y > off : y > on;
      if (next !== cur) {
        cur = next;
        setScrolled(next);
      }
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(read);
    };
    raf = window.requestAnimationFrame(read); // first read next frame (a reload mid-page starts white)
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, [on, off]);
  return scrolled;
}
function useScrollY() {
  const [y, setY] = useState(0);
  useEffect(() => {
    const on = () => setY(window.scrollY);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return y;
}

/* Navbar location switch — a two-level Region + City picker. India cities run
   through @/lib/city (CustomEvent sync keeps the home hero art and every other
   consumer in step); the USA list mirrors the service areas the coverage
   checker knows about and persists separately, since ServiceCity is an
   India-only type. Region flips drive currency + catalog scope site-wide. */
const REGION_FLAGS: Record<Country, string> = { India: "🇮🇳", USA: "🇺🇸" };
const USA_CITIES: readonly string[] = []; // Launch coverage is verified by recipient ZIP, not the selected region.
const USA_CITY_KEY = "mryoda_city_usa";

function LocationSwitcher({ clear, compact = false }: { clear: boolean; compact?: boolean }) {
  const [open, setOpen] = useState(false);
  const { country, setCountry } = useRegion(); // drives currency + catalog scope site-wide
  const city = useSelectedCity();
  const [usaCity, setUsaCity] = useState<string>("USA");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // hydrate the USA city post-mount (India city hydrates inside useSelectedCity)
    try {
      const saved = window.localStorage.getItem(USA_CITY_KEY);
      if (saved && (USA_CITIES as readonly string[]).includes(saved)) setUsaCity(saved);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const activeCity = country === "India" ? city : usaCity;

  // dropdown stays open after a region flip so the user can pick a city next
  const flipCountry = (c: Country) => {
    if (c !== country) setCountry(c);
  };

  const pickCity = (c: string) => {
    if (country === "India") {
      setCityPreference(c as ServiceCity);
    } else {
      setUsaCity(c);
      try {
        window.localStorage.setItem(USA_CITY_KEY, c);
      } catch {
        /* ignore */
      }
    }
    setOpen(false);
  };

  const cities: readonly string[] = country === "India" ? CITIES : USA_CITIES;
  const track = clear ? "border-white/25 bg-white/10 hover:bg-white/15" : "border-[#e7e8e4] bg-white hover:bg-[#ecf7ee]";
  const dim = clear ? "text-white/70" : "text-[#586159]";

  return (
    <div ref={ref} className={`site-header-location relative ${compact ? "max-[768px]:hidden" : "max-[1280px]:hidden"}`}>
      {/* trigger: pin + flag + city name + chevron */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Region ${country}, city ${activeCity}. Change region or city`}
        className={`flex items-center gap-1.5 rounded-full border py-1.5 transition-colors ${compact ? "px-2" : "px-2.5"} ${track}`}
      >
        <Pin className={`h-[15px] w-[15px] shrink-0 ${dim}`} />
        <span aria-hidden className="text-[14px] leading-none">{REGION_FLAGS[country]}</span>
        {!compact && <span className={`text-[13px] font-semibold leading-none ${clear ? "text-white" : "text-ink"}`}>{shortCity(activeCity)}</span>}
        <Chevron className={`h-4 w-4 transition-transform duration-200 ${dim} ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="absolute right-0 top-[calc(100%+10px)] z-50 w-[300px] overflow-hidden rounded-[26px] border border-[#e7e8e4] bg-white p-4 shadow-[0_24px_60px_-20px_rgba(10,23,18,.35)]">
          {/* region: a two-way switch in a soft track, the chosen side a white pill (the reference dropdown, 2026-09-18) */}
          <div role="radiogroup" aria-label="Region" className="grid grid-cols-2 gap-1 rounded-full bg-[#eef0ec] p-1.5">
            {(["India", "USA"] as const).map((c) => {
              const on = c === country;
              return (
                <button
                  key={c}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => flipCountry(c)}
                  className={`flex items-center justify-center gap-2 rounded-full py-2.5 text-[15px] font-medium transition-[background-color,color,box-shadow] duration-200 ${
                    on ? "bg-white text-ink shadow-[0_4px_14px_-8px_rgba(10,23,18,.35)]" : "text-ink-2 hover:text-ink"
                  }`}
                >
                  <span aria-hidden className="text-[17px] leading-none">{REGION_FLAGS[c]}</span>
                  {c}
                </button>
              );
            })}
          </div>
          <p className="mt-4 border-t border-[#eceee9] pt-4 t-eyebrow text-ink-3">{country === "USA" ? "Collection coverage" : `Cities in ${country}`}</p>{country === "USA" && <p className="mt-3 font-14 text-ink-2">Availability is checked using the recipient’s ZIP during collection review.</p>}
          <div role="listbox" aria-label={`Cities in ${country}`} className="loc-scroll mt-2 max-h-[312px] overflow-y-auto pr-3">
            {cities.map((c) => {
              const on = c === activeCity;
              return (
                <button
                  key={c}
                  type="button"
                  role="option"
                  aria-selected={on}
                  onClick={() => pickCity(c)}
                  className={`flex w-full items-center justify-between rounded-[16px] px-4 py-3 text-left text-[17px] transition-colors ${
                    on ? "bg-[#f1f3ef] font-medium text-ink" : "font-normal text-ink-2 hover:bg-[#ecf7ee] hover:text-ink"
                  }`}
                >
                  {c}
                  {on && <Check className="h-[18px] w-[18px] text-brand" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

/* Brand logo, inlined from public/"dark logo mr yoda.svg" so the wordmark can be
   recolored for the dark navbar: the "yoda" text (originally #0d382b) is rendered
   white to read on the dark bar, while the mascot/circle keep the brand green and
   "mr" stays white. */
export function Logo({ className = "", onDark = false }: { className?: string; onDark?: boolean }) {
  return (
    <svg viewBox="0 0 576 128.28" className={className} aria-hidden="true" focusable="false">
      {/* "yoda" wordmark: white on a dark navbar, brand dark-green (#0d382b) on a light one */}
      <path fill={onDark ? "#fff" : "#0d382b"} style={{ transition: "fill .3s ease" }} d="M325.96,26.32h27.21l-22.04,73.18c-3.19,9.55-8.17,16.42-14.9,20.69-6.73,4.24-15.64,6.15-26.71,5.7v-22.99c4.4,0,7.79-.33,10.12-.99,2.33-.66,4.19-1.85,5.58-3.61l-25.91-72.01h27.21l11.54,35.05,7.91-35.05v.03ZM387.14,93.8c9.77,0,18.03-3.31,24.76-9.97,6.73-6.66,10.12-14.87,10.12-24.69s-3.37-18.03-10.12-24.69c-6.73-6.66-14.99-9.97-24.76-9.97s-18.03,3.31-24.76,9.97c-6.73,6.66-10.12,14.87-10.12,24.69s3.39,18.03,10.18,24.69c6.79,6.66,15.02,9.97,24.7,9.97ZM379.29,67.46c-2.04-2.15-3.04-4.93-3.04-8.33s1-6.18,3.04-8.33c2.03-2.15,4.63-3.22,7.85-3.22s5.81,1.08,7.85,3.22c2.04,2.15,3.04,4.93,3.04,8.33s-1,6.18-3.04,8.33c-2.03,2.15-4.63,3.22-7.85,3.22s-5.82-1.08-7.85-3.22ZM473.72,32.2c-4.16-5.17-9.95-7.73-17.38-7.73-8.73,0-15.85,3.28-21.39,9.85-5.52,6.57-8.29,14.84-8.29,24.81s2.78,18.24,8.29,24.81c5.52,6.57,12.66,9.85,21.39,9.85,7.44,0,13.22-2.57,17.38-7.73v5.91h23.99V.05h-23.99v32.16ZM453.83,67.91c-2.12-2.36-3.19-5.28-3.19-8.81s1.06-6.42,3.19-8.81c2.12-2.36,4.9-3.55,8.35-3.55s6.26,1.19,8.35,3.55c2.12,2.36,3.19,5.28,3.19,8.81s-1.06,6.45-3.19,8.81c-2.12,2.36-4.9,3.55-8.35,3.55s-6.23-1.19-8.35-3.55ZM552.01,32.2c-4.16-5.17-9.95-7.73-17.38-7.73-8.73,0-15.85,3.28-21.39,9.85-5.52,6.57-8.29,14.84-8.29,24.81s2.78,18.24,8.29,24.81c5.52,6.57,12.66,9.85,21.39,9.85,7.44,0,13.22-2.57,17.38-7.73v5.91h23.99V26.32h-23.99v5.91-.03ZM532.12,67.91c-2.13-2.36-3.19-5.28-3.19-8.81s1.06-6.42,3.19-8.81c2.12-2.36,4.9-3.55,8.35-3.55s6.26,1.19,8.35,3.55c2.12,2.36,3.19,5.28,3.19,8.81s-1.06,6.45-3.19,8.81c-2.12,2.36-4.9,3.55-8.35,3.55s-6.26-1.19-8.35-3.55Z" />
      {/* mascot */}
      <g fill="#0db14b">
        <path d="M124.38,9.39c-24.32,2.84-38.1,12.33-45.18,19.35-4.52,4.48-6.29,7.91-6.29,7.91,5.51,6.29,8.75,13.59,10.62,20.48,0,0-.01,0-.02,0,3.66,13.44,2.1,25.32,2.1,25.32,15.92-7.1,25.62-17.24,31.38-27.7,0,0,.01,0,.02,0,6.58-11.88,8.17-24.18,8.26-32.96h.03c.09-7.46-.91-12.39-.91-12.39Z" />
        <path d="M52.22,36.54v.03c-3.19,3.59-5.63,7.44-7.5,11.45-5,10.66-5.89,21.82-5.89,28.37,0,2.83.16,4.81.23,5.53.03.2.03.26.03.26-14.98-6.78-24.33-16.33-30.15-26.23-.26-.46-.53-.92-.79-1.38C.11,40.03-.42,24.82.17,16.1c.3-4.54.89-7.27.89-7.27,39.57,4.97,51.05,27.52,51.15,27.72Z" />
        <path d="M72.99,19.52v.07c0,2.86-1.15,5.43-2.93,7.27-1.91,1.97-4.54,3.19-7.47,3.16-5.6-.03-10.14-4.58-10.27-10.2v-.3c.03-5.79,4.67-10.47,10.4-10.43,5.66,0,10.27,4.71,10.27,10.43Z" />
        <path d="M74.99,98.66v.03c-4.02,17.84-12.87,29.59-12.87,29.59-8.79-14.98-12.67-28.7-13.66-40.72v-.03c-1.28-14.98,1.88-27.29,5.56-36.08,4.02-9.51,8.53-14.88,8.53-14.88,4.54,6.55,7.83,13.03,10.11,19.32v.03c5.69,15.87,5.1,30.68,2.34,42.73Z" />
      </g>
      {/* green circle badge */}
      <path fill="#0db14b" d="M268.65,62.97v.03c0,34.79-27.85,62.94-62.21,62.94-20.94,0-39.44-10.47-50.73-26.47-7.28-10.27-11.52-22.88-11.52-36.5,0-34.76,27.85-62.97,62.21-62.97,12.41,0,23.93,3.69,33.64,10.04l.03.03c17.19,11.12,28.57,30.68,28.57,52.9Z" />
      {/* "mr" wordmark (white, sits on the green circle) */}
      <g fill="#fff">
        <path d="M217.39,33.96v55.96h-14.23v-30.14l-13.59,22.47h-1.44l-13.51-22.39v30.06h-14.31v-55.96h14.31l14.23,23.9,14.31-23.9h14.23Z" />
        <path d="M235.77,57.39c.75-2.61,2.24-4.64,4.48-6.08,2.24-1.44,4.74-2.16,7.52-2.16v14.71c-3.04-.48-5.8.08-8.27,1.68s-3.72,4.21-3.72,7.84v16.55h-13.27v-39.97h13.27v7.44Z" />
        <path d="M250.17,91.05c-2.35,0-4.33-.81-5.96-2.44-1.63-1.63-2.44-3.58-2.44-5.88s.83-4.25,2.48-5.88c1.65-1.63,3.62-2.44,5.92-2.44s4.25.81,5.88,2.44c1.62,1.63,2.44,3.59,2.44,5.88s-.81,4.25-2.44,5.88c-1.63,1.63-3.59,2.44-5.88,2.44Z" />
      </g>
    </svg>
  );
}

export function Announce() {
  return (
    <div className="relative z-30 px-4 pt-3.5 max-[600px]:px-3 max-[600px]:pt-2.5">
      <div className="mx-auto max-w-[1280px] rounded-2xl border border-white/12 bg-ink/75 px-5 py-[11px] text-center font-13 text-[#e7ece9] tracking-[.01em] backdrop-blur-md shadow-[0_10px_30px_-14px_rgba(0,0,0,.6)] max-[600px]:px-4">
        <span className="inline-block w-[5px] h-[5px] rounded-full bg-brand mr-2 align-middle" />
        Limited time: <b className="text-white font-semibold">save 20%</b> on foundational wellness panels. Physician oversight included.
      </div>
    </div>
  );
}

/* Full site menu in a glass drawer sliding in from the right (all viewports),
   opened by the dots-grid button in the header pill on every page;
   holds every nav page, the location picker, account shortcuts and a promo card. */
function MenuDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { user, signOut } = useAccount();
  const { country, setCountry } = useRegion();
  const norm = normalizePath(usePathname());
  const city = useSelectedCity();
  const [usaCity, setUsaCity] = useState<string>("USA");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(USA_CITY_KEY);
      if (saved && (USA_CITIES as readonly string[]).includes(saved)) setUsaCity(saved);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    // lock the page behind the drawer, restoring whatever another overlay set
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = prev;
    };
  }, [open, onClose]);

  const pickCity = (c: string) => {
    if (country === "India") {
      setCityPreference(c as ServiceCity);
    } else {
      setUsaCity(c);
      try {
        window.localStorage.setItem(USA_CITY_KEY, c);
      } catch {
        /* ignore */
      }
    }
  };
  const drawerCities: readonly string[] = country === "India" ? CITIES : USA_CITIES;
  const drawerCity = country === "India" ? city : usaCity;

  return (
    <div className={`fixed inset-0 z-[80] ${open ? "" : "pointer-events-none"}`} aria-hidden={!open} data-lenis-prevent>
      <button
        aria-label="Close menu"
        tabIndex={open ? 0 : -1}
        onClick={onClose}
        className={`absolute inset-0 bg-[#0a1712]/45 backdrop-blur-sm transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`}
      />
      <div
        className={`absolute right-0 top-0 flex h-full w-[520px] max-w-[94vw] flex-col overflow-hidden rounded-l-[28px] border-l border-white/20 bg-[#0d382b]/60 backdrop-blur-2xl backdrop-brightness-[.6] backdrop-saturate-150 ${open ? "shadow-[inset_0_1px_0_rgba(255,255,255,.18),0_24px_80px_-20px_rgba(10,23,18,.6)]" : "shadow-[inset_0_1px_0_rgba(255,255,255,.18)]"} transition-[transform,box-shadow] duration-[380ms] ease-[cubic-bezier(.22,.7,.3,1)] ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* header — title left, account actions + the same dots button (now closing) right */}
        <div className="flex items-center justify-between gap-3 px-7 pb-3 pt-6 max-[600px]:gap-2 max-[600px]:px-4">
          <span className="text-[30px] font-semibold tracking-[-.02em] text-white">Menu</span>
          <div className="flex items-center gap-2">
            {user ? (
              <a href="/account" onClick={onClose} className="rounded-full bg-white px-5 py-2.5 text-[14px] font-semibold text-[#0a1712] transition-colors hover:bg-[#ecf7ee]">
                My account
              </a>
            ) : (
              <>
                <a href="/login" onClick={onClose} className="whitespace-nowrap px-2.5 py-2 text-[15px] font-semibold text-white transition-opacity hover:opacity-70 max-[600px]:px-1.5 max-[600px]:text-[14px]">
                  Log in
                </a>
                <a href="/membership" onClick={onClose} className="whitespace-nowrap rounded-full bg-white px-5 py-2.5 text-[14px] font-semibold text-[#0a1712] transition-colors hover:bg-[#ecf7ee] max-[600px]:px-4">
                  Membership
                </a>
              </>
            )}
            <button
              aria-label="Close menu"
              onClick={onClose}
              className="grid h-10 w-10 place-items-center rounded-full text-white transition-colors hover:bg-white/10"
            >
              <DotsGrid />
            </button>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-7 pb-7 max-[600px]:px-5">
          <nav aria-label="Main menu" className="space-y-6 pt-3">
            {([{ title: "Tests", items: TEST_NAV }, { title: "Care", items: CARE_NAV }] as const).map(group => {
              const links = group.items.filter(([href]) => !hiddenInRegion(href, country));
              if (!links.length) return null;
              return <div key={group.title}>
                <h2 className="mb-2 text-[15px] font-medium text-white/60">{group.title}</h2>
                <div className="grid gap-1">
                  {links.map(([href, label]) => <a key={href} href={href} onClick={onClose} aria-current={isNavActive(norm, href) ? "page" : undefined} className={`w-fit rounded-lg py-1.5 text-[25px] font-semibold leading-[1.2] tracking-[-.02em] transition-opacity hover:opacity-70 max-[600px]:text-[22px] ${isNavActive(norm, href) ? "text-brand-bright" : "text-white"}`}>{label}</a>)}
                </div>
              </div>;
            })}
            <a href="/myhealth" onClick={onClose} aria-current={isNavActive(norm, "/myhealth") ? "page" : undefined} className={`block w-fit rounded-lg py-1.5 text-[25px] font-semibold leading-[1.2] tracking-[-.02em] transition-opacity hover:opacity-70 max-[600px]:text-[22px] ${isNavActive(norm, "/myhealth") ? "text-brand-bright" : "text-white"}`}>My Health</a>
          </nav>

          {/* location — region, then the active region's cities */}
          <p className="mt-9 text-[15px] text-white/60">Region</p>
          <div className="mt-2.5 flex gap-2" role="group" aria-label="Region">
            {(["India", "USA"] as const).map((c) => {
              const on = c === country;
              return (
                <button
                  key={c}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setCountry(c)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[13px] transition-colors ${on ? "border-brand bg-brand/20 font-semibold text-brand-bright" : "border-white/25 text-white/85 hover:bg-white/10"}`}
                >
                  <span aria-hidden>{REGION_FLAGS[c]}</span>
                  {c}
                </button>
              );
            })}
          </div>
          <p className="mt-5 text-[15px] text-white/60">{country === "USA" ? "Collection availability is checked by recipient ZIP." : "Select your city"}</p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {drawerCities.map((c) => {
              const on = c === drawerCity;
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => pickCity(c)}
                  className={`rounded-full border px-3 py-1.5 text-[13px] transition-colors ${on ? "border-brand bg-brand/20 font-semibold text-brand-bright" : "border-white/25 text-white/85 hover:bg-white/10"}`}
                >
                  {c}
                </button>
              );
            })}
          </div>

          {/* secondary link columns */}
          <div className="mt-9 grid grid-cols-2 gap-8">
            <div>
              <p className="text-[15px] text-white/60">Account</p>
              <div className="mt-2 grid gap-1">
                {[["/account", "My account"], ["/account/appointments", "Appointments"], ["/account/prescriptions", "Prescriptions"], ["/account/orders", "Orders"], ["/account/reports", "Reports"], ["/account/addresses", "Addresses"]].map(([h, t]) => (
                  <a key={h} href={h} onClick={onClose} className="w-max py-1 text-[16px] font-medium text-white transition-opacity hover:opacity-70">{t}</a>
                ))}
              </div>
            </div>
            <div>
              <p className="text-[15px] text-white/60">Orders</p>
              <div className="mt-2 grid gap-1">
                {[["/account/orders/medicines", "Medicine orders"], ["/cart", "Your cart"], ["/track-order", "Track an order"], ["/checkout", "Checkout"]].map(([h, t]) => (
                  <a key={h} href={h} onClick={onClose} className="w-max py-1 text-[16px] font-medium text-white transition-opacity hover:opacity-70">{t}</a>
                ))}
              </div>
            </div>
          </div>

          {/* promo card */}
          <div className="relative mt-9 h-[190px] overflow-hidden rounded-[18px]">
            <img src="/character/mryoda-active-wellness.jpg" alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover object-center" />
            <div aria-hidden className="absolute inset-0 bg-[linear-gradient(90deg,rgba(9,18,13,.72)_0%,rgba(9,18,13,.3)_60%,rgba(9,18,13,.05)_100%)]" />
            <div className="relative flex h-full flex-col justify-center p-6">
              <p className="max-w-[260px] text-[21px] font-bold uppercase italic leading-[1.02] tracking-[-.01em] text-white">
                Guessing isn&rsquo;t a plan. Testing is.
              </p>
              <a
                href="/shop-tests"
                onClick={onClose}
                className="mt-4 inline-flex w-max items-center rounded-full bg-white px-5 py-2.5 text-[13.5px] font-semibold text-ink transition-colors hover:bg-[#eef6ef]"
              >
                Learn more
              </a>
            </div>
          </div>

          {user && (
            <div className="mt-6 flex items-center justify-between rounded-full bg-white/10 px-4 py-2.5">
              <span className="truncate font-14 font-semibold text-white">Hi, {user.name.split(" ")[0]}</span>
              <button onClick={() => { signOut(); onClose(); }} className="font-13 font-semibold text-brand-bright">Sign out</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* Header CTA on every page: "Sign in" while signed out. The "Become a member" pill left the bar
   in both regions on 2026-09-17 (user: "no need become a member button in navbar"); membership is
   reached from the menu drawer and the pages themselves. Nothing while signed in (account lives in
   the menu drawer) or in the condensed bar, where the menu button is the way in. `dark` flips the
   palette for bars over a dark hero. */
function MemberCta({ compact = false, dark = false }: { compact?: boolean; dark?: boolean }) {
  const { user } = useAccount();
  if (compact || user) return null;
  return (
    <a
      href="/login"
      className={`whitespace-nowrap px-2.5 py-2 text-[14.5px] font-semibold transition-opacity hover:opacity-70 max-[1100px]:hidden ${dark ? "text-white" : "text-[#0a1712]"}`}
    >
      Sign in
    </a>
  );
}

export function Header() {
  const { country } = useRegion(); // hides product links the region does not offer
  const { count, bump, openDrawer } = useCart();
  const pathname = usePathname();
  // Pages with a full-bleed dark hero (home, DNA Decoder) float a dark glass pill
  // over the hero; scrolling turns every page's pill white. The geometry never changes.
  const norm = normalizePath(pathname);
  const membershipCheckout = norm === "/membership/checkout";
  /* the Yoda Longevity visit (its own cart, lib/longevity/store.ts) counts in the header cart too; on the Longevity
     pages, or when it is all there is, the cart button opens "Your visit" (9 Dec 2026). -1 until hydrated */
  const visitV = useVisitVersion();
  const visitCount = visitV >= 0 ? visit.items.length : 0;
  const [medicineCount, setMedicineCount] = useState(0);
  useEffect(() => {
    const sync = () => {
      try {
        const state = JSON.parse(localStorage.getItem("mryoda-state-v1") || "{}");
        setMedicineCount(Array.isArray(state.cart) ? state.cart.reduce((total: number, item: { qty?: number }) => total + Math.max(0, Number(item.qty) || 0), 0) : 0);
      } catch { setMedicineCount(0); }
    };
    const changed = (event: StorageEvent) => { if (!event.key || event.key === "mryoda-state-v1") sync(); };
    const initial = requestAnimationFrame(sync);
    window.addEventListener("storage", changed);
    return () => { cancelAnimationFrame(initial); window.removeEventListener("storage", changed); };
  }, []);
  const headerCartCount = membershipCheckout ? 1 : count + visitCount + medicineCount;
  const openHeaderCart = () => {
    if (!membershipCheckout) {
      if (norm === "/epharmacy") {
        window.dispatchEvent(new Event("care-flow:open-cart"));
        return;
      }
      if (medicineCount && !count && !visitCount) {
        window.location.assign("/epharmacy/#cart");
        return;
      }
      if (visitCount && (/^\/longevity(\/|$)/.test(norm) || !count)) openVisit();
      else openDrawer();
      return;
    }
    document.getElementById("membership-order-summary")?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "start",
    });
  };
  /* /medmatch sits on a bright amber hero now, so it uses the dark header controls */
  // "/" shows the membership page (2026-09-15): dark only over the USA photo hero, light on India's club page
  /* Yodaara: the USA hero is a dark photo; India's (2026-10-12) is a light cream hero, so dark controls */
  /* USA restores the original film hero (6 Nov); India visitors keep the light genes + blood hero. */
  /* /myhealth opens on the portal's light horizon card (19 Oct), so dark controls */
  /* /what-we-test (USA) opens on a dark teal portrait (13 Nov), so light controls */
  const { user: headerUser, hydrated: headerHydrated } = useAccount();
  const filmHero = country === "USA" || (headerHydrated && !!headerUser?.member);
  /* the Lounge pages keep the light header: their hero is a photograph with the words in a white band */
  const darkHero = norm === "/dna-decoder" || (norm === "/yodaara" && country !== "India") || norm === "/signup" || (norm === "/what-we-test" && country === "USA") || ((norm === "/" || norm === "/membership") && filmHero);
  const headerRef = useRef<HTMLElement>(null);
  /* first paint: the pill settles down from just above its resting place. The header only moves; the fade
     runs on the pill and the round buttons themselves (user, 13 Nov 2026: "the blur effect is delay for
     navbar"): Chrome does not draw a child's backdrop blur while an ancestor is partly transparent, so
     fading the whole header left the glass unblurred until the fade ended, then the blur snapped in. */
  useEffect(() => {
    const el = headerRef.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const parts = Array.from(el.firstElementChild?.children ?? []);
    const move = gsap.fromTo(el, { y: -18 }, { y: 0, duration: 1.1, ease: "power3.out", delay: 0.1, clearProps: "transform" });
    const fade = parts.length ? gsap.fromTo(parts, { opacity: 0 }, { opacity: 1, duration: 0.8, ease: "power2.out", delay: 0.1, clearProps: "opacity" }) : null;
    return () => {
      move.kill();
      fade?.kill();
    };
  }, []);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchSeed, setSearchSeed] = useState<string | undefined>(undefined);
  const [searchInstant, setSearchInstant] = useState(false);
  const openSearch = () => {
    if (country === "USA") return;
    if (country === "India") setSearchSeed(undefined);
    setSearchInstant(false);
    setMenuOpen(false);
    setSearchOpen(true);
  };
  useEffect(() => {
    if (country === "USA") return;
    const on = (event: Event) => {
      setSearchSeed((event as CustomEvent<string>).detail ?? "");
      setSearchInstant(false);
      setMenuOpen(false);
      setSearchOpen(true);
    };
    window.addEventListener("open-global-search", on);
    return () => window.removeEventListener("open-global-search", on);
  }, [country]);
  useEffect(() => {
    if (country === "USA") return;
    // deep link: /#search opens the panel, /#search=term opens it pre-filled
    const h = window.location.hash;
    if (h.startsWith("#search")) {
      const eq = h.indexOf("=");
      if (eq >= 0) {
        const raw = h.slice(eq + 1);
        let term = raw;
        try {
          term = decodeURIComponent(raw);
        } catch {
          /* malformed escape in a hand-edited link: keep the raw text */
        }
        setSearchSeed(term);
      }
      setSearchInstant(true); // landing state, no slide-in
      setMenuOpen(false);
      setSearchOpen(true);
    }
  }, [country]);
  useEffect(() => {
    if (country === "USA") return;
    // Cmd/Ctrl+K anywhere, or "/" when not already typing, opens search
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (country === "India") setSearchSeed(undefined);
        setSearchInstant(false);
        setMenuOpen(false);
        setSearchOpen(true);
      } else if (e.key === "/" && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const el = document.activeElement as HTMLElement | null;
        if (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable)) return;
        e.preventDefault();
        if (country === "India") setSearchSeed(undefined);
        setSearchInstant(false);
        setMenuOpen(false);
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [country]);
  useEffect(() => setMenuOpen(false), [pathname]); // close the menu on navigation
  const shopChrome = norm === "/shop-tests" && country !== "India"; // India uses global search with catalog filters
  /* the CBC product page swaps the scroll behavior: the bar never condenses to the
     glass pill — instead it slides away once the sticky add-to-cart bar takes over */
  const productChrome = norm === "/complete-blood-count";
  const buyBarShown = useBuyBarShown(productChrome);
  /* the bar keeps one geometry on every page and at every scroll position; scrolling only changes
     its surface (dark glass over a dark hero → white), see useScrolled */
  const scrolled = useScrolled();
  /* shop-tests: the search circle expands into a navbar-wide search bar that filters
     the catalog live (via the "shop-search" event); the pill condenses to a lone menu circle */
  const [searchBar, setSearchBar] = useState(false);
  const [shopQ, setShopQ] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);
  const emitShopQ = (v: string) => {
    setShopQ(v);
    window.dispatchEvent(new CustomEvent("shop-search", { detail: v }));
  };
  const openShopSearch = () => {
    setSearchBar(true);
    setTimeout(() => searchInputRef.current?.focus(), 60);
  };
  const closeShopSearch = () => {
    setSearchBar(false);
    emitShopQ("");
  };
  useEffect(() => {
    // leaving the shop page tears the bar down
    if (!shopChrome) setSearchBar(false);
  }, [shopChrome]);
  const clear = darkHero && !scrolled; // white controls only over the dark hero itself, never mid-page
  /* the home hero carries its own "Select your city" control, so the navbar's
     city picker stays hidden there until the visitor scrolls past the top;
     every other page keeps it visible from the start */
  const showNavLoc = true; // always available — region/city switching shouldn't require scrolling
  const iconBtn = `relative w-10 h-10 rounded-[9px] grid place-items-center transition-colors ${
    clear ? "text-white hover:bg-white/15" : "text-[#0a1712] hover:bg-[#ecf7ee]"
  }`;
  // the lone menu circle beside the shop page's expanded search bar
  const lightCircle =
    "grid h-16 w-16 shrink-0 place-items-center rounded-full border border-[#e7e8e4] bg-white/85 text-[#0a1712] shadow-[0_12px_34px_-16px_rgba(10,23,18,.22)] backdrop-blur-md backdrop-saturate-150 transition-colors hover:bg-white animate-[pop_.3s_ease] max-[600px]:h-12 max-[600px]:w-12";


  /* the login page stands on its own: no site chrome over the form */
  if (norm === "/login") return null;
  return (
    <>
      <header
        ref={headerRef}
        className={`sticky top-0 z-40 border-transparent bg-transparent px-[var(--gutter)] pt-3 transition-[transform,opacity] duration-[350ms] ease-[cubic-bezier(.22,.7,.3,1)] ${
          buyBarShown ? "pointer-events-none -translate-y-[120%] opacity-0" : ""
        }`}
      >
      <div className="site-header-container flex items-center justify-center gap-3 max-[600px]:gap-2">
        {searchBar ? (
          <>
            {/* the search bar expanded across the navbar; the pill condenses to the lone menu circle */}
            <div
              className="flex h-16 min-w-0 flex-1 items-center gap-3.5 rounded-full border border-[#e7e8e4] bg-white/92 px-5 shadow-[0_12px_34px_-16px_rgba(10,23,18,.22)] backdrop-blur-xl backdrop-saturate-150 transition-colors max-[600px]:px-4"
            >
              <Search className="h-5 w-5 shrink-0 text-ink-3" />
              <input
                ref={searchInputRef}
                type="search"
                value={shopQ}
                onChange={(e) => emitShopQ(e.target.value)}
                onKeyDown={(e) => e.key === "Escape" && closeShopSearch()}
                placeholder="Search tests, markers or symptoms..."
                aria-label="Search tests"
                className="min-w-0 flex-1 bg-transparent font-16 text-ink outline-none placeholder:text-ink-3 [&::-webkit-search-cancel-button]:hidden"
              />
              <button
                type="button"
                onClick={closeShopSearch}
                aria-label="Close search"
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-ink transition-colors hover:bg-[#ecf7ee]"
              >
                <Close className="h-4 w-4" />
              </button>
            </div>
            <button aria-label="Open menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(true)} className={lightCircle}>
              <DotsGrid />
            </button>
          </>
        ) : (
        <>
        <div
          className={`site-header-pill relative flex h-16 min-w-0 flex-1 items-center gap-5 rounded-[32px] border px-5 transition-[background-color,border-color,box-shadow] duration-300 ease-out max-w-[calc(var(--page-max)-2*var(--gutter))] max-[1024px]:gap-4 max-[600px]:px-4 max-[380px]:gap-2 max-[380px]:px-3 backdrop-blur-xl backdrop-saturate-[1.25] ${
            clear
              ? "border-white/12 bg-[#0a1712]/[.24] shadow-[0_18px_44px_-30px_rgba(10,23,18,.35)]"
              : "border-[#e7e8e4] bg-white/92 shadow-[0_12px_34px_-16px_rgba(10,23,18,.22)]"
          }`}
        >
          <>
              <a href="/" className="flex shrink-0 items-center" aria-label="Mr Yoda Health home">
                <Logo className="block h-[30px] w-auto max-[340px]:h-6" onDark={clear} />
              </a>
              {/* the current page and the hovered item carry a short rounded brand-green underline,
                  centred under the label (user, 2026-09-17: "clean rounded green underline ... instead
                  of rounded pill"); the pills went */}
              <nav className="site-header-links flex shrink-0 gap-0.5 ml-1.5 items-center">
                <HeaderNavGroup title="Tests" items={TEST_NAV.filter(([href]) => !hiddenInRegion(href, country))} norm={norm} clear={clear} />
                {CARE_NAV.some(([href]) => !hiddenInRegion(href, country)) && <HeaderNavGroup title="Care" items={CARE_NAV.filter(([href]) => !hiddenInRegion(href, country))} norm={norm} clear={clear} />}
                <a href="/myhealth" aria-current={isNavActive(norm, "/myhealth") ? "page" : undefined} className={`relative whitespace-nowrap px-2.5 py-2 text-[14px] font-medium transition-colors max-[1340px]:px-2 max-[1340px]:text-[13.5px] after:absolute after:bottom-[3px] after:left-1/2 after:h-[2px] after:w-[calc(100%-20px)] after:-translate-x-1/2 after:rounded-full after:bg-brand after:content-[''] ${isNavActive(norm, "/myhealth") ? "after:opacity-100" : "after:opacity-0 hover:after:opacity-100"} ${clear ? "text-white/90 hover:text-white" : "text-[#586159] hover:text-[#0a1712]"}`}>My Health</a>
              </nav>
              <div className="flex-1" />
              <div className="site-header-actions flex shrink-0 items-center gap-2 max-[380px]:gap-0.5">
                {showNavLoc && <LocationSwitcher clear={clear} />}
                {country !== "USA" && <>
                {/* search reads as a bar (user, 2026-09-18: "like a bar instead of icon"); it opens the site
                    search, or the shop page's live filter bar. The available header width determines
                    when the search bar becomes an icon and navigation moves into the menu. */}
                <button
                  type="button"
                  aria-label="Search"
                  aria-expanded={shopChrome ? searchBar : searchOpen}
                  onClick={shopChrome ? openShopSearch : openSearch}
                  className={`site-header-search-bar hidden h-10 w-[212px] items-center gap-2.5 rounded-full border px-3.5 text-left text-[14px] font-medium transition-colors ${
                    clear ? "border-white/25 bg-white/10 text-white/80 hover:bg-white/15" : "border-[#e7e8e4] bg-white text-ink-3 hover:bg-[#ecf7ee]"
                  }`}
                >
                  <Search className="h-[17px] w-[17px] shrink-0" />
                  <span className="truncate">Search tests…</span>
                </button>
                <button
                  type="button"
                  aria-label="Search"
                  aria-expanded={shopChrome ? searchBar : searchOpen}
                  onClick={shopChrome ? openShopSearch : openSearch}
                  className={`site-header-search-icon ${iconBtn}`}
                >
                  <Search />
                </button>
                </>}
                <button aria-label={membershipCheckout ? "Membership cart" : "Cart"} onClick={openHeaderCart} className={iconBtn}>
                  <CartIcon />
                  {headerCartCount > 0 && (
                    <span
                      key={`${bump}-${medicineCount}`}
                      className={`absolute top-[5px] right-[5px] min-w-4 h-4 px-1 rounded-full bg-[#03c136] text-white text-[10px] font-bold grid place-items-center leading-none animate-[pop_.3s_ease] ${
                        clear ? "shadow-[0_0_0_2px_#0a1712]" : "shadow-[0_0_0_2px_#fff]"
                      }`}
                    >
                      {headerCartCount}
                    </span>
                  )}
                </button>
                <MemberCta dark={clear} />
                {/* the menu (account, full nav, etc.) stays reachable at the top of the
                    page too, so signing in never requires scrolling first */}
                <button aria-label="Open menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(true)} className={iconBtn}>
                  <DotsGrid />
                </button>
              </div>
          </>
        </div>
        </>
        )}
      </div>
    </header>
      <MenuDrawer open={menuOpen} onClose={() => setMenuOpen(false)} />
      {country !== "USA" && <SearchPanel
        open={searchOpen}
        instant={searchInstant}
        seed={searchSeed}
        onClose={() => {
          setSearchOpen(false);
          setSearchInstant(false); // deep-link landings still get an animated close
        }}
      />}
    </>
  );
}

/* true once the page has scrolled past the product hero (#top) — the point where the
   TopBuyBar slides in. The main Header (which hides) and the SubNav (which docks up
   against the buy bar) key off the same threshold so the three bars move in lockstep. */
function useBuyBarShown(enabled = true) {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (!enabled) return;
    const on = () => {
      const hero = document.getElementById("top");
      if (!hero) return;
      setShown(window.scrollY > hero.offsetTop + hero.offsetHeight - 80);
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
    };
  }, [enabled]);
  return enabled && shown;
}

export function TopBuyBar() {
  const { add } = useCart();
  const show = useBuyBarShown();
  return (
    <div
      className={`fixed top-0 inset-x-0 z-[60] bg-emerald/95 backdrop-blur-[16px] backdrop-saturate-[180%] border-b border-white/10 transition-transform duration-[350ms] ease-[cubic-bezier(.22,.7,.3,1)] max-[600px]:hidden ${
        show ? "translate-y-0" : "-translate-y-[101%]"
      }`}
    >
      <div className="max-w-[var(--page-max)] mx-auto px-[var(--gutter)] flex items-center gap-5 h-[62px]">
        <div>
          <b className="text-white font-semibold font-15">Complete Blood Count (CBC)</b>
          <span className="text-white/60 font-13 ml-2.5">15+ markers · results in ~1 day</span>
        </div>
        <div className="ml-auto flex items-center gap-[18px]">
          <TopBarPrice />
          <Button onClick={() => add("shop:complete-blood-count")}>Add to cart</Button>
        </div>
      </div>
    </div>
  );
}

export function SubNav() {
  const [active, setActive] = useState("");
  /* while the buy bar is up (and the main header hidden) the section nav docks flush
     beneath it — 62px is the buy bar's exact height, so there's no gap between the
     two bars. On mobile the buy bar doesn't exist, so the nav docks to the very top. */
  const buyBarShown = useBuyBarShown();
  useEffect(() => {
    const links = SUBNAV.map(([h]) => h);
    const secs = links
      .map((h) => document.querySelector<HTMLElement>(h))
      .filter((el): el is HTMLElement => Boolean(el));
    const spy = () => {
      const pos = window.scrollY + 140;
      let cur = "";
      secs.forEach((s) => {
        if (s.offsetTop <= pos) cur = "#" + s.id;
      });
      setActive(cur);
    };
    spy();
    window.addEventListener("scroll", spy, { passive: true });
    return () => window.removeEventListener("scroll", spy);
  }, []);
  return (
    <div
      className={`sticky z-[35] bg-white/[.86] backdrop-blur-[12px] border-b border-hair-strong transition-[top] duration-[350ms] ease-[cubic-bezier(.22,.7,.3,1)] ${
        buyBarShown ? "top-[62px] max-[600px]:top-0" : "top-[76px] max-[600px]:top-[72px]"
      }`}
    >
      <div className="max-w-[var(--page-max)] mx-auto px-[var(--gutter)] flex items-center overflow-x-auto no-scrollbar">
        {SUBNAV.map(([h, t]) => (
          <a
            key={h}
            href={h}
            className={`relative px-4 py-[14px] font-14 font-medium whitespace-nowrap transition-colors ${
              active === h ? "text-ink" : "text-muted hover:text-ink"
            }`}
          >
            {t}
            <span
              className={`absolute left-4 right-4 -bottom-px h-0.5 bg-ink origin-left transition-transform duration-[250ms] ease-[cubic-bezier(.22,.7,.3,1)] ${
                active === h ? "scale-x-100" : "scale-x-0"
              }`}
            />
          </a>
        ))}
      </div>
    </div>
  );
}

function TopBarPrice() {
  const { country } = useRegion();
  const { price, was } = getPrice(CBC, country);
  return (
    <span className="font-semibold text-white font-16 tabular-nums">
      {price} <small className="text-white/45 line-through font-medium font-13 ml-1.5">{was}</small>
    </span>
  );
}

export function MobileBar() {
  const { add } = useCart();
  const { country } = useRegion();
  const { price, was } = getPrice(CBC, country);
  return (
    <div className="fixed bottom-0 inset-x-0 z-[55] bg-white/95 backdrop-blur-[12px] border-t border-hair-strong py-3 px-[18px] hidden max-[600px]:flex items-center gap-[14px]">
      <div className="font-20 font-semibold text-ink tabular-nums">
        {price} <small className="font-13 text-muted-2 line-through font-medium ml-1.5">{was}</small>
      </div>
      <Button className="flex-1" onClick={() => add("shop:complete-blood-count")}>Add to cart</Button>
    </div>
  );
}

/* ---------- support: a callback request from the floating stack on every page ----------
   (user, 2026-09-17: "support message icon that pops up a small form to executive connect back in an
   hour"). Staged locally, like the customer-queries form, until the support inbox is wired up. */
const ChatIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6" aria-hidden>
    <path d="M4.5 6.5A2.5 2.5 0 0 1 7 4h10a2.5 2.5 0 0 1 2.5 2.5v7A2.5 2.5 0 0 1 17 16h-5.6L8 19v-3H7a2.5 2.5 0 0 1-2.5-2.5v-7Z" />
    <path d="M8.5 9h7M8.5 12h4.5" />
  </svg>
);
function SupportCallback({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { country } = useRegion();
  const [form, setForm] = useState({ name: "", phone: "", topic: "" });
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});
  const [sent, setSent] = useState<{ name: string; phone: string; ref: string } | null>(null);
  const first = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => first.current?.focus(), 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);
  if (!open) return null;
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!form.name.trim()) next.name = "Please add your name.";
    if (form.phone.replace(/\D/g, "").length < 10) next.phone = "Please add a mobile number we can call.";
    setErrors(next);
    if (Object.keys(next).length) return;
    const ref = `CB-${Date.now().toString(36).toUpperCase().slice(-6)}`;
    setSent({ name: form.name.trim().split(" ")[0], phone: form.phone.trim(), ref });
    setForm({ name: "", phone: "", topic: "" });
  };
  const field =
    "mt-1.5 block w-full rounded-xl border border-hair-strong bg-white px-3.5 py-2.5 font-14 font-normal text-ink outline-none transition-colors placeholder:text-muted-2 focus:border-brand";
  return (
    <div
      role="dialog"
      aria-labelledby="support-callback-title"
      className="pointer-events-auto max-h-[calc(100dvh-140px)] w-[340px] max-w-[calc(100vw-32px)] overflow-y-auto rounded-[22px] bg-white p-6 text-left shadow-[0_28px_70px_-30px_rgba(10,23,18,.45)] ring-1 ring-black/[.06] animate-[pop_.3s_ease]"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="t-eyebrow">Support</p>
          <h3 id="support-callback-title" className="mt-1.5 font-20 font-semibold leading-tight text-ink">Talk to an executive</h3>
        </div>
        <button type="button" aria-label="Close" onClick={onClose} className="-mr-2 -mt-2 grid h-9 w-9 place-items-center rounded-full text-muted transition-colors hover:bg-[#f2f4f2] hover:text-ink">
          <Close className="h-4 w-4" />
        </button>
      </div>
      {sent ? (
        <div className="mt-5">
          <div className="grid h-11 w-11 place-items-center rounded-full bg-brand/15 text-brand">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden>
              <path d="m5 12.5 4.5 4.5L19 7.5" />
            </svg>
          </div>
          <p className="mt-4 font-15 leading-[1.55] text-ink">
            Thanks, {sent.name}. An executive will call {sent.phone} within the hour.
          </p>
          <p className="mt-2 t-caption font-normal">
            Reference {sent.ref}. Lines are open 7 AM to 9 PM; a request after hours is called first thing in the morning.
          </p>
          <button type="button" onClick={onClose} className="btn-secondary mt-5 w-full">
            Done
          </button>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="mt-4">
          <p className="t-secondary">Leave your number and one of our executives will call you back within the hour.</p>
          <label className="mt-4 block font-13 font-medium text-ink">
            Name
            <input ref={first} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoComplete="name" placeholder="Your name" aria-invalid={!!errors.name} className={field} />
            {errors.name && <span className="mt-1 block font-13 font-normal text-[#c2410c]">{errors.name}</span>}
          </label>
          <label className="mt-3 block font-13 font-medium text-ink">
            Mobile number
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder={country === "USA" ? "+1 (555) 000-0000" : "+91 98765 43210"}
              aria-invalid={!!errors.phone}
              className={field}
            />
            {errors.phone && <span className="mt-1 block font-13 font-normal text-[#c2410c]">{errors.phone}</span>}
          </label>
          <label className="mt-3 block font-13 font-medium text-ink">
            What is it about? <span className="font-normal text-ink-3">(optional)</span>
            <input value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} placeholder="A test, a report, an order…" className={field} />
          </label>
          <button type="submit" className="mt-5 inline-flex w-full items-center justify-center rounded-full bg-brand px-5 py-3 font-14 font-semibold text-white transition-colors hover:bg-[#2a9d40] active:translate-y-px">
            Call me back
          </button>
          <p className="mt-3 text-center t-caption font-normal">Lines open 7 AM to 9 PM. Your number is used for this call only.</p>
        </form>
      )}
    </div>
  );
}

/* the floating stack, bottom-right on every page (user, 2026-09-17: "add back to top arrow in each
   and every page along with support message icon"): the support callback above, then back-to-top
   (once the page has scrolled), the Explore Tests assistant entry where that page has one, and the
   support button. Only the full-bleed auth pages, which carry no site chrome at all, leave it out. */
export function Fabs() {
  const y = useScrollY();
  const norm = normalizePath(usePathname());
  const { country } = useRegion();
  const [support, setSupport] = useState(false);
  const closeSupport = useCallback(() => setSupport(false), []);
  // hidden while the support form is up: it is redundant then and, on short phones, the room matters
  const showTop = y > 600 && !support;
  // the support button waits until the reader is near the end of the page, the FAQ block and the
  // footer (user, 2026-09-17: "dont show ... at starting, only ... when he is in faqs or near footer");
  // an open form keeps it in place wherever they scroll
  const nearEnd = useNearEnd(1400);
  const showSupport = nearEnd || support;
  // on Explore Tests, the stack doubles as the mobile entry point for the page's
  // health assistant (its desktop twin is the sticky sidebar card)
  const isExplore = norm === "/shop-tests";
  const compactExplore = isExplore && country === "India";
  /* the India Yodaara page floats its "Request a callback" card at the foot of this stack (2026-10-12);
     with no buy bar on that page the stack can sit low on phones too */
  const ydCallback = norm === "/yodaara" && country === "India";
  const ydIndia = country === "India" && ["/yodaara", "/yodaara/panel", "/yodaara/frat", "/yodaara/get-started", "/yodaara/checkout"].includes(norm);
  /* the Premium visit 2 planner keeps a total bar at the foot on phones and tablets: the stack sits above it */
  const v2plan = norm === "/account/myhealth/visit-2";
  const stackRef = useRef<HTMLDivElement>(null);
  const dodge = useFabDodge(stackRef, ydIndia && !support);
  if (norm === "/login" || norm === "/signup") return null;
  /* the stack's own box spans the room its hidden buttons keep, so it lets clicks through (pointer-events-none) and
     only the buttons take them (16 Oct audit: its empty top swallowed clicks on links underneath) */
  return (
    <div data-medmatch-fabs={(norm === "/medmatch" && country === "India") || undefined} data-yd-fabs={ydIndia || undefined} data-yd-home-fabs={ydCallback || undefined} data-yd-checkout-fabs={(norm === "/yodaara/checkout" && country === "India") || undefined} ref={stackRef} className={`pointer-events-none fixed right-6 bottom-6 max-[600px]:right-4 z-[70] flex flex-col items-end gap-[14px] transition-[opacity,transform,visibility] duration-300 ease-[cubic-bezier(.22,.7,.3,1)] ${v2plan ? "max-[1000px]:bottom-[104px]" : ydCallback || compactExplore ? "max-[600px]:bottom-4" : "max-[600px]:bottom-[88px]"} ${dodge ? "invisible translate-y-3 opacity-0" : ""}`}>
      <SupportCallback open={support} onClose={closeSupport} />
      <button
        aria-label="Back to top"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        className={`pointer-events-auto w-[46px] h-[46px] rounded-full bg-white text-ink border border-hair-strong grid place-items-center shadow-[0_8px_20px_-8px_rgba(10,23,18,.3)] transition-all duration-300 ease-[cubic-bezier(.22,.7,.3,1)] hover:-translate-y-0.5 ${
          showTop ? "opacity-100 visible translate-y-0" : compactExplore ? "hidden" : "opacity-0 invisible translate-y-2 scale-90"
        }`}
      >
        <ArrowUp />
      </button>
      {isExplore && (
        /* Explore Tests health-assistant entry: a standout labelled pill floating bottom-right
           (all breakpoints), with a bright accent chip and a soft pulsing glow to draw the eye. */
        <div className="pointer-events-auto relative">
          <span
            aria-hidden
            className="pointer-events-none absolute -inset-1.5 rounded-full bg-brand/40 opacity-60 blur-lg animate-pulse motion-reduce:animate-none"
          />
          <button
            aria-label="Talk to our health assistant"
            onClick={() => window.dispatchEvent(new CustomEvent("open-health-assistant"))}
            className={`group relative inline-flex items-center gap-2.5 rounded-full bg-emerald py-2 pl-2 pr-5 text-white ring-1 ring-white/15 shadow-[0_16px_38px_-12px_rgba(10,23,18,.7)] transition-transform duration-200 ease-[cubic-bezier(.22,.7,.3,1)] hover:-translate-y-0.5 ${compactExplore ? "max-[600px]:pr-2" : ""}`}
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-bright/20 text-brand-bright">
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-[18px] w-[18px]" aria-hidden>
                <path d="M12 2l1.8 5.9L20 10l-6.2 2.1L12 18l-1.8-5.9L4 10l6.2-2.1L12 2Zm7 11 .9 2.9L23 17l-3.1 1.1L19 21l-.9-2.9L15 17l3.1-1.1L19 13Z" />
              </svg>
            </span>
            <span className={`text-left leading-tight ${compactExplore ? "max-[600px]:hidden" : ""}`}>
              <span className="block text-[10.5px] font-semibold uppercase tracking-[.14em] text-white/55">Not sure?</span>
              <span className="block font-14 font-semibold whitespace-nowrap">Talk to our assistant</span>
            </span>
          </button>
        </div>
)}
      <button
        type="button"
        aria-label={support ? "Close support" : "Talk to an executive"}
        aria-expanded={support}
        onClick={() => setSupport((v) => !v)}
        className={`pointer-events-auto group relative grid h-14 w-14 place-items-center rounded-full bg-brand text-white shadow-[0_14px_30px_-10px_rgba(53,179,74,.6)] transition-all duration-300 ease-[cubic-bezier(.22,.7,.3,1)] hover:-translate-y-0.5 hover:bg-[#2a9d40] ${
          showSupport ? "opacity-100 visible translate-y-0" : compactExplore ? "hidden" : "opacity-0 invisible translate-y-2 scale-90"
        }`}
      >
        {support ? <Close className="h-5 w-5" /> : <ChatIcon />}
        {!support && <span className="absolute -inset-[3px] rounded-full border-2 border-brand-bright opacity-0 pointer-events-none animate-[fabpulse_2.6s_cubic-bezier(.22,.7,.3,1)_infinite]" />}
        <span className="absolute right-[calc(100%+12px)] top-1/2 -translate-y-1/2 whitespace-nowrap bg-ink text-white font-13 font-semibold px-3 py-[7px] rounded-[9px] opacity-0 pointer-events-none transition-opacity duration-200 group-hover:opacity-100 max-[600px]:hidden">
          {support ? "Close" : "Talk to an executive"}
        </span>
      </button>
      {ydCallback && <CallbackFloat />}
    </div>
  );
}
