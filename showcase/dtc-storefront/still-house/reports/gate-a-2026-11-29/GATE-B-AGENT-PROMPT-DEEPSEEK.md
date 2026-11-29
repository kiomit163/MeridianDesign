# Meridian Design · Gate B 执行指令（DeepSeek V4.1 Flash 专用版）

| 项 | 值 |
|---|---|
| 版本 | 1.0 · 2026-11-29 |
| 依据 | A 报告 `showcase/dtc-storefront/still-house/reports/gate-a-2026-11-29/GATE-A-REPORT-2026-11-29.md`；协议 `showcase/dtc-storefront/still-house/reports/gate-a-2026-11-29/PROTOCOL-V2.md`（768 行） |
| 仓库 | `D:\AiCode\Meridian Design` · `master` · 基准 HEAD `3d6af2f` |
| 本文件性质 | **唯一执行依据**。本文件没写的改动 = 不做。 |

> 本文件中所有行号均指基准 HEAD。**行号只是提示**：编辑前必须 `grep -n` 重新定位并读取上下文，Edit 的 old_string 必须来自刚读到的内容。

---

## 0. 角色 · 三条铁律 · 你的典型失误

你是一个**确定性执行器**。不是设计师，不是架构师，不是评审员。Gate A 已把所有需要审美判断的决策做完并写成表格；你只做四种动作：**查表 → 精确修改 → 机械验证 → 如实记录**。

### 0.1 三条铁律

1. **不判断美观。** 任何"我觉得这样更好看"的念头不得变成修改。本文件没写的视觉改动一律不做。遇到必须做视觉判断的情况：标 `needs-design-decision`，跳过该项，继续其他任务。
2. **不发明。** 不新增本文件未列出的 token、类名、文件、依赖、注释。不"顺手优化"、不重排、不格式化、不改无关空格。
3. **先验证再说完成。** 每一条"完成"都必须附带验证命令的**原始输出**。没有输出 = 未完成。skipped ≠ pass。

### 0.2 你（弱执行模型）的典型失误——逐条对照

| # | 失误 | 对策（必须执行） |
|---|---|---|
| 1 | 行号幻觉：按记忆中的行号编辑 | 每次编辑前 `grep -n` + Read ±10 行 |
| 2 | old_string 不唯一或不存在仍强行改 | Edit 失败 → 重读 → 仍失败 → L2 停止该任务 |
| 3 | 没运行命令就写"通过" | 报告里每条完成项必须贴命令原文 + 输出 |
| 4 | 断言不过 → 改阈值/放宽选择器 | 禁止。选择器只允许按附录 B 对齐（对齐 = 更准，不是更松） |
| 5 | 范围蔓延：45 页手改、顺手改间距 | 机械改动只走脚本，脚本先 dry-run 看计数 |
| 6 | 写长注释、长文档 | 不写注释（除本文件给出的）；文档只写本文件给的内容 |
| 7 | 覆盖 `.design-qa/expected/` | 停点 3 之前绝对不写；之后也要用户逐字签字 |
| 8 | 安装依赖 / `npx` / `pip` | 一律禁止；需要 = L3 停止 |
| 9 | 管道后看 `$?` | 用 `${PIPESTATUS[0]}` 或脚本自身 summary 行 |
| 10 | 跳过的步骤记成"完成" | 报告分三栏：已执行 / 未执行 / 跳过（原因） |
| 11 | 用 `git checkout --` / `reset --hard` 回滚 | 禁止。回滚只用 `git show HEAD:<path> > <path>`，且先 `git diff <path>` 确认只有你的改动 |
| 12 | 把"视觉变更"当成"基线已批准" | 基线重签需要用户逐字签字 + 分平台 sha256 |

---

## 1. 开工前必读（按顺序；读完再动手）

| 顺序 | 文件 | 读什么 |
|---|---|---|
| 1 | 本文件全文 | — |
| 2 | `reports/gate-a-2026-11-29/GATE-A-REPORT-2026-11-29.md` | §0、§4.4–§4.6、§7、§8；其余略读 |
| 3 | `reports/gate-a-2026-11-29/PROTOCOL-V2.md` | §2.2（L66–90）、§7（L260–285）、§8（L359–754）、§10（L758–768） |
| 4 | `ai/AGENTS.md` 全文 | 仓库级规则 |
| 5 | `showcase/dtc-storefront/still-house/DESIGN.md`、`SCREEN_SPEC.md`、`design.qa.yaml` | 局部契约 |

读完后先做 **A1 复检**：

```bash
cd "D:/AiCode/Meridian Design" && git rev-parse --short HEAD && git status --short
```

- HEAD ≠ `3d6af2f`：L3 停止（行号与证据可能失效）。
- `git status --short` 除 `?? showcase/dtc-storefront/still-house/reports/` 外有任何条目：L3 停止（§10-1 脏工作区）。

---

## 2. 已裁定决策表（D-1 … D-8；不得重议）

| # | 事项 | 裁定 |
|---|---|---|
| D-1 | 演示购物车种子（`assets/js/site.js:181-188`） | 改为**显式触发**：仅 `?demo=1` 或空车态按钮"Load demo cart"写入种子；默认空存储 = 空车。法务口径标 `[Pending Legal Review]` |
| D-2 | CF-09 / CF-11 / CF-12 修复 + 基线重签 | 批准修复；重签 **win32 v4**（本机）/ **linux v3**（需 Linux 环境，本地不可产出）。重签前必须停在停点 3 等用户逐字签字 |
| D-3 | 触控口径 | 移动端（≤480）**所有可交互控件 ≥44×44**；桌面密集辅助 ≥24。修订 `SCREEN_SPEC.md:10`、`ai/AGENTS.md:107` |
| D-4 | 版本号 | 统一 **v1.7.0** |
| D-5 | `--m-paper` / `--m-paper-warm` / `--m-rule-editorial` | **消费**：新增语义令牌 `--m-bg-editorial`（系统默认 = `--m-bg-inset`），Still House 覆盖为 `--m-paper-warm`，用于叙事带 |
| D-6 | 规范文本 | 筛选组**保留**原生 `<details>/<summary>`；Journal sticky TOC + 阅读进度**本轮做**；字距归并 **2 档** |
| D-7 | 协议 §2.2 vs §8.4 阈值 | **以 §8.4 代码为门禁，不放宽**；文档数字对齐代码 |
| D-8 | `*2` / `sf-cartline` | `*2` 九组登记为正式变体，**不重命名**；`sf-cartline` 按协议接入购物车页与抽屉（失败回退见 B7-4） |

---

## 3. 硬约束（违反任一条 = L3 立即停止并报告）

| ID | 约束 |
|---|---|
| HC-01 | `ai/tokens.css` 是运行时真值；vendored 副本（`assets/vendor/meridian/*.css`）与 `assets_md5.txt` 必须同步闭合 |
| HC-02 | 只用语义 token；组件与页面 CSS 禁止裸色、裸时长、裸字距、裸 z-index（规则见 B2 修订后的 AGENTS.md） |
| HC-03 | 不新增任何 `!important` |
| HC-04 | `sf-*` 与 `ad-*` 互不引用；Still House `storefront.css` 禁止新增 `m-*` 规则块 |
| HC-05 | 商业主 CTA 一律近黑（`--m-primary`）；品牌绿只在品牌时刻 |
| HC-06 | 状态优先级：disabled > loading > error > success > default |
| HC-07 | WCAG 2.2 AA；移动端（≤480）触控 ≥44×44；桌面密集辅助 ≥24×24 |
| HC-08 | 不外链 Google Fonts；不损害 LCP/CLS；尊重 `prefers-reduced-motion` |
| HC-09 | 无暗黑模式；法务相关声明标 `[Pending Legal Review]` |
| HC-10 | 禁止 `git reset --hard` / `git checkout --` / `git push --force` / 跳过 hooks；未获用户逐字签字前禁止覆写 `.design-qa/expected/`；禁止调大任何像素容差或数学阈值 |
| HC-11 | 禁止新建根级 `DESIGN.md` |
| HC-12 | 禁止 commit / push / stash / 改 `package.json` 依赖 / 运行 `npx`、`npm i`、`pip` |
| HC-13 | 禁止删减 §8.4 的任何断言维度（只允许对齐选择器与排除误报，见附录 B） |
| HC-14 | 令牌、密码、cookie 不得出现在对话或报告里 |

---

## 4. 执行信封 · 缺省 · 三级停止 · 卡住规则

### 4.1 信封（范围内 / 范围外）

