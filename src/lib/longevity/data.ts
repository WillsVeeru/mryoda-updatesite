/* Yoda Longevity booking inside Mr Yoda (India). 9 Dec 2026: the booking flow of the Yoda Longevity pre-launch site
   (review 44, booking/data.js), rebuilt here in Mr Yoda's design. Same catalogue, prices, slot rules, health
   questions and booking rules. Source: "Yoda Longevity Pricing and Daily Slots - Updated Clinical Packages.pdf"
   (Chaitanya, 3 Dec) and the calls of 3 to 8 Dec. Fees in INR before taxes. Slots start at 8 am; a slot block is the
   session plus the room reset. Pure data and time helpers: the visit, bookings and people live in store.ts. */

export type TherapyGroup = "oxygen" | "light" | "heat" | "recovery" | "mind";
export interface Therapy { id: string; group: TherapyGroup; name: string; line: string; min: number; block: number; fee: number | null; img: string; enq?: true }

const img = (n: string) => `/longevity/sessions/${n}.webp`;
export const THERAPIES: readonly Therapy[] = [
  { id: "hbot", group: "oxygen", name: "Hyperbaric oxygen therapy", line: "Oxygen in a pressurised chamber, with a session selected by the clinician.", min: 60, block: 90, fee: 15000, img: img("hbot") },
  { id: "hydrogen", group: "oxygen", name: "Hydrogen inhalation", line: "A seated inhalation session through a nasal cannula, supervised throughout.", min: 30, block: 40, fee: 10000, img: img("hydrogen") },
  { id: "redlight", group: "light", name: "Full-body red light", line: "Red and near-infrared light in a full-body bed. Gentle warmth, nothing more.", min: 20, block: 30, fee: 10000, img: img("full-light") },
  { id: "led", group: "light", name: "Facial LED dome", line: "A focused light session for the face while you recline with eye protection.", min: 20, block: 30, fee: 5000, img: img("face-dome") },
  { id: "sauna", group: "heat", name: "Infrared sauna", line: "Warmth that builds slowly in the cabin. Good after training.", min: 30, block: 40, fee: 7000, img: img("sauna") },
  { id: "plunge", group: "heat", name: "Cold plunge", line: "A supervised cold-water immersion. Staff guide entry and exit.", min: 10, block: 20, fee: 5000, img: img("plunge") },
  { id: "contrast", group: "heat", name: "Contrast therapy", line: "Sauna and cold plunge together, for guests who already enjoy both.", min: 40, block: 50, fee: 10000, img: img("contrast") },
  { id: "pemf", group: "recovery", name: "Full-body PEMF mat", line: "Rest on a mat that delivers a gentle pulsed magnetic field.", min: 30, block: 40, fee: 6000, img: img("pemf") },
  { id: "compression", group: "recovery", name: "Compression boots or sleeve", line: "Air chambers squeeze and release in sequence for tired legs or arms.", min: 25, block: 35, fee: 5000, img: img("compression") },
  { id: "braingym", group: "mind", name: "RLX BrainGym", line: "A guided power nap on a lounger, with sound and gentle motion.", min: 20, block: 30, fee: 15000, img: img("braingym") },
  { id: "aurasens", group: "mind", name: "RLX Aurasens", line: "Music, coloured light and vibration on a lounger, for quiet rest.", min: 30, block: 40, fee: 15000, img: img("vibro") },
  /* 4 Dec, Chaitanya's prototype: booked through the care team ("Enquire"), not online. fee null = fee on enquiry */
  { id: "relounge", group: "recovery", enq: true, name: "reLounge ZeroG", line: "A zero-gravity lounger with warmth and gentle stimulation for the back.", min: 20, block: 30, fee: 15000, img: img("relounge") },
  { id: "gvac", group: "recovery", enq: true, name: "Gharieni G-Vac", line: "A lower-body session using cycles of pressure and release.", min: 30, block: 40, fee: 15000, img: img("capsule") },
  { id: "chromozone", group: "light", enq: true, name: "MLX ChromoZone", line: "A relaxation session using coloured light.", min: 30, block: 40, fee: 15000, img: img("chromozone") },
  { id: "standing", group: "light", enq: true, name: "Standing red light panel", line: "A standing red and near-infrared light panel, also used during the Horizon break.", min: 8, block: 15, fee: null, img: img("local-light") },
  { id: "welnamis", group: "mind", enq: true, name: "Welnamis", line: "A quiet rest session with sound and low-frequency vibration.", min: 30, block: 40, fee: null, img: img("vibro") },
  { id: "eleve-chair", group: "mind", enq: true, name: "ELEVE vibro-acoustic chair", line: "A seated session with sound and vibration.", min: 20, block: 30, fee: null, img: img("braingym") },
];
export const bookable = () => THERAPIES.filter((t) => !t.enq);
export const byId = (id: string) => THERAPIES.find((t) => t.id === id);

