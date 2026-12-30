// 道中: 相手の並び、もらえるもの
import { CHARM, MARK, KIND, player, shuffle } from "./oni-core.js";
export const LIKE = { oni: "こい", kitsune: "光", mukuro: "守り", kumo: "罠", tengu: "月", tanu: "カス", hebi: "こい", kaji: "タネ", moku: "読み", kapa: "酒", biwa: "短冊", kubi: "酒", nue: "タネ" };
export const LEVEL = { yasashii: { n: "やさしい", hp: 0.68, sk: -0.3, me: 65 }, futsu: { n: "ふつう", hp: 1, sk: 0, me: 45 }, oni: { n: "鬼", hp: 1.25, sk: 0.15, me: 36 } };
export const STAGE = [{ hp: 8, sk: 0.5, bo: 0.4, n: 1 }, { hp: 12, sk: 0.65, bo: 0.6, n: 1 }, { hp: 18, sk: 0.8, bo: 0.8, n: 2 }, { hp: 26, sk: 0.9, bo: 0.9, n: 2 }, { hp: 36, sk: 1, bo: 1, n: 3 }, { hp: 54, sk: 1, bo: 1, n: 4 }];
export const HEAL = 8;
const keys = Object.keys(CHARM);
export function rare(r, s) { const v = r(), k3 = [0, 0.04, 0.08, 0.13, 0.18, 0.2][s], k2 = [0.25, 0.32, 0.4, 0.45, 0.5, 0.5][s]; return v < k3 ? 3 : v < k3 + k2 ? 2 : 1; }
const draw = (r, s, no, f) => { for (let n = 0; n < 60; n++) { const k = rare(r, s), L = keys.filter((c) => CHARM[c].r === k && !no.has(c) && (!f || CHARM[c].f === f)); if (L.length) return L[Math.floor(r() * L.length)]; } return keys.find((c) => !no.has(c)); };
// 1人用の相手。だたらは雷の札を2枚、選ぶ持ち味の玉藻と百目は2つ引いてレア度の高いほうを持ってくる
export function foe(id, s, lv, r) { const S = STAGE[s], ch = new Set(), one = () => draw(r, s, ch, ch.size < 2 || r() < 0.5 ? LIKE[id] : null); while (ch.size < S.n) { const L = [one(), ...(id === "kitsune" || id === "moku" ? [one()] : [])]; ch.add(L[1] && CHARM[L[1]].r > CHARM[L[0]].r ? L[1] : L[0]); } return { id, life: Math.round(S.hp * LEVEL[lv].hp), sk: Math.min(1, Math.max(0.25, S.sk + LEVEL[lv].sk)), bo: S.bo, ch: [...ch], mk: id === "kaji" ? Object.fromEntries(shuffle(Array.from({ length: 48 }, (_, c) => c), r).slice(0, 2).map((c) => [c, "rai"])) : {} }; }
export const gates = (T, r) => { const L = shuffle(Object.keys(LIKE).filter((k) => k !== T.me && !T.met.includes(k)), r), a = L[0], b = L.find((k) => LIKE[k] !== LIKE[a]); return [a, b].map((k) => foe(k, T.s, T.lv, r)); };
// 勝ちのほうび。1枚目は倒した相手のお守り。百目だけ4つ
export function charms(T, r, from = []) { const no = new Set(T.ch), out = shuffle(from.filter((c) => !no.has(c)), r).slice(0, 1); for (const c of out) no.add(c); while (out.length < (T.me === "moku" ? 4 : 3)) { const c = draw(r, T.s, no); no.add(c); out.push(c); } return out; }
export function marks(T, r) { const L = shuffle(Object.keys(MARK).filter((k) => MARK[k].r === 1 || r() < 0.25 + T.s * 0.12), r).slice(0, 3), used = new Set(Object.keys(T.mk).map(Number)); return L.map((k) => { const M = MARK[k], C = shuffle(Array.from({ length: 48 }, (_, c) => c).filter((c) => !used.has(c) && M.ok(c)), r).slice(0, M.k).sort((a, b) => a - b); for (const c of C) used.add(c); return { k, C }; }); }
export const VS = 60; // 2人対戦の命
export const redo = (me) => (me === "kitsune" ? 2 : 1); // 引き直しの回数
// CPUのお守り選び。系統を寄せる
export const choose = (ch, L, r) => { const f = (c) => ch.filter((q) => CHARM[q].f === CHARM[c].f).length * 1.5 + CHARM[c].r; return L.map((c) => [c, f(c) + r()]).sort((a, b) => b[1] - a[1])[0][0]; };
export const begin = (me, lv) => ({ me, lv, s: 0, life: LEVEL[lv].me, max: LEVEL[lv].me, ch: [], mk: {}, met: [], log: [] });
