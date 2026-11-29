# Meridian Design 视觉设计系统深度重构与规范对齐 — Agent 确定性执行协议

> **致执行 Agent 的最高指令（Meta-Directive）**
> 本协议是一套**端到端工程与设计架构闭环指令**，而非单纯的“文案润色”或“审美建议清单”。你必须严格按照 **Gate A（只读审计、冲突裁定与原型矩阵冻结）→ 用户审批 → Gate B（自上而下规范落地、令牌/组件重构、Still House 样板站对齐与全量回归门禁）** 的两阶段状态机执行。任何跳过门禁、反向从页面 CSS 发明全局规则、放宽硬性阈值或伪造验证通过的行为均判定为任务失败。

---

## 0. 角色定义、工作区与终局成功标准（Definition of Done）

### 0.1 角色定位
你同时承担以下四个角色的职责，并在决策时保持角色间的制衡：
1. **首席设计系统架构师（Principal Design System Architect）**：负责构建“系统不变量（Invariants）— 品牌可配置轴（Brand Axes）— 页面原型契约（Archetype Contracts）”三层分离架构，确保 Meridian Design 既能支撑 Still House（暖调编辑化家居），也能零代码分叉地迁移至高对比冷调科技、极简美妆护肤、户外功能服饰等欧美中高端 DTC 独立站品类。
2. **欧美 DTC 艺术指导（Editorial & Commerce Art Director）**：将“编辑化叙事（Editorial Storytelling）”与“高转化商业清晰度（Commercial Clarity）”转化为可度量、可机械校验的版式、字阶、留白、色彩比例与影像裁切规则，彻底消除廉价模板感。
3. **高级前端设计工程师（Staff Design Technologist）**：精通 DTCG 令牌规范、CSS Custom Properties、容器查询（Container Queries）、流体排版（Fluid Typography）、无障碍交互契约与零运行时开销的静态 HTML/CSS/JS 实现。
4. **设计 QA 与合规负责人（Design QA & Compliance Lead）**：以真实浏览器渲染（Playwright 多视口）、DOM 计算样式断言、axe-core 扫描、文本膨胀压力测试及像素级视觉回归门禁作为唯一验收依据。

### 0.2 工作区与环境信息
- **本地工作区根路径**：`D:\AiCode\Meridian Design`
- **远端仓库参考**：`https://github.com/kiomit163/MeridianDesign.git`
- **当前批准基线**：Windows `v3`、Linux `v2`（注：历史报告如 `reports/refine-2026-11-29/*` 仅作历史脉络参考，**严禁**冒充本轮验证结果）。

### 0.3 终局成功标准（10 项必达指标）
1. **三层架构解耦**：所有文档与代码清晰界定“系统不变量”“品牌可配置轴”与“页面原型规则”，消除 Still House 品牌特征对全局规范的硬编码污染。
2. **十大已知冲突清零**：版本漂移、卡片拓扑、Display 字体越权、品牌时刻数量、原始值漂移、`*2` 组件分叉、`sf-cartline` 悬空、`design.qa.yaml` 双重配置、视觉覆盖率不足、PLP 截图状态异常、`README.md` 过时描述全部完成裁定与代码级闭环。
3. **八大页面原型矩阵落地**：Homepage、PLP/Search、PDP、Cart、Checkout、Editorial/Journal、Campaign/Lookbook、Account/Service/Legal 全部具备可量化的首屏契约、字体/留白/图片配比、品牌时刻上下限及移动端重排规则。
4. **跨品牌压力测试通过**：通过“品牌 A（Still House 暖调静奢家居）”与“品牌 B（Archetype Beta：冷调高对比精工/护肤或功能品牌）”双配置推演与 Token 注入验证，证明仅修改 `brand-tokens.css` 即可完成跨品类换肤，无需复制或重写组件 CSS。
5. **令牌与 Vendored 100% 同步**：`ai/tokens.css`、`ai/tokens.json`（DTCG 镜像）、`ai/tailwind-theme.css`、所有 showcase vendored 副本及 MD5 清单完全一致，版本号统一演进（如统一对齐至 `v1.7.0` 或经批准的目标版本）。
6. **零违规代码引入**：零原始色值（Hex/RGB/HSL）、零任意间距/字号/时长/z-index、零新增 `!important` 样式绕过、零外部运行时 Google Fonts 请求。
7. **无障碍与多语言零退化**：WCAG 2.2 AA 零 serious/critical 问题；320px 零横向溢出；200% 文本缩放零截断；德语（`de-DE`，+35% 膨胀）与法语（`fr-FR`，+20% 膨胀）压力测试通过。
8. **自动化门禁全绿**：`lint`、`verify`、`showcase:lint`、`showcase:static`、`showcase:data`、`showcase:a11y:all`、`showcase:behavior`、`showcase:visual -- --check`（含第 8.4 节 Playwright 量化美学 `getComputedStyle` 断言）、`showcase:perf`、`verify:showcase` 全部真实执行并记录输出。
9. **视觉证据链完整**：核心页面及关键交互状态（Drawer、Error、Empty、Out-of-stock、Sticky Bar、Focus-visible）在 320 / 375 / 768 / 1440 视口下均有真实渲染截图与 DOM 计算样式证据。
10. **十项标准交付物齐备**：按第 9 节规定的结构与精度完整输出。

---

## 1. 铁律与绝对禁令（Hard Constraints & Non-Negotiables）

在执行任何分析或代码修改前，你必须完整阅读并绝对服从 `ai/AGENTS.md`。以下铁律具有**一票否决权**（若任何美学优化或技能建议与以下规则冲突，**必须无条件放弃该建议**）：

| 编号 | 约束域 | 强制性规范（Hard Rules） | 违规判定条件（Fail Triggers） |
| :--- | :--- | :--- | :--- |
| **HC-01** | **事实源层级** | `ai/tokens.css` 是唯一运行时令牌事实源；`ai/tokens.json` 是 DTCG 镜像与版本声明源；上游 CSS 修改必须同步所有 vendored 副本及 MD5 清单。 | 直接修改 vendored 副本而不改上游，或 CSS 与 JSON 令牌/版本失步。 |
| **HC-02** | **令牌纯净性** | 功能与业务 CSS 只能引用语义令牌（Semantic Tokens），严禁直接引用原始色值或未登记的间距、字号、行高、圆角、阴影、z-index、时长与缓动。 | 出现裸 `#hex`、`rgb()`、`13px`、`animation-delay: 80ms`、`z-index: 999` 等硬编码字面量。 |
| **HC-03** | **样式特异性** | 严禁引入新的 `!important` 绕过规则；无障碍降级（如 `prefers-reduced-motion`）必须沿用项目既有认可模式。 | 新增任何非规范允许的 `!important` 或行内 `style="..."` 视觉覆盖。 |
| **HC-04** | **舞台边界** | Storefront（`sf-*`）与 Admin（`ad-*`）共享底层令牌骨架，但严格保持舞台隔离，严禁跨舞台混用类名或组件。 | 在 Storefront 页面中使用 `ad-*` 类名，或在 Admin 中套用 Storefront 叙事版式。 |
| **HC-05** | **CTA 与品牌色纪律** | Storefront 主转化 CTA（Add to Cart、Checkout、Pay Now）默认必须使用近黑/高对比主行动语义色；品牌强调色（Brand Accent）仅服务于受控的“品牌时刻（Brand Moments）”。 | 将主购买按钮、全局导航或表单提交按钮全部染成品牌色。 |
| **HC-06** | **交互状态机** | 所有可交互组件必须显式实现并严格遵守状态优先级：`disabled → loading → active → focus-visible → hover → default`。 | `hover` 覆盖 `disabled`/`loading`，或缺失高对比度 `focus-visible` 焦点环。 |
| **HC-07** | **无障碍与触控** | 严守 WCAG 2.2 AA（正文对比度 $\ge 4.5:1$，大字/UI 边框 $\ge 3:1$）；移动端触控热区 $\ge 44\times44\text{px}$（桌面端密集辅助控件最低符合 WCAG 2.5.8 的 $24\times24\text{px}$ 且有足够间距）；完整支持键盘 Tab/Esc/Arrow 操作与焦点陷阱（Focus Trap）。 | 触控热区不达标、Drawer 打开后焦点未锁定或关闭后焦点未归还、键盘无法操作筛选/手风琴。 |
| **HC-08** | **性能与资源预算** | 严禁引入外部运行时 Google Fonts；首屏 LCP 图像禁止 lazy-load 且必须显式声明宽高比防 CLS；严守字体与图片字节预算；完整支持 `prefers-reduced-motion: reduce`。 | 引入外链字体、产生 CLS 布局偏移、或在大面积商品卡/图文上使用高开销 `backdrop-filter` 毛玻璃效果。 |
| **HC-09** | **商业信任与合规** | 严禁伪造紧迫感（假倒计时、假“仅剩 1 件”）、人造划线原价、默认预勾选附加项或隐藏税费/运费；法务存疑项必须显式标注 `[Pending Legal Review]`，严禁宣称“已完成法律合规认证”。 | 出现欺骗性暗黑模式（Dark Patterns）或未经证实的合规声明。 |
| **HC-10** | **Git 与基线安全** | 严禁使用 `git reset --hard`、`git checkout --`、`git push --force` 或跳过 hooks；未获设计负责人批准前，严禁擅自覆写 `.design-qa/expected/` 下的签名视觉基线，严禁调大像素容差阈值来掩盖视觉回归。 | 覆盖用户未提交代码、篡改视觉对比阈值或未经批准更新 expected 截图。 |

---

## 2. 优先级矩阵与可机械验证的美学准则（P0–P2 & Quantified Aesthetics）

### 2.1 决策优先级
当设计目标发生冲突时，严格按 **P0 > P1 > P2** 裁决：
- **P0（底线生存级 — 零妥协）**：规范与代码一致性、交易信息真实性与信任透明、WCAG 2.2 AA 无障碍、多语言与文本膨胀适应性、LCP/CLS/INP 性能预算、跨平台门禁通过。
- **P1（核心竞争力级 — 本轮核心优化区）**：视觉主次层级（Visual Hierarchy）、编辑化版式节奏（Editorial Pacing）、跨品牌可配置通用性、艺术方向与品牌辨识度、高效率视觉传达。
- **P2（锦上添花级 — 受控克制）**：微交互细节、品牌专属装饰符号、非关键路径的入场过渡动效。

