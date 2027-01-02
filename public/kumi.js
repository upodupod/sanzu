// 道連れ・山札組: 画面の進行。サーバーから届く出来事を順に見せる。2人が同時に動けるよう、手札を選んでいる間も相棒の動きは流れ続ける
import { MORE } from "./oni-core.js";
import { RELIC as GLYPH } from "./michi-gear.js";
import * as M from "./kumi-core.js";
import * as R from "./kumi-road.js";
import * as T from "./kumi-table.js";
import * as U from "./kumi-ui.js";
import { chart } from "./michi-map.js";
import { WIDE, word } from "./michi-road.js";
import { floor, idle, prize, result, trove } from "./michi-ui.js";
import { summon } from "./yokai.js";
import { GOLD, RED } from "./punk.js";
import { $, L, S, banner, bare, bolt, burst, can, clear, deckAt, el, every, flash, fresh, grow, line, men, node, place, pop, put, rays, ring, seatMen, shake, size, slash, spot, under, wait, whose } from "./oni-table.js";
import * as V from "./oni-sheets.js";
import { P, buzz, calmly, guide, halt, keep, nap, near0, next, out, pace, post, queued, race, run, stop, tip } from "./oni-play.js";
import { burn, crush, koiban, land, petals, yakuban } from "./oni-fx.js";
import { chime, finale, heat, music, near, ready, scene, sfx, stab } from "./sound.js";
import { sceneOf, tuneOf } from "./michi-tune.js";
import * as C3 from "./cut.js";
import { purge } from "./spare.js";

const MINT = T.MINT, NAME = "sanzu-kumi";
const box = (v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(NAME)); v ? localStorage.setItem(NAME, JSON.stringify(v)) : localStorage.removeItem(NAME); } catch {} return null; };
let io = null, G = null, B = null, K = null, seatNo = 0, sent = 0, flying = null, tut = 0, scr = null, turn = 0, view = "", atlas = null, foeNow = null, target = null, state = "", lastBy = 0, healed = "", stage = "", gate = false, log = []; // G: 戦いの様子(kumi-core.js の形)、B: 共用の台に渡す形、flying: 出したばかりでまだ返事が来ていない自分の札、atlas: 地図、target: 選んだ斬る相手
const air = new Set(); // いま宙に浮いている札。並べ直しても動かさない
const send = (o) => io.send(o), two = () => !!K?.p[1] && !K.p[1].out, man = (i) => (i ? 2 : 0), act = (i, a) => men[man(i)]?.act(a), foeAct = (f, a) => men[T.slotOf(f)]?.act(a), from = (i) => T.seatAt(i), pair = () => two() && !!G?.p[1] && !G.p[1].out;

/* ---- 手元の様子 ---- */
function table(foe, v) {
  foeNow = foe; G = { foes: [], p: [], aim: {}, C: {}, cap: [], rel: [] }; B = { co: 1, core: G, ground: M.FOE[foe.id].home, story: [], log: [], up: null, sel: null, p: [], wish: [], rest: 0 }; flying = target = null; view = state = ""; air.clear(); log = []; sync(v); S.G = B; $("#game").hidden = false; V.clear(); bare(); T.dress(true); T.enemies(G); size(); const F = G.foes.map((f) => f.id); seatMen(G.p[0].id, F[0], G.p[1] && !G.p[1].out ? G.p[1].id : undefined, F[1], F[2]); T.refresh(G); hud();
}
// 届いた「自分から見た台」を写す
function sync(v) {
  if (v.k0 >= sent) flying = null; const C = {}; for (const u in v.C) { const [c, x, i, m, b, k, w] = v.C[u]; C[u] = { c, x, i, m, b, k, v: w }; } Object.assign(G, { ...v, C, over: null, id: foeNow?.id, hard: foeNow?.hard, wish: v.wish }); delete G.k0;
  G.p = v.p.map((q, i) => ({ id: K.p[i].id, hand: i ? q.h : q.h.filter((c) => c !== flying), field: q.f, n: q.n, deck: Array(q.n).fill(-1), disc: q.d, u: q.u, left: q.left - (!i && flying !== null && G.C[flying]?.x !== "haya" ? 1 : 0), aid: q.aid, gave: q.gave, end: q.end, rage: q.rage, to: !i && target !== null ? target : q.to, out: q.out, ch: q.ch })); if (G.p[1]?.out) { G.p.length = 1; if (men[2]) { men[2] = null; S.co?.layout(); } }
  B.p = G.p.map((p) => ({ id: p.id, hand: p.hand, cap: [], mk: {}, ch: new Set(), lv: {}, tmp: {} })); if (B.p[1]) B.p = [B.p[0], { ...B.p[1], out: true }, B.p[1]]; B.wish = G.wish; if (B.up != null && !G.p[1]?.hand.includes(B.up)) B.up = null;
}
// 札が届く前に選んでいた分の下見
const ids = () => K.p.filter((p) => p).map((p) => p.id), desk = () => { S.G = G = B = null; heat(0); scene(); ctl.mode = ""; T.shutBox(); T.shutPanel(); $("#game").hidden = true; calmly(); purge(); };
const kitOf = () => ({ K: G ? { ...K, rel: G.rel, p: K.p.map((p, i) => (p && G.p[i] ? { ...p, ch: G.p[i].ch } : p)) } : K, G }), bar = (e, map = true) => U.tools([["山札", `${K.p[0].deck.length}枚`, () => U.kit(kitOf())], ["役と技", "一覧", () => U.yaku(null)], ...(map && atlas ? [["地図", "この先", () => mapOf({ W: [] })]] : [])]);

