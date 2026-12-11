/* IconScout → Lottie animated icons
   ------------------------------------------------------------------
   Resolves one Lottie per card for each set in scripts/iconscout-lottie.manifest.json (the India
   "What we test" categories from CATS in shop-data.ts, the USA "What we test" packages from
   usa-test-packages.ts) through the IconScout API, downloads the Lottie JSON to the set's folder
   under public/lottie/iconscout/ and writes the set's index (src/lib/generated/*-lottie.json: src,
   name, uuid, size, frames, page, license) that the card components read. Files are fetched here at
   build time only; no key ships to the browser.

   Setup:   .env.local (git-ignored):  ICONSCOUT_CLIENT_ID=...       search + item details
                                       ICONSCOUT_CLIENT_SECRET=...   needed to download
            Without the secret a file already in the folder (dropped by hand or via the IconScout
            MCP) is still adopted into the index, provided its card pins a `uuid`.
   Run:     npm run lottie                   fetch anything new or changed in the manifest
            npm run lottie -- --force         re-fetch everything
            npm run lottie -- --dry           print the picks (with preview links), write nothing
            npm run lottie -- --set=<name>    one set only
            (prebuild runs this with --quiet; without keys it leaves the committed files as is)

   API (v2; this Client-ID is not accepted by /v3):
            GET  https://api.iconscout.com/v2/search?query=&product_type=item&asset=lottie&price=&sort=&per_page=
            GET  https://api.iconscout.com/v2/items/{uuid}
            POST https://api.iconscout.com/v2/items/{uuid}/api-download?format=json  → signed CDN URL
   Docs:    https://api-docs.iconscout.com/ */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const MANIFEST = join(ROOT, "scripts/iconscout-lottie.manifest.json");
const API = "https://api.iconscout.com/v2";

const args = new Set(process.argv.slice(2));
const FORCE = args.has("--force");
const DRY = args.has("--dry");
const QUIET = args.has("--quiet");
const ONLY = [...args].find((a) => a.startsWith("--set="))?.slice(6) ?? null;
const log = (...a) => { if (!QUIET) console.log(...a); };
const warn = (...a) => console.warn(...a);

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
const ID = process.env.ICONSCOUT_CLIENT_ID;
const SECRET = process.env.ICONSCOUT_CLIENT_SECRET;

const manifest = JSON.parse(readFileSync(MANIFEST, "utf8"));

