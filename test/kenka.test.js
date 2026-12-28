import test from "node:test";
import assert from "node:assert/strict";
import { Kenka } from "../src/kenka.js";
import { kenka as brain } from "../src/kenka-brain.js";
import { rng } from "../src/rng.js";
import { CARDS, Duel, GOAL, GOKUI, HAND, KI, LEADER, RELIC, THIN, axes, cost, deck, fit, fresh, gain, live, mastery, omens, ops, paired, suits, tell, WAZA } from "../public/kenka-core.js";
const PLACE = ["sai", "torii", "kama", "yoi", "enma"];
const ALL = Object.keys(LEADER), DT = 1 / Kenka.fps;
function play(seed, { cls = [], goal = GOAL, cpu = [true, true], max = 1800, each } = {}) {
  const g = Object.assign(new Kenka({ seats: cpu.map((c) => ({ cpu: c })), seed, goal }), brain); let t = 0; cls.forEach((c, i) => c && g.input(i, { t: "cls", c }));
  while (!g.over && t < max) { g.drive(DT); g.tick(DT); t += DT; each?.(g, t); } return { g, t };
}
const duel = (a, b, seed = 1) => { const r = rng(seed); return new Duel([a, b].map((cls) => ({ cls, deck: deck(cls), rel: [] })), r, 1); };

test("喧嘩札: どのリーダーの組でも決着し、だいたい10分以内に終わる", (t) => {
  const T = [], W = [0, 0]; for (const [n, a] of ALL.entries()) for (const b of ALL.slice(n + 1)) for (let s = 0; s < 3; s++) { const { g, t: sec } = play(s * 31 + n * 7 + b.length, { cls: s % 2 ? [b, a] : [a, b] }); assert.ok(g.over, `${a} 対 ${b}`); assert.equal(g.pl[g.over.win].wins, GOAL); assert.ok(g.pl[1 - g.over.win].wins < GOAL); assert.equal(g.over.rank[0].i, g.over.win); W[g.over.win]++; T.push(sec / 60); }
  const avg = T.reduce((a, b) => a + b) / T.length; t.diagnostic(`平均${avg.toFixed(1)}分 最長${Math.max(...T).toFixed(1)}分 席の勝ち${W.join("/")}`); assert.ok(avg < 10 && Math.max(...T) < 18); assert.ok(W[0] && W[1]);
});

test("喧嘩札: 先に取る数を変えられる", () => { for (const goal of [1, 2]) { const { g } = play(5 + goal, { goal }); assert.equal(g.pl[g.over.win].wins, goal); } });

test("喧嘩札: 攻撃は次の番のおわりに当たり、盾が先に減る", () => {
  const d = duel("oni", "mukuro"); d.sd[0].hand = [fresh("kiru")]; d.sd[1].hand = []; const hp = d.sd[1].hp; assert.ok(d.use(0, d.sd[0].hand[0].u)); const n = d.sd[1].next; assert.ok(n > 0); d.land(); assert.equal(d.sd[1].hp, hp); assert.equal(d.sd[1].inc, n); d.open(); d.sd[1].tate = 2; d.sd[1].hand = []; d.land(); assert.equal(d.sd[1].hp, hp - (n - 2));
});

test("喧嘩札: 札も護符も全部使え、どれにも説明がある", () => {
  for (const c of Object.values(CARDS)) for (const up of [0, 1]) for (const cls of c.cls === "-" ? ALL : [c.cls].filter((k) => ALL.includes(k))) { const d = duel(cls, "oni", 3), q = fresh(c.id, up); d.sd[0].hand = [q]; d.sd[0].ki = 9; const e = d.use(0, q.u); assert.ok(e && e.ev.length, c.name); assert.equal(d.sd[0].ki >= 9 - cost(q), true); assert.ok(tell(c.ops).every((s) => typeof s === "string" && s && !s.includes("undefined")), c.name); }
  for (const id of Object.keys(RELIC)) { const r = rng(2), d = new Duel([{ cls: "oni", deck: deck("oni"), rel: [id] }, { cls: "kumo", deck: deck("kumo"), rel: [] }], r, 1); for (let n = 0; n < 6 && d.over < 0; n++) { for (const i of [0, 1]) for (const c of [...d.sd[i].hand]) d.use(i, c.u); d.land(); if (d.over < 0) d.open(); } for (const x of d.sd) for (const k of ["hp", "tate", "ki", "doku", "next"]) assert.ok(Number.isFinite(x[k]), `${id} ${k}`); }
  for (const [id, q] of Object.entries(LEADER)) { assert.ok(q.name && q.trait && q.line && q.way, id); const d = duel(id, "oni", 4); d.sd[0].ult = 99; assert.ok(d.burst(0), id); assert.equal(d.burst(0), null); }
});

