// 道連れの戦いの画面。上に敵、まんなかに場、下に2人が並ぶ。相棒の手札はいつも見える
import { CHARM, HOME, bits, def, facing, lvOf, nameOf, wt } from "./oni-core.js";
import { FOE, YOKAI } from "./michi-gear.js";
import * as M from "./michi-core.js";
import { badge, lines } from "./michi-deep.js";
import { rule } from "./michi-day.js";
import { CAST } from "./cast.js";
import { aimOf, faceNode } from "./leaders.js";
import { GOLD, INK, RED, halftone } from "./punk.js";
import { scenic } from "./oni-stage.js";
import { $, L, S, bg, big, clan, deckAt, easels, el, every, emblem, fee, grow, make, men, mini, mix, node, put, rank, relic, sign, spot, stain, wait } from "./oni-table.js";
import { about } from "./oni-assist.js";
import { band, letters } from "./oni-fx.js";
import * as V from "./oni-sheets.js";
import { buzz } from "./oni-play.js";
import { sfx } from "./sound.js";

export const tap = (e, f) => { e.addEventListener("click", (v) => { v.stopPropagation(); f(v); }); return e; };
export const MINT = "#7dffd8", CALL = ["盾がほしい", "放とう", "続けよう", "まかせて"]; // MINT: 相棒の色
const KM = { 1: 2, 2: 13, 4: 4, 8: 0 }, short = (id) => id.split(":")[0]; // KM: 防ぐ札の見本
export const colOf = (id) => (CAST[short(id)] || YOKAI[short(id)]).col, nmOf = (id) => (CAST[short(id)] || YOKAI[short(id)]).name;

/* ---- 部品 ---- */
const box = el("div"); box.id = "co"; box.hidden = true;
box.innerHTML = `<canvas class="cf"></canvas><canvas class="cm"></canvas><canvas class="cp"></canvas>
<div class="cl"><b></b><div class="hb"><i></i><u></u></div><em></em></div><button class="cr" aria-label="秘宝と強化を見る"></button><div class="fst"></div>
<button class="act" aria-label="敵の技を見る"></button><button class="lab" aria-label="役の一覧"></button>
<button class="ks" aria-label="山札の変わり札を見る"></button>
<div class="pl"><b></b><div class="hb"><i></i><u></u></div><em></em></div><div class="pw"></div><div class="pst"></div>
<button class="tm" aria-label="自分の強化を見る"></button><button class="tp" aria-label="相棒の強化を見る"></button>
<div class="mi me"></div><div class="mi pal"></div><button class="um"></button><div class="ug"></div><button class="vo" aria-label="相棒にひとこと">声</button>`;
$("#game").insertBefore(box, $("#feed"));
const q = (s) => $(s, box), C = [q(".cm"), q(".cf"), q(".cp")];
let send = () => {}, give = () => {}, shown = {}, hues = [GOLD, RED, MINT], openMap = () => null;
const pal = () => { const p = S.G?.p[2]; return p && !p.out ? p : null; };

