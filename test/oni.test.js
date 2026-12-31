import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { COMMON, CHARM, CLASS, CUP, MARK, FAM, KIND, LIGHT, RED, TRAIT, WILD, bits, classOf, deal, def, facing, player, reach, road, sees, worth, yaku } from "../public/oni-core.js";
import { brain, plays, run } from "../public/oni-cpu.js";
import { LEVEL, STAGE, begin, charms, early, foe, gates, marks } from "../public/oni-trip.js";
import { CAST } from "../public/cast.js";
import { Oni, LIFE } from "../src/oni.js";
import { rng } from "../src/rng.js";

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
  const r = rng(5); for (let n = 0; n < 300; n++) { const ch = Object.keys(CHARM).filter(() => r() < 0.12), G = G2(ch); const d = Array.from({ length: 48 }, (_, c) => c).sort(() => r() - 0.5), k = 4 + Math.floor(r() * 16); G.p[0].cap = d.slice(0, k); G.p[1].cap = d.slice(k, k + 8); const L = new Set(yaku(G.p[0]).L.map((y) => y.k)); for (const q of road(G, 0)) assert.equal(q.left === 0 && !["ame", "shiko", "sanko", "niko"].includes(q.k) ? L.has(q.k) : true, true, q.k + " " + ch); }
});

test("鬼札: お守りと札効果の説明が短く、読点を使わず、系統つき", () => {
  for (const c of Object.values(CHARM)) { assert.ok(c.t.length <= 24, c.t); assert.ok(!c.t.includes("、"), c.t); assert.ok(FAM.includes(c.f)); } for (const m of Object.values(MARK)) { assert.ok(!m.t.includes("、")); assert.ok(m.s.length <= 5, m.s); assert.ok(["取った時", "上がり", "数え方"].includes(m.w)); } assert.ok(Object.keys(CHARM).length >= 45);
  for (const c of Object.values(CHARM)) if (c.b) { assert.ok(c.r > 1 && c.b.length <= 16 && !c.b.includes("、"), c.b); } const top = Object.values(CHARM).filter((c) => c.r === 3); assert.ok(top.some((c) => c.b) && top.some((c) => !c.b));
  assert.deepEqual(Object.keys(TRAIT).sort(), Object.keys(CAST).sort()); for (const [k, q] of Object.entries(TRAIT)) { assert.equal(q.n, CAST[k].name); assert.ok(q.t.length <= 18 && !q.t.includes("、"), q.t); }
  assert.equal(facing("相手のこいこいで自分の倍率+2", 1), "自分のこいこいで相手の倍率+2"); assert.equal(facing(CHARM.ana.t, 0), CHARM.ana.t);
});

test("鬼札: 罠のお守りが、相手の動きで効く", () => {
  const count = (b, koi) => { let hit = 0, n = 0, wrong = 0; for (let s = 1; s <= 60; s++) { const G = G2([], b, 999); play(G, rng(s), koi, (q) => { if (q.t === "zap" && q.fx.some((f) => b.includes(f.c))) { hit++; n += q.n; if (q.i !== 1 && q.by !== b[0]) wrong++; } }); } return [hit, n, wrong]; };
  const [a, x] = count(["ana"], (q) => q.i === 0); assert.ok(a > 10); assert.ok(x > a * 3 && x < a * 5, "1回目3、2回目から5"); const [b, y] = count(["dokuhai"]); assert.ok(b > 10); assert.equal(y, b * 6); const [c, z] = count(["shichu"]); assert.ok(c > 20 && z >= c * 2); const [d] = count(["kagami"]); assert.ok(d > 10);
  let live = 0; for (let s = 1; s <= 80; s++) { const G = G2([], ["migawari"], 1); play(G, rng(s), () => false, () => {}); if (G.over.win === 0) { assert.equal(G.p[1].ch.has("migawari"), false); assert.ok(G.p[1].life > 0 && G.p[1].life <= 10); live++; } } assert.ok(live > 10, "身代わりで1度だけ残る");
});

