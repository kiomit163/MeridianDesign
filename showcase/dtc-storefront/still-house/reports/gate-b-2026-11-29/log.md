# Gate B log 2026-11-29

## B1 · 哲学 / 艺术方向 / 三层架构（2026-11-29）

### B1-1 Display 字体三维矩阵
- 编辑：docs/10-art-direction.md §五 三条硬规则第 1 条 → 附录 C-1 矩阵 + 两句
- 验证：`grep -n "H3、P、SPAN" docs/10-art-direction.md`
```
173:display 字体只允许出现在矩阵列出的语义角色上；H3、P、SPAN、按钮、表头、数字、价格、导航一律 sans。品牌字标 `a.sf-brand` 永远允许。
```

### B1-2 品牌时刻分级配额
- 编辑：docs/10-art-direction.md §7.2 问题 3 → 附录 C-2 配额表 + 计数口径
- 验证：`grep -n "< 3 个即为未完成" docs/10-art-direction.md` →（空；0 行）
- 验证：`grep -n "3–5" docs/10-art-direction.md`
```
216:| Homepage | 3–5 |
```

### B1-3 三层分离模型 + 8 条量化准则
- 编辑：docs/01-design-philosophy.md 追加 §五（协议 L206–258 逐字）+ §六（附录 C-3 表）
- 验证：`grep -c "Tier 1" docs/01-design-philosophy.md` → 3
- 验证：`grep -nE "2\.75|≥80|1\.25|≤0\.03|≤2px|1\.05" docs/01-design-philosophy.md` →（空；0 行）

## B2 · 领域规范（docs + AGENTS.md）

### B2-1 卡片三分法
- 编辑：ai/AGENTS.md:72 Shell topology → "Canvas（--m-bg-page）+ 按卡型分层"；docs/02:145 → 引用 §5.2；docs/02:187 删除"透明 1px 盒模型"措辞；docs/02 §5.2 写入附录 A-1
- `grep -n "透明 1px 盒模型" docs/02-color-system.md` →（空；0 行）
- `grep -n "商品卡（无容器）" docs/02-color-system.md`
```
193:| 商品卡（无容器） | 透明 | 无 | 无 | PLP / 搜索 / 推荐商品卡 `.sf-pcard*` |
```

### B2-2 字距令牌 + tabular-nums
- 编辑：docs/03 §4.1 新增表 2 行 + 数字等宽选择器规则句
- `grep -n "tracking-wider" docs/03-typography.md`
```
122:| `--m-tracking-wider` | 0.06em | 全大写 eyebrow/kicker |
```

### B2-3 z 阶梯 8 级
- 编辑：docs/04 §四 6 级代码块 → 附录 A-2 表；ai/AGENTS.md:51 → A-4 句
- `grep -n "sticky-cta" docs/04-spacing-layout-elevation.md` → 106 行命中
- `grep -c "raised.*10" docs/04-spacing-layout-elevation.md` → 1

### B2-4 动效令牌
- 编辑：docs/05 时长阶梯后新增"阶梯与周期令牌"（A-3）
- `grep -n "m-stagger-step" docs/05-motion-iconography.md` → 27 行命中
- 观察（未改）：docs/05 §模式库"列表 stagger 每项延迟 40ms"与 A-3 的 60ms 并存；按契约未改基线文案，已列入报告 §7 待裁定项。

### B2-5 reduced-motion 口径
- 编辑：ai/AGENTS.md:102 → A-5
- `grep -n "do not add per-component overrides" ai/AGENTS.md` →（空；0 行）

### B2-6 触控口径
- 编辑：ai/AGENTS.md:107 → A-6
- `grep -n "≥44×44" ai/AGENTS.md` → 107 行命中

### B2-7 验证口径
- 编辑：docs/06、07、08 各追加"## 验证口径（v1.7.0）"（A-7）
- `grep -ln "Pending Legal Review" docs/06-*.md docs/07-*.md docs/08-*.md`
```
docs/06-accessibility-compliance.md
docs/07-localization.md
docs/08-copywriting.md
```

### B2-8 开放决策
- 编辑：docs/00 追加 O-新1…O-新4（O11 未动）
- `grep -c "Gate B" docs/00-open-decisions.md` → 3

## B3 · 组件契约（components/18-component-contracts.md）

### B3-1 `*2` 变体登记表
- 编辑：新增"`*2` 变体登记（Still House 品牌第二形态）"节，抄录附录 A-8 九组 + 判定口径
- `grep -c "sf-pcard2" components/18-component-contracts.md` → 2