/* ---- 置き場 ---- */
const at = (e, x, y, w, h) => (e.style.cssText = `left:${x}px;top:${y}px;${w ? `width:${w}px;` : ""}${h ? `height:${h}px` : ""}`);
// 横に持ったスマホ。右の列に場と手札、左の列に敵と2人の席。共用の台 (#game) は右の列に重なり、左の列は負の位置に置く
export const axis = (r) => L.ox + (r ? L.W / 2 : L.lx + L.lw / 2); // 列のまんなか。r: 場と手札の列。縦持ちはどちらも画面のまんなか
const inset = (k) => parseFloat(getComputedStyle(box).getPropertyValue(k)) || 0;
function spread() {
  const iw = innerWidth, ih = innerHeight, on = iw > ih * 1.5 && ih <= 520, game = $("#game"); L.wide = on; L.lx = 0; L.lw = L.W; box.classList.toggle("wide", on); L.nx = L.sb = 0; if (!on) $("#bMenu").style.right = ""; if (!on) return void (game.style.left = "");
  const sl = inset("--sl"), a = Math.max(8, sl), b = inset("--sr") + 29, sb = (L.sb = inset("--sb") * 0.5), u = Math.min((ih - sb) / 372, (iw - a - b) / 716), W = 352 * u, ox = iw - b - W; Object.assign(L, { u, W, ox, bw: 56 * u, bh: 89.6 * u, lx: a - ox, lw: Math.min(ox - a - 10 * u, 440 * u) }); L.lx = -10 * u - L.lw; L.nx = sl + 30 - ox - L.lx - 5 * u; $("#bMenu").style.right = "-29px";
  game.getRootNode().host.style.setProperty("--u", u + "px"); game.style.width = W + "px"; game.style.left = ox + W / 2 + "px"; const k = node(0); if (k && Math.abs(parseFloat(k.style.width) - L.bw) > 0.5) { make(S.G.mk, {}, S.G.p[0].id); stain(S.G); grow([...S.G.deck, ...S.G.cap, ...S.G.field, ...S.G.p.flatMap((p) => p.hand)].filter((c) => c > 47)); } // 札を新しい大きさで作り直す
}
function layout() {
  spread(); const { u, W, H, lx, lw, wide } = L, sp = wide ? 0 : Math.max(0, H - 634 * u), two = !!pal(), ex = wide ? L.nx : Math.max(0, 30 - L.ox); L.hy = H - 6 * u - L.bh / 2 - Math.min(16 * u, sp * 0.1) - L.sb;
  const top = L.hy - L.bh / 2, pb = wide ? H - 7 * u - L.sb : top - 15 * u - sp * 0.05, ph = 92 * u + sp * 0.2, py = pb - ph, ly = py - 23 * u - sp * 0.02, cy = wide ? top - 61 * u : ly - 38 * u - sp * 0.02; L.ny = cy - 32 * u; L.fy1 = L.ny - 5 * u; L.me = { y: py, h: ph };
  L.foe = { y: 0, h: wide ? ly - 5 * u : 166 * u + sp * 0.4 }; let fh = Math.min((L.fy1 - (wide ? 0 : L.foe.h) - 11 * u) / 2, 88 * u, ((W - 37 * u) / 6) * 1.6); L.fy0 = L.fy1 - fh * 2 - 7 * u; if (!wide) L.foe.h = L.fy0 - 4 * u; L.fw = fh / 1.6; L.fh = fh; L.fs = L.fw / L.bw; L.cs = 0.36;
  L.pal = { x: lx + 146 * u, y: py, w: lw - 150 * u, h: ph };
  const Z = Math.min(1.6, devicePixelRatio || 1), cv = (c, x, y, w, h, fit) => { at(c, x, y, w, h); c.width = w * Z; c.height = h * Z; c.z = Z; c.fit = fit; };
  // 敵。画面の上半分に大きく立たせる
  const fw = lw * 0.86, fhh = L.foe.h - 22 * u, s = Math.min((fhh - 6 * u) / 415, (lw * 0.98) / 560); L.fx = sp < 110 * u ? 0.66 : 0.587; cv(C[1], lx + lw - fw, 22 * u, fw, fhh, { x: L.fx * lw - (lw - fw), y: fhh - 4 * u, s }); // 低い画面では右へ寄せて、攻撃の予告から顔を離す
  // 2人。胸から上
  const bust = (id, w, h, m) => { const [ax, ay, z] = aimOf(id), k = (h / 172) * z; return { x: w / 2 - ax * k * (m ? -1 : 1), y: h * 0.42 - ay * k, s: k }; }, G = S.G, rt = W - lx - lw; // rt: 左の列の右端から台の右端まで
  cv(C[0], lx, py - 14 * u, two ? 104 * u : 150 * u, ph + 14 * u, G && bust(G.p[0].id, two ? 104 * u : 150 * u, ph + 14 * u, 0)); C[2].hidden = !two; if (two) cv(C[2], lx + lw - 112 * u, py - 14 * u, 112 * u, ph + 14 * u, bust(G.p[2].id, 112 * u, ph + 14 * u, 1)); else C[2].width = 0; easels(C);
  at(q(".cl"), lx + 5 * u + ex, 4 * u, lw - 14 * u - ex - (wide ? 0 : Math.max(34, 34 * u)), 17 * u); at(q(".cr"), lx + 128 * u, 24 * u, lw - 128 * u - (wide ? 6 : 46) * u, 22 * u); at(q(".act"), lx + 5 * u, L.foe.h - 26 * u - 112 * u, 128 * u, 112 * u); q(".fst").style.cssText = `right:${rt + (wide ? 6 : 46) * u}px;top:${(G?.rel?.size ? 50 : 26) * u}px`;
  const bw = Math.max(38, 38 * u), bh = Math.min(48 * u, (L.foe.h - 28 * u - Math.max(34 * u, 47)) / 2); [["#bList", 0], ["#bLog", 1]].forEach(([k, n]) => ($(k).style.cssText = `right:${rt + 2 * u}px;top:${L.foe.h - 28 * u - (2 - n) * bh}px;width:${bw}px;min-width:0;height:${bh}px`)); $("#bCharm").style.cssText = "display:none";
  at($("#feed"), lx + 5 * u, L.foe.h - 25 * u, lw - 10 * u, 22 * u); at($("#near"), 5 * u, L.ny, W - 10 * u, 29 * u); at($("#tip"), 5 * u, L.ny, W - 10 * u, 29 * u);
  let x = 4 * u; const g = {}; for (const [b, w] of [[8, 66], [4, 84], [2, 94], [1, 108]]) { g[b] = [x, cy, w * u - 2 * u, 34 * u]; x += w * u; } L.g = [g, { 8: [0, -99, 9, 9], 4: [0, -99, 9, 9], 2: [0, -99, 9, 9], 1: [0, -99, 9, 9] }];
  at(q(".pl"), lx + 5 * u, ly, wide ? lw - 154 * u : 206 * u, 20 * u); q(".pw").style.cssText = `right:${rt + 5 * u}px;top:${ly}px;height:${20 * u}px`; q(".pst").style.cssText = `left:${lx + 5 * u}px;top:${py + 2 * u}px`;
  { const [, dy] = deckAt(); q(".ks").style.cssText = `left:${2 * u}px;top:${dy + L.fh / 2 + 3 * u}px;width:${L.fw + 9 * u}px`; }
  at(q(".tm"), lx, py, 104 * u, ph - 36 * u); at(q(".tp"), lx + lw - 112 * u, py, 112 * u, ph - 44 * u); q(".tp").hidden = q(".ug").hidden = !two; q(".mi.pal").hidden = q(".vo").hidden = !two;
  q(".mi.me").style.cssText = two ? `left:${lx + 78 * u}px;top:${py + 5 * u}px;width:${64 * u}px` : `left:${lx + 150 * u}px;top:${py + 8 * u}px;width:${lw - 156 * u}px`; q(".mi.pal").style.cssText = `left:${lx + 152 * u}px;top:${py + 5 * u}px;width:${100 * u}px`; at(q(".um"), lx + 4 * u, pb - 37 * u, 138 * u, 35 * u); if (!two) at(q(".um"), lx + 150 * u, pb - 46 * u, lw - 156 * u, 42 * u);
  at(q(".vo"), lx + 5 * u, pb - 37 * u - 34 * u, 34 * u, 31 * u); box.classList.toggle("flat", !wide && sp < 110 * u); box.classList.toggle("solo", !two); box.classList.toggle("tight", !wide && L.ox < 30 && L.foe.h - 150 * u < 48); at(q(".ug"), lx + 152 * u, py + 30 * u, 100 * u, 12 * u); $(".calls.foe").style.cssText = $(".calls.me").style.cssText = `left:0;right:0;top:${L.fy0 + 6 * u}px`; $(".bits.foe").style.cssText = `right:${8 * u}px;top:${L.fy1 - 60 * u}px`; $(".bits.me").style.cssText = `left:${8 * u}px;top:${L.fy1 - 60 * u}px`; bg(); shutBox(); $(".dp", V.over)?.put(); // 途中で持ちかえた時、開いている板も置き直す
}
// 相棒の手札。右下にいつも表で並ぶ。相棒が持ち上げた札はこちらでも上がる
const HS = 0.46; function place(G, ms) {
  const p = G.p[2], u = L.u, B = L.pal, off = [W0(), L.foe.h * 0.5]; for (const c of [...(G.cut || []), ...(G.gone || [])]) put(c, ...off, 0.01, 0, 0, false, ms); for (const c of every()) node(c).classList.toggle("mate", !!p && p.hand.includes(c)); if (!p || p.out || !B) return;
  const n = p.hand.length, w = L.bw * HS, st = Math.min(w + 3 * u, (B.w - w - 4 * u) / Math.max(1, n - 1)), x0 = B.x + B.w - 2 * u - w / 2 - st * (n - 1), y = B.y + B.h - (L.bh * HS) / 2 - 2 * u; p.hand.forEach((c, i) => put(c, x0 + i * st, y - (c === G.up ? 13 * u : 0), HS, 0, (c === G.up ? 40 : 30) + i * 0.1, true, ms));
}
const W0 = () => L.lx + L.lw * 0.62;
function scene(g, W, H) {
  const G = S.G, { u, ox, wide } = L, lo = ox + L.lx; scenic(g, G.ground, W, H); if (L.lx === undefined) return; const k = g.createLinearGradient(0, 0, 0, H); [[0, 0.5], [(L.foe.h * 0.4) / H, 0.12], [(L.foe.h - 20 * u) / H, 0.3], [(wide ? L.foe.h : L.fy0) / H, 0.72], [1, 0.86]].forEach(([p, a]) => k.addColorStop(Math.min(1, p), `rgba(9,3,9,${a})`)); g.fillStyle = k; g.fillRect(0, 0, W, H);
  const l = g.createLinearGradient(lo, 0, lo + L.lw * 0.5, 0); l.addColorStop(0, "rgba(9,3,9,.72)"); l.addColorStop(1, "rgba(9,3,9,0)"); g.fillStyle = l; g.fillRect(0, 0, lo + L.lw * 0.5, L.foe.h);
  // 盆。奥の敵に向かってすぼまる
  const y0 = wide ? -4 : L.foe.h - 2 * u, y1 = wide ? H + 4 : L.fy1 + 3 * u, t = (a, b, c, d, f) => { g.beginPath(); g.moveTo(a, y0); g.lineTo(b, y0); g.lineTo(d, y1); g.lineTo(c, y1); g.closePath(); g.fillStyle = f; g.fill(); }; wide ? t(ox + 3 * u, W + 9, ox - 12 * u, W + 9, "#140a0e") : t(ox + 12 * u, ox + L.W - 12 * u, ox - 14 * u, ox + L.W + 14 * u, "#140a0e"); g.save(); g.clip(); g.globalAlpha = 0.5; g.drawImage(halftone(mix(hues[1], 0.35), 10), ox - 40, y0, Math.max(L.W + 80, W - ox + 49), Math.max(L.W + 80, W - ox + 49)); g.globalAlpha = 1; g.restore(); g.fillStyle = mix(hues[1], 0.75); if (wide) { g.beginPath(); g.moveTo(ox - 1 * u, 0); g.lineTo(ox + 3 * u, 0); g.lineTo(ox - 12 * u, H); g.lineTo(ox - 16 * u, H); g.fill(); } else g.fillRect(ox + 12 * u, y0 - 3 * u, L.W - 24 * u, 3.5 * u);
  // 2人の席。斜めに分かれた2色
  const p0 = L.me.y - 2 * u, p1 = L.me.y + L.me.h + 4 * u, two = !!pal(), part = (P, c, d) => { g.save(); g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.clip(); g.fillStyle = mix(c, 0.42); g.fillRect(0, p0, W, p1 - p0); g.globalAlpha = 0.45; g.drawImage(halftone(mix(c, 0.2), 11), d, p0, 480 * u, 480 * u); g.globalAlpha = 1; g.restore(); }, m = lo + 146 * u, R = wide ? ox - 14 * u : W + 9;
  if (two) { part([[-9, p0], [m + 8 * u, p0], [m - 10 * u, p1], [-9, p1]], hues[0], 0); part([[m + 14 * u, p0], [R, p0], [R, p1], [m - 4 * u, p1]], hues[2], wide ? lo : W * 0.3); } else part([[-9, p0], [R, p0], [R, p1], [-9, p1]], hues[0], 0); g.fillStyle = INK; g.fillRect(-9, p0 - 3 * u, R + 9, 3 * u);
}