### 2.2 “高级感、艺术性、视觉传达”的工程化转换表
**严禁**在文档或报告中使用“更精致”“更高级”“更有呼吸感”“更有设计感”等不可验证的主观形容词。所有美学提升必须转化为以下 **8 条可量化、可由第 8.4 节 Playwright 脚本机械断言的硬规则**：

1. **首屏 3 秒视觉锚点法则（First-Impression Focal Rule）**：
   - 每个视口（1440px / 768px / 375px）首屏内只能存在 **1 个主视觉锚点（Primary Focal Anchor）** 和 **1 个主行动号召（Primary CTA）**。
   - 首屏字号阶差比（Primary Headline : Body Copy）在桌面端必须达到 $\ge 2.25:1$（Editorial/Homepage 建议 $\ge 2.75:1$），移动端达到 $\ge 1.75:1$。
2. **排版行宽与平衡纪律（Measure & Text Balance）**：
   - 正文阅读行宽严格锁定在 `60ch–72ch`（像素宽度不超过约 `780px`）；导语/副标题（Lead/Deck）锁定在 `45ch–60ch`；商品卡片标题单行或双行稳定对齐。
   - 所有 Display 标题与 Section 标题必须应用 `text-wrap: balance`；正文段落应用 `text-wrap: pretty`；长单词与多语言环境配置安全的断词降级（`overflow-wrap: break-word`）。
   - 大字号 Display 标题必须配置负字距微调令牌（如 `-0.02em` 至 `-0.035em`）与紧凑行高（`1.05–1.18`）；全大写微标签（Eyebrow / Kicker / Meta）必须配置正字距令牌（`+0.06em` 至 `+0.12em`）。
3. **色彩与表面配比法则（Surface & Chromatic Ratio）**：
   - **交易高密页（PLP / PDP / Cart / Checkout）**：中性背景与表面色占比 $\ge 85\%$，高对比墨色文字与主 CTA 占比 $10\%–12\%$，品牌强调色（Brand Accent）占比 **$\le 3\%–5\%$**；主购买 CTA 背景色亮度（Luminance）必须处于近黑高对比区间，严禁染成品牌色。
   - **叙事与品牌页（Homepage / Editorial / Campaign）**：允许使用 `surface-brand-subtle` 或 `surface-warm-editorial` 进行整段情绪分节（Chromatic Pacing），但相邻两个 Section 必须通过背景色阶差或留白跨度形成明确边界，禁止超过 2 个连续高饱和品牌色块。
4. **留白与空间层级法则（Spatial Proximity & Macro-Whitespace）**：
   - 严格遵守格式塔邻近性定律：**外间距必须显著大于内间距**。Section 级垂直间距（Macro-space，桌面端 $\ge 80\text{px}$，移动端 $\ge 48\text{px}$）与组件组间距（Meso-space）之比 $\ge 2:1$；组件组间距与组件内部元素间距（Micro-space）之比 $\ge 2:1$。
   - 桌面端 Editorial 与 Homepage 页面中，开放画布留白（Canvas Whitespace，不含图片与文字包围盒）占比不得低于视口面积的 $30\%$。
5. **网格韵律与反模板化破局（Asymmetric Grid & Pacing）**：
   - **叙事区（Storytelling Zones）**：拒绝从头到尾均分的 3 列或 4 列豆腐块模板。Homepage 与 Journal 必须采用非对称比例网格（如 `12` 列网格中的 `7:5`、`8:4`、`5:7` 图文对位，左右列渲染宽度比 $\ge 1.25:1$）创造视觉张力。
   - **商业扫描区（Commercial Scanning Zones）**：PLP 商品矩阵与 Cart 明细必须回归严格对齐的等宽几何网格（桌面 3–4 列，平板 2–3 列，移动 2 列或单列高优展示），保证同行卡片顶边、图片底边与价格基线处于同一水平扫描轴（误差 $\le 2\text{px}$）。
6. **影像艺术指导与序列契约（Photographic Art Direction & Cadence）**：
   - **画幅纪律**：建立标准画幅令牌——商品主图固定 `4:5`（`0.8`）或 `3:4`（`0.75`）（竖向建筑感），场景大图 `16:9` 或 `21:9`，材质微距/方形阵列 `1:1`。同一网格行内的卡片画幅必须 $100\%$ 统一（宽高比误差 $\le 0.03$）。
   - **PDP 影像序列（Image Cadence）**：商品详情页图库必须遵循“**1. 完整器型/主视觉（Hero Silhouette）→ 2. 真实空间尺度参照（In-Context Scale）→ 3. 材质肌理微距（Tactile Macro）→ 4. 功能/使用状态（Functional Detail）**”的叙事顺序，并在规范中固化为内容契约。
7. **卡片拓扑三分法（Tri-Topology Card Contract）**：
   - **商品卡（Product Card）**：默认采用 **无边框无底色画布直出模式（Containerless / Unboxed on Canvas）**，即容器 `background-color: transparent`、`border-width: 0px`、`box-shadow: none`、`padding: 0px`，依靠精准的图像画幅、图片底色对比与紧凑的下方左对齐文字（标题 + 价格 + 极简色板/状态）建立高级画廊感，拒绝廉价电商的“白底+灰框+圆角+大阴影+底栏按钮”套路。
   - **编辑内容卡（Editorial / Story Card）**：采用非对称图文排版或无框极简分割线（Hairline Divider），强调标题字体性格与阅读导引。
   - **功能与交易工具卡（Utility / Transactional Card）**：仅在 Checkout 摘要、账户信息块、地址卡片、筛选浮层等需要明确边界的交互区，启用 `surface-elevated` / `surface-card` + `1px` 语义细边框（Hairline Border）。
8. **移动端优先级重构（Mobile Priority Re-architecture）**：
   - 移动端严禁做“桌面端等比缩小”。必须针对单手拇指热区重构：PLP 筛选与排序收纳为顶部粘性双触发条（Sticky Filter/Sort Bar，触控高度 $\ge 44\text{px}$）+ 底部/侧边无障碍 Drawer（桌面端 `1440px` 下该 Drawer 必须彻底隐藏，不得与侧栏同屏共存）；PDP 主购买信息与价格在首屏立即可见，长文案收纳入手风琴（Accordion）；Cart 与 Checkout 在移动端提供底部粘性汇总与主支付 CTA 条（Sticky Checkout Bar），并确保不遮挡表单错误提示与焦点元素。

---

## 3. 全量事实源阅读清单（Mandatory Reading Manifest）

在进入 Gate A 审计前，必须完整读取并交叉比对以下三组事实源（严禁仅凭文件名猜测内容）：

### 3.1 全局设计契约与工程底座
- **AI 与治理准则**：`ai/AGENTS.md`、`README.md`、`package.json`
- **令牌事实源**：`ai/tokens.css`（运行时事实源）、`ai/tokens.json`（DTCG 镜像与版本）、`ai/brand-tokens.css`、`ai/tailwind-theme.css`
- **核心样式层**：`ai/meridian-ui.css`、`ai/site.css`、`ai/admin.css`
- **组件契约**：`components/18-component-contracts.md`
- **全局规范文档**：
  - `docs/00-open-decisions.md`
  - `docs/01-design-philosophy.md`
  - `docs/02-color-system.md`
  - `docs/03-typography.md`
  - `docs/04-spacing-layout-elevation.md`
  - `docs/05-motion-iconography.md`
  - `docs/06-accessibility-compliance.md`
  - `docs/07-localization.md`
  - `docs/08-copywriting.md`
  - `docs/10-art-direction.md`
  - `docs/Meridian-Design-修复与复验计划-2026-11-26.md`

### 3.2 Still House 局部契约、代码与自动化脚本
- **局部契约与配置**：
  - `showcase/dtc-storefront/still-house/DESIGN.md`
  - `showcase/dtc-storefront/still-house/SCREEN_SPEC.md`
  - `showcase/dtc-storefront/still-house/design.qa.yaml`
- **局部样式表**：
  - `showcase/dtc-storefront/still-house/assets/css/brand-still-house.css`
  - `showcase/dtc-storefront/still-house/assets/css/storefront.css`
- **自动化门禁脚本**：
  - `ai/selfcheck/showcase-visual.mjs` 及 `ai/selfcheck/` 下的全部校验脚本（`lint`、`static`、`data`、`a11y`、`behavior`、`perf` 等）。
- **核心与辅助页面 HTML + 真实浏览器渲染检查**：
  - **五大核心交易页**：
    1. 首页：`showcase/dtc-storefront/still-house/index.html`
    2. PLP 商品列表：`showcase/dtc-storefront/still-house/shop/index.html`
    3. PDP 商品详情：`showcase/dtc-storefront/still-house/products/arden-carafe/index.html`
    4. 购物车：`showcase/dtc-storefront/still-house/cart/index.html`
    5. 结账：`showcase/dtc-storefront/still-house/checkout/index.html`
  - **辅助与长尾页面抽检**（验证品牌表达强度递减，确认未机械套用首页重叙事模式）：
    - Search 搜索页、Journal 编辑内容页、Account 账户页、Service 客服/配送页、Legal 隐私/条款页。

### 3.3 已批准基线与历史报告参照
- **历史报告**：`reports/refine-2026-11-29/APPROVAL.md`、`reports/refine-2026-11-29/REPORT.md`、`reports/refine-2026-11-29/04-art-review.md`
- **必看基线截图**：
  - `showcase/dtc-storefront/still-house/.design-qa/expected/win32/index--1440.png`
  - `showcase/dtc-storefront/still-house/.design-qa/expected/win32/index--375.png`
  - `showcase/dtc-storefront/still-house/.design-qa/expected/win32/shop--1440.png`
  - `showcase/dtc-storefront/still-house/.design-qa/expected/win32/products-arden-carafe--1440.png`

---

## 4. 十大已知冲突与缺口核查清单（Mandatory Conflict Audit Checklist）

在 Gate A 中，你必须逐一核查以下 10 项已知冲突点（不预设结论，必须以代码行号、DOM 实测与截图为据，并补充你在全面审查中新发现的冲突点 `CF-11+`）：

