/* Everything the Lounge page (/lounge) says, in one place. The wording is the Yoda Longevity pre-launch
   site's (Joey's copy, release v16.11 of 19 Nov 2026, home and assessment pages); only the booking
   lines are Mr Yoda's, because here a visitor books instead of registering interest. */

export interface HorizonPlan {
  id: string; // catalog id; empty when it is not on sale yet
  name: string;
  short: string;
  areas: string; // the four words under the name
  line: string;
  card: string; // the line on the pre-launch home page's card
  focus: readonly string[];
  soon?: string;
  /* shown on the card while it is not on sale yet: the pre-launch site's founding offer */
  priceIN?: { now: number; was: number };
}
export const HORIZON_PLANS: readonly HorizonPlan[] = [
  {
    id: "lounge:horizon-men",
    name: "Horizon for Men",
    short: "For Men",
    areas: "Heart · Metabolic · Prostate · Fitness",
    line: "A full baseline of your health, with a focus on prostate health.",
    card: "The full assessment, plus a focus on prostate health and physical performance.",
    focus: ["Prostate health, symptoms and family history.", "Prostate-specific antigen (PSA) testing when clinically appropriate."],
  },
  {
    id: "lounge:horizon-women",
    name: "Horizon for Women",
    short: "For Women",
    areas: "Hormones · Bone · Breast · Metabolic",
    line: "A comprehensive health baseline with a focus on women’s health across different life stages.",
    card: "The full assessment, plus menstrual and menopausal health, bone, and breast imaging when your physician recommends it.",
    focus: ["Menstrual and menopausal health, alongside metabolic and bone findings.", "Breast assessment, with mammography where your physician recommends it."],
  },
  {
    id: "lounge:horizon-children",
    name: "Horizon for Children",
    short: "For Children",
    areas: "Growth · Vision · Hearing · Dental",
    line: "For ages 7 to 17. CogniLearn blood and genetic assessment, growth, posture, movement and sensory checks guided by your child’s needs.",
    card: "For ages 7 to 17. A paediatrician checks growth, posture and strength, along with vision, hearing and teeth, so you can see how your child is growing, year by year.",
    focus: [
      "Growth, posture, balance, movement, vision, hearing and dental health.",
      "CogniLearn blood profiles and genetic testing following clinical review.",
      "Posture and movement assessment, with one supervised session when indicated.",
      "Child development review by a developmental paediatrician, including all reports and findings.",
    ],
    /* 9 Dec 2026: on sale, as on the pre-launch site (review 44) and in the Yoda Longevity booking; was "Coming soon" */
    priceIN: { now: 18000, was: 20000 },
  },
];

/* the four lines under the pre-launch hero, in its order; My Health carries its one-line explanation */
export const LOUNGE_HERO_LINE = "A clinical longevity centre, where every result is read with you and care continues long after your visit.";
export const LOUNGE_FACTS: readonly { title: string; note?: string }[] = [
  { title: "A radiologist reads every scan" },
  { title: "One physician, one report" },
  { title: "About 150 minutes" },
  { title: "Results kept in My Health", note: "My Health is your health record app. Every report, scan summary and your biological age, in one place and compared year on year." },
];

export const LOUNGE_COVERS: readonly string[] = [
  "Blood and urine tests, with a vitamin panel",
  "Imaging, fitness and other health assessments",
  "Eye, dental, skin and body assessments",
  "Physician consultation and review",
];

