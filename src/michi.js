// 道連れ(試作): 2人か1人で道を進み、敵を1体ずつ倒す。進行は全部ここ。2人の手札はおたがいに見える
import { CHARM, TOP, gain } from "../public/oni-core.js";
import * as M from "../public/michi-core.js";
import * as R from "../public/michi-road.js";
import * as E from "../public/michi-event.js";
import { dice, law } from "../public/michi-day.js";
import { rng } from "./rng.js";

const WISH = ["out", "give", "take"]; // 頼みごと: 出して、ちょうだい、場の札を取って
export class Michi {
  static id = "michi"; static fps = 10; static seats = 2; static least = 1; static hold = 180; // least: 1人でも始められる
  wait = 0; over = null; ph = "lead"; t = 0; G = null; gen = null; ask = null; line = []; votes = []; say = []; wish = []; gift = null; trove = null; stop = null; now = () => Date.now();
  constructor({ seats, seed, load, deep = 0, day = 0 }) {
    this.r = rng(seed); this.q = seats.map(() => []); this.said = seats.map(() => -9); this.ack = seats.map(() => 0); this.T = R.revive(load, seats.length); if (this.T) this.fork(); else { if (day) deep = 0; this.T = R.start(seats.length, deep, day); this.T.map = R.chart(this.die(1), deep, law(day)); }
  }
  // 乱数。今日の道連れは日付と段と用途で決まり、何をしたかに左右されない
  die(k) { return this.T.day ? dice(this.T.day, R.far(this.T), k) : this.r; }
  get on() { return R.alive(this.T); }
  tell(i, o) { this.q[i].push(o); }
  all(f) { for (const i of this.on) this.tell(i, typeof f === "function" ? f(i) : f); }
  frame(i) { const q = this.q[i]; if (!q?.length) return null; this.q[i] = []; return { q }; }
  other(i) { return this.T.p.length > 1 ? 1 - i : -1; }
  // 席 i から見た並び。自分が先、相棒があと
  pair(i, L) { return [i, this.other(i)].filter((k) => k >= 0).map((k) => L[k] ?? null); }
  side(i, k) { return k === undefined ? undefined : k === i ? 0 : 1; }
  kit(i) { const T = this.T; return { p: this.pair(i, T.p).map((p) => ({ id: p.id, ch: [...p.ch], lv: { ...p.lv }, g: { ...p.g }, u: p.u, out: !!p.out })), mk: { ...T.mk }, cut: [...T.cut], rel: [...T.rel], mix: [...T.mix], soft: T.soft, deep: T.deep, day: T.day, life: T.life, max: T.max, fl: T.fl, step: T.step }; }
  // 席 i から見た戦い。k0: 受け取った手の番号
  view(i) {
    const G = this.G, s = M.sees(G), one = (p) => ({ h: [...p.hand], left: p.left, u: p.u, out: p.out, gave: p.gave, to: p.to, ch: [...p.ch], g: { ...p.g }, ...(p.seal.length && { seal: [...p.seal] }) }), { life, koi, turn, chain, hurt, sore, koied, wave, half, hush, mute, doku, bead, sum, at, cnt } = G;
    return { k0: this.ack[i], f: [...G.field], d: G.deck.length, ka: G.deck.filter((c) => c > 47).sort((a, b) => a - b), out: [...G.out].sort((a, b) => a - b), cap: [...G.cap], aim: { ...G.aim }, ...(Object.keys(G.bake).length && { bake: { ...G.bake } }), tmp: { ...G.tmp }, m: G.mult, by: { ...G.by }, keep: { ...G.keep }, cnt, rel: [...G.rel], st: { ...G.st }, tn: { ...G.tn }, foes: G.foes.map((f) => ({ ...f })), life, koi, turn, chain, hurt, sore, koied, wave, half, hush, mute, doku, bead, sum, at, ...(G.sin && { sin: G.sin }), ...(G.read && { read: G.read }), p: this.pair(i, G.p).map(one), wish: this.pair(i, this.wish), ...(s && { top: G.deck.slice(0, s) }) };
  }
  intro(i) {
    this.q[i] = []; const p = { me: i, n: this.on.length, ph: this.ph, kit: this.kit(i), set: this.T.p.map((q) => !!q.id) }; if (this.ph === "gift") p.now = this.given(i); if (this.ph === "trove") p.now = this.found(i); if (this.ph === "road") p.now = this.forked(i); if (this.ph === "stop") p.now = this.stopped(i);
    if (this.ph === "fight") { p.v = this.view(i); p.foe = this.T.foe; p.now = this.state(i); } return p;
  }

