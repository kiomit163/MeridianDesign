# Gate C · 终版报告 · 2026-11-30

> 依据：`GATE-C-INSTRUCTIONS-2026-11-29.md`。基线起点 `92333d5`（Gate B 停点 3 签字）。本报告 = 终版（§12），覆盖 W0–W5 全部门与 90 条新路由。
> 逐波证据：`log.md`；分波报告：`GATE-C-W0/W1/W2/W3/W4/W5-REPORT-*.md`；签字记录：`SIGNOFF-2026-11-30.md`。

## 1 任务矩阵（90 路由全部 done）

### W1 · 前台 P0（14 页）

| ID | 路由 | 候选 |
|---|---|---|
| S-01 | account/forgot/index.html | candidates/w1/ |
| S-02 | account/reset/index.html | candidates/w1/ |
| S-03 | account/verify/index.html | candidates/w1/ |
| S-04 | account/profile/index.html | candidates/w1/ |
| S-05 | account/notifications/index.html | candidates/w1/ |
| S-06 | account/privacy/index.html | candidates/w1/ |
| S-07 | account/credit/index.html | candidates/w1/ |
| S-08 | gift-cards/index.html | candidates/w1/ |
| S-10 | account/returns/index.html | candidates/w1/ |
| S-11 | account/returns/rma-0987/index.html | candidates/w1/ |
| S-15 | unsubscribe/index.html | candidates/w1/ |
| S-16 | legal/ccpa-privacy/index.html | candidates/w1/ |
| S-17 | legal/privacy-request/index.html | candidates/w1/ |
| S-18 | legal/withdrawal/index.html | candidates/w1/ |

### W2 · 后台 P0（10 页）

| ID | 路由 | 候选 |
|---|---|---|
| A-01 | admin/index.html | candidates/w2/ |
| A-02 | admin/login/index.html | candidates/w2/（R-A5 无壳层） |
| A-09 | admin/403/index.html | candidates/w2/ |
| A-10 | admin/404/index.html | candidates/w2/ |
| A-11 | admin/orders/index.html | candidates/w2/ |
| A-12 | admin/orders/sh-1042/index.html | candidates/w2/ |
| A-21 | admin/products/index.html | candidates/w2/ |
| A-22 | admin/products/arden-carafe/index.html | candidates/w2/ |
| A-24 | admin/inventory/index.html | candidates/w2/ |
| A-29 | admin/customers/index.html | candidates/w2/ |

### W3 · 前台 P1（10 页）

| ID | 路由 | 候选 |
|---|---|---|
| S-09 | gift-cards/balance/index.html | candidates/w3/ |
| S-12 | returns/start/index.html | candidates/w3/ |
| S-13 | account/subscriptions/index.html | candidates/w3/ |
| S-14 | account/subscriptions/sub-2210/index.html | candidates/w3/ |
| S-19 | legal/product-safety/index.html | candidates/w3/ |
| S-22 | checkout/error/index.html | candidates/w3/ |
| S-23 | help/index.html | candidates/w3/ |
| S-24 | sale/index.html | candidates/w3/ |
| S-26 | maintenance/index.html | candidates/w3/ |
| S-27 | 500/index.html | candidates/w3/ |

### W4 · 后台 P1（32 页）

| ID | 路由 | 候选 |
|---|---|---|
| A-03～A-08 | admin/login/{mfa,recovery,forgot,reset} · admin/invite · admin/staff | candidates/w4a/ |
| A-14/A-15 | admin/orders/sh-1042/{refund,ship} | candidates/w4a/ |
| A-16 | admin/returns/rma-0987 | candidates/w4a/ |
| A-19/A-20 | admin/orders/abandoned · admin/payments | candidates/w4a/ |
| A-23 | admin/products/new | candidates/w4a/ |
| A-25/A-26 | admin/inventory/arden-carafe-clear · admin/collections | candidates/w4a/ |
| A-27/A-28 | admin/discounts · admin/gifts | candidates/w4a/ |
| A-30 | admin/customers/cl-8801 | candidates/w4b/ |
| A-31 | admin/compliance | candidates/w4b/ |
| A-33 | admin/content/pages | candidates/w4b/ |
| A-38 | admin/files | candidates/w4b/ |
| A-41/A-42 | admin/reports · admin/analytics | candidates/w4b/ |
| A-46～A-50 | admin/settings/{index,shop,shipping,tax,payments} | candidates/w4b/ |
| A-52～A-54 | admin/settings/{privacy,notifications,policies} | candidates/w4b/ |
| A-57/A-58 | admin/markets · admin/audit | candidates/w4b/ |

### W5 · P2（24 页）

| ID | 路由 | 候选 |
|---|---|---|
| S-20/S-21 | legal/prop-65 · legal/promo-terms | candidates/w5a/ |
| S-25/S-28/S-29 | gift-guide · reviews · trade | candidates/w5a/ |
| A-13/A-17/A-18 | admin/orders/sh-1042/{edit,print} · admin/orders/drafts | candidates/w5a/ |
| A-32 | admin/compliance/dr-0031 | candidates/w5a/ |
| A-34～A-37 | admin/content/{blogs,articles/a-118,menus,redirects} | candidates/w5a/ |
| A-39/A-40 | admin/builder/{page-12,theme} | candidates/w5a/ |
| A-43 | admin/attract | candidates/w5a/ |
| A-44/A-45 | admin/automation · admin/i18n | candidates/w5b/ |
| A-51/A-55/A-56 | admin/settings/{checkout,access,import-export} | candidates/w5b/ |
| A-59～A-61 | admin/{jobs,onboarding,commands} | candidates/w5b/ |

