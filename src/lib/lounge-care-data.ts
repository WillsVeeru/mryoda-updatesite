/* Generated on 20 Nov 2026 from the Yoda Longevity pre-launch site (release v16.11): the care services and
   90-day programme details a visitor sees there on opening a service or a programme. Edit here from now on. */

export interface CareService { key: string; category: string; short: string; title: string; description: string; includes: readonly string[]; note?: string }
export const LOUNGE_CARE_SERVICES: readonly CareService[] = [
  { key: "longevity-oxygen-inhalation", category: "Longevity", short: "Hyperbaric oxygen therapy", title: "Oxygen and inhalation", description: "Hyperbaric oxygen therapy and hydrogen inhalation in a calm, supervised setting, selected according to your health history and clinical suitability.", includes: ["Hyperbaric oxygen therapy", "Hydrogen inhalation"] },
  { key: "longevity-light-therapy", category: "Longevity", short: "Red light therapy", title: "Light therapy", description: "Full-body red light and focused facial light therapy, with session settings tailored to your needs.", includes: ["Full-body red light therapy", "Facial light therapy"] },
  { key: "longevity-heat-cold", category: "Longevity", short: "Sauna and cold plunge", title: "Heat and cold", description: "Infrared sauna, guided cold-water immersion and contrast sessions combining warmth and cold, with recovery time between exposures.", includes: ["Infrared sauna", "Cold plunge", "Guided contrast therapy"], note: "Sessions are adapted to your health and tolerance." },
  { key: "longevity-physical-recovery", category: "Longevity", short: "Zero-gravity recovery", title: "Physical recovery", description: "Pulsed electromagnetic field and compression therapy, with focused or full-body sessions tailored to your comfort.", includes: ["Pulsed electromagnetic field therapy", "Compression therapy", "Reclined recovery sessions"] },
  { key: "longevity-mind-body", category: "Longevity", short: "Brain training and relaxation", title: "Mind and body", description: "Immersive relaxation through sound, light and gentle vibration, with a comfortable pace and intensity.", includes: ["Sound-led relaxation", "Light and colour experiences", "Gentle vibration sessions"] },
  { key: "regenerative-weight-management", category: "Regenerative", short: "Weight management", title: "Weight management", description: "Personalised weight management combining medical care, nutrition, movement and progress tracking, with prescription treatment where clinically appropriate.", includes: ["Personalised care plan", "Nutrition and movement guidance", "Progress tracking", "Prescription treatment, where appropriate"] },
  { key: "regenerative-hormone-optimisation", category: "Regenerative", short: "Hormone health", title: "Hormone optimisation", description: "Assessment and care for hormone-related symptoms, with treatment and monitoring based on your medical history, relevant test results and clinical need.", includes: ["Clinical consultation", "Symptom and test-result assessment", "Personalised treatment planning", "Follow-up and monitoring"] },
  { key: "regenerative-peptide-care", category: "Regenerative", short: "Peptide care", title: "Peptide care", description: "Individual consultation for prescribed peptide treatment, with administration and follow-up where clinically appropriate.", includes: ["Clinical consultation", "Prescription assessment", "Administration when prescribed", "Follow-up care"] },
  { key: "regenerative-iv-therapy", category: "Regenerative", short: "IV therapy", title: "IV therapy and NAD+", description: "Monitored hydration, vitamin, mineral and NAD+ infusion options, selected according to individual clinical need.", includes: ["Hydration infusions", "Vitamin and mineral infusions", "Selected nutrient formulations", "NAD+ infusion options"] },
  { key: "regenerative-vitality-injections", category: "Regenerative", short: "Vitality injections", title: "Vitality injections", description: "Professionally administered vitamin and other prescribed injections, with observation and aftercare.", includes: ["Prescribed injectable treatment", "Professional administration", "Observation and aftercare"] },
  { key: "skin-skin-assessment", category: "Skin and anti-ageing", short: "Skin analysis", title: "Skin assessment and dermatology", description: "Facial imaging and dermatology consultation for a clearer understanding of your skin, nail health and treatment options.", includes: ["Skin and facial imaging", "Dermatologist consultation", "Selected vascular lesions, veins and haemangiomas", "Wart and nail-fungus assessment"] },
  { key: "skin-pigmentation-tone", category: "Skin and anti-ageing", short: "Pigmentation and tone", title: "Pigmentation and tone", description: "Personalised care for melasma, sunspots and uneven tone, with skin care, medical or laser treatment selected for your diagnosis and skin type.", includes: ["Melasma care", "Sunspots and pigmented lesions", "Uneven tone", "Selected skin-toning treatments"] },
  { key: "skin-texture-rejuvenation", category: "Skin and anti-ageing", short: "Texture and renewal", title: "Texture and rejuvenation", description: "Care for uneven texture, visible pores, fine lines and sun-damaged skin, including selected laser rejuvenation treatments.", includes: ["Texture and visible pores", "Fine lines and photodamage", "Selected laser rejuvenation", "Skin firmness consultation"] },
  { key: "skin-acne-scars", category: "Skin and anti-ageing", short: "Acne and scars", title: "Acne and scars", description: "Medical and selected laser care for active acne, post-acne marks and established scars, with treatment matched to your skin needs.", includes: ["Active acne care", "Post-acne marks", "Acne scar assessment", "Individually selected medical or laser care"] },
  { key: "skin-hair-tattoo", category: "Skin and anti-ageing", short: "Hair and tattoo removal", title: "Hair and tattoo removal", description: "Laser hair reduction and tattoo removal, tailored to the treatment area, skin type and hair or pigment characteristics.", includes: ["Laser hair reduction by area", "Tattoo pigment assessment", "Laser tattoo removal", "Aftercare guidance"] },
];

