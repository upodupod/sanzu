// 1戦ごとに力を取って強くなるゲームの、共通の進み方（奈落はじき・罠の道）
import { made } from "../public/shared.js";
import { rng } from "./rng.js";
const PICK = 20;
export class Rogue {
  wait = 0.1; over = null;
  constructor({ seats, seed, goal }, cards, combo) { Object.assign(this, { seats, goal, cards, combo, r: rng(seed), n: 0, k: 0, king: -1, won: null, v: 0 }); this.c = seats.map(() => ({})); this.sc = seats.map(() => 0); this.u = seats.map(() => ({ q: 0, qk: 0, picks: 0, offer: [], got: [], two: false })); }
  to(ph, t) { this.ph = ph; this.t = t; this.v++; }
  mix(a) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(this.r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  // 賞金首: ひとりだけ先頭の人
  crown() { const top = Math.max(...this.sc), L = this.sc.flatMap((n, i) => (n === top ? [i] : [])); this.king = top > 0 && L.length === 1 ? L[0] : -1; }
  // 3枚くばる。合体技の相方は少し出やすい
  deal(i) {
    const c = this.c[i], out = [], all = Object.keys(this.cards).filter((k) => (c[k] || 0) < this.cards[k].max);
    while (out.length < Math.min(3, all.length)) { const L = all.filter((k) => !out.includes(k)).map((k) => [k, Object.values(this.combo).some((q) => q.need.includes(k) && !c[k] && q.need.some((o) => o !== k && c[o])) ? 2.6 : 1]); let x = this.r() * L.reduce((a, q) => a + q[1], 0); out.push((L.find((q) => (x -= q[1]) <= 0) || L[0])[0]); } return this.mix(out);
  }
  offer(missed) { this.u.forEach((u, i) => { u.two = missed(i); u.got = []; u.offer = this.deal(i); u.picks = u.offer.length ? (u.two ? 2 : 1) : 0; }); this.to("pick", PICK); }
  take(i, n) { const u = this.u[i], k = u.offer[n | 0]; if (this.ph !== "pick" || u.picks < 1 || !k) return; this.c[i][k] = (this.c[i][k] || 0) + 1; u.got.push(k); u.picks--; u.offer = u.picks ? this.deal(i) : []; if (!u.offer.length) u.picks = 0; this.v++; }
  // 全員が選び終わるか、時間が来たら true
  picked() { if (this.t <= 0) this.u.forEach((u, i) => { while (u.picks > 0) this.take(i, 0); }); if (this.u.every((u, i) => !u.picks || this.seats[i].away)) this.t = Math.min(this.t, 0.5); return this.t <= 0; }
  // 決めた点数に届いた人。同時なら、点の多い人、better が大きい人の順
  top(better = () => 0) { const L = this.sc.flatMap((n, i) => (n >= this.goal ? [i] : [])); return L.length ? L.sort((a, b) => this.sc[b] - this.sc[a] || better(b) - better(a))[0] : -1; }
  best(i) { const c = this.c[i], m = made(this.combo, c); return m.length ? m.slice(0, 2).map((k) => this.combo[k].name).join("・") : Object.keys(c).sort((a, b) => c[b] - c[a]).slice(0, 1).map((k) => this.cards[k].name + (c[k] > 1 ? `×${c[k]}` : "")).join(""); }
  finish(w) { const o = this.sc.map((n, i) => ({ i, n: Math.min(n, this.goal) })).sort((a, b) => (b.i === w) - (a.i === w) || b.n - a.n); this.over = { win: w, rank: o.map(({ i, n }) => ({ i, v: `${n}点`, sub: this.best(i) })), cards: this.c }; }
  round() { return { n: this.n, ph: this.ph, won: this.won, king: this.king, c: this.c, sc: this.sc.map((n) => Math.min(n, this.goal)), goal: this.goal, got: this.u.map((u) => u.got) }; }
  intro() { this.v++; return { r: this.round() }; }
  // 本人にだけ、選べる力を送る
  frame(i) { const still = this.ph === "pick"; if (i === 0 || !this.cache) this.cache = still && this.k % 6 && this.v === this.sent ? null : this.shot(); if (!this.cache) return null; const u = this.u[i]; return { ...this.cache, q: u.q, qk: u.qk, ...(still ? { offer: u.offer, picks: u.picks, two: u.two } : {}) }; }
}
