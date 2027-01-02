// 道連れの戦いの画面。上に敵、まんなかに場、下に席と手札。相棒の手札はいつも見える
import { HOME, bits, def, facing, nameOf, wt } from "./oni-core.js";
import { FOE, YOKAI } from "./michi-gear.js";
import * as M from "./michi-core.js";
import { lines as rules } from "./michi-deep.js";
import { rule } from "./michi-day.js";
import { CAST } from "./cast.js";
import { aimOf, faceNode } from "./leaders.js";
import { GOLD, INK, RED, halftone } from "./punk.js";
import { scenic } from "./oni-stage.js";
import { $, L, S, bg, big, clan, deckAt, easels, el, every, fee, fine, grow, make, men, mini, mix, node, put, rank, relic, spot, stain, wait } from "./oni-table.js";
import { about } from "./oni-assist.js";
import { band, letters } from "./oni-fx.js";
import * as V from "./oni-sheets.js";
import { buzz } from "./oni-play.js";
import { sfx } from "./sound.js";

export const tap = (e, f) => { e.addEventListener("click", (v) => { v.stopPropagation(); f(v); }); return e; };
export const MINT = "#7dffd8", CALL = ["放とう", "続けよう", "赤い札をお願い", "まかせて"]; // MINT: 相棒の色
export const HUE = ["#ff9a2a", "#3fd0ff", "#c6f02a"], slot = (f) => [1, 3, 4][f]; // HUE: 敵ごとの色、slot: 立ち絵の番号(0 自分、2 相棒、ほかは敵)
const short = (id) => id.split(":")[0];
export const colOf = (id) => (CAST[short(id)] || YOKAI[short(id)]).col, nmOf = (id) => (CAST[short(id)] || YOKAI[short(id)]).name;

/* ---- 部品 ---- */
const box = el("div"); box.id = "co"; box.hidden = true;
box.innerHTML = `<svg></svg><div class="fs3"></div><canvas class="cm"></canvas><canvas class="cp"></canvas>
<button class="cr" aria-label="秘宝と強化を見る"></button><div class="kx all"></div>
<div class="pl"><b></b><div class="hb"><i></i><u></u></div><em></em></div><div class="kd"></div><div class="pst"></div>
<button class="tm" aria-label="自分の強化を見る"></button><button class="tp" aria-label="相棒の強化を見る"></button>
<div class="mi"></div><button class="um"></button><button class="vo" aria-label="相棒にひとこと">声</button>
<button class="lab" aria-label="役の一覧"></button><button class="ks" aria-label="山札の変わり札を見る"></button>`;
$("#game").insertBefore(box, $("#feed"));
const q = (s) => $(s, box), svg = q("svg"); let frames = [], choose = () => {}; // frames: 敵1体ずつの枠
let send = () => {}, give = () => {}, shown = {}, hues = [GOLD, RED, MINT], openMap = () => null;
const core = () => S.G?.core, pal = () => { const p = S.G?.p[2]; return p && !p.out ? p : null; };

