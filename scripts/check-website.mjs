import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const pages = ["index.html", "learn.html", "videos.html", "markets.html", "privacy.html", "disclaimer.html"];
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
  try { value = decodeURIComponent(value); } catch { fail(\`Invalid URL encoding in \${fromFile}: \${raw}\`); return null; }
  const target = value.startsWith("/") ? path.join(root, value.slice(1)) : path.resolve(root, path.dirname(fromFile), value);
  return target;
}

for (const page of pages) {
  const full = path.join(root, page);
  if (!fs.existsSync(full)) { fail(\`Missing required page: \${page}\`); continue; }
  const html = fs.readFileSync(full, "utf8");
  idsByFile.set(page, idsIn(html));
  if (!/^<!doctype html>/i.test(html.trimStart())) fail(\`\${page}: missing HTML doctype\`);
  if (!/<html\b[^>]*\blang=["'][^"']+["']/i.test(html)) fail(\`\${page}: missing html lang attribute\`);
  if (!/<title>\s*[^<]+\s*<\/title>/i.test(html)) fail(\`\${page}: missing page title\`);
  if (!/<meta\b[^>]*name=["']description["'][^>]*content=["'][^"']+["']/i.test(html)) fail(\`\${page}: missing meta description\`);
  if (!/<meta\b[^>]*name=["']viewport["']/i.test(html)) fail(\`\${page}: missing viewport meta\`);

  for (const match of html.matchAll(/\b(?:href|src)=["']([^"']+)["']/gi)) {
    const raw = match[1];
    const target = localPath(raw, page);
    if (!target) continue;
    const resolved = fs.existsSync(target) && fs.statSync(target).isDirectory() ? path.join(target, "index.html") : target;
    if (!fs.existsSync(resolved)) fail(\`\${page}: broken local reference "\${raw}"\`);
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
      fail(\`\${page}: missing anchor "\${fragment}" in \${targetPage}\`);
    }
  }
}

const robots = path.join(root, "robots.txt");
if (fs.existsSync(robots) && !/Sitemap:\s*https?:\/\//i.test(fs.readFileSync(robots, "utf8"))) {
  fail("robots.txt: missing absolute sitemap URL");
}

if (failures.length) {
  console.error("Website quality checks failed:");
  for (const item of failures) console.error(\`- \${item}\`);
  process.exit(1);
}
console.log(\`Website quality checks passed for \${pages.length} pages: metadata, local references, anchors and robots.txt.\`);
