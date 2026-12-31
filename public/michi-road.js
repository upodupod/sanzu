// 道連れの道: 分かれ道、寄り道、ごほうび、続きの保存
import { CHARM, KASU, KIND, MARK, TOP, classOf, shuffle } from "./oni-core.js";
import { LIKE, charms, early, marks, redo } from "./oni-trip.js";
import { FOE, HARD, LIFE, NO, SOLO, STEP } from "./michi-core.js";
export const ROAD = ["foe", "foe", "stop", "foe", "boss"], REST = 6; // REST: 戦いのあとに戻る命
export const LEADERS = Object.keys(LIKE);
export const STOP = {
  fire: { n: "焚き火", t: "休むか お守りを鍛えるか", c: "#ff7a1a" },
  shop: { n: "闇市", t: "命を払ってお守りを買う", c: "#b98aff" },
  event: { n: "怪しい気配", t: "何が出るかは行ってから", c: "#19e0a8" },
};
export const COST = [0, 2, 4, 7]; // 闇市の値段。レア度ごと
export const EVENT = {
  jizo: { n: "首なし地蔵", s: "道ばたの地蔵 首がない", a: [["手を合わせる", "命+10"], ["首を探してやる", "命の上限-8 極のお守りを1つずつ"]] },
  cho: { n: "丁半の鬼", s: "張るかい? と鬼が壺を振る", a: [["張る", "当たれば全員のお守り2つがLv+1 外れたら命-8"], ["見物する", "命+4"]] },
  sumi: { n: "墨入れの婆", s: "その札に墨を入れてやろう", a: [["札を差し出す", "命-5 光5枚に倍札"], ["断る", "カス4枚を山札から外す"]] },
};
export const start = (n) => ({ v: 1, step: 0, life: LIFE, max: LIFE, mk: {}, cut: [], met: [], p: Array.from({ length: n }, () => ({ id: "", ch: [], lv: {}, g: {} })), big: 0, bn: "", by: 0, rounds: 0, down: 0 });
export const alive = (T) => T.p.map((p, i) => i).filter((i) => !T.p[i].out), solo = (T) => alive(T).length < 2;
const stage = (T) => Math.min(3, ROAD.slice(0, T.step).filter((k) => k === "foe").length); // 何体目の敵か
const beast = (T, id, k, hard) => { const s = solo(T) ? SOLO : { hp: 1, at: 1 }, h = hard ? HARD : { hp: 1, at: 1 }; return { id, hard: !!hard, k, life: Math.round(STEP[k].hp * FOE[id].hp * s.hp * h.hp), at: STEP[k].at * s.at * h.at }; };
// 次の分かれ道。敵が2体か、寄り道が2つ。2つめの戦いから片方が強敵になる
export function fork(T, r) {
  const kind = ROAD[T.step], k = stage(T); if (kind === "boss") return [{ foe: beast(T, "oni", 3) }];
  if (kind === "stop") return shuffle(Object.keys(STOP), r).slice(0, 2).map((s) => ({ stop: s, ...(s === "event" && { ev: Object.keys(EVENT)[Math.floor(r() * 3)] }) }));
  const L = shuffle(Object.keys(FOE).filter((id) => id !== "oni" && !T.met.includes(id)), r); return [{ foe: beast(T, L[0], k) }, { foe: beast(T, L[1], k, k > 0) }];
}
const bagOf = (T, i, s) => { const p = T.p[i]; return { me: p.id, ch: p.ch, lv: p.lv, g: p.g, mk: T.mk, s: Math.min(5, s) }; }, shy = (T) => [...NO, ...(solo(T) ? ["nozoki"] : [])];
// ごほうび。お守りの並びと札の並びを、引き直しの分まで先に決めておく。big: 強敵
export function gifts(T, i, r, big) {
  const first = !T.p[i].ch.length, B = bagOf(T, i, stage(T) + (big ? 2 : 0)), times = 1 + redo(B.me), ch = []; for (let n = 0; n < times; n++) ch.push(charms(B, r, [], [...shy(T), ...ch.flat()]));
  return { ch, n: first ? (early(B.me) ? 2 : 3) : big ? 3 : 2, mk: !first || early(B.me) ? Array.from({ length: times }, () => inks(T, i, r)) : null, got: null };
}
const spare = (T) => shuffle(Array.from({ length: 12 }, (_, m) => [0, 1, 2, 3].map((k) => m * 4 + k).filter((c) => KIND[c] === KASU && !T.cut.includes(c) && !T.mk[c])).filter((L) => L.length > 1), Math.random);
// 札効果2つと、カス2枚の間引き
export function inks(T, i, r) { const L = marks({ me: T.p[i].id, mk: T.mk, s: stage(T) }, r).map((q) => ({ k: q.k, C: q.C.filter((c) => !T.cut.includes(c)) })).filter((q) => q.C.length), S = spare(T)[0]; return S && T.cut.length < 10 ? [...L.slice(0, 2), { k: "nuku", C: S.slice(0, 2) }] : L; }
export const wares = (T, i, r) => { const B = bagOf(T, i, 5), L = charms(B, r, [], shy(T)).sort((a, b) => CHARM[b].r - CHARM[a].r); return L.slice(0, 3); };
export const trains = (p) => p.ch.filter((c) => CHARM[c].v && (p.lv[c] || 1) < TOP); // まだ鍛えられるお守り
export const topOne = (T, i, r) => { const B = bagOf(T, i, 5); for (let n = 0; n < 60; n++) { const L = charms(B, r, [], shy(T)).filter((c) => CHARM[c].r === 3); if (L.length) return L[0]; } return Object.keys(CHARM).find((c) => CHARM[c].r === 3 && !T.p[i].ch.includes(c) && !shy(T).includes(c)); };

