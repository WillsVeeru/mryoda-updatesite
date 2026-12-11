/** What a Premium testing visit measures: the "100+ biomarkers" (USA) / "100+ parameters" (India) the
 *  plan sheet promises at each visit, grouped by body system for the plan drawer's accordion, and
 *  the conditions the panel helps investigate. The client's brief and plan sheets give only the count;
 *  this composition was drafted by Claude on 2026-09-16 from a standard comprehensive wellness panel
 *  (one blood draw plus a urine sample) so that it reads as one coherent visit. Placeholder for the
 *  client's own visit menu: edit the lists here and the drawer follows. The same list serves both
 *  regions; only the word for a measurement differs. */
export type VisitPanelGroup = { title: string; items: readonly string[] };

export const PREMIUM_VISIT_PANEL: { groups: readonly VisitPanelGroup[]; conditions: readonly string[] } = {
  groups: [
    { title: "Heart & lipids", items: ["Total cholesterol", "LDL cholesterol", "HDL cholesterol", "Triglycerides", "Non-HDL cholesterol", "VLDL cholesterol", "Total cholesterol / HDL ratio", "Apolipoprotein B (ApoB)", "Lipoprotein(a)", "hs-CRP", "Omega-3 index"] },
    { title: "Blood sugar & metabolism", items: ["Glucose (fasting)", "HbA1c", "Insulin (fasting)", "HOMA-IR (insulin resistance index)", "C-peptide", "Uric acid"] },
    { title: "Complete blood count", items: ["White blood cell count", "Red blood cell count", "Hemoglobin", "Hematocrit", "Mean corpuscular volume (MCV)", "Mean corpuscular hemoglobin (MCH)", "MCH concentration (MCHC)", "Red cell distribution width (RDW)", "Platelet count", "Mean platelet volume (MPV)", "Neutrophils", "Lymphocytes", "Monocytes", "Eosinophils", "Basophils"] },
    { title: "Liver & pancreas", items: ["ALT (SGPT)", "AST (SGOT)", "Alkaline phosphatase (ALP)", "GGT", "Total bilirubin", "Direct bilirubin", "Albumin", "Total protein", "Albumin / globulin ratio", "Amylase", "Lipase"] },
    { title: "Kidney & electrolytes", items: ["Creatinine", "eGFR", "Blood urea nitrogen (BUN)", "BUN / creatinine ratio", "Cystatin C", "Sodium", "Potassium", "Chloride", "Carbon dioxide (bicarbonate)", "Urine albumin / creatinine ratio"] },
    { title: "Thyroid", items: ["TSH", "Free T4", "Free T3", "Thyroid peroxidase antibodies (TPO)", "Thyroglobulin antibodies (TgAb)"] },
    { title: "Iron & anemia", items: ["Serum iron", "Ferritin", "Transferrin saturation", "Total iron-binding capacity (TIBC)", "Vitamin B12", "Folate"] },
    { title: "Vitamins & minerals", items: ["Vitamin D (25-OH)", "Calcium", "Phosphorus", "Magnesium", "Zinc", "Vitamin B6 (pyridoxal 5'-phosphate)", "Homocysteine", "Methylmalonic acid"] },
    { title: "Hormones", items: ["Testosterone (total)", "Testosterone (free)", "Sex hormone-binding globulin (SHBG)", "Estradiol", "Progesterone", "Luteinizing hormone (LH)", "Follicle-stimulating hormone (FSH)", "Prolactin", "DHEA-S", "Cortisol (morning)", "IGF-1", "Anti-Müllerian hormone (AMH)"] },
    { title: "Inflammation & immunity", items: ["Erythrocyte sedimentation rate (ESR)", "Rheumatoid factor", "ANA screen", "Total IgE", "Complement C3"] },
    { title: "Heart & muscle markers", items: ["NT-proBNP", "Creatine kinase (CK)", "High-sensitivity troponin", "Lactate dehydrogenase (LDH)"] },
    { title: "Urine examination", items: ["Color and clarity", "Specific gravity", "pH", "Protein", "Glucose", "Ketones", "Blood", "Leukocyte esterase", "Nitrite", "Microscopy"] },
  ],
  conditions: ["Heart disease risk", "High cholesterol", "Prediabetes and diabetes", "Insulin resistance", "Fatty liver disease", "Chronic kidney disease", "Thyroid disorders", "Anemia and iron deficiency", "Vitamin D and B12 deficiency", "Hormone imbalance and low testosterone", "Polycystic ovary syndrome (PCOS)", "Autoimmune and inflammatory conditions", "Urinary tract infection", "Gout"],
};

export const PREMIUM_VISIT_PANEL_TOTAL = PREMIUM_VISIT_PANEL.groups.reduce((n, g) => n + g.items.length, 0);
