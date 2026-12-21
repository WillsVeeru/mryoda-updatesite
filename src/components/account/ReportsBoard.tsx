"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRegion } from "@/context/region.context";
import { AcIcon } from "./AcIcon";
import { doctorListingHref } from "@/lib/care-links";

/* ---------------- tabs / data ---------------- */
const TABS = [
  { key: "comparative", name: "Lab Reports" },
  { key: "scan", name: "Scan Reports" },
  { key: "dna", name: "DNA Decoder" },
  { key: "uploads", name: "Your Uploads" },
] as const;
type TabKey = (typeof TABS)[number]["key"];

const FAMILY = [
  { id: "you", name: "You", initials: "AK", tone: "blue", formal: "Mr. ARJUN KUMAR", ageGender: "34 Y / MALE", avatar: "/images/profile2.png" },
  { id: "priya", name: "Ananya Rao", initials: "AR", tone: "pink", formal: "Ms. ANANYA RAO", ageGender: "28 Y 2 M 0 D / FEMALE", avatar: "" },
  { id: "venkata", name: "Mahesh Rao", initials: "MR", tone: "green", formal: "Mr. MAHESH RAO", ageGender: "58 Y 6 M 9 D / MALE", avatar: "" },
  { id: "lakshmi", name: "Kamala Rao", initials: "KR", tone: "amber", formal: "Mrs. KAMALA RAO", ageGender: "54 Y 1 M 21 D / FEMALE", avatar: "" },
] as const;
type Member = (typeof FAMILY)[number];
/* what the A4 document needs to know about the person it is issued to */
type DocOwner = { name: string; formal: string; ageGender: string };
const MEMBER: Record<string, Member> = Object.fromEntries(FAMILY.map((f) => [f.id, f]));

type Status = "optimal" | "low" | "borderline" | "high" | "highrisk";
type Metric = { label: string; value: string; unit: string; status: Status; range: string };

// Prototype routing for the sample reports only. Clinical routing needs Praveen's approved map.
function demoSpecialtyForMetric(label: string): string {
  if (/cholesterol|triglycerides|cardio risk|lp\(a\)/i.test(label)) return "Cardiology";
  if (/hba1c|thyroid|tsh|free t4/i.test(label)) return "Endocrinology";
  if (/\balt\b|\bast\b|bilirubin/i.test(label)) return "Hepatology";
  if (/bone density/i.test(label)) return "Orthopaedics";
  return "General Physician";
}
function demoSpecialtyForReport(report: Report): string {
  if (/cardio|lipid|cholesterol/i.test(report.title)) return "Cardiology";
  if (/thyroid|hba1c/i.test(report.title)) return "Endocrinology";
  if (/liver/i.test(report.title)) return "Hepatology";
  if (/kidney|renal/i.test(report.title)) return "Nephrology";
  if (/iron|blood count/i.test(report.title)) return "Haematology";
  return "General Physician";
}

function rememberCareReportReferral(report: Report) {
  const owner = MEMBER[report.owner];
  if (!owner) return;
  const visitReports = Object.values(DATA).flat().filter((item) => item.owner === report.owner && item.date === report.date);
  sessionStorage.setItem("mryoda:care-report-referral", JSON.stringify({
    createdAt: Date.now(),
    patientId: report.owner === "you" ? "self" : `report-${report.owner}`,
    name: report.owner === "you" ? "Arjun Kumar" : owner.name,
    age: Number.parseInt(owner.ageGender, 10),
    relation: report.owner === "you" ? "Self" : "Family member",
    mrn: report.mrn,
    date: report.date,
    selectedReportId: report.id,
    reports: visitReports.map((item) => ({ id: item.id, name: item.title, specialty: demoSpecialtyForReport(item) })),
  }));
}

// full A4 report document
type Finding = { label?: string; text: string };
type DocSig = { name: string; lines: string[] };
type ReportDoc = {
  kind: "lab" | "narrative";
  department: string;   // "DEPARTMENT OF RADIOLOGY"
  testTitle: string;    // "USG WHOLE ABDOMEN"
  visitId: string;
  barcode: string;
  refDoctor: string;
  sampleType: string;
  collectedT: string;   // time, e.g. "07:09 PM"
  reportedT: string;
  findings?: Finding[]; // narrative reports
  impression: string[];
  analyzedBy: string;
  approvedBy: DocSig;
};
type Report = { id: string; owner: string; mrn: string; date: string; title: string; dept: string; metrics: Metric[]; doc: ReportDoc };
// a visit = one member + one date, holding all tests done that day
type Visit = { key: string; owner: string; mrn: string; date: string; tests: Report[] };
const COLLAPSE_AT = 8; // 8+ tests → collapse the rows by default

const RADIOLOGIST: DocSig = { name: "DR P. MOUNIKA", lines: ["MBBS, DND", "RADIODIAGNOSIS", "CONSULTANT RADIOLOGIST"] };
const PATHOLOGIST: DocSig = { name: "DR R. SUNDAR", lines: ["MD (Pathology)", "CONSULTANT PATHOLOGIST"] };

const CHOL: Metric[] = [
  { label: "Total Cholesterol", value: "185", unit: "mg/dL", status: "optimal", range: "< 200" },
  { label: "LDL Cholesterol", value: "138", unit: "mg/dL", status: "borderline", range: "< 100" },
  { label: "Total Chol / HDL Ratio", value: "5.2", unit: "ratio", status: "borderline", range: "< 5" },
  { label: "Triglycerides", value: "165", unit: "mg/dL", status: "borderline", range: "< 150" },
];

// 10-marker comprehensive panel (verified ranges/tiers) — drives the priority-list layout
const PANEL: Metric[] = [
  { label: "HbA1c", value: "6.6", unit: "%", status: "highrisk", range: "< 5.7" },
  { label: "LDL Cholesterol", value: "168", unit: "mg/dL", status: "high", range: "< 100" },
  { label: "Triglycerides", value: "165", unit: "mg/dL", status: "borderline", range: "< 150" },
  { label: "Total Chol / HDL Ratio", value: "5.4", unit: "ratio", status: "borderline", range: "< 5" },
  { label: "HDL Cholesterol", value: "38", unit: "mg/dL", status: "low", range: "> 40" },
  { label: "Vitamin D", value: "22", unit: "ng/mL", status: "low", range: "30 – 100" },
  { label: "Total Cholesterol", value: "185", unit: "mg/dL", status: "optimal", range: "< 200" },
  { label: "Fasting Glucose", value: "92", unit: "mg/dL", status: "optimal", range: "< 100" },
  { label: "Vitamin B12", value: "410", unit: "pg/mL", status: "optimal", range: "200 – 900" },
  { label: "TSH", value: "2.1", unit: "mIU/L", status: "optimal", range: "0.4 – 4.0" },
];

const LIPID_DOC = (over: Partial<ReportDoc>): ReportDoc => ({
  kind: "lab",
  department: "DEPARTMENT OF BIOCHEMISTRY",
  testTitle: "LIPID PROFILE",
  visitId: "YOD0000000",
  barcode: "0000000",
  refDoctor: "Dr. AHMAD ATHER ALI - APOLLO CLINIC",
  sampleType: "Serum",
  collectedT: "08:15 AM",
  reportedT: "11:40 AM",
  impression: ["Borderline dyslipidemia — LDL above optimal with a borderline cholesterol/HDL ratio.", "Lifestyle modification and lipid follow-up in 12 weeks advised."],
  analyzedBy: "DR S.",
  approvedBy: PATHOLOGIST,
  ...over,
});

const MRN: Record<string, string> = { you: "YOD.0000385495", priya: "YOD.0000385497", venkata: "YOD.0000385491", lakshmi: "YOD.0000385492" };
// compact lab-report factory for demo multi-test visits
const mkLab = (id: string, owner: string, date: string, title: string, dept: string, metrics: Metric[], impression: string[]): Report => ({
  id, owner, mrn: MRN[owner], date, title, dept, metrics,
  doc: LIPID_DOC({ testTitle: title.toUpperCase(), department: `DEPARTMENT OF ${dept.toUpperCase()}`, visitId: `YOD${id.replace(/\W/g, "").toUpperCase()}`, barcode: id.replace(/\W/g, ""), refDoctor: "Dr. K. SRINIVAS - YODA CLINIC", impression }),
});

