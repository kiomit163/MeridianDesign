#!/usr/bin/env node
// 本地盲测面板：只绑 127.0.0.1。阶段一配对，阶段二场景识别。
// node tools/taste-judge-serve.mjs --pairs ... --key ... --shots ... --manifest ... --judge j1 --port 8791
import { createServer } from "node:http";
import { readFileSync, appendFileSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const flag = (name, fallback) => { const i = argv.indexOf("--" + name); return i >= 0 && argv[i + 1] ? argv[i + 1] : fallback; };
const PAIRS = flag("pairs", "_audit/taste-judge/pairs/j1.json");
const KEY = flag("key", "_audit/taste-judge/key.json");
const SHOTS = flag("shots", "_audit/taste-judge/shots");
const MANIFEST = flag("manifest", "_audit/taste-judge/manifest.json");
const JUDGE = flag("judge", "j1");
const PORT = Number(flag("port", "8791"));
const OUT = flag("out", "_audit/taste-judge/judge-" + JUDGE + ".jsonl");
const OUT_IDENT = flag("out-ident", "_audit/taste-judge/ident-" + JUDGE + ".jsonl");

const sets = JSON.parse(readFileSync(PAIRS, "utf8"));
const key = JSON.parse(readFileSync(KEY, "utf8"));
const manifest = JSON.parse(readFileSync(MANIFEST, "utf8"));
const pairs = sets.pairs || sets;
const groupOf = new Map(manifest.items.map((x) => [x.id, x.group]));
const labels = Object.keys(key).slice().sort();
const html = readFileSync(join(HERE, "taste-judge-panel.html"));
if (!existsSync(OUT)) writeFileSync(OUT, "");
if (!existsSync(OUT_IDENT)) writeFileSync(OUT_IDENT, "");

const GUESSES = new Set(["home", "fashion", "editorial", "admin"]);
const send = (res, code, type, body) => { res.writeHead(code, { "content-type": type, "cache-control": "no-store" }); res.end(body); };
const json = (res, code, obj) => send(res, code, "application/json; charset=utf-8", JSON.stringify(obj));
const readBody = (req, done) => { let b = ""; req.on("data", (c) => { b += c; }); req.on("end", () => done(b)); };

const seenPairs = new Set();
if (existsSync(OUT)) {
  for (const line of readFileSync(OUT, "utf8").split(/\r?\n/)) {
    if (!line) continue;
    try { const v = JSON.parse(line); if (v.pairId) seenPairs.add(v.pairId); } catch (e) {}
  }
}
const seenLabels = new Set();
if (existsSync(OUT_IDENT)) {
  for (const line of readFileSync(OUT_IDENT, "utf8").split(/\r?\n/)) {
    if (!line) continue;
    try { const v = JSON.parse(line); if (v.label) seenLabels.add(v.label); } catch (e) {}
  }
}
const server = createServer((req, res) => {
  const url = new URL(req.url, "http://127.0.0.1");
  if (req.method === "GET" && url.pathname === "/") return send(res, 200, "text/html; charset=utf-8", html);
  if (req.method === "GET" && url.pathname === "/data") return json(res, 200, { judge: JUDGE, pairs });
  if (req.method === "GET" && url.pathname === "/items") return json(res, 200, { labels });
  if (req.method === "GET" && url.pathname.startsWith("/img/")) {
    const label = decodeURIComponent(url.pathname.slice(5));
    const id = key[label];
    if (!id) return send(res, 404, "text/plain", "unknown label");
    const file = join(SHOTS, id.replace("/", "--") + ".png");
    if (!existsSync(file)) return send(res, 404, "text/plain", "missing image");
    return send(res, 200, "image/png", readFileSync(file));
  }
  if (req.method === "POST" && url.pathname === "/vote") {
    return readBody(req, (body) => {
      let v; try { v = JSON.parse(body); } catch (e) { return json(res, 400, { ok: false, error: "bad json" }); }
      if (!v || !v.pairId || (v.winner !== "left" && v.winner !== "right")) return json(res, 400, { ok: false, error: "bad vote" });
      if (seenPairs.has(v.pairId)) return json(res, 409, { ok: false, error: "duplicate pair" });
      seenPairs.add(v.pairId);
      appendFileSync(OUT, JSON.stringify({ pairId: v.pairId, left: v.left, right: v.right, winner: v.winner, judgeId: JUDGE, ts: new Date().toISOString() }) + "\n");
      json(res, 200, { ok: true });
    });
  }
  if (req.method === "POST" && url.pathname === "/ident") {
    return readBody(req, (body) => {
      let v; try { v = JSON.parse(body); } catch (e) { return json(res, 400, { ok: false, error: "bad json" }); }
      if (!v || !key[v.label] || !GUESSES.has(v.guess)) return json(res, 400, { ok: false, error: "bad ident" });
      if (seenLabels.has(v.label)) return json(res, 409, { ok: false, error: "duplicate ident" });
      seenLabels.add(v.label);
      appendFileSync(OUT_IDENT, JSON.stringify({ label: v.label, guess: v.guess, group: groupOf.get(key[v.label]) || null, judgeId: JUDGE, ts: new Date().toISOString() }) + "\n");
      json(res, 200, { ok: true });
    });
  }
  send(res, 404, "text/plain", "not found");
});
server.listen(PORT, "127.0.0.1", () => {
  console.log("panel: http://127.0.0.1:" + PORT + "/?set=" + JUDGE);
  console.log("out: " + OUT + " · ident: " + OUT_IDENT + " · pairs: " + pairs.length + " · items: " + labels.length);
});