/* the names a set's cards render from: a fixed `list`, or read off the source file so a new card is
   picked up automatically (`array`: a string-array const, `field`: every `name: "..."` in it) */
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
/* "Women's health" → womens-health, "Gut & Immune / IBD" → gut-immune-ibd */
const slugify = (name) => name.toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
/* a card with no manifest entry is searched by its own words */
const autoQuery = (name) => name.toLowerCase().replace(/['’]s\b/g, "").replace(/\s*(?:&|,|\/|\band\b)\s*/g, " ").replace(/\s+/g, " ").trim();

/* ---- API ---- */
async function api(path, { method = "GET", secret = false } = {}) {
  const headers = { accept: "application/json", "Client-ID": ID };
  if (secret) headers["Client-Secret"] = SECRET;
  const res = await fetch(API + path, { method, headers });
  const text = await res.text();
  let json;
  try { json = JSON.parse(text); } catch { json = null; }
  if (!res.ok || (json && json.message && !json.response)) {
    throw new Error(`${res.status} ${method} ${path} — ${json?.message ?? text.slice(0, 200)}`);
  }
  return json;
}
const enc = encodeURIComponent;
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

async function search(query, price, sort) {
  const j = await api(`/search?query=${enc(query)}&product_type=item&asset=lottie&price=${enc(price)}&sort=${enc(sort)}&per_page=10`);
  return j.response?.items?.data ?? [];
}
function choose(items, q) {
  if (!items.length) return null;
  return items.find((i) => norm(i.name) === norm(q)) ?? items[0];
}
async function item(uuid) {
  const j = await api(`/items/${enc(uuid)}`);
  return j.response?.item ?? j.response ?? null;
}
/* the download call answers with a signed CDN URL; its exact nesting is not documented, so take
   the first http(s) URL in the payload that is not a preview image */
function findUrl(o) {
  const found = [];
  const walk = (v) => {
    if (typeof v === "string") { if (/^https?:\/\//.test(v)) found.push(v); return; }
    if (v && typeof v === "object") for (const k in v) walk(v[k]);
  };
  walk(o);
  return found.find((u) => /\.json(\?|$)/i.test(u)) ?? found.find((u) => !/\.(png|jpe?g|gif|mp4|webp)(\?|$)/i.test(u)) ?? found[0] ?? null;
}
async function download(uuid) {
  const j = await api(`/items/${enc(uuid)}/api-download?format=json`, { method: "POST", secret: true });
  const url = findUrl(j);
  if (!url) throw new Error(`download answered without a URL: ${JSON.stringify(j).slice(0, 200)}`);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} fetching ${url}`);
  const data = await res.json();
  if (!data || !Array.isArray(data.layers) || typeof data.op !== "number") throw new Error("downloaded file is not a Lottie animation");
  return data;
}

const meta = (it) => ({
  uuid: it.uuid,
  name: it.name,
  price: it.price,
  width: it.width,
  height: it.height,
  frames: Math.round(it.additional_informations?.total_frames ?? 0),
  fps: Math.round(it.additional_informations?.frame_rate ?? 0),
  preview: it.urls?.thumb ?? it.urls?.preview_image ?? null,
  page: `https://iconscout.com/lottie/${it.slug ?? it.uuid}`,
  license: it.licenses?.[0]?.name ?? null,
});

async function syncSet(setName, set) {
  const outDir = join(ROOT, set.output);
  const indexFile = join(ROOT, set.index);
  const existing = existsSync(indexFile) ? JSON.parse(readFileSync(indexFile, "utf8")) : {};
  const names = readNames(set.names);
  log(`${setName}: ${names.length} cards → ${set.output}/`);
  const next = {};
  let fetched = 0, kept = 0, adopted = 0, failed = 0, pending = 0;
  for (const card of names) {
    const spec = set.items?.[card] ?? {};
    const price = spec.price ?? set.price ?? manifest.price ?? "all";
    const sort = spec.sort ?? set.sort ?? manifest.sort ?? "relevant";
    const query = spec.query ?? (spec.uuid ? null : autoQuery(card));
    const source = JSON.stringify({ query, uuid: spec.uuid ?? null, price, sort });
    const slug = slugify(card);
    const file = join(outDir, `${slug}.json`);
    const src = `/${set.output.replace(/^public\//, "")}/${slug}.json`;
    const prev = existing[card];
    if (prev && prev.source === source && existsSync(file) && !FORCE) {
      next[card] = prev;
      kept++;
      log(`  = ${card.padEnd(30)} ${prev.name} — unchanged`);
      continue;
    }
    try {
      let it = null;
      if (spec.uuid) it = await item(spec.uuid);
      else if (query) it = choose(await search(query, price, sort), query);
      if (!it) {
        failed++;
        warn(`  ! ${card.padEnd(30)} no result for "${query ?? spec.uuid}"${prev ? " — keeping previous file" : ""}`);
        if (prev) next[card] = prev;
        continue;
      }
      const m = meta(it);
      const priceLabel = m.price === 0 ? "free" : `$${m.price}`;
      if (DRY) {
        pending++;
        log(`  ~ ${card.padEnd(30)} ${m.name} (${priceLabel}, ${m.frames} fr @ ${m.fps} fps) ${m.page}`);
        continue;
      }
      /* a file already there (hand-dropped or via the IconScout MCP) for a pinned uuid: index it, no download */
      if (spec.uuid && existsSync(file) && (!SECRET || !FORCE)) {
        const data = JSON.parse(readFileSync(file, "utf8"));
        if (!Array.isArray(data.layers)) throw new Error(`${file} is not a Lottie animation`);
        next[card] = { ...m, src, bytes: Buffer.byteLength(JSON.stringify(data)), source };
        adopted++;
        log(`  ✓ ${card.padEnd(30)} ${m.name} — adopted existing ${set.output}/${slug}.json`);
        continue;
      }
      if (!SECRET) {
        pending++;
        log(`  ~ ${card.padEnd(30)} ${m.name} (${priceLabel}) — awaiting ICONSCOUT_CLIENT_SECRET or a file at ${set.output}/${slug}.json (pin uuid ${it.uuid})`);
        if (prev) next[card] = prev;
        continue;
      }
      const data = await download(it.uuid);
      mkdirSync(outDir, { recursive: true });
      writeFileSync(file, JSON.stringify(data));
      next[card] = { ...m, src, bytes: Buffer.byteLength(JSON.stringify(data)), source };
      fetched++;
      log(`  + ${card.padEnd(30)} ${m.name} (${priceLabel}) → ${set.output}/${slug}.json`);
    } catch (e) {
      failed++;
      warn(`  ! ${card.padEnd(30)} ${e.message}${prev ? " — keeping previous file" : ""}`);
      if (prev) next[card] = prev;
    }
  }
  for (const card of Object.keys(set.items ?? {})) if (!names.includes(card)) warn(`  ? ${setName}: manifest names "${card}", which is not in ${set.names.file ?? "its list"}`);
  if (DRY) return;
  mkdirSync(dirname(indexFile), { recursive: true });
  writeFileSync(indexFile, JSON.stringify(next, null, 2) + "\n");
  log(`  → ${fetched} fetched, ${adopted} adopted, ${kept} unchanged, ${pending} pending, ${failed} failed`);
}

async function main() {
  const sets = Object.entries(manifest.sets ?? {}).filter(([n]) => !ONLY || n === ONLY);
  if (!sets.length) throw new Error(ONLY ? `no set "${ONLY}" in the manifest` : "no sets in the manifest");
  if (!ID) {
    const have = sets.filter(([, set]) => existsSync(join(ROOT, set.index))).length;
    warn(`iconscout-lottie: ICONSCOUT_CLIENT_ID not set — ${have ? `keeping the committed animations for ${have} set${have === 1 ? "" : "s"}` : "nothing generated"}.`);
    return;
  }
  if (!SECRET && !DRY) warn("iconscout-lottie: ICONSCOUT_CLIENT_SECRET not set — nothing new can be downloaded; existing files are adopted, the rest stays pending.");
  for (const [name, set] of sets) await syncSet(name, set);
}

main().catch((e) => {
  console.error("iconscout-lottie:", e.message);
  process.exitCode = 1;
});
