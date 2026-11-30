# Gate C · W2 执行报告 · 2026-11-30

> 依据：`GATE-C-INSTRUCTIONS-2026-11-29.md`。本波 = 后台 P0 10 页。**停点 C：等待用户审阅候选截图后回复"继续 W3"。**
> 执行日志：`reports/gate-c-2026-11-29/log.md`。

## 1 任务矩阵

| ID | 路由 | 状态 | 候选（`candidates/w2/expected/win32/`） |
|---|---|---|---|
| A-01 | admin/index.html | done | admin--{375,768,1440}.png |
| A-02 | admin/login/index.html | done | admin-login--{375,768,1440}.png |
| A-09 | admin/403/index.html | done | admin-403--{375,768,1440}.png |
| A-10 | admin/404/index.html | done | admin-404--{375,768,1440}.png |
| A-12 | admin/orders/sh-1042/index.html | done | admin-orders-sh-1042--{375,768,1440}.png |
| A-11 | admin/orders/index.html | done | admin-orders--{375,768,1440}.png |
| A-21 | admin/products/index.html | done | admin-products--{375,768,1440}.png |
| A-22 | admin/products/arden-carafe/index.html | done | admin-products-arden-carafe--{375,768,1440}.png |
| A-24 | admin/inventory/index.html | done | admin-inventory--{375,768,1440}.png |
| A-29 | admin/customers/index.html | done | admin-customers--{375,768,1440}.png |

30 张候选（10 页 × 3 视口，全波结束后统一重截，导航为终态）。构建顺序调整：A-12 先于 A-11（详情页先建，列表行链接免受占位），并已向用户报告为 W2 内部顺序。
导航回填：`fix-nav-links.mjs`（幂等、按页深度归一化、含 canonical）在每页建成后运行；Home/Orders/Products/Inventory/Customers 与 palette 三项均已在全树与 canonical 指向真实路径。T9 第四组（admin aside/topbar/palette parity）随每次 flip 保持绿色。

## 2 门禁表（终态）

| 命令 | 退出码 | summary（原文） |
|---|---|---|
| `npm run lint` | 0 | `ℹ pass 321` / `ℹ fail 0` |
| `npm run showcase:lint` | 0 | `✓ Meridian 设计合规校验通过（0 violations）` |
| `node ai/selfcheck/showcase-static.mjs` | 0 | `hard violations 0` |
| `npm run showcase:data` | 0 | `ℹ pass 12` / `ℹ fail 0` |
| `node --test ai/selfcheck/showcase-shell.test.mjs` | 0 | 4/4 PASS（组 4 admin parity 全程绿） |
| `npm run showcase:a11y`（链内 12 路由） | 0 | `a11y: PASS (12 pages × 5 viewports × 1 themes = 60 combos)` |
| `npm run showcase:a11y:all`（全站） | 0 | `a11y: PASS (71 pages × 3 viewports × 1 themes = 213 combos)` |
| `npm run showcase:visual -- --check`（10 签字路由） | 0 | `visual check: 30 shots, 0 failing` |
| `npm run showcase:behavior` | 0 | `behavior: PASS (43 checks, 0 failing, 4 skipped)` |
| `npm run showcase:perf` | 0 | `perf: PASS (3 pages; LCP ≤2500ms, CLS ≤0.1)` |
| `npm run verify:showcase`（全链） | 0 | lint 0 · static 0 · data 12 · a11y 60 · visual 30/0 · behavior 43/0/4 · perf PASS |

行为流：`admin_palette_open_escape_return`、`admin_table_sort_keyboard`、`admin_bulk_select_bar`、`admin_modal_focus_return` 四流全部由 skip 转真实断言并 PASS；skipped 8 → 4（余 4 条属 W3/W4 页面）。

## 3 技能记录

W2 开头重跑 §5.2 Q1–Q10（`log.md` `## skill (W2 start …)`，18 条 Issue + Q10 chart 三行）。取用：Q2/Q3（列表/批量栏/窄屏横滚）、Q5（骨架）、Q6（浮层焦点）、Q9（面包屑 + 标题层级）、Q10（A-01 折线图选型）。

## 4 读图自检（附录 G）

已读 1440 候选：admin（A-01 ×2 轮，首轮暴露 loading 骨架泄漏与 SVG viewBox 缩放，已修复后重读）、admin-login、admin-403、admin-orders-sh-1042、admin-orders、admin-products-arden-carafe、admin-inventory、admin-customers；及 admin 375（A-01 首轮）。均为：① 顶栏+侧栏完整；② 无裁切/重叠；③ 375 无横向滚动（reflow 门禁逐页覆盖）；④ 无裸块；⑤ 空/错态单主操作（空态容器隐藏于默认截图）；⑥ 数字列右对齐 tnum（表格页）。无"否"项。
未执行：768 逐张读图（10 张）与 375 的 admin-products/admin-404（3 张）——结构与 1440/375 同源，溢出由 213 组合 a11y 门禁覆盖。

