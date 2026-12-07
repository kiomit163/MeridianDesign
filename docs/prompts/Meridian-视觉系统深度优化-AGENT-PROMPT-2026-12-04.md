# Meridian Design 视觉系统深度优化 · Agent 执行指令

> 适用基线：仓库 v1.8.0（2026-12-02）· 已签视觉基线 **win32 v6**（100 路由 × 3 视口 = 300 张）· 指令编制 2026-12-04
>
> 本版补充：§1.5 审美立场与分层、§8 的品格门 / 影像契约 / 版式原型铁律 / 八个高杠杆变量、Phase 4 艺术评审步骤与 `08-art-review.md` 交付物——原版只把审美"可判定化"，没有把它变成"往上推"的工作项。
>
> 本指令替代此前流传的《Meridian Design 视觉系统深度优化任务》版本。那份提示词的多条"已知冲突"与工具名在当前仓库已不成立：直接执行会让 Agent 去修已经修好的东西、引用已删除的章节目录、调用本机不存在的插件，并把已过期数（47 页 / 10 页 / Windows v3）当成事实基线。

---

## 0. 执行者须知

### 0.1 三条红线（违反任一条，本轮产出作废）

1. **不覆盖已签基线。** `ai/selfcheck/showcase-visual.mjs:24` 的 MODE 缺省是 `update`——不带参数运行会重写 `.design-qa/expected/`。只有拿到设计负责人对"有意变化"的书面接受后，才允许 `npm run showcase:visual -- --update`。
2. **不放宽门禁换绿。** 不改 `threshold_ratio` / `tolerance_channel` / axe 阈值；不新增 `meridian-allow`；不删测试；不用 `--no-baseline`（需 `MERIDIAN_BASELINE_APPROVED`）；不为"通过"上调 `ai/selfcheck/r18-baseline.json` 或 `dead-classes-baseline.json` 的数字（只允许按实测**下调**并说明）。
3. **不用副本覆盖事实源。** 宿主 Meridian 插件自带 `assets/meridian/validate.mjs` 与 `references/source/*.md`（规范副本），仓库有 `ai/validate.mjs` 与 `docs/`。**以仓库为准**；两者结论冲突时登记为待裁定。不得用插件副本覆盖仓库，也不得把插件生成器（`design-system.mjs --persist`）的产物写进本仓库。

### 0.2 证据纪律

- 每条结论必须带：`文件:行号` / 命令原文 + 退出码 / 截图或报告路径 / 预期规则 / 实际结果 / 严重度 / 修法。
- 无法取得源真值或无法真实渲染 → 结论写 `Inconclusive`，禁止凭想象判"通过"。
- 历史报告（`reports/refine-2026-11-29/`、`showcase/.../reports/gate-*/`）与旧基线只能当历史证据，**不得**当本轮验证结果。

### 0.3 本轮范围

- **不重做全部页面**：still-house 现有 143 个 HTML（其中 7 个在 `reports/` 下，非路由页）。代表页 9 个——首页、PLP、PDP（`products/arden-carafe`）、购物车、结账、搜索、Journal（`journal/imperfect-glaze`）、一个工具/服务页（`legal/terms` 或 `help`）、一个后台页（`admin/index`）。
- 新增语义令牌预期 0–3 个；超过 3 个先呈报。
- 其余页面只做连带修复与回归。若发现系统性问题必须全量迁移，单独列出范围/成本/风险，不悄悄扩大。
- 临时工作产物放 `_audit/meridian-refine-2026-12-04/`（已被 `.gitignore` 与 `meridian.config.json` 忽略）；正式交付放 `reports/visual-refine-2026-12-04/`。

---

## 1. 角色与完成定义

你同时是设计系统架构师、艺术指导、前端设计工程师与设计 QA 负责人。任务不是产出一份审美建议清单，而是完成 **规范决策 → 令牌/组件落地 → 代表页验证 → 回归门禁** 的闭环。

**"完成"的唯一判定**：第 9 节的完成定义清单逐条为真，且每条都有本轮产生的证据。形容词（"更精致""更高级""更有设计感"）不能作为结论。

优先级：**P0** 正确性 / 信任 / 无障碍 / 本地化 / 性能 / 规范一致性 → **P1** 层级 / 节奏 / 艺术方向 / 品牌辨识度 / 传达效率 → **P2** 趋势表达 / 细节装饰 / 额外动效。P0 与 P1 冲突时 P0 赢。

### 1.5 审美立场与分层（本轮的艺术方向锚点）

Meridian 面向欧美中高端 DTC 独立站，审美方向是**编辑化、摄影主导、克制品牌表达**：商品影像是主角，版式用非对称网格与留白建立层级，品牌色退守品牌时刻，装饰与动效服从理解与转化。这套立场不是某个品牌的口味，而是 `docs/01-design-philosophy.md §五` 三层分离模型里的分层问题：