/* ---- the nine assessment areas and what each one checks ---- */
export interface AreaGroup {
  title: string;
  items: readonly string[];
  only?: "Horizon for Men" | "Horizon for Women";
}
export interface LoungeArea {
  key: string;
  tab: string;
  title: string;
  line: string;
  image: string;
  alt: string;
  groups: readonly AreaGroup[];
  /* a note with `only` shows on that Horizon's page alone (as a group's `only` does) */
  notes: readonly (string | { text: string; only: string })[];
}
export const LOUNGE_AREAS: readonly LoungeArea[] = [
  {
    key: "lab",
    tab: "Lab tests",
    title: "Laboratory tests",
    line: "Blood and urine checks for key areas of your health.",
    image: "/lounge/areas/blood.webp",
    alt: "The sample collection room",
    groups: [
      { title: "Red blood cells", items: ["Haemoglobin", "Red blood cell count", "Haematocrit", "Mean cell volume (MCV)", "Mean cell haemoglobin (MCH)", "Mean cell haemoglobin concentration (MCHC)", "Red-cell distribution width (RDW-CV and RDW-SD)"] },
      { title: "White blood cells", items: ["White blood cell count", "Neutrophils", "Lymphocytes", "Monocytes", "Eosinophils", "Basophils"] },
      { title: "Platelets", items: ["Platelet count", "Plateletcrit", "Platelet distribution width"] },
      { title: "Cholesterol and blood sugar", items: ["Total cholesterol", "LDL cholesterol", "HDL cholesterol", "Non-HDL cholesterol", "Triglycerides", "HbA1c, average blood sugar"] },
      { title: "Liver health", items: ["ALT", "AST", "GGT", "Albumin", "Total protein"] },
      { title: "Kidney health", items: ["Creatinine", "Estimated kidney filtration rate (eGFR)", "Blood urea nitrogen", "Uric acid"] },
      { title: "Urine assessment", items: ["Albumin-to-creatinine ratio", "Protein in urine", "Glucose in urine", "Blood in urine"] },
      { title: "Thyroid function", items: ["Thyroid-stimulating hormone (TSH)", "Free T4", "Free T3"] },
      { title: "Vitamin status", items: ["25-hydroxy vitamin D", "Vitamin B12", "Folate"] },
      { title: "Prostate assessment", only: "Horizon for Men", items: ["Prostate-specific antigen (PSA), when clinically appropriate", "Prostate-related symptoms and family history"] },
    ],
    notes: ["Your physician reads the results together with your history and examination. Testing and follow-up are guided by your clinical needs."],
  },
  {
    key: "body",
    tab: "Body composition",
    title: "Body composition",
    line: "A closer look at fat, muscle, body measurements and water balance.",
    image: "/lounge/areas/body.webp",
    alt: "The body composition room",
    groups: [
      { title: "Body measurements", items: ["Height", "Weight", "Body mass index (BMI)", "Waist measurement", "Hip measurement", "Waist-to-hip ratio"] },
      { title: "Body fat", items: ["Body-fat percentage", "Fat mass", "Fat distribution"] },
      { title: "Muscle and lean tissue", items: ["Skeletal muscle mass", "Fat-free mass", "Muscle distribution across the body"] },
      { title: "Water balance", items: ["Total body water", "Fluid distribution"] },
    ],
    notes: ["Body composition gives estimates of fat, lean tissue and body water. Your care team reads these alongside your measurements, history and other findings."],
  },
  {
    key: "heart",
    tab: "Heart and circulation",
    title: "Heart and circulation",
    line: "Blood pressure and a resting ECG assess your heart’s rhythm and electrical signals.",
    image: "/lounge/areas/ecg.webp",
    alt: "The ECG room",
    groups: [
      { title: "Blood pressure and pulse", items: ["Systolic blood pressure", "Diastolic blood pressure", "Resting pulse"] },
      { title: "Heart rate and rhythm", items: ["Heart rate", "Heart rhythm", "Irregular rhythm findings"] },
      { title: "Electrical conduction", items: ["PR interval", "QRS duration", "QT and corrected QT (QTc)", "Electrical axis", "ST/T-wave interpretation"] },
    ],
    notes: ["Blood pressure and ECG findings are read alongside your symptoms, medicines and medical history. A resting ECG does not rule out every heart condition."],
  },
  {
    key: "fitness",
    tab: "Fitness and breathing",
    title: "Fitness and breathing",
    line: "Exercise and breathing tests assess how your heart and lungs perform.",
    image: "/lounge/areas/cpet.webp",
    alt: "The fitness testing room",
    groups: [
      { title: "Exercise capacity", items: ["Measured peak oxygen uptake", "VO₂max, when supported by the test", "Anaerobic threshold", "Workload", "Metabolic equivalents (METs)"] },
      { title: "Heart and breathing response", items: ["Oxygen pulse", "Respiratory exchange ratio", "Ventilatory efficiency", "Heart-rate response", "Heart-rate recovery", "Exercise blood pressure"] },
      { title: "Breathing capacity", items: ["Forced vital capacity (FVC)", "Air breathed out in one second (FEV1)", "FEV1/FVC ratio"] },
      { title: "Airflow", items: ["Peak expiratory flow", "Mid-expiratory flow", "Comparison with predicted values for you"] },
    ],
    notes: ["Exercise testing follows clinical clearance. Your results help guide suitable activity. Further assessment may be needed to explain symptoms or unusual findings."],
  },
  {
    key: "ct",
    tab: "CT scan",
    title: "CT assessment",
    line: "Imaging of the brain, chest and abdomen, selected for your clinical needs.",
    image: "/lounge/areas/ct.webp",
    alt: "The CT room",
    groups: [
      { title: "Brain", items: ["Brain structure", "Bleeding", "Signs of a previous stroke", "Fluid build-up"] },
      { title: "Lungs", items: ["Lung nodules", "Suspicious lesions", "Emphysema"] },
      { title: "Heart arteries", items: ["Coronary calcium, with a suitable scan protocol"] },
      { title: "Liver", items: ["Fatty changes", "Liver enlargement", "Focal abnormalities"] },
      { title: "Kidneys", items: ["Kidney stones", "Urinary obstruction", "Structural changes and suspicious lesions"] },
      { title: "Gallbladder and pancreas", items: ["Gallstones", "Visible pancreatic abnormalities"] },
      { title: "Abdominal fat", items: ["Internal abdominal fat", "Fat beneath the skin"] },
      { title: "Bones and muscle", items: ["Vertebral bone changes", "Spinal fractures", "Muscle quantity", "Muscle-fat changes"] },
      { title: "Breast imaging", only: "Horizon for Women", items: ["Mammography breast screening, when appropriate", "Radiologist findings", "Breast density", "BI-RADS assessment category"] },
      { title: "Women’s health review", only: "Horizon for Women", items: ["Breast symptoms and screening history", "Relevant menstrual or menopausal history"] },
    ],
    notes: [
      "Scans of the brain, chest and abdomen are selected for your clinical needs. Measurements depend on the scan protocol. Bone findings on CT may need further assessment and do not replace a DXA bone-density scan. Screening cannot rule out every cancer.",
      /* 9 Dec QC: the pre-launch site shows this on Horizon for Women only; it showed on Men too */
      { text: "Mammography is a separate assessment, selected according to your age, risk and symptoms.", only: "Horizon for Women" },
    ],
  },
  {
    key: "eyes",
    tab: "Eyes",
    title: "Eye assessment",
    line: "Vision checks and eye images help identify changes that need attention.",
    image: "/lounge/areas/eye.webp",
    alt: "The eye assessment room",
    groups: [
      { title: "Vision and prescription", items: ["Visual clarity, with and without glasses", "Objective and subjective refraction", "Current and final glasses prescription", "Binocular balance"] },
      { title: "Eye measurements", items: ["Eye length", "Corneal curvature", "Corneal thickness"] },
      { title: "Front of the eye", items: ["Eyelids and conjunctiva", "Cornea and anterior chamber", "Iris and lens"] },
      { title: "Retinal review", items: ["Retinal photograph of each eye", "Optic disc", "Macula", "Retinal blood vessels"] },
    ],
    notes: ["Findings may show changes that need further eye care. Screening does not replace a full eye examination when you have symptoms or concerns."],
  },
  {
    key: "hearing",
    tab: "Hearing",
    title: "Hearing assessment",
    line: "Hearing checks at different pitches, separately for each ear.",
    image: "/lounge/areas/hearing.webp",
    alt: "The hearing assessment room",
    groups: [
      { title: "Hearing sensitivity, each ear", items: ["250 Hz", "500 Hz", "1,000 Hz", "2,000 Hz", "4,000 Hz", "8,000 Hz"] },
      { title: "Hearing patterns", items: ["Pure-tone average", "Speech-frequency average", "Differences between ears", "High-frequency changes", "Noise-related patterns"] },
    ],
    notes: ["Hearing is tested separately for each ear. Results are read with your symptoms and history, and concerns may need an audiology or ENT review."],
  },
  {
    key: "dental",
    tab: "Dental and oral",
    title: "Dental and oral assessment",
    line: "An examination of your teeth, gums and mouth tissues.",
    image: "/lounge/areas/oral.webp",
    alt: "The dental assessment room",
    groups: [
      { title: "Teeth", items: ["Tooth decay", "Missing teeth", "Restored or filled teeth"] },
      { title: "Gums", items: ["Gum health", "Periodontal findings"] },
      { title: "Mouth tissues", items: ["Suspicious patches", "Persistent ulcers", "Other oral lesions"] },
      { title: "Photographs", items: ["Intraoral photographs"] },
    ],
    notes: ["Your dental findings guide advice and any follow-up we recommend. Suspicious changes may need further investigation. Dental treatment is arranged separately."],
  },
  {
    key: "skin",
    tab: "Skin",
    title: "Skin assessment",
    line: "Images and assessment of visible skin features.",
    image: "/lounge/areas/skin.webp",
    alt: "The skin assessment room",
    groups: [
      { title: "Skin appearance", items: ["Pigmentation", "Texture", "Pores"] },
      { title: "Visible ageing", items: ["Fine lines", "Wrinkles", "Surface changes"] },
    ],
    notes: ["Photographs and a clinical assessment record visible skin features. Findings guide personalised skin-care advice and further checks where needed."],
  },
];
export const LOUNGE_AREA_HOME_NAMES: Record<string, string> = {
  lab: "Laboratory tests",
  body: "Body composition",
  heart: "Heart and circulation",
  fitness: "Fitness and breathing",
  ct: "CT scan",
  eyes: "Eyes",
  hearing: "Hearing",
  dental: "Teeth and gums",
  skin: "Skin",
};
export const LOUNGE_AREAS_NOTE = "Assessments are tailored to your health history and clinical suitability. Findings may need further assessment.";

