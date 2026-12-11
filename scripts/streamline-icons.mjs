#!/usr/bin/env node
/* Streamline → card icons
   ------------------------------------------------------------------
   Resolves one Streamline icon per card for each set in scripts/streamline-icons.manifest.json
   (the USA "What we test" packages, shown to both regions since 2026-09-16,
   from usa-test-packages.ts, the gene/blood-test metric glyphs on every USA card) through the
   Streamline public API, and writes the cleaned SVG bodies
   to the set's JSON under src/lib/generated/, which the card components render.

   Setup:   put STREAMLINE_API_KEY=... in .env.local (git-ignored). The key never ships to the
            browser: the site is a static export, so icons are fetched here at build time only.
   Run:     npm run icons                   resolve + fetch anything new or changed in the manifest
            npm run icons -- --force         re-fetch every item
            npm run icons -- --dry           show the picks, write nothing
            npm run icons -- --set=<name>    one set only (usa-test-packages | usa-card-metrics | included-benefits)
            (prebuild runs this with --quiet; without a key it leaves the committed JSON as is)
   Tune:    scripts/streamline-icons.manifest.json (family, queries per item, or a pinned hash).

   API:     GET /v1/search/family/{slug}?query=   GET /v1/search/global?productType=icons&style=
            GET /v1/icons/{hash}  (returns inline `svg` on a Pro plan; else /download/svg)
   Docs:    https://docs.streamlinehq.com/reference */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const MANIFEST = join(ROOT, "scripts/streamline-icons.manifest.json");
const API = "https://public-api.streamlinehq.com/v1";

const args = new Set(process.argv.slice(2));
const FORCE = args.has("--force");
const DRY = args.has("--dry");
const QUIET = args.has("--quiet");
const ONLY = [...args].find((a) => a.startsWith("--set="))?.slice(6) ?? null;
const log = (...a) => { if (!QUIET) console.log(...a); };
const warn = (...a) => console.warn(...a);

/* ---- env: Next loads .env.local for the app, a plain node script has to do it itself ---- */
function loadEnv(file) {
  if (!existsSync(file)) return;
  for (const raw of readFileSync(file, "utf8").split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq < 0) continue;
    const k = line.slice(0, eq).trim().replace(/^export\s+/, "");
    let v = line.slice(eq + 1).trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
    if (!(k in process.env)) process.env[k] = v;
  }
}
loadEnv(join(ROOT, ".env.local"));
loadEnv(join(ROOT, ".env"));

const KEY = process.env.STREAMLINE_API_KEY;
const manifest = JSON.parse(readFileSync(MANIFEST, "utf8"));

/* the names a set's cards render from: `list` is fixed in the manifest; otherwise they are read off
   the source file so a new card is picked up automatically, `array` a string-array const (CATS),
   `field` every `name: "..."` in the file */
function readNames({ file, array, field, list }) {
  if (list) return [...new Set(list)];
  const src = readFileSync(join(ROOT, file), "utf8");
  const unq = (m) => m[1].replace(/\\(.)/g, "$1");
  if (array) {
    const m = new RegExp("export const " + array + "[^=]*=\\s*\\[([\\s\\S]*?)\\];").exec(src);
    if (!m) throw new Error(`could not find ${array} in ${file}`);
    return [...m[1].matchAll(/"((?:[^"\\]|\\.)*)"/g)].map(unq);
  }
  if (field) {
    const names = [...src.matchAll(new RegExp("\\b" + field + ':\\s*"((?:[^"\\\\]|\\\\.)*)"', "g"))].map(unq);
    if (!names.length) throw new Error(`no ${field}: "..." entries in ${file}`);
    return [...new Set(names)];
  }
  throw new Error("names needs list, array or field");
}

/* an item with no manifest entry is searched by its own words: "Liver & kidney" → liver kidney, liver, kidney */
function autoQueries(cat) {
  const words = cat.toLowerCase().replace(/['’]s\b/g, "").split(/\s*(?:&|,|\/|\band\b)\s*/).map((s) => s.trim()).filter(Boolean);
  return [...new Set([words.join(" "), ...words])];
}

function specFor(set, cat) {
  const s = set.items?.[cat] ?? {};
  return {
    family: s.family ?? set.family ?? manifest.family,
    style: s.style ?? set.fallbackStyle ?? manifest.fallbackStyle ?? "line",
    queries: s.queries?.length ? s.queries : autoQueries(cat),
    hash: s.hash ?? null,
  };
}

/* ---- API ---- */
async function api(path, asText = false) {
  const res = await fetch(API + path, { headers: { accept: asText ? "image/svg+xml" : "application/json", "x-api-key": KEY } });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`${res.status} ${path}${body ? ` — ${body.slice(0, 200)}` : ""}`);
  }
  return asText ? res.text() : res.json();
}
const enc = encodeURIComponent;
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
/* an exact name match beats the ranking; otherwise Streamline's first result */
function choose(results, q) {
  if (!results?.length) return null;
  return results.find((r) => norm(r.name) === norm(q)) ?? results[0];
}