export interface ProgrammeDetail { key: string; title: string; who: string; what: string }
export const LOUNGE_PROGRAMME_DETAILS: readonly ProgrammeDetail[] = [
  { key: "vitality", title: "Horizon Vitality", who: "You sleep eight hours and still wake up tired. Your reports say normal; you don’t feel normal.", what: "Your care team starts from your Horizon results and changes a few things at a time (sleep first, then food, movement and recovery). Once a month you sit down together, see what’s shifted and adjust the plan." },
  { key: "metabolic", title: "Horizon Metabolic", who: "You want your weight or blood sugar down. Maybe you’re just starting. Maybe you’ve been on tablets for years.", what: "A nutritionist plans meals around the food already cooked in your kitchen, and your care team checks in on WhatsApp. Your doctor’s prescriptions stay exactly as they are." },
  { key: "fertility", title: "Horizon Fertility", who: "Couples trying for a baby, naturally or with IUI or IVF coming up.", what: "Eggs and sperm take about 90 days to develop, so that’s the window we work in. You each get your own meal plan, plus live yoga and stress sessions online, timed to your doctor’s plan." },
  { key: "hormonal", title: "Horizon Hormonal", who: "Women with PCOS or PCOD, or with periods that don’t come on time and weight that won’t shift.", what: "Your care team works on what you eat and how you move, for your cycle and your weight at once, and checks in on WhatsApp. Medicines stay with your doctor. We’ll never ask you to stop anything they’ve prescribed." },
];

/* 24 Nov 2026: one photograph for each care service (the user: therapies "with pictures and all").
   4:5 portraits in public/lounge/therapies/<key>.webp. The user, same day: the pictures must show the REAL
   machines, not stand-ins. So: oxygen pod, sauna, IV lounge and skin scanner are cut from the architect's
   renders already on the site (public/lounge/care/*-large.webp); the red light bed, compression boots,
   BrainGym lounger and Fotona laser were generated from the makers' product photos placed in our rooms
   (masters + notes: Yoda Longevity/05_Assets/"Therapy machines - Higgsfield - 2026-11-24"). Therapies with
   no machine (consultations, skin concerns) keep photographs of people from the project library. */
export const LOUNGE_THERAPY_ALT: Record<string, string> = {
  "longevity-oxygen-inhalation": "The hyperbaric oxygen pod at Yoda Longevity",
  "longevity-light-therapy": "The full-body red light bed, lid open and glowing",
  "longevity-heat-cold": "The infrared sauna at Yoda Longevity",
  "longevity-physical-recovery": "Compression boots laid out on a lounger in the lounge",
  "longevity-mind-body": "The BrainGym relaxation lounger with its headphones",
  "regenerative-weight-management": "A guest talking through her meal plan",
  "regenerative-hormone-optimisation": "A guest in consultation with her physician",
  "regenerative-peptide-care": "A guest reading her care plan with a clinician",
  "regenerative-iv-therapy": "A guest reading during IV therapy in the lounge",
  "regenerative-vitality-injections": "Gloved hands holding a sample vial",
  "skin-skin-assessment": "The facial imaging system in the skin room",
  "skin-pigmentation-tone": "A woman's face in soft daylight",
  "skin-texture-rejuvenation": "A woman applying cream to her cheek",
  "skin-acne-scars": "Close view of skin texture on a cheek",
  "skin-hair-tattoo": "The medical laser beside the treatment bed in the skin room",
};
export const therapyImage = (key: string) => `/lounge/therapies/${key}.webp`;
export const therapyByKey = (key: string) => LOUNGE_CARE_SERVICES.find((s) => s.key === key);
