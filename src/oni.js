// 鬼札: 札を3枚ならべて打点をくらべ、勝っても負けても山札を育てる。先に決めた数だけ勝った人の勝ち
import { CARDS, CARVE, CLASS, Duel, GOAL, RELIC, START, YAKU, fit, fresh, perform, times } from "../public/oni-core.js";
import { rng } from "./rng.js";
const TURN = 30, HURRY = 14, CLS = 40, GROW = 45, GROWING = ["card", "boon"], SHOW = 5;
export class Oni {
  static id = "oni"; static fps = 10; wait = 0.1; over = null;
  constructor({ seats, seed, goal = GOAL }) { Object.assign(this, { seats, goal, r: rng(seed), n: 0, k: 0, v: 1, ph: "class", t: CLS }); this.pl = seats.map(() => ({ cls: null, deck: [], rel: [], yk: {}, wins: 0, dealt: 0, st: "class" })); this.met = seats.map(() => seats.map(() => 0)); this.shade = seats.map(() => 0); this.duels = []; }
  mix(a) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(this.r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  bump() { this.v++; }
  begin() { const K = Object.keys(CLASS); for (const p of this.pl) { if (!p.cls) { const F = K.filter((k) => !this.pl.some((q) => q.cls === k)); p.cls = (F.length ? F : K)[Math.floor(this.r() * (F.length || K.length))]; } p.deck = START[p.cls].map(fresh); } this.pair(); }
  // 組み合わせ。勝ち数の近い人、まだ当たっていない人どうし。3人のときは、1人が別の人の「影」と戦う
  pair() {
    this.n++; this.ph = "duel"; this.gold = this.n % 3 !== 2 && this.r() < 0.35; const N = this.pl.length, all = [...this.pl.keys()], top = all.filter((i) => this.pl[i].wins >= this.goal); let P;
    if (top.length > 1) { P = [top.slice(0, 2)]; this.final = true; } else if (N === 2) P = [[0, 1]]; else if (N === 3) { const a = this.mix(all).sort((x, y) => this.shade[x] - this.shade[y])[0], o = all.filter((i) => i !== a); this.shade[a]++; P = [o, [a, -1 - this.mix(o).sort((x, y) => this.pl[y].wins - this.pl[x].wins)[0]]]; }
    else P = this.mix([[[0, 1], [2, 3]], [[0, 2], [1, 3]], [[0, 3], [1, 2]]]).sort((a, b) => { const c = (L) => L.reduce((t, [x, y]) => t + Math.abs(this.pl[x].wins - this.pl[y].wins) + this.met[x][y] * 1.5, 0); return c(a) - c(b); })[0];
    this.duels = P.map((who) => { const [a, b] = who; if (b >= 0) { this.met[a][b]++; this.met[b][a]++; } return { who, d: new Duel(who.map((i) => this.pl[i < 0 ? -1 - i : i]), () => this.r(), this.n), ph: "plan", t: TURN + (this.n === 1 ? 20 : 6) }; }); this.pl.forEach((p, i) => { p.st = this.duels.some((q) => q.who.includes(i)) ? "duel" : "watch"; p.won = null; }); this.bump();
  }
  at(i) { const q = this.duels.find((q) => q.who.includes(i)); return q && [q, q.who.indexOf(i)]; }
  input(i, m) {
    const p = this.pl[i]; if (m.t === "cls" && this.ph === "class" && Object.hasOwn(CLASS, m.c)) { p.cls = m.c; return this.bump(); }
    if (p.st === "duel") { const [q, s] = this.at(i) || []; if (q?.ph !== "plan" || q.d.sd[s].done) return; const L = Array.isArray(m.l) ? m.l : null; if (L && !q.d.set(s, L)) return; if (m.t === "again" ? q.d.again(s) : m.t === "done" ? this.ready(q, s) : false) this.bump(); return; }
    if (p.st === "card" && m.t === "take") { const L = [...new Set(Array.isArray(m.n) ? m.n.slice(0, SHOW).map((n) => n | 0) : [])].filter((n) => p.offer[n]).slice(0, p.picks); for (const n of L) this.gain(p, p.offer[n]); this.boons(p); return this.bump(); }
    if (p.st === "boon" && m.t === "boon") { const b = p.boon[m.n | 0]; if (b && this.bless(p, b, m.a | 0)) { p.st = "watch"; this.bump(); } }
  }
  ready(q, s) { q.d.sd[s].done = true; if (!q.d.sd[1 - s].done) q.t = Math.min(q.t, HURRY); return true; }
  // 札5枚。珍しい札の数は、その番の全員で同じ(ふだん1枚、金の夜は3枚)。運の差をつけないため
  offer(p) { const L = Object.values(CARDS).filter((c) => (c.cls === p.cls || c.cls === "-") && (!c.r || c.r === "r")), out = [], rare = this.gold ? 3 : 1; while (out.length < SHOW) { const F = L.filter((c) => !out.includes(c.id) && (c.r === "r") === (out.length < rare)), w = (c) => (c.cls === p.cls ? 1.4 : 0.8); let x = this.r() * F.reduce((a, c) => a + w(c), 0); out.push((F.find((c) => (x -= w(c)) <= 0) || F[0]).id); } return this.mix(out); }
  grow(i, won) { const p = this.pl[i]; p.st = "card"; p.picks = won ? 2 : 3; p.offer = this.offer(p); p.t = GROW; this.bump(); }
  // 強化3つ: お守り、役か特技、札の手入れ
  boons(p) { p.st = "boon"; const G = this.n % 3 === 2 ? this.mix(Object.values(CARDS).filter((c) => c.r === "g" && !p.deck.some((q) => q.id === c.id))) : [], own = G.filter((c) => c.cls === p.cls), all = G.filter((c) => c.cls === "-"); if (own.length + all.length >= 3) { p.boon = [...own.slice(0, 2), ...all].slice(0, 3).map((c) => ["kiwami", c.id]); return; } // 2回目のあとは全員、極の札を1枚選ぶ
    const pick = (L) => L[Math.floor(this.r() * L.length)], R = this.mix(Object.keys(RELIC).filter((k) => !p.rel.includes(k))), able = (b) => p.deck.some((_, n) => fit(b, p.deck, n)), A = R.length ? ["mamori", R[0]] : ["kitae"], B = this.r() < 0.4 ? ["yaku", pick(Object.keys(YAKU))] : ["horu", pick([...CARVE["-"], ...CARVE[p.cls], ...CARVE[p.cls]])], C = this.mix(["kitae", "utsushi", "suteru", "oni"]).map((k) => [k]).filter(able)[0]; p.boon = [A, able(B) || B[0] === "yaku" ? B : ["yaku", "s"], C]; }
  gain(p, id) { const c = fresh(id); if (p.rel.includes("neko")) { c.p += 3; c.up = 1; } p.deck.push(c); }
  bless(p, b, n) { const [k, x] = b; if (k === "kiwami") this.gain(p, x); else if (k === "mamori") p.rel.push(x); else if (k === "yaku") p.yk[x] = (p.yk[x] || 0) + 1; else return perform(b, p.deck, n); return true; }
  tick(dt) {
    if (this.over) return; this.k++; if (this.ph === "class") { this.t -= dt; if (this.pl.every((p) => p.cls)) this.t = Math.min(this.t, 1.2); if (this.t <= 0) this.begin(); return; }
    for (const q of this.duels) {
      if (q.ph === "off") continue; q.t -= dt; if (q.ph === "plan") { if (q.t <= 0 || q.d.sd.every((s) => s.done)) { q.rec = q.d.fight(); q.ph = "fight"; q.t = times(q.rec).whole; q.sv = this.v + 1; this.bump(); } }
      else if (q.ph === "fight" && q.t <= 0) { if (q.d.over >= 0) { q.ph = "end"; q.t = 2.6; this.settle(q); } else { q.d.open(); q.ph = "plan"; q.t = TURN; } this.bump(); }
      else if (q.ph === "end" && q.t <= 0) { q.ph = "off"; q.who.forEach((i, s) => i >= 0 && (this.done() ? (this.pl[i].st = "watch") : this.grow(i, s === q.d.over))); this.bump(); }
    }
    for (const p of this.pl) if (GROWING.includes(p.st)) { p.t -= dt; if (p.t <= 0) { if (p.st === "card") { for (const id of p.offer.slice(0, p.picks)) this.gain(p, id); this.boons(p); } const b = p.boon[0]; this.bless(p, b, 0); p.st = "watch"; this.bump(); } }
    if (this.duels.every((q) => q.ph === "off") && this.pl.every((p) => p.st === "watch")) { const w = this.done(); if (w) this.finish(w[0]); else this.pair(); }
  }
  settle(q) { q.who.forEach((i, s) => { if (i < 0) return; const p = this.pl[i]; p.dealt += Math.max(0, q.d.sd[s].life) - Math.max(0, q.d.sd[1 - s].life); p.won = s === q.d.over; if (p.won) p.wins++; }); }
  // 全部の決闘が終わって、勝者がひとりに決まったか
  done() { if (this.duels.some((q) => q.ph === "plan" || q.ph === "fight")) return null; const m = Math.max(...this.pl.map((p) => p.wins)), L = [...this.pl.keys()].filter((i) => this.pl[i].wins === m); return m >= this.goal && L.length === 1 ? L : null; }
  best(p) { return [...p.deck].sort((a, b) => this.worth(b) - this.worth(a)); }
  worth(c) { return (c.up || 0) * 4 + c.p + c.s.length + ({ g: 9, r: 2 }[CARDS[c.id].r] || 0); }
  finish(w) { const o = [...this.pl.keys()].sort((a, b) => (b === w) - (a === w) || this.pl[b].wins - this.pl[a].wins || this.pl[b].dealt - this.pl[a].dealt); this.over = { win: w, rank: o.map((i) => ({ i, v: `${this.pl[i].wins}勝`, sub: `${CLASS[this.pl[i].cls].name}　${CARDS[this.best(this.pl[i])[0].id].name}` })), decks: this.pl.map((p) => this.best(p).slice(0, 3)), cls: this.pl.map((p) => p.cls) }; }
  // 見えるもの。相手が並べた札は、勝負が始まるまで送らない
  view(q, s, mine) {
    const d = q.d, two = (f) => [f(d.sd[s]), f(d.sd[1 - s])], o = { ph: q.ph, turn: d.turn, s, who: q.who, life: two((x) => x.life), max: two((x) => x.max), n: two((x) => x.n), doku: two((x) => x.doku), deck: two((x) => x.deck.length), hands: two((x) => x.hand.length), rel: two((x) => x.rel), cls: two((x) => x.cls), yk: two((x) => x.yk), done: two((x) => x.done), over: d.over, final: !!this.final, night: d.night(), last: q.rec ? [q.rec.L[s], q.rec.L[1 - s]] : null };
    if (q.ph !== "plan") { o.sv = q.sv; o.rec = q.rec; } if (mine) { const x = d.sd[s]; o.hand = x.hand.map((c) => ({ u: c.u, id: c.id, m: c.m, p: c.p, s: c.s, up: c.up || 0 })); o.lay = x.lay; o.redo = x.redo; o.grave = x.grave.map((c) => ({ id: c.id, m: c.m, p: c.p, s: c.s })); } return o;
  }
  state(i) {
    const p = this.pl[i], o = { n: this.n, ph: this.ph, goal: this.goal, st: p.st, wins: this.pl.map((q) => q.wins), clss: this.pl.map((q) => q.cls), me: { cls: p.cls, deck: p.deck, rel: p.rel, yk: p.yk }, busy: this.pl.map((q) => q.st !== "watch") }; if (this.ph === "class") return o; o.won = p.won;
    const own = p.st === "duel" && this.at(i), q = own ? own[0] : p.st === "watch" && this.duels.find((q) => q.ph !== "off"); if (q) o.duel = this.view(q, own ? own[1] : 0, !!own); if (p.st === "card") Object.assign(o, { offer: p.offer, picks: p.picks, gold: !!this.gold }); if (p.st === "boon") o.boon = p.boon; return o;
  }
  clock(i) { const p = this.pl[i]; if (this.ph === "class") return this.t; if (GROWING.includes(p.st)) return p.t; const q = p.st === "duel" ? this.at(i)[0] : this.duels.find((q) => q.ph !== "off"); return q ? q.t : 0; }
  intro(i) { return { r: this.state(i), l: this.clock(i) }; }
  frame(i) { const p = this.pl[i], f = { l: Math.max(0, Math.round(this.clock(i) * 10) / 10) }; if (p.sent !== this.v) { p.sent = this.v; f.r = this.state(i); } else if (this.k % 5) return null; return f; }
}
