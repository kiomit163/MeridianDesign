# Gate B 执行报告 · 2026-11-29

## 0 结论

- **完成**：B1–B7 全部任务 + B8-1…B8-8；11 条 §8.1 命令中 9 条通过，`showcase:visual --check` 与 `verify:showcase` 按预期因待重签基线失败（L1）；量化美学断言 30 张正式路由 0 违规。
- **未完成 / 部分**：B5-4 的「核心 CSS diff 必须为空」因 B4-4 版本头先行而不成立（Beta 换肤本身 0 行）；B6-12 判据 `grep ≥2` 只达 1（消费点在源层 `ai/site.css`，`assets/css` 仅品牌覆盖）；B8-5 状态截图降级。
- **待用户**：停点 3 基线逐字签字（win32 v4）；linux v3 需 Linux/CI 环境；§7 的设计取舍复核。

## 1 环境与开工复检

- HEAD `3d6af2f`（与指令一致）；开工 `git status --short` 仅 `?? reports/gate-a-2026-11-29/`。
- Windows 10.0.26300 · Node v26.13.1（开工报 v24.22.1，实际 `node -v` 以运行日志为准）· HeadlessChrome（仓库 CDP 库）· 未安装 Playwright / Safari / Firefox / 读屏器。
- 执行日志（命令 + 原始输出）：`reports/gate-b-2026-11-29/log.md`。

## 2 决策表执行情况

| # | 裁定 | 状态 | 证据 / 说明 |
|---|---|---|---|
| D-1 | 演示种子显式触发 | 已执行 | `site.js:181-195` 仅 `?demo=1` 或 `[data-demo-cart]`；空态按钮 + 说明 45 抽屉 + 1 购物车页；`[Pending Legal Review]`（O-新1） |
| D-2 | CF-09/11/12 修复 + 重签 | 部分 | 修复完成；`STOP3-RE-SIGN-REQUEST.md` 待签字；linux v3 待环境 |
| D-3 | 移动 44 / 桌面 24 | 已执行 | tokens 移动覆盖；AGENTS/SCREEN_SPEC 修订；`[mobile-floor-all]` 141 combos PASS |
| D-4 | 版本 v1.7.0 | 已执行 | 七源 + 页脚 + package-lock + CHANGELOG `## 1.7.0` |
| D-5 | 消费 `--m-paper-warm` | 部分 | `--m-bg-editorial` 定义 + Still House 覆盖；叙事带消费在 `ai/site.css .sf-band`（源层），`assets/css` 计数 1 |
| D-6 | details / TOC / 字距 2 档 | 已执行 | SCREEN_SPEC：`<details>/<summary>`；Journal sticky TOC + 进度条；字距 wide/wider |
| D-7 | §8.4 代码为准 | 已执行 | 阈值未改；文档数字对齐 |
| D-8 | `*2` + `sf-cartline` | 已执行 | components/18 九组登记；cart/抽屉接入 `sf-cartline`（behavior 31 检查通过） |

## 3 任务矩阵

