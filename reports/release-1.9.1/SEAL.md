# Meridian v1.9.1 · 定版封存（SEAL）

| 项 | 值 |
|---|---|
| 版本 | **1.9.1**（patch） |
| 定版日期 | 2026-12-04 |
| 封存时 HEAD | `7acbfac` |
| 工作区脏文件数 | 47（发布内容尚未提交） |
| 上一版 | v1.9.0（`reports/release-1.9.0/SEAL.md`，历史保留） |

## 一、1.9.1 是什么

- **只补发布说明与封存**：O32–O40、README 状态分层、发布三件套、Batch 2 分级、`docs/12` 后续演化。
- **不改**令牌、规则、组件契约、视觉基线；因此没有重跑 `showcase:visual`，1.9.0 定版的 300/0 记录仍有效。

## 二、定版依据（1.9.1 实跑）

| 门 | 结果 |
|---|---|
| `validate`（排除 fixtures） | 0 violations |
| `npm test` | 331 pass（A11 七源 = 1.9.1） |
| vendored 字节副本 | 5 份全等，md5 重算 |

## 三、关键文件哈希（MD5）

| 文件 | MD5 |
|---|---|
| `README.md` | `0aa327ed66c7e5e89beff704bcce1eef` |
| `CHANGELOG.md` | `2f43966cf13799bf0fda2fbf56f232d6` |
| `package.json` | `a9b82a7325dc35d0b4fd57c1cc59828d` |
| `package-lock.json` | `4bf0986e83912203c0cfbd0b79f2a7e4` |
| `ai/tokens.css` | `0097235ecc7aa4a0f5c727119edebb2a` |
| `ai/tokens.json` | `26ca1f5230aef079a1a8cea2056973ed` |
| `ai/meridian-ui.css` | `855a2bbf31f5742ce12736d2121b49a8` |
| `design-system.html` | `8cedd440fbc78e8047e824939b110524` |
| `docs/00-normative-kernel.md` | `4b120885d4f2e4dc54df26f2be7f8010` |
| `docs/12-taste-judgement.md` | `663322e39f2448b9502475e6d3500187` |
| `reports/release-1.9.0/READINESS.md` | `5a4766dfa22ddeee0a45e742a379185a` |
| `reports/release-1.9.0/DECISIONS.md` | `55bb2c7f1514cd8e0b66101f25c48ade` |

## 四、版本与冻结

- 七源：`README.md`、`ai/tokens.json`、`ai/tokens.css`、`ai/meridian-ui.css`、`design-system.html`、`package.json`、`CHANGELOG.md`。
- 冻结规则沿用 1.9.0 SEAL：措辞/说明 = patch（1.9.x）；新增令牌/规则 = 1.10；删令牌/语义重指向 = 2.0。
- 1.9.1 的改动均属发布说明，**未触及规范条文与实现**；若日后出现与该声明不符的差异，以本表哈希为准。