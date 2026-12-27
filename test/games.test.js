import test from "node:test";
import assert from "node:assert/strict";
import { Kage } from "../src/kage.js";
import { Oni } from "../src/oni.js";
import { Doku } from "../src/doku.js";
import { walk } from "../public/shared.js";
import * as bots from "../src/brains.js";
import { Tama } from "../src/tama.js";
import { CARDS, COMBO, Field, stats, combos, ring } from "../public/tama-core.js";
function play(G, seed, max, n = 3) { const g = Object.assign(new G({ seats: Array.from({ length: n }, () => ({ cpu: true })), seed }), bots[G.id]), dt = 1 / G.fps; let t = 0; const ev = {}; while (!g.over && t < max) { g.drive(dt); g.tick(dt); t += dt; for (let i = 0; i < n; i++) { const f = g.frame(i); if (i === 0) for (const e of f?.e || []) ev[e[0]] = (ev[e[0]] || 0) + 1; } } return { g, t, ev }; }
const tally = (rs) => [0, 1, 2].map((i) => rs.filter((r) => r.g.over?.win === i).length).join("/");
const avg = (rs, f) => Math.round((rs.reduce((a, r) => a + (f(r) || 0), 0) / rs.length) * 10) / 10;

test("影踏み: 自動対戦で最後まで進み、奪い合いが起きる", (t) => {
  const rs = Array.from({ length: 16 }, (_, s) => play(Kage, s + 1, 110));
  t.diagnostic(`勝ち${tally(rs)} 死亡${avg(rs, (r) => r.ev.die)} 囲み${avg(rs, (r) => r.ev.cap)} 1位${avg(rs, (r) => parseFloat(r.g.over.rank[0].v))}% 3位${avg(rs, (r) => parseFloat(r.g.over.rank[2].v))}%`);
  assert.ok(rs.every((r) => r.g.over)); assert.ok(avg(rs, (r) => r.ev.die) >= 2); assert.ok(avg(rs, (r) => parseFloat(r.g.over.rank[0].v)) > 20);
});
test("影踏み: 囲むと中が自分の土地になり、線を踏まれると土地ごと奪われる", () => {
  const g = new Kage({ seats: [{}, {}, {}], seed: 1 }), [a, b] = g.p; g.nextOrb = 999;
  g.own.fill(0); g.tr.fill(0); for (const p of g.p) { p.alive = false; p.back = 99; }
  const place = (p, x, y) => { Object.assign(p, { x, y, alive: true, out: false, path: [], safe: 0, cell: g.idx(x, y) }); for (let j = -2; j < 3; j++) for (let i = -2; i < 3; i++) g.own[g.idx(x + i, y + j)] = p.i + 1; };
  place(a, 20, 20); const go = (p, ang, sec) => { p.ta = p.a = ang; for (let t = 0; t < sec; t += 1 / 30) g.tick(1 / 30); };
  go(a, 0, 1); go(a, Math.PI / 2, 0.8); go(a, Math.PI, 1); go(a, -Math.PI / 2, 0.8);
  assert.equal(a.alive, true); assert.equal(a.out, false); assert.ok(g.count()[1] > 100, `土地 ${g.count()[1]}`); assert.equal(g.own[g.idx(27, 25)], 1);
  g.p.forEach((p) => (p.x = Math.min(p.x, 60))); place(b, 50, 60); const land = g.count()[1];
  a.x = 20; a.y = 20; a.cell = g.idx(20, 20); go(a, -Math.PI / 2, 0.9); const mid = a.path[Math.floor(a.path.length / 2)]; assert.ok(a.out);
  Object.assign(b, { x: (mid % 72) - 3, y: ((mid / 72) | 0) + 0.5 }); b.cell = g.idx(b.x, b.y); b.ta = b.a = 0; for (let n = 0; n < 12 && a.alive; n++) g.tick(1 / 30);
  assert.equal(a.alive, false); assert.equal(b.kills, 1); assert.equal(g.count()[1], 0); assert.ok(g.count()[2] >= land);
});
test("鬼火: 自動対戦で2本先取まで決着し、偏らない", (t) => {
  const rs = Array.from({ length: 14 }, (_, s) => play(Oni, s + 1, 900));
  t.diagnostic(`勝ち${tally(rs)} 本数${avg(rs, (r) => r.ev.round)} 1本あたり${avg(rs, (r) => r.t / r.ev.round)}秒 爆発${avg(rs, (r) => r.ev.boom / r.ev.round)}/本 拾い${avg(rs, (r) => r.ev.item / r.ev.round)}/本 圧死${avg(rs, (r) => (r.ev.fall || 0) / r.ev.round)}`);
  assert.ok(rs.every((r) => r.g.over)); assert.ok(avg(rs, (r) => r.t / r.ev.round) > 15);
});
test("鬼火: 壁にめりこまず、角を曲がれる", () => {
  const solid = (x, y) => x < 0 || y < 0 || x > 10 || y > 12 || (x % 2 === 1 && y % 2 === 1), p = { x: 0, y: 0 }; let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; let d = 2, far = 0;
  for (let n = 0; n < 20000; n++) { if (r() < 0.08) d = Math.floor(r() * 5); walk(p, d, 5.5, 1 / 30, solid); assert.ok(!solid(Math.round(p.x), Math.round(p.y)), JSON.stringify(p)); assert.ok(Math.min(Math.abs(p.x - Math.round(p.x)), Math.abs(p.y - Math.round(p.y))) < 0.32); far = Math.max(far, p.x + p.y); }
  assert.ok(far > 18); const c = { x: 0.6, y: 0 }; for (let n = 0; n < 20; n++) walk(c, 3, 5, 1 / 30, solid); assert.ok(c.y > 1, "0.6マスずれていても角を曲がれる");
});
test("毒杯: 決着がつき、手札と毒の位置が漏れない", (t) => {
  const rs = Array.from({ length: 200 }, (_, s) => play(Doku, s + 1, 3000));
  t.diagnostic(`勝ち${tally(rs)} 時間${avg(rs, (r) => r.t)}秒 嘘だ${avg(rs, (r) => r.ev.call)}回 飲む${avg(rs, (r) => r.ev.sip)}杯 嘘の割合${Math.round((rs.reduce((a, r) => a + r.g.p.reduce((x, p) => x + p.lies, 0), 0) / rs.reduce((a, r) => a + r.ev.lay, 0)) * 100)}%`);
  assert.ok(rs.every((r) => r.g.over && r.ev.die === 2));
  const g = new Doku({ seats: [{}, {}, {}], seed: 3 }); while (g.ph !== "play") g.tick(0.1);
  const i = g.turn, o = (i + 1) % 3; g.input(o, { t: "lay", c: [0] }); assert.equal(g.p[o].hand.length, 5); g.input(i, { t: "call" }); assert.equal(g.ph, "play"); g.input(i, { t: "lay", c: [0, 1, 2, 3] }); assert.equal(g.p[i].hand.length, 5);
  g.input(i, { t: "lay", c: [0, 0, 1] }); assert.equal(g.p[i].hand.length, 3); const v = JSON.stringify(g.view(o)); assert.ok(!v.includes("cards") && !v.includes('"lie"') && !v.includes("poison"));
});
test("2人でも、4つとも決着がつく", (t) => {
  for (const [G, max] of [[Kage, 110], [Oni, 900], [Doku, 3000], [Tama, 1200]]) { const rs = Array.from({ length: 12 }, (_, s) => play(G, s + 50, max, 2)); assert.ok(rs.every((r) => r.g.over && r.g.over.rank.length === 2)); t.diagnostic(`${G.id} 勝ち${tally(rs)} ${avg(rs, (r) => r.t)}秒`); }
});
test("途中でいなくなった人は抜け、戻れば続けられる。放置しても止まらない", () => {
  const k = new Kage({ seats: [{}, {}, {}], seed: 5 }); k.tick(1 / 30); k.seats[1].away = true; k.tick(1 / 30); assert.equal(k.p[1].alive, false); assert.ok(k.count()[2] > 0); k.seats[1].away = false; for (let n = 0; n < 40; n++) k.tick(1 / 30); assert.equal(k.p[1].alive, true);
  const o = new Oni({ seats: [{}, {}, {}], seed: 5 }); o.seats[0].away = o.seats[2].away = true; for (let n = 0; n < 30 * 30 && !o.over; n++) o.tick(1 / 30); assert.equal(o.over?.win, 1);
  const d = new Doku({ seats: [{}, {}, {}], seed: 5 }); for (let n = 0; n < 10 * 3600 && !d.over; n++) d.tick(0.1); assert.ok(d.over);
});
test("CPUだけが残ったら、見ている人を待たせずに決着する", () => {
  const seats = () => [{}, { cpu: true }, { cpu: true }], run = (g, brain, max) => { Object.assign(g, brain); let t = 0; for (; !g.over && t < max; t += 1 / g.constructor.fps) { g.drive(1 / g.constructor.fps); g.tick(1 / g.constructor.fps); } return t; };
  for (let s = 1; s <= 6; s++) {
    const o = new Oni({ seats: seats(), seed: s }); const t = run(o, { ...bots.oni, drive(dt) { if (this.t > 0) this.p[0].alive = false; bots.oni.drive.call(this, dt); } }, 400); assert.ok(o.over && t < 200, `鬼火 ${t}`);
    const d = new Doku({ seats: seats(), seed: s }); d.p[0].alive = false; d.order.unshift(0); d.turn = 1; assert.ok(run(d, bots.doku, 400) < 200 && d.over, "毒杯");
  }
});
test("魂撃ち: 自動対戦で5人先取まで決着し、偏らない", (t) => {
  const rs = Array.from({ length: 40 }, (_, s) => play(Tama, s + 1, 1200));
  t.diagnostic(`勝ち${tally(rs)} 時間${avg(rs, (r) => r.t)}秒 戦${avg(rs, (r) => r.g.n)} 最大の札${Math.max(...rs.flatMap((r) => r.g.c.map((c) => Object.values(c).reduce((a, b) => a + b, 0))))}`);
  assert.ok(rs.every((r) => r.g.over && r.g.sc[r.g.over.win] >= 5)); assert.ok(avg(rs, (r) => r.g.n) >= 4);
});
test("魂撃ち: どの力も見た目どおりに効き、全部のせでも止まらない", () => {
  let s = 5; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, all = Object.fromEntries(Object.keys(CARDS).map((k) => [k, CARDS[k].max])); assert.equal(combos(all).length, Object.keys(COMBO).length);
  // 動かない相手を撃ち、10秒で与えた傷をくらべる
  const dmg = (c, foe = {}) => { const f = new Field({ cards: [c, foe], spots: [[2, 6], [8, 6]], rnd, hearts: false }); f.p[1].cd = 1e9; let d = 0; for (let n = 0; n < 300; n++) { f.p[1].hp = f.p[0].hp = 1e5; f.t = Math.min(f.t, 15); f.step(1 / 30); for (const e of f.ev) if (e[0] === "hit" && e[1] === 1) d += e[2]; f.ev = []; } return d; };
  const base = dmg({}); for (const k of ["haya", "dai", "doku", "tomo", "baku", "soda"]) assert.ok(dmg({ [k]: 1 }) > base * 1.1, `${k} ${dmg({ [k]: 1 })} / ${base}`);
  assert.ok(dmg({ haya: 3, doku: 3 }) > dmg({ haya: 3 }) * 1.3 && dmg({ hane: 1, baku: 1 }) > base);
  const wall = (c) => { const f = new Field({ cards: [c, {}], graves: [[5, 5], [5, 6], [5, 7]], spots: [[3, 6.5], [8, 6.5]], rnd, hearts: false }); f.p[1].cd = 1e9; f.p[1].hp = 1e5; for (let n = 0; n < 200; n++) f.step(1 / 30); return 1e5 - f.p[1].hp; }; assert.equal(wall({}), 0); assert.ok(wall({ nuke: 1 }) > 0);
  const f = new Field({ cards: [all, all, all], spots: [[2, 2], [9, 2], [5, 11]], rnd }); const t0 = performance.now(); for (let n = 0; n < 60 * 30 && f.p.filter((p) => p.alive).length > 1; n++) { for (const p of f.p) { if (n % 9 === 0) p.a = rnd() * 6.28; if (n % 40 === 0) f.rush(p.i); p.hp = f.t < 15 ? 1000 : p.hp; } f.step(1 / 30); assert.ok(f.b.length <= 210 && f.p.every((p) => Number.isFinite(p.x + p.y + p.hp))); f.ev = []; }
  assert.ok(f.p.filter((p) => p.alive).length <= 1, "霧で必ず終わる"); assert.ok(performance.now() - t0 < 4000);
});
test("魂撃ち: 突進は弾をすり抜け、墓にめりこまない。不正な操作は通らない", () => {
  const f = new Field({ cards: [{}, {}], graves: [[4, 5], [6, 5]], spots: [[5.5, 9], [5.5, 2]], hearts: false }); let s = 3; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, p = f.p[0]; f.p[1].cd = p.cd = 1e9;
  for (let n = 0; n < 9000; n++) { f.t = 1; if (n % 7 === 0) p.a = rnd() * 6.28; if (n % 50 === 0) f.rush(0); f.step(1 / 30); f.p[1].hp = 100; for (const [x, y] of [[4, 5], [6, 5]]) assert.ok(Math.hypot(p.x - Math.max(x, Math.min(x + 1, p.x)), p.y - Math.max(y, Math.min(y + 1, p.y))) > 0.36, `${p.x},${p.y}`); }
  const q = new Field({ cards: [{}, {}], spots: [[2, 6], [8, 6]], hearts: false }); q.p[0].cd = q.p[1].cd = 1e9; q.p[1].a = Math.PI; q.shoot(q.p[0], 7.2, 6, 0, 1); q.rush(1); q.step(1 / 30); q.step(1 / 30); q.step(1 / 30); assert.equal(q.p[1].hp, 105);
  const g = new Tama({ seats: [{}, {}, {}], seed: 4 }); for (const m of [{ t: "mv", a: "x" }, { t: "mv", a: 1e999 }, { t: "pick", n: 0 }, { t: "dash" }]) g.input(0, m); assert.equal(g.f.p[0].a, null); assert.deepEqual(g.c[0], {}); g.ph = "pick"; g.u[0].picks = 1; g.u[0].offer = ["hane", "baku", "doku"]; g.input(0, { t: "pick", n: 9 }); assert.deepEqual(g.c[0], {}); g.input(0, { t: "pick", n: 1 }); g.input(0, { t: "pick", n: 1 }); assert.deepEqual(g.c[0], { baku: 1 }); assert.ok(!JSON.stringify(g.frame(1)).includes('"hane"'));
});
test("魂撃ち: 決めた人数で終わり、倒せなかった人だけ2つ取れる", () => {
  for (const goal of [1, 3, 15]) for (const n of [2, 3]) {
    const g = Object.assign(new Tama({ seats: Array.from({ length: n }, () => ({ cpu: true })), seed: goal * 31 + n, goal }), bots.tama); let ph = "", seen = 0;
    for (let k = 0; k < 30 * 1500 && !g.over; k++) { g.drive(1 / 30); g.tick(1 / 30); if (g.ph === "pick" && ph !== "pick") { seen++; g.u.forEach((u, i) => { if (u.offer.length) assert.equal(u.picks, g.f.kills[i] ? 1 : 2); }); assert.ok(g.sc.every((s) => s < goal)); } ph = g.ph; }
    assert.ok(g.over, `${goal}人 ${n}席`); assert.ok(g.sc[g.over.win] >= goal); if (goal === 1) assert.equal(seen, g.n - 1); assert.equal(g.round().goal, goal);
  }
  // 力を取り尽くしても止まらない
  const g = new Tama({ seats: [{}, {}], seed: 9 }); g.c = g.c.map(() => Object.fromEntries(Object.keys(CARDS).map((k) => [k, CARDS[k].max]))); delete g.c[0].mi; g.ph = "end"; g.t = 0; g.tick(1 / 30); assert.equal(g.ph, "pick"); assert.equal(g.u[1].picks, 0); g.input(0, { t: "pick", n: 0 }); assert.equal(g.u[0].picks, 0); assert.equal(g.c[0].mi, 1); for (let k = 0; k < 40; k++) g.tick(1 / 30); assert.notEqual(g.ph, "pick");
});