export const GROUPS: readonly { id: TherapyGroup; name: string; line: string }[] = [
  { id: "oxygen", name: "Oxygen and hydrogen", line: "Breathe easy in a supervised setting." },
  { id: "light", name: "Light", line: "Red and near-infrared light for skin and comfort." },
  { id: "heat", name: "Heat and cold", line: "Sauna, plunge, or both in one visit." },
  { id: "recovery", name: "Recovery", line: "For tired legs, back and muscles." },
  { id: "mind", name: "Mind and body", line: "Guided rest, sound and gentle motion." },
];

/* Clinical programmes ("Treatments"), 4 Dec: booked as a consultation request with no charge at checkout; the clinician
   confirms suitability, plan and fee. price null = fee set at consultation. */
export interface ClinOpt { name: string; price: number | null; line: string }
export interface Clinical { id: string; g: string; name: string; line: string; opts: ClinOpt[] }
export const CLIN_GROUPS: readonly { id: string; name: string; line: string }[] = [
  { id: "regen", name: "Regenerative care", line: "Weight management and body contouring, planned by a specialist." },
  { id: "hormone", name: "Hormones and peptides", line: "A specialist reviews symptoms, results and goals before any treatment." },
  { id: "skin", name: "Skin and anti-ageing", line: "A dermatologist assesses your skin and selects the treatment." },
  { id: "iv", name: "IV care", line: "Each infusion is prescribed for a medical need after assessment." },
];
const F = (name: string, price: number | null, line = ""): ClinOpt => ({ name, price, line });
export const CLINICAL: readonly Clinical[] = [
  { id: "wt-ess", g: "regen", name: "Weight Essentials", line: "An initial weight assessment, four doctor consultations and four injections if prescribed.", opts: [F("Full programme", 40000, "Initial assessment, 4 consultations and 4 prescribed injections of semaglutide or tirzepatide."), F("Single visit", 12500, "One visit, as your clinician recommends.")] },
  { id: "wt-iv", g: "regen", name: "Weight Essentials + IV", line: "Weight Essentials with four nutrition follow-ups and up to four individually prescribed IVs.", opts: [F("Full programme", 75000, "Weight Essentials, 4 nutrition follow-ups and up to 4 doctor-selected IVs."), F("Single visit", 20000, "One visit, as your clinician recommends.")] },
  { id: "wt-contour", g: "regen", name: "Weight & Contour", line: "Weight Essentials + IV with four body-contouring sessions (RF, or EMS with RF).", opts: [F("Full programme", 140000, "Weight Essentials + IV and 4 body-contouring sessions.")] },
  { id: "rf", g: "regen", name: "RF Contour", line: "Radiofrequency body contouring for one assessed area.", opts: [F("4 sessions", 40000, "One body area."), F("1 session", 15000, "One body area.")] },
  { id: "ems", g: "regen", name: "EMS Contour", line: "Body contouring using electrical muscle stimulation.", opts: [F("4 sessions", 60000), F("1 session", 20000)] },
  { id: "physio", g: "regen", name: "Physiotherapy", line: "Added to a weight programme when your clinician recommends it.", opts: [F("Consultation", null)] },
  { id: "home-inj", g: "regen", name: "Home visit for a prescribed injection", line: "We give an injection already prescribed in your plan, at home.", opts: [F("Home visit", 1500)] },
  { id: "hf-women", g: "hormone", name: "Women’s Hormone Focus", line: "Symptoms, results and follow-up for concerns such as PCOS, thyroid changes or raised prolactin. Nutrition and skin care can be added.", opts: [F("Consultation", null)] },
  { id: "hf-men", g: "hormone", name: "Men’s Hormone Focus", line: "Symptoms, hormone results, your goals and follow-up with a specialist.", opts: [F("Consultation", null)] },
  { id: "pf-weight", g: "hormone", name: "Peptide Focus for Weight", line: "Eligibility, prescription and monitoring under the weight programmes.", opts: [F("Weight Essentials", 40000), F("Weight Essentials + IV", 75000)] },
  { id: "pf-hormone", g: "hormone", name: "Peptide Focus for Hormones", line: "Specialist review for a diagnosed hormone disorder.", opts: [F("Consultation", null)] },
  { id: "pf-hair", g: "hormone", name: "Peptide Focus for Hair", line: "A scalp assessment to find the cause of hair loss and discuss care.", opts: [F("Consultation", null)] },
  { id: "pf-skin", g: "hormone", name: "Peptide Focus for Skin", line: "A skin assessment and optional topical care for fine lines.", opts: [F("Consultation", null)] },
  { id: "skin-base", g: "skin", name: "Skin Baseline", line: "A dermatologist consultation and Canfield facial imaging.", opts: [F("Assessment", 3500)] },
  { id: "pico", g: "skin", name: "PICO Tone", line: "PICO laser for pigmentation or uneven skin tone.", opts: [F("3 sessions", 39999), F("1 session", 15000)] },
  { id: "pico-duo", g: "skin", name: "PICO Tone Duo", line: "Three PICO laser sessions and three IVs, after a dermatology review.", opts: [F("Programme", 29999)] },
  { id: "pico-trio", g: "skin", name: "PICO Tone Trio", line: "Three PICO laser sessions, three IVs and an injectable treatment such as a skin booster.", opts: [F("Programme", 45999)] },
  { id: "fotona-duo", g: "skin", name: "Fotona Tone Duo", line: "Three Fotona laser sessions with three IVs in total.", opts: [F("Programme", 65000)] },
  { id: "acne", g: "skin", name: "Acne Focus", line: "Dermatology assessment and treatment for active acne.", opts: [F("Consultation", null)] },
  { id: "ink", g: "skin", name: "Ink Fade Laser", line: "Laser tattoo removal for the assessed area.", opts: [F("3 sessions", 39999), F("1 session", 15000)] },
  { id: "iv-weight", g: "iv", name: "Weight Support IV", line: "Four infusions within Weight Essentials + IV, each for a medical need.", opts: [F("With Weight Essentials + IV", 75000)] },
  { id: "iv-hyd", g: "iv", name: "Hydration Essentials IV", line: "An assessment of your fluid needs and whether IV fluids are right for you.", opts: [F("Consultation", null)] },
  { id: "iv-nut", g: "iv", name: "Nutrient Essentials IV", line: "A review of vitamin or mineral needs and whether an infusion is needed.", opts: [F("Consultation", null)] },
  { id: "iv-iron", g: "iv", name: "Iron Infusion", line: "For confirmed iron-deficiency anaemia, when IV iron is the right treatment.", opts: [F("Consultation", null)] },
  { id: "iv-prenatal", g: "iv", name: "Prenatal IV Care", line: "An obstetrician reviews antenatal results and the need for an infusion.", opts: [F("Consultation", null)] },
  { id: "iv-nad", g: "iv", name: "NAD+ Infusion", line: "An NAD+ infusion, discussed with your clinician first.", opts: [F("Consultation", null)] },
  { id: "iv-skin3", g: "iv", name: "Skin Tone IV 3", line: "A three-infusion pigmentation course, discussed with a dermatologist.", opts: [F("3 infusions", 25999)] },
  { id: "iv-skin6", g: "iv", name: "Skin Tone IV 6", line: "A six-infusion pigmentation course, discussed with a dermatologist.", opts: [F("6 infusions", 45999)] },
];
export const fromOf = (c: Clinical) => { const p = c.opts.map((o) => o.price).filter((x): x is number => x != null); return p.length ? Math.min(...p) : null; };

