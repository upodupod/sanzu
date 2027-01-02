// 道連れ・弐(試作): 自分の山札を組みながら一の層を登る。1人か2人。進行は全部ここ。決まりは public/kumi-core.js
import * as M from "../public/kumi-core.js";
import * as R from "../public/kumi-road.js";
import { rng } from "./rng.js";

export class Kumi {
  static id = "kumi"; static fps = 10; static seats = 2; static least = 1; static hold = 180; // least: 1人でも始められる
  wait = 0; over = null; ph = "lead"; t = 0; G = null; gen = null; ask = null; line = []; votes = []; wish = []; todo = []; trove = null; stop = null;
  constructor({ seats, seed, load }) { this.r = rng(seed); this.q = seats.map(() => []); this.said = seats.map(() => -9); this.ack = seats.map(() => 0); this.T = R.revive(load, seats.length); if (this.T) this.fork(); else { this.T = R.start(seats.length); this.T.map = R.chart(this.r); } }
  get on() { return R.alive(this.T); }
  tell(i, o) { this.q[i].push(o); }
  all(f) { for (const i of this.on) { const o = typeof f === "function" ? f(i) : f; if (o) this.tell(i, o); } }
  frame(i) { const q = this.q[i]; if (!q?.length) return null; this.q[i] = []; return { q }; }
  other(i) { return this.T.p.length > 1 ? 1 - i : -1; }
  // 席 i から見た並び。自分が先、相棒があと
  pair(i, L) { return [i, this.other(i)].filter((k) => k >= 0).map((k) => L[k] ?? null); }
  side(i, k) { return k === undefined ? undefined : k === i ? 0 : 1; }
  kit(i) { const T = this.T; return { p: this.pair(i, T.p).map((p) => ({ id: p.id, deck: p.deck.map((q) => [...q]), ch: [...p.ch], out: !!p.out })), rel: [...T.rel], life: T.life, max: T.max, step: T.step }; }
  view(i) {
    const G = this.G, one = (p) => ({ h: [...p.hand], f: [...p.field], n: p.deck.length, d: [...p.disc], u: p.u, left: p.left, aid: p.aid, gave: p.gave, end: p.end, rage: p.rage, to: p.to, out: p.out, ch: [...p.ch] }), { life, ward, edge, dust, turn, played, hush, still, beads, cnt, at } = G, C = {}; for (const u in G.C) { const k = G.C[u]; C[u] = [k.c, k.x, this.side(i, k.i), k.m, k.b, k.k, k.v]; }
    return { k0: this.ack[i], C, cap: [...G.cap], gone: [...G.gone], aim: { ...G.aim }, foes: G.foes.map((f) => ({ ...f })), rel: [...G.rel], bet: G.bet && { ...G.bet, i: this.side(i, G.bet.i) }, plus: { ...G.plus }, soon: { ...G.soon }, life, max: G.max, ward, edge, dust, turn, played, hush, still, beads, cnt, at, p: this.pair(i, G.p).map(one), wish: this.pair(i, this.wish) };
  }
  // いまの画面をもう一度送る。つなぎ直しと、途中から見る時
  now(i) { return { gift: () => this.given(i), trove: () => this.found(i), road: () => this.forked(i), stop: () => this.stopped(i), fight: () => this.state(i) }[this.ph]?.(); }
  intro(i) { this.q[i] = []; return { me: i, n: this.on.length, ph: this.ph, kit: this.kit(i), set: this.T.p.map((q) => !!q.id), now: this.now(i), ...(this.ph === "fight" && { foe: this.T.foe }) }; }

