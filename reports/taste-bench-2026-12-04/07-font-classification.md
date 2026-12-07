# display 字族归类（2026-12-04）

> 目的：给四族码表第 2 行「display 字体」补 serif/sans 一维。
> 方法：取各页首个 heading 字族名；Schoolhouse / Mud 取自 `data/bench-run1.json`（首轮读数），其余取自 `data/bench-probe-*`。**只有名称本身含显式标记**（Sans / Serif / Grotesk / Helvetica / Futura / Baskerville / Noto）才归类；否则写 `unknown`，不凭记忆判。
> 性质：名称查表，**不是字形测量**；未逐页抓取厂商文档。

## 结果

| 组 | 页 | 首字族 | 类别 | 依据 |
|---|---|---|---|---|
| G1 | Schoolhouse | Sentinel | **unknown** | 无显式标记，待厂商页 |
| G1 | Mud Australia | NeueHaasUnicaPro-Light | **unknown** | 无显式标记 |
| G1 | Ferm Living | canela | **unknown** | 无显式标记 |
| G1 | HAY | ITCNewBaskervilleRoman | **serif** | 名称含 Baskerville（衬线体名） |
| G1 | Muuto | EuclidFlex | **unknown** | 无显式标记 |
| G1 | Fritz Hansen | HansenGrotesque | **sans** | 名称含 Grotesque |
| G3 | Acne Studios | Helvetica Now Text | **sans** | 名称含 Helvetica |
| G3 | A.P.C. | helvetica-neue-lt-pro | **sans** | 名称含 Helvetica |
| G3 | Lemaire | BrownStd | **unknown** | 无显式标记 |
| G3 | Filippa K | ui-sans-serif | **sans** | 名称含 sans-serif |
| G3 | Our Legacy | Neue Haas Unica | **unknown** | 无显式标记 |
| G3 | Ganni | Noto Sans JP | **sans** | 名称含 Sans |
| G3 | By Malene Birger | Ambiant-Regular | **unknown** | 无显式标记 |
| G3 | Rodebjer | Helvetica Neue Rodebjer | **sans** | 名称含 Helvetica |
| G2 | Tekla | （未记录） | **unknown** | 探针未取到字族 |
| G2 | Story mfg | Untitled Sans Regular | **sans** | 名称含 Sans |
| G2 | Studio Nicholson | Helvetica Neue | **sans** | 名称含 Helvetica |
| G2 | Norse Projects | Helvetica Neue LT Std | **sans** | 名称含 Helvetica |
| G2 | Phaidon | akzidenz-grotesk-next-pro | **sans** | 名称含 grotesk |
| G2 | Kinfolk | Kinfolk-Serif-Deck | **serif** | 名称含 Serif |
| G2 | The Future Perfect | FuturaBTWXX-CondensedLight | **sans** | 名称含 Futura（几何无衬线） |
| G2 | Aesop | SuisseIntl | **unknown** | 无显式标记 |

**计数**：可判 13/22（sans 11、serif 2）；unknown 9/22。

## 读数

1. **G1 的“衬线 display”码得不到样本支持**：6 条里只有 HAY 是显式衬线（Baskerville），Fritz 是 grotesque 无衬线，其余 4 条（Sentinel、NeueHaas、canela、EuclidFlex）名称无标记、待核。
2. **G3 / G2 以无衬线为主**：Helvetica 系、grotesk 系、Noto Sans 占多数；Kinfolk 是显式衬线。
3. **不能据此改码表**：13 条可判不足以支撑“某族用衬线”的结论；只能说明“衬线不是 G1 的普遍特征”。

## 下一步

- 9 条 unknown 需逐页查厂商文档（Canela、Sentinel、Brown、Ambiant、EuclidFlex、SuisseIntl、Neue Haas——覆盖 Mud 与 Our Legacy 两行、Tekla）。
- **2026-12-04 尝试**（逐页实测）：Canela 的正文抽取仅含许可协议文本；Sentinel 跳 `/lander`；Brown 返回可读正文但无类别词；Suisse Intl 请求 `/fonts/suisse-intl/` 落到 `/fonts/suisse/`，正文同样无类别词。四者都拿不到可引用类别，故仍为 `unknown`；不据此改判。
- 即便全部补齐，也只是“名称归类”，仍不等于字形测量；码表第 2 条最多升为“部分（更完整）”。