  input(i, m) {
    if (this.over || this.T.p[i]?.out) return; const j = this.other(i);
    if (m.t === "yell") { if (j >= 0 && this.t - this.said[i] > 1.2 && [0, 1, 2, 3].includes(m.n)) { this.said[i] = this.t; this.tell(j, { t: "yell", n: m.n }); } return; }
    if (m.t === "lead" && this.ph === "lead" && R.LEADERS.includes(m.id) && !this.T.p[i].id) { this.T.p[i].id = m.id; return this.met(); }
    if (m.t === "got" && this.ph === "gift") return this.took(i, m);
    if (m.t === "trove" && this.ph === "trove") return this.opened(i, m.v | 0);
    if (m.t === "vote" && this.ph === "road" && R.ways(this.T).includes(m.v)) { this.votes[i] = this.votes[i] === m.v ? undefined : m.v; return this.chosen(); }
    if (m.t === "lot" && (["road", "trove"].includes(this.ph) || this.stop?.k === "event")) return this.lot(); if (m.t === "look" && this.ph === "road") return void (j >= 0 && !this.T.p[j].out && this.T.map[m.s]?.[m.v] && this.tell(j, { t: "look", s: m.s, v: m.v })); // 地図のどこを見ているかを相棒に見せる
    if (m.t === "stop" && this.ph === "stop") return this.visit(i, m);
    if (this.ph !== "fight") return; const G = this.G;
    if (m.t === "wish" && j >= 0 && !G.p[j].out && WISH.includes(m.k)) { const had = this.wish[i], ok = m.k === "take" ? G.field.includes(m.c) : G.p[j].hand.includes(m.c); if (!ok) return; this.wish[i] = had?.c === m.c && had.k === m.k ? null : { k: m.k, c: m.c }; return this.all((k) => ({ t: "wish", i: this.side(k, i), w: this.pair(k, this.wish) })); }
    if (m.t === "lift") return void (j >= 0 && !G.p[j].out && (m.c === null || G.p[i].hand.includes(m.c)) && this.tell(j, { t: "lift", c: m.c })); // いま持ち上げている札を相棒に見せる
    if (m.t === "pick" && this.ask?.i === i && this.ask.h.includes(m.v)) { const g = this.gen; this.ask = null; return this.pump(g, m.v); }
    if (m.t === "to" && G.foes[m.f]?.life > 0) { G.p[i].to = m.f; return; } // 斬りが向かう敵
    if (m.t === "play") { const k = m.k | 0; if (!this.gen) this.ack[i] = k; if (!M.playable(G, i) || !G.p[i].hand.includes(m.c)) return this.tell(i, this.state(i)); if (this.gen) { this.line = this.line.filter((q) => q.i !== i || q.t !== "play"); return void this.line.push({ i, t: "play", c: m.c, f: m.f, s: !!m.s, k }); } return this.turn(i, m) || this.tell(i, this.state(i, 1)); }
    if (this.gen) { if (["ult", "pass"].includes(m.t)) this.line = [...this.line.filter((q) => q.i !== i || q.t !== m.t), { i, t: m.t, c: m.c }]; return; } // 相棒が選んでいる間は順番待ち
    if (m.t === "ult" || m.t === "pass") return this.turn(i, m) || this.tell(i, this.state(i));
    // 放つか、こいこいか。2人が同じ方を選んだら決まる。手札が尽きたら放つだけなので1人の返事でよい
    if (m.t === "say" && this.deciding && ["loose", "hold"].includes(m.v)) { const must = M.spent(G); if (must && m.v === "hold") return; this.say[i] = this.say[i] === m.v ? undefined : m.v; if (this.say[i] && (must || this.on.every((k) => this.say[k] === m.v))) return this.pump(m.v === "loose" ? M.loose(G) : M.hold(G)); this.all((k) => ({ t: "nod", say: this.pair(k, this.say) })); }
  }
  // 相棒の番と重なって場が変わっていたら、出し直してもらう
  // できたら true。t: play 札を出す、ult 奥義、pass 渡す
  turn(i, { t, c, f, s }) {
    const G = this.G, go = (g) => { this.pump(g); return true; }; if (t === "ult") return M.canUlt(G, i) && go(M.ult(G, i)); if (!G.p[i].hand.includes(c)) return false; if (t === "pass") return M.canPass(G, i) && go(M.pass(G, i, c));
    if (!M.playable(G, i)) return false; if (s) return M.canSeal(G, c, f) && go(M.play(G, i, c, f, true)); if (c > 47) return go(M.play(G, i, c)); const A = M.catches(G, c, i, true), hit = A.some((q) => q.includes(f)); if (!hit && (f == null ? A.length > 1 : A.length !== 1)) return false; return go(M.play(G, i, c, hit ? f : A[0]?.[0]));
  }
  get deciding() { return this.ph === "fight" && !this.gen && !this.G.over && M.ready(this.G) && M.able(this.G); }
  // いま誰が何をする所か
  state(i, late) { const G = this.G; if (this.ask) return { t: "wait", i: this.side(i, this.ask.i), c: this.ask.c, n: this.ask.n, h: this.ask.h, v: this.view(i) }; if (this.deciding) return { t: "decide", must: M.spent(G), say: this.pair(i, this.say), v: this.view(i) }; return { t: "go", late: late ? 1 : 0, v: this.view(i) }; }
  // 出来事を順に送りながら進める。きく所で止まる。抜けた人への問いは代わりに答える
  pump(g, ans) {
    this.gen = g; let a = g.next(ans); while (!a.done) { const q = a.value; if (q.ask) { if (this.T.p[q.i].out) { a = g.next(q.h[0]); continue; } this.ask = q; return this.all((i) => this.state(i)); } this.show(q); a = g.next(); }
    this.gen = null; const G = this.G; if (G.over) return this.won(G.over.win);
    let late = -1; while (this.line.length) { const q = this.line.shift(); if (q.k !== undefined) this.ack[q.i] = q.k; if (this.turn(q.i, q)) return; if (q.t === "play") late = q.i; }
    if (M.ready(G)) { this.say = []; if (!M.able(G)) return this.pump(M.close(G)); } this.all((i) => this.state(i, i === late));
  }
  // かなった頼みごとと、もう無い札の頼みごとを消す
  prune() { const G = this.G; this.wish = this.wish.map((w, i) => (w && (w.k === "take" ? G.field.includes(w.c) : G.p[this.other(i)]?.hand.includes(w.c)) ? w : null)); }
  show(q) {
    const T = this.T; this.prune(); if (q.t === "loose" && q.d > T.big) { T.big = q.d; T.bn = q.L.map((y) => y.n).slice(0, 2).join("・"); } if (q.t === "turn") T.rounds++;
    this.all((i) => { const o = { ...q, ...(typeof q.v === "number" && { n: q.v }), v: this.view(i) }; // v は台の様子。技の数字は n に移す
      if ("i" in q) o.i = this.side(i, q.i); if (q.fx) o.fx = q.fx.map((f) => ({ ...f, i: this.side(i, f.i) })); if (q.got) o.got = this.pair(i, this.on.reduce((L, k, n) => ((L[k] = q.got[n]), L), [])); return o; });
  }

