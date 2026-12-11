// All copy sourced verbatim from the Yodaara US architecture document.

export const nav = [
  { label: "Home", href: "/yodaara" },
  { label: "The Autism Decoder Panel", href: "/yodaara/panel" },
  { label: "FRAT Test", href: "/yodaara/frat" },
  { label: "Our Team", href: "/yodaara/team" },
  { label: "Get Started", href: "/yodaara/get-started" },
];

export const headerCta = {
  label: "Book a screening call",
  href: "/yodaara/checkout?item=screening",
};

// ---------- Homepage ----------
export const hero = {
  headline: "The wait shouldn't be the hardest part.",
  subline:
    "A developmental pediatrician can take months to see. Yodaara gives you a doctor-led first step in weeks, not a waitlist.",
  primary: "Book a screening call",
  secondary: "See what's actually being tested",
};

// ---------- India homepage (Joey's India content, 2026-10-12): the India region's copy ----------
export const heroIndia = {
  headline: "Find out what is driving your child's symptoms.",
  subline:
    "21 tests across 8 body systems. One sample, collected at home. With 12 months of Mr Yoda Initial Membership included.",
  chips: [
    "21 tests",
    "8 body systems",
    "Home collection across India",
    "Genetic counsellor consultation",
    "12 months Initial Membership",
  ],
  primary: "Book the Autism Decoder Panel",
  secondary: "Start with a screening call",
  callback: ["Not sure yet?", "Request a callback"],
  microcopy: "No referral needed. Prices and test options on the next step.",
  /* the handwritten note from the user's hero reference (2026-10-12) */
  note: ["Understand", "their tomorrow", "better."],
};

// India trust strip under the hero (Joey's India content, item 2)
export const trustIndia = [
  "Free home collection across India",
  "Doctor-led, from screening to care plan",
  "Reports in 5 to 7 weeks",
  "Every result tracked in My Health",
];

// India "What your booking includes" (Joey's India content, item 3)
/* Section 3, "What your booking includes: panel + Initial Membership" (Joey's doc "Yodaara Landing Section3",
   Teams 16 Oct): word for word. Card 2 is two blocks; `points` keeps the flat list the older BookingIncludes
   layout (HomeExperience, rollback) reads. Free home collection is no longer a membership benefit. */
export const bookingIndia = {
  headline: "Book the panel. The next 12 months of support come with it.",
  body: "Testing tells you what is going on. A care plan runs for months. Results need follow-up, retests need tracking, and siblings may need a check too. Mr Yoda Initial Membership covers all of it.",
  cards: [
    {
      title: "The Autism Decoder Panel",
      points: [
        "21 tests across 8 body systems",
        "One sample, collected at home",
        "Results walked through by a genetic counsellor",
        "A care plan built around your child's results",
      ],
    },
    {
      title: "Mr Yoda Initial Membership, 12 months",
      points: [
        "My Health, set up around your child",
        "10% off for the whole family: every test, every family member, for 12 months. Retests included.",
      ],
      blocks: [
        {
          heading: "My Health, set up around your child",
          points: [
            "Daily care plan: what to take, eat and do each day, built from your child's results",
            "Medication and supplement tracker: doses, timings and reminders in one place",
            "Progress over time: log sleep, gut, behaviour and therapy, and see what is changing week by week",
            "Retest reminders: know when to recheck, and see every result side by side",
            "One record for every specialist: share reports and progress with your doctor or therapist in a tap",
          ],
        },
        {
          heading: "10% off for the whole family",
          text: "Every test, every family member, for 12 months. Retests included.",
        },
      ],
    },
  ],
  cta: "Book the panel",
  footer: "Already a Mr Yoda member? Your benefits apply automatically at checkout.",
  upgrade: "Want two testing visits in the year as well? Upgrade to Premium at checkout.",
  link: { label: "See everything membership includes", href: "/membership" },
};

// India "The 8 body systems" (Joey's India content, item 4)
export const systemsIndia = {
  eyebrow: "The Autism Decoder Panel",
  headline: "21 tests. 8 systems. One appointment, not months of referrals.",
  body: "Genetic, metabolic, immune, nutritional and more, looked at together. Not chased down one specialist at a time.",
  cards: [
    { name: "Genetic Causes", line: "Inherited genetic and chromosomal differences linked to development", count: 4 },
    { name: "Folate Transport and Brain Development", line: "Whether folate can actually reach your child's brain", count: 1 },
    { name: "Metabolic Defects", line: "Whether energy and metabolic processes work as they should", count: 4 },
    { name: "Immune Function and Inflammation", line: "Immune balance and inflammation levels", count: 5 },
    { name: "Nutritional Health", line: "Vitamin and nutrient levels tied to brain development", count: 3 },
    { name: "Gut Health and Microbiome", line: "Gut bacteria balance, linked to brain and immune health", count: 2 },
    { name: "Toxin and Stress Load", line: "Exposure to heavy metals and environmental toxins", count: 1 },
    { name: "Oxidative Stress", line: "Cellular stress that affects brain and body function", count: 1 },
  ],
  link: "See every test in the panel",
};

