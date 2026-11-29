#!/usr/bin/env node
/**
 * Gate A · A3 只读侦察（Meridian Design × Still House）。审计产物，不属于业务代码。
 *
 *   CHROME_PATH="C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" \
 *   node showcase/dtc-storefront/still-house/reports/gate-a-2026-11-29/recon.mjs
 *
 * 只写入本目录（recon.json / screenshots/）。对 .design-qa/expected/ 只读（仅读取
 * shop--1440.png 做像素比对），绝不写入、绝不改基线。不改任何页面状态之外的文件。
 */
import { mkdirSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { inflateSync } from "node:zlib";
import { launch, sleep } from "../../../../../ai/selfcheck/lib/cdp.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const SHOTS = join(HERE, "screenshots");
mkdirSync(SHOTS, { recursive: true });
const SH = "showcase/dtc-storefront/still-house";
const EXPECTED_SHOP = resolve(HERE, "../../.design-qa/expected/win32/shop--1440.png");
const HEIGHT = 900;
const VIEWPORTS = [1440, 768, 375, 320];
const SAMPLE_VIEWPORTS = [1440, 375];

const ROUTES = [
  { id: "index", path: "index.html", archetype: "homepage", core: true },
  { id: "shop", path: "shop/index.html", archetype: "plp", core: true },
  { id: "products-arden-carafe", path: "products/arden-carafe/index.html", archetype: "pdp", core: true },
  { id: "cart", path: "cart/index.html", archetype: "cart", core: true, seed: true },
  { id: "checkout", path: "checkout/index.html", archetype: "checkout", core: true, seed: true },
  { id: "search", path: "search/index.html", archetype: "plp" },
  { id: "journal-imperfect-glaze", path: "journal/imperfect-glaze/index.html", archetype: "editorial" },
  { id: "account-orders", path: "account/orders/index.html", archetype: "utility" },
  { id: "legal-terms", path: "legal/terms/index.html", archetype: "utility" },
  { id: "shipping-returns", path: "shipping-returns/index.html", archetype: "utility" },
];

const CART_FIXTURE = JSON.stringify([
  { slug: "arden-carafe", variant: "Clear", qty: 1, price: 6800, name: "Arden Carafe", img: "sh-pdp-arden-01" },
  { slug: "sable-mug", variant: "Sand", qty: 2, price: 2800, name: "Sable Stoneware Mug", img: "sh-prod-mug-01" },
]);

/* 与 showcase-visual.mjs 完全一致的稳定化，保证截图口径可比 */
const STABILIZE = `
(() => {
  const style = document.createElement('style');
  style.id = 'recon-stabilize';
  style.textContent = [
    '*,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important;transition-duration:0s!important;transition-delay:0s!important}',
    'html{scroll-behavior:auto!important}',
    '::-webkit-scrollbar{display:none!important}',
    '[data-mask],.sf-delivery,[data-delivery]{visibility:hidden!important}',
  ].join('\\n');
  document.documentElement.appendChild(style);
})();`;

const SETTLE = `(() => {
  for (const img of document.images) { img.loading = 'eager'; img.decoding = 'sync'; }
  const ready = Promise.all(['fonts' in document ? document.fonts.ready : null,
    ...[...document.images].map((i) => i.complete ? null : new Promise((r) => { i.onload = i.onerror = r; }))]);
  return Promise.race([ready.then(() => true), new Promise((r) => setTimeout(() => r(true), 8000))]);
})()`;

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

/* ---------------------------------------------------------------- in-page --- */
const PERF = () => new Promise((done) => {
  const nav = performance.getEntriesByType("navigation")[0] || {};
  const res = performance.getEntriesByType("resource");
  const cls = performance.getEntriesByType("layout-shift").filter((e) => !e.hadRecentInput).reduce((a, e) => a + e.value, 0);
  let lcp = [];
  const finish = () => done({
    nav: { domContentLoaded: Math.round(nav.domContentLoadedEventEnd || 0), load: Math.round(nav.loadEventEnd || 0) },
    resources: res.length,
    external: res.map((e) => e.name).filter((n) => !n.startsWith("file:")).slice(0, 10),
    byType: res.reduce((a, e) => { a[e.initiatorType] = (a[e.initiatorType] || 0) + 1; return a; }, {}),
    cls: +cls.toFixed(4),
    lcp: lcp[lcp.length - 1] || null,
  });
  try {
    const po = new PerformanceObserver((list) => {
      lcp = list.getEntries().map((e) => ({
        size: e.size, startTime: Math.round(e.startTime), tag: e.element && e.element.tagName,
        cls: e.element && String(e.element.className).slice(0, 50),
        text: e.element && (e.element.textContent || "").trim().slice(0, 30),
        url: (e.url || "").split("/").pop(),
      }));
    });
    po.observe({ type: "largest-contentful-paint", buffered: true });
    setTimeout(() => { po.disconnect(); finish(); }, 250);
  } catch { finish(); }
});

const MOTION = () => {
  const items = [];
  for (const el of document.querySelectorAll("body *")) {
    const s = getComputedStyle(el);
    const an = s.animationName !== "none";
    const tr = s.transitionDuration.split(",").some((d) => parseFloat(d) > 0);
    if (!an && !tr) continue;
    items.push({
      sel: el.tagName.toLowerCase() + "." + String(el.className).trim().split(/\s+/).slice(0, 2).join("."),
      animation: an ? s.animationName : null, animDuration: an ? s.animationDuration : null,
      animDelay: an ? s.animationDelay : null, iter: an ? s.animationIterationCount : null,
      transition: tr ? `${s.transitionProperty} ${s.transitionDuration} ${s.transitionDelay}`.slice(0, 90) : null,
    });
  }
  const durations = {};
  for (const it of items) {
    for (const d of (it.animDuration || "").split(",")) if (d.trim()) durations[d.trim()] = (durations[d.trim()] || 0) + 1;
    if (it.transition) { const m = it.transition.match(/(\d*\.?\d+m?s)/); if (m) durations[m[1]] = (durations[m[1]] || 0) + 1; }
  }
  return {
    reducedMotion: matchMedia("(prefers-reduced-motion: reduce)").matches,
    count: items.length, durations,
    infinite: items.filter((i) => i.iter === "infinite").map((i) => `${i.sel}:${i.animation}`),
    withDelay: items.filter((i) => i.animDelay && i.animDelay !== "0s").map((i) => `${i.sel}:${i.animDelay}`),
    sample: items.slice(0, 40),
  };
};

const PROBE = ({ route, vp }) => {
  const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
  const q = (s, r = document) => Array.from(r.querySelectorAll(s));
  const cs = (el) => getComputedStyle(el);
  const R = (el) => { const r = el.getBoundingClientRect(); return { x: +r.x.toFixed(1), y: +r.y.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1) }; };
  const vis = (el) => {
    if (!el) return false;
    const s = cs(el);
    if (s.display === "none" || s.visibility === "hidden" || Number(s.opacity) === 0) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  const inVp = (el) => { const r = el.getBoundingClientRect(); return r.right > 0 && r.left < innerWidth && r.bottom > 0 && r.top < innerHeight; };
  const sel = (el) => {
    if (!el) return "";
    const c = (typeof el.className === "string" ? el.className : "").trim().split(/\s+/).filter(Boolean);
    return el.tagName.toLowerCase() + (c.length ? "." + c.slice(0, 3).join(".") : "");
  };
  const txt = (el, n = 40) => ((el?.textContent || el?.getAttribute?.("aria-label") || "") + "").replace(/\s+/g, " ").trim().slice(0, n);
  const parse = (str) => {
    if (!str || str === "transparent") return { r: 0, g: 0, b: 0, a: 0 };
    const m = str.match(/[\d.]+/g);
    return { r: +m[0], g: +m[1], b: +m[2], a: m[3] !== undefined ? +m[3] : 1 };
  };
  const lin = (v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
  const lum = ({ r, g, b }) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  const contrast = (a, b) => { const l1 = lum(a), l2 = lum(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); };
  const disp = (s) => /fraunces/i.test(s.fontFamily);
  const de = document.documentElement;
  const out = { route: route.id, archetype: route.archetype, viewport: vp };

  out.meta = {
    title: document.title, lang: de.lang, theme: de.dataset.theme ?? null, colorScheme: cs(de).colorScheme,
    scrollWidth: de.scrollWidth, clientWidth: de.clientWidth, scrollHeight: de.scrollHeight, innerWidth, innerHeight,
    fontsStatus: document.fonts.status, bodyPage: document.body.dataset.page ?? null,
  };
  out.fonts = {
    displayVar: cs(de).getPropertyValue("--m-font-display").trim().slice(0, 100),
    sansVar: cs(de).getPropertyValue("--m-font-sans").trim().slice(0, 100),
    bodyFamily: cs(document.body).fontFamily.slice(0, 100),
    bodySize: cs(document.body).fontSize,
    loaded: [...new Set([...document.fonts].filter((f) => f.status === "loaded").map((f) => `${f.family}/${f.weight}`))],
    frauncesLoaded: document.fonts.check('16px "Fraunces Variable"'),
    interLoaded: document.fonts.check('16px "Inter Variable"'),
    fontFaceCount: document.fonts.size,
  };

  const h1 = document.querySelector("main h1, .sf-hero__title, [data-role='primary-headline']");
  const bodySample = document.querySelector("main p, .sf-body, body");
  if (h1) {
    const s = cs(h1);
    out.h1 = {
      sel: sel(h1), text: txt(h1, 60), fontSize: s.fontSize, lineHeight: s.lineHeight,
      leading: +(parseFloat(s.lineHeight) / parseFloat(s.fontSize)).toFixed(3), fontWeight: s.fontWeight,
      letterSpacing: s.letterSpacing, textWrap: s.textWrap, textWrapStyle: s.textWrapStyle, usesDisplay: disp(s),
      visible: vis(h1), rect: R(h1),
      containerWidth: h1.parentElement ? Math.round(h1.parentElement.getBoundingClientRect().width) : null,
    };
  }
  out.typeScale = {
    h1: h1 ? parseFloat(cs(h1).fontSize) : null, body: bodySample ? parseFloat(cs(bodySample).fontSize) : null,
    bodySel: bodySample ? sel(bodySample) : null,
    ratio: h1 && bodySample ? +(parseFloat(cs(h1).fontSize) / parseFloat(cs(bodySample).fontSize)).toFixed(3) : null,
  };

  out.headings = q("body h1, body h2, body h3, body legend").map((h) => ({
    tag: h.tagName, text: txt(h, 36), sel: sel(h), fontSize: cs(h).fontSize, usesDisplay: disp(cs(h)), visible: vis(h),
  })).slice(0, 50);

  const dispEls = q("body *").filter((el) => vis(el) && disp(cs(el)) && [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()));
  out.displayFont = {
    count: dispEls.length,
    byTag: dispEls.reduce((a, el) => { a[el.tagName] = (a[el.tagName] || 0) + 1; return a; }, {}),
    items: dispEls.map((el) => ({ tag: el.tagName, sel: sel(el), text: txt(el, 28), fontSize: cs(el).fontSize, weight: cs(el).fontWeight })).slice(0, 80),
  };

  const priceEls = q(".sf-price, [data-price], [data-price-display], .sf-line__price, .sf-summary-row .v, .sf-copaybar__total b, .sf-pcard2__price").filter(vis);
  out.prices = {
    total: priceEls.length,
    withoutTabular: priceEls.filter((el) => !cs(el).fontVariantNumeric.includes("tabular-nums")).length,
    usesDisplay: priceEls.filter((el) => disp(cs(el))).length,
    items: priceEls.map((el) => { const s = cs(el); return { sel: sel(el), text: txt(el, 20), fontSize: s.fontSize, numeric: s.fontVariantNumeric, usesDisplay: disp(s), tag: el.tagName }; }).slice(0, 30),
  };

  const ctas = q(".m-btn--primary, .sf-btn--primary, [data-cta='primary'], button[type='submit'], [data-add], .sf-pcard2__cta, [data-open-filters], [data-cookie-reject], [data-cookie-accept], .m-wallet").filter(vis);
  out.ctas = ctas.map((el) => {
    const s = cs(el); const bg = parse(s.backgroundColor); const fg = parse(s.color);
    return {
      sel: sel(el), text: txt(el, 22), bg: s.backgroundColor, fg: s.color, bgLum: +lum(bg).toFixed(3),
      contrast: bg.a >= 0.9 ? +contrast(fg, bg).toFixed(2) : null, size: R(el), fontSize: s.fontSize, weight: s.fontWeight,
      radius: s.borderRadius, fontFamily: s.fontFamily.slice(0, 40), usesDisplay: disp(s),
    };
  }).slice(0, 40);

  const tmp = document.createElement("i"); tmp.style.color = "var(--m-brand-mark)"; document.body.appendChild(tmp);
  const brandRgb = cs(tmp).color; tmp.remove();
  out.brandRgb = brandRgb;
  const brandEls = q("body *").filter((el) => vis(el) && (() => { const s = cs(el); return s.backgroundColor === brandRgb || s.color === brandRgb; })());
  out.brandColour = {
    count: brandEls.length,
    asBg: brandEls.filter((el) => cs(el).backgroundColor === brandRgb).length,
    asText: brandEls.filter((el) => cs(el).color === brandRgb).length,
    items: brandEls.map((el) => { const s = cs(el); return { tag: el.tagName, sel: sel(el), text: txt(el, 20), bg: s.backgroundColor === brandRgb, color: s.color === brandRgb, size: R(el) }; }).slice(0, 80),
  };

  const cards = q(".sf-pcard2").filter(vis);
  const cardImgs = cards.map((c) => c.querySelector(".sf-pcard2__media img")).filter(Boolean);
  out.cards = {
    count: cards.length,
    withCta: cards.filter((c) => c.querySelector(".sf-pcard2__cta, [data-add]")).length,
    withSwatches: cards.filter((c) => c.querySelector(".sf-pcard2__swatches")).length,
    samples: cards.slice(0, 3).map((c) => {
      const img = c.querySelector(".sf-pcard2__media img"); const media = c.querySelector(".sf-pcard2__media"); const s = cs(c);
      const ir = img ? img.getBoundingClientRect() : null;
      return {
        sel: sel(c), bg: s.backgroundColor, borderTop: s.borderTopWidth, borderTopColor: s.borderTopColor, borderRight: s.borderRightWidth,
        shadow: s.boxShadow === "none" ? "none" : s.boxShadow.slice(0, 60), radius: s.borderRadius, padding: s.padding,
        media: media ? { ...R(media), radius: cs(media).borderRadius } : null,
        img: ir ? { w: +ir.width.toFixed(1), h: +ir.height.toFixed(1), aspect: +(ir.width / ir.height).toFixed(3), top: +ir.top.toFixed(1), bottom: +ir.bottom.toFixed(1) } : null,
        controls: q("button, a", c).map((b) => ({ sel: sel(b), text: txt(b, 16), ...R(b) })),
      };
    }),
    aspects: cardImgs.map((i) => { const r = i.getBoundingClientRect(); return +(r.width / r.height).toFixed(3); }),
    rowAlign: (() => {
      const rows = new Map();
      for (const c of cards) {
        const i = c.querySelector(".sf-pcard2__media img"); if (!i) continue;
        const k = Math.round(c.getBoundingClientRect().top / 10) * 10;
        if (!rows.has(k)) rows.set(k, []);
        rows.get(k).push(+i.getBoundingClientRect().bottom.toFixed(1));
      }
      return [...rows.entries()].filter(([, b]) => b.length >= 2).map(([top, b]) => ({ top, maxDiff: +(Math.max(...b) - Math.min(...b)).toFixed(1) }));
    })(),
  };

  if (vp.width <= 480) {
    const rule8 = "button, a.sf-btn, input[type='checkbox'], input[type='radio'], .sf-qty-btn, [data-touch-target]";
    const ext = "a[href], button, input:not([type='hidden']), select, textarea, [role='button'], summary";
    const rowsOf = (s) => q(s).filter(vis).map((el) => ({ tag: el.tagName.toLowerCase(), sel: sel(el), text: txt(el, 22), ...R(el), display: cs(el).display }));
    const small = (r) => r.filter((x) => x.w < 43.5 || x.h < 43.5);
    const r8 = rowsOf(rule8); const ex = rowsOf(ext);
    out.touch = {
      rule8: { total: r8.length, under44: small(r8).length, under24: r8.filter((x) => x.w < 24 || x.h < 24).length, list: small(r8).slice(0, 60) },
      extended: {
        total: ex.length, under44Inline: small(ex).filter((x) => x.display === "inline").length,
        under44Block: small(ex).filter((x) => x.display !== "inline").length,
        blockList: small(ex).filter((x) => x.display !== "inline").slice(0, 40),
      },
    };
  }

  out.sticky = q(".sf-toolbar2, .sf-buybox2, .sf-summary-card, .sf-coaside, .sf-copaybar, .sf-sticky-atc2, [data-header], .sf-account .sf-sidenav").map((el) => {
    const s = cs(el);
    return { sel: sel(el), position: s.position, display: s.display, top: s.top, zIndex: s.zIndex, visible: vis(el), inVp: inVp(el), rect: R(el) };
  });

  out.sections = q("main > section, .sf-section, [data-section]").filter(vis).map((el) => {
    const s = cs(el);
    return { sel: sel(el), pt: s.paddingTop, pb: s.paddingBottom, mt: s.marginTop, mb: s.marginBottom, bg: s.backgroundColor, h: R(el).h };
  }).slice(0, 40);

  out.grids = q(".sf-pdp2, .sf-plp-layout, .sf-journalrail, .sf-copage, .sf-coagrid2, .sf-hero-bleed, .sf-collhero, .sf-pgrid, .sf-pgrid--3, .sf-cogrid2, .sf-buyrow2, .sf-gallery2, main [class*='grid'], main [class*='rail'], main [class*='split'], main [class*='layout']").filter(vis).map((el) => {
    const s = cs(el);
    const kids = Array.from(el.children).filter(vis).map((k) => +k.getBoundingClientRect().width.toFixed(1));
    return { sel: sel(el), cols: s.gridTemplateColumns, kids, ratio: kids.length === 2 ? +(Math.max(...kids) / Math.min(...kids)).toFixed(3) : null };
  }).slice(0, 30);

  const d = document.querySelector("[data-filterdrawer], .sf-filterdrawer");
  if (d) {
    const s = cs(d); const r = d.getBoundingClientRect();
    const f = q(FOCUSABLE, d);
    out.drawer = {
      attrs: { hidden: d.hidden, ariaHidden: d.getAttribute("aria-hidden"), inert: d.inert, role: d.getAttribute("role"), ariaModal: d.getAttribute("aria-modal"), classes: d.className },
      computed: { display: s.display, visibility: s.visibility, translate: s.translate, transform: s.transform, opacity: s.opacity, position: s.position, zIndex: s.zIndex, height: s.height },
      rect: { x: r.x, y: +r.y.toFixed(1), w: r.width, h: r.height },
      inVpX: r.right > 0 && r.left < innerWidth, inVp: inVp(d),
      focusables: f.length, focusablesVisible: f.filter((x) => vis(x)).length,
      focusableSample: f.slice(0, 8).map((x) => `${sel(x)} "${txt(x, 16)}"`),
    };
    const fd = document.querySelector(".sf-facets-desktop"); const fm = document.querySelector(".sf-facets-mobile");
    out.facets = {
      desktop: fd ? { display: cs(fd).display, rect: R(fd), inVp: inVp(fd), headings: q("h2, h3, legend, summary", fd).map((h) => txt(h, 30)).slice(0, 12) } : null,
      mobileTrigger: fm ? { display: cs(fm).display, rect: R(fm), text: txt(fm, 30), expanded: fm.getAttribute("aria-expanded"), controls: fm.getAttribute("aria-controls") } : null,
    };
  }

  out.ariaHiddenFocusable = q('[aria-hidden="true"]').map((h) => ({ sel: sel(h), focusableVisible: q(FOCUSABLE, h).filter(vis).length })).filter((x) => x.focusableVisible > 0).slice(0, 10);

  out.a11y = {
    imgsWithoutAlt: q("img").filter((i) => !i.hasAttribute("alt")).length,
    imgsWithEmptyAlt: q('img[alt=""]').length,
    buttonsWithoutName: q("button").filter((b) => vis(b) && !txt(b) && !b.getAttribute("aria-label") && !b.getAttribute("title")).map(sel).slice(0, 10),
    linksWithoutName: q("a[href]").filter((a) => vis(a) && !txt(a) && !a.getAttribute("aria-label")).map(sel).slice(0, 10),
    inputsWithoutLabel: q("input:not([type='hidden']):not([type='submit']):not([type='button']), select, textarea").filter(vis).filter((i) => !(i.labels && i.labels.length) && !i.getAttribute("aria-label") && !i.getAttribute("aria-labelledby")).map(sel).slice(0, 10),
    dialogs: q("[role='dialog']").map((x) => ({ sel: sel(x), ariaHidden: x.getAttribute("aria-hidden"), hidden: x.hidden, ariaModal: x.getAttribute("aria-modal") })),
    skipLink: (() => { const a = q("a[href^='#']")[0]; return a ? { text: txt(a, 30), target: a.getAttribute("href"), targetExists: !!document.querySelector(a.getAttribute("href")) } : null; })(),
  };

  const header = document.querySelector("[data-header], .sf-header");
  if (header) out.header = { rect: R(header), position: cs(header).position, children: q("a, button", header).map((el) => ({ sel: sel(el), text: txt(el, 16), ...R(el), display: cs(el).display })).slice(0, 12) };
  const footer = document.querySelector("footer");
  if (footer) {
    const ftxt = q("a, p, li, span, h2, h3, small", footer).filter(vis);
    out.footer = {
      columns: q(":scope > * > *", footer).filter(vis).map((el) => ({ sel: sel(el), ...R(el) })).slice(0, 12),
      linkCount: q("a", footer).length,
      minFont: Math.min(...ftxt.map((el) => parseFloat(cs(el).fontSize))),
      smallText: ftxt.filter((el) => parseFloat(cs(el).fontSize) < 12).length,
      linkSample: q("a", footer).filter(vis).slice(0, 6).map((a) => ({ text: txt(a, 20), ...R(a) })),
    };
  }

  out.images = {
    count: document.images.length, lazy: q('img[loading="lazy"]').length, eager: q('img[loading="eager"]').length,
    withoutDims: q("img").filter((i) => !(i.getAttribute("width") && i.getAttribute("height"))).length,
    fetchpriority: q("img[fetchpriority]").map((i) => ({ src: (i.getAttribute("src") || "").split("/").pop(), fp: i.getAttribute("fetchpriority") })),
    firstContentImg: (() => { const img = q("main img")[0]; return img ? { src: (img.getAttribute("src") || "").split("/").pop(), loading: img.loading, fp: img.getAttribute("fetchpriority"), w: img.getAttribute("width"), h: img.getAttribute("height"), ...R(img) } : null; })(),
  };

  out.forms = q("input:not([type='hidden']), select, textarea").filter(vis).map((el) => ({
    sel: sel(el), type: el.type, id: el.id || null, name: el.name || null,
    label: el.labels && el.labels[0] ? txt(el.labels[0], 30) : null, ariaLabel: el.getAttribute("aria-label"), ariaDescribedby: el.getAttribute("aria-describedby"), ...R(el),
  })).slice(0, 30);

  out.prose = q("article p, .sf-prose p, .sf-editorial p, main p").filter(vis).map((p) => ({ sel: sel(p), w: R(p).w, fontSize: cs(p).fontSize, leading: +(parseFloat(cs(p).lineHeight) / parseFloat(cs(p).fontSize)).toFixed(2) })).filter((p) => p.w > 780).slice(0, 10);
  return out;
};

const DRAWER = () => {
  const d = document.querySelector("[data-filterdrawer], .sf-filterdrawer");
  if (!d) return null;
  const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
  const s = getComputedStyle(d); const r = d.getBoundingClientRect();
  const f = Array.from(d.querySelectorAll(FOCUSABLE)); const a = document.activeElement;
  const t = document.querySelector("[data-open-filters]");
  return {
    attrs: { hidden: d.hidden, ariaHidden: d.getAttribute("aria-hidden"), inert: d.inert, classes: d.className },
    computed: { display: s.display, visibility: s.visibility, translate: s.translate, transform: s.transform, opacity: s.opacity, zIndex: s.zIndex },
    rect: { x: r.x, y: +r.y.toFixed(1), w: r.width, h: r.height },
    inVp: r.right > 0 && r.left < innerWidth && r.bottom > 0 && r.top < innerHeight,
    focusables: f.length, focusablesVisible: f.filter((x) => x.getClientRects().length && getComputedStyle(x).visibility !== "hidden").length,
    activeInside: d.contains(a), active: a ? sel(a) : null,
    scrollLock: { htmlOverflow: getComputedStyle(document.documentElement).overflow, bodyOverflow: getComputedStyle(document.body).overflow, bodyClass: document.body.className },
    trigger: t ? { display: getComputedStyle(t).display, expanded: t.getAttribute("aria-expanded"), controls: t.getAttribute("aria-controls") } : null,
  };
  function sel(el) { const c = (typeof el.className === "string" ? el.className : "").trim().split(/\s+/).slice(0, 3).join("."); return el.tagName.toLowerCase() + (c ? "." + c : ""); }
};

/* §8.4 断言：阈值与维度逐字保留；S 为选择器集合（literal = 协议原文，aligned = Still House BEM） */
const ASSERT = ({ route, vp, S }) => {
  const violations = []; const matched = {};
  const isDesktop = vp.width >= 1024; const isMobile = vp.width <= 480;
  const parseRgba = (str) => {
    if (!str || str === "transparent") return { r: 0, g: 0, b: 0, a: 0 };
    const m = str.match(/[\d.]+/g);
    if (!m || m.length < 3) return { r: 0, g: 0, b: 0, a: 0 };
    return { r: Number(m[0]), g: Number(m[1]), b: Number(m[2]), a: m[3] !== undefined ? Number(m[3]) : 1 };
  };
  const getLuminance = ({ r, g, b }) => {
    const [R, G, B] = [r, g, b].map((v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); });
    return 0.2126 * R + 0.7152 * G + 0.0722 * B;
  };
  const isVisible = (el) => {
    if (!el) return false;
    const st = window.getComputedStyle(el);
    if (st.display === "none" || st.visibility === "hidden" || Number(st.opacity) === 0) return false;
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  };
  const docScrollWidth = document.documentElement.scrollWidth;
  if (docScrollWidth > vp.width + 1) violations.push(`[Rule-0 Reflow] 页面发生横向溢出: scrollWidth=${docScrollWidth}px > viewport=${vp.width}px`);
  const h1 = document.querySelector(S.h1);
  const bodySample = document.querySelector("main p, .sf-body, body");
  matched.h1 = !!h1; matched.bodySample = !!bodySample;
  if (isVisible(h1) && isVisible(bodySample) && route.archetype !== "checkout") {
    const h1Size = parseFloat(window.getComputedStyle(h1).fontSize);
    const bodySize = parseFloat(window.getComputedStyle(bodySample).fontSize) || 16;
    const scaleRatio = h1Size / bodySize;
    const minRatio = isDesktop ? (route.archetype === "homepage" || route.archetype === "editorial" ? 2.5 : 2.25) : 1.75;
    matched.rule1 = { h1Size, bodySize, scaleRatio: +scaleRatio.toFixed(3), minRatio };
    if (scaleRatio < minRatio) violations.push(`[Rule-1 TypeScale] 首屏主标题字阶比不足: H1(${h1Size.toFixed(1)}px) / Body(${bodySize.toFixed(1)}px) = ${scaleRatio.toFixed(2)} < 要求下限 ${minRatio}`);
  }
  if (isVisible(h1)) {
    const h1Style = window.getComputedStyle(h1);
    const lineHeightRatio = parseFloat(h1Style.lineHeight) / parseFloat(h1Style.fontSize);
    matched.rule2Leading = +lineHeightRatio.toFixed(3);
    if (lineHeightRatio > 1.28) violations.push(`[Rule-2 DisplayLeading] 主标题行高过松散 (${lineHeightRatio.toFixed(2)} > 1.28)，破坏编辑化紧凑张力`);
    if (h1Style.textWrap && h1Style.textWrap !== "balance" && h1Style.textWrapStyle !== "balance") violations.push(`[Rule-2 TextWrap] 主标题未启用 text-wrap: balance (当前为 ${h1Style.textWrap || "normal"})`);
  }
  const proseParas = Array.from(document.querySelectorAll(S.prose)).filter(isVisible);
  matched.prose = proseParas.length;
  for (const p of proseParas) { const rect = p.getBoundingClientRect(); if (isDesktop && rect.width > 780) { violations.push(`[Rule-2 Measure] 正文段落行宽超标: ${Math.round(rect.width)}px > 780px (约 72ch 上限)`); break; } }
  const numericEls = Array.from(document.querySelectorAll(S.numeric)).filter(isVisible);
  matched.numeric = numericEls.length;
  for (const numEl of numericEls) { const fv = window.getComputedStyle(numEl).fontVariantNumeric; if (!fv.includes("tabular-nums")) { violations.push(`[Rule-2 TabularNums] 价格/金额元素 (${numEl.className || numEl.tagName}) 未启用 font-variant-numeric: tabular-nums (当前: ${fv})`); break; } }
  if (route.archetype === "checkout") {
    const rootDisplayFont = window.getComputedStyle(document.documentElement).getPropertyValue(S.fontVar).trim().split(",")[0].replace(/['"]/g, "");
    const checkoutHeadings = Array.from(document.querySelectorAll("main h2, main h3, main legend")).filter(isVisible);
    matched.checkoutHeadings = checkoutHeadings.length;
    for (const ch of checkoutHeadings) { const ff = window.getComputedStyle(ch).fontFamily; if (rootDisplayFont && ff.includes(rootDisplayFont)) { violations.push(`[Rule-2 ArchetypeFont] Checkout 结账页标题 (${ch.textContent?.trim().slice(0, 20)}) 违规使用了装饰性 Display 字体 (${rootDisplayFont})`); break; } }
  }
  const primaryCtas = Array.from(document.querySelectorAll(S.cta)).filter(isVisible);
  matched.primaryCtas = primaryCtas.length;
  for (const cta of primaryCtas) {
    const bg = parseRgba(window.getComputedStyle(cta).backgroundColor); const lum = getLuminance(bg);
    const isHighContrastDark = bg.a >= 0.9 && lum <= 0.12; const isHighContrastLightOnDark = bg.a >= 0.9 && lum >= 0.85;
    if (!isHighContrastDark && !isHighContrastLightOnDark) violations.push(`[Rule-3 PrimaryCTA] 主转化 CTA (${cta.textContent?.trim().slice(0, 20)}) 违反近黑高对比纪律: background=${window.getComputedStyle(cta).backgroundColor}, luminance=${lum.toFixed(3)}`);
  }
  const sections = Array.from(document.querySelectorAll(S.sections)).filter(isVisible);
  matched.sections = sections.length;
  if (sections.length >= 2) {
    const sStyle = window.getComputedStyle(sections[1]);
    const macroSpace = Math.max(parseFloat(sStyle.paddingTop) || 0, parseFloat(sStyle.marginTop) || 0, parseFloat(sStyle.paddingBottom) || 0);
    const minMacro = isDesktop ? 72 : 44;
    matched.rule4 = { macroSpace, minMacro };
    if (macroSpace < minMacro) violations.push(`[Rule-4 MacroSpace] Section 级宏观垂直留白不足: ${macroSpace}px < ${minMacro}px (${isDesktop ? "Desktop" : "Mobile"})`);
  }
  if (isDesktop && (route.archetype === "homepage" || route.archetype === "editorial")) {
    const splitGrids = Array.from(document.querySelectorAll(S.asym)).filter(isVisible);
    matched.asymGrids = splitGrids.length; matched.rule5 = [];
    for (const grid of splitGrids) {
      const children = Array.from(grid.children).filter(isVisible);
      if (children.length === 2) {
        const w1 = children[0].getBoundingClientRect().width; const w2 = children[1].getBoundingClientRect().width;
        const ratio = Math.max(w1, w2) / Math.max(1, Math.min(w1, w2));
        matched.rule5.push({ sel: grid.className, ratio: +ratio.toFixed(2) });
        if (ratio < 1.2) violations.push(`[Rule-5 AsymmetricGrid] 叙事非对称网格退化为平庸均分 (50:50): 左右列宽比=${ratio.toFixed(2)} < 1.20`);
      }
    }
  }
  const productCards = Array.from(document.querySelectorAll(S.card)).filter(isVisible);
  matched.productCards = productCards.length;
  const rowBuckets = new Map();
  for (const card of productCards) {
    const cs = window.getComputedStyle(card);
    const bg = parseRgba(cs.backgroundColor);
    const borderTop = parseFloat(cs.borderTopWidth) || 0; const borderRight = parseFloat(cs.borderRightWidth) || 0;
    const hasBoxShadow = cs.boxShadow && cs.boxShadow !== "none";
    if (bg.a > 0.01 || borderTop > 0 || borderRight > 0 || hasBoxShadow) { violations.push(`[Rule-7 ContainerlessCard] 商品卡违反无容器直出契约: bg=${cs.backgroundColor}, border=${borderTop}px, shadow=${cs.boxShadow}`); break; }
    const media = card.querySelector("img, .sf-product-card__media, picture, .sf-pcard2__media img");
    if (isVisible(media)) {
      const mRect = media.getBoundingClientRect();
      if (mRect.height > 0) {
        const aspect = mRect.width / mRect.height;
        const isStandardPortrait = Math.abs(aspect - 0.8) <= 0.04 || Math.abs(aspect - 0.75) <= 0.04;
        if (!isStandardPortrait) { violations.push(`[Rule-6 ImageAspect] 商品卡主图违背 4:5 (0.80) 或 3:4 (0.75) 竖向画幅契约: 实测宽高比=${aspect.toFixed(3)} (${Math.round(mRect.width)}x${Math.round(mRect.height)})`); break; }
      }
      const rowKey = Math.round(card.getBoundingClientRect().top / 10) * 10;
      if (!rowBuckets.has(rowKey)) rowBuckets.set(rowKey, []);
      rowBuckets.get(rowKey).push(mRect.bottom);
    }
  }
  for (const [rowTop, bottoms] of rowBuckets.entries()) {
    if (bottoms.length >= 2) { const maxDiff = Math.max(...bottoms) - Math.min(...bottoms); if (maxDiff > 2.5) { violations.push(`[Rule-5/6 RowAlignment] 同一行商品卡 (top≈${rowTop}px) 图片底边未对齐，高低差=${maxDiff.toFixed(1)}px > 2.5px`); break; } }
  }
  if (route.archetype === "plp" && isDesktop) {
    const filterDrawer = document.querySelector(S.drawer);
    matched.filterDrawer = !!filterDrawer;
    if (filterDrawer && isVisible(filterDrawer)) {
      const dRect = filterDrawer.getBoundingClientRect();
      const inViewport = dRect.right > 0 && dRect.left < vp.width;
      matched.rule8Drawer = { isVisible: true, inViewport, top: Math.round(dRect.top), height: Math.round(dRect.height) };
      if (inViewport) violations.push(`[Rule-8 / CF-09 DrawerLeak] PLP 桌面端 (1440px) 筛选 Drawer 处于可见/未收起状态，与桌面筛选侧栏发生状态冲突`);
    }
  }
  if (isMobile) {
    const touchTargets = Array.from(document.querySelectorAll(S.touch)).filter(isVisible);
    matched.touchTargets = touchTargets.length;
    const failing = touchTargets.filter((t) => { const r = t.getBoundingClientRect(); return r.width < 43.5 || r.height < 43.5; });
    matched.touchFailing = failing.length;
    for (const target of failing) {
      const r = target.getBoundingClientRect();
      violations.push(`[Rule-8 TouchTarget] 移动端交互控件 (${target.className || target.tagName}: "${target.textContent?.trim().slice(0, 15)}") 触控尺寸不达标: ${Math.round(r.width)}x${Math.round(r.height)}px < 44x44px`);
      break;
    }
  }
  return { violations, matched };
};

const S_LITERAL = {
  asym: ".sf-grid--asymmetric, [data-grid='asymmetric'], .sf-editorial-split",
  card: ".sf-product-card, [data-component='product-card']",
  drawer: ".sf-filter-drawer, [data-component='filter-drawer'], #filter-drawer",
  fontVar: "--font-display",
  numeric: ".sf-price, [data-price], .sf-cartline__price, .sf-summary__total, [data-numeric='tabular']",
  cta: ".sf-btn--primary, [data-cta='primary'], button[type='submit'].sf-btn, .sf-buybox__submit",
  touch: "button, a.sf-btn, input[type='checkbox'], input[type='radio'], .sf-qty-btn, [data-touch-target]",
  prose: "article p, .sf-prose p, .sf-editorial p, .sf-journal__content p, [data-measure='prose'] p",
  h1: "main h1, .sf-hero__title, [data-role='primary-headline']",
  sections: "main > section, .sf-section, [data-section]",
};
const S_ALIGNED = {
  asym: `${S_LITERAL.asym}, .sf-journalrail, [data-grid], .sf-pdp2`,
  card: `${S_LITERAL.card}, .sf-pcard2`,
  drawer: `${S_LITERAL.drawer}, [data-filterdrawer], .sf-filterdrawer`,
  fontVar: "--m-font-display",
  numeric: `${S_LITERAL.numeric}, .sf-line__price, [data-co-total], [data-co-subtotal], .sf-summary-row .v, .sf-copaybar__total b`,
  cta: `${S_LITERAL.cta}, .m-btn--primary, button[type='submit'], [data-add]`,
  touch: S_LITERAL.touch,
  prose: S_LITERAL.prose,
  h1: S_LITERAL.h1,
  sections: S_LITERAL.sections,
};

/* ------------------------------------------------------------------ PNG --- */
function decodePNG(buf) {
  let pos = 8, w = 0, h = 0, depth = 0, colorType = 0; const idat = [];
  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos); const type = buf.toString("ascii", pos + 4, pos + 8);
    const data = buf.subarray(pos + 8, pos + 8 + len);
    if (type === "IHDR") { w = data.readUInt32BE(0); h = data.readUInt32BE(4); depth = data[8]; colorType = data[9]; }
    else if (type === "IDAT") idat.push(data); else if (type === "IEND") break;
    pos += 12 + len;
  }
  if (depth !== 8) throw new Error(`unsupported PNG bit depth ${depth}`);
  const bpp = colorType === 6 ? 4 : colorType === 2 ? 3 : 0;
  if (!bpp) throw new Error(`unsupported PNG color type ${colorType}`);
  const raw = inflateSync(Buffer.concat(idat)); const stride = w * bpp; const out = Buffer.alloc(w * h * 4);
  let prev = Buffer.alloc(stride); let p = 0;
  for (let y = 0; y < h; y++) {
    const filter = raw[p++]; const line = Buffer.from(raw.subarray(p, p + stride)); p += stride;
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? line[x - bpp] : 0; const b = prev[x]; const c = x >= bpp ? prev[x - bpp] : 0;
      let v = line[x];
      if (filter === 1) v += a; else if (filter === 2) v += b; else if (filter === 3) v += Math.floor((a + b) / 2);
      else if (filter === 4) { const qq = a + b - c; const pa = Math.abs(qq - a), pb = Math.abs(qq - b), pc = Math.abs(qq - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      line[x] = v & 0xff;
    }
    for (let x = 0; x < w; x++) {
      const o = (y * w + x) * 4;
      out[o] = line[x * bpp]; out[o + 1] = line[x * bpp + 1]; out[o + 2] = line[x * bpp + 2]; out[o + 3] = bpp === 4 ? line[x * bpp + 3] : 255;
    }
    prev = line;
  }
  return { w, h, data: out };
}
function diffPNG(a, b, tolerance = 12) {
  if (a.w !== b.w || a.h !== b.h) return { sameSize: false, changed: a.w * a.h, ratio: 1, bbox: null };
  let changed = 0, minX = a.w, minY = a.h, maxX = -1, maxY = -1;
  for (let y = 0; y < a.h; y++) for (let x = 0; x < a.w; x++) {
    const i = (y * a.w + x) * 4;
    const d = Math.max(Math.abs(a.data[i] - b.data[i]), Math.abs(a.data[i + 1] - b.data[i + 1]), Math.abs(a.data[i + 2] - b.data[i + 2]));
    if (d > tolerance) { changed++; if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y; }
  }
  return { sameSize: true, changed, ratio: +(changed / (a.w * a.h)).toFixed(6), bbox: changed ? { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 } : null };
}
const md5 = (buf) => createHash("md5").update(buf).digest("hex");

/* --------------------------------------------------------------- driver --- */
async function tabWalk(cdp, maxN) {
  await cdp.evaluate(`(() => { document.activeElement && document.activeElement.blur(); window.scrollTo(0, 0); return true; })()`);
  const steps = [];
  for (let i = 0; i < maxN; i++) {
    await cdp.press("Tab");
    const info = await cdp.evaluate(`(() => {
      const a = document.activeElement; if (!a || a === document.body) return null;
      const r = a.getBoundingClientRect(); const s = getComputedStyle(a); const d = document.querySelector('[data-filterdrawer]');
      const ah = a.closest('[aria-hidden="true"]');
      return { tag: a.tagName.toLowerCase(), cls: String(a.className || '').slice(0, 50), text: (a.getAttribute('aria-label') || a.textContent || '').replace(/\\s+/g, ' ').trim().slice(0, 30),
        inDrawer: !!(d && d.contains(a)), inAriaHidden: !!(ah && ah !== document.body), ariaHost: ah ? ah.className : null,
        top: Math.round(r.top), h: Math.round(r.height), inVp: r.bottom > 0 && r.top < innerHeight };
    })()`);
    steps.push(info);
    if (info && info.inDrawer) break;
  }
  return steps;
}

const recon = { generatedAt: new Date().toISOString(), node: process.version, platform: process.platform, browser: null, routes: ROUTES, viewports: VIEWPORTS, pages: [] };
const cdp = await launch({ port: 9351, width: 1440, height: HEIGHT });
const consoleLog = [];
try {
  recon.browser = await cdp.send("Browser.getVersion");
  let seedId = null;
  for (const route of ROUTES) {
    if (seedId) await cdp.send("Page.removeScriptToEvaluateOnNewDocument", { identifier: seedId });
    const added = await cdp.send("Page.addScriptToEvaluateOnNewDocument", {
      source: route.seed ? `try{localStorage.setItem('sh.cart.v1', ${JSON.stringify(CART_FIXTURE)});}catch(e){}` : "try{localStorage.removeItem('sh.cart.v1');}catch(e){}",
    });
    seedId = added.identifier;
    for (const width of route.core ? VIEWPORTS : SAMPLE_VIEWPORTS) {
      await cdp.viewport(width, HEIGHT);
      await cdp.navigate(`${SH}/${route.path}`);
      await cdp.evaluate(SETTLE, true);
      const perf = await cdp.evaluate(`(${PERF.toString()})()`, true);
      const motion = await cdp.evaluate(`(${MOTION.toString()})()`);
      await cdp.evaluate(STABILIZE);
      await sleep(400);
      const args = JSON.stringify({ route: { id: route.id, archetype: route.archetype }, vp: { width, height: HEIGHT } });
      const probe = await cdp.evaluate(`(${PROBE.toString()})(${args})`);
      const assertions = {
        literal: await cdp.evaluate(`(${ASSERT.toString()})(${JSON.stringify({ route: { id: route.id, archetype: route.archetype }, vp: { width, height: HEIGHT }, S: S_LITERAL })})`),
        aligned: await cdp.evaluate(`(${ASSERT.toString()})(${JSON.stringify({ route: { id: route.id, archetype: route.archetype }, vp: { width, height: HEIGHT }, S: S_ALIGNED })})`),
      };
      const entry = { route, viewport: { width, height: HEIGHT }, perf, motion, probe, assertions };
      const metrics = await cdp.send("Page.getLayoutMetrics");
      const size = metrics.cssContentSize;
      const clip = { x: 0, y: 0, width: Math.ceil(size.width), height: Math.ceil(size.height), scale: 1 };
      const name = `${route.id}--${width}`;
      const shot = await cdp.send("Page.captureScreenshot", { format: "jpeg", quality: 80, captureBeyondViewport: true, clip });
      writeFileSync(join(SHOTS, `${name}.jpg`), Buffer.from(shot.data, "base64"));
      entry.shot = { file: `screenshots/${name}.jpg`, width: clip.width, height: clip.height };

      if (route.id === "shop" && width === 1440) {
        const png = Buffer.from((await cdp.send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true, clip })).data, "base64");
        writeFileSync(join(SHOTS, "shop--1440-recon.png"), png);
        const expected = readFileSync(EXPECTED_SHOP);
        const cmp = { expectedFile: ".design-qa/expected/win32/shop--1440.png", expectedMd5: md5(expected), reconMd5: md5(png), identical: md5(expected) === md5(png) };
        if (!cmp.identical) Object.assign(cmp, diffPNG(decodePNG(expected), decodePNG(png)));
        await cdp.evaluate(`(() => { const s = document.createElement('style'); s.id = 'recon-cf09'; s.textContent = '.sf-filterdrawer:not(.is-open){visibility:hidden!important}'; document.head.appendChild(s); return true; })()`);
        await sleep(200);
        const png2 = Buffer.from((await cdp.send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true, clip })).data, "base64");
        writeFileSync(join(SHOTS, "shop--1440-recon-drawer-hidden.png"), png2);
        const hiddenDiff = diffPNG(decodePNG(png), decodePNG(png2));
        await cdp.evaluate(`(() => { document.getElementById('recon-cf09').remove(); return true; })()`);
        await sleep(200);
        const vpShot = await cdp.send("Page.captureScreenshot", { format: "jpeg", quality: 80, captureBeyondViewport: false });
        writeFileSync(join(SHOTS, "shop--1440-viewport.jpg"), Buffer.from(vpShot.data, "base64"));
        entry.cf09 = { compare: cmp, drawerHiddenDiff: hiddenDiff, tabWalk: await tabWalk(cdp, 90) };
      }
      if (route.id === "shop" && width === 375) {
        const before = await cdp.evaluate(`(${DRAWER.toString()})()`);
        await cdp.evaluate(`(() => { document.querySelector('[data-open-filters]').click(); return true; })()`);
        await sleep(500);
        const open = await cdp.evaluate(`(${DRAWER.toString()})()`);
        const openShot = await cdp.send("Page.captureScreenshot", { format: "jpeg", quality: 80 });
        writeFileSync(join(SHOTS, "shop--375-drawer-open.jpg"), Buffer.from(openShot.data, "base64"));
        await cdp.press("Escape");
        await sleep(600);
        const closed = await cdp.evaluate(`(${DRAWER.toString()})()`);
        entry.cf09mobile = { before, open, closed };
      }
      recon.pages.push(entry);
      const a = assertions.literal.violations.length, b = assertions.aligned.violations.length;
      console.log(`${name.padEnd(30)} ${String(clip.width).padStart(5)}x${String(clip.height).padEnd(6)} scrollW=${probe.meta.scrollWidth} h1=${probe.h1 ? probe.h1.fontSize + "/" + probe.h1.leading + "/" + probe.h1.textWrap : "-"} literal=${a} aligned=${b}`);
    }
  }
} catch (err) {
  recon.error = String(err && err.stack || err);
  console.error("RECON ERROR:", recon.error);
} finally {
  await cdp.close();
}
writeFileSync(join(HERE, "recon.json"), JSON.stringify(recon, null, 2));
console.log(`done: ${recon.pages.length} shots → ${HERE}`);
