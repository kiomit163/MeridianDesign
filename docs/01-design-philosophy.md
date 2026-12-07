# 01 · 设计哲学与原则

> Meridian（子午线）Design System —— 面向欧美市场的企业级电商设计规范。
> **版本唯一来源：`ai/tokens.json` 的 `$version`**（章节内不再写版本戳，避免与发布版本漂移）。
> 子午线连接东西：一套 token 骨架，驱动"卖货的前台"与"运营的后台"两个舞台。

---

## 一、我们从哪里来：对标杆系统的"精髓"提炼

本规范不是凭空创造，而是对 2025–2026 年欧美开源设计系统的深度解构与重组。以下是我们**吸收**与**刻意规避**的清单：

### 吸收的精髓

| 来源 | 吸收的精髓 | 在 Meridian 中的落点 |
|---|---|---|
| **Shopify Polaris** | ① 语义角色色板：`bg-surface / fg / border` + 每个状态族五件套（text/bg/border/icon/surface）；② `caution` 与 `warning` 分离的精细化告警；③ **Content-first**：每个组件文档强制微文案规则；④ 有主见的默认值（"我们替你做决定"）；⑤ Contextual Save Bar、Saved Views、Sheet 被废弃（"鼓励在新图层堆 UI，而不是改进现有 UI"）——对"何时**不给**组件"同样深思 | 状态族五件套、后台 save bar、saved views、文案规范第 docs/08-copywriting.md §一、"禁止清单"文化 |
| **IBM Carbon** | ① 2x 编号间距刻度（spacing-01=2px…13=160px）——编号去主观化；② **相对 layer token**（嵌套表面自动解析，消灭"嵌套卡片底色错误"整类 bug）；③ productive / expressive 双动效人格 | 4px 编号刻度、前台 expressive / 后台 productive 双人格动效、surface 层级规则 |
| **GitHub Primer** | ① 三层架构 + **"primitive 禁止直接使用"成为机器可查规则**；② `accent/success/attention/danger` 语义词汇 + `muted/emphasis` 强度后缀——**对比度由命名保证，而非靠 review**；③ 多主题（浅/深/高对比）一次 token 切换 | R1 校验规则（裸色值即违规）、muted/subtle 灰阶词汇、五件套后缀命名 |
| **Radix Colors** | ① **12 阶语义刻度**（1-2 背景 / 3-4 组件底 / 5 选中底 / 6-8 边框 / 9-10 实底 / 11-12 文本）——每一步"是什么用途"是确定的；② **对比度由构造保证**（11/12 阶对 2 阶预校准）；③ alpha 阶按深浅模式分别计算 | 全部 8 条色带都按 12 阶构造；对比契约表（02 章）|
| **Material 3** | ① 状态层公式：**内容色 × 固定透明度**（hover 8% / pressed 10-12% / dragged 16%）——一套公式覆盖所有组件；② emphasized easing；③ surface-container 五级 | `--m-state-*` 透明度 token、`--m-ease-enter/exit` |
| **Atlassian** | ① token 名携带状态（`.hovered/.pressed`）——**状态是 token 维度**；② 2px 焦点环 + offset 规范；③ 对 UI 字体做字重/字距调校以适配屏显——证明"同一字体改调校"是低成本高质量路线 | 焦点环双规格（前台外环/后台内嵌）；字重调校**只在交付变量字体时成立**——本系统不交付字体文件，450/550/650 会在 Windows 雅黑上塌陷成两档，故回落 400/500/600/700（docs/03 §2.1） |
| **shadcn/ui + Tailwind v4** | ① **CSS 变量优先 + `@theme inline`**——主题即变量；② `--radius` 单旋钮派生整套圆角；③ `data-slot` / `data-state` 作为机器可寻址挂点；④ cva 变体即 API | tailwind-theme.css、radius 主旋钮、组件契约的 data-slot 约定 |

### 刻意规避的教训

- **Polaris React 被废弃**（2025-10 转向 Web Components）的根因之一是**硬绑定单一框架** → Meridian 只承诺 CSS 变量层，组件层给契约不给实现。
- **Carbon v10→v11 token 改名**证明"按位置命名"（ui-01）会欠下迁移债 → 一切从第一天起按**语义**命名。
- **Atlassian 三代命名并存**的文档混乱 → token 词表带版本号，废弃必须给迁移路径。
- Polaris 的 **reduced-motion 只有原则没有规格** → 我们把它写成全局强制 CSS 契约。
- **样式锁死**（Shopify WC 无法被商家覆盖）是平台策略而非普适最佳实践 → Meridian 允许品牌层在"品牌插槽"内定制。