// India membership callout (Joey's India content, item 5)
export const membershipIndia = {
  eyebrow: "Initial Membership, included with every Autism Decoder booking",
  headline: "Testing gives you answers. Membership keeps them working for you.",
  body: "A care plan runs for months, not days. Results need follow-up. Retests need tracking. Siblings may need a check too. Your membership covers all of it for 12 months.",
  tiles: [
    { title: "My Health", text: "Every report, every retest, every change on one timeline. Share it with your child's doctor and therapists in a tap." },
    { title: "Genetic counsellor consultation", text: "One session to understand what the results mean and what to do first." },
    { title: "10% off for the whole family", text: "Every test, every family member, for 12 months. Retests included." },
  ],
  footer: "Already a Mr Yoda member? Your benefits apply automatically at checkout.",
  upgrade: "Want two testing visits in the year as well? Upgrade to Premium Membership at checkout.",
  link: "See everything membership includes",
};

// India "Not ready for the full panel? Three ways to start" (Joey's India content, item 6)
export const waysIndia = {
  headline: "Start where you are.",
  cards: [
    {
      title: "Screening call",
      text: "A 30-minute, doctor-led conversation using the CARS assessment. No lab work, no commitment.",
      cta: "Book a screening call",
      href: "/yodaara/checkout?item=screening",
      book: "screening" as const,
    },
    {
      title: "FRAT test + Initial Membership",
      text: "One blood test that checks whether folate can reach your child's brain. Comes with 12 months of Initial Membership.",
      price: "₹12,999",
      was: "₹14,999",
      cta: "Book FRAT",
      href: "/yodaara/checkout?item=frat",
      book: "frat" as const,
    },
    {
      title: "Autism Decoder Panel + Initial Membership",
      text: "The complete picture across 8 body systems, plus 12 months of membership.",
      cta: "Book the panel",
      href: "/yodaara/panel/",
      recommended: true,
    },
  ],
  callback: ["Not sure which fits?", "Request a callback", "and our team will help you decide."],
};

// India FRAT spotlight (Joey's India content, item 7). Stat 2 applies only to children with CFD who were
// treated: never shorten it to "2 in 3 children improve" (Joey's wording rule).
export const fratIndia = {
  eyebrow: "A test most families have never heard of",
  headline: "FRAT: the folate test most parents have never heard of",
  body: "FRAT checks for antibodies that can block folate from reaching the brain. This is called Cerebral Folate Deficiency. It is linked to autism, developmental delay and neurological symptoms. And unlike much of what parents are told to just watch, it can be identified and is often treatable.",
  stats: [
    { value: "7 in 10", text: "children with autism test positive for folate receptor antibodies" },
    {
      value: "2 in 3",
      text: "children with autism and cerebral folate deficiency showed improvement in overall symptoms with folinic acid treatment",
    },
  ],
  source:
    "Source: Rossignol and Frye, Journal of Personalized Medicine, 2021. Systematic review and meta-analysis. Pooled prevalence of folate receptor alpha autoantibodies in autism: 71%. Improvement in overall symptoms with leucovorin in children with autism and CFD: 67%, across 21 treatment studies.",
  disclaimer: "FRAT is one marker, not a diagnosis. The Autism Decoder Panel looks at all 21.",
  priceLabel: "FRAT + Initial Membership",
  price: "₹12,999",
  was: "₹14,999",
  primary: "Book FRAT",
  secondary: "See it inside the full panel",
  pregnancy: "Planning a pregnancy or already pregnant? FRAT also checks whether folate can reach your baby's developing brain.",
  pregnancyLink: "Learn about FRAT in pregnancy",
};

// India "Why acting early matters" (Joey's India content, item 8): the pinned story's chapters
export const whyEarlyIndia = {
  headline: "The earlier you know, the more options you have.",
  body: "Most of a child's brain architecture forms before age five. The earliest years respond fastest to the right support. Whether your child is 2 or 12, knowing what is driving the symptoms changes what you can do next.",
  ages: [
    {
      label: "Under 5",
      title: "The fastest window",
      body: "The brain adapts quickly in early childhood. Support that starts now tends to show results sooner in communication, behaviour and learning.",
    },
    {
      label: "Above 5",
      title: "Never too late",
      body: "The brain keeps adapting. Children above 5 still make strong progress with the right, consistent support.",
    },
  ],
  steps: [
    { title: "Identify, don't guess", body: "Testing confirms or rules out specific, well-studied causes." },
    { title: "Treat what's actionable", body: "Some findings respond to targeted treatment, not generic supplements." },
    { title: "Build a real plan", body: "Results become a plan your family can act on, with a specialist beside you." },
  ],
};

