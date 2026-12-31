// 道連れ(試作): 2人か1人で道を進む。敵は花札を打たず、次の行動を予告する。画面は持たない
// 札の取り方と役は oni-core.js と同じ。取った札と命は2人で1つ、手札とお守りは1人ずつ
import { CHARM, CUP, HIKARI, ISC, KASU, KIND, MARK, PLANT, TAN, TANE, TOP, TRAIT, WILD, bits, fresh, grabs, inked, is, lvOf, mkOf, month, shuffle, yaku } from "./oni-core.js";

export const LIFE = 60; // 最初の命
export const KD = { 1: "カス", 2: "短冊", 4: "タネ", 8: "光" };
// この遊びでのお守りの文と数字。書いていないものは対戦と同じ。NO はここでは出ないもの
export const NO = ["mangetsu", "shichi", "shoki", "mino", "miyage", "yokodori"];
export const CO = {
  kareki: { t: "カスとカスを合わせて取るたび敵に1" }, gomi: { t: "カス役で放てば倍率+3" }, kiba: { t: "猪・鹿・蝶を取るたび敵に#" }, shuten: { t: "酒の役1つにつき倍率+2" }, nekoso: { t: "場に同じ月が2枚なら両方取って敵に2" },
  yaku: { v: 1, t: "敵の攻撃の痛み-#" }, onsen: { v: 1 },
  goraiko: { v: 1 }, chohatsu: { v: 3, t: "こいこいで敵に#" }, kuse: { v: 2, t: "こいこいした局に放つたび この先ずっと+#文 8回まで" }, mikiri: { v: 3, t: "こいこいした番は敵の攻撃の痛み-#" }, haisui: { v: 4, t: "命が半分以下なら+#文" }, gekirin: { v: 1 }, nami: { v: 1, t: "こいこいの次の#番 山札をもう1枚" }, shunen: { t: "命が3割以下なら倍率+3" }, tsuna: { t: "こいこいのたび命+2" }, abura: { t: "こいこいで自分の倍率がもう1上がる", b: "こいこいで命-1" }, mie: { t: "こいこいのたび いまの文をそのまま敵に" },
  ana: { v: 4, t: "敵の攻撃を0まで防ぐたび敵に#" }, dokuhai: { v: 5, t: "盃を取ったら敵に#" }, shichu: { t: "光を取るたび敵に#" }, kaeri: { t: "攻撃を受けた次の局は倍率+#" }, urami: { t: "攻撃を受けるたび この先ずっと+#文 8回まで" }, tatari: { t: "放つ以外で敵を痛めた局は+#文" }, juso: { v: 2, t: "敵が動くたび敵に#" }, sakasa: { t: "敵の攻撃を0まで防ぐたび倍率+1" }, sasoi: { t: "放つ以外で敵を痛めた局は倍率+1" }, kodoku: { t: "放つ以外で与えた痛みと同じ分を 次に放つ時に追加" }, kagami: { t: "攻撃で減った命の半分を敵にも" },
  kachi: { v: 3, t: "放つたび命を#回復" }, oki: { v: 2, t: "攻撃を受けた次の局の始めに命+#" }, takami: { v: 1, t: "命が半分より多ければ敵の攻撃の痛み-#" }, michi: { v: 4, t: "命が8割以上なら+#文" }, uke: { v: 3, t: "攻撃を受けた局は+#文" }, waki: { t: "命の回復が起きた局は+3文 満タンでも数える" }, niou: { t: "敵の攻撃の痛み3割引き", b: "放つ時-2文" }, mukizu: { t: "命が8割以上なら倍率+2" },
  sente: { v: 2, t: "手札を4枚以上残して放てば+#文" }, kenbun: { t: "初めての役で放つたび この先ずっと+#文 8回まで" }, okifuda: { t: "放った時に残った自分の手札1枚につき+#文" }, nozoki: { t: "相棒の手札が見える" }, ushi: { b: "局の始めに命-3" }, denko: { t: "手札を5枚以上残して放てば倍率+2" },
  naire: { v: 2 }, gofu: { v: 2 }, awase: { v: 3 }, zuan: { v: 4 }, sumi: { v: 5, t: "札効果の札を4枚取るごとに敵に#" }, kyomon: { t: "札効果の札を5枚取れば敵の攻撃の痛み半分" }, sumizome: { b: "局の始めに命-1" }, soshin: { t: "札効果の札を6枚取って放てば倍率+2" },
};
export const TR = { oni: "放つたび+2文", mukuro: "敵の攻撃の痛み-1", kumo: "局の始めに敵に2", hebi: "攻撃を受けるたび敵に3", biwa: "防ぐ札1枚の効きめ+1", nue: "山札で場のカス札を取るたび敵に1" };
const MK = { haku: { w: "放つ時", t: "取って放てば+3文" }, rai: { s: "敵に3", t: "取るたび敵に3" }, bai: { w: "放つ時", t: "取って放てば倍率+1" } };
// 画面に出す文を、この遊びのものに着せ替える。もう一度呼んだら元に戻る。計算には使わない
let kept = null; export const dressed = () => !!kept;
export function wear(on) {
  if (on === !!kept) return; if (on) { kept = [{}, {}, {}]; const put = (B, k, q, n) => { kept[n][k] = { ...B[k] }; Object.assign(B[k], q); }; for (const k in CO) put(CHARM, k, CO[k], 0); for (const k in TR) put(TRAIT, k, { t: TR[k] }, 1); for (const k in MK) put(MARK, k, MK[k], 2); }
  else { [CHARM, TRAIT, MARK].forEach((B, n) => { for (const k in kept[n]) B[k] = kept[n][k]; }); kept = null; }
}
const V = Object.fromEntries(Object.keys(CHARM).map((k) => [k, CO[k]?.v ?? CHARM[k].v ?? 0]));
export const num = (p, k) => V[k] * lvOf(p, k);
const GROW = ["kuse", "urami", "nenrin", "kenbun"], times = (p, k) => Math.min(8, (k === "kenbun" ? p.g.kenbun?.length : p.g[k]) || 0);
export const grown = (p, k) => (GROW.includes(k) ? num(p, k) * times(p, k) : k === "kodoku" ? p.g.brew || 0 : 0);
const pow = (p) => (is(p, "kaji") ? 4 : 3), has = (p, k) => (k[0] === "@" ? is(p, k.slice(1)) : p.ch.has(k));
const tag = (i, k, v, b) => ({ i, [k[0] === "@" ? "l" : CHARM[k] ? "c" : "m"]: k, v, ...(b && { b: 1 }) });

