# 留白与外边距 v4（几何量，2026-12-04）

> 定义：留白不按“未覆盖像素”算。本轮先测**文本行并集的水平外边距**；节间距只作尝试，不作判据。
> 性质：描述性单跑；不参与准入判定。

## 方法

- 24 页，1440×900。遍历文本节点，取行框；**裁到视口内**（排除画布外轮播/隐藏内容）。原始读数：`data/whitespace-v4.json`。
- `textSpan` = 行框并集的宽度；`marginVW` = (1440 − textSpan) / 2 / 1440。
- `sectionGap` = 主内容区相邻块的垂直间距中位数；沿单子链下钻最多 3 层。

## 局限

- 文本并集在多列布局里反映的是**网格宽度**，不是散文行宽。
- `sectionGap` 在 11/24 页为 `null`（主内容区只有单一包装层），**不作判据**。
- 单跑；固定定位与粘性元素可能影响行框位置。
- 垂直方向另测过 v5（顶层块 padding+margin）：参照 9/15 中位 0、Muuto 无段可测、Kinfolk 1020 整屏段；本仓 0–90。**不可用**；垂直节奏需按 section 令牌或人工审计。

## 结果

| 页 | 组 | 外边距 vw | 文本跨度 px | 节间距 px | 块数 |
|---|---|---|---|---|---|
| repo/home | repo | 7.7 | 1219 | 0 | 2 |
| repo/plp | repo | 9.2 | 1174 | 24 | 3 |
| repo/pdp | repo | 7.6 | 1222 | 0 | 2 |
| repo/cart | repo | 7.8 | 1216 | 0 | 3 |
| repo/search | repo | 11.7 | 1104 | 24 | 3 |
| repo/journal | repo | 22.2 | 800 | 0 | 3 |
| repo/legal | repo | 15.9 | 982 | null | 2 |
| repo/checkout | repo | 6.7 | 1248 | null | 2 |
| repo/admin | repo | 1.6 | 1395 | 24 | 2 |
| ref/schoolhouse | G1 | 0 | 1440 | null | 2 |
| ref/mud | G1 | 4.2 | 1319 | null | 4 |
| ref/ferm | G1 | 0.2 | 1433 | 0 | 2 |
| ref/hay | G1 | 1.3 | 1402 | null | 3 |
| ref/muuto | G1 | 7.3 | 1230 | null | 0 |
| ref/fritzhansen | G1 | 1.5 | 1396 | null | 1 |
| ref/acne | G3 | 0.8 | 1416 | null | 3 |
| ref/apc | G3 | 1 | 1410 | 0 | 2 |
| ref/lemaire | G3 | 0.3 | 1430 | 0 | 2 |
| ref/filippa | G3 | 1.1 | 1409 | 0 | 2 |
| ref/rodebjer | G3 | 1.2 | 1406 | null | 2 |
| ref/tekla | G2 | 0.5 | 1425 | 0 | 4 |
| ref/storymfg | G2 | 0.5 | 1427 | 0 | 2 |
| ref/studionicholson | G2 | 3.2 | 1347 | null | 2 |
| ref/kinfolk | G2 | 2.7 | 1362 | null | 2 |

## 读数

1. **本仓更收在栏内**：外边距 1.6–22.2vw（中位约 7.7）；Journal 22.2、Legal 15.9 最宽，Admin 1.6 最满。
2. **参照更接近满幅**：15 条里 13 条 ≤3.2vw（Schoolhouse 0、Ferm 0.2、Acne 0.8、Kinfolk 2.7），只有 Muuto 7.3、Mud 4.2 例外。
3. **V3 的“full-bleed”方向得到支持（仅文字证据）**：参照的**文字**贴边（0–7.3vw），本仓仍以容器内排版为主。**影像是否贴边未测**——`03-rendered.md` 的影像密度只能作间接信号。
4. **节间距不可用**：null/0 占比过高，需要另一种定义（如 section padding 的计算值），本轮不报。

## 垂直节奏：令牌消费与覆盖面

DOM 探针（v5）不可用后，改用机械审计。

| 项 | 实测 |
|---|---|
| `ai/tokens.css` 定义 | 1 行：`--m-space-section: clamp(3rem, 2rem + 4vw, 6rem)`（48→96） |
| `ai/site.css` 规则 | 1 条：`.sf-section { padding-block: var(--m-space-section) }` |
| 样张 HTML 的 `.sf-section` 覆盖面 | **49 处**（home 9；products 每条 3；cart 2；account 3；journal 2） |
| 样张自有 `storefront.css` 的 `space-section` | **0**（不另写 section 间距，继承 site.css） |

**读数**：令牌确实在驱动区块节奏，覆盖面 49 处；`storefront.css` 不另立第二套。**真正的缺口是形态**——它是连续 clamp（48–96），不是码表写的“三级 72/112/160”（O35）。

**下一步**：若要落实三级刻度，改的是令牌与消费者，不是再做测量。

## 与 04-synthesis 的关系

- 第 4 条“行宽与留白”从“仅字符/行”升级为“字符/行 + 文本外边距”；节间距仍缺。
- 这仍是**部分**证据：`ch` 换算未解（O37），留白只测了水平方向。