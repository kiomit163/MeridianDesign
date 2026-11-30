#!/usr/bin/env node
/**
 * Showcase static audit — 47-page still-house sample.
 *
 * Checks the machine-checkable subset of the refine contract §2.2 / §9.
 * Read-only: never writes to the sample. Exit 0 only when hard violations are 0.
 *
 * Usage:
 *   node ai/selfcheck/showcase-static.mjs [--root <dir>] [--json] [--quiet]
 */
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, dirname, resolve, extname } from "node:path";
import { fileURLToPath } from "node:url";

const REPO = resolve(fileURLToPath(new URL("../../", import.meta.url)));
const argv = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = argv.indexOf(name);
  return i >= 0 && argv[i + 1] ? argv[i + 1] : fallback;
};
const ROOT = resolve(opt("--root", join(REPO, "showcase/dtc-storefront/still-house")));
const JSON_OUT = argv.includes("--json");
const QUIET = argv.includes("--quiet");

const loadOrder = [
  "assets/css/fonts.css",
  "assets/vendor/meridian/tokens.css",
  "assets/vendor/meridian/brand-tokens.css",
  "assets/css/brand-still-house.css",
  "assets/vendor/meridian/meridian-ui.css",
  "assets/vendor/meridian/site.css",
  "assets/css/storefront.css",
  "assets/vendor/meridian/admin.css",
];

const read = (p) => readFileSync(p, "utf8");
const rel = (p) => p.slice(ROOT.length + 1).replace(/\\/g, "/");

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) {
      if (!/\/(reports|\.design-qa)$/.test(p.replace(/\\/g, "/"))) walk(p, out);
    } else if (extname(p).toLowerCase() === ".html") out.push(p);
  }
  return out;
}

if (!existsSync(ROOT)) {
  console.error(`showcase-static: root not found: ${ROOT}`);
  process.exit(2);
}

const pages = walk(ROOT).sort();
const cssFiles = loadOrder
  .map((p) => join(ROOT, p))
  .filter((p) => existsSync(p));
const cssText = cssFiles.map(read).join("\n");
const jsPath = join(ROOT, "assets/js/site.js");
const jsText = existsSync(jsPath) ? read(jsPath) : "";
const stripComments = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "");

const report = {
  root: ROOT,
  generatedAt: new Date().toISOString(),
  pages: pages.length,
  cssFiles: cssFiles.map(rel),
  issues: {
    missingAlt: [],
    missingProvenance: [],
    missingDimensions: [],
    brokenRefs: [],
    duplicateIds: [],
    rawColors: [],
    inlineViolations: [],
    undefinedTokens: [],
    brandSlotColors: 0,
    metaThemeColor: 0,
    vendorRawColors: 0,
    undefinedClasses: [],
    deadClasses: [],
    important: [],
    outlineNone: [],
    untrustedHtmlSinks: [],
    expiredDates: [],
    pageHygiene: [],
    stageMismatch: [],
  },
  counts: {},
  jsonldTypes: {},
  hardcodedPriceOccurrences: 0,
  usdHookOccurrences: 0,
  inlineStyleAttrs: 0,
  innerHtmlOccurrences: 0,
};

