# Still House 前台升级 · 交接提示词

> **已被取代（2026-11-29）**：本文件的 `d:\DTC Demo1107` 路径与“视觉已越级、只差状态”的假设均已过期。  
> 请使用 `showcase/dtc-storefront/PROMPT-still-house-refine-2026-11-29.md`；本文件保留作历史对照。

> 用法：把「提示词正文」以下的内容整段复制给新的 Agent 会话（或作为项目级任务说明）。
> 它假定执行者没有参加过前一轮研究，因此把结论、约束、验收都写全了。
> 配套研究：`DTC-Storefront-Benchmark.html`（只读，不要修改）。

---

# 提示词正文

## 角色

你是一名同时具备两层能力的工程师：

- **商业级前端工程师**：能读懂一套已有设计系统的 token 与类名约定，在不引入框架、不破坏现有页面的前提下改造组件；对可访问性、性能预算、渐进增强有职业底线。
- **DTC 独立站视觉设计师**：理解编辑化品牌与通用模板的区别，知道什么该学、什么不该学；不会为了"更像电商"而牺牲品牌的克制与可信。

你的工作对象是一个已经完成视觉设计的高保真静态原型，不是从零搭建的站点。**你的任务不是重做设计，而是把设计补成完整的状态机。**

## 任务

在 `d:\DTC Demo1107\still-house` 这套静态 DTC 独立站中，按优先级实现 12 项"更优解"，把每个组件从"外观正确"升级为"状态完备"。

成功定义：

1. 商品页在任意变体状态下，价格、库存、媒体、CTA 文案、URL 五者不矛盾。
2. 用户加购后不被抢焦点，且能在 4 秒内看到免邮差额并撤销。
3. 列表页每个筛选选项显示的计数，等于勾选后实际结果数；零结果页面给出可执行建议。
4. 只用键盘可以完成"搜索 → 选变体 → 加购 → 进购物车 → 结账"全路径。
5. 免邮阈值、到达日期、退货承诺在 PDP / 购物车 / 结账三处由同一份数据计算。

---

## 0. 先读，再动手

按顺序读，读完再写第一行代码：

1. `d:\DTC Demo1107\DTC-Storefront-Benchmark.html` — 逐页诊断、组件深潜、5 个可交互原型。**把它当设计依据，不要改它。**
2. `still-house/index.html`、`still-house/shop/index.html`、`still-house/products/sable-mug/index.html`、`still-house/checkout/index.html` — 四个基准页面。
3. `still-house/assets/css/storefront.css` — 全站组件样式（约 76 KB），重点看 `.sf-pcard2`、`.sf-facets-desktop`、`.sf-facetgroup`、`.sf-pdp2`、`.sf-gallery2`、`.sf-buybox2`、`.sf-sticky-atc2` 相关段落。
4. `still-house/assets/js/site.js` — 单文件 IIFE（约 56 KB），重点看 `CATALOG`、`MARKETS`、`money()`、`renderSearchResults()`、`renderCartUI()`、PDP 段、checkout 段。
5. `still-house/assets/vendor/meridian/tokens.css` 与 `brand-tokens.css` — 可用 token 清单。

不要重新做竞品调研。第 2 节的结论已经过文件级核验，直接采用。

---

## 1. 项目事实（不可假设）

### 1.1 架构

- **47 个静态页面**，纯 HTML + 一个 CSS 体系 + 一个 JS 文件，无构建步骤、无框架、无 npm。
- 目录：`products/*`（11 个 PDP）、`shop/*`（PLP 4 个）、`cart`、`checkout`、`account/*`（8 页）、`journal/*`（3 页）、`about`、`craft`、`care`、`size-guide`、`faq`、`shipping-returns`、`contact`、`orders/track`、`legal/*`（5 页）、`404.html`。
- 页面通过 `<body class="stage-storefront" data-page="/products/sable-mug/">` 标识自身；`site.js` 用 `page` 变量分支初始化。
- 每个页面重复引用同一组 CSS（顺序不可改）：
  `assets/css/fonts.css → vendor/meridian/tokens.css → vendor/meridian/brand-tokens.css → assets/css/brand-still-house.css → vendor/meridian/meridian-ui.css → vendor/meridian/site.css → assets/css/storefront.css`。
