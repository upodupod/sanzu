import test from "node:test";
import assert from "node:assert/strict";
import { Kenka } from "../src/kenka.js";
import { kenka as brain, think, WIT } from "../src/kenka-brain.js";
import { rng } from "../src/rng.js";
import { Bout, CARDS, GOAL, HAND, KI, KIMAX, LEADER, MOON, RELIC, SHORT, TAME, THIN, ULT, axis, deck, fit, fresh, gain, gloss, mock, num, ops, say, suits, tally, tell } from "../public/kenka-core.js";
import { EYE, HEAVY, HEN, SPIKE, TOP } from "../public/kenka-cast.js";
const PLACE = ["sai", "torii", "kama", "yoi", "enma"];
const ALL = Object.keys(LEADER), DT = 1 / Kenka.fps;
function play(seed, { cls = [], goal = GOAL, cpu = [true, true], max = 1800, each } = {}) {
  const g = Object.assign(new Kenka({ seats: cpu.map((c) => ({ cpu: c })), seed, goal }), brain); let t = 0; cls.forEach((c, i) => c && g.input(i, { t: "cls", c }));
  while (!g.over && t < max) { g.drive(DT); g.tick(DT); t += DT; each?.(g, t); } return { g, t };
}
const bout = (a = "oni", b = "mukuro", rel = [[], []], seed = 1) => new Bout([a, b].map((cls, i) => ({ cls, deck: deck(cls), rel: rel[i] })), rng(seed));
// 2人の手を決めてぶつける。手は札の id か "tame" か "ult"
const hit = (d, ...A) => d.clash(A.map((a, i) => { if (a === "tame" || a === "ult") return a; const c = fresh(a.replace("+", ""), +a.endsWith("+")); d.sd[i].hand.push(c); d.sd[i].ki = 8; return c.u; }));
// i の人を、次の1手で負けさせる
const beat = (k, i) => { const c = fresh("daijo"); k.d.sd[i].hp = 1; k.d.sd[1 - i].ki = 8; k.d.sd[1 - i].hand[0] = c; k.input(i, { t: "go", a: "tame" }); k.input(1 - i, { t: "go", a: c.u }); };
const ready = (a = "oni", b = "kumo") => { const k = new Kenka({ seats: [{}, {}], seed: 4, goal: 3 }); k.input(0, { t: "cls", c: a }); k.input(1, { t: "cls", c: b }); while (k.ph !== "play") k.tick(DT); return k; };

test("喧嘩札: どのリーダーの組でも決着し、だいたい10分以内に終わる", (t) => {
  const T = [], W = [0, 0]; for (const [n, a] of ALL.entries()) for (const b of ALL.slice(n + 1)) for (let s = 0; s < 3; s++) { const { g, t: sec } = play(s * 31 + n * 7 + b.length, { cls: s % 2 ? [b, a] : [a, b] }); assert.ok(g.over, `${a} 対 ${b}`); assert.equal(g.pl[g.over.win].wins, GOAL); assert.ok(g.pl[1 - g.over.win].wins < GOAL); assert.equal(g.over.rank[0].i, g.over.win); W[g.over.win]++; T.push(sec / 60); }
  const avg = T.reduce((a, b) => a + b) / T.length; t.diagnostic(`平均${avg.toFixed(1)}分 最長${Math.max(...T).toFixed(1)}分 席の勝ち${W.join("/")}`); assert.ok(avg < 10 && Math.max(...T) < 18); assert.ok(W[0] && W[1]);
});

test("喧嘩札: 先に取る数を変えられる", () => { for (const goal of [1, 2]) { const { g } = play(5 + goal, { goal }); assert.equal(g.pl[g.over.win].wins, goal); } });