/* ---- how your visit works ---- */
export const LOUNGE_STEPS: readonly { title: string; copy: string }[] = [
  { title: "Book.", copy: "Choose your Horizon and a two-and-a-half-hour session. You can add family members to the same booking." },
  { title: "Before you arrive.", copy: "Pay online and receive your booking reference, session time and preparation notes. Prefer to give blood at home? Choose a morning home collection when you book, so the fasting part is done before you arrive." },
  { title: "Arrive.", copy: "Reception checks you in and gives you a wristband. It carries your visit from room to room, so nobody asks your name twice." },
  { title: "Your assessment.", copy: "Move through the rooms booked for you, at an even pace, with tea between tests." },
  { title: "Your consultation.", copy: "Your physician takes you through every result. If a result needs more time, it shows as pending in My Health and your physician follows up." },
  { title: "Leave with your report.", copy: "Your signed report is printed for you, and the same report opens in My Health. If your physician recommends a recovery session, add it the same day when time allows, or book it for later." },
];

/* ---- optional genetic and gut tests ---- */
export const LOUNGE_OPTIONAL: readonly { name: string; line: string; tag: string; href?: string }[] = [
  { name: "DNA Decoder Comprehensive", line: "A wider genetic profile: inherited conditions, medicine response, nutrition and fitness traits.", tag: "Genetic profile", href: "/dna-decoder" },
  { name: "MedMatch", line: "Genetic testing explores your response to certain medicines, supporting personalised prescribing.", tag: "Medication response", href: "/medmatch" },
  { name: "Nutrigenomics", line: "Genetic insights into food and nutrient metabolism, alongside your diet and current nutritional health.", tag: "Nutrition and metabolism" },
  { name: "Sports Genetics", line: "Selected genetic traits linked to physical performance and recovery, alongside your fitness and body-composition assessment.", tag: "Exercise-related traits" },
  { name: "Gut Microbiome", line: "A stool-based profile of gut microorganisms and their diversity, adding context to digestive health.", tag: "Gut microbiome profile" },
  { name: "Food Intolerance", line: "Assessment of food-related symptoms and dietary patterns, with targeted testing where appropriate.", tag: "Food-related symptoms" },
];

