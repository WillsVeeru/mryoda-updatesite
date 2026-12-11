/* Therapy details and prices for the Longevity care page (24 Nov 2026; the user: "show more info about that
   therapy along with some dummy prices and all from competitors").

   PRICES ARE PLACEHOLDERS. Nobody at Yoda Longevity has given therapy prices yet (Chaitanya's prototype shows
   "₹ —"). Each figure below is a round number set inside what comparable Indian clinics publish, so the page
   reads like the real thing until the commercial team sends the price list. The benchmark behind each one is in
   the comment beside it; "no benchmark" means none was found and the figure is an estimate. Replace `priceIN`
   and nothing else changes. Durations are typical session lengths, also to be confirmed with operations.

   The copy is our own wording: what the option is, what a session is like, why people choose it and what to
   know first. It stays descriptive and makes no outcome claims; suitability is always the physician's call.

   A therapy is still a request on a booking (lib/lounge.ts): the price is shown for information and is paid at
   the centre once the physician has approved the session. Nothing here is charged online. */

export interface TherapyOption {
  name: string;
  minutes?: number; // session length; left out for programmes
  priceIN: number;
  unit?: string; // "a month", "per area": follows the price; a session price has none
}
export interface TherapyDetail {
  /* the equipment in the room (procurement list, Pragathi's mail of 27 Oct 2026, and the Sudhakar call of 28 Oct) */
  equipment?: string;
  options: readonly TherapyOption[];
  session: readonly string[];
  goodFor: readonly string[];
  know: readonly string[];
}