test("喧嘩札: 赤と赤は差、赤と青は防いだ残り、赤と黄はまるごと", () => {
  let d = bout(), h = hit(d, "kiru", "iai"); assert.deepEqual([h[0].dmg, h[1].dmg], [0, 3]); d = bout(); h = hit(d, "kiru", "kiru"); assert.deepEqual([h[0].dmg, h[1].dmg], [0, 0]);
  d = bout(); h = hit(d, "daijo", "mamoru"); assert.deepEqual([h[1].dmg, h[1].block], [9, false]); d = bout("oni", "oni"); const ki = d.sd[1].ki; h = hit(d, "iai", "mamoru"); assert.deepEqual([h[1].dmg, h[1].block], [0, true]); assert.equal(d.sd[1].ki, Math.min(KIMAX, 9), "防ぎきれば気+1");
  d = bout(); h = hit(d, "kiru", "tame"); assert.equal(h[1].dmg, 9); assert.equal(d.sd[1].ki, KI + TAME, "傷を受けても溜まる"); d = bout("mukuro", "oni"); h = hit(d, "honetate", "tame"); assert.deepEqual([h[0].dmg, h[1].dmg, d.sd[0].ar], [0, 0, 9]);
});

test("喧嘩札: 同じ手でも、席の左右で結果が変わらない", () => { for (const id in CARDS) for (const o of ["kiru", "mamoru", "tame"]) { const a = bout("oni", "oni", undefined, 3), b = bout("oni", "oni", undefined, 3), x = hit(a, id, o), y = hit(b, o, id); assert.deepEqual([x[0].dmg, x[1].dmg, x[0].hp, x[1].hp], [y[1].dmg, y[0].dmg, y[1].hp, y[0].hp], `${id} 対 ${o}`); } });

test("喧嘩札: 鎧、毒、力、次の攻め、連", () => {
  let d = bout(); d.sd[1].ar = 5; let h = hit(d, "kiru", "tame"); assert.deepEqual([h[1].ar, h[1].dmg, d.sd[1].ar], [5, 4, 0]);
  d = bout("oni", "tengu"); d.sd[1].po = 4; h = hit(d, "mamoru", "mamoru"); assert.deepEqual([h[1].psn, d.sd[1].po], [4, 4], "毒は消えない"); const had = d.sd[1].hp; hit(d, "mamoru", "mamoru"); assert.equal(d.sd[1].hp, had - 4);
  d = bout("tengu", "oni"); d.sd[0].st = 3; d.sd[0].nx = 5; h = hit(d, "kiru", "mamoru"); assert.equal(h[0].n, 17); assert.equal(d.sd[0].nx, 0, "次の攻めは1回で使い切る"); h = hit(d, "kiru", "mamoru"); assert.equal(h[0].n, 12); hit(d, "tame", "mamoru"); assert.equal(d.sd[0].nx, 4, "鞍馬");
  d = bout("kitsune", "oni"); h = hit(d, "kitsunebi", "tame"); assert.equal(h[0].n, 6); h = hit(d, "kitsunebi", "tame"); assert.equal(h[0].n, 8); hit(d, "haneru", "tame"); assert.equal(d.sd[0].ren, 2, "連が切れない青"); hit(d, "kitsunebi", "teppeki"); assert.equal(d.sd[0].ren, 0, "防ぎきられたら切れる"); hit(d, "kitsunebi", "tame"); hit(d, "mamoru", "tame"); assert.equal(d.sd[0].ren, 0);
  d = bout("kumo", "oni"); hit(d, "kiru", "teppeki"); assert.equal(d.sd[1].po, 1, "絡新婦"); d = bout("oni", "oni"); hit(d, "tame", "kiru"); assert.equal(d.sd[0].st, 1, "羅刹"); d = bout(); h = hit(d, "tsurugi", "tokidome"); assert.equal(h[1].dmg, 26, "守りを貫く");
});