### B3-2 `sf-cartline` 契约
- 编辑：新增"`sf-cartline` 契约"节（附录 A-9）
- `grep -n "sf-cartline" components/18-component-contracts.md` → 225/227/238 行命中

### B3-3 局部 z 规则
- 编辑：:103 "z-index:1" → "在 `.sf-pcard` 的 `isolation: isolate` 层叠上下文内使用 `z-index: 1`"
- `grep -n "isolation: isolate" components/18-component-contracts.md` → 103 行命中

### B3-4 HC-06 状态矩阵
- 编辑：新增"HC-06 状态矩阵"节（9 组件 × 9 态，✓/—）
- `grep -n "focus-visible" components/18-component-contracts.md` → 234 行表头命中

## B4 · 令牌 / 版本 / 同步

### B4-1 ai/tokens.css
- 编辑：:2 v1.7.0；:195-196 tracking wide/wider；:245-246 stagger/shimmer；:310 bg-editorial；:614 touch-min；移动端 @media（:957-971）追加 --m-btn-h-sm / --m-tool-h / --m-tool-h-sm 覆盖
- 验证：`grep -nE "m-tracking-wide|m-tracking-wider|m-stagger-step|m-duration-shimmer|m-bg-editorial|m-touch-min" ai/tokens.css` → 9 行（195/196/245/246/310/614/967/968/969）
- 验证：`grep -n "v1.6.0" ai/tokens.css` →（空；0 行）

### B4-2 ai/tokens.json
- 编辑：$version 1.7.0；typography.tracking += wide/wider；color.semantic.light += bg-editorial；motion.duration-ms += shimmer、motion += m-stagger-step；a11y-contract += touch-min
- 验证：`node -e "JSON.parse(...)"` → `json ok`；`grep -c "m-stagger-step" ai/tokens.json` → 1
- 必要测试对齐（非阈值变更）：tokens-sync.test.mjs 的 duration 键映射支持命名键（shimmer），新增 motion.m-stagger-step 归属与断言、a11y-contract.touch-min 归属（执行面 runtime-a11y）
- 验证：`node --test ai/selfcheck/tokens-sync.test.mjs` → 19 pass / 0 fail

### B4-3 ai/tailwind-theme.css
- 编辑：--tracking-wide / --tracking-wider / --color-editorial / --stagger-step / --duration-shimmer / --spacing-touch-min
- 验证：`grep -c "m-bg-editorial" ai/tailwind-theme.css` ≥1（--color-editorial 值行）

### B4-4 版本号七源 + 页脚
- 编辑：package.json 1.7.0；README v1.7.0 · 2026-11-29；design-system.html :6/:154/:908 v1.7.0；ai/meridian-ui.css 头 v1.7.0；acceptance.test.mjs A11 改 v1.7.0 + 新增页脚断言；CHANGELOG 追加 `## v1.7.0 — 2026-11-29`
- 验证：`grep -rnE "1\.6\.0|v1\.5\.0" package.json README.md design-system.html ai/tokens.css ai/tokens.json` →（空；0 行）

### B4-5 vendored 同步
- 无同步脚本（仅 showcase-vendor-sync.test.mjs）；按现有行格式重算 md5
- 复制：ai/tokens.css → vendor；**ai/meridian-ui.css 也复制**（B4-4 改了版本头，HC-01 闭合要求；B4-5 原文假设"其余三个未改"在此不再成立，记录差异）
- 更新 assets_md5.txt：tokens.css `46de3187b84931933a00f222b92a2c7f`、meridian-ui.css `0c824f3d7fe08656609dcc99b1e7f7a5`
- 验证：`npm run showcase:data` → exit=0（12 pass / 0 fail；vendor 闭合两条 PASS）

### B4-6 停点 1（软）
- `git diff --stat`：25 files changed, 291 insertions(+), 43 deletions(-)
- 文件清单全部落在 §6 范围（docs/00–10、AGENTS、components/18、ai/tokens.*、tailwind、package.json、README、design-system.html、acceptance、tokens-sync、CHANGELOG、vendored 三件+md5）；无 §6 外文件 → 继续

## B5 · 局部契约 + 跨品牌实证