export const LOUNGE_THERAPY_DETAILS: Record<string, TherapyDetail> = {
  "longevity-oxygen-inhalation": {
    equipment: "Single-person hyperbaric oxygen chamber and hydrogen inhalers",
    options: [
      /* ROS Medical Fitness, Jubilee Hills: ₹5,000 per half hour; Yashoda's page: mild HBOT ₹3,000 to ₹8,000; ManipalCigna average ₹6,000 */
      { name: "Hyperbaric oxygen therapy", minutes: 60, priceIN: 6000 },
      /* no benchmark */
      { name: "Hydrogen inhalation", minutes: 30, priceIN: 1500 },
    ],
    session: [
      "Your therapist checks your ears, blood pressure and how you feel that day.",
      "You lie back in the chamber in comfortable clothes. Pressure rises slowly while you breathe oxygen and rest, read or listen to music.",
      "Pressure comes down just as slowly, and you sit for a few minutes before you leave.",
    ],
    goodFor: ["Recovery after hard training or travel", "Days when energy feels low", "A quiet hour to rest"],
    know: [
      "Your ears may feel full as the pressure changes, as they do on a flight.",
      "Not suitable with some ear, sinus and lung conditions, or during pregnancy. Your physician checks this first.",
      "Often taken as a short course. Your physician suggests how many sessions.",
    ],
  },
  "longevity-light-therapy": {
    equipment: "Full-body red light bed and facial light domes",
    options: [
      /* Indian clinic sessions quoted at ₹1,500 to ₹3,000 (Smytten wellness guide) */
      { name: "Full-body red light therapy", minutes: 20, priceIN: 2000 },
      /* no benchmark */
      { name: "Facial light therapy", minutes: 20, priceIN: 1200 },
    ],
    session: [
      "You are given eye protection and a private room.",
      "You lie on the light bed, or sit under the face dome, while red and near-infrared light covers the skin. It feels gently warm.",
      "There is no downtime. You can go straight back to your day.",
    ],
    goodFor: ["Skin that looks tired or dull", "Muscle recovery after exercise", "Winding down before sleep"],
    know: [
      "Tell us about any medicine that makes your skin sensitive to light.",
      "Come with clean skin, without make-up or sunscreen on the area.",
      "Session settings are set for you by your therapist.",
    ],
  },
  "longevity-heat-cold": {
    equipment: "Infrared sauna and cold plunge pools",
    options: [
      /* no benchmark for the single sessions */
      { name: "Infrared sauna", minutes: 30, priceIN: 1500 },
      { name: "Cold plunge", minutes: 10, priceIN: 1000 },
      /* published sauna and plunge sessions run about ₹4,800 for 30 minutes; The Wellness Co. trial session about ₹5,000 */
      { name: "Guided contrast therapy", minutes: 45, priceIN: 3000 },
    ],
    session: [
      "You change into a robe and your therapist explains the timings.",
      "Sauna first: dry infrared heat that warms you through. Then a short, guided dip in cold water.",
      "In a contrast session you repeat the two, with rest between rounds, and finish with water and time to settle.",
    ],
    goodFor: ["Sore muscles after training", "Feeling fresh and alert", "A routine you can repeat every week"],
    know: [
      "Sessions are adapted to your health and tolerance.",
      "Not suitable with some heart and blood pressure conditions, or during pregnancy. Your physician checks this first.",
      "Drink water before and after. Bring swimwear for the plunge.",
    ],
  },
  "longevity-physical-recovery": {
    equipment: "Compression boots and arm sleeves, a full-body PEMF system and recovery loungers",
    options: [
      /* no benchmark in India; clinics abroad quote about USD 50 for 15 minutes of PEMF */
      { name: "Pulsed electromagnetic field therapy", minutes: 30, priceIN: 1800 },
      { name: "Compression therapy", minutes: 30, priceIN: 1500 },
      { name: "Reclined recovery session", minutes: 20, priceIN: 1200 },
    ],
    session: [
      "You settle on a lounger, fully clothed.",
      "Compression boots or sleeves fill with air and squeeze in waves, from the feet upwards. On the PEMF mat you simply lie still.",
      "Your therapist sets the pressure and programme to your comfort and stays close by.",
    ],
    goodFor: ["Heavy or tired legs", "The day after a long run, ride or flight", "Easy recovery between other sessions"],
    know: [
      "PEMF is not used with pacemakers or other implanted electronic devices.",
      "Compression is not suitable with a history of blood clots. Your physician checks this first.",
      "Wear loose, comfortable clothes.",
    ],
  },
  "longevity-mind-body": {
    equipment: "BrainGym and vibro-acoustic relaxation loungers",
    options: [
      /* no benchmark */
      { name: "Sound-led relaxation", minutes: 30, priceIN: 2000 },
      { name: "Light and colour experience", minutes: 20, priceIN: 1500 },
      { name: "Gentle vibration session", minutes: 30, priceIN: 2500 },
    ],
    session: [
      "You lie back on a heated lounger and put on headphones.",
      "Sound, soft light and gentle vibration move together through a guided programme. Most people drift close to sleep.",
      "The session ends slowly, with a few quiet minutes before you get up.",
    ],
    goodFor: ["A busy, restless mind", "A reset in the middle of the day", "Learning to relax on purpose"],
    know: [
      "Tell us if you have epilepsy or are sensitive to flickering light. The light part can be left out.",
      "You choose the pace and the intensity.",
      "No preparation is needed.",
    ],
  },
  "regenerative-weight-management": {
    options: [
      /* no benchmark for the consultation */
      { name: "Physician consultation", minutes: 30, priceIN: 1500 },
      /* doctor-led programmes: Beato from ₹9,999, Healthify about ₹20,000 a month with medicine */
      { name: "Weight management programme", priceIN: 12000, unit: "a month" },
    ],
    session: [
      "Your physician goes through your Horizon results, your history and what you have tried before.",
      "You leave with a plan: food, movement, sleep and, only where it is clinically right, prescription treatment.",
      "Your care team checks in between visits and your physician reviews progress every month.",
    ],
    goodFor: ["Weight that has not moved with diet alone", "Weight alongside blood sugar or cholesterol concerns", "A plan that is supervised, not guessed"],
    know: [
      "Prescription medicine is decided by your physician and billed separately.",
      "Your existing prescriptions stay with your own doctor unless they agree a change.",
      "Results depend on the plan you can keep, which is why it is built around your routine.",
    ],
  },
  "regenerative-hormone-optimisation": {
    options: [
      /* no benchmark */
      { name: "Hormone consultation", minutes: 30, priceIN: 1500 },
      { name: "Follow-up review", minutes: 20, priceIN: 1000 },
    ],
    session: [
      "Your physician listens to your symptoms and reads them beside your blood results.",
      "If more tests are needed, they are arranged the same day where possible.",
      "Treatment, if any, is explained in full before you decide, and reviewed at each follow-up.",
    ],
    goodFor: ["Tiredness, low mood or poor sleep with no clear cause", "Changes around perimenopause and menopause", "Thyroid and testosterone questions"],
    know: [
      "Treatment is offered only when tests and symptoms both support it.",
      "Tests and medicine are billed separately.",
      "Bring a list of the medicines and supplements you take.",
    ],
  },
  "regenerative-peptide-care": {
    options: [
      /* no benchmark */
      { name: "Peptide consultation", minutes: 30, priceIN: 1500 },
    ],
    session: [
      "Your physician reviews your goals, history and results.",
      "If a prescribed peptide suits you, the dose, schedule and what to expect are explained.",
      "Administration and follow-up happen at the centre, on the plan your physician sets.",
    ],
    goodFor: ["Questions about prescribed peptide treatment", "People who want it supervised by a physician", "Follow-up on a plan already started here"],
    know: [
      "Peptides are given only on prescription.",
      "The treatment itself is priced after the consultation, by what is prescribed.",
      "Not every request is clinically appropriate. Your physician will say so plainly.",
    ],
  },
  "regenerative-iv-therapy": {
    equipment: "Reclining loungers in the first-floor lounge, with a nurse beside you",
    options: [
      /* Bodycraft lists drips from ₹3,000, ₹5,500 and ₹9,000; Star Health's guide: ₹3,000 to ₹10,000 a session */
      { name: "Hydration infusion", minutes: 45, priceIN: 3500 },
      { name: "Vitamin and mineral infusion", minutes: 60, priceIN: 5500 },
      /* Dr. Haror's Wellness, Delhi: ₹12,000 to ₹30,000 a session */
      { name: "NAD+ infusion", minutes: 120, priceIN: 15000 },
    ],
    session: [
      "A nurse checks your blood pressure and places a small cannula in your arm.",
      "You rest on a lounger while the infusion runs. Read, work or close your eyes.",
      "You are observed throughout and for a few minutes after it finishes.",
    ],
    goodFor: ["Dehydration after illness, travel or heat", "Low vitamin levels found in your results", "People who struggle to keep up with tablets"],
    know: [
      "Your physician chooses the infusion from your results and history.",
      "NAD+ runs slowly and takes about two hours.",
      "Tell us about kidney or heart conditions and any allergies.",
    ],
  },
  "regenerative-vitality-injections": {
    options: [
      /* no benchmark */
      { name: "Vitamin injection", minutes: 15, priceIN: 800 },
    ],
    session: [
      "Your physician confirms the injection that suits you.",
      "A nurse gives it in the upper arm or hip. It takes a minute.",
      "You wait a short while so we can see you are comfortable before you leave.",
    ],
    goodFor: ["Low vitamin B12 or vitamin D found in your results", "A quick visit between other sessions", "People who prefer not to take daily tablets"],
    know: [
      "Given only when prescribed by your physician.",
      "The site may feel sore for a day.",
      "Tell us about any allergy or blood-thinning medicine.",
    ],
  },
  "skin-skin-assessment": {
    equipment: "Facial imaging system and a dermatology consulting room",
    options: [
      /* no benchmark */
      { name: "Skin imaging and dermatologist consultation", minutes: 30, priceIN: 1200 },
    ],
    session: [
      "Your face is photographed under different kinds of light, which shows pigment, pores, redness and texture.",
      "Your dermatologist takes you through the images and examines your skin and nails.",
      "You leave with a clear plan: home care, medicine or a procedure, with the reasons for each.",
    ],
    goodFor: ["A first visit, before any skin treatment", "Skin concerns you have not had looked at", "Tracking change from one year to the next"],
    know: [
      "Come without make-up if you can.",
      "The images are kept in My Health, so the next visit can be compared.",
      "Any treatment is priced separately.",
    ],
  },
  "skin-pigmentation-tone": {
    equipment: "Medical laser system",
    options: [
      /* skin laser sessions in Indian clinics start around ₹5,000 (Moolchand guide) */
      { name: "Laser toning session", minutes: 30, priceIN: 5000 },
    ],
    session: [
      "Your dermatologist confirms the cause of the pigmentation first, because the treatment depends on it.",
      "The skin is cleansed and the laser is passed over the area. It feels like quick, warm taps.",
      "Sunscreen is applied and your home care is explained.",
    ],
    goodFor: ["Melasma", "Sunspots and age spots", "Uneven tone"],
    know: [
      "Pigmentation usually needs several sessions, a few weeks apart.",
      "Daily sunscreen is part of the treatment.",
      "Treatment is chosen for your skin type. Not every laser suits every skin.",
    ],
  },
  "skin-texture-rejuvenation": {
    equipment: "Medical laser system",
    options: [
      /* no benchmark for this exact session; general skin laser range ₹5,000 upwards */
      { name: "Laser rejuvenation session", minutes: 45, priceIN: 8000 },
    ],
    session: [
      "Numbing cream is applied where it is needed.",
      "The laser works across the face in passes, warming the deeper layers of the skin.",
      "Skin may look pink for a day or two. You are given aftercare to follow.",
    ],
    goodFor: ["Rough or uneven texture", "Visible pores and fine lines", "Skin marked by years of sun"],
    know: [
      "Plan it away from big events, as the skin can be red for a short time.",
      "Avoid strong sun before and after.",
      "Your dermatologist advises how many sessions make sense.",
    ],
  },
  "skin-acne-scars": {
    equipment: "Medical laser system",
    options: [
      /* no benchmark */
      { name: "Acne care session", minutes: 30, priceIN: 3500 },
      { name: "Scar laser session", minutes: 45, priceIN: 7000 },
    ],
    session: [
      "Your dermatologist looks at active acne and at scars separately, because they are treated differently.",
      "Active acne is settled first, with medicine and selected in-clinic care.",
      "Scars are treated once the skin is calm, in sessions spaced a few weeks apart.",
    ],
    goodFor: ["Acne that keeps coming back", "Marks left after spots heal", "Older, settled acne scars"],
    know: [
      "Medicine is prescribed and billed separately.",
      "Scar treatment is gradual. Improvement builds over several sessions.",
      "Tell us if you have taken isotretinoin in the last few months.",
    ],
  },
  "skin-hair-tattoo": {
    equipment: "Medical laser system",
    options: [
      /* Hyderabad clinics: ₹2,000 to ₹3,000 a session for small areas (WhatClinic listings); Kaya from ₹1,000 */
      { name: "Laser hair reduction", minutes: 20, priceIN: 2500, unit: "per area" },
      /* Cosmo Radiance, Hyderabad: from ₹2,000 a session */
      { name: "Laser tattoo removal", minutes: 20, priceIN: 3000, unit: "per session" },
    ],
    session: [
      "The area is checked, cleaned and, for hair reduction, shaved.",
      "The laser is passed over the skin in short pulses, with cooling to keep it comfortable.",
      "A soothing cream is applied and aftercare is explained.",
    ],
    goodFor: ["Long-term reduction of unwanted hair", "Fading or removing a tattoo", "Ingrown hairs from shaving or waxing"],
    know: [
      "Hair reduction usually takes six or more sessions, a few weeks apart.",
      "Tattoo removal depends on the ink colours, depth and age of the tattoo.",
      "Avoid waxing and sun exposure on the area before a session.",
    ],
  },
};