/* ---- 数字 ---- */
const lifeBox = [q(".pl"), q(".cl")], was = [0, 0]; // 0: 2人の命、1: 敵の命
export function lifeBar(i, v, max, now) {
  const e = lifeBox[i], n = $("em", e), from = was[i]; was[i] = v; $("i", e).style.width = (v / max) * 100 + "%"; e.classList.toggle("low", v <= max * 0.3); if (!i) for (const k of [0, 2]) if (men[k]) men[k].low = v <= max * 0.3 ? 1 : 0; const put = (x) => (n.innerHTML = `${x}<small>/${max}</small>`); if (now || from === v) return void put(v);
  const t0 = performance.now(), f = (t) => { if (was[i] !== v) return; const k = Math.min(1, (t - t0) / 380); put(Math.round(from + (v - from) * k)); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); e.animate([{ transform: "scale(1.06)", filter: "brightness(1.8)" }, { transform: "none" }], 320);
}
// 次に減る分を帯の上に重ねる
const ghost = (i, v, d, max) => { const g = $("u", lifeBox[i]), n = Math.min(v, d); g.style.left = ((v - n) / max) * 100 + "%"; g.style.width = (n / max) * 100 + "%"; };
const mid = (e) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
export const heart = (i) => { if (i === 1) return [L.ox + L.lx + L.lw * (L.fx || 0.58), L.foe.h * 0.54]; if (i === 2 && pal()) return [L.ox + L.lx + L.lw - 56 * L.u, L.me.y + 26 * L.u]; const r = q(".pl").getBoundingClientRect(); return [r.left + 60 * L.u, r.top + r.height / 2]; };
export const seatAt = (i) => (i === 2 ? heart(2) : i === 1 ? heart(1) : [L.ox + L.lx + 50 * L.u, L.me.y + 26 * L.u]);