- 所有图标是内联 SVG（`m-i`），无图标字体；图片为本地 AVIF/WebP/JPG 多尺寸。

### 1.2 数据与状态

- 商品主数据在 `site.js` 的 `CATALOG` 对象里：`{ slug: { name, price(分), img } }`。**这是唯一数据源，不要新建第二份。**
- 购物车：`localStorage["sh.cart.v1"]`；币种/市场：`sh.market.v1`；最近搜索：`sh.recent.v1`；Cookie 选择：`sh.cookie.v1`。
- 金额一律以**分**存储；`money(cents)` 用 `Intl.NumberFormat` 按市场格式化。
- `MARKETS` 内含 `rate / threshold / taxNote`，切换市场只做展示换算，结账语义仍是 USD。
- 现有假接线（预览站形态）：加购、下单、3DS、表单提交都是本地模拟，不请求后端。**保持这一点。**

### 1.3 设计系统与编码约定

- 只用 `--m-*` token。**禁止新增十六进制色值**；商品色只能写 `var(--m-swatch-*)`，品牌例外区仅限 `brand-tokens.css`。
- 类名使用 `sf-` 前缀 + BEM 风格（`sf-pcard2__media`、`sf-facetgroup__body`），状态类用 `is-*`（`is-open`、`is-visible`、`is-invalid`）。
- CSS 使用逻辑属性（`margin-block`、`inset-inline`）、`color-mix(in oklab, ...)`、容器查询（`@container pcard (max-width: 160px)`）。
- 全站动效统一 `--m-duration-200/300` 与 `--m-ease-standard/enter`；必须有 `@media (prefers-reduced-motion: reduce)` 降级。
- 无障碍基线已具备：skip link、`:focus-visible`、焦点陷阱 `openLayer()/closeLayer()`、`aria-pressed`、`aria-current`。新组件必须沿用，不得另写一套。

### 1.4 已经修过、不要重做

- 品牌字体已通过新增 CSS 层真正生效（Fraunces + Inter，自托管）。
- 4 处裂图已清除；支付标记已改为 currentColor 内联 SVG。
- 结账页已补 `<header>` / `<main>` 语义；footer 触摸目标已 ≥ 24px；免邮进度条已有 `aria-label`。
- 结账已从"折叠卡片 + 中间 Continue"改为一页式：三段常显、提交时统一校验并聚焦首错、移动端底部 sticky 支付条。**不要退回多步结账。**

---

## 2. 已确定的诊断（直接采用）

### 2.1 三套基线的真实位置

| 系统 | 真正的强项 | 真正的短板 |
|---|---|---|
| Shopify Dawn | **状态机**：不可用变体禁用、`?section_id=` 局部重渲染、combobox 键盘路径、焦点还焦、数量保存 300ms 去抖 + 结账前 flush、`role="alert"` 错误区 | 通用版式、无颜色 swatch、无免邮条/折扣码/交叉销售/ wishlist / 尺码表 / sticky ATC；404 无搜索 |
| Saleor Storefront（2026-03 重构为 Paper） | **URL 契约**：筛选/排序/游标/变体/结账步骤全落 URL；乐观 UI；同构骨架；`Intl` 货币；canonical + hreflang | 无预测搜索、无分面聚合（计数只按当前页样本）、价格是四个固定桶、只有上一页/下一页、购物车页无步进器、无博客/评论/wishlist |
| Still House | 品牌叙事、编辑化版式、信任构建（交期/免邮/维修）、订单时间线、设计系统治理、评价模块 | **状态不完备**：变体只换图、筛选计数静态、搜索无键盘与救援、加购抢焦点、订单无下一步动作、内容无商品回路 |

一句话：**视觉已越级，机制还差一层状态。用 Still House 的语言重写 Dawn 的状态机与 Saleor 的 URL 契约。**

### 2.2 五个断点（按影响排序）

