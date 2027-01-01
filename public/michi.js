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
import { $, L, MG, S, banner, bare, bolt, burst, can, clear, deckAt, el, every, flash, fresh, grow, heart, labels, life, make, men, mix, node, place, pop, put, rays, ring, seat, seatMen, shake, size, slash, slots, spot, stain, thunder, tidy, under, wait, whose, wipe } from "./oni-table.js";
import { closer, options } from "./oni-assist.js";
import { feed } from "./oni-log.js";
import * as V from "./oni-sheets.js";
import { P, bar, buzz, calmly, dawn, guide, halt, hurt, keep, look, nap, near0, next, omen, out, pace, pin, post, queued, race, run, slam, stop, tip } from "./oni-play.js";
import { burn, crush, koiban, land, volley, yakuban } from "./oni-fx.js";
import { heat, music, ready, sfx } from "./sound.js";
import * as C3 from "./cut.js";
import { hit } from "./feat.js";
import { round3 } from "./day3.js";
import { purge } from "./spare.js";

// 続きの記録。day があれば今日の道連れの分。ふつうの旅とは別に残る
const box = (v, day) => { const at = day ? "sanzu-michi-today" : "sanzu-michi"; try { if (v === undefined) return JSON.parse(localStorage.getItem(at)); v ? localStorage.setItem(at, JSON.stringify(v)) : localStorage.removeItem(at); } catch {} return null; };
let io = null, G = null, K = null, seatNo = 0, sent = 0, fly = null, flying = null, tut = 0, scr = null, turn = 0, prev = new Map(), view = "", atlas = null, foeNow = null; // fly: めくれている札、flying: 出したばかりでまだ返事が来ていない自分の札、atlas: 地図
const two = () => K.p.length > 1 && !K.p[1].out, me = () => ({ id: K.p[0].id, ch: new Set(K.p[0].ch), lv: K.p[0].lv }), send = (o) => io.send(o), MINT = T.MINT;
// 届いた持ち物から手元の台を作る。p は [自分, 敵, 相棒]
function board(foe) {
  const H = { co: 1, field: [], deck: [], web: [], cap: [], keep: [], gone: [], tmp: {}, bake: {}, mk: K.mk, cut: K.cut, mix: K.mix, ka: [], rel: new Set(K.rel), mult: 1, carry: 0, koi: 0, n: 0, wall: 0, hush: 0, mute: 0, doku: 0, bead: 0, deep: K.deep || 0, fl: K.fl || 0, day: K.day, law: law(K.day), wish: [], up: null, life: K.life, max: K.max, act: null, over: null, foe: foe ? { ...foe, max: foe.life, bone: 0, wind: 0 } : { id: "susu", life: 1, max: 1 }, ground: foe ? M.FOE[foe.id].home : "toba", log: [], story: [] };
  const man = (q) => Object.assign(M.mate(H, q), { ch: new Set(q.ch), lv: { ...q.lv }, g: { ...q.g }, out: !!q.out }), none = { id: H.foe.id, ch: new Set(), lv: {}, mk: {}, tmp: {}, g: {}, hand: [], cap: [], x: 0, by: {}, st: blank(), out: true, get life() { return H.foe.life; }, get max() { return H.foe.max; } };
  H.p = [man(K.p[0]), none, ...(two() ? [man(K.p[1])] : [])]; return H;
}
const bag = () => Object.assign(board(null), { rest: 1 });
// 届いた「自分から見た台」を写す。中身が分からないのは山札の並びだけ
function sync(v) {
  Object.assign(G, { field: v.f, web: v.w, cap: v.cap, keep: v.keep, gone: v.gone, tmp: v.tmp, bake: v.bake || {}, mult: v.m, carry: v.c, koi: v.k, n: v.n, life: v.life, foe: v.foe, act: v.a, wall: v.wall, hush: v.hush, mute: v.mute, doku: v.doku, bead: v.bead, wish: v.wish, ka: v.ka }); if (v.k0 >= sent) flying = null;
  v.p.forEach((q, i) => { const p = G.p[i ? 2 : 0]; if (p) Object.assign(p, { hand: i ? q.h : q.h.filter((c) => c !== flying), left: q.left, x: q.x, by: q.by, st: q.st, g: q.g, ch: new Set(q.ch), u: q.u, held: q.held, out: q.out, seal: q.seal || [] }); }); if (G.p[2] && (G.p[2].out || v.p.length < 2)) alone(); if (G.up != null && !G.p[2]?.hand.includes(G.up)) G.up = null;
  const top = v.top || [], seen = new Set([...v.f, ...G.p.flatMap((p) => p.hand), ...v.cap, ...v.gone, ...G.cut, ...top, fly, flying]); G.deck = [...top, ...Array(48).keys(), ...v.ka].filter((c, i) => i < top.length || !seen.has(c)); G.seen = top.length; summonOdd();
}
// 山札と手札にいる変わり札を台に足す
const summonOdd = () => node(0) && grow([...G.deck, ...G.p.flatMap((p) => p.hand)].filter((c) => c > 47));
function alone() { G.p.length = 2; men[2] = null; S.co.layout(); }
const act = (i, a) => men[i]?.act(a), from = (i) => T.seatAt(i);

