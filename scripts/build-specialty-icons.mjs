#!/usr/bin/env node
/* Specialty icons for the embedded doctor flow (public/care-flows/app.js).
   The flow is a static iframe page, so it cannot import the site's icon JSON; this copies the
   vendored Material Symbols SVG bodies it needs into app.js between the SPECIALTY-ICONS markers.
   Run: node scripts/build-specialty-icons.mjs   (edit PICK to change an icon) */
import { readFileSync, writeFileSync } from "node:fs";
const read = (n) => JSON.parse(readFileSync(`src/lib/generated/${n}.json`, "utf8"));
const yoda = read("yodaara-material-symbols"), dna = read("dna-disease-material-symbols"), filt = read("shop-filter-material-symbols");
const A = { ...yoda, ...dna };
const PICK = {
  "General Physician": "stethoscope", "Cardiology": "cardiology", "Dermatology": "spa", "Neurology": "neurology",
  "Paediatrics": "family_restroom", "Gynaecology": ["Reproductive"], "Orthopaedics": "orthopedics", "Endocrinology": "endocrinology",
  "Gastroenterology": "gastroenterology", "Ophthalmology": "visibility", "Psychiatry": ["Brain"], "Pulmonology": "pulmonology",
  "ENT": "hearing", "Urology": ["Prostate"], "Nephrology": "nephrology", "Oncology": "oncology", "Rheumatology": "rheumatology",
  "Clinical Nutrition": "nutrition", "Fertility & Reproductive Medicine": ["Pregnancy"], "Haematology": "bloodtype",
  "Hepatology": ["Liver"], "General Surgery": "medication", "Physiotherapy": "directions_run",
};
const out = {};
for (const [name, key] of Object.entries(PICK)) {
  const v = Array.isArray(key) ? filt[key[0]] : A[key];
  if (!v) throw new Error(`no icon ${name} -> ${key}`);
  out[name] = typeof v === "string" ? { v: "0 -960 960 960", b: v } : { v: v.viewBox, b: v.body };
}
const block = `/*SPECIALTY-ICONS*/const specialtyIconSvg=${JSON.stringify(out)};/*END-SPECIALTY-ICONS*/`;
const file = "public/care-flows/app.js";
let s = readFileSync(file, "utf8");
const re = /\/\*SPECIALTY-ICONS\*\/[\s\S]*?\/\*END-SPECIALTY-ICONS\*\//;
s = re.test(s) ? s.replace(re, () => block) : s.replace("const specialtyGlyph=", () => block + "\nconst specialtyGlyph=");
writeFileSync(file, s);
console.log("wrote", Object.keys(out).length, "icons");
