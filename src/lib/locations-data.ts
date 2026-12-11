/* City landing pages (/locations/*): plain data for the US metros we serve.
   Intro copy is fixed marketing copy; featured tests reference slugs in
   shop-data's TESTS so prices stay region-aware via getPrice. Each metro's
   `coverage` array is the single source of truth for its ZIP codes: the
   coverage checker's US dataset is built from it, and the city pages render
   their "Service area ZIP codes" chips from it, so the two never drift. */

import type { HomeFaqItem } from "@/components/marketing/HomeFaq";
import { CENTRES, type Centre } from "@/lib/centres-data";
import { INDIA_CITY_FAQS, LOCATION_FAQS_US } from "@/lib/faq-data";

export interface LocationHub {
  name: string;
  address: string;
  hours: string;
}

/* One ZIP the service covers.
   "home" → a phlebotomist can come to the door.
   "hub"  → no home draws yet, but a walk-in collection hub is close by. */
export type MetroCoverage = { code: string; area: string } & (
  | { kind: "home" }
  | { kind: "hub"; hub: LocationHub }
);

export interface MetroLocation {
  slug: string;
  metro: string; // short display name, e.g. "Dallas-Fort Worth"
  h1: string;
  intro: string;
  homeDraw: boolean;
  walkIn: boolean;
  homeDrawNote: string;
  walkInNote?: string;
  hub?: LocationHub;
  serviceArea: string;
  sampleZip?: string; // a ZIP the coverage checker recognizes, used as the try-it hint
  coverage: readonly MetroCoverage[]; // every ZIP the checker recognizes for this metro
  coverageNote?: string; // caveat under the ZIP chips, e.g. Virginia's statewide note
  featuredSlugs: readonly string[]; // 4-6 popular tests from shop-data
  faqs?: readonly HomeFaqItem[]; // the state's questions from the SEO FAQ sheet
}

/* Hubs referenced by hub-kind coverage entries. Virginia's walk-in hubs exist
   for the checker even though the Virginia page leads with statewide home draw. */
/* the state's FAQ set from the sheet; Texas serves both Texas metros */
const stateFaqs = (state: string) => LOCATION_FAQS_US.find((st) => st.state === state)?.items ?? [];

const THE_COLONY_HUB: LocationHub = {
  name: "Mr Yoda Hub · The Colony",
  address: "5000 Main St, The Colony, TX 75056",
  hours: "Mon to Sat, 7:00 am to 6:00 pm",
};

const MCLEAN_HUB: LocationHub = {
  name: "Mr Yoda Hub · Tysons",
  address: "1750 Tysons Blvd, Suite 210, McLean, VA 22102",
  hours: "Mon to Sat, 7:00 am to 6:00 pm",
};

const RICHMOND_HUB: LocationHub = {
  name: "Mr Yoda Hub · Richmond",
  address: "919 E Main St, Richmond, VA 23219",
  hours: "Mon to Sat, 7:00 am to 6:00 pm",
};

const VIRGINIA_BEACH_HUB: LocationHub = {
  name: "Mr Yoda Hub · Virginia Beach",
  address: "4554 Virginia Beach Blvd, Virginia Beach, VA 23462",
  hours: "Mon to Sat, 7:00 am to 6:00 pm",
};

export const DALLAS_FORT_WORTH: MetroLocation = {
  slug: "dallas-fort-worth",
  metro: "Dallas-Fort Worth",
  h1: "Lab Testing in Dallas-Fort Worth",
  intro:
    "Mr Yoda serves DFW with at-home blood draws and walk-in collection. A certified phlebotomist comes to your home, or visit our hub in The Colony. 60+ diagnostic panels. Results in 24-48 hours.",
  homeDraw: true,
  walkIn: true,
  homeDrawNote:
    "A certified phlebotomist comes to your door anywhere in the metro. Morning, evening and weekend slots.",
  walkInNote: "Prefer to come to us? Walk into our hub in The Colony. No appointment needed.",
  hub: THE_COLONY_HUB,
  serviceArea:
    "Serving Dallas, Fort Worth, Plano, Frisco, The Colony, Lewisville, McKinney, Denton and nearby communities.",
  sampleZip: "75056",
  coverage: [
    { code: "75056", area: "The Colony, TX", kind: "home" },
    { code: "75034", area: "Frisco, TX", kind: "home" },
    { code: "75024", area: "Plano, TX", kind: "home" },
    { code: "75067", area: "Lewisville, TX", kind: "home" },
    { code: "75069", area: "McKinney, TX", kind: "hub", hub: THE_COLONY_HUB },
    { code: "76201", area: "Denton, TX", kind: "hub", hub: THE_COLONY_HUB },
  ],
  faqs: stateFaqs("Texas"),
  featuredSlugs: [
    "complete-blood-count",
    "complete-wellness",
    "thyroid-panel",
    "lipid-panel",
    "vitamin-d-b12",
    "mens-health-panel",
  ],
};

