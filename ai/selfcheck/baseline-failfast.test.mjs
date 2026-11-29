/**
 * R-01 门禁契约：baseline 缺失/损坏必须 fail-fast，不得静默降级为 null。
 * `--no-baseline` 只能带审批标记执行，否则拒绝运行。
 */
import { test, after } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const run = (args, env = {}) => {
  const r = spawnSync(process.execPath, ["ai/validate.mjs", ...args], {
    encoding: "utf8", env: { ...process.env, ...env },
  });
  return { code: r.status, out: r.stdout ?? "", err: r.stderr ?? "" };
};

const dir = mkdtempSync(join(tmpdir(), "meridian-baseline-"));
const clean = ["ai/lib", "--only=R99"];

after(() => rmSync(dir, { recursive: true, force: true }));

test("显式 --baseline 指向不存在的文件：退出 1 且点名 baseline 缺失", () => {
  const r = run([...clean, "--baseline", join(dir, "missing.json")]);
  assert.equal(r.code, 1);
  assert.match(r.err, /baseline 缺失/);
  assert.match(r.err, /missing\.json/);
});

test("baseline JSON 损坏：退出 1 且报告文件名与解析错误", () => {
  const bad = join(dir, "broken.json");
  writeFileSync(bad, "{ not json");
  const r = run([...clean, "--baseline", bad]);
  assert.equal(r.code, 1);
  assert.match(r.err, /baseline 格式错误/);
  assert.match(r.err, /broken\.json/);
});

test("baseline 顶层不是对象：退出 1", () => {
  const bad = join(dir, "array.json");
  writeFileSync(bad, "[]");
  const r = run([...clean, "--baseline", bad]);
  assert.equal(r.code, 1);
  assert.match(r.err, /顶层必须是对象/);
});

test("baseline 值不是非负整数：退出 1", () => {
  const bad = join(dir, "shape.json");
  writeFileSync(bad, JSON.stringify({ "a.css|R18": "many" }));
  const r = run([...clean, "--baseline", bad]);
  assert.equal(r.code, 1);
  assert.match(r.err, /必须是非负整数/);
});

test("--no-baseline 无审批标记：拒绝执行", () => {
  const r = run([...clean, "--no-baseline"]);
  assert.equal(r.code, 1);
  assert.match(r.err, /MERIDIAN_BASELINE_APPROVED/);
});

test("--no-baseline 带审批标记：执行并在 stderr 留痕", () => {
  const r = run([...clean, "--no-baseline"], { MERIDIAN_BASELINE_APPROVED: "test-approval" });
  assert.equal(r.code, 0);
  assert.match(r.err, /已按审批关闭：test-approval/);
});

test("存在的合法 baseline：正常执行", () => {
  const good = join(dir, "good.json");
  writeFileSync(good, JSON.stringify({ "_readme": "x" }));
  const r = run([...clean, "--baseline", good]);
  assert.equal(r.code, 0);
});
