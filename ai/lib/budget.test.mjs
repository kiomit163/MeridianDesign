import { test } from "node:test";
import assert from "node:assert/strict";
import { evaluateBudget } from "./budget.mjs";

const budgets = {
  lcp: { mobileBytes: 100, desktopBytes: 200, rasterFormats: ["avif", "webp"] },
  firstScreenImagesBytes: 1000,
  ownJsInitialBytes: 500,
  asyncThirdPartyBytes: 200,
  syncThirdPartyBytes: 20,
  fonts: { maxFiles: 2, totalBytes: 300 },
  transferBytes: 5000,
};

const base = {
  lcp: { bytes: 50, format: "avif" },
  firstScreenImagesBytes: 900,
  ownJsBytes: 400,
  asyncThirdPartyBytes: 100,
  syncThirdPartyBytes: 0,
  fonts: { files: 2, bytes: 250 },
  transferBytes: 4000,
};

test("预算内：pass", () => {
  assert.equal(evaluateBudget(base, budgets).status, "pass");
});

test("人为超预算图片/字体/同步脚本：fail 且逐项点名", () => {
  const r = evaluateBudget({
    ...base,
    firstScreenImagesBytes: 2000,
    fonts: { files: 3, bytes: 900 },
    syncThirdPartyBytes: 64,
    lcp: { bytes: 500, format: "jpeg" },
  }, budgets);
  assert.equal(r.status, "fail");
  const ids = r.fails.map((c) => c.id);
  for (const id of ["first-screen-images", "fonts-files", "fonts-bytes", "sync-third-party", "lcp-mobile"])
    assert.ok(ids.includes(id), `未点名 ${id}: ${ids.join(",")}`);
});

test("LCP 非位图/缺失：not-run，不默认通过", () => {
  const svg = evaluateBudget({ ...base, lcp: { bytes: 10, format: "svg" } }, budgets);
  assert.equal(svg.status, "incomplete");
  assert.ok(svg.notRun.some((c) => c.id === "lcp-format"));
  const missing = evaluateBudget({ ...base, lcp: null }, budgets);
  assert.equal(missing.status, "incomplete");
});

test("外部三方未测量（null）：not-run", () => {
  const r = evaluateBudget({ ...base, syncThirdPartyBytes: null, asyncThirdPartyBytes: null }, budgets);
  assert.equal(r.status, "incomplete");
  assert.ok(r.notRun.some((c) => c.id === "sync-third-party"));
  assert.ok(r.notRun.some((c) => c.id === "async-third-party"));
});
