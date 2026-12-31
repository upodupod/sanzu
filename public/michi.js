// 道連れ: 画面の進行。サーバーから届く出来事を順に見せる。2人が同時に動けるよう、手札を選んでいる間も相棒の動きは流れ続ける
import { CHARM, GROUND, HOME, MARK, bits, def, fresh as blank, lvOf, mkOf, nameOf } from "./oni-core.js";
import * as M from "./michi-core.js";
import * as R from "./michi-road.js";
import * as U from "./michi-ui.js";
import { CAST } from "./cast.js";
import { GOLD, RED } from "./punk.js";
import { $, L, MG, S, banner, bare, bolt, burst, can, clear, deckAt, el, fire, flash, heart, labels, life, make, men, node, ofudas, place, pop, put, rays, ring, seat, seatMen, shake, slash, slots, spot, stain, swap, thunder, tidy, under, wait, whose, fresh, size } from "./oni-table.js";
import { closer, nm, options } from "./oni-assist.js";
import { feed } from "./oni-log.js";
import * as V from "./oni-sheets.js";
import { P, bar, buzz, calmly, dawn, guide, halt, hurt, keep, look, nap, near0, next, omen, one, pace, pin, post, queued, race, read, run, slam, stop, tally, tip } from "./oni-play.js";
import { burn, crush, koiban, volley, yakuban } from "./oni-fx.js";
import { heat, music, ready, sfx } from "./sound.js";

const SAVE = "sanzu-michi", box = (v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(SAVE)); v ? localStorage.setItem(SAVE, JSON.stringify(v)) : localStorage.removeItem(SAVE); } catch {} return null; };
let io = null, G = null, K = null, seatNo = 0, sent = 0, fly = null, tut = 0, scr = null, turn = 0, prev = new Map(), view = "";
const two = () => K.p.length > 1 && !K.p[1].out, me = () => ({ id: K.p[0].id, ch: new Set(K.p[0].ch), lv: K.p[0].lv }), send = (o) => io.send(o), name = (id) => CAST[id.split(":")[0]].name;
// 届いた持ち物から手元の台を作る。p は [自分, 敵, 相棒]
function board(foe) {
  const H = { co: 1, field: [], deck: [], web: [], cap: [], gone: [], tmp: {}, mk: K.mk, cut: K.cut, mult: 1, carry: 0, koi: 0, n: 0, life: K.life, max: K.max, act: null, over: null, foe: foe ? { id: foe.id, life: foe.life, max: foe.life, bone: 0 } : { id: "oni", life: 1, max: 1 }, ground: foe ? HOME[foe.id] : "toba", log: [], story: [] };
  const man = (q) => Object.assign(M.mate(H, q), { ch: new Set(q.ch), lv: { ...q.lv }, g: { ...q.g }, out: !!q.out }), none = { id: H.foe.id, ch: new Set(), lv: {}, mk: {}, tmp: {}, g: {}, hand: [], cap: [], x: 0, by: {}, st: blank(), out: true, get life() { return H.foe.life; }, get max() { return H.foe.max; } };
  H.p = [man(K.p[0]), none, ...(two() ? [man(K.p[1])] : [])]; if (K.p.some((q) => q.id === none.id)) none.id += ":1"; return H;
}
const bag = () => Object.assign(board(null), { rest: 1 });
// 届いた「自分から見た台」を写す。山札と相棒の手札は中身が分からないので、見えていない札を仮に置く
function sync(v) {
  Object.assign(G, { field: v.f, web: v.w, cap: v.cap, gone: v.gone, tmp: v.tmp, mult: v.m, carry: v.c, koi: v.k, n: v.n, life: v.life, foe: v.foe, act: v.a }); if (v.k0 >= sent) flying = null; if (v.p.length < 2 && G.p[2]) { G.p.length = 2; S.co.layout(); }
  v.p.forEach((q, i) => { const p = G.p[i ? 2 : 0]; if (p) Object.assign(p, { left: q.left, x: q.x, by: q.by, st: q.st, g: q.g, ch: new Set(q.ch), out: q.out }); }); const p = G.p[2], seen = new Set([...v.f, ...v.h, ...v.cap, ...v.gone, ...G.cut, fly]); G.p[0].hand = v.h.filter((c) => c !== flying); if (p?.out) { G.p.length = 2; S.co.layout(); }
  const top = v.top || [], A = [...new Set([...(p?.hand || []), ...G.deck, ...Array(48).keys()])].filter((c) => !seen.has(c)), H = p && !p.out ? v.o || A.filter((c) => !top.includes(c)).slice(0, v.p[1].n) : []; if (p) p.hand = H; G.see = !!v.o; G.deck = [...top, ...A.filter((c) => !H.includes(c) && !top.includes(c))]; G.seen = top.length;
}
let flying = null; // 出したばかりで、まだ返事が来ていない自分の札
function guess(q) { const c = q.c, D = G.deck, H = G.p[2]?.hand || []; if (q.t === "play" && q.i && !H.includes(c)) { const n = Math.floor(Math.random() * H.length), h = H[n], k = D.indexOf(c); swap(c, h); H[n] = c; if (k >= 0) D[k] = h; } if (q.t === "draw" && D[0] !== c) { const h = D[0], k = D.indexOf(c), m = H.indexOf(c); swap(c, h); D[0] = c; if (k >= 0) D[k] = h; else if (m >= 0) H[m] = h; } }
const act = (i, a) => (i === 2 ? U.nudge(a) : men[i]?.act(a)), from = (i) => (i === 2 ? [L.mh[0] + L.ox, L.mh[1]] : heart(i));