/* ---- care after the assessment ---- */
/* "What you leave with." (pre-launch home, inside the Horizon story after the visit steps) */
export const LOUNGE_LEAVE = {
  lead: "One report that tells you what's healthy, what needs attention and what to do first. Your physician goes through it with you before you leave.",
  line: "Results are read together, so you can see how your waist, your liver and your heart connect.",
  facts: ["38 checks", "One physician-reviewed report", "A plan for your next 12 months"],
};

/* each care tab's button opens the booking page where the pre-launch site's does (review 45 index.html) */
export const LOUNGE_CARE_BOOK: Record<string, { label: string; href: string }> = {
  Longevity: { label: "Book a session", href: "/longevity/book/#sessions" },
  Regenerative: { label: "Book a treatment", href: "/longevity/book/#clinical/regen" },
  "Skin and anti-ageing": { label: "Book a treatment", href: "/longevity/book/#clinical/skin" },
};
export const LOUNGE_CARE: readonly { name: string; line: string; services: readonly string[] }[] = [
  { name: "Longevity", line: "Recovery sessions chosen around your results.", services: ["Hyperbaric oxygen therapy", "Red light therapy", "Sauna and cold plunge", "Zero-gravity recovery", "Brain training and relaxation"] },
  { name: "Regenerative", line: "Physician-led treatment for weight, hormones and energy.", services: ["Weight management", "Hormone health", "Peptide care", "IV therapy", "Vitality injections"] },
  { name: "Skin and anti-ageing", line: "Clinical skin care, from pigmentation to scars.", services: ["Skin analysis", "Pigmentation and tone", "Texture and renewal", "Acne and scars", "Hair and tattoo removal"] },
];

