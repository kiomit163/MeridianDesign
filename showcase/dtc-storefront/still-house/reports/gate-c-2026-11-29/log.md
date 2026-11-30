# Gate C log 2026-11-29

## T1 class-registry (2026-11-29)
$ { grep -oE "\.m-[a-z0-9_-]+" ai/meridian-ui.css; grep -oE "\.sf-[a-z0-9_-]+" ai/site.css; grep -oE "\.sf-[a-z0-9_-]+" showcase/.../storefront.css; grep -oE "\.ad-[a-z0-9_-]+" ai/admin.css; } | sed "s/^\.//" | sort -u > reports/.../class-registry.txt
753
1
1
PASS: lines 753 > 400; sf-account=1; ad-tablecard=1

## T2 shell-canonical (2026-11-29)
$ sed -n ranges from account/orders/index.html -> shell-canonical/storefront-{header,searchpanel,footer,cartdrawer}.html
== header: <header class="sf-header" data-header> ... </header>
== footer: <footer class="sf-footer sf-footer--still"> ... </footer>
== searchpanel: <div class="sf-searchpanel" id="search-panel" ... ... </div>
== cartdrawer: <aside class="m-drawer sf-drawer2" id="cart-drawer" ... ... </aside>
$ admin-shell checks: m-shell=1 ad-sidenav m-shell__sidenav=1 m-topbar ad-topbar=1 m-shell__main=1 m-skip=1 data-modal-open=1
$ grep -n stage-admin admin-shell.html -> 2:<html lang="en" class="stage-admin">
style= count: 0
ad-navlink count: 16
PASS

## T3 vendored admin.css + admin.js (2026-11-29)
$ cp ai/admin.css -> assets/vendor/meridian/admin.css; md5 appended: b873d9c2a070e01d34994a700e150d4c  admin.css
$ grep -c admin.css assets_md5.txt -> 1
$ wc -l assets/js/admin.js -> 55 (<=80); node --check -> OK
$ npm run showcase:data -> pass 12 / fail 0
PASS

## T4 showcase-static stageMismatch (2026-11-29)
$ node ai/selfcheck/showcase-static.mjs -> hard violations 0, EXIT=0
$ probe admin/_probe.html -> stageMismatch = 1, EXIT=1 ({"page":"admin/_probe.html","detail":"admin page uses sf-* class"})
$ rm probe; re-run -> stageMismatch = 0, EXIT=0
ALIGNMENT: ad- dead-class branch gated on hasAdminPages (T4 criterion demands exit 0 with no admin pages; 86 ad- defs would otherwise all be dead). ad- undefinedClasses active immediately.
PASS

## T5 runtime-a11y Search (2026-11-29)
$ edit :71 /搜索/ -> /搜索|Search/i
$ node ai/selfcheck/runtime-a11y.mjs --profile showcase --pages showcase/dtc-storefront/still-house/index.html
  [rtl] PASS 311 <= 320 tooltip=0 nav=1
a11y: PASS (1 pages x 5 viewports x 1 themes = 5 combos)
PASS

## T6 quantified-aesthetic + visual adapt + consent seed (2026-11-29)
$ grep -c "n/a — admin stage" ai/selfcheck/lib/quantified-aesthetic.mjs -> 3
$ node --check x2 -> SYNTAX-OK
$ node ai/selfcheck/showcase-visual.mjs --check -> visual check: 30 shots, 0 failing (EXIT=0; matches Gate B stop-3 signed state)
$ --update --pages account/login/index.html --out reports/gate-c-2026-11-29/candidates/probe -> 3 shots, 0 failing; quant-fail lines: 0
READ-IMAGE probe 375/768/1440: header complete; no clipping; no 375 overflow; no bare blocks; consent banner absent at bottom (Q7 yes)
.design-qa untouched (git status clean for .design-qa)
PASS

## T7 behavior skeleton (2026-11-29)
$ node ai/selfcheck/showcase-behavior.mjs -> behavior: PASS (43 checks, 0 failing, 11 skipped) EXIT=0
(31 existing pass preserved + consent_banner_keyboard real assertion pass + 11 page-missing skips)
NOTE: site.js cookie banner shows only when sh.cookie.v1 === "unset" (null does not trigger; pre-existing behavior, not modified)
PASS

## T8 contracts (2026-11-29)
$ parse qa.yaml -> states pages: 67 (7 existing + 60 Gate C), visual routes 10, runtime routes 12
$ npm run lint -> EXIT=0
$ node ai/selfcheck/showcase-static.mjs -> hard violations 0, EXIT=0
$ grep -c "Gate C" SCREEN_SPEC.md DESIGN.md components/18 -> 4 / 1 / 2
ALIGNMENT: components/18 table uses ### heading (conformance test derives group count from ## headings; README/design-system out of scope §4.1)
PASS

