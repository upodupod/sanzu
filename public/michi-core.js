// 道連れ(試作): 2人か1人で道を進む。敵は花札を打たず、次の行動を予告する。画面は持たない
// 札の取り方と役は oni-core.js と同じ。取った札と命は2人で1つ、手札とお守りは1人ずつ。放つ時は2人の力を足す
import { firm, note, CHARM, CUP, HIKARI, ISC, KASU, KIND, MARK, MODE, MORE, ODD, PLANT, TAN, TANE, TOP, TRAIT, WILD, bits, fresh, grabs, inked, lvOf, mkOf, month, moon, shuffle, yaku } from "./oni-core.js";
import { BOSS, DEEP, DEEPS, DO, FLOOR, FOE, KA, LASTS, RELIC, ULT, addKa, kaOf, nth } from "./michi-gear.js";
import { law } from "./michi-day.js";
export { BOSS, DEEP, DEEPS, DO, FLOOR, FOE, KA, LASTS, RELIC, ULT, kaOf, nth };

ODD.splice(0, 9, ...Object.values(KA)); // 変わり札の名前と効きめを、札の名前を出す所へ渡す
export const LIFE = 60; // 最初の命
export const KD = { 1: "カス", 2: "短冊", 4: "タネ", 8: "光" };
// この遊びでのお守りの文と数字。書いていないものは対戦と同じ。NO はここでは出ないもの
export const NO = ["mangetsu", "shichi", "shoki", "mino", "miyage", "yokodori", "nozoki"];
export const CO = {
  kareki: { t: "カスとカスを合わせて取るたび敵に1" }, gomi: { t: "カス役で放てば倍率+3" }, kiba: { t: "猪・鹿・蝶を取るたび敵に#" }, shuten: { t: "酒の役1つにつき倍率+2" }, nekoso: { t: "場に同じ月が2枚なら両方取って敵に2" },
  yaku: { v: 1, t: "敵の攻撃の痛み-#" }, onsen: { v: 1 },
  goraiko: { v: 1 }, chohatsu: { v: 3, t: "こいこいで敵に#" }, kuse: { v: 2, t: "こいこいした局に放つたび この先ずっと+#文 8回まで" }, mikiri: { v: 3, t: "こいこいした番は敵の攻撃の痛み-#" }, haisui: { v: 4, t: "命が半分以下なら+#文" }, gekirin: { v: 1 }, nami: { v: 1, t: "こいこいの次の#番 山札をもう1枚" }, shunen: { t: "命が3割以下なら倍率+3" }, tsuna: { t: "こいこいのたび命+2" }, abura: { t: "こいこいで自分の倍率がもう1上がる", b: "こいこいで命-1" }, mie: { t: "こいこいのたび いまの文をそのまま敵に" },
  ana: { v: 4, t: "敵の攻撃を0まで防ぐたび敵に#" }, dokuhai: { v: 5, t: "盃を取ったら敵に#" }, shichu: { t: "光を取るたび敵に#" }, kaeri: { t: "攻撃を受けた次の局は倍率+#" }, urami: { t: "攻撃を受けるたび この先ずっと+#文 8回まで" }, tatari: { t: "放つ以外で敵を痛めた局は+#文" }, juso: { v: 2, t: "敵が動くたび敵に#" }, sakasa: { t: "敵の攻撃を0まで防ぐたび倍率+1" }, sasoi: { t: "放つ以外で敵を痛めた局は倍率+1" }, kodoku: { t: "放つ以外で与えた痛みと同じ分を 次に放つ時に追加" }, kagami: { t: "攻撃を受けるたび敵の命を上限の5%削る" },
  kachi: { v: 2, t: "放つたび命を#回復" }, oki: { v: 2, t: "攻撃を受けた次の局の始めに命+#" }, takami: { v: 1, t: "命が半分より多ければ敵の攻撃の痛み-#" }, michi: { v: 4, t: "命が8割以上なら+#文" }, uke: { v: 3, t: "攻撃を受けた局は+#文" }, waki: { t: "命の回復が起きた局は+3文 満タンでも数える" }, niou: { t: "敵の攻撃の痛み3割引き", b: "放つ時-2文" }, mukizu: { t: "命が8割以上なら倍率+2" },
  sente: { v: 2, t: "手札を4枚以上残して放てば+#文" }, kenbun: { t: "初めての役で放つたび この先ずっと+#文 8回まで" }, okifuda: { t: "放った時に残った自分の手札1枚につき+#文" }, ushi: { b: "局の始めに命-3" }, denko: { t: "手札を5枚以上残して放てば倍率+2" },
  naire: { v: 2 }, gofu: { v: 2 }, awase: { v: 3 }, zuan: { v: 4 }, sumi: { v: 5, t: "札効果の札を4枚取るごとに敵に#" }, kyomon: { t: "札効果の札を5枚取れば敵の攻撃の痛み半分" }, sumizome: { b: "局の始めに命-1" }, soshin: { t: "札効果の札を6枚取って放てば倍率+2" },
};
const MK = { haku: { w: "放つ時", t: "取って放てば+3文" }, rai: { s: "敵に3", t: "取るたび敵に3" }, bai: { w: "放つ時", t: "取って放てば倍率+1" } };
// 画面に出す文を、この遊びのものに着せ替える。もう一度呼んだら元に戻る。計算には使わない
// fl: いまの層。放つ以外の痛みは層ごとに増えるので、文の数字もその層のもの
let kept = null, worn = 0; export const dressed = () => !!kept;
const STAB = { kareki: 1, nekoso: 2, kiba: 0, chohatsu: 0, ana: 0, dokuhai: 0, shichu: 0, juso: 0, sumi: 0 }; // 敵を痛めるお守り。0でなければ文に書いてある決まった数
export function wear(on, fl = 0) {
  if (on && kept && fl !== worn) wear(false); if (on === !!kept) return; worn = fl; MODE.co = on ? 1 : 0; if (on) { kept = [{}, {}, {}]; const put = (B, k, q, n) => { kept[n][k] = { ...B[k] }; Object.assign(B[k], q); }; for (const k in CO) put(CHARM, k, CO[k], 0); for (const k in ULT) put(TRAIT, k, { t: `奥義 ${ULT[k].n}<br>${ULT[k].t}` }, 1); for (const k in MK) put(MARK, k, MK[k], 2); const z = ZAP[fl]; if (z > 1) { for (const k in STAB) if (STAB[k]) CHARM[k].t = CHARM[k].t.replace("敵に" + STAB[k], "敵に" + STAB[k] * z); else CHARM[k].v *= z; MARK.rai.s = `敵に${3 * z}`; MARK.rai.t = `取るたび敵に${3 * z}`; } Object.assign(MORE, RELIC); for (const k in KA) MORE["ka-" + k] = KA[k]; }
  else { [CHARM, TRAIT, MARK].forEach((B, n) => { for (const k in kept[n]) B[k] = kept[n][k]; }); for (const k in MORE) delete MORE[k]; kept = null; }
}
export const ZAP = [1, 5, 15], GUARD = [1, 1.5, 2]; // 層ごとの伸び。ZAP: 放つ以外で与える痛み、GUARD: 盾の札1枚の効きめ
const V = Object.fromEntries(Object.keys(CHARM).map((k) => [k, CO[k]?.v ?? CHARM[k].v ?? 0]));
export const num = (p, k) => V[k] * lvOf(p, k);
const GROW = ["kuse", "urami", "nenrin", "kenbun"], times = (p, k) => Math.min(8, (k === "kenbun" ? p.g.kenbun?.length : p.g[k]) || 0);
export const grown = (p, k) => (GROW.includes(k) ? num(p, k) * times(p, k) : k === "kodoku" ? p.g.brew || 0 : 0);
const tag = (i, k, v, b) => ({ i, [CHARM[k] ? "c" : RELIC[k] ? "r" : "m"]: k, v, ...(b && { b: 1 }) }), kinOf = (id) => id.split(":")[0];