test("喧嘩札: あとから加わった8人の仕組み", () => {
  // 隠神: 黄で偽物が増え、傷を受ける番に1体消えて半分になる
  let d = bout("tanu", "oni"), h; assert.equal(d.sd[0].ni, 1); hit(d, "tame", "mamoru"); assert.equal(d.sd[0].ni, 2); h = hit(d, "tame", "tsurugi"); assert.equal(h[0].dmg, Math.ceil(h[1].n / 2)); assert.equal(d.sd[0].ni, 2, "1体消えて1体増える"); assert.ok(h[0].ev.some(([k]) => k === "fake")); d = bout("tanu", "oni"); h = hit(d, "teppeki", "kiru"); assert.equal(d.sd[0].ni, 1, "無傷なら減らない"); d = bout("tanu", "oni"); h = hit(d, "tame", "iai"); assert.equal(h[0].dmg, 0, "小さい傷なら消える"); for (let n = 0; n < 6; n++) hit(d, "tame", "mamoru"); assert.equal(d.sd[0].ni, TOP.ni);
  d = bout("tanu", "kitsune"); d.sd[0].po = 5; d.sd[1].ren = 2; h = hit(d, "tame", "tsurugi"); assert.deepEqual([h[0].psn, d.sd[1].ren], [3, 2], "毒も半分、連は伸びない"); h = hit(d, "mamoru", "teppeki"); assert.equal(h[0].psn, 5);
  // 清姫: 当てるたび締まり、相手の赤と青が下がる。0より下にはならない
  d = bout("hebi", "mukuro"); hit(d, "maki", "tame"); assert.equal(d.sd[1].sm, 2); h = hit(d, "tame", "kiru"); assert.equal(h[1].n, CARDS.kiru.n - 2); hit(d, "maki", "teppeki"); assert.equal(d.sd[1].sm, 2, "防ぎきられたら締まらない"); d.sd[1].sm = TOP.sm; h = hit(d, "maki", "tame"); assert.equal(d.sd[1].sm, TOP.sm); d.sd[1].sm = 99; assert.equal(hit(d, "tame", "kiru")[1].n, 0);
  // だたら: 気を2つ以上使う赤だけ重い
  d = bout("kaji", "oni"); assert.equal(hit(d, "otsuchi", "tame")[0].n, CARDS.otsuchi.n + HEAVY); assert.equal(hit(d, "tsuchi", "tame")[0].n, CARDS.tsuchi.n); d.sd[1].ar = 9; hit(d, "uchiwari", "tame"); assert.equal(d.sd[1].ar, 0, "鎧を割る");
  // 百目: 目の数だけ赤が強く、同じ色を続けた相手に傷
  d = bout("moku", "oni"); assert.equal(d.sd[0].ey, 2); h = hit(d, "nirami", "mamoru"); assert.deepEqual([h[0].n, h[1].back], [CARDS.nirami.n + 2, 0]); h = hit(d, "mamoru", "teppeki"); assert.equal(h[1].back, 2 * EYE); h = hit(d, "mamoru", "tame"); assert.equal(h[1].back, 0, "色を変えれば無傷");
  // 河童: 残した気が赤に乗る
  d = bout("kapa", "oni"); d.sd[0].hand.push(fresh("mizude")); d.sd[0].ki = 5; assert.equal(d.power(0, d.what(0, d.sd[0].hand.at(-1).u)), CARDS.mizude.n + 5); d.sd[0].hand.push(fresh("suiryu")); assert.equal(d.power(0, d.what(0, d.sd[0].hand.at(-1).u)), CARDS.suiryu.n + 4);
  // 芳一: 3番ごとに2倍
  d = bout("biwa", "oni"); assert.deepEqual([1, 2, 3, 4].map(() => hit(d, "bachi", "teppeki")[0].n / CARDS.bachi.n), [1, 1, 2, 1]); d = bout("biwa", "oni"); hit(d, "hayabiki", "teppeki"); assert.equal(d.beat(0), true, "拍へ進める札");
  // ろくろ首: 止められても半分は通る
  d = bout("kubi", "oni"); h = hit(d, "nameru", "teppeki"); assert.deepEqual([h[1].dmg, h[1].block], [Math.round(CARDS.nameru.n * SPIKE), true]); h = hit(d, "nameru", "tame"); assert.equal(h[1].dmg, CARDS.nameru.n);
  // 鵺: 色を変えるたび強く、続けたら0に戻る
  d = bout("nue", "oni"); hit(d, "sarutsume", "teppeki"); h = hit(d, "hebikawa", "tame"); assert.deepEqual([h[0].n, d.sd[0].hn], [CARDS.hebikawa.n + HEN, 1]); h = hit(d, "sarutsume", "teppeki"); assert.deepEqual([h[0].n, d.sd[0].hn], [CARDS.sarutsume.n + 2 * HEN, 2]); h = hit(d, "sarutsume", "teppeki"); assert.deepEqual([h[0].n, d.sd[0].hn], [CARDS.sarutsume.n, 0]);
});

