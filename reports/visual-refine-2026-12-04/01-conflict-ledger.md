# 01 · 冲突台账（Phase 1 裁定）

> 依据：`00-baseline.md` 的实测数字；本文件**不改实现、不改令牌、不改基线**。
> 状态取值：`已裁定`（本文件给出唯一结论，可执行）/ `待设计负责人`（需人决策后落地）/ `待法务`。
> 优先级：P0 正确性 · 信任 · 无障碍 · 本地化 · 性能 · 规范一致性 → P1 层级 · 节奏 · 艺术方向 → P2 装饰。

## 0. 汇总

| ID | 一句话 | 优先级 | 状态 |
|---|---|---|---|
| A-1 | 版本分裂 / SCREEN_SPEC candidate | — | **已消解**（勿重修） |
| A-2 | AGENTS.md Canvas+Card 与无容器卡冲突 | — | **已消解** |
| A-6 | `*2` 分叉与 `sf-cartline` 未接入 | — | **已消解**（但派生 B-05） |
| A-9 | PLP 侧栏+抽屉同现、桌面 sticky 结果条 | P0 | **已消解**（§4.1 计算样式复核） |
| A-10 | README 称 Still House 不参与 token 门禁 | — | **已消解** |
| A-3 | display 字体只按标签管理 | P0/P1 | 变形为 **B-03 + B-07** |
| A-4 | 七个品牌时刻被写成普遍必选 | P1 | 变形为 **B-04** |
| A-5 | `storefront.css:194` 裸 animation-delay | — | 已修；派生 **B-06** |
| A-7 | QA 配置双份、脚本硬编码 | P0 | 变形为 **B-01** |
| A-8 | 视觉覆盖/状态覆盖不足 | P1 | 变形为 **B-08** |
| B-01 | `design.qa.yaml` 四段无消费者；runtime 声明 102 实跑 12 | P0 | 注释 **已裁定** / 接线 **待设计负责人** |
| B-02 | `ai/prompts.md` 指向已删除目录 | P1 | **已裁定** |
| B-03 | 源层 display 越界（1 活 + 4 潜在） | P0 | **已裁定** |
| B-04 | 品牌时刻三处口径冲突 | P1 | **待设计负责人** |
| B-05 | 死类账本失真（`sf-cartline*`） | P1 | **已裁定** |
| B-06 | 源层裸字距 11 处 / 6 个无 token 值 | P1 | **待设计负责人** |
| B-07 | Q-3 与 docs/10 §五 三处不一致 | P0 | **待设计负责人** |
| B-08 | 覆盖缺口：a11y 12/102、perf 3 页、字节预算未执行、状态截图未接入 | P1 | **待设计负责人** |
| B-09 | `docs/00` 指标表引用已退役账本 | P1 | **已裁定** |
| B-10 | 插件副本 vs 仓库副本 | P2 | **已裁定**（副本无漂移；调用口径修正） |
| B-11 | 未跟踪 `.agents` 技能写 v1.7 / 137 页 | P2 | **待设计负责人** |
| B-12 | CHANGELOG 保留「未发布 · v1.7.0」 | P2 | **已裁定** |
| B-13 | 文档编号与失效引用残留 | P2 | **已裁定** |
| B-14 | 触控阈值 43.5 vs 44 | P1 | **已裁定**（补容差定义） |
| B-15 | 品牌时刻计数把 `#FFFFFF` 算作品牌色 | P1 | **待设计负责人** |

---

## 1. 台账 A（原 10 条「已知冲突」的当前状态）

### A-1 · 版本分裂、SCREEN_SPEC 仍 candidate — 已消解
- 证据：`package.json:3` `1.8.0`；`SCREEN_SPEC.md` 首行 `approved (2026-12-02)`；`CHANGELOG.md:5` `## 1.8.0 — 2026-12-02`。
- 处置：**不重复修**。本轮只校验一致性（`npm run lint` 已守护七源）。

### A-2 · AGENTS.md:72 Canvas+Card 与无容器商品卡冲突 — 已消解
- 证据：`ai/AGENTS.md:72` 已改为「按卡型分层（见 docs/02 §五 卡片三分法）」；`docs/02-color-system.md §5.1/5.2` 有三分法；v1.8 默认卡 = 无描边 + e1。

