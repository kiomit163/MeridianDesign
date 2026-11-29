# Still House × Meridian v1.7 · 精修执行契约（Agent Run Contract）

> **版本**：2026-11-29  
> **状态**：可执行契约；取代 `showcase/dtc-storefront/PROMPT-still-house-upgrade.md`（2026-11-07，路径 `d:\DTC Demo1107` 已失效）。旧文件保留作历史，不删除。  
> **仓库根**：`D:\AiCode\Meridian Design`  
> **工作对象**：`showcase/dtc-storefront/still-house/`（47 个静态页面，纯 HTML + CSS + 一个 JS 文件，无构建、无框架）  
> **只读参照**：`showcase/dtc-storefront/DTC-Storefront-Benchmark.html`（禁止修改）  
> **配套技能**：`design-review` 插件的 `design-qa` / `ui-alignment-review` / `visual-regression-review` / `accessibility-review` / `design-debt-review` / `component-library-alignment` / `responsive-design`；`ui-ux-pro-max` 只取其设计判断与检查清单，**不采用其 React/Vite/Tailwind 脚手架**。

---

## 0. 一页速读

这不是一次“重做页面”，而是三件事同时完成：

1. **把冻结的样张重新接回 Meridian 规范**：vendored 副本、组合层、token、组件契约、门禁。
2. **把“看起来对”补成“状态完备、数据同源、合规可测”**：变体、筛选、搜索、回执、承诺、结账、订单、空态。
3. **在不破坏品牌身份的前提下完成美术精修**：每页一个视觉主张、七个品牌时刻、影像序列、字体与节奏。

**执行顺序不可颠倒**：先接线（让质量可测）→ 再修 P0（安全/合规/数据）→ 再补状态机 → 再做美术精修 → 最后全量 QA。  
**成功的硬定义**：`npm run verify` 与 `npm run verify:showcase` 均以 0 退出；静态审计覆盖 47/47 页；运行时覆盖代表性 12 页；视觉基线覆盖 10 页 × 3 视口；P0/P1 清零或有明确 Defer；报告逐条给出证据。  
**默认自主级 L1**：本地读、改、测、截图、在专用分支本地提交；**不** push / deploy / tag / 删分支。外部阻塞不等于全局停工。

---

## 1. RUN ENVELOPE（必须回显后再开工）

```yaml
OBJECTIVE: >
  在 D:\AiCode\Meridian Design 仓库内，把 showcase/dtc-storefront/still-house
  从“冻结的视觉原型”精修为“符合 Meridian v1.7 规范、状态完备、可访问、合规、
  可测试、可接线、具备欧美 DTC 独立站水准”的样板站；并建立防止再次漂移的门禁。

SCOPE:
  IN:
    - showcase/dtc-storefront/still-house/**（47 页、assets/css、assets/js、assets/vendor）
    - showcase/dtc-storefront/PROMPT-still-house-refine-2026-11-29.md（本契约）
    - 为 showcase 新增/扩展的门禁、配置、报告、基线截图
    - .github/workflows/ci.yml 的 showcase job（仅本地修改；推送需授权）
  OUT:
    - showcase/dtc-storefront/DTC-Storefront-Benchmark.html（只读）
    - ai/tokens.css 的语义/视觉值（除非发现规范缺陷并单独提案）
    - 与本任务无关的 v1.7 工作树改动
    - 真实支付/物流/库存/税务 API
    - 新增框架、构建工具、运行时依赖

DONE-WHEN:
  - npm run verify 退出 0（现有五门 + 静态门不回归）
  - npm run verify:showcase 退出 0（静态 47/47 + 运行时 12 页 + 视觉 10 页 + 行为流程）
  - P0 清零；P1 清零或 Defer 有 owner/日期/理由
  - 报告含覆盖率、证据、未测项、回滚方案
  - 用户对美术方向与候选视觉基线签字（未签字前只能称 candidate）

AUTONOMY: L1
  # L0 只读 / L1 本地修改 / L2 可推送 / L3 可部署

AUTHORIZED:
  - read / edit / run tests / run local static server / capture screenshots
  - local_commit_on_branch（专用分支或 worktree）
  - create baseline artifacts and reports

NOT-AUTHORIZED:
  - push / force_push / deploy / tag / branch_delete
  - 修改真实支付、物流、库存、税务配置
  - 在对话中粘贴任何令牌、cookie、密钥
  - 回滚/覆盖用户未提交的工作树改动
  - 删除页面、删除旧提示词、删除 benchmark

STOP-ON:
  - HARD_STOP: 破坏性/不可逆动作；与用户未提交工作冲突；需要产品/法务决策的规范矛盾；
    连续 3 次同一阻塞失败；发现需要真实凭据才能继续。
  - SOFT_STOP: 只剩未授权外部动作（push/deploy/CI 触发）；本机无 Chrome 导致运行时门无法本地执行。
    此时完成其余所有工作，给出可复制的 CI/本地命令，再停。
  - NO_STOP: 读、审计、改代码、跑静态测试、截图、专用分支本地提交——禁止问“要不要继续”。

BACKLOG:
  - 本契约第 7 节 W0–W6；第 9 节验收矩阵；附录 F 缺陷登记。
  - 若外部阻塞，按 BACKLOG 继续其余项，不得全局停工。

SAFE-DEFAULTS:
  - 未给授权 → 只做本地可回滚项，不 push/deploy。
  - 未给视觉基线 → 先建立 candidate 基线，不声称“设计已批准”。
  - 未给 Chrome → 静态门本地跑，运行时门留 CI，明确报告未测。
```

**开工第一句话**：先回显上述信封（可精简为 6 行），再开始 W0。不要用“我先确认一下要不要继续”替代执行。

**授权覆盖**：如用户明确要求“直推主干”，把 `AUTONOMY` 改为 `L2`，并在 `AUTHORIZED` 加入 `push`；执行前再次回显。未经此覆盖，不得推送。

---

## 2. 任务定义

### 2.1 三层目标

| 层 | 目标 | 判定 |
|---|---|---|
| A · 规范一致性 | 页面成为 Meridian v1.7 的**真实消费者**，不是平行分叉 | token/组件/门禁全绿 |
| B · 商业状态机 | 从“视觉正确”升级为“任意状态不矛盾” | 变体 × 库存 × 价格 × CTA × URL 一致 |
| C · 美术指导 | 每页一个视觉主张，七个品牌时刻至少兑现三个 | docs/10 §7.2 三问 + 反模式清单 |

### 2.2 成功定义（可测）

1. 11 个 PDP 在任意变体下，**价格、库存、媒体、CTA 文案、URL** 五者不矛盾。
2. 加购后**不抢焦点**，4 秒内可看到免邮差额并可撤销/查看购物车；连续第二次加购才打开抽屉。
3. 每个筛选选项的计数等于“勾选后实际结果数”；0 计数禁用；零结果给出可执行建议。
4. 只用键盘可完成“搜索 → 选变体 → 加购 → 购物车 → 结账”全路径。
5. 免邮阈值、到达日期、退货承诺在 PDP / 购物车 / 结账 / 确认页由**同一份数据**计算。
6. 多市场切换后，**所有可见价格、阈值、税注**同步；不残留 `$`。
7. 页面无裸色、无失效 token、无重复 ID、无未定义/死类（或有登记基线）、无 XSS sink。
8. 视觉基线在 375/768/1440 三视口稳定；预期变更逐条记录，非预期回归为零。

### 2.3 非目标

- 不从零重做视觉方向；不把编辑化品牌改成通用模板。
- 不引入 React/Vue/Tailwind/构建工具/新依赖。
- 不接真实支付/物流/库存/税务；保持本地模拟，但必须**明确标注 demo**。
- 不新增页面（状态示例复用现有页）。
- 不伪造紧迫感、评论数、库存、折扣。
- 不改 `legal/*` 的实质法律文案，除非补链接/结构化数据/日期。

---

## 3. 事实基线（2026-11-29 实测；执行前必须复验）