/* ---- 敵 ---- */
// n: 攻撃の強さ、x: いっしょに起きること、v: その数。防ぐ札は毎番変わる。0まで防げば x も起きない
export const DO = {
  hone: { n: "骨の盾", s: "次に放たれる痛み-#" }, ito: { n: "糸", s: "場の#枚 次の番は取れない" }, moyasu: { n: "炎", s: "場のいい札を#枚燃やす" }, nagasu: { n: "川流し", s: "取った札#枚を場へ戻す" }, kaze: { n: "神風", s: "手札を#枚ずつ入れ替える" }, bakasu: { n: "化かす", s: "場の#枚を山札と入れ替え" }, iyasu: { n: "ひと休み", s: "敵の命+#" }, tameru: { n: "力をためる", s: "次の攻撃が2倍" }, ubau: { n: "奪う", s: "取ったいい札を#枚" },
};
export const FOE = {
  mukuro: { hp: 1.05, t: "骨の盾で受け止める", L: [{ n: 4 }, { n: 3, x: "hone", v: 8 }, { n: 17 }] },
  kumo: { hp: 1, t: "場の札に糸をかける", L: [{ n: 5, x: "ito", v: 3 }, { n: 11 }, { n: 7, x: "ito", v: 4 }, { n: 19 }] },
  hebi: { hp: 0.95, t: "場のいい札を燃やす", L: [{ n: 4, x: "moyasu", v: 1 }, { n: 12 }, { n: 5, x: "moyasu", v: 2 }, { n: 16 }] },
  kapa: { hp: 1, t: "取った札を場へ流す", L: [{ n: 5 }, { n: 4, x: "nagasu", v: 3 }, { n: 16 }] },
  tengu: { hp: 0.95, t: "手札をかき混ぜる", L: [{ n: 7 }, { n: 4, x: "kaze", v: 2 }, { n: 15 }] },
  kitsune: { hp: 0.95, t: "場の札をすり替える", L: [{ n: 3, x: "bakasu", v: 4 }, { n: 11 }, { n: 5, x: "bakasu", v: 4 }, { n: 15 }] },
  tanu: { hp: 0.9, t: "よく食べてよく寝る", L: [{ n: 6 }, { n: 2, x: "iyasu", v: 10 }, { n: 20 }] },
  oni: { hp: 1, t: "力をためて大きく振り下ろす", L: [{ n: 6 }, { n: 4, x: "tameru", v: 1 }, { n: 11 }, { n: 6, x: "ubau", v: 1 }], R: [{ n: 8 }, { n: 5, x: "ubau", v: 1 }, { n: 4, x: "tameru", v: 1 }, { n: 13 }] },
};
// 段。hp: 敵の命、at: 攻撃の倍率。hard は強敵
export const STEP = [{ hp: 60, at: 0.95 }, { hp: 130, at: 1.2 }, { hp: 230, at: 1.45 }, { hp: 500, at: 1.7 }], SOLO = { hp: 0.45, at: 0.82 }; // 1人なら敵も軽くなる
export const HARD = { hp: 1.35, at: 1.25 };
export const RAGE = 0.25; // こいこい1回ごとの敵の攻撃の増え方
const CUT = { 1: 2, 2: 4, 4: 4, 8: 8 }; // 防ぐ札1枚で減る痛み

