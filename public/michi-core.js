// 道連れの戦い。2人か1人で花札を打ち、敵は場の札を狙う。画面は持たない
// 芯: 狙われた札に赤い数字。取れば数字が敵に返る。番の終わりに残せば自分が受けて、札も奪われる
// 札の取り方と役は oni-core.js と同じ。命、取り札、お守りの効きめは2人で1つ。手札と奥義は1人ずつ
import { CHARM, CUP, HIKARI, ISC, KASU, KIND, MARK, MODE, MORE, ODD, TAN, TANE, TRAIT, WILD, bits, grabs, inked, lvOf, mkOf, month, moon, shuffle, yaku } from "./oni-core.js";
import { BOSS, DEEP, DEEPS, DO, FLOOR, FOE, KA, LASTS, RELIC, ULT, addKa, kaOf, nth } from "./michi-gear.js";
import { law } from "./michi-day.js";
import { EXTRA } from "./michi-charm.js";
export { BOSS, DEEP, DEEPS, DO, FLOOR, FOE, KA, LASTS, RELIC, ULT, kaOf, nth };

ODD.splice(0, 9, ...Object.values(KA)); // 変わり札の名前と効きめを、札の名前を出す所へ渡す
for (const k in EXTRA) CHARM[k] = { ...EXTRA[k], co: 1 };
export const LIFE = 60; // 最初の命
export const KD = { 1: "カス", 2: "短冊", 4: "タネ", 8: "光" };
// hand と plays は [1人の時, 2人の時]。cut: 1連めの斬り、mon: 1文の重さ、kn と kv: こいこい1回で増える狙いの枚数と数字、reach: 手札で取れる札を狙う割合
export const C = { hand: [7, 6], plays: [2, 1], field: 8, least: 6, cut: 2, mon: 3, peek: 1, reach: 0.85, kn: 1, kv: 2, bar: 1.5, more: 2 };
// この遊びでのお守りの文と数字。書いていないものは対戦と同じ。NO はここでは出ないもの
export const NO = ["miyage", "yokodori", "nozoki"];
const YK = { chiri: 2, fuki: 2, tanza: 2, kemono: 2, kasa: 2, hashigo: 2, sakana: 1.5, kusa: 1.5, shiki: 6 }; // 役のお守り。役の計算は対戦と共通なので、数字はレベルに掛けて上げる
export const CO = {
  ...Object.fromEntries(Object.keys(YK).map((k) => [k, { v: CHARM[k].v * YK[k] }])),
  migawari: { t: "命が尽きる一撃を1度だけ命20で耐える" }, kareki: { t: "取ったカス1枚ごとに敵ぜんぶに2" }, gomi: { t: "カス役で放てば倍率+3" }, obi: { t: "どの短冊4枚でも赤短 赤短で放てば倍率+1", b: "戦いの始めに命-1" }, bake: { t: "猪鹿蝶が2枚で完成 +2文 放てば倍率+1" }, kiba: { v: 5, t: "猪・鹿・蝶を取るたび敵ぜんぶに#" }, kagari: { v: 4, t: "手札で光を取れば 山札をもう1枚と敵ぜんぶに#" }, iwato: { own: 1, t: "戦いの始めと放つたび 手札に光が1枚増える", b: "戦いの始めに命-1" }, joren: { own: 1, t: "戦いの始めと放つたび 手札に盃が1枚増える", b: "戦いの始めに命-1" }, shuten: { t: "酒の役1つにつき倍率+2" }, nekoso: { t: "場に同じ月が2枚 どちらも取る" },
  yaku: { v: 1, t: "受ける数字が1枚につき-#" }, onsen: { v: 2, t: "命が半分以下の番の始めに命+#" },
  goraiko: { v: 1, t: "光を取ってこいこいするたび倍率+#" }, chohatsu: { v: 8, t: "こいこいするたび敵ぜんぶに#" }, kuse: { v: 4, t: "こいこいしてから放つたび この先ずっと+#文 8回まで" }, mikiri: { v: 3, t: "こいこいした番は受ける数字が1枚につき-#" }, haisui: { v: 9, t: "命が半分以下なら+#文" }, gekirin: { v: 1, t: "命が減ったら 次に放つまで倍率+#" }, nami: { v: 4, t: "こいこいの次の番 山札をもう1枚 斬りも+#" }, shunen: { t: "命が4割以下なら倍率+3" }, tsuna: { t: "こいこいするたび命+3" }, abura: { t: "こいこい1回で倍率+2", b: "こいこいするたび命-1" }, shichi: { t: "こいこいするたび 取ったカス3枚ごとに倍率+1" }, mie: { t: "こいこいするたび いまの放つ力の半分を敵ぜんぶに" },
  ana: { v: 8, t: "狙いをぜんぶ消した番 敵ぜんぶに#" }, dokuhai: { v: 12, t: "盃を取るたび敵ぜんぶに#" }, shichu: { v: 6, t: "光を取るたび敵ぜんぶに#" }, kaeri: { v: 3, t: "取り返した数字に+#" }, urami: { v: 2, t: "命が減った番ごとに この先ずっと+#文 8回まで" }, tatari: { v: 1, t: "狙われた札を取り返すたび+#文 次に放つまで" }, juso: { v: 3, t: "番の終わりに敵ぜんぶに#" }, shoki: { t: "短冊で封じるたび敵ぜんぶに6" }, sakasa: { t: "狙いをぜんぶ消したら 次に放つまで倍率+1" }, sasoi: { t: "狙われた札を4枚取り返せば 次に放つまで倍率+2" }, kodoku: { t: "斬りで与えた痛みの半分を 次に放つ力に足す" }, kagami: { t: "命が減った番ごとに 敵ぜんぶの命を上限の5%削る" },
  kachi: { v: 2, t: "放つたび命+#" }, ochiba: { t: "カスとカスを合わせて取るたび命+#" }, oki: { v: 1, t: "命が減った次の番の始めに命+#" }, takami: { v: 1, t: "命が半分より多ければ受ける数字が1枚につき-#" }, michi: { v: 5, t: "命が8割以上なら+#文" }, uke: { v: 4, t: "命が減ったら 次に放つまで+#文" }, nenrin: { v: 2, t: "放つたび この先ずっと+#文 8回まで" }, mino: { t: "短冊で封じるたび命+3" }, waki: { t: "命が戻ったら 次に放つまで+5文 満タンでも数える" }, niou: { t: "受ける数字が3割減る", b: "放つ時-2文" }, mukizu: { t: "命が9割以上なら倍率+2" },
  sente: { v: 5, t: "番の1連めの斬りに+#" }, mekuri: { t: "山札の札で取るたび+#文 次に放つまで" }, nidomi: { t: "山札の札で取れなければもう1枚 次に放つまでに#回" }, senri: { v: 2, t: "山札の次の札がもう#枚見える" }, kenbun: { v: 2, t: "初めての役で放つたび この先ずっと+#文 8回まで" }, okifuda: { t: "札を場へ置くたび+#文 次に放つまで" }, oni: { own: 1, t: "戦いの始めと放つたび どの月とも合う鬼札が手札に来る" }, futokoro: { own: 1 }, ushi: { b: "戦いの始めに命-3" }, denko: { t: "3連した番ごとに倍率+1 次に放つまで" },
  naire: { v: 2 }, gofu: { v: 2 }, sumi: { v: 8, t: "札効果の札を4枚取るごとに敵ぜんぶに#" }, kokuin: { own: 1, t: "戦いの始めと放つたび 手札に札効果の札が#枚増える" }, zuan: { v: 6 }, awase: { v: 3, t: "札効果の札を一度に2枚取るたび+#文 次に放つまで" }, kyomon: { t: "札効果の札を4枚持っていれば受ける数字が半分" }, mangetsu: { own: 2, t: "同じ月4枚で「月揃い」2文と倍率+2" }, utsushi: { t: "札効果の札を取るたび 同じ月の残りの札にも同じ効果 次に放つまで" }, sumizome: { b: "戦いの始めに命-1" }, soshin: { t: "札効果の札を6枚持っていれば倍率+2" },
};
const MK = { haku: { w: "放つ時", t: "取って放てば+3文" }, rai: { s: "敵ぜんぶに3", t: "取るたび敵ぜんぶに3" }, bai: { w: "放つ時", t: "取って放てば倍率+1" }, yakuso: { s: "命+2", t: "取るたび命+2" }, yobi: { w: "手札で取った時", s: "もう1枚", t: "手札で取るたび山札をもう1枚めくる" } }; // 呼び水はめくれた札では続かない。連鎖で山札が1番で尽きるのを防ぐ
// 画面に出す文を、この遊びのものに着せ替える。もう一度呼んだら元に戻る。計算には使わない
let kept = null; export const dressed = () => !!kept;
export function wear(on) {
  if (on === !!kept) return; MODE.co = on ? 1 : 0; if (on) { kept = [{}, {}, {}]; const put = (B, k, q, n) => { kept[n][k] = { ...B[k] }; Object.assign(B[k], q); }; for (const k in CO) put(CHARM, k, CO[k], 0); for (const k in ULT) put(TRAIT, k, { t: `奥義 ${ULT[k].n}<br>${ULT[k].t}` }, 1); for (const k in MK) put(MARK, k, MK[k], 2); Object.assign(MORE, RELIC); for (const k in KA) MORE["ka-" + k] = KA[k]; }
  else { [CHARM, TRAIT, MARK].forEach((B, n) => { for (const k in kept[n]) B[k] = kept[n][k]; }); for (const k in MORE) delete MORE[k]; kept = null; }
}
const V = Object.fromEntries(Object.keys(CHARM).map((k) => [k, CO[k]?.v ?? CHARM[k].v ?? 0]));
const GROW = ["kuse", "urami", "nenrin", "kenbun"], times = (p, k) => Math.min(8, (k === "kenbun" ? p.g.kenbun?.length : p.g[k]) || 0);
export const grown = (p, k) => (GROW.includes(k) ? V[k] * lvOf(p, k) * times(p, k) : 0);
const tag = (i, k, v, b) => ({ i, [CHARM[k] ? "c" : RELIC[k] ? "r" : "m"]: k, v, ...(b && { b: 1 }) }), kinOf = (id) => id.split(":")[0];