### A-6 · `*2` 分叉未处置、`sf-cartline` 未接入 — 已消解
- 证据：`components/18-component-contracts.md:245` 有 `sf-cartline` 契约；`assets/js/site.js:345-352,368-383` 在抽屉与页购物车两处渲染 `.sf-cartline`。
- 派生：账本仍把它记为死类 → **B-05**。

### A-9 · PLP 侧栏与抽屉同现、桌面 sticky 结果条 — 已消解（附观察）
- 证据：`00-baseline.md §4.1` 实测。1440 抽屉 `display:none` + `hidden` + `inert` + `aria-hidden`；侧栏 `block` 可见；互斥成立。
- 观察：768px 仍用移动筛选按钮（断点 `<1024`，`storefront.css:518-520`）；sticky 结果条在 375 高 121px（两排）。**不是缺陷**，登记为原型契约细节，Phase 4 艺术评审时一并判断。
- 验证：`node _audit/meridian-refine-2026-12-04/probe-phase0.mjs` 可复现。

### A-10 · README 称 Still House 不参与 token 门禁 — 已消解
- 证据：`README.md` 已有 vendored 字节副本 + `assets_md5.txt` + `verify:showcase` 说明；`showcase-vendor-sync.test.mjs` 断言四份 CSS 字节相等（本轮 12/12 通过）。

### A-3 / A-4 / A-5 / A-7 / A-8
已变形并入 B-03、B-04、B-06、B-01、B-08，下文逐条处理。

---

## 2. 台账 B（本轮证据）

### B-01 · `design.qa.yaml` 四段无消费者 — 拆分裁定

**证据**
- `design.qa.yaml:2-3` 头注释：「Consumed by `showcase-static.mjs`, `showcase-visual.mjs`, `runtime-a11y.mjs --profile showcase`, and `verify:showcase`」。
- 全仓 `import … qa-yaml` 只有两处：`showcase-visual.mjs:14`、`ai/selfcheck/qa-yaml.test.mjs:4`。
- `qa-yaml.test.mjs:9-15` 只断言 `visual` 五字段，不碰 `static` / `runtime` / `behavior` / `states`。
- `runtime-a11y.mjs:37-50` 硬编码 12 页；`design.qa.yaml` `runtime.routes` 列 **102** 页 → **90 页不进该 profile**（缓解：`showcase:a11y:all` 实测覆盖 136 页 × 3 视口 = 408 combos，但用 3 视口而非 5，且不在 `verify:showcase` 内）。
- `showcase-static.mjs:3` 仍写「47-page still-house sample」，实际扫描 136 页。
- `design.qa.yaml` `states:` 自述「截图接入未实现（Gate B 降级）」，67 页状态清单无执行器。

**矛盾**：配置面声称四段被消费 vs 代码只消费一段；注释声称 47 页 vs 实际 136 页。
**影响面**：所有后续维护者（改 YAML 不生效）；a11y 覆盖率（90 页无守护）。
**裁定**
1. **注释与自述必须与代码一致**（P0，纯文档）：头注释改为「`visual` 段由 `showcase-visual.mjs` 消费；`static`/`runtime`/`behavior`/`states` 段当前仅为声明」；`showcase-static.mjs:3` 改为「136-page」。
2. **接线策略待决策**：让 `runtime-a11y --profile showcase` 读 `runtime.routes`（102 页 × 5 视口 = 510 combos）会显著拉长 CI；替代方案是保留 12 页冒烟 + 把 `showcase:a11y:all` 纳入 `verify:showcase`。
**适用范围**：`design.qa.yaml`、`runtime-a11y.mjs`、`showcase-static.mjs`、`qa-yaml.test.mjs`。
**例外**：无。
**验证**：`npm test`（qa-yaml 断言扩展为「声明路由数 ⊆ 执行路由数」）；`npm run verify:showcase` 时长记录。
**状态**：注释修正 **已裁定**；接线 **待设计负责人**。

---

### B-02 · `ai/prompts.md` 指向已删除目录 — 已裁定

**证据**：`ai/prompts.md:12` `storefront/10-storefront-plp.md`；`:30` `admin/14-admin-foundations.md`、`admin/15-admin-data-tables.md`；`:85` `storefront/12-storefront-cart-checkout.md`。仓库根已无 `storefront/`、`admin/` 目录，`README.md` 已注明「规范章已裁剪」。

