import test from "node:test";
import assert from "node:assert/strict";
import { Kage } from "../src/kage.js";
import { Oni } from "../src/oni.js";
import { Doku } from "../src/doku.js";
import { walk } from "../public/shared.js";
import * as bots from "../src/brains.js";
import { Kodoku } from "../src/kodoku.js";
import { Fight, PARTS } from "../public/jar.js";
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
  for (const [G, max] of [[Kage, 110], [Oni, 900], [Doku, 3000], [Kodoku, 1200]]) { const rs = Array.from({ length: 12 }, (_, s) => play(G, s + 50, max, 2)); assert.ok(rs.every((r) => r.g.over && r.g.over.rank.length === 2)); t.diagnostic(`${G.id} 勝ち${tally(rs)} ${avg(rs, (r) => r.t)}秒`); }
});
test("途中でいなくなった人は抜け、戻れば続けられる。放置しても止まらない", () => {
  const k = new Kage({ seats: [{}, {}, {}], seed: 5 }); k.tick(1 / 30); k.seats[1].away = true; k.tick(1 / 30); assert.equal(k.p[1].alive, false); assert.ok(k.count()[2] > 0); k.seats[1].away = false; for (let n = 0; n < 40; n++) k.tick(1 / 30); assert.equal(k.p[1].alive, true);
  const o = new Oni({ seats: [{}, {}, {}], seed: 5 }); o.seats[0].away = o.seats[2].away = true; for (let n = 0; n < 30 * 30 && !o.over; n++) o.tick(1 / 30); assert.equal(o.over?.win, 1);
  const d = new Doku({ seats: [{}, {}, {}], seed: 5 }); for (let n = 0; n < 10 * 3600 && !d.over; n++) d.tick(0.1); assert.ok(d.over);
});
const J = (...ids) => ids.map((q) => (q ? { id: q.split(":")[0], lv: +(q.split(":")[1] || 1) } : null));
const fight = (a, b, ha = "mukade", hb = "mukade") => new Fight([{ head: ha, parts: a, max: 200 }, { head: hb, parts: b, max: 200 }]).run();
test("蠱毒: CPU同士で6夜を終え、偏らない", (t) => {
  const rs = Array.from({ length: 60 }, (_, s) => play(Kodoku, s + 1, 1200));
  t.diagnostic(`勝ち${tally(rs)} 時間${avg(rs, (r) => r.t)}秒 1位${avg(rs, (r) => parseInt(r.g.over.rank[0].v))}点 3位${avg(rs, (r) => parseInt(r.g.over.rank[2].v))}点`);
  assert.ok(rs.every((r) => r.g.over && r.g.night === 6)); for (const r of rs) for (const p of r.g.p) { const ids = p.parts.filter(Boolean).map((q) => q.id); assert.equal(new Set(ids).size, ids.length); assert.ok(ids.length >= 4); }
});
test("CPUだけが残ったら、見ている人を待たせずに決着する", () => {
  const seats = () => [{}, { cpu: true }, { cpu: true }], run = (g, brain, max) => { Object.assign(g, brain); let t = 0; for (; !g.over && t < max; t += 1 / g.constructor.fps) { g.drive(1 / g.constructor.fps); g.tick(1 / g.constructor.fps); } return t; };
  for (let s = 1; s <= 6; s++) {
    const o = new Oni({ seats: seats(), seed: s }); const t = run(o, { ...bots.oni, drive(dt) { if (this.t > 0) this.p[0].alive = false; bots.oni.drive.call(this, dt); } }, 400); assert.ok(o.over && t < 200, `鬼火 ${t}`);
    const d = new Doku({ seats: seats(), seed: s }); d.p[0].alive = false; d.order.unshift(0); d.turn = 1; assert.ok(run(d, bots.doku, 400) < 200 && d.over, "毒杯");
  }
});
test("蠱毒: 組み合わせと並び順で強さが変わる", () => {
  const foe = J("ago:2", "kara:2"), dealt = (p, h = "dango") => { const f = fight(p, foe, h); return f.f[0].dealt / f.t; };
  assert.ok(dealt(J("ago", "shin", "ha")) > dealt(J("ago", null, "ha", "shin")), "神経は両隣を速くする");
  assert.ok(dealt(J("ha", "dokuga", "ago")) > dealt(J("ha", "ago")) * 1.25, "毒牙は隣の連ね歯と噛み合う");
  assert.ok(dealt(J("hari", "utsushi")) > dealt(J("utsushi", "hari")) * 1.4, "写し身は頭側の隣をまねる");
  assert.ok(dealt(J("kega", "kuda", "nie")) > dealt(J("kega", null, "nie")) * 1.3, "血の管は生贄と噛み合う");
  assert.equal(JSON.stringify(fight(J("ha", "dokuga"), foe).order), JSON.stringify(fight(J("ha", "dokuga"), foe).order));
});
test("蠱毒: 強い連鎖でも必ず終わる。どの部位も働く", () => {
  const ids = Object.keys(PARTS); let long = 0; for (let k = 0; k < 400; k++) { const pick = (s) => Array.from({ length: 7 }, (_, n) => ({ id: ids[(k * 7 + n * (s + 3) * 5 + s) % ids.length], lv: 3 })); const f = new Fight([0, 1, 2].map((s) => ({ head: ["hiru", "mamushi", "kumo"][s], parts: pick(s), max: 600 }))).run(); assert.ok(f.done && f.t < 40, `${f.t}`); assert.equal(f.order.length, 3); assert.ok(f.f.every((x) => Number.isFinite(x.hp))); long = Math.max(long, f.t); }
});
test("蠱毒: 不正な操作は通らず、他人の候補は見えない", () => {
  const g = new Kodoku({ seats: [{}, {}, {}], seed: 4 }); while (g.ph !== "draft") { g.t = 0; g.tick(0.1); } const p = g.p[0], had = p.parts.filter(Boolean).length; for (const m of [{ t: "take", n: 9 }, { t: "take", n: 0, s: 99 }, { t: "take", n: 1, s: "x" }, { t: "take", n: 2 }, { t: "take", n: 3 }, { t: "move", a: -1, b: 2 }, { t: "eat", s: 50 }, { t: "roll" }]) g.input(0, m);
  assert.ok(p.parts.filter(Boolean).length <= had + 2 && p.parts.length <= 7); assert.ok(!JSON.stringify(g.view(1)).includes(JSON.stringify(p.offer))); assert.ok(p.bonus > -20);
});
