import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const pages = ["index.html", "learn.html", "videos.html", "markets.html", "privacy.html", "disclaimer.html", "explore.html", "indicators.html", "social.html"];
const failures = [];
const idsByFile = new Map();

function fail(message) { failures.push(message); }
function idsIn(html) {
  return new Set([...html.matchAll(/\bid\s*=\s*["']([^"']+)["']/gi)].map(m => m[1]));
}
function localPath(raw, fromFile) {
  let value = raw.trim();
  if (!value || value.startsWith("#") || /^(?:[a-z]+:|\/\/)/i.test(value)) return null;
  value = value.split("#")[0].split("?")[0];
  if (!value) return null;
  try { value = decodeURIComponent(value); } catch { fail("Invalid URL encoding in " + fromFile + ": " + raw); return null; }
  return value.startsWith("/") ? path.join(root, value.slice(1)) : path.resolve(root, path.dirname(fromFile), value);
}

for (const page of pages) {
  const full = path.join(root, page);
  if (!fs.existsSync(full)) { fail("Missing required page: " + page); continue; }
  const html = fs.readFileSync(full, "utf8");
  idsByFile.set(page, idsIn(html));
  if (!/^<!doctype html>/i.test(html.trimStart())) fail(page + ": missing HTML doctype");
  if (!/<html\b[^>]*\blang=["'][^"']+["']/i.test(html)) fail(page + ": missing html lang attribute");
  if (!/<title>\s*[^<]+\s*<\/title>/i.test(html)) fail(page + ": missing page title");
  if (!/<meta\b[^>]*name=["']description["'][^>]*content=["'][^"']+["']/i.test(html)) fail(page + ": missing meta description");
  if (!/<meta\b[^>]*name=["']viewport["']/i.test(html)) fail(page + ": missing viewport meta");

  if (!/<link\b[^>]*rel=["']canonical["'][^>]*href=["']https:\/\//i.test(html)) fail(page + ": missing absolute canonical URL");
  if (!/assets\/market-trader-pro\.css/i.test(html)) fail(page + ": missing premium design stylesheet");
  if (page !== "index.html" && !/assets\/market-trader-final\.css/i.test(html)) fail(page + ": missing final shared design stylesheet");
  if (page !== "index.html" && !/assets\/market-trader-experience\.css\?v=20261228/i.test(html)) fail(page + ": missing current shared light-theme stylesheet");
  const pageIds = [...html.matchAll(/\bid=["']([^"']+)["']/gi)].map(m => m[1]);
  const seenIds = new Set();
  for (const id of pageIds) { if (seenIds.has(id)) fail(page + ': duplicate id "' + id + '"'); seenIds.add(id); }
  for (const image of html.matchAll(/<img\b([^>]*)>/gi)) if (!/\balt=["'][^"']*["']/i.test(image[1])) fail(page + ": image missing alt text");
  for (const frame of html.matchAll(/<iframe\b([^>]*)>/gi)) if (!/\btitle=["'][^"']+["']/i.test(frame[1])) fail(page + ": iframe missing accessible title");

  for (const match of html.matchAll(/\b(?:href|src)=["']([^"']+)["']/gi)) {
    const raw = match[1];
    const target = localPath(raw, page);
    if (!target) continue;
    const resolved = fs.existsSync(target) && fs.statSync(target).isDirectory() ? path.join(target, "index.html") : target;
    if (!fs.existsSync(resolved)) fail(page + ': broken local reference "' + raw + '"');
  }
}

for (const page of pages) {
  const html = fs.existsSync(path.join(root, page)) ? fs.readFileSync(path.join(root, page), "utf8") : "";
  if (!html) continue;
  for (const match of html.matchAll(/\bhref=["']([^"']*#[^"']*)["']/gi)) {
    const raw = match[1];
    if (/^(?:[a-z]+:|\/\/)/i.test(raw)) continue;
    const [pathname, fragment] = raw.split("#");
    if (!fragment) continue;
    const targetPage = pathname ? path.posix.normalize(path.posix.join(path.posix.dirname(page), pathname.split("?")[0])) : page;
    if (targetPage.endsWith(".html") && idsByFile.has(targetPage) && !idsByFile.get(targetPage).has(decodeURIComponent(fragment))) {
      fail(page + ': missing anchor "' + fragment + '" in ' + targetPage);
    }
  }
}


const marketsHtml = fs.readFileSync(path.join(root, "markets.html"), "utf8");
const expectedSymbols = ["OANDA:EURUSD", "OANDA:GBPUSD", "BITSTAMP:BTCUSD", "COINBASE:ETHUSD"];
for (const symbol of expectedSymbols) if (!marketsHtml.includes(encodeURIComponent(symbol))) fail("markets.html: missing chart symbol " + symbol);
for (const symbol of ["BSE:SENSEX", "NSE:NIFTY", "SP:SPX", "NASDAQ:NDX", "OANDA:XAUUSD", "OANDA:XAGUSD"]) {
  if (marketsHtml.includes(encodeURIComponent(symbol))) fail("markets.html: unexpected non-forex/non-crypto chart symbol " + symbol);
}
for (const category of ["forex", "crypto"]) {
  const section = marketsHtml.match(new RegExp('<section[^>]*class="watch-group"[^>]*id="' + category + '"[^>]*>([\\s\\S]*?)<\\/section>'));
  if (!section || (section[1].match(/class="watch-chart-row"/g) || []).length !== 2) fail("markets.html: " + category + " must contain exactly two chart cards");
}
if (/id="(?:india|global)"[^>]*class="watch-group"/.test(marketsHtml)) fail("markets.html: Indian and global chart groups must be removed");
if (!/id="india"/.test(marketsHtml)) fail("markets.html: missing India market pulse anchor");
if (!/id="market-news"/.test(marketsHtml)) fail("markets.html: missing market news anchor");
if (!/India.{0,120}(?:market|Sensex|Nifty)|(?:market|Sensex|Nifty).{0,120}India/i.test(marketsHtml)) fail("markets.html: missing India market news/pulse");
if (!/Global.{0,120}(?:market|news|S&P|Dow)|(?:market|news|S&P|Dow).{0,120}Global/i.test(marketsHtml)) fail("markets.html: missing global market news/pulse");
if ((marketsHtml.match(/class="watch-chart-row"/g) || []).length !== 4) fail("markets.html: expected exactly four Forex/Crypto chart cards");
if (/href=["'][^"']*(?:forex-gold|forex-silver)/i.test(fs.readFileSync(path.join(root, "index.html"), "utf8"))) fail("index.html: stale Gold/Silver chart anchors remain");
if (!/Forex & Crypto Charts/i.test(marketsHtml)) fail("markets.html: SEO title must describe Forex and Crypto charts");

const robots = path.join(root, "robots.txt");
if (fs.existsSync(robots) && !/Sitemap:\s*https?:\/\//i.test(fs.readFileSync(robots, "utf8"))) {
  fail("robots.txt: missing absolute sitemap URL");
}

if (failures.length) {
  console.error("Website quality checks failed:");
  for (const item of failures) console.error("- " + item);
  process.exit(1);
}
console.log("Website quality checks passed for " + pages.length + " pages: metadata, local references, anchors and robots.txt.");
