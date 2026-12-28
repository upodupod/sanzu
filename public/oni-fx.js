// 鬼札の演出。墨の筆あと、金箔、切り紙で作る。どれも戦いの動きに重ねて出し、待ち時間を作らない
import { CARDS } from "./oni-core.js";
import { CREAM, GOLD, crest, living, plate, portrait } from "./oni-art.js";
const TAU = Math.PI * 2, ease = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, seed = (n) => () => (n = (n * 16807) % 2147483647) / 2147483647, dpr = () => Math.min(2, devicePixelRatio || 1);
const node = (t, c) => { const e = document.createElement(t); if (c) e.className = c; return e; };

// ── 筆 ── かすれた一筆を (x,y) から長さ L、太さ w で右へ引く
function brush(g, x, y, L, w, col, n0 = 1, dry = 0.4) {
  const r = seed(n0 * 7919 + 13), n = Math.max(14, Math.round(w * 0.9)), wob = r() * 6; g.save(); g.strokeStyle = col; g.lineCap = "butt";
  for (let i = 0; i < n; i++) { const v = (i / (n - 1) - 0.5) * 2, edge = v * v, a = L * (0.012 + r() * 0.03 + edge * 0.05), b = L * (1 - r() * dry * (0.35 + edge * 0.65)), cut = r() < dry * 0.75 ? L * (0.45 + r() * 0.4) : L * 2, gap = L * (0.02 + r() * 0.07); g.globalAlpha = 0.62 + r() * 0.38; g.lineWidth = (w / n) * (1.5 + r() * 1.3); g.beginPath(); let up = true; for (let k = 0; k <= 22; k++) { const u = a + ((b - a) * k) / 22; if (u > cut && u < cut + gap) { up = true; continue; } const yy = y + v * w * 0.5 * (1 - 0.16 * Math.pow(u / L, 3)) + Math.sin((u / L) * 3.2 + wob) * w * 0.05; up ? g.moveTo(x + u, yy) : g.lineTo(x + u, yy); up = false; } g.stroke(); } g.restore();
}
const tex = new Map(), sprite = (k, w, h, f) => { let c = tex.get(k); if (!c) { c = node("canvas"); c.width = w; c.height = h; f(c.getContext("2d")); tex.set(k, c); } return c; };
const stroke = (col) => sprite(`一${col}`, 640, 150, (g) => brush(g, 10, 75, 620, 120, col, col.length + col.charCodeAt(1), 0.55));
// 帯。墨の下塗りに色をずらして重ね、金箔を散らす
export function band(w, h, col, n = 1) { const k = dpr(), c = node("canvas", "band"), b = sprite(`帯${col}${n}`, 860, 260, (g) => { brush(g, 6, 140, 846, 226, "#12090d", n + 3, 0.22); brush(g, 0, 124, 852, 206, col, n, 0.3); const r = seed(n * 31 + 5); for (let i = 0; i < 46; i++) { const e = r() < 0.5 ? r() * 0.24 : 1 - r() * 0.24; leafAt(g, e * 860, 30 + r() * 200, 3 + r() * 9, r() * 6, r() * 2 - 1, r); } }); c.width = w * k; c.height = h * k; c.style.width = `${w}px`; c.style.height = `${h}px`; c.getContext("2d").drawImage(b, 0, 0, c.width, c.height); return c; }
// 筆あとを、クラスを選んでいるあいだに少しずつ作っておく(戦いの途中で引っかからないように)
export function warm() { const J = [...["#12090d", "#140a10", "#c8281e", "#ffd766", "#f6ecd6"].map((c) => () => stroke(c)), ...[["#c8281e", 2], ["#1f4584", 5], ["#c8281e", 4], ["#1f4584", 7], ["#c8281e", 9]].map(([c, n]) => () => band(8, 8, c, n))], go = () => { J.shift()?.(); if (J.length) setTimeout(go, 60); }; setTimeout(go, 600); }
// 金箔ひとひら。f: 傾き(-1〜1)で明るさが変わる
const FOIL = ["#6d430d", "#a8741c", "#d9a032", "#ffd766", "#fff6cf"];
function leafAt(g, x, y, s, a, f, r) { g.save(); g.translate(x, y); g.rotate(a); g.scale(1, Math.max(0.12, Math.abs(f))); g.fillStyle = FOIL[Math.min(4, Math.floor((f + 1) * 2.5))]; g.beginPath(); g.moveTo(-s, -s * 0.4); g.lineTo(-s * 0.2, -s * (0.8 + (r ? r() * 0.4 : 0.1))); g.lineTo(s * 0.9, -s * 0.5); g.lineTo(s * 0.6, s * 0.5); g.lineTo(-s * 0.5, s * 0.7); g.fill(); g.restore(); }