const DATA: Record<TabKey, Report[]> = {
  comparative: [
    { id: "c0", owner: "you", mrn: "YOD.0000385495", date: "12 Jun 2026", title: "Comprehensive Panel", dept: "Biochemistry", metrics: PANEL,
      doc: LIPID_DOC({ testTitle: "COMPREHENSIVE HEALTH PANEL", department: "DEPARTMENT OF BIOCHEMISTRY", visitId: "YOD1504880", barcode: "13130442", refDoctor: "Dr. K. SRINIVAS - YODA CLINIC", impression: ["HbA1c 6.6% is in the diabetes range (≥ 6.5%) — physician review advised.", "Elevated LDL with borderline triglycerides and cholesterol/HDL ratio; low HDL and vitamin D.", "Lifestyle modification and repeat panel in 12 weeks recommended."] }) },
    // demo — a multi-test visit (You · 12 Jun 2026); with c0 above this is a 4-test visit
    mkLab("c0b", "you", "12 Jun 2026", "Lipid Profile", "Biochemistry", CHOL, ["Borderline LDL cholesterol; recheck in 12 weeks."]),
    mkLab("c0c", "you", "12 Jun 2026", "Thyroid Profile", "Biochemistry", [
      { label: "TSH", value: "2.1", unit: "mIU/L", status: "optimal", range: "0.4 – 4.0" },
      { label: "Free T4", value: "1.2", unit: "ng/dL", status: "optimal", range: "0.8 – 1.8" },
    ], ["Euthyroid — normal thyroid function."]),
    mkLab("c0d", "you", "12 Jun 2026", "Vitamin D & B12", "Biochemistry", [
      { label: "Vitamin D", value: "22", unit: "ng/mL", status: "low", range: "30 – 100" },
      { label: "Vitamin B12", value: "410", unit: "pg/mL", status: "optimal", range: "200 – 900" },
    ], ["Vitamin D insufficiency — supplementation advised."]),
    // demo — a large visit (Mahesh Rao · 20 Apr 2026) with 8 tests → triggers the "Show all" collapse
    mkLab("v1", "venkata", "20 Apr 2026", "Complete Blood Count", "Hematology", [
      { label: "Hemoglobin", value: "14.6", unit: "g/dL", status: "optimal", range: "13 – 17" },
      { label: "WBC", value: "7.2", unit: "10³/µL", status: "optimal", range: "4 – 11" },
      { label: "Platelets", value: "240", unit: "10³/µL", status: "optimal", range: "150 – 410" },
    ], ["Normal complete blood count."]),
    mkLab("v2", "venkata", "20 Apr 2026", "Lipid Profile", "Biochemistry", CHOL, ["Borderline dyslipidemia."]),
    mkLab("v3", "venkata", "20 Apr 2026", "Liver Function Test", "Biochemistry", [
      { label: "ALT", value: "48", unit: "U/L", status: "borderline", range: "< 40" },
      { label: "AST", value: "39", unit: "U/L", status: "optimal", range: "< 40" },
    ], ["Mildly elevated ALT; correlate clinically."]),
    mkLab("v4", "venkata", "20 Apr 2026", "Kidney Function Test", "Biochemistry", [
      { label: "Creatinine", value: "1.0", unit: "mg/dL", status: "optimal", range: "0.7 – 1.3" },
      { label: "eGFR", value: "92", unit: "mL/min", status: "optimal", range: "> 90" },
    ], ["Normal renal function."]),
    mkLab("v5", "venkata", "20 Apr 2026", "HbA1c", "Biochemistry", [
      { label: "HbA1c", value: "5.9", unit: "%", status: "borderline", range: "< 5.7" },
    ], ["Pre-diabetic range; lifestyle modification advised."]),
    mkLab("v6", "venkata", "20 Apr 2026", "Thyroid Profile", "Biochemistry", [
      { label: "TSH", value: "3.4", unit: "mIU/L", status: "optimal", range: "0.4 – 4.0" },
    ], ["Normal thyroid function."]),
    mkLab("v7", "venkata", "20 Apr 2026", "Vitamin D", "Biochemistry", [
      { label: "Vitamin D", value: "28", unit: "ng/mL", status: "low", range: "30 – 100" },
    ], ["Vitamin D insufficiency."]),
    mkLab("v8", "venkata", "20 Apr 2026", "Iron Studies", "Hematology", [
      { label: "Ferritin", value: "180", unit: "ng/mL", status: "optimal", range: "30 – 400" },
    ], ["Normal iron stores."]),
    { id: "c1", owner: "venkata", mrn: "YOD.0000385491", date: "28 Mar 2024", title: "Lipid Panel", dept: "Biochemistry", metrics: CHOL,
      doc: LIPID_DOC({ visitId: "YOD1395512", barcode: "12352872", refDoctor: "Dr. AHMAD ATHER ALI - APOLLO CLINIC" }) },
    { id: "c2", owner: "lakshmi", mrn: "YOD.0000385492", date: "28 Mar 2024", title: "Lipid Panel", dept: "Biochemistry", metrics: CHOL.slice(0, 3),
      doc: LIPID_DOC({ visitId: "YOD1395518", barcode: "12352874", impression: ["Mildly elevated LDL cholesterol.", "Dietary correlation advised."] }) },
    { id: "c3", owner: "lakshmi", mrn: "YOD.0000385492", date: "26 Mar 2024", title: "Lipid Panel", dept: "Biochemistry", metrics: CHOL.slice(0, 1),
      doc: LIPID_DOC({ visitId: "YOD1394001", barcode: "12350011", impression: ["Total cholesterol within optimal range."] }) },
    { id: "c4", owner: "you", mrn: "YOD.0000385495", date: "08 Jun 2026", title: "Lipid Panel", dept: "Biochemistry",
      metrics: [...CHOL.slice(0, 3), { label: "HDL Cholesterol", value: "38", unit: "mg/dL", status: "low", range: "Above 40" }],
      doc: LIPID_DOC({ visitId: "YOD1502233", barcode: "13110455", refDoctor: "Dr. K. SRINIVAS - YODA CLINIC", impression: ["LDL trending down from prior study; HDL is below target.", "Continue current plan; recheck in 3 months."] }) },
    { id: "c5", owner: "priya", mrn: "YOD.0000385497", date: "19 May 2026", title: "Lipid Panel", dept: "Biochemistry", metrics: CHOL.slice(0, 2),
      doc: LIPID_DOC({ visitId: "YOD1498877", barcode: "13098120", refDoctor: "Dr. K. SRINIVAS - YODA CLINIC", impression: ["Borderline LDL cholesterol.", "Lifestyle modification advised."] }) },
  ],
  scan: [
    { id: "s1", owner: "you", mrn: "YOD.0000385495", date: "02 May 2026", title: "Chest & Bone Imaging", dept: "Radiology", metrics: [
      { label: "Bone Density (T-score)", value: "-1.2", unit: "SD", status: "low", range: "Above -1.0" },
      { label: "Lung Fields", value: "Clear", unit: "", status: "optimal", range: "No opacity" },
    ],
      doc: {
        kind: "narrative",
        department: "DEPARTMENT OF RADIOLOGY",
        testTitle: "X-RAY CHEST PA & DEXA BONE DENSITOMETRY",
        visitId: "YOD1490210", barcode: "13044190",
        refDoctor: "Dr. K. SRINIVAS - YODA CLINIC", sampleType: "NA",
        collectedT: "10:20 AM", reportedT: "12:05 PM",
        findings: [
          { label: "LUNG FIELDS", text: "Both lung fields are clear. No focal opacity, consolidation, collapse or pleural effusion is seen." },
          { label: "HEART", text: "Cardiac silhouette is normal in size and configuration. Cardiothoracic ratio is within normal limits." },
          { label: "MEDIASTINUM", text: "Mediastinal contours are normal. No widening or lymphadenopathy is identified." },
          { label: "BONY THORAX", text: "Visualized ribs, clavicles and dorsal spine appear normal. No focal lytic or sclerotic lesion is seen." },
          { label: "DEXA (LUMBAR SPINE)", text: "T-score measures -1.2 SD, consistent with osteopenia. Z-score is within the expected range for age." },
          { label: "DEXA (FEMORAL NECK)", text: "T-score measures -0.9 SD, within normal limits. No acute fracture is identified." },
        ],
        impression: ["Clear lung fields — no active cardiopulmonary disease.", "Lumbar-spine osteopenia (T-score -1.2). Clinical correlation and follow-up DEXA advised."],
        analyzedBy: "DR P.", approvedBy: RADIOLOGIST,
      } },
    { id: "s2", owner: "lakshmi", mrn: "YOD.0000385492", date: "15 Jan 2026", title: "Mammogram Screening", dept: "Radiology", metrics: [
      { label: "Breast Density", value: "B", unit: "BI-RADS", status: "optimal", range: "A – B" },
    ],
      doc: {
        kind: "narrative",
        department: "DEPARTMENT OF RADIOLOGY",
        testTitle: "DIGITAL MAMMOGRAM — BILATERAL",
        visitId: "YOD1455090", barcode: "12880341",
        refDoctor: "Dr. M. IYER - APOLLO CLINIC", sampleType: "NA",
        collectedT: "09:40 AM", reportedT: "11:15 AM",
        findings: [
          { label: "BREAST COMPOSITION", text: "Bilateral breast parenchyma shows scattered fibroglandular density — ACR category B." },
          { label: "MASSES", text: "No suspicious mass, architectural distortion or developing asymmetry is seen in either breast." },
          { label: "CALCIFICATIONS", text: "No suspicious clustered or pleomorphic microcalcifications are identified." },
          { label: "SKIN & NIPPLE", text: "Skin and nipple-areolar complexes are normal. No skin thickening or retraction." },
          { label: "AXILLA", text: "No abnormal or enlarged axillary lymph nodes are visualized bilaterally." },
        ],
        impression: ["BI-RADS Category 1 — Negative.", "Routine annual screening mammography recommended."],
        analyzedBy: "DR P.", approvedBy: RADIOLOGIST,
      } },
  ],
  dna: [
    { id: "d1", owner: "venkata", mrn: "YOD.0000385491", date: "05 Feb 2026", title: "Cardio Genetic Panel", dept: "Cardiology", metrics: [
      { label: "Cardio Risk Score", value: "High", unit: "", status: "highrisk", range: "Low – Moderate" },
      { label: "Lp(a) Genotype", value: "Elevated", unit: "", status: "high", range: "Normal" },
    ],
      doc: {
        kind: "lab",
        department: "DEPARTMENT OF MOLECULAR GENETICS",
        testTitle: "CARDIOVASCULAR GENETIC RISK PANEL",
        visitId: "YOD1462005", barcode: "12905517",
        refDoctor: "Dr. AHMAD ATHER ALI - APOLLO CLINIC", sampleType: "EDTA Whole Blood",
        collectedT: "08:50 AM", reportedT: "06:30 PM",
        impression: ["Genetically elevated cardiovascular risk (polygenic risk score: High).", "Elevated Lp(a) genotype. Lipid-lowering review and lifestyle correlation advised."],
        analyzedBy: "DR S.", approvedBy: PATHOLOGIST,
      } },
  ],
  uploads: [
    { id: "u1", owner: "you", mrn: "YOD.0000385495", date: "10 Jun 2026", title: "Annual Health Panel", dept: "Biochemistry", metrics: PANEL,
      doc: LIPID_DOC({ testTitle: "COMPREHENSIVE HEALTH PANEL", department: "DEPARTMENT OF BIOCHEMISTRY", visitId: "YOD1503901", barcode: "13125008", refDoctor: "Dr. K. SRINIVAS - YODA CLINIC", impression: ["HbA1c 6.6% is in the diabetes range (≥ 6.5%) — clinical correlation and physician review advised.", "Elevated LDL with borderline triglycerides and cholesterol/HDL ratio; low HDL and vitamin D.", "Lifestyle modification and repeat panel in 12 weeks recommended."] }) },
  ],
};

