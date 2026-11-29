# Meridian × Still House — Gate A 审计与实施计划报告（2026-11-29）

| 项 | 值 |
|---|---|
| 协议 | `C:\Users\HK\Desktop\meridian_design_agent_executionV2_prompt.md`（V2，768 行，两门状态机） |
| 仓库 | `D:\AiCode\Meridian Design` · `master` · HEAD `3d6af2f` |
| 执行日 | 2026-11-29（数据采集 13:22–13:38 本机时间） |
| 环境 | Windows 10.0.26300 x64 · Node v26.13.1 · Edge `158.0.4370.45`（HeadlessChrome/158，CDP 1.3，经 `ai/selfcheck/lib/cdp.mjs`）· 无 Playwright / Safari / Firefox / 读屏器 |
| 工作区 | 审计前后均干净：`git status --short` 仅 `?? showcase/dtc-storefront/still-house/reports/gate-a-2026-11-29/`；`git diff --stat` 为空 |
| 红线遵守 | **未修改任何业务代码、规范文档、`.design-qa/expected/` 基线**；未 commit / push；未执行 `reset --hard` / `checkout --` / `push --force` / 跳过 hooks；未调任何像素容差 |
| 产物目录 | `showcase/dtc-storefront/still-house/reports/gate-a-2026-11-29/`（`recon.mjs`、`recon.json`、`screenshots/`、5 个探针脚本、`uiux-searches-2026-11-29.txt`、本报告） |

---

## 0. 结论摘要

Gate A 七步（A1–A7）全部执行完毕。本报告是 **A6（冲突登记与裁定表）+ A7（实施计划与审批请求）** 的交付物；按协议 §7.1 硬性门禁，**在获得明确批准前不进入 Gate B**。

十条关键结论（每条的证据在对应章节）：

1. **§10-3 停机触发器已命中（签名基线偏离）。** 12 张已签名基线（`shop`、`shop/tableware` × 1440/768/375 × win32/linux）含"关闭态筛选抽屉被绘制在 y≈900–1684"的伪影，占画面 **10.65%–20.72%**，遮住商品网格第 2–3 行。官方 `showcase:visual -- --check` 仍 30/30 通过——因为参考图自身含伪影，比对只是自洽。根因与证据见 §4.4、CF-09 / CF-12。
2. **CF-09 的可达性面是门禁盲区。** 关闭态筛选抽屉（4 个 PLP，`shop/index.html:501`）、购物车抽屉（42 页，如 `404.html:198`）、PDP lightbox（`products/arden-carafe/index.html:452`）在初始标记里没有 `hidden`/`inert`；`shop@1440` 第 75 次 Tab 落入 `aria-hidden="true"` 抽屉内的 "Close filters"；`axe`（仓库门禁 `showcase:a11y:all` 60 组合 PASS）不检测此问题。
3. **演示购物车种子与 HC-09 存在张力。** `site.js:183-188` 在空存储时每次页面加载写入 2 件商品（$96.00）：所有页面头部徽标显示 "2"、所有"默认态"基线都不是空车态、每页的购物车抽屉都有 11 个可聚焦控件。需设计 + 法务裁定（D-1）。
4. **§8.4 Rule-8 在全部 10 个页面的移动视口失败。** 根因不是阈值，而是 Still House 绕过了已满足 44×44 的原语（`.m-swatch` 48、`.m-check input` 44、`.m-stepper button` 44）改用裸控件（色板 24×24、复选框 16×16、移除链接 46×24），外加 `.m-btn--sm` 32 / `.m-tool--square` 40 宽等原语级缺口；`SCREEN_SPEC.md:10` "目标 ≥24px" 与 HC-07 冲突（D-3）。
5. **Rule-2 一处真实失败**：PDP@1440 正文段落 920px > 780px（`products/arden-carafe/index.html` 详情段）。其余 Rule-2/4 命中为选择器误报（`[data-price]` 命中按钮钩子、`.sf-sr` 隐藏 h1、`p.sf-eyebrow`、newsletter 段 0 内边距）——修正选择器，不动阈值（§7.6）。
6. **版本三分裂**：`tokens.css:2` / `tokens.json:4` / `package.json:3` / `README.md:3` = 1.6.0；`docs/02`、`docs/00`、`components/18`、Still House `DESIGN.md:1` = v1.7；`design-system.html:6,154` = v1.6.0 但 `:908` 页脚 = v1.5.0；发布提交 `e60e850` 已命名 v1.7.0（D-4）。
7. **Display 字体越权清单已量化**（recon `displayFont.byTag`）：首页 H2×6（§6.2 上限 1–2）、P×1、H3×2；PLP/PDP/购物车/法务/搜索的 H2/H3/P 与 PDP 数字评分 `.sf-reviews2__score .big`（`storefront.css:649`）均用 Fraunces；结账页仅字标使用，合规。需按"语义角色 × 页面原型 × 频次"三维矩阵治理（CF-03）。
8. **协议自身 §2.2 与 §8.4 的 6 处阈值不一致**（2.75↔2.5、80/48↔72/44、1.25↔1.2、0.03↔0.04、2px↔2.5px、1.05–1.18↔1.28）+ `--font-display` 应为 `--m-font-display`（结账页字体检查在字面模式下是空检查）。需用户指定以哪一侧为准（D-7）；本计划默认以 §8.4 代码为门禁、不得放宽。
9. **ui-ux-pro-max 六维检索 19 次（≥6）**，3 次 0 结果均已按契约重试并声明；趋势 ADR 13 行，5 项预设否决全部落表（§5）。
10. **Design Review 六项初审均为人工执行**（插件脚本缺 `yaml` / `fast-glob` 依赖，`npx @google/design.md lint` 未运行）；未新建根级 `DESIGN.md`。`design-qa` 的 conformance 结论为 **Inconclusive**（无 Figma/设计稿源真值；`SCREEN_SPEC.md:3` 仍为 `candidate`）。

**需用户裁决（D-1 … D-8）见 §8；审批选项见 §9。**

---

## 1. 范围、方法与覆盖声明

### 1.1 协议步骤执行状态

| Step | 状态 | 证据 / 产物 | 偏差与限制（如实） |
|---|---|---|---|
| A1 工作区安全检查 | 完成 | `git status --short` → 仅本审计目录未跟踪；`git diff --stat` 空；`.design-qa/expected` 60 个已跟踪文件未触碰 | 无 |
| A2 全量阅读与脚本盘点 | 完成 | §3 清单全部通读；`package.json` scripts、CDP 库、视觉/a11y 脚本逐行盘点（§3） | 本报告引用的行号在写作时全部二次核对 |
| A3 真实浏览器多视口侦察 | 完成 | 10 路由 × 视口 = **30 张全页截图** + 14 张裁切/对比图；`recon.json`（1.35 MB，含 DOM/计算样式/性能/动效/触控探针） | **Playwright 未安装** → 使用仓库自带零依赖 CDP 库（同为 Chromium 引擎）；**仅 Edge 158**；`file://` 加载，资源计时为空（见 1.2） |
| A4 六维检索 + 趋势 ADR | 完成 | 19 次检索原文存档 `uiux-searches-2026-11-29.txt`；ADR 表 §5 | 3 次 0 结果已重试并声明为"无库匹配，回退 WCAG 默认" |
| A5 Design Review 六项初审 | 完成（**人工**） | §6 | 插件自动化脚本不可运行（`audit-design-md.mjs` 缺 `yaml`、`audit-design-debt.mjs` 缺 `fast-glob`，`ERR_MODULE_NOT_FOUND`）；`npx @google/design.md lint` 未运行（未安装、未联网拉取） |
| A6 冲突登记与裁定表 | 完成 | §7（CF-01…CF-10 + CF-11…CF-24） | 裁定为"建议"，未获批准前不是终局 |
| A7 实施计划与审批请求 | 完成 | §8–§9 | 在此停机 |

### 1.2 覆盖边界（诚实声明）

- **浏览器**：仅 Chromium（Edge 158 headless）。未测 Safari/WebKit、Firefox/Gecko；未用 NVDA / VoiceOver；未做 200% 文本缩放与 de-DE / fr-FR 膨胀实测（协议 §8.3 属 Gate B）。
- **性能**：`file://` 下 `performance.getEntriesByType('resource')` 为 0 条，资源字节与 LCP 时间不可信；仅记录 LCP 元素与 CLS（30 张截图 CLS 均为 0）。`showcase:perf` 未在 Gate A 运行。
- **视觉真值**：无 Figma / 设计稿；`SCREEN_SPEC.md:3` 为 `candidate`。视觉核对只能做 **regression mode**（实现 vs 已签名截图），无法做 conformance。
- **页面**：Still House 47 页中实测 10 页（5 核心页 × 4 视口 + 5 辅助页 × 2 视口）；其余 37 页仅做了静态检索（`aria-hidden` 无 `hidden` 的抽屉计数、favicon、加载顺序等）。
- **axe**：仓库门禁 `showcase:a11y:all` 60 组合 PASS（12 页 × 5 视口）+ 我的 `axe-probe.mjs`（shop / PDP，0 violations）。axe 不能证明焦点管理、关闭态图层、非输入控件热区正确。

---

## 2. A1 工作区安全检查

- `git status --short`：`?? showcase/dtc-storefront/still-house/reports/gate-a-2026-11-29/`（仅本审计产物，lint 忽略目录）。
- `git diff --stat`：空。我的 `showcase:visual --check` 运行重写了已跟踪文件 `.design-qa/reports/visual-win32-2026-11-29.json`，重写后与 HEAD **字节一致**（无 diff），无需清理。
- `.design-qa/actual/`、`.design-qa/diff/` 被 `.gitignore:14-15` 忽略；`expected/` 未写入。
- 未触发 §10-1（脏工作区）。

---

## 3. A2 事实源与脚本盘点（摘要）

### 3.1 分层与同步链（HC-01）

```
ai/tokens.css (v1.6.0, --m-*)  ──►  ai/tokens.json ($version 1.6.0, DTCG)  ──►  ai/tailwind-theme.css
        │
ai/brand-tokens.css（品牌插槽：唯一允许原始色值的层，ai/AGENTS.md:84）
        │
ai/meridian-ui.css (m-*)  ──►  ai/site.css (sf-*)  /  ai/admin.css (ad-*)
        │
Still House 字节副本：assets/vendor/meridian/{tokens,brand-tokens,meridian-ui,site}.css
                     + assets/vendor/assets_md5.txt（闭合集：盘上有而记录无 = 红）
```

页面加载顺序（47 页一致）：`fonts.css → vendor/tokens.css → vendor/brand-tokens.css → brand-still-house.css → vendor/meridian-ui.css → vendor/site.css → storefront.css → site.js(defer)`。

### 3.2 脚本清单（`package.json:6-24`）

