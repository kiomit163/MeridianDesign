# Meridian v1.9.0 · 发布检查单

> 结论：**规范层可发布、可使用**；审美验收未完成，且已按未完成状态发布。

## 一、版本与一致性

- 版本 **1.9.0**，七源由 `acceptance.test.mjs` A11 守护：`README.md`、`ai/tokens.json`、`ai/tokens.css`、`ai/meridian-ui.css`、`design-system.html`、`package.json`、`CHANGELOG.md`。
- 字节副本：`showcase/.../assets/vendor/meridian` 五份 CSS 与 `assets_md5.txt` 全等。

## 二、门禁矩阵（2026-12-04 实跑）

| 门 | 结果 |
|---|---|
| `node ai/validate.mjs .`（排除 fixtures） | 0 violations |
| `npm test` | 331 pass / 0 fail |
| `npm run showcase:lint` | 0 violations（333 存量记账） |
| `npm run showcase:static` | hard violations 0 |
| `npm run showcase:a11y` | PASS（12 页 × 5 视口 = 60 combos） |
| `npm run showcase:visual --check` | 300 shots, 0 failing |
| `npm run showcase:behavior` | PASS（43 checks） |
| `npm run showcase:perf` | PASS（LCP ≤2500ms、CLS ≤0.1） |

## 三、发布范围

**稳定（可依赖）**
- 令牌三层 + R01–R19；组件契约与状态矩阵；`docs/01`–`08`、`10` 的实现契约；内核 Batch 1（33 条登记）。

**实验（可用，可能变）**
- `docs/12` 判别层：四族码表、识别资产、成对比较协议、表达预算；以及 `reports/taste-bench-2026-12-04/` 的测量报告。

**未验证（不得作为验收）**
- 审美 PASS/FAIL（需真人面板）、品牌识别（1 页/品牌 + 内容泄露）、G4 参照（0/6）、四族码表的外部依据（未核验）。

## 四、未决决策

- `docs/00-open-decisions.md` 的 O28–O40：品牌族选择、Campaign 配额、动效上限、表面阶梯、三级节奏、display 词数、行宽单位、非对称口径、品牌识别可测性、码表归族维度。
- 内核 Batch 2 **已登记**（`docs/00-normative-kernel.md §7.6`）：M* 2、S* 1、J 15；状态契约 A/B/C 另计 S*；Batch 3（本地化、性能、邮件面）仍未收编。
- O28–O40 的推荐默认与签认人：`reports/release-1.9.0/DECISIONS.md`。

## 五、使用入口

- AI 编码：复制 `ai/`，读 `AGENTS.md`，跑 `npm run lint`。
- 人肉设计/评审：`docs/01 → 02 → 04`，界面契约看 `components/18`。
- 品牌接入：改 brand 色带 + `--m-font-display` + `--m-radius`，语义层零改动。

## 六、覆盖限制

- 未覆盖 Safari / Firefox、NVDA / VoiceOver；Linux 视觉基线为迁移前历史。
- `showcase` 深色主题与交互态不在机器门禁内；交互态需人工留证。
- 判别层全部为 J/X 级，未产出任何审美结论。

## 七、发布判定

- **可发布**：规范层与参考实现的机器证据齐全，版本与副本一致。
- **不可宣称**：审美达标、品牌识别成立、G4 已覆盖、四族码表已核验。