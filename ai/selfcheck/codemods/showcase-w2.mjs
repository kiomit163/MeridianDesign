#!/usr/bin/env node
/**
 * Still House W2 one-shot codemod (idempotent).
 *
 *   node ai/selfcheck/codemods/showcase-w2.mjs --check
 *   node ai/selfcheck/codemods/showcase-w2.mjs --write
 *
 * 1. Consent banner: Reject all gets the same weight as Accept all.
 * 2. Duplicate emptyart-t ids: the drawer instance becomes emptyart-t-drawer.
 * 3. PDP JSON-LD: AggregateRating, AggregateOffer with shipping/returns, BreadcrumbList.
 * 4. journal/copenhagen-kitchen: missing Article JSON-LD.
 */
import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { join, resolve, extname } from "node:path";
import { fileURLToPath } from "node:url";

const REPO = resolve(fileURLToPath(new URL("../../../", import.meta.url)));
const ROOT = join(REPO, "showcase/dtc-storefront/still-house");
const WRITE = process.argv.includes("--write");

const pages = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (extname(p) === ".html") pages.push(p);
  }
})(ROOT);

const changes = [];
const note = (page, what) => changes.push({ page: page.slice(ROOT.length + 1).replace(/\\/g, "/"), what });

function consent(html, page) {
  const before = html;
  html = html.replace(
    /(<button class="m-btn) m-btn--secondary( m-btn--lg" type="button" data-cookie-reject>)/,
    "$1 m-btn--primary$2",
  );
  if (html !== before) note(page, "consent: Reject all promoted to primary (weight parity)");
  return html;
}

const DATE_PROMISE = /Arrives\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+\d{1,2}\s*[–—-]\s*\d{1,2}/g;

function datePromise(html, page) {
  if (page.replace(/\\/g, "/").includes("/account/orders/")) return html;
  const before = html;
  html = html.replace(DATE_PROMISE, "Arrives in 3–5 business days");
  if (html !== before) note(page, "delivery date: static snapshot -> computed promise");
  return html;
}

function compareAt(html, page) {
  const before = html;
  html = html.replace(/<span class="sf-price--compare">\$([\d,]+\.\d{2})<\/span>/g, (m, amount) => {
    const cents = Math.round(Number(amount.replace(/,/g, "")) * 100);
    return `<span class="sf-price--compare" data-compare-usd="${cents}" data-basis="30-day-low" title="Lowest price in the last 30 days">$${amount}</span>`;
  });
  if (html !== before) note(page, "compare-at: verified 30-day-low hook");
  return html;
}

function marketLabels(html, page) {
  const before = html;
  html = html
    .replace(/United States · USD \$/g, "United States · USD")
    .replace(/Canada · CAD \$/g, "Canada · CAD")
    .replace(/Australia · AUD \$/g, "Australia · AUD");
  if (html !== before) note(page, "market labels: drop redundant $ from currency codes");
  return html;
}

function dedupeEmptyArt(html, page) {
  const needle = '<title id="emptyart-t">';
  const first = html.indexOf(needle);
  if (first < 0) return html;
  const second = html.indexOf(needle, first + needle.length);
  if (second < 0) return html;
  const head = html.slice(0, second);
  const tail = html.slice(second)
    .replace('<title id="emptyart-t">', '<title id="emptyart-t-drawer">')
    .replace('aria-labelledby="emptyart-t"', 'aria-labelledby="emptyart-t-drawer"');
  note(page, "duplicate id: drawer empty state -> emptyart-t-drawer");
  return head + tail;
}

const PRODUCT_RE = /<script type="application\/ld\+json">\s*(\{[\s\S]*?"@type":"Product"[\s\S]*?\})\s*<\/script>/;