> 本节是“上一个会话看到的现实”。事实会过期；开工前用附录 C 的命令复验。若与现状不符，以现状为准，并在报告中记录差异。

### 3.1 仓库与页面

- 47 个 HTML 页面：首页 1、PLP 4、PDP 11、购物车/结账/确认/404 各 1、账户 8、Journal 3、品牌/服务 6、法律 5、搜索/订单跟踪/尺码/集合等其余页面。
- 所有页面：`lang="en"`、有 viewport、有 skip link、恰好 1 个 `<h1>`、411 张 `<img>` 全部有 `alt` 与 `data-provenance="photograph"`。
- 字体：自托管 Inter + Fraunces；Fraunces 仅用于 H1 与字标。
- 样式加载顺序：`fonts.css → vendor/meridian/tokens.css → brand-tokens.css → brand-still-house.css → meridian-ui.css → site.css → storefront.css`。
- 无失效本地链接（0 broken local refs）。
- 本地 HTML 裸色 0；CSS 裸色 19 处，全部在 `assets/css/brand-still-house.css`（品牌插槽，合规）。
- 内联样式 471 处，全部是 CSS 自定义属性（`--sw` 232、`--w` 55、`--m-progress` 46），0 裸色；但仍需收敛为 `--sf-*` 局部变量并加门禁。

### 3.2 为什么页面“没有变过”——漂移机制

1. **vendored 副本未同步**：
   - `tokens.css`、`brand-tokens.css` 与 `ai/` 源逐字节一致；
   - `meridian-ui.css`：源 786 行，vendored 781 行；
   - `site.css`：源 695 行，vendored 682 行；
   - v1.7 的头部收缩、宣告条、购物车缩略图、安全区、z 阶梯等改动没有完整进入样张。
2. **平行组件分叉**：源组合层已有 `sf-pcard / sf-pdp / sf-buybox / sf-gallery / sf-sticky-atc / sf-reviews / sf-trustline`；样张另建了 `sf-pcard2 / sf-pdp2 / sf-buybox2 / sf-gallery2 / sf-sticky-atc2 / sf-reviews2 / sf-trustline2`。外观可以相似，但契约、状态、门禁是两套。
3. **本地覆盖遮蔽**：`storefront.css` 与 `ai/site.css` 有 15 个同名类（含 `.sf-header__inner`、`.sf-nav`、`.sf-container`、`.sf-footer__col`、`.sf-acc` 等），加载顺序在后，局部覆盖会遮蔽源层更新。
4. **门禁未接线**：`meridian.config.json` 直接 `ignore` 整个 `showcase/dtc-storefront`；运行时五门只扫 `design-system.html`；CI 只有一个 `verify`；没有 `assets_md5.txt`、没有视觉基线、没有 `DESIGN.md` / `design.qa.yaml`。
5. **旧提示词是过期快照**：仍指向 `d:\DTC Demo1107\still-house`，且假设“视觉已越级、只差状态”，与 v1.7 后的规范不符。

**结论**：页面不是“设计不好”，而是**下游产物腐化**。修页面之前，必须先修“为什么会腐化”。

### 3.3 已发现的 P0 / P1（登记，不靠记忆）

| 级别 | 问题 | 证据 | 影响 |
|---|---|---|---|
| P0 | 搜索零结果把查询词直接拼进 `innerHTML` | `assets/js/site.js:361` | 反射型 XSS |
| P0 | 筛选 chips 把 URL 参数值拼进 `innerHTML` | `assets/js/site.js:818` | 反射型 XSS（`?color=` / `?q=`） |
| P0 | 最近搜索把 localStorage 内容拼进 `innerHTML` | `assets/js/site.js:346` | 存储型 XSS（同源） |
| P0 | PDP 交期硬编码 “Arrives Sep 17–19” | `products/arden-carafe/index.html:202`；`cart/index.html:134`；确认页 `Sep 19–21`；订单页 `Sep 19–21` | 过期承诺 + 三处不一致 |
| P0 | 价格双源：HTML 硬编码 `$xx.00` 约 425 处，只有 33 个 `data-usd` 钩子 | `grep` 实测 | 多市场切换后大量价格不更新 |
| P0 | “Free shipping over $120” 在所有页硬编码；MARKETS 阈值 UK/EU 为 15200 | 47 页宣告条 + `site.js:18` | 市场语义错误 |
| P0 | Cookie 同意按钮权重不等：Reject all 为 secondary，Accept all 为 primary | `index.html:493-495` | GDPR 对等拒绝不合规 |
| P1 | 6 个页面重复 ID `emptyart-t`（每页 2 个） | `shop/index.html:484,667` 等 | 可访问性/解析错误 |
| P1 | 5 个未定义 token 引用：`--m-btn-spin`、`--m-card-divider`、`--m-card-grid-cols`、`--m-progress`、`--m-swatch-color` | 静态审计 | 静默失效/局部变量误用 |
| P1 | 3 个使用但未定义的 `sf-` 类：`sf-coform`、`sf-mb-5`、`sf-star--12`（需用解析器复核） | 静态审计 | 样式静默缺失 |
| P1 | 115 个定义但未使用的 `sf-` 类（静态审计口径，需接线门复核） | 静态审计 | 死类/接线债 |
| P1 | 可见评分 “4.7 · 128 reviews” 与 JSON-LD 不一致：无 `AggregateRating` | PDP + JSON-LD | 富结果缺失/信任风险 |
| P1 | Article JSON-LD 仅 1 个，Journal 有 2 篇文章；BreadcrumbList 仅 4 个，PLP/PDP 共 15 页 | 静态审计 | 结构化数据不完整 |
| P1 | 12 项状态能力（含子项）缺失：变体矩阵、筛选计数、加购回执、combobox、承诺同源、订单下一步、内容互链、StateKit 五态 | `site.js` 探测 0 命中 | 视觉原型≠商业状态机 |

### 3.4 已有能力（不要重做）

- 单页式结账：三段常显、统一校验、聚焦首错、3DS 模态、移动端 sticky 支付条。
- 购物车抽屉/页面、数量步进、移入心愿单、toast。
- PLP 筛选与排序、URL 同步、筛选抽屉、chips、加载更多。
- 搜索面板 + 最近搜索 + 搜索页；无 combobox 语义。
- 市场切换（US/UK/EU/CA/AU）与 `Intl` 货币格式化；但覆盖不完整。
- PDP 画廊、缩略图、lightbox、左右键、sticky ATC、评论筛选。
- Cookie 横幅、EU/UK 撤回按钮、影像 provenance、安全区、`--m-z-sticky-cta`。
- 结构性数据：Product/Offer 11、FAQPage 1、Article 1、BreadcrumbList 4。

### 3.5 现有门禁（必须扩展，不是重写）

- `npm run lint`：`validate.mjs` + 单测；`meridian.config.json` 目前忽略 showcase。
- `npm run a11y` / `behavior` / `ax` / `i18n` / `l10n`：只覆盖 `design-system.html`，页面清单硬编码。
- `npm run verify`：以上串联；CI 单 job 执行。
- 无 `assets_md5.txt`、无 showcase 专用静态门、无视觉基线、无 `design.qa.yaml`。
- 本机 PATH 无 Chrome；CI 使用 `browser-actions/setup-chrome`。本地运行时门不可用时，**不得声称通过**。

---

## 4. 事实来源与冲突裁决

按优先级从高到低：

1. `ai/tokens.css`（运行时唯一事实来源）与 `ai/tokens.json`（DTCG 镜像）。
2. `ai/AGENTS.md`（机器可查硬规则）。
3. `docs/01–08、10`（设计哲学、色彩、字体、间距、动效、可访问性/合规、本地化、文案、美术指导）。
4. `components/18-component-contracts.md`（组件契约与状态契约）。
5. 本契约与即将新增的 `showcase/dtc-storefront/still-house/DESIGN.md`（样张本地契约）。
6. 现有页面、`brand-still-house.css`、摄影素材。
7. `DTC-Storefront-Benchmark.html` 与旧提示词（历史参考，不作为规范）。