// India "How it works" (Joey's India content, item 9)
export const howIndia = {
  headline: "From booking to a plan, in four steps.",
  steps: [
    { title: "Book online or in the app", text: "Choose the full panel, or request a custom panel if your child has already done some tests." },
    { title: "One sample at home", text: "A trained phlebotomist visits your home. Anywhere in India." },
    { title: "Results, explained", text: "Reports in 5 to 7 weeks. A genetic counsellor walks you through every finding." },
    { title: "A plan you can track", text: "Your child's care plan and every future result live in My Health." },
  ],
  cta: "Book the Autism Decoder Panel",
};

// India My Health card, now about the Yodaara portal in My Health (user, 16 Oct): the areas the portal has
// (My Health app, app/components/YodaaraBoard.tsx: Check-ins, Medicines & Tests, Progress, Therapy & Learning,
// Looking After You). Was Joey's item 10 "Keep every report and retest in one place with My Health".
export const myHealthIndia = {
  eyebrow: "Included with your membership",
  headline: "Follow your child's care day by day in the Yodaara portal",
  body: "Yodaara has its own space in My Health, set up around your child. Check-ins, medicines, tests, therapy and progress sit in one calm place, with room to look after you too.",
  // three rows, as the card was laid out (five ran up into the still-life on desktop)
  points: [
    "Check-ins at home: milestones, routines and behaviour",
    "Medicines and tests: today's doses and when to retest",
    "Progress: therapy, assessments and lab results in one view",
  ],
  link: "See how My Health works",
};

// India founder story (Joey's India content, item 11). The quote is verbatim: do not edit.
export const founderIndia = {
  eyebrow: "Why Yodaara exists",
  headline: "Why we built Yodaara",
  quote:
    "When I noticed symptoms in my 2 year old, I felt helpless despite being from the healthcare industry. I approached 25+ different specialists, got all possible tests done but could not find the right answers. That's when we built YODAARA - so kids like mine could get all their tests in one place and also understand what to do next.",
  name: "Sudhakar Kancharla",
  role: "Founder and CEO",
  video: "Watch the story",
  /* "Why Sudhakar Kancharla Founded Yodaara: A Personal Autism Journey" (Yodaara on YouTube) */
  videoId: "rBf34HiWdx0",
  videoTitle: "Why Sudhakar Kancharla Founded Yodaara: A Personal Autism Journey",
};

// India specialists (Joey's India content, item 12). Others only with written consent, so not listed.
export const specialistsIndia = {
  headline: "Specialists who stay with you beyond the report.",
  body: "Medical expertise, scientific research and family-centred care, working together for every child.",
  people: [
    { name: "Sudhakar Kancharla", role: "Founder and CEO", img: "/yodaara/images/team-sudhakar-hq.png" },
    { name: "Dr Radha Rama Devi", role: "Consultant Pediatrician and Geneticist", img: "/yodaara/images/team-radha-hq.png" },
    { name: "Dr Naushad SM", role: "Global Vice President, Scientific Innovations", img: "/yodaara/images/team-naushad-hq.png" },
  ],
};

// India "Signs parents notice first" (Joey's India content, item 13). The brief's "Take the 2-minute
// quiz" has no quiz behind it yet, so the button books the free screening call (user, 2026-10-12).
export const signsIndia = {
  headline: "Signs parents often notice first.",
  signs: [
    "Avoiding eye contact",
    "Delayed or unusual speech",
    "Not responding to their name",
    "Repeating actions or behaviours",
    "Strong reactions to sound or touch",
    "Difficulty with social cues",
  ],
  reassurance: "One sign does not mean autism. It means it is worth a conversation.",
  cta: "Book a screening call",
};

// India final CTA (Joey's India content, item 15)
export const closingIndia = {
  headline: "Ready to take the first step?",
  body: "Book the Autism Decoder Panel with 12 months of Initial Membership, and meet your care team this week.",
  primary: "Book the panel",
  secondary: "Request a callback",
};

// ---------- India panel page (Joey's India content, page 2) ----------
// item 16: hero with price
export const panelHeroIndia = {
  eyebrow: "The Autism Decoder Panel",
  headline: "Autism Decoder Panel: 21 tests across 8 body systems",
  subline: "21 tests across 8 categories. One sample, collected at home. Comes with 12 months of Mr Yoda Initial Membership.",
  cardLabel: "Autism Decoder Panel + Initial Membership",
  price: "₹1,00,000",
  points: ["21 tests", "Home collection", "Genetic counsellor walkthrough", "12 months Initial Membership"],
  primary: "Book now",
  secondary: "Request a custom panel",
  microcopy: "Already done some of these tests? Switch them off below and request a custom panel.",
};

/* India brief page 2, section 2 (Joey, 2026-10-12): what you get when you book */
export const panelIncludesIndia = {
  headline: "Everything in one booking.",
  items: [
    "The Autism Decoder Panel: 21 tests across 8 body systems",
    "Free home sample collection, anywhere in India",
    "A genetic counsellor walkthrough of every result",
    "A care plan built around your child's findings",
    "12 months of Mr Yoda Initial Membership",
    "My Health: results, trends and care plan in one place",
    "10% off every test for every family member, for the year",
  ],
};

