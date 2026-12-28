// 喧嘩札: 2人専用。札を撃ち合う決闘をくり返し、あいだに山札を育てる。先に決めた数だけ勝った人の勝ち
import { CARDS, Duel, GOAL, LEADER, RELIC, THIN, deck, gain, omens, paired } from "../public/kenka-core.js";
import { rng } from "./rng.js";
import { honor, table } from "./honor.js";
import { apart } from "../public/skin.js";
export const TURN = 45, HURRY = 20, PICK = 40, GROW = 60, SOLO = 180, SHOW = 5, LAND = 1.9, VS = 2.2;
const GROWING = ["card", "boon"], note = () => ({ dmg: 0, big: 0, stop: 0, used: 0, ult: 0, psn: 0, blood: 0, turns: 0, close: 0 });
const ROAD = ["sai", "torii", "kama", "yoi"];
export class Kenka {
  static id = "kenka"; static fps = 10; static seats = 2; wait = 0.1; over = null;
  constructor({ seats, seed, goal = GOAL }) { Object.assign(this, { seats, goal, r: rng(seed), n: 0, k: 0, v: 1, ph: "class", t: PICK, act: [], a: 0 }); this.pl = seats.map(() => ({ cls: null, skin: 0, dan: 0, deck: [], rel: [], wins: 0, dealt: 0, st: "class", yells: 0, hush: 0, log: note() })); this.road = this.mix(ROAD); }
  mix(a) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(this.r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  bump() { this.v++; }
  begin() { const K = Object.keys(LEADER); for (const p of this.pl) { if (!p.cls) { const F = K.filter((k) => !this.pl.some((q) => q.cls === k)); p.cls = F[Math.floor(this.r() * F.length)]; } p.deck = deck(p.cls); } apart(this.pl.map((p) => p.cls), this.pl.map((p) => p.skin)).forEach((k, i) => (this.pl[i].skin = k)); this.duel(); }
  duel() { this.n++; this.still = 0; this.gold = this.n % 3 !== 2 && this.r() < 0.35; this.at = this.pl.every((p) => p.wins === this.goal - 1) ? "enma" : this.road[(this.n - 1) % 4]; this.d = new Duel(this.pl, () => this.r(), this.n); this.ph = "vs"; this.t = VS; this.act = []; this.a = 0; for (const p of this.pl) { p.now = note(); p.st = "duel"; p.won = null; p.wt = null; } this.bump(); }
  input(i, m) {
    const p = this.pl[i]; if (m.t === "cls" && this.ph === "class" && Object.hasOwn(LEADER, m.c)) { p.cls = m.c; p.skin = [1, 2, 3].includes(m.k) ? m.k : 0; p.dan = [1, 2, 3, 4, 5, 6].includes(m.g) ? m.g : 0; return this.bump(); }
    if (m.t === "yell") { if (p.hush > this.k || !["vs", "play", "land"].includes(this.ph)) return; p.hush = this.k + 25; p.yells++; return this.bump(); } // 挑発。2.5秒に1回まで
    if (this.ph === "play") { const e = m.t === "use" ? this.d.use(i, m.u | 0) : m.t === "ult" ? this.d.burst(i) : null; if (e) { const q = p.now; e.ult ? q.ult++ : q.used++; for (const [k, n] of e.ev) if (k === "b") q.blood += n; this.act.push({ ...e, c: e.c && { id: e.c.id, up: e.c.up }, n: ++this.a }); if (this.act.length > 14) this.act.shift(); this.bump(); } if (m.t === "done") this.shut(i); return; }
    if (p.st === "card" && m.t === "take") { const L = [...new Set(Array.isArray(m.n) ? m.n.slice(0, SHOW).map((n) => n | 0) : [])].filter((n) => p.offer[n]).slice(0, p.picks), X = [...new Set(Array.isArray(m.x) ? m.x.slice(0, SHOW).map((n) => n | 0) : [])].filter((n) => p.deck[n]).slice(0, Math.max(0, Math.min(p.picks - L.length, p.deck.length - THIN))); p.deck = p.deck.filter((_, n) => !X.includes(n)); for (const n of L) gain(p.deck, p.offer[n]); this.boons(p); return this.bump(); } // 余った枚数だけ、山札から手放せる
    if (p.st === "boon" && m.t === "boon") { const b = p.boon[m.n | 0]; if (b && this.bless(p, b, m.a | 0)) { p.st = "ready"; this.bump(); } }
  }
  // 2人とも3番続けて何もしなければ、命の多い方の勝ちにして進める(tick の still)
  // CPUが相手なら急かさない。考える時間はたっぷり
  get solo() { return this.seats.some((s) => s.cpu); }
  // 番を終える。先に終えた人がいれば、もう1人は急ぐ
  shut(i) { const [x, o] = [this.d.sd[i], this.d.sd[1 - i]]; if (x.done) return; x.done = true; if (!o.done && !this.solo) this.t = Math.min(this.t, HURRY); this.bump(); }
  // 札5枚。珍しい札の数は2人とも同じ(ふだん1枚、金の夜は3枚)。運の差をつけないため
  offer(p) { const L = Object.values(CARDS).filter((c) => (c.cls === p.cls || c.cls === "-") && (c.r === "n" || c.r === "r")), out = [], rare = this.gold ? 3 : 1; while (out.length < SHOW) { const F = L.filter((c) => !out.includes(c.id) && (c.r === "r") === (out.length < rare)), D = p.deck.map((c) => c.id), w = (c) => (c.cls === p.cls ? 2 : 0.8) * (!D.includes(c.id) && paired(c.id, D).length ? 2 : 1); let x = this.r() * F.reduce((a, c) => a + w(c), 0); out.push((F.find((c) => (x -= w(c)) <= 0) || F[0]).id); } return this.mix(out); }
  grow(p) { p.st = "card"; p.picks = p.won ? 2 : 3; p.offer = this.offer(p); p.t = this.solo ? SOLO : GROW; }
  // 3つから1つ。2回目のあとは2人とも、極の札
  boons(p) { p.st = "boon"; if (this.n % 3 === 2) { const G = this.mix(Object.values(CARDS).filter((c) => c.r === "g" && !p.deck.some((q) => q.id === c.id))), own = G.filter((c) => c.cls === p.cls), all = G.filter((c) => c.cls === "-"); if (own.length + all.length >= 3) { p.boon = [...own.slice(0, 2), ...all].slice(0, 3).map((c) => ["kiwami", c.id]); return; } } const R = omens(p.deck, this.mix(Object.keys(RELIC).filter((k) => !p.rel.includes(k)))); p.boon = [["mamori", R[0]], ["mamori", R[1]], ["kitae"]]; }
  bless(p, [k, x], n) { if (k === "kiwami") gain(p.deck, x); else if (k === "mamori") p.rel.push(x); else { const c = p.deck[n]; if (!c || c.up) return false; c.up = 1; } return true; }
  tick(dt) {
    if (this.over) return; this.k++; this.t -= dt; const { ph, d } = this;
    if (ph === "class") { if (this.pl.every((p) => p.cls)) this.t = Math.min(this.t, 1); if (this.t <= 0) this.begin(); }
    else if (ph === "vs") { if (this.t <= 0) this.go(); }
    else if (ph === "play") { d.sd.forEach((x, i) => { if (!x.done && d.idle(i)) { x.rest = (x.rest ?? 0.7) - dt; if (x.rest <= 0) this.shut(i); } else x.rest = 0.7; }); if (this.t <= 0 || d.sd.every((x) => x.done)) { this.still = d.sd.some((x) => x.used) ? 0 : (this.still || 0) + 1; this.hit = d.land(); this.hit.forEach((h, i) => { const q = this.pl[1 - i].now, o = this.pl[i].now; q.dmg += h.hurt + h.doku; q.psn += h.doku; q.big = Math.max(q.big, h.hurt); o.stop += h.stop; o.turns++; }); if (this.still > 2 && d.over < 0) d.over = d.sd[0].hp === d.sd[1].hp ? +(this.r() < 0.5) : +(d.sd[1].hp > d.sd[0].hp); this.ph = "land"; this.t = LAND; this.act = []; this.bump(); } }
    else if (ph === "land" && this.t <= 0) { if (d.over < 0) { d.open(); this.go(); } else { this.ph = "end"; this.t = 2.4; const w = this.pl[d.over]; w.wins++; this.pl.forEach((p, i) => { p.won = p === w; p.paid = d.sd[i].paid; p.dealt += Math.max(0, d.sd[i].hp) - Math.max(0, d.sd[1 - i].hp); if (p.won && d.sd[i].hp <= d.sd[i].max * 0.15) p.now.close++; for (const k in p.now) p.log[k] = k === "big" ? Math.max(p.log.big, p.now.big) : p.log[k] + p.now[k]; }); this.bump(); } }
    else if (ph === "end" && this.t <= 0) { if (this.pl[d.over].wins >= this.goal) return this.finish(d.over); this.ph = "grow"; this.pl.forEach((p) => this.grow(p)); this.bump(); }
    else if (ph === "grow") { for (const p of this.pl) if (GROWING.includes(p.st) && (p.t -= dt) <= 0) { if (p.st === "card") { for (const id of p.offer.slice(0, p.picks)) gain(p.deck, id); this.boons(p); } this.bless(p, p.boon[0], 0); p.st = "ready"; this.bump(); } if (this.pl.every((p) => p.st === "ready")) this.duel(); }
  }
  go() { this.ph = "play"; this.t = this.solo ? SOLO : TURN + (this.n === 1 ? 20 : 0); this.bump(); }
  best(p) { const w = (c) => ({ g: 9, r: 5, n: 2, s: 1 }[CARDS[c.id].r] || 0) + c.up * 2; return [...p.deck].sort((a, b) => w(b) - w(a)); }
  honors(w) { const L = this.pl.map((p) => p.log), per = (k) => (i) => L[i][k] / Math.max(1, L[i].turns); return honor(2, [["一撃必殺", (i) => L[i].big, 35], ["鉄壁", per("stop"), 7], ["毒の使い手", per("psn"), 3.2], ["奥義の達人", (i) => L[i].ult, 3], ["手数の鬼", per("used"), 3.4], ["土壇場の鬼", (i) => L[i].close, 1], ["命知らず", (i) => L[i].blood, 12], ["猛攻", per("dmg"), 6], ["喧嘩番長", (i) => (i === w ? 1 : 0.9), 1], ["喧嘩屋", () => 1, 1], ["次こそ本気", () => 1, 1]], [w, 1 - w]); }
  finish(w) { const H = this.honors(w), L = this.pl.map((p) => p.log); this.over = { win: w, rank: [w, 1 - w].map((i) => ({ i, v: `${this.pl[i].wins}勝`, sub: `${LEADER[this.pl[i].cls].name}　${CARDS[this.best(this.pl[i])[0].id].name}`, title: H[i] })), stats: table([["与えた傷", (i) => L[i].dmg], ["最大の一撃", (i) => L[i].big], ["防いだ傷", (i) => L[i].stop]], 2), decks: this.pl.map((p) => this.best(p).slice(0, 3)), cls: this.pl.map((p) => p.cls), skin: this.pl.map((p) => p.skin) }; }
  // 見えるもの。相手の手札の中身だけは送らない。使った札はその場で見える
  view(s) {
    const { d } = this, two = (f) => [f(d.sd[s]), f(d.sd[1 - s])], pub = ({ cls, hp, max, ki, tate, ikari, doku, kaze, inc, hits, next, nhits, used, atk, ult, tw, free, ret, st, paid, sip, gok, did, wz, pw, rel, done, hand, deck, disc }) => ({ cls, hp, max, ki, tate, ikari, doku, kaze, inc, hits, next, nhits, used, atk, ult, tw, free, ret, st, paid, sip, gok, did, wz, pw, rel, done, cards: hand.length, deck: deck.length, disc: disc.length });
    const o = { turn: d.turn, sd: two(pub), need: [d.need[s], d.need[1 - s]], over: d.over < 0 ? -1 : +(d.over !== s), act: this.act.map((e) => ({ ...e, i: +(e.i !== s) })), hand: d.sd[s].hand.map((c) => ({ u: c.u, id: c.id, up: c.up })), pile: [d.sd[s].deck, d.sd[s].disc].map((L) => L.map((c) => [c.id, c.up]).sort()) }; // 山札は、来る順がわからないように並べかえて送る
    if (this.ph === "land" || this.ph === "end") o.hit = [this.hit[s], this.hit[1 - s]]; if (this.ph === "end") o.sum = [s, 1 - s].map((i) => { const q = this.pl[i].now; return [q.dmg, q.big, q.stop, q.used]; }); return o;
  }
  state(i) {
    const p = this.pl[i], o = { n: this.n, at: this.at, ph: this.ph, goal: this.goal, st: p.st, wins: [p.wins, this.pl[1 - i].wins], cls: [p.cls, this.pl[1 - i].cls], skin: [p.skin, this.pl[1 - i].skin], dan: [p.dan, this.pl[1 - i].dan], me: { deck: p.deck, rel: p.rel }, foe: this.pl[1 - i].st, yell: [p.yells, this.pl[1 - i].yells] }; if (this.ph === "class") return o; o.won = p.won;
    if (this.ph === "grow") { if (p.st === "card") Object.assign(o, { offer: p.offer, picks: p.picks, gold: !!this.gold }); if (p.st === "boon") o.boon = p.boon; } else o.duel = this.view(i); return o;
  }
  clock(i) { const p = this.pl[i]; return this.ph === "grow" ? (GROWING.includes(p.st) ? p.t : 0) : this.t; }
  intro(i) { return { r: this.state(i), l: Math.max(0, this.clock(i)) }; }
  frame(i) { const p = this.pl[i], f = { l: Math.max(0, Math.round(this.clock(i) * 10) / 10) }; if (p.sent !== this.v) { p.sent = this.v; f.r = this.state(i); } else if (this.k % 5) return null; return f; }
}
