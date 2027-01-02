// 道連れ・山札組の戦いの決まり。画面も通信も持たない。サーバーと画面と模擬戦が同じものを使う
// 山札・手札・場は1人1つ。取り札と役と命と守りは2人で1つ。札は1枚ずつ番号(u)を持ち、中身は G.C[u]
import { BLUE, CUP, HIKARI, ISC, KASU, KIND, RED, TAN, TANE, month, nameOf, shuffle } from "./oni-core.js";
import { FOE, FX, ULT, YAKU } from "./kumi-gear.js";
export { BOSS, CHARM, DO, FOE, FOES, FX, GIFT, RELIC, ULT, YAKU } from "./kumi-gear.js";

// hand 手札、field 始めの場、room 場に置ける数、plays 1番に出す枚数 [1人の時, 2人の時]、slash 1回取るごとの斬り、reach 狙いが取れる札に付く割合
export const C = { hand: 5, field: 6, room: 8, plays: [3, 2], slash: 2, reach: 0.85, own: 0.68 };
export const LIFE = 60, BASE = 100, SPAN = 300; // 札の番号は BASE + 席×SPAN から
const MOON = 28, MAKU = 8;

/* ---- 札 ---- */
// 札1枚の中身。c 絵柄、x 札効果、i 持ち主、m いまの月、b この戦いで増えた種類、k この戦いで増えた斬り、v 積み刀の伸び
const born = (c, x, i) => ({ c, x: x || "", i, m: month(c), b: 0, k: 0, v: 0 });
export const bitsOf = (k) => (k.x === "nise" ? 0 : KIND[k.c] | (FX[k.x]?.bit || 0) | k.b);
export const wtOf = (k) => (k.x === "nijo" ? 2 : 1);
export const titleOf = (k) => (k.x === "nise" ? "偽札" : nameOf(k.c));
const RANK = { 8: 9, 4: 4, 2: 4, 1: 1 };
// 札のよさ。自動で選ぶ時と、山札の並べかえに使う
export const goodOf = (k) => (k.x === "nise" ? -9 : RANK[KIND[k.c]] + (ISC.includes(k.c) || k.c === CUP || RED.includes(k.c) || BLUE.includes(k.c) ? 2 : 0) + (k.x ? FX[k.x].r * 3 : 0));
const fits = (a, b) => a.x !== "nise" && b.x !== "nise" && (a.x === "oni" || b.x === "oni" || a.m === b.m);

/* ---- 様子 ---- */
export const on = (G) => G.p.map((_, i) => i).filter((i) => !G.p[i].out), duo = (G) => on(G).length > 1, mateOf = (G, i) => on(G).find((k) => k !== i) ?? -1;
export const alive = (G) => G.foes.filter((f) => f.life > 0);
export const mark = (G, i) => { const t = G.foes[G.p[i]?.to]; return t?.life > 0 ? t : alive(G)[0]; };
const has = (G, i, k) => G.p[i].ch.includes(k), any = (G, k) => on(G).some((i) => has(G, i, k));
export const need = (G, i) => ULT[G.p[i].id].c - (G.rel.includes("taiko") ? 4 : 0);
export const handOf = (G, i) => C.hand + (has(G, i, "futokoro") ? 1 : 0) - (has(G, i, "hayagake") ? 1 : 0) + (G.rel.includes("tawara") ? 1 : 0) + (G.plus?.hand || 0);
export const playsOf = (G, i) => C.plays[duo(G) ? 1 : 0] + (has(G, i, "hayagake") ? 1 : 0) + (G.rel.includes("koma") && G.turn % 2 === 0 ? 1 : 0) + (G.plus?.plays || 0);
export const gives = (G) => (G.rel.includes("furoshiki") ? 3 : 1);
export const sewn = (G, u) => G.aim[u]?.x === "nuu" && !G.played && !G.hush;
// 札 u を場 s に出した時に取れる組。同じ月が3枚そろっていれば全部、そうでなければ1枚ずつ
export function catches(G, i, u, s = i) { const k = G.C[u], L = G.p[s].field.filter((f) => fits(k, G.C[f]) && !sewn(G, f)); return L.length > 2 && k.x !== "oni" ? [L] : L.map((f) => [f]); }
// 助太刀。相棒の場の札を取る。札効果の付いた札なら何度でも、お守りと秘宝は1番に1回ずつ
const HELP = ["suke", "nasa"];
export const canAid = (G, i, u) => mateOf(G, i) >= 0 && (HELP.includes(G.C[u]?.x) || G.p[i].aid < (has(G, i, "tasuki") ? 1 : 0) + (G.rel.includes("nawa") ? 1 : 0));
export const canPlay = (G, i) => !G.over && !G.p[i].out && G.p[i].left > 0 && G.p[i].hand.length > 0;
// 早手は枚数が尽きても出せる
export const playable = (G, i, u) => !G.over && !G.p[i].out && G.p[i].hand.includes(u) && (G.p[i].left > 0 || G.C[u].x === "haya");
export const spent = (G) => on(G).every((i) => G.p[i].end || !(G.p[i].left > 0 && G.p[i].hand.length));
export const canPass = (G, i) => duo(G) && !G.over && G.p[i].gave < gives(G) && G.p[i].hand.length > 0;
export const canUlt = (G, i) => !G.over && !G.p[i].out && G.p[i].u >= need(G, i);

