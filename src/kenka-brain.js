// 喧嘩札のCPU。手札の使い方をいくつも試し、いちばんよくなる順に使う
import { CARDS, LEADER, MOON, axes, gain, paired } from "../public/kenka-core.js";
// 強さ。弱い、ふつう、強い
export const WIT = [{ slow: [1, 1.8], blur: 30, deep: 6, miss: 0.5 }, { slow: [0.8, 1.5], blur: 18, deep: 20, miss: 0.25 }, { slow: [0.6, 1.1], blur: 4, deep: 60, miss: 0 }]; // 札を使う間隔(秒)、見こみちがいの幅、試す手の数、うっかり適当に使う割合。強くしすぎると、初めての人が勝てない
const PW = { g: 14, i: 16, d: 16, p: 22, t: 14, w: 9 };
// i から見た、いまの有利さ
export function gauge(d, i) {
  const x = d.sd[i], o = d.sd[1 - i], left = Math.max(2, 7 - d.turn), hurt = Math.max(0, x.inc - x.tate) + x.doku, wall = o.max > 0 ? 7 : 0;
  let v = 0; if (hurt >= x.hp) v -= 300 + hurt - x.hp; v -= hurt * (1 + 12 / Math.max(6, x.hp)); const big = Math.max(0, o.next - wall); v += o.next * 0.55 + big * 0.45; if (big >= o.hp) v += 60; if (o.doku + Math.max(0, o.inc - o.tate) >= o.hp) v += 200;
  v += o.doku * (x.cls === "kumo" ? Math.min(left, 5) : 2.4) * 0.9; v += x.ikari * (x.cls === "oni" ? 4.5 : 3) * Math.min(1, left / 4); for (const k in x.pw) v += (PW[k] || 0) * x.pw[k] * (k === "g" || k === "t" ? 0.25 : 1) * (left / 5); v += x.kaze * (d.turn >= MOON - 1 ? 0.5 : 0.68 + 0.5 * Math.max(0, x.hp - hurt - x.doku) / x.max); v -= Math.min(o.tate, o.inc) * 0.7 + (o.cls === "mukuro" ? Math.max(0, o.tate - o.inc) * 0.6 : 0); if (x.cls === "mukuro") v += Math.max(0, x.tate - x.inc) * 0.75; if (x.inc && x.tate >= x.inc) v += x.ret * 0.8; v += x.ult * 1.2 + x.tw * 5 + x.hp * 0.5 + o.st * 3.5 + x.ki * 0.4; return v;
}
const clone = (d, r) => { const c = Object.create(Object.getPrototypeOf(d)); Object.assign(c, d, { r, sd: d.sd.map((x) => ({ ...x, pw: { ...x.pw }, hand: [...x.hand], deck: [...x.deck], disc: [...x.disc] })) }); for (const x of c.sd) c.mix(x.deck); return c; };
// 次に使う札の番号。"ult" は奥義、null は番を終える。玉藻は使う枚数が多く、順番も大事なので、同じ条件だと1人だけ弱くなる。その分よく考えさせる
export function think(d, i, r, wit = WIT[1]) {
  const fox = d.sd[i].cls === "kitsune", any = d.sd[i].hand.filter((c) => d.can(i, c.u)); if (any.length && r() < (wit.miss || 0) * (fox ? 0.4 : 1)) return any[Math.floor(r() * any.length)].u;
  let best = gauge(d, i), step = null, n = wit.deep; const ids = (q) => { const S = new Set(), L = []; for (const c of q.sd[i].hand) { const k = c.id + c.up; if (!S.has(k) && q.can(i, c.u)) { S.add(k); L.push(c.u); } } if (q.sd[i].ult >= q.need[i]) L.push("ult"); return L; };
  const L = ids(d), each = Math.max(3, Math.floor(wit.deep / Math.max(1, L.length))) * (fox && wit.miss ? 2 : 1), blur = wit.blur * (fox ? 0.6 : 1);
  const go = (q, first, dep) => { const L = ids(q); for (let k = L.length - 1; k > 0; k--) { const j = Math.floor(r() * (k + 1)); [L[k], L[j]] = [L[j], L[k]]; } for (const u of L) { if (n-- <= 0) return; const w = clone(q, r); if (u === "ult") w.burst(i); else w.use(i, u); const v = gauge(w, i) + (r() - 0.5) * blur; if (v > best) { best = v; step = first ?? u; } if (dep < 5) go(w, first ?? u, dep + 1); } };
  // 1手目を全部、少なくとも1回は試す
  for (const u of L) { n = each; const w = clone(d, r); if (u === "ult") w.burst(i); else w.use(i, u); const v = gauge(w, i) + (r() - 0.5) * blur; if (v > best) { best = v; step = u; } go(w, u, 1); } return step;
}
// 札の好み。自分の技の軸に合うほど高い
const LIKE = { oni: (k, h) => (k === "a" ? h * 1.1 : ["i", "ix", "pwi", "b"].includes(k) ? 3 : 0), kitsune: (k) => (["ac", "tw", "pwd", "fr"].includes(k) ? 3 : k === "a" ? 2.5 : k === "d" || k === "k" ? 1.5 : 0), mukuro: (k) => (["as", "gx", "g", "pwg", "pwt", "ret"].includes(k) ? 2.2 : 0), kumo: (k) => (["p", "px", "ap", "pwp"].includes(k) ? 3.5 : ["g", "st"].includes(k) ? 1 : 0), tengu: (k) => (["w", "wr", "wv", "wx", "pww"].includes(k) ? 3 : k === "wg" ? 2 : k === "g" ? 0.8 : 0) };
export const taste = (id, cls) => { const c = CARDS[id]; return { "": 0, s: 2, n: 3, r: 5.5, g: 9 }[c.r] + c.ops.reduce((a, [k, , h]) => a + LIKE[cls](k, h), 0) + (c.cls === cls ? 1 : 0) + (cls === "kitsune" && !c.cost ? 2 : 0); };
// 自分の型が、その札でどれだけ進むか
const grown = (p, id) => (axes(gain([...p.deck], id), p.cls)[0].on - axes(p.deck, p.cls)[0].on) * 1.6 + (paired(id, p.deck.map((c) => c.id)).length ? 1.5 : 0);
export const kenka = {
  drive(dt) {
    this.pl.forEach((p, i) => {
      if (!this.seats[i].cpu) return; const top = (L) => L.map((v, n) => [v + this.r(), n]).sort((a, b) => b[0] - a[0]).map((q) => q[1]);
      if (this.ph === "class") { if (!p.cls && this.t < 37) { const F = Object.keys(LEADER).filter((k) => k !== this.pl[1 - i].cls); this.input(i, { t: "cls", c: F[Math.floor(this.r() * F.length)], k: Math.floor(Math.random() * 4), g: (this.seats[i].wit ?? 1) * 2 + Math.floor(Math.random() * 2) }); } return; }
      if (this.ph === "land" && this.hit[1 - i].hurt > 14 && p.crow !== this.d.turn) { p.crow = this.d.turn; if (this.r() < 0.4) this.input(i, { t: "yell" }); }
      if (this.ph === "play") { const x = this.d.sd[i]; if (x.done) return; const wit = WIT[this.seats[i].wit ?? 1], [a, b] = wit.slow, gap = () => a + this.r() * (b - a); x.wt = (x.wt ?? gap()) - dt; if (x.wt > 0) return; x.wt = gap(); const u = think(this.d, i, () => this.r(), wit); return this.input(i, u === null ? { t: "done" } : u === "ult" ? { t: "ult" } : { t: "use", u }); }
      if (p.st !== "card" && p.st !== "boon") return; p.wt = (p.wt ?? 2.5 + this.r() * 3) - dt; if (p.wt > 0) return; p.wt = null;
      if (p.st === "card") { const V = p.offer.map((id) => taste(id, p.cls) + grown(p, id)), n = top(V).slice(0, p.picks).filter((q, k) => k < 1 || V[q] > 5.5 || !this.seats[i].wit), low = p.deck.map((c, z) => [taste(c.id, p.cls) + c.up * 2 - (c.id === "kiru" || c.id === "mamoru" ? 9 : 0), z]).sort((a, b) => a[0] - b[0]); this.input(i, { t: "take", n, x: low.slice(0, p.picks - n.length).map((q) => q[1]) }); } else { const n = top(p.boon.map(([k, x]) => (k === "kiwami" ? taste(x, p.cls) + grown(p, x) : k === "mamori" ? 4 : 3)))[0]; this.input(i, { t: "boon", n, a: top(p.deck.map((c) => (c.up ? -9 : taste(c.id, p.cls))))[0] }); }
    });
  },
};