/* ---- 台 ---- */
// foe: michi-road.js の beast が作る敵の組。{id, hard, at, L: [{id, life}]}
// r: 乱数。roll があれば番ごとに roll(番) の乱数を使う。山札は roll(0)。law: 今日の道連れの決まり
const fresh = () => ({ flip: 0, pair: 0, back: 0, lay: 0, cut: 0, heal: 0, brew: 0, calm: 0, top: null });
export const mate = (q) => ({ id: q.id, ch: new Set(q.ch), lv: { ...q.lv }, g: { ...q.g }, u: q.u || 0, hand: [], left: 0, gave: 0, to: 0, seal: [], out: !!q.out });
export function battle(T, foe, r, roll) {
  if (roll) r = roll(0);
  const has = (k) => (T.rel || []).includes(k), one = (q, i) => { const F = FOE[q.id]; return { i, id: q.id, life: has("hito") ? Math.ceil(q.life * 0.75) : q.life, max: q.life, k: i, ven: 0, rage: 0, rush: 0, edge: 0, wind: 0, fire: 0, ...(F.wall && { wall: F.wall }), ...(F.armor && { bone: Math.round(F.armor * foe.at) }), ...(F.tide && { tide: 0 }), ...(F.seg && { seg: F.seg }) }; };
  const G = { r, roll, law: law(T.day), life: T.life, max: T.max, mk: T.mk, rel: new Set(T.rel || []), tmp: {}, cap: [], out: [], field: [], deck: [], bake: {}, aim: {}, mult: 1, by: {}, koi: 0, turn: 0, chain: 0, hurt: 0, sore: 0, st: fresh(), tn: {}, over: null, sum: 0, half: 0, hush: 0, mute: 0, doku: 0, bead: 0, wave: 0, keep: {}, cnt: 0, held: 0, deep: T.deep || 0, fl: T.fl || 0, id: foe.id, hard: !!foe.hard, at: foe.at, foes: foe.L.map(one), cut: [...(T.cut || [])], p: T.p.map(mate) };
  bless(G); G.used = [...(T.mix || [])]; tie(G); if (G.rel.has("juzu")) G.bead = 2; if (G.rel.has("magatama")) G.p.forEach((p, i) => p.out || (p.u = Math.max(p.u, Math.ceil(need(G, i) / 2)))); const d = shuffle(Array.from({ length: 48 }, (_, c) => c).filter((c) => !G.cut.includes(c)).concat(T.mix || []), r); G.deck = d; for (let n = num(G, "okame"); n > 0; n--) { const c = addKa([...G.deck], "fuku", G.used); if (c) G.used.push(c); if (c) G.deck.splice(Math.floor(r() * 24), 0, c); } return G;
}
// 御神木。この戦いの間だけお守りのレベルが1高い
export function bless(G) { if (G.rel.has("sakaki")) for (const p of G.p) for (const k of p.ch) if (V[k]) p.lv[k] = (p.lv[k] || 1) + 1; }
export const on = (G) => G.p.map((p, i) => i).filter((i) => !G.p[i].out), alone = (G) => on(G).length < 2, alive = (G) => G.foes.filter((f) => f.life > 0);
// 2人のお守りは1つの束。同じお守りはレベルを足す。封じられた分は抜く
export function tie(G) { G.ch = new Set(); G.lv = {}; for (const i of on(G)) for (const k of G.p[i].ch) { G.ch.add(k); G.lv[k] = (G.lv[k] || 0) + (G.p[i].lv[k] || 1); } G.ylv = { ...G.lv }; for (const k in YK) if (G.ch.has(k)) G.ylv[k] *= YK[k]; }
export const num = (G, k) => (G.ch.has(k) ? V[k] * G.lv[k] : 0), owner = (G, k) => on(G).find((i) => G.p[i].ch.has(k)) ?? on(G)[0];
// 役と取り方を調べる時の「2人で1人」。oni-core.js の計算に渡す
export const us = (G) => ({ id: "", cap: G.cap, ch: G.ch, lv: G.ylv, mk: G.mk, tmp: G.tmp, g: {}, hand: [], x: 0, by: {} });
export const seen = (G, i) => ({ field: G.field, deck: G.deck, bake: G.bake, mult: 1, p: [{ ...us(G), hand: G.p[i]?.hand || [] }, { id: "", cap: G.cut, hand: [], ch: new Set(), lv: {}, mk: {}, tmp: {}, g: {} }] }); // 役の進みを調べる時の台。山札から外した札は相手の取り札として扱う
export const room = (G, i) => C.hand[alone(G) ? 0 : 1] + (G.rel.has("tawara") ? 1 : 0) + (G.p[i].ch.has("futokoro") ? V.futokoro * (G.p[i].lv.futokoro || 1) : 0) - (G.p[i].ch.has("mangetsu") ? 1 : 0) - (G.p[i].ch.has("hayagake") ? 2 : 0);
// 1番に出せる枚数。下駄は2人ならかわるがわる
export const plays = (G, i) => { const A = on(G); return C.plays[A.length < 2 ? 0 : 1] + (G.p[i].ch.has("hayagake") ? 1 : 0) + (G.rel.has("geta") && A[G.turn % A.length] === i ? 1 : 0); };
export const sees = (G) => Math.min(G.deck.length, C.peek + num(G, "senri") + (G.rel.has("megane") ? 2 : 0));
export const clone = (G, blind) => ({ ...G, blind, foes: G.foes.map((f) => ({ ...f })), p: G.p.map((p) => ({ ...p, hand: [...p.hand], g: { ...p.g } })), field: [...G.field], deck: blind ? G.deck.slice(0, sees(G)) : [...G.deck], out: [...G.out], cap: [...G.cap], aim: Object.fromEntries(Object.entries(G.aim).map(([c, a]) => [c, { ...a }])), by: { ...G.by }, keep: { ...G.keep }, st: { ...G.st }, tn: { ...G.tn }, tmp: { ...G.tmp }, bake: { ...G.bake } });
export const best = (c) => (KIND[c] === HIKARI ? 9 : c === CUP ? 8 : KIND[c] === TANE ? (ISC.includes(c) ? 6 : 5) : KIND[c] === TAN ? ([1, 5, 9, 21, 33, 37].includes(c) ? 5.5 : 4) : 1);
const top = (L, n) => [...L].sort((x, y) => best(y) - best(x)).slice(0, n);

/* ---- 取り方 ---- */
// 縫われた札。その番の1連めでは取れない
export const sewn = (G, c) => G.aim[c]?.x === "nuu" && G.chain < 1;
export const catches = (G, c, i, hand) => grabs({ p: [us(G)], field: Object.keys(G.aim).length ? G.field.filter((f) => !sewn(G, f)) : G.field, bake: G.bake }, c, 0, hand);
// 短冊で封じられるか。c: 手札、f: 狙われた場札(省けば、どれか1枚でも封じられるか)
export const canSeal = (G, c, f) => c < 48 && !!(bits(c, us(G)) & TAN) && !(G.deep >= 9 && G.tn.seal) && (f === undefined ? G.field.some((q) => canSeal(G, c, q)) : G.field.includes(f) && !!G.aim[f] && !["tsuno", "saka"].includes(G.aim[f].x));
export const playable = (G, i) => !G.over && !G.p[i].out && G.p[i].left > 0 && G.p[i].hand.length > 0;
export const ready = (G) => !G.over && on(G).every((i) => !playable(G, i));
export const mark = (G, i) => { const L = alive(G); return L.find((f) => f.i === G.p[i]?.to) || L[0]; }; // i の斬りが向かう敵
// 「罪」と「読」の印が付く札
export const guilty = (G, c) => !!G.sin && c < 48 && !!(bits(c, us(G)) & G.sin.k), read = (G, c) => !!G.read && c < 48 && moon(G, c) === G.read.m;

