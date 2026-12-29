// どのゲームでも使う絵: 席の色、走り回る姿、飛び散る粒
import { chibi, dummy } from "./chibi.js";
export const C = { L: "#28c8ff", R: "#ff3b2e", J: "#ffd21f", V: "#c86bff", A: "#ffffff" }, SOUL = [C.L, C.J, C.R, C.V];
const INK = "#0b0507";
const rgba = (h, a) => `rgba(${[1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join()},${a})`;

export function flame(g, x, y, s, col, power, time) {
  const w = Math.sin(time * 9 + x) * s * 0.12, h = s * (1.15 + power * 0.5);
  const q = g.createRadialGradient(x, y, 0, x, y, s * (2 + power * 2)); q.addColorStop(0, rgba(col, 0.5 + power * 0.4)); q.addColorStop(1, rgba(col, 0));
  g.fillStyle = q; g.fillRect(x - s * 4, y - s * 4, s * 8, s * 8);
  g.fillStyle = col; g.beginPath(); g.moveTo(x + w, y - h); g.quadraticCurveTo(x + s * 0.95, y + s * 0.1, x, y + s * 0.72); g.quadraticCurveTo(x - s * 0.95, y + s * 0.1, x + w, y - h); g.fill();
}

// 席ごとのリーダー。リーダーを選ばないゲームでは、席の色でこの姿になる
export const KIN = ["mukuro", "kitsune", "oni", "kumo"], kin = (col) => KIN[SOUL.indexOf(col)];
// 走り回る姿。s は大きさ。席の色でなければ、わら人形
export function spirit(g, x, y, s, col, time, { dx = 0, dy = 0, run = 0, ghost = 0, air = 0 } = {}) {
  const id = kin(col), k = s * 0.6; g.save(); g.translate(x, y + s * 0.27); g.scale(k, k); if (id) chibi(g, id, { x: 0, y: 0, f: dx || dy ? Math.atan2(dy, dx) : 0.6, run, ghost, air, col, bare: 1 }, { x: 0, y: 0, w: time * (run ? 15 : 3.4) + x * 0.4, vx: dx * 4, vy: dy * 4, s: dx < -0.2 ? -1 : 1 }, time, 0); else dummy(g, 0, 0, 0, time); g.restore();
}

// 飛び散る紙きれと、筆の字。すべての動き回るゲームで使う
export class Sparks {
  constructor() { this.a = []; this.w = []; this.shake = 0; }
  burst(x, y, col, n, v, size) { for (let i = 0; i < n && this.a.length < 260; i++) { const a = Math.random() * 6.28, q = v * (0.3 + Math.random()); this.a.push({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q, r: a, w: (Math.random() - 0.5) * 24, t: 0.35 + Math.random() * 0.5, col, s: size * (0.5 + Math.random() * 1.2) }); } }
  // 大きな字が同じ所に重なったら、下へずらす
  word(x, y, s, col, size) { if (size >= 0.9) for (let n = 0; n < 4; n++) { const p = this.w.find((q) => q.size >= 0.9 && q.k < 0.7 && Math.abs(q.x - x) < 2 && Math.abs(q.y - y) < size * 0.9); if (!p) break; y = p.y + size * 0.95; } const o = { x, y, s, col, size, t: 1.2, k: 0, a: (Math.random() - 0.5) * 0.24 }; this.w.push(o); return o; }
  draw(g, dt) {
    this.shake = Math.max(0, this.shake - dt * 2.6);
    this.a = this.a.filter((p) => (p.t -= dt) > 0); const by = new Map(); for (const p of this.a) by.has(p.col) ? by.get(p.col).push(p) : by.set(p.col, [p]);
    for (const [col, L] of by) { g.fillStyle = col; g.beginPath(); for (const p of L) { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - dt * 3; p.vy *= 1 - dt * 3; p.r += p.w * dt; const s = p.s * Math.min(1, p.t * 3), c = Math.cos(p.r) * s, d = Math.sin(p.r) * s; g.moveTo(p.x + c * 1.7, p.y + d * 1.7); g.lineTo(p.x - d * 0.8, p.y + c * 0.8); g.lineTo(p.x - c * 1.2, p.y - d * 1.2); g.lineTo(p.x + d * 0.6, p.y - c * 0.6); g.closePath(); } g.fill(); }
    this.w = this.w.filter((p) => (p.t -= dt) > 0); g.textAlign = "center"; g.lineJoin = "round"; for (const p of this.w) { p.k += dt; p.y -= dt * (p.v ?? p.size * 1.1); const z = p.k < 0.1 ? 1.9 - p.k * 9 : 1; g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.scale(z, z); g.globalAlpha = Math.min(1, p.t * 3); g.font = `${p.size}px Fude,sans-serif`; g.lineWidth = p.size * 0.24; g.strokeStyle = INK; g.strokeText(p.s, 0, 0); g.fillStyle = p.col; g.fillText(p.s, 0, 0); g.restore(); }
  }
}