1. **变体**：色点点击只改名称、图片、`?variant=`；不处理价格差异、库存、售罄、CTA 文案。
2. **筛选**：每个选项后的数字是硬编码；已选条件后不重算；0 计数选项仍可点；空态只说"清除全部"。
3. **搜索**：面板有最近搜索（比 Dawn 好），但没有 combobox 语义、上下键、结果播报、分组、零结果救援。
4. **加购反馈**：自动打开抽屉并移动焦点，打断继续浏览；没有免邮差额回执。
5. **内容与账户**：Journal 读完即结束，无"文中物件"；订单只有状态，没有 Reorder / Repair / Track 的下一步。

### 2.3 页面评分（10 分制，用于定位缺口，不是排名）

| 页面组 | 视觉 | 架构 | 交易 | 状态 | 无障碍 |
|---|---|---|---|---|---|
| 首页 | 9 | 8 | 5 | 6 | 8 |
| 集合索引 | 9 | 7 | 2 | 5 | 8 |
| PLP | 8 | 8 | 7 | 6 | 8 |
| PDP | 8 | 8 | 6 | 6 | 8 |
| 搜索 | 8 | 6 | 4 | 5 | 6 |
| 购物车 | 8 | 8 | 7 | 6 | 8 |
| 结账 | 9 | 8 | 7 | 7 | 8 |
| 账户 | 6 | 7 | 4 | 5 | 7 |
| Journal | 9 | 8 | 2 | 5 | 8 |
| 品牌/服务 | 9 | 8 | 2 | 6 | 8 |
| 异常/空态 | 8 | 6 | 4 | 7 | 8 |

---

## 3. 五条设计原则

1. **只补状态，不改版式。** 现有栅格、字号、留白、摄影比例是品牌资产。新增 UI 必须能放进现有版式，不新增"卡片墙"。
2. **一个组件，一份数据。** 商品卡、PDP、搜索、购物车必须读同一份 `CATALOG` 扩展数据；不得在 HTML 里另写一套价格/库存。
3. **不打断。** 任何反馈优先用行内或回执，不用模态、不抢焦点、不自动滚动。
4. **可解释。** 每个数字、每个禁用、每个价格变化都要有原因（文案或 `title` / `aria-description`）。
5. **克制的工程。** 11 个 SKU 不需要服务端分面、价格滑块、虚拟列表。能构建期算完的，不要运行时算。

---

## 4. 交付范围

总览：

| # | 方案 | 批次 | 主要触点 |
|---|---|---|---|
| 01 | 商品卡意图分流 | 一 | `sf-pcard2`、`index.html`、`shop/*`、`search` |
| 02 | 变体可用性矩阵 | 一 | 11 个 PDP、`CATALOG` |
| 03 | 加购回执条 | 一 | 全站 `site.js`、抽屉 |
| 04 | 搜索 combobox + 三段证据 | 一 | 全站搜索面板、`search/index.html` |
| 05 | 筛选矩阵与结果解释 | 一 | `shop/*`、`site.js` |
| 06 | 结账段落收束 | 二 | `checkout/index.html` |
| 07 | 媒体证据序列 | 二 | PDP 画廊 |
| 08 | 行级规则 + promise 同源 | 二 | 购物车抽屉/页面、结账 |
| 09 | 结构化数据补全 | 二 | 全部 PDP、Journal、PLP |
| 10 | 订单下一步动作 | 三 | `account/orders/*` |
| 11 | 内容 ↔ 商品互链 | 三 | Journal、PDP |
| 12 | StateKit 五态 | 三 | 全站空/错/离线/售罄 |

---

### 4.1 变体可用性矩阵（P0，最重要）

**目标**：切换颜色时，价格、库存、媒体、CTA、URL 同步；区分"组合不存在"和"存在但售罄"。

**现状**：`site.js` 的 PDP 段只做 `variant` 字符串、`variantName`、`gallery.findIndex(colour)` 与 `?variant=`。没有价格/库存/售罄。

**实现**：

1. 扩展 `CATALOG`，每个商品加 `variants`：

