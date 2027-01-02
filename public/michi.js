// 道連れ: 画面の進行。サーバーから届く出来事を順に見せる。2人が同時に動けるよう、手札を選んでいる間も相棒の動きは流れ続ける
import { CHARM, bits, def, fresh as blank, lvOf, mkOf, nameOf } from "./oni-core.js";
import * as M from "./michi-core.js";
import * as R from "./michi-road.js";
import * as T from "./michi-table.js";
import * as U from "./michi-ui.js";
import { chart } from "./michi-map.js";
import * as D from "./michi-deep.js";
import { law, note } from "./michi-day.js";
import { summon } from "./yokai.js";
import { GOLD, RED } from "./punk.js";
import { $, L, MG, S, banner, bare, bolt, burst, can, clear, deckAt, el, emblem, every, flash, fresh, grow, labels, line, make, men, mix, node, place, pop, put, rays, ring, seat, seatMen, shake, sign, size, slash, slots, spot, stain, tidy, under, wait, whose, wipe } from "./oni-table.js";
import { closer } from "./oni-assist.js";
import * as V from "./oni-sheets.js";
import { P, bar, buzz, calmly, guide, halt, keep, look, nap, near0, next, omen, out, pace, pin, post, queued, race, run, stop, tip } from "./oni-play.js";
import { burn, crush, koiban, land, petals, yakuban } from "./oni-fx.js";
import { chime, finale, heat, music, near, ready, scene, sfx, stab } from "./sound.js";
import { sceneOf, tuneOf } from "./michi-tune.js";
import * as C3 from "./cut.js";
import { hit } from "./feat.js";
import { round3 } from "./day3.js";
import { purge } from "./spare.js";

// 続きの記録。day があれば今日の道連れの分。ふつうの旅とは別に残る
const box = (v, day) => { const at = day ? "sanzu-michi-today" : "sanzu-michi"; try { if (v === undefined) return JSON.parse(localStorage.getItem(at)); v ? localStorage.setItem(at, JSON.stringify(v)) : localStorage.removeItem(at); } catch {} return null; };
let io = null, G = null, B = null, K = null, seatNo = 0, sent = 0, fly = null, flying = null, tut = 0, scr = null, turn = 0, prev = new Map(), view = "", atlas = null, foeNow = null, target = null, lastBy = 0; // G: 戦いの様子(michi-core.js の形)、B: 共用の台に渡す形、fly: めくれている札、flying: 出したばかりでまだ返事が来ていない自分の札、atlas: 地図、target: 選んだ斬る相手
const two = () => K.p.length > 1 && !K.p[1].out, me = () => ({ id: K.p[0].id, ch: new Set(K.p[0].ch), lv: K.p[0].lv }), send = (o) => io.send(o), MINT = T.MINT;
// 届いた持ち物から手元の戦いを作る
function board(foe) {
  G = { life: K.life, max: K.max, mk: K.mk, tmp: {}, rel: new Set(K.rel), cut: K.cut, cap: [], out: [], field: [], deck: [], bake: {}, aim: {}, mult: 1, by: {}, keep: {}, cnt: 0, koi: 0, turn: 0, chain: 0, hurt: 0, sore: 0, st: {}, tn: {}, half: 0, hush: 0, mute: 0, doku: 0, bead: 0, wave: 0, koied: 0, sum: 0, held: 0, deep: K.deep || 0, fl: K.fl || 0, day: K.day, law: law(K.day), id: foe?.id, hard: foe?.hard, at: foe?.at || 1, foes: (foe?.L || []).map((f, i) => ({ i, id: f.id, life: f.life, max: f.life, rush: 0, edge: 0, fire: 0, k: 0 })), over: null, r: Math.random, wish: [], ka: [], p: (two() ? K.p : K.p.slice(0, 1)).map((q) => M.mate(q)) }; if (foe) M.bless(G);
  const man = (q) => ({ id: q.id, hand: [], cap: [], mk: K.mk, tmp: {}, g: q.g, ch: q.ch, lv: q.lv, st: blank(), x: 0, by: {} }), none = { ...man({ id: foe?.id || "susu", g: {}, ch: new Set(), lv: {} }), mk: {}, out: true, life: 1, max: 1 };
  B = { co: 1, core: G, mk: K.mk, mix: K.mix, cut: K.cut, rel: G.rel, day: G.day, deep: G.deep, ground: foe ? M.FOE[foe.id].home : "toba", log: [], story: [], up: null, sel: null, p: [man(G.p[0]), none, ...(G.p[1] ? [man(G.p[1])] : [])] }; M.tie(G); link(); return B;
}
// 戦いの様子を台の形へ写す
function link() { Object.assign(B, { field: G.field, deck: G.deck, cap: G.cap, gone: G.out, seen: G.top || 0, mult: G.mult, bake: G.bake, ka: G.ka, wish: G.wish }); G.p.forEach((q, i) => Object.assign(B.p[i ? 2 : 0], { hand: q.hand, ch: q.ch, lv: q.lv, g: q.g, tmp: G.tmp, life: G.life, max: G.max })); B.p[0].cap = G.cap; }
const bag = () => { const [g, b] = [G, B], r = Object.assign(board(null), { rest: 1 }); G = g; B = b; return r; };
// 届いた「自分から見た台」を写す。中身が分からないのは山札の並びだけ
function sync(v) {
  G.rel = B.rel = new Set(v.rel); for (const k of ["out", "cap", "aim", "tmp", "by", "keep", "cnt", "st", "tn", "foes", "life", "koi", "turn", "chain", "hurt", "sore", "koied", "wave", "half", "hush", "mute", "doku", "bead", "sum", "wish", "ka", "sin", "read", "at"]) G[k] = v[k]; for (const k of ["sin", "read"]) if (!G[k]) delete G[k]; G.field = v.f; G.mult = v.m; G.bake = v.bake || {}; if (v.k0 >= sent) flying = null;
  v.p.forEach((q, i) => { const p = G.p[i]; if (p) Object.assign(p, { hand: i ? q.h : q.h.filter((c) => c !== flying), left: q.left, g: q.g, ch: new Set(q.ch), u: q.u, out: q.out, gave: q.gave, to: !i && target !== null ? target : q.to, seal: q.seal || [] }); }); if (G.p[1] && (G.p[1].out || v.p.length < 2)) alone(); M.tie(G); if (B.up != null && !G.p[1]?.hand.includes(B.up)) B.up = null;
  const top = v.top || [], seen = new Set([...v.f, ...G.p.flatMap((p) => p.hand), ...v.cap, ...v.out, ...G.cut, ...top, fly, flying]); G.deck = [...top, ...Array(48).keys(), ...v.ka].filter((c, i) => i < top.length || !seen.has(c)); G.top = top.length; link(); summonOdd();
}
// 山札と手札にいる変わり札を台に足す
const summonOdd = () => node(0) && grow([...G.deck, ...G.p.flatMap((p) => p.hand)].filter((c) => c > 47));
function alone() { G.p.length = 1; B.p.length = 2; men[2] = null; M.tie(G); S.co.layout(); }
const act = (i, a) => men[i]?.act(a), foeAct = (f, a) => men[T.slot(f)]?.act(a), from = (i) => T.seatAt(i);