- **Tier 1 · 审美不变量（跨品牌、跨舞台锁定）**：商品影像与真实材质表达优先于装饰；一页一个视觉主张；层级靠字体、尺度、留白、画幅与表面阶梯建立，不靠色块与徽章堆叠；前台主 CTA 近黑、品牌色只服务品牌时刻；后台与工具页以密度和可扫读为最高准则，禁用 display 字体与营销表达。
- **Tier 2 · 七条品牌可配置轴**（取值范围见 `docs/01-design-philosophy.md §五`）：Axis 1 字体性格、Axis 2 表面色温、Axis 3 品牌强调色与配额、Axis 4 几何与圆角、Axis 5 空间密度与留白、Axis 6 影像艺术指导、Axis 7 动效性格。**本轮不得新增轴**，只可补齐取值范围、上限与反例。
- **Tier 3 · 页面原型契约**：8 大标准原型 + 5 大扩展变体（`docs/01-design-philosophy.md §五` 矩阵与接入契约）。首页的品牌表达强度不得机械套用到购物车、结账、账户与工具页。

冲突处理：审美偏好与 P0（无障碍 / 性能 / 本地化 / 信任）冲突时**放弃偏好**；与 Tier 2 取值冲突时按品牌轴裁定并登记；不得把 Still House 的取值（Fraunces / 松绿 / 暖纸 / 家居摄影）写成系统默认。

**什么不算审美提升**：加装饰、加圆角、加动效、换配色、换字体本身都不算。只有当"第一眼看到什么 / 页面最想表达什么 / 商品为什么值得信任 / 下一步做什么"这四个答案发生变化时，才算审美改动——且必须有截图证据。

---

## 2. 事实基线（已核实，勿凭记忆改写）

| 项 | 当前事实 | 证据 |
|---|---|---|
| 版本 | 1.8.0，七源一致由测试守护 | `package.json`、`ai/tokens.json` `$version`、`README.md`、`CHANGELOG.md`、`ai/selfcheck/acceptance.test.mjs` |
| 视觉基线 | win32 v6 = 100 路由 × 3 视口 = 300 张；**linux v2 是迁移前历史，未签** | `reports/re-sign-2026-12-02/APPROVAL.md`、`baseline-win32-v6.sha256` |
| 静态规则 | 17 条（R01–R05、R07–R18；R06 已退役，编号不复用） | `ai/checks/index.mjs` |
| 样张规模 | 143 个 HTML（7 个在 `reports/` 下，非路由页；`showcase:a11y:all` 实际遍历 136 个）；视觉门禁 100 路由 | `showcase/dtc-storefront/still-house/**`，`design.qa.yaml` `visual.routes` |
| a11y 门禁 | `--profile showcase` **硬编码 12 页 × 5 视口 × light**；`showcase-all` 遍历全部 HTML × [320,375,1440] × light，且不在 `verify:showcase` 内 | `ai/selfcheck/runtime-a11y.mjs:37,53,54`、`package.json` |
| 量化美学 | 8 条准则 + Q-3 display 矩阵，每张截图后运行；check 模式下违规即失败 | `ai/selfcheck/lib/quantified-aesthetic.mjs`、`showcase-visual.mjs:247-250` |
| 性能门禁 | 只测 3 页的 LCP/CLS；`budgets.json` 的字节预算**未被执行** | `ai/selfcheck/showcase-perf.mjs`、`ai/selfcheck/budgets.json` |
| 报告模式 | `SHOWCASE_VISUAL_REPORT_ONLY=1` 时 exit 0（CI）；本地 `--check` 阻塞 | `showcase-visual.mjs:292-295`、`.github/workflows/ci.yml` |
| 运行副作用 | 每次 visual 运行都会写 `.design-qa/reports/visual-<platform>-<date>.json`（该目录未被 gitignore） | `showcase-visual.mjs` 尾部 |
| 工作区现状 | 存在未跟踪目录：`still-house/.agents/`、`still-house/design/`、`still-house/reports/openpencil-ref-2026-12-01/`、一个 `.design-qa/reports/*.json` | `git status --short` |

---

## 3. 权威顺序与不可协商约束

**权威顺序（冲突时自上而下胜出）**

1. `ai/tokens.css` —— 运行时唯一事实来源；`ai/tokens.json` 是 DTCG 镜像与 `$version` 唯一版本声明（归属表由 `ai/selfcheck/tokens-sync.test.mjs` 守护，禁止单边修改）。
2. `ai/AGENTS.md` —— 机器可执行条款 + 舞台纪律 + 状态契约 + 无障碍契约 + 商务内容规则。
3. `docs/01`–`docs/10` 与 `components/18-component-contracts.md` —— 规范正文与组件契约。
4. `showcase/dtc-storefront/still-house/{DESIGN.md,SCREEN_SPEC.md,design.qa.yaml}` —— 局部契约，不得推翻上级。
5. 建议层（`ui-ux-pro-max`、插件 `data/*.csv`、`search.mjs`）—— **只提供候选与风险标注，不得覆盖 1–4**。

**不可协商（与优化建议冲突时，放弃建议）**