| 命令 | 实现 | Gate A 观察 |
|---|---|---|
| `lint` | `node ai/validate.mjs . --baseline r18-baseline.json && npm test` | 未运行（Gate B） |
| `verify` | `lint + a11y + behavior + ax + i18n + l10n` | 未运行 |
| `showcase:lint` | `validate.mjs still-house --config meridian.showcase.json` | 未运行 |
| `showcase:static` | `showcase-static.mjs` | 未运行 |
| `showcase:data` | `showcase-vendor-sync.test.mjs` + `showcase-data.test.mjs` | 未运行 |
| `showcase:a11y` / `:all` | `runtime-a11y.mjs --profile showcase / showcase-all`（axe-core 4.14，唯一 devDependency） | **60 组合 PASS**；`[mobile-floor]` 只查输入件 ≥44/16px |
| `showcase:visual` | `showcase-visual.mjs --check`：L25 `VIEWPORTS` 默认 `375,768,1440`；L26 `THRESHOLD` 0.001；L27 `PAGES` 硬编码；L40 `CART_FIXTURE`；L45-52 `STABILIZE`（隐藏 `[data-mask],.sf-delivery,[data-delivery]`，**不**隐藏 `[aria-hidden="true"]` 图层）；L207-208 仅 cart/checkout 注入 fixture，其余页 `removeItem`；L230 `captureBeyondViewport: true`；L163 `diffPNG` tolerance 12；L276-278 CI report-only | **30 shots, 0 failing**（自洽，见 §4.4） |
| `showcase:behavior` | `showcase-behavior.mjs` | 未运行 |
| `showcase:perf` | `showcase-perf.mjs` | 未运行 |
| `verify:showcase` | 上述 7 条串联 | 未运行 |

协议 §8.1 标题写"10 项"，实际列出 **11 条**命令（含 `showcase:a11y` 与 `showcase:a11y:all` 两条）；Gate B 按 11 条全部执行并逐条记录退出码。

### 3.3 `*2` 分叉与 `sf-cartline` 现状（CF-06）

`still-house/DESIGN.md:45-61` 登记 9 组 `*2`：`sf-pcard2`、`sf-buybox2`、`sf-gallery2`、`sf-sticky-atc2`、`sf-reviews2`、`sf-trustline2`、`sf-drawer2`/`sf-confirm2`、`sf-post2`/`sf-pagehead2`/`sf-toolbar2`（无直接源件）——处理列全部为"保留"。唯一悬空行：`DESIGN.md:59` "`sf-cartline`（源层）| 样张购物车行尚未挂源组件 | **W3 改挂**"。源层定义在 `ai/site.css:438-452`（96px 4:5 缩略图、hairline 分隔、`.sf-summary__row .v` tabular-nums），Still House `cart/index.html` 用的是 `.sf-line*`（`storefront.css`），`sf-cartline` 在 Still House 零消费者。

### 3.4 基线与 QA 配置

- `design.qa.yaml`：approved 2026-11-29（L1）；`win32 v3 + linux v2`（L9）；10 页 × `[375, 768, 1440]`（L61）= 30 shots/平台；`threshold_ratio: 0.001`（L78）——与脚本 L26 一致，**无双轨阈值冲突，只有双轨配置**（CF-07）；`dead_class_baseline`（L34）。
- `.design-qa/expected/{win32,linux}`：各 30 张，共 60 个已跟踪文件。
- CI：report-only（HEAD `3d6af2f` "report-only visual diff on CI"；脚本 L277-278）。
- 死类基线 `dead-classes-baseline.json` 119 条（全为 `sf-`）；`DESIGN.md:110` 写 "115 个"，`DESIGN.md:101` 写 "≤119"（CF-21）。

---

## 4. A3 真实浏览器侦察结果

### 4.1 路由矩阵（30 张全页截图，`screenshots/*.jpg`）

| 路由 | 原型 | 视口 | 备注 |
|---|---|---|---|
| `index.html` | homepage（核心） | 1440 / 768 / 375 / 320 | |
| `shop/index.html` | plp（核心，CF-09 专项） | 1440 / 768 / 375 / 320 | 含 `cf09.tabWalk`、`cf09mobile{before,open,closed}` |
| `products/arden-carafe/index.html` | pdp（核心） | 1440 / 768 / 375 / 320 | |
| `cart/index.html` | cart（核心） | 1440 / 768 / 375 / 320 | |
| `checkout/index.html` | checkout（核心） | 1440 / 768 / 375 / 320 | |
| `search/index.html` | plp（辅助） | 1440 / 375 | |
| `journal/imperfect-glaze/index.html` | editorial（辅助） | 1440 / 375 | |
| `account/orders/index.html` | utility（辅助） | 1440 / 375 | |
| `legal/terms/index.html` | utility（辅助） | 1440 / 375 | |
| `shipping-returns/index.html` | utility（辅助） | 1440 / 375 | |

裁切图（`clip-probe.mjs`）：`index-cards--375`、`index-trust-band--375`、`index-hero--1440`、`pdp-buybox--1440`、`pdp-prose--1440`、`checkout-top--375`、`checkout-mid--375`、`cart-top--320`；徽标对比 `badge-crop-expected.png` / `badge-crop-recon.png`。

### 4.2 §8.4 量化断言移植结果（字面选择器 vs 对齐选择器）

把协议 §8.4 的 `page.evaluate` 逻辑原样移植到 CDP（阈值未改），分别用**协议原选择器**与**对齐 Still House BEM 的选择器**各跑一遍：

| 路由@视口 | 字面模式违规 | 对齐模式违规 | 判定 |
|---|---|---|---|
| index@1440 / 768 | 0 / 0 | 0 / 0 | 通过 |
| index@375 / 320 | Rule-8 ×1 | Rule-8 ×1 | `.m-tool--square` 40×44 |
| shop@1440 | 0 | **Rule-8/CF-09 DrawerLeak** | 字面选择器 `.sf-filter-drawer` 不匹配 `.sf-filterdrawer` → 空检查 |
| shop@768 | 0 | 0 | 通过（768 不在 `isMobile ≤480` / `isDesktop ≥1024` 任一侧） |
| shop@375 / 320 | Rule-8 ×1 | Rule-8 ×1 | `.m-tool--square` 40×44（首个命中即 break，完整清单见 4.3） |
| pdp@1440 | Rule-2 Measure 920px + TabularNums | 同 | **Measure 真实失败**；TabularNums 为 `[data-price]` 误报 |
| pdp@768 | TabularNums ×1 | 同 | 误报（按钮钩子） |
| pdp@375 / 320 | TabularNums + Rule-8 | 同 | |
| cart@1440 / 768 | 0 | 0 | 通过 |
| cart@375 / 320 | Rule-8 ×1 | Rule-8 ×1 | |
| checkout@1440 / 768 | Rule-2 DisplayLeading 1.60 | 同 | 误报：`checkout/index.html:44` `<h1 class="sf-sr">` 是读屏专用 1×1 元素 |
| checkout@375 / 320 | DisplayLeading + Rule-8（Apply 70×36） | 同 | |
| search@1440 | 0 | 0 | |
| search@375 | Rule-8 ×1 | Rule-8 ×1 | |
| journal@1440 | Rule-4 MacroSpace 0px | 同 | `sections[1]` 命中 `.sf-newsletter`（padding 0） |
| journal@375 | Rule-4 + Rule-8 | 同 | |
| account / legal / shipping@1440 | 0 | 0 | |
| account / legal / shipping@375 | Rule-8 ×1 | Rule-8 ×1 | |

结论：
- 协议脚本**必须对齐选择器**才能在 Still House 上产生非空检查（CF-09 断言在字面模式下永不触发）；对齐方案见 §7.6，维度与阈值不变。
- 真实失败：**Rule-2 Measure（PDP 桌面正文 920px）**、**Rule-8（全部移动视口）**、**Rule-8/CF-09 DrawerLeak（shop@1440）**、**Rule-4（journal `.sf-newsletter` 0 padding，待判定是真实不足还是选择器问题）**。

### 4.3 Rule-8 分解（375px；`probe.touch.rule8`）

| 页面 | 协议选择器命中 / <44 | <24 | 主要构成（选择器 × 尺寸 × 数量） |
|---|---|---|---|
| index | 26 / 25 | 0 | 裸 `button` 24×24 ×11（色板）、`.m-btn--secondary.m-btn--sm` 158×32 ×4（商品卡 CTA）、裸 `button` 32×32 ×4、`.sf-line__rm` 46×24 ×2、`.m-tool--square` 40×44 ×3、32×32 ×1 |
| shop | 61 / 58 | **13** | 裸 `button` 24×24 ×15（色板）、裸 `input` 16×16 ×13（复选框，位于关闭态抽屉内）、裸 `button` 28×28 ×9、`.m-btn--sm` 32 高 ×9、32×32 ×4、`.sf-clearall` 54×27、`.sf-line__rm` ×2、`.m-tool--square` ×3 |
| pdp | 36 / 20 | 4 | 裸 `button` 24×24 ×4、32×32 ×4、`.m-tag` 54×20 ×3 / 81×20 ×1、`.sf-gallery2__zoom` 38×38、`.m-btn--tertiary` 152×36、`.sf-line__rm` ×2、`.m-tool--square` ×3 |
| cart | 30 / 30 | 0 | 裸 `button` 32×32 ×8（步进器）、24×24 ×8、`.sf-line__rm` 46×24 ×4 / 91×24 ×2、`.m-btn--sm` ×4、`.m-tool--square` ×3 |
| checkout | 7 / 1 | 0 | `.m-btn--secondary` "Apply" 70×36 |
| search | 49 / 49 | 0 | 裸 `button` 24×24 ×26、`.m-btn--sm` ×11、`.m-tab` 76×39 / 88×39、`.sf-line__rm` ×2、`.m-tool--square` ×3 |
| journal | 11 / 10 | 0 | 裸 `button` 32×32 ×4、`.sf-line__rm` ×2、`.m-tool--square` ×3 |
| account / legal / shipping | 10–11 / 10 | 0 | `.m-tool--square` ×3、32×32 ×1、`.sf-line__rm` ×2（后两者来自种子购物车抽屉） |

要点：
- `.sf-line__rm` 出现在非购物车页，是因为 §4.5 的演示购物车种子让每页的购物车抽屉都有内容。
- 原语已合规、页面绕过：`ai/meridian-ui.css:500` `.m-swatch` 48×48；`:178` `.m-check input` 44×44；`:211` `.m-stepper button` 44×44。
- 原语级缺口：`ai/tokens.css:605` `--m-btn-h-sm: 2rem`（32）；`.m-tool--square` 宽 40；`.m-chip` 高 28（`meridian-ui.css:432`）；`.m-tab` 高 39；对照 `tokens.css:960` 已有移动端 `--m-input-h: 2.75rem` 覆盖模式可复用。

### 4.4 CF-09 专项：PLP 桌面截图状态异常

**现象**（`baseline-artefact-probe.mjs`，端口 9353）：对同一页面截两次（正常 vs 注入 `.sf-filterdrawer:not(.is-open){display:none!important}`），用页内 canvas 比对，差异像素占整帧比例：

| 页面 | @1440 | @768 | @375 |
|---|---|---|---|
| `shop/index.html` | 10.91% | 11.68% | 10.65% |
| `shop/tableware/index.html` | 13.03% | 20.72% | 12.89% |

差异区域 = 关闭态抽屉本体：计算样式 `{"display":"flex","translate":"0px 100%","rect":[0,900,w,765]}`——`position:fixed; inset-block-end:0; block-size:85dvh`（`storefront.css:540-543`）在 `captureBeyondViewport:true` 的全页截图里被合成在 y=900–1684，正好盖住商品网格第 2–3 行。已签名图 `.design-qa/expected/win32/shop--1440.png` 等可见同样的"底部白板"。

