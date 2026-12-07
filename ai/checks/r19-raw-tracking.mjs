import { isTokenRef } from "../lib/scale.mjs";

// R19 · 字距值域封闭（docs/03 §四.1）。
// 字距是七档封闭菜单：tight / tightest / wide / wider / caps-sm / caps / caps-lg。
// 裸值散落会让"字距是有限菜单"失效——刻度失去语义后，同一视觉层级可以有三个不同值，
// 而审查者无法判断哪个是"对的"。唯一例外是品牌字标：0.14em 是识别资产，不是刻度。
const KEYWORD = /^\s*(?:inherit|normal|initial|unset|revert|revert-layer)\s*$/i;
const ZERO = /^0(?:\.0+)?(?:em|rem|px|%)?$/i;
const BRAND_SELECTOR = /\.(?:sf-brand|sf-wordmark|ad-login__brand|ad-storebtn__mark)\b/;
const BRAND_VALUE = /^0?\.14em$/i;

export const rule = {
  id: "R19", title: "tracking-token", layers: ["component", "feature", "demo"], facts: ["decl"],
  check(f) {
    if (f.type !== "decl" || f.prop !== "letter-spacing") return [];
    const value = String(f.value ?? "").trim();
    if (isTokenRef(value) || KEYWORD.test(value) || ZERO.test(value)) return [];
    if (BRAND_VALUE.test(value) && BRAND_SELECTOR.test(f.selector ?? "")) return [];
    return [{
      line: f.line,
      message: `裸字距：${value}（字距只允许七档封闭集）`,
      fix: "var(--m-tracking-tight|tightest|wide|wider|caps-sm|caps|caps-lg)；品牌字标 0.14em 是唯一例外",
    }];
  },
};