/* ---- 数字 ---- */
// 狙い1つがいま痛い数
export const ache = (G, a) => { let v = a.v + (G.foes[a.f]?.edge || 0); if (G.rel.includes("kabuto") && G.turn < 3) v /= 2; if (G.hush) v /= 2; return Math.ceil(v); };
// 番の終わりに受ける数。守りを引く前と後
export const due = (G) => Object.values(G.aim).reduce((n, a) => n + (G.foes[a.f].life > 0 ? ache(G, a) : 0), 0);
export const left = (G) => Math.max(0, due(G) - G.ward);
const toFoe = (f, n) => (f.wall > 0 ? Math.ceil(n / 2) : n);
const count = (G, b) => G.cap.reduce((n, u) => n + (bitsOf(G.C[u]) & b ? wtOf(G.C[u]) : 0), 0);
// 札の組 L を取った時に起きること。画面の下見と本番が同じ計算を使う
export function calc(G, i, L, by, aid) {
  const p = G.p[i], K = L.map((u) => G.C[u]), o = { cut: C.slash + G.edge + (has(G, i, "toishi") ? 2 : 0), all: 0, ven: 0, ward: 0, heal: 0, hurt: 0, back: [], flips: 0, draws: 0, u: 0, fx: [] }, cap = [...G.cap, ...L.filter((u) => !G.cap.includes(u))], note = (k, v) => o.fx.push({ k, v });
  let calm = false, twin = false, mamo = false; const shields = [];
  for (const u of L) { const a = G.aim[u]; if (a && G.foes[a.f].life > 0) o.back.push({ f: a.f, n: ache(G, a) }); }
  K.forEach((k) => {
    const F = FX[k.x]; if (k.k) o.cut += k.k; if (!F || F.bad) return; const n = F.v;
    if (k.x === "kiri" || k.x === "kiri2") o.cut += n; else if (k.x === "tsumi") o.cut += n + k.v; else if (k.x === "chi") { o.cut += n; o.hurt += 3; }
    else if (k.x === "koou") o.cut += n * cap.filter((u) => month(G.C[u].c) === month(k.c)).length; else if (k.x === "mure") o.cut += n * cap.filter((u) => bitsOf(G.C[u]) & KASU).length; else if (k.x === "tate") { o.cut += G.ward; shields.push(k); }
    else if (k.x === "rai" || k.x === "moe") o.all += n; else if (k.x === "hoshi") o.all += n * cap.filter((u) => bitsOf(G.C[u]) & HIKARI).length; else if (k.x === "nasa") { if (!aid) return; o.all += n; }
    else if (k.x === "doku") o.ven += n; else if (k.x === "doku2") twin = true; else if (k.x === "mamo") o.ward += n; else if (k.x === "hagane") { mamo = true; calm = true; } else if (k.x === "kusu") o.heal += n; else if (k.x === "yobi") o.flips++; else if (k.x === "hiki") o.draws++; else if (k.x === "tama") o.u += n; else return;
    note(k.x);
  });
  const num = (b) => K.filter((k) => bitsOf(k) & b).length, t = (k, v) => (has(G, i, k) && v ? (note(k), true) : false);
  if (t("ejiki", num(TANE))) o.cut += 6 * num(TANE); if (t("fumi", num(TAN))) o.ward += 4 * num(TAN); if (t("goko", num(HIKARI))) o.all += 8 * num(HIKARI); if (t("kareki", K.length > 1 && K.every((k) => KIND[k.c] === KASU))) o.all += 2; if (t("mekuri", by === "deck")) o.cut += 5; if (has(G, i, "dokuga")) o.ven++;
  if (mamo) o.ward += G.ward; if (calm) o.cut = 0; if (p.rage) { o.cut *= 3; o.all *= 3; o.back.forEach((b) => (b.n *= 3)); } o.twin = twin; o.wide = has(G, i, "senbon"); if (o.wide && alive(G).length === 1) o.cut = Math.ceil(o.cut * 1.5); return o;
}
// 下見。敵ごとに減る分と、残った狙い
export function foresee(G, i, L, by, aid) { const o = calc(G, i, L, by, aid), H = G.foes.map(() => 0), hit = (f, n) => { if (f?.life > 0) H[f.i] += toFoe(f, n); }, t = mark(G, i); for (const b of o.back) hit(G.foes[b.f], b.n); if (o.wide) alive(G).forEach((f) => hit(f, o.cut)); else hit(t, o.cut); if (o.all) alive(G).forEach((f) => hit(f, o.all)); return { H, ...o, due: Math.max(0, due(G) - o.back.reduce((n, b) => n + b.n, 0) - G.ward - o.ward) }; }

