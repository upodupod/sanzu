// 道連れの地図。下から上へ登る一枚絵。道は毎回ちがう形で、散らした点線でつながる
import { YOKAI } from "./michi-gear.js";
import * as M from "./michi-core.js";
import * as R from "./michi-road.js";
import { face, faceNode } from "./leaders.js";
import { GOLD, INK, RED, brush, halftone, seeded, sprite, star } from "./punk.js";
import { $, calm, el } from "./oni-table.js";
import { MINT, colOf, tap } from "./michi-table.js";
import * as V from "./oni-sheets.js";
import { badge as depth, lines } from "./michi-deep.js";
import { sfx } from "./sound.js";

const ROW = 104, PAD = [128, 268], CREAM = "#ffe9cf"; // PAD: 上と下の余白
const seedOf = (T) => T.reduce((s, r, i) => r.reduce((a, q) => (a * 31 + q.x * 7 + i + (q.id || q.ev || q.k).charCodeAt(0)) % 1000003, s), 7);
// マスの場所。段と列に、毎回決まったゆれを足す
export function spots(T, W) {
  const S = seedOf(T), n = T.length - 1, gap = Math.min(66, W * 0.19), lo = 34, hi = W - 34;
  return T.map((R0, s) => {
    if (s === n) return [[W / 2, PAD[0]]]; const r = seeded(S + s * 97), X = [], Y = R0.map(() => PAD[0] + 46 + (n - s) * ROW + (r() - 0.5) * 42); R0.forEach((q) => X.push(W * (0.13 + (0.74 * q.x) / (R.WIDE - 1)) + (r() - 0.5) * W * 0.1));
    for (let k = 0; k < 8; k++) { for (let i = 1; i < X.length; i++) { const d = gap - (X[i] - X[i - 1]); if (d > 0) { X[i - 1] -= d / 2; X[i] += d / 2; } } X.forEach((x, i) => (X[i] = Math.max(lo + i * gap, Math.min(hi - (X.length - 1 - i) * gap, x)))); } return X.map((x, i) => [x, Y[i]]);
  });
}

