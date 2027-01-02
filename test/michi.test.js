// 道連れ。サーバーの進行を人の代わりに最後まで回し、部屋の出入りと続きの記録も確かめる
import test from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
registerHooks({ resolve: (s, c, next) => (s === "cloudflare:workers" ? { url: "data:text/javascript,export class DurableObject{}", shortCircuit: true } : next(s, c)) });
const CO = await import("../public/oni-core.js"); const { Room } = await import("../src/index.js"), { Michi } = await import("../src/michi.js"), M = await import("../public/michi-core.js"), R = await import("../public/michi-road.js"), E = await import("../public/michi-event.js"), { CHARM, TRAIT, MARK } = await import("../public/oni-core.js"), { rng } = await import("../src/rng.js");

// 届いた画面だけを見て1手ずつ動く。easy: 命を足して最後の主まで行かせる
function trip(n, seed, { easy, part = -1, load = -1, deep = 0, day = 0 } = {}) {
  const r = rng(seed * 7 + n), st = [{}, {}]; let g = new Michi({ seats: Array(n).fill({}), seed, deep, day }), saved = null, k = 0;
  for (; k < 24000 && !g.over; k++) {
    if (k === part) g.leave(1);
    if (saved && load > 0 && k >= load) { load = -1; const L = saved; g = new Michi({ seats: Array(L.p.length).fill({}), seed: seed + 1, load: JSON.parse(JSON.stringify(L)) }); assert.equal(g.ph, "road"); const keep = ({ l, x, ...o }) => o; assert.deepEqual(keep(R.pack(g.T)), keep(L)); for (let i = 0; i < 2; i++) st[i] = g.T.p[i] ? g.intro(i).now : {}; }
    if (g.G) { const A = flat(g.G); assert.equal(new Set(A).size, A.length, "同じ札が2枚ある"); if (!g.gen) assert.equal(A.filter((c) => c < 48).length, 48 - g.G.cut.length, "札が消えた"); }
    if (easy && g.T.life > 0 && g.ph !== "fight") g.T.life = g.T.max = 3000;
    for (let i = 0; i < g.T.p.length; i++) {
      if (g.T.p[i].out) continue; if (k % 37 === 5) st[i] = g.intro(i).now || st[i]; // ときどきつなぎ直す
      for (const q of g.frame(i)?.q || []) {
        const t = JSON.stringify(q); assert.ok(!t.includes("undefined") && !t.includes("NaN"), q.t); assert.ok(t.length < 6000, `${q.t} ${t.length}`); if (q.v?.p && g.on.length > 1) assert.ok(Array.isArray(q.v.p[1].h)); // 相棒の手札はいつも届く
        if (["deed", "ka"].includes(q.t)) assert.ok(Number.isInteger(q.n), q.x);
        if (["go", "wait", "decide", "gift", "trove", "road", "stop"].includes(q.t)) st[i] = q; if (q.t === "picked") st[i] = { ...st[i], pick: q.pick }; if (q.save) saved = q.save;
      }
      const q = st[i]; if (g.ph === "lead") { g.input(i, { t: "lead", id: R.LEADERS[Math.floor(r() * R.LEADERS.length)] }); continue; } if (!q?.t || r() < 0.2 || (q.pick?.[0] >= 0 && r() < 0.8)) continue;
      const vote = (v) => (q.pick?.[1] >= 0 && r() < 0.6 ? q.pick[1] : v);
      if (q.t === "go" && q.v.p[0].left) { const h = q.v.p[0].h, c = h[Math.floor(r() * h.length)], A = M.catches(g.G, c, i, true); if (r() < 0.4) g.input(i, { t: "ult" }); if (r() < 0.1 && q.v.p[1]?.h.length) g.input(i, { t: "wish", k: "out", c: q.v.p[1].h[0] }); const s = g.G ? Object.keys(q.v.aim).map(Number).find((f) => M.canSeal(g.G, c, f)) : undefined; if (s !== undefined && r() < 0.3) g.input(i, { t: "play", c, f: s, s: true }); else g.input(i, { t: r() < 0.05 ? "pass" : "play", c, f: A.length ? A[0][0] : null }); }
      else if (q.t === "wait" && !q.i) g.input(i, { t: "pick", v: q.h[0] }); else if (q.t === "decide") g.input(i, { t: "say", v: r() < 0.6 || q.must ? "loose" : "hold" });
      else if (q.t === "gift") g.input(i, { t: "got", c: q.ch[0].slice(0, q.n), m: 0 }); else if (q.t === "road") g.input(i, r() < 0.2 ? { t: "lot" } : { t: "vote", v: vote(q.W[Math.floor(r() * q.W.length)]) }); else if (q.t === "trove") g.input(i, { t: "trove", v: vote(Math.floor(r() * q.L.length)) });
      else if (q.t === "stop") g.input(i, { t: "stop", v: q.k === "event" ? vote(Math.floor(r() * 3)) : q.k === "fire" ? R.trains(g.T.p[i])[0] || (g.T.rel.includes("keppan") ? "no" : "rest") : r() < 0.5 ? q.L[0] : "no" });
    }
  }
  return { g, saved, k };
}
test("道連れ: 1人でも2人でも止まらず最後まで進む", () => { for (const n of [1, 2]) for (let s = 0; s < 8; s++) assert.ok(trip(n, s).g.over, `${n}人 ${s}`); });
test("道連れ: 3つの層の最後の主まで。途中で相棒が抜けても続きから始めても終わる", () => {
  let boss = 0; for (let s = 0; s < 9; s++) { const { g } = trip(2, s, { easy: 1, part: s % 3 === 1 ? 60 + s * 17 : -1, load: s % 3 === 2 ? 120 : -1 }); assert.ok(g.over, String(s)); assert.equal(g.over.co, 1); if (M.LASTS.includes(g.over.foe)) { boss++; assert.equal(g.over.step, R.TOTAL - 1); assert.equal(g.T.fl, R.FLOORS - 1); } } assert.ok(boss > 4, String(boss));
  for (let s = 0; s < 3; s++) assert.ok(trip(1, s, { easy: 1, load: 150 }).g.over);
});
test("道連れ: 地図。どの道も主まで続き、手前は1つの焚き火。分かれ道の先は必ず別のもの。線は交差しない", () => {
  const main = new Set(), seen = new Set(); for (let s = 0; s < 180; s++) {
    const fl = s % 3, T = R.chart(rng(s), 0, {}, fl); assert.ok(T.every((L) => L.length <= 4)); for (const q of T.flat()) if (q.id) assert.ok(M.FLOOR[fl][q.k === "boss" ? "boss" : "foe"].includes(q.id)); assert.equal(T.length, R.LAST + 1); assert.equal(T[R.LAST].length, 1); assert.equal(T[R.LAST][0].k, "boss"); main.add(T[R.LAST][0].id); T.flat().forEach((q) => q.ev && seen.add(q.ev)); assert.deepEqual(T[R.LAST - 1].map((q) => q.k), ["fire"]); T.slice(0, -1).flat().forEach((q) => { const i = T.findIndex((L) => L.includes(q)), K = q.to.map((j) => T[i + 1][j]).map((o) => o.k === "foe" ? o.id : o.k); assert.equal(new Set(K).size, K.length, `分かれ道の先が同じ ${s} ${i} ${K}`); }); assert.ok(T[0].every((q) => q.k === "foe"));
    T.forEach((L, i) => { if (i) L.forEach((_, j) => assert.ok(T[i - 1].some((q) => q.to.includes(j)))); if (i < R.LAST) L.forEach((q) => assert.ok(q.to.length)); for (let a = 0; a < L.length; a++) for (let b = a + 1; b < L.length; b++) if (i < R.LAST) assert.ok(L[a].x < L[b].x && Math.max(...L[a].to) <= Math.min(...L[b].to), `${s} ${i}`); });
  }
  assert.deepEqual([...main].sort(), [...M.BOSS].sort()); assert.equal(seen.size, Object.keys(R.EVENT).length); // 主も出来事も全部どこかで出る
});
test("道連れ: 協力用の説明は出している間だけ。鬼札の説明と数字は元に戻る", () => {
  const was = JSON.stringify([CHARM, TRAIT, MARK]); M.wear(true); assert.notEqual(JSON.stringify([CHARM, TRAIT, MARK]), was); for (const k in CHARM) if (!M.NO.includes(k)) assert.ok(!/相手|上が[りっる]|この局|次の局/.test(CHARM[k].t + (CHARM[k].b || "")), k + CHARM[k].t); M.wear(true); M.wear(false); assert.equal(JSON.stringify([CHARM, TRAIT, MARK]), was); M.wear(false);
  // 役のお守り。役の計算は鬼札と共通なので、画面の数字と計算の数字をそろえる
  for (const k of ["chiri", "fuki", "tanza", "kemono", "kasa", "hashigo", "sakana", "kusa", "shiki"]) { const T = R.start(1); T.p[0].id = "oni"; T.p[0].ch = [k]; T.p[0].lv = { [k]: 2 }; const G = M.battle(T, { id: "susu", at: 1, L: [{ id: "susu", life: 9 }] }, rng(1)); assert.equal(CHARM[k].v * G.ylv[k], M.CO[k].v * 2, k); }
});
const flat = (G) => [...G.field, ...G.deck, ...G.cap, ...G.out, ...G.p.flatMap((q) => q.hand)];
const start = (n = 1, id = "susu", more = {}, foe = {}) => { const T = R.start(n); T.mix = []; T.p.forEach((p, i) => (p.id = ["kitsune", "kapa"][i])); Object.assign(T, more); const G = M.battle(T, { id, hard: false, at: 1, L: [{ id, life: 900 }], ...foe }, rng(3)); for (const _ of M.open(G)); return G; };
// 台を決まった形に並べる。aim: {札: [数字, 印]}。残りの札は山札へ。dry なら山札なし
const lay = (G, { hand = [], field = [], cap = [], aim = {}, mate = [], dry = true }) => { G.p[0].hand = [...hand]; G.p[0].left = hand.length; if (G.p[1]) G.p[1].hand = [...mate]; G.field = [...field]; G.cap = [...cap]; const S = new Set(flat({ ...G, deck: [], out: [] })); G.out = []; G.deck = dry ? [] : [...Array(48).keys()].filter((c) => !S.has(c)); G.aim = Object.fromEntries(Object.entries(aim).map(([c, [v, x]]) => [c, { f: 0, v, ...(x && { x }) }])); G.chain = 0; G.tn = { aims: Object.keys(aim).length }; delete G.sin; delete G.read; G.held = 0; return G; };
const run = (it) => { const L = []; for (let q = it.next(); !q.done; q = it.next(q.value.ask ? q.value.h[0] : undefined)) if (!q.value.ask) L.push(q.value); return L; }, kinds = (L) => L.map((q) => q.t);
test("道連れ: 狙われた札を取れば数字が敵へ返る。残せば自分が受けて札も奪われる", () => {
  let G = lay(start(), { hand: [5], field: [4, 12], aim: { 4: [7], 12: [5] } }), E = run(M.play(G, 0, 5, 4)); assert.deepEqual(E.filter((q) => q.t === "harm").map((q) => [q.by, q.n]), [["back", 7], ["cut", M.C.cut]]); assert.equal(G.foes[0].life, 900 - 7 - M.C.cut); assert.deepEqual([G.cap, Object.keys(G.aim)], [[5, 4], ["12"]]);
  assert.equal(M.due(G), 5); E = run(M.close(G)); assert.equal(E.find((q) => q.t === "hit").d, 5); assert.equal(G.life, 55); assert.ok(!G.field.includes(12) || G.cap.length); assert.ok(flat(G).length <= 48);
  // ぜんぶ消した番は無傷
  G = lay(start(), { hand: [5], field: [4], aim: { 4: [7] }, dry: false }); G.deck = [47, ...G.deck.filter((c) => c !== 47)]; run(M.play(G, 0, 5, 4)); E = kinds(run(M.close(G))); assert.ok(E.includes("safe") && !E.includes("hit")); assert.equal(G.life, 60);
  // 連の2つ目は斬りが重い。狙われた手札を出しても数字が返る
  G = lay(start(), { hand: [5, 9], field: [4, 8] }); run(M.play(G, 0, 5, 4)); run(M.play(G, 0, 9, 8)); assert.equal(G.foes[0].life, 900 - 3 * M.C.cut); G = lay(start(1, "futa"), { hand: [5, 9], field: [4], aim: { 9: [8, "tsuma"] } }); run(M.play(G, 0, 9, null)); assert.equal(G.foes[0].life, 892); assert.deepEqual(G.aim, {});
});
test("道連れ: 放てば敵ぜんぶに同じ痛み。残した狙いは放った番も受ける", () => {
  const two = { L: [{ id: "susu", life: 900 }, { id: "susu", life: 800 }] }; for (const n of [1, 2]) { const G = lay(start(n, "susu", {}, two), { cap: [0, 8, 28], field: [4], aim: { 4: [7] }, dry: false }), y = M.score(G); assert.ok(y.dmg > 0); const E = run(M.loose(G)); assert.deepEqual(G.foes.map((f) => f.life), [900 - y.dmg, 800 - y.dmg]); assert.equal(E.find((q) => q.t === "hit").d, 7); assert.equal(G.life, 53); assert.deepEqual([G.cap, G.mult, G.koi], [[], 1, 0]); }
  // とどめなら受けない
  const W = lay(start(), { cap: [0, 8, 28], field: [4], aim: { 4: [7] } }); W.foes[0].life = 1; run(M.loose(W)); assert.deepEqual([W.over.win, W.life], [1, 60]);
  // 役がなければ放つ力は0
  for (const n of [1, 2]) { const G = lay(start(n), { cap: [1, 2] }); G.foes[0].life = 1; assert.equal(M.score(G).dmg, 0); assert.equal(M.able(G), false); }
});
test("道連れ: こいこい1回で倍率+1。斬りも取り返しも重くなり、敵の狙いも増える", () => {
  const G = lay(start(1, "gama"), { cap: [0, 8, 28], dry: false }), a = M.score(G); run(M.hold(G)); assert.deepEqual([M.mul(G), G.koi], [2, 1]); const many = (koi, law = {}) => { const H = start(1, "gama"); H.koi = koi; H.law = law; H.foes[0].k = 1; run(M.plan(H)); const A = Object.values(H.aim); return [A.length, Math.max(...A.map((q) => q.v))]; }, [n0, v0] = many(0), [n2, v2] = many(2); assert.ok(n2 > n0 && v2 > v0); assert.deepEqual(many(2, { calm: 1 }), [n0, v0]);
  const b = M.score({ ...G, cap: [0, 8, 28] }); assert.equal(b.dmg, a.dmg * 2); lay(G, { hand: [5], field: [4], aim: { 4: [7] } }); const was = G.foes[0].life; run(M.play(G, 0, 5, 4)); assert.equal(was - G.foes[0].life, 2 * (7 + M.C.cut));
});
test("道連れ: 短冊は狙いを1つ封じて消える。角と逆は封じられない", () => {
  const G = lay(start(), { hand: [5, 9], field: [12, 16, 20, 24], aim: { 12: [9], 16: [3, "tsuno"], 20: [3, "saka"], 24: [3] } }); assert.deepEqual([12, 16, 20, 24].map((f) => M.canSeal(G, 5, f)), [true, false, false, true]); assert.equal(M.canSeal(G, 24, 12), false); G.deck = [47]; run(M.play(G, 0, 5, 12, true)); assert.ok(!G.aim[12] && G.field.includes(12) && G.out.includes(5)); assert.equal(G.foes[0].life, 900); assert.equal(M.canSeal(G, 9, 24), true); G.deep = 9; assert.equal(M.canSeal(G, 9, 24), false);
});
test("道連れ: 2人のお守りは1つの束。同じものはレベルを足す。札を渡せるのは1番に1回", () => {
  const T = R.start(2); T.p.forEach((p, i) => { p.id = ["oni", "nue"][i]; p.ch = [["sente", "yaku"], ["sente"]][i]; p.lv = { sente: i + 1, yaku: 1 }; }); const G = M.battle(T, { id: "susu", at: 1, L: [{ id: "susu", life: 900 }] }, rng(2)); run(M.open(G)); assert.deepEqual([...G.ch].sort(), ["sente", "yaku"]); assert.equal(G.lv.sente, 3); assert.equal(M.edge(G, 1), M.C.cut + 15); assert.equal(M.ache(G, { v: 9 }), 8);
  const c = G.p[0].hand[0]; assert.ok(M.canPass(G, 0)); run(M.pass(G, 0, c)); assert.ok(G.p[1].hand.includes(c) && !G.p[0].hand.includes(c)); assert.ok(!M.canPass(G, 0) && M.canPass(G, 1)); assert.ok(!M.canPass(start(1), 0));
  // 1人抜けたら、その人のお守りも抜ける
  M.part(G, 1); assert.equal(G.lv.sente, 1); assert.equal(new Set(flat(G)).size, 48 + T.mix.length); assert.ok(!M.canPass(G, 0));
});
test("道連れ: どの敵でも、お守りと秘宝がどう混ざっても終わりまで進む", () => {
  const A = Object.keys(CHARM).filter((k) => !M.NO.includes(k)), Q = Object.keys(M.RELIC); let n = 0;
  for (const id of Object.keys(M.FOE)) for (let s = 1; s < 7; s++) {
    const r = rng(s * 31 + n++), T = R.start(1 + (s % 2), s > 4 ? 10 : 0); T.fl = M.FLOOR.findIndex((q) => [...q.foe, ...q.boss].includes(id)); T.step = M.BOSS.includes(id) ? R.LAST : 4; T.p.forEach((p) => { p.id = R.LEADERS[Math.floor(r() * 13)]; p.ch = CO.shuffle([...A], r).slice(0, 9); p.lv = Object.fromEntries(p.ch.map((k) => [k, 1 + Math.floor(r() * 3)])); }); T.rel = CO.shuffle([...Q], r).slice(0, 5); T.mk = Object.fromEntries(Array.from({ length: 48 }, (_, c) => [c, Object.keys(MARK).find((k) => MARK[k].ok(c) && r() < 0.2)]).filter(([, k]) => k)); for (const k of Object.keys(M.KA)) M.KA[k] && T.mix.length < 9 && T.mix.push(48 + Object.keys(M.KA).indexOf(k) * 8 + 4); T.life = T.max = 200;
    const G = M.battle(T, R.beast(T, T.step, { id, k: M.BOSS.includes(id) ? "boss" : s > 4 ? "hard" : "foe" }), rng(s)), go = (it) => run(it).forEach((q) => assert.ok(!/undefined|NaN/.test(JSON.stringify(q)), id)); go(M.open(G));
    let k = 0; for (; !G.over && k < 3000; k++) { assert.equal(new Set(flat(G)).size, flat(G).length); assert.equal(flat(G).filter((c) => c < 48).length, 48, id); assert.ok(Number.isInteger(G.life) && G.life <= G.max && G.foes.every((f) => Number.isInteger(f.life) && f.life <= f.max), id); for (const c in G.aim) assert.ok(G.foes[G.aim[c].f].life > 0 && Number.isInteger(G.aim[c].v)); M.states(G).forEach((x) => assert.ok(x.m && x.t && !/undefined|NaN/.test(x.t), id));
      const i = M.on(G).find((i) => M.playable(G, i)); if (i === undefined) { go(!M.able(G) ? M.close(G) : r() < 0.6 || M.spent(G) ? M.loose(G) : M.hold(G)); continue; } if (M.canUlt(G, i) && r() < 0.5) { go(M.ult(G, i)); continue; } const H = G.p[i].hand, c = H[Math.floor(r() * H.length)], L = M.catches(G, c, i, true), f = Object.keys(G.aim).map(Number).find((f) => M.canSeal(G, c, f)); go(f !== undefined && r() < 0.3 ? M.play(G, i, c, f, true) : M.play(G, i, c, L[0]?.[0] ?? null)); }
    assert.ok(G.over, `${id} ${s}`);
  }
});
test("道連れ: 奥義は札でたまり、打ったら減る。秘宝は戦いに効く", () => {
  const G = start(1, "susu", { rel: ["monme"] }); assert.equal(M.mul(G), 2); const p = G.p[0]; assert.equal(M.canUlt(G, 0), false); p.u = M.need(G, 0); assert.ok(M.canUlt(G, 0)); const L = run(M.ult(G, 0)); assert.equal(L[0].t, "ult"); assert.ok(p.u < M.need(G, 0)); assert.equal(M.canUlt(G, 0), false);
  const use = (id, f = () => {}) => { const H = start(2); H.p[0].id = id; H.p[0].u = 99; H.life = 30; H.p[0].left = 1; f(H); const was = { ...H, left: H.p[0].left, mul: M.mul(H), due: M.due(H), foe: H.foes[0].life }; run(M.ult(H, 0)); assert.equal(new Set(flat(H)).size, 48, id); assert.equal(flat(H).length, 48, id); return [H, was]; }; for (const id of R.LEADERS) use(id);
  let [H, w] = use("oni"); assert.equal(M.mul(H), w.mul + 2); [H, w] = use("mukuro"); assert.ok(M.due(H) < w.due); [H] = use("tanu"); assert.equal(M.due(H), 0); [H] = use("kapa", (G) => (G.doku = 4)); assert.deepEqual([H.life, H.doku], [42, 0]); [H] = use("biwa"); assert.ok(Object.values(H.aim).every((a) => !a.x)); assert.equal(H.life, 38); [H, w] = use("hebi"); assert.equal(H.foes[0].life, w.foe - 135); [H, w] = use("tengu"); assert.equal(H.p[0].left, w.left + 2); [H] = use("kumo"); assert.ok(H.cap.length >= 3); [H] = use("kaji"); assert.ok(H.p.every((p) => p.hand.every((c) => H.tmp[c] === "haku")));
  // 秘宝
  const has = (r, f = {}) => start(1, "gama", { rel: [r] }, f); assert.deepEqual(has("tetsu").aim, {}); assert.equal(has("tawara").p[0].hand.length, M.C.hand[0] + 1); assert.ok(has("dango").field.filter((c) => CO.KIND[c] === 8).length >= 2); assert.equal(M.back(has("kawara"), { v: 10 }), 15); assert.equal(M.need(has("taiko"), 0), M.ULT.kitsune.s - 3); assert.equal(has("magatama").p[0].u, 7); assert.equal(M.sees(has("megane")), M.C.peek + 2); const t = lay(has("tebako"), { cap: [0, 1, 8, 28], dry: false }); run(M.loose(t)); assert.equal(t.cap.filter((c) => CO.KIND[c] === 8).length, 1); const b = lay(has("juzu"), { field: [4], aim: { 4: [1, "doku"] }, dry: false }); run(M.close(b)); assert.deepEqual([b.doku, b.bead], [0, 1]);
});
test("道連れ: 続きの記録は作り物を受けつけない", () => {
  const T = R.start(1); T.map = R.chart(rng(4)); T.p[0].id = "oni"; T.step = 2; T.trail = [0, T.map[0][0].to[0]]; T.p[0].ch = ["kasa"]; T.p[0].lv = { kasa: 2 }; T.rel = ["neko"]; const o = JSON.parse(JSON.stringify(R.pack(T))); assert.ok(R.revive(o, 1)); assert.equal(R.revive(o, 2), null); assert.equal(R.revive(null, 1), null); assert.equal(R.revive({ ...o, v: 1 }, 1), null); assert.equal(R.revive({ ...o, p: [{ id: "__proto__" }] }, 1), null); assert.equal(R.revive({ ...o, m: null }, 1), null); assert.equal(R.revive({ ...o, a: [0, 9] }, 1), null);
  const x = R.revive({ ...o, l: 9999, r: ["neko", "neko", "constructor"], mk: "3xxx 99bai constructor", cut: [0, 0, 999, "a"], p: [{ ...o.p[0], ch: "kasa9 nanika1 constructor1 kasa3 kasa3", g: { kuse: 1e9 } }] }, 1); assert.ok(x.life <= x.max); assert.deepEqual(x.rel, ["neko"]); assert.deepEqual(x.p[0].ch, ["kasa"]); assert.equal(x.p[0].lv.kasa, 3); assert.ok(x.p[0].g.kuse <= 99); assert.deepEqual(x.mk, {});
  assert.deepEqual(R.revive(o, 1).mix, [48]); const y = R.revive({ ...o, w: "ten ten constructor kaze " + "bin ".repeat(20), d: 0.9 }, 1); assert.deepEqual(y.mix.map(M.kaOf).filter((k) => k !== "bin"), ["ten", "ten", "kaze"]); assert.equal(y.mix.length, 11); assert.equal(y.soft, 0);
});