// lab-table flag shown next to an out-of-range result
const STATUS_FLAG: Record<Status, string> = { optimal: "", low: "LOW", borderline: "BORDERLINE", high: "HIGH", highrisk: "HIGH ⚠" };

// wrap the rendered A4 node into a self-contained, downloadable HTML document
function buildDownloadHtml(a4Html: string, titleText: string): string {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=820, initial-scale=1">
<title>${escHtml(titleText)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap" rel="stylesheet">
<style>body{margin:0;background:#e7ece9;display:flex;justify-content:center;padding:24px}${A4_CSS}.a4{box-shadow:0 8px 30px rgba(0,0,0,.14)}</style>
</head><body>${a4Html}</body></html>`;
}

export const slug = (s: string) => s.replace(/[^\w]+/g, "-").replace(/^-+|-+$/g, "");

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  URL.revokeObjectURL(url);
}

// CRC-32 (needed even for stored/uncompressed ZIP entries)
function crc32(bytes: Uint8Array): number {
  let crc = ~0;
  for (let i = 0; i < bytes.length; i++) {
    crc ^= bytes[i];
    for (let k = 0; k < 8; k++) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
  }
  return (~crc) >>> 0;
}

// minimal dependency-free ZIP (store method, no compression) — bundles each file separately
export function makeZip(files: { name: string; text: string }[]): Blob {
  const enc = new TextEncoder();
  const u16 = (n: number) => [n & 255, (n >>> 8) & 255];
  const u32 = (n: number) => [n & 255, (n >>> 8) & 255, (n >>> 16) & 255, (n >>> 24) & 255];
  const local: number[] = [];
  const central: number[] = [];
  let offset = 0;
  for (const f of files) {
    const name = enc.encode(f.name);
    const data = enc.encode(f.text);
    const crc = crc32(data);
    const head = [
      ...u32(0x04034b50), ...u16(20), ...u16(0x0800), ...u16(0), ...u16(0), ...u16(0x21),
      ...u32(crc), ...u32(data.length), ...u32(data.length), ...u16(name.length), ...u16(0),
      ...name,
    ];
    local.push(...head, ...data);
    central.push(
      ...u32(0x02014b50), ...u16(20), ...u16(20), ...u16(0x0800), ...u16(0), ...u16(0), ...u16(0x21),
      ...u32(crc), ...u32(data.length), ...u32(data.length), ...u16(name.length), ...u16(0), ...u16(0), ...u16(0), ...u16(0), ...u32(0),
      ...u32(offset), ...name,
    );
    offset += head.length + data.length;
  }
  const eocd = [
    ...u32(0x06054b50), ...u16(0), ...u16(0), ...u16(files.length), ...u16(files.length),
    ...u32(central.length), ...u32(offset), ...u16(0),
  ];
  return new Blob([new Uint8Array(local), new Uint8Array(central), new Uint8Array(eocd)], { type: "application/zip" });
}

// minimal relative date presets — one tap, no calendar
const PERIODS = [
  { key: "all", label: "All time" },
  { key: "m1", label: "30 days" },
  { key: "m6", label: "6 months" },
  { key: "year", label: "This year" },
] as const;
type PeriodKey = (typeof PERIODS)[number]["key"];


// total reports in the library (matches the per-category pie below)
const TOTAL_REPORTS = Object.values(DATA).reduce((n, a) => n + a.length, 0);
// deterministic, SSR-stable fake file size for the library cards
const fileSize = (id: string, title: string) => `${140 + ((id.charCodeAt(0) * 53 + title.length * 17) % 360)} KB`;

// segmented "blob ring" — report count per CATEGORY (Comparative / Scans / DNA / Uploads)
type GaugeDef = { key: string; name: string; color: string; icon: string };
const CATEGORY_DEFS: readonly GaugeDef[] = [
  { key: "comparative", name: "Lab Reports", color: "#5FB98E", icon: "compare" },
  { key: "scan", name: "Scans", color: "#6FAAD6", icon: "scan" },
  { key: "dna", name: "DNA Decoder", color: "#B58BD6", icon: "dna" },
  { key: "uploads", name: "Your Uploads", color: "#E6A24F", icon: "upload" },
];
// build deterministic ring geometry for a given key→count map (rounded for SSR-stable markup)
function buildGauge(counts: Record<string, number>, defs: readonly GaugeDef[]) {
  // GAP must exceed the round-cap overhang (~2·(SW/2)/R rad ≈ 19.5°) for a visible gap between blobs
  const R = 94, CX = 115, CY = 115, VB = 230, SW = 30, GAP_DEG = 24, MIN_ARC = 8;
  const C = 2 * Math.PI * R;
  const r3 = (n: number) => Math.round(n * 1000) / 1000;
  const total = defs.reduce((n, d) => n + (counts[d.key] || 0), 0);
  // only present categories get an arc
  const present = defs.filter((d) => (counts[d.key] || 0) > 0);
  const n = present.length;
  const avail = Math.max(0, 360 - GAP_DEG * n);
  // proportional arc lengths with a min floor so tiny counts still show a blob, renormalized to fill `avail`
  let arc = present.map((d) => (total ? (counts[d.key] / total) * avail : avail / Math.max(1, n)));
  arc = arc.map((a) => Math.max(MIN_ARC, a));
  const over = arc.reduce((s, a) => s + a, 0) - avail;
  if (over > 0) {
    const flex = arc.map((a) => Math.max(0, a - MIN_ARC));
    const flexSum = flex.reduce((s, a) => s + a, 0) || 1;
    arc = arc.map((a, idx) => a - over * (flex[idx] / flexSum));
  }
  let cum = 0;
  const segs = present.map((d, i) => {
    const startDeg = cum + GAP_DEG / 2;
    const endDeg = startDeg + arc[i];
    cum += arc[i] + GAP_DEG;
    const midDeg = (startDeg + endDeg) / 2;   // icon centred in the arc
    const a = ((midDeg - 90) * Math.PI) / 180;
    return {
      key: d.key, name: d.name, color: d.color, icon: d.icon, i, count: counts[d.key] || 0,
      seg: r3((arc[i] / 360) * C), rest: r3(C - (arc[i] / 360) * C), offset: r3((startDeg / 360) * C),
      bx: r3(CX + R * Math.cos(a)), by: r3(CY + R * Math.sin(a)),
    };
  });
  return { R, CX, CY, VB, SW, C: r3(C), total, counts, segs };
}
type Gauge = ReturnType<typeof buildGauge>;

// parse "28 Mar 2024" → epoch ms (local)
const MON: Record<string, number> = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };
const toTime = (d: string) => { const [dd, mon, yy] = d.split(" "); return new Date(+yy, MON[mon] ?? 0, +dd).getTime(); };
// "28 Mar 2024" → "28-03-2024"
const fmtDMY = (d: string) => { const [dd, mon, yy] = d.split(" "); return `${dd.padStart(2, "0")}-${String((MON[mon] ?? 0) + 1).padStart(2, "0")}-${yy}`; };
const CLIENT = { clientName: "YODA LIFELINE DIAGNOSTICS", clientCode: "1", clientAdd: "HYDERABAD", hospitalName: "—" };
const escHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// upload constraints
const UP_MAX_MB = 10;
const UP_ACCEPT = ".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png";
const UP_TYPES = ["application/pdf", "image/jpeg", "image/png"];
const UP_EXT = ["pdf", "jpg", "jpeg", "png"];
const fmtSize = (b: number) => (b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / (1024 * 1024)).toFixed(1)} MB`);

/* ---------------- icons ---------------- */
const CalIc = () => <AcIcon name="calendar" className="rp-cal" />;
const ChevIc = () => <AcIcon name="chevron-down" />;
const UsersIc = () => <AcIcon name="users" />;
const DlIc = () => <AcIcon name="download" />;
const ShareIc = () => <AcIcon name="share" />;
const PrintIc = () => <AcIcon name="printer" />;
const XIc = () => <AcIcon name="close" />;
const CheckIc = () => <AcIcon name="check" />;
const UploadIc = () => <AcIcon name="upload" />;
const FileIc = () => <AcIcon name="file" />;
const LockIc = () => <AcIcon name="lock" />;
const AlertIc = () => <AcIcon name="warning" />;

/* ---------------- A4 report document ---------------- */
const A4_CSS = `
.a4{width:794px;box-sizing:border-box;background:#fff;color:#1d2a23;font-family:'Poppins',-apple-system,BlinkMacSystemFont,'SF Pro Text',system-ui,sans-serif;font-size:13px;line-height:1.5;position:relative}
.a4 *{box-sizing:border-box}
.a4-head{display:flex;align-items:center;justify-content:space-between;background:#143d2c;padding:16px 28px}
.a4-logo{display:flex;align-items:center;gap:11px}
.a4-leaf{width:34px;height:34px;flex-shrink:0}
.a4-logo-txt{font-size:27px;font-weight:800;color:#fff;letter-spacing:-.01em;display:inline-flex;align-items:center}
.a4-badge{display:inline-grid;place-items:center;width:31px;height:31px;border-radius:50%;background:#bfe9c4;color:#143d2c;margin:0 1px;font-weight:800}
.a4-site{display:flex;align-items:center;gap:8px;color:#fff;font-size:17px;font-weight:600}
.a4-site svg{width:20px;height:20px}
.a4-body{padding:20px 28px 0}
.a4-sec{display:flex;align-items:center;margin:0 0 9px}
.a4-pill{background:#1c4a36;color:#fff;font-weight:800;font-size:13px;letter-spacing:.05em;padding:7px 18px;border-radius:9px;white-space:nowrap}
.a4-rule{flex:1;height:3px;border-radius:2px;background:#46b94f;margin-left:11px}
.a4-grid{width:100%;border-collapse:collapse;margin-bottom:4px}
.a4-grid td{border:1px solid #cdd8d1;padding:6px 11px;font-size:12.5px;vertical-align:middle}
.a4-grid .k{width:15%;color:#46524b}
.a4-grid .v{width:35%;font-weight:700;color:#16221c}
.a4-dept{display:flex;align-items:center;gap:12px;margin:20px 0 4px}
.a4-dept .a4-rule{margin:0}
.a4-dept-pill{background:#1c4a36;color:#fff;font-weight:800;font-size:13px;letter-spacing:.06em;padding:7px 22px;border-radius:9px;white-space:nowrap}
.a4-test{display:flex;align-items:center;justify-content:center;gap:13px;margin:12px 0 18px}
.a4-bracket{width:34px;height:30px;flex-shrink:0}
.a4-test-title{font-size:19px;font-weight:800;letter-spacing:.01em;color:#16221c}
.a4-main{position:relative}
.a4-watermark{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;pointer-events:none;z-index:0}
.a4-watermark svg{width:340px;height:340px;opacity:.06}
.a4-find{position:relative;z-index:1}
.a4-find p{margin:0 0 9px}
.a4-find p{font-size:13.5px;line-height:1.55}
.a4-find b{font-weight:800;color:#16221c}
.a4-table{width:100%;border-collapse:collapse;position:relative;z-index:1;margin-top:2px}
.a4-table th{text-align:left;background:#eef5f0;color:#2a3a31;font-size:11px;letter-spacing:.04em;text-transform:uppercase;font-weight:800;padding:9px 11px;border-bottom:2px solid #46b94f}
.a4-table td{padding:9px 11px;border-bottom:1px solid #e2eae5;font-size:13px}
.a4-table .res{font-weight:800;color:#16221c}
.a4-flag{color:#c0492f;font-weight:800;margin-left:6px;font-size:11.5px;letter-spacing:.03em}
.a4-flag.low{color:#2f6fa8}
.a4-flag.bord{color:#b9821f}
.a4-imp{margin-top:18px}
.a4-imp ul{margin:4px 0 0;padding-left:24px}
.a4-imp li{font-weight:800;font-size:14px;margin-bottom:5px;color:#16221c}
.a4-end{text-align:center;font-weight:700;color:#2a3a31;margin:20px 0 14px;border-top:1px solid #dbe4de;padding-top:14px}
.a4-corr{background:#143d2c;color:#fff;font-weight:700;font-size:12.5px;padding:8px 16px;border-radius:7px;margin:0 0 16px}
.a4-sign{display:flex;justify-content:space-between;align-items:flex-end;gap:24px;padding:0 4px 22px}
.a4-sign-col{min-width:0}
.a4-sign-col.r{text-align:center}
.a4-sign-role{font-weight:700;font-size:13px;color:#16221c}
.a4-sign-by{font-weight:700;font-size:13px;margin-top:18px}
.a4-sign-sig{height:34px;margin:4px auto 2px;display:block}
.a4-sign-name{font-weight:800;font-size:13px;color:#16221c}
.a4-sign-line{font-weight:700;font-size:11.5px;color:#46524b}
.a4-foot{display:flex;align-items:center;justify-content:space-between;gap:14px;background:#e9f5ea;padding:14px 28px}
.a4-foot-brand{font-weight:800;letter-spacing:.02em;font-size:13px;color:#16221c;display:flex;align-items:center;gap:8px}
.a4-foot-brand svg{width:18px;height:18px}
.a4-foot-mid{text-align:center;font-size:11.5px;line-height:1.5;color:#2a3a31}
.a4-foot-mid b{font-weight:700}
.a4-foot-r{text-align:right;font-size:11.5px;line-height:1.5;color:#2a3a31}
.a4-page{text-align:right;padding:12px 28px 14px;font-size:15px;color:#2a3a31}
`;

const A4Leaf = () => (
  <svg className="a4-leaf" viewBox="0 0 32 32" fill="none" aria-hidden="true">
    <path d="M27 5C13.5 4 5 11 5 22.5c0 2 .3 3.8.9 5.4 2-7.7 6.8-13.4 14.6-16.6C13.8 15 9 20.6 7.6 28.4 9.7 29.4 12 30 14.5 30 23 30 29 23.7 29 13.5 29 10.6 28.6 7.4 27 5Z" fill="#fff" />
    <path d="M19 2c-3 1.4-5 3.7-5.8 6.8 2.6-1.2 5.3-1 7.8.4C20.4 6 20 3.9 19 2Z" fill="#7fd98c" />
  </svg>
);
const A4Globe = () => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9.2" stroke="#fff" strokeWidth="1.7" /><path d="M3 12h18M12 2.8c2.6 2.4 4 5.7 4 9.2s-1.4 6.8-4 9.2c-2.6-2.4-4-5.7-4-9.2s1.4-6.8 4-9.2Z" stroke="#fff" strokeWidth="1.7" /></svg>
);
const A4Ai = () => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="13" rx="3" stroke="#16221c" strokeWidth="1.7" /><path d="M8.4 14V9.6h.05L10 14M8.4 11.8h1.6M14 9.6V14" stroke="#16221c" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /><path d="M9 17.5l-1.2 2M15 17.5l1.2 2" stroke="#16221c" strokeWidth="1.7" strokeLinecap="round" /></svg>
);
const A4Watermark = () => (
  <svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M27 5C13.5 4 5 11 5 22.5c0 2 .3 3.8.9 5.4 2-7.7 6.8-13.4 14.6-16.6C13.8 15 9 20.6 7.6 28.4 9.7 29.4 12 30 14.5 30 23 30 29 23.7 29 13.5 29 10.6 28.6 7.4 27 5Z" fill="#143d2c" /><path d="M19 2c-3 1.4-5 3.7-5.8 6.8 2.6-1.2 5.3-1 7.8.4C20.4 6 20 3.9 19 2Z" fill="#143d2c" /></svg>
);

