# 美术与视觉基线签字

> v5 见 `reports/gate-c-2026-11-29/SIGNOFF-2026-11-30.md`；v6（v1.8）见 `reports/re-sign-2026-12-02/APPROVAL.md`。

- **日期**：2026-11-29
- **批准人**：用户（对话内明确批准）
- **状态**：**全部 approved**（win32 v1/v2/v3/v4、linux v1/v2）

## 批准记录

| 版本 | 用户原话 | 内容 | 清单 |
|---|---|---|---|
| win32 v1 | “美术与 30 张 candidate 基线签字，批准” | 现方向 + 30 张 | `baseline-sha256-v1.txt` |
| win32 v2 | “win32 v2批准” | 首页/购物车 CTA，6 张变化 | `baseline-sha256-v2.txt` |
| linux v1 | “linux批准” | Docker Debian Chromium 156，30 张 | `baseline-sha256-linux-v1.txt` |
| win32 v3 | “win32 v3” + “批准” | 卡片 CTA 容器查询修复，30 张重生成 | `baseline-sha256-v3.txt` |
| linux v2 | “linux v2” + “批准” | 同上，Linux 30 张重生成 | `baseline-sha256-linux-v2.txt` |
| win32 v4 | “Gate B 停点3 签字，确认批准”（2026-11-29 23:17 落盘） | Gate B 修订：移动 44 热区、`sf-cartline`、display 字体收敛、关闭图层 `hidden/inert`、暖纸叙事带、演示种子显式触发；30 张对 v3 = 21 size-mismatch / 7 diff / 2 pass（`reports/gate-b-2026-11-29/STOP3-RE-SIGN-REQUEST.md`） | `reports/gate-b-2026-11-29/baseline-candidate/win32.sha256` |

## 当前批准基线

| 平台 | 路径 | 清单哈希 |
|---|---|---|
| win32 v4 | `.design-qa/expected/win32/` | `644190de…`（`sha256sum -c` 30/30 OK；签字后 `showcase:visual --check` 30 shots, 0 failing） |
| linux v2 | `.design-qa/expected/linux/` | `fe117698…`（`sha256sum -c` 30/30 OK）；**linux v3 待 Linux/CI 环境生成后另签** |

## 历史归档

- win32 v1：`screenshots/approved-v1/`（30 张）+ `baseline-sha256-v1.txt`
- linux v1：`screenshots/approved-linux-v1/`（30 张）+ `baseline-sha256-linux-v1.txt`
- win32 v2：**图片未单独归档**（生成 v3 时被覆盖）；v3 是其超集修复，其余 24 张不变。批准记录保留于此。
- win32 v3：`reports/gate-b-2026-11-29/screenshots/approved-v3/`（30 张，`sha256sum -c baseline-sha256-v3.txt` 30/30 OK，清单哈希 `f596a302…` 与原记录一致）

## 生效含义

1. win32 v4 与 linux v2 为**当前批准基线**；后续任何视觉变更必须重新生成并重新签字。
2. 视觉回归（`showcase:visual --check`）以对应平台 expected 为准；非预期 diff 即红。
3. Linux 基线由容器 Debian + Chromium 156 生成；CI Ubuntu 首跑需对比，若差异稳定则以 CI artifact 替换并重新签字。
4. 本次签字**不覆盖**：
   - 比较价的真实 30 天历史数据（结构已落地，当前为 demo fixture）；
   - 逐页重排；
   - 首页/购物车之外的卡片布局改动。
5. win32 v4 的覆盖范围 = `STOP3-RE-SIGN-REQUEST.md`「变化来源」六项（热区 / 组件 / 字体 / 状态 / 叙事 / 演示）；逐页重排与首页/购物车之外的卡片布局仍不在内；linux v3 未产出，linux 仍以 v2 为准。

## 复验方法

```bash
# win32 v4（当前 expected）
cd showcase/dtc-storefront/still-house/.design-qa/expected/win32
sha256sum -c ../../../reports/gate-b-2026-11-29/baseline-candidate/win32.sha256

# linux v2（当前 expected）
cd showcase/dtc-storefront/still-house/.design-qa/expected/linux
sha256sum -c ../../../reports/refine-2026-11-29/baseline-sha256-linux-v2.txt

# 归档（win32 v1 / linux v1）
cd showcase/dtc-storefront/still-house/reports/refine-2026-11-29/screenshots/approved-v1
sha256sum -c ../../baseline-sha256-v1.txt
cd showcase/dtc-storefront/still-house/reports/refine-2026-11-29/screenshots/approved-linux-v1
sha256sum -c ../../baseline-sha256-linux-v1.txt

# 归档（win32 v3）
cd showcase/dtc-storefront/still-house/reports/gate-b-2026-11-29/screenshots/approved-v3
sha256sum -c ../../../../reports/refine-2026-11-29/baseline-sha256-v3.txt
```