**根因（三层）**：
1. **标记层**：`shop/index.html:501` `<div class="sf-filterdrawer" data-filterdrawer role="dialog" aria-modal="true" aria-label="Filters" aria-hidden="true">` 初始没有 `hidden`/`inert`（`shop/lighting`、`shop/tableware`、`shop/textiles` 同）。`site.js:461-489` 的 `openLayer`/`closeLayer` 只在第一次"打开→关闭"后才写入 `hidden`（L489 延时 320ms），所以首屏一直是 `display:flex`。
2. **断点层**：抽屉样式没有 `≥1024 display:none` 规则；桌面靠侧栏 `.sf-facets-desktop`（`storefront.css:531-534` 在 ≤1023 隐藏侧栏、显示触发条）与抽屉"互斥"只是逻辑上的，DOM/绘制上并存。协议 §2.2-8 要求桌面 1440 下抽屉"彻底隐藏"。
3. **截图协议层**：`showcase-visual.mjs:45-52` 的 `STABILIZE` 不处理 `aria-hidden="true"` 图层；且 `captureBeyondViewport` 会把 fixed 图层按文档坐标合成。两者叠加让伪影进入签名图；由于期望图与实测图同样含伪影，`--check` 0 失败。

**可达性面**（`cf09.tabWalk`）：shop@1440 连续 Tab 75 步，第 75 步落在关闭态抽屉内的 "Close filters"；移动端触发器 `shop/index.html:221` `.sf-facets-mobile` 没有 `aria-expanded`/`aria-controls`（打开后也没有）；`axe-probe.mjs`（wcag2a/2aa/21a/21aa/22aa）对 shop/PDP 报 0 violations → 门禁盲区。同类：42 页购物车抽屉（`404.html:198` `aria-hidden="true"` 无 `hidden`，recon 每页 `ariaHiddenFocusable: aside.m-drawer.sf-drawer2 → 11`，结账页无抽屉除外）；PDP lightbox（`products/arden-carafe/index.html:452`，连 `aria-hidden` 都没有）；对照 `404.html:54/73` 的 `mobilenav`/`searchpanel` 已带 `hidden`——同一站点两种写法。

**不是 fixture 泄漏**：`showcase-visual.mjs` 对 shop 页执行 `localStorage.removeItem('sh.cart.v1')`，与筛选抽屉无关；抽屉状态完全由静态标记决定。

### 4.5 演示购物车种子（`cart-probe.mjs`，端口 9355）

`site.js:181-188`：

```js
let cart = readCart();
// Demo seed: a two-item cart so the checkout path can be reviewed immediately.
if (!cart || !cart.length) {            // (L184 条件，按源码)
  cart = [ { slug: "arden-carafe", … qty: 1, price: 6800 }, { slug: "sable-mug", … qty: 1, price: 2800 } ];
  writeCart(cart);
}
```

探针：先 `localStorage.removeItem('sh.cart.v1')` 再加载 PLP → 存储重新出现 2 件、`[data-cart-count]` 文本 "2"、`aria-label` "Cart, 2 items"、抽屉内有 2 行商品。后果：
- 首次访客在不知情下得到预填购物车（$96.00）；HC-09 禁止"默认预勾选附加项"等暗黑模式，预填购物车属同类风险；`SCREEN_SPEC.md` §6 只对支付/物流做了 demo 明示（L59），购物车种子没有。
- `showcase-visual.mjs:207-208` 对非 cart/checkout 页的 `removeItem` 被种子抵消：所有基线"默认态"都带徽标 "2"（`badge-crop-*.png`），`CART_FIXTURE` 的隔离意图失效。
- 每页购物车抽屉因此有 11 个可聚焦控件（并入 CF-11 的修复范围）。

### 4.6 其他侦察发现

| # | 发现 | 证据 | 影响 |
|---|---|---|---|
| a | Display 字体越权（按原型） | recon `displayFont.byTag` + `storefront.css:385-386, 401-402, 422-424, 527-529, 649, 847` | 首页 H2×6 / H3×2 / P×1 / SPAN×3；shop H2/P；PDP H2×2 / SPAN（评分大数字）/ P；cart P；search H3×2 / P；journal H3×2 / P（H1/H2×4/BLOCKQUOTE 允许）；legal H2×6 / P。`docs/10-art-direction.md:160` 只许 H1 与字标 → CF-03 |
| b | 筛选组用原生 `<details>` 而非 `fieldset/legend` | `shop/index.html:147`；`SCREEN_SPEC.md:27` | 语义上 `<details>/<summary>` 可达；规范文本过期 → CF-15 / D-6 |
| c | 抽屉模式断点为 `≤1023` | `storefront.css:531-534`；`SCREEN_SPEC.md:26` 写 "<768" | 规范文本过期（768 实测已是抽屉模式）→ CF-15 |
| d | Journal 目录不粘、无阅读进度 | `journal/imperfect-glaze/index.html:159` `<aside class="sf-toc">`；recon@1440 sticky 仅 header；`SCREEN_SPEC.md:77` | 规范承诺未实现 → CF-15 / B7-6 |
| e | `--m-paper`、`--m-paper-warm`、`--m-rule-editorial` 零消费者 | `brand-still-house.css:40-42` 定义；全仓 `*.css` 检索 `var(--m-paper…)` 0 处 | Tier-2 "表面色温轴"只有定义没有落点 → CF-20 / D-5 |
| f | 正字距无令牌 | `ai/tokens.css:193-194` 只有 `--m-tracking-tight/-tightest`；`storefront.css:42, 149, 187, 776, 870, 982, 1278, 1296, 1304` 裸 `letter-spacing` 9 处 | 协议 §2.2-2 要求 eyebrow 正字距令牌 → CF-05 |
| g | 裸 `animation-delay` | `storefront.css:194-195`（20/40ms）；`ai/site.css:670-675`（`.rv-1…6` 60–360ms，源层同样裸） | → CF-05 |
| h | 非 token 时长 | `storefront.css:565` `sf-shimmer calc(var(--m-duration-600) * 2.5)` = 1500ms | → CF-05 |
| i | 局部 z-index 字面量 | `storefront.css:323, 330, 335`（`1 / 0 / 1`）；`ai/AGENTS.md:51` 只许 token 或 `0/-1`；`components/18:103` 却写 `z-index:1` | 规则自相矛盾 → CF-19 |
| j | backdrop-filter 无回退 | `storefront.css:803-804`（移动端支付条）；`docs/04:94` 要求 `@supports not` 实底回退 | → CF-05（TR-02） |
| k | z 阶梯文档少两级 | `docs/04:99-110` 6 级；`ai/tokens.css:248-255` 8 级（多 `--m-z-cover:200`、`--m-z-sticky-cta:250`），`storefront.css:660, 888` 在用；`ai/AGENTS.md:51` 列 6 级 | → CF-17 |
| l | reduced-motion 守卫口径矛盾 | `ai/AGENTS.md:87`（组合层必须自带守卫）vs `:102`（"do not add per-component overrides"）；实现 `ai/site.css:677-682` 与 `SCREEN_SPEC.md:12` 遵循前者 | → CF-18 |
| m | favicon 原始色值 | `index.html:25` 等 44 页 `<link rel="icon" href="data:image/svg+xml,…%23…">` | 未登记例外（`DESIGN.md:43` 只登记了 `theme-color`）→ CF-05 |
| n | 死类数字漂移 | `DESIGN.md:110` "115" vs `dead-classes-baseline.json` 119 / `DESIGN.md:101` "≤119" | → CF-21 |
| o | 字阶比贴地下限 | shop/pdp/cart/account/legal/shipping/search 桌面 H1 36 / body 16 = **2.25**（下限 2.25，零余量） | 若 D-7 采 §2.2 的 2.75（仅 homepage/editorial）不受影响；若全面提高则需重排 H1 |
| p | 动效/性能观察 | 30 张截图 CLS 均 0；`external: []`（无外部资源）；animation duration 全部落在 100/150/200/300/450/600ms 档；无 infinite 动画（shimmer 仅骨架态）；带延迟的只有 `.sf-hero__line` 0.02/0.04s | HC-08 层面未见违规；file:// 下不作性能结论 |

### 4.7 官方门禁现状（Gate A 实跑）

- `npm run showcase:visual`（= `--check`）：`visual check: 30 shots, 0 failing`。
- `npm run showcase:a11y:all`：`a11y: PASS (12 pages × 5 viewports × 1 themes = 60 combos)`。
- 两项通过均不否定 §4.3–§4.5 的问题：前者参考图自洽，后者 axe 规则不覆盖关闭态图层与非输入热区。

---

## 5. A4 `ui-ux-pro-max` 检索与趋势决策记录表

### 5.1 六维检索映射（19 次，原文见 `uiux-searches-2026-11-29.txt`）

| 协议维度 | 查询（域名） | 结果 | 用于 |
|---|---|---|---|
| 1 Editorial Commerce Typography & Optical Sizing | `editorial serif display sans body`（typography，3）、`fluid type variable font`（typography，3） | Classic Elegant / Editorial Classic / Minimalist Monochrome Editorial；Calistoga+Inter 等 | TR-01、TR-13 |
| 2 High-Trust Conversion & Transparent Pricing UX | `social proof verified reviews`（ux，**0**）→ 重试 `social proof testimonials trust`（landing，2）；`preserve input failed submit`（ux，3） | `hero-testimonials-cta`、`product-review-ratings-focused`；Preserve Input After Failed Submit / Input Types / Input Labels | TR-06；表单错误恢复 |
| 3 Frictionless Checkout & Accessible Form Error Recovery | `preserve input failed submit`（ux）、`sticky bar occlusion content`（ux，3） | Sticky Navigation（padding-top = nav 高度）/ Truncation / Placeholder Content | TR-12 |
| 4 Asymmetric Grid Pacing vs High-Density Scanning | `editorial asymmetric grid`（ux，**0**）→ 重试 `asymmetric editorial`（style，2）；`bento grid`（style，2）；`brutalism`（style，1） | `editorial-grid-magazine`、`brutalism`、`bento-box-grid` | TR-04 |
| 5 Accessible Filter Drawers, Accordions & Keyboard Navigation | `accordion expandable collapse`（ux，**0**）→ 重试 `progressive disclosure`（ux，1，偏题：Heading Line Balance）；`container query card responsive`（stack html-tailwind，3） | 无库匹配 → 回退 WCAG 2.2 默认；Container queries / Card structure | TR-07、TR-08 |
| 6 Multi-Brand Token Architecture & Themeable DTC Systems | `warm neutral paper ecommerce`（color，3）、`dtc ecommerce storefront`（product，2）、`ecommerce luxury premium`（product，2）、`glassmorphism dark`（style，1）、`minimalism`（style，1）、`dark mode color scheme light-dark`（ux，2，偏题） | E-commerce `#059669` / E-commerce Luxury `#1C1917`（+ Liquid Glass + Glassmorphism）；`glassmorphism`；`minimalism-and-swiss-style` | TR-02、TR-03、TR-10、TR-11 |

来源说明：全部来自 `ui-ux-pro-max` 本地库（`styles.csv` / `products.csv` / `colors.csv` / `typography.csv` / `landing.csv` / `ux-guidelines.csv` / `stacks/html-tailwind.csv`），检索日 2026-11-29；库内条目无日期字段。按协议 §5.1 主权原则，库只提供灵感，仓库 `docs/`、`ai/tokens.css` 与 HC-01…HC-10 才是事实源。

