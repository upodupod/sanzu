// 道連れ 山札組。サーバーの進行を人の代わりに最後まで回し、戦いの決まりと部屋の出入りも確かめる
import test from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
registerHooks({ resolve: (s, c, next) => (s === "cloudflare:workers" ? { url: "data:text/javascript,export class DurableObject{}", shortCircuit: true } : next(s, c)) });
const { Room } = await import("../src/index.js"), { Kumi } = await import("../src/kumi.js"), M = await import("../public/kumi-core.js"), R = await import("../public/kumi-road.js"), { rng } = await import("../src/rng.js"), { Thin } = await import("../public/thin.js"), O = await import("../public/oni-core.js");

// 届いた画面だけを見て動く人。でたらめな手、つなぎ直し、途中退出、続きからも混ぜる
function trip(n, seed, { part = -1, load = -1, easy = true } = {}) {
  const r = rng(seed * 31 + n), one = (L) => L[Math.floor(r() * L.length)]; let g = new Kumi({ seats: Array(n).fill({}), seed }), saved = null, k = 0; const now = [null, null], thin = [0, 1].map(() => [new Thin(), new Thin()]);
  const check = (v, t) => { const A = [...v.cap, ...v.gone, ...v.p.flatMap((p) => [...p.h, ...p.f, ...p.d])]; assert.equal(new Set(A).size, A.length, "同じ札が2か所 " + t); assert.ok(v.life >= 0 && v.life <= v.max && v.ward >= 0, t); for (const u in v.aim) assert.ok(v.p.some((p) => p.f.includes(+u)), "無い札に狙い " + t); assert.ok(v.p.every((p) => p.f.length <= 9), t); };
  for (; k < 9000 && !g.over; k++) {
    if (k === part) g.leave(1); if (saved && load > 0 && k >= load) { load = -1; const L = JSON.parse(JSON.stringify(saved)); g = new Kumi({ seats: Array(L.p.length).fill({}), seed: seed + 1, load: L }); assert.equal(g.ph, "road"); assert.deepEqual(R.pack(g.T), saved); for (let i = 0; i < L.p.length; i++) { now[i] = g.intro(i).now; thin[i] = [new Thin(), new Thin()]; } }
    for (let i = 0; i < g.T.p.length; i++) {
      if (g.T.p[i].out) continue; if (k % 41 === 7) { now[i] = g.intro(i).now || now[i]; thin[i] = [new Thin(), new Thin()]; }
      const f = g.frame(i); if (f) { const o = thin[i][1].open(JSON.parse(JSON.stringify(thin[i][0].shut({ t: "s", ...f })))); assert.deepEqual(o.q, JSON.parse(JSON.stringify(f.q))); for (const q of o.q) { const t = JSON.stringify(q); assert.ok(!t.includes("NaN"), q.t); assert.ok(t.length < 9000, q.t + t.length); if (q.v?.p) check(q.v, q.t); if (["gift", "trove", "road", "stop", "go", "koi?"].includes(q.t)) now[i] = q; if (q.save) saved = q.save; } }
      const q = now[i], G = g.G, send = (m) => g.input(i, m); if (r() < 0.05) send(one([{ t: "play" }, { t: "got", a: "x" }, { t: "stop", v: -1 }, { t: "trove", v: 9 }, { t: "vote", v: 9 }, { t: "koi" }, { t: "pass" }, { t: "ult" }, { t: "lot" }, { t: "wish", k: "aid", c: 1 }, { t: "lift", c: null }, { t: "to", f: 1 }, { t: "yell", n: 1 }]));
      if (g.ph === "lead") send({ t: "lead", id: one(R.LEADERS) }); if (!q) continue;
      if (q.t === "gift" && q.q) { const D = q.kit.p[0].deck, a = q.q; send({ t: "got", a: a.k === "charm" ? one([null, ...a.L]) : a.k === "draft" ? a.L.map((_, n) => n).slice(0, a.n) : D.map((_, n) => n).filter((n) => a.k !== "ink" || (R.inkable(a.x, D[n][0]) && D[n][1] !== "nise")).slice(0, a.k === "dup" ? 1 : a.k === "cut" ? Math.min(a.n, Math.max(0, D.length - R.FEWEST)) : a.n) }); }
      else if (q.t === "trove" && g.ph === "trove") { send({ t: "trove", v: r() < 0.3 && q.pick[1] >= 0 ? q.pick[1] : Math.floor(r() * q.L.length) }); if (r() < 0.3) send({ t: "lot" }); } else if (q.t === "road" && g.ph === "road") { if (g.votes[i] === undefined || r() < 0.2) send({ t: "vote", v: one(q.W) }); if (r() < 0.3) send({ t: "lot" }); }
      else if (q.t === "stop" && g.ph === "stop") send({ t: "stop", v: q.k === "event" ? Math.floor(r() * 3) : q.k === "fire" ? one(["rest", "cut"]) : one(["no", "card", "charm", "cut"]), a: Math.floor(r() * 4) });
      else if (G && g.ph === "fight") { if (easy) { G.life = Math.max(G.life, 30); for (const f of G.foes) if (G.turn > 3) f.life = Math.min(f.life, 30); } if (g.ask) { if (g.ask.i === i) send({ t: "koi", v: r() < 0.5 }); continue; } if (r() < 0.2) send({ t: "ult" }); if (r() < 0.05) send({ t: "end" }); if (r() < 0.1) send({ t: "pass", c: one(G.p[i].hand) }); if (!g.G || g.ph !== "fight") continue; const c = one(g.G.p[i].hand); if (c === undefined) continue; const aid = r() < 0.3 && n > 1, s = aid ? M.mateOf(g.G, i) : i, A = s >= 0 ? M.catches(g.G, i, c, s) : []; send({ t: "play", c, f: A.length ? one(A)[0] : null, aid, k }); }
    }
  }
  return { g, k };
}
test("山札組: 1人でも2人でも止まらず最後まで進む", () => { for (const n of [1, 2]) for (let s = 1; s <= 10; s++) { const { g } = trip(n, s); assert.ok(g.over, `${n}人 ${s}: ${g.ph}`); } });
test("山札組: 途中で相棒が抜けても、続きから始めても終わる", () => { for (let s = 1; s <= 8; s++) { assert.ok(trip(2, s, { part: 20 + s * 25 }).g.over, "抜け " + s); assert.ok(trip(1 + (s % 2), s, { load: 60 + s * 15 }).g.over, "続き " + s); } });
test("山札組: 手加減なしのでたらめでも終わる", () => { for (let s = 1; s <= 10; s++) assert.ok(trip(1 + (s % 2), 50 + s, { easy: false }).g.over); });

