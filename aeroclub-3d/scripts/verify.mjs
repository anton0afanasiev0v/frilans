import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");
const DIST = join(ROOT, "dist");
const errors = [];
const fail = (m) => errors.push(m);
const read = (p) => readFileSync(resolve(ROOT, p), "utf8");

// 1. Required build output
const required = [
  "dist/index.html",
  "dist/prices.html",
  "dist/certificates.html",
  "dist/i18n.js",
  "dist/styles.css",
  "dist/flight-pages.css",
  "dist/img/cert-13.jpg",
  "dist/img/photos/hero.jpg",
  "dist/img/photos/landing.jpg",
];
for (const file of required) if (!existsSync(join(ROOT, file))) fail(`missing ${file}`);

// 2. Built index is self-contained under a sub-path (relative URLs only)
const html = read("dist/index.html");
if (/\b(?:src|href)="\/(?!\/)/.test(html)) fail("dist/index.html contains a root-absolute URL (breaks GitHub Pages basePath)");
if (!/type="module"[^>]*src="\.\/assets\//.test(html)) fail("dist/index.html does not reference a relative module bundle");
if (!/rel="stylesheet"[^>]*href="\.\/assets\//.test(html)) fail("dist/index.html does not reference a relative stylesheet bundle");

// 3. Every data-t key used in index.html exists in src/i18n-extra.ts (all 3 languages)
const i18nExtra = read("src/i18n-extra.ts");
const extraKeys = new Set([...i18nExtra.matchAll(/^\s{2}([a-zA-Z0-9_]+):\s*\{/gm)].map((m) => m[1]));
const usedT = new Set([...html.matchAll(/data-t="([^"]+)"/g)].map((m) => m[1]));
for (const key of usedT) if (!extraKeys.has(key)) fail(`index.html uses data-t="${key}" with no dictionary entry`);
for (const key of extraKeys) {
  const start = i18nExtra.indexOf(`  ${key}: {`);
  const block = i18nExtra.slice(start, start + 1600);
  for (const lang of ["ru", "en", "zh"]) {
    if (!new RegExp(`\\b${lang}:`).test(block.slice(0, block.indexOf("},") + 1))) fail(`i18n-extra key ${key} has no ${lang} translation`);
  }
}

// 4. Every data-i18n key exists in public/i18n.js
const legacy = read("public/i18n.js");
const legacyKeys = new Set([...legacy.matchAll(/^\s{2}([a-zA-Z0-9_]+):\s*[{'"]/gm)].map((m) => m[1]));
const usedLegacy = new Set([
  ...[...html.matchAll(/data-i18n="([^"]+)"/g)].map((m) => m[1]),
  ...[...read("src/main.ts").matchAll(/T\(["'`]([a-z0-9_]+)["'`]/g)].map((m) => m[1]),
]);
for (const key of usedLegacy) {
  if (extraKeys.has(key)) continue;
  if (!legacyKeys.has(key)) fail(`i18n key "${key}" not found in public/i18n.js or src/i18n-extra.ts`);
}

// 5. Static pages: reskin linked, no stale anchors to old index sections
for (const page of ["prices.html", "certificates.html"]) {
  const src = read(`public/${page}`);
  if (!src.includes("flight-pages.css")) fail(`${page} is missing flight-pages.css`);
  if (src.includes("index.html#booking") || src.includes("index.html#conditions")) fail(`${page} links to a section that does not exist on the 3D page`);
  if (!src.includes("i18n.js")) fail(`${page} is missing i18n.js`);
}

// 6. Bundle size budget (gzip estimate of the JS bundle)
const assetsDir = join(DIST, "assets");
let jsFile = "";
try {
  for (const f of readdirSync(assetsDir)) {
    if (f.endsWith(".js") && f.startsWith("index-")) jsFile = join(assetsDir, f);
  }
} catch {
  /* ignore */
}
if (!jsFile) fail("no built JS bundle found in dist/assets");
else {
  const bytes = statSync(jsFile).size;
  if (bytes > 900 * 1024) fail(`JS bundle too large: ${(bytes / 1024).toFixed(0)} KB`);
  console.log(`JS bundle: ${(bytes / 1024).toFixed(0)} KB (${jsFile.split("/").pop()})`);
}

if (errors.length) {
  console.error("VERIFY FAILED:\n" + errors.map((e) => " - " + e).join("\n"));
  process.exit(1);
}
console.log(`VERIFY OK — ${required.length} files, ${usedT.size} custom i18n keys, ${usedLegacy.size} legacy keys checked`);