/* ---- 見せ方 ---- */
let state = ""; // 相棒がいま何をしているか
const passing = () => ctl.mode === "play" && ctl.sel !== null && M.canPass(G, 0), nameBy = (k) => (k === "ven" ? "毒" : "") || M.ULT[k]?.n || M.KA[k]?.n || def(k)?.n || "";
// see: 選んでいる札で減る分
function hud(see) { if (!G) return; labels(); burn(G.koi > 0); heat(heated()); scene(...sceneOf(M, G, G.koi)); bar(M.seen(G, 0)); T.refresh(G); T.hud(G, see || scr?.see, { state, pass: passing(), on: ctl.mode === "play", deci: view === "decide" }); eyes(); }
// 大百足の割れた胴
const scar = () => G.foes.forEach((f) => { const m = men[T.slot(f.i)], n = M.FOE[f.id]?.seg; if (m && n) m.pose.wari = n - f.seg; });
// 場と手札を並べ直して、山札のいちばん上に「次の札」
function lay(now) { link(); place(B, now); for (const c of every()) $(".next", node(c))?.remove(); if (B.seen) node(G.deck[0])?.append(el("span", "next", "次の札")); }
// 戦闘ログ。番ごとに1つ。同じ痛みは足し合わせる
const HOW_ = { cut: "斬り", back: "返し", loose: "放つ", ven: "毒" };
function jot(q) {
  const A = B.story; if (q.t === "turn" || !A.length) A.push({ n: G.turn || 1, rows: [], end: null }); const D = A.at(-1), was = B.hp ?? G.life; B.hp = G.life; let r = D.rows.at(-1); const foe = ["hit", "deed", "venom", "bead", "wave", "rage", "turned"].includes(q.t), i = foe ? 1 : q.i ?? r?.i ?? 0, row = () => { D.rows.push({ i, h: "", s: [], l: [] }); return D.rows.at(-1); };
  if (!r || ["play", "loose", "koi", "pass", "ult"].includes(q.t) || (foe && r.i !== 1) || (q.t === "aim" && !q.by)) r = row(); const last = r.s.findLast((x) => x.c !== undefined), t = (x, g) => r.s.push({ t: x, g });
  if (q.t === "play" || q.t === "draw") r.s.push({ c: q.c, deck: q.t === "draw" }); else if (q.t === "take") { const s = last?.c === q.L[0] && !last.T ? last : (r.s.push({ c: q.L[0] }), r.s.at(-1)); s.T = q.L.slice(1); } else if (q.t === "ka" && last) last.to = SAID[q.k](q.n); else if (q.t === "lay" && last) last.to = "場へ"; else if (q.t === "seal" && last) { last.T = [q.to]; last.to = ""; t("封じた", 1); }
  else if (q.t === "harm") { const k = HOW_[q.by] || nameBy(q.by), o = r.s.findLast((x) => x.k === k); if (o) { o.v += q.n; o.t = `${k} ${o.v}`; } else r.s.push({ k, v: q.n, t: `${k} ${q.n}`, g: 1 }); } else if (q.t === "slay") t("撃破", 1); else if (q.t === "crack") t(`胴が割れた あと${q.left}つ`, 1); else if (q.t === "yaku") t(q.N, 1); else if (q.t === "koi") t("こいこい", 1); else if (q.t === "pass") t("札を渡した"); else if (q.t === "ult") t("奥義 " + M.ULT[q.id].n, 1); else if (q.t === "read") t("心を読まれた");
  else if (q.t === "sting") t(q.x === "saka" ? "逆の札" : "罪の札"); else if (q.t === "hit") t(`${T.nmOf(G.foes[q.f].id)}の狙い ${q.d}`); else if (q.t === "deed") t(M.DO[q.x].n); else if (q.t === "venom") t("毒"); else if (q.t === "ven") t(`敵に毒+${q.n}`); else if (q.t === "wave") t("大波"); else if (q.t === "rage") t("本気"); else if (q.t === "bead") t("技は不発"); else if (q.t === "loose") D.end = { i: 0, d: q.d };
  for (const f of q.fx || []) { const k = f.c || f.m || f.r; r.s.push({ e: k, i: f.i, v: f.v, b: f.b, lv: CHARM[k] ? lvOf(B.p[f.i], k) : 0 }); } if (was !== G.life) { const o = r.l.find((x) => x[0] === 0); if (o) o[2] = G.life; else r.l.push([0, was, G.life]); }
}
const KS = { 1: "play", 2: "take2", 4: "take4", 8: "take8" };
async function show(q) {
  const { i } = q, u = L.u, t = q.t; if (t === "yaku") { const N = q.L.filter((y) => (prev.get(y.k) || 0) < y.pts); q.M = N.length ? N : q.L; q.N = q.M.map((y) => y.n).slice(0, 2).join("・"); q.more = q.M.reduce((a, y) => a + y.pts - (prev.get(y.k) || 0), 0); prev = new Map(q.L.map((y) => [y.k, y.pts])); } if (["play", "ult"].includes(t)) lastBy = i; jot(q);
  if (t === "turn") return turned(q);
  if (t === "aim") return aim(q);
  if (t === "late") { for (const f of M.alive(G)) foeAct(f.i, "ult"); sfx("rage", { vol: 0.8 }); pop(T.axis(), L.foe.h * 0.5, `焦れてきた<small>ここから番ごとに数字+${M.LATE[2]}%</small>`, { size: 30, ms: 1500, up: 6, col: "#ff6a5a" }); hud(); return nap(420); }
  if (t === "wave") { const c = M.DO.mizu.c, [x, y] = T.foeAt(q.f); foeAct(q.f, "ult"); sfx("rage"); await nap(200); sfx("splash"); shake(1.2); for (const k of [0, 1, 2]) setTimeout(() => S.G && slash(T.axis(1), L.fy0 + k * 70 * u, -0.06, 420, k % 2 ? "#dff6ff" : c, 40), k * 90); ring(x, y, c, 150, 16); pop(T.axis(), L.foe.h * 0.5, "大波<small>場の札ぜんぶが狙われる</small>", { size: 36, ms: 1400, up: 6, col: c }); return nap(420); }
  if (t === "play") { if (i) { state = "done"; act(2, "atk"); put(q.c, L.W * 0.56, L.fy1 - 4 * u, L.fs * 1.1, 4, 44, true); sfx("card"); await nap(330); } else if (q.c !== flying) { put(q.c, L.W * 0.45, L.fy1, L.fs * 1.1, -3, 44, true); await nap(160); } else await nap(60); return; }
  if (t === "draw") { const [x, y] = deckAt(); $(".next", node(q.c))?.remove(); put(q.c, x + 6 * u, y - 14 * u, L.fs * 1.2, 0, 44, true); sfx("flip"); return nap(i ? 280 : 230); }
  if (t === "ka") return odd(q);
  if (t === "lay") { seat(q.c); lay(); sfx("put", { vol: 0.8 }); hud(); await nap(190); return omen(B, q.fx); }
  if (t === "take") return take(q); if (t === "harm") return harm(q); if (t === "slay") return slay(q); if (t === "deed") return deed(q); if (t === "ult") return ult(q);
  if (t === "ting") { const [x, y] = T.foeAt(q.f); sfx("block", { vol: 0.5 }); ring(x, y, M.DO.yoroi.c, 60, 8); pop(x, y, "弾かれた", { size: 22, col: M.DO.yoroi.c, ms: 800 }); return nap(140); }
  if (t === "seal") { const [x, y] = spot(q.to), c = "#b98aff"; put(q.c, x - L.ox, y, L.fs * 1.12, 0, 45, true, 120); await nap(130); sfx("lock"); sfx("block", { vol: 0.5 }); shake(0.4); ring(x, y, c, 90, 14); burst(x, y, [c, "#fff", "#7a3df0"], 18, 300, "shard"); pop(x, y - 20 * u, "封<small>数字が消えた</small>", { size: 46, col: "#d9c0ff", ms: 1000 }); T.marks(G); await nap(240); lay(); hud(); await nap(100); return omen(B, q.fx || []); }
  if (t === "ven") { const c = "#7dff5a", p = omen(B, q.fx || []); sfx("splash", { vol: 0.6 }); for (const k of q.L) { const [x, y] = T.foeAt(k); burst(x, y, ["#c86bff", c, "#3a1060"], 12, 220, "wisp"); ring(x, y, "#c86bff", 60, 8); pop(x, y - 30 * u, `<small>毒</small>+${q.n}`, { size: 24, col: c, ms: 800 }); } hud(); await nap(150); return p; }
  if (t === "ink") { stain(B); sfx("mark", { vol: 0.6 }); for (const c in q.ink) { const [x, y] = spot(+c); ring(x, y, GOLD, 46, 6); burst(x, y, [GOLD, "#fff"], 6, 160); } T.marks(G); hud(); await nap(140); return omen(B, q.fx); }
  if (t === "read") { const c = M.DO.yomu.c, [a, b] = T.foeAt(G.read?.f || 0); foeAct(G.read?.f || 0, "cast"); sfx("reveal", { vol: 0.7 }); ring(a, b, c, 90, 12); await bolt(a, b, ...spot(q.c), c, 0.2); stop(); T.marks(G, true); hud(); pop(T.axis(1), L.fy0 + 20 * u, `読まれた<small>狙いの数字+${q.n}</small>`, { size: 30, col: c }); return nap(300); }
  if (t === "sting") { const D = M.DO[q.x], [x, y] = T.meAt(); foeAct(q.f, "cast"); sfx("bolt", { vol: 0.6 }); await bolt(...spot(q.c), x, y, D.c, 0.18); stop(); wound(q.d, q.x === "saka" ? "逆の札" : "罪の札"); await nap(220); return omen(B, q.fx); }
  if (t === "crack") { const c = T.colOf(G.foes[q.f].id), [x, y] = T.foeAt(q.f); scar(); foeAct(q.f, "hurt"); sfx("ko", { vol: 0.8 }); flash(c, 0.35); shake(1.2); rays(x, y, c, 210, 0.7); burst(x, y, [c, "#0d4a4a", "#fff"], 34, 460, "shard"); ring(x, y, c, 150, 16); pop(x, y - 34 * u, `胴が割れた<small>${q.left > 1 ? `あと${q.left}つ` : "次で終わり"}</small>`, { size: 34, ms: 1300, up: 6, col: GOLD }); hud(); return nap(420); }
  if (t === "crumble") { const c = M.DO.kabe.c, [x, y] = T.foeAt(q.f); sfx("thud", { vol: 0.9 }); shake(0.6); burst(x, y, [c, "#8a4a2a", "#fff"], 24, 340, "shard"); pop(x, y - 34 * u, q.left ? `壁が崩れた<small>あと${q.left}枚</small>` : "壁がなくなった", { size: 26, col: MINT }); hud(); return nap(200); }
  if (t === "rise") { const [x, y] = T.foeAt(q.f); foeAct(q.f, "die"); sfx("ko"); flash("#fff", 0.5); await nap(480); foeAct(q.f, "ult"); sfx("rage"); flash(RED, 0.5); shake(1.4); rays(x, y, RED, 230, 0.8); ring(x, y, RED, 200, 20); hud(); return banner("まだ終わらぬ", T.nmOf(G.foes[q.f].id) + "が立ち上がった", "", 1200); }
  if (t === "rage") { foeAct(q.f, "ult"); sfx("rage"); flash(RED, 0.4); shake(0.9); hud(); return banner("本気", T.nmOf(G.foes[q.f].id) + "の狙いが激しくなる", "", 900); }
  if (t === "heal") { const [x, y] = T.meAt(), p = omen(B, (q.fx || []), true); sfx("heal", { vol: 0.7 }); if (q.c !== undefined && node(q.c)) await bolt(...spot(q.c), x, y, "#5fe08a", 0.16); stop(); ring(x, y, "#5fe08a", 60, 8); if (q.n) pop(x + 40 * u, y - 14 * u, `<small>${nameBy(q.by)}</small>+${q.n}`, { size: 28, col: "#7dff9e" }); hud(); await nap(120); return p; }
  if (t === "fx") return omen(B, q.fx);
  if (t === "mix") { sfx("deal"); pop(L.ox + deckAt()[0] + 50 * u, L.fy0, "山札をまぜ直した", { size: 18, ms: 1100 }); lay(); return nap(120); }
  if (t === "calm") { const A = q.L || []; sfx("swing"); for (const c of A) { const [x, y] = spot(c); ring(x, y, MINT, 50, 7); } T.marks(G); hud(); return nap(200); }
  if (t === "yaku") { hud(); act(i, "cast"); guide(""); const ids = [...new Set(q.M.flatMap((y) => y.ids.slice(-5)))].slice(0, 5); await yakuban(B, i, q.N, i ? "相棒の1枚でそろった" : "", ids, q.more >= 8 ? 3 : q.more >= 4 ? 2 : 1); stop(); lay(); return; }
  if (t === "koi") { act(0, "cast"); act(2, "cast"); hud(); await koiban(0, q.m, !!B.p[2]); stop(); if (!G.law.calm) for (const f of M.alive(G)) foeAct(f.i, "cast"); return omen(B, q.fx); }
  if (t === "loose") return loose(q);
  if (t === "turned") { const [x, y] = T.foeAt(q.f); sfx("reveal", { vol: 0.7 }); pop(...spot(q.c), "逆", { size: 30, col: M.DO.saka.c, ms: 700 }); put(q.c, x - L.ox, y, 0.5, 12, 50, true, 240); return nap(200); }
  if (t === "safe") { const [x, y] = T.meAt(); sfx("block"); ring(x, y, "#7dffb0", 90, 10); pop(x + 50 * u, y - 24 * u, "無傷", { size: 32, col: "#7dffb0" }); return nap(260); }
  if (t === "hit") { if (q.d > 0) B.whole = false; const [x0, y0] = T.foeAt(q.f), heavy = q.d > G.max * 0.2; foeAct(q.f, heavy ? "ult" : "atk"); sfx(heavy ? "rage" : "swing"); T.lines(G, true); for (const c of q.L) { $(".hn", node(c))?.remove(); node(c).classList.remove("hot", "web", "rev"); put(c, x0 - L.ox, y0, 0.5, -12, 50, true, 260); } await nap(heavy ? 300 : 170); await Promise.all(q.L.map((_, k) => bolt(x0, y0, ...(men[2] && k % 2 ? from(2) : from(0)), RED, 0.16))); stop(); wound(q.d, T.nmOf(G.foes[q.f].id), heavy); await nap(280); lay(); hud(); return omen(B, q.fx); }
  if (t === "bead") { const [x, y] = T.meAt(); sfx("block"); ring(x, y, MINT, 120, 12); T.flare("juzu"); pop(T.axis(), L.foe.h * 0.6, `大数珠<small>${M.DO[q.x].n}を打ち消した あと${q.left}回</small>`, { size: 30, ms: 1400, up: 6, col: MINT }); hud(); return nap(360); }
  if (t === "venom") { sfx("splash"); const [x, y] = T.meAt(); burst(x, y, ["#c86bff", "#7a2fb0"], 18, 220, "wisp"); wound(q.n, "毒"); await nap(260); return omen(B, q.fx); }
  if (t === "pass") { sfx("card"); lay(); const [x, y] = from(i ? 0 : 2); ring(x, y, GOLD, 60, 8); if (i) { pop(T.axis(1), L.hy - L.bh * 0.8, "相棒から1枚", { size: 26, col: GOLD, ms: 1200 }); fresh([q.c]); setTimeout(() => S.G && fresh(), 2200); } await nap(260); return hud(); }
  if (t === "win") { ctl.off(); act(0, "win"); act(2, "win"); finale(); burn(false); await nap(260); await banner("撃破", G.foes.length > 1 && !M.BOSS.includes(G.id) ? "敵の組をたおした" : T.nmOf(G.id) + "をたおした", "g", 1300); return nap(120); }
  if (t === "fall") { ctl.off(); act(0, "die"); act(2, "die"); for (const f of M.alive(G)) foeAct(f.i, "win"); music(null); burn(false); sfx("lose"); flash("#fff", 0.7); shake(1.4); await banner("敗北", "命が尽きた", "k", 1300); return nap(200); }
}
// 命が減った
function wound(d, by, heavy) { const u = L.u, [x, y] = T.meAt(), r = d / G.max; act(0, "hurt"); act(2, "hurt"); slash(x + 30 * u, y, -0.25, 200, "#fff", 16); pop(x + 40 * u, y - 18 * u, `<small>${by}</small>-${d}`, { size: 32 + Math.min(30, r * 110), col: "#ff8a9a" }); burst(x + 20 * u, y, [RED, "#fff", "#000"], 12 + Math.min(20, r * 60), 300 + r * 400); shake(0.5 + Math.min(1, r * 3)); flash(RED, 0.18 + Math.min(0.3, r)); sfx(heavy ? "smash" : "hurt"); buzz(20 + Math.min(40, r * 120)); hud(); }
// 番の始まり。最初の番だけ札を配って見せる
async function turned(q) {
  const u = L.u, [dx, dy] = deckAt(), N = [...q.got.flat(), ...q.lay].filter((c) => c != null); fly = null; state = G.p[1] ? "think" : ""; if (q.n === 1) { ctl.off(); prev = new Map(); make(G.mk, {}, G.p[0].id); slots.length = 0; B.log = []; summonOdd(); for (const c of every()) put(c, dx, dy, L.fs, 0, 1, false, 0); hud(); await nap(60); const all = [...G.field, ...G.p.flatMap((p) => p.hand)]; all.forEach((c, n) => (node(c).style.transitionDelay = (n * 14) / S.fast + "ms")); lay(); for (let n = 0; n < 6; n++) sfx("deal", { at: n * 0.075, rate: 0.95 + n * 0.03, gap: 1 }); await nap(620); for (const c of all) node(c).style.transitionDelay = ""; }
  else { summonOdd(); for (const c of N) put(c, dx, dy, L.fs, 0, 21, false, 0); await nap(20); lay(); if (N.length) sfx("deal"); prev = new Map(M.score(G).L.map((y) => [y.k, y.pts])); hud(); await nap(N.length > 3 ? 400 : 220); } stop(); pop(T.axis(1), L.fy0 - 2 * u, `${q.n}番`, { size: 22, ms: 800, up: 6, col: "#ffe6c0" }); return omen(B, q.fx);
}
// 敵が狙いを付ける。1体ずつ線が飛んで数字が付く
async function aim(q) {
  if (q.by) { sfx("gate", { vol: 0.5 }); T.flare(q.by); T.marks(G); hud(); pop(T.axis(), L.foe.h * 0.6, `${M.RELIC[q.by].n}<small>この番は狙われない</small>`, { size: 28, col: MINT, ms: 1400, up: 6 }); await nap(360); return coach(); }
  const A = G.aim, by = {}; for (const c in A) (by[A[c].f] ||= []).push(+c); G.aim = {}; for (const f in by) { foeAct(+f, "cast"); const [x, y] = T.foeAt(+f); sfx("lift", { rate: 0.8 + f * 0.1 }); await Promise.all(by[f].map((c) => bolt(x, y, ...spot(c), T.HUE[f], 0.2))); stop(); Object.assign(G.aim, Object.fromEntries(by[f].map((c) => [c, A[c]]))); T.marks(G, true); for (const c of by[f]) { const [a, b] = spot(c); ring(a, b, T.HUE[f], 46, 7); } await nap(60); } G.aim = A; hud(); return coach();
}
// 取った。連が伸びるほど音が高く、傷が大きくなる
async function take(q) {
  const u = L.u, X = q.L, to = X[1] ?? X[0], [x, y] = spot(to), k = Math.max(...X.map((c) => { const b = bits(c, M.us(G)); return b & 8 ? 8 : b & 4 ? 4 : b & 2 ? 2 : 1; })), n = Math.min(8, q.chain); if (X.length > 1) { put(X[0], x - L.ox + 5 * u, y + 7 * u, L.fs * 1.12, 6, 45, true, 110); await nap(110); } else { bolt(...from(q.i), x, y, "#efe6ff", 0.16); await nap(140); } if (q.i) act(2, "atk");
  sfx(KS[k], { rate: Math.min(1.6, 0.94 + n * 0.09) }); chime(q.chain - 1); petals(to, 6 + n * 3, 200 + n * 50); if (k === 8) { rays(x, y, GOLD, 160, 0.6); flash(GOLD, 0.25); } ring(x, y, q.hot.length ? RED : q.i ? MINT : "#fff", 60 + n * 14, 8 + n * 2); slash(x, y, -0.6 + (n % 2) * 1.1, 90 + n * 30, "#fff", 10 + n * 2); shake(0.15 + n * 0.12); buzz(6 + n * 5); T.ren(q.chain, q.n); await nap(90); if (q.ink) stain(B); T.marks(G); lay(); hud(); if (q.hot.length) { sfx("lock", { vol: 0.5 }); pop(x, y - 26 * u, "取り返した", { size: 28, col: GOLD, ms: 800 }); } return omen(B, q.fx);
}
async function harm(q) {
  const u = L.u, f = G.foes[q.f], [x, y] = T.foeAt(q.f), all = ["loose", "mie", "kagami", "juso", "ana", "chohatsu", "ven", "hari", "soroban", "okuno"].includes(q.by), at_ = q.c !== undefined && node(q.c) ? spot(q.c) : from(lastBy), r = q.n / f.max, D = M.KA[q.by] || M.ULT[q.by];
  if (q.by === "back") { sfx("bolt", { vol: 0.6 }); await bolt(...at_, x, y, GOLD, 0.16); } else if (q.by === "cut") { act(lastBy, "atk"); sfx("swing", { vol: 0.5, rate: 1.2 }); await land(B.p[lastBy].id, x, y, 10 + r * 120, lastBy ? MINT : GOLD); } else if (!all) await bolt(...at_, x, y, D?.c || GOLD, 0.16); stop();
  foeAct(q.f, "hurt"); const heavy = r >= 0.25, by = q.by === "back" ? "返し" : q.by === "cut" || q.by === "loose" ? "" : nameBy(q.by); pop(x + (Math.random() - 0.5) * 30 * u, y - (q.by === "back" ? 44 : 14) * u, (by ? `<small>${by}</small>` : "") + q.n, { size: 30 + Math.min(40, r * 90), col: q.by === "back" ? GOLD : q.by === "ven" ? "#9dff7a" : "#fff", ms: 800 }); burst(x, y, [RED, "#fff", "#000"], 8 + Math.min(24, r * 70), 260 + r * 400); ring(x, y, q.by === "back" ? GOLD : RED, 50 + Math.min(80, r * 200), 10); shake(Math.min(1.4, 0.25 + r * 2)); sfx(heavy ? "smash" : "hurt", { vol: 0.8 }); if (heavy) { flash("#fff", 0.3); line(x, y, -0.5, "#fff", 200); } hud(); return nap(all ? 60 : 110);
}
async function slay(q) { const [x, y] = T.foeAt(q.f); D.slay(G.foes[q.f].id); foeAct(q.f, "die"); sfx("ko", { vol: 0.8 }); crush(x, y); burst(x, y, [RED, GOLD, "#fff", "#000"], 30, 520, "shard"); if (G.foes.length > 1) pop(x, y, "撃破", { size: 40, col: GOLD, ms: 900 }); for (const c of q.L) if (node(c)) { const [a, b] = spot(c); ring(a, b, "#fff", 50, 8); } hud(); return nap(240); }
// 放つ。役の札が飛び、画面を横に断ち切って敵ぜんぶに当たる
async function loose(q) {
  const u = L.u, A = G.foes.filter((f) => f.life > 0), heavy = q.pts >= 12 || q.d >= Math.max(...A.map((f) => f.max)) * 0.4, y = L.foe.h * 0.52, x = T.axis(), ids = [...new Set(q.L.flatMap((v) => v.ids.slice(-5)))].slice(0, 7), plus = [...q.y.plus.map(([, v, k]) => [k, sign(v) + "文"]), ...q.y.xs.slice(1).map(([, v, k]) => [k, "倍率+" + v])].filter((z) => z[0]); if (q.d >= (B.p[2] ? 20000 : 5000)) hit("hana"); ctl.off(); for (const k of [0, 2]) act(k, heavy ? "ult" : "atk"); sfx(heavy ? "kiwami" : "agari");
  const e = el("div", "tally co"), ys = el("div", "ys"), ad = el("div", "ad"); for (const v of q.L.slice(0, 4)) ys.append(el("span", "", `${v.n} ${v.pts}文`)); plus.slice(0, 9).forEach(([k, v], n) => { const it = el("div", "it" + (/倍/.test(v) ? " x" : /^-/.test(v) ? " bad" : "")); it.append(emblem(k, CHARM[k] ? G.lv[k] || 1 : 0), el("em", "", v)); it.style.animationDelay = 60 + n * 35 + "ms"; ad.append(it); }); if (plus.length > 9) ad.append(el("div", "it", `ほか${plus.length - 9}`)); e.append(ys, el("div", "tt", `<small>${q.pts}文×倍率${q.m}</small><b>${q.d}</b>`), ad); $("#pops").append(e); e.animate([{ transform: "translateY(-50%) scaleY(0)" }, { transform: "translateY(-50%) scaleY(1)" }], 130);
  ids.forEach((c, k) => put(c, L.W / 2 + (k - (ids.length - 1) / 2) * L.fw * 0.8, L.fy0 + L.fh * 0.5, L.fs * 1.05, (k - (ids.length - 1) / 2) * 5, 46 + k, true, 150)); await nap(430 + Math.min(9, plus.length) * 45); e.animate([{ opacity: 1 }, { opacity: 0 }], 150).onfinish = () => e.remove(); stop(); sfx("swing"); ids.forEach((c, k) => setTimeout(() => S.G && put(c, T.foeAt(A[k % A.length]?.i || 0)[0] - L.ox, y, 0.4, 200 + k * 50, 48 + k, true, 170), k * 30)); await nap(180); line(x, y, -0.06, "#fff"); for (const k of [-1, 0, 1]) slash(x, y + k * 26 * u, -0.06 + k * 0.05, L.lw / u, k ? (B.p[2] && k > 0 ? MINT : GOLD) : "#fff", heavy ? 34 : 22); flash(heavy ? "#fff" : GOLD, heavy ? 0.5 : 0.3); shake(heavy ? 1.5 : 0.8); sfx("smash"); stab(heavy ? 1 : 0.8); await nap(70); if (q.H?.length) { for (const c of q.H) { const [a, b] = spot(c); ring(a, b, M.DO.hane.c, 70, 10); } pop(T.axis(1), L.fy0, "鏡で狙いが2倍", { size: 24, col: M.DO.hane.c }); } prev = new Map(); lay(); hud(); return omen(B, q.fx, true);
}
// 変わり札。まんなかで大きく見せて、起きたことを1行で出す
const SAID = { ten: (v) => (v ? `${v}枚さらった` : "場は空っぽ"), fuku: () => "倍率+1", kusu: () => "命+6", kaze: () => "狙いを吹き飛ばす", onibi: () => "敵ぜんぶを焼く", nise: () => "何も取れない", akumu: () => "命-3", bin: (v) => (v ? "倍率-1" : "倍率はもう最低") };
async function odd(q) {
  const D = M.KA[q.k], u = L.u, x = T.axis(1), y = (L.fy0 + L.fy1) / 2, bad = !D.good; put(q.c, L.W / 2, y, L.fs * 1.7, 0, 62, true); sfx(q.k === "ten" ? "ten" : bad ? "nagare" : "reveal", { vol: 0.8 }); act(q.i, "cast"); await nap(150); ring(x, y, D.c, 110, 12); if (!bad) rays(x, y, D.c, 190, 0.5); pop(x, y + L.fh * 1.02, `${D.n}<small>${SAID[q.k](q.n)}</small>`, { size: 32, ms: 1500, up: 4, col: D.c });
  if (q.k === "ten") { C3.swoop({ host: $("#game").parentNode, y: Math.max(0, L.fy0 - 70 * u), h: L.fy1 - L.fy0 + 140 * u, left: false }); burst(x, y, ["#fff6e4", RED, "#160a10"], 26, 420, "shard"); } else if (q.k === "kaze") { sfx("swing"); for (const k of [-0.3, 0, 0.3]) slash(x, y + k * 160 * u, k * 0.6, 330, D.c, 12); } else if (q.k === "akumu" && q.n) wound(q.n, D.n); else burst(x, y, [D.c, "#fff", GOLD], 18, 260, bad ? "wisp" : "spark");
  await nap(430); const e = node(q.c); if (e) { e.style.opacity = 0; e.style.transition = "opacity .16s"; } await nap(150); wipe(q.c); lay(); hud();
}
// 印の技。名前と、実際に起きたことを出す
const DONE = { moeru: () => "次の番の狙い+1枚", tsuma: (v) => `敵の命+${v}`, kuu: (v) => (v ? `敵の命+${v}` : "敵の命は満タン"), kabe: (v) => `壁${v}枚 受ける痛みが半分`, doku: (v) => `毒${v} 番の終わりに命-${v}`, ikioi: (v) => `次からの数字+${v}`, togi: (v) => `この戦いの間ずっと数字+${v}`, tameru: () => "次の番の数字が2倍", shita: () => "2番の間 奥義が打てない", yure: (v, q) => (q.L?.length ? `取った札${q.L.length}枚が場へ落ちた` : "落とす札がなかった"), ubau: (v, q) => (q.L?.length ? nameOf(q.L[0]) + "を持っていかれた" : "奪う札がなかった"), sui: (v) => (v ? `奥義のたまり-${v}` : "吸うものがなかった"), akumu: () => "山札に悪夢札が1枚", nise: () => "山札に偽札が1枚", fuu: (v, q) => `${q.C.map((c) => CHARM[c].n).join("と")}が効かない 放てば戻る`, kawari: () => (B.p[2] ? "2人の手札が入れかわった" : "手札が山札とすりかわった") };
async function deed(q) {
  const d = M.DO[q.x], [x, y] = T.foeAt(q.f), u = L.u, X = q.L || []; foeAct(q.f, "cast"); pop(T.axis(), L.foe.h * 0.72, `${d.n}<small>${DONE[q.x]?.(q.n, q) || ""}</small>`, { size: 32, ms: 1600, up: 6, col: d.c });
  if (q.x === "nise" || q.x === "akumu") { sfx("deal"); summonOdd(); const [a, b] = deckAt(); X.forEach((c) => put(c, x - L.ox, y + 20 * u, L.fs * 1.2, 0, 60, true, 0)); await nap(360); for (const c of X) put(c, a, b, L.fs, 0, 24, false, 220); await nap(220); } else if (q.x === "kawari") { sfx("swing"); const [a, b] = from(0), [c, e] = B.p[2] ? from(2) : [L.ox + deckAt()[0], deckAt()[1]]; bolt(a, b, c, e, d.c, 0.3); bolt(c, e, a, b, d.c, 0.3); burst(T.axis(), L.me.y, [d.c, "#fff"], 24, 300, "wisp"); fresh(G.p[0].hand); setTimeout(() => S.G && fresh(), 2200); }
  else if (q.x === "yure") { sfx("thud"); shake(1.1); for (const c of X) seat(c); } else if (q.x === "ubau") { sfx("swing"); for (const c of X) put(c, x - L.ox, y, 0.8, -8, 50, true, 260); await nap(260); } else if (q.x === "tsuma" || q.x === "kuu") { sfx("heal"); ring(x, y, "#5fe08a", 80, 9); if (q.n) pop(x, y - 34 * u, "+" + q.n, { col: "#7dff9e", size: 32 }); } else if (q.x === "kabe") { sfx("thud", { vol: 0.8 }); shake(0.6); burst(x, y + 30 * u, [d.c, "#8a4a2a", "#fff"], 16, 260, "shard"); ring(x, y, d.c, 90, 14); } else if (q.x === "togi") { sfx("bolt", { vol: 0.8 }); for (const k of [0, 1, 2]) setTimeout(() => S.G && (slash(x, y, k % 2 ? 0.7 : -0.7, 190, "#fff", 12), burst(x, y, ["#fff", GOLD], 12, 300, "spark")), k * 110); }
  else if (["ikioi", "tameru", "moeru"].includes(q.x)) { sfx("rage", { vol: 0.7 }); rays(x, y, d.c, 190, 0.6); ring(x, y, d.c, 90, 12); } else { const A = q.x === "fuu" && q.i !== undefined ? [q.i] : [0, 2].filter((k) => men[k]); sfx(q.x === "shita" || q.x === "fuu" ? "lock" : "splash", { vol: 0.8 }); await Promise.all(A.map((k) => (q.x === "sui" ? bolt(...from(k), x, y, d.c, 0.3) : bolt(x, y, ...from(k), d.c, 0.2)))); for (const k of A) { const [a, b] = from(k); ring(a, b, d.c, 80, 10); burst(a, b, [d.c, "#fff"], 12, 200, "wisp"); act(k, "hurt"); } } stop(); lay(); hud(); return nap(420);
}
// 奥義。見せ場のあと、効きめをその場所で見せる
async function ult(q) {
  const { i, id } = q, [x, y] = from(i); ctl.off(); act(i, "ult"); T.shutBox(); const U_ = M.ULT[id]; (await C3.play(B.p[i].id, { host: $("#game").parentNode, name: U_.n, text: U_.t, tag: i ? "相棒の奥義" : "奥義", mate: !!i, sfx })) || (await T.ultBand(i, id)); stop(); if (q.L && q.N && id === "kitsune") { q.L.forEach((c, k) => { const n = slots.indexOf(c); burst(...spot(c), ["#ff9a1f", GOLD, "#fff"], 12, 240, "petal"); if (n >= 0) slots[n] = q.N[k]; }); sfx("flip"); }
  if (id === "mukuro") { sfx("block"); ring(T.axis(), L.me.y, "#8fa6ff", 200, 18); } else if (id === "tanu") { sfx("nagare"); for (const f of M.alive(G)) { const [a, b] = T.foeAt(f.i); pop(a, b - 40 * L.u, "すやすや", { size: 26, col: MINT, ms: 1300 }); } } else if (id === "biwa") { sfx("f_mori"); rays(x, y, GOLD, 170, 0.5); } else if (id === "oni") { sfx("rage"); rays(x, y, RED, 200, 0.7); } else { rays(x, y, GOLD, 180, 0.6); sfx("reveal"); }
  lay(); if (q.ink) { stain(B); for (const c in q.ink) if (node(+c)) burst(...spot(+c), [GOLD, "#fff"], 6, 160, "spark"); } if (!i && (q.new || id === "kubi")) { fresh([...(q.new || []), ...(id === "kubi" ? q.N || [] : [])]); setTimeout(() => S.G && fresh(), 2200); } T.marks(G); hud(); await nap(240); return omen(B, q.fx || []);
}