/* ---- 戦い ---- */
// 2人とも同じ命と取り札を見る。自分のものは手札とお守りだけ
export const mate = (G, q) => ({ id: q.id, ch: new Set(q.ch), lv: { ...q.lv }, g: { ...q.g }, hand: [], x: 0, by: {}, st: fresh(), left: 0, out: false, get mk() { return G.mk; }, get tmp() { return G.tmp; }, get cap() { return G.cap; }, set cap(v) { G.cap = v; }, get life() { return G.life; }, get max() { return G.max; } });
export function battle(T, foe, r) {
  const G = { co: 1, r, life: T.life, max: T.max, mk: T.mk, tmp: {}, cap: [], gone: [], field: [], deck: [], web: [], mult: 1, carry: 0, koi: 0, n: 0, round: 0, act: null, over: null, foe: { id: foe.id, hard: !!foe.hard, life: foe.life, max: foe.life, at: foe.at, k: 0, bone: 0, wind: 0 }, cut: T.cut || [] };
  G.p = T.p.map((q) => Object.assign(mate(G, q), { out: !!q.out })); return G;
}
const on = (G) => G.p.map((p, i) => i).filter((i) => !G.p[i].out), each = (G, k) => on(G).filter((i) => has(G.p[i], k));
export const best = (c) => (KIND[c] === HIKARI ? 9 : c === CUP ? 8 : KIND[c] === TANE ? (ISC.includes(c) ? 6 : 5) : KIND[c] === TAN ? ([1, 5, 9, 21, 33, 37].includes(c) ? 5.5 : 4) : 1);
// 命を戻す。湧き水は満タンでも数える
const fill = (G, n, fx) => { const v = Math.max(0, Math.min(n, G.max - G.life)); G.life += v; if (n > 0) for (const i of on(G)) if (!G.p[i].st.heal) { G.p[i].st.heal = 1; if (G.p[i].ch.has("waki")) fx.push(tag(i, "waki", "この局+3文")); } return v; };
const lose = (G, n) => { const v = Math.min(n, G.life - 1); G.life -= v; return v; };
const lift = (p, k, n) => { p.x += n; p.by[k] = (p.by[k] || 0) + n; };

