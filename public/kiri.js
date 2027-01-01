// 道連れの新しい戦い(試し)の画面。1人用、このスマホの中だけで進む。決まりは kiri-core.js
import { HIKARI, KIND, fresh as blank, month, nameOf } from "./oni-core.js";
import * as K from "./kiri-core.js";
import { summon } from "./yokai.js";
import { YOKAI } from "./michi-gear.js";
import { CAST } from "./cast.js";
import { aimOf, faceNode } from "./leaders.js";
import { GOLD, INK, RED, dress as ink, halftone } from "./punk.js";
import { scenic } from "./oni-stage.js";
import { $, L, S, awake, banner, big, bolt, burst, can, clear, deckAt, easels, el, every, flash, line, make, men, mix, node, ofu, place, pop, put, rays, ring, root, seat, seatMen, shake, size, slash, spot, styled, under, wait, warm } from "./oni-table.js";
import { closer } from "./oni-assist.js";
import { bar, buzz, guide, look, tip } from "./oni-play.js";
import { crush, koiban, land, petals } from "./oni-fx.js";
import * as V from "./oni-sheets.js";
import * as C3 from "./cut.js";
import { CHARM } from "./oni-core.js";
import { heat, music, pack, sfx, wake } from "./sound.js";

const HOW = [[8, 7, "赤い数字は敵の狙い", "同じ月の手札で取れば数字が敵に返る。残せば自分が痛い"], [28, 0, "取るたび敵を斬る", "1番に手札2枚。山札も1枚ずつめくれる。続けて取るほど深く斬れる"], [1, 0, "短冊はお札にもなる", "取れない赤い数字の札に重ねて封じる"], [32, 0, "役ができたら放つか こいこい", "放てば敵ぜんぶを斬る。こいこいで倍率+1。敵の狙いも激しくなる"]];
const HUE = ["#ff9a2a", "#3fd0ff", "#c6f02a"], WHERE = ["yoko", "sanzu", "torii", "goku"], LEADERS = Object.keys(CAST), GAP = 620; // HUE: 敵ごとの線の色
const store = (v) => { try { return v === undefined ? JSON.parse(localStorage.getItem("sanzu-kiri")) : localStorage.setItem("sanzu-kiri", JSON.stringify(v)); } catch { return null; } };
const mem = { id: "oni", seen: 0, win: 0, ...store() }, keep = () => store(mem); if (!CAST[mem.id]) mem.id = "oni";
root.append(Object.assign(el("link"), { rel: "stylesheet", href: "kiri.css" }));
const box = el("div"); box.id = "kr"; $("#game").insertBefore(box, $("#feed"));
box.innerHTML = `<svg></svg><div class="fs3"></div><canvas class="cm"></canvas><div class="kp"><b>命</b><div class="hb"><i></i><u></u></div><em></em></div><div class="kd"></div><button class="kc" aria-label="持っているお守り"></button><button class="ku" aria-label="奥義"></button><button class="lab" aria-label="役の一覧"></button>`;
const q = (s) => $(s, box), svg = q("svg"), foesAt = q(".fs3"), tap = (e, f) => (e.addEventListener("click", (v) => { v.stopPropagation(); f(v); }), e);
let G = null, run = null, B = null, stat = null, frames = [], fly = null, tut = 0; // B: 台の道具に渡す形、fly: 出したばかりの札

