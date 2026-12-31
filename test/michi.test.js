// 道連れ。サーバーの進行を人の代わりに最後まで回し、部屋の出入りと続きの記録も確かめる
import test from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
registerHooks({ resolve: (s, c, next) => (s === "cloudflare:workers" ? { url: "data:text/javascript,export class DurableObject{}", shortCircuit: true } : next(s, c)) });
const { Room } = await import("../src/index.js"), { Michi } = await import("../src/michi.js"), M = await import("../public/michi-core.js"), R = await import("../public/michi-road.js"), { CHARM, TRAIT, MARK } = await import("../public/oni-core.js"), { rng } = await import("../src/rng.js");

// 届いた画面だけを見て1手ずつ動く。easy: 命を足して最後の主まで行かせる
function trip(n, seed, { easy, part = -1, load = -1 } = {}) {
  const r = rng(seed * 7 + n), st = [{}, {}]; let g = new Michi({ seats: Array(n).fill({}), seed }), saved = null, k = 0;
  for (; k < 9000 && !g.over; k++) {
    if (k === part) g.leave(1);
    if (saved && load > 0 && k >= load) { load = -1; const L = saved; g = new Michi({ seats: Array(L.p.length).fill({}), seed: seed + 1, load: JSON.parse(JSON.stringify(L)) }); assert.equal(g.ph, "road"); const keep = ({ l, x, ...o }) => o; assert.deepEqual(keep(R.pack(g.T)), keep(L)); for (let i = 0; i < 2; i++) st[i] = g.T.p[i] ? g.intro(i).now : {}; }
    if (easy && g.T.life > 0 && g.ph !== "fight") g.T.life = g.T.max = 400;
    for (let i = 0; i < g.T.p.length; i++) {
      if (g.T.p[i].out) continue; if (k % 37 === 5) st[i] = g.intro(i).now || st[i]; // ときどきつなぎ直す
      for (const q of g.frame(i)?.q || []) {
        const t = JSON.stringify(q); assert.ok(!t.includes("undefined") && !t.includes("NaN"), q.t); assert.ok(t.length < 3600, `${q.t} ${t.length}`); if (q.v?.p && g.on.length > 1) assert.ok(Array.isArray(q.v.p[1].h)); // 相棒の手札はいつも届く
        if (q.t === "deed") assert.ok(Number.isInteger(q.n), q.x);
        if (["go", "wait", "decide", "gift", "trove", "road", "stop"].includes(q.t)) st[i] = q; if (q.t === "picked") st[i] = { ...st[i], pick: q.pick }; if (q.save) saved = q.save;
      }
      const q = st[i]; if (g.ph === "lead") { g.input(i, { t: "lead", id: R.LEADERS[Math.floor(r() * R.LEADERS.length)] }); continue; } if (!q?.t || r() < 0.2 || (q.pick?.[0] >= 0 && r() < 0.8)) continue;
      const vote = (v) => (q.pick?.[1] >= 0 && r() < 0.6 ? q.pick[1] : v);
      if (q.t === "go" && q.v.p[0].left) { const h = q.v.p[0].h, c = h[Math.floor(r() * h.length)], A = M.catches(g.G, c, i, true); if (r() < 0.4) g.input(i, { t: "ult" }); if (r() < 0.1 && q.v.p[1]?.h.length) g.input(i, { t: "wish", k: "out", c: q.v.p[1].h[0] }); g.input(i, { t: r() < 0.05 ? "pass" : "play", c, f: A.length ? A[0][0] : null }); }
      else if (q.t === "wait" && !q.i) g.input(i, { t: "pick", v: q.h[0] }); else if (q.t === "decide") g.input(i, { t: "say", v: r() < 0.6 || q.must ? "loose" : "hold" });
      else if (q.t === "gift") g.input(i, { t: "got", c: q.ch[0].slice(0, q.n), m: 0 }); else if (q.t === "road") g.input(i, r() < 0.2 ? { t: "lot" } : { t: "vote", v: vote(q.W[Math.floor(r() * q.W.length)]) }); else if (q.t === "trove") g.input(i, { t: "trove", v: vote(Math.floor(r() * q.L.length)) });
      else if (q.t === "stop") g.input(i, { t: "stop", v: q.k === "event" ? vote(r() < 0.7 ? 0 : 1) : q.k === "fire" ? R.trains(g.T.p[i])[0] || (g.T.rel.includes("keppan") ? "no" : "rest") : r() < 0.5 ? q.L[0] : "no" });
    }
  }
  return { g, saved, k };
}
test("道連れ: 1人でも2人でも止まらず最後まで進む", () => { for (const n of [1, 2]) for (let s = 0; s < 8; s++) assert.ok(trip(n, s).g.over, `${n}人 ${s}`); });
test("道連れ: 道の主まで。途中で相棒が抜けても続きから始めても終わる", () => {
  let boss = 0; for (let s = 0; s < 9; s++) { const { g } = trip(2, s, { easy: 1, part: s % 3 === 1 ? 60 + s * 17 : -1, load: s % 3 === 2 ? 120 : -1 }); assert.ok(g.over, String(s)); assert.equal(g.over.co, 1); if (g.over.foe === M.BOSS) { boss++; assert.equal(g.over.step, R.LAST); } } assert.ok(boss > 4, String(boss));
  for (let s = 0; s < 3; s++) assert.ok(trip(1, s, { easy: 1, load: 150 }).g.over);
});
test("道連れ: 地図。どの道も主まで続き、手前は必ず焚き火。線は交差しない", () => {
  for (let s = 0; s < 120; s++) {
    const T = R.chart(rng(s)); assert.equal(T.length, R.LAST + 1); assert.deepEqual(T[R.LAST].map((q) => [q.k, q.id]), [["boss", M.BOSS]]); assert.ok(T[R.LAST - 1].every((q) => q.k === "fire")); assert.ok(T[0].every((q) => q.k === "foe"));
    T.forEach((L, i) => { if (i) L.forEach((_, j) => assert.ok(T[i - 1].some((q) => q.to.includes(j)))); if (i < R.LAST) L.forEach((q) => assert.ok(q.to.length)); for (let a = 0; a < L.length; a++) for (let b = a + 1; b < L.length; b++) if (i < R.LAST) assert.ok(L[a].x < L[b].x && Math.max(...L[a].to) <= Math.min(...L[b].to), `${s} ${i}`); });
  }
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
  for (const id of R.LEADERS) { const H = start(2); H.p[0].id = id; H.p[0].u = 99; run(M.ult(H, 0)); assert.equal(new Set([...H.field, ...H.deck, ...H.cap, ...H.gone, ...H.p.flatMap((q) => q.hand)]).size, 48, id); }
});
test("道連れ: 続きの記録は作り物を受けつけない", () => {
  const T = R.start(1); T.map = R.chart(rng(4)); T.p[0].id = "oni"; T.step = 2; T.trail = [0, T.map[0][0].to[0]]; T.p[0].ch = ["kasa"]; T.p[0].lv = { kasa: 2 }; T.rel = ["neko"]; const o = JSON.parse(JSON.stringify(R.pack(T))); assert.ok(R.revive(o, 1)); assert.equal(R.revive(o, 2), null); assert.equal(R.revive(null, 1), null); assert.equal(R.revive({ ...o, v: 1 }, 1), null); assert.equal(R.revive({ ...o, p: [{ id: "__proto__" }] }, 1), null); assert.equal(R.revive({ ...o, m: null }, 1), null); assert.equal(R.revive({ ...o, a: [0, 9] }, 1), null);
  const x = R.revive({ ...o, l: 9999, r: ["neko", "neko", "constructor"], mk: "3xxx 99bai constructor", cut: [0, 0, 999, "a"], p: [{ ...o.p[0], ch: "kasa9 nanika1 constructor1 kasa3 kasa3", g: { kuse: 1e9 } }] }, 1); assert.ok(x.life <= x.max); assert.deepEqual(x.rel, ["neko"]); assert.deepEqual(x.p[0].ch, ["kasa"]); assert.equal(x.p[0].lv.kasa, 3); assert.ok(x.p[0].g.kuse <= 99); assert.deepEqual(x.mk, {});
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
test("道連れ: 頼みごと、行き先の相談、くじ引き", () => {
  const g = new Michi({ seats: [{}, {}], seed: 5 }), got = (i, t) => (g.frame(i)?.q || []).filter((q) => q.t === t); g.input(0, { t: "lead", id: "oni" }); g.input(1, { t: "lead", id: "kapa" }); for (const i of [0, 1]) g.input(i, { t: "got", c: g.given(i).ch[0].slice(0, 3), m: 0 }); if (g.ph === "trove") for (const i of [0, 1]) g.input(i, { t: "trove", v: 0 }); assert.equal(g.ph, "road");
  got(0, ""); got(1, ""); const W = R.ways(g.T); assert.ok(W.length > 1); g.input(0, { t: "look", s: 3, v: 0 }); assert.deepEqual(got(1, "look"), [{ t: "look", s: 3, v: 0 }]); g.input(0, { t: "vote", v: W[0] }); g.input(0, { t: "lot" }); assert.equal(g.ph, "road"); g.input(1, { t: "vote", v: W[1] }); assert.equal(g.ph, "road"); g.input(1, { t: "lot" }); assert.equal(g.ph, "fight"); const v = got(0, "lot")[0].v; assert.ok(W.slice(0, 2).includes(v)); assert.equal(g.T.trail[0], v);
  got(1, ""); const c = g.G.p[1].hand[0]; g.input(0, { t: "wish", k: "out", c }); assert.deepEqual(got(1, "wish")[0].w, [null, { k: "out", c }]); g.input(0, { t: "wish", k: "out", c: g.G.p[0].hand[0] }); assert.equal(got(1, "wish").length, 0); g.input(0, { t: "wish", k: "out", c }); assert.deepEqual(got(1, "wish")[0].w, [null, null]);
});