// 敵の強さ。層ごとの並び。PACE: 地図の1段ごとの伸び(hp は up 倍ずつ、at は more ずつ)、CHIEF: 層の主、HARD: 強敵、SOLO: 1人の時。ease は1丁ごとの攻撃の手かげん
export const PACE = [{ hp: 230, up: 1.144, at: 1.05, more: 0.1 }, { hp: 1200, up: 1.075, at: 2.2, more: 0.1 }, { hp: 4500, up: 1.072, at: 3.5, more: 0.13 }], CHIEF = [{ hp: 1800, at: 1.8 }, { hp: 5900, at: 3.4 }, { hp: 19100, at: 4.9 }], SOLO = { hp: 0.255, at: 0.775, ease: 0.014 };
export const HARD = { hp: 1.35, at: 1.2 };
export const RAGE = 0.25, RAGED = 0.4; // こいこい1回ごとの敵の攻撃の増え方。RAGED: 7丁目から
const WILDER = 1.2, RISE = 0.25, COAT = 6; // 8丁目からの本気の攻撃、10丁目で立ち上がる主の命、6丁目からの鎧
export const fury = (G) => (G.law?.calm ? 0 : G.deep >= 7 ? RAGED : RAGE);
export const POISON = 2; // 毒で減る命
const CUT = { 1: 2, 2: 4, 4: 4, 8: 8 }; // 防ぐ札1枚で減る痛み

/* ---- 戦い ---- */
// 2人とも同じ命と取り札を見る。自分のものは手札とお守りと奥義だけ
export const mate = (G, q) => ({ id: q.id, ch: new Set(q.ch), lv: { ...q.lv }, g: { ...q.g }, u: q.u || 0, hand: [], x: 0, by: {}, st: fresh(), left: 0, out: false, get mk() { return G.mk; }, get tmp() { return G.tmp; }, get cap() { return G.cap; }, set cap(v) { G.cap = v; }, get life() { return G.life; }, get max() { return G.max; } });
// r: 乱数。roll があれば局ごとに roll(局の番号) の乱数を使う。law: 今日の道連れの決まり
export function battle(T, foe, r, roll) {
  const G = { co: 1, r, roll, law: law(T.day), life: T.life, max: T.max, mk: T.mk, rel: new Set(T.rel || []), tmp: {}, cap: [], gone: [], field: [], deck: [], web: [], keep: [], bake: {}, mult: 1, carry: 0, koi: 0, n: 0, round: 0, act: null, over: null, wall: 0, hush: 0, doku: 0, bead: 0, own: [...(T.mix || [])], mix: [], deep: T.deep || 0, fl: T.fl || 0, foe: { id: foe.id, hard: !!foe.hard, ...(foe.also && { also: foe.also }), life: foe.life, max: foe.life, at: foe.at, k: 0, bone: 0, wind: 0, ...(FOE[foe.id].seg && { seg: FOE[foe.id].seg }) }, cut: T.cut || [] };
  G.p = T.p.map((q) => Object.assign(mate(G, q), { out: !!q.out })); if (G.deep >= 6) G.foe.bone = Math.round(COAT * foe.at * (on(G).length < 2 ? 0.5 : 1)); if (G.rel.has("juzu")) G.bead = 2; if (G.rel.has("magatama")) G.p.forEach((p, i) => (p.u = Math.max(p.u, Math.ceil(need(G, i) / 2)))); return G;
}
export const on = (G) => G.p.map((p, i) => i).filter((i) => !G.p[i].out); const each = (G, k) => on(G).filter((i) => G.p[i].ch.has(k));
export const best = (c) => (KIND[c] === HIKARI ? 9 : c === CUP ? 8 : KIND[c] === TANE ? (ISC.includes(c) ? 6 : 5) : KIND[c] === TAN ? ([1, 5, 9, 21, 33, 37].includes(c) ? 5.5 : 4) : 1);
const top = (L, n) => [...L].sort((x, y) => best(y) - best(x)).slice(0, n);
// 命を戻す。湧き水は満タンでも数える
const fill = (G, n, fx) => { const v = Math.max(0, Math.min(n, G.max - G.life)); G.life += v; if (n > 0) for (const i of on(G)) if (!G.p[i].st.heal) { G.p[i].st.heal = 1; if (G.p[i].ch.has("waki")) fx.push(tag(i, "waki", "この局+3文")); } return v; };
const lose = (G, n) => { const v = Math.min(n, G.life - 1); G.life -= v; return v; };
const lift = (p, k, n) => { p.x += n; p.by[k] = (p.by[k] || 0) + n; };

