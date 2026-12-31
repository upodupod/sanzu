import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { COMMON, CHARM, CLASS, CUP, GROUND, HOME, MARK, KIND, LIGHT, RED, TOP, TRAIT, WILD, bet, bits, classOf, deal, def, echo, facing, gain, player, reach, road, say, sees, worth, yaku } from "../public/oni-core.js";
import { brain, plays, run } from "../public/oni-cpu.js";
import * as F from "../public/feat.js";
import { RULE, brag, daily, dice, open } from "../public/oni-day.js";
import { DEPTH, HELL, LEVEL, STAGE, begin, charms, choose, early, foe, gates, marks, nth, pocket, redo, take } from "../public/oni-trip.js";
import { CAST } from "../public/cast.js";
import { tell } from "../public/oni-story.js";
import { LOOP, SFX } from "../public/audio/table.js";
import { Oni, LIFE } from "../src/oni.js";
import { rng } from "../src/rng.js";

const all = Object.keys(CHARM), up = (r, L) => Object.fromEntries(L.filter((c) => CHARM[c].v).map((c) => [c, 1 + Math.floor(r() * TOP)])); // up: 持っているお守りのレベルをばらばらにする
const G2 = (a = [], b = [], life = 60) => ({ turn: 0, mult: 1, field: [], deck: [], p: [player("a", life, a), player("b", life, b)] }), has = (p, L) => ((p.cap = L), yaku(p)), of = (y, k) => y.L.find((q) => q.k === k)?.pts;
// 決まった手だけで1局を進める。koi: こいこいするか
const play = (G, r, koi = () => false, on = () => {}) => { const g = deal(G, r); let a = g.next(); while (!a.done) { const q = a.value; if (q.ask === "play") { const b = plays(G, q.i)[0]; G.want = b.f; a = g.next(b.c); } else if (q.ask === "pick") a = g.next(q.h[0]); else if (q.ask) a = g.next(koi(q)); else { on(q); a = g.next(); } } return G; };

test("鬼札: 役の点が決まりどおり", () => {
  const p = player("oni", 60); assert.equal(KIND.length, 48); assert.equal(LIGHT.length, 5);
  assert.equal(of(has(p, [0, 8, 28]), "sanko"), 6); assert.equal(of(has(p, [0, 8, 40]), "sanko"), undefined, "雨は三光に入らない"); assert.equal(of(has(p, [0, 8, 28, 40]), "ame"), 8); assert.equal(of(has(p, [0, 8, 28, 44]), "shiko"), 10); assert.equal(of(has(p, [0, 8, 28, 40, 44]), "goko"), 15);
  assert.equal(of(has(p, [8, 32]), "sake8"), 5); assert.equal(of(has(p, [28, 32]), "sake28"), 5); assert.equal(of(has(p, [1, 5, 9]), "aka"), 6); assert.equal(of(has(p, [21, 33, 37]), "ao"), 6); assert.equal(of(has(p, [20, 24, 36]), "isc"), 6);
  const by = (k, n) => Array.from({ length: 48 }, (_, c) => c).filter((c) => bits(c, p) & k).slice(0, n); for (const [k, id, n] of [[1, "kasu", 10], [2, "tan", 5], [4, "tane", 5]]) { assert.equal(of(has(p, by(k, n - 1)), id), undefined); assert.equal(of(has(p, by(k, n)), id), 1); assert.equal(of(has(p, by(k, n + 1)), id), 2); }
});

test("鬼札: 進みぐあいの表示が、実際の役とそろっている", () => {
  const r = rng(5); for (let n = 0; n < 400; n++) { const ch = all.filter(() => r() < 0.12), G = G2(ch); G.p[0].lv = up(r, ch); const d = Array.from({ length: 48 }, (_, c) => c).sort(() => r() - 0.5), k = 4 + Math.floor(r() * 16); G.p[0].cap = d.slice(0, k); G.p[1].cap = d.slice(k, k + 8); const L = new Map(yaku(G.p[0]).L.map((y) => [y.k, y.pts])), lit = ["ame", "shiko", "sanko"]; for (const q of road(G, 0)) { if (q.left === 0 && !lit.includes(q.k)) assert.ok(L.has(q.k), q.k + " " + ch); if (q.done && !["tane", "tan", "kasu"].includes(q.k)) assert.equal(q.pts, L.get(q.k), q.n + "の点 " + ch); } }
});

test("鬼札: お守りと札効果の説明が短く、読点を使わず、数字がレベルで伸びる", () => {
  assert.equal(all.length, 85); for (const [k, c] of Object.entries(CHARM)) { assert.ok(c.t.length <= 34, c.t); assert.ok(!c.t.includes("、"), c.t); assert.ok(c.k ? CLASS[c.k] : COMMON.includes(c.f), c.n); assert.equal(c.t.includes("#"), !!c.v, c.n + " レベルのあるものだけ # がある"); assert.ok(!say(k, 2).includes("#")); if (c.v) for (const n of [1, 2, 3]) assert.ok(say(k, n).includes(String(c.v * n)), say(k, n)); } for (const m of Object.values(MARK)) { assert.ok(!m.t.includes("、")); assert.ok(m.s.length <= 5, m.s); assert.ok(["取った時", "上がり", "数え方"].includes(m.w)); } for (const c of Object.values(CHARM)) if (c.r === 3) assert.ok(!c.v, c.n + " 極にレベルはない");
  for (const c of Object.values(CHARM)) if (c.b) { assert.ok(c.r > 1 && c.b.length <= 16 && !c.b.includes("、"), c.b); } const top = Object.values(CHARM).filter((c) => c.r === 3); assert.ok(top.some((c) => c.b) && top.some((c) => !c.b));
  assert.deepEqual(Object.keys(TRAIT).sort(), Object.keys(CAST).sort()); for (const [k, q] of Object.entries(TRAIT)) { assert.equal(q.n, CAST[k].name); assert.ok(q.t.length <= 18 && !q.t.includes("、"), q.t); }
  assert.equal(facing("相手のこいこいで自分の倍率+2", 1), "自分のこいこいで相手の倍率+2"); assert.equal(facing(CHARM.ana.t, 0), CHARM.ana.t);
});

test("鬼札: 罠のお守りが、相手の動きで効く", () => {
  const count = (b, koi) => { let hit = 0, n = 0, wrong = 0; for (let s = 1; s <= 60; s++) { const G = G2([], b, 999); play(G, rng(s), koi, (q) => { if (q.t === "zap" && q.fx.some((f) => b.includes(f.c))) { hit++; n += q.n; if (q.i !== 1 && q.by !== b[0]) wrong++; } }); } return [hit, n, wrong]; };
  const [a, x] = count(["ana"], (q) => q.i === 0); assert.ok(a > 10); assert.equal(x, a * 6); const [b, y] = count(["dokuhai"]); assert.ok(b > 10); assert.equal(y, b * 5); const [c, z] = count(["shichu"]); assert.ok(c > 20 && z >= c * 2); const [d] = count(["kagami"]); assert.ok(d > 10);
  let live = 0; for (let s = 1; s <= 80; s++) { const G = G2([], ["migawari"], 1); play(G, rng(s), () => false, () => {}); if (G.over.win === 0) { assert.equal(G.p[1].ch.has("migawari"), false); assert.ok(G.p[1].life > 0 && G.p[1].life <= 10); live++; } } assert.ok(live > 10, "身代わりで1度だけ残る");
});