  input(i, m) {
    if (this.over || this.T.p[i]?.out) return; const j = this.other(i), T = this.T;
    if (m.t === "yell") { if (j >= 0 && this.t - this.said[i] > 1.2 && [0, 1, 2, 3].includes(m.n)) { this.said[i] = this.t; this.tell(j, { t: "yell", n: m.n }); } return; }
    if (m.t === "lead" && this.ph === "lead" && R.LEADERS.includes(m.id) && !T.p[i].id) { Object.assign(T.p[i], { id: m.id, deck: R.deckOf(m.id) }); return this.met(); }
    if (m.t === "got" && this.ph === "gift") return this.took(i, m);
    if (m.t === "trove" && this.ph === "trove") return this.opened(i, m.v | 0);
    if (m.t === "vote" && this.ph === "road" && R.ways(T).includes(m.v)) { this.votes[i] = this.votes[i] === m.v ? undefined : m.v; return this.chosen(); }
    if (m.t === "lot" && ["road", "trove"].includes(this.ph)) return this.lot(); if (m.t === "look" && this.ph === "road") return void (j >= 0 && !T.p[j].out && T.map[m.s]?.[m.v] && this.tell(j, { t: "look", s: m.s, v: m.v })); // 地図のどこを見ているかを相棒に見せる
    if (m.t === "stop" && this.ph === "stop") return this.visit(i, m);
    if (this.ph !== "fight") return; const G = this.G;
    // 頼みごと。aid: 自分の場のこの札を助太刀で取って、give: その手札をちょうだい
    if (m.t === "wish" && j >= 0 && !G.p[j].out && ["aid", "give"].includes(m.k)) { const had = this.wish[i], ok = m.k === "aid" ? G.p[i].field.includes(m.c) : G.p[j].hand.includes(m.c); if (!ok) return; this.wish[i] = had?.c === m.c ? null : { k: m.k, c: m.c }; return this.all((k) => ({ t: "wish", i: this.side(k, i), w: this.pair(k, this.wish) })); }
    if (m.t === "lift") return void (j >= 0 && !G.p[j].out && (m.c === null || G.p[i].hand.includes(m.c)) && this.tell(j, { t: "lift", c: m.c })); // いま持ち上げている札を相棒に見せる
    if (m.t === "koi" && this.ask?.i === i) { const g = this.gen; this.ask = null; return this.pump(g, m.v ? "koi" : "go"); }
    if (m.t === "to" && G.foes[m.f]?.life > 0) { G.p[i].to = m.f; return; } // 斬りが向かう敵
    if (!["play", "ult", "pass", "end"].includes(m.t)) return; const q = { i, t: m.t, c: m.c, f: m.f, aid: !!m.aid, ...(m.t === "play" && { k: m.k | 0 }) };
    if (this.gen) { this.line = [...this.line.filter((z) => z.i !== i || z.t !== m.t), q]; return; } // 相棒が選んでいる間は順番待ち
    if (q.k !== undefined) this.ack[i] = q.k; if (!this.turn(i, q)) this.tell(i, this.state(i, m.t === "play"));
  }
  // できたら true。相棒の番と重なって場が変わっていたら、出し直してもらう
  turn(i, { t, c, f, aid }) {
    const G = this.G, go = (g) => { this.pump(g); return true; }; if (t === "ult") return M.canUlt(G, i) && go(M.ult(G, i)); if (t === "end") { if (G.p[i].end || G.p[i].out || G.over) return false; G.p[i].end = 1; return go((function* () {})()); }
    if (!G.p[i].hand.includes(c)) return false; if (t === "pass") return M.canPass(G, i) && go(M.pass(G, i, c)); if (!M.playable(G, i, c) || G.p[i].end) return false; const s = aid ? M.mateOf(G, i) : i; if (s < 0 || (aid && !M.canAid(G, i, c))) return false;
    const A = M.catches(G, i, c, s), hit = A.find((L) => L.includes(f)); if (!hit && (aid || (f == null ? A.length > 1 : A.length !== 1))) return false; return go(M.play(G, i, c, s, hit ? hit[0] : A[0]?.[0]));
  }
  // いま誰が何をする所か
  state(i, late) { if (this.ask) return { t: "koi?", i: this.side(i, this.ask.i), y: this.ask.y, k: this.ask.k, v: this.view(i) }; return { t: "go", late: late ? 1 : 0, v: this.view(i) }; }
  // 出来事を順に送りながら進める。きく所で止まる。抜けた人への問いは代わりに答える
  pump(g, ans) {
    this.gen = g; let a = g.next(ans); while (!a.done) { const q = a.value; if (q.ask) { if (this.T.p[q.i].out) { a = g.next("go"); continue; } this.ask = q; return this.all((i) => this.state(i)); } this.show(q); a = g.next(); }
    this.gen = null; const G = this.G; if (G.over) return this.won(G.over.win);
    let late = -1; while (this.line.length) { const q = this.line.shift(); if (q.k !== undefined) this.ack[q.i] = q.k; if (this.turn(q.i, q)) return; if (q.t === "play") late = q.i; }
    if (M.spent(G)) return this.pump(M.close(G)); this.all((i) => this.state(i, i === late));
  }
  // もう無い札の頼みごとを消す
  prune() { const G = this.G; this.wish = this.wish.map((w, i) => (w && (w.k === "aid" ? G.p[i].field.includes(w.c) : G.p[this.other(i)]?.hand.includes(w.c)) ? w : null)); }
  show(q) {
    this.prune(); if (q.t === "skill" && q.v > this.T.big && !["hana", "ao", "zoro"].includes(q.y)) { this.T.big = q.v; this.T.bn = M.YAKU[q.y].n; } if (q.t === "turn") this.T.rounds++;
    this.all((i) => { const o = { ...q, ...(typeof q.v === "number" && { n: q.v }), v: this.view(i) }; for (const k of ["i", "s"]) if (k in q) o[k] = this.side(i, q[k]); if (q.got) o.got = this.pair(i, q.got); if (q.lay) o.lay = this.pair(i, q.lay); return o; }); // v は台の様子。数字は n に移す
  }

