// 部屋の途中退出。cloudflare:workers だけ空の土台に差しかえて、本物の Room を動かす
import test from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
registerHooks({ resolve: (s, c, next) => (s === "cloudflare:workers" ? { url: "data:text/javascript,export class DurableObject{}", shortCircuit: true } : next(s, c)) });
const { Room } = await import("../src/index.js");

const sit = (names, cpus = 0) => {
  const r = new Room({}, {}), W = names.map((name, i) => { const w = { out: [], send(s) { this.out.push(JSON.parse(s)); }, close() {} }; r.on(w, { t: "hello", id: `abcdefgh${i}`, name }); return w; });
  for (let i = 0; i < cpus; i++) r.on(W[0], { t: "cpu", on: true }); return { r, W, last: (i, t) => W[i].out.findLast((m) => m.t === t) };
};
const begin = (q, game) => { q.r.on(q.W[0], { t: "start", game }); for (const w of q.W) q.r.on(w, { t: "ok" }); assert.equal(q.r.phase, "ready"); clearTimeout(q.r.timer); q.r.phase = "play"; };
const step = (g, n) => { for (let k = 0; k < n && !g.over; k++) { g.drive(1 / 30); g.tick(1 / 30); } };

test("途中退出: 鬼札の対局中に抜けたら残った方の勝ち。抜けた人は部屋で次を待つ", () => {
  const q = sit(["あき", "はる"]); begin(q, "oni"); for (const [i, w] of q.W.entries()) q.r.on(w, { t: "lead", id: ["oni", "mukuro"][i] }); assert.equal(q.r.game.ph, "gift");
  q.r.on(q.W[0], { t: "exit" }); assert.equal(q.r.phase, "over"); assert.equal(q.last(1, "over").win, 1); assert.ok(q.last(1, "over").left); assert.equal(q.last(1, "news").name, "あき");
  assert.equal(q.last(0, "room").seat, -1); assert.equal(q.last(1, "room").seat, 1); assert.equal(q.last(1, "room").players[1].wins, 1); assert.ok(!q.last(0, "over"));
  q.r.on(q.W[0], { t: "set", len: 0 }); assert.equal(q.last(0, "room").len, 0); q.r.on(q.W[1], { t: "start", game: "oni" }); assert.equal(q.last(0, "room").seat, 0); q.r.stop(); // そのまま次の試合に入れる
});
test("途中退出: リーダーを選ぶ前と遊び方の画面では勝ち負けなし。CPU相手は部屋に戻るだけ", () => {
  for (const game of ["oni", "tama"]) { const q = sit(["あき", "はる"]); begin(q, game); q.r.on(q.W[1], { t: "exit" }); assert.equal(q.r.phase, "lobby"); assert.ok(!q.last(0, "over")); assert.equal(q.last(0, "news").name, "はる"); }
  const t = sit(["あき", "はる"]); t.r.on(t.W[0], { t: "start", game: "oni" }); assert.equal(t.r.phase, "teach"); t.r.on(t.W[0], { t: "exit" }); assert.equal(t.r.phase, "lobby");
  const c = sit(["あき"], 2); begin(c, "tama"); c.r.on(c.W[0], { t: "exit" }); assert.equal(c.r.phase, "lobby"); assert.equal(c.r.cpus.length, 2);
});
test("途中退出: 魂撃ちの2人戦は残った方の勝ち。3人以上はCPUが席を引きついで最後まで進む", () => {
  const two = sit(["あき", "はる"]); begin(two, "tama"); two.W.forEach((w, i) => two.r.on(w, { t: "cls", c: ["kama", "gun"][i] })); step(two.r.game, 300); assert.ok(two.r.game.n); two.r.on(two.W[1], { t: "exit" }); assert.equal(two.r.phase, "over"); assert.equal(two.last(0, "over").win, 0); assert.equal(two.last(0, "over").rank.length, 2);
  const q = sit(["あき", "はる"], 1), g = () => q.r.game; q.r.on(q.W[0], { t: "set", d: -1, game: "tama" }); begin(q, "tama"); q.r.on(q.W[0], { t: "cls", c: "kama" });
  q.r.on(q.W[1], { t: "exit" }); assert.equal(q.r.phase, "play"); assert.equal(q.last(0, "news").cpu, 1); assert.equal(q.last(1, "room").seat, -1); assert.equal(q.last(0, "room").cast[1].cpu, true); // リーダーを選ぶ前でもCPUが選ぶ
  q.r.on(q.W[1], { t: "lobby" }); q.r.on(q.W[1], { t: "exit" }); assert.equal(q.r.phase, "play"); // 待っている人から試合は止められない
  step(g(), 400); assert.ok(g().cls.every(Boolean)); q.r.on(q.W[0], { t: "exit" }); assert.equal(q.r.phase, "lobby"); // 人がいなくなったら終わり
});

