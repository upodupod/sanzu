// 魂撃ちの絵。本番も、力の見本も、同じものを描く
import { GEM, ULT, fogAt, orbs, ring, vents } from "./tama-core.js";
import { LEAD, chibi, dummy, drum, mite, wisp } from "./chibi.js";
import { look } from "./skin.js";
import { face } from "./leaders.js";
import { air } from "./tama-place.js";
import { floorOf } from "./scene/ba-floor.js";
import { rope, vista } from "./scene/ba-soto.js";
import { gate, jewel, pot, shade, wall } from "./scene/ba-wall.js";
import { blast, embers, mark, river, warm } from "./scene/ba-fx.js";
import { aura, boss, evoBullet, miasma, sky, streak } from "./tama-evo-art.js";
import { kinMan, kinPool } from "./tama-kin-art.js";
import { INK, RED, GOLD, TAU, seeded, sprite, text, slab, ease } from "./punk.js";
export { GOLD };
export const disc = (g, x, y, r) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, 7); g.fill(); };
// 場所の色。観客の前の列と後ろの列
const PLACE = { haka: { d: "#272b43", n: "#444a6b" }, kawa: { d: "#143742", n: "#275d6c" }, goku: { d: "#430e19", n: "#74202f" }, torii: { d: "#2c1d4b", n: "#4e3a7c" }, hozuki: { d: "#18332a", n: "#31594a" } };
const poly = (g, L, fill, lw = 0, st = INK) => { g.beginPath(); L.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); if (lw) { g.lineWidth = lw; g.strokeStyle = st; g.stroke(); } if (fill) { g.fillStyle = fill; g.fill(); } };
const spike = (g, x, y, r, n, k, a) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const q = a + (i * Math.PI) / n, d = i % 2 ? r * k : r * (0.86 + ((i * 37) % 7) / 24); g.lineTo(x + Math.cos(q) * d, y + Math.sin(q) * d); } g.closePath(); };
// 床。重いので1回だけ描き、倒れた跡や焦げ跡も重ねていく。まわりは縁の縄まで。その外は透けて、景色が見える
const EDGE = 0.32;
export class Floor {
  constructor(w, h, stage, scale, demo, odd) {
    const M = demo ? 0 : EDGE; if (!demo) scale = Math.min(76, Math.sqrt(1.62e6 / ((w + M * 2) * (h + M * 2)))); const c = Object.assign(document.createElement("canvas"), { width: Math.ceil((w + M * 2) * scale), height: Math.ceil((h + M * 2) * scale) }), g = c.getContext("2d", { alpha: false }); Object.assign(this, { w, h, stage, scale, M, c, g }); g.scale(scale, scale); g.translate(M, M);
    g.save(); g.beginPath(); g.rect(0, 0, w, h); g.clip(); floorOf(g, stage, w, h, seeded(w * 7 + h), odd, demo); g.restore(); if (!demo) { rope(g, w, h, odd?.[2] || GOLD); warm(); }
  }
  stain(x, y, r, col, n = 1, a = 0.85) { const { g } = this; g.save(); g.beginPath(); g.rect(0, 0, this.w, this.h); g.clip(); mark(g, x, y, r, col, n, a); g.restore(); }
}
// 外の景色。いま映っている広さを座標から出す。勝負が決まった時の傾きの間は、前の広さのまま
let around = null;
function outside(g, S, w, h, time) {
  const m = g.getTransform(), q = g.canvas, x = Math.max(-m.e, q.width - m.e - w * m.a) / m.a; if (!around || around.id !== S.stage || around.w !== w || around.h !== h || Math.abs(m.b) < 1e-6) around = { id: S.stage, w, h, x: Math.max(0.25, x) + 1.2, y: Math.max(1.35, (m.f - 58) / m.d) + 1.2, d: Math.max(0.6, (q.height - m.f) / m.d - h) + 1.2 };
  const L = vista(g, S.stage, w, h, around.x, around.y, around.d, x > EDGE || Math.abs(m.b) > 1e-6); g.globalCompositeOperation = "lighter"; L.forEach(([x, y, r], i) => { if (m.d * (y + r) + m.f < 58) return; g.globalAlpha = 0.09 + Math.sin(time * 5 + i * 2.1) * 0.07; g.drawImage(lampLight(), x - r, y - r, r * 2, r * 2); }); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
}
const lampLight = () => sprite("景色の明かり", 96, 96, (g) => { const q = g.createRadialGradient(48, 48, 0, 48, 48, 48); q.addColorStop(0, "rgba(255,190,96,1)"); q.addColorStop(0.4, "rgba(255,140,50,.36)"); q.addColorStop(1, "rgba(255,110,30,0)"); g.fillStyle = q; g.fillRect(0, 0, 96, 96); });
// 柵の外の観客。亡者たちが揺れ、だれかが倒れると、倒した人の色の灯を振って沸く。1人ずつ絵にしておき、貼るだけ
const FAN = [
  (g, o, i) => { o((q) => { q.moveTo(16, 132); q.lineTo(16, 62); q.arc(50, 58, 34, Math.PI, 0); q.lineTo(84, 132); }); g.fillStyle = "#fff"; g.beginPath(); g.moveTo(36, 36); g.lineTo(50, 12); g.lineTo(64, 36); g.fill(); i(38, 64); i(62, 64); },
  (g, o, i) => { o((q) => { q.moveTo(12, 132); q.lineTo(18, 60); q.lineTo(24, 14); q.lineTo(40, 34); q.lineTo(60, 34); q.lineTo(76, 14); q.lineTo(82, 60); q.lineTo(88, 132); }); i(38, 66, 1); i(62, 66, 1); },
  (g, o) => { o((q) => { q.moveTo(50, 6); q.lineTo(92, 74); q.lineTo(74, 68); q.lineTo(62, 78); q.lineTo(50, 68); q.lineTo(38, 78); q.lineTo(26, 68); q.lineTo(8, 74); }); o((q) => { q.moveTo(43, 74); q.lineTo(57, 74); q.lineTo(57, 132); q.lineTo(43, 132); }); g.fillStyle = "#fff"; disc(g, 50, 50, 11); g.fillStyle = INK; disc(g, 51, 51, 5); },
  (g, o) => { o((q) => { q.moveTo(8, 132); q.quadraticCurveTo(12, 98, 26, 92); q.arc(50, 60, 32, 2.4, 0.74); q.quadraticCurveTo(88, 98, 92, 132); }); g.fillStyle = "#fff"; disc(g, 50, 58, 15); g.fillStyle = RED; disc(g, 50, 59, 8); g.fillStyle = INK; disc(g, 50, 59, 4); },
  (g, o, i) => { o((q) => { q.moveTo(14, 132); q.lineTo(22, 66); q.lineTo(18, 14); q.lineTo(40, 36); q.lineTo(60, 36); q.lineTo(82, 14); q.lineTo(78, 66); q.lineTo(86, 132); }); i(38, 62, 1); i(62, 62, 1); g.fillStyle = "#fff"; g.beginPath(); g.moveTo(42, 78); g.lineTo(58, 78); g.lineTo(50, 88); g.fill(); },
  (g, o) => { o((q) => { q.ellipse(50, 66, 34, 44, 0, 0, TAU); }, "#e8541c"); g.strokeStyle = "#8d2508"; g.lineWidth = 4; for (const y of [44, 60, 76, 92]) { g.beginPath(); g.ellipse(50, y, 32, 6, 0, 0, Math.PI); g.stroke(); } g.fillStyle = INK; g.fillRect(34, 16, 32, 10); g.fillRect(34, 106, 32, 10); g.fillStyle = "#fff3b0"; disc(g, 38, 56, 7); disc(g, 62, 56, 7); g.fillStyle = INK; disc(g, 39, 57, 3); disc(g, 63, 57, 3); },
];
const fan = (n, c) => sprite(`客${n}${c}`, 100, 132, (g) => { const eye = (x, y, slant) => { g.fillStyle = "#fff"; g.beginPath(); if (slant) { const s = x < 50 ? 1 : -1; g.moveTo(x - s * 9, y - 7); g.lineTo(x + s * 8, y + 2); g.lineTo(x - s * 5, y + 5); } else g.ellipse(x, y, 5, 7, 0, 0, TAU); g.fill(); }; FAN[n](g, (f, col = c) => { g.beginPath(); f(g); g.closePath(); g.lineJoin = "round"; g.lineWidth = 9; g.strokeStyle = INK; g.stroke(); g.fillStyle = col; g.fill(); }, eye); });
// roar: 0〜1 の沸き具合。hue: 振る灯の色。x0, x1: 映っている幅
export function crowd(g, S, time, roar, hue, x0, x1) {
  const p = S.stage ? PLACE[S.stage] : S, y = -0.4, amp = 0.03 + roar * 0.13, sp = 2.6 + roar * 9; g.save(); g.beginPath(); g.rect(x0 - 1, y - 9, x1 - x0 + 2, 9); g.clip();
  const lit = new Path2D(); for (const [row, gap, size, dy, c] of [[1, 0.66, 0.66, -0.3, p.d], [0, 0.76, 0.78, 0, p.n]]) for (let k = Math.floor((x0 - 1) / gap); k * gap < x1 + 1; k++) {
    const h = Math.abs(Math.imul(k * 2 + row + 77, 2654435761) >> 8), n = h % 13 === 0 ? 5 : h % 5, x = k * gap + row * 0.4 + ((h >> 4) % 10) * 0.012, b = Math.abs(Math.sin(time * sp * (0.8 + ((h >> 6) % 5) * 0.1) + h)) * amp * (1 + (h % 3) * 0.3), Y = y + dy - size * 0.76 - b;
    g.drawImage(fan(n, c), x, Y, size, size * 1.32);
    if (hue && roar > 0.08 && h % 2) { const a = Math.sin(time * 9 + h) * 0.55, L = 0.62 * Math.min(1, roar * 3); const X = x + size * 0.95, V = Y + size * 0.62; lit.moveTo(X, V); lit.lineTo(X + Math.sin(a) * L, V - Math.cos(a) * L); }
  }
  if (hue && roar > 0.08) { g.lineCap = "round"; for (const [w, q] of [[0.23, INK], [0.14, hue], [0.05, "#fff"]]) { g.lineWidth = w; g.strokeStyle = q; g.stroke(lit); } }
  g.restore();
}
export function crown(g, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.moveTo(-0.42, 0.2); g.lineTo(-0.48, -0.26); g.lineTo(-0.2, -0.02); g.lineTo(0, -0.38); g.lineTo(0.2, -0.02); g.lineTo(0.48, -0.26); g.lineTo(0.42, 0.2); g.closePath(); g.lineJoin = "round"; g.lineWidth = 0.22; g.strokeStyle = INK; g.stroke(); g.fillStyle = GOLD; g.fill(); g.restore(); }
// 太刀の軌跡。先へ行くほど太い、墨の一振り
export const slash = (g, L, dt) => L.filter((c) => {
  if ((c.t -= dt) <= 0) return false; const k = c.t / 0.2, w = c.full ? 3.15 : 1.25, to = -w + 2 * w * Math.min(1, (1 - k) * 2.6), from = Math.max(-w, to - (c.full ? 4.6 : 2.3)), thin = Math.min(1, k * 1.7); g.save(); g.translate(c.x, c.y); g.rotate(c.a); const moonlet = (r0, r1, col) => { g.beginPath(); for (let i = 0; i <= 18; i++) { const a = from + ((to - from) * i) / 18; g.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); } for (let i = 18; i >= 0; i--) { const q = i / 18, a = from + (to - from) * q, r = r1 - (r1 - r0) * q ** 0.7 * thin; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fillStyle = col; g.fill(); };
  moonlet(c.q * 0.42, c.q + 0.1, INK); moonlet(c.q * 0.5, c.q + 0.02, c.col); moonlet(c.q * 0.8, c.q - 0.03, "#fff"); g.restore(); return true;
});
// 爆発。煙と火のコマを貼り、白い輪を広げる
export const halo = blast;

