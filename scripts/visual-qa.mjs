import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const base = "http://127.0.0.1:4173/";
const pages = ["index.html", "learn.html", "videos.html", "markets.html", "privacy.html", "disclaimer.html"];
const devices = [
  { name: "desktop", viewport: { width: 1440, height: 1000 } },
  { name: "tablet", viewport: { width: 768, height: 1024 } },
  { name: "mobile", viewport: { width: 390, height: 844 } },
];
const out = "artifacts/visual-qa";
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ headless: true });
const failures = [];

try {
  for (const device of devices) {
    const context = await browser.newContext({ viewport: device.viewport, deviceScaleFactor: 1 });
    for (const file of pages) {
      const page = await context.newPage();
      const pageErrors = [];
      page.on("pageerror", error => pageErrors.push(error.message));
      const response = await page.goto(base + file, { waitUntil: "domcontentloaded", timeout: 45000 });
      await page.waitForTimeout(900);
      if (!response || response.status() !== 200) failures.push(`${device.name}/${file}: HTTP ${response?.status() ?? "no response"}`);
      const audit = await page.evaluate(() => ({
        width: window.innerWidth,
        documentWidth: document.documentElement.scrollWidth,
        bodyWidth: document.body.scrollWidth,
        font: getComputedStyle(document.body).fontFamily,
        background: getComputedStyle(document.body).backgroundColor,
        title: document.title,
        viewport: Boolean(document.querySelector('meta[name="viewport"]')),
      }));
      if (audit.documentWidth > audit.width + 2 || audit.bodyWidth > audit.width + 2) {
        failures.push(`${device.name}/${file}: horizontal overflow (${audit.documentWidth}px document in ${audit.width}px viewport)`);
      }
      if (!audit.font.toLowerCase().includes("times new roman")) failures.push(`${device.name}/${file}: Times New Roman not applied (${audit.font})`);
      if (!audit.viewport) failures.push(`${device.name}/${file}: viewport meta missing`);
      if (pageErrors.length) failures.push(`${device.name}/${file}: browser errors: ${pageErrors.join("; ")}`);
      const shot = path.join(out, `${device.name}-${file.replace(".html", "")}.png`);
      await page.screenshot({ path: shot, fullPage: true, animations: "disabled" });
      console.log(`VISUAL ${device.name} ${file}: ${JSON.stringify(audit)}`);
      await page.close();
    }
    await context.close();
  }
} finally {
  await browser.close();
}

if (failures.length) {
  console.error("Responsive visual QA failed:");
  for (const failure of failures) console.error("- " + failure);
  process.exit(1);
}
console.log(`Responsive visual QA passed: ${pages.length} pages x ${devices.length} viewport sizes. Screenshots saved in ${out}/.`);