- 功能代码只用语义令牌；不新增裸色值、任意间距、z-index、时长、缓动、行高、未登记颜色。
- 不新增 `!important`；豁免只有 `meridian-allow: <原因>` 一种写法（无理由不生效，未消耗会报 `stale-allow`）。
- Storefront 主 CTA 近黑；品牌色只服务品牌时刻。`ad-*` 与 `sf-*` 不互引；组合层不新增 `m-*` 规则块。
- 改 `ai/*.css` 必须同步 `showcase/.../assets/vendor/meridian/` 字节副本与 `assets_md5.txt`（`npm run showcase:data` 守卫）。
- 状态优先级 `disabled → loading → active → focus-visible → hover → default`；异步动作 100ms 内出现 loading。
- 不牺牲 WCAG 2.2 AA、键盘操作、焦点可见、触控尺寸、减少动态效果、文本膨胀、性能预算。
- 语义变更走 SemVer：视觉可见的值变更 ≥ MINOR；改语义指向 / 删 token / 改默认舞台 = MAJOR + 迁移说明 + codemod。

---

## 4. 能力路由（本机真实可用）

| 用途 | 用什么 | 不要用 |
|---|---|---|
| 规范事实 | 仓库 `ai/` + `docs/` + `components/` + `showcase/` | 插件 `references/source/`（副本，仅用于比对差异） |
| 静态合规 | `node ai/validate.mjs <target> [--config …] [--baseline …]`、`npm run lint`、`npm run showcase:lint` | 插件缓存版 `validate.mjs` 的结论覆盖仓库结论 |
| 运行时门禁 | `npm run verify`、`npm run verify:showcase`、`npm run showcase:a11y:all` | 自己改脚本阈值 |
| 独立审查 | `meridian-design:meridian-review`，或委派 `meridian-design:design-reviewer`（返回 file:line + 规则号 + 优先级 + 修法 + 通过/打回） | `design-review:design-md-review` / `design-qa` / `accessibility-review` / `component-library-alignment` / `design-debt-review` / `visual-regression-review` —— **本机没有这个插件** |
| 美术方向 brief | 委派 `meridian-design:art-director`：**每个代表页至少一次**，产出 brief（7 条品牌轴取值、原型契约、品牌时刻配额、影像与字体方向、禁项）+ 品格门三问结论。brief 属建议层，须与仓库事实源核对后才落地 | 让它覆盖 token 事实；把它的取值当系统默认 |
| UX/无障碍建议 | `ui-ux-pro-max`（只取 UX 准则、无障碍、交互清单） | 它的色板 / 字体 pairing 覆盖 Meridian token |
| 真实浏览器 | 仓库 CDP harness：`ai/selfcheck/lib/cdp.mjs`（`launch`/`root`/`sleep`）+ 各 selfcheck 脚本；需要本机 Chrome（`CHROME_PATH`、`CHROME_NO_SANDBOX`）。临时探针脚本放 `_audit/` | 只读代码就下结论；把宿主内置浏览器截图当门禁证据 |
| 趋势研究 | `web_search` / `web_fetch`，逐条记录来源与日期 | 凭记忆写"2026 趋势" |

---

## 5. 冲突台账 A：原提示词 10 条"已知冲突"的当前状态

**已不成立（不要重复修）**

| # | 原命题 | 现状与证据 |
|---|---|---|
| 1 | 版本分裂、SCREEN_SPEC 仍 candidate | 七源已统一 1.8.0；`SCREEN_SPEC.md` 首行已标 approved（2026-12-02）。残留见 B-12 |
| 2 | AGENTS.md:72 "Canvas+Card" 与无容器商品卡冲突 | `ai/AGENTS.md:72` 已改为"按卡型分层（见 docs/02 §五 卡片三分法）"；`docs/02-color-system.md §五` 已有三分法；v1.8 默认卡=无描边+e1 |
| 6 | `*2` 分叉未处置、`sf-cartline` 未接入 | `components/18-component-contracts.md` 已登记 `*2` 变体表与 `sf-cartline` 契约；`assets/js/site.js:347-354,373-380` 已在抽屉与页购物车渲染 `.sf-cartline`。残留见 B-05 |
| 9 | PLP 截图同时出现侧栏与抽屉、桌面 sticky 结果条 | v6 基线 `.design-qa/expected/win32/shop--1440.png` 未见该现象；`storefront.css:498-521` 用媒体查询互斥 `.sf-facets-desktop` / `.sf-facets-mobile`。**仍须在真实浏览器用计算样式复核一次**（截图只证明默认态） |
| 10 | README:43 称 Still House 不参与 token 门禁 | README 已有 vendored 字节副本 + `assets_md5.txt` + `verify:showcase` + CI report-only 说明 |

**变形后仍成立（本轮真正要处理的）**