### 5.2 趋势决策记录表（Trend ADR Table）

| 趋势 ID | 方向 | 趋势名称与来源/日期 | 解决的 DTC 用户/品牌痛点 | Meridian 机制化落地方案（Token / 组件 / 规则） | 对无障碍 / 性能 / 本地化 / 跨品牌复用的影响 | 裁定 | 拒绝或改造的精确工程理由 |
|---|---|---|---|---|---|---|---|
| TR-01 | A | Classic Elegant（Serif + Sans）· typography.csv · 2026-11-29 检索 | 中高端 DTC 需要"编辑感标题 + 高可读正文"，但双衬线/三族栈抬高字体预算并削弱表格数字可读性 | **已实现**：Fraunces Variable（display）+ Inter Variable（sans），`fonts.css` 自托管；Tier-2 Axis 1 字体性格轴的 Still House 实例 | 本地变量字体，无外链；跨品牌换 display 族只需改 `brand-tokens.css` | 采纳（现状） | 拒绝备选 "Minimalist Monochrome Editorial"（Serif + Serif + Mono）：第三族 = 多一份字体字节 + 正文衬线降低价格/规格可读性，违反 §2.2-2 "价格/规格一律 sans + tabular-nums" |
| TR-02 | B | Glassmorphism / Liquid Glass · styles.csv `glassmorphism`；products.csv "E-commerce Luxury" 主效果 · 2026-11-29 | 想用材质感表达"高档" | **预设否决**：商品图/内容卡禁止 `backdrop-filter`；仅 chrome/overlay（`docs/04 §3.1` L80-97、`docs/05:122`）。现存唯一消费点 `storefront.css:800-804`（移动端支付条）→ 改造后保留：补 `@supports not` 实底回退（`docs/04:94`） | 低端机滚动帧率；商品色偏；无回退时 Safari 旧版出现透明条 | **拒绝**（默认否决项 1）；支付条**改造后采纳** | HC-08 明文禁止大面积毛玻璃；Rule-7 要求商品卡 bg alpha ≤0.01；`docs/05:122` 直接禁止商品图叠玻璃 |
| TR-03 | A | "E-commerce Luxury" 深底 + 金属金 · colors.csv `#1C1917` / products.csv · 2026-11-29 | 高端定位 | **预设否决**写死深色+金；改为 Tier-2 Axis 2 表面色温轴：Still House 暖纸 `--m-paper-warm #F7F4EE`、`--m-rule-editorial #D9D3C8`（现为零消费者，D-5 决定消费或删除）；品牌绿只走品牌插槽 `brand-still-house.css:20-26` | 深色默认会翻转存量站点（`docs/00` O11 已裁定不翻转）；金色 CTA 违反 HC-05 | **拒绝**（默认否决项 3） | HC-05：主转化 CTA 近黑；品牌色只能出现在品牌时刻；跨品牌通用性要求系统不内置任何"高档配色" |
| TR-04 | A | Editorial Grid / Magazine · styles.csv `editorial-grid-magazine` · 2026-11-29 | 均分豆腐块模板无记忆点 | 叙事页非对称网格：`.sf-hero-bleed` 1.40、`.sf-catsplit` 1.40、`.sf-journalrail` 1.75、`.sf-pdp2` 1.28（recon 实测，均 ≥1.25）；商业扫描区保持等宽网格 + Rule-5 同行对齐 ≤2px | 无 a11y 影响；移动端折叠为单列（`storefront.css:199-256`） | 改造后采纳（仅叙事原型） | 拒绝 `bento-box-grid`（碎片化破坏 PLP 扫描轴）与 `brutalism`（粗边框/硬阴影与 Rule-7 冲突）；§2.2-5 明确叙事区/商业区分治 |
| TR-05 | B | 滚动编排 / GSAP 预设（pin、SplitText、stagger）· gsap 域 17 预设 · 2026-11-29 | 想用动效制造"高级感" | **预设否决** scroll-jacking/重度视差；保留入场 stagger 并令牌化：`--m-stagger-step: 60ms` + `calc(var(--m-stagger-step) * N)` 替换 `ai/site.css:670-675` 与 `storefront.css:194-195` 裸延迟；`--m-duration-shimmer: 1500ms` 替换 `calc(600 * 2.5)`；Tier-2 Axis 7 动效性格轴 = 时长缩放系数 | 劫持滚动干扰读屏/键盘；`prefers-reduced-motion` 守卫已有（`site.css:677-682`） | **拒绝**（默认否决项 4）；stagger **改造后采纳** | HC-08 完整支持减动态；P2 级入场过渡只允许 token 化的 60ms 阶梯；禁止 pin/SplitText 这类改变滚动契约的编排 |
| TR-06 | A/B | 社会证明 · landing.csv `product-review-ratings-focused`、`hero-testimonials-cta`；ux "social proof verified reviews" 0 结果 · 2026-11-29 | 转化需要信任锚点，但徽章/弹窗/倒计时堆砌是噪音 | **预设否决**徽章/弹窗/倒计时堆叠；采用"已验证 + 带日期"的评价与媒体背书，置于首屏下第一过渡带（§6.2 Homepage 行）；评价真实性声明标 `[Pending Legal Review]` | 读屏可读的评分文本（`role="img"` + 文本，`SCREEN_SPEC.md:36`） | 改造后采纳 | HC-09 禁止伪造紧迫感；"已验证购买"属合规声明，法务未过前不得出厂 |
| TR-07 | B | 可达筛选抽屉/手风琴 · ux 域无匹配（0 结果，重试偏题）· 2026-11-29 | 键盘/读屏用户无法完成筛选 | **无库匹配，回退 WCAG 2.2 默认**：原生 `<details>/<summary>`（`shop/index.html:147`，保留）；关闭态图层 `hidden` + `inert`；触发器 `aria-expanded`/`aria-controls`；焦点陷阱与归还（`site.js:1285-1294` 已有）；新增运行时断言"关闭图层不可聚焦" | 直接修复 CF-09/CF-11 | 采纳（WCAG 默认，非库建议） | 声明：本行不是 ui-ux-pro-max 的检索结论 |
| TR-08 | B | 容器查询 · stacks/html-tailwind.csv "Container queries" · 2026-11-29 | 同一卡片在不同列宽下需要不同密度 | **已实现**：`.sf-pcard2 { container-type: inline-size; container-name: pcard }`（`storefront.css:308`）；`docs/04:50` 已有挂点规范 | 无影响 | 采纳（现状） | — |
| TR-09 | B | 运行时 Google Fonts · typography 域每条结果都附带 `@import` Google Fonts · 2026-11-29 | 方便 | **预设否决**：维持 `fonts.css` 自托管；静态门禁 `showcase:static` 已守 | 外链 = 隐私 + 离线 + LCP 风险 | **拒绝**（默认否决项 2） | HC-08 明文禁止 |
| TR-10 | B | 深色模式 / `light-dark()` · ux "dark mode color scheme light-dark" → Color Only / Map Symbology（偏题）· 2026-11-29 | 跟随系统主题 | 无匹配；维持 Still House 浅色契约（系统层 `tokens.css:766` 已有 `[data-theme="auto"]`，O11 裁定默认不翻转） | — | 拒绝（本轮不引入） | 偏题结果不得当作依据；翻转默认 = 存量站点 MAJOR |
| TR-11 | A | Minimalism & Swiss · styles.csv `minimalism-and-swiss-style` · 2026-11-29 | 克制、内容优先 | 改造后采纳：无卡阴影/无白底白卡（已实现，Rule-7）；保留编辑衬线与暖纸 | 无 | 改造后采纳 | 拒绝其 0px 圆角与纯黑白：与 Still House `--m-radius-lg` 画幅圆角、品牌绿冲突；跨品牌轴 Axis 4 允许 Sharp 但不强制 |
| TR-12 | B | 粘性面遮挡 · ux "Sticky Navigation — padding-top = nav height"、"sticky bar occlusion content" · 2026-11-29 | 粘性条盖住锚点目标/焦点输入 | 新增运行时断言：锚点跳转目标不被 `header.sf-header`（sticky, z 100）遮挡；移动端 `--m-z-sticky-cta` 支付条不遮挡当前聚焦输入（协议 §8.2） | 直接服务 WCAG 2.2 "Focus Not Obscured" | 改造后采纳 | 库只给原则，断言需按 Still House 选择器实现 |
| TR-13 | B | 流体字阶 · typography "fluid type variable font"（仅字体配对，无字阶数据）· 2026-11-29 | 标题在大屏装不下/小屏溢出 | **已实现**：`docs/03-typography.md:77` display 三档 clamp；recon H1 首页 85.12px@1440、36px@375 | 无 | 采纳（现状） | 检索结果偏题（配对而非字阶），不作依据 |

---

## 6. A5 Design Review 六项初审（人工执行）

> 自动化声明：`C:\Users\HK\.qoder-cn\plugins\cache\qoder-marketplace\design-review\0.1.0\skills\*\scripts\*.mjs` 在本机因缺 `yaml` / `fast-glob` 无法运行；以下为按各技能清单的**人工审查**，证据来自 §3–§5 的文件行号、DOM 探针与截图。**未新建根级 `DESIGN.md`**（协议 §5.1-2）。

### 6.1 `design-md-review`（对象：`showcase/dtc-storefront/still-house/DESIGN.md`，112 行）

- 模式：Review（文件存在，不重生成）。
- 结论：作为**局部契约**可用，但不满足插件的 DESIGN.md schema，且不是仓库事实源（事实源是 `ai/tokens.css` + `docs/01–10`）。
- Findings：
  - `[needs-design-decision]` 无 YAML frontmatter / 标准 token 组（colors/typography/rounded/spacing/components）。按协议不得为迎合 schema 新建竞争性根级 `DESIGN.md`；若插件需要入口，应创建"只读索引/映射视图"并说明同步机制——本计划**不提议**创建。
  - `[major]` 版本与数字漂移：`DESIGN.md:1` v1.7 vs tokens 1.6.0（CF-01）；`:110` "115 个 sf- 死类" vs 119（CF-21）；`:59` `sf-cartline` "W3 改挂" 悬空（CF-06）。
  - `[major]` 缺少组件状态矩阵（HC-06 六态）、响应式断点表、a11y 契约段（触控地板、焦点环、减动态）——这些散落在 `SCREEN_SPEC.md:8-12` 与全局 docs。
  - `[minor]` `:41-43` 品牌插槽 19 hex 与 `theme-color` 47 处已登记，但 favicon 44 处原始色值未登记（CF-05-m）。
  - `[minor]` `--m-paper*` / `--m-rule-editorial` 定义了但没有消费点（CF-20）。
  - `[debt]` 立体层级（elevation）段缺失；卡片拓扑依赖 `docs/02 §5.1`。

### 6.2 `component-library-alignment`