**冲突裁决**：

- 规范与品牌身份冲突：`--m-primary` 前台保持**近黑墨色**；松绿 `#0F6B57` 只允许出现在 docs/10 §六的七个品牌时刻。不得把 primary 改回品牌绿。
- 规范与现有版式冲突：先判断是“品牌资产”还是“规范偏差”。品牌资产（Fraunces H1、编辑化栅格、摄影比例、留白）保留；规范偏差（裸值、失效 token、错误组件、状态缺失）修正。每次取舍写入报告。
- 本地覆盖与源层冲突：优先把通用差异**上游**到 `ai/site.css`；产品特有差异保留在 `storefront.css` 并用 `sf-` 作用域 + 注释说明；**禁止**同一类两份同值副本。
- 事实与记忆冲突：以当前文件/命令输出为准；旧提示词中的路径、评分、结论一律视为过期。

---

## 5. 不可违反的约束

1. **零新依赖**：不引入框架、构建、CSS 预处理器、图标字体、运行时库。Node 仅用于门禁/脚本。
2. **只用 token**：功能代码不得出现 `#hex / rgb() / hsl() / oklch()`；品牌插槽仅 `brand-still-house.css`。禁止 primitive token（`--m-brand-9` 等）进入业务代码。
3. **禁止自造数值**：z-index 只用 `--m-z-*`；时长/缓动只用 `--m-duration-*` / `--m-ease-*`；圆角只用 `--m-radius-*`；间距走 4px 网格；行高只用 token。
4. **禁止 `!important`**（tokens.css 的 reduced-motion 块除外）；禁止 `outline:none` 无替代。
5. **组件契约优先**：优先消费 `sf-pcard / sf-pdp / sf-buybox / sf-gallery / sf-sticky-atc / sf-cartline` 等源层组件；`*2` 分叉必须给出映射/上游/保留理由。
6. **单一数据源**：商品、变体、库存、价格、评论、承诺、筛选索引只允许一份事实；HTML 里的静态回退必须由同一数据生成或被测试锁定。
7. **不抢焦点**：加购反馈用行内/回执；抽屉只在用户点击购物车或连续第二次加购时打开；关闭后焦点归还触发元素。
8. **不伪造**：库存/紧迫感/评论数/折扣必须绑定 fixture 或明确标注 demo；禁止假倒计时、假“刚刚购买”。
9. **同意对等**：Reject all 与 Accept all 同等权重；无预勾选；同意前不加载跟踪。
10. **可访问性**：WCAG 2.2 AA；键盘全路径；焦点可见；触达 ≥24px（主 CTA ≥44px）；错误说明“怎么改”；状态用 `aria-live`/`role="alert"` 且不重复播报。
11. **安全**：任何不可信输入（URL、localStorage、表单）不得进入 `innerHTML`；用 `textContent`/`createElement` 或显式转义；所有 `localStorage` 读写包 `try/catch`。
12. **性能**：首屏图 `fetchpriority="high"` + eager；其余 lazy；保留 `width/height/sizes`；不新增网络请求/字体；交互 <100ms；加购回执 <150ms。
13. **静态优先**：不把站点改成 SPA；不新增构建步骤；如引入 Node 校验脚本，只做 `--check`/一次性 codemod，不作为运行时依赖。
14. **只读区**：`DTC-Storefront-Benchmark.html`、`ai/tokens.css` 的视觉值、无关工作树改动不得触碰。
15. **证据诚实**：跑过门禁 ≠ 通过；实现完成 ≠ 验收关闭；能部署 ≠ 可发布；未测项必须列明。

---

## 6. 目标架构

```
数据层（唯一事实）
  catalog / variants / stock / reviews / markets / deliveryPromise
        │
组件层（契约）
  ai/site.css 的 sf-* 组件  ←  组件映射表（*2 → 源组件或声明为品牌变体）
        │
页面层（组合）
  still-house HTML + storefront.css（只做页面组合与产品特有差异）
        │
门禁层（防漂移）
  静态审计 → 运行时 a11y/behavior/ax → 视觉回归 → 数据一致性 → CI
```

**关键原则**：修系统，不修 47 份副本。47 页共享 1 套 CSS + 1 个 JS + 1 份数据；80% 的问题应在层/数据/组件上一次性解决，再用门禁锁定。

### 6.1 组件映射（W1 必须产出）

| 样张现用 | 源层契约 | 处理 |
|---|---|---|
| `sf-pcard2` | `sf-pcard` | 对比差异；通用改进上游，产品特有保留并声明 |
| `sf-pdp2` / `sf-gallery2` / `sf-buybox2` | `sf-pdp` / `sf-gallery` / `sf-buybox` | 同上 |
| `sf-sticky-atc2` | `sf-sticky-atc` | 同上；确认 `--m-z-sticky-cta` 与安全区 |
| `sf-reviews2` / `sf-trustline2` | `sf-reviews` / `sf-trustline` | 同上 |
| `sf-cartline`（源层有，样张未用） | `sf-cartline` | 购物车行项改挂源层组件 |
| `sf-announce / sf-header / sf-nav / sf-mobilenav` | 源层同名 | 保留产品布局差异，删除重复同值定义 |

**判定**：若 `*2` 只是“同一组件的另一种长相”，必须收敛；若确为品牌特有的第二形态，必须在 `DESIGN.md` 登记“为什么需要第二形态”，并有独立状态/测试。

### 6.2 数据模型（建议，最终以实现为准）

```js
// 单位：分；价格/库存/媒体/评论/承诺同源
CATALOG[slug] = {
  name, category, material, price, compareAt, compareAtVerified,
  variants: [{ id, name, price, stock, media: [mediaId], restock }],
  dimensions, care, maker, provenance,
  reviews: { rating, count, items: [...] }
};

deliveryPromise({ market, method, subtotal, from }) -> {
  min, max, freeThreshold, returnsDays, label
}
```

- `FACET_INDEX` 从 `CATALOG` 派生，不另建第二份。
- 金额只在“分”上计算；展示统一 `money(cents)`。
- 市场切换只做展示换算；结账语义仍以 USD fixture 为基准，但必须在 UI 明示 demo。
- 静态 HTML 回退：允许由 Node codemod 生成，或用测试锁定“HTML 文本 == CATALOG”；二者选一，不得双源。

---

## 7. 工作流（W0–W6）

### W0 · 预检与基线（只读，不改代码）

**目标**：在动手前建立“可比较的现在”。

步骤：

1. `git status --porcelain`、`git log -5`；确认工作树有无关改动。
2. 若工作树脏：创建专用 worktree/分支，不 stash、不 reset、不覆盖用户改动。
   - 建议：`git worktree add .worktrees/still-house-refine -b feat/still-house-refine-2026-11-29`
3. 按顺序读：`ai/AGENTS.md`、`docs/01/02/03/04/05/06/07/08/10`、`components/18`、`ai/tokens.css`、本契约。
4. 跑基线命令（只读）：
   - `npm test`
   - `npm run lint`
   - `npm run a11y` / `behavior` / `ax` / `i18n` / `l10n`（Chrome 可用时）
   - 记录每条命令的**退出码**与摘要。
5. 跑静态审计（见附录 C 的临时命令或新脚本）：
   - 页面数、图片数/alt/provenance、失效链接、重复 ID、裸色、内联样式、未定义 token、未定义/死类、硬编码价格/日期、JSON-LD 类型。
6. 建立视觉基线（candidate）：
   - 10 个代表页 × 375/768/1440（必要时加 320/1024/1440）。
   - 截图存 `.design-qa/expected/`；动态日期/价格区域加 mask；记录视口、主题、字体加载完成。
7. 输出 `reports/refine-2026-11-29/00-baseline.md`：
   - 上述数字、命令退出码、已知 P0/P1、覆盖率、Chrome 可用性、风险。

