# 00 · 改动前基线（Phase 0 只读侦察）

> 本轮任务：Meridian Design 视觉系统深度优化 · 指令版本 2026-12-04 · 基线 1.8.0 / win32 v6
> 侦察时间：2026-12-04 · 仓库 `D:\AiCode\Meridian Design` · 工作树无被跟踪文件改动
> 产物目录：本文件与全部证据在 `reports/visual-refine-2026-12-04/`；临时产物（日志、探针、截图）在 `_audit/meridian-refine-2026-12-04/`（`.gitignore:3` 已忽略）

## 1. 环境

| 项 | 值 | 证据 |
|---|---|---|
| Node / npm | v26.13.1 / 11.20.0 | `node -v; npm -v` |
| Chrome | 158.0.8127.91（`%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe`） | `(Get-Item …chrome.exe).VersionInfo.ProductVersion` |
| 渲染方式 | 仓库 CDP harness，`file://` 导航（`ai/selfcheck/lib/cdp.mjs:104-112`） | 探针实测 |
| 页面规模 | 143 个 HTML；其中 7 个在 `reports/` 下 → **可路由 136 个** | `Get-ChildItem -Recurse -Filter *.html` |
| QA 配置声明 | visual 100 路由 / runtime **102 路由** / states 67 页 / behavior 8 流程 | `node -e` 解析 `design.qa.yaml` |
| 已签基线 | win32 v6，300 行清单 | `reports/re-sign-2026-12-02/baseline-win32-v6.sha256`（300 行） |

Chrome 158 是本机当前版本；基线清单为 300 行 `<sha256> *<slug>--<width>.png`，只含截图文件哈希，不含浏览器版本，故签署时的 Chrome 版本无法从证据反查。本轮 `visual --check` 300/300 通过，说明当前版本渲染与签署基线一致；这不等于跨版本稳定性已验证。

## 2. 门禁数字（改动前）

| # | 命令原文 | 退出码 | 关键数字 | 日志 |
|---|---|---|---|---|
| 1 | `npm run lint` | **0** | validate `✓ Meridian 设计合规校验通过（0 violations）`；`npm test` **322/322 pass / 0 fail**（8954 ms） | `_audit/meridian-refine-2026-12-04/phase0-lint.log` |
| 2 | `npm run verify` | **0** | a11y **1 页 × 4 视口 × 2 主题 = 8 combos**；behavior **48 checks / 0 failing**；ax 5 组快照全匹配；i18n 2 locales × 28 keys；l10n **24 checks / 0 failing** | `…/phase0-verify.log` |
| 3 | `npm run verify:showcase` | **0** | static `hard violations 0`；data **12/12**；a11y **12 页 × 5 视口 × 1 主题 = 60 combos**；visual **300 shots / 0 failing**；behavior **43 checks / 0 failing**；perf **3 页** LCP 148 / 92 / 40 ms、CLS 0.0001 / 0 / 0.0001 | `…/phase0-verify-showcase.log` |
| 4 | `npm run showcase:a11y:all` | 见 §2.1 | 136 页 × [320,375,1440] × light | `…/phase0-a11y-all.log` |

### 2.1 全站 a11y（后补）

`npm run showcase:a11y:all` → **exit 0**，`a11y: PASS (136 pages × 3 viewports × 1 themes = 408 combos)`，日志 `…/phase0-a11y-all.log`（683 行，逐页含 `[mobile-floor]` / `[mobile-floor-all]` / `[reflow]` / `[rtl]` 四类断言）。


## 3. 未跟踪清单（不改动、不删除）

`git status --short` 原文（退出码 0）：

```
?? docs/prompts/
?? showcase/dtc-storefront/still-house/.agents/
?? showcase/dtc-storefront/still-house/.design-qa/reports/visual-win32-2026-11-30.json
?? showcase/dtc-storefront/still-house/design/
?? showcase/dtc-storefront/still-house/reports/openpencil-ref-2026-12-01/
```

