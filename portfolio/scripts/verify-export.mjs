import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";

const OUT = "out";
const basePath = (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(/\/+$/, "");
const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/+$/, "");

const errors = [];
const fail = (message) => errors.push(message);

const required = [
  "index.html",
  "en/index.html",
  "work/index.html",
  "en/work/index.html",
  "404.html",
  "sitemap.xml",
  "robots.txt",
  ".nojekyll",
];

for (const file of required) {
  if (!existsSync(join(OUT, file))) fail(`missing ${OUT}/${file}`);
}

if (!existsSync(join(OUT, "_next", "static"))) {
  fail("missing out/_next/static — Next assets were not exported");
}

function walk(dir) {
  const result = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) result.push(...walk(full));
    else result.push(full);
  }
  return result;
}

const htmlFiles = existsSync(OUT)
  ? walk(OUT).filter((file) => file.endsWith(".html"))
  : [];

if (basePath) {
  const attribute = /\b(?:href|src)="([^"]+)"/g;

  for (const file of htmlFiles) {
    const html = readFileSync(file, "utf8");
    for (const match of html.matchAll(attribute)) {
      const value = match[1];
      if (!value.startsWith("/") || value.startsWith("//")) continue;
      if (value.startsWith("#")) continue;
      if (value === basePath || value.startsWith(`${basePath}/`)) continue;
      fail(
        `${relative(OUT, file)}: root-relative URL without basePath: ${value}`,
      );
    }
  }
}

function readIfExists(path) {
  return existsSync(path) ? readFileSync(path, "utf8") : "";
}

if (siteUrl) {
  for (const file of ["index.html", "en/index.html"]) {
    const html = readIfExists(join(OUT, file));
    if (!html) continue;

    const canonical =
      html.match(/rel="canonical"[^>]*href="([^"]+)"/)?.[1] ??
      html.match(/href="([^"]+)"[^>]*rel="canonical"/)?.[1];

    if (!canonical) {
      fail(`${file}: missing canonical link`);
    } else if (canonical !== siteUrl && !canonical.startsWith(`${siteUrl}/`)) {
      fail(`${file}: canonical does not match siteUrl: ${canonical}`);
    }

    const ogImage = html.match(
      /property="og:image"[^>]*content="([^"]+)"/,
    )?.[1];

    if (ogImage && ogImage !== siteUrl && !ogImage.startsWith(`${siteUrl}/`)) {
      fail(`${file}: og:image does not match siteUrl: ${ogImage}`);
    }
  }

  const sitemap = readIfExists(join(OUT, "sitemap.xml"));
  for (const match of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const loc = match[1];
    if (loc !== siteUrl && !loc.startsWith(`${siteUrl}/`)) {
      fail(`sitemap.xml: URL does not match siteUrl: ${loc}`);
    }
  }
}

if (errors.length > 0) {
  console.error(`✗ Export verification failed (${errors.length}):`);
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}

console.log(
  `✓ Export verified: ${htmlFiles.length} HTML files, basePath="${basePath}", siteUrl="${siteUrl || "(unset)"}"`,
);
