// 魂撃ち: 動くと勝手に撃つ。1戦ごとに力を1つ選んで育つ。先に決めた人数を倒した人の勝ち
import { W, H, GOAL, FOG, CARDS, COMBO, Field } from "../public/tama-core.js";
import { rng, r2 } from "./rng.js";
const DUO = [[1.2, 1.4], [W - 1.2, H - 1.4]], TRIO = [[1.2, 1.4], [W - 1.2, 1.4], [W / 2, H - 1.4]], PICK = 20, ids = Object.keys(CARDS);
const LONG = 0.3; // 6戦目から1戦ごとに増える体力の割合。力が重なっても一瞬で終わらないように
// 墓の並び。左右対称
const MAPS = [[[2, 4], [8, 4], [5, 6], [2, 8], [8, 8]], [[4, 3], [6, 3], [2, 6], [8, 6], [4, 9], [6, 9]], [[3, 4], [7, 4], [3, 5], [7, 5], [5, 8], [2, 9], [8, 9]], [[5, 3], [1, 5], [9, 5], [4, 7], [6, 7], [5, 10]], [[3, 3], [7, 3], [5, 5], [5, 7], [3, 9], [7, 9]], [[1, 4], [9, 4], [4, 5], [6, 5], [4, 8], [6, 8], [1, 9], [9, 9]]];
export class Tama {
  static id = "tama"; static fps = 30;
  wait = 0.1; over = null;
  constructor({ seats, seed, goal = GOAL }) { this.seats = seats; this.goal = goal; this.r = rng(seed); this.c = seats.map(() => ({})); this.sc = seats.map(() => 0); this.u = seats.map(() => ({ q: 0, qk: 0, picks: 0, offer: [], got: [] })); this.n = 0; this.k = 0; this.ev = []; this.maps = []; this.setup(); }
  setup() {
    this.n++; if (!this.maps.length) this.maps = this.mix(MAPS); const S = this.seats.length === 2 ? DUO : TRIO; this.graves = this.maps.pop();
    this.f = new Field({ graves: this.graves, cards: this.c, spots: this.seats.map((_, i) => S[(i + this.n) % S.length]), rnd: this.r, tough: (this.seats.length === 2 ? 1.35 : 1) * (1 + LONG * Math.max(0, this.n - 5)) }); this.won = null; this.to("ready", this.n === 1 ? 2.6 : 2.2);
  }
  mix(a) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(this.r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  to(ph, t) { this.ph = ph; this.t = t; this.v = (this.v || 0) + 1; }
  // 合体技の相方は少し出やすい
  deal(i) {
    const c = this.c[i], out = []; while (out.length < 3) {
      const L = ids.filter((k) => !out.includes(k) && (c[k] || 0) < CARDS[k].max).map((k) => [k, Object.values(COMBO).some((q) => q.need.includes(k) && !c[k] && q.need.some((o) => o !== k && c[o])) ? 2.6 : 1]); if (!L.length) break;
      let x = this.r() * L.reduce((a, q) => a + q[1], 0); out.push((L.find((q) => (x -= q[1]) <= 0) || L[0])[0]);
    } return out;
  }
  input(i, m) {
    const u = this.u[i], f = this.f.p[i];
    if (m.t === "mv" || m.t === "dash") { u.q = m.q | 0; u.qk = 0; if (m.t === "mv") f.a = Number.isFinite(m.a) ? m.a : null; else if (this.ph === "fight") this.f.rush(i); }
    else if (m.t === "pick" && this.ph === "pick" && u.picks > 0 && u.offer[m.n | 0]) { const k = u.offer[m.n | 0]; this.c[i][k] = (this.c[i][k] || 0) + 1; u.got.push(k); u.picks--; u.offer = u.picks ? this.deal(i) : []; if (!u.offer.length) u.picks = 0; this.v++; }
  }
  tick(dt) {
    if (this.over) return; this.k++; for (const u of this.u) u.qk++; this.t -= dt;
    if (this.ph === "ready") { if (this.t <= 0) this.to("fight", 99); return; }
    if (this.ph === "pick") { if (this.t <= 0) for (const [i, u] of this.u.entries()) while (u.picks > 0) this.input(i, { t: "pick", n: 0 }); if (this.u.every((u, i) => !u.picks || this.seats[i].away)) this.t = Math.min(this.t, 0.5); if (this.t <= 0) this.setup(); return; }
    const f = this.f, slow = this.ph === "end" ? (this.t > 1.5 ? 0.22 : 0.6) : 1; this.z = slow;
    for (const p of f.p) if (p.alive && this.seats[p.i].away && this.ph === "fight") { p.alive = false; f.out.unshift(p.i); f.ev.push(["die", p.i, -1, r2(p.x), r2(p.y)]); }
    // CPUだけが残ったら、見ている人を待たせないよう、すぐに霧を寄せる
    if (this.ph === "fight" && f.t < FOG + 9 && this.seats.some((s) => !s.cpu && !s.away) && f.p.every((p) => !p.alive || this.seats[p.i].cpu)) f.t = FOG + 9;
    // 決着後のスローの間に、残った弾で倒しても点になる（相打ち）。だれかが勝ったあとは数えない
    const had = [...f.kills], done = () => this.sc.findIndex((n) => n >= this.goal), was = done(); f.step(dt * slow); const hit = f.kills.some((n, i) => n > had[i]);
    if (hit && was < 0) { f.kills.forEach((n, i) => (this.sc[i] += n - had[i])); this.v++; }
    const top = done(), live = f.p.filter((p) => p.alive);
    if (this.ph === "fight") { if (top >= 0) { this.won = top; this.to("end", 2.6); } else if (live.length <= 1) { this.won = live[0]?.i ?? -1; this.to("end", 2.6); } }
    else { if (hit && was < 0) { this.won = top >= 0 ? top : live[0]?.i ?? -1; if (top >= 0) this.t = Math.max(this.t, 1.4); }
      if (this.t <= 0) { if (top >= 0) return this.finish(); this.u.forEach((u, i) => { u.two = !f.kills[i]; u.got = []; u.offer = this.deal(i); u.picks = u.offer.length ? (u.two ? 2 : 1) : 0; }); this.to("pick", PICK); } }
  }
  finish() { const o = this.sc.map((n, i) => ({ i, n })).sort((a, b) => b.n - a.n); this.over = { win: o[0].i, rank: o.map(({ i, n }) => ({ i, v: `${n}人`, sub: this.best(i) })), cards: this.c }; }
  best(i) { const c = this.c[i], m = Object.keys(COMBO).filter((k) => COMBO[k].need.every((q) => c[q])); return m.length ? m.slice(0, 2).map((k) => COMBO[k].name).join("・") : Object.keys(c).sort((a, b) => c[b] - c[a]).slice(0, 1).map((k) => CARDS[k].name).join(""); }
  round() { return { n: this.n, ph: this.ph, won: this.won, g: this.graves, c: this.c, sc: this.sc, goal: this.goal, k: this.f.kills, wait: this.u.map((u) => u.picks > 0), got: this.u.map((u) => u.got) }; }
  intro() { this.v++; return { r: this.round() }; }
  shot() {
    const f = this.f, i5 = (n) => Math.round(n * 50), o = { k: this.k, s: r2(f.t), l: r2(this.t), z: this.ph === "fight" ? 1 : this.ph === "end" ? this.z : 0, p: f.p.map((p) => [r2(p.x), r2(p.y), r2(p.f), p.a === null ? 0 : 1, Math.ceil(p.hp), p.alive ? 1 : 0, p.dash > 0 ? 1 : 0, Math.ceil(p.po), p.cold > 0 ? 1 : 0, p.inv > 0 ? 1 : 0, p.max]) };
    if (this.k % 2 === 0 || this.ph !== "fight") o.b = f.b.flatMap((b) => [b.id, i5(b.x), i5(b.y), Math.round(b.vx * 10), Math.round(b.vy * 10), i5(b.r * b.g), b.by + (b.bo > 0 ? 4 : 0)]);
    if (f.clouds.length) o.c = f.clouds.map((c) => [r2(c.x), r2(c.y), r2(c.r), r2(c.t)]); if (f.fakes.length) o.d = f.fakes.map((q) => [q.by, r2(q.x), r2(q.y)]); if (f.heart) o.h = [r2(f.heart.x), r2(f.heart.y)];
    if (this.v !== this.sent) { this.sent = this.v; o.r = this.round(); } if (f.ev.length) { o.e = f.ev.map((e) => e.map((q) => (typeof q === "number" ? r2(q) : q))); f.ev = []; } return o;
  }
  frame(i) { if (i === 0 || !this.cache) this.cache = this.ph === "pick" && this.k % 6 && this.v === this.sent ? null : this.shot(); if (!this.cache) return null; const u = this.u[i]; return { ...this.cache, q: u.q, qk: u.qk, ...(this.ph === "pick" ? { offer: u.offer, picks: u.picks, two: u.two } : {}) }; }
}
