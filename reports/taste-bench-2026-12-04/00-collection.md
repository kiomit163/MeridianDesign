# taste-bench 2026-12-04 · 采集记录（22 条准入）

> 探针：`_audit/meridian-refine-2026-12-04/probe-bench-v3…v9.mjs`（同一测量体，逐批改 `TARGETS`/输出名/端口）。视口 1440×900，headless Chrome，全部双跑。
> 结论：**G1 6/6 · G3 8（6–9 区间内）· G2 8（≥6）· G4 0/6**，共 **22 条准入**；失败 18 条（G1 2 + G3 3 + G2 9 + G4 4）全部入表。双跑 **0 个 unstable**。
> 偏置核验只完成「数量」与「失败记录」两项；「差异显著」与「不想学」需设计负责人签认，**未签认前不写「取样无偏」**。

## 一、方法与判定

- 通道：`headless`。日期：2026-12-04。
- **title + 最终 URL 双校验**：任一不含预期品牌名即作废。
- **遮挡即作废**：`position: fixed` 且面积 ≥12% 视口 → 首屏读数记 `null`，整条不进准入。
- **双跑稳定**：同版本连跑两次，关键量差异 >20% 标 `unstable`。本批 0 个。
- 未测记 `null`，不推断；不做跨地域换算。

## 二、G1 · 高端家居 / 器物（6/6）

| # | 参照 | 最终 URL · title | 档 | 首字族 | 字符/行 | 可交互 | 非对称（仅 grid） | 表面 |
|---|---|---|---|---|---|---|---|---|
| 1 | Schoolhouse | `https://schoolhouse.com/` · Schoolhouse | 4（18/28/40/62） | Sentinel | 53 | 63 | 1/8 = 12.5% | — |
| 2 | Mud Australia | `https://mudaustralia.com/` · Mud Australia | 2（20/28） | NeueHaasUnicaPro-Light | 80 | 14 | 5/8 = 62.5% | — |
| 3 | Ferm Living | `https://fermliving.com/` · Ferm Living | 3（14/18/32） | canela / teka | 50 | 68 | 6/18 = 33% | 5 |
| 4 | HAY | `https://www.hay.com/` · HAY.com | 2 | — | null | 14 | 0/0（未检出 grid） | 1 |
| 5 | Muuto | `https://www.muuto.com/` · MUUTO.COM | 7 | — | 35 | 17 | 3/8 = 37.5% | 5 |
| 6 | Fritz Hansen | `https://fritzhansen.com/` · FRITZ HANSEN | 5 | — | null | 18 | 1/3 = 33% | 5 |

> `字符/行` 是每行字符数，不是 CSS `ch`；`0/0` 是未检出 CSS grid，不等于无非对称（O37 / O38）。

## 三、G3 · 欧洲极简（8，配额 6–9）

| # | 参照 | 最终 URL · title | 档 | 字符/行 | 可交互 | 非对称（仅 grid） | 表面 | 备注 |
|---|---|---|---|---|---|---|---|---|
| 1 | Acne Studios | `acnestudios.com/hk/en/home` · Acne Studios | 1 | 48 | 17 | 4/33 = 12% | 2 | HK 地域 |
| 2 | A.P.C. | `https://www.apc.fr/` · A.P.C. Paris | 3 | 46 | 155 | 18/58 = 31% | 2 | 可交互极端值 |
| 3 | Lemaire | `https://www.lemaire.fr/` · LEMAIRE | 3 | 68 | 88 | 7/11 = 64% | 2 | 非对称高值 |
| 4 | Filippa K | `filippa-k.com/jp/en` · FILIPPA K | 3 | 81 | 16 | 2/5 = 40% | 2 | JP 地域 |
| 5 | Our Legacy | `https://www.ourlegacy.com/` · Our Legacy | 1 | 97 | 10 | 1/3 = 33% | 2 | 长行 + 低密度 |
| 6 | Ganni | `ganni.com/ja-jp/home` · GANNI | 1 | 21 | 29 | 1/15 = 6.7% | 5 | **CJK 页**，字符数不可比 |
| 7 | By Malene Birger | `bymalenebirger.com/jp/en/` · By Malene Birger | 2 | 202 | 18 | 0/1 = 0% | 1 | 202 疑为测量伪影 |
| 8 | Rodebjer | `https://rodebjer.com/` · Rodebjer | 3 | 106 | 12 | 1/5 = 20% | 2 | 长行 |