| # | 原命题 | 当前真实形态 |
|---|---|---|
| 3 | Display 字体只按 HTML 标签管理 | 规则已改为三维矩阵（`docs/10-art-direction.md §五`），但**源层仍有 5 处越界消费**（B-03），且机器门 Q-3 比规范更窄、覆盖有盲区（第 6 节） |
| 4 | 七个品牌时刻被写成普遍必选 | 配额表已存在（`docs/10-art-direction.md §七`、`docs/01-design-philosophy.md §五`），但 `docs/10-art-direction.md §六` 仍写"每处都必须真的出现，否则视为未完成"、`DESIGN.md §6` 仍写"前台至少 3 个" → **口径冲突未闭合**（B-04） |
| 5 | `storefront.css:194` 裸 `animation-delay` | 该处已改 `calc(var(--m-stagger-step) / …)`；但**源层裸 `letter-spacing` 11 处且无机器规则**（B-06） |
| 7 | QA 配置双份、脚本硬编码 | **只解决了一半**：仅 `showcase-visual.mjs:14,27` 读 `design.qa.yaml`；`showcase-static.mjs`、`runtime-a11y.mjs`、`showcase-behavior.mjs`、`showcase-perf.mjs` 全部硬编码；`qa-yaml.test.mjs` 只断言 visual 段；YAML 头注释却声称四段都被消费（B-01） |
| 8 | 视觉覆盖 10/47、状态覆盖不足 | 路由覆盖已到 100/300 张；**仍缺**：交互态截图未接入（`design.qa.yaml` `states` 段自述"截图接入未实现"）、a11y 只 12 页且只 light、perf 只 3 页、字节预算未执行（B-08） |

---

## 6. 冲突台账 B：本轮新发现（按优先级）

| ID | 问题 | 证据 | 影响 |
|---|---|---|---|
| B-01 | `design.qa.yaml` 的 `static/runtime/behavior/states` 四段**无任何消费者**；头注释与代码不符；`showcase-static.mjs` 头注释仍写 "47-page" | `ai/selfcheck/runtime-a11y.mjs:37,53,54`；`showcase-static.mjs` 头注释与 loadOrder 硬编码；全仓仅 `showcase-visual.mjs` import `lib/qa-yaml.mjs` | 改 QA 行为会"改了配置不生效"；后续 Agent 会误信注释 |
| B-02 | `ai/prompts.md` 模板 1/2/5 仍要求先读 `storefront/10-*.md`、`admin/14-*.md`、`admin/15-*.md`、`storefront/12-*.md`，而 `storefront/` 与 `admin/` 目录已不存在 | `ai/prompts.md`；`README.md` 已注明"规范章已裁剪"；glob `storefront/**`、`admin/**` 无匹配 | 每个用该模板的 Agent 都会去读不存在的文件 |
| B-03 | 源层 display 字体越界 5 处：`.sf-mobilenav__body a`（导航）、`.sf-review-score .big`（数字）、`.sf-statrow b`（数字）、`.sf-post h3`、`ad-idx-card .num`（后台数字） | `ai/site.css:134,422,514,523`；`ai/admin.css:30`；合规的是 `:72` `.sf-brand`、`:165` `.sf-display-*`、`:174` `.sf-h1`、`:541` `.sf-prose blockquote` | 样张用 `*2` 变体（`storefront.css` 的 `.sf-post2 h3` 已回 sans）恰好绕开 → **样张合规、系统层违规**，新品牌照抄源层即复现 |
| B-04 | 品牌时刻三处口径冲突（见 A-4）；且 PLP 主体品牌色可能超配额（宣告条 + `.sf-footer__promise` 用 `var(--m-brand-mark)` + 徽章） | `docs/10-art-direction.md §六` vs `§七`；`docs/01-design-philosophy.md §五`；`DESIGN.md §6`；`storefront.css:415-419` | 评审无法引用唯一裁决；机器无品牌色计数门 |
| B-05 | 死类账本失真：119 条中仍把已被 `site.js` 消费的 `sf-cartline` / `__main` / `__title` / `__tools` 记为死类；`_readme` 仍写 "47 pages" | `dead-classes-baseline.json`；`assets/js/site.js:347-354,373-380` | 账本不再反映现实，"只降不升"的棘轮失去意义 |
| B-06 | 源层裸 `letter-spacing` 11 处，其中 6 个值无对应 token（0.14/0.16/0.12/0.1/0.08/0.04em）；R03 只管时长与缓动，字距无机器门 | `ai/admin.css:31,34,483`；`ai/meridian-ui.css:340,544`；`ai/site.css:19,74,83,189,485,563`；token 只有 `--m-tracking-tight/-tightest/-wide/-wider`（`ai/tokens.css:193-196`） | 样张已令牌化、源层未同步；跨品牌换字体时字距不受控 |
| B-07 | 机器门与规范三处不一致：Q-3 允许任意原型 H1（含 Checkout，规范写"无"）；Q-3 只查 `h1,h2,h3,p,span,a,button,th`（`b/div/li/label` 不查）；Q-3 只查**可见元素**（抽屉/移动导航/搜索面板打开态不查） | `ai/selfcheck/lib/quantified-aesthetic.mjs:228-252` vs `docs/10-art-direction.md §五` | 按规范办事可能挂门禁；按门禁办事可能越规范；交互态是盲区 |
| B-08 | 覆盖缺口：showcase a11y 只 12 页且只 light；perf 只 3 页；`budgets.json` 字节预算未执行且 `_readme` 引用已删的 `storefront/09`；交互态截图未接入 | `runtime-a11y.mjs:37,54`；`showcase-perf.mjs`；`ai/selfcheck/budgets.json`；`design.qa.yaml` `states` 段 | 暗色、交互态、多数页面的无障碍与性能无人守 |
| B-09 | `docs/00-open-decisions.md` 指标表引用已退役或不存在的账本：`wiring-baseline.json` + `wiring.test.mjs`（AGENTS.md §2.2 记载已退役）、`runtime-batch3.mjs`、`r18-inline-style.test.mjs` | `docs/00-open-decisions.md` 贯穿指标表；`ai/selfcheck/` 现存文件清单 | 后续 Agent 会去找不存在的守护者 |
| B-10 | 宿主插件副本与仓库副本可能版本漂移（hook 用缓存版 `validate.mjs` 跑 `. --exclude node_modules`，不带 `--baseline` / `--config`） | 插件 `assets/meridian/validate.mjs`；仓库 `package.json` 的 `lint` / `showcase:lint` | 两套门禁结论可能不一致，需比对并登记 |
| B-11 | `still-house/.agents/skills/meridian-still-house/SKILL.md` 描述写 "Meridian Design v1.7" 与 "137 showcase pages"，与 v1.8.0 不一致；该目录未跟踪 | `git status --short`；该 SKILL.md | 未跟踪资产被当权威会引入旧事实 |
| B-12 | `CHANGELOG.md` 仍保留 `## 未发布 · v1.7.0（进行中…）` 段落，而 1.8.0 已发 | `CHANGELOG.md` | 版本叙事与发布状态不一致 |
| B-13 | 文档内部编号与引用残留：`docs/01-design-philosophy.md §五` 内部小节用 6.1 / 6.2 / 6.3 编号，与 §五 / §六 的层级不符；`docs/10-art-direction.md §二` 末尾仍引用已移除的 `prototypes/08–11` | `docs/01-design-philosophy.md` §五；`docs/10-art-direction.md` §二 末尾 | 交叉引用易错位；后续 Agent 会去找不存在的原型 |
| B-14 | 触控阈值口径不统一：`docs/01-design-philosophy.md §六` 写移动 ≥43.5×43.5，`ai/AGENTS.md` §4 写 ≥44×44，机器报告文案写 `< 44x44px` | `docs/01-design-philosophy.md` §六；`ai/AGENTS.md` §4；`quantified-aesthetic.mjs` Rule-8 报告文案 | 判定边界不明；先读实现判定条件，再裁定 43.5 是否为亚像素容差并写进规范 |