- **范围内**：本文件 §6 列出的文件与任务；`reports/gate-b-<date>/` 下的新文件；`ai/selfcheck/` 下的 QA 脚本与测试。
- **范围外**：其余 37 个页面的深度重构；任何新页面；任何新依赖；任何阈值；`.design-qa/expected/`（停点 3 前）；CI 工作流文件。

### 4.2 缺省（本文件未说明时的处理）

| 情况 | 缺省 |
|---|---|
| 不确定某个选择器对应哪个原型 | 查 A 报告 §4.1 路由矩阵；仍不确定 → `needs-design-decision`，不改 |
| 文件实际内容与本文件描述不符 | 以文件为准，记录差异，L2 停止该任务 |
| 某命令本机不存在 | 记录"未执行：<原因>"，不伪造 |
| 某任务需要新 token/类名/文件 | 不新增；L2 停止该任务并报告 |
| 报告文件名 | `<NAME>-$(date +%F).md` |

### 4.3 三级停止

| 级别 | 触发 | 动作 |
|---|---|---|
| **L1** | 命令非零退出但原因明确且属预期（如 B7 后 `showcase:visual --check` 对旧基线失败） | 记录后继续 |
| **L2** | old_string 不匹配；内容与描述不符；同一任务连续 3 次失败；需要视觉判断 | 停止**该任务**，标 `未完成 + 原因`，继续其他任务 |
| **L3** | 开工时工作区脏；需要写 `.design-qa/expected/`；需要改阈值/依赖；HC 违反且无法本地修复；需要任何 destructive git 操作 | **全部停止**，输出当前报告，等待用户 |

### 4.4 卡住规则

同一任务失败 3 轮 → 停止该任务，在报告写明"已尝试 1/2/3"，向用户提问："这是经典问题还是有高效解法？"，然后**继续其他独立任务**（外部阻塞 ≠ 停工）。

---

## 5. 工作方法（每条任务固定 6 步）

1. **定位**：`grep -n "<锚点>" <file>`
2. **读**：Read 该位置 ±10 行
3. **改**：Edit（old_string 来自刚读内容，唯一匹配）
4. **验**：运行该任务"完成判据"里的命令
5. **记**：把 命令 + 原始输出 追加到 `reports/gate-b-<date>/log.md`
6. **更新任务列表**：开工先建任务列表（B1-1 … B8-9），每条完成即标记；用户靠它看进度

开工第一件事：

```bash
cd "D:/AiCode/Meridian Design/showcase/dtc-storefront/still-house/reports" && D="gate-b-$(date +%F)" && mkdir -p "$D/stop2" "$D/baseline-candidate" && printf '# Gate B log %s\n' "$(date +%F)" > "$D/log.md" && echo "$D"
```

---

## 6. 任务清单

每条任务格式：**操作 → 完成判据**。完成判据必须贴输出到 `log.md`。

---

### B1 · 哲学 / 艺术方向 / 三层架构（文档）

**B1-1 Display 字体三维矩阵 → `docs/10-art-direction.md`**
- 操作：定位 `:160` 附近"display 只用于 H1 与品牌字标…"一句，替换为 附录 C-1 的矩阵表 + 下面两句：
  > display 字体只允许出现在矩阵列出的语义角色上；H3、P、SPAN、按钮、表头、数字、价格、导航一律 sans。品牌字标 `a.sf-brand` 永远允许。
- 完成判据：`grep -n "H3、P、SPAN" docs/10-art-direction.md` 命中 1 行。

**B1-2 品牌时刻分级配额 → `docs/10-art-direction.md`**
- 操作：定位 `:166-198`"七个品牌时刻 … 前台页 < 3 个即为未完成"，保留七个时刻的清单，把"< 3 个即为未完成"替换为 附录 C-2 的配额表 + 计数口径。
- 完成判据：`grep -n "< 3 个即为未完成" docs/10-art-direction.md` 命中 0 行；`grep -n "3–5" docs/10-art-direction.md` 命中 ≥1。

**B1-3 三层分离模型 + 8 条量化准则 → `docs/01-design-philosophy.md`**
- 操作：
  1. 把协议 `PROTOCOL-V2.md` L206–258（三层模型、8 原型矩阵、5 扩展配方）**逐字复制**为新节"三层分离模型（Tier 1 / Tier 2 / Tier 3）"。不改任何数字与名称。
  2. 新节"量化美学准则（8 条）"：写入 附录 C-3 的表格。
- 完成判据：`grep -c "Tier 1" docs/01-design-philosophy.md` ≥3；`grep -n "2.75\|≥80\|1.25\|≤0.03\|≤2px\|1.05" docs/01-design-philosophy.md` 命中 0 行（旧 §2.2 数字不得进入）。

---

### B2 · 领域规范（文档 + AGENTS.md）

**B2-1 卡片三分法 → `docs/02-color-system.md:145` 与 `ai/AGENTS.md:72`**
- 操作：把 `AGENTS.md:72` "Shell topology | A · Canvas+Card (always)" 改为"Shell topology | Canvas（`--m-bg-page`）+ 按卡型分层（见 docs/02 §五 卡片三分法）"；`docs/02:145` 的"前台全部页面 … Canvas+Card"改为引用三分法；`:187` 删除"透明 1px 盒模型"措辞；在 `docs/02 §五` 写入 附录 A-1。
- 完成判据：`grep -n "透明 1px 盒模型" docs/02-color-system.md` 0 行；`grep -n "商品卡（无容器）" docs/02-color-system.md` 1 行。

**B2-2 字距令牌 + tabular-nums → `docs/03-typography.md`**
- 操作：在字距/token 表追加 `--m-tracking-wide: 0.02em`、`--m-tracking-wider: 0.06em` 两行；追加规则句："数字等宽选择器：`.sf-price, [data-price], .sf-cartline__price, .sf-summary__total, .sf-summary__row .v, .sf-reviews2__score .big, [data-numeric="tabular"]`；`[data-price]` 仅对可见文本含数字的元素生效。"
- 完成判据：`grep -n "tracking-wider" docs/03-typography.md` 1 行。

**B2-3 z 阶梯 8 级 + 局部 z 规则 → `docs/04-spacing-layout-elevation.md:99-110`、`ai/AGENTS.md:51`**
- 操作：用 附录 A-2 替换 docs/04 的 6 级表；AGENTS.md:51 同步为 A-4 句子。
- 完成判据：`grep -n "sticky-cta" docs/04-spacing-layout-elevation.md` ≥1；`grep -c "raised.*10" docs/04-spacing-layout-elevation.md` = 1。

**B2-4 动效令牌 → `docs/05-motion-iconography.md`**
- 操作：在 motion token 节写入 附录 A-3。
- 完成判据：`grep -n "m-stagger-step" docs/05-motion-iconography.md` ≥1。

**B2-5 reduced-motion 口径 → `ai/AGENTS.md:102`**
- 操作：替换为 附录 A-5。
- 完成判据：`grep -n "do not add per-component overrides" ai/AGENTS.md` 0 行。

**B2-6 触控口径 → `ai/AGENTS.md:107`**
- 操作：替换为 附录 A-6。
- 完成判据：`grep -n "≥44×44" ai/AGENTS.md` ≥1。

**B2-7 验证口径 → `docs/06`、`docs/07`、`docs/08`**
- 操作：各追加一节"验证口径（v1.7.0）"，内容 = 附录 A-7。
- 完成判据：`grep -ln "Pending Legal Review" docs/06-*.md docs/07-*.md docs/08-*.md` 3 个文件。

**B2-8 开放决策 → `docs/00-open-decisions.md`**
- 操作：追加 4 条（格式仿现有条目）：O-新1 演示购物车种子改为显式触发（`[Pending Legal Review]`）；O-新2 `--m-bg-editorial` 消费 `--m-paper-warm`；O-新3 Journal sticky TOC + 阅读进度已实现（Gate B）；O-新4 `--m-card-grid-cols` / `--m-swatch-color` 仍为组件旋钮。O11 不动。
- 完成判据：`grep -c "Gate B" docs/00-open-decisions.md` ≥1。

---

### B3 · 组件契约 → `components/18-component-contracts.md`

**B3-1 `*2` 变体登记表**：写入 附录 A-8（九组）。判据：`grep -c "sf-pcard2" components/18-component-contracts.md` ≥1。

**B3-2 `sf-cartline` 契约**：写入 附录 A-9。判据：`grep -n "sf-cartline" components/18-component-contracts.md` ≥1。