/* Mr Yoda tests: done during a Horizon or on their own with home collection. Single blood tests (CBC, lipid) are booked
   in the main Mr Yoda shop (Chaitanya, 4 Dec). The photographs are the Longevity page's own. */
export interface LabTest { id: string; g: "gene" | "other"; name: string; line: string; price: number; img: string }
export const TESTS: readonly LabTest[] = [
  { id: "DNA Decoder Comprehensive", g: "gene", name: "DNA Decoder Comprehensive", line: "Your genes across health, medicine response, nutrition and fitness.", price: 49999, img: "/lounge/optional/dna-wide.webp" },
  { id: "DNA Decoder Basic", g: "gene", name: "DNA Decoder Basic", line: "An introduction to inherited and long-term health risks.", price: 16999, img: "/lounge/optional/dna.webp" },
  { id: "MedMatch", g: "gene", name: "MedMatch", line: "How your genes may shape your response to certain medicines.", price: 16999, img: "/lounge/optional/medmatch.webp" },
  { id: "Nutrigenomics", g: "gene", name: "Nutrigenomics", line: "How your body handles food and nutrients.", price: 16999, img: "/lounge/optional/nutrigenomics.webp" },
  { id: "Sports Genetics", g: "gene", name: "Sports Genetics", line: "Genetic traits linked to performance and recovery.", price: 16999, img: "/lounge/optional/sports.webp" },
  { id: "Gut Microbiome", g: "other", name: "Gut Microbiome", line: "A stool-based profile of your gut microorganisms.", price: 15000, img: "/lounge/optional/gut.webp" },
  { id: "Food Intolerance", g: "other", name: "Food Intolerance", line: "Food-related symptoms, with targeted testing where it helps.", price: 15000, img: "/lounge/optional/food.webp" },
];
/* what each test collects (Mr Yoda's catalogue: DNA Decoder saliva, MedMatch cheek swab); the Orders page reads it too */
export const TEST_SAMPLE: Record<string, string> = { "DNA Decoder Comprehensive": "Saliva", "DNA Decoder Basic": "Saliva", MedMatch: "Cheek swab", Nutrigenomics: "Saliva", "Sports Genetics": "Saliva", "Gut Microbiome": "Stool", "Food Intolerance": "Blood" };
export const TEST_GROUPS: readonly { id: "gene" | "other"; name: string }[] = [{ id: "gene", name: "Genetic tests" }, { id: "other", name: "Gut and food" }];

