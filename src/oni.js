// 鬼札: スマホ2台で1対1のこいこい。勝負は全部ここで進み、相手の手札と山札の中身は送らない
import { CHARM, GROUND, deal, def, gain, player, sees } from "../public/oni-core.js";
import { brain } from "../public/oni-cpu.js";
import { LIKE, charms, choose, early, marks, redo, take } from "../public/oni-trip.js";
import { rng } from "./rng.js";
export const LIFE = [50, 70, 100]; // 命。短い・ふつう・長い
const LEADERS = Object.keys(LIKE), LEAD = 60, THINK = 90, GIFT = 120; // 待つ秒数。過ぎたら代わりに決めて進める
const WIT = [[0.45, 0.5], [0.8, 0.9], [1, 1], [1, 1]]; // CPUの強さ。うっかりの少なさと、こいこいの強気

export class Oni {
  static id = "oni"; static fps = 10; static seats = 2; static hold = 180; // hold: 接続が切れた人を待つ秒数
  no = Math.random().toString(36).slice(2); // 試合の印。読みこみ直した人が同じ試合の戦闘ログを戻すのに使う
  wait = 0; over = null; ph = "lead"; t = 0; due = LEAD; n = 0; ask = null; gift = null; deals = 0;
  constructor({ seats, seed, len = 1, wit = 1, ground = "rand", was }) {
    const L = Object.keys(GROUND).filter((k) => k !== was); this.ground = Object.hasOwn(GROUND, ground) ? ground : L[seed % L.length]; // ランダムなら前の試合と別のステージ
    this.seats = seats; this.r = rng(seed); this.max = LIFE[len] || LIFE[1]; this.who = [null, null]; this.q = [[], []]; this.said = [-9, -9]; this.seen = [new Set(), new Set()];
    this.G = { turn: this.r() < 0.5 ? 0 : 1, mult: 1, carry: 0, field: [], deck: [], p: [player("", this.max), player("", this.max)] }; this.tally = [0, 1].map(() => ({ big: 0, bn: "", win: 0, koi: 0 }));
    const [sk, bo] = WIT[wit] || WIT[1]; this.mind = brain(sk, 40, bo); this.sub = brain(0.9, 24, 0.7); seats.forEach((s, i) => { if (s.cpu) this.who[i] = LEADERS[Math.floor(this.r() * LEADERS.length)]; });
  }
  // 席 i から見た台の上。自分がいつも先。相手の手札と山札は枚数だけ
  view(i) {
    const { G } = this, me = G.p[i], foe = G.p[1 - i], up = (o) => Object.fromEntries(Object.entries(o).filter(([k]) => this.seen[1 - i].has(k))), f = (p) => ({ cap: [...p.cap], life: p.life, x: p.x, by: p.by, koi: p.koi, base: p.base, n: p.hand.length, st: { ...p.st, ...(p.st.top && p === foe && { top: { p: up(p.st.top.p), x: up(p.st.top.x) } }) }, g: { ...p.g }, tmp: { ...p.tmp } });
    return { f: [...G.field], h: [...me.hand], d: G.deck.length, m: G.mult, c: G.carry || 0, p: [f(me), f(foe)], ...(me.ch.has("nozoki") && { o: [...foe.hand] }), ...(sees(G, i) && { top: G.deck.slice(0, sees(G, i)) }) };
  }
  // 相手のお守りは、効いて表になったものだけ。残りは枚数
  kit(i) { const L = [i, 1 - i].map((k) => this.G.p[k]), up = [...L[1].ch].filter((c) => this.seen[1 - i].has(c)); return { ch: [[...L[0].ch], up], lv: [{ ...L[0].lv }, Object.fromEntries(up.map((c) => [c, L[1].lv[c] || 1]))], hid: L[1].ch.size - up.length, mk: L.map((p) => ({ ...p.mk })), who: [this.who[i], this.who[1 - i]], max: this.max, n: this.deals }; }
  tell(i, o) { this.q[i].push(o); }
  both(f) { for (const i of [0, 1]) this.tell(i, f(i)); }
  asked(i) { const q = this.ask, mine = q.i === i, left = Math.max(1, Math.round(this.due - this.t)); return { t: "ask", a: q.ask, i: mine ? 0 : 1, n: this.n, left, v: this.view(i), ...(mine && { c: q.c, h: q.h, hand: q.hand, w: q.w }) }; }
  given(i) { const g = this.gift[i]; return { t: "gift", ch: g.ch, n: g.n, mk: g.mk, done: !!g.got, left: Math.max(1, Math.round(this.due - this.t)) }; }
  frame(i) { const q = this.q[i]; if (!q.length) return null; this.q[i] = []; return { q }; }
  intro(i) { this.q[i] = []; return { me: i, no: this.no, ph: this.ph, ground: this.ground, set: this.who.map((w) => !!w), kit: this.kit(i), v: this.view(i), left: Math.max(1, Math.round(this.due - this.t)), ...(this.ph === "gift" && { gift: this.given(i) }), ...(this.ph === "play" && this.ask && { ask: this.asked(i) }) }; }

