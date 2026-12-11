#!/usr/bin/env node
/**
 * O4 runtime a11y harness（axe-core + Chrome CDP，零 Playwright 依赖）。
 * 用法：npm run a11y  （需要本机 Chrome/Chromium；CI 用 setup-chrome）
 * 覆盖：design-system.html × 320/375/768/1440 × default/dark；
 *       WCAG 2.0/2.1/2.2 A/AA；搜索名称、separator 嵌套、滚动区域可聚焦、深色链接辨识；
 *       375px 焦点可见；320px 无横向滚动；dir=rtl 镜像。
 * 键盘路径与焦点管理见 runtime-behavior.mjs；本地化膨胀见 runtime-l10n.mjs。
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { launch, root, sleep } from "./lib/cdp.mjs";

const axeSource = readFileSync(resolve(root, "node_modules/axe-core/axe.min.js"), "utf8");

const PROFILE = (() => {
  const i = process.argv.indexOf("--profile");
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : "default";
})();
const PAGES_ARG = (() => {
  const i = process.argv.indexOf("--pages");
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1].split(",").filter(Boolean) : null;
})();
const SHOWCASE = "showcase/dtc-storefront/Still House/";
const walkPages = (rel) => {
  const out = [];
  (function walk(dir) {
    for (const name of readdirSync(join(root, dir))) {
      const p = `${dir}/${name}`;
      if (statSync(join(root, p)).isDirectory()) {
        if (!/\/(reports|\.design-qa)$/.test(p)) walk(p);
      } else if (p.endsWith(".html")) out.push(p);
    }
  })(rel.replace(/\/$/, ""));
  return out.sort();
};
const PAGES = PAGES_ARG ?? (PROFILE === "showcase-all" ? walkPages(SHOWCASE) : PROFILE === "showcase" ? [
  SHOWCASE + "index.html",
  SHOWCASE + "shop/index.html",
  SHOWCASE + "shop/tableware/index.html",
  SHOWCASE + "products/arden-carafe/index.html",
  SHOWCASE + "products/sable-mug/index.html",
  SHOWCASE + "search/index.html",
  SHOWCASE + "cart/index.html",
  SHOWCASE + "checkout/index.html",
  SHOWCASE + "checkout/confirmation/index.html",
  SHOWCASE + "account/orders/sh-0951/index.html",
  SHOWCASE + "journal/imperfect-glaze/index.html",
  SHOWCASE + "404.html",
] : [
  "design-system.html",
]);
const VIEWPORTS = PROFILE === "showcase-all" ? [320, 375, 1440] : PROFILE === "showcase" ? [320, 375, 768, 1024, 1440] : [320, 375, 768, 1440];
const THEMES = PROFILE === "showcase" || PROFILE === "showcase-all" ? ["light"] : ["light", "dark"];
// 主题/视口切换后 CSS 过渡（background/border 150ms）未结束会让 axe 读到中间色值，
// 深色↔浅色切换时曾误报 4.47:1。等过渡结束再采样。
const SETTLE_MS = 320;

const FOCUSABLE = 'a[href],button,input,select,textarea,summary,[tabindex]:not([tabindex="-1"])';
const SCROLL_REGIONS = '.m-table-wrap,.demo,.ds-t,.m-tabs,.m-seg,.ad-views,.m-drawer__body,.ad-builder__scroll,.ad-builder__stage,.ad-nav';

/* 在页面内执行的自定义断言：axe 覆盖不到的命名/语义组合，以及滚动区域的键盘可达性。 */
const CUSTOM_CHECKS = `(() => {
  const label = (el) => el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') +
    (el.className ? '.' + String(el.className).trim().split(/\\s+/).slice(0, 3).join('.') : '');
  const FOCUSABLE = ${JSON.stringify(FOCUSABLE)};
  const problems = [];

  for (const btn of document.querySelectorAll('.ad-topbar__search')) {
    const name = (btn.getAttribute('aria-label') || '').trim() || btn.innerText.trim();
    if (!name || !/搜索|Search/i.test(name)) problems.push('search-name: ' + label(btn) + ' name=' + JSON.stringify(name));
  }

  for (const sep of document.querySelectorAll('[role="separator"]')) {
    if (sep.querySelector(FOCUSABLE)) problems.push('nested-interactive: ' + label(sep));
  }

  for (const el of document.querySelectorAll(${JSON.stringify(SCROLL_REGIONS)})) {
    const cs = getComputedStyle(el);
    const scrollX = /auto|scroll/.test(cs.overflowX) && el.scrollWidth > el.clientWidth + 1;
    const scrollY = /auto|scroll/.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 1;
    if (!scrollX && !scrollY) continue;
    if (el.matches(FOCUSABLE) || el.querySelector(FOCUSABLE)) continue;
    problems.push('scrollable-not-focusable: ' + label(el));
  }

  return problems;
})()`;

