// 道連れ・山札組の戦いの画面。上に敵、次に相棒の手札と場、まんなかに自分の場、役の並び、2人の席、手札
import { HIKARI, KASU, KIND, KN, TAN, TANE } from "./oni-core.js";
import * as M from "./kumi-core.js";
import { YOKAI } from "./michi-gear.js";
import { CAST } from "./cast.js";
import { aimOf } from "./leaders.js";
import { GOLD, INK, RED, halftone } from "./punk.js";
import { scenic } from "./oni-stage.js";
import { face } from "./oni-cards.js";
import { $, L, S, bare, bg, deckAt, easels, el, every, fine, grow, men, mix, node, put, relic, ring, spot, wait, wipe } from "./oni-table.js";
import { band, letters } from "./oni-fx.js";
import { HUE as hue, MINT, ghost, press, roll, tap } from "./michi-table.js";
import { buzz } from "./oni-play.js";
import { sfx } from "./sound.js";

export const CALL = ["札ちょうだい", "まかせて", "狙いを消そう", "こいこいしよう"], NISE = 88; // NISE: 偽札の絵の番号
const short = (id) => id.split(":")[0], slot = (f) => [1, 3, 4][f]; // 立ち絵の番号。0 自分、2 相棒、ほかは敵
export const nmOf = (id) => (CAST[short(id)] || YOKAI[short(id)]).name, colOf = (id) => (CAST[short(id)] || YOKAI[short(id)]).col;
export const pic = (k) => (k.x === "nise" ? NISE : k.c), slotOf = slot;

/* ---- 部品 ---- */
const box = el("div"); box.id = "ku"; box.hidden = true;
box.innerHTML = `<svg></svg><div class="fs3"></div><canvas class="cp"></canvas><canvas class="cm"></canvas><button class="cr" aria-label="秘宝とお守りを見る"></button><div class="kx all"></div>
<button class="rb bd">山札</button><button class="rb bl">ログ</button><div class="mi"></div><button class="tp" aria-label="相棒の山札とお守りを見る"></button><button class="vo" aria-label="相棒にひとこと">声</button>
<button class="dk" aria-label="自分の山札を見る"><canvas></canvas><b></b></button><button class="ys" aria-label="役の一覧"></button>
<div class="pl"><b>命</b><div class="hb"><i></i><u></u></div><em></em></div><div class="kd"></div><button class="tm" aria-label="自分の山札とお守りを見る"></button><button class="um"></button>`;
$("#game").insertBefore(box, $("#feed"));
const q = (s) => $(s, box), svg = q("svg"), chipOf = {}; let frames = [], shown = {}, hues = [GOLD, RED, MINT], O = {}; // O: 進行から渡される口
const core = () => S.G?.core, two = (G = core()) => !!G?.p[1] && !G.p[1].out;
for (const y in M.YAKU) { const c = el("span", "yq", `<b>${M.YAKU[y].g}</b><em></em>`); chipOf[y] = c; q(".ys").append(c); }

