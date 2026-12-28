import test from "node:test";
import assert from "node:assert/strict";
import { Kenka } from "../src/kenka.js";
import { kenka as brain } from "../src/kenka-brain.js";
import { rng } from "../src/rng.js";
import { CARDS, Duel, GOAL, HAND, KI, LEADER, RELIC, cost, deck, fresh, gain, tell } from "../public/kenka-core.js";
const ALL = Object.keys(LEADER), DT = 1 / Kenka.fps;
function play(seed, { cls = [], goal = GOAL, cpu = [true, true], max = 1800, each } = {}) {
  const g = Object.assign(new Kenka({ seats: cpu.map((c) => ({ cpu: c })), seed, goal }), brain); let t = 0; cls.forEach((c, i) => c && g.input(i, { t: "cls", c }));
  while (!g.over && t < max) { g.drive(DT); g.tick(DT); t += DT; each?.(g, t); } return { g, t };
}
const duel = (a, b, seed = 1) => { const r = rng(seed); return new Duel([a, b].map((cls) => ({ cls, deck: deck(cls), rel: [] })), r, 1); };

test("喧嘩札: どのリーダーの組でも決着し、だいたい10分以内に終わる", (t) => {
  const T = [], W = [0, 0]; for (const [n, a] of ALL.entries()) for (const b of ALL.slice(n + 1)) for (let s = 0; s < 3; s++) { const { g, t: sec } = play(s * 31 + n * 7 + b.length, { cls: s % 2 ? [b, a] : [a, b] }); assert.ok(g.over, `${a} 対 ${b}`); assert.equal(g.pl[g.over.win].wins, GOAL); assert.ok(g.pl[1 - g.over.win].wins < GOAL); assert.equal(g.over.rank[0].i, g.over.win); W[g.over.win]++; T.push(sec / 60); }
  const avg = T.reduce((a, b) => a + b) / T.length; t.diagnostic(`平均${avg.toFixed(1)}分 最長${Math.max(...T).toFixed(1)}分 席の勝ち${W.join("/")}`); assert.ok(avg < 10 && Math.max(...T) < 18); assert.ok(W[0] && W[1]);
});

test("喧嘩札: 先に取る数を変えられる", () => { for (const goal of [1, 2]) { const { g } = play(5 + goal, { goal }); assert.equal(g.pl[g.over.win].wins, goal); } });

test("喧嘩札: 攻撃は次の番のおわりに当たり、盾が先に減る", () => {
  const d = duel("oni", "mukuro"); d.sd[0].hand = [fresh("kiru")]; d.sd[1].hand = []; const hp = d.sd[1].hp; assert.ok(d.use(0, d.sd[0].hand[0].u)); const n = d.sd[1].next; assert.ok(n > 0); d.land(); assert.equal(d.sd[1].hp, hp); assert.equal(d.sd[1].inc, n); d.open(); d.sd[1].tate = 2; d.sd[1].hand = []; d.land(); assert.equal(d.sd[1].hp, hp - (n - 2));
});

test("喧嘩札: 札も護符も全部使え、どれにも説明がある", () => {
  for (const c of Object.values(CARDS)) for (const up of [0, 1]) for (const cls of c.cls === "-" ? ALL : [c.cls].filter((k) => ALL.includes(k))) { const d = duel(cls, "oni", 3), q = fresh(c.id, up); d.sd[0].hand = [q]; d.sd[0].ki = 9; const e = d.use(0, q.u); assert.ok(e && e.ev.length, c.name); assert.equal(d.sd[0].ki >= 9 - cost(q), true); assert.ok(tell(c.ops).every((s) => typeof s === "string" && s && !s.includes("undefined")), c.name); }
  for (const id of Object.keys(RELIC)) { const r = rng(2), d = new Duel([{ cls: "oni", deck: deck("oni"), rel: [id] }, { cls: "kumo", deck: deck("kumo"), rel: [] }], r, 1); for (let n = 0; n < 6 && d.over < 0; n++) { for (const i of [0, 1]) for (const c of [...d.sd[i].hand]) d.use(i, c.u); d.land(); if (d.over < 0) d.open(); } for (const x of d.sd) for (const k of ["hp", "tate", "ki", "doku", "next"]) assert.ok(Number.isFinite(x[k]), `${id} ${k}`); }
  for (const [id, q] of Object.entries(LEADER)) { assert.ok(q.name && q.trait && q.line && q.way, id); const d = duel(id, "oni", 4); d.sd[0].ult = 99; assert.ok(d.burst(0), id); assert.equal(d.burst(0), null); }
});

test("喧嘩札: 札を足しても、山札はふくらまない", () => { for (const cls of ALL) { const D = deck(cls), n = D.length, L = Object.values(CARDS).filter((c) => c.r !== "s" && (c.cls === cls || c.cls === "-")).map((c) => c.id); for (const id of L.slice(0, 6)) gain(D, id); assert.ok(D.length <= n + 1, `${cls} ${n}→${D.length}`); } });

test("喧嘩札: 相手の手札と、相手が選ぶ札は送らない", () => {
  let seen = 0; play(9, { goal: 2, each(g) { for (const i of [0, 1]) { const s = g.state(i), o = g.pl[1 - i]; if (s.duel) { assert.equal("hand" in s.duel.sd[1], false); assert.equal(s.duel.sd[1].cards, g.d.sd[1 - i].hand.length); const mine = new Set(s.duel.hand.map((c) => c.u)); assert.ok(g.d.sd[1 - i].hand.every((c) => !mine.has(c.u))); seen++; } if (s.offer) assert.equal(s.offer, g.pl[i].offer); if (s.ph === "grow") assert.equal(JSON.stringify(s).includes('"foe":"' + o.st), true); } } }); assert.ok(seen > 100);
});

test("喧嘩札: 放置しても止まらず、おかしな入力は無視する", () => {
  const { g } = play(4, { cpu: [false, true] }); assert.ok(g.over); assert.equal(g.over.win, 1);
  const q = new Kenka({ seats: [{}, {}], seed: 1 }); for (const m of [{ t: "cls", c: "__proto__" }, { t: "cls", c: "ghost" }, { t: "use", u: "x" }, { t: "take", n: "a" }, { t: "boon", n: 99 }, { t: "ult" }, { t: "done" }, { t: "?" }]) q.input(0, m); assert.equal(q.pl[0].cls, null);
  q.input(0, { t: "cls", c: "oni" }); q.input(1, { t: "cls", c: "kumo" }); for (let n = 0; n < 60 && q.ph !== "play"; n++) q.tick(DT); assert.equal(q.ph, "play"); assert.equal(q.d.sd[0].hand.length, HAND); assert.equal(q.d.sd[0].ki, KI); for (const m of [{ t: "use", u: -1 }, { t: "use" }, { t: "use", u: q.d.sd[1].hand[0].u }, { t: "ult" }]) q.input(0, m); assert.equal(q.d.sd[0].hand.length, HAND); q.input(0, { t: "done" }); q.input(0, { t: "use", u: q.d.sd[0].hand[0].u }); assert.equal(q.d.sd[0].hand.length, HAND);
});

test("喧嘩札: 2人とも放置しても、いつか終わる", () => { const { g, t } = play(2, { cpu: [false, false], goal: 1, max: 3600 }); assert.ok(g.over, `${(t / 60).toFixed(1)}分たっても終わらない`); });