---

## 二、十条设计原则

1. **Opinionated by default（有主见的默认值）**
   每个场景只有一个推荐组件、一个推荐布局。选择越少，系统越一致，AI 越不会跑偏。规范的价值 = 替你做掉 80% 的决定。

2. **Semantic over literal（语义先于字面）**
   组件代码里只允许"用途"，不允许"外观"：写 `bg-surface`，永远不写 `#FFFFFF`。换主题、换品牌、上深色模式，业务代码零改动。

3. **Content is the interface（内容即界面）**
   排版先行、微文案与视觉同等地位。错误信息必须说"怎么修"，按钮必须是"动词+名词"，Toast 不超过 3 个词。

4. **One spine, two stages（一条脊骨，两个舞台）**
   前台的任务是**卖**（spacious、expressive、信任感）；后台的任务是**运营**（dense、productive、效率感）。两者共享同一 token 骨架，但节奏、密度、动效人格严格分离。

5. **Trust is a design material（信任是一种设计材料）**
   欧美市场的转化 = 信任的函数。价格透明（VAT 模式）、真实评价（FTC）、真实库存（禁止假紧迫感）、对等的拒绝权（GDPR）——这些不是法务备注，是组件规格。

6. **Accessible is the floor, not the ceiling（无障碍是地板）**
   WCAG 2.2 AA + 欧盟 EAA 是入场券。焦点环、24px 最小触达、错误识别、键盘全操作——全部烧进 token 与组件契约，不靠事后审计。

7. **Machine-legible design（机器可读的设计）**
   一条规则若 AI 无法确定性执行，它就不是规则。所有约束可被 `validate.mjs` 校验，所有组件有 `data-slot` 挂点，所有决策是表格而非散文。

8. **Performance is design（性能是设计的一部分）**
   LCP ≤ 2.5s / INP ≤ 200ms / CLS ≤ 0.1 是设计约束：首图永不懒加载、媒体必须声明宽高比、字体变量化预加载。脚本成本按**分类字节预算 + 加载阶段 + 主线程时间**约束（同步三方 = 0KB），不再用"脚本个数"计数；完整分配表见 `docs/05 §四`，本仓不设第二套口径。

9. **Motion with restraint（克制的动效）**
   hover 150ms，入场 300ms，前台上限 600ms，后台上限 300ms。动效只用于"解释空间关系与因果"，不用于炫技。`prefers-reduced-motion` 一票否决。

10. **Density is a dial（密度是一个旋钮）**
    后台 comfortable（48px 行）/ productive（36px 行）两档；**旋钮作用域为四类：表格行高、卡片内距、字段间距、正文行高**（v1.5 明确定义，见 admin/14 §1.1）。前台只有"呼吸感"一档。密度切换靠 token，不靠重写样式。

---

## 三、系统架构图

```
                    ┌─────────────────────────────────────┐
                    │   Brand Kit（品牌插槽：logo/字体/主色带）│  ← 唯一允许品牌自由的地方
                    └───────────────┬─────────────────────┘
                                    ▼
        ┌───────────────────────────────────────────────────────┐
        │  LAYER 1  PRIMITIVES   8×12 阶色带 / 4px 刻度 / 字阶    │  ← 仅 tokens.css 可见
        └───────────────────────────┬───────────────────────────┘
                                    ▼
        ┌───────────────────────────────────────────────────────┐
        │  LAYER 2  SEMANTIC     bg/fg/border/primary/状态族/价格 │  ← 业务代码唯一可用层
        │     ├── :root（Storefront Light）                       │
        │     ├── .stage-admin（Admin Light 灰底白卡）             │
        │     └── .theme-dark（深色，双向翻转型）                   │
        └───────────────────────────┬───────────────────────────┘
                                    ▼
        ┌───────────────────────────────────────────────────────┐
        │  LAYER 3  COMPONENT    --m-btn-* / --m-input-* / ...   │  ← 组件定制点
        └───────────────┬───────────────────────┬───────────────┘
                        ▼                       ▼
          ┌───────────────────────┐  ┌───────────────────────┐
          │  STOREFRONT 前台        │  │  ADMIN 后台             │
          │  卖：信任·转化·表达      │  │  运营：密度·效率·控制      │
          │  16px 正文 · e1 阴影    │  │  14px 正文 · 密度优先     │
          └───────────────────────┘  └───────────────────────┘
```

