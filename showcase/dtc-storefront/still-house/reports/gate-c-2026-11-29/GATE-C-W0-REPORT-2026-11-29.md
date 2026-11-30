# Gate C · W0 执行报告 · 2026-11-29

> 依据：`GATE-C-INSTRUCTIONS-2026-11-29.md`（唯一执行依据）。本波 = W0 准备（T1–T10 + S-00）。**停点 A：等待用户审阅 harness diff 后回复"继续 W1"。**
> 执行日志（命令 + 原始输出）：`reports/gate-c-2026-11-29/log.md`。

## 1 任务矩阵

| 任务 | 状态 | 证据 |
|---|---|---|
| T1 类名注册表 | done | `class-registry.txt`（753 行；`sf-account`=1；`ad-tablecard`=1） |
| T2 壳层范本 | done | `shell-canonical/storefront-{header,searchpanel,footer,cartdrawer}.html` + `admin-shell.html`（6 项结构计数各 1；`style=` 0；`ad-navlink` 16） |
| T3 vendored admin.css + admin.js | done | `assets/vendor/meridian/admin.css`（md5 `b873d9c2…` 已登记）；`SOURCES` +admin.css；`assets/js/admin.js`（55 行，四个行为）；`showcase:data` 12 pass |
| T4 stageMismatch | done | 五处修改落地；基线 EXIT 0；探针 `stageMismatch=1` 后删除复跑 0（见 §5 对齐 A1） |
| T5 a11y Search 匹配 | done | `/搜索|Search/i`；`a11y: PASS (1 pages × 5 viewports)` |
| T6 量化/视觉 admin 适配 + consent 种子 | done | `n/a — admin stage` ×3；`--check` 30 shots 0 failing；探针 3 张读图（§4） |
| T7 行为新流骨架 | done | `behavior: PASS (43 checks, 0 failing, 11 skipped)`；既有 31 条全过；`consent_banner_keyboard` 真实断言通过 |
| T8 契约文档 | done | qa.yaml states 67 页（7 既有 + 60 新增）；SCREEN_SPEC §12–14；DESIGN §12–13；components/18 类名表（13 类，见 §5 对齐 A2） |
| T9 壳层守卫 | done（按放行时点） | 组 1/3/4 绿；组 2 红（S-00b 在 W1，见 §5 对齐 A3/A4） |
| S-00 壳层占位链接 | done | 47 页 cookie-policy → `legal/cookies/index.html`；1 个 Forgot password? → `aria-disabled` 占位（A5）；裸 `#`=0；static 0；a11y:all 141 PASS |
| T10 技能检索 | done（判据差值见 §5） | §3；`grep -c "Issue:"` = **18**（<20，原因：chart 域无 Issue 字段） |

候选截图（探针，非页面候选）：`candidates/probe/expected/win32/account-login--{375,768,1440}.png`。

## 2 门禁表

| 命令 | 退出码 | summary 行（原文） |
|---|---|---|
| `npm run lint`（T8 时点） | 0 | 校验器 0 violations；测试 0 fail（T8 判据） |
| `npm run lint`（W0 收尾，含 T9 新守卫） | **1（按计划）** | `ℹ pass 320` / `ℹ fail 1` —— 唯一失败 = `shell · account sidenav carries the 11 fixed items`（S-00b 在 W1，放行时点见 T9 条文） |
| `node ai/selfcheck/showcase-static.mjs` | 0 | `hard violations        0` |
| `npm run showcase:data` | 0 | `ℹ pass 12` / `ℹ fail 0` |
| `node --test ai/selfcheck/showcase-shell.test.mjs` | **1（按计划）** | 组 1/3/4 PASS；组 2 失败（同上） |
| `npm run showcase:a11y:all` | 0 | `a11y: PASS (47 pages × 3 viewports × 1 themes = 141 combos)` |
| `npm run verify:showcase`（全链） | 0 | lint 0 violations · static hard 0 · data 12 pass · a11y 60 combos PASS · `visual check: 30 shots, 0 failing` · `behavior: PASS (43 checks, 0 failing, 11 skipped)` · `perf: PASS (3 pages; LCP ≤2500ms, CLS ≤0.1)` |
| `node ai/selfcheck/showcase-visual.mjs --check` | 0 | `visual check: 30 shots, 0 failing`（与 Gate B 停点 3 签字态一致；`.design-qa` 未被写入） |

## 3 技能记录（§5.2 Q1–Q10，原文见 `log.md` 的 `## skill` 段）

| Q | Issue（首条） | Do（首条） | 取用 |
|---|---|---|---|
| Q1 | Focusable Error Summary | 顶部摘要 + 聚焦 + 链接到字段 + 保留内联错误 | 所有表单页 |
| Q2 | Bulk Actions | 多选 + 批量编辑 | 列表页 |
| Q3 | Table Handling | 横向滚动或卡片布局 | 后台 375px |
| Q4 | Confirmation Dialogs | 删除/不可逆动作先确认（具名） | 删除/取消/退款 |
| Q5 | Loading Indicators | 保持布局与 busy 状态 | 列表骨架 |
| Q6 | Modal Dialog Focus | 进入、困住、Esc、归还 | 所有浮层 |
| Q7 | Password Visibility | 显示/隐藏切换 | 认证页 |
| Q8 | Premature Validation | 失焦校验；提交才报空必填 | 空态/校验 |
| Q9 | Breadcrumbs | 3 层以上用面包屑 | 导航/标题层级 |
| Q10 | Data Type=Funnel / Trend / Performance-vs-Target → Funnel / Line / Bullet | （chart 域无 Do 字段；A11y Fallback 已记） | A-42/A-41/A-01 |

