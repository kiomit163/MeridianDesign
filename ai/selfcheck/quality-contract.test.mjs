/**
 * 组件质量合同门禁（R-13）：87+ specimen 不再以“存在展示”视为完成。
 * 规则：
 *  - design-system 的每个 demo id 必须有条目；新增 specimen 未登记即红。
 *  - status=complete 必须带状态/键盘/内容/变体/主题-locale-断点，且至少一个非 specimen 证据。
 *  - incomplete 必须写原因；抽查 10 个可追溯。
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync("design-system.html", "utf8");
const ids = [...html.matchAll(/<div class="demo[^"]*" id="c(\d+)"/g)].map((m) => "c" + m[1]);
const doc = JSON.parse(readFileSync("components/component-quality.json", "utf8"));
const entries = doc.components;
const STATUS = new Set(["complete", "partial", "incomplete"]);

test("每个 design-system specimen 都在质量合同里登记", () => {
  assert.ok(ids.length >= 87, `specimen 数量异常：${ids.length}`);
  assert.equal(new Set(ids).size, ids.length, "design-system 存在重复 demo id");
  const missing = ids.filter((id) => !entries[id]);
  assert.deepEqual(missing, [], `未登记的 specimen：${missing.join(", ")}`);
  const extra = Object.keys(entries).filter((id) => !ids.includes(id));
  assert.deepEqual(extra, [], `合同里有不存在的 specimen：${extra.join(", ")}`);
});

test("状态只能是 complete|partial|incomplete，未完成必须写原因", () => {
  for (const [id, e] of Object.entries(entries)) {
    assert.ok(STATUS.has(e.status), `${id} 非法 status=${e.status}`);
    if (e.status !== "complete") assert.ok(e.reason && e.reason.length >= 8, `${id} 未写 incomplete 原因`);
  }
});

test("complete 条目具备状态/键盘/内容/变体/主题-locale-断点与非 specimen 证据", () => {
  for (const [id, e] of Object.entries(entries)) {
    if (e.status !== "complete") continue;
    for (const key of ["states", "keyboard", "content", "variants"])
      assert.ok(Array.isArray(e[key]) && e[key].length > 0, `${id} 缺 ${key}`);
    assert.ok(e.coverage?.themes?.includes("light") && e.coverage?.themes?.includes("dark"), `${id} 缺双主题覆盖`);
    assert.ok((e.coverage?.locales?.length || 0) >= 2, `${id} locale 覆盖不足`);
    assert.ok(e.coverage?.breakpoints?.includes(375) && e.coverage?.breakpoints?.includes(1440), `${id} 断点覆盖不足`);
    assert.ok(Array.isArray(e.evidence) && e.evidence.includes(`design-system.html#${id}`), `${id} 缺 specimen 证据`);
    assert.ok(e.evidence.some((p) => p.startsWith("ai/")), `${id} 只有展示证据，不能算 complete（需要门禁/行为/测试证据）`);
  }
});

test("抽查：至少 10 个 complete，且都可由 specimen + 门禁追溯", () => {
  const complete = Object.entries(entries).filter(([, e]) => e.status === "complete");
  assert.ok(complete.length >= 10, `complete 条目不足：${complete.length}`);
  for (const [id, e] of complete) {
    assert.ok(entries[id].evidence.includes(`design-system.html#${id}`), `${id} 抽查失败`);
  }
  assert.ok(doc.audit?.sampled?.length >= 10, "audit.sampled 少于 10");
});

test("契约文档点名的核心组件必须有 complete 样本", () => {
  for (const id of ["c01", "c07", "c25", "c30", "c32", "c38", "c39", "c49", "c66"])
    assert.equal(entries[id].status, "complete", `${id}（${entries[id].name}）未完成质量合同`);
});