## 四、G2 · 编辑化内容电商（8，配额 6–9）

| # | 参照 | 最终 URL · title | 档 | 字符/行 | 可交互 | 非对称（仅 grid） | 表面 | 备注 |
|---|---|---|---|---|---|---|---|---|
| 1 | Tekla | `https://teklafabrics.com/` · Tekla Fabrics | 0 | 61 | 73 | 0/3 = 0% | 4 | 未检出可见 h1–h3 |
| 2 | Story mfg | `https://www.storymfg.com/` · Story mfg. | 2 | 144 | 13 | 0/1 = 0% | 3 | 长行 |
| 3 | Studio Nicholson | `japan.studionicholson.com/` · STUDIO NICHOLSON | 3 | null | 76 | 4/7 = 57% | 4 | JP 地域 |
| 4 | Norse Projects | `https://norseprojects.com/` · Norse Projects | 1 | 101 | 8 | 5/11 = 45% | 1 | 低密度 |
| 5 | Phaidon | `https://www.phaidon.com/en-int` · Home | Phaidon | 2 | 44 | 100 | 9/20 = 45% | 16 | 表面极端值 |
| 6 | Kinfolk | `https://www.kinfolk.com/` · Home - Kinfolk | 3 | 52 | 52 | 8/19 = 42% | 3 | — |
| 7 | The Future Perfect | `https://www.thefutureperfect.com/` · The Future Perfect | 3 | 51 | 89 | 0/0（未检出 grid） | 2 | Futura 三档；cookie 横幅 4% 不遮挡 |
| 8 | Aesop（archive） | `web.archive.org/web/20261203162321/https://www.aesop.com/` · Aesop USA | 6（14/16/18/30/31/36） | 57 | 36 | 0/0（未检出 grid） | 5 | archive 通道；快照 2026-12-03；渲染 2026-12-04；快照读数可能失真 |

> G2 的八条仍以「有编辑气质的商店」为主，不是纯内容出版商；被拦 7 条（Toast 含 archive 限流）；Aesop live 被拦、archive 已准入。这是本组的取样缺口。

## 四之二、G4 · 运营后台（0/6，通道受限）

公开演示实例实测 4 条，全部不合格——后台参照无法用同一套无头管道取得：

| 目标 | 结果 | 证据 | 处置 |
|---|---|---|---|
| shadcn dashboard | 品牌校验失败 | 最终 URL 含 shadcn，但 title 为站点标语、不含品牌名 | 按双校验作废 |
| Tremor demo | 渲染失败 | `chrome-error://chromewebdata/` | 作废 |
| Filament demo | 登录墙 | 跳 `/login`，title「Login - Filament Demo」 | 作废；不登录 |
| Directus demo | 重定向 | 落到 `directus.com/contact` 销售页 | 作废 |

> 结论：G4 只能走 `human` 通道（公开截图 / 演示视频帧 + 来源 URL），或由负责人提供可用的演示租户。前者不需要登录，但读数需人工量取；后者本轮不做。

## 五、失败记录（G1 2 + G3 3 + G2 9，共 14 条，全部作废）

| 目标 | 结果 | 证据 | 处置 |
|---|---|---|---|
| &Tradition | 遮挡 | `fixed` 覆盖层 99% 视口（class `init`） | 首屏 null，作废 |
| Vitra | 挑战页 | title「请稍候…」 | 作废 |
| Arket | 拒绝 | title「Access Denied」 | 作废 |
| Toteme | 遮挡 | title 通过，但存在 fixed 覆盖层 | 首屏 null，作废 |
| Jil Sander | 拒绝 | title「Access Denied」 | 作废 |
| Toast | 遮挡 | `fixed` 覆盖层 | 首屏 null，作废 |
| Aesop | 挑战页 | title「请稍候…」 | 作废 |
| Snow Peak | 挑战页 | title「请稍候…」 | 作废 |
| Monocle | 遮挡 | `fixed` 覆盖层 | 首屏 null，作废 |
| SSENSE | 挑战页 | title「请稍候…」 | 作废 |
| MR PORTER | 拒绝 | title「Access Denied」 | 作废 |
| Toast（archive） | 限流 | title「Too many requests」 | 作废 |
| Monocle（archive） | 404 + 遮挡 | title「Page not found」 | 作废 |
| Cereal（archive） | 无标题 | title 为空；快照 2024-04-15 | 作废 |

