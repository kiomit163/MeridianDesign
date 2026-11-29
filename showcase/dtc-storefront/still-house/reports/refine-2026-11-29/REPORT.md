# Still House × Meridian v1.7 · 精修报告

> 日期：2026-11-29 · 仓库：`D:\AiCode\Meridian Design` · 分支：`master`（**未提交**）
> 契约：`showcase/dtc-storefront/PROMPT-still-house-refine-2026-11-29.md`
> 授权：**L1**（本地读/改/测/截图；不 push / deploy / tag / 删分支）

## 1. 信封与授权

- OBJECTIVE：把 `still-house` 从冻结视觉原型精修为 v1.7 规范消费者，并建立防漂移门禁。
- SCOPE IN：`still-house/**`、showcase 门禁/配置/报告/基线、`ci.yml` 仅本地。
- SCOPE OUT：benchmark、`ai/tokens.css` 视觉值、无关工作树、真实支付/物流、新依赖。
- AUTONOMY：L1。DONE-WHEN：`verify` 与 `verify:showcase` 双 0；静态 47/47；运行时 12；视觉 10×3。
- 停止规则：NO_STOP 执行；SOFT_STOP 仅剩外部动作；HARD_STOP 破坏性/冲突/需法务。

**未提交说明**：工作树原有 590 条用户改动，其中 `still-house/**` 全部为 staged-but-uncommitted。为避免把用户工作混入提交，本次**未创建 commit**；所有改动可按文件审阅/回退。

**美术签字**：2026-11-29 用户依次批准 win32 v1、v2、v3 与 linux v1、v2。**win32 v3 / linux v2 为当前批准基线**。记录：[`APPROVAL.md`](APPROVAL.md)；清单：`baseline-sha256-{v1,v2,v3,linux-v1,linux-v2}.txt`。

## 2. 门禁结果（本机 Edge 作为 Chromium，非 Chrome）

| 门 | 命令 | 退出码 | 结果 |
|---|---|---|---|
| 单测 | `npm test` | 0 | 302/302 |
| 主 lint | `npm run lint` | 0 | validate + 302 |
| 主 verify | `npm run verify` | 0 | a11y/behavior/ax/i18n/l10n 全绿 |
| showcase lint | `node ai/validate.mjs showcase/... --config meridian.showcase.json` | 0 | 333 条 R18 存量记账，0 有效违规 |
| 静态 | `npm run showcase:static` | 0 | 47 页 · 0 硬违规 |
| 数据 | `npm run showcase:data` | 0 | 12/12（vendor 2 + data 10） |
| a11y（代表） | `npm run showcase:a11y` | 0 | 12 页 × 5 视口 = 60 combos |
| a11y（全量） | `npm run showcase:a11y:all` | 0 | **47 页 × 3 视口 = 141 combos**；CTA 改动后 index/cart 已复检 PASS |
| 视觉 win32 v3 | `npm run showcase:visual` | 0 | 30 张（10 页 × 375/768/1440）0 diff；**approved** |
| 视觉 linux v2 | Docker `node:24-bookworm` + Chromium 156 | 0 | 30 张；同容器 check 0 diff；**approved** |
| 行为 | `npm run showcase:behavior` | 0 | 26 checks（8 流程 + 首页/购物车 CTA + 标签完整性 + 市场 + XSS） |
| 性能 | `npm run showcase:perf` | 0 | LCP 128–196ms · CLS 0 |
| **统一入口** | `npm run verify:showcase` | **0** | 以上串联通过；CTA/比较价改动后已复跑 0 |

> Edge 与 Chrome 同内核但非同一二进制；运行时结论按 Chromium 记录。CI 使用 `browser-actions/setup-chrome`，需复跑。

## 3. 静态审计 before → after

| 指标 | before | after |
|---|---:|---:|
| 页面 | 47 | 47 |
| 图片 alt / provenance / 尺寸缺失 | 0 | 0 |
| 失效本地引用 | 0 | 0 |
| 重复 ID | 6 | **0** |
| 裸色（样张 HTML/CSS） | 0 | 0 |
| 非法内联样式（非自定义属性） | 0 | 0 |
| 未定义 token（无 fallback） | 0 | 0 |
| 未定义 `sf-` 类 | 3 | **0** |
| 定义未用 `sf-` 类 | 115 | 119（新增源层 notify/acc，基线锁定只降不升） |
| `!important` / 无理由 `outline:none` | 0 | 0 |
| 未转义 `innerHTML` 拼接 | 10 | **0**（启发式；全部走过 `esc()` 或 DOM API） |
| 过期硬编码交期 | 14 | **0**（订单历史保留） |
| 硬编码价格 | 441 | 441（运行时按市场换算，数据测试锁 PDP/card） |
| JSON-LD | Article 1 / AggrRating 0 / Breadcrumb 4 / AggregateOffer 0 | Article **2** / AggrRating **11** / Breadcrumb **15** / AggregateOffer **11** |

## 4. 变更清单（file → why → 条款）

### 4.1 门禁与接线