- 与指令 §2「工作区现状」相比，多出 `docs/prompts/`（本轮指令文本所在目录，非本轮产生）。
- **无被跟踪文件改动**，因此不触发停止条件「工作区出现非本轮产生的未提交修改」。
- `.design-qa/reports/` 未被 `.gitignore` 覆盖（`.gitignore` 只忽略 `actual/`、`diff/`），与指令 §2 判断一致。

## 4. 三疑点实测（CDP，真实渲染）

探针：`_audit/meridian-refine-2026-12-04/probe-phase0.mjs`；原始结果 `…/probe-phase0.json`；截图 `…/shots/`。

### 4.1 疑点① · PLP 侧栏 / 抽屉 / 结果条是否同现

页面 `shop/index.html`，逐视口读取计算样式与几何：

| 视口 | `.sf-facets-desktop` | `.sf-facets-mobile` | `#filter-drawer` | `.sf-toolbar2` | 文档宽 |
|---|---|---|---|---|---|
| 1440 | `block` 240×950，28 个可聚焦件，可见 | `none` | `none` + `hidden` + `inert` + `aria-hidden=true`，0×0 | `sticky` 952×61 | 1425 ≤1440 |
| 768 | `none`（0×0） | `flex` 79×32，可见 | 同上，不可见 | `sticky` 689×61 | 753 ≤768 |
| 375 | `none` | `flex` 79×44，可见 | 同上，不可见 | `sticky` 312×121（换行两排） | 360 ≤375 |

**结论**：桌面不存在「侧栏 + 抽屉同现」；媒体查询 `storefront.css:518-521` 与 `hidden/inert` 双向互斥，桌面抽屉不可见、不可聚焦。

**观察项（非缺陷，登记）**：768px 仍走移动筛选按钮（断点 `<1024`），且结果条在 768 也是 sticky（`inset-block-start: var(--m-header-h-mobile)`，`storefront.css:520`）。375px 下 sticky 结果条高 121px（两排），占视口高度 13.4%。

### 4.2 疑点② · Q-3 display 字体盲区（浮层打开态）

统计口径：可见元素中 `font-family` 命中 `--m-font-display` 首字体（Fraunces Variable）者。

| 状态 | 命中数 | 其中不在 Q-3 选择器内 | 说明 |
|---|---|---|---|
| 375 默认 | 2 | 0 | H1 + 字标 |
| 375 筛选抽屉打开 | 2 | 0 | 抽屉内容全 sans，无泄漏 |
| 375 搜索面板打开 | 2 | 0 | 同上 |
| 375 移动导航打开 | **12** | 0 | 其中 **9 条** `.sf-mobilenav__body a` 导航链接违规；2 个字标 + 1 个 H1 属规范允许 |

**结论**：抽屉与搜索面板干净；**移动导航存在真实违规**——`ai/site.css:134` `.sf-mobilenav__body a { font-family: var(--m-font-display); font-size: var(--m-text-3xl) }`，与 `docs/10-art-direction.md §五`「导航一律 sans」冲突。因默认态该浮层不可见，Q-3 只在默认态采样，**机器门结构性看不见**（截图 `shots/plp-375-nav-open.png` 可见 9 条衬线导航项 + 字标；`docs/10 §五` 明确字标 `a.sf-brand` 永远允许，故不计入违规）。

同时复核指令 B-03 列出的 5 处源层越界：`.sf-mobilenav__body a`（活、状态隐藏）、`.sf-review-score .big`、`.sf-statrow b`、`.sf-post h3`、`.ad-idx-card .num` —— **后 4 处在 still-house 全部零命中**（`grep` 无结果），属源层潜在违规而非当前样张可见缺陷；`site.css:523` 的 `.sf-post h3` 已被 `.sf-post2` 变体绕开（`.sf-post2 h3` 回 sans）。

### 4.3 疑点③ · PLP 品牌色出现次数

按 `docs/10-art-direction.md §七` 口径（颜色 ∈ `brand-still-house.css:20-26`；同一容器与其子元素计 1 次）：

