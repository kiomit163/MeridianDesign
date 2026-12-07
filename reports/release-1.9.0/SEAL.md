# Meridian v1.9.0 · 定版封存（SEAL）

| 项 | 值 |
|---|---|
| 版本 | **1.9.0** |
| 定版日期 | 2026-12-04 |
| 封存时 HEAD | `7acbfac` |
| 工作区脏文件数 | 47（发布内容尚未提交，见下） |
| 视觉基线 | win32 v6（300 张），未重签 |

## 一、定版依据

| 门 | 结果 |
|---|---|
| `validate`（排除 fixtures） | 0 violations |
| `npm test` | 331 pass |
| `showcase:lint` | 0 violations |
| `showcase:static` | hard 0 |
| `showcase:a11y` | PASS（60 combos） |
| `showcase:visual --check` | 300 shots, 0 failing |
| `showcase:behavior` | PASS（43 checks） |
| `showcase:perf` | PASS（LCP ≤2500ms、CLS ≤0.1） |

## 二、关键文件哈希（MD5）

| 文件 | MD5 |
|---|---|
| `README.md` | `0659bfb19a05342df1822a4ae8b4565c` |
| `CHANGELOG.md` | `e92cc76d951241650d1258b382e6bf41` |
| `package.json` | `df0a26f034e1e830c39d255a50761896` |
| `ai/tokens.css` | `87b4c0da6e4feb6b14a0597c08d90fe9` |
| `ai/tokens.json` | `0de651d3b868df758d8cfe1a0b3262f9` |
| `ai/checks/r19-raw-tracking.mjs` | `f64738f6511f6e43b42d4b56bad435a4` |
| `docs/00-normative-kernel.md` | `4b120885d4f2e4dc54df26f2be7f8010` |
| `docs/12-taste-judgement.md` | `663322e39f2448b9502475e6d3500187` |
| `reports/release-1.9.0/READINESS.md` | `5a4766dfa22ddeee0a45e742a379185a` |
| `reports/release-1.9.0/DECISIONS.md` | `55bb2c7f1514cd8e0b66101f25c48ade` |

> 用途：日后若怀疑“定版内容被改过”，重算哈希即可；版本号相同但哈希不同，即视为漂移。

## 三、发布内容尚未提交

封存时 HEAD 仍停在 `7acbfac`（v1.8.0 提交），本轮 47 个改动/新增尚未 commit。
这份 SEAL 约束的是**文件内容**，不是某个提交；若要在 Git 里冻结，需要一次包含下列路径的提交（另行动作）：

- `docs/00-normative-kernel.md`、`docs/12-taste-judgement.md`、`docs/01`、`docs/03`、`docs/10`、`docs/00-open-decisions.md`
- `ai/tokens.css|json`、`ai/tailwind-theme.css`、`ai/checks/r19-raw-tracking.mjs`、`ai/selfcheck/{manifest,acceptance,fixtures/R19}`
- `README.md`、`CHANGELOG.md`、`package.json`、`package-lock.json`、`design-system.html`
- `reports/release-1.9.0/`、`reports/taste-bench-2026-12-04/`、`reports/spec-optimize-2026-12-04/`
- `showcase/.../assets/vendor/meridian/`（5 份 CSS + `assets_md5.txt`）

## 四、冻结规则

- 定版后：**措辞/错字 = 1.9.1**；新增令牌/规则 = 1.10；删令牌/语义重指向 = 2.0 + 迁移说明。
- 已签视觉基线不得因定版后改动而重签；确需重签走 `re-sign` 流程。
- 本 SEAL 不覆盖 `reports/taste-bench-2026-12-04/` 的后续测量——那是实验层，可继续更新，但不得反过来改定版条款。