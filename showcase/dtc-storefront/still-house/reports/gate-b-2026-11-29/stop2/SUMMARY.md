# 停点 2 · Before / After / Diff（win32）

- 日期：2026-11-29
- Before：HEAD `3d6af2f`（`git worktree` 检出）截图
- After：Gate B 工作区截图
- 视口：375 / 768 / 1440；7 个代表页 × 3 = 21 张
- 阈值：0.001（脚本默认，未改）；size-mismatch = 页面高度变化，脚本不计算同尺寸像素率
- 产物：`stop2/compare/expected/win32`（before）、`actual/win32`（after）、`diff/win32`（差异图）、`reports/visual-win32-2026-11-29.json`

| 页面 | 视口 | 差异% | 主要变化（由任务推导，不做审美评价） |
|---|---|---|---|
| index.html | 375 | size-mismatch | 色板 24→48（m-swatch）、复选框/工具移动热区 44、演示种子移除（徽标不再默认 "2"）、隐藏层 hidden/inert、触发器 aria-expanded |
| index.html | 768 | 0.466 | 同上；H2/H3/P display→sans；footer promise sans |
| index.html | 1440 | 0.379 | 同上 |
| shop/index.html | 375 | size-mismatch | 色板 48、复选框 44（m-check）、清除筛选 44、抽屉 hidden/inert + 触发器 aria |
| shop/index.html | 768 | 11.896 | 关闭态筛选抽屉不再绘制（CF-09/CF-12 伪影移除）；display 收敛 |
| shop/index.html | 1440 | 11.211 | 同上（抽屉 `display:none`，伪影移除） |
| products/arden-carafe/index.html | 375 | size-mismatch | 缩放按钮 44、评分数字 sans+tabular、lightbox hidden/inert、评论行宽 72ch |
| products/arden-carafe/index.html | 768 | 0.246 | 评论行宽 72ch；H2/H3/P sans |
| products/arden-carafe/index.html | 1440 | size-mismatch | 评论行宽 72ch；lightbox 初始态；评分数字 sans |
| cart/index.html | 375 | size-mismatch | `sf-cartline` 接入（96px 行、44 步进、移除按钮可达名称）、空态按钮、种子条件化 |
| cart/index.html | 768 | size-mismatch | 同上（行结构整体替换） |
| cart/index.html | 1440 | size-mismatch | 同上 |
| checkout/index.html | 375 | 0.164 | Apply/Cancel 等 md 按钮移动端 36→44；种子条件化 |
| checkout/index.html | 768 | 0.048 | 同上（低于阈值判 pass） |
| checkout/index.html | 1440 | 0.034 | 同上（低于阈值判 pass） |
| journal/imperfect-glaze/index.html | 375 | 1.850 | 阅读进度条、display 收敛（H2/P）、种子移除（徽标） |
| journal/imperfect-glaze/index.html | 768 | 1.075 | 同上 |
| journal/imperfect-glaze/index.html | 1440 | 0.511 | 同上 + TOC sticky 生效 |
| legal/terms/index.html | 375 | 1.467 | H2 sans、种子移除（徽标）、移动热区 |
| legal/terms/index.html | 768 | 0.879 | 同上 |
| legal/terms/index.html | 1440 | 0.502 | 同上 |

## 说明

- 本表只列由 §6 任务推导的变化，不含审美评价。
- `size-mismatch` 表示页面总高度变化（行高/热区/内容块变化），脚本不对不同尺寸计像素率；差异图不生成。
- shop@768/1440 的 11.2–11.9% 差异对应 CF-09/CF-12：关闭态筛选抽屉伪影从截图中消失（修复目标），非意外回归。
- 新基线重签需停点 3 逐字签字后执行（见 B8-9）。