test("道連れ: 変わり札。使えば1つ効いて台から消える。敵の混ぜた札も1回きり", () => {
  const use = (k, f = () => {}) => { const G = start(1, "gama"), c = 48 + Object.keys(M.KA).indexOf(k) * 8 + 5; G.p[0].hand.push(c); G.deck = [40, 41, 42, 43].filter((c) => !G.field.includes(c) && !G.p[0].hand.includes(c)); f(G); const was = { life: G.life, mul: M.mul(G), foe: G.foes[0].life, cap: G.cap.length }, L = run(M.play(G, 0, c, null)); assert.equal(L.find((q) => q.t === "ka").k, k); assert.ok(!flat(G).includes(c), k); return { G, was, L }; };
  const dry = (G) => (G.deck = []); let o = use("ten", dry); assert.equal(o.G.cap.length, 3); assert.ok(o.G.foes[0].life < 900); o = use("fuku", dry); assert.equal(M.mul(o.G), 2); o = use("bin", (G) => { dry(G); G.mult = 3; }); assert.equal(M.mul(o.G), 2); o = use("bin", dry); assert.equal(M.mul(o.G), 1); o = use("kusu", (G) => { dry(G); G.life = 30; }); assert.equal(o.G.life, 36); o = use("akumu", dry); assert.equal(o.G.life, 57); o = use("onibi", dry); assert.equal(o.G.foes[0].life, 855); o = use("nise", dry); assert.equal(o.G.life, 60); o = use("kaze", dry); assert.equal(M.due(o.G), 0);
  for (const x of ["nise", "akumu"]) { const G = lay(start(2, "yume"), { field: [4], aim: { 4: [3, x] }, dry: false }); run(M.close(G)); const A = flat(G).filter((q) => M.kaOf(q) === x); assert.equal(A.length + (x === "akumu" && !A.length ? 1 : 0), 1, x); assert.equal(new Set(flat(G)).size, flat(G).length); }
  assert.equal(new Set(Object.keys(R.EVENT).map((k) => R.EVENT[k].n)).size, 26);
});
test("道連れ: 出来事26種。1人でも2人でもどの答えでも先へ進む。専用の答えは13人に1つずつ", () => {
  assert.deepEqual(Object.values(R.EVENT).flatMap((D) => (D.who ? [D.who[0]] : [])).sort(), [...R.LEADERS].sort());
  for (const ev of Object.keys(R.EVENT)) for (const n of [1, 2]) for (const own of [0, 1]) {
    const D = R.EVENT[ev], ids = [own && D.who ? D.who[0] : D.who?.[0] === "oni" ? "kapa" : "oni"].concat(n > 1 ? [D.who?.[0] === "tanu" ? "hebi" : "tanu"] : []), O = E.opts(ev, ids), free = E.apart(ev, ids); assert.equal(O.length, (D.a?.length || 2) + (own && D.who ? 1 : 0)); for (const [a, L] of O) assert.ok(a && E.words(L, n > 1), ev);
    for (let s = 0; s < O.length * 3; s++) {
      const T = R.start(n); T.map = R.chart(rng(4)); T.p.forEach((p, i) => { p.id = ids[i]; p.ch = ["kasa", "kuse"]; p.lv = { kasa: 1, kuse: 2 }; }); T.map[2].forEach((q) => { q.k = "event"; q.ev = ev; delete q.id; }); T.trail = [0, T.map[0][0].to[0]]; T.step = 2; const g = new Michi({ seats: Array(n).fill({}), seed: s + 1, load: JSON.parse(JSON.stringify(R.pack(T))) }); for (let i = 0; i < n; i++) g.input(i, { t: "vote", v: R.ways(g.T)[0] }); assert.equal(g.ph, "stop", ev);
      let v = s % O.length; for (const x of ["length", 9, -1, null]) for (let i = 0; i < n; i++) g.input(i, { t: "stop", v: x }); assert.equal(g.ph, "stop"); if (free) { g.input(0, { t: "stop", v: 0 }); assert.equal(g.ph, "stop"); g.input(0, { t: "stop", v }); g.input(1, { t: "stop", v: (v + s) % D.a.length }); } else if (n > 1) { g.input(1, { t: "stop", v: (v + 1) % O.length }); g.input(0, { t: "stop", v }); assert.equal(g.ph, "stop"); g.input(1, { t: "stop", v }); } else g.input(0, { t: "stop", v });
      let more = 0; if (D.step && !v) for (; g.ph === "stop"; more++) { assert.ok(more < D.step.length); assert.equal(E.opts(ev, ids, more + 1).length, 2); v = s > O.length && more ? 1 : 0; for (let i = 0; i < n; i++) g.input(i, { t: "stop", v }); if (v) v = 0; }
      assert.notEqual(g.ph, "stop", `${ev} ${n}人 ${s}`); const got = []; for (let i = 0; i < n; i++) got.push(...(g.frame(i)?.q || [])); const e = got.filter((q) => q.t === "news"); assert.equal(e.length, n * (more + 1)); assert.equal(e.filter((q) => q.mate?.a && q.mate.W).length, free ? 2 : 0); assert.ok(e.every((q) => q.s && Array.isArray(q.W) && q.W.every((w) => typeof w === "string" && w)), ev); assert.ok(!/undefined|NaN|\[object/.test(JSON.stringify(got)), ev); assert.ok(g.T.life >= 1 && g.T.life <= g.T.max); assert.equal(g.ph, O[v][1][0]?.[0] === "fight" ? "fight" : "road"); assert.ok(g.T.p.every((p) => p.ch.length));
    } }
});

test("道連れ: 別々に選ぶ出来事。お守りは選んだ人にだけ。命は半分ずつ。待つ間に抜けたら1人で選び直し", () => {
  const go = () => { const T = R.start(2); T.map = R.chart(rng(4)); T.p.forEach((p, i) => { p.id = ["kapa", "nue"][i]; p.ch = ["kasa", "kuse"]; p.lv = { kasa: 1, kuse: 1 }; }); T.map[2].forEach((q) => { q.k = "event"; q.ev = "ten"; delete q.id; }); T.trail = [0, T.map[0][0].to[0]]; T.step = 2; const g = new Michi({ seats: [{}, {}], seed: 3, load: JSON.parse(JSON.stringify(R.pack(T))) }); for (const i of [0, 1]) g.input(i, { t: "vote", v: R.ways(g.T)[0] }); assert.equal(g.ph, "stop"); return g; };
  const g = go(), was = g.T.life, mix = g.T.mix.length; g.input(0, { t: "stop", v: 0 }); g.input(1, { t: "stop", v: 2 }); const lv = (i) => Object.values(g.T.p[i].lv).reduce((a, b) => a + b, 0); assert.deepEqual([lv(0), lv(1), g.T.life, g.T.mix.length, g.ph], [2, 4, was - 4, mix + 1, "road"]);
  const h = go(); h.input(0, { t: "stop", v: 0 }); h.leave(1); assert.equal(h.ph, "stop"); h.input(0, { t: "stop", v: 0 }); assert.deepEqual([h.ph, h.T.mix.length], ["road", mix + 2]);
});

test("道連れ: 地獄の何丁目。1丁ごとに変化が1つ重なる", () => {
  const T = (d, id = "susu", hard = false) => { const T = R.start(2, d); T.p.forEach((p, i) => (p.id = ["kitsune", "kapa"][i])); T.step = 3; return [T, R.beast(T, 3, { id, k: hard ? "hard" : "foe" })]; }, war = (...a) => { const [t, f] = T(...a), G = M.battle(t, f, rng(3)); run(M.open(G)); return G; }, bad = (d) => R.start(1, d).mix.filter((c) => M.kaOf(c) === "akumu").length, all = (f) => f.L.reduce((s, q) => s + q.life, 0);
  const many = (d) => { let n = 0; for (let s = 0; s < 40; s++) n += R.chart(rng(s), d).flat().filter((q) => q.k === "hard").length; return n; }; assert.ok(many(1) > many(0) * 1.4); assert.deepEqual([bad(1), bad(2)], [0, 2]); assert.deepEqual([R.rest(R.start(1, 2)), R.rest(R.start(1, 3))], [6, 3]); assert.ok(R.nap(R.start(1, 5)) < R.nap(R.start(1, 4)));
  for (const id of Object.keys(M.FOE).filter((k) => !M.BOSS.includes(k))) { const a = T(3, id, true)[1].L, b = T(4, id, true)[1].L, x = b.at(-1).id; assert.ok(a.every((q) => q.id === id)); assert.ok(x !== id && M.FOE[x].x !== M.FOE[id].x && b.length <= 3 && b[0].id === id, id); }
  assert.ok(all(T(6)[1]) > all(T(5)[1]) * 1.1); assert.equal(M.fury(war(7)), M.fury(war(6)) * 1.5); for (const d of [7, 8]) { const G = war(d), f = G.foes[0]; f.rage = 1; f.rush = f.edge = 0; const v = Math.round(10 * G.at); assert.equal(M.power(G, f, 10) > v, d > 7); }
  for (const d of [9, 10]) { const [t] = T(d), G = M.battle(t, R.beast(Object.assign(t, { fl: 2 }), R.LAST, { id: "enma", k: "boss" }), rng(3)); run(M.open(G)); const again = () => { G.foes[0].life = 1; lay(G, { cap: [0, 8, 28], dry: false }); return kinds(run(M.loose(G))); }; assert.equal(again().includes("rise"), d > 9); assert.equal(!!G.over, d < 10); if (d > 9) { assert.ok(G.foes[0].life > 1); G.life = 60; again(); assert.equal(G.over.win, 1); } }
  for (const [n, s, o] of [[2, 1, { load: 90 }], [1, 2, { load: 90 }], [2, 3, { part: 200 }], [2, 5, {}]]) { const { g } = trip(n, s, { easy: 1, deep: 10, ...o }); assert.equal(g.over.deep, 10); } for (const e of [11, -1, "3", null, 1.5]) assert.ok([0, 10].includes(R.revive({ ...JSON.parse(JSON.stringify(R.pack(Object.assign(R.start(1), { map: R.chart(rng(4)), p: [{ id: "oni", ch: [], lv: {}, g: {}, u: 0 }] })))), e }, 1).deep));
});

test("道連れ: 敵の技27種。印を残せば起きる。取るか封じれば起きない", () => {
  const go = (x, id = "gama", o = {}) => { const G = lay(start(o.n || 1, id), { field: [4, 12], aim: { 4: [5, x] }, dry: false, ...o }); G.foes[0].life = 500; return G; }, left = (...a) => { const G = go(...a), E = run(M.close(G)); assert.equal(E.find((q) => q.t === "deed")?.x, a[0], a[0]); return [G, E.find((q) => q.t === "deed"), G.foes[0]]; };
  let [G, E, f] = left("moeru", "nui"); assert.equal(Object.keys(G.aim).length, 3); for (const x of ["kuu"]) { [G, E, f] = left(x); assert.equal(f.life, 554); } [G, E, f] = left("kabe"); assert.equal(f.wall, 1); assert.equal(M.blow(G, f, 100), 50); [G, E, f] = left("ikioi"); assert.equal(f.rush, 2); [G, E, f] = left("togi"); assert.equal(f.edge, 2); [G] = left("doku"); assert.equal(G.doku, 2); [G] = left("shita"); G.p[0].u = 99; assert.equal(M.canUlt(G, 0), false);
  [G, E] = left("yure", "gama", { cap: [0, 1, 2] }); assert.equal(G.cap.length, 1); assert.equal(E.L.length, 2); [G, E] = left("ubau", "gama", { cap: [0, 1, 2] }); assert.deepEqual([G.cap, E.L], [[1, 2], [0]]); { const H = go("sui"); H.p[0].u = 9; run(M.close(H)); assert.equal(H.p[0].u, 4); } { const H = go("fuu"); H.p[0].ch = new Set(["sente"]); M.tie(H); run(M.close(H)); assert.deepEqual([H.ch.size, H.p[0].seal], [0, ["sente"]]); lay(H, { cap: [0, 8, 28], dry: false }); run(M.loose(H)); assert.ok(H.ch.has("sente")); }
  { const H = go("kawari", "nurari", { n: 2, hand: [20, 21], mate: [24, 25, 26] }); run(M.close(H)); assert.ok([24, 25, 26].every((c) => H.p[0].hand.includes(c)) && [20, 21].every((c) => H.p[1].hand.includes(c))); } { const H = go("tameru", "gozu"); run(M.close(H)); const v = Object.values(H.aim)[0].v; assert.ok(v >= 32 || Object.keys(H.aim).length > 1); assert.equal(H.foes[0].wind, 0); }
  // 番の間だけ効く印
  G = go("nuu", "gama", { hand: [5, 13] }); assert.equal(M.catches(G, 5, 0, true).length, 0); run(M.play(G, 0, 13, 12)); assert.equal(M.catches(G, 5, 0, true).length, 1); G = go("maku", "gama", { cap: [0, 8, 28] }); assert.equal(M.able(G), false); G = go("hane", "gama", { cap: [0, 8, 28] }); assert.equal(M.due(G, true), 2 * M.due(G)); run(M.loose(G)); assert.equal(G.life, 50);
  G = go("saka"); assert.equal(M.due(G), 0); run(M.close(G)); assert.deepEqual([G.life, G.foes[0].life], [60, 495]); G = go("saka", "gama", { hand: [5], dry: true }); run(M.play(G, 0, 5, 4)); assert.equal(G.life, 55); G = lay(start(1, "futa"), { hand: [20, 21], field: [4], aim: { 20: [6, "tsuma"] }, dry: false }); G.foes[0].life = 500; run(M.close(G)); assert.ok(!G.p[0].hand.includes(20)); assert.equal(G.foes[0].life, 572);
  G = start(1, "mata"); for (const c in G.bake) assert.ok(G.p[0].hand.some((h) => h >> 2 === G.bake[c]) && G.bake[c] !== c >> 2); assert.ok(Object.keys(G.bake).length); assert.ok(M.catches(G, G.p[0].hand.find((h) => h >> 2 === Object.values(G.bake)[0]), 0, true).flat().includes(+Object.keys(G.bake)[0]));
  // ずっと効いている技
  G = start(1, "garan", {}, { at: 2 }); assert.equal(G.foes[0].bone, 6); assert.equal(M.blow(G, G.foes[0], 8, true), 2); assert.equal(M.blow(G, G.foes[0], 8), 8);
  G = start(1, "satori"); { const m = G.read.m, c = G.p[0].hand.find((h) => h >> 2 === m), v = M.due(G), n = M.left(G).length; G.deck = []; assert.ok(M.read(G, c)); const q = run(M.play(G, 0, c, M.catches(G, c, 0, true)[0]?.[0] ?? null)).find((q) => q.t === "read"); assert.equal(q.v, 2); assert.ok(n && v); }
  G = start(1, "enma"); { assert.ok(G.sin); const s = [0, 1, 2, 4, 5, 20, 21].find((c) => CO.KIND[c] === G.sin.k), o = s ^ 1 ^ (s & 2 ? 0 : 0); lay(G, { hand: [s], field: [o], dry: true }); G.sin = { k: CO.KIND[s], v: 3, f: 0 }; run(M.play(G, 0, s, o)); assert.ok(G.life < 60); }
  { const oi = (id) => { const H = start(1, id); H.koi = 2; H.foes[0].k = 1; run(M.plan(H)); return Object.keys(H.aim).length; }; assert.ok(oi("mezu") > oi("gozu") - 1); } G = start(1, "umi"); G.life = G.max = 900; { const W = []; for (let k = 0; k < 7; k++) W.push(kinds(run(M.close(lay(G, { field: [0, 4, 8, 12, 16, 20], dry: false })))).includes("wave")); assert.deepEqual(W.slice(0, 3), [false, false, true]); lay(G, { cap: [0, 8, 28], dry: false }); G.foes[0].tide = 3; run(M.loose(G)); assert.equal(G.foes[0].tide, 1); }
  G = start(1, "mukade", {}, { L: [{ id: "mukade", life: 900 }] }); assert.equal(G.foes[0].seg, 3); assert.equal(M.blow(G, G.foes[0], 9999), 300); lay(G, { cap: [0, 8, 28], dry: false }); G.mult = 99; assert.ok(kinds(run(M.loose(G))).includes("crack")); assert.deepEqual([G.foes[0].seg, G.foes[0].life, G.over], [2, 600, null]);
  // 壁は狙われた札を取り返せば崩れる。命が半分を切った主は狙いが変わる
  G = lay(start(1, "nuri"), { hand: [5], field: [4], aim: { 4: [6] } }); assert.equal(G.foes[0].wall, 2); run(M.play(G, 0, 5, 4)); assert.equal(G.foes[0].wall, 1); G = lay(start(1, "enma"), { cap: [0, 8, 28], dry: false }); G.foes[0].life = 455; assert.ok(kinds(run(M.loose(G))).includes("rage"));
  const X = new Set(); for (const id of Object.keys(M.FOE)) { const F = M.FOE[id]; for (const q of [...F.L, ...(F.R || [])].flat()) { assert.ok(!q[2] || M.DO[q[2]], id); X.add(q[2]); } assert.ok(M.DO[F.x] && F.t && F.how, id); X.add(F.x); } assert.deepEqual(Object.keys(M.DO).filter((k) => !X.has(k)), []);
});

/* ---- 部屋 ---- */
const sit = (names, cpus = 0) => { const r = new Room({}, {}), W = names.map((name, i) => { const w = { out: [], send(s) { this.out.push(JSON.parse(s)); }, close() {} }; r.on(w, { t: "hello", id: `abcdefgh${i}`, name }); return w; }); for (let i = 0; i < cpus; i++) r.on(W[0], { t: "cpu", on: true }); return { r, W, last: (i, t) => W[i].out.findLast((m) => m.t === t) }; };
const begin = (q, o = {}) => { q.r.on(q.W[0], { t: "start", game: "michi", ...o }); for (const w of q.W) q.r.on(w, { t: "ok" }); assert.equal(q.r.phase, "ready"); clearTimeout(q.r.timer); q.r.phase = "play"; };
test("道連れ: 1人でも始まる。部屋のCPUは混ざらない。3人では始まらない", () => {
  const q = sit(["あき"], 2); begin(q); assert.equal(q.r.cast.length, 1); q.r.on(q.W[0], { t: "lead", id: "oni" }); assert.equal(q.r.game.ph, "gift"); q.r.on(q.W[0], { t: "exit" }); assert.equal(q.r.phase, "lobby"); q.r.stop();
  const t = sit(["あき", "はる", "なつ"]); t.r.on(t.W[0], { t: "start", game: "michi" }); assert.equal(t.r.phase, "lobby");
});
test("道連れ: 相棒が抜けたら残った人がそのまま続ける。続きの記録からも始められる", () => {
  const q = sit(["あき", "はる"]); begin(q); q.W.forEach((w, i) => q.r.on(w, { t: "lead", id: ["oni", "kapa"][i] })); assert.equal(q.r.game.ph, "gift"); q.r.on(q.W[1], { t: "exit" }); assert.equal(q.r.phase, "play"); assert.equal(q.last(0, "news").name, "はる"); assert.equal(q.last(1, "room").seat, -1); assert.ok(q.r.game.T.p[1].out); q.r.stop();
  const T = R.start(1); T.map = R.chart(rng(4)); T.p[0].id = "tanu"; T.trail = [0, T.map[0][0].to[0]]; T.step = 2; T.life = 31; const s = sit(["あき"]); begin(s, { load: R.pack(T) }); assert.equal(s.r.game.ph, "road"); assert.equal(s.r.game.T.life, 31); assert.equal(s.r.game.T.step, 2); s.r.stop();
  const d = sit(["あき", "はる"]); begin(d); d.r.players[1].ws = null; d.r.cast[1].gone = Date.now(); d.r.paused = true; d.r.on(d.W[0], { t: "alone" }); assert.equal(d.r.paused, false); assert.ok(d.r.game.T.p[1].out); d.r.stop();
});
test("道連れ: 深さを選べるのは部屋を作った人だけ。2人に同じ深さが見え、旅にも効く。続きからなら記録の深さ", () => {
  const q = sit(["あき", "はる"]); q.r.on(q.W[1], { t: "set", deep: 4 }); assert.equal(q.last(0, "room").deep, 0); for (const deep of [11, -1, 2.5, "3"]) q.r.on(q.W[0], { t: "set", deep }); assert.equal(q.last(1, "room").deep, 0); q.r.on(q.W[0], { t: "set", deep: 4 }); for (const i of [0, 1]) assert.equal(q.last(i, "room").deep, 4); begin(q); assert.equal(q.r.game.T.deep, 4); assert.equal(q.r.game.kit(1).deep, 4); q.r.stop();
  const T = R.start(1, 7); T.map = R.chart(rng(4), 7); T.p[0].id = "tanu"; const s = sit(["あき"]); begin(s, { load: R.pack(T) }); assert.equal(s.r.game.T.deep, 7); s.r.stop();
});
test("道連れ: 頼みごと、行き先の相談、くじ引き", () => {
  const g = new Michi({ seats: [{}, {}], seed: 5 }), got = (i, t) => (g.frame(i)?.q || []).filter((q) => q.t === t); g.input(0, { t: "lead", id: "oni" }); g.input(1, { t: "lead", id: "kapa" }); for (const i of [0, 1]) g.input(i, { t: "got", c: g.given(i).ch[0].slice(0, 3), m: 0 }); if (g.ph === "trove") for (const i of [0, 1]) g.input(i, { t: "trove", v: 0 }); assert.equal(g.ph, "road");
  got(0, ""); got(1, ""); const W = R.ways(g.T); assert.ok(W.length > 1); g.input(0, { t: "look", s: 3, v: 0 }); assert.deepEqual(got(1, "look"), [{ t: "look", s: 3, v: 0 }]); g.input(0, { t: "vote", v: W[0] }); g.input(0, { t: "lot" }); assert.equal(g.ph, "road"); g.input(1, { t: "vote", v: W[1] }); assert.equal(g.ph, "road"); g.input(1, { t: "lot" }); assert.equal(g.ph, "fight"); const v = got(0, "lot")[0].v; assert.ok(W.slice(0, 2).includes(v)); assert.equal(g.T.trail[0], v);
  got(1, ""); const c = g.G.p[1].hand[0]; g.input(0, { t: "wish", k: "out", c }); assert.deepEqual(got(1, "wish")[0].w, [null, { k: "out", c }]); g.input(0, { t: "wish", k: "out", c: g.G.p[0].hand[0] }); assert.equal(got(1, "wish").length, 0); g.input(0, { t: "wish", k: "out", c }); assert.deepEqual(got(1, "wish")[0].w, [null, null]);
});
test("道連れ: 会った妖怪とたおした数の記録、実績の条件、次の丁目が開く順", async () => {
  const box = {}; globalThis.localStorage = { getItem: (k) => box[k] ?? null, setItem: (k, v) => void (box[k] = String(v)) };
  const D = await import("../public/michi-deep.js"), { BOSS, FOE } = await import("../public/michi-gear.js"), { FEAT } = await import("../public/feat.js"), ok = (d, two) => D.won(d, two).filter(Boolean);
  const all = Object.keys(FOE); for (const id of all.slice(1)) assert.ok(D.meet(id)); assert.equal(D.cho(), false); assert.equal(D.meet(all[1]), false); D.meet(all[0]); assert.equal(D.cho(), "cho");
  assert.deepEqual(ok(0, false), ["ka1", "hitori"]); assert.deepEqual(ok(5, true), ["ka1", "futari", "c5"]); BOSS.forEach(D.slay); assert.deepEqual(ok(10, true), ["ka1", "futari", "nushi", "c5", "c10"]); for (const k of [...ok(10, true), ...ok(0), D.cho(), "hana", "mamo"]) assert.ok(FEAT[k], k);
  assert.equal(D.record().top, 0); assert.equal(D.clear(0, "oni").open, 1); assert.ok(!D.clear(0, "oni").open); assert.equal(D.record().top, 1); box["sanzu-michi-deep"] = "{こわれた"; assert.equal(D.record().top, 0);
});
test("道連れ: 長い戦いは敵が焦れて、数字が番ごとに増える", () => {
  for (const [id, n] of [["susu", M.LATE[0]], ["umi", M.LATE[1]]]) { const G = start(2, id); G.turn = n; assert.ok(!kinds(run(M.plan(G))).includes("late")); assert.equal(M.late(G), 0); assert.ok(!M.states(G).some((s) => s.x === "late")); const v = M.power(G, G.foes[0], 20); G.turn++; assert.ok(kinds(run(M.plan(G))).includes("late")); assert.equal(M.states(G).find((s) => s.x === "late").v, `+${M.LATE[2]}%`); G.turn++; assert.ok(!kinds(run(M.plan(G))).includes("late")); assert.ok(M.power(G, G.foes[0], 20) > v); }
});
test("道連れ: 奥義に要る札はリーダーと人数ごと", () => {
  for (const id of R.LEADERS) for (const n of [1, 2]) { const T = R.start(n); T.p.forEach((p) => (p.id = id)); const G = M.battle(T, R.beast(T, 0, { id: "susu", k: "foe" }), rng(3)), U = M.ULT[id]; assert.equal(M.need(G, 0), n < 2 ? U.s : U.c); assert.ok(Math.min(U.s, U.c) >= 7 && Math.max(U.s, U.c) <= 36, id); }
});
/* ---- 今日の道連れ ---- */
const Y = await import("../public/michi-day.js"), { KIND } = await import("../public/oni-core.js"), { DAY } = await import("../public/michi-gear.js"), dayOf = (k) => { for (let d = 1; d < 32; d++) if (Y.law(20270100 + d) === DAY[k]) return 20270100 + d; };
test("今日の道連れ: 同じ日付なら地図も敵もごほうびも配り札も同じ。部屋の乱数に左右されない", () => {
  const walk = (seed, n) => { const g = new Michi({ seats: Array(n).fill({}), seed, day: 20270102 }), out = [JSON.stringify(g.T.map)]; for (let i = 0; i < n; i++) g.input(i, { t: "lead", id: ["tanu", "nue"][i] }); out.push(JSON.stringify(g.gift.map((q) => q?.ch))); for (let i = 0; i < n; i++) g.input(i, { t: "got", c: g.gift[i].ch[0].slice(0, g.gift[i].n), m: 0 }); out.push(JSON.stringify(g.stop)); for (let i = 0; i < n; i++) g.input(i, { t: "trove", v: 0 }); assert.equal(g.ph, "road"); const w = R.ways(g.T)[0]; for (let i = 0; i < n; i++) g.input(i, { t: "vote", v: w }); if (g.G) out.push(JSON.stringify([g.T.foe, g.G.field, g.G.deck, g.G.p.map((p) => p.hand)])); return out; };
  for (const n of [1, 2]) { const a = walk(1, n), b = walk(99, n); assert.equal(a.length, 4); assert.deepEqual(a, b); }
  assert.notDeepEqual(new Michi({ seats: [{}], seed: 1, day: 20270103 }).T.map, new Michi({ seats: [{}], seed: 1, day: 20270113 }).T.map);
});
test("今日の道連れ: 決まりは10日でひと回り。どの決まりでも1人でも2人でも終わる。続きからでも同じ旅", () => {
  assert.equal(new Set([...Array(10)].map((_, k) => Y.law(20270101 + k).n)).size, 10); assert.deepEqual(Y.law(0), {}); for (const D of Object.values(DAY)) { assert.ok(D.n && D.m.length === 1 && D.t.length <= 20, D.n); assert.ok(!/すると|なら、|ことで|は、/.test(D.t), D.t); }
  for (const k in DAY) for (const n of [1, 2]) { const { g, saved } = trip(n, 3, { day: dayOf(k), easy: 1, load: n > 1 ? 120 : -1 }); assert.ok(g.over, k); assert.equal(g.over.day, dayOf(k)); assert.equal(g.over.deep, 0); if (saved) assert.equal(R.revive(saved, n).day, dayOf(k)); }
});
test("今日の道連れ: 10の決まりが書いてある通りに効く", () => {
  const T = (k, n = 1) => { const g = new Michi({ seats: Array(n).fill({}), seed: 5, day: dayOf(k) }); for (let i = 0; i < n; i++) g.input(i, { t: "lead", id: "oni" }); return g; }, count = (g, k) => g.T.map.flat().filter((q) => q.k === k).length;
  for (let s = 0; s < 6; s++) { const g = T("hi"), G = M.battle(g.T, R.beast(g.T, 0, { k: "foe", id: "nama" }), rng(s)); [...M.open(G)]; assert.ok(G.field.filter((c) => KIND[c] === 8).length >= 2); }
  assert.equal(count(T("ta"), "shop"), 0); assert.ok(count(T("ta"), "chest") > 4); assert.equal(count(T("kyo"), "foe"), 0); assert.ok(count(T("kyo"), "hard") > 8);
  assert.equal(T("ten").T.mix.length, 4); assert.equal(T("ka").T.mix.length, 11); assert.equal(T("ina").T.life, 30); assert.equal(R.rest(T("ina").T), R.rest(R.start(1)) + DAY.ina.heal); assert.equal(R.rest(T("ina").T), 15); assert.equal(T("hou").T.rel.length, 2);
  for (const p of T("kiwa", 2).T.p) assert.equal(p.ch.length, 1); assert.ok(DAY.ko.calm);
  const up = (k) => { const g = T(k), G = M.battle(g.T, R.beast(g.T, 0, { k: "foe", id: "nama" }), rng(4)); [...M.open(G)]; const c = G.p[0].hand.find((c) => c < 48 && M.catches(G, c, 0).length) ?? G.p[0].hand[0]; for (const x of M.play(G, 0, c, M.catches(G, c, 0)[0]?.[0] ?? null)) if (x.ask) break; return G.p[0].u; }; assert.equal(up("ou"), 2 * up("ina"));
});
test("今日の道連れ: 選べるのは部屋を作った人。日付は今日の前後だけ。段は効かない", async () => {
  assert.ok(Y.valid(20280229)); for (const d of [0, 20270229, 20271301, 20270100, "20270101", 1.5, NaN]) assert.ok(!Y.valid(d), String(d)); const now = Date.UTC(2027, 0, 5, 12); assert.ok(Y.near(20270105, now) && Y.near(20270104, now) && Y.near(20270106, now)); assert.ok(!Y.near(20270103, now) && !Y.near(20270108, now));
  const g = new Michi({ seats: [{}], seed: 2, day: 20270105 }), o = R.pack(g.T); g.T.p[0].id = o.p[0].id = "oni"; assert.equal(R.revive(R.pack(g.T), 1).day, 20270105); assert.equal(R.revive({ ...R.pack(g.T), y: 20270230 }, 1)?.day ?? 0, 0);
  const d = Y.today(), q = sit(["あき", "はる"]); q.r.on(q.W[1], { t: "set", day: d }); assert.equal(q.last(0, "room").day, 0); q.r.on(q.W[0], { t: "set", day: 20200101 }); assert.equal(q.last(0, "room").day, 0); q.r.on(q.W[0], { t: "set", deep: 4 }); q.r.on(q.W[0], { t: "set", day: d }); for (const i of [0, 1]) assert.equal(q.last(i, "room").day, d); begin(q); assert.equal(q.r.game.T.day, d); assert.equal(q.r.game.T.deep, 0); assert.equal(q.r.game.kit(1).day, d); q.r.stop();
});
test("今日の道連れ: その日の最高記録と送る言葉", () => {
  const was = globalThis.localStorage, m = new Map(); globalThis.localStorage = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) };
  try {
    const q = (o) => ({ day: 20270103, who: ["oni"], won: false, step: 4, rounds: 20, ...o }); assert.ok(Y.note(q())); assert.ok(!Y.note(q({ step: 3 }))); assert.ok(Y.note(q({ step: 7 }))); assert.ok(Y.note(q({ won: true, step: 26, rounds: 50 }))); assert.ok(!Y.note(q({ step: 10 }))); assert.ok(Y.note(q({ won: true, step: 10, rounds: 41 }))); assert.ok(Y.note(q({ who: ["oni", "nue"], step: 2 })));
    const r = Y.record(20270103); assert.deepEqual([r.solo.rounds, r.duo.step, r.all], [41, 2, 1]); assert.equal(Y.record(20270104).solo, undefined); assert.equal(Y.record(20270104).all, 1); assert.ok(Y.note(q({ day: 20270104, step: 1 }))); assert.ok(!Y.note(q({ won: true, step: 10 }))); assert.equal(Y.record(20270104).solo.step, 1); m.set("sanzu-michi-day", "{こわれた"); assert.equal(Y.record(20270103).all, 0);
    const s = Y.brag(q({ step: 12 }), "https://example.com"); assert.match(s, /^道連れ 今日の旅 1\/3\n/); assert.ok(s.includes("●●●●●●●●●\n●●●○○○○○○\n○○○○○○○○○\n1人 二の層 4段目まで")); assert.ok(Y.brag(q({ won: true, who: [1, 2] }), "u").includes("●●●●●●●●●\n2人 踏破 20番"));
  } finally { globalThis.localStorage = was; }
});

