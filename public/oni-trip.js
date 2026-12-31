// 道中: 相手の並び、もらえるもの
import { CHARM, MARK, classOf, shuffle } from "./oni-core.js";
export const LIKE = { oni: "酒", kitsune: "光", mukuro: "カス", kumo: "短冊", tengu: "月", tanu: "カス", hebi: "短冊", kaji: "タネ", moku: "月", kapa: "酒", biwa: "短冊", kubi: "光", nue: "タネ" }; // CPUが寄せる共通の系統
export const LEVEL = { yasashii: { n: "やさしい", hp: 0.68, sk: -0.3, me: 65 }, futsu: { n: "ふつう", hp: 1, sk: 0, me: 45 }, oni: { n: "鬼", hp: 1.25, sk: 0.15, me: 36 } };
export const STAGE = [{ hp: 8, sk: 0.5, bo: 0.4, n: 1 }, { hp: 12, sk: 0.65, bo: 0.6, n: 1 }, { hp: 20, sk: 0.8, bo: 0.8, n: 2 }, { hp: 30, sk: 0.9, bo: 0.9, n: 2 }, { hp: 43, sk: 1, bo: 1, n: 3 }, { hp: 66, sk: 1, bo: 1, n: 4 }];
export const HEAL = 8;
const keys = Object.keys(CHARM);
export function rare(r, s) { const v = r(), k3 = [0, 0.04, 0.08, 0.13, 0.18, 0.2][s], k2 = [0.25, 0.32, 0.4, 0.45, 0.5, 0.5][s]; return v < k3 ? 3 : v < k3 + k2 ? 2 : 1; }
const draw = (r, s, no, ok) => { const P = keys.filter((c) => !no.has(c) && ok(c)); for (let n = 0; n < 60 && P.length; n++) { const k = rare(r, s), L = P.filter((c) => CHARM[c].r === k); if (L.length) return L[Math.floor(r() * L.length)]; } return P[0]; };
// その人に出る専用。異形はどのクラスでも。彫り師の専用は札効果を持っている人だけ
const common = (c) => !CHARM[c].k, only = (T) => { const k = classOf(T.me), ink = k === "hori" || Object.keys(T.mk || {}).length > 0; return (c) => { const q = CHARM[c].k; return q && (q === k || (k === "igyo" && (q !== "hori" || ink))); }; };
export const early = (me) => classOf(me) === "hori"; // 1局目から札効果をもらえるか
// 1人用の相手。専用と好きな系統を混ぜて持つ。彫り師は札効果つき、玉藻と百目は2つ引いてレア度の高いほうを持ってくる
const INK = { kaji: "rai", biwa: "yakuso" };
export function foe(id, s, lv, r) {
  const S = STAGE[s], ch = new Set(), mine = only({ me: id }), one = () => draw(r, s, ch, r() < 0.5 ? mine : ch.size < 2 || r() < 0.5 ? (c) => CHARM[c].f === LIKE[id] : common) || draw(r, s, ch, common); while (ch.size < S.n) { const L = [one(), ...(id === "kitsune" || id === "moku" ? [one()] : [])]; ch.add(L[1] && CHARM[L[1]].r > CHARM[L[0]].r ? L[1] : L[0]); }
  return { id, life: Math.round(S.hp * LEVEL[lv].hp), sk: Math.min(1, Math.max(0.25, S.sk + LEVEL[lv].sk)), bo: S.bo, ch: [...ch], mk: INK[id] ? Object.fromEntries(shuffle(Array.from({ length: 48 }, (_, c) => c), r).slice(0, 2 + (s >> 1)).map((c) => [c, INK[id]])) : {} };
}
export const gates = (T, r) => { const L = shuffle(Object.keys(LIKE).filter((k) => k !== T.me && !T.met.includes(k)), r), a = L[0], b = L.find((k) => classOf(k) !== classOf(a)) || L[1]; return [a, b].map((k) => foe(k, T.s, T.lv, r)); };
// 3つの中身。倒した相手のお守りが1つ(1人用だけ)、専用が1つ、残りは共通。百目は共通がもう1つ
export function charms(T, r, from = []) { const no = new Set(T.ch), out = [], put = (c) => { if (c) { no.add(c); out.push(c); } return c; }, one = (ok) => put(draw(r, T.s, no, ok)); put(shuffle(from.filter((c) => !no.has(c)), r)[0]); one(only(T)); while (out.length < (T.me === "moku" ? 4 : 3) && (one(common) || one(only(T)) || one(() => true))); return out; }
// first: 彫り師の1局目。札は1枚だけ
export function marks(T, r, first) { const L = shuffle(Object.keys(MARK).filter((k) => MARK[k].r === 1 || r() < 0.25 + T.s * 0.12), r).slice(0, 3), used = new Set(Object.keys(T.mk).map(Number)); return L.map((k) => { const M = MARK[k], C = shuffle(Array.from({ length: 48 }, (_, c) => c).filter((c) => !used.has(c) && M.ok(c)), r).slice(0, first ? 1 : M.k + (T.ch?.includes("kasane") ? 1 : 0)).sort((a, b) => a - b); for (const c of C) used.add(c); return { k, C }; }); }
export const VS = 60; // 2人対戦の命
export const redo = (me) => (me === "kitsune" ? 2 : 1); // 引き直しの回数
// CPUのお守り選び。系統を寄せる
export const choose = (ch, L, r) => { const f = (c) => ch.filter((q) => CHARM[q].f === CHARM[c].f).length * 1.5 + CHARM[c].r; return L.map((c) => [c, f(c) + r()]).sort((a, b) => b[1] - a[1])[0][0]; };
export const begin = (me, lv) => ({ me, lv, s: 0, life: LEVEL[lv].me, max: LEVEL[lv].me, ch: [], mk: {}, met: [], log: [] });