### B5-1 DESIGN.md
- 编辑：:3 追加"Gate B 修订 2026-11-29，基线待重签（停点 3）"；:59 sf-cartline 行改为"已接入购物车页与抽屉（Gate B）"（保持 4 列结构，原文 3 列句与表头不符，按 4 列落地并记录）；:110 115→119；新增 §11 Tier-2 实例化（附录 A-12）
- `grep -n "115 个" DESIGN.md` →（空；0 行）
- `grep -n "Tier-2 实例化" DESIGN.md` → 114 行

### B5-2 SCREEN_SPEC.md
- 编辑：:3 candidate → approved (pending baseline re-sign, Gate B)；:10 触控口径；:26 <768→<1024；:27 筛选组 details/summary；§6 追加 demo 种子明示
- `grep -nE "<768|fieldset/legend" SCREEN_SPEC.md` →（空；0 行）

### B5-3 design.qa.yaml
- 编辑：static.allow += favicon_data_uri_raw_hex；顶层 += demo_policy
- `grep -n "favicon" design.qa.yaml` → 36 行

### B5-4 Archetype Beta 沙盒
- 沙盒：3 页（home/shop/pdp）1440 全页截图；brand-kuro.css = 附录 A-13；断言 = Rule-0 / Rule-3 CTA 亮度 / Rule-7 卡片
- 结果：home/shop/pdp 均 `violations: []`（CTA 3/3/2，卡片 4/8/3）
- 证据：`reports/gate-b-2026-11-29/BETA-EVIDENCE.md`；沙盒已 `rm -rf`（仅删自建目录）
- 偏差（L1）：`git diff --stat ai/meridian-ui.css ai/site.css` = `ai/meridian-ui.css | 2 +-`（B4-4 版本头 v1.7.0）；site.css 空。Beta 换肤本身 0 行核心 CSS 改动；"必须为空"因 B4-4 先行而不可能成立，如实记录，不回滚版本号。

## B6 · 源层 CSS → vendored → Still House CSS（进行中）

### B6-1 site.css .rv 延迟
- 编辑：ai/site.css:670-675 → A-14 calc(var(--m-stagger-step) * N)
- 验证：`grep -n "animation-delay: [0-9]" ai/site.css` →（待跑）

### B6-2 meridian-ui.css 移动热区
- 判定：`.m-tool--square` 宽高走 `--m-tool-h`（token，已在 B4-1 的 ≤767 块覆盖为 44）；`.m-chip` 高 28px、`.m-tab` 高 39px 为字面值
- 编辑：ai/meridian-ui.css 末尾追加 A-15（@media ≤480：m-tool--square/m-chip/m-tab min-height + square min-width）
- 验证：并入 B8-4 `[mobile-floor]`

### B6-3 vendored 同步
- 复制 meridian-ui.css、site.css → vendor，更新 assets_md5.txt（meridian-ui `f6740a95…`、site `d3cd059d…`）
- `npm run showcase:data` → exit=0（12 pass）

### B6-4 storefront.css 字距 9 处
（行号, 旧值, 新值）
- 42, 0.02em, var(--m-tracking-wide)
- 149, 0.06em, var(--m-tracking-wider)
- 187, 0.04em, var(--m-tracking-wider)
- 776, 0.1em, var(--m-tracking-wider)
- 870, 0.08em, var(--m-tracking-wider)
- 982, 0.04em, var(--m-tracking-wider)
- 1278, 0.04em, var(--m-tracking-wider)
- 1296, 0.08em, var(--m-tracking-wider)
- 1304, 0.08em, var(--m-tracking-wider)
- `grep -nE "letter-spacing:\s*\.?[0-9.]+em"` →（空；0 行）

### B6-5 / B6-6 stagger 与 shimmer
- 194: 20ms → calc(var(--m-stagger-step) / 3)；195: 40ms → calc(var(--m-stagger-step) / 1.5)
- 565: calc(var(--m-duration-600) * 2.5) → var(--m-duration-shimmer)

### B6-7 玻璃回退
- 编辑：.sf-copaybar 规则后追加 @supports not + prefers-reduced-transparency（--m-bg-chrome 存在，未降级）

### B6-8 isolation
- 编辑：.sf-pcard2 追加 isolation: isolate

### B6-9 桌面隐藏筛选抽屉
- 编辑：.sf-filterdrawer 规则后追加 @media (min-width:1024px){ .sf-filterdrawer{display:none} }

### B6-10 Display 收敛判定表（改前记录）