/* ---- 見せ方 ---- */
const passing = () => ctl.mode === "play" && ctl.sel !== null && M.canPass(G, 0);
function hud(see, plus) { if (!G || !B) return; T.strip(plus); burn(!!G.bet); heat(heated()); scene(...sceneOf(M, G, G.bet ? 1 : 0)); T.refresh(G); T.hud(G, see, { state, pass: passing(), on: ctl.mode === "play" }); eyes(); }
const lay = (now) => place(B, now);
// 戦闘ログ。番ごとに1つ
function jot(q) {
  if (!log.length || (q.t === "turn" && log.at(-1).n !== G.turn)) log.push({ n: G.turn || 1, rows: [] }); const D = log.at(-1), i = ["hit", "deed", "junk"].includes(q.t) ? 2 : q.i ?? D.rows.at(-1)?.i ?? 0; let r = D.rows.at(-1); if (!r || ["play", "ult", "pass"].includes(q.t) || r.i !== i) D.rows.push((r = { i, s: [], hp: "" })); const t = (s) => r.s.push(s), n = (c) => M.titleOf(G.C[c] || { c: 0 });
  if (q.t === "play") t(`${q.s !== q.i ? "助太刀 " : ""}${n(q.c)}${q.f === undefined ? "を場へ" : ""}`); else if (q.t === "draw") t(`／めくって ${n(q.c)}`); else if (q.t === "take") t(`→${q.L.slice(1).map(n).join("・") || n(q.L[0])}`); else if (q.t === "harm") { const k = { cut: "斬り", back: "返し", all: "全体", skill: "技", ven: "毒" }[q.by], p = r.s.at(-1), m = new RegExp(`^${k} (\\d+)$`).exec(p || ""); m ? (r.s[r.s.length - 1] = `${k} ${+m[1] + q.n}`) : t(`${k} ${q.n}`); } else if (q.t === "yaku") t(`【${M.YAKU[q.y].n}】`); else if (q.t === "koi") t("こいこい"); else if (q.t === "hit2") t(`こいこい成功 ×${q.m}`); else if (q.t === "miss") t("こいこい外れ"); else if (q.t === "ult") t("奥義 " + M.ULT[q.id].n); else if (q.t === "pass") t(`${n(q.c)}を渡した`); else if (q.t === "slay") t("撃破"); else if (q.t === "ward") t(`守り+${q.n}`); else if (q.t === "heal") t(`命+${q.n}`); else if (q.t === "pay") t(`命-${q.n}`); else if (q.t === "hit") t(`狙い ${q.d + q.w}${q.w ? ` 守り${q.w}` : ""}`); else if (q.t === "deed") t(q.k === "juzu" ? "技は不発" : M.DO[q.k].n); if (["hit", "heal", "pay"].includes(q.t)) r.hp = "命" + G.life;
}
const bitOf = (c) => { const b = M.bitsOf(G.C[c]); return b & 8 ? 8 : b & 4 ? 4 : b & 2 ? 2 : 1; }, KS = { 1: "play", 2: "take2", 4: "take4", 8: "take8" };
async function show(q) {
  const { i, t } = q, u = L.u; if (["play", "ult", "draw"].includes(t)) lastBy = i; jot(q);
  if (t === "deal") { ctl.off(); lay(true); hud(); for (const c of every()) { const [x, y] = T.seatAt(0); put(c, x - L.ox, y, 0.3, 0, 1, false, 0); } await nap(30); lay(); for (let n = 0; n < 6; n++) sfx("deal", { at: n * 0.07, rate: 0.95 + n * 0.03, gap: 1 }); return nap(420); }
  if (t === "turn") { ren = 0; state = pair() ? "think" : ""; const N = q.got.flat().filter((c) => c != null).length; lay(); if (N) sfx("deal"); hud(); pop(T.axis(1), L.fy0 - 2 * u, `${q.n}番`, { size: 22, ms: 800, up: 6, col: "#ffe6c0" }); return nap(N > 3 ? 380 : 220); }
  if (t === "aim") return aim(q);
  if (t === "play") { air.add(q.c); if (q.c === flying) return nap(50); grow([q.c]); const Y = q.s ? L.pf.y + L.pf.h / 2 : L.fy1 - L.fh * 0.5, at = q.f !== undefined && node(q.f) ? spot(q.f) : [L.ox + L.W * 0.55, Y]; if (i) { state = "done"; act(1, "atk"); } put(q.c, at[0] - L.ox + 5 * u, at[1] + 6 * u, q.s ? 0.68 : L.fs * 1.1, 4, 46, true); sfx("card"); return nap(i ? 300 : 160); }
  if (t === "draw") { air.add(q.c); grow([q.c]); const [x, y] = i ? [L.pf.x + 20 * u, L.pz.y + 30 * u] : deckAt(); if (!node(q.c).dataset.x) T.board(); put(q.c, x, y, i ? 0.5 : L.fs, 0, 44, false, 0); void node(q.c).offsetWidth; put(q.c, x + 8 * u, y - 12 * u, i ? 0.8 : L.fs * 1.2, 0, 44, true); sfx("flip", { vol: i ? 0.6 : 1 }); return nap(i ? 240 : 250); }
  if (t === "lay") { air.delete(q.c); lay(); sfx("put", { vol: i ? 0.5 : 0.8 }); hud(); return nap(i ? 120 : 170); }
  if (t === "wash") { lay(); return nap(40); } if (t === "take") return take(q); if (t === "harm") return harm(q); if (t === "slay") return slay(q); if (t === "yaku") return made(q); if (t === "skill") return skill(q); if (t === "ult") return ult(q); if (t === "deed") return deed(q);
  if (t === "heal") { const [x, y] = T.meAt(); sfx("heal", { vol: 0.7 }); ring(x, y, "#5fe08a", 60, 8); pop(x + 40 * u, y - 14 * u, `命+${q.n}`, { size: 28, col: "#7dff9e" }); hud(); return nap(130); }
  if (t === "ward") { const [x, y] = T.meAt(); sfx("block", { vol: 0.6 }); ring(x, y, "#4fa8ff", 70, 9); pop(x + 44 * u, y + 10 * u, `守り+${q.n}`, { size: 26, col: "#9fd0ff" }); hud(); return nap(130); }
  if (t === "pay") { const [x, y] = T.meAt(); sfx("hurt", { vol: 0.6 }); pop(x + 40 * u, y - 14 * u, `命-${q.n}`, { size: 26, col: "#ff8a9a" }); hud(); return nap(130); }
  if (t === "ven") { const [x, y] = T.foeAt(q.f); sfx("splash", { vol: 0.6 }); burst(x, y, ["#c86bff", "#7dff5a", "#3a1060"], 12, 220, "wisp"); pop(x, y - 30 * u, `<small>毒</small>+${q.n}`, { size: 24, col: "#c9f", ms: 800 }); hud(); return nap(110); }
  if (t === "ash") { for (const c of q.L) { air.delete(c); if (node(c)) { const [x, y] = spot(c); burst(x, y, ["#ff7a1a", GOLD, "#300"], 14, 240, "ember"); } } sfx("fire", { vol: 0.5 }); lay(); hud(); return nap(160); }
  if (t === "copy") { pop(T.axis(1), L.fy0 + 10 * u, `${M.titleOf(q.k)}が1枚増えた`, { size: 20, ms: 1000, up: 8, col: M.FX.utsu.c }); return nap(60); }
  if (t === "gear") { const D = M.RELIC[q.k] || M.CHARM[q.k] || M.FX[q.k]; if (M.RELIC[q.k]) T.flare(q.k); sfx("tick"); pop(T.axis(1), L.fy0 + 12 * u, `${D.n}<small>${q.k === "tsuru" ? "命15で踏みとどまった" : D.t}</small>`, { size: 24, ms: 1300, up: 8, col: GOLD }); hud(); return nap(q.k === "tsuru" ? 700 : 180); }
  if (t === "get") { lay(); sfx("deal"); if (!i) { fresh(q.L); setTimeout(() => S.G && fresh(), 1800); } hud(); return nap(200); }
  if (t === "mix") { sfx("deal"); if (!i) pop(L.ox + deckAt()[0] + 40 * u, L.fy0 + 6 * u, "山札をまぜ直した", { size: 17, ms: 1000 }); lay(); return nap(90); }
  if (t === "koi") { act(0, "cast"); act(1, "cast"); hud(); await koiban(0, G.bet?.m || 2, !!men[2]); stop(); return hud(); }
  if (t === "hit2") { sfx("kiwami"); flash(GOLD, 0.4); shake(1); rays(T.axis(1), L.fy0 + L.fh, GOLD, 260, 0.8); hud(); return banner(`こいこい成功 ×${q.m}`, `${M.YAKU[q.a].n}と${M.YAKU[q.b].n}が${q.m}倍`, "g", 900); }
  if (t === "miss") { sfx("nagare"); hud(); pop(...T.chipAt(q.y), `${M.YAKU[q.y].n}が消えた<small>次の役ができなかった</small>`, { size: 26, ms: 1500, up: 20, col: "#ff8a9a" }); return nap(420); }
  if (t === "dye") { sfx("mark"); for (const c of q.L) if (node(c)) { const [x, y] = spot(c); ring(x, y, GOLD, 46, 6); burst(x, y, [GOLD, "#fff"], 6, 160); } lay(); hud(); return nap(200); }
  if (t === "pass") { sfx("card"); lay(); const [x, y] = from(i ? 0 : 1); ring(x, y, GOLD, 60, 8); if (i) { pop(T.axis(1), L.hy - L.bh * 0.8, "相棒から1枚", { size: 26, col: GOLD, ms: 1200 }); fresh([q.c]); setTimeout(() => S.G && fresh(), 2000); } hud(); return nap(240); }
  if (t === "hit") return hit(q);
  if (t === "junk") { lay(); hud(); return nap(180); }
  if (t === "win") { ctl.off(); act(0, "win"); act(1, "win"); finale(); burn(false); await nap(220); await banner("撃破", T.nmOf(G.id) + "をたおした", "g", 1200); return nap(100); }
  if (t === "fall") { ctl.off(); act(0, "die"); act(1, "die"); for (const f of M.alive(G)) foeAct(f.i, "win"); music(null); burn(false); sfx("lose"); flash("#fff", 0.7); shake(1.4); await banner("敗北", "命が尽きた", "k", 1300); return nap(200); }
}
// 命が減った
function wound(d, by, heavy) { const u = L.u, [x, y] = T.meAt(), r = d / G.max; act(0, "hurt"); act(1, "hurt"); slash(x + 30 * u, y, -0.25, 200, "#fff", 16); pop(x + 40 * u, y - 18 * u, `<small>${by}</small>-${d}`, { size: 32 + Math.min(30, r * 110), col: "#ff8a9a" }); burst(x + 20 * u, y, [RED, "#fff", "#000"], 12 + Math.min(20, r * 60), 300 + r * 400); shake(0.5 + Math.min(1, r * 3)); flash(RED, 0.18 + Math.min(0.3, r)); sfx(heavy ? "smash" : "hurt"); buzz(20 + Math.min(40, r * 120)); hud(); }
// 敵の狙い。1体ずつ線が飛んで数字が付く。番の途中なら消えた分だけ見せる
let aims = {};
async function aim(q) {
  const A = G.aim, was = aims; aims = A; if (!q.m && Object.keys(was).length) { sfx("swing"); for (const c in was) if (!A[c] && node(+c)) ring(...spot(+c), MINT, 50, 7); T.marks(G); hud(); pop(T.axis(1), L.fy0 + 10 * L.u, "狙いが消えた", { size: 28, col: MINT, ms: 1000 }); return nap(260); }
  const by = {}; for (const c in A) (by[A[c].f] ||= []).push(+c); if (!Object.keys(by).length) { T.marks(G); hud(); pop(T.axis(), L.foe.h * 0.6, "この番は狙われない", { size: 28, col: MINT, ms: 1300, up: 6 }); await nap(300); return coach(); }
  G.aim = {}; for (const f in by) { foeAct(+f, "cast"); const [x, y] = T.foeAt(+f); sfx("lift", { rate: 0.8 + f * 0.1 }); await Promise.all(by[f].filter(node).map((c) => bolt(x, y, ...spot(c), T.hue[f], 0.18))); stop(); for (const c of by[f]) G.aim[c] = A[c]; T.marks(G, true); for (const c of by[f]) if (node(c)) ring(...spot(c), T.hue[f], 42, 6); await nap(50); } G.aim = A; hud(); return coach();
}
// 取った。取った札は役の並びへ飛ぶ
async function take(q) {
  const u = L.u, X = q.L, to = X[1] ?? X[0], sc = q.s ? 0.68 : L.fs; for (const c of X) air.add(c); grow(X); const [x, y] = spot(to), k = Math.max(...X.map(bitOf)), back = X.filter((c) => aims[c]); if (X.length > 1) { put(X[0], x - L.ox + 5 * u, y + 7 * u, sc * 1.12, 6, 46, true, 110); await nap(110); } if (q.i) act(1, "atk"); else act(0, "atk");
  sfx(KS[k], { rate: 1 + Math.min(0.5, G.cap.length * 0.03) }); chime(ren++); petals(to, 8, 220); if (k === 8) { rays(x, y, GOLD, 160, 0.6); flash(GOLD, 0.25); } ring(x, y, back.length ? RED : q.i ? MINT : "#fff", 66, 9); slash(x, y, -0.6, 110, "#fff", 12); shake(0.25); buzz(8); if (q.aid) pop(x, y - 34 * u, "助太刀", { size: 34, col: MINT, ms: 900 }); else if (back.length) pop(x, y - 26 * u, "取り返した", { size: 26, col: GOLD, ms: 800 }); T.called(q.fx, q.i); aims = { ...G.aim }; T.marks(G); lay(); hud(); await nap(90); T.stash(X, 210); await nap(150); for (const c of X) air.delete(c); setTimeout(() => S.G && place(B), 40);
}
async function harm(q) {
  const u = L.u, f = G.foes[q.f], [x, y] = T.foeAt(q.f), r = q.n / f.max, at = from(lastBy), heavy = r >= 0.22; if (q.by === "back") { sfx("bolt", { vol: 0.6 }); await bolt(...at, x, y, GOLD, 0.13); stop(); } else if (q.by === "cut") { act(lastBy, "atk"); sfx("swing", { vol: 0.5, rate: 1.2 }); await land(G.p[lastBy]?.id || G.p[0].id, x, y, 10 + r * 120, lastBy ? MINT : GOLD); stop(); }
  foeAct(q.f, "hurt"); const by = { back: "返し", ven: "毒" }[q.by]; pop(x + (Math.random() - 0.5) * 30 * u, y - (q.by === "back" ? 44 : 14) * u, (by ? `<small>${by}</small>` : "") + q.n, { size: 30 + Math.min(40, r * 90), col: q.by === "back" ? GOLD : q.by === "ven" ? "#9dff7a" : "#fff", ms: 800 }); burst(x, y, [RED, "#fff", "#000"], 8 + Math.min(24, r * 70), 260 + r * 400); ring(x, y, q.by === "back" ? GOLD : RED, 50 + Math.min(80, r * 200), 10); shake(Math.min(1.4, 0.25 + r * 2)); sfx(heavy ? "smash" : "hurt", { vol: 0.8 }); if (heavy) { flash("#fff", 0.3); line(x, y, -0.5, "#fff", 200); } hud(); return nap(["all", "skill", "ven"].includes(q.by) ? 60 : 100);
}
async function slay(q) { const [x, y] = T.foeAt(q.f); foeAct(q.f, "die"); sfx("ko", { vol: 0.8 }); crush(x, y); burst(x, y, [RED, GOLD, "#fff", "#000"], 30, 520, "shard"); if (G.foes.length > 1) pop(x, y, "撃破", { size: 40, col: GOLD, ms: 900 }); aims = { ...G.aim }; hud(); return nap(220); }
// 役ができた。並びから札が飛び出して名乗りを上げる
async function made(q) { const Y = M.YAKU[q.y], X = q.L.slice(0, 6), [x, y] = T.chipAt(q.y); guide(""); for (const c of X) air.add(c); grow(X); lay(); for (const c of X) put(c, x - L.ox, y, 0.24, 0, 46, true, 0); act(q.i, "cast"); await nap(30); await yakuban(B, q.i ? 2 : 0, Y.n, Y.s, X, Y.big ? 2 : 1); stop(); const [dx, dy] = deckAt(); for (const c of X) { if (node(c)) put(c, dx, dy, 0.4, 20, 40, true, 200); air.delete(c); } setTimeout(() => S.G && place(B), 210); hud(); }
// 役の技
async function skill(q) {
  const u = L.u, Y = M.YAKU[q.y], [x, y] = [T.axis(1), L.fy0 + L.fh]; act(q.i, "ult"); pop(x, y, `${Y.n}${q.m > 1 ? `<small>×${q.m}</small>` : ""}<small>${M.wordOf(G, q.y, 1).replace(/\d+/, q.n || "")}</small>`.replace(/<small>敵の狙いを全部消す<\/small>/, "<small>狙いを全部消す</small>"), { size: 34, ms: 1100, up: 8, col: GOLD });
  if (["sanko", "kasu", "isc", "tane"].includes(q.y)) { sfx(q.m > 1 || q.n >= 90 ? "kiwami" : "agari"); const A = ["sanko", "kasu"].includes(q.y) ? M.alive(G) : [M.mark(G, q.i)].filter(Boolean); await nap(120); await Promise.all(A.flatMap((f) => [0, 1, 2].map((n) => bolt(...T.chipAt(q.y), T.foeAt(f.i)[0] + (n - 1) * 16 * u, T.foeAt(f.i)[1], n % 2 ? "#fff" : GOLD, 0.14 + n * 0.03)))); stop(); for (const f of A) slash(...T.foeAt(f.i), -0.4, 260, "#fff", 26); flash(GOLD, 0.3); shake(0.9); stab(q.m > 1 || q.n >= 90 ? 1 : 0.8); } else if (q.y === "zoro") { sfx("bolt"); if (G.edge) pop(x, y + 46 * u, `合わせて斬り+${G.edge + q.n}`, { size: 20, ms: 1100, up: 4 }); } else sfx("reveal"); hud(); return nap(120);
}
// 番の終わりに残った狙い
async function hit(q) {
  aims = {}; const by = {}; for (const a of q.L) (by[a.f] ||= []).push(a); T.lines(G, true); const sum = q.d + q.w, heavy = q.d > G.max * 0.2; for (const f in by) { foeAct(+f, heavy ? "ult" : "atk"); const [x, y] = T.foeAt(+f); for (const { c } of by[f]) { const e = node(c); if (!e) continue; $(".hn", e)?.remove(); e.classList.remove("hot", "web"); const [a, b] = spot(c); ring(a, b, RED, 50, 8); bolt(a, b, ...from(men[2] && G.p[1]?.field.includes(c) ? 1 : 0), T.hue[f], 0.16); } slash(x, y, 0.5, 120, T.hue[f], 10); } sfx(heavy ? "rage" : "swing"); await nap(190);
  if (q.w) { const [x, y] = T.meAt(); sfx("block"); ring(x, y, "#4fa8ff", 90, 12); pop(x + 46 * L.u, y + 12 * L.u, `守りで${q.w}`, { size: 24, col: "#9fd0ff", ms: 1000 }); } if (q.d) wound(q.d, `狙い ${sum}`, heavy); else pop(T.meAt()[0] + 50 * L.u, T.meAt()[1] - 24 * L.u, "無傷", { size: 32, col: "#7dffb0" }); hud(); return nap(q.d ? 320 : 220);
}
const DONE = { moeru: "次の番の狙い+1枚", kuu: "札を喰われた", kabe: "壁が1枚立った", nomu: "敵の命が戻った", nise: "手札に偽札が1枚", togi: "次から数字+2", kizami: "守りが消えた", juzu: "大数珠で打ち消した" };
async function deed(q) { const D = q.k === "juzu" ? { n: "技は不発", c: MINT } : M.DO[q.k], [x, y] = T.foeAt(q.f); foeAct(q.f, "cast"); sfx(q.k === "juzu" ? "block" : q.k === "nomu" ? "heal" : q.k === "kabe" ? "thud" : "bolt", { vol: 0.7 }); ring(x, y, D.c, 80, 10); if (q.k === "kuu" && node(q.c)) { air.add(q.c); put(q.c, x - L.ox, y, 0.4, 30, 50, true, 220); await nap(200); air.delete(q.c); } pop(T.axis(), L.foe.h * 0.72, `${D.n}<small>${DONE[q.k]}</small>`, { size: 28, ms: 1300, up: 6, col: D.c }); if (q.k === "juzu") T.flare("juzu"); lay(); hud(); return nap(260); }
// 奥義
async function ult(q) { const { i, id } = q, D = M.ULT[id.split(":")[0]], [x, y] = from(i); ctl.off(); act(i, "ult"); T.shutBox(); (await C3.play(G.p[i].id, { host: $("#game").parentNode, name: D.n, text: D.t, tag: i ? "相棒の奥義" : "奥義", mate: !!i, sfx })) || (await T.ultBand(i, id.split(":")[0])); stop(); rays(x, y, GOLD, 180, 0.6); sfx("reveal"); lay(); hud(); return nap(200); }