/* ---- 敵の予告 ---- */
const trick = (G, a) => { const D = M.DO[a.x]; let s = (!pal() && D.s1) || D.s.replace("#", a.horn ?? a.v).replace("$", a.sin ? M.KD[a.sin] : "札"); if (a.horn === 0) s = "もうはじかない"; if (s.includes("@")) s = s.replace("@", !pal() ? "出せるのは1枚だけ" : a.i === 2 ? "相棒が札を出せない" : "あなたが札を出せない"); return s; };
export const trickText = trick;
const STOP_ = { kaze: "風神札で飛んだ", tetsu: "鉄傘が受け止める", kane: "除夜の鐘でとばされる", tanu: "敵は寝ている" };
export function forecast(G, state = "") {
  const a = G.act, e = q(".act"); if (!a) { e.className = "act none"; e.textContent = ""; shown.act = ""; return; } const left = M.on(G).reduce((s, i) => s + G.p[i].left, 0), able = M.able(G), zero = !a.n, B = a.by ? a.n : M.bite(G, able).d, key = [a.n, B, a.was, a.k, a.x, a.v, a.i, a.by, a.rev, a.horn, a.sin, state, left, able].join(); if (key === shown.act) return; shown.act = key;
  e.className = "act" + (state === "off" ? " off" : zero ? " zero" : B >= 15 ? " big" : ""); e.textContent = ""; const D = a.x && M.DO[a.x], when = state === "off" ? "放ったので来ない" : a.by ? STOP_[a.by] : zero ? "防ぎきった" : able ? "こいこいで来る" : left ? `あと${left}枚で来る` : "いま来る";
  e.append(el("div", "h", `<b>敵の攻撃</b><span>${when}</span>`), el("div", "n", `<strong>${zero || state === "off" ? 0 : B}</strong>${a.was !== B && !a.by ? `<s>${a.was}</s>` : ""}${B !== a.n && !zero && state !== "off" ? `<small><q>お守り</q>-${a.n - B}</small>` : ""}`)); if (state === "off" || a.by) return;
  const g = el("div", "g" + (a.rev ? " rv" : ""), `<i>${a.rev ? "逆" : "盾"}</i><span>${M.KD[a.k]}<em>1枚で${a.rev ? "+" : "-"}${a.per}</em></span>`); g.prepend(mini(KM[a.k])); e.append(g); if (D) { const x = el("div", "x", `<i style="background:${D.c}">${D.m}</i><span><b>${D.n}</b>${trick(G, a)}</span>`); e.append(x); }
}
export const boxAt = () => mid($("strong", q(".act")) || q(".act"));
export const boxHit = () => $("strong", q(".act"))?.animate([{ transform: "scale(1.9)", color: MINT }, { transform: "none" }], { duration: 260, easing: "ease-out" });
// 続いている状態の印。敵の分は敵の横、こちらの分は2人の席の上
export function chips(G) { const A = M.states(G), key = A.map((s) => s.x + s.v + (s.i ?? "")).join(); if (key === shown.st) return; const had = shown.sts || new Set(); shown.st = key; shown.sts = new Set(A.map((s) => s.x)); for (const [e, k] of [[q(".pst"), 0], [q(".fst"), 1]]) { e.textContent = ""; for (const s of A.filter((s) => s.side === k)) { const D = M.DO[s.x], c = el("button", "chip" + (s.good ? " good" : ""), `<i style="background:${s.good ? MINT : D?.c || RED}">${s.m}</i>${s.v === "" ? "" : `<span>${s.v}</span>`}`); c.setAttribute("aria-label", s.t); tap(c, () => foeSheet(S.G)); e.append(c); if (!had.has(s.x)) c.animate([{ transform: "scale(2.2)", opacity: 0 }, { transform: "none", opacity: 1 }], 260); } } }
// 札に付く印。盾: 防げる札、火・糸・奪: 狙われている札、頼みごと
const WISH = { out: "出して", give: "ちょうだい", take: "取って" };
export function marks(G) {
  const a = G.act, on = a?.n && !G.over, all = [...G.field, ...M.on(G).flatMap((i) => G.p[i].hand)], live = on ? new Set(all) : new Set(), wall = new Set(G.foe.kabe && !G.over ? all.filter((c) => bits(c, G.p[0]) & 12) : []), aim = new Set(M.aimed(G)), D = a?.x && M.DO[a.x], W = G.wish || [];
  for (const c of every()) { const e = node(c); const web = G.web.includes(c) && G.field.includes(c); e.classList.toggle("gd", live.has(c) && !!(bits(c, G.p[0]) & a.k)); e.classList.toggle("rv", !!a?.rev); e.classList.toggle("web", web); const t = aim.has(c); e.classList.toggle("tgt", t); if (t) { e.dataset.m = a.be ? a.be[c] + 1 + "月" : D.m; e.style.setProperty("--tc", D.c); } e.classList.toggle("mo", t && !!a.be); e.classList.toggle("kz", wall.has(c)); baked(e, all.includes(c) ? G.bake?.[c] : undefined); let w = $(".wt", e); const mine = W[0]?.c === c ? W[0] : null, his = W[1]?.c === c ? W[1] : null, k = mine || his; if (!k) { w?.remove(); continue; } const s = (his ? "h" : "m") + k.k, x = spot(c)[0] - L.ox, end = x > L.W - 44 * L.u ? " r" : x < 44 * L.u ? " l" : ""; if (w?.dataset.s === s) { w.className = "wt" + (his ? " his" : "") + end; continue; } w?.remove(); w = el("div", "wt" + (his ? " his" : "") + end, his ? WISH[k.k] : k.k === "take" ? "頼んだ" : WISH[k.k]); w.dataset.s = s; e.append(w); }
}

// 化かされた札。新しい月を大きく重ねる
function baked(e, m) { const b = $(".bk", e), n = m === undefined ? "" : m + 1 + "月"; if ((b?.textContent || "") === n) return; b?.remove(); if (n) { const q = el("div", "bk", n); e.append(q); q.animate([{ transform: "scale(2.4) rotate(-20deg)", opacity: 0 }, { transform: "none", opacity: 1 }], 280); } }