| 冲突 ID | 冲突主题 | 核心核查位置（文件与行号线索） | 核查要求与裁定方向 |
| :--- | :--- | :--- | :--- |
| **CF-01** | **版本号与生命周期状态分裂** | 全局文档/package/tokens 多处为 `v1.6.0`；Still House 与部分文档已实施 `v1.7` 行为；`SCREEN_SPEC.md` 仍标为 `candidate`，但基线已获批。 | 盘点所有出现版本号与状态标签的文件，制定全仓统一版本号升级方案（如 `v1.7.0`）及文档状态转正规则。 |
| **CF-02** | **卡片拓扑规则矛盾** | `ai/AGENTS.md:72` 及组件契约存在“前台 Canvas+Card”表述；而 `docs/02-color-system.md:187` 与 Still House 实际采用无容器（Containerless）商品卡。 | 废除一刀切表述，按第 2.2 节第 7 条确立“商品卡无容器直出 / 编辑卡无框分割 / 工具交易卡 Hairline 容器”的三分法契约，同步更新 `AGENTS.md`、`02-color-system.md` 与 `18-component-contracts.md`。 |
| **CF-03** | **Display 字体使用边界冲突** | `docs/10-art-direction.md:160` 限制 Display 字体仅用于 `H1` 与字标；但 `storefront.css:384` 等处实际用于 Journal `H3`、章节标题、数字评分等。 | 将基于 HTML 标签（Tag-based）的死板限制重构为**“语义角色（Semantic Role）+ 页面原型（Page Archetype）+ 视口内频次上限（Max Frequency）”**三维矩阵治理。 |
| **CF-04** | **“品牌时刻”数量硬编码冲突** | 部分规范将“7 个品牌时刻”写为普遍必选，后续评审又改为“至少 3 个”，且缺乏页面原型差异化。 | 建立按页面原型分级配额制（如 Homepage 3–5 个、Editorial 2–4 个、PLP/PDP 1–2 个、Cart/Checkout/Legal 0–1 个且严禁干扰主购买流）。 |
| **CF-05** | **局部样式的令牌漂移** | `storefront.css:194` 附近存在裸 `animation-delay`；需全量扫描 `storefront.css` 与 `brand-still-house.css` 中的裸色值、任意间距、阴影、时长与字号。 | 使用正则与 AST 脚本找出所有硬编码值，分类决定是映射到既有语义 Token、提炼为新语义 Token，还是直接收敛删除。 |
| **CF-06** | **组件分叉（`*2` 变体与 `sf-cartline`）** | Still House 存在注册的 `*2` 品牌第二形态；源层 `meridian-ui.css` / `site.css` 已有 `sf-cartline`，但 Still House 购物车页面未接入。 | 逐一审计所有 `*2` 组件与未接入源组件：通用能力升格为正式组件变体（`data-variant` 或 BEM 修饰符），纯属品牌微调的收敛为 CSS 变量覆盖，冗余死代码直接清理；评估并落实 `sf-cartline` 在 `cart/index.html` 的标准化接入。 |
| **CF-07** | **视觉 QA 配置双轨制漂移** | `design.qa.yaml` 定义了页面、视口与阈值；但 `ai/selfcheck/showcase-visual.mjs:25` 起又硬编码了一套页面、视口与阈值。 | 确立 `design.qa.yaml` 为唯一权威配置源（Single Source of Truth），重构 `showcase-visual.mjs` 动态解析该 YAML，消除脚本硬编码。 |
| **CF-08** | **视觉门禁覆盖率与职责不清** | 当前视觉门禁仅覆盖 `10/47` 页面；Drawer、表单错误、空状态、缺货、长文本、移动端结账粘性条等关键交互态缺乏覆盖；CI 为 report-only。 | 在 `design.qa.yaml` 与视觉测试脚本中扩展**关键页面 × 视口 × 交互状态（State Matrix）**覆盖；明确界定“本地签名基线强门禁（Blocking Gate）”与“CI 跨平台差异报告模式（Report Mode）”的职责边界。 |
| **CF-09** | **PLP 桌面端截图状态异常** | 桌面端 `shop--1440.png` 疑似同时渲染了左侧筛选栏与打开的筛选 Drawer，或出现不应在桌面端常驻的 sticky 结果条。 | 在 Playwright 真实浏览器中加载 `shop/index.html`，检查 1440px 与 375px 下的 DOM 属性（`hidden`、`aria-hidden`、`data-open`）与计算样式（`display`、`visibility`、`transform`），查明是测试 fixture 状态泄漏还是 CSS 断点缺失，并在 Gate B 彻底修复。 |
| **CF-10** | **`README.md` 与工程现状脱节** | `README.md:43` 仍声称 Still House 使用独立调色板与内联样式、不参与 token 门禁，与当前已实现的 vendored 同步和 `verify:showcase` 门禁严重不符。 | 全面校准 `README.md` 中的架构图、目录说明、令牌同步机制与门禁命令文档。 |

---

## 5. 工具链协同与前沿趋势研究协议（Tooling & Research Protocol）

### 5.1 强制工具协同工作流
1. **`ui-ux-pro-max` 技能检索（不少于 6 次专项检索）**：
   - 必须围绕以下 6 个正交维度发起独立检索，并记录每次检索的 Query、核心建议与采纳/拒绝裁定：
     1. *Editorial Commerce Typography & Optical Sizing*（欧美中高端 DTC 编辑化排版、字阶对比与可变字体光学微调）
     2. *High-Trust Conversion & Transparent Pricing UX*（无暗黑模式的信任设计、税费运费透明披露、退换货与社会证明锚点）
     3. *Frictionless Checkout & Accessible Form Error Recovery*（低摩擦结账、就地校验、错误恢复与移动端底部粘性支付条）
     4. *Asymmetric Grid Pacing vs. High-Density Product Scanning*（叙事非对称网格与高转化商品列表扫描效率的平衡）
     5. *Accessible Filter Drawers, Accordions & Keyboard Navigation*（WCAG 2.2 AA 筛选抽屉、焦点管理与大触控热区）
     6. *Multi-Brand Token Architecture & Themeable DTC Systems*（跨品类白标/多品牌 Token 架构与品牌可配置轴设计）
   - **主权原则**：`ui-ux-pro-max` 仅作为灵感与模式建议来源，**绝不是仓库事实源**。凡与第 1 节铁律（`HC-01` 至 `HC-10`）冲突的建议，一律记录为“拒绝”并写明冲突条款。
2. **Design Review 插件全套调用**：
   - 在 Gate A（初审）与 Gate B（复验）中，必须依次调用：
     - `design-review:design-md-review`（全局与局部契约一致性审查）
     - `design-review:component-library-alignment`（源组件与 Still House 实现对齐度审查）
     - `design-review:design-debt-review`（令牌漂移、`*2` 分叉与硬编码债务审查）
     - `design-review:accessibility-review`（WCAG 2.2 AA、焦点、对比度与缩放审查）
     - `design-review:design-qa`（代表页面多视口视觉与布局质量审查）
     - `design-review:visual-regression-review`（与已批准基线的像素级 diff 审查）
   - **禁止新建竞争性根级 `DESIGN.md`**：严禁为了迎合插件默认 schema 在仓库根目录擅自新建一个与 `docs/01..10` 及 `ai/tokens.css` 竞争的根级 `DESIGN.md`。若插件运行确实需要根级入口文件，必须在 Gate A 计划中先说明其作为“只读索引/映射视图”的同步机制，获批后方可创建。

### 5.2 趋势研究双轨制与决策登记表
针对 **方向 A（视觉与艺术方向：编辑化版式、克制品牌表达、非对称节奏、材质与摄影序列）** 与 **方向 B（交互与实现机制：容器查询 `@container`、流体排版 `clamp()` 与光学字号、无障碍 Drawer/Accordion/表单错误恢复、LCP/CLS/渐进加载）** 进行研究。所有候选趋势必须填入以下标准结构的**趋势决策记录表（Trend ADR Table）**：

| 趋势 ID | 方向 (A/B) | 趋势名称与来源/日期 | 解决的 DTC 用户/品牌痛点 | Meridian 机制化落地方案（Token / 组件 / 规则） | 对无障碍 / 性能 / 本地化 / 跨品牌复用的影响评估 | 裁定结论（采纳 / 改造后采纳 / 拒绝） | 拒绝或改造的精确工程理由 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |

**预设一票否决项（Default Rejections）**：
- 在商品图或内容卡片上大面积叠加 `backdrop-filter: blur()` 毛玻璃效果（损害图像材质真实感与低端机滚动帧率）。
- 引入运行时 Google Fonts 外链（违反离线/自托管性能与隐私约束）。
- 将“深色背景 + 金属金色”写死为高档电商通用解法（破坏跨品牌通用性）。
- 引入劫持原生滚动（Scroll-jacking）或重度视差动效（干扰商品理解与结账效率，违反减动态效果原则）。
- 以堆砌悬浮徽章、促销弹窗、倒计时条等“功能更多”取代“单一清晰的视觉主张”。

---

## 6. 核心架构任务：三层规则分离与页面原型矩阵（Architecture Specifications）

在 Gate B 更新文档与代码时，你必须将以下架构规范完整写入 `docs/`、`components/18-component-contracts.md` 与 `showcase/dtc-storefront/still-house/DESIGN.md`：

### 6.1 三层规则分离模型（The 3-Tier Separation Model）

