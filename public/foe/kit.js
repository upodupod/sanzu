// 妖怪の部品。大きな目玉、牙、下からの光、裂けた紙、鎧の板。どの敵もここから組む
import { INK, bend, clamp, tube } from "../paper.js";
const r2 = (n) => Math.round(n * 100) / 100;
export const D = (s, ...v) => s.reduce((a, b, i) => a + b + (i < v.length ? r2(v[i]) : ""), "");
export const S = Math.sin, C = Math.cos;
export const blink = (t, n = 0) => { const q = (t + n * 1.7) % 4.6; return q > 4.46 ? 0 : q > 4.4 || q < 0.04 ? 0.4 : 1; };
// いつも同じ並びの乱数。絵の中の散らし用
export const dice = (n) => () => { n = (n * 16807) % 2147483647; return (n - 1) / 2147483646; };
// 長丸の道
export const oval = (x, y, a, b = a) => D`M${x - a} ${y} C${x - a} ${y - b * 0.5523} ${x - a * 0.5523} ${y - b} ${x} ${y - b} C${x + a * 0.5523} ${y - b} ${x + a} ${y - b * 0.5523} ${x + a} ${y} C${x + a} ${y + b * 0.5523} ${x + a * 0.5523} ${y + b} ${x} ${y + b} C${x - a * 0.5523} ${y + b} ${x - a} ${y + b * 0.5523} ${x - a} ${y}Z`;
// 折れ線をぎざぎざに裂く。Q: 点の並び、a: 裂け目の深さ
export const rip = (Q, a = 6, seed = 7, step = 11) => { const R = dice(seed), O = []; for (let i = 0; i < Q.length - 1; i++) { const [x, y] = Q[i], [u, v] = Q[i + 1], l = Math.hypot(u - x, v - y) || 1, n = Math.max(1, Math.round(l / step)); for (let k = 0; k < n; k++) { const q = (k + (k ? (R() - 0.5) * 0.6 : 0)) / n, w = k || i ? (R() - 0.5) * 2 * a : 0; O.push(D`${x + (u - x) * q - ((v - y) / l) * w} ${y + (v - y) * q + ((u - x) / l) * w}`); } } O.push(D`${Q.at(-1)[0]} ${Q.at(-1)[1]}`); return O.join(" L"); };
// 下からの光。炎や水の照り返し。col は #rrggbb
export const lit = (p, d, x, y, r, col, a = 0.6, m = "screen", q = 1) => p.in(d, (g) => { g.translate(x, y); g.scale(1, q); const k = g.createRadialGradient(0, 0, 0, 0, 0, r); k.addColorStop(0, col); k.addColorStop(1, col + "00"); g.globalAlpha = a; g.fillStyle = k; g.fillRect(-r, -r, r * 2, r * 2); }, m);
// 端を暗くして丸く見せる
export const round = (p, d, x0, x1, col = "rgba(60,8,60,1)", a = 0.5, v = 0) => p.in(d, (g) => { const k = v ? g.createLinearGradient(0, x0, 0, x1) : g.createLinearGradient(x0, 0, x1, 0); k.addColorStop(0, col); k.addColorStop(0.3, "rgba(255,255,255,1)"); k.addColorStop(0.62, "rgba(255,255,255,1)"); k.addColorStop(1, col); g.globalAlpha = a; g.fillStyle = k; g.fillRect(-400, -500, 800, 1000); }, "multiply");
// 牙。付け根が (x,y)、h がプラスで下向き、b: 先の曲がり
export const kiba = (p, x, y, w, h, b = 0, { col = "#fff4da", st = "#b9793a", lw = 2.6 } = {}) => { const T = D`M${x - w / 2} ${y} C${x - w * 0.52} ${y + h * 0.42} ${x + b - w * 0.16} ${y + h * 0.76} ${x + b} ${y + h} C${x + b + w * 0.2} ${y + h * 0.66} ${x + w * 0.52} ${y + h * 0.4} ${x + w / 2} ${y} Q${x} ${y - h * 0.12} ${x - w / 2} ${y}Z`; p.s(T, col, { lw, sh: w * 0.24, dark: 0.34, hi: Math.min(2.4, w * 0.1), grad: 0 }); p.in(T, (g) => { const k = g.createLinearGradient(0, y - h * 0.1, 0, y + h * 0.7); k.addColorStop(0, st); k.addColorStop(1, "#fff"); g.globalAlpha = 0.7; g.fillStyle = k; g.fillRect(x - w * 2, Math.min(y - 9, y + h - 9), w * 4, Math.abs(h) + 18); }, "multiply"); p.t(D`M${x - w * 0.24} ${y + h * 0.16} Q${x - w * 0.2 + b * 0.4} ${y + h * 0.5} ${x + b * 0.8 - w * 0.02} ${y + h * 0.78}`, "#fff", w * 0.15); };
// 大きな目玉。id: 部品の名前、open: 0で閉じる、slit: 縦の瞳の細さ、bar: 横長の瞳、lid: まぶたの色、art: 瞳の絵の差しかえ、spin: 瞳の回り、edge: ふちの色。いつも本体の筆から呼ぶこと
export function medama(p, id, { x = 0, y = 0, r = 40, h = 1, f = 1, tilt = 0, open = 1, dx = 0, dy = 0, size = 0.6, iris = "#ffb31a", rim = "#8a2400", core = "#fff3a8", slit = 0, bar = 0, white = "#fff3dc", vein = "#d8243c", lid = "#8a2212", low = lid, lash = INK, up = 0.62, bag = 0.84, lw = 4, edge = INK, art = null, spin = 0 } = {}) {
  if (p.rim) return; const R = r, H = r * h, n = Math.round(clamp(open) * 4), E = oval(0, 0, R, H); p.at(x, y, tilt, () => {
    p.part(id + "w", 0, 0, 0, (p) => { p.d(oval(0, 0, R + lw * 0.8, H + lw * 0.8), edge); p.s(E, white, { lw: 0, sh: R * 0.2, dark: 0.36, hi: 0, grad: 0.2 }); const q = dice(R * 7 + id.length); p.in(E, () => { for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283 + q() * 0.4, k = 0.62 + q() * 0.16, m = a + (q() - 0.5) * 0.4; p.t(D`M${C(a) * R} ${S(a) * H} Q${C(m) * R * 0.86} ${S(m) * H * 0.86} ${C(a + 0.1) * R * k} ${S(a + 0.1) * H * k}`, vein, R * 0.055, "out"); if (i % 2) p.t(D`M${C(m) * R * 0.86} ${S(m) * H * 0.86} L${C(m + 0.24) * R * 0.74} ${S(m + 0.24) * H * 0.74}`, vein, R * 0.04, "out"); } }); p.m(E, 0, H * 1.5, H * 1.4, "#f06a5a", 0.5); });
    if (n) p.in(E, () => p.part(id + "i", dx, dy, spin, (p) => {
      if (art) return art(p, R, H);
      const q = R * size, s = Math.min(q, H * 0.92), I = oval(0, 0, q, s); p.f(I, rim, R * 0.09); p.in(I, (g) => { const c = (v) => (p.dye ? p.dye(v) : v), k = g.createLinearGradient(0, -s, 0, s); k.addColorStop(0, c(rim)); k.addColorStop(0.42, c(iris)); k.addColorStop(1, c(core)); g.fillStyle = k; g.fillRect(-q, -s, q * 2, s * 2); });
      for (let i = 0; i < 26; i++) { const a = (i / 26) * 6.283; p.t(D`M${C(a) * q * 0.4} ${S(a) * s * 0.4} L${C(a) * q * 0.94} ${S(a) * s * 0.94}`, i % 2 ? rim : core, q * 0.07, i % 2 ? "in" : "out"); }
      p.l(oval(0, 0, q * 0.95, s * 0.95), rim, q * 0.12); p.d(bar ? D`M${-q * 0.78} 0 C${-q * 0.4} ${-s * bar} ${q * 0.4} ${-s * bar} ${q * 0.78} 0 C${q * 0.4} ${s * bar} ${-q * 0.4} ${s * bar} ${-q * 0.78} 0Z` : slit ? D`M0 ${-s * 0.92} C${q * slit * 1.4} ${-s * 0.3} ${q * slit * 1.4} ${s * 0.3} 0 ${s * 0.92} C${-q * slit * 1.4} ${s * 0.3} ${-q * slit * 1.4} ${-s * 0.3} 0 ${-s * 0.92}Z` : oval(0, 0, q * 0.42), "#120408");
    }));
    p.part(id + "l" + n, 0, 0, 0, (p) => { const k = n / 4, yc = 2 * H * (0.42 - k * (0.42 + up)), yl = 2 * H * (0.42 + k * (bag - 0.42)), a = R + 2, b = H + 2, U = D`M${-a} 0 C${-a} ${-b * 0.5523} ${-a * 0.5523} ${-b} 0 ${-b} C${a * 0.5523} ${-b} ${a} ${-b * 0.5523} ${a} 0 Q0 ${yc} ${-a} 0Z`, L = D`M${-a} 0 C${-a} ${b * 0.5523} ${-a * 0.5523} ${b} 0 ${b} C${a * 0.5523} ${b} ${a} ${b * 0.5523} ${a} 0 Q0 ${yl} ${-a} 0Z`;
      if (k) { p.d(oval(-R * 0.26, -H * 0.24, R * 0.13, R * 0.16), "#fff"); p.d(oval(R * 0.2, H * 0.24, R * 0.07), "rgba(255,255,255,.85)"); p.in(E, () => p.t(D`M${-a} ${4} Q0 ${yc + H * 0.34} ${a} ${4}`, "rgba(60,10,60,.4)", H * 0.34)); }
      if (low) p.s(L, low, { lw: 0, sh: 0, hi: 2, grad: 0.3 }); p.s(U, lid, { lw: 0, sh: H * 0.1, hi: 2.6, grad: 0.1 }); p.t(D`M${-a * 0.8} ${-b * 0.5} Q0 ${yc * 0.5 - b * 0.7} ${a * 0.8} ${-b * 0.5}`, "rgba(40,6,20,.55)", H * 0.07); p.t(D`M${-a - R * 0.05} ${H * 0.02} Q0 ${yc} ${a + R * 0.05} ${H * 0.02}`, lash, H * 0.17, "both"); p.t(D`M${-a} 0 Q0 ${yl} ${a} 0`, lash, H * 0.09, "both"); p.l(oval(0, 0, a, b), edge, lw); });
  }, f, 1);
}
// 鎧の板。q は左上から時計まわりの4すみ。段ごとに糸を通す
export const kozane = (p, q, rows, { sag = 5, n = 6, col = "#3b4f73", lace = "#c81a34", last = "#ffcf2e", lw = 2.8, trim = "#e0a92a" } = {}) => {
  const at = (u, v) => { const [a, b, c, d] = q, m = (i) => (a[i] * (1 - u) + b[i] * u) * (1 - v) + (d[i] * (1 - u) + c[i] * u) * v; return [m(0), m(1) + S(u * Math.PI) * sag]; }, z = (u, v) => at(u, v).map((k) => k.toFixed(1)).join(" ");
  for (let r = 0; r < rows; r++) { const a = r / rows, b = (r + 1) / rows, e = 0.02, w = Math.hypot(at(1, a)[0] - at(0, a)[0], at(1, a)[1] - at(0, a)[1]), end = r === rows - 1;
    p.s(`M${z(-e, a)} L${z(0.25, a)} L${z(0.5, a)} L${z(0.75, a)} L${z(1 + e, a)} L${z(1 + e, b + 0.03)} L${z(0.75, b + 0.03)} L${z(0.5, b + 0.03)} L${z(0.25, b + 0.03)} L${z(-e, b + 0.03)}Z`, col, { lw, sh: 4, hi: 2.2, grad: 0.24 }); let d = "", k = "", h = ""; for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; d += `M${z(u, a + (b - a) * 0.12)} L${z(u, a + (b - a) * 0.66)} `; h += `M${z(u - 0.12 / n, a + (b - a) * 0.16)} L${z(u - 0.12 / n, a + (b - a) * 0.4)} `; k += `M${z((i + 1) / n, a + (b - a) * 0.72)} L${z((i + 1) / n, b)} `; }
    p.t(d, end ? last : lace, (w / n) * 0.52, "flat"); p.t(h, "rgba(255,240,220,.45)", (w / n) * 0.14); p.t(k, "rgba(4,10,20,.65)", 1.6, "flat"); if (end && trim) p.t(`M${z(0, b)} L${z(0.25, b)} L${z(0.5, b)} L${z(0.75, b)} L${z(1, b)}`, trim, 4, "flat"); }
};
// 結び目の房、縄、鋲
export const byou = (p, x, y, r, c = "#ffcf2e") => { p.s(oval(x, y, r), c, { lw: 2.2, sh: r * 0.5, hi: 1.4, grad: 0 }); p.d(oval(x - r * 0.3, y - r * 0.32, r * 0.26), "#fff8dc"); };
// 輪郭に出ない部品。白いふちの時は描かない
export const naka = (p, ...v) => { if (!p.rim) p.part(...v); };
// 背丈をそろえる。k 倍に縮め、顔の切り抜きも合わせる
export const sized = (a, k) => ({ ...a, aim: [a.aim[0] * k, a.aim[1] * k, a.aim[2] / k], draw: (p, ...v) => p.at(0, 0, 0, () => a.draw(p, ...v), k, k) });
// 指。L: [x, y, 向き(0で上), 長さ, 太さ, 曲がり]。nail: 爪の色、n: 爪の長さ
export const yubi = (p, L, col, { nail = "#1a0a14", n = 1, lw = 3 } = {}) => { for (const [x, y, a, l, w, b = 0] of L) p.at(x, y, a, () => { p.s(tube(bend([0, w * 0.7], [b * 0.2, -l * 0.36], [b, -l * 0.7], [b * 0.6, -l]), (k) => w * (1.14 - k * 0.34)), col, { lw, sh: w * 0.34, hi: 1.8, grad: 0.2 }); p.t(D`M${b * 0.5 - w * 0.3} ${-l * 0.52} L${b * 0.5 + w * 0.3} ${-l * 0.54}`, "rgba(40,6,40,.45)", 2.2); if (nail) { const u = b * 0.6; p.s(D`M${u - w * 0.36} ${-l + w * 0.42} C${u - w * 0.44} ${-l - w * 0.1} ${u - w * 0.2} ${-l - w * 0.5 * n} ${u + b * 0.1} ${-l - w * n} C${u + w * 0.3} ${-l - w * 0.4 * n} ${u + w * 0.42} ${-l} ${u + w * 0.36} ${-l + w * 0.42} Q${u} ${-l + w * 0.1} ${u - w * 0.36} ${-l + w * 0.42}Z`, nail, { lw: lw * 0.8, sh: w * 0.2, hi: 1.6, light: 0.9, grad: 0 }); } }); };
// 関節の腕。肩 (x,y) から手 (u,v) へ。a, b: 上腕と前腕の長さ、e: ひじの向き(1 か -1)、U, V: 付け根が (0,0) で下へのびる絵。null で描かない
export const kaina = (p, id, x, y, u, v, a, b, e, U, V, s = 1) => { const d = clamp(Math.hypot(u - x, v - y), Math.abs(a - b) + 2, a + b - 1), h = Math.atan2(v - y, u - x) + Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1)) * e, X = x + C(h) * a, Y = y + S(h) * a; if (U) p.part(id + "U", x, y, h - Math.PI / 2, U, s, 1); if (V) p.part(id + "V", X, Y, Math.atan2(v - Y, u - X) - Math.PI / 2, V, s, 1); };
// 柄をにぎるこぶし。柄は (0,0) を縦に通り、手首は左。指4本が柄の手前を回り、親指が上からおさえる
export const kobusi = (p, col, { nail = "#1a0a14", dark = "rgba(40,6,40,.5)", lw = 4.2, sh = 7, grad = 0.3 } = {}) => {
  p.s("M-46 -22 C-34 -38 2 -40 20 -32 L24 32 C8 42 -30 42 -46 26 C-52 10 -52 -8 -46 -22Z", col, { lw: lw + 0.4, sh: sh + 2, hi: 4, grad });
  for (const [y, l] of [[28, 29], [11, 34], [-6, 36], [-22, 33]]) { p.s(D`M-24 ${y - 9} C-8 ${y - 13} ${l - 10} ${y - 12} ${l} ${y - 5} C${l + 5} ${y + 2} ${l - 1} ${y + 9} ${l - 10} ${y + 9} L-22 ${y + 8} C-31 ${y + 6} -32 ${y - 5} -24 ${y - 9}Z`, col, { lw, sh, hi: 3.4, light: 0.7, grad }); p.t(D`M${l - 17} ${y - 8} C${l - 12} ${y - 3} ${l - 13} ${y + 3} ${l - 18} ${y + 7}`, dark, 3.4); p.t(D`M-15 ${y - 7} C-11 ${y - 2} -11 ${y + 2} -15 ${y + 6}`, dark, 3); }
  p.s("M-44 -14 C-46 -34 -26 -48 -6 -45 C8 -43 20 -35 25 -25 C28 -17 20 -11 11 -13 C0 -17 -12 -21 -20 -15 C-24 -8 -38 -4 -44 -14Z", col, { lw, sh, hi: 3.6, light: 0.8, grad }); if (nail) p.s("M10 -36 C19 -35 27 -28 27 -21 C26 -16 19 -15 14 -18 C10 -23 8 -30 10 -36Z", nail, { lw: 2.6, sh: 3, hi: 2, grad: 0 });
};