/* India brief page 2, section 3 (Joey, 2026-10-12): panel reach. Joey bracketed the last four
   figures; they match the figures already on the site. */
export const panelReachIndia = {
  headline: "The whole picture, in one coordinated panel.",
  line: "Genetic, metabolic, immune and nutritional, looked at together instead of one referral at a time.",
  stats: [
    { value: "21", label: "tests" },
    { value: "8", label: "categories" },
    { value: "20,000+", label: "genes analysed" },
    { value: "750,000+", label: "genetic markers" },
    { value: "379", label: "health parameters" },
    { value: "132", label: "metabolites" },
  ],
};

export const whyEarly = {
  headline: "The earlier you know, the more options you have.",
  body: "A child's brain forms most of its neural architecture before age five. That doesn't mean the door closes at five, it means the earliest years tend to offer the fastest response to the right support. Whether your child is 2 or 12, knowing what's actually driving their symptoms changes what you can do next.",
  body2:
    "Symptoms aren't always the cause. Biology often is. Folate-receptor antibodies, gut imbalance, oxidative stress, nutritional deficiencies, these are testable, and many are treatable, not just manageable.",
  steps: [
    {
      title: "Identify, don't guess",
      body: "A focused screening can confirm or rule out specific, well-studied biological contributors, not a vague sense of what might be going on.",
    },
    {
      title: "Treat what's actionable",
      body: "Some findings respond to specific, targeted treatment, not generic supplements or advice you've already tried.",
    },
    {
      title: "Build a real plan",
      body: "Results become a starting point your family can actually act on, with a specialist walking you through what it means.",
    },
  ],
};

export const fratIntro = {
  eyebrow: "A test most families have never heard of",
  headline:
    "One overlooked blood marker, one of the most consistent findings in autism research.",
  body: "FRAT checks for antibodies that can block folate from reaching the brain, a condition called Cerebral Folate Deficiency. It's linked to autism, developmental delays, and neurological symptoms, and unlike a lot of what parents are told to just watch, it's identifiable and often treatable.",
  note: "FRAT is one marker, not a full diagnosis. For the complete picture, the Autism Decoder Panel evaluates 21 markers across 8 categories.",
  cta: "Learn about the FRAT test",
};

export const signs = {
  headline: "You've probably already noticed more than you've said out loud.",
  intro:
    "Not responding to their name. Fewer words than kids their age. A meltdown over something small that wouldn't have bothered them last year. None of these alone mean anything specific. Together, they're often the reason parents finally start looking for answers.",
  rows: [
    {
      sign: "Social cues",
      look: "Doesn't respond to their name, struggles reading facial expressions, difficulty taking turns in play",
    },
    {
      sign: "Eye contact",
      look: "Looks away during interactions, seems unable to hold a steady gaze when spoken to",
    },
    {
      sign: "Repetitive behavior",
      look: "Repetitive movements, lining up toys, strong insistence on routine, echoing phrases",
    },
    {
      sign: "Speech",
      look: "Limited vocabulary for their age, scripted speech, flat delivery, or losing words they'd already gained",
    },
    {
      sign: "Sensory sensitivity",
      look: "Strong reactions to specific textures, food temperatures, loud sounds, or clothing tags",
    },
  ],
  closing:
    "If this sounds familiar, it deserves a real answer, not another let's wait and see.",
};

export const panelIntro = {
  headline:
    "21 tests. 8 systems. One appointment, not months of separate specialist visits.",
  body: "Genetic, metabolic, immunological, nutritional, and more, evaluated together instead of chased down one referral at a time. Built to identify what's actually driving your child's symptoms, not just describe them.",
  cta: "Explore the full panel",
};

export const closing = {
  headline: "You don't need to have this figured out today.",
  body: "One conversation is enough to start. Book a screening call, or go straight to the full panel if you're ready.",
  primary: "Book a screening call",
  secondary: "Book the Autism Decoder Panel",
};

// ---------- The Autism Decoder Panel Page ----------
export const panelHero = {
  headline: "One panel. Every system that could be driving your child's symptoms.",
  subline:
    "21 tests across 8 categories. 20,000+ genes analyzed. 750,000+ genetic markers evaluated. 379 health parameters. 132 metabolites. One sample.",
  price: "$3,099",
  cta: "Book Now, or build a custom panel below",
  stats: [
    { value: "21", label: "tests" },
    { value: "8", label: "categories" },
    { value: "20,000+", label: "genes analyzed" },
    { value: "750,000+", label: "genetic markers" },
    { value: "379", label: "health parameters" },
    { value: "132", label: "metabolites" },
  ],
};

export type PanelCategory = {
  name: string;
  description: string;
  count: number;
  tests: { name: string; detail: string }[];
};