/* ---- 90-day programmes ---- */
export const LOUNGE_PROGRAMMES: readonly { name: string; line: string }[] = [
  { name: "Horizon Vitality", line: "Energy and sleep, rebuilt over 90 days." },
  { name: "Horizon Metabolic", line: "Weight and blood sugar, managed with your physician." },
  { name: "Horizon Fertility", line: "Clinical support while you plan a family." },
  { name: "Horizon Hormonal", line: "PCOD care that treats cycles, weight and skin together." },
];
export const LOUNGE_PROGRAMME_PARTS: readonly string[] = ["Personal plan", "Clinical follow-up", "Progress reviews"];

/* ---- questions ---- */
export const LOUNGE_FAQS: readonly { q: string; a: string }[] = [
  { q: "What is the Horizon Assessment?", a: "A complete health assessment in about 150 minutes: imaging, heart and fitness testing, laboratory tests and specialist examinations, reviewed with you by a physician." },
  { q: "How is it different from a regular check-up?", a: "Everything happens in one visit, under one roof. Your results are read together by a physician, not handed over as separate reports, and they stay in My Health so each year can be compared with the last." },
  { q: "Who reviews my results?", a: "Every scan is read by a radiologist. Your physician brings all your results together and takes you through them before you leave." },
  /* 9 Dec QC: the questions and answers are the pre-launch site's (review 45), word for word */
  { q: "When can I book?", a: "Now, online. Choose a date from 21 December, when the centre opens, and pay at checkout." },
  { q: "Where is the centre?", a: "Inorbit Mall Road, Madhapur, Hyderabad." },
  { q: "Can I give my blood sample at home?", a: "Yes. Choose a morning home collection when you book, on your Horizon day or a day before it. A phlebotomist collects your sample at home, and the results join the same report." },
  { q: "Can I book for my family?", a: "Yes. Add each person to one booking. Everyone gets their own place in the session and their own report." },
  { q: "When is my booking confirmed?", a: "Once payment is verified, you receive your booking reference and preparation notes. Visits are confirmed at least 48 hours ahead." },
  { q: "What if a result takes longer?", a: "It shows as pending in My Health. Your physician reviews it when it arrives and follows up with you." },
  { q: "Who can see my child’s report?", a: "The parent or guardian named on the booking, in My Health." },
];

export const LOUNGE_CONTACT = { address: "Inorbit Mall Road, Madhapur, Hyderabad 500081", email: "info@yodalongevity.com", phone: "+91 9135 353 535" };

/* ---- pages: /lounge, /lounge/horizon-men | horizon-women | horizon-children, /lounge/care, /lounge/programmes ---- */
export const LOUNGE_PAGES: readonly { href: string; label: string }[] = [
  { href: "/longevity", label: "Overview" },
  { href: "/longevity/horizon-men", label: "Horizon for Men" },
  { href: "/longevity/horizon-women", label: "Horizon for Women" },
  { href: "/longevity/horizon-children", label: "Horizon for Children" },
  { href: "/longevity/care", label: "Care" },
  { href: "/longevity/programmes", label: "Programmes" },
  { href: "/longevity/book", label: "Book" },
];