let failed = false;
const summary = [];
let combos = 0;

const cdp = await launch({ port: 9336 });

async function setTheme(dark) {
  await cdp.evaluate(`document.documentElement.classList.toggle('theme-dark', ${dark}); document.body.classList.toggle('theme-dark', ${dark})`);
}

async function axeViolations() {
  await cdp.evaluate(axeSource);
  return cdp.evaluate(`axe.run(document, {
    runOnly: { type: "tag", values: ["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"] },
    resultTypes: ["violations"]
  }).then(r => r.violations.map(v => ({
    id: v.id, impact: v.impact, nodes: v.nodes.length, help: v.help,
    targets: v.nodes.slice(0, 12).map(n => n.target.join(" ")),
    detail: v.nodes.slice(0, 3).map(n => n.failureSummary)
  })))`, true);
}

try {
  for (const rel of PAGES) {
    await cdp.navigate(rel);
    const pageProblems = [];

    for (const theme of THEMES) {
      await setTheme(theme === "dark");
      for (const width of VIEWPORTS) {
        await cdp.viewport(width, 900);
        await sleep(SETTLE_MS);
        combos++;

        const results = await axeViolations();
        const blocking = results.filter((v) => v.impact === "serious" || v.impact === "critical");
        const custom = await cdp.evaluate(CUSTOM_CHECKS);
        const tag = `${width}${theme === "dark" ? " dark" : ""}`;
        if (blocking.length || custom.length) {
          failed = true;
          pageProblems.push({ viewport: width, theme, blocking: blocking.map(({ id, impact, nodes, help, targets }) => ({ id, impact, nodes, help, targets })), custom });
          console.log(`\n${rel} [${tag}]: FAIL`);
          for (const v of blocking) {
            console.log(`  [${v.impact}] ${v.id} ×${v.nodes} — ${v.help}`);
            for (const t of v.targets) console.log(`      ${t}`);
            if (v.detail?.length) console.log(`      ${v.detail[0].replace(/\n/g, " ")}`);
          }
          for (const p of custom) console.log(`  [custom] ${p}`);
        }
      }
    }

    /* 375px 焦点可见：键盘模态后逐个聚焦横滚区域，必须拿到非 none 的外环/阴影。 */
    await setTheme(false);
    await cdp.viewport(375, 900);
    await sleep(SETTLE_MS);
    await cdp.press("Tab");
    await cdp.evaluate("document.activeElement.blur()");
    const focus = await cdp.evaluate(`(() => {
      const FOCUSABLE = ${JSON.stringify(FOCUSABLE)};
      return [...document.querySelectorAll('[tabindex="0"]')]
        .filter((el) => el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1)
        .filter((el) => !el.querySelector(FOCUSABLE))
        .map((el) => {
          el.focus();
          const cs = getComputedStyle(el);
          const ring = cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0;
          const shadow = cs.boxShadow !== 'none';
          return { tag: el.tagName, cls: String(el.className).slice(0, 32), active: document.activeElement === el, ring: ring || shadow };
        });
    })()`);
    const focusBad = focus.filter((f) => !f.active || !f.ring);
    if (focusBad.length) {
      failed = true;
      pageProblems.push({ check: "focus-visible", detail: focusBad });
      console.log(`\n${rel} [focus-visible 375]: FAIL ${JSON.stringify(focusBad)}`);
    }

    if (pageProblems.length) summary.push({ page: rel, problems: pageProblems });
    else console.log(`${rel}: PASS (${VIEWPORTS.length * THEMES.length} combos)`);

    /* 移动端输入地板（V-10）：≤767px 下输入族实高必须 ≥44px、字号必须 ≥16px。
       这两条都在 tokens.css 的 MOBILE FORM FLOOR 里定义，页面若用内联 style 顶掉
       --m-input-h / --m-input-font（静态稿里发生过），只有计算样式能发现。 */
    await cdp.viewport(375, 800);
    await sleep(150);
    const floor = await cdp.evaluate(`(() => {
      const els = [...document.querySelectorAll('.m-input, .m-textarea, .m-select-wrap select')]
        .filter(el => el.checkVisibility ? el.checkVisibility() : el.getClientRects().length);
      return {
        n: els.length,
        tokenH: getComputedStyle(document.documentElement).getPropertyValue('--m-input-h').trim(),
        bad: els.map(el => {
          const h = Math.round(el.getBoundingClientRect().height);
          const fs = Math.round(parseFloat(getComputedStyle(el).fontSize) * 100) / 100;
          return (h < 44 || fs < 16) ? el.tagName + '.' + String(el.className).slice(0, 22) + ' h=' + h + ' fs=' + fs : null;
        }).filter(Boolean)
      };
    })()`);
    if (floor.bad.length) {
      failed = true;
      console.log(`  [mobile-floor] FAIL n=${floor.n} token=${floor.tokenH} 违规=${floor.bad.join(" | ")}`);
    } else {
      console.log(`  [mobile-floor] PASS ${floor.n} 个输入件 ≥44px/16px（--m-input-h=${floor.tokenH}）`);
    }

    /* 触控地板（D-3）：≤480 下所有可交互目标 ≥44×44；仅排除行内文本链接。
       仅对 showcase 页执行——design-system.html 是演示层，不属于 B8-4 的验收面。 */
    if (rel.startsWith("showcase/")) {
    const touchAll = await cdp.evaluate(`(() => {
      const sel = 'button, a[href], input, select, [role="button"], [data-touch-target]';
      const els = [...document.querySelectorAll(sel)].filter(el => el.checkVisibility ? el.checkVisibility() : el.getClientRects().length);
      const bad = [];
      for (const el of els) {
        const textLink = el.tagName === "A" && el.href && !/btn|button/i.test(String(el.className)) && el.getAttribute("role") !== "button" && !el.hasAttribute("data-touch-target");
        if (textLink) continue;
        const r = el.getBoundingClientRect();
        if (r.width < 44 || r.height < 44) bad.push((el.tagName + "." + String(el.className)).slice(0, 44) + " " + Math.round(r.width) + "×" + Math.round(r.height));
      }
      return { n: els.length, bad };
    })()`);
    if (touchAll.bad.length) {
      failed = true;
      console.log(`  [mobile-floor-all] FAIL n=${touchAll.n} 违规=${touchAll.bad.slice(0, 12).join(" | ")}${touchAll.bad.length > 12 ? " …" : ""}`);
    } else {
      console.log(`  [mobile-floor-all] PASS ${touchAll.n} 个可交互目标 ≥44×44（行内文本链接除外）`);
    }
    }

    /* 触控地板（O16）：`.m-size-pill` 承诺 44×44（docs/04 行内可点项）。09 与 design-system
       曾用内联 height:36px 顶掉——axe 的 2.5.8 只保 24px 底线，比自我承诺低 20px。 */
    const pills = await cdp.evaluate(`(() => {
      const els = [...document.querySelectorAll('.m-size-pill')].filter(el => el.checkVisibility ? el.checkVisibility() : el.getClientRects().length);
      return {
        n: els.length,
        bad: els.map(el => {
          const r = el.getBoundingClientRect();
          return (r.width < 44 || r.height < 44) ? Math.round(r.width) + '×' + Math.round(r.height) : null;
        }).filter(Boolean)
      };
    })()`);
    if (pills.bad.length) {
      failed = true;
      console.log(`  [touch-target] FAIL n=${pills.n} 违规=${pills.bad.join(" | ")}`);
    } else if (pills.n) {
      console.log(`  [touch-target] PASS ${pills.n} 个尺码胶囊 ≥44×44`);
    }

    // 320px reflow（axe 不覆盖 1.4.10）
    await cdp.viewport(320, 800);
    await sleep(120);
    const reflow = await cdp.evaluate(`(() => {
      const offenders = [...document.querySelectorAll('body *')]
        .filter(el => el.getBoundingClientRect().right > innerWidth + 1)
        .slice(0, 8)
        .map(el => el.tagName + '.' + String(el.className).slice(0, 48));
      return { vw: innerWidth, sw: document.documentElement.scrollWidth, offenders };
    })()`);
    if (reflow.sw > reflow.vw + 1) {
      failed = true;
      console.log(`  [reflow] FAIL ${reflow.sw} > ${reflow.vw} ${reflow.offenders.join(" | ")}`);
    } else {
      console.log(`  [reflow] PASS ${reflow.sw} <= ${reflow.vw}`);
    }

    // RTL 镜像（原型内容仍为 LTR，但组合层必须能在 dir=rtl 下翻转）
    await cdp.evaluate(`document.documentElement.setAttribute('dir', 'rtl')`);
    await sleep(120);
    const rtl = await cdp.evaluate(`(() => {
      const tips = [...document.querySelectorAll('.m-tooltip')].map((t) => {
        const tip = t.querySelector('.tip');
        const a = t.getBoundingClientRect(), b = tip.getBoundingClientRect();
        return Math.abs((a.left + a.right) - (b.left + b.right)) / 2;
      });
      const navOrigin = [...document.querySelectorAll('.sf-nav a')].slice(0, 1)
        .map((a) => getComputedStyle(a, '::after').transformOrigin.split(' ')[0]);
      const offenders = [...document.querySelectorAll('body *')]
        .filter((el) => el.getBoundingClientRect().left < -1)
        .slice(0, 6)
        .map((el) => el.tagName + '.' + String(el.className).slice(0, 40) + '@' + Math.round(el.getBoundingClientRect().left));
      return { sw: document.documentElement.scrollWidth, vw: innerWidth, tips, navOrigin, offenders };
    })()`);
    const rtlOverflow = rtl.sw > rtl.vw + 1;
    const tipOff = rtl.tips.filter((d) => d > 1);
    const navBad = rtl.navOrigin.filter((o) => o !== "100%");
    if (rtlOverflow || tipOff.length || navBad.length) {
      failed = true;
      console.log(`  [rtl] FAIL overflow=${rtlOverflow ? rtl.sw : 0} tooltipOff=${tipOff.map((d) => d.toFixed(1)).join(",") || "-"} navOrigin=${rtl.navOrigin.join(",") || "-"} ${rtl.offenders.join(" | ")}`);
    } else {
      console.log(`  [rtl] PASS ${rtl.sw} <= ${rtl.vw} tooltip=${rtl.tips.length} nav=${rtl.navOrigin.length}`);
    }
    await cdp.evaluate(`document.documentElement.removeAttribute('dir')`);
    await cdp.viewport(null);
  }
  console.log(`\na11y: ${failed ? "FAIL" : "PASS"} (${PAGES.length} pages × ${VIEWPORTS.length} viewports × ${THEMES.length} themes = ${combos} combos)`);
  if (summary.length) console.log(JSON.stringify(summary, null, 2));
} finally {
  await cdp.close();
}
process.exit(failed ? 1 : 0);