// 局の始まり。取った札は流れて、配り直す
export function* open(G) {
  const r = G.r, A = on(G), solo = A.length < 2, size = solo ? 10 : 8; G.n++; G.cap = []; G.gone = []; G.tmp = {}; G.web = []; G.koi = 0; G.mult = 1 + G.carry; G.held = 0;
  for (const i of A) { const p = G.p[i], sore = p.st.sore2; p.x = 0; p.by = {}; p.told = new Set(); p.st = fresh(); p.st.oki = sore; if (sore && p.ch.has("kaeri")) lift(p, "kaeri", num(p, "kaeri")); if (p.ch.has("nenrin")) p.g.nenrin = (p.g.nenrin || 0) + 1; }
  for (let t = 0; ; t++) {
    const d = shuffle(Array.from({ length: 48 }, (_, c) => c).filter((c) => !G.cut.includes(c)), r), pull = (f) => { const k = d.findIndex(f); return k < 0 ? [] : d.splice(k, 1); }, h = G.p.map(() => []);
    for (const i of each(G, "iwato")) h[i].push(...pull((c) => KIND[c] === HIKARI), ...pull((c) => KIND[c] === HIKARI)); for (const [k, card] of [["joren", CUP], ["oni", WILD]]) for (const i of each(G, k)) h[i].push(...pull((c) => c === card)); for (const i of each(G, "kokuin")) for (let n = num(G.p[i], "kokuin"); n-- > 0; ) h[i].push(...pull((c) => G.mk[c]));
    G.p.forEach((p, i) => { p.hand = []; if (p.out) return; while (h[i].length < size + num(p, "futokoro")) h[i].push(d.shift()); p.hand = h[i].sort((a, b) => a - b); }); G.field = d.splice(0, 8); G.deck = d;
    const m = Array(12).fill(0); for (const c of G.field) m[month(c)]++; const all = Array(12).fill(4); for (const c of G.cut) all[month(c)]--; if (t > 60 || m.every((v, k) => !v || v < all[k])) break;
  }
  const fx = [], out = (i, k, n) => { const v = lose(G, n); if (v) fx.push(tag(i, k, "命-" + v, 1)); }, back = (i, k, n) => { const v = fill(G, n, fx); if (v) fx.push(tag(i, k, "命+" + v)); };
  for (const i of A) { const p = G.p[i]; for (const [k, n] of [["obi", 1], ["iwato", 1], ["joren", 1], ["ushi", 3], ["sumizome", 1]]) if (p.ch.has(k)) out(i, k, n); if (p.ch.has("onsen")) back(i, "onsen", num(p, "onsen")); if (is(p, "kapa")) back(i, "@kapa", 1); if (p.st.oki && p.ch.has("oki")) back(i, "oki", num(p, "oki")); if (p.by.kaeri) fx.push(tag(i, "kaeri", "倍率+" + p.by.kaeri)); }
  yield { t: "deal", fx }; for (const i of each(G, "@kumo")) { yield* zap(G, i, 2, "@kumo"); if (G.over) return; }
  yield* plan(G);
}
// 次の行動を決めて予告する。防ぐ札は、誰かが取れる種類の中から毎番変わる
export function* plan(G) {
  const f = G.foe, F = FOE[f.id], mad = F.R && f.life * 2 <= f.max, L = mad ? F.R : F.L, r = G.r; if (mad && !f.mad) { f.mad = 1; f.k = 0; yield { t: "rage" }; } G.round++;
  const m = L[f.k++ % L.length], can = [KASU, TAN, TANE, HIKARI].filter((b) => b !== G.act?.k && reachable(G, b)), k = can.length ? can[Math.floor(r() * can.length)] : TAN, n = Math.round(m.n * f.at * (1 + RAGE * G.koi)) * (f.wind ? 2 : 1), more = on(G).some((i) => is(G.p[i], "biwa")) ? 1 : 0; f.wind = 0;
  G.act = { n, was: n, k, per: CUT[k] + more, ...(m.x && { x: m.x, v: m.v }) }; const A = on(G); for (const i of A) G.p[i].left = Math.min(A.length < 2 ? 2 : 1, G.p[i].hand.length); yield { t: "plan", a: { ...G.act } };
}
const free = (G) => ({ ...G, p: G.p, field: G.field.filter((c) => !G.web.includes(c)) });
export const catches = (G, c, i, hand) => grabs(free(G), c, i, hand);
// i から見た台。役の進みや取れる札を調べる時に使う。燃えた札と奪われた札は相手の取り札として扱う
export const seen = (G, i) => ({ ...free(G), p: [G.p[i], { id: G.foe.id, cap: G.gone, hand: [], ch: new Set(), lv: {}, mk: {}, tmp: {}, g: {}, st: fresh(), life: G.foe.life, max: G.foe.max, x: 0, by: {} }] });
const reachable = (G, b) => on(G).some((i) => G.p[i].hand.some((c) => catches(G, c, i, true).some((L) => [c, ...L].some((q) => bits(q, G.p[i]) & b))));
export const playable = (G, i) => !G.over && G.p[i].left > 0 && G.p[i].hand.length > 0;

