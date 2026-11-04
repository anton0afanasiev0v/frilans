import { mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const BASE = process.env.BASE_URL || "http://localhost:4173";
const CHROME = process.env.CHROME_PATH || "/usr/bin/google-chrome";
const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");

async function save(page, path, options = {}) {
  const target = resolve(root, "public", path);
  await mkdir(dirname(target), { recursive: true });
  await page.screenshot({ path: target, type: "jpeg", quality: 88, ...options });
  console.log("saved", path);
}

const browser = await chromium.launch({
  executablePath: CHROME,
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});

const desktop = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 1,
  reducedMotion: "reduce",
});
const page = await desktop.newPage();

// OG image
await page.setViewportSize({ width: 1200, height: 630 });
await page.goto(`file://${resolve(here, "og-template.html")}`, {
  waitUntil: "networkidle",
});
await page.waitForTimeout(1200);
await save(page, "og/home.jpg");

// Aeroclub
await page.setViewportSize({ width: 1440, height: 900 });
await page.goto(`${BASE}/demos/aeroclub/index.html`, {
  waitUntil: "load",
  timeout: 60000,
});
await page.waitForTimeout(3000);
await save(page, "shots/aeroclub/cover.jpg");

const booking = page.locator("#booking");
if (await booking.count()) {
  await booking.scrollIntoViewIfNeeded();
  await page.waitForTimeout(700);
  await save(page, "shots/aeroclub/booking.jpg");
}

await page.goto(`${BASE}/demos/aeroclub/prices.html`, {
  waitUntil: "load",
  timeout: 60000,
});
await page.waitForTimeout(1500);
await save(page, "shots/aeroclub/prices.jpg");

await page.goto(`${BASE}/demos/aeroclub/certificates.html`, {
  waitUntil: "load",
  timeout: 60000,
});
await page.waitForTimeout(1500);
await save(page, "shots/aeroclub/certificates.jpg");

// EduFlow (separate context so reveal animations can settle)
const eduCtx = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 1,
});
const edu = await eduCtx.newPage();
await edu.goto("https://lp.fpin-projects.ru", {
  waitUntil: "networkidle",
  timeout: 90000,
});
await edu.waitForTimeout(2500);
const cookie = edu.getByRole("button", { name: "Только необходимые" });
if (await cookie.count()) {
  await cookie.click().catch(() => {});
  await edu.waitForTimeout(700);
}
await edu.evaluate(() => window.scrollTo(0, 900));
await edu.waitForTimeout(1400);
await edu.evaluate(() => window.scrollTo(0, 0));
await edu.waitForTimeout(2200);
await save(edu, "shots/eduflow/cover.jpg");

await edu.evaluate(() => window.scrollTo(0, 1450));
await edu.waitForTimeout(1400);
await save(edu, "shots/eduflow/approach.jpg");

await edu.evaluate(() => window.scrollTo(0, 3050));
await edu.waitForTimeout(1400);
await save(edu, "shots/eduflow/product.jpg");

await edu.evaluate(() => window.scrollTo(0, 4400));
await edu.waitForTimeout(1400);
await save(edu, "shots/eduflow/faq.jpg");
await eduCtx.close();

await browser.close();
console.log("done");