/* ---- 手札を選ぶ。押すと上がり、もう一度か場の札で決まる。相棒の場の札を押せば助太刀 ---- */
const opts = (c, i = 0) => ({ own: M.playable(G, i, c) ? M.catches(G, i, c, i) : [], aid: M.playable(G, i, c) && M.canAid(G, i, c) ? M.catches(G, i, c, M.mateOf(G, i)) : [] });
const ctl = {
  mode: "", sel: null, drag: null, touch: null, O: null, hold: 0,
  on() { this.mode = "play"; this.O = new Map(G.p[0].hand.map((c) => [c, opts(c)])); if (!this.O.has(this.sel)) this.pick(null); this.draw(); },
  off(played) { clearTimeout(this.hold); if (!this.mode) return; this.mode = ""; this.drag = null; this.pick(null, played); this.wash(); tip(""); lay(); },
  wash() { clear(); for (const c of every()) node(c).classList.remove("help"); },
  pick(c, quiet) { if (this.sel !== c && pair() && !quiet) send({ t: "lift", c }); this.sel = c; if (B) B.sel = c; },
  draw() {
    if (!this.mode || !G) return; this.wash(); const { sel, O } = this, H = G.p[0].hand, dead = (c) => !M.playable(G, 0, c);
    for (const c of H) { const n = node(c), o = O.get(c); if (!n) continue; n.classList.add("hand"); can(c, o.own.length > 0 || o.aid.length > 0); if (o.aid.length && !o.own.length) n.classList.add("help"); if (sel !== null ? sel !== c : dead(c)) n.classList.add("dim"); } lay();
    if (sel === null) { hud(); const any = H.some((c) => O.get(c).own.length || O.get(c).aid.length); return void tip(any || !H.some((c) => !dead(c)) ? (pair() && G.p[0].left < 1 && M.canPass(G, 0) ? "<span>手札を渡せる</span>" : "") : "<span>合う札なし 1枚を場へ</span>"); }
    const o = O.get(sel), k = G.C[sel], X = [...o.own, ...o.aid]; for (const p of G.p) for (const c of p.field) node(c)?.classList.add("dim"); for (const [A, h] of [[o.own, 0], [o.aid, 1]]) for (const q of A) for (const c of q) { const n = node(c); n?.classList.remove("dim"); n?.classList.add("aim"); if (h) n?.classList.add("help"); }
    const F = k.x && k.x !== "nise" ? M.FX[k.x] : null, fx = F ? `<span class="m" style="--c:${F.c}">${F.t}</span>` : ""; if (dead(sel)) { hud(); return void tip(`<span>${M.titleOf(k)}</span><span class="d">相棒の絵を押して渡す</span>`); } if (k.x === "nise") { hud(); return void tip('<span>偽札</span><span class="d">もう一度で捨てる</span>'); }
    if (!X.length) { hud(); return void tip(`<span>${M.titleOf(k)}</span><span class="d">もう一度で場へ</span>${fx}`); } if (X.length > 1) { hud(); return void tip(`<span>どれを取る?</span>${o.aid.length ? `<span class="s">相棒の場は助太刀</span>` : ""}${fx}`); }
    const aid = !o.own.length, Q = [sel, ...X[0]], v = M.foresee(G, 0, Q, "hand", aid), all = v.H.reduce((a, b) => a + b, 0), plus = [v.ward && `守り+${v.ward}`, v.heal && `命+${v.heal}`, v.ven && `毒${v.ven}`, v.flips && "もう1枚めくる", v.draws && "1枚引く"].filter(Boolean); hud(v, Q);
    tip(`<span${aid ? ' class="s"' : ""}>${aid ? "助太刀で" : ""}${X[0].length > 1 ? "ぜんぶ取る" : M.titleOf(G.C[X[0][0]]) + "を取る"}</span><span class="w">敵に${all}</span>${plus.slice(0, 2).map((s) => `<span class="d">${s}</span>`).join("") || (v.back.length ? '<span class="d">狙いを返す</span>' : "")}`);
  },
  choose(c, f, aid) { const o = this.O.get(c); if (!M.playable(G, 0, c)) return void sfx("no"); if (f != null) { const x = (aid ? o.aid : o.own).find((q) => q.includes(f)); return x ? this.fin(c, x[0], aid) : void sfx("no"); } if (o.own.length > 1 || (!o.own.length && o.aid.length)) { if (o.own.length > 1 || !this.sure) { this.sure = o.own.length < 2 && c; sfx(o.own.length > 1 ? "no" : "tick"); if (this.sure) tip(`<span>${M.titleOf(G.C[c])}</span><span class="s">相棒の場の札を押せば助太刀</span><span class="d">もう一度で自分の場へ</span>`); return; } } this.fin(c, o.own[0]?.[0]); },
  fin(c, f, aid) { this.sure = null; this.off(true); flying = c; air.add(c); sent++; const p = G.p[0]; p.hand = p.hand.filter((q) => q !== c); if (G.C[c].x !== "haya") p.left--; lay(); const t = f != null && node(f) ? spot(f) : null; put(c, t ? t[0] - L.ox + 5 * L.u : L.W * 0.55, t ? t[1] + 7 * L.u : L.fy1 - L.fh / 2, aid ? 0.7 : L.fs * 1.12, 6, 46, true, 150); sfx("card", { vol: 0.6 }); send({ t: "play", c, f: f ?? null, ...(aid && { aid: 1 }), k: sent }); if (tut) guide(""); hud(); status(); },
  give(c = this.sel) { if (!G || !M.canPass(G, 0) || this.mode !== "play" || c === null) return false; this.pick(null); this.off(); sfx("card"); send({ t: "pass", c }); return true; },
};
const aimAt = (f) => { if (!G || G.foes[f]?.life <= 0) return; target = f; G.p[0].to = f; send({ t: "to", f }); sfx("tick"); ring(...T.foeAt(f), T.hue[f], 60, 8); ctl.mode === "play" ? ctl.draw() : hud(); };
// 相棒が見ている札。選んでいる札と取れる札を相棒の色で光らせる
function eyes() {
  if (!G) return; const p = pair() ? G.p[1] : null, go = p && state === "think" && p.left > 0, up = go && p.hand.includes(B.up) ? B.up : null, mine = up !== null ? opts(up, 1) : null, aim = new Set(mine ? [...mine.own, ...mine.aid].flat() : []);
  for (const c of every()) { const n = node(c), at = p?.hand.includes(c); n.classList.toggle("ca2", !!(at && go && (() => { const o = opts(c, 1); return o.own.length || o.aid.length; })())); n.classList.toggle("se2", up === c); n.classList.toggle("di2", !!at && up !== null && up !== c); const t = aim.has(c); n.classList.toggle("ai2", t); const e = $(".pe", n); if (t && !e) n.append(el("div", "pe", "相棒")); else if (!t) e?.remove(); }
  if (ctl.mode || !p || view) return; if (up === null) return void tip(""); const X = [...mine.own, ...mine.aid]; tip(`<span class="s">相棒</span><span>${M.titleOf(G.C[up])}${X.length ? "で取る" : "を場へ"}</span>`);
}
const spotOf = (c) => (G.p[0].hand.includes(c) ? "自分の手札" : G.p[1]?.hand.includes(c) ? "相棒の手札" : G.p[1]?.field.includes(c) ? "相棒の場" : "自分の場") + (G.aim[c] ? `<br>${T.nmOf(G.foes[G.aim[c].f].id)}の狙い ${M.ache(G, G.aim[c])}${G.aim[c].x ? `<br>「${M.DO[G.aim[c].x].m}」${M.DO[G.aim[c].x].s}` : ""}` : ""), look = (c) => G?.C[c] && U.zoom(G.C[c], spotOf(c));
function wish(c) { const p = pair() ? G.p[1] : null; if (p?.hand.includes(c) && M.canPass(G, 1)) return T.wishBox(c, M.titleOf(G.C[c]), [["give", "ちょうだい"]], look); if (p && G.p[0].field.includes(c)) return T.wishBox(c, M.titleOf(G.C[c]), [["aid", "合う札ちょうだい"]], look); look(c); }
const inside = (e) => S.co?.kumi && G && S.G === B && !$("#game").hidden && !near0(e).closest?.("button,.wish,.guide,.kq,.ov"), at = (e) => { const n = near0(e).closest?.(".k"), c = n ? +n.dataset.c : under(e.clientX, e.clientY); return c !== null && G.C[c] && !air.has(c) ? c : null; };
$("#game").addEventListener("pointerdown", (e) => {
  if (!inside(e) || e.button > 0) return; clearTimeout(ctl.hold); const c = at(e), own = c !== null && G.p[0].hand.includes(c); if (ctl.mode === "play" && own) { e.preventDefault(); ctl.drag = { c, x: e.clientX, y: e.clientY, was: ctl.sel === c, on: false }; if (ctl.sel !== c) { ctl.sure = null; ctl.pick(c); sfx("card", { rate: 1.1 }); ctl.draw(); } } else ctl.touch = { c, x: e.clientX, y: e.clientY };
  if (c !== null) ctl.hold = setTimeout(() => { if (ctl.drag?.on || !(ctl.drag || ctl.touch)) return; ctl.drag = ctl.touch = null; if (!G) return; if (G.p[0].field.includes(c)) wish(c); else look(c); }, 480);
});
addEventListener("pointermove", (e) => { const d = ctl.drag || ctl.touch; if (!d || !G) return; if (!d.on && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 12) return; clearTimeout(ctl.hold); if (d !== ctl.drag) return; d.on = true; put(d.c, e.clientX - L.ox, e.clientY - 30 * L.u, 1.1, 0, 60, true, 0); });
addEventListener("pointercancel", () => { clearTimeout(ctl.hold); ctl.touch = null; if (ctl.drag) { ctl.drag = null; ctl.draw(); } });
addEventListener("pointerup", (e) => {
  clearTimeout(ctl.hold); const d = ctl.drag, t = ctl.touch; ctl.drag = ctl.touch = null; if (!S.co?.kumi || !G || S.G !== B) return; const O = ctl.O;
  if (d) {
    if (ctl.mode !== "play" || !O?.has(d.c)) return lay(); if (!d.on) return void (d.was && ctl.choose(d.c)); const X = e.clientX - L.ox, Y = e.clientY, Z = L.pz; if (Z && M.canPass(G, 0) && X > L.lx && X < L.lx + 62 * L.u && Y > Z.y - 8 && Y < Z.y + Z.h) return void ctl.give(d.c); if (Y > L.fy1 + 14 * L.u) return ctl.draw(); const o = O.get(d.c);
    let f = null, m = 1e9; for (const [s, F] of G.p.map((p, s) => [s, p.field])) for (const c of F) { const [x, y] = spot(c), k = Math.hypot(x - e.clientX, y - Y); if (k < (s ? L.bw * 0.7 : L.fw * 0.95) && k < m && (s ? o.aid : o.own).some((q) => q.includes(c))) { m = k; f = [c, s]; } } if (f) return ctl.choose(d.c, f[0], !!f[1]); if (o.own.length > 1 || (Z && !L.wide && Y < Z.y + Z.h)) { sfx("no"); return ctl.draw(); } ctl.sure = d.c; return ctl.choose(d.c);
  }
  if (!t || !inside(e)) return; const c = at(e); if (c !== t.c) return; const { sel } = ctl, drop = () => { ctl.pick(null); ctl.draw(); }; if (c === null) return void (ctl.mode === "play" && sel !== null && drop()); const aid = !!G.p[1]?.field.includes(c); if (G.p[1]?.hand.includes(c)) return wish(c); if (!aid && !G.p[0].field.includes(c)) return look(c); if (ctl.mode !== "play") return wish(c);
  const has = (h) => (aid ? O.get(h).aid : O.get(h).own).some((q) => q.includes(c)); if (sel !== null && has(sel)) return ctl.choose(sel, c, aid); const m = G.p[0].hand.find(has); if (m !== undefined) { ctl.pick(m); sfx("card", { rate: 1.1 }); ctl.draw(); } else if (sel !== null) drop(); else wish(c);
});