/* Membership cards cover their own people only (Chaitanya 3 Dec 7:07 PM). Couple: any two people (8 Dec call). */
export interface CardTier { id: "c-1" | "c-2" | "c-4"; name: string; who: string; people: number; price: number }
export const CARDS: readonly CardTier[] = [
  { id: "c-1", name: "Individual", who: "One person", people: 1, price: 99999 },
  { id: "c-2", name: "Couple", who: "Any two people", people: 2, price: 149999 }, // 10 Dec, Chaitanya: was 149000
  { id: "c-4", name: "Family", who: "Family and friends, up to 4 people", people: 4, price: 199999 }, // 10 Dec, Chaitanya: was two adults and two children
];
export const CARD_RULE: Record<string, string> = {
  "c-1": "One named person. The card is theirs alone.",
  "c-2": "Any two people. They can have different mobile numbers and are linked as your family.",
  "c-4": "Up to four people, family or friends, aged 7 and over. They can have different mobile numbers and are linked as your family.",
};

export interface HorizonPlan { id: "men" | "women" | "children"; name: string; tags: string; price: number; list: number; img: string; page: string }
export const HORIZONS: readonly HorizonPlan[] = [
  { id: "men", name: "Horizon for Men", tags: "Heart · Metabolic · Prostate · Fitness", price: 22500, list: 25000, img: "/lounge/horizon/men-wide.webp", page: "/longevity/horizon-men/" },
  { id: "women", name: "Horizon for Women", tags: "Hormones · Bone · Breast · Metabolic", price: 22500, list: 25000, img: "/lounge/horizon/women-wide.webp", page: "/longevity/horizon-women/" },
  { id: "children", name: "Horizon for Children", tags: "Ages 7 to 17 · Growth · Vision · Hearing · Dental", price: 18000, list: 20000, img: "/lounge/horizon/children-wide.webp", page: "/longevity/horizon-children/" },
];

/* Booking rules, Chaitanya 3 Dec 7:10 PM */
export const RULES = {
  fasting: "Come fasting for your Horizon. If you eat before, some blood results will be missing from your report.",
  change: "Change a time up to 24 hours before your visit.",
  cancel: "Cancel up to 48 hours before for a full refund to the way you paid.",
  results: "Results follow the usual Mr Yoda report times.",
};
export const PHONE = "+91 9135 353 535";
export const PHONE_HREF = "tel:+919135353535";
export const MAP_LINK = "https://maps.google.com/?q=Yoda+Longevity+Inorbit+Mall+Road+Madhapur+Hyderabad+500081";
export const MYHEALTH = "https://mryoda-my-health.netlify.app/";

export const inr = (n: number) => "₹" + n.toLocaleString("en-IN");