export const panelCategories: PanelCategory[] = [
  {
    name: "Genetic Causes",
    description:
      "Inherited genetic and chromosomal differences linked to developmental conditions",
    count: 4,
    tests: [
      {
        name: "Chromosomal Microarray (CMA 750K)",
        detail:
          "Detects chromosomal gains, losses, and structural variations at high resolution across 750,000 markers. A standard first-tier genetic test for developmental delay.",
      },
      {
        name: "Whole Exome Sequencing",
        detail:
          "Sequences the protein-coding regions of the genome, roughly 20,000 genes, to identify genetic variants linked to developmental conditions.",
      },
      {
        name: "Fragile X (FMR1)",
        detail:
          "Screens for the genetic mutation responsible for Fragile X syndrome, the most common inherited cause of intellectual disability and a known autism-associated condition.",
      },
      {
        name: "MTHFR Polymorphisms",
        detail:
          "Checks for variations in the MTHFR gene, which affects how the body processes folate.",
      },
    ],
  },
  {
    name: "Folate Transport and Brain Development",
    description:
      "Whether your child's body can get folate to the brain, a well-studied factor in developmental symptoms",
    count: 1,
    tests: [
      {
        name: "FRAT IgG",
        detail:
          "Detects antibodies that can block folate from reaching the brain, a condition called Cerebral Folate Deficiency, one of the most consistent biomarkers identified in autism research.",
      },
    ],
  },
  {
    name: "Metabolic Defects",
    description:
      "Whether energy and metabolic processes are working the way they should",
    count: 4,
    tests: [
      {
        name: "Homocysteine",
        detail:
          "An amino acid marker linked to methylation and folate pathway function, relevant to neurological development.",
      },
      {
        name: "NBS-49 Disorder Panel",
        detail:
          "A newborn screening panel covering 49 metabolic and genetic disorders, run here to rule out 49 treatable metabolic conditions.",
      },
      {
        name: "Guanidinoacetate and Creatine",
        detail:
          "Assesses creatine synthesis pathways, relevant to energy metabolism in the brain and muscle.",
      },
      {
        name: "Urine Organic Acids (GC/MS)",
        detail:
          "Analyzes metabolic by-products in urine to assess energy production, detoxification, neurotransmitter balance, and gut microbiome activity.",
      },
    ],
  },
  {
    name: "Immune Function and Inflammation",
    description: "Immune system balance and inflammation levels",
    count: 5,
    tests: [
      {
        name: "Interleukin-6 (IL-6)",
        detail:
          "A key inflammatory marker, elevated levels are associated with immune activation.",
      },
      {
        name: "TNF-alpha",
        detail:
          "An inflammatory marker linked to immune system activity and chronic inflammation.",
      },
      {
        name: "NK Cell Enumeration",
        detail:
          "Measures natural killer cell counts, part of the body's innate immune defense.",
      },
      {
        name: "IgE / ALEX Allergy Panel",
        detail:
          "A broad allergy screening panel covering food and environmental triggers.",
      },
      {
        name: "Neuron-Specific Enolase (NSE)",
        detail: "A sensitive marker of neuronal stress or injury.",
      },
    ],
  },
  {
    name: "Nutritional Health",
    description: "Key vitamin and nutrient levels tied to brain development",
    count: 3,
    tests: [
      {
        name: "RBC Folate",
        detail:
          "Measures folate stored in red blood cells, a longer-term marker than serum folate.",
      },
      {
        name: "Active Vitamin B12",
        detail:
          "Measures the biologically active form of B12, directly relevant to neurological function.",
      },
      {
        name: "25-Hydroxy Vitamin D",
        detail:
          "The standard marker for vitamin D status, tied to immune function and neurodevelopment.",
      },
    ],
  },
  {
    name: "Gut Health and Microbiome",
    description:
      "Gut bacterial balance, linked to brain and immune health",
    count: 2,
    tests: [
      {
        name: "Gut Microbiome Analysis",
        detail:
          "Evaluates the bacterial balance in the gut, linked to brain and immune health.",
      },
      {
        name: "Neurotransmitter Panel",
        detail:
          "Assesses neurotransmitter levels relevant to mood, behavior, and neurological function. Currently being standardized, may take under 3 weeks to results.",
      },
    ],
  },
  {
    name: "Toxin and Stress Load",
    description: "Exposure to heavy metals and environmental toxins",
    count: 1,
    tests: [
      {
        name: "Heavy Metal Screening",
        detail: "Screens for exposure to common environmental heavy metals.",
      },
    ],
  },
  {
    name: "Oxidative Stress",
    description: "Cellular stress that can affect brain and body function",
    count: 1,
    tests: [
      {
        name: "Total Antioxidant Capacity (TAC)",
        detail:
          "Measures the body's overall capacity to counteract oxidative stress. Currently being standardized, may take under 3 weeks to results.",
      },
    ],
  },
];

