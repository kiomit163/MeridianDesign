import { launch, sleep } from "../../../../../ai/selfcheck/lib/cdp.mjs";

const BASE = "showcase/dtc-storefront/still-house/";
const PAGES = [
  "index.html",
  "shop/index.html",
  "products/arden-carafe/index.html",
  "cart/index.html",
  "checkout/index.html",
  "journal/imperfect-glaze/index.html",
  "legal/terms/index.html",
];
const cdp = await launch({ port: 9364, width: 720, height: 900 });
try {
  for (const p of PAGES) {
    await cdp.viewport(720, 900);
    await cdp.navigate(BASE + p);
    await sleep(300);
    const r = await cdp.evaluate(`(() => {
      const sw = document.documentElement.scrollWidth;
      const ctas = [...document.querySelectorAll('main .m-btn--cta, main .m-btn--primary, main .sf-btn--primary, main [data-cta="primary"]')]
        .filter((el) => { const s = getComputedStyle(el); const q = el.getBoundingClientRect(); return s.display !== "none" && s.visibility !== "hidden" && q.width > 0 && q.height > 0; });
      return { scrollWidth: sw, ctaVisible: ctas.length > 0 };
    })()`);
    console.log(`${p}: scrollWidth=${r.scrollWidth} (<=721: ${r.scrollWidth <= 721}) CTA visible: ${r.ctaVisible}`);
  }
} finally {
  await cdp.close();
}
