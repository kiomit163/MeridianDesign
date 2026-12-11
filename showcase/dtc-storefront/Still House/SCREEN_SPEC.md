# Still House · SCREEN_SPEC

> 版本 2026-12-02 · approved（win32 v6 视觉基线，见 `reports/re-sign-2026-12-02/APPROVAL.md`）。逐页组的版式、状态、数据、响应式与 a11y 契约。
> 视觉主张与反模式见 `DESIGN.md` §6 与 `docs/10 §7`。

## 0. 全局

- 容器 `--m-container-storefront`；section 节奏 `--m-space-section`；4px 网格。
- 字体：H1/字标 Fraunces；正文 Inter；字重 400/500/600/700；12px 地板。
- 焦点环全站统一；移动端（≤480）所有可交互控件 ≥44×44；桌面密集辅助 ≥24×24；相邻 ≥8px。
- 断点：320 / 375 / 768 / 1024 / 1440；320 为地板，不得横向滚动。
- reduce-motion：入场动效关闭（`tokens.css` 兜底 + 组合层守卫）。

## 1. 首页 `index.html`

- 区块：宣告条 → 头部 → 首屏立场 → 编辑化集合 → 工坊带 → Journal → 页脚。
- 状态：默认；cookie 横幅（未选择时）；市场切换。
- 数据：免运阈值来自市场；不出现价格硬编码以外的第二源。
- a11y：1 个 h1；跳过链接；横幅焦点不抢。

## 2. PLP `shop/**`

- 区块：页头 → 工具条（结果数/排序/筛选）→ 商品网格 → 加载更多。
- 状态：默认 / 加载 / 空 / 错 / 离线 / 售罄 / 筛选 / 零结果。
- 交互：筛选（抽屉 + 桌面）、chips、排序、URL 同步；计数 = 勾选后实际结果数；0 计数禁用。
- 响应式：<1024 筛选入抽屉；网格 2 列（375）/ 3–4 列（≥1024）。
- a11y：筛选组用原生 `<details>/<summary>`；`<summary>` 为可见触发器；结果变化 `aria-live` 只播报总数；抽屉焦点陷阱。

## 3. PDP `products/**`

- 区块：画廊（全貌→微距→使用→细节）→ 购买箱（标题/评分/价格/变体/数量/CTA/承诺）→ 详情 → 评价 → 相关。
- 状态：默认 / 加载 / 错 / 离线 / 变体可用 / 低库存 / 售罄 / 组合缺失。
- 五者一致：价格、库存、媒体、CTA 文案、URL `?variant=`。
- 售罄：可看媒体，CTA `Notify me — {Colour}`；组合缺失才禁用并给原因。
- 粘性 ATC：`--m-z-sticky-cta`、安全区、不与抽屉抢焦点。
- a11y：颜色按钮 `aria-pressed` + 名称；切换播报一次；评分 `role="img"` + 文本。

## 4. 搜索 `search/index.html` + 面板

- 面板：`role="combobox"` + `aria-controls` + `aria-activedescendant`；结果 `listbox/option`。
- 分组：Products / Journal / Materials；↑↓/Enter/Esc。
- 零结果：3 件最接近 + 2 个材质同义词 + 联系入口；`?q=` 用 `replaceState`；最近搜索去重上限 4。
- 安全：查询词、URL 参数、最近搜索一律不进入 `innerHTML`。

## 5. 购物车 `cart/index.html` + 抽屉

- 行项：缩略图 / 名称 / 变体 / 数量步进 / 删除 / 移心愿单；数量 300ms 防抖。
- 汇总：小计、运费、免运差额、税注；与结账同源。
- 回执：加购后行内 `role="status"`，4s 收起，可撤销/查看购物车；第二次加购才开抽屉。
- 空态：插画 + 一个主行动（去购物）。
- 承诺：到货区间由 `deliveryPromise()` 计算。

## 6. 结账 `checkout/**`

- 一页三段：联系 → 配送 → 支付；有效段落收束为摘要 + Edit。
- 错误：摘要 `role="alert"` + 锚点；字段级错误说明怎么改；聚焦首错。
- 支付：Card / Wallet / BNPL 单选；四钱包在列表内；3DS 模态焦点陷阱。
- 移动端 sticky 支付条；地址“上次使用”排序；不伪造自动补全。
- demo 明示：不接真实支付/物流/库存/税务。购物车演示种子仅在 `?demo=1` 或空车态按钮触发时写入。

## 7. 确认 / 订单 `checkout/confirmation/**`、`account/orders/**`

