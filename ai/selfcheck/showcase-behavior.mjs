#!/usr/bin/env node
/**
 * Still House behavior gate — 8 keyboard/DOM flows over CDP.
 * Requires Chrome/Chromium (CHROME_PATH). Exit 0 only when all flows pass.
 */
import { existsSync } from "node:fs";
import { join } from "node:path";
import { launch, root as REPO, sleep } from "./lib/cdp.mjs";

const BASE = "showcase/dtc-storefront/still-house/";
const CART = JSON.stringify([
  { slug: "arden-carafe", variant: "Clear", qty: 1, price: 6800, name: "Arden Carafe", img: "sh-pdp-arden-01" },
  { slug: "sable-mug", variant: "Chalk", qty: 2, price: 2800, name: "Sable Stoneware Mug", img: "sh-prod-mug-01" },
]);

const results = [];
const cdp = await launch({ port: 9362, width: 1280, height: 900 });
const seedScript = await cdp.send("Page.addScriptToEvaluateOnNewDocument", {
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
const checkPage = async (page, flow, label, fn) => {
  if (!existsSync(join(REPO, BASE, page))) {
    results.push({ flow, label, skipped: "page-missing" });
    console.log(`SKIP  ${flow} · ${label} — page-missing: ${page}`);
    return;
  }
  await check(flow, label, fn);
};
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

  /* W1–W4 · page flows — skip while the page is not built; replace the skip with the
     real assertion in the wave that builds the page (a built page with a pending
     assertion must fail, never silently skip). */
  await cdp.viewport(1280, 900);
  await cdp.send("Page.removeScriptToEvaluateOnNewDocument", { identifier: seedScript.identifier });
  await ev(`try{localStorage.setItem('sh.cookie.v1','unset');}catch(e){}`);
  await cdp.navigate(BASE + "index.html");
  await sleep(1200);
  await checkPage("index.html", "consent_banner_keyboard", "unset choice shows the banner; Reject all works by keyboard", async () => {
    const shown = await ev(`(() => { const c = document.querySelector('[data-cookie]'); return !!c && !c.hidden; })()`);
    must(shown, "banner not shown for unset choice");
    const labels = await ev(`(() => { const c = document.querySelector('[data-cookie]'); return [...c.querySelectorAll('button')].filter((b) => b.checkVisibility()).map((b) => b.textContent.trim()); })()`);
    for (const t of ["Reject all", "Manage preferences", "Accept all"]) must(labels.includes(t), `missing button: ${t} (${labels.join("|")})`);
    await focus("[data-cookie-reject]");
    await cdp.press("Space");
    await sleep(150);
    const r = await ev(`(() => ({ hidden: document.querySelector('[data-cookie]').hidden, choice: localStorage.getItem('sh.cookie.v1'), toast: document.querySelector('[data-toast]')?.textContent || "" }))()`);
    must(r.hidden, "banner still visible after Reject all");
    must(r.choice === "none", `stored choice: ${r.choice}`);
    must(/Cookies rejected/.test(r.toast), `toast: ${r.toast}`);
  });
  await checkPage("account/returns/index.html", "returns_wizard_keyboard", "submit pre-enabled; Space selects; error summary focused; RMA confirm", async () => {
    await cdp.navigate(BASE + "account/returns/index.html");
    await sleep(150);
    const enabled = await ev(`!document.querySelector("[data-returns-form] button[type=submit]").disabled`);
    must(enabled, "request return is pre-disabled without items");
    await ev(`document.querySelector("[data-returns-form] button[type=submit]").click()`);
    await sleep(150);
    const errFocus = await ev(`(() => { const e = document.querySelector("[data-return-error]"); return !!e && !e.hidden && document.activeElement === e; })()`);
    must(errFocus, "error summary not shown or not focused on empty submit");
    await focus("[data-return-item]");
    await cdp.press("Space");
    await sleep(100);
    const checked = await ev(`document.querySelector("[data-return-item]").checked`);
    must(checked, "item not selected with Space");
    const reasons = await ev(`document.querySelectorAll("[data-returns-form] select[name=reason] option").length`);
    must(reasons === 4, `reason options: ${reasons}`);
    const refund = await ev(`document.querySelector('input[name="resolution"][value="refund"]').checked`);
    must(refund, "refund is not the default resolution");
    await ev(`document.querySelector("[data-returns-form] button[type=submit]").click()`);
    await sleep(200);
    const sub = await ev(`(() => { const s = document.querySelector('[data-state="submitted"]'); return !!s && !s.hidden && s.textContent.includes("RMA-0987"); })()`);
    must(sub, "submitted confirmation missing RMA-0987");
  });
  await checkPage("account/verify/index.html", "auth_otp_keyboard", "digits advance, Backspace returns, resend counts down", async () => {
    await cdp.navigate(BASE + "account/verify/index.html");
    await sleep(150);
    const six = await ev(`document.querySelectorAll("[data-otp] input").length`);
    must(six === 6, `otp inputs: ${six}`);
    await focus("[data-otp] input");
    await cdp.type("1");
    await sleep(80);
    let idx = await ev(`[...document.querySelectorAll("[data-otp] input")].indexOf(document.activeElement)`);
    must(idx === 1, `focus after first digit: ${idx}`);
    await cdp.type("2");
    await sleep(80);
    idx = await ev(`[...document.querySelectorAll("[data-otp] input")].indexOf(document.activeElement)`);
    must(idx === 2, `focus after second digit: ${idx}`);
    const bs = { key: "Backspace", code: "Backspace", windowsVirtualKeyCode: 8, nativeVirtualKeyCode: 8 };
    await cdp.send("Input.dispatchKeyEvent", { type: "rawKeyDown", ...bs });
    await cdp.send("Input.dispatchKeyEvent", { type: "keyUp", ...bs });
    await sleep(80);
    const back = await ev(`(() => { const ins = [...document.querySelectorAll("[data-otp] input")]; return { i: ins.indexOf(document.activeElement), v: ins[2].value }; })()`);
    must(back.v === "", `third input not empty after Backspace: ${back.v}`);
    must(back.i === 1, `Backspace did not return focus: ${back.i}`);
    await click("[data-otp-resend]");
    await sleep(150);
    const c = await ev(`(() => ({ disabled: document.querySelector("[data-otp-resend]").disabled, status: document.querySelector("[data-otp-status]").textContent }))()`);
    must(c.disabled, "resend not disabled during countdown");
    must(/Resend available in \d+ seconds/.test(c.status), `countdown status: ${c.status}`);
  });
  await checkPage("account/privacy/index.html", "privacy_delete_type_confirm", "type-to-confirm gates the destructive dialog; Esc returns focus", async () => {
    await cdp.navigate(BASE + "account/privacy/index.html");
    await sleep(150);
    let disabled = await ev(`document.querySelector("[data-delete-open]").disabled`);
    must(disabled, "delete enabled before the email is confirmed");
    await focus("[data-delete-confirm]");
    await cdp.type("wrong@example.com");
    await sleep(100);
    disabled = await ev(`document.querySelector("[data-delete-open]").disabled`);
    must(disabled, "delete enabled for a wrong email");
    await ev(`(() => { const i = document.querySelector("[data-delete-confirm]"); i.value = ""; i.dispatchEvent(new Event("input", { bubbles: true })); })()`);
    await cdp.type("jane@example.com");
    await sleep(100);
    disabled = await ev(`document.querySelector("[data-delete-open]").disabled`);
    must(!disabled, "delete still disabled for the account email");
    await focus("[data-delete-open]");
    await cdp.press("Space");
    await sleep(250);
    const opened = await ev(`(() => { const d = document.querySelector("[data-delete-modal]"); return d.open && d.contains(document.activeElement); })()`);
    must(opened, "confirm dialog did not open with focus inside");
    await cdp.press("Escape");
    await sleep(250);
    const stillOpen = await ev(`document.querySelector("[data-delete-modal]").open`);
    must(!stillOpen, "dialog still open after Escape");
    const returned = await ev(`document.activeElement === document.querySelector("[data-delete-open]")`);
    must(returned, "focus not returned to the delete trigger");
  });
  await checkPage("admin/index.html", "admin_palette_open_escape_return", "palette opens from the keyboard; Esc returns focus", async () => {
    await cdp.navigate(BASE + "admin/index.html");
    await sleep(150);
    await focus(".ad-topbar__search");
    await cdp.press("Space");
    await sleep(250);
    const opened = await ev(`(() => { const d = document.getElementById("palette"); return d.open && d.contains(document.activeElement); })()`);
    must(opened, "palette did not open with focus inside");
    await cdp.press("Escape");
    await sleep(250);
    const closed = await ev(`!document.getElementById("palette").open`);
    must(closed, "palette still open after Escape");
    const returned = await ev(`document.activeElement === document.querySelector(".ad-topbar__search")`);
    must(returned, "focus not returned to the palette trigger");
  });
  await checkPage("admin/orders/index.html", "admin_table_sort_keyboard", "sort header cycles aria-sort from the keyboard", async () => {
    await cdp.navigate(BASE + "admin/orders/index.html");
    await sleep(150);
    await focus("th[aria-sort] button");
    await cdp.press("Space");
    await sleep(100);
    let sort = await ev(`document.querySelector("th[aria-sort] button").closest("th").getAttribute("aria-sort")`);
    must(sort === "ascending", `aria-sort after first toggle: ${sort}`);
    await cdp.press("Space");
    await sleep(100);
    sort = await ev(`document.querySelector("th[aria-sort] button").closest("th").getAttribute("aria-sort")`);
    must(sort === "descending", `aria-sort after second toggle: ${sort}`);
    await cdp.press("Space");
    await sleep(100);
    sort = await ev(`document.querySelector("th[aria-sort] button").closest("th").getAttribute("aria-sort")`);
    must(sort === "none", `aria-sort after third toggle: ${sort}`);
  });
  await checkPage("admin/orders/index.html", "admin_bulk_select_bar", "bulk bar appears when a row is selected", async () => {
    await cdp.navigate(BASE + "admin/orders/index.html");
    await sleep(150);
    const hiddenBefore = await ev(`document.querySelector(".m-bulkbar").hidden`);
    must(hiddenBefore, "bulk bar visible before selection");
    await focus('tbody input[type="checkbox"]');
    await cdp.press("Space");
    await sleep(120);
    const r = await ev(`(() => ({ hidden: document.querySelector(".m-bulkbar").hidden, count: document.querySelector("[data-bulk-count]").textContent }))()`);
    must(!r.hidden, "bulk bar still hidden after selecting a row");
    must(r.count === "1", `bulk count: ${r.count}`);
    await cdp.press("Space");
    await sleep(120);
    const hiddenAfter = await ev(`document.querySelector(".m-bulkbar").hidden`);
    must(hiddenAfter, "bulk bar still visible after clearing the selection");
  });
  await checkPage("admin/inventory/index.html", "admin_modal_focus_return", "adjust modal traps focus and returns it", async () => {
    await cdp.navigate(BASE + "admin/inventory/index.html");
    await sleep(150);
    await focus('[data-modal-open="adjust"]');
    await cdp.press("Space");
    await sleep(250);
    const opened = await ev(`(() => { const d = document.getElementById("adjust"); return d.open && d.contains(document.activeElement); })()`);
    must(opened, "adjust dialog did not open with focus inside");
    await cdp.press("Escape");
    await sleep(250);
    const closed = await ev(`!document.getElementById("adjust").open`);
    must(closed, "adjust dialog still open after Escape");
    const returned = await ev(`document.activeElement === document.querySelector('[data-modal-open="adjust"]')`);
    must(returned, "focus not returned to the Adjust trigger");
  });
  await checkPage("account/subscriptions/sub-2210/index.html", "subscription_cancel_confirm", "named cancel dialog; Esc returns focus; confirm cancels", async () => {
    await cdp.navigate(BASE + "account/subscriptions/sub-2210/index.html");
    await sleep(150);
    const named = await ev(`document.getElementById("cancel-sub").textContent.includes("Cancel the candle subscription?")`);
    must(named, "dialog does not name the subscription");
    await focus('[data-modal-open="cancel-sub"]');
    await cdp.press("Space");
    await sleep(250);
    const opened = await ev(`(() => { const d = document.getElementById("cancel-sub"); return d.open && d.contains(document.activeElement); })()`);
    must(opened, "cancel dialog did not open with focus inside");
    await cdp.press("Escape");
    await sleep(250);
    const closed = await ev(`!document.getElementById("cancel-sub").open`);
    must(closed, "dialog still open after Escape");
    const returned = await ev(`document.activeElement === document.querySelector('[data-modal-open="cancel-sub"]')`);
    must(returned, "focus not returned to the cancel trigger");
    await cdp.press("Space");
    await sleep(250);
    await ev(`document.querySelector("[data-cancel-confirm]").click()`);
    await sleep(200);
    const done = await ev(`(() => { const s = document.querySelector('[data-state="cancelled"]'); return !!s && !s.hidden && s.textContent.includes("Subscription cancelled"); })()`);
    must(done, "cancelled confirmation missing");
  });
  await checkPage("returns/start/index.html", "guest_return_flow", "guest lookup falls back, finds SH-0987 and submits", async () => {
    await cdp.navigate(BASE + "returns/start/index.html");
    await sleep(150);
    await focus('[data-guest-return-form] [name="order"]');
    await cdp.type("SH-0000");
    await focus('[data-guest-return-form] [name="email"]');
    await cdp.type("jane@example.com");
    await ev(`document.querySelector('[data-guest-return-form] button[type=submit]').click()`);
    await sleep(150);
    const nf = await ev(`!document.querySelector('[data-state="not-found"]').hidden`);
    must(nf, "not-found not shown for an unknown order");
    await ev(`document.querySelector("[data-guest-back]").click()`);
    await sleep(120);
    const back = await ev(`!document.querySelector('[data-state="default"]').hidden`);
    must(back, "Try again did not return to the lookup form");
    await ev(`(() => { document.querySelector('[data-guest-return-form] [name="order"]').value = ""; document.querySelector('[data-guest-return-form] [name="email"]').value = ""; })()`);
    await focus('[data-guest-return-form] [name="order"]');
    await cdp.type("SH-0987");
    await focus('[data-guest-return-form] [name="email"]');
    await cdp.type("jane@example.com");
    await ev(`document.querySelector('[data-guest-return-form] button[type=submit]').click()`);
    await sleep(150);
    const step2 = await ev(`!document.querySelector('[data-state="step-2"]').hidden`);
    must(step2, "step-2 not shown for SH-0987");
    await focus("[data-guest-item]");
    await cdp.press("Space");
    await sleep(100);
    await ev(`document.querySelector("[data-guest-submit]").click()`);
    await sleep(150);
    const sub = await ev(`(() => { const s = document.querySelector('[data-state="submitted"]'); return !!s && !s.hidden && s.textContent.includes("RMA-0987"); })()`);
    must(sub, "submitted confirmation missing RMA-0987");
  });
  await checkPage("admin/settings/shop/index.html", "settings_unsaved_guard", "dirty savebar visible with focusable Save and Discard", async () => {
    await cdp.navigate(BASE + "admin/settings/shop/index.html");
    await sleep(150);
    const bar = await ev(`(() => {
      const el = document.querySelector(".m-savebar");
      if (!el) return { ok: false, why: "savebar missing" };
      const r = el.getBoundingClientRect();
      const visible = r.width > 0 && r.height > 0 && getComputedStyle(el).display !== "none";
      const msg = el.textContent.includes("Unsaved changes");
      const labels = Array.from(el.querySelectorAll("button")).map((b) => b.textContent.trim());
      return { ok: visible && msg && labels.includes("Save") && labels.includes("Discard"), why: JSON.stringify({ visible, msg, labels }) };
    })()`);
    must(bar.ok, "savebar incomplete: " + (bar.why || "").slice(0, 160));
    const dirty = await ev(`(() => {
      const input = document.querySelector('input[name="name"]');
      if (!input) return false;
      input.focus();
      input.value = input.value + " ";
      return document.activeElement === input;
    })()`);
    must(dirty, "store name field missing or not focusable");
    await focus('.m-savebar button:not(.m-btn--primary)');
    const discardFocused = await ev(`document.activeElement === Array.from(document.querySelectorAll(".m-savebar button")).find((b) => b.textContent.trim() === "Discard")`);
    must(discardFocused, "Discard in savebar is not keyboard focusable");
    await focus(".m-savebar .m-btn--primary");
    const saveFocused = await ev(`document.activeElement === Array.from(document.querySelectorAll(".m-savebar button")).find((b) => b.textContent.trim() === "Save")`);
    must(saveFocused, "Save in savebar is not keyboard focusable");
  });
  await checkPage("admin/orders/sh-1042/refund/index.html", "refund_form_validation_focus", "empty refund amount blocks submit and takes focus", async () => {
    await cdp.navigate(BASE + "admin/orders/sh-1042/refund/index.html");
    await sleep(150);
    const named = await ev(`document.getElementById("refund-confirm").textContent.includes("Refund $28.00 to Visa")`);
    must(named, "confirm dialog does not name amount and card");
    await ev(`(() => { const i = document.querySelector('[name="amount-mug"]'); i.value = ""; })()`);
    await ev(`document.querySelector('#refund-form button[type=submit]').click()`);
    await sleep(150);
    const r = await ev(`(() => { const i = document.querySelector('[name="amount-mug"]'); return { focused: document.activeElement === i, invalid: i.matches(":invalid") }; })()`);
    must(r.invalid, "empty amount is not :invalid");
    must(r.focused, "invalid amount did not take focus on submit");
  });
} finally {
  await cdp.close();
}

const failed = results.filter((r) => !r.ok && !r.skipped);
const skipped = results.filter((r) => r.skipped);
if (skipped.length) {
  console.log("\nskipped flows:");
  for (const s of skipped) console.log(`  - ${s.flow} (${s.skipped})`);
}
console.log(`\nbehavior: ${failed.length ? "FAIL" : "PASS"} (${results.length} checks, ${failed.length} failing, ${skipped.length} skipped)`);
process.exit(failed.length ? 1 : 0);
