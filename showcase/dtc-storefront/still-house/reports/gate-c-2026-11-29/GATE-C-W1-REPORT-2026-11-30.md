# Gate C · W1 执行报告 · 2026-11-30

> 依据：`GATE-C-INSTRUCTIONS-2026-11-29.md`。本波 = 前台 P0 14 页 + S-00b。**停点 B：等待用户审阅候选截图后回复"继续 W2"。**
> 执行日志：`reports/gate-c-2026-11-29/log.md`（命令 + 原始输出）。

## 1 任务矩阵

| ID | 路由 | 状态 | 候选截图（`candidates/w1/expected/win32/`） |
|---|---|---|---|
| S-18 | legal/withdrawal/index.html | done | legal-withdrawal--{375,768,1440}.png |
| S-17 | legal/privacy-request/index.html | done | legal-privacy-request--{375,768,1440}.png |
| S-16 | legal/ccpa-privacy/index.html | done | legal-ccpa-privacy--{375,768,1440}.png |
| S-01 | account/forgot/index.html | done | account-forgot--{375,768,1440}.png（+ qa sent 态） |
| S-02 | account/reset/index.html | done | account-reset--{375,768,1440}.png（+ qa success 态） |
| S-03 | account/verify/index.html | done | account-verify--{375,768,1440}.png |
| S-04 | account/profile/index.html | done | account-profile--{375,768,1440}.png |
| S-05 | account/notifications/index.html | done | account-notifications--{375,768,1440}.png |
| S-06 | account/privacy/index.html | done | account-privacy--{375,768,1440}.png |
| S-07 | account/credit/index.html | done | account-credit--{375,768,1440}.png |
| S-08 | gift-cards/index.html | done | gift-cards--{375,768,1440}.png |
| S-10 | account/returns/index.html | done | account-returns--{375,768,1440}.png |
| S-11 | account/returns/rma-0987/index.html | done | account-returns-rma-0987--{375,768,1440}.png |
| S-15 | unsubscribe/index.html | done | unsubscribe--{375,768,1440}.png |
| S-00b | 账户侧栏统一（脚本） | done | —（13 页 11 项；7 既有页 diff 仅 aside 块，非 aside 行 = 0） |

合计 42 张候选 + 3 张状态 QA（`candidates/w1/qa/`）。链接规则：S-08 建成后已回填 S-07 的两处礼品卡链接；S-11 建成后已回填 S-10 的 "View the return"；Subscriptions 保持 `href="#" aria-disabled="true"`（S-13 在 W3）。

## 2 门禁表（终态，全部在本波最后内容改动之后重跑）

| 命令 | 退出码 | summary（原文） |
|---|---|---|
| `npm run lint` | 0 | `ℹ pass 321` / `ℹ fail 0` |
| `npm run showcase:lint` | 0 | `✓ Meridian 设计合规校验通过（0 violations）` |
| `node ai/selfcheck/showcase-static.mjs` | 0 | `hard violations 0` |
| `npm run showcase:data` | 0 | `ℹ pass 12` / `ℹ fail 0` |
| `npm run showcase:a11y:all` | 0 | `a11y: PASS (61 pages × 3 viewports × 1 themes = 183 combos)` |
| `npm run showcase:visual -- --check`（10 签字路由） | 0 | `visual check: 30 shots, 0 failing` |
| `npm run showcase:behavior` | 0 | `behavior: PASS (43 checks, 0 failing, 8 skipped)` |
| `npm run showcase:perf` | 0 | `perf: PASS (3 pages; LCP ≤2500ms, CLS ≤0.1)` |
| `node --test ai/selfcheck/showcase-shell.test.mjs` | 0 | 4/4 PASS（组 1/2/3/4 全绿） |
| `npm run verify:showcase`（全链） | 0 | lint 0 · static 0 · data 12 · a11y 60 · visual 30/0 · behavior 43/0/8 · perf PASS |

行为流：`auth_otp_keyboard`、`privacy_delete_type_confirm`、`returns_wizard_keyboard` 三流由 skip 转真实断言并 PASS；skipped 11 → 8（剩余 8 条等 W2/W3/W4 页面）。`consent_banner_keyboard` 保持 W0 的真实断言。

## 3 技能记录

W1 开头重跑 §5.2 Q1–Q10，Issue/Do 原文见 `log.md` 的 `## skill (W1 start …)` 段（18 条 Issue + Q10 chart 三行；与 W0 同因：chart 域无 Issue 字段）。取用：Q1 表单错误摘要/内联（S-18/S-17/S-01/S-02/S-10）、Q4 具名确认（S-06/S-10）、Q6 浮层焦点（S-06 对话框）、Q7 密码可见切换（S-02）。