- 结论：**主要绕过（major）**——Still House 在已有原语的情况下使用裸控件；`*2` 为登记的品牌形态（debt，非漂移）。
- Findings：
  - `[major]` 色板：裸 `<button data-color-facet style="--sw:…">`（`shop/index.html:187`）与商品卡色板 24×24，原语 `.m-swatch`（`meridian-ui.css:500`，48×48，自带 `::before`）未用。
  - `[major]` 复选框：裸 `<input type="checkbox">` 16×16（PLP 抽屉内 13 个），原语 `.m-check` / `.m-check input`（`:176-178`，44×44）未用。
  - `[major]` 步进器：购物车裸 `button` 32×32 / 24×24，原语 `.m-stepper button`（`:211`，44×44）未用；`docs/00` O25 已把 `.sf-buyrow` 对齐到 `--m-btn-h-cta`，购物车行未同步。
  - `[major]` 排序/市场选择：裸 `<select data-sort>`（`shop/index.html:228`）、裸市场 `<select>`（`:629`），未套 `m-select` 类（B3 时核对 `meridian-ui.css` 是否提供 select 外观类）。
  - `[debt]` `*2` 九组全部"保留"（`DESIGN.md:45-61`），差异是品牌形态而非状态/可达性分叉；`sf-post2`/`sf-pagehead2`/`sf-toolbar2` 无源件。
  - `[minor]` `.sf-clearall`（54×27）、`.sf-line__rm`（46×24）、`.m-tag`（20 高）属局部形态，需中心化或登记。

### 6.3 `design-debt-review`

- 结论：债务集中在 `storefront.css` 的字面量与未登记例外；品牌文件 `brand-still-house.css` 的裸色为 `design.qa.yaml` 允许的例外。
- 计数（全文件正则 + 人工复核）：裸 `letter-spacing` 9 处、裸 `animation-delay` 2 处（+ 源层 `site.css` 6 处）、非 token 时长 1 处、局部 z-index 字面量 3 处、`backdrop-filter` 无回退 1 处、favicon 原始色值 44 页、零消费令牌 3 个、死类 119（基线内）。
- 可接受例外：`brand-still-house.css` 原始色（唯一允许层）；行内 `style="--sw: var(--m-swatch-oat)"`（CSS 变量注入，`DESIGN.md:20-22` 登记 333 处）；`storefront.css:54` `html [hidden]`（特异性兜底，无 `!important`）。
- 最高风险文件：`storefront.css`（第 03/05/10/12 节）、`ai/site.css:670-675`。

### 6.4 `accessibility-review`

- 自动化证据：`showcase:a11y:all` PASS 60 组合；`axe-probe` shop/PDP 0 violations。
- 结论：**blocker 1、major 3、minor 2、manual-review 4**。
- Findings：
  - `[blocker]` 关闭态图层可聚焦（CF-11）：`shop@1440` 第 75 步 Tab 进入 `aria-hidden="true"` 抽屉；42 页购物车抽屉 `aria-hidden="true"` 无 `hidden`；PDP lightbox 无 `aria-hidden`/`hidden`。 axe 不报。
  - `[major]` 触发器状态缺失：`shop/index.html:221` 移动筛选触发器无 `aria-expanded/aria-controls`；`index.html:48` 搜索工具无 `aria-expanded`（`:53` 汉堡有，写法不一致）。
  - `[major]` 移动触控热区：§4.3 全表（HC-07 44×44；`SCREEN_SPEC.md:10` 的 24px 口径过期）。
  - `[minor]` 标题语义：display 字体落在 `P`/`SPAN`（eyebrow、评分数字），视觉层级与标签层级不一致（CF-03）。
  - `[minor]` `.sf-reviews2__score .big`（`storefront.css:649`）大数字无 `tabular-nums` 检查覆盖（Rule-2 对齐时纳入）。
  - `[manual-review]` 读屏播报（筛选计数 `aria-live`、抽屉开关）、200% 文本缩放、键盘完整购买路径、`prefers-reduced-motion` 实机——本轮均**未测**。
- 组件级修复层：抽屉/图层 → `site.js` `openLayer/closeLayer` 单点 + 初始标记；热区 → `tokens.css` 移动端覆盖 + 原语。

### 6.5 `design-qa`

- 结论：**Fail（按协议 §8.4 就绪度）/ Inconclusive（按 conformance）**。
- 证据：设计契约 `DESIGN.md`（approved 2026-11-29）+ `SCREEN_SPEC.md`（candidate）；源视觉真值 = 已签名截图（12 张含伪影）；实现 = 30 张 recon 截图 + 裁切图。
- Blockers：CF-11 焦点泄漏；Rule-8 全移动视口失败。
- Major：CF-09 桌面抽屉可见；Rule-2 PDP 行宽；Display 越权；触发器 ARIA。
- Minor：favicon 例外未登记；`.m-tag` 高度。
- 必检面：字体/排版（§4.6-a、o）、间距节奏（Rule-4 数据：首页 89.6/62.72/48，PDP 89.6/62.72/48，journal 0）、颜色/令牌（CTA 近黑合规：30 张截图 Rule-3 零违规；品牌色每页 3–4 处，多为宣告条 + 字标）、图像/资产（Rule-6/7 零违规：`.sf-pcard2` 无底无边无阴影，画幅 4:5）、文案（未见占位符/提示词泄漏；`[Pending Legal Review]` 标注需 B2-5 固化）。
- `Inconclusive` 项：与 Figma/设计稿的一致性（无源）；Safari/Firenox 渲染；读屏与缩放。

### 6.6 `visual-regression-review`

- 模式：regression（期望图 = 已签名截图）。
- 结果：30/30 通过，0.000% 差异，阈值 0.001（`design.qa.yaml:78` = 脚本 L26）。
- **参考权威性受损**：12 张期望图含关闭态抽屉伪影（§4.4）；30 张"默认态"含演示购物车徽标 "2"（§4.5）。按技能规则，这属于"reference is not current/clean"的设置问题，应先修参考再解读差异。
- 可接受差异：无（0 差异）；环境限制：Edge 158 headless vs CI Chromium；Linux v2 基线需 Linux 运行环境复核。
- 建议：修复后重签（D-2），且 **不在 STABILIZE 中新增对 `aria-hidden` 图层的遮罩**——用 Rule-8 DrawerLeak + "关闭图层不可聚焦/不可绘制"断言守住，避免用遮罩掩盖真实回归。

---

## 7. A6 冲突登记与裁定表（Conflict Resolution Ledger）

列定义按协议 §7.1-A6：冲突 ID | 证据文件与精确行号 | 相互矛盾的规则文本/代码 | 受影响页面与组件选择器 | 建议裁定方案 | Tier/范围 | 例外条件 | 验证方式 | 状态。
状态口径：**建议已定** = 技术上无歧义、待用户批准后生效；**待设计负责人** / **待法务** = 需外部决策。未获批准前没有任何一项是终局。

### 7.1 协议预定义项 CF-01 … CF-10