/* ---- 置き場 ---- */
const inset = (k) => parseFloat(getComputedStyle($("#app")).getPropertyValue(k)) || 0, at = (e, x, y, w, h) => (e.style.cssText = `left:${x}px;top:${y}px;${w ? `width:${w}px;` : ""}${h ? `height:${h}px` : ""}`);
function layout() {
  const iw = innerWidth, ih = innerHeight, on = iw > ih * 1.5 && ih <= 520, game = $("#game"); L.wide = on; L.lx = 0; L.lw = L.W;
  if (on) { const a = Math.max(8, inset("--sl")), b = inset("--sr") + 29, u = Math.min(ih / 372, (iw - a - b) / 716), W = 352 * u, ox = iw - b - W; Object.assign(L, { u, W, ox, bw: 56 * u, bh: 89.6 * u, lw: Math.min(ox - a - 10 * u, 440 * u) }); L.lx = -10 * u - L.lw; $("#bMenu").style.right = "-29px"; game.getRootNode().host.style.setProperty("--u", u + "px"); game.style.width = W + "px"; game.style.left = ox + W / 2 + "px"; if (B && node(0) && Math.abs(parseFloat(node(0).style.width) - L.bw) > 0.5) make({}, {}, run.id); } else { $("#bMenu").style.right = ""; game.style.left = ""; }
  const { u, W, H, lx, lw, wide } = L, sp = wide ? 0 : Math.max(0, H - 634 * u); L.hy = H - 6 * u - L.bh / 2 - Math.min(16 * u, sp * 0.1); const top = L.hy - L.bh / 2, ph = 62 * u, py = wide ? H - 8 * u - ph : top - 25 * u - ph - sp * 0.05, cy = (wide ? top - 10 * u : py) - 37 * u - sp * 0.02;
  L.ny = cy - 31 * u - sp * 0.02; L.fy1 = L.ny - 7 * u; const fh = Math.min((L.fy1 - (wide ? 8 * u : 190 * u) - 7 * u) / 2, 92 * u, ((W - 37 * u) / 6) * 1.6); L.fy0 = L.fy1 - fh * 2 - 7 * u; L.fw = fh / 1.6; L.fh = fh; L.fs = L.fw / L.bw; L.cs = 0.36; L.foe = { y: 0, h: wide ? py - 10 * u : L.fy0 - 12 * u }; L.me = { y: py, h: ph }; L.hh = { x: 0, y: -99, w: 1 };
  const Z = Math.min(1.7, devicePixelRatio || 1), C = [q(".cm")], cv = (c, w, h, fit) => { c.style.width = w + "px"; c.style.height = h + "px"; c.width = w * Z; c.height = h * Z; c.z = Z; c.fit = fit; };
  const n = frames.length, t0 = (wide ? 6 : 20) * u, w = lw / n, fhh = L.foe.h - t0; foesAt.style.cssText = `left:${lx}px;top:0;width:${lw}px;height:${L.foe.h}px;overflow:hidden`; frames.forEach((f, i) => { at(f, i * w, t0, w, fhh); const h = fhh - 24 * u, c = $("canvas", f), W2 = Math.min(w * 1.55, lw); cv(c, W2, h, { x: W2 / 2, y: h - 2 * u, s: Math.min((h - 4 * u) / 415, W2 / (n > 1 ? 462 : 560)) }); c.style.left = (w - W2) / 2 + "px"; C.push(c); });
  const bw = 74 * u, bh = ph + 2 * u, [ax, ay, z] = aimOf(run.id), k = (bh / 176) * z; at(C[0], lx, py - 2 * u); cv(C[0], bw, bh, { x: bw / 2 - ax * k, y: bh * 0.46 - ay * k, s: k }); easels(C);
  const x = lx + bw + 2 * u, uw = 92 * u; at(q(".kp"), x, py + 1 * u, lw - bw - 10 * u, 22 * u); at(q(".ku"), lx + lw - uw - 5 * u, py + 24 * u, uw, 36 * u); at(q(".kd"), x, py + 27 * u); q(".kd").style.height = 22 * u + "px"; q(".kc").style.cssText = `left:${lx + 3 * u}px;top:${py + ph - 27 * u}px;height:${27 * u}px`; svg.setAttribute("width", W); svg.setAttribute("height", H);
  let gx = 4 * u; const g = {}; for (const [b, w] of [[8, 66], [4, 84], [2, 94], [1, 108]]) { g[b] = [gx, cy, w * u - 2 * u, 34 * u]; gx += w * u; } L.g = [g, { 8: [0, -99, 9, 9], 4: [0, -99, 9, 9], 2: [0, -99, 9, 9], 1: [0, -99, 9, 9] }];
  for (const e of [$("#near"), $("#tip")]) at(e, 5 * u, L.ny, W - 10 * u, 29 * u); $("#bMenu").hidden = false; bgNow(); if (G) { deciding?.(); setTimeout(lines, 260); }
}
const bgNow = () => { const c = $("#bg"), g = c.getContext("2d"), z = c.width / innerWidth; g.setTransform(z, 0, 0, z, 0, 0); scene(g, innerWidth, innerHeight); };
function scene(g, W, H) {
  scenic(g, B?.ground || "yoko", W, H); if (L.fy0 === undefined) return; const { u, ox, wide } = L, k = g.createLinearGradient(0, 0, 0, H); [[0, 0.42], [(L.foe.h * 0.4) / H, 0.1], [(L.foe.h - 10 * u) / H, 0.35], [(wide ? L.foe.h : L.fy0) / H, 0.72], [1, 0.88]].forEach(([p, a]) => k.addColorStop(Math.min(1, p), `rgba(9,3,9,${a})`)); g.fillStyle = k; g.fillRect(0, 0, W, H);
  const hue = CAST[run.id].col, y0 = wide ? -4 : L.foe.h + 2 * u, y1 = wide ? H + 4 : L.fy1 + 4 * u, a = ox + (wide ? 2 : 10) * u, b = wide ? W + 9 : ox + L.W - 10 * u, c = ox - 13 * u, d = wide ? W + 9 : ox + L.W + 13 * u; g.save(); g.beginPath(); g.moveTo(a, y0); g.lineTo(b, y0); g.lineTo(d, y1); g.lineTo(c, y1); g.closePath(); g.fillStyle = "#140a0e"; g.fill(); g.clip(); g.globalAlpha = 0.5; g.drawImage(halftone(mix("#b01030", 0.4), 10), ox - 40, y0, Math.max(L.W + 80, 480 * u), Math.max(L.W + 80, 480 * u)); g.restore(); g.fillStyle = RED; if (wide) { g.beginPath(); g.moveTo(a - 4 * u, 0); g.lineTo(a, 0); g.lineTo(c, H); g.lineTo(c - 4 * u, H); g.fill(); } else g.fillRect(a, y0 - 3 * u, b - a, 3.5 * u);
  const p0 = L.me.y - 1 * u, p1 = L.me.y + L.me.h + 3 * u, R = wide ? ox - 15 * u : W; g.save(); g.beginPath(); g.rect(0, p0, R, p1 - p0); g.clip(); g.fillStyle = mix(hue, 0.36); g.fillRect(0, p0, R, p1 - p0); g.globalAlpha = 0.4; g.drawImage(halftone(mix(hue, 0.16), 11), 0, p0, 480 * u, 480 * u); g.restore(); g.fillStyle = INK; g.fillRect(0, p0 - 3 * u, R, 3 * u);
}
const foeAt = (i) => { const f = frames[i]; if (!f) return [L.ox + L.W / 2, L.foe.h / 2]; return [L.ox + L.lx + parseFloat(f.style.left) + parseFloat(f.style.width) / 2, parseFloat(f.style.top) + parseFloat(f.style.height) * 0.46]; }, meAt = () => { const r = q(".kp").getBoundingClientRect(); return [r.left + 70 * L.u, r.top + r.height / 2]; };
S.co = { how: [...HOW.map((h) => h.slice(2)), ["斬る相手", "敵を押して選ぶ。赤い数字を取った時はその持ち主に当たる"], ["奥義 総取り", `札を${K.C.ult}枚取るたび1回。長押しで赤い数字の札をぜんぶ横取り`], ["勝ったあと", `命+${K.C.rest}とお守り1つ`]], quit: () => location.reload(), layout: () => run && frames.length && layout(), labels, scene, heart: (i) => (i ? foeAt(i - 1) : meAt()), life() {}, ofudas() {}, busy: () => true, panel: () => box, who: (id) => YOKAI[id] && { ...YOKAI[id], yell: [""] }, seated() {}, place(_, ms) { const [x, y] = deckAt(); for (const c of G.out) put(c, x, y, 0.01, 0, 0, false, ms); } };
function labels() { const e = q(".lab"); e.textContent = ""; for (const [b, n] of [[8, "光"], [4, "タネ"], [2, "短冊"], [1, "カス"]]) { const [x, y] = L.g[0][b], c = G.cap.filter((k) => KIND[k] === b).length, s = el("span", c ? "go" : "", [...n].join("<br>") + `<b${c > 9 ? " class=w" : ""}>${c}</b>`); s.style.cssText = `left:${x}px;top:${y + (b === 8 ? 5 : 0) * L.u}px;width:${16 * L.u}px;pointer-events:auto`; e.append(s); } }

