import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const ROOT = "showcase/dtc-storefront/still-house";
function walk(dir, out = []) {
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    const st = statSync(p);
    if (st.isDirectory()) {
      if (!/(reports|\.design-qa|admin|assets)$/.test(p.replace(/\\/g, "/"))) walk(p, out);
    } else if (n.endsWith(".html")) out.push(p.replace(/\\/g, "/"));
  }
  return out;
}
const pages = walk(ROOT).sort();
console.log("storefront pages:", pages.length);
const segs = [
  ["header", '<header class="sf-header"', "header"],
  ["searchpanel", '<div class="sf-searchpanel"', "div"],
  ["footer", '<footer class="sf-footer', "footer"],
  ["cartdrawer", '<aside class="m-drawer sf-drawer2" id="cart-drawer"', "aside"],
];
let missing = 0;
for (const p of pages) {
  const html = readFileSync(p, "utf8");
  for (const [name, open] of segs) {
    if (!html.includes(open)) { console.log("MISSING", name, p); missing++; }
  }
}
console.log("missing segments:", missing);

const C = `${ROOT}/reports/gate-c-2026-11-29/shell-canonical`;
const canon = {};
for (const name of ["header", "footer", "searchpanel", "cartdrawer"]) canon[name] = readFileSync(`${C}/storefront-${name}.html`, "utf8");
const norm = (s) => s.replace(/(?:\.\.\/)+/g, "").replace(/ aria-current="page"/g, "").trimEnd();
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
let diffs = 0;
for (const p of pages) {
  if (/\/checkout\//.test(p)) continue;
  const html = readFileSync(p, "utf8");
  for (const [name, open, close] of segs) {
    const seg = extract(html, open, close);
    if (seg == null) continue;
    if (norm(seg) !== norm(canon[name])) {
      if (diffs < 10) {
        const A = norm(seg).split("\n");
        const B = norm(canon[name]).split("\n");
        for (let i = 0; i < Math.max(A.length, B.length); i++) {
          if (A[i] !== B[i]) {
            console.log("DIFF", name, p, "line", i);
            console.log("  PAGE :", JSON.stringify(A[i] || null));
            console.log("  CANON:", JSON.stringify(B[i] || null));
            break;
          }
        }
      }
      diffs++;
    }
  }
}
console.log("segment diffs:", diffs);

const sids = pages.filter((p) => readFileSync(p, "utf8").includes('class="sf-sidenav"'));
console.log("sidenav pages:", sids.length);
for (const p of sids) console.log("  ", p);

let bare = 0;
const where = {};
for (const p of pages) {
  const html = readFileSync(p, "utf8");
  for (const m of html.matchAll(/<a\b[^>]*href="#"[^>]*>/g)) {
    if (!/aria-disabled="true"/.test(m[0])) {
      bare++;
      (where[p] ||= []).push(m[0].replace(/\s+/g, " ").slice(0, 100));
    }
  }
}
console.log("bare href=# anchors:", bare);
for (const [p, xs] of Object.entries(where)) console.log("  ", p, "x" + xs.length, xs[0]);