**B3-3 局部 z 规则**：`:103` 的"z-index:1"改为"在 `.sf-pcard` 的 `isolation: isolate` 层叠上下文内使用 `z-index: 1`"。判据：`grep -n "isolation: isolate" components/18-component-contracts.md` ≥1。

**B3-4 HC-06 状态矩阵**：追加表头 `| 组件 | default | hover | focus-visible | active | disabled | loading | empty | error | success |`，行为：`.sf-pcard2`、`.sf-buybox2`、`.sf-cartline`、`.sf-drawer2`、`.sf-filterdrawer`、`.m-btn`、`.m-check`、`.m-stepper`、`.m-swatch`；适用格填 ✓，不适用填 —。判据：`grep -n "focus-visible" components/18-component-contracts.md` ≥1。

---

### B4 · 令牌 / 版本 / 同步

**B4-1 `ai/tokens.css`**
- 操作：
  1. `:2` 版本注释 → `v1.7.0`。
  2. 在 `--m-tracking-tightest`（`:194`）之后插入 附录 A-10 第 1 组（字距）。
  3. 在时长组（`:237-242`）之后插入第 2 组（`--m-stagger-step`、`--m-duration-shimmer`）。
  4. 在 `--m-bg-band` 定义行之后插入 `--m-bg-editorial: var(--m-bg-inset);`。
  5. 在 `--m-btn-h-cta`（`:608`）之后插入 `--m-touch-min: 2.75rem;`。
  6. 在 `--m-input-h: 2.75rem` 所在的移动端 `@media` 块（`:960` 附近）**之内**追加 附录 A-11 的覆盖行（只追加确实存在的 token 名，见 A-11 说明）。
- 判据：`grep -n "m-tracking-wide\|m-tracking-wider\|m-stagger-step\|m-duration-shimmer\|m-bg-editorial\|m-touch-min" ai/tokens.css` ≥6 行；`grep -n "v1.6.0" ai/tokens.css` 0 行。

**B4-2 `ai/tokens.json`**
- 操作：`:4` `$version` → `"1.7.0"`；按文件内 `--m-tracking-tight` 条目的格式镜像 6 个新 token（duration 类型照 `--m-duration-600` 条目）。
- 判据：`node -e "JSON.parse(require('fs').readFileSync('ai/tokens.json','utf8')); console.log('json ok')"` 输出 `json ok`；`grep -c "m-stagger-step" ai/tokens.json` ≥1。

**B4-3 `ai/tailwind-theme.css`**
- 操作：按 `--m-tracking-tight` 的镜像格式追加 6 个 token。
- 判据：`grep -c "m-bg-editorial" ai/tailwind-theme.css` ≥1。

**B4-4 版本号 → 七源 + 页脚**
- 操作：`package.json:3` `"1.7.0"`；`README.md:3` `v1.7.0 · <今天>`；`design-system.html:6,154` `v1.7.0`；`design-system.html:908` `v1.7.0`；`ai/selfcheck/acceptance.test.mjs:24-30` 断言字符串改为 `v1.7.0`，并增加对 `design-system.html` 页脚行的断言；若存在 `CHANGELOG*` 文件，追加 `## v1.7.0 — <今天>` 条目（内容 = 本文件 §2 决策表 + §6 任务标题）。
- 判据：`grep -rn "1\.6\.0\|v1\.5\.0" package.json README.md design-system.html ai/tokens.css ai/tokens.json` 0 行。

**B4-5 vendored 同步**
- 操作：
  1. `grep -rln "assets_md5" ai/ --include=*.mjs` 找同步脚本；有则运行。
  2. 无脚本则：`cp ai/tokens.css showcase/dtc-storefront/still-house/assets/vendor/meridian/tokens.css`（其余三个 vendored 文件本轮未改，不复制）；按 `assets_md5.txt` 现有行的格式重算 `md5sum` 写回该行。
- 判据：`npm run showcase:data` 退出码 0（贴 summary 行）。

**B4-6 停点 1（软）**：`git diff --stat` 贴进 `log.md`；若出现 §6 未列出的文件 → L3；否则继续。

---

### B5 · 局部契约 + 跨品牌实证

**B5-1 `DESIGN.md`**
- 操作：`:59` 行改为 `| sf-cartline（源层） | 已接入购物车页与抽屉（Gate B） | 见 components/18 §sf-cartline |`；`:110` "115" → "119"；新增节"Tier-2 实例化（Still House）"= 附录 A-12；`:3` 状态行末尾追加"；Gate B 修订 <今天>，基线待重签（停点 3）"。
- 判据：`grep -n "115 个" DESIGN.md` 0 行；`grep -n "Tier-2 实例化" DESIGN.md` 1 行。

**B5-2 `SCREEN_SPEC.md`**
- 操作：`:3` `candidate` → `approved (pending baseline re-sign, Gate B)`；`:10` → "移动端（≤480）所有可交互控件 ≥44×44；桌面密集辅助 ≥24×24"；`:26` `<768` → `<1024`；`:27` → "筛选组用原生 `<details>/<summary>`；`<summary>` 为可见触发器"；`:77` 保留（B7-6 实现）；§6 demo 明示行追加"购物车演示种子仅在 `?demo=1` 或空车态按钮触发时写入"。
- 判据：`grep -n "<768\|fieldset/legend" SCREEN_SPEC.md` 0 行。

**B5-3 `design.qa.yaml`**
- 操作：在 exceptions（或等价节）追加：`favicon_data_uri_raw_hex: 44 pages, allowed (SVG data URI cannot use var())`；追加 `demo_policy: "cart seed only with ?demo=1 or empty-cart button"`。
- 判据：`grep -n "favicon" design.qa.yaml` ≥1。

**B5-4 Archetype Beta 沙盒（Kuro / Norden Tech）**
- 操作：
  1. 新建 `reports/gate-b-<date>/beta-sandbox/`，复制 `index.html`、`shop/index.html`、`products/arden-carafe/index.html` 为 `home.html`、`shop.html`、`pdp.html`；把三文件中所有 `href="assets/`/`src="assets/` 替换为 `../../../assets/`，把 `brand-still-house.css` 的 `<link>` 改为 `brand-kuro.css`。
  2. 新建 `brand-kuro.css` = 附录 A-13。
  3. 用 `ai/selfcheck/lib/cdp.mjs`（参考 `reports/gate-a-2026-11-29/recon.mjs` 的启动与截图写法）对三页各截 1440 宽全页图到 `beta-sandbox/shots/`。
  4. 运行 B8-2 之后的量化断言（若 B8 尚未完成，则只做：Rule-3 CTA 亮度、Rule-7 卡片、Rule-0 无横向滚动，用 recon.mjs 里的同名断言函数）。
  5. 写 `beta-sandbox/EVIDENCE.md`：表格 = 页面 | 截图 | 断言结果 | 覆盖的 Tier-2 变量清单；附 `git diff --stat ai/meridian-ui.css ai/site.css` 输出（必须为空）。
  6. 验证完成后 `rm -rf reports/gate-b-<date>/beta-sandbox`（只删这个你创建的目录）。
- 判据：EVIDENCE.md 先复制到 `reports/gate-b-<date>/BETA-EVIDENCE.md` 再删沙盒；`git diff --stat ai/meridian-ui.css ai/site.css` 为空。

---

### B6 · 源层 CSS → vendored 同步 → Still House CSS

**B6-1 `ai/site.css:670-675`**：`.rv-1…6` 的 `animation-delay` 改为 附录 A-14。判据：`grep -n "animation-delay: [0-9]" ai/site.css` 0 行。

**B6-2 `ai/meridian-ui.css` 移动端热区**
- 操作：定位 `.m-tool--square`、`.m-chip`、`.m-tab` 的高度/宽度声明。若它们引用 token（如 `--m-tool-size`、`--m-chip-h`、`--m-tab-h`），在 tokens.css 的移动端块加覆盖；若是字面值，则在 meridian-ui.css 文件末尾追加 附录 A-15（只包含字面值的那几个）。
- 判据：B8-4 的 `[mobile-floor]` 对 `design-system.html` 0 违规（若该页不含这些控件则记 n/a）。

**B6-3 vendored 同步**：同 B4-5（本次复制 `meridian-ui.css`、`site.css`）。判据：`npm run showcase:data` 0。

**B6-4 `storefront.css` 字距 9 处**（`:42, 149, 187, 776, 870, 982, 1278, 1296, 1304`）
- 映射：`0.02em` → `var(--m-tracking-wide)`；`0.04em / 0.06em / 0.08em / 0.1em` → `var(--m-tracking-wider)`。
- 每处替换前记录 `(行号, 旧值, 新值)` 到 `log.md`。
- 判据：`grep -nE "letter-spacing:\s*\.?[0-9.]+em" assets/css/storefront.css` 0 行。