/* ---- 置き場 ---- */
const at = (e, x, y, w, h) => Object.assign(e.style, { left: x + "px", top: y + "px", width: w ? w + "px" : "", height: h ? h + "px" : "" });
export const axis = (r) => L.ox + (r ? L.W / 2 : L.lx + L.lw / 2); // 列のまんなか。r: 自分の場の列
const inset = (k) => parseFloat(getComputedStyle(box).getPropertyValue(k)) || 0;
// 横に持ったスマホ。右の列に自分の場と手札、左の列に敵と相棒と席
function spread() {
  const iw = innerWidth, ih = innerHeight, on = iw > ih * 1.5 && ih <= 520, game = $("#game"); L.wide = on; L.lx = 0; L.lw = L.W; L.nx = L.sb = 0; box.classList.toggle("wide", on); if (!on) { $("#bMenu").style.right = ""; game.style.left = ""; return; }
  const sl = inset("--sl"), a = Math.max(8, sl), b = inset("--sr") + 29, sb = (L.sb = inset("--sb") * 0.5), u = Math.min((ih - sb) / 372, (iw - a - b) / 716), W = 352 * u, ox = iw - b - W; Object.assign(L, { u, W, ox, bw: 56 * u, bh: 89.6 * u, lw: Math.min(ox - a - 10 * u, 440 * u) }); L.lx = -10 * u - L.lw; L.nx = sl + 30 - ox - L.lx - 5 * u;
  $("#bMenu").style.right = "-29px"; game.getRootNode().host.style.setProperty("--u", u + "px"); game.style.width = W + "px"; game.style.left = ox + W / 2 + "px"; const k = node(every()[0]); if (k && Math.abs(parseFloat(k.style.width) - L.bw) > 0.5) bare(); // 札を新しい大きさで作り直す
}
// 敵の枠を作る。押せば斬る相手に選ぶ
export function enemies(G) {
  const at_ = q(".fs3"); at_.textContent = ""; frames = G.foes.map((f, i) => {
    const e = el("div", "kf", `<canvas></canvas><button class="hit"></button><button class="ki">技</button><div class="kx"></div><span class="kt">斬る相手</span><span class="kt pa">相棒の相手</span><div class="kb"><p><span>${nmOf(f.id)}</span><em></em></p><div class="hb"><i></i><u></u></div></div>`), b = $(".hit", e); e.style.setProperty("--tc", hue[i]); b.setAttribute("aria-label", nmOf(f.id) + "を斬る相手にする"); $(".ki", e).setAttribute("aria-label", nmOf(f.id) + "の技を見る");
    tap(b, () => (M.alive(core()).length > 1 && core().foes[i].life > 0 && M.mark(core(), 0)?.i !== i ? O.choose(i) : O.foe(i))); tap($(".ki", e), () => O.foe(i)); at_.append(e); return e;
  }); shown = {};
}
function layout() {
  spread(); const { u, W, H, lx, lw, wide } = L, G = core(), mate = two(G), sb = L.sb, sp = wide ? 0 : Math.max(0, H - 634 * u), g = sp / 8, ex = wide ? L.nx : Math.max(0, 30 - L.ox);
  // 下から順に 手札、席、役の並び、一言の帯、自分の場、相棒、敵
  L.hy = H - 6 * u - L.bh / 2 - Math.min(16 * u, sp * 0.1) - sb; const top = L.hy - L.bh / 2, ph = 54 * u, py = (wide ? H - 5 * u - sb : top - 9 * u - g * 0.4) - ph, sh = 35 * u, sy = (wide ? top - 9 * u : py - 6 * u - g * 0.4) - sh, ty = sy - 29 * u - g * 0.2; L.ny = ty; L.fy1 = ty - 5 * u - g * 0.3;
  const room = L.fy1 - (wide ? 7 : mate ? 245 : 170) * u - (wide ? 0 : g * 2.4), fh = Math.min((room - 5 * u) / 2, (mate && !wide ? 84 : 94) * u); L.fh = fh; L.fw = fh / 1.6; L.fs = L.fw / L.bw; L.fy0 = L.fy1 - fh * 2 - 5 * u; L.me = { y: py, h: ph }; L.cs = 0.3; L.hh = { x: 0, y: -99, w: 1 };
  const mz = mate ? (wide ? py - 104 * u : L.fy0 - 107 * u - g * 0.4) : 0; L.pz = mate ? { y: mz, h: 97 * u } : null; L.foe = { y: 0, h: mate ? mz - 5 * u : wide ? py - 10 * u : L.fy0 - 10 * u };
  const Z = fine(1.7), cv = (c, w, h, fit) => { c.style.width = w + "px"; c.style.height = h + "px"; c.width = w * Z; c.height = h * Z; c.z = Z; c.fit = fit; }, rail = Math.max(44, 42 * u), fl = lw - rail - 2 * u, n = Math.max(1, frames.length), t0 = 24 * u, w = fl / n, fhh = L.foe.h - t0, C = [q(".cm"), null, q(".cp")];
  q(".fs3").style.cssText = `left:${lx}px;top:0;width:${lw}px;height:${L.foe.h}px;overflow:hidden`; L.foes = frames.map((_, i) => [lx + (i + 0.5) * w, t0 + fhh * 0.46]);
  frames.forEach((f, i) => { at(f, i * w, t0, w, fhh); const h = fhh - 24 * u, c = $("canvas", f), W2 = Math.min(w * (n > 1 ? 1.5 : 1.15), lw); cv(c, W2, h, { x: W2 / 2, y: h - 2 * u, s: Math.min((h - 4 * u) / 415, W2 / (n > 1 ? 455 : 560)) }); c.style.left = (w - W2) / 2 + "px"; C[slot(i)] = c; }); C[1] ||= C[2];
  const bust = (id, m, w, h, y) => { const [ax, ay, z] = aimOf(id), k = (Math.min(h, 84 * u) / 176) * z; return { x: w / 2 - ax * k * (m ? -1 : 1), y: h * y - ay * k, s: k }; }, bw = 54 * u; at(C[0], lx, py - 2 * u); cv(C[0], bw, ph + 4 * u, bust(G.p[0].id, 0, bw, ph, 0.5)); at(q(".tm"), lx, py, bw, ph);
  const pf = 56 * u; C[2].hidden = !mate; if (mate) { at(C[2], lx, mz); cv(C[2], pf, 97 * u, bust(G.p[1].id, 0, pf, 97 * u, 0.36)); } else C[2].width = 0; easels(C); for (const k of [".tp", ".mi", ".vo"]) q(k).hidden = !mate;
  if (mate) { at(q(".tp"), lx, mz, pf, 97 * u); at(q(".vo"), lx + 3 * u, mz + 66 * u, 33 * u, 29 * u); at(q(".mi"), lx + pf + 4 * u, mz + 2 * u, 108 * u, 33 * u); L.pal = { x: lx + pf + 116 * u, y: mz + 1 * u, w: lw - pf - 120 * u, h: 36 * u }; L.pf = { x: lx + pf + 3 * u, y: mz + 38.5 * u, w: lw - pf - 6 * u, h: 57.6 * u }; } else L.pal = L.pf = null;
  // 席
  const x = lx + bw + 5 * u, uw = 104 * u, xu = lx + lw - uw - 4 * u; at(q(".um"), xu, py + 4 * u, uw, 46 * u); at(q(".pl"), x, py + 3 * u, xu - x - 7 * u, 22 * u); at(q(".kd"), x, py + 29 * u, xu - x - 2 * u, 22 * u);
  // 上の帯と右の列
  L.cr = fl - ex - 74 * u; at(q(".cr"), lx + ex + 4 * u, 1 * u, L.cr, 23 * u); q(".all").style.cssText = `right:${W - lx - fl}px;top:${2 * u}px`; const ry = wide ? 4 * u : 52 + inset("--st"), rh = Math.min(44 * u, Math.max(36, (L.foe.h - ry - 4 * u) / 2)); [".bd", ".bl"].forEach((k, i) => at(q(k), lx + lw - rail - 1 * u, ry + i * rh, rail, rh - 3 * u)); for (const k of ["#bCharm", "#feed", "#near", "#bList", "#bLog"]) $(k).style.cssText = "display:none"; at($("#tip"), 4 * u, ty, W - 8 * u, 26 * u);
  // 自分の場。左に山札、右に4列2段
  L.cx = Array.from({ length: 4 }, (_, i) => 56 * u + ((W - 62 * u) / 4) * (i + 0.5)); { const [dx, dy] = deckAt(), d = q(".dk"), c = $("canvas", d), v = face(-1, Math.round(L.fw * Math.min(3, devicePixelRatio || 1))); at(d, dx - L.fw / 2, dy - fh / 2, L.fw, fh); c.width = v.width; c.height = v.height; c.getContext("2d").drawImage(v, 0, 0); }
  at(q(".ys"), 3 * u, sy, W - 6 * u, sh); L.ys = { x: 3 * u, y: sy, w: (W - 6 * u) / 10, h: sh }; svg.setAttribute("width", W); svg.setAttribute("height", H);
  $(".calls.foe").style.cssText = $(".calls.me").style.cssText = `left:0;right:0;top:${L.fy0 + 6 * u}px`; $(".bits.foe").style.cssText = `right:${8 * u}px;top:${L.fy1 - 60 * u}px`; $(".bits.me").style.cssText = `left:${8 * u}px;top:${L.fy1 - 60 * u}px`; shown.rel = ""; bg(); shutBox(); panel?.put(); board(true); relics();
}
export const chipAt = (y) => { const i = Object.keys(M.YAKU).indexOf(y); return [L.ox + L.ys.x + L.ys.w * (i + 0.5), L.ys.y + L.ys.h / 2]; };
// 場の札の置き場所。一度置いたら取られるまで動かない
let seats = [[], []]; const ORDER = [0, 1, 2, 4, 5, 6, 3, 7];
const settle = (i, F) => { const A = seats[i]; A.forEach((u, k) => !F.includes(u) && delete A[k]); for (const u of F) if (!A.includes(u)) A[(i ? [0, 1, 2, 3, 4, 5, 6, 7] : ORDER).find((k) => A[k] === undefined) ?? 8] = u; return A; };
const fieldAt = (i, k) => (i ? [L.pf.x + (L.pf.w / 8) * (Math.min(k, 7.3) + 0.5), L.pf.y + L.pf.h / 2] : [L.cx[Math.min(k, 7) % 4] + (k > 7 ? 9 * L.u : 0), L.fy0 + L.fh / 2 + (k > 3 ? L.fh + 5 * L.u : 0)]);
// 手札の並び。相棒の手札はいつも表で小さく並ぶ
const PS = () => L.pf.h / L.bh, HS = 0.4;
const ready = (u, i) => { const e = node(u); if (e) { if (e.dataset.away) { delete e.dataset.away; e.style.opacity = ""; } return skin(u); } grow([u]); skin(u); const [x, y] = i ? [L.lx + 28 * L.u, L.pz ? L.pz.y + 40 * L.u : 0] : deckAt(); put(u, x, y, i ? 0.4 : L.fs, 0, 1, false, 0); void node(u).offsetWidth; };
const leave = (u) => { const e = node(u); if (!e || e.dataset.away) return; const id = (e.dataset.away = String(performance.now())); e.style.transition = "transform .24s,opacity .2s"; e.style.opacity = 0; setTimeout(() => { if (node(u) === e && e.dataset.away === id) wipe(u); }, 260); };
export function board(now) {
  const G = core(); if (!G || !L.cx) return; const ms = now === true ? 0 : typeof now === "number" ? now : undefined, { u, W } = L, seen = new Set(O.held()), H = G.p[0].hand, n = H.length, st = Math.min(L.bw * (n > 5 ? 0.9 : 1.06), (W - 8 * u - L.bw) / Math.max(1, n - 1)), sel = S.G.sel, drag = O.dragged(), P = two(G) ? G.p[1] : null; for (const c of seen) { const e = node(c); if (e?.dataset.away) { delete e.dataset.away; e.style.opacity = ""; } } for (const c of H) seen.add(c); for (const c of G.p[0].field) seen.add(c); if (P) for (const c of [...P.hand, ...P.field]) seen.add(c);
  H.forEach((c, i) => { ready(c, 0); if (c !== drag) put(c, W / 2 - (st * (n - 1)) / 2 + i * st, L.hy - (panel ? 15 * u : c === sel ? 14 * u : 0), 1, 0, c === sel ? 30 : 10 + i, true, ms); });
  settle(0, G.p[0].field).forEach((c, k) => { ready(c, 0); put(c, ...fieldAt(0, k), L.fs, 0, 5, true, ms); });
  if (P && L.pal) { const B = L.pal, w = L.bw * HS, N = P.hand.length, sx = Math.min(w + 3 * u, (B.w - w) / Math.max(1, N - 1)), x0 = B.x + B.w - w / 2 - sx * (N - 1), up = S.G.up; P.hand.forEach((c, i) => { ready(c, 1); put(c, x0 + i * sx, B.y + B.h / 2 + (c === up ? 7 * u : 0), HS * (c === up ? 1.18 : 1), 0, (c === up ? 40 : 30) + i * 0.1, true, ms); }); settle(1, P.field).forEach((c, k) => { ready(c, 1); put(c, ...fieldAt(1, k), PS(), 0, 4, true, ms); }); }
  for (const c of every()) { const e = node(c); if (!seen.has(c)) { leave(c); continue; } e.classList.toggle("mate", !!P?.hand.includes(c)); e.classList.toggle("far", !!P && (P.field.includes(c) || P.hand.includes(c))); }
  const d = q(".dk b"); d.textContent = G.p[0].n; q(".dk").classList.toggle("none", !G.p[0].n);
}
// 札に付く帯。札効果と、この戦いの間に増えた斬り
function skin(c) {
  const G = core(), k = G?.C[c], e = node(c); if (!k || !e) return; const F = k.x !== "nise" && M.FX[k.x], s = F ? (k.x === "tsumi" ? `斬+${F.v + k.v}` : F.s) : "", key = [k.x, s, k.k].join(); if (e.dataset.x === key) return; e.dataset.x = key; for (const o of e.querySelectorAll(".st,.pw")) o.remove(); e.classList.toggle("mk", !!F);
  if (F) { e.style.setProperty("--mc", mix(F.c, 0.72)); $(".in", e).append(el("span", "st", `<b>${F.m}</b><i>${s}</i>`)); } if (k.k) e.append(el("span", "pw", "斬+" + k.k));
}
function scene(g, W, H) {
  const { u, ox, wide } = L, lo = ox + (L.lx ?? 0); scenic(g, S.G.ground, W, H); if (!L.me?.h || !L.cx) return; const k = g.createLinearGradient(0, 0, 0, H); [[0, 0.42], [(L.foe.h * 0.4) / H, 0.1], [(L.foe.h - 8 * u) / H, 0.4], [(wide ? L.foe.h : L.fy0) / H, 0.72], [1, 0.9]].forEach(([p, a]) => k.addColorStop(Math.min(1, Math.max(0, p)), `rgba(9,3,9,${a})`)); g.fillStyle = k; g.fillRect(0, 0, W, H);
  const tone = (P, col, a, line) => { g.save(); g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = mix(col, a); g.fill(); g.clip(); g.globalAlpha = 0.4; const s = Math.max(W, 480 * u); g.drawImage(halftone(mix(col, a * 0.45), 11), 0, P[0][1], s, s); g.restore(); if (line) { g.beginPath(); g.moveTo(...P[0]); g.lineTo(...P[1]); g.lineWidth = 3.5 * u; g.strokeStyle = line; g.stroke(); } };
  const R = wide ? ox - 8 * u : W + 9, z = L.pz; if (z) tone([[wide ? lo : -9, z.y - 2 * u], [R, z.y - 5 * u], [R, z.y + z.h + 2 * u], [wide ? lo : -9, z.y + z.h + 4 * u]], hues[2], 0.3, mix(hues[2], 0.9));
  const y0 = wide ? -4 : L.fy0 - 7 * u, y1 = L.fy1 + 4 * u, a = wide ? ox - 3 * u : -9, b = W + 9; tone([[a, y0], [b, y0], [b, y1], [a, y1]], "#5a2233", 0.34, wide ? null : mix(hues[0], 0.9)); const p0 = L.me.y - 1 * u, p1 = L.me.y + L.me.h + 3 * u; tone([[wide ? lo : -9, p0], [R, p0], [R, p1], [wide ? lo : -9, p1]], hues[0], 0.34); g.fillStyle = INK; g.fillRect(wide ? lo : -9, p0 - 3 * u, R + 9 - (wide ? lo : 0), 3 * u);
}
export const foeAt = (f) => { const p = L.foes?.[f] || [L.lx + L.lw / 2, L.foe.h / 2]; return [L.ox + p[0], p[1]]; };
export const meAt = () => [L.ox + L.lx + 130 * L.u, L.me.y + 14 * L.u], seatAt = (i) => (i && L.pz ? [L.ox + L.lx + 28 * L.u, L.pz.y + 36 * L.u] : [L.ox + L.lx + 27 * L.u, L.me.y + 26 * L.u]);
const heart = (i) => (i === 0 ? meAt() : i === 2 ? seatAt(1) : foeAt(Math.max(0, [1, 3, 4].indexOf(i))));