test("鬼札: 効いたお守りの知らせが、持っているものとそろっている", () => {
  const seen = new Set(), M = [brain(0.9, 6, 1), brain(0.9, 6, 1)]; for (let s = 1; s <= 240; s++) { const r = rng(s * 7), own = [0, 1].map(() => all.filter(() => r() < 0.3)), G = G2(own[0], own[1], 200); G.p.forEach((p, i) => (p.lv = up(r, own[i]))); for (const p of G.p) for (let k = 0; k < 9; k++) p.mk[Math.floor(r() * 48)] = ["haku", "rai", "nijo"][k % 3]; if (s % 2) for (const p of G.p) p.life = 90; if (s % 3 === 0) G.p[0].sore = 1; const g = deal(G, r); let a = g.next(); while (!a.done) { const q = a.value; if (q.ask) { a = g.next(M[q.i](G, q, r)); continue; } for (const f of q.fx || []) if (f.c) { assert.ok(own[f.i].includes(f.c), f.c); assert.ok(f.v, f.c + " の結果の文"); seen.add(f.c); } if (q.t === "agari") for (const [, , k] of [...q.w.plus, ...q.w.xs]) if (CHARM[k]) { assert.ok(own[q.i].includes(k)); seen.add(k); } a = g.next(); } }
  const quiet = ["nozoki", "senri"], miss = all.filter((c) => !seen.has(c) && !quiet.includes(c)); assert.deepEqual(miss, [], "何も知らせないお守り");
});

test("鬼札: 2人の対戦が最後まで決着し、伏せたお守りと手札が相手に届かない", () => {
  const wins = [0, 0]; for (let s = 1; s <= 24; s++) {
    const len = s % 3, g = new Oni({ seats: [{ cpu: true }, { cpu: true }], seed: s * 71, len }); assert.equal(g.max, LIFE[len]); g.meet(); let n = 0; const up = [new Set(), new Set()];
    while (!g.over && n++ < 4000) { g.drive(0.1); g.tick(0.1); for (const i of [0, 1]) { const f = g.frame(i); if (!f) continue; assert.ok(JSON.stringify(f).length < 20000); for (const q of f.q) {
      for (const x of q.fx || []) { if (x.i === 1) assert.ok(!x.me, "本人だけの知らせ"); if (x.i === 1 && x.c) up[i].add(x.c); } if (q.t === "agari" && q.i === 1) for (const [, , k] of [...q.w.plus, ...q.w.xs]) if (CHARM[k]) up[i].add(k); for (const [c] of (q.t === "agari" && q.i === 1 && q.w.by) || []) assert.ok(up[i].has(c), "まだ表になっていない " + c);
      if (q.kit) for (const c of q.kit.ch[1]) assert.ok(up[i].has(c), "伏せたお守り " + c); if (q.t === "yaku" && q.i === 1) assert.deepEqual(Object.keys(q.w).sort(), ["L", "sum"]); if (q.v) { assert.ok(!q.v.o || g.G.p[i].ch.has("nozoki")); assert.ok(q.v.top === undefined || g.G.p[i].ch.has("senri")); } if (q.t === "ask" && q.i) assert.ok(!("c" in q) && !("h" in q) && !("w" in q)); } } }
    assert.ok(g.over, "終わらない"); wins[g.over.win]++; assert.equal(g.over.rank[0].i, g.over.win); assert.equal(g.over.stats.length, 3);
  } assert.ok(Math.min(...wins) >= 5, wins.join("-"));
});

test("鬼札: 変な入力を受けつけない。つなぎ直しても続きから", () => {
  const g = new Oni({ seats: [{}, {}], seed: 9 }), bad = [{ t: "a", v: 3, n: 0 }, { t: "lead", id: "x" }, { t: "lead", id: "__proto__" }, { t: "got", c: ["kiba"], m: 0 }, { t: "a" }, { t: "yell", n: 99 }, { t: "give" }]; for (const m of bad) g.input(0, m); assert.equal(g.ph, "lead"); assert.equal(g.over, null);
  g.input(0, { t: "lead", id: "oni" }); assert.equal(g.ph, "lead"); assert.deepEqual(g.intro(0).set, [true, false]); g.input(1, { t: "lead", id: "oni" }); assert.equal(g.ph, "gift");
  const T = g.intro(0).gift, [A, B] = T.ch, no = all.find((c) => !T.ch.flat().includes(c)); assert.equal(T.n, 3); assert.equal(A.length, 5); for (const c of [[A[0], A[1], no], [A[0], A[0], A[1]], A.slice(0, 2), A.slice(0, 4), [A[0], A[1], B[0]], [], "abc", null, 3, { length: 3 }, [[A[0]], A[1], A[2]], A[0], undefined]) { g.input(0, { t: "got", c, m: 0 }); assert.ok(!g.intro(0).gift.done, "受けつけてはいけない " + JSON.stringify(c)); }
  const want = [B[4], B[0], B[2]]; g.input(0, { t: "got", c: want, m: 0 }); assert.ok(g.intro(0).gift.done); g.input(0, { t: "got", c: A.slice(0, 3), m: 0 }); g.input(1, { t: "got", c: g.intro(1).gift.ch[0].slice(0, 3), m: 0 }); assert.equal(g.ph, "play"); assert.deepEqual([...g.G.p[0].ch], want); assert.ok(want.every((c) => g.G.p[0].lv[c] === 1));
  const i = g.ask.i, foe = 1 - i, hand = [...g.G.p[i].hand], n = g.n; g.input(foe, { t: "a", n, v: g.G.p[foe].hand[0] }); g.input(i, { t: "a", n, v: g.G.p[foe].hand[0] }); g.input(i, { t: "a", n: n - 1, v: hand[0] }); g.input(i, { t: "a", n, v: "0" }); assert.equal(g.n, n); assert.deepEqual(g.G.p[i].hand, hand);
  const a = g.intro(i), b = g.intro(foe); assert.equal(a.ask.i, 0); assert.equal(b.ask.i, 1); assert.deepEqual(a.v.h, hand); assert.equal(b.v.p[1].n, hand.length); assert.ok(b.v.o === undefined || g.G.p[foe].ch.has("nozoki"));
  g.input(i, { t: "a", n, v: hand[0], f: 999 }); assert.ok(g.n > n && !g.G.p[i].hand.includes(hand[0])); g.input(foe, { t: "give" }); assert.equal(g.over.win, i); assert.ok(g.over.give);
});

test("鬼札: 放っておいても時間で進む", () => { const g = new Oni({ seats: [{}, {}], seed: 4, len: 0 }); let n = 0; while (!g.over && n++ < 40000) g.tick(1); assert.ok(g.over); assert.ok(g.deals >= 1); });

test("鬼札: 6人抜きが最後まで続けられる", () => {
  for (const lv of Object.keys(LEVEL)) for (let s = 1; s <= 4; s++) {
    const r = rng(s * 13), T = begin("kumo", lv), me = brain(0.9, 6, 1); for (; T.s < STAGE.length; T.s++) { const L = T.s ? gates(T, r) : [foe("tanu", 0, lv, r)]; assert.ok(L.length); for (const F of L) { assert.ok(CAST[F.id] && F.id !== T.me); assert.equal(new Set(F.ch).size, STAGE[T.s].n); for (const c in F.lv) assert.ok(CHARM[c].v && F.lv[c] <= TOP); } const F = L[0]; T.met.push(F.id);
      const G = { turn: 0, mult: 1, field: [], deck: [], p: [player(T.me, 999, T.ch, T.mk, T.lv, T.g), player(F.id, F.life, F.ch, F.mk || {}, F.lv)] }; let n = 0; while (G.p[1].life && n++ < 200) run(G, r, [me, brain(F.sk, 6, F.bo)]); assert.equal(G.p[1].life, 0, `${T.s + 1}人目`); T.ch = [...G.p[0].ch]; T.g = G.p[0].g; if (T.s < 5) { const c = charms(T, r, F.ch); assert.equal(new Set(c).size, 5); const L = choose(T, c, r); assert.equal(new Set(L).size, take(T)); pocket(T, L); assert.ok(L.every((q) => T.ch.includes(q))); assert.equal(new Set(T.ch).size, T.ch.length); const m = marks(T, r); assert.equal(m.length, 3); for (const c of m[0].C) T.mk[c] = m[0].k; } } }
});