/* ---- 置き場 ---- */
const at = (e, x, y, w, h) => Object.assign(e.style, { left: x + "px", top: y + "px", width: w ? w + "px" : "", height: h ? h + "px" : "" });
// 横に持ったスマホ。右の列に場と手札、左の列に敵と席。共用の台 (#game) は右の列に重なり、左の列は負の位置に置く
export const axis = (r) => L.ox + (r ? L.W / 2 : L.lx + L.lw / 2); // 列のまんなか。r: 場と手札の列。縦持ちはどちらも画面のまんなか
const inset = (k) => parseFloat(getComputedStyle(box).getPropertyValue(k)) || 0;
function spread() {
  const iw = innerWidth, ih = innerHeight, on = iw > ih * 1.5 && ih <= 520, game = $("#game"); L.wide = on; L.lx = 0; L.lw = L.W; box.classList.toggle("wide", on); L.nx = L.sb = 0; if (!on) $("#bMenu").style.right = ""; if (!on) return void (game.style.left = "");
  const sl = inset("--sl"), a = Math.max(8, sl), b = inset("--sr") + 29, sb = (L.sb = inset("--sb") * 0.5), u = Math.min((ih - sb) / 372, (iw - a - b) / 716), W = 352 * u, ox = iw - b - W; Object.assign(L, { u, W, ox, bw: 56 * u, bh: 89.6 * u, lx: a - ox, lw: Math.min(ox - a - 10 * u, 440 * u) }); L.lx = -10 * u - L.lw; L.nx = sl + 30 - ox - L.lx - 5 * u; $("#bMenu").style.right = "-29px";
  game.getRootNode().host.style.setProperty("--u", u + "px"); game.style.width = W + "px"; game.style.left = ox + W / 2 + "px"; const k = node(0); if (k && Math.abs(parseFloat(k.style.width) - L.bw) > 0.5) { make(S.G.mk, {}, S.G.p[0].id); stain(S.G); grow([...S.G.deck, ...S.G.cap, ...S.G.field, ...S.G.p.flatMap((p) => p.hand)].filter((c) => c > 47)); } // 札を新しい大きさで作り直す
}
// 敵の枠を作る。押せば斬る相手に選ぶ。技は右上の印から
export function enemies(G) {
  const at_ = q(".fs3"); at_.textContent = ""; frames = G.foes.map((f, i) => {
    const e = el("div", "kf", `<canvas></canvas><button class="hit"></button><button class="ki">技</button><div class="kx"></div><span class="kt">斬る相手</span><span class="kt pa">相棒の相手</span><div class="kb"><p><span>${nmOf(f.id)}</span><em></em></p><div class="hb"><i></i><u></u></div></div>`), b = $(".hit", e); e.style.setProperty("--tc", HUE[i]); b.setAttribute("aria-label", nmOf(f.id) + "を斬る相手にする"); $(".ki", e).setAttribute("aria-label", nmOf(f.id) + "の技を見る");
    tap(b, () => (M.alive(core()).length > 1 && core().foes[i].life > 0 && M.mark(core(), 0)?.i !== i ? choose(i) : foeSheet(core(), i))); tap($(".ki", e), () => foeSheet(core(), i)); at_.append(e); return e;
  }); shown = {};
}
function layout() {
  spread(); const { u, W, H, lx, lw, wide } = L, sp = wide ? 0 : Math.max(0, H - 634 * u), two = !!pal(), G = S.G, sb = L.sb || 0, ex = wide ? L.nx : Math.max(0, 30 - L.ox); L.hy = H - 6 * u - L.bh / 2 - Math.min(16 * u, sp * 0.1) - sb;
  const top = L.hy - L.bh / 2, ph = (two ? 100 : 62) * u, py = wide ? H - 7 * u - sb - ph : top - (two ? 19 : 25) * u - ph - sp * 0.05, cy = (wide ? top - 10 * u : py) - 37 * u - sp * 0.02; L.ny = cy - 31 * u - sp * 0.02; L.fy1 = L.ny - 7 * u;
  const fh = Math.min((L.fy1 - (wide ? 8 : two ? 176 : 190) * u - 7 * u) / 2, 92 * u, ((W - 37 * u) / 6) * 1.6); L.fy0 = L.fy1 - fh * 2 - 7 * u; L.fw = fh / 1.6; L.fh = fh; L.fs = L.fw / L.bw; L.cs = 0.36; L.foe = { y: 0, h: wide ? py - 10 * u : L.fy0 - 12 * u }; L.me = { y: py, h: ph }; L.hh = { x: 0, y: -99, w: 1 };
  const Z = fine(1.7), cv = (c, w, h, fit) => { c.style.width = w + "px"; c.style.height = h + "px"; c.width = w * Z; c.height = h * Z; c.z = Z; c.fit = fit; }, rail = Math.max(40, 38 * u), fl = lw - rail - 2 * u; // rail: 右の列のボタンの幅
  // 敵。数に合わせて横に分ける
  const n = Math.max(1, frames.length), t0 = 24 * u, w = fl / n, fhh = L.foe.h - t0, C = [q(".cm"), null, q(".cp")]; q(".fs3").style.cssText = `left:${lx}px;top:0;width:${lw}px;height:${L.foe.h}px;overflow:hidden`; L.foes = frames.map((_, i) => [lx + (i + 0.5) * w, t0 + fhh * 0.46]);
  frames.forEach((f, i) => { at(f, i * w, t0, w, fhh); const h = fhh - 24 * u, c = $("canvas", f), W2 = Math.min(w * (n > 1 ? 1.5 : 1.15), lw); cv(c, W2, h, { x: W2 / 2, y: h - 2 * u, s: Math.min((h - 4 * u) / 415, W2 / (n > 1 ? 455 : 560)) }); c.style.left = (w - W2) / 2 + "px"; C[slot(i)] = c; }); C[1] ||= C[2];
  // 席。胸から上
  const bw = 74 * u, bh = ph + 2 * u, bust = (id, m, y) => { const [ax, ay, z] = aimOf(id), k = (Math.min(bh, 92 * u) / 176) * z; return { x: bw / 2 - ax * k * (m ? -1 : 1), y: bh * y - ay * k, s: k }; }; at(C[0], lx, py - 2 * u); cv(C[0], bw, bh, bust(G.p[0].id, 0, two ? 0.4 : 0.46)); C[2].hidden = !two; if (two) { at(C[2], lx + lw - bw, py - 2 * u); cv(C[2], bw, bh, bust(G.p[2].id, 1, 0.31)); } else C[2].width = 0; easels(C);
  const x = lx + bw + 2 * u, xr = lx + lw - (two ? bw + 2 * u : 6 * u); at(q(".pl"), x, py + 1 * u, xr - x, 21 * u); q(".kd").style.cssText = `left:${x}px;top:${py + (two ? 23 : 28) * u}px;height:${20 * u}px`; if (two) at(q(".um"), x, py + 50 * u, 86 * u, 46 * u); else at(q(".um"), lx + lw - 98 * u, py + 24 * u, 93 * u, 37 * u); box.classList.toggle("solo", !two);
  L.pal = { x: x + 90 * u, y: py, w: lx + lw - 3 * u - x - 90 * u, h: ph }; at(q(".mi"), L.pal.x, py + 43.5 * u, xr - L.pal.x, 12 * u); at(q(".tm"), lx, py, bw, ph); at(q(".tp"), lx + lw - bw, py, bw, 56 * u); at(q(".vo"), lx + 3 * u, py + ph - 33 * u, 33 * u, 31 * u); q(".tp").hidden = q(".mi").hidden = q(".vo").hidden = !two; q(".pst").style.cssText = `left:${lx + 2 * u}px;top:${py + 1 * u}px;max-width:${bw - 4 * u}px`;
  // 上の帯と右の列
  L.cr = fl - ex - 74 * u; at(q(".cr"), lx + ex + 4 * u, 1 * u, L.cr, 23 * u); q(".all").style.cssText = `right:${W - lx - fl}px;top:${2 * u}px`; const ry = wide ? 4 * u : 52 + inset("--st"), rh = Math.min(44 * u, Math.max(36, (L.foe.h - ry - 6 * u) / 2)); [["#bList", 0], ["#bLog", 1]].forEach(([k, i]) => ($(k).style.cssText = `right:${W - lx - lw + 1 * u}px;top:${ry + i * rh}px;width:${rail}px;min-width:0;height:${rh}px`)); $("#bCharm").style.cssText = $("#feed").style.cssText = "display:none";
  let gx = 4 * u; const g = {}, off = [0, -99, 9, 9]; for (const [b, k] of [[8, 66], [4, 84], [2, 94], [1, 108]]) { g[b] = [gx, cy, k * u - 2 * u, 34 * u]; gx += k * u; } L.g = [g, { 8: off, 4: off, 2: off, 1: off }]; for (const e of [$("#near"), $("#tip")]) at(e, 5 * u, L.ny, W - 10 * u, 29 * u);
  { const [, dy] = deckAt(); q(".ks").style.cssText = `left:${2 * u}px;top:${dy + L.fh / 2 + 3 * u}px;width:${L.fw + 11 * u}px`; } svg.setAttribute("width", W); svg.setAttribute("height", H);
  $(".calls.foe").style.cssText = $(".calls.me").style.cssText = `left:0;right:0;top:${L.fy0 + 6 * u}px`; $(".bits.foe").style.cssText = `right:${8 * u}px;top:${L.fy1 - 60 * u}px`; $(".bits.me").style.cssText = `left:${8 * u}px;top:${L.fy1 - 60 * u}px`; bg(); shutBox(); panel?.put(); setTimeout(() => S.G && lines(core()), 30); // 途中で持ちかえた時、開いている板も置き直す
}
// 相棒の手札。右下にいつも表で並ぶ。相棒が持ち上げた札はこちらでも上がる。放つかこいこいかの板が出ている間は手札を少し上げて数字を見せる
const HS = 0.46; function place(G, ms) {
  const p = pal(), u = L.u, B = L.pal, off = deckAt(); for (const c of [...G.cut, ...G.gone]) put(c, ...off, 0.01, 0, 0, false, ms); for (const c of every()) node(c).classList.toggle("mate", !!p && p.hand.includes(c)); if (panel) { const H = G.p[0].hand, st = Math.min(L.bw * 0.92, (L.W - 8 * u - L.bw) / Math.max(1, H.length - 1)); H.forEach((c, i) => put(c, L.W / 2 - (st * (H.length - 1)) / 2 + i * st, L.hy - 15 * u, 1, 0, 8 + i, true, ms)); } if (!p || !B) return;
  const n = p.hand.length, w = L.bw * HS, st = Math.min(w + 3 * u, (B.w - w) / Math.max(1, n - 1)), x0 = B.x + B.w - w / 2 - st * (n - 1), y = B.y + B.h - (L.bh * HS) / 2 - 1 * u; p.hand.forEach((c, i) => put(c, x0 + i * st, y - (c === G.up ? 13 * u : 0), HS, 0, (c === G.up ? 40 : 30) + i * 0.1, true, ms));
}
function scene(g, W, H) {
  const G = S.G, { u, ox, wide } = L, lo = ox + L.lx; scenic(g, G.ground, W, H); if (L.lx === undefined || !L.me?.h) return;
  const k = g.createLinearGradient(0, 0, 0, H); [[0, 0.42], [(L.foe.h * 0.4) / H, 0.1], [(L.foe.h - 10 * u) / H, 0.35], [(wide ? L.foe.h : L.fy0) / H, 0.72], [1, 0.88]].forEach(([p, a]) => k.addColorStop(Math.min(1, p), `rgba(9,3,9,${a})`)); g.fillStyle = k; g.fillRect(0, 0, W, H);
  // 盆。奥の敵に向かってすぼまる
  const y0 = wide ? -4 : L.foe.h + 2 * u, y1 = wide ? H + 4 : L.fy1 + 4 * u, a = ox + (wide ? 2 : 10) * u, b = wide ? W + 9 : ox + L.W - 10 * u, c = ox - 13 * u, d = wide ? W + 9 : ox + L.W + 13 * u; g.save(); g.beginPath(); g.moveTo(a, y0); g.lineTo(b, y0); g.lineTo(d, y1); g.lineTo(c, y1); g.closePath(); g.fillStyle = "#140a0e"; g.fill(); g.clip(); g.globalAlpha = 0.5; g.drawImage(halftone(mix(hues[1], 0.35), 10), ox - 40, y0, Math.max(L.W + 80, 480 * u), Math.max(L.W + 80, 480 * u)); g.restore(); g.fillStyle = mix(hues[1], 0.75); if (wide) { g.beginPath(); g.moveTo(a - 4 * u, 0); g.lineTo(a, 0); g.lineTo(c, H); g.lineTo(c - 4 * u, H); g.fill(); } else g.fillRect(a, y0 - 3 * u, b - a, 3.5 * u);
  // 席。2人なら斜めに分かれた2色
  const p0 = L.me.y - 1 * u, p1 = L.me.y + L.me.h + 3 * u, R = wide ? ox - 15 * u : W + 9, m = lo + 166 * u, part = (P, col, x) => { g.save(); g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.clip(); g.fillStyle = mix(col, 0.38); g.fillRect(0, p0, W, p1 - p0); g.globalAlpha = 0.42; g.drawImage(halftone(mix(col, 0.17), 11), x, p0, 480 * u, 480 * u); g.restore(); };
  if (pal()) { part([[-9, p0], [m + 8 * u, p0], [m - 8 * u, p1], [-9, p1]], hues[0], 0); part([[m + 12 * u, p0], [R, p0], [R, p1], [m - 4 * u, p1]], hues[2], wide ? lo : W * 0.3); } else part([[-9, p0], [R, p0], [R, p1], [-9, p1]], hues[0], 0); g.fillStyle = INK; g.fillRect(-9, p0 - 3 * u, R + 9, 3 * u);
}
export const foeAt = (f) => { const p = L.foes?.[f] || [L.lx + L.lw / 2, L.foe.h / 2]; return [L.ox + p[0], p[1]]; };
export const meAt = () => [L.ox + L.lx + 150 * L.u, L.me.y + 12 * L.u], seatAt = (i) => (i === 2 && pal() ? [L.ox + L.lx + L.lw - 37 * L.u, L.me.y + 30 * L.u] : [L.ox + L.lx + 37 * L.u, L.me.y + 34 * L.u]);
export const heart = (i) => (i === 0 ? meAt() : i === 2 ? seatAt(2) : foeAt(Math.max(0, [1, 3, 4].indexOf(i))));
function labels() { const G = core(), e = q(".lab"), p = M.us(G), ct = { 8: 0, 4: 0, 2: 0, 1: 0 }; e.textContent = ""; for (const c of G.cap) for (const b of [8, 4, 2, 1]) if (bits(c, p) & b) ct[b] += b === 8 ? 1 : wt(c, p); for (const [b, n] of [[8, "光"], [4, "タネ"], [2, "短冊"], [1, "カス"]]) { const [x, y] = L.g[0][b], s = el("span", ct[b] ? "go" : "", [...n].join("<br>") + `<b${ct[b] > 9 ? " class=w" : ""}>${ct[b]}</b>`); s.style.cssText = `left:${x}px;top:${y + (b === 8 ? 5 : 0) * L.u}px;width:${16 * L.u}px`; e.append(s); } }

