#!/usr/bin/env node
/**
 * Still House behavior gate — 8 keyboard/DOM flows over CDP.
 * Requires Chrome/Chromium (CHROME_PATH). Exit 0 only when all flows pass.
 */
import { launch, sleep } from "./lib/cdp.mjs";

const BASE = "showcase/dtc-storefront/still-house/";
const CART = JSON.stringify([
  { slug: "arden-carafe", variant: "Clear", qty: 1, price: 6800, name: "Arden Carafe", img: "sh-pdp-arden-01" },
  { slug: "sable-mug", variant: "Chalk", qty: 2, price: 2800, name: "Sable Stoneware Mug", img: "sh-prod-mug-01" },
]);

const results = [];
const cdp = await launch({ port: 9362, width: 1280, height: 900 });
await cdp.send("Page.addScriptToEvaluateOnNewDocument", {
  source: `try{localStorage.setItem('sh.cart.v1', ${JSON.stringify(CART)});localStorage.setItem('sh.cookie.v1','none');}catch(e){}`,
});

const ev = (expr) => cdp.evaluate(expr, true);
const check = async (flow, label, fn) => {
  try {
    await fn();
    results.push({ flow, label, ok: true });
    console.log(`PASS  ${flow} · ${label}`);
  } catch (e) {
    results.push({ flow, label, ok: false, error: e.message });
    console.log(`FAIL  ${flow} · ${label} — ${e.message}`);
  }
};
const must = (cond, msg) => { if (!cond) throw new Error(msg); };
const click = (sel) => ev(`(() => { const el = document.querySelector(${JSON.stringify(sel)}); if (!el) return false; el.click(); return true; })()`);
const focus = (sel) => ev(`(() => { const el = document.querySelector(${JSON.stringify(sel)}); if (!el) return false; el.focus(); return document.activeElement === el; })()`);