/* ---- 力 ---- */
const nm = (k) => (k[0] === "@" ? ULT[k.slice(1)] : CHARM[k] || RELIC[k] || MARK[k] || KA[k]).n; // 印の名前。@ の付くものは奥義
const lift = (G, k, n) => { G.by[k] = (G.by[k] || 0) + n; };
// いまの倍率。与える痛みぜんぶに掛かる。[名前, 数, お守りの名前]
export function gear(G) {
  const xs = [["倍率", G.mult]], x = (k, v) => { if (v) xs.push([nm(k), v, k]); };
  if (G.rel.has("monme")) x("monme", 1); if (G.rel.has("keppan")) x("keppan", 2); if (G.rel.has("suna")) x("suna", Math.floor(G.turn / 3)); for (const k in G.keep) x(k, G.keep[k]); for (const k in G.by) x(k, G.by[k]); if (G.ch.has("hyakki")) x("hyakki", Math.floor(yaku(us(G)).nk / 5)); if (G.ch.has("teoi")) x("teoi", Math.floor((G.max - G.life) / 15)); if (G.st.cut) x("gekirin", num(G, "gekirin")); if (G.ch.has("sasoi") && G.st.back >= 4) x("sasoi", 2); if (G.ch.has("shunen") && G.life * 10 <= G.max * 4) x("shunen", 3); if (G.ch.has("mukizu") && G.life * 10 >= G.max * 9) x("mukizu", 2); if (G.ch.has("soshin") && inked(us(G)) >= 6) x("soshin", 2); return xs;
}
const add = (xs) => Math.max(1, xs.reduce((s, q) => s + q[1], 0));
export const mul = (G) => add(firm(G, gear(G), "x", AWAY));
const AWAY = ["gomi", "shuten", "mangetsu", "obi", "bake"]; // 放つ時だけの倍率。斬りや取り返しには掛けない
// こいこいした時のお守りの加点と倍率を覚えておく。次に放つまで、命が減ってもここから下がらない
function firm(G, L, k, not = []) { const o = G.st.top?.[k]; if (o) for (const c in o) if ((!CHARM[c] || G.ch.has(c)) && !not.includes(c)) { const q = L.find((q) => q[2] === c); if (!q) L.push([nm(c), o[c], c]); else if (q[1] < o[c]) q[1] = o[c]; } return L; }
function note(G, w) { const T = (G.st.top ||= { p: {}, x: {} }); for (const [L, o] of [[w.plus, T.p], [w.xs, T.x]]) for (const [, v, k] of L) if (CHARM[k] && v > (o[k] || 0)) o[k] = v; }
// 放つ力。(役の文 + お守りの文) × 倍率 × 1文の重さ。敵ぜんぶに同じだけ届く。役がなければ0
export function score(G) {
  const u = us(G), y = yaku(u), ch = G.ch, st = G.st, plus = [], xs = gear(G); if (!y.sum) return { ...y, pts: 0, mul: add(firm(G, xs, "x")), dmg: 0, plus, xs };
  const ad = (k, v) => { if (v) plus.push([nm(k), v, k]); }, per = (k, n) => n && ad(k, num(G, k) * n), x = (k, v) => { if (v) xs.push([nm(k), v, k]); }, own = G.cap.map((c) => mkOf(u, c)).filter(Boolean), cnt = (m) => own.filter((q) => q === m).length * twice(G);
  per("shuzumi", y.nt); per("tsukai", y.nn); per("goko", y.nl); ad("haku", cnt("haku") * 3); per("haisui", G.life * 2 <= G.max); per("michi", G.life * 10 >= G.max * 8); per("naire", Math.floor(own.length / 3)); per("zuan", new Set(own).size > 2); per("mekuri", st.flip); per("awase", st.pair); per("okifuda", st.lay); per("tatari", st.back); per("uke", !!st.cut); per("toride", Math.min(5, st.calm)); per("yami", !y.nl); per("koyomi", new Set(G.cap.map(month)).size > 7); if (ch.has("hikae")) ad("hikae", on(G).reduce((s, i) => s + (G.p[i].ch.has("hikae") ? G.p[i].hand.length * V.hikae * (G.p[i].lv.hikae || 1) : 0), 0)); for (const k of GROW) if (ch.has(k)) ad(k, on(G).reduce((s, i) => s + (G.p[i].ch.has(k) ? grown(G.p[i], k) : 0), 0)); if (ch.has("waki") && st.heal) ad("waki", 5); if (ch.has("niou")) ad("niou", -2);
  if (ch.has("gomi") && y.L.some((q) => q.k === "kasu")) x("gomi", 3); if (ch.has("shuten")) x("shuten", y.L.filter((q) => q.k.startsWith("sake")).length * 2); if (ch.has("mangetsu")) x("mangetsu", y.L.filter((q) => q.k.startsWith("tsuki")).length * 2); if (ch.has("obi") && y.L.some((q) => q.k === "aka")) x("obi", 1); if (ch.has("bake") && y.L.some((q) => q.k === "isc")) x("bake", 1); x("bai", cnt("bai"));
  firm(G, plus, "p"); firm(G, xs, "x"); const pts = Math.max(1, plus.reduce((s, q) => s + q[1], y.sum)), m = add(xs), dmg = Math.ceil(pts * m * C.mon * (G.rel.has("men") ? 1.4 : 1)) + (ch.has("kodoku") ? Math.floor(st.brew / 2) : 0); return { ...y, pts, mul: m, dmg, plus, xs };
}
const twice = (G) => (G.ch.has("kasane") ? 2 : 1); // 重ね彫り
// 放った時にそれぞれの敵の命がいくつ減るか。壁は半分、胴は1つまで
export const floorOf = (f) => (f.seg > 1 ? Math.round((f.max * (f.seg - 1)) / FOE[f.id].seg) : 0);
export const blow = (G, f, n, cut) => { if (f.life <= 0 || n <= 0) return 0; let d = cut && f.bone ? Math.max(0, n - f.bone) : n; if (G.ch.has("wara") && f.life * 2 <= f.max) d = Math.ceil(d * 1.5); if (f.wall) d = Math.ceil(d / 2); return Math.min(d, f.life - floorOf(f)); };
export const undying = (G, f) => G.deep >= 10 && LASTS.includes(f.id) && !f.risen;
// 連の斬り。n: 何連めか、L: 取った札
export const edge = (G, n, L = []) => { const u = us(G), ch = G.ch; return (C.cut * n + (n === 1 ? num(G, "sente") : 0) + (G.wave ? num(G, "nami") : 0) + num(G, "toishi") + num(G, "yoto") + (G.rel.has("ore") ? 3 : 0) + (ch.has("chidori") && G.cap.includes(CUP) ? num(G, "chidori") : 0) + (ch.has("hoki") && L.filter((c) => bits(c, u) & KASU).length > 1 ? num(G, "hoki") : 0) + (ch.has("honoo") && L.some((c) => mkOf(u, c)) ? num(G, "honoo") : 0)) * (ch.has("tsubame") && n > 2 ? 2 : 1) * (ch.has("senbon") && alive(G).length < 2 ? 2 : 1) * mul(G); };
// 取り返した数字が敵に返る分
export const back = (G, a) => Math.round((a.v + num(G, "kaeri")) * (G.rel.has("kawara") ? 1.5 : 1) * (G.ch.has("inga") ? 2 : 1)) * mul(G);
// 狙いを1枚残した時に減る命
export const ache = (G, a) => { let v = a.v; if (G.half) v /= 2; if (G.rel.has("kabuto") && G.turn < 3) v /= 2; if (G.ch.has("niou")) v *= 0.7; if (G.ch.has("kyomon") && inked(us(G)) > 3) v /= 2; if (G.rel.has("chawan") && G.tn.got > 1) v *= 0.7; return Math.max(1, Math.ceil(v) - num(G, "yaku") - (G.koied ? num(G, "mikiri") : 0) - (G.life * 2 > G.max ? num(G, "takami") : 0)); };
// いま残っている狙い。逆の印は自分に来ない
export const left = (G, k) => Object.entries(G.aim).filter(([, a]) => a.x !== "saka" && (k === undefined || a.f === k)).map(([c]) => +c);
export const due = (G, loose) => { const L = left(G).map((c) => ache(G, loose && G.aim[c].x === "hane" ? { ...G.aim[c], v: G.aim[c].v * 2 } : G.aim[c])); return L.reduce((s, v) => s + v, 0) - (G.ch.has("fudo") && L.length ? Math.max(...L) : 0); };
// 巻かれていて放てない
export const wound = (G) => Object.values(G.aim).some((a) => a.x === "maku");
export const able = (G) => !wound(G) && yaku(us(G)).sum > 0;
// もう続けられない。手札も山札も尽きた
export const spent = (G) => on(G).every((i) => !G.p[i].hand.length) && !G.deck.length && !G.out.length;

/* ---- 出来事を順に出しながら進める ---- */
const lose = (G, n) => { const v = Math.min(n, G.life - 1); G.life -= v; return v; };
function* mend(G, n, by, c) { if (G.over) return; const d = Math.max(0, Math.min(G.max - G.life, n)); G.life += d; const fx = []; if (n > 0 && !G.st.heal) { G.st.heal = 1; if (G.ch.has("waki")) fx.push(tag(owner(G, "waki"), "waki", "次に放つまで+5文")); } if (d || fx.length) yield { t: "heal", n: d, by, c, fx }; if (n > 0 && G.ch.has("afure")) yield* zap(G, "afure", n * 5, c); }
// f に n の痛み。by: 何の痛みか
function* harm(G, f, n, by, c) {
  if (G.over || !f || f.life <= 0) return; const d = blow(G, f, n, by === "cut"); if (d <= 0) return void (yield { t: "ting", f: f.i, by }); f.life -= d; G.sum += d; if (by === "cut") G.st.brew += d; yield { t: "harm", f: f.i, n: d, by, c };
  if (f.seg > 1 && f.life <= floorOf(f)) { f.seg--; yield { t: "crack", f: f.i, left: f.seg }; }
  if (f.life <= 0 && undying(G, f)) { f.risen = 1; f.life = Math.round(f.max * 0.25); yield { t: "rise", f: f.i }; }
  if (f.life <= 0) { const L = Object.keys(G.aim).filter((k) => G.aim[k].f === f.i).map(Number); for (const k of L) free(G, k); yield { t: "slay", f: f.i, L }; if (!alive(G).length) { G.over = { win: 1 }; yield { t: "win" }; } } else if (!f.rage && f.life * 2 <= f.max && (FOE[f.id].R || G.deep >= 8)) { f.rage = 1; if (FOE[f.id].R) f.k = 0; yield { t: "rage", f: f.i }; }
}
// 敵の毒。番の終わりに毒の数だけ減り、毒は半分に薄まる
function* taint(G, L, n, k, c) { const A = L.filter((f) => f?.life > 0); if (!n || !A.length || G.over) return; const v = n * mul(G); for (const f of A) f.ven += v; yield { t: "ven", L: A.map((f) => f.i), n: v, c, fx: [tag(owner(G, k), k, "毒+" + v)] }; }
const charge = (G, i, n) => { const p = G.p[i]; if (n) p.u = Math.min(need(G, i), p.u + n); };
function* wave(G, n, by, c) { for (const f of alive(G)) yield* harm(G, f, n, by, c); }
// お守りの痛み。倍率が掛かって敵ぜんぶに届く
function* zap(G, k, n, c) { if (!n || G.over) return; const v = n * mul(G); yield { t: "fx", fx: [tag(owner(G, k), k, "敵ぜんぶに" + v)], c }; yield* wave(G, v, k, c); }
const free = (G, c) => { delete G.aim[c]; delete G.bake[c]; };
// 取り返した数字が返る。因果応報は敵ぜんぶへ
function* ret(G, f, v, c) { if (G.ch.has("inga")) yield* wave(G, v, "back", c); else yield* harm(G, f, v, "back", c); }
function* up(G, k, v, c, b) { yield { t: "fx", fx: [tag(owner(G, k), k, v, b)], c }; }