| 任务 | 状态 | 证据（命令 → 关键输出） | 备注 |
|---|---|---|---|
| B1-1 | 完成 | `grep "H3、P、SPAN" docs/10…` → 1 行 | C-1 矩阵 |
| B1-2 | 完成 | `grep "< 3 个即为未完成"` → 0；`3–5` → 1 | C-2 配额 |
| B1-3 | 完成 | `grep -c "Tier 1" docs/01` → 3；旧数字 → 0 | 协议 L206–258 逐字 |
| B2-1 | 完成 | `grep "透明 1px 盒模型"` → 0；`商品卡（无容器）` → 1 | |
| B2-2 | 完成 | `grep "tracking-wider" docs/03` → 1 行 | |
| B2-3 | 完成 | `sticky-cta` → 1；`raised.*10` → 1 | AGENTS z 句 |
| B2-4 | 完成 | `grep "m-stagger-step" docs/05` → 1 行 | 见 §7 文案冲突 |
| B2-5 | 完成 | `grep "do not add per-component"` → 0 | |
| B2-6 | 完成 | `grep "≥44×44" ai/AGENTS.md` → 1 行 | |
| B2-7 | 完成 | `grep -ln "Pending Legal Review" docs/06–08` → 3 文件 | |
| B2-8 | 完成 | `grep -c "Gate B" docs/00` → 3 | O11 未动 |
| B3-1 | 完成 | `grep -c "sf-pcard2" components/18` → 2 | A-8 |
| B3-2 | 完成 | `grep "sf-cartline" components/18` → 3 行 | A-9 |
| B3-3 | 完成 | `grep "isolation: isolate" components/18` → 1 行 | |
| B3-4 | 完成 | `focus-visible` 表头 → 1 行 | 9×9 矩阵 |
| B4-1 | 完成 | 6 个新 token → 9 行；`v1.6.0` → 0 | + 移动 md 覆盖 |
| B4-2 | 完成 | JSON ok；`m-stagger-step` → 1；tokens-sync 19 pass | 测试对齐见 §7 |
| B4-3 | 完成 | `m-bg-editorial` → 1 行 | |
| B4-4 | 完成 | 五文件 `1.6.0/v1.5.0` → 0 | + lock/18 组同步 |
| B4-5 | 完成 | `showcase:data` → 0（12 pass） | 复制 tokens + meridian-ui + site |
| B4-6 | 完成 | 停点 1 diff 25 文件，全部 §6 内 | |
| B5-1 | 完成 | `115 个` → 0；`Tier-2 实例化` → 1 | |
| B5-2 | 完成 | `<768|fieldset/legend` → 0 | |
| B5-3 | 完成 | `favicon` → 1 行 | |
| B5-4 | 部分 | Beta 3 页 0 违规；`BETA-EVIDENCE.md` | 核心 CSS diff 非空（版本头） |
| B6-1 | 完成 | `animation-delay: [0-9]` ai/site.css → 0 | |
| B6-2 | 完成 | A-15 追加；mobile-floor 141 combos | |
| B6-3 | 完成 | `showcase:data` → 0 | |
| B6-4 | 完成 | `letter-spacing …em` → 0（9 处映射见 log） | |
| B6-5 | 完成 | `animation-delay: [0-9]` storefront → 0 | |
| B6-6 | 完成 | `2.5)` → 0 | |
| B6-7 | 完成 | `@supports not` → 1 | `--m-bg-chrome` 存在 |
| B6-8 | 完成 | `isolation: isolate` → 1 | |
| B6-9 | 完成 | `min-width: 1024px` → 2；`!important` 1=HEAD 1 | |
| B6-10 | 完成 | storefront 6 处 display → 0；Q-3 0 违规 | 含 site.css 2 处（判定表见 log） |
| B6-11 | 完成 | Rule-2 Measure 0（reviewitem 72ch） | 920px 来自评论行 |
| B6-12 | 部分 | `m-bg-editorial` assets/css → 1 | 判据 ≥2 未达，见 §7 |
| B7-1 | 完成 | dry-run 45/4/11；新增行纯度 0 | 字面判据 11，见 §7 |
| B7-2 | 完成 | 4/45/45/4/45/45；aria-controls 命中 | |
| B7-3 | 完成 | `node --check` ok；inert 2 行；demo 46 处 | |
| B7-4 | 完成 | `showcase:behavior` → 31 pass；`sf-line` 0 | |
| B7-5 | 完成 | zoom ≤480 44；步进器已是 m-stepper | |
| B7-6 | 完成 | `.sf-progress` + sticky TOC + JS | |
| B7-7 | 完成 | H2/P sans；无“已验证/保证”类声明 → 不加标注 | |
| B7-8 | 完成 | 104 box + 36 swatch；+ 首页卡 145 swatch | select 无独立外观类，保留 |
| B7-9 | 完成 | `--m-btn-h-md` 移动 44 | B4 覆盖未含 md |
| B7-10 | 完成 | `stop2/SUMMARY.md`；21 张对比 | worktree 已移除 |
| B8-1 | 完成 | qa-yaml test 1 pass；`--help` 与 YAML 一致 | |
| B8-2 | 完成 | 7×3 → 0；30 张 → quant_failures 0 | Rule-4 n/a 15/21 |
| B8-3 | 完成 | behavior 31 pass（Q-1/Q-2/Tab） | |
| B8-4 | 完成 | a11y:all 141 combos PASS | |
| B8-5 | 降级 | `states:` 7 页已登记 | 状态截图未实现 |
| B8-6 | 完成 | `verify:showcase` 命中；`独立调色板` 0 | |
| B8-7 | 完成 | 退出码表见 §4 | 10/11 预期失败 |
| B8-8 | 完成 | 720 视口 7 页 705≤721；locale 未执行 | perf 见 §4 |
| B8-9 | 停点 | 30 候选 + sha256 + 重签申请 | **等待签字** |

## 4 §8.1 命令退出码表

