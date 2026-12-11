import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const REPO = resolve(fileURLToPath(new URL("../../", import.meta.url)));
const ROOT = join(REPO, "showcase/dtc-storefront/Still House");
const CANON = join(ROOT, "reports/gate-c-2026-11-29/shell-canonical");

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
function walkAdmin(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) walkAdmin(p, out);
    else if (name.endsWith(".html")) out.push(p);
  }
  return out;
}
const rel = (p) => p.slice(ROOT.length + 1).replace(/\\/g, "/");

// Depth prefixes, the current-page marker, the drawer empty-art id suffix
// (pages that already own `emptyart-t` in the body suffix the drawer copy to keep
// ids unique — a per-page uniqueness device, not a shell difference), and the
// legacy inline `--m-progress:0` default that R18 forbids new pages from adding
// (site.js sets the value on init; the CSS fallback is 1).
const norm = (s) =>
  s
    .replace(/(?:\.\.\/)+/g, "")
    .replace(/ aria-current="page"/g, "")
    .replace(/emptyart-t-drawer/g, "emptyart-t")
    .replace(/ style="--m-progress:0"/g, "")
    .trimEnd();
const normAdmin = (s) =>
  norm(s.replace(/ is-active/g, "")).replace(/(<span class="m-topbar__page">)[^<]*(<\/span>)/g, "$1/ {Page}$2");

function extract(html, open, tag) {
  const i = html.indexOf(open);
  if (i < 0) return null;
  const re = new RegExp(`<${tag}\\b|</${tag}>`, "gi");
  re.lastIndex = i;
  let depth = 0;
  let m;
  while ((m = re.exec(html))) {
    if (m[0][1] === "/") {
      depth--;
      if (depth === 0) return html.slice(i, m.index + m[0].length);
    } else depth++;
  }
  return null;
}

const SHELL = [
  ["header", '<header class="sf-header"', "header", "storefront-header.html"],
  ["searchpanel", '<div class="sf-searchpanel"', "div", "storefront-searchpanel.html"],
  ["footer", '<footer class="sf-footer', "footer", "storefront-footer.html"],
  ["cartdrawer", '<aside class="m-drawer sf-drawer2" id="cart-drawer"', "aside", "storefront-cartdrawer.html"],
];
const SIDENAV_ITEMS = ["Overview", "Orders", "Returns", "Addresses", "Wishlist", "Credit", "Subscriptions", "Profile", "Notifications", "Privacy", "Sign out"];

test("shell · storefront pages share the four canonical fragments", () => {
  // checkout/** keeps its own minimal shell (SCREEN_SPEC §6: sf-cohead, no
  // storefront footer / search panel / cart drawer) and is out of this parity.
  const pages = walk(ROOT).map(rel).filter((p) => !p.startsWith("checkout/")).sort();
  assert.ok(pages.length > 0, "no storefront pages found");
  const canon = Object.fromEntries(SHELL.map(([name, , , file]) => [name, readFileSync(join(CANON, file), "utf8")]));
  const bad = [];
  for (const p of pages) {
    const html = readFileSync(join(ROOT, p), "utf8");
    for (const [name, open, tag] of SHELL) {
      const seg = extract(html, open, tag);
      if (seg == null) { bad.push(`${p}: missing ${name}`); continue; }
      if (norm(seg) !== norm(canon[name])) bad.push(`${p}: ${name} differs from canonical`);
    }
  }
  assert.deepEqual(bad, [], bad.slice(0, 20).join("\n"));
});

test("shell · account sidenav carries the 11 fixed items with one current page", () => {
  const pages = walk(ROOT).map(rel).sort();
  const withNav = pages.filter((p) => readFileSync(join(ROOT, p), "utf8").includes('class="sf-sidenav"'));
  assert.ok(withNav.length > 0, "no sidenav pages found");
  const bad = [];
  for (const p of withNav) {
    const html = readFileSync(join(ROOT, p), "utf8");
    const start = html.indexOf('<aside class="sf-sidenav"');
    const end = html.indexOf("</aside>", start);
    const block = html.slice(start, end);
    const items = [...block.matchAll(/<a\b[^>]*>([\s\S]*?)<\/a>/g)].map((m) => m[1].replace(/<[^>]+>/g, "").trim());
    if (JSON.stringify(items) !== JSON.stringify(SIDENAV_ITEMS)) bad.push(`${p}: items ${JSON.stringify(items)}`);
    const current = (block.match(/aria-current="page"/g) || []).length;
    if (current !== 1) bad.push(`${p}: aria-current count ${current}`);
  }
  assert.deepEqual(bad, [], bad.slice(0, 20).join("\n"));
});

test('shell · no bare href="#" anchors in either tree', () => {
  const pages = [...walk(ROOT).map(rel), ...walkAdmin(join(ROOT, "admin")).map(rel)].sort();
  const bad = [];
  for (const p of pages) {
    const html = readFileSync(join(ROOT, p), "utf8");
    for (const m of html.matchAll(/<a\b[^>]*href="#"[^>]*>/g)) {
      if (!/aria-disabled="true"/.test(m[0])) bad.push(`${p}: ${m[0].replace(/\s+/g, " ").slice(0, 80)}`);
    }
  }
  assert.deepEqual(bad, [], bad.slice(0, 20).join("\n"));
});

const ADMIN_SHELL = [
  ["aside", '<aside class="ad-sidenav', "aside"],
  ["topbar", '<header class="m-topbar', "header"],
  ["palette", '<dialog id="palette"', "dialog"],
];
// R-A5 pages (login family + invite) are shell-less by recipe.
const ADMIN_SHELL_LESS = /^admin\/(login\/|invite\/)/;

test("shell · admin pages share the canonical aside/topbar/palette", () => {
  const pages = walkAdmin(join(ROOT, "admin")).map(rel).sort();
  const canonHtml = readFileSync(join(CANON, "admin-shell.html"), "utf8");
  const bad = [];
  for (const p of pages) {
    const html = readFileSync(join(ROOT, p), "utf8");
    if (!html.includes('class="ad-sidenav')) {
      if (!ADMIN_SHELL_LESS.test(p)) bad.push(`${p}: shell-less admin page outside the R-A5 set`);
      continue;
    }
    for (const [name, open, tag] of ADMIN_SHELL) {
      const seg = extract(html, open, tag);
      if (seg == null) { bad.push(`${p}: missing ${name}`); continue; }
      if (normAdmin(seg) !== normAdmin(extract(canonHtml, open, tag))) bad.push(`${p}: ${name} differs from admin-shell`);
    }
  }
  assert.deepEqual(bad, [], bad.slice(0, 20).join("\n"));
});