test("鬼札: 効いたお守りの知らせが、持っているものとそろっている", () => {
  const all = Object.keys(CHARM), seen = new Set(), M = [brain(0.9, 6, 1), brain(0.9, 6, 1)]; for (let s = 1; s <= 240; s++) { const r = rng(s * 7), own = [0, 1].map(() => all.filter(() => r() < 0.3)), G = G2(own[0], own[1], 200); for (const p of G.p) for (let k = 0; k < 9; k++) p.mk[Math.floor(r() * 48)] = "haku"; if (s % 2) for (const p of G.p) p.life = 90; if (s % 3 === 0) G.p[0].sore = 1; const g = deal(G, r); let a = g.next(); while (!a.done) { const q = a.value; if (q.ask) { a = g.next(M[q.i](G, q, r)); continue; } for (const f of q.fx || []) if (f.c) { assert.ok(own[f.i].includes(f.c), f.c); assert.ok(f.v, f.c + " の結果の文"); seen.add(f.c); } if (q.t === "agari") for (const [, , k] of [...q.w.plus, ...q.w.xs]) if (CHARM[k]) { assert.ok(own[q.i].includes(k)); seen.add(k); } a = g.next(); } }
  const quiet = ["nozoki", "senri", "kasane"], miss = all.filter((c) => !seen.has(c) && !quiet.includes(c)); assert.deepEqual(miss, [], "何も知らせないお守り");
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
  const g = new Oni({ seats: [{}, {}], seed: 9 }), bad = [{ t: "a", v: 3, n: 0 }, { t: "lead", id: "x" }, { t: "lead", id: "__proto__" }, { t: "got", c: "kiba", m: 0 }, { t: "a" }, { t: "yell", n: 99 }, { t: "give" }]; for (const m of bad) g.input(0, m); assert.equal(g.ph, "lead"); assert.equal(g.over, null);
  g.input(0, { t: "lead", id: "oni" }); assert.equal(g.ph, "lead"); assert.deepEqual(g.intro(0).set, [true, false]); g.input(1, { t: "lead", id: "oni" }); assert.equal(g.ph, "gift");
  const T = g.intro(0).gift; g.input(0, { t: "got", c: Object.keys(CHARM).find((c) => !T.ch.flat().includes(c)), m: 0 }); assert.equal(g.G.p[0].ch.size, 0, "出ていないお守りは取れない"); g.input(0, { t: "got", c: T.ch[1][2], m: 0 }); assert.ok(g.intro(0).gift.done); g.input(0, { t: "got", c: T.ch[0][0], m: 0 }); g.input(1, { t: "got", c: g.intro(1).gift.ch[0][0], m: 0 }); assert.equal(g.ph, "play"); assert.deepEqual([...g.G.p[0].ch], [T.ch[1][2]]);
  const i = g.ask.i, foe = 1 - i, hand = [...g.G.p[i].hand], n = g.n; g.input(foe, { t: "a", n, v: g.G.p[foe].hand[0] }); g.input(i, { t: "a", n, v: g.G.p[foe].hand[0] }); g.input(i, { t: "a", n: n - 1, v: hand[0] }); g.input(i, { t: "a", n, v: "0" }); assert.equal(g.n, n); assert.deepEqual(g.G.p[i].hand, hand);
  const a = g.intro(i), b = g.intro(foe); assert.equal(a.ask.i, 0); assert.equal(b.ask.i, 1); assert.deepEqual(a.v.h, hand); assert.equal(b.v.p[1].n, hand.length); assert.ok(b.v.o === undefined || g.G.p[foe].ch.has("nozoki"));
  g.input(i, { t: "a", n, v: hand[0], f: 999 }); assert.ok(g.n > n && !g.G.p[i].hand.includes(hand[0])); g.input(foe, { t: "give" }); assert.equal(g.over.win, i); assert.ok(g.over.give);
});

test("鬼札: 放っておいても時間で進む", () => { const g = new Oni({ seats: [{}, {}], seed: 4, len: 0 }); let n = 0; while (!g.over && n++ < 40000) g.tick(1); assert.ok(g.over); assert.ok(g.deals >= 1); });