/* ---- マスの絵 ---- */
const poly = (g, P, f, w = 0) => { g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); if (w) { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke(); } if (f) { g.fillStyle = f; g.fill(); } };
const disc = (g, r, f, w = 0) => { g.beginPath(); g.arc(0, 0, r, 0, 7); if (w) { g.lineWidth = w; g.strokeStyle = INK; g.stroke(); } g.fillStyle = f; g.fill(); };
const flame = (g, s, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, -20 * s); g.quadraticCurveTo(15 * s, -5 * s, 11 * s, 8 * s); g.quadraticCurveTo(7 * s, 17 * s, 0, 17 * s); g.quadraticCurveTo(-12 * s, 17 * s, -12 * s, 6 * s); g.quadraticCurveTo(-12 * s, -1 * s, -6 * s, -7 * s); g.quadraticCurveTo(-3 * s, -1 * s, 0, -4 * s); g.quadraticCurveTo(3 * s, -10 * s, 0, -20 * s); g.fill(); };
const ICON = {
  foe(g, q) { disc(g, 24, "#4a0b18", 9); disc(g, 22, "#2a1018"); mask(g, q, 21); g.lineWidth = 3.5; g.strokeStyle = "#ee1230"; g.beginPath(); g.arc(0, 0, 22.5, 0, 7); g.stroke(); },
  hard(g, q) { star(g, 0, 0, 38, 12, INK, 0.13, 0.72); star(g, 0, 0, 34, 12, RED, 0.13, 0.72); disc(g, 23, "#2a1018"); mask(g, q, 22); g.lineWidth = 3.5; g.strokeStyle = GOLD; g.beginPath(); g.arc(0, 0, 23, 0, 7); g.stroke(); },
  boss(g, q) { star(g, 0, 0, 74, 18, INK, 0, 0.8); star(g, 0, 0, 68, 18, RED, 0, 0.8); disc(g, 52, "#0b2a26"); mask(g, q, 50); g.lineWidth = 6; g.strokeStyle = GOLD; g.beginPath(); g.arc(0, 0, 52, 0, 7); g.stroke(); },
  fire(g) { for (const a of [-0.35, 0.35]) { g.save(); g.translate(0, 17); g.rotate(a); g.fillStyle = INK; g.fillRect(-23, -6, 46, 12); g.fillStyle = "#8a4b22"; g.fillRect(-20, -3.5, 40, 7); g.restore(); } g.save(); g.translate(0, -5); g.save(); g.lineWidth = 7; g.strokeStyle = INK; g.lineJoin = "round"; g.scale(1.25, 1.25); flame(g, 1, INK); g.stroke(); flame(g, 1, "#ff5a1f"); g.restore(); g.translate(0, 5); flame(g, 0.72, GOLD); g.translate(0, 4); flame(g, 0.36, "#fff"); g.restore(); },
  shop(g) { poly(g, [[-27, -8], [0, -26], [27, -8]], "#6d35a6", 8); poly(g, [[-20, -8], [20, -8], [20, 21], [-20, 21]], "#2a1440", 8); ["#8f55cc", "#6d35a6", "#8f55cc", "#6d35a6"].forEach((c, i) => poly(g, [[-20 + i * 10, -8], [-10 + i * 10, -8], [-10.5 + i * 10, 8], [-19.5 + i * 10, 8]], c)); g.fillStyle = GOLD; g.beginPath(); g.arc(0, 15, 5, 0, 7); g.fill(); g.fillStyle = CREAM; g.font = "15px Fude,Goth"; g.textAlign = "center"; g.fillText("市", 0, 6); },
  event(g) { disc(g, 23, "#0b2a22", 8); g.lineWidth = 3; g.strokeStyle = "#19e0a8"; g.setLineDash([7, 5]); g.beginPath(); g.arc(0, 0, 21, 0, 7); g.stroke(); g.setLineDash([]); g.font = "34px Fude,Goth"; g.textAlign = "center"; g.fillStyle = "#19e0a8"; g.fillText("？", 0, 12); },
  chest(g) { poly(g, [[-25, -3], [-21, -19], [21, -19], [25, -3]], "#c8791c", 9); poly(g, [[-25, -3], [25, -3], [25, 20], [-25, 20]], "#8a4b16", 9); poly(g, [[-25, -3], [25, -3], [25, 20], [-25, 20]], "#8a4b16"); g.fillStyle = GOLD; for (const x of [-22, 17]) g.fillRect(x, -19, 5, 39); g.fillRect(-25, -5, 50, 5); g.fillStyle = "#fff"; g.fillRect(-5, -7, 10, 12); g.fillStyle = INK; g.fillRect(-1.5, -3, 3, 5); },
};
function mask(g, q, r) { if (!q.id) return; const c = face(q.id, 104, 104, 1); g.save(); g.beginPath(); g.arc(0, 0, r - 1, 0, 7); g.clip(); g.fillStyle = YOKAI[q.id].col; g.globalAlpha = 0.45; g.fillRect(-r, -r, r * 2, r * 2); g.globalAlpha = 1; g.drawImage(c, -r * 1.12, -r * 1.12, r * 2.24, r * 2.24); g.restore(); }
export const badge = (q, w = 24) => { const k = 2 * Math.min(2, devicePixelRatio || 1), c = sprite(`印${q.k}${q.id || ""}${k}`, 40 * k, 40 * k, (g) => { g.scale(k / 2, k / 2); g.translate(40, 41); ICON[q.k](g, q); }), e = el("canvas"); e.width = c.width; e.height = c.height; e.getContext("2d").drawImage(c, 0, 0); e.style.cssText = `width:${w}px;height:${w}px`; return e; };