  met() { this.all((i) => ({ t: "who", kit: this.kit(i), set: this.T.p.map((q) => !!q.id) })); if (!this.on.every((i) => this.T.p[i].id)) return; this.tasks((i) => R.boon(this.T, i, this.r)); }
  /* ---- することの列。札選び、お守り選び、捨てる、札効果を付ける、写す ---- */
  tasks(f, then = () => this.fork()) { this.then = then; this.ph = "gift"; this.todo = this.T.p.map((p, i) => (p.out ? [] : f(i))); if (this.on.every((i) => !this.todo[i].length)) return this.packed(); this.all((i) => this.given(i)); }
  given(i) { const L = this.todo[i]; return { t: "gift", q: L[0] || null, more: Math.max(0, L.length - 1), kit: this.kit(i), busy: this.on.some((k) => k !== i && this.todo[k].length) }; }
  took(i, m) { const q = this.todo[i][0]; if (!q || !R.settle(this.T, i, q, m.a)) return this.tell(i, this.given(i)); this.todo[i].shift(); if (this.on.every((k) => !this.todo[k].length)) return this.packed(); this.tell(i, this.given(i)); if (!this.todo[i].length) this.all((k) => (k === i ? null : { t: "mate", s: "選び終えた" })); }
  packed() { this.todo = []; const f = this.then; this.then = null; f?.(); }
  /* ---- 秘宝。2人で1つ ---- */
  treasure() { const L = R.relics(this.T, this.r); this.votes = []; if (!L.length) return this.fork(); this.ph = "trove"; this.trove = L; this.all((i) => this.found(i)); }
  found(i) { return { t: "trove", L: this.trove, pick: this.picks(i), kit: this.kit(i) }; }
  picks(i) { return this.pair(i, this.votes).map((v) => v ?? -1); }
  opened(i, v) { if (!this.trove[v]) return this.tell(i, this.found(i)); this.votes[i] = v; if (!this.on.every((k) => this.votes[k] === v)) return this.all((k) => ({ t: "picked", pick: this.picks(k) })); const k = this.trove[v]; this.trove = null; R.hold(this.T, k); this.all((q) => ({ t: "prize", k, kit: this.kit(q) })); this.fork(); }
  /* ---- 地図。2人が同じマスを選んだら進む ---- */
  fork() { this.ph = "road"; this.votes = []; this.back = structuredClone(this.T); this.all((i) => this.forked(i)); }
  forked(i) { return { t: "road", s: this.T.step, W: R.ways(this.T), pick: this.picks(i), kit: this.kit(i), save: R.pack(this.T) }; }
  // 途中でエラーが出た時に、最後に地図を見ていた所へ戻す。抜けた人は抜けたまま
  mend() { if (!this.back) return false; const gone = this.T.p.map((p) => p.out); this.T = structuredClone(this.back); gone.forEach((o, i) => o && (this.T.p[i].out = true)); this.G = this.gen = this.ask = this.trove = this.stop = this.over = this.then = null; this.todo = []; this.line = []; this.wish = []; this.ack.fill(0); this.fork(); return true; }
  // 意見が割れた時のくじ。どちらかの答えに決まる
  lot() { const A = this.on, L = A.map((i) => this.votes[i]); if (A.length < 2 || L.some((v) => v === undefined)) return; const v = L[Math.floor(this.r() * 2)]; this.all((i) => ({ t: "lot", v, pick: this.picks(i) })); for (const i of A) this.votes[i] = v; if (this.ph === "road") this.chosen(); else this.opened(A[0], v); }
  chosen() {
    const A = this.on, T = this.T, B = A.map((i) => this.votes[i]); if (B.length > 1 && B[0] !== B[1] && B.every((v) => v !== undefined) && R.twins(T, B[0], B[1])) for (const i of A) this.votes[i] = B[0]; const v = this.votes[A[0]]; if (v === undefined || !A.every((i) => this.votes[i] === v)) return this.all((i) => ({ t: "picked", pick: this.picks(i) }));
    const q = T.map[T.step][v]; this.votes = []; T.trail.push(v); if (q.id) return this.clash(q); T.step++; if (q.k === "chest") return this.treasure(); this.ph = "stop"; this.stop = { k: q.k, ev: q.ev, got: T.p.map(() => null), L: T.p.map((p, i) => (q.k === "shop" && !p.out ? R.wares(T, i, this.r) : null)) }; this.all((i) => this.stopped(i));
  }
  clash(q) { const T = this.T; T.foe = R.beast(T, T.step, q); this.ph = "fight"; this.G = M.battle(T, T.foe, this.r); this.line = []; this.wish = []; this.ack.fill(0); this.all((i) => ({ t: "meet", foe: T.foe, kit: this.kit(i), v: this.view(i) })); this.pump(M.open(this.G)); }
  /* ---- 寄り道。1人ずつ選ぶ ---- */
  stopped(i) { const s = this.stop; return { t: "stop", k: s.k, ev: s.ev, w: s.L[i], done: !!s.got[i], kit: this.kit(i) }; }
  visit(i, m) {
    const s = this.stop, T = this.T, p = T.p[i], again = () => this.tell(i, this.stopped(i)); if (s.got[i]) return again(); const mate = (w) => this.all((k) => (k === i ? null : { t: "mate", s: w, kit: this.kit(k) })); let job = [];
    if (s.k === "fire") { if (m.v === "rest") { T.life = Math.min(T.max, T.life + R.nap(T)); mate("休んだ"); } else if (m.v === "cut" && p.deck.length > R.FEWEST) job = [{ k: "cut", n: 3 }]; else return again(); }
    else if (s.k === "shop") {
      const w = s.L[i]; if (m.v === "no") s.cut ||= 0; else if (m.v === "cut") { const n = m.a | 0; if (T.life <= R.CUT || p.deck.length <= R.FEWEST || !p.deck[n]) return again(); p.deck.splice(n, 1); T.life -= R.CUT; mate("札を1枚手放した"); return this.all((k) => (k === i ? this.stopped(k) : null)); }
      else if (m.v === "card") { const c = w.L[m.a | 0], n = c && R.COST[R.rareOf(...c)]; if (!c || T.life <= n) return again(); w.L[m.a | 0] = null; p.deck.push(c); T.life -= n; mate("札を買った"); return this.tell(i, this.stopped(i)); } else if (m.v === "charm") { const c = w.ch[0], n = c && R.COSTC[M.CHARM[c].r]; if (!c || T.life <= n) return again(); w.ch = []; p.ch.push(c); T.life -= n; mate(`${M.CHARM[c].n}を買った`); return this.tell(i, this.stopped(i)); } else return again();
    } else { const o = Number.isInteger(m.v) && R.EVENT[s.ev].a[m.v]; if (!o) return again(); const q = R.happen(T, i, o[1], this.r); job = q.todo; s.o ||= []; s.o[i] = { a: o[0], s: o[2] || (q.good < 0 ? "外れ" : "当たり"), W: q.W, good: q.good }; mate(`「${o[0]}」を選んだ`); }
    s.got[i] = [job]; if (this.on.every((k) => s.got[k])) return this.onward(); this.tell(i, { t: "done", kit: this.kit(i) });
  }
  onward() { const s = this.stop, A = this.on; this.stop = null; if (s.o) this.all((k) => ({ t: "news", ...s.o[k], mate: s.o[A.find((j) => j !== k)], kit: this.kit(k) })); this.tasks((i) => s.got[i]?.[0] || []); }
  /* ---- 戦いの終わり ---- */
  won(win) {
    const G = this.G, T = this.T; T.life = Math.max(0, G.life); T.rel = T.rel.filter((k) => G.rel.includes(k)); this.G = null; if (!win) return this.end(false); T.down++; if (T.step === R.LAST) return this.end(true);
    const n = Math.min(R.rest(T), T.max - T.life), hard = T.foe.hard; T.life += n; T.step++; this.all((i) => ({ t: "won", rest: n, kit: this.kit(i) })); this.tasks((i) => R.prize(T, i, this.r, hard));
  }
  end(won) { const T = this.T; this.ph = "end"; this.over = { win: won ? 0 : -1, team: T.p.map(() => 1), co: 1, won, who: T.p.map((p) => p.id), deck: T.p.map((p) => p.deck.length), foe: T.foe.id, step: T.step, down: T.down, big: T.big, bn: T.bn, rounds: T.rounds, left: T.life, rel: [...T.rel] }; }
  // 1人抜けた。残った人がそのまま1人で続ける
  leave(i) {
    const T = this.T, p = T.p[i]; if (!p || p.out || this.on.length < 2) return false; p.out = true; const j = this.on[0], v = this.votes[j]; this.wish = []; this.line = this.line.filter((q) => q.i !== i); this.votes[i] = undefined; this.tell(j, { t: "bye", kit: this.kit(j) });
    if (this.ph === "lead") { if (T.p[j].id) this.met(); } else if (this.ph === "gift") { if (!this.todo[j].length) this.packed(); else this.tell(j, this.given(j)); } else if (this.ph === "trove") { if (v !== undefined) this.opened(j, v); else this.tell(j, this.found(j)); } else if (this.ph === "road") { if (v !== undefined) this.chosen(); else this.tell(j, this.forked(j)); } else if (this.ph === "stop") { if (this.stop.got[j]) this.onward(); }
    else if (this.ph === "fight") { const d = R.PACE, b = M.BOSS.includes(T.foe.id); M.part(this.G, i); M.ease(this.G, b ? d.boss[0][0] / d.boss[1][0] : d.hp[0] / d.hp[1], b ? d.boss[0][1] / d.boss[1][1] : d.at[0] / d.at[1]); if (this.ask?.i === i) { const g = this.gen; this.ask = null; this.pump(g, "go"); } else if (!this.gen) this.pump((function* () {})()); }
    return true;
  }
  drive() {}
  tick(dt) { this.t += dt; }
}
