#!/usr/bin/env node
/**
 * Showcase visual regression — zero-dependency PNG capture + pixel diff over CDP.
 *
 *   node ai/selfcheck/showcase-visual.mjs --update     # write candidate baselines
 *   node ai/selfcheck/showcase-visual.mjs --check      # compare against baselines
 *
 * Artifacts: <root>/.design-qa/{expected,actual,diff}/<slug>--<width>.png
 */
import { mkdirSync, readFileSync, writeFileSync, existsSync, readdirSync, rmSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { inflateSync, deflateSync } from "node:zlib";
import { launch, root as REPO, sleep } from "./lib/cdp.mjs";
import { parseQaYaml } from "./lib/qa-yaml.mjs";
import { runQuantifiedAestheticAssertions } from "./lib/quantified-aesthetic.mjs";

const argv = process.argv.slice(2);
const has = (f) => argv.includes(f);
const opt = (name, fallback) => {
  const i = argv.indexOf(name);
  return i >= 0 && argv[i + 1] ? argv[i + 1] : fallback;
};

const MODE = has("--update") ? "update" : has("--check") ? "check" : "update";
const ROOT = resolve(opt("--root", join(REPO, "showcase/dtc-storefront/still-house")));
const OUT = resolve(opt("--out", join(ROOT, ".design-qa")));
const QA_PATH = resolve(REPO, "showcase/dtc-storefront/still-house/design.qa.yaml");
const QA_VISUAL = parseQaYaml(readFileSync(QA_PATH, "utf8")).visual || {};
const VIEWPORTS = opt("--viewports", (QA_VISUAL.viewports || [375, 768, 1440]).join(",")).split(",").map(Number).filter(Boolean);
const THRESHOLD = Number(opt("--threshold", String(QA_VISUAL.threshold_ratio ?? 0.001)));
const TOLERANCE = Number(opt("--tolerance", String(QA_VISUAL.tolerance_channel ?? 12)));
const MASKS = QA_VISUAL.masks || ["[data-mask]", ".sf-delivery", "[data-delivery]"];
const PAGES = (opt("--pages", "") || (QA_VISUAL.routes || []).join(",")).split(",").filter(Boolean);
if (has("--help")) {
  console.log(JSON.stringify({ source: QA_PATH, pages: PAGES, viewports: VIEWPORTS, threshold: THRESHOLD, tolerance: TOLERANCE, masks: MASKS }, null, 2));
  process.exit(0);
}

const CART_FIXTURE = JSON.stringify([
  { slug: "arden-carafe", variant: "Clear", qty: 1, price: 6800, name: "Arden Carafe", img: "sh-pdp-arden-01" },
  { slug: "sable-mug", variant: "Sand", qty: 2, price: 2800, name: "Sable Stoneware Mug", img: "sh-prod-mug-01" },
]);

const STABILIZE = `
(() => {
  const style = document.createElement('style');
  style.textContent = [
    '*,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important;transition-duration:0s!important;transition-delay:0s!important}',
    'html{scroll-behavior:auto!important}',
    '::-webkit-scrollbar{display:none!important}',
    ${JSON.stringify(MASKS.join(",") + "{visibility:hidden!important}")},
  ].join('\\n');
  document.documentElement.appendChild(style);
})();`;

function slug(page) {
  return page.replace(/\/index\.html$/, "").replace(/\.html$/, "").replace(/[\\/]+/g, "-") || "home";
}
function archetypeOf(page) {
  if (page.startsWith("admin/")) return "admin";
  if (page === "index.html") return "homepage";
  if (page.startsWith("shop/") || page.startsWith("search/")) return "plp";
  if (page.startsWith("products/")) return "pdp";
  if (page.startsWith("cart/")) return "cart";
  if (page.startsWith("checkout/")) return "checkout";
  if (page.startsWith("journal/")) return "editorial";
  return "utility";
}

/* ---------------------------------------------------------------- PNG --- */
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(buf) {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}
function encodePNG(w, h, rgba) {
  const stride = w * 4;
  const raw = Buffer.alloc((stride + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (stride + 1)] = 0;
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 6 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}
function decodePNG(buf) {
  let pos = 8;
  let w = 0, h = 0, depth = 0, colorType = 0;
  const idat = [];
  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos);
    const type = buf.toString("ascii", pos + 4, pos + 8);
    const data = buf.subarray(pos + 8, pos + 8 + len);
    if (type === "IHDR") {
      w = data.readUInt32BE(0);
      h = data.readUInt32BE(4);
      depth = data[8];
      colorType = data[9];
    } else if (type === "IDAT") idat.push(data);
    else if (type === "IEND") break;
    pos += 12 + len;
  }
  if (depth !== 8) throw new Error(`unsupported PNG bit depth ${depth}`);
  const bpp = colorType === 6 ? 4 : colorType === 2 ? 3 : colorType === 0 ? 1 : 0;
  if (!bpp) throw new Error(`unsupported PNG color type ${colorType}`);
  const raw = inflateSync(Buffer.concat(idat));
  const stride = w * bpp;
  const out = Buffer.alloc(w * h * 4);
  let prev = Buffer.alloc(stride);
  let p = 0;
  for (let y = 0; y < h; y++) {
    const filter = raw[p++];
    const line = Buffer.from(raw.subarray(p, p + stride));
    p += stride;
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? line[x - bpp] : 0;
      const b = prev[x];
      const c = x >= bpp ? prev[x - bpp] : 0;
      let v = line[x];
      if (filter === 1) v += a;
      else if (filter === 2) v += b;
      else if (filter === 3) v += Math.floor((a + b) / 2);
      else if (filter === 4) {
        const q = a + b - c;
        const pa = Math.abs(q - a), pb = Math.abs(q - b), pc = Math.abs(q - c);
        v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      }
      line[x] = v & 0xff;
    }
    for (let x = 0; x < w; x++) {
      const o = (y * w + x) * 4;
      if (bpp >= 3) {
        out[o] = line[x * bpp];
        out[o + 1] = line[x * bpp + 1];
        out[o + 2] = line[x * bpp + 2];
        out[o + 3] = bpp === 4 ? line[x * bpp + 3] : 255;
      } else {
        out[o] = out[o + 1] = out[o + 2] = line[x];
        out[o + 3] = 255;
      }
    }
    prev = line;
  }
  return { w, h, data: out };
}
function diffPNG(a, b, tolerance = 12) {
  if (a.w !== b.w || a.h !== b.h) {
    return { sameSize: false, changed: a.w * a.h, ratio: 1, image: null };
  }
  const out = Buffer.alloc(a.w * a.h * 4);
  let changed = 0;
  for (let i = 0; i < a.data.length; i += 4) {
    const dr = Math.abs(a.data[i] - b.data[i]);
    const dg = Math.abs(a.data[i + 1] - b.data[i + 1]);
    const db = Math.abs(a.data[i + 2] - b.data[i + 2]);
    const diff = Math.max(dr, dg, db);
    if (diff > tolerance) {
      changed++;
      out[i] = 220; out[i + 1] = 38; out[i + 2] = 38; out[i + 3] = 255;
    } else {
      const gray = Math.round((a.data[i] + a.data[i + 1] + a.data[i + 2]) / 3 * 0.35 + 255 * 0.65);
      out[i] = out[i + 1] = out[i + 2] = gray; out[i + 3] = 255;
    }
  }
  return { sameSize: true, changed, ratio: changed / (a.w * a.h), image: { w: a.w, h: a.h, data: out } };
}