/* ---- 戦いの決まり ---- */
const run = (g, say = () => "go") => { const E = []; let a = g.next(); while (!a.done) { E.push(a.value); a = g.next(a.value.ask ? say(a.value) : undefined); } return E; }, kinds = (E) => E.map((q) => q.t || "ask:" + q.ask);
// 札を好きに置いた台。p: 席ごとの { hand, field, ch, x: {番号: 札効果} }。番号は絵柄そのまま（2人めは+300）
function table(P, o = {}) {
  const T = R.start(P.length); T.rel = o.rel || []; T.life = o.life ?? 60; T.p.forEach((p, i) => { p.id = P[i].id || "kapa"; p.ch = P[i].ch || []; p.deck = Array.from({ length: 48 }, (_, c) => [c, P[i].x?.[c] || ""]); });
  const G = M.battle(T, { id: o.foe || "gama", at: 1, L: o.L || [{ id: o.foe || "gama", life: 900 }] }, rng(o.seed || 3)); G.turn = o.turn || 1; G.p.forEach((p, i) => { const f = (c) => M.BASE + i * M.SPAN + c; p.hand = (P[i].hand || []).map(f); p.field = (P[i].field || []).map(f); p.deck = (P[i].deck || []).map(f); p.left = M.playsOf(G, i); }); G.cap = o.cap || []; for (const [u, v, x] of o.aim || []) G.aim[u] = { f: 0, v, ...(x && { x }) }; return G;
}
const id = (c, s = 0) => M.BASE + s * M.SPAN + c;
test("山札組: 始めの山札はカス24枚と得意札3枚。最初の手札には必ず取れる札がある", () => {
  for (const k of R.LEADERS) { const D = R.deckOf(k); assert.equal(D.length, 27); assert.equal(D.slice(0, 24).filter(([c, x]) => O.KIND[c] === 1 && !x).length, 24); assert.ok(D.slice(24).every(([, x]) => !x || !M.FX[x].two), k); }
  for (let s = 0; s < 60; s++) for (const n of [1, 2]) { const T = R.start(n); T.p.forEach((p, i) => { p.id = R.LEADERS[(s + i) % 13]; p.deck = R.deckOf(p.id); }); const G = M.battle(T, R.beast(T, 0, { k: "foe", id: "susu" }), rng(s)); const all = G.p.map((p) => p.deck.length); run(M.open(G)); G.p.forEach((p, i) => { assert.ok(p.hand.some((u) => M.catches(G, i, u).length), `${s} ${n}`); assert.equal(p.hand.length + p.field.length + p.deck.length, all[i]); }); }
});
test("山札組: 役ができた瞬間に技が出る。役の札は使い終わり、山札が尽きたら混ぜ直して戻る", () => {
  let G = table([{ hand: [26], field: [24], deck: [] }], { cap: [id(36), id(20)] }); const E = run(M.play(G, 0, id(26), 0, id(24))); assert.ok(kinds(E).includes("ask:koi")); assert.ok(G.foes[0].life <= 900 - 90); assert.deepEqual(G.cap.filter((u) => [20, 24, 36].map((c) => id(c)).includes(u)), []); assert.ok([20, 24, 36].every((c) => G.p[0].disc.includes(id(c)) || G.p[0].hand.includes(id(c)) || G.p[0].deck.includes(id(c)) || G.p[0].field.includes(id(c))));
  G = table([{ hand: [], field: [], deck: [] }]); G.p[0].disc = [id(1), id(2), id(3)]; const got = kinds(run(M.close(G))); assert.ok(got.includes("mix")); assert.equal(G.p[0].hand.length, 3);
});
test("山札組: こいこいは1回きりの賭け。次の番に別の役で2つとも2倍、できなければ消える", () => {
  const go = (koi, turn) => { const G = table([{ hand: [34, 26], field: [32, 24], deck: [] }], { cap: [id(28), id(36), id(20)] }); run(M.play(G, 0, id(34), 0, id(32)), () => (koi ? "koi" : "go")); return [G, turn]; };
  let [G] = go(false); assert.equal(G.bet, null); G.life = 20; [G] = go(true); assert.equal(G.bet.y, "tsuki"); assert.equal(G.life, 60); G.life = 20; let E = run(M.play(G, 0, id(26), 0, id(24)), () => assert.fail("重ねては賭けられない")); assert.ok(!kinds(E).includes("hit2")); assert.equal(G.bet.y, "tsuki");
  [G] = go(true); G.life = 20; G.turn++; E = run(M.play(G, 0, id(26), 0, id(24)), () => assert.fail()); assert.ok(kinds(E).includes("hit2")); assert.equal(G.life, 40); assert.ok(G.foes[0].life <= 900 - 180); assert.equal(G.bet, null);
  [G] = go(true); G.life = 20; for (const p of G.p) p.hand = []; run(M.close(G)); assert.ok(G.bet); for (const p of G.p) { p.hand = []; p.field = []; } G.aim = {}; E = run(M.close(G)); assert.ok(kinds(E).includes("miss")); assert.equal(G.bet, null); assert.ok(G.life <= 20);
  G = table([{ hand: [34], field: [32], deck: [] }], { cap: [id(28)], rel: ["shamisen"], life: 20 }); run(M.play(G, 0, id(34), 0, id(32)), () => "koi"); G.turn++; G.p[0].hand = []; E = run(M.close(G)); assert.ok(G.life > 20, "三味線");
});
test("山札組: 役と命は2人で1つ。場と山札は別々", () => {
  const G = table([{ hand: [26], field: [24], deck: [] }, { hand: [], field: [25], deck: [] }], { cap: [id(20, 1), id(36, 1)] }); assert.deepEqual(M.catches(G, 0, id(26)), [[id(24)]]); run(M.play(G, 0, id(26), 0, id(24))); assert.ok(G.foes[0].life <= 810); assert.ok(G.p[1].disc.includes(id(20, 1))); assert.ok([...G.p[0].disc, ...G.p[0].deck, ...G.p[0].field].includes(id(24)));
});
test("山札組: 助太刀は最初からは使えない。札効果なら何度でも、お守りと秘宝は1番に1回ずつ", () => {
  const two = (a = {}, o = {}) => table([{ hand: [1, 5, 9], field: [], deck: [], ...a }, { hand: [], field: [2, 6, 10], deck: [] }], o), can = (G) => [1, 5, 9].map((c) => G.p[0].hand.includes(id(c)) && M.canAid(G, 0, id(c)));
  assert.deepEqual(can(two()), [false, false, false]); let G = two({ x: { 5: "suke", 9: "nasa" } }); assert.deepEqual(can(G), [false, true, true]); run(M.play(G, 0, id(5), 1, id(6, 1))); assert.deepEqual(can(G), [false, false, true]); assert.ok(G.cap.includes(id(6, 1))); const was = G.foes[0].life; run(M.play(G, 0, id(9), 1, id(10, 1))); assert.ok(was - G.foes[0].life >= 20);
  G = two({ ch: ["tasuki"] }); assert.deepEqual(can(G), [true, true, true]); run(M.play(G, 0, id(1), 1, id(2, 1))); assert.deepEqual(can(G), [false, false, false]); G = two({ ch: ["tasuki"] }, { rel: ["nawa"] }); run(M.play(G, 0, id(1), 1, id(2, 1))); assert.ok(can(G)[1]); run(M.play(G, 0, id(5), 1, id(6, 1))); assert.ok(!can(G)[2]);
  G = table([{ hand: [1], field: [], deck: [], x: { 1: "suke" }, ch: ["tasuki"] }]); assert.equal(M.canAid(G, 0, id(1)), false);
  const T = R.start(1); T.p[0].id = "oni"; T.p[0].deck = R.deckOf("oni"); for (let s = 0; s < 300; s++) { for (const [, x] of R.offers(T, 0, rng(s))) assert.ok(!x || !M.FX[x].two); for (const k of R.charms(T, 0, rng(s))) assert.ok(!M.CHARM[k].two); for (const k of R.relics(T, rng(s))) assert.ok(!M.RELIC[k].two); }
});
test("山札組: 助太刀の頼みは画面の外からも通らない。渡せるのは1番に1回", () => {
  const g = new Kumi({ seats: [{}, {}], seed: 8 }); g.input(0, { t: "lead", id: "oni" }); g.input(1, { t: "lead", id: "kapa" }); for (const i of [0, 1]) g.input(i, { t: "got", a: [] }); for (const i of [0, 1]) g.input(i, { t: "vote", v: R.ways(g.T)[0] }); assert.equal(g.ph, "fight"); const G = g.G; let c, f; for (const h of G.p[0].hand) { const L = M.catches(G, 0, h, 1); if (L.length) { c = h; f = L[0][0]; } } if (c === undefined) { c = G.p[0].hand[0]; f = G.p[1].field[0]; G.C[f].m = G.C[c].m; }
  g.input(0, { t: "play", c, f, aid: 1, k: 1 }); assert.ok(G.p[0].hand.includes(c)); G.C[c].x = "suke"; g.input(0, { t: "play", c, f, aid: 1, k: 2 }); assert.ok(!G.p[0].hand.includes(c)); if (g.ask) g.input(g.ask.i, { t: "koi", v: 0 });
  const n = G.p[1].hand.length, [a, b] = G.p[0].hand; g.input(0, { t: "pass", c: a }); assert.equal(G.p[1].hand.length, n + 1); g.input(0, { t: "pass", c: b }); assert.equal(G.p[1].hand.length, n + 1);
});
test("山札組: 赤い数字。取れば敵に返り、残せば命が減る。守りが先に減る", () => {
  let G = table([{ hand: [1], field: [2], deck: [] }], { aim: [[id(2), 9]] }); run(M.play(G, 0, id(1), 0, id(2))); assert.ok(900 - G.foes[0].life >= 9); assert.deepEqual(G.aim, {});
  G = table([{ hand: [], field: [2], deck: [] }], { aim: [[id(2), 9]] }); G.ward = 4; assert.equal(M.left(G), 5); run(M.close(G)); assert.equal(G.life, 55);
  for (const k of M.FOES) { G = table([{ field: [2, 6], deck: [1, 5, 9, 13, 17, 21], hand: [3] }, { field: [2, 6], deck: [1, 5, 9, 13, 17, 21], hand: [3] }], { foe: k, L: Array.from({ length: M.FOE[k].heads }, () => ({ id: k, life: 99 })) }); for (let n = 0; n < 12 && !G.over; n++) { G.life = 60; run(M.close(G)); for (const u in G.aim) assert.ok(G.p.some((p) => p.field.includes(+u))); } }
});
test("山札組: 札効果30種、お守り、秘宝、奥義。どれも説明と絵があり、使っても止まらない", () => {
  for (const x in M.FX) { const F = M.FX[x]; assert.ok(F.n && F.m && F.t && F.c, x); if (!F.r) continue; const c = [...Array(48).keys()].find((c) => F.on & O.KIND[c]), t = [0, 1, 2, 3].map((n) => (c >> 2) * 4 + n).find((n) => n !== c); const G = table([{ hand: [c], field: [t], deck: [40, 41], x: { [c]: x } }, { field: [], hand: [], deck: [] }], { cap: [id(0), id(1), id(21)] }); G.foes[0].ven = 3; const see = M.foresee(G, 0, [id(c), id(t)], "hand"), was = G.foes[0].life; const E = run(M.play(G, 0, id(c), 0, id(t))); assert.ok(kinds(E).includes("take"), x); assert.ok(was - G.foes[0].life >= see.H[0], x); }
  for (const k in M.CHARM) assert.ok(M.CHARM[k].n && M.CHARM[k].t && M.CHARM[k].r, k); for (const k in M.RELIC) assert.ok(M.RELIC[k].n && M.RELIC[k].t, k); assert.deepEqual(Object.keys(M.ULT).sort(), [...R.LEADERS].sort());
  for (const k of R.LEADERS) { const G = table([{ id: k, hand: [1, 5], field: [2, 6, 10], deck: [3, 7, 11, 14, 18] }, { hand: [9], field: [13, 17], deck: [22] }], { cap: [id(21), id(22), id(23)], aim: [[id(2), 9], [id(13, 1), 7]], life: 30 }); G.p[0].u = M.need(G, 0); assert.ok(M.canUlt(G, 0)); run(M.ult(G, 0)); assert.ok(!M.canUlt(G, 0), k); }
});
test("山札組: 札をもらう、捨てる、付ける、写す。決まりの外の返事は通らない", () => {
  const T = R.start(1), p = T.p[0], r = rng(5); p.id = "oni"; p.deck = R.deckOf("oni"); const q = { k: "draft", n: 2, L: R.offers(T, 0, r) }; assert.equal(q.L.length, 4); for (const a of [[0, 1, 2], [0, 0], [7], "x", null]) assert.equal(R.settle(T, 0, q, a), false); assert.ok(R.settle(T, 0, q, [])); assert.ok(R.settle(T, 0, q, [1, 3])); assert.equal(p.deck.length, 29);
  assert.ok(R.settle(T, 0, { k: "cut", n: 3 }, [0, 1, 2])); assert.equal(p.deck.length, 26); p.deck.length = R.FEWEST + 1; assert.equal(R.settle(T, 0, { k: "cut", n: 3 }, [0, 1]), false); assert.ok(R.settle(T, 0, { k: "cut", n: 3 }, [0])); assert.ok(R.settle(T, 0, { k: "ink", x: "rai", n: 3 }, [0, 1])); assert.equal(p.deck[1][1], "rai"); assert.ok(R.settle(T, 0, { k: "dup", n: 1 }, [1])); assert.deepEqual(p.deck.at(-1), p.deck[1]);
  assert.equal(R.settle(T, 0, { k: "charm", L: ["toishi"] }, "numa"), false); assert.ok(R.settle(T, 0, { k: "charm", L: ["toishi"] }, null)); assert.ok(R.settle(T, 0, { k: "charm", L: ["toishi"] }, "toishi")); assert.deepEqual(p.ch, ["toishi"]);
  for (const k in R.EVENT) { const E = R.EVENT[k]; assert.ok(E.a.length >= 2, k); for (const [, L] of E.a) for (let s = 0; s < 4; s++) { const U = R.start(1); U.p[0].id = "oni"; U.p[0].deck = R.deckOf("oni"); const o = R.happen(U, 0, L, rng(s)); assert.ok(U.life >= 1 && U.life <= U.max, k); for (const d of o.todo) assert.ok(["draft", "charm", "ink", "cut", "dup"].includes(d.k) && (!d.L || d.L.length), k); } }
});
test("山札組: 地図は主まで必ずつながる。記録は作り物を受けつけない", () => {
  for (let s = 0; s < 120; s++) { const Q = R.chart(rng(s)); assert.equal(Q.length, R.LAST + 1); assert.ok(M.BOSS.includes(Q.at(-1)[0].id)); Q.slice(0, -1).forEach((L, k) => { for (const q of L) { assert.ok(q.to.length && q.to.every((v) => Q[k + 1][v])); if (q.to.length > 1) { const A = q.to.map((v) => Q[k + 1][v]); assert.ok(!A.every((a) => a.k === "fire"), "先が全部焚き火 " + s); } } Q[k + 1].forEach((_, v) => assert.ok(L.some((q) => q.to.includes(v)), "行けないマス")); }); }
  const T = R.start(1); T.map = R.chart(rng(4)); T.p[0].id = "tanu"; T.p[0].deck = R.deckOf("tanu"); assert.ok(R.revive(R.pack(T), 1)); assert.equal(R.revive(R.pack(T), 2), null); for (const f of [(t) => (t.life = 999), (t) => (t.v = 9), (t) => (t.p[0].id = "x"), (t) => (t.p[0].deck[0] = [99, ""]), (t) => (t.p[0].deck[0] = [1, "zz"]), (t) => (t.p[0].ch = ["zz"]), (t) => (t.rel = ["zz"]), (t) => (t.step = 4), (t) => (t.map = [])]) { const t = R.pack(T); f(t); assert.equal(R.revive(t, 1), null); }
});

