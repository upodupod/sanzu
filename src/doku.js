// 毒杯: 伏せて出し、嘘を見抜く。負けた人は6つの杯から1つ飲む。ひとつは毒。
import { rng } from "./rng.js";
const TURN = 25, DRINK = 12; // 札: 0月 1目 2骨 3狐（なんにでもなる）
export class Doku {
  static id = "doku"; static fps = 10;
  wait = 0.1; over = null;
  constructor({ seats, seed }) {
    this.seats = seats; this.r = rng(seed); this.v = 0; this.ev = [];
    this.p = seats.map((_, i) => ({ i, alive: true, hand: [], poison: Math.floor(this.r() * 6), drunk: [], lies: 0, caught: 0, seen: -1 }));
    this.order = []; this.turn = Math.floor(this.r() * seats.length); this.deal();
  }
  live() { return this.p.filter((p) => p.alive); }
  to(ph, sec) { this.ph = ph; this.t = sec; this.v++; }
  deal() {
    const d = [0, 1, 2].flatMap((s) => Array(6).fill(s)).concat(3, 3);
    for (let i = d.length - 1; i; i--) { const j = Math.floor(this.r() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; }
    for (const p of this.p) p.hand = p.alive ? d.splice(0, 5).sort() : [];
    this.table = Math.floor(this.r() * 3); this.last = null; this.pile = 0; this.show = null; this.cup = null;
    if (!this.p[this.turn].alive) this.turn = this.next(this.turn);
    this.to("deal", 2.6);
  }
  next(i, cards) { const l = this.p.length; for (let n = 1; n <= l; n++) { const q = this.p[(i + n) % l]; if (q.alive && (!cards || q.hand.length)) return q.i; } return i; }
  mustCall() { return !!this.last && this.p.every((q) => q.i === this.turn || !q.alive || !q.hand.length); }
  input(i, m) {
    if (m.t === "say" && m.n >= 0 && m.n < 4 && !(this.p[i].hush > 0)) { this.p[i].hush = 1.2; this.ev.push(["say", i, m.n | 0]); this.v++; return; }
    if (this.ph === "play" && i === this.turn) { if (m.t === "call") this.call(); else if (m.t === "lay" && Array.isArray(m.c)) this.lay(m.c); }
    else if (this.ph === "drink" && i === this.loser && m.t === "cup") this.sip(m.n | 0);
  }
  lay(c) {
    const p = this.p[this.turn], u = [...new Set(c.map((x) => x | 0))].filter((x) => x >= 0 && x < p.hand.length);
    if (u.length < 1 || u.length > 3 || this.mustCall()) return;
    const cards = u.map((x) => p.hand[x]); p.hand = p.hand.filter((_, x) => !u.includes(x));
    const lie = cards.some((x) => x !== this.table && x !== 3); if (lie) p.lies++;
    this.last = { by: p.i, n: cards.length, cards, lie }; this.pile += cards.length; this.ev.push(["lay", p.i, cards.length]);
    this.turn = this.next(p.i, true); this.to("play", TURN);
  }
  call() {
    if (!this.last) return;
    this.show = { by: this.last.by, who: this.turn, cards: this.last.cards, lie: this.last.lie };
    this.loser = this.last.lie ? this.last.by : this.turn; if (this.last.lie) this.p[this.turn].caught++;
    this.ev.push(["call", this.turn, this.last.by]); this.to("show", 3.6);
  }
  sip(n) {
    const p = this.p[this.loser]; if (n < 0 || n > 5 || p.drunk.includes(n)) return;
    p.drunk.push(n); this.cup = n; this.dead = n === p.poison; this.ev.push(["sip", p.i, n]); this.to("sip", 2.4);
  }
  // 時間切れ: 勝手に1枚出す（飲む番なら、どれかを飲む）
  late() {
    const any = (a) => a[Math.floor(this.r() * a.length)];
    if (this.ph === "drink") return this.sip(any([0, 1, 2, 3, 4, 5].filter((n) => !this.p[this.loser].drunk.includes(n))));
    if (this.mustCall()) this.call(); else this.lay([any(this.p[this.turn].hand.map((_, x) => x))]);
  }
  tick(dt) {
    if (this.over) return;
    this.t -= dt; for (const p of this.p) p.hush = (p.hush || 0) - dt;
    if (this.ph === "play" || this.ph === "drink") {
      if (this.seats[this.ph === "play" ? this.turn : this.loser].away) this.t = Math.min(this.t, 2);
      if (this.t <= 0) this.late();
      return;
    }
    if (this.t > 0) return;
    if (this.ph === "deal") this.to("play", TURN);
    else if (this.ph === "show") this.to("drink", DRINK);
    else if (this.ph === "sip") { if (this.dead) { this.p[this.loser].alive = false; this.order.unshift(this.loser); this.ev.push(["die", this.loser]); } else this.ev.push(["ok", this.loser]); this.to("after", 2.2); }
    else if (this.ph === "after") { const l = this.live(); if (l.length === 1) return this.finish(); this.turn = this.p[this.loser].alive ? this.loser : this.next(this.loser); this.deal(); }
  }
  finish() {
    const w = this.live()[0], o = [w.i, ...this.order]; this.over = { win: w.i, rank: o.map((i) => ({ i, v: i === w.i ? "生存" : "死亡", sub: `嘘${this.p[i].lies}回・見抜き${this.p[i].caught}回` })) };
  }
  intro(i) { return this.view(i); }
  // 手札と毒の場所は本人にも他人にも、見えてよいものだけ送る
  view(i) {
    return { ph: this.ph, left: Math.max(0, Math.ceil(this.t)), turn: this.turn, table: this.table, pile: this.pile, last: this.last && { by: this.last.by, n: this.last.n }, must: this.mustCall(), loser: this.loser, cup: this.cup,
      show: this.show, hand: this.p[i].hand, p: this.p.map((p) => ({ n: p.hand.length, alive: p.alive, drunk: p.drunk, poison: p.alive ? undefined : p.poison })) };
  }
  frame(i) {
    const s = Math.ceil(this.t); if (i === 0) { this.fresh = this.v !== this.sv || s !== this.ss; this.sv = this.v; this.ss = s; this.out = this.ev; this.ev = []; }
    return this.fresh ? { ...this.view(i), e: this.out } : null;
  }
}
