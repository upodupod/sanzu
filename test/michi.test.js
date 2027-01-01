// 道連れ。サーバーの進行を人の代わりに最後まで回し、部屋の出入りと続きの記録も確かめる
import test from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
registerHooks({ resolve: (s, c, next) => (s === "cloudflare:workers" ? { url: "data:text/javascript,export class DurableObject{}", shortCircuit: true } : next(s, c)) });
const CO = await import("../public/oni-core.js"); const { Room } = await import("../src/index.js"), { Michi } = await import("../src/michi.js"), M = await import("../public/michi-core.js"), R = await import("../public/michi-road.js"), E = await import("../public/michi-event.js"), { CHARM, TRAIT, MARK } = await import("../public/oni-core.js"), { rng } = await import("../src/rng.js");

// 届いた画面だけを見て1手ずつ動く。easy: 命を足して最後の主まで行かせる
function trip(n, seed, { easy, part = -1, load = -1, deep = 0, day = 0 } = {}) {
  const r = rng(seed * 7 + n), st = [{}, {}]; let g = new Michi({ seats: Array(n).fill({}), seed, deep, day }), saved = null, k = 0;
  for (; k < 24000 && !g.over; k++) {
    if (k === part) g.leave(1);
    if (saved && load > 0 && k >= load) { load = -1; const L = saved; g = new Michi({ seats: Array(L.p.length).fill({}), seed: seed + 1, load: JSON.parse(JSON.stringify(L)) }); assert.equal(g.ph, "road"); const keep = ({ l, x, ...o }) => o; assert.deepEqual(keep(R.pack(g.T)), keep(L)); for (let i = 0; i < 2; i++) st[i] = g.T.p[i] ? g.intro(i).now : {}; }
    if (g.G) { const A = flat(g.G); assert.equal(new Set(A).size, A.length, "同じ札が2枚ある"); }
    if (easy && g.T.life > 0 && g.ph !== "fight") g.T.life = g.T.max = 3000;
    for (let i = 0; i < g.T.p.length; i++) {
      if (g.T.p[i].out) continue; if (k % 37 === 5) st[i] = g.intro(i).now || st[i]; // ときどきつなぎ直す
      for (const q of g.frame(i)?.q || []) {
        const t = JSON.stringify(q); assert.ok(!t.includes("undefined") && !t.includes("NaN"), q.t); assert.ok(t.length < 6000, `${q.t} ${t.length}`); if (q.v?.p && g.on.length > 1) assert.ok(Array.isArray(q.v.p[1].h)); // 相棒の手札はいつも届く
        if (["deed", "ka"].includes(q.t)) assert.ok(Number.isInteger(q.n), q.x);
        if (["go", "wait", "decide", "gift", "trove", "road", "stop"].includes(q.t)) st[i] = q; if (q.t === "picked") st[i] = { ...st[i], pick: q.pick }; if (q.save) saved = q.save;
      }
      const q = st[i]; if (g.ph === "lead") { g.input(i, { t: "lead", id: R.LEADERS[Math.floor(r() * R.LEADERS.length)] }); continue; } if (!q?.t || r() < 0.2 || (q.pick?.[0] >= 0 && r() < 0.8)) continue;
      const vote = (v) => (q.pick?.[1] >= 0 && r() < 0.6 ? q.pick[1] : v);
      if (q.t === "go" && q.v.p[0].left) { const h = q.v.p[0].h, c = h[Math.floor(r() * h.length)], A = M.catches(g.G, c, i, true); if (r() < 0.4) g.input(i, { t: "ult" }); if (r() < 0.1 && q.v.p[1]?.h.length) g.input(i, { t: "wish", k: "out", c: q.v.p[1].h[0] }); g.input(i, { t: r() < 0.05 ? "pass" : "play", c, f: A.length ? A[0][0] : null }); }
      else if (q.t === "wait" && !q.i) g.input(i, { t: "pick", v: q.h[0] }); else if (q.t === "decide") g.input(i, { t: "say", v: r() < 0.6 || q.must ? "loose" : "hold" });
      else if (q.t === "gift") g.input(i, { t: "got", c: q.ch[0].slice(0, q.n), m: 0 }); else if (q.t === "road") g.input(i, r() < 0.2 ? { t: "lot" } : { t: "vote", v: vote(q.W[Math.floor(r() * q.W.length)]) }); else if (q.t === "trove") g.input(i, { t: "trove", v: vote(Math.floor(r() * q.L.length)) });
      else if (q.t === "stop") g.input(i, { t: "stop", v: q.k === "event" ? vote(Math.floor(r() * 3)) : q.k === "fire" ? R.trains(g.T.p[i])[0] || (g.T.rel.includes("keppan") ? "no" : "rest") : r() < 0.5 ? q.L[0] : "no" });
    }
  }
  return { g, saved, k };
}
test("道連れ: 1人でも2人でも止まらず最後まで進む", () => { for (const n of [1, 2]) for (let s = 0; s < 8; s++) assert.ok(trip(n, s).g.over, `${n}人 ${s}`); });
test("道連れ: 3つの層の最後の主まで。途中で相棒が抜けても続きから始めても終わる", () => {
  let boss = 0; for (let s = 0; s < 9; s++) { const { g } = trip(2, s, { easy: 1, part: s % 3 === 1 ? 60 + s * 17 : -1, load: s % 3 === 2 ? 120 : -1 }); assert.ok(g.over, String(s)); assert.equal(g.over.co, 1); if (M.LASTS.includes(g.over.foe)) { boss++; assert.equal(g.over.step, R.TOTAL - 1); assert.equal(g.T.fl, R.FLOORS - 1); } } assert.ok(boss > 4, String(boss));
  for (let s = 0; s < 3; s++) assert.ok(trip(1, s, { easy: 1, load: 150 }).g.over);
});
test("道連れ: 地図。どの道も主まで続き、手前は必ず焚き火。線は交差しない", () => {
  const main = new Set(), seen = new Set(); for (let s = 0; s < 180; s++) {
    const fl = s % 3, T = R.chart(rng(s), 0, {}, fl); assert.ok(T.every((L) => L.length <= 4)); for (const q of T.flat()) if (q.id) assert.ok(M.FLOOR[fl][q.k === "boss" ? "boss" : "foe"].includes(q.id)); assert.equal(T.length, R.LAST + 1); assert.equal(T[R.LAST].length, 1); assert.equal(T[R.LAST][0].k, "boss"); main.add(T[R.LAST][0].id); T.flat().forEach((q) => q.ev && seen.add(q.ev)); assert.ok(T[R.LAST - 1].every((q) => q.k === "fire")); assert.ok(T[0].every((q) => q.k === "foe"));
    T.forEach((L, i) => { if (i) L.forEach((_, j) => assert.ok(T[i - 1].some((q) => q.to.includes(j)))); if (i < R.LAST) L.forEach((q) => assert.ok(q.to.length)); for (let a = 0; a < L.length; a++) for (let b = a + 1; b < L.length; b++) if (i < R.LAST) assert.ok(L[a].x < L[b].x && Math.max(...L[a].to) <= Math.min(...L[b].to), `${s} ${i}`); });
  }
  assert.deepEqual([...main].sort(), [...M.BOSS].sort()); assert.equal(seen.size, Object.keys(R.EVENT).length); // 主も出来事も全部どこかで出る
});
test("道連れ: 協力用の説明は出している間だけ。鬼札の説明と数字は元に戻る", () => {
  const was = JSON.stringify([CHARM, TRAIT, MARK]); M.wear(true); assert.notEqual(JSON.stringify([CHARM, TRAIT, MARK]), was); for (const k in M.CO) assert.ok(!/相手/.test(CHARM[k].t), k + CHARM[k].t); M.wear(true); M.wear(false); assert.equal(JSON.stringify([CHARM, TRAIT, MARK]), was); M.wear(false);
  for (const k of ["chiri", "fuki", "tanza", "kusa", "kemono", "bake", "kasa", "sakana", "hashigo", "shiki"]) assert.equal(M.CO[k]?.v, undefined, k); // 役の計算は鬼札と共通
});
const start = (n = 1, id = "susu", more = {}) => { const T = R.start(n); T.p.forEach((p, i) => (p.id = ["kitsune", "kapa"][i])); Object.assign(T, more); const G = M.battle(T, { id, hard: false, k: 0, life: 200, at: 1 }, rng(3)); for (const _ of M.open(G)); return G; };
const run = (it) => { const L = []; for (let q = it.next(); !q.done; q = it.next(q.value.ask ? q.value.h[0] : undefined)) if (!q.value.ask) L.push(q.value); return L; }, kinds = (L) => L.map((q) => q.t);
test("道連れ: 防ぎきった番は敵の攻撃も技も起きない。放った番も敵は動けない", () => {
  let G = start(), n = G.act.n, f = G.field.length, L; assert.equal(G.act.x, "moeru"); assert.equal(M.aimed(G).length, G.act.v); L = kinds(run(M.strike(G))); assert.ok(L.includes("hit") && L.includes("deed")); assert.equal(G.life, 60 - n); assert.equal(G.field.length, f - 1);
  G = start(); G.act.n = 0; f = G.field.length; L = kinds(run(M.strike(G))); assert.ok(L.includes("miss") && !L.includes("hit") && !L.includes("deed")); assert.equal(G.life, 60); assert.equal(G.field.length, f);
  // 盾の札を取った枚数だけ弱まる
  G = start(); const a = G.act, c = G.p[0].hand.find((q) => M.catches(G, q, 0, true).length); a.k = 15; a.n = a.was = 50; G.deck = []; run(M.play(G, 0, c, M.catches(G, c, 0, true)[0][0])); assert.equal(a.n, 50 - a.per * G.cap.length);
  // 放つ。2人の力の合計だけ敵の命が減り、敵は動かず次の局へ
  G = start(2); G.cap = [0, 8, 28]; const P = M.power(G); assert.ok(P.W[0].dmg && P.W[1].dmg); assert.equal(P.raw, P.W[0].dmg + P.W[1].dmg); L = kinds(run(M.loose(G))); assert.ok(!L.includes("hit") && L.includes("deal")); assert.equal(G.foe.life, 200 - P.hit); assert.equal(G.life, 60); assert.deepEqual(G.cap, []);
  // こいこい。倍率+1、敵は予告どおりに動く
  G = start(); G.cap = [0, 8, 28]; n = G.act.n; L = kinds(run(M.hold(G))); assert.equal(G.mult, 2); assert.ok(L.includes("hit")); assert.equal(G.life, 60 - n);
});
test("道連れ: 役がなければ放つ力は0。とどめにもならない", () => { for (const n of [1, 2]) { const G = start(n); G.foe.life = 1; const P = M.power(G); assert.equal(P.hit, 0); assert.equal(P.kill, false); assert.equal(M.able(G), false); } });
test("道連れ: 奥義は札でたまり、打ったら0に戻る。秘宝は戦いに効く", () => {
  const G = start(1, "susu", { rel: ["monme"] }); assert.equal(G.mult, 2); const p = G.p[0]; assert.equal(M.canUlt(G, 0), false); p.u = M.need(G, 0); assert.ok(M.canUlt(G, 0)); const L = run(M.ult(G, 0)); assert.equal(L[0].t, "ult"); assert.ok(p.u < M.need(G, 0)); assert.equal(M.canUlt(G, 0), false);
  for (const id of R.LEADERS) { const H = start(2); H.p[0].id = id; H.p[0].u = 99; run(M.ult(H, 0)); assert.equal(new Set([...H.field, ...H.deck, ...H.cap, ...H.gone, ...H.p.flatMap((q) => q.hand)]).size, 49, id); } // 48枚と天狗札1枚
});
test("道連れ: 続きの記録は作り物を受けつけない", () => {
  const T = R.start(1); T.map = R.chart(rng(4)); T.p[0].id = "oni"; T.step = 2; T.trail = [0, T.map[0][0].to[0]]; T.p[0].ch = ["kasa"]; T.p[0].lv = { kasa: 2 }; T.rel = ["neko"]; const o = JSON.parse(JSON.stringify(R.pack(T))); assert.ok(R.revive(o, 1)); assert.equal(R.revive(o, 2), null); assert.equal(R.revive(null, 1), null); assert.equal(R.revive({ ...o, v: 1 }, 1), null); assert.equal(R.revive({ ...o, p: [{ id: "__proto__" }] }, 1), null); assert.equal(R.revive({ ...o, m: null }, 1), null); assert.equal(R.revive({ ...o, a: [0, 9] }, 1), null);
  const x = R.revive({ ...o, l: 9999, r: ["neko", "neko", "constructor"], mk: "3xxx 99bai constructor", cut: [0, 0, 999, "a"], p: [{ ...o.p[0], ch: "kasa9 nanika1 constructor1 kasa3 kasa3", g: { kuse: 1e9 } }] }, 1); assert.ok(x.life <= x.max); assert.deepEqual(x.rel, ["neko"]); assert.deepEqual(x.p[0].ch, ["kasa"]); assert.equal(x.p[0].lv.kasa, 3); assert.ok(x.p[0].g.kuse <= 99); assert.deepEqual(x.mk, {});
  assert.deepEqual(R.revive(o, 1).mix, [48]); const y = R.revive({ ...o, w: "ten ten constructor kaze " + "bin ".repeat(20), d: 0.9 }, 1); assert.deepEqual(y.mix.map(M.kaOf).filter((k) => k !== "bin"), ["ten", "ten", "kaze"]); assert.equal(y.mix.length, 11); assert.equal(y.soft, 0);
});