// 絡新婦の奥義。張りめぐらせた大きな巣
function web(g, c, time, col) {
  const age = ULT.rei.t - c.t, k = ease(age / ULT.rei.arm), r = c.r * k, on = age >= ULT.rei.arm; g.save(); g.translate(c.x, c.y); g.rotate(0.2 + (1 - k) * 1.5); g.globalAlpha = Math.min(1, c.t * 3); g.fillStyle = "rgba(24,6,38,.62)"; spike(g, 0, 0, r * 1.06, 12, 0.86, 0); g.fill(); const N = 12, at = (i, d) => [Math.cos((i / N) * TAU) * d, Math.sin((i / N) * TAU) * d];
  const lines = () => { g.beginPath(); for (let i = 0; i < N; i++) { g.moveTo(0, 0); g.lineTo(...at(i, r * (i % 2 ? 0.93 : 1.08))); } for (let q = 1; q <= 4; q++) { const d = (r * q) / 4.3; g.moveTo(...at(0, d)); for (let i = 0; i < N; i++) g.quadraticCurveTo(...at(i + 0.5, d * 0.8), ...at(i + 1, d)); } g.stroke(); }; g.lineJoin = "round"; g.lineWidth = 0.17; g.strokeStyle = INK; lines(); g.lineWidth = 0.075; g.strokeStyle = on && Math.sin(time * 14) > 0.4 ? "#d6ff7a" : "#fff"; lines(); g.lineWidth = 0.12; g.strokeStyle = col; g.setLineDash([0.4, 0.22]); g.lineDashOffset = time * 1.5; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); g.setLineDash([]); g.restore();
}
// 骸の奥義。赤い予告の線のあと、骨の大太刀が端から端まで走る
function lane(g, L, w, h, time) {
  const len = Math.hypot(w, h) + 2, k = L.t / L.T; g.save(); g.beginPath(); g.rect(-0.4, -0.4, w + 0.8, h + 0.8); g.clip(); g.translate(L.x, L.y); g.rotate(L.a); const W2 = L.w;
  if (k < 1) { g.globalAlpha = 0.3; g.fillStyle = RED; g.fillRect(-0.6, -W2, len, W2 * 2); g.globalAlpha = 0.55; g.fillRect(-0.6, -W2 * k, len, W2 * 2 * k); g.globalAlpha = 1; g.lineWidth = 0.13; g.strokeStyle = k > 0.7 && Math.sin(time * 50) > 0 ? "#fff" : GOLD; g.setLineDash([0.5, 0.26]); g.lineDashOffset = -time * 6; g.strokeRect(-0.6, -W2, len, W2 * 2); g.setLineDash([]); g.fillStyle = "rgba(255,255,255,.8)"; for (let x = ((time * 9) % 2) + 0.6; x < len; x += 2) { g.beginPath(); g.moveTo(x, -0.5); g.lineTo(x + 0.6, 0); g.lineTo(x, 0.5); g.lineTo(x + 0.2, 0); g.fill(); } }
  else { const a = (L.t - L.T) / 0.4, u = ease(a * 5), thin = 1 - ease((a - 0.2) / 0.8), X = len * u, Y = W2 * 1.12 * thin, blade = (z, c, o = 0) => { g.fillStyle = c; g.beginPath(); g.moveTo(-0.9, Y * 0.2 * z); g.quadraticCurveTo(X * 0.5, Y * z + o, X * 0.96, -Y * 0.35 * z); g.lineTo(X, -Y * z); g.quadraticCurveTo(X * 0.5, -Y * z * 0.9, -0.9, -Y * 0.35 * z); g.fill(); }; blade(1.16, INK); blade(1, "#5fe0ff"); blade(0.74, "#fff"); g.lineWidth = 0.09 * thin; g.strokeStyle = "#8fa3b0"; g.beginPath(); g.moveTo(0, -Y * 0.1); g.quadraticCurveTo(X * 0.5, Y * 0.2, X * 0.94, -Y * 0.6); g.stroke(); }
  g.restore();
}
// 鞍馬の羽。投げた人の色で、芯は白。その場で回る時は風車のようになる
const QUILL = new Path2D("M-0.62 0 L-0.3 -0.06 Q-0.1 -0.3 0.62 -0.03 L0.62 0.03 Q-0.1 0.3 -0.3 0.06Z");
function quill(g, b, c, time) {
  const v = Math.hypot(b.vx, b.vy), k = Math.min(1.35, b.r / 0.24), spin = v < 1.5, a = spin ? time * 24 : Math.atan2(b.vy, b.vx); g.save(); g.translate(b.x, b.y);
  if (!spin) { g.rotate(a); g.globalAlpha *= 0.4; g.fillStyle = c; const L = v * 0.13; g.beginPath(); g.moveTo(0, -0.13 * k); g.lineTo(-L, 0); g.lineTo(0, 0.13 * k); g.fill(); g.globalAlpha /= 0.4; g.rotate(Math.sin(time * 26 + b.x) * 0.14); } else { g.lineWidth = 0.07; g.strokeStyle = "rgba(255,255,255,.7)"; g.beginPath(); g.arc(0, 0, 0.62 * k, a, a + 2); g.moveTo(-0.62 * k * Math.cos(a), -0.62 * k * Math.sin(a)); g.arc(0, 0, 0.62 * k, a + 3.14, a + 5.14); g.stroke(); }
  g.scale(k, k); g.lineJoin = "round"; for (let n = 0; n < (spin ? 3 : 1); n++) { g.save(); g.rotate(spin ? a + n * 2.094 : 0); if (spin) g.translate(0.34, 0); g.lineWidth = 0.17; g.strokeStyle = INK; g.stroke(QUILL); g.fillStyle = c; g.fill(QUILL); g.fillStyle = "#fff"; g.beginPath(); g.moveTo(-0.52, 0); g.lineTo(0.56, -0.045); g.lineTo(0.56, 0.045); g.fill(); g.restore(); } g.restore();
}
// 天狗颪。床をけずって進む竜巻
export function twister(g, x, y, r, time, c) {
  const N = 7, H = 2.5; g.fillStyle = "rgba(11,5,7,.45)"; g.beginPath(); g.ellipse(x, y + 0.12, r * 1.05, r * 0.46, 0, 0, TAU); g.fill(); g.lineCap = "round";
  for (const back of [1, 0]) for (let i = 0; i < N; i++) { const k = i / (N - 1), R = r * (0.34 + 0.96 * k ** 1.2), X = x + Math.sin(time * 8 - k * 4 + x) * 0.16 * k, Y = y + 0.1 - k * H * r, a = time * (15 - k * 6) + i * 1.9; for (const [lw, col] of [[0.27, INK], [0.16, back ? "#0f7f64" : i % 2 ? "#fff" : c]]) { g.lineWidth = lw; g.strokeStyle = col; g.beginPath(); g.ellipse(X, Y, R, R * 0.3, 0, back ? Math.PI : 0, back ? TAU : Math.PI); g.stroke(); } if (!back) { g.lineWidth = 0.06; g.strokeStyle = "#5dffd0"; g.beginPath(); g.ellipse(X, Y, R * 0.93, R * 0.27, 0, a % 2.4, (a % 2.4) + 0.7); g.stroke(); } }
  g.lineWidth = 0.09; g.strokeStyle = "#fff"; for (let i = 0; i < 3; i++) { const a = time * 9 + i * 2.1; g.beginPath(); g.ellipse(x, y + 0.12, r * 1.25, r * 0.5, 0, a, a + 0.8); g.stroke(); }
}
// 着地の風。床に渦が広がる
export const swirl = (g, L, dt) => L.filter((q) => {
  if ((q.t += dt) > 0.36) return false; const k = q.t / 0.36, r = q.r * (0.45 + ease(k * 1.4) * 0.65), w = 1 - k; g.save(); g.translate(q.x, q.y); g.scale(1, 0.82); g.lineCap = "round"; for (let i = 0; i < 4; i++) { const a = i * 1.571 + q.x + k * 3.2; for (const [lw, c, z] of [[0.46, INK, 0], [0.32, q.col, 0], [0.13, "#fff", 0.04]]) { g.lineWidth = lw * w; g.strokeStyle = c; g.beginPath(); for (let n = 0; n <= 8; n++) { const u = n / 8; g.lineTo(Math.cos(a + u * 1.5) * (r * (0.55 + 0.45 * u) - z), Math.sin(a + u * 1.5) * (r * (0.55 + 0.45 * u) - z)); } g.stroke(); } } g.restore(); return true;
});
// S: 場の全部。who は人、men はお供、b は弾、lobs は投げた爆弾、mines は地雷、pools は床に残るもの。an は動きの覚え
// 水にもぐっている河童。泡と波紋だけが進む
const under = (g, p, c, time) => { for (const k of [0, 0.5]) { const u = (time * 2.2 + k) % 1; g.globalAlpha = 1 - u; g.lineWidth = 0.13; g.strokeStyle = c; g.beginPath(); g.ellipse(p.x, p.y + 0.2, 0.3 + u * 0.8, 0.18 + u * 0.5, 0, 0, TAU); g.stroke(); } g.globalAlpha = 1; for (let k = 0; k < 4; k++) { const u = (time * 3 + k * 0.27) % 1, x = p.x + Math.sin(k * 2.3) * 0.4, y = p.y + 0.2 - u * 0.6; g.fillStyle = INK; disc(g, x, y, 0.15 * (1 - u * 0.4)); g.fillStyle = "#c9f6ff"; disc(g, x, y, 0.1 * (1 - u * 0.4)); } };
export function paint(g, S, time, dt = 0.016) {
  const { w, h, cols } = S, F0 = S.floor; if (F0.M) outside(g, S, w, h, time); g.drawImage(F0.c, -F0.M, -F0.M, w + F0.M * 2, h + F0.M * 2); S.fans?.(); if (S.world.river) river(g, w, S.world.river, time); air(g, S.stage, w, h, time, S.world); S.under?.(); const V = S.world.hell ? vents(S.world, S.t) : [];
  for (const [x, y, r, k] of V) { if (k >= 1) continue; const on = k > 0.65 && Math.sin(time * 40) > 0; g.fillStyle = "rgba(255,90,20,.25)"; disc(g, x, y, r); g.fillStyle = on ? "#fff" : "#ff5a1f"; disc(g, x, y, r * k); g.fillStyle = "#24070e"; disc(g, x, y, r * k - 0.12); g.lineWidth = 0.12; g.strokeStyle = on ? "#fff" : GOLD; g.setLineDash([0.34, 0.2]); g.lineDashOffset = -time; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.setLineDash([]); g.fillStyle = on ? "#fff" : GOLD; poly(g, [[x - 0.1, y - 0.42], [x + 0.1, y - 0.42], [x + 0.06, y + 0.12], [x - 0.06, y + 0.12]], g.fillStyle); disc(g, x, y + 0.3, 0.09); }
  for (const L of S.lanes || []) lane(g, L, w, h, time);
  for (const c of S.pools) { if (c.kind > 2) { kinPool(g, c, S, time); continue; } if (c.kind === 2) { g.save(); g.beginPath(); g.rect(0, 0, w, h); g.clip(); web(g, c, time, cols[c.by]); g.restore(); continue; } if (!c.kind && S.st[c.by]?.E?.kiri) { miasma(g, c, time); continue; } const a = Math.min(1, c.t * 1.4); g.globalAlpha = a * 0.8; if (c.kind) { const z = c.r * 1.1; g.save(); g.translate(c.x, c.y); g.rotate(c.x); g.drawImage(embers(), -z, -z, z * 2, z * 2); g.restore(); g.globalAlpha = a; for (let k = 0; k < 5; k++) { const q = k * 2.4 + c.x, z = c.r * (0.2 + (k % 3) * 0.24); wisp(g, c.x + Math.cos(q) * z, c.y + Math.sin(q) * z, 0.15 + Math.sin(time * 9 + k * 2) * 0.03, "#ffb21f", time + k); } } else { g.fillStyle = INK; for (let k = 0; k < 6; k++) disc(g, c.x + Math.cos(k * 1.05 + time * 0.6) * c.r * 0.5, c.y + Math.sin(k * 1.05 + time * 0.6) * c.r * 0.5, c.r * 0.56); g.fillStyle = "#8ee81f"; for (let k = 0; k < 6; k++) disc(g, c.x + Math.cos(k * 1.05 + time * 0.6) * c.r * 0.5, c.y + Math.sin(k * 1.05 + time * 0.6) * c.r * 0.5, c.r * 0.48); g.fillStyle = "#d9ff8a"; for (let k = 0; k < 3; k++) disc(g, c.x + Math.cos(k * 2.1 + time) * c.r * 0.45, c.y + Math.sin(k * 2.1 + time) * c.r * 0.45, 0.09); } g.globalAlpha = 1; }
  for (const m of S.mines) { g.globalAlpha = (m.by === S.me || S.ours?.(m.by) ? 1 : 0.65) * (m.on ? 1 : 0.5); g.fillStyle = INK; spike(g, m.x, m.y, 0.4, 8, 0.7, 0.2); g.fill(); g.fillStyle = cols[m.by]; disc(g, m.x, m.y, 0.22); g.fillStyle = m.on && Math.sin(time * 9 + m.x) > 0 ? "#fff" : INK; disc(g, m.x, m.y, 0.1); g.globalAlpha = 1; }
  S.evo?.under(g, time); S.evo?.kin.under(g, S, time);
  // 爆弾が落ちる場所は、投げた瞬間から床に見える
  for (const q of S.souls || []) soul(g, q.x, q.y, q.k, cols[q.i], S.ours(q.i), S.helpR, time);
  for (const b of S.lobs) { const k = Math.min(1, b.t / b.T), c = b.by === S.me ? "#fff" : S.team || S.ours?.(b.by) ? cols[b.by] : "#ff3a1f"; g.globalAlpha = 0.16; g.fillStyle = c; disc(g, b.x, b.y, b.r); g.globalAlpha = 0.34; disc(g, b.x, b.y, b.r * k); g.globalAlpha = 1; g.strokeStyle = b.ult ? GOLD : cols[b.by]; g.lineWidth = b.ult ? 0.14 : 0.1; g.setLineDash([0.4, 0.22]); g.lineDashOffset = -time * 2; g.beginPath(); g.arc(b.x, b.y, b.r, 0, 7); g.stroke(); g.setLineDash([]); }
  if (S.gem) { const [x, y, left] = S.gem; jewel(g, x, y, left <= 0, left <= 0 ? 1 : Math.max(0, 1 - left / GEM), time); }
  if (S.heart) { const [x, y] = S.heart, k = 0.4 * (1 + Math.max(0, Math.sin(time * 6)) * 0.18); g.fillStyle = "#fff"; spike(g, x, y, k * 2, 12, 0.76, time); g.fill(); g.fillStyle = INK; const H = (z) => { g.beginPath(); g.moveTo(x, y + z * 1.1); g.bezierCurveTo(x - z * 2, y - z * 0.2, x - z * 0.9, y - z * 1.5, x, y - z * 0.45); g.bezierCurveTo(x + z * 0.9, y - z * 1.5, x + z * 2, y - z * 0.2, x, y + z * 1.1); g.fill(); }; H(k * 1.22); g.fillStyle = RED; H(k * 0.9); }
  // 糸。絡新婦と子蜘蛛をつなぐ
  g.lineWidth = 0.035; g.strokeStyle = "rgba(255,255,255,.35)"; for (const m of S.men) { if (m.k) continue; const p = S.who.find((p) => p.i === m.by); if (p && Math.hypot(p.x - m.x, p.y - m.y) < 7) { g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(m.x, m.y); g.stroke(); } }
  const stage = S.stage || "haka", all = S.graves.map(([x, y]) => ({ y: y + 0.55, d: () => wall(g, stage, x, y, (x * 7 + y * 3) % 12) })); shade(g, S.graves);
  (S.world.gate || []).forEach(([a, b, c, d], k) => { for (const [x, y] of [[a, b], [c, d]]) all.push({ y, d: () => gate(g, x, y, k, time) }); }); for (const q of S.pots || []) all.push({ y: q.y + 0.1, d: () => pot(g, q.x, q.y, q.k, ease(q.k), time) });
  S.evo?.kin.tall(all, g, S, time);
  for (const m of S.men) if (m.k !== 3) all.push({ y: m.y + (m.big ? 0.9 : 0), d: () => { if (m.k) return kinMan(g, m, S, time); if (m.big) return boss(g, m, cols[m.by], time); const s = S.st[m.by], z = (m.kid ? 0.7 : 0.92) * s.msize; if (m.rush) { g.globalAlpha = 0.35; mite(g, m.x - Math.cos(m.f) * 0.45, m.y - Math.sin(m.f) * 0.45, z, m.f, cols[m.by], time, 0); g.globalAlpha = 1; } mite(g, m.x, m.y, z, m.f, cols[m.by], time + m.id, m.rush); if (s.onibi) wisp(g, m.x, m.y - 0.1, 0.17 * s.msize, "#ff7a1f", time + m.id); } });
  for (const p of S.who) all.push({ y: p.y + 0.1, d: () => {
    if (p.i === S.king) { g.lineWidth = 0.1; g.strokeStyle = GOLD; g.setLineDash([0.3, 0.2]); g.lineDashOffset = time * 2; g.beginPath(); g.ellipse(p.x, p.y + 0.4, 0.86, 0.42, 0, 0, 7); g.stroke(); g.setLineDash([]); } if (p.ou >= 1) { g.fillStyle = Math.sin(time * 12) > 0 ? GOLD : "#fff"; g.globalAlpha = 0.85; spike(g, p.x, p.y + 0.32, 0.86, 11, 0.6, time * 2.4); g.fill(); g.globalAlpha = 1; } if (S.team && !p.dummy) S.team(p, S.an[p.i]?.s || 1); if (p.dummy) dummy(g, p.x, p.y, p.flash, time); else if (p.dash && p.s.cls === "kubi") return; else if (p.dash && p.s.cls === "kapa") return under(g, p, cols[p.i], time); else aura(g, p, cols[p.i], time, () => chibi(g, look(LEAD[p.s.cls], S.skin?.[p.i]), { ...p, col: S.team && p.i === S.me ? "#fff" : cols[p.i], ghost: p.inv && !p.dash, far: S.evo?.kin.far(p) }, (S.an[p.i] ||= {}), time, dt));
    if (p.slow === 2) { poly(g, [[p.x - 0.62, p.y + 0.5], [p.x - 0.7, p.y - 0.5], [p.x - 0.1, p.y - 1.05], [p.x + 0.62, p.y - 0.62], [p.x + 0.72, p.y + 0.44]], "rgba(170,232,255,.55)", 0.07, "#fff"); }
    if (p.sh) { g.save(); g.translate(p.x, p.y - 0.15); g.rotate(time * 1.4); g.lineWidth = 0.17; g.strokeStyle = INK; g.beginPath(); for (let k = 0; k < 7; k++) g[k ? "lineTo" : "moveTo"](Math.cos((k / 6) * TAU) * 0.98, Math.sin((k / 6) * TAU) * 0.98); g.stroke(); g.lineWidth = 0.09; g.strokeStyle = "#8fe0ff"; g.stroke(); g.restore(); }
    if (p.po) { for (let k = 0; k < 3; k++) { const X = p.x + Math.sin(time * 3 + k * 2.1) * 0.42, Y = p.y - 0.1 - ((time * 0.9 + k * 0.33) % 1) * 1.1; g.fillStyle = INK; disc(g, X, Y, 0.12); g.fillStyle = "#9dff2e"; disc(g, X, Y, 0.075); } } } });
  all.sort((a, b) => a.y - b.y).forEach((q) => q.d());
  for (const [x, y, r, k] of V) if (k >= 1) { g.fillStyle = INK; spike(g, x, y, r * 1.12, 12, 0.76, time * 3); g.fill(); g.fillStyle = "#ff4a12"; spike(g, x, y, r, 12, 0.76, time * 3); g.fill(); for (let n = 0; n < 5; n++) wisp(g, x + Math.cos(n * 1.26) * r * 0.5, y + Math.sin(n * 1.26) * r * 0.4, r * 0.36, n % 2 ? "#ff7a1f" : GOLD, time + n); }
  for (const p of S.who) { if (!p.s.E?.nage) for (const [x, y] of orbs(p, S.t, p.s.wa)) wisp(g, x, y, 0.21, cols[p.i], time + x); sky(g, p, cols[p.i], S.t, time); }
  const pal = (i) => S.team && i !== S.me && S.ours(i); // 味方の弾は薄く。自分の弾と混ざらないように
  for (const b of S.b) { g.globalAlpha = pal(b.by) ? 0.55 : 1;
    const s = S.st[b.by], c = cols[b.by], a = Math.atan2(b.vy, b.vx), tint = s.doku ? "#9dff2e" : s.koori ? "#c5f4ff" : c;
    if (b.ev && evoBullet(g, b, c, time)) continue; if (b.ev === 7) streak(g, b);
    if (s.cls === "ten" && b.kind) { b.ult || b.ev === 6 ? twister(g, b.x, b.y, b.r, time, c) : quill(g, b, tint, time); continue; }
    if (b.ult) { wisp(g, b.x, b.y, b.r * 1.5, "#ff6a00", time + b.x, a + Math.PI); wisp(g, b.x, b.y, b.r * 0.85, GOLD, time + b.y, a + Math.PI); continue; }
    if (b.kind) { g.save(); g.translate(b.x, b.y); g.rotate(a); for (const [z, col] of [[1.24, INK], [1, tint], [0.58, "#fff"]]) { g.fillStyle = col; g.beginPath(); const R = b.r * 1.5; g.arc(-b.r * 0.7, 0, R + (z - 0.6) * 0.16, -1.1, 1.1); g.quadraticCurveTo(R * (0.95 - z * 0.45), 0, -b.r * 0.7 + Math.cos(1.1) * R, -Math.sin(1.1) * R); g.fill(); } g.restore(); continue; }
    const r = b.r + 0.05; g.save(); g.translate(b.x, b.y); g.rotate(a); for (const [z, col, l] of [[1.42, INK, 4.4], [1, tint, 4], [0.55, "#fff", 2.2]]) { const q = r * z; g.fillStyle = col; g.beginPath(); g.moveTo(-r * l, Math.sin(time * 30 + b.x) * 0.05); g.quadraticCurveTo(-q * 0.8, -q * 1.1, 0, -q); g.arc(0, 0, q, -Math.PI / 2, Math.PI / 2); g.quadraticCurveTo(-q * 0.8, q * 1.1, -r * l, 0); g.fill(); } g.restore();
  }
  g.globalAlpha = 1; for (const b of S.lobs) { const k = Math.min(1, b.t / b.T), x = b.x0 + (b.x - b.x0) * k, y = b.y0 + (b.y - b.y0) * k, u = Math.sin(k * Math.PI) * Math.min(1.7, 0.6 + b.T), s = (b.r < 1 ? 0.009 : 0.0135) * (1 + u * 0.2); g.fillStyle = "rgba(11,5,7,.45)"; disc(g, x, y, s * 16); g.save(); g.translate(x, y - u); g.rotate(k * 7 * Math.sign(b.x - b.x0 || 1)); g.scale(s, s); drum(g, cols[b.by], time); g.restore(); }
  g.globalAlpha = 1; S.evo?.kin.over(g, S, time); S.evo?.over(g); S.fore?.();
  const F = fogAt(S.world); if (S.t > F - 3 && !S.demo) { const r = Math.max(0.01, S.t < F ? Math.hypot(w, h) / 2 + 0.9 : ring(S.t, S.world)), hole = (q) => { for (let k = 0; k <= 72; k++) { const a = -(k / 72) * TAU, d = r + (k % 2 ? 0.26 : 0) + q; g[k ? "lineTo" : "moveTo"](w / 2 + Math.cos(a + time * 0.12) * d, h / 2 + Math.sin(a + time * 0.12) * d); } }; g.save(); g.beginPath(); g.rect(-0.34, -0.34, w + 0.68, h + 0.68); g.clip(); g.fillStyle = "rgba(52,6,74,.78)"; g.beginPath(); g.rect(-30, -30, w + 60, h + 60); hole(0); g.fill("evenodd"); g.restore(); g.lineWidth = 0.2; g.strokeStyle = INK; g.beginPath(); hole(0); g.stroke(); g.lineWidth = 0.09; g.strokeStyle = "#ff3df0"; g.stroke(); }
  for (const p of S.who) { if (p.hp !== undefined) { const L = Math.min(2, 1.15 * Math.sqrt(p.max / 130)), x = p.x - L / 2, y = p.y + (S.demo ? -2.1 : 0.76), v = Math.max(0, p.hp) / p.max, q = (S.an[p.i] ||= {}); q.hp = q.hp === undefined || q.hp < v ? v : q.hp + (v - q.hp) * Math.min(1, dt * 5); const bar = (a, b, m, c) => poly(g, [[x + L * a + 0.05 + m, y - m], [x + L * b + 0.05 + m, y - m], [x + L * b - 0.05 + m, y + 0.2 + m], [x + L * a - 0.05 - m, y + 0.2 + m]], c); bar(0, 1, 0.07, INK); bar(0, 1, 0, "#4a1f2b"); bar(0, q.hp, 0, "#fff3b0"); bar(0, v, 0, p.po ? "#9dff2e" : v < 0.25 ? RED : cols[p.i]); } if (p.i === S.king) crown(g, p.x, p.y - 2.25 + Math.sin(time * 4) * 0.05, 0.9); }
}