/* String form of the A4 document, used for per-test + zip downloads.
   NOTE: keep visually in sync with <A4Report> above (they share .a4 / A4_CSS). */
const A4_LEAF_S = `<svg class="a4-leaf" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M27 5C13.5 4 5 11 5 22.5c0 2 .3 3.8.9 5.4 2-7.7 6.8-13.4 14.6-16.6C13.8 15 9 20.6 7.6 28.4 9.7 29.4 12 30 14.5 30 23 30 29 23.7 29 13.5 29 10.6 28.6 7.4 27 5Z" fill="#fff"/><path d="M19 2c-3 1.4-5 3.7-5.8 6.8 2.6-1.2 5.3-1 7.8.4C20.4 6 20 3.9 19 2Z" fill="#7fd98c"/></svg>`;
const A4_GLOBE_S = `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9.2" stroke="#fff" stroke-width="1.7"/><path d="M3 12h18M12 2.8c2.6 2.4 4 5.7 4 9.2s-1.4 6.8-4 9.2c-2.6-2.4-4-5.7-4-9.2s1.4-6.8 4-9.2Z" stroke="#fff" stroke-width="1.7"/></svg>`;
const A4_AI_S = `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="13" rx="3" stroke="#16221c" stroke-width="1.7"/><path d="M8.4 14V9.6h.05L10 14M8.4 11.8h1.6M14 9.6V14" stroke="#16221c" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M9 17.5l-1.2 2M15 17.5l1.2 2" stroke="#16221c" stroke-width="1.7" stroke-linecap="round"/></svg>`;
const A4_WM_S = `<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M27 5C13.5 4 5 11 5 22.5c0 2 .3 3.8.9 5.4 2-7.7 6.8-13.4 14.6-16.6C13.8 15 9 20.6 7.6 28.4 9.7 29.4 12 30 14.5 30 23 30 29 23.7 29 13.5 29 10.6 28.6 7.4 27 5Z" fill="#143d2c"/><path d="M19 2c-3 1.4-5 3.7-5.8 6.8 2.6-1.2 5.3-1 7.8.4C20.4 6 20 3.9 19 2Z" fill="#143d2c"/></svg>`;