```
+-----------------------------------------------------------------------+
| Tier 1: 系统不变量 (System Invariants) — 跨所有品牌与舞台 100% 锁定   |
| - 语义 Token 命名拓扑 (surface/text/border/action/feedback/space/...) |
| - 舞台隔离边界 (sf-* vs ad-*) 与交互状态机优先级                      |
| - WCAG 2.2 AA 无障碍契约、键盘焦点环、触控热区、减动态效果降级        |
| - 性能预算 (LCP/CLS/字体自托管) 与商业诚实性 (零暗黑模式)             |
| - 国际化架构 (Market + Locale 分离，+35% 文本膨胀容错，320px Reflow)  |
+-----------------------------------------------------------------------+
                                   |
                                   v
+-----------------------------------------------------------------------+
| Tier 2: 品牌可配置轴 (Brand Configurable Axes) — 通过 brand-tokens 注入|
| - Axis 1: 字体性格轴 (Display 衬线/无衬线/人文体 + Sans 正文 + Mono)  |
| - Axis 2: 表面色温轴 (Warm Paper 暖纸 / Neutral Stone 中性 / Cool 极简)|
| - Axis 3: 品牌强调色与配额轴 (Brand Accent 色相、对比度与使用比例上限)|
| - Axis 4: 几何与圆角轴 (Sharp 0px / Micro-soft 2-4px / Organic 8px)   |
| - Axis 5: 空间密度与留白轴 (Editorial 舒展 / Balanced 标准商业)       |
| - Axis 6: 影像艺术指导轴 (画幅比例偏好、色调冷暖、底色融合或微边框)   |
| - Axis 7: 动效性格轴 (时长缩放系数与缓动曲线：沉静缓入 vs 干脆利落)   |
+-----------------------------------------------------------------------+
                                   |
                                   v
+-----------------------------------------------------------------------+
| Tier 3: 页面原型规则 (Page Archetype Contracts) — 按页面意图约束表达  |
| - 8 大标准原型 + 5 大未来扩展原型的首屏信息流、网格比例、Display 频次 |
| - 品牌时刻配额上下限、主/次 CTA 层级、信任锚点时机、移动端重排策略    |
+-----------------------------------------------------------------------+
```

### 6.2 八大页面原型契约矩阵（Page Archetype Matrix）
你必须在规范文档中建立并完善以下 **8 类核心页面原型** 的完整契约表（严禁把 Homepage 的高浓度品牌表达机械复制到 Cart、Checkout 或 Account 页面）：

| 页面原型 (Archetype) | 核心视觉主张 (Single Visual Proposition) | 首屏信息优先级序列 (Above-the-Fold Order) | 字体角色与最大标题字阶 (Typography & Max Scale) | 网格结构、留白占比与画幅比例 (Grid, Whitespace & Aspect Ratio) | 品牌时刻配额与允许位置 (Brand Moments Quota & Zones) | 主/次 CTA 契约 (Primary / Secondary CTA) | 信任锚点出现时机 (Trust Signals Placement) | 移动端重排契约 (Mobile Re-architecture 375px/320px) | 必须覆盖并验证的状态矩阵 (Mandatory States) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **1. Homepage（品牌首页）** | 建立品牌世界观与核心材质/品类心智，引导进入主推系列 | 1. 极简透明/浅底导航<br>2. 沉浸式 Hero 影像 + 核心主张标题<br>3. 单一主入口 CTA | `font-display` 允许用于 Hero H1 与 1–2 个叙事章节主标题；最大 `text-display-xl` | 12 列非对称叙事网格（`7:5` / `8:4`）与精选商品 3–4 列陈列交替；画布留白 $\ge 35\%$；Hero `16:9` 或 `4:5` | **3–5 个**（Hero 艺术拼贴、材质宣言带、编辑故事卡、品牌印记页脚） | 主：进入核心系列（高对比近黑或反白实体按钮）；次：阅读品牌故事（带下划线文本链接） | 首屏下方第一过渡带（工艺产地、可持续承诺或权威媒体背书，拒绝嘈杂促销标） | Hero 改为垂直叠放（图上文下或安全遮罩区），非对称网格折叠为单列叙事 + 双列精选商品横滑/网格 | `default`, `hover`, `focus-visible`, `reduced-motion` |
| **2. PLP / Search（商品列表与搜索）** | 高效横向对比商品器型、色彩与价格，零干扰完成筛选与入车/进详情 | 1. 紧凑型分类标题与结果计数<br>2. 筛选/排序控制栏<br>3. 首行商品卡片矩阵（桌面首屏至少露出第 1 行完整商品图文） | 分类 H1 使用克制的 `font-display`（`text-display-md`）或高字重 `font-sans`；商品卡标题一律使用 `font-sans`（严禁在商品卡标题滥用 Display 字体） | 桌面：左侧 `240–280px` 筛选栏（或顶部折叠筛选）+ 3 或 4 列等宽商品网格；图片统一 `4:5`；无容器直出 | **1–2 个**（仅限列表顶部的精简品类导语条，或每 8–12 个商品间插入的 1 张单倍/双倍宽编辑插卡） | 主：商品卡整体可点击进入 PDP；次：快速筛选 Chip / 清除筛选 | 商品卡价格下方透明展示关键属性（如材质/现货状态/色板数量） | 侧栏隐藏，转为顶部 Sticky `Filter & Sort` 双按钮条（高度 $\ge 44\text{px}$）+ 模态 Drawer；商品网格转为标准 2 列（320px 下自适应不溢出） | `default`, `filter-drawer-open`, `filter-selected`, `sort-active`, `loading-skeleton`, `empty-results`（含重置按钮与推荐） |
| **3. PDP（商品详情页）** | 以画廊级影像序列证明器型与材质价值，在购买决策点消除所有履约顾虑 | 1. 面包屑/返回路径<br>2. 左侧/上方主影像画廊（Hero + 缩略图/滑动序列）<br>3. 右侧 Buy Box（商品名、价格、评价摘要、变体选择、主 CTA、核心履约承诺） | 商品名 H1 使用 `font-display`（`text-display-md/lg`）；价格、规格、变体标签与正文一律使用 `font-sans` / `tabular-nums` | 桌面：`7:5` 或 `6:6` 左右分栏（左侧多图序列或 2 列画廊，右侧 Sticky Buy Box）；图片 `4:5` + `1:1` 细节 | **1–2 个**（Buy Box 下方的“设计手记/材质溯源”叙事模块，或场景搭配展示区） | 主：`Add to Bag / Cart`（全宽近黑高对比按钮，高度 $\ge 48\text{px}$）；次：收藏/尺码指南/材质护理说明 | **紧贴主 CTA 上下方**：明确显示预计发货时间、免邮门槛、免费退换期限与材质安全认证 | 顶部全宽可滑动图片轮播（带页码/圆点指示器）→ 商品标题与价格 → 变体选择器（$\ge 44\times44\text{px}$）→ 主 CTA → 手风琴折叠详情（规格/配送/护理） | `default`, `variant-selected`, `out-of-stock`（禁用主 CTA 并显示到货通知/替代推荐）, `long-title`, `no-reviews`, `no-recommendations`, `accordion-expanded` |
| **4. Cart（购物车页/抽屉）** | 清晰核对所选商品、数量与费用构成，零意外进入结账 | 1. 购物车标题与商品件数<br>2. 免邮进度条（真实计算，无虚假催促）<br>3. 商品行明细（`sf-cartline`）+ 右侧费用汇总与主结账 CTA | 页面标题使用 `font-sans` 或克制 `text-display-sm`；所有商品行、金额、小计强制使用 `font-sans` + `font-variant-numeric: tabular-nums` | 桌面：`8:4` 分栏（左侧 `sf-cartline` 列表，右侧 `surface-card` Hairline 汇总卡）；缩略图固定 `4:5` 小尺寸 | **0–1 个**（仅限空车状态下的品牌温和插画/导购文案，正常有货态零品牌装饰干扰） | 主：`Proceed to Checkout`（近黑主按钮）；次：数量加减（$\ge 44\times44\text{px}$）、移除商品、继续购物链接 | 汇总卡内透明列出：商品小计、预估运费（或计算方式）、预估税费说明、支持的安全支付方式图标与退货保障一句话承诺 | 单列垂直流：商品明细列表 → 优惠码折叠区 → 费用明细 → **底部 Sticky 结账栏**（含总价与主 CTA） | `populated`, `quantity-updating`, `item-removing`, `empty-cart`（含明确回归 PLP 的主引导）, `free-shipping-reached`, `promo-error` |
| **5. Checkout（结账页）** | 极低认知负荷、高安全感地完成信息填写与支付闭环 | 1. 极简头部（仅保留品牌字标与“返回购物车”链接，移除全局导航防流失）<br>2. 分步或单页清晰表单区（联系信息 → 配送地址 → 配送方式 → 支付）<br>3. 订单摘要卡 | **全页禁用 `font-display` 装饰标题**（仅顶部品牌字标除外）；全部采用高可读性 `font-sans` 与 `tabular-nums` | 桌面：`7:5` 分栏（左侧高对比表单区，右侧 Sticky 订单摘要工具卡）；充足的表单行间距 | **0 个**（严禁任何品牌营销横幅、交叉销售弹窗或视觉干扰，纯粹服务于交易安全与效率） | 主：`Pay Now / Complete Order`（近黑高对比按钮，含金额回显）；次：返回上一步 / 展开订单摘要 | 顶部安全结账标识、每个敏感输入框旁的用途说明、支付区 SSL/加密担保与明确的总费用锁死（无隐藏收费） | 顶部可折叠的“显示订单摘要（含总价）”抽屉条 → 单列大尺寸输入框（`font-size >= 16px` 防 iOS 自动缩放）→ 底部 Sticky 支付条 | `default`, `field-focus`, `inline-validation-error`（就地红框+图标+文字说明，保留已填内容）, `submitting-loading`, `mobile-summary-expanded` |
| **6. Editorial / Journal（编辑专栏与故事）** | 深度传递品牌文化、匠人故事与生活方式美学，自然衔接到相关器物 | 1. 专栏分类 Eyebrow 与发布/阅读元数据<br>2. 极具张力的文章主标题 H1 与导语 Deck<br>3. 宽幅主视觉摄影 | `font-display` 核心主场（H1、章节 H2、Pull Quote 引言块均可使用）；正文严格锁定 `60ch–70ch` 舒适阅读宽 | 单栏居中阅读流（`65ch`）与局部突破版心（Breakout `10` 列或全宽影像对位）交替；留白 $\ge 40\%$ | **2–4 个**（首字下沉或引言块、非对称双图并置、作者/工艺档案卡、文末“故事中的器物”轻导购带） | 主：文末或侧边克制的“探索文中器物（Shop the Story）”卡片；次：返回专栏列表 / 分享 | 真实署名、实地拍摄图注（Captions）、工艺参数实录 | 单栏垂直流，保持舒适行高（`1.65–1.75`）与段落间距，文末关联商品改为横向滑动或紧凑双列 | `default`, `pull-quote`, `embedded-product-card`, `focus-visible` |
| **7. Campaign / Lookbook（季度画册与专题）** | 强视觉冲击力的画廊式陈列，激发系列化购买灵感 | 1. 专题主题 Title + 艺术概念序言<br>2. 跨列画册主图（Look 01）与热点/关联单品锚点 | `font-display` 用于专题大标题与 Look 编号（如 `Look 01 — Stillness`） | 12 列自由画廊网格（全宽大图、左右错落对位、留白画框）；图片占比 $\ge 60\%$ | **3–5 个**（专题序幕、编号艺术字、交错画幅组合、系列一键加购/查看抽屉） | 主：`Shop the Look / Explore Collection`；次：单品快速预览锚点 | 每个 Look 标注真实场景与器物尺寸关系，点击即见透明价格 | 全宽沉浸式纵向画册流，每个 Look 下方紧跟紧凑的关联单品横滑条 | `default`, `hotspot-active`, `quick-shop-drawer` |
| **8. Account / Service / Legal（账户、客服与法务页）** | 高效自助查询订单/政策，清晰易读，建立售后安全感 | 1. 清晰的页面功能标题与左侧/顶部二级导航<br>2. 核心任务区（订单列表/FAQ 手风琴/法律条款目录与正文） | **严禁使用华丽的大尺寸 `font-display` 炫技**；H1–H3 均采用清晰、沉稳的 `font-sans`（或极克制的 `text-display-sm` 页面主标题） | 桌面：`3:9` 侧边导航+内容区，或 `65ch–75ch` 居中文档流；信息块使用 Hairline 工具卡分割 | **0 个**（工具与法务页以绝对清晰、可检索、可打印为最高准则） | 主：具体任务按钮（如 `Track Order`、`Save Address`、`Contact Support`）；次：下载/打印条款、锚点跳转 | 明确的客服响应时效、真实退换货地址与邮费规则、更新日期戳（法务存疑项标 `[Pending Legal Review]`） | 二级导航转为顶部横向可滚动 Tab 或下拉选择器；表格/订单卡转为垂直键值卡片 | `default`, `empty-orders`, `form-error`, `faq-accordion-open`, `print-friendly` |