**验收**：基线报告完成；任何“现状”断言都有命令/文件行号；未改任何站点文件。

---

### W1 · 接线与漂移归零（先让质量可测）

**目标**：让“规范变了→页面必须跟着变”成为机器事实。

1. **vendored 同步**
   - 逐字节同步 `ai/tokens.css`、`ai/brand-tokens.css`、`ai/meridian-ui.css`、`ai/site.css` 到 `assets/vendor/meridian/`。
   - 先 `diff` 审阅 v1.7 差异；同步后跑视觉基线 diff，确认变化是预期的。
   - 新增 `assets/vendor/meridian/assets_md5.txt`（闭合四件 + 记录规则）。
   - 新增 `showcase-vendor-sync.test.mjs`：四件 MD5 必须等于源；盘上有而记录无 / 记录有而盘上无 = 红。
2. **组合层归零**
   - 对 15 个同名类逐一 diff：通用差异上游到 `ai/site.css`；产品差异留在 `storefront.css` 并注释。
   - 删除同值重复定义；禁止“源层一份、局部一份”。
   - 产出组件映射表（第 6.1 节）。
3. **本地变量纪律**
   - 5 个未定义 `--m-*` 引用逐个定性：全局 token 缺失 → 提案；局部变量 → 改名 `--sf-*` 并在使用点定义；死引用 → 删除。
   - 内联样式只允许 CSS 自定义属性；新增静态门禁。
4. **校验器接入**
   - 首选：给 `validate.mjs` 增加 `--config <file>`（带测试），新建 `meridian.showcase.json`，把 showcase 纳入扫描，同时显式忽略 `DTC-Storefront-Benchmark.html`。
   - 次选：修改全局 `meridian.config.json`，移除 `showcase/dtc-storefront` 忽略，新增 benchmark 文件忽略；必须证明主仓 `npm run lint` 不回归。
   - `brand-still-house.css` 作为品牌插槽：优先在分类器中显式登记（带测试），不要用文件级白名单；如只能行级 `meridian-allow`，必须写理由且不得 stale。
5. **运行时门禁 profile**
   - 给 `runtime-a11y/behavior/ax/l10n` 增加 `--profile showcase` 或 `--pages`；默认行为不变。
   - 代表性 12 页：首页、PLP 索引、PLP 分类、PDP（单色）、PDP（多色）、搜索、购物车、结账、确认、订单详情、Journal 文章、404。
   - 视口：320/375/768/1024/1440；主题：默认 light；若声明支持 dark 才加 dark。
   - 新增 `npm run verify:showcase`（静态 + 运行时 + 视觉 + 数据一致性）。
6. **视觉回归与 Design QA 契约**
   - 新建 `showcase/dtc-storefront/still-house/DESIGN.md`：token 映射、品牌插槽、页面原型、组件映射、状态矩阵、影像规则、文案语气、验收阈值。
   - 新建 `SCREEN_SPEC.md`：按页面组写版式、区块、状态、数据、响应式、a11y。
   - 新建 `design.qa.yaml`：routes、viewports、expected/actual/diff、masks、thresholds、code include/exclude。
   - 用 `design-review:design-qa` 建立 candidate 基线；未获用户签字前，结论只能是 candidate。
7. **CI**
   - 新增 showcase job（或 `verify:showcase` 串入现有 job）；Chrome setup；上传 `.design-qa` 与报告为 artifact；失败隔离。
   - 本地无 Chrome 时：静态门必须本地跑；运行时门留 CI；报告明确“未本地执行”。

**验收**：四件 MD5 绿；showcase 静态门 0 P0；运行时 12 页跑通；视觉基线生成；CI 配置本地可用；`npm run lint` 不回归。

---

### W2 · P0 正确性 / 安全 / 合规

**目标**：先止血，再谈美。

1. **XSS 清零**
   - 修复 `site.js:361`、`:818`、`:346`，并审计所有 `innerHTML` 拼接。
   - 规则：不可信输入（URL、localStorage、表单）→ `textContent`/`createElement`/显式转义。
   - 加运行时探针：`?q=<img src=x onerror=...>`、`?color=<img ...>`、最近搜索注入；断言无脚本执行、无 DOM 注入。
2. **日期与承诺同源**
   - 删除所有硬编码 `Sep 16–19 / Sep 17–19 / Sep 19–21`；统一 `deliveryPromise()`。
   - PDP / 购物车 / 结账 / 确认 / 订单详情显示同一计算结果；测试用固定“今天”断言。
   - 页面可见日期不得早于今天；历史订单日期保持历史语义，不得伪装成当前交期。
3. **价格与市场同源**
   - 建立 catalog 单一源；所有可见价格走 `money()`；`data-usd` 或等价钩子覆盖 PLP/PDP/购物车/结账/订单/评论/Journal 商品卡。
   - 市场切换测试：US→UK/EU 后，页面不残留 `$`；阈值、税注、BNPL 金额同步。
   - 宣告条 “Free shipping over …” 由市场阈值生成，不硬编码。
4. **同意合规**
   - Reject all 与 Accept all 同权重（同 variant/size/位置显著度）；Manage 可保留。
   - 无预勾选；同意前不加载跟踪；文案说明“拒绝后仍可使用”。
5. **HTML/ARIA 卫生**
   - 修复 6 页重复 `emptyart-t`（每实例唯一 ID，或改用 `aria-label`）。
   - 所有 icon-only 控件有 `aria-label`；装饰 SVG `aria-hidden`；错误用 `aria-describedby` + `role="alert"`。
6. **数据与结构化数据**
   - 可见评分/评论数 == fixture == JSON-LD；补 `AggregateRating`。
   - 11 个 PDP 补 `AggregateOffer`（low/high/offerCount/priceCurrency）、`availability`、`priceValidUntil`、`shippingDetails`、`hasMerchantReturnPolicy`。
   - 2 篇 Journal 补 `Article`；PLP/PDP 补 `BreadcrumbList`；多市场 `canonical` 保持，不伪造 hreflang。
7. **性能与 LCP**
   - 首屏图 eager/high；其余 lazy；保留尺寸；检查 CLS；不新增请求。
   - 用 CDP `PerformanceObserver` 记录 LCP/CLS；设预算并写入报告。

**验收**：XSS 探针 0 执行；日期/价格/承诺全站一致；市场切换无残留；同意对等；重复 ID 0；结构化数据与页面一致；LCP/CLS 达标。

---

### W3 · 状态机与商业闭环

> 与旧提示词相同的 12 项，但改为“先数据后 UI、先 P0 后 P2”，并绑定验收。已在 W2 完成的（价格/日期/承诺）不重复。

#### P0（必须先做）

**3.1 变体可用性矩阵**
- `CATALOG` 扩展 `variants`；四态：`available`（>3）、`low_stock`（1–3）、`sold_out`（0）、`combination_missing`（组合不存在）。
- `sold_out` 不禁用按钮，允许查看媒体；CTA 变 `Notify me — {Colour}`；就地确认，不弹窗。
- `combination_missing` 才禁用，并在组下给原因。
- 价格差在颜色名旁显示；切换后 `aria-live="polite"` 只播报一次；URL `?variant=` 可复现；非法值回落默认。
- 卡片与 PDP 共用同一份 variants。

**3.2 商品卡意图分流**
- 单 CTA，标签随状态：`Add to cart` / `Choose colour` / `Add to cart — {Colour}` / `Notify me — {Colour}` / `Added — {Colour}`（1.6s 恢复，宽度不跳）。
- `Choose colour` 就地展开行内色板（非 modal），`aria-expanded`/`aria-controls`。
- 移动端 CTA 常显；售罄色点斜线 + `aria-label`；色点/CTA 不触发整卡跳转。

**3.3 加购回执**
- `showReceipt({ name, price })`：底部固定回执，`role="status" aria-live="polite"`，4s 收起；hover/focus 暂停；含 `View cart` / `Checkout`。
- 只有点击购物车图标或 8s 内连续第二次加购才打开抽屉。
- 回执同时更新计数、免邮进度、免邮文案；三处同源。
- 失败在同一位置显示原因 + Retry；尊重 reduced-motion。

