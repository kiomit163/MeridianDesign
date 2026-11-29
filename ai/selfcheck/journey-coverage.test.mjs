/**
 * R-14 旅程覆盖门禁：矩阵可以“没做完”，但不能把未做写成已做。
 * - 每条旅程必须覆盖全部状态维度。
 * - verified 必须 owner 已分配且证据文件存在。
 * - partial/unresolved 也可有证据，但证据必须可解析。
 * - 上游报告 §九 缺失时必须显式记录，不能假装逐行核对过。
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";

const doc = JSON.parse(readFileSync("journeys/coverage.json", "utf8"));
const STATUS = new Set(["verified", "partial", "unresolved", "not-applicable"]);

test("每条旅程覆盖全部状态维度且状态值合法", () => {
  assert.ok(doc.journeys.length >= 8);
  for (const j of doc.journeys) {
    for (const s of doc.states) {
      assert.ok(s in j.states, `${j.id} 缺状态 ${s}`);
      assert.ok(STATUS.has(j.states[s]), `${j.id}.${s} 非法状态 ${j.states[s]}`);
    }
    assert.ok(j.markets.length && j.devices.length, `${j.id} 缺市场/设备`);
  }
});

test("verified 必须 owner 已分配且证据存在", () => {
  for (const j of doc.journeys) {
    for (const [state, status] of Object.entries(j.states)) {
      if (status !== "verified") continue;
      assert.notEqual(j.owner, "UNASSIGNED", `${j.id}.${state} verified 但无 owner`);
      assert.ok(j.evidence.length > 0, `${j.id}.${state} verified 但无证据`);
    }
  }
});

test("所有声明的证据路径可解析", () => {
  for (const j of doc.journeys)
    for (const p of j.evidence) assert.ok(existsSync(p), `${j.id} 证据不存在：${p}`);
});

test("上游报告不可用时必须显式声明证据缺口", () => {
  assert.equal(doc.source.reportAvailable, false);
  assert.match(doc.source.note, /不在本机|缺失|无法核对/);
  assert.ok(doc.journeys.some((j) => Object.values(j.states).includes("unresolved")), "至少应保留 unresolved，不能全绿");
});

test("未分配 owner 的旅程不得出现“全部 verified”", () => {
  for (const j of doc.journeys) {
    if (j.owner !== "UNASSIGNED") continue;
    assert.ok(Object.values(j.states).some((s) => s !== "verified"), `${j.id} 无 owner 却全 verified`);
  }
});
