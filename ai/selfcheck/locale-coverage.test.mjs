import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";

const doc = JSON.parse(readFileSync("ai/selfcheck/locale-coverage.json", "utf8"));
const by = Object.fromEntries(doc.targets.map((t) => [t.locale, t]));

test("五个目标 locale 都有明确状态（en/de/ar/en-CA/fr-CA）", () => {
  for (const l of ["en", "de", "ar", "en-CA", "fr-CA"]) assert.ok(by[l], `缺 ${l}`);
});

test("complete 的语言包存在；pending 不得挂译文冒充完成", () => {
  for (const t of doc.targets) {
    if (t.status === "complete") {
      const p = t.source.startsWith("i18n/") ? t.source : `i18n/${t.source}`;
      assert.ok(t.source && existsSync(p), `${t.locale} 源缺失`);
    } else if (t.status === "pending") {
      assert.equal(t.source, null, `${t.locale} pending 却挂了 source`);
    }
  }
});

test("伪本地化不是市场语言", () => {
  assert.equal(by["en-XA"].status, "test-only");
  assert.equal(by["en-XA"].market, null);
});