export const HOUSTON: MetroLocation = {
  slug: "houston",
  metro: "Houston",
  h1: "Lab Testing in Houston",
  intro:
    "At-home blood draws across the Houston metro. 60+ panels. Results in 24-48 hours.",
  homeDraw: true,
  walkIn: false,
  homeDrawNote:
    "A certified phlebotomist comes to your door anywhere in the metro. Morning, evening and weekend slots.",
  walkInNote: "A Houston walk-in hub is planned. Until it opens, home draws cover the whole metro.",
  serviceArea:
    "Serving Houston, Sugar Land, Katy, The Woodlands, Pearland and nearby communities.",
  sampleZip: "77002",
  coverage: [
    { code: "77002", area: "Downtown Houston, TX", kind: "home" },
    { code: "77004", area: "Museum District, Houston, TX", kind: "home" },
    { code: "77005", area: "West University Place, TX", kind: "home" },
    { code: "77006", area: "Montrose, Houston, TX", kind: "home" },
    { code: "77007", area: "Rice Military, Houston, TX", kind: "home" },
    { code: "77008", area: "Houston Heights, TX", kind: "home" },
    { code: "77019", area: "River Oaks, Houston, TX", kind: "home" },
    { code: "77024", area: "Memorial, Houston, TX", kind: "home" },
    { code: "77025", area: "Braeswood, Houston, TX", kind: "home" },
    { code: "77027", area: "Afton Oaks, Houston, TX", kind: "home" },
    { code: "77030", area: "Texas Medical Center, Houston, TX", kind: "home" },
    { code: "77042", area: "Westchase, Houston, TX", kind: "home" },
    { code: "77056", area: "Galleria, Houston, TX", kind: "home" },
    { code: "77057", area: "Tanglewood, Houston, TX", kind: "home" },
    { code: "77063", area: "Woodlake, Houston, TX", kind: "home" },
    { code: "77077", area: "Energy Corridor, Houston, TX", kind: "home" },
    { code: "77079", area: "Memorial West, Houston, TX", kind: "home" },
    { code: "77098", area: "Upper Kirby, Houston, TX", kind: "home" },
    { code: "77401", area: "Bellaire, TX", kind: "home" },
    { code: "77494", area: "Katy, TX", kind: "home" },
  ],
  faqs: stateFaqs("Texas"),
  featuredSlugs: [
    "complete-blood-count",
    "complete-wellness",
    "metabolic-panel",
    "heart-health-panel",
    "hba1c",
    "iron-ferritin",
  ],
};

export const VIRGINIA: MetroLocation = {
  slug: "virginia",
  metro: "Virginia",
  h1: "Lab Testing in Virginia",
  intro: "Home draw available statewide. 60+ panels. Results in 24-48 hours. No referral needed.",
  homeDraw: true,
  walkIn: false,
  homeDrawNote:
    "A certified phlebotomist comes to your door anywhere in the state. Morning, evening and weekend slots.",
  serviceArea:
    "Serving all of Virginia, including Northern Virginia, Richmond and Hampton Roads.",
  sampleZip: "22102",
  coverage: [
    { code: "22102", area: "McLean, VA", kind: "home" },
    { code: "22030", area: "Fairfax, VA", kind: "home" },
    { code: "22201", area: "Arlington, VA", kind: "home" },
    { code: "22314", area: "Alexandria, VA", kind: "home" },
    { code: "23219", area: "Richmond, VA", kind: "home" },
    { code: "23451", area: "Virginia Beach, VA", kind: "home" },
    { code: "20166", area: "Sterling, VA", kind: "hub", hub: MCLEAN_HUB },
    { code: "22401", area: "Fredericksburg, VA", kind: "hub", hub: RICHMOND_HUB },
    { code: "23606", area: "Newport News, VA", kind: "hub", hub: VIRGINIA_BEACH_HUB },
  ],
  coverageNote: "Sample ZIP codes shown, plus statewide home draw anywhere in Virginia.",
  faqs: stateFaqs("Virginia"),
  featuredSlugs: [
    "complete-blood-count",
    "complete-wellness",
    "thyroid-panel",
    "energy-panel",
    "womens-wellness-panel",
    "lipid-panel",
  ],
};