const flat = (G) => [...G.field, ...G.deck, ...G.cap, ...G.gone, ...G.p.flatMap((q) => q.hand)];
test("道連れ: 変わり札。使えば1つ効いて台から消える。敵の混ぜた札は1回きり", () => {
  const use = (k, f = () => {}) => { const G = start(1), c = 48 + Object.keys(M.KA).indexOf(k) * 8 + 5; G.p[0].hand.push(c); G.deck = [40, 41, 42, 43]; f(G); const was = { life: G.life, mult: G.mult, foe: G.foe.life, cap: G.cap.length }, L = run(M.play(G, 0, c, null)); assert.equal(L.find((q) => q.t === "ka").k, k); assert.ok(!flat(G).includes(c), k); return { G, was, L }; };
  let o = use("ten"); assert.ok(o.G.cap.length >= o.was.cap + 3); o = use("ten", (G) => (G.deck = [])); assert.ok(o.L.find((q) => q.t === "take").L.every((c) => !o.G.field.includes(c))); o = use("fuku"); assert.equal(o.G.mult, o.was.mult + 1); o = use("bin", (G) => (G.mult = 3)); assert.equal(o.G.mult, 2); o = use("bin"); assert.equal(o.G.mult, 1); o = use("kusu", (G) => (G.life = 30)); assert.equal(o.G.life, 36); o = use("akumu"); assert.equal(o.G.life, 57); o = use("onibi"); assert.equal(o.G.foe.life, 190); o = use("nise"); assert.equal(o.G.life, o.was.life);
  const G = start(1), c = 48 + 3 * 8; G.p[0].hand.push(c); G.deck = []; run(M.play(G, 0, c, null)); assert.equal(G.act.n, 0); assert.ok(!kinds(run(M.strike(G))).includes("hit")); // 風神札で攻撃も技も来ない
  for (const x of ["nise", "akumu"]) { const G = start(2); Object.assign(G.act, { x, v: 3, n: 5 }); const n = flat(G).length; run(M.strike(G)); const A = flat(G).filter((q) => M.kaOf(q) === x); assert.equal(A.length, 3, x); assert.equal(new Set(flat(G)).size, n + 3); }
  const H = start(2); Object.assign(H.act, { x: "kawari", v: 1, n: 5 }); const [a, b] = H.p.map((p) => [...p.hand]); run(M.strike(H)); assert.deepEqual([H.p[0].hand, H.p[1].hand].map((L) => [...L].sort()), [b, a].map((L) => [...L].sort()));
  assert.equal(new Set(Object.keys(R.EVENT).map((k) => R.EVENT[k].n)).size, 26);
});
test("道連れ: 出来事26種。1人でも2人でもどの答えでも先へ進む。専用の答えは13人に1つずつ", () => {
  assert.deepEqual(Object.values(R.EVENT).flatMap((D) => (D.who ? [D.who[0]] : [])).sort(), [...R.LEADERS].sort());
  for (const ev of Object.keys(R.EVENT)) for (const n of [1, 2]) for (const own of [0, 1]) {
    const D = R.EVENT[ev], ids = [own && D.who ? D.who[0] : D.who?.[0] === "oni" ? "kapa" : "oni"].concat(n > 1 ? [D.who?.[0] === "tanu" ? "hebi" : "tanu"] : []), O = E.opts(ev, ids), free = E.apart(ev, ids); assert.equal(O.length, (D.a?.length || 2) + (own && D.who ? 1 : 0)); for (const [a, L] of O) assert.ok(a && E.words(L, n > 1), ev);
    for (let s = 0; s < O.length * 3; s++) {
      const T = R.start(n); T.map = R.chart(rng(4)); T.p.forEach((p, i) => { p.id = ids[i]; p.ch = ["kasa", "kuse"]; p.lv = { kasa: 1, kuse: 2 }; }); T.map[2].forEach((q) => { q.k = "event"; q.ev = ev; delete q.id; }); T.trail = [0, T.map[0][0].to[0]]; T.step = 2; const g = new Michi({ seats: Array(n).fill({}), seed: s + 1, load: JSON.parse(JSON.stringify(R.pack(T))) }); for (let i = 0; i < n; i++) g.input(i, { t: "vote", v: R.ways(g.T)[0] }); assert.equal(g.ph, "stop", ev);
      let v = s % O.length; for (const x of ["length", 9, -1, null]) for (let i = 0; i < n; i++) g.input(i, { t: "stop", v: x }); assert.equal(g.ph, "stop"); if (free) { g.input(0, { t: "stop", v: 0 }); assert.equal(g.ph, "stop"); g.input(0, { t: "stop", v }); g.input(1, { t: "stop", v: (v + s) % D.a.length }); } else if (n > 1) { g.input(1, { t: "stop", v: (v + 1) % O.length }); g.input(0, { t: "stop", v }); assert.equal(g.ph, "stop"); g.input(1, { t: "stop", v }); } else g.input(0, { t: "stop", v });
      let more = 0; if (D.step && !v) for (; g.ph === "stop"; more++) { assert.ok(more < D.step.length); assert.equal(E.opts(ev, ids, more + 1).length, 2); v = s > O.length && more ? 1 : 0; for (let i = 0; i < n; i++) g.input(i, { t: "stop", v }); if (v) v = 0; }
      assert.notEqual(g.ph, "stop", `${ev} ${n}人 ${s}`); const got = []; for (let i = 0; i < n; i++) got.push(...(g.frame(i)?.q || [])); const e = got.filter((q) => q.t === "news"); assert.equal(e.length, n * (more + 1)); assert.equal(e.filter((q) => q.mate?.a && q.mate.W).length, free ? 2 : 0); assert.ok(e.every((q) => q.s && Array.isArray(q.W) && q.W.every((w) => typeof w === "string" && w)), ev); assert.ok(!/undefined|NaN|\[object/.test(JSON.stringify(got)), ev); assert.ok(g.T.life >= 1 && g.T.life <= g.T.max); assert.equal(g.ph, O[v][1][0]?.[0] === "fight" ? "fight" : "road"); assert.ok(g.T.p.every((p) => p.ch.length));
    } }
});

test("道連れ: 別々に選ぶ出来事。お守りは選んだ人にだけ。命は半分ずつ。待つ間に抜けたら1人で選び直し", () => {
  const go = () => { const T = R.start(2); T.map = R.chart(rng(4)); T.p.forEach((p, i) => { p.id = ["kapa", "nue"][i]; p.ch = ["kasa", "kuse"]; p.lv = { kasa: 1, kuse: 1 }; }); T.map[2].forEach((q) => { q.k = "event"; q.ev = "ten"; delete q.id; }); T.trail = [0, T.map[0][0].to[0]]; T.step = 2; const g = new Michi({ seats: [{}, {}], seed: 3, load: JSON.parse(JSON.stringify(R.pack(T))) }); for (const i of [0, 1]) g.input(i, { t: "vote", v: R.ways(g.T)[0] }); assert.equal(g.ph, "stop"); return g; };
  const g = go(), was = g.T.life, mix = g.T.mix.length; g.input(0, { t: "stop", v: 0 }); g.input(1, { t: "stop", v: 2 }); const lv = (i) => Object.values(g.T.p[i].lv).reduce((a, b) => a + b, 0); assert.deepEqual([lv(0), lv(1), g.T.life, g.T.mix.length, g.ph], [2, 4, was - 4, mix + 1, "road"]);
  const h = go(); h.input(0, { t: "stop", v: 0 }); h.leave(1); assert.equal(h.ph, "stop"); h.input(0, { t: "stop", v: 0 }); assert.deepEqual([h.ph, h.T.mix.length], ["road", mix + 2]);
});

test("道連れ: 地獄の何丁目。1丁ごとに変化が1つ重なる", () => {
  const T = (d, id = "susu", hard = false) => { const T = R.start(2, d); T.p.forEach((p, i) => (p.id = ["kitsune", "kapa"][i])); T.step = 3; return [T, R.beast(T, 3, { id, k: hard ? "hard" : "foe" })]; }, war = (...a) => { const [t, f] = T(...a), G = M.battle(t, f, rng(3)); run(M.open(G)); return G; }, bad = (d) => R.start(1, d).mix.filter((c) => M.kaOf(c) === "akumu").length;
  const many = (d) => { let n = 0; for (let s = 0; s < 40; s++) n += R.chart(rng(s), d).flat().filter((q) => q.k === "hard").length; return n; }; assert.ok(many(1) > many(0) * 1.4); assert.deepEqual([bad(1), bad(2)], [0, 2]); assert.deepEqual([R.rest(R.start(1, 2)), R.rest(R.start(1, 3))], [6, 3]); assert.ok(R.nap(R.start(1, 5)) < R.nap(R.start(1, 4)));
  assert.equal(T(3, "susu", true)[1].also, undefined); for (const id of Object.keys(M.FOE).filter((k) => !M.BOSS.includes(k))) { const f = T(4, id, true)[1], X = new Set(M.plot(f).map((m) => m.x).filter(Boolean)); assert.ok(X.has(M.FOE[f.also].x), id); assert.ok(X.size > new Set(M.FOE[id].L.map((m) => m.x).filter(Boolean)).size, id); }
  assert.deepEqual([war(5).foe.bone, war(6).foe.bone > 0], [0, true]); assert.equal(M.fury(war(6)), M.RAGE); assert.ok(M.fury(war(7)) > M.RAGE);
  for (const d of [7, 8]) { const G = war(d); G.foe.life = Math.floor(G.foe.max / 2); G.act.n = 0; const L = kinds(run(M.strike(G))); assert.equal(L.includes("rage"), d > 7); } { const a = war(8), b = war(9); assert.ok([1, 3, 6].includes(b.act.per) && [2, 4, 8].includes(a.act.per)); }
  for (const d of [9, 10]) { const [t] = T(d, "enma"), G = M.battle(t, R.beast(t, R.LAST, { id: "enma", k: "boss" }), rng(3)); run(M.open(G)); G.foe.life = 1; G.foe.bone = 0; G.cap = [0, 8, 28]; assert.equal(M.power(G).kill, d < 10); const L = kinds(run(M.loose(G))); assert.equal(L.includes("rise"), d > 9); assert.equal(!!G.over, d < 10); if (d > 9) { assert.ok(G.foe.life > 1); if (G.foe.seg) G.foe.seg = 1; G.foe.life = 1; G.foe.bone = 0; G.cap = [0, 8, 28]; run(M.loose(G)); assert.equal(G.over.win, 1); } }
  for (const [n, s, o] of [[2, 1, { load: 90 }], [1, 2, { load: 90 }], [2, 3, { part: 200 }], [2, 5, {}]]) { const { g } = trip(n, s, { easy: 1, deep: 10, ...o }); assert.equal(g.over.deep, 10); } for (const e of [11, -1, "3", null, 1.5]) assert.ok([0, 10].includes(R.revive({ ...JSON.parse(JSON.stringify(R.pack(Object.assign(R.start(1), { map: R.chart(rng(4)), p: [{ id: "oni", ch: [], lv: {}, g: {}, u: 0 }] })))), e }, 1).deep));
});

test("道連れ: 新しい妖怪の技。鏡、つまみ食い、轢きまわし、精気吸い、あべこべ、潮、お守り封じ、包丁研ぎ", () => {
  const go = (id, k = 0, n = 2) => { const T = R.start(n); T.p.forEach((p, i) => (p.id = ["kitsune", "kapa"][i])); T.step = 5; const G = M.battle(T, R.beast(T, M.BOSS.includes(id) ? R.LAST : 5, { id, k: M.BOSS.includes(id) ? "boss" : "foe" }), rng(4)); G.foe.k = k; run(M.open(G)); return G; }, one = (G, x) => { assert.equal(G.act.x, x); return run(M.strike(G)); }, win = (G) => { G.cap = [0, 8, 28]; return M.power(G); };
  { const G = go("hibi"), v = G.act.v, was = G.life; win(G); assert.equal(M.recoil(G), v); run(M.loose(G)); assert.equal(G.life, was - v); const B = go("hibi"), l = B.life; B.bead = 1; win(B); run(M.loose(B)); assert.deepEqual([B.life, B.bead], [l, 0]); const K = go("hibi"), z = K.life; win(K); K.foe.life = 1; run(M.loose(K)); assert.deepEqual([K.life, K.over.win], [z, 1]); const C = go("hibi"); win(C); C.life = 2; run(M.loose(C)); assert.equal(C.life, 1); const Z = go("hibi"); Z.act.n = 0; assert.equal(M.recoil(Z), 0); }
  { const G = go("futa"), L = M.aimed(G); G.foe.life -= 60; const f = G.foe.life; assert.equal(L.length, 2); one(G, "tsuma"); assert.ok(L.every((c) => !G.p.some((p) => p.hand.includes(c)))); assert.ok(G.foe.life > f); const H = go("futa"), c = M.aimed(H)[0], i = H.p.findIndex((p) => p.hand.includes(c)); H.p[i].hand = H.p[i].hand.filter((q) => q !== c); H.gone.push(c); assert.ok(!M.aimed(H).includes(c)); }
  { const G = go("kuruma"); one(G, "ikioi"); const v = G.foe.rush; assert.ok(v > 0); run(M.strike(G)); assert.ok(G.foe.rush > v); win(G); run(M.loose(G)); assert.equal(G.foe.rush, 0); const H = go("kuruma"); one(H, "ikioi"); H.act.n = 0; run(M.strike(H)); assert.equal(H.foe.rush, 0); }
  { const G = go("busuma"); G.p[0].u = 9; G.p[1].u = 4; one(G, "sui"); assert.ok(G.p[0].u <= 5 && G.p[1].u <= 3); }
  { const G = go("amano"); one(G, "saka"); assert.equal(G.act.rev, 1); run(M.strike(G)); assert.ok(!G.act.rev); }
  { const G = go("umi"); G.life = G.max = 900; let n = 0; for (let k = 1; k <= 6; k++) { const L = kinds(run(M.strike(G))); assert.equal(L.includes("wave"), k % 3 === 0); n += L.includes("wave"); } assert.equal(n, 2); run(M.strike(G)); assert.equal(G.foe.tide, 1); win(G); run(M.loose(G)); assert.equal(G.foe.tide, 0); const H = go("umi", 1), was = new Set(H.field); one(H, "nagasu"); assert.ok(H.field.length && H.field.every((c) => !was.has(c))); }
  { const G = go("yama"); G.p[0].ch = new Set(["kasa"]); G.p[1].ch = new Set(["tsuna", "kiba"]); one(G, "fuu"); assert.deepEqual(G.p.map((p) => p.ch.size), [0, 1]); assert.ok(M.states(G).some((s) => s.x === "fuu")); win(G); run(M.loose(G)); assert.deepEqual(G.p.map((p) => p.ch.size), [1, 2]); const H = go("yama", 2); one(H, "togi"); assert.ok(H.foe.edge > 0); }
  for (const id of Object.keys(M.FOE)) { assert.ok(M.FOE[id].L.every((m) => !m.x || M.DO[m.x]), id); assert.ok(M.FOE[id].x === undefined || M.DO[M.FOE[id].x], id); }
});

/* ---- 部屋 ---- */
const sit = (names, cpus = 0) => { const r = new Room({}, {}), W = names.map((name, i) => { const w = { out: [], send(s) { this.out.push(JSON.parse(s)); }, close() {} }; r.on(w, { t: "hello", id: `abcdefgh${i}`, name }); return w; }); for (let i = 0; i < cpus; i++) r.on(W[0], { t: "cpu", on: true }); return { r, W, last: (i, t) => W[i].out.findLast((m) => m.t === t) }; };
const begin = (q, o = {}) => { q.r.on(q.W[0], { t: "start", game: "michi", ...o }); for (const w of q.W) q.r.on(w, { t: "ok" }); assert.equal(q.r.phase, "ready"); clearTimeout(q.r.timer); q.r.phase = "play"; };
test("道連れ: 1人でも始まる。部屋のCPUは混ざらない。3人では始まらない", () => {
  const q = sit(["あき"], 2); begin(q); assert.equal(q.r.cast.length, 1); q.r.on(q.W[0], { t: "lead", id: "oni" }); assert.equal(q.r.game.ph, "gift"); q.r.on(q.W[0], { t: "exit" }); assert.equal(q.r.phase, "lobby"); q.r.stop();
  const t = sit(["あき", "はる", "なつ"]); t.r.on(t.W[0], { t: "start", game: "michi" }); assert.equal(t.r.phase, "lobby");
});
test("道連れ: 相棒が抜けたら残った人がそのまま続ける。続きの記録からも始められる", () => {
  const q = sit(["あき", "はる"]); begin(q); q.W.forEach((w, i) => q.r.on(w, { t: "lead", id: ["oni", "kapa"][i] })); assert.equal(q.r.game.ph, "gift"); q.r.on(q.W[1], { t: "exit" }); assert.equal(q.r.phase, "play"); assert.equal(q.last(0, "news").name, "はる"); assert.equal(q.last(1, "room").seat, -1); assert.ok(q.r.game.T.p[1].out); q.r.stop();
  const T = R.start(1); T.map = R.chart(rng(4)); T.p[0].id = "tanu"; T.trail = [0, T.map[0][0].to[0]]; T.step = 2; T.life = 31; const s = sit(["あき"]); begin(s, { load: R.pack(T) }); assert.equal(s.r.game.ph, "road"); assert.equal(s.r.game.T.life, 31); assert.equal(s.r.game.T.step, 2); s.r.stop();
  const d = sit(["あき", "はる"]); begin(d); d.r.players[1].ws = null; d.r.cast[1].gone = Date.now(); d.r.paused = true; d.r.on(d.W[0], { t: "alone" }); assert.equal(d.r.paused, false); assert.ok(d.r.game.T.p[1].out); d.r.stop();
});
test("道連れ: 深さを選べるのは部屋を作った人だけ。2人に同じ深さが見え、旅にも効く。続きからなら記録の深さ", () => {
  const q = sit(["あき", "はる"]); q.r.on(q.W[1], { t: "set", deep: 4 }); assert.equal(q.last(0, "room").deep, 0); for (const deep of [11, -1, 2.5, "3"]) q.r.on(q.W[0], { t: "set", deep }); assert.equal(q.last(1, "room").deep, 0); q.r.on(q.W[0], { t: "set", deep: 4 }); for (const i of [0, 1]) assert.equal(q.last(i, "room").deep, 4); begin(q); assert.equal(q.r.game.T.deep, 4); assert.equal(q.r.game.kit(1).deep, 4); q.r.stop();
  const T = R.start(1, 7); T.map = R.chart(rng(4), 7); T.p[0].id = "tanu"; const s = sit(["あき"]); begin(s, { load: R.pack(T) }); assert.equal(s.r.game.T.deep, 7); s.r.stop();
});
test("道連れ: 頼みごと、行き先の相談、くじ引き", () => {
  const g = new Michi({ seats: [{}, {}], seed: 5 }), got = (i, t) => (g.frame(i)?.q || []).filter((q) => q.t === t); g.input(0, { t: "lead", id: "oni" }); g.input(1, { t: "lead", id: "kapa" }); for (const i of [0, 1]) g.input(i, { t: "got", c: g.given(i).ch[0].slice(0, 3), m: 0 }); if (g.ph === "trove") for (const i of [0, 1]) g.input(i, { t: "trove", v: 0 }); assert.equal(g.ph, "road");
  got(0, ""); got(1, ""); const W = R.ways(g.T); assert.ok(W.length > 1); g.input(0, { t: "look", s: 3, v: 0 }); assert.deepEqual(got(1, "look"), [{ t: "look", s: 3, v: 0 }]); g.input(0, { t: "vote", v: W[0] }); g.input(0, { t: "lot" }); assert.equal(g.ph, "road"); g.input(1, { t: "vote", v: W[1] }); assert.equal(g.ph, "road"); g.input(1, { t: "lot" }); assert.equal(g.ph, "fight"); const v = got(0, "lot")[0].v; assert.ok(W.slice(0, 2).includes(v)); assert.equal(g.T.trail[0], v);
  got(1, ""); const c = g.G.p[1].hand[0]; g.input(0, { t: "wish", k: "out", c }); assert.deepEqual(got(1, "wish")[0].w, [null, { k: "out", c }]); g.input(0, { t: "wish", k: "out", c: g.G.p[0].hand[0] }); assert.equal(got(1, "wish").length, 0); g.input(0, { t: "wish", k: "out", c }); assert.deepEqual(got(1, "wish")[0].w, [null, null]);
});
test("道連れ: 会った妖怪とたおした数の記録、実績の条件、次の丁目が開く順", async () => {
  const box = {}; globalThis.localStorage = { getItem: (k) => box[k] ?? null, setItem: (k, v) => void (box[k] = String(v)) };
  const D = await import("../public/michi-deep.js"), { BOSS, FOE } = await import("../public/michi-gear.js"), { FEAT } = await import("../public/feat.js"), ok = (d, two) => D.won(d, two).filter(Boolean);
  const all = Object.keys(FOE); for (const id of all.slice(1)) assert.ok(D.meet(id)); assert.equal(D.cho(), false); assert.equal(D.meet(all[1]), false); D.meet(all[0]); assert.equal(D.cho(), "cho");
  assert.deepEqual(ok(0, false), ["ka1", "hitori"]); assert.deepEqual(ok(5, true), ["ka1", "futari", "c5"]); BOSS.forEach(D.slay); assert.deepEqual(ok(10, true), ["ka1", "futari", "nushi", "c5", "c10"]); for (const k of [...ok(10, true), ...ok(0), D.cho(), "hana", "mamo"]) assert.ok(FEAT[k], k);
  assert.equal(D.record().top, 0); assert.equal(D.clear(0, "oni").open, 1); assert.ok(!D.clear(0, "oni").open); assert.equal(D.record().top, 1); box["sanzu-michi-deep"] = "{こわれた"; assert.equal(D.record().top, 0);
});
test("道連れ: 長い戦いは敵が焦れて、攻撃が番ごとに増える", () => {
  for (const [id, n] of [["susu", 12], ["umi", 20]]) { const T = R.start(2, 0); T.p.forEach((p, i) => (p.id = ["kitsune", "kapa"][i])); T.step = 3; const G = M.battle(T, R.beast(T, 3, { id, k: "foe" }), rng(3)); run(M.open(G)); G.round = n - 1; assert.ok(!kinds(run(M.plan(G))).includes("late")); assert.equal(M.late(G), 0); assert.ok(!M.states(G).some((s) => s.x === "late")); assert.ok(kinds(run(M.plan(G))).includes("late")); assert.equal(M.states(G).find((s) => s.x === "late").v, "+10%"); assert.ok(!kinds(run(M.plan(G))).includes("late")); assert.equal(M.late(G), 2); }
});
test("道連れ: 奥義に要る札はリーダーと人数ごと", () => {
  for (const id of R.LEADERS) for (const n of [1, 2]) { const T = R.start(n); T.p.forEach((p) => (p.id = id)); const G = M.battle(T, R.beast(T, 0, { id: "susu", k: "foe" }), rng(3)), U = M.ULT[id]; assert.equal(M.need(G, 0), n < 2 ? U.s : U.c); assert.ok(Math.min(U.s, U.c) >= 7 && Math.max(U.s, U.c) <= 36, id); }
});
/* ---- 今日の道連れ ---- */
const Y = await import("../public/michi-day.js"), { KIND } = await import("../public/oni-core.js"), { DAY } = await import("../public/michi-gear.js"), dayOf = (k) => { for (let d = 1; d < 32; d++) if (Y.law(20270100 + d) === DAY[k]) return 20270100 + d; };
test("今日の道連れ: 同じ日付なら地図も敵もごほうびも配り札も同じ。部屋の乱数に左右されない", () => {
  const walk = (seed, n) => { const g = new Michi({ seats: Array(n).fill({}), seed, day: 20270102 }), out = [JSON.stringify(g.T.map)]; for (let i = 0; i < n; i++) g.input(i, { t: "lead", id: ["tanu", "nue"][i] }); out.push(JSON.stringify(g.gift.map((q) => q?.ch))); for (let i = 0; i < n; i++) g.input(i, { t: "got", c: g.gift[i].ch[0].slice(0, g.gift[i].n), m: 0 }); out.push(JSON.stringify(g.stop)); for (let i = 0; i < n; i++) g.input(i, { t: "trove", v: 0 }); assert.equal(g.ph, "road"); const w = R.ways(g.T)[0]; for (let i = 0; i < n; i++) g.input(i, { t: "vote", v: w }); if (g.G) out.push(JSON.stringify([g.T.foe, g.G.field, g.G.deck, g.G.p.map((p) => p.hand)])); return out; };
  for (const n of [1, 2]) { const a = walk(1, n), b = walk(99, n); assert.equal(a.length, 4); assert.deepEqual(a, b); }
  assert.notDeepEqual(new Michi({ seats: [{}], seed: 1, day: 20270103 }).T.map, new Michi({ seats: [{}], seed: 1, day: 20270113 }).T.map);
});
test("今日の道連れ: 決まりは10日でひと回り。どの決まりでも1人でも2人でも終わる。続きからでも同じ旅", () => {
  assert.equal(new Set([...Array(10)].map((_, k) => Y.law(20270101 + k).n)).size, 10); assert.deepEqual(Y.law(0), {}); for (const D of Object.values(DAY)) { assert.ok(D.n && D.m.length === 1 && D.t.length <= 20, D.n); assert.ok(!/すると|なら、|ことで|は、/.test(D.t), D.t); }
  for (const k in DAY) for (const n of [1, 2]) { const { g, saved } = trip(n, 3, { day: dayOf(k), easy: 1, load: n > 1 ? 120 : -1 }); assert.ok(g.over, k); assert.equal(g.over.day, dayOf(k)); assert.equal(g.over.deep, 0); if (saved) assert.equal(R.revive(saved, n).day, dayOf(k)); }
});
test("今日の道連れ: 10の決まりが書いてある通りに効く", () => {
  const T = (k, n = 1) => { const g = new Michi({ seats: Array(n).fill({}), seed: 5, day: dayOf(k) }); for (let i = 0; i < n; i++) g.input(i, { t: "lead", id: "oni" }); return g; }, count = (g, k) => g.T.map.flat().filter((q) => q.k === k).length;
  for (let s = 0; s < 6; s++) { const g = T("hi"), G = M.battle(g.T, R.beast(g.T, 0, { k: "foe", id: "nama" }), rng(s)); [...M.open(G)]; assert.ok(G.field.filter((c) => KIND[c] === 8).length >= 2); }
  assert.equal(count(T("ta"), "shop"), 0); assert.ok(count(T("ta"), "chest") > 4); assert.equal(count(T("kyo"), "foe"), 0); assert.ok(count(T("kyo"), "hard") > 8);
  assert.equal(T("ten").T.mix.length, 4); assert.equal(T("ka").T.mix.length, 11); assert.equal(T("ina").T.life, 30); assert.equal(R.rest(T("ina").T), R.rest(R.start(1)) + DAY.ina.heal); assert.equal(R.rest(T("ina").T), 15); assert.equal(T("hou").T.rel.length, 2);
  for (const p of T("kiwa", 2).T.p) assert.equal(p.ch.length, 1); assert.equal(M.fury({ law: DAY.ko, deep: 0 }), 0); assert.ok(M.fury({ law: {}, deep: 0 }) > 0);
  const up = (k) => { const g = T(k), G = M.battle(g.T, R.beast(g.T, 0, { k: "foe", id: "nama" }), rng(4)); [...M.open(G)]; const c = G.p[0].hand.find((c) => c < 48 && M.catches(G, c, 0).length) ?? G.p[0].hand[0]; for (const x of M.play(G, 0, c, M.catches(G, c, 0)[0]?.f ?? null)) if (x.ask) break; return G.p[0].u; }; assert.equal(up("ou"), 2 * up("ina"));
});
test("今日の道連れ: 選べるのは部屋を作った人。日付は今日の前後だけ。段は効かない", async () => {
  assert.ok(Y.valid(20280229)); for (const d of [0, 20270229, 20271301, 20270100, "20270101", 1.5, NaN]) assert.ok(!Y.valid(d), String(d)); const now = Date.UTC(2027, 0, 5, 12); assert.ok(Y.near(20270105, now) && Y.near(20270104, now) && Y.near(20270106, now)); assert.ok(!Y.near(20270103, now) && !Y.near(20270108, now));
  const g = new Michi({ seats: [{}], seed: 2, day: 20270105 }), o = R.pack(g.T); g.T.p[0].id = o.p[0].id = "oni"; assert.equal(R.revive(R.pack(g.T), 1).day, 20270105); assert.equal(R.revive({ ...R.pack(g.T), y: 20270230 }, 1)?.day ?? 0, 0);
  const d = Y.today(), q = sit(["あき", "はる"]); q.r.on(q.W[1], { t: "set", day: d }); assert.equal(q.last(0, "room").day, 0); q.r.on(q.W[0], { t: "set", day: 20200101 }); assert.equal(q.last(0, "room").day, 0); q.r.on(q.W[0], { t: "set", deep: 4 }); q.r.on(q.W[0], { t: "set", day: d }); for (const i of [0, 1]) assert.equal(q.last(i, "room").day, d); begin(q); assert.equal(q.r.game.T.day, d); assert.equal(q.r.game.T.deep, 0); assert.equal(q.r.game.kit(1).day, d); q.r.stop();
});
test("今日の道連れ: その日の最高記録と送る言葉", () => {
  const was = globalThis.localStorage, m = new Map(); globalThis.localStorage = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) };
  try {
    const q = (o) => ({ day: 20270103, who: ["oni"], won: false, step: 4, rounds: 20, ...o }); assert.ok(Y.note(q())); assert.ok(!Y.note(q({ step: 3 }))); assert.ok(Y.note(q({ step: 7 }))); assert.ok(Y.note(q({ won: true, step: 26, rounds: 50 }))); assert.ok(!Y.note(q({ step: 10 }))); assert.ok(Y.note(q({ won: true, step: 10, rounds: 41 }))); assert.ok(Y.note(q({ who: ["oni", "nue"], step: 2 })));
    const r = Y.record(20270103); assert.deepEqual([r.solo.rounds, r.duo.step, r.all], [41, 2, 1]); assert.equal(Y.record(20270104).solo, undefined); assert.equal(Y.record(20270104).all, 1); assert.ok(Y.note(q({ day: 20270104, step: 1 }))); assert.ok(!Y.note(q({ won: true, step: 10 }))); assert.equal(Y.record(20270104).solo.step, 1); m.set("sanzu-michi-day", "{こわれた"); assert.equal(Y.record(20270103).all, 0);
    const s = Y.brag(q({ step: 12 }), "https://example.com"); assert.match(s, /^道連れ 今日の旅 1\/3\n/); assert.ok(s.includes("●●●●●●●●●\n●●●○○○○○○\n○○○○○○○○○\n1人 二の層 4段目まで")); assert.ok(Y.brag(q({ won: true, who: [1, 2] }), "u").includes("●●●●●●●●●\n2人 踏破 20番"));
  } finally { globalThis.localStorage = was; }
});
test("道連れ: 妖怪20体目までの技。読心、壁塗り、巻きとり、月化かし", () => {
  const one = (G, x) => { assert.equal(G.act.x, x); return run(M.strike(G)); }, get = (G, c) => { const p = G.p[0], f = c + (c & 1 ? -1 : 1); for (const L of [G.field, G.deck, ...G.p.map((q) => q.hand)]) for (const q of [c, f]) if (L.includes(q)) L.splice(L.indexOf(q), 1); p.hand.push(c); p.left = 2; G.field = G.field.filter((q) => q >> 2 !== c >> 2); G.field.push(f); G.deck = []; return run(M.play(G, 0, c, f)); };
  // さとり: 印の手札を出すたびに攻撃が上がる。印のない札では上がらない。大数珠があれば読心ごと消える
  for (const n of [1, 2]) { const G = start(n, "satori"), a = G.act, L = M.aimed(G); assert.equal(a.x, "yomu"); assert.ok(L.length && L.every((c) => c >> 2 === a.mo)); const i = G.p.findIndex((p) => p.hand.includes(L[0])), was = (a.n = 50); a.k = 0; G.deck = []; G.p[i].left = 1; const E = run(M.play(G, i, L[0], M.catches(G, L[0], i, true)[0]?.[0] ?? null)).find((q) => q.t === "read"); assert.deepEqual([E.was, E.n, a.n], [was, was + a.v, was + a.v]); }
  { const G = start(2, "satori"), a = G.act, c = G.p[0].hand.find((q) => q >> 2 !== a.mo); a.k = 0; const n = a.n; G.deck = []; run(M.play(G, 0, c, M.catches(G, c, 0, true)[0]?.[0] ?? null)); assert.equal(a.n, n); const l = G.life, d = kinds(run(M.strike(G))); assert.ok(d.includes("hit") && !d.includes("deed")); assert.equal(G.life, l - n); }
  { const G = start(1, "satori"), c = M.aimed(G)[0], n = G.act.n; G.act.k = 0; G.bead = 1; G.deck = []; const L = kinds(run(M.play(G, 0, c, M.catches(G, c, 0, true)[0]?.[0] ?? null))); assert.ok(L.includes("bead") && !L.includes("read")); assert.deepEqual([G.act.n, G.act.x, G.bead], [n, undefined, 0]); }
  // 塗り壁: 壁がある間は半分。タネか光を取った枚数だけ崩れる。カスでは崩れない。壁は3枚まで
  { const G = start(1, "nuri"), v = G.act.v; one(G, "kabe"); assert.equal(G.foe.kabe, v); G.cap = [0, 8, 28]; const P = M.power(G); assert.equal(P.hit, Math.ceil(P.sum / 2)); assert.ok(M.states(G).some((s) => s.x === "kabe")); G.cap = []; assert.ok(!kinds(get(G, 2)).includes("crumble")); assert.equal(G.foe.kabe, v); const E = get(G, 24).find((q) => q.t === "crumble"); assert.deepEqual([E.L, E.left, G.foe.kabe], [[24], v - 1, v - 1]); G.foe.kabe = 0; G.cap = [0, 8, 28]; assert.equal(M.power(G).hit, P.sum); }
  { const G = start(1, "nuri"); G.life = G.max = 900; for (let k = 0; k < 9; k++) run(M.strike(G)); assert.equal(G.foe.kabe, 3); }
  // 一反木綿: こいこいしても倍率はそのまま。1回0まで防げばほどける
  { const G = start(1, "momen"); G.life = G.max = 900; one(G, "maku"); assert.ok(G.foe.maki); G.cap = [0, 8, 28]; const m = G.mult; run(M.hold(G)); assert.equal(G.mult, m); const a = G.act; a.n = a.was = 1; a.k = 15; a.x = undefined; assert.ok(kinds(get(G, 28)).includes("untie")); assert.ok(!G.foe.maki); G.cap = [0, 8, 28]; run(M.hold(G)); assert.equal(G.mult, m + 1); }
  // 猫又: 札の月だけが変わる。先に出した札は化けない。次の局で元に戻る
  for (const n of [1, 2]) { const G = start(n, "mata"), L = M.aimed(G), be = { ...G.act.be }; assert.equal(L.length, 2); assert.ok(L.every((c) => be[c] >= 0 && be[c] < 12 && be[c] !== c >> 2)); one(G, "baka"); assert.deepEqual(G.bake, Object.fromEntries(L.map((c) => [c, be[c]]))); assert.equal(M.turned(G).length, 2); const c = L[0], i = G.p.findIndex((p) => p.hand.includes(c)); G.field = [...Array(48).keys()].filter((q) => !G.p.some((p) => p.hand.includes(q)) && [be[c], c >> 2].includes(q >> 2)); const A = M.catches(G, c, i, true).flat(); assert.ok(A.every((q) => q >> 2 === be[c])); assert.equal(A.length > 0, G.field.some((q) => q >> 2 === be[c])); G.cap = [0, 8, 28]; run(M.loose(G)); assert.deepEqual(G.bake, {}); }
  { const G = start(1, "mata"), c = M.aimed(G)[0]; G.p[0].hand = G.p[0].hand.filter((q) => q !== c); G.gone.push(c); one(G, "baka"); assert.ok(!(c in G.bake)); }
  // 届く画面。化けた札がある時だけ bake が付く
  { const g = new Michi({ seats: [{}], seed: 3 }); g.G = start(1, "mata"); assert.equal(g.view(0).bake, undefined); one(g.G, "baka"); assert.deepEqual(g.view(0).bake, g.G.bake); }
});

