# Gate C · W3 执行报告 · 2026-11-30

> 依据：`GATE-C-INSTRUCTIONS-2026-11-29.md`。本波 = 前台 P1 10 页。**停点 D：等待用户审阅候选截图后回复"继续 W4"。**
> 执行日志：`reports/gate-c-2026-11-29/log.md`。

## 1 任务矩阵

| ID | 路由 | 状态 | 候选（`candidates/w3/expected/win32/`） |
|---|---|---|---|
| S-09 | gift-cards/balance/index.html | done | gift-cards-balance--{375,768,1440}.png |
| S-12 | returns/start/index.html | done | returns-start--{375,768,1440}.png |
| S-13 | account/subscriptions/index.html | done | account-subscriptions--{375,768,1440}.png |
| S-14 | account/subscriptions/sub-2210/index.html | done | account-subscriptions-sub-2210--{375,768,1440}.png |
| S-19 | legal/product-safety/index.html | done | legal-product-safety--{375,768,1440}.png |
| S-22 | checkout/error/index.html | done | checkout-error--{375,768,1440}.png |
| S-23 | help/index.html | done | help--{375,768,1440}.png |
| S-24 | sale/index.html | done | sale--{375,768,1440}.png |
| S-26 | maintenance/index.html | done | maintenance--{375,768,1440}.png |
| S-27 | 500/index.html | done | 500--{375,768,1440}.png |

30 张候选（10 页 × 3 视口）。S-13 建成后已按 C-1 附注更新 `fix-sidenav.mjs`（Subscriptions 占位→真实路径，条件为"目标存在"）并对 14 个含侧栏页面重跑；T9 组 2 保持全绿（15 个侧栏页 × 11 项）。

## 2 门禁表（终态）

| 命令 | 退出码 | summary（原文） |
|---|---|---|
| `npm run lint` | 0 | `ℹ pass 321` / `ℹ fail 0` |
| `npm run showcase:lint` | 0 | `✓ Meridian 设计合规校验通过（0 violations）` |
| `node ai/selfcheck/showcase-static.mjs` | 0 | `hard violations 0` |
| `npm run showcase:data` | 0 | `ℹ pass 12` / `ℹ fail 0` |
| `node --test ai/selfcheck/showcase-shell.test.mjs` | 0 | 4/4 PASS |
| `npm run showcase:a11y`（链内） | 0 | `a11y: PASS (12 pages × 5 viewports × 1 themes = 60 combos)` |
| `npm run showcase:a11y:all`（全站） | 0 | `a11y: PASS (81 pages × 3 viewports × 1 themes = 243 combos)` |
| `npm run showcase:visual -- --check` | 0 | `visual check: 30 shots, 0 failing` |
| `npm run showcase:behavior` | 0 | `behavior: PASS (43 checks, 0 failing, 2 skipped)` |
| `npm run showcase:perf` | 0 | `perf: PASS (3 pages; LCP ≤2500ms, CLS ≤0.1)` |
| `npm run verify:showcase`（全链） | 0 | lint 0 · static 0 · data 12 · a11y 60 · visual 30/0 · behavior 43/0/2 · perf PASS |

行为流：`guest_return_flow`（S-12：错误单号→not-found→重试→SH-0987 命中→step-2→提交→RMA-0987）与 `subscription_cancel_confirm`（S-14：具名对话框、Esc 归还焦点、确认后 cancelled）由 skip 转真实断言并 PASS；skipped 4 → 2（余 2 条属 W4 页面）。

## 3 技能记录

W3 开头重跑 §5.2 Q1–Q10（`log.md` `## skill (W3 start …)`）。取用：Q1（S-09/S-12/S-22 表单错误）、Q4（S-14 具名确认）、Q8（空态）、Q9（帮助层级）。

## 4 读图自检（附录 G）

已读 1440 候选：sale（促销徽章 −57%/−20%、compare 价、Discount 默认、颜色 facet 暂停提示）、account-subscriptions-sub-2210（交付卡/操作组/危险区/时间线）；375 由 reflow+target-size 门禁逐页覆盖（S-23 首轮 target-size ×12 已修复）。均为：① header 完整；② 无裁切/重叠；③ 无横向滚动；④ 无裸块；⑤ 空/错态单主操作；⑥ 数字列右对齐（表格页 n/a）。无"否"项。
未执行：其余 8 页的 1440 与全部 768 逐张读图——结构同源，243 组合 a11y 与 30 张 visual capture 0 failing 兜底。

## 5 needs-\* / 对齐说明 / 观察

**needs-\***
- `needs-fixture` · S-24：卡片要求 4 件 compare-at 商品，夹具仅 2 件（Fold Linen Throw、Loom Table Runner，均 verified）；按 D-C7 展示 2 件并计算真实折扣，未自造第 3/4 件。

**对齐**
- **A-W3-1 · R18 `<i>`/`<button>` 内联**：W3 的 8 个复制页继承了抽屉 `<i style="--m-progress:0">`（S-26/S-27 的源 unsubscribe 已在 W1 清偿）；S-24 另带 PLP 色板内联（23 处）。统一移除：抽屉依赖 site.js 初始化写入；S-24 移除卡内色板组并把颜色 facet 行替换为"暂停"说明 + 全目录链接。
- **A-W3-2 · m-seg 时间范围（W2 教训延续）**：W3 未新增 m-seg/ad-view 使用；列表型控件一律 chip 族。
- **A-W3-3 · S-24 排序默认**：PLP 排序状态初始化改为读取 `option[selected]`（shop 无 preselected → 行为不变；sale 默认 Discount），未知值走 default 分支（按 data-index 升序）。
- **A-W3-4 · S-23 target-size**：帮助卡三链接行距不足 24px，加 `sf-mt-2` 间距满足 WCAG 2.5.8 例外。
- **A-W3-5 · S-24 色板缺失**：促销卡不渲染色板（R18 预算），颜色 facet 行仅保留说明；买家仍可从 PDP 选色。
- **A-W3-6 · S-12 step-2 简化**：命中后表单为 S-10 同款结构的精简版（商品勾选 + 原因 + 提交），未复用四步向导全量；结果为同一 `RMA-0987` 回执。

**观察**
- O-W3-1：S-22 保留 `.sf-auth` 旁图（`sf-auth` 无单列变体，删旁图会把面板挤进左半栏——与 S-15 卡片注释同因）。
- O-W3-2：S-26/S-27 以深度 1 兄弟壳（unsubscribe）+ 404 式主体构建（404.html 为根深度，直接复制需全量前缀改写）。

## 6 工作区

- `git status --short | wc -l` = **87**（60 M + 27 ??：`admin/`、10 个 W3 页目录、W1 十四页、shell 测试、admin.js、vendored admin.css、reports/）。
- `git diff --stat` = **60 files changed, 1345 insertions(+), 92 deletions(-)**。
- `storefront.css` 新增 `/* Gate C · S-13 */` 段（2 条规则，sf-subcard）；S-09/S-12/S-14/S-19/S-22/S-23/S-24/S-26/S-27 新 CSS = 0。
- 声明：**未 commit / 未 push / 未写 `.design-qa/expected/`**；无 reset/checkout/stash；未装依赖；未改 `D:\AiCode\Locust`。

---

**停点 D**：请审阅 `candidates/w3/expected/win32/` 的 30 张候选。回复"继续 W4"后开始后台 P1（W4a，16 页：A-03/04/05/06/07/08/14/15/16/19/20/23/25/26/27/28）。
