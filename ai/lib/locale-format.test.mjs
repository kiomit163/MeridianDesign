import { test } from "node:test";
import assert from "node:assert/strict";
import { direction, formatDate, formatNumber, pluralCategory, formatList } from "./locale-format.mjs";

const D = new Date("2026-11-28T12:00:00Z");

test("locale 必填，缺一即失败", () => {
  assert.throws(() => formatDate(D, {}), /requires locale/);
  assert.throws(() => formatNumber(1, {}), /requires locale/);
  assert.throws(() => pluralCategory(1, {}), /requires locale/);
  assert.throws(() => formatList(["a"], {}), /requires locale/);
  assert.throws(() => direction(), /required/);
});

test("五个目标 locale 的日期与数字符合 Intl", () => {
  for (const locale of ["en-US", "de-DE", "ar", "en-CA", "fr-CA"]) {
    assert.equal(formatDate(D, { locale }), new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" }).format(D));
    assert.equal(formatNumber(1234.5, { locale }), new Intl.NumberFormat(locale).format(1234.5));
  }
});

test("复数边界：0/1/2 在 en/de/fr/ar 的分类符合 Intl", () => {
  for (const locale of ["en-US", "de-DE", "fr-CA", "ar"]) {
    for (const n of [0, 1, 2, 5, 11, 100]) assert.equal(pluralCategory(n, { locale }), new Intl.PluralRules(locale).select(n), `${locale}/${n}`);
  }
  assert.equal(pluralCategory(0, { locale: "fr-CA" }), "one", "法语 0 属 one");
  assert.equal(pluralCategory(2, { locale: "ar" }), "two", "阿拉伯语 2 属 two");
});

test("RTL 判定按 base language，不按 region", () => {
  assert.equal(direction("ar"), "rtl");
  assert.equal(direction("ar-AE"), "rtl");
  assert.equal(direction("en-CA"), "ltr");
  assert.equal(direction("fr-CA"), "ltr");
});

test("列表与非法输入", () => {
  assert.match(formatList(["A", "B", "C"], { locale: "en-US" }), /A, B, and C/);
  for (const bad of [NaN, Infinity, "1", null]) {
    assert.throws(() => formatNumber(bad, { locale: "de-DE" }), /finite number/);
    assert.throws(() => pluralCategory(bad, { locale: "de-DE" }), /finite number/);
  }
  assert.throws(() => formatDate(new Date("x"), { locale: "en-US" }), /valid Date/);
});