// ---------- FRAT Test Page ----------
/* India brief page 2, section 4 (Joey's live doc, pulled 14 Oct): every test in his own words.
   Same names and order as panelCategories, which the configurator and the #cat-N anchors use. */
export const panelTestsIndia = {
  headline: "Eight systems, examined together.",
  body: "Each category looks at a different system that can drive symptoms. Here is every test and what it looks for.",
};

export const panelCategoriesIndia: PanelCategory[] = [
  {
    name: "Genetic Causes",
    description: "Inherited genetic and chromosomal differences linked to developmental conditions",
    count: 4,
    tests: [
      { name: "Chromosomal Microarray (CMA 750K)", detail: "Detects missing, extra or rearranged pieces of chromosomes at high resolution. A standard first-line genetic test for developmental delay." },
      { name: "Whole Exome Sequencing", detail: "Reads the protein-coding regions of about 20,000 genes to find variants linked to developmental conditions." },
      { name: "Fragile X (FMR1)", detail: "Screens for the gene change behind Fragile X syndrome, the most common inherited cause of intellectual disability and a known autism-linked condition." },
      { name: "MTHFR Polymorphisms", detail: "Checks for variations in the MTHFR gene, which affects how the body processes folate." },
    ],
  },
  {
    name: "Folate Transport and Brain Development",
    description: "Whether your child's body can get folate to the brain",
    count: 1,
    tests: [
      { name: "FRAT IgG", detail: "Detects antibodies that can block folate from reaching the brain, called Cerebral Folate Deficiency. One of the most consistent findings in autism research. Needs a doctor's authorisation, arranged after booking." },
    ],
  },
  {
    name: "Metabolic Defects",
    description: "Whether energy and metabolic processes work as they should",
    count: 4,
    tests: [
      { name: "Homocysteine", detail: "A marker of methylation and folate pathway function, relevant to neurological development." },
      { name: "NBS-49 Disorder Panel", detail: "Screens for 49 metabolic and genetic disorders, many of them treatable once found." },
      { name: "Guanidinoacetate and Creatine", detail: "Checks how the body makes creatine, which the brain and muscles need for energy." },
      { name: "Urine Organic Acids (GC/MS)", detail: "Reads metabolic by-products in urine to assess energy production, detoxification and gut activity." },
    ],
  },
  {
    name: "Immune Function and Inflammation",
    description: "Immune system balance and inflammation levels",
    count: 5,
    tests: [
      { name: "Interleukin-6 (IL-6)", detail: "A key inflammation marker. High levels point to an active immune response." },
      { name: "TNF-alpha", detail: "An inflammation marker linked to immune activity and chronic inflammation." },
      { name: "NK Cell Enumeration", detail: "Counts natural killer cells, part of the body's first line of immune defence." },
      { name: "IgE / ALEX Allergy Panel", detail: "A broad screen for food and environmental allergy triggers." },
      { name: "Neuron-Specific Enolase (NSE)", detail: "A sensitive marker of stress on nerve cells." },
    ],
  },
  {
    name: "Nutritional Health",
    description: "Vitamin and nutrient levels tied to brain development",
    count: 3,
    tests: [
      { name: "RBC Folate", detail: "Folate stored in red blood cells. A longer-term picture than a standard folate test." },
      { name: "Active Vitamin B12", detail: "The form of B12 the body can actually use, directly relevant to nerve function." },
      { name: "25-Hydroxy Vitamin D", detail: "The standard vitamin D test, tied to immune function and brain development." },
    ],
  },
  {
    name: "Gut Health and Microbiome",
    description: "Gut bacteria balance, linked to brain and immune health",
    count: 2,
    tests: [
      { name: "Gut Microbiome Analysis", detail: "Maps the balance of bacteria in the gut." },
      { name: "Neurotransmitter Panel", detail: "Assesses neurotransmitter levels linked to mood, behaviour and attention." },
    ],
  },
  {
    name: "Toxin and Stress Load",
    description: "Exposure to heavy metals and environmental toxins",
    count: 1,
    tests: [
      { name: "Heavy Metal Screening", detail: "Screens for exposure to common heavy metals such as lead and mercury." },
    ],
  },
  {
    name: "Oxidative Stress",
    description: "Cellular stress that can affect brain and body function",
    count: 1,
    tests: [
      { name: "Total Antioxidant Capacity (TAC)", detail: "Measures how well the body counters cellular stress." },
    ],
  },
];

/* India brief page 2, section 5 (Joey, 2026-10-12): build your panel, the custom panel request.
   Word for word; the request form's mobile number is OTP verified on screen until the dev team
   wires the SMS (user, 2026-10-19). */