// 取った札を足す。狙われた札の数字は持ち主の敵へ返る。hand: 手札から出した札で取った
function* seize(G, i, L, by) {
  const p = G.p[i], u0 = us(G), hot = L.filter((c) => G.aim[c]), good = hot.filter((c) => G.aim[c].x !== "saka"), bad = hot.filter((c) => G.aim[c].x === "saka"), to = good.length ? G.foes[G.aim[good[0]].f] : mark(G, i);
  const R = good.map((c) => [G.foes[G.aim[c].f], back(G, G.aim[c]), c]), B = bad.map((c) => [G.foes[G.aim[c].f], ache(G, G.aim[c]), c]); G.field = G.field.filter((c) => !L.includes(c)); G.chain++; p.u = Math.min(need(G, i), p.u + L.length * (G.law.ult || 1)); for (const c of hot) free(G, c); for (const c of L) delete G.bake[c]; const sin = G.sin && !G.hush ? L.filter((c) => guilty(G, c)) : [];
  const ink = {}; if (G.ch.has("utsushi")) for (const q of L) { const m = q < 48 && mkOf(u0, q); if (m) for (const x of [0, 1, 2, 3].map((k) => month(q) * 4 + k)) if (!mkOf(u0, x) && !L.includes(x) && !G.cap.includes(x) && !G.cut.includes(x) && MARK[m].ok(x)) G.tmp[x] = ink[x] = m; }
  const had = inked(u0); G.cap = [...G.cap, ...L]; const u = us(G), my = L.filter((c) => mkOf(u, c)).length, n = edge(G, G.chain, L); yield { t: "take", i, L, by, chain: G.chain, hot, n, f: to?.i, ...(Object.keys(ink).length && { ink, fx: [tag(owner(G, "utsushi"), "utsushi", "同じ月にも同じ効果")] }) };
  for (const [f, v, c] of B) { yield* wound1(G, v, c, f.i, "saka"); if (G.over) return 0; } if (sin.length) { yield* wound1(G, sin.length * G.sin.v, sin[0], G.sin.f, "sabaki"); if (G.over) return 0; }
  for (const [f, v, c] of R) { G.st.back++; if (f.wall) { f.wall--; yield { t: "crumble", f: f.i, left: f.wall }; } yield* ret(G, f, v, c); if (G.over) return 0; } if (R.length && G.ch.has("sasoi") && G.st.back >= 4 && G.st.back - R.length < 4) yield* up(G, "sasoi", "倍率+2");
  const at = to?.life > 0 ? to : mark(G, i); if (G.ch.has("dokuga")) yield* taint(G, G.ch.has("senbon") ? alive(G) : [at], num(G, "dokuga"), "dokuga", L[0]); if (G.ch.has("senbon")) yield* wave(G, n, "cut", L[0]); else yield* harm(G, at, n, "cut"); if (G.over) return 0; if (G.chain === 2 && G.ch.has("tobi")) { yield* zap(G, "tobi", num(G, "tobi"), L[0]); if (G.over) return 0; }
  if (G.chain === 3) { if (G.rel.has("sensu")) yield* mend(G, 2, "sensu", L[0]); if (G.over) return 0; } if (G.chain === 3 && G.ch.has("denko")) { lift(G, "denko", 1); yield* up(G, "denko", "倍率+1"); }
  // 札効果とお守り
  const has = (b) => L.filter((c) => bits(c, u) & b).length, step = (k) => Math.floor((had + my) / k) - Math.floor(had / k), kk = has(KASU), hits = (k, m) => m && G.ch.has(k); let more = 0;
  const w = twice(G); for (const q of L) { const m = mkOf(u, q); if (m === "rai") { yield* wave(G, 3 * w * mul(G), "rai", q); if (G.over) return 0; } if (m === "yakuso") { yield* mend(G, 2 * w, m, q); if (G.over) return 0; } if (m === "yobi" && by === "hand") { const v = extra(G, w); if (v) { more += v; yield { t: "fx", fx: [tag(i, m, `もう${v}枚めくる`)], c: q }; } } }
  if (by === "hand" && hits("kagari", has(HIKARI))) { if (extra(G, 1)) { more++; yield* up(G, "kagari", "もう1枚めくる"); } yield* zap(G, "kagari", num(G, "kagari"), L[0]); if (G.over) return 0; }
  if (hits("ochiba", kk > 1)) { yield* up(G, "ochiba", "命+" + num(G, "ochiba")); yield* mend(G, num(G, "ochiba"), "ochiba", L[0]); } if (hits("gofu", step(3))) { yield* up(G, "gofu", "命+" + step(3) * num(G, "gofu")); yield* mend(G, step(3) * num(G, "gofu"), "gofu", L[0]); } if (G.over) return 0; if (hits("awase", my > 1)) { G.st.pair++; yield* up(G, "awase", `+${num(G, "awase")}文`); }
  for (const [k, v] of [["kiba", L.filter((q) => ISC.includes(q)).length * num(G, "kiba")], ["kareki", G.ch.has("kareki") ? kk * 2 : 0], ["sumi", step(4) * num(G, "sumi")], ["dokuhai", L.includes(CUP) ? num(G, "dokuhai") : 0], ["shichu", L.filter((q) => KIND[q] === HIKARI).length * num(G, "shichu")]]) if (v && G.ch.has(k)) { yield* zap(G, k, v, L[0]); if (G.over) return 0; }
  const nh = L.filter((q) => bits(q, u) & HIKARI).length, nn = has(TANE), nt = has(TAN); if (nn && G.ch.has("ejiki")) charge(G, i, nn * num(G, "ejiki")); if (my && G.ch.has("iro")) charge(G, i, my * num(G, "iro")); if (nh && G.ch.has("amate")) { lift(G, "amate", nh); yield* up(G, "amate", "倍率+" + nh, L[0]); }
  if (L.includes(CUP) && G.rel.has("tokkuri")) { lift(G, "tokkuri", 1); yield* up(G, "tokkuri", "倍率+1", L[0]); yield* mend(G, 3, "tokkuri", L[0]); } if (G.over) return 0; if (nn && G.ch.has("nushi")) { yield* zap(G, "nushi", nn * 5 * G.cap.filter((q) => bits(q, u) & TANE).length, L[0]); if (G.over) return 0; }
  if (G.ch.has("yomi")) for (const m of new Set(L.map(month))) if ([0, 1, 2, 3].every((k) => G.cap.includes(m * 4 + k))) { yield* zap(G, "yomi", 20, L[0]); if (G.over) return 0; yield* mend(G, 4, "yomi", L[0]); if (G.over) return 0; }
  if (G.rel.has("soroban")) { const c0 = G.cnt; G.cnt += L.length; if (Math.floor(G.cnt / 10) > Math.floor(c0 / 10)) { yield* zap(G, "soroban", 10, L[0]); if (G.over) return 0; } }
  return more;
}
// 取ったせいで自分が痛い。逆の印と罪の印
function* wound1(G, d, c, f, x) { const fx = [], n = strike(G, d, fx); yield { t: "sting", d: n, c, f, x, fx }; if (!G.life) { G.over = { win: 0 }; yield { t: "fall" }; } }
// 命を減らす。身代わりとお守りの記録もここで。返すのは減った数
function strike(G, d, fx) {
  const was = G.life; G.life = Math.max(0, G.life - d); G.hurt += was - G.life; if (!G.life) { const i = on(G).find((i) => G.p[i].ch.has("migawari")); if (i !== undefined) { G.life = Math.min(20, G.max); G.p[i].ch = new Set([...G.p[i].ch].filter((k) => k !== "migawari")); tie(G); fx.push({ i, c: "migawari", v: `命${G.life}で耐えた`, gone: 1 }); } else if (G.rel.has("tsuru")) { G.life = Math.min(15, G.max); G.rel = new Set([...G.rel].filter((k) => k !== "tsuru")); fx.push({ i: on(G)[0], r: "tsuru", v: `命${G.life}で耐えた`, gone: 1 }); } }
  scar(G, fx); return d;
}
// 命が減った印。次に放つまで残る
function scar(G, fx) { if (G.st.cut) return; G.st.cut = 1; if (G.ch.has("gekirin")) fx.push(tag(owner(G, "gekirin"), "gekirin", "倍率+" + num(G, "gekirin"))); if (G.ch.has("uke")) fx.push(tag(owner(G, "uke"), "uke", `+${num(G, "uke")}文`)); }
// 1枚が場に出る。取れれば取る。2枚から選べる時は {ask} できく
function* drop(G, i, c, by, f, pick) {
  const A = catches(G, c, i, by === "hand"); if (!A.length) { G.field.push(c); G.st.lay++; yield { t: "lay", i, c, ...(G.ch.has("okifuda") && { fx: [tag(owner(G, "okifuda"), "okifuda", `+${num(G, "okifuda")}文`)] }) }; return -1; }
  let g = A.find((q) => q.includes(f)); if (!g && A.length > 1) { const w = pick ? pick(A, c) : yield { ask: "pick", i, c, h: A.flat() }; g = A.find((q) => q.includes(w)); } return yield* seize(G, i, [c, ...(g || A[0])], by);
}
// 奥義に要る札が山に足りない時。流れた札を切って山の下に足す
function* brim(G) { if (G.blind || !G.out.some((c) => c < 48)) return; G.deck.push(...shuffle(G.out.filter((c) => c < 48), G.r)); G.out = []; yield { t: "mix" }; }
function* remix(G) { if (!G.out.length) return; G.deck = shuffle(G.out.filter((c) => c < 48), G.r); G.out = []; yield { t: "mix" }; }
// 手札1枚で増えるめくりの残り。お守りと札効果を合わせて C.more 枚まで
const extra = (G, n) => { const v = Math.min(n, G.ex || 0); G.ex -= v; return v; };
// 山札を n 枚めくる
function* flip(G, i, n, pick) {
  while (n-- > 0 && !G.over) { if (!G.deck.length) { if (G.blind) return; yield* remix(G); if (!G.deck.length) return; } const c = G.deck.shift(); yield { t: "draw", i, c }; if (c >= 48) { yield* spell(G, i, c, pick); if (kaOf(c) !== "nise") n++; continue; }
    let m = -1; if (G.ch.has("kaza") && (G.tn.kaza || 0) < 2 && !catches(G, c, i, false).length) { G.tn.kaza = (G.tn.kaza || 0) + 1; yield* up(G, "kaza", "取り札に", c); m = yield* seize(G, i, [c], "deck"); } else m = yield* drop(G, i, c, "deck", null, pick); if (G.over) return; if (m >= 0) { n += m; if (G.ch.has("mekuri")) { G.st.flip++; yield* up(G, "mekuri", `+${num(G, "mekuri")}文`, c); } } else if ((G.st.nd || 0) < num(G, "nidomi") && extra(G, 1)) { G.st.nd = (G.st.nd || 0) + 1; n++; yield* up(G, "nidomi", "もう1枚めくる"); } }
}
// 手札を1枚。f: 取る場札。seal: 短冊で f の狙いを封じる。pick: 下見と打ち手が、選ぶ札をその場で答える
export function* play(G, i, c, f, seal, pick) {
  const p = G.p[i], hot = G.aim[c]; G.ex = C.more; p.hand = p.hand.filter((q) => q !== c); p.left--; yield { t: "play", i, c, f, ...(seal && { seal: 1 }) }; let n = 1, got = true;
  // 読まれた手札、狙われた手札
  if (read(G, c) && !G.hush) { const v = G.read.v, L = left(G); for (const k of L) G.aim[k].v += v; yield { t: "read", i, c, v, L }; } if (hot) { const o = G.foes[hot.f], v = back(G, hot); free(G, c); yield* ret(G, o, v, c); if (G.over) return; }
  if (c >= 48) yield* spell(G, i, c, pick);
  else if (seal) { const a = G.aim[f] || { f: hot?.f ?? 0, v: 0 }; free(G, f); if (G.ch.has("nobori")) G.cap.push(c); else G.out.push(c); G.tn.seal = 1; yield { t: "seal", i, c, to: f, f: a.f, v: a.v, ...(G.ch.has("nobori") && { fx: [tag(owner(G, "nobori"), "nobori", "取り札に")] }) }; if (G.ch.has("mino")) { yield* up(G, "mino", "命+3"); yield* mend(G, 3, "mino", c); } if (G.ch.has("shoki")) yield* zap(G, "shoki", 6, f); }
  else { const m = yield* drop(G, i, c, "hand", f, pick); got = m >= 0; if (got) { n += m; G.tn.got = (G.tn.got || 0) + 1; } }
  if (G.over) return; const X = [...(G.ch.has("ushi") && !G.tn.ushi ? ["ushi"] : []), ...(G.wave && !G.tn.nami ? ["nami"] : []), ...(!got && G.ch.has("hiroi") ? ["hiroi"] : []), ...(G.rel.has("koma") && G.turn % 2 === 0 && !G.tn.koma ? ["koma"] : [])].filter(() => extra(G, 1)); for (const k of X) { G.tn[k] = 1; n++; } if (X.length) yield { t: "fx", fx: X.map((k) => tag(owner(G, k), k, "もう1枚めくる")) };
  yield* flip(G, i, n, pick); if (!G.over) yield* cry(G, i);
}
function* cry(G, i) { const y = yaku(us(G)); if (y.sum > G.held) yield { t: "yaku", i, L: y.L, sum: y.sum }; G.held = y.sum; }
// 変わり札が効く。使えばその戦いではもう出ない
function* spell(G, i, c, pick) {
  const k = kaOf(c), q = { t: "ka", i, c, k, v: 0 }; if (k === "fuku") { lift(G, "fuku", 1); q.v = 1; } if (k === "bin") { q.v = mul(G) > 1 ? 1 : 0; if (q.v) lift(G, "bin", -1); } if (k === "akumu") { q.v = lose(G, 3); G.hurt += q.v; if (q.v) scar(G, (q.fx = [])); } const L = k === "ten" ? top(G.field.filter((x) => G.aim[x]?.x !== "saka"), 3) : []; q.v ||= L.length; yield q;
  if (k === "kusu") yield* mend(G, 6, k, c); if (k === "onibi") for (const f of alive(G)) yield* harm(G, f, Math.ceil(f.max * 0.05), k); if (k === "kaze") { const W = left(G); for (const x of W) free(G, x); yield { t: "calm", L: W, by: k }; } for (const x of L) { if (G.over) return; yield* seize(G, i, [x], "ka"); }
  if (!G.over && G.ch.has("fukubiki")) { lift(G, "fukubiki", 1); yield* up(G, "fukubiki", "倍率+1"); }
}
// 放つ。敵ぜんぶに同じだけ。残った狙いはこのあと受ける
export function* loose(G) {
  const y = score(G), { nt } = yaku(us(G)), fx = [], keep = G.rel.has("tebako") ? top(G.cap, 1) : [], koi = G.koi, L = y.L; for (const i of on(G)) { const p = G.p[i], inc = (k) => { p.g[k] = (p.g[k] || 0) + 1; if (p.g[k] < 9) fx.push(tag(i, k, `この先+${grown(p, k)}文`)); }; if (p.ch.has("kuse") && koi) inc("kuse"); if (p.ch.has("nenrin")) inc("nenrin"); if (p.ch.has("kenbun")) { const S = (p.g.kenbun ||= []), N = [...new Set(L.map((q) => (q.k.startsWith("tsuki") ? "tsuki" : q.k)))].filter((k) => !S.includes(k)); if (N.length) { p.g.kenbun = [...S, ...N]; fx.push(tag(i, "kenbun", `この先+${grown(p, "kenbun")}文`)); } } }
  const H = Object.keys(G.aim).filter((c) => G.aim[c].x === "hane" && !G.hush).map(Number), cap = G.cap; for (const c of H) G.aim[c].v *= 2; G.out.push(...cap.filter((c) => !keep.includes(c))); G.cap = keep; G.mult = 1; G.by = {}; G.koi = 0; G.st = fresh(); G.tmp = {}; G.held = yaku(us(G)).sum; G.anew = 1; for (const f of G.foes) if ("tide" in f) f.tide = 0;
  yield { t: "loose", d: y.dmg, pts: y.pts, m: y.mul, L, y, cap, fx, ...(keep.length && { keep }), ...(H.length && { H }) }; for (const p of G.p) { for (const c of p.seal) p.ch.add(c); p.seal = []; } tie(G);
  for (const k of ["kachi", ...(koi ? ["gen"] : []), ...(nt > 2 ? ["fumi"] : [])]) if (G.ch.has(k)) { yield* up(G, k, "命+" + num(G, k)); yield* mend(G, num(G, k), k); } for (const f of alive(G)) yield* harm(G, f, y.dmg, "loose"); if (!G.over) yield* close(G);
}
// こいこい1回で上がる倍率
export const rung = (G) => 1 + (G.ch.has("tenka") ? 1 : 0) + (G.rel.has("shamisen") ? 1 : 0);
// こいこい。倍率を上げて続ける。次の番から狙いが増える
export function* hold(G) {
  const y = score(G), fx = [], ups = (k, n) => { if (n && G.ch.has(k)) { lift(G, k, n); fx.push(tag(owner(G, k), k, "倍率+" + n)); } }; note(G, y); G.koi++; G.mult += rung(G); if (G.ch.has("tenka")) fx.push(tag(owner(G, "tenka"), "tenka", "倍率もう+1")); if (G.rel.has("shamisen")) fx.push(tag(on(G)[0], "shamisen", "倍率もう+1")); G.koied = 1; G.wave = G.ch.has("nami") ? 2 : 0;
  ups("abura", 1); if (G.ch.has("abura")) { const v = lose(G, 1); if (v) fx.push(tag(owner(G, "abura"), "abura", "命-" + v, 1)); } if (y.nl) ups("goraiko", num(G, "goraiko")); ups("shichi", Math.floor(y.nk / 3)); yield { t: "koi", m: mul(G), fx };
  if (G.ch.has("tsuna")) { yield* up(G, "tsuna", "命+3"); yield* mend(G, 3, "tsuna"); } if (G.ch.has("mie")) { const v = Math.ceil(y.dmg / 2); yield* up(G, "mie", "敵ぜんぶに" + v); yield* wave(G, v, "mie"); } if (!G.over) yield* zap(G, "chohatsu", num(G, "chohatsu")); if (!G.over && !G.blind && G.ch.has("ikasama")) { const k = G.deck.findIndex((c) => c < 48 && best(c) >= 5); if (k >= 0) { const [c] = G.deck.splice(k, 1), i = owner(G, "ikasama"); yield { t: "draw", i, c }; yield* up(G, "ikasama", "山札から1枚", c); yield* seize(G, i, [c], "ka"); } } if (!G.over) yield* close(G);
}
// 番の終わり。残った狙いを受ける。札は敵に奪われる
export function* close(G) {
  const by = {}, sick = G.doku; G.chain = 0;
  for (const c of Object.keys(G.aim).map(Number)) if (G.aim[c]?.x === "saka") { const f = G.foes[G.aim[c].f], v = back(G, G.aim[c]); free(G, c); G.field = G.field.filter((q) => q !== c); G.out.push(c); yield { t: "turned", f: f.i, c }; yield* ret(G, f, v, c); if (G.over) return; }
  let S = left(G); const pain = Object.fromEntries(S.map((c) => [c, ache(G, G.aim[c])])); if (S.length && G.ch.has("fudo")) { const c = S.reduce((a, b) => (pain[b] > pain[a] ? b : a)); free(G, c); S = S.filter((q) => q !== c); yield* up(G, "fudo", `狙い${pain[c]}を止めた`, c); } for (const c of S) (by[G.aim[c].f] ||= []).push(c); if (!S.length) { if (G.tn.aims) { yield { t: "safe" }; for (const f of G.foes) f.rush = 0; if (G.ch.has("sakasa") && !G.by.sakasa) { lift(G, "sakasa", 1); yield* up(G, "sakasa", "倍率+1"); } yield* zap(G, "ana", num(G, "ana")); if (G.over) return; } }
  for (const i in by) {
    const f = G.foes[i], L = by[i], A = L.map((c) => [c, G.aim[c]]), fx = [], d = strike(G, L.reduce((s, c) => s + pain[c], 0), fx), eat = L.filter((c) => !G.field.includes(c)); for (const c of L) free(G, c); G.field = G.field.filter((c) => !L.includes(c)); for (const p of G.p) p.hand = p.hand.filter((c) => !eat.includes(c)); G.out.push(...L); yield { t: "hit", f: f.i, d, L, fx }; if (!G.life) { G.over = { win: 0 }; return void (yield { t: "fall" }); } for (const [c, a] of A) if (a.x) yield* deed(G, f, a, c);
  }
  if (sick) { const fx = []; G.doku--; strike(G, sick, fx); yield { t: "venom", n: sick, left: G.doku, fx }; if (!G.life) { G.over = { win: 0 }; return void (yield { t: "fall" }); } } // この番についた毒は次の番から
  if (G.hurt) for (const i of on(G)) { const p = G.p[i]; if (p.ch.has("urami")) { p.g.urami = (p.g.urami || 0) + 1; if (p.g.urami < 9) yield { t: "fx", fx: [tag(i, "urami", `この先+${grown(p, "urami")}文`)] }; } } if (G.hurt && G.ch.has("kagami")) { yield* up(G, "kagami", "敵ぜんぶに5%"); for (const f of alive(G)) yield* harm(G, f, Math.ceil(f.max * 0.05), "kagami"); if (G.over) return; }
  if (!G.hurt) { G.st.calm = (G.st.calm || 0) + 1; if (G.ch.has("toride") && G.st.calm < 6) yield* up(G, "toride", `+${num(G, "toride")}文`); } else if (G.ch.has("hari")) { yield* zap(G, "hari", G.hurt * num(G, "hari")); if (G.over) return; }
  for (const f of alive(G)) if (f.ven) { const v = f.ven; if (!G.ch.has("numa")) f.ven = Math.floor(v / 2); yield* harm(G, f, v, "ven"); if (G.over) return; }
  if (G.ch.has("yoto")) { const v = lose(G, 1); if (v) yield* up(G, "yoto", "命-1", undefined, 1); }
  yield* zap(G, "juso", num(G, "juso")); if (!G.over) yield* open(G);
}
// 「轢」「研」「読」「罪」の技の数字
export const amount = (G) => Math.max(1, Math.round(2 * G.at));
// 印の技。残した時に起きる
const PASS = ["baka", "nuu", "maku", "hane", "saka", "tsuno"]; // 番の間だけ効く印。残しても何も起きない
function* deed(G, f, a, c) {
  const x = a.x, r = G.r, out = { t: "deed", f: f.i, x, c, v: 0 }; if (PASS.includes(x) || G.hush || f.life <= 0) return; if (G.bead) { G.bead--; return void (yield { t: "bead", x, left: G.bead }); } const eat = (k) => { out.v = Math.min(f.max - f.life, Math.round(f.max * k)); f.life += out.v; };
  if (x === "moeru") f.fire++; else if (x === "tsuma") eat(0.08); else if (x === "kuu") eat(0.06); else if (x === "kabe") { f.wall = Math.min(3, (f.wall || 0) + 1); out.v = f.wall; } else if (x === "doku") { G.doku += 2; out.v = G.doku; } else if (x === "ikioi") { out.v = amount(G); f.rush += out.v; } else if (x === "togi") { out.v = amount(G); f.edge += out.v; } else if (x === "tameru") f.wind = 1; else if (x === "shita") G.mute = 3;
  else if (x === "yure") { out.L = shuffle([...G.cap], r).slice(0, 2); G.cap = G.cap.filter((q) => !out.L.includes(q)); G.field.push(...out.L); } else if (x === "ubau") { out.L = top(G.cap, 1); G.cap = G.cap.filter((q) => !out.L.includes(q)); G.out.push(...out.L); }
  else if (x === "sui") for (const i of on(G)) { const p = G.p[i], v = Math.ceil(p.u / 2); p.u -= v; out.v += v; } else if (x === "akumu" || x === "nise") { const k = addKa([...G.deck, ...G.p.flatMap((p) => p.hand)], x, G.used || []); if (k) { (G.used ||= []).push(k); G.deck.splice(Math.floor(r() * (Math.min(G.deck.length, 10) + 1)), 0, k); out.L = [k]; } }
  else if (x === "fuu") { const L = on(G).flatMap((i) => [...G.p[i].ch].map((k) => [i, k])), q = L[Math.floor(r() * L.length)]; if (!q) return; G.p[q[0]].ch.delete(q[1]); G.p[q[0]].seal.push(q[1]); tie(G); out.C = [q[1]]; out.i = q[0]; }
  else if (x === "kawari") { const A = on(G), [p, q] = A.map((i) => G.p[i]); if (q) [p.hand, q.hand] = [q.hand, p.hand]; else { out.L = shuffle([...p.hand], r).slice(0, Math.min(3, G.deck.length)); const N = G.deck.splice(0, out.L.length); p.hand = [...p.hand.filter((k) => !out.L.includes(k)), ...N].sort((a, b) => a - b); for (const k of out.L) G.deck.splice(Math.floor(r() * (G.deck.length + 1)), 0, k); } }
  if (x === "yure" || x === "ubau") G.held = Math.min(G.held, yaku(us(G)).sum); yield out;
}
// 長い戦い。主は LATE[1] 番、ほかは LATE[0] 番を過ぎれば、数字が番ごとに LATE[2]% ずつ増える
export const LATE = [7, 10, 20], late = (G) => Math.max(0, G.turn - LATE[BOSS.includes(G.id) ? 1 : 0]);
// 番の始まり。手札と場を補い、敵が狙いを付ける
export function* open(G) {
  G.turn++; if (G.roll) G.r = G.roll(G.turn); const r = G.r, A = on(G), first = G.turn === 1, anew = first || G.anew, got = A.map(() => []), lay = [], fx = []; G.sore = G.hurt; G.hurt = 0; G.chain = 0; G.tn = {}; G.koied = 0; if (G.wave) G.wave--; if (G.half) G.half--; if (G.hush) G.hush--; if (G.mute) G.mute--; delete G.sin; delete G.read;
  const pull = function* () { if (!G.deck.length) yield* remix(G); return G.deck.shift(); }, seek = (ok) => { for (const P of [G.deck, G.out]) { const k = P.findIndex(ok); if (k >= 0) return P.splice(k, 1)[0]; } }; // 決まった札を、山札か流れた札から1枚
  const plus = A.map(() => 0); for (const [n, i] of A.entries()) { const p = G.p[i], want = (k, ok, m = 1) => { if (!anew || !p.ch.has(k)) return; let t = 0; for (; t < m; t++) { const c = seek(ok); if (c === undefined) break; p.hand.push(c); got[n].push(c); if (k !== "oni") plus[n]++; } if (t) fx.push(tag(i, k, k === "kokuin" ? "札効果の札がきた" : k === "iwato" ? "光がきた" : k === "joren" ? "盃がきた" : "鬼札がきた")); }; p.gave = 0; if (anew && p.ch.has("uchiwa") && !p.hand.some((q) => q >= 48)) { const c = addKa([...G.deck, ...G.p.flatMap((q) => q.hand)], "ten", G.used); if (c) { G.used.push(c); p.hand.push(c); got[n].push(c); plus[n]++; fx.push(tag(i, "uchiwa", "天狗札がきた")); } } want("iwato", (c) => KIND[c] === HIKARI); want("joren", (c) => c === CUP); want("oni", (c) => c === WILD); want("kokuin", (c) => !!G.mk[c], V.kokuin * (p.lv.kokuin || 1)); }
  for (let more = true; more; ) { more = false; for (const [n, i] of A.entries()) { const p = G.p[i]; if (p.hand.length >= room(G, i) + plus[n]) continue; const c = yield* pull(); if (c === undefined) break; if (c >= 48 && p.hand.some((q) => q >= 48)) { G.deck.splice(Math.floor(r() * (G.deck.length + 1)), 0, c); if (G.deck.every((q) => q >= 48)) break; more = true; continue; } p.hand.push(c); got[n].push(c); more = true; } } // 変わり札は手札に1枚まで
  const lamp = anew ? Math.max(G.law.lamp || 0, first && G.rel.has("dango") ? 2 : 0) : 0; for (let n = 0; n < lamp; n++) { const c = seek((c) => KIND[c] === HIKARI); if (c !== undefined) { G.field.push(c); lay.push(c); } }
  for (let t = 0; G.field.length < (first ? C.field : C.least) && t < 40; t++) { const c = yield* pull(); if (c === undefined) break; if (c >= 48 || (first && G.field.filter((q) => month(q) === month(c)).length > 1)) { G.deck.push(c); continue; } G.field.push(c); lay.push(c); }
  for (const i of A) { const p = G.p[i]; p.hand.sort((a, b) => a - b); p.left = Math.min(p.hand.length, plays(G, i)); const u = (G.rel.has("suzu") ? 1 : 0) + (p.ch.has("kiai") ? V.kiai * (p.lv.kiai || 1) : 0); charge(G, i, u); } G.anew = 0; for (const f of alive(G)) if ("tide" in f) f.tide++;
  yield { t: "turn", n: G.turn, got, lay, fx }; if (first) for (const [k, n] of [["obi", 1], ["iwato", 1], ["joren", 1], ["ushi", 3], ["sumizome", 1]]) if (G.ch.has(k)) { const v = lose(G, n); if (v) yield* up(G, k, "命-" + v, undefined, 1); }
  if (G.ch.has("onsen") && G.life * 2 <= G.max) { yield* up(G, "onsen", "命+" + num(G, "onsen")); yield* mend(G, num(G, "onsen"), "onsen"); } if (G.ch.has("oki") && G.sore) { yield* up(G, "oki", "命+" + num(G, "oki")); yield* mend(G, num(G, "oki"), "oki"); } if (G.over) return;
  if (first && G.ch.has("inori")) { yield* up(G, "inori", "命+" + num(G, "inori")); yield* mend(G, num(G, "inori"), "inori"); if (G.over) return; }
  if (first && G.rel.has("kuji")) { const v = Math.floor(r() * 3); if (v) lift(G, "kuji", v); yield* up(G, "kuji", ["凶 なにもなし", "吉 倍率+1", "大吉 倍率+2"][v]); }
  const dye = function* (k, m, n) { const u = us(G), L = shuffle(G.field.filter((c) => !mkOf(u, c)), r).slice(0, n), ink = {}; for (const c of L) G.tmp[c] = ink[c] = m; if (L.length) yield { t: "ink", ink, fx: [tag(owner(G, k), k, `${MARK[m].n}が${L.length}枚`)] }; }; if (first && G.rel.has("fude")) yield* dye("fude", "haku", 3); if (G.ch.has("kakushi")) yield* dye("kakushi", "rai", num(G, "kakushi"));
  yield* taint(G, alive(G), num(G, "mushi"), "mushi"); if (G.ch.has("numa")) yield* taint(G, alive(G), 3, "numa");
  yield* plan(G);
}
// こいこいで増えている狙いの枚数
export const throng = (G) => (G.law.calm ? 0 : G.koi * (C.kn + (G.ch.has("tenka") ? 1 : 0)) * (alive(G).some((f) => FOE[f.id].x === "oi") ? 2 : 1));
// 敵が狙いを付ける。多くは誰かの手札で取れる札
export const fury = (G) => (G.rel.has("nawa") ? 0 : C.kv) * G.at * (G.deep >= 7 ? C.bar : 1);
export function power(G, f, v) { return Math.max(1, Math.round((v * G.at + f.rush + f.edge) * (f.wind ? 2 : 1) * (G.rel.has("men") ? 1.2 : 1) * (G.deep >= 8 && f.rage ? 1.2 : 1) * (1 + (late(G) * LATE[2]) / 100) + (G.law.calm ? 0 : G.koi * fury(G)))); }
export function* plan(G) {
  const r = G.r, A = on(G), F0 = alive(G); G.aim = {}; for (const c of Object.keys(G.bake)) delete G.bake[c]; if (late(G) === 1) yield { t: "late" }; const why = G.rel.has("tetsu") && G.turn === 1 ? "tetsu" : G.rel.has("kane") && G.turn % 5 === 0 ? "kane" : null; if (why) { G.tn.aims = 0; return void (yield { t: "aim", by: why, aim: {} }); }
  const H = new Set(A.flatMap((i) => G.p[i].hand.filter((c) => c < 48).map(month))), pool = shuffle([...G.field], r), most = Math.max(3, G.field.length - 1), put = (c, f, v, x) => { G.aim[c] = { f: f.i, v: power(G, f, v), ...(x && !G.hush && { x }) }; };
  const take = (f, v, x) => { if (x === "tsuma" && !G.hush) { const L = shuffle(A.flatMap((i) => (G.p[i].hand.length > 1 ? G.p[i].hand.filter((c) => c < 48 && !G.aim[c]) : [])), r); if (L.length) return put(L[0], f, v, x); } if (!pool.length || Object.keys(G.aim).length >= most) return; const like = FOE[f.id].like, want = r() < C.reach, w = (c) => (H.has(month(c)) === want ? 4 : 0) + (like && KIND[c] === like ? 1 : 0) + (x === "saka" ? best(c) / 3 : 0); pool.sort((a, b) => w(b) - w(a)); const c = pool.shift(); put(c, f, v, x); };
  // 大波の番は場の札ぜんぶ
  for (const f of F0) { const F = FOE[f.id]; if (F.tide && f.tide > F.tide) { f.tide = 1; yield { t: "wave", f: f.i }; for (const c of pool.splice(0)) put(c, f, F.wave); continue; } const L = f.rage && F.R ? F.R : F.L, E = L[f.k++ % L.length]; for (const [n, v, x] of E) for (let k = 0; k < n; k++) take(f, v, x); for (; f.fire > 0; f.fire--) take(f, 4); f.wind = 0; }
  const more = throng(G) + (G.rel.has("geta") ? 2 : 0); for (let n = 0; n < more; n++) take(F0[n % F0.length], 3);
  // 月化かし。手札で合う別の月へ
  const M = [...H]; for (const c in G.aim) if (G.aim[c].x === "baka") { const L = M.filter((m) => m !== month(+c)); if (L.length) G.bake[c] = L[Math.floor(r() * L.length)]; else delete G.aim[c].x; }
  const sat = F0.find((f) => FOE[f.id].x === "yomu"), en = F0.find((f) => FOE[f.id].x === "sabaki"); if (!G.hush && sat) { const W = A.flatMap((i) => G.p[i].hand.filter((c) => c < 48).map((c) => [month(c), Math.max(0, ...catches(G, c, i, true).map((L) => [c, ...L].reduce((s, q) => s + best(q) + (G.aim[q]?.v || 0) / 2, 0)))])).sort((a, b) => b[1] - a[1]); if (W.length) G.read = { m: W[0][0], v: amount(G), f: sat.i }; } if (!G.hush && en) { const K = [KASU, TAN, TANE].filter((k) => k !== G.was); G.was = K[Math.floor(r() * K.length)]; G.sin = { k: G.was, v: Math.ceil(amount(G) / 2), f: en.i }; }
  G.tn.aims = Object.keys(G.aim).length; yield { t: "aim", aim: { ...G.aim } };
}

