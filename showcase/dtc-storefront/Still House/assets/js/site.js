/* ============================================================================
   STILL HOUSE — site.js
   Vanilla ES2020. One file, event delegation, no dependencies.
   Static HTML is the content source of truth; this file only adds behaviour.
   ============================================================================ */
(function () {
  "use strict";

  /* ------------------------------------------------------------- helpers --- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const on = (el, type, fn, opts) => el && el.addEventListener(type, fn, opts);
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
  const page = document.body.dataset.page || "";
  const STORE = "sh.cart.v1";
  const MARKET_KEY = "sh.market.v1";

  const MARKETS = {
    US: { currency: "USD", locale: "en-US", rate: 1, threshold: 12000, taxNote: "Tax calculated at checkout", label: "United States" },
    UK: { currency: "GBP", locale: "en-GB", rate: 0.79, threshold: 12000, taxNote: "Incl. VAT", label: "United Kingdom" },
    EU: { currency: "EUR", locale: "de-DE", rate: 0.92, threshold: 12000, taxNote: "Incl. VAT", label: "European Union" },
    CA: { currency: "CAD", locale: "en-CA", rate: 1.36, threshold: 12000, taxNote: "Tax calculated at checkout", label: "Canada" },
    AU: { currency: "AUD", locale: "en-AU", rate: 1.52, threshold: 12000, taxNote: "Incl. GST", label: "Australia" },
  };
  let market = (() => {
    try { return localStorage.getItem(MARKET_KEY) || "US"; } catch (e) { return "US"; }
  })();
  if (!MARKETS[market]) market = "US";
  const M = () => MARKETS[market];
  const convert = (cents) => Math.round(cents * M().rate);
  function money(cents) {
    const v = convert(cents) / 100;
    try {
      return new Intl.NumberFormat(M().locale, {
        style: "currency", currency: M().currency, minimumFractionDigits: 2,
      }).format(v);
    } catch (e) {
      return "$" + v.toFixed(2);
    }
  }
  function moneyUSD(cents) { return "$" + (cents / 100).toFixed(2); }
  function moneyWhole(cents) {
    const v = convert(cents) / 100;
    try {
      return new Intl.NumberFormat(M().locale, { style: "currency", currency: M().currency, minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(v);
    } catch (e) {
      return "$" + Math.round(v);
    }
  }
  const esc = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));

  function addBusinessDays(from, n) {
    const d = new Date(from.getTime());
    let added = 0;
    while (added < n) {
      d.setDate(d.getDate() + 1);
      const day = d.getDay();
      if (day !== 0 && day !== 6) added++;
    }
    return d;
  }
  function deliveryLabel() {
    const start = addBusinessDays(new Date(), 3);
    const end = addBusinessDays(new Date(), 5);
    const fmt = (d) => new Intl.DateTimeFormat(M().locale, { month: "short", day: "numeric" }).format(d);
    return `${fmt(start)}–${fmt(end)}`;
  }

  const USD_TEXT = /\$([\d,]+)(?:\.(\d{2}))?/g;
  const usdNodeText = (text) => text.replace(USD_TEXT, (m, whole, cents) => {
    const value = Math.round(Number(whole.replace(/,/g, "")) * 100) + (cents ? Number(cents) : 0);
    return cents ? money(value) : moneyWhole(value);
  });
  function localizeMoney(root = document.body) {
    if (!root) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const el = node.parentElement;
        if (!el) return NodeFilter.FILTER_REJECT;
        if (/^(SCRIPT|STYLE|NOSCRIPT|OPTION|TEXTAREA)$/.test(el.tagName)) return NodeFilter.FILTER_REJECT;
        if (el.closest("[data-no-money]")) return NodeFilter.FILTER_REJECT;
        return /\$[\d,]/.test(node.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      },
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const node of nodes) {
      if (node.__usdText == null) node.__usdText = node.nodeValue;
      node.nodeValue = usdNodeText(node.__usdText);
    }
  }
  function localizeDelivery(root = document.body) {
    if (!root) return;
    if ((document.body.dataset.page || "").startsWith("/account/orders/")) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const el = node.parentElement;
        if (!el || /^(SCRIPT|STYLE|NOSCRIPT)$/.test(el.tagName)) return NodeFilter.FILTER_REJECT;
        return /Arrives\s+(?:[A-Za-z]{3,9}\.?\s+\d{1,2}\s*[–—-]\s*\d{1,2}|in 3–5 business days)/.test(node.nodeValue)
          ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      },
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const node of nodes) {
      node.nodeValue = node.nodeValue.replace(
        /Arrives\s+(?:[A-Za-z]{3,9}\.?\s+\d{1,2}\s*[–—-]\s*\d{1,2}|in 3–5 business days)/g,
        `Arrives ${deliveryLabel()}`,
      );
    }
  }

  const V = (name, stock) => ({ id: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"), name, price: null, stock });
  const CATALOG = {
    "arden-carafe": { name: "Arden Carafe", price: 6800, img: "sh-pdp-arden-01", material: "glass", category: "tableware",
      variants: [V("Clear", 8), V("Smoke", 0)] },
    "ridge-dinner-plate": { name: "Ridge Dinner Plate", price: 3200, img: "sh-prod-plate-01", material: "stoneware", category: "tableware",
      variants: [V("Oat", 24), V("Moss", 3), V("Chalk", 16)] },
    "ridge-plate-set": { name: "Ridge Dinner Plates, Set of 4", price: 12000, img: "sh-prod-plate-01", material: "stoneware", category: "tableware",
      variants: [V("Clear", 6), V("Smoke", 4), V("Oat", 0), V("Moss", 2), V("Chalk", 9)] },
    "fold-linen-throw": { name: "Fold Linen Throw", price: 11800, img: "sh-prod-throw-01", material: "linen", category: "textiles",
      compareAt: 14800, compareAtVerified: true, compareAtBasis: "30-day low (demo fixture, 2026-11-01)",
      variants: [V("Oat", 5), V("Pine", 0), V("Clay", 2)] },
    "haven-table-lamp": { name: "Haven Table Lamp", price: 24000, img: "sh-prod-lamp-01", material: "oak", category: "lighting",
      variants: [V("Clear", 4), V("Smoke", 1), V("Oat", 0), V("Moss", 2), V("Chalk", 3), V("Mixed", 0)] },
    "marlow-oak-board": { name: "Marlow Oak Board", price: 8600, img: "sh-prod-board-01", material: "oak", category: "tableware",
      variants: [V("Clear", 7), V("Smoke", 2), V("Oat", 0), V("Moss", 3), V("Chalk", 5), V("Mixed", 1)] },
    "sable-mug": { name: "Sable Stoneware Mug", price: 2800, img: "sh-prod-mug-01", material: "stoneware", category: "tableware",
      variants: [V("Chalk", 12), V("Moss", 2), V("Terracotta", 0)] },
    "aster-vase": { name: "Aster Vase", price: 7400, img: "sh-prod-vase-01", material: "glass", category: "objects",
      variants: [V("Chalk", 6), V("Pine", 0)] },
    "quiet-hour-candle": { name: "Quiet Hour Candle", price: 4200, img: "sh-prod-candle-01", material: "wax", category: "objects",
      variants: [V("Chalk", 18), V("Pine", 3), V("Clear", 0), V("Smoke", 5), V("Oat", 7), V("Moss", 4)] },
    "cove-tumblers": { name: "Cove Tumblers, Set of 2", price: 4800, img: "sh-prod-tumbler-01", material: "glass", category: "tableware",
      variants: [V("Clear", 10), V("Smoke", 2), V("Oat", 0), V("Moss", 6), V("Chalk", 8), V("Mixed", 1)] },
    "loom-runner": { name: "Loom Table Runner", price: 6400, img: "sh-prod-runner-01", material: "linen", category: "textiles",
      compareAt: 14800, compareAtVerified: true, compareAtBasis: "30-day low (demo fixture, 2026-11-01)",
      variants: [V("Oat", 9), V("Clay", 0)] },
  };
  const variantOf = (slug, name) => (CATALOG[slug]?.variants || []).find((v) => v.name.toLowerCase() === String(name).toLowerCase());
  const stockLabel = (stock) => (stock <= 0 ? "Sold out" : stock <= 3 ? `Only ${stock} left` : "");

  /* Site base, read from the stylesheet link rather than counted from
     location.pathname: the old counting broke whenever the site sat in a
     sub-folder (it climbed past the document root and asked for /assets/…). */
  const BASE = (() => {
    const el = document.querySelector('link[href*="assets/css/"]');
    const href = el ? el.getAttribute("href") : "";
    return href.replace(/assets\/css\/[^/]*$/, "");
  })();
  function asset(file) { return BASE + "assets/" + file; }
  function link(relPath) { return BASE + relPath; }

  /* ---------------------------------------------------------------- cart --- */
  function readCart() {
    try {
      const raw = localStorage.getItem(STORE);
      // An absent cart is an empty cart, not "unknown": every consumer indexes
      // the value as an array, and null made the whole render pass throw on a
      // first visit, leaving the empty-cart page with stale numbers and an
      // enabled Checkout.
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      // Rebuild from CATALOG: stored name/img/price are never trusted.
      return parsed.flatMap((line) => {
        const base = line && CATALOG[line.slug];
        if (!base) return [];
        return [{
          slug: line.slug,
          name: base.name,
          img: base.img,
          price: base.price,
          variant: String(line.variant || "Default").slice(0, 40),
          qty: clamp(Number(line.qty) || 1, 1, 20),
        }];
      });
    } catch (e) { return []; }
  }
  function writeCart(items) {
    try { localStorage.setItem(STORE, JSON.stringify(items)); } catch (e) { /* storage blocked */ }
  }
  let cart = readCart();
  function seedDemoCart() {
    cart = [
      { slug: "arden-carafe", name: "Arden Carafe", variant: "Clear", qty: 1, price: 6800, img: "sh-pdp-arden-01" },
      { slug: "sable-mug", name: "Sable Stoneware Mug", variant: "Chalk", qty: 1, price: 2800, img: "sh-prod-mug-01" },
    ];
    writeCart(cart);
    renderCartUI();
  }
  if ((!cart || !cart.length) && new URLSearchParams(location.search).get("demo") === "1") {
    seedDemoCart();
  }
  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-demo-cart]")) seedDemoCart();
  });
  const cartCount = () => cart.reduce((n, l) => n + l.qty, 0);
  const cartSubtotal = () => cart.reduce((n, l) => n + l.qty * l.price, 0);

  /* ------------------------------------------------------------- wishlist --- */
  const WISH_KEY = "sh.wish.v1";
  function readWish() {
    try {
      const parsed = JSON.parse(localStorage.getItem(WISH_KEY) || "[]");
      if (!Array.isArray(parsed)) return [];
      return parsed.flatMap((line) => {
        const base = line && CATALOG[line.slug];
        return base ? [{ slug: line.slug, name: base.name, img: base.img, price: base.price }] : [];
      });
    } catch (e) { return []; }
  }
  function writeWish(items) {
    try { localStorage.setItem(WISH_KEY, JSON.stringify(items)); } catch (e) { /* storage blocked */ }
  }

  let addStreakAt = 0;
  function addToCart(item) {
    const found = cart.find((l) => l.slug === item.slug && l.variant === item.variant);
    if (found) found.qty = clamp(found.qty + item.qty, 1, 20);
    else cart.push(item);
    writeCart(cart);
    renderCartUI();
    showReceipt(item);
    const now = Date.now();
    if (now - addStreakAt < 8000) openCart();
    addStreakAt = now;
  }

  let receiptTimer = null;
  let receiptLeft = 4000;
  let receiptShownAt = 0;
  function receiptHost() {
    let host = $("[data-receipt]");
    if (!host) {
      host = document.createElement("div");
      host.className = "sf-receipt";
      host.dataset.receipt = "";
      host.setAttribute("role", "status");
      host.setAttribute("aria-live", "polite");
      document.body.appendChild(host);
    }
    return host;
  }
  function hideReceipt() {
    const host = $("[data-receipt]");
    if (host) host.classList.remove("is-open");
  }
  function showReceipt(item) {
    const host = receiptHost();
    const threshold = M().threshold;
    const remaining = Math.max(0, threshold - cartSubtotal());
    const main = document.createElement("div");
    main.className = "sf-receipt__main";
    const name = document.createElement("b");
    name.textContent = item.name;
    const variant = document.createElement("span");
    variant.className = "sf-small";
    variant.textContent = `${item.variant || ""}${item.variant ? " · " : ""}${money(item.price * (item.qty || 1))}`;
    const ship = document.createElement("span");
    ship.className = "sf-small";
    ship.textContent = remaining === 0 ? "Free shipping unlocked" : `${money(remaining)} away from free shipping`;
    main.append(name, variant, ship);
    const actions = document.createElement("div");
    actions.className = "sf-receipt__actions";
    const undo = document.createElement("button");
    undo.type = "button";
    undo.className = "m-btn m-btn--secondary m-btn--sm";
    undo.dataset.receiptUndo = "";
    undo.textContent = "Undo";
    const view = document.createElement("a");
    view.className = "m-btn m-btn--secondary m-btn--sm";
    view.href = link("cart/index.html");
    view.textContent = "View cart";
    const checkout = document.createElement("a");
    checkout.className = "m-btn m-btn--primary m-btn--sm";
    checkout.href = link("checkout/index.html");
    checkout.textContent = "Checkout";
    actions.append(undo, view, checkout);
    host.replaceChildren(main, actions);
    on(undo, "click", () => {
      const line = cart.find((l) => l.slug === item.slug && l.variant === item.variant);
      if (line) {
        line.qty -= (item.qty || 1);
        if (line.qty <= 0) cart = cart.filter((l) => l !== line);
        writeCart(cart);
        renderCartUI();
      }
      hideReceipt();
    });
    const pause = () => { clearTimeout(receiptTimer); receiptLeft -= Date.now() - receiptShownAt; };
    const resume = () => {
      receiptShownAt = Date.now();
      receiptTimer = setTimeout(hideReceipt, Math.max(400, receiptLeft));
    };
    on(host, "mouseenter", pause);
    on(host, "mouseleave", resume);
    on(host, "focusin", pause);
    on(host, "focusout", () => { if (!host.contains(document.activeElement)) resume(); });
    host.classList.add("is-open");
    clearTimeout(receiptTimer);
    receiptLeft = 4000;
    receiptShownAt = Date.now();
    receiptTimer = setTimeout(hideReceipt, receiptLeft);
  }

  function renderCartUI() {
    const n = cartCount();
    const countEls = $$("[data-cart-count]");
    countEls.forEach((el) => {
      el.textContent = String(n);
      el.hidden = n === 0;
    });
    $$("[data-cart-trigger], [data-open-cart]").forEach((el) => {
      if (el.hasAttribute("aria-label")) el.setAttribute("aria-label", `Cart, ${n} ${n === 1 ? "item" : "items"}`);
    });
    const title = $("[data-drawer-title]");
    if (title) title.textContent = `Your cart (${n})`;
    const pageTitle = $("[data-cart-title]");
    if (pageTitle) pageTitle.textContent = `Your cart (${n})`;

    const subtotal = cartSubtotal();
    const threshold = M().threshold;
    const pct = threshold === 0 ? 1 : clamp(subtotal / threshold, 0, 1);
    const remaining = Math.max(0, threshold - subtotal);
    $$("[data-freeship]").forEach((wrap) => {
      const bar = $(".m-progress", wrap);
      const fill = bar && $("i", bar);
      const text = $("[data-freeship-text]", wrap);
      const unlocked = remaining === 0;
      wrap.classList.toggle("is-unlocked", unlocked);
      if (bar) {
        bar.setAttribute("aria-valuenow", String(Math.min(subtotal, threshold)));
        bar.setAttribute("aria-valuemax", String(threshold));
        bar.setAttribute("aria-valuetext", unlocked ? "Free shipping unlocked" : `${money(remaining)} away from free shipping`);
      }
      if (fill) fill.style.setProperty("--m-progress", String(pct));
      if (text) text.textContent = unlocked
        ? "You have unlocked free shipping"
        : `You are ${money(remaining)} away from free shipping`;
    });

    // Drawer
    const lines = $("[data-drawer-lines]");
    const empty = $("[data-drawer-empty]");
    const foot = $("[data-drawer-foot]");
    if (lines) {
      lines.innerHTML = cart.map((l) => `
        <div class="sf-cartline" data-line="${esc(l.slug)}|${esc(l.variant)}">
          <img src="${asset("img/" + esc(l.img) + "-400.jpg")}" width="96" height="120" alt="${esc(l.name)}" data-provenance="photograph" loading="lazy" decoding="async">
          <div class="sf-cartline__main">
            <span class="sf-cartline__title"><b>${esc(l.name)}</b><span class="sf-cartline__price">${money(l.price * l.qty)}</span></span>
            <span class="sf-small">${esc(l.variant)}</span>
            <span class="sf-cartline__tools">
              <span class="m-stepper">
                <button type="button" aria-label="Decrease quantity of ${esc(l.name)}" data-line-step="-1">−</button>
                <input type="text" value="${l.qty}" aria-label="Quantity of ${esc(l.name)}" data-line-qty readonly>
                <button type="button" aria-label="Increase quantity of ${esc(l.name)}" data-line-step="1">+</button>
              </span>
              <button class="rm" type="button" data-line-remove aria-label="Remove ${esc(l.name)}">Remove</button>
            </span>
          </div>
        </div>`).join("");
    }
    if (empty) empty.hidden = cart.length !== 0;
    if (foot) foot.hidden = cart.length === 0;
    const sub = $("[data-drawer-subtotal]");
    if (sub) sub.textContent = money(subtotal);

    // Cart page
    const pageLines = $("[data-cart-lines]");
    const pageEmpty = $("[data-cart-empty]");
    if (pageLines) {
      pageLines.innerHTML = cart.map((l) => `
        <div class="sf-cartline" data-line="${esc(l.slug)}|${esc(l.variant)}">
          <img src="${asset("img/" + esc(l.img) + "-400.jpg")}" width="96" height="120" alt="${esc(l.name)}" data-provenance="photograph" loading="lazy" decoding="async">
          <div class="sf-cartline__main">
            <span class="sf-cartline__title"><b>${esc(l.name)}</b><span class="sf-cartline__price">${money(l.price * l.qty)}</span></span>
            <span class="sf-small">${esc(l.variant)}</span>
            <span class="sf-cartline__tools">
              <span class="m-stepper">
                <button type="button" aria-label="Decrease quantity of ${esc(l.name)}" data-line-step="-1">−</button>
                <input type="text" value="${l.qty}" aria-label="Quantity of ${esc(l.name)}" data-line-qty readonly>
                <button type="button" aria-label="Increase quantity of ${esc(l.name)}" data-line-step="1">+</button>
              </span>
              <button class="rm" type="button" data-line-remove aria-label="Remove ${esc(l.name)}">Remove</button>
              <span aria-hidden="true">·</span>
              <button class="rm" type="button" data-line-wish>Move to wishlist</button>
            </span>
          </div>
        </div>`).join("");
    }
    if (pageEmpty) pageEmpty.hidden = cart.length !== 0;

    // Cart summary
    const shipping = subtotal === 0 ? 0 : (subtotal >= threshold ? 0 : 800);
    const totals = {
      subtotal: money(subtotal),
      shipping: subtotal === 0 ? "—" : (shipping === 0 ? "Free" : money(shipping)),
      total: money(subtotal + shipping),
    };
    Object.entries({ subtotal: "[data-sum-subtotal]", shipping: "[data-sum-shipping]", total: "[data-sum-total]" })
      .forEach(([k, sel]) => { const el = $(sel); if (el) el.textContent = totals[k]; });
    $$("[data-taxnote]").forEach((el) => { el.textContent = M().taxNote; });

    // An empty cart must not offer a checkout that cannot complete. The link stays
    // in the DOM (so the page keeps its shape) but leaves the tab order and the
    // pointer surface until something is in the cart.
    const cartEmpty = cart.length === 0;
    $$('a.m-btn[href$="checkout/index.html"]').forEach((a) => {
      a.classList.toggle("is-disabled", cartEmpty);
      if (cartEmpty) {
        a.setAttribute("aria-disabled", "true");
        a.setAttribute("tabindex", "-1");
      } else {
        a.removeAttribute("aria-disabled");
        a.removeAttribute("tabindex");
      }
    });

    renderCheckoutSummary();
  }

  function cartLineFrom(el) {
    const key = el.closest("[data-line]").dataset.line;
    return cart.find((l) => `${l.slug}|${l.variant}` === key);
  }

  function renderCheckoutSummary() {
    const wrap = $("[data-co-lines]");
    if (!wrap) return;
    wrap.innerHTML = cart.map((l) => `
      <div class="sf-coline" data-co-line="${esc(l.slug)}|${esc(l.variant)}">
        <img src="${asset("img/" + esc(l.img) + "-400.jpg")}" width="48" height="60" alt="${esc(l.name)}" data-provenance="photograph">
        <span class="grow"><b>${esc(l.name)}</b><span>${esc(l.variant)} · Qty ${l.qty}</span></span>
        <span class="v sf-price">${money(l.price * l.qty)}</span>
      </div>`).join("");
    const subtotal = cartSubtotal();
    const threshold = M().threshold;
    const ship = subtotal >= threshold && subtotal > 0 ? 0 : 800;
    const tax = market === "US" ? Math.round(subtotal * 0.0825) : 0;
    const set = (sel, v) => { $$(sel).forEach((el) => { el.textContent = v; }); };
    set("[data-co-subtotal]", money(subtotal));
    set("[data-co-shipping]", subtotal === 0 ? "—" : (ship === 0 ? "Free" : money(ship)));
    set("[data-co-tax]", market === "US" ? money(tax) : "Included");
    set("[data-co-total]", money(subtotal + ship + tax));
  }

  /* --------------------------------------------------------------- toast --- */
  let toastTimer;
  function toast(message) {
    const host = $("[data-toast]");
    if (!host) return;
    const item = document.createElement("div");
    item.className = "sf-toast__item";
    item.setAttribute("role", "status");
    item.textContent = message;
    host.replaceChildren(item);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { host.replaceChildren(); }, 5000);
  }

  /* ------------------------------------------------------------ overlays --- */
  let lastFocus = null;
  function lockScroll(lock) {
    document.documentElement.style.overflow = lock ? "hidden" : "";
  }
  function focusables(root) {
    return $$('a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select, textarea, summary, [tabindex]:not([tabindex="-1"])', root)
      .filter((el) => el.offsetParent !== null || el === document.activeElement);
  }
  function trap(root) {
    return function (e) {
      if (e.key !== "Tab") return;
      const list = focusables(root);
      if (!list.length) return;
      const first = list[0];
      const last = list[list.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
  }
  function openLayer(root, opts = {}) {
    if (!root) return;
    lastFocus = opts.returnFocus || document.activeElement;
    root.hidden = false;
    root.inert = false;
    root.removeAttribute("aria-hidden");
    root.classList.add("is-open");
    if (root.id) document.querySelectorAll(`[aria-controls="${root.id}"]`).forEach((t) => t.setAttribute("aria-expanded", "true"));
    lockScroll(true);
    const handler = trap(root);
    root.__trap = handler;
    document.addEventListener("keydown", handler);
    const target = opts.focus ? $(opts.focus, root) : focusables(root)[0];
    if (target) setTimeout(() => target.focus(), 30);
    const esc = (e) => {
      if (e.key === "Escape") { e.preventDefault(); closeLayer(root); }
    };
    root.__esc = esc;
    document.addEventListener("keydown", esc);
    if (root === $("[data-searchpanel]")) {
      const input = $("[data-search-input]", root);
      if (input) input.setAttribute("aria-expanded", String(!!$("[role='option']", root)));
    }
  }
  function closeLayer(root) {
    if (!root) return;
    root.classList.remove("is-open");
    root.setAttribute("aria-hidden", "true");
    if (root.id) document.querySelectorAll(`[aria-controls="${root.id}"]`).forEach((t) => t.setAttribute("aria-expanded", "false"));
    if (root.__trap) document.removeEventListener("keydown", root.__trap);
    if (root.__esc) document.removeEventListener("keydown", root.__esc);
    setTimeout(() => { if (!root.classList.contains("is-open")) { root.inert = true; root.hidden = true; } }, 320);
    lockScroll($$(".is-open[role='dialog'], .m-drawer.is-open, .sf-searchpanel.is-open").length > 0);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  /* --------------------------------------------------------------- header --- */
  const header = $("[data-header]");
  if (header) {
    const onScroll = () => header.classList.toggle("is-stuck", window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  const mobilenav = $("[data-mobilenav]");
  on($("[data-open-nav]"), "click", () => {
    if (mobilenav) { openLayer(mobilenav, { focus: "[data-close-nav]" }); }
    const btn = $("[data-open-nav]");
    if (btn) btn.setAttribute("aria-expanded", "true");
  });
  on($("[data-close-nav]"), "click", () => {
    closeLayer(mobilenav);
    const btn = $("[data-open-nav]");
    if (btn) { btn.setAttribute("aria-expanded", "false"); btn.focus(); }
  });

  on($("[data-announce-close]"), "click", (e) => {
    const bar = e.target.closest("[data-announce]");
    if (bar) bar.remove();
  });

  /* --------------------------------------------------------------- search --- */
  const searchPanel = $("[data-searchpanel]");
  const searchInput = $("[data-search-input]", searchPanel || document);
  const resultsHost = $("[data-search-results]", searchPanel || document);
  const RECENT_KEY = "sh.recent.v1";

  function recent() {
    try { return JSON.parse(localStorage.getItem(RECENT_KEY) || "[]"); } catch (e) { return []; }
  }
  function pushRecent(term) {
    if (!term) return;
    const list = [term, ...recent().filter((t) => t.toLowerCase() !== term.toLowerCase())].slice(0, 4);
    try { localStorage.setItem(RECENT_KEY, JSON.stringify(list)); } catch (e) { /* ignore */ }
    renderRecent();
  }
  function renderRecent() {
    const host = $("[data-recent-searches]");
    if (!host) return;
    const list = recent();
    host.replaceChildren();
    if (!list.length) {
      const li = document.createElement("li");
      li.className = "sf-small";
      li.textContent = "Nothing yet. Searches you make are kept on this device.";
      host.appendChild(li);
      return;
    }
    for (const term of list) {
      const li = document.createElement("li");
      const b = document.createElement("button");
      b.type = "button";
      b.className = "sf-clearall";
      b.dataset.term = term;
      b.textContent = term;
      li.appendChild(b);
      host.appendChild(li);
    }
  }
  renderRecent();

  const JOURNAL_INDEX = [
    { title: "The case for the imperfect glaze", href: "journal/imperfect-glaze/index.html", hay: "glaze kiln firing" },
    { title: "A kitchen in Copenhagen", href: "journal/copenhagen-kitchen/index.html", hay: "copenhagen kitchen counter" },
  ];
  function searchProducts(q) {
    const term = q.trim().toLowerCase();
    const all = Object.entries(CATALOG).map(([slug, p]) => ({ slug, ...p }));
    if (!term) return all.slice(0, 3);
    return all.filter((p) => `${p.name} ${p.slug} ${p.material || ""}`.toLowerCase().includes(term)).slice(0, 6);
  }

  const searchStatus = (() => {
    if (!searchPanel) return null;
    let el = $("[data-search-status]", searchPanel);
    if (!el) {
      el = document.createElement("p");
      el.className = "sf-sr";
      el.dataset.searchStatus = "";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      searchPanel.appendChild(el);
    }
    return el;
  })();
  if (searchInput) {
    searchInput.setAttribute("role", "combobox");
    searchInput.setAttribute("aria-expanded", "false");
    searchInput.setAttribute("aria-controls", "search-listbox");
    searchInput.setAttribute("aria-autocomplete", "list");
  }
  if (resultsHost) {
    resultsHost.id = "search-listbox";
    resultsHost.setAttribute("role", "listbox");
    resultsHost.setAttribute("aria-label", "Search results");
  }

  let searchActive = -1;
  const searchOptions = () => (resultsHost ? $$("[role='option']", resultsHost) : []);
  function setSearchActive(i) {
    const opts = searchOptions();
    if (!opts.length) return;
    searchActive = (i + opts.length) % opts.length;
    opts.forEach((o, n) => o.classList.toggle("is-active", n === searchActive));
    const opt = opts[searchActive];
    if (searchInput) searchInput.setAttribute("aria-activedescendant", opt.id);
    opt.scrollIntoView({ block: "nearest" });
  }
  function optionLink(id, href, label, sub) {
    const a = document.createElement("a");
    a.className = "sf-miniresult";
    a.href = href;
    a.id = id;
    a.setAttribute("role", "option");
    const b = document.createElement("b");
    b.textContent = label;
    const span = document.createElement("span");
    span.textContent = sub;
    a.append(b, span);
    return a;
  }
  function renderSearchResults(q) {
    if (!resultsHost) return;
    const term = q.trim().toLowerCase();
    const found = searchProducts(q);
    const journals = (term ? JOURNAL_INDEX.filter((j) => `${j.title} ${j.hay}`.toLowerCase().includes(term)) : JOURNAL_INDEX);
    const materials = term
      ? [...new Set(Object.values(CATALOG).map((p) => p.material))]
        .filter((m) => m && m.includes(term))
      : [];
    resultsHost.replaceChildren();
    searchActive = -1;
    if (searchInput) searchInput.removeAttribute("aria-activedescendant");
    let i = 0;
    let total = 0;
    const addGroup = (label, nodes) => {
      if (!nodes.length) return;
      total += nodes.length;
      const g = document.createElement("div");
      g.setAttribute("role", "group");
      g.setAttribute("aria-label", label);
      nodes.forEach((n) => g.appendChild(n));
      resultsHost.appendChild(g);
    };
    const productNodes = found.map((p) => {
      const a = optionLink(`search-opt-${i++}`, link("products/" + p.slug + "/index.html"), p.name, money(p.price));
      const img = document.createElement("img");
      img.src = asset("img/" + p.img + "-400.jpg");
      img.width = 400;
      img.height = 500;
      img.alt = "";
      img.dataset.provenance = "photograph";
      img.loading = "lazy";
      img.decoding = "async";
      a.prepend(img);
      return a;
    });
    addGroup("Products", productNodes);
    addGroup("Journal", journals.map((j) => optionLink(`search-opt-${i++}`, link(j.href), j.title, "Journal")));
    addGroup("Materials", materials.map((m) => optionLink(`search-opt-${i++}`, link("shop/index.html") + "?material=" + encodeURIComponent(m), m, "Shop by material")));
    if (!total) {
      const rescue = document.createElement("div");
      rescue.setAttribute("role", "group");
      rescue.setAttribute("aria-label", "No exact match");
      const p = document.createElement("p");
      p.className = "sf-small sf-span-all";
      p.textContent = `No results for “${q}”. Closest objects:`;
      rescue.appendChild(p);
      const contact = optionLink(`search-opt-${i++}`, link("contact/index.html"), "Ask us for this object", "Contact");
      ["linen", "stoneware"].forEach((m) => {
        rescue.appendChild(optionLink(`search-opt-${i++}`, link("shop/index.html") + "?material=" + m, m, "Shop by material"));
      });
      rescue.appendChild(contact);
      resultsHost.appendChild(rescue);
      total = rescue.querySelectorAll("[role='option']").length;
    }
    if (searchStatus) searchStatus.textContent = total ? `${total} results` : "No results";
    if (searchInput) {
      searchInput.setAttribute("aria-expanded", String(total > 0 && searchPanel.classList.contains("is-open")));
    }
  }

  on($("[data-open-search]"), "click", () => openLayer(searchPanel, { focus: "[data-search-input]" }));
  on($("[data-close-search]"), "click", () => closeLayer(searchPanel));
  on(searchInput, "input", (e) => renderSearchResults(e.target.value));
  on(searchInput, "keydown", (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setSearchActive(searchActive + (e.key === "ArrowDown" ? 1 : -1));
      return;
    }
    if (e.key === "Escape") return; // openLayer's Esc handler closes and restores focus
    if (e.key === "Enter") {
      e.preventDefault();
      const opts = searchOptions();
      if (searchActive >= 0 && opts[searchActive]) {
        const q = e.target.value.trim();
        if (q) pushRecent(q);
        location.href = opts[searchActive].href;
        return;
      }
      const q = e.target.value.trim();
      if (!q) return;
      pushRecent(q);
      location.href = link("search/index.html") + "?q=" + encodeURIComponent(q);
    }
  });
  $$("[data-term]").forEach((btn) => on(btn, "click", () => {
    const term = btn.dataset.term;
    if (searchInput) { searchInput.value = term; renderSearchResults(term); searchInput.focus(); }
  }));

  /* ----------------------------------------------------------- cart drawer --- */
  const drawer = $("[data-cartdrawer]");
  const scrim = $("[data-scrim]");
  function openCart() {
    if (!drawer) return;
    if (scrim) { scrim.hidden = false; requestAnimationFrame(() => scrim.classList.add("is-open")); }
    openLayer(drawer, { focus: "[data-close-cart]" });
  }
  function closeCart() {
    closeLayer(drawer);
    if (scrim) { scrim.classList.remove("is-open"); setTimeout(() => { scrim.hidden = true; }, 220); }
  }
  $$("[data-open-cart]").forEach((b) => on(b, "click", openCart));
  on($("[data-close-cart]"), "click", closeCart);
  on(scrim, "click", closeCart);

  document.addEventListener("click", (e) => {
    const add = e.target.closest("[data-add]");
    if (add) {
      e.preventDefault();
      const slug = add.dataset.slug;
      const variantEl = $("[data-variant-name]");
      const variant = variantEl ? variantEl.textContent.trim() : (CATALOG[slug] ? "" : "");
      const qtyEl = $("[data-qty]");
      const qty = qtyEl ? clamp(parseInt(qtyEl.value, 10) || 1, 1, 20) : 1;
      const chosen = variantOf(slug, variant || "Natural");
      const live = $("[data-variant-live]");
      if (add.dataset.notify === "true" || (chosen && chosen.stock <= 0)) {
        add.dataset.notified = "true";
        add.textContent = `Notified — ${variant}`;
        if (live) live.textContent = `We will email you when ${variant} is back in stock.`;
        return;
      }
      addToCart({
        slug,
        name: add.dataset.name || (CATALOG[slug] && CATALOG[slug].name),
        variant: variant || "Natural",
        qty,
        price: parseInt(add.dataset.price, 10) || (CATALOG[slug] && CATALOG[slug].price) || 0,
        img: add.dataset.img || (CATALOG[slug] && CATALOG[slug].img) || "sh-prod-mug-01",
      });
      return;
    }
    const step = e.target.closest("[data-line-step]");
    if (step) {
      const line = cartLineFrom(step);
      if (line) {
        line.qty = clamp(line.qty + parseInt(step.dataset.lineStep, 10), 1, 20);
        writeCart(cart);
        renderCartUI();
      }
      return;
    }
    const rm = e.target.closest("[data-line-remove]");
    if (rm) {
      const line = cartLineFrom(rm);
      cart = cart.filter((l) => l !== line);
      writeCart(cart);
      renderCartUI();
      toast("Removed from cart");
      return;
    }
    const wish = e.target.closest("[data-line-wish]");
    if (wish) {
      const line = cartLineFrom(wish);
      if (line) {
        const saved = readWish();
        if (!saved.some((i) => i.slug === line.slug)) {
          saved.push({ slug: line.slug, name: line.name, price: line.price, img: line.img });
          writeWish(saved);
        }
        cart = cart.filter((l) => l !== line);
        writeCart(cart);
        renderCartUI();
        toast("Moved to wishlist");
      }
      return;
    }
    const swatch = e.target.closest("[data-card-swatch]");
    if (swatch) {
      e.preventDefault();
      const card = swatch.closest("[data-card]");
      $$("[data-card-swatch]", card).forEach((b) => {
        const on = b === swatch;
        b.setAttribute("aria-pressed", String(on));
        b.classList.toggle("is-selected", on);
      });
      const img = $("[data-primary]", card);
      if (img && CATALOG[swatch.dataset.slug]) {
        // Colour swatch switches the card image to the product's alternate frame.
        const alt = $(".sf-pcard2__media img + img", card);
        if (alt) {
          const tmp = img.src; img.src = alt.src; alt.src = tmp;
        }
      }
      const cta = $("[data-card-add]", card);
      if (cta) cta.textContent = cardCtaLabel(card, swatch.dataset.color);
    }
  });

  /* --------------------------------------------------------------- cookie --- */
  const cookie = $("[data-cookie]");
  const COOKIE_KEY = "sh.cookie.v1";
  function cookieChoice() { try { return localStorage.getItem(COOKIE_KEY); } catch (e) { return "unset"; } }
  if (cookie && cookieChoice() === "unset") setTimeout(() => { cookie.hidden = false; }, 900);
  function setCookieChoice(v) {
    try { localStorage.setItem(COOKIE_KEY, v); } catch (e) { /* ignore */ }
    if (cookie) cookie.hidden = true;
    toast(v === "all" ? "Cookies accepted" : v === "none" ? "Cookies rejected" : "Preferences saved");
  }
  on($("[data-cookie-accept]"), "click", () => setCookieChoice("all"));
  on($("[data-cookie-reject]"), "click", () => setCookieChoice("none"));
  on($("[data-cookie-manage]"), "click", () => setCookieChoice("necessary"));
  $$("[data-open-cookie]").forEach((b) => on(b, "click", () => { if (cookie) cookie.hidden = false; }));

  /* --------------------------------------------------------------- market --- */
  const marketSelect = $("[data-market]");
  if (marketSelect) {
    marketSelect.value = market;
    on(marketSelect, "change", (e) => {
      market = e.target.value;
      try { localStorage.setItem(MARKET_KEY, market); } catch (err) { /* ignore */ }
      renderCartUI();
      renderPrices();
      localizeMoney();
      localizeDelivery();
      document.dispatchEvent(new CustomEvent("sh:market"));
    });
  }
  function renderPrices() {
    $$("[data-price-display]").forEach((el) => { el.textContent = money(parseInt(el.dataset.usd, 10) || 0); });
    $$("[data-bnpl]").forEach((el) => { el.textContent = money(parseInt(el.dataset.usd, 10) || 0); });
    $$("[data-sticky-price]").forEach((el) => { el.textContent = money(parseInt(el.dataset.usd, 10) || 0); });
    $$("[data-compare-usd]").forEach((el) => { el.textContent = money(parseInt(el.dataset.compareUsd, 10) || 0); });
    $$("[data-taxnote]").forEach((el) => { el.textContent = M().taxNote; });
  }

  /* --------------------------------------------------------------- forms --- */
  function setError(input, key, message) {
    const field = input.closest(".m-field");
    let err = field ? $('.m-field__error[data-error="' + key + '"]', field) : null;
    if (message) {
      if (!err && field) {
        err = document.createElement("span");
        err.className = "m-field__error";
        err.dataset.error = key;
        err.setAttribute("role", "alert");
        field.appendChild(err);
      }
      if (err) {
        err.textContent = message;
        err.hidden = false;
        err.id = "err-" + key;
        input.setAttribute("aria-describedby", err.id);
      }
      input.setAttribute("aria-invalid", "true");
    } else {
      if (err) err.remove();
      input.setAttribute("aria-invalid", "false");
      input.removeAttribute("aria-describedby");
    }
  }
  function validEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()); }

  $$("[data-newsletter]").forEach((form) => on(form, "submit", (e) => {
    e.preventDefault();
    const input = $('input[type="email"]', form);
    if (!input) return;
    if (!validEmail(input.value)) {
      setError(input, "newsletter", "Enter an email address like name@example.com.");
      input.focus();
      return;
    }
    setError(input, "newsletter", "");
    input.value = "";
    toast("Subscribed");
  }));

  on($("[data-contact-form]"), "submit", (e) => {
    e.preventDefault();
    const form = e.target;
    let ok = true;
    $$("[data-req]", form).forEach((input) => {
      const key = input.dataset.req;
      if (!input.value.trim()) {
        setError(input, key, key === "email" ? "Enter an email address like name@example.com." : "Add your " + key.replace("message", "message") + " so we can reply.");
        ok = false;
      } else if (key === "email" && !validEmail(input.value)) {
        setError(input, key, "Enter an email address like name@example.com.");
        ok = false;
      } else setError(input, key, "");
    });
    if (!ok) { const bad = $('[aria-invalid="true"]', form); if (bad) bad.focus(); return; }
    const success = $("[data-contact-success]", form);
    if (success) success.hidden = false;
    form.reset();
  });

  on($("[data-login-form]"), "submit", (e) => {
    e.preventDefault();
    const form = e.target;
    let ok = true;
    $$("[data-req]", form).forEach((input) => {
      const key = input.dataset.req;
      if (!input.value.trim()) {
        setError(input, key, key === "email" ? "Enter the email address for your account." : "Enter your password.");
        ok = false;
      } else if (key === "email" && !validEmail(input.value)) {
        setError(input, key, "Enter an email address like name@example.com.");
        ok = false;
      } else setError(input, key, "");
    });
    if (ok) toast("Demo store");
  });

  on($("[data-register]"), "click", () => {
    const form = $("[data-auth]") || document;
    let ok = true;
    $$("[data-req]", form).forEach((input) => {
      const key = input.dataset.req;
      if (!input.value.trim()) {
        setError(input, key, key === "email" ? "Enter an email address like name@example.com." : "This field is needed to create the account.");
        ok = false;
      } else if (key === "email" && !validEmail(input.value)) {
        setError(input, key, "Enter an email address like name@example.com.");
        ok = false;
      } else setError(input, key, "");
    });
    if (ok) toast("Demo store");
  });

  on($("[data-track-form]"), "submit", (e) => {
    e.preventDefault();
    const form = e.target;
    const order = $("[data-track-order]", form);
    const email = $("[data-track-email]", form);
    let ok = true;
    if (!order.value.trim()) { setError(order, "order", "Enter the order number from your confirmation email, like SH-1042."); ok = false; }
    else setError(order, "order", "");
    if (!validEmail(email.value)) { setError(email, "track-email", "Enter the email address used for the order."); ok = false; }
    else setError(email, "track-email", "");
    if (!ok) { const bad = $('[aria-invalid="true"]', form); if (bad) bad.focus(); return; }
    const result = $("[data-track-result]", form);
    if (result) { result.hidden = false; result.scrollIntoView({ block: "nearest" }); }
  });

  /* ------------------------------------------------- account sub-pages --- */

  /* Size guide: cm ⇄ in is a view change, not a data change — same rows. */
  const sizeTable = $("[data-size-table]");
  if (sizeTable) {
    $$("[data-unit-toggle]").forEach((btn) => {
      on(btn, "click", () => {
        const unit = btn.dataset.unitToggle;
        $$("[data-unit-toggle]").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        $$("[data-cm]", sizeTable).forEach((cell) => {
          const value = unit === "in" ? cell.dataset.in : cell.dataset.cm;
          if (value) cell.textContent = value;
        });
      });
    });
  }

  /* Addresses: validate, then append a card built with text nodes (no innerHTML
     with user input), reset the form and close the disclosure. */
  on($("[data-address-form]"), "submit", (e) => {
    e.preventDefault();
    const form = e.target;
    let ok = true;
    $$("[data-req]", form).forEach((input) => {
      const key = input.dataset.req;
      if (!input.value.trim()) {
        setError(input, key, key === "zip" ? "Add a postal code so delivery can be quoted." : "Add the " + key + " for this address.");
        ok = false;
      } else setError(input, key, "");
    });
    if (!ok) { const bad = $('[aria-invalid="true"]', form); if (bad) bad.focus(); return; }
    const grid = $(".sf-addressgrid");
    if (grid) {
      const value = (k) => (form.elements.namedItem(k) || {}).value || "";
      const card = document.createElement("article");
      card.className = "sf-addresscard";
      const head = document.createElement("div");
      head.className = "sf-row sf-between";
      const title = document.createElement("h2");
      title.className = "sf-h3 sf-m0";
      title.textContent = "New address";
      const badge = document.createElement("span");
      badge.className = "m-badge m-badge--tint";
      badge.textContent = "Saved";
      head.append(title, badge);
      const body = document.createElement("p");
      body.className = "sf-small sf-m0";
      [`${value("first")} ${value("last")}`.trim(), value("line1"), `${value("city")}, ${value("zip")}`, value("country")]
        .filter(Boolean)
        .forEach((line, i) => {
          if (i) body.append(document.createElement("br"));
          body.append(document.createTextNode(line));
        });
      card.append(head, body);
      grid.append(card);
    }
    form.reset();
    const details = form.closest("details");
    if (details) details.open = false;
    toast("Address saved");
  });

  /* Wishlist: the three seeded rows plus anything moved here from the cart.
     Removal is remembered per device, so a reload does not resurrect it. */
  const wishlist = $("[data-wishlist]");
  if (wishlist) {
    const HIDE_KEY = "sh.wish.hidden.v1";
    let hidden = [];
    try { hidden = JSON.parse(localStorage.getItem(HIDE_KEY) || "[]"); } catch (err) { hidden = []; }
    const empty = $("[data-wish-empty]");

    const rowFor = (item) => {
      const row = document.createElement("article");
      row.className = "sf-wishrow";
      row.dataset.wishRow = item.slug;
      row.innerHTML = `<img src="${asset("img/" + esc(item.img) + "-400.jpg")}" width="96" height="120" alt="" data-provenance="photograph" loading="lazy" decoding="async">
        <div class="sf-wishrow__main">
          <a class="sf-wishrow__name" href="${esc(link("products/" + item.slug + "/index.html"))}"></a>
          <span class="sf-price"></span>
        </div>
        <div class="sf-wishrow__actions">
          <button class="m-btn m-btn--secondary m-btn--sm" type="button" data-add data-slug="${esc(item.slug)}" data-name="${esc(item.name)}" data-price="${item.price}" data-img="${esc(item.img)}">Move to cart</button>
          <button class="sf-line__rm" type="button" data-wish-remove>Remove</button>
        </div>`;
      row.querySelector("img").alt = item.name;
      row.querySelector(".sf-wishrow__name").textContent = item.name;
      row.querySelector(".sf-price").textContent = money(item.price);
      return row;
    };

    readWish().forEach((item) => {
      if (hidden.includes(item.slug) || $(`[data-wish-row="${item.slug}"]`, wishlist)) return;
      wishlist.append(rowFor(item));
    });

    const syncWish = () => {
      const rows = $$("[data-wish-row]", wishlist);
      rows.forEach((row) => { row.hidden = hidden.includes(row.dataset.wishRow); });
      if (empty) empty.hidden = rows.some((row) => !row.hidden);
    };
    syncWish();
    document.addEventListener("click", (e) => {
      const rm = e.target.closest("[data-wish-remove]");
      if (!rm) return;
      const row = rm.closest("[data-wish-row]");
      if (!row) return;
      const slug = row.dataset.wishRow;
      if (!hidden.includes(slug)) hidden.push(slug);
      try { localStorage.setItem(HIDE_KEY, JSON.stringify(hidden)); } catch (err) { /* ignore */ }
      writeWish(readWish().filter((i) => i.slug !== slug));
      syncWish();
      toast("Removed from wishlist");
    });
  }

  /* Demo-only affordances state their outcome instead of doing nothing. */
  document.addEventListener("click", (e) => {
    const demo = e.target.closest("[data-demo-action]");
    if (demo) toast(demo.dataset.demoAction);
  });

  /* ------------------------------------------------------------------ PLP --- */
  const grid = $("[data-grid]");
  if (grid) {
    const preselectedSort = $("[data-sort] option[selected]");
    const state = { cat: [], material: [], color: [], price: [], avail: [], sort: preselectedSort ? preselectedSort.value : "featured", shown: 8, q: "" };
    const cards = $$(".sf-pcard2", grid);
    const params = new URLSearchParams(location.search);
    ["cat", "material", "color", "price", "avail"].forEach((k) => {
      const v = params.get(k);
      if (v) state[k] = v.split(",").filter(Boolean);
    });
    if (params.get("category")) state.cat = [params.get("category")];
    if (params.get("sort")) state.sort = params.get("sort");
    if (params.get("q")) state.q = params.get("q").toLowerCase();

    function syncURL() {
      const p = new URLSearchParams();
      ["cat", "material", "color", "price", "avail"].forEach((k) => { if (state[k].length) p.set(k, state[k].join(",")); });
      if (state.sort !== "featured") p.set("sort", state.sort);
      if (state.q) p.set("q", state.q);
      const qs = p.toString();
      history.replaceState(null, "", location.pathname + (qs ? "?" + qs : ""));
    }

    function matches(card) {
      const d = card.dataset;
      if (state.cat.length && !state.cat.includes(d.cat)) return false;
      if (state.material.length && !state.material.includes(d.material)) return false;
      if (state.price.length && !state.price.includes(d.band)) return false;
      if (state.avail.length && !state.avail.includes(d.avail)) return false;
      if (state.color.length) {
        const cols = (d.colors || "").split(" ");
        if (!state.color.some((c) => cols.includes(c))) return false;
      }
      if (state.q) {
        const hay = (card.textContent + " " + (d.colors || "")).toLowerCase();
        if (!hay.includes(state.q)) return false;
      }
      return true;
    }

    function countFor(key, value) {
      const saved = state[key];
      state[key] = [value];
      const n = cards.filter(matches).length;
      state[key] = saved;
      return n;
    }
    function updateFacetCounts() {
      $$("[data-facet]").forEach((cb) => {
        const key = cb.dataset.facet;
        if (!(key in state)) return;
        const n = countFor(key, cb.value);
        const label = cb.closest("label");
        if (!label) return;
        let badge = $(".n", label);
        if (!badge) {
          badge = document.createElement("span");
          badge.className = "n";
          label.appendChild(badge);
        }
        badge.textContent = String(n);
        const selected = state[key].includes(cb.value);
        const unavailable = n === 0 && !selected;
        cb.disabled = unavailable;
        label.classList.toggle("is-empty", unavailable);
        label.title = unavailable ? "No objects match this option" : "";
      });
    }
    function apply(reset = false) {
      if (reset) state.shown = 8;
      const visible = cards.filter(matches);
      cards.forEach((c) => { c.hidden = true; });
      visible.forEach((c, i) => { c.hidden = i >= state.shown; });
      const total = visible.length;
      const activeCount = state.cat.length + state.material.length + state.color.length + state.price.length + state.avail.length;
      const countEl = $("[data-visible-count]");
      const sortSelect = $("[data-sort]");
      const sortText = sortSelect && sortSelect.selectedIndex >= 0 ? sortSelect.options[sortSelect.selectedIndex].textContent.trim().toLowerCase() : "";
      if (countEl) {
        countEl.textContent = `${Math.min(state.shown, total)} of ${total} objects`
          + (activeCount ? ` · ${activeCount} filter${activeCount === 1 ? "" : "s"}` : "")
          + (state.sort !== "featured" && sortText ? ` · ${sortText}` : "");
      }
      const empty = $("[data-empty]");
      if (empty) empty.hidden = total !== 0;
      if (empty && total === 0) {
        let best = null;
        for (const key of ["cat", "material", "color", "price", "avail"]) {
          for (const value of state[key]) {
            const saved = state[key];
            state[key] = saved.filter((x) => x !== value);
            const n = cards.filter(matches).length;
            state[key] = saved;
            if (!best || n > best.n) best = { key, value, n };
          }
        }
        let hint = $("[data-empty-hint]", empty);
        if (!hint) {
          hint = document.createElement("p");
          hint.className = "sf-small";
          hint.dataset.emptyHint = "";
          empty.appendChild(hint);
        }
        hint.textContent = best && best.n
          ? `Remove the ${best.key === "q" ? "search" : best.key} “${best.value}” to see ${best.n} object${best.n === 1 ? "" : "s"}.`
          : "Clear all filters to see the full collection.";
      }
      updateFacetCounts();
      const loadmore = $("[data-loadmore]");
      if (loadmore) loadmore.hidden = total <= state.shown;
      const progress = $("[data-progress]");
      if (progress) progress.textContent = `Showing ${Math.min(state.shown, total)} of ${total}`;
      const totalCount = $("[data-total-count]");
      if (totalCount && !state.q) totalCount.textContent = `${total} ${total === 1 ? "object" : "objects"}`;
      const filterCount = $("[data-filter-count]");
      if (filterCount) filterCount.textContent = String(total);
      const badge = $("[data-filter-badge]");
      if (badge) {
        const active = state.cat.length + state.material.length + state.color.length + state.price.length + state.avail.length;
        badge.textContent = active ? "· " + active : "";
        badge.hidden = active === 0;
      }
      renderChips();
      syncURL();
    }

    function renderChips() {
      const host = $("[data-chips]");
      const bar = $("[data-active-filters]");
      if (!host || !bar) return;
      const chips = [];
      const labels = { cat: "Category", material: "Material", color: "Colour", price: "Price", avail: "Availability" };
      Object.keys(labels).forEach((k) => {
        state[k].forEach((v) => chips.push({ k, v, label: `${labels[k]}: ${v.replace("-", " ")}` }));
      });
      if (state.q) chips.push({ k: "q", v: state.q, label: `Search: ${state.q}` });
      bar.hidden = chips.length === 0;
      host.innerHTML = chips.map((c) => `<button class="m-tag" type="button" data-remove-chip="${esc(c.k)}" data-value="${esc(c.v)}">${esc(c.label)} <span aria-hidden="true">×</span></button>`).join("");
    }

    // Facets and sort live in the sidebar and drawer, outside the grid, so the
    // listener is delegated from the document. This block only runs on PLP pages.
    document.addEventListener("change", (e) => {
      const cb = e.target.closest("[data-facet]");
      if (cb) {
        const key = cb.dataset.facet;
        const v = cb.value;
        if (cb.checked) state[key].push(v);
        else state[key] = state[key].filter((x) => x !== v);
        apply(true);
        return;
      }
      const sort = e.target.closest("[data-sort]");
      if (sort) {
        state.sort = sort.value;
        const priceOf = (card) => {
          const txt = $(".sf-pcard2__price", card).textContent;
          const n = parseFloat(txt.replace(/[^0-9.]/g, ""));
          return isNaN(n) ? 0 : n;
        };
        if (state.sort === "price-asc") {
          cards.sort((a, b) => priceOf(a) - priceOf(b));
          cards.forEach((c) => grid.appendChild(c));
        } else if (state.sort === "price-desc") {
          cards.sort((a, b) => priceOf(b) - priceOf(a));
          cards.forEach((c) => grid.appendChild(c));
        } else if (state.sort === "newest") {
          cards.sort((a, b) => +b.dataset.index - +a.dataset.index);
          cards.forEach((c) => grid.appendChild(c));
        } else {
          cards.sort((a, b) => +a.dataset.index - +b.dataset.index);
          cards.forEach((c) => grid.appendChild(c));
        }
        apply(true);
      }
    });

    document.addEventListener("click", (e) => {
      const colorBtn = e.target.closest("[data-color-facet]");
      if (colorBtn) {
        const v = colorBtn.dataset.colorFacet;
        const pressed = colorBtn.getAttribute("aria-pressed") === "true";
        colorBtn.setAttribute("aria-pressed", String(!pressed));
        if (pressed) state.color = state.color.filter((x) => x !== v);
        else state.color.push(v);
        apply(true);
        return;
      }
      const clear = e.target.closest("[data-clear-all]");
      if (clear) {
        state.cat = []; state.material = []; state.color = []; state.price = []; state.avail = []; state.q = "";
        $$("[data-facet]").forEach((cb) => { cb.checked = false; });
        $$("[data-color-facet]").forEach((b) => b.setAttribute("aria-pressed", "false"));
        apply(true);
        return;
      }
      const chip = e.target.closest("[data-remove-chip]");
      if (chip) {
        const k = chip.dataset.removeChip;
        const v = chip.dataset.value;
        state[k] = state[k].filter((x) => x !== v);
        $$(`[data-facet="${k}"]`).forEach((cb) => { if (cb.value === v) cb.checked = false; });
        $$("[data-color-facet]").forEach((b) => { if (b.dataset.colorFacet === v) b.setAttribute("aria-pressed", "false"); });
        apply(true);
        return;
      }
      const more = e.target.closest("[data-load-more]");
      if (more) {
        state.shown += 8;
        apply(false);
        return;
      }
      if (e.target.closest("[data-open-filters]")) {
        openLayer($("[data-filterdrawer]"), {
          focus: "[data-close-filters]",
          returnFocus: e.target.closest("[data-open-filters]"),
        });
        return;
      }
      if (e.target.closest("[data-close-filters]") || e.target.closest("[data-apply-filters]")) {
        closeLayer($("[data-filterdrawer]"));
      }
    });

    function syncControls() {
      $$("[data-facet]").forEach((cb) => {
        cb.checked = state[cb.dataset.facet].includes(cb.value);
      });
      $$("[data-color-facet]").forEach((b) => {
        const on = state.color.includes(b.dataset.colorFacet);
        b.setAttribute("aria-pressed", String(on));
        b.classList.toggle("is-selected", on);
      });
      const sortEl = $("[data-sort]");
      if (sortEl) sortEl.value = state.sort;
    }

    cards.forEach((card) => {
      card.hidden = +card.dataset.index >= 8;
    });
    syncControls();
    apply(false);
  }

  /* --------------------------------------------------------------- search page --- */
  const searchPageInput = $("[data-search-page-input]");
  if (searchPageInput) {
    const cards = $$("[data-hay]");
    const params = new URLSearchParams(location.search);
    const summary = $("[data-result-summary]");
    const empty = $("[data-search-empty]");
    const emptyTitle = $("[data-search-empty-title]");
    function runSearch(q) {
      const term = q.trim().toLowerCase();
      let shown = 0;
      cards.forEach((c) => {
        const hit = !term || c.dataset.hay.includes(term);
        c.hidden = !hit;
        if (hit) shown += 1;
      });
      if (summary) summary.textContent = term ? `${shown} ${shown === 1 ? "object" : "objects"} for “${q}”` : `All ${cards.length} objects`;
      const tabCount = $("[data-products-count]");
      if (tabCount) tabCount.textContent = String(shown);
      const popular = $("[data-search-popular]");
      if (popular) popular.hidden = !!term;
      if (empty) {
        empty.hidden = shown !== 0;
        if (emptyTitle) emptyTitle.textContent = `No results for “${q}”`;
      }
    }
    if (params.get("q")) { searchPageInput.value = params.get("q"); runSearch(params.get("q")); }
    on(searchPageInput, "input", (e) => runSearch(e.target.value));
    on($("[data-search-page-form]"), "submit", (e) => {
      e.preventDefault();
      const q = searchPageInput.value.trim();
      history.replaceState(null, "", q ? "?q=" + encodeURIComponent(q) : location.pathname);
      runSearch(q);
    });
    $$("[data-search-tab]").forEach((tab) => on(tab, "click", () => {
      $$("[data-search-tab]").forEach((t) => {
        const active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
      });
      $$("[data-tab-panel]").forEach((p) => { p.hidden = p.dataset.tabPanel !== tab.dataset.searchTab; });
    }));
  }

  /* ------------------------------------------------------------------ PDP --- */
  if (page.indexOf("/products/") === 0) {
    const dataEl = $("[data-gallery-data]");
    const gallery = dataEl ? JSON.parse(dataEl.textContent) : [];
    let index = 0;
    const mainImg = $("[data-main-image]");
    const indexEl = $("[data-gallery-index]");
    const thumbs = $$("[data-thumb]");

    function showSlide(i) {
      index = (i + gallery.length) % gallery.length;
      const g = gallery[index];
      if (mainImg) {
        mainImg.src = asset("img/" + g.id + "-1200.jpg");
        mainImg.srcset = `${asset("img/" + g.id + "-800.jpg")} 800w, ${asset("img/" + g.id + "-1200.jpg")} 1200w`;
        mainImg.alt = g.alt;
      }
      if (indexEl) indexEl.textContent = `0${index + 1} / 0${gallery.length}`;
      thumbs.forEach((t, i2) => t.setAttribute("aria-current", String(i2 === index)));
      const lb = $("[data-lightbox-image]");
      if (lb) { lb.src = mainImg.src; lb.alt = g.alt; }
    }
    thumbs.forEach((t, i) => on(t, "click", () => showSlide(i)));

    // Variant
    const slug = (document.body.dataset.page || "").split("/").filter(Boolean).pop();
    let variant = CATALOG[slug]?.variants?.[0]?.name || "Clear";
    const variantName = $("[data-variant-name]");
    const variantGroup = $("[data-variant-group]");
    const variantError = $("[data-variant-error]");
    const variantLive = (() => {
      let live = $("[data-variant-live]");
      if (!live && variantGroup) {
        live = document.createElement("span");
        live.className = "sf-sr";
        live.dataset.variantLive = "";
        live.setAttribute("aria-live", "polite");
        variantGroup.appendChild(live);
      }
      return live;
    })();
    function stockNoteEl() {
      let note = $("[data-stock-note]");
      const add = $("[data-add]");
      if (!note && add) {
        note = document.createElement("p");
        note.className = "sf-small sf-m0 sf-stock-note";
        note.dataset.stockNote = "";
        const row = add.closest(".sf-buyrow2, .sf-buyrow");
        if (row) row.before(note); else add.before(note);
      }
      return note;
    }
    function syncVariantUI(name) {
      const v = variantOf(slug, name);
      const add = $("[data-add]");
      const note = stockNoteEl();
      const label = v ? stockLabel(v.stock) : "";
      if (note) { note.textContent = label; note.hidden = !label; }
      if (add && v) {
        if (v.stock <= 0) {
          add.dataset.notify = "true";
          delete add.dataset.notified;
          add.textContent = `Notify me — ${v.name}`;
        } else {
          delete add.dataset.notify;
          add.textContent = "Add to cart";
        }
      }
      if (variantLive) {
        variantLive.textContent = v ? `${v.name}. ${label || "In stock"}. ${money(v.price || CATALOG[slug].price)}` : "";
      }
    }
    $$("[data-color]").forEach((b) => on(b, "click", () => {
      variant = b.dataset.color;
      $$("[data-color]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (variantName) variantName.textContent = variant;
      if (variantGroup) variantGroup.classList.remove("is-invalid");
      if (variantError) variantError.hidden = true;
      const target = gallery.findIndex((g) => g.colour === variant);
      if (target >= 0) showSlide(target);
      syncVariantUI(variant);
      const url = new URL(location.href);
      url.searchParams.set("variant", variant.toLowerCase());
      history.replaceState(null, "", url);
    }));
    const params = new URLSearchParams(location.search);
    const requested = params.get("variant");
    if (requested) {
      const btn = $$("[data-color]").find((b) => b.dataset.color.toLowerCase() === requested.toLowerCase());
      if (btn) btn.click();
      else {
        const url = new URL(location.href);
        url.searchParams.delete("variant");
        history.replaceState(null, "", url);
        syncVariantUI(variant);
      }
    } else {
      syncVariantUI(variant);
    }

    // Quantity
    const qty = $("[data-qty]");
    $$("[data-step]").forEach((b) => on(b, "click", () => {
      qty.value = String(clamp((parseInt(qty.value, 10) || 1) + parseInt(b.dataset.step, 10), 1, 20));
    }));
    on(qty, "change", () => { qty.value = String(clamp(parseInt(qty.value, 10) || 1, 1, 20)); });

    // Lightbox
    const lb = $("[data-lightbox]");
    on($("[data-open-lightbox]"), "click", () => {
      const img = $("[data-lightbox-image]");
      if (img) { img.src = mainImg.src; img.alt = mainImg.alt; }
      openLayer(lb, { focus: "[data-close-lightbox]" });
    });
    on($("[data-close-lightbox]"), "click", () => closeLayer(lb));
    on($("[data-lightbox-prev]"), "click", () => showSlide(index - 1));
    on($("[data-lightbox-next]"), "click", () => showSlide(index + 1));
    document.addEventListener("keydown", (e) => {
      if (!lb || !lb.classList.contains("is-open")) return;
      if (e.key === "ArrowLeft") { e.preventDefault(); showSlide(index - 1); }
      if (e.key === "ArrowRight") { e.preventDefault(); showSlide(index + 1); }
    });

    // Sticky add-to-cart
    const sticky = $("[data-sticky-atc]");
    const buybox = $(".sf-buybox2");
    if (sticky && buybox && "IntersectionObserver" in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => sticky.classList.toggle("is-visible", !en.isIntersecting && en.boundingClientRect.top < 0));
      }, { threshold: 0 });
      io.observe(buybox);
    }

    // Reviews
    let reviewFilter = null;
    const reviewItems = $$(".sf-reviewitem");
    $$("[data-review-filter]").forEach((b) => on(b, "click", () => {
      const v = b.dataset.reviewFilter;
      const pressed = b.getAttribute("aria-pressed") === "true";
      $$("[data-review-filter]").forEach((x) => x.setAttribute("aria-pressed", "false"));
      if (pressed) { reviewFilter = null; }
      else { b.setAttribute("aria-pressed", "true"); reviewFilter = v; }
      reviewItems.forEach((r) => {
        const hit = !reviewFilter
          || (reviewFilter === "photos" ? r.dataset.photos === "true" : r.dataset.review === reviewFilter);
        r.hidden = !hit;
      });
      const more = $("[data-review-more]");
      if (more) more.hidden = true;
    }));
    on($("[data-load-reviews]"), "click", () => {
      const more = $("[data-review-more]");
      if (more && more.hidden) {
        more.hidden = false;
        const count = $("[data-review-count]");
        if (count) count.textContent = "Showing 6 of 128";
      } else {
        toast("All loaded");
      }
    });
    on($("[data-write-review]"), "click", () => toast("Demo store"));
  }

  /* ------------------------------------------------------------- checkout --- */
  /* One-page checkout (Shopify one-page pattern): contact, shipping and payment
     are all visible at once. There are no intermediate Continue buttons — the
     single Pay submit validates every section and focuses the first error
     (Saleor pattern). */
  if (page === "/checkout/") {
    const coform = $("#sf-coform");

    // Country -> address field matrix
    const country = $("[data-country]");
    const stateField = $("[data-state-select]");
    const stateLabel = $("[data-state-label]");
    const zipLabel = $("[data-zip-label]");
    on(country, "change", () => {
      const c = country.value;
      const needsState = c === "US" || c === "CA" || c === "AU";
      const zip = c === "US" ? "ZIP code" : c === "CA" ? "Postal code (A1A 1A1)" : c === "UK" ? "Postcode" : c === "EU" ? "PLZ" : "Postcode";
      if (stateField) {
        stateField.disabled = !needsState;
        stateField.closest(".m-field").style.display = needsState ? "" : "none";
        if (!needsState) setError(stateField, "state", "");
      }
      if (stateLabel) stateLabel.textContent = c === "CA" ? "Province" : "State";
      if (zipLabel) zipLabel.textContent = zip;
    });

    // Card formatting
    const cardNumber = $("[data-card-number]");
    on(cardNumber, "input", () => {
      const digits = cardNumber.value.replace(/\D/g, "").slice(0, 16);
      cardNumber.value = digits.replace(/(.{4})/g, "$1 ").trim();
      const icon = $("[data-cardicon]");
      if (icon) {
        const brand = digits.startsWith("4") ? "Visa" : digits.startsWith("5") ? "Mastercard" : digits.startsWith("3") ? "Amex" : "Card";
        icon.textContent = "";
        const mark = document.createElement("span");
        mark.className = "sf-paymark";
        mark.textContent = brand;
        icon.appendChild(mark);
      }
      cardNumber.setAttribute("aria-invalid", "false");
    });
    const exp = $("[data-card-exp]");
    on(exp, "input", () => {
      const d = exp.value.replace(/\D/g, "").slice(0, 4);
      exp.value = d.length > 2 ? d.slice(0, 2) + " / " + d.slice(2) : d;
    });
    const cvc = $("[data-card-cvc]");
    on(cvc, "input", () => { cvc.value = cvc.value.replace(/\D/g, "").slice(0, 4); });

    // Discount
    on($("[data-apply-code]"), "click", () => {
      const input = $("[data-discount]");
      const msg = $("[data-code-msg]");
      if (!input.value.trim()) {
        if (msg) msg.textContent = "Enter the code from the letter or the email.";
        return;
      }
      if (msg) msg.textContent = "That code is not recognised. Check the spelling, or use one code per order.";
    });

    // 3DS
    const tds = $("[data-3ds]");
    const otp = $$("[data-otp]");
    otp.forEach((input, i) => {
      on(input, "input", () => {
        input.value = input.value.replace(/\D/g, "").slice(0, 1);
        if (input.value && otp[i + 1]) otp[i + 1].focus();
      });
      on(input, "keydown", (e) => {
        if (e.key === "Backspace" && !input.value && otp[i - 1]) otp[i - 1].focus();
      });
    });
    on($("[data-resend]"), "click", () => toast("Code resent"));

    // Clear a field's inline error as soon as it is corrected
    on(coform, "input", (e) => {
      const i = e.target;
      if (i && i.getAttribute && i.getAttribute("aria-invalid") === "true") {
        i.setAttribute("aria-invalid", "false");
        i.removeAttribute("aria-describedby");
        const field = i.closest(".m-field");
        const err = field ? $(".m-field__error", field) : null;
        if (err) err.remove();
      }
    });

    on(coform, "submit", (e) => {
      e.preventDefault();
      let firstBad = null;
      const fail = (input, key, msg) => { setError(input, key, msg); if (!firstBad) firstBad = input; };
      const clearErr = (input, key) => { if (input) setError(input, key, ""); };

      // 1 · Contact
      const email = $("[data-email]");
      if (!validEmail(email.value)) fail(email, "email", "Enter an email address like jane@example.com so the receipt reaches you.");
      else clearErr(email, "email");

      // 2 · Shipping address
      const shippingSection = $('[data-step="shipping"]');
      $$("[data-req]", shippingSection).forEach((input) => {
        const key = input.dataset.req;
        if (!input.value.trim()) {
          const msg = key === "zip"
            ? "Enter a postal code so the parcel can be routed."
            : `Enter the ${key === "address1" ? "street address" : key}.`;
          fail(input, key, msg);
        } else clearErr(input, key);
      });
      if (stateField && !stateField.disabled && stateField.offsetParent !== null) {
        if (!stateField.value) fail(stateField, "state", "Select a state or province.");
        else clearErr(stateField, "state");
      } else {
        clearErr(stateField, "state");
      }

      // 3 · Payment
      const checks = [
        [cardNumber, "card", (v) => v.replace(/\D/g, "").length === 16, "Enter all 16 digits of the card number."],
        [exp, "exp", (v) => v.replace(/\D/g, "").length === 4, "Enter the expiry as MM / YY."],
        [cvc, "cvc", (v) => v.replace(/\D/g, "").length >= 3, "Enter the 3-digit code from the back of the card."],
      ];
      checks.forEach(([input, key, test, msg]) => {
        if (!test(input.value)) fail(input, key, msg);
        else clearErr(input, key);
      });
      const cardName = $('[name="cardname"]');
      if (!cardName.value.trim()) fail(cardName, "cardname", "Enter the name as it appears on the card.");
      else clearErr(cardName, "cardname");

      if (firstBad) {
        firstBad.scrollIntoView({ block: "center" });
        firstBad.focus({ preventScroll: true });
        return;
      }
      try { sessionStorage.setItem("sh.email", email.value.trim()); } catch (err) { /* ignore */ }
      if (tds && typeof tds.showModal === "function") { tds.showModal(); otp[0].focus(); }
    });

    $$("[data-close-3ds]").forEach((b) => on(b, "click", () => tds && tds.close()));
    on($("[data-confirm-3ds]"), "click", () => {
      const code = otp.map((i) => i.value).join("");
      const err = $("[data-3ds-error]");
      if (code.length < 6) { if (err) err.hidden = false; otp[0].focus(); return; }
      if (err) err.hidden = true;
      const btn = $("[data-confirm-3ds]");
      btn.classList.add("is-loading");
      btn.setAttribute("aria-busy", "true");
      setTimeout(() => { location.href = link("checkout/confirmation/index.html"); }, 700);
    });
  }

  /* --------------------------------------------------- confirmation / market --- */
  if (page === "/checkout/confirmation/") {
    const email = (() => { try { return sessionStorage.getItem("sh.email"); } catch (e) { return null; } })();
    if (email) { const el = $("[data-confirm-email]"); if (el) el.textContent = email; }

    const host = $("[data-confirm-lines]");
    if (host && cart.length) {
      host.innerHTML = cart.map((l) => `
        <div class="sf-line">
          <img src="${asset("img/" + esc(l.img) + "-400.jpg")}" width="400" height="500" alt="${esc(l.name)}" data-provenance="photograph">
          <div class="sf-line__main">
            <span class="sf-line__title"><b>${esc(l.name)}</b></span>
            <span class="sf-line__variant">${esc(l.variant)} · Qty ${l.qty}</span>
          </div>
          <span class="sf-line__price sf-price">${money(l.price * l.qty)}</span>
        </div>`).join("");
      const subtotal = cartSubtotal();
      const threshold = M().threshold;
      const ship = subtotal >= threshold ? 0 : 800;
      const tax = market === "US" ? Math.round(subtotal * 0.0825) : 0;
      const set = (sel, v) => { const el = $(sel); if (el) el.textContent = v; };
      set("[data-confirm-subtotal]", money(subtotal));
      set("[data-confirm-shipping]", ship === 0 ? "Free" : money(ship));
      set("[data-confirm-tax]", market === "US" ? money(tax) : "Included");
      set("[data-confirm-total]", money(subtotal + ship + tax));
    }
  }

  function syncWithdrawal() {
    const show = market === "EU" || market === "UK";
    $$("[data-withdrawal]").forEach((b) => { b.hidden = !show; });
    $$("[data-withdraw-note]").forEach((b) => { b.hidden = !show; });
  }
  syncWithdrawal();
  document.addEventListener("sh:market", syncWithdrawal);

  on($("[data-start-return]"), "click", () => toast("Demo store"));
  on($("[data-withdrawal]"), "click", () => toast("Request received"));

  /* -------------------------------------------------------------- product cards --- */
  // Stretched link: keep the card clickable while inner controls stay usable.
  const selectedColour = (card) => {
    const sw = $("[data-card-swatch][aria-pressed='true']", card);
    return sw ? sw.dataset.color : "";
  };
  const cardCtaLabel = (card, colour) => {
    const slug = card.dataset.card;
    const v = colour ? variantOf(slug, colour) : null;
    if (colour && v && v.stock <= 0) return `Notify me — ${colour}`;
    return colour ? `Add to cart — ${colour}` : "Add to cart";
  };
  const ctaScope = document.body.dataset.page === "/" || document.body.dataset.page === "/cart/"
    ? ".sf-pgrid .sf-pcard2"
    : "[data-grid] .sf-pcard2, [data-search-grid] .sf-pcard2";
  $$(ctaScope).forEach((card) => {
    const foot = $(".sf-pcard2__foot", card);
    if (foot && !$("[data-card-add]", foot)) {
      const cta = document.createElement("button");
      cta.type = "button";
      cta.className = "m-btn m-btn--secondary m-btn--sm sf-pcard2__cta";
      cta.dataset.cardAdd = "";
      cta.textContent = "Add to cart";
      foot.appendChild(cta);
    }
    $$("[data-card-swatch]", card).forEach((sw) => {
      const v = variantOf(card.dataset.card, sw.dataset.color);
      sw.classList.toggle("is-selected", sw.getAttribute("aria-pressed") === "true");
      if (v && v.stock <= 0) {
        sw.setAttribute("aria-disabled", "true");
        sw.classList.add("is-oos");
        sw.title = `${sw.dataset.color} — sold out`;
      }
    });
    on(card, "keydown", (e) => {
      if (e.key === "Enter" && e.target === card) {
        const link = $(".sf-pcard2__name", card);
        if (link) link.click();
      }
    });
  });

  document.addEventListener("click", (e) => {
    const cta = e.target.closest("[data-card-add]");
    if (!cta) return;
    e.preventDefault();
    e.stopPropagation();
    const card = cta.closest(".sf-pcard2");
    const slug = card.dataset.card;
    const colour = selectedColour(card) || CATALOG[slug]?.variants?.[0]?.name;
    const variant = variantOf(slug, colour);
    if (!variant || variant.stock <= 0) {
      cta.textContent = `Notify me — ${colour}`;
      return;
    }
    addToCart({
      slug,
      name: CATALOG[slug].name,
      variant: variant.name,
      qty: 1,
      price: variant.price || CATALOG[slug].price,
      img: CATALOG[slug].img,
    });
    cta.textContent = `Added — ${variant.name}`;
    setTimeout(() => { cta.textContent = cardCtaLabel(card, selectedColour(card)); }, 1600);
  });

  /* ------------------------------------------------------------------ init --- */
  renderCartUI();
  renderPrices();
  localizeMoney();
  localizeDelivery();
  window.addEventListener("pageshow", () => {
    renderCartUI();
    renderPrices();
    localizeMoney();
    localizeDelivery();
  });
  renderSearchResults("");

  const readBar = document.querySelector(".sf-progress");
  if (readBar) {
    const update = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      readBar.style.setProperty("--m-read-progress", max > 0 ? String(Math.min(1, h.scrollTop / max)) : "0");
    };
    addEventListener("scroll", () => requestAnimationFrame(update), { passive: true });
    update();
  }

  /* ------------------------------------------------------------ Gate C --- */
  const withdrawForm = $("[data-withdraw-form]");
  if (withdrawForm) {
    on(withdrawForm, "submit", (e) => {
      e.preventDefault();
      let ok = true;
      $$("[data-req]", withdrawForm).forEach((input) => {
        const key = input.dataset.req;
        if (!input.value.trim()) {
          setError(input, key, "Add your " + key + " to the withdrawal form.");
          ok = false;
        } else setError(input, key, "");
      });
      const sent = document.querySelector('[data-state="sent"]');
      const error = document.querySelector('[data-state="error"]');
      if (!ok) {
        if (error) error.hidden = false;
        if (sent) sent.hidden = true;
        const bad = $('[aria-invalid="true"]', withdrawForm);
        if (bad) bad.focus();
        return;
      }
      if (error) error.hidden = true;
      const shown = withdrawForm.closest('[data-state="default"]');
      if (shown) shown.hidden = true;
      if (sent) sent.hidden = false;
    });
  }

  const privacyForm = $("[data-privacy-form]");
  if (privacyForm) {
    on(privacyForm, "submit", (e) => {
      e.preventDefault();
      const email = $('[name="email"]', privacyForm);
      const error = document.querySelector('[data-state="error"]');
      const sent = document.querySelector('[data-state="sent"]');
      if (!email.value.trim() || !validEmail(email.value)) {
        setError(email, "email", "Enter an email address like name@example.com.");
        if (error) error.hidden = false;
        email.focus();
        return;
      }
      setError(email, "email", "");
      if (error) error.hidden = true;
      const def = privacyForm.closest('[data-state="default"]');
      if (def) def.hidden = true;
      if (sent) sent.hidden = false;
    });
  }

  const forgotForm = $("[data-forgot-form]");
  if (forgotForm) {
    on(forgotForm, "submit", (e) => {
      e.preventDefault();
      const email = $('[name="email"]', forgotForm);
      const error = document.querySelector('[data-state="error"]');
      const sent = document.querySelector('[data-state="sent"]');
      if (!email.value.trim() || !validEmail(email.value)) {
        setError(email, "email", "Enter an email address like name@example.com.");
        if (error) error.hidden = false;
        email.focus();
        return;
      }
      setError(email, "email", "");
      if (error) error.hidden = true;
      const def = document.querySelector('[data-state="default"]');
      if (def) def.hidden = true;
      if (sent) sent.hidden = false;
    });
  }

  $$("[data-pw-toggle]").forEach((btn) => {
    on(btn, "click", () => {
      const input = document.getElementById(btn.getAttribute("aria-controls"));
      if (!input) return;
      const show = input.type === "password";
      input.type = show ? "text" : "password";
      btn.setAttribute("aria-label", show ? "Hide password" : "Show password");
      btn.setAttribute("aria-pressed", show ? "true" : "false");
    });
  });

  const resetForm = $("[data-reset-form]");
  if (resetForm) {
    on(resetForm, "submit", (e) => {
      e.preventDefault();
      const pw = $('[name="password"]', resetForm);
      const pw2 = $('[name="password2"]', resetForm);
      const weak = document.querySelector('[data-state="weak"]');
      const mismatch = document.querySelector('[data-state="mismatch"]');
      const success = document.querySelector('[data-state="success"]');
      const def = document.querySelector('[data-state="default"]');
      if (weak) weak.hidden = true;
      if (mismatch) mismatch.hidden = true;
      let ok = true;
      if (!pw.value.trim()) {
        setError(pw, "password", "Enter a new password.");
        ok = false;
      } else setError(pw, "password", "");
      if (!pw2.value.trim()) {
        setError(pw2, "password2", "Type the same password again.");
        ok = false;
      } else setError(pw2, "password2", "");
      if (!ok) { pw.focus(); return; }
      if (pw.value.length < 12 || !/\d/.test(pw.value)) {
        if (weak) weak.hidden = false;
        setError(pw, "password", "Use at least 12 characters and one number.");
        pw.focus();
        return;
      }
      if (pw.value !== pw2.value) {
        if (mismatch) mismatch.hidden = false;
        setError(pw2, "password2", "Type the same password in both fields.");
        pw2.focus();
        return;
      }
      if (def) def.hidden = true;
      if (success) success.hidden = false;
    });
  }

  const otpWrap = $("[data-otp]");
  if (otpWrap) {
    const digits = $$("input", otpWrap);
    digits.forEach((input, i) => {
      on(input, "input", () => {
        input.value = input.value.replace(/\D/g, "").slice(-1);
        if (input.value && digits[i + 1]) digits[i + 1].focus();
      });
      on(input, "keydown", (e) => {
        if (e.key === "Backspace" && !input.value && digits[i - 1]) digits[i - 1].focus();
      });
      on(input, "paste", (e) => {
        const text = (e.clipboardData || window.clipboardData).getData("text").replace(/\D/g, "").slice(0, 6);
        if (!text) return;
        e.preventDefault();
        digits.forEach((d, j) => { d.value = text[j] || ""; });
        digits[Math.min(text.length, digits.length) - 1].focus();
      });
    });
    const otpForm = $("[data-otp-form]");
    on(otpForm, "submit", (e) => {
      e.preventDefault();
      const wrong = document.querySelector('[data-state="wrong"]');
      const expired = document.querySelector('[data-state="expired"]');
      if (wrong) wrong.hidden = true;
      if (expired) expired.hidden = true;
      const code = digits.map((d) => d.value).join("");
      if (code.length < 6) {
        const first = digits.find((d) => !d.value) || digits[0];
        setError(first, "otp", "Enter all six digits from the email.");
        first.focus();
        return;
      }
      digits.forEach((d) => setError(d, "otp", ""));
      if (code === "000000") { if (expired) expired.hidden = false; return; }
      if (code === "111111") { if (wrong) wrong.hidden = false; return; }
      toast("Code verified");
    });
    const resend = $("[data-otp-resend]");
    if (resend) {
      on(resend, "click", () => {
        let left = 60;
        const status = $("[data-otp-status]");
        resend.disabled = true;
        const timer = setInterval(() => {
          if (left <= 0) {
            if (status) status.textContent = "You can send a new code now.";
            resend.disabled = false;
            clearInterval(timer);
            return;
          }
          if (status) status.textContent = `A new code is on its way. Resend available in ${left} seconds.`;
          left -= 1;
        }, 1000);
        if (status) status.textContent = "A new code is on its way. Resend available in 60 seconds.";
      });
    }
  }

  const prefs = $("[data-prefs]");
  if (prefs) {
    on($("[data-prefs-save]"), "click", () => { toast("Preferences saved"); });
    on($("[data-prefs-off]"), "click", () => {
      $$("input:not([disabled])", prefs).forEach((input) => { input.checked = false; });
      toast("Unsubscribed from all");
    });
  }

  const exportBtn = $("[data-export]");
  if (exportBtn) {
    on(exportBtn, "click", () => {
      const pending = document.querySelector('[data-state="export-pending"]');
      if (pending) pending.hidden = false;
      exportBtn.disabled = true;
      toast("Export requested");
    });
  }

  const returnsForm = $("[data-returns-form]");
  if (returnsForm) {
    $$("[data-return-step]", returnsForm).forEach((b) => on(b, "click", () => {
      const stepper = b.closest("[data-return-stepper]");
      const input = $("[data-qty]", stepper);
      const max = Number(stepper.dataset.max || 1);
      input.value = String(clamp((parseInt(input.value, 10) || 1) + Number(b.dataset.returnStep), 1, max));
    }));
    on(returnsForm, "submit", (e) => {
      e.preventDefault();
      const error = $("[data-return-error]");
      if (!$$("[data-return-item]:checked", returnsForm).length) {
        if (error) { error.hidden = false; error.focus(); }
        return;
      }
      if (error) error.hidden = true;
      const def = returnsForm.closest('[data-state="default"]');
      if (def) def.hidden = true;
      const submitted = document.querySelector('[data-state="submitted"]');
      if (submitted) submitted.hidden = false;
    });
  }

  const unsubForm = $("[data-unsub-form]");
  if (unsubForm) {
    on(unsubForm, "submit", (e) => { e.preventDefault(); toast("Preferences saved"); });
    on($("[data-unsub-off]"), "click", () => {
      const def = document.querySelector('[data-state="default"]');
      if (def) def.hidden = true;
      const off = document.querySelector('[data-state="all-off"]');
      if (off) off.hidden = false;
    });
  }

  const maintForm = $("[data-maint-form]");
  if (maintForm) {
    on(maintForm, "submit", (e) => {
      e.preventDefault();
      const email = $('[name="email"]', maintForm);
      if (!email.value.trim() || !validEmail(email.value)) {
        setError(email, "email", "Enter an email address like name@example.com.");
        email.focus();
        return;
      }
      setError(email, "email", "");
      const done = $("[data-maint-done]");
      if (done) done.hidden = false;
    });
  }

  const subSkip = $("[data-sub-skip]");
  if (subSkip) {
    const showState = (name) => {
      for (const n of document.querySelectorAll(".sf-account [data-state]")) n.hidden = n.getAttribute("data-state") !== name;
    };
    on(subSkip, "click", () => { showState("skipped"); toast("Delivery skipped"); });
    on($("[data-sub-pause]"), "click", () => { showState("paused"); toast("Subscription paused"); });
    const modal = document.getElementById("cancel-sub");
    on($('[data-modal-open="cancel-sub"]'), "click", () => {
      if (modal && typeof modal.showModal === "function") modal.showModal();
    });
    $$("[data-modal-close]").forEach((b) => on(b, "click", () => modal && modal.close()));
    on($("[data-cancel-confirm]"), "click", () => {
      if (modal) modal.close();
      showState("cancelled");
    });
  }

  const giftCheck = $("[data-giftcheck-form]");
  if (giftCheck) {
    on(giftCheck, "submit", (e) => {
      e.preventDefault();
      const code = $('[name="code"]', giftCheck);
      const digits = code.value.replace(/\D/g, "");
      const result = document.querySelector('[data-state="result"]');
      const invalid = document.querySelector('[data-state="invalid"]');
      if (invalid) invalid.hidden = true;
      if (digits.length !== 16) {
        setError(code, "code", "Enter all 16 digits, no spaces.");
        code.focus();
        return;
      }
      setError(code, "code", "");
      if (digits.endsWith("4821")) {
        const def = giftCheck.closest('[data-state="default"]');
        if (def) def.hidden = true;
        if (result) result.hidden = false;
      } else if (invalid) invalid.hidden = false;
    });
  }

  const guestReturn = $("[data-guest-return-form]");
  if (guestReturn) {
    const showState = (name) => {
      for (const n of document.querySelectorAll("[data-state]")) n.hidden = n.getAttribute("data-state") !== name;
    };
    on(guestReturn, "submit", (e) => {
      e.preventDefault();
      const order = $('[name="order"]', guestReturn);
      const email = $('[name="email"]', guestReturn);
      let ok = true;
      if (!order.value.trim()) {
        setError(order, "order", "Enter the order number from your email.");
        ok = false;
      } else setError(order, "order", "");
      if (!email.value.trim() || !validEmail(email.value)) {
        setError(email, "email", "Enter the email used at checkout.");
        ok = false;
      } else setError(email, "email", "");
      if (!ok) { order.focus(); return; }
      const hit = order.value.trim().toUpperCase() === "SH-0987" && email.value.trim().toLowerCase() === "jane@example.com";
      showState(hit ? "step-2" : "not-found");
    });
    on($("[data-guest-back]"), "click", () => showState("default"));
    on($("[data-guest-submit]"), "click", () => {
      const item = $("[data-guest-item]");
      if (!item.checked) { item.focus(); return; }
      showState("submitted");
    });
  }

  const giftForm = $("[data-gift-form]");
  if (giftForm) {
    const price = $("[data-gift-price]");
    const total = $("[data-gift-total]");
    const sync = () => {
      $$("[data-amount-opt]", giftForm).forEach((opt) => {
        const radio = $('input[name="amount"]', opt);
        opt.classList.toggle("is-selected", !!(radio && radio.checked));
      });
      const checked = $('input[name="amount"]:checked', giftForm);
      const text = money(checked ? Number(checked.value) : 10000);
      if (price) price.textContent = text;
      if (total) total.textContent = text;
    };
    $$('input[name="amount"]', giftForm).forEach((r) => on(r, "change", sync));
    sync();
    on(giftForm, "submit", (e) => {
      e.preventDefault();
      const email = $('[name="recipient"]', giftForm);
      const error = document.querySelector('[data-state="invalid-email"]');
      if (!email.value.trim() || !validEmail(email.value)) {
        setError(email, "recipient", "Enter a recipient address like name@example.com.");
        if (error) error.hidden = false;
        email.focus();
        return;
      }
      setError(email, "recipient", "");
      if (error) error.hidden = true;
      toast("Gift card added");
    });
  }

  const deleteConfirm = $("[data-delete-confirm]");
  if (deleteConfirm) {
    const openBtn = $("[data-delete-open]");
    const modal = $("[data-delete-modal]");
    const sync = () => { openBtn.disabled = deleteConfirm.value.trim().toLowerCase() !== "jane@example.com"; };
    on(deleteConfirm, "input", sync);
    sync();
    on(openBtn, "click", () => {
      if (!openBtn.disabled && modal && typeof modal.showModal === "function") modal.showModal();
    });
    $$("[data-delete-close]").forEach((b) => on(b, "click", () => modal && modal.close()));
    const del = $("[data-delete-confirm-btn]");
    if (del) on(del, "click", () => {
      if (modal) modal.close();
      deleteConfirm.value = "";
      sync();
      toast("Deletion requested");
    });
  }

  const profile = $("[data-profile]");
  if (profile) {
    const save = $("[data-profile-save]");
    const discard = $("[data-profile-discard]");
    const error = document.querySelector('[data-state="error"]');
    const fields = $$("input:not([readonly])", profile);
    const initial = fields.map((f) => f.value);
    let dirty = false;
    fields.forEach((f) => on(f, "input", () => { dirty = true; }));
    on(save, "click", () => {
      let ok = true;
      $$("[data-req]", profile).forEach((input) => {
        const key = input.dataset.req;
        if (!input.value.trim()) {
          setError(input, key, key === "first" ? "Add your first name." : "Add your last name.");
          ok = false;
        } else setError(input, key, "");
      });
      if (!ok) {
        if (error) error.hidden = false;
        const bad = $('[aria-invalid="true"]', profile);
        if (bad) bad.focus();
        return;
      }
      if (error) error.hidden = true;
      dirty = false;
      toast("Details updated");
    });
    on(discard, "click", () => {
      fields.forEach((f, i) => { f.value = initial[i]; });
      $$("[data-req]", profile).forEach((input) => setError(input, input.dataset.req, ""));
      if (error) error.hidden = true;
      dirty = false;
      toast("Changes discarded");
    });
    addEventListener("beforeunload", (e) => {
      if (!dirty) return;
      e.preventDefault();
      e.returnValue = "";
    });
  }
})();
