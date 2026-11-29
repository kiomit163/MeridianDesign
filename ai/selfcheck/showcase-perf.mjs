#!/usr/bin/env node
/**
 * Still House performance gate — LCP/CLS via PerformanceObserver over CDP.
 * Thresholds: LCP ≤ 2500 ms, CLS ≤ 0.1.
 */
import { launch, sleep } from "./lib/cdp.mjs";

const BASE = "showcase/dtc-storefront/still-house/";
const PAGES = ["index.html", "shop/index.html", "products/arden-carafe/index.html"];
const observer = `
window.__perf = { lcp: 0, cls: 0 };
try {
  new PerformanceObserver((list) => {
    for (const e of list.getEntries()) window.__perf.lcp = Math.max(window.__perf.lcp, e.startTime);
  }).observe({ type: "largest-contentful-paint", buffered: true });
} catch (e) {}
try {
  new PerformanceObserver((list) => {
    for (const e of list.getEntries()) if (!e.hadRecentInput) window.__perf.cls += e.value;
  }).observe({ type: "layout-shift", buffered: true });
} catch (e) {}
`;

const cdp = await launch({ port: 9364, width: 1440, height: 900 });
await cdp.send("Page.addScriptToEvaluateOnNewDocument", { source: observer });
let failed = false;
const rows = [];
try {
  for (const page of PAGES) {
    await cdp.navigate(BASE + page);
    await sleep(2500);
    const p = await cdp.evaluate("window.__perf");
    const row = { page, lcp: Math.round(p.lcp), cls: Number(p.cls.toFixed(4)) };
    row.ok = row.lcp > 0 && row.lcp <= 2500 && row.cls <= 0.1;
    if (!row.ok) failed = true;
    rows.push(row);
    console.log(`${row.ok ? "PASS" : "FAIL"}  ${page} · LCP ${row.lcp}ms · CLS ${row.cls}`);
  }
} finally {
  await cdp.close();
}
console.log(`\nperf: ${failed ? "FAIL" : "PASS"} (${rows.length} pages; LCP ≤2500ms, CLS ≤0.1)`);
process.exit(failed ? 1 : 0);
