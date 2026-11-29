// Gate A read-only probe: which signed baseline shots contain the closed filter sheet artefact?
// Compares a fresh capture (same pipeline as showcase-visual.mjs) against fresh capture with the
// closed drawer display:none. Never writes into .design-qa/expected/.
import { join } from "node:path";
import { readFileSync } from "node:fs";
import { launch, root as REPO, sleep } from "../../../../../ai/selfcheck/lib/cdp.mjs";

const SHOTS = [
  ["shop/index.html", 1440], ["shop/index.html", 768], ["shop/index.html", 375],
  ["shop/tableware/index.html", 1440], ["shop/tableware/index.html", 768], ["shop/tableware/index.html", 375],
];
const STABILIZE = `(() => { const s = document.createElement('style'); s.textContent = [
  '*,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important;transition-duration:0s!important;transition-delay:0s!important}',
  'html{scroll-behavior:auto!important}','::-webkit-scrollbar{display:none!important}',
  '[data-mask],.sf-delivery,[data-delivery]{visibility:hidden!important}'].join('\\n'); document.documentElement.appendChild(s); })();`;
const HIDE = `.sf-filterdrawer:not(.is-open){display:none!important}`;

const cdp = await launch({ port: 9353, width: 1440, height: 900 });
try {
  for (const [page, width] of SHOTS) {
    const grab = async (extra) => {
      await cdp.viewport(width, 900);
      await cdp.navigate(`showcase/dtc-storefront/still-house/${page}`);
      await cdp.evaluate(STABILIZE);
      if (extra) await cdp.evaluate(`(() => { const s = document.createElement('style'); s.textContent = ${JSON.stringify(extra)}; document.documentElement.appendChild(s); })()`);
      await cdp.evaluate(`(() => { for (const img of document.images) { img.loading = 'eager'; img.decoding = 'sync'; }
        const ready = Promise.all(['fonts' in document ? document.fonts.ready : null,
          ...[...document.images].map((i) => i.complete ? null : new Promise((r) => { i.onload = i.onerror = r; }))]);
        return Promise.race([ready.then(() => true), new Promise((r) => setTimeout(() => r(true), 8000))]); })()`, true);
      await sleep(400);
      const m = await cdp.send("Page.getLayoutMetrics");
      const clip = { x: 0, y: 0, width: Math.ceil(m.cssContentSize.width), height: Math.ceil(m.cssContentSize.height), scale: 1 };
      const shot = await cdp.send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true, clip });
      const drawer = await cdp.evaluate(`(() => { const d = document.querySelector('.sf-filterdrawer'); if (!d) return null;
        const r = d.getBoundingClientRect(); const cs = getComputedStyle(d);
        return { display: cs.display, translate: cs.translate, rect: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)] }; })()`);
      return { png: Buffer.from(shot.data, "base64"), w: clip.width, h: clip.height, drawer };
    };
    const a = await grab(null);
    const b = await grab(HIDE);
    let changed = 0;
    if (a.png.length === b.png.length) { console.log(`${page}@${width}: identical PNG`); continue; }
    // Pixel compare needs decoded data; reuse decode via zlib is heavy here, so fall back to size + CDP diff:
    const cmp = await cdp.evaluate(`(() => {
      const load = (b64) => new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.src = 'data:image/png;base64,' + b64; });
      return Promise.all([load(${JSON.stringify(a.png.toString("base64"))}), load(${JSON.stringify(b.png.toString("base64"))})]).then(([ia, ib]) => {
        const w = Math.min(ia.naturalWidth, ib.naturalWidth), h = Math.min(ia.naturalHeight, ib.naturalHeight);
        const mk = (img) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.drawImage(img, 0, 0); return x.getImageData(0, 0, w, h).data; };
        const da = mk(ia), db = mk(ib); let n = 0, minY = h, maxY = 0, minX = w, maxX = 0;
        for (let i = 0; i < da.length; i += 4) { if (Math.abs(da[i]-db[i]) > 12 || Math.abs(da[i+1]-db[i+1]) > 12 || Math.abs(da[i+2]-db[i+2]) > 12) { n++; const p = i / 4; const x = p % w, y = (p / w) | 0; if (y < minY) minY = y; if (y > maxY) maxY = y; if (x < minX) minX = x; if (x > maxX) maxX = x; } }
        return { n, ratio: n / (w * h), bbox: n ? [minX, minY, maxX - minX + 1, maxY - minY + 1] : null, w, h };
      });
    })()`, true);
    console.log(`${page}@${width}: capture ${a.w}×${a.h} | drawer ${JSON.stringify(a.drawer)} | hiding closed drawer changes ${cmp.n} px (${(cmp.ratio * 100).toFixed(2)}%) bbox=${JSON.stringify(cmp.bbox)}`);
  }
} finally {
  await cdp.close();
}
void REPO; void join; void readFileSync;