/* ---- 見せ方 ---- */
let state = ""; // 相棒がいま何をしているか
const passing = () => ctl.mode === "play" && ctl.sel !== null && M.canPass(G, 0);
const mine = () => (ctl.mode === "pick" ? "どれを取る?" : ctl.mode === "play" ? (G.p[2] ? "あなたの番" : `あなたの番 あと${G.p[0].left}枚`) : view === "decide" ? "相談中" : G.p[0].held && G.p[2] ? "動けない" : "あなた");
function hud(off) {
  labels(); burn(G.koi > 0); heat(heated()); bar(M.seen(G, 0)); T.forecast(off === "none" ? { ...G, act: null } : G, off === "none" ? "" : off); T.refresh(off === "none" ? { ...G, act: null } : G); T.seats(off === "none" ? { ...G, act: null } : G, state, passing(), mine(), !!ctl.mode); eyes();
}
// 大百足の割れた胴
const scar = () => { if (men[1] && M.FOE[G.foe.id]?.seg) men[1].pose.wari = M.FOE[G.foe.id].seg - G.foe.seg; };
const lives = () => { life(0, G.life, G.max); life(1, G.foe.life, G.foe.max); };
function jot(q) { // 戦闘ログ
  const A = G.story; if (q.t === "deal" || !A.length) A.push({ n: G.n, rows: [], end: null }); const D = A.at(-1), was = G.hp || [G.life, G.foe.life], now = [G.life, G.foe.life]; G.hp = now; const row = (i, h = "") => { D.rows.push({ i, h, s: [], l: [] }); return D.rows.at(-1); }, fx = (r, F = []) => { for (const f of F) { const k = f.c || f.m || f.r; r.s.push({ e: k, i: f.i, v: f.v, b: f.b, lv: CHARM[k] ? lvOf(G.p[f.i], k) : 0 }); } };
  if (["plan", "rage", "late", "slay", "fall", "rise"].includes(q.t)) return; if (q.t === "nagare") { D.end = { i: -1 }; return; } const foe = ["hit", "miss", "deed", "venom", "bead", "wave"].includes(q.t), i = foe ? 1 : q.i ?? 0; let r = D.rows.at(-1); if (!r || ["play", "deal", "koi", "loose", "pass", "ult"].includes(q.t) || (foe && r.i !== 1)) r = row(i, q.t === "deal" ? "局の始め" : ""); const last = r.s.findLast((s) => s.c !== undefined);
  if (q.t === "play" || q.t === "draw") r.s.push({ c: q.c, deck: q.t === "draw" }); else if (q.t === "take") { const s = last?.c === q.L[0] ? last : (r.s.push({ c: q.L[0] }), r.s.at(-1)); s.T = q.L.slice(1); } else if (q.t === "ka" && last) last.to = SAID[q.k](q.n); else if (q.t === "lay" && last) last.to = "場へ"; else if (q.t === "guard") r.s.push({ t: q.rev ? `逆さの盾 ${q.was}→${q.n}` : q.n ? `防ぐ ${q.was}→${q.n}` : "防ぎきった" }, ...(q.off ? [{ t: `角が${q.off}枚はじく` }] : [])); else if (q.t === "read") r.s.push({ t: `心を読まれた ${q.was}→${q.n}` }); else if (q.t === "sin") r.s.push({ t: `罪の札 ${q.was}→${q.n}` }); else if (q.t === "crack") r.s.push({ t: `胴が割れた あと${q.left}つ`, g: 1 }); else if (q.t === "crumble") r.s.push({ t: q.left ? `壁を崩した あと${q.left}枚` : "壁がなくなった", g: 1 }); else if (q.t === "untie") r.s.push({ t: "巻きがほどけた", g: 1 }); else if (q.t === "yaku") r.s.push({ t: q.N, g: 1 }); else if (q.t === "koi") r.s.push({ t: "こいこい", g: 1 }); else if (q.t === "pass") r.s.push({ t: "札を渡した" }); else if (q.t === "ult") r.s.push({ t: "奥義 " + M.ULT[q.id].n, g: 1 });
  else if (q.t === "hit") r.s.push({ t: `攻撃 ${q.d}` }); else if (q.t === "miss") r.s.push({ t: "攻撃は届かず" }); else if (q.t === "deed") r.s.push({ t: M.DO[q.x].n }); else if (q.t === "venom") r.s.push({ t: "毒" }); else if (q.t === "wave") r.s.push({ t: "大波" }); else if (q.t === "bead") r.s.push({ t: "技は不発" }); else if (q.t === "loose") { D.end = { i: 0, d: q.d }; r.s.push({ t: q.W.filter((w) => w?.dmg).map((w) => w.dmg).join("+") + (q.W.filter((w) => w?.dmg).length > 1 || q.d !== q.raw ? " → " + q.d : ""), g: 1 }); }
  fx(r, q.fx); for (const k of [0, 1]) if (was[k] !== now[k]) { const o = r.l.find((x) => x[0] === k); if (o) o[2] = now[k]; else r.l.push([k, was[k], now[k]]); }
}
async function show(q) {
  const { i } = q, u = L.u, t = q.t; if (t === "yaku") { const N = q.L.filter((y) => (prev.get(y.k) || 0) < y.pts); q.M = N.length ? N : q.L; q.N = q.M.map((y) => y.n).slice(0, 2).join("・"); q.more = q.M.reduce((a, y) => a + y.pts - (prev.get(y.k) || 0), 0); prev = new Map(q.L.map((y) => [y.k, y.pts])); } jot(q); feed(G);
  if (t === "deal") { ctl.off(); prev = new Map(M.whole(G).L.map((y) => [y.k, y.pts])); state = ""; make(G.mk, {}, G.p[0].id); slots.length = 0; G.log = []; const [dx, dy] = deckAt(); summonOdd(); for (const c of every()) put(c, dx, dy, L.fs, 0, 1, false, 0); hud("none"); await nap(60); const all = [...G.field, ...G.p.flatMap((p) => p.hand)]; all.forEach((c, n) => (node(c).style.transitionDelay = n * 14 / S.fast + "ms")); place(G); for (let n = 0; n < 6; n++) sfx("deal", { at: n * 0.075, rate: 0.95 + n * 0.03, gap: 1 }); await nap(620); for (const c of all) node(c).style.transitionDelay = ""; if (G.carry) await banner("倍率 ×" + G.mult, "流れのつづき", "k", 700); stop(); await dawn(G, q.fx); lives(); return; }
  if (t === "rage") { act(1, "ult"); sfx("rage"); flash(RED, 0.4); shake(0.9); await banner("本気", T.nmOf(G.foe.id) + "の攻めが激しくなる", "", 900); return; }
  if (t === "late") { act(1, "ult"); sfx("rage", { vol: 0.8 }); const [x, y] = heart(1); ring(x, y, RED, 130, 12); pop(T.axis() - L.lw * 0.04, y - 34 * u, "焦れてきた<small>ここから番ごとに攻撃+10%</small>", { size: 30, ms: 1500, up: 6, col: "#ff6a5a" }); return nap(420); }
  if (t === "rise") { const [x, y] = heart(1); act(1, "die"); sfx("ko"); flash("#fff", 0.5); await nap(520); act(1, "ult"); lives(); sfx("rage"); flash(RED, 0.5); shake(1.4); rays(x, y, RED, 230, 0.8); ring(x, y, RED, 200, 20); await banner("まだ終わらぬ", T.nmOf(G.foe.id) + "が立ち上がった", "", 1200); return hud("none"); }
  if (t === "plan") { state = G.p[2] ? "think" : ""; hud(); sfx("tick", { vol: 0.7 }); const b = $(".act", $("#co")); b.animate([{ transform: "translateX(-16%)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 170, easing: "ease-out" }); await nap(120); return coach(); }
  if (t === "play") { if (i) { state = "done"; act(2, "atk"); put(q.c, L.W * 0.56, L.fy1 - 4 * u, L.fs * 1.1, 4, 44, true); sfx("card"); await nap(330); } else if (q.c !== flying) { put(q.c, L.W * 0.45, L.fy1, L.fs * 1.1, -3, 44, true); await nap(160); } return; }
  if (t === "draw") { const [x, y] = deckAt(); put(q.c, x + 6 * u, y - 14 * u, L.fs * 1.2, 0, 44, true); sfx("flip"); await nap(i ? 330 : 290); return; }
  if (t === "ka") return odd(q);
  if (t === "lay") { seat(q.c); place(G); sfx("put", { vol: 0.8 }); await nap(210); return hud(); }
  if (t === "take") { if (q.L.length > 1) await slam(G, i, q.L); else { const [x, y] = spot(q.L[0]); bolt(...from(i), x, y, "#efe6ff", 0.18); sfx("splash"); ring(x, y, "#efe6ff", 60, 8); await nap(200); } if (q.ink) stain(G); place(G); hud(); await nap(190); return omen(G, q.fx); }
  if (t === "guard" && q.rev) { const [x, y] = T.boxAt(), [a, b] = q.L.length ? spot(q.L[0]) : from(i), c = M.DO.saka.c; await bolt(a, b, x, y, c, 0.2); stop(); hud(); T.boxHit(); sfx("rage", { vol: 0.5 }); ring(x, y, RED, 80, 10); pop(x + 40 * u, y + 6 * u, `攻撃+${q.n - q.was}`, { size: 27, col: c }); return nap(160); }
  if (t === "guard" && q.off) { const c = M.DO.tsuno.c, [x, y] = T.boxAt(), [a, b] = q.L.length ? spot(q.L[0]) : from(i); act(1, "cast"); await bolt(a, b, x, y, MINT, 0.18); stop(); sfx("block"); slash(x + 30 * u, y, -0.5, 130, c, 12); pop(x + 44 * u, y - 20 * u, `角が${q.off}枚はじいた`, { size: 24, col: c }); if (q.n === q.was) { hud(); return nap(240); } await nap(160); }
  if (t === "guard") { const [x, y] = T.boxAt(), [a, b] = q.L.length ? spot(q.L[0]) : from(i); sfx("lift", { rate: 1.2 }); await bolt(a, b, x, y, MINT, 0.2); stop(); hud(); ring(x, y, MINT, q.n ? 50 : 90, 8); T.boxHit(); if (q.fx) await omen(G, q.fx, true); if (!q.n) { hit("mamo"); sfx("block"); pop(x + 62 * u, y + 6 * u, "防ぎきった", { size: 27, col: MINT }); burst(x, y, [MINT, "#fff"], 18, 300, "shard"); await nap(200); } else await nap(60); return; }
  if (t === "read") { const c = M.DO.yomu.c, [x, y] = T.boxAt(), [a, b] = spot(q.c), [fx, fy] = heart(1); act(1, "cast"); sfx("reveal", { vol: 0.7 }); ring(fx, fy, c, 90, 12); await bolt(a, b, x, y, c, 0.2); stop(); hud(); T.boxHit(); ring(x, y, RED, 80, 10); pop(x + 40 * u, y + 6 * u, `読まれた<small>攻撃+${q.n - q.was}</small>`, { size: 27, col: c }); return nap(260); }
  if (t === "sin") { const c = M.DO.sabaki.c, [x, y] = T.boxAt(), [fx, fy] = heart(1); act(1, "cast"); sfx("gate", { vol: 0.5 }); ring(fx, fy, c, 100, 12); await Promise.all(q.L.slice(0, 3).map((k) => bolt(...spot(k), x, y, c, 0.2))); stop(); hud(); T.boxHit(); ring(x, y, RED, 80, 10); pop(x + 40 * u, y + 6 * u, `罪が増えた<small>攻撃+${q.n - q.was}</small>`, { size: 27, col: c }); return nap(240); }
  if (t === "crack") { const c = T.colOf(G.foe.id), [x, y] = heart(1); scar(); act(1, "hurt"); sfx("ko", { vol: 0.8 }); flash(c, 0.35); shake(1.2); rays(x, y, c, 210, 0.7); burst(x, y, [c, "#0d4a4a", "#fff"], 34, 460, "shard"); ring(x, y, c, 150, 16); pop(T.axis(), y - 34 * u, `胴が割れた<small>${q.left > 1 ? `あと${q.left}つ` : "次で終わり"}</small>`, { size: 34, ms: 1300, up: 6, col: GOLD }); lives(); hud(); return nap(460); }
  if (t === "crumble") { const c = M.DO.kabe.c, [x, y] = heart(1); sfx("thud", { vol: 0.9 }); for (const k of q.L) bolt(...spot(k), x, y, c, 0.18); await nap(180); stop(); shake(0.7); burst(x, y, [c, "#8a4a2a", "#fff"], 26, 340, "shard"); pop(x, y - 34 * u, q.left ? `壁が崩れた<small>あと${q.left}枚</small>` : "壁がなくなった", { size: 28, col: MINT }); hud(); return nap(220); }
  if (t === "untie") { const c = M.DO.maku.c, [x, y] = heart(1); sfx("swing"); ring(x, y, c, 110, 12); for (const k of [-0.4, 0.4]) slash(x, y + k * 70 * u, k, 200, c, 14); pop(x, y - 34 * u, "ほどけた<small>こいこいで倍率が上がる</small>", { size: 28, col: MINT }); hud(); return nap(260); }
  if (t === "zap") { const p = omen(G, q.fx.slice(0, 1), true).then(() => omen(G, q.fx.slice(1))), [a, b] = q.c !== undefined ? spot(q.c) : from(i), [x, y] = heart(1), col = q.by === "rai" ? "#b98aff" : "#ff8a3c", U_ = M.ULT[q.by]; sfx(q.by === "rai" ? "bolt" : "shot", { vol: 0.8 }); if (q.c === undefined) act(i, "cast"); await (q.by === "rai" ? thunder(a, b, x, y, col) : bolt(a, b, x, y, col)); stop(); hurt(G, 1, q.n, { heavy: q.n > 9 ? 1 : 0, by: U_ ? U_.n : M.KA[q.by]?.n || def(q.by).n }); await p; await nap(60); return hud(); }
  if (t === "heal") { const p = omen(G, q.fx, true), [a, b] = q.c !== undefined ? spot(q.c) : from(i), [x, y] = heart(0); sfx("heal", { vol: 0.7 }); await bolt(a, b, x, y, "#5fe08a"); stop(); life(0, G.life, G.max); if (q.n) pop(x + 30 * u, y - 24 * u, "+" + q.n, { col: "#7dff9e", size: 30 }); ring(x, y, "#5fe08a", 56, 7); hud(); return p; }
  if (t === "up") return omen(G, q.fx);
  if (t === "yobi") { const [x, y] = deckAt(); ring(x + L.ox, y, "#5fc8ff", 70, 10); sfx("splash"); return omen(G, q.fx); }
  if (t === "yaku") { hud(); act(i, "cast"); guide(""); const ids = [...new Set(q.M.flatMap((y) => y.ids.slice(-5)))].slice(0, 5); await yakuban(G, i, q.N, i ? "相棒の1枚でそろった" : "", ids, q.more >= 8 ? 3 : q.more >= 4 ? 2 : 1); stop(); return; }
  if (t === "koi") { act(0, "cast"); act(2, "cast"); hud(); await koiban(0, G.mult, !!G.p[2]); stop(); if (G.foe.maki) { pop(T.axis(), L.wide ? L.foe.h * 0.3 : L.foe.h + 30 * u, "巻かれている<small>倍率は上がらない</small>", { size: 28, ms: 1200, col: M.DO.maku.c }); await nap(260); } await omen(G, q.fx); lives(); return; }
  if (t === "loose") {
    const heavy = q.d >= 60 ? 2 : 1; ctl.off(); hud("off"); const shut = await T.together(G, q, nap); await nap(560); act(0, heavy > 1 ? "ult" : "atk"); act(2, heavy > 1 ? "ult" : "atk"); sfx(heavy > 1 ? "kiwami" : "swing"); shut(); if (heavy > 1) await nap(140); const [x, y] = heart(1); if (G.p[2]) bolt(...from(2), x, y, MINT, 0.26); await volley(0, [...new Set(q.L.flatMap((y) => y.ids.slice(-5)))].slice(0, 6), heavy > 1); if (G.p[2]) { land(G.p[2].id, x + 26 * u, y + 14 * u, q.d * 0.5); await nap(70); } await land(G.p[0].id, x, y, q.d); stop(); hurt(G, 1, q.d, { heavy }); if (q.d >= (G.p[2] ? 1000 : 500)) hit("hana"); await nap(heavy > 1 ? 420 : 240); await omen(G, q.fx); lives(); await nap(160); if (q.back) { const c = M.DO.hane.c; sfx("block"); rays(x, y, c, 200, 0.8); ring(x, y, c, 130, 14); await nap(180); for (const k of [0, 2]) if (men[k]) bolt(x, y, ...from(k), c, 0.2); await nap(190); hurt(G, 0, q.back, { by: "鏡がまえ" }); act(0, "hurt"); act(2, "hurt"); await nap(420); } return;
  }
  if (t === "miss") { state = ""; act(1, "atk"); const [x, y] = heart(0); await nap(150); sfx("block"); ring(x, y, MINT, 90, 10); pop(x + 60 * u, y - 40 * u, q.a.by === "tanu" ? "敵は寝ている" : q.a.by === "kaze" ? "風神札で無傷" : q.a.by ? def(q.a.by).n + "で無傷" : "無傷", { col: MINT, size: 30 }); await nap(360); return; }
  if (t === "hit") { state = ""; const big = q.a.was >= 18 || q.d >= 15, [x0, y0] = heart(1), [x, y] = heart(0); act(1, big ? "ult" : "atk"); sfx(big ? "rage" : "swing"); await nap(big ? 420 : 190); for (const k of [0, 2]) if (men[k]) bolt(x0, y0, ...from(k), RED, big ? 0.16 : 0.2); await nap(60); await land("敵", T.axis(), L.me.y + 30 * u, q.d * 2, T.colOf(G.foe.id)); slash(T.axis(), L.me.y + 30 * u, -0.25, big ? 260 : 190, "#fff", big ? 22 : 14); act(2, "hurt"); hurt(G, 0, q.d, { heavy: big ? 1 : 0, by: "敵の攻撃" }); T.forecast({ ...G, act: null }); await nap(big ? 380 : 260); await omen(G, q.fx); life(0, G.life, G.max); return; }
  if (t === "bead") { const [x, y] = heart(1); sfx("block"); ring(x, y, MINT, 120, 12); T.flare("juzu"); pop(T.axis(), L.foe.h - 40 * u, `大数珠<small>${M.DO[q.x].n}を打ち消した あと${q.left}回</small>`, { size: 30, ms: 1400, up: 6, col: MINT }); await nap(520); return; }
  if (t === "venom") { sfx("splash"); const [x, y] = heart(0); burst(x, y, ["#c86bff", "#7a2fb0"], 18, 220, "wisp"); hurt(G, 0, q.n, { by: "毒" }); act(2, "hurt"); await nap(320); hud("none"); return omen(G, q.fx); }
  if (t === "wave") { const c = M.DO.mizu.c; act(1, "ult"); sfx("rage"); await nap(260); sfx("splash"); shake(1.3); for (const k of [0, 1, 2]) setTimeout(() => S.G && slash(innerWidth / 2, L.fy0 + k * 130 * u, -0.06, 420, k % 2 ? "#dff6ff" : c, 40), k * 90); burst(T.axis(), L.me.y, [c, "#fff", "#0d4a78"], 40, 520, "wisp"); await nap(280); hurt(G, 0, q.n, { heavy: 1, by: "大波" }); act(0, "hurt"); act(2, "hurt"); await nap(460); hud("none"); return omen(G, q.fx); }
  if (t === "deed") return deed(q); if (t === "ult") return ult(q);
  if (t === "pass") { sfx("card"); place(G); const [x, y] = from(i ? 0 : 2); ring(x, y, GOLD, 60, 8); if (i) { pop(T.axis(1), L.hy - L.bh * 0.8, "相棒から1枚", { size: 26, col: GOLD, ms: 1200 }); fresh([q.c]); setTimeout(() => S.G && fresh(), 2200); } await nap(260); return hud(); }
  if (t === "nagare") { sfx("nagare"); await banner("流れ", "次の局は倍率+1から", "k", 850); return; }
  if (t === "slay") { D.slay(G.foe.id); ctl.off(); const [x, y] = heart(1); lives(); act(1, "die"); act(0, "win"); act(2, "win"); music(null); burn(false); sfx("ko"); await wait(110); flash("#fff", 0.8); shake(1.6); crush(x, y); ring(x, y, GOLD, 220, 26); burst(x, y, [RED, GOLD, "#fff", "#000"], 40, 620, "shard"); whose(1); await banner("撃破", T.nmOf(G.foe.id) + "をたおした", "g", 1300); await nap(150); return; }
  if (t === "fall") { ctl.off(); act(0, "die"); act(2, "die"); act(1, "win"); music(null); burn(false); sfx("lose"); flash("#fff", 0.7); shake(1.4); whose(1); await banner("敗北", "命が尽きた", "k", 1300); await nap(200); }
}
// 変わり札。まんなかで大きく見せて、起きたことを1行で出す
const SAID = { ten: (v) => (v ? `${v}枚さらった` : "場は空っぽ"), fuku: () => "倍率+1", kusu: () => "命+6", kaze: () => "攻撃を吹き飛ばす", onibi: () => "敵を焼く", nise: () => "何も取れない", akumu: () => "命-3", bin: (v) => (v ? "倍率-1" : "倍率はもう最低") };
async function odd(q) {
  const D = M.KA[q.k], u = L.u, x = T.axis(1), y = (L.fy0 + L.fy1) / 2, bad = !D.good; put(q.c, L.W / 2, y, L.fs * 1.7, 0, 62, true); sfx(q.k === "ten" ? "ten" : bad ? "nagare" : "reveal", { vol: 0.8 }); if (q.i !== 1) act(q.i, "cast"); await nap(150); ring(x, y, D.c, 110, 12); if (!bad) rays(x, y, D.c, 190, 0.5); pop(x, y + L.fh * 1.02, `${D.n}<small>${SAID[q.k](q.n)}</small>`, { size: 32, ms: 1500, up: 4, col: D.c });
  if (q.k === "ten") { C3.swoop({ host: $("#game").parentNode, y: Math.max(0, L.fy0 - 70 * u), h: L.fy1 - L.fy0 + 140 * u, left: q.i === 1 }); burst(x, y, ["#fff6e4", RED, "#160a10"], 26, 420, "shard"); } else if (q.k === "kaze") { sfx("swing"); for (const k of [-0.3, 0, 0.3]) slash(x, y + k * 160 * u, k * 0.6, 330, D.c, 12); } else if (q.k === "akumu") { hurt(G, 0, q.n, { by: D.n }); act(0, "hurt"); act(2, "hurt"); } else burst(x, y, [D.c, "#fff", GOLD], 18, 260, bad ? "wisp" : "spark");
  await nap(430); const e = node(q.c); if (e) { e.style.opacity = 0; e.style.transition = "opacity .16s"; } await nap(150); wipe(q.c); place(G); lives(); hud();
}
// 敵の技。名前と、実際に起きたことの数字を出す
const DONE = { moeru: (v) => (v ? `場の札${v}枚が燃えた` : "燃やす札がなかった"), nuu: (v) => (v ? `場の札${v}枚を縫いとめた` : "縫う札がなかった"), yoroi: (v) => `次に放つ力-${v}`, kuu: (v) => (v ? `敵の命+${v}` : "敵の命は満タン"), yure: (v) => (v ? `取った札${v}枚が場へ落ちた` : "落とす札がなかった"), doku: (v) => `敵の番のたび命-2 あと${v}番`, tameru: () => "次の攻撃が2倍", ubau: (v) => (v ? "取った札を1枚奪った" : "奪う札がなかった"), shibari: (v, i) => (!G.p[2] ? "次の番 出せるのは1枚" : i ? "次の番 相棒が札を出せない" : "次の番 あなたが札を出せない"), akumu: (v) => `山札に悪夢札${v}枚`, nise: (v) => `山札に偽札${v}枚`, kawari: () => (G.p[2] ? "2人の手札が入れかわった" : "手札が山札とすりかわった"),
  tsuma: (v) => (v ? `手札を${v}枚喰って命を戻した` : "喰う札がなかった"), ikioi: (v) => `次からの攻撃+${v}`, sui: (v) => (v ? `奥義のたまりを${v}枚分吸った` : "吸うものがなかった"), saka: () => "次の番だけ盾が逆さま", nagasu: (v) => `場の札${v}枚が入れかわった`, fuu: (v, i, q) => (v ? `${q.C.map((c) => CHARM[c].n).join("と")}が効かない` : "封じるお守りがなかった"), togi: (v) => `この戦いの間ずっと攻撃+${v}`,
  shita: (v) => `奥義が打てない あと${v}番`, kabe: (v) => (v ? `壁が${v}枚立った 放つ力が半分` : "壁はもう3枚"), maku: () => "こいこいしても倍率が上がらない", baka: (v) => (v ? `手札${v}枚が別の月に化けた` : "化かす札がなかった") };
async function deed(q) {
  const D = M.DO[q.x], [x, y] = heart(1), u = L.u; pop(T.axis(), L.foe.h - 34 * u, `${D.n}<small>${DONE[q.x](q.n, q.i, q)}</small>`, { size: 34, ms: 1700, up: 6, col: D.c }); act(1, "cast"); const each = async (f, ms) => { for (const c of q.L || []) f(c); if (q.L?.length) await nap(ms); };
  if (q.x === "yoroi") { ring(x, y, D.c, 90, 14); burst(x, y, ["#fff", D.c], 16, 240, "shard"); sfx("block"); } else if (q.x === "tameru") { rays(x, y, RED, 200, 0.6); sfx("rage", { vol: 0.8 }); } else if (q.x === "kuu") { sfx("heal"); ring(x, y, "#5fe08a", 80, 9); if (q.n) pop(x, y - 34 * u, "+" + q.n, { col: "#7dff9e", size: 34 }); lives(); }
  else if (q.x === "nise" || q.x === "akumu") { sfx("deal"); const [a, b] = deckAt(); (q.L || []).forEach((c, k) => put(c, x - L.ox + (k - 1) * 46 * u, y + 30 * u, L.fs * 1.2, (k - 1) * 9, 60, true, 0)); await nap(430); for (const c of q.L || []) { put(c, a, b, L.fs, 0, 24, false, 220); await nap(90); } sfx("card"); await nap(120); place(G); }
  else if (q.x === "kawari") { sfx("swing"); const [a, b] = from(0), [c, d] = G.p[2] ? from(2) : deckAt(); bolt(a, b, c, d, D.c, 0.3); bolt(c, d, a, b, D.c, 0.3); burst(T.axis(), L.me.y, [D.c, "#fff"], 24, 300, "wisp"); place(G); fresh(q.N || G.p[0].hand); setTimeout(() => S.G && fresh(), 2200); }
  else if (q.x === "nuu") { sfx("splash"); await each((c) => bolt(x, y, ...spot(c), D.c, 0.2), 200); } else if (q.x === "moeru") { sfx("shot"); await each((c) => bolt(x, y, ...spot(c), D.c, 0.2), 200); await each((c) => burst(...spot(c), [D.c, GOLD, RED], 20, 260, "ember"), 180); place(G); }
  else if (q.x === "yure") { sfx("thud"); shake(1.1); for (const c of q.L || []) seat(c); place(G); } else if (q.x === "ubau") { sfx("swing"); await each((c) => put(c, x - L.ox, y, 0.8, -8, 50, true, 260), 300); place(G); } else if (q.x === "doku") { sfx("nagare", { vol: 0.7 }); for (const k of [0, 2]) if (men[k]) { const [a, b] = from(k); bolt(x, y, a, b, D.c, 0.24); setTimeout(() => S.G && burst(a, b, [D.c, "#7a2fb0"], 16, 200, "wisp"), 240); } } else if (q.x === "shibari") { sfx("splash"); const [a, b] = from(q.i); await bolt(x, y, a, b, D.c, 0.22); ring(a, b, D.c, 80, 10); act(q.i, "hurt"); }
  else if (q.x === "tsuma") { sfx("swing"); await each((c) => put(c, x - L.ox, y + 20 * u, 0.7, 12, 60, true, 240), 260); if (q.L?.length) { sfx("heal", { vol: 0.6 }); burst(x, y, [D.c, "#fff", RED], 18, 240, "petal"); } place(G); lives(); } else if (q.x === "ikioi") { sfx("rage", { vol: 0.7 }); rays(x, y, D.c, 190, 0.6); for (const k of [-0.5, 0, 0.5]) slash(x, y + k * 90 * u, 0.1, 210, D.c, 10); } else if (q.x === "togi") { sfx("bolt", { vol: 0.8 }); for (const k of [0, 1, 2]) setTimeout(() => S.G && (slash(x, y, k % 2 ? 0.7 : -0.7, 190, "#fff", 12), burst(x, y, ["#fff", GOLD], 12, 300, "spark")), k * 110); await nap(260); }
  else if (q.x === "sui") { sfx("nagare", { vol: 0.7 }); await Promise.all([0, 2].filter((k) => men[k]).map((k) => bolt(...from(k), x, y, D.c, 0.3))); ring(x, y, D.c, 90, 12); burst(x, y, [D.c, "#fff"], 18, 200, "wisp"); } else if (q.x === "saka") { sfx("reveal"); rays(x, y, D.c, 170, 0.6); shake(0.6); } else if (q.x === "fuu") { sfx("lock"); for (const k of [0, 2]) if (men[k]) { const [a, b] = from(k); await bolt(x, y, a, b, D.c, 0.18); ring(a, b, D.c, 80, 10); act(k, "hurt"); } }
  else if (q.x === "nagasu") { sfx("splash"); shake(0.8); for (const k of [0, 1]) slash(T.axis(1), L.fy0 + (0.3 + k * 0.45) * (L.fy1 - L.fy0), -0.05, 400, k ? "#dff6ff" : D.c, 34); (q.L || []).forEach((c, k) => { const n = slots.indexOf(c); put(c, L.W + 80, L.fy0 + 60 * u, L.fs, 40, 60, true, 260); if (n >= 0) slots[n] = q.N[k]; }); await nap(240); const [a, b] = deckAt(); for (const c of q.N || []) put(c, a, b, L.fs, 0, 24, true, 0); await nap(40); place(G); sfx("deal"); await nap(180); }
  else if (q.x === "kabe") { for (let k = 0; k < Math.max(1, q.n); k++) { sfx("thud", { vol: 0.8 }); shake(0.6); burst(x + (k - 0.5) * 70 * u, y + 40 * u, [D.c, "#8a4a2a", "#fff"], 16, 260, "shard"); ring(x, y, D.c, 90 + k * 30, 14); await nap(150); } }
  else if (q.x === "shita") { sfx("lock"); for (const k of [0, 2]) if (men[k]) { const [a, b] = from(k); await bolt(x, y, a, b, D.c, 0.2); ring(a, b, D.c, 90, 12); slash(a, b, 0.6, 120, RED, 12); act(k, "hurt"); } }
  else if (q.x === "maku") { sfx("swing"); for (const k of [-0.6, -0.2, 0.2, 0.6]) slash(x, y + k * 90 * u, k * 0.5, 260, k > 0 ? "#c8202e" : D.c, 16); ring(x, y, D.c, 120, 12); }
  else if (q.x === "baka") { sfx("reveal"); await each((c) => bolt(x, y, ...spot(c), D.c, 0.22), 220); await each((c) => burst(...spot(c), [D.c, "#fff", GOLD], 16, 220, "wisp"), 60); place(G); }
  hud("none"); await nap(560);
}
// 奥義。帯が流れたあと、効きめをその場所で見せる
async function ult(q) {
  const { i, id } = q, [x, y] = from(i), [fx, fy] = heart(1); ctl.off(); act(i, "ult"); T.shutBox(); const U_ = M.ULT[id]; (await C3.play(G.p[i].id, { host: $("#game").parentNode, name: U_.n, text: U_.t, tag: i ? "相棒の奥義" : "奥義", sfx })) || (await T.ultBand(G, i, id)); stop(); if (q.L && q.N) { if (id === "kitsune") q.L.forEach((c, k) => { const n = slots.indexOf(c); burst(...spot(c), ["#ff9a1f", GOLD, "#fff"], 12, 240, "petal"); if (n >= 0) slots[n] = q.N[k]; }); sfx("flip"); }
  if (id === "mukuro") { sfx("block"); ring(T.axis(), L.me.y, "#8fa6ff", 200, 18); } else if (id === "tanu") { sfx("nagare"); pop(fx, fy - 50 * L.u, "すやすや", { size: 30, col: MINT, ms: 1300 }); } else if (id === "biwa") { sfx("f_mori"); rays(fx, fy, GOLD, 170, 0.5); } else if (id === "oni") { sfx("rage"); rays(x, y, RED, 200, 0.7); } else { rays(x, y, GOLD, 180, 0.6); sfx("reveal"); }
  place(G); if (q.ink) { stain(G); for (const c in q.ink) if (node(+c)) burst(...spot(+c), [GOLD, "#fff"], 6, 160, "spark"); } if (!i && (q.new || q.N)) { fresh([...(q.new || []), ...(id === "kubi" ? q.N : [])]); setTimeout(() => S.G && fresh(), 2200); } hud(); await nap(260); return omen(G, q.fx || []);
}

/* ---- 手札を選ぶ。鬼札と同じ操作。押すと上がり、もう一度か場の札で決まる ---- */
const ctl = {
  mode: "", sel: null, drag: null, touch: null, q: null, O: null, hold: 0,
  on(mode, q) { const again = this.mode === mode; this.mode = mode; this.q = q; const X = (this.X = M.seen(G, 0)); if (mode === "play") { this.O = new Map(G.p[0].hand.map((c) => [c, c > 47 ? [] : options(X, c)])); if (!this.O.has(this.sel)) this.pick(null); } if (!again) tidy(); this.draw(); },
  off(played) { clearTimeout(this.hold); if (!this.mode) return; this.mode = ""; this.drag = null; this.pick(null, played); clear(); tip(""); hand0(); },
  pick(c, quiet) { if (this.sel !== c && G?.p[2] && !quiet) send({ t: "lift", c }); this.sel = c; if (G) G.sel = c; },
  tags(o, max = 2) { const e = el("div", "tg"); for (const q of closer(this.X, 0, o.L).slice(0, max)) if (q.done || q.left <= 2) e.append(el("span", q.done ? "d" : q.left === 1 ? "w" : "", q.done ? q.n + "!" : q.n)); return e.children.length ? e : null; },
  draw() {
    if (!this.mode || !G) return; clear(); const { sel, O, X } = this; T.seats(G, state, passing(), mine(), true);
    if (this.mode === "pick") { const { h, c, n } = this.q, own = c < 0; for (const f of G.field) node(f).classList.add(h.includes(f) ? "aim" : "dim"); if (P.help) for (const f of h) { const t = this.tags({ L: own ? [f] : [c, f] }); if (t) node(f).append(t); } return void tip(own ? `<span>場の好きな札を取る</span><span class="w">あと${2 - n}枚</span>` : `<span>${nameOf(c)}</span><span class="w">どっちを取る?</span>`); }
    const H = G.p[0].hand; for (const c of H) { const n = node(c), o = O.get(c) || []; n.classList.add("hand"); can(c, o.length > 0 || !!M.KA[M.kaOf(c)]?.good); if (P.help && o.length && (sel === null || sel === c)) { const b = o.map((x) => [x, closer(X, 0, x.L)[0]?.v || 0]).sort((a, z) => z[1] - a[1])[0][0], t = this.tags(b, sel === c ? 2 : 1); if (t) n.append(t); } if (sel !== null && sel !== c) n.classList.add("dim"); }
    hand0(); if (sel === null) return void tip(H.some((c) => c > 47 || O.get(c)?.length) ? "" : "<span>合う札なし 1枚を場へ</span>"); const o = O.get(sel); if (sel > 47) { const D = M.KA[M.kaOf(sel)]; for (const c of G.field) node(c).classList.toggle("dim", D.m !== "天"); return void tip(`<span class="m" style="--c:${mix(D.c, 0.62)}">${D.t}</span><span class="d">${D.good ? "もう一度で使う" : "もう一度で捨てる"}</span>`); } if (!o.length) return void tip(`<span>${nameOf(sel)}</span>${this.odd(sel)}<span class="d">もう一度で場へ</span>`);
    for (const c of G.field) node(c).classList.add("dim"); for (const x of o) for (const c of x.L.slice(1)) { const n = node(c); n.classList.remove("dim"); n.classList.add("aim"); if (P.help && o.length > 1) { const t = this.tags(x); if (t) n.append(t); } }
    const q = closer(X, 0, o[0].L), a = G.act, solo = o.length === 1, g = solo && a?.n ? o[0].L.filter((c) => bits(c, G.p[0]) & a.k).length : 0, mk = solo ? o[0].L.map((c) => mkOf(G.p[0], c)).filter(Boolean).slice(0, 1) : [], od = this.odd(sel); tip(`<span>${o.length > 1 ? "どれを取る?" : o[0].L.length > 2 ? "ぜんぶ取れる" : nameOf(o[0].f) + "を取る"}</span>` + od + (g ? (a.rev ? `<span class="s r">攻撃+${g * a.per}</span>` : `<span class="s">攻撃-${Math.min(a.n, g * a.per)}</span>`) : "") + mk.map((k) => `<span class="m" style="--c:${MG[k][1]}">${def(k, G.p[0].id).s}</span>`).join("") + (solo && P.help ? q.slice(0, Math.max(0, 2 - (g ? 1 : 0) - mk.length - (od ? 1 : 0))).map((x) => `<span class="${x.done ? "d" : "w"}">${x.n} ${x.done ? (x.more ? `+${x.more}文` : "完成") : "あと" + x.left}</span>`).join("") : ""));
  },
  // 読まれている札と、月が化けた札の一言
  odd(c) { const a = G.act, m = G.bake[c]; return (a?.x === "yomu" && M.aimed(G).includes(c) ? `<span class="m" style="--c:${M.DO.yomu.c}">読まれて攻撃+${a.v}</span>` : "") + (m === undefined ? "" : `<span class="m" style="--c:${M.DO.baka.c}">${m + 1}月に化けている</span>`); },
  choose(c, f) { const o = this.O.get(c); if (f != null) { const x = o.find((q) => q.L.includes(f)); return x && this.fin(c, x.f); } if (o.length > 1) return void sfx("no"); this.fin(c, o[0]?.f); },
  fin(c, f) { this.off(true); flying = c; sent++; G.p[0].hand = G.p[0].hand.filter((q) => q !== c); hand0(); const t = f != null ? spot(f) : null; put(c, t ? t[0] - L.ox + 5 * L.u : L.W * 0.5, t ? t[1] + 7 * L.u : L.fy1, L.fs * 1.12, 6, 45, true, 150); sfx("card", { vol: 0.6 }); send({ t: "play", c, f: f ?? null, k: sent }); if (tut) guide(""); status(); },
  give(c = this.sel) { if (!G || !M.canPass(G, 0) || this.mode !== "play" || c === null) return false; this.pick(null); this.off(); sfx("card"); send({ t: "pass", c }); return true; },
};
const hand0 = () => { if (G) place(G); };
// 相棒が見ている札。選んでいる札、取れる手札、取れる場の札を相棒の色で光らせる。自分の光り方と同じ
function eyes() {
  if (!G) return; const p = G.p[2], go = !!p && state === "think", X = go && M.seen(G, 2), up = go && p.hand.includes(G.up) ? G.up : null, O = go ? new Map(p.hand.map((c) => [c, c > 47 ? [] : options(X, c)])) : null, mine = up !== null ? O.get(up) : [], aim = new Set(p && view === "other" && G.eye ? G.eye : mine.flatMap((o) => o.L.slice(1)));
  for (const c of every()) { const n = node(c), at = p?.hand.includes(c); n.classList.toggle("ca2", !!(at && O?.get(c)?.length)); n.classList.toggle("se2", up === c); n.classList.toggle("di2", !!at && up !== null && up !== c); const t = aim.has(c); n.classList.toggle("ai2", t); const e = $(".pe", n); if (t && !e) n.append(el("div", "pe", "相棒")); else if (!t) e?.remove(); }
  if (ctl.mode || !p) return; if (up === null) return void tip(view === "other" && G.eye ? '<span class="s">相棒</span><span>どれを取るか選んでいる</span>' : ""); const L = mine.length === 1 ? mine[0].L : null, q = L ? closer(X, 0, L) : []; tip(`<span class="s">相棒</span><span>${up > 47 ? nameOf(up) + " " + M.KA[M.kaOf(up)].t : !mine.length ? nameOf(up) + "を場へ" : !L ? nameOf(up) + "で取る" : L.length > 2 ? "ぜんぶ取れる" : nameOf(mine[0].f) + "を取る"}</span>` + (P.help ? q.slice(0, 1).map((x) => `<span class="${x.done ? "d" : "w"}">${x.n} ${x.done ? (x.more ? `+${x.more}文` : "完成") : "あと" + x.left}</span>`).join("") : ""));
}
// 頼みごと。相棒の手札は「出して」「ちょうだい」、場の札は「取って」
function wish(c) { if (!G.p[2]) return look(c); if (G.p[2].hand.includes(c)) return T.wishBox(G, c, [["out", "出して"], ...(M.canPass(G, 2) ? [["give", "ちょうだい"]] : [])]); if (G.field.includes(c)) return T.wishBox(G, c, [["take", "取って"]]); look(c); }
const inside = (e) => S.co && G && S.G === G && !$("#game").hidden && !near0(e).closest?.("button,.wish,.guide,.dp") && !near0(e).closest?.(".ov"), at = (e) => { const n = near0(e).closest?.(".k"); return n ? +n.dataset.c : under(e.clientX, e.clientY); };
$("#game").addEventListener("pointerdown", (e) => {
  if (!inside(e) || e.button > 0) return; clearTimeout(ctl.hold); const c = at(e), own = c !== null && G.p[0].hand.includes(c); if (ctl.mode === "play" && own) { e.preventDefault(); ctl.drag = { c, x: e.clientX, y: e.clientY, was: ctl.sel === c, on: false }; if (ctl.sel !== c) { ctl.pick(c); sfx("card", { rate: 1.1 }); ctl.draw(); } } else ctl.touch = { c, x: e.clientX, y: e.clientY };
  if (c !== null) ctl.hold = setTimeout(() => { if (ctl.drag?.on || !(ctl.drag || ctl.touch)) return; ctl.drag = ctl.touch = null; if (G?.field.includes(c) && G.p[2]) wish(c); else if (G) look(c); }, 480);
});
addEventListener("pointermove", (e) => { const d = ctl.drag || ctl.touch; if (!d || !G) return; if (!d.on && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 12) return; clearTimeout(ctl.hold); if (d !== ctl.drag) return; d.on = true; put(d.c, e.clientX - L.ox, e.clientY - 30 * L.u, 1.1, 0, 60, true, 0); });
addEventListener("pointercancel", () => { clearTimeout(ctl.hold); ctl.touch = null; if (ctl.drag) { ctl.drag = null; ctl.draw(); } });
addEventListener("pointerup", (e) => {
  clearTimeout(ctl.hold); const d = ctl.drag, t = ctl.touch; ctl.drag = ctl.touch = null; if (!S.co || !G || S.G !== G) return; const O = ctl.O;
  if (d) { if (ctl.mode !== "play" || !O?.has(d.c)) return hand0(); if (!d.on) return void (d.was && ctl.choose(d.c)); const B = L.pal; if (M.canPass(G, 0) && e.clientX - L.ox > B.x && e.clientY > B.y - 10 && e.clientY < B.y + B.h) return void ctl.give(d.c); if (e.clientY > L.me.y) return ctl.draw(); let f = null, m = 1e9; for (const c of G.field) { const [x, y] = spot(c), k = Math.hypot(x - e.clientX, y - e.clientY); if (k < m) { m = k; f = c; } } if (m > L.fw * 0.95) f = null; const o = O.get(d.c); if (o.length > 1 && !(f != null && o.some((q) => q.L.includes(f)))) { sfx("no"); return ctl.draw(); } return ctl.choose(d.c, o.length === 1 ? o[0].f : o.length ? f : null); }
  if (!t || !inside(e)) return; const c = at(e); if (c !== t.c) return; if (ctl.mode === "pick" && ctl.q.h.includes(c)) { ctl.off(); send({ t: "pick", v: c }); return status(); } const { sel } = ctl, drop = () => { ctl.pick(null); ctl.draw(); };
  if (c === null) return void (ctl.mode === "play" && sel !== null && drop()); if (!G.field.includes(c)) return G.p[2]?.hand.includes(c) ? wish(c) : look(c); if (ctl.mode !== "play") return wish(c); if (sel !== null && O.get(sel).some((q) => q.L.includes(c))) return ctl.choose(sel, c);
  const m = G.p[0].hand.filter((h) => O.get(h).some((q) => q.L.includes(c))); if (m.length) { ctl.pick(m[0]); sfx("card", { rate: 1.1 }); ctl.draw(); } else if (sel !== null) drop(); else wish(c);
});

/* ---- 進行 ---- */
// 初めての1戦だけの案内
const STEP = [() => (two() ? "<b>2人が手札を1枚ずつ出す</b><br>「盾」の印の札を取れば敵の攻撃が弱まる" : "<b>手札を2枚出す</b><br>「盾」の印の札を取れば敵の攻撃が弱まる"), () => (two() ? "<b>相棒の手札は下にいつも見える</b><br>押せば「出して」「ちょうだい」と頼める" : "<b>札を取るたび奥義がたまる</b><br>いっぱいになったら左下を長押しで打つ")], KOI = "<b>2つを見くらべて選ぶ</b><br>「放つ」敵の命を削る。敵は攻撃できない<br>「こいこい」倍率+1。先に敵の攻撃を受ける";
const hint = (s, top) => { guide(s); const g = $(".guide", $("#app")); if (g) g.style.top = top + "px"; };
function coach() { if (tut && tut < 3) hint(STEP[tut - 1](), L.ny + 2 * L.u); else guide(""); if (tut && tut < 3) tut++; else if (tut === 3) tut = 4; }
// 自分が動けるか、相棒を待つか
function status() { const p = G.p[2], on = ctl.mode; state = !p ? "" : view === "decide" ? "talk" : view === "other" ? "pick" : p.held ? "held" : p.left > 0 && p.hand.length ? "think" : "done"; whose(on ? 0 : 1); T.seats(G, state, passing(), mine(), !!on); eyes(); }
const bow = (o) => { scr = o; }; // いま重ねて出している画面
function table(foe) { foeNow = foe; G = board(foe); flying = fly = null; prev = new Map(); G.hp = [G.life, G.foe.life]; S.G = G; $("#game").hidden = false; V.over.textContent = ""; bare(); T.dress(true); size(); seatMen(G.p[0].id, G.p[1].id, G.p[2]?.id); life(0, G.life, G.max, true); life(1, G.foe.life, G.foe.max, true); T.refresh(G); feed(G); whose(1); }
const desk = () => { S.G = G = null; heat(0); ctl.mode = ""; T.shutBox(); $("#game").hidden = true; calmly(); purge(); };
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
const tune = (f) => (M.BOSS.includes(f.id) ? "nushi" : f.hard || K.step % 2 ? "michi" : M.FOE[f.id].home); // step: 層の中の段
// 曲の重ね。こいこいの間、半分まで弱った主、命の4分の1を持っていく攻撃の前に全部重なる
const heated = () => (G.koi || (M.BOSS.includes(G.foe.id) && G.foe.life <= G.foe.max / 2) || (G.act?.n || 0) >= G.life / 4 ? 1 : G.life <= G.max * 0.3 || G.foe.mad ? 0.6 : 0);
async function gift(q) {
  rest = null; stage = "gift"; desk(); hush(); if (q.done) return bow(U.idle("相棒を待っている", bag())); const H = { me: K.p[0].id, ch: [...K.p[0].ch], lv: K.p[0].lv }, my = ++turn, B = bag(), go = async (k, o) => { const a = await V.reward(H, k, q[k][0], { again: (_, n) => q[k][n], times: q[k].length - 1, G: B, heal: healed, ...o }); return my === turn ? a : new Promise(() => {}); }; bow(null);
  const c = await go("ch", { n: q.n }), k = q.mk && (await go("mk")); healed = ""; send({ t: "got", c, m: k ? q.mk.flat().indexOf(k) : 0 });
}
const ids = () => K.p.map((p) => p.id), mapOf = (q, o = {}) => chart(q, { T: atlas.m, trail: atlas.a, K, two: two(), ids: ids(), bag: bag(), ...o });
function face(q) { // 地図、秘宝選び、寄り道
  if (stage === "road" && q.t !== "road") sfx(q.k === "fire" ? "fire" : q.ev === "ten" ? "ten" : "foot"); stage = q.t; rest = q.t === "stop" ? q : null; desk(); turn++; hush(); if (q.t === "road") { atlas = { m: q.save.m, a: q.save.a }; bow(mapOf(q, { send })); } else if (q.t === "trove") bow(U.trove(q, K, two(), bag(), send)); else bow(U.stop(q, K, me(), two(), bag(), send));
}
// 届いた番号を手元の並び(0 自分、1 敵、2 相棒)に直す
function mend(q) { const f = (o) => o && o.i === 1 && (o.i = 2); f(q); f(q.a); f(q.v?.a); q.fx?.forEach(f); return q; }
async function trip(m) {
  const my = ++lap; seatNo = m.me; jotted(m.now); watchful(true); sent = m.v?.k0 || 0; tut = P.co ? 0 : 1; K = m.kit; M.wear(true, K.fl || 0); view = ""; atlas = null; gate = m.ph === "lead" ? -1 : K.fl; if (m.now) mend(m.now); if (m.ph === "lead") { if (!m.set[m.me]) { music("select"); ready("tabi"); const at = ++turn; V.lead(P, Infinity, "これで行く", "相棒を待っている").then((id) => { if (at !== turn) return; keep(); send({ t: "lead", id }); }); } else bow(U.idle("相棒が選んでいる")); }
  if (m.ph === "fight") { table(m.foe); mend({ v: m.v }); sync(m.v); make(G.mk, {}, G.p[0].id); stain(G); if (m.now.t === "wait" && m.now.c >= 0) { fly = m.now.c; sync(m.v); const [x, y] = deckAt(); put(fly, x + 6 * L.u, y - 14 * L.u, L.fs * 1.2, 0, 44, true, 0); } prev = new Map(M.whole(G).L.map((y) => [y.k, y.pts])); lives(); music(tune(m.foe)); hud(); hand0(); post(m.now); } else if (m.now) post(m.now);
  for (;;) {
    const q = await next(); pace(); stop(); if (my !== lap) throw out; moved = performance.now(); while (ctl.drag?.on) await nap(40); if (q.kit) { K = q.kit; M.wear(true, K.fl || 0); C3.want(["dai", ...K.p.map((p) => p.id).filter(Boolean)]); }
    if (q.v && G) { // 戦いの出来事
      if (V.over.firstChild && !["go", "wait", "decide"].includes(q.t) && scr?.deci) { V.over.textContent = ""; guide(""); bow(null); } if (["go", "wait", "decide"].includes(q.t)) { arm(q); continue; }
      if (q.t === "play" || q.t === "draw") fly = q.c; else if (["take", "lay"].includes(q.t)) fly = null; if (q.t === "play" && !q.i) { sync({ ...q.v, k0: -1 }); await show(q); flying = null; } else { sync(q.v); view = ""; await show(q); } stop(); if (!["loose", "hit", "slay", "fall"].includes(q.t)) lives(); hud(q.t === "loose" ? "off" : ["hit", "deed", "miss", "venom", "wave", "bead", "nagare", "deal", "rise"].includes(q.t) ? "none" : ""); if (ctl.mode) ctl.on(ctl.mode, ctl.q); else status(); continue;
    }
    if (q.t === "nod") { scr?.nod?.(q.say); if (q.say[1]) sfx("ding", { vol: 0.5 }); continue; }
    if (q.t === "wish") { if (!G) continue; G.wish = q.w; T.marks(G); const w = q.w[1]; if (q.i === 2 && w) { T.bubble(`${nameOf(w.c)}を${{ out: "出して", give: "ちょうだい", take: "取って" }[w.k]}`); sfx("call", { vol: 0.5 }); buzz(12); } continue; }
    if (q.t === "lift") { if (G?.p[2]) { G.up = q.c; if (!ctl.drag?.on) place(G); eyes(); } continue; }
    if (q.t === "who") { if (q.set[seatNo] && two() && !q.set[1 - seatNo]) { V.over.textContent = ""; bow(U.idle("相棒が選んでいる")); } else if (two() && !q.set[seatNo]) pop(innerWidth / 2, 70, `相棒 ${T.nmOf(K.p[1].id)}`, { size: 24, ms: 1800, up: 8 }); continue; }
    if (q.t === "gift") { gift(q).catch(oops); continue; } if (["road", "stop", "trove"].includes(q.t)) { if (q.t === "road" && gate !== q.save.f) { turn++; desk(); V.over.textContent = ""; bow(null); hush(); purge(true); await U.floor(q.save.f, q.save.m.at(-1)[0].i ?? q.save.m.at(-1)[0].id, q.save.f ? `命の上限+${R.MORE} 命が戻った` : ""); gate = q.save.f; stop(); } face(q); continue; } if (q.t === "picked") { scr?.mark?.(q.pick); if (q.pick[1] >= 0) sfx("tick"); continue; }
    if (q.t === "lot") { await scr?.lot?.(q.v, q.pick, wait); stop(); continue; } if (q.t === "look") { scr?.look?.(q.s, q.v); continue; } if (q.t === "prize") { turn++; await U.prize(q.k); stop(); continue; }
    if (q.t === "done") { turn++; V.over.textContent = ""; bow(rest ? U.stop({ ...rest, done: 1 }, K, me(), true, bag(), send) : U.idle("相棒を待っている", bag())); continue; } if (q.t === "mate") { scr?.life?.(K, q.rel); if (rest) rest.rel = q.rel; pop(innerWidth / 2, 66, "相棒 " + q.s, { size: 22, ms: 1600, up: 8, col: GOLD }); sfx("tick"); continue; }
    if (q.t === "news") { turn++; await U.result(q, K, scr); stop(); continue; }
    if (q.t === "meet") { turn++; stage = ""; ready(tune(q.foe)); desk(); V.over.textContent = ""; bow(null); foeNow = q.foe; await V.versus(K.p[0].id, q.foe.id, two() ? K.p[1].id : null, ["gate", { rate: M.BOSS.includes(q.foe.id) ? 0.86 : 1 }]); stop(); table(q.foe); if (D.meet(q.foe.id)) { hit(D.cho()); await U.greet(q.foe.id, two()); } music(tune(q.foe)); continue; }
    if (q.t === "won") { const was = G?.life; healed = q.boss ? `命 全快 ${K.life}/${K.max}` : was === undefined ? "" : K.life > was ? `勝って命+${K.life - was} <small>${K.life}/${K.max}</small>` : `命は満タン`; if (G) { G.life = K.life; life(0, K.life, K.max); const [x, y] = heart(0); if (q.rest) pop(x + 30 * L.u, y - 30 * L.u, "命+" + q.rest, { col: "#7dff9e", size: 34 }); sfx("heal"); await nap(q.boss ? 900 : 620); } if (tut) { tut = 0; P.co = 1; keep(); } continue; }
    if (q.t === "bye") { pop(innerWidth / 2, innerHeight * 0.4, "ここから1人<small>敵も1人分に軽くなる</small>", { size: 30, ms: 2200, up: 6 }); if (G?.p[2]) { alone(); place(G, true); hud(); } continue; }
    if (q.t === "over") { desk(); turn++; watchful(false); box(null, q.day); if (q.won) { music("win"); sfx("fanfare"); } else hush(); U.ending(q, K.p[0].id, q.names, send, q.day ? { top: note(q) } : q.won ? D.clear(q.deep, K.p[0].id) : null, seatNo === 0); if (q.won) hit(...D.won(q.deep, q.who.length > 1), ...(q.day ? round3(q.day) : [])); await race(new Promise(() => {})); }
  }
}
// 自分の出番、相棒の札選び待ち、放つかこいこいか
function arm(q) {
  fly = q.t === "wait" && q.c >= 0 ? q.c : null; sync(q.v); view = q.t === "decide" ? "decide" : q.t === "wait" && q.i ? "other" : ""; if (q.t !== "decide" && scr?.deci) { V.over.textContent = ""; guide(""); bow(null); } G.eye = q.t === "wait" && q.i ? q.h : null; place(G); stain(G);
  if (q.t === "wait" && !q.i) ctl.on("pick", q); else if (q.t !== "decide" && G.p[0].left > 0 && G.p[0].hand.length && flying === null) { ctl.on("play"); if (q.late) pop(T.axis(1), L.me.y, "場が変わった もう一度", { size: 24, ms: 1500, up: 6 }); } else ctl.off(); hud();
  if (q.t === "decide") { if (scr?.deci) V.over.textContent = ""; T.shutBox(); const D = T.decide(G, { ...q, say: q.say }); bow(D); if (tut) { tut = 0; P.co = 1; keep(); hint(KOI, L.fy0 + 46 * L.u); pin(); } else guide(""); } if (ctl.mode || view === "decide") { if (!queued()) { sfx("ding", { vol: 0.35 }); buzz(12); } } status();
}
export const michi = (o) => ((io = o), {
  begin(m) { summon(); M.wear(true); S.co = T.hooks({ send, give: () => ctl.give(), map: () => (atlas && !G ? () => mapOf({ W: [] }) : null), quit: () => document.getElementById("exit").click(), rank: () => (M.BOSS.includes(foeNow?.id) ? [M.LASTS.includes(foeNow.id) ? "最後の主" : "層の主", GOLD] : foeNow?.hard ? ["強敵", GOLD] : ["妖怪", "#ffb3bd"]) }); run(() => trip(m)).catch(oops); },
  snap(m) { for (const q of m.q) { mend(q); jotted(q); if (q.t !== "yell") post(q); else if (G) { T.bubble(T.CALL[q.n]); sfx("call", { vol: 0.5 }); act(2, "cast"); } } },
  over: (m) => { post({ ...m, t: "over", names: o.room().cast.map((p) => p.name) }); return new Promise(() => {}); }, // 結果は自分の画面で出す
  stop() { watchful(false); lap++; sweep(); C3.drop(); ctl.mode = ""; clearTimeout(ctl.hold); G = null; turn++; halt(); T.dress(false); S.co = null; M.wear(false); purge(true); }, resume() {}, unbook() {},
  bye: () => (K && two() ? "相棒はそのまま1人で続ける" : box(undefined, K?.day)?.d ? "ロビーの「続きから」で再開できる" : "記録はまだない。次は最初から"), early: () => true,
  // 記録。人数が同じ時だけ続きから遊べる
  saved(n, day) { const s = box(undefined, day); return s?.n === n && s.d?.v === 3 && (!day || s.d.y === day) ? { t: (s.d.e ? M.nth(s.d.e) + " " : "") + R.place((s.d.f || 0) * (R.LAST + 1) + s.d.s) + "から", load: (at) => { const d = { ...s.d, p: [...s.d.p] }; if (n > 1 && at !== s.i) d.p.reverse(); return d; } } : null; },
  deep: D,
  peek: () => ({ G, K, ctl, S, L, scr, U, T, M, R, spot, bits, P, atlas, state, view }),
});