test("喧嘩札: 札も護符も全部使え、どれにも説明がある", () => {
  for (const c of Object.values(CARDS)) for (const up of ["", "+"]) for (const o of ["kiru", "mamoru", "tame"]) { const d = bout(c.cls === "-" ? "oni" : c.cls, "oni", undefined, 3); d.sd[0].st = 2; d.sd[0].ar = 4; d.sd[0].nx = 3; d.sd[1].po = 1; const h = hit(d, c.id + up, o); assert.ok(d.sd.every((x) => ["hp", "ki", "st", "po", "ar", "nx", "ren"].every((k) => Number.isInteger(x[k]) && (k === "hp" || x[k] >= 0))), `${c.name} 対 ${o}`); assert.ok(d.sd[0].ki <= KIMAX && h[0].n >= 0); }
  for (const c of Object.values(CARDS)) { const q = { id: c.id, up: 0 }, u = { id: c.id, up: 1 }; assert.ok(tell(q).every((s) => s && !/undefined|NaN/.test(s)), c.name); assert.ok(c.ops.every(([k]) => SHORT[k]), c.name); assert.equal(gloss(q).some((s) => /undefined/.test(s)), false); assert.ok(num(u) > num(q) || tell(u).join() !== tell(q).join(), `${c.name}も、鍛えて強くなる`); if (c.t === "c") assert.equal(c.n + c.cost, 0, "黄に数も値段もない"); }
  for (const id in RELIC) { const d = bout("oni", "kumo", [[id], []], 2), r = rng(5); for (let n = 0; n < 14 && d.over < 0; n++) d.clash([0, 1].map((i) => { const L = d.sd[i].hand.filter((c) => d.can(i, c.u)); return L.length ? L[Math.floor(r() * L.length)].u : "tame"; })); assert.ok(d.sd.every((x) => Number.isFinite(x.hp + x.ki + x.ar)), id); assert.ok(RELIC[id][0] && RELIC[id][1]); }
  for (const id of ALL) { const q = LEADER[id]; assert.ok(q.name && q.trait && q.line && q.way && q.hp.length === 2, id); const d = bout(id, "oni", undefined, 4); assert.equal(d.can(0, "ult"), false); d.sd[0].ult = ULT; assert.ok(d.can(0, "ult")); assert.ok(d.what(0, "ult").ops.map(say).every((s) => s && !/undefined|NaN/.test(s)), "奥義の説明"); assert.ok(d.what(0, "tame").ops.map(say).every(Boolean)); d.clash(["ult", "tame"]); assert.equal(d.sd[0].ult, 0); }
});

test("喧嘩札: 護符は書いてある通りに効く", () => {
  const w = (id, o = "mamoru", card = "kiru", cls = "oni") => { const d = bout(cls, "oni", [[id], []], 4), h = hit(d, card, o); return [d, h]; }; assert.equal(w("toishi")[1][0].n, 11); assert.equal(w("bokuto")[1][0].n, 14); assert.equal(w("neko", "mamoru", "iai")[1][0].n, 10); assert.equal(w("neko")[1][0].n, 9); assert.equal(w("tessen", "kiru", "mamoru")[1][0].n, 11); assert.equal(w("kagami", "iai", "mamoru")[1][1].back, 8);
  { const d = bout("oni", "oni", [["rokumon"], []]); d.sd[0].hp = 3; hit(d, "tame", "daijo"); assert.deepEqual([d.sd[0].hp, d.over], [1, -1]); hit(d, "tame", "daijo"); assert.equal(d.over, 1, "2度目はない"); } { const d = bout("oni", "oni", [["tsubo", "hiuchi", "kame", "tabi", "soroban", "ema"], []]); assert.deepEqual([d.sd[1].po, d.sd[0].st, d.sd[0].ar, d.sd[0].hand.length, d.need[0], d.sd[0].max - d.sd[1].max], [1, 2, 12, HAND + 1, ULT - 2, 14]); }
  { const d = bout("oni", "oni", [["shita", "hannya"], []]); d.sd[1].po = 1; d.sd[0].hp = 5; assert.equal(hit(d, "kiru", "mamoru")[0].n, 17); } { const d = bout("oni", "oni", [["taiko", "furin"], []]); d.sd[0].hp = 10; hit(d, "tame", "mamoru"); assert.deepEqual([d.sd[0].st, d.sd[0].hp], [1, 13]); } { const d = bout("oni", "oni", [["kawa"], []]); d.sd[0].hp = 10; hit(d, "mamoru", "iai"); assert.equal(d.sd[0].hp, 14); }
});

