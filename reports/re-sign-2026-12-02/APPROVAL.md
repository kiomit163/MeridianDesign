# v1.8 视觉基线重签 · win32 v6 · 2026-12-02

## 授权

用户目标指令原文（2026-12-02，会话内）：

> 视觉基线重签、质量证据、版本发布，以及 .sf-summary-card 的归类决策页全部完成

本记录以该指令为授权依据，签署范围为 **win32 v6**；不伪造逐字签名字样。

## 变更来源

- v1.8.0 视觉方向迁移：默认卡「无描边 + e1 轻阴影」、侧边栏/卡片选中无左侧竖线、`.sf-summary-card` 归入 e1、Sidenav disabled 状态补齐。
- 无页面布局重排、无内容改写；差异集中在卡片阴影/描边、导航选中、摘要卡。

## 候选与验证

- 路由：**100 路由 × 3 视口（375 / 768 / 1440）= 300 张**。
- 生成：`visual update: 300 shots, 0 failing`（`visual-update.json` / `visual-update.log`）。
- 重签前检查：`visual check: 300 shots, 1 failing`——唯一超阈值差异为 `cart--1440.png`（0.2316%），对应摘要卡 e1 变更；0 size-mismatch、0 量化失败。证据：`visual-check-before.json`、`diffs/cart--1440.png`。
- 重签后检查：`visual check: 300 shots, 0 failing`，300/300 pass，0 量化失败（`visual-check-after.json` / `visual-check-after.log`）。
- 哈希差异：**168 changed / 132 same / 0 added / 0 missing**；分布为 162 张 admin（卡片/选中态）、3 张 cart、3 张 account（摘要卡）。明细：`v6-vs-v5-hash-diff.md`。
- 清单：`baseline-win32-v6.sha256`（**300 行**），清单自身 sha256：
  `547d934c0089c8c20888f4d6f28bddd29ca2ac52876a6d62c9a171681f22d6a8`。
- expected 校验：`sha256sum -c baseline-win32-v6.sha256` **300/300 OK**。
- 全量门禁：`npm run verify` / `npm run verify:showcase` **exit 0**（日志 `verify-main.log` / `verify-showcase.log`）。

## v5 归档

- 位置：`archive-v5-live-expected/`（原 `.design-qa/expected/win32` 全量 374 张）。
- 已签 v5 = win32 v4 30 张 + win32 v5 270 张：
  - `win32-v4.sha256`：30/30 OK
  - `win32-v5.sha256`：270/270 OK
- 未列入 v4/v5 清单的 74 张为历史/非视觉路由遗留，移至 `archive-v5-live-expected/win32-stale/`，不属于已签基线。
- v5 报告：`visual-v5-report.json`。

## Linux

本机 Docker daemon 未运行，无法产出 Linux 基线。linux v2 为 v1.8 迁移前历史基线；本次签字**不含 Linux**，待 Linux/CI 生成并另行重签。

## 签署

- **批准人**：用户（上述目标指令授权）
- **日期**：2026-12-02
- **当前批准基线**：win32 v6（v1.8.0）
- **生效范围**：`design.qa.yaml` approved、`DESIGN.md`、本地 `design-contract.md`、`docs/00` O26/O27、`CHANGELOG.md`。

## 复验

```bash
cd showcase/dtc-storefront/still-house/.design-qa/expected/win32
sha256sum -c ../../../../reports/re-sign-2026-12-02/baseline-win32-v6.sha256
cd ../../..
node ai/selfcheck/showcase-visual.mjs --check
```