/* ---- 数字 ---- */
export function roll(e, v, tail = "") { const from = +(e.dataset.v ?? v); e.dataset.v = v; const say = (n) => (e.innerHTML = n + tail); if (from === v) return say(v); const t0 = performance.now(), f = (t) => { if (+e.dataset.v !== v) return; const k = Math.min(1, (t - t0) / 320); say(Math.round(from + (v - from) * k)); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); e.animate([{ transform: "scale(1.5)" }, { transform: "none" }], 300); }
export const ghost = (e, v, d, max) => { const n = Math.min(v, Math.max(0, d)), g = $("u", e); g.style.left = ((v - n) / max) * 100 + "%"; g.style.width = (n / max) * 100 + "%"; };
const ST = { think: "考え中", done: "出した", pick: "選んでいる", talk: "相談中" };
// see: いま選んでいる札や板で減る分 {H: 敵ごと, due: 番の終わりに受ける分}。o: {state 相棒の様子, pass 渡せる, on 自分の番}
export function hud(G, see, o = {}) {
  const A = M.alive(G), kp = q(".pl"), due = see ? see.due : M.due(G) + (G.doku || 0), my = M.mark(G, 0)?.i, two = !!pal(), his = two && M.mark(G, 1)?.i;
  frames.forEach((e, i) => { const f = G.foes[i]; if (!f) return; $(".hb i", e).style.width = (f.life / f.max) * 100 + "%"; roll($("em", e), f.life); ghost(e, f.life, see?.H?.[i] || 0, f.max); e.classList.toggle("out", f.life <= 0); e.classList.toggle("aimed", A.length > 1 && my === i && !!o.on); e.classList.toggle("his", A.length > 1 && his === i && o.state === "think"); });
  $("i", kp).style.width = (G.life / G.max) * 100 + "%"; roll($("em", kp), G.life, `<small>/${G.max}</small>`); ghost(kp, G.life, due, G.max); const low = G.life <= G.max * 0.3; kp.classList.toggle("low", low); kp.classList.toggle("dead", due >= G.life && G.life > 0); for (const k of [0, 2]) if (men[k]) men[k].low = low ? 1 : 0;
  const n = G.p[0].left, all = Math.max(n, M.plays(G, 0)), m = M.mul(G), y = M.score(G), any = Object.keys(G.aim).length, cue = `<div class="kl">${Array.from({ length: all }, (_, i) => `<s${i < n ? "" : ' class="no"'}></s>`).join("")}</div>` + (any || due ? `<span class="due${due ? "" : " zero"}">${due ? `残せば<b>-${due}</b>` : "ぜんぶ防いだ"}</span>` : "") + (m > 1 ? `<span class="mul">倍率<b>×${m}</b></span>` : "") + (y.dmg && !o.deci ? `<span class="pow">放つ力<b>${y.dmg}</b></span>` : ""); if (shown.kd !== cue) { shown.kd = cue; q(".kd").innerHTML = cue; }
  const p = G.p[0], nd = M.need(G, 0), U = M.ULT[short(p.id)], ok = p.u >= nd && !G.mute, um = q(".um"), t = `<i style="width:${Math.min(1, p.u / nd) * 100}%"></i><span style="--l:${Math.max(4, [...U.n].length)}">${U.n}<small>${G.mute ? `舌を抜かれた あと${G.mute}番` : ok ? "長押しで奥義" : `奥義 あと${nd - p.u}枚`}</small></span>`; if (shown.um !== t) { shown.um = t; um.innerHTML = t; if (ok && !um.classList.contains("ok")) { sfx("reveal", { vol: 0.6 }); um.animate([{ transform: "scale(1.2)" }, { transform: "none" }], 260); } um.classList.toggle("ok", ok); }
  if (two) { const r = G.p[1], k = M.need(G, 1), full = r.u >= k, s = `<b>${ST[o.state] || "相棒"}</b><div class="ug${full ? " ok" : ""}"><i style="width:${Math.min(1, r.u / k) * 100}%"></i><em>${full ? "奥義 打てる" : `奥義 あと${k - r.u}枚`}</em></div>`, e = q(".mi"); if (shown.mi !== s) { shown.mi = s; e.innerHTML = s; } e.classList.toggle("on", ["think", "pick"].includes(o.state)); q(".tp").classList.toggle("give", !!o.pass); }
  for (const [e, r] of [[q(".tm"), G.p[0]], [q(".tp"), G.p[1]]]) if (r) { const s = r.ch.size ? `<span class="am${r.ch.size > 9 ? " w" : ""}">守<b>${r.ch.size}</b></span>` : ""; if (e.dataset.h !== s) { e.dataset.h = s; e.innerHTML = s; } }
}
// 続いている状態の印。敵の分は敵の枠の中、こちらの分は自分の絵の上
export function chips(G) {
  const A = M.states(G), key = A.map((s) => s.x + s.v + (s.i ?? "") + (s.f ?? "")).join(); if (key === shown.st) return; const had = shown.sts; shown.st = key; shown.sts = new Set(A.map((s) => s.x + (s.f ?? ""))); const fuu = A.filter((s) => s.x === "fuu"), T = A.filter((s) => s.x !== "fuu" && s.x !== "seg" && s.x !== "oi"); if (fuu.length) T.push({ ...fuu[0], v: fuu.length > 1 ? fuu.length : "" }); T.push(...A.filter((s) => s.x === "seg")); for (const e of [q(".pst"), q(".all"), ...frames.map((f) => $(".kx", f))]) e.textContent = "";
  for (const s of T) { const D = M.DO[s.x], c = el("button", "chip", `<i style="background:${s.good ? MINT : D?.c || (s.side ? "#ff5a6e" : RED)}">${s.m}</i>${s.v === "" ? "" : `<span>${s.v}</span>`}`); c.setAttribute("aria-label", s.t); tap(c, () => foeSheet(core(), s.f ?? M.mark(core(), 0)?.i ?? 0)); (!s.side ? q(".pst") : s.f === undefined ? q(".all") : $(".kx", frames[s.f]))?.append(c); if (had && !had.has(s.x + (s.f ?? ""))) c.animate([{ transform: "scale(2.2)", opacity: 0 }, { transform: "none", opacity: 1 }], 260); }
}
// 札に付く印。赤い数字: 敵の狙い(色は狙った敵)、その下の丸: 印の技、罪と読: 出したり取ったりで痛い札、頼みごと
const WISH = { out: "出して", give: "ちょうだい", take: "取って" };
export function marks(G, anim) {
  const H = M.on(G).flatMap((i) => G.p[i].hand), all = new Set([...G.field, ...H]), W = G.wish || [], over = G.over;
  for (const c of every()) {
    const e = node(c), a = !over && all.has(c) ? G.aim[c] : null, D = a?.x && M.DO[a.x]; e.classList.toggle("hot", !!a); e.classList.toggle("rev", a?.x === "saka"); e.classList.toggle("web", !!a && G.field.includes(c) && M.sewn(G, c)); let b = $(".hn", e);
    if (!a) b?.remove(); else { e.style.setProperty("--tc", HUE[a.f]); const s = M.ache(G, a), h = `<b${s > G.max * 0.18 ? ' class="big"' : ""}>${s}</b>${D ? `<i style="background:${D.c}">${D.m}</i>` : ""}`; if (!b) { b = el("div", "hn"); e.append(b); if (anim) b.animate([{ transform: "scale(3)", opacity: 0 }, { transform: "none", opacity: 1 }], 200); } if (b.dataset.h !== h) { b.dataset.h = h; b.innerHTML = h; } }
    const bad = over || !all.has(c) ? "" : M.guilty(G, c) ? "罪" : H.includes(c) && M.read(G, c) ? "読" : ""; let g = $(".gm", e); if (!bad) g?.remove(); else { if (!g) { g = el("div", "gm"); e.append(g); } g.textContent = bad; g.style.background = M.DO[bad === "罪" ? "sabaki" : "yomu"].c; }
    baked(e, all.has(c) ? G.bake?.[c] : undefined); let w = $(".wt", e); const mine = W[0]?.c === c ? W[0] : null, his = W[1]?.c === c ? W[1] : null, k = mine || his; if (!k) { w?.remove(); continue; } const s = (his ? "h" : "m") + k.k, x = spot(c)[0] - L.ox, end = x > L.W - 44 * L.u ? " r" : x < 44 * L.u ? " l" : ""; if (w?.dataset.s === s) { w.className = "wt" + (his ? " his" : "") + end; continue; } w?.remove(); w = el("div", "wt" + (his ? " his" : "") + end, his ? WISH[k.k] : k.k === "take" ? "頼んだ" : WISH[k.k]); w.dataset.s = s; e.append(w);
  } lines(G);
}
// 敵から狙った札への線
export function lines(G, off) { svg.textContent = ""; if (!G || off || G.over) return; for (const k in G.aim) { if (!G.field.includes(+k) || !node(+k)) continue; const i = G.aim[k].f, [x0, y0] = foeAt(i), [x1, y1] = spot(+k), a = x0 - L.ox, b = x1 - L.ox, t = y1 - L.fh / 2, s = L.foe.h - 4 * L.u, p = document.createElementNS("http://www.w3.org/2000/svg", "path"); p.setAttribute("d", L.wide ? `M${a} ${y0}Q${(a + b) / 2} ${Math.min(y0, t) - 10 * L.u} ${b} ${t}` : `M${a} ${s}Q${a} ${(s + t) / 2} ${b} ${t}`); p.setAttribute("stroke", HUE[i]); svg.append(p); } }
// 化かされた札。新しい月を大きく重ねる
function baked(e, m) { const b = $(".bk", e), n = m === undefined ? "" : m + 1 + "月"; if ((b?.textContent || "") === n) return; b?.remove(); if (n) { const q = el("div", "bk", n); e.append(q); q.animate([{ transform: "scale(2.4) rotate(-20deg)", opacity: 0 }, { transform: "none", opacity: 1 }], 280); } }