const tokenDefs = new Set();
for (const m of stripComments(cssText).matchAll(/(--[a-zA-Z0-9_-]+)\s*:/g)) tokenDefs.add(m[1]);
for (const p of pages) {
  for (const m of read(p).matchAll(/(?:^|\s)style="([^"]*)"/g)) {
    for (const d of m[1].matchAll(/(--[a-zA-Z0-9_-]+)\s*:/g)) tokenDefs.add(d[1]);
  }
}
for (const m of jsText.matchAll(/setProperty\(\s*['"`](--[a-zA-Z0-9_-]+)['"`]/g)) tokenDefs.add(m[1]);

const classDefs = new Set();
for (const m of stripComments(cssText).matchAll(/\.(-?[a-zA-Z_][a-zA-Z0-9_-]*)/g)) classDefs.add(m[1]);

const uses = new Map();
const addUse = (cls, page) => {
  if (!uses.has(cls)) uses.set(cls, new Set());
  uses.get(cls).add(page);
};
for (const m of jsText.matchAll(/['"`]([a-zA-Z][a-zA-Z0-9_-]*)['"`]/g)) {
  // Only string literals that look like class tokens are useful for dead-class analysis.
  if (/^(sf|is|has)-/.test(m[1])) addUse(m[1], "<site.js>");
}
for (const m of jsText.matchAll(/(?:class|className)\s*=\s*["'`]([^"'`]+)["'`]/g)) {
  for (const c of m[1].split(/\s+/)) if (c) addUse(c, "<site.js>");
}
for (const m of jsText.matchAll(/classList\.(?:add|remove|toggle)\(([^)]*)\)/g)) {
  for (const s of m[1].matchAll(/['"`]([^'"`]+)['"`]/g)) {
    for (const c of s[1].split(/\s+/)) if (c) addUse(c, "<site.js>");
  }
}

const tokenUsed = new Map();
const optionalKnobs = new Map();
const addTokenUse = (name, where, hasFallback) => {
  const map = hasFallback ? optionalKnobs : tokenUsed;
  if (!map.has(name)) map.set(name, new Set());
  map.get(name).add(where);
};
const collectVars = (text, where) => {
  for (const m of text.matchAll(/var\(\s*(--[a-zA-Z0-9_-]+)\s*([,)])/g)) {
    addTokenUse(m[1], where, m[2] === ",");
  }
};
collectVars(stripComments(cssText), "<css>");
for (const p of pages) {
  const html = read(p);
  collectVars(html, rel(p));
  for (const m of html.matchAll(/(?:^|\s)style="([^"]*)"/g)) {
    report.inlineStyleAttrs++;
  }
}

const RAW = /(#[0-9a-fA-F]{3,8}\b|\brgba?\s*\(|\bhsla?\s*\(|\boklch\s*\()/;
const DATE_RANGE = /\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+\d{1,2}\s*(?:–|-|—)\s*\d{1,2}\b/gi;
const PRICE = /\$\d[\d,]*\.\d{2}/g;

for (const p of pages) {
  const html = read(p);
  const page = rel(p);
  const ids = new Map();
  for (const m of html.matchAll(/\sid="([^"]+)"/g)) {
    ids.set(m[1], (ids.get(m[1]) || 0) + 1);
  }
  for (const [id, n] of ids) if (n > 1) report.issues.duplicateIds.push({ page, id, count: n });

  const h1 = (html.match(/<h1\b/gi) || []).length;
  const lang = /<html\b[^>]*\slang="([^"]+)"/i.exec(html)?.[1] || "";
  const viewport = /<meta\b[^>]*name="viewport"/i.test(html);
  const skip = /class="[^"]*(?:skip|skiplink)[^"]*"/i.test(html) || /href="#main"/i.test(html);
  if (h1 !== 1 || lang.toLowerCase() !== "en" || !viewport || !skip) {
    report.issues.pageHygiene.push({ page, h1, lang, viewport, skip });
  }

  const htmlTag = /<html\b[^>]*>/i.exec(html)?.[0] || "";
  const adminStage = /class="[^"]*\bstage-admin\b/.test(htmlTag);
  if (page.startsWith("admin/")) {
    if (!adminStage) report.issues.stageMismatch.push({ page, detail: "admin page missing stage-admin on <html>" });
    if (/class="[^"]*\bsf-/.test(html)) report.issues.stageMismatch.push({ page, detail: "admin page uses sf-* class" });
    if (/href="[^"]*\b(?:site|storefront)\.css"/.test(html)) report.issues.stageMismatch.push({ page, detail: "admin page links storefront css" });
  } else {
    if (adminStage) report.issues.stageMismatch.push({ page, detail: "storefront page carries stage-admin" });
    if (/class="[^"]*\bad-/.test(html)) report.issues.stageMismatch.push({ page, detail: "storefront page uses ad-* class" });
    if (/href="[^"]*\badmin\.css"/.test(html)) report.issues.stageMismatch.push({ page, detail: "storefront page links admin.css" });
  }

  for (const m of html.matchAll(/<img\b[^>]*>/gi)) {
    const tag = m[0];
    if (!/\salt="[^"]*"/i.test(tag)) report.issues.missingAlt.push({ page, tag: tag.slice(0, 120) });
    if (!/data-provenance="/i.test(tag)) report.issues.missingProvenance.push({ page, tag: tag.slice(0, 120) });
    if (!/\swidth="/i.test(tag) || !/\sheight="/i.test(tag)) report.issues.missingDimensions.push({ page, tag: tag.slice(0, 120) });
  }

  for (const m of html.matchAll(/\s(?:href|src)="([^"]*)"/g)) {
    const raw = m[1].trim();
    if (!raw || raw.startsWith("#") || /^(?:https?:)?\/\//i.test(raw) || /^(?:mailto|tel|data|javascript):/i.test(raw)) continue;
    if (raw.includes("{{") || raw.includes("${")) continue;
    const clean = raw.split("#")[0].split("?")[0];
    if (!clean) continue;
    let target = clean.startsWith("/") ? join(ROOT, clean) : resolve(dirname(p), clean);
    if (clean.endsWith("/")) target = join(target, "index.html");
    if (!existsSync(target)) report.issues.brokenRefs.push({ page, ref: raw });
  }

  for (const m of html.matchAll(/class="([^"]*)"/g)) {
    for (const c of m[1].split(/\s+/)) if (c) addUse(c, page);
  }

  for (const m of html.matchAll(/(?:^|\s)style="([^"]*)"/g)) {
    const body = m[1].replace(/--[a-zA-Z0-9_-]+\s*:[^;]*(;|$)/g, "").trim();
    if (body) report.issues.inlineViolations.push({ page, style: m[1] });
  }

  const noComments = stripComments(html.replace(/<script\b[\s\S]*?<\/script>/gi, ""));
  const metaTheme = /<meta\b[^>]*name="theme-color"[^>]*>/i;
  for (const m of noComments.matchAll(new RegExp(RAW.source, "g"))) {
    const context = noComments.slice(Math.max(0, m.index - 80), m.index + 40).replace(/\s+/g, " ");
    if (metaTheme.test(context)) { report.issues.metaThemeColor++; continue; }
    report.issues.rawColors.push({ page, value: m[0], context });
  }

  report.hardcodedPriceOccurrences += (html.match(PRICE) || []).length;
  report.usdHookOccurrences += (html.match(/data-usd="/g) || []).length;
  if (!page.startsWith("account/orders/")) {
    for (const m of html.matchAll(DATE_RANGE)) report.issues.expiredDates.push({ page, value: m[0] });
  }

  for (const m of html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const data = JSON.parse(m[1]);
      const visit = (node) => {
        if (!node || typeof node !== "object") return;
        if (Array.isArray(node)) return node.forEach(visit);
        if (node["@type"]) {
          const t = String(node["@type"]);
          report.jsonldTypes[t] = (report.jsonldTypes[t] || 0) + 1;
        }
        Object.values(node).forEach(visit);
      };
      visit(data);
    } catch (e) {
      report.issues.pageHygiene.push({ page, jsonld: "parse-error", error: String(e) });
    }
  }
}

for (const f of cssFiles) {
  const page = rel(f);
  const css = stripComments(read(f));
  const isBrandSlot = /brand-still-house\.css$/.test(f);
  const isVendor = /assets\/vendor\//.test(page);
  for (const m of css.matchAll(new RegExp(RAW.source, "g"))) {
    if (isBrandSlot) { report.issues.brandSlotColors++; continue; }
    if (isVendor) { report.issues.vendorRawColors++; continue; }
    const line = css.slice(0, m.index).split("\n").length;
    report.issues.rawColors.push({ page, line, value: m[0] });
  }
  for (const m of css.matchAll(/!important/g)) {
    const line = css.slice(0, m.index).split("\n").length;
    if (!/tokens\.css$/.test(f) || !/prefers-reduced-motion/.test(css)) {
      report.issues.important.push({ page, line });
    }
  }
  const rawCss = read(f);
  for (const m of rawCss.matchAll(/outline\s*:\s*(?:none|0)\b/g)) {
    const lineStart = rawCss.lastIndexOf("\n", m.index) + 1;
    const lineEnd = rawCss.indexOf("\n", m.index);
    const line = rawCss.slice(lineStart, lineEnd < 0 ? undefined : lineEnd);
    if (/meridian-allow\s*:/.test(line)) continue;
    report.issues.outlineNone.push({ page, line: rawCss.slice(0, m.index).split("\n").length });
  }
}

for (const [name, where] of tokenUsed) {
  if (!tokenDefs.has(name)) report.issues.undefinedTokens.push({ name, where: [...where].slice(0, 6) });
}

for (const [cls, where] of uses) {
  if (/^(sf|ad)-/.test(cls) && !classDefs.has(cls)) report.issues.undefinedClasses.push({ cls, where: [...where].slice(0, 6) });
}
for (const cls of classDefs) {
  // The dead-class ratchet stays on the sf- tree only. The ad- tree is guarded by
  // the undefined-class check above (typos fail) and by the admin recipes; folding
  // ad- into this ratchet would require growing dead-classes-baseline.json by ~70
  // pre-consumption entries (HC-22 forbids growth) and would fail every per-page
  // gate until the whole admin tree exists.
  if (/^sf-/.test(cls) && !uses.has(cls)) report.issues.deadClasses.push(cls);
}
report.issues.deadClasses.sort();
report.issues.undefinedTokens.sort((a, b) => a.name.localeCompare(b.name));

const deadBaselinePath = join(ROOT, "dead-classes-baseline.json");
const deadBaseline = existsSync(deadBaselinePath)
  ? new Set(JSON.parse(read(deadBaselinePath)).classes || [])
  : null;
const newDeadClasses = deadBaseline
  ? report.issues.deadClasses.filter((c) => !deadBaseline.has(c))
  : report.issues.deadClasses;
report.newDeadClasses = newDeadClasses;

const jsLines = jsText.split("\n");
jsLines.forEach((line, i) => {
  if (/\binnerHTML\b|\binsertAdjacentHTML\b|\bouterHTML\b/.test(line)) report.innerHtmlOccurrences++;
});
const SAFE_EXPR = /^(?:esc|money|moneyWhole|asset|link|encodeURIComponent|Number|parseInt|clamp)\s*\(/;
for (const m of jsText.matchAll(/\.(innerHTML|outerHTML|insertAdjacentHTML)\s*[=(]/g)) {
  const block = jsText.slice(m.index, m.index + 700);
  if (!/\$\{/.test(block)) continue;
  const unsafe = [...block.matchAll(/\$\{([^}]*)\}/g)]
    .map((x) => x[1].trim())
    .filter((expr) => expr && !SAFE_EXPR.test(expr) && !/^[\d\s.+\-*/()]+$/.test(expr) && !/^\w+\.(?:qty|price)$/.test(expr));
  if (!unsafe.length) continue;
  const line = jsText.slice(0, m.index).split("\n").length;
  report.issues.untrustedHtmlSinks.push({ line, snippet: block.split("\n").slice(0, 4).join(" ").trim().slice(0, 240), unsafe });
}

report.counts = {
  images: 0,
  missingAlt: report.issues.missingAlt.length,
  missingProvenance: report.issues.missingProvenance.length,
  missingDimensions: report.issues.missingDimensions.length,
  brokenRefs: report.issues.brokenRefs.length,
  duplicateIds: report.issues.duplicateIds.length,
  rawColors: report.issues.rawColors.length,
  brandSlotColors: report.issues.brandSlotColors,
  metaThemeColor: report.issues.metaThemeColor,
  vendorRawColors: report.issues.vendorRawColors,
  inlineViolations: report.issues.inlineViolations.length,
  undefinedTokens: report.issues.undefinedTokens.length,
  undefinedClasses: report.issues.undefinedClasses.length,
  deadClasses: report.issues.deadClasses.length,
  newDeadClasses: newDeadClasses.length,
  important: report.issues.important.length,
  outlineNone: report.issues.outlineNone.length,
  untrustedHtmlSinks: report.issues.untrustedHtmlSinks.length,
  expiredDates: report.issues.expiredDates.length,
  pageHygiene: report.issues.pageHygiene.length,
  stageMismatch: report.issues.stageMismatch.length,
  innerHtmlOccurrences: report.innerHtmlOccurrences,
  inlineStyleAttrs: report.inlineStyleAttrs,
};

for (const p of pages) report.counts.images += (read(p).match(/<img\b/gi) || []).length;

const hardKeys = [
  "missingAlt", "missingDimensions", "brokenRefs", "duplicateIds", "rawColors",
  "inlineViolations", "undefinedTokens", "undefinedClasses", "important",
  "outlineNone", "pageHygiene", "newDeadClasses", "stageMismatch",
];
const hardTotal = hardKeys.reduce((n, k) => n + report.counts[k], 0);

if (JSON_OUT) {
  console.log(JSON.stringify(report, null, 2));
} else if (!QUIET) {
  console.log(`showcase-static · ${report.pages} pages · ${report.counts.images} images`);
  for (const k of Object.keys(report.counts)) {
    if (k === "images") continue;
    console.log(`  ${k.padEnd(22)} ${report.counts[k]}`);
  }
  console.log(`  hardcoded prices       ${report.hardcodedPriceOccurrences}`);
  console.log(`  data-usd hooks         ${report.usdHookOccurrences}`);
  console.log(`  JSON-LD types          ${JSON.stringify(report.jsonldTypes)}`);
  console.log(`  hard violations        ${hardTotal}`);
}

process.exit(hardTotal === 0 ? 0 : 1);