/* ---------- times ---------- */
/* minutes after 8 am, as on the pre-launch site */
export const label = (m: number) => { const h = 8 + Math.floor(m / 60), mm = m % 60; return `${((h + 11) % 12) + 1}:${String(mm).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`; };
export const keyOf = (x: Date) => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
export const dayLabel = (key: string) => new Date(key + "T00:00:00").toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
/* the first bookable day: opening day (21 Dec) or today, whichever is later */
export function firstDay() { const o = new Date(2026, 11, 21), t = new Date(); t.setHours(0, 0, 0, 0); return t > o ? t : o; }
export const firstKey = () => keyOf(firstDay());
/* a start time that has gone (or is within the hour) today */
export const gone = (day: string, m: number) => { const n = new Date(); return day === keyOf(n) && 480 + m <= n.getHours() * 60 + n.getMinutes() + 60; };
export interface Day { key: string; dow: string; d: number; mon: string }
export function days(n = 14): Day[] {
  const out: Day[] = [], d = firstDay();
  for (let i = 0; i < n; i++) {
    const x = new Date(d); x.setDate(d.getDate() + i);
    out.push({ key: keyOf(x), dow: x.toLocaleDateString("en-IN", { weekday: "short" }), d: x.getDate(), mon: x.toLocaleDateString("en-IN", { month: "short" }) });
  }
  return out;
}
/* the daily grid of one room: 8:00 start, last start 6 pm (Chaitanya 3 Dec) */
export function times(t: { block: number }) {
  const out: { m: number; label: string }[] = [];
  for (let m = 0; m <= 600; m += t.block) out.push({ m, label: label(m) });
  return out;
}
/* demo availability, the same on every load until the slot API is connected */
const hash = (s: string, mod: number, seed = 0) => { let x = seed; for (const c of s) x = (x * 31 + c.charCodeAt(0)) % mod; return x; };
export const taken = (tid: string, day: string, m: number) => { const s = hash(tid + day + m, 997); return s % 5 === 0 || s % 7 === 0; };

/* Horizon windows: 150 minutes, five a day (8:00, 10:30, 1:00, 3:30, 6:00), six numbered places each (Chaitanya, 8 Dec) */
export const HZ_MIN = 150;
export const ARRIVALS = [0, 150, 300, 450, 600] as const;
export const HZ_FREE = 90; // sessions on the guest's Horizon day start 90 minutes after arrival (tests first)
export const hzLeft = (day: string, m: number) => hash(day + m, 997) % 6;
export const hzWin = (m: number) => `${label(m)} - ${label(m + HZ_MIN)}`;
/* places held by other guests: a fixed demo set (6 minus hzLeft of them) plus places already booked on this device */
export function hzTakenDemo(day: string, m: number) {
  const s = hash(day + ":" + m, 9973, 7);
  const order = [1, 2, 3, 4, 5, 6].map((p) => [p, (p * 37 + s) % 11]).sort((a, b) => a[1] - b[1]).map((x) => x[0]);
  return new Set(order.slice(0, 6 - hzLeft(day, m)));
}
export const mealTxt = (m: number) => (m >= 600 ? "meal served before 7:45 PM" : "meal after your visit");

/* Home sample collection before a Horizon: 30-minute windows from 6:00 to 9:30 AM (minutes from midnight) */
export const clock = (t: number) => `${((Math.floor(t / 60) + 11) % 12) + 1}:${String(t % 60).padStart(2, "0")}`;
export const colTxt = (t: number) => `${clock(t)} - ${clock(t + 30)} AM`;
export const COL_WINS = [360, 390, 420, 450, 480, 510, 540] as const;
/* advanced tests: one home collection for everyone, a preferred 2-hour window (minutes from midnight) */
export const LAB_WINS = [420, 540, 660, 840, 960] as const;
export const labTxt = (t: number) => `${label(t - 480)} - ${label(t - 360)}`;

/* ---------- health questions before wellness sessions (Chaitanya's prototype, 4 Dec 11:13 AM) ----------
   defer = high, plain = moderate (the lounge doctor reviews before use), mild = usual checks. Nothing here stops the booking. */