## 六、读数解读

1. **标题档 0–7**：22 条里中位 **3 档**；本仓 0–2。缺口方向成立，但 V1 的「3–5 档」高于参照中位，是目标而非现状描述；必须按原型分列。
2. **字符/行 21–202**：排除 CJK 与 202 伪影后为 35–144。本仓 30–68 落在下沿附近。单位是字符而非 `ch`（O37），跨地域与全出血段落都会抬高读数，不能直接判达标。
3. **非对称 0/1–9/20**：小分母让百分比剧烈跳动（`0/1` = 0%，`1/15` = 6.7%），且只覆盖 CSS grid（O38）。只能作为「layout 观察」，不能作为硬判据。
4. **表面 1–16**：Phaidon 16 是极端值；口径未锁（O34），不作判据。
5. **地域偏置**：Acne→HK、Filippa K / By Malene Birger / Studio Nicholson→JP、Ganni→JA。与品牌默认市场不同，读数只代表该地区的渲染。

## 七、偏置核验（§五 第 7 条）

| 组 | 数量 | 差异显著候选 | 「品质成立但不想学」候选 | 状态 |
|---|---|---|---|---|
| G1 | 6/6 | Schoolhouse（4 档）、Mud（80 字符/行、62.5%） | Muuto（7 档、35 字符/行） | 候选具备，待签认 |
| G3 | 8 | Lemaire（64% 非对称、88 可交互）、Our Legacy（97 字符/行） | Ganni（CJK 页、1 档） | 候选具备，待签认 |
| G2 | 8 | Story mfg（144 字符/行）、Phaidon（16 表面、100 可交互）、The Future Perfect（Futura 三档、89 可交互）、Aesop（archive，6 档、36 可交互） | Tekla（0 档） | 候选具备，待签认 |

> 数量与失败记录已核；「差异显著」的判定标准未锁，「不想学」是人的判断。三项都签认之前，任何一组都不能写「取样无偏」。

## 八、下一步

- **G4 6 条**：后台在登录墙后，不爬营销页。用 Polaris / Carbon / Primer 的公开 pattern，按 `human` 记录来源 URL 与页面角色。
- **成对比较**：24 张截图（本仓 9 + 参照 15），5–8 人、每人 20 对、每对 5 秒；BT + bootstrap，只报分位。
- **外部效标**：感知价格五档、加购二选一、停留/滚动深度，至少两项方向一致。

## 九、可复现性与限制

- 原始读数：`bench-run1/run2`（首轮双跑，Schoolhouse/Mud）、`bench-probe-v3/v4`（G1+G3 首批）、`v5`（G3）、`v6`（G2）、`v7`（G3+G2）、`v8`（10 条双跑，含 `-run2`）、`v9`（G2 收尾，含 `-run2`）、`v12`（G2 三条筛选）、`v12b-run1/-run2`（The Future Perfect 双跑）、`v13`（Aesop/Toast archive 筛选）、`v13b-run1/-run2`（Aesop 双跑）、`v14`（Monocle/Cereal archive 筛选）。
- 38 个目标：**有效 20 条 + 失败 18 条**（G1 2 + G3 3 + G2 9 + G4 4）；连同此前 Schoolhouse / Mud，准入 **22 条**。
- 限制：单浏览器、单地域（见 §六.5）、无登录、无交互态；headless 读数不等于真实用户环境。
- 未测：品牌色面积、动效手势、影像主体占比、光线比——探针不采，`null` 不等于 0。
- 非对称只统计 `display: grid`（O38）；行宽单位未换算（O37）。