/* ---- 役 ---- */
const pickLow = (G, L, n) => { let m = 0; return [...L].sort((a, b) => keyOf(G, a) - keyOf(G, b)).filter((u) => m < n && (m += wtOf(G.C[u]))); };
const keyOf = (G, u) => { const k = G.C[u], b = bitsOf(k); return (ISC.includes(k.c) || k.c === CUP || RED.includes(k.c) || BLUE.includes(k.c) ? 20 : 0) + (b & HIKARI ? 30 : 0) + (b & (b - 1) ? 5 : 0); };
export const kasuNeed = (G) => (any(G, "chiri") ? 5 : 6), sankoNeed = (G) => (any(G, "amate") ? 2 : 3), zoroNeed = (G) => (any(G, "shiki") ? 3 : 4);
// 役ごとの進み具合 [いま, 要る数, その札]
export function progress(G) {
  const cap = G.cap, one = (L) => { const A = L.map((c) => cap.find((u) => G.C[u].c === c)).filter((u) => u !== undefined); return [A.length, L.length, A]; }, of = (b, n) => [count(G, b), n, cap.filter((u) => bitsOf(G.C[u]) & b)], M = {}; for (const u of cap) (M[month(G.C[u].c)] ||= []).push(u); const Z = Object.values(M).sort((a, b) => b.length - a.length)[0] || [];
  return { sanko: of(HIKARI, sankoNeed(G)), isc: one(ISC), aka: one(RED), ao: one(BLUE), tsuki: one([MOON, CUP]), hana: one([MAKU, CUP]), tane: of(TANE, 4), tan: of(TAN, 4), zoro: [Z.length, zoroNeed(G), Z], kasu: of(KASU, kasuNeed(G)) };
}
function found(G) { const P = progress(G); for (const y in YAKU) { const [n, m, L] = P[y]; if (n >= m) return { y, L: ["sanko", "tane", "tan", "kasu"].includes(y) ? pickLow(G, L, m) : L.slice(0, m) }; } return null; }
// 技の数字。m: 倍
export const might = (G, y, m = 1) => { const Y = YAKU[y]; let v = Y.v + (y === "kasu" ? G.dust : 0) + (["aka", "tan"].includes(y) && any(G, "obi") ? 10 : 0); if (y === "sanko" && any(G, "amate")) v = (v * 2) / 3; if (["tsuki", "hana"].includes(y) && G.rel.includes("tokkuri")) v *= 2; return Math.round(v * m); };
export const wordOf = (G, y, m = 1) => ((m > 1 && YAKU[y].t2) || YAKU[y].t).replace("#", might(G, y, m));