---

## 四、决策权边界（谁能改什么）

| 层 | 谁可以改 | 改什么 |
|---|---|---|
| Primitives | 仅设计系统维护者 | 色带值、字阶——走版本发布流程 |
| Brand Kit | 品牌方 | logo、display 字体、brand 色带整体替换（提供 12 阶生成配方，见 02 章） |
| Semantic | 仅设计系统维护者（随主题） | 语义指向关系 |
| Component | 产品团队 | `--m-*` 组件 token 覆盖（如 `--m-card-padding`） |
| 页面/功能 | 所有开发者与 AI | **只能消费语义层与组件层，禁止触碰 primitive** |

> 判断口诀：**"改品牌找 Brand Kit，改密度找 component token，其它一律找系统。"**

---

## 五、三层分离模型（Tier 1 / Tier 2 / Tier 3）

三层分离模型把系统拆成：Tier 1 系统不变量（跨品牌与舞台锁定）、Tier 2 品牌可配置轴（由品牌插槽注入）、Tier 3 页面原型契约（按页面意图约束表达）。

### 6.1 三层规则分离模型（The 3-Tier Separation Model）

```
+-----------------------------------------------------------------------+
| Tier 1: 系统不变量 (System Invariants) — 跨所有品牌与舞台 100% 锁定   |
| - 语义 Token 命名拓扑 (surface/text/border/action/feedback/space/...) |
| - 舞台隔离边界 (sf-* vs ad-*) 与交互状态机优先级                      |
| - WCAG 2.2 AA 无障碍契约、键盘焦点环、触控热区、减动态效果降级        |
| - 性能预算 (LCP/CLS/字体自托管) 与商业诚实性 (零暗黑模式)             |
| - 国际化架构 (Market + Locale 分离，+35% 文本膨胀容错，320px Reflow)  |
+-----------------------------------------------------------------------+
                                   |
                                   v
+-----------------------------------------------------------------------+
| Tier 2: 品牌可配置轴 (Brand Configurable Axes) — 通过 brand-tokens 注入|
| - Axis 1: 字体性格轴 (Display 衬线/无衬线/人文体 + Sans 正文 + Mono)  |
| - Axis 2: 表面色温轴 (Warm Paper 暖纸 / Neutral Stone 中性 / Cool 极简)|
| - Axis 3: 品牌强调色与配额轴 (Brand Accent 色相、对比度与使用比例上限)|
| - Axis 4: 几何与圆角轴 (Sharp 0px / Micro-soft 2-4px / Organic 8px)   |
| - Axis 5: 空间密度与留白轴 (Editorial 舒展 / Balanced 标准商业)       |
| - Axis 6: 影像艺术指导轴 (画幅比例偏好、色调冷暖、底色融合或微边框)   |
| - Axis 7: 动效性格轴 (时长缩放系数与缓动曲线：沉静缓入 vs 干脆利落)   |
+-----------------------------------------------------------------------+
                                   |
                                   v
+-----------------------------------------------------------------------+
| Tier 3: 页面原型规则 (Page Archetype Contracts) — 按页面意图约束表达  |
| - 8 大标准原型 + 5 大未来扩展原型的首屏信息流、网格比例、Display 频次 |
| - 品牌时刻配额上下限、主/次 CTA 层级、信任锚点时机、移动端重排策略    |
+-----------------------------------------------------------------------+
```

### 6.2 八大页面原型契约矩阵（Page Archetype Matrix）
你必须在规范文档中建立并完善以下 **8 类核心页面原型** 的完整契约表（严禁把 Homepage 的高浓度品牌表达机械复制到 Cart、Checkout 或 Account 页面）：

