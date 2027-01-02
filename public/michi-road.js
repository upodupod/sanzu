// 道連れの道: 地図、寄り道、ごほうび、続きの保存
import { CHARM, KASU, KIND, MARK, TOP, classOf, shuffle } from "./oni-core.js";
import { LIKE, charms, early, marks } from "./oni-trip.js";
import { BOSS, CHIEF, DEEPS, DUO, FLOOR, FOE, HARD, HEADS, LIFE, NO, PACE, RELIC, ULT, kaOf } from "./michi-core.js";
import { KA, addKa } from "./michi-gear.js";
import { EVENT, happen } from "./michi-event.js";
import { law, valid } from "./michi-day.js";
export { EVENT };
const REST = 6, NAP = 0.3; // REST: 戦いのあとに戻る命、NAP: 焚き火で2人とも休んだ時に戻る割合
export const rest = (T) => (T.deep >= 3 ? REST / 2 : REST) + (law(T.day).heal || 0) + (T.rel.includes("neko") ? 8 : 0);
export const LEADERS = Object.keys(LIKE);
// 地図のマス。m: 印の1字
export const NODE = {
  foe: { n: "敵", m: "戦", t: "勝てばお守り2つ", c: "#ee1230" }, hard: { n: "強敵", m: "強", t: "命も数字も多い 勝てば秘宝と札効果もつく", c: "#ff3b52" }, boss: { n: "層の主", m: "主", t: "討てば秘宝を選んで次の層へ 命も戻る", c: "#ffd21f" },
  fire: { n: "焚き火", m: "火", t: "休んで命を戻すか お守りを鍛える", c: "#ff7a1a" }, shop: { n: "闇市", m: "市", t: "命を払ってお守りか秘宝を買う", c: "#b98aff" }, event: { n: "怪しい気配", m: "？", t: "何が出るかは行ってから", c: "#19e0a8" }, chest: { n: "宝箱", m: "宝", t: "秘宝を1つもらえる", c: "#ffd21f" },
};
// マスの一言。ごほうびと主の先は層で変わる
export const word = (k, fl) => (k === "foe" && fl ? "勝てばお守り1つ" : k === "boss" && fl === FLOORS - 1 ? "討てば三途を踏破" : NODE[k].t);
export const COST = [0, 2, 4, 7], COSTR = [0, 6, 9, 12]; // 闇市の値段。レア度ごと。COSTR: 秘宝
// deep: 地獄の何丁目か。0 は入口。day: 今日の道連れの日付。0 はふつうの旅
export const start = (n, deep = 0, day = 0, D = law(day)) => ({ v: 3, deep, day, fl: 0, step: 0, trail: [], map: null, met: [], life: D.life || LIFE, max: D.life || LIFE, mk: {}, cut: [], rel: [], mix: [...(deep >= 2 ? ["akumu", "akumu"] : []), ...(D.mix || [])].reduce((L, k) => (addKa(L, k), L), [48]), soft: 0, p: Array.from({ length: n }, () => ({ id: "", ch: [], lv: {}, g: {}, u: 0 })), big: 0, bn: "", rounds: 0, down: 0 });
export const alive = (T) => T.p.map((p, i) => i).filter((i) => !T.p[i].out), solo = (T) => alive(T).length < 2;