export function bubble(s, i = 2) { $(".bub.co", $("#game"))?.remove(); const b = el("div", "bub co" + (i === 2 ? " pal" : ""), s), u = L.u; b.style.cssText = `${i === 2 ? `right:${L.W - L.lx - L.lw + 18 * u}px` : `left:${L.lx + 20 * u}px`};top:${L.me.y - 34 * u}px`; $("#game").append(b); setTimeout(() => b.remove(), 1700); }
function relics() { const e = q(".cr"), L2 = [...(core()?.rel || [])], key = L2.join() + L.cr; if (shown.rel === key && e.children.length) return; shown.rel = key; e.textContent = ""; for (const k of L2) e.append(relic(k)); const w = 22 * L.u, room = L.cr; if (L2.length * w > room) [...e.children].forEach((x, i) => i && (x.style.marginLeft = -(w - (room - w) / (L2.length - 1)) + "px")); }
// 山札に残っている変わり札。山札の下に印と枚数
function odds(G) { const e = q(".ks"), by = {}; for (const c of G.ka || []) (by[M.kaOf(c)] ||= []).push(c); const key = Object.entries(by).map(([k, C]) => k + C.length).join(); if (shown.ks === key) return; shown.ks = key; e.textContent = ""; for (const [k, C] of Object.entries(by)) { const i = el("i", M.KA[k].good ? "" : "bad", M.KA[k].m + (C.length > 1 ? `<b>${C.length}</b>` : "")); i.style.setProperty("--c", M.KA[k].c); e.append(i); } }
function oddBox() { const G = core(); if (!G?.ka?.length) return; sfx("pick"); const [x, y] = deckAt(), by = {}; for (const c of G.ka) (by[M.kaOf(c)] ||= []).push(c); sheetBox("kb", x + 110 * L.u, y - 40 * L.u, (e) => { e.append(el("b", "", "山札の変わり札")); for (const [k, C] of Object.entries(by)) { const d = el("div", "r"); d.append(mini(C[0]), el("div", "", `<b>${M.KA[k].n}<small>あと${C.length}枚</small></b><p>${M.KA[k].t}</p>`)); e.append(d); } }); }
export const flare = (k) => $(`.of[data-c="${k}"]`, q(".cr"))?.animate([{ transform: "scale(1.8) rotate(-8deg)", filter: "brightness(1.8)" }, { transform: "none" }], 460);
// 連の数。取るたびに大きくなる
export function ren(n, d) { q(".ren")?.remove(); if (n < 2) return; const r = el("div", "ren", `<b>${n}</b>連<small>斬る ${d}</small>`); r.style.cssText = `left:${8 * L.u}px;top:${L.fy0 - 20 * L.u}px`; box.append(r); r.animate([{ transform: `scale(${1.6 + Math.min(6, n) * 0.2}) rotate(-8deg)`, opacity: 0 }, { transform: "scale(1)", opacity: 1, offset: 0.16 }, { transform: "scale(1)", opacity: 1, offset: 0.8 }, { transform: "scale(.9)", opacity: 0 }], { duration: 1300 }).onfinish = () => r.remove(); }

