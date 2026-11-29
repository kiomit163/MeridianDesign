import { test } from "node:test";
import assert from "node:assert/strict";
import { formatPrice, resolveCurrency } from "./price.mjs";

const fmt = (amount, market, locale, currency) => formatPrice({ amount, market, locale, currency });

test("Price：market 与 locale 同时必需，缺一即失败（不得静默默认）", () => {
  assert.throws(() => fmt(10, undefined, "de-DE"), /requires market/);
  assert.throws(() => fmt(10, "de-DE", undefined), /requires locale/);
  assert.throws(() => fmt(10, "", "de-DE"), /requires market/);
  assert.throws(() => fmt(10, "de-DE", ""), /requires locale/);
});

test("Price：五个目标 locale 的货币格式符合 Intl（en-US/de-DE/ar/en-CA/fr-CA）", () => {
  const cases = [
    [1234.5, "en-US", "en-US"],
    [1234.5, "de-DE", "de-DE"],
    [1234.5, "ar-AE", "ar"],
    [1234.5, "en-CA", "en-CA"],
    [1234.5, "fr-CA", "fr-CA"],
  ];
  for (const [amount, market, locale] of cases) {
    const expected = new Intl.NumberFormat(locale, {
      style: "currency", currency: resolveCurrency(market), minimumFractionDigits: 2, maximumFractionDigits: 2,
    }).format(amount);
    assert.equal(fmt(amount, market, locale), expected, `${market}/${locale}`);
  }
});

test("Price：CA 双语市场同一金额给出不同 locale 格式", () => {
  assert.notEqual(fmt(1234.5, "en-CA", "en-CA"), fmt(1234.5, "fr-CA", "fr-CA"));
  assert.equal(fmt(1234.5, "en-CA", "fr-CA"), fmt(1234.5, "fr-CA", "fr-CA"), "locale 决定格式，不是 market");
});

test("Price：0、负数、极值、非法类型都有明确结果", () => {
  assert.match(fmt(0, "de-DE", "de-DE"), /0/);
  assert.match(fmt(-5, "en-US", "en-US"), /-/);
  assert.match(fmt(1e9, "en-US", "en-US"), /1,000,000,000/);
  for (const bad of ["10", null, undefined, NaN, Infinity, {}])
    assert.throws(() => fmt(bad, "en-US", "en-US"), /finite number/);
});

test("Price：未知 market 必须报错，不猜货币", () => {
  assert.throws(() => fmt(10, "xx-XX", "en-US"), /unknown market/);
  assert.equal(fmt(10, "xx-XX", "en-US", "USD"), new Intl.NumberFormat("en-US", {
    style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2,
  }).format(10), "显式 currency 可覆盖未知 market，但仍是调用方显式决定");
});