/* ---- 数字と印 ---- */
const sync = () => Object.assign(B, { field: G.field, deck: G.deck, seen: K.sees(G), mult: G.mult }, Object.assign(B.p[0], { hand: G.hand.filter((c) => c !== fly), cap: G.cap, life: G.life }) && {});
const lay = (now) => { sync(); place(B, now); for (const e of root.querySelectorAll(".k .next")) e.remove(); const c = G.deck[0]; if (c !== undefined) node(c).append(el("span", "next", "次の札")); };
function roll(e, v, tail = "") { const from = +(e.dataset.v ?? v); e.dataset.v = v; const put = (n) => (e.innerHTML = n + tail); if (from === v) return put(v); const t0 = performance.now(), f = (t) => { if (+e.dataset.v !== v) return; const k = Math.min(1, (t - t0) / 320); put(Math.round(from + (v - from) * k)); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); e.animate([{ transform: "scale(1.5)" }, { transform: "none" }], 300); }
const ghost = (e, v, d, max) => { const n = Math.min(v, Math.max(0, d)), g = $("u", e); g.style.left = ((v - n) / max) * 100 + "%"; g.style.width = (n / max) * 100 + "%"; };
// see: いま選んでいる札で減る分
function hud(see) {
  const due = see ? see.due : K.due(G), kp = q(".kp"); frames.forEach((f, i) => { const o = G.foes[i]; $("i", f).style.width = (o.life / o.max) * 100 + "%"; roll($("em", f), o.life); ghost(f, o.life, see?.H[i] || 0, o.max); f.classList.toggle("aimed", K.alive(G).length > 1 && K.mark(G)?.i === i && !!ctl.ok); });
  $("i", kp).style.width = (G.life / G.max) * 100 + "%"; roll($("em", kp), G.life, `<small>/${G.max}</small>`); ghost(kp, G.life, due, G.max); kp.classList.toggle("low", G.life <= G.max * 0.3); if (men[0]) men[0].low = G.life <= G.max * 0.3 ? 1 : 0;
  const h = `<div class="kl">${Array.from({ length: K.C.plays }, (_, i) => `<s${i < G.left ? "" : ' class="no"'}></s>`).join("")}</div>` + (Object.keys(G.aim).length || due ? `<span class="due${due ? "" : " zero"}">${due ? `残せば <b>-${due}</b>` : "ぜんぶ防いだ"}</span>` : "") + (G.mult > 1 ? `<span class="mul">倍率 <b>×${G.mult}</b></span>` : ""), kd = q(".kd"); if (kd.innerHTML !== h) kd.innerHTML = h;
  const ku = q(".ku"), ok = G.u >= K.C.ult, u = `<i style="width:${(G.u / K.C.ult) * 100}%"></i><span>総取り<small>${ok ? "長押しで奥義" : `奥義 あと${K.C.ult - G.u}枚`}</small></span>`; if (ku.innerHTML !== u) ku.innerHTML = u; if (ok && !ku.classList.contains("ok")) { sfx("reveal", { vol: 0.6 }); ku.animate([{ transform: "scale(1.2)" }, { transform: "none" }], 260); } ku.classList.toggle("ok", ok);
  labels(); bar(B); heat(G.koi ? 1 : G.life <= G.max * 0.25 ? 0.6 : 0); $("#game").classList.toggle("burn", G.koi > 0);
}
// 狙われた札の数字と、敵からの線
function marks(anim) { for (const c of every()) { const n = node(c), a = G.aim[c]; n.classList.toggle("hot", !!a); let b = $(".hn", n); if (!a) { b?.remove(); continue; } n.style.setProperty("--tc", HUE[a.f]); const s = K.ache(G, a.v); if (!b) { b = el("div", "hn", "<b></b>"); n.append(b); if (anim) b.animate([{ transform: "scale(3)", opacity: 0 }, { transform: "none", opacity: 1 }], 200); } $("b", b).textContent = s; b.classList.toggle("big", s > 11); } lines(); }
function lines() { if (!G) return; svg.textContent = ""; for (const k in G.aim) { if (!G.field.includes(+k)) continue; const i = G.aim[k].f, [x0, y0] = foeAt(i), [x1, y1] = spot(+k), a = x0 - L.ox, b = x1 - L.ox, t = y1 - L.fh / 2, p = document.createElementNS("http://www.w3.org/2000/svg", "path"), s = L.foe.h - 4 * L.u; p.setAttribute("d", L.wide ? `M${a} ${y0}Q${(a + b) / 2} ${Math.min(y0, t) - 10 * L.u} ${b} ${t}` : `M${a} ${s}Q${a} ${(s + t) / 2} ${b} ${t}`); p.setAttribute("stroke", HUE[i]); svg.append(p); } }