/* ---- 奥義 ---- */
export const need = (G, i) => ULT[kinOf(G.p[i].id)][alone(G) ? "s" : "c"] - (G.rel.has("taiko") ? 3 : 0);
export const canUlt = (G, i) => !G.over && !G.mute && !G.p[i].out && G.p[i].u >= need(G, i);
export function* ult(G, i, pick) {
  const p = G.p[i], id = kinOf(p.id), r = G.r, q = { t: "ult", i, id, fx: [] }, months = (L) => new Set(L.filter((c) => c < 48).map(month)), base = (L) => L.filter((c) => KIND[c] === KASU).length, fine = G.deck.filter((c) => c < 48 && KIND[c] > KASU).length;
  if ((id === "tengu" && G.deck.filter((c) => c < 48).length < 2) || (id === "kitsune" && fine < base(G.field)) || (id === "kubi" && fine < base(p.hand))) yield* brim(G); p.u = 0; if (id === "oni") lift(G, "@oni", 2); if (id === "kubi") lift(G, "@kubi", 1); if (G.rel.has("kozuchi")) { lift(G, "kozuchi", 1); q.fx.push(tag(i, "kozuchi", "倍率+1")); }
  if (id === "mukuro") G.half = 3; if (id === "biwa") { G.hush = 3; for (const c in G.aim) delete G.aim[c].x; delete G.sin; delete G.read; G.bake = {}; } if (id === "tanu") { q.calm = left(G); for (const c of q.calm) free(G, c); }
  if (id === "tengu") { q.new = G.deck.filter((c) => c < 48).slice(0, 2); G.deck = G.deck.filter((c) => !q.new.includes(c)); p.hand = [...p.hand, ...q.new].sort((x, y) => x - y); p.left = Math.min(p.hand.length, p.left + 2); }
  // カスと、山札のタネ・短冊・光を入れ替える。すぐ取れる月を先に選ぶ。狙いの数字は新しい札に移る
  const trade = (from, M) => { const B = shuffle(G.deck.filter((c) => c < 48 && KIND[c] > KASU), r).sort((x, y) => (M.has(month(y)) ? 10 : 0) + best(y) - (M.has(month(x)) ? 10 : 0) - best(x)), L = from.filter((c) => KIND[c] === KASU), N = []; for (const c of B) { if (N.length === L.length) break; const F = [...G.field.filter((x) => !L.includes(x)), ...N]; if (id === "kitsune" && F.filter((x) => month(x) === month(c)).length > 2) continue; N.push(c); } L.length = N.length; N.forEach((c, k) => { G.deck.splice(G.deck.indexOf(c), 1, L[k]); if (G.aim[L[k]]) { G.aim[c] = G.aim[L[k]]; free(G, L[k]); } }); q.L = L; q.N = N; };
  if (id === "kitsune") { trade(G.field, months(on(G).flatMap((j) => G.p[j].hand))); G.field = [...G.field.filter((c) => !q.L.includes(c)), ...q.N]; } if (id === "kubi") { trade(p.hand, months(G.field)); p.hand = [...p.hand.filter((c) => !q.L.includes(c)), ...q.N].sort((x, y) => x - y); }
  const u = us(G), paint = (L, f) => { q.ink = {}; L.forEach((c, k) => (G.tmp[c] = q.ink[c] = f(k))); }; if (id === "kaji") paint(on(G).flatMap((j) => G.p[j].hand).filter((c) => c < 48 && !mkOf(u, c)), () => "haku"); if (id === "nue") { const ok = (L) => shuffle(L.filter((c) => KIND[c] === KASU && !mkOf(u, c)), r); paint([...ok(G.cap), ...ok(p.hand), ...ok(G.field)].slice(0, 14), (k) => (k % 2 ? "kage" : "musubi")); }
  yield q; if (id === "hebi") for (const f of alive(G)) yield* harm(G, f, Math.ceil(f.max * 0.15), "hebi"); if (id === "kapa") { G.doku = 0; yield* mend(G, 12, "kapa"); } if (id === "biwa") yield* mend(G, 8, "biwa");
  if (id === "kumo") for (let n = 0; n < ULT.kumo.ask && G.field.length && !G.over; n++) { const H = [...G.field], c = H.length < 2 ? H[0] : pick ? pick(H.map((x) => [x]), -1) : yield { ask: "pick", i, c: -1, n, h: H }; yield* seize(G, i, [H.includes(c) ? c : H[0]], "ult"); }
  if (id === "moku") for (let n = 0; n < 3 && !G.over; n++) { const seek = () => G.deck.findIndex((d) => d < 48 && catches(G, d, i, false).length); let k = seek(); if (k < 0) { yield* brim(G); k = seek(); } if (k < 0) break; const d = G.deck.splice(k, 1)[0]; yield { t: "draw", i, c: d }; yield* drop(G, i, d, "ult", null, pick); }
  if (!G.over) { p.u = Math.min(p.u, Math.floor(need(G, i) / 3)); if (G.ch.has("kaiden")) { G.keep.kaiden = (G.keep.kaiden || 0) + 1; yield* up(G, "kaiden", "倍率+1 ずっと"); } yield* zap(G, "okuno", num(G, "okuno")); } if (!G.over) yield* cry(G, i);
}
// 手札を1枚、相棒へ。1番に1回。風呂敷があれば3回
export const canPass = (G, i) => !alone(G) && !G.over && G.p[i].gave < (G.rel.has("furoshiki") ? 3 : 1) && G.p[i].hand.length > 1 && !ready(G);
export function* pass(G, i, c) { const j = on(G).find((k) => k !== i), p = G.p[i], q = G.p[j]; p.gave++; p.hand = p.hand.filter((x) => x !== c); q.hand = [...q.hand, c].sort((a, b) => a - b); yield { t: "pass", i, c }; }
// 1人抜けた。残った人の番に作り直す。duo: 2人の時の敵の命が1人の何倍か
export function part(G, i) { const p = G.p[i]; if (p.out) return; p.out = true; G.deck.push(...p.hand.filter((c) => c < 48)); for (const c of p.hand) free(G, c); p.hand = []; p.left = 0; const j = on(G)[0]; tie(G); if (j !== undefined && !G.over) G.p[j].left = Math.min(G.p[j].hand.length, Math.max(1, G.p[j].left)); }
export function ease(G, hp, at) { for (const f of G.foes) { f.max = Math.ceil(f.max * hp); f.life = f.life > 0 ? Math.max(1, Math.ceil(f.life * hp)) : 0; } for (const c in G.aim) G.aim[c].v = Math.max(1, Math.round(G.aim[c].v * at)); G.at *= at; }