### 6.3 五大高频商业扩展变体接入契约（Future High-Frequency Extensions）
在 `components/18-component-contracts.md` 与 `docs/10-art-direction.md` 中，必须为以下 5 类高频 DTC 扩展场景建立**组件组合与令牌接入规范**（本轮提供明确架构契约与组合配方，无需新建独立页面）：
1. **Bundle / Set Builder（套装组合购）**：基于 PDP 原型扩展，采用“主容器图 + 子单品选择列表（复用 `sf-cartline` 紧凑变体）+ 动态套装总价/节省金额（透明算术，严禁虚构原价）”组合。
2. **Gifting Suite（礼赠体验）**：在 PDP 与 Cart 中通过受控折叠面板/Drawer 接入，包含礼品包装选项（透明标价）、手写贺卡留言输入框（带字符计数与预览字体）及隐藏价格礼品小票开关。
3. **Subscription / Replenishment（周期购/补货）**：限于消耗品品类，在 Buy Box 中采用单选卡片组（`One-time Purchase` vs `Subscribe & Save`），默认不得强制预选周期购，且必须在选项内直接写明发货周期与随时取消承诺。
4. **Product Comparison（同品类横向对比表）**：采用粘性表头（Sticky Header）+ 等宽属性行，支持 2–4 款商品的器型尺寸、容量、材质、适用场景与价格对比，移动端支持左右锁定滑动。
5. **Creator / Community Curation（真实空间与创作者内容）**：复用 Editorial 非对称网格与标准画幅容器，必须标注真实空间来源/创作者署名与所含商品锚点，禁止使用喧宾夺主的社交平台浮层插件污染画布。

---

## 7. 执行状态机：Gate A 与 Gate B 详细步骤（Execution Workflow）

### 7.1 Gate A：只读审计、证据采集与裁定计划（Read-Only Audit & Plan Gate）

> **Gate A 硬性门禁**：在完成以下全部 7 步并向用户输出完整《Gate A 审计与实施计划报告》且**获得用户明确批准前，严禁修改任何业务代码、规范文档或视觉基线**。若当前运行环境为非交互式单次执行宿主（无法暂停等待用户输入），则必须在确认工作区干净且不破坏既有签名基线的前提下，严格按本协议完成可自证的审计与安全闭环，或按第 10 节停止条件明确停机汇报。

- **Step A1 — 工作区安全检查**：
  - 执行 `git status --short` 与 `git diff --stat`。若存在未提交的用户修改且可能被后续操作覆盖，立即触发停止条件并向用户报告。
- **Step A2 — 全量阅读与脚本盘点**：
  - 完整读取第 3 节列出的全部文件，检查 `package.json` 中的 scripts 定义，梳理上游 `ai/*.css` 到 `showcase/dtc-storefront/still-house/assets/css/` 的同步链路与 MD5 校验机制。
- **Step A3 — 真实浏览器多视口基线与 DOM 侦察**：
  - 启动本地静态服务或通过 Playwright 在 `1440px`、`768px`、`375px` 以及无障碍极窄视口 `320px` 下实测五大核心页面（Homepage、PLP、PDP、Cart、Checkout）及 Search/Journal/Legal 代表页。
  - **专项侦察 `CF-09`（PLP 桌面截图异常）**：在 `1440px` 下检查 `shop/index.html` 的筛选侧栏、筛选 Drawer 与 sticky 结果条的 DOM 结构及计算样式，拍下实测截图并与 `.design-qa/expected/win32/shop--1440.png` 逐像素比对，定位根因。
- **Step A4 — 执行 `ui-ux-pro-max` 六维检索与趋势评估**：
  - 完成第 5.1 节规定的 6 次专项检索与第 5.2 节的趋势评估，生成《趋势决策记录表（Trend ADR Table）》。
- **Step A5 — 执行 Design Review 插件初审**：
  - 运行 `design-md-review`、`component-library-alignment`、`design-debt-review`、`accessibility-review`、`design-qa`、`visual-regression-review`，收集所有带文件路径、行号、选择器与截图证据的初始发现（若某项缺少源真值或无法渲染，必须标为 `Inconclusive`，严禁臆测通过）。
- **Step A6 — 编制《冲突登记与裁定表（Conflict Resolution Ledger）》**：
  - 覆盖 `CF-01` 至 `CF-10` 及所有新发现冲突，每一行必须包含：
    `冲突 ID | 证据文件与精确行号 | 相互矛盾的规则文本/代码 | 受影响页面与组件选择器 | 建议裁定方案 | 适用层级（Tier 1/2/3）与范围 | 例外条件 | 自动化/视觉验证方式 | 状态（已裁定 / 待设计负责人 / 待法务）`
- **Step A7 — 输出 Gate A 实施计划并请求批准**：
  - 汇总拟新增/修改/废弃的 Token 清单、`*2` 组件与 `sf-cartline` 处置方案、八大页面原型调整点及代表页面改造范围，请求进入 Gate B。

---

### 7.2 Gate B：自上而下规范重构、代码落地与回归验证（Top-Down Implementation Gate）

获批进入 Gate B 后，**必须严格按照以下 8 个顺序阶段自上而下执行**（严禁先改页面 CSS 再倒推系统规则）：

#### Stage B1：更新全局设计哲学、艺术指导与三层架构（Tier 1 & Tier 2 Docs）
1. 更新 `docs/01-design-philosophy.md` 与 `docs/10-art-direction.md`：
   - 正式写入“Tier 1 系统不变量 / Tier 2 品牌可配置轴 / Tier 3 页面原型契约”三层分离架构。
   - 写入第 2.2 节的 8 条可量化美学准则（字阶比、行宽 `60–72ch`、`text-wrap: balance/pretty`、色彩配比、留白层级比、非对称叙事网格 vs 商业对齐网格、影像画幅与 PDP 四步图像序列）。
   - 将 Display 字体规则从“仅限 H1 和字标”升级为按**“语义角色 + 页面原型 + 视口频次上限”**管理。
   - 将“品牌时刻”从固定 7 个/3 个升级为按页面原型分级配额制（Homepage 3–5、Editorial 2–4、PLP/PDP 1–2、Cart/Checkout/Legal 0–1）。

#### Stage B2：裁定并更新色彩、排版、布局、动效、无障碍与本地化规范（Core Domain Docs）
1. `docs/02-color-system.md` & `ai/AGENTS.md`：正式确立**卡片拓扑三分法**（商品卡无容器直出、编辑卡无框分割、工具/交易卡 Hairline 容器），消除 `AGENTS.md:72` 与 `02-color-system.md:187` 的冲突。
2. `docs/03-typography.md`：明确流体字阶（Fluid Type Scale）、光学字距微调令牌、数字等宽对齐（`tabular-nums` 在价格/数量/表格中的强制应用）及跨品牌字体替换契约。
3. `docs/04-spacing-layout-elevation.md`：定义 Macro / Meso / Micro 三级空间令牌配比、12 列非对称与对称网格切换规则、容器查询（`@container`）挂点规范。
4. `docs/05-motion-iconography.md`：清查所有动效时长与缓动令牌，补充阶梯延迟令牌（如 `--motion-delay-stagger-1/2/3`）以彻底替代 `storefront.css:194` 的裸 `animation-delay`。
5. `docs/06-accessibility-compliance.md`、`docs/07-localization.md`、`docs/08-copywriting.md`：固化 320px 零溢出、200% 缩放、Market + Locale 分离、德语 +35% / 法语 +20% 文本膨胀容错、透明税费/运费披露及 `[Pending Legal Review]` 标注规范。
6. `docs/00-open-decisions.md`：将本轮已裁定的历史悬留项全部闭环归档，仅保留真正需要外部法务或商业负责人拍板的事项。