/* ---- 数字 ---- */
// 役の並び。plus: 選んでいる札で増える分
export function strip(plus) {
  const G = core(); if (!G) return; const A = M.progress(G), B = plus?.length ? M.progress({ ...G, cap: [...G.cap, ...plus.filter((u) => !G.cap.includes(u))] }) : A; for (const y in A) { const [n, m] = A[y], k = Math.min(m, B[y][0]), c = chipOf[y], bet = G.bet?.y === y, key = [n, m, k, bet].join(); if (c.dataset.k === key) continue; const was = +(c.dataset.n || 0); c.dataset.k = key; c.dataset.n = n; $("em", c).innerHTML = bet ? "賭け" : `${k > n ? `<i>${k}</i>` : n}<s>/${m}</s>`; c.className = "yq" + (bet ? " bet" : "") + (n ? " go" : "") + (n === m - 1 ? " near" : "") + (k > n ? " up" : "") + (k >= m ? " full" : ""); if (n > was && !plus) $("b", c).animate([{ transform: "scale(1.9)" }, { transform: "none" }], 260); }
}
const ST = { think: "考え中", done: "出し終えた", talk: "決めている" };
// see: いま選んでいる札で減る分。o: {state 相棒の様子, pass 渡せる, on 自分の番}
export function hud(G, see, o = {}) {
  const A = M.alive(G), kp = q(".pl"), due = see ? see.due : M.left(G), my = M.mark(G, 0)?.i, mate = two(G), his = mate && M.mark(G, 1)?.i;
  frames.forEach((e, i) => { const f = G.foes[i]; if (!f) return; $(".hb i", e).style.width = (f.life / f.max) * 100 + "%"; roll($("em", e), f.life); ghost(e, f.life, see?.H?.[i] || 0, f.max); e.classList.toggle("out", f.life <= 0); e.classList.toggle("aimed", A.length > 1 && my === i && !!o.on); e.classList.toggle("his", A.length > 1 && his === i && o.state === "think"); });
  $("i", kp).style.width = (G.life / G.max) * 100 + "%"; roll($("em", kp), G.life, `<small>/${G.max}</small>`); ghost(kp, G.life, due, G.max); const low = G.life <= G.max * 0.3; kp.classList.toggle("low", low); kp.classList.toggle("dead", due >= G.life && G.life > 0); for (const k of [0, 2]) if (men[k]) men[k].low = low ? 1 : 0;
  const n = Math.max(0, G.p[0].left), all = Math.max(n, M.playsOf(G, 0)), any = Object.keys(G.aim).length, ward = G.ward + (see?.ward || 0), cue = `<div class="kl">${Array.from({ length: Math.min(6, all) }, (_, i) => `<s${i < n ? "" : ' class="no"'}></s>`).join("")}</div>` + (any ? `<span class="due${due ? "" : " zero"}">${due ? `残せば<b>-${due}</b>` : "無傷"}</span>` : G.turn ? `<span class="due zero">狙いなし</span>` : "") + (ward ? `<span class="gu">守<b>${ward}</b></span>` : "") + (G.edge ? `<span class="ed">斬+<b>${G.edge}</b></span>` : ""); if (shown.kd !== cue) { shown.kd = cue; q(".kd").innerHTML = cue; }
  const p = G.p[0], nd = M.need(G, 0), U = M.ULT[short(p.id)], ok = p.u >= nd, um = q(".um"), t = `<i style="width:${Math.min(1, p.u / nd) * 100}%"></i><span style="--l:${Math.max(4, [...U.n].length)}">${U.n}<small>${ok ? "長押しで奥義" : `奥義 あと${nd - p.u}枚`}</small></span>`; if (shown.um !== t) { shown.um = t; um.innerHTML = t; if (ok && !um.classList.contains("ok")) { sfx("reveal", { vol: 0.6 }); um.animate([{ transform: "scale(1.2)" }, { transform: "none" }], 260); } um.classList.toggle("ok", ok); }
  if (mate) { const r = G.p[1], k = M.need(G, 1), full = r.u >= k, s = `<p><b>${ST[o.state] || "相棒"}</b><span class="kl">${Array.from({ length: Math.min(5, Math.max(0, r.left)) }, () => "<s></s>").join("")}</span></p><div class="ug${full ? " ok" : ""}"><i style="width:${Math.min(1, r.u / k) * 100}%"></i><em>${full ? "奥義 打てる" : `奥義 あと${k - r.u}枚`}</em></div>`, e = q(".mi"); if (shown.mi !== s) { shown.mi = s; e.innerHTML = s; } e.classList.toggle("on", o.state === "think" || o.state === "talk"); q(".tp").classList.toggle("give", !!o.pass); }
  for (const [e, r] of [[q(".tm"), G.p[0]], [q(".tp"), mate && G.p[1]]]) if (r) { const s = r.ch.length ? `<span class="am">守<b>${r.ch.length}</b></span>` : ""; if (e.dataset.h !== s) { e.dataset.h = s; e.innerHTML = s; } }
}
// 続いている状態の印。[1字, 数, 色, 説明, どの敵か]
export const states = (G) => {
  const A = []; for (const f of M.alive(G)) { if (f.wall) A.push(["壁", f.wall, M.DO.kabe.c, `壁${f.wall}枚。受ける痛みが半分`, f.i]); if (f.ven) A.push(["毒", f.ven, "#c86bff", `毒${f.ven}。番の終わりに命-${f.ven}`, f.i]); if (f.edge) A.push(["研", "+" + f.edge, M.DO.togi.c, `狙いの数字+${f.edge}`, f.i]); if (f.fire) A.push(["火", f.fire, M.DO.moeru.c, `次の番の狙い+${f.fire}枚`, f.i]); }
  if (G.hush) A.push(["経", G.hush, "#dfe6f2", `受ける数字が半分。印の技も起きない。あと${G.hush}番`]); if (G.p[0].rage) A.push(["鬼", "×3", "#ff5a6e", "この番 自分が与える痛みが3倍"]); if (G.soon?.hand) A.push(["花", "+" + G.soon.hand, "#ff9ab8", `次の番 手札+${G.soon.hand} 出せる札+${G.soon.plays}`]); if (G.beads) A.push(["珠", G.beads, MINT, `残した印の技をあと${G.beads}回打ち消す`]); if (G.dust) A.push(["塵", "+" + G.dust, "#c8b9a0", `カス役の数字+${G.dust}`]); return A;
};
function chips(G) { const A = states(G), key = A.map((s) => s.join()).join("|"); if (key === shown.st) return; shown.st = key; for (const e of [q(".all"), ...frames.map((f) => $(".kx", f))]) e.textContent = ""; for (const [m, v, c, t, f] of A) { const e = el("button", "chip", `<i style="background:${c}">${m}</i><span>${v}</span>`); e.setAttribute("aria-label", t); tap(e, () => { const r = e.getBoundingClientRect(); sfx("tick"); note(t, r.left - L.ox, r.bottom + 4); }); (f === undefined ? q(".all") : $(".kx", frames[f]))?.append(e); } }
// 札に付く印。赤い数字、縫われた札、化けた月、頼みごと
export function marks(G, anim) {
  const F = new Set(G.p.flatMap((p) => p.field)), W = G.wish || [], off = !!G.over;
  for (const c of every()) {
    const e = node(c), k = G.C[c], a = !off && F.has(c) ? G.aim[c] : null, D = a?.x && M.DO[a.x]; if (!k) continue; e.classList.toggle("hot", !!a); e.classList.toggle("web", !!a && M.sewn(G, c)); let b = $(".hn", e); if (!a) b?.remove(); else { e.style.setProperty("--tc", hue[a.f]); const s = M.ache(G, a), h = `<b${s > G.max * 0.2 ? ' class="big"' : ""}>${s}</b>${D ? `<i style="background:${D.c}">${D.m}</i>` : ""}`; if (!b) { b = el("div", "hn"); e.append(b); if (anim) b.animate([{ transform: "scale(3)", opacity: 0 }, { transform: "none", opacity: 1 }], 200); } if (b.dataset.h !== h) { b.dataset.h = h; b.innerHTML = h; } }
    const m = k.x !== "nise" && k.m !== k.c >> 2 && F.has(c) ? k.m + 1 + "月" : ""; let o = $(".bk", e); if ((o?.textContent || "") !== m) { o?.remove(); if (m) { o = el("div", "bk", m); e.append(o); } }
    let w = $(".wt", e); const mine = W[0]?.c === c, his = W[1]?.c === c; if (!mine && !his) { w?.remove(); continue; } const s = his ? (W[1].k === "give" ? "ちょうだい" : "取って") : "頼んだ"; if (w?.textContent === s) continue; w?.remove(); e.append(el("div", "wt" + (his ? " his" : ""), s));
  } lines(G);
}
// 1人の時だけ、敵から狙った札へ線を引く
export function lines(G, off) { svg.textContent = ""; if (!G || off || G.over || two(G)) return; for (const k in G.aim) { if (!G.p[0].field.includes(+k) || !node(+k)) continue; const i = G.aim[k].f, [x0, y0] = foeAt(i), [x1, y1] = spot(+k), a = x0 - L.ox, b = x1 - L.ox, t = y1 - L.fh / 2, s = L.foe.h - 4 * L.u, p = document.createElementNS("http://www.w3.org/2000/svg", "path"); p.setAttribute("d", L.wide ? `M${a} ${y0}Q${(a + b) / 2} ${Math.min(y0, t) - 10 * L.u} ${b} ${t}` : `M${a} ${s}Q${a} ${(s + t) / 2} ${b} ${t}`); p.setAttribute("stroke", hue[i]); svg.append(p); } }
function relics() { const e = q(".cr"), R = core()?.rel || [], key = R.join() + L.cr; if (shown.rel === key) return; shown.rel = key; e.textContent = ""; for (const k of R) e.append(relic(k)); const w = 22 * L.u; if (R.length * w > L.cr) [...e.children].forEach((x, i) => i && (x.style.marginLeft = -(w - (L.cr - w) / (R.length - 1)) + "px")); }
export const flare = (k) => $(`.of[data-c="${k}"]`, q(".cr"))?.animate([{ transform: "scale(1.8) rotate(-8deg)", filter: "brightness(1.8)" }, { transform: "none" }], 460);
export const refresh = (G) => { relics(); chips(G); marks(G); };