/* ---- 手札を選ぶ。押すと上がり、もう一度か場の札で決まる。短冊は印の札を押して封じる ---- */
const ctl = { ok: null, sel: null, drag: null, pick: null, hold: 0 };
const ready = () => !!ctl.ok && K.canUlt(G);
function see(c, f, seal) { const Z = K.clone(G, true), H = G.foes.map(() => 0); Z.deck = []; const g = K.play(Z, c, f, seal); let a = g.next(); while (!a.done) { if (a.value.t === "harm") H[a.value.f] += a.value.n; a = g.next(); } return { H, due: Z.over ? 0 : K.due(Z) }; }
function draw() {
  clear(); for (const c of every()) node(c).classList.remove("fu"); if (ctl.pick) { const { c, O } = ctl.pick, A = O.flat(); for (const f of G.field) node(f).classList.add(A.includes(f) ? "aim" : "dim"); return void tip(`<span>${nameOf(c)}</span><span class="w">どっちを取る?</span>`); } if (!ctl.ok) return;
  const H = B.p[0].hand, { sel } = ctl; for (const c of H) { const n = node(c), o = K.options(G, c); n.classList.add("hand"); can(c, o.length > 0); if (sel === null || sel === c) { const t = tags(c, o, sel === c ? 2 : 1); if (t) n.append(t); } if (sel !== null && sel !== c) n.classList.add("dim"); } B.sel = sel; place(B); if (sel === null) { hud(); return void tip(""); }
  const o = K.options(G, sel), s = K.canSeal(G, sel); for (const c of G.field) node(c).classList.add("dim"); for (const c of o.flat()) { node(c).classList.remove("dim"); node(c).classList.add("aim"); } if (s) for (const c of Object.keys(G.aim).map(Number)) if (!o.flat().includes(c)) { node(c).classList.remove("dim"); node(c).classList.add("fu"); }
  const one = o.length < 2, v = see(sel, o[0]?.[0] ?? null), back = o[0]?.filter((c) => G.aim[c]).reduce((a, c) => a + G.aim[c].v * (G.ch.has("kaeri") ? 2 : 1), 0) || 0; hud(one && o.length ? v : null);
  tip(!o.length ? `<span>${nameOf(sel)}</span><span class="d">もう一度で場へ</span>${s ? '<span class="m" style="--c:#7a3df0">狙いを封じる</span>' : ""}` : `<span>${!one ? "どっちを取る?" : o[0].length > 1 ? "ぜんぶ取れる" : nameOf(o[0][0]) + "を取る"}</span>` + (one ? `<span class="w">敵に ${v.H.reduce((a, b) => a + b, 0)}</span>${back ? `<span class="d">狙い${back}を返す</span>` : ""}` : "") + (s && !back ? '<span class="m" style="--c:#7a3df0">狙いを封じる</span>' : ""));
}
const tags = (c, o, max) => { if (!o.length) return null; const A = o.map((g) => closer(B, 0, [c, ...g])).sort((a, b) => (b[0]?.v || 0) - (a[0]?.v || 0))[0], e = el("div", "tg"); for (const x of A.slice(0, max)) if (x.done || x.left <= 2) e.append(el("span", x.done ? "d" : x.left === 1 ? "w" : "", x.done ? x.n + "!" : x.n)); return e.children.length ? e : null; };
function off() { clearTimeout(ctl.hold); ctl.ok = ctl.drag = null; ctl.sel = B.sel = null; clear(); for (const c of every()) node(c).classList.remove("fu"); tip(""); hud(); }
function fin(c, f, seal) { const ok = ctl.ok; off(); guide(""); fly = c; sync(); place(B); const t = f !== null ? spot(f) : null; put(c, t ? t[0] - L.ox + 5 * L.u : L.W * 0.5, t ? t[1] + 7 * L.u : L.fy1, L.fs * 1.12, 6, 45, true, 140); sfx("card", { vol: 0.6 }); ok({ c, f, seal }); }
function choose(c, f) { const o = K.options(G, c); if (f !== null && f !== undefined) { if (o.some((g) => g.includes(f))) return fin(c, f); if (K.canSeal(G, c) && G.aim[f]) return fin(c, f, true); return void sfx("no"); } if (o.length > 1) return void sfx("no"); fin(c, o[0]?.[0] ?? null); }
const ask = () => new Promise((ok) => { ctl.ok = ok; draw(); });
const askPick = (p) => new Promise((ok) => { ctl.pick = { ...p, ok }; draw(); });
const inside = (e) => { const t = e.composedPath()[0]; return G && !$("#game").hidden && !t.closest?.("button,.kq,.ov"); }, cardAt = (e) => { const n = e.composedPath()[0].closest?.(".k"); return n ? +n.dataset.c : under(e.clientX, e.clientY); };
$("#game").addEventListener("pointerdown", (e) => { if (!inside(e) || e.button > 0 || !e.isPrimary) return; clearTimeout(ctl.hold); const c = cardAt(e), own = ctl.ok && c !== null && G.hand.includes(c); ctl.drag = { c, own, x: e.clientX, y: e.clientY, was: ctl.sel === c, on: false }; if (own && ctl.sel !== c) { ctl.sel = c; sfx("card", { rate: 1.1 }); draw(); } if (c !== null && !G.deck.slice(1).includes(c)) ctl.hold = setTimeout(() => { if (ctl.drag && !ctl.drag.on) { ctl.drag = null; look(c); } }, 480); });
addEventListener("pointermove", (e) => { const d = ctl.drag; if (!d || !e.isPrimary || (!d.on && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 12)) return; clearTimeout(ctl.hold); d.on = true; if (d.own) put(d.c, e.clientX - L.ox, e.clientY - 30 * L.u, 1.1, 0, 60, true, 0); });
addEventListener("pointercancel", () => { clearTimeout(ctl.hold); if (ctl.drag) { ctl.drag = null; if (ctl.ok) draw(); } });
addEventListener("pointerup", (e) => {
  clearTimeout(ctl.hold); const d = ctl.drag; if (!d || !e.isPrimary) return; ctl.drag = null; if (!G) return; if (ctl.pick) { const c = cardAt(e), p = ctl.pick, g = p.O.find((x) => x.includes(c)); if (g) { ctl.pick = null; clear(); tip(""); p.ok(c); } return; } if (!ctl.ok) return;
  if (d.own) { if (!d.on) return void (d.was && choose(d.c)); if (e.clientY > L.me.y && !L.wide) return draw(); if (L.wide && e.clientY > L.hy - L.bh * 0.7) return draw(); let f = null, m = L.fw * 0.95; for (const c of G.field) { const [x, y] = spot(c), k = Math.hypot(x - e.clientX, y - e.clientY); if (k < m) { m = k; f = c; } } const o = K.options(G, d.c), hit = f !== null && (o.some((g) => g.includes(f)) || (K.canSeal(G, d.c) && G.aim[f])); if (hit) return choose(d.c, f); if (o.length > 1) { sfx("no"); return draw(); } return choose(d.c); }
  if (d.on) return; const c = d.c, { sel } = ctl; if (c !== null && G.field.includes(c)) { if (sel !== null && (K.options(G, sel).some((g) => g.includes(c)) || (K.canSeal(G, sel) && G.aim[c]))) return choose(sel, c); const H = G.hand.filter((h) => month(h) === month(c)); ctl.sel = H[0] ?? null; if (H.length) sfx("card", { rate: 1.1 }); return draw(); } if (sel !== null) { ctl.sel = null; draw(); }
});
// 奥義。長押しで打つ。短く押した時は説明
{ let t = 0, done = 0; const b = q(".ku"), end = () => { clearTimeout(t); b.classList.remove("press"); }; b.addEventListener("pointerdown", () => { done = 0; end(); if (!ready()) return; b.classList.add("press"); sfx("lift", { vol: 0.6 }); t = setTimeout(() => { end(); done = 1; if (!ready()) return; buzz(30); const ok = ctl.ok; off(); guide(""); ok({ ult: 1 }); }, GAP); }); for (const k of ["pointerup", "pointercancel", "pointerleave"]) b.addEventListener(k, end); b.addEventListener("contextmenu", (e) => e.preventDefault()); tap(b, () => { if (done || !G) return void (done = 0); sfx("pick"); note("奥義 総取り", `<p class="tx">赤い数字の札をぜんぶ横取り。数字もぜんぶ敵に返る</p><p class="tx dim">札を${K.C.ult}枚取るたび1回打てる。いま${G.u}枚</p>`); }); }
$("#near").onclick = q(".lab").onclick = () => { if (!G) return; V.list(B); for (const e of V.over.querySelectorAll(".pan>.seg,.pan>.tx")) e.remove(); }; tap(q(".kc"), () => G && bagSheet());