test("今日の魂撃ち: 日付だけで中身が決まり、1人で始まって場所も異変も最後まで変わらない", async () => {
  const { WIT, GOAL, daily, near, record, note, today } = await import("../public/tama-day.js"), { CLASS, ODD, STAGES } = await import("../public/tama-core.js");
  const L = Array.from({ length: 13 }, (_, i) => daily(20270101 + i)); assert.equal(new Set(L.map((q) => q.c)).size, 13); for (const q of L) { assert.deepEqual(daily(q.d), q); assert.ok(STAGES[q.stage] && ODD[q.odd] && q.stage !== q.odd); assert.equal(new Set([q.c, ...q.foes]).size, 4); assert.ok(q.foes.every((k) => CLASS[k])); }
  const q = sit(["あき"]), d = today(); q.r.on(q.W[0], { t: "start", game: "tama", day: d }); q.r.on(q.W[0], { t: "ok" }); assert.equal(q.r.phase, "ready"); clearTimeout(q.r.timer); q.r.phase = "play"; const g = q.r.game, D = daily(d);
  assert.deepEqual([g.cls, g.ph, g.goal, q.r.cast.length, q.r.cpus.length], [[D.c, ...D.foes], "class", GOAL, 4, 0]); assert.deepEqual(g.seats.map((s) => s.wit), WIT);
  g.input(0, { t: "cls", c: "gun", k: 0, g: 0 }); assert.equal(g.cls[0], D.c); g.input(0, { t: "cls", c: D.c, go: 1 }); step(g, 10); assert.equal(g.ph, "ready"); const seen = new Set(); for (let n = 0; n < 30 * 900 && !g.over; n++) { step(g, 1); if (g.ph === "fight") seen.add(`${g.stage} ${g.m.odd}`); }
  assert.deepEqual([...seen], [`${D.stage} ${D.odd}`]); assert.equal(g.over.day, d); assert.ok(g.over.n >= 1); clearInterval(q.r.loop);
  const two = sit(["あき", "はる"]); two.r.on(two.W[0], { t: "start", game: "tama", day: d }); assert.equal(two.r.phase, "lobby"); assert.equal(near(20200101), false);
  const box = {}; globalThis.localStorage = { getItem: (k) => box[k] ?? null, setItem: (k, v) => (box[k] = String(v)) };
  assert.equal(note({ d, won: false, n: 5, sc: 0 }), false); assert.equal(note({ d, won: false, n: 6, sc: 4 }), true); assert.equal(note({ d, won: true, n: 9, sc: 7 }), true); assert.equal(note({ d, won: true, n: 9, sc: 7 }), false); assert.equal(note({ d, won: true, n: 7, sc: 7 }), true); assert.equal(note({ d, won: false, n: 3, sc: 6 }), false); assert.deepEqual(record(d), { d, all: 1, last: d, won: true, n: 7, sc: 7, tries: 6 }); assert.equal(record(d + 1).tries, 0); delete globalThis.localStorage;
});