export const LOCATIONS: readonly MetroLocation[] = [DALLAS_FORT_WORTH, HOUSTON, VIRGINIA];

/* ============================================================
   India city landing pages (/locations/<city>): one record per
   city. Hyderabad is the only India service city today (see
   src/lib/city.ts CITIES and centres-data CENTRES). The `coverage`
   PINs are the single source of truth for the city: the coverage
   checker's India dataset spreads INDIA_CITIES back in, and the
   city page renders its "home collection across …" chips from it.
   ============================================================ */

/* the walk-in centre and business facts published in the page's
   JSON-LD (MedicalBusiness / DiagnosticLab). Address as printed on
   the report template; hours as on the About page and centres-data. */
export interface CityBusiness {
  name: string;
  streetAddress: string;
  locality: string;
  region: string;
  postalCode: string;
  telephone: string; // dial format, no spaces, e.g. "+919135353535"
  phoneLabel: string; // as displayed, e.g. "+91 9135 353 535"
  email: string;
  hoursLabel: string; // as displayed, e.g. "7 AM to 9 PM, all days"
  opens: string; // 24h "HH:MM"
  closes: string;
}

export interface IndiaCityLocation {
  slug: string;
  city: string;
  state: string;
  metaTitle: string; // runs through the layout's "%s · Mr Yoda India" template
  metaDescription: string;
  keywords: readonly string[];
  h1: string;
  intro: string;
  homeCollectionNote: string;
  walkInNote: string;
  serviceArea: string;
  samplePin: string; // a PIN the checker recognizes, used as the try-it hint
  coverage: readonly MetroCoverage[]; // every PIN the checker recognizes for this city
  featuredSlugs: readonly string[]; // popular packages from shop-data, shown as cards
  moreSlugs: readonly string[]; // single tests shown as a quiet link strip
  faqs: readonly HomeFaqItem[];
  centre?: Centre; // the walk-in centre from centres-data
  business: CityBusiness;
}

/* Hyderabad PINs (all "home"): moved here from CoverageChecker.tsx so the city
   page and the checker share one list. The Ameenpur → Kukatpally hub row stays
   in CoverageChecker's OTHER_INDIA because that hub is demo data and must not
   be published on the SEO page. */
const HYDERABAD_COVERAGE: readonly MetroCoverage[] = [
  { code: "500001", area: "Abids, Hyderabad", kind: "home" },
  { code: "500003", area: "Secunderabad", kind: "home" },
  { code: "500016", area: "Begumpet, Hyderabad", kind: "home" },
  { code: "500034", area: "Banjara Hills, Hyderabad", kind: "home" },
  { code: "500072", area: "Kukatpally, Hyderabad", kind: "home" },
  { code: "500081", area: "HITEC City, Hyderabad", kind: "home" },
];