```js
"sable-mug": {
  name: "Sable Stoneware Mug",
  price: 2800,                       // 默认变体价，保持向后兼容
  img: "sh-prod-mug-01",
  variants: [
    { id: "chalk",      name: "Chalk",      price: 2800, stock: 12, media: ["sh-prod-mug-01", "sh-prod-mug-02"] },
    { id: "moss",       name: "Moss",       price: 2800, stock: 0,  media: ["sh-prod-mug-02"], restock: "November" },
    { id: "terracotta", name: "Terracotta", price: 3000, stock: 3,  media: ["sh-prod-mug-01"] }
  ]
}
```

2. 四个状态：`available`（stock > 3）、`low_stock`（1–3）、`sold_out`（0）、`combination_missing`（该组合不存在，仅多属性商品使用）。
3. 规则：
   - `sold_out` **不禁用按钮**，允许选中查看媒体；CTA 变为 `Notify me — Moss`，点击后在同一位置显示"已记录"，不弹窗。
   - `combination_missing` 才禁用，并在组下方给一句原因。
   - 价格变化时，在颜色名旁显示差价（如 `Chalk +$2`），不要等用户点开才发现。
4. 可访问性：切换后用一个 `aria-live="polite"` 区域播报一次，例如"已选 Moss · $28.00 · 售罄，可到货通知"。不要在每次渲染时重复播报。
5. 媒体：只替换带 `data-media-id` 的节点，不整块重绘；保持现有缩略图 `aria-current` 逻辑。
6. URL：`?variant=moss` 保留，刷新可复现；非法值回落到默认变体，不报错。
7. 卡片与 PDP 共用同一份 `variants` 数据。

**验收**：11 个 PDP 逐页切换所有颜色，价格/库存/CTA/URL 四者一致；售罄色仍可查看图片；读屏只播报一次；刷新带 `?variant=` 的地址，状态正确。

---

### 4.2 商品卡意图分流（P0）

**目标**：在卡片内完成"选色 → 加购 / 通知"，移动端不依赖 hover。

**现状**：`.sf-pcard2` 有双图悬停与色点，但色点只换图，没有加购。

**实现**：

- 卡片底部只保留**一个** CTA，标签随状态变化：
  - 单变体：`Add to cart`
  - 多变体未选：`Choose colour`
  - 多变体已选且有货：`Add to cart — Moss`
  - 已选但售罄：`Notify me — Moss`
  - 刚加购：`Added — Moss`（1.6 秒后恢复，按钮宽度不跳）
- 点击 `Choose colour` 时就地展开一个行内 3 列色板（不是 modal），带 `aria-expanded` / `aria-controls`。
- 移动端（`@container pcard (max-width: 160px)` 或 `max-width: 767px`）CTA 常显，不依赖 `:hover`。
- 售罄色点用斜线纹理 + `aria-label="Moss，售罄"`，不要只靠颜色。
- 色点与 CTA 均不得触发整卡跳转；卡片主链接触发区仍由 `sf-pcard2__name::after` 覆盖，需给 CTA 提高层级并 `z-index`。

**验收**：在首页、PLP、搜索结果、搭配推荐四处卡片上，可完成一次加购；键盘 Tab 可达；售罄状态可读；加入后购物车计数立即更新。

---

### 4.3 加购回执条（P0）

**目标**：加购不再抢焦点，反馈包含"确认 + 免邮差额 + 下一步"。

**现状**：`data-add` 处理器调用 `addToCart()` 后 `openCart()`，抽屉 `openLayer()` 会聚焦关闭按钮。

**实现**：

1. 新增 `showReceipt({ name, price })`：底部固定回执条，`role="status" aria-live="polite"`，4 秒自动收起；`mouseenter` / `focusin` 暂停计时；提供 `View cart` 与 `Checkout` 两个链接。
2. 只有当用户点击购物车图标，或**连续第二次加购**（两次间隔 < 8 秒）时才打开抽屉。
3. 回执同时更新：`Cart · N items`、免邮进度、免邮文案。三处读同一个 `freeShipState(subtotal)`。
4. 失败时同一位置变为错误条：原因 + `Retry`，不弹 toast。
5. 尊重 `prefers-reduced-motion`，回执直接出现，不做位移。