function a4Inner(r: Report, owner: DocOwner): string {
  const d = r.doc;
  const dmy = fmtDMY(r.date);
  const collected = `${dmy} ${d.collectedT}`;
  const reported = `${dmy} ${d.reportedT}`;
  const received = d.kind === "lab" ? collected : "";
  const rows: [string, string, string, string][] = [
    ["Visit ID", d.visitId, "UHID/MR No", r.mrn],
    ["Patient Name", owner.formal, "Client Code", CLIENT.clientCode],
    ["Age/Gender", owner.ageGender, "Barcode", d.barcode],
    ["Ref Doctor", d.refDoctor, "Collected Date", collected],
    ["Client Add", CLIENT.clientAdd, "Registration Date", collected],
    ["Hospital Name", CLIENT.hospitalName, "Received Date", received],
    ["Client Name", CLIENT.clientName, "Reported Date", reported],
    ["Sample Type", d.sampleType, "", ""],
  ];
  const patient = rows.map((row) => `<tr><td class="k">${escHtml(row[0])}</td><td class="v">${escHtml(row[1])}</td><td class="k">${escHtml(row[2])}</td><td class="v">${escHtml(row[3])}</td></tr>`).join("");
  const findings = d.kind === "narrative"
    ? `<div class="a4-find">${d.findings!.map((f) => `<p>${f.label ? `<b>${escHtml(f.label)}: </b>` : ""}${escHtml(f.text)}</p>`).join("")}</div>`
    : `<table class="a4-table"><thead><tr><th>Investigation</th><th>Result</th><th>Unit</th><th>Reference Range</th></tr></thead><tbody>${r.metrics.map((m) => `<tr><td>${escHtml(m.label)}</td><td class="res">${escHtml(m.value)}${m.status !== "optimal" ? `<span class="a4-flag${m.status === "low" ? " low" : m.status === "borderline" ? " bord" : ""}">${escHtml(STATUS_FLAG[m.status])}</span>` : ""}</td><td>${escHtml(m.unit || "—")}</td><td>${escHtml(m.range)}</td></tr>`).join("")}</tbody></table>`;
  const impression = d.impression.map((t) => `<li>${escHtml(t)}</li>`).join("");
  const signLines = d.approvedBy.lines.map((l) => `<div class="a4-sign-line">${escHtml(l)}</div>`).join("");
  return `<div class="a4-head"><div class="a4-logo">${A4_LEAF_S}<span class="a4-logo-txt">Mr.&nbsp;<span class="a4-badge">y</span>oda</span></div><div class="a4-site">${A4_GLOBE_S}mryoda.com</div></div>`
    + `<div class="a4-body">`
    + `<div class="a4-sec"><span class="a4-pill">PATIENT DETAILS</span><span class="a4-rule"></span></div>`
    + `<table class="a4-grid"><tbody>${patient}</tbody></table>`
    + `<div class="a4-dept"><span class="a4-rule"></span><span class="a4-dept-pill">${escHtml(d.department)}</span><span class="a4-rule"></span></div>`
    + `<div class="a4-test"><svg class="a4-bracket" viewBox="0 0 34 30" fill="none" aria-hidden="true"><path d="M6 2v18a6 6 0 0 0 6 6h18" stroke="#46b94f" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="a4-test-title">${escHtml(d.testTitle)}</span></div>`
    + `<div class="a4-sec"><span class="a4-pill">FINDINGS</span><span class="a4-rule"></span></div>`
    + `<div class="a4-main"><div class="a4-watermark" aria-hidden="true">${A4_WM_S}</div>${findings}<div class="a4-imp"><div class="a4-sec"><span class="a4-pill">IMPRESSION</span><span class="a4-rule"></span></div><ul>${impression}</ul></div></div>`
    + `<div class="a4-end">*** End Of Report ***</div>`
    + `<div class="a4-corr">Suggested clinical correlation &amp; follow-up</div>`
    + `<div class="a4-sign"><div class="a4-sign-col"><div class="a4-sign-by">Analyzed by</div><div class="a4-sign-name">${escHtml(d.analyzedBy)}</div></div><div class="a4-sign-col r"><div class="a4-sign-by">Approved by</div><svg class="a4-sign-sig" viewBox="0 0 120 34" fill="none" aria-hidden="true"><path d="M4 24c8-14 14-16 16-8s-2 16 4 14 10-18 16-16-2 18 6 16 14-14 20-10 18 12 24 6" stroke="#3a4a8c" stroke-width="1.6" stroke-linecap="round" fill="none"/></svg><div class="a4-sign-name">${escHtml(d.approvedBy.name)}</div>${signLines}</div></div>`
    + `</div>`
    + `<div class="a4-foot"><div class="a4-foot-brand">INDIA&#39;S HEALTH, REIMAGINED BY ${A4_AI_S}</div><div class="a4-foot-mid">Lal Bungalow add on, Ameerpet, Hyderabad - 500016<br/><b>www.mryoda.com</b></div><div class="a4-foot-r">talktome@mryoda.com<br/>+91 9135353535</div></div>`
    + `<div class="a4-page">Page 1 of 1</div>`;
}
const a4DocHtml = (r: Report, owner: DocOwner) => buildDownloadHtml(`<div class="a4">${a4Inner(r, owner)}</div>`, `${r.doc.testTitle} — ${owner.formal}`);

/* ---- reports for booked tests (orders page) ----
   A test delivered on an order gets the same signed A4 document as the library. Demo
   values come from the matching library report when there is one (CBC, lipids, thyroid,
   vitamins, kidney, liver, HbA1c, iron); anything else is issued as an all-clear. */
export type OrderReportInput = {
  orderId: string;
  testName: string;
  memberName: string;
  sample: string;
  collectedMs: number;
  reportedMs: number;
};
const normName = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const TEMPLATE_ALIASES: Record<string, string> = {
  "complete blood count cbc": "complete blood count",
  "lipid panel": "lipid profile",
  "thyroid panel tsh": "thyroid profile",
  "full thyroid panel": "thyroid profile",
  "vitamin d 25 oh": "vitamin d",
  "vitamin b12": "vitamin d b12",
  "iron ferritin": "iron studies",
};
const LAB_TEMPLATES: Report[] = DATA.comparative.filter((r) => r.doc.kind === "lab");
const templateFor = (testName: string): Report | undefined => {
  const n = TEMPLATE_ALIASES[normName(testName)] ?? normName(testName);
  return LAB_TEMPLATES.find((r) => normName(r.title) === n)
    ?? LAB_TEMPLATES.find((r) => normName(r.title).startsWith(n) || n.startsWith(normName(r.title)));
};
const ownerFor = (memberName: string): DocOwner & { id?: string } => {
  const n = memberName.trim().toLowerCase();
  const f = FAMILY.find((m) => m.name.toLowerCase() === n) ?? (n === "shali" || n === "shalini" ? FAMILY[0] : undefined);
  return f ?? { name: memberName, formal: memberName.toUpperCase(), ageGender: "—" };
};
/* "08 Jul 2026" — the template parses this via MON, so the month is always the 3-letter key */
const MON3 = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const dateLabel = (ms: number) => { const d = new Date(ms); return `${String(d.getDate()).padStart(2, "0")} ${MON3[d.getMonth()]} ${d.getFullYear()}`; };
const timeLabel = (ms: number) => new Date(ms).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });         // "07:09 PM"
/* a stable pseudo record number for members outside the demo family */
const mrnFor = (name: string) => `YOD.${String(Math.abs([...name].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7)) % 10000000).padStart(10, "0")}`;