#### Stage B3：重构组件契约与治理 `*2` 分叉 / `sf-cartline`（Component Contracts）
1. 更新 `components/18-component-contracts.md`：
   - 补齐第 6.2 节的**八大页面原型矩阵**与第 6.3 节的**五大高频扩展变体组合规范**。
   - 对所有 `*2` 品牌第二形态组件作出明确裁决表：
     - **升格为正式组件变体（Formal Variant）**：具有跨品牌通用价值的布局/密度形态（如无容器商品卡、编辑化横向故事卡），统一命名并纳入状态矩阵（`disabled → loading → active → focus-visible → hover → default`）。
     - **收敛为品牌 Token 覆盖（Brand Override）**：仅涉及颜色、字体、圆角、边框粗细的差异，全部通过 `brand-tokens.css` 变量注入解决，废除独立 `*2` 类名。
     - **清理废弃（Deprecate & Remove）**：无实际使用或违背系统一致性的冗余分叉。
   - 明确 `sf-cartline` 的组件契约（DOM 结构、缩略图比例、数量步进器 $\ge 44\times44\text{px}$ 热区、`tabular-nums` 价格对齐、移除操作无障碍标签），并规定在 Still House 购物车页正式接入。

#### Stage B4：更新语义令牌、DTCG 镜像、版本号与 Vendored 同步（Token & Sync Layer）
1. 修改 `ai/tokens.css` 与 `ai/brand-tokens.css`：
   - 每个新增或调整的语义 Token 必须在注释与文档中写明：**语义定义、适用场景、禁止反例（Anti-patterns）**。不为虚假的“可配置性”引入无真实消费场景的空洞旋钮。
2. 同步 `ai/tokens.json`（DTCG 格式镜像）与 `ai/tailwind-theme.css`。
3. 统一全仓版本号（如从分裂的 `v1.6.0` / `v1.7` 统一至经批准的正式版本号），运行同步脚本更新所有 showcase vendored CSS 副本与 MD5 校验清单。

#### Stage B5：更新 Still House 局部契约与跨品牌通用性验证（Brand Kit & Multi-Brand Proof）
1. 更新 `showcase/dtc-storefront/still-house/DESIGN.md` 与 `SCREEN_SPEC.md`：
   - 将 `SCREEN_SPEC.md` 状态从过时的 `candidate` 更新为与已批准基线一致的正式状态。
   - 明确标注：Fraunces 衬线体、Inter 正文、松绿色（Pine Accent）、暖纸色背景（Warm Paper）及静物器皿摄影均属于 **Still House 对 Tier 2 品牌可配置轴的具体实例化**，绝非 Meridian 系统的硬编码默认值。
2. **跨品牌通用性双配置实证（Archetype Beta Stress Test）**：
   - 构建一套与 Still House 截然不同的对比品牌令牌配方（例如 **“Kuro / Norden Tech”**：冷白/石墨高对比表面、几何无衬线 Display 字体、电光钴蓝或琥珀橙强调色、`0px` 锐利圆角、紧凑精密空间密度），在推演或临时沙盒样例中验证：
     - 哪些 `brand-*` Token 发生了变化；
     - 证明 `meridian-ui.css` 与 `site.css` 核心组件**零行代码修改**即可成立；
     - 证明八大页面原型在新品牌下依然保持清晰层级与高转化可读性。

#### Stage B6：修改源层 CSS 与 Still House 局部样式（Source & Showcase CSS）
1. 先修改上游 `ai/meridian-ui.css`、`ai/site.css`（及必要的 `ai/admin.css` 边界保护），完成 vendored 同步。
2. 再清理 `showcase/dtc-storefront/still-house/assets/css/brand-still-house.css` 与 `storefront.css`：
   - 消除 `storefront.css:194` 的原始 `animation-delay` 及所有检索出的硬编码颜色、间距、阴影与字号漂移。
   - 修复 `CF-09`（PLP 桌面端筛选侧栏与 Drawer / Sticky 条的状态与断点逻辑）。

#### Stage B7：重构代表性页面并验证（Representative Pages Implementation）
本轮**严禁盲目重做全部 47 个页面**。集中精力高质量打通以下 **7 类代表页面**，其余页面仅做连带 Token/类名修复与回归保护（若发现必须全站 47 页迁移的系统性问题，必须单独列出范围、成本与风险清单，严禁私自扩大范围）：
1. **首页**：`showcase/dtc-storefront/still-house/index.html`（验证首屏单一焦点、非对称编辑节奏、3–5 个品牌时刻配额、无容器精选商品卡）。
2. **PLP 商品列表**：`showcase/dtc-storefront/still-house/shop/index.html`（验证桌面侧栏 vs 移动 Drawer 互斥、无容器 `4:5` 商品矩阵、空结果与已选筛选态）。
3. **PDP 商品详情**：`showcase/dtc-storefront/still-house/products/arden-carafe/index.html`（验证四步影像序列、Buy Box 信任信息贴近主 CTA、变体/缺货/长标题态、无障碍手风琴）。
4. **购物车**：`showcase/dtc-storefront/still-house/cart/index.html`（正式接入 `sf-cartline`、透明费用汇总卡、空车态、移动端底部 Sticky 结账条）。
5. **结账页**：`showcase/dtc-storefront/still-house/checkout/index.html`（验证零 Display 字体干扰、零品牌营销噪音、就地表单错误恢复、移动端摘要折叠与焦点顺序）。
6. **Search 或 Editorial/Journal 页面 1 个**：验证搜索结果/空状态或 `60ch–70ch` 深度阅读流、Pull Quote 与“文中器物”轻导购衔接。
7. **Account / Service / Legal 工具页面 1 个**：验证零品牌炫技、高清晰度 Hairline 工具卡与 `[Pending Legal Review]` 诚实标注。

#### Stage B8：统一 QA 配置、升级自动化门禁与校准文档（QA Pipeline & Docs Alignment）
1. **根治 `CF-07`（QA 配置双轨制）**：重构 `ai/selfcheck/showcase-visual.mjs`，使其完全从 `showcase/dtc-storefront/still-house/design.qa.yaml` 读取页面列表、视口尺寸、关键交互状态与差异阈值，彻底删除 `.mjs` 中的硬编码副本。
2. **植入第 8.4 节 Playwright 量化美学 `getComputedStyle` 自动断言**：将第 2.2 节的 8 条美学准则直接编译为 `showcase-visual.mjs` 的 DOM 几何与样式计算断言，用数学不等式锁死欧美 DTC 审美下限。
3. **扩展 `CF-08`（状态矩阵覆盖与职责分离）**：在 `design.qa.yaml` 中补充 Drawer 打开、表单错误、空状态、缺货与移动端结账条等关键状态的自动化检查；在文档与脚本中清晰区分“本地签名基线阻塞门禁（`--check`）”与“CI 跨环境报告模式”。
4. **根治 `CF-10`（更新 `README.md`）**：修正 `README.md:43` 等处的过时描述，使其准确反映当前 vendored 同步机制、Token 门禁与 `verify:showcase` 全家桶流水线。

---

## 8. 全面 QA 验收矩阵与门禁命令清单（Verification & Quality Gates）

在宣布 Gate B 完成前，你必须逐一运行并如实记录以下所有检查（**严禁跳过、严禁虚报通过、严禁放宽阈值掩盖失败**）：

### 8.1 必跑自动化命令清单（10 项全量执行）
按顺序执行并记录真实终端退出码（Exit Code）与关键输出摘要：
```bash
npm run lint
npm run verify
npm run showcase:lint
npm run showcase:static
npm run showcase:data
npm run showcase:a11y
npm run showcase:a11y:all
npm run showcase:behavior
npm run showcase:visual -- --check
npm run showcase:perf
npm run verify:showcase
```
> **异常处理纪律**：若任一命令失败，必须定位根因并修复；若因本次有意且获批的规范演进导致 `showcase:visual -- --check` 与旧基线产生预期内差异，必须先生成 before/after/diff 对比图并在报告中逐项解释，**只有在设计负责人明确确认接受有意视觉变化后，方可更新签名基线**（且 Windows `win32` 与 Linux `linux` 基线必须分开管理）。

### 8.2 多视口与全状态视觉验证矩阵（Visual & State Matrix）
使用 Playwright 真实浏览器对核心页面进行全页截图（Full-page）与关键组件区域截图（Region crops），必须覆盖：
- **4 大视口宽度**：
  - `1440px`（桌面宽屏标准基线）
  - `768px`（平板与紧凑分栏断点）
  - `375px`（主流移动端基线）
  - `320px`（WCAG 1.4.10 Reflow 极限无横向滚动条专项验证，`document.documentElement.scrollWidth <= 320`）
- **9 大交互与数据状态**：
  `default`、`hover`、`focus-visible`、`active`、`disabled`、`loading`、`empty`、`error`、`success`。
- **分页面必测场景**：
  - **PLP**：桌面左侧筛选栏常驻且 Drawer 彻底隐藏（`display: none` 或 `visibility: hidden`）；移动端点击 Filter 唤起 Drawer 且焦点正确锁定；已选筛选 Chip 状态；排序切换；零结果空状态（Empty state）。
  - **PDP**：变体切换激活态；缺货态（Out-of-stock，主按钮禁用并提示）；超长商品标题换行不破版；无评价（0 reviews）与无关联推荐时的优雅降级；手风琴展开/收起键盘操作。
  - **Cart / Checkout**：`sf-cartline` 数量增减与移除；空购物车导购态；表单必填项为空或格式错误时的就地错误提示（Inline error）且保留用户输入值；移动端底部 Sticky 支付条不遮挡当前聚焦输入框；完整键盘 Tab 焦点顺序。

### 8.3 本地化膨胀与性能预算专项验证
1. **文本膨胀压力测试（Text Expansion Stress Test）**：
   - 在核心导航、按钮、筛选标签、Buy Box 承诺条与 Checkout 表单标签上注入 **德语（`de-DE`，+35% 字符长度）** 与 **法语（`fr-FR`，+20% 字符长度）** 测试串，验证零文字截断（No unintentional ellipsis）、零重叠、零容器撑破。
   - 验证 Market（货币/税费规则/配送区域）与 Locale（界面语言/日期数字格式）解耦，不退化为硬编码 `en-US` / `$`。
2. **200% 文本缩放测试**：
   - 将根字号放大至 `200%`，验证所有核心购买路径内容完整可读、可点击。