| 页面原型 (Archetype) | 核心视觉主张 (Single Visual Proposition) | 首屏信息优先级序列 (Above-the-Fold Order) | 字体角色与最大标题字阶 (Typography & Max Scale) | 网格结构、留白占比与画幅比例 (Grid, Whitespace & Aspect Ratio) | 品牌时刻位置（配额唯一事实源：`docs/10 §6.1`）(Brand Moments Zones) | 主/次 CTA 契约 (Primary / Secondary CTA) | 信任锚点出现时机 (Trust Signals Placement) | 移动端重排契约 (Mobile Re-architecture 375px/320px) | 必须覆盖并验证的状态矩阵 (Mandatory States) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **1. Homepage（品牌首页）** | 建立品牌世界观与核心材质/品类心智，引导进入主推系列 | 1. 极简透明/浅底导航<br>2. 沉浸式 Hero 影像 + 核心主张标题<br>3. 单一主入口 CTA | `font-display` 允许用于 Hero H1 与 1–2 个叙事章节主标题；最大 `text-display-xl` | 12 列非对称叙事网格（`7:5` / `8:4`）与精选商品 3–4 列陈列交替；画布留白 $\ge 35\%$；Hero `16:9` 或 `4:5` | 见 `docs/10 §6.1`（位置：Hero 艺术拼贴、材质宣言带、编辑故事卡、品牌印记页脚） | 主：进入核心系列（高对比近黑或反白实体按钮）；次：阅读品牌故事（带下划线文本链接） | 首屏下方第一过渡带（工艺产地、可持续承诺或权威媒体背书，拒绝嘈杂促销标） | Hero 改为垂直叠放（图上文下或安全遮罩区），非对称网格折叠为单列叙事 + 双列精选商品横滑/网格 | `default`, `hover`, `focus-visible`, `reduced-motion` |
| **2. PLP / Search（商品列表与搜索）** | 高效横向对比商品器型、色彩与价格，零干扰完成筛选与入车/进详情 | 1. 紧凑型分类标题与结果计数<br>2. 筛选/排序控制栏<br>3. 首行商品卡片矩阵（桌面首屏至少露出第 1 行完整商品图文） | 分类 H1 使用克制的 `font-display`（`text-display-md`）或高字重 `font-sans`；商品卡标题一律使用 `font-sans`（严禁在商品卡标题滥用 Display 字体） | 桌面：左侧 `240–280px` 筛选栏（或顶部折叠筛选）+ 3 或 4 列等宽商品网格；图片统一 `4:5`；无容器直出 | 见 `docs/10 §6.1`（位置：列表顶部品类导语条，或编辑插卡） | 主：商品卡整体可点击进入 PDP；次：快速筛选 Chip / 清除筛选 | 商品卡价格下方透明展示关键属性（如材质/现货状态/色板数量） | 侧栏隐藏，转为顶部 Sticky `Filter & Sort` 双按钮条（高度 $\ge 44\text{px}$）+ 模态 Drawer；商品网格转为标准 2 列（320px 下自适应不溢出） | `default`, `filter-drawer-open`, `filter-selected`, `sort-active`, `loading-skeleton`, `empty-results`（含重置按钮与推荐） |
| **3. PDP（商品详情页）** | 以画廊级影像序列证明器型与材质价值，在购买决策点消除所有履约顾虑 | 1. 面包屑/返回路径<br>2. 左侧/上方主影像画廊（Hero + 缩略图/滑动序列）<br>3. 右侧 Buy Box（商品名、价格、评价摘要、变体选择、主 CTA、核心履约承诺） | 商品名 H1 使用 `font-display`（`text-display-md/lg`）；价格、规格、变体标签与正文一律使用 `font-sans` / `tabular-nums` | 桌面：`7:5` 或 `6:6` 左右分栏（左侧多图序列或 2 列画廊，右侧 Sticky Buy Box）；图片 `4:5` + `1:1` 细节 | 见 `docs/10 §6.1`（位置：Buy Box 下方的“设计手记/材质溯源”叙事模块，或场景搭配展示区） | 主：`Add to Bag / Cart`（全宽近黑高对比按钮，高度 $\ge 48\text{px}$）；次：收藏/尺码指南/材质护理说明 | **紧贴主 CTA 上下方**：明确显示预计发货时间、免邮门槛、免费退换期限与材质安全认证 | 顶部全宽可滑动图片轮播（带页码/圆点指示器）→ 商品标题与价格 → 变体选择器（$\ge 44\times44\text{px}$）→ 主 CTA → 手风琴折叠详情（规格/配送/护理） | `default`, `variant-selected`, `out-of-stock`（禁用主 CTA 并显示到货通知/替代推荐）, `long-title`, `no-reviews`, `no-recommendations`, `accordion-expanded` |
| **4. Cart（购物车页/抽屉）** | 清晰核对所选商品、数量与费用构成，零意外进入结账 | 1. 购物车标题与商品件数<br>2. 免邮进度条（真实计算，无虚假催促）<br>3. 商品行明细（`sf-cartline`）+ 右侧费用汇总与主结账 CTA | 页面标题使用 `font-sans` 或克制 `text-display-sm`；所有商品行、金额、小计强制使用 `font-sans` + `font-variant-numeric: tabular-nums` | 桌面：`8:4` 分栏（左侧 `sf-cartline` 列表，右侧 `surface-card` Hairline 汇总卡）；缩略图固定 `4:5` 小尺寸 | 见 `docs/10 §6.1`（位置：仅空车状态的品牌温和插画/导购文案；有货态不做品牌装饰） | 主：`Proceed to Checkout`（近黑主按钮）；次：数量加减（$\ge 44\times44\text{px}$）、移除商品、继续购物链接 | 汇总卡内透明列出：商品小计、预估运费（或计算方式）、预估税费说明、支持的安全支付方式图标与退货保障一句话承诺 | 单列垂直流：商品明细列表 → 优惠码折叠区 → 费用明细 → **底部 Sticky 结账栏**（含总价与主 CTA） | `populated`, `quantity-updating`, `item-removing`, `empty-cart`（含明确回归 PLP 的主引导）, `free-shipping-reached`, `promo-error` |
| **5. Checkout（结账页）** | 极低认知负荷、高安全感地完成信息填写与支付闭环 | 1. 极简头部（仅保留品牌字标与“返回购物车”链接，移除全局导航防流失）<br>2. 分步或单页清晰表单区（联系信息 → 配送地址 → 配送方式 → 支付）<br>3. 订单摘要卡 | **全页禁用 `font-display` 装饰标题**（仅顶部品牌字标除外）；全部采用高可读性 `font-sans` 与 `tabular-nums` | 桌面：`7:5` 分栏（左侧高对比表单区，右侧 Sticky 订单摘要工具卡）；充足的表单行间距 | 见 `docs/10 §6.1`（位置：无；仅交易必要元素） | 主：`Pay Now / Complete Order`（近黑高对比按钮，含金额回显）；次：返回上一步 / 展开订单摘要 | 顶部安全结账标识、每个敏感输入框旁的用途说明、支付区 SSL/加密担保与明确的总费用锁死（无隐藏收费） | 顶部可折叠的“显示订单摘要（含总价）”抽屉条 → 单列大尺寸输入框（`font-size >= 16px` 防 iOS 自动缩放）→ 底部 Sticky 支付条 | `default`, `field-focus`, `inline-validation-error`（就地红框+图标+文字说明，保留已填内容）, `submitting-loading`, `mobile-summary-expanded` |
| **6. Editorial / Journal（编辑专栏与故事）** | 深度传递品牌文化、匠人故事与生活方式美学，自然衔接到相关器物 | 1. 专栏分类 Eyebrow 与发布/阅读元数据<br>2. 极具张力的文章主标题 H1 与导语 Deck<br>3. 宽幅主视觉摄影 | `font-display` 核心主场（H1、章节 H2、Pull Quote 引言块均可使用）；正文严格锁定 `60ch–70ch` 舒适阅读宽 | 单栏居中阅读流（`65ch`）与局部突破版心（Breakout `10` 列或全宽影像对位）交替；留白 $\ge 40\%$ | 见 `docs/10 §6.1`（位置：首字下沉或引言块、非对称双图并置、作者/工艺档案卡、文末“故事中的器物”轻导购带） | 主：文末或侧边克制的“探索文中器物（Shop the Story）”卡片；次：返回专栏列表 / 分享 | 真实署名、实地拍摄图注（Captions）、工艺参数实录 | 单栏垂直流，保持舒适行高（`1.65–1.75`）与段落间距，文末关联商品改为横向滑动或紧凑双列 | `default`, `pull-quote`, `embedded-product-card`, `focus-visible` |
| **7. Campaign / Lookbook（季度画册与专题）** | 强视觉冲击力的画廊式陈列，激发系列化购买灵感 | 1. 专题主题 Title + 艺术概念序言<br>2. 跨列画册主图（Look 01）与热点/关联单品锚点 | `font-display` 用于专题大标题与 Look 编号（如 `Look 01 — Stillness`） | 12 列自由画廊网格（全宽大图、左右错落对位、留白画框）；图片占比 $\ge 60\%$ | 待补登：`docs/10 §6.1` 未列 Campaign，配额待裁定（O32） | 主：`Shop the Look / Explore Collection`；次：单品快速预览锚点 | 每个 Look 标注真实场景与器物尺寸关系，点击即见透明价格 | 全宽沉浸式纵向画册流，每个 Look 下方紧跟紧凑的关联单品横滑条 | `default`, `hotspot-active`, `quick-shop-drawer` |
| **8. Account / Service / Legal（账户、客服与法务页）** | 高效自助查询订单/政策，清晰易读，建立售后安全感 | 1. 清晰的页面功能标题与左侧/顶部二级导航<br>2. 核心任务区（订单列表/FAQ 手风琴/法律条款目录与正文） | **严禁使用华丽的大尺寸 `font-display` 炫技**；H1–H3 均采用清晰、沉稳的 `font-sans`（或极克制的 `text-display-sm` 页面主标题） | 桌面：`3:9` 侧边导航+内容区，或 `65ch–75ch` 居中文档流；信息块使用 Hairline 工具卡分割 | 见 `docs/10 §6.1`（位置：无；以可检索、可打印为最高准则） | 主：具体任务按钮（如 `Track Order`、`Save Address`、`Contact Support`）；次：下载/打印条款、锚点跳转 | 明确的客服响应时效、真实退换货地址与邮费规则、更新日期戳（法务存疑项标 `[Pending Legal Review]`） | 二级导航转为顶部横向可滚动 Tab 或下拉选择器；表格/订单卡转为垂直键值卡片 | `default`, `empty-orders`, `form-error`, `faq-accordion-open`, `print-friendly` |

