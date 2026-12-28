// 奈落はじき: 全員が同時に狙い、一斉に飛んでぶつかる。落とすと1点、最後まで残ると1点
import { GOAL, CARDS, COMBO, SIZE, Field } from "../public/hajiki-core.js";
import { Rogue } from "./rogue.js";
import { r2 } from "./rng.js";
const AIM = 9, SUB = 4;
export class Hajiki extends Rogue {
  static id = "hajiki"; static fps = 30;
  constructor(o) { super({ goal: GOAL, ...o }, CARDS, COMBO); this.setup(); }
  setup() {
    this.n++; this.crown(); const n = this.seats.length, { w, h } = SIZE(n), S = (n === 2 ? [[0, -0.6], [0, 0.6]] : n === 3 ? [[0, -0.62], [0.6, 0.42], [-0.6, 0.42]] : [[-0.52, -0.52], [0.52, -0.52], [0.52, 0.52], [-0.52, 0.52]]).map(([x, y]) => [w / 2 + (x * w) / 2, h / 2 + (y * h) / 2]);
    this.f = new Field({ w, h, cards: this.c, spots: this.seats.map((_, i) => S[(i + this.n) % n]), rnd: this.r, skulls: n > 2 ? 24 : 16 }); this.won = null; this.had = this.f.p.map(() => 0); this.set = this.seats.map(() => 0); this.to("ready", this.n === 1 ? 3 : 2.4);
  }
  input(i, m) {
    if (m.t === "pick") return this.take(i, m.n); const p = this.f.p[i];
    if (m.t === "aim" && this.ph === "aim" && p.alive && Number.isFinite(m.a) && Number.isFinite(m.p)) { p.aim = { a: m.a, p: Math.max(0, Math.min(1, m.p)) }; this.set[i] = 1; this.v++; }
  }
  tick(dt) {
    if (this.over) return; this.k++; this.t -= dt; const f = this.f; this.z = 1;
    if (this.ph === "pick") { if (this.picked()) this.setup(); return; }
    if (this.ph === "ready") { if (this.t <= 0) this.ask(); return; }
    if (this.ph === "aim") {
      f.p.forEach((p, i) => { if (p.alive && this.seats[i].away) { p.alive = false; f.out.unshift(i); f.ev.push(["fall", i, -1, p.x, p.y, 0]); this.v++; } }); if (f.alive().length < 2) return this.close();
      if (f.p.every((p, i) => !p.alive || this.set[i])) this.t = Math.min(this.t, 0.35); if (this.t <= 0) { f.launch(); this.to("fly", 9); } return;
    }
    if (this.ph === "fly") {
      this.z = this.slow > 0 ? 0.25 : 1; this.slow -= dt; const n = f.ev.length; for (let k = 0; k < SUB; k++) f.step((dt * this.z) / SUB);
      if (f.alive().length < 2 && !this.slowed && f.ev.slice(n).some((e) => e[0] === "fall")) { this.slow = 0.7; this.slowed = 1; } // 決着の瞬間だけゆっくり
      if (!f.moving) this.to("settle", 0.35); return;
    }
    if (this.ph === "settle") { if (this.t <= 0) { f.settle(); this.to("rest", 0.75); } return; }
    if (this.ph === "rest") { if (this.t > 0) return; const live = f.alive(); if (live.length < 2 || f.turn > 14) this.close(); else this.ask(); return; }
    if (this.ph === "end" && this.t <= 0) { const w = this.top((i) => (this.won === i ? 1 : 0)); if (w >= 0) this.finish(w); else this.offer((i) => !f.p[i].kills); }
  }
  ask() { this.set = this.seats.map(() => 0); this.slowed = 0; this.slow = 0; this.to("aim", this.f.turn || this.n > 1 ? AIM : AIM + 5); }
  close() { const live = this.f.alive(); this.won = live.length === 1 ? live[0].i : -1; this.f.p.forEach((p) => { this.sc[p.i] += p.kills; }); const k = this.f.p[this.king]; if (k && !k.alive && k.by >= 0) this.sc[k.by]++; if (this.won >= 0) this.sc[this.won]++; this.to("end", 2.8); }
  round() { return { ...super.round(), set: this.set, turn: this.f.turn, kill: this.f.p.map((p) => p.kills) }; }
  shot() {
    const f = this.f, o = { k: this.k, l: r2(this.t), z: this.ph === "fly" ? this.z : 0, p: f.p.map((p) => [r2(p.x), r2(p.y), r2(Math.hypot(p.vx, p.vy)), r2(p.r), p.alive && !p.back ? 1 : 0, p.rock ? 1 : 0, p.n, p.life]) };
    if (f.cl.length) o.c = f.cl.map((b) => [r2(b.x), r2(b.y), r2(b.r), b.own]); if (f.orb.length) o.o = f.orb.map((b) => [r2(b.x), r2(b.y), b.own]);
    if (this.v !== this.sent) { this.sent = this.v; o.r = this.round(); } if (f.v !== this.fv || o.r) { this.fv = f.v; o.f = this.floor(); }
    if (f.ev.length) { o.e = f.ev.map((e) => e.map((q) => (typeof q === "number" ? r2(q) : q))); f.ev = []; } return o;
  }
  floor() { const f = this.f; return { w: f.W, h: f.H, g: [...f.fl].map((v, c) => (!v ? "0" : f.cr[c] ? "2" : "1")).join(""), i: [...f.ice].flatMap((v, c) => (v && f.fl[c] ? [c] : [])), s: f.sk.map(([id, x, y]) => [id, r2(x), r2(y)]) }; }
}
