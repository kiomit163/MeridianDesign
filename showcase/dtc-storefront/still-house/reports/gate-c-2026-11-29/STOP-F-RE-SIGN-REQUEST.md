# Stop F · 视觉基线重签请求 · 2026-11-30

依据 `GATE-C-INSTRUCTIONS-2026-11-29.md` §11.2（终验与基线重签）。

## 候选

- 目录：`reports/gate-c-2026-11-29/candidates/final/expected/win32/`
- 数量：**270 张 = 90 条新路由 × 3 视口（375 / 768 / 1440）**，全部 `visual update: 270 shots, 0 failing`，quant-fail 0。
- 路由构成：前台 29（S-01…S-29，S-00/S-00b 为脚本项无页面）+ 后台 61（A-01…A-61）。
- 待签清单：`reports/gate-c-2026-11-29/baseline-candidate-win32.sha256`（270 行；win32 本机产出）。

## 与 Gate B v4 的关系

- 本签字把上述 **90 条新路由**加入 `visual.routes`（追加，不改写）；既有 10 条视觉路由的基线**沿用 win32 v4**，不重签、不覆盖。
- 签字后动作（§11.3，五步）：`design.qa.yaml` 的 `visual.routes` / `runtime.routes` 追加新路由，`approved` 升为 `win32_v5`；`cp candidates/final/expected/win32/*.png .design-qa/expected/win32/`；更新 `DESIGN.md:3` 与 `design.qa.yaml:9` 版本号；`npm run showcase:visual` 与 `npm run verify:showcase` 必须 0；写 `GATE-C-REPORT-<date>.md`。
- linux 基线本机不可产出，**未验证**项，签字范围内不含 linux；不伪造。

## 签字文本（请逐字回复）

> 我批准 Still House 视觉基线 win32 v5（新增路由清单：baseline-candidate-win32.sha256，日期 2026-11-30），既有 10 路由基线沿用 v4。

签字前不会写 `.design-qa/expected/`，也不会改 `design.qa.yaml` 的 `approved`。
