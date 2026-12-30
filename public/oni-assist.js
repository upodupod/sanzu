// 補助: 何が取れて、どの役に近づくか
import { KIND, bits, hits, month, nameOf, road, worth, yaku } from "./oni-core.js";
export const SHORT = { goko: "五光", shiko: "四光", ame: "雨四光", sanko: "三光", niko: "二光", sake8: "花見酒", sake28: "月見酒", sake0: "鶴見酒", sake40: "雨見酒", sake44: "鳳見酒", aka: "赤短", ao: "青短", kusa: "草短", isc: "猪鹿蝶", tane: "タネ", tan: "タン", kasu: "カス" };
export const nm = (q) => SHORT[q.k] || q.n;
// 札を取ったとき、近づく役。強い順
export function closer(G, i, L) {
  const p = G.p[i], a = road(G, i), save = p.cap, y0 = yaku(p); p.cap = [...p.cap, ...L]; const b = road(G, i), y1 = yaku(p); p.cap = save; const out = [];
  b.forEach((q, n) => { const o = a[n]; if (q.dead || o.done) { if (q.done && q.count !== undefined && q.count > o.count) out.push({ k: q.k, n: nm(q), left: 0, more: true, v: 0.5 }); return; } if (q.left < o.left) { if (!q.left && !q.done) return; if (q.count !== undefined && q.left > 2) return; if (q.k === "shiko" || q.k === "goko" || q.k === "ame") { if (q.left > 1) return; } out.push({ k: q.k, n: nm(q), left: q.left, done: q.done, v: (q.pts + 1) / (1 + q.left * 1.5) + (q.done ? 50 : 0) }); } });
  if (b.find((q) => q.k === "goko")?.done) return [{ k: "goko", n: "五光", left: 0, done: true, v: 99 }]; return Object.assign(out.sort((x, y) => y.v - x.v), { up: y1.sum - y0.sum });
}
export function options(G, c, i = 0) { const h = hits(G, c, i, true); if (!h.length) return []; const all = h.length === 3 || (h.length === 2 && G.p[i].ch.has("nekoso")); return all ? [{ f: h[0], L: [c, ...h] }] : h.map((f) => ({ f, L: [c, f] })); }
// もうすぐの役
export function near(G, i, n = 3) { return road(G, i).filter((q) => !q.done && !q.dead && q.left && !q.k.startsWith("tsuki") && (q.count !== undefined ? q.left <= Math.min(4, q.need - 1) : q.have.length > 0) && !((q.k === "shiko" || q.k === "goko" || q.k === "ame") && q.left > 1)).concat(road(G, i).filter((q) => q.k.startsWith("tsuki") && !q.dead && !q.done && q.left <= 1)).map((q) => ({ ...q, v: (q.pts + 2) / (1 + q.left * q.left * 0.9) })).sort((a, b) => a.left - b.left || b.v - a.v).slice(0, n); }
// 札の説明: その札が入る役
export function about(c, p) { const R = []; const k = KIND[c]; if (k === 8) R.push(c === 40 ? "雨四光・五光" : "三光・四光・五光"); if (c === 8 || c === 32) R.push("花見酒"); if (c === 28 || c === 32) R.push("月見酒"); if ([1, 5, 9].includes(c)) R.push("赤短"); if ([21, 33, 37].includes(c)) R.push("青短"); if ([24, 36, 20].includes(c)) R.push("猪鹿蝶"); if (k === 4) R.push("タネ"); if (k === 2) R.push("タン"); if (k === 1) R.push("カス"); return R; }
