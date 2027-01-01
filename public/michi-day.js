// 今日の道連れ: 日付から同じ地図、同じ敵、同じごほうび、同じ山札を作る。その日だけの決まりが1つ付く
import { DAY, FLOOR } from "./michi-gear.js";
import { dice, today } from "./oni-day.js";
export { dice, today };

const KEYS = Object.keys(DAY), count = (d) => Date.UTC(Math.floor(d / 1e4), (Math.floor(d / 100) % 100) - 1, d % 100) / 864e5; // 日付の通し番号
export const valid = (d) => { if (!Number.isInteger(d) || d < 2e7 || d > 21e6) return false; const t = new Date(count(d) * 864e5); return t.getUTCMonth() + 1 === Math.floor(d / 100) % 100 && t.getUTCDate() === d % 100; };
// 世界のどこかで「今日」の日付か。サーバーの時計と国の時差があるので前後1日まで
export const near = (d, now = Date.now()) => valid(d) && Math.abs(count(d) + 0.5 - now / 864e5) < 1.2;
// 決まりは10日でひと回り
export const law = (d) => (d ? DAY[KEYS[(count(d) * 3) % KEYS.length]] : {});
export const label = (d) => `${Math.floor(d / 100) % 100}/${d % 100}`;
export const rule = (d) => { const D = law(d); return `<li><i>${D.m}</i><span><b>${D.n}</b>${D.t}</span></li>`; };

/* ---- このスマホの記録 ---- */
// d: 日付、solo と duo: その日の最高、all: 踏破した日の数、last: 最後に踏破した日
const ROW = 9, KEY = "sanzu-michi-day", int = (v, b) => (Number.isInteger(v) ? Math.max(0, Math.min(b, v)) : 0), one = (o) => o && { won: !!o.won, step: int(o.step, ROW * FLOOR.length - 1), rounds: int(o.rounds, 9999) };
const held = () => { let o = null; try { o = JSON.parse(localStorage.getItem(KEY)); } catch {} return o && typeof o === "object" ? o : {}; };
export function record(d = today()) {
  const o = held(), r = { d, all: int(o.all, 99999), last: int(o.last, 21e6) }; if (o.d === d) for (const k of ["solo", "duo"]) if (o[k]) r[k] = one(o[k]); return r;
}
// 踏破が一番上。踏破どうしは番の少なさ、途中どうしは登った段でくらべる
const beats = (a, b) => !b || (a.won !== b.won ? a.won : a.won ? a.rounds < b.rounds : a.step > b.step);
// 旅の結果を残す。その日の最高なら true。日付をまたいで終わった旅は、新しい日の記録があれば消さない
export function note(q) { const late = int(held().d, 21e6) > q.day, r = record(late ? held().d : q.day), k = q.who.length > 1 ? "duo" : "solo", e = one(q), top = !late && beats(e, r[k]); if (top) r[k] = e; if (e.won && r.last !== q.day) { r.last = q.day; r.all++; } try { localStorage.setItem(KEY, JSON.stringify(r)); } catch {} return top; }
export const best = (e) => (e.won ? `踏破 ${e.rounds}番` : `${FLOOR[Math.floor(e.step / ROW)].no}の層 ${(e.step % ROW) + 1}段目まで`);
// 送る言葉。登った段を層ごとに●で見せる。ROW: 1つの層の段の数
export const brag = (q, url) => { const D = law(q.day), all = ROW * FLOOR.length, n = q.won ? all : q.step; return `道連れ 今日の旅 ${label(q.day)}\n${D.n} ${D.t}\n${FLOOR.map((_, f) => "●".repeat(Math.max(0, Math.min(ROW, n - f * ROW))).padEnd(ROW, "○")).join("\n")}\n${q.who.length > 1 ? "2人" : "1人"} ${best(q)}\n${url}`; };