/* "Abids, Secunderabad, Begumpet, Banjara Hills, Kukatpally and HITEC City" */
const HYDERABAD_AREAS = (() => {
  const names = HYDERABAD_COVERAGE.filter((c) => c.kind === "home").map((c) => c.area.replace(/, Hyderabad$/, ""));
  return names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}` : names.join("");
})();

const AMEERPET = CENTRES.find((c) => c.id === "hyd-ameerpet");

const HYDERABAD_BUSINESS: CityBusiness = {
  name: AMEERPET?.name ?? "Mr Yoda Diagnostics",
  streetAddress: "6-3-862/A, Lal Bungalow, add on, Ameerpet",
  locality: "Hyderabad",
  region: "Telangana",
  postalCode: AMEERPET?.pincode ?? "500016",
  telephone: (AMEERPET?.phone ?? "+91 9135 353 535").replace(/[^\d+]/g, ""),
  phoneLabel: AMEERPET?.phone ?? "+91 9135 353 535",
  email: "talktome@mryoda.com",
  hoursLabel: AMEERPET?.hours ?? "7 AM – 9 PM, all days",
  opens: "07:00",
  closes: "21:00",
};

/* The five home-page questions, verbatim from FAQ_HOME_IN (HomeFaq.tsx). They are
   copied rather than imported because HomeFaq.tsx is a "use client" module: a server
   route (the Hyderabad page emits FAQPage JSON-LD on the server) only receives opaque
   client references from it, so its values cannot be read there. Follow-up: point
   FAQ_HOME_IN at this array so the two never drift. */
/* the SEO sheet's Hyderabad questions (2026-09-23), shared with /faqs#locations */
const HYDERABAD_BASE_FAQS: readonly HomeFaqItem[] = INDIA_CITY_FAQS.find((c) => c.city === "Hyderabad")?.items ?? [];

/* Hyderabad-only questions: areas covered, the walk-in centre, report turnaround. */
const HYDERABAD_EXTRA_FAQS: readonly HomeFaqItem[] = [
  {
    q: "Which areas of Hyderabad get free home sample collection?",
    a: `Home sample collection is booked by PIN code. Today it covers ${HYDERABAD_AREAS}. Type your PIN code into the checker on this page to confirm your area on the spot. Collection is free on every booking, with no minimum order value.`,
  },
  {
    q: "Where is the Mr Yoda diagnostics centre in Hyderabad?",
    a: `Our centre is at ${HYDERABAD_BUSINESS.streetAddress}, ${HYDERABAD_BUSINESS.locality} ${HYDERABAD_BUSINESS.postalCode}, open ${HYDERABAD_BUSINESS.hoursLabel}. Call ${HYDERABAD_BUSINESS.phoneLabel} if you want to check anything before you come.`,
  },
  {
    q: "How soon do I get my reports in Hyderabad?",
    a: "Routine test reports reach your account and WhatsApp in about 6 hours from the time your sample reaches the lab. Turnaround for other tests is shown on each test page before you book.",
  },
];

export const HYDERABAD: IndiaCityLocation = {
  slug: "hyderabad",
  city: "Hyderabad",
  state: "Telangana",
  metaTitle: "Blood Tests & Full Body Checkup in Hyderabad",
  metaDescription:
    "Book blood tests and full body checkups in Hyderabad. Free home sample collection, NABL-accredited labs and reports in about 6 hours. Walk in at Ameerpet.",
  keywords: [
    "blood test hyderabad",
    "blood test at home hyderabad",
    "full body checkup hyderabad",
    "home sample collection hyderabad",
    "diagnostic centre hyderabad",
    "diagnostic centre ameerpet",
    "thyroid test hyderabad",
    "fever test hyderabad",
    "diabetes test hyderabad",
  ],
  h1: "Blood tests and full body checkups in Hyderabad.",
  intro:
    "A trained phlebotomist comes to your door for free, or you walk in at our Ameerpet centre. Choose from 3,600+ tests processed by NABL-accredited labs, with reports in about 6 hours.",
  homeCollectionNote:
    "A trained phlebotomist comes to your door with a sealed, single-use kit. Morning, evening and weekend slots, 7 days a week. Free on every booking, with no minimum order value.",
  walkInNote: `Prefer to come to us? Walk in at our Ameerpet centre, open ${HYDERABAD_BUSINESS.hoursLabel}.`,
  serviceArea: `Home sample collection is available in ${HYDERABAD_AREAS} today.`,
  samplePin: "500034",
  coverage: HYDERABAD_COVERAGE,
  featuredSlugs: ["full-body-basic", "full-body-plus", "full-body-comprehensive", "fever-panel", "diabetes-panel", "heart-panel"],
  moreSlugs: ["complete-blood-count", "thyroid-panel", "vitamin-d", "hba1c", "lipid-panel", "vitamin-b12"],
  faqs: [...HYDERABAD_BASE_FAQS, ...HYDERABAD_EXTRA_FAQS],
  centre: AMEERPET,
  business: HYDERABAD_BUSINESS,
};

export const INDIA_CITIES: readonly IndiaCityLocation[] = [HYDERABAD];