/* ---- 起きること ---- */
function* harm(G, f, n, by) { if (!f || f.life <= 0 || n <= 0) return; n = by === "ven" ? n : toFoe(f, n); f.life = Math.max(0, f.life - n); G.sum += n; yield { t: "harm", f: f.i, n, by }; if (f.life <= 0) yield* slay(G, f); }
function* slay(G, f) { for (const u in G.aim) if (G.aim[u].f === f.i) drop(G, +u); yield { t: "slay", f: f.i }; if (!alive(G).length) { G.over = { win: true }; yield { t: "win" }; } }
function* sweep(G, n, by) { for (const f of alive(G)) yield* harm(G, f, n, by); }
function drop(G, u) { const k = G.C[u]; if (k) k.m = month(k.c); delete G.aim[u]; }
function* heal(G, n) { const v = Math.min(G.max - G.life, n); if (v > 0) { G.life += v; yield { t: "heal", n: v }; } }
function* guard(G, n) { if (n > 0) { G.ward += n; yield { t: "ward", n }; } }
// 自分から払う命。これで尽きることはない
function* pay(G, n) { const v = Math.min(G.life - 1, n); if (v > 0) { G.life -= v; yield { t: "pay", n: v }; } }
const toss = (G, L) => { for (const u of L) { const k = G.C[u]; k.m = month(k.c); G.p[k.i].disc.push(u); } };
// 山札から1枚。尽きたら使い終わった札を混ぜ直す。それもなければ自分の取り札も
function* pull(G, i) {
  const p = G.p[i]; if (!p.deck.length) { if (!p.disc.length) { const L = G.cap.filter((u) => G.C[u].i === i); G.cap = G.cap.filter((u) => !L.includes(u)); p.disc.push(...L); } if (!p.disc.length) return; p.deck = shuffle(p.disc, G.r); p.disc = []; yield { t: "mix", i }; } return p.deck.shift();
}
function* fill(G, i, n) { const got = []; while (got.length < n) { const u = yield* pull(G, i); if (u === undefined) break; G.p[i].hand.push(u); got.push(u); } return got; }
function* lay(G, i, u) { const F = G.p[i].field; F.push(u); yield { t: "lay", i, c: u }; if (F.length > C.room) { const o = F.find((q) => !G.aim[q] && q !== u && G.C[q].x !== "okibi") ?? F.find((q) => !G.aim[q] && q !== u); if (o !== undefined) { F.splice(F.indexOf(o), 1); toss(G, [o]); yield { t: "wash", i, c: o }; } } }
function* flip(G, i) {
  const u = yield* pull(G, i); if (u === undefined || G.over) return; yield { t: "draw", i, c: u }; const A = catches(G, i, u); if (!A.length) return void (yield* lay(G, i, u));
  const w = (L) => L.reduce((n, f) => n + (G.aim[f] ? 20 + ache(G, G.aim[f]) : 0) + goodOf(G.C[f]), 0); yield* take(G, i, [u, ...A.sort((a, b) => w(b) - w(a))[0]], i, "deck"); return true;
}
function* take(G, i, L, s, by, aid) {
  const p = G.p[i], o = calc(G, i, L, by, aid); for (const q of G.p) q.field = q.field.filter((u) => !L.includes(u)); G.cap.push(...L); p.u = Math.min(need(G, i), p.u + L.length + o.u); G.cnt += L.length;
  const aims = L.filter((u) => G.aim[u]).map((u) => G.aim[u]); for (const a of aims) { const f = G.foes[a.f]; if (f.wall > 0) f.wall--; } for (const u of L) drop(G, u); yield { t: "take", i, L, s, by, ...(aid && { aid: 1 }), fx: o.fx };
  for (const u of L) { const k = G.C[u]; if (k.x === "tsumi") k.v += FX.tsumi.v; if (k.x === "utsu") { const n = G.n[k.i]++; G.C[n] = { ...born(k.c, "", k.i), x: "utsu" }; G.p[k.i].disc.push(n); yield { t: "copy", i: k.i, c: n, k: G.C[n] }; } }
  if (o.hurt) yield* pay(G, o.hurt); if (o.ward) yield* guard(G, o.ward); if (o.heal) yield* heal(G, o.heal);
  for (const b of o.back) { yield* harm(G, G.foes[b.f], b.n, "back"); if (G.over) return; }
  if (o.cut) { if (o.wide) yield* sweep(G, o.cut, "cut"); else yield* harm(G, mark(G, i), o.cut, "cut"); if (G.over) return; }
  if (o.all) { yield* sweep(G, o.all, "all"); if (G.over) return; }
  if (o.ven) { const f = mark(G, i); if (f) { f.ven += o.ven; yield { t: "ven", f: f.i, n: o.ven }; } } if (o.twin) for (const f of alive(G)) if (f.ven) { const n = f.ven; f.ven *= 2; yield { t: "ven", f: f.i, n }; }
  const ash = L.filter((u) => G.C[u].x === "moe"); if (ash.length) { G.cap = G.cap.filter((u) => !ash.includes(u)); G.gone.push(...ash); yield { t: "ash", L: ash }; }
  if (G.rel.includes("soroban")) while (G.cnt >= 10) { G.cnt -= 10; yield { t: "gear", k: "soroban" }; yield* sweep(G, 10, "all"); if (G.over) return; }
  yield* settle(G, i); if (G.over) return; if (o.draws) { const got = yield* fill(G, i, o.draws); if (got.length) yield { t: "get", i, L: got }; } for (let n = 0; n < o.flips && !G.over; n++) yield* flip(G, i);
}
// できた役を片づける。役の札は使い終わり、技がその場で出る
function* settle(G, i) {
  for (let q = found(G); q && !G.over; q = found(G)) {
    const kan = q.L.some((u) => G.C[u].x === "kan") ? 2 : 1; G.cap = G.cap.filter((u) => !q.L.includes(u)); G.made[q.y] = (G.made[q.y] || 0) + 1; yield { t: "yaku", i, y: q.y, L: q.L }; toss(G, q.L);
    if (!YAKU[q.y].big) { yield* skill(G, i, q.y, kan); continue; }
    if (G.bet && G.turn > G.bet.at) { const b = G.bet, m = b.m; G.bet = null; yield { t: "hit2", i, a: b.y, b: q.y, m }; yield* skill(G, b.i, b.y, b.k * m); if (!G.over) yield* skill(G, i, q.y, kan * m); continue; }
    const a = G.bet ? "go" : yield { ask: "koi", i, y: q.y, k: kan }; if (a === "koi") { G.bet = { y: q.y, i, k: kan, at: G.turn, m: has(G, i, "tenka") ? 3 : 2 }; yield { t: "koi", i, y: q.y }; } else yield* skill(G, i, q.y, kan);
  }
}
function* skill(G, i, y, m) {
  const v = might(G, y, G.p[i].rage && ["sanko", "isc", "tane", "kasu"].includes(y) ? m * 3 : m); yield { t: "skill", i, y, m, v }; if (y === "sanko" || y === "kasu") yield* sweep(G, v, "skill"); else if (y === "isc" || y === "tane") yield* harm(G, mark(G, i), v, "skill"); else if (y === "aka" || y === "tan") yield* guard(G, v); else if (y === "tsuki") yield* heal(G, v);
  else if (y === "hana") { G.soon.hand += v; G.soon.plays += m > 1 ? 2 : 1; } else if (y === "zoro") G.edge += v; else if (y === "ao") { for (const u of Object.keys(G.aim)) drop(G, +u); yield { t: "aim", aim: {} }; if (m > 1) G.still = 1; }
  if (y === "kasu" && any(G, "hyakki")) G.dust += 4;
}

