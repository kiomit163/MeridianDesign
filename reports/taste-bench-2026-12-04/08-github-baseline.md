# GitHub 电商前端基线对比 v2（2026-12-04）

> 决策背景：按你的决定，放弃真人评委与大模型评委，改为 GitHub 代码基线比对。
> 这能回答“Meridian 的令牌架构是否与主流一致”，**不能**回答“是否更符合 2026 审美”——后者需要判别证据，本文不给。

## 样本（6 个官方项目，HEAD 2026-12-04）

| 仓库 | 角色 | 证据文件 | 抽到的值 |
|---|---|---|---|
| `Shopify/dawn` | 官方主题 | `assets/base.css` | 圆角/页宽由主题设置驱动；无固定令牌菜单 |
| `medusajs/nextjs-starter-medusa` | 官方 starter | `tailwind.config.js` | 灰阶 11 档 `#FFFFFF→#111827`；圆角 `0/2/4/8/16/9999`；容器 1600px；断点 320–1920；Inter；字阶来自 `@medusajs/ui-preset` + `3xl=2rem` 扩展，未展开 |
| `saleor/storefront` | 官方 storefront | `tailwind.config.cjs` + `brand.css` | OKLCH 语义令牌；背景 L=0.99、前景/主色 L=0.12；单旋钮 `0.5rem`，button −2、card +4 |
| `Sylius/Sylius` | 官方电商框架 | `ShopBundle/.../styles/_base.scss`、`_fonts.scss`、`package.json` | SCSS 变量（Bootstrap 命名习惯；package.json 未列 bootstrap 依赖）；自托管 Inter Variable；`font-feature-settings: cv03/cv04/cv11`；无 CSS 令牌层 |
| `bigcommerce/cornerstone` | 官方主题 | `assets/scss/**` | SCSS + Citadel 组件结构；**未取令牌值** |
| `Shopify/polaris` | 设计系统 | `polaris-tokens/` | 仅定位结构；**未取数值** |

## 同口径矩阵

| 维度 | Dawn | Medusa | Saleor | Sylius | Cornerstone | Polaris | Meridian |
|---|---|---|---|---|---|---|---|
| 令牌分层 | 设置驱动 | 扁平 config | **原始值 + 语义** | SCSS 变量 | SCSS 变量 | 原始值 + 语义 | **原始值 + 语义 + 组件** |
| 间距基数 | 未取 | 未取（preset 未展开） | 未取 | SCSS 变量（未取） | 未取 | 未取 | **4px** |
| 圆角 | 设置驱动 | 小菜单 | **单旋钮派生** | SCSS 变量（未取） | 未取 | 未取 | **单旋钮派生** |
| 中性色 | 未取 | 灰阶 11 档 | **OKLCH 语义** | 未取 | 未取 | 未取 | **ink 12 阶 + 语义** |
| 容器 | 未取 | 1600px | 令牌存在，数值未取 | SCSS 变量（未取） | 未取 | 未取 | **1280px** |
| 字族 | 未取 | Inter | 未取 | **Inter Variable（自托管）** | 未取 | 未取 | **Inter + display 栈** |
| 暗色 | 未取 | class | 未取 | 未取 | 未取 | 未取 | **令牌 + 双向翻转** |

> “未取”不代表“没有”；不凭记忆补。**只有圆角一行在 Dawn/Medusa/Saleor 三家都有实测**；其余维度的实测仓库见单元格。

## 差异（Meridian 相对基线）

1. **多了一层组件令牌**：已取样本里，Saleor 到语义层为止；Medusa 的 preset 未展开，Dawn 是设置驱动。Meridian 另有 `--m-btn-*` / `--m-card-*` 组件层——这是更严的治理，不是更高级的审美。
2. **单旋钮 + 全派生**：Saleor 与 Meridian 同路线；Medusa 是显式菜单；Dawn 交给主题设置。
3. **表达层不在基线里**：暖纸、衬线 display、影像语法、品牌时刻，这些官方项目都不编码——它们是商品基线，不是高端 DTC。
4. **Sylius 的排版细节里只有一项是非默认**：`font-optical-sizing: auto` 是 CSS 初始值，不声明也已生效；真正会改字形的是 `font-feature-settings: "cv03","cv04","cv11"`。Meridian **全仓**（含 showcase 与 design-system.html）对这两项均 0 命中。候选补丁只登记 `font-feature-settings`，且需先确认自托管 Inter 版本含这些 cv 轴。

## 三条可执行结论

1. **已实测一致的只有圆角路线**：Dawn 设置驱动、Medusa 显式菜单、Saleor 单旋钮；Meridian 与 Saleor 同路线。**间距无实测**（Medusa 的 `@medusajs/ui-preset` 未展开，4px 不成立）；容器与字族只有 Medusa 一家实测，不能写成“三家共性”。
2. **不要拿基线当审美证据**：对齐已测的共性（圆角、两家的颜色）只会更接近中位数；不得写成“更符合 2026 审美”。
3. **若要补差距，补的是表达层**：display 字族、影像契约、品牌时刻——这些只能靠参照集与人工裁决，不能从 starter 抄。

## 局限

- Woo 已按你的判断移出样本（设计水位偏低）；Sylius 的店面是 SCSS 变量，**未确认** Bootstrap 依赖，无 CSS 令牌层。
- 6 个仓库中只有 3 个取到可比值；Cornerstone/Polaris 为结构级。
- `vercel/commerce` 已归档并迁移到 `vercel/shop`；后者 tree 未取到 tailwind 文件，未纳入。
- `vuestorefront/storefront-ui` 有 Tailwind `@theme` 与 token 配置（`packages/config/tailwind/config.css`、`index.js`），本轮只取片段，未系统比对。
- 代码基线 ≠ 渲染结果；与 `02/03` 的像素测量是两套证据。
- Saleor 的 page-width 只见令牌名、数值未取；Saleor / Dawn 的字族未取。
- Medusa 的 `@medusajs/ui-preset` 未展开：语义别名与字阶均不能算“默认 Tailwind”。
- 本文不提供 PASS/FAIL；`docs/12 §6.5` 的判定仍缺真人面板。