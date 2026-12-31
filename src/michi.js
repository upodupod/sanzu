// 道連れ(試作): 2人か1人で道を進み、敵を1体ずつ倒す。進行は全部ここ。相棒の手札は送らない
import { CHARM, KIND, HIKARI, TOP, gain } from "../public/oni-core.js";
import * as M from "../public/michi-core.js";
import * as R from "../public/michi-road.js";
import { rng } from "./rng.js";

export class Michi {
  static id = "michi"; static fps = 10; static seats = 2; static least = 1; static hold = 180; // least: 1人でも始められる
  wait = 0; over = null; ph = "lead"; t = 0; G = null; gen = null; ask = null; line = []; votes = []; yes = new Set(); gift = null; road = null; stop = null;
  constructor({ seats, seed, load }) {
    this.r = rng(seed); this.q = seats.map(() => []); this.said = seats.map(() => -9); this.ack = seats.map(() => 0); this.T = R.revive(load, seats.length); if (this.T) this.fork(); else this.T = R.start(seats.length);
  }
  get on() { return R.alive(this.T); }
  tell(i, o) { this.q[i].push(o); }
  all(f) { for (const i of this.on) this.tell(i, typeof f === "function" ? f(i) : f); }
  frame(i) { const q = this.q[i]; if (!q?.length) return null; this.q[i] = []; return { q }; }
  other(i) { return this.T.p.length > 1 ? 1 - i : -1; }
  // 席 i から見た持ち物。自分が先、相棒があと
  kit(i) { const T = this.T; return { p: [i, this.other(i)].filter((k) => k >= 0).map((k) => { const p = T.p[k]; return { id: p.id, ch: [...p.ch], lv: { ...p.lv }, g: { ...p.g }, out: !!p.out }; }), mk: { ...T.mk }, cut: [...T.cut], life: T.life, max: T.max, step: T.step }; }
  // 席 i から見た戦い。相棒の手札は枚数だけ
  view(i) {
    const G = this.G, mine = G.p[i], s = Math.min(G.deck.length, Math.max(M.num(mine, "senri"), 0)), j = this.other(i), one = (k) => { const p = G.p[k]; return { n: p.hand.length, left: p.left, x: p.x, by: { ...p.by }, st: { ...p.st }, g: { ...p.g }, ch: [...p.ch], out: p.out }; };
    return { k0: this.ack[i], f: [...G.field], h: [...mine.hand], d: G.deck.length, w: [...G.web], cap: [...G.cap], gone: [...G.gone], tmp: { ...G.tmp }, m: G.mult, c: G.carry, k: G.koi, n: G.n, life: G.life, foe: { ...G.foe }, a: G.act && { ...G.act }, p: [i, j].filter((k) => k >= 0).map(one), ...(s && { top: G.deck.slice(0, s) }), ...(j >= 0 && mine.ch.has("nozoki") && !G.p[j].out && { o: [...G.p[j].hand] }) };
  }
  intro(i) {
    this.q[i] = []; const p = { me: i, n: this.on.length, ph: this.ph, kit: this.kit(i), set: this.T.p.map((q) => !!q.id) }; if (this.ph === "gift") p.now = this.given(i); if (this.ph === "road") p.now = this.forked(i); if (this.ph === "stop") p.now = this.stopped(i);
    if (this.ph === "fight") { p.v = this.view(i); p.foe = this.T.foe; p.now = this.state(i); } return p;
  }