/* ---- 地図 ---- */
// 層ごとに1枚。毎回ちがう形。道が下から上へ、枝分かれと合流をくり返しながら登る。線どうしは交わらない
// マス: x 横の位置(0から4)、k 種類、id 敵、ev 出来事、to 上の段の何番目へ行けるか
export const WIDE = 5, LAST = 8, FLOORS = FLOOR.length; const MID = 4, MOST = 4; // LAST: 主の段、MID: 宝の段、MOST: 1段のマスの数。主の手前は道が1つに集まる焚き火
export const far = (T, s = T.step) => T.fl * (LAST + 1) + s, TOTAL = FLOORS * (LAST + 1); // 旅の始めから数えて何段目か
export const place = (n) => `${FLOOR[Math.min(FLOORS - 1, Math.floor(n / (LAST + 1)))].no}の層 ${(n % (LAST + 1)) + 1}段目`;
const stage = (s) => Math.min(3, Math.floor(s / 7)), pickOf = (L, r) => L[Math.floor(r() * L.length)];
function weave(r) {
  const G = Array.from({ length: LAST }, () => new Map()); let first = -1;
  for (let n = 0; n < 5; n++) { let c = Math.floor(r() * WIDE); if (n === 1 && c === first) c = (c + 2) % WIDE; if (!n) first = c; for (let s = 0; ; s++) { if (!G[s].has(c)) G[s].set(c, new Set()); if (s === LAST - 1) break; const q = pickOf([c - 1, c, c + 1].filter((q) => q >= 0 && q < WIDE && !(q !== c && G[s].get(q)?.has(c))), r); G[s].get(c).add(q); c = q; } }
  const M = G.map((R) => [...R.keys()].sort((a, b) => a - b).map((x) => ({ x, to: [...R.get(x)] }))); for (let s = 0; s < LAST - 2; s++) for (const q of M[s]) q.to = q.to.map((x) => M[s + 1].findIndex((o) => o.x === x)).sort((a, b) => a - b); for (const q of M[LAST - 2]) q.to = [0]; M[LAST - 1] = [{ x: 2, to: [0] }]; M.push([{ x: 2, to: [] }]); return M; // 主の手前の焚き火は1つ。どの道もここへ集まる
}
const LOT = [["foe", 42], ["event", 27], ["hard", 16], ["fire", 11], ["shop", 9]], ONCE = ["hard", "fire", "shop"], BY = [["hard", 3], ["shop", 2], ["event", 1]]; // 重み。ONCE: 続けては置かない、BY: 分かれ道で宝箱の向かいに置くもの
function kinds(M, r, deep, D, fl, old) {
  const lot = LOT.map(([k, w]) => [k, D.lot?.[k] ?? (k === "hard" && deep ? w * 2 : w)]); if (D.lot?.chest) lot.push(["chest", D.lot.chest]);
  M.forEach((R, s) => { for (const q of R) q.up = s ? M[s - 1].filter((o) => o.to.some((i) => M[s][i] === q)) : []; });
  M.forEach((R, s) => { for (const q of R) { if (!s) q.k = "foe"; else if (s === LAST) q.k = "boss"; else if (s === LAST - 1) q.k = "fire"; else { const mates = new Set(q.up.flatMap((o) => o.to.map((i) => M[s][i].k))); if (s === MID && !mates.has("chest")) { q.k = "chest"; continue; } const ok = (s === MID ? BY.filter(([k]) => D.lot?.[k] !== 0) : lot).filter(([k]) => (s > 1 || fl || !["hard", "fire"].includes(k)) && !(k === "fire" && s > LAST - 3) && !(ONCE.includes(k) && q.up.some((o) => o.k === k)) && !(k !== "foe" && mates.has(k))); let v = r() * ok.reduce((a, [, w]) => a + w, 0); q.k = ok.find(([, w]) => (v -= w) < 0)?.[0] || "foe"; } } });
  if (D.all) M.forEach((R) => R.forEach((q) => q.k === "foe" && (q.k = "hard")));
  // 下の道でなるべく会っていない敵と出来事を置く
  const far = (q, L, f) => { const seen = new Map(L.map((k) => [k, old.includes(k) ? -1 : -2])); q.up.forEach((o) => o.met.forEach((s, k) => seen.has(k) && seen.set(k, Math.max(seen.get(k), s)))); const m = Math.min(...seen.values()); return f(L.filter((k) => seen.get(k) === m)); }, F = FLOOR[fl].foe, chief = pickOf(FLOOR[fl].boss, r), E = Object.keys(EVENT);
  M.forEach((R, s) => { for (const q of R) { q.met = new Map(); for (const o of q.up) o.met.forEach((v, k) => q.met.set(k, Math.max(v, q.met.get(k) ?? -1))); const L = R.filter((o) => o !== q); if (q.k === "foe" || q.k === "hard") q.id = far(q, F, (A) => { const no = (B) => B.filter((k) => !L.some((o) => o.id === k)); return pickOf(no(A), r) || pickOf(no(F), r); }); if (q.k === "boss") q.id = chief; if (q.k === "event") q.ev = far(q, E, (A) => pickOf(A, r)); if (q.id || q.ev) q.met.set(q.id || q.ev, s); } });
}
// どの道を通っても、主の前の戦いが2回から5回、途中で寄り道に出会えるものだけを使う
function fair(M, deep, D) {
  const lo = [], hi = []; for (let s = LAST; s >= 0; s--) M[s].forEach((q, i) => { const f = q.id && s < LAST ? 1 : 0, A = q.to.map((j) => [lo[s + 1][j], hi[s + 1][j]]); (lo[s] ||= [])[i] = f + (A.length ? Math.min(...A.map((a) => a[0])) : 0); (hi[s] ||= [])[i] = f + (A.length ? Math.max(...A.map((a) => a[1])) : 0); }); const n = (k) => M.slice(1, LAST - 1).flat().filter((q) => q.k === k).length;
  return Math.min(...lo[0]) >= 2 && Math.max(...hi[0]) <= 5 && n("fire") >= 1 && n("hard") >= (deep ? 4 : 2) && n("shop") >= (D.lot ? 0 : 1) && n("event") >= 3 && M.slice(0, LAST - 1).every((R) => R.length > 1 && R.length <= MOST);
}
// old: 前の層までに会った出来事。まだ会っていないものを先に出す
export function chart(r, deep = 0, D = {}, fl = 0, old = []) { let M; for (let t = 0; t < 900; t++) { M = weave(r); kinds(M, r, deep, D, fl, old); if (fair(M, deep, D)) break; } return M.map((R) => R.map(({ x, k, id, ev, to }) => ({ x, k, ...(id && { id }), ...(ev && { ev }), to }))); }
// いま進めるマスの番号
// 次の層へ。地図が新しくなり、命の上限が増えて、減った命も戻る
export const MORE = 15;
export function descend(T, r) { const was = T.life; T.max += MORE; T.met = [...new Set([...T.met, ...T.trail.map((v, s) => T.map[s][v].ev).filter(Boolean)])]; T.fl++; T.step = 0; T.trail = []; T.map = chart(r, T.deep, law(T.day), T.fl, T.met); T.life = Math.min(T.max, T.life + Math.round((T.max - T.life) / (T.deep >= 3 ? 2 : 1)) + (T.rel.includes("neko") ? 8 : 0)); return T.life - was; }
// 中身も先の道も同じマスか。通行手形で並んで見える宝箱など。2人の指が割れても同じとみなす
export const twins = (T, a, b) => { const L = T.map[T.step], [p, q] = [L[a], L[b]]; return !!p && !!q && p.k === q.k && !p.id && !p.ev && !q.ev && p.to.join() === q.to.join(); };
export const ways = (T) => { const L = T.map[T.step].map((_, i) => i); return !T.step || T.rel.includes("tegata") ? L : T.map[T.step - 1][T.trail.at(-1)].to; };
// 4丁目からの強敵が連れてくる妖怪。同じマスならいつも同じ
const twin = (id, s) => { const L = Object.keys(FOE).filter((k) => !BOSS.includes(k) && FOE[k].x !== FOE[id].x); return L[(Object.keys(FOE).indexOf(id) * 3 + s) % L.length]; };
// マスにいる敵の組。段が上がるほど強い。2人なら命が多い。L: 1体ずつの命
const five = (n) => Math.max(5, Math.round(n / 5) * 5);
export function beast(T, s, q) {
  const W = PACE[T.fl], F = FOE[q.id], P = s === LAST ? CHIEF[T.fl] : { hp: W.hp * W.up ** s, at: W.at + W.more * s }, two = !solo(T), hard = q.k === "hard", D = { hp: 1, at: 1, ...law(T.day) }, hp = P.hp * F.hp * (two ? DUO.hp[T.fl] : 1) * (hard ? HARD.hp : 1) * D.hp * (T.deep >= 6 ? 1.15 : 1) * (1 - (T.soft || 0)), L = Array.from({ length: F.heads }, () => ({ id: q.id, life: five(hp * HEADS[F.heads - 1]) }));
  if (hard && T.deep >= 4) { if (L.length > 2) L.pop(); L.push({ id: twin(q.id, s), life: five(hp * 0.45) }); }
  return { id: q.id, hard, L, at: P.at * (two ? DUO.at[T.fl] : 1) * (hard ? HARD.at : 1) * D.at };
}
// 今日の決まりで始めから持っている物。r(k): k 番目の物を引く乱数
export function boon(T, r) { const D = law(T.day); for (let n = 0; n < (D.rel || 0); n++) hold(T, relics(T, r(n), 1)[0]); if (D.gem) for (const i of alive(T)) { const c = topOne(T, i, r(10 + i)); T.p[i].ch.push(c); if (CHARM[c].v) T.p[i].lv[c] = 1; } }
// 焚き火で1人が休んだ時に戻る命
export const nap = (T) => Math.round((T.max * (T.deep >= 5 ? NAP / 1.5 : NAP) * (T.rel.includes("yakuro") ? 1.5 : 1)) / (solo(T) ? 1 : 2));