// 局の始まり。取った札は流れて、配り直す
export function* open(G) {
  if (G.roll) G.r = G.roll(G.n + 1); const r = G.r, A = on(G), solo = A.length < 2, size = (solo ? 10 : 8) + (G.rel.has("tawara") ? 1 : 0); G.n++; G.cap = [...G.keep]; G.gone = []; G.tmp = {}; G.web = []; G.bake = {}; G.koi = 0; G.mult = 1 + G.carry + (G.rel.has("monme") ? 1 : 0) + (G.rel.has("keppan") ? 2 : 0); G.nap = null;
  for (const i of A) { const p = G.p[i], sore = p.st.sore2; p.x = 0; p.by = {}; p.told = new Set(); p.st = fresh(); p.st.oki = sore; if (sore && p.ch.has("kaeri")) lift(p, "kaeri", num(p, "kaeri")); if (p.ch.has("nenrin")) p.g.nenrin = (p.g.nenrin || 0) + 1; }
  G.held = whole(G).sum;
  for (let t = 0; ; t++) {
    const d = shuffle(Array.from({ length: 48 }, (_, c) => c).filter((c) => !G.cut.includes(c) && !G.keep.includes(c)).concat(G.own, G.mix), r), pull = (f) => { const k = d.findIndex(f); return k < 0 ? [] : d.splice(k, 1); }, h = G.p.map(() => []);
    for (const i of each(G, "iwato")) h[i].push(...pull((c) => KIND[c] === HIKARI), ...pull((c) => KIND[c] === HIKARI)); for (const [k, card] of [["joren", CUP], ["oni", WILD]]) for (const i of each(G, k)) h[i].push(...pull((c) => c === card)); for (const i of each(G, "kokuin")) for (let n = num(G.p[i], "kokuin"); n-- > 0; ) h[i].push(...pull((c) => G.mk[c]));
    const lamp = []; for (let n = Math.max(G.law.lamp || 0, G.rel.has("dango") ? 1 : 0); n-- > 0; ) lamp.push(...pull((c) => KIND[c] === HIKARI)); G.p.forEach((p, i) => { p.hand = []; if (p.out) return; while (h[i].length < size + num(p, "futokoro")) h[i].push(...pull(h[i].filter((c) => c >= 48).length > 1 ? (c) => c < 48 : () => true)); p.hand = h[i].sort((a, b) => a - b); }); G.field = lamp; while (G.field.length < 8) G.field.push(...pull((c) => c < 48)); G.deck = d;
    const m = Array(12).fill(0); for (const c of G.field) m[month(c)]++; const all = Array(12).fill(4); for (const c of [...G.cut, ...G.keep]) all[month(c)]--; if (t > 60 || m.every((v, k) => !v || v < all[k])) break;
  }
  const fx = [], out = (i, k, n) => { const v = lose(G, n); if (v) fx.push(tag(i, k, "命-" + v, 1)); }, back = (i, k, n) => { const v = fill(G, n, fx); if (v) fx.push(tag(i, k, "命+" + v)); }, rel = (k, v) => { if (G.rel.has(k)) fx.push(tag(A[0], k, v)); };
  rel("monme", "倍率+1"); rel("keppan", "倍率+2"); if (G.keep.length) rel("tebako", "1枚残った");
  for (const i of A) { const p = G.p[i]; for (const [k, n] of [["obi", 1], ["iwato", 1], ["joren", 1], ["ushi", 3], ["sumizome", 1]]) if (p.ch.has(k)) out(i, k, n); if (p.ch.has("onsen")) back(i, "onsen", num(p, "onsen")); if (p.st.oki && p.ch.has("oki")) back(i, "oki", num(p, "oki")); if (p.by.kaeri) fx.push(tag(i, "kaeri", "倍率+" + p.by.kaeri)); }
  yield { t: "deal", fx }; yield* plan(G);
}
// 敵の番が何回目か。除夜の鐘と鉄傘で飛ばされる番もある
const skip = (G) => (G.rel.has("tetsu") && G.round === 1 ? "tetsu" : G.rel.has("kane") && G.round % 5 === 0 ? "kane" : null);
// 敵の攻撃の順番。本気の順番がある主と、8丁目からの手負い、4丁目からの強敵が借りる技もここで決まる
export function plot(f) {
  const F = FOE[f.id], L = f.mad && F.R ? F.R : F.L, k = f.also ? L.findIndex((m) => !m.x && m.n < 14) : -1, m = k < 0 ? null : FOE[f.also].L.find((q) => q.x);
  return L.map((q, i) => ({ ...q, ...(f.mad && !F.R && { n: q.n * WILDER }), ...(i === k && { x: m.x, v: m.v }) }));
}
// 10丁目の主。たおれても一度だけ立ち上がる
export const undying = (G) => G.deep >= 10 && LASTS.includes(G.foe.id) && !G.foe.risen;
// 胴のある主。いまの胴が割れきる命。そこから先へは次の一撃で
export const floorOf = (f) => (f.seg > 1 ? Math.round((f.max * (f.seg - 1)) / FOE[f.id].seg) : 0);
function* crack(G) { const f = G.foe; if (!(f.seg > 1) || f.life > floorOf(f)) return; f.seg--; yield { t: "crack", left: f.seg }; }
function* rise(G) { const f = G.foe; f.risen = 1; f.life = Math.round(f.max * RISE); yield { t: "rise" }; }
// 長い戦い。層の主は20番、ほかは12番を過ぎると、攻撃が番ごとに1割ずつ増える。立ち上がった主は10番ぶん待つ
export const late = (G) => Math.max(0, G.round - (BOSS.includes(G.foe.id) ? 20 : 12) - (G.foe.risen ? 10 : 0));
// 次の行動を決めて予告する。防ぐ札は、誰かが取れる種類の中から毎番変わる。燃える札と縫われる札はここで決まる
export function* plan(G) {
  const f = G.foe, F = FOE[f.id], mad = (F.R || G.deep >= 8) && f.life * 2 <= f.max, r = G.r, A = on(G); if (mad && !f.mad) { f.mad = 1; if (F.R) f.k = 0; yield { t: "rage" }; } const L = plot(f); G.round++; G.hits = 0; if (late(G) === 1) yield { t: "late" };
  // 1人が出せる枚数。縛られた人は出せない
  const nap = G.nap; G.nap = null; for (const i of A) { const p = G.p[i], held = nap?.i === i; p.left = Math.min(A.length < 2 ? (held ? 1 : 2) : held ? 0 : 1, p.hand.length); p.held = held ? 1 : 0; }
  const m = L[f.k++ % L.length], by = skip(G), can = [KASU, TAN, TANE, HIKARI].filter((b) => b !== G.act?.k && reachable(G, b)), k = can.length ? can[Math.floor(r() * can.length)] : TAN; let n = Math.round(m.n * f.at * (1 + fury(G) * G.koi + late(G) / 10)) * (f.wind ? 2 : 1) + (f.rush || 0) + (f.edge || 0); f.wind = 0; if (G.rel.has("men")) n = Math.round(n * 1.2); const was = n; if (G.wall) { G.wall--; n = Math.ceil(n / 2); } if (by) n = 0;
  const a = (G.act = { n, was: by ? 0 : was, k, per: shield(G, k), ...(by ? { by } : G.flip && { rev: 1 }) }); G.flip = 0; if (G.mute) G.mute--; if (G.hush) G.hush--; else if (m.x && !by) arm(G, a, m);
  yield { t: "plan", a: { ...a } };
}
// 盾の札1枚で弱まる攻撃
export const shield = (G, k) => { const n = CUT[k] * GUARD[G.fl] * (G.rel.has("kawara") ? 1.3 : 1); return Math.max(1, G.deep >= 9 ? Math.floor(n * 0.8) : Math.round(n)); };
// 技の数。敵の強さに合わせて増えるものがある
export const amount = (G, m) => (m.x === "kuu" ? Math.round(G.foe.max * m.v) : m.x === "yoroi" ? Math.round(m.v * G.foe.at * (on(G).length < 2 ? 0.5 : 1)) : ["hane", "ikioi", "togi", "yomu", "sabaki"].includes(m.x) ? Math.round(m.v * G.foe.at) : m.v);
// 技の中身を決める
function arm(G, a, m) {
  const A = on(G), r = G.r, F = G.field.filter((c) => !G.web.includes(c)); a.x = m.x; a.v = amount(G, m); if (m.x === "tsuma") a.to = A.flatMap((i) => (G.p[i].hand.length > 1 ? shuffle(G.p[i].hand.filter((c) => c < 48), r).slice(0, m.v) : []));
  if (m.x === "moeru") a.to = top(F, m.v); if (m.x === "nuu") a.to = shuffle([...F], r).slice(0, Math.min(m.v, F.length - 2)); if (a.to) a.v = a.to.length;
  if (m.x === "yomu" || m.x === "baka") charm(G, a, m, A);
  if (m.x === "tsuno") a.horn = m.v; if (m.x === "sabaki") { const K = [KASU, TAN, TANE].filter((b) => b !== a.k); a.sin = K[Math.floor(r() * K.length)]; }
  if (m.x === "shibari") { const L = A.filter((i) => A.length < 2 || G.p[A.find((j) => j !== i)].hand.length > 1); a.i = L.length ? L[Math.floor(r() * L.length)] : A[0]; }
}
const free = (G) => ({ ...G, p: G.p, field: G.field.filter((c) => !G.web.includes(c)) });
export const catches = (G, c, i, hand) => grabs(free(G), c, i, hand);
// 次の技で狙われている札。燃える札、縫われる札、奪われる札
export const aimed = (G) => { const a = G.act; if (!a?.n || !a.x) return []; if (a.sin) return [...G.field, ...on(G).flatMap((i) => G.p[i].hand)].filter((c) => c < 48 && bits(c, G.p[0]) & a.sin); if (a.x === "yomu") return on(G).flatMap((i) => G.p[i].hand).filter((c) => c < 48 && moon(G, c) === a.mo); return a.x === "ubau" ? top(G.cap, a.v) : (a.to || []).filter((c) => (["tsuma", "baka"].includes(a.x) ? on(G).some((i) => G.p[i].hand.includes(c)) : G.field.includes(c))); };
// 鏡がまえの番に放った時に返ってくる分
export const recoil = (G) => (G.act?.x === "hane" && G.act.n && !G.bead ? G.act.v : 0);
// 封じられたお守りを戻す
export const unseal = (G) => { for (const p of G.p) { for (const c of p.seal || []) p.ch.add(c); p.seal = []; } };
// i から見た台。役の進みや取れる札を調べる時に使う。燃えた札と奪われた札は相手の取り札として扱う
export const seen = (G, i) => ({ ...free(G), p: [G.p[i], { id: G.foe.id, cap: G.gone, hand: [], ch: new Set(), lv: {}, mk: {}, tmp: {}, g: {}, st: fresh(), life: G.foe.life, max: G.foe.max, x: 0, by: {} }] });
const reachable = (G, b) => on(G).some((i) => G.p[i].hand.some((c) => catches(G, c, i, true).some((L) => [c, ...L].some((q) => bits(q, G.p[i]) & b))));
export const playable = (G, i) => !G.over && G.p[i].left > 0 && G.p[i].hand.length > 0;
export const sees = (G, i) => Math.min(G.deck.length, num(G.p[i], "senri") + (G.rel.has("megane") ? 2 : 0));
// 2人の役を合わせた一覧。お守りで役が早くできる人がいても、1つの表で見る
export function whole(G) { const M = new Map(); for (const i of on(G)) for (const y of yaku(G.p[i]).L) if (!(M.get(y.k)?.pts >= y.pts)) M.set(y.k, y); const L = [...M.values()]; return { L, sum: L.reduce((s, y) => s + y.pts, 0) }; }
function* cry(G, i) { const w = whole(G); if (w.sum > (G.held || 0)) { G.held = w.sum; yield { t: "yaku", i, L: w.L, sum: w.sum }; } }

