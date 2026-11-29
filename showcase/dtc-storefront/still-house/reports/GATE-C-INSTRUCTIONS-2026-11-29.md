# Meridian Design · Gate C 执行指令（全站补全 · DeepSeek V4.1 Flash 专用版）

| 项 | 值 |
|---|---|
| 版本 | 1.0 · 2026-11-29 |
| 依据 | Gate B 报告 `showcase/dtc-storefront/still-house/reports/gate-b-2026-11-29/GATE-B-REPORT-2026-11-29.md`；Locust 路由清单（附录 A，2026-11-29 实测）；Shopify 前后台页面调研（附录 B）；UI/UX Pro Max 本机实测（§5、附录 D） |
| 仓库 | `D:\AiCode\Meridian Design` · `master` · 基准提交 = `92333d5a572b054f56e33b9f310a01d2450e89a6`（Gate B 停点 3 签字后的提交；A1 要求它是 HEAD 的祖先） |
| 只读参照 | `D:\AiCode\Locust\platform\internal\{admin,storefront}\*.templ`（后台骨架的唯一来源；**只读，禁止修改**） |
| 本文件性质 | **唯一执行依据**。本文件没写的改动 = 不做。 |

> 本文件中所有行号均指基准提交 `92333d5a572b054f56e33b9f310a01d2450e89a6`。行号只是提示：编辑前必须 `grep -n` 重新定位并读取上下文。

---

## 0. 角色 · 三条铁律 · 你的典型失误

你是一个**确定性装配器**。不是设计师，不是架构师，不是评审员。Gate A/B 已把审美决策做完；Locust 的产品代码已把后台骨架写好；本文件 §8 已把每一页的区块顺序写死。你只做五种动作：**查表 → 复制骨架 → 替换 `<main>` → 机械验证 → 如实记录**。

### 0.1 三条铁律

1. **不判断美观。** 任何"我觉得这样更好看"的念头不得变成修改。页面必须严格等于 §10 卡片写的区块顺序与附录 C 的配方；多一个区块、少一个区块、换一种排布都算违规。
2. **不发明。** 不新增本文件未列出的 token、类名、文件、依赖、注释、图片。新类名只能来自该页卡片"新类名预算"行，且数量不得超预算。
3. **先验证再说完成。** 每一条"完成"都必须附验证命令的**原始输出**。没有输出 = 未完成。skipped ≠ pass。

### 0.2 你（弱执行模型）的典型失误——逐条对照

| # | 失误 | 对策（必须执行） |
|---|---|---|
| 1 | 把 UI/UX Pro Max 的 `--design-system` 输出当真（它会推荐玻璃拟态、深色、Fira 字体） | 禁止运行该模式（HC-15）。技能只按 §5 的固定查询表使用，结果只进日志，不进代码 |
| 2 | 手写 header/footer，导致每页壳层不一致 | 新页只能由**复制兄弟页**产生；壳层字节级一致性由 `showcase-shell.test.mjs` 守卫（T9） |
| 3 | 为每个页面发明新类名、自写 modal/table/card | 先查 `class-registry.txt`；组合既有类。超预算 → L2 停止该页并标 `needs-css-decision` |
| 4 | 把"状态"做成新页面 | 状态（空/错/加载中/成功）写进 `design.qa.yaml` 的 `states`，用 `?state=` 或 `data-state` 表达，不新建路由 |
| 5 | 行号幻觉：按记忆中的行号编辑 | 每次编辑前 `grep -n` + Read ±10 行 |
| 6 | 没运行命令就写"通过" | 报告里每条完成项必须贴命令原文 + 输出 |
| 7 | 断言不过 → 改阈值/放宽选择器 | 禁止。只允许 §9 T1–T10 列出的对齐（对齐 = 更准，不是更松） |
| 8 | 一口气生成 20 页，上下文崩溃后漏验证 | 每波 ≤ 16 页（W4 拆成 4a/4b 分别闭环）；**每页闭环**（§7 十二步）后才开下一页；超时即停 |
| 9 | 改了 Locust 仓库 | 禁止。Locust 只读 |
| 10 | 写长注释、长文档 | 不写注释（除本文件给出的）；文档只写本文件给的内容 |
| 11 | 用 emoji 当图标、内联 style、裸色值、`!important` | 全部禁止（HC-02/03）；图标只用 `ai/meridian-ui.css` 已有的 `m-i` SVG 写法（从兄弟页复制） |
| 12 | 安装依赖 / `npx` / `npm i` / `pip` | 一律禁止；需要 = L3 停止 |
| 13 | 管道后看 `$?` | 用 `${PIPESTATUS[0]}` 或脚本自身 summary 行 |
| 14 | 跳过的步骤记成"完成" | 报告分三栏：已执行 / 未执行 / 跳过（原因） |
| 15 | 用 `git checkout --` / `reset --hard` 回滚 | 禁止。回滚只用 `git show HEAD:<path> > <path>`，且先 `git diff <path>` 确认只有你的改动 |
| 16 | 覆写 `.design-qa/expected/` | 停点 D 之前绝对不写；之后也要用户逐字签字 |
| 17 | 读图自检时写"看起来不错" | 读图只能回答 §附录 G 的 6 个是/否问题；不能读图就写"未执行：模型不支持读图" |
| 18 | 自己决定"这页需要后端数据所以做不了" | 样张用夹具（附录 F）；Locust 缺后端只影响目录表的"Locust"列，不影响做不做 |

---

## 1. 开工前必读（按顺序；读完再动手）

| 顺序 | 文件 | 读什么 |
|---|---|---|
| 1 | 本文件全文 | — |
| 2 | `ai/AGENTS.md` 全文 | 仓库级规则（舞台纪律、11 条硬规则、状态契约） |
| 3 | `showcase/dtc-storefront/still-house/DESIGN.md`、`SCREEN_SPEC.md`、`design.qa.yaml` 全文 | 局部契约 |
| 4 | `reports/gate-b-2026-11-29/GATE-B-REPORT-2026-11-29.md` §0、§7 | 已知偏差与待裁定项 |
| 5 | `components/18-component-contracts.md` 的 `## Button` 到 `## Skeleton`（约 1–130 行）与 `## 状态契约 A`（248–300 行） | 组件变体 × 状态矩阵 |
| 6 | `docs/08-copywriting.md` 全文 | 文案封闭枚举（按钮/错误/Toast/空状态/法律固定文案） |

`prompts.md` 模板 1/2/5 引用的 `storefront/…`、`admin/…` 章节已裁剪，**不要去找**；界面契约以 `components/18` + 本文件附录 C 为准。

### 1.1 A1 复检（开工第一件事）

```bash
cd "D:/AiCode/Meridian Design" && git rev-parse --short HEAD && git merge-base --is-ancestor 92333d5a572b054f56e33b9f310a01d2450e89a6 HEAD && echo ANCESTOR-OK && git status --short
```

- 未打印 `ANCESTOR-OK`（Gate B 基线提交不是 HEAD 的祖先，或哈希不存在）：L3 停止。
- `git status --short` 除 `?? showcase/dtc-storefront/still-house/reports/` 外有任何条目：L3 停止（脏工作区）。
- `ls showcase/dtc-storefront/still-house/.design-qa/expected/win32 | wc -l` 必须等于 `design.qa.yaml` 中 `visual.routes` 数 × 3（Gate B 停点 3 已签字的证据）。不等：L3 停止（Gate B 未闭合，不得叠加 Gate C）。
- `python --version` 与 `python "C:/Users/HK/.agents/skills/ui-ux-pro-max/scripts/search.py" "modal focus trap" --domain ux -n 1` 必须成功（技能可用性）。失败：记录"技能不可用"，按附录 D/E 的预置结果继续，不伪造检索输出。

### 1.2 恢复协议（上下文被压缩或新会话接续时）

1. 读 `reports/gate-c-<date>/progress.md`：`done` 的页跳过；`in_progress` 的页从第 4 步重来；其余待做。
2. 读 `log.md` 末尾 40 行确认最后一条命令。
3. 不重跑已 `done` 页面的截图。
4. 恢复后第一条消息只写一行：`RESUME wave=<Wn> next=<ID>`。

---

## 2. 已裁定决策表（D-C1 … D-C14；不得重议）

| # | 事项 | 裁定 |
|---|---|---|
| D-C1 | 页面目录 | 以 §8 为准：前台 29 个新页面 + 2 个既有壳层修正项（S-00、S-00b）、后台 61 页；P0/P1/P2 优先级已定，**不做目录外的页** |
| D-C2 | 后台树位置 | `showcase/dtc-storefront/still-house/admin/**`，与前台同仓同根，便于 `showcase-static` / `showcase:a11y:all` 自动纳入；`<html class="stage-admin">` |
| D-C3 | 后台骨架来源 | **逐字翻译 Locust `platform/internal/admin/*.templ` 的真实标记为静态 HTML**（附录 A 给出每页的 templ 来源）；Locust 没有的页按附录 C 配方组合。翻译时：去掉 templ 语法（条件/循环按夹具展开）、去掉所有内联 `style`、去掉中文、去掉 `{ csrfField() }`；类名必须在 `class-registry.txt` 内，不在则删该类（记日志），不得补 CSS |
| D-C4 | 前台骨架来源 | 复制最近兄弟页（§8 表"兄弟页"列），只替换 `<main>`、`<title>`、meta description/canonical/og |
| D-C5 | CSS 预算 | 前台新页：`storefront.css` 每页 ≤ 8 条新规则（类名在卡片内列出）；后台新页：**0 条**（只消费 `admin.css` + `meridian-ui.css`，与 Locust 一致，保证可移植）；组合层 `ai/*.css` 本轮**冻结**（D-C12） |
| D-C6 | 语言 | 全部英文。Locust 后台是 zh-CN，本地化在 Locust 侧做，不在样张做 |
| D-C7 | 夹具 | 价格/商品/订单号只复用 `assets/js/site.js#CATALOG` 与既有订单 `SH-0951/0987/1042`；新夹具（客户、退换货、订阅、折扣码）由附录 F 给定，不得自造价格 |
| D-C8 | 状态表达 | 每个状态容器同时存在于 DOM，容器带 `data-state="<name>"`，非默认状态加 `hidden` 属性；行为脚本只切换 `hidden`。**不为状态新增 CSS**（卡片预算内的新类名除外，且新类名不得依赖 `[data-state]` 选择器）。默认状态必须是加载时唯一可见的那个；非默认状态容器内**不得出现 `<h1>`**（静态门 `pageHygiene` 要求每页恰一个 `<h1>`，用 `<h2>` 或 `<p class="sf-h1">`）；`design.qa.yaml` 的 `states.pages[]` 只做声明 |
| D-C9 | 视觉基线 | 新页一律只产**候选**：`showcase-visual.mjs --update --pages <route> --out reports/gate-c-<date>/candidates/<wave>/`；`design.qa.yaml` 的 `visual.routes` 在停点 F 签字前**不动**；`--check` 模式在 expected 缺失时会直接写入 expected，所以**禁止**对未签字的新路由跑 `--check` |
| D-C10 | 量化准则后台口径 | `archetype=admin` 时 Rule-1（字阶比）、Rule-3（近黑 CTA）、Rule-4（宏观留白）输出**显式 note**（`[Rule-x] n/a — admin stage, per AGENTS §2`），不得静默跳过、不得删维度（HC-13 不变） |
| D-C11 | consent 横幅 | 已存在（`.sf-cookie`，`sh.cookie.v1`）。视觉捕获时种子为已选择状态（避免横幅遮挡底部内容），横幅本身由 behavior 门禁 `consent_banner_keyboard` 覆盖 |
| D-C12 | token 与组合层 | `ai/tokens.css`、`ai/tokens.json`、`ai/tailwind-theme.css`、`ai/meridian-ui.css`、`ai/site.css`、`ai/admin.css`、`ai/brand-tokens.css` **本轮冻结**。某页必须改组合层才能成立 → L2 停止该页，标 `needs-composition-change`，继续其他页 |
| D-C13 | 版本号 | 本轮不改版本（无 token/语义变更）。若停点间用户批准任何组合层变更，另开 1.8.0，按 Gate B B4-4 七源同步流程执行 |
| D-C14 | Locust 副本落后 | Locust 的 `Meridian Design/` 副本是 1.2.0，落后源仓 5 个 minor。**不在本轮处理**；仅在报告"后续建议"中列出 |

---

## 3. 硬约束（违反任一条 = L3 立即停止并报告）

沿用 Gate B HC-01 … HC-14 全部条文，并新增：

| ID | 约束 |
|---|---|
| HC-15 | 技能命令只允许 §5.2 表内的固定命令。禁止 `--design-system`、`--persist`、`--preview`、`--tokens`、`--page`、`--force`、`--variance/--motion/--density`；禁止 `--domain style\|color\|typography\|google-fonts\|gsap\|product\|landing\|icons\|react` 与任何 `--stack`。技能输出不得改变任何 token、字体、颜色、风格 |
| HC-16 | 禁止改 `D:\AiCode\Locust` 下任何文件 |
| HC-17 | 禁止新增二进制资产（图片/字体）。新页只用 `assets/img/` 既有文件（附录 F 列出可复用清单）；需要新图 → 标 `needs-asset`，继续其他页 |
| HC-18 | 禁止新增第三方 JS/CSS/字体外链；后台页只引入 `fonts.css`、`tokens.css`、`brand-tokens.css`、`brand-still-house.css`、`meridian-ui.css`、`admin.css`、`admin.js`（T3 新建） |
| HC-19 | 禁止对 `.design-qa/expected/` 做任何写操作（含"补缺失基线"）；只在停点 F 签字后按 §11 流程写。**`showcase-visual.mjs` 的缺省模式就是写入 `.design-qa`**，因此禁止不带 `--check` 或 `--out` 运行它；且 `--check` 遇到 expected 缺失也会直接写入——所以 `--check` 只允许对 `visual.routes` 内的已签字路由运行 |
| HC-20 | 禁止修改 `design.qa.yaml` 的 `thresholds`、`visual.threshold_ratio`、`visual.tolerance_channel` |
| HC-21 | 前台页不得出现 `.stage-admin`、`ad-*`、`admin.css`；后台页不得出现 `.stage-storefront`、`sf-*`、`site.css`、`storefront.css`（T4 守卫） |
| HC-22 | 每页 `storefront.css` 新规则 ≤ 8 条、`admin` 树新 CSS = 0 条；`dead-classes-baseline.json` 不得增长 |