test("喧嘩札: 護符は書いてある通りに効く。使い道のない護符は出さない", () => {
  const pit = (cls, rel, o = "oni") => { const r = rng(4); return new Duel([{ cls, deck: deck(cls), rel: [rel] }, { cls: o, deck: deck(o), rel: [] }], r, 1); }, give = (d, L) => { d.sd[0].hand = L.map((id) => fresh(id)); d.sd[0].ki = 9; }, all = (d) => { for (const c of [...d.sd[0].hand]) d.use(0, c.u); };
  { const d = pit("oni", "rokumon"), x = d.sd[0]; x.inc = 999; d.land(); assert.equal(x.hp, 1); assert.equal(d.over, -1); d.open(); x.inc = 999; d.land(); assert.equal(d.over, 1, "2度目はない"); assert.equal(new Duel([{ cls: "oni", deck: deck("oni"), rel: ["rokumon"], paid: 1 }, { cls: "oni", deck: deck("oni"), rel: [] }], rng(1), 1).sd[0].paid, 1); }
  { const d = pit("oni", "hannya"), x = d.sd[0], a = d.blow(0, 5, 1)[0]; x.hp = Math.floor(x.max / 2); assert.equal(d.blow(0, 5, 1)[0], a + 4); } { const d = pit("oni", "tessen"), a = d.blow(0, 5, 1)[0]; d.sd[0].tate = 12; assert.equal(d.blow(0, 5, 1)[0], a + 4); }
  { const d = pit("oni", "soroban"); d.sd[0].ki = 2; d.land(); d.open(); assert.equal(d.sd[0].ki, KI + 2); } { const d = pit("mukuro", "neko"); give(d, ["kiru", "kiru", "kiru", "kiru"]); all(d); const plain = pit("mukuro", "kame"); give(plain, ["kiru", "kiru", "kiru", "kiru"]); all(plain); assert.equal(d.sd[1].next - plain.sd[1].next, 8, "8は毎番1度だけ"); }
  { const d = pit("kumo", "koro"); d.sd[1].doku = 12; d.land(); d.open(); assert.equal(d.sd[0].ki, KI + 1); } { const d = pit("kumo", "shita"); d.sd[1].doku = 0; d.venom(0, 2); d.venom(0, 2); assert.equal(d.sd[1].doku, 5); }
  { const d = pit("tengu", "furin"); assert.equal(d.sd[0].kaze, 2); } { const d = pit("tengu", "uchiwa"); d.sd[0].kaze = 9; d.run(0, [["wr", 0]], null, []); assert.equal(d.sd[0].kaze, 3); }
  for (const cls of ALL) for (let s = 0; s < 40; s++) { const r = rng(s + 1), L = Object.keys(RELIC).map((k) => [r(), k]).sort((a, b) => a[0] - b[0]).map((q) => q[1]), [a, b] = omens(deck(cls), L); assert.ok(RELIC[a] && RELIC[b] && a !== b); assert.ok(![a, b].some((k) => ["furin", "uchiwa"].includes(k)) || cls === "tengu"); assert.ok(![a, b].some((k) => ["koro", "shita"].includes(k)) || cls === "kumo", `${cls} ${a} ${b}`); }
});

