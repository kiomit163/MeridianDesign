import { test } from "node:test";
import assert from "node:assert/strict";
import { generatePairs, fitBradleyTerry, bootstrap, percentiles, summarize } from "../lib/taste-judge.mjs";

const ITEMS = [
  { id: "repo/home", group: "repo" },
  { id: "repo/pdp", group: "repo" },
  { id: "ref/a", group: "ref" },
  { id: "ref/b", group: "ref" },
  { id: "ref/c", group: "ref" },
  { id: "ref/d", group: "ref" },
];

const rep = (w, l, k) => Array.from({ length: k }, () => ({ winner: w, loser: l }));

test("配对：同种子确定、无自配、无重复", () => {
  const a = generatePairs(ITEMS, { perJudge: 8, seed: 42 });
  const b = generatePairs(ITEMS, { perJudge: 8, seed: 42 });
  const c = generatePairs(ITEMS, { perJudge: 8, seed: 43 });
  assert.deepEqual(a, b);
  assert.notDeepEqual(a, c);
  assert.equal(a.length, 8);
  const seen = new Set();
  for (const p of a) {
    assert.notEqual(p.left, p.right);
    const k = p.left < p.right ? p.left + "|" + p.right : p.right + "|" + p.left;
    assert.ok(!seen.has(k), "重复配对：" + k);
    seen.add(k);
    assert.ok(ITEMS.some((x) => x.id === p.left));
    assert.ok(ITEMS.some((x) => x.id === p.right));
  }
});

test("配对：条目不足时报错", () => {
  assert.throws(() => generatePairs([{ id: "a" }], { perJudge: 3 }), /至少需要 2 个条目/);
  assert.throws(() => generatePairs([{ id: "a" }, { id: "a" }], { perJudge: 3 }), /id 必须唯一/);
});

test("配对：锚定模式每对恰有一侧来自锚组", () => {
  const pairs = generatePairs(ITEMS, { perJudge: 4, seed: 9, anchorGroup: "repo" });
  assert.equal(pairs.length, 4);
  for (const p of pairs) {
    const a = p.left.startsWith("repo/");
    const b = p.right.startsWith("repo/");
    assert.notEqual(a, b, "两侧同为锚组或同为非锚组：" + p.left + " / " + p.right);
  }
});

test("BT：顺序可还原", () => {
  const rows = [...rep("A", "B", 9), ...rep("B", "C", 9), ...rep("A", "C", 5)];
  const fit = fitBradleyTerry(rows);
  const s = new Map(fit.players.map((id, i) => [id, fit.strengths[i]]));
  assert.ok(s.get("A") > s.get("B"));
  assert.ok(s.get("B") > s.get("C"));
});

test("BT：全败条目仍有有限强度", () => {
  const rows = [...rep("A", "C", 5), ...rep("B", "C", 5)];
  const fit = fitBradleyTerry(rows);
  for (const x of fit.strengths) assert.ok(Number.isFinite(x));
});

test("bootstrap：区间有序且有限", () => {
  const rows = [...rep("A", "B", 7), ...rep("A", "C", 6), ...rep("B", "C", 6)];
  const out = bootstrap(rows, { n: 200, seed: 3 });
  assert.equal(out.length, 3);
  for (const x of out) {
    assert.ok(Number.isFinite(x.estimate));
    assert.ok(x.n > 0);
    assert.ok(x.lo <= x.hi);
  }
});

test("分位在 0–100 且互不相同", () => {
  const pct = percentiles(["A", "B", "C"], [1, 0, -1]);
  assert.equal(pct.get("A"), 100);
  assert.equal(pct.get("C"), 0);
  assert.equal(new Set([...pct.values()]).size, 3);
});

test("summarize：胜负计数与排序", () => {
  const rows = [...rep("A", "B", 4), ...rep("B", "C", 4)];
  const s = summarize(rows, { n: 100 });
  assert.equal(s[0].id, "A");
  assert.equal(s.find((x) => x.id === "A").wins, 4);
  assert.equal(s.find((x) => x.id === "C").losses, 4);
  for (const x of s) assert.ok(x.percentile >= 0 && x.percentile <= 100);
});