# 停点 3 · 基线重签申请（win32 v4）

- 日期：2026-11-29
- 候选：`reports/gate-b-2026-11-29/baseline-candidate/win32/`（30 张，10 页 × 375/768/1440）
- 候选 sha256：`reports/gate-b-2026-11-29/baseline-candidate/win32.sha256`
- 对比对象：`.design-qa/expected/win32/`（当前批准基线 v3），只读，未写入
- 对比方式：`showcase-visual.mjs --check`（阈值 0.001 / tolerance 12，未改）
- 说明：`size-mismatch` 表示页面高度变化（热区/行结构/字号收敛导致），脚本不对不同尺寸计像素率

| 图 | 结果 | 差异% | 候选尺寸 |
|---|---|---|---|
| index--375 | size-mismatch | — | 375×7339 |
| index--768 | size-mismatch | — | 768×8403 |
| index--1440 | size-mismatch | — | 1440×5479 |
| shop--375 | size-mismatch | — | 375×4290 |
| shop--768 | size-mismatch | — | 768×3700 |
| shop--1440 | size-mismatch | — | 1440×2746 |
| shop-tableware--375 | size-mismatch | — | 375×3243 |
| shop-tableware--768 | size-mismatch | — | 768×2524 |
| shop-tableware--1440 | size-mismatch | — | 1440×2652 |
| products-arden-carafe--375 | size-mismatch | — | 375×5456 |
| products-arden-carafe--768 | size-mismatch | — | 768×4910 |
| products-arden-carafe--1440 | size-mismatch | — | 1440×3727 |
| products-sable-mug--375 | size-mismatch | — | 375×5169 |
| products-sable-mug--768 | size-mismatch | — | 768×4646 |
| products-sable-mug--1440 | size-mismatch | — | 1440×3488 |
| search--375 | size-mismatch | — | 375×5441 |
| search--768 | size-mismatch | — | 768×4707 |
| search--1440 | size-mismatch | — | 1440×4035 |
| cart--375 | size-mismatch | — | 375×3394 |
| cart--768 | size-mismatch | — | 768×3044 |
| cart--1440 | size-mismatch | — | 1440×2122 |
| checkout--375 | diff | 0.164 | 375×2796 |
| checkout--768 | pass | 0.048 | 768×2230 |
| checkout--1440 | pass | 0.034 | 1440×1678 |
| journal-imperfect-glaze--375 | diff | 1.850 | 375×4135 |
| journal-imperfect-glaze--768 | diff | 1.075 | 768×3296 |
| journal-imperfect-glaze--1440 | diff | 0.511 | 1440×3716 |
| 404--375 | diff | 0.727 | 375×1770 |
| 404--768 | diff | 0.291 | 768×1622 |
| 404--1440 | diff | 0.234 | 1440×1148 |

## 变化来源（由任务推导）

- 热区：移动端所有可交互目标 44×44（撤下 24/28/32px 控件；色板/复选框/步进器/清除筛选/标签/缩放/移除）。
- 组件：购物车与抽屉接入 `sf-cartline`（96px 行、44 步进、可达移除名称）；商品卡 `m-swatch`。
- 字体：display 收敛（H2/H3/P/数字改 sans；评分数字 tabular）；首页 hero 仅保留叙事 H2。
- 状态：关闭图层 `hidden/inert`（PDP lightbox、筛选/购物车抽屉、搜索/移动导航），桌面筛选抽屉 `display:none`。
- 叙事：`--m-bg-editorial` = 暖纸（叙事带）；Journal 阅读进度条 + sticky TOC。
- 演示：购物车种子仅 `?demo=1` 或空态按钮触发（默认基线不再带徽标 "2"）。

## 签字文本模板

> 我批准 Still House 视觉基线 win32 v4（sha256 清单：baseline-candidate/win32.sha256，日期 2026-11-29），旧基线 v3 归档至 `screenshots/approved-v3/`。

## 未产出

- linux v3：本地不可产出（需 Linux/CI 环境运行 `showcase:visual`），**待 Linux 环境**，不伪造。

## 签字记录

- **用户原话**（逐字）：“Gate B 停点3 签字，确认批准”
- **落盘时间**：2026-11-29 23:17
- **签字前复验**：`cd baseline-candidate/win32 && sha256sum -c ../win32.sha256` → 30/30 OK（候选自 19:31 生成后未变）
- **归档**：旧基线 v3 → `reports/gate-b-2026-11-29/screenshots/approved-v3/`（30 张，`sha256sum -c baseline-sha256-v3.txt` 30/30 OK）
- **安装**：候选 30 张 → `.design-qa/expected/win32/`，`sha256sum -c win32.sha256` 30/30 OK
- **标注**：`design.qa.yaml`（scope + `manifests.win32_v4`）、`DESIGN.md`（状态行 + §10）、`reports/refine-2026-11-29/APPROVAL.md`（台账）
- **门禁结果**：见 `GATE-B-REPORT-2026-11-29.md` §10
- **台账**：`reports/refine-2026-11-29/APPROVAL.md`
