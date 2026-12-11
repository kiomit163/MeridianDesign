# Still House × Meridian v1.9.0 · 本地设计契约

> 状态：**work-in-progress → re-sign pending**（2026-12-06）：win32 v7 为当前录制基线（后台导航重组 + 列表页数据化 + admin.js 运行时重写）（v1.8.0，100 路由 × 3 视口 = 300 张，见 `reports/re-sign-2026-12-02/APPROVAL.md`）；win32 v5/v4 与 linux v2 为历史基线；linux 待 Linux/CI 重签（v1/v2/v3/v4 历史见 `reports/refine-2026-11-29/APPROVAL.md`）。
> 见 `reports/refine-2026-11-29/APPROVAL.md`；v1 归档于 `screenshots/approved-v1/`、`approved-linux-v1/`；v3 归档于 `reports/gate-b-2026-11-29/screenshots/approved-v3/`。
> 上级规范：`ai/AGENTS.md` → `ai/tokens.css` → `docs/01–08/10` → `components/18`。
> 本文件只登记“样张为什么这样落地”，不覆盖上级规范。

## 1. 事实来源与加载顺序

```
fonts.css
→ assets/vendor/meridian/tokens.css      （ai/tokens.css 字节副本）
→ assets/vendor/meridian/brand-tokens.css
→ assets/css/brand-still-house.css       （样张品牌插槽，唯一允许裸色）
→ assets/vendor/meridian/meridian-ui.css （m-* 组件）
→ assets/vendor/meridian/site.css        （sf-* 组合层）
→ assets/css/storefront.css              （只做页面组合与品牌特有差异）
```

- 四件 vendored 副本由 `assets_md5.txt` 闭合，`ai/selfcheck/showcase-vendor-sync.test.mjs` 守卫。
- `storefront.css` 禁止新增 `m-*` 规则块；禁止裸色；禁止 `!important`。
- 页面内联 `style` 只允许 CSS 自定义属性（当前 333 处：`--sw` 232 / `--w` 55 / `--m-progress` 47）。

## 2. Token 映射（语义层）

| 用途 | token | 备注 |
|---|---|---|
| 页面/卡片/凹陷/band | `--m-bg-page` / `--m-bg-surface` / `--m-bg-inset` / `--m-bg-band` | 表面阶梯，不双填充 |
| 正文/次级/反白 | `--m-fg` / `--m-fg-muted` / `--m-fg-inverse` | 正文 16px |
| 边框/强边框/焦点 | `--m-border` / `--m-border-strong` / `--m-border-focus` | 控件用 strong |
| 主操作 | `--m-primary` / `--m-primary-fg` | 前台=近黑墨色；品牌绿只用于品牌时刻 |
| 价格 | `--m-price-fg` / `--m-price-sale` / `--m-price-compare` | `tabular-nums` |
| 圆角 | `--m-radius-md`(8) / `--m-radius-lg`(12) / `--m-radius-xl`(16) / `--m-radius-pill` | 控件 8 / 店面卡 16 |
| 间距 | `--m-space-1..24`、`--m-space-section` | 4px 网格 |
| 容器 | `--m-container-storefront` | 全站单一容器宽 |
| 动效 | `--m-duration-*` / `--m-ease-*` | 入场 `--m-duration-450`–`--m-duration-600`；交互 100–300 |
| z 阶梯 | `--m-z-sticky-cta` 等 | 不自造 |

## 3. 品牌插槽（`brand-still-house.css`）

- 唯一允许裸色的文件；当前 19 个色值，全部对应品牌色（松绿、陶土、燕麦、墨）。
- 品牌绿 `#0F6B57` 只用于 docs/10 §六 的七个品牌时刻，**不得**回写 `--m-primary`。
- `<meta name="theme-color">` 的 47 处 `#0F6B57` 属品牌值（meta 不支持 `var()`），登记为允许。

## 4. 组件映射（`*2` 分叉登记）

源层 `sf-*` 为契约实现；样张的 `*2` 均为**品牌第二形态**，不是新契约。登记如下：

