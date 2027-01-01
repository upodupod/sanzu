// 新しい戦い(試し)の決まり
import test from "node:test";
import assert from "node:assert/strict";
import { CHARM, KIND, TAN, month } from "../public/oni-core.js";
import * as K from "../public/kiri-core.js";

const rng = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const go = (g) => { const L = []; let a = g.next(); while (!a.done) { L.push(a.value); a = g.next(a.value.ask ? a.value.O[0][0] : undefined); } return L; };
const whole = (G) => assert.deepEqual([...G.hand, ...G.field, ...G.deck, ...G.out, ...G.cap].sort((a, b) => a - b), [...Array(48).keys()]);
const fresh = (seed, names = K.ROAD[0], ch = []) => { const G = K.battle({ life: 60, max: 60, ch }, names, rng(seed)); go(K.open(G)); return G; };
// 1手。狙われた札を先に取り、取れない狙いは短冊で封じる
const step = (G, koi) => {
  if (K.canUlt(G)) return go(K.ult(G)); if (!K.ready(G)) { const A = Object.keys(G.aim).map(Number), c = G.hand.find((h) => A.some((a) => month(a) === month(h))), t = G.hand.find((h) => K.canSeal(G, h)); return go(c !== undefined ? K.play(G, c, A.find((a) => month(a) === month(c))) : t !== undefined ? K.play(G, t, A[0], true) : K.play(G, G.hand[0], K.options(G, G.hand[0])[0]?.[0] ?? null)); }
  return go(!K.score(G).pts ? K.close(G) : G.koi < koi ? K.hold(G) : K.loose(G));
};

test("札は48枚のまま、どの敵ともどのお守りでも終わりまで進む", () => {
  for (const names of K.ROAD) for (let s = 0; s < 24; s++) { const ch = K.shuffle([...K.AMUS], rng(s)).slice(0, s % 9), G = fresh(s + 1, names, ch); for (let n = 0; !G.over && n < 600; n++) { step(G, s % 3); whole(G); for (const c in G.aim) assert.ok(G.field.includes(+c) && G.foes[G.aim[c].f].life > 0); } assert.ok(G.over); assert.equal(G.over.win, !K.alive(G).length); }
});

test("狙われた札を取れば数字が持ち主へ返る。残せば自分が受ける", () => {
  const G = fresh(3, ["kabe"]); G.hand = [...G.hand]; const c = +Object.keys(G.aim)[0], v = G.aim[c].v, h = [0, 1, 2, 3].map((k) => month(c) * 4 + k).find((x) => x !== c && !G.field.includes(x)) ?? null;
  if (h !== null) { for (const k of ["deck", "hand"]) G[k] = G[k].filter((x) => x !== h); G.hand.push(h); const was = G.foes[0].life, E = go(K.play(G, h, c)), back = E.find((e) => e.t === "harm" && e.by === "back"); assert.equal(back.n, v); assert.ok(was - G.foes[0].life >= v + K.C.cut); assert.ok(!(c in G.aim)); }
  const H = fresh(3, ["kabe"]), due = K.due(H); assert.ok(due > 0); go(K.close(H)); assert.equal(H.life, 60 - due);
});

test("短冊で封じた狙いは消える。役を放てば敵ぜんぶに同じ傷", () => {
  const G = fresh(5), t = [...G.deck, ...G.hand].find((c) => KIND[c] === TAN), c = +Object.keys(G.aim)[0]; G.deck = G.deck.filter((x) => x !== t); G.hand = [t, ...G.hand.filter((x) => x !== t)]; go(K.play(G, t, c, true)); assert.ok(!(c in G.aim));
  const Q = fresh(7), L = [5, 9, 21, 33, 37, 1].filter((x) => !Q.field.includes(x)); for (const k of ["deck", "hand"]) Q[k] = Q[k].filter((x) => !L.includes(x)); Q.cap = L; Q.aim = {}; const y = K.score(Q); assert.ok(y.pts); const was = Q.foes.map((f) => f.life); const one = go(K.loose(Q)).filter((e) => e.t === "harm"); assert.deepEqual(one.map((e) => e.n), Q.foes.map(() => y.dmg)); assert.deepEqual(Q.foes.map((f) => f.life), was.map((v) => Math.max(0, v - y.dmg))); assert.equal(Q.cap.length, 0);
});

test("こいこいの重さ。倍率が上がり、狙いの枚数と数字も増える", () => {
  const a = fresh(11, ["nushi"]), b = fresh(11, ["nushi"]); b.koi = 2; b.foes[0].k = a.foes[0].k = 0; a.turn = b.turn = 1; go(K.open(a)); go(K.open(b)); const sum = (G) => Object.values(G.aim).reduce((s, x) => s + x.v, 0); assert.ok(Object.keys(b.aim).length > Object.keys(a.aim).length); assert.ok(sum(b) > sum(a));
});

test("お守りの名前と絵は鬼札にあるもの", () => { for (const k of K.AMUS) assert.ok(CHARM[k], k); });