**影响面**：每一个使用该模板的 Agent 都会读不存在的文件，回退到记忆或臆测。
**裁定**：三处 `Read first` 改为现存事实源：`docs/10-art-direction.md`、`docs/04-spacing-layout-elevation.md`、`components/18-component-contracts.md`、`ai/AGENTS.md`、`docs/02-color-system.md`。不改模板其余语义。
**适用范围**：`ai/prompts.md` 模板 1 / 2 / 5。
**状态**：**已裁定**（文档类，无视觉变化，无 SemVer 影响）。
**验证**：`Select-String "storefront/|admin/1[4-5]" ai/prompts.md` 零命中；`npm run lint` 0 违规。

---

### B-03 · 源层 display 字体越界 — 已裁定（1 活 + 4 潜在）

**证据**

| # | 选择器 | 文件:行 | 样张消费 | 性质 |
|---|---|---|---|---|
| 1 | `.sf-mobilenav__body a` | `ai/site.css:134` | **有**（`index.html:62`，移动导航 **9 条**链接；导航内字标另计且允许） | **活违规**，默认态不可见 → Q-3 盲区 |
| 2 | `.sf-review-score .big` | `ai/site.css:422` | 无（grep 零命中） | 潜在 |
| 3 | `.sf-statrow b` | `ai/site.css:514` | 无 | 潜在（且 `b` 不在 Q-3 选择器内） |
| 4 | `.sf-post h3` | `ai/site.css:523` | 无（样张用 `.sf-post2 h3`，已回 sans） | 潜在 |
| 5 | `.ad-idx-card .num` | `ai/admin.css:30` | 无 | 潜在（后台数字，规则明令 sans） |

**矛盾**：`docs/10-art-direction.md §五` 矩阵与「H3、P、SPAN、按钮、表头、数字、价格、**导航**一律 sans」vs 上述 5 处源层规则。
**影响面**：新品牌照抄源层即复现；移动导航是当前唯一可见后果（375px 打开菜单，9 条 Fraunces 导航项；字标与 H1 属规范允许）。
**裁定**：5 处全部改为 `var(--m-font-sans)`。不新增例外。
- 1 为 P0：规范已明写「导航 sans」，无裁量空间；375px 打开态可见变化 → **MINOR**。
- 2–5 为 P1：样张零命中，但源层是下游模板 → 按规范执行，可见影响只发生在未来页面 → **PATCH + 迁移说明**。
**适用范围**：`ai/site.css`、`ai/admin.css`。
**例外**：无（字标 `a.sf-brand` 与 blockquote 不在此列）。
**验证**：`npm run lint`；`npm test`；375px 移动导航截图前后对比（Phase 4）。
**状态**：**已裁定**。

---

### B-04 · 品牌时刻三处口径冲突 — 待设计负责人

**证据**
- `docs/10-art-direction.md:182`：「品牌色只允许出现在下列七处。**每处都必须真的出现**，否则该页面视为"未完成"」。
- 同文件 `:214-221`（§7.2 配额表）：按原型给配额 `Homepage 3–5 / Journal 2–4 / PLP·PDP·Search 1–2 / Cart·Checkout·Utility·Legal 0–1`。
- `showcase/.../DESIGN.md:80`：「## 6. 七个品牌时刻（**前台至少 3 个**）」。

**矛盾**：三处对「几个才算完成」给出不同答案；§六 的「七处全出现」与 §7.2 的「Cart 0–1」直接互斥。
**影响面**：评审无法引用唯一裁决；`DESIGN.md` 作为局部契约写了比上级更严的数字，违反权威顺序第 4 条。
**建议裁定**（需负责人签字）
- §六 改为「七处是**能力清单/候选池**，不是每页必选」；「必须真的出现」限定为「该页原型配额内的那几处」。
- 唯一配额事实源 = §7.2 表；`DESIGN.md §6` 改为引用该表，删除「至少 3 个」。
- 结账页宣告条冲突按 §7.2 原文走 `needs-design-decision`，不自行删除。
**适用范围**：`docs/10`、`docs/01 §五`、`DESIGN.md`。
**例外**：工具页（Utility/Legal）允许 0。
**验证**：Phase 2 后 `npm run lint`；grep「每处都必须」零命中。
**状态**：**待设计负责人**（改变「未完成」的定义，不得由 Agent 单边改）。

---

### B-05 · 死类账本失真 — 已裁定