| 选择器 | 标签 | 页面 | C-1 判定 | 动作 |
|---|---|---|---|---|
| .sf-post2 h3 | H3 | home / journal / search | H3 禁 display | 改 sans |
| .sf-newsletter h2 | H2 | home / journal / shop / about / craft / collections / care | H2 仅 Homepage(≤2 叙事)/Journal；该选择器跨 PLP/Utility | 改 sans |
| .sf-footer__promise | P | 45+ 页 | P 禁 display | 改 sans |
| .sf-collection-note h3 | H3 | shop | H3 禁 display | 改 sans |
| .sf-reviews2__score .big | SPAN（数字） | pdp | 数字禁 display | 改 sans + tabular-nums |
| .sf-chapter h2 | H2 | about | H2 非 Homepage/Journal | 改 sans |
| .sf-h2（ai/site.css，B6-10 列出的 storefront 之外源层） | H2 | home×4 / pdp Reviews / care / journal index | 仅 home ≤2 叙事/Journal 允许；该选择器跨 PDP/Utility | 改 sans（源层，矩阵驱动） |
| .sf-prose h2（ai/site.css） | H2 | journal（允许）/ legal（禁） | 跨 Utility（legal）使用 | 改 sans（允许≠必须） |

保留：`.sf-brand`（字标，永远允许）、`.sf-h1`/`.sf-display*` 作用于 H1、home 的 1 处 `h2.sf-display-sm`（叙事 H2 ≤2）、`.sf-prose blockquote`（引言允许）。
说明：site.css 两处不在 B6-10 字面清单，但 Q-3 判据覆盖全部标签；不改则 home（5 个 display H2）、pdp、legal 必然违规。按 C-1 矩阵执行并在此记录，供停点 2 复核。

### B6-10 执行结果
- storefront.css 6 处改 sans（post2 h3 / newsletter h2 / footer promise / collection-note h3 / reviews2 .big(+tabular) / chapter h2）；site.css `.sf-h2`、`.sf-prose h2` 改 sans（源层，记录于判定表）
- 验证：`grep -c "m-font-display" storefront.css` → 0；Q-3 留待 B8-2 复核

### B6-11 PDP 行宽
- recon `pdp@1440.assertions.aligned` 的 6 个 920px `p` 来自 `article.sf-reviewitem`（评论正文），非 `.sf-acc` 详情段；对 `.sf-reviewitem` 追加 `max-inline-size: 72ch`
- 验证：Rule-2 Measure 留待 B8-2

### B6-12 叙事带暖纸（D-5）
- brand-still-house.css `:root` 追加 `--m-bg-editorial: var(--m-paper-warm);`（43 行）
- 前提核对：`.sf-band` 实际定义在 `ai/site.css:151` 且用 `--m-bg-band`（非 `--m-bg-inset`）；按指令"不是则记录并跳过"本应跳过，但 D-5 要求消费。处理：在源层 `ai/site.css` 将 `.sf-band` 背景改为 `var(--m-bg-editorial)`（系统默认=inset，Still House=暖纸）；`.sf-brandband` 为品牌绿，未动。
- 验证：`grep -rn "m-bg-editorial" assets/css/` → 1 行（brand 覆盖）；**判据要求 ≥2 未达成**——消费点在源层 ai/site.css，assets/css/ 只含品牌覆盖。如实记录为部分完成，待报告裁定。

### B6 收尾验证
- `grep -E "animation-delay: [0-9]" ai/site.css` → 0；storefront.css → 0
- `grep -nE "letter-spacing:…em" storefront.css` → 0
- `grep -n "2.5)"` → 0；`@supports not` → 810 行；`isolation: isolate` → 308 行；`min-width: 1024px` → 548/1275 行
- `!important` 计数：现 1 = HEAD 1（未新增）
- `npm run showcase:data` → exit=0

## B7 · 七个代表页 + 连带机械改动

### B7-1 hidden/inert
- 脚本 `apply-hidden-inert.mjs`（附录 A-17，lightbox 类名 `sf-lightbox` 已核实）
- dry-run/applied：`{"cart-drawer":45,"filter-drawer":4,"lightbox":11}`
- 属性纯度（字面判据）：`... | grep -vE 'hidden|inert' | wc -l` → **11**（全是 lightbox 的 `-` 行：原标记无 `aria-hidden`，判据把删除行也计入）
- 等价判据（只看新增行）：`grep -E '^\+[^+]' | grep -vE 'hidden|inert' | wc -l` → **0**
- 如实记录：字面 0 在“新增 aria-hidden 到原本无该属性的标签”时不可能成立；以新增行纯度 0 为准。