test("喧嘩札: 場所は決闘ごとに変わり、あと1勝どうしなら閻魔の庁", () => { const seen = new Set(); for (let s = 1; s < 9; s++) { let was = null, n = 0; play(s, { goal: 3, each(g) { if (!g.n || g.n === n) return; n = g.n; const at = g.state(0).at; assert.ok(PLACE.includes(at)); assert.notEqual(at, was); assert.equal(at === "enma", g.pl.every((p) => p.wins === 2)); was = at; seen.add(at); } }); } assert.equal(seen.size, 5); });

test("喧嘩札: 札を足しても、山札はふくらまない", () => { for (const cls of ALL) { const D = deck(cls), n = D.length, L = Object.values(CARDS).filter((c) => c.r !== "s" && (c.cls === cls || c.cls === "-")).map((c) => c.id); for (const id of L.slice(0, 6)) gain(D, id); assert.ok(D.length <= n + 1, `${cls} ${n}→${D.length}`); } });

test("喧嘩札: 相手の手札と、相手が選ぶ札は送らない", () => {
  let seen = 0; play(9, { goal: 2, each(g) { for (const i of [0, 1]) { const s = g.state(i), o = g.pl[1 - i]; if (s.duel) { assert.equal("hand" in s.duel.sd[1], false); assert.equal(s.duel.sd[1].cards, g.d.sd[1 - i].hand.length); const mine = new Set(s.duel.hand.map((c) => c.u)); assert.ok(g.d.sd[1 - i].hand.every((c) => !mine.has(c.u))); seen++; } if (s.offer) assert.equal(s.offer, g.pl[i].offer); if (s.ph === "grow") assert.equal(JSON.stringify(s).includes('"foe":"' + o.st), true); } } }); assert.ok(seen > 100);
});

test("喧嘩札: 山札の中身は自分のぶんだけ見え、来る順はわからない。挑発は続けて出せない", () => {
  let seen = 0, mixed = 0; play(11, { goal: 1, each(g) { if (g.ph !== "play") return; const s = g.state(0).duel, D = g.d.sd[0], ids = D.deck.map((c) => c.id); assert.deepEqual(s.pile[0].map((c) => c[0]), [...ids].sort()); assert.equal(s.pile[1].length, D.disc.length); assert.equal("pile" in s.sd[1] || "deckIds" in s.sd[1], false); if ([...ids].sort().join() !== ids.join()) mixed++; seen++; } }); assert.ok(seen > 50 && mixed > 20);
  const q = new Kenka({ seats: [{}, {}], seed: 1 }); q.input(0, { t: "yell" }); assert.equal(q.pl[0].yells, 0); q.input(0, { t: "cls", c: "oni" }); q.input(1, { t: "cls", c: "kumo" }); for (let n = 0; n < 60 && q.ph !== "play"; n++) q.tick(DT); for (let n = 0; n < 9; n++) q.input(0, { t: "yell" }); assert.deepEqual([q.state(0).yell, q.state(1).yell], [[1, 0], [0, 1]]); for (let n = 0; n < 30; n++) q.tick(DT); q.input(0, { t: "yell" }); assert.equal(q.pl[0].yells, 2); for (const k of ALL) assert.ok(LEADER[k].yell.length > 2);
});

test("喧嘩札: 相性の目印は、いまの山札にある札の名前を言う", () => {
  let n = 0; for (const cls of ALL) for (const extra of [[], ["hyaku", "kiri"], ["soude", "tateuchi", "tokasu"]]) { const D = deck(cls); for (const id of extra) gain(D, id); const own = new Set(D.map((c) => CARDS[c.id].name)); for (const id in CARDS) { const f = fit(D, id, cls); if (!f) continue; n++; assert.ok(own.has(f[0]) && f[0] !== CARDS[id].name && f[1], `${id} ${f}`); } for (const id in RELIC) { const f = suits(D, id); if (f) assert.ok(own.has(f[0]), id); } } assert.ok(n > 40);
  assert.ok(fit(deck("oni"), "hyaku", "oni")); assert.equal(fit(deck("kumo"), "hyaku", "kumo"), null); assert.ok(fit(deck("kumo"), "moudoku", "kumo"));
});