**证据**
- `dead-classes-baseline.json:2` `_readme`：「defined but not consumed by **47 pages or site.js**」。
- 同文件 `classes` 含 `sf-cartline`、`sf-cartline__main`、`sf-cartline__thumb`、`sf-cartline__title`、`sf-cartline__tools`（共 5 条）。
- `assets/js/site.js:345-352`（抽屉）与 `:368-383`（页购物车）实际渲染这 5 个类。
- `showcase-static.mjs:275-280`：`uses` 只从 HTML 收集 → JS 渲染的类被判死。

**矛盾**：账本自述「不由 site.js 消费」vs `site.js` 消费；「只降不升」的棘轮因此记的是抑制额度，不是死类真相。
**影响面**：后续 Agent 会以为 `.sf-cartline` 可删；清理即破坏购物车。
**裁定**
1. 检查器补 JS 消费扫描（`site.js` 模板字符串中的类名），或显式维护 `js_consumed` 白名单；
2. 账本按实测重算，只允许**下调**，逐条在 `03-token-component-changes.md` 说明；
3. `_readme` 改为「HTML-only scan + JS 消费白名单」，去掉「47 pages」。
**适用范围**：`showcase-static.mjs`、`dead-classes-baseline.json`。
**例外**：`ad-*` 不进该棘轮（实现注释已说明，保留）。
**验证**：`npm run showcase:static` → `hard violations 0`、`newDeadClasses 0`；`npm test`。
**状态**：**已裁定**。

---

### B-06 · 源层裸字距 11 处 — 待设计负责人

**证据**（排除 tokens.css 的语言重置与 token 引用）

| 文件:行 | 值 | 选择器 | 现有 token 可覆盖 |
|---|---|---|---|
| `ai/site.css:19` | 0.06em | `.sf-announce` | `--m-tracking-wider` 恰好 0.06 |
| `ai/site.css:74` | 0.14em | `.sf-brand`（拉丁全大写字标） | ✗ |
| `ai/site.css:83` | 0.02em | `.sf-nav a` | `--m-tracking-wide` 恰好 0.02 |
| `ai/site.css:189` | 0.16em | `.sf-eyebrow` | ✗ |
| `ai/site.css:485` | 0.10em | `.sf-co-divider` | ✗ |
| `ai/site.css:563` | 0.08em | `.sf-orders-table th` | ✗ |
| `ai/admin.css:31` | 0.12em | `.ad-idx-card .num` | ✗ |
| `ai/admin.css:34` | 0.04em | `.ad-idx-card .en` | ✗ |
| `ai/admin.css:483` | 0.06em | `.ad-propgroup > b` | `--m-tracking-wider` |
| `ai/meridian-ui.css:340` | 0.04em | `.m-sidenav__group` | ✗ |
| `ai/meridian-ui.css:544` | 0.02em | `.m-payrow span` | `--m-tracking-wide` |

- 现有 token 只有 4 档：`ai/tokens.css:193-196`（tight −0.02 / tightest −0.035 / wide 0.02 / wider 0.06）。
- 无对应 token 的 6 个值：0.04 / 0.08 / 0.10 / 0.12 / 0.14 / 0.16 em。
- R03 只管时长与缓动；R17 只管字重与字号数字 → **字距无机器门**。

**矛盾**：`docs/03-typography.md` 要求字距走 token vs 源层 11 处硬编码；样张已令牌化，源层未同步。
**影响面**：跨品牌换字体时字距不受控。
**两个方案（需裁定）**
- **方案 A（收敛，推荐）**：新增 3 档大写专用阶梯 `--m-tracking-caps-sm: 0.04em` / `-md: 0.08em` / `-lg: 0.14em`，把 0.10→md、0.12→md、0.16→lg、0.06/0.02→现有 `wider`/`wide`。**视觉变化**：眉标 0.16→0.14、后台数字 0.12→0.08、分隔 0.10→0.08（≤0.04em）→ MINOR + 重签基线。
- **方案 B（零视觉变化）**：新增 6 个具名 token 逐一承接现值。**代价**：token 面扩张 6 个，其中 4 个只有 1 个消费者 → 与「不为可配置而加旋钮」冲突。
**适用范围**：`ai/*.css`、`ai/tokens.css`、`ai/tokens.json`、vendored 副本、`assets_md5.txt`。
**例外**：`:lang(ar)` / `:lang(he)` 的 `letter-spacing: normal` 保留（连写保护）。
**验证**：新增规则禁止裸 `letter-spacing: <length>`（重置除外）；`npm run lint`；`npm run showcase:data`。
**状态**：**待设计负责人**（涉品牌字标与眉标视觉，且新增 token 数触及「0–3 个」预算上限）。