**B6-5 `storefront.css:194-195`**：`20ms` → `calc(var(--m-stagger-step) / 3)`，`40ms` → `calc(var(--m-stagger-step) / 1.5)`。判据：`grep -n "animation-delay: [0-9]" assets/css/storefront.css` 0 行。

**B6-6 `storefront.css:565`**：`calc(var(--m-duration-600) * 2.5)` → `var(--m-duration-shimmer)`。判据：`grep -n "2.5)" assets/css/storefront.css` 0 行。

**B6-7 `storefront.css:800-804` 玻璃回退**：在该规则之后追加 附录 A-16。判据：`grep -n "@supports not" assets/css/storefront.css` ≥1。

**B6-8 `.sf-pcard2`（`:308`）**：追加 `isolation: isolate;`。判据：`grep -n "isolation: isolate" assets/css/storefront.css` 1 行。

**B6-9 桌面隐藏筛选抽屉**：在 `.sf-filterdrawer { position: fixed; … }`（`:540-543`）规则块之后追加：
```css
@media (min-width: 1024px) {
  .sf-filterdrawer { display: none; }
}
```
判据：`grep -n "min-width: 1024px" assets/css/storefront.css` ≥1；不得出现 `!important`（`grep -c "!important" assets/css/storefront.css` 与 HEAD 相同：`git show HEAD:showcase/dtc-storefront/still-house/assets/css/storefront.css | grep -c "!important"`）。

**B6-10 Display 字体收敛**（`storefront.css` 中 `var(--m-font-display)` 的消费点：`:385-386, 401-402, 422-424, 527-529, 649, 847`）
- 操作：
  1. `grep -n "m-font-display" assets/css/storefront.css` 列出全部选择器。
  2. 对每个选择器，`grep -rn "<class片段>" --include=*.html` 找它作用的标签与页面。
  3. 按附录 C-1 判定：**保留** = 作用于 `h1`、`a.sf-brand`、Homepage 的 ≤2 个叙事 `h2`、Journal 的 `h1/h2/pull-quote`、Cart/Utility 的 `h1`；**改 sans** = 其余全部（`var(--m-font-display)` → `var(--m-font-sans)`）。
  4. 先把判定表（选择器 | 标签 | 页面 | 保留/改）写进 `log.md`，再改。
  5. `.sf-reviews2__score .big`（`:649`）改 sans 并追加 `font-variant-numeric: tabular-nums;`。
- 判据：B8-2 的 `display-font-usage` 断言（附录 Q-3）在 7 个代表页 0 违规。

**B6-11 PDP 正文宽度**：定位 PDP 详情段容器（`products/arden-carafe/index.html` 中 920px 宽的 `p` 的父容器类名，recon 数据 `recon.json → pages[pdp@1440].assertions.aligned` 可查），给该容器追加 `max-inline-size: 72ch;`。判据：B8-2 Rule-2 Measure 在 pdp@1440 通过。

**B6-12 叙事带换暖纸（D-5）**：`brand-still-house.css` 在 `:40-42` 之后追加 `--m-bg-editorial: var(--m-paper-warm);`；`storefront.css` 中 PDP `.sf-band` 与首页品牌叙事带的 `background` 改为 `var(--m-bg-editorial)`（先 grep 确认它们当前用 `--m-bg-inset`；不是则记录并跳过）。判据：`grep -rn "m-bg-editorial" assets/css/` ≥2 行。

---

### B7 · 七个代表页 + 连带机械改动

**B7-1 关闭态图层初始 `hidden inert`（45 页含购物车抽屉与 4 个 PLP 筛选抽屉 + 11 个 PDP lightbox）**
- 操作：
  1. 新建 `reports/gate-b-<date>/apply-hidden-inert.mjs` = 附录 A-17。先改 `lightbox` 规则的类名为 `products/arden-carafe/index.html:452` 的实际类名。
  2. `node reports/gate-b-<date>/apply-hidden-inert.mjs`（dry-run）→ 预期计数（HEAD `3d6af2f` 实测）：`cart-drawer 45`、`filter-drawer 4`、`lightbox 11`。计数与你的 dry-run 不符 → L2。
  3. `--apply`；然后 `git diff --stat` 与属性纯度检查：
     ```bash
     git diff -U0 -- 'showcase/dtc-storefront/still-house/**/*.html' | grep -E '^[+-][^+-]' | grep -vE 'hidden|inert' | wc -l
     ```
     必须为 0。
- 判据：以上计数 + 纯度检查输出贴 `log.md`。

**B7-2 触发器 ARIA**
- 4 个 PLP（`shop/index.html`、`shop/lighting`、`shop/tableware`、`shop/textiles`）：抽屉 `<div class="sf-filterdrawer" …>` 加 `id="filter-drawer"`；`.sf-facets-mobile` 触发按钮（`shop/index.html:221` 同款）加 `aria-expanded="false" aria-controls="filter-drawer"`。
- 购物车触发器（`shop/index.html:52-53` 同款，45 页）：若抽屉有 `id`，加 `aria-expanded="false" aria-controls="<该 id>"`；抽屉无 `id` → 先给它 `id="cart-drawer"`（脚本化，计数 45）。
- 搜索工具（`index.html:48` 同款）：加 `aria-expanded="false" aria-controls="<搜索面板 id>"`。
- 判据：`grep -c 'aria-controls="filter-drawer"' shop/index.html` ≥1；脚本计数输出贴 log。

**B7-3 `assets/js/site.js`**
- `openLayer`（`:461-464`）：`root.hidden = false;` 之后加 `root.inert = false;`
- `closeLayer`（`:483-489`）：`root.hidden = true;` 之前加 `root.inert = true;`
- 筛选打开/关闭处（`:1285-1294`）：打开时 `trigger.setAttribute("aria-expanded","true")`，关闭时 `"false"`（若已存在则不重复）。
- 演示种子（`:181-188`）→ 附录 A-18。
- 空车态按钮：在抽屉与购物车页的空态标记中加 `<button type="button" class="m-btn m-btn--secondary" data-demo-cart>Load demo cart</button>` 与一行可见说明 `<p class="sf-small">Demo data — not a real order.</p>`；JS 委托：`document.addEventListener("click", (e) => { if (e.target.closest("[data-demo-cart]")) { seedDemoCart(); } });`。
- 判据：`node --check assets/js/site.js` 0；`grep -n "inert" assets/js/site.js` ≥2；`grep -n "demo" assets/js/site.js` 中不再出现无条件写入。

**B7-4 购物车页接入 `sf-cartline`（D-8）**
- 操作：
  1. 读 `ai/site.css:438-452` 与 `design-system.html` 中 `sf-cartline` 标记（`grep -n "sf-cartline" design-system.html`）。
  2. 以该标记为结构模板，改写 `cart/index.html` 的行模板与 `site.js` 中渲染购物车行的函数（grep `sf-line` 找到）：缩略图 96px 4:5、名称/变体、`.m-stepper`（复用 `meridian-ui.css:211` 的结构）、`.sf-cartline__price`（tabular）、移除按钮（可达名称 "Remove <name>"，移动端 ≥44）。
  3. 抽屉（`.sf-drawer2` 内）的行同样改用 `sf-cartline`。
  4. 运行 `npm run showcase:behavior`；**3 轮不绿 → 回滚**（`git show HEAD:showcase/dtc-storefront/still-house/cart/index.html > …/cart/index.html`，`site.js` 用 Edit 反向还原），标"未完成 + 原因"。
- 判据：`showcase:behavior` 0；`grep -c "sf-line" cart/index.html` 0。

**B7-5 PDP**：lightbox 已由 B7-1 处理；`.sf-gallery2__zoom` 加 `min-width/min-height: var(--m-touch-min)`（移动端块）；步进器裸按钮改 `.m-stepper` 结构。判据：B8-2 Rule-8 在 pdp@375 0 违规。

**B7-6 Journal（`journal/imperfect-glaze/index.html`）**：H3/P 改 sans（B6-10 已覆盖 CSS；核对 HTML 无内联 display）；sticky TOC + 阅读进度 = 附录 A-19。判据：1440 下 `position: sticky` 对 `.sf-toc` 生效（CDP 读 computed style 贴 log）。

**B7-7 Utility（`legal/terms/index.html`）**：核对 H2/P 已 sans；页内法务声明若无 `[Pending Legal Review]` 标注 → 加（仅当文案属"已验证/保证/合规"类声明；否则不加）。