/* ---- 手札を選ぶ。鬼札と同じ操作。押すと上がり、もう一度か場の札で決まる。短冊は赤い数字の札へ重ねて封じる ---- */
const opts = (c, i = 0) => (c > 47 ? [] : M.catches(G, c, i, true).map((q) => ({ f: q[0], L: [c, ...q] })));
const ctl = {
  mode: "", sel: null, drag: null, touch: null, q: null, O: null, hold: 0,
  on(mode, q) { const again = this.mode === mode; this.mode = mode; this.q = q; this.X = M.seen(G, 0); if (mode === "play") { this.O = new Map(G.p[0].hand.map((c) => [c, opts(c)])); if (!this.O.has(this.sel)) this.pick(null); } if (!again) tidy(); this.draw(); },
  off(played) { clearTimeout(this.hold); if (!this.mode) return; this.mode = ""; this.drag = null; this.pick(null, played); this.wash(); tip(""); hand0(); },
  wash() { clear(); for (const c of every()) node(c).classList.remove("fu"); },
  pick(c, quiet) { if (this.sel !== c && G?.p[1] && !quiet) send({ t: "lift", c }); this.sel = c; if (B) B.sel = c; },
  tags(o, max = 2) { const e = el("div", "tg"); for (const q of closer(this.X, 0, o.L).slice(0, max)) if (q.done || q.left <= 2) e.append(el("span", q.done ? "d" : q.left === 1 ? "w" : "", q.done ? q.n + "!" : q.n)); return e.children.length ? e : null; },
  see(c, f, seal) { return T.ahead(G, (Z) => { Z.deck = []; return M.play(Z, 0, c, f, seal); }); },
  draw() {
    if (!this.mode || !G) return; this.wash(); const { sel, O, X } = this;
    if (this.mode === "pick") { const { h, c, n } = this.q, own = c < 0; for (const f of G.field) node(f).classList.add(h.includes(f) ? "aim" : "dim"); if (P.help) for (const f of h) { const t = this.tags({ L: own ? [f] : [c, f] }); if (t) node(f).append(t); } return void tip(own ? `<span>場の好きな札を取る</span><span class="w">あと${M.ULT.kumo.ask - n}枚</span>` : `<span>${nameOf(c)}</span><span class="w">どっちを取る?</span>`); }
    const H = G.p[0].hand; for (const c of H) { const n = node(c), o = O.get(c) || []; n.classList.add("hand"); can(c, o.length > 0 || !!M.KA[M.kaOf(c)]?.good); if (P.help && o.length && (sel === null || sel === c)) { const b = o.map((x) => [x, closer(X, 0, x.L)[0]?.v || 0]).sort((a, z) => z[1] - a[1])[0][0], t = this.tags(b, sel === c ? 2 : 1); if (t) n.append(t); } if (sel !== null && sel !== c) n.classList.add("dim"); }
    hand0(); if (sel === null) { hud(); return void tip(H.some((c) => c > 47 || O.get(c)?.length) ? "" : "<span>合う札なし 1枚を場へ</span>"); } const o = O.get(sel), s = M.canSeal(G, sel), chip = (c, t) => `<span class="m" style="--c:${c}">${t}</span>`;
    if (sel > 47) { const d = M.KA[M.kaOf(sel)]; for (const c of G.field) node(c).classList.toggle("dim", d.m !== "天"); hud(this.see(sel)); return void tip(chip(mix(d.c, 0.62), d.t) + `<span class="d">${d.good ? "もう一度で使う" : "もう一度で捨てる"}</span>`); }
    for (const c of G.field) node(c).classList.add("dim"); for (const x of o) for (const c of x.L.slice(1)) { const n = node(c); n.classList.remove("dim"); n.classList.add("aim"); if (P.help && o.length > 1) { const t = this.tags(x); if (t) n.append(t); } } if (s) for (const c of G.field) if (!o.some((x) => x.L.includes(c)) && M.canSeal(G, sel, c)) { node(c).classList.remove("dim"); node(c).classList.add("fu"); }
    const od = this.odd(sel), fu = s ? chip("#7a3df0", "狙いを封じる") : ""; if (!o.length) { hud(); return void tip(`<span>${nameOf(sel)}</span>${od}<span class="d">もう一度で場へ</span>${fu}`); } if (o.length > 1) { hud(); return void tip(`<span>どれを取る?</span>${od}${fu}`); }
    const v = this.see(sel, o[0].f), all = v.H.reduce((a, b) => a + b, 0), got = o[0].L.slice(1).filter((c) => G.aim[c] && G.aim[c].x !== "saka").reduce((a, c) => a + M.back(G, G.aim[c]), 0), mk = o[0].L.map((c) => mkOf(B.p[0], c)).filter(Boolean)[0], q = closer(X, 0, o[0].L)[0], more = [od, v.hit ? `<span class="s r">自分に-${v.hit}</span>` : "", got ? `<span class="d">狙いを返す</span>` : fu, mk ? chip(MG[mk][1], def(mk, G.p[0].id).s) : "", P.help && q ? `<span class="${q.done ? "d" : "w"}">${q.n} ${q.done ? (q.more ? `+${q.more}文` : "完成") : "あと" + q.left}</span>` : ""].filter(Boolean).slice(0, 2);
    hud(v); tip(`<span>${o[0].L.length > 2 ? "ぜんぶ取れる" : nameOf(o[0].f) + "を取る"}</span><span class="w">敵に${all}</span>${more.join("")}`);
  },
  // 読まれている札と、月が化けた札の一言
  odd(c) { const m = G.bake[c], a = G.aim[c]; return (M.read(G, c) ? `<span class="m" style="--c:${M.DO.yomu.c}">読まれて狙い+${G.read.v}</span>` : "") + (a ? `<span class="m" style="--c:${M.DO.tsuma.c}">出せば狙いを返す</span>` : "") + (m === undefined ? "" : `<span class="m" style="--c:${M.DO.baka.c}">${m + 1}月に化けている</span>`); },
  choose(c, f) { const o = this.O.get(c); if (f != null) { const x = o.find((q) => q.L.includes(f)); return x ? this.fin(c, x.f) : M.canSeal(G, c, f) ? this.fin(c, f, true) : void sfx("no"); } if (o.length > 1) return void sfx("no"); this.fin(c, o[0]?.f); },
  fin(c, f, seal) { this.off(true); flying = c; sent++; G.p[0].hand = G.p[0].hand.filter((q) => q !== c); link(); hand0(); const t = f != null ? spot(f) : null; put(c, t ? t[0] - L.ox + 5 * L.u : L.W * 0.5, t ? t[1] + 7 * L.u : L.fy1, L.fs * 1.12, 6, 45, true, 150); sfx("card", { vol: 0.6 }); send({ t: "play", c, f: f ?? null, ...(seal && { s: 1 }), k: sent }); if (tut) guide(""); hud(); status(); },
  give(c = this.sel) { if (!G || !M.canPass(G, 0) || this.mode !== "play" || c === null) return false; this.pick(null); this.off(); sfx("card"); send({ t: "pass", c }); return true; },
};
const hand0 = () => { if (G) place(B); };
// 斬る相手を選ぶ
const aimAt = (f) => { if (!G || G.foes[f]?.life <= 0) return; target = f; G.p[0].to = f; send({ t: "to", f }); sfx("tick"); const [x, y] = T.foeAt(f); ring(x, y, T.HUE[f], 60, 8); ctl.mode === "play" ? ctl.draw() : hud(); };
// 相棒が見ている札。選んでいる札、取れる手札、取れる場の札を相棒の色で光らせる。自分の光り方と同じ
function eyes() {
  if (!G) return; const p = G.p[1], go = !!p && state === "think" && p.left > 0, up = go && p.hand.includes(B.up) ? B.up : null, O = go ? new Map(p.hand.map((c) => [c, opts(c, 1)])) : null, mine = up !== null ? O.get(up) : [], aim = new Set(p && view === "other" && G.eye ? G.eye : mine.flatMap((o) => o.L.slice(1)));
  for (const c of every()) { const n = node(c), at = p?.hand.includes(c); n.classList.toggle("ca2", !!(at && O?.get(c)?.length)); n.classList.toggle("se2", up === c); n.classList.toggle("di2", !!at && up !== null && up !== c); const t = aim.has(c); n.classList.toggle("ai2", t); const e = $(".pe", n); if (t && !e) n.append(el("div", "pe", "相棒")); else if (!t) e?.remove(); }
  if (ctl.mode || !p || view === "decide") return; if (up === null) return void tip(view === "other" && G.eye ? '<span class="s">相棒</span><span>どれを取るか選んでいる</span>' : ""); const X = mine.length === 1 ? mine[0].L : null, q = X ? closer(M.seen(G, 1), 0, X) : []; tip(`<span class="s">相棒</span><span>${up > 47 ? nameOf(up) + " " + M.KA[M.kaOf(up)].t : !mine.length ? nameOf(up) + "を場へ" : !X ? nameOf(up) + "で取る" : X.length > 2 ? "ぜんぶ取れる" : nameOf(mine[0].f) + "を取る"}</span>` + (P.help ? q.slice(0, 1).map((x) => `<span class="${x.done ? "d" : "w"}">${x.n} ${x.done ? (x.more ? `+${x.more}文` : "完成") : "あと" + x.left}</span>`).join("") : ""));
}
// 頼みごと。相棒の手札は「出して」「ちょうだい」、場の札は「取って」
function wish(c) { const p = G.p[1]; if (!p) return look(c); if (p.hand.includes(c)) return T.wishBox(G, c, [["out", "出して"], ...(M.canPass(G, 1) ? [["give", "ちょうだい"]] : [])]); if (G.field.includes(c)) return T.wishBox(G, c, [["take", "取って"]]); look(c); }
const inside = (e) => S.co && G && S.G === B && !$("#game").hidden && !near0(e).closest?.("button,.wish,.guide,.kq") && !near0(e).closest?.(".ov"), at = (e) => { const n = near0(e).closest?.(".k"); return n ? +n.dataset.c : under(e.clientX, e.clientY); };
$("#game").addEventListener("pointerdown", (e) => {
  if (!inside(e) || e.button > 0) return; clearTimeout(ctl.hold); const c = at(e), own = c !== null && G.p[0].hand.includes(c); if (ctl.mode === "play" && own) { e.preventDefault(); ctl.drag = { c, x: e.clientX, y: e.clientY, was: ctl.sel === c, on: false }; if (ctl.sel !== c) { ctl.pick(c); sfx("card", { rate: 1.1 }); ctl.draw(); } } else ctl.touch = { c, x: e.clientX, y: e.clientY };
  if (c !== null) ctl.hold = setTimeout(() => { if (ctl.drag?.on || !(ctl.drag || ctl.touch)) return; ctl.drag = ctl.touch = null; if (G?.field.includes(c) && G.p[1]) wish(c); else if (G && !G.deck.slice(G.top || 0).includes(c)) look(c); }, 480);
});
addEventListener("pointermove", (e) => { const d = ctl.drag || ctl.touch; if (!d || !G) return; if (!d.on && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 12) return; clearTimeout(ctl.hold); if (d !== ctl.drag) return; d.on = true; put(d.c, e.clientX - L.ox, e.clientY - 30 * L.u, 1.1, 0, 60, true, 0); });
addEventListener("pointercancel", () => { clearTimeout(ctl.hold); ctl.touch = null; if (ctl.drag) { ctl.drag = null; ctl.draw(); } });
addEventListener("pointerup", (e) => {
  clearTimeout(ctl.hold); const d = ctl.drag, t = ctl.touch; ctl.drag = ctl.touch = null; if (!S.co || !G || S.G !== B) return; const O = ctl.O;
  if (d) {
    if (ctl.mode !== "play" || !O?.has(d.c)) return hand0(); if (!d.on) return void (d.was && ctl.choose(d.c)); const Q = L.pal, X = e.clientX - L.ox, Y = e.clientY; if (M.canPass(G, 0) && X > Q.x && X < Q.x + Q.w + 9 && Y > Q.y - 10 && Y < Q.y + Q.h) return void ctl.give(d.c); if (Y > (L.wide ? L.hy - L.bh * 0.7 : L.me.y)) return ctl.draw();
    let f = null, m = L.fw * 0.95; for (const c of G.field) { const [x, y] = spot(c), k = Math.hypot(x - e.clientX, y - Y); if (k < m) { m = k; f = c; } } const o = O.get(d.c); if (f !== null && (o.some((q) => q.L.includes(f)) || M.canSeal(G, d.c, f))) return ctl.choose(d.c, f); if (o.length > 1) { sfx("no"); return ctl.draw(); } return ctl.choose(d.c);
  }
  if (!t || !inside(e)) return; const c = at(e); if (c !== t.c) return; if (ctl.mode === "pick" && ctl.q.h.includes(c)) { ctl.off(); send({ t: "pick", v: c }); return status(); } const { sel } = ctl, drop = () => { ctl.pick(null); ctl.draw(); };
  if (c === null) return void (ctl.mode === "play" && sel !== null && drop()); if (!G.field.includes(c)) return G.p[1]?.hand.includes(c) ? wish(c) : G.deck.slice(G.top || 0).includes(c) ? undefined : look(c); if (ctl.mode !== "play") return wish(c); if (sel !== null && (O.get(sel).some((q) => q.L.includes(c)) || M.canSeal(G, sel, c))) return ctl.choose(sel, c);
  const H = G.p[0].hand, m = H.find((h) => O.get(h).some((q) => q.L.includes(c))) ?? H.find((h) => M.canSeal(G, h, c)); if (m !== undefined) { ctl.pick(m); sfx("card", { rate: 1.1 }); ctl.draw(); } else if (sel !== null) drop(); else wish(c);
});