test("喧嘩札: 放置しても止まらず、おかしな入力は無視する", () => {
  const { g } = play(4, { cpu: [false, true], max: 7200 }); assert.ok(g.over); assert.equal(g.over.win, 1);
  const q = new Kenka({ seats: [{}, {}], seed: 1 }); for (const m of [{ t: "cls", c: "__proto__" }, { t: "cls", c: "ghost" }, { t: "use", u: "x" }, { t: "take", n: "a" }, { t: "boon", n: 99 }, { t: "ult" }, { t: "done" }, { t: "?" }]) q.input(0, m); assert.equal(q.pl[0].cls, null);
  q.input(0, { t: "cls", c: "oni" }); q.input(1, { t: "cls", c: "kumo" }); for (let n = 0; n < 60 && q.ph !== "play"; n++) q.tick(DT); assert.equal(q.ph, "play"); assert.equal(q.d.sd[0].hand.length, HAND); assert.equal(q.d.sd[0].ki, KI); for (const m of [{ t: "use", u: -1 }, { t: "use" }, { t: "use", u: q.d.sd[1].hand[0].u }, { t: "ult" }]) q.input(0, m); assert.equal(q.d.sd[0].hand.length, HAND); q.input(0, { t: "done" }); q.input(0, { t: "use", u: q.d.sd[0].hand[0].u }); assert.equal(q.d.sd[0].hand.length, HAND);
});

test("喧嘩札: 2人とも放置しても、いつか終わる", () => { const { g, t } = play(2, { cpu: [false, false], goal: 1, max: 3600 }); assert.ok(g.over, `${(t / 60).toFixed(1)}分たっても終わらない`); });

test("山札の型: 仕込み3枚と決め手2枚でそろう", () => {
  const D = deck("oni"), A = axes(D, "oni")[0]; assert.deepEqual([A.k, A.on, A.full, A.lack], ["i", 3, false, "決め手がほしい"]); gain(D, "hyaku"); assert.equal(axes(D, "oni")[0].on, 4); gain(D, "renda"); const B = axes(D, "oni")[0]; assert.ok(B.full && B.on === 5 && !B.lack);
  // 満ちると極意が働く
  const pit = (D, cls) => new Duel([{ cls, deck: D, rel: [] }, { cls: "oni", deck: deck("oni"), rel: [] }], rng(3), 2), d = pit(D, "oni"); assert.equal(d.sd[0].gok, "i"); assert.equal(d.sd[0].ikari, GOKUI.i[3]); assert.equal(d.sd[1].gok, null); assert.equal(d.sd[1].ikari, 0);
  const full = { kitsune: ["kurenai", "kage", "hayate", "hayate"], mukuro: ["baizo", "oshi", "teppeki", "teppeki"], kumo: ["moudoku", "tokasu", "nuru", "nuru"], tengu: ["tatsumaki", "kazakiri", "habataki", "habataki"] };
  for (const [c, L] of Object.entries(full)) { const D = deck(c); for (const id of L) gain(D, id); const k = mastery(D, c); assert.ok(k, c); const q = pit(D, c).sd[0]; assert.equal(q.gok, k); assert.equal(q.pw[GOKUI[k][2]], GOKUI[k][3], c); }
  for (const c in LEADER) { const L = axes(deck(c), c); assert.equal(L.length, 5); assert.equal(L[0].k, { oni: "i", kitsune: "z", mukuro: "g", kumo: "p", tengu: "w" }[c], c); assert.ok(!L[0].full, c); }
});

test("喧嘩札: 風は残すほどふくらみ、放つと全部まとめて1発になる", () => {
  const d = duel("tengu", "mukuro"), x = d.sd[0], o = d.sd[1]; const use = (id) => { x.hand = [fresh(id)]; x.ki = 5; return d.use(0, x.hand[0].u); }; use("oikaze"); assert.equal(x.kaze, 5); d.land(); assert.equal(x.kaze, 8); d.open(); use("oikaze"); assert.equal(x.kaze, 13);
  const n = o.next; use("kazayoke"); assert.deepEqual([x.tate, x.kaze], [17, 13]); use("kamaitachi"); assert.deepEqual([o.next - n, x.kaze], [17, 0]); assert.equal(o.nhits, 1); o.tate = 21; x.doku = 7; use("kazakiri"); assert.deepEqual([o.tate, x.doku], [10, 3]); d.land(); assert.equal(x.kaze, 0);
  const e = duel("tengu", "oni"); e.sd[0].kaze = 20; e.sd[0].ult = 99; e.burst(0); assert.deepEqual([e.sd[1].next, e.sd[0].kaze], [32, 0]);
});

