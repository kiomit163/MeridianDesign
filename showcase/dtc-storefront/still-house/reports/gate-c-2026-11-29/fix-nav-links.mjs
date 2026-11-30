import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join } from "node:path";

const ROOT = "showcase/dtc-storefront/still-house";
const CANON = `${ROOT}/reports/gate-c-2026-11-29/shell-canonical/admin-shell.html`;
const DRY = process.argv.includes("--dry-run");

const TARGETS = {
  Home: "admin/index.html",
  Orders: "admin/orders/index.html",
  Products: "admin/products/index.html",
  Inventory: "admin/inventory/index.html",
  Collections: "admin/collections/index.html",
  Customers: "admin/customers/index.html",
  Content: "admin/content/pages/index.html",
  Files: "admin/files/index.html",
  Reports: "admin/reports/index.html",
  Analytics: "admin/analytics/index.html",
  Compliance: "admin/compliance/index.html",
  Automation: "admin/automation/index.html",
  Settings: "admin/settings/index.html",
  "Open orders": "admin/orders/index.html",
  "Open products": "admin/products/index.html",
  "Open inventory": "admin/inventory/index.html",
};

function walk(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) walk(p, out);
    else if (name.endsWith(".html")) out.push(p);
  }
  return out;
}

const files = [...walk(`${ROOT}/admin`)];
if (existsSync(CANON)) files.push(CANON);

let changed = 0;
for (const file of files) {
  const rel = file.replace(/\\/g, "/");
  const depth = rel === CANON ? 1 : rel.slice(ROOT.length + 1).split("/").length - 1;
  const prefix = "../".repeat(depth);
  let html = readFileSync(file, "utf8");
  let hits = 0;
  for (const [title, target] of Object.entries(TARGETS)) {
    if (!existsSync(join(ROOT, target))) continue;
    const re = new RegExp(`href="[^"]*"(?: aria-disabled="true")?(?= title="${title}")`, "g");
    const before = html;
    html = html.replace(re, `href="${prefix}${target}"`);
    if (html !== before) hits += (before.match(re) || []).length;
  }
  if (hits) {
    changed += 1;
    console.log(`${DRY ? "plan" : "write"} ${rel} · ${hits} link(s)`);
    if (!DRY) writeFileSync(file, html);
  }
}
console.log(`${DRY ? "dry-run" : "apply"}: ${changed} file(s) updated`);