export function orderReportTitle(i: OrderReportInput): string {
  return `${slug(i.testName)}-${slug(ownerFor(i.memberName).name)}-${slug(dateLabel(i.reportedMs))}`;
}
/* save a booked test's approved report as a self-contained HTML document */
export function downloadOrderReport(i: OrderReportInput) {
  downloadBlob(new Blob([orderReportHtml(i)], { type: "text/html;charset=utf-8" }), `${orderReportTitle(i)}.html`);
}
export function orderReportHtml(i: OrderReportInput): string {
  const owner = ownerFor(i.memberName);
  const tpl = templateFor(i.testName);
  const dept = tpl?.dept ?? "Biochemistry";
  const metrics: Metric[] = tpl?.metrics ?? [{ label: i.testName, value: "Within range", unit: "", status: "optimal", range: "Reference range" }];
  const impression = tpl?.doc.impression ?? ["All tested parameters are within the reference range.", "No further action needed; repeat as advised by your doctor."];
  const code = i.orderId.replace(/\W/g, "").toUpperCase();
  const r: Report = {
    id: i.orderId, owner: owner.id ?? "guest", mrn: owner.id ? MRN[owner.id] : mrnFor(owner.name),
    date: dateLabel(i.reportedMs), title: i.testName, dept, metrics,
    doc: LIPID_DOC({
      testTitle: i.testName.toUpperCase(), department: `DEPARTMENT OF ${dept.toUpperCase()}`,
      visitId: `YOD${code}`, barcode: code.replace(/\D/g, "").padEnd(7, "0").slice(0, 8),
      refDoctor: "Dr. K. SRINIVAS - YODA CLINIC", sampleType: i.sample || "Serum",
      collectedT: timeLabel(i.collectedMs), reportedT: timeLabel(i.reportedMs), impression,
    }),
  };
  return a4DocHtml(r, owner);
}