/* ---- 2人の席 ---- */
const ST = { think: "考え中", done: "出した", pick: "選んでいる", talk: "相談中", held: "動けない" };
export function seats(G, state = "", passing = false, mine = "あなた", on = false) {
  const P = M.power(G), f = G.foe, a = G.act, two = !!pal(); lifeBox[1].classList.toggle("dou", !!FOE[f.id].seg); const b = a && !G.over ? M.bite(G, M.able(G)).d + (G.doku ? M.POISON : 0) : 0; ghost(1, f.life, P.hit, f.max); ghost(0, G.life, b, G.max); lifeBox[0].classList.toggle("dead", b >= G.life && G.life > 0);
  const pw = q(".pw"), h = P.sum ? `<small>${P.kill ? "放てばとどめ" : two ? "2人で放てば" : "放てば"}</small><b>${P.hit}</b>` : `<small>役なし</small><em>まだ放てない</em>`; pw.className = "pw" + (P.kill ? " kill" : P.sum ? "" : " no"); if (shown.pw !== h) { shown.pw = h; pw.innerHTML = h; if (P.sum) pw.animate([{ transform: "scale(1.25)" }, { transform: "none" }], 220); }
  const one = (i, e, n) => { const w = P.W[i], s = `<b>${n}</b><span class="${two && w?.dmg ? "" : "no"}">${two && w?.dmg ? `<small>放つ力</small>${w.dmg}` : `<small>倍率</small>×${G.mult + G.p[i].x}`}</span>`; if (e.dataset.h !== s) { e.dataset.h = s; e.innerHTML = s; } }; one(0, q(".mi.me"), mine); q(".mi.me").classList.toggle("on", on);
  if (two) { one(2, q(".mi.pal"), passing ? "ここへ渡す" : ST[state] || "相棒"); const e = q(".mi.pal"); e.classList.toggle("on", state === "think" || state === "pick"); e.classList.toggle("give", passing); const p = G.p[2], n = M.need(G, 2); q(".ug").innerHTML = `<i style="width:${Math.min(1, p.u / n) * 100}%"></i><b>${p.u >= n ? "奥義 打てる" : `奥義 あと${n - p.u}枚`}</b>`; q(".ug").classList.toggle("ok", p.u >= n); }
  const p = G.p[0], n = M.need(G, 0), U = M.ULT[short(p.id)], ok = p.u >= n, um = q(".um"), t = `<i style="width:${Math.min(1, p.u / n) * 100}%"></i><span><small>奥義${ok ? "" : ` あと${n - p.u}枚`}</small><b>${U.n}</b></span>${ok ? "<em>長押し</em>" : ""}`; if (shown.um !== t) { shown.um = t; um.innerHTML = t; if (ok && !um.classList.contains("ok")) { sfx("reveal", { vol: 0.6 }); um.animate([{ transform: "scale(1.2)" }, { transform: "none" }], 260); } um.classList.toggle("ok", ok); }
}
export function bubble(s, i = 2) { $(".bub.co", $("#game"))?.remove(); const b = el("div", "bub co" + (i === 2 ? " pal" : ""), s), u = L.u; b.style.cssText = `${i === 2 ? `right:${L.W - L.lx - L.lw + 18 * u}px` : `left:${L.lx + 20 * u}px`};top:${L.me.y - 34 * u}px`; $("#game").append(b); setTimeout(() => b.remove(), 1700); }
function relics(G) { const e = q(".cr"), L2 = [...(G.rel || [])], key = L2.join(); if (shown.rel === key && e.children.length) return; shown.rel = key; e.textContent = ""; for (const k of L2) e.append(relic(k)); const w = 22 * L.u, room = L.lw - 178 * L.u; if (L2.length * w > room) [...e.children].forEach((x, i) => i && (x.style.marginLeft = -(w - (room - w) / (L2.length - 1)) + "px")); }
// 山札に残っている変わり札。山札の下に印と枚数
function odds(G) { const e = q(".ks"), by = {}; for (const c of G.ka || []) (by[M.kaOf(c)] ||= []).push(c); const key = Object.entries(by).map(([k, C]) => k + C.length).join(); if (shown.ks === key) return; shown.ks = key; e.textContent = ""; for (const [k, C] of Object.entries(by)) { const i = el("i", M.KA[k].good ? "" : "bad", M.KA[k].m + (C.length > 1 ? `<b>${C.length}</b>` : "")); i.style.setProperty("--c", M.KA[k].c); e.append(i); } }
function oddBox() { const G = S.G; if (!G?.ka?.length) return; sfx("pick"); const [x, y] = deckAt(), by = {}; for (const c of G.ka) (by[M.kaOf(c)] ||= []).push(c); sheetBox("kb", x + 110 * L.u, y - 40 * L.u, (e) => { e.append(el("b", "", "山札の変わり札")); for (const [k, C] of Object.entries(by)) { const d = el("div", "r"); d.append(mini(C[0]), el("div", "", `<b>${M.KA[k].n}<small>あと${C.length}枚</small></b><p>${M.KA[k].t}</p>`)); e.append(d); } }); }
export const flare = (k) => $(`.of[data-c="${k}"]`, q(".cr"))?.animate([{ transform: "scale(1.8) rotate(-8deg)", filter: "brightness(1.8)" }, { transform: "none" }], 460);
function labels() { const G = S.G, e = q(".lab"), p = G.p[0], ct = { 8: 0, 4: 0, 2: 0, 1: 0 }; e.textContent = ""; for (const c of G.cap) for (const b of [8, 4, 2, 1]) if (bits(c, p) & b) ct[b] += b === 8 ? 1 : wt(c, p); for (const [b, n] of [[8, "光"], [4, "タネ"], [2, "短冊"], [1, "カス"]]) { const [x, y] = L.g[0][b], s = el("span", ct[b] ? "go" : "", [...n].join("<br>") + `<b${ct[b] > 9 ? " class=w" : ""}>${ct[b]}</b>`); s.style.cssText = `left:${x}px;top:${y + (b === 8 ? 5 : 0) * L.u}px;width:${16 * L.u}px`; e.append(s); } }

