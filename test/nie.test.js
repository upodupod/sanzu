import test from "node:test";
import assert from "node:assert/strict";
import { Nie } from "../src/nie.js";
import * as brains from "../src/brains.js";
import * as N from "../public/nie-core.js";
const rnd = () => 0.4, duel = (a = [], b = [], ra = [], rb = []) => { const d = new N.Duel([{ cls: "kemo", deck: [], rel: ra }, { cls: "haka", deck: [], rel: rb }], rnd); [a, b].forEach((L, i) => L.forEach((id, k) => { if (id) d.sd[i].lane[k] = d.card(N.fresh(id)); })); return d; };
const hand = (d, i, id) => { const c = d.card(N.fresh(id)); d.sd[i].hand.push(c); return c.u; }, lane = (d, i) => d.sd[i].lane.map((c) => c && `${c.id}${c.a}/${c.h}`);

test("いけにえ: 札・お守り・儀式の表がそろっている", () => {
  for (const c of Object.values(N.CARDS)) { assert.ok(c.name && c.h > 0 && c.b >= 0 && c.b <= 4 && c.s.every((k) => N.SIG[k]), c.id); assert.ok(c.cls === "-" || N.CLASS[c.cls]); }
  for (const k in N.CLASS) { assert.equal(N.START[k].length, 8); assert.ok(N.START[k].every((id) => ["-", k].includes(N.CARDS[id].cls))); assert.equal(N.CARDS[N.CLASS[k].off].r, "o"); }
  const used = new Set(Object.values(N.CARDS).flatMap((c) => c.s)); assert.deepEqual(Object.keys(N.SIG).filter((k) => !used.has(k)), []);
});
test("いけにえ: 血をはらって出す。払いすぎと不足はできない", () => {
  const d = duel(["inu", "karasu"]); const [a, b] = d.sd[0].lane.map((c) => c?.u), m = d.sd[0].hand[0].u, wolf = hand(d, 0, "ookami");
  assert.equal(d.play(0, wolf, 2, [a]), false); assert.equal(d.play(0, wolf, 2, [m, a]), false, "野ねずみだけで血2つぶん"); assert.equal(d.play(0, wolf, 0, [m]), false, "ふさがった場所"); assert.equal(d.play(0, wolf, 0, [a, a]), false, "同じ札を2回");
  assert.equal(d.play(0, wolf, 0, [a, b]), true); assert.deepEqual(lane(d, 0), ["ookami3/3", null, null, null]); assert.equal(d.sd[0].bone, 2);
  assert.equal(d.undo(0), true); assert.equal(d.sd[0].bone, 0); assert.ok(!d.sd[0].hand.some((c) => c.id === "ookami"), "番の始めに戻る");
});
test("いけにえ: 戦いと特技", () => {
  const go = (a, b, ra, rb) => { const d = duel(a, b, ra, rb); d.fight(); return d; }; let d = go(["ookami"], ["inu"]); assert.deepEqual([lane(d, 0)[0], lane(d, 1)[0], d.sd[1].bone], ["ookami3/1", null, 1]);
  d = go(["ookami"], []); assert.equal(d.sd[0].dmg, 3); d = go(["karasu"], ["kame"]); assert.equal(d.sd[0].dmg, 1, "飛ぶ"); d = go(["karasu"], ["fukurou"]); assert.equal(d.sd[0].dmg, 0, "見張り");
  d = go(["hebi"], ["kuma"]); assert.equal(lane(d, 1)[0], null, "毒"); d = go([null, "shika"], ["inu"]); assert.deepEqual([lane(d, 1)[0], d.sd[0].dmg], [null, 3], "両なぐり"); d = go(["itachi"], []); assert.equal(d.sd[0].dmg, 4, "二回");
  d = go(["oni"], ["jizo"]); assert.equal(d.sd[0].dmg, 2, "貫く"); d = go(["dokuro"], ["inu"]); assert.deepEqual([lane(d, 0)[0], lane(d, 1)[0]], ["dokuro1/1", null], "先手"); d = go(["ookami"], ["ningyo"]); assert.equal(lane(d, 0)[0], null, "道連れ"); d = go(["kugi"], ["ookami"]); assert.equal(lane(d, 0)[0], "kugi2/1", "呪い");
  d = go(["musha"], ["ookami"]); assert.equal(lane(d, 0)[0], "musha3/4", "盾"); d = go(["ookami"], ["wara"], [], ["hari"]); assert.equal(lane(d, 0)[0], "ookami3/1", "とげと針山"); d = go(["koro", "tamago"], []); assert.deepEqual(lane(d, 0).slice(0, 2), ["koro2/4", "hamushi1/1"], "育つ・羽化"); d = go(["ookami"], [], [], ["kagami"]); assert.equal(d.sd[0].dmg, 0, "鏡");
  d = duel(["ari", "ari", "hotaru"]); assert.equal(d.atk(0, 1), 4, "群れと号令"); d = duel(["kyon"]); hand(d, 0, "inu"); assert.ok(d.play(0, d.sd[0].hand.at(-1).u, 1, [d.sd[0].lane[0].u])); d.fight(); d.open(); assert.ok(d.sd[0].hand.some((c) => c.id === "kyon"), "蘇り");
});
test("いけにえ: 1回の戦いで決着はつかず、限界は縮んで必ず終わる", () => {
  const d = duel(["ushi", "ushi", "ushi", "ushi"]); d.fight(); assert.deepEqual([d.sd[0].dmg, d.over], [N.CAP, -1]); d.open(); d.fight(); assert.equal(d.over, 0);
  const e = duel(); let n = 0; while (e.over < 0 && n++ < 30) { e.fight(); if (e.over < 0) e.open(); } assert.equal(e.turn, N.LAST); assert.equal(e.limit(), 1);
});
test("いけにえ: 儀式", () => {
  const D = () => ["fukurou", "kuma", "ookami", "ookami", "inu", "inu"].map(N.fresh); let L = D(); assert.ok(N.perform("utsusu", L, 0, 1)); assert.deepEqual([L.length, L[0].id, L[0].s], [5, "kuma", ["tobu", "miha"]]); assert.equal(N.perform("utsusu", D(), 1, 0), false, "特技のない札は渡せない");
  L = D(); assert.ok(N.perform("kasane", L, 2, 3)); assert.deepEqual([L.length, L[2].a, L[2].h], [5, 6, 6]); assert.equal(N.perform("kasane", D(), 1, 2), false); L = D(); N.perform("usui", L, 1); assert.equal(L[1].b, 2); L = D(); N.perform("utsushi", L, 1); assert.equal(L.at(-1).id, "kuma"); L = D(); N.perform("suteru", L, 4, 5); assert.equal(L.length, 5, "5枚より減らない");
});
const play = (n, seed, goal = 3) => { const g = Object.assign(new Nie({ seats: Array.from({ length: n }, () => ({ cpu: true })), seed, goal }), brains.nie); let t = 0; while (!g.over && t < 3000) { g.drive(0.1); g.tick(0.1); for (let i = 0; i < n; i++) g.frame(i); t += 0.1; } return [g, t]; };
test("いけにえ: CPUどうしで最後まで進む", () => { for (const n of [2, 3, 4]) for (const s of [1, 2, 3]) { const [g, t] = play(n, s); assert.ok(g.over, `${n}人 ${s}`); assert.equal(g.pl[g.over.win].wins >= 3, true); assert.ok(g.pl.every((p, i) => i === g.over.win || p.wins < g.pl[g.over.win].wins)); assert.ok(t > 60 && t < 900); assert.equal(g.over.rank.length, n); } });
test("いけにえ: 相手の手札と、この番に出した札は見えない", () => {
  const g = new Nie({ seats: [{}, {}], seed: 5 }); g.input(0, { t: "cls", c: "kemo" }); g.input(1, { t: "cls", c: "mushi" }); g.input(1, { t: "cls", c: "__proto__" }); for (let k = 0; k < 20; k++) g.tick(0.1); const q = g.duels[0], s = q.who.indexOf(0), off = q.d.sd[s].hand.find((c) => c.id === "nezumi");
  assert.equal(q.ph, "plan"); g.input(0, { t: "play", u: off.u, l: 2, o: [] }); const a = g.state(0).duel, b = g.state(1).duel; assert.equal(a.my[2].id, "nezumi"); assert.equal(b.op[2], null); assert.equal(b.hands[1], 5, "出したことも分からない"); assert.ok(b.hand.every((c) => c.id !== "nezumi")); assert.ok(!JSON.stringify(b).includes(`"u":${off.u},`));
  for (const m of [{ t: "play" }, { t: "play", u: off.u, l: 9, o: "x" }, { t: "play", u: -1, l: 0, o: [null, {}] }, { t: "take", n: 0 }, { t: "rite", n: 0 }, { t: "undo" }, {}]) g.input(1, m); g.input(0, { t: "done" }); g.input(0, { t: "undo" }); assert.equal(q.d.sd[s].lane[2].id, "nezumi", "決めたら戻せない"); g.input(1, { t: "done" }); g.tick(0.1); assert.equal(q.ph, "fight"); assert.equal(g.state(1).duel.steps[0].L[s][2].id, "nezumi");
});
test("いけにえ: 伏せた呪いは、自分の札の攻にも出ない", () => {
  const g = new Nie({ seats: [{}, {}], seed: 5 }); g.input(0, { t: "cls", c: "kemo" }); g.input(1, { t: "cls", c: "noroi" }); for (let k = 0; k < 20; k++) g.tick(0.1); const q = g.duels[0], s = q.who.indexOf(0), d = q.d; d.sd[s].lane[1] = d.card(N.fresh("ookami")); d.sd[1 - s].lane[1] = d.card(N.fresh("kugi"));
  assert.equal(g.state(0).duel.my[1].a, 3); assert.equal(g.state(0).duel.op[1], null); assert.equal(g.state(1).duel.op[1], null); assert.equal(d.atk(s, 1), 2); g.input(0, { t: "done" }); g.input(1, { t: "done" }); g.tick(0.1); assert.equal(g.state(0).duel.steps[0].L[s][1].a, 2);
});
test("いけにえ: 触らなくても進み、負けた人は札を2枚もらう", () => {
  const g = new Nie({ seats: [{}, {}], seed: 9, goal: 1 }); let t = 0, got = null; while (!g.over && t < 900) { g.tick(0.1); t += 0.1; } assert.ok(g.over); const h = new Nie({ seats: [{}, {}], seed: 9, goal: 2 }); t = 0; while (!got && t < 900) { h.tick(0.1); t += 0.1; if (h.pl[0].st === "card") got = h.pl.map((p) => p.picks); } assert.deepEqual([...got].sort(), [1, 2]); const w = h.pl[0].won ? 1 : 0, n = h.pl[w].deck.length; h.input(w, { t: "take", n: 0 }); h.input(w, { t: "take", n: 1 }); assert.equal(h.pl[w].deck.length, n + 2); assert.equal(h.pl[w].st, "rite"); h.input(w, { t: "skip" }); h.input(w, { t: "take", n: 2 }); assert.equal(h.pl[w].rel.length, 1); assert.equal(h.pl[w].st, "watch");
});