| # | 命令 | 退出码 | 关键输出 |
|---|---|---|---|
| 1 | `npm run lint` | 0 | 317 tests pass；R01–R18 全 0 |
| 2 | `npm run verify` | 0 | a11y 8 combos、behavior、ax、i18n、l10n 全 PASS |
| 3 | `npm run showcase:lint` | 0 | 0 violations |
| 4 | `npm run showcase:static` | 0 | dead 115 / newDead 0 / hard 0 |
| 5 | `npm run showcase:data` | 0 | 12 pass |
| 6 | `npm run showcase:a11y` | 0 | 12 × 5 = 60 combos |
| 7 | `npm run showcase:a11y:all` | 0 | 47 × 3 = 141 combos |
| 8 | `npm run showcase:behavior` | 0 | 31 checks |
| 9 | `npm run showcase:perf` | 0 | LCP 216/96/40ms；CLS ≤0.0001 |
| 10 | `npm run showcase:visual -- --check` | **1（预期）** | 30 shots, 28 failing（基线待重签） |
| 11 | `npm run verify:showcase` | **1（预期）** | 在 visual 停止；behavior/perf 已单跑通过（skipped ≠ pass） |

## 5 §8.2 状态矩阵 / §8.3 覆盖

- **状态矩阵：未实现截图（降级）**。`design.qa.yaml` 已登记 7 页 × 适用态 + 触发动作。
- 行为断言映射：filter-drawer-open → `mobile · filter drawer traps focus`；inline-validation-error → `checkout · empty submit focuses first invalid field`；cart quantity → `cart · quantity updates subtotal`；lightbox → `lightbox · arrows…`；sticky → `sticky · checkout/journal`；closed layers → `layers · Q-1/Tab`。
- 200% 缩放（720 视口）：7 页 `scrollWidth=705 ≤ 721`；6 页主 CTA 可见，`legal/terms` 无主 CTA（n/a）。
- de-DE / fr-FR 膨胀：**未执行：无文案膨胀机制**（仅 `Intl` locale 格式化，无 `data-i18n`/翻译包注入）。
- 性能：见 §4 #9。

## 6 停点记录

- **停点 1**：25 文件，全部 §6 范围（B4-6）。
- **停点 2**：`stop2/SUMMARY.md`；21 张（9 size-mismatch / 9 diff 0.164–11.896% / 3 pass）；shop@768/1440 的 11% 对应 CF-09 伪影移除。
- **停点 3**：`STOP3-RE-SIGN-REQUEST.md`；候选 30 张 + `baseline-candidate/win32.sha256`；旧基线 v3 未归档、`.design-qa/expected/` 未写入；linux v3 待环境。**已停止，等待逐字签字。**

## 7 needs-design-decision / 契约缺口

1. **B5-4 diff 必须为空** 与 B4-4 版本头冲突：`ai/meridian-ui.css` 仅版本注释差异；Beta 本身 0 行。已按事实记录，不回滚版本号。
2. **B6-12 `grep ≥2`**：`.sf-band` 实际在 `ai/site.css`（用 `--m-bg-band`，非指令假设的 inset）；消费已落在源层，`assets/css` 仅品牌覆盖 1 行。
3. **B7-1 纯度判据**：`grep -vE 'hidden|inert'` 把删除行计入；lightbox 原标记无 `aria-hidden`，字面值 11。新增行纯度 = 0。
4. **B6-10 源层额外改动**：`.sf-h2`、`.sf-prose h2` 改 sans（不在 storefront.css 清单）；不改则 home/pdp/legal 的 Q-3 必违规。依据 C-1 矩阵，停点 2 已呈现。
5. **首页商品卡色板**：24→48（`.m-swatch`）+ 移动 foot 换行；为 D-3/ Rule-8 所需，停点 2 已呈现。
6. **docs/05 40ms vs 60ms**：`--m-stagger-step` 引入后，§模式库“列表 stagger 每项 40ms”与 60ms 并存；按契约未改，待裁定。
7. **Q-3 允许 H1 内 span**：英雄标题的 `.sf-hero__line` span 属 H1 文本，非独立角色，已按语义允许。
8. **B8-4 文本链接范围**：按 D-3 排除“文本链接”（无 btn/button 类、非 role=button），而非仅 `display:inline`；否则大量 inline-block 文本链接误报。
9. **package-lock.json** 不在 §6，但 A-31 要求与 `$version` 一致，已同步。
10. **演示种子法务口径**：`[Pending Legal Review]`，待法务。

## 8 未验证项

- Safari / Firefox / 读屏器（NVDA/VoiceOver）实机。
- linux v3 视觉基线（本地不可产出）。
- 关键交互态截图（B8-5 降级）。
- de-DE / fr-FR 文案膨胀（无机制）。
- 37 个非代表页的浏览器深度侦察（仅共享组件自动获益 + 机械改动）。
- `file://` 下资源字节/性能结论（LCP/CLS 仅作参考）。
- Design Review 插件脚本（Gate A 起缺依赖，未运行；本轮以仓库门禁 + 人工判定替代）。

## 9 工作区终态