/* ---- 進行 ---- */
// 初めての1戦だけの案内
const STEP = [() => "<b>赤い数字は敵の狙い</b><br>同じ月の手札で取れば敵に返る<br>残せば自分が痛い", () => (two() ? "<b>連は2人でつなぐ</b><br>同じ番に続けて取るほど深く斬れる<br>相棒の札を押せば「出して」と頼める" : "<b>続けて取るほど深く斬れる</b><br>手札2枚と山札からめくれる2枚<br>左の「次の札」も読んでおく"), () => "<b>短冊は狙いを封じるお札</b><br>取れない赤い数字の札へ重ねる"], KOI = "<b>役ができた</b><br>「放つ」敵ぜんぶを斬る。取った札はなくなる<br>「こいこい」札を持ったまま倍率+1。敵の狙いも激しくなる";
const hint = (h) => { guide(h); const g = $(".guide", $("#app")); if (g) g.style.cssText = L.wide ? `top:8px;width:${L.lw - 60}px;left:${L.ox + L.lx + L.lw / 2}px` : "top:8px;width:78vw"; };
function coach() { if (tut && tut <= STEP.length) hint(STEP[tut - 1]()); else guide(""); if (tut && tut <= STEP.length) tut++; }
// 自分が動けるか、相棒を待つか
function status() { const p = G.p[1], on = ctl.mode; state = !p ? "" : view === "decide" ? "talk" : view === "other" ? "pick" : p.left > 0 && p.hand.length ? "think" : "done"; whose(on || view === "decide" ? 0 : 1); if (ctl.mode === "play") ctl.draw(); else hud(); }
const bow = (o) => { if (scr?.deci && !o?.deci) T.shutPanel(); scr = o; }; // いま重ねて出している画面
function table(foe) { foeNow = foe; board(foe); flying = fly = target = null; view = state = ""; prev = new Map(); B.hp = G.life; B.whole = true; S.G = B; $("#game").hidden = false; V.clear(); bare(); T.dress(true); T.enemies(G); size(); const F = G.foes.map((f) => f.id); seatMen(G.p[0].id, F[0], G.p[1]?.id, F[1], F[2]); scar(); T.refresh(G); whose(1); hud(); }
const desk = () => { S.G = G = B = null; heat(0); scene(); ctl.mode = ""; T.shutBox(); $("#game").hidden = true; calmly(); purge(); };
let rest = null, stage = "", gate = -1; // gate: 入口をもう見せた層、rest: いまいる寄り道、stage: いま出ている画面
const hush = () => music("tabi"); let healed = ""; // 勝って戻った命。次のお守り選びの見出しに出す
// 思わぬ失敗からの立て直し。1回目は絵の置き場を空けてつなぎ直す。続けて失敗したらページごと読み直し、それでもだめなら案内を出す
let falls = [], lap = 0;
const sweep = () => { for (const e of $("#game").parentNode.querySelectorAll(".c3s,.fl,.pz2,.nw")) e.remove(); }; // かぶせた絵の取り残しを外す
const oops = (e) => {
  const t = performance.now(); console.error(e?.stack || e); if (!S.co) return; sweep(); purge(true); falls = [...falls.filter((x) => t - x < 90000), t]; if (falls.length < 2) return void setTimeout(() => S.co && io.again(), 500); if (io.reborn()) return;
  watchful(false); lap++; turn++; desk(); const o = V.open("low"), p = el("div", "pan", `<h2>画面が止まった</h2><p class="tx">旅の記録は無事。読み直して続きへ</p>`), a = el("button", "btn", "読み直す"), b = el("button", "btn k", "部屋へ戻る"); T.tap(a, () => io.reborn(0) || location.reload()); T.tap(b, () => send({ t: "exit" })); p.append(a, b, el("p", "tx dim", `止まった所 ${String(e?.message || e).replace(/[<>&]/g, "").slice(0, 90)}`)); o.append(p);
};
// 見張り。何も出ないまま止まった時、届いた出来事が進まない時、端末に絵を消された時に立て直す
let guard = 0, blankFor = 0, moved = 0, seen = 0, round = 0, flag = null, eyeg = null, torn = 0, blind = false;
const watchful = (on) => { clearInterval(guard); guard = blankFor = 0; seen = moved = performance.now(); if (on) guard = setInterval(check, 2000); };
const white = () => { if (!eyeg) return true; eyeg.clearRect(0, 0, 1, 1); eyeg.drawImage(flag, 200, 100, 9, 9, 0, 0, 1, 1); return eyeg.getImageData(0, 0, 1, 1).data[3] > 20; };
const faded = () => { // 真っ白な紙を1枚置いておき、白いままかを1点だけ見る。新しい紙を2回続けて作れない時も、置き場が空とみなす
  if (flag && !white()) return true; const c = el("canvas"), e = el("canvas"); c.width = 512; c.height = 288; e.width = e.height = 1; const g = c.getContext("2d"); eyeg ||= e.getContext("2d", { willReadFrequently: true });
  if (!g || !eyeg) { purge(true); return ++torn > 1; } torn = 0; if (flag) { c.width = c.height = 0; return false; } g.fillStyle = "#fff"; g.fillRect(0, 0, 512, 288); flag = c; if (!white()) blind = true; return false; };