| 文件 | 改了什么 | 为什么 | 条款 |
|---|---|---|---|
| `ai/selfcheck/showcase-static.mjs` | 新增静态审计（HTML/CSS/JS） | 47 页可测；死类棘轮；token/裸色/ID/引用/innerHTML 探针 | §9 A3/A4/H1/H2/S1 |
| `ai/selfcheck/showcase-visual.mjs` | 新增零依赖 PNG 截图 + 像素 diff；按平台存基线 | 视觉回归；Windows/Linux 字体栅格化分离 | §9 Q3 |
| `ai/selfcheck/showcase-behavior.mjs` | 新增 8 流程 + 市场 + XSS 探针 | 键盘/焦点/回执/筛选/结账/灯箱/抽屉 | §9 Q2/V4–V7/S1/D2 |
| `ai/selfcheck/showcase-perf.mjs` | 新增 LCP/CLS 观测 | 性能预算 | §9 Q4 |
| `ai/selfcheck/showcase-data.test.mjs` | 新增数据一致性测试 | PDP 价格/评分/结构化数据/card/consent | §9 D1/D3/V8 |
| `ai/selfcheck/showcase-vendor-sync.test.mjs` + `assets_md5.txt` | MD5 闭合四件 | 防 vendored 漂移 | §9 A1 |
| `ai/validate.mjs` + `validate-config-flag.test.mjs` | 新增 `--config`（带测试） | 主仓 lint 不回归前提下接入 showcase | §7 W1.4 |
| `meridian.showcase.json` + `r18-showcase-baseline.json` | 专属配置 + R18 存量账本 | 内联自定义属性是品牌机制，R18 记账只减不增 | §7 W1.4/H2 |
| `package.json` | `showcase:*` / `verify:showcase` | 单入口 | §7 W1.5 |
| `.github/workflows/ci.yml` | 新增 `showcase` job + artifact | 失败隔离，上传 `.design-qa` | §7 W1.7 |

### 4.2 层与资产

| 文件 | 改了什么 | 为什么 |
|---|---|---|
| `assets/vendor/meridian/{tokens,brand-tokens,meridian-ui,site}.css` | 逐字节同步 `ai/` | 漂移归零 |
| `ai/site.css` | 页脚链接 24px 热区上移；accordion 展开 180° | 通用差异上游，删样张同值副本 |
| `storefront.css` | 删同值重复（contact aside/form、footer 链接、acc）；account/contact/histobar 只留差异；补齐 `sf-star--12`/`sf-mb-5`/`sf-span-all`；移动端输入地板；结账 320 收束；回执/CTA 样式 | A2/H2/Q1/V4 |
| `site.js` | `esc()` + DOM 构造（XSS）；价格/阈值/交期同源；市场换算；回执；变体四态；卡片 CTA；combobox；筛选计数/空态 | §3 S1/D1/D2/V1–V6 |

### 4.3 HTML（47 页）

| 变更 | 页数 | 依据 |
|---|---:|---|
| Reject all 提升为 primary（与 Accept 同权重） | 47 | SH-P0-07 |
| 宣告条/市场标签去掉冗余 `$`，价格由 `money()` 换算 | 47 | SH-P0-05/06 |
| 交期静态快照 → `Arrives in 3–5 business days`（JS 计算） | 13 | SH-P0-04 |
| 重复 ID `emptyart-t` → `emptyart-t-drawer` | 6 | SH-P1-01 |
| PDP AggregateRating + AggregateOffer + shipping/returns + Breadcrumb | 11 | SH-P1-04/05 |
| Journal Article | 1 | SH-P1-05 |
| 结账去掉未定义 `sf-coform` 类 | 1 | SH-P1-02 |
| size-guide 可滚动表格补 `role=region` / `aria-label` / `tabindex=0` | 1 | Q1（axe scrollable-region-focusable） |
| 首页精选 / 购物车推荐加单 CTA（沿用状态机） | 2 页 | V3（用户 2026-11-29 要求） |
| 比较价加 `data-compare-usd` + `30-day-low` 依据 + 测试 | 7 页 | D-01 / 商业规则 |
| 卡片脚部改容器查询：窄卡 CTA 独占一行、标签不压缩；宽卡右侧 | 全部 `.sf-pcard2` | V3（2026-11-29 修复“Add to cart 挤压换行”） |

### 4.4 契约文档

`DESIGN.md`、`SCREEN_SPEC.md`、`design.qa.yaml` 新增；`04-art-review.md` 记录美术审查（approved 2026-11-29）。

## 5. P0 / P1 状态