| ID | 证据文件与精确行号 | 相互矛盾的规则文本/代码 | 受影响页面与组件 | 建议裁定 | Tier/范围 | 例外 | 验证 | 状态 |
|---|---|---|---|---|---|---|---|---|
| CF-01 | `ai/tokens.css:2` "v1.6.0"；`ai/tokens.json:4`；`package.json:3`；`README.md:3`；`design-system.html:6,154` v1.6.0 / `:908` v1.5.0；`docs/02-color-system.md:30,40,154,187,256`、`docs/00-open-decisions.md:16-20,26,64`、`components/18:177,264` "v1.7"；`ai/tokens.css:28,627,766` 注释 "v1.7"；`still-house/DESIGN.md:1` v1.7；`SCREEN_SPEC.md:3` candidate；`acceptance.test.mjs:24-30` | 同一系统四个版本号 + 一个 candidate 状态；A11 测试只断言 "Design System v1.6.0" 字符串，放过 `:908` 页脚 | 全仓 + 47 页（vendored MD5） | 统一为 **v1.7.0**（D-4；发布提交 `e60e850` 已用此名）；A11 改为"七源 + `design-system.html:908` + CHANGELOG 同一常量"；`SCREEN_SPEC.md:3` → `approved`（与重签日期一致） | Tier 1 · 全局文档/令牌/vendored | 无 | `npm test` A11、`showcase:data`（vendor-sync）、`assets_md5.txt` 闭合集 | 待设计负责人（目标版本号） |
| CF-02 | `ai/AGENTS.md:72` "Shell topology A · Canvas+Card (always)"；`docs/02-color-system.md:145` "前台全部页面 … Canvas+Card" vs `:187` "商品卡改'无容器'（透明底 + 透明 1px 盒模型）"；实现 `storefront.css:308` `.sf-pcard2` 无边框（recon Rule-7 零违规） | "所有前台页面都是灰画布+白卡" vs "商品卡无容器"；且 `:187` 的"透明 1px 盒模型"与 §8.4 Rule-7 `borderTopWidth > 0` 即违规相抵触 | `AGENTS.md`、`docs/02 §五`、`components/18`；`.sf-pcard2`、`.sf-summary-card`、`account` 信息块 | 三分法：商品卡无容器（无边框、无底色、无阴影）/ 编辑卡 hairline 分割 / 工具交易卡 `surface-card` + 1px hairline；改写 `AGENTS.md:72`、`docs/02:145`；`:187` 去掉"透明 1px 盒模型"措辞（实现本就没有） | Tier 1 · 全局规则文本 | Admin 舞台不变（ink-2 画布 + 白卡） | §8.4 Rule-7（对齐 `.sf-pcard2`）；`showcase:visual` | 建议已定 |
| CF-03 | `docs/10-art-direction.md:160` "display 只用于 H1 与品牌字标，不得用于卡片标题、按钮、表头"；`SCREEN_SPEC.md:9`；`docs/03-typography.md:77`；`storefront.css:385-386, 401-402, 422-424, 527-529, 649, 847`；recon `displayFont.byTag`（§4.6-a） | 规范禁用于卡片标题；实现把 display 用于 H2/H3/P/SPAN（含数字评分） | index（H2×6、H3×2、P、SPAN×3）、shop（H2、P）、PDP（H2×2、SPAN、P）、cart（P）、search（H3×2、P）、journal（H3×2、P）、legal（H2×6、P）；checkout 合规 | 三维矩阵：语义角色（H1/叙事 H2/引言/字标 允许；H3、P、SPAN、数字、按钮、表头 一律 sans）× 页面原型（Homepage H1 + ≤2 叙事 H2；PLP/PDP 仅 H1；Journal H1/H2/引言；Cart 仅克制 display-sm H1；Checkout 0；Utility 仅克制 H1）× 频次上限；写入 `docs/10`、`SCREEN_SPEC.md:9`、`components/18` | Tier 1（规则）+ Tier 3（原型配额） | 品牌字标 `a.sf-brand` 永远允许；Journal pull-quote 允许 | 新增运行时断言 `display-font-usage`（按原型）；`showcase:visual` 重签 | 待设计负责人（逐页清单改变外观） |
| CF-04 | `docs/10-art-direction.md:166-198` "七个品牌时刻 … 前台页 < 3 个即为未完成" vs `:39` "一个命题"（修复计划 M-23 已记录）；`still-house/DESIGN.md:41-43` "绿只用于七个品牌时刻"；`docs/02:92`；recon 品牌色每页 3–4 处（宣告条 + 字标 + …） | 固定 7 个/至少 3 个 vs 按原型 0–1（Cart/Checkout） | 全部 47 页；`.sf-announce`、`a.sf-brand`、`.sf-brandband`、结账页宣告条 | 分级配额（Homepage 3–5 / Editorial 2–4 / PLP·PDP 1–2 / Cart·Checkout·Legal 0–1）；计数口径 = 页面主体内的品牌色出现次数，**不含字标**；结账页宣告条是否保留需设计决定（§6.2 Checkout 行要求移除营销噪音） | Tier 3 | 字标不计入 | 运行时统计 `brandRgb`（recon 已有探针）进 §8.4 扩展断言 | 待设计负责人 |
| CF-05 | `storefront.css:194-195`（`animation-delay: 20ms/40ms`）、`:42,149,187,776,870,982,1278,1296,1304`（裸 letter-spacing）、`:565`（`calc(600*2.5)`）、`:803-804`（backdrop-filter 无回退）；`ai/site.css:670-675`（裸 delay）；`ai/tokens.css:193-194`（无正字距令牌）；`index.html:25` 等 44 页 favicon | HC-02 禁止裸时长/字距；协议 §2.2-2 要求 eyebrow 正字距令牌；`docs/04:94` 要求 `@supports` 回退；`docs/05:302`(B2-4) 要求 stagger 令牌 | 全站 | 新增令牌：`--m-tracking-wide: 0.02em`、`--m-tracking-wider: 0.06em`、`--m-stagger-step: 60ms`、`--m-duration-shimmer: 1500ms`；替换全部裸值（0.04→0.06、0.08/0.1→0.08→并入 wider 或保留 0.08 为第三档，见 D-6）；支付条补 `@supports not` 回退；favicon 登记为例外（`design.qa.yaml` + `DESIGN.md`） | Tier 1（令牌纯净）+ Tier 2（Axis 7 时长缩放） | 品牌文件裸色；favicon data-URI；`html [hidden]` | `npm run lint`（R 规则扩展 letter-spacing/delay）、`showcase:static`、正则清零 | 建议已定（字距归并方式见 D-6） |
| CF-06 | `still-house/DESIGN.md:45-61`（九组 `*2` 保留；`:59` `sf-cartline` W3 改挂）；`ai/site.css:438-452`（源组件）；`cart/index.html` 用 `.sf-line*` | 协议 B3 要求对 `*2` 作升格/收敛/删除裁决并"正式接入 `sf-cartline`"；现状两者都未发生 | `sf-pcard2`…`sf-toolbar2`；`cart/index.html` 与全站购物车抽屉 `.sf-line` | (a) `*2`：九组均为品牌第二形态，**本轮不重命名**，在 `components/18` 以变体名登记（`sf-pcard` 容器查询无容器形态等），状态矩阵纳入 HC-06；(b) `sf-cartline`：按协议在 `cart/index.html` 与抽屉接入，`.sf-line` 迁移为品牌覆盖或直接替换（D-8） | Tier 3 · Still House | `design-system.html` 的 `sf-cartline` 样张不动 | `showcase:behavior`（数量/移除）、`showcase:visual` 重签 | 待设计负责人（视觉确认） |
| CF-07 | `design.qa.yaml:61,78`（viewports / threshold_ratio 0.001）vs `ai/selfcheck/showcase-visual.mjs:25-27`（VIEWPORTS/THRESHOLD/PAGES 硬编码）、`:163`（tolerance 12）、`:197`（launch 1440×900） | 同一配置两份拷贝（阈值目前同值，页面/视口列表需人工保持一致） | 视觉门禁全部页面 | 脚本改为只读 `design.qa.yaml`（零依赖：仓库无 yaml 解析器 → 在 `ai/selfcheck/lib/` 加最小 YAML 子集读取器，或把 `design.qa.yaml` 的机器字段镜像为 JSON 并由测试保证一致——B8-1 时二选一并记录） | Tier 1 · QA 基础设施 | CLI 覆盖参数（`--pages/--viewports/--threshold`）仅用于临时调试，CI 禁用 | `npm test` 新增"脚本不硬编码页面/视口"断言 | 建议已定（解析方式 B8 定） |
| CF-08 | `design.qa.yaml:61`（10 页 × 3 视口 = 30/47 页）；`showcase-visual.mjs:276-278`（CI report-only）；行为脚本覆盖抽屉/表单但无截图 | 覆盖 10/47 页、无交互态截图、CI 不阻塞 | 抽屉打开、表单错误、空态、缺货、长标题、移动支付条 | 状态矩阵进 `design.qa.yaml`（state 字段 + 触发脚本），先覆盖 7 个代表页 × 关键态；本地 `--check` 阻塞、CI 报告模式写进 `README` 与脚本头注释 | Tier 1 · QA | 新态截图需单独签名（不混入 30 张默认态） | `showcase:visual` 状态条目；CI 工作流说明 | 建议已定 |
| CF-09 | `shop/index.html:501`（抽屉无 `hidden`/`inert`，`aria-hidden="true"`）、`:221`（触发器无 `aria-expanded/controls`）；`storefront.css:540-543`、`:531-534`；`site.js:461-489`；`showcase-visual.mjs:45-52, 230`；实测 §4.4 | 协议 §2.2-8 "桌面 1440 下 Drawer 必须彻底隐藏" vs 实现 `display:flex` 常驻（仅 translate 移出视口）；`aria-hidden` 与可聚焦并存 | 4 个 PLP 抽屉；12 张签名图 | 修法：① 初始标记 `hidden` + `inert`，`openLayer` 去掉 `inert`、`closeLayer` 还原；② `@media (min-width: 1024px) { .sf-filterdrawer { display: none } }`；③ 触发器 `aria-expanded/aria-controls`；④ §8.4 Rule-8 DrawerLeak 对齐 `.sf-filterdrawer` + 新增"关闭图层不可聚焦"断言；⑤ 不新增遮罩；⑥ 重签 win32 v4 / linux v3 | Tier 1 · Still House + QA | 无 | `showcase:behavior`（Tab 步进）、`showcase:visual` 重签后 0 伪影 | 建议已定；重签触发 §10-3 → 待设计负责人签字 |
| CF-10 | `README.md:3`（v1.6.0 · 2026-11-05）、`:42-43`（"独立调色板与内联样式 … 不参与 ai/ token 门禁"）、`:72`；全文无 `verify:showcase` / vendored 说明（检索 0 处） | README 描述与现状（vendored 字节副本 + MD5 闭合集 + `verify:showcase` 七连门禁）不符 | `README.md` | 重写 §目录说明、新增"令牌同步与门禁"节（`assets_md5.txt`、`showcase:data`、`verify:showcase`、签名基线 win32/linux 分治、CI report-only）；版本随 CF-01 | Tier 1 · 文档 | 无 | 人工校对 + `acceptance.test.mjs` A11 | 建议已定 |

### 7.2 新发现项 CF-11 … CF-24