test("鬼札: 今日の6人抜き。同じ日は同じ相手と同じお守り、違う日は違う組み合わせ", () => {
  const seen = new Set(), days = Array.from({ length: 104 }, (_, i) => { const d = new Date(Date.UTC(2027, 0, 1 + i)); return d.getUTCFullYear() * 1e4 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate(); });
  for (const d of days) { const q = daily(d); assert.ok(CAST[q.me] && RULE[q.k]); seen.add(q.me + q.k); const go = () => { const T = open(d); return JSON.stringify([T, gates(T, dice(d, 0, 53)), charms(T, dice(d, 0, 51))]); }; assert.equal(go(), go()); const T = open(d), L = charms(T, dice(d, 0, 51)); assert.equal(new Set(L).size, L.length); assert.ok(L.length >= take(T) && T.life > 0 && T.life <= T.max); for (const F of gates(T, dice(d, 0, 53))) assert.equal(F.ch.length, STAGE[0].n + (RULE[q.k].set.foe || 0)); }
  assert.equal(seen.size, 104); assert.match(brag(open(days[0]), 4, 9, "https://x"), /1\/1\n.+\n●●●●○○ 4人抜き\nhttps/);
});
test("実績: 条件を見わける。同じ物は1回だけ。札の裏は対応する実績でもらえる", () => {
  const box = {}; globalThis.localStorage = { getItem: (k) => box[k] ?? null, setItem: (k, v) => (box[k] = String(v)) }; const heard = []; F.onfeat((q) => heard.push(q.n));
  const w = (ks, dmg = 5) => ({ L: ks.map((k) => ({ k, n: k, pts: 1, ids: [] })), dmg }); assert.deepEqual(F.agari({ w: w(["kasu"]) }), ["hatsu"]); assert.deepEqual(F.agari({ w: w(["goko", "aka", "ao", "isc"], 130), koi: 3, left: 5 }), ["hatsu", "isc", "nitan", "goko", "yon", "koi3", "haya", "d50", "d120"]);
  assert.deepEqual(F.win({ life: 3, max: 60, ch: new Set(["a"]), lv: { a: TOP } }, TOP), ["kiri", "lv"]); assert.deepEqual(F.trip(2, { oni: 1 }), ["n1", "n2", "n3"]);
  assert.deepEqual(F.total({ oni: { w: 6, b: 3, x: 21 }, nue: { w: 4, b: 1, x: 9 } }), ["t1", "t10", "t3", "top"]); assert.equal(F.has("nami"), false); assert.equal(F.worn(), "oni"); F.wear("nami"); assert.equal(F.worn(), "oni");
  assert.deepEqual(F.hit("hi", "hatsu", false, ["hi"]), ["hi", "hatsu"]); assert.deepEqual(F.hit("hi"), []); assert.equal(F.has("nami"), true); F.wear("nami"); assert.equal(F.worn(), "nami"); F.hit(Object.keys(F.FEAT)); assert.equal(F.has("kiwami"), true); assert.ok(heard.includes("実績20個")); assert.equal(heard.length, Object.keys(F.FEAT).length + 1); delete globalThis.localStorage;
});
test("鬼札: 画面が指で拡大されない。文に無駄な読点が無い", () => {
  const read = (f) => readFileSync(new URL("../public/" + f, import.meta.url), "utf8"), css = read("oni.css"); assert.ok(!/touch-action:(manipulation|auto)/.test(css)); assert.ok(read("app.js").includes('"#play,#oni"'));
  for (const f of ["oni-play.js", "oni-sheets.js", "oni-table.js", "oni-fx.js", "oni-assist.js", "oni-trip.js", "oni-day.js"]) for (const line of read(f).split("\n")) for (const [q] of line.replace(/(^|[;{ ])\/\/ .*$/, "").matchAll(/["`>][^"`<>]*、[^"`<>]*["`<]/g)) assert.fail(f + ": " + q);
});


test("鬼札: 上の役に含まれた役は、あと0枚として出さない", async () => {
  const { near } = await import("../public/oni-assist.js"), G = G2(); G.p[0].cap = [0, 8, 28, 40];
  assert.ok(road(G, 0).some((q) => q.k === "sanko" && !q.done && q.left === 0)); assert.ok(near(G, 0, 9).every((q) => q.left > 0)); assert.ok(near(G, 0, 9).some((q) => q.k === "goko"));
});

test("鬼札: 札やお守りやレベルが増えて点の下がることがない", () => {
  const r = rng(12), kinds = Object.keys(MARK); for (let n = 0; n < 12000; n++) {
    const mk = {}; for (let k = 0; k < 3; k++) { const c = Math.floor(r() * 48), m = kinds[Math.floor(r() * kinds.length)]; if (MARK[m].ok(c)) mk[c] = m; } const ch = all.filter(() => r() < 0.12), G = G2(ch), p = G.p[0]; p.lv = up(r, ch); const d = Array.from({ length: 48 }, (_, c) => c).sort(() => r() - 0.5), k = 2 + Math.floor(r() * 20); p.mk = mk; p.cap = d.slice(0, k); const a = worth(G, 0); p.cap = d.slice(0, k + 1); const b = worth(G, 0); assert.ok(b.sum >= a.sum && b.dmg >= a.dmg, [...p.ch, "札", d[k]].join());
    const c = all[Math.floor(r() * all.length)]; gain(p, c); const e = worth(G, 0); assert.ok(CHARM[c].b || e.sum >= b.sum && e.dmg >= b.dmg, c);
  }
  const q = player("oni", 60, ["obi"]); assert.equal(of(has(q, RED), "aka"), 6); const G = G2(["obi"]); G.p[0].cap = [1, 5]; assert.equal(road(G, 0).find((y) => y.k === "aka").left, 1);
});

test("鬼札: 最初の手札の約束がどちらの席でも守られる。取り合いは半々", () => {
  const r = rng(3); for (const [k, f, n] of [["oni", (c) => c === WILD, 1], ["joren", (c) => c === CUP, 1], ["iwato", (c) => KIND[c] === 8, 2]]) for (const own of [[1, 0], [0, 1], [1, 1]]) {
    const got = [0, 0]; for (let s = 0; s < 600; s++) { const G = G2(...own.map((o) => (o ? [k] : []))), e = deal(G, r).next().value; assert.deepEqual(G.p.map((p) => p.hand.length), [8, 8]); G.p.forEach((p, i) => { if (!own[i]) return; const ok = p.hand.filter(f).length >= n; got[i] += ok; assert.equal(e.fx.find((x) => x.i === i && x.c === k && !x.b).v !== "取り合いで負けた", ok); }); }
    if (own[0] && own[1] && k !== "iwato") assert.ok(got[0] + got[1] === 600 && Math.min(...got) > 240, k + got); else own.forEach((o, i) => o && assert.equal(got[i], 600, k + i));
  }
});

test("鬼札: 上がる前に見せる相手の命と実際の結果が同じ", () => {
  let n = 0; for (let s = 1; s <= 200; s++) { const G = G2([], [["yaku"], ["tsuna"], ["migawari"], ["yaku", "migawari"]][s % 4], 12); let e; play(G, rng(s), (q) => { const z = reach(G, q.i, q.w.dmg), go = s % 4 === 1 && q.i === 1; e = go ? null : [q.i, z.d, z.life]; return go; }, (q) => { if (q.t === "agari" && e) { assert.deepEqual([q.i, q.d, G.p[1 - q.i].life], e); n++; } }); } assert.ok(n > 100);
});

test("鬼札: 札効果の番号に変なものが来ても落ちない。選びかけのお守りは時間切れでも残る", () => {
  const g = new Oni({ seats: [{}, {}], seed: 6 }); for (const i of [0, 1]) g.input(i, { t: "lead", id: "oni" }); g.offer(0); const T = g.intro(1).gift, c = T.ch[0].slice(1, 4); assert.ok(T.mk); for (const m of ["length", "map", "constructor", -1, 1.5, 99, null, {}, undefined]) { g.input(1, { t: "got", c, m }); assert.equal(g.gift[1].got, null); }
  g.tick(g.due); assert.ok(c.every((q) => g.G.p[1].ch.has(q))); assert.equal(g.ph, "play");
});

test("鬼札: 呪い鏡は減った命の3割。枯れ木の針はカス同士の時だけ", () => {
  let n = 0; for (let s = 1; s <= 120; s++) { const G = G2([], s % 2 ? ["kagami"] : ["kagami", "migawari"], s % 2 ? 60 : 14), was = [0, 0]; let hit = null; play(G, rng(s), () => false, (q) => { if (q.t === "agari" && q.i === 0) hit = was[1] - G.p[1].life; if (q.t === "zap" && q.by === "kagami") { assert.equal(q.n, Math.ceil(hit * 0.3)); n++; } was[1] = G.p[1].life; }); } assert.ok(n > 30);
  let k = 0; for (let s = 1; s <= 40; s++) { let L = []; play(G2(["kareki"], [], 999), rng(s), () => false, (q) => { if (q.t === "take") L = q.L; if (q.t === "zap" && q.by === "kareki") { k++; assert.equal(q.n, 1); assert.ok(L.filter((c) => KIND[c] === 1).length > 1); } }); } assert.ok(k > 20);
});

test("鬼札: 一度に減る命は最大でも半分まで。6人抜きの相手には上限なし", () => {
  const at = (d, o = {}, ch = []) => { const G = G2([], ch); Object.assign(G.p[1], { life: 60, max: 60, ...o }); return reach(G, 0, d); };
  assert.deepEqual([at(100).d, at(100).over, at(100).life], [30, 70, 30]); assert.equal(at(30).over, 0); assert.equal(at(100, { max: 61, life: 61 }).d, 31); assert.equal(at(100, { life: 20 }).life, 0); assert.equal(at(100, { free: true }).d, 100); assert.equal(at(50, {}, ["niou"]).d, 25); assert.equal(at(100, {}, ["niou"]).d, 30);
  // 実際の1局でも、上がりとそれ以外のどちらも1回で半分より多くは減らない
  let big = 0; for (let s = 1; s <= 60; s++) { const G = G2(["mie", "abura", "goko", "shuzumi", "tsukai", "gomi", "chohatsu"], []); G.p[0].lv = { goko: 3, shuzumi: 3, tsukai: 3, chohatsu: 3 }; const was = []; play(G, rng(s), (q) => q.i === 0 && G.mult < 3, (q) => { if (was.length && ["agari", "zap"].includes(q.t)) { assert.ok(was[1] - G.p[1].life <= 30); if (was[1] - G.p[1].life === 30) big++; } was[0] = G.p[0].life; was[1] = G.p[1].life; }); } assert.ok(big > 3, String(big));
});

test("鬼札: 時間切れで勝手にこいこいしない", () => { const g = new Oni({ seats: [{}, {}], seed: 8, len: 0 }); let koi = 0, n = 0; while (!g.over && n++ < 9000) { const q = g.ask, was = g.ph === "play" && q?.ask === "koi"; g.t = g.due; g.tick(0); if (was) { koi++; assert.ok(g.over || g.ph === "gift"); } } assert.ok(koi > 0 && g.tally.every((t) => t.koi === 0)); });

// id と お守りを決めて、出来事を集めながら1局
const log = (id, a = [], b = [], { life = 60, max = 99, seed = 1, koi, mk, lv } = {}) => { const G = G2(a, b, life); G.p[0].id = id; if (lv) G.p[0].lv = lv; for (const p of G.p) p.max = max; if (mk) G.p[0].mk = mk; const E = []; play(G, rng(seed), koi, (q) => E.push({ ...q, d: G.deck.length, life: G.p.map((p) => p.life), hands: G.p.map((p) => p.hand.length), top: sees(G, 0), pts: worth(G, 0) })); return [G, E]; };

test("鬼札: 呼び水は手札から取った時も山札をもう1枚", () => {
  const all = Object.fromEntries(Array.from({ length: 48 }, (_, c) => [c, "yobi"])); let n = 0; for (let s = 1; s <= 30; s++) { const [, E] = log("a", [], [], { seed: s, mk: all }), i = E.findIndex((q) => q.t === "turn" && q.i === 0), T = E.slice(i, E.findIndex((q, k) => k > i && q.t === "turn")), y = T.filter((q) => q.t === "yobi").length, d = T.filter((q) => q.t === "draw").length; if (T.some((q) => q.t === "yaku")) continue; assert.equal(d, 1 + y); n += T.findIndex((q) => q.t === "yobi") < T.findIndex((q) => q.t === "draw") && y ? 1 : 0; } assert.ok(n > 10);
});

test("鬼札: お守りの代償", () => {
  for (const [c, n] of [["obi", 1], ["ushi", 6], ["iwato", 1], ["sumizome", 6], ["joren", 2]]) { let [, E] = log("a", [c]); assert.equal(E[0].life[0], 60 - n); assert.ok(E[0].fx.some((f) => f.c === c && f.b)); [, E] = log("a", [c], [], { life: 2 }); assert.equal(E[0].life[0], Math.max(1, 2 - n)); [, E] = log("a", [c, "onsen"], [], { max: 60 }); assert.equal(E[0].life[0], Math.min(60, 62 - n)); }
  assert.equal(log("a", ["mangetsu"])[1][0].hands[0], 7); assert.equal(log("a", ["mangetsu", "futokoro"])[1][0].hands[0], 8);
  const hit = (ch, d, id = "b") => { const G = G2([], ch); G.p[1].id = id; return reach(G, 0, d).d; }; assert.equal(hit(["joren"], 10), 10); assert.equal(hit(["yaku"], 10), 7); assert.equal(hit(["niou"], 11), 6); assert.equal(hit(["yaku"], 2), 1); assert.equal(hit([], 10, "mukuro"), 9); assert.equal(hit([], 1, "mukuro"), 1); assert.equal(hit(["yaku"], 0), 0);
  const G = G2(["niou"]); G.p[0].cap = RED; assert.equal(worth(G, 0).pts, 4); G.p[0].cap = Array.from({ length: 48 }, (_, c) => c).filter((c) => KIND[c] === 1).slice(0, 10); assert.equal(worth(G, 0).pts, 1);
  const [, E] = log("a", ["abura"], [], { koi: (q) => q.i === 0, seed: 3 }), k = E.findIndex((q) => q.t === "koi" && q.i === 0); assert.ok(k > 0); assert.equal(E[k].life[0], 58); assert.ok(E[k].fx.some((f) => f.b));
});

test("鬼札: リーダー13人の持ち味", () => {
  const runs = (id, o = {}, f) => { let n = 0; for (let s = 1; s <= 60; s++) { const [G, E] = log(id, [], [], { seed: s, ...o }); n += f(G, E) || 0; } return n; }, me = (q, k) => (q.fx || []).some((f) => f.i === 0 && f.l === k), turn = (E, k) => E.slice(0, k + 1).filter((q) => q.t === "play" && q.i === 0).length;
  assert.equal(log("kapa")[1][0].life[0], 61); assert.equal(log("kapa", [], [], { max: 60 })[1][0].life[0], 60); assert.deepEqual(log("kumo")[1][0].life, [60, 58]); assert.equal(log("kumo", [], [], { life: 2 })[1][0].life[1], 1);
  // 鞍馬: 最初の番だけ。場に残らず山札の底へ。山札の枚数は変わらない
  assert.ok(runs("tengu", {}, (G, E) => { let n = 0; E.forEach((q, k) => { if (q.t === "blow") { n++; assert.equal(q.i, 0); assert.equal(turn(E, k), 1); assert.equal(E[k - 1].t, "draw"); assert.equal(q.d, E[k - 1].d + 1); } if (q.t === "draw" && q.i === 0 && turn(E, k) === 1) assert.notEqual(E[k + 1].t, "lay"); }); return n; }) > 10);
  assert.ok(runs("tanu", { life: 40 }, (G, E) => { let n = 0; E.forEach((q, k) => { if (me(q, "@tanu")) { n++; assert.equal(E[k - 1].t, "lay"); assert.equal(E[k - 2].t, "play"); assert.equal(q.life[0], E[k - 1].life[0] + 1); } }); return n; }) > 40);
  assert.ok(runs("kubi", {}, (G, E) => { const L = E.filter((q) => me(q, "@kubi")); assert.ok(L.length < 2); if (!L.length) return 0; assert.equal(L[0].hands[0], 3); return 1; }) > 20);
  assert.ok(runs("nue", { life: 999 }, (G, E) => { let n = 0; E.forEach((q, k) => { if (q.by === "@nue") { n++; const T = E.slice(0, k).findLast((x) => x.t === "take"); assert.equal(q.n, 1); assert.ok(T.L.slice(1).some((c) => KIND[c] === 1)); assert.equal(E.slice(0, k).findLast((x) => x.t === "draw" || x.t === "play").t, "draw"); } }); return n; }) > 40);
  assert.ok(runs("hebi", {}, (G, E) => { const k = E.findIndex((q) => q.t === "agari" && q.i === 1); if (k < 0) return 0; assert.equal(E[k + 1].by, "@hebi"); assert.equal(E[k].life[1] - E[k + 1].life[1], 3); assert.equal(G.over.win, 1); return 1; }) > 10);
  const w = (id, cap, koi = 0, mk = {}) => { const G = G2(); Object.assign(G.p[0], { id, cap, koi, mk }); return worth(G, 0).pts; }; assert.equal(w("oni", RED, 1), 8); assert.equal(w("oni:1", RED), 8); assert.equal(w("nue", RED), 6); assert.equal(w("nue", RED, 0, { [RED[0]]: "haku" }), 9); assert.equal(w("kaji", RED, 0, { [RED[0]]: "haku" }), 10);
  // だたら: 雷・薬・金箔だけ1つ大きい。書いてある数字も合わせる
  const all = (m) => Object.fromEntries(Array.from({ length: 48 }, (_, c) => [c, m])), num = (id, m, t) => new Set(log(id, [], [], { mk: all(m), life: 500, max: 999, koi: () => true })[1].filter((q) => q.t === t && q.i === 0).map((q) => q.n)); assert.deepEqual([...num("kaji", "rai", "zap")], [4]); assert.deepEqual([...num("a", "rai", "zap")], [3]); assert.deepEqual([...num("kaji", "yakuso", "heal")], [4]); assert.deepEqual([...num("a", "yakuso", "heal")], [3]);
  assert.deepEqual(["rai", "yakuso", "haku", "bai", "nijo"].map((k) => def(k, "kaji:1").s), ["相手に4", "命+4", "+4文", "倍率+1", "2枚分"]); assert.equal(def("rai", "oni").t, "取るたび相手に3");
  const z = (id, ch) => { const L = []; for (let s = 1; s <= 40; s++) { const G = G2(ch, id === "mino" ? ["mino"] : [], 999); G.p[1].id = id; play(G, rng(s), (q) => q.i === 1, (q) => q.t === "zap" && L.push(q.n)); } return [...new Set(L)]; }; assert.deepEqual(z("biwa", ["ana"]), [5]); assert.deepEqual(z("b", ["ana"]), [6]); assert.deepEqual(z("mino", ["ana"]), [3]); assert.deepEqual(z("biwa", ["kareki"]), [1]);
  // 玉藻は引き直しがどちらも2回、百目は1つ多い6つ
  const g = new Oni({ seats: [{}, {}], seed: 21 }); g.input(0, { t: "lead", id: "kitsune" }); g.input(1, { t: "lead", id: "moku" }); assert.deepEqual([0, 1].map((i) => g.intro(i).gift.ch.map((L) => L.length)), [[5, 5, 5], [6, 6]]); assert.equal(new Set(g.intro(1).gift.ch.flat()).size, 12);
  g.gift = null; g.offer(0); assert.deepEqual([0, 1].map((i) => g.intro(i).gift.mk.length), [3, 2]);
});

test("鬼札: 札効果は勝った側も負けた側も毎局もらえる", () => {
  const g = new Oni({ seats: [{}, {}], seed: 9 }); for (const i of [0, 1]) g.input(i, { t: "lead", id: "oni" }); assert.ok([0, 1].every((i) => !g.intro(i).gift.mk)); g.offer(0); for (const i of [0, 1]) { const T = g.intro(i).gift; assert.equal(T.mk[0].length, 3); g.input(i, { t: "got", c: T.ch[0].slice(0, T.n), m: 1 }); } for (const p of g.G.p) assert.ok(Object.keys(p.mk).length > 0);
});

test("鬼札: 篝火は手札で光を取った時だけ。めくった札の光では続かない", () => {
  for (let s = 1; s <= 60; s++) { const [, E] = log("a", ["kagari"], [], { seed: s, lv: { kagari: 3 } }); let from = "", y = 0; for (const q of E) { if (q.t === "turn") y = 0; if (q.t === "play" || q.t === "draw") from = q.t; if (q.t === "yobi") { assert.equal(from, "play"); assert.equal(++y, 1); assert.match(q.fx[0].v, /3枚/); } } }
  let n = 0;
  for (let s = 1; s <= 60; s++) { const [, E] = log("a", ["kagari"], [], { seed: s }); E.forEach((q, k) => { if (q.t === "yobi") { n++; assert.equal(q.i, 0); assert.ok(E.slice(0, k).findLast((x) => x.t === "take").L.some((c) => KIND[c] === 8)); } }); } assert.ok(n > 20);
});

test("鬼札: 13人が6クラスに分かれ、専用は12ずつ。レベルのないものが5つ", () => {
  assert.deepEqual([...new Set(Object.keys(TRAIT).map(classOf))].sort(), Object.keys(CLASS).sort()); assert.equal(classOf("oni:1"), classOf("oni"));
  for (const k of Object.keys(CLASS)) { const L = Object.values(CHARM).filter((c) => c.k === k); if (k === "igyo") { assert.equal(L.length, 0); continue; } assert.equal(L.length, 12); assert.equal(L.filter((c) => !c.v).length, 5, k); assert.ok(L.some((c) => c.r === 3) && L.filter((c) => c.r === 1).length > 1); }
  const C = Object.values(CHARM).filter((c) => !c.k); assert.equal(C.length, 25); assert.equal(C.filter((c) => !c.v).length, 9);
});

test("鬼札: 同じお守りを取るとレベルが上がり、数字が2倍3倍。レベル3で止まる", () => {
  const p = player("a", 60); assert.equal(gain(p, "shuzumi"), 1); p.cap = RED; const G = { ...G2(), p: [p, player("b", 60)] }; assert.equal(worth(G, 0).pts, 9); gain(p, "shuzumi"); assert.equal(worth(G, 0).pts, 12); gain(p, "shuzumi"); assert.equal(worth(G, 0).pts, 15); assert.equal(gain(p, "shuzumi"), TOP); assert.equal(worth(G, 0).pts, 15); assert.equal(gain(p, "niou"), 1); assert.equal(gain(p, "niou"), 1);
  // ずっと増えるお守りは、前に増えた分もいまのレベルで数える
  gain(p, "kuse"); p.g.kuse = 2; const a = worth(G, 0).pts; gain(p, "kuse"); assert.equal(worth(G, 0).pts - a, 14); p.g.kuse = 30; assert.equal(worth(G, 0).pts - a, 98, "8回で止まる");
});

test("鬼札: 専用3つと共通2つ。持っているものが1つは並び、極めたものは出ない", () => {
  const r = rng(77), kind = new Set(); let key = 0, N = 0; for (const me of Object.keys(TRAIT)) for (let n = 0; n < 150; n++) {
    const mk = n % 2 ? { 3: "rai" } : {}, ch = all.filter((c) => (!CHARM[c].k || CHARM[c].k === classOf(me)) && r() < 0.12), lv = up(r, ch), T = { me, s: n % 6, ch, lv, mk }, L = charms(T, r), mine = L.filter((c) => CHARM[c].k); N++;
    assert.equal(new Set(L).size, me === "moku" ? 6 : 5); assert.ok(mine.length >= 3 && mine.length <= 5, mine.length + "つの専用"); for (const c of L) if (ch.includes(c)) assert.ok(CHARM[c].v && lv[c] < TOP, c + " はもう育たない"); if (ch.some((c) => CHARM[c].v && lv[c] < TOP)) assert.ok(L.some((c) => ch.includes(c)));
    const K = L.filter((c) => !CHARM[c].v).length; assert.ok(K < 2, "レベルのないものは1つまで"); key += K; if (me === "nue") for (const c of mine) { kind.add(CHARM[c].k); if (!(n % 2)) assert.notEqual(CHARM[c].k, "hori", "札効果が無いのに彫り師の専用"); } else assert.ok(mine.every((c) => CHARM[c].k === classOf(me)));
    const st = charms(T, r, ["kiba", "ana"].filter((c) => !ch.includes(c))); assert.equal(new Set(st).size, st.length); assert.ok(ch.includes("kiba") || ch.includes("ana") || st.includes("kiba") || st.includes("ana")); assert.ok(st.every((c) => !CHARM[c].k || me === "nue" || CHARM[c].k === classOf(me) || c === "ana"));
  } assert.equal(kind.size, 5, "異形はどのクラスも引ける"); assert.ok(key / N > 0.28 && key / N < 0.42, "レベルなしが並ぶ割合 " + key / N);
  // 何十回取り続けても5つ並び、止まらない
  for (const me of ["oni", "nue", "moku"]) { const T = { ...begin(me, "futsu"), s: 5, mk: { 3: "rai" } }; for (let n = 0; n < 30; n++) { const L = charms(T, r); assert.ok(L.length >= 5); pocket(T, choose(T, L, r)); } assert.ok(T.ch.every((c) => !T.lv[c] || T.lv[c] <= TOP)); }
});

test("鬼札: 彫り師は1局目から札効果を3つから選ぶ。札はいつも1枚多い", () => {
  assert.ok(early("kaji") && early("biwa") && !early("oni")); const g = new Oni({ seats: [{}, {}], seed: 33 }); g.input(0, { t: "lead", id: "biwa" }); g.input(1, { t: "lead", id: "oni" }); const [a, b] = [0, 1].map((i) => g.intro(i).gift); assert.equal(a.n, 2); assert.equal(b.n, 3); assert.equal(b.mk, null); assert.equal(a.mk[0].length, 3); assert.equal(redo("biwa"), 1); for (const q of a.mk.flat()) assert.equal(q.C.length, MARK[q.k].k + 1);
  g.input(0, { t: "got", c: a.ch[0].slice(0, 2), m: 2 }); g.input(1, { t: "got", c: b.ch[0].slice(0, 3) }); assert.equal(g.ph, "play"); assert.deepEqual(g.G.p[0].mk, Object.fromEntries(a.mk[0][2].C.map((c) => [c, a.mk[0][2].k]))); const r = rng(4); for (let n = 0; n < 40; n++) for (const [me, k] of [["oni", 0], ["kaji", 1]]) for (const q of marks({ s: 5, mk: {}, me }, r)) assert.equal(q.C.length, MARK[q.k].k + k);
});

test("鬼札: 専用お守りの数字", () => {
  const W = (ch, o = {}, foe = {}, lv = {}) => { const G = G2(ch); Object.assign(G.p[0], { cap: RED, lv, ...o }); Object.assign(G.p[1], foe); return worth(G, 0); }, five = [2, 3, 6, 7, 10];
  assert.equal(W(["michi"]).pts, 6); assert.equal(W(["michi"], {}, { life: 59 }).pts, 11); assert.equal(W(["michi"], {}, { life: 59 }, { michi: 3 }).pts, 21); assert.equal(W(["haisui"], { life: 59 }).pts, 16); assert.equal(W(["mukizu"], { life: 48 }).mul, 4); assert.equal(W(["mukizu"], { life: 47 }).mul, 1); assert.equal(W(["shunen"], { life: 30 }).mul, 5); assert.equal(W(["shunen"], { life: 31 }).mul, 1);
  assert.equal(W(["sente"], { hand: five.slice(1) }).pts, 9); assert.equal(W(["sente"], { hand: five.slice(2) }).pts, 6); assert.equal(W(["denko"], { hand: five }).mul, 3); assert.equal(W(["denko"], { hand: five.slice(1) }).mul, 1); assert.equal(W(["okifuda"], { hand: five }, {}, { okifuda: 2 }).pts, 16);
  const mk = { 1: "rai", 5: "haku", 9: "yobi" }, six = { 1: "rai", 5: "rai", 9: "rai", 0: "rai", 4: "rai", 8: "rai" }; assert.equal(W(["naire"], { mk }).pts, 10); assert.equal(W(["zuan"], { mk }, {}, { zuan: 2 }).pts, 13); assert.equal(W(["zuan"], { mk: { 1: "rai", 5: "rai", 9: "yobi" } }).pts, 6); assert.equal(W(["soshin"], { mk: six, cap: [...RED, 0, 4, 8] }).mul, 4); assert.equal(W(["soshin"], { mk: six, cap: [...RED, 0, 4] }).mul, 1);
  const hit = (cap, d) => { const G = G2([], ["kyomon"]); Object.assign(G.p[1], { cap, mk: six }); return reach(G, 0, d).d; }; assert.equal(hit([0, 1, 4, 5, 8], 11), 6); assert.equal(hit([0, 1, 4, 5], 11), 11);
  const at = (ch, d, o = {}) => { const G = G2([], ch); Object.assign(G.p[1], o); return reach(G, 0, d); }; assert.equal(at(["mikiri"], 10).d, 10); assert.equal(at(["mikiri"], 10, { koi: 1 }).d, 1); assert.equal(at(["mikiri"], 25, { koi: 1 }).d, 11); assert.equal(at(["takami"], 10).d, 10); assert.equal(at(["takami"], 10, { life: 61 }).d, 2); assert.equal(at(["tsuna"], 40, { koi: 1 }).d, 0); assert.equal(at(["migawari"], 99, { life: 20 }).life, 10);
  const st = (ch, st, lv) => W(ch, { st: { ...G2().p[0].st, ...st } }, {}, lv); assert.equal(st(["uke"], { sore: 1 }, { uke: 2 }).pts, 14); assert.equal(st(["uke"], {}).pts, 6); assert.equal(st(["waki"], { heal: 1 }).pts, 11); assert.equal(st(["gekirin"], { cut: 1 }, { gekirin: 2 }).mul, 9); assert.equal(st(["sasoi"], { hurt: 1 }).mul, 3); assert.equal(st(["miyage"], { lost: 3 }).pts, 9);
  const sum = (ch, o, t, by) => { let n = 0, bad = 0; for (let s = 1; s <= 60; s++) for (const q of log("a", ch, [], { seed: s, life: 500, max: 999, ...o })[1]) if (q.t === t && q.i === 0 && q.fx.some((f) => f.c === by)) { n++; if (q.n < 1) bad++; } assert.equal(bad, 0); return n; };
  const many = Object.fromEntries(Array.from({ length: 16 }, (_, k) => [k * 3, "haku"])), yes = { koi: (q) => q.i === 0 }; for (const [ch, o, t, by, min] of [[["sumi"], { mk: many }, "zap", "sumi", 10], [["gofu"], { mk: many }, "heal", "gofu", 20], [["ochiba"], {}, "heal", "ochiba", 40], [["chohatsu"], yes, "zap", "chohatsu", 10], [["shoki"], {}, "zap", "shoki", 40], [["nami"], yes, "yobi", "nami", 5], [["shoki", "sasoi"], {}, "zap", "sasoi", 20], [["goraiko"], yes, "koi", "goraiko", 3], [["shichi"], yes, "koi", "shichi", 5], [["tsuna"], { ...yes, life: 20 }, "koi", "tsuna", 10], [["juso"], {}, "zap", "juso", 20], [["awase"], { mk: many }, "up", "awase", 3], [["mekuri"], {}, "up", "mekuri", 40]]) { const n = sum(ch, o, t, by); assert.ok(n > min, by + " " + n); }
  const G = G2(["oki"], [], 30); G.p[0].max = 60; G.p[0].sore = 1; assert.equal(deal(G, rng(1)).next().value.fx.find((f) => f.c === "oki").v, "命+5"); assert.equal(G.p[0].life, 35); const N = G2(["oki"], [], 30); N.p[0].max = 60; assert.ok(!deal(N, rng(1)).next().value.fx.length);
  for (let s = 1; s <= 40; s++) for (const n of [1, 2]) { const G = G2(["kokuin"]); G.p[0].lv = { kokuin: n }; G.p[0].mk = { 7: "rai", 30: "rai" }; deal(G, rng(s)).next(); assert.ok(G.p[0].hand.filter((c) => G.p[0].mk[c]).length >= n); assert.equal(G.p[0].hand.length, 8); }
});

test("鬼札: 局をまたいで残るお守り。蠱毒、質入れ、湧き水、受け流し、返り討ち、写し彫り、横取り", () => {
  let brew = 0, pawn = 0, copy = 0, steal = 0; for (let s = 1; s <= 80; s++) {
    // 蠱毒: 途中の痛みはその場で届き、2倍を上がりにもう一度
    const [K, E] = log("a", ["kodoku", "shoki"], [], { seed: s, life: 500, max: 999 }), n = E.filter((q) => q.t === "zap" && q.by === "shoki").length, z = E.find((q) => q.by === "kodoku"); if (K.over.win === 0 && n) { assert.equal(z.n, n * 2); assert.equal(K.p[0].g.brew, 0); brew++; } else { assert.ok(!z); assert.equal(K.p[0].g.brew || 0, n * 2); }
    const [, P] = log("a", ["shichi"], [], { seed: s, koi: (q) => q.i === 0 }); for (const q of P) { const x = q.t === "koi" && q.i === 0 && q.fx.find((f) => f.c === "shichi"); if (x) { assert.match(x.v, /^倍率\+[1-9]$/); pawn++; } }
    const mk = Object.fromEntries(Array.from({ length: 12 }, (_, k) => [k * 4 + 2, "haku"])), [U, C] = log("a", ["utsushi"], [], { seed: s, mk: { ...mk } }); for (const q of C) if (q.ink) { for (const c in q.ink) assert.equal(q.ink[c], "haku"); copy++; } assert.deepEqual(U.p[0].mk, mk, "写した分はその局だけ");
    const G = G2(["yokodori"]); G.p[1].mk = Object.fromEntries(Array.from({ length: 48 }, (_, c) => [c, "haku"])); play(G, rng(s)); assert.ok(Object.keys(G.p[0].tmp).length <= 2); steal += Object.keys(G.p[0].tmp).length;
  } assert.ok(brew > 10 && pawn > 5 && copy > 40 && steal > 60, [brew, pawn, copy, steal].join());
  const W = G2(["waki", "onsen"], [], 60); deal(W, rng(3)).next(); assert.equal(W.p[0].st.heal, 1); W.p[0].cap = RED; assert.equal(worth(W, 0).pts, 11); const R = G2(["kaeri"]); R.p[0].sore = 1; R.p[0].lv = { kaeri: 2 }; deal(R, rng(3)).next(); assert.equal(R.p[0].x, 2);
  const U = G2(["uke"]); U.p[0].sore = 1; deal(U, rng(3)).next(); assert.equal(U.p[0].st.sore, 1); U.p[0].cap = RED; assert.equal(worth(U, 0).pts, 10); deal(U, rng(4)).next(); assert.equal(U.p[0].st.sore, 0);
});

test("鬼札: ステージ。13人全員に縄張り、ステージごとに絵と曲。ランダムは前と別の所", () => {
  const K = Object.keys(GROUND), art = readFileSync(new URL("../public/oni-stage.js", import.meta.url), "utf8"); assert.equal(K.length, 5); assert.deepEqual(Object.keys(HOME).sort(), Object.keys(TRAIT).sort()); assert.deepEqual([...new Set(Object.values(HOME))].sort(), [...K].sort());
  for (const k of K) { assert.equal(LOOP[k].length, 3, k); assert.ok(readFileSync(new URL(`../public/audio/${k}.mp3`, import.meta.url)).length > 3e5); assert.match(art, new RegExp(`^  ${k}: \\{`, "m")); }
  const seats = [{ cpu: false }, { cpu: false }], at = (o) => new Oni({ seats, seed: 7, ...o }).ground; assert.equal(at({ ground: "yoko" }), "yoko"); for (const bad of ["x", "__proto__", 3, undefined]) assert.ok(K.includes(at({ ground: bad })));
  for (const was of K) for (let seed = 1; seed < 40; seed++) assert.notEqual(new Oni({ seats, seed, was }).ground, was);
});
test("音: 画面で鳴らす効果音は、その時に読んである束の中にある", () => {
  const src = (f) => readFileSync(new URL("../public/" + f, import.meta.url), "utf8"), keys = (f) => [...src(f).matchAll(/\bsfx\(((?:[^()]|\([^()]*\))*)\)/g)].flatMap((m) => [...m[1].split("{")[0].matchAll(/"([a-z_0-9]+)"(?! *\+)/g)].map((q) => q[1])).filter((k) => k !== "ten" && k !== "rai" && k !== "mie"); let n = 0;
  for (const [F, p] of [[["oni-play.js", "oni-fx.js", "oni-sheets.js"], "oni"], [["tama.js"], "tama"], [["app.js", "arena.js", "camp.js"], null]]) for (const f of F) for (const k of keys(f)) { n++; assert.ok(SFX.base[k] || SFX[p]?.[k], `${f} の ${k}`); }
  assert.ok(n > 80); for (const L of Object.values(SFX)) for (const V of Object.values(L)) for (const [a, l] of V) assert.ok(a > 0.1 && l > 0.05);
});
test("鬼札: 戦闘ログ。取った札は全部のり、命の増減がつながり、決着が残る", () => {
  for (let seed = 1; seed <= 12; seed++) {
    const r = rng(seed), G = { n: 1, turn: 0, mult: 1, carry: 0, field: [], deck: [], p: [0, 1].map((i) => { const ch = all.filter(() => r() < 0.16); return player(["oni", "kapa"][i], 60, ch, { [Math.floor(r() * 48)]: "rai", [Math.floor(r() * 48)]: "yakuso" }, up(r, ch)); }) }, mind = brain(0.6, 8, 0.8); G.hp = [60, 60];
    for (; G.n < 5 && G.p.every((p) => p.life); G.n++) {
      const life0 = G.p.map((p) => p.life), took = [], g = deal(G, r); let a = g.next(); while (!a.done) { const q = a.value; let ans; if (q.ask) ans = mind(G, q, r); else { tell(G, q); if (q.t === "take") took.push(...q.L); } a = g.next(ans); }
      const D = G.story.at(-1), at = [...life0]; assert.equal(G.story.length, G.n); assert.equal(D.n, G.n); assert.deepEqual(D.rows.flatMap((x) => x.s).filter((s) => s.T).flatMap((s) => [s.c, ...s.T]), took);
      for (const R of D.rows) for (const [k, x, y] of R.l) { assert.equal(x, at[k]); at[k] = y; } assert.deepEqual(at, G.p.map((p) => p.life)); if (!G.over.zap) assert.equal(D.end.i, G.over.win); for (const s of D.rows.flatMap((x) => x.s)) if (s.e) assert.ok(def(s.e)?.n, s.e);
    }
  }
});
test("鬼札: 戦闘ログ。入り直した後も同じ局の続きに書き、見ていない間に進んだ局や番と混ぜない", () => {
  const start = () => { const G = { n: 1, p: [player("oni", 60, []), player("kapa", 60, [])] }; tell(G, { t: "deal" }, 1); tell(G, { t: "turn", i: 0 }, 1); tell(G, { t: "play", i: 0, c: 3 }, 1); return { ...G, story: JSON.parse(JSON.stringify(G.story)), hp: undefined, gap: true }; };
  let G = start(); tell(G, { t: "take", i: 0, L: [3, 1] }, 1); assert.equal(G.story.length, 1); assert.deepEqual(G.story[0].rows, [{ i: 0, s: [{ c: 3, deck: false, T: [1] }], h: "", l: [] }]);
  G = start(); tell(G, { t: "play", i: 1, c: 9 }, 1); assert.deepEqual(G.story[0].rows.map((r) => r.i), [0, 1]);
  G = start(); tell(G, { t: "play", i: 1, c: 9 }, 3); assert.deepEqual(G.story.map((D) => [D.n, D.rows.length]), [[1, 1], [3, 1]]);
  G = start(); tell(G, { t: "deal" }, 2); assert.deepEqual(G.story.map((D) => D.n), [1, 2]);
});
test("鬼札: 地獄。深いほど決まりが重なり、相手の強さと品ぞろえに効く", () => {
  assert.equal(DEPTH, 8); assert.equal(begin("oni", "futsu").deep, undefined); const at = (d) => begin("oni", "futsu", d), many = (T, f) => Array.from({ length: 60 }, (_, s) => f({ ...T, s: s % 6 }, rng(s + 1)));
  for (let d = 1; d <= DEPTH; d++) { const T = at(d); assert.equal(T.deep, d); HELL.forEach((h, i) => { for (const [k, v] of Object.entries(h.set)) if (i < d) assert.equal(T[k], v, h.n); else assert.equal(T[k], k === "life" || k === "max" ? (d > 3 ? 38 : 45) : undefined, h.n); }); }
  const men = (d) => many(at(d), (T, r) => foe("oni", T.s, "futsu", r, T)), a = men(0), b = men(DEPTH);
  a.forEach((A, i) => { const B = b[i]; assert.ok(B.life > A.life); assert.equal(B.ch.length, A.ch.length + 1); assert.equal(Object.keys(A.mk).length, 0); assert.ok(Object.keys(B.mk).length); for (const c of B.ch) if (CHARM[c].v) assert.equal(B.lv[c], Math.min(TOP, STAGE[i % 6].lv + 1)); });
  assert.ok(many(at(5), (T, r) => charms(T, r).length).every((n) => n === 5)); assert.ok(many(at(6), (T, r) => charms(T, r).length).every((n) => n === 4));
  const G = { n: 1, turn: 0, mult: 1, carry: 0, field: [], deck: [], p: [player("oni", 45, [], {}), player("kapa", 45, [], {})] }; G.p[1].edge = 1; deal(G, rng(2)).next(); G.p[1].cap = [...RED]; G.p[0].cap = [...RED]; assert.equal(worth(G, 1).mul, worth(G, 0).mul + 1);
});
test("鬼札: 書いてある数字と実際の痛みが合う", () => {
  // 絡新婦の2も「上がり以外の痛み」。芳一と蓑笠で軽くなる。命2の相手には1しか届かず、表示も1
  const start = (o, life = 60, ch = []) => { const G = G2([], ch, life); G.p[0].id = "kumo"; G.p[1].id = o; const q = deal(G, rng(3)).next().value; return [life - G.p[1].life, q.fx.filter((f) => f.l === "@kumo" || /^痛み/.test(f.v)).map((f) => f.v)]; };
  assert.deepEqual(start("b"), [2, ["相手に2"]]); assert.deepEqual(start("biwa"), [1, ["相手に2", "痛み-1"]]); assert.deepEqual(start("b", 60, ["mino"]), [1, ["相手に2", "痛み-1"]]); assert.deepEqual(start("b", 2), [1, ["相手に1"]]); assert.deepEqual(start("b", 1), [0, []]);
  // 半分の上限で止まった痛みは、止まった後の数を出す
  let n = 0; for (let s = 1; s <= 80; s++) { const G = G2(["mie", "ana"], [], 60); G.p[0].edge = 30; play(G, rng(s), (q) => q.i === 0, (q) => { if (q.t !== "zap") return; const v = q.fx.reduce((a, f) => a + (/^相手に/.test(f.v) ? +f.v.slice(3) : /^痛み-/.test(f.v) ? +f.v.slice(2) : 0), 0); assert.equal(v, q.n); assert.ok(q.n <= 30); if (q.n === 30) n++; }); } assert.ok(n > 5);
  // 質入れ: 二重の付いたカスは2枚ぶん。台の枚数の表示と同じ
  const p = player("a", 60, ["shichi"], { 2: "nijo" }); p.cap = [2, 3, 6]; assert.equal(yaku(p).nk, 4); assert.equal(bet(p).shichi, 2);
});
test("鬼札: 上がりの後に続く痛みの予告が、実際と同じ", () => {
  let n = 0; for (let s = 1; s <= 400; s++) { const r = rng(s), some = () => ["kagami", "mino", "kodoku", "kareki", "nekoso", "ushi", "migawari", "niou"].filter(() => r() < 0.5), G = G2(some(), some(), 70); G.p.forEach((p, i) => { p.id = ["hebi", "biwa", "oni", "kumo"][Math.floor(r() * 4)] + (i ? ":1" : ""); p.life = 5 + Math.floor(r() * 60); p.mk = { 1: "rai", 5: "rai", 30: "rai" }; }); let want = null, got = [];
    play(G, r, (q) => { want = echo(G, q.i, reach(G, q.i, q.w.dmg)); got = []; return false; }, (q) => want && q.t === "zap" && got.push([q.i, q.by, q.n])); if (!want) continue; if (!G.p.every((p) => p.life)) want.length = Math.min(want.length, got.length); assert.deepEqual(got, want); n += got.length; } assert.ok(n > 60);
});
test("鬼札: 札効果が48枚ぜんぶに付いても選ぶ番が止まらない", () => {
  const g = new Oni({ seats: [{}, {}], seed: 5 }); g.input(0, { t: "lead", id: "biwa" }); g.input(1, { t: "lead", id: "oni" }); g.gift = null; for (const p of g.G.p) for (let c = 0; c < 48; c++) p.mk[c] = "rai"; g.frame(0); g.offer(0); assert.deepEqual(g.gift.map((q) => q.mk), [null, null]); assert.equal(g.frame(0).q.at(-1).t, "gift"); for (const i of [0, 1]) g.input(i, { t: "got", c: g.intro(i).gift.ch[0].slice(0, g.intro(i).gift.n) }); assert.equal(g.ph, "play");
});
test("鬼札: 今日の決まりの文と中身が合う。地獄の決まりとは混ざらない", () => {
  let n = 0; for (let d = 1; d <= 28; d++) for (let m = 1; m <= 12; m++) { const T = open(20270000 + m * 100 + d); if (T.rule !== "sumi") continue; n++; assert.equal(Object.keys(T.mk).length, 12); assert.ok(gates(T, rng(d)).every((F) => ["kaji", "biwa"].includes(F.id) || !Object.keys(F.mk).length)); } assert.ok(n > 30); assert.match(RULE.sumi.n, /12枚/);
  assert.equal(nth({ s: 2 }), 3); assert.equal(nth({ s: 2, loot: ["yaku"] }), 4);
});

test("鬼札: 「もうn枚めくる」の数と実際にめくる枚数が同じ。山札が足りない時も", () => {
  let short = 0, seen = 0; for (let s = 1; s <= 600; s++) {
    const r = rng(s), ch = ["kagari", "nidomi", "futokoro", "iwato"], G = G2(ch, ch, 400); for (const p of G.p) { p.lv = { kagari: 3, nidomi: 3, futokoro: 2 }; for (let c = 0; c < 48; c++) if (r() < 0.3) p.mk[c] = "yobi"; }
    let said = 0, drew = 0, on = false; play(G, r, () => true, (q) => {
      if (q.t === "turn" || q.t === "nagare") { if (on) { seen++; assert.equal(drew, Math.min(1, drew) + said, `種${s}`); } said = drew = 0; on = true; }
      if (q.t === "draw") drew++; if (q.t === "yobi") for (const f of q.fx) { const n = +/もう(\d+)枚/.exec(f.v)[1]; said += n; if (f.c === "kagari" && n < 3) short++; }
    });
  } assert.ok(seen > 500 && short > 5, `${seen} ${short}`);
});
