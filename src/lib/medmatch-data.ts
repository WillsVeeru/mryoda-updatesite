/* Shared MedMatch pharmacogenomic (PGx) test catalog: powers the /medmatch test
   menu and the generated /medmatch-tests/[slug] detail pages.
   INR points are the real menu; USD is a rounded equivalent so the USA view is not
   shown in rupees, matching the region-aware pricing across the site. Pure data. */

export interface PgxDetail {
  intro: string; // hero sub-paragraph on the detail page
  covers: readonly string[]; // what the panel looks at
  forYou: readonly string[]; // who it is for / when to consider
  note: string; // sample, turnaround, what is included
}
export interface PgxTest {
  slug: string;
  href: string; // /medmatch-tests/<slug>
  name: string;
  plain: string; // short menu descriptor
  genes: string; // the key gene(s) read
  turnaround: string;
  listIN: string;
  memberIN: string;
  listUS: string;
  memberUS: string;
  featured?: boolean;
  detail: PgxDetail;
}

export const medmatchPrice = (t: PgxTest, country: string) =>
  country === "India"
    ? { list: t.listIN, member: t.memberIN }
    : { list: t.listUS, member: t.memberUS };

const S = "One cheek swab at home · report in about two weeks · reviewed by a physician.";

export const PGX_TESTS: readonly PgxTest[] = [
  {
    slug: "comprehensive-pgx",
    href: "/medmatch-tests/comprehensive-pgx",
    name: "Comprehensive PGx",
    plain: "Every panel in one, across heart, mind, pain and blood thinners",
    genes: "50+ variants",
    turnaround: "~3 weeks",
    listIN: "₹25,000", memberIN: "₹24,000", listUS: "$299", memberUS: "$289",
    featured: true,
    detail: {
      intro:
        "Every MedMatch panel in a single kit. Comprehensive PGx reads how your genes handle medicines across your heart, mind, pain relief, blood thinners and more, so one swab guides the widest range of prescriptions.",
      covers: [
        "Heart, blood-pressure and cholesterol medicines",
        "Mental-health medicines, from antidepressants to antipsychotics",
        "Pain relief, including opioids",
        "Blood thinners and everyday prescriptions",
      ],
      forYou: [
        "You take, or expect to take, several medicines",
        "You want the widest guidance from one swab",
        "You would rather test once than panel by panel",
      ],
      note: "One cheek swab at home · report in about three weeks · reviewed by a physician.",
    },
  },
  {
    slug: "diabetes-pgx",
    href: "/medmatch-tests/diabetes-pgx",
    name: "Diabetes PGx",
    plain: "How you respond to common diabetes medicines",
    genes: "CYP2C9 · SLC22A1",
    turnaround: "~2 weeks",
    listIN: "₹14,999", memberIN: "₹13,999", listUS: "$179", memberUS: "$169",
    detail: {
      intro:
        "How your genes shape your response to common diabetes medicines, so your care team can choose and dose them with your biology in mind.",
      covers: ["Sulfonylurea sensitivity", "Metformin transport and tolerance", "Dose guidance for oral diabetes medicines"],
      forYou: ["You are starting or adjusting diabetes medicines", "Blood sugar has been hard to control", "You want fewer side effects from a new prescription"],
      note: S,
    },
  },
  {
    slug: "cardiovascular-pgx",
    href: "/medmatch-tests/cardiovascular-pgx",
    name: "Cardiovascular PGx",
    plain: "Heart and blood-pressure medicines, dosed from your genes",
    genes: "CYP2C19 · SLCO1B1 · CYP2C9",
    turnaround: "~2 weeks",
    listIN: "₹14,999", memberIN: "₹13,999", listUS: "$179", memberUS: "$169",
    detail: {
      intro:
        "Heart and blood-pressure medicines read from your genes, from antiplatelets to statins, so dosing can start closer to right.",
      covers: ["Clopidogrel activation via CYP2C19", "Statin muscle-side-effect risk via SLCO1B1", "Warfarin sensitivity via CYP2C9 and VKORC1"],
      forYou: ["You are on, or starting, heart medicines", "You have had a stent or a cardiac event", "Your cholesterol or clotting needs treatment"],
      note: S,
    },
  },
  {
    slug: "psychiatric-pgx",
    href: "/medmatch-tests/psychiatric-pgx",
    name: "Psychiatric / antipsychotic PGx",
    plain: "Antidepressants and antipsychotics, to shorten trial and error",
    genes: "CYP2D6 · CYP2C19",
    turnaround: "~2 weeks",
    listIN: "₹14,999", memberIN: "₹13,999", listUS: "$179", memberUS: "$169",
    detail: {
      intro:
        "How you process antidepressants and antipsychotics, to shorten the trial and error of finding a medicine and dose that fits.",
      covers: ["Antidepressant metabolism via CYP2D6 and CYP2C19", "Antipsychotic dose sensitivity", "Medicines more likely to cause side effects"],
      forYou: ["You are starting a mental-health medicine", "Past medicines did little, or too much", "You want to shorten the trial-and-error period"],
      note: S,
    },
  },
  {
    slug: "pain-management-pgx",
    href: "/medmatch-tests/pain-management-pgx",
    name: "Pain Management PGx",
    plain: "How your body responds to common pain medications",
    genes: "CYP2D6 · OPRM1",
    turnaround: "~2 weeks",
    listIN: "₹14,999", memberIN: "₹13,999", listUS: "$179", memberUS: "$169",
    detail: {
      intro:
        "How your body responds to common pain medications, from everyday NSAIDs to opioids like codeine and tramadol, so relief doesn't have to come from trial and error.",
      covers: ["Opioid activation via CYP2D6 (codeine, tramadol)", "NSAID metabolism and dose guidance", "Medicines more likely to under- or over-work for you"],
      forYou: ["You are managing ongoing or post-surgical pain", "Common painkillers do little, or hit too hard", "You want safer guidance before an opioid prescription"],
      note: S,
    },
  },
  {
    slug: "fluorouracil-capecitabine-pgx",
    href: "/medmatch-tests/fluorouracil-capecitabine-pgx",
    name: "5-Fluorouracil / Capecitabine",
    plain: "DPYD screening before these chemotherapy medicines",
    genes: "DPYD",
    turnaround: "~2 weeks",
    listIN: "₹14,999", memberIN: "₹13,999", listUS: "$179", memberUS: "$169",
    detail: {
      intro:
        "A DPYD screen before these chemotherapy medicines. Certain variants clear the drug slowly and raise the risk of severe toxicity, so this test guides safer dosing with your oncologist.",
      covers: ["DPYD variant status", "Risk of severe fluoropyrimidine toxicity", "Dose-adjustment guidance for your oncology team"],
      forYou: ["You may be prescribed 5-FU or capecitabine", "Your oncology team recommends DPYD testing", "You want to lower the risk of a severe reaction"],
      note: S,
    },
  },
  {
    slug: "statins-slco1b1",
    href: "/medmatch-tests/statins-slco1b1",
    name: "Statins (SLCO1B1)",
    plain: "Your risk of muscle side effects from statins",
    genes: "SLCO1B1",
    turnaround: "~2 weeks",
    listIN: "₹14,999", memberIN: "₹13,999", listUS: "$179", memberUS: "$169",
    detail: {
      intro:
        "Your SLCO1B1 status, which shapes how much statin reaches your muscles and your risk of statin-related muscle pain.",
      covers: ["SLCO1B1 transporter variants", "Risk of statin muscle side effects", "Guidance on statin choice and dose"],
      forYou: ["You are starting a statin", "A past statin caused muscle aches", "You want to avoid statin side effects"],
      note: S,
    },
  },
  {
    slug: "rivaroxaban-pgx",
    href: "/medmatch-tests/rivaroxaban-pgx",
    name: "Rivaroxaban PGx",
    plain: "Dosing guidance for this blood thinner",
    genes: "ABCB1 · CYP3A4",
    turnaround: "~2 weeks",
    listIN: "₹14,999", memberIN: "₹13,999", listUS: "$179", memberUS: "$169",
    detail: {
      intro:
        "How your genes affect rivaroxaban levels, a common blood thinner, to support safer dosing decisions with your physician.",
      covers: ["Rivaroxaban transport and clearance", "Variants linked to higher drug levels", "Dose and monitoring guidance"],
      forYou: ["You are on, or starting, rivaroxaban", "You want dosing tuned to your biology", "You have had bleeding or clotting concerns"],
      note: S,
    },
  },
  {
    slug: "tacrolimus-pgx",
    href: "/medmatch-tests/tacrolimus-pgx",
    name: "Tacrolimus PGx",
    plain: "CYP3A5 dosing for this transplant medicine",
    genes: "CYP3A5",
    turnaround: "~2 weeks",
    listIN: "₹14,999", memberIN: "₹13,999", listUS: "$179", memberUS: "$169",
    detail: {
      intro:
        "Your CYP3A5 status, which strongly shapes the tacrolimus dose you need after a transplant, so drug levels reach target sooner.",
      covers: ["CYP3A5 expresser status", "Starting-dose guidance for tacrolimus", "Faster time to therapeutic levels"],
      forYou: ["You are a transplant recipient", "You are starting tacrolimus", "Your team wants genotype-guided dosing"],
      note: S,
    },
  },
  {
    slug: "aspirin-genotype",
    href: "/medmatch-tests/aspirin-genotype",
    name: "Aspirin genotype",
    plain: "How your body responds to aspirin",
    genes: "PEAR1",
    turnaround: "~2 weeks",
    listIN: "₹14,999", memberIN: "₹13,999", listUS: "$179", memberUS: "$169",
    detail: {
      intro:
        "How your body responds to aspirin, so its use for heart protection can be informed by your genetics rather than guesswork.",
      covers: ["Aspirin response markers", "Likelihood of a reduced antiplatelet effect", "Guidance for your physician"],
      forYou: ["You take aspirin for heart protection", "You want to know whether it is working for you", "You are reviewing antiplatelet options"],
      note: S,
    },
  },
  {
    slug: "mercaptopurine-pgx",
    href: "/medmatch-tests/mercaptopurine-pgx",
    name: "6-Mercaptopurine",
    plain: "TPMT and NUDT15 before thiopurine medicines",
    genes: "TPMT · NUDT15",
    turnaround: "~2 weeks",
    listIN: "₹14,999", memberIN: "₹13,999", listUS: "$179", memberUS: "$169",
    detail: {
      intro:
        "TPMT and NUDT15 status before thiopurine medicines. Certain variants raise the risk of dangerous drops in blood counts, so this guides safer starting doses.",
      covers: ["TPMT and NUDT15 variant status", "Risk of severe myelosuppression", "Dose-reduction guidance"],
      forYou: ["You may start a thiopurine medicine", "You have IBD or an autoimmune condition needing one", "Your team recommends TPMT or NUDT15 testing"],
      note: S,
    },
  },
  {
    slug: "antiepileptic-pgx",
    href: "/medmatch-tests/antiepileptic-pgx",
    name: "Antiepileptic PGx",
    plain: "Seizure medicines, including HLA-B allergy risk",
    genes: "HLA-B · CYP2C9",
    turnaround: "~2 weeks",
    listIN: "₹14,999", memberIN: "₹13,999", listUS: "$179", memberUS: "$169",
    detail: {
      intro:
        "Seizure-medicine guidance, including the HLA-B allergy risk for carbamazepine and CYP2C9 dosing for phenytoin.",
      covers: ["HLA-B serious-rash risk for carbamazepine", "CYP2C9 phenytoin dosing", "Safer medicine and dose choices"],
      forYou: ["You are starting an antiepileptic medicine", "You have a history of a drug rash", "Your neurologist recommends screening"],
      note: S,
    },
  },
  {
    slug: "antiplatelet-pgx",
    href: "/medmatch-tests/antiplatelet-pgx",
    name: "Clopidogrel / Prasugrel / Ticagrelor",
    plain: "CYP2C19 guidance for antiplatelet therapy",
    genes: "CYP2C19",
    turnaround: "~2 weeks",
    listIN: "₹14,999", memberIN: "₹13,999", listUS: "$179", memberUS: "$169",
    detail: {
      intro:
        "CYP2C19 status guides antiplatelet therapy. Some variants activate clopidogrel poorly, so this test helps your cardiologist pick the agent most likely to work for you.",
      covers: ["CYP2C19 metaboliser status", "Clopidogrel activation likelihood", "When prasugrel or ticagrelor may fit better"],
      forYou: ["You have had a stent or a heart event", "You are starting an antiplatelet", "Your cardiologist wants your CYP2C19 status"],
      note: S,
    },
  },
  {
    slug: "warfarin-acitrom-pgx",
    href: "/medmatch-tests/warfarin-acitrom-pgx",
    name: "Warfarin / Acitrom PGx",
    plain: "The right starting dose for these blood thinners",
    genes: "VKORC1 · CYP2C9",
    turnaround: "~2 weeks",
    listIN: "₹14,999", memberIN: "₹13,999", listUS: "$179", memberUS: "$169",
    detail: {
      intro:
        "The right starting dose for warfarin and acenocoumarol (Acitrom), read from VKORC1 and CYP2C9, so you reach a stable INR sooner and more safely.",
      covers: ["VKORC1 and CYP2C9 variants", "Genotype-guided starting dose", "Fewer early dose adjustments"],
      forYou: ["You are starting warfarin or Acitrom", "Your INR has been hard to stabilise", "Your team wants genotype-guided dosing"],
      note: S,
    },
  },
];

export const PGX_CATALOG_SLUGS = [
  "comprehensive-pgx",
  "cardiovascular-pgx",
  "psychiatric-pgx",
  "pain-management-pgx",
  "diabetes-pgx",
  "fluorouracil-capecitabine-pgx",
  "statins-slco1b1",
  "rivaroxaban-pgx",
  "tacrolimus-pgx",
  "aspirin-genotype",
  "mercaptopurine-pgx",
  "antiepileptic-pgx",
  "antiplatelet-pgx",
  "warfarin-acitrom-pgx",
] as const;

export const PGX_CATALOG_TESTS: readonly PgxTest[] = PGX_CATALOG_SLUGS.map(
  (slug) => PGX_TESTS.find((test) => test.slug === slug)!,
);

export const pgxBySlug = (slug: string) => PGX_CATALOG_TESTS.find((t) => t.slug === slug);