// 手札を1枚出す。f は場のどれを取るか。きく時は {ask:"pick"}
export function* play(G, i, c, f) {
  const p = G.p[i], read = G.act?.x === "yomu" && aimed(G).includes(c); p.left--; p.hand.splice(p.hand.indexOf(c), 1); yield { t: "play", i, c }; if (read) yield* caught(G, i, c);
  const had = G.cap.length; let n = 1 + (yield* (c < 48 ? drop(G, i, c, true, f) : spell(G, i, c))); if (G.over) return; const got = G.cap.length > had; if (got) G.hits++;
  const X = ["ushi", ...(p.st.wave > 0 && p.st.wave-- ? ["nami"] : []), ...(got ? [] : ["hiroi"])].filter((k) => p.ch.has(k)).slice(0, Math.max(0, G.deck.length - n)); n += X.length; const S = X.filter((k) => !["ushi", "nami"].includes(k) || (!p.told.has(k) && p.told.add(k))); if (S.length) yield { t: "yobi", i, fx: S.map((k) => tag(i, k, "もう1枚めくる")) };
  while (n-- > 0 && G.deck.length) {
    const d = G.deck.shift(); yield { t: "draw", i, c: d }; const was = G.cap.length; if (d >= 48) { n += yield* spell(G, i, d); if (G.over) return; if (kaOf(d) !== "nise") n++; continue; } n += yield* drop(G, i, d, false); if (G.over) return;
    if (G.cap.length > was) { if (p.ch.has("mekuri")) { p.st.flip++; yield { t: "up", i, c: d, fx: [tag(i, "mekuri", `この局+${p.st.flip * num(p, "mekuri")}文`)] }; } } else if (p.st.nd < num(p, "nidomi") && G.deck.length) { p.st.nd++; n++; yield { t: "yobi", i, fx: [tag(i, "nidomi", "もう1枚めくる")] }; }
  }
  if (ready(G) && G.hits > 1 && G.rel.has("chawan") && G.act.n) { const was = G.act.n; G.act.n = Math.floor(was * 0.7); yield { t: "guard", i, L: [], was, n: G.act.n, fx: [tag(i, "chawan", "攻撃-" + (was - G.act.n))] }; yield* shut(G); if (G.over) return; }
  yield* cry(G, i);
}
// 攻撃を0まで防いだ時
function* shut(G) { if (G.act.n) return; G.foe.rush = 0; if (G.foe.maki) { G.foe.maki = 0; yield { t: "untie" }; } for (const j of on(G)) { const q = G.p[j]; if (q.ch.has("sakasa")) { lift(q, "sakasa", 1); yield { t: "up", i: j, fx: [tag(j, "sakasa", "倍率+1")] }; } if (q.ch.has("ana")) { yield* zap(G, j, num(q, "ana"), "ana"); if (G.over) return; } } }
// 変わり札が効く。敵が混ぜた札は1回で消える。自分たちの札は次の局でまた山札に入る
function* spell(G, i, c) {
  const k = kaOf(c), a = G.act, q = { t: "ka", i, c, k, v: 0 }; G.mix = G.mix.filter((x) => x !== c); if (k === "fuku") { G.mult++; q.v = 1; } if (k === "bin") { q.v = G.mult > 1 ? 1 : 0; G.mult -= q.v; } if (k === "akumu") q.v = lose(G, 3); const L = k === "ten" ? top(G.field.filter((x) => !G.web.includes(x)), 3) : []; q.v ||= L.length; yield q;
  if (k === "kusu") { const fx = [], v = fill(G, 6, fx); yield { t: "heal", i, n: v, fx }; } if (k === "onibi") yield* zap(G, i, Math.ceil(G.foe.max * 0.05), "onibi");
  if (k === "kaze" && a) { const was = a.n; a.n = 0; delete a.x; delete a.to; a.by = "kaze"; if (was) { yield { t: "guard", i, L: [], was, n: 0 }; yield* shut(G); } }
  return !G.over && L.length ? yield* seize(G, i, L[0], L.slice(1), false, true) : 0;
}
function* drop(G, i, c, hand, f) {
  const A = catches(G, c, i, hand); if (!A.length) { G.field.push(c); yield { t: "lay", i, c }; return 0; }
  let got = A[0]; if (A.length > 1) { const w = hand && A.some((q) => q.includes(f)) ? f : yield { ask: "pick", i, c, h: A.flat(), hand }; got = A.find((q) => q.includes(w)) || A[0]; } return yield* seize(G, i, c, got, hand);
}
// 取る。c: 出した札、got: 場から取る札
function* seize(G, i, c, got, hand, wind) {
  const p = G.p[i], L = [c, ...got], by = wind ? "" : got.length === 2 ? "nekoso" : !got.length || moon(G, got[0]) === moon(G, c) ? "" : hand && c === WILD && p.ch.has("oni") ? "oni" : "sumizome", pre = by && by !== "nekoso" ? [tag(i, by, by === "oni" ? "どの月とも合う" : "札効果どうし")] : []; G.field = G.field.filter((q) => !L.includes(q)); G.cap = [...G.cap, ...L]; let more = 0; const ink = {}; p.u = Math.min(need(G, i), p.u + L.length * (G.law.ult || 1));
  if (p.ch.has("utsushi")) for (const q of L) { const m = mkOf(p, q); if (m) { const R = [0, 1, 2, 3].map((k) => month(q) * 4 + k).filter((x) => !mkOf(p, x) && !G.cap.includes(x) && !G.gone.includes(x) && MARK[m].ok(x)); if (R.length) { for (const x of R) G.tmp[x] = ink[x] = m; pre.push(tag(i, "utsushi", `${PLANT[month(q)]}の札に${MARK[m].n}`)); } } }
  yield { t: "take", i, L, fx: pre, ...(Object.keys(ink).length && { ink }) };
  // 防ぐ札を取った分だけ、予告された攻撃が弱まる
  const a = G.act, hitk = a && a.n > 0 ? L.reduce((s, q) => s + (bits(q, p) & a.k ? 1 : 0), 0) : 0; if (hitk) { const was = a.n, off = Math.min(hitk, a.horn || 0); if (off) a.horn -= off; a.n = Math.max(0, a.n + (hitk - off) * a.per * (a.rev ? 1 : -1)); yield { t: "guard", i, L: L.filter((q) => bits(q, p) & a.k), was, n: a.n, ...(a.rev && { rev: 1 }), ...(off && { off }) }; yield* shut(G); if (G.over) return 0; }
  if (a?.sin && a.n > 0) { const S = L.filter((q) => bits(q, p) & a.sin); if (S.length) { const was = a.n; a.n += S.length * a.v; yield { t: "sin", i, L: S, was, n: a.n }; } }
  yield* crumble(G, i, L);
  if (by === "nekoso") { yield* zap(G, i, 2, by, L[0]); if (G.over) return 0; }
  for (const q of L) { const m = mkOf(p, q); if (m === "rai") { yield* zap(G, i, 3, m, q); if (G.over) return 0; } if (m === "yakuso") yield* mend(G, i, 3, m, q); if (m === "yobi") { more++; yield { t: "yobi", i, c: q, fx: [tag(i, m, "もう1枚めくる")] }; } }
  if (hand && p.ch.has("kagari") && L.some((q) => bits(q, p) & HIKARI)) { const n = num(p, "kagari"); more += n; yield { t: "yobi", i, fx: [tag(i, "kagari", `もう${n}枚めくる`)] }; }
  const cnt = (g) => L.filter(g).length, my = cnt((q) => mkOf(p, q)), tot = inked(p), step = (n) => Math.floor(tot / n) - Math.floor((tot - my) / n), kk = cnt((q) => bits(q, p) & KASU) > 1; if (kk && p.ch.has("ochiba")) yield* mend(G, i, num(p, "ochiba"), "ochiba", L[0]); if (step(3) && p.ch.has("gofu")) yield* mend(G, i, step(3) * num(p, "gofu"), "gofu", L[0]); if (my > 1 && p.ch.has("awase")) { p.st.pair++; yield { t: "up", i, c: L[0], fx: [tag(i, "awase", `この局+${p.st.pair * num(p, "awase")}文`)] }; }
  for (const [k, n] of [["kiba", cnt((q) => ISC.includes(q)) * num(p, "kiba")], ["kareki", kk && p.ch.has("kareki") ? 1 : 0], ["sumi", step(4) * num(p, "sumi")], ["dokuhai", L.includes(CUP) ? num(p, "dokuhai") : 0], ["shichu", cnt((q) => KIND[q] === HIKARI) * num(p, "shichu")]]) if (n) { yield* zap(G, i, n, k, L[0]); if (G.over) return 0; }
  return more;
}
function* mend(G, i, n, k, c) { const fx = [], v = fill(G, n, fx); if (v) yield { t: "heal", i, n: v, c, fx: [tag(i, k, "命+" + v), ...fx] }; else if (fx.length) yield { t: "up", i, c, fx }; }
// 放つ以外の痛み。RATIO: 敵の命の割合で決まるもの
const RATIO = ["onibi", "hebi", "kagami"];
function* zap(G, i, n0, by, c) {
  if (G.over || n0 <= 0) return; const n = n0 * (RATIO.includes(by) ? 1 : ZAP[G.fl]); const fx = ULT[by] || KA[by] ? [] : [tag(i, by, "敵に" + n)]; for (const j of on(G)) { const q = G.p[j]; if (!q.st.hurt && q.ch.has("sasoi")) fx.push(tag(j, "sasoi", "倍率+1")); q.st.hurt = 1; } if (G.p[i].ch.has("kodoku") && by !== "kodoku") G.p[i].g.brew = (G.p[i].g.brew || 0) + (RATIO.includes(by) ? 5 : n0);
  G.foe.life = Math.max(floorOf(G.foe), G.foe.life - n); yield { t: "zap", i, n, by, c, fx }; yield* crack(G); if (!G.foe.life && undying(G)) return yield* rise(G); if (!G.foe.life) { G.over = { win: 1 }; yield { t: "slay", i }; }
}

