# OpenPencil 资产映射与批次计划

## 预建文档（优先使用）

全部 137 页已由官方 CLI 无头导入为 .fig（2026-12-01）：主页 `still-house/design/still-house.fig`，其余 `still-house/design/pages/<slug>.fig`（slug = 路由去 `/index.html`、`/` 换 `-`，如 `account-credit.fig`、`admin-orders.fig`）。

- 每个文档自带变量集合 **Theme**（389 变量，模式 Light/Dark/Admin/Admin-Dark），命名保留 CSS 原名：`m-bg-page`、`m-primary`、`m-space-4`、`m-radius-lg` 等；语义层以别名指向 `m-<ramp>-<n>` 色阶。
- 图层已绑定变量；商品图为真实位图；字体 Inter/Fraunces 已嵌入（个别文本可能残留 Arial 兜底，精修时改绑字体）。
- **已有 Theme 集合时直接复用，不得重建**；绑定新图层用 `m-*` 名。下表 Meridian/Primitives 分层命名仅用于从零执行 variables.jsx 的场景。
- 抽查基准：`m-primary` Admin/Admin-Dark = #0F6B57；`m-bg-page` Light #FFFFFF / Dark #0F1216 / Admin #F7F8F9 / Admin-Dark #0B0E12；全量见 variables-resolved.json（该表按 CSS token 名对账）。

## Token → 变量命名

| CSS token | 变量集合/名称 | 类型 |
|---|---|---|
| `--m-ink-1..12` 等 8 组色阶 | `Meridian/Primitives` → `ink/1`…`mystic/12` | COLOR（96 个） |
| `--m-bg-page` / `--m-bg-surface-hover` | `Meridian` → `bg/page` / `bg/surface/hover` | COLOR，四模式 |
| `--m-fg` / `--m-fg-muted` | `Meridian` → `fg` / `fg/muted` | COLOR，四模式 |
| `--m-primary` / `--m-border-focus` 等 | `Meridian` → `primary` / `border-focus`（保留连字符） | COLOR，四模式 |
| `--m-space-1..24` | `Meridian/Scale` → `space/1`…`space/24` | FLOAT |
| `--m-radius-xs..pill` | `Meridian/Scale` → `radius/xs`…`radius/pill` | FLOAT |
| `--m-text-xs..6xl` / 行高 | `Meridian/Scale` → `text/xs`… / `leading/xs`… | FLOAT |
| `--m-container-*` / 断点 | `Meridian/Scale` → `container/*` / `breakpoint/*` | FLOAT |

模式对应：`Light` = 前台（storefront 舞台与 light 同值）；`Dark` = 前台深色；`Admin` = 后台浅色（primary 为品牌绿 brand/9）；`Admin-Dark` = 后台深色。语义变量以**别名**指向色阶变量，改色阶即全局生效。

`primary-hover`/`primary-active` 的 color-mix 已按 oklab 解析为定值（经 Chrome 逐位核对）；`*-tint`/`bg-scrim` 等含 alpha 的值为 8 位 hex。

## 商品图回填（无需图库 key）

商品实拍都在本地 `still-house/assets/img/`（jpg/webp/avif，400/800/1200 三档）。在 still-house 根起 `python -m http.server 8765 --bind 127.0.0.1` 后，脚本里用 `await figma.createImageAsync('http://127.0.0.1:8765/assets/img/<file>')` 取图（宿主 Figma API 支持 http URL），再把返回 image 的 hash 设为实例媒体层的 IMAGE 填充（实例覆盖，不改主组件）。禁止用 search_stock_photos 的图库图替代真实商品图。首页卡片映射：sable-mug→sh-prod-mug-01-800.jpg；arden-carafe→sh-pdp-arden-01-800.jpg；ridge-dinner-plate→sh-prod-plate-01-800.jpg；fold-linen-throw→sh-prod-throw-01-800.jpg（带 Last of the run 徽章 + 划线原价）。其他页按该页 HTML 的 src/srcset 对位。

## 组件库建议（主组件命名）

- 基础件：`m/button`（ComponentSet：variant=primary/secondary/ghost × size）、`m/field`、`m/badge`、`m/card`、`m/modal`、`m/table-row`、`m/tabs`
- 前台组合件：`sf/pcard2`、`sf/buybox2`、`sf/gallery2`、`sf/sticky-atc2`、`sf/cartline`、`sf/trustline2`、`sf/reviews2`
- 后台配方件：`admin/shell`（aside+topbar）、`admin/toolrow`、`admin/bulkbar`、`admin/kpi`、`admin/savebar`
- 文本属性用 `property()` 暴露（Label、Price、State…），状态用变体（`state=default/empty/error/loading`）

## 页面画框约定

- 命名 = 路由；每个路由建 1440 与 375 两版（768 按需），放入按组分页的画板
- 前台容器 1280、后台 1000；section 节奏用 `space/24`(96) 或契约 section clamp 的端点值
- 表面阶梯不双填充：inset → chrome → surface → overlay

## 批次计划（137 页）

| 批次 | 范围 | 页数 | 要点 |
|---|---|---|---|
| B0 | 资产基座 | — | 变量 + 基础组件 + 壳层（前台 header/footer、admin/shell） |
| B1 | 前台核心 | 10 | index、shop、shop/tableware、products/arden-carafe、products/sable-mug、cart、checkout、search、journal/imperfect-glaze、404（有已批准基线，先做） |
| B2 | 前台其余 PDP/PLP | ~12 | products/* 其余、shop/lighting、shop/textiles、collections |
| B3 | 账户树 | ~22 | account/**（侧导航 11 项固定，aria-current 语义用选中变体表达） |
| B4 | 后台树 | ~80 | admin/**，按配方 R-A1 列表 / R-A2 详情 / R-A3 表单 / R-A4 仪表盘 / R-A5 认证分组，先建配方模板再实例化 |
| B5 | 叙事/法务/信息 | ~13 | about/care/craft/contact/faq/journal 其余/legal/**/size-guide 等 |

每批结束跑一次 ui-ux-pro-max 审查（ux 域 + pro-rules 清单），再进入下一批。