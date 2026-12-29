import test from "node:test";
import assert from "node:assert/strict";
import { Kage } from "../src/kage.js";
import { Hajiki } from "../src/hajiki.js";
import { Doku } from "../src/doku.js";
import * as HJ from "../public/hajiki-core.js";
import { Wana } from "../src/wana.js";
import * as WN from "../public/wana-core.js";
import * as bots from "../src/brains.js";
import { Tama } from "../src/tama.js";
import { STYLE } from "../public/tama-style.js";
import { KIN } from "../public/kin.js";
import { kind, pack, sub, unpack } from "../public/kin-net.js";
import { GEM, ODD, SLOT, CARDS, CLASS, COMBO, EVO, STAGES, SIZES, Field, combos, evos, fogAt, full, gain, ripe, arts, base, tops, ring, stats, stride, vents } from "../public/tama-core.js";
import { place, spots } from "../src/maps.js";
import { honor } from "../src/honor.js";
import { Kenka } from "../src/kenka.js";
import { GRADE, NEED, SKIN, again, apart, dye, kin, log, look, mark, rec, zone } from "../public/skin.js";
function play(G, seed, max, n = 3) { const g = Object.assign(new G({ seats: Array.from({ length: n }, () => ({ cpu: true })), seed }), bots[G.id]), dt = 1 / G.fps; let t = 0; const ev = {}; while (!g.over && t < max) { g.drive(dt); g.tick(dt); t += dt; for (let i = 0; i < n; i++) { const f = g.frame(i); if (i === 0) for (const e of f?.e || []) ev[e[0]] = (ev[e[0]] || 0) + 1; } } return { g, t, ev }; }
const tally = (rs, n = 3) => [...Array(n).keys()].map((i) => rs.filter((r) => r.g.over?.win === i).length).join("/");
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
test("毒杯: 決着がつき、手札と毒の位置が漏れない", (t) => {
  const rs = Array.from({ length: 200 }, (_, s) => play(Doku, s + 1, 3000));
  t.diagnostic(`勝ち${tally(rs)} 時間${avg(rs, (r) => r.t)}秒 嘘だ${avg(rs, (r) => r.ev.call)}回 飲む${avg(rs, (r) => r.ev.sip)}杯 嘘の割合${Math.round((rs.reduce((a, r) => a + r.g.p.reduce((x, p) => x + p.lies, 0), 0) / rs.reduce((a, r) => a + r.ev.lay, 0)) * 100)}%`);
  assert.ok(rs.every((r) => r.g.over && r.ev.die === 2));
  const g = new Doku({ seats: [{}, {}, {}], seed: 3 }); while (g.ph !== "play") g.tick(0.1);
  const i = g.turn, o = (i + 1) % 3; g.input(o, { t: "lay", c: [0] }); assert.equal(g.p[o].hand.length, 5); g.input(i, { t: "call" }); assert.equal(g.ph, "play"); g.input(i, { t: "lay", c: [0, 1, 2, 3] }); assert.equal(g.p[i].hand.length, 5);
  g.input(i, { t: "lay", c: [0, 0, 1] }); assert.equal(g.p[i].hand.length, 3); const v = JSON.stringify(g.view(o)); assert.ok(!v.includes("cards") && !v.includes('"lie"') && !v.includes("poison"));
});
test("2人でも4人でも決着がつく", (t) => {
  for (const n of [2, 4]) for (const [G, max] of [[Kage, 110], [Doku, 3000], [Tama, 1200]]) { const rs = Array.from({ length: 12 }, (_, s) => play(G, s + 50, max, n)); assert.ok(rs.every((r) => r.g.over && r.g.over.rank.length === n)); t.diagnostic(`${n}人 ${G.id} 勝ち${tally(rs, n)} ${avg(rs, (r) => r.t)}秒`); }
});
test("途中でいなくなった人は抜け、戻れば続けられる。放置しても止まらない", () => {
  const k = new Kage({ seats: [{}, {}, {}], seed: 5 }); k.tick(1 / 30); k.seats[1].away = true; k.tick(1 / 30); assert.equal(k.p[1].alive, false); assert.ok(k.count()[2] > 0); k.seats[1].away = false; for (let n = 0; n < 40; n++) k.tick(1 / 30); assert.equal(k.p[1].alive, true);
  const d = new Doku({ seats: [{}, {}, {}], seed: 5 }); for (let n = 0; n < 10 * 3600 && !d.over; n++) d.tick(0.1); assert.ok(d.over);
});
test("CPUだけが残ったら、見ている人を待たせずに決着する", () => {
  const seats = () => [{}, { cpu: true }, { cpu: true }], run = (g, brain, max) => { Object.assign(g, brain); let t = 0; for (; !g.over && t < max; t += 1 / g.constructor.fps) { g.drive(1 / g.constructor.fps); g.tick(1 / g.constructor.fps); } return t; };
  for (let s = 1; s <= 6; s++) {
    const d = new Doku({ seats: seats(), seed: s }); d.p[0].alive = false; d.order.unshift(0); d.turn = 1; assert.ok(run(d, bots.doku, 400) < 200 && d.over, "毒杯");
  }
});
const KIND = Object.keys(CLASS), dice = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
test("影踏み: 4人でも、囲んだ土地の数えまちがいや取りこぼしがない", () => {
  const g = new Kage({ seats: [{}, {}, {}, {}], seed: 3 }); g.tick(1 / 30); const n = g.count(); assert.ok(n.slice(1).every((v) => v > 30)); assert.equal(n.reduce((a, b) => a + b), g.own.length); assert.equal(g.shot().p.length, 4);
  for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) { const q = new Kage({ seats: [{}, {}, {}, {}], seed: 8 }), [x, y] = [q.p[a], q.p[b]]; for (const p of q.p) p.safe = 0; Object.assign(y, { x: x.x + 0.4, y: x.y }); y.cell = q.idx(y.x, y.y); q.tick(1 / 30); assert.ok(!y.alive || !x.alive, `${a}と${b}がぶつかる`); }
});
test("魂撃ち: 広さ・場所・人数を変えても決着し、席で偏らない", (t) => {
  const seat = [0, 0, 0, 0]; for (const n of [2, 3, 4]) for (const size of [0, 1, 2]) for (const stage of ["rand", ...Object.keys(STAGES)]) for (let s = 1; s <= 3; s++) {
    const g = Object.assign(new Tama({ seats: Array.from({ length: n }, () => ({ cpu: true })), seed: s * 97 + size * 7 + n, size, stage }), bots.tama), seen = new Set(); let k = 0; for (; k < 30 * 1200 && !g.over; k++) { g.drive(1 / 30); g.tick(1 / 30); if (g.stage) seen.add(g.stage); }
    assert.ok(g.over, `${n}人 ${size} ${stage}`); assert.equal(g.over.rank[0].i, g.over.win); assert.deepEqual([g.m.w, g.m.h], [SIZES[size].w, SIZES[size].h]); if (stage !== "rand") assert.deepEqual([...seen], [stage]); else assert.equal(seen.size, Math.min(g.n, Object.keys(STAGES).length), "ひと回りするまで同じ場所は出ない"); if (n === 4) seat[g.over.win]++;
  } t.diagnostic(`4人の席ごとの勝ち ${seat.join("/")}`);
});
test("魂撃ち: 場所はどの角からも同じ条件で、ふさがらない", () => {
  const rnd = dice(11); for (const stage of Object.keys(STAGES)) for (let size = 0; size < 3; size++) for (let k = 0; k < 40; k++) {
    const m = place(stage, size, 2 + (k % 3), rnd), G = new Set(m.graves.map(([x, y]) => y * m.w + x)); for (const [x, y] of m.graves) for (const [a, b] of [[m.w - 1 - x, y], [x, m.h - 1 - y]]) assert.ok(G.has(b * m.w + a)); for (const n of [2 + (k % 3), 4]) for (const [x, y] of spots(n, m.w, m.h)) assert.ok(m.graves.every(([a, b]) => Math.hypot(a + 0.5 - x, b + 0.5 - y) > 1.5));
    if (m.river) assert.ok(m.graves.every(([, y]) => y + 1 < m.river[0] || y > m.river[1])); const at = m.w + 1, seen = new Set([at]), q = [at]; while (q.length) { const c = q.pop(), x = c % m.w, y = (c / m.w) | 0; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + i, Y = y + j, d = Y * m.w + X; if (X >= 0 && Y >= 0 && X < m.w && Y < m.h && !G.has(d) && !seen.has(d)) { seen.add(d); q.push(d); } } } assert.equal(seen.size, m.w * m.h - G.size);
  }
});
test("魂撃ち: 三途の川は流され、端から反対側へ出る。火柱は予告のあとに燃える", () => {
  const w = { W: 11, H: 13, g: new Set(), river: [5, 8, 2.1] }, p = { x: 9, y: 6.5, a: null, v: 4 }; let jump = 0; for (let k = 0; k < 90; k++) { const x = p.x; stride(p, 1 / 30, w); if (p.x < x) jump++; } assert.equal(jump, 1); assert.ok(p.x > 0.4 && p.x < 10.6 && Math.abs(p.y - 6.5) < 1e-9); const d = { x: 5, y: 2, a: null, v: 4 }; stride(d, 1, w); assert.equal(d.x, 5);
  const f = new Field({ hell: 42, who: [{ cls: "gun", cards: {} }, { cls: "gun", cards: {} }], spots: [[1, 1], [10, 12]], hearts: false }); let lit = 0, warn = 0, first = null; for (let t = 0; t < 20; t += 0.05) for (const [x, y, r, k] of vents(f, t)) { if (k < 1) { warn++; first ??= [x, y, r]; } else lit++; assert.ok(x > 0 && y > 0 && x < 11 && y < 13); } assert.ok(warn > lit && lit > 0);
  const [a, b] = f.p; a.cd = b.cd = 1e9; f.t = 1.25; [a.x, a.y] = first; const hp = a.hp; for (let k = 0; k < 30; k++) { f.step(1 / 30); [a.x, a.y] = first; } assert.equal(a.hp, hp, "予告のあいだは燃えない"); for (let k = 0; k < 30; k++) { f.step(1 / 30); [a.x, a.y] = first; } assert.equal(a.hp, hp - 17, "1回だけ燃える"); assert.deepEqual(vents({ ...f, vn: undefined }, 30), vents(f, 30), "どの端末でも同じ場所");
});
test("魂撃ち: 鳥居は人も弾も対の鳥居へ出し、行ったり来たりしない。鬼灯は敵にだけ爆ぜて、また実る", () => {
  const rnd = dice(21); for (let size = 0; size < 3; size++) for (let k = 0; k < 30; k++) { const m = place("torii", size, 2 + (k % 3), rnd), P = m.gate.flatMap(([a, b, c, d]) => [[a, b], [c, d]]); assert.equal(m.gate.length, size ? 2 : 1); for (const [x, y] of P) { assert.ok(P.some(([a, b]) => Math.abs(a - (m.w - x)) < 1e-9 && Math.abs(b - (m.h - y)) < 1e-9)); assert.ok(m.graves.every(([a, b]) => Math.hypot(a + 0.5 - x, b + 0.5 - y) > 1.4)); }
    const h = place("hozuki", size, 2 + (k % 3), rnd); assert.ok(h.pots.length >= 6 && h.pots.length <= 2 + 4 * (size + 1)); for (const [x, y] of h.pots) { assert.ok(h.pots.some(([a, b]) => a === h.w - x && b === y) && h.pots.some(([a, b]) => a === x && b === h.h - y)); assert.ok(h.graves.every(([a, b]) => Math.hypot(a + 0.5 - x, b + 0.5 - y) > 1) && spots(4, h.w, h.h).every(([a, b]) => Math.hypot(a - x, b - y) > 2)); } }
  const G = [[1.5, 6.5, 9.5, 6.5]], w = { W: 11, H: 13, g: new Set(), gate: G }; for (const [x, a] of [[3, Math.PI], [8, 0], [0.4, 0], [10.6, Math.PI]]) { const p = { x, y: 6.5, a, v: 4.5 }; let jump = 0; for (let k = 0; k < 40; k++) { const q = p.x; stride(p, 1 / 30, w); if (Math.abs(p.x - q) > 2) jump++; } assert.equal(jump, 1, `${x}から1回だけ`); assert.equal(p.a, a); }
  { const p = { x: 3, y: 6.5, a: null, v: 4.5, dash: 0.4, da: Math.PI, dv: 10, over: 1 }; for (let k = 0; k < 20; k++) stride(p, 1 / 30, w); assert.ok(p.x < 3, "飛んでいる間は、くぐらない"); }
  const f = new Field({ gate: G, who: [{ cls: "gun", cards: {} }, { cls: "gun", cards: {} }], spots: [[4, 6.5], [6.5, 6.5]], hearts: false, rnd }), hp = f.p[1].hp; f.p[0].cd = f.p[1].cd = 1e9; f.shoot(f.p[0], 4, 6.5, Math.PI, 1); for (let k = 0; k < 40; k++) f.step(1 / 30); assert.ok(f.p[1].hp < hp, "弾も鳥居をぬけて、うしろから当たる");
  f.p[0].a = Math.PI; for (let k = 0; k < 30; k++) f.step(1 / 30); assert.equal(f.ev.filter((e) => e[0] === "gate").length, 1);
  const h = new Field({ pots: [[5, 6], [6.2, 6]], who: ["gun", "kama", "rei"].map((cls) => ({ cls, cards: {} })), spots: [[4.3, 6], [7, 6], [1, 1]], hearts: false, rnd }), H = h.p.map((p) => p.hp); h.men = []; for (const p of h.p) { p.cd = 1e9; p.born = 1e9; } h.shoot(h.p[0], 4.4, 6, 0, 1); for (let k = 0; k < 12; k++) h.step(1 / 30); assert.equal(h.p[0].hp, H[0], "当てた人は平気"); assert.ok(h.p[1].hp < H[1], "となりの実にも火がうつる"); assert.ok(h.pots.every((q) => q.t > 0)); assert.equal(h.ev.filter((e) => e[0] === "pot").length, 2); h.light(h.pots[0], 0); assert.equal(h.ev.filter((e) => e[0] === "pot").length, 2, "実る前は爆ぜない"); for (let k = 0; k < 30 * 7.2; k++) h.step(1 / 30); assert.ok(h.pots.every((q) => q.t <= 0));
});
test("魂撃ち: 宝珠はまんなかに決まった時刻に現れ、取った人の奥義がすぐ満ちる", () => {
  const rnd = dice(5); for (const st of Object.keys(STAGES)) for (let k = 0; k < 24; k++) { const m = place(st, k % 3, 2 + (k % 3), rnd); assert.deepEqual(m.gem, [m.w / 2, m.h / 2]); assert.ok(m.graves.every(([x, y]) => Math.hypot(x + 0.5 - m.gem[0], y + 0.5 - m.gem[1]) >= 1.35), "まわりに壁がない"); assert.ok((m.pots || []).every(([x, y]) => Math.hypot(x - m.gem[0], y - m.gem[1]) > 2)); }
  const f = new Field({ gem: [5.5, 6.5], who: [{ cls: "gun", cards: {} }, { cls: "gun", cards: {} }], spots: [[5.5, 6.5], [1.2, 1.4]], hearts: false, rnd }); for (const p of f.p) p.cd = 1e9; const ou = f.p[0].ou; for (let k = 0; k < GEM * 30 - 5; k++) f.step(1 / 30); assert.ok(f.gem && f.p[0].ou < 1, "時刻までは取れない"); for (let k = 0; k < 10; k++) f.step(1 / 30); assert.equal(f.gem, null); assert.equal(f.p[0].ou, 1); assert.ok(f.p[1].ou < 1); assert.equal(f.ev.filter((e) => e[0] === "gem").length, 1); assert.ok(f.burst(0) !== false && ou < 1);
});
// そのリーダーに出うる札ぜんぶ
const pool = (cls) => Object.keys(CARDS).filter((k) => !CARDS[k].cls || CARDS[k].cls === cls);
test("魂撃ち: どのクラスのどの力も効き、全部のせでも止まらない", () => {
  const rnd = dice(5), all = (cls) => ripe(Object.fromEntries(pool(cls).map((k) => [k, CARDS[k].max]))); for (const c of KIND) { assert.ok(pool(c).length >= 18); assert.ok(pool(c).every((k) => !CARDS[k].cls || CARDS[k].cls === c)); } const own = (c) => combos(all(c)).filter((k) => COMBO[k].need.some((q) => CARDS[q].cls)), any = Object.keys(COMBO).filter((k) => COMBO[k].need.every((q) => !CARDS[q].cls)); for (const c of KIND) { assert.equal(own(c).length, 5, c); assert.equal(combos(all(c)).length, 5 + any.length); } assert.equal(KIND.length * 5 + any.length, Object.keys(COMBO).length);
  // 動かない相手を攻撃し、10秒で与えた傷をくらべる
  const dmg = (cls, c, d = 3) => { let sum = 0; for (let q = 0; q < 3; q++) { const f = new Field({ who: [{ cls, cards: c }, { cls: "gun", cards: {} }], spots: [[4, 6], [4 + d, 6]], rnd, hearts: false }); f.p[1].cd = 1e9; for (let n = 0; n < 300; n++) { f.p[0].x = 4; f.p[0].y = 6; f.p[1].x = 4 + d; f.p[1].y = 6; f.p[1].hp = 1e5; f.t = Math.min(f.t, 15); if (n % 30 === 0) f.rush(0); f.step(1 / 30); for (const e of f.ev) if (e[0] === "hit" && e[1] === 1) sum += e[2]; f.ev = []; } } return sum; };
  for (const [cls, d, L] of [["gun", 3, ["haya", "dai", "doku", "futa"]], ["kama", 1.4, ["haya", "dai", "doku", "nibai", "nami", "wa"]], ["bomb", 3, ["haya", "dai", "doku", "kazu", "moe", "nido"]], ["rei", 3, ["haya", "dai", "doku", "fue", "uchi", "bai", "hashi"]], ["ten", 3, ["haya", "dai", "doku", "mai", "todo", "kaeri", "uke"]]]) { const base = dmg(cls, {}, d); assert.ok(base > 100, `${cls} ${base}`); for (const k of L) { const n = dmg(cls, { [k]: 1 }, d); assert.ok(n > base * 1.06, `${CLASS[cls].name} ${CARDS[k].name} ${n} / ${base}`); } }
  const side = (c) => { const f = new Field({ who: [{ cls: "bomb", cards: c }, { cls: "gun", cards: {} }, { cls: "gun", cards: {} }], spots: [[2, 6], [5, 6], [6.9, 6]], rnd, hearts: false }); let n = 0; f.p[1].cd = f.p[2].cd = 1e9; for (let k = 0; k < 300; k++) { f.p.forEach((p, i) => { p.x = [2, 5, 6.9][i]; p.y = 6; if (i) p.hp = 1e5; }); f.t = 1; f.step(1 / 30); n += f.ev.filter((e) => e[0] === "hit" && e[1] === 2).length; f.ev = []; } return n; }; assert.equal(side({}), 0); assert.ok(side({ ko: 1 }) > 0, "散った爆弾は、となりの人に当たる");
  for (let z = 0; z < 5; z++) { const m = place(Object.keys(STAGES)[z], z % 3, 4, rnd), f = new Field({ ...m, who: [0, 1, 2, 3].map((i) => KIND[(i + z * 2) % KIND.length]).map((cls) => ({ cls, cards: all(cls) })), spots: spots(4, m.w, m.h), rnd }), T = performance.now(); for (let n = 0; n < 75 * 30 && f.p.filter((p) => p.alive).length > 1; n++) { for (const p of f.p) { if (n % 9 === 0) p.a = rnd() * 6.28; if (n % 40 === 0) f.rush(p.i); p.hp = f.t < 15 ? 1000 : p.hp; } f.step(1 / 30); assert.ok(f.b.length <= 260 && f.men.length <= 60 && f.lobs.length <= 61 && f.p.every((p) => Number.isFinite(p.x + p.y + p.hp))); f.ev = []; } assert.ok(f.p.filter((p) => p.alive).length <= 1, "霧で必ず終わる"); assert.ok(performance.now() - T < 9000); }
  for (let z = 0; z < 3; z++) { const w = { W: SIZES[z].w, H: SIZES[z].h }; assert.ok(ring(fogAt(w) + 0.1, w) > Math.hypot(w.W, w.H) / 2 - 0.5); assert.equal(ring(fogAt(w) + 19, w), 0); }
});
test("魂撃ち: 必殺はクラスごとに違い、墓にめりこまない", () => {
  const duo = (cls, x, foe = "gun", o = {}) => { const f = new Field({ who: [{ cls, cards: {} }, { cls: foe, cards: {} }], spots: [[4, 6], [x, 6]], hearts: false, ...o }); f.p[0].cd = f.p[1].cd = 1e9; return f; }, run = (f, n) => { for (let k = 0; k < n; k++) f.step(1 / 30); };
  for (const cls of ["gun", "kama"]) { const f = duo(cls, 6.2), [p, q] = f.p; p.a = 0; const hp = q.hp; f.rush(0); f.shoot(q, 5, 6, Math.PI, 1); const mine = p.hp; run(f, 5); assert.equal(p.hp, mine, "弾をすり抜ける"); assert.ok(q.hp < hp && p.x > 6); assert.equal(f.rush(0), false, "続けては使えない"); }
  { const f = duo("bomb", 5.4), q = f.p[1], hp = q.hp; f.shoot(q, 5, 6.3, Math.PI, 1); f.rush(0); assert.equal(f.b.filter((b) => !b.dead).length, 0, "弾が消える"); assert.ok(q.hp < hp); run(f, 6); assert.ok(q.x > 6, "吹き飛ぶ"); }
  { const f = duo("rei", 9), q = f.p[1]; f.men = []; f.rush(0); assert.equal(f.men.length, 2, "お供を呼び戻す"); const hp = q.hp; run(f, 40); assert.ok(q.hp < hp); }
  const f = duo("kama", 5.5, "gun", { graves: [[4, 4], [6, 4]], spots: [[5.5, 9], [5.5, 2]] }), rnd = dice(3), p = f.p[0]; for (let n = 0; n < 9000; n++) { f.t = 1; if (n % 7 === 0) p.a = rnd() * 6.28; if (n % 50 === 0) f.rush(0); f.step(1 / 30); f.p[1].hp = 100; for (const [x, y] of [[4, 4], [6, 4]]) assert.ok(Math.hypot(p.x - Math.max(x, Math.min(x + 1, p.x)), p.y - Math.max(y, Math.min(y + 1, p.y))) > 0.36, `${p.x},${p.y}`); }
});
test("魂撃ち: 鞍馬の羽は行きと帰りで当たり、必ず手に戻る。飛翔は墓を越え、墓の上には降りない", () => {
  const duo = (cards = {}, o = {}) => { const f = new Field({ who: [{ cls: "ten", cards: ripe(cards) }, { cls: "gun", cards: {} }], spots: [[4, 6], [7, 6]], hearts: false, rnd: dice(4), ...o }); f.p[1].cd = 1e9; return f; }, run = (f, n, fn) => { for (let k = 0; k < n; k++) { f.step(1 / 30); fn?.(k); } }, count = (f, k, i) => f.ev.filter((e) => e[0] === k && e[1] === i).length;
  { const f = duo(); f.p[0].cd = 0; f.step(1 / 30); f.p[0].cd = 9; assert.equal(f.b.length, 2); run(f, 60); assert.equal(count(f, "hit", 1), 4, "2枚が行きと帰りで1回ずつ"); assert.equal(count(f, "catch", 0), 2); assert.equal(f.b.length, 0); }
  { const f = duo({ kaeri: 1, haya: 1 }); f.p[0].cd = 0; f.step(1 / 30); f.p[0].cd = 9; run(f, 120); assert.ok(count(f, "hit", 1) > 4, "燕返しは、もう1往復"); assert.equal(count(f, "catch", 0), 2); }
  { const f = duo({}, { graves: [[5, 5], [5, 6]] }); f.leaf(f.p[0], 0, 0, 0.6); f.p[0].cd = 9; run(f, 60); assert.equal(count(f, "hit", 1), 0, "行きは墓で止まる"); assert.equal(count(f, "catch", 0), 1); }
  { const f = duo(); f.leaf(f.p[0], 0, 0, 0.6); f.hurt(f.p[0], 1e4, 1, 0); run(f, 3); assert.equal(f.b.length, 0, "倒れると羽も消える"); }
  { const f = duo({ harau: 1 }); f.p[0].cd = f.p[1].cd = 9; f.shoot(f.p[1], 6, 6, Math.PI, 1); f.leaf(f.p[0], 0, 0, 0.6); const hp = f.p[0].hp; run(f, 40); assert.equal(f.p[0].hp, hp, "羽が弾を消す"); }
  { const f = duo({}, { graves: [[5, 6], [6, 6]], spots: [[4.4, 6.5], [9.1, 6.5]] }), [p, q] = f.p; p.cd = 9; p.a = 0; const hp = q.hp; f.rush(0); f.shoot(q, 5, 6.5, Math.PI, 1); const mine = p.hp; run(f, 20); assert.ok(p.x > 8); assert.equal(p.hp, mine); assert.ok(q.hp < hp && q.x > 9.5, "着地の風で飛ばす"); }
  // どこから飛んでも、墓にめりこまず、飛んだままにもならない
  const rnd = dice(9), G = [[4, 4], [5, 4], [6, 4], [4, 5], [5, 5], [6, 5], [0, 9], [1, 9], [10, 0], [9, 0]], f = duo({}, { graves: G }), p = f.p[0]; let air = 0; f.p[1].x = 1; for (let n = 0; n < 9000; n++) { f.t = 1; p.cd = f.p[1].cd = 9; f.p[1].hp = p.hp = 100; if (n % 7 === 0) p.a = rnd() * 6.28; if (p.ch < 1) p.ch = 1; if (n % 30 === 0) f.rush(0); f.step(1 / 30); air = p.dash > 0 ? air + 1 : 0; assert.ok(air < 26, "飛び続けない"); if (p.dash <= 0) for (const [x, y] of G) assert.ok(Math.hypot(p.x - Math.max(x, Math.min(x + 1, p.x)), p.y - Math.max(y, Math.min(y + 1, p.y))) > 0.3, `${p.x},${p.y}`); }
  // 竜巻は、相手の必殺でも消えない
  const w = duo(), q = w.p[1]; w.p[0].cd = 9; w.p[0].ou = 1; w.burst(0); assert.equal(w.b.filter((b) => b.big).length, 3); w.cut(q, Math.PI, 9); assert.equal(w.b.filter((b) => b.big && !b.dead).length, 3); run(w, 120); assert.equal(w.b.length, 0, "時間で消える");
});
test("魂撃ち: 奥義は戦うとたまり、次の戦へ持ち越す。どの奥義も当たり、骸の一直線はよけられる", () => {
  const duo = (cls, o = {}) => { const f = new Field({ who: [{ cls, cards: {} }, { cls: "gun", cards: {} }], spots: [[3, 6], [6.5, 6]], hearts: false, rnd: dice(4), ...o }); f.p[0].cd = f.p[1].cd = 1e9; return f; };
  for (const cls of KIND) { const f = duo(cls), [p, q] = f.p; f.men = []; assert.equal(f.burst(0), false, "たまるまで出せない"); p.ou = 1; const hp = q.hp; assert.equal(f.burst(0), true); assert.equal(f.burst(0), false); let other = 0; for (let k = 0; k < 90; k++) { f.step(1 / 30); for (const e of f.ev) if (e[0] === "hit" && e[1] === 1 && e[4] !== 8) other += e[2]; f.ev = []; } assert.ok(hp - q.hp > 20, `${CLASS[cls].name} ${hp - q.hp}`); if (!other) assert.equal(p.ou, 0, `${CLASS[cls].name} 奥義の傷では、たまらない`); }
  { const f = duo("kama", { graves: [[4, 5], [4, 6]] }), q = f.p[1]; f.p[0].ou = 1; f.burst(0); const hp = q.hp; for (let k = 0; k < 20; k++) f.step(1 / 30); assert.ok(q.hp < hp, "壁も越える"); }
  { const f = duo("kama"), q = f.p[1]; f.p[0].ou = 1; f.burst(0); const hp = q.hp; q.a = Math.PI / 2; for (let k = 0; k < 20; k++) f.step(1 / 30); assert.equal(q.hp, hp, "すぐ横へ走ればよけられる"); }
  const f = duo("gun"); f.hurt(f.p[1], 60, 0, 0); assert.ok(f.p[0].ou > f.p[1].ou && f.p[1].ou > 0, "当てた方が多く、受けた方も少したまる");
  const g = new Tama({ seats: [{}, {}], seed: 4 }); g.input(0, { t: "cls", c: "gun" }); g.input(1, { t: "cls", c: "rei" }); for (let k = 0; k < 60; k++) g.tick(1 / 30); while (g.ph !== "fight") g.tick(1 / 30); g.f.p[0].ou = 0.6; g.input(0, { t: "ult" }); assert.equal(g.f.p[0].ult, 0); g.f.hurt(g.f.p[1], 9999, 0, 0); g.f.p[0].ou = 0.7; for (let k = 0; k < 30 * 40 && g.n < 2; k++) g.tick(1 / 30); assert.equal(g.n, 2); assert.equal(g.f.p[0].ou, 0.7);
});
test("魂撃ち: 3戦ごとの金の夜は、自分のリーダーの合体技が並び、取ると2つの力がそろう", () => {
  for (const cls of KIND) { const g = new Tama({ seats: [{}, {}], seed: 7 }); g.cls = [cls, "gun"]; g.c = [{}, {}]; const o = g.feast(0); assert.equal(o.length, 3); assert.equal(new Set(o).size, 3); assert.ok(o.every((k) => k[0] === "*" && COMBO[k.slice(1)].need.every((q) => !CARDS[q].cls || CARDS[q].cls === cls)));
    g.ph = "pick"; g.u[0].picks = 1; g.u[0].offer = o; g.input(0, { t: "pick", n: 0 }); assert.ok(combos(g.c[0]).includes(o[0].slice(1))); assert.ok(!g.feast(0).includes(o[0]), "持っている合体技は、もう出ない"); }
  const f = new Tama({ seats: [{}, {}], seed: 7 }); f.cls = ["gun", "rei"]; f.c = [ripe(Object.fromEntries(pool("gun").map((k) => [k, CARDS[k].max - 1 || 1]))), {}]; assert.ok(f.feast(0).every((k) => k[0] !== "*"), "全部そろったら、ふつうの力");
});
test("魂撃ち: CPUは強さを上げるほど勝ち、頭の中で先を試しても本番には響かない", (t) => {
  const { g } = play(Tama, 3, 40, 3); assert.ok(g.f); g.f.ev = []; const was = JSON.stringify(g.f); g.dream(g.f.p[0], 1, 1); g.dream(g.f.p[1], null); assert.equal(JSON.stringify(g.f), was);
  const up = (lo, hi) => { let w = 0; for (let s = 0; s < 30; s++) { const me = s % 2, g = Object.assign(new Tama({ seats: [0, 1].map((i) => ({ cpu: true, wit: i === me ? hi : lo })), seed: s * 41 + 9, goal: 5 }), bots.tama); for (let k = 0; k < 40000 && !g.over; k++) { g.drive(1 / 30); g.tick(1 / 30); } if (g.over?.win === me) w++; } return w; };
  const a = up(0, 1), b = up(1, 2); t.diagnostic(`30試合中 弱いにふつうが${a}勝、ふつうに強いが${b}勝`); assert.ok(a >= 18 && b >= 18);
});
test("称号は1人に1つ、同じものは2人につかず、目立ったところから選ばれる", () => {
  const A = [9, 1, 1], B = [5, 6, 0], L = [["甲", (i) => A[i], 3], ["乙", (i) => B[i], 3], ["丙", () => 1, 1], ["丁", () => 1, 1]]; assert.deepEqual(honor(3, L, [0, 1, 2]), ["甲", "乙", "丙"]); assert.deepEqual(honor(3, L, [2, 1, 0]), ["甲", "乙", "丙"]);
  for (const seed of [1, 2, 3]) { const g = Object.assign(new Tama({ seats: Array.from({ length: 4 }, () => ({ cpu: true })), seed, goal: 3 }), bots.tama); for (let n = 0; n < 30 * 900 && !g.over; n++) { g.drive(1 / 30); g.tick(1 / 30); g.frame(0); } const T = g.over.rank.map((q) => q.title); assert.ok(T.every(Boolean)); assert.equal(new Set(T).size, 4); const [k, d, b] = g.over.stats.map((q) => q[1]); assert.ok(k.reduce((a, n) => a + n, 0) >= 3); assert.ok(d.every((n, i) => n >= b[i] && b[i] >= 0)); }
});
test("魂撃ち: クラスを選んでから始まり、不正な操作は通らない", () => {
  const step = (g, n) => { for (let k = 0; k < n; k++) g.tick(1 / 30); }, g = new Tama({ seats: [{}, {}, {}], seed: 4 }); for (const m of [{ t: "cls", c: "x" }, { t: "cls", c: "__proto__" }, { t: "cls" }, { t: "mv", a: 1 }, { t: "dash" }, { t: "pick", n: 0 }]) g.input(0, m); assert.deepEqual(g.cls, [null, null, null]); assert.equal(g.f, null); assert.ok(g.frame(0));
  g.input(0, { t: "cls", c: "kama" }); g.input(0, { t: "cls", c: "bomb" }); g.input(1, { t: "cls", c: "bomb" }); step(g, 60); assert.equal(g.ph, "class", "全員そろうまで待つ"); g.seats[2].away = true; step(g, 40); assert.equal(g.ph, "ready"); assert.deepEqual(g.cls.slice(0, 2), ["bomb", "bomb"]); assert.ok(KIND.includes(g.cls[2])); g.input(0, { t: "cls", c: "rei" }); assert.equal(g.cls[0], "bomb");
  const h = new Tama({ seats: [{}, {}], seed: 4 }); step(h, 30 * 31); assert.equal(h.ph, "ready", "選ばなくても始まる");
  for (const m of [{ t: "mv", a: "x" }, { t: "mv", a: 1e999 }, { t: "pick", n: 0 }, { t: "dash" }]) g.input(0, m); assert.equal(g.f.p[0].a, null); assert.deepEqual(g.c[0], {}); g.ph = "pick"; g.u[0].picks = 1; g.u[0].offer = ["hop", "ko", "doku"]; g.input(0, { t: "pick", n: 9 }); assert.deepEqual(g.c[0], {}); g.input(0, { t: "pick", n: 1 }); g.input(0, { t: "pick", n: 1 }); assert.deepEqual(g.c[0], { ko: 1 }); assert.ok(!JSON.stringify(g.frame(1)).includes('"hop"'));
});
test("魂撃ち: 札は自分のクラスと共通が必ず混ざる", () => {
  for (const cls of KIND) { const g = new Tama({ seats: [{}, {}], seed: 7 }); g.cls = [cls, cls]; for (let n = 0; n < 200; n++) { const L = g.deal(0); assert.equal(new Set(L).size, 3); assert.ok(L.some((k) => CARDS[k].cls === cls) && L.some((k) => !CARDS[k].cls) && L.every((k) => !CARDS[k].cls || CARDS[k].cls === cls)); } }
});
test("魂撃ち: 賞金首はひとりだけ先頭の人。倒すと2点", () => {
  const make = (sc) => { const g = new Tama({ seats: [{}, {}, {}, {}], seed: 6, goal: 9 }); g.cls = ["gun", "gun", "gun", "gun"]; g.sc = sc; g.setup(); g.ph = "fight"; g.f.hearts = false; for (const p of g.f.p) p.cd = 1e9; return g; }; assert.equal(make([0, 0, 0, 0]).king, -1); assert.equal(make([2, 2, 1, 0]).king, -1); assert.equal(make([1, 0, 0, 0]).king, 0);
  const g = make([1, 3, 2, 0]); assert.equal(g.king, 1); g.f.hurt(g.f.p[1], 999, 0, 0); g.f.hurt(g.f.p[2], 999, 3, 0); g.tick(1 / 30); assert.deepEqual(g.sc, [1, 3, 2, 0], "点は動いている間に入る"); const h = make([1, 3, 2, 0]), kill = h.f.step.bind(h.f); h.f.step = (dt) => { kill(dt); if (h.f.p[1].alive) { h.f.hurt(h.f.p[1], 999, 0, 0); h.f.hurt(h.f.p[2], 999, 3, 0); } }; h.tick(1 / 30); assert.deepEqual(h.sc, [3, 3, 2, 1]); assert.deepEqual(h.f.kills, [1, 0, 0, 1]);
});
test("魂撃ち: 決めた点数で終わり、取れる力は後半ほど増え、倒せなかった人はもう1つ", () => {
  for (const goal of [1, 3, 15]) for (const n of [2, 3, 4]) {
    const g = Object.assign(new Tama({ seats: Array.from({ length: n }, () => ({ cpu: true })), seed: goal * 31 + n, goal }), bots.tama); let ph = "", seen = 0;
    for (let k = 0; k < 30 * 1500 && !g.over; k++) { g.drive(1 / 30); g.tick(1 / 30); if (g.ph === "pick" && ph !== "pick") { seen++; g.u.forEach((u, i) => { if (u.offer.length) assert.equal(u.picks, (g.n < 3 ? 1 : g.n < 7 ? 2 : 3) + (g.f.kills[i] ? 0 : 1)); }); assert.ok(g.sc.every((s) => s < goal)); } ph = g.ph; }
    assert.ok(g.over, `${goal}点 ${n}席`); assert.ok(g.sc[g.over.win] >= goal); assert.equal(g.over.rank[0].v, `${goal}点`); if (goal === 1) assert.equal(seen, g.n - 1); assert.equal(g.round().goal, goal);
  }
  // 力を取り尽くしても止まらない
  const g = new Tama({ seats: [{}, {}], seed: 9 }); g.cls = ["gun", "kama"]; g.setup(); g.c = g.cls.map((c) => { const o = ripe(Object.fromEntries(pool(c).map((k) => [k, CARDS[k].max])), g.menu[c].slice(0, 3)); for (const k in o) if (k[0] === "*") o[k] = 3; return o; }); g.c[0].niku--; g.ph = "end"; g.t = 0; g.tick(1 / 30); assert.equal(g.ph, "pick"); assert.equal(g.u[1].picks, 0); g.input(0, { t: "pick", n: 0 }); assert.equal(g.u[0].picks, 0); assert.equal(g.c[0].niku, CARDS.niku.max); for (let k = 0; k < 40; k++) g.tick(1 / 30); assert.notEqual(g.ph, "pick");
});
// 奈落はじき: 決まった配置で1番だけ飛ばす
const flick = (cards, spots, aims, sk = []) => { const f = new HJ.Field({ w: 9, h: 13, cards, spots, rnd: dice(7), skulls: 0 }); f.sk = sk.map(([x, y], n) => [n + 1, x, y]); aims.forEach((a, i) => (f.p[i].aim = a)); f.launch(); const ev = []; for (let n = 0; n < 2000 && f.step(1 / 120); n++); ev.push(...f.ev); return { f, ev, has: (k) => ev.some((e) => e[0] === k) }; };
test("奈落はじき: 最後まで決着し、点と順位が合う", (t) => {
  for (const n of [2, 3, 4]) { const rs = Array.from({ length: 5 }, (_, s) => play(Hajiki, s * 13 + n, 1500, n)); assert.ok(rs.every((r) => r.g.over && r.g.over.rank[0].i === r.g.over.win && r.g.sc[r.g.over.win] >= 5)); t.diagnostic(`${n}人 ${avg(rs, (r) => r.t)}秒 ${avg(rs, (r) => r.g.n)}戦 席${tally(rs, n)}`); }
});
test("奈落はじき: 矢印の先で止まり、当てると飛び、落ちると落とした人の点になる", () => {
  for (const p of [0.3, 0.6, 0.85]) { const { f } = flick([{}, {}], [[4.5, 11], [1, 6]], [{ a: -Math.PI / 2, p }, null]); assert.ok(Math.abs(11 - f.p[0].y - HJ.reach(p, HJ.stats({}))) < 0.2, `${p} ${11 - f.p[0].y}`); }
  const { f, ev } = flick([{}, {}], [[4.5, 6], [7, 6]], [{ a: 0, p: 1 }, null]); assert.equal(f.p[1].alive, false); assert.deepEqual([f.p[0].kills, f.p[1].by], [1, 0]); assert.ok(ev.some((e) => e[0] === "fall" && e[1] === 1 && e[2] === 0));
  const g = Object.assign(new Hajiki({ seats: [{}, {}, {}], seed: 4, goal: 9 })); g.king = 1; g.f.p[1].alive = false; g.f.p[1].by = 0; g.f.p[0].kills = 1; g.f.p[2].alive = false; g.f.p[2].by = -1; g.close(); assert.deepEqual(g.sc, [3, 0, 0], "賞金首2点＋生き残り1点");
});
test("奈落はじき: 力はどれも効き、合体技もすべて起きる", () => {
  const two = [[2, 6], [5, 6]], go = [{ a: 0, p: 0.8 }, null], base = flick([{}, {}], two, go), sk = [[3, 6], [3.4, 6.5], [3.6, 5.6]], P = (r, i = 1) => r.f.p[i];
  assert.ok(HJ.reach(0.8, HJ.stats({ haya: 1 })) > HJ.reach(0.8, HJ.stats({})) * 1.2); assert.ok(P(flick([{ omo: 1 }, {}], two, go)).x > P(base).x + 0.2); assert.ok(flick([{ baku: 1 }, {}], two, go).has("blast")); assert.ok(flick([{ bun: 1 }, {}], two, go).has("poof")); assert.ok(flick([{ kori: 1 }, {}], two, go).f.ice.some((v) => v));
  assert.ok(P(flick([{ hiki: 1 }, {}], [[2, 6], [6, 8]], [{ a: 0, p: 0.6 }, null])).y < 7.7); const d = flick([{ doka: 1 }, {}], two, go, sk); assert.ok(d.ev.filter((e) => e[0] === "blast").length === 3); assert.ok(flick([{ kabe: 1 }, {}], two, [{ a: Math.PI, p: 1 }, null]).f.p[0].alive); assert.ok(!flick([{}, {}], two, [{ a: Math.PI, p: 1 }, null]).f.p[0].alive);
  assert.ok(flick([{ tsugi: 1 }, {}, {}], [[2, 6], [4, 6], [4, 3]], [{ a: 0, p: 0.7 }, null, null]).ev.filter((e) => e[0] === "go").length > 1); assert.ok(flick([{ ana: 1 }, {}], [[3, 6], [5, 6]], [{ a: 0, p: 1 }, null]).has("cell"));
  const push = (c) => flick([{}, c], two, go).f; assert.ok(push({ toge: 1 }).p[0].x < P(base, 0).x - 0.3); assert.ok(push({ iwa: 1 }).p[1].x < P(base).x - 1); assert.ok(flick([{ futo: 1 }, {}], two, go, sk).f.p[0].r > flick([{}, {}], two, go, sk).f.p[0].r + 0.05); assert.ok(flick([{ tama: 1 }, {}], two, go).has("scat"));
  const m = flick([{ mi: 1 }, {}], two, [{ a: Math.PI, p: 1 }, null]).f; assert.ok(m.p[0].back); m.settle(); assert.ok(m.p[0].alive && !m.p[0].back && m.on(m.p[0].x, m.p[0].y));
  for (const [k, c] of Object.entries(HJ.COMBO)) assert.equal(HJ.stats(Object.fromEntries(c.need.map((q) => [q, 1])))[k], 1, c.name); for (const c of Object.values(HJ.COMBO)) for (const q of c.need) assert.ok(HJ.CARDS[q], q);
});
test("奈落はじき: 放置しても、抜けても止まらない", () => {
  const g = new Hajiki({ seats: [{}, {}, {}], seed: 5 }); for (let n = 0; n < 30 * 2400 && !g.over; n++) g.tick(1 / 30); assert.ok(g.over || g.n > 3); const h = new Hajiki({ seats: [{}, {}, {}], seed: 6 }); h.seats[1].away = true; for (let n = 0; n < 30 * 5; n++) h.tick(1 / 30); assert.equal(h.f.p[1].alive, false);
});
// 罠の道: 平らな道に罠を並べて、右へ走らせる
const trail = ({ cards = [{}, {}], spots, traps = [], holes = [], T = 3, go, hop, king = -1 }) => { const base = new Uint8Array(WN.W * WN.H).fill(1); for (const [x, y] of holes) base[y * WN.W + x] = 0; const st = cards.map(WN.stats), w = new WN.World(base, traps.map((t, id) => ({ d: 0, ph: 0, id, ...t })), st), f = new WN.Race(w, st, spots, king); const ev = []; for (let n = 0; n < T * 120; n++) { f.p.forEach((p, i) => { p.a = go?.[i] === undefined ? 0 : go[i]; if (hop?.[i]?.(p, f)) f.hop(i); }); f.step(1 / 120); ev.push(...f.ev); f.ev = []; } return { f, ev, has: (k) => ev.some((e) => e[0] === k), dead: (i) => ev.find((e) => e[0] === "die" && e[1] === i) }; };
test("罠の道: 最後まで決着し、点と順位が合う", (t) => {
  for (const n of [2, 3, 4]) { const rs = Array.from({ length: 5 }, (_, s) => play(Wana, s * 17 + n, 1500, n)); assert.ok(rs.every((r) => r.g.over && r.g.over.rank[0].i === r.g.over.win && r.g.sc[r.g.over.win] >= 5)); t.diagnostic(`${n}人 ${avg(rs, (r) => r.t)}秒 ${avg(rs, (r) => r.g.n)}戦 席${tally(rs, n)}`); }
});
test("罠の道: 道はいつも出口まで続き、罠でふさげない", () => {
  for (let s = 1; s < 60; s++) { const r = dice(s), base = WN.path(r), w = new WN.World(base, [], [WN.stats({ dekai: 3 })]), open = () => WN.route(w.fl).slice(WN.START * WN.W).some((v) => v >= 0); assert.ok(open(), `道${s}`); const L = []; for (let n = 0; n < 200 && L.length < 20; n++) { const t = { k: "ana", x: Math.floor(r() * WN.W), y: Math.floor(r() * WN.H), d: Math.floor(r() * 4), by: 0, ph: 0, id: n }; if (!WN.fits(w, t.k, t.x, t.y, t.d)) continue; L.push(t); w.set([...L]); assert.ok(open(), `道${s} 穴${L.length}`); } }
  const w = new WN.World(new Uint8Array(WN.W * WN.H).fill(1), [], [WN.stats({})]); for (const [x, y] of [[-1, 5], [3, 0], [3, WN.START], [3, WN.START - 1], [WN.W, 4]]) assert.ok(!WN.fits(w, "ha", x, y, 0)); assert.ok(WN.fits(w, "ha", 3, 5, 0));
});
test("罠の道: どの罠も効き、倒した人の点になる", () => {
  const S = [[0.5, 6.5], [0.5, 13]], stay = [0, null]; for (const [k, d] of [["ha", 0], ["noko", 0], ["ya", 3], ["hi", 0], ["iwa", 3], ["tama", 0], ["ana", 1], ["kuzu", 0]]) { let hit = 0; for (let ph = 0; ph < 1; ph += 0.05) { const r = trail({ spots: S, traps: [{ k, x: 5, y: 6, d, by: 1, ph }], go: stay, T: 4 }), e = r.dead(0); if (e) { hit++; assert.equal(e[2], 1); assert.equal(r.f.gain[1], 1); } } assert.ok(hit > 0, k); }
  const x = (k, c = {}) => trail({ cards: [c, {}], spots: S, traps: k ? [{ k, x: 3, y: 6, d: 1, by: 1 }] : [], go: stay, T: 2 }).f.p[0]; assert.ok(x("te").x < x().x - 0.8, "手"); assert.ok(x("kaze").x > x().x + 1, "風"); const ice = trail({ spots: S, traps: [{ k: "kori", x: 3, y: 6, by: 1 }], go: [0, null], T: 1, hop: [(p) => ((p.a = p.x > 3 ? Math.PI : 0), false)] }); assert.ok(ice.f.p[0].x > 0);
  const k2 = trail({ spots: S, traps: [{ k: "ha", x: 5, y: 6, by: 1 }], go: stay, king: 0 }); assert.equal(k2.f.gain[1], 2, "賞金首"); const own = trail({ spots: S, traps: [{ k: "ha", x: 5, y: 6, by: 0 }], go: stay }); assert.ok(own.dead(0)); assert.deepEqual(own.f.gain, [0, 0], "自分の罠は点にならない");
  const goal = trail({ spots: [[3, 1.6], [6, 2.4]], go: [-Math.PI / 2, -Math.PI / 2] }); assert.deepEqual(goal.f.gain, [2, 1], "1着2点、着けば1点");
});
test("罠の道: 力はどれも効き、合体技もすべて起きる", () => {
  const S = [[0.5, 6.5], [0.5, 13]], stay = [0, null], gap = (n) => Array.from({ length: n * WN.H }, (_, q) => [3 + (q % n), Math.floor(q / n)]), jump = (p) => (p.x > 2.7 && p.x < 3 && p.air <= 0) || (p.x > 4.2 && p.air > 0.05 && p.hop > 0), far = (c, n) => trail({ cards: [c, {}], spots: S, holes: gap(n), go: stay, hop: [jump] }).f.p[0].on; assert.ok(far({}, 1) && !far({}, 3) && far({ nidan: 1 }, 3) && far({ haba: 1 }, 2));
  const v = (c) => trail({ cards: [c, {}], spots: S, go: stay, T: 1 }).f.p[0].x; assert.ok(v({ hashi: 1 }) > v({}) + 0.3); const early = new WN.Race(new WN.World(new Uint8Array(WN.W * WN.H).fill(1), [], [WN.stats({ hayade: 1 }), WN.stats({})]), [WN.stats({ hayade: 1 }), WN.stats({})], S, -1, -1); early.p[0].a = early.p[1].a = 0; for (let n = 0; n < 119; n++) early.step(1 / 120); assert.ok(early.p[0].x > 1 && early.p[1].x === 0.5);
  const ha = [{ k: "ha", x: 5, y: 6, by: 1 }], my = [{ k: "ha", x: 5, y: 6, by: 0 }], on = (c, traps) => trail({ cards: [c, {}], spots: S, traps, go: stay }); assert.ok(on({ mi: 1 }, ha).has("save")); assert.ok(on({ mi: 1, shi: 1 }, ha).has("blast")); assert.ok(!on({ kiku: 1 }, my).dead(0)); assert.ok(on({ shi: 1 }, ha).has("blast")); assert.ok(WN.stats({ chi: 1 }).r < WN.stats({}).r);
  const chase = trail({ cards: [{ ashi: 1 }, {}], spots: [[2, 6.5], [0.5, 6.5]] }); assert.equal(chase.dead(1)?.[2], 0); assert.equal(chase.dead(1)?.[5], 3); const push = trail({ cards: [{ ushi: 1 }, {}], spots: [[1, 6.5], [3.8, 6.5]], go: [0, null], holes: gap(3).map(([x, y]) => [x + 2, y]), T: 1.2 }); assert.equal(push.dead(1)?.[2], 0, "突き落とすと1点"); assert.equal(push.f.gain[0], 1);
  const w = (c) => new WN.World(new Uint8Array(WN.W * WN.H).fill(1), [], [WN.stats(c)]), t = { k: "ha", x: 5, y: 6, d: 0, by: 0, ph: 0 }; assert.ok(w({ dekai: 1 }).shapes(t, 0)[0].x2 > w({}).shapes(t, 0)[0].x2 + 0.4); assert.notEqual(w({ hayai: 1 }).shapes(t, 1)[0].x2, w({}).shapes(t, 1)[0].x2); assert.equal(w({ dekai: 1, hayai: 1 }).shapes(t, 0).length, 4); assert.equal(on({}, ha).f.grow.length, 0); assert.equal(trail({ cards: [{}, { fue: 1 }], spots: S, traps: ha, go: stay }).f.grow.length, 1); assert.equal(trail({ cards: [{}, { fue: 1, dekai: 1 }], spots: S, traps: ha, go: stay }).f.grow.length, 3);
  const g = new Wana({ seats: [{}, {}, {}], seed: 3 }); g.c[1] = { futa: 1 }; g.plan(); assert.deepEqual(g.u.map((u) => u.left), [1, 2, 1]); for (const c of Object.values(WN.COMBO)) for (const q of c.need) assert.ok(WN.CARDS[q], q); for (const [k, c] of Object.entries(WN.COMBO)) assert.equal(WN.stats(Object.fromEntries(c.need.map((q) => [q, 1])))[k], 1, c.name);
});
test("罠の道: 罠は走る直前まで本人にしか見えず、放置しても抜けても止まらない", () => {
  const g = new Wana({ seats: [{}, {}, {}], seed: 5 }), k = g.u[0].hand[0]; let put; for (let x = 0; x < WN.W && !put; x++) for (let y = 1; y < WN.START - 1 && !put; y++) if (WN.fits(g.w, k, x, y, 0)) put = [x, y]; g.input(0, { t: "trap", n: 0, x: put[0], y: put[1], d: 0 }); g.tick(1 / 30); const a = g.frame(0), b = g.frame(1); assert.equal(a.mine.length, 1); assert.equal(b.mine.length, 0); assert.ok(!JSON.stringify(b.r?.traps || []).includes(k)); g.input(0, { t: "trap", n: 0, x: 0, y: 0, d: 0 }); assert.equal(g.new.length, 1, "1つしか置けない"); g.input(1, { t: "trap", n: 9, x: "a", y: null }); g.input(1, { t: "mv", a: "x" }); g.input(1, { t: "jump" });
  for (let n = 0; n < 30 * 1500 && !g.over && g.n < 5; n++) g.tick(1 / 30); assert.ok(g.over || g.n >= 5); const h = new Wana({ seats: [{}, {}, {}], seed: 6 }); h.seats[1].away = true; for (let n = 0; n < 30 * 40; n++) h.tick(1 / 30); assert.equal(h.f?.p[1].on ?? false, false); g.traps = []; for (let n = 0; n < 60; n++) g.add({ k: "ya", x: n % WN.W, y: 2 + (n % 9), d: 0, by: 0 }, 3); assert.ok(g.traps.length <= 26);
});
test("リーダーの色違い: どの色も絵の色を置きかえ、目や輪郭は変えず、同じ姿は並ばない", () => {
  for (const id in SKIN) { assert.equal(SKIN[id].length, NEED.length); assert.equal(new Set(SKIN[id].map((s) => s.name)).size, 4); assert.equal(dye(id), null, "もとの色は、置きかえなし"); for (let k = 1; k < 4; k++) { const f = dye(look(id, k)); assert.match(SKIN[id][k].col, /^#[0-9a-f]{6}$/); assert.equal(f("#0c0508", true), "#0c0508", "輪郭"); assert.equal(f("#fff"), "#fff", "目や歯"); assert.equal(kin(look(id, k)), id); } }
  assert.equal(zone("#e3122b"), "red"); assert.equal(zone("#ffa51f"), "orange"); assert.equal(zone("#5fc9ff"), "cyan"); assert.equal(zone("#b7ff3c"), "lime"); assert.equal(zone("#4a2170"), "purple"); assert.equal(zone("#10263a", true), "navy"); assert.equal(zone("#fff", true), "fur"); assert.match(dye("oni:1")("rgba(227,18,43,.5)"), /^rgba\(\d+,\d+,\d+,0?\.5\)$/);
  assert.deepEqual(apart(["oni", "oni", "oni", "kumo"], [2, 2, 3, 2]), [2, 3, 0, 2]); assert.deepEqual(apart(["oni", null], [0, 3]), [0, 0]);
  const g = new Tama({ seats: [{}, {}], seed: 4 }), h = new Kenka({ seats: [{}, {}], seed: 4 }); for (const k of ["1", 9, -1, 1.5, null, "__proto__"]) { g.input(0, { t: "cls", c: "gun", k }); h.input(0, { t: "cls", c: "oni", k }); assert.equal(g.skin[0], 0); assert.equal(h.pl[0].skin, 0); }
  for (const i of [0, 1]) { g.input(i, { t: "cls", c: "gun", k: 2 }); h.input(i, { t: "cls", c: "oni", k: 2 }); } for (let k = 0; k < 60; k++) { g.tick(1 / 30); h.tick(1 / 10); } assert.deepEqual(g.round().skin, [2, 3]); assert.deepEqual(h.frame(1).r.skin, [3, 2], "自分が先");
});
test("魂撃ち 2対2: 味方には当たらず、点は合計、倒れた味方は1戦に1回だけ助けられる", (t) => {
  const four = (cls, o = {}) => { const f = new Field({ who: [cls, "gun", cls, "gun"].map((c, i) => ({ cls: c, cards: o.cards?.[i] || {} })), spots: [[4, 6], [5, 6], [9, 2], [9, 10]], team: [0, 0, 1, 1], hearts: false, rnd: dice(4) }); for (const p of f.p) p.cd = 1e9; return f; };
  for (const cls of KIND) { const f = four(cls, { cards: [ripe(pool(cls).reduce((a, k) => ({ ...a, [k]: 1 }), {}))] }), [a, b, c] = f.p; a.cd = 0; a.ou = 1; f.rush(0); f.burst(0); f.blast(5, 6, 2, 20, a, 5); f.cut(a, 0, 1); f.shoot(a, 4.2, 6, 0, 1); f.pools.push({ x: 5, y: 6, r: 2, t: 3, by: 0, kind: 1 }); for (let k = 0; k < 60; k++) f.step(1 / 30); assert.equal(b.hp, b.max, `${CLASS[cls].name}の攻撃は味方に当たらない`); assert.ok(!f.foes(0).includes(b)); assert.ok(f.mate(0, 1) && !f.mate(0, 2) && !f.mate(0, -1)); assert.ok(c.hp < c.max || cls !== "kama", "敵には当たる"); }
  { const f = four("gun"), [a, b, c] = f.p, wait = (s) => { for (let k = 0; k < s * 30; k++) f.step(1 / 30); }; f.hurt(b, 9999, 2, 0); assert.equal(b.alive, false); assert.deepEqual(f.pts, [0, 0, 1, 0]); wait(0.8); assert.ok(b.re > 0.3 && b.re < 1); a.x = 1; wait(0.6); const half = b.re; assert.ok(half < 0.5, "離れると、たまった分が減る"); a.x = 4; wait(2); assert.ok(b.alive && b.hp > 0 && b.hp < b.max * 0.6); assert.ok(f.ev.some((e) => e[0] === "rise" && e[1] === 1 && e[2] === 0)); wait(2); f.hurt(b, 9999, 2, 0); wait(4); assert.equal(b.alive, false, "2回目は起きない"); f.hurt(c, 9999, 0, 0); c.x = a.x; c.y = a.y; wait(3); assert.equal(c.alive, false, "敵は助けられない"); }
  // 点は、戦いが1こま進むあいだに倒れた分だけ数える
  const slay = (g, ...L) => { const f = g.f, step = f.step; f.step = function (dt) { delete f.step; for (const [v, by] of L) { Object.assign(f.p[v], { sh: 0, mi: 0 }); f.hurt(f.p[v], 9999, by, 0); } return step.call(f, dt); }; g.tick(1 / 30); };
  const g = new Tama({ seats: [{}, {}, {}, {}], seed: 4, goal: 5, team: [0, 1, 0, 1] }); for (const i of [0, 1, 2, 3]) g.input(i, { t: "cls", c: "gun" }); while (g.ph !== "fight") g.tick(1 / 30); for (const p of g.f.p) p.cd = 1e9; const [p0, p1, p2, p3] = g.f.p; assert.ok(Math.abs(p0.y - p2.y) < 1 && Math.abs(p0.y - p1.y) > 4, "組ごとに同じ側から始まる");
  slay(g, [1, 0]); assert.equal(g.ph, "fight"); slay(g, [3, 2]); assert.equal(g.ph, "end"); assert.deepEqual(g.sc, [1, 0, 1, 0]); assert.equal(g.sum(0), 2); assert.equal(g.sum(1), 0); assert.ok(g.team[g.won] === 0); while (g.n < 2) g.tick(1 / 30); assert.ok([0, 2].includes(g.king), "勝っている組のだれかが賞金首");
  while (g.ph !== "fight") g.tick(1 / 30); for (const p of g.f.p) p.cd = 1e9; slay(g, [1, 0], [3, 0]); assert.equal(g.over, null, "4点ではまだ終わらない"); while (g.n < 3 || g.ph !== "fight") g.tick(1 / 30); for (const p of g.f.p) p.cd = 1e9; slay(g, [1, 2]); for (let k = 0; k < 200 && !g.over; k++) g.tick(1 / 30); assert.ok(g.over); assert.equal(g.team[g.over.win], 0); assert.deepEqual(g.over.rank.slice(0, 2).map((q) => q.i).sort(), [0, 2]); assert.deepEqual(g.over.sum, [5, 0, 5, 0]);
  for (const n of [2, 3]) assert.equal(new Tama({ seats: Array(n).fill({}), seed: 1, duo: 1 }).team, null, "4人の時だけ");
  let rise = 0, n = 0; for (let seed = 1; seed < 6; seed++) { const q = Object.assign(new Tama({ seats: Array.from({ length: 4 }, () => ({ cpu: true })), seed, goal: 8, size: 1, duo: 1 + (seed % 3) }), bots.tama); for (let k = 0; k < 30 * 900 && !q.over; k++) { q.drive(1 / 30); q.tick(1 / 30); if (q.f) { rise += q.f.ev.filter((e) => e[0] === "rise").length; q.frame(0); q.f.ev = []; } } assert.ok(q.over, "最後まで進む"); n += q.n; assert.ok(q.sum(q.over.win) >= 8); } t.diagnostic(`CPUどうし5試合 ${n}戦 助け起こし${rise}回`); assert.ok(rise > 0);
});
test("魂撃ち: 挑発は2秒に1回まで。選ぶ画面では使えず、倒れていても使える", () => {
  const g = new Tama({ seats: [{}, {}], seed: 3, goal: 3 }), n = () => g.f.ev.filter((e) => e[0] === "yell").length; g.input(0, { t: "yell" }); assert.equal(g.f, null); for (const i of [0, 1]) g.input(i, { t: "cls", c: "gun" }); while (g.ph !== "fight") g.tick(1 / 30); for (const p of g.f.p) p.cd = 1e9;
  g.input(0, { t: "yell" }); g.input(0, { t: "yell" }); g.input(1, { t: "yell" }); assert.equal(n(), 2); for (let k = 0; k < 61; k++) g.tick(1 / 30); g.f.p[0].alive = false; g.input(0, { t: "yell" }); assert.equal(n(), 3); assert.deepEqual(g.f.ev.at(-1), ["yell", 0, 2]);
});
test("リーダーの段位: 勝ち3・負け1でたまり、色違いも同じ人として数え、こわれた記録でも止まらない", () => {
  const box = {}; globalThis.localStorage = { getItem: (k) => box[k] ?? null, setItem: (k, v) => { box[k] = String(v); } };
  try {
    assert.deepEqual(rec("oni"), { n: 0, w: 0, s: 0, b: 0, x: 0, g: 0 }); const [a, b] = log("oni:2", true); assert.equal(a.g, 0); assert.equal(b.g, 1); log("oni", true); log("oni", false); assert.deepEqual(rec("oni"), { n: 3, w: 2, s: 0, b: 2, x: 7, g: 1 }); assert.equal(rec("kumo").n, 0);
    for (let k = 0; k < 40; k++) log("kumo", true); assert.equal(GRADE[rec("kumo").g][0], "閻魔"); mark("t1"); assert.ok(again("t1") && !again("t2") && !again(""));
    for (const v of ["{", "3", "null", '{"oni":5}', '{"oni":{"x":"a","w":-4}}']) { box["sanzu-rec"] = v; assert.equal(rec("oni").g, 0); assert.equal(rec("oni").w, 0); log("oni", true); assert.equal(rec("oni").w, 1); }
  } finally { delete globalThis.localStorage; }
});
test("段位は見せるだけ。おかしな番号は 0 になる", () => {
  for (const [G, c] of [[Tama, "gun"], [Kenka, "oni"]]) { const g = new G({ seats: [{}, {}], seed: 2, goal: 2 }); g.input(0, { t: "cls", c, g: 6 }); g.input(1, { t: "cls", c, g: "x" }); assert.deepEqual(G === Tama ? g.dan : g.pl.map((p) => p.dan), [6, 0]); g.input(0, { t: "cls", c, g: 99 }); assert.equal(G === Tama ? g.dan[0] : g.pl[0].dan, 0); }
});
test("魂撃ち: 新しい合体技が、書いてあるとおりに働く", () => {
  const rnd = dice(9), make = (cls, need, d = 3, foe = {}) => { const f = new Field({ who: [{ cls, cards: ripe(Object.fromEntries(need.map((k) => [k, 1]))) }, { cls: "gun", cards: foe }], spots: [[4, 6], [4 + d, 6]], rnd, hearts: false }); for (const p of f.p) p.cd = 1e9; return f; }, run = (f, s, each) => { for (let k = 0; k < s * 30; k++) { each?.(f); f.step(1 / 30); } };
  let f = make("gun", COMBO.hiashi.need); f.p[0].a = 0; run(f, 1); assert.ok(f.pools.filter((q) => q.by === 0).length >= 3, "火の足あと"); f = make("gun", ["ashi"]); f.p[0].a = 0; run(f, 1); assert.equal(f.pools.length, 0);
  f = make("kama", COMBO.niou.need, 1.4); const hp = f.p[1].hp; f.hurt(f.p[0], 5, 1, 0); assert.ok(f.p[1].hp < hp, "仁王立ち"); assert.equal(f.p[0].hp, f.p[0].max);
  f = make("gun", COMBO.fushi.need, 1.5); const h2 = f.p[1].hp; f.hurt(f.p[0], 9999, 1, 0); assert.ok(f.p[0].alive && f.p[0].hp > f.p[0].max * 0.5 && f.p[1].hp < h2, "不死鳥");
  f = make("gun", COMBO.hyouzuke.need); for (let k = 0; k < 3; k++) { assert.equal(f.p[1].ice, 0); f.touch(f.p[1], 1, f.p[0], 0); } assert.ok(f.p[1].ice > 0, "氷漬け");
  f = make("bomb", COMBO.jiware.need, 4.5); f.rush(0); assert.equal(f.late.length, 4); const h3 = f.p[1].hp; run(f, 1); assert.ok(f.p[1].hp < h3, "地割れ");
  f = make("rei", COMBO.mayu.need); const n = f.men.length; f.hurt(f.p[0], 5, 1, 0); assert.equal(f.men.length, n + 2, "糸の繭"); f = make("kama", COMBO.shinsoku.need, 5); f.rush(0); run(f, 0.6); assert.ok(f.ev.some((e) => e[0] === "cut" && e[4] === 1), "神速");
  f = make("rei", COMBO.michi.need, 2.5); const h4 = f.p[1].hp; f.rush(0); run(f, 1.2); assert.ok(f.ev.some((e) => e[0] === "blast"), "道連れ"); assert.ok(f.p[1].hp < h4 - 25);
});
test("魂撃ち: 異変。3戦目から2戦に1回、全員に同じ変化", () => {
  const start = (odd, over = {}) => { const g = new Tama({ seats: [{}, {}, {}, {}], seed: 11, goal: 9, ...over }); g.cls = ["gun", "kama", "bomb", "rei"]; g.n = 2; g.odds = [odd]; g.setup(); return g; };
  { const g = new Tama({ seats: [{}, {}], seed: 3, goal: 9 }); g.cls = ["gun", "ten"]; const L = []; for (let n = 0; n < 9; n++) { g.setup(); L.push(g.m.odd); } assert.ok([0, 1, 3, 5, 7].every((n) => !L[n]), "1、2戦目と偶数の戦には来ない"); const O = [2, 4, 6, 8].map((n) => L[n]); assert.ok(O.every((k) => ODD[k])); assert.equal(new Set(O).size, 4, "同じ異変は続かない"); }
  for (const k of Object.keys(ODD)) { assert.equal(ODD[k].length, 4); for (let size = 0; size < 3; size++) { const g = start(k, { size }), f = g.f; assert.equal(g.round().m.odd, k); for (let n = 0; n < 200; n++) { f.p.forEach((p, i) => { p.a = n / 9 + i; }); g.tick(1 / 30); } assert.ok(f.p.every((p) => Number.isFinite(p.x + p.hp))); } }
  { const a = start("idaten").f.p, b = start("dai").f.p; a.forEach((p, i) => assert.ok(p.s.spd > b[i].s.spd && p.s.rest < b[i].s.rest)); }
  for (const stage of Object.keys(STAGES)) for (let size = 0; size < 3; size++) { const g = start("hozuki", { stage, size }), m = g.m, P = m.pots; assert.ok(P.length > 7 && P.length < 30, `${stage}${size} ${P.length}`); for (const [x, y] of P) { assert.ok(P.some(([a, b]) => a === m.w - x && b === y) && P.some(([a, b]) => a === x && b === m.h - y), "左右と上下に対称"); assert.ok(!m.graves.some(([a, b]) => Math.floor(x) === a && Math.floor(y) === b && x % 1 && y % 1), "墓に重ならない"); assert.ok(g.f.p.every((p) => Math.hypot(p.x - x, p.y - y) > 2), "始まる所の近くにはない"); } }
  { const g = start("housu"), f = g.f; let n = 0; g.ph = "fight"; g.t = 99; for (let k = 0; k < 30 * 12; k++) { f.p.forEach((p) => { p.hp = p.max; }); [f.p[0].x, f.p[0].y] = f.gem; f.step(1 / 30); n += f.ev.filter((e) => e[0] === "gem").length; f.ev = []; } assert.ok(n >= 2, `宝珠が何度も現れる ${n}`); }
  const gain = (odd) => { const f = start(odd).f; f.p[0].inv = f.p[1].inv = 0; f.hurt(f.p[1], 20, 0, 0); return f.p[0].ou; }; assert.ok(Math.abs(gain("ougi") / gain("dai") - 3) < 0.01, "奥義が3倍の早さでたまる");
});
// 進化: 材料を n 枚まで、かたよらないように重ねる
const stack = (k, n) => { const c = {}; let q = 0; while (q < n) for (const x of COMBO[k].need) if (q < n && (c[x] || 0) < CARDS[x].max) { c[x] = (c[x] || 0) + 1; q++; } return c; };
test("魂撃ち: 進化は69種。材料を合わせて4枚で決まり、どれも自分だけの技が出る", () => {
  assert.deepEqual(Object.keys(EVO).sort(), Object.keys(COMBO).sort()); assert.equal(new Set(Object.values(EVO).map((e) => e[0])).size, 69); assert.ok(Object.entries(EVO).every(([k, e]) => e.length === (STYLE[k] ? 4 : 3) && e[0].length <= 6 && e.slice(1).every((s) => s && s.length <= 16)));
  const ev = (k) => (o) => o.ev[k] > 0, look = (n) => (o) => o.look.has(n), SIGN = { arashi: look(1), nage: look(2), hanabi: ev("bloom"), bourei: look(3), yomeiri: look(1), tatsu: (o) => o.far > 5, oni: look(4), hyou: ev("hook"), shinsoku: ev("rend"), kagami: look(5), umi: (o) => o.trail, kiri: (o) => o.creep > 0.5, hara: (o) => o.sown, raiko: ev("bolt"), jiware: ev("lava"), hyakki: (o) => o.big, michi: (o) => o.kid, onibi: (o) => o.pool[1] > 1, issei: look(10), mayu: (o) => o.pool[2] > 0, tsubame: look(7), tsumuji: look(6), fubuki: (o) => o.leaves > 8, kaza: (o) => o.ev.gale > 15, kogara: ev("chill"), hiashi: (o) => o.wide, niou: look(8), hyouzuke: ev("ice"), fushi: look(11) };
  assert.deepEqual(Object.keys(EVO).filter((k) => !SIGN[k]).sort(), Object.values(KIN).flatMap((q) => Object.keys(q.evo)).sort(), "はじめの5人と共通は、1つずつ決まった印。あとの8人は次のテスト");
  for (const k in SIGN) {
    const cls = COMBO[k].need.map((q) => CARDS[q].cls).find(Boolean) || "gun", go = (n) => { const c = ripe(stack(k, n), [k]), o = { ev: {}, look: new Set(), pool: [0, 0, 0], leaves: 0, far: 0, creep: 0 }, f = new Field({ w: 11, h: 13, who: [{ cls, cards: c }, { cls: "gun", cards: {} }], spots: [[3, 6], [k === "kaza" || k === "tatsu" ? 5.2 : 6.6, 6]], rnd: dice(5), hearts: false, tough: 2 }), [p, q] = f.p, still = ["tatsu", "fubuki", "kaza"].includes(k); let seen = null;
      for (let t = 0; t < 30 * 9; t++) { for (const x of f.p) { x.hp = x.max; x.alive = true; } p.a = still ? null : Math.sin(t / 11) > 0 ? 0.4 : 2.8; if (still) { if (k === "tatsu") p.cd = 1e9; p.x = 3; q.x = k === "kaza" ? 5.2 : 5; q.y = 6; } if (t % 70 === 20 && !still) f.rush(0); if (k === "fushi" && t === 40) f.hurt(p, 9999, 1, 0); if (["mayu", "niou"].includes(k) && t % 50 === 10) f.hurt(p, 5, 1, 0); f.step(1 / 30);
        for (const e of f.ev) { o.ev[e[0]] = (o.ev[e[0]] || 0) + 1; if (e[0] === "hit" && e[1] === 1 && still) o.far++; } f.ev = []; for (const b of f.b) if (b.by === 0 && b.ev) o.look.add(b.ev); o.leaves = Math.max(o.leaves, f.b.filter((b) => b.by === 0 && b.fea).length); for (const c of f.pools) if (c.by === 0) { o.pool[c.kind] = Math.max(o.pool[c.kind], f.pools.filter((x) => x.kind === c.kind).length); if (c.kind === 1 && c.r >= 0.8) o.wide = true; if (c.kind === 1 && c.r === 0.72) o.trail = true; } if (f.mines.some((m) => m.d)) o.sown = true; if (f.men.some((m) => m.big)) o.big = true; if (f.men.some((m) => m.kid)) o.kid = true;
        const z = f.pools.find((c) => c.kind === 0); if (z) { if (seen?.c === z) o.creep = Math.max(o.creep, Math.hypot(z.x - seen.x, z.y - seen.y)); else seen = { c: z, x: z.x, y: z.y }; } assert.ok(f.b.length <= 140 && f.pools.length <= 90 && [...f.b, ...f.men, ...f.pools].every((x) => Number.isFinite(x.x + x.y)), k); } o.evo = evos(c); return o; };
    const n = full(k), up = go(n), low = go(n - 1); assert.ok(up.evo.includes(k), k); assert.ok(!low.evo.includes(k), `${k} まだ`); assert.ok(SIGN[k](up), `${EVO[k][0]} の技が出ない`); assert.ok(!SIGN[k](low), `${EVO[k][0]} 進化の前から出ている`);
  }
  assert.equal(stats("gun", ripe(stack("fushi", full("fushi")))).mi, stats("gun", { mi: 1 }).mi + 1, "鳳凰は2度");
});
test("魂撃ち: あとの8人の進化40種も、材料がそろった瞬間に攻撃の中身が変わる", () => {
  const go = (cls, k, n) => { const M = {}, seen = new WeakSet(), add = (s) => (M[s] = (M[s] || 0) + 1), f = new Field({ w: 11, h: 13, who: [{ cls, cards: ripe(stack(k, n), [k]) }, { cls: "gun", cards: {} }], spots: [[3, 6], [5.2, 6]], rnd: dice(5), hearts: false, tough: 2 }), [p, q] = f.p, mine = (L, w) => { for (const o of L) if (o.by === 0 && !seen.has(o)) { seen.add(o); add(w(o)); } }; q.cd = 1e9;
    for (let t = 0; t < 300; t++) { for (const x of f.p) { x.hp = x.max; x.alive = true; } p.a = cls === "kapa" && (t / 40) % 2 < 1 ? null : (t / 9) % 6.28; q.x = 5.2 + Math.cos(t / 30); q.y = 6; if (t % 8 === 4) f.rush(0); f.step(1 / 30); for (const e of f.ev) add(`音${e[0]}${e[0] === "wave" && e[3] > 6 ? "大" : ""}`); f.ev = []; mine(f.b, (b) => `弾${b.ev || 0}`); mine(f.late, (b) => `予${b.look}`); mine(f.men, (m) => `連${m.k}${m.big ? "大" : ""}${m.kami ? "自" : ""}${m.orb ? "輪" : ""}${m.fly ? "飛" : ""}`); mine(f.things, (m) => `物${m.k}`); mine(f.pools, (m) => `床${m.kind}`); if (p.z.on > 0) add("放"); if (p.z.W) add("回"); assert.ok(f.b.length <= 200 && f.men.length <= 60 && f.p.every((x) => Number.isFinite(x.x + x.y + x.hp + x.cd)), k); } return [M, evos(ripe(stack(k, n), [k]))]; };
  for (const cls in KIN) for (const k in KIN[cls].evo) { const n = full(k), [U, up] = go(cls, k, n), [L, low] = go(cls, k, n - 1); assert.ok(up.includes(k) && !low.includes(k), k); assert.ok(Object.keys(U).some((x) => !L[x] || U[x] > L[x] * 1.7) || Object.keys(L).some((x) => !(U[x] > L[x] * 0.45)), `${EVO[k][0]} 進化の前と変わらない`); }
});
test("魂撃ち: あとの8人だけの仕組み。尾で囲んで締める、飛ばした墓石はしばらくして元どおり、拍に合わせて特大、床の目、水のため", () => {
  const duo = (cls, cards = {}, o = {}) => { const f = new Field({ w: 11, h: 13, who: [{ cls, cards }, { cls: "gun", cards: {} }], spots: [[3, 6], [6.4, 6]], hearts: false, rnd: dice(4), tough: 2, ...o }); f.p[1].cd = 1e9; return f; }, run = (f, n, fn) => { for (let k = 0; k < n; k++) { fn?.(k); f.step(1 / 30); } }, ev = (f, k) => f.ev.filter((e) => e[0] === k).length;
  { const f = duo("hebi"), [p, q] = f.p; run(f, 150, (k) => { q.x = 5.5; q.y = 6; q.hp = q.max; p.a = k < 20 ? 0.6 : Math.atan2(p.y - 6, p.x - 5.5) + Math.PI / 2 + (Math.hypot(p.x - 5.5, p.y - 6) > 1.15 ? 0.6 : 0); }); assert.ok(ev(f, "bind") >= 1, "囲んで締め上げ"); }
  { const f = duo("kaji", {}, { graves: [[4, 5]] }), [p, q] = f.p, at = (x, y) => { p.hp = p.max; q.hp = q.max; p.x = x; p.y = y; q.x = 6.7; q.y = 5.5; }; run(f, 60, () => at(3.4, 5.5)); assert.equal(f.g.size, 0, "墓石をなぐって飛ばす"); assert.ok(ev(f, "knock") >= 1 && f.ev.some((e) => e[0] === "hit" && e[1] === 1), "飛んだ墓石が当たる"); p.cd = 1e9; run(f, 300, () => at(1, 12)); assert.equal(f.g.size, 1, "しばらくして元どおり"); }
  { const best = (off) => { const f = duo("biwa"), [p, q] = f.p, B = p.s.beat; let d = 0; run(f, 200, () => { q.hp = q.max; q.x = 5; q.y = 6; p.ch = 1; const u = f.t % B; if (Math.abs(u - off * B) < 0.018) f.rush(0); d = Math.max(d, ...f.ev.filter((e) => e[0] === "hit" && e[1] === 1).map((e) => e[2]), 0); f.ev = []; }); return d; }; assert.ok(best(0) > best(0.5) * 1.3, "拍に合った一撥の方が痛い"); }
  { const f = duo("moku"); run(f, 120, (k) => { f.p[1].hp = f.p[1].max; f.p[0].a = Math.floor(k / 20) % 2 ? 0 : Math.PI; }); assert.equal(f.men.filter((m) => m.k === 3).length, f.p[0].s.eyes, "床の目は決まった数まで"); f.ev = []; f.p[0].ch = 1; f.rush(0); run(f, 20); assert.ok(f.ev.filter((e) => e[0] === "hit").length > 0, "開眼が当たる"); }
  { const hit = (still) => { const f = duo("kapa"), [p, q] = f.p; let d = 0; run(f, 240, (k) => { q.hp = q.max; q.x = 6.4; q.y = 6; p.a = still ? null : Math.floor(k / 12) % 2 ? Math.PI / 2 : -Math.PI / 2; for (const e of f.ev) if (e[0] === "hit" && e[1] === 1) d = Math.max(d, e[2]); f.ev = []; }); return d; }; assert.ok(hit(true) > hit(false) * 1.5, "止まってためた水が痛い"); }
});
test("魂撃ち: あとの8人の状態。サーバーとスマホで同じ形に戻る", () => {
  for (const cls in KIN) { const f = new Field({ w: 11, h: 13, who: [{ cls, cards: {} }, { cls: "gun", cards: {} }], spots: [[3, 6], [5.5, 6]], rnd: dice(9), hearts: false, tough: 3 }), p = f.p[0]; for (let t = 0; t < 200; t++) { f.p.forEach((x) => (x.hp = x.max)); p.a = cls === "kapa" ? null : (t / 15) % 6; if (t % 45 === 9) f.rush(0); f.step(1 / 30); f.ev = []; const a = pack(p), z = unpack(cls, a); assert.ok(a.length < 60 && a.every(Number.isInteger), cls); if (cls === "nue") assert.equal(z.m, p.z.m); if (cls === "biwa") assert.equal(z.n, p.z.n); if (cls === "kubi") { assert.equal(z.N.length, p.z.N.length); z.N.forEach((q, k) => { assert.equal(q.L.length, p.z.N[k].L.length); assert.ok(Math.abs(q.u - p.z.N[k].u) < 0.03); }); } for (const m of f.men) { const q = kind(m.k * 256 + sub(m) * 2048); if (m.k) assert.equal(q.k, m.k); } } }
});
test("魂撃ち: 試合ごとに狙える進化が変わる。専用3つと共通2つで、だれが使っても同じ", () => {
  const seen = new Set(); for (let seed = 1; seed < 40; seed++) { const g = new Tama({ seats: [{}, {}], seed }); assert.deepEqual(g.round().menu, g.menu); for (const c of KIND) { const M = g.menu[c], own = arts(c, true); assert.equal(new Set(M).size, 5); assert.equal(M.filter((k) => own.includes(k)).length, 3); assert.deepEqual(M.slice(3), g.menu.gun.slice(3)); } seen.add(g.menu.gun.slice(0, 3).sort().join()); } assert.equal(seen.size, 10, "5つから3つの、すべての組が出る");
  for (const cls of KIND) for (let s = 0; s < 8; s++) { const g = Object.assign(new Tama({ seats: [{}, {}], seed: s * 7 + 1 }), bots.tama); g.cls = [cls, cls]; const M = g.menu[cls], use = new Set([...M.flatMap((k) => COMBO[k].need), ...base(cls)]); for (let n = 0; n < 40; n++) { const o = s % 2 ? g.feast(0) : g.deal(0); if (!o.length) break; for (const k of o) assert.ok(/^[*!]/.test(k) ? M.includes(k.slice(1)) : use.has(k), `${k} は顔ぶれと関わりがない`); g.c[0] = gain(g.c[0], o[n % o.length], M); assert.ok(combos(g.c[0]).every((k) => M.includes(k))); assert.ok(evos(g.c[0]).length <= SLOT); } }
});
test("魂撃ち: 進化は3つまで。進化した技をもう1枚で極", () => {
  const M = ["arashi", "nage", "bourei", "hiashi", "fushi"]; let c = {}; const take = (...L) => { for (const k of L) c = gain(c, k, M); }; take("futa", "haya"); assert.equal(c["*arashi"], 1); take("!arashi"); assert.equal(c["*arashi"], 1, "進化の前に極にはならない"); take("futa", "haya"); assert.deepEqual(evos(c), ["arashi"]); take("*nage", "*nage"); assert.deepEqual(evos(c), ["arashi", "nage"]); take("!nage"); assert.deepEqual(tops(c), ["nage"]); take("!nage"); assert.equal(c["*nage"], 3); take("*hiashi", "ashi"); assert.equal(evos(c).length, 3); take("*fushi", "*fushi", "chi"); assert.equal(evos(c).length, 3); assert.equal(c["*fushi"], 1, "4つめは合体のまま");
  const g = new Tama({ seats: [{}, {}], seed: 5 }); g.cls = ["gun", "kama"]; g.menu.gun = M; g.c = [c, {}]; const S = new Set(); for (let n = 0; n < 60; n++) for (const k of n % 2 ? g.deal(0) : g.feast(0)) S.add(k); assert.ok(S.has("!arashi") && S.has("!hiashi") && !S.has("!nage")); for (const k of S) assert.ok(k[0] === "!" || base("gun").includes(k), `${k} 3つそろったあとは、極と基礎の力だけ`);
});
test("魂撃ち: 最初の専用の進化で、基本の攻撃が入れ替わる。65通りとも当たる", () => {
  assert.deepEqual(Object.keys(STYLE).sort(), KIND.flatMap((c) => arts(c, true)).sort());
  for (const cls of KIND) for (const k of arts(cls, true)) for (const top of [0, 1]) { const X = { onibi: 5.4, sumo: 4.6, renda: 4.9, mandara: 5.2 }[k] || (cls === "kama" ? 5 : 6.4), c = ripe(stack(k, full(k)), [k]); if (top) c[`*${k}`] = 3; const f = new Field({ w: 11, h: 13, who: [{ cls, cards: c }, { cls: "gun", cards: {} }], spots: [[3.4, 6], [X, 6]], rnd: dice(5), hearts: false }), [p, q] = f.p; assert.equal(p.s.sty, k); q.cd = 1e9; let hit = 0; const way = []; for (let t = 0; t < 30 * 8; t++) { p.hp = p.max; q.hp = q.max; q.x = X; q.y = 6; p.a = cls === "hebi" && !STYLE[k].dash ? (t / 18) % 6.28 : STYLE[k].dash ? 0 : null; if (cls === "hebi" && !STYLE[k].dash) { way.push([p.x, p.y]); [q.x, q.y] = way[Math.max(0, way.length - (k === "nomi" ? 7 : 16))]; } if (STYLE[k].dash) { p.x = Math.min(p.x, 7.5); if (p.x > 7) p.x = 3.4; if (t % 25 === 0) { p.ch = Math.max(p.ch, 1); f.rush(0); } } if (k === "kagami" && t % 20 === 0) f.shoot(q, q.x - 0.7, 6, Math.PI, 1); f.step(1 / 30); for (const e of f.ev) if (e[0] === "hit" && e[1] === 1 && e[3] === 0) hit += e[2]; f.ev = []; } assert.ok(hit > (KIN[cls] ? 25 : 40), `${EVO[k][0]} ${top} ${hit}`); }
  const c = { ...ripe({ wa: 2, ashi: 2, futa: 2, haya: 2, oi: 2 }, []), "*hiashi": 2, "*nage": 2, "*arashi": 2 }; assert.equal(stats("gun", c).sty, "nage", "共通の進化では変わらず、専用の1つめで決まる");
});
test("魂撃ち: 反応。凍った敵は火と爆発で砕け、毒の敵は火で引火し、床の火は風で広がる。だれの技でも同じ", () => {
  const make = (team) => { const f = new Field({ w: 11, h: 13, who: Array.from({ length: 4 }, () => ({ cls: "gun", cards: {} })), spots: [[2, 2], [2, 10], [6, 6], [6.9, 6]], rnd: dice(4), hearts: false, team }); f.p.forEach((p) => (p.cd = 1e9)); return f; }, count = (f, k) => f.ev.filter((e) => e[0] === k).length;
  { const f = make([0, 0, 1, 1]), [a, b, q] = f.p; q.ice = 0.8; f.touch(q, 1, a, 0, 1, 0); assert.equal(count(f, "crack"), 0, "ふつうの弾では砕けない"); const hp = q.hp; f.touch(q, 1, b, 0, 1, 2); assert.equal(count(f, "crack"), 1); assert.ok(hp - q.hp > 7); assert.equal(q.ice, 0); f.touch(q, 1, b, 0, 1, 2); assert.equal(count(f, "crack"), 1, "続けては起きない"); }
  { const f = make([0, 0, 1, 1]), [a, , q, z] = f.p; q.po = 8; const hp = z.hp; f.touch(q, 1, a, 0, 1, 1); assert.equal(count(f, "flare"), 1); assert.ok(z.hp < hp, "となりにも燃え移る"); assert.equal(q.po, 0); assert.equal(f.p[1].hp, f.p[1].max); }
  { const f = make([0, 0, 1, 1]), [a, b] = f.p; f.fire(4, 4, 0.5, 3, a); f.fire(4, 9, 0.5, 3, f.p[2]); f.blast(4, 4.4, 1.5, 1, b, 1, 2, "gale"); f.blast(4, 9, 1.5, 1, b, 1, 2, "gale"); assert.ok(f.pools[0].r > 0.8 && f.pools[0].t > 3.9, "味方の火が広がる"); assert.equal(f.pools[1].r, 0.5, "敵の火はそのまま"); const r = f.pools[0].r; f.blast(4, 4, 1.5, 1, b, 1, 2, "gale"); assert.equal(f.pools[0].r, r, "広がるのは1回"); }
});
test("魂撃ち: 3枚のうち1枚は今の力の続き。引き直しは1戦に1回で、並びが変わる", () => {
  const next = (c, menu) => new Set(menu.filter((k) => !(c[`*${k}`] > 1) && COMBO[k].need.some((q) => c[q])).flatMap((k) => COMBO[k].need.filter((q) => (c[q] || 0) < CARDS[q].max)));
  for (const cls of KIND) for (let s = 0; s < 12; s++) { const g = new Tama({ seats: [{}, {}], seed: s + 3 }); g.cls = [cls, "gun"]; const L = pool(cls), M = g.menu[cls]; g.c = [ripe({ [L[s % L.length]]: 1, [L[(s * 5 + 2) % L.length]]: 1 }, M), {}]; const N = next(g.c[0], M); for (let n = 0; n < 25; n++) { const o = g.deal(0); assert.equal(o.length, 3); if (N.size) assert.ok(o.some((k) => N.has(k)), `${cls} ${JSON.stringify(g.c[0])} ${o}`); } }
  const g = new Tama({ seats: [{}, {}], seed: 8 }); g.cls = ["gun", "kama"]; g.setup(); g.f.kills[0] = 1; g.ph = "end"; g.t = 0; g.tick(1 / 30); assert.equal(g.ph, "pick"); assert.deepEqual(g.u.map((u) => u.picks), [1, 2]); assert.equal(g.frame(0).redo, 1); const was = [...g.u[0].offer]; g.input(0, { t: "redo" }); assert.ok(g.u[0].offer.every((k) => !was.includes(k))); const now = [...g.u[0].offer]; g.input(0, { t: "redo" }); assert.deepEqual(g.u[0].offer, now, "2回目は効かない"); assert.equal(g.u[1].redo, 1, "ほかの人の分は減らない"); g.input(0, { t: "pick", n: 0 }); assert.equal(g.u[0].picks, 0); g.input(0, { t: "redo" }); assert.equal(g.u[0].offer.length, 0);
  g.u[1].offer = g.feast(1); const gold = [...g.u[1].offer]; g.input(1, { t: "redo" }); assert.ok(g.u[1].offer.every((k) => !gold.includes(k)) && g.u[1].offer.some((k) => k[0] === "*"), "金の夜は合体技のまま引き直す");
});
test("魂撃ち: だれかがあと1点なら最終決戦。全員の奥義が満ちて始まる", () => {
  const at = (sc, goal, team) => { const g = new Tama({ seats: sc.map(() => ({})), seed: 5, goal, ...(team ? { team: [0, 0, 1, 1] } : {}) }); g.cls = sc.map((_, i) => KIND[i]); g.n = 3; g.sc = sc; g.setup(); return g; };
  assert.deepEqual(at([6, 2], 7).f.p.map((p) => p.ou), [1, 1]); assert.equal(at([6, 2], 7).round().last, 1); assert.ok(at([5, 2], 7).f.p.every((p) => p.ou < 1)); assert.equal(at([5, 2], 7).round().last, 0);
});
test("魂撃ち 2対2: 復活なしの設定では、味方がそばに立っても生き返らず、1人ずつ倒して終わる", () => {
  for (const rise of [0, 1]) { const g = new Tama({ seats: [{}, {}, {}, {}], seed: 6, team: [0, 0, 1, 1], rise }); g.cls = ["gun", "kama", "bomb", "rei"]; g.setup(); assert.equal(g.round().rise, rise); const f = g.f, [a, b] = f.p; for (const p of f.p) p.cd = 1e9; f.men = []; f.hurt(b, 1e6, 2, 0); assert.equal(b.alive, false); for (let k = 0; k < 30 * 4; k++) { a.x = b.x; a.y = b.y; f.p[2].x = f.p[3].x = 0.5; f.p[2].y = f.p[3].y = 0.5; for (const p of f.p) if (p.alive) p.hp = p.max; f.men = []; f.b = []; f.lobs = []; f.step(1 / 30); } assert.equal(b.alive, !!rise); }
  assert.equal(new Tama({ seats: [{}, {}, {}], seed: 6 }).rise, 0, "個人戦では復活しない"); assert.equal(new Tama({ seats: [{}, {}, {}, {}], seed: 6, duo: 2 }).rise, 1, "はじめはあり");
});
test("魂撃ち 2対2: 組分けは毎試合。好きな方へ入り、始まるまで入れ替われる。あいた所はCPUと選ばなかった人", () => {
  const at = (seats, seed = 3) => new Tama({ seats, seed, duo: 1 }), go = (g, n = 60) => { for (let k = 0; k < n && g.ph === "side"; k++) g.tick(1 / 30); }, two = (T) => assert.deepEqual([...T].sort(), [0, 0, 1, 1]);
  { const g = at([{}, {}, {}, { cpu: true }]); assert.equal(g.ph, "side"); assert.equal(g.team, null); g.input(0, { t: "cls", c: "gun" }); assert.equal(g.cls[0], null, "先に組分け"); g.input(0, { t: "side", k: 1 }); g.input(1, { t: "side", k: 1 }); g.input(2, { t: "side", k: 1 }); assert.deepEqual(g.side, [1, 1, null, null], "3人目は入れない"); go(g); assert.equal(g.ph, "side", "全員が選ぶまで待つ"); g.input(2, { t: "side", k: 0 }); g.input(1, { t: "side", k: 0 }); g.input(1, { t: "side", k: 5 }); assert.deepEqual(g.round().side, [1, 0, 0, null]); go(g); assert.equal(g.ph, "class"); assert.deepEqual(g.team, [1, 0, 0, 1], "CPUはあいた所"); g.input(0, { t: "side", k: 0 }); assert.equal(g.team[0], 1, "始まったら替われない"); }
  { const g = at([{}, { cpu: true }, { cpu: true }, { cpu: true }]); go(g, 90); assert.equal(g.ph, "side"); g.input(0, { t: "side", k: 0 }); go(g); assert.equal(g.team[0], 0); two(g.team); }
  { const g = at([{}, {}, {}, {}]); g.input(3, { t: "side", k: 1 }); go(g, 30 * 21); assert.equal(g.ph, "class", "選ばない人がいても、時間が来たら始まる"); assert.equal(g.team[3], 1); two(g.team); }
  for (let s = 1; s < 9; s++) { const g = at(Array(4).fill({ cpu: true }), s); go(g); two(g.team); } assert.equal(at([{}, {}, {}]).ph, "class", "3人なら個人戦"); assert.equal(at([{}, {}, {}, { away: true }]).ph, "side");
});