/* ---- 手番 ---- */
// 手札 u を場 s に出す。f: 取る札。s が相棒の場なら助太刀
export function* play(G, i, u, s, f) {
  const p = G.p[i], k = G.C[u], aid = s !== i; p.hand.splice(p.hand.indexOf(u), 1); if (k.x !== "haya") p.left--; if (aid && !HELP.includes(k.x)) p.aid++; const A = catches(G, i, u, s), hit = A.find((L) => L.includes(f)) || (A.length === 1 && f === undefined ? A[0] : null);
  yield { t: "play", i, c: u, s, ...(hit && { f: hit[0] }) }; let took = false;
  if (k.x === "nise") { G.gone.push(u); yield { t: "ash", L: [u] }; } else if (hit) { took = true; yield* take(G, i, [u, ...hit], s, "hand", aid); } else yield* lay(G, i, u);
  G.played++; if (G.over) return; yield* flip(G, i); if (!took && !G.over && has(G, i, "hiroi")) { yield { t: "gear", k: "hiroi", i }; yield* flip(G, i); }
}
export function* pass(G, i, u) { const p = G.p[i], j = mateOf(G, i); p.hand.splice(p.hand.indexOf(u), 1); p.gave++; G.p[j].hand.push(u); yield { t: "pass", i, c: u }; }
export function* ult(G, i) {
  const p = G.p[i]; p.u = 0; yield { t: "ult", i, id: p.id }; const A = alive(G);
  if (p.id === "oni") p.rage = 1; else if (p.id === "mukuro") yield* guard(G, 13); else if (p.id === "kapa") yield* heal(G, 10); else if (p.id === "hebi") for (const f of A) { f.ven += 30; yield { t: "ven", f: f.i, n: 30 }; }
  else if (p.id === "tanu") { for (const u of Object.keys(G.aim).map(Number).sort((a, b) => ache(G, G.aim[b]) - ache(G, G.aim[a])).slice(0, 2)) drop(G, u); yield { t: "aim", aim: { ...G.aim } }; } else if (p.id === "biwa") G.hush = 2; else if (p.id === "tengu") { p.left += 2; p.end = 0; const got = yield* fill(G, i, 2); yield { t: "get", i, L: got }; }
  else if (p.id === "kaji") { p.hand.forEach((u) => (G.C[u].k += 24)); yield { t: "dye", L: [...p.hand] }; } else if (p.id === "kitsune") { const L = G.cap.filter((u) => KIND[G.C[u].c] === KASU && !(bitsOf(G.C[u]) & HIKARI)).slice(0, 3); L.forEach((u) => (G.C[u].b |= HIKARI)); yield { t: "dye", L }; yield* settle(G, i); }
  else if (p.id === "nue") { const L = G.cap.filter((u) => KIND[G.C[u].c] === KASU); L.forEach((u) => (G.C[u].b |= TANE | TAN)); yield { t: "dye", L }; yield* settle(G, i); }
  else if (p.id === "kubi") { const L = [...p.deck].sort((a, b) => goodOf(G.C[b]) - goodOf(G.C[a])).slice(0, 3); p.deck = p.deck.filter((u) => !L.includes(u)); p.hand.push(...L); p.left++; p.end = 0; yield { t: "get", i, L }; }
  else if (p.id === "kumo") for (let n = 0; n < 2 && !G.over; n++) { const F = on(G).flatMap((s) => G.p[s].field.map((u) => [u, s])).filter(([u]) => G.C[u].x !== "nise").sort(([a], [b]) => (G.aim[b] ? 50 + ache(G, G.aim[b]) : 0) + goodOf(G.C[b]) - (G.aim[a] ? 50 + ache(G, G.aim[a]) : 0) - goodOf(G.C[a]))[0]; if (F) yield* take(G, i, [F[0]], F[1], "ult"); }
  else if (p.id === "moku") for (let n = 0; n < 4 && !G.over; n++) { const u = p.deck.find((u) => catches(G, i, u).length); if (u === undefined) break; p.deck = [u, ...p.deck.filter((q) => q !== u)]; yield* flip(G, i); }
}

