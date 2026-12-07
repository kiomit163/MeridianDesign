// 成对比较工具：配对生成、Bradley–Terry 拟合、bootstrap 置信区间。
// 纯函数，无 I/O；CLI 见 tools/taste-judge.mjs。协议在 docs/12-taste-judgement.md §六。

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generatePairs(items, options) {
  const perJudge = (options && options.perJudge) || 20;
  const seed = (options && options.seed) || 1;
  if (!Array.isArray(items) || items.length < 2) throw new Error("至少需要 2 个条目");
  const ids = items.map((x) => x.id);
  if (new Set(ids).size !== ids.length) throw new Error("条目 id 必须唯一");
  const groupOf = new Map(items.map((x) => [x.id, x.group || ""]));
  const anchor = options && options.anchorGroup ? options.anchorGroup : null;
  const rand = mulberry32(seed);
  const all = [];
  for (let i = 0; i < ids.length; i++) {
    for (let j = i + 1; j < ids.length; j++) {
      if (anchor && (groupOf.get(ids[i]) === anchor) === (groupOf.get(ids[j]) === anchor)) continue;
      all.push({ a: ids[i], b: ids[j], same: groupOf.get(ids[i]) === groupOf.get(ids[j]), key: rand() });
    }
  }
  all.sort((x, y) => (x.same === y.same ? x.key - y.key : x.same ? -1 : 1));
  const used = new Map(ids.map((id) => [id, 0]));
  const taken = new Set();
  const picked = [];
  const keyOf = (p) => (p.a < p.b ? p.a + "|" + p.b : p.b + "|" + p.a);
  while (picked.length < perJudge) {
    const pool = all.filter((p) => !taken.has(keyOf(p)));
    if (!pool.length) break;
    pool.sort((x, y) => {
      const ux = used.get(x.a) + used.get(x.b);
      const uy = used.get(y.a) + used.get(y.b);
      if (ux !== uy) return ux - uy;
      if (x.same !== y.same) return x.same ? -1 : 1;
      return x.key - y.key;
    });
    const p = pool[0];
    taken.add(keyOf(p));
    picked.push(p);
    used.set(p.a, used.get(p.a) + 1);
    used.set(p.b, used.get(p.b) + 1);
  }
  return picked.map((p, i) => {
    const flip = rand() < 0.5;
    return { pairId: "p" + String(i + 1).padStart(3, "0"), left: flip ? p.b : p.a, right: flip ? p.a : p.b };
  });
}

export function fitBradleyTerry(rows, options) {
  const maxIter = (options && options.maxIter) || 500;
  const players = [];
  const index = new Map();
  const add = (id) => { if (!index.has(id)) { index.set(id, players.length); players.push(id); } };
  for (const r of rows) { add(r.winner); add(r.loser); }
  const n = players.length;
  if (n < 2) throw new Error("至少需要 2 个不同条目");
  // 每个真实条目与一个固定 θ=1 的虚拟锚点各打一场胜/负（prior 份）。
  // 作用：稀疏或全胜/全败时不发散，强度被先验界住；不改变可识别部分的排序。
  const prior = options && typeof options.prior === "number" ? options.prior : 1;
  const wins = new Array(n).fill(0);
  const games = Array.from({ length: n + 1 }, () => new Array(n + 1).fill(0));
  for (const r of rows) {
    const w = index.get(r.winner);
    const l = index.get(r.loser);
    wins[w] += 1;
    games[w][l] += 1;
    games[l][w] += 1;
  }
  if (prior > 0) {
    for (let i = 0; i < n; i++) {
      wins[i] += prior;
      games[i][n] += 2 * prior;
      games[n][i] += 2 * prior;
    }
  }
  let theta = new Array(n + 1).fill(1);
  for (let it = 0; it < maxIter; it++) {
    const next = new Array(n + 1).fill(1);
    for (let i = 0; i < n; i++) {
      let denom = 0;
      for (let j = 0; j <= n; j++) if (games[i][j]) denom += games[i][j] / (theta[i] + theta[j]);
      next[i] = denom > 0 ? wins[i] / denom : 1;
    }
    const gm = Math.exp(next.slice(0, n).reduce((s, x) => s + Math.log(x), 0) / n);
    for (let i = 0; i < n; i++) next[i] /= gm;
    let delta = 0;
    for (let i = 0; i < n; i++) delta = Math.max(delta, Math.abs(next[i] - theta[i]) / theta[i]);
    theta = next;
    if (delta < 1e-10) break;
  }
  return { players, strengths: theta.slice(0, n).map((x) => Math.log(x)), wins: wins.map((w) => Math.max(0, w - prior)) };
}

export function percentiles(players, strengths) {
  const order = players.map((id, i) => ({ id, s: strengths[i] })).sort((a, b) => a.s - b.s);
  const out = new Map();
  order.forEach((x, i) => out.set(x.id, order.length === 1 ? 50 : (100 * i) / (order.length - 1)));
  return out;
}

export function bootstrap(rows, options) {
  const n = (options && options.n) || 1000;
  const seed = (options && options.seed) || 7;
  const point = fitBradleyTerry(rows);
  const idx = new Map(point.players.map((p, i) => [p, i]));
  const draws = point.players.map(() => []);
  const rand = mulberry32(seed);
  for (let b = 0; b < n; b++) {
    const sample = new Array(rows.length);
    for (let i = 0; i < rows.length; i++) sample[i] = rows[Math.floor(rand() * rows.length)];
    let fit;
    try { fit = fitBradleyTerry(sample); } catch (e) { continue; }
    for (const id of point.players) {
      const j = fit.players.indexOf(id);
      if (j >= 0) draws[idx.get(id)].push(fit.strengths[j]);
    }
  }
  return point.players.map((id, i) => {
    const arr = draws[i].slice().sort((a, b) => a - b);
    return {
      id,
      estimate: point.strengths[i],
      lo: arr.length ? arr[Math.floor(0.025 * (arr.length - 1))] : null,
      hi: arr.length ? arr[Math.floor(0.975 * (arr.length - 1))] : null,
      n: arr.length,
    };
  });
}

export function summarize(rows, options) {
  const boot = bootstrap(rows, options);
  const wins = new Map();
  const losses = new Map();
  for (const r of rows) {
    wins.set(r.winner, (wins.get(r.winner) || 0) + 1);
    losses.set(r.loser, (losses.get(r.loser) || 0) + 1);
  }
  const pct = percentiles(boot.map((x) => x.id), boot.map((x) => x.estimate));
  return boot.map((x) => ({
    id: x.id,
    wins: wins.get(x.id) || 0,
    losses: losses.get(x.id) || 0,
    strength: x.estimate,
    lo: x.lo,
    hi: x.hi,
    percentile: pct.get(x.id),
  })).sort((a, b) => b.strength - a.strength);
}