判据差值：`grep -c "Issue:"` = **18**（Q1–Q9 × 2）。Q10 的 chart 域使用 `Data Type / Best Chart Type / A11y Fallback` 字段，不产出 `Issue:` 行；未伪造标签凑数（见 §5 O2）。

## 4 读图自检（附录 G；探针 `account/login` × 3 视口）

| 视口 | Q1 header | Q2 裁切/重叠 | Q3 375 横滚 | Q4 裸块 | Q5 空/错状态 | Q6 数字右对齐 | Q7 底部 consent 横幅 |
|---|---|---|---|---|---|---|---|
| 375 | 是 | 否 | 否 | 否 | n/a（默认态） | n/a（无表格） | 无（种子生效） |
| 768 | 是 | 否 | n/a | 否 | n/a | n/a | 无 |
| 1440 | 是 | 否 | n/a | 否 | n/a | n/a | 无 |

## 5 needs-* / 对齐说明 / 观察

**needs-\***：本波无（无页面级阻塞）。

**对齐（"更准，不是更松"）**
- **A1 · T4 死类**：`:260` 未定义类检测立即对 `ad-` 生效；`:263` 死类检测的 `ad-` 分支以"存在 admin 页"为启用条件（T4 判据要求无后台页时退出 0；否则 86 个 ad- 类全部判死，与 HC-22"基线不得增长"冲突）。W2 起激活。
- **A2 · T8 标题层级**：`components/18` 的 Gate C 表用 `###`（`conformance.test.mjs` 以 `##` 分组数对比 README/design-system，而这两文件在 §4.1 范围外）。
- **A3 · T9 组 1 范围**：`checkout/**` 不参与四段 parity——两页按 SCREEN_SPEC §6 使用自有 `sf-cohead` 极简外壳（无 storefront footer / searchpanel / cartdrawer，签字基线即如此）。
- **A4 · T9 归一化**：在规定的 `../` 前缀折叠与 `aria-current` 剥离之外，另归一化（i）6 页抽屉空态插画 `<title id="emptyart-t-drawer">` 的唯一化后缀（duplicateIds 门禁所致）；（ii）后台 topbar 的页名文本（§10 W2 通用要求每页不同页名）。
- **A5 · S-00 Forgot password?**：目标 `account/forgot/index.html` 在 W1 才存在，现在写真链会触发 `brokenRefs`；先 `href="#" aria-disabled="true"`（T9 组 3 放行），W1 建 S-01 时回填真实路径。
- **A6 · T7 按钮键盘激活**：CDP 库的 `press("Enter")` 走 `rawKeyDown`，不触发原生按钮默认动作；改用 `press("Space")`（库注释明确 Space 走 keyDown+text）完成键盘激活断言。

**观察（不改，记录）**
- **O1**：`site.js` 的 consent 横幅仅在 `sh.cookie.v1 === "unset"` 时显示（缺省 `null` 不触发；`cookieChoice()` 只把异常当 unset）。既有行为，Gate B 已签基线，本轮不动；行为流以实际触发态种入并覆盖键盘路径。
- **O2**：T10 判据 `Issue:` ≥ 20 不可达（chart 域 schema 无该字段），实得 18；证据见 §3 与 `log.md`。
- **O3**：W0 收尾 `npm run lint` = 1，唯一失败为 T9 组 2（S-00b 属 W1；W1 内该组转绿后 lint 恢复 0）。

## 6 工作区

- `git status --short | wc -l` = **62**（58 M + 4 ??；`??` = `ai/selfcheck/showcase-shell.test.mjs`、`assets/js/admin.js`、`assets/vendor/meridian/admin.css`、`reports/gate-c-2026-11-29/`）。
- `git diff --stat` = **58 files changed, 695 insertions(+), 83 deletions(-)**（47 页 S-00 + 6 selfcheck + `assets_md5.txt` + `design.qa.yaml` + `DESIGN.md` + `SCREEN_SPEC.md` + `components/18`）。
- 新增目录内容：`class-registry.txt`、`log.md`、`progress.md`、`fix-shell-links.mjs`、`inventory.mjs`、`verify-showcase-w0.log`、`shell-canonical/` ×5、`candidates/probe/` ×3 PNG。
- 声明：**未 commit / 未 push / 未写 `.design-qa/expected/`**；无 `reset --hard` / `checkout --` / `stash`；未安装依赖、未跑 `npx`；未改 `D:\AiCode\Locust`。

---

**停点 A**：请审阅 harness diff（T1–T10）。回复"继续 W1"后开始 W1（前台 P0 14 页，顺序 S-18 → S-17 → S-16 → S-01 → S-02 → S-03 → S-04 → S-05 → S-06 → S-07 → S-08 → S-10 → S-11 → S-15 → S-00b）。