export const panelBuildIndia = {
  headline: "Already done some of these tests? Build a custom panel.",
  body: "Every test starts selected. Switch off anything your child has done in the last 6 or 12 months and upload that report, so your doctor sees the full picture. Send us your selection and our team will call you with the price.",
  upload: "Upload your previous report (PDF or photo). Your doctor will review it with your new results.",
  fratNote: "FRAT needs a doctor's authorisation. We will arrange a quick clinical intake after you book. It will not delay your booking.",
  softNote: "Most families get the clearest picture with at least 4 categories. You can still continue.",
  full: { label: "Autism Decoder Panel", price: "₹1,00,000", note: "Includes 12 months Initial Membership", cta: "Book now" },
  custom: { label: "Your custom panel", price: "Price confirmed by our team", note: "Custom panels do not include membership", cta: "Request this panel" },
  underCard: "Prefer the full panel? It comes with 12 months of Initial Membership.",
  form: {
    parent: "Parent name",
    mobile: "Mobile number",
    city: "City",
    tests: "Your selected tests",
    reports: "Uploaded reports",
    time: "Best time to call",
    times: ["Morning", "Afternoon", "Evening"],
    cta: "Send request",
  },
  thanks: "Thank you. Our team will call you with the price for your custom panel and help you book.",
};

export const fratPage = {
  headline: "The test that hides in plain sight.",
  subhead:
    "One blood draw. One of the most consistent biomarkers identified in autism research.",
  whatItIs:
    "FRAT, the Folate Receptor Autoantibody Test, IgG variant, is a simple blood test that detects autoantibodies that block folate from reaching the brain. When folate can't cross into the brain, neurological development is impacted, a condition called Cerebral Folate Deficiency. It's linked to autism, developmental delays, and neurological symptoms. It's identifiable and often treatable.",
  whyFirst:
    "FRAT is one important marker, not a full diagnosis. It's often the fastest, lowest-commitment first step, a single test that can point toward a treatable biological cause before committing to the complete Autism Decoder Panel.",
  whereItFits:
    "FRAT can be booked entirely on its own, as a first step for a family that wants a fast, focused answer. It can also be booked as part of the full Autism Decoder Panel, where it sits within Folate Transport and Brain Development.",
  price: "$179",
  cta: "Book the FRAT Test",
};

// ---------- Signs and Screening Page ----------
export const signsPage = {
  headline: "The things you've been quietly keeping track of.",
  intro:
    "Every child develops differently. These signs don't confirm autism. They're often the reason parents start looking for answers.",
  ages: [
    {
      age: "Under 18 months",
      notice:
        "Limited or no babbling, not responding to their name by 12 months, little to no pointing or reaching to share interest",
    },
    {
      age: "18 months to 3 years",
      notice:
        "Delayed or regressing speech, limited eye contact, repetitive movements, strong preference for routine",
    },
    {
      age: "3 years and older",
      notice:
        "Difficulty with back and forth conversation, trouble reading facial expressions, intense narrow interests, sensory sensitivity",
    },
  ],
  bridge:
    "Recognising any of these? A screening call or the FRAT test are both low-commitment ways to find out what's actually going on.",
};

// ---------- Homepage FAQ ----------
export const faqSummary = [
  {
    q: "What is Yodaara?",
    a: "Yodaara is a multidisciplinary program combining assessment, testing, nutrition guidance, and coordinated care for children with developmental delays, in one place.",
  },
  {
    q: "What is the screening call?",
    a: "A structured, doctor-led conversation that screens for early autism traits. Thirty minutes, no lab work, no commitment.",
  },
  {
    q: "Do I need all the tests?",
    a: "Not necessarily. Some families start with FRAT alone. Some go straight to the full Autism Decoder Panel. A specialist can help you decide.",
  },
  {
    q: "Do supplements replace therapy?",
    a: "No. Supplements address specific biological findings. Therapy addresses behavior, communication, and skill-building. Most care plans include both.",
  },
  {
    q: "Do you offer therapy?",
    a: "Yes, personalized therapy plans are part of the care plan built around your child's results.",
  },
  {
    q: "Do I need a referral from my pediatrician?",
    a: "No. You can book a screening call or a test directly.",
  },
  {
    q: "Does insurance cover this?",
    a: "Coverage varies by plan. We provide documentation for any testing that may qualify for HSA or FSA reimbursement.",
  },
];

// ---------- Full-page FAQ ----------
export const faq = [
  {
    q: "What is Yodaara?",
    a: "Yodaara is a multidisciplinary program combining assessment, testing, nutrition guidance, and coordinated care for children with developmental delays, in one place.",
  },
  {
    q: "What is the screening call?",
    a: "A structured, doctor-led conversation that screens for early autism traits. Thirty minutes, no lab work, no commitment. Often the first step for a family that isn't sure yet.",
  },
  {
    q: "Do I need all the tests?",
    a: "Not necessarily. Some families start with FRAT alone. Some go straight to the full Autism Decoder Panel. A specialist can help you decide what makes sense based on what you're seeing.",
  },
  {
    q: "Do supplements replace therapy?",
    a: "No. Supplements address specific biological findings, like a folate pathway issue. Therapy addresses behavior, communication, and skill-building. Most care plans include both, working together.",
  },
  {
    q: "Do you offer therapy?",
    a: "Yes, personalized therapy plans are part of the care plan built around your child's results, including behavioral and speech support.",
  },
  {
    q: "Do I need a referral from my pediatrician?",
    a: "No. You can book a screening call or a test directly. Many families come to us after a pediatrician said to wait, and want a more direct answer sooner.",
  },
  {
    q: "Does insurance cover this?",
    a: "Coverage varies by plan. We provide documentation for any testing that may qualify for HSA or FSA reimbursement, and our team can help you understand what your specific plan may cover.",
  },
];