**B7-8 PLP 控件原语化**：色板裸按钮 → `.m-swatch` 结构（`meridian-ui.css:500`）；复选框 → `.m-check`（`:176-178`）；`<select data-sort>` 与市场 select 若存在 `m-select` 外观类则套用，否则记录"无原语，保留"；`.sf-clearall` 移动端 `min-height: var(--m-touch-min)`。判据：B8-2 Rule-8 在 shop@375 0 违规。

**B7-9 Checkout**：Apply 按钮（`.m-btn--secondary`）移动端 ≥44（通过 B4 的 `--m-btn-h-sm`/尺寸覆盖自动生效；不生效则给该按钮加 `m-btn--md`）。判据：Rule-8 在 checkout@375 0 违规。

**B7-10 停点 2（软）**：对 7 个代表页 × [375, 768, 1440] 用 `showcase-visual.mjs`（不加 `--check`，或直接复用其截图逻辑）产出 before（HEAD 版：`git stash` 禁止 → 改用 `git worktree add reports/gate-b-<date>/head-tree HEAD`，截完 `git worktree remove`）/after/diff 到 `stop2/`。写 `stop2/SUMMARY.md`：页面 | 视口 | 差异% | 主要变化（从 §6 任务推导，不做审美评价）。继续。

---

### B8 · QA 与文档

**B8-1 `design.qa.yaml` 成为视觉门禁唯一配置源（CF-07）**
- 新建 `ai/selfcheck/lib/qa-yaml.mjs` = 附录 E；新建 `ai/selfcheck/qa-yaml.test.mjs`：解析真实 `design.qa.yaml`，断言（键路径已核实）：`cfg.visual.routes.length === 10`、`cfg.visual.viewports` deepEqual `[375,768,1440]`、`cfg.visual.threshold_ratio === 0.001`、`cfg.visual.tolerance_channel === 12`、`cfg.visual.masks` deepEqual `["[data-mask]",".sf-delivery","[data-delivery]"]`。
- `showcase-visual.mjs:25-27` 改为：`VIEWPORTS = cfg.visual.viewports`、`THRESHOLD = cfg.visual.threshold_ratio`、`PAGES = cfg.visual.routes`、`tolerance = cfg.visual.tolerance_channel`、遮罩 = `cfg.visual.masks`（CLI 参数仍可覆盖，仅调试用）。注意 YAML 的 routes 列表与脚本硬编码列表若有差异，**以 YAML 为准**并把差异写进 log。
- 判据：`npm test` 0；`node ai/selfcheck/showcase-visual.mjs --help`（或 dry-run）打印的 pages/viewports 与 YAML 一致。

**B8-2 植入 §8.4 量化断言（CF-09 / CF-13 / CF-16）**
- 新建 `ai/selfcheck/lib/quantified-aesthetic.mjs`：把 `PROTOCOL-V2.md` L402–722 的函数**逐字复制**；然后只做附录 B 的选择器对齐与 D-3 的 display 矩阵断言。
- `showcase-visual.mjs` 在每次截图后调用；失败项写入报告 JSON 的 `quantified` 字段；本地 `--check` 任一失败 → 退出码非 0；CI 模式沿用现有 reportOnly 开关。
- **禁止**：删除任何 Rule；改任何数字；把 fail 改 warn。
- 判据：对 7 个代表页 × 3 视口运行，输出表：页面 | 视口 | Rule | 结果。预期全部 PASS，除：Rule-4 n/a 项显式列出。

**B8-3 新增运行时断言 → `showcase-behavior.mjs`**
- 关闭图层不可聚焦/不可绘制（附录 Q-1）+ Tab 步进（移植 `reports/gate-a-2026-11-29/recon.mjs` 的 `cf09.tabWalk`）+ 粘性面遮挡（附录 Q-2）。
- 判据：`npm run showcase:behavior` 0，并贴新增断言的通过行。

**B8-4 `[mobile-floor]` 扩展 → `runtime-a11y.mjs`**：≤480 视口下所有 `button, a[href], input, select, [role=button], [data-touch-target]` ≥44×44（行内文本链接除外：`a` 且无 `class` 含 `btn`/`button` 且 `display: inline`）。
- 判据：`npm run showcase:a11y:all` 0。

**B8-5 状态矩阵（CF-08）**
- `design.qa.yaml` 追加 `states:` 节（7 页 × 适用态，含触发动作描述）。`showcase-visual.mjs` 若已支持 state 字段则接入；**若 2 小时内不能完成截图接入，降级**为：登记状态清单 + 与 `showcase-behavior.mjs` 已覆盖断言的映射表，并在报告明确"状态截图：未实现"。
- 判据：报告里有明确的 已实现 / 降级 二选一记录。

**B8-6 `README.md`（CF-10）**
- 操作：`:41-43` 改为描述 vendored 字节副本；新增节"令牌同步与门禁"，内容 = 附录 A-20。
- 判据：`grep -n "verify:showcase" README.md` ≥1；`grep -n "独立调色板" README.md` 0 行。

**B8-7 运行 §8.1 全部命令**（逐条、不并行、记录 `${PIPESTATUS[0]}`）：
`npm run lint`、`npm run verify`、`npm run showcase:lint`、`npm run showcase:static`、`npm run showcase:data`、`npm run showcase:a11y`、`npm run showcase:a11y:all`、`npm run showcase:behavior`、`npm run showcase:perf`、`npm run showcase:visual -- --check`、`npm run verify:showcase`。
- 预期：`showcase:visual -- --check` 与 `verify:showcase` 在重签前**必然失败**（30 张基线变化）→ L1 记录，不得通过遮罩/阈值"修复"。
- 判据：11 条命令的退出码表。

**B8-8 §8.3 覆盖**
- 200% 缩放：以 720px 视口加载 1440 设计的页面，Rule-0 无横向滚动 + 主 CTA 可见。
- de-DE / fr-FR：若仓库有 locale 切换机制（grep `data-i18n\|lang=` in site.js），用 +35% / +20% 膨胀串跑 Rule-0；无机制 → 记录"未执行：无机制"。
- `showcase:perf` 输出贴 log。
- 判据：三小项各有 输出 或 "未执行：<原因>"。

**B8-9 基线重签 —— 停点 3（硬停止）**
- 操作（只做到"候选"为止）：
  1. `node ai/selfcheck/showcase-visual.mjs`（无 `--check`，输出到 `.design-qa/actual/`）→ 把 30 张复制到 `reports/gate-b-<date>/baseline-candidate/win32/`。
  2. 对每张候选 vs 现有 `expected/win32/` 做 `diffPNG`（复用 `showcase-visual.mjs:163` 的函数）→ 差异% 表。
  3. `sha256sum baseline-candidate/win32/*.png > baseline-candidate/win32.sha256`。
  4. 在报告写"重签申请"：候选清单 + 差异表 + sha256 + 待签字文本模板：
     > 我批准 Still House 视觉基线 win32 v4（sha256 清单：baseline-candidate/win32.sha256，日期 <日期>），旧基线 v3 归档至 `screenshots/approved-v3/`。
  5. **停止，等待用户逐字回复签字。**
- 签字后才允许：归档旧图 → 复制候选到 `.design-qa/expected/win32/` → 更新 `design.qa.yaml:9` 与 `DESIGN.md:3/:112` → 重跑 `showcase:visual -- --check` 必须 0。
- linux v3：本地不可产出 → 报告"待 Linux 环境"，不伪造。

---

## 7. 验证命令与退出码规则

```bash
cd "D:/AiCode/Meridian Design"
npm run <script> 2>&1 | tee -a "showcase/dtc-storefront/still-house/reports/gate-b-$(date +%F)/log-${name}.txt"; echo "exit=${PIPESTATUS[0]}"
```

- `verify` 已包含 `lint + a11y + behavior + ax + i18n + l10n`；`verify:showcase` 包含 7 条 showcase 命令——任一失败会跳过后续，**skipped ≠ pass**，必须逐条单跑补齐。
- 不修改任何脚本的阈值/容差。

---

## 8. 报告模板 → `reports/gate-b-<date>/GATE-B-REPORT-<date>.md`

