# 美术与视觉基线签字

- **日期**：2026-11-29
- **批准人**：用户（对话内明确批准）
- **状态**：**全部 approved**（win32 v1/v2/v3、linux v1/v2）

## 批准记录

| 版本 | 用户原话 | 内容 | 清单 |
|---|---|---|---|
| win32 v1 | “美术与 30 张 candidate 基线签字，批准” | 现方向 + 30 张 | `baseline-sha256-v1.txt` |
| win32 v2 | “win32 v2批准” | 首页/购物车 CTA，6 张变化 | `baseline-sha256-v2.txt` |
| linux v1 | “linux批准” | Docker Debian Chromium 156，30 张 | `baseline-sha256-linux-v1.txt` |
| win32 v3 | “win32 v3” + “批准” | 卡片 CTA 容器查询修复，30 张重生成 | `baseline-sha256-v3.txt` |
| linux v2 | “linux v2” + “批准” | 同上，Linux 30 张重生成 | `baseline-sha256-linux-v2.txt` |

## 当前批准基线

| 平台 | 路径 | 清单哈希 |
|---|---|---|
| win32 v3 | `.design-qa/expected/win32/` | `f596a302…`（`sha256sum -c` 30/30 OK） |
| linux v2 | `.design-qa/expected/linux/` | `fe117698…`（`sha256sum -c` 30/30 OK） |

## 历史归档

- win32 v1：`screenshots/approved-v1/`（30 张）+ `baseline-sha256-v1.txt`
- linux v1：`screenshots/approved-linux-v1/`（30 张）+ `baseline-sha256-linux-v1.txt`
- win32 v2：**图片未单独归档**（生成 v3 时被覆盖）；v3 是其超集修复，其余 24 张不变。批准记录保留于此。

## 生效含义

1. win32 v3 与 linux v2 为**当前批准基线**；后续任何视觉变更必须重新生成并重新签字。
2. 视觉回归（`showcase:visual --check`）以对应平台 expected 为准；非预期 diff 即红。
3. Linux 基线由容器 Debian + Chromium 156 生成；CI Ubuntu 首跑需对比，若差异稳定则以 CI artifact 替换并重新签字。
4. 本次签字**不覆盖**：
   - 比较价的真实 30 天历史数据（结构已落地，当前为 demo fixture）；
   - 逐页重排；
   - 首页/购物车之外的卡片布局改动。

## 复验方法

```bash
# win32 v3（当前 expected）
cd showcase/dtc-storefront/still-house/.design-qa/expected/win32
sha256sum -c ../../../reports/refine-2026-11-29/baseline-sha256-v3.txt

# linux v2（当前 expected）
cd showcase/dtc-storefront/still-house/.design-qa/expected/linux
sha256sum -c ../../../reports/refine-2026-11-29/baseline-sha256-linux-v2.txt

# 归档（win32 v1 / linux v1）
cd showcase/dtc-storefront/still-house/reports/refine-2026-11-29/screenshots/approved-v1
sha256sum -c ../../baseline-sha256-v1.txt
cd showcase/dtc-storefront/still-house/reports/refine-2026-11-29/screenshots/approved-linux-v1
sha256sum -c ../../baseline-sha256-linux-v1.txt
```