async function resolve(cat, spec) {
  if (spec.hash) return { hash: spec.hash, via: "pinned" };
  for (const q of spec.queries) {
    const r = await api(`/search/family/${enc(spec.family)}?query=${enc(q)}&limit=10`);
    const hit = choose(r.results, q);
    if (hit) return { ...hit, via: `${spec.family} · "${q}"` };
  }
  for (const q of spec.queries) {
    const r = await api(`/search/global?productType=icons&query=${enc(q)}&style=${enc(spec.style)}&limit=10`);
    const hit = choose(r.results, q);
    if (hit) return { ...hit, via: `global/${spec.style} · "${q}"` };
  }
  return null;
}

/* ---- SVG clean-up: keep the drawing, drop everything the component supplies itself ----
   viewBox is kept (Flex is 14-unit, Ultimate 24-unit); ids go so two cards never collide; every
   painted colour becomes currentColor so the component can recolour it (brand gradient or text
   colour); the stroke-width goes so the component can scale it to the site's hairline. */
function clean(svg) {
  const viewBox = /viewBox="([^"]+)"/.exec(svg)?.[1] ?? "0 0 24 24";
  let body = svg.replace(/^[\s\S]*?<svg\b[^>]*>/, "").replace(/<\/svg>\s*$/, "");
  body = body
    .replace(/<desc\b[\s\S]*?<\/desc>/gi, "")
    .replace(/<title\b[\s\S]*?<\/title>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/\s(?:id|class|data-[\w-]+)="[^"]*"/g, "")
    .replace(/\s(stroke|fill)="(?!none\b|currentColor\b|url\()[^"]*"/gi, ' $1="currentColor"')
    .replace(/\sstroke-width="[^"]*"/gi, "")
    .replace(/>\s+</g, "><")
    .replace(/\s+/g, " ")
    .trim();
  if (!/<(path|circle|rect|ellipse|line|polyline|polygon)\b/i.test(body)) throw new Error("no drawable elements after clean-up");
  return { viewBox, body };
}

async function fetchSvg(hash) {
  const icon = await api(`/icons/${enc(hash)}`);
  let svg = icon.svg;
  if (!svg) svg = await api(`/icons/${enc(hash)}/download/svg?responsive=true&size=24&strokeToFill=false`, true);
  return { icon, svg };
}

/* ---- main ---- */
async function syncSet(name, set) {
  const out = join(ROOT, set.output);
  const existing = existsSync(out) ? JSON.parse(readFileSync(out, "utf8")) : {};
  const names = readNames(set.names);
  log(`${name}: ${names.length} cards → ${set.output}`);
  const next = {};
  let fetched = 0, kept = 0, failed = 0;
  for (const cat of names) {
    const spec = specFor(set, cat);
    const source = JSON.stringify({ family: spec.family, style: spec.style, queries: spec.queries, hash: spec.hash });
    const prev = existing[cat];
    if (prev && prev.source === source && !FORCE) {
      next[cat] = prev;
      kept++;
      log(`  = ${cat.padEnd(30)} ${prev.name} (${prev.family}) — unchanged`);
      continue;
    }
    try {
      const pick = await resolve(cat, spec);
      if (!pick) {
        failed++;
        warn(`  ! ${cat.padEnd(30)} no result for ${spec.queries.map((q) => `"${q}"`).join(", ")}${prev ? " — keeping previous icon" : " — card keeps its built-in glyph"}`);
        if (prev) next[cat] = prev;
        continue;
      }
      if (DRY) {
        log(`  ~ ${cat.padEnd(30)} ${pick.name ?? pick.hash} (${pick.familySlug ?? "?"}) via ${pick.via}`);
        continue;
      }
      const { icon, svg } = await fetchSvg(pick.hash);
      const { viewBox, body } = clean(svg);
      next[cat] = { hash: icon.hash, name: icon.name, family: icon.familySlug, viewBox, body, webUrl: icon.webUrl, source };
      fetched++;
      log(`  + ${cat.padEnd(30)} ${icon.name} (${icon.familySlug}) via ${pick.via}`);
    } catch (e) {
      failed++;
      warn(`  ! ${cat.padEnd(30)} ${e.message}${prev ? " — keeping previous icon" : ""}`);
      if (prev) next[cat] = prev;
    }
  }
  for (const cat of Object.keys(set.items ?? {})) if (!names.includes(cat)) warn(`  ? ${name}: manifest names "${cat}", which is not in ${set.names.file ?? "its list"}`);
  if (DRY) return;
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, JSON.stringify(next, null, 2) + "\n");
  log(`  → ${fetched} fetched, ${kept} unchanged, ${failed} failed`);
  if (failed && !Object.keys(next).length) process.exitCode = 1;
}

async function main() {
  const sets = Object.entries(manifest.sets ?? {}).filter(([n]) => !ONLY || n === ONLY);
  if (!sets.length) throw new Error(ONLY ? `no set "${ONLY}" in the manifest` : "no sets in the manifest");
  if (!KEY) {
    const have = sets.filter(([, set]) => existsSync(join(ROOT, set.output))).length;
    warn(`streamline-icons: STREAMLINE_API_KEY not set — ${have ? `keeping the committed icons for ${have} set${have === 1 ? "" : "s"}` : "no icons generated; cards fall back to the built-in glyphs"}.`);
    return;
  }
  for (const [name, set] of sets) await syncSet(name, set);
}

main().catch((e) => {
  console.error("streamline-icons:", e.message);
  process.exitCode = 1;
});