/* ---- ごほうび ---- */
const bagOf = (T, i, s, top) => { const p = T.p[i]; return { top, me: p.id, ch: p.ch, lv: p.lv, g: p.g, mk: T.mk, s: Math.min(5, s), co: 1 }; };
// お守りの並びと札の並びを、引き直しの分まで先に決めておく。札効果と極は強敵と主から。一の層はふつうの敵でもお守り2つ
export function gifts(T, i, r) {
  const first = !T.down, big = !!T.foe?.hard || BOSS.includes(T.foe?.id), B = bagOf(T, i, stage(far(T)), !first && big), ch = []; for (let n = 0; n < 2; n++) ch.push(charms(B, r, [], [...NO, ...ch.flat()]));
  const rich = !T.fl || big, mk = (first ? early(B.me) : big) ? [0, 1].map(() => inks(T, i, r)).filter((L) => L.length) : [];
  return { ch, n: (first ? (early(B.me) ? 2 : 3) : rich ? 2 : 1) + (!first && T.rel.includes("kama") ? 1 : 0), mk: mk.length ? mk : null, got: null };
}
const spare = (T, r = Math.random) => shuffle(Array.from({ length: 12 }, (_, m) => [0, 1, 2, 3].map((k) => m * 4 + k).filter((c) => KIND[c] === KASU && !T.cut.includes(c) && !T.mk[c])).filter((L) => L.length > 1), r);
// 札効果2つと、カス2枚の間引き。2人の時は2人とも選ぶので、札が1枚ずつ少ない。夜泣き硯があれば札が1枚多い。空いた札が減ってきたら並の札効果の上から塗りかえる(o: その枚数)
export function inks(T, i, r) {
  const more = (k, C) => { const L = T.rel.includes("suzuri") ? shuffle(Array.from({ length: 48 }, (_, c) => c).filter((c) => !T.mk[c] && !C.includes(c) && !T.cut.includes(c) && MARK[k].ok(c)), r).slice(0, 1) : []; return [...C, ...L].sort((a, b) => a - b); };
  const bare = 48 - new Set([...Object.keys(T.mk).map(Number), ...T.cut]).size, mk = bare > 14 ? T.mk : Object.fromEntries(Object.entries(T.mk).filter(([, k]) => MARK[k].r > 1));
  const L = marks({ me: T.p[i].id, mk, s: stage(far(T)) }, r).map((q) => ({ k: q.k, C: q.C.filter((c) => !T.cut.includes(c) && T.mk[c] !== q.k).slice(0, solo(T) ? 9 : Math.max(1, q.C.length - 1)) })).filter((q) => q.C.length).map((q) => { const C = more(q.k, q.C), o = C.filter((c) => T.mk[c]).length; return { k: q.k, C, ...(o && { o }) }; }), S = spare(T, r)[0]; return S && T.cut.length < 10 ? [...L.slice(0, 2), { k: "nuku", C: S.slice(0, 2) }] : L;
}
export const wares = (T, i, r) => charms(bagOf(T, i, 5), r, [], NO).sort((a, b) => CHARM[b].r - CHARM[a].r).slice(0, 3);
export const trains = (p) => p.ch.filter((c) => CHARM[c].v && (p.lv[c] || 1) < TOP); // まだ鍛えられるお守り
export const topOne = (T, i, r) => { const B = bagOf(T, i, 5); for (let n = 0; n < 60; n++) { const L = charms(B, r, [], NO).filter((c) => CHARM[c].r === 3); if (L.length) return L[0]; } return Object.keys(CHARM).find((c) => CHARM[c].r === 3 && !T.p[i].ch.includes(c) && !NO.includes(c)); };
// 秘宝の並び。後の段ほど珍しいものが出やすい。best: 並を出さない。層の主のごほうび
export function relics(T, r, n, best) {
  const pool = Object.keys(RELIC).filter((k) => !T.rel.includes(k) && !(RELIC[k].two && solo(T))), out = [], s = stage(far(T)); while (out.length < n && pool.length) { const v = r(), k = v < (best ? 0.34 : 0.12) + s * 0.08 ? 3 : best || v < 0.5 + s * 0.08 ? 2 : 1, L = pool.filter((q) => RELIC[q].r === k), q = (L.length ? L : pool)[Math.floor(r() * (L.length || pool.length))]; pool.splice(pool.indexOf(q), 1); out.push(q); } return out;
}
// 出来事を起こす。文と結果を返す
const TOOL = { charm: (T, i, r, n) => (n === 3 ? topOne(T, i, r) : rareOne(T, i, r, n)), spare: (T, r) => spare(T, r)[0]?.slice(0, 2), relic: (T, r) => { const k = relics(T, r, 1)[0]; if (k) hold(T, k); return k; } };
const rareOne = (T, i, r, n) => { const B = bagOf(T, i, 4); for (let t = 0; t < 60; t++) { const L = charms(B, r, [], NO).filter((c) => CHARM[c].r === n); if (L.length) return L[0]; } return null; };
export const occur = (T, L, r, who) => happen(T, L, r, TOOL, who);
export function hold(T, k) { if (!RELIC[k] || T.rel.includes(k)) return; T.rel.push(k); if (k === "sake") { T.max += 15; T.life += 15; } }

