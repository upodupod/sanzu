// 和風パンクの道具: 筆、墨しぶき、網点、破れ紙、斜めに走る帯。入口・部屋・勝負の背景で使う
import { Fighter } from "./leaders.js";
import { empty, give, shed } from "./spare.js";
export const RED = "#ee1230", INK = "#0b0507", GOLD = "#ffd21f", TAU = Math.PI * 2;
export const seeded = (n) => { n = (n * 7919 + 13) % 2147483647 || 1; return () => (n = (n * 16807) % 2147483647) / 2147483647; };
const tex = new Map(); export const sprite = (k, w, h, f) => { let c = tex.get(k); if (!c) { c = Object.assign(document.createElement("canvas"), { width: w, height: h }); f(c.getContext("2d"), w, h); tex.set(k, c); } return c; };
// 動かない背景は1枚の絵にまとめて使い回す。古いものから捨てる
const backs = new Map(); shed((hard) => { empty(backs); if (hard) tex.clear(); });
export function backing(g, key, w, h, f, z = g.getTransform().a) { const k = [key, w, h, z].join(); let c = backs.get(k); if (c) backs.delete(k); else { c = Object.assign(document.createElement("canvas"), { width: Math.ceil(w * z), height: Math.ceil(h * z) }); const b = c.getContext("2d"); b.scale(z, z); f(b); } backs.set(k, c); if (backs.size > 8) backs.delete(backs.keys().next().value); g.drawImage(c, 0, 0, c.width / z, c.height / z); }
// かすれた一筆
export function brush(g, x, y, L, w, col, n0 = 1, dry = 0.4) {
  const r = seeded(n0), n = Math.max(14, Math.round(w * 0.8)), wob = r() * 6; g.save(); g.strokeStyle = col; g.lineCap = "butt";
  for (let i = 0; i < n; i++) { const v = (i / (n - 1) - 0.5) * 2, edge = v * v, a = L * (0.01 + r() * 0.03 + edge * 0.05), b = L * (1 - r() * dry * (0.35 + edge * 0.65)), cut = r() < dry * 0.75 ? L * (0.45 + r() * 0.4) : L * 2, gap = L * (0.02 + r() * 0.07); g.lineWidth = (w / n) * (1.6 + r() * 1.4); g.beginPath(); let up = true; for (let k = 0; k <= 18; k++) { const u = a + ((b - a) * k) / 18; if (u > cut && u < cut + gap) { up = true; continue; } const yy = y + v * w * 0.5 * (1 - 0.16 * (u / L) ** 3) + Math.sin((u / L) * 3.2 + wob) * w * 0.05; up ? g.moveTo(x + u, yy) : g.lineTo(x + u, yy); up = false; } g.stroke(); } g.restore();
}
export const stroke = (col, n = 1) => sprite(`筆${col}${n}`, 900, 220, (g) => brush(g, 8, 110, 880, 180, col, n, 0.5));
// 墨しぶき。r は芯の大きさ
export function splat(g, x, y, r, n, col) {
  const q = seeded(n), N = 22; g.save(); g.translate(x, y); g.fillStyle = col; g.beginPath(); const P = Array.from({ length: N }, (_, i) => { const a = (i / N) * TAU, d = r * (i % 2 ? 0.62 + q() * 0.2 : 0.85 + q() ** 3 * 1.5); return [Math.cos(a) * d, Math.sin(a) * d]; }); g.moveTo((P[N - 1][0] + P[0][0]) / 2, (P[N - 1][1] + P[0][1]) / 2); P.forEach((p, i) => { const b = P[(i + 1) % N]; g.quadraticCurveTo(p[0], p[1], (p[0] + b[0]) / 2, (p[1] + b[1]) / 2); }); g.fill();
  for (let i = 0; i < 26; i++) { const a = q() * TAU, d = r * (1.1 + q() ** 1.6 * 2), s = r * (0.03 + q() ** 3 * 0.2); g.save(); g.translate(Math.cos(a) * d, Math.sin(a) * d); g.rotate(a); g.beginPath(); g.ellipse(0, 0, s * (1 + q() * 1.6), s, 0, 0, TAU); g.fill(); g.restore(); } g.restore();
}
export const blot = (col, n) => sprite(`墨${col}${n}`, 520, 520, (g) => splat(g, 260, 260, 82, n, col));
// 網点。上から下へ粒が大きくなる
export const halftone = (col, step = 12) => sprite(`網${col}${step}`, 480, 480, (g) => { g.fillStyle = col; for (let y = 0, j = 0; y < 490; y += step * 0.86, j++) for (let x = j % 2 ? 0 : step / 2; x < 490; x += step) { g.beginPath(); g.arc(x, y, step * 0.62 * Math.sqrt(y / 480), 0, TAU); g.fill(); } });
// 青海波
export const waves = (col) => sprite(`波${col}`, 480, 480, (g) => { g.strokeStyle = col; g.lineWidth = 3; for (let y = 0, j = 0; y < 560; y += 20, j++) for (let x = j % 2 ? 0 : 40; x < 560; x += 80) for (const r of [38, 27, 16]) { g.beginPath(); g.arc(x, y, r, Math.PI, TAU); g.stroke(); } });
// ふちつきの字。max に入るまで小さくする
export function text(g, s, x, y, px, col, { max = 1e9, al = "left", rim = null, w = 0.2 } = {}) { g.textAlign = al; do g.font = `${px}px Fude,Goth,sans-serif`; while (g.measureText(s).width > max && (px -= 0.5) > 5); if (rim) { g.lineJoin = "round"; g.lineWidth = px * w; g.strokeStyle = rim; g.strokeText(s, x, y); } g.fillStyle = col; g.fillText(s, x, y); return g.measureText(s).width; }
// 星形のはじけ
export function star(g, x, y, r, n, col, a = 0, k = 0.62) { g.beginPath(); for (let i = 0; i < n * 2; i++) { const q = a + (i * Math.PI) / n, d = i % 2 ? r * k : r * (0.86 + ((i * 37) % 7) / 24); g.lineTo(x + Math.cos(q) * d, y + Math.sin(q) * d); } g.closePath(); g.fillStyle = col; g.fill(); }
// 斜めの板。sk は上の辺のずれ
export function slab(g, x, y, w, h, sk, col) { g.beginPath(); g.moveTo(x + sk, y); g.lineTo(x + w + sk, y); g.lineTo(x + w, y + h); g.lineTo(x, y + h); g.closePath(); if (col) { g.fillStyle = col; g.fill(); } }
// 色を墨に近づける。k=1 でそのまま
export const dark = (h, k) => `rgb(${[1, 3, 5].map((i, n) => Math.round(parseInt(h.slice(i, i + 2), 16) * k + [11, 5, 7][n] * (1 - k))).join()})`;
export const ease = (k) => 1 - (1 - Math.max(0, Math.min(1, k))) ** 3, pop = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2);
// 画面を横390の升目にそろえる。戻り値は [横, 縦, 倍率]
export const frame = (g, w, h) => { const s = Math.min(w / 390, h / 560); g.scale(s, s); return [w / s, h / s, s]; };
// 斜めに流れる帯
const WORDS = "三途ノ川　渡シ賃六文　喧嘩上等　地獄極楽　南無三　";
export function tape(g, x, y, W, h, a, bg, fg, off) { const c = sprite(`帯${bg}${fg}`, 1500, 64, (q) => { q.fillStyle = bg; q.fillRect(0, 0, 1500, 64); q.fillStyle = fg; q.font = "44px Fude,Goth,sans-serif"; q.textBaseline = "middle"; const w = q.measureText(WORDS).width; q.save(); q.scale(1500 / w, 1); q.fillText(WORDS, 0, 34); q.restore(); }), w = (1500 * h) / 64; g.save(); g.translate(x, y); g.rotate(a); for (let u = -(((off % w) + w) % w) - 40; u < W; u += w) g.drawImage(c, u, -h / 2, w, h); g.restore(); }
// 破れ紙の形。上下のふちがギザギザ(CSSの clip-path に使う)
export function rag(n, amp = 9, steps = 18, side = 0) { const r = seeded(n), A = [], B = []; for (let i = 0; i <= steps; i++) { const x = ((i / steps) * 100).toFixed(1); A.push(`${x}% ${(r() * amp).toFixed(1)}px`); B.unshift(`${x}% calc(100% - ${(r() * amp).toFixed(1)}px)`); } if (side) { A[0] = `${side}px 0`; B[0] = `calc(100% - ${side}px) 100%`; } return `polygon(${[...A, ...B].join()})`; }
export function dress() { const s = document.documentElement.style; [1, 2, 3, 4].forEach((n) => s.setProperty(`--rag${n}`, rag(n * 5 + 2))); for (const [k, c] of [["red", RED], ["ink", INK], ["white", "#fff"]]) s.setProperty(`--brush-${k}`, `url(${stroke(c, k.length + 2).toDataURL()})`); s.setProperty("--blot", `url(${blot(INK, 3).toDataURL()})`); }