// 続きの保存。スマホの中に短い文字で残す。読む時は中身を確かめて、おかしな所は捨てる
export const pack = (T) => ({ v: 1, s: T.step, l: T.life, x: T.max, mk: Object.entries(T.mk).map(([c, k]) => c + k).join(" "), cut: T.cut, met: T.met, p: alive(T).map((i) => { const p = T.p[i]; return { id: p.id, ch: p.ch.map((c) => c + (p.lv[c] || 1)).join(" "), g: p.g }; }), b: [T.big, T.bn, T.by, T.rounds, T.down] });
const int = (v, a, b, d = a) => (Number.isInteger(v) ? Math.max(a, Math.min(b, v)) : d), list = (s) => (typeof s === "string" ? s.split(" ") : []);
export function revive(o, n) {
  if (!o || o.v !== 1 || !Array.isArray(o.p) || o.p.length !== n || !o.p.every((p) => p && LEADERS.includes(p.id))) return null; const T = start(n); T.step = int(o.s, 0, ROAD.length - 1); T.max = int(o.x, 20, LIFE); T.life = int(o.l, 1, T.max); if (!T.step) return null;
  for (const s of list(o.mk)) { const m = /^(\d{1,2})([a-z]+)$/.exec(s); if (m && +m[1] < 48 && Object.hasOwn(MARK, m[2])) T.mk[+m[1]] = m[2]; } T.cut = [...new Set(Array.isArray(o.cut) ? o.cut : [])].filter((c) => KIND[c] === KASU).slice(0, 12); T.met = (Array.isArray(o.met) ? o.met : []).filter((k) => Object.hasOwn(FOE, k)).slice(0, 4);
  o.p.forEach((q, i) => { const p = T.p[i]; p.id = q.id; for (const s of list(q.ch).slice(0, 60)) { const m = /^([a-z]+)([123])$/.exec(s); if (m && Object.hasOwn(CHARM, m[1]) && !NO.includes(m[1]) && !p.ch.includes(m[1])) { p.ch.push(m[1]); p.lv[m[1]] = +m[2]; } } for (const k of ["kuse", "urami", "nenrin", "brew"]) if (q.g?.[k]) p.g[k] = int(q.g[k], 0, 99); if (Array.isArray(q.g?.kenbun)) p.g.kenbun = q.g.kenbun.filter((k) => typeof k === "string" && k.length < 9).slice(0, 12); });
  const b = Array.isArray(o.b) ? o.b : []; T.big = int(b[0], 0, 99999); T.bn = String(b[1] || "").slice(0, 24); T.by = int(b[2], 0, n - 1); T.rounds = int(b[3], 0, 9999); T.down = int(b[4], 0, 9); return T;
}
export const kinOf = (T, i) => classOf(T.p[i].id);
