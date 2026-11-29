import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
const ROOT = "showcase/dtc-storefront/still-house";
const APPLY = process.argv.includes("--apply");
const SKIP = new Set(["reports", ".design-qa", "node_modules", "assets"]);
const rules = [
  { name: "cart-drawer",   re: /(<aside[^>]*class="[^"]*\bsf-drawer2\b[^"]*")(?![^>]*\shidden=)/g, add: ' hidden inert' },
  { name: "filter-drawer", re: /(<div[^>]*class="[^"]*\bsf-filterdrawer\b[^"]*")(?![^>]*\shidden=)/g, add: ' hidden inert' },
  { name: "lightbox",      re: /(<div[^>]*class="[^"]*\bsf-lightbox\b[^"]*")(?![^>]*\shidden=)/g, add: ' hidden inert aria-hidden="true"' },
];
function walk(dir, out = []) {
  for (const n of readdirSync(dir)) {
    if (SKIP.has(n)) continue;
    const p = join(dir, n);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (n.endsWith(".html")) out.push(p);
  }
  return out;
}
const counts = Object.fromEntries(rules.map((r) => [r.name, 0]));
for (const file of walk(ROOT)) {
  const src = readFileSync(file, "utf8");
  let next = src;
  for (const r of rules) {
    next = next.replace(r.re, (m) => { counts[r.name] += 1; console.log(`${r.name}: ${file}`); return m + r.add; });
  }
  if (APPLY && next !== src) writeFileSync(file, next);
}
console.log(JSON.stringify(counts), APPLY ? "APPLIED" : "DRY-RUN");
