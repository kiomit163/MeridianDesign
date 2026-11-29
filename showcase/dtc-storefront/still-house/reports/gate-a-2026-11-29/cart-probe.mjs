// Gate A read-only probe: why does the header cart badge read "2" on pages captured with an emptied cart?
import { launch, sleep } from "../../../../../ai/selfcheck/lib/cdp.mjs";

const cdp = await launch({ port: 9355, width: 1440, height: 900 });
try {
  await cdp.send("Page.addScriptToEvaluateOnNewDocument", { source: "try{localStorage.removeItem('sh.cart.v1');}catch(e){}" });
  await cdp.navigate("showcase/dtc-storefront/still-house/shop/index.html");
  await sleep(600);
  console.log(await cdp.evaluate(`(() => {
    const keys = []; for (let i = 0; i < localStorage.length; i++) keys.push(localStorage.key(i));
    const b = document.querySelector('[data-cart-count]');
    const d = document.querySelector('[data-cartdrawer]');
    return JSON.stringify({ keys, store: localStorage.getItem('sh.cart.v1'),
      badge: b ? { text: b.textContent, hidden: b.hidden, display: getComputedStyle(b).display } : null,
      label: document.querySelector('[data-open-cart]').getAttribute('aria-label'),
      drawerText: (d ? d.innerText : '').replace(/\\s+/g, ' ').slice(0, 400) });
  })()`));
} finally { await cdp.close(); }