| ID | 状态 | 证据 |
|---|---|---|
| SH-P0-01/02/03（XSS） | **closed** | 静态 0 未转义 sink；行为探针 3/3 不执行 |
| SH-P0-04（交期） | **closed** | 静态 0 过期；订单历史保留；行为/数据测试 |
| SH-P0-05（价格双源） | **closed（运行时口径）** | 市场切换 UK/EU 0 残留 `$`；PDP/card 数据测试 |
| SH-P0-06（免运阈值） | **closed** | 阈值统一 12000 USD 分，展示按市场换算 |
| SH-P0-07（同意对等） | **closed** | 47 页同 variant；数据测试锁定 |
| SH-P1-01（重复 ID） | **closed** | 0 |
| SH-P1-02（未定义类） | **closed** | 0 |
| SH-P1-03（死类） | **ratchet** | 119 基线，`newDeadClasses=0` |
| SH-P1-04（评分/JSON-LD） | **closed** | 11/11 相等 |
| SH-P1-05（结构化数据） | **closed** | Article 2/2；Breadcrumb 15/15 |
| SH-P1-06（状态机） | **P0 部分 closed；P1/P2 Defer** | 变体/卡片/回执/combobox/筛选已过行为门；见 §6 |

## 6. Defer（owner/日期/理由）

| ID | 项 | 级别 | Owner | 日期 | 理由 |
|---|---|---|---|---|---|
| D-01 | 比较价真实 30 天历史数据 | P1 | 待定 | 2026-12-15 | 结构已落地（`data-compare-usd` + `compareAtVerified` + 测试）；当前值仍为 demo fixture，接后端后替换 |
| D-02 | 结账摘要/段落收束/Edit | P1 | 待定 | 2026-12-15 | 需重排结账信息架构，超出本地可验证范围 |
| D-03 | 媒体序列元数据（object/detail/glaze/scale/workshop） | P1 | 待定 | 2026-12-15 | 需摄影元数据；现有图序为视觉序列 |
| D-04 | 购物车行改挂源层 `sf-cartline` | P1 | 待定 | 2026-12-15 | 结构差异大，需逐页视觉回归 |
| D-05 | 数量 300ms 防抖 + 结账前 flush | P2 | 待定 | 2026-12-15 | 当前即时更新，无竞态证据 |
| D-06 | Linux 视觉基线首次生成 | — | CI | 首次 CI | Windows 基线已生成；CI 首跑记录 `expected/linux` |
| D-07 | `combination_missing` 态 | P2 | — | — | 样张 PDP 仅一维颜色，无组合维度 |

## 7. 覆盖率

| 层 | 覆盖 | 未覆盖 |
|---|---|---|
| 静态 | 47/47 页 + 样张自有 CSS/JS | vendor 内部规则（源层自身门禁负责） |
| 数据 | 47 页（价格/评分/结构化/consent/日期） | 订单历史金额（历史语义） |
| 运行时 a11y | **47/47 页 × 3 视口**（另 12 页 × 5 视口） | 无（另 12 页深视口为代表覆盖） |
| 视觉 | 10/47 页 × 3 视口 × 2 平台（win32 v3 + linux v2，均已签） | 37 页；抽屉/错误/空购物车等状态 |
| 行为 | 8 流程 / 22 checks | hover-only、触屏手势、真实支付 |
| 性能 | 3 页 | 其余 44 页 |
| 美术 | 8 页组人工审查 + 7 品牌时刻 + 用户签字（2026-11-29） | 未做逐页重排（签字确认的是现有方向） |

## 8. 截图索引

- 签字记录：`reports/refine-2026-11-29/APPROVAL.md`（含清单哈希）
- 对照页：`reports/refine-2026-11-29/before-after.html`（before/after 并排）
- before（W0，同步前）：`reports/refine-2026-11-29/screenshots/before-w0/`（30 张）
- after（v3 approved，卡片 CTA 容器查询修复）：`.design-qa/expected/win32/`（30 张）
- linux v2 approved：`.design-qa/expected/linux/`（30 张）
- v1 已签归档：`screenshots/approved-v1/`；linux v1 归档：`screenshots/approved-linux-v1/`
- diff：`.design-qa/diff/win32/`（check 通过时为空）

## 9. 风险与回滚

- **未提交**：任何文件可 `git checkout -- <file>` 回退（仅限本次改动文件）；用户原有 590 条改动未被触碰。
- vendored 同步会带来 v1.7 视觉变化；已用 before/after 基线与 0 diff 锁定。
- `readCart/readWish` 现在只接受 `CATALOG` 内 slug：未知/被篡改条目会被丢弃（预期安全行为）。
- `showcase:visual` 基线按平台分目录；CI Linux 首跑会生成自己的基线（artifact），第二次起才具备回归意义。
- 本机用 Edge；未在真 Chrome/Safari/Firefox、NVDA/VoiceOver 下复验。

## 10. 诚实声明

- **ran ≠ passed**：上表每个 PASS 都附命令与退出码；`npm run verify` 与 `verify:showcase` 均为 0。
- **implemented ≠ accepted**：win32 v3 与 linux v2 均已签（v1/v2 历史亦签）。比较价真实 30 天历史、逐页重排与 Rich Results/真实支付仍未验收。
- **deployable ≠ release-ready**：无真实支付/物流/税务；demo 明确标注；Rich Results 未调用外部校验。
- 未测项已在 §7 列明；未用“应该没问题”替代。