| 样张 | 源层 | 差异性质 | 处理 |
|---|---|---|---|
| `sf-pcard2` | `sf-pcard` | BEM 媒体层 + 第二图 hover + 独立行内 quick-add | 保留；交互状态由 `site.js` 单点实现；共享修复上游 |
| `sf-buybox2` | `sf-buybox` | PDP 粘性栏 + 评分入口 + 变体组 | 保留；状态矩阵独立测试 |
| `sf-gallery2` | `sf-gallery` | 5.5rem 缩略图列 + 缩放按钮 | 保留；lightbox 契约同源 |
| `sf-sticky-atc2` | `sf-sticky-atc` | 缩略图 + 价格行 | 保留；使用 `--m-z-sticky-cta` + 安全区 |
| `sf-reviews2` | `sf-reviews` | 17rem 评分栏 | 保留；评分/计数同源 |
| `sf-trustline2` | `sf-trustline` | 单行三承诺 | 保留；文案同源 |
| `sf-drawer2` / `sf-confirm2` | `sf-drawer` / `sf-confirm` | 页面编排 | 保留 |
| `sf-post2` / `sf-pagehead2` / `sf-toolbar2` | 无直接源件 | 编辑化版式 | 登记为品牌形态 |
| `sf-cartline`（源层） | — | 已接入购物车页与抽屉（Gate B） | 见 components/18 §sf-cartline |

**判定口径**：`*2` 若成为“同一组件另一种长相”且无品牌理由，必须收敛；本次全部登记了理由与独立状态。

## 5. 数据模型（实现目标）

```js
CATALOG[slug] = {
  name, category, material, price, img,
  variants: [{ id, name, price, stock }]     // 已实现；stock 驱动 available/low/sold-out
};
// 已实现：variantOf(slug, colour) / stockLabel(stock)
// 市场：MARKETS[market]（currency/locale/rate/threshold=12000 USD 分）
// 交期：deliveryLabel()（3–5 个工作日，按 market locale 格式化）
FACET_INDEX = derive(CATALOG)                 // PLP 从卡片 dataset 派生，不另建第二份
```

- 金额只在“分”上计算；展示统一 `money(cents)`。
- 市场切换只做展示换算；结账语义仍以 USD fixture 为基准，并在 UI 明示 demo。
- 静态 HTML 为回退；由数据测试锁定“HTML 文本 == CATALOG”，不得双源。

## 6. 七个品牌时刻（配额见 docs/10 §6.1，不在此复写）

1. 字标 Fraunces + 品牌色；2. 宣告条品牌底反白；3. 首屏立场句；4. 品牌色块/影像营销区；
5. `accent` 实底徽章；6. 240×160 空态插画；7. 页脚品牌语 + 注册信息。

## 7. 影像

- 主体 55–75%；背景与 `--m-bg-inset` 明度差 ≤8 L*；主辅光 ≤1:3；一条硬阴影。
- 序列：全貌 → 材质微距 → 使用 → 细节；视频首帧同构图。
- 全部商品图 `data-provenance="photograph"`；AI 图按 docs/10 §2.4 登记并可见披露。

## 8. 文案与语气

- 句子式大小写；CTA 动词+名词；无感叹号；12px 字号地板；价格 `tabular-nums`。
- 错误说明“怎么改”；toast ≤3 词；不伪造紧迫感/评论数/库存/折扣。

## 9. 验收阈值

| 门 | 阈值 |
|---|---|
| 静态 | 0 裸色 / 0 未定义 token / 0 重复 ID / 0 失效引用 / 0 非法内联 |
| 死类 | ≤ 119 且只降不升（`dead-classes-baseline.json`） |
| a11y | axe serious/critical = 0；320px 无横向滚动（12 页 × 5 视口） |
| 视觉 | 10 页 × 375/768/1440；非预期 diff = 0；阈值 0.1% |
| 数据 | HTML 回退 == CATALOG；市场切换 0 残留 `$` |
| 行为 | 8 条键盘流程全通过 |

## 10. 已知偏差与延后项

- `*2` 组件未与源层合并（登记为品牌形态）。
- 119 个 `sf-` 死类为基线；只降不升。
- `--m-card-grid-cols` / `--m-swatch-color` 为带 fallback 的组件旋钮，未提升为全局 token（需规范提案）。
- 视觉基线：win32 v6（2026-12-02，v1.8.0）为当前批准基线；linux v2 为迁移前历史，待 Linux/CI 重签；CI Ubuntu 首跑需与 linux v2 对比，不能声称已对齐。

## 11. Tier-2 实例化（Still House）

| Tier-2 轴 | Still House 取值 | 落点 |
|---|---|---|
| 字体性格 | 衬线 display（Fraunces）+ Inter | `--m-font-display` |
| 表面色温 | 暖纸 `#F7F4EE` | `--m-bg-editorial`（叙事带） |
| 圆角 | 默认 8 | `--m-radius` |
| 动效性格 | 默认 | `--m-duration-*` |
| 密度 | 默认 | `--m-space-*` |
| 品牌色 | 松绿 / 陶土 / 燕麦 / 墨 | `brand-still-house.css:20-26`（唯一裸色槽） |