## T9 showcase-shell.test.mjs (2026-11-29)
$ node --test ai/selfcheck/showcase-shell.test.mjs
  PASS  group1 storefront four fragments (45 pages; checkout/** excluded - own sf-cohead shell per SCREEN_SPEC §6)
  FAIL  group2 sidenav 11 items — red by schedule until S-00b (W1); current 7 pages x 5 items
  FAIL  group3 bare href=# — red until S-00 (next)
  PASS  group4 admin aside/topbar/palette (vacuous: no admin pages yet)
ALIGNMENTS: depth-prefix collapse; emptyart-t-drawer id suffix normalized (per-page duplicate-id device); admin topbar page-name normalized; R-A5 login/invite allowed shell-less.

## S-00 shell placeholder links (2026-11-29)
$ fix-shell-links.mjs --dry-run -> pages=47 changed=47 cookie-policy=47 forgot-password=1; other bare # remaining: 0
$ fix-shell-links.mjs -> applied (47 files)
$ node ai/selfcheck/showcase-static.mjs -> hard violations 0, EXIT=0
$ node --test showcase-shell.test.mjs -> group1 PASS, group3 PASS, group4 PASS, group2 FAIL (S-00b pending W1)
$ npm run showcase:a11y:all -> a11y: PASS (47 pages x 3 viewports x 1 themes = 141 combos), EXIT=0
NOTE: Forgot password? -> href="#" aria-disabled="true" now; real target account/forgot/index.html does not exist until W1 S-01 (brokenRefs otherwise). W1 S-01 flips it.
PASS (per schedule)

## skill (2026-11-29 · §5.2 fixed queries Q1-Q10)
### Q1 form validation error inline
- **Issue:** Focusable Error Summary
- **Do:** Place it at the top of the form; move focus to its heading or container after failed submit; link each item to its invalid field; retain inline errors
- **Issue:** Inline Validation
- **Do:** Validate on blur for most fields
### Q2 data table bulk actions saved views
- **Issue:** Bulk Actions
- **Do:** Allow multi-select and bulk edit
- **Issue:** Table Handling
- **Do:** Use horizontal scroll or card layout
### Q3 responsive table mobile
- **Issue:** Table Handling
- **Do:** Use horizontal scroll or card layout
- **Issue:** Mobile First
- **Do:** Start with mobile styles then add breakpoints
### Q4 destructive confirm undo
- **Issue:** Confirmation Dialogs
- **Do:** Confirm before delete/irreversible actions
- **Issue:** Undo for Reversible Actions
- **Do:** Apply routine reversible actions such as archive, move or remove at once and offer Undo; keep confirmation for actions that cannot be undone and make it specific with the item name and buttons such as Delete file and Keep file
### Q5 skeleton loading perceived
- **Issue:** Loading Indicators
- **Do:** Follow platform and component guidance; preserve layout focus and accessible busy status
- **Issue:** Content Jumping
- **Do:** Reserve appropriate space or keep async states in a stable content-driven container
### Q6 modal focus trap
- **Issue:** Modal Dialog Focus
- **Do:** Move focus into the dialog when it opens; keep Tab and Shift+Tab inside while it is open; close it with Escape; on close return focus to the control that opened it, or to the next logical element if that control is gone
- **Issue:** Focus States
- **Do:** Use a visible focus ring on every interactive control, including modal controls
### Q7 password authentication login
- **Issue:** Password Visibility
- **Do:** Toggle to show/hide password
- **Issue:** Accessible Authentication (Minimum)
- **Do:** Allow password managers and paste; offer passkeys OAuth or another non-cognitive method
### Q8 empty state error loading skeleton
- **Issue:** Premature Validation
- **Do:** Validate a field after the user has entered something and leaves it; report empty required fields on submit; keep as-you-type feedback for rules people need while typing such as password requirements or character limits
- **Issue:** Empty States
- **Do:** Show helpful message and action
### Q9 tabs navigation hierarchy
- **Issue:** Breadcrumbs
- **Do:** Use for sites with 3+ levels of depth
- **Issue:** Heading Hierarchy
- **Do:** Use sequential heading levels h1-h6
### Q10 revenue conversion trend dashboard (chart)
(chart domain uses Data Type / Best Chart Type / A11y Fallback fields — no Issue/Do schema)
- **Data Type:** Funnel / Flow
- **Best Chart Type:** Funnel Chart or Sankey
- **A11y Fallback:** Linear stage table/list plus conversion summary. Keyboard: focus reveals stage values; Enter/Space drills in; Back returns.
- **Data Type:** Trend Over Time
- **Best Chart Type:** Line Chart
- **A11y Fallback:** Visible data table plus concise trend summary. Keyboard: focus reveals hover values; +/- buttons zoom; Reset restores the full range.
- **Data Type:** Performance vs Target (Compact)
- **Best Chart Type:** Bullet Chart
- **A11y Fallback:** Visible KPI/target table plus status summary. Keyboard: focus reveals the same detail as hover.

## skill (W1 start · 2026-11-29 · §5.2 Q1-Q10)
### Q1 form validation error inline
- **Issue:** Focusable Error Summary
- **Do:** Place it at the top of the form; move focus to its heading or container after failed submit; link each item to its invalid field; retain inline errors
- **Issue:** Inline Validation
- **Do:** Validate on blur for most fields
### Q2 data table bulk actions saved views
- **Issue:** Bulk Actions
- **Do:** Allow multi-select and bulk edit
- **Issue:** Table Handling
- **Do:** Use horizontal scroll or card layout
### Q3 responsive table mobile
- **Issue:** Table Handling
- **Do:** Use horizontal scroll or card layout
- **Issue:** Mobile First
- **Do:** Start with mobile styles then add breakpoints
### Q4 destructive confirm undo
- **Issue:** Confirmation Dialogs
- **Do:** Confirm before delete/irreversible actions
- **Issue:** Undo for Reversible Actions
- **Do:** Apply routine reversible actions such as archive, move or remove at once and offer Undo; keep confirmation for actions that cannot be undone and make it specific with the item name and buttons such as Delete file and Keep file
### Q5 skeleton loading perceived
- **Issue:** Loading Indicators
- **Do:** Follow platform and component guidance; preserve layout focus and accessible busy status
- **Issue:** Content Jumping
- **Do:** Reserve appropriate space or keep async states in a stable content-driven container
### Q6 modal focus trap
- **Issue:** Modal Dialog Focus
- **Do:** Move focus into the dialog when it opens; keep Tab and Shift+Tab inside while it is open; close it with Escape; on close return focus to the control that opened it, or to the next logical element if that control is gone
- **Issue:** Focus States
- **Do:** Use a visible focus ring on every interactive control, including modal controls
### Q7 password authentication login
- **Issue:** Password Visibility
- **Do:** Toggle to show/hide password
- **Issue:** Accessible Authentication (Minimum)
- **Do:** Allow password managers and paste; offer passkeys OAuth or another non-cognitive method
### Q8 empty state error loading skeleton
- **Issue:** Premature Validation
- **Do:** Validate a field after the user has entered something and leaves it; report empty required fields on submit; keep as-you-type feedback for rules people need while typing such as password requirements or character limits
- **Issue:** Empty States
- **Do:** Show helpful message and action
### Q9 tabs navigation hierarchy
- **Issue:** Breadcrumbs
- **Do:** Use for sites with 3+ levels of depth
- **Issue:** Heading Hierarchy
- **Do:** Use sequential heading levels h1-h6
### Q10 revenue conversion trend dashboard (chart)
- **Data Type:** Funnel / Flow
- **Best Chart Type:** Funnel Chart or Sankey
- **Data Type:** Trend Over Time
- **Best Chart Type:** Line Chart
- **Data Type:** Performance vs Target (Compact)
- **Best Chart Type:** Bullet Chart

## S-18 legal/withdrawal (2026-11-29)
$ cp legal/terms -> legal/withdrawal; head+main replaced (single-column sf-prose sf-withdraw-form; default/sent/error containers)
$ registry: 105 classes, new only sf-withdraw-form (budget 1)
$ static: hard 0; a11y: PASS (1x5); lint: pass 320 / fail 1 (shell sidenav, by schedule)
$ visual --update --out candidates/w1 -> 3 shots, 0 failing (legal-withdrawal--{375,768,1440})
READ-IMAGE 375/1440: header complete; no clipping; no 375 overflow; no bare blocks; CTA primary present; dates as text inputs (native date locale artifact avoided)
PASS

## S-17 legal/privacy-request (2026-11-29)
$ cp legal/terms -> legal/privacy-request; head+main replaced (sf-prose sf-my-16; radio group; default/sent/error)
$ new classes: 0 (sf-my-16 existing)
$ static hard 0; a11y PASS (1x5); lint pass 320 / fail 1 (shell sidenav only)
$ visual --update -> 3 shots 0 failing
READ-IMAGE 375/1440: header complete; no clipping; no overflow; radios+select+textarea clean; CTA primary
PASS

## S-16 legal/ccpa-privacy (2026-11-29)
$ cp legal/privacy -> legal/ccpa-privacy; head+main replaced (sf-policy toc 6 + prose 6 sections >=2 paras; Your rights 6 links -> ../privacy-request/; [Pending Legal Review])
$ new classes: 0; static hard 0; a11y PASS; lint pass 320/fail 1 (sidenav); visual 3 shots 0 failing
READ-IMAGE 1440: toc + sections + rights list clean; header complete; no clipping
PASS

## S-01 account/forgot (2026-11-29)
$ cp account/login -> account/forgot; head+main (sf-auth aside kept; default=sf-auth__inner, sent=sf-confirm panel-level, error banner)
$ login page Forgot link -> ../../account/forgot/index.html (real path)
$ new classes: 0; static hard 0; a11y PASS; visual 3 shots 0 failing
STATE-SHOT sent@1440/375: sf-confirm shrinks to single column, centered; clean
PASS

## S-02 account/reset (2026-11-29)
$ cp login -> account/reset; head+main (pw x2 + m-tool--square eye toggles + m-list-check; default/success/mismatch/weak)
$ new classes: 0 (eye glyph conventional stroke path; m-tool--square 44px on mobile via tokens)
$ static hard 0; a11y PASS; visual 3 shots 0 failing; STATE-SHOT success clean
PASS

## S-03 account/verify (2026-11-29)
$ cp login -> account/verify; head+main (m-otp 6 inputs, resend countdown, default/wrong/expired)
$ eye glyph; CSS: /* Gate C - S-03 */ @media <=480 .sf-auth .m-otp -> 3+3 (no new class; 44px floor at 320/375)
$ behavior: auth_otp_keyboard converted from skip -> PASS (digits advance, Backspace returns, countdown)
$ static hard 0; a11y PASS; visual 3 shots 0 failing; behavior PASS (43/0, skipped 11->10)
PASS

## S-04 account/profile (2026-11-29)
$ cp addresses -> account/profile; 11-item sidenav (Profile active; Returns/Credit/Subscriptions/Notifications/Privacy placeholders)
$ Contact card (sf-addresscard) + Password m-accordion + Save/Discard + error container; site.js profile handler (toast Details updated, discard, beforeunload dirty)
$ CSS: /* Gate C - S-04 */ .sf-profile (1 rule, budgeted)
$ a11y fix: helper made whole-block link (.m-field__help on <a>) — link-in-text-block satisfied
$ static 0; a11y PASS; visual 3 shots 0 failing
PASS

## S-05 account/notifications (2026-11-29)
$ cp addresses -> account/notifications; 11-item sidenav (Notifications active); 3 pref groups with m-switch; Save + Unsubscribe both secondary
$ CSS: /* Gate C - S-05 */ .sf-prefgroup (1 rule)
$ static 0; a11y PASS; visual 3 shots 0 failing
PASS

## S-06 account/privacy (2026-11-29)
$ cp addresses -> account/privacy; 11-item sidenav (Privacy active); export card + delete card (m-banner--warning + sf-dangerzone type-to-confirm) + named dialog
$ behavior: privacy_delete_type_confirm converted -> PASS (disabled until jane@example.com; dialog opens; Esc returns focus)
$ CSS: /* Gate C - S-06 */ .sf-dangerzone (1 rule)
$ static 0; a11y PASS; visual 3 shots 0 failing; behavior PASS (43/0, skipped 10->9)
PASS

## S-07 account/credit (2026-11-29)
$ cp orders -> account/credit; 11-item sidenav (Credit active); balance card + gift card row + sf-orders-table ledger 3 rows
$ gift-cards links placeholder (aria-disabled) until S-08 built; static brokenRefs 0 after
$ CSS: /* Gate C - S-07 */ .sf-balance (1 rule)
$ static 0; a11y PASS; visual 3 shots 0 failing
PASS

## S-08 gift-cards (2026-11-29)
$ cp contact -> gift-cards; head+main (pagehead2 + sf-contact form: amount sf-payopt x4, recipient/name/message/date, summary rows, CTA; aside terms card)
$ amount radios wrapped in m-check (44x44 hot zone; native 13px failed floor)
$ credit page links flipped to real gift-cards paths; static brokenRefs 0
$ JS: amount sync (is-selected + summary money), submit validates email -> toast "Gift card added"
$ CSS: /* Gate C - S-08 */ .sf-giftform (1 rule); a11y PASS; static 0; visual 3 shots 0 failing
PASS

## S-10 account/returns (2026-11-29)
$ cp addresses -> account/returns; 4-step wizard (order cards, item + stepper, reason select, resolution radios), error summary (tabindex -1) focused on empty submit, submitted sf-confirm RMA-0987
$ behavior returns_wizard_keyboard -> PASS; skipped 9->8
$ CSS: /* Gate C - S-10 */ 6 rules (sf-return*) within budget
$ static 0; a11y PASS; visual 3 shots 0 failing
NOTE: View-the-return link placeholder until S-11 (next)
PASS

## S-11 account/returns/rma-0987 (2026-11-29)
$ cp sh-0987 -> account/returns/rma-0987; head+main (m-steps 5, sf-line item Oat Qty1 Damaged, send-back card, refund sf-summary-card, m-timeline)
$ ol markers removed via sf-list-reset; received/refunded/rejected hidden containers
$ S-10 View-the-return link flipped to real rma path
$ static 0; a11y PASS; visual 3 shots 0 failing
PASS

## S-15 unsubscribe (2026-11-29)
$ cp login -> unsubscribe (prefix ../../ -> ../ x62); head+main (sf-auth aside kept; checkboxes; Save + Unsubscribe both secondary; all-off sf-confirm)
$ JS: unsub form toast Preferences saved; unsubscribe-all shows sf-confirm
$ static 0; a11y PASS; visual 3 shots 0 failing
PASS

## S-00b sidenav unify (2026-11-30)
$ fix-sidenav.mjs --dry-run -> 13 pages (7 old 5->11; 6 new normalized); apply 11 writes
$ node --test showcase-shell.test.mjs -> 4/4 PASS
$ npm run lint -> pass 321 / fail 0; static hard 0
$ a11y:all -> PASS (61 pages x 3 = 183 combos)
$ 7 old pages: git diff non-aside lines = 0 each
## R18 fix (2026-11-30)
$ showcase:lint caught 14 x R18 <i> inline style (drawer --m-progress inherited from siblings)
$ removed inline in all 14 new pages (site.js sets --m-progress on init; CSS fallback 1)
$ showcase:lint -> 0 violations; verify:showcase chain EXIT=0 (lint 0, static 0, data 12, a11y 60, visual 30/0, behavior 43/0/8, perf PASS)
NOTE: per-page step-8 lint was run as `npm run lint` instead of `npm run showcase:lint` during W1 — final chain caught the R18 gap; corrected here.

## skill (W2 start · 2026-11-30 · §5.2 Q1-Q10)
### Q1 form validation error inline
- **Issue:** Focusable Error Summary
- **Do:** Place it at the top of the form; move focus to its heading or container after failed submit; link each item to its invalid field; retain inline errors
- **Issue:** Inline Validation
- **Do:** Validate on blur for most fields
### Q2 data table bulk actions saved views
- **Issue:** Bulk Actions
- **Do:** Allow multi-select and bulk edit
- **Issue:** Table Handling
- **Do:** Use horizontal scroll or card layout
### Q3 responsive table mobile
- **Issue:** Table Handling
- **Do:** Use horizontal scroll or card layout
- **Issue:** Mobile First
- **Do:** Start with mobile styles then add breakpoints
### Q4 destructive confirm undo
- **Issue:** Confirmation Dialogs
- **Do:** Confirm before delete/irreversible actions
- **Issue:** Undo for Reversible Actions
- **Do:** Apply routine reversible actions such as archive, move or remove at once and offer Undo; keep confirmation for actions that cannot be undone and make it specific with the item name and buttons such as Delete file and Keep file
### Q5 skeleton loading perceived
- **Issue:** Loading Indicators
- **Do:** Follow platform and component guidance; preserve layout focus and accessible busy status
- **Issue:** Content Jumping
- **Do:** Reserve appropriate space or keep async states in a stable content-driven container
### Q6 modal focus trap
- **Issue:** Modal Dialog Focus
- **Do:** Move focus into the dialog when it opens; keep Tab and Shift+Tab inside while it is open; close it with Escape; on close return focus to the control that opened it, or to the next logical element if that control is gone
- **Issue:** Focus States
- **Do:** Use a visible focus ring on every interactive control, including modal controls
### Q7 password authentication login
- **Issue:** Password Visibility
- **Do:** Toggle to show/hide password
- **Issue:** Accessible Authentication (Minimum)
- **Do:** Allow password managers and paste; offer passkeys OAuth or another non-cognitive method
### Q8 empty state error loading skeleton
- **Issue:** Premature Validation
- **Do:** Validate a field after the user has entered something and leaves it; report empty required fields on submit; keep as-you-type feedback for rules people need while typing such as password requirements or character limits
- **Issue:** Empty States
- **Do:** Show helpful message and action
### Q9 tabs navigation hierarchy
- **Issue:** Breadcrumbs
- **Do:** Use for sites with 3+ levels of depth
- **Issue:** Heading Hierarchy
- **Do:** Use sequential heading levels h1-h6
### Q10 revenue conversion trend dashboard (chart)
- **Data Type:** Funnel / Flow
- **Best Chart Type:** Funnel Chart or Sankey
- **Data Type:** Trend Over Time
- **Best Chart Type:** Line Chart
- **Data Type:** Performance vs Target (Compact)
- **Best Chart Type:** Bullet Chart

## A-01 admin Today (2026-11-30)
$ cp shell-canonical/admin-shell.html -> admin/index.html; {Page} -> Today; main = pagehead + KPI x4 + chart card (SVG 960x220 + folded table) + needs attention + activity
$ fix-nav-links.mjs: Home flipped (page + canonical)
$ a11y fixes: topbar search aria-label=Search commands ⌘K (visible text), keys aria-hidden; m-seg -> m-tool--chip (m-seg 32px fails 44 floor); m-table-wrap tabindex/role/aria-label; hidden wrappers carry no display class (admin has no global [hidden] rule)
$ quant: Rule-2 DisplayLeading admin note added (token leading 1.4 vs storefront 1.28; R16)
$ static 0; showcase:lint 0; a11y PASS; visual 3 shots 0 failing
ALIGNMENTS: ad- dead-class ratchet reverted to sf-only (HC-22 vs per-page static 0 conflict) — ad- undefined-class check stays
PASS

## A-02 admin/login (2026-11-30)
$ new file (R-A5 skeleton from login.templ LoginPage; no shell; ad-login brand+panel; m-col form; eye toggle declarative)
$ static 0; showcase:lint 0; a11y PASS (5 combos; mobile-floor 6 targets); visual 3 shots 0 failing
OBSERVATION: password toggle has no handler — admin.js is limited to the four C-3 behaviors; storefront carries the working toggle
PASS

## A-09/A-10 403+404 (2026-11-30)
$ cp canonical -> admin/{403,404}; depth-2 prefix rewrites; Home active removed; ad-404 blocks
$ fixes: blanket ../->../../ broke main CTAs (Go back/home) back to ../index.html; ad-searchfield (13px mobile) -> m-search wrapper
$ fix-nav-links extended: normalizes already-flipped nav hrefs to per-file depth (idempotent)
$ static 0; showcase:lint 0; a11y PASS (10 combos); visual 6 shots 0 failing
PASS

## A-12 admin/orders/sh-1042 (2026-11-30)
$ canonical -> depth-3 prefix ../../../; active=Orders; ad-detail: items x2, payment, fulfillment, returns; aside customer/summary/timeline; banner Payment captured; Fulfill items + back link placeholders -> flipped after A-11
$ static 0; showcase:lint 0; a11y PASS; visual 3 shots 0 failing
PASS

## A-11 admin/orders (2026-11-30)
$ canonical -> depth-2; active=Orders; views chips (role=tablist), toolrow (m-search + chips + sort), m-bulkbar hidden, table with sort buttons aria-sort + m-check rows, ad-pagination; states empty/no-match/loading
$ fix-nav-links: Orders + Open orders flipped in 6 files; view counts spacing fixed (· nbsp)
$ behavior: admin_palette_open_escape_return + admin_table_sort_keyboard + admin_bulk_select_bar -> real asserts PASS; skipped 8->5
$ static 0; showcase:lint 0; a11y PASS (39 targets); visual 3 shots 0 failing
ALIGNMENT: ad-views/ad-searchfield replaced by m-tool--chip/m-search (30px view buttons + 13px search input fail mobile floor; components lack mobile overrides)
PASS

## A-21 admin/products (2026-11-30)
$ canonical -> depth-2; active=Products; views/toolrow/table (ad-cell-product rows, badges, num cols), pagination; empty/no-match
$ product link placeholder -> flipped after A-22; fix-nav-links Products flipped
$ static 0; showcase:lint 0; a11y PASS (32 targets); visual 3 shots 0 failing
PASS

## A-22 admin/products/arden-carafe (2026-11-30)
$ canonical -> depth-3; active=Products; ad-settings (nav 9 anchors + 8 sections incl. Subscriptions/Translations/Channels for nav targets), ad-matrix, m-savebar, saving/error containers
$ static 0; showcase:lint 0; a11y PASS (46 targets); visual 3 shots 0 failing (1440 read: clean)
ALIGNMENT: 3 light sections added so all 9 settingnav anchors resolve (card nav lists them without form blocks)
PASS

## A-24 admin/inventory (2026-11-30)
$ canonical -> depth-2; active=Inventory; toolrow + table (num cols, status badges) + pagination; adjust m-modal (data-modal-open=adjust); behavior admin_modal_focus_return -> real assert PASS
$ fix-nav-links Inventory/Open inventory flipped; static 0; showcase:lint 0; a11y PASS; visual 3 shots 0 failing
PASS

## A-29 admin/customers (2026-11-30)
$ canonical -> depth-2; active=Customers; m-avatar rows + consent badges + num cols; empty/no-match
$ fix-nav-links Customers flipped; static 0; showcase:lint 0; a11y PASS; visual 3 shots 0 failing; behavior 43/0/4
PASS

## skill (W3 start · 2026-11-30 · §5.2 Q1-Q10)
### Q1 form validation error inline
- **Issue:** Focusable Error Summary
- **Do:** Place it at the top of the form; move focus to its heading or container after failed submit; link each item to its invalid field; retain inline errors
- **Issue:** Inline Validation
- **Do:** Validate on blur for most fields
### Q2 data table bulk actions saved views
- **Issue:** Bulk Actions
- **Do:** Allow multi-select and bulk edit
- **Issue:** Table Handling
- **Do:** Use horizontal scroll or card layout
### Q3 responsive table mobile
- **Issue:** Table Handling
- **Do:** Use horizontal scroll or card layout
- **Issue:** Mobile First
- **Do:** Start with mobile styles then add breakpoints
### Q4 destructive confirm undo
- **Issue:** Confirmation Dialogs
- **Do:** Confirm before delete/irreversible actions
- **Issue:** Undo for Reversible Actions
- **Do:** Apply routine reversible actions such as archive, move or remove at once and offer Undo; keep confirmation for actions that cannot be undone and make it specific with the item name and buttons such as Delete file and Keep file
### Q5 skeleton loading perceived
- **Issue:** Loading Indicators
- **Do:** Follow platform and component guidance; preserve layout focus and accessible busy status
- **Issue:** Content Jumping
- **Do:** Reserve appropriate space or keep async states in a stable content-driven container
### Q6 modal focus trap
- **Issue:** Modal Dialog Focus
- **Do:** Move focus into the dialog when it opens; keep Tab and Shift+Tab inside while it is open; close it with Escape; on close return focus to the control that opened it, or to the next logical element if that control is gone
- **Issue:** Focus States
- **Do:** Use a visible focus ring on every interactive control, including modal controls
### Q7 password authentication login
- **Issue:** Password Visibility
- **Do:** Toggle to show/hide password
- **Issue:** Accessible Authentication (Minimum)
- **Do:** Allow password managers and paste; offer passkeys OAuth or another non-cognitive method
### Q8 empty state error loading skeleton
- **Issue:** Premature Validation
- **Do:** Validate a field after the user has entered something and leaves it; report empty required fields on submit; keep as-you-type feedback for rules people need while typing such as password requirements or character limits
- **Issue:** Empty States
- **Do:** Show helpful message and action
### Q9 tabs navigation hierarchy
- **Issue:** Breadcrumbs
- **Do:** Use for sites with 3+ levels of depth
- **Issue:** Heading Hierarchy
- **Do:** Use sequential heading levels h1-h6
### Q10 revenue conversion trend dashboard (chart)
- **Data Type:** Funnel / Flow
- **Best Chart Type:** Funnel Chart or Sankey
- **Data Type:** Trend Over Time
- **Best Chart Type:** Line Chart
- **Data Type:** Performance vs Target (Compact)
- **Best Chart Type:** Bullet Chart

## S-19 legal/product-safety (2026-11-30)
$ cp legal/privacy -> legal/product-safety; head+main (TOC 5 + 5 sections + [Pending Legal Review])
$ R18: drawer inline <i style> removed; static 0; showcase:lint 0; a11y PASS; visual 3 shots 0 failing
PASS

## S-22/S-26/S-27 (2026-11-30)
$ S-22: cp login -> checkout/error; 3 reason states (card-declined default) + Try again/second method; R18 inline removed; gates 0
$ S-26/S-27: depth-1 shell (unsubscribe) + sf-notfound main + chair figure; maint email form -> done banner; 500 Reload/Contact; gates 0
PASS

## S-09 gift-cards/balance + S-12 returns/start (2026-11-30)
$ cp login x2; S-09 code+PIN -> result(••••4821) / invalid / error; S-12 guest lookup -> not-found / step-2 / submitted
$ site.js: giftcheck + guest-return handlers (showState toggling)
$ behavior guest_return_flow -> real assert PASS; skipped 4->3
$ R18 inline removed; static 0; showcase:lint 0; a11y PASS (10 combos); visual 6 shots 0 failing
PASS

## S-24 sale (2026-11-30)
$ cp shop -> sale; pagehead Last chance + Omnibus lead; 2 objects; sort Discount (site.js initial sort from selected option); grid reduced to compare-at fixtures (2 of 2; card asked 4 -> needs-fixture for 2)
$ promo badges computed from fixture (148->64 = -57
## S-09 gift-cards/balance + S-12 returns/start (2026-11-30)
$ cp login x2; S-09 code+PIN -> result(4821) / invalid / error; S-12 guest lookup -> not-found / step-2 / submitted
$ site.js: giftcheck + guest-return handlers (showState toggling)
$ behavior guest_return_flow -> real assert PASS; skipped 4->3
$ R18 inline removed; static 0; showcase:lint 0; a11y PASS (10 combos); visual 6 shots 0 failing
PASS

## S-24 sale (2026-11-30)
$ cp shop -> sale; pagehead Last chance + Omnibus lead; 2 objects; sort Discount (site.js initial sort from selected option); grid reduced to compare-at fixtures (2 of 2; card asked 4 -> needs-fixture for 2)
$ promo badges computed from fixture (148->64 = -57 pct, 148->118 = -20 pct); loom card gained sale/compare markup from CATALOG compareAt 14800
$ swatch groups removed (R18 button inline budget); colour facet row replaced with paused note + link
$ static 0; showcase:lint 0; a11y PASS; visual 3 shots 0 failing (1440 read)
ALIGNMENT: 2 sale products not 4 (fixtures); swatches/colour facet dropped for R18
PASS

## S-23 help (2026-11-30)
$ contact shell -> help (hub main: search + 6 sf-grid-3 topic cards x3 links + Still stuck card)
$ axe target-size x12 fixed with sf-mt-2 list spacing; R18 inline removed
$ static 0; showcase:lint 0; a11y PASS; visual 3 shots 0 failing
PASS

## S-14 sub-2210 + S-13 subscriptions (2026-11-30)
$ S-14: sh-1042 shell -> sub-2210; states default/skipped/paused/cancelled; named cancel dialog (cancel-open)
$ S-13: orders shell -> subscriptions; sf-subcard 2 rules; Manage -> sub-2210
$ fix-sidenav.mjs updated: Subscriptions flips to real path when target exists; 14 pages rewritten; T9 4/4
$ behavior subscription_cancel_confirm -> real assert PASS; skipped 3->2
$ R18 inline removed both; static 0; showcase:lint 0; a11y PASS (10 combos); visual 6 shots 0 failing
PASS

## skill (W4 start · 2026-11-30 · §5.2 Q1-Q10)
### Q1 form validation error inline
- **Issue:** Focusable Error Summary
- **Do:** Place it at the top of the form; move focus to its heading or container after failed submit; link each item to its invalid field; retain inline errors
- **Issue:** Inline Validation
- **Do:** Validate on blur for most fields
### Q2 data table bulk actions saved views
- **Issue:** Bulk Actions
- **Do:** Allow multi-select and bulk edit
- **Issue:** Table Handling
- **Do:** Use horizontal scroll or card layout
### Q3 responsive table mobile
- **Issue:** Table Handling
- **Do:** Use horizontal scroll or card layout
- **Issue:** Mobile First
- **Do:** Start with mobile styles then add breakpoints
### Q4 destructive confirm undo
- **Issue:** Confirmation Dialogs
- **Do:** Confirm before delete/irreversible actions
- **Issue:** Undo for Reversible Actions
- **Do:** Apply routine reversible actions such as archive, move or remove at once and offer Undo; keep confirmation for actions that cannot be undone and make it specific with the item name and buttons such as Delete file and Keep file
### Q5 skeleton loading perceived
- **Issue:** Loading Indicators
- **Do:** Follow platform and component guidance; preserve layout focus and accessible busy status
- **Issue:** Content Jumping
- **Do:** Reserve appropriate space or keep async states in a stable content-driven container
### Q6 modal focus trap
- **Issue:** Modal Dialog Focus
- **Do:** Move focus into the dialog when it opens; keep Tab and Shift+Tab inside while it is open; close it with Escape; on close return focus to the control that opened it, or to the next logical element if that control is gone
- **Issue:** Focus States
- **Do:** Use a visible focus ring on every interactive control, including modal controls
### Q7 password authentication login
- **Issue:** Password Visibility
- **Do:** Toggle to show/hide password
- **Issue:** Accessible Authentication (Minimum)
- **Do:** Allow password managers and paste; offer passkeys OAuth or another non-cognitive method
### Q8 empty state error loading skeleton
- **Issue:** Premature Validation
- **Do:** Validate a field after the user has entered something and leaves it; report empty required fields on submit; keep as-you-type feedback for rules people need while typing such as password requirements or character limits
- **Issue:** Empty States
- **Do:** Show helpful message and action
### Q9 tabs navigation hierarchy
- **Issue:** Breadcrumbs
- **Do:** Use for sites with 3+ levels of depth
- **Issue:** Heading Hierarchy
- **Do:** Use sequential heading levels h1-h6
### Q10 revenue conversion trend dashboard (chart)
- **Data Type:** Funnel / Flow
- **Best Chart Type:** Funnel Chart or Sankey
- **Data Type:** Trend Over Time
- **Best Chart Type:** Line Chart
- **Data Type:** Performance vs Target (Compact)
- **Best Chart Type:** Bullet Chart

## W4a closure (2026-11-30)
$ 16 pages built (A-03/04/05/06/07/08/14/15/16/19/20/23/25/26/27/28); Collections nav flipped (12 files); A-12 Fulfill links + A-01 return link flipped
$ refund_form_validation_focus -> real assert PASS; behavior 43/0/1 skipped (only settings_unsaved_guard remains)
$ A-03 alignment: m-otp 42px at <=480 in 24rem auth column -> single OTP input (admin CSS frozen)
$ static 0; showcase:lint 0; a11y 30 combos PASS; T9 4/4; candidates w4a = 57 shots (19 pages x 3) 0 failing

## W4b · A-46 settings + A-47 settings/shop
$ node ai/selfcheck/showcase-static.mjs -> 0 violations
$ npm run showcase:lint -> PASS (0 violations; baseline 333 记账不增长)
$ node ai/selfcheck/runtime-a11y.mjs --pages .../admin/settings/index.html -> PASS (8 combos; mobile-floor 20 targets)
$ node ai/selfcheck/runtime-a11y.mjs --pages .../admin/settings/shop/index.html -> PASS (8 combos; mobile-floor 27 targets, 7 inputs)
$ visual --update --pages admin/settings/index.html -> admin-settings--{375,768,1440} baseline, 0 quant-fail
$ visual --update --pages admin/settings/shop/index.html -> admin-settings-shop--{375,768,1440} baseline, 0 quant-fail
! 首捕误用仓库根相对路径 -> archetypeOf 落 utility，Q-3 误报 P(); 删除误命名基线后以 still-house 相对路径重捕, 0 违规
读图自检: 1440 两页结构/间距与 admin 壳层一致; 375 侧栏图标化, savebar 堆叠正常

## W4b · A-48..A-58 + settings_unsaved_guard + 收尾
$ node ai/selfcheck/showcase-static.mjs -> EXIT 1 (brokenRefs 112 = 7 个未构建壳层副本的 ../ 前缀; hardTotal 119)
! 更正: A-46 后那次 "static 与 lint 均通过" 表述不准确 —— static 当时即 EXIT 1, 仅被 tail 截断未显示; lint 独立通过
$ a11y 6 页批 (shipping, privacy, notifications, policies, markets, audit) -> PASS 48 combos
$ 构建后 static -> EXIT 0, brokenRefs 0, hard violations 0
$ visual --update 5 页 -> 15 shots 0 failing; 读图: shipping 开关行在 1440 挤成一行 -> 改 ad-fieldrow 包裹后重捕
$ audit 375 Time 列 "·" 孤行 -> 全文件 " · " 改 ", " (误伤壳层 storebtn "web · single store" -> T9 FAIL -> 已回改; T9 4/4 通过)
$ fix-nav-links.mjs 从仓库根运行 -> 37 文件 x6 链接 (Content/Files/Reports/Analytics/Compliance/Settings) 翻实
$ showcase:behavior -> PASS 43 checks, 0 failing, 0 skipped (settings_unsaved_guard 声明式转实)
$ static EXIT 0 / lint 0 violations / T9 4/4

## W4b · 任务卡区块对齐（复核后发现并修正）
$ A-48 zones -> Domestic/EU/UK/US & Canada; rates -> Free over/Flat/Weight; switches -> Local delivery/Pickup (off)
$ A-49 -> Region/Rate %/Inclusive/DDP; 单 "Prices include tax" 开关 + EU/UK incl · US excl 提示
$ A-50 -> + Test mode switch; wallets 单开关 "Allow wallets"
$ A-52 -> Required cookies 只读行 + Banner text Short/Full 双栏 + Do not sell link text
$ A-53 -> 7 生命周期事件矩阵 (Order confirmation/Shipping/Delivery/Refund/Return received/Password reset/Abandoned checkout 3h)
$ A-54 -> 7 政策列表 + 每行 Edit + Last updated by
$ A-57 -> + Locale / Tax mode 列
$ A-58 -> filters Staff/Action/Date; 表头 Staff/Action/Target
$ A-30 -> + Addresses 卡 + Segments 卡 (aside)
$ A-38 -> 网格 8 -> 12 tiles
$ static 0 / lint 0 / a11y 10 页 80 combos PASS / visual 10 页 30 shots 0 failing 0 quant-fail
$ repo lint 321/321 · T9 4/4
! A-58 行详情以 dialog 代替卡片所述 m-drawer: admin.js 行为上限 C-3 无抽屉开关, 避免"打不开的抽屉"; 记 needs-composition-change

## W4 终态门禁（2026-11-30）
$ npm run lint -> 0 (tests 321 / pass 321 / fail 0)
$ npm run showcase:lint -> 0 (0 violations; baseline 333)
$ node ai/selfcheck/showcase-static.mjs -> 0 (brokenRefs 0 / undefinedClasses 0 / stageMismatch 0 / hard 0)
$ npm run verify:showcase -> 0 (lint 0 · static 0 · data 12/12 · a11y 60 · visual 30/0 · behavior 43/0/0 · perf PASS)
$ npm run showcase:a11y:all -> 0 (112 pages × 3 viewports = 336 combos)
$ node --test ai/selfcheck/showcase-shell.test.mjs -> 0 (4/4)
$ candidates: w4a 57 + w4b 48 = 105 张, 0 failing, 0 quant-fail
$ 报告: reports/gate-c-2026-11-29/GATE-C-W4-REPORT-2026-11-30.md -> 停点 E (待用户裁定 W5)
## skill (W5 start · 2026-11-30 · §5.2 Q1-Q10)
### Q1 form validation error inline
**Domain:** ux | **Query:** form validation error inline
- **Issue:** Focusable Error Summary
- **Do:** Place it at the top of the form; move focus to its heading or container after failed submit; link each item to its invalid field; retain inline errors
- **Issue:** Inline Validation
### Q2 data table bulk actions saved views
**Domain:** ux | **Query:** data table bulk actions saved views
- **Issue:** Bulk Actions
- **Do:** Allow multi-select and bulk edit
- **Don't:** Single row actions only
### Q3 responsive table mobile
**Domain:** ux | **Query:** responsive table mobile
- **Issue:** Table Handling
- **Do:** Use horizontal scroll or card layout
- **Don't:** Wide tables breaking layout
### Q4 destructive confirm undo
**Domain:** ux | **Query:** destructive confirm undo
- **Issue:** Confirmation Dialogs
- **Do:** Confirm before delete/irreversible actions
- **Don't:** Delete without confirmation
### Q5 skeleton loading perceived
**Domain:** ux | **Query:** skeleton loading perceived
- **Issue:** Loading Indicators
- **Do:** Follow platform and component guidance; preserve layout focus and accessible busy status
- **Don't:** Apply one timing threshold to every operation or leave long waits unexplained
### Q6 modal focus trap
**Domain:** ux | **Query:** modal focus trap
- **Issue:** Modal Dialog Focus
- **Do:** Move focus into the dialog when it opens; keep Tab and Shift+Tab inside while it is open; close it with Escape; on close return focus to the control that opened it, or to the next logical element if that control is gone
- **Don't:** Leave focus on the page behind the dialog, let Tab reach background content, or reset focus to the top of the page after closing
### Q7 password authentication login
**Domain:** ux | **Query:** password authentication login
- **Issue:** Password Visibility
- **Do:** Toggle to show/hide password
- **Don't:** No visibility toggle
### Q8 empty state error loading skeleton
**Domain:** ux | **Query:** empty state error loading skeleton
- **Issue:** Premature Validation
- **Do:** Validate a field after the user has entered something and leaves it; report empty required fields on submit; keep as-you-type feedback for rules people need while typing such as password requirements or character limits
- **Don't:** Validate on focus, on the first keystrokes of a new entry, or when an untouched empty field loses focus
### Q9 tabs navigation hierarchy
**Domain:** ux | **Query:** tabs navigation hierarchy
- **Issue:** Breadcrumbs
- **Do:** Use for sites with 3+ levels of depth
- **Don't:** Use for flat single-level sites
### Q10 revenue conversion trend dashboard (chart)
- **Data Type:** Funnel / Flow
- **Best Chart Type:** Funnel Chart or Sankey
- **Data Type:** Trend Over Time
- **Best Chart Type:** Line Chart
- **Data Type:** Performance vs Target (Compact)
- **Best Chart Type:** Bullet Chart

## W5a closure (2026-11-30 · 16 页)
$ 前台: S-20 legal/prop-65, S-21 legal/promo-terms (R-S3 复制 terms), S-25 gift-guide (复制 collections), S-28 reviews (faq->hub 重构), S-29 trade (contact->R-S4)
$ 后台: A-13 edit, A-17 print, A-18 drafts, A-32 compliance/dr-0031, A-34 blogs, A-35 a-118, A-36 menus, A-37 redirects, A-39 page-12, A-40 theme, A-43 attract
$ static -> EXIT 1: brokenRefs 140/6 页 (内容子目录实为 3/4 层, 前缀差一级) -> replace_all 修 5 页 ../../->../../../, a-118 ../../../->../../../../; theme crumb 单独修 -> static 0
$ rawColors 6 (theme 页 hex 值) -> 改 token 名 (--m-bg-page/--m-fg/--m-primary/--m-fg-muted/--m-border/--m-critical-solid) -> rawColors 0
$ lint -> EXIT 1: 5 前台复制页继承抽屉 <i style="--m-progress:0"> -> 全部清除 -> lint 0
$ a11y 16 页批 -> PASS (128 combos)
$ visual w5a -> 48 shots 0 failing; quant-fail 3 页: gift-guide H2(sf-h1)->sf-h2; reviews Measure 1190->sf-max-40; page-12 sm 按钮 42px->默认尺寸; 重捕 9 shots 0 quant-fail; a11y 24 combos PASS
$ 读图: gift-guide/trade/dr-0031/page-12 1440 通过 (壳层/裁切/滚动/裸块/数字列 六问无否项)

## W5b + final closure (2026-11-30)
$ W5b 8 页: A-44 automation / A-45 i18n / A-51 settings/checkout / A-55 settings/access / A-56 settings/import-export / A-59 jobs / A-60 onboarding / A-61 commands
$ fix-nav-links -> 56 文件 ×1 (Automation) 翻实
$ static 0 / lint 0 / T9 4/4
$ a11y W5b 8 页批 -> PASS (64 combos); visual w5b 24 shots 0 failing 0 quant-fail; 读图 automation-1440 / onboarding-375 通过
$ final capture 90 路由 x3 -> 270 shots, 0 failing, quant-fail 0 (candidates/final)
$ sha256 清单: reports/gate-c-2026-11-29/baseline-candidate-win32.sha256 (270 行)
$ STOP-F-RE-SIGN-REQUEST.md 已写 (win32 v5, 既有 10 路由沿用 v4)

## 终验（停点 F 前）· 2026-11-30
$ 首跑 a11y:all FAIL: A-13 INPUT.m-input 26×44 (表格内数量输入) -> 数量移出表格 (Quantities 卡) -> PASS
$ 占位链接首扫 3 文件 5 处 (A-01 ×2, A-02 Add product ×2, A-08 面包屑) -> 翻实 -> grep 0
$ 四页 (admin, products, staff, edit) final 候选重捕 12 shots 0 failing; manifest 270 行重算 (gate 根)
$ npm run lint 0 (321/321) / npm run verify 0 / showcase:lint 0
$ static 0 (brokenRefs 0 / rawColors 0 / hard 0) / T9 4/4
$ showcase:a11y:all 0 -> PASS (136 pages × 3 viewports = 408 combos)
$ verify:showcase 0 -> lint 0 · static 0 · data 12/12 · a11y 60 · visual 30/0 · behavior 43/0/0 · perf PASS
$ 报告: GATE-C-W5-REPORT-2026-11-30.md; 签批请求: STOP-F-RE-SIGN-REQUEST.md (win32 v5, 270 候选)

## §11.3 签字后五步（2026-11-30 完成）
$ 用户回复原文 "批准" -> SIGNOFF-2026-11-30.md（manifest sha256 4592cac0…52b9f67b）
$ design.qa.yaml: visual.routes 10->100, runtime.routes 12->102, approved -> win32_v5 (2026-11-30)
$ cp candidates/final/expected/win32/*.png .design-qa/expected/win32/ -> 300 张 (30 v4 + 270 v5)
$ DESIGN.md:3 与 design.qa.yaml 状态同步 v5
$ showcase:visual --check -> visual check: 300 shots, 0 failing (0.000%)
$ verify:showcase -> 0 (lint 0 / static 0 / data 12 / a11y 60 / visual 300/0 / behavior 43/0/0 / perf PASS)
$ GATE-C-REPORT-2026-11-30.md 终版已写