test("通信: 前と違う所だけ送り、受けた側で同じ中身に戻る", async () => {
  const { Thin, diff, patch } = await import("../public/thin.js"), J = (o) => JSON.parse(JSON.stringify(o));
  for (const [a, b] of [[{ a: 1, b: [1, 2] }, { a: 1, b: [1, 2, 3] }], [{ p: [{ h: [1], x: 1 }, { h: [2] }] }, { p: [{ h: [1] }, { h: [2], y: null }] }], [{ a: 1, b: 2 }, { b: 2, a: 1 }], [{ a: { k: 1 } }, { a: [1] }], [{ a: null }, { a: {} }], [{ a: 1, b: 2, c: 3 }, { a: 1, c: 3, b: 2 }]]) assert.equal(JSON.stringify(patch(a, J(diff(a, b) ?? { "~": {} }))), JSON.stringify(b));
  for (const game of ["michi", "oni"]) {
    const q = sit(["あき", "はる"]), sent = [], raw = q.r.send; for (const p of q.r.players) p.slim = true; q.r.send = function (p, o) { sent.push([p, J(o)]); return raw.call(this, p, o); }; begin(q, game); const T = new Map(), at = new Map(); let big = 0, small = 0;
    const flow = () => { q.r.cast.forEach((p, i) => { const f = q.r.game.frame(i); if (f) q.r.send(p, { ...f, t: "s" }); }); for (const [p, o] of sent.splice(0)) { if (o.t === "begin") T.set(p, new Thin()); const k = at.get(p) || 0, L = p.ws.out; let n = k; while (L[n] && L[n].t !== o.t) n++; at.set(p, n + 1); if (o.t !== "s" || !o.q) continue; big += JSON.stringify(o).length; small += JSON.stringify(L[n]).length; assert.deepEqual(T.get(p).open(J(L[n])), o); } };
    flow(); q.W.forEach((w, i) => q.r.on(w, { t: "lead", id: ["oni", "mukuro"][i] })); flow(); const g = q.r.game; q.W.forEach((w, i) => q.r.on(w, { t: "got", c: g.gift[i].ch[0].slice(0, g.gift[i].n), m: 0 })); flow();
    for (let n = 0; n < 400 && !g.over; n++) { q.W.forEach((w, i) => { if (game === "oni") { const a = g.ask; if (a?.i === i) q.r.on(w, { t: "a", n: g.n, v: a.ask === "play" ? g.G.p[i].hand[0] : a.ask === "pick" ? a.h[0] : false }); else if (g.ph === "gift" && !g.gift[i].got) q.r.on(w, { t: "got", c: g.gift[i].ch[0].slice(0, g.gift[i].n), m: 0 }); } else if (g.ph === "trove") q.r.on(w, { t: "trove", v: 0 }); else if (g.ph === "road") q.r.on(w, { t: "vote", v: 0 }); else if (g.ph === "gift") q.r.on(w, { t: "got", c: g.gift[i].ch[0].slice(0, g.gift[i].n), m: 0 }); else if (g.ask) q.r.on(w, { t: "pick", v: g.ask.h[0] }); else if (g.deciding) q.r.on(w, { t: "say", v: "loose" }); else if (g.G?.p[i].hand.length) q.r.on(w, { t: "play", c: g.G.p[i].hand[0], f: g.G.field[n % g.G.field.length], k: n }); }); flow(); }
    assert.ok(small < big * 0.5, `${game} ${small}/${big}`); q.r.stop();
  }
});
test("遊びの中でエラーが出ても部屋は止まらない。道連れは直前の地図、鬼札はその局の頭から。だめなら部屋に戻る", () => {
  const log = console.error; console.error = () => {}; try {
    const q = sit(["あき", "はる"]); begin(q, "michi"); let g = q.r.game; q.W.forEach((w, i) => q.r.on(w, { t: "lead", id: ["oni", "mukuro"][i] })); q.W.forEach((w, i) => q.r.on(w, { t: "got", c: g.gift[i].ch[0].slice(0, g.gift[i].n), m: 0 })); q.W.forEach((w) => q.r.on(w, { t: "trove", v: 0 })); assert.equal(g.ph, "road");
    const life = g.T.life; q.W.forEach((w) => q.r.on(w, { t: "vote", v: 0 })); if (g.ph === "fight") g.G.life = g.T.life = 3; const show = g.show; g.show = () => { throw Error("試し"); }; q.r.guard(() => g.show()); g.show = show; assert.deepEqual([q.r.phase, g.ph, g.T.step, g.T.life, g.gen], ["play", "road", 0, life, null]);
    assert.equal(q.last(1, "begin").ph, "road"); assert.equal(q.last(1, "oops").back, "michi"); q.W.forEach((w) => q.r.on(w, { t: "vote", v: 0 })); assert.notEqual(g.ph, "road"); q.r.stop();
    const o = sit(["あき", "はる"]); begin(o, "oni"); g = o.r.game; o.W.forEach((w, i) => o.r.on(w, { t: "lead", id: ["oni", "mukuro"][i] })); o.W.forEach((w, i) => o.r.on(w, { t: "got", c: g.gift[i].ch[0].slice(0, g.gift[i].n), m: 0 })); assert.equal(g.ph, "play"); const was = g.G.p.map((p) => p.life); g.G.p[0].life = 1; g.ask = null;
    o.r.guard(() => { throw Error("試し"); }); assert.deepEqual([o.r.phase, g.ph, g.deals, g.G.p.map((p) => p.life)], ["play", "play", 1, was]); assert.ok(g.ask && o.last(0, "begin").ask); for (let n = 0; n < 9; n++) o.r.guard(() => { throw Error("試し"); }); assert.equal(o.r.phase, "lobby"); assert.ok(o.last(0, "oops") && !o.last(0, "oops").back);
    const t = sit(["あき", "はる"]); begin(t, "tama"); t.r.guard(() => { throw Error("試し"); }); assert.equal(t.r.phase, "play"); for (let n = 0; n < 40; n++) t.r.guard(() => { throw Error("試し"); }); assert.equal(t.r.phase, "lobby");
  } finally { console.error = log; }
});