/* ---- 押したら出るもの ---- */
let popup = null; export const shutBox = () => { popup?.remove(); popup = null; };
function sheetBox(cls, x, y, fill) { shutBox(); const e = (popup = el("div", "wish " + cls)); fill(e); $("#game").append(e); const r = e.getBoundingClientRect(), g = $("#game").getBoundingClientRect(); e.style.left = Math.max(6 + L.lx, Math.min(g.width - r.width - 6, x - r.width / 2)) + "px"; e.style.top = Math.max(6, Math.min(g.height - r.height - 6, y)) + "px"; e.animate([{ transform: "scale(.7)", opacity: 0 }, { transform: "none", opacity: 1 }], 120); return e; }
addEventListener("pointerdown", (e) => { if (popup && !e.composedPath().includes(popup)) { const p = popup; setTimeout(() => popup === p && shutBox(), 0); } }, true);
// 札の頼みごと。相棒の手札か場の札を押した時
export function wishBox(G, c, acts) {
  const W = core().wish?.[0], [x, y] = [node(c).getBoundingClientRect().left - L.ox, node(c).getBoundingClientRect().top]; sfx("card", { rate: 1.1 });
  sheetBox("", x, y - 150 * L.u, (e) => { const d = el("div", "wc"), mk = G.mk[c] || G.tmp[c]; d.append(big(c, 58 * L.u, mk, G.p[0].id), el("div", "", `<b>${nameOf(c)}</b><p>${about(c).join("・")}</p>${mk ? `<p>札効果 ${def(mk, G.p[0].id).s}</p>` : ""}`)); e.append(d); const r = el("div", "row"); for (const [k, n] of acts) { const on = W?.c === c && W.k === k, b = el("button", "btn s" + (on ? " k" : ""), on ? "取り消す" : n); tap(b, () => { sfx("ding", { vol: 0.5 }); send({ t: "wish", k, c }); shutBox(); }); r.append(b); } e.append(r); });
}
const callBox = () => sheetBox("say", L.lx + 70 * L.u, L.me.y - 178 * L.u, (e) => CALL.forEach((s, n) => { const b = el("button", "", s); tap(b, () => { send({ t: "yell", n }); bubble(s, 0); sfx("call", { vol: 0.4 }); shutBox(); }); e.append(b); }));
// 長押しで決まるボタン。短く押した時は説明だけ
const HOLD = 620;
export function press(b, ready, fire, info) {
  let t = 0, done = 0; const end = () => { clearTimeout(t); t = 0; b.classList.remove("press"); };
  b.addEventListener("pointerdown", (e) => { done = 0; end(); if (e.button > 0 || !ready()) return; b.classList.add("press"); sfx("lift", { vol: 0.6 }); t = setTimeout(() => { end(); done = 1; buzz(30); shutBox(); fire(); }, HOLD); });
  for (const k of ["pointerup", "pointercancel", "pointerleave"]) b.addEventListener(k, end); b.addEventListener("contextmenu", (e) => e.preventDefault()); tap(b, () => { if (done) done = 0; else info(); });
}
const ready = () => !!S.G && M.canUlt(core(), 0), fireUlt = () => { sfx("lock"); send({ t: "ult" }); };
export function ultBox() {
  const G = core(); if (!G) return; const p = G.p[0], U = M.ULT[short(p.id)], n = M.need(G, 0), ok = M.canUlt(G, 0); sfx("pick"); sheetBox("ub", L.lx + 120 * L.u, L.me.y + L.me.h - 170 * L.u, (e) => { e.append(el("b", "", "奥義 " + U.n), el("p", "", U.t), el("p", "d", `札を取った枚数でたまる ${Math.min(p.u, n)}/${n}`)); if (ok) e.append(el("p", "g", "下のボタンを長押しで打つ")); });
}
// 敵1体の技と、いま続いている状態の説明
export const trick = (G, x, f) => ((!pal() && M.DO[x].s1) || M.DO[x].s).replace("#", x === "yoroi" ? f.bone || FOE[f.id].armor || 0 : x === "sabaki" ? Math.ceil(M.amount(G) / 2) : M.amount(G));
export function foeSheet(G, i = 0) {
  if (!G) return; const e = V.open("", true), p = el("div", "pan"), s = el("div", "scr"), f = G.foes[i], F = FOE[f.id], line = (c, m, n, t) => { const d = el("div", "ln"), k = el("span", "dm", m); k.style.background = c; d.append(k, el("div", "", `<b>${n}</b>${t ? `<p>${t}</p>` : ""}`)); return d; }; p.style.maxHeight = "94%"; s.style.flex = "1"; const top = el("div", "fh"); top.append(faceNode(f.id, 86, 84, 1, colOf(f.id)), el("div", "", `<h2>${nmOf(f.id)}</h2><p class="tx">命 ${f.life}/${f.max}</p>`));
  if (G.foes.length > 1) { const g = el("div", "seg"); G.foes.forEach((o, k) => { const b = el("button", k === i ? "on" : "", nmOf(o.id)); tap(b, () => { if (k !== i) { V.shut(e); foeSheet(G, k); } }); g.append(b); }); p.append(g); } p.append(top, el("p", "hwt", `<b>戦い方</b>${F.how}`));
  const X = [...new Set([F.x, ...[...F.L, ...(F.R || [])].flat().map((m) => m[2])].filter(Boolean))]; s.append(el("h3", "sec", "技の印")); for (const x of X) { const D = M.DO[x]; s.append(line(D.c, D.m, D.n, trick(G, x, f) + (D.ok ? "<br>" + D.ok : ""))); }
  const A = M.states(G).filter((q) => q.f === undefined || q.f === i); if (A.length) { s.append(el("h3", "sec", "いまの状態")); for (const q of A) s.append(line(q.good ? MINT : M.DO[q.x]?.c || RED, q.m, q.side ? "敵" : q.i === undefined ? (pal() ? "2人" : "自分") : q.i ? "相棒" : "自分", q.t)); }
  const plan = (T, N, now) => { s.append(el("h3", "sec", T)); N.forEach((E, k) => { const on = now === k, n = E.reduce((a, m) => a + m[0], 0), t = [...new Set(E.map((m) => m[2]).filter(Boolean))].map((x) => M.DO[x].n).join("・"); s.append(line(on ? GOLD : "#5b4a4e", String(k + 1), `狙い${n}枚 <small>${E.map(([c, v]) => `${M.power({ ...G, koi: 0 }, { ...f, wind: 0 }, v)}${c > 1 ? "×" + c : ""}`).join("・")}</small>${on ? '<span class="tagw">いま</span>' : ""}`, t)); }); }, cur = f.rage && F.R ? F.R : F.L, at = f.k ? (f.k - 1) % cur.length : -1;
  if (!f.rage || !F.R) plan("狙いの順番", F.L, at); if (F.R) plan(f.rage ? "本気の順番" : "命が半分を切ったら", F.R, f.rage ? at : -1);
  if (G.day) s.append(el("h3", "sec", "今日の道連れ"), el("ul", "dls", rule(G.day))); if (G.deep) s.append(el("h3", "sec", "地獄の" + M.nth(G.deep)), el("ul", "dls", rules(G.deep)));
  const b = el("button", "btn", "とじる"); tap(b, () => { sfx("tick"); V.shut(e); }); p.append(s, b); e.append(p); sfx("pick");
}
press(q(".um"), ready, fireUlt, ultBox); tap(q(".cr"), () => S.G && V.kit(S.G)); tap(q(".vo"), callBox); tap(q(".ks"), oddBox); tap(q(".tm"), () => S.G && V.kit(S.G)); tap(q(".tp"), () => S.G && (give() || V.kit(S.G, 2))); tap(q(".lab"), () => S.G && V.list(S.G));
export const mateBox = q(".tp");

