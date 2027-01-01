// 魂撃ちの戦場を描く道具。長さは升目(1升 = 1)。床は1回だけ描いて貼るので、まとめて塗れる物は1本の道にまとめる
import { TAU } from "../paper.js";
import { empty, shed } from "../spare.js";
const { sin, cos, PI, hypot, max, min, floor } = Math;
export const INK = "#0b0507";
export const seeded = (n) => { n = (n * 7919 + 13) % 2147483647 || 1; return () => (n = (n * 16807) % 2147483647) / 2147483647; };
export const canvas = (w, h) => Object.assign(document.createElement("canvas"), { width: max(1, Math.ceil(w)), height: max(1, Math.ceil(h)) });
const bank = new Map(); export const once = (k, w, h, f) => { let c = bank.get(k); if (!c) { c = canvas(w, h); f(c.getContext("2d"), w, h); bank.set(k, c); } return c; }; shed((hard) => hard && empty(bank)); // 抜けた後と次の試合の前に捨てる
export const pick = (r, L) => L[floor(r() * L.length)];
// 角の丸い多角形を道に足す。k: 丸み
export const soft = (q, L, k = 0.2) => { const n = L.length; for (let i = 0; i < n; i++) { const a = L[(i + n - 1) % n], b = L[i], c = L[(i + 1) % n]; q[i ? "lineTo" : "moveTo"](b[0] + (a[0] - b[0]) * k, b[1] + (a[1] - b[1]) * k); q.quadraticCurveTo(b[0], b[1], b[0] + (c[0] - b[0]) * k, b[1] + (c[1] - b[1]) * k); } q.closePath(); };
export const mid = (L) => { let x = 0, y = 0; for (const p of L) { x += p[0]; y += p[1]; } return [x / L.length, y / L.length]; };
// すき間ぶん、まんなかへ縮める
export const inset = (L, d) => { const [x, y] = mid(L); return L.map(([a, b]) => { const m = hypot(a - x, b - y) || 1, k = max(0.2, 1 - d / m); return [x + (a - x) * k, y + (b - y) * k]; }); };
// 段に積んだ石の並び。段の高さ rh、石の幅 lw、ゆがみ j
export const rows = (x0, y0, x1, y1, r, { rh = [0.8, 1.2], lw = [0.9, 1.7], j = 0.12 } = {}) => {
  const R = [], rand = ([a, b]) => a + r() * (b - a), wave = () => { const a = r() * 6, b = r() * 6; return (x) => (sin(x * 0.9 + a) + sin(x * 2.1 + b) * 0.5) * j; }; let y = y0, top = () => 0;
  while (y < y1 - 0.05) { let h = rand(rh); if (y + h > y1 - rh[0] * 0.5) h = y1 - y; const low = y + h >= y1 - 0.01 ? () => 0 : wave(); let a = x0, b = x0; while (a < x1 - 0.01) { let L = rand(lw), c = a + L, d = c + (r() - 0.5) * j * 2.4; if (c > x1 - lw[0] * 0.5) c = d = x1; R.push([[a, y + top(a)], [c, y + top(c)], [d, y + h + low(d)], [b, y + h + low(b)]]); a = c; b = d; } y += h; top = low; }
  return R;
};
// 六角の割れ目。冷えた溶岩に使う
export const hexes = (w, h, s, r0, j = 0.24) => { const R = [], key = (x, y) => { const n = sin(Math.round(x * 50) * 12.9898 + Math.round(y * 50) * 78.233 + r0) * 43758.5453, m = sin(Math.round(x * 50) * 39.3 + Math.round(y * 50) * 11.1 + r0) * 24634.6; return [x + (n - floor(n) - 0.5) * s * j * 2, y + (m - floor(m) - 0.5) * s * j * 2]; }, W = s * 1.732; let k = 0; for (let y = -s; y < h + s * 2; y += s * 1.5, k++) for (let x = k % 2 ? 0 : -W / 2; x < w + W; x += W) R.push(Array.from({ length: 6 }, (_, i) => key(x + sin((i * PI) / 3) * s, y + cos((i * PI) / 3) * s))); return R; };
// 石や板をまとめて塗る。右下の影、左上の光、色のむらの順。縁に細い墨
export function slabs(g, L, { cols, hi, lo = "rgba(6,3,14,.6)", r, k = 0.2, up = 0.035, down = 0.055, ink = "rgba(8,4,14,.55)", lw = 0.03 }) {
  const all = new Path2D(), T = cols.map(() => new Path2D()); for (const q of L) { soft(all, q, k); soft(T[floor(r() * T.length)], q, k); }
  g.save(); g.translate(down * 0.8, down); g.fillStyle = lo; g.fill(all); g.restore(); g.save(); g.translate(-up * 0.8, -up); g.fillStyle = hi; g.fill(all); g.restore(); T.forEach((q, i) => { g.fillStyle = cols[i]; g.fill(q); }); if (lw) { g.lineWidth = lw; g.strokeStyle = ink; g.stroke(all); } return all;
}
// にじんだ丸。苔や湿りに使う
export const stainAt = (g, x, y, a, b, c, q = 1) => { g.save(); g.translate(x, y); g.scale(a, b); const k = g.createRadialGradient(0, 0, 0, 0, 0, 1); k.addColorStop(0, c); k.addColorStop(0.55, c); k.addColorStop(1, c.replace(/[\d.]+\)$/, "0)")); g.globalAlpha *= q; g.fillStyle = k; g.fillRect(-1, -1, 2, 2); g.restore(); };
// でこぼこの丸
export const lump = (q, x, y, a, b, r, n = 9, j = 0.3, t = r() * 6) => { const L = Array.from({ length: n }, (_, i) => { const u = t + (i / n) * TAU, z = 1 - r() * j; return [x + cos(u) * a * z, y + sin(u) * b * z]; }); soft(q, L, 0.5); };
// 折れながらのびる線。枝分かれもする
export const crack = (r, x, y, a, len, out = [], step = 0.4) => { const L = [[x, y]]; for (let d = 0; d < len; d += step) { a += (r() - 0.5) * 1.3; x += cos(a) * step; y += sin(a) * step; L.push([x, y]); if (r() < 0.16 && len > step * 4) crack(r, x, y, a + (r() < 0.5 ? 1 : -1), len * 0.4, out, step); } out.push(L); return out; };
// 先の細い線を道に足す
export const taper = (q, L, w) => { const A = [], B = [], n = L.length; L.forEach(([x, y], i) => { const a = L[max(0, i - 1)], b = L[min(n - 1, i + 1)], m = hypot(b[0] - a[0], b[1] - a[1]) || 1, d = (w / 2) * sin(PI * min(1, 0.12 + (i / (n - 1)) * 0.88)) ** 0.7; A.push([x - ((b[1] - a[1]) / m) * d, y + ((b[0] - a[0]) / m) * d]); B.unshift([x + ((b[1] - a[1]) / m) * d, y - ((b[0] - a[0]) / m) * d]); }); [...A, ...B].forEach(([x, y], i) => q[i ? "lineTo" : "moveTo"](x, y)); q.closePath(); };
export const cracks = (g, S, w, c) => { const q = new Path2D(); for (const L of S) taper(q, L, w); g.fillStyle = c; g.fill(q); };
// 草の株。葉は先のとがった弧
export const tuft = (q, x, y, s, r) => { for (let i = -2; i < 3; i++) { const e = i * 0.17 + (r() - 0.5) * 0.12, L = s * (1 - Math.abs(i) * 0.14) * (0.8 + r() * 0.35), b = i * 0.05; q.moveTo(x + b - 0.035, y); q.quadraticCurveTo(x + b * 1.4 - 0.02 + e * 0.2, y - L * 0.6, x + b + e, y - L); q.quadraticCurveTo(x + b * 1.4 + 0.05 + e * 0.2, y - L * 0.5, x + b + 0.035, y); q.closePath(); } };
// ふちに近い所ほど出やすい点
export const rim = (r, w, h, d = 1.5) => (r() < h / (w + h) ? [r() < 0.5 ? r() * d : w - r() * d, r() * h] : [r() * w, r() < 0.5 ? r() * d : h - r() * d]);
// ざらつき。灰色のむらと点を焼いた1枚を、重ね塗りで敷く
const grain = () => once("ざらつき", 360, 360, (g) => { const r = seeded(77); g.fillStyle = "#808080"; g.fillRect(0, 0, 360, 360); for (let i = 0; i < 90; i++) { const x = r() * 360, y = r() * 360, s = 20 + r() * 60, c = r() < 0.5 ? "0,0,0" : "255,255,255"; for (const u of [0, -360, 360]) for (const v of [0, -360, 360]) { if (x + u + s < 0 || x + u - s > 360 || y + v + s < 0 || y + v - s > 360) continue; const k = g.createRadialGradient(x + u, y + v, 0, x + u, y + v, s); k.addColorStop(0, `rgba(${c},.1)`); k.addColorStop(1, `rgba(${c},0)`); g.fillStyle = k; g.fillRect(x + u - s, y + v - s, s * 2, s * 2); } } for (const c of ["rgba(0,0,0,.16)", "rgba(255,255,255,.13)"]) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 1500; i++) g.rect(r() * 360, r() * 360, 1 + r() * 1.8, 1 + r() * 1.2); g.fill(); } });
export const rough = (g, x, y, w, h, a = 0.8, mode = "overlay") => { const q = g.createPattern(grain(), "repeat"); q.setTransform(new DOMMatrix().scale(1 / 60)); g.save(); g.globalCompositeOperation = mode; g.globalAlpha = a; g.fillStyle = q; g.fillRect(x, y, w, h); g.restore(); };
// 縦、横のぼかし
export const fadeTo = (g, x, y, w, h, L, side = 0) => { const q = side ? g.createLinearGradient(x, 0, x + w, 0) : g.createLinearGradient(0, y, 0, y + h); L.forEach((c, i) => q.addColorStop(i / (L.length - 1), c)); g.fillStyle = q; g.fillRect(x, y, w, h); };
export const halo = (g, x, y, r, c, a = 1, mode = "lighter") => { g.save(); g.globalCompositeOperation = mode; g.globalAlpha *= a; const k = g.createRadialGradient(x, y, 0, x, y, r); k.addColorStop(0, `rgba(${c},1)`); k.addColorStop(0.35, `rgba(${c},.35)`); k.addColorStop(1, `rgba(${c},0)`); g.fillStyle = k; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); };
// もみじの葉。1枚の絵を回して貼る
export const maple = (n) => once(`もみじ${n}`, 64, 64, (g) => { g.translate(32, 35); g.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + (i / 10) * TAU, d = i % 2 ? 10 : i === 0 ? 30 : i === 4 || i === 6 ? 18 : 27; g.lineTo(cos(a) * d, sin(a) * d); } g.closePath(); g.lineJoin = "round"; g.lineWidth = 5; g.strokeStyle = "rgba(11,5,7,.7)"; g.stroke(); const c = ["#d9432a", "#e8852a", "#a8203a"][n]; g.fillStyle = c; g.fill(); g.lineWidth = 1.6; g.strokeStyle = "rgba(255,220,170,.5)"; g.beginPath(); for (const i of [0, 2, 4, 6, 8]) { const a = -PI / 2 + (i / 10) * TAU; g.moveTo(0, 0); g.lineTo(cos(a) * 17, sin(a) * 17); } g.moveTo(0, 0); g.lineTo(0, 24); g.stroke(); });