**3.4 搜索 combobox**
- 输入框 `role="combobox"`、`aria-expanded`、`aria-controls`、`aria-autocomplete="list"`、`aria-activedescendant`。
- 结果 `role="listbox"` / `option`；↑↓/Enter/Esc；分组 Products / Journal / Materials；live region 只播报总数。
- 零结果：3 件最接近 + 2 个材质同义词 + 联系入口；`?q=` 用 `replaceState`；最近搜索去重、上限 4。
- 搜索页与面板共用同一搜索函数/数据。

**3.5 筛选矩阵与结果解释**
- 从 `CATALOG` 派生 `FACET_INDEX`；每次选择后重算每个选项计数（保留其他组条件）。
- 0 计数且未选中 → `disabled` + `title`；结果解释条 `8 of 11 · 2 filters · price low to high`。
- 空态计算“移除哪个条件收益最大”；URL 同步筛选/排序；移动抽屉计数与桌面一致。

#### P1

**3.6 结账段落收束**
- 保持一页式；有效段落收束为一行摘要 + Edit；错误摘要 `role="alert"` + 锚点；字段级错误保留。
- 支付方式单选（Card/Wallet/BNPL），选中后展开；四钱包保留在列表内。
- 配送选项的到达区间由 `deliveryPromise()` 计算；地址“上次使用”排序；不伪造自动补全。

**3.7 媒体证据序列**
- 媒体类型：`object / detail / glaze / scale / workshop`；顺序固定；比例图用 SVG 尺寸线 + `aria-label`。
- 工坊位可用 3s 静音循环视频（poster 先行）；无视频保留静帧。
- Lightbox 2× 缩放、左右键、Esc；移动端 scroll-snap；变体切换只替换匹配媒体，不打断索引。

**3.8 行级规则 + promise 同源**
- `deliveryPromise()` 统一 PDP/购物车/结账/确认/订单；行级 min/max/step、低库存提示、保存失败重试。
- 数量改动 300ms 防抖，结账前 flush；抽屉与页面能力对齐（步进器/删除/移心愿单/备注/交叉销售）。

**3.9 结构化数据补全**（与 W2.6 合并验收）
- Product/Offer/Article/BreadcrumbList 完整；价格/评分/库存与页面一致；Rich Results 无错误。

#### P2

**3.10 订单下一步动作**
- `Packed → Track order`；`Shipped → 预计到达 + 追踪号`；`Delivered → Reorder / Repair`。
- Reorder 保留变体；缺货变体给替代色；维修入口落到 `care`/`contact`。

**3.11 内容 ↔ 商品互链**
- 每篇 Journal 至少 2 个“文中物件”卡（价格/库存/直达变体）；PDP maker note 链到文章段落；文章链回商品并预选变体。
- 桌面长文 sticky 目录 + 阅读进度；移动端 >1200 字才显示。

**3.12 StateKit 五态**
- 空/零结果/错误/离线/售罄统一结构：发生了什么 → 你能做什么 → 一个主行动。
- 404：搜索 + 最近浏览 + 三件畅销；离线：顶部条 + 禁用加购并说明；售罄三处文案一致；骨架与真实布局同构。

**验收**：第 9 节状态矩阵逐行通过；`site.js` 不整体重写；所有新行为有 `data-*` 钩子与浏览器验证。

---

### W4 · 美术指导与逐页精修

> 目标不是“更花”，而是“更有主张”。依据 `docs/10-art-direction.md`。每页先回答：**这一页希望被记住的一件事是什么？**

#### 4.1 七个品牌时刻（前台页至少 3 个）

1. 字标：Fraunces + 品牌色（不得纯文本顶替）。
2. 宣告条：品牌底 + 反白字（不得中性底）。
3. 首屏：一个与商品无关但表达立场的句子。
4. 营销区块：品牌色块或品牌影像，二者其一。
5. 强调徽章：促销/新品，`accent` 实底。
6. 空态插画：240×160，1.5px 线，单一强调色，表达“下一步”。
7. 页脚：品牌语 + 注册信息。

#### 4.2 页面原型与“一个主张”

| 页面组 | 唯一视觉主张 | 必须兑现 | 反模式（出现即打回） |
|---|---|---|---|
| 首页 | 安静的恒久：物件凭使用赢得位置 | 字标、宣告、首屏立场、工坊带、页脚承诺 | hero + 渐变卡 + 徽章墙 |
| Collections | 被策展的章节，不是商品墙 | 章节开篇、材质微距、编辑化留白 | 8 张等宽等高卡 |
| PLP | 少而好：让物件呼吸 | 一个大主张、每卡一个徽章、克制的筛选 | 筛选 chrome 比商品更响 |
| PDP | 制作的证据 | 全貌→微距→使用→细节→工坊、maker note、维修承诺 | 首屏塞规格表 |
| Journal | 工坊报道 | 68ch、引用块、出血图、文中物件 | 博客卡片网格 |
| Cart/Checkout | 没有意外 | 承诺行、平静摘要、清晰错误 | 紧迫感横幅、drip pricing |
| Account | 保管，不是仪表盘 | 订单时间线、Reorder/Repair | 后台式数据密度 |
| 空/错/404 | 仍有下一步 | 空态插画、一个主行动 | 死胡同 |

#### 4.3 字体与排版

- H1/字标 Fraunces；正文 Inter；display 不得用于卡片标题/按钮/表头。
- 字重只用 400/500/600/700；禁止 450/550/650。
- 行高只用 `--m-leading-*` / `--m-body-leading`；12px 字号地板；价格 `tabular-nums`。
- 拉丁标题可 `-0.02em`；字标 `0.14em` 仅拉丁全大写；句子式大小写；CTA 动词+名词；无感叹号。

#### 4.4 影像

- 主体 55–75%；背景单色且与 `--m-bg-inset` 明度差 ≤8 L*；主辅光比 ≤1:3；一条硬阴影。
- 序列：全貌 → 材质微距 → 使用 → 细节；视频首帧与图 1 同构图。
- 禁止抠图白底+投影贴纸、同页混用两种背景、用 opacity 表达非缺货状态。
- 所有商品图保留 `data-provenance="photograph"`；如新增 AI 图，按 docs/10 §2.4 登记 + 可见披露；PDP 至少 1 张真实摄影。

#### 4.5 色彩、间距、动效

- 语义 token；表面 rank（inset → chrome → surface → overlay）；不双填充；sticky 区背景等于所在表面。
- 4px 网格；section 用 `--m-space-section`；容器 `--m-container-storefront`；不写任意 px。
- 前台表达性入场 450–600ms；交互 100–300ms；`prefers-reduced-motion` 降级；不得只做 hover 动效。
- 焦点环全站统一；不覆盖为 `outline:none`。

#### 4.6 逐页执行方式

- 每页先写 3 行“视觉主张 / 保留什么 / 改什么”，再动手。
- 先改共享层/组件，再改页面；同一问题出现 3 次 → 抽组件/规则，不复制。
- 每页完成后截 375/768/1440 三张图，与基线对比；预期变更写入报告。
- 美术结论只能是 candidate，等待用户签字；不得自称“极高审美已达成”。

**验收**：每页一个主张；品牌时刻 ≥3；反模式 0；三视口无溢出；字体/影像/间距符合 docs/10；用户签字。

---

### W5 · 测试与门禁

**测试阶梯**：