/* ---- 放つか、こいこいか ---- */
// 手元の台を写して先まで進め、減る数を数える。run: 写しを受け取って進める手
export function ahead(G, run) {
  const Z = M.clone(G, true), o = { H: G.foes.map(() => 0), hit: 0 }; Z.r = Math.random; delete Z.roll; for (const p of Z.p) { p.ch = new Set(p.ch); p.seal = [...p.seal]; } const g = run(Z); let a = g.next();
  while (!a.done) { const e = a.value; if (e.ask) { a = g.next(e.h[0]); continue; } if (e.t === "harm") o.H[e.f] += e.n; else if (e.t === "hit" || e.t === "sting") o.hit += e.d; else if (e.t === "venom") o.hit += e.n; if (["turn", "mix", "win", "fall"].includes(e.t)) break; a = g.next(); }
  o.Z = Z; o.due = Z.over ? 0 : M.due(Z) + (Z.doku || 0); return o;
}
// 2つを見くらべる板。2人なら同じ方を選んだら決まる
let panel = null; export const shutPanel = () => { panel?.el.remove(); panel?.top.remove(); panel = null; };
export function decide(G, o) {
  shutPanel(); const two = !!pal(), y = M.score(G), A = ahead(G, M.loose), B = o.must ? null : ahead(G, M.hold), live = M.alive(G), dead = live.filter((f) => A.Z.foes[f.i].life <= 0), win = !!A.Z.over?.win, e = el("div", "kq"), h = el("div", "yh"), a = el("button"), b = el("button"), m = y.mul, n = B ? M.score(B.Z).mul : m, hurt = (z) => (z.Z.over && !z.Z.over.win ? `<i>命が尽きる</i>` : z.hit ? `このあと命-${z.hit}` : "このあと無傷"), koi = B ? M.throng({ ...G, koi: 1 }) : 0;
  h.innerHTML = `<span>${y.L.map((v) => v.n).slice(0, 2).join("・")}${y.L.length > 2 ? ` ほか${y.L.length - 2}` : ""}</span><em>${y.pts}文×倍率${m}</em>${two ? `<small>${o.must ? "1人が押せば決まり" : "同じ方を選べば決まり"}</small>` : ""}`;
  a.innerHTML = `<h4>${win ? "とどめ" : "放つ"}</h4><strong>${live.length > 1 ? "敵ぜんぶに" : "敵に"} ${y.dmg}</strong><span>${win ? "これで勝ち" : (dead.length ? `${dead.length}体たおせる ` : "") + hurt(A)}</span>`;
  b.innerHTML = o.must ? `<h4>こいこい</h4><strong>できない</strong><span>手札も山札も尽きた</span>` : `<h4>こいこい</h4><strong>倍率 ×${m}→×${n}</strong><span>${B.Z.over?.win ? "これで勝ち" : hurt(B) + (G.law.calm ? "" : `<br>次から狙い+${koi}枚${M.fury(G) ? ` 数字+${Math.round(M.fury(G))}` : ""}`)}</span>`; b.disabled = !!o.must;
  const mark = (say) => { for (const [x, v] of [[a, "loose"], [b, "hold"]]) { $(".vs", x)?.remove(); const w = el("div", "vs"); say.forEach((s, i) => s === v && w.append(el("i", i ? "b" : "a", two ? (i ? "相棒" : "自分") : "決定"))); if (w.children.length) x.append(w); x.classList.toggle("on", say[0] === v); } };
  for (const [x, v] of [[a, "loose"], [b, "hold"]]) tap(x, () => { sfx("lift"); send({ t: "say", v }); }); e.append(a, b); box.append(h, e);
  const put = () => { const u = L.u, t = L.hy - L.bh / 2; at(e, 4 * u, t + 17 * u, L.W - 8 * u, L.bh - 15 * u); at(h, 5 * u, L.ny, L.W - 10 * u, 29 * u); }; panel = { el: e, top: h, put, A, B, nod: mark, deci: 1 }; put(); mark(o.say); e.animate([{ transform: "translateY(30%)", opacity: 0 }, { transform: "none", opacity: 1 }], 150); return panel;
}
// 奥義の帯。名前と、起きることの1行
export async function ultBand(i, id) { const U = M.ULT[id]; sfx("kiwami"); band("ult t3 uw", i, `<i></i><b>${letters(U.n)}</b><small>${U.t}</small>`, [...U.n].length, 900); await wait(620); }

