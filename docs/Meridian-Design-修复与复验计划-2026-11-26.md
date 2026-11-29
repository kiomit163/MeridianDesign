# Meridian Design 修复与复验计划

**协议：** Review-to-Remediation Protocol v1.0  
**状态：** 计划态；`EXECUTE_FLAG=false`，未修改任何代码  
**日期：** 2026-11-26  
**基线：** `e60e850905d63d1ba17c07278c78560d7cac2982`（`master`，`e60e850 feat(release): v1.7.0 — wiring gate, baseline remediation, neutral & border pass`）  
**工作树：** 仅存在既有未跟踪目录 `visual-review-2026-11-06/`；不得删除、覆盖或静默纳入提交。

> 本计划是基于证据的修复与复验方案，不保证无缺陷，也不是上线许可。修复完成 ≠ 可上线。

---

## A. 运行时绑定

| 字段 | 绑定值 | 状态 |
|---|---|---|
| REPORT_SOURCE | [Meridian-Design-深度评审报告-2026-11-26.md](file:///C:/Users/TXZ/AppData/Local/Temp/meridian-design-review-2026-11-26/Meridian-Design-深度评审报告-2026-11-26.md)；SHA-256 `e15418542eba949b412e5cddc2dae3b853e79a16c28501e42f5c66d844d5821d` | 已确认 |
| EXCLUSIONS | 无 | 已确认 |
| DEPLOY_ASSUMPTION | 当前为本地静态 HTML 原型、`file://`、headless Chrome、Node 门禁；不是生产电商运行时 | 已确认 |
| DOMAIN_RUBRIC | 报告验收项 + WCAG 2.2 AA 目标 + Core Web Vitals 目标 + 通用输入边界；业务规则未提供处不臆造 | 已确认，含显式假设 |
| REVIEW_FINGERPRINT | 见 A.4；部分完整 | 部分未知 |
| UPSTREAM_BIAS | 见 C.4 | 已确认 |
| CONSTRAINTS | 只读产计划；不改代码；无时间/成本预算；使用现有 Node、npm、CDP、Chrome、axe-core；不引入生产后端 | 未提供，按默认约束 |
| OUTPUT | Markdown，中文 | 已确认 |
| EXECUTE_FLAG | `false` | 已确认 |

### A.1 DOMAIN_RUBRIC 的显式假设

1. **可访问性目标**为 WCAG 2.2 AA；axe 只是选定规则的自动检测，不是 WCAG 符合性认证。
2. **性能目标**沿用报告所述 Core Web Vitals：LCP ≤2.5s、INP ≤200ms、CLS ≤0.1，p75，移动与桌面分别评估。当前静态部署假设下只能建立 lab 与字节门禁，字段 p75 属于未验证项。
3. **视口**采用报告已有的 320、375、768、1440；主题采用 default/dark；若实现支持 auto，则 auto 必须与等价显式主题一致。
4. **通用输入边界**为 0、空、极值、非法类型、边界 ±1；凡涉及价格、库存、税费、退款、折扣、权限与法规的业务规则，标记“通用默认，待业务确认/法务复核”。
5. **本地化市场**采用报告列出的 en、de、ar、en-CA、fr-CA；真实语言质量与法务语义不由自动化替代。
6. **功能范围**以报告 §九 的旅程矩阵为上限；未列出的业务能力不自行新增为 finding。

### A.2 上游审查指纹

| 项 | 值 |
|---|---|
| 审查日期 | 2026-11-26 |
| 仓库/入口 | `D:\Meridian Design` 当前工作树 |
| 上游主要入口 | `npm run verify`；CI validator 命令；CDP 浏览器检查；axe-core 4.14；规范与源码阅读 |
| 页面范围 | `design-system.html` + 11 个 `prototypes/*.html` |
| 浏览器矩阵 | 1440/375 × default/dark = 48 组 |
| axe 规则集 | `wcag2a`、`wcag2aa`、`wcag21a`、`wcag21aa`、`wcag22aa` |
| 上游排除项 | 报告未载；本次计划排除项为“无” |
| 未知字段 | Chrome 版本、CDP 脚本哈希、Node 版本、完整 validator 参数 |
| 环境观察 | 当前 shell `node` 为 v22.11.0；仓库 CI 声明 Node 24；二次审查前必须固定并记录实际版本，禁止混用 |

### A.3 两次审查的口径要求

二次审查必须重建并冻结以下内容后才可执行：

- axe-core 与 harness 脚本版本及哈希；
- Chrome 版本、启动参数、视口与主题设置；
- 12 页面清单、axe tags、阻断级别；
- validator 命令、baseline 路径与缺失策略；
- locale、测试数据、字体与图片夹具版本。

若无法重建同一口径，二次审查标为“不可比”，不得用不同口径宣称已关闭。

---

## B. 输入归一化与完整性校验

### B.1 完整性结果

- [x] 报告可读
- [x] findings 可枚举：归一化为 26 条
- [ ] 各条均有精确 `path:line`：M-03、M-09、M-12、M-13、M-14、M-16、M-17、M-18、M-19 的精确行号或全量路径未被上游报告载明，标为 `unresolved`
- [x] 含覆盖声明：报告 §八、§九 及 §2.3
- [x] 含残余风险与漏报声明
- [x] 含部署假设：本次已补充确认
- [x] 含审查配置：部分字段未知，见 A.2

**结论：上游证据足以制定修复计划，但不足以把未载明的行号、Chrome/Node 版本或人工测试结果视为已知。** 上述缺项必须保留为证据缺口，不得补造。

### B.2 归一化 findings

| ID | 来源 | 位置 | 严重度 | 领域 | 证据 | 置信度 |
|---|---|---|---|---|---|---|
| M-01 | P0-1 | [package.json:8](file:///D:/Meridian%20Design/package.json#L8)、[.github/workflows/ci.yml:20](file:///D:/Meridian%20Design/.github/workflows/ci.yml#L20)、`ai/validate.mjs`（行号未载） | blocker | 治理/门禁 | 本地基线验证通过；同一工作树 CI 命令报告 616 条违规并退出 1；baseline 缺失可静默为 null | 高 |
| M-02 | P0-2 | [prototypes/02-dashboard.html:94](file:///D:/Meridian%20Design/prototypes/02-dashboard.html#L94)、`prototypes/06-builder.html`、[ai/admin.css:568](file:///D:/Meridian%20Design/ai/admin.css#L568) | blocker | 无障碍 | 375px 下 dashboard 2 个、builder 1 个 critical `button-name`；隐藏文本后无稳定名称 | 高 |
| M-03 | P0-3 | 多页面/多规范；精确路径未载 | blocker | 电商旅程 | 账户、售后、搜索恢复、价格税费、支付失败、复杂商品、权限审计等缺完整状态证据 | 中 |
| M-04 | P1-1 | [components/18-component-contracts.md:3](file:///D:/Meridian%20Design/components/18-component-contracts.md#L3)；六页面消费者（路径未逐一载明） | major | 契约/实现 | 六页 `data-slot=0`、`data-state=0`；强制契约无实现消费者 | 高 |
| M-05 | P1-2 | `prototypes/09-plp.html`（行号未载）、[ai/site.css:261](file:///D:/Meridian%20Design/ai/site.css#L261)、`storefront/10-storefront-plp.md`（行号未载） | major | 契约/交互 | 数字分页与 Load more 契约冲突；触屏 quick-add 常显与当前规范“移动端不显示”冲突；过期注释并存 | 高 |
| M-06 | P1-3a | [prototypes/10-pdp.html:181](file:///D:/Meridian%20Design/prototypes/10-pdp.html#L181)、[storefront/11-storefront-pdp.md:72](file:///D:/Meridian%20Design/storefront/11-storefront-pdp.md#L72) | major | 契约/信息架构 | 信息区 3 个 tab 违反 accordion-only 契约；画廊 4 个 tab 属合法用法 | 高 |
| M-07 | P1-3b | [prototypes/10-pdp.html:149](file:///D:/Meridian%20Design/prototypes/10-pdp.html#L149)、[storefront/11-storefront-pdp.md:48](file:///D:/Meridian%20Design/storefront/11-storefront-pdp.md#L48) | major | 交互/无障碍 | 无货 XL 点击后无 Notify 文案、弹窗、Toast 或 live-region；CTA 未变化 | 高 |
| M-08 | P1-4 | [prototypes/06-builder.html:188](file:///D:/Meridian%20Design/prototypes/06-builder.html#L188) | major | 无障碍/语义 | `role="separator"` 内含插入按钮；四组 axe 均报 serious `nested-interactive` | 高 |
| M-09 | P1-5 | design-system、dashboard、detail；精确选择器已载、行号未载 | major | 无障碍 | 375px：4 + 2 + 1 个 serious `scrollable-region-focusable` | 高 |
| M-10 | P1-6a、Art A | [docs/03-typography.md:30](file:///D:/Meridian%20Design/docs/03-typography.md#L30) | major | 视觉/字体 | 无字体文件、无 `@font-face`；浏览器字体数为 0；依赖系统衬线回退 | 高 |
| M-11 | P1-6b、Art B | `docs/10-art-direction.md`；首页/PLP/PDP 资源清单（行号未载） | major | 视觉/影像 | 首页 5、PLP 12、PDP 7 张图全部 SVG；无真实摄影、材质、使用、细节与视频证据 | 高 |
| M-12 | P1-7 | `DESIGN.md`、`SCREEN_SPEC.md`、`design.qa.yaml` 缺失；无 expected/actual/diff 基线 | major | 视觉权威/回归 | AX 快照不能证明视觉、字体、影像、间距或内容未漂移 | 高 |
| M-13 | P1-8 | `storefront/09-storefront-foundations.md`（行号未载） | major | 性能 | 有字节、图片、JS、字体预算；无执行器证明达标 | 高 |
| M-14 | P1-9a | `ai/selfcheck/runtime-l10n.mjs`、`docs/07-localization.md`（行号未载） | major | 本地化/门禁 | 随机词注入与占位替换不能证明真实 locale、复数、日期价格、language-of-parts 与法语文案 | 高 |
| M-15 | P1-9b | [components/18-component-contracts.md:102](file:///D:/Meridian%20Design/components/18-component-contracts.md#L102)、`docs/07-localization.md`（行号未载） | major | 契约/本地化 | `Price` 的 props 省略 `locale`，与同文档要求 `market + locale` 不一致 | 高 |
| M-16 | P1-10 | `docs/06-accessibility-compliance.md`（行号未载） | major | 规范/无障碍 | 2.4.11、2.5.8、3.3.8 的规范归纳过窄；小目标未经例外分析不应全判违规 | 高 |
| M-17 | P1-11 | `docs/06-accessibility-compliance.md`、`docs/10-art-direction.md`（行号未载） | major | 合规证据 | disclosure、CMP、库存文案、AI badge 的结构存在不等于真实性或法律充分性；撤回条款范围需法务确认 | 高 |
| M-18 | P1-12a | `prototypes/06-builder.html`（行号未载） | major | 平台生命周期 | 缺协作、评论/审核、定时发布、冲突、回滚、审计、权限与部分失败 | 中 |
| M-19 | P1-12b | `prototypes/07-reports.html`（行号未载） | major | AI 生命周期 | 缺 streaming、stop、tool/source、批准/拒绝、regenerate、provenance、failure、rollback | 中 |
| M-20 | P2-1 | [README.md:3](file:///D:/Meridian%20Design/README.md#L3)、`package.json`、`docs/00-open-decisions.md`（后两处行号未载） | minor | 文档治理 | README/package 仍为 v1.6.0；旧 wiring 32.9%、R18 692、`12-account.html` 等指标/引用过期 | 高 |
| M-21 | P2-2 | `docs/00-open-decisions.md`、`storefront/09-storefront-foundations.md`、`prototypes/09-plp.html`、`ai/selfcheck/runtime-a11y.mjs`（行号未载） | minor | 文档治理 | a11y 页数、已废除脚本规则、PLP 注释与开放决策 owner/退出条件不一致；PLP 注释子项归入 M-05 | 高 |
| M-22 | P2-3 | `design-system.html`（行号未载） | minor | 组件治理 | 87 个 specimen 不证明状态、键盘、内容、变体与跨主题/locale/断点质量 | 高 |
| M-23 | Art C | [docs/10-art-direction.md:39](file:///D:/Meridian%20Design/docs/10-art-direction.md#L39)、[docs/10-art-direction.md:168](file:///D:/Meridian%20Design/docs/10-art-direction.md#L168) | major | 艺术方向 | 灰底/实景不得混用与强制使用/上身序列可能冲突；一个命题、七品牌时刻、至少三时刻规则互相拉扯 | 高 |
| M-24 | Art D | `docs/10-art-direction.md`、原型范围（行号未载） | major | 艺术方向/版式 | 仅证明双栏 hero、网格、编辑图文等有限语汇；campaign、lookbook、复杂商品、跨品牌边界未证明 | 中 |
| M-25 | Art E | `docs/10-art-direction.md`、原型（行号未载） | minor | 动效 | reduced-motion 有意识，但无入场、揭示、抽屉/模态/Toast、加载、AI 进度与退化证据 | 中 |
| M-26 | 报告 §八 axe 表 | `design-system.html`；链接文本 `#c76`（行号未载） | major | 无障碍 | 1440 dark 与 375 dark 均报告 serious `link-in-text-block` | 高 |

### B.3 合并、拆分与未发现项

**显式拆分：**

- P1-3 拆为 M-06（信息 tabs）与 M-07（OOS notify）。
- P1-6 拆为 M-10（字体）与 M-11（影像）。
- P1-9 拆为 M-14（真实本地化）与 M-15（`Price` locale 契约）。

**显式合并：**

- Art A 与 P1-6a 指向同一字体缺口，合并为 M-10，保留两个来源标签。
- Art B 与 P1-6b 指向同一影像缺口，合并为 M-11，保留两个来源标签。
- P2-2 的 PLP 过期注释子项归入 M-05，其余归入 M-21；不丢失来源。

**非发现项：** 报告中的评分、基准对照、趋势判断、修复路线、验收清单、来源与附录均为叙述/证据，不进入 finding 主清单。

---

## C. 范围锁定与不变量

### C.1 不变量

1. 修复范围严格等于 M-01 至 M-26，共 **26/26**，无新增 finding。
2. “全部问题”仅指报告已列条目，不代表 Meridian 全部缺陷。
3. 新识别风险只进入“候选风险”，不进入主计划、不计覆盖率。
4. 非发现项、排除项、未覆盖路径、无法验证项、上游偏差与部署假设不因 findings 修完而自动关闭。
5. 不把计划态写成已修复；不把未验证写成不存在；不以工具自报基准替代本项目证据。
6. `EXECUTE_FLAG=false`，当前不得修改任何代码或仓库文档。

### C.2 接受风险 / won't-fix

**无已接受风险。** 当前未收到任何所有者书面接受，不得默认接受任何 blocker、major 或证据缺口。

进入接受流程时必须记录：

- finding id；
- 不接受修复的理由；
- 残余用户/商业/合规影响；
- 补偿措施；
- 接受人角色与书面记录；
- 复审日期。

### C.3 非发现项与未关闭清单

以下项目不进入 M 主清单，但必须进入残余风险：

1. 未执行 NVDA/JAWS/VoiceOver/TalkBack 人工测试。
2. 未验证生产支付、税务、库存、物流、CMP、邮件、客服与法务系统。
3. 未验证真实店铺 Core Web Vitals 字段 p75；静态部署假设下不能制造字段数据。
4. 未验证转化率、留存或商业收益。
5. 未完成 AI disclosure、一键撤回、EAA、GDPR、FTC、Omnibus 等法务结论。
6. Chrome/CDP/Node 版本和上游 harness 指纹不完整；当前 shell Node v22.11.0 与 CI Node 24 不一致。
7. 上游报告未载精确行号的多文件 finding 需要执行期定位；定位不得改变 finding 含义。
8. `visual-review-2026-11-06/` 是既有未跟踪截图目录，不作为本轮已批准视觉基线，不得删除。
9. OpenCodeReview 本次无 reviewable code changes，不构成额外 finding 或质量证明。
10. 报告中的 37/48 无 axe 违规只代表该矩阵，不代表 WCAG 全面符合。

### C.4 UPSTREAM_BIAS

- axe 覆盖有限，WCAG 2.2 标签规则不完整；
- 浏览器证据来自 `file://`、headless Chrome，不是生产网络与真实设备；
- 原型以静态成功路径为主，不能证明完整行为；
- 无人工 AT、字段性能、真实业务数据与法务结论；
- 部分 finding 为“证据缺口”，不是已证实的生产故障；
- 上游审查范围是当前工作树，不是完整产品代码库。

---

## D. 根因聚类与全局视角

### D.1 `finding → 根因组`

| 根因组 | 名称 | findings | 数量 |
|---|---|---|---|
| R1 | 门禁宣称的保证大于真实证据 | M-01、M-12、M-13、M-14 | 4 |
| R2 | 契约已声明但未形成执行接口 | M-04、M-05、M-06、M-07、M-15、M-22 | 6 |
| R3 | 响应式与语义可访问性实现缺陷 | M-02、M-08、M-09、M-26 | 4 |
| R4 | 旅程与高风险生命周期不完整 | M-03、M-18、M-19 | 3 |
| R5 | 艺术方向有意图、无生产资产与权威 | M-10、M-11、M-23、M-24、M-25 | 5 |
| R6 | 规范解释与合规证据不能支撑结论 | M-16、M-17 | 2 |
| R7 | 文档真值与治理漂移 | M-20、M-21 | 2 |
| **合计** |  |  | **26** |

### D.2 根因组分析（仅 R1–R6）

#### R1：门禁宣称的保证大于真实证据

- **经典问题：** false green / coverage theater。CI、baseline、axe 与 l10n 均能“变绿”，但绿的命题不同。
- **成熟解法：** 单一验证入口；baseline 显式且 fail-fast；按页面/视口/主题/locale 定义覆盖矩阵；把“未执行”写成阻断而非通过。适合本项目，因为现有 Node/CDP 基础已经存在。
- **Shotgun Surgery 判断：** 需要抽公共门禁编排，并同步 CI 与自检脚本。代价是首次统一后会暴露 baseline 内 616 条存量问题；不统一则继续制造错误信心。选择“抽公共层 + 同步入口”，不逐脚本散补。

#### R2：契约已声明但未形成执行接口

- **经典问题：** contract drift / documentation as implementation。`data-slot`、`data-state`、PDP accordion、PLP 分页和 `Price` locale 都属同一类。
- **成熟解法：** 组件状态机与槽位契约进入 primitive；关键状态由行为测试断言；文档只引用实现消费者。适合静态原型 + Node 门禁，因为可用 DOM 断言完成。
- **Shotgun Surgery 判断：** 需要统一契约执行层，而不是逐页补属性。代价是跨组件、原型和测试同步改动，且可能破坏旧选择器；选择“统一契约定义 + 分批接入消费者”。

#### R3：响应式与语义可访问性实现缺陷

- **经典问题：** accessible name 在响应式隐藏中丢失；交互角色嵌套；滚动容器只对指针可用。
- **成熟解法：** 在共享原型提供稳定可访问名称；按语义重组 DOM；为滚动区域提供可聚焦、命名和键盘滚动。适合现有 CDP 与 axe 门禁。
- **Shotgun Surgery 判断：** 名称与 separator 属共享层问题，应优先修 primitive/CSS；滚动区域可能在每页重复，需抽公共 wrapper 或移动表格模式。代价是触屏与视觉可能有轻微变化；不做同步散修。

#### R4：旅程与高风险生命周期不完整

- **经典问题：** happy-path prototype / missing failure-state design。Builder 与 AI 页面同样只证明“结果壳”。
- **成熟解法：** 先建立旅程 × 状态 × 角色 × 市场 × 设备矩阵，再逐旅程补证据；高风险动作必须有预览、权限、审计、回滚。适合静态原型阶段的部分状态演示，生产集成仍另列残余风险。
- **Shotgun Surgery 判断：** 不是散文件问题，而是缺领域模型与证据所有权。应建统一矩阵和状态词表，不逐页复制弹窗。代价是需要产品、设计、法务与工程共同确认范围。

#### R5：艺术方向有意图、无生产资产与权威

- **经典问题：** design system describes taste but does not deliver identity assets. 字体、摄影、规则冲突、版式语汇和动效都指向此根因。
- **成熟解法：** 建立资产管线、字体许可与 fallback、真实摄影序列、艺术规则冲突裁决、布局模板与动效规范；最终以批准截图作为视觉基线。适合本项目因为艺术方向文档已有较高质量的判断标准。
- **Shotgun Surgery 判断：** 应抽出资产/字体/规则单一来源，不以页面局部 CSS 解决。代价是资产采购、版权、性能和视觉回归成本高；不同品牌边界仍需产品决策。

#### R6：规范解释与合规证据不能支撑结论

- **经典问题：** compliance theater / abbreviated standard。规范把复杂标准缩成单一实现技巧。
- **成熟解法：** 以标准条款、例外与证据责任重写；建立市场 × 品类 × 角色 × 处理活动矩阵，由法务所有者签收。适合本项目因为文档已有结构，但需要外部专业确认。
- **Shotgun Surgery 判断：** 需统一“规范条款—实现—证据—所有者”表，不逐条补口号。代价是法务与产品参与，不能由设计系统单独闭环。

### D.3 全局视角

**依赖拓扑：**

1. 基线层：commit/tag、工作树快照、门禁指纹。
2. 公共口径层：单一 verify、axe 矩阵、DOM 契约、内容与法律词表。
3. 组件/原型层：搜索按钮、separator、滚动区域、PDP、PLP、builder、reports。
4. 旅程层：账户、订单、售后、搜索、支付、权限与 AI 生命周期。
5. 视觉/资产层：字体、影像、布局、动效与批准截图。
6. 文档/证据层：DESIGN.md、SCREEN_SPEC.md、design.qa.yaml、法务矩阵、性能报告。

**影响面：**

- 共享文件：`.github/workflows/ci.yml`、`package.json`、`ai/validate.mjs`、`ai/admin.css`、`ai/site.css`、`ai/selfcheck/runtime-a11y.mjs`、`components/18-component-contracts.md`。
- 页面：`02-dashboard`、`06-builder`、`09-plp`、`10-pdp`、`07-reports`、`design-system` 与滚动表格页。
- 文档：`README.md`、`docs/00-open-decisions.md`、`docs/03-typography.md`、`docs/06-accessibility-compliance.md`、`docs/10-art-direction.md`、`storefront/09`、`storefront/10`、`storefront/11`。
- 外部依赖：字体许可、真实摄影、法务、真实 locale 审校、生产 RUM；静态部署下不能伪造。

**口径单一来源：**

- 门禁以 `npm run verify` 为唯一入口；
- 契约以 `components/18-component-contracts.md` 为实现契约，文档不得省略必需参数；
- 视觉以 `DESIGN.md` + 批准截图为准；
- 艺术规则冲突必须先裁决再新增页面；
- 法律以法务矩阵为准，不以 badge/CMP 外壳代替。

**可回滚基线：** 当前 commit `e60e850` 可用；每个批次开始前必须建立该批次的可恢复基线并记录工作树快照。既有未跟踪截图不得因基线操作而丢失。无基线不得开始该批次。

---

## E. 修复项契约

### R-01 统一验证入口与 baseline fail-fast

- **对应 findings：** M-01
- **根因组：** R1
- **location：** [package.json:8](file:///D:/Meridian%20Design/package.json#L8)；[.github/workflows/ci.yml:20](file:///D:/Meridian%20Design/.github/workflows/ci.yml#L20)；`ai/validate.mjs`（行号未载）
- **改什么：** CI 调用与本地相同的 verify/lint 入口；为 baseline 与配置文件定义明确来源；baseline 缺失、不可读或格式错误时立即失败，不静默转为 `null`。
- **验收用例：**
  1. 正常提交 → 本地与 CI 使用同一命令、同一 baseline，退出码与违规计数一致。
  2. 临时移除 baseline → 门禁失败，错误信息明确“baseline 缺失”，不得以 0 违规通过。
  3. baseline JSON 损坏 → 失败并报告文件名与解析错误。
  4. 显式关闭 baseline → 只有带审批标记的命令可以执行，日志可追溯。
- **前置依赖：** 无。
- **回归风险：** 首次统一会暴露存量 616 条违规；可能使 CI 暂时红。
- **回滚方式：** 回滚 workflow、config 与 validator 的单一提交；保留失败证据。
- **优先级：** Blocker；工作量 S；风险 Medium。

### R-02 恢复共享搜索按钮的稳定可访问名称

- **对应 findings：** M-02
- **根因组：** R3
- **location：** [prototypes/02-dashboard.html:94](file:///D:/Meridian%20Design/prototypes/02-dashboard.html#L94)、`prototypes/06-builder.html`、[ai/admin.css:568](file:///D:/Meridian%20Design/ai/admin.css#L568)
- **改什么：** 在共享搜索控件上提供不依赖可见文本的可访问名称；移动端隐藏 `.lbl`/`.keys` 后名称仍存在；名称表达“搜索”，快捷键不是唯一名称。
- **验收用例：**
  1. 320/375/768/1440 × light/dark 下按钮均有非空 accessible name。
  2. 键盘聚焦后读屏朗读动作，不朗读未标注的 SVG 路径。
  3. 名称变化不改变视觉布局，焦点环可见。
  4. 页面中两个 dashboard 实例与一个 builder 实例全部通过。
- **前置依赖：** 无。
- **回归风险：** 名称重复或页面出现两个同名搜索入口，读屏上下文可能不足。
- **回滚方式：** 回滚控件属性/CSS 提交，保留 axe 复验记录。
- **优先级：** Blocker；工作量 S；风险 Low。

### R-03 移除 separator 内的嵌套交互

- **对应 findings：** M-08
- **根因组：** R3
- **location：** [prototypes/06-builder.html:188](file:///D:/Meridian%20Design/prototypes/06-builder.html#L188)
- **改什么：** 分隔线不再是交互控件语义容器；插入按钮移入独立 toolbar、drop zone 或普通容器；保留视觉分隔与插入能力。
- **验收用例：**
  1. 四组主题/视口 axe 均无 `nested-interactive`。
  2. Tab 顺序只到达“在此插入区块”按钮一次，separator 不被聚焦。
  3. 插入按钮 Enter/Space 可用，视觉分隔仍存在。
  4. 没有新增无名称按钮。
- **前置依赖：** 无。
- **回归风险：** 拖拽/插入区域结构改变，可能影响布局与焦点顺序。
- **回滚方式：** 回滚 builder DOM/CSS 提交。
- **优先级：** Major；工作量 S；风险 Low。

### R-04 修复移动滚动区域的键盘可达性

- **对应 findings：** M-09
- **根因组：** R3
- **location：** `design-system.html`、`prototypes/02-dashboard.html`、`prototypes/04-detail.html` 的滚动区域；精确行号未载
- **改什么：** 为横向滚动区域提供键盘聚焦、可见焦点、可读名称与方向键滚动；或改成不需要横向滚动的移动布局。覆盖 design-system 4 处、dashboard 2 处、detail 1 处。
- **验收用例：**
  1. 375px 下七个区域均可 Tab 到达并有可见焦点。
  2. 聚焦后方向键可滚动，滚动边界不会把焦点困住。
  3. 区域有可读名称，不把表格全部内容作为名称。
  4. axe 无 `scrollable-region-focusable`，键盘用户可读到完整单元格。
- **前置依赖：** 无；建议与 R-06 同步验证。
- **回归风险：** 新增 `tabindex` 可能造成焦点噪声；移动表格重排风险更高。
- **回滚方式：** 回滚各页滚动 wrapper 或移动表格提交；不得通过隐藏横向内容规避。
- **优先级：** Major；工作量 M；风险 Medium。

### R-05 修复 design-system 深色链接辨识

- **对应 findings：** M-26
- **根因组：** R3
- **location：** `design-system.html` 中 `a[href$="#c76"]`（行号未载）
- **改什么：** 在正文文本块中提供不依赖颜色差异的链接可辨识方式；确保深色主题下对比、下划线/边界或等价非颜色提示可用。
- **验收用例：**
  1. 1440 dark 与 375 dark 均无 `link-in-text-block`。
  2. 链接与周围文本对比达到 AA 目标；不只用颜色区分。
  3. 焦点态可见，键盘可达。
- **前置依赖：** 无。
- **回归风险：** 下划线可能影响排版密度；需保留现有链接视觉语言。
- **回滚方式：** 回滚链接样式提交。
- **优先级：** Major；工作量 S；风险 Low。

### R-06 扩展官方无障碍矩阵与键盘测试

- **对应 findings：** M-02、M-08、M-09、M-26
- **根因组：** R1/R3
- **location：** [ai/selfcheck/runtime-a11y.mjs:14](file:///D:/Meridian%20Design/ai/selfcheck/runtime-a11y.mjs#L14)、CI a11y step（行号未载）
- **改什么：** 将 12 页面纳入官方矩阵；在 320/375/768/1440 × default/dark 下先设置视口再执行 axe；阻断 serious/critical；增加搜索名称、separator、滚动区域、链接辨识的键盘断言；保留 AX 树测试作为补充，不替代 axe。
- **验收用例：**
  1. 官方门禁覆盖 12 页面，不再只有 6 页。
  2. 人为注入一个 `button-name`、一个 nested-interactive、一个 scrollable 问题，门禁均变红。
  3. 12 页面 × 目标视口 × 主题的阻断结果与扩展矩阵一致。
  4. 纯键盘任务路径通过；report 已知四项无 critical/serious。
- **前置依赖：** R-01、R-02、R-03、R-04、R-05。
- **回归风险：** 首次扩展会暴露额外存量问题；运行时间增加。
- **回滚方式：** 回滚 harness 与 CI step；不得把新增规则直接降级为 warning 来规避。
- **优先级：** Blocker（覆盖保障）；工作量 M；风险 Medium。

### R-07 实现 `data-slot` / `data-state` 契约

- **对应 findings：** M-04
- **根因组：** R2
- **location：** [components/18-component-contracts.md:3](file:///D:/Meridian%20Design/components/18-component-contracts.md#L3)；Button、Input、Dialog、Drawer、DataTable、Toast、Price、VariantSelector、BuyRow 实现（路径未逐一载）
- **改什么：** 在关键 primitive 与 composition 上落地稳定槽位与状态值；状态枚举按契约封闭；增加会被故意破坏的 DOM/behavior 测试；禁止用类名替代机器契约。
- **验收用例：**
  1. 九个组件的关键 slot 均可由 `data-slot` 定位；缺失时测试失败。
  2. mutation 状态 idle/pending/optimistic/confirmed/failed/rolledback 可验证。
  3. permission 与 AI output 状态按契约值出现，未知值不得默认成功。
  4. 主题切换不改变槽位与状态语义；六页检查不再为 0。
- **前置依赖：** 无；建议 R-02/R-03 完成后实施。
- **回归风险：** 现有选择器/测试可能依赖类名；跨组件改动面大。
- **回滚方式：** 按组件分批回滚，保留契约测试；不得整体撤销后继续用文档冒充实现。
- **优先级：** Major；工作量 L；风险 High。

### R-08 统一 PLP 分页与 quick-add 交互契约

- **对应 findings：** M-05
- **根因组：** R2
- **location：** `prototypes/09-plp.html`、[ai/site.css:261](file:///D:/Meridian%20Design/ai/site.css#L261)、`storefront/10-storefront-plp.md`
- **改什么：** 由设计所有者裁决唯一分页契约。默认按报告现行规范执行 Load more + 进度文案；若改为数字分页，必须先修改规范并记录理由。同步处理 fine pointer/coarse pointer 下 quick-add 的显示规则，删除与权威规范冲突的原型注释。
- **验收用例：**
  1. 页面只出现一种分页机制；数字分页与 Load more 不混用。
  2. 加载中、加载失败、到达末尾均有可见且可被辅助技术感知的状态。
  3. fine pointer 与 coarse pointer 的 quick-add 行为分别测试，结果与批准的规范一致。
  4. 过期注释不再与规范/渲染冲突。
- **前置依赖：** 设计所有者书面裁决；`DOMAIN_RUBRIC` 未提供分页业务规则时，默认执行报告现行契约。
- **回归风险：** 可能影响商品发现效率、触屏转化路径和视觉密度；不得以转化率未经证实的理由改契约。
- **回滚方式：** 回滚 PLP 页面/CSS/规范三者的同一变更集。
- **优先级：** Major；工作量 M；风险 Medium。

### R-09 将 PDP 信息区改为 accordion

- **对应 findings：** M-06
- **根因组：** R2
- **location：** [prototypes/10-pdp.html:181](file:///D:/Meridian%20Design/prototypes/10-pdp.html#L181)、[storefront/11-storefront-pdp.md:72](file:///D:/Meridian%20Design/storefront/11-storefront-pdp.md#L72)
- **改什么：** 移除信息区 tablist，改为默认可展开的 accordion；保留画廊 tablist；关键信息不藏在折叠后不可见的位置，键盘与读屏可访问。
- **验收用例：**
  1. 信息区不存在 `role="tablist"`；画廊 4 个 tab 仍保留。
  2. Description 默认展开；键盘可展开/折叠每个区块，状态可朗读。
  3. 关键配送/退货信息在默认页面可发现，不被错误隐藏。
  4. 200% 缩放与 375px 下不溢出、不丢失控件。
- **前置依赖：** R-07 的 state 语义（可并行，但验收以 R-07 契约为准）。
- **回归风险：** 内容长度导致页面高度变化；SEO/锚点可能受影响。
- **回滚方式：** 回滚 PDP 信息区结构提交，保留旧 tab 的截图以便对比。
- **优先级：** Major；工作量 M；风险 Medium。

### R-10 实现 PDP 无货尺码 Notify me

- **对应 findings：** M-07
- **根因组：** R2
- **location：** [prototypes/10-pdp.html:149](file:///D:/Meridian%20Design/prototypes/10-pdp.html#L149)、[storefront/11-storefront-pdp.md:48](file:///D:/Meridian%20Design/storefront/11-storefront-pdp.md#L48)
- **改什么：** 无货尺码保持可发现并可操作，触发明确的到货通知路径；提交成功/失败/重复/无效邮箱均有可感知反馈；不伪装成可加购。
- **验收用例：**
  1. 键盘和指针触发 XL 均出现 Notify 流程；未选择尺码时的错误路径清晰。
  2. 提交中、成功、失败、重复订阅均有文案和 live-region/状态反馈。
  3. 空值、非法邮箱、极长输入、网络失败不会静默成功。
  4. 不改变可售尺码加购路径；CTA 与通知流程不混淆。
- **前置依赖：** R-07 状态语义；真实邮件后端未提供，静态部署只能验证前端状态。
- **回归风险：** 新增流程增加交互复杂度；真实通知服务未验证。
- **回滚方式：** 回滚 PDP 库存交互提交；保留失败状态样例。
- **优先级：** Major；工作量 M；风险 Medium。

### R-11 统一 `Price` 的 `market + locale` 契约

- **对应 findings：** M-15
- **根因组：** R2
- **location：** [components/18-component-contracts.md:102](file:///D:/Meridian%20Design/components/18-component-contracts.md#L102)、`docs/07-localization.md`
- **改什么：** 将 `locale` 纳入 `Price` 必需 API 或明确由上层不可省略地注入；市场与 locale 同时参与格式化；文档、组件 props、测试与调用点一致。
- **验收用例：**
  1. 缺少 market 或 locale 时契约测试失败，不静默使用默认值。
  2. en-US、de-DE、ar、en-CA、fr-CA 的价格格式符合预期；0、负数、极值、非法类型有明确结果。
  3. 同一金额在不同市场不出现错误的货币符号或分隔符。
  4. 200% 缩放与 RTL 下价格不截断。
- **前置依赖：** 市场/币种业务规则需产品确认；未确认处标“通用默认，待业务确认”。
- **回归风险：** API 破坏性变化，调用点可能遗漏。
- **回滚方式：** 分阶段兼容层回滚；不得同时保留两套未声明口径。
- **优先级：** Major；工作量 M；风险 High。

### R-12 校正无障碍规范条款解释

- **对应 findings：** M-16
- **根因组：** R6
- **location：** `docs/06-accessibility-compliance.md`（行号未载）
- **改什么：** 重写 2.4.11、2.5.8、3.3.8 的规范表述：覆盖遮挡场景、间距/内联/等价/UA/essential 例外、密码管理器/粘贴/对象识别等替代方式；保留“自动检查非符合性认证”的声明。
- **验收用例：**
  1. 每条规范都能对应至少一个反例与一个验收证据。
  2. 小目标不再被一刀切判定；例外有判定表。
  3. 登录/验证码替代路径明确覆盖密码管理器与粘贴。
  4. 文档不声称 axe 通过等于 WCAG 符合。
- **前置依赖：** 无；建议 R-06 前完成口径。
- **回归风险：** 规范放宽可能被误用；必须保留例外判定责任。
- **回滚方式：** 回滚文档提交，保留旧版本对照。
- **优先级：** Major；工作量 S；风险 Low。

### R-13 建立组件质量合同

- **对应 findings：** M-22
- **根因组：** R2
- **location：** `design-system.html` 及组件文档（行号未载）
- **改什么：** 将 87 个 specimen 从“存在展示”升级为“质量合同”：每个组件记录状态、键盘、内容规则、变体、主题/locale/断点覆盖；缺失状态列为未完成，而不是默认合规。
- **验收用例：**
  1. 每个组件有状态清单，关键状态至少有一个可执行检查或批准截图。
  2. 新组件无法只靠展示页进入“完成”状态。
  3. 组件文档与 R-07 的 DOM 契约一致。
  4. 抽查 10 个组件可追溯其状态、规则与证据。
- **前置依赖：** R-07、R-12。
- **回归风险：** 87 个组件的补证工作量可能被低估。
- **回滚方式：** 回滚组件质量清单与对应测试；不得删除旧 specimen 证明。
- **优先级：** Minor（治理债）；工作量 L；风险 Medium。

### R-14 建立并填充电商旅程 × 状态覆盖模型

- **对应 findings：** M-03
- **根因组：** R4
- **location：** 报告 §九 所涉多页面/多规范；精确路径未载
- **改什么：** 建立统一矩阵：旅程 × happy path / empty / loading / error / partial / timeout / permission / recovery / audit；先锁定账户、订单、退货退款、搜索、结账、价格税费、库存促销、权限审计的范围与所有者；静态阶段以可执行原型/规范证据填充，生产集成另列。
- **验收用例：**
  1. 报告 §九 每一行都有范围决定、所有者、状态证据或书面接受风险。
  2. 账户/订单/退货/退款至少具备 happy、empty、error、timeout、permission、recovery 证据。
  3. 结账具备地址、运费、税费、钱包、3DS、失败保留与重试证据。
  4. 搜索具备建议、无结果、纠错、筛选/排序 URL 与恢复路径。
  5. 价格/库存/促销/税费不出现假数据被当作真实计算模型。
- **前置依赖：** R-06、R-07；产品/业务范围确认。
- **回归风险：** 范围过大导致长期无闭环；不得用“已画页面”替代行为证据。
- **回滚方式：** 矩阵与各旅程分批提交；每批可独立回滚。
- **优先级：** Blocker（商业签收）；工作量 XL；风险 High。

### R-15 补齐 Builder 发布与协作生命周期

- **对应 findings：** M-18
- **根因组：** R4
- **location：** `prototypes/06-builder.html`
- **改什么：** 在原型层补齐协作、评论/审核、定时发布、冲突、回滚、审计、权限与部分失败的可验证状态；真实后端不在静态部署假设内，必须明确标注为未验证集成。
- **验收用例：**
  1. draft、review、scheduled、published、failed、rolledback 状态均可演示。
  2. 冲突与权限失败有恢复路径与审计记录，不只显示 Toast。
  3. 高风险发布有预览、确认、取消与回滚。
  4. 静态原型证据与生产集成缺口分别标注。
- **前置依赖：** R-07、R-14。
- **回归风险：** 多角色状态复杂；若后端未定义，原型可能虚构能力。
- **回滚方式：** 按 builder 生命周期提交回滚；保留已验证状态截图。
- **优先级：** Major；工作量 L；风险 High。

### R-16 补齐 AI 输出生命周期

- **对应 findings：** M-19
- **根因组：** R4
- **location：** `prototypes/07-reports.html`；AI 组件/文档（路径未载）
- **改什么：** 展示 streaming、stop、tool/source activity、批准/拒绝、regenerate、provenance、failure classes 与 rollback；高风险 AI 动作必须有人工检查点；不得把生成结果默认标为已接受。
- **验收用例：**
  1. 生成中可停止；停止后不再追加内容且状态明确。
  2. 工具/来源活动可见，批准/拒绝状态可被辅助技术感知。
  3. 失败、超时、权限拒绝、引用缺失有不同状态，不归一为“成功”。
  4. 回滚会恢复到可验证的前一状态；provenance 不被隐藏。
- **前置依赖：** R-07、R-14；真实 AI 服务未提供，状态以夹具演示。
- **回归风险：** AI 状态可能变成装饰；必须用状态测试约束。
- **回滚方式：** 回滚 reports/AI 组件变更；保留失败演示数据。
- **优先级：** Major；工作量 L；风险 High。

### R-17 建立合规证据矩阵

- **对应 findings：** M-17
- **根因组：** R6
- **location：** `docs/06-accessibility-compliance.md`、`docs/10-art-direction.md`、provenance 说明
- **改什么：** 按市场 × 商品类别 × 角色 × 处理活动建立法务复核矩阵；把 disclosure badge、CMP、库存文案、AI badge、撤回按钮与 provenance 分别关联“结构存在 / 数据真实性 / 法律适用 / 证据所有者”，不把结构能力写成合规结论。
- **验收用例：**
  1. 每个声明有市场范围、适用条件、证据与法务所有者。
  2. “Only X left”仅在库存真实时允许展示的证据链被定义。
  3. AI/影像来源上传、处理、导出的元数据不被剥离有测试或审计方案。
  4. 未完成法务结论的项目保持 `pending`，不显示“已合规”。
- **前置依赖：** 法务所有者；真实业务数据与市场范围未提供处保持 unresolved。
- **回归风险：** 可能缩小当前宣称范围；这是必要的诚实成本。
- **回滚方式：** 回滚文档与矩阵提交；不得回滚为未经证据的合规文案。
- **优先级：** Major；工作量 M；风险 Medium。

### R-18 建立性能预算执行器

- **对应 findings：** M-13
- **根因组：** R1
- **location：** `storefront/09-storefront-foundations.md`；现有 Node/CDP 工具（路径未载）
- **改什么：** 为每个代表路由测量 brotli JS/CSS/font/image 字节、LCP 图格式/尺寸/优先级、第三方同步脚本、字体数量与总字节；预算超标 fail。字段 p75 在生产运行时另行接入，静态部署不得伪造。
- **验收用例：**
  1. 人为放入超预算图片/字体 → 门禁失败，指出路由、资源与超限量。
  2. 预算通过时输出可追溯报告；未执行时明确 fail 或 not-run，不默认为通过。
  3. 字体数量、总字节、首屏图片预算按报告阈值执行。
  4. 字段 p75 仍列为未验证，直到接入真实 RUM。
- **前置依赖：** R-01、R-06；最终阈值需等 R-21/R-22 资产确定后复验。
- **回归风险：** 字体/摄影加入后预算可能立即变红；这应触发取舍，而非放宽阈值。
- **回滚方式：** 回滚执行器与配置提交；不得回滚为“只报告不阻断”。
- **优先级：** Major；工作量 M；风险 Medium。

### R-19 用真实 locale 数据渲染关键旅程

- **对应 findings：** M-14
- **根因组：** R1
- **location：** `ai/selfcheck/runtime-l10n.mjs`、`docs/07-localization.md`、关键市场原型
- **改什么：** 以真实 catalogue 与真实 locale 数据测试组件 key、复数、价格、日期、地址、language-of-parts、RTL 与连写；保留人工语言/法务审核；伪本地化只作为扩张测试。
- **验收用例：**
  1. en/de/ar/en-CA/fr-CA 的关键页面使用真实 key 渲染，页面不出现随机词或占位符。
  2. 价格/日期/数字/地址格式与 locale 一致；复数边界（0/1/2/多数）通过。
  3. RTL 下焦点顺序、镜像布局与连写可读。
  4. 法律与关键营销文案进入人工审核清单，不用自动测试冒充语义正确。
- **前置依赖：** R-11、R-18；翻译与法务审校资源。
- **回归风险：** 真实字符串变长导致布局溢出；需重跑视觉与无障碍。
- **回滚方式：** 按 locale 测试与文案提交回滚；保留失败样例。
- **优先级：** Major；工作量 M；风险 Medium。

### R-20 建立设计契约文档与视觉基线

- **对应 findings：** M-12
- **根因组：** R1
- **location：** 仓库根 `DESIGN.md`、`SCREEN_SPEC.md`、`design.qa.yaml`（缺失）
- **改什么：** 建立机器可读 token/设计理由契约、页面级布局/状态规范和视觉 QA 配置；批准代表页面 expected screenshots；定义 mask、阈值、主题、视口与 locale；AX 快照不替代视觉基线。
- **验收用例：**
  1. 三份文件存在并引用现有 token 与页面；缺失引用会在检查中失败。
  2. 每个代表页面有批准截图，动态区域已 mask，阈值有理由。
  3. 人为制造间距/字体/颜色漂移 → visual regression 变红。
  4. 设计变更必须更新批准记录，不得直接覆盖基线。
- **前置依赖：** R-07、R-12、R-21、R-22、R-23。文档草案可先起草，但批准截图与视觉基线必须在资产和规则裁决后完成。
- **回归风险：** 首次建立基线成本高；不稳定字体/图片会产生假 diff。
- **回滚方式：** 基线文件按版本目录保留，回滚到上一批准版本；不删除旧基线。
- **优先级：** Major；工作量 L；风险 Medium。

### R-21 交付真实字体资产与加载策略

- **对应 findings：** M-10
- **根因组：** R5
- **location：** `docs/03-typography.md`、字体目录与 font-face（当前缺失）
- **改什么：** 交付许可明确的自托管 variable serif WOFF2；最多两个文件；preload、`font-display`、metric-matched fallback override；修正 `size-adjust: 100%` 的无效承诺；以浏览器验证字体加载与 CLS。
- **验收用例：**
  1. `document.fonts.size` > 0，实际 H1 使用声明的品牌字体。
  2. 若无字体或加载失败，fallback 有度量匹配策略，CLS 目标 ≤0.1（p75 目标的生产字段另列）。
  3. 字体文件数量与总字节符合报告预算；无运行时 Google Fonts。
  4. 许可、来源、子集与版本记录可审计。
- **前置依赖：** 现有 `docs/03-typography.md` 字体规则；字体采购/许可。R-20 在资产确定后记录最终批准值。
- **回归风险：** 字体替换会改变所有页面行高、换行与截图；LCP/CLS 可能恶化。
- **回滚方式：** 回滚字体文件、font-face 与 preload 的同一提交；保留旧/新截图。
- **优先级：** Major；工作量 M；风险 High。

### R-22 交付真实商品摄影与影像合同

- **对应 findings：** M-11
- **根因组：** R5
- **location：** 首页/PLP/PDP 资产与 `docs/10-art-direction.md`
- **改什么：** 至少一套真实商品影像：全貌、材质微距、上身/使用、细节，并含视频/poster；建立裁切、背景、色彩、尺寸、移动 art direction、provenance 与替换规范；禁止继续用 SVG 占位图冒充摄影证据。
- **验收用例：**
  1. 四类影像与视频/poster 均存在，桌面/移动裁切不切主体。
  2. 每张图有 provenance 与许可记录；AI 生成/修饰有可见披露字段。
  3. 图像格式、尺寸与字节符合预算；LCP 图优先级正确。
  4. 复杂材质、肤色、反光、暗部在样张中可检查，不仅验证插画。
- **前置依赖：** R-23 的规则裁决；摄影资产与授权。R-20 在资产确定后记录最终批准值。
- **回归风险：** 资产体积与视觉差异大；版权/肖像/披露风险。
- **回滚方式：** 资产按 manifest 版本回滚；不得只替换单张导致序列断裂。
- **优先级：** Major；工作量 L；风险 High。

### R-23 裁决艺术规则冲突

- **对应 findings：** M-23
- **根因组：** R5
- **location：** [docs/10-art-direction.md:39](file:///D:/Meridian%20Design/docs/10-art-direction.md#L39)、[docs/10-art-direction.md:168](file:///D:/Meridian%20Design/docs/10-art-direction.md#L168)、§七评审口径
- **改什么：** 为灰底/实景、一个视觉命题、七个品牌时刻、至少三时刻等规则建立优先级、适用页面与例外；工具页、购物车、结账页不得被品牌首页规则机械套用；冲突未决前不新增依赖规则。
- **验收用例：**
  1. 冲突矩阵每一对规则都有裁决、适用条件和例外。
  2. 首页、PLP、PDP、购物车、结账、工具页各有明确适用集。
  3. 品牌时刻数量不再与“一个命题”冲突；评审可引用裁决而不是口头解释。
  4. 设计评审记录能追溯 owner 与日期。
- **前置依赖：** 设计所有者裁决。
- **回归风险：** 规则收敛可能降低表现自由度；需明确例外而非默许。
- **回滚方式：** 文档版本回滚；不删除历史裁决。
- **优先级：** Major；工作量 M；风险 Medium。

### R-24 扩展版式语汇并验证复杂内容

- **对应 findings：** M-24
- **根因组：** R5
- **location：** `docs/10-art-direction.md`、原型范围
- **改什么：** 增加并验证 campaign/lookbook、长文编辑、促销层级、创作者内容混合、商品对比/组合购/礼赠/订阅等版式模板；确认不同品牌在同一系统下的资产边界。
- **验收用例：**
  1. 至少四类页面模板有桌面/移动样张，不靠同一双栏 hero 复制。
  2. 长内容、无图、超长标题、空推荐等边界不破版。
  3. 模板不引入新的未登记 token/一次性样式。
  4. 品牌资产替换后仍保持层级与可读性。
- **前置依赖：** R-20、R-23。
- **回归风险：** 版式扩张可能稀释系统一致性；需通过 token 和评审约束。
- **回滚方式：** 模板按目录版本回滚；保留已批准样张。
- **优先级：** Major；工作量 L；风险 Medium。

### R-25 建立动效与降级证据

- **对应 findings：** M-25
- **根因组：** R5
- **location：** `docs/10-art-direction.md`、原型交互样式（路径未载）
- **改什么：** 规范页面入场、图片揭示、加购/抽屉/模态/Toast、异步加载、AI 进度；为 reduced-motion、低性能设备和中断状态提供退化；不以装饰动效替代反馈。
- **验收用例：**
  1. 每个动效有触发、时长/缓动、可中断与结束状态。
  2. `prefers-reduced-motion` 下不播放破坏性动画，信息仍完整。
  3. 加购/失败/回滚的反馈连续可理解。
  4. 动效不导致明显 CLS 或阻塞输入。
- **前置依赖：** R-20、R-23；性能门禁 R-18。
- **回归风险：** 动效增加性能与可访问性成本。
- **回滚方式：** 动效样式按组件回滚；reduced-motion 规则保留。
- **优先级：** Minor；工作量 M；风险 Medium。

### R-26 清理文档真值与治理漂移

- **对应 findings：** M-20、M-21
- **根因组：** R7
- **location：** [README.md:3](file:///D:/Meridian%20Design/README.md#L3)、`package.json`、`docs/00-open-decisions.md`、`storefront/09-storefront-foundations.md`、`ai/selfcheck/runtime-a11y.mjs`
- **改什么：** 统一版本/指标到当前真值；删除或修复不存在页面引用；标注开放决策 owner、退出条件与影响；删除废除规则；同步 a11y 页数与实际 harness。PLP 注释归入 R-08。
- **验收用例：**
  1. README/package/changelog 版本一致，metrics 与当前基线一致。
  2. 文档不再引用不存在的 `12-account.html`；所有路径可解析。
  3. 开放决策有 owner、退出条件、影响范围与日期。
  4. 搜索已废除的“第三方脚本 ≤3”不再出现在有效规范中。
- **前置依赖：** R-08 完成后处理 PLP 注释；其余无。
- **回归风险：** 文档修正可能暴露更多不一致，需逐条记录而非批量删除历史。
- **回滚方式：** 按文档提交回滚；保留变更日志。
- **优先级：** Minor；工作量 S；风险 Low。

---

## F. 修复批次与阶段门

### 批次 1：门禁与可访问性止血

**包含：** R-01、R-02、R-03、R-04、R-05、R-06。  
**本批不改的文件清单：** `visual-review-2026-11-06/**`（既有证据，不删除）；`docs/**`；`storefront/**`；`components/**`；字体与摄影资产；PDP/PLP/builder/reports 业务原型。  
**EXCLUSIONS：** 无；上述文件只是本批非目标，不是排除项。

**顺序：** R-01 → R-02/R-03/R-04/R-05 → R-06。

**批次门：**

- 统一入口在同一 commit 本地/CI 结论一致；
- baseline 缺失、损坏、显式关闭三条用例均符合预期；
- 375px dashboard/builder 名称、builder separator、七个滚动区域、深色链接四项阻断问题关闭；
- 12 页官方矩阵无 critical/serious；关键键盘测试通过；
- 独立回滚演练通过，未删除未跟踪证据。

### 批次 2：契约实现与规范纠偏

**包含：** R-07、R-08、R-09、R-10、R-11、R-12、R-13。  
**本批不改的文件清单：** `visual-review-2026-11-06/**`；字体/摄影资产；视觉基线；账户/订单/结账旅程；法务矩阵；性能执行器。  
**EXCLUSIONS：** 无。

**顺序：** R-07 → R-08/R-09/R-10/R-11/R-12 → R-13。

**批次门：**

- M-04、M-05、M-06、M-07、M-15、M-16、M-22 全部有实现消费者或审计证据；
- PLP 分页/quick-add 由唯一权威规范解释；
- PDP 信息 accordion 与 OOS Notify 通过键盘、读屏名称、状态反馈；
- `Price` 缺 market/locale 会失败；
- 87 组件质量合同完成抽样审计；
- 独立回滚通过，R-06 的门禁仍绿。

### 批次 3：旅程、生命周期与证据

**包含：** R-14、R-15、R-16、R-17、R-18、R-19。  
**本批不改的文件清单：** `visual-review-2026-11-06/**`；`docs/10-art-direction.md`；字体/摄影资产；DESIGN.md/SCREEN_SPEC.md；视觉回归基线；README/open-decisions（归入批次 4）。  
**EXCLUSIONS：** 无。

**顺序：** R-14 → R-15/R-16 → R-17/R-18/R-19。

**批次门：**

- M-03、M-18、M-19、M-17、M-13、M-14 有状态证据或书面未验证声明；
- 核心旅程矩阵逐行有 owner/证据/接受风险；
- Builder/AI 高风险动作有停止、批准、失败、回滚；
- 性能执行器能对超预算资源变红；字段 p75 仍明确标记未验证；
- 真实 locale 关键旅程无占位符、格式错误或 RTL 溢出；
- 法务未确认项仍为 pending，不得显示为合规。

### 批次 4：视觉权威、资产与文档收口

**包含：** R-20、R-21、R-22、R-23、R-24、R-25、R-26。  
**本批不改的文件清单：** `visual-review-2026-11-06/**`；批次 1–3 的门禁、契约、旅程实现；法务未批准的市场文案。  
**EXCLUSIONS：** 无。

**顺序：** R-23 → R-21/R-22 → R-20 → R-24/R-25 → R-26。

**批次门：**

- M-10、M-11、M-12、M-20、M-21、M-23、M-24、M-25 关闭或有书面接受；M-26 已在批次 1 修复，并由本批视觉基线纳入持续回归；
- 字体与摄影资产有许可、provenance、预算与失败降级；
- DESIGN.md/SCREEN_SPEC.md/design.qa.yaml 与批准截图可用；
- 视觉回归能检测人为漂移；
- 版本、指标、开放决策和废弃规则无过期真值；
- 全量回归、性能门禁、文档检查通过。

### 批次通用规则

1. 每批开始前记录 commit/tag、工作树快照、命令版本与基线；无可用基线不得开始。
2. 每批只做本批映射项；跨批改动需显式变更单。
3. 上批验收全绿后才进入下批；失败则停留在本批。
4. 每批完成后输出：改动范围、实际命令、实际结果、失败项、回滚验证、未验证项。
5. 不把计划项写成已修复；不因其他 finding 关闭而自动关闭证据缺口。

---

## G. 上线闭环与 go/no-go

### G.1 明确声明

**修复文档不是上线许可；修完 ≠ 可上线。** 本计划最多证明报告所列问题被处理或已书面接受，不证明无缺陷、法律合规、性能达标或转化提升。

### G.2 二次审查协议

1. 执行 E 节全部验收用例，记录实际输入、命令、输出和环境。
2. 冻结并记录与 A.3 一致的二次审查指纹；若指纹仍不完整，先补齐 Chrome/Node/harness 版本与哈希，再复验。
3. 按同一 12 页面、视口、主题、axe tags、CI 入口和 baseline 策略执行。
4. 与归一化表逐条比对，输出四态：
   - 已关闭；
   - 未关闭；
   - 新引入；
   - 仍证据不足。
5. 重新评估候选风险，只有升级为正式 finding 时才进入下一轮修复；不得直接计入本轮覆盖率。
6. 人工 AT、字段性能、法务结论和真实支付/税务/物流仍分别标记未验证。

### G.3 go/no-go 判据

满足以下全部判据，才可进入上线决策；当前不预判结果：

- Blocker = 0；
- Major 全部关闭，或有记录完整的书面风险接受；
- Minor/Info 未关闭项均有 owner、理由和复审日期；
- EXCLUSIONS 为“无”且未发生隐性排除；
- 未覆盖路径、无法验证项与 UPSTREAM_BIAS 已书面接受或有补偿措施；
- 回滚已演练，或至少验证可恢复；
- 未声明的部署假设已澄清；
- 二次审查指纹可复现，四态比对已归档；
- 候选风险没有未处理的升级项；
- 修复后的本地与 CI 使用同一入口、同一 baseline 并结论一致。

### G.4 残余风险（不随 findings 自动关闭）

1. 生产支付、税务、库存、物流、CMP、邮件、客服与真实 locale 集成未验证。
2. 无 NVDA/JAWS/VoiceOver/TalkBack 人工签收。
3. 无真实店铺字段 CWV p75、真实设备与网络数据。
4. 无转化率、留存、商业收益证明。
5. 法务结论未完成，尤其 AI 披露、撤回、EAA、GDPR、FTC、Omnibus。
6. Chrome/CDP/Node 指纹与 CI 运行时尚未统一；当前 shell Node v22.11.0 与 CI Node 24 的差异未解释。
7. 上游未载精确行号的 findings 在执行期定位时可能发现范围差异；差异必须记录，不得静默扩大或缩小。
8. 静态原型不能证明 Builder、AI、结账与账户的真实持久化、并发和回滚。

### 候选风险（待二次审查确认，不进主计划）

- **C-01：** 统一 CI 后可能暴露 616 条 baseline 之外的存量违规。
- **C-02：** 字体/摄影加入可能恶化 LCP、CLS、字体许可与视觉稳定性。
- **C-03：** 为可访问性新增 `tabindex`/语义可能产生焦点噪声或布局变化。
- **C-04：** `Price` API 变更可能破坏现有调用点与价格格式夹具。
- **C-05：** 真实 locale 与完整旅程可能暴露新的内容、法律和响应式问题。
- **C-06：** 组件 `data-slot`/`data-state` 接入可能破坏旧测试选择器。

以上候选风险不计入 26 条 finding 覆盖率，只有二次审查确认后才升级。

---

## 映射完整性声明

- 归一化 findings：26
- 主计划映射：26/26
- 未映射：0
- 静默合并：0
- 新增 finding：0
- 当前状态：全部计划中，未修复，未验证
- 执行状态：`EXECUTE_FLAG=false`，未修改代码