test("道連れ: こいこいのあとにお守りの加点が下がらない", () => {
  const T = R.start(1), p = T.p[0]; p.id = "oni"; p.ch = ["michi", "mukizu", "okifuda"]; p.lv = { michi: 1, okifuda: 1 }; const G = M.battle(T, { id: "susu", at: 1, L: [{ id: "susu", life: 9000 }] }, rng(5)); run(M.open(G)); lay(G, { cap: [0, 8, 28], dry: false }); G.st.lay = 2;
  const a = M.score(G); run(M.hold(G)); G.life = 1; G.cap = [0, 8, 28]; const b = M.score(G); assert.ok(a.plus.some((x) => x[2] === "michi") && a.xs.some((x) => x[2] === "mukizu")); assert.equal(b.pts, a.pts); assert.equal(b.mul, a.mul + 1); assert.ok(b.dmg > a.dmg); G.aim = {}; run(M.loose(G)); G.cap = [0, 8, 28]; G.life = 1; assert.ok(M.score(G).pts < a.pts, "放てば元に戻る");
});
test("道連れ: 3つの層。主を討てば命が戻って次の地図。続きの記録も層ごと", () => {
  assert.equal(M.FLOOR.length, 3); const A = M.FLOOR.flatMap((q) => [...q.foe, ...q.boss]); assert.deepEqual([...A].sort(), Object.keys(M.FOE).sort()); assert.equal(new Set(A).size, 24);
  const T = R.start(2); T.p.forEach((p, i) => (p.id = ["oni", "nue"][i])); T.map = R.chart(rng(5)); for (let s = 0, v = 0; s < R.LAST; s++) { T.trail.push(v); v = T.map[s][v].to[0]; } T.step = R.LAST; T.life = 11; const had = T.trail.map((v, s) => T.map[s][v].ev).filter(Boolean);
  assert.equal(R.place(R.far(T)), "一の層 9段目"); assert.equal(R.descend(T, rng(6)), 64); assert.deepEqual([T.fl, T.step, T.life, T.max, T.trail.length], [1, 0, 75, 75, 0]); for (const ev of had) assert.ok(T.met.includes(ev)); assert.equal(R.place(R.far(T)), "二の層 1段目"); assert.ok(M.FLOOR[1].boss.includes(T.map[R.LAST][0].id));
  const o = JSON.parse(JSON.stringify(R.pack(T))), b = R.revive(o, 2); assert.deepEqual([b.fl, b.step, b.met], [1, 0, T.met]); assert.equal(R.revive({ ...o, f: 0 }, 2), null, "ほかの層の敵は受けつけない"); assert.equal(R.revive({ ...o, v: 2 }, 2), null, "前の形の記録");
  const L = [0, 1, 2].map((fl) => { const t = R.start(2); t.fl = fl; return R.beast(t, 3, { id: M.FLOOR[fl].foe[0], k: "foe" }); }); const hp = L.map((q) => q.L.reduce((s, o) => s + o.life, 0)); assert.ok(hp[0] < hp[1] && hp[1] < hp[2] && L[0].at < L[1].at && L[1].at < L[2].at);
  for (const s of [1, 2, 3]) { const t = R.start(1); t.fl = 2; for (const k of R.relics(t, rng(s), 3, 1)) assert.ok(M.RELIC[k].r > 1); }
});
test("道連れ: 中身も先も同じマス（通行手形で並んで見える宝箱）なら指が割れても進む", () => {
  let n = 0; for (let s = 0; s < 60; s++) { const T = R.start(2); T.fl = s % 3; T.rel = ["tegata"]; T.map = R.chart(rng(s + 1), 0, {}, T.fl); assert.ok(!R.twins(T, 0, 1)); assert.ok(!R.twins(T, 0, undefined)); T.step = 4; const L = T.map[4]; for (let a = 0; a < L.length; a++) for (let b = a + 1; b < L.length; b++) { const same = L[a].k === "chest" && L[b].k === "chest" && L[a].to.join() === L[b].to.join(); assert.equal(R.twins(T, a, b), same); n += same; } }
  assert.ok(n > 5);
});
test("道連れ: 受けとれない返事にも黙らない。選ぶ画面をもう一度送る", () => {
  const last = (g, i) => g.frame(i).q.at(-1), at = (n, k, seed, ev) => { const T = R.start(n); T.fl = 1; T.map = R.chart(rng(seed), 0, {}, 1); T.p.forEach((p, i) => { p.id = ["kapa", "nue"][i]; p.ch = ["kasa"]; p.lv = { kasa: 1 }; }); T.map[2].forEach((q) => { q.k = k; delete q.id; delete q.ev; if (ev) q.ev = ev; }); T.trail = [0, T.map[0][0].to[0]]; T.step = 2; const g = new Michi({ seats: Array(n).fill({}), seed, load: JSON.parse(JSON.stringify(R.pack(T))) }); for (let i = 0; i < n; i++) g.input(i, { t: "vote", v: R.ways(g.T)[0] }); for (let i = 0; i < n; i++) g.frame(i); return g; };
  // 層の主のあとはお守り2つ。1つだけや0個が届いても、選び直せば進む
  const g = at(1, "fire", 5); g.T.foe = { id: M.FLOOR[1].boss[0] }; g.T.down = 9; g.reward(3); const q = last(g, 0); assert.equal(q.n, 2); for (const c of [[], q.ch[0].slice(0, 1), ["nai", "nai2"]]) { g.input(0, { t: "got", c, m: 0 }); const w = last(g, 0); assert.deepEqual([w.t, w.ch, !!w.done], ["gift", q.ch, false]); }
  g.input(0, { t: "got", c: q.ch[0].slice(0, 2), m: 0 }); assert.equal(g.ph, "trove"); g.frame(0); g.input(0, { t: "trove", v: 9 }); assert.equal(last(g, 0).t, "trove"); g.input(0, { t: "trove", v: 0 }); assert.equal(g.ph, "road");
  // 闇市。相棒の買い物で命が足りなくなったら、今の様子を送り直す
  const h = at(2, "shop", 8); h.T.life = 20; const [a, b] = [0, 1].map((i) => h.stop.L[i][0]); h.input(0, { t: "stop", v: a }); h.T.life = 2; h.frame(1); h.input(1, { t: "stop", v: b }); const w = last(h, 1); assert.deepEqual([w.t, w.done, w.kit.life], ["stop", false, 2]); h.input(1, { t: "stop", v: "no" }); assert.equal(h.ph, "road");
  // 出来事の2度押し。前の問いへの答えは次の問いに回らない
  let held = 0; for (let seed = 1; seed < 9; seed++) { const e = at(1, "event", seed, Object.keys(E.EVENT).find((k) => E.EVENT[k].step)); e.input(0, { t: "stop", v: 0, n: 0 }); if (e.ph !== "stop") continue; held++; assert.equal(e.stop.n, 1); e.input(0, { t: "stop", v: 0, n: 0 }); assert.equal(e.stop.n, 1); } assert.ok(held);
});

