// 道中: 相手の並び、もらえるもの
import { CHARM, MARK, TOP, classOf, gain, shuffle } from "./oni-core.js";
export const LIKE = { oni: "酒", kitsune: "光", mukuro: "カス", kumo: "短冊", tengu: "月", tanu: "カス", hebi: "短冊", kaji: "タネ", moku: "月", kapa: "酒", biwa: "短冊", kubi: "光", nue: "タネ" }; // CPUが寄せる共通の系統
export const LEVEL = { yasashii: { n: "やさしい", hp: 0.62, sk: -0.3, me: 65 }, futsu: { n: "ふつう", hp: 1.08, sk: 0, me: 45 }, oni: { n: "鬼", hp: 1.45, sk: 0.15, me: 36 } };
export const STAGE = [{ hp: 10, sk: 0.5, bo: 0.4, n: 1, lv: 1 }, { hp: 18, sk: 0.65, bo: 0.6, n: 2, lv: 1 }, { hp: 28, sk: 0.8, bo: 0.8, n: 2, lv: 1 }, { hp: 40, sk: 0.9, bo: 0.9, n: 3, lv: 2 }, { hp: 58, sk: 1, bo: 1, n: 3, lv: 2 }, { hp: 85, sk: 1, bo: 1, n: 4, lv: 3 }]; // lv: 相手のお守りのレベル
export const HEAL = 8;
export const nth = (T) => T.s + (T.loot ? 2 : 1); // 次に戦うのは何人目か。loot: 勝って、ごほうびを選ぶところ
// 地獄。強さは「ふつう」のまま、1丁目深くなるごとに決まりが1つ足される。m: 印の1字、set: 持ち物に足すもの
export const HELL = [
  { m: "命", n: "しぶとい鬼", t: "相手の命+15%", set: { hard: 1.15 } },
  { m: "傷", n: "ふさがらぬ傷", t: "勝った後の回復 8→4", set: { heal: 4 } },
  { m: "守", n: "厚い加護", t: "相手のお守り+1つ", set: { foe: 1 } },
  { m: "身", n: "すり減った命", t: "自分の命 45→38", set: { max: 38, life: 38 } },
  { m: "墨", n: "墨入りの鬼", t: "相手の全員に札効果", set: { ink: 1 } },
  { m: "狭", n: "狭い品ぞろえ", t: "並ぶお守り-1つ", set: { less: 1 } },
  { m: "磨", n: "磨かれた加護", t: "相手のお守りのレベル+1", set: { keen: 1 } },
  { m: "倍", n: "地獄の主", t: "最後の相手の倍率+1", set: { edge: 1 } },
], DEPTH = HELL.length;
const pools = {}, keysOf = (co) => { const all = Object.keys(CHARM), q = pools[co ? 1 : 0]; return q?.n === all.length ? q.L : (pools[co ? 1 : 0] = { n: all.length, L: all.filter((c) => co || !CHARM[c].co) }).L; }; // co: 道連れだけのお守りも含める
const pick = (L, r) => L[Math.floor(r() * L.length)];
export function rare(r, s, lux, co) { const v = r(), k3 = co ? CO3[s] : lux ? 0.42 : [0, 0.04, 0.08, 0.13, 0.18, 0.2][s], k2 = [0.25, 0.32, 0.4, 0.45, 0.5, 0.5][s]; return v < k3 ? 3 : v < k3 + k2 ? 2 : 1; }
const CO3 = [0.1, 0.18, 0.24, 0.3, 0.3, 0.3]; // 道連れで極が並ぶ割合。段ごと
const draw = (L, r, s, lux, co) => { for (let n = 0; n < 40 && L.length; n++) { const k = rare(r, s, lux, co), M = L.filter((c) => CHARM[c].r === k); if (M.length) return pick(M, r); } return pick(L, r); };
// その人に出る専用。異形はどのクラスでも。彫り師の専用は札効果を持っている人だけ
const common = (c) => !CHARM[c].k;
export const only = (T) => { const k = classOf(T.me), ink = k === "hori" || Object.keys(T.mk || {}).length > 0; return (c) => { const q = CHARM[c].k; return !!q && (q === k || (k === "igyo" && (q !== "hori" || ink))); }; };
export const early = (me) => classOf(me) === "hori"; // 1局目から札効果をもらえるか
export const take = (T) => (T.ch.length > (T.gem || 0) || early(T.me) ? 2 : 3) + (T.more || 0); // 最初は3つ、そのあとは2つもらう。彫り師は最初も2つで、代わりに札効果がつく
// もらえるお守りの並び。専用3つと共通2つ。3回に1回ほど、そのうち1つがレベルのないお守りになる
// 育てられるお守りを持っていれば、1つは必ず並ぶ。from: 倒した相手のお守り(1人用だけ)。not: 引き直しの前に並んだもの
export const RARE = 0.35;
// T.co: 道連れの並び。専用2つと共通3つ。T.top: 極を必ず1つ混ぜる
export function charms(T, r, from = [], not = []) {
  const keys = keysOf(T.co), own_ = T.co ? 2 : 3, have = new Set(T.ch), lv = T.lv || {}, no = new Set(not), full = (c) => have.has(c) && (!CHARM[c].v || (lv[c] || 1) >= TOP), mine = only(T), out = [], n = (T.me === "moku" && !T.co ? 6 : 5) + (T.more || 0) - (T.less || 0);
  const put = (c) => { if (c) { no.add(c); out.push(c); } return !!c; }, one = (ok) => put(draw(keys.filter((c) => !no.has(c) && !full(c) && ok(c)), r, T.s, T.lux, T.co)), grow = (ok) => (c) => !!CHARM[c].v && ok(c);
  put(pick(from.filter((c) => !full(c) && !no.has(c)), r)); if (T.top) put(pick(keys.filter((c) => CHARM[c].r === 3 && !no.has(c) && !full(c) && (mine(c) || common(c))), r)); else if (r() < (T.co ? 0.5 : RARE)) { const own = r() < 0.65; one((c) => !CHARM[c].v && (own ? mine(c) : common(c))); }
  if (!out.some((c) => have.has(c))) put(pick(T.ch.filter((c) => !full(c) && !no.has(c)), r));
  while (out.length < n && ((out.filter(mine).length < own_ && one(grow(mine))) || one(grow(common)) || one(grow(mine)) || one(() => true))); return shuffle(out, r);
}
// 1人用の相手。専用と好きな系統を混ぜて持つ。彫り師は札効果つき、玉藻と百目は2つ引いてレア度の高いほうを持ってくる
const INK = { kaji: "rai", biwa: "yakuso" }, BRAND = ["rai", "yakuso", "haku"]; // BRAND: 地獄でほかのリーダーが持つ札効果
export function foe(id, s, lv, r, T = {}) { // T: 今日の決まりと地獄の決まり(相手のお守りの数とレベル、命、札効果)
  const keys = keysOf(0), S = STAGE[s], N = S.n + (T.foe || 0), ch = new Set(), mine = only({ me: id }), get = (ok) => draw(keys.filter((c) => !ch.has(c) && ok(c)), r, s), one = () => get(r() < 0.5 ? mine : ch.size < 2 || r() < 0.5 ? (c) => CHARM[c].f === LIKE[id] : common) || get(common); while (ch.size < N) { const L = [one(), ...(id === "kitsune" || id === "moku" ? [one()] : [])]; ch.add(L[1] && CHARM[L[1]].r > CHARM[L[0]].r ? L[1] : L[0]); }
  return { id, life: Math.round(S.hp * LEVEL[lv].hp * (T.cut || 1) * (T.hard || 1)), sk: Math.min(1, Math.max(0.25, S.sk + LEVEL[lv].sk)), bo: S.bo, ch: [...ch], lv: Object.fromEntries([...ch].filter((c) => CHARM[c].v).map((c) => [c, Math.min(TOP, S.lv + (T.keen || 0))])), mk: INK[id] || T.ink ? Object.fromEntries(shuffle(Array.from({ length: 48 }, (_, c) => c), r).slice(0, (INK[id] ? 3 : 1) + s).map((c) => [c, INK[id] || BRAND[(s + c) % BRAND.length]])) : {} };
}
export const gates = (T, r) => { const L = shuffle(Object.keys(LIKE).filter((k) => k !== T.me && !T.met.includes(k)), r), a = L[0], b = L.find((k) => classOf(k) !== classOf(a)) || L[1]; return [a, b].map((k) => foe(k, T.s, T.lvl, r, T)); };
// 札効果の3択。彫り師は札がいつも1枚多い
export function marks(T, r) { const L = shuffle(Object.keys(MARK).filter((k) => MARK[k].r === 1 || r() < 0.25 + T.s * 0.12), r).slice(0, 3), used = new Set(Object.keys(T.mk).map(Number)); return L.map((k) => { const M = MARK[k], C = shuffle(Array.from({ length: 48 }, (_, c) => c).filter((c) => !used.has(c) && M.ok(c)), r).slice(0, M.k + (classOf(T.me) === "hori" ? 1 : 0)).sort((a, b) => a - b); for (const c of C) used.add(c); return { k, C }; }).filter((q) => q.C.length); }
export const redo = (me) => (me === "kitsune" ? 2 : 1); // 引き直しの回数
// CPUのお守り選び。持っているものを育てるか、レベルのないものを取るか。way は測る時に癖を変えるため
export function choose(T, L, r, n = take(T), way = {}) { const { up = 1.2, key = 1.5, wide = 0 } = way, f = (c) => CHARM[c].r + (!CHARM[c].v ? key : T.ch.includes(c) ? up : wide) + r() * 2; return [...L].map((c) => [c, f(c)]).sort((a, b) => b[1] - a[1]).slice(0, n).map((x) => x[0]); }
export const begin = (me, lvl, deep = 0) => Object.assign({ me, lvl, s: 0, life: LEVEL[lvl].me, max: LEVEL[lvl].me, ch: [], lv: {}, g: {}, mk: {}, met: [], log: [] }, deep && { deep }, ...HELL.slice(0, deep).map((h) => h.set));
// もらったお守りを持ち物に入れる。レベルが上がるものは上げる
export function pocket(T, L) { const p = { ch: new Set(T.ch), lv: T.lv, g: T.g }; for (const c of L) gain(p, c); T.ch = [...p.ch]; }