| ID | 证据文件与精确行号 | 相互矛盾的规则文本/代码 | 受影响页面与组件 | 建议裁定 | Tier/范围 | 例外 | 验证 | 状态 |
|---|---|---|---|---|---|---|---|---|
| CF-11 | 42 页购物车抽屉如 `404.html:198`（`aria-hidden="true"` 无 `hidden`）；`products/arden-carafe/index.html:452`（lightbox 无 `aria-hidden`/`hidden`）；对照 `404.html:54/73` 已带 `hidden`；`index.html:48`（搜索工具无 `aria-expanded`）；recon 每页 `ariaHiddenFocusable: aside.m-drawer.sf-drawer2 → 11` | HC-07 焦点陷阱/归还要求 vs 关闭态图层可聚焦；同站两种初始态写法 | 42 页 `.sf-drawer2`、PDP `.sf-lightbox`、全站搜索工具 | 统一初始态：所有 `role="dialog"` 图层初始 `hidden` + `inert` + `aria-hidden="true"`（或仅 `hidden`，由 `openLayer` 管理 ARIA）；触发器一律 `aria-expanded` + `aria-controls`；`openLayer/closeLayer` 单点维护 | Tier 1 · Still House（46 页机械改动，§10-5 范围申报见 §8.5） | 无 | `showcase:behavior` 新增断言；recon `ariaHiddenFocusable` 归零 | 建议已定（并入 D-2） |
| CF-12 | `.design-qa/expected/{win32,linux}/shop--{1440,768,375}.png`、`shop-tableware--{1440,768,375}.png`；`baseline-artefact-probe.mjs` 输出（10.65%–20.72%）；`design.qa.yaml:9-17`（v3/v2 签名记录） | 签名基线"已批准" vs 含关闭态抽屉伪影 | 12 张签名图 | 修复 CF-09/CF-11 后重签 **win32 v4 / linux v3**：旧图归档、分平台 sha256、逐字签字记录；Linux 需 Linux 运行环境（CI 产物或用户侧） | Tier 1 · QA | 无 | 重签后 `baseline-artefact-probe` 差异 = 0；`--check` 对新基线通过 | **待设计负责人**（§10-3） |
| CF-13 | `assets/js/site.js:181-188`（演示种子）；`cart-probe.mjs`；`showcase-visual.mjs:207-208`；`badge-crop-*.png` | HC-09（禁止默认预选/预填类暗黑模式；demo 须明示）vs 每次空存储加载即写入 2 件商品 | 全部 47 页头部徽标与购物车抽屉；30 张默认态基线 | 种子改为**显式**：仅 `?demo=1` 或空车态按钮"载入演示购物车"触发；`showcase-visual` 对非 cart/checkout 页保持空车；cart/checkout 页继续用 `CART_FIXTURE` | Tier 1（商业诚实）+ Tier 3 | 演示站可保留种子，但必须可见地说明 | `cart-probe` 空存储 → 徽标 0；`showcase:behavior` | **待设计负责人 + 待法务**（D-1） |
| CF-14 | `ai/AGENTS.md:107` "Target size ≥24×24px (WCAG 2.5.8); primary touch targets ≥44×44px"；`SCREEN_SPEC.md:10` "目标 ≥24px（主 CTA ≥44/52px）"；HC-07（移动 44×44，桌面密集辅助 ≥24）；§8.4 Rule-8（≤480 全部匹配控件 ≥43.5）；`ai/tokens.css:605`（`--m-btn-h-sm: 2rem`）、`:960`（移动端 `--m-input-h` 覆盖先例）；`meridian-ui.css:432`（`.m-chip` 28） | 24px 通用口径 vs 移动端 44×44 | 全部移动视口；`.m-tool--square`、`.m-btn--sm`、`.m-tab`、`.m-chip`、`.sf-line__rm`、`.sf-clearall`、`.sf-gallery2__zoom`、裸色板/复选框/步进器 | 采 HC-07 字面：移动（≤480）所有可交互控件 ≥44×44（含商品卡 CTA、头部工具、移除链接、色板、复选框、Tab）；桌面密集辅助 ≥24。原语层在 `tokens.css` 加移动端覆盖（`--m-btn-h-sm`、工具尺寸、chip/tab 高度），Still House 裸控件改用原语；修订 `AGENTS.md:107`、`SCREEN_SPEC.md:10` | Tier 1（移动地板）+ Tier 3 | 行内文本链接（非控件）不强制；桌面不变 | §8.4 Rule-8（对齐后 0 违规）；`[mobile-floor]` 扩展到全部控件 | 建议已定（D-3） |
| CF-15 | `SCREEN_SPEC.md:3`（candidate）、`:9`、`:10`、`:26`（"<768 筛选入抽屉"）、`:27`（fieldset/legend）、`:77`（sticky 目录 + 阅读进度）vs `storefront.css:531-534`（≤1023）、`shop/index.html:147`（`<details>`）、`journal/imperfect-glaze/index.html:159`（`.sf-toc` 不粘） | 局部规格与实现/状态不一致 | SCREEN_SPEC 全文 | 状态转正；断点改 `<1024`；筛选组改写为"原生 `<details>/<summary>`（推荐）或 `fieldset/legend`"；Journal sticky TOC + 阅读进度在 B7-6 实现或改为"v2 计划"（D-6） | Tier 3 · Still House | — | `showcase:static`（SCREEN_SPEC 关键词）；Journal 截图 | 待设计负责人（details 取舍、TOC 是否本轮做） |
| CF-16 | 协议 §2.2（L68 ≥2.25/建议 2.75；L77 桌面 ≥80/移动 ≥48；L80 ≥1.25；L83 误差 ≤0.03；L81 ≤2px；L72 行高 1.05–1.18）vs §8.4 代码（2.5；72/44；1.2；±0.04；2.5px；≤1.28） | 协议自身的散文阈值与代码阈值 6 处不一致；`:537` 读 `--font-display`（仓库为 `--m-font-display`，字面模式下结账页字体检查为空） | 文档与门禁 | 代码为门禁且**不得放宽**；文档改写为与代码一致的数字；B8 用对齐选择器重跑后，对零成本通过的项（候选：同行对齐 2px、画幅 0.03、非对称 1.25）提议收紧并报告（D-7） | Tier 1 · 规则文本 | — | B8 断言日志 | 待设计负责人（D-7） |
| CF-17 | `docs/04-spacing-layout-elevation.md:99-110`（6 级）；`ai/AGENTS.md:51`（6 级）；`ai/tokens.css:248-255`（8 级：+`--m-z-cover 200`、`--m-z-sticky-cta 250`）；`storefront.css:660, 888` 在用 | "封闭枚举"文档漏两级，实现合法使用 | 全站 | 文档补齐 8 级并保留嵌套规则；AGENTS.md:51 同步 | Tier 1 · 文档 | — | `npm run lint`（z-index 规则） | 建议已定 |
| CF-18 | `ai/AGENTS.md:87`（组合层 `.rv` 必须自带守卫）vs `:102`（"do not add per-component overrides"）；实现 `ai/site.css:677-682`、`SCREEN_SPEC.md:12` | 同一文件两句相反口径 | `ai/site.css`、`storefront.css` 入场动效 | 以 `:87` 为准；`:102` 改写为"不得用 per-component override 放宽全局降级；组合层自有 keyframes 必须自带守卫" | Tier 1 · 规则文本 | — | `npm run lint`（.rv 守卫探针） | 建议已定 |
| CF-19 | `ai/AGENTS.md:51`（只许 token 或 `0/-1`）vs `components/18-component-contracts.md:103`（"swatch/quick add … z-index:1"）与 `storefront.css:323,330,335` | 规则禁止 `1`，契约要求 `1` | `.sf-pcard2__badge/__name/__swatches` | 规则改为"`0/1/-1` 仅限已建立 `isolation: isolate` 的局部层叠上下文（卡内）"，并在 `.sf-pcard2` 加 `isolation: isolate`（无视觉变化） | Tier 1 · 规则文本 | — | `npm run lint` | 建议已定 |
| CF-20 | `brand-still-house.css:40-42`；全仓 `var(--m-paper…)`/`var(--m-rule-editorial)` 0 处 | Tier-2 Axis 2 令牌存在但无落点（"空洞旋钮"） | PDP `.sf-band`（现用 `--m-bg-inset` 冷灰 rgb(247,248,249)）、首页品牌带、Journal | 二选一（D-5）：**消费**——新增语义令牌 `--m-bg-editorial`（系统默认 = `--m-bg-inset`），Still House 覆盖为 `--m-paper-warm`，用于叙事带；或**删除**三个令牌 | Tier 2 · 品牌轴 | — | Archetype Beta（Kuro/Norden）切到冷白验证轴可换 | 待设计负责人（D-5） |
| CF-21 | `still-house/DESIGN.md:110` "115" vs `dead-classes-baseline.json` 119 条 / `DESIGN.md:101` "≤119" | 同文件两个数字 | `DESIGN.md` | 改为 119（或重算后同步两处） | Tier 3 · 文档 | — | `showcase:static` 死类棘轮 | 建议已定 |
| CF-22 | 协议 §8.4 L520 选择器 `[data-price]`；`products/arden-carafe/index.html:191, 463`（`button[data-add][data-price]` 为 JS 钩子，文本 "Add to cart" 无数字） | 数字等宽检查命中非数字元素 → 误报 | PDP ATC 按钮（含吸底栏） | 对齐：`[data-price]` 限定为可见文本含数字的元素；或给 `.m-btn--cta` 加 `font-variant-numeric: tabular-nums`（无视觉变化） | Tier 1 · QA | — | 对齐后 PDP 仅剩 Measure 真实项 | 建议已定 |
| CF-23 | 协议 §8.4 L441-449 `isVisible` 不排除 sr-only；`checkout/index.html:44` `<h1 class="sf-sr">`（leading 1.6） | Rule-2 对 1×1 读屏元素报"行高过松" | checkout | `isVisible` 排除 sr-only（`clip`/1×1/`.sf-sr`）；Rule-2 仅作用于可见主标题 | Tier 1 · QA | — | 对齐后 checkout 仅剩 Rule-8 Apply 36px | 建议已定 |
| CF-24 | 协议 §8.4 L502-506 `article p, .sf-prose p …`（命中 `p.sf-eyebrow` 1232px）；L579-595 `sections[1]`（shop/journal 命中 `.sf-newsletter` padding 0） | "正文"与"第二区块"选择器落到非正文/非节奏区块 | shop、search、account、journal | 正文限定为正文容器（排除 `.sf-eyebrow/.sf-lead/.sf-meta/.sf-small`）；Rule-4 以 `.sf-section` 为主并把 `<2 个真实区块` 记为 **n/a（显式输出，不静默通过）**；journal `.sf-newsletter` 0 padding 需实测判定 | Tier 1 · QA | — | 对齐后重跑；n/a 项列入报告 | 建议已定 |

---

## 8. A7 Gate B 实施计划（待批准）

### 8.1 阶段与产物（严格按协议 §7.2 顺序）

| Stage | 内容 | 文件 | 停点 |
|---|---|---|---|
| B1 哲学/艺术方向/三层架构 | 三层分离模型、8 条量化准则（数字与 §8.4 代码一致）、Display 三维矩阵（CF-03）、品牌时刻分级配额（CF-04） | `docs/01-design-philosophy.md`、`docs/10-art-direction.md` | — |
| B2 领域规范 | 卡片三分法（CF-02）；流体字阶 + 正字距令牌 + tabular-nums；Macro/Meso/Micro 配比与 `@container` 挂点；stagger/shimmer 令牌（CF-05）；320 reflow / 200% 缩放 / Market+Locale / de+35% fr+20% / `[Pending Legal Review]`；`docs/00` 闭环；z 阶梯 8 级（CF-17）；reduced-motion 口径（CF-18）；局部 z-index 口径（CF-19） | `docs/02`、`docs/03`、`docs/04`、`docs/05`、`docs/06`、`docs/07`、`docs/08`、`docs/00`、`ai/AGENTS.md` | — |
| B3 组件契约 | 八大原型矩阵 + 五大扩展配方；`*2` 裁决表（九组登记为正式变体，不重命名）；`sf-cartline` 契约（96px 4:5 缩略图、步进 ≥44、tabular-nums、移除按钮可达名称）并规定接入；HC-06 状态矩阵 | `components/18-component-contracts.md` | — |
| B4 令牌/版本/同步 | 新增 §8.2 令牌；`tokens.json`、`tailwind-theme.css` 同步；版本 v1.7.0（D-4）；运行同步脚本更新 vendored + `assets_md5.txt` | `ai/tokens.css`、`ai/brand-tokens.css`、`ai/tokens.json`、`ai/tailwind-theme.css`、`assets/vendor/**` | **停点 1**：令牌 diff 呈报后再改页面 |
| B5 局部契约 + 跨品牌实证 | `DESIGN.md`/`SCREEN_SPEC.md` 状态转正与 Tier-2 映射（CF-15、CF-21）；Kuro/Norden 配方在临时沙盒验证：列出变化的 `brand-*` 令牌、`meridian-ui.css`/`site.css` **0 行修改**、8 原型层级可读；证据存 `reports/gate-b-*/`，沙盒目录验证后删除 | `still-house/DESIGN.md`、`SCREEN_SPEC.md`、`design.qa.yaml`、临时沙盒 | — |
| B6 源层 + 局部 CSS | 先 `ai/meridian-ui.css`/`ai/site.css`（移动端热区覆盖、`.m-tool`、`.m-chip`、`.m-tab`）→ vendored 同步 → `storefront.css`/`brand-still-house.css`（裸值清零、抽屉 `≥1024 display:none`、`@supports` 回退、`.sf-pcard2 { isolation: isolate }`） | `ai/*.css`、`assets/css/*.css`、`assets/vendor/**` | — |
| B7 七个代表页 | 见 §8.4 | 7 页 + 连带 46 页的 `hidden/inert` 机械改动（§8.5） | **停点 2**：before/after/diff 呈报，等签字 |
| B8 QA 与文档 | `showcase-visual.mjs` 读 YAML（CF-07）；植入 `runQuantifiedAestheticAssertions`（§7.6 对齐表）；状态矩阵（CF-08）；`README`（CF-10）；11 条命令全跑 | `ai/selfcheck/showcase-visual.mjs`、`ai/selfcheck/lib/`、`design.qa.yaml`、`README.md`、CI 说明 | **停点 3**：基线重签（D-2）需逐字签字 |

### 8.2 令牌清单（新增 / 修改 / 废弃）

| 令牌 | 动作 | 语义 / 正例 / 反例 |
|---|---|---|
| `--m-tracking-wide: 0.02em` | 新增（Tier 1） | 元信息与数字标签的正字距；正例 `.sf-meta`；反例：正文段落 |
| `--m-tracking-wider: 0.06em` | 新增（Tier 1） | 全大写 eyebrow/kicker；正例 `.sf-eyebrow`；反例：按钮文案 |
| `--m-stagger-step: 60ms` | 新增（Tier 1） | 入场阶梯步长；`.rv-N { animation-delay: calc(var(--m-stagger-step) * N) }`；反例：交互反馈（应用 `--m-duration-150`） |
| `--m-duration-shimmer: 1500ms` | 新增（Tier 1） | 骨架 shimmer 周期（原 `calc(600 × 2.5)`）；反例：任何入场动效 |
| `--m-btn-h-sm` / 工具尺寸 / `.m-chip` 高 / `.m-tab` 高 的 **≤480px 覆盖**（`2.75rem`） | 修改（Tier 1，仿 `tokens.css:960` 先例） | 移动地板；反例：桌面密集辅助控件（仍 ≥24） |
| `--m-bg-editorial: var(--m-bg-inset)` | 新增（Tier 2 Axis 2）**若 D-5 选"消费"** | 叙事带底色；Still House 覆盖为 `--m-paper-warm`；反例：交易卡 |
| `--m-paper` / `--m-paper-warm` / `--m-rule-editorial` | 消费或删除（D-5） | 不得保留零消费者 |
| 版本常量 | 修改：1.6.0 → 1.7.0（D-4） | 七源 + `design-system.html:908` + CHANGELOG |
| `--m-z-*` | 不新增；文档补齐 `cover 200` / `sticky-cta 250` | — |

