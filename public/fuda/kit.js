// 花札の表を描く道具。短冊と、左右対称の形、放射、ぼかしの地
import { INK, TAU } from "../paper.js";
const { sin, cos } = Math;
export const I = "#160a10", W = "#fff6e4", G = "#ffc21a", R = "#e3142e";
// いつも同じ並びの乱数
export const rnd = (n) => () => (n = (n * 16807) % 2147483647) / 2147483647;
// 右側の絵を左へ写す。大文字の M L C Q Z だけの道に使う
export const mir = (d) => { let i = 0; return d.replace(/-?\d*\.?\d+/g, (n) => (i++ % 2 ? n : ` ${-n}`)); }, pr = (d, fn) => { fn(mir(d), -1); fn(d, 1); };
// 右半分の点から左右対称の形。1つ目が上のまんなか、あとは [x, y] か曲線の6つ
export const sym = (a, ...S) => { let d = `M${a.join(" ")}`; const E = [a, ...S.map((q) => q.slice(-2))], L = []; for (const q of S) d += (q.length > 2 ? "C" : "L") + q.join(" "); for (let i = S.length - 1; i >= 0; i--) { const q = S[i], [x, y] = E[i]; L.push(q.length > 2 ? `C${-q[2]} ${q[3]} ${-q[0]} ${q[1]} ${-x} ${y}` : `L${-x} ${y}`); } return d + L.join("") + "Z"; };
export const grad = (g, x, y, r, L) => { const q = g.createRadialGradient(x, y, 0, x, y, r); L.forEach((c, i) => q.addColorStop(i / (L.length - 1), c)); return q; };
// 札の全面。L: 中心から外への色
export const ground = (p, L, x = 50, y = 70, r = 120) => { p.g.fillStyle = grad(p.g, x, y, r, L); p.g.fillRect(0, 0, 100, 160); };
export const rays = (g, x, y, n, c, r = 190, k = 0.5) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < n; i++) { const a = (i / n) * TAU, b = ((i + k) / n) * TAU; g.moveTo(x, y); g.lineTo(x + cos(a) * r, y + sin(a) * r); g.lineTo(x + cos(b) * r, y + sin(b) * r); } g.fill(); };
// 短冊。kind: aka(赤に金の縁取り) ao(青に水色の縁取り) tan(橙の無地)。s: 縦書きの字
const KIND = { aka: ["#e8152f", "#ffcf3a", "#ff7a6a"], ao: ["#1c52e0", "#a6dcff", "#6fa4ff"], tan: ["#ff6f38", "", "#ffb48a"] }, NUNO = "M-14 -48L14 -48C14.8 -30 13.2 -8 14 14C14.4 26 13.8 36 14 46L7 41L0 46L-7 41L-14 46C-13.6 30 -14.8 10 -14 -10C-13.4 -24 -14.4 -36 -14 -48Z";
export const tan = (p, x = 56, y = 90, a = 0.1, kind = "tan", s = "") => {
  const { g } = p, [c, trim, hi] = KIND[kind];
  p.at(x + 2.6, y + 3.4, a, () => p.d(NUNO, "rgba(22,6,18,.38)"));
  p.at(x, y, a, () => {
    p.l("M0 -47C-7 -58 -3 -64 1 -62C6 -60 4 -53 0 -47", INK, 3.6); p.l("M0 -47C-7 -58 -3 -64 1 -62C6 -60 4 -53 0 -47", trim || G, 1.3);
    p.s(NUNO, c, { lw: 2.8, sh: 3.2, dark: 0.4, hi: 1.5, light: 0.6, grad: 0.3 });
    // 布のたるみ。暗い谷と、明るい山
    p.in(NUNO, () => { const q = g.createLinearGradient(-14, 0, 14, 0); [["rgba(60,0,50,.3)", 0], ["rgba(255,255,255,0)", 0.24], ["rgba(255,255,255,.2)", 0.4], ["rgba(255,255,255,0)", 0.6], ["rgba(60,0,50,.26)", 1]].forEach(([k, u]) => q.addColorStop(u, k)); g.fillStyle = q; g.fillRect(-16, -50, 32, 100); g.fillStyle = "rgba(60,0,50,.2)"; g.beginPath(); g.moveTo(-16, 22); g.quadraticCurveTo(0, 34, 16, 24); g.lineTo(16, 29); g.quadraticCurveTo(0, 42, -16, 28); g.fill(); });
    p.t("M-11.8 -44C-11.4 -26 -12.4 -8 -11.8 8", hi, 1.5);
    if (trim) { p.l("M-10.6 -44.4L10.6 -44.4L10.6 36L7 33.6L0 38.4L-7 33.6L-10.6 36Z", "rgba(40,0,30,.45)", 2.6); p.l("M-10.6 -44.4L10.6 -44.4L10.6 36L7 33.6L0 38.4L-7 33.6L-10.6 36Z", trim, 1.4); } else { p.l("M-10.8 36L-7 33.4L0 38L7 33.4L10.8 36", "rgba(120,20,0,.45)", 1.5); p.l("M-11 -43L11 -43", "rgba(120,20,0,.45)", 1.5); }
    if (s) { const n = [...s].length, h = Math.min(17, 78 / n); g.textAlign = "center"; g.textBaseline = "alphabetic"; g.font = `${h * 1.12}px Fude,serif`; [...s].forEach((t, i) => { const v = -43 + h * (i + 0.9); g.fillStyle = "rgba(30,0,24,.6)"; g.fillText(t, 0.9, v + 1.1); g.fillStyle = "#fffaf0"; g.fillText(t, 0, v); }); }
  });
};