- 确认页：订单号、行项、总额、到货承诺（同源）、下一步。
- 订单：时间线；`Packed → Track`；`Shipped → 预计到达 + 追踪号`；`Delivered → Reorder / Repair`。
- Reorder 保留变体；历史日期保持历史语义，不伪装成当前交期。

## 8. 账户 `account/**`

- 区块：侧导航 + 主区；订单/地址/心愿单/登录/注册。
- 状态：默认 / 空 / 错；订单时间线；下一步动作。
- a11y：当前页 `aria-current="page"`；表单 label + 错误绑定。

## 9. Journal `journal/**`

- 版式：68ch 正文、引用块、出血图、文中物件卡（≥2）。
- 数据：Article JSON-LD 与页面一致；文中物件含价格/库存/直达变体。
- 桌面 sticky 目录 + 阅读进度；>1200 字才显示。

## 10. 空 / 错 / 404

- 统一结构：发生了什么 → 你能做什么 → 一个主行动。
- 404：搜索 + 最近浏览 + 三件畅销；空态插画 240×160。

## 11. 状态矩阵

以契约附录 D 为准；实现状态在 `reports/refine-2026-11-29/REPORT.md` 逐行登记。

## 12. 账户口径页（Gate C）

- R-S1 骨架：`.sf-account` > `.sf-sidenav`（11 项固定：Overview · Orders · Returns · Addresses · Wishlist · Credit · Subscriptions · Profile · Notifications · Privacy · Sign out；当前页 `aria-current="page"` + `is-active`；未建成目标 `href="#"` + `aria-disabled="true"`）+ `.sf-stack.sf-gap-8` 主区。
- 页头 = eyebrow + `sf-h1` + `sf-small`；每页恰一个 `<h1>`；非默认状态容器内不出现 `<h1>`（用 `<h2>` 或 `p.sf-h1`）。
- 状态：所有状态容器常驻 DOM，`data-state` 命名 + `hidden` 切换；默认态是加载时唯一可见者；不为状态新增 CSS。
- 新 CSS 只来自 §10 卡片预算（`components/18` Gate C 表），规则写在 `storefront.css` 的 `/* Gate C · <ID> */` 段内（每页 ≤ 8 条）。

## 13. 法务与合规页（Gate C）

- R-S3 骨架：`.sf-policy` > `.sf-toc` + `.sf-prose`；eyebrow "Legal" + H1 + `.sf-meta`（Last updated: <month year>）。
- 法务声明标 `[Pending Legal Review]`（`sf-small`）；节标题 `h2[id]` 与 TOC 锚一致；日期只用整月或 ≥ 2026-12 的绝对日。
- 表单页（privacy-request / withdrawal）复用 `m-field` / `m-textarea`；错误就地 + 提交聚焦；确认段 `hidden` + `data-state="sent"`。

## 14. 后台壳层与五种配方（Gate C + 生产化 v2）

- 壳层：**生成物**，源是 `tools/showcase/admin-shell.mjs`，产物写回 `reports/gate-c-2026-11-29/shell-canonical/admin-shell.html` 与每个 `admin/**/index.html`。改壳层只改生成器，不手改页面。
- 加载顺序 fonts → tokens → brand-tokens → brand-still-house → meridian-ui → admin.css；脚本仅 `admin.js`。
- 导航 11 组、二级可达；组行 `.is-active` 不带 `aria-current`，子项 `aria-current="page"`，整树恰一个。每个后台页必须被 `admin-shell.mjs` 的 `NAV`（含 `ALIASES`）覆盖，否则路由解析不到活动项即为缺陷。
- 配方：R-A1 列表（views + toolrow + bulkbar + table + pagination）/ R-A2 详情（stack + detail + summary + timeline）/ R-A3 表单设置（settings nav + formgrid + savebar）/ R-A4 仪表盘（seg + KPI + chart）/ R-A5 认证（无壳层 ad-login）。
- R-A1 列表页一律由 `tools/showcase/admin-lists.mjs` 从一个数据源渲染：chips 计数、页头计数、分页区间必须与行集一致；不得手写与数据不符的数字。
- R-A3 表单页必须声明 `[data-form-scope]`，保存栏 `[data-savebar] hidden`，主按钮 `[data-save]`、次按钮 `[data-discard]`；未编辑时保存栏不可见。
- 浮层一律 `<dialog class="m-modal">` + `data-modal-open`/`data-modal-close`；命令面板 `#palette` 恒在，输入框带 `[data-palette-filter]`。
- 状态集按配方默认：R-A1 default/empty/no-match/loading（视图或搜索零命中必须显示 no-match，而非空白表）· R-A2 default · R-A3 default/dirty/error · R-A4 default/loading/error · R-A5 default/error。