---

## 4. 执行信封 · 缺省 · 三级停止 · 卡住规则

### 4.1 信封

- **范围内**：§8 目录中的页面文件；`assets/css/storefront.css`（预算内新增）；`assets/js/site.js`、`assets/js/admin.js`（新）；`assets/vendor/meridian/admin.css`（T3）；`ai/selfcheck/{showcase-static.mjs, showcase-visual.mjs, showcase-behavior.mjs, runtime-a11y.mjs, showcase-vendor-sync.test.mjs, lib/quantified-aesthetic.mjs, showcase-shell.test.mjs(新)}`；`DESIGN.md`、`SCREEN_SPEC.md`、`design.qa.yaml`、`components/18-component-contracts.md`（仅 §9 T10 所列段落）；`reports/gate-c-<date>/**`。
- **范围外**：其余一切。特别是：`ai/*.css`、`ai/tokens.*`、`design-system.html`、`README.md`、`CHANGELOG.md`、`package.json`、CI 工作流、既有 10 条视觉路由的页面主体（壳层修正项 S-00 除外）、邮件模板（需单独指令）。

### 4.2 缺省

| 情况 | 缺省 |
|---|---|
| 卡片写的类名在 `class-registry.txt` 不存在 | 删掉该类，用既有类组合；若无法成立 → L2 停止该页 |
| 卡片写的数据在夹具里没有 | 用附录 F 夹具；仍无 → 该区块用 `m-empty` 空状态并记 `needs-fixture` |
| 某页在 Locust 有路由但 templ 结构与卡片不符 | **以卡片为准**（卡片 = 配方；templ 只提供骨架标记） |
| 某命令本机不存在 | 记录"未执行：<原因>"，不伪造 |
| 不确定某选择器对应什么 | 查 `class-registry.txt`；仍不确定 → `needs-design-decision`，不改 |
| 报告文件名 | `<NAME>-$(date +%F).md` |

### 4.3 三级停止

| 级别 | 触发 | 动作 |
|---|---|---|
| L1 | 命令非零退出但原因明确且属预期（如新页在候选目录外无基线） | 记录后继续 |
| L2 | old_string 不匹配；内容与卡片不符；同一页连续 3 次失败；需要视觉判断；需要新 token/组合层改动 | 停止**该页**，标 `未完成 + 原因`，继续下一页 |
| L3 | 开工时工作区脏；需要写 `.design-qa/expected/`；需要改阈值/依赖/组合层；HC 违反且无法本地修复；需要任何 destructive git 操作 | **全部停止**，输出当前报告，等待用户 |

### 4.4 卡住规则

同一页失败 3 轮 → 停止该页，在报告写明"已尝试 1/2/3"，向用户提问："这是经典问题还是有高效解法？"，然后**继续其他页**（外部阻塞 ≠ 停工）。

### 4.5 停点（每波结束必须停）

| 停点 | 位置 | 等什么 |
|---|---|---|
| A | W0 完成 | 用户审阅 harness diff（T1–T10）后回复"继续 W1" |
| B | W1 完成 | 用户看候选截图（≤14 页 × 3 视口）后回复"继续 W2" |
| C | W2 完成 | 同上，回复"继续 W3" |
| D | W3 完成 | 同上，回复"继续 W4" |
| E | W4 完成 | 同上；并裁定 W5 做哪些 P2 页（或全部跳过） |
| F | 终验 | **基线重签**：§11 逐字签字 |

---

## 5. UI/UX Pro Max 使用协议（针对本机实测；2026-11-29 验证）

### 5.1 事实（你必须知道，别去"发现"）

- 真实脚本路径：`C:/Users/HK/.agents/skills/ui-ux-pro-max/scripts/search.py`（SKILL.md 里的 `${CLAUDE_PLUGIN_ROOT}/.claude/skills/...` 在本机不存在）。
- `--design-system` 对本项目的输出是 **Glassmorphism + Fira Code/Fira Sans + 深色底 `#0F172A`**——与 Meridian（Inter + 浅灰画布白卡 + 无暗黑模式 + 不外链字体）直接冲突。所以它被禁止。
- `--domain ux`、`--domain chart` 有效；`--domain icons`、`landing`、`product`、`--stack html-tailwind` 对本项目相关词**零结果或跑题**。所以它们被禁止。
- 技能只回答两类问题：**"这个交互有没有已知的 UX 规则"** 和 **"这组数据该用什么图"**。它不回答颜色/字体/风格/间距——那些已由 Meridian 决定。

### 5.2 固定查询表（只允许这些命令；每波开头各跑一次，结果进日志）

```bash
S="C:/Users/HK/.agents/skills/ui-ux-pro-max/scripts/search.py"
```

| 编号 | 命令 | 期望首条结果（实测） | 取用什么 |
|---|---|---|---|
| Q1 | `python "$S" "form validation error inline" --domain ux -n 2` | Focusable Error Summary（High） | 所有表单页：提交失败 → 聚焦错误摘要，摘要内链接到字段，字段内联错误保留 |
| Q2 | `python "$S" "data table bulk actions saved views" --domain ux -n 2` | Bulk Actions + Table Handling | 所有列表页：多选 + 批量栏；窄屏表格横向滚动 |
| Q3 | `python "$S" "responsive table mobile" --domain ux -n 2` | Table Handling | 后台列表页 375px 用 `m-table-wrap` 横滚，不得溢出视口 |
| Q4 | `python "$S" "destructive confirm undo" --domain ux -n 2` | Confirmation Dialogs + Undo for Reversible | 删除账户/取消订阅/退款/抹除数据：具名确认对话框；可逆动作用 Undo toast |
| Q5 | `python "$S" "skeleton loading perceived" --domain ux -n 2` | Loading Indicators + Content Jumping | 列表首屏骨架占位，高度与真实行一致 |
| Q6 | `python "$S" "modal focus trap" --domain ux -n 2` | Modal Dialog Focus（High） | 所有浮层：焦点进入、Tab 困住、Esc 关、焦点归还 |
| Q7 | `python "$S" "password authentication login" --domain ux -n 2` | Password Visibility + Accessible Authentication | 密码可见切换；允许粘贴；验证码输入不得强制手输 |
| Q8 | `python "$S" "empty state error loading skeleton" --domain ux -n 2` | Premature Validation + Empty States | 失焦后校验；空状态 = 标题 + 一个主操作 |
| Q9 | `python "$S" "tabs navigation hierarchy" --domain ux -n 2` | Breadcrumbs + Heading Hierarchy | 3 层以上用面包屑；标题层级不跳级 |
| Q10 | `python "$S" "revenue conversion trend dashboard" --domain chart -n 3` | Funnel / Line / Bullet | 后台分析页：转化漏斗=Funnel；销售趋势=Line；KPI 对标=Bullet；全部需 `aria-label` 摘要 + 可见数据表 |

### 5.3 结果处理规则

1. 把每条命令的 `Issue` 行 + `Do` 行原样贴进 `log.md` 的 `## skill` 段（这是"用过技能"的唯一证据）。
2. 结果**只能**用于：(a) 证实附录 E 里已列出的规则；(b) 在 Q10 的三种图里选一种。不得据此新增类名、token、颜色、字体、动效。
3. 某条查询返回 0 结果或首条明显跑题（例如出现 VisionOS / spa / ticketing）：记录"查询跑题，采用附录 E 预置规则"，**不换词重试**。
4. 允许 Read `C:/Users/HK/.agents/skills/ui-ux-pro-max/references/quick-reference.md` 的 `### 8.`、`### 9.`、`### 10.` 三段（162–275 行）作为规则 id 来源；**不读** §4 Style Selection、§6 Typography & Color、§7 Animation（会诱导"创作"）。
5. 每波开始时先用 Skill 工具加载 `ui-ux-pro-max`（让 SKILL.md 进上下文），然后只执行 §5.2 的命令。

---

## 6. Qoder 协作协议

| 工具 | 用法 |
|---|---|
| Skill | 每波开头：`Skill("ui-ux-pro-max")`；不传 args |
| TaskCreate / TaskUpdate | 开工先按 §8 建本波任务列表（一页一任务，ID 用 S-xx / A-xx）；每页闭环后立即 `completed`；L2 停止的页保持 `in_progress` 并在 subject 前加 `[L2]` |
| Read | 读文件、读候选 PNG（若模型支持读图；不支持则按附录 G 写"未执行"） |
| Grep / Glob | 定位锚点、核对类名（`class-registry.txt`） |
| Edit / Write | 只用这两种写文件；不用 Bash 重定向写源码（除本文件明确给出的 `cp` 与日志追加） |
| Bash | Git Bash 语法、正斜杠、路径加引号；退出码看 `${PIPESTATUS[0]}` 或脚本 summary 行 |
| Agent | **禁止**用子代理建页、改文件；允许 `Explore` 只读查询（可选） |
| 禁用工具 | `ImageGen`、`VideoGen`、`WebFetch`、`WebSearch`、in-app-browser、`mcp__office*`：本门不需要，使用即违规 |
| 回复格式 | 进度更新一句话；每波结束给报告的绝对路径 Markdown 链接；不贴长代码 |
| 记忆文件 | 不写 `memory/` 下任何文件 |

---

## 7. 工作方法（每页固定十二步；一步不漏）

1. **取卡**：从 §10 读该页卡片。
2. **复制骨架**：`cp "<兄弟页>" "<新路由>"`（目录不存在先 `mkdir -p`）。后台页兄弟页 = 同配方已完成页；无则复制 `admin/index.html`（W2 首页用 T2 生成的 `shell-canonical/admin-shell.html`）。
3. **核对壳层**：前台页 header/footer/drawer 三段必须与兄弟页字节一致（只允许 `../` 前缀差异）；后台页 aside/顶栏与 shell-canonical 一致。用 `diff <(awk '/<header/,/<\/header>/' a) <(... b)` 自证，输出贴日志。
4. **替换 `<main>`**：按卡片区块顺序写；`<title>` 规则 `<Page> — Still House`（后台 `Still House Admin — <Page>`）；description/canonical/og 同步。静态门 `pageHygiene` 的四个不变量在每页都成立：恰一个 `<h1>`、`<html lang="en">`、viewport meta、skip link（`href="#main"`）。
5. **类名白名单**：`grep -oE "class=\"[^\"]+\"" <新页> | tr ' ' '\n' | grep -E "^(sf|ad|m)-" | sort -u`，逐个 `grep -q "^<类名>$" reports/gate-c-<date>/class-registry.txt`；不在白名单的新类名只允许卡片预算内列出的。
6. **新 CSS（仅前台）**：只在 `storefront.css` 末尾的 `/* Gate C · <ID> */` 分段内追加（这是唯一允许的注释），≤ 8 条；用语义 token；无 `!important`。
7. **静态门**：`node ai/selfcheck/showcase-static.mjs --json | node -e "const r=JSON.parse(require('fs').readFileSync(0));const K=['missingAlt','missingDimensions','brokenRefs','duplicateIds','rawColors','inlineViolations','undefinedTokens','undefinedClasses','important','outlineNone','pageHygiene','newDeadClasses','stageMismatch'];console.log('hard',K.reduce((n,k)=>n+(r.counts[k]||0),0),'newDead',r.counts.newDeadClasses,'stageMismatch',r.counts.stageMismatch||0)"` → `hard 0`（`stageMismatch` 键在 T4 之后才存在；T4 之前该命令照常可用，按 0 计）。
8. **lint**：`npm run showcase:lint` → 0。
9. **a11y**：`node ai/selfcheck/runtime-a11y.mjs --profile showcase --pages showcase/dtc-storefront/still-house/<route>` → 末行 `a11y: PASS`。
10. **候选截图 + 量化**：`node ai/selfcheck/showcase-visual.mjs --update --pages <route> --out reports/gate-c-<date>/candidates/<wave>`（**必须带 `--out`**；`--pages` 的值相对 still-house 根，如 `account/forgot/index.html`）→ `quant-fail` 0 行；候选文件 = `<out>/expected/win32/<slug>--{375,768,1440}.png`（slug 规则：`account/forgot/index.html` → `account-forgot`）。
11. **读图自检**（附录 G）：能读图则逐张回答 6 问；任一"否" → 记 `needs-design-review`（不改）；不能读图 → 记"未执行"。
12. **记录**：命令 + 原始输出追加 `log.md`；`progress.md` 该行改 `done`；TaskUpdate `completed`。

每页预计 ≤ 25 分钟。超时 → 当前步记 `in_progress`，停在该步，继续下一页。

开工第一件事（创建工作目录）：