3. **性能与资源审计**：
   - 验证首屏 LCP 图像具备高优先级加载属性（无 `loading="lazy"`，建议 `fetchpriority="high"`）且显式声明 `width`/`height` 或 `aspect-ratio`。
   - 核查字体与图片文件字节数未突破仓库既有性能预算，确认本次改动未引起 CLS、INP 或 Lighthouse 性能分退化。
4. **测试覆盖边界诚实声明**：
   - 若本轮验证仅在 Chromium / Playwright 环境下完成，未在真实 Safari（WebKit）、Firefox（Gecko）以及 NVDA / VoiceOver 读屏软件上进行人工实测，**必须在最终 QA 报告中显式声明该覆盖限制**，严禁宣称“全浏览器/全读屏器 100% 认证通过”。

### 8.4 Playwright 量化美学 `getComputedStyle` 自动断言脚本（直接集成至 `ai/selfcheck/showcase-visual.mjs`）

为彻底消除不同大模型在“前端审美直觉”上的波动，你在 Stage B8 重构 `ai/selfcheck/showcase-visual.mjs` 时，**必须**将以下对应第 2.2 节 8 条量化美学准则的 `runQuantifiedAestheticAssertions(page, routeConfig, viewport)` 函数集成到每次页面快照前/后的校验流水线中（选择器可根据仓库实际 BEM / `sf-*` 命名做精确对齐，但**严禁删减断言维度或放宽数学不等式阈值**）：

```javascript
/**
 * Meridian Design — 8 条量化美学准则 (Section 2.2) Playwright 自动化断言引擎
 * 直接集成至 ai/selfcheck/showcase-visual.mjs，在每个页面与视口渲染稳定后执行。
 *
 * @param {import('playwright').Page} page
 * @param {{ id: string, path: string, archetype: 'homepage'|'plp'|'pdp'|'cart'|'checkout'|'editorial'|'lookbook'|'utility' }} routeConfig
 * @param {{ width: number, height: number }} viewport
 */
export async function runQuantifiedAestheticAssertions(page, routeConfig, viewport) {
  const report = await page.evaluate(
    ({ route, vp }) => {
      const violations = [];
      const isDesktop = vp.width >= 1024;
      const isMobile = vp.width <= 480;

      // 辅助函数：解析 rgb/rgba 为相对亮度 (WCAG Relative Luminance)
      const parseRgba = (str) => {
        if (!str || str === 'transparent') return { r: 0, g: 0, b: 0, a: 0 };
        const m = str.match(/[\d.]+/g);
        if (!m || m.length < 3) return { r: 0, g: 0, b: 0, a: 0 };
        return {
          r: Number(m[0]),
          g: Number(m[1]),
          b: Number(m[2]),
          a: m[3] !== undefined ? Number(m[3]) : 1,
        };
      };
      const getLuminance = ({ r, g, b }) => {
        const [R, G, B] = [r, g, b].map((v) => {
          const s = v / 255;
          return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
        });
        return 0.2126 * R + 0.7152 * G + 0.0722 * B;
      };
      const isVisible = (el) => {
        if (!el) return false;
        const st = window.getComputedStyle(el);
        if (st.display === 'none' || st.visibility === 'hidden' || Number(st.opacity) === 0) {
          return false;
        }
        const rect = el.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0;
      };

      // =========================================================================
      // 准则 0 (P0 底线): 零横向溢出 (320px/375px/768px/1440px 全视口通用)
      // =========================================================================
      const docScrollWidth = document.documentElement.scrollWidth;
      if (docScrollWidth > vp.width + 1) {
        violations.push(
          `[Rule-0 Reflow] 页面发生横向溢出: scrollWidth=${docScrollWidth}px > viewport=${vp.width}px`
        );
      }

      // =========================================================================
      // 准则 1: 首屏 3 秒视觉锚点与字阶对比比 (Desktop >= 2.25:1, Mobile >= 1.75:1)
      // =========================================================================
      const h1 = document.querySelector('main h1, .sf-hero__title, [data-role="primary-headline"]');
      const bodySample = document.querySelector('main p, .sf-body, body');
      if (isVisible(h1) && isVisible(bodySample) && route.archetype !== 'checkout') {
        const h1Size = parseFloat(window.getComputedStyle(h1).fontSize);
        const bodySize = parseFloat(window.getComputedStyle(bodySample).fontSize) || 16;
        const scaleRatio = h1Size / bodySize;
        const minRatio = isDesktop
          ? route.archetype === 'homepage' || route.archetype === 'editorial'
            ? 2.5
            : 2.25
          : 1.75;

        if (scaleRatio < minRatio) {
          violations.push(
            `[Rule-1 TypeScale] 首屏主标题字阶比不足: H1(${h1Size.toFixed(1)}px) / Body(${bodySize.toFixed(1)}px) = ${scaleRatio.toFixed(2)} < 要求下限 ${minRatio}`
          );
        }
      }

      // =========================================================================
      // 准则 2: 排版行宽 (60ch-72ch / <= 780px)、文本平衡 (balance) 与光学字距/等宽数字
      // =========================================================================
      if (isVisible(h1)) {
        const h1Style = window.getComputedStyle(h1);
        const lineHeightRatio = parseFloat(h1Style.lineHeight) / parseFloat(h1Style.fontSize);
        if (lineHeightRatio > 1.28) {
          violations.push(
            `[Rule-2 DisplayLeading] 主标题行高过松散 (${lineHeightRatio.toFixed(2)} > 1.28)，破坏编辑化紧凑张力`
          );
        }
        if (h1Style.textWrap && h1Style.textWrap !== 'balance' && h1Style.textWrapStyle !== 'balance') {
          violations.push(
            `[Rule-2 TextWrap] 主标题未启用 text-wrap: balance (当前为 ${h1Style.textWrap || 'normal'})`
          );
        }
      }

      // 检查长正文段落行宽 (Measure <= 780px，防止跨全屏超长单行)
      const proseParas = Array.from(
        document.querySelectorAll(
          'article p, .sf-prose p, .sf-editorial p, .sf-journal__content p, [data-measure="prose"] p'
        )
      ).filter(isVisible);
      for (const p of proseParas) {
        const rect = p.getBoundingClientRect();
        if (isDesktop && rect.width > 780) {
          violations.push(
            `[Rule-2 Measure] 正文段落行宽超标: ${Math.round(rect.width)}px > 780px (约 72ch 上限)`
          );
          break;
        }
      }

      // 检查所有价格、金额、数量控件必须启用 tabular-nums
      const numericEls = Array.from(
        document.querySelectorAll(
          '.sf-price, [data-price], .sf-cartline__price, .sf-summary__total, [data-numeric="tabular"]'
        )
      ).filter(isVisible);
      for (const numEl of numericEls) {
        const fv = window.getComputedStyle(numEl).fontVariantNumeric;
        if (!fv.includes('tabular-nums')) {
          violations.push(
            `[Rule-2 TabularNums] 价格/金额元素 (${numEl.className || numEl.tagName}) 未启用 font-variant-numeric: tabular-nums (当前: ${fv})`
          );
          break;
        }
      }

      // Checkout 与 Utility 页面严禁滥用装饰性 Display 字体作为普通章节标题
      if (route.archetype === 'checkout') {
        const rootDisplayFont = window
          .getComputedStyle(document.documentElement)
          .getPropertyValue('--font-display')
          .trim()
          .split(',')[0]
          .replace(/['"]/g, '');
        const checkoutHeadings = Array.from(document.querySelectorAll('main h2, main h3, main legend')).filter(
          isVisible
        );
        for (const ch of checkoutHeadings) {
          const ff = window.getComputedStyle(ch).fontFamily;
          if (rootDisplayFont && ff.includes(rootDisplayFont)) {
            violations.push(
              `[Rule-2 ArchetypeFont] Checkout 结账页标题 (${ch.textContent?.trim().slice(0, 20)}) 违规使用了装饰性 Display 字体 (${rootDisplayFont})`
            );
            break;
          }
        }
      }

      // =========================================================================
      // 准则 3: 色彩配比与主转化 CTA 近黑高对比纪律 (HC-05 & Rule-3)
      // =========================================================================
      const primaryCtas = Array.from(
        document.querySelectorAll(
          '.sf-btn--primary, [data-cta="primary"], button[type="submit"].sf-btn, .sf-buybox__submit'
        )
      ).filter(isVisible);
      for (const cta of primaryCtas) {
        const bg = parseRgba(window.getComputedStyle(cta).backgroundColor);
        const lum = getLuminance(bg);
        // 主购买 CTA 必须为深墨色/近黑 (Luminance <= 0.12) 或深色背景上的纯白反色按钮
        const isHighContrastDark = bg.a >= 0.9 && lum <= 0.12;
        const isHighContrastLightOnDark = bg.a >= 0.9 && lum >= 0.85;
        if (!isHighContrastDark && !isHighContrastLightOnDark) {
          violations.push(
            `[Rule-3 PrimaryCTA] 主转化 CTA (${cta.textContent?.trim().slice(0, 20)}) 违反近黑高对比纪律: background=${window.getComputedStyle(cta).backgroundColor}, luminance=${lum.toFixed(3)}`
          );
        }
      }

      // =========================================================================
      // 准则 4: 留白与空间层级法则 (Macro >= 2 * Meso, 叙事页画布留白 >= 30%)
      // =========================================================================
      const sections = Array.from(
        document.querySelectorAll('main > section, .sf-section, [data-section]')
      ).filter(isVisible);
      if (sections.length >= 2) {
        const sStyle = window.getComputedStyle(sections[1]);
        const macroSpace = Math.max(
          parseFloat(sStyle.paddingTop) || 0,
          parseFloat(sStyle.marginTop) || 0,
          parseFloat(sStyle.paddingBottom) || 0
        );
        const minMacro = isDesktop ? 72 : 44;
        if (macroSpace < minMacro) {
          violations.push(
            `[Rule-4 MacroSpace] Section 级宏观垂直留白不足: ${macroSpace}px < ${minMacro}px (${isDesktop ? 'Desktop' : 'Mobile'})`
          );
        }
      }

      // =========================================================================
      // 准则 5: 网格韵律 (叙事页非对称张力 vs 商业页同行严苛基线对齐)
      // =========================================================================
      if (isDesktop && (route.archetype === 'homepage' || route.archetype === 'editorial')) {
        const splitGrids = Array.from(
          document.querySelectorAll('.sf-grid--asymmetric, [data-grid="asymmetric"], .sf-editorial-split')
        ).filter(isVisible);
        for (const grid of splitGrids) {
          const children = Array.from(grid.children).filter(isVisible);
          if (children.length === 2) {
            const w1 = children[0].getBoundingClientRect().width;
            const w2 = children[1].getBoundingClientRect().width;
            const ratio = Math.max(w1, w2) / Math.max(1, Math.min(w1, w2));
            if (ratio < 1.2) {
              violations.push(
                `[Rule-5 AsymmetricGrid] 叙事非对称网格退化为平庸均分 (50:50): 左右列宽比=${ratio.toFixed(2)} < 1.20`
              );
            }
          }
        }
      }

      // =========================================================================
      // 准则 6 & 7: 商品卡无容器画布直出契约 + 4:5 画幅一致性 + 同行扫描轴对齐
      // =========================================================================
      const productCards = Array.from(
        document.querySelectorAll('.sf-product-card, [data-component="product-card"]')
      ).filter(isVisible);

      const rowBuckets = new Map();
      for (const card of productCards) {
        const cs = window.getComputedStyle(card);
        const bg = parseRgba(cs.backgroundColor);
        const borderTop = parseFloat(cs.borderTopWidth) || 0;
        const borderRight = parseFloat(cs.borderRightWidth) || 0;
        const hasBoxShadow = cs.boxShadow && cs.boxShadow !== 'none';

        // 准则 7: 商品卡必须无底色、无边框、无阴影 (Containerless on Canvas)
        if (bg.a > 0.01 || borderTop > 0 || borderRight > 0 || hasBoxShadow) {
          violations.push(
            `[Rule-7 ContainerlessCard] 商品卡违反无容器直出契约: bg=${cs.backgroundColor}, border=${borderTop}px, shadow=${cs.boxShadow}`
          );
          break;
        }

        // 准则 6: 商品主图画幅比例锁定 (4:5 = 0.80 或 3:4 = 0.75，容差 ±0.04)
        const media = card.querySelector('img, .sf-product-card__media, picture');
        if (isVisible(media)) {
          const mRect = media.getBoundingClientRect();
          if (mRect.height > 0) {
            const aspect = mRect.width / mRect.height;
            const isStandardPortrait = Math.abs(aspect - 0.8) <= 0.04 || Math.abs(aspect - 0.75) <= 0.04;
            if (!isStandardPortrait) {
              violations.push(
                `[Rule-6 ImageAspect] 商品卡主图违背 4:5 (0.80) 或 3:4 (0.75) 竖向画幅契约: 实测宽高比=${aspect.toFixed(3)} (${Math.round(mRect.width)}x${Math.round(mRect.height)})`
              );
              break;
            }
          }
          // 按 Top 坐标归组同一行卡片，校验图片底边水平对齐 (Rule-5 商业扫描轴)
          const rowKey = Math.round(card.getBoundingClientRect().top / 10) * 10;
          if (!rowBuckets.has(rowKey)) rowBuckets.set(rowKey, []);
          rowBuckets.get(rowKey).push(mRect.bottom);
        }
      }

      for (const [rowTop, bottoms] of rowBuckets.entries()) {
        if (bottoms.length >= 2) {
          const maxDiff = Math.max(...bottoms) - Math.min(...bottoms);
          if (maxDiff > 2.5) {
            violations.push(
              `[Rule-5/6 RowAlignment] 同一行商品卡 (top≈${rowTop}px) 图片底边未对齐，高低差=${maxDiff.toFixed(1)}px > 2.5px`
            );
            break;
          }
        }
      }

      // =========================================================================
      // 准则 8: 移动端拇指热区 (>= 44x44px) 与 PLP 桌面侧栏/Drawer 互斥 (CF-09 根治断言)
      // =========================================================================
      if (route.archetype === 'plp' && isDesktop) {
        const filterDrawer = document.querySelector(
          '.sf-filter-drawer, [data-component="filter-drawer"], #filter-drawer'
        );
        if (filterDrawer && isVisible(filterDrawer)) {
          const dRect = filterDrawer.getBoundingClientRect();
          const inViewport = dRect.right > 0 && dRect.left < vp.width;
          if (inViewport) {
            violations.push(
              `[Rule-8 / CF-09 DrawerLeak] PLP 桌面端 (1440px) 筛选 Drawer 处于可见/未收起状态，与桌面筛选侧栏发生状态冲突`
            );
          }
        }
      }

      if (isMobile) {
        const touchTargets = Array.from(
          document.querySelectorAll(
            'button, a.sf-btn, input[type="checkbox"], input[type="radio"], .sf-qty-btn, [data-touch-target]'
          )
        ).filter(isVisible);
        for (const target of touchTargets) {
          const r = target.getBoundingClientRect();
          if (r.width < 43.5 || r.height < 43.5) {
            violations.push(
              `[Rule-8 TouchTarget] 移动端交互控件 (${target.className || target.tagName}: "${target.textContent?.trim().slice(0, 15)}") 触控尺寸不达标: ${Math.round(r.width)}x${Math.round(r.height)}px < 44x44px`
            );
            break;
          }
        }
      }

      return violations;
    },
    { route: routeConfig, vp: viewport }
  );

  if (report.length > 0) {
    const errorMsg = [
      `\n❌ [Quantified Aesthetics Gate Failed] 页面 "${routeConfig.id}" (${viewport.width}x${viewport.height}) 违反 ${report.length} 项量化美学准则:`,
      ...report.map((v, idx) => `   ${idx + 1}. ${v}`),
    ].join('\n');
    throw new Error(errorMsg);
  }
}
```