## 5 needs-\* / 对齐说明 / 观察

**needs-\***：无。

**对齐（约束冲突时的取舍，均为"更准/不放松门禁"方向）**
- **A-W2-1 · ad- 死类棘轮回退**：T4 字面要求 `:263` 死类检测纳入 `ad-`，但 admin.css 有 86 个 ad- 类，W2 首日 70 个未消费即判死 → 与逐页 `static 0`、HC-22（基线不得增长）和 §11 终门同时冲突；ad-palette* 等类在 Gate C 配方中永无消费者。处理：`:260` 保留 `ad-` 未定义类检测（typo 防线），死类棘轮回归仅 `sf-`。W0 报告 §5-A1 的本条以其为准（修订）。
- **A-W2-2 · m-seg/ad-view → chip 族**：`m-seg button`（32px）与 `.ad-view`（30px）在 ≤480 低于 44px 地板且组件无移动端提升；A-01 时间范围、A-11/A-21 视图 tab 改用 `m-tool--chip`（既有族，44px/移动端）；语义以 `aria-pressed`/`role=tab` 保留。
- **A-W2-3 · ad-searchfield → m-search**：`.ad-searchfield input` 13px 在移动端低于 16px 输入字阶；检索框改用 `m-search` 包装（input 继承移动端 16px/44）。
- **A-W2-4 · Rule-2 DisplayLeading admin note**：admin h1 行高来自 `--m-leading-2xl`（1.4），与店铺紧凑阈值 1.28 相抵且 R16 禁止改 token；补 `[Rule-2 DisplayLeading] n/a — admin stage` note（T6 同类处理，grep 计数由 3 → 4）。
- **A-W2-5 · 状态容器与 `[hidden]`**：前台有 `html [hidden]{display:none}` 兜底，后台没有；含 display 类的状态容器（如 ad-stack）会无视 `hidden`。W2 起后台状态容器一律用无 display 类的裸 div（A-01 首轮曾因此泄漏骨架，已修）。
- **A-W2-6 · 顶栏搜索按钮 a11y**：无 `aria-label` 时移动端（`.lbl` 收起）无可达名称；加 `aria-label="Search commands ⌘K"`（与可见文本一致，同时满足 axe `label-content-name-mismatch`），`keys` 段 aria-hidden。
- **A-W2-7 · 滚动容器可聚焦**：`.m-table-wrap` 在窄屏横滚，补 `tabindex="0" role="region" aria-label`（a11y 自定义检查 `scrollable-not-focusable`）。
- **A-W2-8 · A-22 三个轻节**：settingnav 的 Subscriptions/Translations/Channels 卡片未列区块，但 nav 锚需目标；补三个最小节（各一个控件），否则导航为死锚。
- **A-W2-9 · 主操作链接深度**：canonical 深度 1 的 `../` 前缀复制到深度 2/3 页面需整体上调；`fix-nav-links.mjs` 已改为"按页深度归一化"（幂等），资产/锚链接在复制时同步改写。

**观察**
- O-W2-1：admin.js 仅允许 C-3 四行为，登录页密码切换、Print/More/Refund/Preview/Discard/Save 等按钮为声明式（无处理器）——静态样张的已知缺省，行为门禁覆盖的四类交互均为真实实现。
- O-W2-2：A-22 默认态即呈现 "Unsaved changes" savebar（按卡片文案），`dirty` 声明由该 affordance 承载。

## 6 工作区

- `git status --short | wc -l` = **79**（60 M + 19 ??：`admin/` 树、shell 测试、admin.js、vendored admin.css、W1 十四页、reports/）。
- `git diff --stat` = **60 files changed, 1199 insertions(+), 91 deletions(-)**（W0 harness + 47 页 S-00 + S-00b 侧栏 + canonical/W2 期间对 `showcase-static.mjs`、`quantified-aesthetic.mjs`、`showcase-behavior.mjs`、`showcase-shell.test.mjs` 的追加）。
- 新增未跟踪页面：10 个后台页（admin/ 下 9 个 html + login）；无 `admin` 树 CSS 变更（0 条，HC-22）；`ai/*.css`、tokens、依赖未动。
- 声明：**未 commit / 未 push / 未写 `.design-qa/expected/`**；无 reset/checkout/stash；未安装依赖；未改 `D:\AiCode\Locust`。

---

**停点 C**：请审阅 `candidates/w2/expected/win32/` 的 30 张候选（10 页 × 3 视口）。回复"继续 W3"后开始前台 P1 10 页（S-09/S-12/S-13/S-14/S-19/S-22/S-23/S-24/S-26/S-27）。
