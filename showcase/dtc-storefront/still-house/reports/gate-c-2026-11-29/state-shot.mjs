import { launch, sleep } from "../../../../../ai/selfcheck/lib/cdp.mjs";
import { writeFileSync } from "node:fs";

const [route, state, out, w = "1440"] = process.argv.slice(2);
if (!route || !state || !out) {
  console.error("usage: node state-shot.mjs <route> <state> <out.png> [width]");
  process.exit(2);
}
const width = Number(w);
const cdp = await launch({ port: 9377, width, height: 900 });
await cdp.viewport(width, 900);
await cdp.navigate("showcase/dtc-storefront/still-house/" + route);
await cdp.evaluate(
  `(() => { for (const n of document.querySelectorAll("[data-state]")) n.hidden = n.getAttribute("data-state") !== ${JSON.stringify(state)}; })()`,
  true,
);
await sleep(350);
const m = await cdp.send("Page.getLayoutMetrics");
const clip = { x: 0, y: 0, width: Math.ceil(m.cssContentSize.width), height: Math.ceil(m.cssContentSize.height), scale: 1 };
const shot = await cdp.send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true, clip });
writeFileSync(out, Buffer.from(shot.data, "base64"));
await cdp.close();
console.log("wrote", out, `${clip.width}x${clip.height}`);