export const THERAPY_NOTE = "Nothing to pay for therapies now. Your physician confirms what suits you at your consultation. An approved session is added the same day when time allows, or booked for later, and paid for at the centre at the price shown.";

export const therapyDetail = (key: string): TherapyDetail | undefined => LOUNGE_THERAPY_DETAILS[key];
const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;
export const therapyPrice = (o: TherapyOption) => `${rupees(o.priceIN)}${o.unit ? ` ${o.unit}` : ""}`;
/* "From ₹1,500" across a therapy's options */
export function therapyFrom(key: string): string {
  const d = LOUNGE_THERAPY_DETAILS[key];
  if (!d) return "";
  /* the starting price is a first visit's: monthly programmes and follow-up reviews are left out */
  const sessions = d.options.filter((o) => o.unit !== "a month" && !o.name.startsWith("Follow-up"));
  const list = sessions.length ? sessions : d.options;
  const min = Math.min(...list.map((o) => o.priceIN));
  return `${list.length > 1 || d.options.length > 1 ? "From " : ""}${rupees(min)}`;
}
/* "20 to 60 min" */
export function therapyTime(key: string): string {
  const mins = (LOUNGE_THERAPY_DETAILS[key]?.options ?? []).flatMap((o) => (o.minutes ? [o.minutes] : []));
  if (!mins.length) return "";
  const lo = Math.min(...mins);
  const hi = Math.max(...mins);
  return lo === hi ? `${lo} min` : `${lo} to ${hi} min`;
}