### 8.3 `*2` 与 `sf-cartline` 处置（D-8）

- `*2` 九组：全部"升格为正式变体（登记名）"，HTML 类名本轮不改（47 页重命名是纯 churn，列入路线图）；B3 写明每组的差异性质与状态矩阵归属。
- `sf-cartline`：按协议 B3/B7-4 在 `cart/index.html` 与全站购物车抽屉接入；`.sf-line` 收敛为品牌覆盖或替换。属视觉可见变化 → 并入 D-2 重签。

### 8.4 八大原型调整点与代表页范围（B7）

| 原型 / 页面 | 本轮改造点 | 对应冲突 |
|---|---|---|
| Homepage `index.html` | Display：H2 保留 ≤2、H3/P/SPAN 改 sans；品牌时刻计数口径；卡 CTA 移动端 44；hero 阶梯令牌 | CF-03、CF-04、CF-05、CF-14 |
| PLP `shop/index.html` | 抽屉 `hidden/inert` + `≥1024 display:none` + 触发器 ARIA；色板→`.m-swatch`、复选框→`.m-check`、排序/市场 select 套原语；H2/P 改 sans；`.sf-clearall` 44；重签 | CF-09、CF-11、CF-03、CF-14 |
| PDP `products/arden-carafe/index.html` | 正文 ≤780px（`.sf-prose` 72ch）；lightbox 初始态；步进器→`.m-stepper`；缩放按钮 44；H2/评分数字改 sans + tabular | Rule-2、CF-11、CF-03、CF-14 |
| Cart `cart/index.html` | `sf-cartline` 接入；移除链接 44；空车态主行动；移动 sticky 结账条核对 | CF-06、CF-14 |
| Checkout `checkout/index.html` | Apply 按钮 44；焦点顺序与就地错误复核；显示字体 0（已合规） | CF-14 |
| Journal `journal/imperfect-glaze/index.html` | H3/P 改 sans；sticky TOC + 阅读进度（D-6）；`.sf-newsletter` 节奏判定 | CF-03、CF-15、CF-24 |
| Utility（`account/orders` 或 `legal/terms`） | H2/P 改 sans；`[Pending Legal Review]` 标注核对；Hairline 工具卡 | CF-03 |

### 8.5 范围申报（§10-5）

CF-11 的初始态修复需要触碰 **46 个页面**（42 页购物车抽屉 + 4 个 PLP 筛选抽屉，各新增 2 个属性；触发器加 2 个 ARIA 属性）+ PDP lightbox。属机械改动、无布局风险，但按协议必须申报；其余 37 页不做深度重构，只做连带令牌/类名修复（路线图在 Gate B 报告 §10 给出分类）。

### 8.6 §8.4 选择器对齐表（维度与阈值不变）

| 协议选择器 / 辅助逻辑 | Still House 实际 | 对齐后 |
|---|---|---|
| `.sf-filter-drawer, [data-component="filter-drawer"], #filter-drawer` | `.sf-filterdrawer[data-filterdrawer]` | 追加 `.sf-filterdrawer` |
| `.sf-product-card, [data-component="product-card"]` | `.sf-pcard2` | 追加 `.sf-pcard2` |
| `.sf-btn--primary, [data-cta="primary"], button[type="submit"].sf-btn, .sf-buybox__submit` | `.m-btn--cta[data-add]`、`.m-btn--primary` | 追加 `.m-btn--cta, .m-btn--primary` |
| `.sf-qty-btn` | 裸 `button` / `.m-stepper button` | 追加 `.m-stepper button, [data-qty]`（实施时按实际钩子定） |
| `.sf-price, [data-price], .sf-cartline__price, .sf-summary__total, [data-numeric="tabular"]` | `button[data-price]` 为 JS 钩子；`.sf-summary__row .v` | `[data-price]` 限定可见文本含数字；追加 `.sf-summary__row .v` |
| `main h1, .sf-hero__title, [data-role="primary-headline"]` | `h1.sf-display-lg` / `h1.sf-h1`；checkout `h1.sf-sr` | 排除 `.sf-sr`（isVisible 排除 1×1 clip） |
| `article p, .sf-prose p, …` | 命中 `p.sf-eyebrow` 等 | 限定正文容器，排除 eyebrow/lead/meta/small |
| `main > section, .sf-section, [data-section]` | `.sf-section`、`.sf-hero-bleed`、`.sf-newsletter` | 以 `.sf-section` 为主；<2 区块显式 n/a |
| `.sf-grid--asymmetric, [data-grid="asymmetric"], .sf-editorial-split` | `.sf-hero-bleed`、`.sf-catsplit`、`.sf-journalrail`、`.sf-pdp2` | 为这四个容器加 `data-grid="asymmetric"`（声明式，无样式作用） |
| `--font-display` | `--m-font-display` | 改名（否则结账页字体检查为空） |
| `input[type="checkbox"], input[type="radio"]` | 裸 16×16 | 保留；修复靠 `.m-check` 接入 |
| `break` 首个违规即停 | — | 改为收集全部违规再抛出（不改变判定，便于一次修复） |

### 8.7 QA 与验证（Gate B 内）

- §8.1 的 11 条命令逐条记录退出码与摘要（管道后看 `PIPESTATUS`）。
- §8.2 状态矩阵：先覆盖 7 个代表页 × `default/hover/focus-visible/active/disabled/loading/empty/error/success` 中的适用态；PLP 桌面抽屉 `display:none`、移动抽屉焦点锁定、PDP 变体/缺货/长标题、Cart/Checkout 数量/移除/空车/就地错误保留输入/粘性条不遮焦点。
- §8.3：de-DE/fr-FR 膨胀串、200% 缩放、LCP 图像属性核对、字节预算；**最终报告显式声明仅 Chromium 验证**。
- 基线：停点 2 生成 before/after/diff → 签字 → 重签 win32 v4（本机）/ linux v3（Linux 环境）→ 旧图归档 + sha256 + 逐字记录。

### 8.8 需用户裁决的事项

| # | 事项 | 选项 | 建议 |
|---|---|---|---|
| D-1 | 演示购物车种子（CF-13） | a 保留并加可见说明；b 仅 `?demo=1`/空车按钮触发；c 删除 | **b**；需法务确认预填购物车口径 `[Pending Legal Review]` |
| D-2 | CF-09/CF-11/CF-12 修复 + 重签 | 批准修复并重签 win32 v4 / linux v3；或只修不重签（不可行：`--check` 会失败） | 批准；Linux v3 需 CI/Linux 运行环境配合 |
| D-3 | 触控口径（CF-14） | 移动 44×44 字面 + 修订 SCREEN_SPEC/AGENTS；或维持 24 并申请 §8.4 Rule-8 例外（协议禁止放宽） | 字面 44 |
| D-4 | 版本号（CF-01） | v1.7.0 / 其他 | v1.7.0 |
| D-5 | `--m-paper*`（CF-20） | 消费（叙事带换暖纸，视觉变化）/ 删除 | 消费（同时作为 Axis 2 的跨品牌证明） |
| D-6 | 规范文本（CF-15、CF-05 字距归并） | 筛选组保留 `<details>`；Journal TOC 本轮做/不做；字距归并为 2 档（微变）或逐值保留 | `<details>` 保留；TOC 本轮做；字距归并 2 档 |
| D-7 | §2.2 vs §8.4 阈值（CF-16） | 代码为准、文档对齐；可零成本收紧的项再议 | 代码为准，不放宽 |
| D-8 | `*2` / `sf-cartline`（CF-06） | 按协议接入 / 仅登记不接入 | 按协议接入（并入重签） |

未裁决项的默认：维持现状、不做视觉改动，并在 Gate B 报告中标 `needs-design-decision`——不会以"默认通过"处理。

---

## 9. 审批请求

按协议 §7.1 与 §10，Gate A 在此停机。请对以下三项给出明确答复：

1. **是否批准进入 Gate B**（全部 / 仅 B1–B5+B8 文档与门禁、不动页面与基线 / 暂停）。
2. **D-1 … D-8 的裁决**（可直接回复 "D-1 b，D-2 批准，…" 或 "全部按建议"）。
3. **基线重签授权方式**：win32 v4 由本机重签后呈交 sha256 清单与逐字签字文本；linux v3 需要你在 Linux/CI 侧运行 `showcase:visual` 或授权我在 CI 产出后拉取。

在收到答复前，我不会修改任何业务代码、规范文档或 `.design-qa/expected/`。

---

## 附录 A · 产物索引

| 文件 | 用途 |
|---|---|
| `recon.mjs` / `recon.json` | 30 张截图的 DOM/计算样式/性能/动效/触控/断言全量数据 |
| `screenshots/*.jpg`（30） | 1440/768/375/320 全页截图 |
| `screenshots/*--clip*.png`、`badge-crop-*.png` | 区域裁切与徽标对比 |
| `axe-probe.mjs` | shop/PDP axe（wcag2a…22aa）0 violations |
| `baseline-artefact-probe.mjs` | 关闭态抽屉伪影比例（§4.4） |
| `clip-probe.mjs`、`badge-crop.mjs`、`cart-probe.mjs` | 裁切、徽标、种子购物车探针 |
| `probe-summary.txt` / `probe-detail.txt` | 探针摘要与明细 |
| `uiux-searches-2026-11-29.txt` | 19 次 ui-ux-pro-max 检索原文 |

## 附录 B · 本报告未能做到的事

- 未运行 Playwright（未安装）；协议中"Playwright"步骤以仓库 CDP 库完成，引擎同为 Chromium。
- 未运行 design-review 插件脚本与 `@google/design.md` lint。
- 未在 Safari / Firefox / 读屏器 / 200% 缩放 / 真实移动设备上验证。
- 未对 37 个非实测页面做浏览器侦察（仅静态检索）。
- 性能数据来自 `file://`，不作为 LCP/CLS 结论。
- 所有"裁定"均为建议，未经批准不生效。

## 附录 C · 勘误（2026-11-29 14:15，追加；原章节统计不动）

| # | 原文位置 | 原表述 | 实测（HEAD `3d6af2f`） | 说明 |
|---|---|---|---|---|
| C-1 | §0-2、§4.4、§7.2 CF-11、§8.5 | "42 页购物车抽屉" / "46 个页面" | **45 页**含 `<aside class="m-drawer sf-drawer2" … aria-hidden="true">` 且 0 页带 `hidden`；4 个 PLP 已包含在这 45 页内，故受影响独立页面 = 45，非 46 | 42 为侦察抽样推算；45 为全站 grep（`grep -lE '<aside[^>]*sf-drawer2'`，排除 `reports/`）。47 页中无该抽屉的 2 页为 checkout 与另一页 |
| C-2 | §7.1 CF-09 | 修复范围 "4 个 PLP 抽屉" | 不变（`sf-filterdrawer` 4 页） | — |
| C-3 | §4.4 | PDP lightbox "无 `aria-hidden`/`hidden`" | 11 个 PDP 页均有 `<div class="sf-lightbox" data-lightbox role="dialog" …>`，无 `hidden` | 接入 B7-1 脚本时类名为 `sf-lightbox` |

对应执行指令 `GATE-B-AGENT-PROMPT-DEEPSEEK.md` B7-1 的预期计数已按实测设定：`cart-drawer 45 / filter-drawer 4 / lightbox 11`。