---

### B-07 · Q-3 与 docs/10 §五 三处不一致 — 待设计负责人

**证据**
- `quantified-aesthetic.mjs:239`：`allow = el.tagName === "H1" || el.closest("h1") …` → **任何原型**的 H1 都允许 display。规范 §五 矩阵：Checkout「无」、Utility 仅「H1（display-sm）」。
- `:241`：`querySelectorAll("h1,h2,h3,p,span,a,button,th")` → `b` / `div` / `li` / `label` 不检查；B-03 的 `.sf-statrow b`、`.ad-idx-card .num` 正好落在盲区。
- `isVisible()` 只判默认态可见；抽屉 / 移动导航 / 搜索面板打开态不采样（§4.2 实测 9 条 Fraunces 导航链接逃过）。

**矛盾**：按规范办事可能挂门禁；交互态是结构性盲区。
**影响面**：100 路由的视觉门；新页面继承错误。
**建议裁定**（需负责人签字，因改变门禁严格度）
1. `allow` 改为按 `route.archetype` 取矩阵：`checkout → 无`；`plp/search/pdp/cart/utility → 仅 H1`；`homepage → H1 + 叙事 H2 ≤2`；`editorial → H1/H2/pull-quote`。
2. 选择器扩为 `body *`（`isVisible` 已过滤隐藏元素），或补 `b,div,li,label,strong,em`。
3. 交互态不进门禁（成本），但 Phase 4 必须人工留证；把「打开态 display 泄漏」写进 `states` 的验收项。
**适用范围**：`ai/selfcheck/lib/quantified-aesthetic.mjs`、`docs/10 §五`、`design.qa.yaml`。
**例外**：字标 `a.sf-brand`、blockquote、`.ad-storebtn__mark`、`.ad-login__brand` 保持允许。
**验证**：先在快照副本上跑 100 路由，记录新增违规数；确认无「规范要求却挂门禁」的反向案例后再合入。
**状态**：**待设计负责人**（不得自行放宽或收紧门禁）。

---

### B-08 · 覆盖缺口 — 待设计负责人

| 面 | 声明 | 实际 | 证据 |
|---|---|---|---|
| a11y（showcase） | 102 页 × 5 视口 | **12 页** × 5 视口 × light = 60 combos | `runtime-a11y.mjs:37-50`；本轮实测 |
| a11y（all） | 136 页 × 3 视口 | 有执行器，但**不在** `verify:showcase` | `package.json` |
| 性能 | — | **3 页** LCP/CLS，无字节预算 | `showcase-perf.mjs:10` |
| 状态截图 | 67 页 | **0** 接入 | `design.qa.yaml states` 自述 |
| 暗色 | — | showcase **无暗色** | `runtime.themes = [light]` |
| 字节预算 | 8 类 | 未执行 | `budgets.json` 无消费者 |

**矛盾**：`docs/00` 与 CHANGELOG 把 `verify:showcase` 当完整门禁；暗色、交互态、多数页面性能无人守。
**影响面**：暗色缺陷、浮层缺陷、大图回归只能靠人工评审发现。
**建议裁定**（按成本排序，需负责人选批次）
- **P0**：`showcase:a11y:all` 纳入 `verify:showcase`（已有执行器，仅时长成本）；`budgets.json` 的 `_readme` 去掉已删的 `storefront/09` 引用。
- **P1**：perf 扩到 9 个代表页；字节预算接入 `showcase-perf`（`lib/budget.mjs` 已存在，只缺调用）。
- **P2**：`states` 截图接入（成本最高，且易与视觉基线混淆——建议独立目录，不进 `.design-qa/expected`）。
**适用范围**：`package.json`、`runtime-a11y.mjs`、`showcase-perf.mjs`、`design.qa.yaml`、`budgets.json`。
**例外**：交互态截图永不计入门禁基线。
**验证**：`npm run verify:showcase` 通过且时长记录在 `06-qa-report.md`。
**状态**：**待设计负责人**（成本与 CI 时长需拍板）。

---