### B7-2 触发器 ARIA
- 脚本 `apply-trigger-aria.mjs`：`{"filter-drawer-id":4,"cart-drawer-id":45,"search-panel-id":45,"filter-trigger":4,"cart-trigger":45,"search-trigger":45}`
- `grep -c 'aria-controls="filter-drawer"' shop/index.html` → 1
- cart/search 抽屉补 id：`cart-drawer` / `search-panel`

### B7-3 site.js
- openLayer：`root.inert = false`；closeLayer：`root.inert = true`（setTimeout 内）
- aria-expanded 单点维护：open/closeLayer 按 `aria-controls=root.id` 同步（覆盖 filter/cart/search）
- 演示种子：A-18 改写（仅 `?demo=1` 或 `[data-demo-cart]`）；空态按钮 + 说明插入 45 个抽屉 + 1 个购物车页（误插的 wishlist/搜索零结果已回退）
- 验证：`node --check` ok；`grep -n inert` → 2 行；`grep -rc data-demo-cart` → 45 文件 / 46 处

### B7-4 sf-cartline 接入
- 结构：96px 4:5 图 + title(名称/价格 tabular) + 变体 + `.m-stepper`(44) + `.rm`(可达 "Remove <name>")
- site.css 补 `.sf-cartline__price`（tabular）与 ≤480 移除按钮 ≥44
- `npm run showcase:behavior` → PASS (26 checks, 0 failing)（首轮）

### B7-5 PDP
- lightbox 由 B7-1；步进器已是 `.m-stepper`（44）；`.sf-gallery2__zoom` ≤480 min 44×44（追加在 storefront.css 末尾）

### B7-6 Journal
- HTML：body 首行 `.sf-progress`；CSS：进度条 + ≥1024 `.sf-toc` sticky（top `--m-header-h`）；JS：A-19 滚动进度
- 验证：`node --check`；sticky 计算样式留待 B8

### B7-7 Utility
- legal/terms：H1 `.sf-h1`（Utility H1 允许 display）；H2 `.sf-prose h2` 已 sans；P sans
- 文案无“已验证/保证/合规认证”类声明 → 按指令不加 `[Pending Legal Review]`

### B7-8 PLP 原语化
- 4 个 PLP：复选框 → `.m-check`（104 处 box 插入）、色板 → `.m-swatch`（36 处，`--sw`→`--m-swatch-color`）；JS 同步 `.is-selected`
- 删除 storefront.css 的 `.sf-opt input` 与 `.sf-swatches-row button*` 旧规则（避免覆盖原语）
- select：仅提供 `.m-select-wrap` 包装原语，无独立外观类 → 记录“无原语，保留”
- `.sf-clearall` ≤480 min-height 44

### B7-9 Checkout Apply
- `--m-btn-h-md` 36→44（≤767 移动块，D-3 补口；B4-1 原覆盖不含 md）→ Apply/Cancel 自动 ≥44

### B7-10 停点 2
- before=HEAD worktree 截图；after=工作区；diff 报告：`stop2/compare/reports/visual-win32-2026-11-29.json`
- 21 张：9 张 size-mismatch（高度变化）、9 张 diff（0.164%–11.896%）、3 张 pass（checkout 768/1440 等 ≤0.1%）
- 摘要：`stop2/SUMMARY.md`；worktree 已 remove
- 说明：脚本 `--root` 不影响导航路径（写死主仓），before 必须用工作树内脚本运行；已按此执行

## B8 · QA 与文档

### B8-1 design.qa.yaml 唯一配置源
- 新建 `ai/selfcheck/lib/qa-yaml.mjs`（附录 E 逐字）+ `ai/selfcheck/qa-yaml.test.mjs`
- 测试：`node --test ai/selfcheck/qa-yaml.test.mjs` → 1 pass
- `showcase-visual.mjs` 改读 YAML：pages/viewports/threshold/tolerance/masks；CLI 仍可覆盖
- `node ai/selfcheck/showcase-visual.mjs --help` → pages 10、viewports [375,768,1440]、threshold 0.001、tolerance 12、masks 三项（与 YAML 一致；YAML routes 与旧硬编码列表无差异）
- `npm test` 并入 `npm run lint` → 317 tests pass（见 B8-7）