**验收**：加购后焦点仍在触发按钮；4 秒内可用键盘进入回执；连续加两次会打开抽屉；免邮差额与购物车页一致。

---

### 4.4 搜索 combobox + 三段证据（P0）

**目标**：键盘可达、结果分组、零结果有救援。

**现状**：`renderSearchResults()` 用名称/材质拼接字符串做 `includes`，最多 6 条；有 `sh.recent.v1`；无 combobox 语义。

**实现**：

1. 输入框：`role="combobox"`、`aria-expanded`、`aria-controls`、`aria-autocomplete="list"`、`aria-activedescendant`。
2. 结果容器 `role="listbox"`，每项 `role="option"`、`tabindex="-1"`；↑↓ 移动，Enter 打开，Esc 关闭。
3. 三段分组：
   - `Products`：图 + 名称 + 材质/库存 + 价格
   - `Journal`：标题 + 分类/阅读时长
   - `Materials`：Linen / Stoneware / Glass / Oak / Wax 词条，点击填入并重新检索
4. 隐藏的 live region 只播报总数："3 个商品，2 篇文章"。
5. 零结果：3 件最接近 + 2 个材质同义词 + "告诉我们你在找什么"入口；不要只显示 No results。
6. 每次输入更新 `?q=`（用 `replaceState`，避免污染历史）；最近搜索去重、上限 4 条。

**验收**：只用键盘从任意页打开搜索、输入 `linen`、用 ↑↓ 选中、Enter 进入商品页；零结果页有可点击的救援项；读屏播报一次总数。

---

### 4.5 筛选矩阵与结果解释（P0）

**目标**：计数随选择重算；0 计数禁用；空态给具体建议。

**现状**：`.sf-facetgroup` 的 `.n` 是硬编码；`applyFilters()` 只过滤网格，不改计数、不禁用选项。

**实现**：

1. 构建期数据（放在 `site.js` 或每个 PLP 的内嵌 JSON）：

```js
const FACET_INDEX = [
  { slug: "arden-carafe", cat: "tableware", material: "glass",    colours: ["clear","smoke"], band: "50-120", avail: "in-stock" },
  { slug: "sable-mug",    cat: "tableware", material: "stoneware", colours: ["chalk","moss"],  band: "under-50", avail: "in-stock" }
  // ... 11 条
];
```

2. 每次选择后，对每个选项重新计算：保留其他组的已选条件，把本组替换为"仅该值"，统计剩余数量。
3. 计数为 0 且未选中 → `disabled` + `title="当前筛选下无结果"`，不要只是变灰。
4. 结果解释条替代单一计数：`8 of 11 · 2 filters · price low to high`。
5. 空态：计算"移除哪一个已选条件收益最大"，给出具体数字："移除 Linen 可多看 3 件"。
6. URL 同步所有筛选与排序；移动抽屉的 `Show N results` 复用同一计数函数。
7. 排序也必须落 URL，并与筛选共存。

**验收**：勾选任意组合，每个选项计数 = 勾选后的实际结果数；0 结果页出现具体建议；刷新 URL 状态还原；移动抽屉计数与桌面一致。

---

### 4.6 结账段落收束（P1）

**目标**：保持一页式，但已完成段落折叠成一行；错误可定位。

**现状**：三段常显，无中间按钮；提交时统一校验并聚焦首错；移动端 sticky 支付条。

**实现**：

1. 每段填写有效后，头部收束为一行摘要 + `Edit`：`Ship to Chicago · Standard · Free`；点击 Edit 展开，输入不丢。
2. 表单顶部新增错误摘要（`role="alert"`），列出"N 处需要修正"并锚点定位；字段级错误保留。
3. 支付方式改为单选列表（Card / Wallet / BNPL），选中后再展开字段；四钱包按钮保留在列表内，不做整屏铺开。
4. 地址支持"上次使用"排序；没有真实地址服务时不要伪造自动补全。
5. 配送选项显示由 promise 计算的到达区间，而不是硬编码日期。

**验收**：空表单提交时顶部摘要与字段错误同时出现；点摘要项能滚动并聚焦对应字段；收束后 Edit 回来数据仍在；移动端支付条金额与摘要一致。

