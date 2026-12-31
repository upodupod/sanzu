// 道連れ。サーバーの進行を人の代わりに最後まで回し、部屋の出入りと続きの記録も確かめる
import test from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
registerHooks({ resolve: (s, c, next) => (s === "cloudflare:workers" ? { url: "data:text/javascript,export class DurableObject{}", shortCircuit: true } : next(s, c)) });
const { Room } = await import("../src/index.js"), { Michi } = await import("../src/michi.js"), M = await import("../public/michi-core.js"), R = await import("../public/michi-road.js"), { CHARM, TRAIT, MARK } = await import("../public/oni-core.js"), { rng } = await import("../src/rng.js");

// 届いた画面だけを見て1手ずつ動く。easy: 命を足して最後の羅刹まで行かせる
function trip(n, seed, { easy, part = -1, load = -1 } = {}) {
  const r = rng(seed * 7 + n), st = [{}, {}]; let g = new Michi({ seats: Array(n).fill({}), seed }), saved = null, k = 0;
  for (; k < 6000 && !g.over; k++) {
    if (k === part) g.leave(1);
    if (saved && load > 0 && k >= load) { load = -1; const L = saved; g = new Michi({ seats: Array(L.p.length).fill({}), seed: seed + 1, load: JSON.parse(JSON.stringify(L)) }); assert.equal(g.ph, "road"); const keep = (o) => [o.s, o.mk, o.cut, o.met, o.p.map((p) => [p.id, p.ch])]; assert.deepEqual(keep(R.pack(g.T)), keep(L)); for (let i = 0; i < 2; i++) st[i] = g.T.p[i] ? g.intro(i).now : {}; }
    if (easy && g.T.life > 0 && g.ph !== "fight") g.T.life = g.T.max = 400;
    for (let i = 0; i < g.T.p.length; i++) {
      if (g.T.p[i].out) continue; if (k % 37 === 5) st[i] = g.intro(i).now || st[i]; // ときどきつなぎ直す
      for (const q of g.frame(i)?.q || []) { const s = JSON.stringify(q); assert.ok(!s.includes("undefined") && !s.includes("null,null,null"), q.t); if (q.v?.p[1]) assert.equal(q.v.p[1].h, undefined); if (["go", "wait", "decide", "gift", "road", "stop"].includes(q.t)) st[i] = q; if (q.save) { saved = q.save; assert.ok(s.length < 2600); } }
      const q = st[i]; if (g.ph === "lead") { g.input(i, { t: "lead", id: R.LEADERS[Math.floor(r() * R.LEADERS.length)] }); continue; } if (!q?.t || r() < 0.2) continue;
      if (q.t === "go" && q.v.p[0].left) { const c = q.v.h[Math.floor(r() * q.v.h.length)], A = M.catches(g.G, c, i, true); g.input(i, { t: r() < 0.05 ? "pass" : "play", c, f: A.length ? A[0][0] : null }); }
      else if (q.t === "wait" && !q.i) g.input(i, { t: "pick", v: q.h[0] }); else if (q.t === "decide") g.input(i, { t: r() < 0.5 || q.must ? "loose" : "hold" });
      else if (q.t === "gift") g.input(i, { t: "got", c: q.ch[0].slice(0, q.n), m: 0 }); else if (q.t === "road") g.input(i, { t: "vote", v: r() < 0.2 ? 1 : 0 });
      else if (q.t === "stop") g.input(i, { t: "stop", v: q.k === "event" ? (r() < 0.7 ? 0 : 1) : q.k === "fire" ? R.trains(g.T.p[i])[0] || "rest" : r() < 0.5 ? q.L[0] : "no" });
    }
  }
  return { g, saved, k };
}
test("道連れ: 1人でも2人でも止まらず最後まで進む", () => { for (const n of [1, 2]) for (let s = 0; s < 10; s++) assert.ok(trip(n, s).g.over, `${n}人 ${s}`); });
test("道連れ: 最後の羅刹まで。途中で相棒が抜けても続きから始めても終わる", () => {
  let boss = 0; for (let s = 0; s < 14; s++) { const { g } = trip(2, s, { easy: 1, part: s % 3 === 1 ? 60 + s * 17 : -1, load: s % 3 === 2 ? 120 : -1 }); assert.ok(g.over, String(s)); assert.equal(g.over.co, 1); if (g.over.foe === "oni") { boss++; assert.equal(g.over.step, 4); } } assert.ok(boss > 6, String(boss));
  for (let s = 0; s < 6; s++) assert.ok(trip(1, s, { easy: 1, load: 150 }).g.over);
});
test("道連れ: 協力用の説明は出している間だけ。鬼札の説明と数字は元に戻る", () => {
  const was = JSON.stringify([CHARM, TRAIT, MARK]); M.wear(true); assert.notEqual(JSON.stringify([CHARM, TRAIT, MARK]), was); for (const k in M.CO) assert.ok(!/相手/.test(CHARM[k].t), k + CHARM[k].t); M.wear(true); M.wear(false); assert.equal(JSON.stringify([CHARM, TRAIT, MARK]), was); M.wear(false);
  for (const k of ["chiri", "fuki", "tanza", "kusa", "kemono", "bake", "kasa", "sakana", "hashigo", "shiki"]) assert.equal(M.CO[k]?.v, undefined, k); // 役の計算は鬼札と共通
});
test("道連れ: 防ぎきった番は敵の攻撃もおまけも起きない。放った番も敵は動けない", () => {
  const start = () => { const T = R.start(1); T.p[0].id = "kitsune"; const G = M.battle(T, { id: "hebi", hard: false, k: 0, life: 200, at: 1 }, rng(3)); for (const _ of M.open(G)); return G; }, run = (it) => { const L = []; for (let q = it.next(); !q.done; q = it.next(q.value.ask ? q.value.h[0] : undefined)) if (!q.value.ask) L.push(q.value.t); return L; };
  let G = start(), n = G.act.n; assert.equal(G.act.x, "moyasu"); let f = G.field.length, L = run(M.strike(G)); assert.ok(L.includes("hit") && L.includes("deed")); assert.equal(G.life, 60 - n); assert.equal(G.field.length, f - 1);
  G = start(); G.act.n = 0; f = G.field.length; L = run(M.strike(G)); assert.ok(L.includes("miss") && !L.includes("hit") && !L.includes("deed")); assert.equal(G.life, 60); assert.equal(G.field.length, f);
  // 盾の札を取った枚数だけ弱まる
  G = start(); const a = G.act, c = G.p[0].hand.find((q) => M.catches(G, q, 0, true).length); a.k = 15; a.n = a.was = 50; G.deck = []; run(M.play(G, 0, c, M.catches(G, c, 0, true)[0][0])); assert.equal(a.n, 50 - a.per * G.cap.length);
  // 放つ。命が点のぶんだけ減り、敵は動かず次の局へ
  G = start(); G.cap = [0, 8, 28]; const w = M.score(G, 0); assert.ok(w.sum > 0); L = run(M.loose(G, 0)); assert.ok(!L.includes("hit") && L.includes("deal")); assert.equal(G.foe.life, 200 - w.hit); assert.equal(G.life, 60); assert.deepEqual(G.cap, []);
  // こいこい。倍率+1、敵は予告どおりに動く
  G = start(); G.cap = [0, 8, 28]; n = G.act.n; L = run(M.hold(G)); assert.equal(G.mult, 2); assert.ok(L.includes("hit")); assert.equal(G.life, 60 - n);
});
test("道連れ: 続きの記録は作り物を受けつけない", () => {
  const T = R.start(1); T.p[0].id = "oni"; T.step = 2; T.p[0].ch = ["kasa"]; T.p[0].lv = { kasa: 2 }; const o = R.pack(T); assert.ok(R.revive(o, 1)); assert.equal(R.revive(o, 2), null); assert.equal(R.revive(null, 1), null); assert.equal(R.revive({ ...o, v: 9 }, 1), null); assert.equal(R.revive({ ...o, p: [{ id: "__proto__" }] }, 1), null);
  const x = R.revive({ ...o, l: 9999, x: 9999, s: 99, mk: "3xxx 99bai constructor", cut: [0, 0, 999, "a"], p: [{ id: "oni", ch: "kasa9 nanika1 constructor1 kasa3 kasa3", g: { kuse: 1e9 } }] }, 1); assert.ok(x.life <= M.LIFE && x.max <= M.LIFE && x.step <= 4); assert.deepEqual(x.p[0].ch, ["kasa"]); assert.equal(x.p[0].lv.kasa, 3); assert.equal(x.p[0].g.kuse, 99); assert.deepEqual(x.cut, []); assert.deepEqual(x.mk, {});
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
  const T = R.start(1); T.p[0].id = "tanu"; T.step = 3; T.life = 31; const s = sit(["あき"]); begin(s, { load: R.pack(T) }); assert.equal(s.r.game.ph, "road"); assert.equal(s.r.game.T.life, 31); assert.equal(s.r.game.T.step, 3); s.r.stop();
  const d = sit(["あき", "はる"]); begin(d); d.r.players[1].ws = null; d.r.cast[1].gone = Date.now(); d.r.paused = true; d.r.on(d.W[0], { t: "alone" }); assert.equal(d.r.paused, false); assert.ok(d.r.game.T.p[1].out); d.r.stop();
});