## 4 读图自检（附录 G）

已读：全部 14 页的 1440 候选；S-18/S-17/S-03 另读 375；S-01 sent、S-02 success 两个状态 QA 图。均为：① header 完整；② 无裁切/重叠；③ 375 无横向滚动（S-18/S-17/S-03）；④ 无裸块；⑤ 默认态下无多主操作空/错态；⑥ 表格 n/a（S-07 流水表为已签样式）。无"否"项。
未执行：768 逐张读图（14 张）——结构与 1440 同源；375/320 的横向溢出由 `showcase:a11y:all` 的 reflow 检查逐页 PASS 覆盖（含本波 14 页）。

## 5 needs-\* / 对齐说明 / 观察

**needs-\***：无页面级阻塞（needs-design-decision / needs-css-decision / needs-composition-change / needs-fixture / needs-asset / needs-design-review 均为空）。

**对齐（"更准，不是更松"）**
- **A-W1-1 · 状态机**：状态容器按 D-C8 入 DOM（`data-state` + `hidden`）；site.js 仅切换 `hidden` 与文本校验，无 innerHTML。确认对话框用原生 `<dialog>` 的 `open/close`（与 checkout 3DS 同款），未用 `hidden` 表达 —— 已在 S-06 记录。
- **A-W1-2 · 密码可见图标**：既有图标集无眼睛 glyph；用了常规描边 eye path（inline SVG，无新资产/类）。
- **A-W1-3 · OTP 窄屏**：`.m-otp` 六列在 ≤375 每格仅 43px，触碰 44 地板；加 1 条上下文规则 `@media (max-width:480px){ .sf-auth .m-otp {repeat(3)} }`（无新类名，计入本页 CSS 预算）。
- **A-W1-4 · R18 内联预算**：14 个新页从兄弟页继承了抽屉的 `<i style="--m-progress:0">`，被 `showcase:lint` 的 R18（`<i>` 内联只减不增）拦截。已从 14 新页移除（site.js 初始化即写入该值，CSS fallback=1，抽屉打开前已更新）；T9 组 1 归一化相应扩展为剥离该遗留属性。
- **A-W1-5 · 金额单选热区**：`sf-payopt` 原生 radio 13×13；金额选项改用既有 `m-check`（隐形 44×44 热区）嵌入选项头，无新 CSS。
- **A-W1-6 · 帮助文本链接**：`m-field__help` 内联链接违反 axe `link-in-text-block`；改为整块帮助文本即链接。
- **A-W1-7 · 日期输入**：原生 `type="date"` 在本机渲染中文占位（浏览器 locale），改为文本输入 + ISO 占位符，保持全英文与可复现基线。
- **A-W1-8 · 逐页 lint 口径**：W1 逐页第 8 步误跑 `npm run lint` 而非 `npm run showcase:lint`；终链在 `showcase:lint` 捕到 R18 缺口并已修复。受影响的仅是门禁口径记录，页面内容最终全部通过两道 lint。

**观察**
- O-W1-1：`sf-confirm` 为双列块级面板；在认证窄列中作为 `sf-auth__panel` 的直接子项使用（单子元素收缩为单列），state QA 图已核对可读。
- O-W1-2：S-11 状态条 `m-steps` 的 done 步骤显示数字圆点（组件 dot 契约），未使用对勾 glyph。

## 6 工作区

- `git status --short | wc -l` = **77**（60 M + 17 ??：shell 测试、admin.js、vendored admin.css、8 个新账户目录、gift-cards、legal ×3、unsubscribe、reports/gate-c-2026-11-29/）。
- `git diff --stat` = **60 files changed, 1134 insertions(+), 90 deletions(-)**（47 页 S-00 + 7 页 S-00b 侧栏 + W0 harness 文件）。
- 新增未跟踪页面：14 页；`storefront.css` 追加 8 个 `/* Gate C · S-xx */` 分段、共 13 条规则（S-18/S-03/S-04/S-05/S-06/S-07/S-08 各 1 + S-10 6）。
- 声明：**未 commit / 未 push / 未写 `.design-qa/expected/`**；无 reset/checkout/stash；未安装依赖、未跑 npx；未改 `D:\AiCode\Locust`；`.design-qa` 无改动（visual --check 未回写）。

---

**停点 B**：请审阅 `candidates/w1/expected/win32/` 的 42 张候选（14 页 × 3 视口）与 `qa/` 状态图。回复"继续 W2"后开始后台 P0 10 页（A-01/A-02/A-09/A-10/A-11/A-12/A-21/A-22/A-24/A-29）。
