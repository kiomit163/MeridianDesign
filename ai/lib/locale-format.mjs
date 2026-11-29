/**
 * Locale 格式化契约（R-19）。locale 必填；RTL 由 base language 判定。
 * 只做平台 Intl 的事实输出，不替代翻译质量与法务审核。
 */
const RTL_LANGS = new Set(["ar", "he", "fa", "ur"]);
const base = (locale) => String(locale).toLowerCase().split("-")[0];

export function direction(locale) {
  if (!locale) throw new Error("locale is required");
  return RTL_LANGS.has(base(locale)) ? "rtl" : "ltr";
}

export function formatDate(date, { locale, timeZone = "UTC" } = {}) {
  if (!locale) throw new Error("formatDate requires locale");
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) throw new TypeError("formatDate requires a valid Date");
  return new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone }).format(date);
}

export function formatNumber(value, { locale, ...options } = {}) {
  if (!locale) throw new Error("formatNumber requires locale");
  if (typeof value !== "number" || !Number.isFinite(value)) throw new TypeError("formatNumber requires a finite number");
  return new Intl.NumberFormat(locale, options).format(value);
}

export function pluralCategory(value, { locale } = {}) {
  if (!locale) throw new Error("pluralCategory requires locale");
  if (typeof value !== "number" || !Number.isFinite(value)) throw new TypeError("pluralCategory requires a finite number");
  return new Intl.PluralRules(locale).select(value);
}

export function formatList(items, { locale } = {}) {
  if (!locale) throw new Error("formatList requires locale");
  if (!Array.isArray(items)) throw new TypeError("formatList requires an array");
  return new Intl.ListFormat(locale, { style: "long", type: "conjunction" }).format(items);
}