### B-09 · `docs/00` 指标表引用已退役账本 — 已裁定

**证据**：`docs/00-open-decisions.md:51` `wiring-baseline.json` + `wiring.test.mjs`；`:52` `r18-inline-style.test.mjs`；`:54` `runtime-batch3.mjs`。三者在 `ai/selfcheck/` 均不存在（顶层 39 个文件 / 递归 95 个，无同名物）。
**矛盾**：指标表把「守护者」写成已退役文件。
**裁定**：三行改为现存守护者：接线 → `showcase-static.mjs` + `dead-classes-baseline.json`；内联样式 → `r18-baseline.json` + `showcase:data`；主题可达 → `runtime-a11y --profile default`（dark）。数值列标注「历史值，最后核对 2026-11-29」。
**适用范围**：`docs/00` 指标表。
**例外**：历史报告原文不改。
**验证**：三个死文件名零命中；`npm run lint`。
**状态**：**已裁定**。

---

### B-10 · 插件副本与仓库副本 — 已裁定（副本无漂移，调用口径需修）

**证据**：`00-baseline.md §5`。`assets/meridian/**` 与 `ai/**` **逐文件 sha256 全等**；`references/source/*.md` 12 个文件中 11 个与仓库逐字节相同（`README.md` 为插件专属摘要，DIFF）。**但** hook 口径 `validate.mjs . --exclude node_modules` 实测 **exit 1 / 92 处违规**，全部来自 `ai/selfcheck/fixtures/**` 的故意失败样本；仓库口径 0 违规。
**矛盾**：同一份代码，两种调用得到相反结论。
**裁定**：hook 侧命令改为与仓库等价：`--exclude node_modules --exclude ai/selfcheck/fixtures --baseline ai/selfcheck/r18-baseline.json`；或在插件文档写明「本 hook 只做冒烟，结论以 `npm run lint` 为准」。**不改**插件副本内容（已一致）。
**适用范围**：插件 `hooks/hooks.json`（仓库外）。
**例外**：fixtures 永远不参与合规判定。
**验证**：改后命令应得 `0 violations` / exit 0。
**状态**：**已裁定**（执行位置在插件侧，仓库内无需改动）。

---

### B-11 · 未跟踪 `.agents` 技能写 v1.7 / 137 页 — 待设计负责人

**证据**：`showcase/.../.agents/skills/meridian-still-house/SKILL.md:3`「Meridian Design v1.7 … 137 showcase pages」；`:23`「137 页路由」。实际 1.8.0 / 136 可路由页。目录未跟踪。
**矛盾**：未跟踪资产被当权威 → 引入旧事实。
**建议裁定**：二选一——(a) 更新为 1.8.0 / 136 并纳入跟踪；(b) 保留但不作为权威，在 `docs/00` 注明「未跟踪、非事实源」。**不得**由 Agent 删除他人未跟踪工作。
**验证**：若选 (a)，`Select-String "v1.7|137"` 零命中。
**状态**：**待设计负责人**。

---

### B-12 · CHANGELOG 保留「未发布 · v1.7.0」 — 已裁定

**证据**：`CHANGELOG.md:44` `## 未发布 · v1.7.0（进行中…）`，而 `:5` 已是 `## 1.8.0 — 2026-12-02`，该段内容（V-01…V-20）已并入 1.8.0。
**矛盾**：发布状态自相矛盾。
**裁定**：标题改为 `## 1.7.0 — 历史（已并入 1.8.0，未单独发版）`，正文不改。若实际单独发过版，改填日期——此事实需负责人确认。
**验证**：`Select-String "未发布"` 零命中。
**状态**：**已裁定**（标题改写；发版事实以负责人确认为准）。

---

### B-13 · 文档编号与失效引用残留 — 已裁定

**证据**
- `docs/01-design-philosophy.md:118,150,164`：§五 之下用 `6.1 / 6.2 / 6.3` 编号。
- `docs/10-art-direction.md:58`：引用 `prototypes/08–11`（目录已不存在）。
- `docs/10-art-direction.md:239-240`：引用 `storefront/09-storefront-foundations.md`、`admin/14-admin-foundations.md`（目录已删）。
**裁定**：`6.1/6.2/6.3` → `5.1/5.2/5.3`；两处路径引用改为「历史章已裁剪，现行事实源见 docs/01–docs/10 + components/18」。
**适用范围**：`docs/01`、`docs/10`。
**例外**：历史报告中的旧路径不改。
**验证**：三组 `Select-String` 在 `docs/` 下零命中（历史报告除外）。
**状态**：**已裁定**。

