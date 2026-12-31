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