  input(i, m) {
    if (this.over || this.T.p[i]?.out) return; const j = this.other(i);
    if (m.t === "yell") { if (j >= 0 && this.t - this.said[i] > 1.2 && [0, 1, 2, 3].includes(m.n)) { this.said[i] = this.t; this.tell(j, { t: "yell", n: m.n }); } return; }
    if (m.t === "lead" && this.ph === "lead" && R.LEADERS.includes(m.id) && !this.T.p[i].id) { this.T.p[i].id = m.id; return this.met(); }
    if (m.t === "got" && this.ph === "gift") return this.took(i, m);
    if (m.t === "vote" && this.ph === "road" && Object.hasOwn(this.road, m.v | 0)) { this.votes[i] = m.v | 0; return this.chosen(); }
    if (m.t === "stop" && this.ph === "stop") return this.act(i, m);
    if (this.ph !== "fight") return; const G = this.G;
    if (m.t === "pick" && this.ask?.i === i && this.ask.h.includes(m.v)) { const g = this.gen; this.ask = null; return this.pump(g, m.v); }
    if (m.t === "play") { const k = m.k | 0; if (!this.gen) this.ack[i] = k; if (!M.playable(G, i) || !G.p[i].hand.includes(m.c)) return this.tell(i, this.state(i)); if (this.gen) { this.line = this.line.filter((q) => q.i !== i); return void this.line.push({ i, c: m.c, f: m.f, k }); } return this.throw(i, m.c, m.f); }
    if (m.t === "pass" && !this.gen && M.playable(G, i) && M.canPass(G, i) && G.p[i].hand.includes(m.c)) return this.pump(M.pass(G, i, m.c));
    if (!this.deciding) return; if (m.t === "loose" && M.score(G, i).sum) return this.pump(M.loose(G, i));
    if (m.t === "hold" && !M.spent(G)) { this.yes.has(i) ? this.yes.delete(i) : this.yes.add(i); if (this.on.every((k) => this.yes.has(k))) return this.pump(M.hold(G)); this.all((k) => ({ t: "nod", yes: [i, j].map((q) => (k === i ? q : 1 - q)).map((q) => this.yes.has(q)) })); }
  }
  // 相棒の番と重なって場が変わっていたら、出し直してもらう
  throw(i, c, f) { const A = M.catches(this.G, c, i, true); if (f != null && !A.some((q) => q.includes(f)) && A.length !== 1) return this.tell(i, this.state(i, 1)); if (f == null && A.length > 1) return this.tell(i, this.state(i, 1)); this.pump(M.play(this.G, i, c, A.some((q) => q.includes(f)) ? f : A[0]?.[0])); }
  get deciding() { return this.ph === "fight" && !this.gen && !this.G.over && M.ready(this.G) && M.able(this.G); }
  // いま誰が何をする所か
  state(i, late) { const G = this.G; if (this.ask) return { t: "wait", i: this.ask.i === i ? 0 : 1, c: this.ask.c, h: this.ask.h, v: this.view(i) }; if (this.deciding) return { t: "decide", must: M.spent(G), yes: [i, this.other(i)].map((k) => this.yes.has(k)), v: this.view(i) }; return { t: "go", late: late ? 1 : 0, v: this.view(i) }; }
  // 出来事を順に送りながら進める。きく所で止まる
  pump(g, ans) {
    this.gen = g; let a = g.next(ans); while (!a.done) { const q = a.value; if (q.ask) { this.ask = q; return this.all((i) => this.state(i)); } this.show(q); a = g.next(); }
    this.gen = null; const G = this.G; if (G.over) return this.won(G.over.win);
    if (this.line.length) { const { i, c, f, k } = this.line.shift(); this.ack[i] = k; if (M.playable(G, i) && G.p[i].hand.includes(c)) return this.throw(i, c, f); }
    if (M.ready(G)) { this.yes.clear(); if (!M.able(G)) return this.pump(M.strike(G)); } this.all((i) => this.state(i));
  }
  show(q) {
    const T = this.T; if (q.t === "loose") { if (q.d > T.big) { T.big = q.d; T.by = q.i; T.bn = q.w.L.map((y) => y.n).slice(0, 2).join("・"); } } if (q.t === "plan") T.rounds++;
    this.all((i) => { const side = (k) => (k === undefined ? undefined : k === i ? 0 : 1), o = { ...q, v: this.view(i) }; if ("i" in q) o.i = side(q.i); if (q.fx) o.fx = q.fx.map((f) => ({ ...f, i: side(f.i) })); delete o.S; if (q.t === "pass" && q.i !== i) o.new = q.c; return o; });
  }