```bash
cd "D:/AiCode/Meridian Design/showcase/dtc-storefront/still-house/reports" && D="gate-c-$(date +%F)" && mkdir -p "$D/candidates" "$D/shell-canonical" && printf '# Gate C log %s\n' "$(date +%F)" > "$D/log.md" && printf '# Gate C progress\n| ID | route | status | note |\n|---|---|---|---|\n' > "$D/progress.md" && echo "$D"
```

然后把 §8 全部 ID 追加进 `progress.md`（status=pending）。

---

## 8. 页面目录（权威；"Locust"列 = Locust 现状，`—` = Locust 无此路由）

优先级：P0 = 生产上线必需；P1 = 真实运营必需；P2 = 完整度加分（W5 由用户裁定做不做）。

### 8.1 前台（storefront，`showcase/dtc-storefront/still-house/`）

| ID | 路由 | 优先级/波 | 原型 | 兄弟页 | Locust |
|---|---|---|---|---|---|
| S-00 | 壳层占位链接修复（47 页） | P0 / W0 | — | — | — |
| S-01 | `account/forgot/index.html` | P0 / W1 | auth | `account/login/index.html` | `GET /account/forgot` |
| S-02 | `account/reset/index.html` | P0 / W1 | auth | `account/login/index.html` | `GET /account/reset` |
| S-03 | `account/verify/index.html` | P0 / W1 | auth | `account/login/index.html` | `POST /account/verify` |
| S-04 | `account/profile/index.html` | P0 / W1 | account | `account/addresses/index.html` | `GET /account/profile` |
| S-05 | `account/notifications/index.html` | P0 / W1 | account | `account/addresses/index.html` | `GET /account/notifications` |
| S-06 | `account/privacy/index.html` | P0 / W1 | account | `account/addresses/index.html` | `GET /account/privacy` |
| S-07 | `account/credit/index.html` | P0 / W1 | account | `account/orders/index.html` | `GET /account/credit` |
| S-08 | `gift-cards/index.html` | P0 / W1 | form | `contact/index.html` | `GET /gift_cards` |
| S-10 | `account/returns/index.html` | P0 / W1 | account-form | `account/addresses/index.html` | `POST /account/returns`（无 GET 页） |
| S-11 | `account/returns/rma-0987/index.html` | P0 / W1 | account | `account/orders/sh-0987/index.html` | `orders/aftersales.go` |
| S-15 | `unsubscribe/index.html` | P0 / W1 | auth | `account/login/index.html` | `GET /unsubscribe` |
| S-16 | `legal/ccpa-privacy/index.html` | P0 / W1 | legal | `legal/privacy/index.html` | — |
| S-17 | `legal/privacy-request/index.html` | P0 / W1 | legal-form | `legal/terms/index.html` | — |
| S-18 | `legal/withdrawal/index.html` | P0 / W1 | legal-form | `legal/terms/index.html` | — |
| S-09 | `gift-cards/balance/index.html` | P1 / W3 | auth | `account/login/index.html` | `GET /gift_cards/{code}` |
| S-12 | `returns/start/index.html` | P1 / W3 | auth | `account/login/index.html` | — |
| S-13 | `account/subscriptions/index.html` | P1 / W3 | account | `account/orders/index.html` | `orders/subscriptions.go`（无页） |
| S-14 | `account/subscriptions/sub-2210/index.html` | P1 / W3 | account | `account/orders/sh-1042/index.html` | 同上 |
| S-19 | `legal/product-safety/index.html` | P1 / W3 | legal | `legal/accessibility/index.html` | — |
| S-22 | `checkout/error/index.html` | P1 / W3 | auth | `account/login/index.html` | `GET /checkout/cancel`（近似） |
| S-23 | `help/index.html` | P1 / W3 | hub | `faq/index.html` | — |
| S-24 | `sale/index.html` | P1 / W3 | plp | `shop/index.html` | — |
| S-26 | `maintenance/index.html` | P1 / W3 | system | `404.html` | `GET /password` |
| S-27 | `500/index.html` | P1 / W3 | system | `404.html` | — |
| S-20 | `legal/prop-65/index.html` | P2 / W5 | legal | `legal/accessibility/index.html` | — |
| S-21 | `legal/promo-terms/index.html` | P2 / W5 | legal | `legal/terms/index.html` | — |
| S-25 | `gift-guide/index.html` | P2 / W5 | editorial | `collections/index.html` | — |
| S-28 | `reviews/index.html` | P2 / W5 | hub | `faq/index.html` | — |
| S-29 | `trade/index.html` | P2 / W5 | form | `contact/index.html` | `plugins/wholesale`（仅定价插件） |

### 8.2 后台（admin，`showcase/dtc-storefront/still-house/admin/`；`<html class="stage-admin">`）

"骨架来源" = Locust templ 文件（位于 `D:/AiCode/Locust/platform/internal/admin/`）；`配方` = 附录 C。

| ID | 路由（`admin/` 下） | 优先级/波 | 骨架来源 / 配方 |
|---|---|---|---|
| A-01 | `index.html`（Today） | P0 / W2 | `pages_today.templ` / R-A4 |
| A-02 | `login/index.html` | P0 / W2 | `login.templ` / R-A5 |
| A-09 | `403/index.html` | P0 / W2 | `rbac.templ` / R-A1（空态） |
| A-10 | `404/index.html` | P0 / W2 | `rbac.templ` / R-A1（空态） |
| A-11 | `orders/index.html` | P0 / W2 | `pages_orders.templ` / R-A1 |
| A-12 | `orders/sh-1042/index.html` | P0 / W2 | `pages_orders.templ` OrderDetailPage / R-A2 |
| A-21 | `products/index.html` | P0 / W2 | `pages_sell.templ` / R-A1 |
| A-22 | `products/arden-carafe/index.html` | P0 / W2 | `pages_product.templ` / R-A3 |
| A-24 | `inventory/index.html` | P0 / W2 | `pages_inventory.templ` / R-A1 |
| A-29 | `customers/index.html` | P0 / W2 | — / R-A1 |
| A-03 | `login/mfa/index.html` | P1 / W4a | `login.templ` MFAEnrollPage / R-A5 |
| A-04 | `login/recovery/index.html` | P1 / W4a | `login.templ` RecoveryCodesPage / R-A5 |
| A-05 | `login/forgot/index.html` | P1 / W4a | `login.templ` ForgotPage / R-A5 |
| A-06 | `login/reset/index.html` | P1 / W4a | `login.templ` ResetPage / R-A5 |
| A-07 | `invite/index.html` | P1 / W4a | `login.templ` AcceptInvitePage / R-A5 |
| A-08 | `staff/index.html` | P1 / W4a | `login.templ` StaffPage / R-A1 |
| A-14 | `orders/sh-1042/refund/index.html` | P1 / W4a | R-A3（表单 + 摘要） |
| A-15 | `orders/sh-1042/ship/index.html` | P1 / W4a | R-A3 |
| A-16 | `returns/rma-0987/index.html` | P1 / W4a | `pages_orders.templ`（return/receive 片段）/ R-A2 |
| A-19 | `orders/abandoned/index.html` | P1 / W4a | `pages_abandoned.templ` / R-A1 |
| A-20 | `payments/index.html` | P1 / W4a | `pages_payments.templ` / R-A1 |
| A-23 | `products/new/index.html` | P1 / W4a | `pages_product_new.templ` / R-A3 |
| A-25 | `inventory/arden-carafe-clear/index.html` | P1 / W4a | `pages_inventory.templ` InventoryVariantPage / R-A3 |
| A-26 | `collections/index.html` | P1 / W4a | `pages_collections.templ` / R-A1 |
| A-27 | `discounts/index.html` | P1 / W4a | `pages_discounts.templ` / R-A3 |
| A-28 | `gifts/index.html` | P1 / W4a | `pages_gifts.templ` / R-A1 |
| A-30 | `customers/cl-8801/index.html` | P1 / W4b | — / R-A2 |
| A-31 | `compliance/index.html` | P1 / W4b | `compliance.templ` / R-A1 |
| A-33 | `content/pages/index.html` | P1 / W4b | `builder.templ` BuilderHome / R-A1 |
| A-38 | `files/index.html` | P1 / W4b | `pages_files.templ` / R-A1 |
| A-41 | `reports/index.html` | P1 / W4b | `pages_reports.templ` / R-A4 |
| A-42 | `analytics/index.html` | P1 / W4b | R-A4（Q10 三图） |
| A-46 | `settings/index.html`（API keys / OAuth） | P1 / W4b | `pages_settings.templ` / R-A3 |
| A-47 | `settings/shop/index.html` | P1 / W4b | `pages_settings_shop.templ` / R-A3 |
| A-48 | `settings/shipping/index.html` | P1 / W4b | `pages_settings_shipping.templ` / R-A3 |
| A-49 | `settings/tax/index.html` | P1 / W4b | `pages_settings_tax.templ` / R-A3 |
| A-50 | `settings/payments/index.html` | P1 / W4b | `pages_settings_payments.templ` / R-A3 |
| A-52 | `settings/privacy/index.html` | P1 / W4b | — / R-A3 |
| A-53 | `settings/notifications/index.html` | P1 / W4b | `pages_settings_notifications.templ` / R-A3 |
| A-54 | `settings/policies/index.html` | P1 / W4b | `pages_settings_policies.templ` / R-A3 |
| A-57 | `markets/index.html`（channels） | P1 / W4b | — / R-A1 |
| A-58 | `audit/index.html` | P1 / W4b | `pages_audit.templ` / R-A1 |
| A-13 | `orders/sh-1042/edit/index.html` | P2 / W5 | `pages_order_edit.templ` / R-A3 |
| A-17 | `orders/sh-1042/print/index.html` | P2 / W5 | `pages_order_print.templ` |
| A-18 | `orders/drafts/index.html` | P2 / W5 | — / R-A1 |
| A-32 | `compliance/dr-0031/index.html` | P2 / W5 | `compliance.templ` / R-A2 |
| A-34 | `content/blogs/index.html` | P2 / W5 | `pages_content_blogs.templ` |
| A-35 | `content/articles/a-118/index.html` | P2 / W5 | 同上 ArticleEditorPage / R-A3 |
| A-36 | `content/menus/index.html` | P2 / W5 | `pages_content_menus.templ` / R-A3 |
| A-37 | `content/redirects/index.html` | P2 / W5 | `pages_content_redirects.templ` / R-A1 |
| A-39 | `builder/page-12/index.html` | P2 / W5 | `builder.templ` BuilderPage |
| A-40 | `builder/theme/index.html` | P2 / W5 | `theme_editor.templ` |
| A-43 | `attract/index.html` | P2 / W5 | `pages_attract.templ` / R-A1 |
| A-44 | `automation/index.html` | P2 / W5 | `automation.templ` / R-A3 |
| A-45 | `i18n/index.html` | P2 / W5 | `translation.templ` / R-A1 |
| A-51 | `settings/checkout/index.html` | P2 / W5 | — / R-A3 |
| A-55 | `settings/access/index.html` | P2 / W5 | `pages_settings_access.templ` / R-A3 |
| A-56 | `settings/import-export/index.html` | P2 / W5 | `pages_settings_import_export.templ` |
| A-59 | `jobs/index.html` | P2 / W5 | — / R-A1 |
| A-60 | `onboarding/index.html` | P2 / W5 | `onboarding.templ` |
| A-61 | `commands/index.html` | P2 / W5 | `pages_commands.templ` / R-A1 |

**明确不做**（需要单独指令）：交易邮件模板、POS/Booking/Wholesale 插件页（Locust 三个插件只是定价参考实现，没有页面）、评价系统后台（Locust 无 reviews 模块，仅 S-28 前台样张列入 W5）、纠纷/拒付（Locust 无）、多仓 location（Locust 无）。

---

## 9. W0 · 准备（harness 与契约；完成后 = 停点 A）

每条任务格式：**操作 → 完成判据**。输出贴 `log.md`。

**T1 类名注册表**
- 操作：`cd "D:/AiCode/Meridian Design" && { grep -oE "\.m-[a-z0-9_-]+" ai/meridian-ui.css; grep -oE "\.sf-[a-z0-9_-]+" ai/site.css; grep -oE "\.sf-[a-z0-9_-]+" showcase/dtc-storefront/still-house/assets/css/storefront.css; grep -oE "\.ad-[a-z0-9_-]+" ai/admin.css; } | sed 's/^\.//' | sort -u > showcase/dtc-storefront/still-house/reports/gate-c-<date>/class-registry.txt && wc -l < 同一文件`
- 判据：行数 > 400；`grep -c "^sf-account$" …` = 1；`grep -c "^ad-tablecard$" …` = 1。

**T2 壳层范本**
- 操作：从 `account/orders/index.html` 抽出 `<header class="sf-header" …>`…`</header>`、`<footer …>`…`</footer>`、`<div class="sf-searchpanel" …>`…`</div>`、`<aside class="m-drawer sf-drawer2" id="cart-drawer" …>`…`</aside>` 四段，分别存为 `shell-canonical/storefront-{header,footer,searchpanel,cartdrawer}.html`（保持 `../../` 前缀原样）。后台壳层 = 附录 C-2 的 HTML 原样存为 `shell-canonical/admin-shell.html`（`<main>` 内只留 `<!-- 页面内容 -->` 占位；`{p}` 处按 `../` 填写；导航 13 项全部写出）。
- 判据：四个前台片段首尾标签配对（`head -1`/`tail -1` 检查）；`admin-shell.html` 含 `class="m-shell"`、`ad-sidenav m-shell__sidenav`、`m-topbar ad-topbar`、`m-shell__main`、`class="m-skip"`、`data-modal-open="palette"` 各 1 次，`stage-admin` 出现在 `<html` 行；`grep -c "style=" shell-canonical/admin-shell.html` = 0；`grep -c 'class="ad-navlink' shell-canonical/admin-shell.html` = 16（13 导航 + 3 面板项）。

