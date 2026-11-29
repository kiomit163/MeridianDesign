// Gate A read-only probe: does axe (same runOnly as runtime-a11y.mjs) flag the closed layers?
import { readFileSync } from "node:fs";
import { launch, root as REPO, sleep } from "../../../../../ai/selfcheck/lib/cdp.mjs";

const AXE = readFileSync(new URL("../../../../../node_modules/axe-core/axe.min.js", import.meta.url), "utf8");
const PAGES = ["shop/index.html", "index.html", "products/arden-carafe/index.html"];
const cdp = await launch({ port: 9352, width: 1440, height: 900 });
try {
  for (const page of PAGES) {
    await cdp.navigate(`showcase/dtc-storefront/still-house/${page}`);
    await cdp.evaluate(AXE, false);
    await sleep(400);
    const out = await cdp.evaluate(`axe.run(document, {
      runOnly: { type: "tag", values: ["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"] },
      resultTypes: ["violations"]
    }).then(r => r.violations.map(v => ({ id: v.id, impact: v.impact, n: v.nodes.length, targets: v.nodes.slice(0, 3).map(n => n.target.join(" ")) })))`, true);
    console.log(`\n### ${page}: ${out.length} violation(s)`);
    for (const v of out) console.log(`  ${v.id} [${v.impact}] ×${v.n} ${JSON.stringify(v.targets)}`);
  }
} finally {
  await cdp.close();
}
