# Gate C · W5 执行报告 · 2026-11-30

> 依据：`GATE-C-INSTRUCTIONS-2026-11-29.md`。本波 = P2 全部 24 页（停点 E 裁定"W5 全做"）。**停点 F：终验门已全跑（见 §2），等待逐字签字（见 `STOP-F-RE-SIGN-REQUEST.md`）。**
> 执行日志：`reports/gate-c-2026-11-29/log.md`。

## 1 任务矩阵

### 前台（5 页）

| ID | 路由 | 状态 | 候选（`candidates/w5a/expected/win32/`） |
|---|---|---|---|
| S-20 | legal/prop-65/index.html | done | legal-prop-65--{375,768,1440}.png |
| S-21 | legal/promo-terms/index.html | done | legal-promo-terms--{…}.png |
| S-25 | gift-guide/index.html | done | gift-guide--{…}.png |
| S-28 | reviews/index.html | done | reviews--{…}.png |
| S-29 | trade/index.html | done | trade--{…}.png |

### 后台（19 页）

| ID | 路由 | 状态 | 候选 |
|---|---|---|---|
| A-13 | orders/sh-1042/edit/index.html | done | w5a · admin-orders-sh-1042-edit--{…}.png |
| A-17 | orders/sh-1042/print/index.html | done | w5a · admin-orders-sh-1042-print--{…}.png |
| A-18 | orders/drafts/index.html | done | w5a · admin-orders-drafts--{…}.png |
| A-32 | compliance/dr-0031/index.html | done | w5a · admin-compliance-dr-0031--{…}.png |
| A-34 | content/blogs/index.html | done | w5a · admin-content-blogs--{…}.png |
| A-35 | content/articles/a-118/index.html | done | w5a · admin-content-articles-a-118--{…}.png |
| A-36 | content/menus/index.html | done | w5a · admin-content-menus--{…}.png |
| A-37 | content/redirects/index.html | done | w5a · admin-content-redirects--{…}.png |
| A-39 | builder/page-12/index.html | done | w5a · admin-builder-page-12--{…}.png |
| A-40 | builder/theme/index.html | done | w5a · admin-builder-theme--{…}.png |
| A-43 | attract/index.html | done | w5a · admin-attract--{…}.png |
| A-44 | automation/index.html | done | w5b · admin-automation--{…}.png |
| A-45 | i18n/index.html | done | w5b · admin-i18n--{…}.png |
| A-51 | settings/checkout/index.html | done | w5b · admin-settings-checkout--{…}.png |
| A-55 | settings/access/index.html | done | w5b · admin-settings-access--{…}.png |
| A-56 | settings/import-export/index.html | done | w5b · admin-settings-import-export--{…}.png |
| A-59 | jobs/index.html | done | w5b · admin-jobs--{…}.png |
| A-60 | onboarding/index.html | done | w5b · admin-onboarding--{…}.png |
| A-61 | commands/index.html | done | w5b · admin-commands--{…}.png |

候选：w5a 48 张 + w5b 24 张（终态全部并入 `candidates/final/`：**270 张 = 90 路由 × 3 视口**，0 failing、0 quant-fail）。

## 2 门禁表（终态；逐门退出码）

| 命令 | 退出码 | summary（原文） |
|---|---|---|
| `npm run lint` | 0 | `ℹ tests 321` / `ℹ pass 321` / `ℹ fail 0` |
| `npm run verify` | 0 | 链内 lint 321/321 · a11y/behavior/ax/i18n/l10n 全过 |
| `npm run showcase:lint` | 0 | `✓ Meridian 设计合规校验通过（0 violations）` |
| `node ai/selfcheck/showcase-static.mjs` | 0 | `brokenRefs 0` / `rawColors 0` / `undefinedClasses 0` / `hard violations 0` |
| `npm run showcase:data`（链内） | 0 | `ℹ tests 12` / `ℹ pass 12` / `ℹ fail 0` |
| `npm run showcase:a11y:all` | 0 | `a11y: PASS (136 pages × 3 viewports × 1 themes = 408 combos)` |
| `npm run showcase:a11y`（链内） | 0 | `a11y: PASS (12 pages × 5 viewports × 1 themes = 60 combos)` |
| `npm run showcase:visual`（check） | 0 | `visual check: 30 shots, 0 failing`（既有 10 路由） |
| `npm run showcase:behavior` | 0 | `behavior: PASS (43 checks, 0 failing, 0 skipped)` |
| `npm run showcase:perf` | 0 | `perf: PASS (3 pages; LCP ≤2500ms, CLS ≤0.1)` |
| `node --test ai/selfcheck/showcase-shell.test.mjs` | 0 | `ℹ tests 4` / `ℹ pass 4` / `ℹ fail 0` |
| `npm run verify:showcase`（全链） | 0 | lint 0 · static 0 · data 12 · a11y 60 · visual 30/0 · behavior 43/0/0 · perf PASS |
| `grep -rl 'aria-disabled="true"' … \| grep -v reports` | — | **0 行**（首跑残留 3 文件 5 处，已翻实并复跑） |

