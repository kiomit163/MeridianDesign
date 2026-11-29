// Gate A read-only probe: full-resolution clips of regions that the downscaled full-page shots hide.
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { launch, sleep } from "../../../../../ai/selfcheck/lib/cdp.mjs";

const OUT = "showcase/dtc-storefront/still-house/reports/gate-a-2026-11-29/screenshots";
const CLIPS = [
  ["index.html", 375, "index-cards", 3280, 900],
  ["index.html", 375, "index-trust-band", 1750, 900],
  ["index.html", 1440, "index-hero", 0, 900],
  ["products/arden-carafe/index.html", 1440, "pdp-buybox", 150, 760],
  ["products/arden-carafe/index.html", 1440, "pdp-prose", 1900, 900],
  ["checkout/index.html", 375, "checkout-top", 0, 900],
  ["checkout/index.html", 375, "checkout-mid", 900, 900],
  ["cart/index.html", 320, "cart-top", 0, 900],
];
const STABILIZE = `(() => { const s = document.createElement('style'); s.textContent = [
  '*,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important;transition-duration:0s!important;transition-delay:0s!important}',
  'html{scroll-behavior:auto!important}','::-webkit-scrollbar{display:none!important}',
  '[data-mask],.sf-delivery,[data-delivery]{visibility:hidden!important}'].join('\\n'); document.documentElement.appendChild(s); })();`;
const CART = JSON.stringify([
  { slug: "arden-carafe", variant: "Clear", qty: 1, price: 6800, name: "Arden Carafe", img: "sh-pdp-arden-01" },
  { slug: "sable-mug", variant: "Sand", qty: 2, price: 2800, name: "Sable Stoneware Mug", img: "sh-prod-mug-01" },
]);
const cdp = await launch({ port: 9354, width: 1440, height: 900 });
let seedId = null;
try {
  for (const [page, width, name, y, h] of CLIPS) {
    if (seedId) await cdp.send("Page.removeScriptToEvaluateOnNewDocument", { identifier: seedId });
    const seed = /^(cart|checkout)\//.test(page);
    const added = await cdp.send("Page.addScriptToEvaluateOnNewDocument", {
      source: seed ? `try{localStorage.setItem('sh.cart.v1', ${CART});}catch(e){}` : "try{localStorage.removeItem('sh.cart.v1');}catch(e){}",
    });
    seedId = added.identifier;
    await cdp.viewport(width, 900);
    await cdp.navigate(`showcase/dtc-storefront/still-house/${page}`);
    await cdp.evaluate(STABILIZE);
    await cdp.evaluate(`(() => { for (const img of document.images) { img.loading = 'eager'; img.decoding = 'sync'; }
      const ready = Promise.all(['fonts' in document ? document.fonts.ready : null,
        ...[...document.images].map((i) => i.complete ? null : new Promise((r) => { i.onload = i.onerror = r; }))]);
      return Promise.race([ready.then(() => true), new Promise((r) => setTimeout(() => r(true), 8000))]); })()`, true);
    await sleep(400);
    const m = await cdp.send("Page.getLayoutMetrics");
    const H = Math.ceil(m.cssContentSize.height);
    const clip = { x: 0, y, width, height: Math.min(h, H - y), scale: 1 };
    const shot = await cdp.send("Page.captureScreenshot", { format: "jpeg", quality: 85, captureBeyondViewport: true, clip });
    writeFileSync(join(OUT, `${name}--${width}.jpg`), Buffer.from(shot.data, "base64"));
    console.log(`${name}--${width}.jpg  clip y=${clip.y} h=${clip.height}`);
  }
} finally {
  await cdp.close();
}