**T3 vendored `admin.css` + `admin.js`**
- 操作：`cp ai/admin.css showcase/dtc-storefront/still-house/assets/vendor/meridian/admin.css`；在 `assets/vendor/meridian/assets_md5.txt` 末尾追加一行（现有行格式为 `<md5>␠␠<文件名>`，即 `md5sum` 输出格式）：`printf '%s  admin.css\n' "$(md5sum showcase/dtc-storefront/still-house/assets/vendor/meridian/admin.css | cut -d' ' -f1)" >> showcase/dtc-storefront/still-house/assets/vendor/meridian/assets_md5.txt`；`ai/selfcheck/showcase-vendor-sync.test.mjs:10` 的 `SOURCES` 数组追加 `"admin.css"`；新建 `assets/js/admin.js`（内容 = 附录 C-3 的四个行为函数，逐字实现，不夹带其他内容）。
- 判据：`npm run showcase:data` 退出 0（贴 summary 行）；`grep -c admin.css assets/vendor/meridian/assets_md5.txt` = 1。

**T4 `showcase-static.mjs`**
- 操作（四处，均为追加，不改既有逻辑）：(a) `:27-32` 的 CSS 源列表追加 `"assets/vendor/meridian/admin.css"`；(b) `:260` 与 `:263` 的 `/^sf-/` 改为 `/^(sf|ad)-/`；(c) 在 `report.issues` 对象（`:70-87`，`pageHygiene: []` 之后）追加 `stageMismatch: []`；在 `:260` 所在的逐页循环里追加规则：路由（相对 still-house 根）以 `admin/` 开头 ⇒ `<html` 标签必须含 `stage-admin`，且整页不得匹配 `/class="[^"]*\bsf-/`、不得 `href` 到 `site.css`/`storefront.css`；其余路由 ⇒ `<html` 不得含 `stage-admin`，整页不得匹配 `/class="[^"]*\bad-/`、不得 `href` 到 `admin.css`；每条违例 `push({ page, detail })` 到 `report.issues.stageMismatch`；(d) `report.counts` 字面量（`:297-316`）追加 `stageMismatch: report.issues.stageMismatch.length,`，`hardKeys`（`:320-324`）追加 `"stageMismatch"`；(e) `design.qa.yaml` 的 `static.thresholds` 追加 `stage_mismatch: 0`。
- 判据：`node ai/selfcheck/showcase-static.mjs` 退出 0（此时无 admin 页，规则处于"未触发"态）；临时建探针 `showcase/dtc-storefront/still-house/admin/_probe.html`（含 `stage-admin` 但含 `sf-h1`）跑一次确认 `stageMismatch` = 1，然后 `rm` 该探针文件（仅限该文件），再跑一次确认退出 0；两次输出贴日志。

**T5 `runtime-a11y.mjs`**
- 操作：`:71` 的 `/搜索/.test(name)` 改为 `/搜索|Search/i.test(name)`（后台样张为英文）。
- 判据：`node ai/selfcheck/runtime-a11y.mjs --profile showcase --pages showcase/dtc-storefront/still-house/index.html` 末行 `a11y: PASS`。

**T6 `lib/quantified-aesthetic.mjs` + `showcase-visual.mjs`**
- 操作：(a) `showcase-visual.mjs` 的 `archetypeOf`（`:59`）：函数首行插入 `if (page.startsWith("admin/")) return "admin";`；(b) `lib/quantified-aesthetic.mjs` 的 `pageRules` 中 Rule-1、Rule-3、Rule-4 三段各包一层：`if (route.archetype === "admin") { notes.push("[Rule-N <名>] n/a — admin stage, per AGENTS §2"); } else { …原代码一字不改… }`；(c) `displayRules` 的 `allow` 追加 `|| el.matches(".ad-storebtn__mark, .ad-login__brand")`；(d) `showcase-visual.mjs:212-215` 的 `source:` 值改为 `` `try{localStorage.setItem('sh.cookie.v1','all')}catch(e){}` + (seed ? …原三元… : …) ``（即把原三元表达式用括号包住并在前面拼接该字符串；两条分支都要覆盖）。
- 判据：`grep -c "n/a — admin stage" ai/selfcheck/lib/quantified-aesthetic.mjs` = 3；`node ai/selfcheck/showcase-visual.mjs --check` 对既有 10 路由结果与 Gate B 停点 3 签字状态一致（签字已落盘则应 0 失败；若 Gate B 基线尚未签字落盘，按 L1 记录失败数，**不写 expected**）；候选跑一页验证 seed：`--update --pages account/login/index.html --out reports/gate-c-<date>/candidates/probe` 后读图确认底部无 consent 横幅（附录 G 第 7 问）。

**T7 `showcase-behavior.mjs` 新增流（骨架先行，断言随页补）**
- 操作：现有结构为 `results.push({ flow, label, ok })`、`failed = results.filter(r => !r.ok)`、末行 `behavior: PASS|FAIL (N checks, F failing)`。改为：(1) 新增第三种结果 `results.push({ flow, label, skipped: "page-missing" })`；(2) `failed` 过滤改为 `!r.ok && !r.skipped`；(3) 末行追加 skipped 计数：`behavior: PASS (N checks, F failing, S skipped)`，并把 skipped 的 flow 名逐行打印。然后在 flows 清单追加并实现：W1 用 `consent_banner_keyboard`、`returns_wizard_keyboard`、`auth_otp_keyboard`、`privacy_delete_type_confirm`；W2 用 `admin_palette_open_escape_return`、`admin_table_sort_keyboard`、`admin_bulk_select_bar`、`admin_modal_focus_return`；W3 用 `subscription_cancel_confirm`、`guest_return_flow`；W4 用 `settings_unsaved_guard`、`refund_form_validation_focus`。每条流写法仿现有 `checkout_errors_and_focus`（CDP 真实按键；复用 `ai/selfcheck/lib/cdp.mjs`）。页面未建成的流 `skipped: "page-missing"`；页面建成后必须把 skip 换成真实断言。
- 判据：`npm run showcase:behavior` 退出 0（既有检查不退化，以开工时末行 `checks` 数为基线，改前后 pass 数相同）；报告里 skipped 与 pass 分开列；每波结束该波相关流的 skipped 数必须为 0。

**T8 `design.qa.yaml` / `SCREEN_SPEC.md` / `DESIGN.md` / `components/18`**
- 操作：`design.qa.yaml`：`runtime.routes` **暂不加**（停点 F 签字前一律以 `--pages` 逐页跑；§11 终验时一次性追加全部新路由）；`states` 段按 §10 各页卡片"状态"行追加条目（格式仿现有）；`visual.routes` 不动。`SCREEN_SPEC.md` 追加 `## 12. 账户口径页`、`## 13. 法务与合规页`、`## 14. 后台壳层与五种配方`（内容 = 附录 C-1/C-2 的要点，≤ 40 行）。`DESIGN.md` 追加 `## 12. 后台树（Gate C）`（导航顺序 + 加载顺序）与 `## 13. 壳层一致性`（三段范本路径 + parity 守卫）。`components/18` 在 `## HC-06 状态矩阵` 之前插入 `## Gate C 页面层类名` 表（列：类名 / 页面 / 用途），**只登记 §10 卡片预算内实际新增的类**。
- 判据：`npm run lint` 0；`node ai/selfcheck/showcase-static.mjs` 0；`grep -c "Gate C" SCREEN_SPEC.md DESIGN.md components/18-component-contracts.md` 各 ≥1。

**T9 `showcase-shell.test.mjs`（新）**
- 操作：新建测试（`node --test` 自动拾取）：第一组：遍历前台树 `**/*.html`（排除 `reports/`、`.design-qa/`、`admin/`），对每页抽取 header/footer/searchpanel/cartdrawer 四段，归一化（`../` 前缀替换为 `/`、删除 ` aria-current="page"`）后必须与 `shell-canonical` 对应片段逐字相等；第二组：凡含 `sf-sidenav` 的页，侧栏链接文本与顺序必须等于附录 C-1 的 11 项，且恰有一个 `aria-current="page"`（W1 的 S-00b 之前该组允许失败，之后必须通过）；第三组：两棵树里**不带** `aria-disabled="true"` 的 `href="#"` 计数 = 0（S-00 完成后）；第四组：`admin/` 树每页的 `<aside class="ad-sidenav"…>` 到 `</aside>`、`<header class="m-topbar"…>` 到 `</header>`、`<dialog id="palette"…>` 到 `</dialog>` 三段归一化后（`../` 前缀、`is-active`/`aria-current` 剥离）必须与 `admin-shell.html` 对应段相等。
- 判据：`node --test ai/selfcheck/showcase-shell.test.mjs` 0（各组按上述放行时点；W2 起第四组必须通过）。

**S-00 壳层占位链接修复（47 页，脚本化）**
- 操作：写一次性脚本 `reports/gate-c-<date>/fix-shell-links.mjs`：把壳层（header/footer/drawer/searchpanel 段）内 `href="#"` 按下表替换，页面主体内的 `href="#"` 不动（在报告列出其位置即可）：`Forgot password?` → `account/forgot/index.html`（相对前缀按深度）；`data-cookie-policy` 的 `Cookie policy` → `legal/cookies/index.html`；其余壳层 `#` 链接 → 记录并跳过。脚本先 `--dry-run` 打印计数，再执行。
- 判据：`grep -c 'href="#"' shell 段` 合计 0；T9 三组全绿；`node ai/selfcheck/showcase-static.mjs` 0；`npm run showcase:a11y:all` 0。

**T10 技能检索记录**
- 操作：跑 §5.2 Q1–Q10，结果追加 `log.md` 的 `## skill` 段。
- 判据：`grep -c "Issue:" log.md` ≥ 20。

停点 A：输出 `GATE-C-W0-REPORT-<date>.md`（§12 格式），**停止**。

---

## 10. 分波任务卡（每页：兄弟页 → 区块顺序 → 状态 → 新类名预算 → 判据）

通用判据（每页都一样，卡片内不再重复）：lint 0 · static hard 0 · a11y PASS · 候选截图 3 张 + quant-fail 0 · T9 绿 · 日志已记。

### W1 · 前台 P0（14 页；完成后 = 停点 B）

**链接规则（前后台通用）**：页内链接一律相对路径；目标页本波尚未建成的，写 `<a href="#" aria-disabled="true">文字</a>`（T9 第三组只放行带 `aria-disabled="true"` 的 `#`），目标页建成后立即改为真实路径。W1 **按此顺序建**（被链接的页先建）：S-18 → S-17 → S-16 → S-01 → S-02 → S-03 → S-04 → S-05 → S-06 → S-07 → S-08 → S-10 → S-11 → S-15 → S-00b（脚本）。

**S-01 `account/forgot/index.html`**
- 兄弟：`account/login/index.html`，替换 `<main>`。
- 区块：`.sf-auth`（保留 aside 图）→ `.sf-auth__panel` → eyebrow "Account" → H1 "Reset your password" → 说明句 "Enter the email you used at checkout. We'll send a link that works for 30 minutes." → email 字段（`m-field`/`m-input`，`autocomplete="email"`）→ 主 CTA "Send reset link"（`m-btn--primary m-btn--cta sf-w-full`）→ 次链接 "Back to sign in"。
- 状态：`default` · `sent`（整块替换为 `.sf-confirm` 面板："If an account exists for {email}, a reset link is on its way."）· `error`（inline，说怎么修）。
- 新类名：0。

**S-02 `account/reset/index.html`**
- 兄弟：`account/login/index.html`。
- 区块：eyebrow "Account" → H1 "Choose a new password" → 新密码 + 确认密码（`type="password"` + 可见切换 `m-tool m-tool--square` 图标按钮 `aria-label="Show password"`）→ 要求清单（`m-list-check`：≥ 12 characters / one number / not used before）→ CTA "Update password"。
- 状态：`default` · `mismatch` · `weak` · `success`（`.sf-confirm`："Password updated" + "Sign in" 按钮）。
- 新类名：0。

**S-03 `account/verify/index.html`**
- 兄弟：`account/login/index.html`。
- 区块：H1 "Check your inbox" → 说明 "We sent a 6-digit code to {email}." → `.m-otp`（6 个单字符输入，`autocomplete="one-time-code"`，`inputmode="numeric"`）→ CTA "Verify" → 次操作 "Resend code"（60 秒倒数，`aria-live="polite"`）· "Use a different email"。
- 状态：`default` · `wrong`（role=alert "That code doesn't match. Check the latest email and try again."）· `expired`。
- 新类名：0。

**S-04 `account/profile/index.html`**（配方 R-S1）
- 兄弟：`account/addresses/index.html`。
- 区块：`.sf-account` > `.sf-sidenav` + 内容：eyebrow "Account" → H1 "Your details" → 卡片 1 "Contact"（first/last/email/phone；email 只读，helper "To change your email, contact the studio." 链接到 `../../contact/index.html`）→ 卡片 2 "Password"（current/new/confirm，可折叠 `m-accordion`）→ 底部 "Save changes" + "Discard"。
- 状态：`default` · `error` · `saved`（toast "Details updated"）· `dirty`（离开提示）。
- 新类名：`sf-profile`（1 条：卡片间距）。

