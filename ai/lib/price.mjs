/**
 * Price 契约实现（framework-free）。components/18 + docs/07 的唯一格式化入口。
 * market 决定货币与税注语境；locale 决定数字/符号/分隔符。两者缺一即拒绝，
 * 不得静默回落到 en-US —— 这是 M-15 的核心（CA 双语市场只按 market 必错）。
 */

export const CURRENCY_BY_MARKET = {
  "en-US": "USD",
  "en-CA": "CAD",
  "fr-CA": "CAD",
  "en-GB": "GBP",
  "de-DE": "EUR",
  "fr-FR": "EUR",
  "en-AU": "AUD",
  "ar-AE": "AED",
};

export function resolveCurrency(market, currency) {
  if (!market) throw new Error("Price requires market");
  const resolved = currency ?? CURRENCY_BY_MARKET[market];
  if (!resolved) throw new Error(`Price: unknown market "${market}" (pass an explicit currency or add it to CURRENCY_BY_MARKET)`);
  return resolved;
}

export function formatPrice({ amount, market, locale, currency } = {}) {
  if (!market) throw new Error("Price requires market");
  if (!locale) throw new Error("Price requires locale");
  if (typeof amount !== "number" || !Number.isFinite(amount))
    throw new TypeError(`Price: amount must be a finite number (received ${typeof amount}: ${String(amount)})`);
  const resolved = resolveCurrency(market, currency);
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: resolved,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}