// 手札を1枚出す。f は場のどれを取るか。きく時は {ask:"pick"}
export function* play(G, i, c, f) {
  const p = G.p[i]; p.left--; p.hand.splice(p.hand.indexOf(c), 1); yield { t: "play", i, c }; const first = !p.told.has("first"); p.told.add("first");
  const had = G.cap.length; let n = 1 + (yield* drop(G, i, c, true, f)); if (G.over) return; const got = G.cap.length > had; if (!got && is(p, "tanu")) yield* mend(G, i, 1, "@tanu", c);
  const X = ["ushi", ...(p.st.wave > 0 && p.st.wave-- ? ["nami"] : []), ...(got ? [] : ["hiroi"]), ...(p.hand.length === 3 ? ["@kubi"] : [])].filter((k) => has(p, k)).slice(0, Math.max(0, G.deck.length - n)); n += X.length; const S = X.filter((k) => !["ushi", "nami"].includes(k) || (!p.told.has(k) && p.told.add(k))); if (S.length) yield { t: "yobi", i, fx: S.map((k) => tag(i, k, "もう1枚めくる")) };
  while (n-- > 0 && G.deck.length) {
    const d = G.deck.shift(); yield { t: "draw", i, c: d }; if (first && is(p, "tengu") && G.deck.length && !catches(G, d, i, false).length && !p.told.has("blow")) { p.told.add("blow"); G.deck.push(d); yield { t: "blow", i, c: d, fx: [tag(i, "@tengu", "底へ戻す")] }; continue; }
    const was = G.cap.length; n += yield* drop(G, i, d, false); if (G.over) return;
    if (G.cap.length > was) { if (p.ch.has("mekuri")) { p.st.flip++; yield { t: "up", i, c: d, fx: [tag(i, "mekuri", `この局+${p.st.flip * num(p, "mekuri")}文`)] }; } } else if (p.st.nd < num(p, "nidomi") && G.deck.length) { p.st.nd++; n++; yield { t: "yobi", i, fx: [tag(i, "nidomi", "もう1枚めくる")] }; }
    if (is(p, "nue") && G.cap.slice(was).some((q) => q !== d && KIND[q] === KASU)) { yield* zap(G, i, 1, "@nue", d); if (G.over) return; }
  }
  const s = yaku(p).sum; if (s > (G.held || 0)) { G.held = s; yield { t: "yaku", i, L: yaku(p).L, sum: s }; }
}
function* drop(G, i, c, hand, f) {
  const A = catches(G, c, i, hand); if (!A.length) { G.field.push(c); yield { t: "lay", i, c }; return 0; }
  let got = A[0]; if (A.length > 1) { const w = hand && A.some((q) => q.includes(f)) ? f : yield { ask: "pick", i, c, h: A.flat(), hand }; got = A.find((q) => q.includes(w)) || A[0]; } G.field = G.field.filter((q) => !got.includes(q));
  const p = G.p[i], L = [c, ...got], by = got.length === 2 ? "nekoso" : month(got[0]) === month(c) ? "" : hand && c === WILD && p.ch.has("oni") ? "oni" : "sumizome", pre = by && by !== "nekoso" ? [tag(i, by, by === "oni" ? "どの月とも合う" : "札効果どうし")] : []; G.cap = [...G.cap, ...L]; let more = 0; const ink = {};
  if (p.ch.has("utsushi")) for (const q of L) { const m = mkOf(p, q); if (m) { const R = [0, 1, 2, 3].map((k) => month(q) * 4 + k).filter((x) => !mkOf(p, x) && !G.cap.includes(x) && !G.gone.includes(x) && MARK[m].ok(x)); if (R.length) { for (const x of R) G.tmp[x] = ink[x] = m; pre.push(tag(i, "utsushi", `${PLANT[month(q)]}の札に${MARK[m].n}`)); } } }
  yield { t: "take", i, L, fx: pre, ...(Object.keys(ink).length && { ink }) };
  // 防ぐ札を取った分だけ、予告された攻撃が弱まる
  const a = G.act, hitk = a && a.n > 0 ? L.reduce((s, q) => s + (bits(q, p) & a.k ? 1 : 0), 0) : 0; if (hitk) { const was = a.n; a.n = Math.max(0, a.n - hitk * a.per); yield { t: "guard", i, L: L.filter((q) => bits(q, p) & a.k), was, n: a.n }; if (!a.n) { for (const j of on(G)) { const q = G.p[j]; if (q.ch.has("sakasa")) { lift(q, "sakasa", 1); yield { t: "up", i: j, c, fx: [tag(j, "sakasa", "倍率+1")] }; } if (q.ch.has("ana")) { yield* zap(G, j, num(q, "ana"), "ana"); if (G.over) return 0; } } } }
  if (by === "nekoso") { yield* zap(G, i, 2, by, L[0]); if (G.over) return 0; }
  for (const q of L) { const m = mkOf(p, q); if (m === "rai") { yield* zap(G, i, pow(p), m, q); if (G.over) return 0; } if (m === "yakuso") yield* mend(G, i, pow(p), m, q); if (m === "yobi") { more++; yield { t: "yobi", i, c: q, fx: [tag(i, m, "もう1枚めくる")] }; } }
  if (hand && p.ch.has("kagari") && L.some((q) => bits(q, p) & HIKARI)) { const n = num(p, "kagari"); more += n; yield { t: "yobi", i, fx: [tag(i, "kagari", `もう${n}枚めくる`)] }; }
  const cnt = (g) => L.filter(g).length, my = cnt((q) => mkOf(p, q)), tot = inked(p), step = (n) => Math.floor(tot / n) - Math.floor((tot - my) / n), kk = cnt((q) => bits(q, p) & KASU) > 1; if (kk && p.ch.has("ochiba")) yield* mend(G, i, num(p, "ochiba"), "ochiba", L[0]); if (step(3) && p.ch.has("gofu")) yield* mend(G, i, step(3) * num(p, "gofu"), "gofu", L[0]); if (my > 1 && p.ch.has("awase")) { p.st.pair++; yield { t: "up", i, c: L[0], fx: [tag(i, "awase", `この局+${p.st.pair * num(p, "awase")}文`)] }; }
  for (const [k, n] of [["kiba", cnt((q) => ISC.includes(q)) * num(p, "kiba")], ["kareki", kk && p.ch.has("kareki") ? 1 : 0], ["sumi", step(4) * num(p, "sumi")], ["dokuhai", L.includes(CUP) ? num(p, "dokuhai") : 0], ["shichu", cnt((q) => KIND[q] === HIKARI) * num(p, "shichu")]]) if (n) { yield* zap(G, i, n, k, L[0]); if (G.over) return 0; }
  return more;
}
function* mend(G, i, n, k, c) { const fx = [], v = fill(G, n, fx); if (v) yield { t: "heal", i, n: v, c, fx: [tag(i, k, "命+" + v), ...fx] }; else if (fx.length) yield { t: "up", i, c, fx }; }
// 放つ以外の痛み
function* zap(G, i, n, by, c) {
  if (G.over || n <= 0) return; const fx = [tag(i, by, "敵に" + n)]; for (const j of on(G)) { const q = G.p[j]; if (!q.st.hurt && q.ch.has("sasoi")) fx.push(tag(j, "sasoi", "倍率+1")); q.st.hurt = 1; } if (G.p[i].ch.has("kodoku") && by !== "kodoku") G.p[i].g.brew = (G.p[i].g.brew || 0) + n;
  G.foe.life = Math.max(0, G.foe.life - n); yield { t: "zap", i, n, by, c, fx }; if (!G.foe.life) { G.over = { win: 1 }; yield { t: "slay", i }; }
}