### 6.3 五大高频商业扩展变体接入契约（Future High-Frequency Extensions）
在 `components/18-component-contracts.md` 与 `docs/10-art-direction.md` 中，必须为以下 5 类高频 DTC 扩展场景建立**组件组合与令牌接入规范**（本轮提供明确架构契约与组合配方，无需新建独立页面）：
1. **Bundle / Set Builder（套装组合购）**：基于 PDP 原型扩展，采用“主容器图 + 子单品选择列表（复用 `sf-cartline` 紧凑变体）+ 动态套装总价/节省金额（透明算术，严禁虚构原价）”组合。
2. **Gifting Suite（礼赠体验）**：在 PDP 与 Cart 中通过受控折叠面板/Drawer 接入，包含礼品包装选项（透明标价）、手写贺卡留言输入框（带字符计数与预览字体）及隐藏价格礼品小票开关。
3. **Subscription / Replenishment（周期购/补货）**：限于消耗品品类，在 Buy Box 中采用单选卡片组（`One-time Purchase` vs `Subscribe & Save`），默认不得强制预选周期购，且必须在选项内直接写明发货周期与随时取消承诺。
4. **Product Comparison（同品类横向对比表）**：采用粘性表头（Sticky Header）+ 等宽属性行，支持 2–4 款商品的器型尺寸、容量、材质、适用场景与价格对比，移动端支持左右锁定滑动。
5. **Creator / Community Curation（真实空间与创作者内容）**：复用 Editorial 非对称网格与标准画幅容器，必须标注真实空间来源/创作者署名与所含商品锚点，禁止使用喧宾夺主的社交平台浮层插件污染画布。

---

## 六、量化美学准则（8 条）

| # | 规则 | 桌面 | 移动 | 例外 |
|---|---|---|---|---|
| 0 | 无横向滚动 | 所有视口 | | |
| 1 | H1 / 正文字号比 | ≥2.25（Homepage、Journal ≥2.5） | ≥1.75 | Checkout 不检 |
| 2 | H1 行高 ≤1.28；`text-wrap: balance`；正文容器 ≤780px；数字选择器 `tabular-nums` | | | sr-only 不检 |
| 3 | CTA 底色相对亮度 ≤0.12 或 ≥0.85；alpha ≥0.9 | | | |
| 4 | 第二真实区块 padding-top | ≥72 | ≥44 | <2 区块 → n/a |
| 5 | 非对称网格比例 ≥1.2 | | | |
| 6 | 画幅比例 0.8 / 0.75（±0.04）；同行卡底边对齐 ≤2.5px | | | |
| 7 | 商品卡底色 alpha ≤0.01；上/右边框宽 0；无阴影 | | | |
| 8 | 桌面（≥1024）筛选抽屉不在视口且不可聚焦；移动（≤480）可交互目标 ≥43.5×43.5 | | | 行内文本链接除外 |