/* ---- 押したら出るもの ---- */
let popup = null; export const shutBox = () => { popup?.remove(); popup = null; };
function sheetBox(cls, x, y, fill) { shutBox(); const e = (popup = el("div", "wish " + cls)); fill(e); $("#game").append(e); const r = e.getBoundingClientRect(), g = $("#game").getBoundingClientRect(); e.style.left = Math.max(6 + L.lx, Math.min(g.width - r.width - 6, x - r.width / 2)) + "px"; e.style.top = Math.max(6, Math.min(g.height - r.height - 6, y)) + "px"; e.animate([{ transform: "scale(.7)", opacity: 0 }, { transform: "none", opacity: 1 }], 120); return e; }
addEventListener("pointerdown", (e) => { if (popup && !e.composedPath().includes(popup)) { const p = popup; setTimeout(() => popup === p && shutBox(), 0); } }, true);
// 札の頼みごと。相棒の手札か場の札を押した時
export function wishBox(G, c, acts) {
  const W = G.wish?.[0], [x, y] = [node(c).getBoundingClientRect().left - L.ox, node(c).getBoundingClientRect().top]; sfx("card", { rate: 1.1 });
  sheetBox("", x, y - 150 * L.u, (e) => { const d = el("div", "wc"), mk = G.mk[c] || G.tmp[c]; d.append(big(c, 58 * L.u, mk, G.p[0].id), el("div", "", `<b>${nameOf(c)}</b><p>${about(c).join("・")}</p>${mk ? `<p>札効果 ${def(mk, G.p[0].id).s}</p>` : ""}`)); e.append(d); const r = el("div", "row"); for (const [k, n] of acts) { const on = W?.c === c && W.k === k, b = el("button", "btn s" + (on ? " k" : ""), on ? "取り消す" : n); tap(b, () => { sfx("ding", { vol: 0.5 }); send({ t: "wish", k, c }); shutBox(); }); r.append(b); } e.append(r); });
}
const callBox = () => sheetBox("say", L.lx + 70 * L.u, L.me.y - 178 * L.u, (e) => CALL.forEach((s, n) => { const b = el("button", "", s); tap(b, () => { send({ t: "yell", n }); bubble(s, 0); sfx("call", { vol: 0.4 }); shutBox(); }); e.append(b); }));
// 長押しで決まるボタン。短く押した時は説明だけ
const HOLD = 620;
function press(b, ready, fire, info) {
  let t = 0, done = 0; const end = () => { clearTimeout(t); t = 0; b.classList.remove("press"); };
  b.addEventListener("pointerdown", (e) => { done = 0; end(); if (e.button > 0 || !ready()) return; b.classList.add("press"); sfx("lift", { vol: 0.6 }); t = setTimeout(() => { end(); done = 1; buzz(30); shutBox(); fire(); }, HOLD); });
  for (const k of ["pointerup", "pointercancel", "pointerleave"]) b.addEventListener(k, end); b.addEventListener("contextmenu", (e) => e.preventDefault()); tap(b, () => { if (done) done = 0; else info(); });
}
const ready = () => !!S.G && M.canUlt(S.G, 0), fireUlt = () => { sfx("lock"); send({ t: "ult" }); };
export function ultBox() {
  const G = S.G; if (!G) return; const p = G.p[0], U = M.ULT[short(p.id)], n = M.need(G, 0), ok = M.canUlt(G, 0); sfx("pick"); sheetBox("ub", L.lx + 120 * L.u, L.me.y + L.me.h - 170 * L.u, (e) => { e.append(el("b", "", "奥義 " + U.n), el("p", "", U.t), el("p", "d", `札を取った枚数でたまる ${Math.min(p.u, n)}/${n}`)); if (ok) e.append(el("p", "g", "下のボタンを長押しで打つ")); });
}
// 敵の技と、いま続いている状態の説明
export function foeSheet(G) {
  const e = V.open("", true), p = el("div", "pan"), s = el("div", "scr"), f = G.foe, F = FOE[f.id], a = G.act, line = (c, m, n, t) => { const d = el("div", "ln"), i = el("span", "dm", m); i.style.background = c; d.append(i, el("div", "", `<b>${n}</b><p>${t}</p>`)); return d; }; p.style.maxHeight = "94%"; s.style.flex = "1"; const top = el("div", "fh"); top.append(faceNode(f.id, 86, 84, 1, colOf(f.id)), el("div", "", `<h2>${nmOf(f.id)}</h2><p class="tx">命 ${f.life}/${f.max}　${F.t}</p>`)); p.append(top, el("p", "hwt", `<b>こう動く</b>${F.how}`));
  const A = M.states(G); if (A.length) { s.append(el("h3", "sec", "いまの状態")); for (const q of A) s.append(line(q.good ? MINT : M.DO[q.x]?.c || RED, q.m, `${q.side ? "敵" : q.i === undefined ? "2人" : q.i === 2 ? "相棒" : "自分"}${q.good ? " 味方の効果" : ""}`, q.t)); }
  if (a) { s.append(el("h3", "sec", "次の攻撃")); const n = a.by ? a.n : M.bite(G, M.able(G)).d; s.append(line("#ff5a6e", "攻", `命-${n}${a.was !== n ? ` <small>元は${a.was}</small>` : ""}`, a.by ? STOP_[a.by] : a.rev ? `「逆」の印の${M.KD[a.k]}を1枚取るたび+${a.per}` : `「盾」の印の${M.KD[a.k]}を1枚取るたび-${a.per}。0で技も来ない`)); if (a.x) { const D = M.DO[a.x]; s.append(line(D.c, D.m, D.n, `${trick(G, a)}${D.ok ? "<br>" + D.ok : ""}`)); } }
  s.append(el("h3", "sec", "攻撃の順番")); M.plot(f).forEach((m, i, A2) => { const now = a && (f.k - 1 + A2.length * 9) % A2.length === i, D = m.x && M.DO[m.x], d = line(now ? GOLD : "#5b4a4e", String(i + 1), `${m.n >= 14 ? "大きな攻撃" : m.n >= 9 ? "攻撃" : "軽い攻撃"}${D ? " と " + D.n : ""}${now ? '<span class="tagw">いま</span>' : ""}`, D ? ((!pal() && D.s1) || D.s).replace("#", M.amount(G, m)).replace("$", "札").replace("@", "札を出せなくなる") : "技なし"); s.append(d); }); if ((F.R || G.deep >= 8) && !G.foe.mad) s.append(el("p", "tx dim", "命が半分を切ったら本気。攻めが激しくなる"));
  if (G.day) s.append(el("h3", "sec", "今日の道連れ"), el("ul", "dls", rule(G.day))); if (G.deep) s.append(el("h3", "sec", "地獄の" + M.nth(G.deep)), el("ul", "dls", lines(G.deep)));
  const b = el("button", "btn", "とじる"); tap(b, () => { sfx("tick"); V.shut(e); }); p.append(s, b); e.append(p); sfx("pick");
}
press(q(".um"), ready, fireUlt, ultBox); tap(q(".act"), () => S.G && foeSheet(S.G)); tap(q(".cr"), () => S.G && V.kit(S.G)); tap(q(".vo"), callBox); tap(q(".ks"), oddBox); tap(q(".tm"), () => S.G && V.kit(S.G)); tap(q(".tp"), () => S.G && (give() || V.kit(S.G, 2))); tap(q(".lab"), () => S.G && V.list(S.G));
export const mateBox = q(".tp"), infoBox = q(".mi.pal");

