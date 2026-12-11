/** What each "What we test" package includes, for the details drawer: the blood tests, the genes
 *  analyzed and the conditions the package helps investigate. The client's brief (2026-09-16) gives
 *  only the counts; these lists were drafted by Claude the same day from the standard composition of
 *  each panel type so that every list matches the brief's count exactly (the check at the foot of
 *  this file warns in development if one drifts). They are placeholders for the client's own lab menu: replace any list here
 *  and the drawer follows. Keyed by the package slug in usa-test-packages.ts. */
import { USA_TEST_PACKAGES } from "./usa-test-packages";

export type PackageIncludes = {
  bloodTestNames: readonly string[];
  geneNames: readonly string[];
  conditions: readonly string[];
};

const CBC = ["White blood cell count", "Red blood cell count", "Hemoglobin", "Hematocrit", "Mean corpuscular volume (MCV)", "Mean corpuscular hemoglobin (MCH)", "MCH concentration (MCHC)", "Red cell distribution width (RDW)", "Platelet count", "Mean platelet volume (MPV)", "Neutrophils", "Lymphocytes", "Monocytes", "Eosinophils", "Basophils"] as const;

export const USA_TEST_PACKAGE_INCLUDES: Record<string, PackageIncludes> = {
  "basic-health-screen": {
    bloodTestNames: [
      ...CBC,
      "Glucose (fasting)", "Calcium", "Sodium", "Potassium", "Chloride", "Carbon dioxide (bicarbonate)", "Blood urea nitrogen (BUN)", "Creatinine", "eGFR", "Total protein", "Albumin", "Alkaline phosphatase (ALP)", "ALT (SGPT)", "AST (SGOT)", "Total bilirubin", "GGT",
      "Total cholesterol", "LDL cholesterol", "HDL cholesterol", "Triglycerides", "Non-HDL cholesterol", "Total cholesterol / HDL ratio",
      "HbA1c", "TSH", "Uric acid", "Serum iron", "Ferritin", "hs-CRP",
    ],
    geneNames: [],
    conditions: ["General checkup", "Anemia", "Prediabetes and diabetes", "High cholesterol", "Liver health", "Kidney health", "Thyroid disorders", "Inflammation and infection"],
  },
  "heart-and-cholesterol": {
    bloodTestNames: ["Total cholesterol", "LDL cholesterol", "HDL cholesterol", "Triglycerides", "Non-HDL cholesterol", "VLDL cholesterol", "Total cholesterol / HDL ratio", "Triglyceride / HDL ratio", "Apolipoprotein B (ApoB)", "Apolipoprotein A1 (ApoA1)", "ApoB / ApoA1 ratio", "Lipoprotein(a)", "LDL particle number", "LDL particle size", "Small dense LDL", "HDL particle number", "Remnant cholesterol", "hs-CRP", "Lp-PLA2", "Homocysteine", "Fibrinogen", "Myeloperoxidase (MPO)", "Oxidized LDL", "NT-proBNP", "Omega-3 index", "Glucose (fasting)", "HbA1c", "Insulin (fasting)", "Uric acid", "Vitamin D (25-OH)", "Creatinine with eGFR"],
    geneNames: ["LDLR", "APOB", "PCSK9", "APOE", "LPA", "LDLRAP1"],
    conditions: ["Familial hypercholesterolemia", "High cholesterol", "Coronary artery disease risk", "Elevated lipoprotein(a)", "Metabolic syndrome"],
  },
  "blood-sugar-and-diabetes": {
    bloodTestNames: ["Glucose (fasting)", "HbA1c", "Insulin (fasting)", "C-peptide", "HOMA-IR (insulin resistance index)", "Fructosamine", "Triglycerides", "HDL cholesterol", "GAD-65 antibodies", "Islet cell antibodies (ICA)", "Zinc transporter 8 antibodies (ZnT8)", "Urine albumin / creatinine ratio", "eGFR"],
    geneNames: ["HNF1A", "HNF4A", "HNF1B", "GCK", "PDX1", "KCNJ11", "ABCC8", "INS", "TCF7L2", "PPARG"],
    conditions: ["Type 2 diabetes risk", "Prediabetes", "Insulin resistance", "Monogenic diabetes (MODY)", "Type 1 diabetes autoimmunity", "Early diabetic kidney damage"],
  },
  "iron-overload": {
    bloodTestNames: ["Serum iron", "Ferritin", "Transferrin saturation", "Total iron-binding capacity (TIBC)", "Transferrin"],
    geneNames: ["HFE", "HAMP", "HJV", "TFR2", "SLC40A1", "BMP6"],
    conditions: ["Hereditary hemochromatosis", "Iron overload", "Iron deficiency", "Iron-related liver damage"],
  },
  "liver-health": {
    bloodTestNames: ["ALT (SGPT)", "AST (SGOT)", "Alkaline phosphatase (ALP)", "GGT", "Total bilirubin", "Direct bilirubin", "Albumin", "Total protein", "Prothrombin time / INR", "Platelet count", "Alpha-1 antitrypsin", "Ceruloplasmin", "Ferritin", "Transferrin saturation", "Hepatitis B surface antigen", "Hepatitis C antibody"],
    geneNames: ["HFE", "SERPINA1", "ATP7B", "PNPLA3", "TM6SF2", "MBOAT7", "GCKR", "HSD17B13", "ABCB4", "ABCB11", "ATP8B1"],
    conditions: ["Fatty liver disease (MASLD)", "Alpha-1 antitrypsin deficiency", "Wilson disease", "Hemochromatosis", "Viral hepatitis", "Cholestatic liver disease"],
  },
  "kidney-health": {
    bloodTestNames: ["Creatinine", "eGFR", "Cystatin C", "Blood urea nitrogen (BUN)", "Urine albumin / creatinine ratio", "Sodium", "Potassium", "Phosphorus", "Calcium", "Uric acid"],
    geneNames: ["PKD1", "PKD2", "PKHD1", "COL4A3", "COL4A4", "COL4A5", "UMOD", "APOL1", "NPHS1", "NPHS2", "HNF1B", "MUC1"],
    conditions: ["Chronic kidney disease", "Polycystic kidney disease", "Alport syndrome", "APOL1-related kidney risk", "Nephrotic syndrome", "Gout"],
  },
  thyroid: {
    bloodTestNames: ["TSH", "Free T4", "Free T3", "Total T4", "Total T3", "Reverse T3", "Thyroid peroxidase antibodies (TPO)", "Thyroglobulin antibodies (TgAb)", "TSH receptor antibodies (TRAb)", "Thyroglobulin"],
    geneNames: ["TSHR", "TPO", "TG", "PAX8", "DUOX2", "DIO2"],
    conditions: ["Hypothyroidism", "Hyperthyroidism", "Hashimoto's thyroiditis", "Graves' disease", "Congenital hypothyroidism"],
  },
  "anemia-and-blood": {
    bloodTestNames: ["Hemoglobin", "Hematocrit", "Red blood cell count", "Mean corpuscular volume (MCV)", "Mean corpuscular hemoglobin (MCH)", "MCH concentration (MCHC)", "Red cell distribution width (RDW)", "Reticulocyte count", "White blood cell count", "Platelet count", "Serum iron", "Ferritin", "Transferrin saturation", "Vitamin B12", "Folate", "Haptoglobin", "Lactate dehydrogenase (LDH)"],
    geneNames: ["HBB", "HBA1", "HBA2", "G6PD", "PKLR", "SPTA1", "ANK1"],
    conditions: ["Iron-deficiency anemia", "Thalassemia", "Sickle cell trait", "G6PD deficiency", "Hemolytic anemia", "B12 or folate deficiency"],
  },
  "nutrition-and-b-vitamins": {
    bloodTestNames: ["Vitamin B12", "Folate", "Methylmalonic acid", "Homocysteine", "Vitamin B6 (pyridoxal 5'-phosphate)", "Holotranscobalamin (active B12)", "Vitamin B1 (thiamine)", "Vitamin B2 (riboflavin)"],
    geneNames: ["MTHFR", "MTRR", "MTR", "TCN2", "FUT2", "CUBN", "SLC19A1"],
    conditions: ["Vitamin B12 deficiency", "Folate deficiency", "High homocysteine", "MTHFR-related methylation issues", "Pernicious anemia risk"],
  },
  "bone-and-vitamin-d": {
    bloodTestNames: ["Vitamin D (25-OH)", "Calcium", "Phosphorus", "Parathyroid hormone (PTH)", "Magnesium"],
    geneNames: ["VDR", "GC", "CYP2R1", "CYP24A1", "COL1A1", "LRP5"],
    conditions: ["Vitamin D deficiency", "Osteoporosis risk", "Osteopenia", "Hyperparathyroidism", "Low bone density"],
  },
  "hormones-and-adrenal": {
    bloodTestNames: ["Testosterone (total)", "Testosterone (free)", "Sex hormone-binding globulin (SHBG)", "Estradiol", "Progesterone", "Luteinizing hormone (LH)", "Follicle-stimulating hormone (FSH)", "Prolactin", "DHEA-S", "Cortisol (morning)", "Cortisol (evening)", "ACTH", "Aldosterone", "Renin", "Androstenedione", "17-hydroxyprogesterone", "IGF-1", "Growth hormone", "Anti-Müllerian hormone (AMH)", "Dihydrotestosterone (DHT)", "Pregnenolone", "Sodium / potassium balance"],
    geneNames: ["CYP21A2", "CYP17A1", "HSD3B2"],
    conditions: ["Low testosterone", "Polycystic ovary syndrome (PCOS)", "Adrenal insufficiency", "Congenital adrenal hyperplasia", "Cushing's syndrome", "Perimenopause changes"],
  },
  "hereditary-cancer-risk": {
    bloodTestNames: ["PSA (prostate-specific antigen)", "CA-125", "CEA (carcinoembryonic antigen)"],
    geneNames: ["BRCA1", "BRCA2", "TP53", "PTEN", "STK11", "CDH1", "PALB2", "ATM", "CHEK2", "MLH1", "MSH2", "MSH6", "PMS2", "EPCAM", "APC", "MUTYH", "BMPR1A", "SMAD4", "RAD51C", "RAD51D", "BRIP1", "BARD1", "CDKN2A", "NBN", "NF1", "RET", "VHL", "MEN1"],
    conditions: ["Hereditary breast and ovarian cancer", "Lynch syndrome", "Familial adenomatous polyposis", "Li-Fraumeni syndrome", "Cowden syndrome", "Hereditary prostate cancer", "Hereditary melanoma"],
  },
  "heart-rhythm-and-muscle": {
    bloodTestNames: ["NT-proBNP"],
    geneNames: ["MYH7", "MYBPC3", "TNNT2", "TNNI3", "TPM1", "MYL2", "MYL3", "ACTC1", "PLN", "LMNA", "DSP", "PKP2", "DSG2", "DSC2", "JUP", "TMEM43", "RBM20", "TTN", "SCN5A", "KCNQ1", "KCNH2", "KCNE1", "KCNE2", "KCNJ2", "RYR2", "CASQ2", "CACNA1C", "ANK2", "CALM1", "CALM2", "CALM3", "TRDN", "FLNC", "BAG3", "LDB3", "VCL", "MYH6", "ACTN2", "CSRP3", "TCAP", "NEXN", "TNNC1", "PRKAG2", "GLA", "LAMP2", "DES", "SGCD", "TAZ", "DMD", "EMD"],
    conditions: ["Hypertrophic cardiomyopathy", "Dilated cardiomyopathy", "Arrhythmogenic cardiomyopathy", "Long QT syndrome", "Brugada syndrome", "Catecholaminergic polymorphic VT (CPVT)", "Fabry disease"],
  },
  "brain-and-memory": {
    bloodTestNames: [],
    geneNames: ["APOE", "APP", "PSEN1", "PSEN2", "TREM2", "GRN", "MAPT"],
    conditions: ["Alzheimer's disease risk", "Early-onset familial Alzheimer's", "Frontotemporal dementia", "Late-onset dementia risk"],
  },
  "blood-clotting": {
    bloodTestNames: [],
    geneNames: ["F5", "F2", "SERPINC1", "PROC", "PROS1"],
    conditions: ["Factor V Leiden thrombophilia", "Prothrombin-related thrombophilia", "Antithrombin deficiency", "Protein C deficiency", "Protein S deficiency", "Deep vein thrombosis risk"],
  },
  "eye-health": {
    bloodTestNames: [],
    geneNames: ["CFH", "ARMS2", "HTRA1", "C3", "MYOC", "OPTN"],
    conditions: ["Age-related macular degeneration", "Primary open-angle glaucoma", "Inherited retinal disease risk"],
  },
  "gut-and-immune-ibd": {
    bloodTestNames: [],
    geneNames: ["NOD2", "IL23R", "ATG16L1", "IRGM", "TNFSF15"],
    conditions: ["Crohn's disease", "Ulcerative colitis", "Early-onset inflammatory bowel disease", "Immune-mediated gut inflammation"],
  },
  "reproductive-carrier-screening": {
    bloodTestNames: [],
    geneNames: ["CFTR", "SMN1", "HBB", "HBA1", "HBA2", "HEXA", "HEXB", "GBA", "ASPA", "FANCC", "BLM", "ELP1", "MCOLN1", "SMPD1", "DLD", "G6PC", "PCDH15", "CLRN1", "USH2A", "GJB2", "GJB6", "PAH", "GALT", "MMACHC", "ACADM", "ACADVL", "BCKDHA", "BCKDHB", "DBT", "ATP7B", "GAA", "IDUA", "ARSA", "GALC", "PPT1", "TPP1", "CLN3", "NPC1", "NPC2", "GLB1", "CYP21A2", "SLC26A4", "TMPRSS3", "MYO7A", "CDH23", "AGXT", "ALDOB", "ASL", "ASS1", "CPT2", "CBS", "DHCR7", "ETFDH", "FAH", "FKTN", "GBE1", "HADHA", "HLCS", "HPS1", "HPS3", "LAMA2", "LRPPRC", "MMUT", "NEB", "PMM2", "POLG", "RTEL1", "SGCA", "SLC12A6", "TSFM", "TTPA", "DMD", "FMR1"],
    conditions: ["Cystic fibrosis", "Spinal muscular atrophy", "Sickle cell disease and thalassemias", "Tay-Sachs disease", "Fragile X syndrome", "Duchenne muscular dystrophy", "Phenylketonuria", "Gaucher disease", "Canavan disease", "GJB2-related hearing loss"],
  },
};

/* development guard: a list that no longer matches the brief's count is a content bug, not a crash */
if (process.env.NODE_ENV !== "production") {
  for (const p of USA_TEST_PACKAGES) {
    const inc = USA_TEST_PACKAGE_INCLUDES[p.slug];
    if (!inc) console.warn(`usa-test-package-includes: no lists for "${p.slug}"`);
    else if (inc.bloodTestNames.length !== p.bloodTests || inc.geneNames.length !== p.genes)
      console.warn(`usa-test-package-includes: "${p.slug}" lists ${inc.bloodTestNames.length} blood tests and ${inc.geneNames.length} genes, the brief says ${p.bloodTests} and ${p.genes}`);
  }
}
