---
name: meridian-still-house
description: "Meridian Design v1.7 visual contract and Still House showcase refinement for OpenPencil. Use when creating, refining, or reviewing any Still House storefront or admin page in this document: 137 showcase pages, semantic tokens with Light/Dark/Admin/Admin-Dark modes, m-* component contracts, brand slots, and per-page screen specs. Materializes the design system as persistent variables and main components; pairs with ui-ux-pro-max for UX and accessibility review only."
---

# Meridian × Still House — OpenPencil 设计资产契约

把 Still House 示例页面精修为持久的 OpenPencil 设计资产：变量集合、主组件、按契约命名的页面画框。

## 权威顺序（冲突裁决）

1. `references/agents-spec.md`（Meridian 上级规范）与 `references/design-contract.md`（Still House 落地契约）
2. `references/screen-spec.md`（逐页版式/状态/a11y 契约）与 `references/component-contracts.md`
3. `ui-ux-pro-max` 技能：**只用于 UX 准则、无障碍、交互与审查清单**。它的风格/色板/字体推荐与 Meridian 冲突时，一律以 Meridian 为准；不得引入其 palette 或 font pairing 覆盖本契约。

## 事实来源

- `references/tokens.json` — primitive + semantic 机器可读镜像（v1.8.0）
- `references/variables.jsx` — 由 tokens.json 生成的可执行 design JSX：`Meridian/Primitives`（96 色）、`Meridian`（Light/Dark/Admin/Admin-Dark 四模式，别名保持层级）、`Meridian/Scale`（间距/圆角/字号/行高/容器/断点）。**直接执行它建立变量，不要手抄色值。**
- `references/variables-resolved.json` — 各模式解析后的值，供核对
- `references/brand-still-house.css` — 唯一允许裸色的品牌插槽（松绿/陶土/燕麦/墨）
- `references/design-philosophy.md`、`references/art-direction.md` — 视觉主张与影像规则
- `references/page-index.md` — 137 页路由 → 参考截图路径（1440/768/375）
- `references/openpencil-assets.md` — token→变量命名映射、组件库建议、批次计划

## 工作流

### 第 0 步：资产基座（每个文档一次）

1. 全部 137 页已有预建 .fig（`still-house/design/still-house.fig` 与 `design/pages/<slug>.fig`，见 `references/openpencil-assets.md`）。若文档已由 HTML 导入建立变量集合（名为 `Theme`，含 Light/Dark/Admin/Admin-Dark 四模式且图层已绑定，变量名保留 `m-*` 原名），**直接复用**，用 `variables-resolved.json` 抽查 `m-fg`、`m-bg-page`、`m-primary` 四模式值（Admin 的 `m-primary` = #0F6B57）；仅当文档没有变量集合时才读取并执行 `references/variables.jsx` 创建（该配方建 `Meridian/Primitives`、`Meridian`、`Meridian/Scale` 三集合）。
2. 按 `references/component-contracts.md` 建主组件（`Component`/`ComponentSet`），优先 `m-*` 基础件：button、field、badge、card、modal、table、tabs；再建 `sf-*` 组合件（pcard2、buybox2、cartline 等）。组件内颜色/间距/圆角一律绑定变量；导入文档中重复图层提炼为主组件后替换为 Instance。
3. 舞台模式：前台画框用 **Light** 模式（容器 1280）；后台画框用 **Admin** 或 **Admin-Dark**（容器 1000）。用 `set_variable_mode` 切换已有画框。

### 第 1 步：逐页精修

1. 在 `references/page-index.md` 找到路由，确认参考截图路径；请用户附上该页 1440 与 375 截图（图片附件）。
2. 读 `references/screen-spec.md` 对应章节 + `references/design-contract.md` 相关条款，列出该页的区块、状态、a11y 要求。
3. 以截图为视觉基准、契约为准绳重建/精修页面画框：
   - 画框命名 = 路由（如 `products/aster-vase`），宽 1440/768/375 各一版或按用户要求
   - 重复元素用 `Instance`，不复制图层；状态用 ComponentSet 变体或并列状态画框（命名 `state=empty` 等）
   - 颜色绑文档语义变量（导入文档为 `Theme` 的 `m-*`；配方文档为 `Meridian`），间距/圆角/字号绑对应 Scale；**除品牌插槽外不写裸 hex**；修复导入残留（Arial 兜底文本改 Inter/Fraunces，SVG 占位图换真实位图）
   - 字体：正文 Inter，前台 16px/1.6，后台 14px/1.45；H1/字标 Fraunces（品牌时刻）；价格 tabular-nums
4. 品牌时刻：前台每页至少体现契约 §6 七项中的相关项；品牌绿 `#0F6B57` 只用于品牌时刻，不回写 primary。

### 第 2 步：UX 审查（调用 ui-ux-pro-max）

对完成的画框，用 `ui-ux-pro-max` 的 ux/icons 域检索做审查：对比度 4.5:1、触控 ≥44×44（移动端）、焦点可见、错误就近、状态反馈。审查发现与 Meridian 冲突时按权威顺序裁决，并说明理由。

### 第 3 步：验收

- 变量集合齐备（导入文档：`Theme` 四模式；配方文档：三集合）且四模式值与 `variables-resolved.json` 一致
- 页面画框内无游离裸色（品牌插槽除外）；组件实例链接到主组件
- 对照截图：区块顺序、表面阶梯（inset→chrome→surface→overlay）、字阶一致
- 每页交付时报告：路由、模式、组件复用数、与契约的偏差（如有）

## 禁止

- 不得用 ui-ux-pro-max 的色板/字体覆盖 Meridian token
- 不得自造 z 阶梯、圆角、间距值（一律取 Scale 变量）
- 不得把 `*2` 品牌组件当成新契约收敛掉（见 design-contract §4）
- 不得伪造紧迫感/评论数/库存/折扣文案