/* ---- 押したら出るもの ---- */
let popup = null; export const shutBox = () => { popup?.remove(); popup = null; };
function sheetBox(cls, x, y, fill) { shutBox(); const e = (popup = el("div", "wish " + cls)); fill(e); $("#game").append(e); const r = e.getBoundingClientRect(), g = $("#game").getBoundingClientRect(); e.style.left = Math.max(6 + L.lx, Math.min(g.width - r.width - 6, x - r.width / 2)) + "px"; e.style.top = Math.max(6, Math.min(g.height - r.height - 6, y)) + "px"; e.animate([{ transform: "scale(.7)", opacity: 0 }, { transform: "none", opacity: 1 }], 120); return e; }
addEventListener("pointerdown", (e) => { if (popup && !e.composedPath().includes(popup)) { const p = popup; setTimeout(() => popup === p && shutBox(), 0); } }, true);
const note = (t, x, y) => sheetBox("nb", x, y, (e) => e.append(el("p", "", t)));
export function bubble(s, i = 1) { $(".bub.co", $("#game"))?.remove(); const b = el("div", "bub co" + (i ? " pal" : ""), s), u = L.u, y = i && L.pz ? L.pz.y + 40 * u : L.me.y - 34 * u; b.style.cssText = `left:${L.lx + 24 * u}px;top:${y}px`; $("#game").append(b); setTimeout(() => b.remove(), 1900); }
// 頼みごと。acts: [[種類, 文]]
export function wishBox(c, name, acts, look) { const W = core().wish?.[0], r = node(c).getBoundingClientRect(); sfx("card", { rate: 1.1 }); sheetBox("", r.left + r.width / 2 - L.ox, r.bottom + 6, (e) => { e.append(el("b", "", name)); const d = el("div", "row"); for (const [k, n] of acts) { const on = W?.c === c && W.k === k, b = el("button", "btn s" + (on ? " k" : ""), on ? "取り消す" : n); tap(b, () => { sfx("ding", { vol: 0.5 }); O.send({ t: "wish", k, c }); shutBox(); }); d.append(b); } const z = el("button", "btn s k", "札を見る"); tap(z, () => { shutBox(); look(c); }); d.append(z); e.append(d); }); }
const callBox = () => sheetBox("say", L.lx + 90 * L.u, L.pz.y - 60 * L.u, (e) => CALL.forEach((s, n) => { const b = el("button", "", s); tap(b, () => { O.send({ t: "yell", n }); bubble(s, 0); sfx("call", { vol: 0.4 }); shutBox(); }); e.append(b); }));
function ultBox() { const G = core(); if (!G) return; const p = G.p[0], U = M.ULT[short(p.id)], n = M.need(G, 0); sfx("pick"); sheetBox("ub", L.lx + L.lw - 100 * L.u, L.me.y - 110 * L.u, (e) => { e.append(el("b", "", "奥義 " + U.n), el("p", "", U.t), el("p", "d", `札を取った枚数でたまる ${Math.min(p.u, n)}/${n}`)); if (M.canUlt(G, 0)) e.append(el("p", "g", "ボタンを長押しで打つ")); }); }
press(q(".um"), () => !!core() && M.canUlt(core(), 0), () => { sfx("lock"); O.send({ t: "ult" }); }, ultBox);
for (const [k, f] of [[".cr", () => O.kit(0)], [".tm", () => O.kit(0)], [".bd", () => O.kit(0)], [".dk", () => O.kit(0)], [".tp", () => O.give() || O.kit(1)], [".vo", callBox], [".bl", () => O.log()]]) tap(q(k), () => core() && f());
tap(q(".ys"), (e) => { if (core()) O.yaku(Object.keys(chipOf).find((y) => e.composedPath().includes(chipOf[y]))); });