// i が放った時の点。取った札は2人の分、お守りは i の分
export function score(G, i) {
  const p = G.p[i], y = yaku(p), ch = p.ch, st = p.st, plus = [], xs = [["こいこい", G.mult]]; let pts = y.sum; if (!pts) return { ...y, pts: 0, mul: G.mult + p.x, dmg: 0, plus, xs };
  const nm = (k) => (k[0] === "@" ? TRAIT[k.slice(1)].n : (CHARM[k] || MARK[k]).n), add = (k, v) => { if (v) { plus.push([nm(k), v, k]); pts += v; } }, per = (k, n) => ch.has(k) && add(k, num(p, k) * n), x = (k, v) => { if (v) xs.push([nm(k), v, k]); }, own = G.cap.map((c) => mkOf(p, c)).filter(Boolean), ink = own.length, cnt = (m) => own.filter((q) => q === m).length;
  per("shuzumi", y.nt); per("tsukai", y.nn); per("goko", y.nl); add("haku", cnt("haku") * pow(p)); per("haisui", G.life * 2 <= G.max); per("michi", G.life * 10 >= G.max * 8); per("naire", Math.floor(ink / 3)); per("zuan", new Set(own).size > 2); per("mekuri", st.flip); per("awase", st.pair); per("sente", p.hand.length >= 4); per("okifuda", p.hand.length); per("tatari", !!st.hurt); per("uke", !!st.cut); for (const k of GROW) if (ch.has(k)) add(k, grown(p, k)); if (ch.has("waki") && st.heal) add("waki", 3); if (ch.has("kodoku")) add("kodoku", p.g.brew || 0); if (is(p, "oni")) add("@oni", 2); if (ch.has("niou")) add("niou", -Math.min(2, pts - 1));
  for (const k in p.by) x(k, p.by[k]); if (st.cut) x("gekirin", num(p, "gekirin")); if (ch.has("sasoi") && st.hurt) x("sasoi", 1); if (ch.has("gomi") && y.L.some((q) => q.k === "kasu")) x("gomi", 3); if (ch.has("shuten")) x("shuten", y.L.filter((q) => q.k.startsWith("sake")).length * 2); if (ch.has("shunen") && G.life * 10 <= G.max * 3) x("shunen", 3); if (ch.has("mukizu") && G.life * 10 >= G.max * 8) x("mukizu", 2); if (ch.has("denko") && p.hand.length >= 5) x("denko", 2); if (ch.has("soshin") && ink >= 6) x("soshin", 2); x("bai", cnt("bai"));
  const mul = xs.reduce((s, q) => s + q[1], 0), dmg = pts * mul; return { ...y, pts, mul, dmg, hit: Math.max(1, dmg - G.foe.bone), plus, xs };
}
// 2人とも出し終えた。役があれば、放つかこいこいか
export const ready = (G) => !G.over && on(G).every((i) => !playable(G, i)), able = (G) => on(G).some((i) => score(G, i).sum), spent = (G) => on(G).every((i) => !G.p[i].hand.length);
// 放つ。i のお守りで計算した点のぶん敵の命が減り、予告された行動は止まる。取った札は流れて次の局へ
export function* loose(G, i) {
  const p = G.p[i], w = score(G, i), f = G.foe, d = Math.min(w.hit, f.life), fx = [], bone = f.bone; f.bone = 0; f.life -= d; G.carry = 0;
  const h = num(p, "kachi"), got = h ? fill(G, h, fx) : 0; if (got) fx.push(tag(i, "kachi", "命+" + got)); if (p.ch.has("kuse") && G.koi) { p.g.kuse = (p.g.kuse || 0) + 1; fx.push(tag(i, "kuse", `この先+${grown(p, "kuse")}文`)); } if (p.ch.has("kenbun")) { const S = (p.g.kenbun ||= []), N = [...new Set(w.L.map((q) => (q.k.startsWith("tsuki") ? "tsuki" : q.k)))].filter((k) => !S.includes(k)); if (N.length) { p.g.kenbun = [...S, ...N]; fx.push(tag(i, "kenbun", `この先+${grown(p, "kenbun")}文`)); } } if (p.ch.has("kodoku")) p.g.brew = 0;
  if (!f.life) G.over = { win: 1 }; yield { t: "loose", i, d: w.hit, bone, w, fx }; if (G.over) return void (yield { t: "slay", i }); yield* open(G);
}
// こいこい。倍率を上げて続ける。敵が予告通りに動く
export function* hold(G) {
  G.koi++; G.mult++; const fx = []; for (const i of on(G)) { const p = G.p[i], up = (k, n) => { if (n) { lift(p, k, n); fx.push(tag(i, k, "倍率+" + n)); } }; if (p.ch.has("abura")) { up("abura", 1); const v = lose(G, 1); if (v) fx.push(tag(i, "abura", "命-" + v, 1)); } if (G.cap.some((c) => bits(c, p) & HIKARI)) up("goraiko", num(p, "goraiko")); if (p.ch.has("tsuna")) { const v = fill(G, 2, fx); if (v) fx.push(tag(i, "tsuna", "命+" + v)); } p.st.wave = num(p, "nami"); } yield { t: "koi", fx };
  for (const i of on(G)) for (const [k, n] of [["mie", G.p[i].ch.has("mie") ? score(G, i).pts : 0], ["chohatsu", num(G.p[i], "chohatsu")]]) if (n) { yield* zap(G, i, n, k); if (G.over) return; }
  yield* strike(G, true);
}
// 敵が動く。0まで防いでいれば何も起きない
export function* strike(G, koi) {
  const a = G.act, f = G.foe; if (!a.n) yield { t: "miss", a: { ...a } };
  else {
    const fx = []; let d = a.n; const cut = (i, k, q) => { q = Math.max(1, q); if (q < d) { fx.push(tag(i, k, "痛み-" + (d - q))); d = q; } }; for (const i of on(G)) { const p = G.p[i]; if (p.ch.has("niou")) cut(i, "niou", Math.ceil(d * 0.7)); if (p.ch.has("kyomon") && inked(p) > 4) cut(i, "kyomon", Math.ceil(d / 2)); if (p.ch.has("yaku")) cut(i, "yaku", d - num(p, "yaku")); if (koi && p.ch.has("mikiri")) cut(i, "mikiri", d - num(p, "mikiri")); if (p.ch.has("takami") && G.life * 2 > G.max) cut(i, "takami", d - num(p, "takami")); if (is(p, "mukuro")) cut(i, "@mukuro", d - 1); }
    const was = G.life; G.life = Math.max(0, was - d); if (!G.life) { const i = each(G, "migawari")[0]; if (i !== undefined) { G.life = Math.min(10, G.max); G.p[i].ch.delete("migawari"); fx.push({ i, c: "migawari", v: `命${G.life}で耐えた`, gone: 1 }); } }
    for (const i of on(G)) { const p = G.p[i]; if (!p.st.cut) { if (p.ch.has("gekirin")) fx.push(tag(i, "gekirin", "倍率+" + num(p, "gekirin"))); if (p.ch.has("uke")) fx.push(tag(i, "uke", `この局+${num(p, "uke")}文`)); } p.st.cut = 1; p.st.sore2 = 1; if (p.ch.has("urami")) { p.g.urami = (p.g.urami || 0) + 1; if (p.g.urami < 9) fx.push(tag(i, "urami", `この先+${grown(p, "urami")}文`)); } }
    yield { t: "hit", d, a: { ...a }, fx }; if (!G.life) { G.over = { win: 0 }; return void (yield { t: "fall" }); }
    yield* deed(G, a); for (const i of on(G)) { if (G.p[i].ch.has("kagami")) yield* zap(G, i, Math.ceil(d / 2), "kagami"); if (is(G.p[i], "hebi")) yield* zap(G, i, 3, "@hebi"); if (G.over) return; }
  }
  if (a.x !== "ito" || !a.n) G.web = []; for (const i of each(G, "juso")) { yield* zap(G, i, num(G.p[i], "juso"), "juso"); if (G.over) return; }
  if (spent(G)) { G.carry++; yield { t: "nagare" }; yield* open(G); } else yield* plan(G);
}
function* deed(G, a) {
  if (!a.x) return; const f = G.foe, r = G.r, top = (L, n) => [...L].sort((x, y) => best(y) - best(x)).slice(0, n), out = { t: "deed", x: a.x, v: a.v };
  if (a.x === "hone") f.bone += a.v; else if (a.x === "tameru") f.wind = 1; else if (a.x === "iyasu") { out.v = Math.min(a.v, f.max - f.life); f.life += out.v; }
  else if (a.x === "ito") out.L = G.web = shuffle([...G.field], r).slice(0, Math.min(a.v, G.field.length - 2)); else if (a.x === "moyasu") { out.L = top(G.field, a.v); G.field = G.field.filter((c) => !out.L.includes(c)); G.gone.push(...out.L); }
  else if (a.x === "nagasu") { out.L = shuffle([...G.cap], r).slice(0, a.v); G.cap = G.cap.filter((c) => !out.L.includes(c)); G.field.push(...out.L); } else if (a.x === "ubau") { out.L = top(G.cap, a.v); G.cap = G.cap.filter((c) => !out.L.includes(c)); G.gone.push(...out.L); }
  else if (a.x === "bakasu") { const L = shuffle([...G.field], r).slice(0, Math.min(a.v, G.deck.length)), N = G.deck.splice(0, L.length); out.L = L; out.N = N; G.field = [...G.field.filter((c) => !L.includes(c)), ...N]; G.deck.push(...L); }
  else if (a.x === "kaze") { const A = on(G), [p, q] = A.map((i) => G.p[i]), n = Math.min(a.v, p.hand.length, q ? q.hand.length : G.deck.length); if (!n) return; const S = shuffle([...p.hand], r).slice(0, n), R = q ? shuffle([...q.hand], r).slice(0, n) : G.deck.splice(0, n); p.hand = [...p.hand.filter((c) => !S.includes(c)), ...R].sort((x, y) => x - y); if (q) q.hand = [...q.hand.filter((c) => !R.includes(c)), ...S].sort((x, y) => x - y); else G.deck.push(...S); out.S = [S, R]; }
  if (["moyasu", "nagasu", "ubau"].includes(a.x)) { const s = Math.max(...on(G).map((i) => yaku(G.p[i]).sum)); G.held = Math.min(G.held || 0, s); } yield out;
}
// 手札を1枚、相棒へ。1局に1回
export const canPass = (G, i) => on(G).length > 1 && !G.over && !G.p[i].st.gave && G.p[i].hand.length > 1;
export function* pass(G, i, c) { const j = on(G).find((k) => k !== i), p = G.p[i], q = G.p[j]; p.st.gave = 1; p.hand = p.hand.filter((x) => x !== c); q.hand = [...q.hand, c].sort((a, b) => a - b); yield { t: "pass", i, c }; }
// 1人抜けた。残った人の番に作り直す
export function part(G, i) { const p = G.p[i]; if (p.out) return; p.out = true; G.deck.push(...p.hand); p.hand = []; p.left = 0; const j = on(G)[0]; if (j !== undefined && G.act) G.p[j].left = Math.min(G.p[j].hand.length, Math.max(1, G.p[j].left)); }
// 残った1人に合わせて敵を軽くする
export function ease(G) { const f = G.foe, k = SOLO.hp; f.max = Math.ceil(f.max * k); f.life = Math.max(1, Math.ceil(f.life * k)); f.at *= SOLO.at; if (G.act) { G.act.n = Math.round(G.act.n * SOLO.at); G.act.was = Math.round(G.act.was * SOLO.at); } }