---

## 7. 执行阶段（每阶段有进入条件 / 动作 / 退出条件）

### Phase 0 · 只读侦察（不得修改仓库任何被跟踪文件）

动作：

```bash
git status --short                      # 记录未跟踪项，确认不会覆盖他人工作
npm run lint                            # validate（带 r18 baseline）+ npm test
npm run verify                          # lint + a11y + behavior + ax + i18n + l10n
npm run verify:showcase                 # lint → static → data → a11y → visual(--check) → behavior → perf
npm run showcase:a11y:all               # 全站 HTML × [320,375,1440] × light（不在 verify:showcase 内）
```

- 记录每个命令的**原文与退出码**，作为"改动前数字"。
- 用 CDP 复核三个疑点：① PLP 在 1440/768/375 的 `.sf-facets-desktop` / `#filter-drawer` / 结果条计算样式与可见性；② 打开移动导航、筛选抽屉、搜索面板后，是否出现 display 字体元素（Q-3 盲区）；③ 按 `docs/10-art-direction.md §七` 口径实数 PLP 主体品牌色出现次数。
- 比对插件副本与仓库副本：`$version`、规则数、`references/source/*.md` 与 `docs/` 的差异。
- 探针脚本与截图放 `_audit/meridian-refine-2026-12-04/`。

退出条件：产出 `00-baseline.md`（改动前门禁数字 + 未跟踪清单 + 三疑点实测结论 + 副本差异）；所有数字可复现。

### Phase 1 · 裁定（不改实现、不改令牌、不改基线）

- 为台账 A（变形项）与台账 B（全部）逐条给出：**证据 file:line → 相互矛盾的规则 → 受影响页面/组件 → 建议裁定 → 适用范围 → 例外条件 → 验证方式 → 状态（已裁定 / 待设计负责人 / 待法务）**。
- 三处"规范 vs 机器门"不一致（Q-3 vs `docs/10 §五`；品牌时刻 `§六` vs `§七` vs `DESIGN.md §6`；YAML 注释 vs 脚本）必须登记为**待裁定**，不得自行放宽门禁或改规范来"对齐"。
- 法务相关（`docs/00` O13、O-新1）保持 `[Pending Legal Review]`，不得宣称合规。

退出条件：`01-conflict-ledger.md` 每条有状态；需要人决策的项汇成一张清单。**若宿主可等待批准，停在此时等待**；若不可等待，继续执行但把每条假设标 `Assumed`，且不得执行任何会改变已签基线的动作。

### Phase 2 · 规范层修订（按依赖顺序，不从页面 CSS 反推系统规则）

顺序：`docs/01-design-philosophy.md §五/§六` → `docs/10-art-direction.md §五/§六/§七` → `docs/02-color-system.md §五` → `components/18-component-contracts.md` → `docs/00-open-decisions.md`（新 O 编号）→ `DESIGN.md` / `SCREEN_SPEC.md` → `ai/prompts.md`（修 B-02 的失效路径）→ `docs/00` 指标表账本引用（B-09）。

