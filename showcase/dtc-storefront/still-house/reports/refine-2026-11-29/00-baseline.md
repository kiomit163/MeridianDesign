# 00 · Baseline（W0）

> 本文件是 W0 时点快照；后续状态与最终门禁见同目录 `REPORT.md`。

> 契约：`showcase/dtc-storefront/PROMPT-still-house-refine-2026-11-29.md`
> 执行日：2026-11-29 · 仓库根：`D:\AiCode\Meridian Design`
> 授权级别：**L1**（本地读/改/测/截图；不 push / deploy / tag / 删分支）

## 1. 信封回显

- OBJECTIVE：把 `still-house` 从冻结视觉原型精修为 v1.7 规范消费者，并建立防漂移门禁。
- SCOPE IN：`still-house/**`、showcase 门禁/配置/报告/基线、`ci.yml` 仅本地。
- SCOPE OUT：benchmark、`ai/tokens.css` 视觉值、无关工作树、真实支付/物流、新依赖。
- AUTONOMY：L1。DONE-WHEN：`verify` 与 `verify:showcase` 双 0；静态 47/47；运行时 12；视觉 10×3。
- 停止规则：NO_STOP 执行；SOFT_STOP 仅剩外部动作；HARD_STOP 破坏性/冲突/需法务。

## 2. 工作树与基线风险（先于任何修改）

`git status --porcelain` 共 **590** 条改动。关键事实：

- `showcase/dtc-storefront/still-house/**` 全部为 **staged-but-uncommitted（`A `）**；HEAD `e60e850` 中不存在该目录。
- 因此 **不能** 用 `git worktree add`（新 worktree 取 HEAD 会丢失全部样张）。
- 处理：**原地工作**，只改 SCOPE IN 文件；未 stash / 未 reset / 未覆盖任何既有改动；**未提交**（索引内含用户已暂存改动，提交会混入他人工作）。

## 3. 命令与退出码（本机实测）

> 本机 `PATH` 无 Chrome，但有 Edge（Chromium 内核）。通过 `CHROME_PATH=msedge.exe` 驱动 CDP，运行时门**本地执行成功**（非“留 CI”）。

| 命令 | 退出码 | 摘要 |
|---|---|---|
| `npm test` | 0 | 302 tests / 302 pass |
| `npm run lint` | 0 | validate + 302 tests |
| `npm run a11y` | 0 | design-system × 4 viewports × 2 themes = 8 combos PASS |
| `npm run behavior` | 0 | 48 checks / 0 failing |
| `npm run ax` | 0 | 5 snapshots match |
| `npm run i18n` | 0 | 2 locales × 28 keys |
| `npm run l10n` | 0 | 24 checks / 0 failing |

**覆盖事实**：以上运行时门**只扫 `design-system.html`**；对 47 页样张的运行时覆盖为 **0**。这不算样张通过。

## 4. 静态审计（新脚本 `ai/selfcheck/showcase-static.mjs`）

`node ai/selfcheck/showcase-static.mjs`（硬项 **13** / 退出 1）：

| 项 | 值 | 判定 |
|---|---:|---|
| 页面 | 47 | — |
| `<img>` | 411 | 全部有 alt / provenance / width+height |
| 失效本地引用 | 0 | PASS |
| 重复 ID | 6 | 6 页各 2× `emptyart-t` |
| 裸色（样张 HTML + storefront.css） | 0 | PASS |
| brand 插槽裸色 | 19 | 允许（`brand-still-house.css`） |
| `<meta name="theme-color">` 裸色 | 47 | 品牌值，无法用 `var()`；登记为允许 |
| vendor 源文件裸色 | 286 | token/组件源，按设计存在 |
| 非法内联样式 | 0 | PASS（含 `font-style` 误报已排除） |
| 内联 `style` 属性 | 333 | `--sw` 232 · `--w` 55 · `--m-progress` 47 |
| 未定义 token（无 fallback） | 0 | PASS（`--m-card-grid-cols` / `--m-swatch-color` 均带 fallback） |
| 未定义 `sf-` 类 | 3 | `sf-star--12` / `sf-mb-5` / `sf-coform` |
| 定义未用 `sf-` 类 | 115 | 接线债基线 |
| `!important` | 0 | PASS |
| `outline:none` 无替代 | 0 | `m-composer__input` 为带理由的 `meridian-allow` |
| 可疑 `innerHTML` 拼接 | 10 | 含 3 个 P0 与 7 个同源/内部值 |
| 过期/硬编码交期 | 14 | PDP 11 + cart + confirmation + order |
| 硬编码价格 | 441 | 仅 33 个 `data-usd` 钩子 |
| JSON-LD | Product 11 / Offer 11 / Article **1** / Breadcrumb **4** / FAQPage 1 | Article 缺 1，Breadcrumb 缺 11 |

