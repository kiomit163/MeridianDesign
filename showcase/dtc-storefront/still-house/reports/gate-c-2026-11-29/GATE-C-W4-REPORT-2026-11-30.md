# Gate C · W4 执行报告 · 2026-11-30

> 依据：`GATE-C-INSTRUCTIONS-2026-11-29.md`。本波 = 后台 P1 32 页（W4a 16 + W4b 16）。**停点 E：等待用户审阅候选截图，并裁定 W5 做哪些 P2 页（或全部跳过）。**
> 执行日志：`reports/gate-c-2026-11-29/log.md`（逐命令原文与输出）。
> 注：本波跨两次上下文压缩接续执行；接续点均在 `log.md` 有对应行。

## 1 任务矩阵

### W4a（16 页；候选 `candidates/w4a/expected/win32/`）

| ID | 路由 | 状态 | 候选 |
|---|---|---|---|
| A-03 | admin/login/mfa/index.html | done | admin-login-mfa--{375,768,1440}.png |
| A-04 | admin/login/recovery/index.html | done | admin-login-recovery--{…}.png |
| A-05 | admin/login/forgot/index.html | done | admin-login-forgot--{…}.png |
| A-06 | admin/login/reset/index.html | done | admin-login-reset--{…}.png |
| A-07 | admin/invite/index.html | done | admin-invite--{…}.png |
| A-08 | admin/staff/index.html | done | admin-staff--{…}.png |
| A-14 | admin/orders/sh-1042/refund/index.html | done | admin-orders-sh-1042-refund--{…}.png |
| A-15 | admin/orders/sh-1042/ship/index.html | done | admin-orders-sh-1042-ship--{…}.png |
| A-16 | admin/returns/rma-0987/index.html | done | admin-returns-rma-0987--{…}.png |
| A-19 | admin/orders/abandoned/index.html | done | admin-orders-abandoned--{…}.png |
| A-20 | admin/payments/index.html | done | admin-payments--{…}.png |
| A-23 | admin/products/new/index.html | done | admin-products-new--{…}.png |
| A-25 | admin/inventory/arden-carafe-clear/index.html | done | admin-inventory-arden-carafe-clear--{…}.png |
| A-26 | admin/collections/index.html | done | admin-collections--{…}.png |
| A-27 | admin/discounts/index.html | done | admin-discounts--{…}.png |
| A-28 | admin/gifts/index.html | done | admin-gifts--{…}.png |

另含 3 页联动重捕：`admin`（A-01 回链翻转后）、`admin-orders-sh-1042`（A-12 Fulfill 回链翻转后）、`admin-login`（A-02 对照）。W4a 候选共 57 张（19 slug × 3）。

### W4b（16 页；候选 `candidates/w4b/expected/win32/`）

| ID | 路由 | 状态 | 候选 |
|---|---|---|---|
| A-30 | admin/customers/cl-8801/index.html | done | admin-customers-cl-8801--{375,768,1440}.png |
| A-31 | admin/compliance/index.html | done | admin-compliance--{…}.png |
| A-33 | admin/content/pages/index.html | done | admin-content-pages--{…}.png |
| A-38 | admin/files/index.html | done | admin-files--{…}.png |
| A-41 | admin/reports/index.html | done | admin-reports--{…}.png |
| A-42 | admin/analytics/index.html | done | admin-analytics--{…}.png |
| A-46 | admin/settings/index.html | done | admin-settings--{…}.png |
| A-47 | admin/settings/shop/index.html | done | admin-settings-shop--{…}.png |
| A-48 | admin/settings/shipping/index.html | done | admin-settings-shipping--{…}.png |
| A-49 | admin/settings/tax/index.html | done | admin-settings-tax--{…}.png |
| A-50 | admin/settings/payments/index.html | done | admin-settings-payments--{…}.png |
| A-52 | admin/settings/privacy/index.html | done | admin-settings-privacy--{…}.png |
| A-53 | admin/settings/notifications/index.html | done | admin-settings-notifications--{…}.png |
| A-54 | admin/settings/policies/index.html | done | admin-settings-policies--{…}.png |
| A-57 | admin/markets/index.html | done | admin-markets--{…}.png |
| A-58 | admin/audit/index.html | done | admin-audit--{…}.png |

W4b 候选共 48 张（16 页 × 3）。W4 合计 105 张，全部 0 quant-fail。

## 2 门禁表（终态；逐门退出码）