test("喧嘩札: 画面の見通しと、サーバーの計算が同じ数になる", () => {
  let n = 0; const g = Object.assign(new Kenka({ seats: [{ cpu: true }, { cpu: true }], seed: 21 }), brain); while (!g.over) { g.drive(DT); let want = null; if (g.ph === "play" && g.pl.every((p) => p.act !== null)) { const T = g.pl.map((p, i) => g.d.what(i, p.act).t); want = [0, 1].map((i) => { const m = mock(JSON.parse(JSON.stringify(g.view(i)))), a = g.pl[i].act; assert.ok(m.can(0, a)); return m.power(0, m.what(0, a), T[1 - i]); }); } g.tick(DT); if (want) { assert.deepEqual(g.hit.map((h) => h.n), want); n++; } } assert.ok(n > 20);
});

test("喧嘩札: 手札に赤と青がいつもある。長びけば攻めが強まる", () => {
  for (let s = 0; s < 60; s++) for (const c of ALL) { const d = bout(c, "oni", undefined, s + 1), T = d.sd[0].hand.map((q) => CARDS[q.id].t); assert.ok(T.includes("a") && T.includes("d"), c); const n = d.sd[0].hand.length + d.sd[0].deck.length; for (let k = 0; k < 14 && d.over < 0; k++) { const L = d.sd[0].hand.filter((q) => CARDS[q.id].t === (k % 9 < 5 ? "a" : "d") && d.can(0, q.u)); d.clash([L[0]?.u ?? "tame", "tame"]); if (d.over < 0) { const U = d.sd[0].hand.map((q) => CARDS[q.id].t); assert.ok(U.includes("a") && U.includes("d"), `${c} ${k}番`); assert.equal(U.length, HAND); assert.equal(d.sd[0].hand.length + d.sd[0].deck.length + d.sd[0].disc.length, n); } } } const d = bout(); d.turn = MOON + 3; assert.equal(hit(d, "kiru", "mamoru")[0].n, 18);
  for (let s = 1; s < 60; s++) { const d = new Bout([{ cls: "oni", deck: [...deck("oni"), fresh("ashura"), fresh("ashura")], rel: [] }, { cls: "oni", deck: deck("oni"), rel: [] }], rng(s), 6), x = d.sd[0]; assert.equal([...x.hand, ...x.deck.slice(-9)].filter((c) => c.id === "ashura").length, 2, "極は早めに来る"); }
});

test("喧嘩札: 2人そろうまで出し直せる。時間切れなら「溜める」", () => {
  const k = ready(), [a, b] = k.d.sd[0].hand.filter((c) => k.d.can(0, c.u)); k.input(0, { t: "go", a: a.u }); k.input(0, { t: "go", a: b.u }); assert.equal(k.pl[0].act, b.u); k.tick(DT); assert.equal(k.ph, "play"); k.input(1, { t: "go", a: "tame" }); k.tick(DT); assert.equal(k.ph, "land"); assert.equal(k.hit[0].c.id, b.id); assert.deepEqual(k.pl.map((p) => p.act), [null, null]);
  const q = ready(); q.t = 0.05; q.tick(DT); assert.deepEqual([q.ph, q.hit[0].a, q.hit[1].a], ["land", "tame", "tame"]);
});

test("喧嘩札: おかしな入力は無視する。1人が放置しても終わる", () => {
  const { g } = play(4, { cpu: [false, true], max: 7200 }); assert.ok(g.over); assert.equal(g.over.win, 1);
  const q = new Kenka({ seats: [{}, {}], seed: 1 }); for (const m of [{ t: "cls", c: "__proto__" }, { t: "cls", c: "ghost" }, { t: "go", a: "x" }, { t: "go" }, { t: "take", n: "a" }, { t: "boon", n: 99 }, { t: "?" }]) q.input(0, m); assert.equal(q.pl[0].cls, null);
  const k = ready(), foe = k.d.sd[1].hand[0].u; k.d.sd[0].ki = 0; k.d.sd[0].hand[0] = fresh("daijo"); for (const a of [-1, undefined, null, "x", {}, [], foe, "ult", k.d.sd[0].hand[0].u, "__proto__"]) { k.input(0, { t: "go", a }); assert.equal(k.pl[0].act, null, String(a)); }
});