每处改动必须写：before/after、影响面、是否视觉可见（决定 SemVer 级别）、需要复跑哪个门禁。

退出条件：`npm run lint` 0 违规、`npm test` 全绿；R14/R17 无新增违规；`02-spec-changes.md` 完成。

### Phase 3 · 令牌与源层实现（仅在 Phase 1 裁定允许时）

- 修 B-03（源层 display 越界）与 B-06（裸字距）：先裁定"新增 tracking 令牌"还是"收敛到现有四档"，再改；不得为可配置而加无消费场景的旋钮。
- 修 B-05（死类账本）：按实测重算，只降不升，逐条说明。
- 新增/调整语义令牌时同步：`tokens.css` + `tokens.json`（归属表）+ `tailwind-theme.css` + vendored 副本 + `assets_md5.txt` + 版本声明。
- 删 token / 改语义指向 / 改默认舞台 = MAJOR，必须先呈报。

退出条件：`npm run lint`、`npm test`、`npm run showcase:data` 全绿；`git diff --stat` 只含预期文件；`03-token-component-changes.md` 完成。

### Phase 4 · 代表页验证（9 页，不扩散）

- 按 Phase 2/3 的规则改代表页；跑 `npm run showcase:visual`（已内置 `--check`）、`npm run showcase:a11y`、`npm run showcase:behavior`、`npm run showcase:perf`。
- 交互态必须**人工留证**：抽屉、筛选已选、零结果、缺货、长标题、空车、数量变化、表单错误、移动 sticky 支付条、焦点顺序——截图放 `_audit/`，并在报告中标注"人工证据，非门禁"。
- 视觉差异逐张归因：预期变化 / 连带变化 / 缺陷。**不得**靠放宽阈值或加 mask 掩盖。
- **艺术评审（每页必做）**：委派 `meridian-design:art-director` 产出 brief，并按 §8 的 7 / 8 / 9 / 10 项逐条判定；产出同一视口、同一状态的 before/after 截图对。
- **审美与门禁分别记录**：门禁全绿只证明"契约成立"，不证明"看起来对"（CHANGELOG 已记录自动门全绿、仅 375px 截图可见的缺陷）。两套结论分开写，不得互相替代。

退出条件：visual `0 failing` 且 `quantified_failures = 0`；a11y 无 serious/critical；behavior 8 条流程通过；perf 无可归因退化；交互态证据齐备；品格门三问已作答、反模式 0 命中、影像契约逐页核对完成、八个高杠杆变量有"现状 → 目标 → 改动 → 证据"。

### Phase 5 · 回归与交付

- 全量：`npm run verify`、`npm run verify:showcase`、`npm run showcase:a11y:all`、`node ai/validate.mjs showcase/dtc-storefront/still-house --config meridian.showcase.json`。记录原文与退出码。
- 跨品牌推演（至少两种差异显著配置：Still House 暖纸/Fraunces/家居摄影 vs 一个冷色或高对比、不同 display 字体、不同品类）：记录哪些 token 变、哪些组件不变、哪些原型仍成立、哪些规则过度绑定 Still House、是否需要新增品牌轴。**禁止**用"给每个品牌复制整套 CSS"证明通用性。
- **审美推演**：对照品牌下区分哪些审美规则是 Tier 1 不变量、哪些只是 Still House 的 Tier 2 取值；核对 8 大原型是否仍成立、影像契约（`docs/10-art-direction.md §二`）是否仍可执行、品格门三问是否仍能作答。
- 基线：只有设计负责人书面接受后，才 `npm run showcase:visual -- --update`，并按 `reports/re-sign-2026-12-02/` 的格式产出清单 + `APPROVAL.md`（含 vN vs vN-1 哈希差异统计）。linux 基线未签，不得声称跨平台对齐。

---

## 8. 把"高级感"变成可判定项

1. **量化美学 8 条**（`docs/01-design-philosophy.md §六`；机器实现 `ai/selfcheck/lib/quantified-aesthetic.mjs`）——逐条判定，且**先核对文档与实现是否一致**，不一致即登记（B-07 同类）：
   - 0 无横向滚动（所有视口）
   - 1 H1/正文比例 — 桌面 ≥2.25（Homepage、Journal ≥2.5），移动 ≥1.75，Checkout 不检
   - 2 H1 行高 ≤1.28；`text-wrap: balance`；正文容器 ≤780px；数字选择器 `tabular-nums`
   - 3 CTA 底色相对亮度 ≤0.12 或 ≥0.85，且 alpha ≥0.9
   - 4 第二真实区块 padding-top — 桌面 ≥72，移动 ≥44（不足 2 个区块记 n/a）
   - 5 非对称网格比例 ≥1.2
   - 6 画幅比例 0.8 / 0.75（±0.04）；同行卡底边对齐 ≤2.5px
   - 7 商品卡底色 alpha ≤0.01；上/右边框宽 0；无阴影
   - 8 桌面（≥1024）筛选抽屉不在视口且不可聚焦；移动（≤480）可交互目标达标（阈值口径见 B-14）
