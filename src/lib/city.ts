import { useEffect, useState } from "react";

/* The collection centres the live site lists (user's reference dropdown, 2026-09-18): the Ameerpet
   head office and the Miyapur centre in Hyderabad, plus Kakinada, Khammam, Tirupati and
   Visakhapatnam. Every entry shares the one hero art until a city gets its own. */
export const CITIES = ["Ameerpet (HQ)", "Kakinada", "Khammam", "Miyapur", "Tirupati", "Visakhapatnam"] as const;
export type ServiceCity = (typeof CITIES)[number];

export const DEFAULT_CITY: ServiceCity = CITIES[0];
/* how the navbar pill names a place: the short form people actually say (Vizag, the HQ without its
   tag), and the postal code for a US state */
export const CITY_SHORT: Record<string, string> = {
  "Ameerpet (HQ)": "Ameerpet",
  Visakhapatnam: "Vizag",
  Virginia: "VA",
  Alabama: "AL",
  "The Colony": "TX",
};
export const shortCity = (name: string) => CITY_SHORT[name] ?? name;
export const CITY_KEY = "mryoda_city";
export const CITY_CHANGE_EVENT = "mryoda:city-change";

const HERO_ART = {
  hero: "/character/mryoda-home-hero-v4.png",
  heroMobile: "/character/mryoda-home-hero-v4.png",
  alt: "Mr Yoda using the Mr Yoda health app on his phone",
};
export const CITY_ART: Record<ServiceCity, { hero: string; heroMobile: string; alt: string }> = Object.fromEntries(
  CITIES.map((c) => [c, HERO_ART]),
) as Record<ServiceCity, typeof HERO_ART>;

export const isServiceCity = (value: string | null): value is ServiceCity =>
  value !== null && (CITIES as readonly string[]).includes(value);

export function readCityPreference(): ServiceCity {
  if (typeof window === "undefined") return DEFAULT_CITY;
  const saved = window.localStorage.getItem(CITY_KEY);
  return isServiceCity(saved) ? saved : DEFAULT_CITY;
}

export function setCityPreference(city: ServiceCity) {
  window.localStorage.setItem(CITY_KEY, city);
  window.dispatchEvent(new CustomEvent<ServiceCity>(CITY_CHANGE_EVENT, { detail: city }));
}

export function useSelectedCity() {
  const [city, setCity] = useState<ServiceCity>(DEFAULT_CITY);

  useEffect(() => {
    setCity(readCityPreference());
    const onCity = (event: Event) => {
      const next = (event as CustomEvent<ServiceCity>).detail;
      if (isServiceCity(next)) setCity(next);
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key === CITY_KEY && isServiceCity(event.newValue)) setCity(event.newValue);
    };
    window.addEventListener(CITY_CHANGE_EVENT, onCity);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(CITY_CHANGE_EVENT, onCity);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  return city;
}
