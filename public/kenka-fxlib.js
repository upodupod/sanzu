// 喧嘩札の演出の道具。時間の刻み、線、はじけ、飛ぶ道すじ
import { INK, GOLD, star, ease } from "./punk.js";
export const TAU = Math.PI * 2, W0 = "#fff", P = (d) => new Path2D(d), at = (g, x, y, s, r, f) => { g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s); f(g); g.restore(); };
export const up = (t, a, b) => ease((t - a) / (b - a)), lin = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a))), gone = (t, a, b) => 1 - up(t, a, b);
export const paint = (g, p, col, lw = 8, rim = INK) => { g.lineJoin = g.lineCap = "round"; if (rim) { g.lineWidth = lw; g.strokeStyle = rim; g.stroke(p); } if (col) { g.fillStyle = col; g.fill(p); } };
export const wire = (g, L, w, col) => { g.lineJoin = g.lineCap = "round"; g.lineWidth = w; g.strokeStyle = col; g.beginPath(); L.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
export const wash = (g, e, col, a) => { if (a <= 0) return; g.save(); g.globalAlpha = a; g.fillStyle = col; g.fillRect(-30, -30, e.W + 60, e.F + 60); g.restore(); };
export const boom = (g, x, y, t, r, col = GOLD) => { if (t < 0 || t > 0.26) return; const k = t / 0.26; g.save(); g.globalAlpha = 1 - ease((k - 0.5) / 0.5); star(g, x, y, r * (0.5 + 0.7 * ease(k * 2)), 11, INK, t * 6); star(g, x, y, r * (0.4 + 0.6 * ease(k * 2)), 11, col, t * 6); star(g, x, y, r * 0.42 * (1 - k), 9, W0, -t * 6); g.restore(); };
export const ring = (g, x, y, r, w, col) => { if (w <= 0) return; g.lineWidth = w; g.strokeStyle = col; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); };
// a から b へ、弧を描いて飛ぶ。k:0〜1。戻り値は [x, y, 向き]
export const arc = (a, b, k, h) => { const f = (q) => [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q - Math.sin(q * 3.14) * h], [x, y] = f(k), [u, v] = f(Math.max(0, k - 0.06)); return [x, y, Math.atan2(y - v, x - u)]; };