| 命令 | 退出码 | summary（原文） |
|---|---|---|
| `npm run lint` | 0 | `ℹ tests 321` / `ℹ pass 321` / `ℹ fail 0` |
| `npm run showcase:lint` | 0 | `✓ Meridian 设计合规校验通过（0 violations）`（baseline 333 记账，不增长） |
| `node ai/selfcheck/showcase-static.mjs` | 0 | `brokenRefs 0` / `undefinedClasses 0` / `stageMismatch 0` / `hard violations 0` |
| `npm run verify:showcase`（全链，终态） | 0 | lint 0 · static 0 · data 12/12 · a11y 60 combos · `visual check: 30 shots, 0 failing` · `behavior: PASS (43 checks, 0 failing, 0 skipped)` · `perf: PASS (3 pages; LCP ≤2500ms, CLS ≤0.1)` |
| `npm run showcase:a11y:all`（全站） | 0 | `a11y: PASS (112 pages × 3 viewports × 1 themes = 336 combos)` |
| `node --test ai/selfcheck/showcase-shell.test.mjs` | 0 | `ℹ tests 4` / `ℹ pass 4` / `ℹ fail 0` |
| `node ai/selfcheck/runtime-a11y.mjs --pages <W4b 6 页批>` | 0 | `a11y: PASS (6 pages × 4 viewports × 2 themes = 48 combos)` |
| `node ai/selfcheck/runtime-a11y.mjs --pages <对齐后 10 页批>` | 0 | `a11y: PASS (10 pages × 4 viewports × 2 themes = 80 combos)` |
| `node ai/selfcheck/showcase-visual.mjs --update --out candidates/w4b`（终态 10 页） | 0 | `visual update: 30 shots, 0 failing`（quant-fail 行 0） |

单页级 a11y/visual 命令与输出逐条在 `log.md`（W4a、A-46/47、A-48..A-58、对齐后重捕）。行为流：`settings_unsaved_guard` 由 skip 桩转真实断言后 PASS，**skipped 1 → 0**（43/0/0）。

## 3 技能记录

W4 开头重跑 §5.2 Q1–Q10（`log.md` `## skill (W4 start · 2026-11-30)`）。取用：

- Q1（行内校验）→ A-14 退款金额空值聚焦、A-47 店铺表单；Q7（密码可见性）→ A-02/A-03/A-05/A-06 的 pw-toggle。
- Q2（表格批量/横向滚动）→ A-11 批量条、全部 admin 表 `m-table-wrap tabindex=0 role=region`。
- Q3（移动端表格）→ 窄视口横向滚动列，不压缩卡片。
- Q4（破坏性操作具名确认）→ A-08 Revoke sessions、A-46 Revoke key、A-50 Disconnect、A-16 Reject。
- Q5（骨架与稳定布局）/Q8（空态）→ A-41 loading/report/empty 三态、A-19/A-31 空表说明。
- Q6（模态焦点闭环）→ A-24/A-46/A-48/A-57 的 `data-modal-open` + 焦点归还（behavior 流验证）。
- Q9（面包屑/标题层级）→ 全部后台页 `m-crumbs` + 单 H1。
- Q10（图表）→ A-42 Funnel / Line / Bullet + By channel 横条表，无饼图；每图 `aria-label` 摘要 + 折叠数据表。

## 4 读图自检

本波已读候选：1440 —— settings、shop、shipping、tax、payments、notifications、policies、markets、audit、customers-cl-8801、files（11 张）；375 —— shop、shipping、payments、privacy、notifications、policies、audit（7 张）。六问结论：① 壳层 header/侧栏完整；② 无裁切/重叠；③ 无页面级横向滚动（表格在 `m-table-wrap` 内滚动）；④ 无裸块（卡片化）；⑤ 空/错态单主操作（A-41 三态）；⑥ 数字列右对齐（金额 `num` 列，表格页 n/a 项略）。无"否"项。

首轮读图发现并修复 2 处：shipping 1440 三开关挤成一行（改 `ad-fieldrow` 纵向）；audit 375 时间列"·"孤行（时间改逗号分隔；误伤壳层 `web · single store` 一处，T9 抓到后已回改）。

未执行：768 视口与 W4a 16 页的逐张终态复读 —— 结构同源，336 组合 a11y 与 105 张 capture（0 failing、0 quant-fail）兜底；W4a 读图记录见 W4a 阶段 `log.md`。

## 5 needs-\* / 对齐说明 / 观察

**needs-\***
- `needs-composition-change` · A-58：卡片写"行详情抽屉（`m-drawer`）"，但 `admin.js` 行为上限为 C-3 四条（无抽屉开合逻辑），静态 `m-drawer` 打不开。实现为同内容 `dialog`（可开、可关、焦点闭环），避免"打不开的抽屉"。

