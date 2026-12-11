/* The eight Mr Yoda diagnostics centres, taken from the live site's locations API
   (api-diagnostics.yodaprojects.com/tests/getlocations, as rendered on
   mryoda.com/diagnostics-centers, 2026-09-11): titles, addresses, PIN codes and map
   coordinates are the live values; address punctuation was normalised (", " separators,
   duplicated city/PIN tokens dropped). Hours are only known for the Ameerpet HQ. */

export interface Centre {
  id: string;
  name: string;
  city: string;
  state?: string;
  /** Head office: shown as an "HQ" chip on the card. */
  hq?: boolean;
  /** Neighbourhood shown as a chip on the card and matched by search, e.g. "Ameerpet". */
  area?: string;
  /** Full postal address. */
  address: string;
  landmark?: string;
  /** 6-digit PIN code, matched by search. */
  pincode?: string;
  phone: string;
  hours?: string;
  /** Map pin. Required so markers and Directions links never need a Geocoding call. */
  lat: number;
  lng: number;
  /** Optional override for the Directions link (e.g. the centre's Google Maps place link). */
  mapsUrl?: string;
}

const PHONE = "+91 9135 353 535";

export const CENTRES: readonly Centre[] = [
  {
    id: "hyd-ameerpet",
    name: "Mr Yoda Diagnostics",
    city: "Hyderabad",
    state: "Telangana",
    hq: true,
    area: "Ameerpet",
    address: "6-3-862/A, Lal Bungalow, add on, Ameerpet, Hyderabad, Telangana 500016",
    pincode: "500016",
    phone: PHONE,
    hours: "7 AM – 9 PM, all days",
    lat: 17.435814,
    lng: 78.452745,
    mapsUrl: "https://www.google.com/maps/place/Yoda+Diagnostics/@17.435814,78.452745,15z/data=!4m6!3m5!1s0x3bcb9149a3c9c0f7:0xfecb059a6b59a4af!8m2!3d17.4358144!4d78.4527452!16s%2Fg%2F11rl8_96bk",
  },
  {
    id: "guntur-kothapeta",
    name: "Mr Yoda Diagnostics",
    city: "Guntur",
    state: "Andhra Pradesh",
    area: "Kothapeta",
    address: "D.No: 12-12, 36/1, Old Club Rd, Opp. Manasa Hospital, Kothapeta, Guntur, Andhra Pradesh 522001",
    landmark: "Opp. Manasa Hospital",
    pincode: "522001",
    phone: PHONE,
    lat: 16.299286,
    lng: 80.451552,
  },
  {
    id: "kadapa-mariapuram",
    name: "Mr Yoda Diagnostics",
    city: "Kadapa",
    state: "Andhra Pradesh",
    area: "Maria Puram",
    address: "Christian Line Road, Maria Puram, Kadapa, YSR District, Andhra Pradesh 516001",
    pincode: "516001",
    phone: PHONE,
    lat: 14.4751335,
    lng: 78.8240655,
  },
  {
    id: "kakinada-ramanayyapeta",
    name: "Mr Yoda Diagnostics",
    city: "Kakinada",
    state: "Andhra Pradesh",
    area: "Ramanayyapeta",
    address: "1st & 5th Floor, Plot No. 17, T.P. No. 4479, Main Street, Neurostar Hospital, Zone D, S.No. 151, Ward No. 17, Kakinada, Andhra Pradesh 533003",
    landmark: "Neurostar Hospital",
    pincode: "533003",
    phone: PHONE,
    lat: 16.9864821,
    lng: 82.2398183,
  },
  {
    id: "khammam-dwarakanagar",
    name: "Mr Yoda Diagnostics",
    city: "Khammam",
    state: "Telangana",
    area: "Dwaraka Nagar",
    address: "Shop No. 8-2-172A, KP Complex, 8-2-173 to 8-2-189, Baburao Petrol Bunk, Wyra Road, Dwaraka Nagar, Kaviraj Nagar, Khammam, Telangana 507001",
    landmark: "Baburao Petrol Bunk, Wyra Road",
    pincode: "507001",
    phone: PHONE,
    lat: 17.248727,
    lng: 80.1668882,
  },
  {
    id: "tirupati-korlagunta",
    name: "Mr Yoda Diagnostics",
    city: "Tirupati",
    state: "Andhra Pradesh",
    area: "Korlagunta",
    address: "13-7-796/20/1, Korlagunta Road, Opp. Sankalpa Hospital, Tirupati, Andhra Pradesh 517501",
    landmark: "Opp. Sankalpa Hospital",
    pincode: "517501",
    phone: PHONE,
    lat: 13.6350832,
    lng: 79.4264205,
    mapsUrl: "https://www.google.com/maps/place/Yoda+Diagnostics,+Tirupati/@13.6350884,79.4215496,17z/data=!3m1!4b1!4m6!3m5!1s0x3a4d4b948c2fb63b:0x53073c01a380c018!8m2!3d13.6350832!4d79.4264205!16s%2Fg%2F11t7btvzdy",
  },
  {
    id: "visakhapatnam-maharanipeta",
    name: "Mr Yoda Diagnostics",
    city: "Visakhapatnam",
    state: "Andhra Pradesh",
    area: "Maharani Peta",
    address: "Sagar Durga Hospital, Krishna Nagar, Maharani Peta, Visakhapatnam, Andhra Pradesh 530002",
    landmark: "Sagar Durga Hospital",
    pincode: "530002",
    phone: PHONE,
    lat: 17.7087874,
    lng: 83.3106882,
  },
  {
    id: "warangal-hanumakonda",
    name: "Mr Yoda Diagnostics",
    city: "Warangal",
    state: "Telangana",
    area: "Hanumakonda",
    address: "H.No: 6, 2-119/1, Kakaji Colony, Kakaji Nagar Colony, Hanumakonda, Warangal, Telangana 506001",
    pincode: "506001",
    phone: PHONE,
    lat: 18.0042956,
    lng: 79.5693886,
  },
];