try {
  /* 1 · search combobox */
  await cdp.navigate(BASE + "index.html");
  await click("[data-open-search]");
  await sleep(150);
  await check("search", "input exposes combobox semantics", async () => {
    const ok = await ev(`(() => { const i = document.querySelector('[data-search-input]'); return i.getAttribute('role') === 'combobox' && i.getAttribute('aria-controls') === 'search-listbox'; })()`);
    must(ok, "role/aria-controls missing");
  });
  await check("search", "typing yields listbox options", async () => {
    await focus("[data-search-input]");
    await cdp.type("linen");
    await sleep(150);
    const n = await ev(`document.querySelectorAll("[data-search-results] [role='option']").length`);
    must(n > 0, "no options for linen");
    const grouped = await ev(`!!document.querySelector("[data-search-results] [role='group'][aria-label='Products']")`);
    must(grouped, "Products group missing");
  });
  await check("search", "ArrowDown sets activedescendant", async () => {
    await cdp.press("ArrowDown");
    await sleep(60);
    const id = await ev(`document.querySelector('[data-search-input]').getAttribute('aria-activedescendant')`);
    must(id && (await ev(`!!document.getElementById(${JSON.stringify(id)})`)), "activedescendant not set");
  });
  await check("search", "Enter opens the active result", async () => {
    await cdp.press("Enter");
    for (let i = 0; i < 40; i++) { await sleep(100); if (await ev(`location.pathname.includes('/products/')`)) break; }
    must(await ev(`location.pathname.includes('/products/')`), `did not navigate: ${await ev("location.pathname")}`);
  });
  await cdp.navigate(BASE + "index.html");
  await click("[data-open-search]");
  await sleep(150);
  await check("search", "Esc closes and returns focus", async () => {
    await cdp.press("Escape");
    await sleep(150);
    const r = await ev(`(() => { const p = document.querySelector('[data-searchpanel]'); const b = document.querySelector('[data-open-search]'); return { open: p.classList.contains('is-open'), focused: document.activeElement === b || document.activeElement === p.querySelector('[data-search-input]') }; })()`);
    must(!r.open, "panel still open");
    must(r.focused, "focus not returned");
  });

  /* 2 · PDP variant keyboard */
  await cdp.navigate(BASE + "products/sable-mug/index.html");
  await check("variant", "Moss shows low stock and URL", async () => {
    await ev(`document.querySelector('[data-color="Moss"]').focus()`);
    await cdp.press("Space");
    await sleep(120);
    const r = await ev(`(() => {
      const b = document.querySelector('[data-color="Moss"]');
      const note = document.querySelector('[data-stock-note]');
      const add = document.querySelector('[data-add]');
      return { pressed: b.getAttribute('aria-pressed'), note: note && note.textContent, cta: add.textContent.trim(), url: location.search };
    })()`);
    must(r.pressed === "true", "Moss not pressed");
    must(/Only 2 left/.test(r.note || ""), `stock note: ${r.note}`);
    must(r.cta === "Add to cart", `cta: ${r.cta}`);
    must(r.url.includes("variant=moss"), `url: ${r.url}`);
  });
  await check("variant", "Sold-out colour switches CTA to Notify", async () => {
    await ev(`document.querySelector('[data-color="Terracotta"]').focus()`);
    await cdp.press("Space");
    await sleep(120);
    const r = await ev(`(() => ({ cta: document.querySelector('[data-add]').textContent.trim(), note: document.querySelector('[data-stock-note]')?.textContent }))()`);
    must(r.cta === "Notify me — Terracotta", `cta: ${r.cta}`);
    must(/Sold out/.test(r.note || ""), `note: ${r.note}`);
  });

  /* 3 · receipt */
  await cdp.navigate(BASE + "shop/index.html");
  await check("receipt", "first add shows receipt without stealing focus", async () => {
    const r = await ev(`(() => {
      const cta = document.querySelector('[data-card-add]');
      cta.focus();
      cta.click();
      const host = document.querySelector('[data-receipt]');
      return { active: document.activeElement === cta, open: host && host.classList.contains('is-open'),
        drawer: document.querySelector('[data-cartdrawer]')?.classList.contains('is-open'),
        text: host && host.textContent };
    })()`);
    must(r.open, "receipt not shown");
    must(r.active, "focus moved");
    must(!r.drawer, "drawer opened on first add");
    must(/free shipping/i.test(r.text || ""), "free-shipping delta missing");
  });
  await check("receipt", "second add within 8s opens the drawer", async () => {
    await ev(`document.querySelector('[data-card-add]').click()`);
    await sleep(200);
    const open = await ev(`document.querySelector('[data-cartdrawer]').classList.contains('is-open')`);
    must(open, "drawer did not open");
  });

  /* 4 · facets */
  await cdp.navigate(BASE + "shop/index.html");
  await check("facets", "counts recompute and URL syncs", async () => {
    await ev(`(() => { const cb = document.querySelector('[data-facet="material"][value="linen"]'); cb.click(); })()`);
    await sleep(120);
    const r = await ev(`(() => {
      const cb = document.querySelector('[data-facet="material"][value="linen"]');
      const label = cb.closest('label');
      return { url: location.search, count: label.querySelector('.n')?.textContent,
        actual: document.querySelectorAll('.sf-pcard2[data-material="linen"]').length,
        summary: document.querySelector('[data-visible-count]')?.textContent };
    })()`);
    must(r.url.includes("material=linen"), `url: ${r.url}`);
    must(Number(r.count) === r.actual, `linen count ${r.count} != actual ${r.actual}`);
    must(/filter/.test(r.summary || ""), `summary: ${r.summary}`);
  });
  await check("facets", "zero-count options are disabled", async () => {
    const r = await ev(`(() => ({
      zero: document.querySelectorAll('.sf-pcard2[data-cat="objects"][data-material="linen"]').length,
      disabled: document.querySelector('[data-facet="cat"][value="objects"]').disabled,
    }))()`);
    must(r.zero === 0, `fixture changed: ${r.zero} linen objects`);
    must(r.disabled, "0-count option still selectable");
  });
  await check("facets", "zero results explain the next step", async () => {
    await ev(`location.href = location.pathname + '?q=zzz'`);
    for (let i = 0; i < 40; i++) { await sleep(100); if (await ev(`document.querySelector('[data-empty]') && !document.querySelector('[data-empty]').hidden`)) break; }
    const r = await ev(`(() => ({
      empty: document.querySelector('[data-empty]') && !document.querySelector('[data-empty]').hidden,
      hint: document.querySelector('[data-empty-hint]')?.textContent || "",
    }))()`);
    must(r.empty, "empty state not shown");
    must(r.hint.length > 0, "no recovery hint");
  });

  /* 5 · cart */
  await cdp.navigate(BASE + "cart/index.html");
  await check("cart", "quantity updates subtotal and free-ship text", async () => {
    const before = await ev(`document.querySelector('[data-sum-subtotal]').textContent`);
    await ev(`document.querySelector('[data-cart-lines] [data-line-step="1"]').click()`);
    await sleep(120);
    const r = await ev(`(() => ({ subtotal: document.querySelector('[data-sum-subtotal]').textContent, ship: document.querySelector('[data-freeship-text]').textContent }))()`);
    must(r.subtotal !== before, `subtotal unchanged (${before})`);
    must(/free shipping/i.test(r.ship), "free-ship copy missing");
  });

  /* 6 · checkout */
  await cdp.navigate(BASE + "checkout/index.html");
  await check("checkout", "empty submit focuses the first invalid field", async () => {
    await ev(`document.querySelector('button[type="submit"][form="sf-coform"]').click()`);
    await sleep(200);
    const r = await ev(`(() => {
      const bad = document.querySelector('[aria-invalid="true"]');
      const err = document.querySelector('.m-field__error[role="alert"]');
      return { bad: !!bad, focused: !!bad && document.activeElement === bad, err: err && err.textContent };
    })()`);
    must(r.bad, "no aria-invalid field");
    must(r.focused, "first error not focused");
    must(r.err && r.err.length > 0, "no alert error text");
  });

  /* 7 · lightbox */
  await cdp.navigate(BASE + "products/arden-carafe/index.html");
  await check("lightbox", "arrows change image, Esc restores focus", async () => {
    await focus("[data-open-lightbox]");
    await click("[data-open-lightbox]");
    await sleep(200);
    const before = await ev(`document.querySelector('[data-lightbox-image]').src`);
    await cdp.press("ArrowRight");
    await sleep(120);
    const after = await ev(`document.querySelector('[data-lightbox-image]').src`);
    must(before !== after, "image did not change");
    await cdp.press("Escape");
    await sleep(200);
    const r = await ev(`(() => ({ open: document.querySelector('[data-lightbox]').classList.contains('is-open'), focused: document.activeElement === document.querySelector('[data-open-lightbox]') }))()`);
    must(!r.open, "lightbox still open");
    must(r.focused, "focus not restored");
  });

  /* 7b · featured / cart recommendation CTA */
  await cdp.navigate(BASE + "index.html");
  await check("home-cta", "featured card adds without leaving the page", async () => {
    const r = await ev(`(() => {
      const cta = document.querySelector('.sf-pgrid .sf-pcard2 [data-card-add]');
      if (!cta) return { missing: true };
      cta.focus();
      cta.click();
      const host = document.querySelector('[data-receipt]');
      return { missing: false, open: host && host.classList.contains('is-open'), path: location.pathname,
        drawer: document.querySelector('[data-cartdrawer]')?.classList.contains('is-open') };
    })()`);
    must(!r.missing, "no CTA in featured grid");
    must(r.open, "receipt not shown");
    must(r.path.endsWith("index.html"), "navigated away");
    must(!r.drawer, "drawer opened on first add");
  });
  await cdp.navigate(BASE + "cart/index.html");
  await check("cart-cta", "recommendation card exposes a CTA", async () => {
    const n = await ev(`document.querySelectorAll('.sf-pgrid .sf-pcard2 [data-card-add]').length`);
    must(n > 0, "no CTA in cart recommendations");
  });

  /* 7c · card CTA label integrity across widths */
  await check("card-cta", "labels stay whole and never overflow", async () => {
    for (const [page, width] of [
      ["index.html", 1440], ["shop/index.html", 1440], ["search/index.html", 1440], ["cart/index.html", 1440],
      ["index.html", 375], ["shop/index.html", 320],
    ]) {
      await cdp.viewport(width, 900);
      await cdp.navigate(BASE + page);
      const r = await ev(`(() => {
        const ctas = [...document.querySelectorAll('.sf-pcard2__cta')].filter((b) => b.checkVisibility());
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          bad: ctas.filter((b) => b.scrollWidth > b.clientWidth + 1 || b.getBoundingClientRect().height > 48)
            .map((b) => ({ t: b.textContent.trim(), cw: b.clientWidth, sw: b.scrollWidth, h: Math.round(b.getBoundingClientRect().height) })),
        };
      })()`);
      must(r.overflow <= 1, `${page}@${width}: horizontal overflow ${r.overflow}`);
      must(r.bad.length === 0, `${page}@${width}: ${JSON.stringify(r.bad)}`);
    }
  });
  await check("card-cta", "long Notify label fits a narrow card", async () => {
    await cdp.viewport(320, 900);
    await cdp.navigate(BASE + "index.html");
    const r = await ev(`(() => {
      const card = document.querySelector('.sf-pgrid .sf-pcard2');
      const sw = [...card.querySelectorAll('[data-card-swatch]')].find((x) => x.dataset.color === 'Terracotta');
      sw.click();
      const b = card.querySelector('[data-card-add]');
      return { t: b.textContent.trim(), cw: b.clientWidth, sw: b.scrollWidth, h: Math.round(b.getBoundingClientRect().height),
        overflow: document.documentElement.scrollWidth - innerWidth };
    })()`);
    must(r.overflow <= 1, `page overflow ${r.overflow}`);
    must(r.sw <= r.cw + 1, `label clipped: ${r.sw}>${r.cw}`);
    must(r.h <= 48, `label too tall: ${r.h}`);
  });

  /* 8 · market switch leaves no USD symbols */
  await cdp.navigate(BASE + "index.html");
  await check("market", "UK switch converts every visible price", async () => {
    await ev(`(() => { const s = document.querySelector('[data-market]'); s.value = 'UK'; s.dispatchEvent(new Event('change', { bubbles: true })); })()`);
    await sleep(200);
    const r = await ev(`(() => ({ text: document.body.innerText, market: getComputedStyle(document.documentElement).getPropertyValue('--m-primary') }))()`);
    must(!r.text.includes("$"), "USD symbol remains after UK switch");
    must(r.text.includes("£"), "no GBP symbol after UK switch");
  });
  await check("market", "EU switch converts every visible price", async () => {
    await ev(`(() => { const s = document.querySelector('[data-market]'); s.value = 'EU'; s.dispatchEvent(new Event('change', { bubbles: true })); })()`);
    await sleep(200);
    const text = await ev(`document.body.innerText`);
    must(!text.includes("$"), "USD symbol remains after EU switch");
    must(text.includes("€"), "no EUR symbol after EU switch");
  });

  /* 9 · injection probes */
  await ev(`try{localStorage.setItem('sh.recent.v1', JSON.stringify(['<img src=x onerror=window.__xss=2>']));}catch(e){}`);
  await cdp.navigate(BASE + "index.html");
  await click("[data-open-search]");
  await sleep(250);
  await check("xss", "recent-search payload is not executed", async () => {
    const r = await ev(`(() => ({ xss: window.__xss, imgs: document.querySelectorAll('[data-recent-searches] img').length }))()`);
    must(r.xss === undefined, "payload executed");
    must(r.imgs === 0, "img injected into recent list");
  });
  await check("xss", "typed query payload is not executed", async () => {
    await ev(`(() => { const i = document.querySelector('[data-search-input]'); i.value = '<img src=x onerror=window.__xss=3>'; i.dispatchEvent(new Event('input', { bubbles: true })); })()`);
    await sleep(200);
    const r = await ev(`(() => ({ xss: window.__xss, imgs: document.querySelectorAll('[data-search-results] img[src="x"]').length }))()`);
    must(r.xss === undefined, "payload executed");
    must(r.imgs === 0, "img injected into results");
  });
  await check("xss", "URL facet payload is not executed", async () => {
    await ev(`location.href = location.pathname.replace(/index\\.html$/, 'shop/index.html') + '?color=%3Cimg%20src%3Dx%20onerror%3Dwindow.__xss%3D4%3E'`);
    for (let i = 0; i < 40; i++) { await sleep(100); if (await ev(`!!document.querySelector('[data-chips]')`)) break; }
    await sleep(150);
    const r = await ev(`(() => ({ xss: window.__xss, imgs: document.querySelectorAll('[data-chips] img').length, chips: document.querySelectorAll('[data-chips] .m-tag').length }))()`);
    must(r.xss === undefined, "payload executed");
    must(r.imgs === 0, "img injected into chips");
    must(r.chips > 0, "chip not rendered");
  });

  /* 11 · closed layers, tab walk, sticky occlusion */
  const Q1 = `(() => {
    const sel = '[role="dialog"], .sf-drawer2, .sf-filterdrawer, .sf-lightbox, .sf-mobilenav, .sf-searchpanel';
    const out = [];
    for (const el of document.querySelectorAll(sel)) {
      const closed = el.hidden || el.inert || el.getAttribute("aria-hidden") === "true";
      if (!closed) continue;
      const cs = getComputedStyle(el);
      const painted = cs.display !== "none" && cs.visibility !== "hidden" && Number(cs.opacity) > 0;
      if (painted) out.push({ kind: "PaintedWhileClosed", cls: String(el.className) });
      const focusables = el.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])').length;
      if (!(el.hidden || el.inert) && focusables > 0) out.push({ kind: "FocusableWhileClosed", cls: String(el.className), focusables });
    }
    return out;
  })()`;
  await cdp.viewport(1440, 900);
  await cdp.navigate(BASE + "shop/index.html");
  await check("layers", "closed layers are not painted or focusable (Q-1)", async () => {
    const out = await ev(Q1);
    must(out.length === 0, JSON.stringify(out));
  });
  await cdp.navigate(BASE + "products/arden-carafe/index.html");
  await check("layers", "PDP lightbox closed state (Q-1)", async () => {
    const out = await ev(Q1);
    must(out.length === 0, JSON.stringify(out));
  });
  await cdp.navigate(BASE + "shop/index.html");
  await check("layers", "Tab walk never enters a closed layer", async () => {
    for (let i = 0; i < 80; i++) {
      await cdp.press("Tab");
      const hit = await ev(`(() => {
        const a = document.activeElement;
        if (!a || a === document.body) return null;
        const layer = a.closest('[role="dialog"], .sf-drawer2, .sf-filterdrawer, .sf-lightbox, .sf-mobilenav, .sf-searchpanel');
        if (!layer) return null;
        const closed = layer.hidden || layer.inert || layer.getAttribute("aria-hidden") === "true";
        return closed ? String(layer.className) : null;
      })()`);
      must(!hit, `focus entered closed layer: ${hit} (tab ${i + 1})`);
    }
  });

  const Q2 = `(() => {
    const f = document.activeElement;
    if (!f || f === document.body) return [];
    const r = f.getBoundingClientRect();
    const out = [];
    for (const b of document.querySelectorAll(".sf-header, .sf-copaybar, .sf-sticky-atc2")) {
      const cs = getComputedStyle(b);
      if (cs.position !== "sticky" && cs.position !== "fixed") continue;
      const br = b.getBoundingClientRect();
      if (br.height > 0 && !(r.bottom <= br.top || r.top >= br.bottom)) out.push({ kind: "FocusObscured", bar: b.className, focus: f.className });
    }
    return out;
  })()`;
  await cdp.viewport(375, 800);
  await cdp.navigate(BASE + "checkout/index.html");
  await check("sticky", "focused checkout field is not obscured (Q-2)", async () => {
    const ok = await ev(`(() => { const el = document.querySelector('main input:not([type="hidden"]), main select, main textarea'); if (!el) return false; el.focus(); return true; })()`);
    must(ok, "no focusable form field");
    await sleep(100);
    const out = await ev(Q2);
    must(out.length === 0, JSON.stringify(out));
  });
  await cdp.viewport(1440, 900);
  await cdp.navigate(BASE + "journal/imperfect-glaze/index.html");
  await check("sticky", "journal anchor jump leaves focus unobscured (Q-2)", async () => {
    await ev(`location.hash = "#main"`);
    await sleep(150);
    const out = await ev(Q2);
    must(out.length === 0, JSON.stringify(out));
  });

  /* 10 · mobile nav + filter drawer */
  await cdp.viewport(375, 800);
  await cdp.navigate(BASE + "index.html");
  await check("mobile", "nav traps focus, Esc closes and restores", async () => {
    await focus("[data-open-nav]");
    await click("[data-open-nav]");
    await sleep(200);
    const inside = await ev(`document.querySelector('[data-mobilenav]').contains(document.activeElement)`);
    must(inside, "focus not moved into nav");
    await cdp.press("Escape");
    await sleep(200);
    const r = await ev(`(() => ({ open: document.querySelector('[data-mobilenav]').classList.contains('is-open'), focused: document.activeElement === document.querySelector('[data-open-nav]') }))()`);
    must(!r.open, "nav still open");
    must(r.focused, "focus not restored");
  });
  await cdp.navigate(BASE + "shop/index.html");
  await check("mobile", "filter drawer traps focus, Esc closes", async () => {
    await click("[data-open-filters]");
    await sleep(200);
    const r1 = await ev(`document.querySelector('[data-filterdrawer]').classList.contains('is-open') && document.querySelector('[data-filterdrawer]').contains(document.activeElement)`);
    must(r1, "drawer not open/focused");
    await cdp.press("Escape");
    await sleep(200);
    const r2 = await ev(`document.querySelector('[data-filterdrawer]').classList.contains('is-open')`);
    must(!r2, "drawer still open");
  });
} finally {
  await cdp.close();
}

const failed = results.filter((r) => !r.ok);
console.log(`\nbehavior: ${failed.length ? "FAIL" : "PASS"} (${results.length} checks, ${failed.length} failing)`);
process.exit(failed.length ? 1 : 0);