test("喧嘩札: 山札の中身は自分のぶんだけ見え、来る順はわからない。挑発は続けて出せない", () => {
  let seen = 0, mixed = 0; play(11, { goal: 1, each(g) { if (g.ph !== "play") return; const s = g.state(0).duel, D = g.d.sd[0], ids = D.deck.map((c) => c.id); assert.deepEqual(s.pile[0].map((c) => c[0]), [...ids].sort()); assert.equal(s.pile[1].length, D.disc.length); assert.equal("pile" in s.sd[1], false); if ([...ids].sort().join() !== ids.join()) mixed++; seen++; } }); assert.ok(seen > 50 && mixed > 0);
  const q = ready(); for (let n = 0; n < 9; n++) q.input(0, { t: "yell" }); assert.deepEqual([q.state(0).yell, q.state(1).yell], [[1, 0], [0, 1]]); for (let n = 0; n < 30; n++) q.tick(DT); q.input(0, { t: "yell" }); assert.equal(q.pl[0].yells, 2);
});

test("喧嘩札: 相性の目印と軸の枚数", () => {
  for (const cls of ALL) { const D = deck(cls), way = LEADER[cls].way; for (const id in CARDS) { const f = fit(D, id, cls); if (f) assert.ok(axis(id, cls).includes(f[0]) && f[1] > 1, id); } assert.ok(Object.values(CARDS).filter((c) => c.cls === cls && axis(c.id, cls).includes(way)).length > 5, `${way}の札が足りない`); assert.ok(tally(D, cls).some(([a]) => a === way), cls); }
  assert.equal(fit(deck("oni"), "moudoku", "oni"), null); assert.ok(fit(deck("kumo"), "moudoku", "kumo")); assert.ok(suits(deck("kumo"), "tsubo", "kumo")); assert.equal(suits(deck("oni"), "tsubo", "oni"), false);
});

test("喧嘩札: 強いCPUほど勝つ", () => {
  let w = 0; const N = 60; for (let s = 0; s < N; s++) { const g = Object.assign(new Kenka({ seats: [{ cpu: true, wit: s % 2 ? 2 : 0 }, { cpu: true, wit: s % 2 ? 0 : 2 }], seed: 50 + s, goal: 2 }), brain); while (!g.over) { g.drive(DT); g.tick(DT); } if (g.over.win === (s % 2 ? 0 : 1)) w++; } assert.ok(w > N * 0.6, `${w}/${N}`);
  const d = bout("oni", "oni"); d.sd[1].hp = 4; d.sd[1].hand = [fresh("matsuri")]; d.sd[1].ki = 0; d.sd[0].hand = [fresh("iai"), fresh("mamoru")]; const a = d.sd[0].hand[0].u; let n = 0; for (let s = 0; s < 20; s++) if (think(d, 0, rng(s + 1), WIT[2]) === a) n++; assert.ok(n > 17, "とどめをのがさない");
});

test("喧嘩札: 場所は決闘ごとに変わり、あと1勝どうしなら閻魔の庁", () => { const seen = new Set(); for (let s = 1; s < 9; s++) { let was = null, n = 0; play(s, { goal: 3, each(g) { if (!g.n || g.n === n) return; n = g.n; const at = g.state(0).at; assert.ok(PLACE.includes(at)); assert.notEqual(at, was); assert.equal(at === "enma", g.pl.every((p) => p.wins === 2)); was = at; seen.add(at); } }); } assert.equal(seen.size, 5); });

test("喧嘩札: 札を足しても、山札はふくらまない", () => { for (const cls of ALL) { const D = deck(cls), n = D.length, L = Object.values(CARDS).filter((c) => c.r !== "s" && (c.cls === cls || c.cls === "-")).map((c) => c.id); for (const id of L.slice(0, 6)) gain(D, id); assert.ok(D.length <= n + 1, `${cls} ${n}→${D.length}`); } });