| 层 | 范围 | 命令（接线后） | 通过标准 |
|---|---|---|---|
| 静态 | 47/47 页 + CSS + JS | `node ai/selfcheck/showcase-static.mjs --root showcase/dtc-storefront/still-house` | 0 P0；0 裸色；0 未定义 token；0 重复 ID；0 失效链接；0 不可信 innerHTML |
| 数据 | catalog/variants/reviews/promise | `node --test ai/selfcheck/showcase-data.test.mjs` | HTML 回退 == 数据源；市场切换全覆盖 |
| 运行时 a11y | 12 页 × 320/375/768/1024/1440 | `npm run verify:showcase -- --only=a11y` | axe 0 serious/critical；无横向滚动 |
| 行为 | 8 条关键流程 | `npm run verify:showcase -- --only=behavior` | 键盘/焦点/ARIA 全通过 |
| AX 树 | 关键状态 | `npm run verify:showcase -- --only=ax` | role/name/state/live 基线一致 |
| 视觉 | 10 页 × 3 视口 + 关键状态 | `node ai/selfcheck/showcase-visual.mjs --check` | 非预期 diff = 0；预期 diff 有记录 |
| 性能 | 首页/PDP/PLP | CDP PerformanceObserver | LCP ≤2.5s；CLS ≤0.1；无新增请求 |
| 本地化 | DE/UK/EU 文案膨胀 | `npm run l10n -- --profile showcase` | 320px 无溢出；地址矩阵正确 |
| 合规 | consent/reviews/prices | 静态 + 运行时探针 | 对等拒绝；评论/价格同源；无假紧迫 |

**关键流程（behavior）**：

1. 搜索：打开 → 输入 `linen` → ↑↓ → Enter → 商品页；Esc 关闭还焦。
2. PDP：键盘切色 → 价格/库存/CTA/URL 同步 → 售罄可看媒体 → Notify。
3. 加购：焦点留在触发按钮 → 回执可 Tab → 4s 收起 → 第二次加购开抽屉。
4. 筛选：勾选组合 → 计数重算 → 0 计数禁用 → 空态建议 → URL 还原。
5. 购物车：数量/删除/移心愿单 → 免邮差额与结账一致。
6. 结账：空提交 → 摘要 + 字段错误 → 聚焦首错 → 3DS → 确认页。
7. Lightbox：Esc/左右键/缩放 → 关闭还焦。
8. 移动导航/筛选抽屉：焦点陷阱、Esc、关闭还焦。

**CI**：

```yaml
showcase:
  runs-on: ubuntu-latest
  steps:
    - uses: actions/checkout@v4
    - uses: actions/setup-node@v4
      with: { node-version: 24 }
    - run: npm ci
    - uses: browser-actions/setup-chrome@v1
      id: chrome
    - run: npm run verify:showcase
      env:
        CHROME_PATH: ${{ steps.chrome.outputs.chrome-path }}
    - uses: actions/upload-artifact@v4
      if: always()
      with:
        name: still-house-qa
        path: showcase/dtc-storefront/still-house/.design-qa
```

**本地无 Chrome**：只跑静态/数据/构建门；运行时门写“未本地执行，CI 待跑”；不得用“应该没问题”代替。

---

### W6 · 证据与交付

**必须产出**：

1. `reports/refine-2026-11-29/REPORT.md`（日期命名；旧报告不覆盖，新增附录）。
2. `reports/refine-2026-11-29/00-baseline.md`（W0）。
3. `.design-qa/expected|actual|diff/` 截图；`reports/*.json`。
4. `DESIGN.md`、`SCREEN_SPEC.md`、`design.qa.yaml`。
5. 组件映射表、数据模型说明、门禁说明、CI diff。
6. 变更清单：`file → 改了什么 → 为什么 → 规范条款`。
7. 覆盖率：静态 47/47；运行时 12/47；视觉 10/47；手工美术审查按页面组；未覆盖项列明。
8. 未完成项：原因、阻塞类型（外部/授权/规范待决）、下一步命令。
9. 风险与回滚：分支名、commit 列表、`git revert` 方案；不写“应该没事”。

**报告口吻**：

- 用行为描述，不用“优化了体验”“提升了转化”。
- 每条 PASS 附命令/截图/行号；FAIL 附复现步骤。
- 明确区分：ran ≠ passed；implemented ≠ accepted；deployable ≠ release-ready。
- 视觉结论写 `candidate`，等待用户签字。

---

## 8. 批次与检查点

| 批次 | 内容 | 退出条件 | 允许提交 |
|---|---|---|---|
| B0 | W0 基线 | 报告 + 截图 + 命令退出码 | 是（专用分支） |
| B1 | W1 接线 | MD5 绿 + 静态门 + 运行时 profile + 视觉基线 | 是 |
| B2 | W2 P0 | XSS/日期/价格/同意/ID/结构化数据 0 P0 | 是 |
| B3 | W3 P0 状态 | 变体/卡片/回执/搜索/筛选通过 | 是 |
| B4 | W3 P1/P2 | 结账/媒体/承诺/订单/内容/StateKit | 是 |
| B5 | W4 美术 | 每页主张 + 品牌时刻 + 三视口截图 | 是 |
| B6 | W5/W6 QA | `verify` + `verify:showcase` 全绿 + 报告 | 是 |

每批结束必须：跑对应门禁 → 截图 → 更新报告 → 本地提交（专用分支）→ 再进下一批。  
**禁止**跨批混合大规模重写；一次只动一个方案；`site.js` 不做整文件重写。

---

## 9. 验收矩阵（逐行可测）

| # | 区域 | 检查 | 方法 | 阈值 | 证据 |
|---|---|---|---|---|---|
| A1 | 漂移 | 四件 vendored MD5 == 源 | `showcase-vendor-sync.test.mjs` | 4/4 | 测试输出 |
| A2 | 组件 | `*2` 映射表完成；无同值双份 | 静态审计 + 人工 diff | 0 未登记分叉 | 映射表 |
| A3 | token | 0 裸色（品牌插槽除外）；0 未定义 `--m-*`；0 primitive | `validate` + 静态门 | 0 | 报告 |
| A4 | 类 | 0 未定义 `sf-`；死类 ≤ 基线且只降不升 | 接线门 | 0 / 基线 | JSON |
| H1 | HTML | 0 重复 ID；0 失效链接；0 缺 alt/尺寸/provenance | 静态门 | 0 | JSON |
| H2 | 内联 | 仅 CSS 自定义属性；无布局/色值内联 | 静态门 | 0 违规 | JSON |
| S1 | 安全 | 不可信输入不进 `innerHTML`；XSS 探针不执行 | 静态 + 运行时 | 0 | 探针输出 |
| D1 | 日期 | 无过期硬编码交期；五处同源 | 数据测试 + 页面 | 0 过期 | 测试 |
| D2 | 价格 | 市场切换后 0 残留 `$`；阈值/税注同步 | 运行时遍历市场 | 0 残留 | 截图/断言 |
| D3 | 评论 | 可见 == JSON-LD == fixture；无假数 | 数据测试 | 全等 | JSON |
| C1 | 同意 | Reject/Accept 同权重；无预勾选；同意前无跟踪 | 运行时 + 人工 | 通过 | 截图 |
| V1 | 变体 | 11 PDP × 全变体：价格/库存/媒体/CTA/URL 一致 | 运行时矩阵 | 100% | 报告 |
| V2 | 售罄 | 售罄可选/看媒体/Notify；组合缺失才禁用 | 运行时 | 通过 | 截图 |
| V3 | 卡片 | 单 CTA 状态机；键盘可达；移动常显 | 运行时 | 通过 | 截图 |
| V4 | 回执 | 不抢焦点；4s；免邮差额；二次加购开抽屉 | 运行时 | 通过 | 截图 |
| V5 | 搜索 | combobox 键盘；分组；零结果救援；播报一次 | 运行时 | 通过 | AX/报告 |
| V6 | 筛选 | 计数重算；0 禁用；空态建议；URL 还原 | 运行时 | 通过 | 报告 |
| V7 | 结账 | 摘要 + 首错 + 收束 + 3DS + 移动 sticky | 运行时 | 通过 | 截图 |
| V8 | 承诺 | PDP/购物车/结账/确认/订单同源 | 数据测试 | 全等 | 测试 |
| V9 | 订单 | 状态对应主行动；Reorder 带变体 | 运行时 | 通过 | 截图 |
| V10 | 内容 | 每篇 Journal ≥2 商品入口；Article/Breadcrumb | 静态 + 运行时 | 通过 | JSON |
| V11 | 五态 | 空/零/错/离线/售罄一致 | 运行时 | 通过 | 截图 |
| Q1 | a11y | axe 0 serious/critical；320px 无横向滚动 | `verify:showcase` | 0 | 输出 |
| Q2 | 键盘 | 8 条流程全键盘完成；焦点归还 | behavior | 8/8 | 输出 |
| Q3 | 视觉 | 非预期 diff 0；预期变更记录 | visual | 0 | diff |
| Q4 | 性能 | LCP ≤2.5s；CLS ≤0.1；无新请求 | CDP | 达标 | 指标 |
| Q5 | 本地化 | DE 膨胀不溢出；地址矩阵正确 | l10n | 通过 | 截图 |
| Q6 | 美术 | 每页 1 主张；品牌时刻 ≥3；反模式 0 | Design QA + 人工 | 通过 | 报告 |
| G1 | 门禁 | `npm run verify` / `verify:showcase` 退出 0 | CI/本地 | 0 | 日志 |
| G2 | 回归 | 主仓五门不回归；无关文件未改 | `git diff --stat` | 通过 | diff |