// ── 散るもの ── 墨のしずく、金箔、花びら、雪の結晶
const PIECE = {
  ink(g, p, k) { const v = Math.hypot(p.vx, p.vy), q = 1 + Math.min(2.6, v / 170); g.fillStyle = p.col; g.save(); g.translate(p.x, p.y); g.rotate(Math.atan2(p.vy, p.vx)); g.beginPath(); g.ellipse(0, 0, p.s * q * (1 - k * 0.7), p.s * (1 - k * 0.85), 0, 0, 7); g.fill(); g.restore(); },
  leaf(g, p, k) { g.globalAlpha = Math.min(1, (1 - k) * 4); leafAt(g, p.x, p.y, p.s, p.a + p.t * p.w, Math.cos(p.t * p.z + p.a)); },
  petal(g, p, k) { g.globalAlpha = Math.min(1, (1 - k) * 4); g.save(); g.translate(p.x, p.y); g.rotate(p.a + p.t * p.w); g.scale(1, 0.3 + 0.7 * Math.abs(Math.cos(p.t * p.z + p.a))); const q = p.s; g.fillStyle = p.col; g.beginPath(); g.moveTo(0, -q * 1.3); g.quadraticCurveTo(q * 1.2, -q * 0.6, q * 0.35, q); g.lineTo(0, q * 0.6); g.lineTo(-q * 0.35, q); g.quadraticCurveTo(-q * 1.2, -q * 0.6, 0, -q * 1.3); g.fill(); g.restore(); },
  snow(g, p, k) { g.globalAlpha = Math.min(1, (1 - k) * 4); g.save(); g.translate(p.x, p.y); g.rotate(p.a + p.t * p.w * 0.4); g.strokeStyle = "#fff"; g.lineWidth = p.s * 0.2; g.beginPath(); for (let i = 0; i < 6; i++) { g.rotate(TAU / 6); g.moveTo(0, 0); g.lineTo(0, p.s); g.moveTo(-p.s * 0.32, p.s * 0.85); g.lineTo(0, p.s * 0.52); g.lineTo(p.s * 0.32, p.s * 0.85); } g.stroke(); g.restore(); },
};
const FALL = { ink: [620, 1.6, 0.55], leaf: [150, 3.2, 1.25], petal: [110, 2.2, 1.15], snow: [80, 2.2, 1.15] }; // 重さ、空気の重み、寿命
export class Bits {
  constructor() { this.a = []; }
  put(kind, x, y, vx, vy, s, col) { if (this.a.length < 170) this.a.push({ kind, x, y, vx, vy, s, col, a: Math.random() * TAU, w: (Math.random() - 0.5) * 9, z: 5 + Math.random() * 9, t: 0, d: FALL[kind][2] * (0.7 + Math.random() * 0.5) }); }
  burst(kind, x, y, n, v, s, col) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, q = v * (0.25 + Math.random() * 0.9); this.put(kind, x, y, Math.cos(a) * q, Math.sin(a) * q - v * 0.22, s * (0.5 + Math.random() * 0.8), Array.isArray(col) ? col[i % col.length] : col); } }
  // 画面を横切る。dir: 1なら左から
  gust(kind, y, h, w, n, s, col, dir = 1) { for (let i = 0; i < n; i++) this.put(kind, dir > 0 ? -20 - Math.random() * w * 0.7 : w + 20 + Math.random() * w * 0.7, y + (Math.random() - 0.5) * h, dir * (w * 2 + Math.random() * w * 1.6), (Math.random() - 0.4) * 90, s * (0.6 + Math.random() * 0.8), Array.isArray(col) ? col[i % col.length] : col); }
  rain(kind, w, n, s, col) { for (let i = 0; i < n; i++) this.put(kind, Math.random() * w, -20 - Math.random() * 160, (Math.random() - 0.5) * 60, 420 + Math.random() * 420, s * (0.6 + Math.random() * 0.8), col); }
  draw(g, dt) { this.a = this.a.filter((p) => (p.t += dt) < p.d); for (const p of this.a) { const [G, D] = FALL[p.kind], q = Math.exp(-D * dt); p.vx *= q; p.vy = p.vy * q + G * dt; p.x += p.vx * dt; p.y += p.vy * dt; g.globalAlpha = 1; PIECE[p.kind](g, p, p.t / p.d); } g.globalAlpha = 1; }
}
// 噛みつき: 上下から牙が閉じる。k: 0〜1
export function jaws(g, x, y, w, k) { if (k <= 0 || k >= 1) return; const o = Math.max(0, 1 - k * 2.6) * w * 0.6 + 2; g.save(); g.globalAlpha = Math.min(1, (1 - k) * 2.6); g.fillStyle = CREAM; g.strokeStyle = "#140a10"; g.lineWidth = Math.max(0.05, w * 0.03); for (const v of [-1, 1]) { g.beginPath(); g.moveTo(x - w * 0.6, y + v * (o + w * 0.3)); for (let i = 0; i <= 10; i++) g.lineTo(x - w * 0.6 + i * w * 0.12, y + v * (i & 1 ? o - w * (i % 4 === 1 ? 0.2 : 0.1) : o + w * 0.12)); g.lineTo(x + w * 0.6, y + v * (o + w * 0.3)); g.quadraticCurveTo(x, y + v * (o + w * 0.5), x - w * 0.6, y + v * (o + w * 0.3)); g.fill(); g.stroke(); } g.restore(); }
// 札から貯まり場へ飛んでいく火の玉。尾を引く
export class Motes {
  constructor() { this.a = []; }
  shoot(x, y, u, v, col, n) { for (let i = 0; i < n && this.a.length < 120; i++) this.a.push({ x, y, u: u + (Math.random() - 0.5) * 26, v: v + (Math.random() - 0.5) * 12, a: (Math.random() - 0.5) * 130, b: (Math.random() - 0.5) * 90, t: -i * 0.018, col, r: 2.6 + Math.random() * 2.4 }); }
  draw(g, dt) { this.a = this.a.filter((p) => (p.t += dt) < 0.45); g.lineCap = "round"; const at = (p, k) => { const e = k * k, s = Math.sin(k * Math.PI); return [p.x + (p.u - p.x) * e + p.a * s * 0.5, p.y + (p.v - p.y) * e + p.b * s * 0.5]; }; for (const p of this.a) { if (p.t < 0) continue; const k = p.t / 0.45, [x, y] = at(p, k), [u, v] = at(p, Math.max(0, k - 0.16)); g.strokeStyle = p.col; g.globalAlpha = Math.min(1, (1 - k) * 4); g.lineWidth = p.r * 1.7; g.beginPath(); g.moveTo(u, v); g.lineTo(x, y); g.stroke(); } g.globalAlpha = 1; }
}
// 極の札ごとの演出。g, k: 0〜1の進み, w: 札の幅, X, Y: 札から見た相手の位置
const ring = (g, r, w, col, a) => { if (r <= 0) return; g.globalAlpha = Math.max(0, a); g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); }, blob = (g, x, y, r, col, a) => { if (r <= 0) return; g.globalAlpha = Math.max(0, Math.min(1, a)); g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }, blaze = (g, x, y, s, col, a) => { g.globalAlpha = Math.max(0, Math.min(1, a)); g.fillStyle = col; g.beginPath(); g.moveTo(x, y - s * 1.7); g.quadraticCurveTo(x + s, y - s * 0.2, x, y + s * 0.8); g.quadraticCurveTo(x - s, y - s * 0.2, x, y - s * 1.7); g.fill(); };
// 筆の一筆を (x,y) を中心に a の向きで。k で引いて消える
const sweep = (g, x, y, a, L, w, col, k) => { const c = stroke(col), q = ease(k * 4), o = Math.max(0, k - 0.45) / 0.55; if (q <= 0) return; g.save(); g.translate(x, y); g.rotate(a); g.globalAlpha = 1 - o * o; if (q < 1) { g.beginPath(); g.rect(-L / 2, -w, L * q, w * 2); g.clip(); } g.drawImage(c, -L / 2, -w / 2, L, w); g.restore(); };
const SHOW = {
  makami(g, k, w, X, Y) { for (let i = 0; i < 3; i++) ring(g, w * (0.3 + (k - i * 0.12) * 3.4), 6 * (1 - k), GOLD, 1 - k); for (let i = -1; i < 2; i++) sweep(g, X * 0.8 + i * w * 0.42, Y * 0.62, 1.95, w * 2.6, w * 0.4, i ? "#140a10" : "#f6ecd6", k * 1.15 - (i + 1) * 0.07); },
  kyubi(g, k, w) { for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + k * 5, r = w * (0.4 + ease(k * 1.6) * 0.9), x = Math.cos(a) * r, y = Math.sin(a) * r * 0.8, s = w * 0.19 * (1.3 - k); blaze(g, x, y, s, "#ff7a1a", 1.2 - k); blaze(g, x, y + s * 0.2, s * 0.55, "#ffe39a", 1.2 - k); } },
  enma(g, k, w, X, Y) { const s = ease(k * 5), z = (3 - 2 * s) * w * 1.5; g.save(); g.translate(X * 0.7, Y * 0.7); g.rotate(-0.12); g.globalAlpha = Math.min(1, (1 - k) * 2.4) * s; const c = sprite("裁", 300, 300, (h) => { h.strokeStyle = h.fillStyle = "#e5311f"; h.lineWidth = 22; h.strokeRect(24, 24, 252, 252); h.font = "210px Zen,serif"; h.textAlign = "center"; h.fillText("裁", 150, 224); const r = seed(77); h.globalCompositeOperation = "destination-out"; for (let i = 0; i < 260; i++) { h.globalAlpha = r(); h.fillRect(r() * 300, r() * 300, 1 + r() * 7, 1 + r() * 3); } }); g.drawImage(c, -z / 2, -z / 2, z, z); g.restore(); },
  izanami(g, k, w) { for (let i = 0; i < 12; i++) { const x = ((i * 37) % 12) * w * 0.28 - w * 1.55, h = w * 2.4 * ease(k * 1.8 - (i % 4) * 0.1); g.globalAlpha = 0.85 * (1 - k); g.fillStyle = i & 1 ? "#12090d" : "#9fd6ff"; g.beginPath(); g.moveTo(x - w * 0.1, w * 1.1); g.quadraticCurveTo(x + Math.sin(k * 9 + i) * w * 0.2, w * 1.1 - h * 0.6, x, w * 1.1 - h); g.quadraticCurveTo(x + w * 0.12, w * 1.1 - h * 0.5, x + w * 0.1, w * 1.1); g.fill(); } },
  ungai(g, k, w, X, Y) { for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU + (i % 3) * 0.2, r = w * (0.2 + ease(k * 1.4) * (1.3 + (i % 4) * 0.4)), s = w * (0.1 + (i % 4) * 0.05); g.save(); g.translate(Math.cos(a) * r, Math.sin(a) * r); g.rotate(a + k * (i & 1 ? 7 : -5)); g.globalAlpha = Math.min(1, (1 - k) * 2); g.fillStyle = i & 1 ? "#f2fbff" : "#8fc4df"; g.beginPath(); g.moveTo(0, -s * 1.6); g.lineTo(s, s * 0.8); g.lineTo(-s * 0.9, s * 0.5); g.fill(); g.restore(); } sweep(g, X * 0.5, Y * 0.5, Math.atan2(-Y, -X), Math.hypot(X, Y), w * 0.5, "#f6ecd6", k); },
  tatarig(g, k, w, X, Y) { g.lineCap = "round"; for (let i = 0; i < 9; i++) { const q = ease(k * 2.2 - i * 0.05), a = (i - 4) * w * 0.34; for (const [c, z] of [["#12090d", 0.17], ["#d8263a", 0.05]]) { g.globalAlpha = 1 - k * k; g.strokeStyle = c; g.lineWidth = w * z * (1.2 - k); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(a * 1.8, Y * 0.4, a * 0.4 + (X + a - a * 0.4) * q, Y * q); g.stroke(); } } },
  omukade(g, k, w) { for (let i = 0; i < 26; i++) { const t = k * 1.6 - i * 0.022; if (t < 0 || t > 1.15) continue; const x = (t - 0.5) * w * 5.4, y = Math.sin(t * 13) * w * 0.55; g.strokeStyle = "#140a10"; g.lineWidth = 3.4; g.globalAlpha = 1; const s = Math.sin(i * 1.3 + k * 60) * w * 0.07; g.beginPath(); g.moveTo(x + s, y - w * 0.26); g.lineTo(x - s, y + w * 0.26); g.stroke(); blob(g, x, y, w * 0.13, "#140a10", 1); blob(g, x, y, w * 0.06, "#ff7a2e", 1); } },
  joro(g, k, w, X, Y) { const q = ease(k * 2.6); g.save(); g.translate(X, Y * 0.72); g.strokeStyle = "#fff"; g.lineWidth = 2; g.globalAlpha = Math.min(1, (1 - k) * 2); for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * w * 1.7 * q, Math.sin(a) * w * 1.7 * q); g.stroke(); } for (let r = 1; r < 6; r++) { g.beginPath(); for (let i = 0; i <= 10; i++) { const a = (i / 10) * TAU, z = (w * 1.7 * q * r) / 6, m = a - TAU / 20; if (i) g.quadraticCurveTo(Math.cos(m) * z * 0.86, Math.sin(m) * z * 0.86, Math.cos(a) * z, Math.sin(a) * z); else g.moveTo(Math.cos(a) * z, Math.sin(a) * z); } g.stroke(); } g.restore(); },
  orochi(g, k, w, X, Y) { g.lineCap = "round"; for (let i = 0; i < 8; i++) { const q = ease(k * 2.4 - i * 0.07), s = (i - 3.5) * w * 0.42, x = s * 0.5 + (X + s - s * 0.5) * q, y = Y * q; for (const [c, z] of [["#12090d", 0.2], ["#3c9a5c", 0.06]]) { g.globalAlpha = Math.min(1, (1 - k) * 2.2); g.strokeStyle = c; g.lineWidth = w * z; g.beginPath(); g.moveTo(s * 0.2, 0); g.quadraticCurveTo(s * 1.9, Y * 0.35 * q, x, y); g.stroke(); } blob(g, x, y, w * 0.16, "#12090d", (1 - k) * 2.2); blob(g, x, y, w * 0.05, "#ff5a3c", (1 - k) * 2.2); } },
  shuten(g, k, w) { ring(g, w * k * 2.2, w * 0.22 * (1 - k), "#ffd766", 1 - k); for (let i = 0; i < 26; i++) { const a = -Math.PI * (0.1 + (0.8 * ((i * 7) % 26)) / 26), v = w * (1.4 + (i % 5) * 0.5), x = Math.cos(a) * v * k * 1.5, y = Math.sin(a) * v * k * 2.4 + w * 4.4 * k * k; blob(g, x, y, w * 0.08 * (1.2 - k), i % 3 ? "#fff3cf" : "#ffd766", 1.3 - k); } },
};
// 役ごとの背景。月がのぼる、枝が伸びる、雪が積もる
const NIGHT = {
  t(g, k, w) { const y = w * (0.5 - ease(k * 2.5) * 0.62), a = Math.min(1, (1 - k) * 4); blob(g, 0, y, w * 0.36, "#fff3cf", a); blob(g, -w * 0.1, y - w * 0.06, w * 0.07, "#efd9a0", a); blob(g, w * 0.13, y + w * 0.08, w * 0.09, "#efd9a0", a); },
  h(g, k, w) { g.globalAlpha = Math.min(1, (1 - k) * 4); g.strokeStyle = "#2a0f18"; g.lineCap = "round"; const q = ease(k * 3); for (const s of [-1, 1]) for (const [a, b, z] of [[0.5, -0.05, 9], [0.36, -0.24, 5], [0.3, 0.14, 5]]) { g.lineWidth = z; g.beginPath(); g.moveTo(s * w * 0.62, 0); g.quadraticCurveTo(s * w * (0.62 - a * 0.4 * q), b * w * 0.2, s * w * (0.62 - a * q), b * w * q); g.stroke(); } },
  y(g, k, w) { g.globalAlpha = Math.min(1, (1 - k) * 4); g.fillStyle = "#f2fbff"; g.beginPath(); g.moveTo(-w * 0.6, w * 0.2); for (let i = 0; i <= 8; i++) g.quadraticCurveTo(-w * 0.6 + (i - 0.5) * w * 0.15, w * (0.17 - 0.1 * ease(k * 3) - (i % 3) * 0.02), -w * 0.6 + i * w * 0.15, w * 0.15); g.lineTo(w * 0.6, w * 0.2); g.fill(); },
};
export class Uniq {
  constructor() { this.a = []; }
  add(id, x, y, w, X, Y) { if (SHOW[id]) this.a.push({ f: SHOW[id], x, y, w, X: X - x, Y: Y - y, t: 0, d: 0.85 }); }
  yaku(y0, x, y, w) { if (NIGHT[y0]) this.a.push({ f: NIGHT[y0], x, y, w, t: 0, d: 0.85 }); }
  // 手で描いたような輪。少し開いた筆の円
  ring(x, y, w, col) { this.a.push({ f: (g, k, w) => { g.globalAlpha = 1 - k; g.strokeStyle = col; g.lineCap = "round"; for (let i = 0; i < 5; i++) { g.lineWidth = 2.4 - i * 0.3; g.beginPath(); g.arc(0, 0, w * (0.5 + k * 0.6) + i * 2.2, -0.6 + i * 0.12, -0.6 + 5.9 * ease(k * 3) - i * 0.16); g.stroke(); } }, x, y, w, t: 0, d: 0.42 }); }
  slash(x, y, a, L, w, col, d = 0.5) { this.a.push({ f: (g, k) => sweep(g, 0, 0, a, L, w, col, k), x, y, w, t: 0, d }); }
  // 大きな一撃の集中線。筆で引いたくさび
  lines(x, y, big) { if (big > 0.25) this.a.push({ f: (g, k, w) => { g.fillStyle = "#12090d"; for (let i = 0; i < 30; i++) { const a = (i / 30) * TAU + (i % 3) * 0.07, r = w * (0.75 + k * 0.5 + (i % 4) * 0.16), z = 0.018 + (i % 5) * 0.008; g.globalAlpha = (1 - k) * 0.8 * big; g.beginPath(); g.moveTo(Math.cos(a) * r, Math.sin(a) * r); g.lineTo(Math.cos(a - z) * w * 5, Math.sin(a - z) * w * 5); g.lineTo(Math.cos(a + z) * w * 5, Math.sin(a + z) * w * 5); g.fill(); } }, x, y, w: 150, t: 0, d: 0.34 }); }
  draw(g, dt) { this.a = this.a.filter((q) => (q.t += dt) < q.d); for (const q of this.a) { g.save(); g.translate(q.x, q.y); q.f(g, q.t / q.d, q.w, q.X, q.Y); g.restore(); } g.globalAlpha = 1; }
}

