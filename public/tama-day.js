// 今日の魂撃ち: 日付から同じリーダー、同じ場所、同じ異変、同じ相手3人、同じ顔ぶれを作る。異変は1戦目から最後まで続く
import { CLASS, ODD, STAGES } from "./tama-core.js";
import { dice, today } from "./oni-day.js";
import { label, near } from "./michi-day.js";
export { label, near, today };

export const GOAL = 7, WIT = [0, 1, 1, 1]; // 先に7点。相手は「ふつう」が3人。勝つまでの戦の少なさを競う
const at = (L, n) => L[((n % L.length) + L.length) % L.length], count = (d) => Math.round(Date.UTC(Math.floor(d / 1e4), (Math.floor(d / 100) % 100) - 1, d % 100) / 864e5);
// c: リーダー、foes: 相手3人、stage: 場所、odd: 異変、seed: 運の種
export function daily(d) {
  const n = count(d), r = dice(d, 41), K = Object.keys(CLASS), c = at(K, n * 6 + 2), L = K.filter((k) => k !== c), foes = Array.from({ length: 3 }, () => L.splice(Math.floor(r() * L.length), 1)[0]);
  const odd = at(Object.keys(ODD), n * 5 + 3), S = Object.keys(STAGES).filter((k) => k !== odd); // 鬼灯だらけの日に、鬼灯の場所は選ばない
  return { d, c, foes, stage: at(S, n * 3 + 1), odd, seed: Math.floor(r() * 4294967296) };
}

/* ---- このスマホの記録 ---- */
// d: 日付、won と n: 勝った時の戦の数(少ないほど上)、sc: 負けた時の点、all: 勝った日の数、last: 最後に勝った日
const KEY = "sanzu-tama-day", int = (v, b) => (Number.isInteger(v) ? Math.max(0, Math.min(b, v)) : 0), held = () => { let o = null; try { o = JSON.parse(localStorage.getItem(KEY)); } catch {} return o && typeof o === "object" ? o : {}; };
export function record(d = today()) { const o = held(), r = { d, all: int(o.all, 99999), last: int(o.last, 21e6) }; return o.d === d ? { ...r, won: !!o.won, n: int(o.n, 999), sc: int(o.sc, 99), tries: int(o.tries, 9999) } : { ...r, won: false, n: 0, sc: -1, tries: 0 }; }
// 結果を残す。その日の最高なら true
export function note({ d, won, n, sc }) {
  const late = int(held().d, 21e6) > d; if (late) return false; const r = record(d), up = won ? !r.won || n < r.n : !r.won && sc > r.sc, top = up && (won || sc > 0); if (up) Object.assign(r, { won, n, sc }); r.tries++;
  if (won && r.last !== d) { r.last = d; r.all++; } try { localStorage.setItem(KEY, JSON.stringify(r)); } catch {} return top;
}
// 部屋のボタンに出す一言。まだなら今日のリーダーと異変、遊んだあとは記録
export const hint = (d = today()) => { const r = record(d), q = daily(d); return `${label(d)} ${r.tries ? best(r) : `${CLASS[q.c].name} ${ODD[q.odd][0]}`}`; };
export const best = (r) => (r.won ? `${r.n}戦で勝利` : `${Math.max(0, r.sc)}点`);