test("喧嘩札: 相手の手札は色だけ送り、何を出すかは伏せる", () => {
  let seen = 0; play(9, { goal: 2, each(g) { for (const i of [0, 1]) { const s = g.state(i), o = g.pl[1 - i]; if (s.duel) { assert.equal("hand" in s.duel.sd[1], false); assert.equal(s.duel.sd[1].cards, g.d.sd[1 - i].hand.length); assert.deepEqual(s.duel.sd[1].cols, g.d.sd[1 - i].hand.map((c) => CARDS[c.id].t).sort()); if (g.ph === "play") assert.deepEqual(s.duel.lock, [g.pl[i].act, g.pl[1 - i].act !== null]); assert.equal("deckIds" in s.duel.sd[1] || "act" in s.duel.sd[1], false); const mine = new Set(s.duel.hand.map((c) => c.u)); assert.ok(g.d.sd[1 - i].hand.every((c) => !mine.has(c.u))); seen++; } if (s.offer) assert.equal(s.offer, g.pl[i].offer); if (s.ph === "grow") assert.equal(JSON.stringify(s).includes('"foe":"' + o.st), true); } } }); assert.ok(seen > 100);
});

test("喧嘩札: 2人とも放置しても、いつか終わる", () => { const { g, t } = play(2, { cpu: [false, false], goal: 1, max: 3600 }); assert.ok(g.over, `${(t / 60).toFixed(1)}分たっても終わらない`); });

test("喧嘩札: 極の札と奥義には、専用の演出がある", async () => {
  globalThis.Path2D ||= class { moveTo() {} arc() {} closePath() {} lineTo() {} ellipse() {} rect() {} quadraticCurveTo() {} bezierCurveTo() {} addPath() {} }; const { UNI, CUE } = await import("../public/kenka-fx.js");
  for (const id of [...Object.keys(LEADER), ...Object.values(CARDS).filter((c) => c.r === "g").map((c) => c.id)]) { assert.ok(UNI[id]?.T <= 1.2 && (UNI[id].front || UNI[id].back), id); assert.ok(CUE[id]?.length, id); }
});

test("喧嘩札: もらう札は、上限までの好きな枚数。0枚でもよい", () => {
  for (const [n, want] of [[[], 0], [[2], 1], [[1, 3], 2], [[0, 1, 2, 3, 4], 3], [[1, 1, 9, -1, "x"], 2]]) { const k = new Kenka({ seats: [{}, {}], seed: 4, goal: 3 }); k.input(0, { t: "cls", c: "oni" }); k.input(1, { t: "cls", c: "kumo" }); while (k.ph !== "play") k.tick(0.1); beat(k, 0); while (k.ph !== "grow") k.tick(0.1); const p = k.pl[0], had = p.deck.map((c) => c.u), of = [...p.offer]; assert.equal(p.picks, 3); k.input(0, { t: "take", n }); const got = p.deck.filter((c) => !had.includes(c.u)); assert.equal(got.length, want, JSON.stringify(n)); assert.ok(got.every((c) => of.includes(c.id))); assert.equal(p.st, "boon"); }
});

test("喧嘩札: 余った枚数だけ、山札の札を手放せる", () => {
  const grow = () => { const k = new Kenka({ seats: [{}, {}], seed: 4, goal: 3 }); k.input(0, { t: "cls", c: "oni" }); k.input(1, { t: "cls", c: "kumo" }); while (k.ph !== "play") k.tick(0.1); beat(k, 0); while (k.ph !== "grow") k.tick(0.1); return k; };
  { const k = grow(), p = k.pl[0], [a, b] = [p.deck[0].u, p.deck[9].u], n = p.deck.length; assert.equal(p.picks, 3); k.input(0, { t: "take", n: [1], x: [0, 9, 3] }); assert.ok(!p.deck.some((c) => c.u === a || c.u === b), "えらんだ2枚が抜ける"); assert.equal(p.deck.length, n - 2, "3枚目は枠が足りず残る。もらった1枚は初めの札と入れかわる"); assert.equal(p.st, "boon"); }
  { const k = grow(), p = k.pl[0]; p.deck = p.deck.slice(0, THIN + 1); k.input(0, { t: "take", n: [], x: [0, 1, 2] }); assert.equal(p.deck.length, THIN, "8枚より細くならない"); }
  for (const x of ["a", [99, -1, "z", null], { length: 3 }, [[0]]]) { const k = grow(), p = k.pl[0], n = p.deck.length; k.input(0, { t: "take", n: [], x }); assert.ok(p.deck.length >= n - 1 && p.deck.every(Boolean)); assert.equal(p.st, "boon"); }
});