  met() { this.all((i) => ({ t: "who", kit: this.kit(i), set: this.T.p.map((q) => !!q.id) })); if (this.on.every((i) => this.T.p[i].id)) this.reward(); }
  // ごほうび。2人同時に、それぞれのスマホで選ぶ
  reward(big) { this.ph = "gift"; this.gift = this.T.p.map((p, i) => (p.out ? null : R.gifts(this.T, i, this.r, big))); this.all((i) => this.given(i)); }
  given(i) { const g = this.gift[i]; return { t: "gift", ch: g.ch, n: g.n, mk: g.mk, done: !!g.got, kit: this.kit(i) }; }
  took(i, m) {
    const g = this.gift[i], C = m.c; if (g.got || !Array.isArray(C) || C.length !== Math.min(g.n, g.ch[0].length) || new Set(C).size !== C.length || !g.ch.some((L) => C.every((c) => L.includes(c)))) return; const k = g.mk && g.mk.flat()[m.m | 0]; if (g.mk && !k) return; g.got = [C, k];
    if (this.on.every((q) => this.gift[q].got)) { for (const q of this.on) { const [L, ink] = this.gift[q].got; this.give(q, L); if (ink) this.ink(ink); } this.gift = null; this.fork(); } else this.all((q) => (q === i ? { t: "done" } : { t: "mate", s: "選び終えた" }));
  }
  give(i, L) { const p = this.T.p[i], s = { ch: new Set(p.ch), lv: p.lv, g: p.g }; for (const c of L) gain(s, c); p.ch = [...s.ch]; }
  ink(q) { if (q.k === "nuku") { for (const c of q.C) if (!this.T.cut.includes(c)) { this.T.cut.push(c); delete this.T.mk[c]; } } else for (const c of q.C) if (!this.T.cut.includes(c)) this.T.mk[c] = q.k; }
  // 分かれ道。2人が同じ方を選んだら進む
  fork() { this.ph = "road"; this.votes = []; this.road = R.fork(this.T, this.r); this.all((i) => this.forked(i)); }
  forked(i) { return { t: "road", L: this.road, pick: [this.votes[i] ?? -1, this.votes[this.other(i)] ?? -1], kit: this.kit(i), save: R.pack(this.T) }; }
  chosen() {
    const A = this.on, v = this.votes[A[0]]; if (v === undefined || !A.every((i) => this.votes[i] === v)) return this.all((i) => ({ t: "picked", pick: [this.votes[i] ?? -1, this.votes[this.other(i)] ?? -1] })); const q = this.road[v], T = this.T; this.votes = [];
    if (q.foe) { T.foe = q.foe; T.met.push(q.foe.id); this.ph = "fight"; this.G = M.battle(T, q.foe, this.r); this.line = []; this.all((i) => ({ t: "meet", foe: q.foe, v0: v, kit: this.kit(i) })); return this.pump(M.open(this.G)); }
    this.ph = "stop"; this.stop = { k: q.stop, ev: q.ev, got: T.p.map(() => null), L: T.p.map((p, i) => (q.stop === "shop" && !p.out ? R.wares(T, i, this.r) : [])) }; this.all((i) => this.stopped(i));
  }
  stopped(i) { const s = this.stop, j = this.other(i); return { t: "stop", k: s.k, ev: s.ev, L: s.L[i], done: !!s.got[i], pick: s.k === "event" ? [this.votes[i] ?? -1, this.votes[j] ?? -1] : undefined, kit: this.kit(i) }; }
  // 寄り道。焚き火と闇市は1人ずつ、出来事は2人で同じ答えを選ぶ
  act(i, m) {
    const s = this.stop, T = this.T, p = T.p[i], A = this.on; if (s.got[i]) return; const heal = (n) => { T.life = Math.min(T.max, T.life + n); }, hurt = (n) => { T.life = Math.max(1, T.life - n); };
    if (s.k === "event") { if (![0, 1].includes(m.v)) return; this.votes[i] = m.v; if (!A.every((k) => this.votes[k] === m.v)) return this.all((k) => ({ t: "picked", pick: [this.votes[k] ?? -1, this.votes[this.other(k)] ?? -1] })); return this.happen(s.ev, m.v, heal, hurt); }
    if (s.k === "fire") { if (m.v === "rest") heal(A.length < 2 ? 14 : 8); else if (R.trains(p).includes(m.v)) p.lv[m.v] = Math.min(TOP, (p.lv[m.v] || 1) + 1); else return; }
    if (s.k === "shop" && m.v !== "no") { if (!s.L[i].includes(m.v) || T.life <= R.COST[CHARM[m.v].r]) return; hurt(R.COST[CHARM[m.v].r]); this.give(i, [m.v]); }
    s.got[i] = m.v; if (A.every((k) => s.got[k])) return this.onward(); this.all((k) => (k === i ? { t: "done", kit: this.kit(k) } : { t: "mate", s: m.v === "rest" ? "休んだ" : m.v === "no" ? "買わなかった" : s.k === "fire" ? "お守りを鍛えた" : "お守りを買った", kit: this.kit(k) }));
  }
  happen(ev, v, heal, hurt) {
    const T = this.T, r = this.r, A = this.on; let s = ""; if (ev === "jizo") { if (!v) { heal(10); s = "命+10"; } else { T.max -= 8; T.life = Math.min(T.life, T.max); const L = A.map((i) => { const c = R.topOne(T, i, r); this.give(i, [c]); return CHARM[c].n; }); s = `地蔵の礼 ${L.join("と")}`; } }
    if (ev === "cho") { if (v) { heal(4); s = "命+4"; } else if (r() < 0.55) { for (const i of A) for (let n = 0; n < 2; n++) { const L = R.trains(T.p[i]), c = L[Math.floor(r() * L.length)]; if (c) T.p[i].lv[c] = (T.p[i].lv[c] || 1) + 1; } s = "当たり お守りがLv+1"; } else { hurt(8); s = "外れ 命-8"; } }
    if (ev === "sumi") { if (!v) { hurt(5); for (let c = 0; c < 48; c++) if (KIND[c] === HIKARI) T.mk[c] = "bai"; s = "光5枚に倍札"; } else { for (let n = 0; n < 2; n++) { const q = R.inks(T, A[0], r).find((x) => x.k === "nuku"); if (q) this.ink(q); } s = "カス4枚を外した"; } }
    this.onward(s);
  }
  onward(s) { this.T.step++; this.stop = null; this.votes = []; if (s) this.all((i) => ({ t: "news", s, kit: this.kit(i) })); this.fork(); }
  // 戦いの終わり
  won(win) {
    const G = this.G, T = this.T; T.life = Math.max(0, G.life); G.p.forEach((p, i) => { T.p[i].ch = [...p.ch]; T.p[i].g = p.g; }); if (!win) return this.end(false); T.down++; if (T.foe.id === "oni") return this.end(true);
    T.life = Math.min(T.max, T.life + R.REST); T.step++; this.G = null; this.all((i) => ({ t: "won", rest: R.REST, kit: this.kit(i) })); this.reward(T.foe.hard);
  }
  end(won) { const T = this.T; this.ph = "end"; this.over = { win: won ? 0 : -1, team: T.p.map(() => 1), co: 1, won, who: T.p.map((p) => p.id), foe: T.foe.id, step: T.step, down: T.down, big: T.big, bn: T.bn, by: T.by, rounds: T.rounds, left: T.life }; }
  // 1人抜けた。残った人がそのまま1人で続ける
  leave(i) {
    const T = this.T, p = T.p[i]; if (!p || p.out || this.on.length < 2) return false; p.out = true; const j = this.on[0]; this.yes.clear(); this.line = this.line.filter((q) => q.i !== i); this.tell(j, { t: "bye", kit: this.kit(j) });
    if (this.ph === "lead") { if (T.p[j].id) this.met(); } else if (this.ph === "gift") { if (this.gift[j].got) { const [L, ink] = this.gift[j].got; this.give(j, L); if (ink) this.ink(ink); this.gift = null; this.fork(); } } else if (this.ph === "road") { if (this.votes[j] !== undefined) this.chosen(); } else if (this.ph === "stop") { if (this.stop.got[j]) this.onward(); else if (this.votes[j] !== undefined) this.act(j, { v: this.votes[j] }); }
    else if (this.ph === "fight") { M.part(this.G, i); M.ease(this.G); if (this.ask?.i === i) { const q = this.ask, g = this.gen; this.ask = null; this.pump(g, q.h[0]); } else if (!this.gen) this.pump((function* () {})()); }
    return true;
  }
  drive() {}
  tick(dt) { this.t += dt; }
}