export const QS: Record<string, [string, string?]> = {
  /* 9 Dec QC: these two were asked the other way round ("yes" was the normal answer), which read wrongly under
     "None of these apply". Now "yes" is the sign to check, as for every other question; the level is unchanged. */
  soreness: ["Do you have more than mild muscle soreness after exercise, or new pain or swelling?", "mild"],
  lightWarm: ["Have you had more than comfortable warmth on a previous light-bed visit, such as warmth that lasted after the session, a skin reaction or eye pain?", "mild"],
  heatNow: ["Do you have a fever, feel dehydrated or feel light-headed today?", "defer"],
  heartNow: ["Do you have unstable heart symptoms or uncontrolled blood pressure?", "defer"],
  heatReview: ["Have you fainted in heat, have reduced heat sensation, or take medicines that affect fluid balance?"],
  pregnancy: ["Are you pregnant or could you be pregnant?", "pemf"],
  coldReaction: ["Have you had hives or a severe reaction to cold?", "defer"],
  circulation: ["Have you been diagnosed with Raynaud's or another blood vessel condition?"],
  coldSafety: ["Do you have an unstable heart rhythm, unexplained fainting or difficulty entering or leaving the plunge safely?", "defer"],
  hotCold: ["Have you had significant symptoms when switching between hot and cold?", "defer"],
  lightHold: ["Do you have photosensitivity, a current reaction to light or a new or changing skin lesion in the treatment area?", "defer"],
  eyeProtection: ["Are you unable to use the required eye protection?", "defer"],
  lightReview: ["Do you take light-sensitive medicines, have an eye condition or have you recently had a skin or eye procedure?"],
  faceSkin: ["Do you have a skin infection, severe dermatitis or a history of pigment sensitivity?"],
  bedHeat: ["Do you have difficulty tolerating heat in the light bed?"],
  bedPosition: ["Would it be difficult to position yourself safely in the light bed?", "defer"],
  clot: ["Do you have a known or suspected blood clot, a newly painful swollen limb or an active skin infection?", "defer"],
  fluid: ["Do you have worsening heart failure or fluid in the lungs?", "defer"],
  limb: ["Do you have an artery condition, an open wound, recent surgery or reduced feeling in the limb?"],
  lung: ["Do you have an untreated collapsed lung (pneumothorax)?", "defer"],
  chamberHistory: ["Do you have ear, sinus or lung problems, a history of seizures or a risk of low blood sugar?"],
  chamberReview: ["Have you had a recent procedure or are you taking medicines your chamber specialist has yet to review?"],
  breathingNow: ["Do you have new breathlessness, chest symptoms or a low oxygen reading?", "defer"],
  oxygenHistory: ["Do you have significant heart or lung disease or use supplemental oxygen?"],
  implantE: ["Do you have a pacemaker or another electronic medical implant?", "defer"],
  implantO: ["Do you have another implant that has yet to be checked for this mat?"],
  earNow: ["Do you have active vertigo, ear pain or marked distress from sound?", "defer"],
  brainHistory: ["Do you have vibration sensitivity, migraines or a history of seizures, including light-triggered seizures?"],
  audioHistory: ["Do you have tinnitus, migraines triggered by vibration or difficulty tolerating headphones?"],
};
const QG = { heat: ["heatNow", "heartNow", "heatReview", "pregnancy"], cold: ["coldReaction", "heartNow", "circulation", "coldSafety", "pregnancy"], light: ["lightHold", "eyeProtection", "lightReview"] };
export const DEV_QS: Record<string, string[]> = {
  sauna: [...QG.heat, "soreness"], led: [...QG.light, "faceSkin"], compression: ["clot", "fluid", "limb", "soreness"], plunge: QG.cold,
  contrast: [...new Set([...QG.heat, ...QG.cold, "hotCold"])], redlight: [...QG.light, "bedHeat", "bedPosition", "lightWarm"],
  braingym: ["earNow", "brainHistory"], aurasens: ["earNow", "audioHistory"], hydrogen: ["breathingNow", "oxygenHistory", "pregnancy"],
  pemf: ["implantE", "implantO", "pregnancy"], hbot: ["lung", "chamberHistory", "chamberReview"],
};
export type Answer = "no" | "yes" | "unsure";
export type Screen = "ok" | "mild" | "review" | "high" | "pending";
export function screenOf(id: string, ans?: Record<string, Answer>): Screen {
  const q = DEV_QS[id] || []; if (!q.length) return "ok";
  if (q.some((k) => !ans || !ans[k])) return "pending";
  const flags = q.filter((k) => ans![k] === "yes" || ans![k] === "unsure");
  const hard = flags.filter((k) => QS[k][1] === "defer" || QS[k][1] === id);
  if (hard.some((k) => ans![k] === "yes")) return "high";
  if (flags.some((k) => ans![k] === "unsure" || QS[k][1] !== "mild")) return "review";
  return flags.length ? "mild" : "ok";
}
/* a question as a short list line ("fever, feel dehydrated ...") */
export const qShort = (q: string) => q.replace(/^(Do you have|Have you had|Have you|Are you|Do you|Would it be) /, "").replace(/\?.*$/, "");