| 口径 | 1440 计数 | 375 计数 | 命中根 |
|---|---|---|---|
| 品牌身份色（`#0F6B57` / `#2E7F6D`） | **3** | **3** | `.sf-announce`、`a.sf-brand`（字标）、`.sf-footer__promise` |
| 字面口径（含 `#FFFFFF` / `#CFE3DC`） | **30** | **17** | 含 skip link、header、每个 secondary 按钮、输入框、footer… |

**结论**：PLP 实际品牌时刻 = 字标不计后 **2 次**（宣告条 1 + 页脚承诺语 1），落在 §七 配额 `PLP/PDP/Search 1–2` 的**上限内，未超**。指令 B-04 的「PLP 可能超配额」假设不成立（徽章用 emphasis 色，非品牌绿）。

**但计数口径本身不可执行**：`brand-still-house.css:22,24` 是 `#FFFFFF`，`:25` 是浅薄荷 `#CFE3DC`；把白色算作品牌色会让任何页面计数 30+。需要裁定「品牌身份色」白名单（建议 `#0F6B57` / `#2E7F6D`），否则 §七 无法作为可判定条款。**新发现，登记 B-15。**

## 5. 插件副本 vs 仓库副本（B-10）

| 比对项 | 结果 |
|---|---|
| `assets/meridian/**`（validate.mjs、checks/、lib/、4 个 CSS、tokens.json、behavior.js） | **38 个文件 / 0 DIFF**（逐文件 sha256 相等） |
| `skills/meridian-design/references/source/*.md` vs `docs/` + `components/18` + `ai/AGENTS.md` + `README.md` | **12 个文件中 11 个 SAME**；`README.md` DIFF（插件专属 1209B vs 仓库 8403B，非规范副本） |
| 插件包版本 | `plugin.json` version **1.2.0**（插件包版本，与设计系统 1.8.0 属不同维度，不构成漂移） |

**结论**：B-10 的「版本漂移」不成立；**但调用口径不一致成立**——hook 用 `validate.mjs . --exclude node_modules`（无 `--exclude ai/selfcheck/fixtures`、无 `--baseline`），实测 **exit 1 / 92 处违规**，全部来自 `ai/selfcheck/fixtures/**` 的故意失败样本。同一份代码，仓库口径 0 违规、hook 口径 92 违规。B-10 需改写为「调用口径」问题。

## 6. 与指令 §2 事实基线的差异（需修正指令）

| 指令原文 | 实测 | 影响 |
|---|---|---|
| 「B-03 源层 display 越界 5 处…样张恰好绕开」 | 1 处活且仅状态隐藏（移动导航），4 处样张零命中 | B-03 从「可见缺陷」降级为「源层潜在 + 1 处状态盲区」 |
| 「B-04 PLP 主体品牌色可能超配额」 | 2 次，未超 | 风险关闭；真问题是计数口径含白色（B-15） |
| 「B-10 插件副本可能版本漂移」 | 38 个资产字节全同；规范副本 11/12（README 为插件专属） | 真问题是 hook 调用口径（92 假红） |
| `runtime.routes` 自述 | YAML 列 **102** 路由，执行器硬编码 **12** | B-01/B-08 的实际缺口比指令描述更大（90 路由静默缺失） |

## 7. 覆盖限制（明确写出，不当作已验证）

- 未测试 Safari / Firefox；未用 NVDA / VoiceOver 实测；只有 axe-core 4.14 自动检查。
- showcase 暗色主题**不存在**（`design.qa.yaml` themes 只有 light；runtime 同）。暗色只覆盖 `design-system.html`。
- linux 基线未签（`design.qa.yaml` `linux_note`），不得声称跨平台对齐。
- 交互态无门禁证据，仅本文件 §4.2 的一次性探针截图（**人工证据，非门禁**）。
- 性能只测 3 页；`ai/selfcheck/budgets.json` 的字节预算无执行器（`showcase-perf.mjs` 只判 LCP/CLS）。