/* ---- 地の絵 ---- */
const curve = (a, b, k) => { const mx = (a[0] + b[0]) / 2 + k * (b[1] - a[1]) * 0.16, my = (a[1] + b[1]) / 2 + k * (a[0] - b[0]) * 0.16; return (t) => [(1 - t) ** 2 * a[0] + 2 * t * (1 - t) * mx + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * my + t * t * b[1]]; };
const DECO = {
  pine(g, s) { g.fillStyle = INK; g.fillRect(-2, 0, 5, 26); for (let i = 0; i < 3; i++) poly(g, [[-17 + i * 4, 14 - i * 13], [0, -10 - i * 13], [17 - i * 4, 14 - i * 13]], ["#17352c", "#1d4436", "#245443"][i], 4); },
  grave(g) { poly(g, [[-10, 22], [-9, -14], [0, -19], [9, -14], [10, 22]], "#6a6272", 6); g.fillStyle = "#4b4452"; g.fillRect(-3, -9, 6, 24); poly(g, [[-17, 22], [17, 22], [17, 29], [-17, 29]], "#4b4452", 5); },
  torii(g) { g.fillStyle = INK; g.fillRect(-23, -18, 10, 48); g.fillRect(13, -18, 10, 48); poly(g, [[-33, -27], [33, -27], [28, -16], [-28, -16]], "#c30d26", 6); g.fillStyle = "#c30d26"; g.fillRect(-20, -16, 5, 44); g.fillRect(15, -16, 5, 44); g.fillRect(-22, -7, 44, 5); },
  lily(g, s, r) { for (let i = 0; i < 3; i++) { const x = (i - 1) * 13, h = 20 + r() * 12; g.strokeStyle = "#1f6a4a"; g.lineWidth = 3; g.beginPath(); g.moveTo(x, 24); g.lineTo(x, 24 - h); g.stroke(); g.strokeStyle = "#ff3048"; g.lineWidth = 2.4; for (let k = 0; k < 7; k++) { const a = Math.PI + (k * Math.PI) / 6; g.beginPath(); g.moveTo(x, 24 - h); g.quadraticCurveTo(x + Math.cos(a) * 9, 24 - h + Math.sin(a) * 13, x + Math.cos(a) * 11, 21 - h + Math.sin(a) * 4); g.stroke(); } } },
  rock(g) { poly(g, [[-22, 18], [-15, -4], [-2, -12], [14, -4], [22, 18]], "#3a2c3c", 6); poly(g, [[-15, -4], [-2, -12], [2, 4], [-10, 8]], "#54425a"); },
};
function ground(g, W, H, T, P) {
  const S = seedOf(T), r = seeded(S + 5); const k = g.createLinearGradient(0, 0, 0, H); [[0, "#5a0c1c"], [0.16, "#2c0c1c"], [0.5, "#1c1020"], [1, "#0e141d"]].forEach(([a, c]) => k.addColorStop(a, c)); g.fillStyle = k; g.fillRect(0, 0, W, H); g.globalAlpha = 0.22; for (let y = 0; y < H; y += 480) g.drawImage(halftone("#000", 12), 0, y, Math.max(480, W), 480); g.globalAlpha = 1;
  // 赤い日と山なみ
  const [bx, by] = P.at(-1)[0]; g.fillStyle = "#c30d26"; g.beginPath(); g.arc(bx, by, W * 0.34, 0, 7); g.fill(); g.globalAlpha = 0.35; g.fillStyle = "#ff5a2e"; g.beginPath(); g.arc(bx, by, W * 0.25, 0, 7); g.fill(); g.globalAlpha = 1;
  for (let i = 0; i < 5; i++) { const y = by + 74 + i * (H - by) * 0.17, x = r() * W, w = W * (0.5 + r() * 0.5), h = 74 + r() * 50, P2 = [[x - w / 2, y + h * 0.55]]; for (let q = 1; q < 6; q++) P2.push([x - w / 2 + (w * q) / 6, y + h * 0.55 - Math.sin((q / 6) * Math.PI) * h * (0.75 + r() * 0.4)]); P2.push([x + w / 2, y + h * 0.55]); poly(g, P2, ["#2b0f1f", "#241122", "#1f1426", "#19182a", "#141b2b"][i]); }
  // 三途の川。下から上まで蛇行する
  const a = r() * 6, X = (y) => W * (0.5 + 0.34 * Math.sin(y / 210 + a) + 0.06 * Math.sin(y / 67)), path = (o) => { g.beginPath(); for (let y = by + 90; y <= H + 20; y += 14) g[y === by + 90 ? "moveTo" : "lineTo"](X(y) + o, y); }; g.lineCap = "round"; for (const [w, c] of [[66, "#08131c"], [56, "#123a4c"], [40, "#17506a"]]) { path(0); g.lineWidth = w; g.strokeStyle = c; g.stroke(); } g.setLineDash([26, 38]); for (const [o, c] of [[-13, "rgba(140,220,240,.5)"], [9, "rgba(140,220,240,.3)"]]) { path(o); g.lineWidth = 2.5; g.strokeStyle = c; g.stroke(); } g.setLineDash([]);
  // 道にかぶらない所へ飾り
  const N = P.flat(), L = []; T.forEach((R0, s) => R0.forEach((q, i) => q.to.forEach((j) => { const f = curve(P[s][i], P[s + 1][j], bend(S, s, i, j)); for (let t = 0.2; t < 0.9; t += 0.2) L.push(f(t)); }))); const keys = Object.keys(DECO), used = []; for (let n = 0; n < 260 && used.length < 26; n++) { const x = 16 + r() * (W - 32), y = by + 120 + r() * (H - by - 160); if (N.some(([p, q]) => Math.hypot(p - x, q - y) < 56) || L.some(([p, q]) => Math.hypot(p - x, q - y) < 25) || used.some(([p, q]) => Math.hypot(p - x, q - y) < 74)) continue; used.push([x, y]); g.save(); g.translate(x, y); const z = 0.62 + r() * 0.3; g.scale(z, z); g.globalAlpha = 0.85; DECO[keys[Math.floor(r() * keys.length)]](g, z, r); g.restore(); }
  g.fillStyle = "rgba(255,233,207,.05)"; for (let i = 0; i < 4; i++) { const y = by + 160 + r() * (H - by - 260); g.beginPath(); g.ellipse(r() * W, y, W * 0.5, 16, 0, 0, 7); g.fill(); }
}
const bend = (S, s, i, j) => (((S + s * 13 + i * 29 + j * 53) % 7) - 3) / 3;
// 点線。短い筆あとを、道にそって少しずつ向きを変えながら置く
function trail(g, f, len, col, w, solid) { const n = Math.max(4, Math.round(len / (solid ? 7 : 15))); g.strokeStyle = col; g.lineWidth = w; g.lineCap = "round"; for (let i = 0; i < n; i++) { const a = (i + 0.24) / n, b = (i + (solid ? 1.2 : 0.74)) / n, [x, y] = f(a), [p, q] = f(Math.min(1, b)); g.beginPath(); g.moveTo(x, y); g.lineTo(p, q); g.stroke(); } }

