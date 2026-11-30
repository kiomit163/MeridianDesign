import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const ROOT = "showcase/dtc-storefront/still-house";
const DRY = process.argv.includes("--dry-run");

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) {
      if (!/(reports|\.design-qa|admin|assets)$/.test(p.replace(/\\/g, "/"))) walk(p, out);
    } else if (name.endsWith(".html")) out.push(p);
  }
  return out;
}

const pages = walk(ROOT).sort();
let cookie = 0;
let forgot = 0;
let changedFiles = 0;
const leftovers = [];

for (const p of pages) {
  const rel = p.slice(ROOT.length + 1).replace(/\\/g, "/");
  const depth = rel.split("/").length - 1;
  const prefix = "../".repeat(depth);
  const before = readFileSync(p, "utf8");
  let html = before;

  const cookieHits = before.match(/href="#"(?=[^>]*\bdata-cookie-policy)/g) || [];
  cookie += cookieHits.length;
  html = html.replace(/href="#"(?=[^>]*\bdata-cookie-policy)/g, `href="${prefix}legal/cookies/index.html"`);

  const forgotHit = /<a class="sf-small" href="#">Forgot password\?<\/a>/.test(html);
  if (forgotHit) {
    forgot += 1;
    html = html.replace(/<a class="sf-small" href="#">Forgot password\?<\/a>/g, '<a class="sf-small" href="#" aria-disabled="true">Forgot password?</a>');
  }

  for (const m of html.matchAll(/<a\b[^>]*href="#"[^>]*>/g)) {
    if (!/aria-disabled="true"/.test(m[0])) leftovers.push(`${rel}: ${m[0].replace(/\s+/g, " ").slice(0, 90)}`);
  }

  if (html !== before) {
    changedFiles += 1;
    if (!DRY) writeFileSync(p, html);
  }
}

console.log(`${DRY ? "dry-run" : "apply"}: pages=${pages.length} changed=${changedFiles} cookie-policy=${cookie} forgot-password=${forgot}`);
console.log(`other bare href="#" remaining: ${leftovers.length}`);
for (const l of leftovers) console.log(`  ${l}`);