### B8-2 量化断言
- 新建 `ai/selfcheck/lib/quantified-aesthetic.mjs`：§8.4 逐字移植 + 附录 B 选择器对齐（filterdrawer / pcard2 / m-btn--cta|primary / stepper / summary .v / reviews2 .big / `[data-price]` 含数字 / sr-only 排除 / 正文排除 eyebrow… / `.sf-section` 为主 + n/a / `--m-font-display` / 收集全部违规）+ Q-3 display 矩阵（homepage h2Max 2、editorial allowH2、H1 内 span 允许）
- `showcase-visual.mjs` 每次截图后调用，写入 `quantified`；`--check` 失败 → 退出非 0
- 验证：7 页 × 3 视口 → **0 违规**，Rule-4 n/a 15 条显式记录；30 张正式路由 → quant_failures 0 / notes 21
- 配套：四个非对称容器加 `data-grid="asymmetric"`；首页商品卡色板 → `.m-swatch`（145 处）；`.m-tag` 移动 44

### B8-3 运行时断言
- `showcase-behavior.mjs` 新增：Q-1（shop + PDP lightbox）、Tab 步进 80 次、Q-2（checkout@375 / journal@1440）
- `npm run showcase:behavior` → PASS (31 checks, 0 failing)

### B8-4 [mobile-floor] 扩展
- `runtime-a11y.mjs` 新 `[mobile-floor-all]`：≤480 全部 `button/a[href]/input/select/[role=button]/[data-touch-target]` ≥44×44；文本链接（无 btn/button 类、非 role=button）除外；仅 showcase 页执行（design-system 演示层不属 B8-4 验收面）
- 修复：`.sf-line__rm` ≤480 44；`.m-tag` 44
- `npm run showcase:a11y:all` → PASS (47 pages × 3 viewports = 141 combos)

### B8-5 状态矩阵
- `design.qa.yaml` 追加 `states:`（7 页 × 适用态 + 触发动作）
- **降级**：`showcase-visual.mjs` 未接入状态截图 → 报告注明"状态截图：未实现"，映射到 behavior 断言

### B8-6 README
- :41-43 改为 vendored 字节副本；新增"令牌同步与门禁"节
- `grep -n "verify:showcase" README.md` → 命中；`grep -n "独立调色板" README.md` → 0
- 同步修正：README/design-system 组件组数 15→18（conformance 计数）；package-lock 1.7.0；CHANGELOG 标题 `## 1.7.0`

### B8-7 §8.1 命令退出码（逐条单跑）
| # | 命令 | 退出码 | 备注 |
|---|---|---|---|
| 1 | npm run lint | 0 | 317 tests pass |
| 2 | npm run verify | 0 | a11y/behavior/ax/i18n/l10n 全 PASS |
| 3 | npm run showcase:lint | 0 | 0 violations |
| 4 | npm run showcase:static | 0 | dead 115 / newDead 0 / hard 0（删除 6 个新死类规则后） |
| 5 | npm run showcase:data | 0 | 12 pass |
| 6 | npm run showcase:a11y | 0 | 12 pages × 5 = 60 combos |
| 7 | npm run showcase:a11y:all | 0 | 47 × 3 = 141 combos |
| 8 | npm run showcase:behavior | 0 | 31 checks |
| 9 | npm run showcase:perf | 0 | LCP 216/96/40ms，CLS ≤0.0001 |
| 10 | npm run showcase:visual -- --check | **1（预期）** | 30 shots, 28 failing（基线变化） |
| 11 | npm run verify:showcase | **1（预期）** | 在 visual 处停止；behavior/perf 已单跑通过（skipped ≠ pass） |

### B8-8 §8.3 覆盖
- 200% 缩放（720 视口）：7 页 scrollWidth 705 ≤ 721；6 页主 CTA 可见；legal/terms 无主 CTA（n/a）
- de-DE / fr-FR 膨胀：**未执行：无文案膨胀机制**（仅有 `Intl` locale 格式化，无 `data-i18n`/翻译包注入）
- 性能：见 #9（LCP/CLS 通过）

### B8-9 停点 3（硬停）
- 候选 30 张：`baseline-candidate/win32/`；sha256：`baseline-candidate/win32.sha256`
- 对比表与签字模板：`STOP3-RE-SIGN-REQUEST.md`
- 未写 `.design-qa/expected/`；linux v3 待 Linux 环境
- 已停止，等待用户逐字签字