/* ---- 重ねる小さな板 ---- */
function note(h, html, more) { const e = V.open("", true), p = el("div", "pan"), b = el("button", "btn", "とじる"); p.style.maxHeight = "94%"; p.append(el("h2", "", h)); if (typeof html === "string") p.append(el("div", "scr", html)); else p.append(html); more && p.append(more); tap(b, () => { sfx("tick"); V.shut(e); }); p.append(b); e.append(p); return e; }
const row = (k) => { const d = el("div", "ln"); d.append(ofu(k, "span"), el("div", "", `<b>${CHARM[k].n}</b><p>${K.AMU[k]}</p>`)); return d; };
function bagSheet() { const s = el("div", "scr"); s.append(...[...G.ch].map(row)); sfx("pick"); note("持っているお守り", s); }

/* ---- 出来事を見せる ---- */
const nap = (ms) => wait(ms); 
const KS = { 1: "play", 2: "take2", 4: "take4", 8: "take8" };
async function show(e) {
  const t = e.t, u = L.u;
  if (t === "turn") { G.left = K.C.plays; fly = null; for (const c of e.got) { const [x, y] = deckAt(); put(c, x, y, L.fs, 0, 21, false, 0); } lay(); if (e.got.length) sfx("deal"); marks(); hud(); await nap(e.got.length > 3 ? 420 : 240); return; }
  if (t === "aim") { const A = { ...G.aim }, by = {}; for (const c in A) (by[A[c].f] ||= []).push(+c); for (const i in by) { men[+i + 1]?.act("cast"); const [x, y] = foeAt(+i); sfx("lift", { rate: 0.8 + i * 0.1 }); await Promise.all(by[i].map((c) => bolt(x, y, ...spot(c), HUE[i], 0.2))); G.aim = Object.fromEntries(Object.entries(A).filter(([, a]) => a.f <= +i)); marks(true); for (const c of by[i]) { const [a, b] = spot(c); ring(a, b, HUE[i], 46, 7); } await nap(70); } G.aim = A; marks(); hud(); const [x, y] = meAt(); sfx("ding", { vol: 0.45 }); ring(x, y, GOLD, 40, 6); return; }
  if (t === "play") { fly = e.c; sync(); await nap(90); return; }
  if (t === "draw") { const [x, y] = deckAt(); node(e.c).querySelector(".next")?.remove(); put(e.c, x + 6 * u, y - 14 * u, L.fs * 1.2, 0, 44, true); sfx("flip"); await nap(230); return; }
  if (t === "lay") { fly = null; seat(e.c); lay(); marks(); hud(); sfx("put", { vol: 0.8 }); return nap(190); }
  if (t === "take") return take(e); if (t === "harm") return harm(e); if (t === "slay") return slay(e);
  if (t === "seal") { const [x, y] = spot(e.to), c = "#b98aff"; put(e.c, x - L.ox, y, L.fs * 1.12, 0, 45, true, 120); await nap(130); sfx("lock"); sfx("block", { vol: 0.5 }); shake(0.4); ring(x, y, c, 90, 14); burst(x, y, [c, "#fff", "#7a3df0"], 18, 300, "shard"); pop(x, y - 20 * u, `封<small>数字が消えた</small>`, { size: 46, col: "#d9c0ff", ms: 1000 }); fly = null; marks(); await nap(240); lay(); hud(); return nap(120); }
  if (t === "heal") { const [x, y] = meAt(); sfx("heal", { vol: 0.7 }); ring(x, y, "#5fe08a", 60, 8); pop(x + 70 * u, y - 12 * u, `<small>${CHARM[e.by].n}</small>+${e.n}`, { size: 28, col: "#7dff9e" }); hud(); return nap(140); }
  if (t === "mix") { sfx("deal"); pop(deckAt()[0] + L.ox + 40 * u, L.fy0, "山札をまぜ直した", { size: 18, ms: 1100 }); return; }
  if (t === "safe") { const [x, y] = meAt(); if (G.turn > 0) { sfx("block"); ring(x, y, "#7dffb0", 90, 10); pop(x + 50 * u, y - 24 * u, "無傷", { size: 32, col: "#7dffb0" }); await nap(260); } return; }
  if (t === "hit") { const [x0, y0] = foeAt(e.f), [x, y] = meAt(), heavy = e.d > 11; men[e.f + 1]?.act(heavy ? "ult" : "atk"); sfx(heavy ? "rage" : "swing"); for (const c of e.L) { $(".hn", node(c))?.remove(); node(c).classList.remove("hot"); put(c, x0 - L.ox, y0, 0.5, -12, 50, true, 260); } svg.textContent = ""; await nap(heavy ? 300 : 170); await Promise.all(e.L.map(() => bolt(x0, y0, x + Math.random() * 60 * u, y, RED, 0.16))); slash(x + 40 * u, y, -0.25, 200, "#fff", 16); men[0]?.act("hurt"); pop(x + 70 * u, y - 18 * u, `<small>${YOKAI[G.foes[e.f].id].name}</small>-${e.d}`, { size: 34 + Math.min(26, e.d), col: "#ff8a9a" }); burst(x + 40 * u, y, [RED, "#fff", "#000"], 12 + e.d, 300 + e.d * 8); shake(0.5 + e.d * 0.05); flash(RED, 0.18 + e.d * 0.01); sfx(heavy ? "smash" : "hurt"); buzz(20 + e.d * 2); hud(); await nap(300); lay(); marks(); return; }
  if (t === "ult") { const [x, y] = meAt(); men[0]?.act("ult"); (await C3.play(run.id, { host: $("#game").parentNode, name: "総取り", text: "赤い数字の札をぜんぶ横取り", tag: "奥義", sfx })) || (await banner("総取り", "赤い数字の札をぜんぶ横取り", "g", 900)); rays(x, y, GOLD, 200, 0.7); return hud(); }
  if (t === "loose") return loose(e);
  if (t === "koi") { men[0]?.act("cast"); await koiban(0, e.m); const A = K.alive(G); for (const f of A) men[f.i + 1]?.act("cast"); hud(); return nap(80); }
  if (t === "rage") { men[e.f + 1]?.act("ult"); sfx("rage"); flash(RED, 0.4); shake(0.9); await banner("本気", YOKAI[G.foes[e.f].id].name + "の狙いが激しくなる", "", 900); return; }
  if (t === "lose") { men[0]?.act("die"); music(null); sfx("lose"); flash("#fff", 0.7); shake(1.4); await banner("敗北", "命が尽きた", "k", 1300); return nap(300); }
  if (t === "win") { men[0]?.act("win"); music(null); sfx("ko"); await nap(160); await banner(run.s === K.ROAD.length - 1 ? "制覇" : "勝ち", "", "g", 1100); return nap(160); }
}
// 取った。連が伸びるほど音が高く、傷が大きくなる
async function take(e) {
  const u = L.u, L2 = e.L, to = L2[1] ?? L2[0], [x, y] = spot(to), k = Math.max(...L2.map((c) => KIND[c])), n = e.chain; if (L2.length > 1) { put(L2[0], x - L.ox + 5 * u, y + 7 * u, L.fs * 1.12, 6, 45, true, 110); await nap(110); } fly = null; sfx(KS[k], { rate: Math.min(1.6, 0.94 + n * 0.09) }); petals(to, 6 + n * 3, 200 + n * 50); if (k === HIKARI) { rays(x, y, GOLD, 160, 0.6); flash(GOLD, 0.25); } ring(x, y, e.hot.length ? RED : "#fff", 60 + n * 14, 8 + n * 2); slash(x, y, -0.6 + (n % 2) * 1.1, 90 + n * 30, "#fff", 10 + n * 2); shake(0.15 + n * 0.12); buzz(6 + n * 5); stat.ren = Math.max(stat.ren, n);
  $(".ren", box)?.remove(); if (n > 1) { const r = el("div", "ren", `<b>${n}</b>連<small>斬る ${K.edge(G, n)}</small>`); r.style.top = L.fy0 - 22 * u + "px"; box.append(r); r.animate([{ transform: `scale(${1.6 + n * 0.25}) rotate(-8deg)`, opacity: 0 }, { transform: "scale(1)", opacity: 1, offset: 0.16 }, { transform: "scale(1)", opacity: 1, offset: 0.8 }, { transform: "scale(.9)", opacity: 0 }], { duration: 1300 }).onfinish = () => r.remove(); }
  await nap(90); marks(); lay(); hud(); if (e.hot.length) { sfx("lock", { vol: 0.5 }); pop(x, y - 26 * u, "横取り", { size: 30, col: GOLD, ms: 800 }); }
}
async function harm(e) {
  const u = L.u, [x, y] = foeAt(e.f), all = ["loose", "nami", "kareki", "tanza", "mie"].includes(e.by), from = e.c !== undefined ? spot(e.c) : [L.ox + L.W / 2, L.fy0 + L.fh]; stat.hit += e.n; stat.top = Math.max(stat.top, e.n);
  if (e.by === "back") { sfx("bolt", { vol: 0.6 }); await bolt(...from, x, y, GOLD, 0.16); } else if (e.by === "cut") { men[0]?.act("atk"); sfx("swing", { vol: 0.5, rate: 1.2 }); await land(run.id, x, y, 8 + e.n * 2, GOLD); } else if (!all) await bolt(...from, x, y, GOLD, 0.16);
  men[e.f + 1]?.act("hurt"); const heavy = e.n >= 24; pop(x + (Math.random() - 0.5) * 30 * u, y - (e.by === "back" ? 44 : 14) * u, (e.by === "back" ? "<small>返し</small>" : CHARM[e.by] ? `<small>${CHARM[e.by].n}</small>` : "") + e.n, { size: 30 + Math.min(44, e.n * 1.1), col: e.by === "back" ? GOLD : "#fff", ms: 800 }); burst(x, y, [RED, "#fff", "#000"], 8 + Math.min(24, e.n), 260 + e.n * 6); ring(x, y, e.by === "back" ? GOLD : RED, 50 + e.n * 2, 10); shake(Math.min(1.4, 0.25 + e.n * 0.025)); sfx(heavy ? "smash" : "hurt", { vol: 0.8 }); if (heavy) { flash("#fff", 0.35); line(x, y, -0.5, "#fff", 200); } hud(); await nap(all ? 60 : 130);
}
async function slay(e) { const [x, y] = foeAt(e.f); men[e.f + 1]?.act("die"); sfx("ko", { vol: 0.8 }); crush(x, y); burst(x, y, [RED, GOLD, "#fff", "#000"], 30, 520, "shard"); pop(x, y, "撃破", { size: 40, col: GOLD, ms: 900 }); frames[e.f].classList.add("out"); marks(); if (e.L.length) for (const c of e.L) { const [a, b] = spot(c); ring(a, b, "#fff", 50, 8); } hud(); await nap(260); }
// 放つ。役の札が飛び、画面を横に断ち切って敵ぜんぶに当たる
async function loose(e) {
  const A = K.alive(G), heavy = e.d >= 60, y = L.wide ? L.foe.h * 0.5 : L.foe.h * 0.52, x = L.ox + L.lx + L.lw / 2, ids = [...new Set(e.L.flatMap((v) => v.ids.slice(-5)))].slice(0, 7); stat.loose++; men[0]?.act(heavy ? "ult" : "atk"); sfx(heavy ? "kiwami" : "agari"); pop(x, L.wide ? L.foe.h * 0.34 : L.fy0 - 6 * L.u, `<small>${e.L.map((v) => v.n).slice(0, 3).join("・")} ${e.pts}文×${e.m}</small>${e.d}`, { size: heavy ? 62 : 48, col: GOLD, ms: 1100, up: 20 });
  ids.forEach((c, k) => put(c, L.W / 2 + (k - (ids.length - 1) / 2) * L.fw * 0.8, L.fy0 + L.fh * 0.5, L.fs * 1.05, (k - (ids.length - 1) / 2) * 5, 46 + k, true, 150)); await nap(330); sfx("swing"); ids.forEach((c, k) => setTimeout(() => put(c, foeAt(A[k % A.length].i)[0] - L.ox, y, 0.4, 200 + k * 50, 48 + k, true, 170), k * 30)); await nap(180); line(x, y, -0.06, "#fff"); for (const k of [-1, 0, 1]) slash(x, y + k * 26 * L.u, -0.06 + k * 0.05, L.lw / L.u, k ? GOLD : "#fff", heavy ? 34 : 22); flash(heavy ? "#fff" : GOLD, heavy ? 0.6 : 0.35); shake(heavy ? 1.5 : 0.8); sfx("smash"); await nap(70); lay(); hud();
}