**S-05 `account/notifications/index.html`**（R-S1）
- 兄弟：`account/addresses/index.html`。
- 区块：H1 "Email and messages" → 分组 1 "Order updates"（`.m-switch` disabled+checked，helper "Needed to run your orders"）→ 分组 2 "From Still House"（newsletter / back-in-stock / workshop notes，默认全关）→ 分组 3 "Text messages"（off；helper 说明频率与退订方式）→ 保存 + "Unsubscribe from all"（同等显著，均 `m-btn--secondary`）。
- 状态：`default` · `saved`。
- 新类名：`sf-prefgroup`（1 条）。

**S-06 `account/privacy/index.html`**（R-S1）
- 兄弟：`account/addresses/index.html`。
- 区块：H1 "Your data" → 卡片 "Download a copy"（说明含内容范围、格式 JSON、30 天内、链接到 privacy policy）+ 按钮 "Request export" → 卡片 "Delete account"（`m-banner--warning` 列后果：订单历史/积分/愿望单不可恢复；未完成订单不受影响）+ 危险区：输入邮箱以确认（type-to-confirm）+ "Delete my account"（`m-btn--destructive`）→ 二次确认 `m-modal`（具名："Delete the account for {email}？" 按钮 "Delete account"/"Keep account"）。
- 状态：`default` · `export-pending`（"Request received. We'll email you by {date}"）· `confirm-open`。
- 新类名：`sf-dangerzone`（1 条）。

**S-07 `account/credit/index.html`**（R-S1）
- 兄弟：`account/orders/index.html`。
- 区块：H1 "Credit and gift cards" → 余额卡（`sf-price` 大号 tabular："$64.00 store credit"，副文 "Applied automatically at checkout"）→ 礼品卡列表（卡片号掩码 `•••• 4821`、余额、过期）→ 流水表（`sf-orders-table`：date / order / change / balance，3 行）→ 链接 "Buy a gift card" → `../../gift-cards/index.html`（W3 建成 S-09 后可再加 "Check a balance" 链接）。
- 状态：`default` · `empty`（无余额：`m-empty` "No credit yet" + "Shop gift cards"）。
- 新类名：`sf-balance`（1 条）。

**S-08 `gift-cards/index.html`**
- 兄弟：`contact/index.html`（表单 + 旁栏布局）。
- 区块：eyebrow "Gift cards" → H1 "Give the quiet hours" → 说明 → 金额选择（`sf-payopt` 单选卡：$50 / $100 / $150 / $250，默认 $100）→ "Send by email" 表单（recipient email / your name / message 200 字 / delivery date）→ 摘要（`sf-summary__row`：Gift card $100.00 / Total $100.00）→ CTA "Add to cart"（近黑）→ 旁栏：条款（不记名、不过期、可用于运费、不可兑换现金）+ 链接 `legal/terms`。
- 状态：`default` · `invalid-email` · `added`（toast "Gift card added"）。
- 新类名：`sf-giftform`（1 条）。

**S-10 `account/returns/index.html`**（R-S1 + 表单）
- 兄弟：`account/addresses/index.html`。
- 区块：eyebrow "Returns" → H1 "Start a return" → 规则说明（"30 days from delivery. EU and UK: 14-day withdrawal right. Refunds go back to the original payment method within 14 days of receipt."，其中 "14-day withdrawal right" 链接到 `../../legal/withdrawal/index.html`）→ 步骤 1 选订单（卡片单选：#SH-0987 Delivered 可退 / #SH-1042 Packed 不可退，disabled）→ 步骤 2 选商品（checkbox + `m-stepper`，最大数量 = 已购数量）→ 步骤 3 原因（`m-select-wrap select`：Damaged / Not as described / Changed my mind / Wrong size）→ 步骤 4 解决方式（radio：Refund / Exchange / Store credit）→ 退回方式（"We email a prepaid label"）→ CTA "Request return"。
- 状态：`default` · `no-items`（未选商品时不禁用 CTA；提交时错误摘要聚焦）· `submitted`（`.sf-confirm`："Return requested — RMA #RMA-0987" + 链接到 S-11）。
- 新类名：`sf-return*` ≤ 8（`sf-return`, `sf-return__steps`, `sf-return__items`, `sf-return__item`, `sf-return__reason`, `sf-return__summary`）。

**S-11 `account/returns/rma-0987/index.html`**（R-S1）
- 兄弟：`account/orders/sh-0987/index.html`。
- 区块：eyebrow "Return #RMA-0987" → H1 "Ridge Dinner Plates, Set of 4" → 状态条（`m-steps`：Requested ✓ · Approved ✓ · In transit ● · Received · Refunded）→ 商品行（`sf-rule-top` > `sf-line`，与订单详情同款：图 `sh-prod-plate-02-400.jpg` + `sf-line__title` + `sf-line__variant` "Oat · Qty 1 · Damaged" + `sf-line__price sf-price` $120.00）→ 退回说明卡（标签下载链接 + 地址 + 截止日）→ 退款卡（`sf-summary-card sf-static`：`sf-summary-row` 方式 "Original payment (Visa •••• 4242)" / 金额 / 预计日期 / `sf-summary-total` $120.00）→ 时间线（`m-timeline`）。
- 状态：`default`（in transit）· `received` · `refunded` · `rejected`（`m-banner--critical` + 联系链接）。
- 新类名：0（复用 `sf-line`、`sf-summary-card`）。

**S-15 `unsubscribe/index.html`**
- 兄弟：`account/login/index.html`（保留 `.sf-auth__aside` 图——`.sf-auth` 是两列网格，没有单列变体，不得为它写新 CSS）。
- 区块：`.sf-auth__inner`：eyebrow "Email" → H1 "Email preferences" → "You're signed in as jane@example.com"（只读）→ 复选框组（Workshop notes / New arrivals / Back-in-stock）→ "Save preferences" + "Unsubscribe from all"（同等级 `m-btn--secondary`）。
- 状态：`default` · `saved`（toast "Preferences saved"）· `all-off`（`.sf-confirm` "You're unsubscribed from all Still House email"）。
- 新类名：0。

**S-16 `legal/ccpa-privacy/index.html`**（R-S3）
- 兄弟：`legal/privacy/index.html`。
- 区块：`.sf-policy` → `.sf-toc`（Notice at collection / Sale and sharing / Your rights / Sensitive information / Shine the Light / Contact）→ `.sf-prose`：eyebrow "Legal" → H1 "Privacy notice for US residents" → `.sf-meta` "Last updated: October 2026 · Still House Studio ApS" → 各节 ≥ 2 段；"Your rights" 节列 access / delete / correct / opt out of sale or sharing / limit sensitive / non-discrimination，每条附链接 `../privacy-request/index.html`（S-17 先建，故为真实路径）→ 页尾 `[Pending Legal Review]`（`sf-small`）。
- 新类名：0。

**S-18 `legal/withdrawal/index.html`**（R-S3 + 表单）
- 兄弟：`legal/terms/index.html`。
- 区块：eyebrow "Legal" → H1 "Right of withdrawal" → 说明（14 天、自收到之日起、通知即可、无需理由）→ "Model withdrawal form" 表单（To: Still House Studio ApS, Refshalevej 163A, 1432 København K · email；I/We hereby give notice that I/We withdraw from my/our contract for the sale of the following goods：订单号 + 商品；Ordered on / Received on；Name；Address；Signature（输入姓名代替）；Date）→ CTA "Send withdrawal"（`m-btn m-btn--primary m-btn--cta`）→ 说明 "We confirm receipt by email within 24 hours."
- 状态：`default` · `sent` · `error`。
- 新类名：`sf-withdraw-form`（1 条）。

**S-17 `legal/privacy-request/index.html`**（R-S3 + 表单；兄弟 `legal/terms/index.html`）
- 区块：eyebrow "Legal" → H1 "Request your data" → `.sf-lead` 说明（GDPR / CCPA 权利、30 天内回复、需验证身份）→ `.sf-prose` 内表单（复用 `contact/index.html` 的 `m-field` 写法）：request type radio（Access / Correct / Delete / Opt out of sale or sharing）；email；market select（United States / United Kingdom / European Union / Canada）；message `m-textarea`；consent-free 说明 "We verify identity by replying to this email."→ CTA "Send request"（近黑）→ 确认段（`hidden`，`data-state="sent"`："Request received. We'll reply by {date}."）。
- 状态：`default` · `sent` · `error`。
- 新类名：0。

**S-00b 账户侧栏统一（7 个既有页 + 脚本）**
- 操作：写 `reports/gate-c-<date>/fix-sidenav.mjs`：对含 `class="sf-sidenav"` 的页，用附录 C-1 的 11 项替换 `<nav>`…（即 `<aside class="sf-sidenav">` 内除 `m-sidenav__group` 之外的全部 `<a>`），相对前缀按深度，当前页加 `is-active aria-current="page"`，Subscriptions 为 `href="#" aria-disabled="true"`。先 `--dry-run` 打印每页前后链接数，再执行。
- 判据：`grep -c 'class="sf-sidenav"'` 命中页数 = 13（7 既有 + S-04/S-05/S-06/S-07/S-10/S-11）；T9 第二组通过；`node ai/selfcheck/showcase-static.mjs` hard 0；`npm run showcase:a11y:all` PASS；7 个既有页的 `git diff --stat` 只改 `<aside class="sf-sidenav">` 块（`git diff -U0 <page> | grep '^[-+]' | grep -v 'sf-sidenav\|<a ' ` 必须为空）。

### W2 · 后台 P0（10 页；完成后 = 停点 C）

后台通用：壳层 = `shell-canonical/admin-shell.html`，`<title>Still House Admin — <页名>`，`<span class="m-topbar__page">/ <页名></span>`；导航高亮写在卡片"active"里（`is-active` + `aria-current="page"`，整树恰一个）；每页一个 `<main id="main">`；所有表格数字列右对齐 + `tnum`；排序表头 `aria-sort`；浮层一律 `<dialog class="m-modal">` + `data-modal-open`/`data-modal-close`（行为由 `admin.js` 提供，附录 C-3）；页面级标题一律放在 `<header class="m-pagehead ad-pagehead">` 内的 `<h1>`（阶梯来自 `.m-pagehead h1`，认证页同此，不写内联 style）。

**A-01 `admin/index.html`（Today）**（R-A4；active=Home）
- 区块：`m-pagehead ad-pagehead`（eyebrow "Today" + H1 "Good morning, HK" + 右侧 `m-seg`：Today / 7 days / 30 days）→ KPI 行（`m-grid-kpi` × 4 `ad-kpi-card`：Sales $4,812.40 ↑ 8.4% · Orders 23 ↑ 2 · Conversion 2.9% ↓ 0.2 · Avg order $209.19 ↑ 1.1）→ 图表卡（`ad-chart`：Sales, 30 days，SVG 折线 + `--m-chart-1`，`aria-label="Sales trend, last 30 days, rising from $3,100 to $4,800"` + 折叠数据表）→ "Needs attention"（3 行，链接写相对路径：7 unfulfilled orders → `../orders/index.html`；2 variants low on stock → `../inventory/index.html`；1 return awaiting approval → W4a 建成 A-16 前为 `href="#" aria-disabled="true"`，建成后 `../returns/rma-0987/index.html`）→ 活动流（`m-timeline` 4 条）。
- 状态：`default` · `loading`（骨架）· `error`（图卡 `m-banner--critical` + Retry）。
- 新 CSS：0。

**A-02 `admin/login/index.html`**（R-A5；无壳层，`<body>` 不带 `m-shell`；骨架来源 `login.templ` LoginPage）
- 区块：`<main class="ad-login" id="main">` > `section.ad-login__brand`（`div.ad-storebtn__meta` > `<b>Still House</b><span>Admin</span>`）+ `section.ad-login__panel` > `div.ad-login__form`：`div.m-col` > `header.m-pagehead` > H1 "Sign in" → `form`：`.m-field`（`label.m-field__label[for]` + `input.m-input` + `p.m-field__help`）× 2（email `autocomplete="username"`、password `autocomplete="current-password"` + 可见切换 `m-tool--square` 图标按钮 `aria-label="Show password"`）→ `button.m-btn.m-btn--primary.m-btn--lg[type=submit]` "Sign in" → 次链接 "Forgot password?" → `href="../login/forgot/index.html"`（W4a 前该页未建 → 先写 `href="#" aria-disabled="true"`，A-05 建成后脚本替换）→ 页脚小字 "Protected by two-factor authentication"。
- 状态：`default` · `error`（`m-banner--critical` "Email or password is incorrect"）。
- 新 CSS：0。

**A-09 `admin/403/index.html`** / **A-10 `admin/404/index.html`**（R-A1 空态）
- 区块：`m-pagehead ad-pagehead`（H1 "You don't have access" / "Page not found"）→ `ad-404`（说明 + 主操作 "Go to home" / "Search the admin" 用 `ad-searchfield` + 次操作 "Go back"）。
- 状态：`default`。
- 新 CSS：0。

