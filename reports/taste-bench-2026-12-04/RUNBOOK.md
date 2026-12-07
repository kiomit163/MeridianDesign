# 参照集采集 · 运行手册（2026-12-04 起）

> 配套：`00-collection.md`（第一批结果）、`data/`（原始读数）。协议本体在 `docs/12-taste-judgement.md §五`，本文件只给可执行步骤。

## 1. 加目标并采集

1. 复制探针：`_audit/meridian-refine-2026-12-04/probe-bench-v3.mjs` → `probe-bench-vN.mjs`。
2. 只改三处：`TARGETS`（`url` / `group` / `name`）、输出文件名、`port`（每次换一个，避免占用）。
3. 运行：`node _audit/meridian-refine-2026-12-04/probe-bench-vN.mjs`。
4. **同版本再跑一次**，输出改 `-run2.json`，端口再换；两次都必须保留。

## 2. 判定（缺一列作废）

- `title` 与 `finalUrl` 都含预期品牌名；否则作废。
- `blockingOverlay: true` → 首屏类读数全为 `null`，整条不进准入。
- `error` 或 title 为挑战页/拒绝页（“请稍候…”、“Access Denied”）→ 作废。
- 双跑任一关键量差异 >20% → 该维度标 `unstable`，不得作依据。
- 准入表五列：最终 URL + title / 日期 + 通道 / 实测值 / 可借鉴→变量 / 禁区。

## 3. 通道

| 通道 | 何时用 | 记录要求 |
|---|---|---|
| `headless` | 公开可渲染页 | 探针 JSON + 双跑 |
| `archive` | 反爬/挑战页；用带日期快照 | 快照 URL（含时间戳）+ 原站 URL + 渲染日期；读数可能失真，需标注 |
| `human` | 登录墙后的后台；公开截图 | 来源 URL + 截图日期 + 页面角色；不登录、不写操作 |

## 4. G4 的替代路径

不把 `linear.app` / `attio.com` 营销页当后台参照。用公开后台设计系统的 pattern 文档（Polaris / Carbon / Primer）取「列表 / 表单 / 空态 / 批量操作」四类，按 `human` 记录来源 URL。

## 5. 成对比较（P1）

### 材料

- 24 张：本仓 9 页 + 参照 15 页。
- 同视口 1440×900，同宽度，去 logo；每张只保留首屏 + 一屏半。

### 面板

- 5–8 人，至少 2 人未参与实现；实现者不得自评。
- 每人 20 对，随机配对，同原型内优先；每对 5 秒。

### 记录

```jsonl
{"pairId":"p001","left":"still-house/pdp","right":"ref/acne-pdp","winner":"left","judgeId":"j1","ts":"2026-12-05T10:00:00Z"}
```

### 分析

```
node tools/taste-judge.mjs pairs manifest.json --key key.json --exclude repo/admin --per-judge 20 --seed 1 --anchor repo --out pairs.json
node tools/taste-judge-serve.mjs --pairs pairs.json --key key.json --shots shots --judge j1 --port 8791
node tools/taste-judge.mjs analyze judge.jsonl --map key.json --out report.md
```

- manifest 形如 `{ "items": [{ "id": "repo/pdp", "group": "repo" }, ...] }`。
- 盲测时加 `--map _audit/taste-judge/key.json`，把标签还原成 id；面板流程见 `01-panel-plan.md`。
- 场景识别准确率：`node tools/taste-judge.mjs ident ident-j1.jsonl --out ident-j1.md`。
- 输出：胜负、强度（log）、分位、bootstrap 95% CI；对数 <30 只报区间，区间宽度 >8 标「退化」。
- 实现：`ai/lib/taste-judge.mjs`（配对 + MM 拟合 + bootstrap），测试在 `ai/selfcheck/taste-judge.test.mjs`。

## 6. 外部效标

感知价格（五档）、加购意愿（二选一）、停留/滚动深度；至少两项方向一致，三联指标才成立。

## 7. 禁止

- 不凭记忆补参照页的机制描述。
- 不把营销页当后台参照。
- 不把第三方截图提交进仓库；只提交读数 JSON。
- 不用单次采集作结论；双跑不一致的维度不入表。