function A4Report({ r, owner }: { r: Report; owner: Member }) {
  const d = r.doc;
  const dmy = fmtDMY(r.date);
  const collected = `${dmy} ${d.collectedT}`;
  const reported = `${dmy} ${d.reportedT}`;
  const received = d.kind === "lab" ? collected : "";
  const rows: [string, string, string, string][] = [
    ["Visit ID", d.visitId, "UHID/MR No", r.mrn],
    ["Patient Name", owner.formal, "Client Code", CLIENT.clientCode],
    ["Age/Gender", owner.ageGender, "Barcode", d.barcode],
    ["Ref Doctor", d.refDoctor, "Collected Date", collected],
    ["Client Add", CLIENT.clientAdd, "Registration Date", collected],
    ["Hospital Name", CLIENT.hospitalName, "Received Date", received],
    ["Client Name", CLIENT.clientName, "Reported Date", reported],
    ["Sample Type", d.sampleType, "", ""],
  ];
  return (
    <div className="a4">
      <div className="a4-head">
        <div className="a4-logo">
          <A4Leaf />
          <span className="a4-logo-txt">Mr.&nbsp;<span className="a4-badge">y</span>oda</span>
        </div>
        <div className="a4-site"><A4Globe />mryoda.com</div>
      </div>

      <div className="a4-body">
        <div className="a4-sec"><span className="a4-pill">PATIENT DETAILS</span><span className="a4-rule" /></div>
        <table className="a4-grid"><tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              <td className="k">{row[0]}</td><td className="v">{row[1]}</td>
              <td className="k">{row[2]}</td><td className="v">{row[3]}</td>
            </tr>
          ))}
        </tbody></table>

        <div className="a4-dept"><span className="a4-rule" /><span className="a4-dept-pill">{d.department}</span><span className="a4-rule" /></div>
        <div className="a4-test">
          <svg className="a4-bracket" viewBox="0 0 34 30" fill="none" aria-hidden="true"><path d="M6 2v18a6 6 0 0 0 6 6h18" stroke="#46b94f" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <span className="a4-test-title">{d.testTitle}</span>
        </div>

        <div className="a4-sec"><span className="a4-pill">FINDINGS</span><span className="a4-rule" /></div>
        <div className="a4-main">
          <div className="a4-watermark" aria-hidden="true"><A4Watermark /></div>
          {d.kind === "narrative" ? (
            <div className="a4-find">
              {d.findings!.map((f, i) => (
                <p key={i}>{f.label && <b>{f.label}: </b>}{f.text}</p>
              ))}
            </div>
          ) : (
            <table className="a4-table"><thead><tr><th>Investigation</th><th>Result</th><th>Unit</th><th>Reference Range</th></tr></thead>
              <tbody>
                {r.metrics.map((m, i) => (
                  <tr key={i}>
                    <td>{m.label}</td>
                    <td className="res">{m.value}{m.status !== "optimal" && <span className={`a4-flag${m.status === "low" ? " low" : m.status === "borderline" ? " bord" : ""}`}>{STATUS_FLAG[m.status]}</span>}</td>
                    <td>{m.unit || "—"}</td>
                    <td>{m.range}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <div className="a4-imp">
            <div className="a4-sec"><span className="a4-pill">IMPRESSION</span><span className="a4-rule" /></div>
            <ul>{d.impression.map((t, i) => <li key={i}>{t}</li>)}</ul>
          </div>
        </div>

        <div className="a4-end">*** End Of Report ***</div>
        <div className="a4-corr">Suggested clinical correlation &amp; follow-up</div>
        <div className="a4-sign">
          <div className="a4-sign-col">
            <div className="a4-sign-by">Analyzed by</div>
            <div className="a4-sign-name">{d.analyzedBy}</div>
          </div>
          <div className="a4-sign-col r">
            <div className="a4-sign-by">Approved by</div>
            <svg className="a4-sign-sig" viewBox="0 0 120 34" fill="none" aria-hidden="true"><path d="M4 24c8-14 14-16 16-8s-2 16 4 14 10-18 16-16-2 18 6 16 14-14 20-10 18 12 24 6" stroke="#3a4a8c" strokeWidth="1.6" strokeLinecap="round" fill="none" /></svg>
            <div className="a4-sign-name">{d.approvedBy.name}</div>
            {d.approvedBy.lines.map((l, i) => <div className="a4-sign-line" key={i}>{l}</div>)}
          </div>
        </div>
      </div>

      <div className="a4-foot">
        <div className="a4-foot-brand">INDIA&apos;S HEALTH, REIMAGINED BY <A4Ai /></div>
        <div className="a4-foot-mid">Lal Bungalow add on, Ameerpet, Hyderabad - 500016<br /><b>www.mryoda.com</b></div>
        <div className="a4-foot-r">talktome@mryoda.com<br />+91 9135353535</div>
      </div>
      <div className="a4-page">Page 1 of 1</div>
    </div>
  );
}

/* ---------------- category gauge ---------------- */
const CAT_ICON: Record<string, React.ReactNode> = {
  compare: <AcIcon name="lab" x={3} y={3} width={18} height={18} strokeWidth={2.4} />,
  scan: <AcIcon name="xray" x={3} y={3} width={18} height={18} strokeWidth={2.4} />,
  dna: <AcIcon name="dna" x={3} y={3} width={18} height={18} strokeWidth={2.4} />,
  upload: <AcIcon name="upload" x={3} y={3} width={18} height={18} strokeWidth={2.4} />,
};
const InfoIc = () => <AcIcon name="info" />;

function ArcGauge({ gauge, iconMap, centerLabel }: { gauge: Gauge; iconMap: Record<string, React.ReactNode>; centerLabel: string }) {
  // play the ring-formation once the page has loaded (after any loader / first paint)
  const [play, setPlay] = useState(false);
  const [settled, setSettled] = useState(false); // after entry: arcs tween on filter change
  useEffect(() => {
    let raf = 0, fired = false;
    // form the ring only once the PageIntro loader has finished dissolving,
    // so the animation isn't hidden behind it (capped as a safety net)
    const go = () => { if (fired) return; fired = true; raf = requestAnimationFrame(() => setPlay(true)); };
    if (document.documentElement.getAttribute("data-intro-done") === "1") go();
    else window.addEventListener("page-intro-done", go, { once: true });
    const cap = window.setTimeout(go, 2200);
    return () => { clearTimeout(cap); window.removeEventListener("page-intro-done", go); if (raf) cancelAnimationFrame(raf); };
  }, []);
  useEffect(() => {
    if (!play) return;
    const t = window.setTimeout(() => setSettled(true), 1500);
    return () => clearTimeout(t);
  }, [play]);
  return (
    <div className={`rp-gauge${play ? " is-playing" : ""}${settled ? " is-settled" : ""}`}>
      <svg className="rp-gauge-svg" viewBox={`0 0 ${gauge.VB} ${gauge.VB}`} aria-hidden="true">
        <g transform={`rotate(-90 ${gauge.CX} ${gauge.CY})`}>
          {gauge.segs.map((s) => (
            <circle
              key={s.key} className="rp-arc" cx={gauge.CX} cy={gauge.CY} r={gauge.R}
              fill="none" stroke={s.color} strokeWidth={gauge.SW} strokeLinecap="round"
              strokeDashoffset={-s.offset}
              style={{ ["--seg" as string]: s.seg, ["--rest" as string]: s.rest, ["--c" as string]: gauge.C, ["--d" as string]: `${0.02 + s.i * 0.1}s` }}
            />
          ))}
        </g>
        {gauge.segs.map((s) => (
          <g key={s.key} transform={`translate(${s.bx} ${s.by})`}>
            <svg className="rp-badge rp-badge-ic" style={{ ["--d" as string]: `${0.4 + s.i * 0.1}s` }} x={-11} y={-11} width={22} height={22} viewBox="0 0 24 24" fill="none">{iconMap[s.icon]}</svg>
          </g>
        ))}
      </svg>
      <div className="rp-gauge-center">
        <span className="rp-gauge-num">{gauge.total}</span>
        <span className="rp-gauge-lbl">{centerLabel} <InfoIc /></span>
      </div>
    </div>
  );
}

export default function ReportsBoard() {
  const { country } = useRegion();
  const [tab, setTab] = useState<TabKey>("comparative");
  const [member, setMember] = useState<string>("all");
  const [period, setPeriod] = useState<PeriodKey>("all");
  const [ddOpen, setDdOpen] = useState(false);
  const [open, setOpen] = useState<Report | null>(null);
  const [copied, setCopied] = useState(false);
  const [stuck, setStuck] = useState(false);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({}); // visit key → rows expanded
  // upload modal
  const [uploadOpen, setUploadOpen] = useState(false);
  const [upFile, setUpFile] = useState<{ name: string; size: number } | null>(null);
  const [upError, setUpError] = useState("");
  const [upDone, setUpDone] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const filtersRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // flip .is-stuck once the filter bar pins at its sticky offset (read live: it follows the site nav height)
  useEffect(() => {
    let raf = 0;
    const measure = () => {
      raf = 0;
      const el = filtersRef.current;
      if (!el) return;
      const stickTop = parseFloat(getComputedStyle(el).top) || 0;
      setStuck(el.getBoundingClientRect().top <= stickTop + 0.5);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(measure); };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true, capture: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll, { capture: true } as EventListenerOptions); window.removeEventListener("resize", onScroll); if (raf) cancelAnimationFrame(raf); };
  }, []);

  // lock scroll + Escape-to-close + focus the close button while the viewer is open
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(null); };
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = prevOverflow; window.removeEventListener("keydown", onKey); };
  }, [open]);

  const openOwner = open ? MEMBER[open.owner] : null;

  const doDownload = () => {
    if (!open || !openOwner) return;
    downloadBlob(new Blob([a4DocHtml(open, openOwner)], { type: "text/html" }), `${slug(open.doc.testTitle)}-${slug(openOwner.formal)}.html`);
  };

  // download a single test as its own file
  const downloadOne = (r: Report) => {
    const o = MEMBER[r.owner];
    downloadBlob(new Blob([a4DocHtml(r, o)], { type: "text/html" }), `${slug(r.title)}-${slug(o.name)}.html`);
  };
  // download every test in a visit as separate files inside one zip
  const downloadVisit = (v: Visit) => {
    const o = MEMBER[v.owner];
    const files = v.tests.map((r) => ({ name: `${slug(r.title)}.html`, text: a4DocHtml(r, o) }));
    downloadBlob(makeZip(files), `reports-${slug(o.name)}-${slug(v.date)}.zip`);
  };

  const doPrint = () => { window.print(); };

  const doShare = async () => {
    if (!open || !openOwner) return;
    const text = `${open.title} for ${openOwner.name} — ${open.date}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: `${open.title} — ${openOwner.name}`, text });
      } else {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1900);
      }
    } catch { /* user dismissed the share sheet — ignore */ }
  };

  // earliest timestamp allowed by the active date preset
  const minT = useMemo(() => {
    if (period === "all") return -Infinity;
    const d = new Date();
    if (period === "year") { d.setMonth(0, 1); d.setHours(0, 0, 0, 0); }
    else if (period === "m6") d.setMonth(d.getMonth() - 6);
    else d.setDate(d.getDate() - 30);
    return d.getTime();
  }, [period]);

  // visible cards: current tab → member → date preset
  const rows = useMemo(() => DATA[tab].filter((r) =>
    (member === "all" || r.owner === member) && toTime(r.date) >= minT
  ), [tab, member, minT]);

  // group reports into visits (one member + one date), newest first
  const visits = useMemo(() => {
    const map = new Map<string, Visit>();
    for (const r of rows) {
      const key = `${r.owner}|${r.date}`;
      const v = map.get(key) ?? { key, owner: r.owner, mrn: r.mrn, date: r.date, tests: [] };
      v.tests.push(r);
      map.set(key, v);
    }
    return [...map.values()].sort((a, b) => toTime(b.date) - toTime(a.date));
  }, [rows]);

  // category pie: how many reports sit in each category (member + date filtered, all categories)
  const gauge = useMemo(() => {
    const counts: Record<string, number> = { comparative: 0, scan: 0, dna: 0, uploads: 0 };
    (Object.keys(DATA) as TabKey[]).forEach((k) => {
      counts[k] = DATA[k].filter((r) => (member === "all" || r.owner === member) && toTime(r.date) >= minT).length;
    });
    return buildGauge(counts, CATEGORY_DEFS);
  }, [member, minT]);

  const hasFilter = member !== "all" || period !== "all";
  const clearFilters = () => { setMember("all"); setPeriod("all"); };

  // ---- upload modal ----
  const openUpload = () => { setUpFile(null); setUpError(""); setUpDone(false); setDragOver(false); setUploadOpen(true); };
  const closeUpload = () => setUploadOpen(false);
  const takeFile = (f: File | undefined | null) => {
    if (!f) return;
    const ext = (f.name.split(".").pop() || "").toLowerCase();
    const okType = UP_TYPES.includes(f.type) || UP_EXT.includes(ext);
    if (!okType) { setUpFile(null); setUpError("Only PDF, JPG or PNG files are supported."); return; }
    if (f.size > UP_MAX_MB * 1024 * 1024) { setUpFile(null); setUpError(`That file is too large — keep it under ${UP_MAX_MB} MB.`); return; }
    setUpError(""); setUpFile({ name: f.name, size: f.size });
  };
  const submitUpload = () => { setUpDone(true); window.setTimeout(closeUpload, 1600); };

  useEffect(() => {
    if (!uploadOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setUploadOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", onKey); };
  }, [uploadOpen]);

  const sel = member === "all" ? null : MEMBER[member];

  return (
    <div className="rp" data-entrance="children">
      {country === "USA" && <p className="set-card mb-5 p-5" role="note"><strong>Sample report layout</strong><br />The reports below contain sample data. Performing location, collection and release times with timezones, and any required lab sign-off must come from the reporting service before a USA report is released.</p>}
      {/* ---- page header ---- */}
      <div className="pg-head">
        <div>
          <h1 className="pg-title">Reports</h1>
          <p className="pg-sub">{TOTAL_REPORTS} files across {TABS.length} categories — shared only with the family you choose.</p>
        </div>
        <div className="pg-actions">
          <button type="button" className="pg-btn is-primary" onClick={openUpload}>
            <AcIcon name="upload" />
            Upload report
          </button>
        </div>
      </div>

      <div className="rp-grid">
        <div className="rp-main">
          {/* ---- filter toolbar (sticky under the topbar) ---- */}
          <div ref={filtersRef} className={`rp-filters${stuck ? " is-stuck" : ""}`}>
            <div className="rp-dd">
              <button type="button" className="rp-dd-btn" aria-haspopup="listbox" aria-expanded={ddOpen} onClick={() => setDdOpen((o) => !o)}>
                {sel ? <span className={`rp-dd-ava tone-${sel.tone}`}>{sel.initials}</span> : <span className="rp-dd-ava rp-dd-all"><UsersIc /></span>}
                <span className="rp-dd-name">{sel ? sel.name : "All members"}</span>
                <span className="rp-dd-chev"><ChevIc /></span>
              </button>
              {ddOpen && (
                <>
                  <button className="rp-dd-scrim" aria-hidden="true" tabIndex={-1} onClick={() => setDdOpen(false)} />
                  <ul className="rp-dd-menu" role="listbox">
                    <li><button type="button" className={`rp-dd-item${member === "all" ? " is-on" : ""}`} onClick={() => { setMember("all"); setDdOpen(false); }}><span className="rp-dd-ava rp-dd-all"><UsersIc /></span>All members</button></li>
                    {FAMILY.map((f) => (
                      <li key={f.id}><button type="button" className={`rp-dd-item${member === f.id ? " is-on" : ""}`} onClick={() => { setMember(f.id); setDdOpen(false); }}><span className={`rp-dd-ava tone-${f.tone}`}>{f.initials}</span>{f.name}</button></li>
                    ))}
                  </ul>
                </>
              )}
            </div>

            {/* category switcher: the only way to reach Scans / DNA / Uploads, so it lives in the bar (40px segmented, like the period group) */}
            <div className="rp-period rp-tabs" role="tablist" aria-label="Report categories">
              {TABS.map((t) => (
                <button
                  key={t.key}
                  type="button"
                  role="tab"
                  className={`rp-period-btn rp-tab${tab === t.key ? " is-on" : ""}`}
                  aria-selected={tab === t.key}
                  onClick={() => setTab(t.key)}
                >
                  {t.name}
                </button>
              ))}
            </div>

            <div className="rp-period" role="group" aria-label="Date range">
              {PERIODS.map((p) => (
                <button
                  key={p.key}
                  type="button"
                  className={`rp-period-btn${period === p.key ? " is-on" : ""}`}
                  aria-pressed={period === p.key}
                  onClick={() => setPeriod(p.key)}
                >
                  {p.label}
                </button>
              ))}
            </div>

            {hasFilter && <button type="button" className="rp-clear" onClick={clearFilters}>Clear</button>}
            <span className="rp-count">{rows.length} {rows.length === 1 ? "report" : "reports"}</span>
          </div>

          {/* ---- visit cards (one member + one date) ---- */}
          {visits.length === 0 ? (
            <p className="dp-logged-empty">No reports match these filters. Try a different member or date range.</p>
          ) : visits.map((v) => {
            const o = MEMBER[v.owner];
            const n = v.tests.length;
            const collapsed = n >= COLLAPSE_AT && !expanded[v.key];
            const shown = collapsed ? v.tests.slice(0, 3) : v.tests;
            return (
              <article className="rp-rcard rp-visit" key={v.key}>
                <div className="rp-visit-head">
                  <span className={`rp-ava tone-${o.tone}`} aria-hidden="true">{o.avatar ? <img className="rp-ava-img" src={o.avatar} alt="" /> : o.initials}</span>
                  <div className="rp-rcard-id">
                    <h3 className="rp-rcard-name">{o.name}</h3>
                    <div className="rp-rcard-meta">
                      <span className="rp-mrn">ID:{v.mrn}</span>
                      <span className="rp-date"><CalIc />{v.date}</span>
                      <span className="rp-vcount"><strong>{n}</strong> {n === 1 ? "test" : "tests"}</span>
                    </div>
                  </div>
                  <button type="button" className="rp-dlall rp-green" onClick={() => downloadVisit(v)}>
                    <DlIc />Download all
                  </button>
                </div>

                <ul className="rp-tests">
                  {shown.map((r) => (
                    <li className="rp-test" key={r.id}>
                      <button type="button" className="rp-test-hit" aria-label={`Open ${r.title}`} onClick={() => { setCopied(false); setOpen(r); }}>
                        <span className="rp-file-thumb rp-file-thumb--sm" aria-hidden="true"><FileIc /><span className="rp-file-ext">PDF</span></span>
                        <span className="rp-test-meta">
                          <span className="rp-file-name">{r.title}</span>
                          <span className="rp-file-sub">{r.dept} · {fileSize(r.id, r.title)}</span>
                        </span>
                      </button>
                      <button type="button" className="rp-test-dl" aria-label={`Download ${r.title}`} title="Download this report" onClick={() => downloadOne(r)}><DlIc /></button>
                      {country === "India" && <a href={doctorListingHref(demoSpecialtyForReport(r))} onClick={() => rememberCareReportReferral(r)} className="rp-specialty-link" aria-label={`Browse ${demoSpecialtyForReport(r)} doctors for ${r.title}`}>{demoSpecialtyForReport(r)}</a>}
                    </li>
                  ))}
                </ul>

                {n >= COLLAPSE_AT && (
                  <button type="button" className="rp-showall" onClick={() => setExpanded((e) => ({ ...e, [v.key]: !e[v.key] }))}>
                    {expanded[v.key] ? "Show less" : `Show all (${n} tests)`}
                  </button>
                )}
              </article>
            );
          })}
        </div>

        {/* ---- right: marker-status gauge + weekly insight ---- */}
        <aside className="rp-side">
          <section className="rp-panel">
            <h3 className="rp-panel-title">Reports by category</h3>
            <ArcGauge gauge={gauge} iconMap={CAT_ICON} centerLabel="reports" />
            <ul className="rp-legend">
              {CATEGORY_DEFS.map((d) => (
                <li className={`rp-legend-row${gauge.counts[d.key] === 0 ? " is-zero" : ""}`} key={d.key}>
                  <span className="rp-legend-dot" style={{ background: d.color }} aria-hidden="true" />
                  <span className="rp-legend-name">{d.name}</span>
                  <span className="rp-legend-n">{gauge.counts[d.key]}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="rp-insight rp-insight--pink">
            <span className="rp-insight-ic" aria-hidden="true"><LockIc /></span>
            <span className="rp-insight-eyebrow">Private &amp; secure</span>
            <p className="rp-insight-text">Every file is encrypted and shared only with the family members you choose.</p>
          </section>
        </aside>
      </div>

      {/* ---- report viewer — full A4 document ---- */}
      {open && openOwner && (
        <div className="rv-overlay" onClick={() => setOpen(null)}>
          <div className="rv-scrim" aria-hidden="true" />
          <style dangerouslySetInnerHTML={{ __html: A4_CSS }} />
          <div className="rv-sheet" role="dialog" aria-modal="true" aria-label={`${open.doc.testTitle} report`} onClick={(e) => e.stopPropagation()}>
            <div className="rv-bar">
              <div className="rv-bar-id">
                <span className="rv-bar-title">{open.doc.testTitle}</span>
                <span className="rv-bar-sub">{openOwner.formal} · {fmtDMY(open.date)}</span>
              </div>
              <div className="rv-actions">
                <button type="button" className="rv-act" onClick={doShare}>{copied ? <CheckIc /> : <ShareIc />}{copied ? "Copied" : "Share"}</button>
                <button type="button" className="rv-act" onClick={doDownload}><DlIc />Download</button>
                <button type="button" className="rv-act" onClick={doPrint}><PrintIc />Print</button>
                <button type="button" className="rv-close" ref={closeRef} onClick={() => setOpen(null)} aria-label="Close report"><XIc /></button>
              </div>
            </div>
            {country === "India" && <div className="flex flex-wrap items-center gap-2 border-b border-[#dce8dd] bg-[#f4faf3] px-5 py-3 text-xs text-[#173d2c]" role="note">
              <strong className="mr-1">Related specialty</strong>
              <a href={doctorListingHref(demoSpecialtyForReport(open))} onClick={() => rememberCareReportReferral(open)} className="rounded-full border border-[#b9d8bf] bg-white px-3 py-1.5 font-semibold text-[#176b36] hover:bg-[#e9f5e9]">{demoSpecialtyForReport(open)}</a>
              {open.metrics.filter((metric) => metric.status !== "optimal").map((metric, index) => {
                const specialty = demoSpecialtyForMetric(metric.label);
                return <a key={`${metric.label}-${index}`} href={doctorListingHref(specialty)} onClick={() => rememberCareReportReferral(open)} className="rounded-full border border-[#b9d8bf] bg-white px-3 py-1.5 font-semibold text-[#176b36] hover:bg-[#e9f5e9]">{metric.label} → {specialty}</a>;
              })}
            </div>}
            <div className="rv-scroll">
              <A4Report r={open} owner={openOwner} />
            </div>
          </div>
        </div>
      )}

      {/* ---- upload report ---- */}
      {uploadOpen && (
        <div className="rv-overlay" onClick={closeUpload}>
          <div className="rv-scrim" aria-hidden="true" />
          <div className="rp-up" role="dialog" aria-modal="true" aria-labelledby="rp-up-title" onClick={(e) => e.stopPropagation()}>
            <div className="rp-up-head">
              <h2 id="rp-up-title" className="rp-up-title">Upload report</h2>
              <button type="button" className="rv-close" ref={closeRef} onClick={closeUpload} aria-label="Close"><XIc /></button>
            </div>

            {upDone ? (
              <div className="rp-up-done">
                <span className="rp-up-done-ic" aria-hidden="true"><CheckIc /></span>
                <p className="rp-up-done-t">Report uploaded</p>
                <p className="rp-up-done-s">We&apos;ll read the data and add it to your records shortly.</p>
              </div>
            ) : (
              <>
                <label
                  className={`rp-up-zone${dragOver ? " is-drag" : ""}`}
                  onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={(e) => { e.preventDefault(); setDragOver(false); takeFile(e.dataTransfer.files?.[0]); }}
                >
                  <input ref={fileInputRef} type="file" className="rp-up-input" accept={UP_ACCEPT} onChange={(e) => takeFile(e.target.files?.[0])} />
                  <span className="rp-up-zone-ic" aria-hidden="true"><UploadIc /></span>
                  <span className="rp-up-zone-t"><strong>Click to browse</strong> or drag &amp; drop</span>
                  <span className="rp-up-formats">PDF, JPG or PNG · up to {UP_MAX_MB} MB</span>
                </label>

                {upError && <p className="rp-up-error"><AlertIc />{upError}</p>}

                {upFile && (
                  <div className="rp-up-file">
                    <span className="rp-up-file-ic" aria-hidden="true"><FileIc /></span>
                    <span className="rp-up-file-meta">
                      <span className="rp-up-file-name">{upFile.name}</span>
                      <span className="rp-up-file-size">{fmtSize(upFile.size)}</span>
                    </span>
                    <button type="button" className="rp-up-file-x" aria-label="Remove file" onClick={() => { setUpFile(null); setUpError(""); if (fileInputRef.current) fileInputRef.current.value = ""; }}><XIc /></button>
                  </div>
                )}

                <p className="rp-up-note"><LockIc />Only the medical data in your report is read and added to your records — the original file and personal identifiers aren&apos;t stored.</p>

                <div className="rp-up-actions">
                  <button type="button" className="rp-up-cancel" onClick={closeUpload}>Cancel</button>
                  <button type="button" className="btn-primary rp-up-submit" disabled={!upFile} onClick={submitUpload}>Upload report</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