/* ---- 放つか、こいこいか ---- */
// 2つを同じ並びで見くらべる。同じ画面を2人が見て、同じ方を選んだら決まる
export function decide(G, o) {
  const e = V.open("deci"), two = !!pal(), P = M.power(G), f = G.foe, a = G.act, left = Math.max(0, f.life - P.hit), koi = M.bite({ ...G, act: a }, true), ven = G.doku ? M.POISON : 0, tide = M.FOE[f.id].tide && (f.tide || 0) + 1 >= M.FOE[f.id].tide ? M.surge(G) : 0, back = P.kill ? 0 : Math.min(M.recoil(G), G.life - 1), d = koi.d + ven + tide, u = L.u, p = el("div", "dp" + (two ? "" : " solo")); let nod = o.say || [];
  p.put = () => { const u = L.u, base = L.hy - L.bh / 2 + 3 * u, y = L.wide ? 20 * u : L.fy1 + 2 * u, up = L.wide ? 0 : !two ? (p.low ? 38 * u : 0) : Math.min(26 * u, Math.max(0, 244 * u - base + y)); p.style.cssText = `left:${L.ox + 4 * u}px;width:${L.W - 8 * u}px;top:${y - up}px;bottom:${L.H - base}px`; }; p.put(); // up: 背の低い画面の2人旅と、奥義のボタンが下の段に来た時。少し上へ広げて数字の行を離す
  const sum = el("div", "smv" + (two && P.hit > 999 ? " big4" : "")), who = (i) => { const w = P.W[i], b = el("span", "w", `<span><b>${w.dmg}</b><small>${w.pts}文×${w.mul}</small></span>`); b.prepend(faceNode(G.p[i].id, 30 * u, 26 * u, 1, colOf(G.p[i].id))); return b; }; sum.append(who(0)); if (two) sum.append(el("em", "", "＋"), who(2)); const why = [P.sum !== P.raw && "面で×1.4", f.kabe && "壁で半分", P.full && "胴1つ分まで", f.bone && `鎧-${f.bone}`].filter(Boolean); if (why.length) sum.append(el("span", "why", why.map((s) => `<small>${s}</small>`).join(""))); sum.append(el("em", "", "＝"), el("strong", "", P.hit)); { const L2 = M.whole(G).L, ys = el("div", "ys"); for (const y of L2.slice(0, 3)) ys.append(el("span", "", y.n)); if (L2.length > 3) ys.append(el("span", "", "ほか" + (L2.length - 3))); sum.prepend(ys); } p.append(sum);
  const T = el("div", "cmp"), A = el("button", "ca" + (P.kill ? " kill" : "")), B = el("button", "cb"), num = (x, y, c) => (x === y ? `<b>${x}</b>` : `<s>${x}</s><b class="${c}">${y}</b>`), base = 1 + (G.rel.has("monme") ? 1 : 0) + (G.rel.has("keppan") ? 2 : 0), xs = M.on(G).reduce((m, i) => Math.max(m, G.p[i].ch.has("abura") ? 1 : 0), 0);
  const rowsA = [num(f.life, left, "g"), num(G.life, G.life - back, "r"), P.kill ? "—" : "配り直し", P.kill ? "—" : `×${base}`], rowsB = [num(f.life, f.life), num(G.life, Math.max(0, G.life - d), "r"), "そのまま", num("×" + G.mult, "×" + (G.mult + (f.maki ? 0 : 1) + xs), "g")];
  A.innerHTML = `<h4>${P.kill ? "とどめ" : "放つ"}</h4><p>${P.kill ? "これで勝ち" : back ? "鏡で跳ね返る" : a.x === "hane" && a.n && G.bead ? "数珠が鏡を割る" : "敵は攻撃できない"}</p>` + rowsA.map((r) => `<div>${r}</div>`).join(""); B.innerHTML = `<h4>こいこい</h4><p>${o.must ? "手札が尽きた" : a.n ? `先に敵の攻撃を受ける` : "攻撃は防いである"}</p>` + rowsB.map((r) => `<div>${r}</div>`).join(""); B.disabled = !!o.must; T.append(A, el("div", "cl2", `<h4 class="ru">${!two ? "" : o.must ? "1人が押せば決まり" : "同じ方を選んだら決まり"}</h4><p></p>${["敵の命", two ? "2人の命" : "命", "札と加点", "倍率"].map((s) => `<div>${s}</div>`).join("")}`), B); p.append(T);
  if (tide && !o.must) $("p", B).innerHTML = `<i style="background:${M.DO.mizu.c}">潮</i>大波が来る`; else if (a.n && a.x && a.x !== "hane" && !o.must) { const D = M.DO[a.x]; $("p", B).innerHTML = a.x === "oi" ? `<i style="background:${D.c}">追</i>2倍の攻撃を受ける` : ["tsuno", "sabaki", "yomu"].includes(a.x) ? "先に敵の攻撃を受ける" : `攻撃と<i style="background:${D.c}">${D.m}</i>${D.n}を受ける`; }
  const low = el("div", "lo"); if (two) { const h = el("div", "ph", "<small>相棒の手札</small>"); for (const c of G.p[2].hand) h.append(mini(c)); low.append(h); } if (M.canUlt(G, 0)) { const U = M.ULT[short(G.p[0].id)], b = el("button", "btn g ulb", `奥義 ${U.n}<small>長押しで打つ</small>`); press(b, ready, fireUlt, () => { sfx("pick"); $("small", b).textContent = U.t; b.classList.add("wide"); }); (two || why.length || P.hit > 999 ? low : sum).append(b); } if (low.children.length) { p.append(low); if (!two) { p.low = 1; p.put(); } }
  const mark = (say) => { nod = say; for (const [b, v] of [[A, "loose"], [B, "hold"]]) { $(".vs", b)?.remove(); const w = el("div", "vs"); say.forEach((s, i) => s === v && w.append(el("i", i ? "b" : "a", two ? (i ? "相棒" : "自分") : "決定"))); if (w.children.length) b.append(w); b.classList.toggle("on", say[0] === v); } };
  tap(A, () => { sfx("lift"); send({ t: "say", v: "loose" }); }); tap(B, () => { sfx("lift"); send({ t: "say", v: "hold" }); }); mark(nod); e.append(p); p.animate([{ transform: "translateY(16%)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 150, easing: "ease-out" }); return { nod: mark, el: e, deci: 1 };
}
// 放つ。2人の力を並べてから、合わせて1つの数字にする
export async function together(G, o, nap) {
  const e = el("div", "tally co"), W = o.W, u = L.u, who = [0, 2].filter((i) => W[i ? 1 : 0]), ys = el("div", "ys"), D = el("div", "du"); for (const y of o.L) ys.append(el("span", "", `${y.n} ${y.pts}文`)); e.append(el("h4", "", who.length > 1 ? "2人で放つ" : "放つ"), ys, D); let most = 0;
  for (const i of who) { const w = W[i ? 1 : 0], r = el("div", "dr" + (i ? " pal" : "")), ad = el("div", "ad"); r.append(faceNode(G.p[i].id, 46 * u, 42 * u, 1, colOf(G.p[i].id)), el("div", "dnv", `<b>${w.pts}文 × ${w.mul}</b><strong>${w.dmg}</strong>`), ad); const X = [...w.plus.map(([, v, k]) => [k, sign(v) + "文"]), ...w.xs.slice(1).map(([, v, k]) => [k, "倍率+" + v])].filter((x) => x[0]); most = Math.max(most, X.length); X.slice(0, 7).forEach(([k, v], n) => { const t = el("div", "it" + (/倍/.test(v) ? " x" : /^-/.test(v) ? " bad" : "")); t.append(emblem(k, CHARM[k] ? lvOf(G.p[i], k) : 0), el("em", "", v)); t.style.animationDelay = 120 + n * 45 + "ms"; ad.append(t); }); if (X.length > 7) ad.append(el("div", "it", `ほか${X.length - 7}`)); D.append(r); }
  const t = el("div", "tt"); e.append(t); $("#pops").append(e); e.animate([{ transform: "translateY(-50%) scaleY(0)" }, { transform: "translateY(-50%) scaleY(1)" }], { duration: 130 }); sfx("agari"); await nap(380 + Math.min(7, most) * 45);
  t.innerHTML = `${o.sum !== o.raw ? `<small>般若の面 ×1.4</small>` : ""}${o.half ? "<small>壁で半分</small>" : ""}${o.full ? "<small>胴1つ分まで</small>" : ""}${o.bone ? `<small>鎧-${o.bone}</small>` : ""}<b>${o.d}</b>`; $("b", t).animate([{ transform: "scale(2.6)", opacity: 0 }, { transform: "scale(.92)", opacity: 1, offset: 0.6 }, { transform: "none" }], { duration: 200 }); sfx("smash", { vol: 0.8 });
  return () => e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150 }).onfinish = () => e.remove();
}
// 奥義の帯。名前と、起きることの1行
export async function ultBand(G, i, id) { const U = M.ULT[id]; sfx("kiwami"); band("ult t3 uw", i, `<i></i><b>${letters(U.n)}</b><small>${U.t}</small>`, [...U.n].length, 900); await wait(620); }

/* ---- 共用の台へ渡す口 ---- */
export const hooks = (o) => {
  send = o.send; give = o.give; shown = {}; openMap = o.map;
  return { layout, place, labels, scene, heart, life: lifeBar, ofudas: relics, busy: () => true, how: HOWTO, get map() { return openMap(); }, quit: o.quit, send, who: (id) => YOKAI[id] && { ...YOKAI[id], yell: [""] }, rank: () => o.rank(), panel: () => box, seated([a, b, c], hue) { hues = [hue(a), hue(b), c && c !== a ? hue(c) : MINT]; shown = {}; q(".cl b").innerHTML = nmOf(b) + (S.G?.deep ? badge(S.G.deep) : ""); q(".pl b").textContent = c ? "2人の命" : "命"; box.style.setProperty("--fc", mix(hues[1], 0.8)); layout(); } };
};
export function dress(on) { $("#game").classList.toggle("co", on); box.hidden = !on; shutBox(); if (!on) { $("#game").style.left = $("#bMenu").style.right = ""; easels(null); for (const c of C) c.width = 0; for (const k of ["#feed", "#near", "#tip", "#bCharm", "#bList", "#bLog", ".calls.foe", ".calls.me", ".bits.foe", ".bits.me"]) $(k).style.cssText = ""; } }
export const refresh = (G) => { relics(G); odds(G); chips(G); marks(G); };
export const HOWTO = [["目的", "地図を下から登る。いちばん上で待つのが「層の主」。宵の横丁、三途の川、閻魔の庁の3つの層を越えれば勝ち。命は2人で1つ"], ["層を越える", "主を討てば命の上限+15で全快。お守りも秘宝も札効果もそのまま次の層へ"], ["1つの番", "2人が手札を1枚ずつ出す。順番は自由。1人の時は2枚出す"], ["役と放つ力", "取った札は2人の分。役ができたら2人とも放てる。力は「文×倍率」。2人の分を足した数だけ敵の命が減る"], ["敵の攻撃", "2人が出し終えて役がなければ来る。「盾」の印の札を取るたび弱まる。0まで減らせば技も来ない"], ["放つ", "敵の命を減らす。その番の攻撃は来ない。取った札は流れて配り直し。倍率は元に戻る"], ["こいこい", "取った札を残して続ける。倍率+1。その代わり敵の攻撃を受ける。次からの攻撃も強くなる"], ["敵の技", "攻撃といっしょに来る。狙われた札には印が付く。敵を押せば技の説明"], ["妖怪", "全24体。はじめて会った時に技と「こう動く」を紹介。戦いの間は敵を押せば読める。会った妖怪はロビーの「妖怪帳」に残る"], ["地獄の丁目", "勝つたび次の丁目が開く。1丁ごとに変化が1つ重なる。部屋を作った人がロビーで選ぶ"], ["頼みごと", "相棒の札を押せば「出して」「ちょうだい」。場の札を長押しで「取って」"], ["渡す", "手札を選んで相棒の絵を押す。1局に1回"], ["奥義", "リーダーごとに1つ。札を取るたびたまる。いっぱいになったら好きな時に長押しで打てる"], ["秘宝", "強敵と宝箱の宝。2人で1つ。旅の終わりまで効く"], ["変わり札", "月も役もない特別な札。手札から出したら1つ効いて消える。旅の始めに「天狗札」が1枚。敵の混ぜた札はその戦いだけ"], ["出来事", "地図の「怪しい気配」。2人で決めるものと1人ずつ選ぶものがある。リーダーによって専用の答えも出る"], ["命の回復", "敵に勝つたび命+6。層の主を討てば全快。ほかに焚き火、出来事、お守り、秘宝でも戻る。地獄の3丁目から敵に勝った時の回復は半分"], ["焚き火", "命を戻すか、お守りを鍛えるか。層の主の手前には必ずある"], ["流れ", "役なしで手札が尽きたら配り直し。次の局は倍率+1から"], ["続き", "地図に戻るたび記録。やめてもロビーの「続きから」で再開"]];
export { HOME, fee, rank, facing, clan };