---

## 9. 十大强制交付物清单（Mandatory Deliverables Structure）

任务完成时，你必须按以下 10 个模块结构化输出交付报告与代码变更（每个结论必须附带**精确文件路径、行号/选择器、截图/报告路径、预期规则、实测结果、严重度与修复方式**）：

1. **变更摘要（Executive Change Summary）**：
   - 改了什么、为什么改、哪些原有过时/冲突规则被正式废止或替换。
2. **冲突裁定总表（Conflict Resolution Ledger）**：
   - 覆盖 `CF-01` 至 `CF-10` 及新发现项的完整证据链、裁定结论、适用层级（Tier 1/2/3）、例外条件与责任状态（`已裁定` / `待设计负责人` / `待法务`）。
3. **更新后的全局设计规范（Updated Global Specs）**：
   - `docs/01` 至 `docs/10` 及 `ai/AGENTS.md` 的核心架构升级点摘要（三层分离模型、卡片拓扑三分法、8 条量化美学准则、Display 字体三维治理、品牌时刻分级配额）。
4. **更新后的组件契约（Updated Component Contracts）**：
   - `components/18-component-contracts.md` 的变更明细：`*2` 组件处置结果（正式化/收敛为品牌覆盖/删除）、`sf-cartline` 接入契约、组件状态机矩阵与品牌覆盖边界。
5. **更新后的 Still House 局部契约与页面规格（Still House Local Contracts）**：
   - `DESIGN.md` 与 `SCREEN_SPEC.md` 状态转正说明，以及 Still House 作为 Tier 2 品牌实例的映射关系。
6. **令牌与工程实现变更（Token & Implementation Diff）**：
   - 新增/修改/废弃的语义 Token 清单（含语义、正例、反例）、统一后的版本号、`tokens.json` DTCG 镜像同步结果、vendored CSS 与 MD5 清单校验结果。
7. **八大页面原型矩阵与品牌可配置轴说明书（Archetype Matrix & Multi-Brand Proof）**：
   - 8 类核心页面原型 + 5 类扩展变体契约，以及“Still House vs 对比品牌（Archetype Beta）”跨品类换肤推演/实证记录。
8. **前沿趋势决策记录（Trend ADR Log）**：
   - 方向 A（视觉艺术）与方向 B（交互机制）全部候选趋势的采纳、改造后采纳与拒绝理由表。
9. **全量 QA 与视觉审查报告（Comprehensive QA & Visual Review Report）**：
   - 10 条自动化门禁命令的真实执行日志与结果（含第 8.4 节 Playwright 量化美学 `getComputedStyle` 断言通过日志）；
   - Design Review 六大子技能的逐项审查结论；
   - 320 / 375 / 768 / 1440 多视口与关键交互状态截图证据及像素 diff 分析；
   - 德语/法语文本膨胀与无障碍复验结果；
   - 未覆盖范围（如 Safari/Firefox/VoiceOver 实机）与残余风险诚实披露。
10. **后续迁移路线图（Follow-up Migration Roadmap）**：
    - 剩余非核心页面（47 页中本轮未深度重构的页面）分类清单：哪些已通过共享组件自动获益可直接沿用、哪些需在下一批次按新原型矩阵迁移，绝不把未迁移页面虚报为已完成。

---

## 10. 停机与升级熔断条件（Stop & Escalation Triggers）

在执行过程中，一旦遇到以下任一情况，**必须立即停止修改并向用户发起升级请示**，严禁擅自绕过或降级标准：

1. **脏工作区冲突**：`git status --short` 显示存在未提交的用户修改，且位于本次拟修改的文件集合内。
2. **商业定位或法务越权**：某项优化需要实质性改变 Still House 的核心品牌定位、目标客群定价策略或法律免责条款口径，且缺乏负责人书面决策。
3. **签名视觉基线重大偏离**：某条规范冲突的裁定将显著改变已批准的 Windows `v3` / Linux `v2` 视觉基线外观，在覆写 `.design-qa/expected/` 前必须暂停并呈交 visual diff 请求设计负责人签字。
4. **渲染或真值缺失**：本地浏览器环境无法启动真实渲染，或某项对比缺失源设计真值（此时必须标记为 `Inconclusive` 并停机汇报，严禁盲改代码或凭想象判定通过）。
5. **范围失控风险**：在修复代表页面时发现某项底层 DOM 契约变更会导致其余 40+ 个页面大面积破版，必须停机汇报全站迁移的影响范围、工作量与回滚风险，由用户决定是否扩大范围。
6. **门禁死锁**：自动化门禁（如 axe 无障碍、视觉回归或性能预算）持续失败，且在不降低检验标准或篡改阈值的前提下无法自动修复。