  met() { this.all((i) => ({ t: "who", kit: this.kit(i), set: this.T.p.map((q) => !!q.id) })); if (!this.on.every((i) => this.T.p[i].id)) return; R.boon(this.T, (k) => this.die(60 + k)); this.reward(); }
  // ごほうび。2人同時に、それぞれのスマホで選ぶ。next: このあと秘宝が何個から選べるか
  reward(next = 0) { this.ph = "gift"; this.after = this.T.down ? next : 3; this.top = next > 2 && this.T.down; this.gift = this.T.p.map((p, i) => (p.out ? null : R.gifts(this.T, i, this.die(10 + i)))); this.all((i) => this.given(i)); }
  given(i) { const g = this.gift[i]; return { t: "gift", ch: g.ch, n: g.n, mk: g.mk, done: !!g.got, kit: this.kit(i) }; }
  took(i, m) {
    const g = this.gift[i], C = m.c; if (g.got || !Array.isArray(C) || C.length !== Math.min(g.n, g.ch[0].length) || new Set(C).size !== C.length || !g.ch.some((L) => C.every((c) => L.includes(c)))) return this.tell(i, this.given(i)); const k = g.mk && g.mk.flat()[m.m | 0]; if (g.mk && !k) return this.tell(i, this.given(i)); g.got = [C, k]; // 受けとれない時は黙らず、選ぶ画面をもう一度送る
    if (this.on.every((q) => this.gift[q].got)) this.packed(); else this.all((q) => (q === i ? { t: "done" } : { t: "mate", s: "選び終えた" }));
  }
  packed() { for (const q of this.on) { const [L, ink] = this.gift[q].got; this.give(q, L); if (ink) this.ink(ink); } this.gift = null; if (this.after) this.treasure(this.after); else this.fork(); }
  give(i, L) { const p = this.T.p[i], s = { ch: new Set(p.ch), lv: p.lv, g: p.g }; for (const c of L) gain(s, c); p.ch = [...s.ch]; }
  ink(q) { if (q.k === "nuku") { for (const c of q.C) if (!this.T.cut.includes(c)) { this.T.cut.push(c); delete this.T.mk[c]; } } else for (const c of q.C) if (!this.T.cut.includes(c)) this.T.mk[c] = q.k; }
  // 秘宝選び。2人で1つ
  treasure(n) { const L = R.relics(this.T, this.die(20), n, this.top); this.top = 0; this.votes = []; if (!L.length) return this.fork(); this.ph = "trove"; this.trove = L; this.all((i) => this.found(i)); }
  found(i) { return { t: "trove", L: this.trove, first: !this.T.down, pick: this.picks(i), kit: this.kit(i) }; }
  picks(i) { return this.pair(i, this.votes).map((v) => v ?? -1); }
  poll(i, v) { this.votes[i] = v; if (this.on.every((k) => this.votes[k] === v)) return true; this.all((k) => ({ t: "picked", pick: this.picks(k) })); return false; }
  opened(i, v) { if (!this.trove[v]) return this.tell(i, this.found(i)); if (!this.poll(i, v)) return; const k = this.trove[v]; this.trove = null; R.hold(this.T, k); this.all((q) => ({ t: "prize", k, kit: this.kit(q) })); this.fork(); }
  // 地図。2人が同じマスを選んだら進む
  fork() { this.ph = "road"; this.votes = []; this.back = structuredClone(this.T); this.all((i) => this.forked(i)); }
  // 途中でエラーが出た時に、最後に地図を見ていた所へ戻す。抜けた人は抜けたまま
  mend() { if (!this.back) return false; const gone = this.T.p.map((p) => p.out); this.T = structuredClone(this.back); gone.forEach((o, i) => o && (this.T.p[i].out = true)); this.G = this.gen = this.ask = this.gift = this.trove = this.stop = this.over = null; this.line = []; this.say = []; this.wish = []; this.ack.fill(0); this.fork(); return true; }
  forked(i) { return { t: "road", s: this.T.step, W: R.ways(this.T), pick: this.picks(i), kit: this.kit(i), save: R.pack(this.T) }; }
  // 意見が割れた時のくじ。行き先、秘宝、出来事のどれでも、どちらかの答えに決まる
  lot() { const A = this.on, L = A.map((i) => this.votes[i]); if (A.length < 2 || L.some((v) => v === undefined)) return; const v = L[Math.floor(this.r() * 2)]; this.all((i) => ({ t: "lot", v, pick: this.picks(i) })); for (const i of A) this.votes[i] = v; if (this.ph === "road") this.chosen(); else if (this.ph === "trove") this.opened(A[0], v); else this.visit(A[0], { v }); }
  clash(q) { const T = this.T; T.foe = R.beast(T, T.step, q); T.soft = 0; this.ph = "fight"; this.G = M.battle(T, T.foe, this.r, T.day && ((n) => this.die(100 + n))); this.line = []; this.wish = []; this.say = []; this.all((i) => ({ t: "meet", foe: T.foe, kit: this.kit(i) })); this.pump(M.open(this.G)); }
  chosen() {
    const B = this.on.map((i) => this.votes[i]); if (B.length > 1 && B[0] !== B[1] && R.twins(this.T, B[0], B[1])) for (const i of this.on) this.votes[i] = B[0];
    const A = this.on, v = this.votes[A[0]]; if (v === undefined || !A.every((i) => this.votes[i] === v)) return this.all((i) => ({ t: "picked", pick: this.picks(i) })); const T = this.T, q = T.map[T.step][v]; this.votes = []; T.trail.push(v); if (T.step && T.rel.includes("waraji")) T.life = Math.min(T.max, T.life + 2);
    if (q.id) return this.clash(q); T.step++; if (q.k === "chest") return this.treasure(3);
    this.ph = "stop"; this.stop = { k: q.k, ev: q.ev, got: T.p.map(() => null), L: T.p.map((p, i) => (q.k === "shop" && !p.out ? R.wares(T, i, this.die(30 + i)) : [])), rel: q.k === "shop" ? R.relics(T, this.die(32), 1)[0] : undefined, n: 0 }; this.all((i) => this.stopped(i));
  }
  stopped(i) { const s = this.stop; return { t: "stop", k: s.k, ev: s.ev, n: s.n, L: s.L[i], rel: s.rel, done: !!s.got[i], pick: s.k === "event" ? this.picks(i) : undefined, kit: this.kit(i) }; }
  // 寄り道。焚き火と闇市は1人ずつ、出来事は同じ答えを選ぶものと別々に選ぶものがある
  visit(i, m) {
    const s = this.stop, T = this.T, p = T.p[i], A = this.on, again = () => this.tell(i, this.stopped(i)); if (s.got[i]) return again(); const heal = (n) => { T.life = Math.min(T.max, T.life + n); }, hurt = (n) => { T.life = Math.max(1, T.life - n); }; let word = "";
    if (s.k === "event") return m.n === undefined || m.n === s.n ? this.answer(i, m.v) : undefined; // n: 何回目の問いへの答えか。2度押しを次の問いに回さない
    if (s.k === "fire") { if (m.v === "rest") { if (T.rel.includes("keppan")) return again(); heal(R.nap(T)); word = "休んだ"; if (T.rel.includes("hibachi")) this.train(i, 1); } else if (R.trains(p).includes(m.v)) { p.lv[m.v] = Math.min(TOP, (p.lv[m.v] || 1) + 1); word = `${CHARM[m.v].n}を鍛えた`; } else if (m.v === "no" && T.rel.includes("keppan") && !R.trains(p).length) word = "先へ進む"; else return again(); }
    if (s.k === "shop") { const rel = s.rel && m.v === "rel", n = rel ? R.COSTR[M.RELIC[s.rel].r] : CHARM[m.v] ? R.COST[CHARM[m.v].r] : 0; if (m.v === "no") word = "何も買わなかった"; else if ((!rel && !s.L[i].includes(m.v)) || T.life <= n) return again(); else { hurt(n); if (rel) { word = `${M.RELIC[s.rel].n}を買った`; R.hold(T, s.rel); s.rel = undefined; } else { this.give(i, [m.v]); word = `${CHARM[m.v].n}を買った`; } } }
    s.got[i] = m.v; if (A.every((k) => s.got[k])) return this.onward(); this.all((k) => (k === i ? { t: "done", kit: this.kit(k) } : { t: "mate", s: word, rel: s.rel, kit: this.kit(k) }));
  }
  train(i, n) { const p = this.T.p[i], r = this.die(40 + i); for (let k = 0; k < n; k++) { const L = R.trains(p), c = L[Math.floor(r() * L.length)]; if (c) p.lv[c] = (p.lv[c] || 1) + 1; } }
  answer(i, v) {
    const s = this.stop, D = E.EVENT[s.ev], ids = this.pair(i, this.T.p).filter((p) => p && !p.out).map((p) => p.id); if (E.apart(s.ev, ids)) return this.apart(i, v, E.opts(s.ev, ids)); const o = Number.isInteger(v) && E.opts(s.ev, ids, s.n)[v]; if (!o || !this.poll(i, v)) return; if (o[3] === undefined) return this.occur(o[1], o[2]);
    if (this.die(45 + s.n)() < o[3]) return this.occur(...D.lose); if (++s.n >= D.step.length) return this.occur(o[1], o[2]); const q = R.occur(this.T, o[1], this.die(50 + s.n)); this.votes = []; this.all((k) => ({ t: "news", s: o[2], W: q.W, good: q.good, kit: this.kit(k) })); this.all((k) => this.stopped(k)); // 続きがある
  }
  // 1人ずつ別々に選ぶ。2人とも決めたら順に起こして見せる
  apart(i, v, O) {
    if (!Number.isInteger(v) || !O[v]) return; const s = this.stop, A = this.on; this.votes[i] = v; s.o ||= []; s.o[i] = O[v]; if (A.some((k) => this.votes[k] === undefined)) return this.all((k) => ({ t: "picked", pick: this.picks(k) }));
    const q = []; for (const k of A) { const o = R.occur(this.T, s.o[k][1], this.die(55 + k), [k]); q[k] = { a: s.o[k][0], s: s.o[k][2] || (o.good < 0 ? "外れ" : "当たり"), W: o.W, good: o.good }; } this.stop = null; this.votes = []; this.all((k) => ({ t: "news", ...q[k], mate: q[A.find((j) => j !== k)], kit: this.kit(k) })); this.fork();
  }
  occur(L, s) { const T = this.T, o = R.occur(T, L, this.die(58)); if (!o.fight) return this.onward({ s: s || (o.good < 0 ? "外れ" : "当たり"), W: o.W, good: o.good }); T.step--; this.stop = null; this.votes = []; this.all((i) => ({ t: "news", s, W: [], good: -1, kit: this.kit(i) })); const F = M.FLOOR[T.fl].foe; this.clash({ k: "hard", id: F[Math.floor(this.die(59)() * F.length)] }); }
  onward(o) { this.stop = null; this.votes = []; if (o) this.all((i) => ({ t: "news", ...o, kit: this.kit(i) })); this.fork(); }
  // 戦いの終わり
  won(win) {
    const G = this.G, T = this.T; T.life = Math.max(0, G.life); T.rel = T.rel.filter((k) => G.rel.has(k)); G.p.forEach((p, i) => { T.p[i].ch = [...p.ch, ...p.seal]; T.p[i].g = p.g; T.p[i].u = p.u; }); if (!win) return this.end(false); T.down++; const boss = M.BOSS.includes(T.foe.id); if (boss && T.fl === R.FLOORS - 1) return this.end(true);
    if (boss) { const n = R.descend(T, this.die(2)); this.G = null; this.all((i) => ({ t: "won", rest: n, boss: 1, kit: this.kit(i) })); return this.reward(3); }
    const n = R.rest(T); T.life = Math.min(T.max, T.life + n); T.step++; this.G = null; this.all((i) => ({ t: "won", rest: n, kit: this.kit(i) })); this.reward(T.foe.hard ? 2 : 0);
  }
  end(won) { const T = this.T; this.ph = "end"; this.over = { win: won ? 0 : -1, team: T.p.map(() => 1), co: 1, won, who: T.p.map((p) => p.id), foe: T.foe.id, step: R.far(T), down: T.down, big: T.big, bn: T.bn, rounds: T.rounds, left: T.life, rel: [...T.rel], deep: T.deep, day: T.day }; }
  // 1人抜けた。残った人がそのまま1人で続ける
  leave(i) {
    const T = this.T, p = T.p[i]; if (!p || p.out || this.on.length < 2) return false; p.out = true; const j = this.on[0], v = this.votes[j]; this.say = []; this.wish = []; this.line = this.line.filter((q) => q.i !== i); this.votes[i] = undefined; this.tell(j, { t: "bye", kit: this.kit(j) });
    if (this.ph === "lead") { if (T.p[j].id) this.met(); } else if (this.ph === "gift") { if (this.gift[j].got) this.packed(); } else if (this.ph === "trove") { if (v !== undefined) this.opened(j, v); else this.tell(j, this.found(j)); } else if (this.ph === "road") { if (v !== undefined) this.chosen(); else this.tell(j, this.forked(j)); } else if (this.ph === "stop") { if (this.stop.k === "event") { this.votes = []; this.tell(j, this.stopped(j)); } else if (this.stop.got[j]) this.onward(); }
    else if (this.ph === "fight") { M.part(this.G, i); M.ease(this.G, 1 / M.DUO.hp[T.fl], 1 / M.DUO.at[T.fl]); if (this.ask?.i === i) { const q = this.ask, g = this.gen; this.ask = null; this.pump(g, q.h[0]); } else if (!this.gen) this.pump((function* () {})()); }
    return true;
  }
  drive() {}
  tick(dt) { this.t += dt; }
}