// ---------- Credentials ----------
export const credentials = [
  {
    title: "CLIA Accredited",
    body: "Certified by the Centers for Medicare and Medicaid Services. The same standard your hospital lab meets.",
  },
  {
    title: "HIPAA Compliant",
    body: "Your child's results are encrypted and visible only to you and the reviewing physician.",
  },
  {
    title: "Physician-Reviewed",
    body: "A licensed physician reviews every finding before it reaches you.",
  },
];

// ---------- Our Team ----------
export const team = {
  headline: "Specialists who care beyond diagnosis.",
  body: "We combine medical expertise, behavioral science, and family-centered care to help your child make real progress.",
  members: [
    {
      name: "Sudhakar Kancharla",
      role: "Founder and CEO",
      img: "/yodaara/images/team-sudhakar-hq.png",
      body: "Built Yodaara after navigating a fragmented, slow system firsthand while looking for answers about a child's own development.",
    },
    {
      name: "Dr Radha Rama Devi",
      role: "Consultant Paediatrician and Geneticist",
      img: "/yodaara/images/team-radha-hq.png",
      body: "Leads the clinical pathway from first screening through the Autism Decoder report.",
    },
    {
      name: "Dr Naushad SM",
      role: "Global Vice President, Scientific Innovations",
      img: "/yodaara/images/team-naushad-hq.png",
      body: "Shapes the science behind the program's advanced testing pathway.",
    },
  ],
};

// ---------- Booking / Entry points ----------
export const entryPoints = [
  {
    title: "Screening Call",
    what: "30 minute doctor-led conversation",
    commitment: "Lowest, no lab work",
  },
  {
    title: "FRAT Test",
    what: "Single blood test, standalone",
    commitment: "Low, one test, fast answer",
  },
  {
    title: "Autism Decoder Panel",
    what: "21 tests across 8 categories",
    commitment: "Full commitment, complete picture",
  },
];

export const cartLines = [
  {
    title: "Autism Decoder Panel",
    detail: "8 categories, 21 tests",
    price: "$3,099",
  },
  {
    title: "Autism Decoder Panel, Custom",
    detail: "[X] categories, [X] tests",
    price: "From $840",
  },
  {
    title: "FRAT Test",
    detail: "Standalone",
    price: "$179",
  },
  {
    title: "Screening Call",
    detail: "[time slot]",
    price: "$99",
  },
];

export const checkout = {
  collection:
    "Home collection or in-clinic. If home collection: address and time slot, same booking calendar used elsewhere on the platform.",
  authorization:
    "For any test requiring authorization, prompt for a prescription upload or route to a quick physician consult before payment completes.",
  payment:
    "Choose a secure payment method. You will review the total before anything is charged.",
};

export const guardrails = {
  clinical:
    "Tests requiring physician authorization, including FRAT, prompt a quick clinical intake or route to a Screening Call first if selected without one. This routes to the right next step, it never blocks the booking outright.",
  minimum:
    "Most families get the clearest picture with at least 4 categories included. Deselect below that and you'll see a gentle note, never a hard block, so you always stay in control of what you book.",
};

// ---------- Reports and Results ----------
export const reports = {
  access:
    "Same account and reports system used across the platform. A family creates one account at booking, results appear there when ready, regardless of which Yodaara product was booked.",
  notification:
    "Push notification and email when a report is ready. Full panel results take about 7 weeks.",
  includes: [
    "Every result, organized by the same 8 categories used throughout the site, so the report structure matches what the family saw when booking",
    "Each finding explained in plain language, not just a lab value and a reference range",
    "A physician's note on each significant finding",
    "A recommended next step for each finding, whether that's a supplement, a referral, or simply that the marker is within range",
  ],
  after: [
    {
      title: "Specialist Walkthrough",
      body: "A scheduled call with a specialist to walk through every finding and build the care plan together, not just a report left for the family to interpret alone.",
    },
    {
      title: "Care Plan Document",
      body: "A written care plan generated from the specialist call, stored in the same account alongside the raw report.",
    },
    {
      title: "Ongoing Tracking",
      body: "Follow-up reviews are logged against the same account over time, so progress is visible across visits.",
    },
  ],
};

// ---------- Stories from Families ----------
export const stories = {
  headline: "When the right answer changes everything.",
  interim:
    "After booking, sample collection happens at home or in-clinic. Results appear in your account when ready, followed by a scheduled specialist walkthrough and a written care plan stored alongside the report.",
};