/* chip order on the centres page: the HQ city first, then alphabetical */
export const CENTRE_CITIES: readonly string[] = [
  "Hyderabad",
  ...Array.from(new Set(CENTRES.filter((c) => c.city !== "Hyderabad").map((c) => c.city))).sort(),
];

/* ---------- pure helpers shared by the page and the map ---------- */

/** "+91 9135 353 535" -> "tel:+919135353535" */
export const telHref = (phone: string): string => `tel:${phone.replace(/[^\d+]/g, "")}`;

/** Google Maps Directions URL (opens the native Maps app on phones). */
export const directionsUrl = (c: Centre): string => `https://www.google.com/maps/dir/?api=1&destination=${c.lat},${c.lng}`;

/** Google Maps "show this pin" URL: the centre's place link when we have it. */
export const mapsPinUrl = (c: Centre): string => c.mapsUrl ?? `https://www.google.com/maps/search/?api=1&query=${c.lat},${c.lng}`;

/** Lower-cased text the search box matches against. */
export const centreHaystack = (c: Centre): string =>
  [c.name, c.city, c.state, c.area, c.address, c.landmark, c.pincode, c.hq ? "hq head office" : ""].filter(Boolean).join(" ").toLowerCase();

/* punctuation a visitor may paste along with a token ("Ameerpet.", "500016,", "(Opp"):
   stripped from both ends so the bare word is matched; inner characters such as
   "6-3-862/A" are kept */
const EDGE_PUNCT = /^[\s,.;:!?()[\]{}"'“”‘’«»…\-–—/&#]+|[\s,.;:!?()[\]{}"'“”‘’«»…\-–—/&#]+$/g;

/** Every whitespace-separated token of `q` (edge punctuation removed) must appear somewhere in the centre's haystack. */
export const centreMatches = (c: Centre, q: string): boolean => {
  const tokens = q
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .map((t) => t.replace(EDGE_PUNCT, ""))
    .filter(Boolean);
  if (tokens.length === 0) return true;
  const hay = centreHaystack(c);
  return tokens.every((t) => hay.includes(t));
};