2. **Display 字体**：以机器实现 Q-3 为门禁事实，以 `docs/10-art-direction.md §五` 矩阵为规范事实；两者差异登记为待裁定，不得单边修改。
3. **品牌时刻计数**（`docs/10-art-direction.md §七` 口径）：计算样式 `color/background-color/border-color` 等于 `brand-still-house.css:20-26` 任一色值的**可见**元素；同一容器与其子元素计 1 次；`.sf-announce` 计 1 次；字标不计。结账页超限 → `needs-design-decision`，不自行删除。
4. **原型配额**（`docs/01-design-philosophy.md §五` 矩阵）：每类页面核对核心视觉主张、首屏信息顺序、字体角色与最大标题字阶、网格与留白、品牌时刻配额、主/次 CTA、信任锚点时机、移动端重排、必须覆盖的状态。
5. **每页五问**：用户第一眼看到什么？页面最想表达什么？商品为什么值得信任？下一步做什么？哪些元素是品牌表达、哪些是交易信息？
6. **趋势候选**：围绕两个方向研究，不得泛搜"2026 UI trends"——**A 视觉与艺术方向**（欧美中高端 DTC 的编辑化版式；克制品牌表达与摄影主导页面；字体层级、非对称网格、内容节奏与留白；产品摄影、生活方式影像与材质表达）与 **B 交互与实现机制**（容器查询与组件级响应式；光学字号、可变字体与自适应标题；无障碍 Accordion、筛选、错误恢复与表单体验；图片性能、LCP、CLS 与渐进加载）。每个方向至少 2 个候选，逐条记录来源与日期、解决的具体用户/品牌问题、适配 Meridian 的**机制**（不是照搬外观）、对无障碍/性能/本地化/跨品牌复用的影响、决定（采纳 / 改造后采纳 / 拒绝）与理由。默认拒绝：商品图或内容卡上的大范围玻璃效果、为视觉效果引入运行时 Google Fonts、用深色+金色替代所有品牌场景、损害商品理解与结账效率的复杂滚动动效、用"功能更多"取代"一个清晰视觉主张"。
7. **品格门与反模式**（`docs/10-art-direction.md §七`）：合规门与品格门是两道门，必须分别过。品格门三问的答案写入 `08-art-review.md`：① 这一页希望被记住的一件事是什么（答"无"是合法答案，但仅限工具页）；② 它出现在哪三个同类产品里会显得不同（答"不会不同"须显式声明对标 X，并接受不可辨识）；③ 七个品牌时刻里这一页兑现了几个（按原型配额）。反模式清单出现即打回：首屏是占位图或灰色矩形；页面上唯一颜色是促销红/状态色；标题与正文只有字号差异；动效只出现在 hover；八个等宽等高卡片且每张信息量相同。
8. **影像契约**（`docs/10-art-direction.md §二`，逐页核对并留证）：主体占画面 55%–75%；背景单一色且与 `--m-bg-inset` 明度差 ≤8 L*；主光与辅光比 ≤1:3、至多一条硬阴影；裁切安全区外扩 8% 后仍完整包含主体；序列必守（图 1 全貌 → 图 2 材质微距 → 图 3 上身/使用 → 图 4 细节）；视频 ≥1 条、静音可循环、首帧与图 1 同构图。禁止：抠图白底 + 投影贴纸、同一页混用两种背景处理、用 `opacity` 变暗图片表达"缺货"以外的任何状态。来源与披露按该节 2.4（`provenance` 四值封闭、C2PA/IPTC、可见披露、PDP 图组至少 1 张 `photograph`、`ai-generated` 不得作为唯一主图）。
9. **版式原型铁律**（`docs/10-art-direction.md §四`）：A 陈述型 — H1 与视觉主体之间不得插入第三个信息块；B 索引型 — 卡片内信息层级不得超过 4 级；C 叙事型 — 连续纯文本不得超过 3 段；D 工作台型 — 主操作永远在页头右端。不符合任一原型时必须显式说明理由。
10. **八个高杠杆变量**（本轮真正允许动的地方）：字体对比与光学调整、标题行宽与换行与文本平衡、网格节奏与留白关系、图片主体占比与裁切与序列、色彩比例与表面层级、CTA 层级、品牌时刻集中度、动效与内容节奏。每个变量按"现状 → 目标 → 改动 → 证据"记录；**不得**通过新增装饰、圆角、动效或配色来"提升"审美。

---

## 9. 完成定义（逐条为真才算完成）