/* ---- いま打つか、こいこいか ---- */
let panel = null; export const shutPanel = () => { panel?.el.remove(); panel?.top.remove(); panel = null; }, asking = () => !!panel;
export function decide(G, y, k, done) {
  shutPanel(); const Y = M.YAKU[y], m = (G.p[0].ch.includes("tenka") ? 3 : 2) * k, e = el("div", "kq ku"), h = el("div", "yh", `<span>${Y.n}ができた</span><em>${Y.s}</em>`), a = el("button"), b = el("button"), n = M.might(G, y, k), hit = y === "sanko" ? M.alive(G) : ["isc", "tane"].includes(y) ? [M.mark(G, 0)] : [], dead = hit.filter((f) => f && f.life <= (f.wall ? Math.ceil(n / 2) : n)).length, win = dead && dead === M.alive(G).length;
  a.innerHTML = `<h4>${win ? "とどめ" : "いま打つ"}</h4><strong>${M.wordOf(G, y, k)}</strong><span>${win ? "これで勝ち" : dead ? `${dead}体たおせる` : "すぐに効く"}</span>`;
  b.innerHTML = `<h4>こいこい</h4><strong>次の番に別の役で 2つとも×${m / k}</strong><span>${G.rel.includes("shamisen") ? "できなければ ふつうの強さで出る" : "できなければ消える"}</span>`;
  for (const [x, v] of [[a, false], [b, true]]) tap(x, () => { if (e.done) return; e.done = 1; sfx("lift"); buzz(12); x.classList.add("on"); done(v); }); e.append(a, b); box.append(h, e); const put_ = () => { const u = L.u, t = L.hy - L.bh / 2; at(e, 4 * u, t + 15 * u, L.W - 8 * u, L.bh - 13 * u); at(h, 4 * u, L.ny, L.W - 8 * u, 26 * u); }; panel = { el: e, top: h, put: put_ }; put_(); e.animate([{ transform: "translateY(30%)", opacity: 0 }, { transform: "none", opacity: 1 }], 150); board();
}
// 奥義の帯。コマが出せない時の代わり
export async function ultBand(i, id) { const U = M.ULT[id]; sfx("kiwami"); band("ult t3 uw", i ? 2 : 0, `<i></i><b>${letters(U.n)}</b><small>${U.t}</small>`, [...U.n].length, 900); await wait(620); }
// 取った時に効いた札効果とお守り。場の右端に縦に並んですぐ消える
export function called(fx, i) { const L_ = fx.slice(0, 5); if (!L_.length) return; const e = el("div", "fxl"), u = L.u; for (const { k } of L_) { const D = M.FX[k] || M.CHARM[k] || M.RELIC[k]; e.append(el("span", "", `<i style="background:${D.c || GOLD}">${D.m || D.g || "守"}</i>${D.s && D.s !== D.n ? `${D.n} ${D.s}` : D.n}`)); } at(e, 0, i && L.pz ? L.pz.y + 40 * u : L.fy0 + 4 * u); e.style.left = "auto"; e.style.right = 8 * u + "px"; box.append(e); e.animate([{ transform: "translateX(30%)", opacity: 0 }, { transform: "none", opacity: 1, offset: 0.12 }, { transform: "none", opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 1100 / S.fast }).onfinish = () => e.remove(); }
// 取った札を役の並びへ飛ばす
export const stash = (T, ms = 200) => { const A = M.progress(core()), best = (u) => Object.keys(A).filter((y) => A[y][2].includes(u)).sort((a, b) => A[a][1] - A[a][0] - (A[b][1] - A[b][0]))[0]; for (const u of T) { const y = best(u) || "kasu", [x, v] = chipAt(y); if (node(u)) put(u, x - L.ox, v, 0.24, 0, 46, true, ms); } for (const y of new Set(T.map(best))) if (y) setTimeout(() => core() && ring(...chipAt(y), GOLD, 26, 5), ms); };

/* ---- 共用の台へ渡す口 ---- */
export const hooks = (o) => {
  O = o; shown = {}; return { layout, board, face: (c) => { const k = core()?.C[c]; return k && pic(k); }, labels: () => strip(), scene, heart, life() {}, ofudas: relics, busy: () => true, how: HOWTO, map: null, quit: o.quit, send: o.send, two: o.two, who: (id) => YOKAI[id] && { ...YOKAI[id], yell: [""] }, rank: () => o.rank(), panel: () => box, seated([a, b, c], of) { hues = [of(a), of(b), c && c !== a ? of(c) : MINT]; shown = {}; seats = [[], []]; layout(); } };
};
export function dress(on) { const g = $("#game"); g.classList.toggle("co", on); g.classList.toggle("ku", on); box.hidden = !on; shutBox(); shutPanel(); for (const y in chipOf) { chipOf[y].dataset.k = ""; chipOf[y].dataset.n = 0; } if (!on) { g.style.left = $("#bMenu").style.right = ""; easels(null); q(".fs3").textContent = ""; frames = []; for (const c of [q(".cm"), q(".cp"), q(".dk canvas")]) c.width = 0; for (const k of ["#feed", "#near", "#tip", "#bCharm", "#bList", "#bLog", ".calls.foe", ".calls.me", ".bits.foe", ".bits.me"]) $(k).style.cssText = ""; } }
export const clearSeats = () => { seats = [[], []]; };
// 札の種類の呼び名。札効果で増えた分も並べる
export const kindOf = (k) => (k.x === "nise" ? "役に入らない" : [HIKARI, TANE, TAN, KASU].filter((b) => M.bitsOf(k) & b).map((b) => KN[b] + (KIND[k.c] & b ? "" : "にも")).join("・"));
export const HOWTO = [["目的", "地図を下から登る。いちばん上の「層の主」を討てば勝ち。命は2人で1つ"], ["山札", "1人1つの自分の山札。始めはカス24枚と得意札3枚。尽きたら使い終わった札をまぜ直す"], ["札をもらう", "敵に勝つたび4枚の中から2枚まで。いらなければ見送り。焚き火・闇市・出来事で捨てられる"], ["1つの番", "手札から1人なら3枚、2人なら2枚ずつ。順番は自由。出すたび自分の山札も1枚めくれて、取れる札は自動で取る。場の左が山札の残り"], ["合わせる", "同じ月の札で取る。左上の数字が月。取った札は2人で1つの取り札へ"], ["赤い数字", "敵の狙い。取れば数字が敵に返る。番の終わりに残した分は命が減る。守りがあれば先に守りが減る"], ["役と技", "役ごとに技が違う。そろった瞬間に出て、使った札は山札へ戻る。役の並びを押せば一覧"], ["こいこい", "役ができた時の賭け。技をしまって次の番へ。次の番に別の役ができれば2つとも2倍。できなければ消える。月揃いとカスではできない"], ["渡す", "手札を選んで相棒の絵を押す。1番に1回"], ["頼む", "相棒の手札を押せば「ちょうだい」。自分の場の札を長押しで「合う札ちょうだい」"], ["助太刀", "相棒の場の札を取る技。札効果・お守り・秘宝で手に入れた人だけが使える。取れる札は緑に光る"], ["斬る相手", "敵を押して選ぶ。札を取るたび小さな斬り"], ["札効果", "札の下の帯。その札を取った時に効く"], ["お守り", "強敵・主・宝箱・闇市で手に入る。1人ずつ持つ。秘宝は2人で1つ"], ["奥義", "リーダーごとに1つ。札を取るたびたまり、長押しで打てる"], ["命の回復", "敵に勝つたび命+5。ほかに月見酒、焚き火、出来事、お守りでも戻る"], ["続き", "地図に戻るたび記録。やめてもロビーの「続きから」で再開"]];
export { MINT, hue };