/* -------------------------------------------------------------- driver --- */
// Baselines are rasterised per OS: font hinting differs between Windows and Linux.
const PLATFORM = process.platform;
const dirs = {
  expected: join(OUT, "expected", PLATFORM),
  actual: join(OUT, "actual", PLATFORM),
  diff: join(OUT, "diff", PLATFORM),
  reports: join(OUT, "reports"),
};
for (const d of Object.values(dirs)) mkdirSync(d, { recursive: true });

const results = [];
const cdp = await launch({ port: 9341, width: 1440, height: 900 });
let failed = false;
let seedScriptId = null;

try {
  for (const page of PAGES) {
    if (seedScriptId) await cdp.send("Page.removeScriptToEvaluateOnNewDocument", { identifier: seedScriptId });
    const seed = /^(cart|checkout)\//.test(page);
    const added = await cdp.send("Page.addScriptToEvaluateOnNewDocument", {
      source:
        `try{localStorage.setItem('sh.cookie.v1','all')}catch(e){}` + (seed
          ? `try{localStorage.setItem('sh.cart.v1', ${JSON.stringify(CART_FIXTURE)});}catch(e){}`
          : "try{localStorage.removeItem('sh.cart.v1');}catch(e){}"),
    });
    seedScriptId = added.identifier;

    for (const width of VIEWPORTS) {
      await cdp.viewport(width, 900);
      await cdp.navigate(`showcase/dtc-storefront/still-house/${page}`);
      await cdp.evaluate(STABILIZE);
      await cdp.evaluate(
        `(() => {
          for (const img of document.images) { img.loading = 'eager'; img.decoding = 'sync'; }
          const ready = Promise.all(['fonts' in document ? document.fonts.ready : null,
            ...[...document.images].map((i) => i.complete ? null : new Promise((r) => { i.onload = i.onerror = r; }))]);
          return Promise.race([ready.then(() => true), new Promise((r) => setTimeout(() => r(true), 8000))]);
        })()`,
        true,
      );
      await sleep(400);

      const metrics = await cdp.send("Page.getLayoutMetrics");
      const size = metrics.cssContentSize;
      const clip = { x: 0, y: 0, width: Math.ceil(size.width), height: Math.ceil(size.height), scale: 1 };
      const shot = await cdp.send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true, clip });
      const png = Buffer.from(shot.data, "base64");
      const name = `${slug(page)}--${width}.png`;
      const actualPath = join(dirs.actual, name);
      writeFileSync(actualPath, png);
      const expectedPath = join(dirs.expected, name);
      const entry = { page, width, name, width_px: clip.width, height_px: clip.height };
      entry.quantified = await runQuantifiedAestheticAssertions(cdp, { id: slug(page), archetype: archetypeOf(page) }, { width, height: 900 });
      if (MODE === "check" && entry.quantified.violations.length) failed = true;
      if (entry.quantified.violations.length) {
        console.log(`quant-fail    ${name} · ${entry.quantified.violations.length} 项`);
      }

      if (MODE === "update" || !existsSync(expectedPath)) {
        writeFileSync(expectedPath, png);
        entry.result = "baseline";
      } else {
        const diff = diffPNG(decodePNG(readFileSync(expectedPath)), decodePNG(png), TOLERANCE);
        entry.changed_px = diff.changed;
        entry.ratio = Number(diff.ratio.toFixed(6));
        if (!diff.sameSize) {
          entry.result = "size-mismatch";
          failed = true;
        } else if (diff.ratio > THRESHOLD) {
          entry.result = "diff";
          failed = true;
          writeFileSync(join(dirs.diff, name), encodePNG(diff.image.w, diff.image.h, diff.image.data));
        } else {
          entry.result = "pass";
        }
      }
      results.push(entry);
      console.log(`${entry.result.padEnd(13)} ${name} · ${clip.width}×${clip.height}${entry.ratio != null ? ` · ${(entry.ratio * 100).toFixed(3)}%` : ""}`);
    }
  }
} finally {
  await cdp.close();
}

const report = {
  mode: MODE,
  root: ROOT,
  threshold: THRESHOLD,
  viewports: VIEWPORTS,
  pages: PAGES.length,
  shots: results.length,
  failed: results.filter((r) => r.result === "diff" || r.result === "size-mismatch").length,
  quantified_failures: results.filter((r) => r.quantified?.violations?.length).length,
  quantified_notes: results.filter((r) => r.quantified?.notes?.length).length,
  results,
};
writeFileSync(join(dirs.reports, `visual-${PLATFORM}-${new Date().toISOString().slice(0, 10)}.json`), JSON.stringify(report, null, 2));
const reportOnly = process.env.SHOWCASE_VISUAL_REPORT_ONLY === "1";
console.log(`visual ${MODE}: ${results.length} shots, ${report.failed} failing${reportOnly ? " (report-only)" : ""}`);
if (reportOnly) console.log("CI report-only: diffs uploaded as artifacts; the signed local baseline remains the gate.");
process.exit(failed && !reportOnly ? 1 : 0);
