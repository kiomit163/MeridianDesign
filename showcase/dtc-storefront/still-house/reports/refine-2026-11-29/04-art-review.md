# 04 · 美术审查（W4 · approved）

> 状态：**approved**（2026-11-29 用户签字，见 `APPROVAL.md`）。批准现有方向 + 首页/购物车 CTA + win32 v1/v2 与 linux 三套基线；逐页重排不在本次签字范围内。
> 依据：`docs/10-art-direction.md` §1/§4/§6/§7；`DESIGN.md` §6；三视口截图 `.design-qa/expected`。

## 1. 结论摘要

- 样张原有美术方向（编辑化栅格、Fraunces 标题、摄影序列、克制留白）**保留**。
- 本次 W1–W3 只改了“可测性与状态”：未重做版式、未换字体、未改摄影。
- 每页仍只有一个主张；未见 docs/10 §7.3 的硬反模式（hero+渐变卡+徽章墙、8 张等宽卡、紧迫感横幅）。
- 美术结论：**approved**（2026-11-29 用户签字）；逐页主张与品牌时刻如下。

## 2. 逐页组：一个主张

| 页面组 | 唯一视觉主张 | 现兑现方式 | 反模式检查 |
|---|---|---|---|
| 首页 | 安静的恒久：物件凭使用赢得位置 | `sf-hero-bleed` 立场句 “Objects that earn their place.”；工坊带；页脚承诺 | 无渐变卡、无徽章墙 |
| Collections | 被策展的章节 | 编辑化分栏 + 材质微距 | 无 8 张等宽卡 |
| PLP | 少而好：让物件呼吸 | 4:5 媒体、每卡 ≤1 徽章、筛选在侧栏 | 筛选 chrome 未压过商品 |
| PDP | 制作的证据 | 全貌→微距→使用→细节；maker note；维修承诺 | 首屏未塞规格表 |
| Journal | 工坊报道 | 68ch 正文、引用块、出血图、文中物件 | 非博客卡片网格 |
| Cart/Checkout | 没有意外 | 承诺行、平静摘要、字段错误 | 无紧迫感横幅、无 drip pricing |
| Account | 保管，不是仪表盘 | 订单时间线、Reorder/Repair | 非后台式数据密度 |
| 空/错/404 | 仍有下一步 | 空态插画 240×160 + 一个主行动 | 非死胡同 |

## 3. 七个品牌时刻（前台）

| # | 时刻 | 证据 | 状态 |
|---|---|---|---|
| 1 | 字标 Fraunces + 品牌色 | `.sf-brand--still` + `--m-brand-mark: #0F6B57` | ✅ |
| 2 | 宣告条品牌底反白 | `.sf-announce` + `--m-brand-band-bg/fg` | ✅ |
| 3 | 首屏立场句 | `index.html` `.sf-hero-bleed` | ✅ |
| 4 | 营销区块品牌色/影像 | 工坊带 + `--m-brand-band-*` | ✅ |
| 5 | `accent` 实底徽章 | `m-badge--solid m-badge--emphasis`（Last of the run） | ✅ |
| 6 | 空态插画 240×160 单线 | `.sf-emptyart`（1.5px line + 单一强调色） | ✅ |
| 7 | 页脚品牌语 + 注册信息 | `.sf-footer__reg` + 品牌语 | ✅ |

> 首页组已兑现 7/7；其余页面组按模板继承，≥3 的下限满足。

## 4. 本次美术相关变更（W3 状态）

| 变更 | 视觉影响 | 判断 |
|---|---|---|
| PLP 卡片单 CTA | 卡片脚部新增一枚小按钮；移动端常显 | 服从“状态完备”，未改变版式主张 |
| 加购回执 | 底部固定条（4s） | 不抢焦点；不使用 modal 遮罩 |
| 售罄/低库存注记 | 购买箱一行小字 | 文案克制，不使用红色紧迫感 |
| 市场标签去掉冗余 `$` | 选项文字少一个符号 | 减少歧义 |
| 结账页窄屏隐藏 “Secure checkout” | 320px 不溢出 | 信息让位于可用性 |

## 5. 字体/影像/间距/动效抽查

- 字体：H1 与字标 Fraunces；正文 Inter；字重仅 400/500/600/700；12px 地板。
- 影像：411 张全部 `data-provenance="photograph"`；4:5 / 3:2 / 16:9 比例类；首屏 eager，其余 lazy。
- 间距：4px 网格；section 用 `--m-space-section`；容器 `--m-container-storefront`。
- 动效：入场 450–600 token；`prefers-reduced-motion` 守卫存在（组合层 keyframes + tokens 兜底）。
- 焦点：单一焦点环；无未登记的 `outline:none`。

## 6. 反模式登记

- 未发现“同页混用两种影像背景”“抠图白底+投影贴纸”。
- 比较价（`sf-price--compare`，7 页）缺少后端 30 天最低价依据；**P1 Defer**（无后端，owner: 待定，2026-12-15）。
- 未新增假评论、假库存、假倒计时；库存来自 `CATALOG.variants[].stock`（demo fixture）。

## 7. 签字结果与遗留决定

1. ✅ **已签**：win32 v1/v2/v3 与 linux v1/v2（当前基线 v3 + linux v2），2026-11-29。
2. ✅ **已决**：首页精选与购物车推荐也加单 CTA（v2 已签）。
3. ✅ **已决/结构落地**：比较价补 30 天最低价依据（`data-compare-usd` + `compareAtVerified`）；真实历史数据待后端替换。
