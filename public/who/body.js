// 人の体の部品。目、こぶし、ひらいた手。どのリーダーもここから組む
import { INK } from "../paper.js";
const r2 = (n) => Math.round(n * 100) / 100, D = (s, ...v) => s.reduce((a, b, i) => a + b + (i < v.length ? r2(v[i]) : ""), "");
// 目。x y まんなか、w h 大きさ、f: -1で左右を返す(目じりが左)、r: つり上がり、open: 0で閉じる、iris: 瞳の色、slit: 縦長の瞳
export function eye(p, { x, y, w = 20, h = 13, f = 1, r = 0, open = 1, iris = "#ffcf2e", rim = "#7a2a08", white = "#fffaf2", slit = 0, size = 0.52, dx = 0, dy = 0, lid = 0.3, wing = 0.22, liner = null, ink = INK, crease = 1, glint = 1 }) {
  p.at(x, y, r * f, () => {
    const a = -w / 2, b = w / 2; if (open < 0.12) { p.t(D`M${a} ${h * 0.02} C${a * 0.4} ${h * 0.42} ${b * 0.5} ${h * 0.4} ${b * (1 + wing)} ${-h * 0.1}`, ink, h * 0.3, "lash"); return; }
    const o = open, up = D`M${a} ${h * 0.14} C${-w * 0.28} ${-h * 0.62 * o} ${w * 0.18} ${-h * 0.74 * o} ${b} ${-h * 0.18}`, S = up + D` C${w * 0.34} ${h * 0.4} ${-w * 0.12} ${h * 0.54} ${a} ${h * 0.14}Z`;
    if (liner) p.t(D`M${-w * 0.1} ${-h * 0.62} C${w * 0.3} ${-h * 0.72} ${w * 0.62} ${-h * 0.5} ${b + w * 0.42} ${-h * 0.62}`, liner, h * 0.55, "lash"), p.t(D`M${w * 0.1} ${h * 0.44} C${w * 0.34} ${h * 0.36} ${w * 0.5} ${h * 0.12} ${b + w * 0.3} ${-h * 0.18}`, liner, h * 0.24, "both");
    p.d(S, white); p.in(S, (g) => {
      const c = (v) => (p.dye ? p.dye(v) : v), R = h * size, X = w * 0.02 + dx * f, Y = -h * 0.06 + dy; g.fillStyle = "rgba(60,20,80,.34)"; g.fillRect(a, -h, w, h * 0.74); g.save(); g.translate(X, Y); g.fillStyle = c(rim); g.beginPath(); g.ellipse(0, 0, R * 1.02, R * 1.1, 0, 0, 7); g.fill();
      const q = g.createLinearGradient(0, -R, 0, R); q.addColorStop(0, c(rim)); q.addColorStop(0.45, c(iris)); q.addColorStop(1, "#fff"); g.fillStyle = q; g.beginPath(); g.ellipse(0, R * 0.1, R * 0.84, R * 0.88, 0, 0, 7); g.fill(); g.fillStyle = ink; g.beginPath(); slit ? g.ellipse(0, 0, R * 0.2, R * 0.86, 0, 0, 7) : g.arc(0, 0, R * 0.4, 0, 7); g.fill(); if (glint) { g.fillStyle = "#fff"; g.beginPath(); g.arc(-R * 0.36 * f, -R * 0.42, R * 0.27, 0, 7); g.fill(); g.beginPath(); g.arc(R * 0.34 * f, R * 0.44, R * 0.13, 0, 7); g.fill(); } g.restore();
    });
    p.t(up + D` L${b + w * wing} ${-h * 0.42}`, ink, h * lid, "lash"); p.t(D`M${-w * 0.02} ${h * 0.44} C${w * 0.24} ${h * 0.42} ${w * 0.42} ${h * 0.18} ${b} ${-h * 0.14}`, ink, h * 0.13, "in"); p.t(D`M${a} ${h * 0.14} L${a - w * 0.09} ${h * 0.24}`, ink, h * 0.12, "out");
    if (crease) p.t(D`M${-w * 0.3} ${-h * 0.66 * o} C${-w * 0.02} ${-h * 0.98 * o} ${w * 0.3} ${-h * 0.86 * o} ${b * 1.05} ${-h * 0.5}`, "rgba(80,20,40,.55)", h * 0.12);
  }, f, 1);
}
const nail = (p, x, y, r, c, s = 1) => p.at(x, y, r, () => p.d(`M${-1.9 * s} ${-3 * s} Q0 ${-4.4 * s} ${1.9 * s} ${-3 * s} L${1.6 * s} ${2 * s} Q0 ${3.4 * s} ${-1.6 * s} ${2 * s}Z`, c));
// こぶし。手首が (0,0)、指先は下。棒は横向きに通る(先に棒を描いてから重ねる)。f:-1 で親指が反対
export function fist(p, col, { f = 1, s = 1, nails = null, lw = 2.6, dark = "rgba(90,10,30,.6)" } = {}) {
  p.at(0, 0, 0, () => {
    p.s("M-9 -5 C-14 2 -16 10 -14 17 L13 18 C16 10 14 2 9 -5Z", col, { lw, sh: 4, grad: 0.1 });
    for (const [x, y, w, h] of [[9.4, 19, 6.6, 15], [3.2, 20.6, 7, 17.5], [-3.8, 20.4, 7, 17.5], [-10.4, 18.4, 6.8, 15]]) p.s(D`M${x - w / 2} ${y - h * 0.42} Q${x} ${y - h * 0.66} ${x + w / 2} ${y - h * 0.42} L${x + w / 2} ${y + h * 0.3} Q${x} ${y + h * 0.64} ${x - w / 2} ${y + h * 0.3}Z`, col, { lw: lw * 0.85, sh: 3, hi: 1.6, grad: 0.16 });
    p.s("M12 5 C19 9 20 16 14 21 C8 25 0 25 -4 23 C-7 20 -4 16 0 16 C5 16 8 14 8 9Z", col, { lw: lw * 0.9, sh: 3, hi: 1.8, grad: 0.1 }); if (nails) nail(p, -2.6, 19.6, -1.5, nails, 1.1); p.t("M-9 2 Q-10 7 -9 11 M-3 3 Q-4 8 -3 12", dark, 1.6);
  }, f * s, s);
}
// ひらいた手。手首が (0,0)、指先は下。claw: 爪の長さ、grip: 0で開く 1ですぼむ
export function palm(p, col, { f = 1, s = 1, claw = 0, nails = "#ffd9d0", grip = 0, lw = 2.6, line = "rgba(90,10,30,.55)" } = {}) {
  p.at(0, 0, 0, () => {
    const F = [[-9, 17, 0.42, 15], [-3.4, 20, 0.14, 18.5], [2.8, 20.4, -0.1, 19], [8.6, 18, -0.36, 16.5]]; for (const [x, y, r, l] of F) p.at(x, y, r * (1 - grip * 0.8), () => { if (claw) p.f(D`M-3 ${l - 3} L3 ${l - 3} L${0.4 - r * 5} ${l + claw}Z`, nails, lw * 0.7); p.s(D`M-3.5 -5 C-4.2 ${l * 0.4} -3.8 ${l * 0.7} -3 ${l - 2} Q0 ${l + 2.4} 3 ${l - 2} C3.8 ${l * 0.7} 4.2 ${l * 0.4} 3.5 -5Z`, col, { lw: lw * 0.85, sh: 2.6, hi: 1.5, grad: 0.1 }); if (!claw) nail(p, 0, l - 2, 0, nails, 0.86); p.t(D`M-2.2 ${l * 0.46} Q0 ${l * 0.54} 2.2 ${l * 0.46}`, line, 1.2); });
    p.at(11, 7, -0.95 + grip * 0.5, () => { if (claw) p.f(D`M-3 12 L3 12 L2 ${16 + claw * 0.8}Z`, nails, lw * 0.7); p.s("M-4.5 -6 C-6 4 -4.4 10 -3 14 Q0 17.6 3.4 13.6 C5 8 5 2 4 -6Z", col, { lw: lw * 0.85, sh: 2.6, hi: 1.5, grad: 0.1 }); if (!claw) nail(p, 0.4, 12.4, 0, nails, 0.9); });
    p.s("M-8.5 -6 C-12 2 -14 10 -12.6 18 C-6 23 6 23.6 12 19 C15 11 13 2 8.5 -6Z", col, { lw, sh: 4, grad: 0.1 }); p.in("M-8.5 -6 C-12 2 -14 10 -12.6 18 C-6 23 6 23.6 12 19 C15 11 13 2 8.5 -6Z", () => 0); p.d("M-11.2 14 L10.8 15 L10 19.4 C5 22 -6 22 -11.4 17.6Z", col); p.t("M-8 5 Q-1 9 7 4 M-2 10 Q3 9 8 11", line, 1.3);
  }, f * s, s);
}
export { D };
