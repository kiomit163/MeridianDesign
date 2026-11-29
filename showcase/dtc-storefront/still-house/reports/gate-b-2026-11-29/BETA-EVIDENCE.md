# Archetype Beta 沙盒证据（Kuro / Norden Tech）

- 日期：2026-11-29
- 环境：Windows 10.0.26300 · HeadlessChrome（仓库 `ai/selfcheck/lib/cdp.mjs`）· 1440×900 视口，全页截图
- 沙盒：`reports/gate-b-2026-11-29/beta-sandbox/`（验证后删除，证据本文件保留为 `BETA-EVIDENCE.md`）
- 换肤方式：仅替换品牌插槽 CSS（`brand-still-house.css` → `brand-kuro.css`，附录 A-13），页面 HTML 仅做资产路径改写 + 2 处 `beta-accent` 标题标记。

| 页面 | 截图 | 断言结果（Rule-0 / Rule-3 / Rule-7） | 覆盖的 Tier-2 变量清单 |
|---|---|---|---|
| home | `shots/home--1440.png` | PASS：0 横向滚动；3 个主 CTA 全部近黑（lum ≤0.12）；4 张商品卡无底色/无边框/无阴影 | `--m-bg-page` `--m-bg-surface` `--m-bg-inset` `--m-fg` `--m-fg-muted` `--m-border` `--m-border-strong` `--m-primary` `--m-primary-fg` `--m-radius` `--m-font-display` |
| shop | `shots/shop--1440.png` | PASS：0 横向滚动；3 个主 CTA 全部近黑；8 张商品卡无底色/无边框/无阴影 | 同上 + `.beta-accent`（cobalt）/ `.beta-accent-2`（amber） |
| pdp | `shots/pdp--1440.png` | PASS：0 横向滚动；2 个主 CTA 全部近黑；3 张商品卡无底色/无边框/无阴影 | 同上 |

## 核心 CSS 修改证明

```
$ git diff --stat ai/meridian-ui.css ai/site.css
 ai/meridian-ui.css | 2 +-
 1 file changed, 1 insertion(+), 1 deletion(-)
```

- `ai/site.css`：**0 行修改**（空 diff）。
- `ai/meridian-ui.css`：唯一差异是 B4-4 强制要求的版本头 `v1.6.0 → v1.7.0`（见 CHANGELOG 与 acceptance A11）；**Beta 换肤本身未修改任何核心组件 CSS**。
- 与执行指令 B5-4「diff 必须为空」的偏差：B4-4 先于 B5-4 改动了版本头，该项"为空"在当前顺序下不可能成立；按事实记录（L1），不以回滚版本号迁就判据。

## 结论

仅替换品牌插槽（冷白/石墨表面、0px 圆角、Inter display、cobalt/amber 品牌时刻）即可在三类代表页成立，`meridian-ui.css` 与 `site.css` 的结构规则零改动。