/* ---- 続きの保存 ---- */
// スマホの中に短い文字で残す。読む時は中身を確かめて、おかしな所は捨てる
export const pack = (T) => ({ v: 3, e: T.deep, ...(T.day && { y: T.day }), f: T.fl, o: [...T.met], s: T.step, a: [...T.trail], m: T.map, l: T.life, x: T.max, r: [...T.rel], w: T.mix.map(kaOf).join(" "), d: T.soft, mk: Object.entries(T.mk).map(([c, k]) => c + k).join(" "), cut: [...T.cut], p: alive(T).map((i) => { const p = T.p[i]; return { id: p.id, ch: p.ch.map((c) => c + (p.lv[c] || 1)).join(" "), g: Object.fromEntries(Object.entries(p.g).filter(([, v]) => v)), u: p.u }; }), b: [T.big, T.bn, T.rounds, T.down] });
const int = (v, a, b, d = a) => (Number.isInteger(v) ? Math.max(a, Math.min(b, v)) : d), list = (s) => (typeof s === "string" ? s.split(" ") : []);
// 地図の形を確かめる。1つでもおかしければ使わない
function sound(M, fl) {
  if (!Array.isArray(M) || M.length !== LAST + 1) return null; const out = []; for (let s = 0; s <= LAST; s++) { const R = M[s], n = Array.isArray(M[s + 1]) ? M[s + 1].length : 0; if (!Array.isArray(R) || !R.length || R.length > WIDE) return null; const L = []; for (const q of R) { if (!q || (s === LAST ? q.k !== "boss" : !["foe", "hard", "fire", "shop", "event", "chest"].includes(q.k))) return null; const foe = ["foe", "hard", "boss"].includes(q.k); if (foe && (!Object.hasOwn(FOE, q.id) || !(s === LAST ? FLOOR[fl].boss : FLOOR[fl].foe).includes(q.id))) return null; if (q.k === "event" && !Object.hasOwn(EVENT, q.ev)) return null; const to = Array.isArray(q.to) ? [...new Set(q.to)].filter((k) => Number.isInteger(k) && k >= 0 && k < n) : []; if (s < LAST && !to.length) return null; L.push({ x: int(q.x, 0, WIDE - 1), k: q.k, ...(foe && { id: q.id }), ...(q.k === "event" && { ev: q.ev }), to }); } out.push(L); } return out;
}
export function revive(o, n) {
  if (!o || o.v !== 3 || !Array.isArray(o.p) || o.p.length !== n || !o.p.every((p) => p && LEADERS.includes(p.id))) return null; const day = valid(o.y) ? o.y : 0, T = start(n, day ? 0 : int(o.e, 0, DEEPS, 0), day); T.fl = int(o.f, 0, FLOORS - 1); T.met = (Array.isArray(o.o) ? o.o : []).filter((k) => typeof k === "string" && Object.hasOwn(EVENT, k)).slice(0, 30); T.map = sound(o.m, T.fl); T.step = int(o.s, 0, LAST); if (!T.map || !Array.isArray(o.a) || o.a.length !== T.step || !o.a.every((k, s) => Number.isInteger(k) && T.map[s][k])) return null; T.trail = [...o.a]; T.rel = [...new Set(Array.isArray(o.r) ? o.r : [])].filter((k) => typeof k === "string" && Object.hasOwn(RELIC, k)); T.max = int(o.x, 20, LIFE + 120); T.life = int(o.l, 1, T.max); if (typeof o.w === "string") { T.mix = []; for (const k of list(o.w)) if (Object.hasOwn(KA, k)) addKa(T.mix, k); } T.soft = o.d === 0.3 ? 0.3 : 0;
  for (const s of list(o.mk)) { const m = /^(\d{1,2})([a-z]+)$/.exec(s); if (m && +m[1] < 48 && Object.hasOwn(MARK, m[2])) T.mk[+m[1]] = m[2]; } T.cut = [...new Set(Array.isArray(o.cut) ? o.cut : [])].filter((c) => KIND[c] === KASU).slice(0, 12);
  o.p.forEach((q, i) => { const p = T.p[i]; p.id = q.id; p.u = int(q.u, 0, 30); for (const s of list(q.ch).slice(0, 60)) { const m = /^([a-z]+)([123])$/.exec(s); if (m && Object.hasOwn(CHARM, m[1]) && !NO.includes(m[1]) && !p.ch.includes(m[1])) { p.ch.push(m[1]); p.lv[m[1]] = +m[2]; } } for (const k of ["kuse", "urami", "nenrin", "brew"]) if (q.g?.[k]) p.g[k] = int(q.g[k], 0, 99); if (Array.isArray(q.g?.kenbun)) p.g.kenbun = q.g.kenbun.filter((k) => typeof k === "string" && k.length < 9).slice(0, 12); });
  const b = Array.isArray(o.b) ? o.b : []; T.big = int(b[0], 0, 99999); T.bn = String(b[1] || "").slice(0, 24); T.rounds = int(b[2], 0, 9999); T.down = int(b[3], 0, TOTAL); return T;
}
export const kinOf = (T, i) => classOf(T.p[i].id), ultOf = (id) => ULT[id.split(":")[0]];