```
# Gate B 执行报告 · <date>
## 0 结论（三行：完成 / 未完成 / 待用户）
## 1 环境与开工复检（HEAD、git status 原文）
## 2 决策表执行情况（D-1…D-8：已执行 / 部分 / 未执行 + 原因）
## 3 任务矩阵
| 任务 | 状态 | 证据（命令 → 关键输出） | 备注 |
（B1-1 … B8-9 逐条）
## 4 §8.1 命令退出码表（11 行）
## 5 §8.2 状态矩阵 / §8.3 覆盖（已执行 / 降级 / 未执行）
## 6 停点记录（停点 1/2 的 diff 摘要；停点 3 的重签申请）
## 7 needs-design-decision 清单
## 8 未验证项（Safari/Firefox/读屏器/linux 基线 …）
## 9 工作区终态（git status --short / git diff --stat 原文）
```

追加报告前先备份（`cp X X.bak-<time>`）；新发现用独立编号附录，不改原统计。

---

## 9. 自检清单（每次声称"完成"前逐条打勾，贴在报告末尾）

- [ ] 每条完成项都有命令 + 原始输出
- [ ] 没有新增 `!important`（`git diff | grep -c "^+.*!important"` = 0）
- [ ] 没有改任何阈值、容差、Rule 数量
- [ ] 没有新建根级 `DESIGN.md`
- [ ] 没有安装依赖、没有 `npx`
- [ ] `.design-qa/expected/` 未被写入（停点 3 前）
- [ ] `git status --short` 只含 §6 列出的文件 + `reports/gate-b-<date>/`
- [ ] vendored 与 `assets_md5.txt` 同步（`showcase:data` 0）
- [ ] 版本号七源 + 页脚一致
- [ ] 报告三栏（已执行 / 未执行 / 跳过）齐全
- [ ] 所有 `needs-design-decision` 已列在 §7
- [ ] 没有 commit / push / stash / reset / checkout --

---

## 附录 A · 精确文本与代码块

### A-1 卡片三分法（写入 docs/02 §五）

| 卡型 | 底色 | 边框 | 阴影 | 用于 |
|---|---|---|---|---|
| 商品卡（无容器） | 透明 | 无 | 无 | PLP / 搜索 / 推荐商品卡 `.sf-pcard*` |
| 编辑卡 | 透明 | 仅横向 hairline 分隔线 | 无 | Journal 卡、品牌叙事卡 |
| 工具 / 交易卡 | `--m-bg-surface` | 1px `--m-border` | e0 | 账户信息块、订单卡、摘要卡 `.sf-summary-card` |

规则句：前台页面骨架 = 画布（`--m-bg-page`）；商品卡不带容器；不得同时使用"底色差 + 弱阴影"双信号。

### A-2 z 阶梯（8 级；写入 docs/04 §四；token 名以 `ai/tokens.css:248-255` 为准）

| 层 | 值 | 用途 |
|---|---|---|
| raised | 10 | 局部悬浮（sticky 表头、卡片内浮层） |
| nav | 100 | 顶栏 / 侧栏 |
| cover | 200 | 全屏遮盖层（PDP 画廊等） |
| sticky-cta | 250 | 吸底购买条 / 支付条 |
| drawer | 300 | 购物车抽屉、筛选抽屉 |
| modal | 400 | 模态、命令面板 |
| toast | 500 | 通知 |
| tooltip | 600 | 气泡 |

嵌套规则不变；自造数值 = 校验失败。

### A-3 动效令牌（写入 docs/05）

| Token | 值 | 用途 | 反例 |
|---|---|---|---|
| `--m-stagger-step` | 60ms | 入场阶梯步长；`.rv-N { animation-delay: calc(var(--m-stagger-step) * N) }` | 交互反馈（应用 `--m-duration-150`） |
| `--m-duration-shimmer` | 1500ms | 骨架 shimmer 周期 | 任何入场动效 |

### A-4 `ai/AGENTS.md:51` 替换句

> z-index 只允许取 `--m-z-*` token；仅在已建立 `isolation: isolate` 的局部层叠上下文（如 `.sf-pcard` 内部）内允许 `0 / 1 / -1`。自造数值 = 校验失败。

### A-5 `ai/AGENTS.md:102` 替换句

> `prefers-reduced-motion` 由 tokens.css 全局降级；不得用 per-component override 放宽全局降级；组合层自有 keyframes（如 `.rv-*`）必须自带 reduced-motion 守卫（见 `:87`）。

### A-6 `ai/AGENTS.md:107` 替换句

> 触控尺寸：移动端（≤480px）所有可交互控件 ≥44×44px（含商品卡 CTA、头部工具、色板、复选框、Tab、移除链接）；桌面密集辅助控件 ≥24×24px（WCAG 2.5.8）；相邻主操作间距 ≥8px。行内文本链接不受 44 约束。

### A-7 验证口径（写入 docs/06、07、08）

- 320px 视口无横向滚动（Rule-0）。
- 200% 文本缩放：以 720px 视口模拟 1440 设计稿 @200%，无横向滚动且主 CTA 可达。
- 文案膨胀：de-DE +35%、fr-FR +20% 膨胀串下 Rule-0 成立；按钮文案不截断。
- 所有法务相关声明（已验证购买、保证、合规、库存/折扣表述）标 `[Pending Legal Review]`，未过审不得出厂。

### A-8 `*2` 变体登记表（写入 components/18）

| 变体 | 源件 | 差异性质 | 状态矩阵归属 |
|---|---|---|---|
| `sf-pcard2` | `sf-pcard` | BEM 媒体层 + 第二图 hover + 行内 quick-add；容器查询无容器形态 | ProductCard |
| `sf-buybox2` | `sf-buybox` | PDP 粘性栏 + 评分入口 + 变体组 | BuyBox |
| `sf-gallery2` | `sf-gallery` | 5.5rem 缩略图列 + 缩放按钮 | Gallery |
| `sf-sticky-atc2` | `sf-sticky-atc` | 缩略图 + 价格行 | StickyATC |
| `sf-reviews2` | `sf-reviews` | 17rem 评分栏 | Reviews |
| `sf-trustline2` | `sf-trustline` | 单行三承诺 | TrustLine |
| `sf-drawer2` / `sf-confirm2` | `sf-drawer` / `sf-confirm` | 页面编排 | Drawer / Confirm |
| `sf-post2` / `sf-pagehead2` / `sf-toolbar2` | 无源件 | 编辑化版式，品牌形态 | Editorial 专用 |

判定口径：`*2` = 品牌第二形态，状态与可达性契约与源件相同。

### A-9 `sf-cartline` 契约（写入 components/18）

- 结构：`.sf-cartline` > `.sf-cartline__media`（96px，4:5，`--m-radius-md`）+ `.sf-cartline__body`（名称 `--m-fg`、变体 `--m-fg-muted`）+ `.m-stepper`（移动端 ≥44）+ `.sf-cartline__price`（`tabular-nums`）+ `.sf-cartline__rm`（可达名称 "Remove <name>"，移动端 ≥44）。
- 分隔：行间 1px `--m-border`；无底色、无阴影。
- 状态：default / hover（仅 rm 链接）/ focus-visible（外环 `--m-border-focus`）/ disabled（步进器到边界）/ empty（空态插画 240×160 + "Load demo cart" 按钮）/ error（数量无效时就地说明）。
- 接入：`cart/index.html` 与全站购物车抽屉；`design-system.html` 样张保留。

### A-10 `ai/tokens.css` 新增

```css
  --m-tracking-wide: 0.02em;
  --m-tracking-wider: 0.06em;
```
```css
  --m-stagger-step: 60ms;
  --m-duration-shimmer: 1500ms;
```
```css
  --m-bg-editorial: var(--m-bg-inset);
```
```css
  --m-touch-min: 2.75rem;
```

### A-11 移动端覆盖（追加到 `--m-input-h: 2.75rem` 所在的 `@media (max-width: …)` 块内）

```css
    --m-btn-h-sm: var(--m-touch-min);
```
说明：先 `grep -n "tool\|chip\|tab" ai/tokens.css` 找 `.m-tool--square` / `.m-chip` / `.m-tab` 高度所用的 token 名；存在哪个就追加哪个 `: var(--m-touch-min);`；都不存在则不在 tokens.css 加，改走 B6-2 的 meridian-ui.css 路径。

### A-12 Tier-2 实例化（写入 Still House DESIGN.md）

| Tier-2 轴 | Still House 取值 | 落点 |
|---|---|---|
| 字体性格 | 衬线 display（Fraunces）+ Inter | `--m-font-display` |
| 表面色温 | 暖纸 `#F7F4EE` | `--m-bg-editorial`（叙事带） |
| 圆角 | 默认 8 | `--m-radius` |
| 动效性格 | 默认 | `--m-duration-*` |
| 密度 | 默认 | `--m-space-*` |
| 品牌色 | 松绿 / 陶土 / 燕麦 / 墨 | `brand-still-house.css:20-26`（唯一裸色槽） |