// 倒れた人の魂。味方なら、そばに立つと輪がたまって生き返る
export function soul(g, x, y, k, col, ours, r, time) {
  const b = Math.sin(time * 3 + x) * 0.08; g.save(); if (ours) { g.globalAlpha = 0.16; g.fillStyle = col; disc(g, x, y + 0.2, r); g.globalAlpha = 1; g.lineWidth = 0.08; g.strokeStyle = col; g.setLineDash([0.35, 0.22]); g.lineDashOffset = -time; g.beginPath(); g.arc(x, y + 0.2, r, 0, 7); g.stroke(); g.setLineDash([]); if (k > 0) { for (const [w, c] of [[0.36, INK], [0.2, "#fff"]]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.arc(x, y + 0.2, r, -1.571, -1.571 + 6.283 * k); g.stroke(); } } } else g.globalAlpha = 0.5;
  wisp(g, x, y + 0.1 + b, 0.34, col, time + y); g.fillStyle = INK; for (const s of [-1, 1]) disc(g, x + s * 0.13, y + 0.08 + b, 0.07); g.restore();
}
// 撃破の知らせ。右上に積もる
export function feed(g, W, y, L, dt) { let n = 0; return L.filter((e) => { e.t += dt; if (e.t > 3) return false; const k = ease(e.t / 0.16), o = Math.min(1, (3 - e.t) * 4); g.save(); g.globalAlpha = o; g.font = "15px Fude"; const wa = e.a ? Math.min(90, g.measureText(e.a).width) : 0, m = e.how || "撃破", wm = m.length * 14, wb = Math.min(90, g.measureText(e.b).width), w = wa + wm + wb + (wa ? 44 : 34), x = W - w * k - 2, Y = y + n * 27; slab(g, x, Y, w + 20, 24, 6, e.me ? "#fff" : "rgba(11,5,7,.88)"); let u = x + 12; if (wa) { text(g, e.a, u, Y + 18, 15, e.me ? INK : e.ca, { max: 90 }); u += wa + 8; } slab(g, u, Y + 3, wm + 8, 18, 4, RED); text(g, m, u + 6, Y + 17, 13, "#fff"); u += wm + 17; text(g, e.b, u, Y + 18, 15, e.me ? INK : e.cb, { max: 90 }); g.restore(); n++; return true; }); }
