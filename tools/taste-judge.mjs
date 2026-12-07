#!/usr/bin/env node
// 成对比较 CLI：生成本地配对，或把 judge.jsonl 拟合成分位报告。
// 用法：
//   node tools/taste-judge.mjs pairs manifest.json --per-judge 20 --seed 1 --out pairs.json
//   node tools/taste-judge.mjs analyze judge.jsonl --out report.md
import { readFileSync, writeFileSync } from "node:fs";
import { generatePairs, summarize } from "../ai/lib/taste-judge.mjs";

const argv = process.argv.slice(2);
const cmd = argv[0];
const file = argv[1];
const flag = (name, fallback) => {
  const i = argv.indexOf("--" + name);
  return i >= 0 && argv[i + 1] ? argv[i + 1] : fallback;
};
if (!cmd || !file) {
  console.error("用法：pairs <manifest.json> | analyze <judge.jsonl>");
  process.exit(2);
}

if (cmd === "pairs") {
  const manifest = JSON.parse(readFileSync(file, "utf8"));
  let items = manifest.items || manifest;
  const exclude = (flag("exclude", "") || "").split(",").filter(Boolean);
  if (exclude.length) items = items.filter((x) => !exclude.includes(x.id));
  const keyFile = flag("key", "");
  if (keyFile) {
    const key = JSON.parse(readFileSync(keyFile, "utf8"));
    const idToLabel = new Map(Object.entries(key).map(([label, id]) => [id, label]));
    items = items.map((x) => ({ id: idToLabel.get(x.id), group: x.group })).filter((x) => x.id);
  }
  const pairs = generatePairs(items, {
    perJudge: Number(flag("per-judge", "20")),
    seed: Number(flag("seed", "1")),
    anchorGroup: flag("anchor", "") || undefined,
  });
  const out = flag("out", "pairs.json");
  writeFileSync(out, JSON.stringify({ generatedAt: new Date().toISOString(), pairs }, null, 2));
  console.log("pairs: " + pairs.length + " → " + out);
} else if (cmd === "analyze") {
  const mapFile = flag("map", "");
  const key = mapFile ? JSON.parse(readFileSync(mapFile, "utf8")) : null;
  const rows = readFileSync(file, "utf8").split(/\r?\n/).filter(Boolean).map((line) => {
    const r = JSON.parse(line);
    if (key) { r.left = key[r.left] || r.left; r.right = key[r.right] || r.right; }
    return r;
  });
  const mapped = rows.map((r) => {
    if (r.winner !== "left" && r.winner !== "right") throw new Error("winner 必须是 left 或 right：" + r.pairId);
    return r.winner === "left" ? { winner: r.left, loser: r.right } : { winner: r.right, loser: r.left };
  });
  const summary = summarize(mapped, { n: Number(flag("bootstrap", "1000")) });
  const isRepo = (id) => String(id).startsWith("repo/");
  let rw = 0, rg = 0;
  for (const r of mapped) { const a = isRepo(r.winner), b = isRepo(r.loser); if (a !== b) { rg += 1; if (a) rw += 1; } }
  const lines = ["# 成对比较结果", "", "对数：" + mapped.length, ""];
  if (rg) lines.push("本仓 vs 参照：" + rw + "/" + rg + " = " + Math.round(100 * rw / rg) + "%", "");
  lines.push("| 条目 | 胜-负 | 强度(log) | 分位 | 95% CI |", "|---|---|---|---|---|");
  for (const x of summary) {
    const ci = x.lo === null ? "n/a" : x.lo.toFixed(3) + " – " + x.hi.toFixed(3);
    const width = x.lo === null || x.hi === null ? null : x.hi - x.lo;
    const mark = width !== null && width > 8 ? "（区间退化：样本不足）" : "";
    lines.push("| " + x.id + " | " + x.wins + "-" + x.losses + " | " + x.strength.toFixed(3) + " | " + x.percentile.toFixed(0) + " | " + ci + mark + " |");
  }
  if (mapped.length < 30) lines.push("", "> 对数 <30：只报区间，不判死（docs/12-taste-judgement.md §6.5）。");
  const out = flag("out", "report.md");
  writeFileSync(out, lines.join("\n") + "\n");
  console.log("analyze: " + mapped.length + " rows → " + out);
} else if (cmd === "ident") {
  const key = JSON.parse(readFileSync(flag("key", "_audit/taste-judge/key.json"), "utf8"));
  const manifest = JSON.parse(readFileSync(flag("manifest", "_audit/taste-judge/manifest.json"), "utf8"));
  const groupOf = new Map(manifest.items.map((x) => [x.id, x.group]));
  const catOf = (id, group) => (id === "repo/admin" ? "admin" : group === "G3" ? "fashion" : group === "G2" ? "editorial" : "home");
  const rows = readFileSync(file, "utf8").split(/\r?\n/).filter(Boolean).map((line) => JSON.parse(line));
  const by = new Map();
  let n = 0, hit = 0;
  for (const r of rows) {
    const id = key[r.label];
    if (!id) continue;
    const cat = catOf(id, groupOf.get(id));
    const b = by.get(cat) || { n: 0, hit: 0 };
    b.n += 1; n += 1;
    if (r.guess === cat) { b.hit += 1; hit += 1; }
    by.set(cat, b);
  }
  const lines = ["# 场景识别", "", "总体：" + (n ? Math.round(100 * hit / n) : 0) + "%（" + hit + "/" + n + "）", "", "| 场景 | 正确/总数 | 准确率 |", "|---|---|---|"];
  for (const [cat, b] of by) lines.push("| " + cat + " | " + b.hit + "/" + b.n + " | " + Math.round(100 * b.hit / b.n) + "% |");
  const out = flag("out", "ident-report.md");
  writeFileSync(out, lines.join("\n") + "\n");
  console.log("ident: " + n + " rows → " + out);
} else {
  console.error("未知子命令：" + cmd);
  process.exit(2);
}