test("こいこいのあとにお守りの加点が下がらない", () => {
  const T = R.start(1), p = T.p[0]; p.id = "oni"; p.ch = ["okifuda", "denko", "mukizu"]; p.lv = { okifuda: 1 };
  const G = M.battle(T, { id: "susu", life: 4000, at: 0 }, rng(5)); for (const _ of M.open(G)); const q = G.p[0]; G.cap = [0, 8, 28]; q.hand = [1, 2, 3, 5, 6, 7];
  const a = M.score(G, 0); for (const _ of M.hold(G)); q.hand = [1]; G.life = 1; const b = M.score(G, 0);
  assert.ok(a.plus.some((x) => x[2] === "okifuda") && a.xs.some((x) => x[2] === "denko")); assert.equal(b.pts, a.pts); assert.equal(b.mul, a.mul + 1); assert.ok(b.dmg > a.dmg);
  for (const _ of M.open(G)); G.cap = [0, 8, 28]; q.hand = [1]; G.life = 1; assert.ok(M.score(G, 0).pts < a.pts, "局が変われば元に戻る");
});
test("道連れ: 3つの層。主を討てば命が戻って次の地図。続きの記録も層ごと", () => {
  assert.equal(M.FLOOR.length, 3); const A = M.FLOOR.flatMap((q) => [...q.foe, ...q.boss]); assert.deepEqual([...A].sort(), Object.keys(M.FOE).sort()); assert.equal(new Set(A).size, 24);
  const T = R.start(2); T.p.forEach((p, i) => (p.id = ["oni", "nue"][i])); T.map = R.chart(rng(5)); for (let s = 0, v = 0; s < R.LAST; s++) { T.trail.push(v); v = T.map[s][v].to[0]; } T.step = R.LAST; T.life = 11; const had = T.trail.map((v, s) => T.map[s][v].ev).filter(Boolean);
  assert.equal(R.place(R.far(T)), "一の層 9段目"); assert.equal(R.descend(T, rng(6)), 64); assert.deepEqual([T.fl, T.step, T.life, T.max, T.trail.length], [1, 0, 75, 75, 0]); for (const ev of had) assert.ok(T.met.includes(ev)); assert.equal(R.place(R.far(T)), "二の層 1段目"); assert.ok(M.FLOOR[1].boss.includes(T.map[R.LAST][0].id));
  const o = JSON.parse(JSON.stringify(R.pack(T))), b = R.revive(o, 2); assert.deepEqual([b.fl, b.step, b.met], [1, 0, T.met]); assert.equal(R.revive({ ...o, f: 0 }, 2), null, "ほかの層の敵は受けつけない"); assert.equal(R.revive({ ...o, v: 2 }, 2), null, "前の形の記録");
  const L = [0, 1, 2].map((fl) => { const t = R.start(2); t.fl = fl; return R.beast(t, 3, { id: M.FLOOR[fl].foe[0], k: "foe" }); }); assert.ok(L[0].life < L[1].life && L[1].life < L[2].life && L[0].at < L[1].at && L[1].at < L[2].at);
  for (const s of [1, 2, 3]) { const t = R.start(1); t.fl = 2; for (const k of R.relics(t, rng(s), 3, 1)) assert.ok(M.RELIC[k].r > 1); }
});
test("道連れ: 中身も先も同じマス（主の手前の焚き火）なら指が割れても進む", () => {
  for (let n = 0; n < 30; n++) { const T = R.start(2); T.fl = n % 3; T.map = R.chart(rng(n + 1), 0, {}, T.fl); T.step = R.LAST - 1; const L = T.map[T.step]; for (let i = 1; i < L.length; i++) assert.ok(R.twins(T, 0, i)); T.step = 0; assert.ok(!R.twins(T, 0, 1)); assert.ok(!R.twins(T, 0, undefined)); }
});
test("道連れ: 閻魔の庁の技。角突き、追い討ち、裁き、舌抜き、割れる胴", () => {
  const go = (id, k = 0) => { const T = R.start(2); T.fl = 2; T.p.forEach((p, i) => (p.id = ["kitsune", "kapa"][i])); const boss = M.BOSS.includes(id), G = M.battle(T, R.beast(T, boss ? R.LAST : 3, { id, k: boss ? "boss" : "foe" }), rng(4)); G.foe.k = k; run(M.open(G)); return G; };
  { const G = go("gozu"), a = G.act; assert.equal(a.horn, 1); a.k = 2; a.n = 40; const p = G.p[0], was = a.n; p.hand = [5, 24, 25]; G.field = [4, 6, 7]; p.left = 2; G.foe.life = 1e6; const L = run(M.play(G, 0, 5, null)), g = L.filter((q) => q.t === "guard"); if (g.length) { assert.equal(g[0].off, 1); assert.ok(a.n >= was - a.per * 3); } }
  { const G = go("mezu"); G.act.n = 10; assert.equal(M.bite(G, true).d, 2 * M.bite(G, false).d); }
  { const G = go("enma"), a = G.act; assert.ok(a.sin && a.sin !== a.k); assert.ok(M.aimed(G).every((c) => (CO.bits(c, G.p[0]) & a.sin))); const s = go("enma", 2); s.act.n = 5; s.p[0].u = 30; assert.ok(M.canUlt(s, 0)); run(M.strike(s)); assert.ok(s.mute > 0); assert.ok(!M.canUlt(s, 0)); for (let n = 0; n < 3 && !s.over; n++) { s.life = 60; run(M.strike(s)); } assert.ok(!s.mute || s.act?.x === "shita"); }
  { const G = go("mukade"); G.foe.bone = 0; assert.equal(G.foe.seg, 3); G.cap = [0, 8, 28, 40, 44]; G.foe.life = Math.ceil((G.foe.max * 2) / 3) + 1; const w = M.power(G); assert.ok(w.full && w.hit === 1 && !w.kill); const L = kinds(run(M.loose(G))); assert.ok(L.includes("crack")); assert.equal(G.foe.seg, 2); assert.ok(!G.over); G.foe.seg = 1; G.foe.life = 1; G.foe.bone = 0; G.cap = [0, 8, 28, 40, 44]; run(M.loose(G)); assert.equal(G.over.win, 1); }
});
test("道連れ: 受けとれない返事にも黙らない。選ぶ画面をもう一度送る", () => {
  const last = (g, i) => g.frame(i).q.at(-1), at = (n, k, seed, ev) => { const T = R.start(n); T.fl = 1; T.map = R.chart(rng(seed), 0, {}, 1); T.p.forEach((p, i) => { p.id = ["kapa", "nue"][i]; p.ch = ["kasa"]; p.lv = { kasa: 1 }; }); T.map[2].forEach((q) => { q.k = k; delete q.id; delete q.ev; if (ev) q.ev = ev; }); T.trail = [0, T.map[0][0].to[0]]; T.step = 2; const g = new Michi({ seats: Array(n).fill({}), seed, load: JSON.parse(JSON.stringify(R.pack(T))) }); for (let i = 0; i < n; i++) g.input(i, { t: "vote", v: R.ways(g.T)[0] }); for (let i = 0; i < n; i++) g.frame(i); return g; };
  // 層の主のあとはお守り2つ。1つだけや0個が届いても、選び直せば進む
  const g = at(1, "fire", 5); g.T.foe = { id: M.FLOOR[1].boss[0] }; g.T.down = 9; g.reward(3); const q = last(g, 0); assert.equal(q.n, 2); for (const c of [[], q.ch[0].slice(0, 1), ["nai", "nai2"]]) { g.input(0, { t: "got", c, m: 0 }); const w = last(g, 0); assert.deepEqual([w.t, w.ch, !!w.done], ["gift", q.ch, false]); }
  g.input(0, { t: "got", c: q.ch[0].slice(0, 2), m: 0 }); assert.equal(g.ph, "trove"); g.frame(0); g.input(0, { t: "trove", v: 9 }); assert.equal(last(g, 0).t, "trove"); g.input(0, { t: "trove", v: 0 }); assert.equal(g.ph, "road");
  // 闇市。相棒の買い物で命が足りなくなったら、今の様子を送り直す
  const h = at(2, "shop", 8); h.T.life = 20; const [a, b] = [0, 1].map((i) => h.stop.L[i][0]); h.input(0, { t: "stop", v: a }); h.T.life = 2; h.frame(1); h.input(1, { t: "stop", v: b }); const w = last(h, 1); assert.deepEqual([w.t, w.done, w.kit.life], ["stop", false, 2]); h.input(1, { t: "stop", v: "no" }); assert.equal(h.ph, "road");
  // 出来事の2度押し。前の問いへの答えは次の問いに回らない
  let held = 0; for (let seed = 1; seed < 9; seed++) { const e = at(1, "event", seed, Object.keys(E.EVENT).find((k) => E.EVENT[k].step)); e.input(0, { t: "stop", v: 0, n: 0 }); if (e.ph !== "stop") continue; held++; assert.equal(e.stop.n, 1); e.input(0, { t: "stop", v: 0, n: 0 }); assert.equal(e.stop.n, 1); } assert.ok(held);
});

test("道連れ: 持ち物が増えきった2人の記録も「続きから」で受けとれる長さ", async () => {
  const { readFileSync } = await import("node:fs"), { CHARM } = await import("../public/oni-core.js"), BIG = +readFileSync(new URL("../src/index.js", import.meta.url), "utf8").match(/const BIG = (\d+)/)[1], g = new Michi({ seats: [{}, {}], seed: 5 }), T = R.start(2);
  T.p.forEach((p, i) => { p.id = ["kapa", "nue"][i]; p.ch = Object.keys(CHARM).slice(0, 40); p.lv = Object.fromEntries(p.ch.map((k) => [k, 3])); }); T.map = R.chart(rng(4)); T.rel = Object.keys(M.RELIC); T.mk = Object.fromEntries(Array.from({ length: 48 }, (_, c) => [c, "kin"]));
  const n = JSON.stringify({ t: "start", game: "michi", load: T }).length; assert.ok(g && n > 2048 && n < BIG, String(n));
});