test("道連れ: 持ち物が増えきった2人の記録も「続きから」で受けとれる長さ", async () => {
  const { readFileSync } = await import("node:fs"), { CHARM } = await import("../public/oni-core.js"), BIG = +readFileSync(new URL("../src/index.js", import.meta.url), "utf8").match(/const BIG = (\d+)/)[1], g = new Michi({ seats: [{}, {}], seed: 5 }), T = R.start(2);
  T.p.forEach((p, i) => { p.id = ["kapa", "nue"][i]; p.ch = Object.keys(CHARM).slice(0, 40); p.lv = Object.fromEntries(p.ch.map((k) => [k, 3])); }); T.map = R.chart(rng(4)); T.rel = Object.keys(M.RELIC); T.mk = Object.fromEntries(Array.from({ length: 48 }, (_, c) => [c, "kin"]));
  const n = JSON.stringify({ t: "start", game: "michi", load: T }).length; assert.ok(g && n > 2048 && n < BIG, String(n));
});
// 点検で見つかった不具合。同じ形で戻らないように残す
test("道連れ: 放つ時だけの倍率は斬りに掛けない。毒と痛みは見込みと同じだけ減る", () => {
  const kasu = [...Array(48).keys()].filter((c) => CO.KIND[c] === 1).slice(0, 10), G = lay(start(1), { cap: kasu, dry: false }); G.p[0].ch = new Set(["gomi"]); M.tie(G); assert.ok(M.score(G).mul > M.mul(G)); run(M.hold(G)); assert.equal(M.mul(G), 2); G.cap = kasu; assert.equal(M.score(G).mul, 5);
  for (const [k, n] of [[0, 5], [1, 6], [3, 8]]) { const D = lay(start(1, "take"), { field: [4], aim: { 4: [5, "doku"] }, dry: false }); D.doku = k; assert.equal(M.due(D) + k, n); run(M.close(D)); assert.equal(D.life, 60 - n); assert.equal(D.doku, k ? k + 1 : 2); }
  const H = lay(start(1, "susu", {}, { L: [{ id: "susu", life: 900 }, { id: "susu", life: 900 }] }), { field: [4, 12], aim: { 4: [20], 12: [20] }, dry: false }); H.aim[12].f = 1; H.p[0].ch = new Set(["takami"]); H.p[0].lv = { takami: 2 }; M.tie(H); H.life = 45; const due = M.due(H); run(M.close(H)); assert.equal(H.life, 45 - due);
  // 毒だけの番も、悪夢札も「命が減った」に数える
  const U = lay(start(1), { dry: false }); U.p[0].ch = new Set(["urami", "uke"]); M.tie(U); U.doku = 1; run(M.close(U)); assert.equal(U.p[0].g.urami, 1); const N = lay(start(1), { dry: false }), a = 48 + Object.keys(M.KA).indexOf("akumu") * 8; N.p[0].hand = [a]; N.p[0].left = 1; run(M.play(N, 0, a)); assert.equal(N.life, 57); assert.ok(N.hurt >= 3 && N.st.cut);
});
test("道連れ: 山札が薄くても奥義は書いてある通り。呼び水は手札で取った時だけ。罪は毎番変わる", () => {
  const thin = (id, o) => { const G = lay(start(1), { ...o, dry: false }); G.p[0].id = id; G.p[0].u = 99; G.p[0].left = 1; G.out = G.deck; G.deck = []; return G; }; let G = thin("tengu", { hand: [5] }); run(M.ult(G, 0)); assert.equal(G.p[0].hand.length, 3); G = thin("kitsune", { hand: [5], field: [1, 9, 13] }); run(M.ult(G, 0)); assert.ok(G.field.every((c) => CO.KIND[c] > 1)); G = thin("moku", { hand: [5], field: [1, 9, 13] }); G.deck = [47]; G.out = G.out.filter((c) => c !== 47); run(M.ult(G, 0)); assert.ok(G.cap.length >= 4); assert.equal(new Set(flat(G)).size, 48);
  G = lay(start(1), { hand: [5], field: [1, 9, 13], dry: false }); G.p[0].id = "kumo"; G.p[0].u = 99; G.tmp = { 1: "yobi" }; G.deck = [47, ...G.deck.filter((c) => c !== 47)]; assert.ok(!kinds(run(M.ult(G, 0))).includes("draw"));
  const E = start(1, "enma"); let was = 0; for (let t = 0; t < 40; t++) { run(M.plan(E)); assert.notEqual(E.sin.k, was); was = E.sin.k; }
  const T = R.start(1, 0); T.rel = ["neko"]; T.life = 20; T.p[0].id = "oni"; const n = R.descend(T, rng(1)); assert.equal(T.life, T.max); assert.equal(n, T.max - 20); const D = R.start(1, 3); D.rel = ["neko"]; D.p[0].id = "oni"; D.life = 20; R.descend(D, rng(1)); assert.equal(D.life, 20 + Math.round((D.max - 20) / 2) + 8);
});
test("道連れ: 相棒が選んでいる途中で抜けても続く。その間に頼んだ奥義と渡す札は順番待ち", () => {
  const war = () => { const g = new Michi({ seats: [{}, {}], seed: 5 }); ["oni", "kumo"].forEach((id, i) => { g.T.p[i].id = id; }); g.clash({ k: "foe", id: "susu" }); for (const f of g.G.foes) f.life = f.max = 9000; g.G.aim = {}; for (const p of g.G.p) { p.u = 99; p.hand = p.hand.filter((c) => c < 48); } return g; };
  let g = war(); g.input(1, { t: "ult" }); assert.equal(g.ask.i, 1); g.leave(1); assert.equal(g.ask, null); assert.equal(g.gen, null); assert.ok(g.G.cap.length >= 3); const q = g.q[0].at(-1); assert.ok(["go", "decide"].includes(q.t));
  g = war(); g.input(1, { t: "ult" }); const c = g.G.p[0].hand[0]; g.input(0, { t: "pass", c }); g.input(0, { t: "ult" }); assert.ok(g.G.p[0].hand.includes(c)); for (let k = 0; k < 3; k++) g.input(1, { t: "pick", v: g.ask.h[0] }); assert.ok(!g.G.p[0].hand.includes(c) && g.G.p[1].hand.includes(c)); assert.ok(g.G.p[0].u < 99); assert.equal(g.gen, null);
  // 1人の途中で敵の強さが変わったことも届く
  assert.equal(g.view(0).at, g.G.at);
});
test("道連れ: 「自分だけ」の印は持った人の手札だけが変わるお守りに付く。相棒の手札は変わらない", () => {
  const look = (k) => { const T = R.start(2); T.p[0].id = "oni"; T.p[1].id = "hebi"; T.mk = { 0: "haku", 8: "haku", 16: "haku" }; if (k) { T.p[0].ch = [k]; T.p[0].lv = { [k]: 1 }; } const G = M.battle(T, R.beast(T, 1, { k: "foe", id: M.FLOOR[0].foe[0] }), rng(5)); run(M.open(G, true)); return [G.p[0].hand.length + (G.p[0].hand.includes(CO.WILD) ? 1 : 0), G.p[1].hand.length]; };
  const [mine, his] = look(), own = []; for (const k of Object.keys(CO.CHARM).filter((k) => !M.NO.includes(k))) { const [a, b] = look(k); assert.equal(b, his, k); if (a !== mine) own.push(k); }
  const mark = (k) => (M.CO[k] || CO.CHARM[k]).own; assert.deepEqual(own.filter((k) => !mark(k)), []); assert.deepEqual(own.filter((k) => !CO.CHARM[k].co).sort(), Object.keys(M.CO).filter((k) => M.CO[k].own).sort()); assert.ok(own.includes("mangetsu") && M.CO.mangetsu.own === 2);
});
test("道連れ: お守りと札効果で増えるめくりは手札1枚につき2枚まで。山札は1番で尽きない", () => {
  const ready = (ch, lv = {}) => { const G = lay(start(2), { hand: [0], field: [1, 9, 13, 21], dry: false }); G.p[0].ch = new Set(ch); G.p[1].ch = new Set(ch); for (const p of G.p) Object.assign(p.lv, lv); M.tie(G); G.p[0].left = 1; return G; }, draws = (L) => L.filter((q) => q.t === "draw" && q.c < 48).length;
  // 1枚も増えなければ1枚。呼び水は手札で取れば1枚増えて、めくれた札では続かない
  let G = ready([]); assert.equal(draws(run(M.play(G, 0, 0, 1))), 1); G = ready([]); G.tmp = Object.fromEntries([...Array(48).keys()].filter((c) => c > 3).map((c) => [c, "yobi"])); assert.equal(draws(run(M.play(G, 0, 0, 1))), 1); G = ready([]); G.tmp = { 1: "yobi" }; assert.equal(draws(run(M.play(G, 0, 0, 1))), 2);
  // ぜんぶ重ねても3枚。レベルを上げた篝火と波に乗るはめくる枚数でなく痛みが増える
  const all = ["kagari", "nidomi", "ushi", "nami", "hiroi"], top = Object.fromEntries(all.map((k) => [k, 3])); for (let s = 0; s < 30; s++) { G = ready(all, top); G.wave = 1; G.tmp = { 0: "yobi", 1: "yobi" }; G.deck = [...G.deck.slice(s % 20), ...G.deck.slice(0, s % 20)]; assert.ok(draws(run(M.play(G, 0, 0, 1))) <= 3); }
  const hurt = (lv) => { G = ready(["kagari"], { kagari: lv }); G.deck = [40, 36, ...G.deck.filter((c) => c !== 40 && c !== 36)]; return run(M.play(G, 0, 0, 1)).filter((q) => q.t === "harm" && q.by === "kagari").reduce((a, q) => a + q.n, 0); }; assert.ok(hurt(3) > hurt(1) && hurt(1) > 0); G = ready(["nami"]); const calm = M.edge(G, 1); G.wave = 1; assert.ok(M.edge(G, 1) > calm);
});
/* ---- 道連れだけのお守りと、増えた秘宝 ---- */
const X_ = await import("../public/michi-charm.js"), O_ = await import("../public/oni-trip.js"), wearing = (ch, rel = [], n = 1, id = "susu") => { const T = R.start(n); T.mix = []; T.p.forEach((p, i) => (p.id = ["kitsune", "kapa"][i])); T.p[0].ch = [...ch]; for (const c of ch) if (CHARM[c].v) T.p[0].lv[c] = 1; for (const k of rel) R.hold(T, k); const G = M.battle(T, { id, hard: false, at: 1, L: [{ id, life: 9000 }] }, rng(3)); for (const _ of M.open(G)); return G; };
test("道連れだけのお守り: 鬼札の並びには出ない。道連れでは専用と極も並ぶ", () => {
  const co = Object.keys(X_.EXTRA); assert.equal(co.length, 43); assert.ok(co.every((k) => CHARM[k].co && CHARM[k].g.length === 1 && CHARM[k].t && (CHARM[k].k || CHARM[k].f)));
  const draw = (o) => { const S = new Set(), r = rng(9); for (let n = 0; n < 900; n++) for (const c of O_.charms({ me: R.LEADERS[n % 13], ch: [], lv: {}, s: n % 4, ...o }, r)) S.add(c); return S; }, a = draw({}), b = draw({ co: 1 }); assert.ok(![...a].some((k) => CHARM[k].co)); assert.ok(co.filter((k) => b.has(k)).length > 38, String(co.filter((k) => !b.has(k))));
  const r = rng(4); for (let n = 0; n < 200; n++) assert.ok(O_.charms({ me: R.LEADERS[n % 13], ch: [], lv: {}, s: n % 4, co: 1, top: 1 }, r).some((c) => CHARM[c].r === 3));
});
test("道連れだけのお守り: 倍率、毒、写し、狙いよけ、札の枚数", () => {
  // 免許皆伝: 奥義のたび倍率+1。放っても残る
  let G = wearing(["kaiden"]); G.p[0].u = 99; const was = M.mul(G); run(M.ult(G, 0)); assert.equal(M.mul(G) - was, 1); assert.equal(G.keep.kaiden, 1);
  // 毒: 番の終わりに敵の命が減り、半分に薄まる。毒沼なら薄まらない
  for (const [ch, left] of [[["mushi"], (v) => Math.floor(v / 2)], [["mushi", "numa"], (v) => v]]) { G = wearing(ch); const v = G.foes[0].ven, hp = G.foes[0].life; assert.ok(v > 0); G.aim = {}; const E = run(M.close(G)); assert.equal(E.find((q) => q.t === "harm" && q.by === "ven").n, v); assert.ok(hp - G.foes[0].life >= v); assert.ok(G.foes[0].ven >= left(v)); }
  // 不動明王: いちばん重い狙いを1つ受けない
  G = lay(wearing(["fudo"]), { field: [4, 12], aim: { 4: [7], 12: [20] } }); const two = M.due(G); assert.equal(two, 7); const hp = G.life; run(M.close(G)); assert.equal(hp - G.life, 7);
  // 早駆け: 1枚多く出せて手札は2枚少ない
  const [a, b] = [wearing([]), wearing(["hayagake"])]; assert.equal(b.p[0].left - a.p[0].left, 1); assert.equal(M.room(a, 0) - M.room(b, 0), 2);
  // 恋文: 短冊3枚以上で放つ時だけ
  for (const [cap, n] of [[[1, 5, 9], 3], [[1, 5], 0]]) { G = lay(wearing(["fumi"]), { cap }); G.life = 30; run(M.loose(G)); assert.equal(G.life, 30 + n); }
  // 見通しの写しで遊んでも元の戦いは変わらない
  G = wearing(["numa", "mushi", "kaiden", "kakushi"], ["tsuru", "soroban"]); const keep = JSON.stringify([G.keep, G.foes, G.cnt, G.tmp, [...G.rel], G.life]), Z = M.clone(G); for (let t = 0; t < 6 && !Z.over; t++) { const c = Z.p[0].hand[0]; if (c === undefined || !M.playable(Z, 0)) break; const A = M.catches(Z, c, 0, true); run(M.play(Z, 0, c, A[0]?.[0] ?? null)); } run(M.close(Z)); assert.equal(JSON.stringify([G.keep, G.foes, G.cnt, G.tmp, [...G.rel], G.life]), keep);
});
test("秘宝: 40種。兜、注連縄、折り鶴、御神木、人魂提灯、砂時計、草鞋、薬籠", () => {
  assert.equal(Object.keys(M.RELIC).length, 40); assert.ok(Object.values(M.RELIC).every((q) => q.g.length === 1 && q.t && q.n));
  const due = (rel) => { const G = lay(wearing([], rel), { field: [4], aim: { 4: [20] } }); return M.due(G); }; assert.equal(due(["kabuto"]), due([]) / 2); { const G = wearing([], ["nawa"]); assert.equal(M.fury(G), 0); assert.ok(M.fury(wearing([])) > 0); }
  let G = lay(wearing([], ["tsuru"]), { field: [4], aim: { 4: [500] } }); run(M.close(G)); assert.ok(!G.over && G.life >= 15 && !G.rel.has("tsuru")); G = lay(wearing([]), { field: [4], aim: { 4: [500] } }); run(M.close(G)); assert.equal(G.over.win, 0);
  assert.equal(wearing(["toishi"], ["sakaki"]).p[0].lv.toishi, 2); assert.equal(wearing([], ["hito"]).foes[0].life, 6750);
  G = wearing([], ["suna"]); const m = M.mul(G); for (let t = 0; t < 3; t++) { G.aim = {}; run(M.close(G)); } assert.equal(M.mul(G) - m, 1);
  const T = R.start(1); T.p[0].id = "oni"; const n = R.nap(T); R.hold(T, "yakuro"); assert.ok(R.nap(T) > n * 1.4);
});