- `git diff --stat`：**82 files changed, 1248 insertions(+), 656 deletions(-)**。
- `git status --short`：82 `M` + 5 `??`（`ai/selfcheck/lib/qa-yaml.mjs`、`quantified-aesthetic.mjs`、`qa-yaml.test.mjs`、`reports/gate-a/`、`reports/gate-b/`）。
- `.design-qa/expected/`：0 变更（停点 3 前未写入）；被门禁重写的 `.design-qa/reports/visual-win32-2026-11-29.json` 已按 `git show HEAD:` 恢复。
- 未 commit / push / stash；无 `reset --hard` / `checkout --` / `--force`；未安装依赖 / 未跑 `npx`。

### §9 自检清单

- [x] 每条完成项都有命令 + 原始输出（`log.md`）
- [x] 无新增 `!important` 规则（净增 0；diff 命中的是 STABILIZE 既有行，HEAD 同位置有删除行）
- [x] 无阈值/容差/Rule 数量变更
- [x] 未新建根级 `DESIGN.md`
- [x] 未安装依赖 / 未跑 `npx`
- [x] `.design-qa/expected/` 未被写入（停点 3 前）
- [x] `git status` 仅 §6 文件 + `reports/gate-b/`（例外：`package-lock.json`，A-31 所需；`ai/selfcheck` 新文件在 §4.1 范围）
- [x] vendored 与 `assets_md5.txt` 同步（`showcase:data` 0）
- [x] 版本号七源 + 页脚一致
- [x] 报告三栏（已执行 / 未执行 / 跳过）齐全
- [x] `needs-design-decision` 已列 §7
- [x] 无 commit / push / stash / reset / `checkout --`

## 10. 停点 3 签字落地（附录 · 2026-11-29 23:17；本节取代 §0 第三条与 §6 停点 3 的“待签字”状态，§0–§9 原文与统计不动，追加前备份见 `backup/`）

- **用户原话**（逐字）：“Gate B 停点3 签字，确认批准”
- **批准对象**：win32 v4 = `baseline-candidate/win32/`（30 张），清单 `baseline-candidate/win32.sha256`（文件 sha256 `644190de768bfd01…`）。签字前复验 `sha256sum -c` 30/30 OK，候选自 19:31 生成后未变。
- **执行**：
  1. 归档 v3：`.design-qa/expected/win32/*.png` → `reports/gate-b-2026-11-29/screenshots/approved-v3/`（30 张；`sha256sum -c baseline-sha256-v3.txt` 30/30 OK，清单哈希 `f596a302…` 与 APPROVAL 原记录一致）。
  2. 安装 v4：候选 30 张 → `.design-qa/expected/win32/`，`sha256sum -c win32.sha256` 30/30 OK。
  3. 标注：`design.qa.yaml:9-11`（scope `win32 v4 + linux v2 (current)`；manifests `win32_v4` → gate-b 清单）；`DESIGN.md:3-4`、`:112`；台账 `reports/refine-2026-11-29/APPROVAL.md`（新增 v4 行 / 当前基线表 / v3 归档 / 复验命令）；`STOP3-RE-SIGN-REQUEST.md` 追加“签字记录”。
- **签字后门禁（逐门）**：

| 门 | 结果 | 退出码 |
|---|---|---|
| `npm run lint` | 317 pass / 0 fail | 0 |
| `npm run showcase:lint` | 0 violations | 0 |
| `npm run showcase:static` | hard violations 0 | 0 |
| `npm run showcase:data` | 12 pass / 0 fail | 0 |
| `npm run showcase:a11y` | PASS 60 combos | 0 |
| `npm run showcase:visual -- --check` | **30 shots, 0 failing** | 0 |
| `npm run showcase:behavior` | PASS 31 checks, 0 failing | 0 |
| `npm run showcase:perf` | PASS 3 pages | 0 |
| `npm run verify:showcase` | 整链跑完到 perf | 0 |

- **基线完整性**：门禁跑完后再次 `sha256sum -c win32.sha256` → 30/30 OK（`--check` 未反写 expected）。
- **未重跑**：`showcase:a11y:all`（141 combos，不在 verify 链内，且不依赖基线图；沿用 §4 #7 的签字前结果）。
- **工作区**：`git status` 114 `M` + 6 `??`（相对 §9：+30 expected PNG、+1 门禁报告 JSON `.design-qa/reports/visual-win32-2026-11-29.json`、+1 `APPROVAL.md`、+1 `reports/GATE-C-INSTRUCTIONS-2026-11-29.md`）。未 commit / push / stash。
- **仍未产出**：linux v3（本地无 Linux 环境；linux 仍以 v2 为当前批准基线）。