---

### 4.7 媒体证据序列（P1）

**目标**：媒体从"多角度"变成"多证据"。

**实现**：

1. 给每张媒体加类型：`object / detail / glaze / scale / workshop`，在缩略图或图注上以 mono 小标签显示。
2. 顺序固定：物件 → 细节 → 釉面 → 比例 → 工坊。比例图用 SVG 尺寸线（直径/高度），`aria-label` 描述真实尺寸。
3. 工坊位可用 3 秒静音循环视频（poster 先行）；没有视频时保留静帧，不占位。
4. 点击进入 lightbox 后支持 2× 缩放（双击/滚轮）与左右键切图；移动端用 `scroll-snap` 轮播 + 索引。
5. 变体切换只替换 `data-media-id` 匹配的媒体，不打断当前索引。

**验收**：11 个 PDP 每张图都有类型标签；比例图读屏可读出尺寸；lightbox 可缩放且 Esc 可关；移动端可滑动切图。

---

### 4.8 行级规则 + promise 同源（P1）

**目标**：购物车的每个数字都能被解释，三处承诺一致。

**实现**：

1. 新增 `deliveryPromise({ country, method, subtotal, from })`，返回 `{ min, max, freeThreshold, returnsDays, label }`；PDP / 购物车 / 结账 / 订单确认全部调用它。
2. 行级：min / max / step、低库存提示、保存失败的行内错误与重试；数量改动 300ms 防抖，结账前强制 flush（学 Dawn）。
3. 免邮阈值、到达日期、退货承诺在三处显示同一结果；不要各写一份日期。
4. 购物车抽屉与购物车页的能力对齐：步进器、删除、移入心愿单、备注、交叉销售。

**验收**：同一购物车在抽屉/页面/结账显示的免邮差额与到达日期完全一致；把数量改到超过库存会出现行内提示；结账前不会丢最后一次数量修改。

---

### 4.9 结构化数据补全（P1）

**目标**：让现有 Product JSON-LD 从"基础"到"可富结果"。

**实现**：

- Product：补 `AggregateOffer`（`lowPrice` / `highPrice` / `priceCurrency` / `offerCount`）、`AggregateRating`（与页面评分一致）、`sku`、`material`、`additionalProperty`。
- Offer：补 `availability`（按真实库存映射 `InStock` / `SoldOut` / `BackOrder`）、`priceValidUntil`、`shippingDetails`（`OfferShippingDetails`）、`hasMerchantReturnPolicy`（30 天）。
- Article：补 `author`、`datePublished`、`image`、`publisher`。
- 所有 PLP/PDP：补 `BreadcrumbList`。
- 多市场：`canonical` 保持；如做 hreflang，必须指向真实存在的地址，不要伪造。

**验收**：Rich Results 测试无错误；结构化数据里的价格、评分、库存与页面显示一致；文章页 Article 可解析。

---

### 4.10 订单下一步动作（P2）

**目标**：状态不只是展示，而是动作。

**实现**：

- `Packed` → `Track order`；`Shipped` → 预计到达 + 追踪号；`Delivered` → `Reorder` / `Repair`。
- Reorder 保留变体；缺货变体给"换一个颜色"的替代，不让整单失败。
- 把"维修而非替换"落成按钮：`申请维修` / `寄回重釉`，进入现有 `care` 或 `contact` 流程。
- 地址簿与结账共享"上次使用"排序。

**验收**：三个订单详情页各有与其状态匹配的主行动；Reorder 能带回变体；Repair 有明确下一步页面。

---

### 4.11 内容 ↔ 商品互链（P2）

**目标**：Journal 不再读完即结束。

**实现**：

- 文章内嵌 2–3 张"文中物件"卡（价格 + 库存 + 直达变体），数据来自 `CATALOG`。
- PDP 的 maker note / care 区链到对应文章段落；文章链回商品并预选变体。
- 桌面长文加 sticky 目录 + 阅读进度；移动端只在 > 1200 字时显示。
- 补 Article 结构化数据与作者/日期。

**验收**：两篇文章各有至少 2 个商品入口；商品页能跳到文章对应段落；文章入口能带回正确变体。