// 入口と部屋の背景。ろくろ首だけは、のびた首が題字に隠れるので出さない。W×H の画面にそのまま描く
let hero, last = 0; shed((hard) => { if (hard && hero) { give(hero.c); hero = null; } }); const FACE = ["oni", "kapa", "kitsune", "tanu", "mukuro", "hebi", "kumo", "kaji", "tengu", "moku", "biwa", "nue"], first = Math.floor(Math.random() * FACE.length);
export function scene(g, W, H, t, home) {
  const dt = Math.min(0.1, Math.max(0, t - last)); last = t;
  if (!home) { g.fillStyle = INK; g.fillRect(0, 0, W, H); for (let x = 0; x < W; x += 480) for (let y = -40; y < H; y += 480) g.drawImage(waves("rgba(255,255,255,.05)"), x, y, 480, 480); g.save(); g.translate(W * 0.5, H * 0.02); g.rotate(-0.16); g.fillStyle = RED; g.fillRect(-W, -H * 0.2, W * 2, H * 0.36); g.drawImage(stroke(RED, 7), -W * 0.75, H * 0.08, W * 1.5, 150); g.restore(); g.globalAlpha = 0.55; g.drawImage(blot(RED, 9), W * 0.45, H * 0.62, 330, 330); g.globalAlpha = 1; return; }
  backing(g, "入口", W, H, (g) => { g.fillStyle = RED; g.fillRect(0, 0, W, H); g.drawImage(waves("rgba(120,0,16,.28)"), -40, -20, 700, 700); g.save(); g.translate(0, H); g.scale(1, -1); g.globalAlpha = 0.9; g.drawImage(halftone("#a10018", 13), 0, -20, Math.max(W, 480), H * 0.8); g.restore();
  g.fillStyle = "#fff"; g.beginPath(); g.arc(W * 0.7, H * 0.36, W * 0.33, 0, TAU); g.fill(); g.drawImage(blot(INK, 4), W * 0.2, H * 0.06, W * 1.05, W * 1.05); });
  tape(g, -30, H * 0.53, W * 1.5, 30, -0.2, INK, "#fff", t * 26); const who = (first + Math.floor(t / 9)) % FACE.length, k = t % 9; if (!hero || hero.cls !== FACE[who]) hero = new Fighter(FACE[who]); if (k < 0.1 && hero.a !== "ult") hero.act("ult"); if (k > 4.5 && k < 4.6 && !hero.a) hero.act("atk");
  const s = Math.min(1.25, H / 560), e = Math.min(1, k / 0.35), z = 1 - (1 - e) ** 3; hero.draw(g, W * 0.6 + (1 - z) * W, H * 0.79, s, true, dt, { rimw: 9 }); tape(g, -30, H * 0.72, W * 1.5, 26, 0.09, GOLD, INK, -t * 20);
}
// 決めの一瞬の集中線。(x, y) へ向かって、まわりから墨の線が刺さる。k: 0から1の濃さ
export function focus(g, w, h, x, y, k, t = 0, col = INK) { if (k <= 0) return; const R = Math.hypot(w, h), n = 34, j = Math.floor(t * 18); g.save(); g.fillStyle = col; g.beginPath(); for (let i = 0; i < n; i++) { const q = Math.abs(Math.sin((i + 1) * 91.7 + j * 13.3)), a = ((i + q * 0.7) / n) * 6.283, d = 0.03 + q * 0.035, r = Math.min(w, h) * (0.58 - 0.22 * k * q) + (1 - k) * R * 0.6; g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.lineTo(x + Math.cos(a - d) * R * 1.4, y + Math.sin(a - d) * R * 1.4); g.lineTo(x + Math.cos(a + d) * R * 1.4, y + Math.sin(a + d) * R * 1.4); } g.fill(); g.restore(); }
// 止めの一枚。いまの画面を、赤地に墨の版画のようにする
export const negative = (g, w, h) => { g.save(); for (const [op, c] of [["saturation", "#000"], ["difference", "#fff"], ["color-burn", "#8a8a8a"], ["multiply", "#ff1a38"]]) { g.globalCompositeOperation = op; g.fillStyle = c; g.fillRect(0, 0, w, h); } g.restore(); };