test("鬼札: 6人抜きが最後まで続けられる", () => {
  for (const lv of Object.keys(LEVEL)) for (let s = 1; s <= 4; s++) {
    const r = rng(s * 13), T = begin("kumo", lv), me = brain(0.9, 6, 1); for (; T.s < STAGE.length; T.s++) { const L = T.s ? gates(T, r) : [foe("tanu", 0, lv, r)]; assert.ok(L.length); for (const F of L) { assert.ok(CAST[F.id] && F.id !== T.me); assert.equal(new Set(F.ch).size, STAGE[T.s].n); } const F = L[0]; T.met.push(F.id);
      const G = { turn: 0, mult: 1, field: [], deck: [], p: [player(T.me, 999, T.ch, T.mk), player(F.id, F.life, F.ch, F.mk || {})] }; let n = 0; while (G.p[1].life && n++ < 200) run(G, r, [me, brain(F.sk, 6, F.bo)]); assert.equal(G.p[1].life, 0, `${T.s + 1}人目`); T.ch = [...G.p[0].ch]; if (T.s < 5) { const c = charms(T, r, F.ch); assert.equal(new Set(c).size, 3); assert.ok(c.every((q) => !T.ch.includes(q))); T.ch.push(c[0]); const m = marks(T, r); assert.equal(m.length, 3); for (const c of m[0].C) T.mk[c] = m[0].k; } } }
});