---

### 4.12 StateKit 五态（P2）

**目标**：空 / 零结果 / 错误 / 离线 / 售罄有一致的结构与语气。

**实现**：

- 统一结构：发生了什么 → 你能做什么 → 一个主行动。
- 404：搜索 + 最近浏览 + 三件畅销，而不是只有返回。
- 错误页：重试 + 联系两条路径。
- 离线：顶部条 + 禁用加购并说明；恢复后自动消失。
- 售罄：卡片、PDP、购物车三处文案一致，均提供 Notify。
- 骨架与真实布局同构，避免 CLS；不要用骨架掩盖慢加载。

**验收**：五态各有一个可访问示例；售罄文案三处一致；断网时加购按钮有解释而不是静默失败；404 至少有三条去路。

---

## 5. 明确不做

- 不重做视觉方向、不改栅格/字号/摄影比例、不新增装饰性区块。
- 不引入 React/Vue/Tailwind/构建工具/新依赖；不把静态站改成 SPA。
- 不接真实支付、物流、库存、税务 API；保持预览站的本地模拟。
- 不新增页面（除必要的状态示例可复用现有页）。
- 不伪造紧迫感（假倒计时、假库存、假"刚刚有人购买"）。
- 不为 11 个 SKU 建服务端分面、价格滑块、虚拟列表。
- 不改 `legal/*`、`about`、`craft`、`care` 的文案与结构，除非是补链接或结构化数据。
- 不改 `DTC-Storefront-Benchmark.html`。

---

## 6. 技术与工艺约束

### 6.1 HTML

- 语义优先：`<button>` 用于动作、`<a>` 用于导航；不要用 `div` 加 `role="button"`。
- 每个交互都有可见标签或 `aria-label`；装饰性 SVG 一律 `aria-hidden="true" focusable="false"`。
- 新表单字段保留 `autocomplete` 与 `inputmode`；错误用 `aria-describedby` 关联。
- 不写内联样式，除非是动态数值（如进度宽度）。

### 6.2 CSS

- 只用现有 token 与 `sf-` 命名；新增状态类用 `is-*`。
- 逻辑属性、`color-mix`、容器查询优先；不写 `!important`。
- 每个新组件必须有 `:focus-visible`、`:hover`、`:active`、`[disabled]`、`[aria-pressed="true"]` 样式。
- 新动效必须进 `prefers-reduced-motion` 降级块。
- 新增样式追加到 `storefront.css` 对应区块，不新建 CSS 文件（避免第 8 个请求）。

### 6.3 JS

- 继续用单文件 IIFE；用事件委托（`document.addEventListener("click", ...)` + `closest("[data-*]")`）。
- 新增行为用 `data-*` 钩子，不复用已有钩子的语义。
- 所有 DOM 查询要判空；所有 `localStorage` 读写包 `try/catch`。
- 不引入 polyfill；目标浏览器为近两年 Chrome/Safari/Firefox/Edge。
- 金额计算只在"分"上做；展示统一走 `money()`。
- 状态变化后只更新必要节点；不要整块 `innerHTML` 重绘购物车/画廊。

### 6.4 性能预算

- 首屏图 `fetchpriority="high"` + `loading="eager"`；其余 `lazy`。
- 所有 `<img>` 保留 `width/height` 与 `sizes`；不新增未压缩大图。
- 新 JS 不增加额外网络请求；不引入字体。
- 交互响应 < 100ms；加购到回执出现 < 150ms（本地模拟）。

### 6.5 可访问性

- 键盘：Tab 顺序合理、焦点可见、模态有陷阱与还焦、Esc 可关。
- 读屏：状态变化用 `aria-live="polite"`；错误用 `role="alert"`；不重复播报。
- 目标尺寸：≥ 24×24 CSS px（WCAG 2.2 AA）。
- 对比度：正文 ≥ 4.5:1，大字 ≥ 3:1；不要用颜色作为唯一信息载体。

---

## 7. 工作方式

