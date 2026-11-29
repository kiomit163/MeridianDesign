import { test } from "node:test";
import assert from "node:assert/strict";
import { parseArgs } from "../validate.mjs";

test("--config is parsed and does not leak into targets", () => {
  const a = parseArgs(["showcase", "--config", "meridian.showcase.json"]);
  assert.equal(a.config, "meridian.showcase.json");
  assert.deepEqual(a.targets, ["showcase"]);
});

test("--config=<file> form is parsed", () => {
  const a = parseArgs(["showcase", "--config=meridian.showcase.json"]);
  assert.equal(a.config, "meridian.showcase.json");
  assert.deepEqual(a.targets, ["showcase"]);
});
