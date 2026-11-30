# Gate C progress
| ID | route | status | note |
|---|---|---|---|
| S-00 | shell placeholder links (47 pages) | done | W0 · fix-shell-links.mjs · static 0 · T9 g3 green · a11y:all 141 PASS |
| S-00b | account sidenav unify (script) | done | W1 · fix-sidenav.mjs · 13 pages 11 items · T9 g2 green · lint 321/0 |
| S-01 | account/forgot/index.html | done | W1 · sent/error states |
| S-02 | account/reset/index.html | done | W1 · success/mismatch/weak · pw toggles |
| S-03 | account/verify/index.html | done | W1 · OTP 3+3 ≤480 · auth_otp_keyboard PASS |
| S-04 | account/profile/index.html | done | W1 · sf-profile · save/discard/beforeunload |
| S-05 | account/notifications/index.html | done | W1 · sf-prefgroup · switches |
| S-06 | account/privacy/index.html | done | W1 · sf-dangerzone · privacy_delete_type_confirm PASS |
| S-07 | account/credit/index.html | done | W1 · sf-balance · ledger table |
| S-08 | gift-cards/index.html | done | W1 · sf-giftform · amount sync + toast |
| S-10 | account/returns/index.html | done | W1 · sf-return* 6 rules · returns_wizard_keyboard PASS |
| S-11 | account/returns/rma-0987/index.html | done | W1 · m-steps/m-timeline · received/refunded/rejected |
| S-15 | unsubscribe/index.html | done | W1 · all-off sf-confirm |
| S-16 | legal/ccpa-privacy/index.html | done | W1 · R-S3 toc 6 · rights links to S-17 |
| S-17 | legal/privacy-request/index.html | done | W1 · prose form · sent/error |
| S-18 | legal/withdrawal/index.html | done | W1 · sf-withdraw-form · model form |
| S-09 | gift-cards/balance/index.html | done | W3 · code+PIN result/invalid |
| S-12 | returns/start/index.html | done | W3 · guest lookup · guest_return_flow PASS |
| S-13 | account/subscriptions/index.html | done | W3 · sf-subcard · Manage→S-14 |
| S-14 | account/subscriptions/sub-2210/index.html | done | W3 · cancel dialog · subscription_cancel_confirm PASS |
| S-19 | legal/product-safety/index.html | done | W3 · R-S3 5 节 |
| S-22 | checkout/error/index.html | done | W3 · 三原因 data-state |
| S-23 | help/index.html | done | W3 · hub 6×3 链接 |
| S-24 | sale/index.html | done | W3 · 2 compare-at 商品 · promo 徽章 |
| S-26 | maintenance/index.html | done | W3 · 邮箱订阅 |
| S-27 | 500/index.html | done | W3 · Reload/Contact |
| S-20 | legal/prop-65/index.html | done | W5 |
| S-21 | legal/promo-terms/index.html | done | W5 |
| S-25 | gift-guide/index.html | done | W5 |
| S-28 | reviews/index.html | done | W5 |
| S-29 | trade/index.html | done | W5 |
| A-01 | admin/index.html | done | W2 · R-A4 · KPI/chart/attention/activity |
| A-02 | admin/login/index.html | done | W2 · R-A5 无壳层 · error state |
| A-09 | admin/403/index.html | done | W2 · 空态 + Go to home |
| A-10 | admin/404/index.html | done | W2 · 空态 + m-search |
| A-11 | admin/orders/index.html | done | W2 · R-A1 · sort/bulk 行为流 PASS |
| A-12 | admin/orders/sh-1042/index.html | done | W2 · R-A2 · ad-detail |
| A-21 | admin/products/index.html | done | W2 · R-A1 · ad-cell-product |
| A-22 | admin/products/arden-carafe/index.html | done | W2 · R-A3 · settings + savebar |
| A-24 | admin/inventory/index.html | done | W2 · R-A1 · adjust modal 流 PASS |
| A-29 | admin/customers/index.html | done | W2 · R-A1 · m-avatar |
| A-03 | admin/login/mfa/index.html | done | W4a · 单 OTP 输入（6 连排 <480 触控不达标） |
| A-04 | admin/login/recovery/index.html | done | W4a |
| A-05 | admin/login/forgot/index.html | done | W4a |
| A-06 | admin/login/reset/index.html | done | W4a |
| A-07 | admin/invite/index.html | done | W4a |
| A-08 | admin/staff/index.html | done | W4a |
| A-14 | admin/orders/sh-1042/refund/index.html | done | W4a |
| A-15 | admin/orders/sh-1042/ship/index.html | done | W4a |
| A-16 | admin/returns/rma-0987/index.html | done | W4a |
| A-19 | admin/orders/abandoned/index.html | done | W4a |
| A-20 | admin/payments/index.html | done | W4a |
| A-23 | admin/products/new/index.html | done | W4a |
| A-25 | admin/inventory/arden-carafe-clear/index.html | done | W4a |
| A-26 | admin/collections/index.html | done | W4a |
| A-27 | admin/discounts/index.html | done | W4a |
| A-28 | admin/gifts/index.html | done | W4a |
| A-30 | admin/customers/cl-8801/index.html | done | W4b |
| A-31 | admin/compliance/index.html | done | W4b |
| A-33 | admin/content/pages/index.html | done | W4b |
| A-38 | admin/files/index.html | done | W4b |
| A-41 | admin/reports/index.html | done | W4b |
| A-42 | admin/analytics/index.html | done | W4b · funnel 数据表 <details open> 解 focus-visible |
| A-46 | admin/settings/index.html | done | W4b |
| A-47 | admin/settings/shop/index.html | done | W4b · savebar 为 settings_unsaved_guard 断言目标 |
| A-48 | admin/settings/shipping/index.html | done | W4b |
| A-49 | admin/settings/tax/index.html | done | W4b |
| A-50 | admin/settings/payments/index.html | done | W4b · capture 单选组用 m-check |
| A-52 | admin/settings/privacy/index.html | done | W4b |
| A-53 | admin/settings/notifications/index.html | done | W4b |
| A-54 | admin/settings/policies/index.html | done | W4b |
| A-57 | admin/markets/index.html | done | W4b · 无侧栏激活项（Markets 不在导航） |
| A-58 | admin/audit/index.html | done | W4b · 行详情 dialog · 时间列 375 无孤点 |
| A-13 | admin/orders/sh-1042/edit/index.html | done | W5 |
| A-17 | admin/orders/sh-1042/print/index.html | done | W5 |
| A-18 | admin/orders/drafts/index.html | done | W5 |
| A-32 | admin/compliance/dr-0031/index.html | done | W5 |
| A-34 | admin/content/blogs/index.html | done | W5 |
| A-35 | admin/content/articles/a-118/index.html | done | W5 |
| A-36 | admin/content/menus/index.html | done | W5 |
| A-37 | admin/content/redirects/index.html | done | W5 |
| A-39 | admin/builder/page-12/index.html | done | W5 |
| A-40 | admin/builder/theme/index.html | done | W5 |
| A-43 | admin/attract/index.html | done | W5 |
| A-44 | admin/automation/index.html | done | W5 |
| A-45 | admin/i18n/index.html | done | W5 |
| A-51 | admin/settings/checkout/index.html | done | W5 |
| A-55 | admin/settings/access/index.html | done | W5 |
| A-56 | admin/settings/import-export/index.html | done | W5 |
| A-59 | admin/jobs/index.html | done | W5 |
| A-60 | admin/onboarding/index.html | done | W5 |
| A-61 | admin/commands/index.html | done | W5 |