/* ---- 見せ方 ---- */
let state = "";
function hud(off) {
  labels(); const s = M.score(G, 0), m = G.mult + G.p[0].x, e = $(".side.me .now"), kill = s.sum && s.hit >= G.foe.life, h = s.sum ? `<small>${kill ? "とどめ" : "放てば"}</small>${s.hit}` : m > 1 ? `<small>倍率</small>×${m}` : ""; e.className = "now" + (s.sum ? (kill ? " kill" : "") : " x"); if (e.innerHTML !== h) { e.innerHTML = h; if (h) e.animate([{ transform: "scale(1.3)" }, { transform: "none" }], 200); }
  const k = G.mult > 1; burn(k); heat(k ? 1 : G.life <= G.max * 0.3 || G.foe.mad ? 0.6 : 0); bar(M.seen(G, 0)); U.forecast(G, off); U.marks(G); U.tag(G, state, ctl.mode === "play" && ctl.sel !== null && M.canPass(G, 0) && !G.p[2]?.out);
}
function jot(q) { // 戦闘ログ
  const A = G.story; if (q.t === "deal" || !A.length) A.push({ n: G.n, rows: [], end: null }); const D = A.at(-1), was = G.hp || [G.life, G.foe.life], life = [G.life, G.foe.life]; G.hp = life; const row = (i, h = "") => { D.rows.push({ i, h, s: [], l: [] }); return D.rows.at(-1); }, fx = (r, F = []) => { for (const f of F) { const k = f.c || f.m || f.l; r.s.push({ e: k, i: f.i, v: f.v, b: f.b, lv: CHARM[k] ? lvOf(G.p[f.i], k) : 0 }); } };
  if (["plan", "rage", "slay", "fall"].includes(q.t)) return; if (q.t === "nagare") { D.end = { i: -1 }; return; } const foe = ["hit", "miss", "deed"].includes(q.t), i = foe ? 1 : q.i ?? 0; let r = D.rows.at(-1); if (!r || q.t === "play" || q.t === "deal" || q.t === "koi" || q.t === "loose" || q.t === "pass" || (foe && r.i !== 1)) r = row(i, q.t === "deal" ? "局の始め" : ""); const last = r.s.findLast((s) => s.c !== undefined);
  if (q.t === "play" || q.t === "draw") r.s.push({ c: q.c, deck: q.t === "draw" }); else if (q.t === "take") { const s = last?.c === q.L[0] ? last : (r.s.push({ c: q.L[0] }), r.s.at(-1)); s.T = q.L.slice(1); } else if (q.t === "lay" && last) last.to = "場へ"; else if (q.t === "blow" && last) last.to = "底へ"; else if (q.t === "guard") r.s.push({ t: q.n ? `防ぐ ${q.was}→${q.n}` : "防ぎきった" }); else if (q.t === "yaku") r.s.push({ t: q.N, g: 1 }); else if (q.t === "koi") r.s.push({ t: "こいこい", g: 1 }); else if (q.t === "pass") r.s.push({ t: "札を渡した" }); else if (q.t === "hit") r.s.push({ t: `攻撃 ${q.d}` }); else if (q.t === "miss") r.s.push({ t: "攻撃は届かず" }); else if (q.t === "deed") r.s.push({ t: M.DO[q.x].n });
  else if (q.t === "loose") { D.end = { i, d: q.d, y: q.w.L.map((y) => y.n) }; r.s.push({ t: `放つ ${q.w.pts}文×${q.w.mul}`, g: 1 }); fx(r, [...q.w.plus.map(([, v, c]) => ({ c, i, v: (v > 0 ? "+" : "") + v + "文" })), ...q.w.xs.slice(1).map(([, v, c]) => ({ c, i, v: "倍率+" + v }))]); }
  fx(r, q.fx); for (const k of [0, 1]) if (was[k] !== life[k]) { const o = r.l.find((x) => x[0] === k); if (o) o[2] = life[k]; else r.l.push([k, was[k], life[k]]); }
}
const lives = () => { life(0, G.life, G.max); life(1, G.foe.life, G.foe.max); };
async function show(q) {
  const { i } = q, u = L.u, t = q.t; if (t === "yaku") { const N = q.L.filter((y) => (prev.get(y.k) || 0) < y.pts); q.M = N.length ? N : q.L; q.N = q.M.map((y) => y.n).slice(0, 2).join("・"); q.more = q.M.reduce((a, y) => a + y.pts - (prev.get(y.k) || 0), 0); prev = new Map(q.L.map((y) => [y.k, y.pts])); } jot(q); feed(G);
  if (t === "deal") { ctl.off(); prev = new Map(); state = ""; make(G.mk, {}, G.p[0].id); slots.length = 0; G.log = []; const [dx, dy] = deckAt(); for (let c = 0; c < 48; c++) put(c, dx, dy, L.fs, 0, 1, false, 0); hud("none"); ofudas(G); await nap(60); const all = [...G.field, ...G.p[0].hand]; all.forEach((c, n) => (node(c).style.transitionDelay = n * 18 / S.fast + "ms")); place(G); for (let n = 0; n < 6; n++) sfx("deal", { at: n * 0.075, rate: 0.95 + n * 0.03, gap: 1 }); await nap(560); for (const c of all) node(c).style.transitionDelay = ""; if (G.mult > 1) await banner("倍率 ×" + G.mult, "流れのつづき", "k", 700); stop(); await dawn(G, q.fx); lives(); return; }
  if (t === "rage") { men[1].act("ult"); sfx("rage"); flash(RED, 0.4); shake(0.9); await banner("本気", name(G.foe.id) + "の攻めが激しくなる", "", 900); return; }
  if (t === "plan") { state = G.p[2] ? "think" : ""; hud(); sfx("tick", { vol: 0.7 }); const b = $(".act"); b.animate([{ transform: "translateX(-16%)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 170, easing: "ease-out" }); await nap(120); return coach(); }
  if (t === "play") { if (i) { state = "done"; act(2, "atk"); put(q.c, L.W * 0.55, L.fy1 - 4 * u, L.fs * 1.1, 4, 44, true); sfx("card"); await nap(330); } else if (q.c !== flying) { put(q.c, L.W * 0.45, L.fy1, L.fs * 1.1, -3, 44, true); await nap(160); } return; }
  if (t === "draw") { const [x, y] = deckAt(); put(q.c, x + 6 * u, y - 14 * u, L.fs * 1.2, 0, 44, true); sfx("flip"); await nap(i ? 330 : 290); return; }
  if (t === "lay") { seat(q.c); place(G); sfx("put", { vol: 0.8 }); await nap(210); return hud(); }
  if (t === "take") { await slam(G, i, q.L); if (q.ink) stain(G); place(G); hud(); await nap(190); return omen(G, q.fx); }
  if (t === "guard") { const [x, y] = U.boxAt(), [a, b] = spot(q.L[0]); sfx("lift", { rate: 1.2 }); await bolt(a, b, x, y, "#7dffd8", 0.2); stop(); ring(x, y, "#7dffd8", q.n ? 50 : 90, 8); U.boxHit(); if (!q.n) { sfx("block"); pop(x + 30 * u, y + 8 * u, "防いだ", { size: 34, col: "#7dffd8" }); burst(x, y, ["#7dffd8", "#fff"], 18, 300, "shard"); await nap(200); } else await nap(60); return; }
  if (t === "zap") { const p = omen(G, q.fx.slice(0, 1), true).then(() => omen(G, q.fx.slice(1))), [a, b] = q.c !== undefined ? spot(q.c) : from(i), [x, y] = heart(1), col = q.by === "rai" ? "#b98aff" : "#ff8a3c"; sfx(q.by === "rai" ? "bolt" : "shot", { vol: 0.8 }); if (q.c === undefined) act(i, "cast"); await (q.by === "rai" ? thunder(a, b, x, y, col) : bolt(a, b, x, y, col)); stop(); hurt(G, 1, q.n, { heavy: q.n > 9 ? 1 : 0, by: def(q.by).n }); await p; await nap(60); return hud(); }
  if (t === "heal") { const p = omen(G, q.fx, true), [a, b] = spot(q.c), [x, y] = heart(0); sfx("heal", { vol: 0.7 }); await bolt(a, b, x, y, "#5fe08a"); stop(); life(0, G.life, G.max); pop(x + 30 * u, y - 24 * u, "+" + q.n, { col: "#7dff9e", size: 30 }); ring(x, y, "#5fe08a", 56, 7); return p; }
  if (t === "up") return omen(G, q.fx);
  if (t === "blow") { const [x, y] = spot(q.c); sfx("swing", { vol: 0.6 }); ring(x, y, "#7dffd8", 80, 8); put(q.c, x - L.ox + 60 * u, y - 46 * u, L.fs * 0.9, 200, 44, true, 190); await nap(190); place(G); return omen(G, q.fx); }
  if (t === "yobi") { const [x, y] = deckAt(); ring(x + L.ox, y, "#5fc8ff", 70, 10); sfx("splash"); return omen(G, q.fx); }
  if (t === "yaku") { hud(); act(i, "cast"); guide(""); const ids = [...new Set(q.M.flatMap((y) => y.ids.slice(-5)))].slice(0, 5); await yakuban(G, 0, q.N, i ? "相棒の1枚でそろった" : "", ids, q.more >= 8 ? 3 : q.more >= 4 ? 2 : 1); stop(); return; }
  if (t === "koi") { act(0, "cast"); if (G.p[2]) U.nudge(); hud(); await koiban(0, G.mult + G.p[0].x); stop(); await omen(G, q.fx); lives(); return; }
  if (t === "loose") { const heavy = q.d >= 60 ? 2 : 1; ctl.off(); hud("off"); const shut = await tally(G, i, q.w, { head: i ? "相棒が放つ" : "放つ", cap: q.bone ? `骨の盾-${q.bone} 痛み <b>${q.d}</b>` : "", d: q.d }); act(i, heavy > 1 ? "ult" : "atk"); if (i) men[0].act("cast"); sfx(heavy > 1 ? "kiwami" : "swing"); shut(); if (heavy > 1) await nap(140); await volley(0, [...new Set(q.w.L.flatMap((y) => y.ids.slice(-5)))].slice(0, 6), heavy > 1); stop(); hurt(G, 1, q.d, { heavy }); await nap(heavy > 1 ? 420 : 240); await omen(G, q.fx); lives(); await nap(160); return; }
  if (t === "miss") { state = ""; men[1].act("atk"); const [x, y] = from(0); await nap(150); sfx("block"); ring(x, y, "#7dffd8", 90, 10); pop(x + 60 * u, y - 60 * u, "無傷", { col: "#7dffd8", size: 32 }); await nap(330); return; }
  if (t === "hit") { state = ""; const big = q.a.was >= 18 || q.d >= 15, [x0, y0] = heart(1), [x, y] = heart(0); whose(1); men[1].act(big ? "ult" : "atk"); sfx(big ? "rage" : "swing"); await nap(big ? 420 : 190); await bolt(x0, y0, x, y, RED, big ? 0.16 : 0.2); stop(); slash(x + 20 * u, y - 20 * u, -0.7, big ? 200 : 130, "#fff", big ? 22 : 14); hurt(G, 0, q.d, { heavy: big ? 1 : 0 }); if (G.p[2]) U.nudge("hurt"); U.forecast({ ...G, act: null }); await nap(big ? 380 : 260); await omen(G, q.fx); life(0, G.life, G.max); return; }
  if (t === "deed") return deed(q);
  if (t === "pass") { const [x, y] = L.mh; sfx("card"); if (!i) { put(q.c, x, y, 0.3, 0, 60, true, 200); await nap(210); place(G); } else { put(q.c, x, y, 0.4, 0, 60, true, 0); void node(q.c).offsetWidth; place(G); ring(x + L.ox, y, GOLD, 60, 8); pop(innerWidth / 2, L.me.y + 30 * u, "相棒から1枚", { size: 26, col: GOLD, ms: 1200 }); fresh([q.c]); setTimeout(() => S.G === G && fresh(), 2200); await nap(260); } return hud(); }
  if (t === "nagare") { sfx("nagare"); await banner("流れ", "次の局は倍率+1から", "k", 850); return; }
  if (t === "slay") { ctl.off(); const [x, y] = heart(1); lives(); men[1].act("die"); men[0].act("win"); if (G.p[2]) U.nudge(); music(null); burn(false); sfx("ko"); await wait(110); flash("#fff", 0.8); shake(1.6); crush(x, y); ring(x, y, GOLD, 220, 26); burst(x, y, [RED, GOLD, "#fff", "#000"], 40, 620, "shard"); whose(-1); await banner("撃破", name(G.foe.id) + "をたおした", "g", 1300); await nap(150); return; }
  if (t === "fall") { ctl.off(); men[0].act("die"); if (G.p[2]) U.nudge("hurt"); men[1].act("win"); music(null); burn(false); sfx("ko"); flash("#fff", 0.7); shake(1.4); whose(-1); await banner("敗北", "命が尽きた", "k", 1300); await nap(200); }
}
// 敵のおまけ
async function deed(q) {
  const D = M.DO[q.x], [x, y] = heart(1), u = L.u, at = (c) => spot(c), word = (s = D.n) => pop(innerWidth / 2, L.foe.h + 26 * u, `${s}<small>${D.s.replace("#", q.v)}</small>`, { size: 34, ms: 1500, up: 6, col: "#ffb3bd" }); if (!q.v && q.x === "iyasu") return; word(); men[1].act("cast");
  if (q.x === "hone") { ring(x, y, "#e8e0d0", 90, 14); burst(x, y, ["#fff", "#e8e0d0"], 16, 240, "shard"); sfx("block"); } else if (q.x === "tameru") { rays(x, y, RED, 200, 0.6); sfx("rage", { vol: 0.8 }); } else if (q.x === "iyasu") { sfx("heal"); ring(x, y, "#5fe08a", 80, 9); pop(x - 20 * u, y - 34 * u, "+" + q.v, { col: "#7dff9e", size: 34 }); life(1, G.foe.life, G.foe.max); }
  else if (q.x === "ito") { sfx("splash"); for (const c of q.L) { const [a, b] = at(c); bolt(x, y, a, b, "#efe6ff", 0.2); } await nap(200); U.marks(G); } else if (q.x === "moyasu") { sfx("shot"); for (const c of q.L) { const [a, b] = at(c); bolt(x, y, a, b, "#ff7a1a", 0.2); } await nap(200); for (const c of q.L) burst(...at(c), ["#ff7a1a", GOLD, RED], 20, 260, "ember"); await nap(180); place(G); }
  else if (q.x === "nagasu") { sfx("splash"); flash("#4db8ff", 0.25); for (const c of q.L) seat(c); place(G); } else if (q.x === "ubau") { sfx("swing"); for (const c of q.L) { put(c, L.W * 0.78, L.foe.h * 0.5, 0.8, -8, 50, true, 260); } await nap(300); place(G); } else if (q.x === "kaze") { sfx("swing"); slash(innerWidth / 2, L.hy, -0.1, 230, "#7dffd8", 14); place(G); } else if (q.x === "bakasu") { sfx("nagare", { vol: 0.7 }); flash("#ffb31a", 0.2); for (const c of q.L) { const k = slots.indexOf(c); if (k >= 0) slots[k] = q.N.shift(); } place(G); }
  await nap(520); hud("none");
}

/* ---- 手札を選ぶ。鬼札と同じ操作。押すと上がり、もう一度か場の札で決まる ---- */
const ctl = {
  mode: "", sel: null, drag: null, q: null, O: null, hold: 0,
  on(mode, q) { const again = this.mode === mode; this.mode = mode; this.q = q; const X = this.X = M.seen(G, 0); if (mode === "play") { this.O = new Map(G.p[0].hand.map((c) => [c, options(X, c)])); if (!this.O.has(this.sel)) this.pick(null); } if (!again) tidy(); this.draw(); },
  off() { clearTimeout(this.hold); if (!this.mode) return; this.mode = ""; this.drag = null; this.pick(null); clear(); tip(""); hand0(); },
  pick(c) { this.sel = c; if (G) G.sel = c; },
  tags(o) { const e = el("div", "tg"); for (const q of closer(this.X, 0, o.L).slice(0, 2)) if (q.done || q.left <= 2) e.append(el("span", q.done ? "d" : q.left === 1 ? "w" : "", q.done ? q.n + "!" : q.n)); return e.children.length ? e : null; },
  draw() {
    if (!this.mode || !G) return; clear(); const { sel, O, X } = this;
    if (this.mode === "pick") { const { h, c } = this.q; for (const f of G.field) node(f).classList.add(h.includes(f) ? "aim" : "dim"); if (P.help) for (const f of h) { const t = this.tags({ L: [c, f] }); if (t) node(f).append(t); } return void tip(`<span>${nameOf(c)}</span><span class="w">どっちを取る?</span>`); }
    const H = G.p[0].hand; for (const c of H) { const n = node(c), o = O.get(c) || []; n.classList.add("hand"); can(c, o.length > 0); if (P.help && o.length && (sel === null || sel === c)) { const b = o.map((x) => [x, closer(X, 0, x.L)[0]?.v || 0]).sort((a, z) => z[1] - a[1])[0][0], t = this.tags(b); if (t) n.append(t); } if (sel !== null && sel !== c) n.classList.add("dim"); }
    hand0(); U.tag(G, state, sel !== null && M.canPass(G, 0)); if (sel === null) return void tip(H.some((c) => O.get(c)?.length) ? "" : "<span>合う札なし 1枚を場へ</span>"); const o = O.get(sel); if (!o.length) return void tip(`<span>${nameOf(sel)}</span><span class="d">もう一度で場へ</span>`);
    for (const c of G.field) node(c).classList.add("dim"); for (const x of o) for (const c of x.L.slice(1)) { const n = node(c); n.classList.remove("dim"); n.classList.add("aim"); if (P.help && o.length > 1) { const t = this.tags(x); if (t) n.append(t); } }
    const q = closer(X, 0, o[0].L), a = G.act, solo = o.length === 1, g = solo && a?.n ? o[0].L.filter((c) => bits(c, G.p[0]) & a.k).length : 0, mk = solo ? o[0].L.map((c) => mkOf(G.p[0], c)).filter(Boolean).slice(0, 1) : []; tip(`<span>${o.length > 1 ? "どれを取る?" : o[0].L.length > 2 ? "ぜんぶ取れる" : nameOf(o[0].f) + "を取る"}</span>` + (g ? `<span class="s">攻撃-${Math.min(a.n, g * a.per)}</span>` : "") + mk.map((k) => `<span class="m" style="--c:${MG[k][1]}">${def(k, G.p[0].id).s}</span>`).join("") + (solo && P.help ? q.slice(0, 2 - (g ? 1 : 0) - mk.length).map((x) => `<span class="${x.done ? "d" : "w"}">${x.n} ${x.done ? (x.more ? `+${x.more}文` : "完成") : "あと" + x.left}</span>`).join("") : ""));
  },
  choose(c, f) { const o = this.O.get(c); if (f != null) { const x = o.find((q) => q.L.includes(f)); return x && this.fin(c, x.f); } if (o.length > 1) return void sfx("no"); this.fin(c, o[0]?.f); },
  fin(c, f) { this.off(); flying = c; sent++; G.p[0].hand = G.p[0].hand.filter((q) => q !== c); hand0(); const t = f != null ? spot(f) : null; put(c, t ? t[0] - L.ox + 5 * L.u : L.W * 0.5, t ? t[1] + 7 * L.u : L.fy1, L.fs * 1.12, 6, 45, true, 150); sfx("card", { vol: 0.6 }); send({ t: "play", c, f: f ?? null, k: sent }); if (tut) guide(""); status(); },
  give(c) { if (!M.canPass(G, 0) || this.mode !== "play") return; this.pick(null); this.off(); sfx("card"); send({ t: "pass", c }); },
};
const hand0 = () => G && place(G);
const inside = (e) => S.co && G && S.G === G && ctl.mode, tagHit = (e) => { const r = U.palTag.getBoundingClientRect(); return !U.palTag.hidden && e.clientX > r.left - 8 && e.clientX < r.right + 8 && e.clientY > r.top - 14 && e.clientY < r.bottom + 14; };
$("#game").addEventListener("pointerdown", (e) => { if (!inside(e) || ctl.mode !== "play") return; const n = near0(e).closest?.(".k"); if (!n || e.button > 0) return; const c = +n.dataset.c; if (!G.p[0].hand.includes(c)) return; e.preventDefault(); ctl.drag = { c, x: e.clientX, y: e.clientY, was: ctl.sel === c, on: false }; ctl.hold = setTimeout(() => { if (ctl.drag && !ctl.drag.on) { ctl.drag = null; look(c); } }, 480); if (ctl.sel !== c) { ctl.pick(c); sfx("card", { rate: 1.1 }); ctl.draw(); } });
addEventListener("pointermove", (e) => { const d = ctl.drag; if (!d || !inside(e)) return; if (!d.on && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 12) return; clearTimeout(ctl.hold); d.on = true; put(d.c, e.clientX - L.ox, e.clientY - 30 * L.u, 1.1, 0, 60, true, 0); });
addEventListener("pointercancel", () => { clearTimeout(ctl.hold); if (ctl.drag) { ctl.drag = null; ctl.draw(); } });
addEventListener("pointerup", (e) => {
  clearTimeout(ctl.hold); if (!inside(e)) return; const d = ctl.drag, t = near0(e); ctl.drag = null;
  if (ctl.mode === "pick") { const n = t.closest?.(".k"), c = n && +n.dataset.c; if (ctl.q.h.includes(c)) { ctl.off(); send({ t: "pick", v: c }); status(); } else if (!t.closest?.("button,.ov")) { const c2 = under(e.clientX, e.clientY); if (c2 !== null) look(c2); } return; }
  const O = ctl.O; if (d) { if (d.on) { if (tagHit(e) && M.canPass(G, 0)) return ctl.give(d.c); if (e.clientY < L.me.y + L.me.h * 0.6) { let f = null, m = 1e9; for (const c of G.field) { const [x, y] = spot(c), k = Math.hypot(x - e.clientX, y - e.clientY); if (k < m) { m = k; f = c; } } if (m > L.fw * 0.95) f = null; const o = O.get(d.c); if (o.length > 1 && !(f != null && o.some((q) => q.L.includes(f)))) { sfx("no"); return ctl.draw(); } return ctl.choose(d.c, o.length === 1 ? o[0].f : o.length ? f : null); } return ctl.draw(); } if (d.was) return ctl.choose(d.c); return; }
  if (t.closest?.("button,.ov")) return; const H = G.p[0].hand, n = t.closest?.(".k"), c = n ? +n.dataset.c : under(e.clientX, e.clientY); if (H.includes(c)) return; const { sel } = ctl; if (!G.field.includes(c)) { if (sel !== null) { ctl.pick(null); ctl.draw(); } else if (c !== null) look(c); return; } if (sel !== null && O.get(sel).some((q) => q.L.includes(c))) return ctl.choose(sel, c); const m = H.filter((h) => O.get(h).some((q) => q.L.includes(c))); if (m.length) { ctl.pick(m[0]); sfx("card", { rate: 1.1 }); ctl.draw(); } else if (sel !== null) { ctl.pick(null); ctl.draw(); } else look(c);
});
U.palTag.onclick = () => { if (!G || S.G !== G) return; if (ctl.mode === "play" && ctl.sel !== null && M.canPass(G, 0)) return ctl.give(ctl.sel); V.kit(G, 2); };

/* ---- 進行 ---- */
const STEP = { first: "<b>左上が敵の予告</b><br>「盾」の印の札を取れば攻撃が弱まる", take: ["<b>同じ月の札を合わせて取る</b><br>2人が1枚ずつ。順番は相談で", "<b>同じ月の札を合わせて取る</b><br>1人の時は続けて2枚出す"], koi: "<b>役ができた</b><br>「放つ」敵の命を削る。攻撃も止まる<br>「こいこい」倍率+1。攻撃は受ける" };
function coach() { if (tut === 1) guide(STEP.first); else if (tut === 2) guide(STEP.take[two() ? 0 : 1]); const g = $(".guide", $("#app")); if (g) g.style.top = L.me.y - 2 * L.u + "px"; if (tut && tut < 3) tut++; }
// 自分が動けるか、相棒を待つか
function status() { const p = G.p[2], mine = ctl.mode; state = !p ? "" : view === "decide" ? "talk" : view === "other" ? "pick" : p.left > 0 ? "think" : "done"; whose(mine ? 0 : -1); $("#cards").classList.toggle("wait", !mine); U.tag(G, state, mine === "play" && ctl.sel !== null && M.canPass(G, 0)); const n = $(".side.me .tn"); n.textContent = mine === "pick" ? "どれを取る?" : p ? "あなたの1枚" : `あと${G.p[0].left}枚`; }
const bow = (o) => { scr = o; }; // いま重ねて出している画面
function table(foe) { G = board(foe); sent = sent || 0; flying = fly = null; prev = new Map(); G.hp = [G.life, G.foe.life]; S.G = G; $("#game").hidden = false; V.over.textContent = ""; bare(); U.dressTable(true); size(); seatMen(G.p[0].id, G.p[1].id); life(0, G.life, G.max, true); life(1, G.foe.life, G.foe.max, true); ofudas(G); feed(G); whose(-1); }
const desk = () => { S.G = G = null; ctl.mode = ""; $("#game").hidden = true; calmly(); };
let near = "toba", at = null; // at: いまいる寄り道
const hush = () => music(near, { soft: true });
async function gift(q) {
  at = null; desk(); hush(); if (q.done) return bow(U.idle("相棒を待っている", bag())); const T = { me: K.p[0].id, ch: [...K.p[0].ch], lv: K.p[0].lv }, my = ++turn, B = bag(), go = async (k, o) => { const a = await V.reward(T, k, q[k][0], { again: (_, n) => q[k][n], times: q[k].length - 1, G: B, ...o }); return my === turn ? a : new Promise(() => {}); }; bow(null);
  const c = await go("ch", { n: q.n }), k = q.mk && (await go("mk")); send({ t: "got", c, m: k ? q.mk.flat().indexOf(k) : 0 });
}
function wearing(k) { K = k; }
function face(q) { // 分かれ道と寄り道の画面
  at = q.t === "stop" ? q : null; desk(); turn++; hush(); if (q.t === "road") { bow(U.road(q, K, two(), bag(), send)); if (q.save) box(q.save.s > 0 && { n: K.p.length - (K.p[1]?.out ? 1 : 0), i: K.p.length > 1 && two() ? seatNo : 0, d: q.save }); } else bow(U.stop(q, K, me(), two(), bag(), send));
}
async function trip(m) {
  seatNo = m.me; sent = m.v?.k0 || 0; tut = P.co ? 0 : 1; wearing(m.kit); view = ""; if (m.ph === "lead") { if (!m.set[m.me]) { music("select"); const my = ++turn; V.lead(P, Infinity, "これで行く", "相棒を待っている").then((id) => { if (my !== turn) return; keep(); send({ t: "lead", id }); }); } else bow(U.idle("相棒が選んでいる")); }
  if (m.ph === "fight") { near = HOME[m.foe.id]; table(m.foe); sync(m.v); make(G.mk, {}, G.p[0].id); stain(G); if (m.now.t === "wait") { fly = m.now.c; sync(m.v); const [x, y] = deckAt(); put(fly, x + 6 * L.u, y - 14 * L.u, L.fs * 1.2, 0, 44, true, 0); } prev = new Map(M.score(G, 0).L.map((y) => [y.k, y.pts])); lives(); music(near); hud(); hand0(); post(m.now); } else if (m.now) post(m.now);
  for (;;) {
    const q = await next(); pace(); stop(); while (ctl.drag?.on) await nap(40); if (q.kit) wearing(q.kit);
    if (q.v && G) { // 戦いの出来事
      if (V.over.firstChild && !["go", "wait", "decide", "nod"].includes(q.t) && scr?.deci) { V.over.textContent = ""; guide(""); bow(null); } if (["go", "wait", "decide"].includes(q.t)) { arm(q); continue; }
      if (q.t === "play" || q.t === "draw") { guess(q); fly = q.c; } else if (["take", "lay", "blow"].includes(q.t)) fly = null; if (q.t === "play" && !q.i) sync({ ...q.v, k0: -1 }); else sync(q.v); if (q.t === "play" && !q.i) { await show(q); flying = null; } else { view = ""; await show(q); } stop(); if (!["loose", "hit", "slay", "fall"].includes(q.t)) lives(); hud(q.t === "loose" ? "off" : ["hit", "deed", "miss", "nagare"].includes(q.t) ? "none" : ""); if (ctl.mode) ctl.on(ctl.mode, ctl.q); else status(); continue;
    }
    if (q.t === "nod") { scr?.nod?.(q.yes); if (q.yes[1] && !q.yes[0]) sfx("ding", { vol: 0.5 }); continue; }
    if (q.t === "who") { if (q.set[seatNo] && two() && !q.set[1 - seatNo]) { V.over.textContent = ""; bow(U.idle("相棒が選んでいる")); } else if (two() && !q.set[seatNo]) pop(innerWidth / 2, 70, `相棒 ${name(K.p[1].id)}`, { size: 24, ms: 1800, up: 8 }); continue; }
    if (q.t === "gift") { gift(q); continue; } if (q.t === "road" || q.t === "stop") { face(q); continue; } if (q.t === "picked") { scr?.mark?.(q.pick); if (q.pick[1] >= 0) sfx("tick"); continue; }
    if (q.t === "done") { turn++; V.over.textContent = ""; bow(at ? U.stop({ ...at, done: 1 }, K, me(), true, bag(), send) : U.idle("相棒を待っている", bag())); continue; } if (q.t === "mate") { scr?.life?.(K); pop(innerWidth / 2, 66, "相棒 " + q.s, { size: 22, ms: 1600, up: 8, col: GOLD }); sfx("tick"); continue; }
    if (q.t === "news") { turn++; scr?.life?.(K); sfx("gold"); await banner(q.s, "", "g", 1300); continue; }
    if (q.t === "meet") { turn++; near = HOME[q.foe.id]; ready(near); desk(); V.over.textContent = ""; bow(null); const f = K.p.some((p) => p.id === q.foe.id) ? q.foe.id + ":1" : q.foe.id; await V.versus(K.p[0].id, f, two() ? K.p[1].id : null); stop(); table(q.foe); music(q.foe.id === "oni" ? "fight" : near); continue; }
    if (q.t === "won") { if (G) { G.life = K.life; life(0, K.life, K.max); const [x, y] = heart(0); pop(x + 30 * L.u, y - 30 * L.u, "+" + q.rest, { col: "#7dff9e", size: 34 }); sfx("heal"); await nap(620); } if (tut) { tut = 0; P.co = 1; keep(); } continue; }
    if (q.t === "bye") { pop(innerWidth / 2, innerHeight * 0.4, "ここから1人<small>敵も1人分に軽くなる</small>", { size: 30, ms: 2200, up: 6 }); if (G?.p[2]) { G.p.length = 2; S.co.layout(); place(G, true); } continue; }
    if (q.t === "over") { desk(); turn++; box(null); if (q.won) { music("win"); sfx("fanfare"); } else hush(); U.ending(q, K.p[0].id, q.names, send); await race(new Promise(() => {})); }
  }
}
// 自分の出番、相棒の札選び待ち、放つかこいこいか
function arm(q) {
  if (q.t === "wait") fly = q.c; else fly = null; sync(q.v); view = q.t === "decide" ? "decide" : q.t === "wait" && q.i ? "other" : ""; place(G); if (q.t === "wait") { const [x, y] = deckAt(); if (!q.h.length) return; if (spot(q.c)[1] !== undefined && !G.field.includes(q.c)) node(q.c).style.zIndex = 44; }
  if (q.t !== "decide" && scr?.deci) { V.over.textContent = ""; guide(""); bow(null); } if (q.t === "wait" && !q.i) ctl.on("pick", q); else if (q.t !== "decide" && G.p[0].left > 0 && flying === null) { ctl.on("play"); if (q.late) pop(innerWidth / 2, L.me.y, "場が変わった もう一度", { size: 24, ms: 1500, up: 6 }); } else ctl.off(); hud();
  if (q.t === "decide") { if (scr?.deci) V.over.textContent = ""; if (tut) { tut = 0; P.co = 1; keep(); guide(STEP.koi); $(".guide", $("#app")).style.top = L.foe.h + "px"; } else guide(""); const D = U.decide(G, q, send); D.deci = 1; bow(D); pin(); } if (ctl.mode) { if (!queued()) { sfx("ding", { vol: 0.35 }); buzz(12); } } status();
}
export const michi = (o) => ((io = o), {
  begin(m) { M.wear(true); S.co = { layout: U.layout, place: U.placeMate, put, bits, send, how: U.HOWTO, busy: () => !!ctl.mode, quit: () => document.getElementById("exit").click() }; run(() => trip(m)).catch((e) => console.error(e?.stack || e)); },
  snap(m) { for (const q of m.q) { if (q.i === 1) q.i = 2; for (const f of q.fx || []) if (f.i === 1) f.i = 2; if (q.t !== "yell") post(q); else if (G) { const y = CAST[G.p[2]?.id]?.yell; if (y) { U.bubble(y[q.n % y.length]); sfx("call", { vol: 0.4 }); U.nudge(); } } } },
  over: (m) => { post({ ...m, t: "over", names: o.room().cast.map((p) => p.name) }); return new Promise(() => {}); }, // 結果は自分の画面で出す
  stop() { ctl.mode = ""; G = null; turn++; halt(); U.dressTable(false); S.co = null; M.wear(false); }, resume() {}, unbook() {},
  bye: () => (K && two() ? "相棒はそのまま1人で続ける" : box()?.d ? "ロビーの「続きから」で再開できる" : "記録はまだない。次は最初から"), early: () => true,
  // 記録。人数が同じ時だけ続きから遊べる
  saved(n) { const s = box(); return s?.n === n && s.d ? { t: s.d.s > 3 ? "道の主の手前から" : `${s.d.s + 1}つ目の分かれ道から`, load: (at) => { const d = { ...s.d, p: [...s.d.p] }; if (n > 1 && at !== s.i) d.p.reverse(); return d; } } : null; },
  peek: () => ({ G, K, ctl, S, L, scr, U, M, spot, P }),
});