export interface HorizonPage {
  slug: string;
  plan: HorizonPlan;
  lead: string;
  /* the pre-launch assessment page's photographs of this Horizon: wide for the hero, the portrait for cards and phones */
  image: string;
  tall: string;
  card: string;
  alt: string;
  /* areas whose room photograph differs for this Horizon (the pre-launch page swaps these for women) */
  areaImages?: Record<string, { image: string; alt: string }>;
  facts: readonly { title: string; note: string }[];
  /* the Horizon's own health review, beside the assessment focus */
  health?: { title: string; rows: readonly { title: string; line: string }[]; note: string };
  /* Children: the opening paragraphs of its assessment */
  intro?: readonly string[];
}
const ADULT_FACTS = [
  { title: "About 150 minutes", note: "Assessment duration" },
  { title: "9 assessment areas", note: "A connected health picture" },
  { title: "Physician-led", note: "Results and next steps" },
];
export const HORIZON_PAGES: readonly HorizonPage[] = [
  {
    slug: "horizon-men",
    plan: HORIZON_PLANS[0],
    lead: "All nine areas, with a focus on prostate health. About 150 minutes.",
    image: "/lounge/horizon/men-wide.webp",
    tall: "/lounge/horizon/men-tall.webp",
    card: "/lounge/horizon/men.webp",
    alt: "A man in profile, in soft daylight",
    facts: ADULT_FACTS,
    health: {
      title: "Men’s health",
      rows: [
        { title: "Prostate history and symptoms", line: "Prostate health, symptoms and family history." },
        { title: "PSA", line: "Raised PSA and prostate assessment." },
      ],
      note: "PSA testing is selected according to age, health history and clinical suitability.",
    },
  },
  {
    slug: "horizon-women",
    plan: HORIZON_PLANS[1],
    lead: "All nine areas, plus menstrual, menopausal and bone health, and mammography where appropriate. About 150 minutes.",
    image: "/lounge/horizon/women-wide.webp",
    tall: "/lounge/horizon/women-tall.webp",
    card: "/lounge/horizon/women.webp",
    alt: "A woman in profile, in soft daylight",
    areaImages: {
      heart: { image: "/lounge/areas/ecg-women.webp", alt: "A Yoda Longevity technician attaching ECG leads" },
      fitness: { image: "/lounge/areas/cpet-women.webp", alt: "A guest on the exercise bike during the fitness and breathing assessment" },
      ct: { image: "/lounge/areas/mammo.webp", alt: "The mammogram room at Yoda Longevity" },
    },
    facts: ADULT_FACTS,
    health: {
      title: "Women’s health",
      rows: [
        { title: "Menstrual and menopausal history", line: "Review of menstrual and menopausal health." },
        { title: "Hormone tests, if included", line: "Selected according to your clinical assessment." },
        { title: "Bone health", line: "Review of bone findings alongside your health history." },
        { title: "Breast screening", line: "Mammography, a separate imaging assessment. Breast tissue and density, read by a radiologist." },
      ],
      note: "Mammography is selected according to age, risk and symptoms.",
    },
  },
  {
    slug: "horizon-children",
    plan: HORIZON_PLANS[2],
    lead: "Horizon for Children brings CogniLearn blood and genetic assessment together with growth, posture, movement, vision, hearing and dental checks. Testing is guided by clinical review, with results explained by your care team.",
    image: "/lounge/horizon/children-wide.webp",
    tall: "/lounge/horizon/children-tall.webp",
    card: "/lounge/horizon/children.webp",
    alt: "A child in profile, in soft daylight",
    facts: [
      { title: "Ages 7 to 17", note: "Children and teenagers" },
      { title: "About 150 minutes", note: "Assessment duration" },
      { title: "Development review", note: "By a developmental paediatrician" },
    ],
    intro: [
      "Growing well starts with understanding your child’s health.",
      "Your assessment begins with a child development review by a developmental paediatrician. The blood testing plan is agreed before collection, based on age, health history, examination and previous reports.",
      "Genetic testing requires a clinical indication, specialist review and informed consent. Every completed report is reviewed with you.",
    ],
  },
];