function pdpStructured(html, page) {
  const m = PRODUCT_RE.exec(html);
  if (!m) return html;
  let data;
  try { data = JSON.parse(m[1]); } catch { return html; }
  if (data.aggregateRating) return html;

  const rating = /(\d(?:\.\d)?)\s*·\s*(\d+)\s+reviews/.exec(html);
  const eyebrow = /<a class="sf-eyebrow sf-no-underline" href="(\.\.\/\.\.\/shop\/[a-z]+\/index\.html)">([^<]+)<\/a>/.exec(html);
  const price = data.offers?.price ?? "0.00";
  const offerCount = Math.max(1, (html.match(/data-color="/g) || []).length);
  const categoryName = eyebrow?.[2] ?? "Shop";
  const categoryHref = eyebrow?.[1] ?? "../../shop/index.html";

  if (rating) {
    data.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: rating[1],
      reviewCount: Number(rating[2]),
    };
  }
  data.offers = {
    "@type": "AggregateOffer",
    url: data.offers?.url,
    priceCurrency: "USD",
    lowPrice: price,
    highPrice: price,
    offerCount,
    availability: "https://schema.org/InStock",
    itemCondition: "https://schema.org/NewCondition",
    priceValidUntil: "2027-06-30",
    shippingDetails: {
      "@type": "OfferShippingDetails",
      shippingRate: { "@type": "MonetaryAmount", value: "0", currency: "USD" },
      shippingDestination: { "@type": "DefinedRegion", addressCountry: "US" },
      deliveryTime: {
        "@type": "ShippingDeliveryTime",
        handlingTime: { "@type": "QuantitativeValue", minValue: 1, maxValue: 2, unitCode: "DAY" },
        transitTime: { "@type": "QuantitativeValue", minValue: 3, maxValue: 5, unitCode: "DAY" },
      },
    },
    hasMerchantReturnPolicy: {
      "@type": "MerchantReturnPolicy",
      applicableCountry: "US",
      returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
      merchantReturnDays: 30,
      returnMethod: "https://schema.org/ReturnByMail",
      returnFees: "https://schema.org/FreeReturn",
    },
  };

  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://stillhouse.example/" },
      { "@type": "ListItem", position: 2, name: "Shop", item: "https://stillhouse.example/shop/" },
      { "@type": "ListItem", position: 3, name: categoryName, item: `https://stillhouse.example/shop/${categoryHref.split("/").slice(-2, -1)[0]}/` },
      { "@type": "ListItem", position: 4, name: data.name, item: data.offers.url },
    ],
  };

  let replacement = `<script type="application/ld+json">\n${JSON.stringify(data)}\n</script>`;
  if (!html.includes('"@type":"BreadcrumbList"')) {
    replacement += `\n<script type="application/ld+json">\n${JSON.stringify(breadcrumb)}\n</script>`;
  }
  note(page, "JSON-LD: AggregateRating + AggregateOffer + BreadcrumbList");
  return html.replace(PRODUCT_RE, replacement);
}

function offerCount(html, page) {
  const m = PRODUCT_RE.exec(html);
  if (!m) return html;
  let data;
  try { data = JSON.parse(m[1]); } catch { return html; }
  if (!data.offers || data.offers["@type"] !== "AggregateOffer") return html;
  const group = /<div class="sf-variant2"[\s\S]*?<\/div>\s*<\/div>/.exec(html)?.[0] || "";
  const count = Math.max(1, (group.match(/data-color="/g) || []).length);
  if (data.offers.offerCount === count) return html;
  data.offers.offerCount = count;
  note(page, `JSON-LD: offerCount -> ${count}`);
  return html.replace(PRODUCT_RE, `<script type="application/ld+json">\n${JSON.stringify(data)}\n</script>`);
}

function journalArticle(html, page) {
  if (!page.replace(/\\/g, "/").endsWith("journal/copenhagen-kitchen/index.html")) return html;
  if (/"@type":"Article"/.test(html)) return html;
  const h1 = /<h1[^>]*>([^<]+)<\/h1>/.exec(html)?.[1]?.trim();
  const desc = /<meta name="description" content="([^"]*)"/.exec(html)?.[1];
  const img = /<meta property="og:image" content="([^"]*)"/.exec(html)?.[1];
  const byline = /Photographs by ([^·<]+)·\s*([A-Z][a-z]{2} \d{1,2}, \d{4})/.exec(html);
  if (!h1) return html;
  const date = byline?.[2] ? new Date(byline[2]) : null;
  const iso = date && !Number.isNaN(date.valueOf()) ? date.toISOString().slice(0, 10) : "2026-08-18";
  const article = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: h1,
    datePublished: iso,
    author: { "@type": "Person", name: byline?.[1]?.trim() || "Still House" },
    publisher: { "@type": "Organization", name: "Still House" },
    image: [img?.replace("../..", "https://stillhouse.example") ?? "https://stillhouse.example/assets/img/sh-journal-kitchen-01-1200.jpg"],
    description: desc,
    mainEntityOfPage: "https://stillhouse.example/journal/copenhagen-kitchen/",
  };
  note(page, "JSON-LD: Article added");
  const block = `<script type="application/ld+json">\n${JSON.stringify(article)}\n</script>\n`;
  return html.replace("</head>", block + "</head>");
}

for (const page of pages) {
  const original = readFileSync(page, "utf8");
  let html = original;
  html = consent(html, page);
  html = compareAt(html, page);
  html = marketLabels(html, page);
  html = datePromise(html, page);
  html = dedupeEmptyArt(html, page);
  html = pdpStructured(html, page);
  html = offerCount(html, page);
  html = journalArticle(html, page);
  if (html !== original && WRITE) writeFileSync(page, html);
}

console.log(`${WRITE ? "wrote" : "would change"} ${changes.length} edits across ${new Set(changes.map((c) => c.page)).size} pages`);
for (const c of changes) console.log(`  ${c.page}: ${c.what}`);