**A-11 `admin/orders/index.html`**（R-A1；active=Orders）
- 区块：`m-pagehead ad-pagehead`（`m-crumbs` Home / Orders；H1 "Orders"；`ad-pagehead__meta` "128 orders · 7 unfulfilled"；动作：Export CSV（`button.m-btn--secondary`）—— "Create order" 在 W5 建成 A-18 后才加，W2 不画）→ `ad-views`（All 128 / Unfulfilled 7 / Unpaid 2 / Open returns 1 / Archived；`role="tablist"` 计数徽章）→ `ad-toolrow`（`ad-searchfield` + `ad-filters` chips + sort `m-select-wrap`）→ `m-bulkbar ad-bulkbar`（hidden until select：`<span data-bulk-count>3</span> selected · Fulfill · Print · Archive，均为 `button`）→ `m-card ad-tablecard` > `m-table-wrap` > table（columns: checkbox / Order / Date / Customer / Total / Payment / Fulfillment；5 行：SH-1042 Packed、SH-0987 Delivered、SH-0951 Delivered、SH-1039 Refunded、SH-1036 Unfulfilled；订单号链接：SH-1042 → `sh-1042/index.html`，其余四单详情页未列入目录 → 文本，不画链接）→ `ad-pagination`。
- 状态：`default` · `empty`（`m-empty` "No orders yet"）· `no-match`（"Clear filters"）· `loading`（骨架）。
- 新 CSS：0。

**A-12 `admin/orders/sh-1042/index.html`**（R-A2；active=Orders）
- 区块：`m-pagehead ad-pagehead`（back "Orders" → `../index.html`；H1 "#SH-1042"；`m-badge--warning` "Unfulfilled"（前台对应显示 Packed）；动作：Print（`button.m-btn--secondary`）· More（`button.m-btn--secondary`，`aria-haspopup="menu"`）+ Fulfill items（`a.m-btn--primary` → `ship/index.html`，A-15 建成前为 `href="#" aria-disabled="true"`））→ `ad-stack`：`m-banner--info` "Payment captured · $111.92" → `ad-detail`：`ad-detail__main` = 商品卡（`ad-lineitem` × 2，与 `account/orders/sh-1042` 一致：Arden Carafe · Clear · Qty 1 $68.00、Sable Stoneware Mug · Chalk · Qty 1 $28.00）+ 支付卡（Visa •••• 4242 · captured · [Refund] 按钮）+ 履约卡（Unfulfilled · 2 items · [Fulfill items]）+ 退换卡（"No returns"）；`ad-detail__aside` = 客户（Jane Fransson · jane@example.com · 3 orders）+ 配送地址（与前台 `account/orders/sh-1042` 一致：1410 N Hoyne Ave, Apt 3, Chicago, IL 60622, United States）+ `ad-summary-line` × 4（Subtotal / Shipping $8.00 / Tax $7.92 / `ad-summary-total` $111.92）+ 时间线（`m-timeline`：Order placed ✓ · Payment captured ✓ · Packed ● · Shipped）。
- 状态：`default`。
- 新 CSS：0。

**A-21 `admin/products/index.html`**（R-A1；active=Products）
- 区块：pagehead（H1 "Products" · "12 products · 1 out of stock" · Export + Add product）→ `ad-views`（All 12 / Active 11 / Draft 1 / Out of stock 1）→ toolrow（搜索 + filters：Collection / Status / Channel）→ table（Product（图 40×50 + title + "3 variants"）/ Status / Inventory / Price / Channels）5 行 → pagination。
- 状态：`default` · `empty` · `no-match`。
- 新 CSS：0。

**A-22 `admin/products/arden-carafe/index.html`**（R-A3；active=Products）
- 区块：pagehead（back "Products"；H1 "Arden Carafe"；`m-badge--success` Active；动作：Preview · More；右上 "Save"）→ `ad-settings`：`ad-settingnav`（Details / Media / Pricing / Variants / Inventory / Shipping / Subscriptions / Translations / Channels）+ `ad-settingform`：Details（Title / Description（`.m-textarea`）/ Status `m-switch` / Vendor）→ Media（`ad-media-grid` 3 张 `ad-media-tile` + `ad-media-add`）→ Pricing（Price $68.00 · Compare at $80.00 + "30-day low $72.00" 只读 + Omnibus 提示 `m-field__help`）→ Variants（`ad-matrix`：Colour × Size，单元格 Available / Price）→ Inventory（SKU、Track `m-switch`、Quantity 14、Low stock threshold 5）→ Shipping（Weight 1.2 kg · Dimensions）→ 底部 `m-savebar`（Unsaved changes · Discard · Save）。
- 状态：`default` · `dirty` · `saving` · `error`。
- 新 CSS：0。

**A-24 `admin/inventory/index.html`**（R-A1；active=Inventory）
- 区块：pagehead（H1 "Inventory" · "36 variants · 3 low stock" · Export + Adjust）→ toolrow（搜索 + Low stock toggle + Location）→ table（Variant / SKU / Available / Committed / Location / Status）→ pagination。
- 状态：`default` · `empty` · `adjusting`（`m-modal` 数量 ±）。
- 新 CSS：0。

**A-29 `admin/customers/index.html`**（R-A1；active=Customers；Locust 无此页，按 R-A1 从 A-11 复制）
- 区块：pagehead（H1 "Customers" · "1,204 customers" · Export）→ toolrow（搜索 + filters：Consent / Orders count / Tags）→ table（Customer（`m-avatar` 首字母 + name + email）/ Orders / Total spent / Consent（`m-badge` Accepted / Declined）/ Last order）→ pagination。
- 状态：`default` · `empty` · `no-match`。
- 新 CSS：0。

### W3 · 前台 P1（10 页；S-17 已提前到 W1；完成后 = 停点 D）

**S-09 `gift-cards/balance/index.html`**（R-S2）：H1 "Check a gift card balance" → code 字段（`autocomplete="off"`, `inputmode="numeric"`，helper "16 digits, no spaces"）+ PIN → CTA "Check balance" → 结果卡（`$36.00 remaining · expires Jan 2028`）。状态：default / invalid / result / error（"That code doesn't match. Check the 16 digits and try again."）。新类名 0。

**S-12 `returns/start/index.html`**（R-S2）：H1 "Start a return" → 说明 guest → order number + email + 邮编（US）/ 邮编+门牌（EU）→ CTA "Find my order" → 命中后进入 S-10 同款表单。状态：default / not-found / step-2 / submitted。新类名 0。

**S-13 `account/subscriptions/index.html`**（R-S1）：H1 "Subscriptions" → 订阅卡列表（图 `sh-prod-candle-01-400.jpg` + "Quiet Hour Candle · Chalk · Every 8 weeks" + `$42.00` + 下一单日期 + `m-badge` Active/Paused + 操作：Skip once / Manage）→ 空状态 "No subscriptions"。新类名 `sf-subcard`（1）。

**S-14 `account/subscriptions/sub-2210/index.html`**（R-S1）：eyebrow "Subscription" → H1 "Quiet Hour Candle" → 下单信息（Every 8 weeks · Next: December 24, 2026 · `$42.00` · Ship to）→ 操作组：Skip once / Pause / Swap product / Update payment method → 卡 "Cancel subscription"（`m-modal` 具名确认："Cancel the candle subscription?" 按钮 Keep subscription / Cancel subscription）→ 时间线。状态：default / skipped / paused / cancel-open / cancelled。新类名 0。

**S-19 `legal/product-safety/index.html`**（R-S3）：H1 "Product safety and EU responsible person" → 节：Food-contact safety（glaze, lead/cadmium limits, test report reference）→ Care and use → Warnings → EU responsible person（Still House Studio ApS, Refshalevej 163A, 1432 København K, safety@stillhouse.example）→ How to report a problem。`[Pending Legal Review]`。新类名 0。

**S-22 `checkout/error/index.html`**（R-S2）：eyebrow "Checkout" → H1 "Your payment didn't go through" → 原因卡（Card declined / Bank needs verification (3DS) / Session expired 三选一以 `data-state`）→ CTA "Try again" + 次操作 "Use another payment method" + 说明 "You haven't been charged." 新类名 0。

**S-23 `help/index.html`**（hub）：eyebrow "Help" → H1 "How can we help?" → 搜索框（role=search）→ 6 个主题卡（`sf-grid-3`：Orders / Shipping / Returns / Product care / Payments & VAT / Contact）各含 3 条问题链接 → 底部 "Still stuck? Email us"（`sf-contact__card`）。新类名 0。

**S-24 `sale/index.html`**（plp；兄弟 `shop/index.html`）：复制 PLP，页头改 "Last chance" + 说明 "Final pieces. Compare-at is the lowest price of the past 30 days."（Omnibus）；只展示 compare-at 存在的商品（4 件）；排序默认 "Discount"；徽章 `m-badge--promo` "−15%" 由数据计算（夹具）。新类名 0。

**S-26 `maintenance/index.html`** / **S-27 `500/index.html`**（system；兄弟 `404.html`）：复制 404，替换 H1/说明/操作：maintenance = "We're back shortly" + "Leave your email and we'll tell you when we're open" + 邮箱订阅；500 = "Something went wrong on our side" + "Reload the page" + "Contact us"。新类名 0。

### W4 · 后台 P1（32 页；分 4a/4b 两个子波，各 16 页；完成后 = 停点 E）

W4 起每页卡片压缩为一行"区块"，其余按配方与 Locust templ 翻译（D-C3）。状态集按配方默认：R-A1 = default/empty/no-match/loading；R-A2 = default；R-A3 = default/dirty/error；R-A4 = default/loading/error；R-A5 = default/error。

- A-03 MFA enroll：二维码占位（`ad-elselement` 不可用则用 `m-card` 内 SVG 占位框）+ 6 位验证码 `m-otp` + "Enable" → recovery codes 提示。
- A-04 Recovery codes：10 个代码列表（`m-copyfield`）+ "Download" + "I've saved these" → staff 页。
- A-05 / A-06 Forgot / Reset：复用 A-02 结构，H1 "Reset your password" / "Choose a new password"。
- A-07 Accept invite：H1 "Set your password" + 姓名 + 密码 + 规则清单 → "Join Still House"。
- A-08 Staff：table（Staff / Role / Status / Last active）+ Invite（`m-modal`：email + role select）+ 行操作 Revoke sessions（具名确认）。
- A-14 Refund（R-A3）：订单摘要 + 退款项（每行 qty + 金额，部分退款）+ 原因 select + 退款方式（Original payment / Store credit）+ 合计 + 具名确认 "Refund $28.00 to Visa •••• 4242?"。
- A-15 Ship（R-A3）：未履约商品列表 + Carrier select + Tracking number + "Send tracking email" switch + Confirm fulfillment。
- A-16 Return RMA-0987（R-A2；对应前台 S-11）：pagehead（back "Orders"；H1 "Return #RMA-0987"；`m-badge--warning` "In transit"）→ `ad-detail`：main = 商品（Ridge Dinner Plates, Set of 4 · Oat · Qty 1 · $120.00）+ 原因 Damaged + 退款方式 Original payment + 时间线；aside = 客户 Jane Fransson + "Mark as received"（输入件数）+ "Refund after receipt" switch + "Approve"/"Reject"（Reject 走具名确认对话框）。
- A-19 Abandoned（R-A1）：table（Checkout / Customer / Total / Recovered? / Created）+ 行操作 Send recovery email（toast "Email sent"）。
- A-20 Payments ledger（R-A1）：table（Date / Order / Type / Gross / Fee / Net / Status）+ KPI 行（Gross / Fees / Net / Pending）。
- A-23 New product（R-A3）：Title / Description / Status / Media add / Pricing / Variants（add option）→ Savebar "Save as draft" / "Save"。
- A-25 Variant inventory（R-A3）：商品/变体头 + Available / Committed / On hand + Adjust（±）+ 历史 `m-timeline`。
- A-26 Collections（R-A1）：table（Collection / Type manual|smart / Products / Updated）+ New collection（`m-modal`）。
- A-27 Discounts（R-A3）：列表（Code / Type / Usage / Status）+ 新建表单：Type select（Percentage / Fixed / Free shipping）· Value · Applies to · Min purchase · Usage limit · Dates · Combinations → Save。
- A-28 Gifts（R-A1）：table（Code / Balance / Issued / Expires / Status）+ Issue gift card（`m-modal`：amount + email + note）+ Adjust balance。
- A-30 Customer detail `customers/cl-8801/index.html`（R-A2；active=Customers）：pagehead（back "Customers"；`m-avatar m-avatar--lg` "JF" + H1 "Jane Fransson" + `m-badge` "Accepted" marketing consent）→ main：Contact（jane@example.com · Chicago, US · 3 orders · $342.92 spent）· Addresses（1，与前台一致）· Orders（table 3 行，链接 SH-1042 详情）· Credit balance（$0.00）· Timeline；aside：Tags（`m-chip` × 2）· Notes（`m-textarea` + "Add note" `button`）· Segments。
- A-31 Compliance（R-A1）：table（Request / Type export|erase / Customer / Received / Status / Due）→ 行打开 A-32。
- A-33 Content pages（R-A1）：table（Page / Slug / Updated / Status）+ New page。
- A-38 Files（R-A1）：网格（`ad-media-grid` 12 项，alt/文件名/大小）+ Upload 区 + Visibility switch + Archive/Restore。
- A-41 Reports（R-A4）：报表选择 select + 时间范围 + 运行 → 结果表（Export CSV / Delete）；状态 loading/report/empty。
- A-42 Analytics（R-A4；Q10）：KPI 行 → Funnel（Sessions → Product views → Add to cart → Checkout → Placed；每级转化 %，SVG 横条 + 可见表）→ Line（Sales 30 days）→ Bullet（AOV vs target）→ "By channel" 横条表（不画饼图）。每个图 `aria-label` 摘要 + 折叠数据表。
- A-46 Settings home / API keys（R-A3）：API keys 列表（Name / Prefix / Created / Last used）+ Create key（`m-modal`）+ Revoke（具名确认）+ OAuth clients 列表。
- A-47 Shop（R-A3）：Store name · Contact email · Address · Currency select · Timezone · Unit system · Order prefix（`SH-`）→ Savebar。
- A-48 Shipping（R-A3）：Shipping zones 列表（Domestic / EU / UK / US & Canada）+ 每区 rates（Free over / Flat / Weight）+ Add zone（`m-modal`）+ "Local delivery"/"Pickup" switches（默认 off）。
- A-49 Tax（R-A3）：Regions table（Region / Rate % / Inclusive / DDP）+ Add region + "Prices include tax" switch + 提示 EU/UK incl. · US excl.
- A-50 Payments（R-A3）：Gateway 卡（Stripe · Connected · Test mode switch）+ Capture（Automatic / Manual radio）+ "Allow wallets" switch + Webhook endpoint 列表。
- A-52 Privacy（R-A3）：Consent banner（Required cookies list（只读）· Analytics switch · Marketing switch · Banner text 两栏（Short / Full））+ "Do not sell or share" link text + Data retention（Orders 7 years（只读））。
- A-53 Notifications（R-A3）：矩阵表（Event × Email / SMS checkboxes）：Order confirmation · Shipping · Delivery · Refund · Return received · Password reset · Abandoned checkout(3h)。
- A-54 Policies（R-A3）：政策列表（Refund / Privacy / Terms / Shipping / Cookie · Accessibility · CCPA）每行 Edit → 编辑区（`m-textarea`）+ "Last updated by"。
- A-57 Markets（R-A1）：table（Market / Domain / Locale / Currency / Tax mode / Status）+ Add market（`m-modal`）。
- A-58 Audit（R-A1）：筛选（Staff / Action / Date）+ table（Time / Staff / Action / Target / IP masked）+ 行详情抽屉（`m-drawer`）。

### W5 · P2（停点 E 由用户勾选；未勾选 = 全部不做）

按 §8.2 表与 D-C3 翻译规则执行；无专属卡片的一律按配方默认状态集。

---

## 11. 终验与基线重签（停点 F；签字前不得写 expected）

### 11.1 终验门（全部跑，逐门报退出码；管道后看 `PIPESTATUS[0]`）

```bash
cd "D:/AiCode/Meridian Design"
npm run lint && echo "lint 0"
npm run verify && echo "verify 0"
npm run showcase:lint && echo "showcase:lint 0"
npm run showcase:static && echo "showcase:static 0"
npm run showcase:data && echo "showcase:data 0"
npm run showcase:a11y:all && echo "showcase:a11y:all 0"
npm run showcase:behavior && echo "showcase:behavior 0"
npm run showcase:perf && echo "showcase:perf 0"
node --test ai/selfcheck/showcase-shell.test.mjs && echo "shell 0"
npm run showcase:visual && echo "visual(check, signed routes only) 0"
grep -rl 'aria-disabled="true"' showcase/dtc-storefront/still-house --include=*.html | grep -v '/reports/' ; echo "placeholder-links-listed-above (must be empty)"
```

### 11.2 候选与清单

- 候选目录：`reports/gate-c-<date>/candidates/final/expected/win32/<slug>--{375,768,1440}.png`（用 `--update --pages <全部新路由，逗号分隔> --out reports/gate-c-<date>/candidates/final` 一次性生成）。
- 清单：`(cd candidates/final/expected/win32 && sha256sum *.png) > reports/gate-c-<date>/baseline-candidate-win32.sha256`。
- 写 `STOP-F-RE-SIGN-REQUEST.md`：候选数、清单路径、与 Gate B v4 的关系（本签字把新路由加入 `visual.routes`，既有 10 路由基线不变，除非用户另行要求）。
- **停止，等待用户逐字签字。**

### 11.3 签字后的动作（只做这五步）

1. 把 `design.qa.yaml` 的 `visual.routes` 追加全部新路由；`runtime.routes` 追加全部新路由；`approved.scope`/`manifests` 更新为 `win32_v5`（若 Gate B 为 v4）或 `win32_v4`（若 Gate B 尚未签、用户选择合并签字）。
2. `cp candidates/final/expected/win32/*.png .design-qa/expected/win32/`。
3. 更新 `DESIGN.md:3` 与 `design.qa.yaml:9` 的基线版本号。
4. `npm run showcase:visual` → 必须 0 失败；`npm run verify:showcase` → 0。
5. 写 `GATE-C-REPORT-<date>.md`。

签字文本（用户需逐字回复）：

> 我批准 Still House 视觉基线 win32 v5（新增路由清单：baseline-candidate-win32.sha256，日期 <签字日>），既有 10 路由基线沿用 v4。

linux 基线本机不可产出，不伪造；在报告"未验证"栏列出。

---

## 12. 报告格式（每波一份 + 终版）

`GATE-C-<Wn>-REPORT-<date>.md`，固定六节：

1. **任务矩阵**：ID · 路由 · 状态（done / L2 未完成 · 原因 / skipped · 原因）· 候选截图路径。
2. **门禁表**：命令 · 退出码 · summary 行原文（逐门；`verify:showcase` 失败时后续步骤必须单跑并分别列出）。
3. **技能记录**：§5.2 各查询的 Issue/Do 行。
4. **读图自检**：每页 6 问答案或"未执行"。
5. **needs-\***：`needs-design-decision` / `needs-css-decision` / `needs-composition-change` / `needs-fixture` / `needs-asset` / `needs-design-review` 各列：页 · 问题 · 已尝试。
6. **工作区**：`git status --short | wc -l`、新增文件清单、`git diff --stat` 摘要；声明：未 commit / 未 push / 未写 expected。

---

## 附录 A · Locust 路由对照（2026-11-29 实测；只读参照）

模块 33 个（`platform/internal/*/deps.txt`）。前台路由表 `platform/internal/storefront/mux.go`：`/`、`/{l}/{c}/products`、`/products/{slug}`、`/collections`、`/collections/{handle}`、`/search`、`/cart`、`/checkout`（四步 + Stripe Payment Element）、`/order/{token}`、`/orders/{token}`、`/account/{register,login,forgot,reset,verify}`、`/account`、`/account/orders`、`/account/order`、`POST /account/returns`、`/account/addresses`、`/account/profile`、`/account/credit`、`/account/downloads`、`/account/notifications`、`/account/privacy(+export/delete)`、`/unsubscribe`、`/policies/{refund,privacy,terms,shipping}`、`/blogs/**`、`/gift_cards`、`/gift_cards/{code}`、`/password`、404。

后台路由表 `platform/internal/admin/render.go`（41 个 `*.templ`）：login/mfa/recovery/forgot/reset/invite/staff、`/admin/` today、orders list/detail/edit/print/bulk/pool、sell/new/product depth、inventory、collections、discounts、payments、settings（keys/shop/shipping/tax/payments/policies/access/notifications/import-export）、content（blogs/menus/redirects）、gifts、files、audit、abandoned、attract、reports/ask、compliance、automation、i18n、onboarding、commands、builder/theme editor、403/404。壳层 `BaseLayout`：`body.m-shell` > `aside.ad-sidenav.m-shell__sidenav`（`ad-storebtn` + `nav.ad-nav.m-sidenav` 的 `ad-navlink`）+ `div.m-shell__body` > `header.m-topbar.ad-topbar`（`ad-topbar__search` ⌘K）+ `main#main.m-shell__main.m-container`。

Locust 缺失（已核实 grep）：customers 列表/详情、reviews、webhooks、newsletter、markets 页、POS/booking/wholesale 页、纠纷/拒付、部分捕获/撤销命令、credit notes、loyalty、wishlist、compare、store locator、cookie 同意页（店面）、accessibility statement、returns 状态页、客户发票。Locust 的 `Meridian Design/` 副本 `$version` = 1.2.0。

## 附录 B · Shopify 页面清单对照（调研摘要，2026-11-29）

后台侧栏（Shopify 简体中文顺序，Locust 已沿用）：主页 · 订单（订单 / 草稿 / 弃单 / 发货标签）· 产品（产品 / 库存 / 转移 / 产品系列 / 采购订单 / 礼品卡 / 目录）· 客户（客户 / 细分 / 公司）· 内容（元对象 / 文件 / 菜单 / 博客文章）· 分析（报告 / 实时）· 营销（活动 / 活动 / 自动化）· 折扣 · 销售渠道（在线商店：模板 / 页面 / 导航 / 偏好 / 域名；POS；应用）· 应用 · 设置（一般 / 计划 / 账单 / 员工与权限 / 支付 / 结账 / 客户账户 / 配送 / 税费与关税 / Markets / 通知 / 客户隐私 / 法律 / 订单处理 / 域名 / 语言 / 翻译 / 应用 / 元字段 / 自定义数据 / 礼品卡 / 地点 / 政策 / 身份验证 / 审计日志 / 数据导出）。

新客户账户（Shopify 2024–2026）：一次性验证码 / 社交登录、订单历史与跟踪、地址、资料、自助退货、商店抵扣额、订阅（恢复/跳过/取消/更新付款方式）、重新订购、付款方式。访客订单状态页：跟踪、退货、订阅、补款。来源：help.shopify.com「从旧版客户账户升级到客户账户」、Shopify Editions Winter '26、Shopify Editions Spring '26（refreshed customer accounts）。

本文件 §8 的目录 = Locust 已有 ∪ Shopify 必需 ∪ 欧美合规必需（EAA、GDPR/UK GDPR、CCPA/CPRA、Omnibus 30 天最低价、EU 撤回权与标准撤回表单、GPSR 欧盟负责人、加州 Prop 65）。

## 附录 C · 骨架与配方

### C-1 前台壳层与账户侧栏

- 加载顺序（每页 `<head>`）：`assets/css/fonts.css` → `vendor/meridian/tokens.css` → `brand-tokens.css` → `assets/css/brand-still-house.css` → `vendor/meridian/meridian-ui.css` → `vendor/meridian/site.css` → `assets/css/storefront.css`（相对前缀按深度）。脚本：`assets/js/site.js defer`。
- 账户侧栏（`.sf-sidenav`，`<p class="m-sidenav__group">Account</p>` 之后，顺序与文本固定，11 项）：Overview · Orders · Returns · Addresses · Wishlist · Credit · Subscriptions · Profile · Notifications · Privacy · Sign out。`aria-current="page"` + `is-active` 只在当前页；链接相对前缀按深度；未建成的目标页写 `href="#" aria-disabled="true"`。既有 7 个账户页（`account/index.html`、`account/addresses`、`account/wishlist`、`account/orders` 及 3 个订单详情）当前只有 5 项（Overview/Orders/Addresses/Wishlist/Sign out）—— W1 末用脚本 `fix-sidenav.mjs` 统一为 11 项（先 `--dry-run`），W3 建成 S-13 后再跑一次把 Subscriptions 占位换成真实路径。

### C-2 后台壳层（逐字翻译自 Locust `render.templ` BaseLayout，`:53-124`；只做 D-C3 列出的删减）

```html
<!doctype html>
<html lang="en" class="stage-admin">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Still House Admin — {Page}</title>
<link rel="stylesheet" href="{p}assets/css/fonts.css">
<link rel="stylesheet" href="{p}assets/vendor/meridian/tokens.css">
<link rel="stylesheet" href="{p}assets/vendor/meridian/brand-tokens.css">
<link rel="stylesheet" href="{p}assets/css/brand-still-house.css">
<link rel="stylesheet" href="{p}assets/vendor/meridian/meridian-ui.css">
<link rel="stylesheet" href="{p}assets/vendor/meridian/admin.css">
<script src="{p}assets/js/admin.js" defer></script>
</head>
<body class="m-shell">
<a class="m-skip" href="#main">Skip to content</a>
<aside class="ad-sidenav m-shell__sidenav" aria-label="Admin navigation">
<div class="ad-side__store">
<div class="ad-storebtn">
<span class="ad-storebtn__mark" aria-hidden="true">S</span>
<span class="ad-storebtn__meta"><b>Still House</b><span>web · single store</span></span>
</div>
</div>
<nav class="ad-nav m-sidenav" aria-label="Main">
<a class="ad-navlink is-active" aria-current="page" href="{p}admin/index.html" title="Home">{icon Home}<span class="ad-navlink__label">Home</span></a>
…（其余项同结构，非当前页不带 is-active / aria-current）
</nav>
</aside>
<div class="m-shell__body">
<header class="m-topbar ad-topbar">
<div class="m-topbar__brand">Still House<span class="m-topbar__page">/ {Page}</span></div>
<button type="button" class="ad-topbar__search" data-modal-open="palette">
<svg class="m-i m-i--16" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7.5"/><path d="m21 21-4.4-4.4"/></svg>
<span class="lbl">Search commands</span>
<span class="keys"><kbd>⌘</kbd><kbd>K</kbd></span>
</button>
<div class="m-topbar__actions">
<button type="button" class="m-btn m-btn--ghost m-btn--sm">Sign out</button>
</div>
</header>
<main id="main" class="m-shell__main m-container">
<!-- 页面内容 -->
</main>
</div>
<dialog id="palette" class="m-modal" aria-label="Search commands">
<div class="m-modal__header">Search commands<button type="button" class="m-tool m-tool--square" data-modal-close aria-label="Close"><svg class="m-i" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m6 6 12 12M18 6 6 18"/></svg></button></div>
<div class="m-modal__body">
<label class="m-field"><span class="m-field__label">Search commands</span><input class="m-input" id="palette-input" type="text" autocomplete="off"></label>
<ul>
<li><a class="ad-navlink" href="{p}admin/orders/index.html">{icon Orders}<span class="ad-navlink__label">Open orders</span></a></li>
<li><a class="ad-navlink" href="{p}admin/products/index.html">{icon Products}<span class="ad-navlink__label">Open products</span></a></li>
<li><a class="ad-navlink" href="{p}admin/inventory/index.html">{icon Products}<span class="ad-navlink__label">Open inventory</span></a></li>
</ul>
</div>
</dialog>
</body>
</html>
```

- `{p}` = 相对前缀（`admin/index.html` 为 `../`；`admin/orders/index.html` 为 `../../`；三级路由为 `../../../`）。
- 导航为**扁平列表**（不分组、不用 `ad-navrow`），顺序固定：Home · Orders · Products · Inventory · Collections · Customers · Content · Files · Reports · Analytics · Compliance · Automation · Settings。图标只用 Locust 的 10 个 `icon*()`（Home/Orders/Products/Reports/Automation/I18n/Attract/Compliance/Settings/Onboarding；SVG 逐字复制其 path）；映射：Products→Products、Inventory、Collections；Orders→Orders；Attract→Content、Files；Reports→Reports、Analytics；其余同名。**没有专属图标就不画图标**（去掉 `<svg>`，不得发明 path）。
- 翻译删减清单：`lang="zh-CN"`→`"en"`；中文→英文；`{ title }`→页面名；`L`/`Locust`/`单租户`→`S`/`Still House`/`single store`；`@csrfField()`、`<form method="post">` 包装删掉（登出改为 `<button type="button">`）；`#palette` 的全部内联 `style` 删掉（改用 `m-modal` 结构，如上）；`palette-open` id 改为 `data-modal-open="palette"`；`style="width:100%"` 这类在 flex 列里本就默认拉伸，直接删。
- 导航链接指向的页面在建成前为 `href="#"` + `aria-disabled="true"`（T9 第三组：前台树在 S-00 后必须为 0；后台树在 W4 结束后必须为 0，之前允许但每个必须带 `aria-disabled="true"`）。每建成一页，所有已建后台页的对应导航链接同步改为真实路径（脚本化：`reports/gate-c-<date>/fix-nav-links.mjs`，先 `--dry-run`）。
- 配方：
  - **R-A1 列表**：`m-pagehead ad-pagehead`（`m-crumbs` + H1 + `ad-pagehead__meta` 计数 + 动作 ≤ 1 primary + 2 secondary）→ `ad-views`（计数 tab）→ `ad-toolrow`（`ad-searchfield` + `ad-filters` + sort）→ `m-bulkbar ad-bulkbar`（hidden until select）→ `m-card ad-tablecard` > `m-table-wrap` > table（`aria-sort`，数字右对齐 `tnum`）→ `ad-pagination` → 状态：`m-empty` none / no-match（Clear filters）/ 骨架 / 错误 Retry。
  - **R-A2 详情**：pagehead（back + H1 + `m-badge` 状态 + 动作）→ `ad-stack`：`m-banner` → `ad-detail`（`ad-detail__main` 卡片组；`ad-detail__aside` 元信息 + `ad-summary-line`/`ad-summary-total`）→ `m-timeline`（`ad-timeline-note`）。
  - **R-A3 表单/设置**：pagehead → `ad-settings`（`ad-settingnav` + `ad-settingform`：`ad-formgrid`/`ad-formgrid--3`、`ad-propgroup`、`ad-fieldrow`）→ 底部 `m-savebar`（Unsaved changes · Discard · Save）+ "Last updated <date> by HK"。
  - **R-A4 仪表盘**：pagehead（时间范围 `m-seg`）→ `m-grid-kpi`（≤ 4 `ad-kpi-card`：label/value/delta）→ 图表卡（`ad-chart` + `ad-legend`，SVG，`aria-label` 摘要，折叠数据表）→ Needs attention → 活动流。
  - **R-A5 认证**：`ad-login` > `ad-login__brand` + `ad-login__panel` > `ad-login__form`（单列，H1 + 表单 + 帮助链接），无壳层。

### C-3 `assets/js/admin.js`（T3；只允许这四个行为，逐字按此实现，不新增）

1. **浮层**：`[data-modal-open]` 点击 → `document.getElementById(该值).showModal()`，焦点移到该 dialog 内第一个 `input`（无则第一个按钮）；`[data-modal-close]` 点击 → `closest('dialog').close()`；Esc 与焦点归还由原生 `<dialog>` 提供（Chromium 行为，AGENTS §8 已排除浏览器 chrome 焦点）。打开时给触发元素记 `data-modal-trigger` 以便 `close` 事件后 `focus()` 归还。
2. **表格排序**：`th[aria-sort] button` 点击循环 `ascending → descending → none`，只改 `aria-sort`（静态样张不重排数据）。
3. **批量栏**：`tbody input[type=checkbox]` 任一选中 → 移除 `m-bulkbar` 的 `hidden` 并把 `[data-bulk-count]` 文本改为选中数；全部清除 → 加回 `hidden`。
4. **命令面板快捷键**：`keydown` 匹配 `(e.metaKey||e.ctrlKey) && e.key.toLowerCase()==='k'` → 触发 `[data-modal-open="palette"]` 的点击（`preventDefault`）。

写法约束：`document.addEventListener` 委托；不使用 `innerHTML`（静态门 `untrusted_innerhtml: 0`）；无动画；文件 ≤ 80 行；无注释以外的任何文本。

### C-4 前台配方

- **R-S1 账户**：复制 `account/addresses/index.html` 的 `<main>` 骨架（`.sf-account` > `.sf-sidenav` + `.sf-stack.sf-gap-8`：`header`（eyebrow + `sf-h1` + `sf-small sf-mt-2`）→ 内容卡）。
- **R-S2 认证/单列表单**：复制 `account/login/index.html`（`.sf-auth`）；不需要旁图时删掉 `.sf-auth__aside`，保留 `.sf-auth__panel`。
- **R-S3 法务**：复制 `legal/terms/index.html`（`.sf-policy` > `.sf-toc` + `.sf-prose`；eyebrow "Legal" + H1 + `sf-lead` + `sf-meta`；`h2[id]` 节）。
- **R-S4 表单+旁栏**：复制 `contact/index.html`（`.sf-contact` > `.sf-contact__form` + `.sf-contact__aside` > `.sf-contact__card`）。
- **R-S5 PLP**：复制 `shop/index.html`。
- **R-S6 系统页**：复制 `404.html`，替换 H1/说明/操作。

## 附录 D · 技能查询固定表（§5.2 的完整版，含实测首条结果）

| Q | 命令 | 实测首条 | 用在 |
|---|---|---|---|
| Q1 | form validation error inline | Focusable Error Summary（High）| 所有表单 |
| Q2 | data table bulk actions saved views | Bulk Actions + Table Handling | 列表页 |
| Q3 | responsive table mobile | Table Handling | 后台 375 |
| Q4 | destructive confirm undo | Confirmation Dialogs + Undo | 删除/取消/退款 |
| Q5 | skeleton loading perceived | Loading Indicators + Content Jumping | 列表骨架 |
| Q6 | modal focus trap | Modal Dialog Focus（High）| 浮层 |
| Q7 | password authentication login | Password Visibility + Accessible Authentication | 认证页 |
| Q8 | empty state error loading skeleton | Premature Validation + Empty States | 空态/校验时机 |
| Q9 | tabs navigation hierarchy | Breadcrumbs + Heading Hierarchy | 面包屑/标题层级 |
| Q10 | revenue conversion trend dashboard（chart） | Funnel / Line / Bullet | A-42、A-41、A-01 |

## 附录 E · 预置 UX 规则（技能结果跑题时以此为准；id 来自 quick-reference §8–§10）

- 表单：`input-labels` `error-placement` `error-summary` `focus-management` `error-clarity` `no-premature-validation` `keep-input-on-error` `submit-not-pre-disabled` `unsaved-changes-guard` `allow-paste` `password-toggle` `required-indicators` `input-type-keyboard` `autofill-support` `field-grouping` `read-only-distinction` `persistent-errors` `error-clears-on-fix`。
- 反馈：`empty-states` `submit-feedback` `toast-dismiss` `toast-accessibility` `aria-live-errors` `success-feedback` `error-recovery` `timeout-feedback` `confirmation-dialogs` `destructive-emphasis` `undo-support` `multi-step-progress`。
- 导航：`nav-label-icon` `nav-state-active` `nav-hierarchy` `navigation-consistency` `breadcrumb-web` `adaptive-navigation` `overflow-menu` `persistent-nav` `destructive-nav-separation` `empty-nav-state` `modal-escape` `dialog-focus` `state-preservation`。
- 数据：`sortable-table` `data-table` `chart-type` `color-guidance` `pattern-texture` `legend-visible` `direct-labeling` `number-formatting` `empty-data-state` `loading-chart` `screen-reader-summary` `time-scale-clarity` `no-pie-overuse` `export-option`。
- 图标：Meridian 用 `m-i` 内联 SVG；技能 icons 域本项目零结果 → 不查。

## 附录 F · 夹具与文案

- 商品与价格：只用 `assets/js/site.js#CATALOG`（2026-11-29 实测，单位美元）：Arden Carafe 68.00（Clear/Smoke）· Ridge Dinner Plate 32.00 · Ridge Dinner Plates, Set of 4 120.00 · Fold Linen Throw 118.00（compareAt 148.00，verified）· Haven Table Lamp 240.00 · Marlow Oak Board 86.00 · Sable Stoneware Mug 28.00（Chalk/Moss/Terracotta）· Aster Vase 74.00 · Quiet Hour Candle 42.00 · Cove Tumblers, Set of 2 48.00 · Loom Table Runner 64.00（compareAt 148.00，verified）。**不得新增商品**（`showcase-data.test.mjs` 断言 `products/` 恰 11 个目录，且不得在 `products/` 下放新页）。
- 金额写法：商品金额用 `<span data-price-display data-usd="<cents>">$X.XX</span>`（与 PDP 同款，site.js 按市场重算）；订单/账户/后台金额用 `<span class="sf-price">$111.92</span>`（前台）/ `<span class="tnum">$111.92</span>`（后台）字面值。
- 订单（既有）：`SH-1042` Sep 16, 2026 · 2 items · Packed · $111.92（Subtotal 96.00 + Shipping 8.00 + Tax 7.92；Arden Carafe Clear ×1 + Sable Stoneware Mug Chalk ×1）· `SH-0987` Jul 2, 2026 · Delivered · $129.90（Ridge Dinner Plates, Set of 4 ×1，$120.00）· `SH-0951` May 20, 2026 · Delivered · $101.10（Marlow Oak Board ×1，$86.00）。新夹具（本文件定义，不得自造）：`SH-1036` Unfulfilled、`SH-1039` Refunded、`RMA-0987`（退 SH-0987 的餐具套装 ×1，$120.00，Damaged）、`SUB-2210`（Quiet Hour Candle Chalk，every 8 weeks，$42.00，next December 24, 2026）、礼品卡 `•••• 4821` 余额 $36.00、店铺抵扣 $64.00、客户 `cl-8801 Jane Fransson jane@example.com`（三张既有订单的客户，累计 $342.92；地址 1410 N Hoyne Ave, Apt 3, Chicago, IL 60622）、`cl-8802 Jonas Meyer jonas@example.com`（Berlin）、`cl-8803 Ada Okafor ada@example.com`（London）；后台 KPI：Sales $4,812.40 / Orders 23 / Conversion 2.9% / AOV $209.19。
- 日期：一律写 2026-12 之后的绝对日期（如 "December 24, 2026"）或不带日的月份（"October 2026"）；不写 `Nov 1–15` 这类日期区间（静态门 `expiredDates` 会计已过期的区间）。
- 可复用图片（按 `assets/img/credits.json` 核对存在性）：`sh-pdp-arden-01-*`、`sh-prod-mug-01-*`、`sh-checkout-aside-01-*`、`sh-about-room-01-*`；后台缩略图用 `-400` 尺寸并声明 `width`/`height`。
- 文案：英文、句首大写、动词+名词 CTA、后台无感叹号、错误说怎么修、Toast ≤ 3 词；法律声明标 `[Pending Legal Review]`（docs/06 §七）。

## 附录 G · 读图自检六问（每张候选 PNG）

1. 页面是否有完整的 header（前台）/ 顶栏 + 侧栏（后台）？
2. 是否存在文字被裁切、重叠或溢出容器？
3. 375px 是否出现横向滚动条或内容被推出视口？
4. 是否出现未着色/未排版的"裸"块（无 padding 的文字贴边、按钮没有底色）？
5. 空状态/错误态是否只有一个主操作？
6. 表格数字列是否右对齐且等宽？

任一"否" → `needs-design-review`，不改。不能读图 → "未执行：模型不支持读图"。

---

## 附录 H · 开工前用户需填的两处

1. ~~Gate B 基线提交号~~ **已填**（2026-11-29）：`92333d5a572b054f56e33b9f310a01d2450e89a6`（`feat(showcase): Gate B remediation + win32 v4 baseline (stop 3 signed)`；win32 v4 + linux v2，工作区干净）。
2. 停点 E 的 W5 勾选清单（P2 页面 ID）：**待填**。未填 = 按 §10 W5 标题规则“未勾选 = 全部不做”，W0–W4 成果直接进 §11 终验（停点 F）。
