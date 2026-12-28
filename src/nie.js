// いけにえ: 札で決闘し、勝っても負けても山札を育てる。先に決めた数だけ勝った人の勝ち
import { CARDS, CLASS, Duel, GOAL, RELIC, RITE, START, able, fresh, perform, whole } from "../public/nie-core.js";
import { rng } from "./rng.js";
const TURN = 30, HURRY = 14, CLS = 40, GROW = 60, GROWING = ["card", "rite", "charm"];
export class Nie {
  static id = "nie"; static fps = 10; wait = 0.1; over = null;
  constructor({ seats, seed, goal = GOAL }) { Object.assign(this, { seats, goal, r: rng(seed), n: 0, k: 0, v: 1, ph: "class", t: CLS }); this.pl = seats.map(() => ({ cls: null, deck: [], rel: [], wins: 0, dealt: 0, st: "class", v: 1 })); this.met = seats.map(() => seats.map(() => 0)); this.shade = seats.map(() => 0); this.duels = []; }
  mix(a) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(this.r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  bump() { this.v++; }
  begin() { const K = Object.keys(CLASS); for (const p of this.pl) { if (!p.cls) { const F = K.filter((k) => !this.pl.some((q) => q.cls === k)); p.cls = (F.length ? F : K)[Math.floor(this.r() * (F.length || K.length))]; } p.deck = START[p.cls].map(fresh); } this.pair(); }
  // 組み合わせ。勝ち数の近い人、まだ当たっていない人どうし。3人のときは、1人が別の人の「影」と戦う
  pair() {
    this.n++; this.ph = "duel"; const N = this.pl.length, all = [...this.pl.keys()], top = all.filter((i) => this.pl[i].wins >= this.goal); let P;
    if (top.length > 1) { P = [top.slice(0, 2)]; this.final = true; } else if (N === 2) P = [[0, 1]]; else if (N === 3) { const a = this.mix(all).sort((x, y) => this.shade[x] - this.shade[y])[0], o = all.filter((i) => i !== a); this.shade[a]++; P = [o, [a, -1 - this.mix(o).sort((x, y) => this.pl[y].wins - this.pl[x].wins)[0]]]; }
    else P = this.mix([[[0, 1], [2, 3]], [[0, 2], [1, 3]], [[0, 3], [1, 2]]]).sort((a, b) => { const c = (L) => L.reduce((t, [x, y]) => t + Math.abs(this.pl[x].wins - this.pl[y].wins) + this.met[x][y] * 1.5, 0); return c(a) - c(b); })[0];
    this.duels = P.map((who) => { const [a, b] = who; if (b >= 0) { this.met[a][b]++; this.met[b][a]++; } const q = who.map((i) => this.pl[i < 0 ? -1 - i : i]); return { who, d: new Duel(q.map((p) => ({ cls: p.cls, deck: p.deck, rel: p.rel })), () => this.r()), ph: "plan", t: TURN + (this.n === 1 ? 20 : 6), v: 1 }; }); this.pl.forEach((p, i) => { p.st = this.duels.some((q) => q.who.includes(i)) ? "duel" : "watch"; p.won = null; }); this.bump();
  }
  at(i) { const q = this.duels.find((q) => q.who.includes(i)); return q && [q, q.who.indexOf(i)]; }
  input(i, m) {
    const p = this.pl[i]; if (m.t === "cls" && this.ph === "class" && Object.hasOwn(CLASS, m.c)) { p.cls = m.c; return this.bump(); }
    if (p.st === "duel") { const [q, s] = this.at(i) || []; if (q?.ph !== "plan" || q.d.sd[s].done) return; const ok = m.t === "play" ? q.d.play(s, m.u | 0, m.l | 0, Array.isArray(m.o) ? m.o.slice(0, 8).map((x) => x | 0) : []) : m.t === "undo" ? q.d.undo(s) : m.t === "done" ? this.ready(q, s) : false; if (ok) this.bump(); return; }
    if (p.st === "card" && m.t === "take") { const c = p.offer[m.n | 0]; if (!c) return; p.deck.push(fresh(c)); p.picks--; if (p.picks > 0) p.offer = this.offer(p); else this.rites(p); return this.bump(); }
    if (p.st === "rite") { const id = p.rites[m.n | 0]; if (m.t === "skip" || (m.t === "rite" && id && perform(id, p.deck, m.a | 0, Number.isInteger(m.b) ? m.b : -1))) this.charms(p); return this.bump(); }
    if (p.st === "charm" && m.t === "take") { const c = p.charm[m.n | 0]; if (!c) return; p.rel.push(c); this.rest(p); this.bump(); }
  }
  ready(q, s) { q.d.sd[s].done = true; if (!q.d.sd[1 - s].done) q.t = Math.min(q.t, HURRY); return true; }
  // 札3枚。クラスの札が出やすく、珍しい札はたまに出る
  offer(p) { const L = Object.values(CARDS).filter((c) => (c.cls === p.cls || c.cls === "-") && c.r !== "o" && c.r !== "t"), out = []; while (out.length < 3) { const F = L.filter((c) => !out.includes(c.id)), w = (c) => (c.r === "r" ? 0.35 + this.n * 0.15 : c.cls === p.cls ? 1.5 : 0.75); let x = this.r() * F.reduce((a, c) => a + w(c), 0); out.push((F.find((c) => (x -= w(c)) <= 0) || F[0]).id); } return out; }
  grow(i, won) { const p = this.pl[i]; p.st = "card"; p.picks = won ? 1 : 2; p.offer = this.offer(p); p.t = GROW; this.bump(); }
  rites(p) { p.st = "rite"; p.rites = this.mix(Object.keys(RITE).filter((k) => able(k, p.deck))).slice(0, 3); }
  charms(p) { p.st = "charm"; p.charm = this.mix(Object.keys(RELIC).filter((k) => !p.rel.includes(k))).slice(0, 3); if (!p.charm.length) this.rest(p); }
  rest(p) { p.st = "watch"; }
  tick(dt) {
    if (this.over) return; this.k++; if (this.ph === "class") { this.t -= dt; if (this.pl.every((p) => p.cls)) this.t = Math.min(this.t, 1.2); if (this.t <= 0) this.begin(); return; }
    for (const q of this.duels) {
      if (q.ph === "off") continue; q.t -= dt; if (q.ph === "plan") { if (q.t <= 0 || q.d.sd.every((s) => s.done)) { q.steps = q.d.fight(); q.ph = "fight"; q.t = whole(q.steps); q.sv = this.v + 1; this.bump(); } }
      else if (q.ph === "fight" && q.t <= 0) { if (q.d.over >= 0) { q.ph = "end"; q.t = 3; this.settle(q); } else { q.d.open(); q.ph = "plan"; q.t = TURN; } this.bump(); }
      else if (q.ph === "end" && q.t <= 0) { q.ph = "off"; q.who.forEach((i, s) => i >= 0 && (this.done() ? (this.pl[i].st = "watch") : this.grow(i, s === q.d.over))); this.bump(); }
    }
    for (const p of this.pl) if (GROWING.includes(p.st)) { p.t -= dt; if (p.t <= 0) { while (p.st === "card") { p.deck.push(fresh(p.offer[0])); if (--p.picks > 0) p.offer = this.offer(p); else this.rites(p); } if (p.st === "rite") this.charms(p); if (p.st === "charm") { p.rel.push(p.charm[0]); this.rest(p); } this.bump(); } }
    if (this.duels.every((q) => q.ph === "off") && this.pl.every((p) => p.st === "watch")) { const w = this.done(); if (w) this.finish(w[0]); else this.pair(); }
  }
  settle(q) { const w = q.who[q.d.over]; q.who.forEach((i, s) => { if (i < 0) return; const p = this.pl[i]; p.dealt += q.d.sd[s].dmg; p.won = s === q.d.over; if (p.won) p.wins++; }); q.win = w; }
  // 全部の決闘が終わって、勝者がひとりに決まったか
  done() { if (this.duels.some((q) => q.ph === "plan" || q.ph === "fight")) return null; const m = Math.max(...this.pl.map((p) => p.wins)), L = [...this.pl.keys()].filter((i) => this.pl[i].wins === m); return m >= this.goal && L.length === 1 ? L : null; }
  finish(w) { const ace = (p) => [...p.deck].sort((a, b) => (b.up || 0) - (a.up || 0) || b.a + b.h - a.a - a.h)[0], o = [...this.pl.keys()].sort((a, b) => (b === w) - (a === w) || this.pl[b].wins - this.pl[a].wins || this.pl[b].dealt - this.pl[a].dealt); this.over = { win: w, rank: o.map((i) => ({ i, v: `${this.pl[i].wins}勝`, sub: `${CLASS[this.pl[i].cls].name}　${CARDS[ace(this.pl[i]).id].name}` })), decks: this.pl.map((p) => [...p.deck].sort((a, b) => (b.up || 0) - (a.up || 0) || b.a + b.h - a.a - a.h).slice(0, 3)), cls: this.pl.map((p) => p.cls) }; }
  // 見えるもの。相手がこの番に出した札は、戦いが始まるまで送らない
  view(q, s, mine) {
    const d = q.d, me = d.sd[s], op = d.sd[1 - s], plan = q.ph === "plan", e = plan ? d.clone() : d; if (plan) for (const k of [0, 1]) if (k !== s || !mine) e.sd[k] = { ...e.sd[k], lane: d.sd[k].undo.lane }; // 伏せた札は、呪いや号令の効き目からも分からないようにする
    const o = { ph: q.ph, turn: d.turn, s, who: q.who, dmg: d.sd.map((x) => x.dmg), bone: [me.bone, plan ? op.undo.bone : op.bone], deck: [me.deck.length, plan ? op.undo.deck.length : op.deck.length], hands: [me.hand.length, plan ? op.undo.hand.length : op.hand.length], rel: [me.rel, op.rel], cls: [me.cls, op.cls], done: [me.done, op.done], limit: d.limit(), over: d.over, final: !!this.final };
    if (plan) { o.my = e.look(s); o.op = e.look(1 - s); if (mine) { o.hand = me.hand.map((c) => ({ u: c.u, id: c.id, a: c.a, h: c.h, s: c.s, b: d.cost(me, c), c: c.c, m: c.base.up || 0 })); o.moved = me.hand.length !== me.undo.hand.length || me.lane.some((c, k) => c?.u !== me.undo.lane[k]?.u); } } else { o.my = d.look(s); o.op = d.look(1 - s); o.sv = q.sv; o.steps = q.steps; if (mine) o.hand = me.hand.map((c) => ({ u: c.u, id: c.id, a: c.a, h: c.h, s: c.s, b: d.cost(me, c), c: c.c, m: c.base.up || 0 })); } return o;
  }
  state(i) {
    const p = this.pl[i], o = { n: this.n, ph: this.ph, goal: this.goal, st: p.st, wins: this.pl.map((q) => q.wins), clss: this.pl.map((q) => q.cls), me: { cls: p.cls, deck: p.deck, rel: p.rel }, busy: this.pl.map((q) => q.st !== "watch") }; if (this.ph === "class") return o; o.won = p.won;
    const own = p.st === "duel" && this.at(i), q = own ? own[0] : p.st === "watch" && this.duels.find((q) => q.ph !== "off"); if (q) o.duel = this.view(q, own ? own[1] : 0, !!own); if (p.st === "card") Object.assign(o, { offer: p.offer, picks: p.picks }); if (p.st === "rite") o.rites = p.rites; if (p.st === "charm") o.charm = p.charm; return o;
  }
  clock(i) { const p = this.pl[i]; if (this.ph === "class") return this.t; if (GROWING.includes(p.st)) return p.t; const q = p.st === "duel" ? this.at(i)[0] : this.duels.find((q) => q.ph !== "off"); return q ? q.t : 0; }
  intro(i) { return { r: this.state(i), l: this.clock(i) }; }
  frame(i) { const p = this.pl[i], f = { l: Math.max(0, Math.round(this.clock(i) * 10) / 10) }; if (p.sent !== this.v) { p.sent = this.v; f.r = this.state(i); } else if (this.k % 5) return null; return f; }
}
