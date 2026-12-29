// 喧嘩札のCPU。相手の手札の色と気から、来そうな手をならべ、どれを出しても損しない混ぜ方をさがす
import { Bout, CARDS, LEADER, KIMAX, TAME, axis, fit } from "../public/kenka-core.js";
export const WIT = [{ wild: 0.85, blur: 16, slow: [1.2, 2.4] }, { wild: 0.5, blur: 8, slow: [0.9, 2] }, { wild: 0, blur: 0, slow: [0.7, 1.5] }];
const worth = (x, d) => { const left = Math.max(2, 9 - d.turn); return x.hp * (1 + 6 / Math.max(5, x.hp)) - (x.hp <= 0 ? 60 : 0) + Math.min(x.ki, KIMAX) * 2.6 - Math.max(0, x.ki - 5) * 1.2 + x.st * (x.cls === "oni" ? 2.4 : 1.8) * Math.min(1, left / 5) - x.po * Math.min(left, 6) * 0.95 + x.ar * 0.75 + x.nx * 0.62 + (x.cls === "kitsune" ? x.ren * 1.8 : 0) + x.ult * 0.9 + OWN(x, left); };
// あとの8人の仕組みの値うち。偽物、締め(される側が損)、目、水、拍、変化
const OWN = (x, left) => (x.ni ? 3.4 * Math.min(1, left / 3) * x.ni ** 0.8 : 0) - x.sm * Math.min(left, 5) * 0.42 + x.ey * Math.min(left, 6) * 0.95 + (x.cls === "kapa" ? Math.min(x.ki, KIMAX) * 0.7 : 0) + (x.cls === "biwa" ? [0, 1.2, 2.8][x.bt] : 0) + x.hn * 1.9;
export const value = (d, i) => worth(d.sd[i], d) - worth(d.sd[1 - i], d);
const copy = (d) => { const c = Object.create(Bout.prototype); return Object.assign(c, d, { r: () => 0.5, sd: d.sd.map((x) => ({ ...x, hand: [...x.hand], deck: [], disc: [] })) }); };
// 相手が出しそうな手。手札の色だけを見て、数は気と戦の進みから見積もる
function guess(d, i) {
  const o = d.sd[1 - i], n = d.n, L = ["tame"]; if (o.ult >= d.need[1 - i]) L.push("ult"); const seen = {}, k = Math.min(o.ki, 3), up = Math.min(5, n - 1) * 1.1;
  for (const c of o.hand) { const t = CARDS[c.id].t; if (seen[t]) continue; seen[t] = 1; if (t === "a") { L.push({ t: "a", n: 6 + up, cost: 0, ops: [] }); if (k > 0) L.push({ t: "a", n: 9 + up, cost: 1, ops: [] }); if (k > 1) L.push({ t: "a", n: 16 + up * 1.4, cost: 2, ops: [] }); if (k > 2) L.push({ t: "a", n: 24 + up * 2, cost: 3, ops: [] }); } if (t === "d") { L.push({ t: "d", n: 8 + up, cost: 0, ops: [] }); if (n > 1) L.push({ t: "d", n: 15 + up, cost: Math.min(1, k), ops: [] }); } if (t === "c") L.push({ t: "c", n: 0, cost: 0, ops: [["ki", 2, ""], ["st", 1, ""]] }); } return L;
}
export function think(d, i, r, wit) {
  const x = d.sd[i], mine = ["tame", ...(x.ult >= d.need[i] ? ["ult"] : []), ...x.hand.filter((c) => CARDS[c.id].cost <= x.ki).map((c) => c.u)], foe = guess(d, i); if (r() < wit.wild) { const z = r(), t = z < 0.58 ? "a" : z < 0.86 ? "d" : "c", L = x.hand.filter((c) => CARDS[c.id].t === t && CARDS[c.id].cost <= x.ki); return L.length ? L[Math.floor(r() * L.length)].u : t === "c" ? "tame" : mine[Math.floor(r() * mine.length)]; } // 弱いほど、色だけ決めて深く考えずに出す
  const M = mine.map((a) => foe.map((b) => { const c = copy(d), w = c.what.bind(c); c.what = (j, q) => (typeof q === "object" ? { ...q } : w(j, q)); const A = i ? [b, a] : [a, b]; c.clash(A); const card = typeof a === "number" && CARDS[x.hand.find((q) => q.u === a).id]; return value(c, i) + (r() - 0.5) * wit.blur - (card && card.ops.some(([k]) => k === "x") ? 3 : 0) - (a === "ult" ? 2 : 0); }));
  // 後悔をならす方法で、両者のつりあう混ぜ方を求める
  const n = mine.length, m = foe.length, ra = Array(n).fill(0), rb = Array(m).fill(0), sum = Array(n).fill(0), mixd = (R) => { const p = R.map((v) => Math.max(0, v)), s = p.reduce((a, b) => a + b, 0); return s ? p.map((v) => v / s) : R.map(() => 1 / R.length); };
  for (let t = 0; t < 260; t++) { const p = mixd(ra), q = mixd(rb), ea = M.map((row) => row.reduce((a, v, j) => a + v * q[j], 0)), eb = foe.map((_, j) => -p.reduce((a, v, k) => a + v * M[k][j], 0)), va = p.reduce((a, v, k) => a + v * ea[k], 0), vb = q.reduce((a, v, j) => a + v * eb[j], 0); for (let k = 0; k < n; k++) { ra[k] += ea[k] - va; if (t > 60) sum[k] += p[k]; } for (let j = 0; j < m; j++) rb[j] += eb[j] - vb; }
  const top = Math.max(...sum), P = sum.map((v) => (v < top * 0.08 ? 0 : v)); let z = r() * P.reduce((a, b) => a + b, 0); return mine[Math.max(0, P.findIndex((v) => (z -= v) <= 0))];
}
const RANK = { "": 0, s: 2, n: 3, r: 5.5, g: 9 };
export const taste = (D, id, cls) => { const c = CARDS[id], f = fit(D, id, cls); return RANK[c.r] + (c.cls === cls ? 1 : 0) + (f ? Math.min(3, f[1]) * 0.8 : 0) + (axis(id, cls).length && !f && c.cls === "-" ? -0.8 : 0); };
export const kenka = {
  drive(dt) {
    this.pl.forEach((p, i) => {
      if (!this.seats[i].cpu) return; const top = (L) => L.map((v, n) => [v + this.r(), n]).sort((a, b) => b[0] - a[0]).map((q) => q[1]), wit = WIT[this.seats[i].wit ?? 1];
      if (this.ph === "class") { if (!p.cls && this.t < 37) { const F = Object.keys(LEADER).filter((k) => k !== this.pl[1 - i].cls); this.input(i, { t: "cls", c: F[Math.floor(this.r() * F.length)], k: Math.floor(Math.random() * 4), g: (this.seats[i].wit ?? 1) * 2 + Math.floor(Math.random() * 2) }); } return; }
      if (this.ph === "land" && this.hit[1 - i].dmg > 13 && p.crow !== this.d.turn) { p.crow = this.d.turn; if (this.r() < 0.4) this.input(i, { t: "yell" }); }
      if (this.ph === "play") { if (p.act !== null) return; const [a, b] = wit.slow; p.wt = (p.wt ?? a + this.r() * (b - a)) - dt; if (p.wt > 0) return; p.wt = null; return this.input(i, { t: "go", a: think(this.d, i, () => this.r(), wit) }); }
      if (p.st !== "card" && p.st !== "boon") return; p.wt = (p.wt ?? 2.5 + this.r() * 3) - dt; if (p.wt > 0) return; p.wt = null;
      if (p.st === "card") { const V = p.offer.map((id) => (this.seats[i].wit === 0 ? 0 : taste(p.deck, id, p.cls))), n = top(V).slice(0, p.picks).filter((q, k) => k < 1 || V[q] > 4 || !this.seats[i].wit), low = p.deck.map((c, z) => [taste(p.deck, c.id, p.cls) + c.up * 2, z]).sort((a, b) => a[0] - b[0]); this.input(i, { t: "take", n, x: low.slice(0, p.picks - n.length).map((q) => q[1]) }); } else { const n = top(p.boon.map(([k, x]) => (k === "kiwami" ? taste(p.deck, x, p.cls) : k === "mamori" ? 4 : 3)))[0]; this.input(i, { t: "boon", n, a: top(p.deck.map((c) => (c.up ? -9 : taste(p.deck, c.id, p.cls))))[0] }); }
    });
  },
};