// i の放つ力。取った札は2人の分、お守りは i の分。役がなければ0
export function score(G, i) {
  const p = G.p[i], y = yaku(p), ch = p.ch, st = p.st, plus = [], xs = [["こいこい", G.mult]]; let pts = y.sum; if (!pts) return { ...y, pts: 0, mul: G.mult + p.x, dmg: 0, plus, xs };
  const nm = (k) => (CHARM[k] || MARK[k]).n, add = (k, v) => { if (v) { plus.push([nm(k), v, k]); pts += v; } }, per = (k, n) => ch.has(k) && add(k, num(p, k) * n), x = (k, v) => { if (v) xs.push([nm(k), v, k]); }, own = G.cap.map((c) => mkOf(p, c)).filter(Boolean), ink = own.length, cnt = (m) => own.filter((q) => q === m).length;
  per("shuzumi", y.nt); per("tsukai", y.nn); per("goko", y.nl); add("haku", cnt("haku") * 3); per("haisui", G.life * 2 <= G.max); per("michi", G.life * 10 >= G.max * 8); per("naire", Math.floor(ink / 3)); per("zuan", new Set(own).size > 2); per("mekuri", st.flip); per("awase", st.pair); per("sente", p.hand.length >= 4); per("okifuda", p.hand.length); per("tatari", !!st.hurt); per("uke", !!st.cut); for (const k of GROW) if (ch.has(k)) add(k, grown(p, k)); if (ch.has("waki") && st.heal) add("waki", 3); if (ch.has("kodoku")) add("kodoku", p.g.brew || 0); if (ch.has("niou")) add("niou", -Math.min(2, pts - 1));
  for (const k in p.by) x(k, p.by[k]); if (st.cut) x("gekirin", num(p, "gekirin")); if (ch.has("sasoi") && st.hurt) x("sasoi", 1); if (ch.has("gomi") && y.L.some((q) => q.k === "kasu")) x("gomi", 3); if (ch.has("shuten")) x("shuten", y.L.filter((q) => q.k.startsWith("sake")).length * 2); if (ch.has("shunen") && G.life * 10 <= G.max * 3) x("shunen", 3); if (ch.has("mukizu") && G.life * 10 >= G.max * 8) x("mukizu", 2); if (ch.has("denko") && p.hand.length >= 5) x("denko", 2); if (ch.has("soshin") && ink >= 6) x("soshin", 2); x("bai", cnt("bai"));
  firm(p, plus, xs, nm); pts = plus.reduce((s, q) => s + q[1], y.sum); const mul = xs.reduce((s, q) => s + q[1], 0); return { ...y, pts, mul, dmg: pts * mul, plus, xs };
}
// 2人の力を足した一撃。hit: 敵の命が減る数。だれにも役がなければ0
export function power(G) { const W = G.p.map((p, i) => (p.out ? null : score(G, i))), raw = W.reduce((s, w) => s + (w?.dmg || 0), 0), sum = G.rel.has("men") ? Math.ceil(raw * 1.4) : raw, full = sum ? Math.max(1, (G.foe.kabe ? Math.ceil(sum / 2) : sum) - G.foe.bone) : 0, hit = floorOf(G.foe) ? Math.min(full, G.foe.life - floorOf(G.foe)) : full; return { W, raw, sum, hit, ...(hit < full && floorOf(G.foe) && { full }), kill: hit > 0 && hit >= G.foe.life && !undying(G) }; }
// 2人とも出し終えた。役があれば、放つかこいこいか
export const ready = (G) => !G.over && on(G).every((i) => !playable(G, i)), able = (G) => on(G).some((i) => score(G, i).sum), spent = (G) => on(G).every((i) => !G.p[i].hand.length);
// 放つ。2人の力を足した分だけ敵の命が減り、予告された行動は止まる。取った札は流れて次の局へ
export function* loose(G) {
  const w = power(G), f = G.foe, d = Math.min(w.hit, f.life), fx = [], bone = f.bone, hane = G.act?.x === "hane" && G.act.n && !w.kill, back = hane ? Math.min(recoil(G), G.life - 1) : 0; f.bone = 0; f.rush = 0; if (f.tide) f.tide = 0; G.life -= back; f.life -= d; G.carry = 0; G.keep = G.rel.has("tebako") ? top(G.cap, 1) : [];
  for (const i of on(G)) { const p = G.p[i], h = num(p, "kachi"), got = h ? fill(G, h, fx) : 0; if (got) fx.push(tag(i, "kachi", "命+" + got)); if (p.ch.has("kuse") && G.koi) { p.g.kuse = (p.g.kuse || 0) + 1; fx.push(tag(i, "kuse", `この先+${grown(p, "kuse")}文`)); } if (p.ch.has("kenbun")) { const S = (p.g.kenbun ||= []), N = [...new Set(w.W[i].L.map((q) => (q.k.startsWith("tsuki") ? "tsuki" : q.k)))].filter((k) => !S.includes(k)); if (N.length) { p.g.kenbun = [...S, ...N]; fx.push(tag(i, "kenbun", `この先+${grown(p, "kenbun")}文`)); } } if (p.ch.has("kodoku") && w.W[i].dmg) p.g.brew = 0; }
  const up = !f.life && undying(G); if (!f.life && !up) G.over = { win: 1 }; yield { t: "loose", d: w.hit, bone, ...(f.kabe && { half: 1 }), ...(w.full && { full: 1 }), raw: w.raw, sum: w.sum, W: w.W, L: whole(G).L, fx, ...(back && { back }) }; if (G.over) return void (yield { t: "slay" }); yield* crack(G); if (hane && G.bead) { G.bead--; yield { t: "bead", x: "hane", left: G.bead }; } unseal(G); if (up) yield* rise(G); yield* open(G);
}
// こいこい。倍率を上げて続ける。敵が予告通りに動く
export function* hold(G) {
  for (const i of on(G)) note(G.p[i], score(G, i)); G.koi++; if (!G.foe.maki) G.mult++; const fx = []; for (const i of on(G)) { const p = G.p[i], up = (k, n) => { if (n) { lift(p, k, n); fx.push(tag(i, k, "倍率+" + n)); } }; if (p.ch.has("abura")) { up("abura", 1); const v = lose(G, 1); if (v) fx.push(tag(i, "abura", "命-" + v, 1)); } if (G.cap.some((c) => bits(c, p) & HIKARI)) up("goraiko", num(p, "goraiko")); if (p.ch.has("tsuna")) { const v = fill(G, 2, fx); if (v) fx.push(tag(i, "tsuna", "命+" + v)); } p.st.wave = num(p, "nami"); } yield { t: "koi", fx };
  for (const i of on(G)) for (const [k, n] of [["mie", G.p[i].ch.has("mie") ? score(G, i).pts : 0], ["chohatsu", num(G.p[i], "chohatsu")]]) if (n) { yield* zap(G, i, n, k); if (G.over) return; }
  yield* strike(G, true);
}
// いまの攻撃を受けたら命がいくつ減るか。毒の分は別
export function bite(G, koi) {
  let d = (G.act?.n || 0) * (koi && G.act?.x === "oi" ? 2 : 1); const fx = []; if (!d) return { d: 0, fx }; const cut = (i, k, q) => { q = Math.max(1, q); if (q < d) { fx.push(tag(i, k, "痛み-" + (d - q))); d = q; } };
  for (const i of on(G)) { const p = G.p[i]; if (p.ch.has("niou")) cut(i, "niou", Math.ceil(d * 0.7)); if (p.ch.has("kyomon") && inked(p) > 4) cut(i, "kyomon", Math.ceil(d / 2)); if (p.ch.has("yaku")) cut(i, "yaku", d - num(p, "yaku")); if (koi && p.ch.has("mikiri")) cut(i, "mikiri", d - num(p, "mikiri")); if (p.ch.has("takami") && G.life * 2 > G.max) cut(i, "takami", d - num(p, "takami")); } return { d, fx };
}
// 敵が動く。0まで防いでいれば何も起きない
export function* strike(G, koi) {
  const a = G.act, f = G.foe, sick = G.doku; if (!a.n) { f.rush = 0; yield { t: "miss", a: { ...a } }; }
  else {
    const { d, fx } = bite(G, koi), was = G.life; G.life = Math.max(0, was - d); saved(G, fx);
    for (const i of on(G)) { const p = G.p[i]; p.u = Math.min(need(G, i), p.u + 2 * (G.law.ult || 1)); if (!p.st.cut) { if (p.ch.has("gekirin")) fx.push(tag(i, "gekirin", "倍率+" + num(p, "gekirin"))); if (p.ch.has("uke")) fx.push(tag(i, "uke", `この局+${num(p, "uke")}文`)); } p.st.cut = 1; p.st.sore2 = 1; if (p.ch.has("urami")) { p.g.urami = (p.g.urami || 0) + 1; if (p.g.urami < 9) fx.push(tag(i, "urami", `この先+${grown(p, "urami")}文`)); } }
    yield { t: "hit", d, a: { ...a }, fx }; if (!G.life) { G.over = { win: 0 }; return void (yield { t: "fall" }); }
    if (a.x && !PASS.includes(a.x) && G.bead) { G.bead--; yield { t: "bead", x: a.x, left: G.bead }; } else yield* deed(G, a); for (const i of on(G)) if (G.p[i].ch.has("kagami")) { yield* zap(G, i, Math.ceil(G.foe.max * 0.05), "kagami"); if (G.over) return; }
  }
  if (G.web.length && !G.sewn) G.web = []; G.sewn = 0;
  // 潮。放たないまま決まった番がたてば大波
  if (FOE[f.id].tide && (f.tide = (f.tide || 0) + 1) >= FOE[f.id].tide) { f.tide = 0; const n = surge(G), fx = []; G.life = Math.max(0, G.life - n); saved(G, fx); yield { t: "wave", n, fx }; if (!G.life) { G.over = { win: 0 }; return void (yield { t: "fall" }); } }
  if (sick && G.doku) { G.doku--; G.life = Math.max(0, G.life - POISON); const fx = []; saved(G, fx); yield { t: "venom", n: POISON, left: G.doku, fx }; if (!G.life) { G.over = { win: 0 }; return void (yield { t: "fall" }); } }
  for (const i of each(G, "juso")) { yield* zap(G, i, num(G.p[i], "juso"), "juso"); if (G.over) return; }
  if (spent(G)) { G.carry++; G.keep = []; yield { t: "nagare" }; yield* open(G); } else yield* plan(G);
}
export const surge = (G) => Math.round(FOE[G.foe.id].wave * G.foe.at); // 大波で減る命
// 命が尽きる一撃を身代わりで耐える
function saved(G, fx) { if (G.life) return; const i = each(G, "migawari")[0]; if (i === undefined) return; G.life = Math.min(10, G.max); G.p[i].ch.delete("migawari"); fx.push({ i, c: "migawari", v: `命${G.life}で耐えた`, gone: 1 }); }
const PASS = ["hane", "yomu", "tsuno", "oi", "sabaki"]; // 予告の番の間だけ効く技。当たったあとには何も起きない
function* deed(G, a) {
  if (!a.x || PASS.includes(a.x)) return; const f = G.foe, r = G.r, out = { t: "deed", x: a.x, v: a.v }, left = (a.to || []).filter((c) => G.field.includes(c));
  if (a.x === "yoroi") f.bone += a.v; else if (a.x === "tameru") f.wind = 1; else if (a.x === "kuu") { out.v = Math.min(a.v, f.max - f.life); f.life += out.v; } else if (a.x === "doku") G.doku = Math.max(G.doku, a.v); else if (a.x === "shita") G.mute = a.v + 1;
  else if (a.x === "nuu") { out.L = G.web = left; G.sewn = 1; } else if (a.x === "moeru") { out.L = left; G.field = G.field.filter((c) => !left.includes(c)); G.gone.push(...left); }
  else if (a.x === "yure") { out.L = shuffle([...G.cap], r).slice(0, a.v); G.cap = G.cap.filter((c) => !out.L.includes(c)); G.field.push(...out.L); } else if (a.x === "ubau") { out.L = top(G.cap, a.v); G.cap = G.cap.filter((c) => !out.L.includes(c)); G.gone.push(...out.L); }
  else if (a.x === "tsuma") { out.L = aimed(G); for (const p of G.p) p.hand = p.hand.filter((c) => !out.L.includes(c)); G.gone.push(...out.L); f.life = Math.min(f.max, f.life + Math.round(f.max * 0.03) * out.L.length); }
  else if (a.x === "ikioi") f.rush = (f.rush || 0) + a.v; else if (a.x === "togi") f.edge = (f.edge || 0) + a.v; else if (a.x === "saka") G.flip = 1;
  else if (a.x === "sui") { out.v = 0; for (const i of on(G)) { const p = G.p[i], v = Math.ceil(p.u / 2); p.u -= v; out.v += v; } }
  else if (a.x === "fuu") { out.C = []; for (const i of on(G)) { const p = G.p[i], c = shuffle([...p.ch], r)[0]; if (c) { p.ch.delete(c); (p.seal ||= []).push(c); out.C.push(c); } } out.v = out.C.length; }
  else if (a.x === "nagasu") { const F = shuffle(G.field.filter((c) => !G.web.includes(c)), r), N = G.deck.filter((c) => c < 48).slice(0, F.length); out.L = F.slice(0, N.length); out.N = N; G.deck = G.deck.filter((c) => !N.includes(c)); for (const c of out.L) G.deck.splice(Math.floor(r() * (G.deck.length + 1)), 0, c); G.field = [...G.field.filter((c) => !out.L.includes(c)), ...N]; }
  else if (a.x === "nise" || a.x === "akumu") { out.L = []; for (let n = 0; n < a.v; n++) { const c = addKa(G.mix, a.x, G.own); if (c) { out.L.push(c); G.deck.splice(Math.floor(r() * (G.deck.length + 1)), 0, c); } } }
  else if (a.x === "kawari") { const A = on(G), [p, q] = A.map((i) => G.p[i]); if (q) [p.hand, q.hand] = [q.hand, p.hand]; else { out.L = shuffle([...p.hand], r).slice(0, Math.min(3, G.deck.length)); out.N = G.deck.splice(0, out.L.length); p.hand = [...p.hand.filter((c) => !out.L.includes(c)), ...out.N].sort((x, y) => x - y); for (const c of out.L) G.deck.splice(Math.floor(r() * (G.deck.length + 1)), 0, c); } }
  else if (a.x === "kabe") { const had = f.kabe || 0; f.kabe = Math.min(WALL, had + a.v); out.v = f.kabe - had; } else if (a.x === "maku") f.maki = 1; else if (a.x === "baka") { out.L = aimed(G); for (const c of out.L) G.bake[c] = a.be[c]; }
  else if (a.x === "shibari") { const A = on(G), i = A.includes(a.i) ? a.i : A[0]; G.nap = { i }; out.i = i; }
  if (out.L) out.v = out.L.length; if (["moeru", "yure", "ubau"].includes(a.x)) G.held = Math.min(G.held || 0, whole(G).sum); yield out;
}
// いま続いている状態。side: 0 こちら、1 敵。画面の印と説明に使う
export function states(G) {
  const S = [], f = G.foe, add = (side, x, m, v, t, good) => S.push({ side, x, m, v, t, ...(good && { good: 1 }) });
  if (G.web.some((c) => G.field.includes(c))) add(0, "nuu", "糸", G.web.filter((c) => G.field.includes(c)).length, "縫われた札 この番だけ取れない"); if (G.doku) add(0, "doku", "毒", G.doku, `敵の番のたび命-${POISON} あと${G.doku}番`); for (const i of on(G)) if (G.p[i].held) add(0, "shibari", "縛", "", on(G).length < 2 ? "この番 出せるのは1枚だけ" : "この番 札を出せない", 0), (S.at(-1).i = i);
  if (G.wall) add(0, "wall", "城", G.wall, `敵の攻撃が半分 この番のあと${G.wall}番`, 1); if (G.hush) add(0, "hush", "経", G.hush, `敵の技が起きない この番のあと${G.hush}番`, 1); if (G.mute) add(0, "shita", "舌", G.mute, `奥義が打てない あと${G.mute}番`); if (G.bead) add(0, "bead", "珠", G.bead, `敵の技をあと${G.bead}回打ち消す`, 1);
  if (f.bone) add(1, "yoroi", "鎧", f.bone, `次に放つ力-${f.bone}`); if (G.koi && fury(G)) add(1, "rage", "怒", "+" + Math.round(G.koi * fury(G) * 100) + "%", `こいこい${G.koi}回で攻撃+${Math.round(G.koi * fury(G) * 100)}%`); if (late(G)) add(1, "late", "焦", `+${late(G) * 10}%`, `長い戦いに焦れて攻撃+${late(G) * 10}% 番ごとに増える`); if (f.rush) add(1, "ikioi", "轢", "+" + f.rush, `攻撃+${f.rush} 放つか0まで防げば止まる`); if (f.edge) add(1, "togi", "研", "+" + f.edge, `攻撃+${f.edge} この戦いの間つづく`); if (FOE[f.id].tide) add(1, "mizu", "潮", `${f.tide || 0}/${FOE[f.id].tide}`, `放たないまま${FOE[f.id].tide}番たてば大波で命-${surge(G)}`); for (const i of on(G)) if (G.p[i].seal?.length) add(0, "fuu", "封", G.p[i].seal.length, `${G.p[i].seal.map((c) => CHARM[c].n).join("と")}が効かない 放てば戻る`), (S.at(-1).i = i); if (undying(G)) add(1, "rise", "甦", "", "たおしても一度だけ立ち上がる"); if (f.wind) add(1, "tameru", "溜", "×2", "次の攻撃が2倍");
  if (f.seg) add(1, "seg", "胴", f.seg, f.seg > 1 ? `一撃で割れる胴は1つまで あと${f.seg}つ` : "最後の胴"); if (f.kabe) add(1, "kabe", "壁", f.kabe, `放つ力が半分 タネか光を取るたび1枚崩れる あと${f.kabe}枚`); if (f.maki) add(1, "maku", "巻", "", "こいこいしても倍率が上がらない 敵の攻撃を0まで防げばほどける"); const odd = turned(G); if (odd.length) add(0, "baka", "化", odd.length, "月が化けた札 化けた月で合わせる 絵と役は元のまま"); return S;
}
/* ---- 奥義 ---- */
export const need = (G, i) => ULT[kinOf(G.p[i].id)][on(G).length < 2 ? "s" : "c"] - (G.rel.has("taiko") ? 3 : 0);
export const canUlt = (G, i) => !G.over && !G.mute && !!G.act && !G.p[i].out && G.p[i].u >= need(G, i);
export function* ult(G, i) {
  const p = G.p[i], id = kinOf(p.id), r = G.r, a = G.act, months = (L) => new Set(L.map(month)); p.u = 0; const q = { t: "ult", i, id };
  if (id === "oni") G.mult += 3; if (id === "kubi") G.mult++; if (G.rel.has("kozuchi")) { G.mult++; q.fx = [tag(i, "kozuchi", "倍率+1")]; }
  if (id === "mukuro") { G.wall = 2; a.n = Math.ceil(a.n / 2); } if (id === "kumo") a.n = Math.ceil(a.n / 2); if (id === "tanu") { a.n = 0; delete a.x; a.by = "tanu"; } if (id === "biwa") { delete a.x; delete a.to; G.hush = 2; }
  if (id === "tengu") { const N = G.deck.splice(0, 2); q.new = N; p.hand = [...p.hand, ...N].sort((x, y) => x - y); p.left = Math.min(p.hand.length, p.left + 2); }
  // カスと、山札のタネ・短冊・光を入れ替える。すぐ取れる月を先に選ぶ
  const trade = (from, n, M) => { const G1 = shuffle([...G.deck.filter((c) => KIND[c] > KASU)], r).sort((x, y) => (M.has(month(y)) ? 10 : 0) + best(y) - (M.has(month(x)) ? 10 : 0) - best(x)), L = from.filter((c) => KIND[c] === KASU).slice(0, Math.min(n, G1.length)), N = []; for (const c of G1) { if (N.length === L.length) break; const F = [...G.field.filter((x) => !L.includes(x)), ...N]; if (id === "kitsune" && F.filter((x) => month(x) === month(c)).length > 2) continue; N.push(c); } L.length = N.length; for (const c of N) G.deck.splice(G.deck.indexOf(c), 1, L[N.indexOf(c)]); q.L = L; q.N = N; };
  if (id === "kitsune") { trade(G.field.filter((c) => !G.web.includes(c)), 9, months(on(G).flatMap((j) => G.p[j].hand))); G.field = [...G.field.filter((c) => !q.L.includes(c)), ...q.N]; } if (id === "kubi") { trade(p.hand, 9, months(G.field)); q.new = G.deck.splice(0, 2); p.hand = [...p.hand.filter((c) => !q.L.includes(c)), ...q.N, ...q.new].sort((x, y) => x - y); }
  if (id === "kaji") { const L = on(G).flatMap((j) => G.p[j].hand).filter((c) => c < 48 && !mkOf(p, c)); for (const c of L) G.tmp[c] = "haku"; q.ink = Object.fromEntries(L.map((c) => [c, "haku"])); }
  if (id === "nue") { const ok = (L) => shuffle(L.filter((c) => KIND[c] === KASU && !mkOf(p, c)), r), L = [...ok(G.cap), ...ok(p.hand), ...ok(G.field)].slice(0, 14); q.ink = {}; L.forEach((c, k) => (G.tmp[c] = q.ink[c] = k % 2 ? "kage" : "musubi")); }
  yield q;
  if (id === "hebi") yield* zap(G, i, Math.ceil(G.foe.max * 0.15), "hebi"); if (id === "kapa") { G.doku = 0; const fx = [], v = fill(G, 10, fx); yield { t: "heal", i, n: v, fx }; } if (id === "biwa") { const fx = [], v = fill(G, 12, fx); if (v) yield { t: "heal", i, n: v, fx }; }
  if (id === "kumo") for (let n = 0; n < ULT.kumo.ask && G.field.length && !G.over; n++) { const c = G.field.length > 1 ? yield { ask: "pick", i, c: -1, n, h: [...G.field] } : G.field[0]; G.field = G.field.filter((x) => x !== c); G.web = G.web.filter((x) => x !== c); yield* seize(G, i, c, [], false); }
  if (id === "moku") for (let n = 0; n < 3 && G.deck.length && !G.over; n++) { const k = G.deck.findIndex((d) => catches(G, d, i, false).length), d = G.deck.splice(Math.max(0, k), 1)[0]; yield { t: "draw", i, c: d }; yield* (d < 48 ? drop(G, i, d, false) : spell(G, i, d)); }
  if (!G.over) yield* cry(G, i);
}
// 手札を1枚、相棒へ。1局に1回。風呂敷があれば3回
export const canPass = (G, i) => on(G).length > 1 && !G.over && (G.p[i].st.gave || 0) < (G.rel.has("furoshiki") ? 3 : 1) && G.p[i].hand.length > 1;
export function* pass(G, i, c) { const j = on(G).find((k) => k !== i), p = G.p[i], q = G.p[j]; p.st.gave = (p.st.gave || 0) + 1; p.hand = p.hand.filter((x) => x !== c); q.hand = [...q.hand, c].sort((a, b) => a - b); yield { t: "pass", i, c }; }
// 1人抜けた。残った人の番に作り直す
export function part(G, i) { const p = G.p[i]; if (p.out) return; p.out = true; G.deck.push(...p.hand); p.hand = []; p.left = 0; const j = on(G)[0]; if (j !== undefined && G.act) { G.p[j].held = 0; G.p[j].left = Math.min(G.p[j].hand.length, Math.max(1, G.p[j].left)); if (G.act.x === "shibari") G.act.i = j; } }
// 残った1人に合わせて敵を軽くする
export function ease(G) { const f = G.foe, k = SOLO.hp; f.max = Math.ceil(f.max * k); f.life = Math.max(1, Math.ceil(f.life * k)); f.at *= SOLO.at; f.bone = Math.ceil(f.bone / 2); if (G.act) { G.act.n = Math.round(G.act.n * SOLO.at); G.act.was = Math.round(G.act.was * SOLO.at); } }