// ── 動く札 ── 極の札だけ、切り絵の人形をコマ撮りのように動かす
const LIVE = new Set(), CALM = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion:reduce)").matches;
const act = (s) => (s < 0 || s > 0.95 ? 0 : s < 0.13 ? ease(s / 0.13) : s < 0.6 ? 1 : 1 - ease((s - 0.6) / 0.35));
function pose(v, now) { const o = v.o, g = v.getContext("2d"), a = act((now - o.hit) / 1000); g.setTransform(v.width / 72, 0, 0, v.width / 72, 0, 0); living(g, o.id, o.m, CALM ? 0.3 : o.t0 + now / 1000, a); o.due = now + (a ? 30 : 84); }
// 札の中身。極は 光る枠・動く絵・字 の3枚重ね、珍は金の照り返しつき
export function skin(c, w) {
  const k = dpr(), W = Math.round(w * k), H = Math.round((w / 0.72) * k), one = (f) => { const e = node("canvas"); e.width = W; e.height = H; e.style.width = `${w}px`; e.style.height = `${w / 0.72}px`; const g = e.getContext("2d"); g.scale(k, k); f?.(g); return e; }, r = CARDS[c.id].r;
  if (r !== "g") return r ? [one((g) => plate(g, c, 0, 0, w)), node("i", "sheen")] : [one((g) => plate(g, c, 0, 0, w))];
  const v = one(); v.className = "live"; v.o = { id: c.id, m: c.m, t0: 3 + Math.random() * 20, hit: -9e9, due: 0 }; LIVE.add(v); pose(v, performance.now()); const top = one((g) => plate(g, c, 0, 0, w, true)); top.className = "lid"; return [node("i", "halo"), v, top, node("i", "sheen")];
}
export const liven = (e) => { const v = e?.querySelector?.(".live"); if (v) LIVE.add(v); }, strike = (e) => { const v = e?.querySelector?.(".live"); if (v) { v.o.hit = performance.now(); v.o.due = 0; } };
export function puppets(now) { let n = 0; for (const v of LIVE) { if (!v.isConnected) { if (v.o.was) LIVE.delete(v); continue; } v.o.was = 1; if (now < v.o.due || (CALM && now - v.o.hit > 1000)) continue; v.o.draw ? v.o.draw(v, now) : pose(v, now); if (++n > 2) break; } }
// カットイン。筆の帯が走り、人形が技の構えをとって、すぐ消える
export function cutin(box, c, w, skill) {
  const v = node("div", `cutin ${w ? "op" : "my"}`), k = dpr(), a = node("canvas"), t = node("div"), n = node("b"), s = node("strong"), W = box.clientWidth + 40, h = innerHeight < 640 ? 116 : 146, z = Math.round(h * 1.32); a.width = a.height = z * k; a.style.width = a.style.height = `${z}px`; const born = performance.now();
  a.o = { due: 0, hit: born, draw(e, now) { const g = e.getContext("2d"), q = (now - born) / 1000; g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, z, z); portrait(g, c.id, 0, 0, z, 5 + q * 1.6, act(q + 0.02)); e.o.due = now + 30; } }; a.o.draw(a, born); LIVE.add(a);
  n.textContent = CARDS[c.id].name; s.textContent = skill; s.dataset.s = skill; t.append(n, s); v.append(band(W, h, w ? "#1f4584" : "#c8281e", w ? 5 : 2), a, t); box.append(v); setTimeout(() => v.remove(), 840);
}
// 役の名乗り
export function yakuCall(box, y, L, name, gain, w) { const v = node("div", `call ${w ? "op" : "my"}`), ms = node("div", "ms"), s = node("strong"), p = node("p"), k = dpr(); for (const q of L) { const c = node("canvas"); c.width = c.height = 32 * k; c.style.width = c.style.height = "32px"; const g = c.getContext("2d"); g.scale(k, k); crest(g, q.m, 16, 16, 15); ms.append(c); } s.textContent = name; p.textContent = gain; v.append(band(box.clientWidth + 40, 92, w ? "#1f4584" : "#c8281e", w ? 7 : 4), ms, s, p); v.style.top = `${y}px`; box.append(v); setTimeout(() => v.remove(), 900); }
