import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
const ROOT = "showcase/dtc-storefront/still-house";
const APPLY = process.argv.includes("--apply");
const SKIP = new Set(["reports", ".design-qa", "node_modules", "assets"]);
function walk(dir, out = []) {
  for (const n of readdirSync(dir)) {
    if (SKIP.has(n)) continue;
    const p = join(dir, n);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (n.endsWith(".html")) out.push(p);
  }
  return out;
}
const counts = { "filter-drawer-id": 0, "cart-drawer-id": 0, "search-panel-id": 0, "filter-trigger": 0, "cart-trigger": 0, "search-trigger": 0 };
const addAttr = (tag, attr) => (tag.includes(attr.split("=")[0] + "=") ? tag : tag + " " + attr);
function replaceTag(src, re, fn) {
  return src.replace(re, (m) => fn(m));
}
for (const file of walk(ROOT)) {
  const src = readFileSync(file, "utf8");
  let next = src;
  next = replaceTag(next, /(<div[^>]*class="[^"]*\bsf-filterdrawer\b[^"]*")(?![^>]*\sid=)/g, (m) => {
    if (/\sid=/.test(m)) return m; counts["filter-drawer-id"] += 1; return m + ' id="filter-drawer"';
  });
  next = replaceTag(next, /(<aside[^>]*class="[^"]*\bsf-drawer2\b[^"]*")(?![^>]*\sid=)/g, (m) => {
    if (/\sid=/.test(m)) return m; counts["cart-drawer-id"] += 1; return m + ' id="cart-drawer"';
  });
  next = replaceTag(next, /(<div[^>]*class="[^"]*\bsf-searchpanel\b[^"]*")(?![^>]*\sid=)/g, (m) => {
    if (/\sid=/.test(m)) return m; counts["search-panel-id"] += 1; return m + ' id="search-panel"';
  });
  next = replaceTag(next, /<button[^>]*class="[^"]*\bsf-facets-mobile\b[^"]*"[^>]*>/g, (m) => {
    if (m.includes("aria-expanded")) return m; counts["filter-trigger"] += 1;
    return m.replace(/^<button/, '<button aria-expanded="false" aria-controls="filter-drawer"');
  });
  next = replaceTag(next, /<button[^>]*class="[^"]*\bsf-cart-trigger\b[^"]*"[^>]*>/g, (m) => {
    if (m.includes("aria-expanded")) return m; counts["cart-trigger"] += 1;
    return m.replace(/^<button/, '<button aria-expanded="false" aria-controls="cart-drawer"');
  });
  next = replaceTag(next, /<button[^>]*data-open-search[^>]*>/g, (m) => {
    if (m.includes("aria-expanded")) return m; counts["search-trigger"] += 1;
    return m.replace(/^<button/, '<button aria-expanded="false" aria-controls="search-panel"');
  });
  if (APPLY && next !== src) writeFileSync(file, next);
}
console.log(JSON.stringify(counts), APPLY ? "APPLIED" : "DRY-RUN");