**对齐**
- **A-W4-1 · A-03 单 OTP 输入**：`m-otp` 6 连排在 ≤480 的 24rem 认证列不满足 44px 触控底线（admin.css 冻结），改为单输入 `inputmode="numeric" pattern="[0-9]{6}" autocomplete="one-time-code"`；行为流 `auth_otp_keyboard` 以真实按键验证。
- **A-W4-2 · R-A3 dirty/error 的声明式表达**：settings 族页面以 savebar/往返控件静态呈现"未保存"语义（A-47 `.m-savebar`：Unsaved changes + Discard + Save），未建独立 `data-state` 副本；`settings_unsaved_guard` 断言 savebar 可见、文案命中、两键键盘可聚焦。原因：admin.js 无 dirty/beforeunload 逻辑（C-3 上限）。
- **A-W4-3 · 任务卡区块对齐（复核后修正）**：A-48 zones/rates 改为 Domestic·EU·UK·US & Canada + Free over/Flat/Weight + Local delivery/Pickup（默认 off）；A-49 表格改为 Region/Rate %/Inclusive/DDP + 单"Prices include tax"+ EU/UK incl·US excl 提示；A-50 增 Test mode、钱包收敛单开关；A-52 增 Required cookies 只读行、Banner text 短/全双栏、Do not sell 链接文案；A-53 改为 7 条生命周期事件矩阵；A-54 改 7 政策列表 + 每行 Edit + Last updated by；A-57 增 Locale/Tax mode 列；A-58 筛选/表头改 Staff/Action/Date/Target；A-30 补 Addresses、Segments；A-38 网格 8 → 12。修正前后均过全门，候选已按终态重捕。
- **A-W4-4 · 导航翻实（37 文件 × 6 链接）**：A-31/33/38/41/42/46 建成后，`fix-nav-links.mjs` 从仓库根跑，Content/Files/Reports/Analytics/Compliance/Settings 占位全部翻实；canonical `admin-shell.html` 同步。W2/W3 旧候选为翻实前所拍，占位/实链渲染同款（无 `aria-disabled` 样式），像素无差；T9 归一化后 4/4。
- **A-W4-5 · 中程 static 红是暂态**：壳层副本未构建时 `brokenRefs` = 7 页 × 16 条（`../` 前缀），并伴随我一次 tail 截断导致的口头"static 通过"误述（已在 log 更正）。构建完成后 brokenRefs 归零。
- **A-W4-6 · A-58 时间列**：375 下"·"孤行，全文件分隔符 ` · ` → `, `；误伤壳层 storebtn 文案一处，T9 捕获后回改（这正是壳层守卫的价值）。

**观察**
- O-W4-1：`fix-nav-links.mjs` / `fix-sidenav.mjs` 均以仓库根相对路径写死，必须在仓库根运行；从报告目录跑会静默 0 文件。
- O-W4-2：`showcase-visual.mjs` 与 `runtime-a11y.mjs` 的 `--pages` 为逗号分隔；混用空格分隔只会跑第一页（本波两次踩到，均已按逗号重跑）。
- O-W4-3：`.design-qa/reports/visual-win32-2026-11-30.json` 为本机 visual 检查自动产物（未写 `.design-qa/expected/`）。

## 6 工作区

- `git status --short | wc -l` = **87**（60 M + 27 ??）。
- `git diff --stat` = **60 files changed, 1383 insertions(+), 92 deletions(-)**。
- 新增目录：`admin/` 整树（含 `settings/` 8 页、`login/` 4 页、`orders/sh-1042/{ship,refund}`、`returns/rma-0987`、`customers/cl-8801` 等 32 页）、`reports/gate-c-2026-11-29/`（log/进度/候选/脚本）。
- 本波新增 CSS = 0（admin 样式全部来自已 vendored 的 `admin.css` / `meridian-ui.css`）。
- 声明：**未 commit / 未 push / 未写 `.design-qa/expected/`**；无 reset/checkout/stash；未装依赖；未改 `D:\AiCode\Locust`。

---

**停点 E**：请审阅 `candidates/w4a/expected/win32/`（57 张）与 `candidates/w4b/expected/win32/`（48 张）。

同时请裁定 **W5（P2，共 24 页，§8 表）做哪些**——前台 5：S-20 legal/prop-65 · S-21 legal/promo-terms · S-25 gift-guide · S-28 reviews · S-29 trade；后台 19：A-13 订单编辑 · A-17 订单打印 · A-18 草稿单 · A-32 DSAR 详情 · A-34 blogs · A-35 文章编辑 · A-36 菜单 · A-37 重定向 · A-39 页面构建器 · A-40 主题编辑 · A-43 attract · A-44 automation · A-45 i18n · A-51 checkout 设置 · A-55 access · A-56 import-export · A-59 jobs · A-60 onboarding · A-61 commands。回复示例："W5 全做" / "W5 只做 A-13/A-17/A-18" / "W5 全部跳过"。