/* Horizon for Children: its seven areas */
export const CHILD_AREAS: readonly LoungeArea[] = [
  {
    key: "blood",
    tab: "Blood",
    title: "Blood assessment",
    line: "Blood profiles for blood health, nutrition and metabolism, selected after your child’s clinical review.",
    image: "/lounge/areas/blood.webp",
    alt: "The sample collection room",
    groups: [
      { title: "Blood health and iron", items: ["Complete blood count (CBC)", "Iron Profile I", "Ferritin"] },
      { title: "Vitamins", items: ["Vitamin B12", "25-hydroxy vitamin D", "Folate"] },
      { title: "Thyroid and metabolism", items: ["Thyroid profile (T3, T4, TSH)", "Fasting plasma glucose", "Lipid profile"] },
      { title: "Liver and kidney markers", items: ["Liver function panel", "Serum creatinine", "Serum uric acid"] },
      { title: "Minerals and electrolytes", items: ["Total calcium", "Serum magnesium", "Serum electrolytes"] },
      { title: "Specialised investigations", items: ["Homocysteine", "Omega-3 and omega-6 fatty acids"] },
    ],
    notes: ["These investigations are not all routinely needed for every child. Your developmental paediatrician confirms which tests are appropriate and provides preparation instructions for the agreed testing plan."],
  },
  {
    key: "genetics",
    tab: "Genetics",
    title: "Genetic assessment",
    line: "Genetic investigation interpreted alongside your child’s development, medical history and assessment findings.",
    image: "/lounge/areas/consult1.webp",
    alt: "The genetic review room at Yoda Longevity",
    groups: [
      { title: "CogniLearn Plus: Children", items: ["Whole exome sequencing"] },
      { title: "CogniLearn’s published panel coverage", items: ["20+ SNPs, selected genetic variants", "67 single-gene conditions", "13 polygenic risk conditions"] },
    ],
    notes: ["Coverage is reported in the CogniLearn Plus package. Your developmental paediatrician and genetics specialist guide testing and explain which findings are relevant for your child. Genetic risk estimates do not diagnose disease or measure learning ability."],
  },
  {
    key: "growth",
    tab: "Growth and movement",
    title: "Growth, posture and movement",
    line: "A connected review of growth, body measurements, posture, balance and everyday movement.",
    image: "/lounge/areas/body.webp",
    alt: "The body measurement room",
    groups: [
      { title: "Growth", items: ["Height and weight", "Age-appropriate growth charts", "Progress against previous measurements"] },
      { title: "Body measurements", items: ["BMI interpreted for age and sex", "Body-fat and muscle estimates, when suitable"] },
      { title: "Posture and comfort", items: ["Standing posture", "Sitting posture", "Movement habits", "Discomfort and activity concerns"] },
      { title: "Balance and coordination", items: ["Age-appropriate balance tasks", "Coordination", "Guided reaching", "Responses to visual cues"] },
      { title: "Movement support", items: ["Exercises guided by the findings", "Safe home practice", "Referrals when needed"] },
    ],
    notes: [
      "Body composition is an estimate; it does not measure bone density or diagnose a nutritional condition.",
      "One supervised posture and movement session is included when indicated by the assessment results. Your therapist guides exercises and home practice; any further sessions are planned and priced separately.",
    ],
  },
  {
    key: "vision",
    tab: "Vision",
    title: "Vision assessment",
    line: "Checks that help identify when a child needs further eye care.",
    image: "/lounge/areas/eye.webp",
    alt: "The eye assessment room",
    groups: [
      { title: "Visual clarity", items: ["Vision in each eye", "Age-appropriate vision testing"] },
      { title: "Everyday vision", items: ["Blurred vision", "Eye strain", "Difficulty seeing in the classroom"] },
      { title: "Glasses prescription", items: ["Refraction when the screen or symptoms suggest a need", "Advice on further eye care"] },
    ],
    notes: ["A screening result does not replace a complete eye examination when a concern is identified."],
  },
  {
    key: "hearing",
    tab: "Hearing",
    title: "Hearing assessment",
    line: "An age-appropriate hearing screen, guided by your child’s history.",
    image: "/lounge/areas/hearing.webp",
    alt: "The hearing assessment room",
    groups: [
      { title: "Hearing responses", items: ["Age-appropriate hearing screen", "Testing adapted to the child’s ability to participate"] },
      { title: "Everyday listening", items: ["Difficulty following speech", "Needing a higher volume", "Classroom hearing concerns"] },
      { title: "Ear health history", items: ["Previous ear infections", "Hearing changes", "Relevant noise exposure"] },
      { title: "Follow-up", items: ["Audiology or ENT referral when needed"] },
    ],
    notes: ["Screening identifies children who may need further testing; it does not establish the cause of a hearing problem."],
  },
  {
    key: "dental",
    tab: "Dental and oral",
    title: "Dental and oral assessment",
    line: "A dental check focused on developing teeth and healthy gums.",
    image: "/lounge/areas/oral.webp",
    alt: "The dental assessment room",
    groups: [
      { title: "Teeth and gums", items: ["Tooth decay", "Gum inflammation", "Oral hygiene"] },
      { title: "Developing teeth", items: ["Tooth eruption", "Bite concerns"] },
      { title: "Oral care", items: ["Brushing advice", "Fluoride-toothpaste guidance", "Healthy oral-care habits"] },
      { title: "Next steps", items: ["Summary of findings", "Recommended dental follow-up"] },
    ],
    notes: ["Dental treatment and X-rays are not routine inclusions. They are considered separately when clinically needed."],
  },
  {
    key: "development",
    tab: "Development review",
    title: "Child development review",
    line: "A developmental paediatrician brings your child’s development, health history and assessment findings together.",
    image: "/lounge/areas/consult.webp",
    alt: "The consultation room at Yoda Longevity",
    groups: [
      { title: "Your child’s development and health", items: ["Developmental, medical and family history", "Growth, nutrition and sleep", "Age-appropriate concerns", "Clinical examination"] },
      { title: "Before testing", items: ["Review of previous reports", "Selection of appropriate blood investigations", "Specialist genetic review when appropriate"] },
      { title: "Review of all findings", items: ["Every completed laboratory result and assessment report", "Genetic findings explained with appropriate specialist counselling", "Practical recommendations and referrals"] },
      { title: "Your records in My Health", items: ["Assessment reports together in one place", "Personalised recommendations", "Family access appropriate to the child’s age"] },
    ],
    notes: ["Includes an initial child development review and one results-review consultation with a developmental paediatrician. Care beyond the listed inclusions is arranged separately."],
  },
];