/* ---- 番の始めと終わり ---- */
const two = (n, d) => (d ? n : Math.ceil(n / 2));
// 敵の狙い。2つの場へなるべく均等に、なるべくその場の人の手札で取れる札へ付ける。たまに相棒の手札でしか取れない札にも付き、札渡しの出番になる
function* aims(G) {
  G.aim = {}; if (G.still) { G.still = 0; yield { t: "aim", aim: {} }; for (const f of alive(G)) f.k++; return; } const S = on(G), d = S.length > 1, hands = S.flatMap((i) => G.p[i].hand.map((u) => G.C[u])), n = S.map(() => 0);
  const spot = () => { const o = S.map((s, k) => k).sort((a, b) => n[a] - n[b] || G.r() - 0.5); for (const k of o) { const F = G.p[S[k]].field.filter((u) => !G.aim[u] && G.C[u].x !== "nise"); if (!F.length) continue; n[k]++; const v = G.r(), of = (j) => F.filter((u) => G.p[j].hand.some((h) => fits(G.C[h], G.C[u]))), A = v < (d ? C.own : C.reach) ? of(S[k]) : d && v < C.reach ? of(S[1 - k]) : [], L = A.length ? A : F; return L[Math.floor(G.r() * L.length)]; } };
  for (const f of alive(G)) {
    const F = FOE[f.id], P = F.R && f.life <= f.max / 2 ? F.R : F.L, mv = [...P[f.k % P.length], ...(f.fire ? [[f.fire, 4]] : [])]; f.k++; f.fire = 0;
    for (const [m, v, x] of mv) for (let q = 0; q < two(m, d); q++) { const u = spot(); if (u === undefined) break; G.aim[u] = { f: f.i, v: Math.max(1, Math.round(v * G.at)), ...(x && { x }) }; if (x === "baka") { const k = G.C[u], H = hands.filter((h) => h.m !== k.m && h.x !== "nise"); if (H.length) k.m = H[Math.floor(G.r() * H.length)].m; } }
  }
  yield { t: "aim", aim: { ...G.aim }, m: Object.fromEntries(Object.keys(G.aim).map((u) => [u, G.C[u].m])) };
}
function* dawn(G) {
  G.turn++; G.played = 0; G.plus = G.soon; G.soon = { hand: 0, plays: 0 }; if (G.hush) G.hush--; const got = []; for (const i of on(G)) { const p = G.p[i]; p.left = playsOf(G, i); p.aid = 0; p.gave = 0; p.end = 0; p.rage = 0; if (has(G, i, "kiai")) p.u = Math.min(need(G, i), p.u + 1); got[i] = yield* fill(G, i, Math.max(0, handOf(G, i) - p.hand.length)); }
  yield { t: "turn", n: G.turn, got }; yield* aims(G);
}
// 始めの手札に取れる札が1枚もなければ、場の1枚を取れる札と入れかえる
function greet(G, i) { const p = G.p[i], H = p.deck.slice(0, handOf(G, i)).map((u) => G.C[u]), ok = (u) => H.some((h) => fits(h, G.C[u])); if (p.field.some(ok)) return; const n = p.deck.findIndex((u, k) => k >= H.length && ok(u)); if (n > 0 && p.field.length) [p.field[0], p.deck[n]] = [p.deck[n], p.field[0]]; }
export function* open(G) {
  for (const i of on(G)) { const p = G.p[i]; p.field = p.deck.splice(0, Math.min(C.field, Math.max(2, p.deck.length - 3))); greet(G, i); if (has(G, i, "onsen")) yield* heal(G, 4); if (G.rel.includes("magatama")) p.u = Math.floor(need(G, i) / 2); } yield { t: "deal", lay: G.p.map((p) => [...p.field]) }; yield* dawn(G);
}
export function* close(G) {
  const A = Object.entries(G.aim).map(([u, a]) => ({ u: +u, ...a })).filter((a) => G.foes[a.f].life > 0), raw = A.reduce((n, a) => n + ache(G, a), 0), L = A.map((a) => ({ c: a.u, f: a.f, v: ache(G, a) })), deeds = [];
  for (const a of A) { if (!a.x || a.x === "baka" || a.x === "nuu" || G.hush) continue; if (G.beads > 0) { G.beads--; deeds.push({ k: "juzu", c: a.u, f: a.f }); continue; } deeds.push({ k: a.x, c: a.u, f: a.f }); } if (deeds.some((q) => q.k === "kizami") && G.ward) { G.ward = 0; }
  const w = Math.min(G.ward, raw); G.ward -= w; let d = raw - w; if (raw) { G.life = Math.max(0, G.life - d); yield { t: "hit", d, w, L }; }
  if (G.life <= 0) { if (G.rel.includes("tsuru")) { G.rel = G.rel.filter((k) => k !== "tsuru"); G.life = 15; yield { t: "gear", k: "tsuru" }; } else { G.life = 0; G.over = { win: false }; yield { t: "fall" }; return; } }
  for (const u in G.aim) drop(G, +u);
  for (const q of deeds) { const f = G.foes[q.f], k = G.C[q.c], s = G.p.findIndex((p) => p.field.includes(q.c)); yield { t: "deed", k: q.k, f: q.f, c: q.c }; if (q.k === "moeru") f.fire++; else if (q.k === "togi") f.edge += 2; else if (q.k === "kabe") f.wall = Math.min(3, f.wall + 1); else if (q.k === "nomu") f.life = Math.min(f.max, f.life + Math.ceil(f.max * 0.08)); else if (q.k === "kuu" && s >= 0) { G.p[s].field = G.p[s].field.filter((u) => u !== q.c); G.gone.push(q.c); } else if (q.k === "nise" && s >= 0 && !G.p[s].out) { const n = G.n[s]++; G.C[n] = born(43, "nise", s); G.p[s].hand.push(n); yield { t: "junk", i: s, c: n, k: G.C[n] }; } if (k) k.m = month(k.c); }
  for (const i of on(G)) { if (raw && has(G, i, "hari")) { yield { t: "gear", k: "hari", i }; yield* sweep(G, raw * 2, "all"); } if (G.over) return; if (G.ward > 1 && has(G, i, "toride")) { yield { t: "gear", k: "toride", i }; yield* sweep(G, Math.floor(G.ward / 2), "all"); } if (G.over) return; const q = G.p[i].field.filter((u) => G.C[u].x === "okibi").length; if (q) { yield { t: "gear", k: "okibi", i }; yield* sweep(G, FX.okibi.v * q, "all"); } if (G.over) return; }
  for (const f of alive(G)) if (f.ven > 0) { const n = f.ven; if (!any(G, "numa")) f.ven--; yield* harm(G, f, n, "ven"); if (G.over) return; }
  if (G.bet && G.turn > G.bet.at) { const b = G.bet; G.bet = null; yield { t: "miss", y: b.y, i: b.i }; if (G.rel.includes("shamisen")) { yield { t: "gear", k: "shamisen" }; yield* skill(G, b.i, b.y, b.k); } if (b.m > 2) yield* pay(G, 8); if (G.over) return; }
  yield* dawn(G);
}