  input(i, m) {
    if (this.over) return;
    if (m.t === "yell") { if (this.t - this.said[i] > 1.2 && [0, 1, 2, 3].includes(m.n)) { this.said[i] = this.t; this.tell(1 - i, { t: "yell", n: m.n }); } return; }
    if (m.t === "give" && this.ph !== "lead") return this.end(1 - i, true);
    if (m.t === "lead" && this.ph === "lead" && LEADERS.includes(m.id)) { this.who[i] = m.id; return this.meet(); }
    if (m.t === "got" && this.ph === "gift") return this.take(i, m);
    if (m.t !== "a" || this.ph !== "play" || !this.ask || this.ask.i !== i || m.n !== this.n) return;
    const q = this.ask, p = this.G.p[i];
    if (q.ask === "play") { if (!p.hand.includes(m.v)) return; this.want = m.f; return this.go(m.v); }
    if (q.ask === "pick") return q.h.includes(m.v) ? this.go(m.v) : undefined;
    this.go(!!m.v);
  }
  // 途中退出。残った方の勝ちにして true。まだリーダーを選んでいる間は勝ち負けなし
  leave(i) { if (this.over || this.ph === "lead") return false; this.end(1 - i, true); this.over.left = true; return true; }
  meet() { if (this.who.every(Boolean)) { this.G.p.forEach((p, i) => (p.id = this.who[i])); this.both((i) => ({ t: "who", kit: this.kit(i) })); this.offer(-1); } }
  // お守りを5つから2つ(最初は3つ)。2局目からは札効果も3つから1つ。彫り師は1局目から。2組めからは引き直し用
  offer(win) {
    this.ph = "gift"; this.due = this.t + GIFT; const s = Math.min(5, this.deals), row = (p) => { const L = []; for (let n = 0; n <= redo(p.id); n++) L.push(charms({ ch: [...p.ch], lv: p.lv, mk: p.mk, s, me: p.id }, this.r, [], L.flat())); return L; };
    this.gift = this.G.p.map((p) => { const ch = row(p), mk = win >= 0 || early(p.id) ? Array.from({ length: 1 + redo(p.id) }, () => marks({ s, mk: p.mk, me: p.id }, this.r)).filter((L) => L.length) : []; return { ch, n: Math.min(take({ ch: [...p.ch], me: p.id }), ...ch.map((L) => L.length)), mk: mk.length ? mk : null, got: null }; }); this.both((i) => this.given(i)); // mk は48枚ぜんぶに札効果が付いたら無し
    this.seats.forEach((q, i) => q.cpu && this.pick(i)); this.settle();
  }
  // CPUと、時間切れの人の代わりに選ぶ
  pick(i) { const g = this.gift[i], p = this.G.p[i], T = { ch: [...p.ch], me: p.id }, L = g.ch.length > 2 && g.ch[0].every((c) => CHARM[c].r === 1 && !p.ch.has(c)) ? g.ch[1] : g.ch[0]; g.got = [g.pre || choose(T, L, this.r, g.n), g.mk && g.mk[0][Math.floor(this.r() * g.mk[0].length)]]; }
  take(i, m) { const g = this.gift[i], C = m.c; if (g.got || !Array.isArray(C) || C.length !== g.n || new Set(C).size !== g.n || !g.ch.some((L) => C.every((c) => L.includes(c)))) return; const k = g.mk && Number.isInteger(m.m) && g.mk.flat()[m.m]; if (g.mk && !k) return void (g.pre = [...C]); g.got = [[...C], k || null]; this.settle(); }
  settle() { if (!this.gift.every((g) => g.got)) return; const L = this.gift.map((g) => g.got); L.forEach(([C, k], i) => { const p = this.G.p[i]; for (const c of C) gain(p, c); if (k) for (const q of k.C) p.mk[q] = k.k; }); this.gift = null; this.both((i) => ({ t: "got", c: L[i][0], kit: this.kit(i) })); this.start(); }
  start() { this.ph = "play"; this.back = structuredClone(this.G); this.deals++; this.g = deal(this.G, this.r); this.go(); }
  // 途中でエラーが出た時に、その局の頭へ戻す
  mend() { if (!this.back) return false; this.G = structuredClone(this.back); this.gift = this.ask = this.over = null; this.want = undefined; this.deals--; this.start(); return true; }
  // きかれるところまで進める
  go(ans) {
    this.ask = null; let a = this.g.next(ans);
    while (!a.done) {
      const q = a.value;
      if (q.ask) { if (q.ask === "pick" && q.hand && q.h.includes(this.want)) { a = this.g.next(this.want); continue; } this.ask = q; this.n++; this.due = this.t + THINK; return this.both((i) => this.asked(i)); }
      const T = this.tally[q.i], hit = q.t === "agari" ? q.d : q.t === "zap" ? q.n : 0; if (q.t === "koi") T.koi++; if (q.t === "agari") T.win++; if (T && hit > T.big) { T.big = hit; T.bn = q.w ? q.w.L.map((y) => y.n).slice(0, 2).join("・") : def(q.by).n; } this.show(q); a = this.g.next();
    }
    const o = this.G.over, dead = this.G.p.findIndex((p) => !p.life); if (dead >= 0) return this.end(1 - dead);
    if (o.win >= 0) this.G.turn = o.win; this.both((i) => ({ t: "end", win: o.win < 0 ? -1 : o.win === i ? 0 : 1, d: o.d, w: o.w, over: o.over })); if (o.win < 0) this.start(); else this.offer(o.win);
  }
  // 出来事を、それぞれの席から見た形で送る
  show(q) {
    for (const f of q.fx || []) if (f.c && !f.me) this.seen[f.i].add(f.c); if (q.t === "agari") for (const [, , k] of [...q.w.plus, ...q.w.xs]) if (CHARM[k]) this.seen[q.i].add(k);
    this.both((i) => { const side = (k) => (k === undefined ? undefined : k === i ? 0 : 1), foe = q.i !== i; return { ...q, i: side(q.i), fx: (q.fx || []).filter((f) => f.i === i || !f.me).map((f) => ({ ...f, i: side(f.i) })), ...(q.t === "yaku" && foe && { w: { L: q.w.L, sum: q.w.sum } }), hid: this.kit(i).hid, up: this.kit(i).lv[1], v: this.view(i) }; });
  }
  end(win, give) {
    const T = this.tally, G = this.G; this.ph = "end"; const name = (i) => (T[i].big * 2 >= this.max ? "一撃必殺" : T[i].koi >= 4 ? "勝負師" : T[i].win >= 4 ? "役者" : "");
    this.over = { win, give: !!give, who: this.who, rank: [win, 1 - win].map((i) => ({ i, v: i !== win && !give ? 0 : G.p[i].life, sub: T[i].bn ? `最大の一撃 ${T[i].bn}` : "", title: name(i) })), stats: [["最大の一撃", T.map((q) => q.big)], ["上がり", T.map((q) => q.win)], ["こいこい", T.map((q) => q.koi)]] };
  }
  drive() { const q = this.ask; if (q && this.ph === "play" && this.seats[q.i].cpu) this.act(this.mind); }
  act(mind) { const q = this.ask, G = this.G; const v = mind(G, q, this.r); if (q.ask === "play") this.want = G.want; this.go(v); }
  tick(dt) {
    this.t += dt; if (this.over || this.t < this.due) return;
    if (this.ph === "lead") { this.who = this.who.map((w) => w || LEADERS[Math.floor(this.r() * LEADERS.length)]); this.meet(); } else if (this.ph === "gift") { this.gift.forEach((g, i) => g.got || this.pick(i)); this.settle(); } else if (this.ph === "play" && this.ask) this.ask.ask === "koi" ? this.go(false) : this.act(this.sub);
  }
}