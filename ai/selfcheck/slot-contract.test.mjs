/**
 * 组件契约门禁（R-07 / R-11）：data-slot 与 data-state 是机器挂点，不是装饰。
 * 静态检查覆盖：关键组件、封闭状态枚举、Price 必填 market+locale。
 * 运行时状态迁移由 runtime-behavior.mjs 覆盖。
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const PAGES = [
  "design-system.html",
];
const read = (p) => readFileSync(p, "utf8");
const html = Object.fromEntries(PAGES.map((p) => [p, read(p)]));
const all = Object.values(html).join("\n");

const REQUIRED = ["button", "input", "dialog", "drawer", "table", "price"];
const MUTATION = ["idle", "pending", "optimistic", "confirmed", "failed", "rolledback"];
const PERMISSION = ["no-access", "deleted-elsewhere", "partial", "session-expired"];
const AI = ["generating", "complete", "adopted", "rejected", "failed"];
const OVERLAY = ["open", "closed"];
const ALLOWED = new Set([...MUTATION, ...PERMISSION, ...AI, ...OVERLAY]);

test("关键组件的 data-slot 至少各有一个消费者", () => {
  for (const slot of REQUIRED)
    assert.match(all, new RegExp(`data-slot="${slot}"`), `缺少 data-slot="${slot}" 的消费者`);
});

test("签署页都接入了 data-slot（不再为 0）", () => {
  for (const [p, s] of Object.entries(html))
    assert.ok((s.match(/data-slot="/g) || []).length > 0, `${p} 没有 data-slot`);
});

test("Price 挂点必须同时声明 market 与 locale（缺一即失败）", () => {
  const tags = all.match(/<[^>]*data-slot="price"[^>]*>/g) || [];
  assert.ok(tags.length >= 1, `Price 挂点缺失：${tags.length}`);
  for (const tag of tags) {
    assert.match(tag, /data-market="[a-z]{2}-[A-Z]{2}"/, `Price 缺 market：${tag.slice(0, 120)}`);
    assert.match(tag, /data-locale="[a-z]{2}(-[A-Z]{2})?"/, `Price 缺 locale：${tag.slice(0, 120)}`);
  }
});

test("data-state 只能取封闭枚举（mutation / permission / overlay）", () => {
  const values = [...all.matchAll(/data-state="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(values.length > 0, "全仓没有 data-state");
  for (const v of values) assert.ok(ALLOWED.has(v), `自造 data-state="${v}"`);
});

test("dialog / drawer 只允许 open|closed", () => {
  for (const slot of ["dialog", "drawer"]) {
    const tags = all.match(new RegExp(`<[^>]*data-slot="${slot}"[^>]*>`, "g")) || [];
    for (const tag of tags) {
      const m = /data-state="([^"]+)"/.exec(tag);
      assert.ok(m, `${slot} 缺 data-state`);
      assert.ok(OVERLAY.includes(m[1]), `${slot} 非法状态 ${m[1]}`);
    }
  }
});

test("mutation 六态有可执行消费者（data-state-demo + 六按钮）", () => {
  const demo = html["design-system.html"];
  assert.match(demo, /data-state-demo/);
  for (const s of MUTATION) assert.match(demo, new RegExp(`data-set-state="${s}"`), `缺少 ${s} 演示按钮`);
  assert.match(demo, /data-state-demo[^>]*>[\s\S]{0,2000}?role="status" aria-live="polite"/);
});

test("permission 四态与 AI 五态也有可执行消费者", () => {
  const demo = html["design-system.html"];
  for (const s of PERMISSION) assert.match(demo, new RegExp(`data-set-state="${s}"`), `缺少 permission ${s}`);
  for (const s of AI) assert.match(demo, new RegExp(`data-set-state="${s}"`), `缺少 AI ${s}`);
  assert.match(demo, /data-state-kind="permission"/);
  assert.match(demo, /data-state-kind="ai"/);
});