---

## 10. 停止规则

- **NO_STOP**：读、审计、改代码、跑静态测试、截图、专用分支本地提交。不要问“要不要继续”。
- **SOFT_STOP**：只剩未授权外部动作（push/deploy/CI 触发），或本机无 Chrome 且运行时门只能在 CI 跑。完成其余所有项，给出可复制命令与预期结果，再停。
- **HARD_STOP**：破坏性/不可逆动作；与用户未提交工作冲突；需要产品/法务决策的规范矛盾；发现需要真实凭据；同一阻塞连续 3 次失败。停下时给“经典问题/高效解法”两选项 + 推荐，而不是空问。
- **外部阻塞 ≠ 停工**：CI 账号、Chrome、staging 缺失只跳过依赖项，继续 BACKLOG 其余项。

---

## 11. 交付物与报告格式

```
showcase/dtc-storefront/
├── PROMPT-still-house-refine-2026-11-29.md   ← 本契约
├── still-house/
│   ├── DESIGN.md
│   ├── SCREEN_SPEC.md
│   ├── design.qa.yaml
│   ├── .design-qa/{expected,actual,diff,reports}/
│   ├── assets/vendor/meridian/assets_md5.txt
│   └── reports/refine-2026-11-29/
│       ├── 00-baseline.md
│       ├── REPORT.md
│       └── screenshots/
└── DTC-Storefront-Benchmark.html              ← 只读
```

`REPORT.md` 必备章节：

1. 信封回显与授权范围。
2. 基线指标（before）与命令退出码。
3. 变更清单（file → why → 规范条款）。
4. 门禁结果（逐条命令 + PASS/FAIL + 计数）。
5. 覆盖率（静态/运行时/视觉/手工；未测项）。
6. Before/After 截图索引。
7. P0/P1/P2 状态（closed/deferred/blocked）。
8. 风险、回滚、下一步。
9. 诚实声明：哪些没测、哪些只是 candidate。

---

## 12. 反模式（出现即打回）

**实现反模式**

- 从零重写 `site.js` / `storefront.css`；引入框架/构建/依赖。
- 用 `!important`、裸色、primitive token、任意 z/时长/圆角/px 掩盖问题。
- 把 `*2` 分叉继续复制到第三套；同值类两份。
- 用 `innerHTML` 拼接 URL/localStorage/表单。
- 硬编码日期/价格/评论/库存；用假紧迫感。
- 加购自动开抽屉并抢焦点；错误只弹 toast 不定位字段。
- 只改桌面；375/320 溢出；只做 hover 态。
- 删除页面/内容来“通过”审计；改 benchmark；动无关工作树。
- 只跑门禁不截图就宣布视觉完成；只写“已优化”不写证据。

**提示词反模式**

- 用失效绝对路径；假设仓库状态不变。
- 目标/范围/授权/停止条件缺失；代理合规地停下来问“做什么”。
- 把“规范”“品牌”“旧样张”混成一个事实源。
- 一次给 12 项 + 美术 + 测试，没有批次与检查点。
- 用“状态完备”“极高审美”这类不可测词作为验收。
- 不要求视觉基线，却要求“精修”。
- 不要求接线，却要求“以后不再漂移”。

---

## 13. 提示词工程说明（为什么这样写）

### 13.1 这属于什么经典问题

**主问题：规范—产物漂移（spec–artifact drift）/ 设计系统下游腐化。**  
本仓库的具体变体：

1. **Vendored fork drift**：设计系统以字节副本进入样张，但没有 lockfile/同步门。
2. **Frozen golden sample**：样张被当成“参考产物”排除出门禁，冻结在旧版本。
3. **Stale handoff prompt**：交接提示词是某一时刻的快照，路径与假设都过期。
4. **Visual prototype ≠ transactional state machine**：外观完整，状态缺失。
5. **Local override shadowing**：本地组合层覆盖核心类，源层更新被遮蔽。
6. **Uncanny compliance**：肉眼看“很高级”，机器看裸色/死类/重复 ID/XSS/假数据。

### 13.2 高效解法

**把样张当产品，不当截图。** 五步闭环：

1. **Baseline**：先拍“现在”，否则无法证明“变好”。
2. **Rebase**：vendored 层逐字节回到源；本地覆盖归零/登记。
3. **Contract**：`DESIGN.md` + `SCREEN_SPEC.md` + 组件映射 + 数据模型 + 状态矩阵。
4. **Gate**：静态/数据/运行时/视觉/CI 五层门，漂移即红。
5. **Ratchet**：死类/违规基线只降不升；每次改动都有 before/after。

**为什么高效**：47 页共享 1 套 CSS + 1 个 JS + 1 份数据。把问题修在层/数据/组件上，再用门禁锁住，比逐页修 47 次快一个数量级；视觉回归保证重构不毁美术。

### 13.3 旧提示词的 8 个失效点 → 本契约的修法

| 旧提示词 | 问题 | 本契约 |
|---|---|---|
| `d:\DTC Demo1107\still-house` | 路径失效，代理无法开工 | 仓库相对路径 + W0 存在性检查 |
| 无运行信封 | 代理合规停机/审批泛化 | 第 1 节 OBJECTIVE/SCOPE/AUTONOMY/STOP/BACKLOG |
| “视觉已越级，只差状态” | 与 v1.7 后的规范不符 | 第 3 节实测事实 + 复验要求 |
| “不改版式” vs “按规范精修” | 冲突无裁决 | 第 4 节品牌资产 vs 规范偏差 |
| 12 项一次做完 | 大爆炸，难回滚 | B0–B6 批次 + 每批门禁 |
| “状态完备”作验收 | 不可测 | 第 9 节矩阵 + 命令/阈值 |
| 无安全/合规 | XSS/同意/假数据 | W2 P0 + 探针 |
| 无接线/无基线 | 修完还会漂移 | W1 MD5/静态/运行时/视觉/CI |

### 13.4 使用建议

- 把本文件整段作为项目级任务说明；或把第 1 节信封 + 第 7 节 W0 先发给代理，跑完基线再发后续。
- 若只想先看诊断，不让改代码：把 `AUTONOMY` 设为 `L0`，只执行 W0。
- 若要直推主干：把 `AUTONOMY` 设为 `L2` 并显式加入 `push`；执行前回显。
- 任何“极高审美/已批准”的结论都必须有用户签字；代理只能给 candidate。

---

## 附录 A · 页面清单与优先级

**P0 商业主路径（必须先过）**

- `index.html`
- `shop/index.html`、`shop/tableware/index.html`、`shop/textiles/index.html`、`shop/lighting/index.html`
- `collections/index.html`
- `products/arden-carafe/`、`products/sable-mug/`（多色）、其余 9 个 PDP
- `search/index.html`
- `cart/index.html`
- `checkout/index.html`、`checkout/confirmation/index.html`
- `404.html`

