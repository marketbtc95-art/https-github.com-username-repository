import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const base = "http://127.0.0.1:4173/";
const pages = ["index.html", "learn.html", "videos.html", "markets.html", "privacy.html", "disclaimer.html", "explore.html", "indicators.html", "social.html"];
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
      await page.waitForTimeout(500);
      // Scroll through lazy-loaded chart embeds before capturing the page.
      // Trigger lazy-loaded embeds in visit order, then inspect TradingView frames.
      await page.locator('iframe[src*="tradingview.com"]').evaluateAll(async frames => {
        for (const frame of frames) {
          frame.scrollIntoView({ block: 'center' });
          await new Promise(resolve => setTimeout(resolve, 900));
        }
      });
      for (const frame of page.frames()) {
        if (/tradingview\.com/.test(frame.url())) {
          await frame.waitForLoadState('domcontentloaded', { timeout: 12000 }).catch(() => {});
          const frameText = await frame.locator('body').innerText({ timeout: 5000 }).catch(() => '');
          if (/symbol isn.t available here|symbol doesn.t exist|invalid symbol/i.test(frameText)) failures.push(`${device.name}/${file}: TradingView symbol unavailable in ${frame.url()}`);
          await frame.locator('canvas').first().waitFor({ state: 'visible', timeout: 12000 }).catch(() => {});
          const canvasCount = await frame.locator('canvas').count().catch(() => 0);
          if (!canvasCount && !/symbol isn.t available here|symbol doesn.t exist|invalid symbol/i.test(frameText)) failures.push(`${device.name}/${file}: TradingView chart did not render in ${frame.url()}`);
        }
      }
      if (!response || response.status() !== 200) failures.push(`${device.name}/${file}: HTTP ${response?.status() ?? "no response"}`);
      const audit = await page.evaluate(() => ({
        width: window.innerWidth,
        documentWidth: document.documentElement.scrollWidth,
        bodyWidth: document.body.scrollWidth,
        font: getComputedStyle(document.body).fontFamily,
        background: getComputedStyle(document.body).backgroundColor,
        title: document.title,
        viewport: Boolean(document.querySelector('meta[name="viewport"]')),
        colorScheme: getComputedStyle(document.documentElement).colorScheme,
        duplicateIds: (() => { const ids = [...document.querySelectorAll('[id]')].map(el => el.id); return ids.filter((id, i) => ids.indexOf(id) !== i); })(),
        canonical: Boolean(document.querySelector('link[rel="canonical"][href^="https://"]')),
        finalStylesheet: Boolean(document.querySelector('link[href*="market-trader-final.css"]')),
        untitledFrames: [...document.querySelectorAll('iframe')].filter(frame => !frame.title).length,
        menuButton: Boolean(document.querySelector('#menu')),
        menuLinksDisplay: document.querySelector('#navlinks') ? getComputedStyle(document.querySelector('#navlinks')).display : null,
      }));
      if (audit.documentWidth > audit.width + 2 || audit.bodyWidth > audit.width + 2) {
        failures.push(`${device.name}/${file}: horizontal overflow (${audit.documentWidth}px document in ${audit.width}px viewport)`);
      }
      if (!audit.font.toLowerCase().includes("times new roman")) failures.push(`${device.name}/${file}: Times New Roman not applied (${audit.font})`);
      if (!audit.viewport) failures.push(`${device.name}/${file}: viewport meta missing`);
      if (audit.colorScheme !== "dark") failures.push(`${device.name}/${file}: color scheme is ${audit.colorScheme}, expected dark`);
      if (audit.duplicateIds.length) failures.push(`${device.name}/${file}: duplicate IDs ${audit.duplicateIds.join(", ")}`);
      if (!audit.canonical) failures.push(`${device.name}/${file}: canonical URL missing`);
      if (!audit.finalStylesheet) failures.push(`${device.name}/${file}: final shared stylesheet missing`);
      if (audit.untitledFrames) failures.push(`${device.name}/${file}: ${audit.untitledFrames} iframe(s) missing title`);
      if (device.name === 'mobile' && audit.menuButton && audit.menuLinksDisplay !== 'none') failures.push(`${device.name}/${file}: mobile navigation should start collapsed`);
      if (pageErrors.length) failures.push(`${device.name}/${file}: browser errors: ${pageErrors.join("; ")}`);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(250);
      const shot = path.join(out, `${device.name}-${file.replace(".html", "")}.png`);
      await page.screenshot({ path: shot, fullPage: true, animations: 'disabled' });
      if (device.name === 'mobile' && audit.menuButton) {
        await page.locator('#menu').click();
        const opened = await page.locator('#navlinks').evaluate(el => getComputedStyle(el).display !== 'none');
        if (!opened) failures.push(`${device.name}/${file}: mobile navigation did not open`);
        await page.locator('#menu').click();
        const closed = await page.locator('#navlinks').evaluate(el => getComputedStyle(el).display === 'none');
        if (!closed) failures.push(`${device.name}/${file}: mobile navigation did not close`);
      }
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
