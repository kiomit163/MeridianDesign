# 交接清单：还需要你提供的三样（2026-12-04）

> 规范层与企业级门禁已完成；下面三项是“真正兑现 2026 审美”的决定性输入。
> 每项都给出最小格式，收到后可直接跑现成命令。

## 1. 六位评委

- **人数**：6（范围 5–8），其中至少 2 位未参与实现。
- **工作量**：每人 20 对 + 24 页场景识别，约 30 分钟。
- **你只需给**：名单与时间；`judgeId` 用 `j1`…`j6`。
- **我这边已就绪**：`01-panel-plan.md`、`tools/taste-judge-serve.mjs`、`tools/taste-judge.mjs`。

## 2. G4 后台截图（6 条）

- **每条字段**：`id`、`sourceUrl`、`role`、`capturedAt`、`file`。
- **role 四选一**：`list` / `form` / `empty` / `bulk`。
- **要求**：公开可访问来源，或你方演示租户；不登录第三方系统。
- **示例**：

```json
{"id":"g4/orders-list","sourceUrl":"https://example.com/admin/orders","role":"list","capturedAt":"2026-12-05","file":"_audit/taste-judge/g4/orders-list.png"}
```

## 3. 品牌多页（品牌项解 blocked）

- **现状**：每个参照品牌只有 1 页，缺熟悉化阶段 → 品牌项 `blocked`（O39）。
- **需要**：每品牌 ≥3 页（2 页熟悉 + 1 页测试）；**盲测面板内的 15 个参照品牌** = 30 张新截图（全部 22 条准入见 `00-collection.md`）。
- **至少**：若只补 2–3 个品牌，只能做小样本，不能改 `blocked` 结论。
- **字段**：品牌名、3 个页面 URL、截图文件、截图日期。

## 收到后我会跑

```
node tools/taste-judge.mjs analyze judge-j1.jsonl --map _audit/taste-judge/key.json --out report-j1.md
node tools/taste-judge.mjs ident ident-j1.jsonl --out ident-j1.md
```

6 份合并后再跑一次，得到本仓在参照分布中的分位与场景准确率。

## 现在就能做的（不需要你）

- display 字族归类（人工查表，标 `unknown` 的不猜）。
- 三级节奏若获裁定，改令牌与消费者（O35）。