// 戦場の小さな絵の道具。同じ形は1回だけ絵にして使い回す
import { INK, TAU, sprite } from "./punk.js";
export const U = 84;
// w×h ます分の絵。まん中が原点
export const art = (k, w, h, f) => sprite(`進化${k}`, Math.ceil(w * U), Math.ceil(h * U), (g) => { g.scale(U, U); g.translate(w / 2, h / 2); g.lineJoin = g.lineCap = "round"; f(g); });
export const put = (g, c, x, y, a = 0, sx = 1, sy = sx) => { const w = c.width / U, h = c.height / U; g.save(); g.translate(x, y); if (a) g.rotate(a); if (sx !== 1 || sy !== 1) g.scale(sx, sy); g.drawImage(c, -w / 2, -h / 2, w, h); g.restore(); };
export const path = (g, L) => { g.beginPath(); L.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
export const inked = (g, w, c, st = INK) => { g.lineWidth = w; g.strokeStyle = st; g.stroke(); if (c) { g.fillStyle = c; g.fill(); } };
export const dot = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
export const burst = (g, r, n, k, a = 0) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const q = a + (i * Math.PI) / n, d = i % 2 ? r * k : r * (0.84 + ((i * 37) % 7) / 40); g.lineTo(Math.cos(q) * d, Math.sin(q) * d); } g.closePath(); };
export const tail = (g, L, r, wob, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(-L, wob); g.quadraticCurveTo(-L * 0.35, -r * 1.35 - wob * 0.3, 0, -r); g.arc(0, 0, r, -Math.PI / 2, Math.PI / 2); g.quadraticCurveTo(-L * 0.35, r * 1.35 - wob * 0.3, -L, wob); g.fill(); };
// とがった欠片
export const kite = (k, c, a, b, L, W) => art(`欠片${k}${c}`, L * 2 + 0.5, W * 2 + 0.5, (g) => { const P = [[L, 0], [L * 0.1, -W], [-L * 0.8, 0], [L * 0.1, W]]; path(g, P); inked(g, 0.26, null); inked(g, 0.12, a, c); path(g, [P[0], P[1], P[2]]); g.fillStyle = b; g.fill(); g.lineWidth = 0.04; g.strokeStyle = "#fff"; g.beginPath(); g.moveTo(L * 0.9, 0); g.lineTo(-L * 0.7, 0); g.stroke(); });