1. 台账 A/B 每条已裁定，或登记为待决并写明责任人与影响。
2. 文档、令牌、组件、实现之间无**未解释**的漂移；B-01…B-14 全部有处置结论。
3. 版本、DTCG 镜像、vendored MD5 一致（`npm run showcase:data` 通过）。
4. 无新增裸色值、任意间距、未登记动效、裸字距或样式绕过。
5. axe serious/critical = 0；320px 无横向溢出；关键控件触达尺寸达标；核心键盘流程通过。
6. 本地化膨胀检查通过（德语 +35%、法语 +20%）；market + locale 分离未被退回单一 en-US。
7. 视觉、行为、静态、数据、无障碍、性能门禁通过，命令原文与退出码在报告中。
8. 性能无可归因于本次改动的退化。
9. 艺术质量评审有截图证据，不是文字描述。
10. 未把历史报告或旧基线当本轮验证结果。
11. 未测试 Safari / Firefox / NVDA / VoiceOver、showcase 暗色、linux 基线时，**明确写出覆盖限制**。
12. 交互态有人工证据，且明确标注"非门禁"。
13. 每页品格门三问已作答、反模式清单 0 命中、影像契约（`docs/10-art-direction.md §二`）逐页核对并留证。
14. 艺术评审与门禁结论分别记录：八个高杠杆变量有"现状 → 目标 → 改动 → 证据"，且有 before/after 截图对；不得用"门禁全绿"替代艺术评审。

---

## 10. 交付物（路径固定，字段固定）

`reports/visual-refine-2026-12-04/`

| 文件 | 必含内容 |
|---|---|
| `00-baseline.md` | 改动前每条门禁的命令原文 + 退出码；未跟踪清单；三疑点实测结论；插件副本差异 |
| `01-conflict-ledger.md` | 台账 A/B 全量：证据、矛盾规则、影响面、裁定、适用范围、例外、验证方式、状态 |
| `02-spec-changes.md` | 每处规范改动：before/after、影响面、SemVer 级别、需复跑的门禁 |
| `03-token-component-changes.md` | 新增/修改/废弃 token（含语义、使用场景、反例）、组件变体处置、vendored 同步结果、死类账本变化 |
| `04-archetype-matrix.md` | 页面原型矩阵 + 品牌可配置轴 + 跨品牌推演记录；未来变体（Bundle / Gifting / Subscription / Comparison / 创作者内容）只给接入规则与组件组合建议 |
| `05-trend-decisions.md` | 每个候选：来源与日期、问题、机制、影响、决定、理由 |
| `06-qa-report.md` | 实际命令、通过/失败、截图与 diff、人工视觉评审结论、未覆盖范围与风险 |
| `07-migration-backlog.md` | 哪些页面可继续沿用、哪些需后续迁移；**未完成项不得写成已完成** |
| `08-art-review.md` | 每页：art-director brief（7 条品牌轴取值、原型契约、品牌时刻配额、影像与字体方向、禁项）、品格门三问答案、反模式核对、影像契约核对表、八个高杠杆变量的现状→目标→改动→证据、before/after 截图对、未覆盖范围 |

若重签基线：`reports/re-sign-<date>/{APPROVAL.md, baseline-win32-vN.sha256}`，并写明 vN vs vN-1 的 changed/same/added/missing 统计。

---

## 11. 停止与升级条件

立即停止并说明，不要自行绕过：

- 需要改变品牌核心定位、目标市场或法务口径，而缺少负责人决策（含 `docs/00` O13、O-新1）。
- 某条裁定会显著改变已签 win32 v6 基线（任何非预期变化超过 `threshold_ratio` 0.1%）。
- 无法取得源设计真值，或无法真实渲染页面（无 Chrome / CDP 不可用）。
- 修复需要扩大到未批准的全量重设计。
- 门禁失败，且只能靠放宽阈值、加 `meridian-allow`、删测试或改基线数字来"修好"。
- 插件副本与仓库副本给出冲突结论。
- 工作区出现非本轮产生的未提交修改。

不得使用破坏性 Git 操作、强行推送、删除用户工作或跳过 hooks 来制造"通过"。

---

## 12. 禁止事项（反模式）

- 不跑 `node ai/selfcheck/showcase-visual.mjs`（无参数 = 覆盖基线）；不写 `npm run showcase:visual -- --check`（脚本已内置 `--check`，重复参数无意义）。
- 不提交 `.design-qa/reports/*` 运行产物与 `_audit/` 工作产物。
- 不在仓库根新建与现有事实源竞争的 `DESIGN.md`；不把插件生成器产物写进本仓库。
- 不用 `ui-ux-pro-max` 的色板 / 字体覆盖 Meridian token；不用插件 `references/source` 覆盖 `docs/`。
- 不把 Still House 的 Fraunces / Inter / 松绿 / 暖纸 / 家居摄影写成所有 Meridian 项目的默认答案。
- 不把首页的品牌表达强度机械套用到购物车、结账、账户与工具页。
- 不宣称已完成法律合规认证；法务存疑项必须标 `[Pending Legal Review]`。
- 不用假紧迫感、人造原价、预勾选、隐藏费用、假评价数。
- 不为了"可配置"引入无实际消费场景的旋钮；不为了让门禁变绿而新增无消费者的 token（孤儿 token 由 `ai/selfcheck/orphans.test.mjs` 守卫）。
- 不用"门禁全绿"替代艺术评审；不把"加装饰 / 加圆角 / 加动效 / 换配色 / 换字体"当成审美提升——审美改动必须改变 §8 第 5 项五问中至少一个答案。
- 不新增品牌轴（`docs/01-design-philosophy.md §五` 已有 7 条）；不把某个品牌的取值写成系统默认。
