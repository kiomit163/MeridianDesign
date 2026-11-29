import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const REPO = resolve(fileURLToPath(new URL("../../", import.meta.url)));
const ROOT = join(REPO, "showcase/dtc-storefront/still-house");
const js = readFileSync(join(ROOT, "assets/js/site.js"), "utf8");

const catalogSource = /const CATALOG = (\{[\s\S]*?\n  \});/.exec(js)?.[1];
const CATALOG = new Function(
  'const V = (name, stock) => ({ id: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"), name, price: null, stock });'
  + `return ${catalogSource};`,
)();

const pages = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) {
      if (!/\/(reports|\.design-qa)$/.test(p.replace(/\\/g, "/"))) walk(p);
    } else if (p.endsWith(".html")) pages.push(p);
  }
})(ROOT);

const rel = (p) => p.slice(ROOT.length + 1).replace(/\\/g, "/");
const read = (p) => readFileSync(p, "utf8");
const jsonld = (html) => [...html.matchAll(/<script type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/g)]
  .map((m) => JSON.parse(m[1]));
const productDirs = readdirSync(join(ROOT, "products")).filter((d) => statSync(join(ROOT, "products", d)).isDirectory());

test("CATALOG covers exactly the 11 product pages", () => {
  assert.deepEqual(Object.keys(CATALOG).sort(), productDirs.sort());
});

test("PDP: displayed price, data-usd and JSON-LD agree with CATALOG", () => {
  for (const slug of productDirs) {
    const html = read(join(ROOT, "products", slug, "index.html"));
    const cat = CATALOG[slug];
    assert.ok(cat, `${slug} missing from CATALOG`);
    const display = /data-price-display data-usd="(\d+)">([^<]+)</.exec(html);
    assert.ok(display, `${slug}: price display hook missing`);
    assert.equal(Number(display[1]), cat.price, `${slug}: data-usd drift`);
    assert.equal(display[2].trim(), `$${(cat.price / 100).toFixed(2)}`, `${slug}: visible price drift`);
    const product = jsonld(html).find((d) => d["@type"] === "Product");
    assert.equal(Number(product.offers.lowPrice), cat.price / 100, `${slug}: JSON-LD price drift`);
    assert.equal(Number(product.offers.highPrice), cat.price / 100, `${slug}: JSON-LD high price drift`);
  }
});

test("PDP: AggregateRating equals the visible rating and review count", () => {
  for (const slug of productDirs) {
    const html = read(join(ROOT, "products", slug, "index.html"));
    const visible = /(\d(?:\.\d)?)\s*·\s*(\d+)\s+reviews/.exec(html);
    assert.ok(visible, `${slug}: visible rating missing`);
    const product = jsonld(html).find((d) => d["@type"] === "Product");
    assert.ok(product.aggregateRating, `${slug}: AggregateRating missing`);
    assert.equal(String(product.aggregateRating.ratingValue), visible[1], `${slug}: rating drift`);
    assert.equal(Number(product.aggregateRating.reviewCount), Number(visible[2]), `${slug}: review count drift`);
  }
});

test("PDP: AggregateOffer offerCount equals the colour selector size", () => {
  for (const slug of productDirs) {
    const html = read(join(ROOT, "products", slug, "index.html"));
    const product = jsonld(html).find((d) => d["@type"] === "Product");
    const buybox = /<div class="sf-buybox2">([\s\S]*?)<div class="sf-buyrow2">/.exec(html)?.[1] || "";
    const colours = (buybox.match(/data-color="/g) || []).length;
    assert.equal(product.offers.offerCount, Math.max(1, colours), `${slug}: offerCount drift`);
  }
});

test("PDP: BreadcrumbList is present and has 4 positions", () => {
  for (const slug of productDirs) {
    const list = jsonld(read(join(ROOT, "products", slug, "index.html")))
      .find((d) => d["@type"] === "BreadcrumbList");
    assert.ok(list, `${slug}: BreadcrumbList missing`);
    assert.equal(list.itemListElement.length, 4, `${slug}: breadcrumb depth`);
    assert.deepEqual(list.itemListElement.map((i) => i.position), [1, 2, 3, 4]);
  }
});

test("Product cards: data-add price agrees with CATALOG for its slug", () => {
  for (const p of pages) {
    const html = read(p);
    for (const m of html.matchAll(/data-add[^>]*data-slug="([a-z-]+)"[^>]*data-price="(\d+)"/g)) {
      const cat = CATALOG[m[1]];
      if (!cat) continue;
      assert.equal(Number(m[2]), cat.price, `${rel(p)}: card price drift for ${m[1]}`);
    }
  }
});

test("Compare-at prices carry a verified 30-day-low basis", () => {
  const verified = Object.values(CATALOG)
    .filter((p) => p.compareAtVerified === true)
    .map((p) => p.compareAt);
  for (const p of pages) {
    const html = read(p);
    assert.doesNotMatch(html, /<span class="sf-price--compare">\$/, `${rel(p)}: bare compare price`);
    for (const m of html.matchAll(/data-compare-usd="(\d+)"/g)) {
      assert.ok(verified.includes(Number(m[1])), `${rel(p)}: compare price ${m[1]} has no verified basis`);
    }
  }
  for (const slug of productDirs) {
    const html = read(join(ROOT, "products", slug, "index.html"));
    const shown = /\d+/.exec(html.match(/data-compare-usd="(\d+)"/)?.[1] ?? "");
    if (shown && CATALOG[slug].compareAt) {
      assert.equal(Number(shown[0]), CATALOG[slug].compareAt, `${slug}: compare-at drift`);
      assert.equal(CATALOG[slug].compareAtVerified, true, `${slug}: compare-at not verified`);
    }
  }
});

test("Consent banner: Reject all and Accept all carry the same button variant", () => {
  for (const p of pages) {
    const html = read(p);
    const reject = /<button class="([^"]*)"[^>]*data-cookie-reject/.exec(html);
    const accept = /<button class="([^"]*)"[^>]*data-cookie-accept/.exec(html);
    if (!reject || !accept) continue;
    assert.equal(reject[1], accept[1], `${rel(p)}: consent weight differs`);
  }
});

test("No stale static delivery dates outside order history", () => {
  const DATE = /Arrives\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+\d{1,2}\s*[–—-]\s*\d{1,2}/;
  for (const p of pages) {
    if (rel(p).startsWith("account/orders/")) continue;
    assert.doesNotMatch(read(p), DATE, `${rel(p)}: hard-coded delivery date`);
  }
});

test("Journal: every article has Article JSON-LD", () => {
  for (const p of pages.filter((x) => rel(x).startsWith("journal/") && rel(x) !== "journal/index.html")) {
    const articles = jsonld(read(p)).filter((d) => d["@type"] === "Article");
    assert.equal(articles.length, 1, `${rel(p)}: Article JSON-LD missing`);
  }
});
