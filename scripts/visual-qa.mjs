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
      // Diagnose YouTube embeds separately from TradingView. Third-party network
      // blocks are reported as diagnostics, not treated as site-code failures.
      const youtubeEmbeds = await page.locator('iframe[src*="youtube.com/embed"], iframe[src*="youtube-nocookie.com/embed"]').evaluateAll(frames =>
        frames.map(frame => ({ src: frame.src, title: frame.title }))
      );
      const youtubeDiagnostics = [];
      for (const embed of youtubeEmbeds) {
        const frame = page.frames().find(item => item.url() === embed.src);
        let state = "frame-not-attached";
        let detail = "";
        if (frame) {
          await frame.waitForLoadState('domcontentloaded', { timeout: 10000 }).catch(() => {});
          const bodyText = await frame.locator('body').innerText({ timeout: 3000 }).catch(() => "");
          if (/video unavailable|this video is unavailable|playback on other websites has been disabled|error 15|error 153/i.test(bodyText)) {
            state = "youtube-reported-unavailable";
            detail = bodyText.slice(0, 180).replace(/\\s+/g, " ");
          } else if (await frame.locator('.html5-video-player, #movie_player').count().catch(() => 0)) {
            state = "player-shell-present";
          } else {
            state = "frame-loaded-player-unconfirmed";
          }
        }
        youtubeDiagnostics.push({ src: embed.src, title: embed.title, state, detail });
      }
      if (file === "videos.html" && youtubeEmbeds.length === 0) failures.push(`${device.name}/videos.html: expected YouTube embed iframe(s) not found`);
      if (file === "videos.html") console.log(`YOUTUBE ${device.name}: ${JSON.stringify(youtubeDiagnostics)}`);
      if (!response || response.status() !== 200) failures.push(`${device.name}/${file}: HTTP ${response?.status() ?? "no response"}`);
      const audit = await page.evaluate(() => {
        const header = document.querySelector('.mt-site-header');
        const footer = document.querySelector('.mt-site-footer');
        const toggle = document.querySelector('.mt-menu-toggle');
        const nav = document.querySelector('#mt-main-nav');
        const stylesheets = [...document.querySelectorAll('link[rel="stylesheet"]')];
        return {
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
          finalStylesheet: Boolean(stylesheets.at(-1)?.href.includes('market-trader-pro.css')),
          untitledFrames: [...document.querySelectorAll('iframe')].filter(frame => !frame.title).length,
          headerCount: document.querySelectorAll('.mt-site-header').length,
          footerCount: document.querySelectorAll('.mt-site-footer').length,
          headerPosition: header ? getComputedStyle(header).position : null,
          headerBackground: header ? getComputedStyle(header).backgroundColor : null,
          footerBackground: footer ? getComputedStyle(footer).backgroundColor : null,
          menuButton: Boolean(toggle),
          menuButtonDisplay: toggle ? getComputedStyle(toggle).display : null,
          menuLinksDisplay: nav ? getComputedStyle(nav).display : null,
          menuExpanded: toggle?.getAttribute('aria-expanded') ?? null,
        };
      });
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
      if (audit.headerCount !== 1) failures.push(`${device.name}/${file}: expected exactly one shared header, found ${audit.headerCount}`);
      if (audit.footerCount !== 1) failures.push(`${device.name}/${file}: expected exactly one shared footer, found ${audit.footerCount}`);
      if (audit.headerPosition !== 'sticky') failures.push(`${device.name}/${file}: shared header is not sticky (${audit.headerPosition})`);
      if (!audit.headerBackground?.startsWith('rgba(5, 9, 15')) failures.push(`${device.name}/${file}: shared header theme is not applied (${audit.headerBackground})`);
      if (audit.footerBackground !== 'rgb(3, 6, 10)') failures.push(`${device.name}/${file}: shared footer theme is not applied (${audit.footerBackground})`);
      if (!audit.menuButton) failures.push(`${device.name}/${file}: shared mobile menu button missing`);
      if (!audit.menuButtonDisplay || audit.menuButtonDisplay === 'none' && device.name !== 'desktop') failures.push(`${device.name}/${file}: mobile menu button is hidden at ${device.name} width`);
      if (device.name === 'mobile' && audit.menuLinksDisplay !== 'none') failures.push(`${device.name}/${file}: mobile navigation should start collapsed`);
      if (device.name === 'desktop' && audit.menuLinksDisplay !== 'flex') failures.push(`${device.name}/${file}: desktop navigation should be visible`);
      if (pageErrors.length) failures.push(`${device.name}/${file}: browser errors: ${pageErrors.join("; ")}`);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(250);
      const shot = path.join(out, `${device.name}-${file.replace(".html", "")}.png`);
      await page.screenshot({ path: shot, fullPage: true, animations: 'disabled' });
      if (device.name === 'mobile' && audit.menuButton) {
        const toggle = page.locator('.mt-menu-toggle');
        const nav = page.locator('#mt-main-nav');
        await toggle.click();
        const opened = await nav.evaluate(el => getComputedStyle(el).display !== 'none');
        const expanded = await toggle.getAttribute('aria-expanded');
        if (!opened || expanded !== 'true') failures.push(`${device.name}/${file}: mobile navigation did not open correctly`);
        await toggle.click();
        const closed = await nav.evaluate(el => getComputedStyle(el).display === 'none');
        const collapsed = await toggle.getAttribute('aria-expanded');
        if (!closed || collapsed !== 'false') failures.push(`${device.name}/${file}: mobile navigation did not close correctly`);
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