**终版候选**：`candidates/final/expected/win32/` —— **270 张 = 90 路由 × {375,768,1440}**，`visual update: 270 shots, 0 failing`，quant-fail 0。清单 `baseline-candidate-win32.sha256`（270 行；sha256 `4592cac0…52b9f67b`）。

## 2 门禁表（§11.1 逐门；签字后复跑）

| 命令 | 退出码 | summary（原文） |
|---|---|---|
| `npm run lint` | 0 | `ℹ tests 321` / `ℹ pass 321` / `ℹ fail 0` |
| `npm run verify` | 0 | 链内 lint/a11y/behavior/ax/i18n/l10n 全过 |
| `npm run showcase:lint` | 0 | `✓ Meridian 设计合规校验通过（0 violations）` |
| `npm run showcase:static` | 0 | `brokenRefs 0` / `undefinedClasses 0` / `rawColors 0` / `hard violations 0` |
| `npm run showcase:data` | 0 | `ℹ tests 12` / `ℹ pass 12` / `ℹ fail 0` |
| `npm run showcase:a11y:all` | 0 | `a11y: PASS (136 pages × 3 viewports × 1 themes = 408 combos)` |
| `npm run showcase:behavior` | 0 | `behavior: PASS (43 checks, 0 failing, 0 skipped)` |
| `npm run showcase:perf` | 0 | `perf: PASS (3 pages; LCP ≤2500ms, CLS ≤0.1)` |
| `node --test ai/selfcheck/showcase-shell.test.mjs` | 0 | `ℹ tests 4` / `ℹ pass 4` / `ℹ fail 0` |
| `npm run showcase:visual`（check，签字后） | 0 | `visual check: 300 shots, 0 failing`（10 旧路由 + 90 新路由 × 3；diff 0.000%） |
| `grep -rl 'aria-disabled="true"' … \| grep -v reports` | — | 0 行 |
| `npm run verify:showcase`（签字后全链） | 0 | lint 0 · static 0 · data 12 · a11y 60 · visual 300/0 · behavior 43/0/0 · perf PASS |

说明：
- `runtime.routes` 已按 §11.3 追加 90 条；`runtime-a11y.mjs --profile showcase` 的页集仍为其内置 12 路由冒烟（harness 行为，Gate C 未改），全站裁决以 `showcase:a11y:all`（408 组合）为准。
- 过程性红：W4 中程 static（未构建壳层）→ 构建后归零；W5 A-13（26×44）与 3 文件占位链接 → 修复后 a11y:all / grep 复跑归零。逐条在 `log.md`。

## 3 技能记录

六个波次开头各跑一次 §5.2 Q1–Q10（`log.md` 六个 `## skill` 段）。映射：Q1 表单错误摘要/行内校验（S-01/S-02/S-12/S-17/S-18/S-29/A-14/A-47）；Q2/Q3 表格批量与窄屏横滚（全部 admin 列表）；Q4 具名确认（S-06/S-14/A-08/A-16/A-32/A-46/A-50）；Q5/Q8 骨架与空态（A-41/A-42/A-19/A-31）；Q6 模态焦点闭环（A-24/A-37/A-45/A-46/A-48/A-57）；Q7 密码可见/验证码（S-03/A-02..A-06）；Q9 面包屑与标题层级；Q10 图表三件套（A-42 Funnel/Line/Bullet）。

## 4 读图自检

分波读图合计 30+（W3 记录 12 页/2 视口起，W4 18 张、W5 11 张，明细在各波报告 §4）。统一六问口径：壳层完整 / 无裁切重叠 / 无页面级横滚 / 无裸块 / 空错态单主操作 / 数字列右对齐。发现并修复：W1 R18 内联 14 页、W3 8 页、W5 5 页；W4 shipping 开关行、audit 时间列、W5 三页 quant（gift-guide/reviews/page-12）。未执行：全部 90 页逐张终读 —— 以 408 组合 a11y + 300 张 visual 0 failing 兜底。

## 5 needs-\* 汇总

- `needs-fixture` · S-24：卡片 4 件 compare-at，夹具 2 件（真实 −57%/−20%），未自造。
- `needs-composition-change` · A-58：行详情以 `dialog` 代替卡片所述 `m-drawer`（admin.js C-3 行为上限，无抽屉开关逻辑）。
- 对齐索引（详见各波报告 §5）：A-W2-1（dead-class 口径）；A-W3-1～6；A-W4-1～6（单 OTP、savebar 声明式、卡区块对齐、导航翻实、static 暂态、时间列）；A-W5-1～7（内容目录深度、A-13 数量移出表格、色值 token 化、R18 内联、quant 三修、占位清零、DSAR 数据同源）。
- 观察：O-W2-1（admin.js 仅 C-3 四行为）；O-W4-1～3（脚本须仓库根跑、`--pages` 逗号分隔、visual 产物路径）；O-W5-1（a11y:all 才是终审 profile）；O-W5-2（正文占位需人工翻实，§11.1 grep 兜底）。

## 6 工作区

- `git status --short | wc -l` = **362**（60 M + 302 ??：90 页面 + `.design-qa/expected/win32/` 270 张 v5 基线 + reports + harness 文件）。
- `git diff --stat` = **60 files changed, 1569 insertions(+), 95 deletions(-)**。
- §11.3 已执行：routes 追加（visual 100 / runtime 102 条目）、`approved` → win32_v5（2026-11-30）、`cp` expected 270 张、`DESIGN.md:3` 与 `design.qa.yaml:9` 升 v5、visual 300/0 与 verify 全链 0。
- 声明：`.design-qa/expected/` 仅在用户签字（`SIGNOFF-2026-11-30.md`，用户回复原文"批准"）后写入；**未 commit / 未 push**；linux 基线未验证（本机不可产出）；未改 `D:\AiCode\Locust`；未装依赖。