function check() {
  const t = performance.now(); if (document.hidden || t - seen > 6000 || !io.live()) { seen = moved = t; blankFor = 0; return; } seen = t;
  if (!blind && ++round % 3 === 0) { let lost = false; try { lost = faded(); } catch {} if (lost) { flag = null; torn = 0; return io.reborn() || oops(Error("絵の置き場が空")); } }
  blankFor = G || V.over.firstChild || $(".fl,.pz2,.nw,.c3s") ? 0 : blankFor + 1; if (blankFor > 3) { blankFor = 0; return io.reborn() || oops(Error(`空の画面 ${stage}`)); } if (!queued()) moved = t; else if (t - moved > 25000) { moved = t; oops(Error(`進まない ${stage}`)); }
}
// 旅の記録。地図の知らせが届いたらすぐ残す。このあと絵でつまずいても続きから遊べる
const jotted = (q) => { if (q?.t !== "road" || !q.save || !q.kit) return; const n = q.kit.p.filter((p) => p && !p.out).length > 1 ? 2 : 1; box((q.save.s > 0 || q.save.f > 0) && { n, i: n > 1 ? seatNo : 0, d: q.save }, q.kit.day); };
// 戦いの曲。層の主と強敵には専用の曲、ふつうの敵は段ごとに場所の曲と入れかわり
const tune = (f) => tuneOf(M, f, K.step); // step: 層の中の段
// 曲の重ね。こいこいの間、半分まで弱った主、命の4分の1を持っていく狙いの前に全部重なる
const heated = () => (G.koi || G.foes.some((f) => M.BOSS.includes(f.id) && f.life > 0 && f.life <= f.max / 2) || M.due(G) >= G.life / 4 ? 1 : G.life <= G.max * 0.3 || G.foes.some((f) => f.rage && f.life > 0) ? 0.6 : 0);
async function gift(q) {
  rest = null; stage = "gift"; desk(); hush(); if (q.done) return bow(U.idle("相棒を待っている", bag())); const H = { me: K.p[0].id, ch: [...K.p[0].ch], lv: K.p[0].lv }, my = ++turn, B = bag(), go = async (k, o) => { const a = await V.reward(H, k, q[k][0], { again: (_, n) => q[k][n], times: q[k].length - 1, G: B, heal: healed, ...o }); return my === turn ? a : new Promise(() => {}); }; bow(null);
  const c = await go("ch", { n: q.n }), k = q.mk && (await go("mk")); healed = ""; send({ t: "got", c, m: k ? q.mk.flat().indexOf(k) : 0 });
}
const ids = () => K.p.map((p) => p.id), mapOf = (q, o = {}) => chart(q, { T: atlas.m, trail: atlas.a, K, two: two(), ids: ids(), bag: bag(), ...o });
function face(q) { // 地図、秘宝選び、寄り道
  if (stage === "road" && q.t !== "road") sfx(q.k === "fire" ? "fire" : q.ev === "ten" ? "ten" : "foot"); stage = q.t; rest = q.t === "stop" ? q : null; desk(); turn++; hush(); if (q.t === "road") { atlas = { m: q.save.m, a: q.save.a }; bow(mapOf(q, { send })); } else if (q.t === "trove") bow(U.trove(q, K, two(), bag(), send)); else bow(U.stop(q, K, me(), two(), bag(), send));
}
// 届いた番号を手元の並び(0 自分、1 敵、2 相棒)に直す
function mend(q) { const f = (o) => o && o.i === 1 && (o.i = 2); f(q); q.fx?.forEach(f); return q; }
async function trip(m) {
  const my = ++lap; seatNo = m.me; jotted(m.now); watchful(true); sent = m.v?.k0 || 0; tut = P.co ? 0 : 1; K = m.kit; M.wear(true, K.fl || 0); view = ""; atlas = null; gate = m.ph === "lead" ? -1 : K.fl; if (m.now) mend(m.now); if (m.ph === "lead") { if (!m.set[m.me]) { music("select"); ready("tabi"); const at = ++turn; V.lead(P, Infinity, "これで行く", "相棒を待っている").then((id) => { if (at !== turn) return; keep(); send({ t: "lead", id }); }); } else bow(U.idle("相棒が選んでいる")); }
  if (m.ph === "fight") { table(m.foe); sync(m.v); make(G.mk, {}, G.p[0].id); summonOdd(); stain(B); if (m.now.t === "wait" && m.now.c >= 0) { fly = m.now.c; sync(m.v); const [x, y] = deckAt(); put(fly, x + 6 * L.u, y - 14 * L.u, L.fs * 1.2, 0, 44, true, 0); } prev = new Map(M.score(G).L.map((y) => [y.k, y.pts])); B.hp = G.life; B.whole = false; scar(); music(tune(m.foe)); lay(true); hud(); post(m.now); } else if (m.now) post(m.now);
  for (;;) {
    const q = await next(); pace(); stop(); if (my !== lap) throw out; moved = performance.now(); while (ctl.drag?.on) await nap(40); if (q.kit) { K = q.kit; M.wear(true, K.fl || 0); C3.want(["dai", ...K.p.map((p) => p.id).filter(Boolean)]); }
    if (q.v && G) { // 戦いの出来事
      if (["go", "wait", "decide"].includes(q.t)) { arm(q); continue; } if (scr?.deci) { guide(""); bow(null); }
      if (q.t === "play" || q.t === "draw") fly = q.c; else if (["take", "lay", "seal", "ka"].includes(q.t)) fly = null; if (q.t === "play" && !q.i) { sync({ ...q.v, k0: -1 }); await show(q); flying = null; } else { sync(q.v); view = ""; await show(q); } stop(); if (ctl.mode) ctl.on(ctl.mode, ctl.q); else status(); continue;
    }
    if (q.t === "nod") { scr?.nod?.(q.say); if (q.say[1]) sfx("ding", { vol: 0.5 }); continue; }
    if (q.t === "wish") { if (!G) continue; G.wish = B.wish = q.w; T.marks(G); const w = q.w[1]; if (q.i === 2 && w) { T.bubble(`${nameOf(w.c)}を${{ out: "出して", give: "ちょうだい", take: "取って" }[w.k]}`); sfx("call", { vol: 0.5 }); buzz(12); } continue; }
    if (q.t === "lift") { if (G?.p[1]) { B.up = q.c; if (!ctl.drag?.on) place(B); eyes(); } continue; }
    if (q.t === "who") { if (q.set[seatNo] && two() && !q.set[1 - seatNo]) { V.clear(); bow(U.idle("相棒が選んでいる")); } else if (two() && !q.set[seatNo]) pop(innerWidth / 2, 70, `相棒 ${T.nmOf(K.p[1].id)}`, { size: 24, ms: 1800, up: 8 }); continue; }
    if (q.t === "gift") { gift(q).catch(oops); continue; } if (["road", "stop", "trove"].includes(q.t)) { if (q.t === "road" && q.save.s >= R.LAST - 2) { const o = q.save.m.at(-1)[0]; near("b_" + (o.i ?? o.id)); } if (q.t === "road" && gate !== q.save.f) { turn++; desk(); V.clear(); bow(null); hush(); purge(true); await U.floor(q.save.f, q.save.m.at(-1)[0].i ?? q.save.m.at(-1)[0].id, q.save.f ? `命の上限+${R.MORE} 命が戻った` : ""); gate = q.save.f; stop(); } face(q); continue; } if (q.t === "picked") { scr?.mark?.(q.pick); if (q.pick[1] >= 0) sfx("tick"); continue; }
    if (q.t === "lot") { await scr?.lot?.(q.v, q.pick, wait); stop(); continue; } if (q.t === "look") { scr?.look?.(q.s, q.v); continue; } if (q.t === "prize") { turn++; await U.prize(q.k); stop(); continue; }
    if (q.t === "done") { turn++; V.clear(); bow(rest ? U.stop({ ...rest, done: 1 }, K, me(), true, bag(), send) : U.idle("相棒を待っている", bag())); continue; } if (q.t === "mate") { scr?.life?.(K, q.rel); if (rest) rest.rel = q.rel; pop(innerWidth / 2, 66, "相棒 " + q.s, { size: 22, ms: 1600, up: 8, col: GOLD }); sfx("tick"); continue; }
    if (q.t === "news") { turn++; await U.result(q, K, scr); stop(); continue; }
    if (q.t === "meet") { turn++; stage = ""; ready(tune(q.foe)); desk(); V.clear(); bow(null); foeNow = q.foe; await V.versus(K.p[0].id, q.foe.id, two() ? K.p[1].id : null, ["gate", { rate: M.BOSS.includes(q.foe.id) ? 0.86 : 1 }]); stop(); table(q.foe); for (const id of new Set(q.foe.L.map((f) => f.id))) if (D.meet(id)) { hit(D.cho()); await U.greet(id, two()); stop(); } music(tune(q.foe)); continue; }
    if (q.t === "won") { if (G && B.whole) hit("mamo"); const was = G?.life; healed = q.boss && K.life === K.max ? `命 全快 ${K.life}/${K.max}` : was === undefined ? "" : K.life > was ? `勝って命+${K.life - was} <small>${K.life}/${K.max}</small>` : `命は満タン`; if (G) { G.life = K.life; G.max = K.max; G.aim = {}; hud(); const [x, y] = T.meAt(); if (q.rest) pop(x + 30 * L.u, y - 30 * L.u, "命+" + q.rest, { col: "#7dff9e", size: 34 }); sfx("heal"); await nap(q.boss ? 900 : 620); } if (tut) { tut = 0; P.co = 1; keep(); } continue; }
    if (q.t === "bye") { pop(innerWidth / 2, innerHeight * 0.4, "ここから1人<small>敵も1人分に軽くなる</small>", { size: 30, ms: 2200, up: 6 }); if (G?.p[1]) { alone(); place(B, true); hud(); } continue; }
    if (q.t === "over") { desk(); turn++; watchful(false); box(null, q.day); if (q.won) { music("win"); sfx("fanfare"); } else hush(); U.ending(q, K.p[0].id, q.names, send, q.day ? { top: note(q) } : q.won ? D.clear(q.deep, K.p[0].id) : null, seatNo === 0); if (q.won) hit(...D.won(q.deep, q.who.length > 1), ...(q.day ? round3(q.day) : [])); await race(new Promise(() => {})); }
  }
}
// 自分の出番、相棒の札選び待ち、放つかこいこいか
function arm(q) {
  fly = q.t === "wait" && q.c >= 0 ? q.c : null; sync(q.v); view = q.t === "decide" ? "decide" : q.t === "wait" && q.i ? "other" : ""; if (q.t !== "decide" && scr?.deci) { guide(""); bow(null); } G.eye = q.t === "wait" && q.i ? q.h : null; lay(); stain(B);
  if (q.t === "wait" && !q.i) ctl.on("pick", q); else if (q.t !== "decide" && G.p[0].left > 0 && G.p[0].hand.length && flying === null) { ctl.on("play"); if (q.late) pop(T.axis(1), L.me.y, "場が変わった もう一度", { size: 24, ms: 1500, up: 6 }); } else ctl.off();
  if (q.t === "decide") { T.shutBox(); tip(""); if (scr?.deci) scr.nod(q.say); else { const E = T.decide(G, { must: q.must, say: q.say }); E.see = { H: E.A.H, due: M.due(G) + (G.doku || 0) }; bow(E); act(0, "cast"); act(2, "cast"); sfx("yaku1", { vol: 0.6 }); place(B); } if (!P.koi2) { P.koi2 = 1; keep(); hint(KOI); pin(); } } if ((ctl.mode || view === "decide") && !queued()) { sfx("ding", { vol: 0.35 }); buzz(12); } status();
}
export const michi = (o) => ((io = o), {
  begin(m) { summon(); M.wear(true); S.co = T.hooks({ send, two: () => !!K && two(), give: () => ctl.give(), choose: aimAt, map: () => (atlas && !G ? () => mapOf({ W: [] }) : null), quit: () => document.getElementById("exit").click(), rank: () => (M.BOSS.includes(foeNow?.id) ? [M.LASTS.includes(foeNow.id) ? "最後の主" : "層の主", GOLD] : foeNow?.hard ? ["強敵", GOLD] : ["妖怪", "#ffb3bd"]) }); run(() => trip(m)).catch(oops); },
  snap(m) { for (const q of m.q) { mend(q); jotted(q); if (q.t !== "yell") post(q); else if (G) { T.bubble(T.CALL[q.n]); sfx("call", { vol: 0.5 }); act(2, "cast"); } } },
  over: (m) => { post({ ...m, t: "over", names: o.room().cast.map((p) => p.name) }); return new Promise(() => {}); }, // 結果は自分の画面で出す
  stop() { watchful(false); lap++; sweep(); C3.drop(); ctl.mode = ""; clearTimeout(ctl.hold); G = B = null; turn++; halt(); T.dress(false); S.co = null; M.wear(false); purge(true); }, resume() {}, unbook() {},
  bye: () => (K && two() ? "相棒はそのまま1人で続ける" : box(undefined, K?.day)?.d ? "ロビーの「続きから」で再開できる" : "記録はまだない。次は最初から"), early: () => true,
  // 記録。人数が同じ時だけ続きから遊べる
  saved(n, day) { const s = box(undefined, day); return s?.n === n && s.d?.v === 3 && (!day || s.d.y === day) ? { t: (s.d.e ? M.nth(s.d.e) + " " : "") + R.place((s.d.f || 0) * (R.LAST + 1) + s.d.s) + "から", load: (at) => { const d = { ...s.d, p: [...s.d.p] }; if (n > 1 && at !== s.i) d.p.reverse(); return d; } } : null; },
  deep: D,
  peek: () => ({ G, B, K, ctl, S, L, scr, U, T, M, R, spot, bits, P, atlas, state, view }),
});