test("喧嘩札: 極の札と奥義には、専用の演出がある", async () => {
  globalThis.Path2D ||= class { moveTo() {} arc() {} closePath() {} lineTo() {} }; const { UNI, CUE } = await import("../public/kenka-fx.js");
  for (const id of [...Object.keys(LEADER), ...Object.values(CARDS).filter((c) => c.r === "g").map((c) => c.id)]) { assert.ok(UNI[id]?.T <= 1.2 && (UNI[id].front || UNI[id].back), id); assert.ok(CUE[id]?.length, id); }
});
test("喧嘩札: 合わせ技は、決まった2枚を同じ番に使うと、順番によらず1回だけ起きる", () => {
  assert.equal(new Set(WAZA.map((w) => w.name)).size, WAZA.length); assert.equal(new Set(WAZA.map((w) => [...w.need].sort().join())).size, WAZA.length);
  for (const { name, need, ops: o } of WAZA) { const [a, b] = need.map((id) => CARDS[id]); assert.ok(a && b && a !== b, name); assert.ok(a.cls === b.cls || a.cls === "-" || b.cls === "-", `${name}は1人のリーダーでそろう`); assert.ok(a.cost + b.cost <= KI + 1, `${name}は1番で打てる`); assert.ok(tell(o).every((s) => s), name); }
  for (const c in LEADER) assert.ok(WAZA.some((w) => w.need.every((id) => LEADER[c].start.includes(id))), "どのリーダーも、始めから1つ持つ");
  const play = (L) => { const d = new Duel([{ cls: "oni", deck: deck("oni"), rel: [] }, { cls: "mukuro", deck: deck("mukuro"), rel: [] }], rng(5)); d.sd[0].ki = 9; d.sd[0].hand = L.map((id) => fresh(id)); return [d, [...d.sd[0].hand].map((c) => d.use(0, c.u))]; };
  const n = WAZA.findIndex((w) => w.name === "鬼哭"); for (const L of [["otake", "rensen"], ["rensen", "otake"]]) { const [, e] = play(L); assert.equal(e[0].wz, undefined); assert.deepEqual(e[1].wz, [n]); }
  const [d, e] = play(["otake", "rensen", "otake", "rensen"]); assert.deepEqual(e.map((x) => !!x.wz), [false, true, false, false], "同じ番に2回は起きない"); const next = d.sd[0]; assert.deepEqual(next.wz, [n]); d.land(); d.open(); assert.deepEqual([next.did, next.wz], [[], []], "次の番には、また打てる");
  assert.deepEqual(paired("kiru", ["mamoru"]), []); assert.equal(fit(deck("oni"), "kanabo", "oni")[2], "地獄落とし");
});
test("喧嘩札: もらう札は、上限までの好きな枚数。0枚でもよい", () => {
  for (const [n, want] of [[[], 0], [[2], 1], [[1, 3], 2], [[0, 1, 2, 3, 4], 3], [[1, 1, 9, -1, "x"], 2]]) { const k = new Kenka({ seats: [{}, {}], seed: 4, goal: 3 }); k.input(0, { t: "cls", c: "oni" }); k.input(1, { t: "cls", c: "kumo" }); while (k.ph !== "play") k.tick(0.1); k.d.sd[0].hp = 1; k.d.sd[0].inc = 99; k.shut(0); k.shut(1); while (k.ph !== "grow") k.tick(0.1); const p = k.pl[0], had = p.deck.map((c) => c.u), of = [...p.offer]; assert.equal(p.picks, 3); k.input(0, { t: "take", n }); const got = p.deck.filter((c) => !had.includes(c.u)); assert.equal(got.length, want, JSON.stringify(n)); assert.ok(got.every((c) => of.includes(c.id))); assert.equal(p.st, "boon"); }
});
test("喧嘩札: 点検で見つかった不具合が戻らない", () => {
  const duel = (cls, rel, extra = [], n = 1, seed = 5) => new Duel([{ cls, deck: [...deck(cls), ...extra.map((id) => fresh(id))], rel }, { cls: "mukuro", deck: deck("mukuro"), rel: [] }], rng(seed), n);
  { const d = duel("oni", ["neko"]), x = d.sd[0]; x.ki = 9; x.hand = ["kiru", "kiru", "kiru"].map((id) => fresh(id)); d.use(0, x.hand[0].u); d.use(0, x.hand[0].u); x.ult = 99; assert.deepEqual(d.burst(0).ev.at(-1).slice(0, 2), ["a", 8], "奥義が3度目でも、猫の爪が出る"); assert.equal(d.use(0, x.hand[0].u).ev.length, 1); }
  { const d = duel("kumo", ["shita"]), x = d.sd[0]; x.ki = 9; x.hand = ["dokuga", "dokuga"].map((id) => fresh(id)); for (const add of [1, 0]) { const c = x.hand[0], show = live(d, 0, c)[0][1], had = d.sd[1].doku; assert.equal(show, 3 + add); d.use(0, c.u); assert.equal(d.sd[1].doku - had, show, "札の数と、与えた毒が同じ"); } }
  for (let s = 1; s < 60; s++) { const d = duel("oni", [], ["ashura", "ashura"], 6, s), top = d.sd[0]; const seen = [...top.hand, ...top.deck.slice(-HAND)].filter((c) => c.id === "ashura").length; assert.equal(seen, 2, "極が2枚でも、2番目までに来る"); }
  for (const c of Object.values(CARDS)) assert.ok(cost({ id: c.id, up: 1 }) < cost({ id: c.id, up: 0 }) || JSON.stringify(ops({ id: c.id, up: 1 })) !== JSON.stringify(ops({ id: c.id, up: 0 })), `${c.name}も、鍛えて強くなる`);
  { const k = new Kenka({ seats: [{}, {}], seed: 4, goal: 3 }); k.input(0, { t: "cls", c: "oni" }); k.input(1, { t: "cls", c: "kumo" }); k.still = 3; while (k.ph !== "play") k.tick(0.1); assert.equal(k.still, 0, "放置の数えは、決闘ごとに初めから"); }
});
test("喧嘩札: 余った枚数だけ、山札の札を手放せる", () => {
  const grow = () => { const k = new Kenka({ seats: [{}, {}], seed: 4, goal: 3 }); k.input(0, { t: "cls", c: "oni" }); k.input(1, { t: "cls", c: "kumo" }); while (k.ph !== "play") k.tick(0.1); k.d.sd[0].hp = 1; k.d.sd[0].inc = 99; k.shut(0); k.shut(1); while (k.ph !== "grow") k.tick(0.1); return k; };
  { const k = grow(), p = k.pl[0], [a, b] = [p.deck[0].u, p.deck[9].u], n = p.deck.length; assert.equal(p.picks, 3); k.input(0, { t: "take", n: [1], x: [0, 9, 3] }); assert.ok(!p.deck.some((c) => c.u === a || c.u === b), "えらんだ2枚が抜ける"); assert.equal(p.deck.length, n - 2, "3枚目は枠が足りず残る。もらった1枚は初めの札と入れかわる"); assert.equal(p.st, "boon"); }
  { const k = grow(), p = k.pl[0]; p.deck = p.deck.slice(0, THIN + 1); k.input(0, { t: "take", n: [], x: [0, 1, 2] }); assert.equal(p.deck.length, THIN, "8枚より細くならない"); }
  for (const x of ["a", [99, -1, "z", null], { length: 3 }, [[0]]]) { const k = grow(), p = k.pl[0], n = p.deck.length; k.input(0, { t: "take", n: [], x }); assert.ok(p.deck.length >= n - 1 && p.deck.every(Boolean)); assert.equal(p.st, "boon"); }
});
