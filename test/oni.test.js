import test from "node:test";
import assert from "node:assert/strict";
import { Oni } from "../src/oni.js";
import * as brains from "../src/brains.js";
import * as N from "../public/oni-core.js";
const card = (id, o) => ({ ...N.fresh(id), ...o }), side = (o) => ({ cls: "kemo", rel: [], yk: {}, n: 0, od: 0, life: 80, foe: 80, max: 80, grave: [], turn: 5, ...o }), sum = (o, ids, hit) => { const c = N.count(side(o), [0, 1, 2].map((k) => (typeof ids[k] === "string" ? N.fresh(ids[k]) : ids[k] || null)), hit); return [c.f, c.x, c.sum]; };
const duel = (a, b, o = {}) => { const d = new N.Duel([{ cls: "kemo", deck: a.map((x) => N.fresh(x)), rel: o.ra || [], yk: {} }, { cls: o.cb || "haka", deck: b.map((x) => N.fresh(x)), rel: o.rb || [], yk: {} }], () => 0.999999); return d; }, lay = (d, i, ids) => { const H = [...d.sd[i].hand]; return d.set(i, ids.map((id) => { const k = H.findIndex((c) => c.id === id); return k < 0 ? 0 : H.splice(k, 1)[0].u; })); };

test("鬼札: 札・特技・お守り・始めの山札の表がそろっている", () => {
  for (const c of Object.values(N.CARDS)) { assert.ok(c.name && N.MON[c.m] && c.p > 0, c.id); assert.ok(c.s.every((s) => N.SIG[N.cut(s)[0]]), c.id); assert.ok(c.cls === "-" || N.CLASS[c.cls], c.id); for (const s of c.s) assert.ok(!N.tell(s).includes("#") && !N.tell(s).includes("0"), `${c.id} ${N.tell(s)}`); }
  for (const k in N.CLASS) { assert.equal(N.START[k].length, 9); assert.ok(N.START[k].every((id) => ["-", k].includes(N.CARDS[id].cls) && !N.CARDS[id].r)); assert.ok(N.AXIS[N.CLASS[k].ax]); const G = Object.values(N.CARDS).filter((c) => c.r === "g"); assert.equal(G.filter((c) => c.cls === k).length, 2); }
  const used = new Set([...Object.values(N.CARDS).flatMap((c) => c.s), ...Object.values(N.CARVE).flat()].map((s) => N.cut(s)[0])); assert.deepEqual(Object.keys(N.SIG).filter((k) => !used.has(k)), []);
});
test("鬼札: 力の合計 × 倍 が打点になり、役で倍がふえる", () => {
  assert.deepEqual(sum({}, ["inu", "kuma", null]), [11, 1, 11]); assert.deepEqual(sum({}, ["inu", "kuma", card("neko", { s: [] })]), [14, 2, 28], "雪月花"); assert.equal(N.yakuOf(["t", "t", "t"]), "t"); assert.equal(N.yakuOf(["t", "o", "t"]), "t", "鬼はどの紋にもなる"); assert.equal(N.yakuOf(["t", "t", "y"]), null); assert.equal(N.yakuOf(["t", "h"]), null);
  assert.deepEqual(sum({ yk: { t: 1 } }, ["ookami", "ookami", card("ookami", { s: [] })]), [20, 4, 80], "月見を育てる・おそろい"); assert.deepEqual(sum({ rel: ["suzu"] }, ["inu", "inu", "inu"]), [15, 3, 45]);
});
test("鬼札: 左から順に働く特技", () => {
  let c = N.count(side(), [N.fresh("shishi"), N.fresh("nezumi"), null]); assert.deepEqual([c.f, c.n, c.gone], [4 + 2 + 2, 2, [1]], "喰うと2倍もらい、牙がふえる"); assert.deepEqual(sum({}, ["inu", "saru"]), [5 + 5 + 2, 1, 12], "木霊"); assert.deepEqual(sum({}, ["saru", "inu"]), [7, 1, 7], "左がなければ何も起きない"); assert.deepEqual(sum({}, ["ten", "inu"]), [3 + 7, 1, 10], "号令");
  assert.deepEqual(sum({ n: 3 }, ["inu", "kuma"]), [8 + 9, 1, 17], "牙はどの札にも"); assert.deepEqual(sum({ cls: "haka", n: 11 }, ["inu"]), [5, 3, 15], "魂"); assert.deepEqual(sum({ cls: "mushi", n: 4 }, ["ari"]), [3 + 6, 1, 9], "羽虫"); c = N.count(side({ cls: "noroi", od: 2 }), [N.fresh("gama"), N.fresh("rou"), null]); assert.deepEqual([c.od, c.f], [5, 4 + 3 + 5], "毒と蝕み");
  c = N.count(side({ cls: "mushi", n: 3 }), [N.fresh("omukade"), N.fresh("hachi"), null]); assert.deepEqual([c.n, c.f], [0, 5 + 3 + 6 * 2], "百の足と、はじける"); c = N.count(side({ cls: "haka", grave: [N.fresh("kuma"), N.fresh("inu")] }), [N.fresh("kasha"), null, null]); assert.equal(c.f, 5 + 6, "墓呼び");
});
test("鬼札: 相手への邪魔", () => {
  const f = (a, b) => N.foul([0, 1, 2].map((k) => (a[k] ? N.fresh(a[k]) : null)), [0, 1, 2].map((k) => (b[k] ? N.fresh(b[k]) : null)));
  assert.deepEqual(f(["kugi"], ["inu", "kuma"])[0].cut, { 1: 5 }); assert.equal(f(["ningyo"], ["inu"])[0].x, 1); assert.equal(f(["enma"], ["inu"])[0].half, 1); assert.equal(f(["joro"], ["inu", "kuma"])[0].bind, 1); assert.equal(f(["ungai"], ["inu", "kuma"])[1], 6); assert.deepEqual(sum({}, ["inu", "kuma"], { bind: 1 }), [5, 1, 5]);
});
test("鬼札: 打点の差だけ命がへり、使った札は墓へ、残した札は手に残る", () => {
  const d = duel(["inu", "kuma", "inu", "kuma", "inu", "kuma", "inu"], ["share", "share", "share", "share", "share", "share"]); assert.equal(d.sd[0].hand.length, N.HAND); assert.equal(d.set(0, [99, 0, 0]), false); const u = d.sd[0].hand[0].u; assert.equal(d.set(0, [u, u, 0]), false, "同じ札を2回"); assert.ok(lay(d, 0, ["inu", "kuma"])); assert.ok(lay(d, 1, ["share"]));
  const r = d.fight(); assert.deepEqual([r.C[0].sum, r.C[1].sum, r.w, r.hurt], [5 + 2 + 6 + 2, 2, 0, 13]); assert.equal(d.sd[1].life, 80 - 13); assert.deepEqual(d.sd[0].grave.map((c) => c.id), ["inu", "kuma"]); assert.equal(d.sd[0].hand.length, 3); assert.equal(d.sd[1].hand.length, 5, "蘇り"); assert.equal(d.sd[1].n, N.FIRST.haka + 1); d.open(); assert.equal(d.sd[0].hand.length, 5);
});
test("鬼札: 引き直しは、並べた札を残して残りだけ入れかえる", () => {
  const d = duel(["inu", "kuma", "inu", "kuma", "inu", "kuma", "inu", "ookami", "ookami"], ["share"]); const keep = d.sd[0].hand[1]; d.set(0, [keep.u, 0, 0]); const old = d.sd[0].hand.filter((c) => c !== keep).map((c) => c.u); assert.ok(d.again(0)); assert.ok(d.sd[0].hand.includes(keep)); assert.equal(d.sd[0].hand.length, 5); assert.ok(d.again(0)); assert.equal(d.again(0), false, "2回まで"); assert.equal(new Set([...d.sd[0].hand, ...d.sd[0].deck].map((c) => c.u)).size, 9, "札はへらない"); assert.equal(old.length, 4);
});
test("鬼札: 極の札は3番目までに必ず来る", () => {
  for (let s = 1; s < 60; s++) { let q = s * 7919; const r = () => (q = (q * 16807) % 2147483647) / 2147483647, d = new N.Duel([{ cls: "kemo", deck: [...Array(16).fill("inu"), "makami"].map((x) => N.fresh(x)), rel: [], yk: {} }, { cls: "haka", deck: ["share"].map((x) => N.fresh(x)), rel: [], yk: {} }], r); let seen = false; for (let t = 0; t < 3; t++) { seen ||= d.sd[0].hand.some((c) => c.id === "makami"); d.set(0, d.sd[0].hand.slice(0, 3).map((c) => c.u)); d.fight(); d.open(); } assert.ok(seen, `種 ${s}`); }
});
test("鬼札: 夜がふけると差がふくらみ、にらみ合いでも必ず終わる", () => { const d = duel(["inu", "inu", "inu", "inu", "inu"], ["kuma", "kuma", "kuma", "kuma", "kuma"]); let n = 0; while (d.over < 0 && n++ < 60) { d.set(0, [d.sd[0].hand[0].u, 0, 0]); d.set(1, [d.sd[1].hand[0].u, 0, 0]); d.fight(); if (d.over < 0) d.open(); } assert.ok(d.over >= 0 && d.turn < 25, `${d.turn}`); });
test("鬼札: 勝負の記録は、画面の計算と同じ答えになり、時間も合う", () => {
  const d = duel(["makami", "shishi", "nezumi", "inu", "kuma"], ["enma", "share", "mukuro", "hinu", "hori"]); d.set(0, d.sd[0].hand.slice(0, 3).map((c) => c.u)); d.set(1, d.sd[1].hand.slice(0, 3).map((c) => c.u)); const pre = N.count(d.ctx(0), d.laid(0)), rec = d.fight(); assert.ok(pre.sum >= rec.C[0].sum); const e = rec.C[0].ev.at(-1); assert.equal(e[4], rec.C[0].f); const T = N.times(rec); assert.ok(T.foul < T.run && T.run < T.clash && T.clash < T.tick && T.tick < T.whole); assert.ok(T.whole < 8); assert.equal(JSON.stringify(JSON.parse(JSON.stringify(rec))), JSON.stringify(rec));
});
test("鬼札: 強化", () => {
  const D = ["inu", "ookami", "makami", "koro", "koro", "ten", "uma"].map((x) => N.fresh(x)); assert.ok(N.perform(["kitae"], D, 0)); assert.equal(D[0].p, 9); assert.equal(N.fit(["utsushi"], D, 2), false, "極は写せない"); assert.ok(N.perform(["utsushi"], D, 0)); assert.equal(D.at(-1).p, 9); D.at(-1).p = 1; assert.equal(D[0].p, 9, "写しは別の札"); assert.ok(N.perform(["horu", "kiba:1"], D, 3)); assert.deepEqual(D[3].s, ["kiba:2"], "同じ特技は数が足される"); assert.deepEqual(N.CARDS.koro.s, ["kiba:1"], "元の表は変わらない"); assert.ok(N.perform(["oni"], D, 1)); assert.equal(D[1].m, "o"); assert.equal(N.fit(["oni"], D, 1), false); assert.ok(N.perform(["suteru"], D, 0)); assert.equal(D.length, 7);
});
const play = (n, seed, bot = true) => { const g = Object.assign(new Oni({ seats: Array.from({ length: n }, () => ({ cpu: true })), seed, goal: 2 }), bot ? brains.oni : {}); let t = 0; while (!g.over && t < 4000) { if (bot) g.drive(0.1); g.tick(0.1); t += 0.1; } return [g, t]; };
test("鬼札: 2〜4人のCPUだけの試合が最後まで進む", () => { for (const n of [2, 3, 4]) for (const s of [1, 2, 3]) { const [g] = play(n, s * 97 + n); assert.ok(g.over, `${n}人 種${s}`); assert.equal(g.over.rank.length, n); assert.equal(g.over.rank[0].i, g.over.win); assert.ok(g.over.decks.every((L) => L.length === 3)); } });
test("鬼札: だれも触らなくても時間で進み、でたらめな入力では壊れない", () => {
  const g = new Oni({ seats: [{}, {}, {}], seed: 5, goal: 1 }), junk = [{ t: "cls", c: "constructor" }, { t: "cls", c: 3 }, { t: "set", l: "x" }, { t: "set", l: [1e9, -1, null] }, { t: "done", l: [{}, [], NaN] }, { t: "again" }, { t: "again", l: [1, 1, 1] }, { t: "take", n: [9, -1, "0"] }, { t: "take" }, { t: "boon", n: 7 }, { t: "boon", n: 0, a: -5 }, { t: "zzz" }]; let t = 0, k = 0; while (!g.over && t < 4000) { g.input(k % 3, junk[(k * 7) % junk.length]); k++; g.tick(0.1); for (let i = 0; i < 3; i++) JSON.stringify(g.frame(i) || 0); t += 0.1; } assert.ok(g.over);
});
test("鬼札: 相手が伏せた札と手札は、勝負まで送られない", () => {
  const g = new Oni({ seats: [{}, {}], seed: 9 }); g.input(0, { t: "cls", c: "kemo" }); g.input(1, { t: "cls", c: "haka" }); for (let k = 0; k < 40 && g.ph !== "duel"; k++) g.tick(0.1); const d = g.duels[0].d; g.input(1, { t: "done", l: d.sd[1].hand.slice(0, 3).map((c) => c.u) }); const v = g.state(0).duel; assert.deepEqual(v.done, [false, true]); assert.equal(v.rec, undefined); assert.equal(v.last, null); const s = JSON.stringify(v); for (const c of d.sd[1].hand) assert.ok(!s.includes(`"u":${c.u},`)); g.input(0, { t: "done", l: [d.sd[0].hand[0].u, 0, 0] }); g.tick(0.1); assert.equal(g.duels[0].ph, "fight"); assert.ok(g.state(0).duel.rec.L[1][0]);
});
test("鬼札: 珍しい札の数は、その番の全員で同じ。2回目のあとは全員が極の札", () => {
  const g = Object.assign(new Oni({ seats: Array.from({ length: 4 }, () => ({ cpu: true })), seed: 31, goal: 3 }), brains.oni); let t = 0, ok = 0, big = 0; while (!g.over && t < 4000) { g.drive(0.1); g.tick(0.1); t += 0.1; g.pl.forEach((p) => { if (p.st === "card") { assert.equal(p.offer.length, 5); assert.equal(new Set(p.offer).size, 5); assert.equal(p.offer.filter((id) => N.CARDS[id].r === "r").length, g.gold ? 3 : 1); ok++; } if (p.st === "boon" && g.n === 2) { assert.ok(p.boon.every((b) => b[0] === "kiwami")); big++; } }); } assert.ok(ok && big);
});