### 与契约 §3 的差异（以实测为准）

1. 契约“内联样式 471”与实际不符；其自身分项 `232+55+46=333`，**333 为真值**（`--m-progress` 实为 47）。
2. 契约“硬编码价格约 425”实测 **441**。
3. 契约“5 个未定义 token”中，`--m-btn-spin` / `--m-card-divider` 已在 `meridian-ui.css` 局部声明，`--m-card-grid-cols` / `--m-swatch-color` 带 fallback；真正“无声明且无 fallback”为 **0**，属于“局部旋钮应收敛”而非失效。
4. `outline:none` 1 处为规范允许（容器表达焦点），非缺陷。

## 5. 视觉基线（candidate）

- 脚本：`ai/selfcheck/showcase-visual.mjs`（零依赖 PNG 解码/编码 + 像素 diff）。
- 范围：10 页 × 375/768/1440 = **30 张**；`--update` 生成 candidate。
- 产物：`.design-qa/{expected,actual,diff}/`，报告 `.design-qa/reports/visual-2026-11-29.json`。
- 稳定性：截图前把所有图片改 eager、等 `document.fonts.ready`、8s 上限；隐藏 `[data-mask]` / `.sf-delivery` / `[data-delivery]`；cart/checkout 注入固定购物车 fixture。
- 结论：**candidate 基线，等待用户签字**；不得称为“设计已批准”。

## 6. 已知 P0 / P1（复验后）

| ID | 级别 | 状态 | 证据 |
|---|---|---|---|
| SH-P0-01 | P0 | open | `site.js:361` 零结果 `innerHTML` 拼接 `q` |
| SH-P0-02 | P0 | open | `site.js:818` chips 拼接 URL 参数 |
| SH-P0-03 | P0 | open | `site.js:345` 最近搜索 `innerHTML` 拼接 localStorage |
| SH-P0-04 | P0 | open | 14 处硬编码交期，跨 5 类页面不一致 |
| SH-P0-05 | P0 | open | 441 硬编码价格 / 33 钩子 |
| SH-P0-06 | P0 | open | 47 页宣告条 `$120` 硬编码；MARKETS 阈值 UK/EU 15200 |
| SH-P0-07 | P0 | open | `index.html:493-495` Reject=secondary / Accept=primary |
| SH-P1-01 | P1 | open | 6 页重复 ID |
| SH-P1-02 | P1 | open | 3 个未定义 `sf-` 类 |
| SH-P1-03 | P1 | open | 115 死类（基线） |
| SH-P1-04 | P1 | open | 可见评分无 AggregateRating |
| SH-P1-05 | P1 | open | Article 1/2；Breadcrumb 4/15 |
| SH-P1-06 | P1 | open | 变体/回执/combobox/筛选计数等状态机缺失 |

**额外发现（同源 XSS 面）**：`site.js:155/181/225/693/1237` 把 localStorage 购物车/心愿单字段拼进 `innerHTML`；`site.js:247` toast 直接拼 `message`。均纳入 W2 转义范围。

## 7. 覆盖率声明

| 层 | 覆盖 | 备注 |
|---|---|---|
| 静态 | 47/47 | 新脚本 |
| 运行时 | 0/47 | 现有五门只扫 design-system；showcase profile 待 W1 |
| 视觉 | 10/47 × 3 | candidate |
| 行为流程 | 0/8 | 待 W5 |
| 性能 | 未测 | 待 W2 |
| 手工美术 | 未审 | 待 W4 |

## 8. 风险与回滚

- **不提交**：避免把用户的 590 条暂存改动混入本次提交；所有改动可由用户按文件回退。
- 回滚：`git diff -- <file>` 复核后可 `git checkout -- <file>`（仅限本次改动文件）。
- 风险：vendored 同步会带来 v1.7 视觉变化（预期）；已先拍 candidate 基线，可逐页 diff。