test("鬼札: 画面が指で拡大されない。文に無駄な読点が無い", () => {
  const read = (f) => readFileSync(new URL("../public/" + f, import.meta.url), "utf8"), css = read("oni.css"); assert.ok(!/touch-action:(manipulation|auto)/.test(css)); assert.ok(read("app.js").includes('"#play,#oni"'));
  for (const f of ["oni-play.js", "oni-sheets.js", "oni-table.js", "oni-assist.js", "oni-trip.js"]) for (const line of read(f).split("\n")) for (const [q] of line.replace(/(^|[;{ ])\/\/ .*$/, "").matchAll(/["`>][^"`<>]*、[^"`<>]*["`<]/g)) assert.fail(f + ": " + q);
});


test("鬼札: 上の役に含まれた役は、あと0枚として出さない", async () => {
  const { near } = await import("../public/oni-assist.js"), G = G2(); G.p[0].cap = [0, 8, 28, 40];
  assert.ok(road(G, 0).some((q) => q.k === "sanko" && !q.done && q.left === 0)); assert.ok(near(G, 0, 9).every((q) => q.left > 0)); assert.ok(near(G, 0, 9).some((q) => q.k === "goko"));
});

test("鬼札: 札やお守りが増えて点の下がることがない", () => {
  const r = rng(12), all = Object.keys(CHARM), kinds = Object.keys(MARK); for (let n = 0; n < 12000; n++) {
    const mk = {}; for (let k = 0; k < 3; k++) { const c = Math.floor(r() * 48), m = kinds[Math.floor(r() * kinds.length)]; if (MARK[m].ok(c)) mk[c] = m; } const G = G2(all.filter(() => r() < 0.12)), p = G.p[0], d = Array.from({ length: 48 }, (_, c) => c).sort(() => r() - 0.5), k = 2 + Math.floor(r() * 20); p.mk = mk; p.cap = d.slice(0, k); const a = worth(G, 0); p.cap = d.slice(0, k + 1); const b = worth(G, 0); assert.ok(b.sum >= a.sum && b.dmg >= a.dmg, [...p.ch, "札", d[k]].join());
    const c = all[Math.floor(r() * all.length)]; p.ch.add(c); const e = worth(G, 0); assert.ok(CHARM[c].b || e.sum >= b.sum && e.dmg >= b.dmg, c);
  }
  const q = player("oni", 60, ["obi"]); assert.equal(of(has(q, RED), "aka"), 6); const G = G2(["obi"]); G.p[0].cap = [1, 5]; assert.equal(road(G, 0).find((y) => y.k === "aka").left, 1);
});

test("鬼札: 最初の手札の約束がどちらの席でも守られる。取り合いは半々", () => {
  const r = rng(3); for (const [k, f, n] of [["oni", (c) => c === WILD, 1], ["joren", (c) => c === CUP, 1], ["iwato", (c) => KIND[c] === 8, 2]]) for (const own of [[1, 0], [0, 1], [1, 1]]) {
    const got = [0, 0]; for (let s = 0; s < 600; s++) { const G = G2(...own.map((o) => (o ? [k] : []))), e = deal(G, r).next().value; assert.deepEqual(G.p.map((p) => p.hand.length), [8, 8]); G.p.forEach((p, i) => { if (!own[i]) return; const ok = p.hand.filter(f).length >= n; got[i] += ok; assert.equal(e.fx.find((x) => x.i === i).v !== "取り合いで負けた", ok); }); }
    if (own[0] && own[1] && k !== "iwato") assert.ok(got[0] + got[1] === 600 && Math.min(...got) > 240, k + got); else own.forEach((o, i) => o && assert.equal(got[i], 600, k + i));
  }
});

test("鬼札: 上がる前に見せる相手の命と実際の結果が同じ", () => {
  let n = 0; for (let s = 1; s <= 200; s++) { const G = G2([], [["yaku"], ["tsuna"], ["migawari"], ["yaku", "migawari"]][s % 4], 12); let e; play(G, rng(s), (q) => { const z = reach(G, q.i, q.w.dmg), go = s % 4 === 1 && q.i === 1; e = go ? null : [q.i, z.d, z.life]; return go; }, (q) => { if (q.t === "agari" && e) { assert.deepEqual([q.i, q.d, G.p[1 - q.i].life], e); n++; } }); } assert.ok(n > 100);
});

test("鬼札: 札効果の番号に変なものが来ても落ちない。選びかけのお守りは時間切れでも残る", () => {
  const g = new Oni({ seats: [{}, {}], seed: 6 }); for (const i of [0, 1]) g.input(i, { t: "lead", id: "oni" }); g.offer(0); const T = g.intro(1).gift, c = T.ch[0][1]; assert.ok(T.mk); for (const m of ["length", "map", "constructor", -1, 1.5, 99, null, {}, undefined]) { g.input(1, { t: "got", c, m }); assert.equal(g.gift[1].got, null); }
  g.tick(g.due); assert.ok(g.G.p[1].ch.has(c)); assert.equal(g.ph, "play");
});

test("鬼札: 呪い鏡は減った命の半分。枯れ木の針はカス同士の時だけ", () => {
  let n = 0; for (let s = 1; s <= 120; s++) { const G = G2([], s % 2 ? ["kagami"] : ["kagami", "migawari"], s % 2 ? 60 : 14), was = [0, 0]; let hit = null; play(G, rng(s), () => false, (q) => { if (q.t === "agari" && q.i === 0) hit = was[1] - G.p[1].life; if (q.t === "zap" && q.by === "kagami") { assert.equal(q.n, Math.ceil(hit / 2)); n++; } was[1] = G.p[1].life; }); } assert.ok(n > 30);
  let k = 0; for (let s = 1; s <= 40; s++) { let L = []; play(G2(["kareki"], [], 999), rng(s), () => false, (q) => { if (q.t === "take") L = q.L; if (q.t === "zap" && q.by === "kareki") { k++; assert.equal(q.n, 1); assert.ok(L.filter((c) => KIND[c] === 1).length > 1); } }); } assert.ok(k > 20);
});

test("鬼札: 時間切れで勝手にこいこいしない", () => { const g = new Oni({ seats: [{}, {}], seed: 8, len: 0 }); let koi = 0, n = 0; while (!g.over && n++ < 9000) { const q = g.ask, was = g.ph === "play" && q?.ask === "koi"; g.t = g.due; g.tick(0); if (was) { koi++; assert.ok(g.over || g.ph === "gift"); } } assert.ok(koi > 0 && g.tally.every((t) => t.koi === 0)); });

// id と お守りを決めて、出来事を集めながら1局
const log = (id, a = [], b = [], { life = 60, max = 99, seed = 1, koi, mk } = {}) => { const G = G2(a, b, life); G.p[0].id = id; for (const p of G.p) p.max = max; if (mk) G.p[0].mk = mk; const E = []; play(G, rng(seed), koi, (q) => E.push({ ...q, d: G.deck.length, life: G.p.map((p) => p.life), hands: G.p.map((p) => p.hand.length), top: sees(G, 0), pts: worth(G, 0) })); return [G, E]; };

test("鬼札: 呼び水は手札から取った時も山札をもう1枚", () => {
  const all = Object.fromEntries(Array.from({ length: 48 }, (_, c) => [c, "yobi"])); let n = 0; for (let s = 1; s <= 30; s++) { const [, E] = log("a", [], [], { seed: s, mk: all }), i = E.findIndex((q) => q.t === "turn" && q.i === 0), T = E.slice(i, E.findIndex((q, k) => k > i && q.t === "turn")), y = T.filter((q) => q.t === "yobi").length, d = T.filter((q) => q.t === "draw").length; if (T.some((q) => q.t === "yaku")) continue; assert.equal(d, 1 + y); n += T.findIndex((q) => q.t === "yobi") < T.findIndex((q) => q.t === "draw") && y ? 1 : 0; } assert.ok(n > 10);
});

test("鬼札: お守りの代償", () => {
  for (const [c, n] of [["obi", 1], ["ushi", 5], ["iwato", 1]]) { let [, E] = log("a", [c]); assert.equal(E[0].life[0], 60 - n); assert.ok(E[0].fx.some((f) => f.c === c && f.b)); [, E] = log("a", [c], [], { life: 2 }); assert.equal(E[0].life[0], Math.max(1, 2 - n)); [, E] = log("a", [c, "onsen"], [], { max: 60 }); assert.equal(E[0].life[0], Math.min(60, 63 - n)); }
  assert.equal(log("a", ["mangetsu"])[1][0].hands[0], 7); assert.equal(log("a", ["mangetsu", "futokoro"])[1][0].hands[0], 8);
  const hit = (ch, d, id = "b") => { const G = G2([], ch); G.p[1].id = id; return reach(G, 0, d).d; }; assert.equal(hit(["joren"], 10), 14); assert.equal(hit(["joren", "yaku"], 10), 10); assert.equal(hit(["niou"], 11), 6); assert.equal(hit(["yaku"], 2), 1); assert.equal(hit([], 10, "mukuro"), 9); assert.equal(hit([], 1, "mukuro"), 1); assert.equal(hit(["joren"], 0), 0);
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
  const w = (id, cap, koi = 0, mk = {}) => { const G = G2(); Object.assign(G.p[0], { id, cap, koi, mk }); return worth(G, 0).pts; }; assert.equal(w("oni", RED, 1), 7); assert.equal(w("oni:1", RED), 7); assert.equal(w("nue", RED), 6); assert.equal(w("nue", RED, 0, { [RED[0]]: "haku" }), 9); assert.equal(w("kaji", RED, 0, { [RED[0]]: "haku" }), 10);
  // だたら: 雷・薬・金箔だけ1つ大きい。書いてある数字も合わせる
  const all = (m) => Object.fromEntries(Array.from({ length: 48 }, (_, c) => [c, m])), num = (id, m, t) => new Set(log(id, [], [], { mk: all(m), life: 500, max: 999, koi: () => true })[1].filter((q) => q.t === t && q.i === 0).map((q) => q.n)); assert.deepEqual([...num("kaji", "rai", "zap")], [4]); assert.deepEqual([...num("a", "rai", "zap")], [3]); assert.deepEqual([...num("kaji", "yakuso", "heal")], [4]); assert.deepEqual([...num("a", "yakuso", "heal")], [3]);
  assert.deepEqual(["rai", "yakuso", "haku", "bai", "nijo"].map((k) => def(k, "kaji:1").s), ["相手に4", "命+4", "+4文", "倍率+1", "2枚分"]); assert.equal(def("rai", "oni").t, "取るたび相手に3");
  const z = (id, ch) => { const L = []; for (let s = 1; s <= 40; s++) { const G = G2(ch, id === "mino" ? ["mino"] : [], 999); G.p[1].id = id; play(G, rng(s), (q) => q.i === 1, (q) => q.t === "zap" && L.push(q.n)); } return [...new Set(L)]; }; assert.deepEqual(z("biwa", ["ana"]).sort(), [2, 4]); assert.deepEqual(z("b", ["ana"]).sort(), [3, 5]); assert.deepEqual(z("mino", ["ana"]).sort(), [2, 3]); assert.deepEqual(z("biwa", ["kareki"]), [1]);
  // 玉藻は引き直しがどちらも2回、百目は4つ
  const g = new Oni({ seats: [{}, {}], seed: 21 }); g.input(0, { t: "lead", id: "kitsune" }); g.input(1, { t: "lead", id: "moku" }); assert.deepEqual([0, 1].map((i) => g.intro(i).gift.ch.map((L) => L.length)), [[3, 3, 3], [4, 4]]); assert.equal(new Set(g.intro(1).gift.ch.flat()).size, 8);
  g.gift = null; g.offer(0); assert.deepEqual([0, 1].map((i) => g.intro(i).gift.mk.length), [3, 2]);
});

test("鬼札: 札効果は勝った側も負けた側も毎局もらえる", () => {
  const g = new Oni({ seats: [{}, {}], seed: 9 }); for (const i of [0, 1]) g.input(i, { t: "lead", id: "oni" }); assert.ok([0, 1].every((i) => !g.intro(i).gift.mk)); g.offer(0); for (const i of [0, 1]) { const T = g.intro(i).gift; assert.equal(T.mk[0].length, 3); g.input(i, { t: "got", c: T.ch[0][0], m: 1 }); } for (const p of g.G.p) assert.ok(Object.keys(p.mk).length > 0);
});

test("鬼札: 篝火は光を取った時だけ山札をもう1枚", () => {
  let n = 0; for (let s = 1; s <= 60; s++) { const [, E] = log("a", ["kagari"], [], { seed: s }); E.forEach((q, k) => { if (q.t === "yobi") { n++; assert.equal(q.i, 0); assert.ok(E.slice(0, k).findLast((x) => x.t === "take").L.some((c) => KIND[c] === 8)); } }); } assert.ok(n > 20);
});


test("鬼札: 13人が6クラスに分かれ、専用は系統4つに2つずつ", () => {
  assert.deepEqual([...new Set(Object.keys(TRAIT).map(classOf))].sort(), Object.keys(CLASS).sort()); assert.equal(classOf("oni:1"), classOf("oni")); assert.equal(new Set(FAM).size, FAM.length);
  for (const [k, q] of Object.entries(CLASS)) { const L = Object.values(CHARM).filter((c) => c.k === k); if (k === "igyo") { assert.equal(L.length, 0); continue; } assert.equal(q.ax.length, 4); for (const a of q.ax) assert.equal(L.filter((c) => c.f === a).length, 2, a); assert.equal(L.length, 8); assert.ok(L.some((c) => c.r === 3) && L.filter((c) => c.r === 1).length > 1); }
  for (const c of Object.values(CHARM)) if (!c.k) assert.ok(COMMON.includes(c.f), c.n);
});

test("鬼札: 3つのうち1つが自分のクラスの専用。ほかのクラスの専用は奪った時だけ", () => {
  const r = rng(77), all = new Set(); for (const me of Object.keys(TRAIT)) for (let n = 0; n < 150; n++) {
    const mk = n % 2 ? { 3: "rai" } : {}, own = Object.keys(CHARM).filter((c) => !CHARM[c].k && r() < 0.1), T = { me, s: n % 6, ch: own, mk }, L = charms(T, r), S = L.filter((c) => CHARM[c].k); assert.equal(L.length, me === "moku" ? 4 : 3); assert.equal(S.length, 1); if (me === "nue") { all.add(CHARM[S[0]].k); if (!(n % 2)) assert.notEqual(CHARM[S[0]].k, "hori", "札効果が無いのに彫り師の専用"); } else assert.equal(CHARM[S[0]].k, classOf(me));
    const st = charms(T, r, ["ana"]); assert.equal(st[0], "ana"); assert.equal(new Set(st).size, st.length); assert.ok(st.slice(1).every((c) => !CHARM[c].k || me === "nue" || CHARM[c].k === classOf(me)));
  } assert.equal(all.size, 5, "異形はどのクラスも引ける");
  // 専用や共通を取りつくしても止まらない
  for (const me of ["oni", "nue"]) { const T = { me, s: 5, ch: [], mk: { 3: "rai" } }; for (let n = 0; n < 40; n++) { const L = charms(T, r); if (T.ch.length < 62) assert.equal(new Set(L).size, 3); T.ch.push(L[0]); } }
});

test("鬼札: 彫り師は1局目から札効果を1枚もらう", () => {
  assert.ok(early("kaji") && early("biwa") && !early("oni")); const g = new Oni({ seats: [{}, {}], seed: 33 }); g.input(0, { t: "lead", id: "biwa" }); g.input(1, { t: "lead", id: "oni" }); const [a, b] = [0, 1].map((i) => g.intro(i).gift); assert.ok(a.mk.flat().every((q) => q.C.length === 1)); assert.equal(b.mk, null);
  g.input(0, { t: "got", c: a.ch[0][0], m: 0 }); g.input(1, { t: "got", c: b.ch[0][0] }); assert.equal(g.ph, "play"); assert.equal(Object.keys(g.G.p[0].mk).length, 1); const r = rng(4); for (let n = 0; n < 40; n++) for (const [ch, k] of [[[], 0], [["kasane"], 1]]) for (const q of marks({ s: 5, mk: {}, ch }, r)) assert.equal(q.C.length, MARK[q.k].k + k);
});

test("鬼札: 新しい専用お守りの数字", () => {
  const W = (ch, o = {}, foe = {}) => { const G = G2(ch); Object.assign(G.p[0], { cap: RED, ...o }); Object.assign(G.p[1], foe); return worth(G, 0); }, five = [2, 3, 6, 7];
  assert.equal(W(["michi"]).pts, 6); assert.equal(W(["michi"], {}, { life: 59 }).pts, 10); assert.equal(W(["mukizu"], { life: 48 }).mul, 4); assert.equal(W(["mukizu"], { life: 47 }).mul, 1); assert.equal(W(["sente"], { hand: five }).pts, 10); assert.equal(W(["sente"], { hand: five.slice(1) }).pts, 6); assert.equal(W(["denko"], { hand: five }).mul, 4);
  const mk = { 1: "rai", 5: "rai", 9: "rai", 40: "rai" }; assert.equal(W(["naire"], { mk }).pts, 9); assert.equal(W(["soshin"], { mk }).mul, 4); assert.equal(W(["soshin"], { mk: { 1: "rai", 5: "rai" } }).mul, 1);
  const hit = (cap, d) => { const G = G2([], ["kyomon"]); Object.assign(G.p[1], { cap, mk }); return reach(G, 0, d).d; }; assert.equal(hit([1, 5], 11), 6); assert.equal(hit([1], 11), 11);
  const sum = (ch, o, t, by) => { let n = 0, bad = 0; for (let s = 1; s <= 60; s++) for (const q of log("a", ch, [], { seed: s, life: 500, max: 999, ...o })[1]) if (q.t === t && q.i === 0 && q.fx.some((f) => f.c === by)) { n++; if (q.n < 1) bad++; } assert.equal(bad, 0); return n; };
  const many = Object.fromEntries(Array.from({ length: 16 }, (_, k) => [k * 3, "haku"])), yes = { koi: (q) => q.i === 0 }; assert.ok(sum(["sumi"], { mk: many }, "zap", "sumi") > 40); assert.ok(sum(["gofu"], { mk: many }, "heal", "gofu") > 40); assert.ok(sum(["ochiba"], {}, "heal", "ochiba") > 40); assert.ok(sum(["chohatsu"], yes, "zap", "chohatsu") > 10); assert.ok(sum(["shoki"], {}, "zap", "shoki") > 40); assert.ok(sum(["nami"], yes, "yobi", "nami") > 5); assert.ok(sum(["shoki", "sasoi"], {}, "zap", "sasoi") > 40); assert.ok(sum(["goraiko"], yes, "koi", "goraiko") > 3);
  const G = G2(["oki"], [], 30); G.p[0].max = 60; G.p[0].sore = 1; assert.equal(deal(G, rng(1)).next().value.fx.find((f) => f.c === "oki").v, "命+6"); assert.equal(G.p[0].life, 36); const N = G2(["oki"], [], 30); N.p[0].max = 60; assert.ok(!deal(N, rng(1)).next().value.fx.length);
  for (let s = 1; s <= 40; s++) { const G = G2(["kokuin"]); G.p[0].mk = { 7: "rai", 30: "rai" }; deal(G, rng(s)).next(); assert.ok(G.p[0].hand.some((c) => G.p[0].mk[c])); assert.equal(G.p[0].hand.length, 8); }
});