export const LOUNGE_OPTIONAL_IMAGES: Record<string, string> = {
  "DNA Decoder Comprehensive": "/lounge/optional/dna.webp",
  MedMatch: "/lounge/optional/medmatch.webp",
  Nutrigenomics: "/lounge/optional/nutrigenomics.webp",
  "Sports Genetics": "/lounge/optional/sports.webp",
  "Gut Microbiome": "/lounge/optional/gut.webp",
  "Food Intolerance": "/lounge/optional/food.webp",
};
/* the care photographs the pre-launch site shows: the hyperbaric pod and the plunge for Longevity, the IV
   lounge for Regenerative, the skin room for Skin and anti-ageing */
export const LOUNGE_CARE_IMAGES: Record<string, readonly { image: string; alt: string }[]> = {
  Longevity: [
    { image: "/lounge/care/hbot.webp", alt: "The hyperbaric oxygen pod at Yoda Longevity" },
    { image: "/lounge/care/plunge.webp", alt: "The sauna and cold plunge at Yoda Longevity" },
  ],
  Regenerative: [{ image: "/lounge/care/iv.webp", alt: "A guest resting during IV therapy in the lounge" }],
  "Skin and anti-ageing": [{ image: "/lounge/care/skin.webp", alt: "The skin analysis room at Yoda Longevity" }],
};

/* the pre-launch hero: ten photographs, in its order (a new one every 3.6 s, a 1.2 s dissolve) */
export const LOUNGE_HERO_SLIDES: readonly { name: string; alt: string }[] = [
  { name: "reception-cine", alt: "The reception at Yoda Longevity" },
  { name: "reception-apple", alt: "A guest being welcomed at reception" },
  { name: "cafe-barista", alt: "Tea being poured at the counter" },
  { name: "svc-ct", alt: "The CT room" },
  { name: "svc-blood", alt: "The sample collection room" },
  { name: "svc-mammo", alt: "The mammography room" },
  { name: "svc-hbot", alt: "The hyperbaric oxygen pod" },
  { name: "svc-plunge", alt: "The sauna and cold plunge" },
  { name: "lounge-lowangle", alt: "A guest resting in the lounge" },
  { name: "svc-skin", alt: "The skin analysis room" },
];

/* My Health: "Your health, in one record." Six cards, each with its app screen (captured from the pre-launch
   page's own phone mock-ups, 20 Nov 2026, on a clear ground) */
export const LOUNGE_MYHEALTH: readonly { title: string; line: string; image: string; alt: string }[] = [
  { title: "Reports", line: "Lab, imaging, genetic and Horizon reports, kept in one record.", image: "/lounge/myhealth/reports.webp", alt: "My Health on a phone: the reports library, with 5 reports" },
  { title: "Insights", line: "Your results side by side, with AI-assisted notes your physician explains.", image: "/lounge/myhealth/insights.webp", alt: "My Health on a phone: your body systems, marked in range, fine for now or needs attention" },
  { title: "Care", line: "Book consultations and follow-ups with your care team.", image: "/lounge/myhealth/care.webp", alt: "My Health on a phone: booking a consultation" },
  { title: "Nutrition", line: "A plan from your nutritionist, built on your results.", image: "/lounge/myhealth/nutrition.webp", alt: "My Health on a phone: calories eaten today against the plan" },
  { title: "Fitness", line: "A programme from your coach that changes as your numbers do.", image: "/lounge/myhealth/fitness.webp", alt: "My Health on a phone: the movement plan, with resting heart rate" },
  { title: "Daily log", line: "Meals, workouts and wearable data, logged in a minute.", image: "/lounge/myhealth/daily.webp", alt: "My Health on a phone: logging breakfast" },
];
export const LOUNGE_MYHEALTH_NOTE = "Each year sits beside the last, so you can see which way your health is moving.";

/* About Yoda Longevity */
export const LOUNGE_ABOUT: readonly { label: string; title: string; line: string }[] = [
  { label: "Our story", title: "One visit, the whole picture.", line: "Yoda Longevity brings a full health assessment, clinical care and recovery into one centre in Madhapur. Scans, blood tests, fitness and specialist checks happen under one roof, in one visit." },
  { label: "Our mission", title: "More healthy years, measured.", line: "A yearly, physician-read picture of your health, so you can see which way it is moving." },
  { label: "Our philosophy", title: "Your health, your horizon.", line: "We begin with your goals. We are clear about what each service can do (and what it can’t), and we measure progress over years." },
];
