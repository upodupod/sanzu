// 魂撃ち: クラスを選び、動くと勝手に攻撃する。1戦ごとに力を取って育つ。決めた点数を先に取った人の勝ち
import { GOAL, CARDS, CLASS, COMBO, ODD, STAGES, SLOT, EVO, Field, base, FREE, beyond, combos, evos, fogAt, gain, roster, sum, tops } from "../public/tama-core.js";
import { camps, place, sow, spots } from "./maps.js";
import { rng, r2 } from "./rng.js";
import { honor, table } from "./honor.js";
import { apart } from "../public/skin.js";
import { KIN } from "../public/kin.js";
import { pack, sub } from "../public/kin-net.js";
import { edge } from "../public/tama-fiend.js";
import { GOAL as SEVEN, daily } from "../public/tama-day.js";
const GOLD = 3, PICK = 14, MORE = 6, CHOOSE = 30, SPLIT = 20, KINDS = Object.keys(CLASS), PLACES = Object.keys(STAGES);
const LONG = [0, 0, 0.12, 0.6, 1.6, 2.6, 3.6, 4.6, 5.4, 6.2, 7, 7.8, 8.6]; // 何戦目かごとの、増える体力の割合。力が重なっても一瞬で終わらないように
const GAIN = (n) => (n < 3 ? 1 : n < 7 ? 2 : 3); // 何戦目のあとに力をいくつ取れるか。撃破なしの人はもう1つ
const ROUNDS = { 2: 1.2, 3: 0.87, 4: 0.82, duo: 0.57 }, USUAL = 9.1; // 1点あたり何戦かかるか。長い試合ほど、育ち方をゆっくりにする
const sumTo = (f, a) => { let v = 0; for (let k = 1; k <= a; k++) v += f(k); return v + f(Math.floor(a) + 1) * (a % 1); }, at = (L, a) => { const k = Math.min(L.length - 1, Math.floor(a)), z = L[Math.min(L.length - 1, k + 1)]; return L[k] + (z - L[k]) * (a % 1); };
// 人数で変わる有利不利を、命と攻撃の量でならす。大勢だと、近づいて戦う骸は囲まれ、まとめて当てる羅刹は得をする
export const CROWD = { 2: { bomb: 1.19, kama: 0.84, gun: 1.08, rei: 1.19, ten: 0.84, tanu: 1.07, hebi: 0.93, kaji: 1.01, moku: 1.01, kapa: 0.92, biwa: 0.94, kubi: 1.2, nue: 0.92 }, 3: { kama: 0.91, gun: 1.09, rei: 1.02, bomb: 1.1, ten: 0.89, tanu: 1.07, hebi: 0.99, kaji: 0.98, moku: 1.06, kapa: 0.95, biwa: 0.85, kubi: 1.23, nue: 1.1 }, 4: { kama: 1.07, gun: 1.28, rei: 1.03, bomb: 1.13, ten: 0.89, tanu: 1.1, hebi: 0.94, kaji: 1.03, moku: 1.15, kapa: 1.01, biwa: 0.84, kubi: 1.14, nue: 1.11 }, duo: { kama: 0.74, gun: 1.13, bomb: 1.2, rei: 1.2, ten: 0.91, tanu: 1.08, hebi: 0.91, kaji: 1.03, moku: 1.08, kapa: 1.07, biwa: 0.82, kubi: 1.06, nue: 0.98 } };
export class Tama {
  static id = "tama"; static fps = 30;
  wait = 0.1; over = null;
  constructor({ seats, seed, goal = GOAL, size = 0, stage = "rand", duo = 0, team = null, rise = 1, day = 0 }) {
    const D = day ? daily(day) : null; if (D) { goal = SEVEN; size = 1; stage = D.stage; duo = 0; seed = D.seed; } // 今日の魂撃ち: 決まりは全部その日の物
    const split = !!(duo || team) && seats.length === 4; this.team = split ? team : null; this.side = seats.map(() => null); // 2対2。組は毎試合、始まる前にめいめいが選ぶ(0:青組 1:赤組)。rise: 倒れた味方を助け起こせるか
    this.rise = split && rise ? 1 : 0;
    Object.assign(this, { seats, goal, size, pickStage: stage, r: rng(seed), n: 0, k: 0, bag: [], king: -1, won: null, f: null, stage: null }); this.c = seats.map(() => ({})); this.cls = seats.map(() => null); this.skin = seats.map(() => 0); this.dan = seats.map(() => 0); this.sc = seats.map(() => 0); this.ks = seats.map(() => 0); this.ou = seats.map(() => 0); this.log = seats.map(() => ({ dmg: 0, took: 0, big: 0, blow: 0, ult: 0, crown: 0, first: 0, live: 0, fog: 0, row: 0, heal: 0 })); this.u = seats.map(() => ({ q: 0, qk: 0, picks: 0, offer: [], got: [] })); this.menu = roster((a) => this.mix(a)); // この試合に出る進化の顔ぶれ
    this.pace = Math.min(1, USUAL / (goal * ROUNDS[split ? "duo" : seats.length]));
    if (D) { this.day = D; this.cls = [D.c, ...D.foes].slice(0, seats.length); return this.to("class", 3.4); }
    split && !team ? this.to("side", SPLIT) : this.to("class", CHOOSE);
  }
  // 組分け。人が先、CPUはあいた所へ。選ばなかった人も、あいた所へ
  part() { const T = [...this.side], room = (t) => 2 - T.filter((x) => x === t).length, late = this.mix(T.flatMap((t, i) => (t === null ? [i] : []))).sort((a, b) => !!this.seats[a].cpu - !!this.seats[b].cpu); for (const i of late) T[i] = room(0) === room(1) ? (this.r() < 0.5 ? 0 : 1) : room(0) > room(1) ? 0 : 1; this.team = T; }
  setup() {
    this.n++; if (!this.bag.length) this.bag = this.mix(PLACES); this.stage = STAGES[this.pickStage] ? this.pickStage : this.bag.pop(); this.m = place(this.stage, this.size, this.seats.length, this.r); if (this.day) this.m.odd = this.day.odd; else if (this.n > 2 && this.n % 2) { if (!this.odds?.length) this.odds = this.mix(Object.keys(ODD)); this.m.odd = this.odds.pop(); } if (this.m.odd === "hozuki") sow(this.m, this.seats.length, this.r); const S = this.team ? camps(this.team, this.n, this.m.w, this.m.h) : spots(this.seats.length, this.m.w, this.m.h);
    // 賞金首: ひとりだけ先頭の人。倒すと2点
    const top = Math.max(...this.sc), L = this.sc.flatMap((n, i) => (n === top ? [i] : [])); this.king = top > 0 && L.length === 1 ? L[0] : -1;
    if (this.team) { const T = this.seats.map((_, i) => this.sum(i)), b = Math.max(...T), A = this.seats.flatMap((_, i) => (T[i] === b ? [i] : [])); this.king = A.length === 2 ? A.reduce((x, y) => (this.sc[y] > this.sc[x] || (this.sc[y] === this.sc[x] && this.n % 2) ? y : x)) : -1; }
    this.f = new Field({ ...this.m, who: this.cls.map((cls, i) => ({ cls, cards: this.c[i], hard: CROWD[this.team ? "duo" : this.seats.length]?.[cls] || 1 })), spots: this.team ? S : this.seats.map((_, i) => S[(i + this.n) % S.length]), team: this.team, rise: this.rise, rnd: this.r, king: this.king, ou: this.ou, tough: (this.team ? 1.8 : this.seats.length === 2 ? 1.75 : 1.4) * (1 + at(LONG, 1 + (this.n - 1) * this.pace)) });
    // 最終決戦: だれかがあと1点なら、全員の奥義が満ちた状態で始まる
    this.last = this.n > 1 && this.seats.some((_, i) => this.sum(i) >= this.goal - 1); if (this.last) for (const p of this.f.p) p.ou = 1;
    for (const p of this.f.p) { const e = this.fiend(p.i); p.max = p.hp = Math.round(p.max * e.hp); p.ou = Math.max(p.ou, e.ou); }
    this.won = null; this.to("ready", this.n === 1 ? 4.3 : this.m.odd && !this.day ? 3.1 : 2.4);
  }
  // CPUの「鬼」の段。人と組んだCPUには付かない
  fiend(i) { const s = this.seats[i]; return edge(s.cpu && !this.seats.some((q, j) => !q.cpu && this.ally(i, j)) ? s.deep | 0 : 0); }
  // 始まりから持っている力
  gifts() { this.seats.forEach((_, i) => { const u = this.u[i]; for (let n = this.fiend(i).gift; n > 0; n--) { const L = this.deal(i).filter((k) => CARDS[k]), k = this.next(i, L) || L[0]; if (!k) return; this.c[i] = gain(this.c[i], k, this.menu[this.cls[i]]); if (!u.got.includes(k)) u.got.push(k); } }); }
  ally(a, b) { return a === b || (!!this.team && a >= 0 && b >= 0 && this.team[a] === this.team[b]); }
  // 組の点。組がなければ、その人の点
  sum(i) { return this.sc.reduce((a, n, j) => a + (this.ally(i, j) ? n : 0), 0); }
  mix(a) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(this.r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  to(ph, t) { this.ph = ph; this.t = t; this.v = (this.v || 0) + 1; }
  // 顔ぶれのうち、まだ進化していない合体技。3つ進化したら空
  open(i) { const c = this.c[i]; return evos(c).length < SLOT ? this.menu[this.cls[i]].filter((k) => !(c[`*${k}`] > 1)) : []; }
  // 育てている途中の合体技から、足りない力を1つ選ぶ。進んでいるものほど選ばれやすい
  next(i, all) {
    const c = this.c[i], L = this.open(i).filter((k) => sum(k, c)).map((k) => [COMBO[k].need.filter((q) => all.includes(q)), (sum(k, c) + (c[`*${k}`] ? 1.5 : 0)) ** 2]).filter((q) => q[0].length);
    let x = this.r() * L.reduce((a, q) => a + q[1], 0); const T = L.find((q) => (x -= q[1]) <= 0); return T && this.mix(T[0]).sort((a, b) => (c[a] ? 1 : 0) - (c[b] ? 1 : 0))[0];
  }
  // この戦のあとに取れる数。ふだんの試合の何戦目にあたるかで決まる。長い試合でも、毎戦1つは取れる
  gain() { const f = (n) => Math.round(sumTo(GAIN, n * this.pace)); return Math.max(1, f(this.n) - f(this.n - 1)); }
  // 3枚。進化した技があれば1枚はその極、1枚は必ず今の力の続き、のこりは顔ぶれの材料と基礎の力。3つ進化したあとは、極と基礎の力だけ。not: 引き直しの前に並んでいた札
  deal(i, not = []) {
    const c = this.c[i], cls = this.cls[i], live = this.open(i), fresh = (L) => { const a = L.filter((k) => !not.includes(k)); return a.length ? a : L; }, tops = this.mix(fresh(evos(c).filter((k) => c[`*${k}`] === 2).map((k) => `!${k}`)));
    let all = [...new Set([...live.flatMap((k) => COMBO[k].need), ...base(cls, c)])].filter((k) => (c[k] || 0) < CARDS[k].max); { const L = all.filter((k) => !not.includes(k)); if (L.length > 2) all = L; } if (beyond(c)) { const L = FREE.filter((k) => !not.includes(k)); all = [...L, ...this.mix(FREE.filter((k) => not.includes(k))).slice(0, Math.max(0, 3 - L.length))]; }
    const out = tops.slice(0, live.length ? 1 : 2), first = this.next(i, all), pull = (ok) => { const L = all.filter((k) => !out.includes(k) && ok(k)); if (L.length && out.length < 3) out.push(L[Math.floor(this.r() * L.length)]); };
    if (first) out.push(first); if (live.length) { if (!out.some((k) => CARDS[k]?.cls)) pull((k) => CARDS[k].cls); if (this.r() < 0.55) pull((k) => live.some((q) => COMBO[q].need.includes(k))); pull((k) => !CARDS[k].cls); } while (out.length < Math.min(3, all.length + tops.length)) { const n = out.length; pull(() => true); if (out.length === n) { const k = tops.find((q) => !out.includes(q)); if (!k) break; out.push(k); } }
    return this.mix(out);
  }
  // 金の夜: 顔ぶれの合体技が、まるごと並ぶ。もうそろっているものの代わりには、極かふつうの力
  feast(i, not = []) {
    const c = this.c[i], L = this.open(i).filter((k) => !c[`*${k}`]).map((k) => `*${k}`), own = this.mix(L.filter((k) => !not.includes(k))), T = evos(c).filter((k) => c[`*${k}`] === 2).map((k) => `!${k}`);
    return this.mix([...new Set([...own, ...this.mix(T), ...this.deal(i, not), ...L])].slice(0, 3));
  }
  input(i, m) {
    const u = this.u[i];
    if (m.t === "side" && this.ph === "side" && [0, 1].includes(m.k)) { if (this.side[i] !== m.k && this.side.filter((t) => t === m.k).length < 2) { this.side[i] = m.k; this.v++; } }
    else if (m.t === "cls" && this.ph === "class" && Object.hasOwn(CLASS, m.c)) { this.dan[i] = [1, 2, 3, 4, 5, 6].includes(m.g) ? m.g : 0; const k = [1, 2, 3].includes(m.k) ? m.k : 0; if (this.day) { m.c = this.cls[i]; if (m.go) this.t = Math.min(this.t, 0.15); } if (this.cls[i] !== m.c || this.skin[i] !== k) { this.cls[i] = m.c; this.skin[i] = k; this.v++; } }
    else if (m.t === "pick" && this.ph === "pick" && u.picks > 0 && u.offer[m.n | 0]) { const k = u.offer[m.n | 0], c = this.c[i]; const o = (this.c[i] = gain(c, k, this.menu[this.cls[i]])); for (const [f, z] of [[tops, "!"], [evos, "^"], [combos, "*"]]) for (const q of f(o)) if (!f(c).includes(q)) u.got.push(z + q); for (const q in o) if (q[0] !== "*" && o[q] !== c[q]) u.got.push(q); u.picks--; u.offer = u.picks ? this.deal(i) : []; if (!u.offer.length) u.picks = 0; this.v++; }
    else if (m.t === "redo" && this.ph === "pick" && u.picks > 0 && u.redo > 0) { u.redo--; u.offer = u.offer.some((k) => k[0] === "*") ? this.feast(i, u.offer) : this.deal(i, u.offer); this.v++; } // 引き直し。1戦ごとに1回
    else if (m.t === "yell") { if (!this.f || this.k < (u.hush || 0) || !["ready", "fight", "end"].includes(this.ph)) return; u.hush = this.k + 60; u.yells = (u.yells || 0) + 1; this.f.say("yell", i, u.yells); } // 挑発。2秒に1回まで
    else if ((m.t === "mv" || m.t === "dash" || m.t === "ult") && this.f) { const f = this.f.p[i]; u.q = m.q | 0; u.qk = 0; if (m.t === "mv") f.a = Number.isFinite(m.a) ? m.a : null; else if (this.ph === "fight") m.t === "ult" ? this.f.burst(i) : (Number.isFinite(m.s) && (f.z.tap = m.s), this.f.rush(i, 1)); }
  }
  tick(dt) {
    if (this.over) return; this.k++; for (const u of this.u) u.qk++; this.t -= dt;
    if (this.ph === "side") { if (this.side.every((t, i) => t !== null || this.seats[i].cpu || this.seats[i].away)) this.t = Math.min(this.t, 1.3); if (this.t <= 0) { this.part(); this.to("class", CHOOSE); } return; }
    if (this.ph === "class") {
      if (!this.day && this.cls.every((c, i) => c || this.seats[i].away)) this.t = Math.min(this.t, 0.9); if (this.t > 0) return;
      this.cls = this.cls.map((c) => c || KINDS[Math.floor(this.r() * KINDS.length)]); this.skin = apart(this.cls, this.skin); this.gifts(); return this.setup();
    }
    if (this.ph === "ready") { if (this.t <= 0) this.to("fight", 99); return; }
    if (this.ph === "pick") { if (this.t <= 0) for (const [i, u] of this.u.entries()) while (u.picks > 0) this.input(i, { t: "pick", n: 0 }); if (this.u.every((u, i) => !u.picks || this.seats[i].away)) this.t = Math.min(this.t, 0.5); if (this.t <= 0) this.setup(); return; }
    const f = this.f, slow = this.ph === "end" ? (this.t > 1.5 ? 0.22 : 0.6) : 1, late = fogAt(f) + 9; this.z = slow;
    for (const p of f.p) if (this.seats[p.i].away && this.ph === "fight" && (p.up = 0, p.alive)) { p.alive = false; f.out.unshift(p.i); f.ev.push(["die", p.i, -1, r2(p.x), r2(p.y), 6]); }
    // CPUだけが残ったら、見ている人を待たせないよう、すぐに霧を寄せる
    if (this.ph === "fight" && f.t < late && this.seats.some((s) => !s.cpu && !s.away) && f.p.every((p) => !p.alive || this.seats[p.i].cpu)) f.t = late;
    // 決着後のスローの間に、残った弾で倒しても点になる（相打ち）。だれかが勝ったあとは数えない
    const had = [...f.pts], was = this.top(); f.step(dt * slow); this.count(); const hit = f.pts.some((n, i) => n > had[i]);
    if (hit && was < 0) { f.pts.forEach((n, i) => (this.sc[i] += n - had[i])); this.v++; }
    const top = this.top(), live = f.p.filter((p) => p.alive), left = live.every((p) => this.ally(p.i, live[0].i));
    if (this.ph === "fight") { if (top >= 0) { this.won = top; this.to("end", 2.6); } else if (left) { this.won = live[0]?.i ?? -1; this.to("end", 2.6); } }
    else { if (hit && was < 0) { this.won = top >= 0 ? top : live[0]?.i ?? -1; if (top >= 0) this.t = Math.max(this.t, 1.4); }
      if (this.t <= 0) { f.kills.forEach((n, i) => { this.ks[i] += n; if (f.p[i].alive) this.log[i].live++; }); this.ou = f.p.map((p) => p.ou); if (top >= 0) return this.finish(); this.gold = this.n % GOLD === 0; this.u.forEach((u, i) => { u.two = !f.kills[i]; u.got = []; u.offer = this.gold ? this.feast(i) : this.deal(i); u.redo = 1; u.picks = u.offer.length ? this.gain() + (u.two ? 1 : 0) + this.fiend(i).more : 0; }); this.to("pick", PICK + MORE * Math.max(...this.u.map((u) => u.picks))); } }
  }
  // 決めた点数に届いた人。同時なら、点の多い人、生き残っている人の順
  top() { const T = this.sc.map((_, i) => this.sum(i)), up = (i) => this.f.p.some((p) => p.alive && this.ally(p.i, i)), L = T.flatMap((n, i) => (n >= this.goal ? [i] : [])); return L.length ? L.sort((a, b) => T[b] - T[a] || up(b) - up(a) || this.sc[b] - this.sc[a])[0] : -1; }
  // 2人の勝負の途中退出。残った方の勝ちにして true。1戦目が始まる前は勝ち負けなし
  leave(i) { if (this.over || !this.n || this.seats.length !== 2) return false; this.won = 1 - i; this.finish(); return true; }
  finish() { const w = this.won, o = this.sc.map((n, i) => ({ i, n: Math.min(n, this.goal) })).sort((a, b) => this.ally(b.i, w) - this.ally(a.i, w) || (!this.team && (b.i === w) - (a.i === w)) || b.n - a.n), H = this.honors(o.map((q) => q.i)); this.over = { win: w, team: this.team, sum: this.team && this.sc.map((_, i) => Math.min(this.goal, this.sum(i))), rank: o.map(({ i, n }) => ({ i, v: `${n}点`, sub: this.best(i), title: H[i] })), stats: table([["撃破", (i) => this.ks[i]], ["与えた傷", (i) => this.log[i].dmg], ["最大の一撃", (i) => this.log[i].big]], this.sc.length), cards: this.c, cls: this.cls, skin: this.skin, ...(this.day && { day: this.day.d, n: this.n, pt: this.sc[0] }) }; }
  // 戦績をつける。f.ev は送るたびに空になるので、前に見たところから先だけを数える
  count() {
    const f = this.f, L = this.log; if (this.ev !== f.ev) { this.ev = f.ev; this.at = 0; }
    for (; this.at < f.ev.length; this.at++) { const [k, a, b, c, d, e] = f.ev[this.at]; if (k === "hit") { L[a].took += b; if (c >= 0 && c !== a) { const q = L[c]; q.dmg += b; q.big = Math.max(q.big, b); if (d === 8) q.ult += b; else q.blow = Math.max(q.blow, b); } } else if (k === "heart") L[a].heal++; else if (k === "die") { if (b >= 0 && b !== a) { if (!f.pts.reduce((n, x) => n + x, 0) || f.kills.reduce((n, x) => n + x, 0) === 1) L[b].first++; if (a === this.king) L[b].crown++; L[b].row = Math.max(L[b].row, f.kills[b]); } else L[a].fog++; } }
  }
  honors(order) { const L = this.log, n = L.length, r = this.n; return honor(n, [["鬼神", (i) => this.ks[i], 3], ["一撃必殺", (i) => L[i].blow, 28], ["奥義の達人", (i) => L[i].ult, 110], ["賞金稼ぎ", (i) => L[i].crown, 1], ["早い者勝ち", (i) => (n > 2 ? L[i].first : 0), 2], ["まとめ斬り", (i) => (n > 2 ? L[i].row : 0), 2], ["しぶとい", (i) => L[i].live, 2], ["打たれ強い", (i) => L[i].took / r, 110], ["暴れ者", (i) => L[i].dmg / r, 60], ["霧に好かれた", (i) => L[i].fog, 1], ["心を集める者", (i) => L[i].heal, 2], ["地獄の覇者", (i) => (i === order[0] ? 1 : 0.9), 1], ["地獄の新入り", () => 1, 1], ["祟られ体質", () => 1, 1], ["次こそ本気", () => 1, 1]], order); }
  best(i) { const c = this.c[i], e = evos(c), m = [...e, ...combos(c).filter((k) => !e.includes(k))], s = m.length ? m.slice(0, e.length ? 3 : 2).map((k) => (e.includes(k) ? EVO[k][0] + (c[`*${k}`] > 2 ? "極" : "") : COMBO[k].name)).join("・") : Object.keys(c).sort((a, b) => c[b] - c[a]).slice(0, 1).map((k) => CARDS[k].name).join(""); return s; }
  round() { return { ...(this.day && { day: this.day.d }), n: this.n, ph: this.ph, last: this.last ? 1 : 0, gold: this.gold && this.ph === "pick" ? 1 : 0, won: this.won, m: this.m, stage: this.stage, cls: this.cls, skin: this.skin, dan: this.dan, king: this.king, menu: this.menu, c: this.c, sc: this.sc.map((n) => Math.min(n, this.goal)), goal: this.goal, team: this.team, side: this.ph === "side" ? this.side : undefined, rise: this.rise, k: this.f?.kills, wait: this.u.map((u) => u.picks > 0), got: this.u.map((u) => u.got) }; }
  intro() { this.v++; return { r: this.round() }; }
  shot() {
    const f = this.f, i5 = (n) => Math.round(n * 50), o = { k: this.k, l: r2(this.t) }; if (this.v !== this.sent) { this.sent = this.v; o.r = this.round(); } if (!f) return o;
    Object.assign(o, { s: r2(f.t), z: this.ph === "fight" ? 1 : this.ph === "end" ? this.z : 0, p: f.p.map((p) => [r2(p.x), r2(p.y), r2(p.f), p.a === null ? 0 : 1, Math.ceil(p.hp), p.alive ? 1 : 0, p.dash > 0 ? 1 : 0, Math.ceil(p.po), p.slow || 0, p.inv > 0 ? 1 : 0, p.max, p.sh, p.ch, r2(Math.max(0, p.rest)), r2(p.ou), ...(this.team || KIN[p.s.cls] ? [p.alive || !p.up ? -1 : r2(p.re)] : []), ...pack(p)]) });
    if (this.k % 2 === 0 || this.ph !== "fight") {
      o.b = f.b.flatMap((b) => [b.id, i5(b.x), i5(b.y), Math.round(b.vx * 10), Math.round(b.vy * 10), i5(b.r), b.by + (b.bo > 0 ? 4 : 0) + (b.kind ? 8 : 0) + (b.ult ? 16 : 0) + (b.nuke ? 32 : 0) + (b.ev || 0) * 64]); if (f.men.length) o.m = f.men.flatMap((m) => [m.id, i5(m.x), i5(m.y), m.by + (m.rush > 0 ? 4 : 0) + (m.big ? 8 : 0) + (m.kid ? 16 : 0) + (m.air > 0 ? Math.max(1, Math.round((m.air / 0.42) * 7)) * 32 : 0) + (m.k ? m.k * 256 + sub(m) * 2048 : 0)]);
      if (f.lobs.length) o.g = f.lobs.map((b) => [b.by, r2(b.x0), r2(b.y0), r2(b.x), r2(b.y), r2(b.t), r2(b.T), r2(b.r), b.ult ? 1 : 0]); if (f.mines.length) o.w = f.mines.map((m) => [m.by, r2(m.x), r2(m.y), m.t > 0.7 ? 1 : 0]); if (f.pools.length) o.c = f.pools.map((c) => [r2(c.x), r2(c.y), r2(c.r), r2(c.t), c.by, c.kind]); if (f.pots.length) o.j = f.pots.reduce((n, q, i) => n | (q.t <= 0 ? 1 << i : 0), 0); if (f.gem) o.v = Math.max(0, Math.round((f.gemT - f.t) * 10) / 10); if (f.lanes.length) o.n = f.lanes.map((L) => [L.by, r2(L.x), r2(L.y), r2(L.a), r2(L.t), L.T, L.w]); if (f.heart) o.h = [r2(f.heart.x), r2(f.heart.y)]; if (f.gone.length) o.d = f.gone.map((q) => q.c); if (f.things.length) { const L = f.things.filter((q) => q.k !== "after"); if (L.length) o.x = L.map((q) => [q.id || 0, q.k, q.by, i5(q.x || 0), i5(q.y || 0), r2(q.t), r2(q.a || 0), r2(q.m || 0)]); } o.a = 1; // a: 場にあるものが全部入っている回
    }
    if (f.ev.length) { o.e = f.ev.map((e) => e.map((q) => (typeof q === "number" ? r2(q) : q))); f.ev = []; } return o;
  }
  frame(i) { const still = this.ph === "pick" || this.ph === "class" || this.ph === "side"; if (i === 0 || !this.cache) this.cache = still && this.k % 6 && this.v === this.sent ? null : this.shot(); if (!this.cache) return null; const u = this.u[i]; return { ...this.cache, q: u.q, qk: u.qk, ...(this.ph === "pick" ? { offer: u.offer, picks: u.picks, two: u.two, redo: u.redo } : {}) }; }
}