/* ---- 進行 ---- */
const STEP = [() => "<b>同じ月の札で取る</b><br>取った札で役を作れば技が出る<br>赤い数字の札を取れば敵に返る。残せば自分が痛い", () => (pair() ? "<b>役と命は2人で1つ</b><br>手札を選んで相棒の絵を押せば渡せる。1番に1回<br>役ごとに技が違う。下の並びを押せば一覧" : "<b>役ごとに技が違う</b><br>下の並びが役の進み。押せば一覧")], KOI = "<b>役ができた</b><br>「いま打つ」技がすぐ出る<br>「こいこい」次の番に別の役ができれば2つとも2倍。できなければ消える";
const hint = (h) => { guide(h); const g = $(".guide", $("#app")); if (g) g.style.cssText = L.wide ? `top:8px;width:${L.lw - 60}px;left:${L.ox + L.lx + L.lw / 2}px` : "top:8px;width:78vw"; };
function coach() { if (tut && tut <= STEP.length) hint(STEP[tut - 1]()); else guide(""); if (tut && tut <= STEP.length) tut++; }
// 自分が動けるか、相棒を待つか
function status() { if (!G) return; const p = pair() ? G.p[1] : null; state = !p ? "" : view === "other" ? "talk" : p.left > 0 && p.hand.length && !p.end ? "think" : "done"; whose(ctl.mode || view === "koi" || flying !== null || G.p[0].left > 0 ? 0 : 1); if (ctl.mode === "play") ctl.draw(); else hud(); if (p && !ctl.mode && !view && G.p[0].left < 1 && state === "think" && B.up === null) tip("<span>相棒を待っている</span>"); }
const bow = (o) => { scr = o; }, hush = () => music("tabi"), tune = (f) => tuneOf(M, f, K.step), heated = () => (G.bet || G.foes.some((f) => M.BOSS.includes(f.id) && f.life > 0 && f.life <= f.max / 2) || M.left(G) >= G.life / 4 ? 1 : G.life <= G.max * 0.3 ? 0.6 : 0);
let falls = [], lap = 0, ren = 0; // ren: この番に続けて取った回数。連の音の高さ
 const sweep = () => { for (const e of $("#game").parentNode.querySelectorAll(".c3s,.fl,.pz2,.nw")) e.remove(); };