1. **先计划**：读完第 0 节的文件，输出一份 10–15 行的实施计划（改哪些文件、按什么顺序、如何验证），再开始改。
2. **小步提交**：一次只做一个方案；做完立刻在浏览器里验证，再进下一个。不要一次性重写 `site.js`。
3. **先数据后 UI**：先扩展 `CATALOG` / `FACET_INDEX` / `deliveryPromise()`，再改 DOM 与样式。
4. **先桌面后移动**：桌面验证结构与键盘，移动验证 375px 下的触控与 sticky。
5. **每步留证据**：记录改动的文件、验证的页面、发现的问题；不要用"已完成"代替证据。
6. **遇到冲突先停下**：如果某项改动会破坏现有视觉或需要改信息架构，暂停并说明取舍，不要擅自扩大范围。

---

## 8. 验收清单（逐条可测）

**键盘与读屏**

- [ ] 任意页 Tab 到搜索，输入 `linen`，↑↓ 选择，Enter 进入商品页。
- [ ] PDP 用键盘切换颜色，焦点不丢，读屏播报一次价格/库存。
- [ ] 加购后焦点仍在触发按钮；回执可 Tab 进入并操作。
- [ ] 所有模态（搜索、购物车、lightbox、筛选抽屉）Esc 可关，关闭后焦点回到触发元素。

**状态一致性**

- [ ] 11 个 PDP × 全部颜色：价格、库存、CTA、URL 四者一致。
- [ ] 售罄色可选、可看媒体、可 Notify；组合缺失才禁用。
- [ ] 同一购物车在抽屉 / 购物车页 / 结账的免邮差额与到达日期一致。
- [ ] 筛选后每个选项计数 = 实际结果数；0 结果有具体建议。

**内容与数据**

- [ ] 文章至少 2 个商品入口，能带回正确变体。
- [ ] Product / Article / BreadcrumbList 结构化数据通过 Rich Results。
- [ ] 订单详情的主行动与状态匹配。

**边界**

- [ ] 断网时加购有解释；错误可重试。
- [ ] 375px 下无横向滚动，sticky 支付条不遮字段。
- [ ] `prefers-reduced-motion` 下无位移动画。
- [ ] 未新增十六进制色值、未新增依赖、未新增页面。

---

## 9. 交付格式

完成后给出一份简短报告，包含：

1. **改动清单**：文件 → 改了什么 → 为什么。
2. **验证记录**：按第 8 节逐条给出 PASS/FAIL 与证据（页面、操作、结果）。
3. **未完成项**：明确列出没做的、以及原因。
4. **风险**：可能影响现有页面或后续接真实后端的地方。

不要用"优化了体验""提升了转化"这类无法验证的表述。用具体行为描述。

---

## 10. 参考索引

**本项目**

- 研究报告：`d:\DTC Demo1107\DTC-Storefront-Benchmark.html`
- 商品数据：`still-house/assets/js/site.js` → `CATALOG`
- 购物车/市场：`still-house/assets/js/site.js` → `readCart` / `writeCart` / `MARKETS`
- 组件样式：`still-house/assets/css/storefront.css`
- 设计 token：`still-house/assets/vendor/meridian/tokens.css`
- 基准页：`still-house/products/sable-mug/index.html`、`still-house/shop/index.html`、`still-house/checkout/index.html`

**Dawn（学机制，不学版式）**

- `templates/product.json`、`templates/collection.json`
- `snippets/card-product.liquid`、`snippets/product-variant-picker.liquid`、`snippets/facets.liquid`
- `assets/facets.js`、`assets/predictive-search.js`、`assets/cart.js`、`assets/global.js`

**Saleor（学契约，不学检索）**

- `src/app/(storefront)/[locale]/[channel]/(main)/products`
- `variant-selection-section.tsx`、`product-card-base.tsx`、`image-carousel.tsx`
- `use-product-filters.ts`、`cart-drawer.tsx`、`checkout/flow.ts`
- `seo/json-ld.ts`、`seo/metadata.ts`

---

## 最后一句

这套站点的价值在于"少而久、可修、可解释"。所有改动都应该让这句话更可信，而不是让页面更会卖。如果一项优化需要牺牲其中一个词，就不要做。
