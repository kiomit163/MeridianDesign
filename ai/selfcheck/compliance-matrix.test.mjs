/**
 * R-17 合规证据门禁：结构存在不能写成合规结论。
 * - 每行必须具备 market/category/role/activity/structure/dataTruth/legal/owner/status。
 * - status 只允许 pending|blocked|accepted-risk；出现 compliant/已合规 即红。
 * - 证据路径必须存在。
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";

const matrix = JSON.parse(readFileSync("compliance/evidence-matrix.json", "utf8"));
const readme = readFileSync("compliance/README.md", "utf8");
const STATUS = new Set(["pending", "blocked", "accepted-risk"]);

test("矩阵字段完整且证据可解析", () => {
  assert.ok(matrix.claims.length >= 6);
  for (const c of matrix.claims) {
    for (const k of ["id", "markets", "categories", "roles", "activity", "structure", "dataTruth", "legal", "status"])
      assert.ok(c[k] !== undefined, `${c.id} 缺 ${k}`);
    assert.ok(c.markets.length && c.categories.length && c.roles.length, `${c.id} 范围为空`);
    assert.equal(typeof c.structure.exists, "boolean");
    for (const p of c.structure.evidence || []) assert.ok(existsSync(p.split("#")[0]), `${c.id} 证据不存在：${p}`);
  }
});

test("状态只能是 pending/blocked/accepted-risk，禁止出现 compliant", () => {
  for (const c of matrix.claims) {
    assert.ok(STATUS.has(c.status), `${c.id} 非法状态 ${c.status}`);
    assert.ok(STATUS.has(c.legal.status), `${c.id} 非法 legal.status ${c.legal.status}`);
  }
  const claimText = JSON.stringify(matrix.claims);
  assert.doesNotMatch(claimText, /"compliant"|已合规|compliant\b/i);
});

test("每个法律结论必须有所有者与说明；未签字保持 pending", () => {
  for (const c of matrix.claims) {
    assert.ok(c.legal.owner, `${c.id} 缺 legal owner`);
    assert.ok(c.legal.note.length >= 10, `${c.id} 缺法律说明`);
    if (c.legal.owner === "UNASSIGNED") assert.ok(["pending", "blocked"].includes(c.legal.status), `${c.id} 无 owner 却非 pending/blocked`);
  }
});

test("市场范围覆盖声明的首发市场", () => {
  const covered = new Set(matrix.claims.flatMap((c) => c.markets));
  for (const m of matrix.markets) assert.ok(covered.has(m), `矩阵未覆盖市场 ${m}`);
});
