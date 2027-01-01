// 魂撃ちの戦場の、爆発、焦げ跡、倒れた跡、川、燃える床。コマは最初に焼いておき、貼るだけにする
import { TAU } from "../paper.js";
import { INK, canvas, crack, cracks, fadeTo, hexes, inset, once, seeded, soft, stainAt, taper } from "./ba-kit.js";
import { empty, shed } from "../spare.js";
const { sin, cos, PI, max, min, floor, abs } = Math;
/* ---- 爆発。8コマ。半径100で描く。初めの2コマは白く光り、あとは煙がちぎれて、まんなかから床が見える ---- */
const N = 8, Q = 384, R = 168;
const puffs = (g, L, c, lw, ink) => { const q = new Path2D(); for (const [x, y, s] of L) if (s > 1) { q.moveTo(x + s, y); q.arc(x, y, s, 0, TAU); } if (lw) { g.lineWidth = lw * 2; g.strokeStyle = ink; g.stroke(q); } g.fillStyle = c; g.fill(q); };
const star = (r, n, a, b, j = 0.25) => { const q = new Path2D(); for (let i = 0; i < n * 2; i++) { const u = ((i + (r() - 0.5) * 0.5) * PI) / n, d = i % 2 ? b * (1 - r() * 0.15) : a * (1 - r() * j); q[i ? "lineTo" : "moveTo"](cos(u) * d, sin(u) * d); } q.closePath(); return q; };
// 炎の塊。大小を混ぜ、進む速さも変える。後半は内がわから欠けて、三日月の煙になる
const frame = (i) => once("爆発" + i, Q, Q, (g) => {
  g.translate(Q / 2, Q / 2); g.scale(Q / 2 / R, Q / 2 / R); g.lineJoin = g.lineCap = "round"; const k = i / (N - 1), r = seeded(41), out = 1 - (1 - k) ** 2.2;
  if (i < 2) { const s = i ? 1.12 : 0.92, q = star(seeded(9), 13, 132 * s, 82 * s); g.lineWidth = 15; g.strokeStyle = INK; g.stroke(q); g.fillStyle = "#ff5a1f"; g.fill(q); g.fillStyle = "#ffd21f"; g.fill(star(seeded(12), 13, 108 * s, 66 * s)); g.fillStyle = "#fff"; g.fill(star(seeded(15), 11, 84 * s, 50 * s)); return; }
  const L = []; for (const [n, d0, d1, s0, s1] of [[9, 66, 52, 34, 19], [7, 40, 66, 26, 16], [5, 14, 74, 30, 12]]) for (let m = 0; m < n; m++) { const a = ((m + r() * 0.7) / n) * TAU + n, v = 0.7 + r() * 0.5, d = d0 + out * d1 * v, s = (s0 + r() * s1) * (1 - k ** 2.2 * (0.55 + r() * 0.35)); L.push([cos(a) * d, sin(a) * d, s, a]); }
  // 飛び散る火の筋
  { const q = new Path2D(); for (let n = 0; n < 11; n++) { const a = (n / 11) * TAU + r() * 0.5, d = 92 + out * (46 + r() * 26), w = (40 + r() * 40) * (1 - k * 0.7); taper(q, [[cos(a) * (d - w), sin(a) * (d - w)], [cos(a) * (d - w * 0.3), sin(a) * (d - w * 0.3)], [cos(a) * min(163, d), sin(a) * min(163, d)]], (9 + r() * 9) * (1 - k * 0.5)); } g.lineWidth = 8; g.strokeStyle = INK; g.stroke(q); g.fillStyle = i < 5 ? "#ffd21f" : "#ff8a2a"; g.fill(q); }
  // 煙、炎、火の芯。芯ほど左上へ寄せ、丸みを出す
  const T = (z, o, m = 1) => L.map(([x, y, s]) => [(x - s * o) * m, (y - s * o * 1.4) * m, s * z]), hot = max(0, 1 - k * 1.35); puffs(g, L, i < 4 ? "#8a2412" : "#3a1c22", 8, INK); puffs(g, T(0.86, 0.09), i < 4 ? "#e0441a" : i < 6 ? "#7c3326" : "#5a343a"); if (i < 6) puffs(g, T(0.35 + hot * 0.7, 0.16, 0.94), i < 4 ? "#ff8420" : "#d8501c"); if (i < 5) puffs(g, T(0.12 + hot * 0.82, 0.18, 0.84), "#ffcb24"); if (i < 4) puffs(g, T(hot * 0.8, 0.12, 0.62), "#fff4c4"); if (i > 4) puffs(g, T(0.3, 0.3), i < 6 ? "rgba(255,190,120,.5)" : "rgba(220,190,190,.34)");
  // 欠け
  const c = max(0, k - 0.34) / 0.66; if (c > 0) { g.globalCompositeOperation = "destination-out"; const e = 30 + c * 62; g.fill(star(seeded(23), 9, e * 1.25, e * 0.86)); if (i > 4) { const q = new Path2D(); for (const [x, y, s, a] of L) { const z = s * (0.35 + c * 0.62); q.moveTo(x - cos(a) * s * 0.75 + z, y - sin(a) * s * 0.75); q.arc(x - cos(a) * s * 0.75, y - sin(a) * s * 0.75, z, 0, TAU); } g.fill(q); } g.globalCompositeOperation = "source-over"; }
});
export function blast(g, L, dt) {
  return L.filter((q) => { q[3] -= dt; if (q[3] <= 0) return false; const [x, y, r, t] = q, k = max(0, 1 - t / 0.25), z = (r * R) / 100, a = g.globalAlpha; g.save(); g.translate(x, y); g.save(); g.rotate(x * 9 + y); g.drawImage(frame(min(N - 1, floor(k * N))), -z, -z, z * 2, z * 2); g.restore(); const d = r * (0.8 + k * 0.7), w = 0.24 * (1 - k); g.globalAlpha = a * 0.55; g.lineWidth = w * 2; g.strokeStyle = "#ffb14a"; g.beginPath(); g.arc(0, 0, d, 0, 7); g.stroke(); g.globalAlpha = a; g.lineWidth = w; g.strokeStyle = "#fff"; g.stroke(); g.restore(); return true; });
}
/* ---- 焦げ跡。割れた床と、すす ---- */
const scorch = (n) => once("焦げ" + n, 256, 256, (g) => {
  g.translate(128, 128); g.scale(1.28, 1.28); const r = seeded(20 + n), q = g.createRadialGradient(0, 0, 0, 0, 0, 96); q.addColorStop(0, "rgba(8,3,6,.95)"); q.addColorStop(0.42, "rgba(8,3,6,.8)"); q.addColorStop(1, "rgba(8,3,6,0)"); g.fillStyle = q; g.fillRect(-100, -100, 200, 200); const S = new Path2D(); for (let i = 0; i < 19; i++) { const a = (i / 19) * TAU + r() * 0.3, d = 62 + r() * 36; taper(S, [[cos(a) * 24, sin(a) * 24], [cos(a) * d * 0.7, sin(a) * d * 0.7], [cos(a) * d, sin(a) * d]], 9 + r() * 6); } g.fillStyle = "rgba(8,3,6,.7)"; g.fill(S);
  const C = []; for (let i = 0; i < 6; i++) crack(r, 0, 0, (i / 6) * TAU + r() * 0.7, 44 + r() * 26, C, 9); cracks(g, C, 7, "#0b0507"); cracks(g, C, 3, "rgba(255,120,44,.75)"); g.fillStyle = "rgba(255,150,70,.6)"; g.beginPath(); for (let i = 0; i < 16; i++) { const a = r() * TAU, d = 30 + r() * 50; g.rect(cos(a) * d, sin(a) * d, 2.6, 2.6); } g.fill();
});
const shade = (c, k) => { const m = /^#(..)(..)(..)$/.exec(c); return m ? `rgb(${[1, 2, 3].map((i) => Math.round(parseInt(m[i], 16) * k + [16, 6, 14][i - 1] * (1 - k))).join()})` : c; };
// 飛び散った跡。太い根元から先へ細る飛沫と、離れた玉
const pool = (r, R) => { const q = new Path2D(), n = 26, L = [], w = r() * TAU; for (let i = 0; i < n; i++) { const a = (i / n) * TAU, far = i % 2 && r() < 0.62, d = R * (far ? 0.72 + r() * 0.5 : 0.4 + r() * 0.12) * (1 + cos(a - w) * 0.2); L.push([cos(a) * d, sin(a) * d * 0.9]); } soft(q, L, 0.42); for (let i = 0; i < 9; i++) { const a = r() * TAU, d = R * (0.85 + r() * 0.5) * (1 + cos(a - w) * 0.22), s = R * (0.035 + r() * 0.07); q.moveTo(cos(a) * d + s, sin(a) * d * 0.9); q.ellipse(cos(a) * d, sin(a) * d * 0.9, s * 1.5, s * 0.8, a, 0, TAU); } return q; };
// 弾と同じ色の跡は、墨を混ぜて沈める。上を通る弾が見えるように
export function mark(g, x, y, r, col, n, a) {
  g.save(); g.translate(x, y); g.globalAlpha = a; if (col === INK) { const z = r * 1.3; g.rotate(n * 1.7); g.globalAlpha = min(1, a * 1.9); g.drawImage(scorch(abs(n) % 3), -z, -z, z * 2, z * 2); } else { const q = pool(seeded(abs(n) + 3), r); g.save(); g.translate(0.03, 0.05); g.fillStyle = "rgba(8,3,8,.7)"; g.fill(q); g.restore(); g.fillStyle = shade(col, 0.52); g.fill(q); g.save(); g.clip(q); g.fillStyle = shade(col, 0.72); g.beginPath(); g.ellipse(-r * 0.12, -r * 0.14, r * 0.42, r * 0.3, 0, 0, TAU); g.fill(); g.fillStyle = shade(col, 0.52); g.beginPath(); g.ellipse(-r * 0.04, -r * 0.05, r * 0.4, r * 0.29, 0, 0, TAU); g.fill(); g.restore(); } g.restore();
}
/* ---- 川。底は動かさず、波と泡だけを流す ---- */
const Z = 60, P = 5.2;
const keep = new Map(), layer = (k, w, q, alpha, f) => { let c = keep.get(k); if (!c) { c = canvas((w + P) * Z, q * Z); const g = c.getContext("2d", { alpha }); g.scale(Z, Z); g.lineCap = g.lineJoin = "round"; f(g); keep.set(k, c); } return c; }; shed((hard) => hard && empty(keep));
const lines = (g, w, q, r, n, thick, a, b) => { const L = Array.from({ length: n }, () => [r() * P, 0.25 + r() * (q - 0.5), 0.7 + r() * 1.3, r()]), A = new Path2D(), B = new Path2D(); for (let u = -P; u < w + P; u += P) for (const [x, y, l, c] of L) { const X = x + u; taper(c < 0.6 ? A : B, [[X, y], [X + l * 0.25, y - 0.07], [X + l * 0.5, y], [X + l * 0.75, y + 0.06], [X + l, y]], thick); } g.fillStyle = a; g.fill(A); g.fillStyle = b; g.fill(B); };
// 底と深い波。透けない1枚
const bed = (w, q) => layer(["川底", w, q].join(), w, q, false, (g) => { fadeTo(g, 0, 0, w + P, q, ["#052230", "#0b4257", "#0d5570", "#0f6482", "#0d5570", "#0b4257", "#062a3a"]); lines(g, w, q, seeded(5), Math.round(q * 8), 0.085, "rgba(40,150,184,.62)", "rgba(4,34,50,.5)"); });
// 水面の波、岸の泡、流れの向き
const foam = (w, q, D) => layer(["川面", w, q, D].join(), w, q, true, (g) => {
  lines(g, w, q, seeded(7), Math.round(q * 5), 0.05, "rgba(178,236,246,.5)", "rgba(226,250,255,.62)"); const F = new Path2D(); for (let u = -P; u < w + P; u += P) { const s = seeded(3); for (let i = 0; i < 17; i++) { const x = u + ((i + s() * 0.6) * P) / 17, a = 0.07 + s() * 0.1; for (const y of [0.02, q - 0.02]) { F.moveTo(x + a, y); F.ellipse(x, y, a * 1.5, a * 0.8, 0, 0, TAU); } } } g.fillStyle = "rgba(214,244,250,.72)"; g.fill(F);
  for (let x = P / 4; x < w + P; x += P / 2) { const d = D * 0.4, a = new Path2D(); soft(a, [[x - d, q / 2 - 0.5], [x - d * 0.3, q / 2 - 0.5], [x + d, q / 2], [x - d * 0.3, q / 2 + 0.5], [x - d, q / 2 + 0.5], [x + d * 0.24, q / 2]], 0.12); g.globalAlpha = 0.5; g.lineWidth = 0.12; g.strokeStyle = "rgba(4,26,38,.7)"; g.stroke(a); g.fillStyle = "#e8fbff"; g.fill(a); g.globalAlpha = 1; }
});
export function river(g, w, [y0, y1, v], time) {
  const q = y1 - y0; g.fillStyle = "rgba(4,14,20,.85)"; g.fillRect(0, y0 - 0.1, w, q + 0.2); for (const [c, s] of [[bed(w, q), 0.62], [foam(w, q, Math.sign(v) || 1), 1]]) { const o = P - ((((time * v * s) % P) + P) % P); g.drawImage(c, o * Z, 0, w * Z, c.height, 0, y0, w, q); }
}
/* ---- 燃える床。半径100/1.1 ---- */
export const embers = () => once("燃える床", 240, 240, (g) => { g.translate(120, 120); g.scale(1.2, 1.2); g.fillStyle = INK; g.fill(star(seeded(31), 17, 98, 78, 0.1)); const u = star(seeded(33), 17, 88, 70, 0.1), k = g.createRadialGradient(0, 0, 0, 0, 0, 86); k.addColorStop(0, "#ffb63a"); k.addColorStop(0.45, "#f0641c"); k.addColorStop(1, "#c42c10"); g.fillStyle = k; g.fill(u); g.save(); g.clip(u); g.beginPath(); g.arc(0, 0, 74, 0, TAU); g.clip(); g.translate(-90, -90); const A = new Path2D(), B = new Path2D(); for (const q of hexes(180, 180, 17, 4, 0.34)) { soft(A, inset(q, 2.6), 0.2); soft(B, inset(q, 6).map(([x, y]) => [x - 1.4, y - 1.6]), 0.2); } g.fillStyle = "#4a100e"; g.fill(A); g.fillStyle = "#6c1c14"; g.fill(B); g.restore(); stainAt(g, 0, 0, 62, 62, "rgba(255,170,50,.34)"); });
export const cells = () => Array.from({ length: N }, (_, i) => frame(i));
export const warm = () => { for (let i = 0; i < N; i++) frame(i); for (let i = 0; i < 3; i++) scorch(i); };