const oops = (e) => {
  const t = performance.now(); console.error(e?.stack || e); if (!S.co) return; sweep(); purge(true); falls = [...falls.filter((x) => t - x < 90000), t]; if (falls.length < 2) return void setTimeout(() => S.co && io.again(), 500); if (io.reborn()) return; watchful(false); lap++; turn++; desk();
  const o = V.open("low"), p = el("div", "pan", `<h2>画面が止まった</h2><p class="tx">旅の記録は無事。読み直して続きへ</p>`), a = el("button", "btn", "読み直す"), b = el("button", "btn k", "部屋へ戻る"); a.onclick = () => io.reborn(0) || location.reload(); b.onclick = () => send({ t: "exit" }); p.append(a, b, el("p", "tx dim", `止まった所 ${String(e?.message || e).replace(/[<>&]/g, "").slice(0, 90)}`)); o.append(p);
};
// 見張り。何も出ないまま止まった時と、届いた出来事が進まない時に立て直す
let guard = 0, blankFor = 0, moved = 0, seen = 0; const watchful = (on) => { clearInterval(guard); guard = blankFor = 0; seen = moved = performance.now(); if (on) guard = setInterval(check, 2000); };
function check() { const t = performance.now(); if (document.hidden || t - seen > 6000 || !io.live()) { seen = moved = t; blankFor = 0; return; } seen = t; blankFor = G || V.over.firstChild || $(".fl,.pz2,.nw,.c3s") ? 0 : blankFor + 1; if (blankFor > 3) { blankFor = 0; return io.reborn() || oops(Error(`空の画面 ${stage}`)); } if (!queued()) moved = t; else if (t - moved > 25000) { moved = t; oops(Error(`進まない ${stage}`)); } }
// 旅の記録。地図の知らせが届いたらすぐ残す
const jotted = (q) => { if (q?.t !== "road" || !q.save || !q.save.step) return; const n = q.kit.p.filter((p) => p && !p.out).length > 1 ? 2 : 1; if (q.save.p.length !== n) return; box({ n, i: n > 1 ? seatNo : 0, d: q.save }); };
const WAY = { M: { DO: M.DO, FOE: new Proxy(M.FOE, { get: (o, k) => (o[k] ? { ...o[k], x: o[k].x || (o[k].L.flat().map((q) => q[2]).find(Boolean) ?? "moeru") } : undefined) }), nth: () => "" }, R: { NODE: R.NODE, WIDE, beast: R.beast, nap: R.nap, rest: R.rest, word: (k, fl) => R.NODE[k].t || word(k, fl) }, tag: "試作", kit: "山札を見る", fire: "札を3枚まで焼く" };
const mapOf = (q, o = {}) => chart(q, { T: atlas.m, trail: atlas.a, K, two: two(), ids: ids(), way: WAY, kit: () => U.kit({ K, G: null }), ...o });
// 札選び、お守り選び、捨てる、札効果を付ける、写す
async function gift(q) { stage = "gift"; desk(); hush(); if (!q.q) return bow(idle("相棒を待っている", (e) => bar(e))); const my = ++turn, f = { draft: U.draft, charm: U.charm }[q.q.k] || U.pick; bow(null); const a = await f(q.q, K, (e) => bar(e), false, { heal: healed }); if (my !== turn) return; healed = ""; send({ t: "got", a }); }
function face(q) { // 地図、秘宝選び、寄り道
  if (stage === "road" && q.t !== "road") sfx(q.k === "fire" ? "fire" : q.ev === "ten" ? "ten" : "foot"); stage = q.t; desk(); turn++; hush(); const b = (e) => bar(e); if (q.t === "road") { atlas = { m: q.save.map, a: q.save.trail }; if (q.save.step >= R.LAST - 2) near("b_" + q.save.map.at(-1)[0].id); bow(mapOf(q, { send })); } else if (q.t === "trove") bow(trove(q, K, two(), b, send)); else if (q.done) bow(idle("相棒を待っている", b)); else bow(U[q.k === "event" ? "event" : q.k](q, K, b, send));
}
// 秘宝の名と説明を共用の部品に渡す
const wear = (on) => { for (const k in M.RELIC) { if (on) MORE[k] = { ...GLYPH[k], ...M.RELIC[k], g: GLYPH[k].g }; else delete MORE[k]; } };
async function trip(m) {
  const my = ++lap; seatNo = m.me; jotted(m.now); watchful(true); sent = m.v?.k0 || 0; tut = P.kumi1 ? 0 : 1; K = m.kit; wear(true); view = ""; atlas = null; gate = m.ph !== "lead"; aims = {}; healed = "";
  if (m.ph === "lead") { if (!m.set[m.me]) { music("select"); ready("tabi"); const at = ++turn; V.lead(P, Infinity, "これで行く", "相棒を待っている", U.say).then((id) => { if (at !== turn) return; keep(); send({ t: "lead", id }); }); } else bow(idle("相棒が選んでいる")); }
  if (m.ph === "fight") { table(m.foe, m.now.v); music(tune(m.foe)); aims = { ...G.aim }; lay(true); hud(); post(m.now); } else if (m.now) post(m.now);
  for (;;) {
    const q = await next(); pace(); stop(); if (my !== lap) throw out; moved = performance.now(); while (ctl.drag?.on) await nap(40); if (q.kit) { K = q.kit; C3.want(K.p.map((p) => p?.id).filter(Boolean)); }
    if (q.v && G && q.t !== "meet" && !["lot"].includes(q.t)) { // 戦いの出来事
      if (q.t === "go" || q.t === "koi?") { arm(q); continue; } if (view === "koi") { guide(""); T.shutPanel(); } view = ""; sync(q.v); const mine = q.t === "play" && !q.i; await show(q); if (mine) flying = null; stop(); if (!G) continue; if (ctl.mode) ctl.on(); else status(); continue;
    }
    if (q.t === "wish") { if (!G) continue; G.wish = B.wish = q.w; T.marks(G); const w = q.w[1]; if (q.i === 1 && w && G.C[w.c]) { T.bubble(`${M.titleOf(G.C[w.c])}${w.k === "give" ? "を" : "に合う札"}ちょうだい`); sfx("call", { vol: 0.5 }); buzz(12); } continue; }
    if (q.t === "lift") { if (G?.p[1]) { B.up = q.c; if (!ctl.drag?.on) lay(); eyes(); } continue; }
    if (q.t === "who") { if (q.set[seatNo] && two() && !q.set[1 - seatNo]) { V.clear(); bow(idle("相棒が選んでいる")); } else if (two() && !q.set[seatNo]) pop(innerWidth / 2, 70, `相棒 ${T.nmOf(K.p[1].id)}`, { size: 24, ms: 1800, up: 8 }); continue; }
    if (q.t === "gift") { gift(q).catch(oops); continue; }
    if (["road", "stop", "trove"].includes(q.t)) { if (q.t === "road" && !gate) { turn++; desk(); V.clear(); bow(null); hush(); await floor(0, q.save.map.at(-1)[0].id, ""); gate = true; stop(); } face(q); continue; }
    if (q.t === "picked") { scr?.mark?.(q.pick); if (q.pick[1] >= 0) sfx("tick"); continue; } if (q.t === "lot") { await scr?.lot?.(q.v, q.pick, wait); stop(); continue; } if (q.t === "look") { scr?.look?.(q.s, q.v); continue; } if (q.t === "prize") { turn++; await prize(q.k); stop(); continue; }
    if (q.t === "done") { turn++; V.clear(); bow(idle("相棒を待っている", (e) => bar(e))); continue; } if (q.t === "mate") { if (q.kit) scr?.life?.(K); pop(innerWidth / 2, 66, "相棒 " + q.s, { size: 22, ms: 1600, up: 8, col: GOLD }); sfx("tick"); continue; }
    if (q.t === "news") { turn++; await result(q, K, scr); stop(); continue; }
    if (q.t === "meet") { turn++; stage = "meet"; ready(tune(q.foe)); desk(); V.clear(); bow(null); foeNow = q.foe; aims = {}; await V.versus(K.p[0].id, q.foe.id, two() ? K.p[1].id : null, ["gate", { rate: M.BOSS.includes(q.foe.id) ? 0.86 : 1 }]); stop(); table(q.foe, q.v); const id = q.foe.id, met = (P.kumi2 ||= []); if (!met.includes(id)) { met.push(id); keep(); await U.greet(id); stop(); } music(tune(q.foe)); continue; }
    if (q.t === "won") { const was = G?.life; healed = was === undefined ? "" : K.life > was ? `勝って命+${K.life - was}` : "命は満タン"; if (G) { G.life = K.life; G.max = K.max; G.aim = {}; hud(); const [x, y] = T.meAt(); if (q.rest) pop(x + 30 * L.u, y - 30 * L.u, "命+" + q.rest, { col: "#7dff9e", size: 34 }); sfx("heal"); await nap(560); } if (tut) { tut = 0; P.kumi1 = 1; keep(); } continue; }
    if (q.t === "bye") { guide(""); pop(innerWidth / 2, innerHeight * 0.4, "ここから1人<small>敵も1人分に軽くなる</small>", { size: 30, ms: 2200, up: 6 }); box(null); if (G?.p[1]) { G.p.length = 1; men[2] = null; S.co.layout(); lay(true); hud(); } continue; }
    if (q.t === "over") { desk(); turn++; watchful(false); box(null); if (q.won) { music("win"); sfx("fanfare"); } else hush(); U.ending(q, K.p[0].id, q.names, send); await race(new Promise(() => {})); }
  }
}
// 自分の出番か、いま打つかこいこいか
function arm(q) {
  sync(q.v); view = q.t === "koi?" ? (q.i ? "other" : "koi") : ""; for (const c of [...air]) if (c !== flying) air.delete(c); if (view !== "koi") { if (T.asking()) guide(""); T.shutPanel(); } lay(); T.marks(G); aims = { ...G.aim };
  if (view === "koi") { ctl.off(); T.shutBox(); tip(""); T.decide(G, q.y, q.k, (v) => { T.shutPanel(); view = ""; guide(""); send({ t: "koi", v }); lay(); }); act(0, "cast"); sfx("yaku1", { vol: 0.6 }); if (!P.kumi3) { P.kumi3 = 1; keep(); hint(KOI); } } else if (view === "other") { ctl.off(); tip(`<span class="s">相棒</span><span>${M.YAKU[q.y].n}を打つか決めている</span>`); }
  else if (flying === null && G.p[0].hand.some((c) => M.playable(G, 0, c) || M.canPass(G, 0)) && !G.p[0].end) { ctl.on(); if (q.late) pop(T.axis(1), L.me.y, "場が変わった もう一度", { size: 24, ms: 1500, up: 6 }); } else ctl.off(); if ((ctl.mode || view === "koi") && !queued()) { sfx("ding", { vol: 0.35 }); buzz(12); } status();
}
export const kumi = (o) => ((io = o), {
  begin(m) { summon(); wear(true); S.co = Object.assign(T.hooks({ send, two: () => two(), give: () => ctl.give(), choose: aimAt, held: () => air, dragged: () => (ctl.drag?.on ? ctl.drag.c : null), kit: (i) => G && U.kit(kitOf(), i), log: () => U.log(log, two()), yaku: (y) => U.yaku(G, y), foe: (i) => U.foe(G, i, T.states), quit: () => document.getElementById("exit").click(), rank: () => (M.BOSS.includes(foeNow?.id) ? ["層の主", GOLD] : foeNow?.hard ? ["強敵", GOLD] : ["妖怪", "#ffb3bd"]) }), { kumi: true }); run(() => trip(m)).catch(oops); },
  snap(m) { for (const q of m.q) { jotted(q); if (q.t !== "yell") post(q); else if (G) { T.bubble(T.CALL[q.n]); sfx("call", { vol: 0.5 }); act(1, "cast"); } } },
  over: (m) => { post({ ...m, t: "over", names: o.room().cast.map((p) => p.name) }); return new Promise(() => {}); }, // 結果は自分の画面で出す
  stop() { watchful(false); lap++; sweep(); C3.drop(); ctl.mode = ""; clearTimeout(ctl.hold); G = B = null; air.clear(); turn++; halt(); T.dress(false); S.co = null; wear(false); purge(true); }, resume() {}, unbook() {},
  bye: () => (K && two() ? "相棒はそのまま1人で続ける" : box()?.d ? "ロビーの「続きから」で再開できる" : "記録はまだない。次は最初から"), early: () => true,
  // 記録。人数が同じ時だけ続きから遊べる
  saved(n) { const s = box(); return s?.n === n && s.d?.v === 1 && R.revive(s.d, n) ? { t: `${s.d.step + 1}マス目から`, load: (at) => { const d = { ...s.d, p: [...s.d.p] }; if (n > 1 && at !== s.i) d.p.reverse(); return d; } } : null; },
  peek: () => ({ G, B, K, ctl, S, L, scr, U, T, M, R, spot, P, atlas, state, view, air, flying }),
});