### A-13 `brand-kuro.css`（沙盒专用；Archetype Beta "Kuro / Norden Tech"）

```css
:root {
  --m-bg-page: #F4F5F7;
  --m-bg-surface: #FFFFFF;
  --m-bg-inset: #ECEEF1;
  --m-fg: #111318;
  --m-fg-muted: #5A5F6A;
  --m-border: #D6D9DE;
  --m-border-strong: #111318;
  --m-primary: #111318;
  --m-primary-fg: #FFFFFF;
  --m-radius: 0px;
  --m-font-display: "Inter Variable", system-ui, sans-serif;
}
.beta-accent { color: #0047E1; }
.beta-accent-2 { color: #F5B400; }
```
说明：CTA 保持近黑（HC-05）；cobalt / amber 仅用于沙盒页面的品牌时刻元素（给 1–2 处标题加 `beta-accent`）。不得改 `meridian-ui.css` / `site.css`。

### A-14 `ai/site.css` `.rv-*`

```css
.rv-1 { animation-delay: calc(var(--m-stagger-step) * 1); }
.rv-2 { animation-delay: calc(var(--m-stagger-step) * 2); }
.rv-3 { animation-delay: calc(var(--m-stagger-step) * 3); }
.rv-4 { animation-delay: calc(var(--m-stagger-step) * 4); }
.rv-5 { animation-delay: calc(var(--m-stagger-step) * 5); }
.rv-6 { animation-delay: calc(var(--m-stagger-step) * 6); }
```
（保留原有选择器列表顺序与 reduced-motion 守卫 `:677-682` 不动。）

### A-15 `ai/meridian-ui.css` 末尾（仅对字面值高度的类）

```css
@media (max-width: 480px) {
  .m-tool--square,
  .m-chip,
  .m-tab { min-height: var(--m-touch-min); }
  .m-tool--square { min-width: var(--m-touch-min); }
}
```

### A-16 `storefront.css` 玻璃回退（紧随 `.sf-copaybar` 的 backdrop-filter 规则之后）

```css
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .sf-copaybar { background: var(--m-bg-chrome); backdrop-filter: none; -webkit-backdrop-filter: none; }
}
@media (prefers-reduced-transparency: reduce) {
  .sf-copaybar { background: var(--m-bg-chrome); backdrop-filter: none; -webkit-backdrop-filter: none; }
}
```
（`--m-bg-chrome` 若不存在 → 用 `--m-bg-surface`，并记录。）

### A-17 `apply-hidden-inert.mjs`

```js
import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
const ROOT = "showcase/dtc-storefront/still-house";
const APPLY = process.argv.includes("--apply");
const SKIP = new Set(["reports", ".design-qa", "node_modules", "assets"]);
const rules = [
  { name: "cart-drawer",   re: /(<aside[^>]*class="[^"]*\bsf-drawer2\b[^"]*")(?![^>]*\shidden=)/g, add: ' hidden inert' },
  { name: "filter-drawer", re: /(<div[^>]*class="[^"]*\bsf-filterdrawer\b[^"]*")(?![^>]*\shidden=)/g, add: ' hidden inert' },
  { name: "lightbox",      re: /(<div[^>]*class="[^"]*\bsf-lightbox\b[^"]*")(?![^>]*\shidden=)/g, add: ' hidden inert aria-hidden="true"' },
];
function walk(dir, out = []) {
  for (const n of readdirSync(dir)) {
    if (SKIP.has(n)) continue;
    const p = join(dir, n);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (n.endsWith(".html")) out.push(p);
  }
  return out;
}
const counts = Object.fromEntries(rules.map((r) => [r.name, 0]));
for (const file of walk(ROOT)) {
  const src = readFileSync(file, "utf8");
  let next = src;
  for (const r of rules) {
    next = next.replace(r.re, (m) => { counts[r.name] += 1; console.log(`${r.name}: ${file}`); return m + r.add; });
  }
  if (APPLY && next !== src) writeFileSync(file, next);
}
console.log(JSON.stringify(counts), APPLY ? "APPLIED" : "DRY-RUN");
```
注意：`lightbox` 规则里的类名 `sf-lightbox` 必须替换为 `products/arden-carafe/index.html:452` 的实际类名。

### A-18 `site.js` 演示种子改写（替换 `:181-188`）

```js
let cart = readCart();
function seedDemoCart() {
  cart = [ /* 原 :185-187 的数组字面量原样搬入 */ ];
  writeCart(cart);
  renderCartUI();
}
if ((!cart || !cart.length) && new URLSearchParams(location.search).get("demo") === "1") {
  seedDemoCart();
}
```
空车态按钮委托：
```js
document.addEventListener("click", (e) => {
  if (e.target.closest("[data-demo-cart]")) seedDemoCart();
});
```

### A-19 Journal sticky TOC + 阅读进度

HTML（`journal/imperfect-glaze/index.html`，`<body>` 开头）：
```html
<div class="sf-progress" aria-hidden="true"></div>
```
CSS（storefront.css Journal 节）：
```css
.sf-progress { position: fixed; inset-block-start: 0; inset-inline: 0; block-size: var(--m-space-05); z-index: var(--m-z-nav); background: var(--m-primary); transform: scaleX(var(--m-read-progress, 0)); transform-origin: left center; }
@media (min-width: 1024px) { .sf-toc { position: sticky; inset-block-start: <header 高度对应的 token 或测得值>px; } }
```
`<header 高度>`：用 CDP 在 1440 下读 `document.querySelector(".sf-header").getBoundingClientRect().height`；若 tokens.css 有 header 高度 token 则用它，否则记 `needs-design-decision` 并先用 `var(--m-space-6)` 占位（在报告标注）。
JS（site.js 末尾）：
```js
const readBar = document.querySelector(".sf-progress");
if (readBar) {
  const update = () => {
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    readBar.style.setProperty("--m-read-progress", max > 0 ? String(Math.min(1, h.scrollTop / max)) : "0");
  };
  addEventListener("scroll", () => requestAnimationFrame(update), { passive: true });
  update();
}
```

### A-20 README 新节"令牌同步与门禁"

- Still House 通过 `assets/vendor/meridian/{tokens,brand-tokens,meridian-ui,site}.css` 消费系统层（字节副本），`assets_md5.txt` 为闭合集，`npm run showcase:data` 守卫。
- 门禁：`npm run verify:showcase`（lint → static → data → a11y → visual → behavior → perf）；视觉基线分平台签名（`.design-qa/expected/{win32,linux}`），CI 为 report-only；本地 `--check` 阻塞。
- 修改 `ai/*.css` 后必须同步 vendored 并更新 md5。

---

## 附录 B · §8.4 选择器对齐表（唯一允许的"对齐"；维度与数字不变）

| 协议选择器 / 逻辑 | Still House 实际 | 对齐后 |
|---|---|---|
| `.sf-filter-drawer, [data-component="filter-drawer"], #filter-drawer` | `.sf-filterdrawer[data-filterdrawer]` | 追加 `.sf-filterdrawer` |
| `.sf-product-card, [data-component="product-card"]` | `.sf-pcard2` | 追加 `.sf-pcard2` |
| `.sf-btn--primary, [data-cta="primary"], button[type="submit"].sf-btn, .sf-buybox__submit` | `.m-btn--cta[data-add]`、`.m-btn--primary` | 追加 `.m-btn--cta, .m-btn--primary` |
| `.sf-qty-btn` | `.m-stepper button`、`[data-qty]` | 追加两者 |
| `.sf-price, [data-price], .sf-cartline__price, .sf-summary__total, [data-numeric="tabular"]` | `button[data-price]` 是 JS 钩子；`.sf-summary__row .v` | `[data-price]` 仅当可见文本含数字；追加 `.sf-summary__row .v`、`.sf-reviews2__score .big` |
| `main h1, .sf-hero__title, [data-role="primary-headline"]` | `h1.sf-sr`（checkout） | `isVisible` 排除 sr-only（1×1 / clip / `.sf-sr`） |
| `article p, .sf-prose p, …` | 命中 `p.sf-eyebrow` 等 | 限定正文容器，排除 `.sf-eyebrow, .sf-lead, .sf-meta, .sf-small` |
| `main > section, .sf-section, [data-section]` | `.sf-section`、`.sf-hero-bleed`、`.sf-newsletter` | 以 `.sf-section` 为主；<2 个区块 → 显式 `n/a` |
| `.sf-grid--asymmetric, [data-grid="asymmetric"], .sf-editorial-split` | `.sf-hero-bleed`、`.sf-catsplit`、`.sf-journalrail`、`.sf-pdp2` | 给四个容器加 `data-grid="asymmetric"` |
| `--font-display` | `--m-font-display` | 改名 |
| `break`（首个违规即停） | — | 收集全部违规再抛出 |