// いま続いている状態。side: 0 こちら、1 敵(f: 何体めか)。画面の印と説明に使う
export function states(G) {
  const S = [], ad = (side, x, m, v, t, o) => S.push({ side, x, m, v, t, ...o });
  if (G.doku) ad(0, "doku", "毒", G.doku, `番の終わりに命-${G.doku} 番ごとに1抜ける`); if (G.mute) ad(0, "shita", "舌", G.mute, `奥義が打てない あと${G.mute}番`); for (const i of on(G)) for (const c of G.p[i].seal) ad(0, "fuu", "封", "", `${CHARM[c].n}が効かない 放てば戻る`, { i });
  if (G.half) ad(0, "half", "城", G.half, `受ける数字が半分 あと${G.half}番`, { good: 1 }); if (G.hush) ad(0, "hush", "経", G.hush, `敵の印の技が起きない あと${G.hush}番`, { good: 1 }); if (G.bead) ad(0, "bead", "珠", G.bead, `残した印の技をあと${G.bead}回打ち消す`, { good: 1 });
  for (const f of alive(G)) { const F = FOE[f.id], o = { f: f.i }; if (f.wall) ad(1, "kabe", "壁", f.wall, `受ける痛みが半分 狙われた札を取り返せば1枚崩れる`, o); if (f.ven) ad(1, "ven", "毒", f.ven, `番の終わりに敵の命-${f.ven}${G.ch.has("numa") ? "" : " そのあと毒は半分"}`, { ...o, good: 1 }); if (f.bone) ad(1, "yoroi", "鎧", f.bone, `斬りの痛み-${f.bone}`, o); if (f.rush) ad(1, "ikioi", "轢", "+" + f.rush, `数字+${f.rush} 狙いをぜんぶ消した番に止まる`, o); if (f.edge) ad(1, "togi", "研", "+" + f.edge, `数字+${f.edge} この戦いの間つづく`, o); if (F.tide) ad(1, "mizu", "潮", `${f.tide}/${F.tide}`, f.tide >= F.tide ? "この番に放たなければ 次は大波" : `放たないまま${F.tide}番たてば大波`, o); if (f.seg) ad(1, "seg", "胴", f.seg, f.seg > 1 ? `一撃で割れる胴は1つまで あと${f.seg}つ` : "最後の胴", o); if (F.x === "oi") ad(1, "oi", "追", "", DO.oi.s, o); if (undying(G, f)) ad(1, "rise", "甦", "", "たおしても一度だけ立ち上がる", o); }
  if (G.koi && !G.law.calm) ad(1, "rage", "怒", G.koi, `こいこい${G.koi}回 狙いが${throng(G)}枚多く${G.rel.has("nawa") ? "" : ` 数字+${Math.round(G.koi * fury(G))}`}`); if (late(G)) ad(1, "late", "焦", `+${late(G) * LATE[2]}%`, `長い戦いに焦れて数字+${late(G) * LATE[2]}% 番ごとに増える`); return S;
}

/* ---- 敵の強さ ---- */
// 1人の時の数。PACE: 層ごとの並び。hp: 1組の命の合計、up: 1段ごとの伸び、at: 数字の倍率、more: 1段ごとの増え方。CHIEF: 層の主、HARD: 強敵、DUO: 2人の時、ease: 1丁ごとの手かげん
export const PACE = [{ hp: 250, up: 1.07, at: 1.45, more: 0.05 }, { hp: 1600, up: 1.06, at: 2.4, more: 0.06 }, { hp: 7200, up: 1.05, at: 3.7, more: 0.07 }], CHIEF = [{ hp: 860, at: 1.75 }, { hp: 5400, at: 2.9 }, { hp: 21000, at: 4.1 }];
export const HARD = { hp: 1.35, at: 1.2 }, DUO = { hp: [2.3, 4, 4.5], at: [1.32, 1.7, 1.8] }, HEADS = [1, 0.7, 0.56]; // HEADS: 何体組かで1体の命が合計の何割か。放つ力は全員に届くので合計は多め