/* ---- 戦いの始まり ---- */
// T: 旅の様子、foe: 敵の組 {id, L, at}、r: 乱数
export function battle(T, foe, r) {
  const G = { r, life: T.life, max: T.max, rel: [...T.rel], C: [], n: [], cap: [], gone: [], aim: {}, ward: 0, edge: 0, dust: 0, bet: null, turn: 0, played: 0, cnt: 0, sum: 0, plus: null, soon: { hand: 0, plays: 0 }, hush: 0, still: 0, beads: T.rel.includes("juzu") ? 3 : 0, made: {}, over: null, at: foe.at, id: foe.id, hard: !!foe.hard, foes: foe.L.map((q, i) => { const m = Math.round(q.life * (T.rel.includes("hito") ? 0.8 : 1)); return { i, id: q.id, life: m, max: m, ven: 0, wall: FOE[q.id].wall || 0, edge: 0, fire: 0, k: i }; }) };
  G.p = T.p.map((q, i) => { const A = q.deck.map(([c, x], n) => { const u = BASE + i * SPAN + n; G.C[u] = born(c, x, i); return u; }); G.n[i] = BASE + i * SPAN + A.length; return { id: q.id, ch: [...q.ch], deck: shuffle(A, r), disc: [], hand: [], field: [], u: 0, left: 0, aid: 0, gave: 0, end: 0, rage: 0, to: 0, out: !!q.out }; }); return G;
}
// 1人抜けた。場と手札は山札と一緒に片づけ、取り札は残す
export function part(G, i) { const p = G.p[i]; for (const u of [...p.field, ...p.hand]) drop(G, u); p.out = true; p.field = []; p.hand = []; p.deck = []; p.disc = []; if (G.bet?.i === i) G.bet.i = on(G)[0]; const j = on(G)[0]; if (j !== undefined) G.p[j].left += C.plays[0] - C.plays[1]; }
export function ease(G, hp, at) { G.at *= at; for (const f of G.foes) { f.life = f.life > 0 ? Math.max(1, Math.round(f.life * hp)) : 0; f.max = Math.max(1, Math.round(f.max * hp)); } for (const u in G.aim) G.aim[u].v = Math.max(1, Math.round(G.aim[u].v * at)); }