/* ---- さとり、塗り壁、猫又の技 ---- */
const WALL = 3; // 壁は3枚まで
// 読心: いま出せば一番いい札が取れる月を読む。月化かし: 1人 v 枚(1人旅は v+1 枚)を、場か山札か手札に残っている別の月へ
function charm(G, a, m, A) {
  const r = G.r, H = A.map((i) => G.p[i].hand.filter((c) => c < 48));
  if (m.x === "yomu") { const W = A.flatMap((i, k) => H[k].map((c) => [moon(G, c), Math.max(0, ...catches(G, c, i, true).map((L) => [c, ...L].reduce((s, q) => s + best(q), 0)))])), w = Math.max(0, ...W.map((q) => q[1])), L = [...new Set(W.filter((q) => q[1] === w).map((q) => q[0]))]; if (L.length) a.mo = L[Math.floor(r() * L.length)]; else delete a.x; return; }
  a.to = H.flatMap((L) => shuffle(L.filter((c) => !(c in G.bake)), r).slice(0, A.length < 2 ? m.v + 1 : m.v)); a.be = {}; const live = [...G.field, ...G.deck, ...H.flat()].filter((c) => c < 48 && !a.to.includes(c));
  for (const c of a.to) { const L = [...new Set(live.map((q) => moon(G, q)))].filter((q) => q !== month(c)).sort((x, y) => x - y); if (L.length) a.be[c] = L[Math.floor(r() * L.length)]; } a.to = a.to.filter((c) => c in a.be); a.v = a.to.length; if (!a.v) { delete a.x; delete a.to; }
}
// 読まれた手札を出した。大数珠があれば1回ぶんで読心ごと消える
function* caught(G, i, c) { const a = G.act; if (G.bead) { G.bead--; delete a.x; return void (yield { t: "bead", x: "yomu", left: G.bead }); } const was = a.n; a.n += a.v; yield { t: "read", i, c, was, n: a.n }; }
// 壁を崩す。取ったタネと光の数だけ
function* crumble(G, i, L) { const f = G.foe; if (!f.kabe) return; const K = L.filter((q) => bits(q, G.p[i]) & (TANE | HIKARI)).slice(0, f.kabe); if (!K.length) return; f.kabe -= K.length; yield { t: "crumble", i, L: K, left: f.kabe }; }
// 月が化けたままの札。手札と場にある分
export const turned = (G) => [...G.field, ...on(G).flatMap((i) => G.p[i].hand)].filter((c) => c in (G.bake || {}));