**P1 账户/内容/服务**

- `account/index.html`、`login/`、`register/`、`addresses/`、`wishlist/`、`orders/`、`orders/sh-0951|sh-0987|sh-1042/`
- `journal/index.html`、`journal/imperfect-glaze/`、`journal/copenhagen-kitchen/`
- `about/`、`craft/`、`care/`、`size-guide/`、`faq/`、`shipping-returns/`、`contact/`、`orders/track/`

**P2 法律/合规**

- `legal/accessibility/`、`legal/cookies/`、`legal/impressum/`、`legal/privacy/`、`legal/terms/`

---

## 附录 B · 文件地图

| 文件 | 作用 | 纪律 |
|---|---|---|
| `ai/tokens.css` | 运行时唯一 token 源 | 只读；变更走 SemVer |
| `ai/brand-tokens.css` | Meridian 品牌插槽 | 只读；样张品牌另置 |
| `ai/meridian-ui.css` | `m-*` 组件 | 同步到 vendor，不改 vendor |
| `ai/site.css` | `sf-*` 店面组合层 | 通用改进上游到这里 |
| `ai/admin.css` | `ad-*` 后台组合层 | 本任务不涉及 |
| `still-house/assets/css/brand-still-house.css` | 样张品牌插槽 | 唯一允许裸色 |
| `still-house/assets/css/storefront.css` | 样张页面组合层 | 只做产品特有差异 |
| `still-house/assets/js/site.js` | 单文件 IIFE | 增量改，不整文件重写 |
| `still-house/assets/vendor/meridian/*` | 字节副本 | 与源逐字节一致 |
| `still-house/DESIGN.md` | 样张本地契约 | 新增 |
| `still-house/design.qa.yaml` | Design QA 协议 | 新增 |
| `components/18-component-contracts.md` | 组件/状态契约 | 只读；按契约实现 |

---

## 附录 C · 命令速查

```bash
# 0) 工作树
git status --porcelain
git worktree add .worktrees/still-house-refine -b feat/still-house-refine-2026-11-29

# 1) 现有门禁
npm test
npm run lint
npm run a11y
npm run behavior
npm run ax
npm run i18n
npm run l10n
npm run verify

# 2) 静态/数据（W1 接线后）
node ai/selfcheck/showcase-static.mjs --root showcase/dtc-storefront/still-house --json
node --test ai/selfcheck/showcase-data.test.mjs
node --test ai/selfcheck/showcase-vendor-sync.test.mjs

# 3) 运行时（接线后）
npm run verify:showcase -- --only=a11y
npm run verify:showcase -- --only=behavior
npm run verify:showcase -- --only=ax
npm run verify:showcase -- --only=visual

# 4) 本地静态服务器（可选；CDP 也可 file://）
python -m http.server 4173 --directory showcase/dtc-storefront/still-house

# 5) 视觉基线
node ai/selfcheck/showcase-visual.mjs --update   # 生成 candidate
node ai/selfcheck/showcase-visual.mjs --check    # 回归

# 6) 证据
git diff --stat
git diff -- showcase/dtc-storefront/still-house
```

**注意**：管道/包装脚本后的 `$?` 不可信；看脚本自身 summary 或 `PIPESTATUS`。

---

## 附录 D · 页面 × 状态矩阵

| 页面 | 默认 | 加载 | 空 | 错 | 离线 | 变体 | 售罄 | 低库存 | 筛选 | 零结果 | 键盘 | 备注 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Home | ✓ | — | — | — | ✓ | — | — | — | — | — | ✓ | 品牌时刻 |
| PLP | ✓ | ✓ | ✓ | ✓ | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 计数/URL |
| PDP | ✓ | ✓ | — | ✓ | ✓ | ✓ | ✓ | ✓ | — | — | ✓ | 五者一致 |
| Search | ✓ | ✓ | ✓ | ✓ | — | — | — | — | — | ✓ | ✓ | combobox |
| Cart | ✓ | ✓ | ✓ | ✓ | ✓ | — | — | ✓ | — | — | ✓ | 承诺 |
| Checkout | ✓ | ✓ | — | ✓ | ✓ | — | — | ✓ | — | — | ✓ | 摘要/3DS |
| Confirmation | ✓ | — | — | — | — | — | — | — | — | — | — | 同源 |
| Account | ✓ | — | ✓ | ✓ | — | — | — | — | — | — | ✓ | 下一步 |
| Journal | ✓ | — | — | — | — | — | — | — | — | — | ✓ | 文中物件 |
| 404 | ✓ | — | — | — | — | — | — | — | — | — | ✓ | 三条去路 |

---

## 附录 E · 设计快查（来自 Meridian v1.7）

- **Stage**：`:root` 即前台；`.stage-storefront` 可选；后台才必须 `.stage-admin`。
- **Primary**：前台近黑墨色；品牌绿只用于七个品牌时刻。
- **Type**：正文 16px；12px 地板；H1/字标 Fraunces；字重 400/500/600/700；行高 token。
- **Radius**：控件 8 / 后台卡 12 / 店面卡与媒体 16 / pill。
- **Targets**：≥24px；主 CTA ≥44px；相邻 ≥8px。
- **Motion**：前台 450–600 入场；交互 100–300；reduced-motion 降级；状态优先级 disabled → loading → active → focus-visible → hover → default。
- **Focus**：单一焦点环；不得 `outline:none` 无替代。
- **Surface**：inset → chrome → surface → overlay；不双填充；sticky 背景等于所在表面。
- **Commerce**：价格 `tabular-nums` + 市场货币；EU/UK/AU 含 VAT/GST；US/CA 税前；比较价必须有 30 天最低价依据；无假紧迫。
- **Consent**：无预勾选；Reject = Accept；同意前不加载跟踪。
- **Images**：`width/height/sizes`；首屏 eager/high；其余 lazy；provenance；AI 披露。
- **A11y**：WCAG 2.2 AA；键盘全路径；错误说明怎么改；live region 不重复。

---

## 附录 F · 缺陷登记（初始）

| ID | 级别 | 状态 | 描述 | 证据 | 关闭条件 |
|---|---|---|---|---|---|
| SH-P0-01 | P0 | open | 搜索零结果 XSS | site.js:361 | 探针不执行 + 静态门 |
| SH-P0-02 | P0 | open | 筛选 chips XSS | site.js:818 | 同上 |
| SH-P0-03 | P0 | open | 最近搜索 XSS | site.js:346 | 同上 |
| SH-P0-04 | P0 | open | 过期/不一致交期 | PDP/cart/confirm/orders | 同源 + 无过期 |
| SH-P0-05 | P0 | open | 价格/市场双源 | 约 425 处硬编码 | 市场切换 0 残留 |
| SH-P0-06 | P0 | open | 免邮阈值硬编码 | 47 页宣告条 | 由市场阈值生成 |
| SH-P0-07 | P0 | open | 同意按钮不对等 | index.html:493-495 | 同权重 + 截图 |
| SH-P1-01 | P1 | open | 重复 ID | 6 页 emptyart-t | 0 重复 |
| SH-P1-02 | P1 | open | 未定义 token | 5 个 | 0 未定义 |
| SH-P1-03 | P1 | open | 未定义/死类 | 3 / 115 | 0 未定义；死类只降 |
| SH-P1-04 | P1 | open | 评论/JSON-LD 不一致 | 无 AggregateRating | 全等 |
| SH-P1-05 | P1 | open | 结构化数据不全 | Article 1/2；Breadcrumb 4 | 覆盖矩阵 |
| SH-P1-06 | P1 | open | 状态机缺失 | 12 项探测 0 命中 | W3 验收 |

---

## 最后一句

这套站点的价值是“少而久、可修、可解释”。所有改动都应让这句话更可信，而不是让页面更会卖。  
**如果一项“美化”需要牺牲可解释性、可访问性或数据一致性，就不要做。**
