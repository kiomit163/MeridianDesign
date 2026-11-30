import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, relative } from "node:path";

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

const HREF = {
  Overview: "account/index.html",
  Orders: "account/orders/index.html",
  Returns: "account/returns/index.html",
  Addresses: "account/addresses/index.html",
  Wishlist: "account/wishlist/index.html",
  Credit: "account/credit/index.html",
  Profile: "account/profile/index.html",
  Notifications: "account/notifications/index.html",
  Privacy: "account/privacy/index.html",
  "Sign out": "account/login/index.html",
};
const ACTIVE = [
  ["account/orders/", "Orders"],
  ["account/returns/", "Returns"],
  ["account/subscriptions/", "Subscriptions"],
  ["account/addresses/", "Addresses"],
  ["account/wishlist/", "Wishlist"],
  ["account/credit/", "Credit"],
  ["account/profile/", "Profile"],
  ["account/notifications/", "Notifications"],
  ["account/privacy/", "Privacy"],
  ["account/index.html", "Overview"],
];
const SUB_TARGET = "account/subscriptions/index.html";

function block(prefix, active, indent) {
  const link = (label, isActive) => {
    if (label === "Subscriptions") {
      const cls = isActive ? ' class="is-active" aria-current="page"' : "";
      if (existsSync(`${ROOT}/${SUB_TARGET}`)) return `<a href="${prefix}${SUB_TARGET}"${cls}>Subscriptions</a>`;
      return `<a href="#" aria-disabled="true"${cls}>Subscriptions</a>`;
    }
    const cls = isActive ? ' class="is-active" aria-current="page"' : "";
    return `<a href="${prefix}${HREF[label]}"${cls}>${label}</a>`;
  };
  const row1 = ["Overview", "Orders", "Returns", "Addresses", "Wishlist", "Credit"].map((l) => link(l, l === active)).join("");
  const row2 = ["Subscriptions", "Profile", "Notifications", "Privacy"].map((l) => link(l, l === active)).join("");
  const row3 = link("Sign out", false);
  return [
    '<aside class="sf-sidenav" aria-label="Account">',
    `${indent}  <p class="m-sidenav__group">Account</p>`,
    `${indent}  ${row1}${row2}`,
    `${indent}  ${row3}`,
    `${indent}</aside>`,
  ].join("\n");
}

const pages = walk(ROOT).sort();
let touched = 0;
for (const p of pages) {
  const rel = relative(ROOT, p).replace(/\\/g, "/");
  const html = readFileSync(p, "utf8");
  const start = html.indexOf('<aside class="sf-sidenav"');
  if (start < 0) continue;
  const end = html.indexOf("</aside>", start);
  const old = html.slice(start, end + "</aside>".length);
  const lineStart = html.lastIndexOf("\n", start) + 1;
  const indent = html.slice(lineStart, start).replace(/[^\s]/g, " ");
  const depth = rel.split("/").length - 1;
  const prefix = "../".repeat(depth);
  const active = (ACTIVE.find(([k]) => rel.startsWith(k) || rel === k) || [])[1];
  if (!active) {
    console.log(`SKIP  ${rel}: no active item rule`);
    continue;
  }
  const next = block(prefix, active, indent);
  const oldLinks = (old.match(/<a\b/g) || []).length;
  const newLinks = (next.match(/<a\b/g) || []).length;
  if (old === next) {
    console.log(`same  ${rel} · ${active} · ${oldLinks} links`);
    continue;
  }
  console.log(`${DRY ? "plan" : "write"} ${rel} · ${active} · ${oldLinks} -> ${newLinks} links`);
  touched += 1;
  if (!DRY) writeFileSync(p, html.slice(0, start) + next + html.slice(end + "</aside>".length));
}
console.log(`${DRY ? "dry-run" : "apply"}: ${touched} page(s) changed`);
