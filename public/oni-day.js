// 今日の6人抜き: 日付から同じ相手、同じお守り、同じ山札を作る。その日はだれが遊んでも同じ条件
import { CHARM } from "./oni-core.js";
import { LEVEL, LIKE, begin, marks, only } from "./oni-trip.js";
// 今日の決まり。n: 看板に出す言葉、set: 始まりの持ち物に足すもの
export const RULE = {
  bai: { n: "倍率2から始まる", set: { lead: 1 } }, // 自分も相手も
  mitsu: { n: "お守りがどちらも1つ多い", set: { more: 1, foe: 1 } },
  han: { n: "命がどちらも半分", set: { cut: 0.5 } },
  kiwa: { n: "極のお守りが出やすい", set: { lux: 1 } },
  sumi: { n: "最初から札効果つき12枚", set: { seal: 12 } }, // 名前を ink にしない。地獄の「相手の全員に札効果」と混ざる
  semi: { n: "命20から 勝つたび20回復", set: { hp: 20, heal: 20 } },
  gem: { n: "最初から極のお守りを1つ", set: { gem: 1 } },
  tsuyo: { n: "相手のお守りが2つ多い", set: { foe: 2, heal: 14 } },
};
export const today = (d = new Date()) => d.getFullYear() * 1e4 + (d.getMonth() + 1) * 100 + d.getDate();
export const dice = (...k) => { let a = 2166136261; for (const x of k) a = Math.imul(a ^ x, 16777619) ^ (a >>> 13); return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
// 日付の番号。決まりは8日、リーダーは13日でひと回り。同じ組み合わせは104日に1回
const count = (d) => Math.round(Date.UTC(Math.floor(d / 1e4), (Math.floor(d / 100) % 100) - 1, d % 100) / 864e5);
export const daily = (d) => { const n = count(d), ids = Object.keys(LIKE), ks = Object.keys(RULE); return { d, me: ids[(n * 5) % ids.length], k: ks[(n * 3) % ks.length], date: `${Math.floor(d / 100) % 100}/${d % 100}` }; };
export function open(d) {
  const q = daily(d), R = RULE[q.k].set, T = Object.assign(begin(q.me, "futsu"), { day: d, rule: q.k }, R), r = dice(d, 99); T.max = Math.round(LEVEL.futsu.me * (R.cut || 1)); T.life = R.hp || T.max;
  if (R.gem) { const mine = only(T), L = Object.keys(CHARM).filter((c) => CHARM[c].r === 3 && !CHARM[c].co && (!CHARM[c].k || mine(c))); T.ch.push(L[Math.floor(r() * L.length)]); if (CHARM[T.ch[0]].v) T.lv[T.ch[0]] = 1; }
  for (let n = R.seal || 0; n > 0; ) { const m = marks(T, r)[0]; for (const c of m.C.slice(0, n)) { T.mk[c] = m.k; n--; } }
  return T;
}
// 送る言葉。勝った数を●で見せる
export const brag = (T, n, deals, url) => `鬼札 今日の6人抜き ${daily(T.day).date}\n${RULE[T.rule].n}\n${"●".repeat(n)}${"○".repeat(6 - n)} ${n === 6 ? `全員抜き ${deals}局` : `${n}人抜き`}\n${url}`;