/* ---- 部屋 ---- */
const sit = (names) => { const r = new Room({}, {}), W = names.map((name, i) => { const w = { out: [], send(s) { this.out.push(JSON.parse(s)); }, close() {} }; r.on(w, { t: "hello", id: `abcdefgh${i}`, name }); return w; }); return { r, W, last: (i, t) => W[i].out.findLast((m) => m.t === t) }; };
const begin = (q, o = {}) => { q.r.on(q.W[0], { t: "start", game: "kumi", ...o }); for (const w of q.W) q.r.on(w, { t: "ok" }); assert.equal(q.r.phase, "ready"); clearTimeout(q.r.timer); q.r.phase = "play"; };
test("山札組: 1人でも2人でも始まる。3人では始まらない。抜けても残った人が続ける", () => {
  const a = sit(["あき"]); begin(a); a.r.on(a.W[0], { t: "lead", id: "oni" }); assert.equal(a.r.game.ph, "gift"); a.r.on(a.W[0], { t: "exit" }); assert.equal(a.r.phase, "lobby"); a.r.stop(); const t = sit(["あき", "はる", "なつ"]); t.r.on(t.W[0], { t: "start", game: "kumi" }); assert.equal(t.r.phase, "lobby");
  const q = sit(["あき", "はる"]); begin(q); q.W.forEach((w, i) => q.r.on(w, { t: "lead", id: ["oni", "kapa"][i] })); q.r.on(q.W[1], { t: "exit" }); assert.equal(q.r.phase, "play"); assert.ok(q.r.game.T.p[1].out); q.r.stop();
  const T = R.start(1); T.map = R.chart(rng(4)); T.p[0].id = "tanu"; T.p[0].deck = R.deckOf("tanu"); T.trail = [0, T.map[0][0].to[0]]; T.step = 2; T.life = 31; const s = sit(["あき"]); begin(s, { load: R.pack(T) }); assert.equal(s.r.game.ph, "road"); assert.deepEqual([s.r.game.T.life, s.r.game.T.step], [31, 2]); s.r.stop();
});
