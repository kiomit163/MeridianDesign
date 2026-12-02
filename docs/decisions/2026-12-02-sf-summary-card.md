# 决策页 · `.sf-summary-card` 归类（2026-12-02）

> 状态：**已裁定并落地**。批准来源：用户 2026-12-02 会话指令「视觉基线重签、质量证据、版本发布，以及 .sf-summary-card 的归类决策页全部完成」。
> 上级规范：`docs/02-color-system.md` §5.2 卡片三分法、`components/18-component-contracts.md` Card。

## 1. 问题

`docs/02 §5.2` 把摘要卡 `.sf-summary-card` 列入「工具 / 交易卡 / 默认内容卡」并规定 e1 轻阴影，但 Still House 的实际实现是 `--m-bg-band` 弱填充、无阴影、无描边。规范与消费点不一致，必须在以下两种归类中选一个：

| 选项 | 含义 | 影响 |
|---|---|---|
| A · 默认 e1 卡 | 白色台面 + 无描边 + `--m-shadow-e1` | 与 v1.8「默认卡无描边 + 轻阴影」一致；购物车/结账/账户摘要卡统一为浮起卡面 |
| B · tinted 弱化档 | `--m-bg-band` / `--m-card-bg-tinted` 平铺，无阴影 | 保留摘要卡的安静感；但需从规范 e1 示例中移出，并登记为品牌/样张弱化档 |

## 2. 决策

**选 A：`.sf-summary-card` 归入默认 e1 卡。**

理由：

1. 摘要是交易/工具卡，不是嵌套卡或装饰卡；按 `docs/02 §5.2` 的三分法应消费默认卡分离信号。
2. v1.8 已把「无描边 + e1」定为默认卡唯一分离方式；保留 tinted band 会让同一页面出现两套卡片语言。
3. 白画布上的白卡（1.00:1）在 v1.8 由 e1 阴影承担分离，不再需要灰色底或描边；摘要卡正是这一场景。
4. 弱化档保留给显式声明的场景（嵌套、密集工具区）；摘要是页面级交易卡，不属于该场景。

## 3. 落地

- `showcase/dtc-storefront/still-house/assets/css/storefront.css`：`.sf-summary-card` 改 `background: var(--m-bg-surface)` + `box-shadow: var(--m-shadow-e1)`；不新增装饰描边。
- `docs/02-color-system.md` §5.2：保留 `.sf-summary-card` 在 e1 行，并指向本决策页。
- `showcase/dtc-storefront/still-house/reports/re-sign-2026-12-02/`：视觉基线 v6 重签覆盖本变更。
- `CHANGELOG.md` v1.8.0：登记本决策与实现。

## 4. 验收

- 计算样式：`.sf-summary-card` 的背景为 `--m-bg-surface`、`box-shadow` 为 e1、无可见描边。
- 视觉基线 v6 的购物车、结账确认、订单/退货摘要页通过 `showcase:visual --check`。
- 若未来要恢复 tinted 弱化档，必须显式声明 `data-surface="tinted"` 或本决策替代版本，不能靠局部 `background` 覆盖默认卡。