/* ---- 放つか、こいこいか ---- */
let deciding = null;
function decide(y) {
  return new Promise((ok) => {
    const A = K.alive(G), fall = A.filter((f) => f.life <= y.dmg), rest = Object.values(G.aim).filter((a) => G.foes[a.f].life > y.dmg).reduce((s, a) => s + K.ache(G, a.v), 0), due = K.due(G), e = el("div", "kq"), h = el("div", "yh"), a = el("button"), b = el("button"), up = G.ch.has("abura") ? 2 : 1, hurt = (n) => (n ? `このあと命-${n}` : "このあと無傷"); hud({ H: G.foes.map((f) => (f.life > 0 ? y.dmg : 0)), due });
    h.innerHTML = `<span>${y.L.map((v) => v.n).slice(0, 3).join("・")}</span><em>${y.pts}文 × 倍率${G.mult}</em>`; a.innerHTML = `<h4>${fall.length === A.length ? "とどめ" : "放つ"}</h4><strong>${A.length > 1 ? "敵ぜんぶに" : "敵に"} ${y.dmg}</strong><span>${fall.length === A.length ? "これで勝ち" : (fall.length ? `${fall.length}体たおせる　` : "") + hurt(rest)}</span>`; b.innerHTML = `<h4>こいこい</h4><strong>倍率 ×${G.mult}→×${G.mult + up}</strong><span>${hurt(due)}<br>次から狙い+${K.C.kn}枚 数字+${K.C.kv}</span>`;
    const put = (deciding = () => { const u = L.u, t = L.hy - L.bh / 2; at(e, 4 * u, t - 2 * u, L.W - 8 * u, L.bh + 6 * u); at(h, 5 * u, L.ny, L.W - 10 * u, 29 * u); }); put(); const go = (v) => { deciding = null; e.remove(); h.remove(); guide(""); sfx("lift"); ok(v); }; tap(a, () => go(true)); tap(b, () => go(false)); e.append(a, b); box.append(h, e); e.animate([{ transform: "translateY(30%)", opacity: 0 }, { transform: "none", opacity: 1 }], 150); men[0]?.act("cast"); sfx("yaku" + (y.pts >= 8 ? 3 : y.pts >= 4 ? 2 : 1), { vol: 0.8 }); if (!mem.koi) { mem.koi = 1; keep(); hint("<b>役ができた</b><br>「放つ」敵ぜんぶを斬る。取った札はなくなる<br>「こいこい」札を持ったまま倍率+1。敵の狙いも激しくなる"); }
  });
}
const hint = (s) => { guide(s); const g = $(".guide"); if (g) g.style.cssText = L.wide ? `top:8px;width:${L.lw - 50}px;left:${L.lw / 2 + 24}px` : "top:8px;width:84vw"; };