## 12. 后台树（Gate C + 生产化 v2）

- 树位置：`admin/**`，`<html class="stage-admin">`；壳层范本 `reports/gate-c-2026-11-29/shell-canonical/admin-shell.html`。
- **壳层由 `tools/showcase/admin-shell.mjs` 单一源生成**（`--apply` 写全部页，`--check` 报漂移）。逐页手抄 60 份侧栏必然漂移，生成器是唯一防漂移手段；活动态是唯一逐页输入，由脚本按路由推导。
- 导航为 11 组二级结构（Shopify 口径）：Home · Orders（Orders/Drafts/Abandoned/Returns）· Products（Products/Inventory/Collections/Gift cards）· Customers · Content（Pages/Blog posts/Menus/Redirects/Files）· Analytics（Overview/Reports/Payouts）· Marketing（Campaigns/Discounts/Markets）· Automation（Flows/Jobs/Saved commands）· Compliance（Requests/Audit log）· Online store（Theme/Page builder）· Settings（13 项）。
- 可达性硬约束：`admin/**` 内每个页面必须至少有一条入链；孤立页视为缺陷（`tools/showcase/production-audit.mjs` 的 `orphanPages`）。
- 当前页：组行用 `.is-active`（不写 `aria-current`），子项用 `aria-current="page"`，整树恰一个。
- 加载顺序：fonts.css → vendor tokens.css → brand-tokens.css → brand-still-house.css → vendor meridian-ui.css → vendor admin.css；脚本仅 `assets/js/admin.js`。

### 12.1 后台运行时契约（`assets/js/admin.js`）

一切行为由 `data-*` 钩子声明，页面没有钩子就什么都不做（不报错）。

| 层 | 钩子 | 行为 |
|---|---|---|
| 导航 | `[data-nav-toggle]` + `aria-controls` | 展开/收起 `.ad-subnav`；含当前页的组默认展开 |
| 命令面板 | `[data-modal-open="palette"]`、`[data-palette-filter]`、`[data-palette-list]` | ⌘K/Ctrl-K 打开；输入过滤；Enter 打开首项；无命中显示说明 |
| 列表 | `[data-list]` + `data-page-size`、`[data-view][role=tab]`、`[data-list-search]`、`[data-list-count]` | 视图过滤、搜索、分页、计数由同一套行判定推导；chip 计数等于真实行数；0 计数禁用 |
| 排序 | `th[aria-sort] button`、`[data-list-sort]` | 三态循环（升/降/原序）；数值列按数值比较 |
| 批量 | `[data-select-all]`、`[data-bulkbar]`、`[data-bulk-count]`、`[data-bulk-action]` | 全选只覆盖当前页；indeterminate；动作后清空并提示 |
| 表单 | `[data-form-scope]`、`[data-save]`、`[data-discard]`、`[data-savebar]`、`[data-dirty]` | 脏检查、放弃回滚、保存前校验（必填/邮箱/整数/金额），错误就地说明“怎么改”，聚焦首错 |
| 导出 | `[data-export]` | 导出当前可见表为 CSV（UTF-8 BOM） |
| 反馈 | `toast()` | `.m-toast-stack` + `.m-toast`，4s 自动消除，critical 用 `role=alert` |

**数据诚实**：列表页由 `tools/showcase/admin-lists.mjs` 按 `admin-lists.data.mjs` 生成；页头计数、chip 计数与分页区间从行推导，不允许出现“标称 128 orders 却只渲染 5 行”这类不可兑现的数字。

**门禁**：`node ai/selfcheck/showcase-admin-behavior.mjs` 用 CDP 在真实页面上验证上面每一条（16 checks），失败即非零退出。
## 13. 壳层一致性

- 前台四段范本：`shell-canonical/storefront-{header,footer,searchpanel,cartdrawer}.html`（取自 `account/orders/index.html`，保留 `../../` 前缀）。
- 后台三段范本：`admin-shell.html` 的 aside / topbar / palette 段。
- parity 守卫：`ai/selfcheck/showcase-shell.test.mjs`——归一化 `../` 前缀与 `is-active`/`aria-current` 后逐字相等；两棵树内不带 `aria-disabled="true"` 的 `href="#"` 计数 = 0。