---

### B-14 · 触控阈值 43.5 vs 44 — 已裁定（补容差定义）

**证据**：`docs/01-design-philosophy.md:186`「≥43.5×43.5」；`ai/AGENTS.md:108`「≥44×44px」；`quantified-aesthetic.mjs:219` `if (r.width < 43.5 || r.height < 43.5)`，`:220` 报告文案写「< 44x44px」。
**矛盾**：规范两处数字不同；实现取 43.5，报告说 44。
**裁定**：**规范值 = 44×44**；43.5 是**亚像素容差**（`getBoundingClientRect` 在分数布局下返回 43.999…）。在 `docs/01 §六` 准则 8 补一句：「机器判定用 43.5 作为 44 的亚像素容差；判定边界仍是 44，报告文案统一写 44」。不改阈值、不改门禁。
**适用范围**：`docs/01`、`ai/AGENTS.md`（措辞）、`quantified-aesthetic.mjs`（仅注释）。
**例外**：行内文本链接不受约束（已有）。
**验证**：`npm run lint`；人工读三处文案一致。
**状态**：**已裁定**。

---

### B-15 · 品牌时刻计数把白色算作品牌色（本轮新发现） — 待设计负责人

**证据**：`docs/10-art-direction.md:221` 计数口径「颜色等于 `brand-still-house.css:20-26` 任一色值的可见元素」。该区间实际包含 `#FFFFFF`（`:22`、`:24`）与 `#CFE3DC`（`:25`）。实测（`00-baseline.md §4.3`）：字面口径 PLP 1440 得 **30 个根**、375 得 **17 个**；品牌身份色口径得 **3 个根**（含字标 → 计 2 次）。
**矛盾**：按字面执行，任何页面都「超配额」；按意图执行（松绿家族）PLP 恰好 2 次、未超。条文不可直接执行。
**影响面**：§7.2 配额判定、评审结论。
**建议裁定**：口径改为「品牌身份色白名单 = `#0F6B57` / `#2E7F6D`；`#FFFFFF` / `#CFE3DC` 是前景/次级前景，不参与计数」；并在 `brand-still-house.css` 用注释分组（品牌身份色 / 前景色 / 材质色）。
**适用范围**：`docs/10 §7.2`、`docs/01 §五`、`DESIGN.md`、计数脚本。
**例外**：`.sf-announce` 固定计 1 次。
**验证**：计数脚本对 PLP / Homepage / Checkout 三页输出与人工点数一致。
**状态**：**待设计负责人**。

---

## 3. 需要人决策的清单（按阻塞程度排序）

| # | 决策 | 选项 | 不决策的后果 |
|---|---|---|---|
| 1 | B-04 品牌时刻口径 | (a) §六 降为候选池 + §7.2 唯一配额；(b) 保留「七处全出现」并改配额表 | 评审继续无唯一裁决；结账页永远「未完成」 |
| 2 | B-07 Q-3 对齐规范 | (a) 按原型收紧 + 扩选择器；(b) 保留现状并改规范 | 规范与机器门继续互相矛盾 |
| 3 | B-15 计数白名单 | (a) 松绿家族；(b) 逐色显式白名单 | §7.2 不可执行 |
| 4 | B-06 字距方案 | (a) 收敛 3 档（有视觉变化 + 重签）；(b) 新增 6 token（零视觉变化，超预算） | 源层继续裸字距 |
| 5 | B-08 覆盖批次 | 先接 `a11y:all` 还是先接字节预算 | 暗色/交互态/性能继续无守护 |
| 6 | B-01 runtime 接线 | (a) 读 YAML 102 页；(b) 保留 12 页冒烟 + all 入 CI | 配置继续「改了不生效」 |
| 7 | B-11 未跟踪 skill | (a) 更新并跟踪；(b) 标注非权威 | 旧事实被引用 |

以上 7 条不阻塞 Phase 2 中**纯文档且无争议**的部分（B-02 / B-09 / B-12 / B-13 / B-14 措辞），也不阻塞 Phase 3 的 B-03 / B-05。**但 B-04 / B-06 / B-07 / B-15 落地前不得重签基线**。