/* ---- 進行 ---- */
async function drive(g) { let a = g.next(); while (!a.done) { const e = a.value; let ans; if (e.ask) ans = await askPick(e); else await show(e); a = g.next(ans); } sync(); }
function table(s) {
  G = K.battle(run, K.ROAD[s], Math.random); fly = null; V.over.textContent = ""; foesAt.textContent = ""; frames = G.foes.map((f, i) => { const e = el("div", "kf", `<canvas></canvas><span class="kt">斬る相手</span><div class="kb"><p><span>${YOKAI[f.id].name}</span><em></em></p><div class="hb"><i></i><u></u></div></div>`); e.style.setProperty("--tc", HUE[i]); const b = el("button"); b.style.cssText = "position:absolute;inset:0 0 10%"; b.setAttribute("aria-label", YOKAI[f.id].name + "を斬る相手にする"); tap(b, () => { if (!ctl.ok || f.life <= 0 || K.alive(G).length < 2) return; G.target = i; sfx("tick"); draw(); }); e.append(b); foesAt.append(e); return e; });
  B = { p: [{ id: run.id, hand: G.hand, cap: G.cap, ch: G.ch, lv: { chiri: 2, kemono: 1 }, mk: {}, tmp: {}, g: {}, st: blank(), x: 0, by: {}, life: G.life, max: G.max }, { id: G.foes[0].id, hand: [], cap: [], ch: new Set(), lv: {}, mk: {}, tmp: {}, g: {}, st: blank(), x: 0, by: {}, life: 1, max: 1 }], field: G.field, deck: G.deck, mult: 1, ground: WHERE[s], log: [], story: [], bake: {}, rest: 0 };
  S.G = B; $("#game").hidden = false; seatMen(run.id, ...[0, 1, 2].map((i) => G.foes[i]?.id)); const kc = q(".kc"); kc.textContent = ""; for (const k of G.ch) kc.append(ofu(k, "span")); make({}, {}, run.id); size(); const [x, y] = deckAt(); for (const c of every()) put(c, x, y, L.fs, 0, 1, false, 0); for (const c of G.field) seat(c);
}
async function fight(s) {
  run.s = s; table(s); music(s === K.ROAD.length - 1 ? "nushi" : WHERE[s]); hud(); sfx("gate", { vol: 0.7 }); await banner(K.TITLE[s], s === K.ROAD.length - 1 ? "主" : `${s + 1}戦目`, "k", 1000); if (!s && !mem.seen) tut = 1;
  await drive(K.open(G)); while (!G.over) { stat.turn++; if (tut && tut < 4) { hint(["<b>赤い数字は敵の狙い</b><br>取れば敵に返る。残せば自分が痛い<br>光っている手札で取れる", "<b>続けて取るほど深く斬れる</b><br>手札2枚と山札からめくれる2枚<br>左の「次の札」も読んでおく", "<b>短冊は狙いを封じるお札</b><br>取れない赤い数字の札へ重ねる"][tut - 1]); tut++; if (tut === 4) { mem.seen = 1; keep(); tut = 0; } }
    while (!G.over && !K.ready(G)) { const m = await ask(); await drive(m.ult ? K.ult(G) : K.play(G, m.c, m.f, m.seal)); } if (G.over) break; const y = K.score(G); if (!y.pts) { await drive(K.close(G)); continue; } await drive((await decide(y)) ? K.loose(G) : K.hold(G)); }
  heat(0); $("#game").classList.remove("burn"); run.life = G.life; run.u = G.u; return G.over.win;
}
function reward() { // 勝ったあと。命が戻り、お守りを1つもらう
  const was = run.life; run.life = Math.min(run.max, run.life + K.C.rest); music("tabi"); return new Promise((ok) => { const e = V.open("rew"), p = el("div", "pan"), l = el("div", "scr"); l.style.cssText = "display:grid;gap:8px"; p.append(el("h2", "", `お守りを1つ<span class="nao">命+${run.life - was} <small>${run.life}/${run.max}</small></span>`)); for (const k of K.offer(run, Math.random)) { const b = el("button", "pick r" + CHARM[k].r); b.append(ofu(k, "span"), el("div", "", `<b>${CHARM[k].n}</b><p>${K.AMU[k]}</p>`)); tap(b, () => { if (e.done) return; e.done = 1; b.classList.add("on"); sfx("lvmax", { vol: 0.5 }); sfx("lock"); run.ch.push(k); setTimeout(() => { V.shut(e); ok(); }, 260); }); l.append(b); } p.append(l); e.append(p); sfx("reveal"); });
}
const hc = (c, n) => { const d = el("div", "cd"), k = big(c, 44); if (n) k.append(el("div", "hn", `<b>${n}</b>`)); d.append(k); return d; };
function how() { const e = el("div", "kh"); for (const [c, n, h, t] of HOW) { const d = el("div"); d.append(hc(c, n), el("div", "", `<b>${h}</b><p>${t}</p>`)); e.append(d); } return e; }
function front() {
  return new Promise((ok) => { $("#game").hidden = true; S.G = null; run = { id: mem.id }; music("select"); const e = V.open("front"), p = el("div", "pan kw"), f = el("div", "fc"), go = el("button", "btn t", "はじめる"), r = el("div"); p.style.margin = "auto 0"; p.append(el("h2", "", "新しい戦いの試し"), el("p", "tx sb", "道連れの戦いを作り直した1人用の試し。4戦で5分ほど")); for (const id of LEADERS) { const b = el("button", id === mem.id ? "on" : ""); b.setAttribute("aria-label", CAST[id].name); b.append(faceNode(id, 48, 52, 1, CAST[id].col)); tap(b, () => { mem.id = id; keep(); sfx("pick"); for (const x of f.children) x.classList.toggle("on", x === b); C3.want([id]); }); f.append(b); } r.style.cssText = "display:grid;gap:9px"; r.append(f, go); p.append(how(), r); tap(go, () => { if (e.done) return; e.done = 1; wake(); sfx("lock"); V.shut(e); ok(); }); e.append(p); });
}
function ending(win) {
  music(win ? "win" : "select"); return new Promise((ok) => { const e = V.open(""), p = el("div", "pan"), r = el("div", "row"), a = el("button", "btn", "もう一度"), b = el("button", "btn k", "道連れへ戻る"), l = el("div", "scr"); p.append(el("h2", "", win ? "ぬらりひょん討伐" : `${run.s + 1}戦目で敗北`), el("div", "ks2", `<div><b>${stat.turn}</b>番</div><div><b>${stat.ren}</b>最長の連</div><div><b>${stat.top}</b>最大の一撃</div>`)); l.append(...run.ch.map(row)); p.append(l); tap(a, () => { sfx("lock"); V.shut(e); ok(); }); tap(b, () => (location.href = "./")); r.append(a, b); p.append(r); e.append(p); });
}
async function main() {
  summon(); ink(); await Promise.all([styled, document.fonts.load("20px Fude", "鬼札"), document.fonts.load("20px Fude", "123"), document.fonts.load("700 20px Goth", "命")]).catch(() => {}); pack("oni", "michi"); run = { id: mem.id }; awake(true); warm(); C3.want([mem.id]);
  for (;;) { await front(); run = { id: mem.id, life: 60, max: 60, ch: [], u: 0, s: 0 }; stat = { turn: 0, ren: 0, top: 0, hit: 0, loose: 0 }; C3.want([run.id]); let win = true; for (let s = 0; s < K.ROAD.length && win; s++) { win = await fight(s); if (win && s < K.ROAD.length - 1) await reward(); } if (win) { mem.win++; keep(); } await ending(win); }
}
// 2本指の拡大と、長押しの選択を止める
for (const t of ["gesturestart", "gesturechange", "dblclick", "contextmenu"]) document.addEventListener(t, (e) => e.preventDefault(), { passive: false }); document.addEventListener("touchstart", (e) => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false }); document.addEventListener("touchmove", (e) => { if (e.touches.length > 1 || !e.composedPath().some((n) => n.classList?.contains("scr") || n.classList?.contains("ov"))) e.preventDefault(); }, { passive: false });
globalThis.__kiri = () => ({ G, ctl, run, stat }); main();