首跑 `showcase:a11y:all` 为 **FAIL**（A-13 表格内数量输入 26×44 < 44×44，408 组合中 1 页）；修复后复跑 PASS（见 A-W5-2）。

## 3 技能记录

W5 开头重跑 §5.2 Q1–Q10（`log.md` `## skill (W5 start · 2026-11-30)`）。取用：Q1（S-29 表单）、Q2/Q3（A-18/34/37/43/45/59/61 列表横滚）、Q4（A-32 拒/批、A-39 删除路径具名确认未用删除）、Q6（A-37/A-45/A-40 模态）、Q8（列表空态沿用配方）、Q9（面包屑/H1）、Q10 不取（无新图表）。

## 4 读图自检

已读终态候选：gift-guide、trade、compliance-dr-0031、builder-page-12、automation（1440）；onboarding、audit（375）。六问：① 壳层完整；② 无裁切/重叠；③ 无页面级横滚（表格在 `m-table-wrap` 内）；④ 无裸块；⑤ 空/错态单主操作（配方沿用）；⑥ 数字列右对齐。首轮读图无"否"项；quant-fail 3 页（gift-guide/reviews/page-12）在捕获时即定修（见 A-W5-5）。
未执行：其余 17 页逐张终读 —— 408 组合 a11y 与 270 张 final capture（0 failing、0 quant-fail）兜底。

## 5 needs-\* / 对齐说明 / 观察

**needs-\***
- 无新增。W4 遗留 `needs-composition-change`（A-58 抽屉→dialog）维持原判。

**对齐**
- **A-W5-1 · 内容子目录深度**：admin/content/* 与 admin/builder/* 为 3 层、articles/a-118 为 4 层，壳层前缀首轮按 2 层写成 `../../`（brokenRefs 140）→ 批量修正为 `../../../`（a-118 为 `../../../../`），theme 面包屑单独修；static 归零。
- **A-W5-2 · A-13 数量输入**：表格单元格内 `m-input` 在 a11y:all profile 下被压到 26×44 → 数量移出表格为独立 "Quantities" 卡（ad-formgrid，全宽输入），表格只读数量。a11y:all 复跑 PASS。
- **A-W5-3 · 主题色值 token 化**：A-40 颜色字段原写 hex（rawColors 6）→ 改为 token 名（`--m-bg-page`/`--m-fg`/`--m-primary`/`--m-fg-muted`/`--m-border`/`--m-critical-solid`），与设计系统一致且 rawColors 归零。
- **A-W5-4 · R18 抽屉内联**：5 个前台复制页继承 `<i style="--m-progress:0">` → 全部清除（lint 归零）。
- **A-W5-5 · 量化三修**：gift-guide 卡片 H2 `sf-h1`→`sf-h2`（utility archetype 禁 display 字体）；reviews 评价区 `sf-max-40` 限宽（Measure 1190→≤780）；page-12 行操作按钮去掉 `--sm`（42px→默认 ≥44）。
- **A-W5-6 · 占位链接清零**：`fix-nav-links` 翻实 Automation（56 文件 ×1）；正文/面包屑 5 处手工翻实（A-01 两条、A-02 Add product ×2、A-08 面包屑 Settings）→ §11.1 grep 0。
- **A-W5-7 · 语义数据一致性**：A-32 与 A-31 列表行同源（DSAR-0031 · Export · Jane Fransson · 逾期警示条）；A-31 行加链。

**观察**
- O-W5-1：`runtime-a11y` 单页批（4 视口 × 2 主题）与 `showcase:a11y:all`（3 视口 × 1 主题）的视口集不同，A-13 前者 PASS 后者 FAIL；终验裁决必须用 `a11y:all`。
- O-W5-2：`fix-nav-links` 只处理带 `title` 的导航/面板链接；正文按钮与面包屑占位需人工翻实（本轮 5 处），§11.1 的 grep 是最终兜底。

## 6 工作区

- `git status --short | wc -l` = **92**（60 M + 32 ??）。
- `git diff --stat` = **60 files changed, 1383 insertions(+), 92 deletions(-)**。
- 新增：`candidates/{final,w5a,w5b}`、`baseline-candidate-win32.sha256`（270 行）、`STOP-F-RE-SIGN-REQUEST.md`、W5 报告、24 个页面目录。
- 本波 CSS 新增 = 0；JS 新增 = 0。
- 声明：**未 commit / 未 push / 未写 `.design-qa/expected/`**；未改 `design.qa.yaml` 的 `approved`；未装依赖；未改 `D:\AiCode\Locust`。

---

**停点 F**：终验门全部通过（§2）。请按 `STOP-F-RE-SIGN-REQUEST.md` 逐字签字：

> 我批准 Still House 视觉基线 win32 v5（新增路由清单：baseline-candidate-win32.sha256，日期 2026-11-30），既有 10 路由基线沿用 v4。

签字后按 §11.3 五步执行（追加 routes → cp expected → 版本号 → visual/verify 0 → 写 `GATE-C-REPORT`）。