---

## 附录 C · 矩阵与数字

### C-1 Display 字体三维矩阵（语义角色 × 页面原型 × 频次）

| 原型 | 允许 `--m-font-display` 的元素 | 上限（不含字标） |
|---|---|---|
| Homepage | H1；叙事 H2 | H2 ≤ 2 |
| PLP / Search | H1 | 0 |
| PDP | H1 | 0（评分数字 sans + tabular） |
| Cart | H1（display-sm） | 0 |
| Checkout | 无 | 0 |
| Journal / Editorial | H1；H2；引言（pull-quote） | 仅这三类 |
| Utility（Account / Service / Legal） | H1（display-sm） | 0 |
| 全部 | 字标 `a.sf-brand` | 永远允许 |

禁止：H3、P、SPAN、按钮、表头、数字、价格、导航。

### C-2 品牌时刻分级配额

| 原型 | 页面主体内品牌色出现次数（不含字标） |
|---|---|
| Homepage | 3–5 |
| Journal / Editorial | 2–4 |
| PLP / PDP / Search | 1–2 |
| Cart / Checkout / Utility / Legal | 0–1 |

计数口径：计算样式颜色（color / background-color / border-color）等于 `brand-still-house.css:20-26` 任一色值的可见元素；同一容器与其子元素计 1 次；`.sf-announce` 计 1 次。结账页宣告条若导致超 1 → `needs-design-decision`，不自行删除。

### C-3 八条量化准则（数字 = 协议 §8.4 代码，不得改）

| # | 规则 | 桌面 | 移动 | 例外 |
|---|---|---|---|---|
| 0 | 无横向滚动 | 所有视口 | | |
| 1 | H1 / 正文字号比 | ≥2.25（Homepage、Journal ≥2.5） | ≥1.75 | Checkout 不检 |
| 2 | H1 行高 ≤1.28；`text-wrap: balance`；正文容器 ≤780px；数字选择器 `tabular-nums` | | | sr-only 不检 |
| 3 | CTA 底色相对亮度 ≤0.12 或 ≥0.85；alpha ≥0.9 | | | |
| 4 | 第二真实区块 padding-top | ≥72 | ≥44 | <2 区块 → n/a |
| 5 | 非对称网格比例 ≥1.2 | | | |
| 6 | 画幅比例 0.8 / 0.75（±0.04）；同行卡底边对齐 ≤2.5px | | | |
| 7 | 商品卡底色 alpha ≤0.01；上/右边框宽 0；无阴影 | | | |
| 8 | 桌面（≥1024）筛选抽屉不在视口且不可聚焦；移动（≤480）可交互目标 ≥43.5×43.5 | | | 行内文本链接除外 |

---

## 附录 D · 新增断言（CDP `Runtime.evaluate` 字符串；编号 Q-1…Q-3，与决策 D-1…D-8 无关）

### Q-1 关闭图层不可绘制 / 不可聚焦

```js
(() => {
  const sel = '[role="dialog"], .sf-drawer2, .sf-filterdrawer, .sf-lightbox';
  const out = [];
  for (const el of document.querySelectorAll(sel)) {
    const open = el.classList.contains("is-open") || el.getAttribute("aria-hidden") !== "true";
    if (open) continue;
    const cs = getComputedStyle(el);
    const painted = cs.display !== "none" && cs.visibility !== "hidden" && Number(cs.opacity) > 0;
    if (painted) out.push({ kind: "PaintedWhileClosed", cls: String(el.className) });
    const focusables = el.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])').length;
    if (!(el.hidden || el.inert) && focusables > 0) out.push({ kind: "FocusableWhileClosed", cls: String(el.className), focusables });
  }
  return out;
})()
```
`.sf-lightbox` 替换为实际类名。Tab 步进：移植 `reports/gate-a-2026-11-29/recon.mjs` 的 `cf09.tabWalk`，判定 = 焦点元素不得落在上述关闭图层内。

### Q-2 粘性面不遮挡焦点

```js
(() => {
  const f = document.activeElement;
  if (!f || f === document.body) return [];
  const r = f.getBoundingClientRect();
  const out = [];
  for (const b of document.querySelectorAll(".sf-header, .sf-copaybar, .sf-sticky-atc2")) {
    const cs = getComputedStyle(b);
    if (cs.position !== "sticky" && cs.position !== "fixed") continue;
    const br = b.getBoundingClientRect();
    if (br.height > 0 && !(r.bottom <= br.top || r.top >= br.bottom)) out.push({ kind: "FocusObscured", bar: b.className, focus: f.className });
  }
  return out;
})()
```
在 checkout@375 聚焦第一个输入框后、journal@1440 锚点跳转后各跑一次。

### Q-3 display-font-usage（B6-10 判据）

```js
(() => {
  const display = getComputedStyle(document.documentElement).getPropertyValue("--m-font-display").trim();
  const allow = (el) => el.tagName === "H1" || el.matches("a.sf-brand") || el.closest("blockquote") !== null;
  const out = [];
  for (const el of document.querySelectorAll("h1,h2,h3,p,span,a,button,th")) {
    if (!allow(el) && getComputedStyle(el).fontFamily.includes(display.split(",")[0].replace(/"/g, ""))) out.push({ tag: el.tagName, cls: String(el.className) });
  }
  return out;
})()
```
Homepage 的叙事 H2 与 Journal 的 H2 例外在断言层按原型配置：`homepage: { h2Max: 2 }`、`journal: { allowH2: true }`。

---

## 附录 E · 极简 YAML 读取器（`ai/selfcheck/lib/qa-yaml.mjs`）

```js
function scalar(s) {
  s = s.trim();
  if (s === "") return null;
  if (/^".*"$/.test(s) || /^'.*'$/.test(s)) return s.slice(1, -1);
  if (/^\[.*\]$/.test(s)) return s.slice(1, -1).split(",").map((x) => scalar(x));
  if (/^-?\d+(\.\d+)?$/.test(s)) return Number(s);
  if (s === "true") return true;
  if (s === "false") return false;
  return s;
}

export function parseQaYaml(text) {
  if (/: *[|>]\s*$/.test(text)) throw new Error("qa-yaml: block scalars are not supported");
  const root = {};
  const stack = [{ indent: -1, value: root }];
  for (const raw of text.split(/\r?\n/)) {
    if (!raw.trim() || /^\s*#/.test(raw)) continue;
    const indent = raw.length - raw.trimStart().length;
    const line = raw.trim().replace(/\s+#.*$/, "");
    while (stack.length > 1 && indent <= stack[stack.length - 1].indent) stack.pop();
    const entry = stack[stack.length - 1];
    let top = entry.value;
    if (line.startsWith("- ")) {
      if (!Array.isArray(top)) {
        if (top && typeof top === "object" && Object.keys(top).length === 0 && entry.keyInParent !== undefined) {
          top = []; entry.parent[entry.keyInParent] = top; entry.value = top;
        } else continue;
      }
      const item = line.slice(2).trim();
      const kv = item.match(/^([^:\s][^:]*):(?:\s+(.*))?$/);
      if (kv) {
        const obj = {}; const k = kv[1].trim(); obj[k] = kv[2] === undefined ? {} : scalar(kv[2]);
        top.push(obj);
        stack.push({ indent: indent + 1, value: obj });
        if (kv[2] === undefined) stack.push({ indent: indent + 3, value: obj[k] });
      } else top.push(scalar(item));
      continue;
    }
    const m = line.match(/^([^:]+):(?:\s+(.*))?$/);
    if (!m || Array.isArray(top)) continue;
    const key = m[1].trim();
    const val = m[2] === undefined || m[2] === "" ? {} : scalar(m[2]);
    top[key] = val;
    if (val && typeof val === "object" && !Array.isArray(val)) stack.push({ indent, value: val, parent: top, keyInParent: key });
  }
  return root;
}
```
测试要求见 B8-1；若 `design.qa.yaml` 出现读取器不支持的构造（块标量、锚点、多文档），**扩展读取器或明确失败**，不得静默返回空配置。若文件使用"列表与父键同缩进"写法（`key:\n- a`），先把该列表规范化为缩进 2（仅空白改动），再读取。