/* ---- 共用の台へ渡す口 ---- */
export const hooks = (o) => {
  send = o.send; give = o.give; choose = o.choose; shown = {}; openMap = o.map;
  return { layout, place, labels, scene, heart, life() {}, ofudas: relics, busy: () => true, how: HOWTO, get map() { return openMap(); }, quit: o.quit, send, two: o.two, who: (id) => YOKAI[id] && { ...YOKAI[id], yell: [""] }, rank: () => o.rank(), panel: () => box, seated([a, b, c], hue) { hues = [hue(a), hue(b), c && c !== a ? hue(c) : MINT]; shown = {}; q(".pl b").textContent = c ? "2人の命" : "命"; layout(); } };
};
export function dress(on) { $("#game").classList.toggle("co", on); box.hidden = !on; shutBox(); shutPanel(); if (!on) { $("#game").style.left = $("#bMenu").style.right = ""; easels(null); q(".fs3").textContent = ""; frames = []; for (const c of [q(".cm"), q(".cp")]) c.width = 0; for (const k of ["#feed", "#near", "#tip", "#bCharm", "#bList", "#bLog", ".calls.foe", ".calls.me", ".bits.foe", ".bits.me"]) $(k).style.cssText = ""; } }
export const refresh = (G) => { relics(); odds(G); chips(G); marks(G); };
export const HOWTO = [["目的", "地図を下から登る。いちばん上で待つのが「層の主」。宵の横丁、三途の川、閻魔の庁の3つの層を越えれば勝ち。命は2人で1つ"], ["層を越える", "主を討てば命の上限+15で全快。お守りも秘宝も札効果もそのまま次の層へ"], ["赤い数字", "敵の狙い。同じ月の札で取れば数字が敵に返る。番の終わりに残せば自分が受けて札も奪われる"], ["1つの番", "1人なら手札を2枚。2人なら1枚ずつで順番は自由。出すたび山札も1枚めくれる。お守りや札効果で増えるのは手札1枚につき2枚まで。左の「次の札」はいつも見えている"], ["連と斬り", "札を取るたび斬り。同じ番に続けて取るほど深く斬れる。連は2人でつなぐ。手札は番の始めに補われる"], ["斬る相手", "敵を押して選ぶ。赤い数字を取った時はその持ち主を斬る"], ["短冊のお札", "短冊の手札を赤い数字の札へ重ねれば狙いを封じる。札は1枚なくなる"], ["役と放つ", "役ができたら番の終わりに選ぶ。「放つ」は文×倍率で敵ぜんぶを斬る。取った札は流れて倍率も元に戻る。残した赤い数字はこのあと受ける"], ["こいこい", "取った札を持ったまま倍率+1。倍率は斬りにも返す数字にも掛かる。その代わり次の番から敵の狙いが増えて重くなる"], ["印の技", "赤い数字の下の丸い印。残した時などに起きる敵の技。敵の「技」を押せば説明"], ["お守り", "1人が持てば2人に効く。同じものを2人で持てばレベルを足す。「自分だけ」の印は持った人の手札にだけ効く。極は強敵と主のごほうびに必ず1つ並ぶ"], ["札効果", "札に付く帯。その札を取った時に効く。強敵と主に勝った時だけもらえる"], ["妖怪", "全24体。はじめて会った時に技と戦い方を紹介。会った妖怪はロビーの「妖怪帳」に残る"], ["地獄の丁目", "勝つたび次の丁目が開く。1丁ごとに変化が1つ重なる。部屋を作った人がロビーで選ぶ"], ["頼みごと", "相棒の札を押せば「出して」「ちょうだい」。場の札を長押しで「取って」"], ["渡す", "手札を選んで相棒の絵を押す。1番に1回"], ["奥義", "リーダーごとに1つ。札を取るたびたまる。いっぱいになったら好きな時に長押しで打てる"], ["秘宝", "強敵と宝箱の宝。2人で1つ。旅の終わりまで効く"], ["変わり札", "月も役もない特別な札。手札から出したら1つ効いて消える。旅の始めに「天狗札」が1枚。敵の混ぜた札はその戦いだけ"], ["出来事", "地図の「怪しい気配」。2人で決めるものと1人ずつ選ぶものがある。リーダーによって専用の答えも出る"], ["命の回復", "敵に勝つたび命+6。層の主を討てば全快。ほかに焚き火、出来事、お守り、秘宝でも戻る。地獄の3丁目から敵に勝った時の回復は半分"], ["焚き火", "命を戻すか、お守りを鍛えるか。層の主の手前には必ずある"], ["山札", "尽きたら流れた札をまぜ直して新しい山札に。左下の印は混ざっている変わり札"], ["続き", "地図に戻るたび記録。やめてもロビーの「続きから」で再開"]];
export { HOME, fee, rank, facing, clan };
