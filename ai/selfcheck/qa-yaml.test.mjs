import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseQaYaml } from "./lib/qa-yaml.mjs";

const cfg = parseQaYaml(readFileSync("showcase/dtc-storefront/Still House/design.qa.yaml", "utf8"));

test("design.qa.yaml visual 配置可解析且与门禁契约一致", () => {
  assert.equal(cfg.visual.routes.length, 100);
  assert.deepEqual(cfg.visual.viewports, [375, 768, 1440]);
  assert.equal(cfg.visual.threshold_ratio, 0.001);
  assert.equal(cfg.visual.tolerance_channel, 12);
  assert.deepEqual(cfg.visual.masks, ["[data-mask]", ".sf-delivery", "[data-delivery]"]);
});