/* ---- 画面 ---- */
// いまの深さで重なっている変化の一覧
function deepBox(n) { const e = V.open("", true), p = el("div", "pan"), s = el("div", "scr", n ? `<ul class="dls">${lines(n)}</ul>` : '<p class="tx">変化なし。道の主を討つたび深い所が開く</p>'), b = el("button", "btn", "とじる"); p.append(el("h2", "", n ? `地獄の${M.nth(n)}` : "地獄の入口"), s, b); tap(b, () => { sfx("tick"); V.shut(e); }); e.append(p); }
// q: いまの段と行けるマス。o: {T 地図, trail 通ったマス, K 持ち物, two, send, ids [自分, 相棒], bag}。send がなければ見るだけ
export function chart(q, o) {
  const T = o.T, read = !o.send, e = V.open("map", read), W = Math.min(innerWidth, 540), P = spots(T, W), H = PAD[0] + 46 + (T.length - 1) * ROW + PAD[1], z = Math.min(2, devicePixelRatio || 1), S = seedOf(T), ms = el("div", "ms"), mw = el("div", "mw"), base = el("canvas"), lay = el("canvas"), cur = o.trail.length, K = { ...o.K, p: o.K.p };
  mw.style.cssText = `width:${W}px;height:${H}px`; for (const c of [base, lay]) { c.width = W * z; c.height = H * z; c.style.cssText = `width:${W}px;height:${H}px`; mw.append(c); } const g = base.getContext("2d"); g.scale(z, z); ground(g, W, H, T, P);
  const line = (s, i, j) => { const a = P[s][i], b = P[s + 1][j]; return [curve(a, b, bend(S, s, i, j)), Math.hypot(a[0] - b[0], a[1] - b[1])]; }, went = (s, i, j) => o.trail[s] === i && o.trail[s + 1] === j;
  // まだ通れる所だけ明るく、もう行けない道は暗く
  const live = T.map((R0) => R0.map(() => false)); (cur ? T[cur - 1][o.trail.at(-1)].to : T[0].map((_, i) => i)).concat(q.W || []).forEach((i) => (live[cur][i] = true)); for (let s = cur; s < T.length - 1; s++) T[s].forEach((n, i) => live[s][i] && n.to.forEach((j) => (live[s + 1][j] = true)));
  T.forEach((R0, s) => R0.forEach((n, i) => n.to.forEach((j) => { const [f, len] = line(s, i, j), on = s >= cur ? live[s][i] : s === cur - 1 && o.trail[s] === i, w = went(s, i, j); trail(g, f, len, INK, w ? 13 : 10, w); trail(g, f, len, w ? RED : on ? CREAM : "#6a5560", w ? 7 : 4.6, w); })));
  T.forEach((R0, s) => R0.forEach((n, i) => { const [x, y] = P[s][i], done = o.trail[s] === i && s < cur, dim = !done && !live[s][i] && s < T.length - 1; g.save(); g.translate(x, y); if (dim) g.globalAlpha = 0.4; ICON[n.k](g, n); g.restore(); if (done) { g.save(); g.translate(x, y); g.strokeStyle = RED; g.lineWidth = 5; g.lineCap = "round"; g.beginPath(); g.arc(0, 0, 33, -0.9, 4.9); g.stroke(); g.lineWidth = 2.5; g.beginPath(); g.arc(2, -1, 36, 0.4, 4.2); g.stroke(); g.restore(); } }));
  ms.append(mw); e.append(ms); let sel = null, pick = q.pick || [-1, -1], eye = null, lots = false; const nd = new Map();
  T.forEach((R0, s) => R0.forEach((n, i) => { const [x, y] = P[s][i], b = el("button", "nd" + (s === cur && q.W?.includes(i) ? " go" : "")), d = n.k === "boss" ? 116 : 56; b.style.cssText = `left:${x}px;top:${y}px;width:${d}px;height:${d}px`; b.setAttribute("aria-label", n.id ? YOKAI[n.id].name : R.NODE[n.k].n); tap(b, () => { sfx("pick"); show(s, i); if (o.two && !read) o.send({ t: "look", s, v: i }); }); nd.set(s + ":" + i, b); mw.append(b); }));
  // 選んだマスへ行ける道を金色に
  const routes = (s, i) => { const G = lay.getContext("2d"); G.setTransform(z, 0, 0, z, 0, 0); G.clearRect(0, 0, W, H); if (s === undefined || s < cur) return; const ok = T.map(() => new Set()); ok[s].add(i); for (let k = s - 1; k >= cur; k--) T[k].forEach((n, a) => { if (live[k][a] && n.to.some((j) => ok[k + 1].has(j))) ok[k].add(a); }); for (let k = Math.max(cur - 1, 0); k < s; k++) T[k].forEach((n, a) => { if (k < cur ? o.trail[k] !== a : !ok[k].has(a)) return; for (const j of n.to) if (ok[k + 1].has(j)) { const [f, len] = line(k, a, j); trail(G, f, len, GOLD, 5.5); } }); };
  const bar = el("div", "mb"), head = el("div", "mh"); const hp = (K2) => { head.innerHTML = `<h2>${read ? "地図" : cur ? "次の行き先" : "どこから登る?"}</h2><button class="dpb">${depth(K2.deep || 0)}</button><span class="hp2">命 <b>${K2.life}</b>/${K2.max}</span>`; tap($(".dpb", head), () => { sfx("pick"); deepBox(K2.deep || 0); }); }; hp(K); e.append(head, bar);
  const legend = () => { const L = el("div", "lg"); for (const k of ["foe", "hard", "fire", "shop", "event", "chest"]) { const n = T.flat().find((x) => x.k === k), d = el("span"); if (!n) continue; d.append(badge(n), R.NODE[k].n); L.append(d); } return L; };
  const face2 = (i, w = 30) => faceNode(o.ids[i], w, w, 1, colOf(o.ids[i])), foot = () => { const r = el("div", "row"), a = el("button", "btn k s", read ? "とじる" : "強化を見る"); tap(a, () => (read ? V.shut(e) : V.kit(o.bag))); r.append(a); return r; };
  function draw() {
    bar.textContent = ""; for (const [k, b] of nd) { $(".vf.a", b)?.remove(); $(".vf.b", b)?.remove(); $(".eye", b)?.remove(); const [s, i] = k.split(":").map(Number); b.classList.toggle("sel", sel?.s === s && sel.i === i); if (s === cur) pick.forEach((v, n) => { if (v !== i || (!o.two && n)) return; const f = el("div", "vf " + "ab"[n]); f.append(face2(n)); b.append(f); }); if (eye?.s === s && eye.i === i && !(s === cur && pick[1] === i)) { const y = el("div", "eye", "相棒が見ている"), x = P[s][i][0]; y.style.marginLeft = Math.max(0, 48 - x) - Math.max(0, x + 48 - W) + "px"; b.append(y); } }
    const [a, b] = pick, split = o.two && a >= 0 && b >= 0 && a !== b;
    if (split) { const r = el("div", "row"), y = el("button", "btn k s", "相棒に合わせる"), l = el("button", "btn g s", "くじで決める"), d = el("div", "sp2"); [0, 1].forEach((n) => { const x = el("div"), v = T[cur][pick[n]]; x.append(face2(n), badge(v, 38), v.id ? YOKAI[v.id].name : R.NODE[v.k].n); d.append(x); }); tap(y, () => { sfx("lift"); o.send({ t: "vote", v: pick[1] }); }); tap(l, () => { if (lots) return; sfx("lift"); o.send({ t: "lot" }); }); r.append(y, l); return void bar.append(el("div", "tx", "意見が割れた"), d, r); }
    if (!sel) return void bar.append(...(read ? [] : [el("div", "tx", o.two && b >= 0 ? "相棒は決めた。同じマスを選べば出発" : "光るマスから選ぶ。先のマスも押して見られる")]), legend(), foot());
    const n = T[sel.s][sel.i], D = R.NODE[n.k], d = el("div", "nf"), t = el("div"), can = !read && sel.s === cur && q.W.includes(sel.i), B = n.id && R.beast({ ...K, p: K.p, rel: K.rel, map: T }, sel.s, n), X = n.id && M.FOE[n.id], tk = X && M.DO[X.x], X2 = B?.also && M.FOE[B.also], tk2 = X2 && M.DO[X2.x]; d.append(badge(n, 72), t);
    t.innerHTML = `<b>${n.id ? YOKAI[n.id].name : D.n}${n.k === "hard" || n.k === "boss" ? `<small>${D.n}</small>` : ""}</b>` + (B ? `<p>命 ${B.life}　${n.k === "boss" ? X.t : ""}</p>${n.k === "boss" ? "" : `<p><i style="background:${tk.c}">${tk.m}</i>${tk.n} ${X.t}</p>${tk2 ? `<p><i style="background:${tk2.c}">${tk2.m}</i>${tk2.n} ${X2.t}</p>` : ""}`}` : "") + `<p class="${n.id ? "pz" : ""}">${n.k === "fire" ? `休めば1人につき命+${R.nap({ ...K, p: K.p })} か お守りを鍛える` : D.t}</p>`; const mine = pick[0] === sel.i && sel.s === cur, go = el("button", "btn", can ? (mine ? (o.two ? "相棒を待っている<small>押せば取り消し</small>" : "出発") : pick[1] === sel.i && o.two ? "相棒とここへ行く" : "ここへ行く") : `いまの場所へ戻る<small>${sel.s < cur ? "もう通りすぎた" : live[sel.s][sel.i] ? `あと${sel.s - cur + 1}マス先` : "この道からは行けない"}</small>`); if (!can) go.className = "btn k"; tap(go, () => { if (!can) { sfx("tick"); sel = null; routes(); draw(); return ms.scrollTo({ top: to(), behavior: "smooth" }); } sfx("lock"); o.send({ t: "vote", v: sel.i }); });
    bar.append(d); if (!read) bar.append(go); else bar.append(foot());
  }
  function show(s, i) { sel = { s, i }; routes(s, i); draw(); }
  const to = () => Math.max(0, P[Math.min(cur, T.length - 1)][0][1] - (innerHeight - bar.offsetHeight) * (cur > T.length - 3 ? 0.62 : 0.8)); draw(); ms.scrollTop = to(); requestAnimationFrame(() => (ms.scrollTop = to()));
  if (!cur && !read && !calm) { let t0 = 0, run = true; const f = (t) => { if (!run || !e.isConnected) return; t0 ||= t; const k = Math.max(0, Math.min(1, (t - t0 - 420) / 900)); ms.scrollTop = to() * (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); ms.addEventListener("pointerdown", () => (run = false), { once: true }); } // 初めは山の上から下りてきて、目的地を見せる
  return {
    el: e, life: hp, mark(p) { pick = p; const s = pick[0] >= 0 ? pick[0] : -1; if (s >= 0 && !sel) show(cur, s); else draw(); },
    look(s, v) { eye = { s, i: v }; draw(); },
    // くじ。2つの行き先を行ったり来たりして止まる
    async lot(v, p, wait) { lots = true; const A = p.map((x) => nd.get(cur + ":" + x)); for (let n = 0; n < 7; n++) { const w = n === 6 ? p.indexOf(v) : n % 2; A.forEach((b, k) => b?.classList.toggle("hop", k === w)); sfx("tick", { rate: 1 + n * 0.07, gap: 1 }); await wait(70 + n * 18); } sfx("lock"); await wait(180); },
  };
}
