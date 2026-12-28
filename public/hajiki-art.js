// 奈落はじきの絵。奈落に浮かぶ石の床と、髑髏の群れ
import { SOUL, spirit, flame } from "./art.js";
import { crown } from "./tama-art.js";
const rnd = (n) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); }, sheet = (w, h) => Object.assign(document.createElement("canvas"), { width: Math.max(1, Math.ceil(w)), height: Math.max(1, Math.ceil(h)) });
export function skull(g, x, y, s, col = "#e9e1cf") {
  g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = "rgba(0,0,0,.4)"; g.beginPath(); g.ellipse(0, 0.5, 0.46, 0.17, 0, 0, 7); g.fill(); g.fillStyle = col; g.beginPath(); g.ellipse(0, -0.08, 0.5, 0.46, 0, 0, 7); g.fill(); g.fillRect(-0.27, 0.12, 0.54, 0.38);
  g.fillStyle = "#14151a"; g.beginPath(); g.ellipse(-0.2, -0.02, 0.15, 0.17, 0, 0, 7); g.ellipse(0.2, -0.02, 0.15, 0.17, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(0, 0.14); g.lineTo(-0.06, 0.26); g.lineTo(0.06, 0.26); g.fill(); for (const q of [-0.1, 0.06]) g.fillRect(q, 0.34, 0.04, 0.16); g.restore();
}
let bone; const sprite = () => { if (bone) return bone; bone = sheet(96, 96); const g = bone.getContext("2d"); g.translate(48, 44); skull(g, 0, 0, 68); return bone; };
// 床は変わったときだけ描き直す
export class Floor {
  constructor(tone = ["#565160", "#5d5867", "#4f4a59", "#625c6b"], edge = "#2c2833") { this.key = ""; this.tone = tone; this.edge = edge; }
  draw(g, F, S) {
    const k = [F.v, S.toFixed(2)].join(), U = Math.min(64, S * Math.min(2, devicePixelRatio || 1)), { w, h } = F, at = (x, y) => x >= 0 && y >= 0 && x < w && y < h && F.g[y * w + x] !== "0"; // S: 1マスの大きさ
    if (k !== this.key) {
      this.key = k; const c = (this.c = sheet((w + 0.4) * U, (h + 1.3) * U)), q = c.getContext("2d"); q.setTransform(U, 0, 0, U, 0.2 * U, 0.2 * U); const ice = new Set(F.i);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (at(x, y) && !at(x, y + 1)) { const r = rnd(x * 7 + y * 3); const l = q.createLinearGradient(0, y + 0.9, 0, y + 2); l.addColorStop(0, "#3a3541"); l.addColorStop(1, "rgba(20,14,22,0)"); q.fillStyle = l; q.beginPath(); q.moveTo(x - 0.01, y + 0.9); q.lineTo(x + 1.01, y + 0.9); q.lineTo(x + 0.82, y + 1.45 + r * 0.4); q.lineTo(x + 0.45, y + 1.6 + r * 0.35); q.lineTo(x + 0.15, y + 1.35 + r * 0.3); q.fill(); }
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        if (!at(x, y)) continue; const c = y * w + x, r = rnd(c + 1), n = [!at(x - 1, y) && !at(x, y - 1), !at(x + 1, y) && !at(x, y - 1), !at(x + 1, y) && !at(x, y + 1), !at(x - 1, y) && !at(x, y + 1)].map((v) => (v ? 0.34 : 0.05)), L = this.tone[Math.floor(r * 4)];
        q.fillStyle = this.edge; q.beginPath(); q.roundRect(x - 0.01, y - 0.01, 1.02, 1.02, n); q.fill(); q.fillStyle = L; q.beginPath(); q.roundRect(x + 0.03, y + 0.02, 0.94, 0.9, n); q.fill(); q.fillStyle = "rgba(255,240,225,.09)"; q.beginPath(); q.roundRect(x + 0.07, y + 0.05, 0.86, 0.13, 0.05); q.fill();
        if (ice.has(c)) { q.fillStyle = "rgba(168,226,255,.62)"; q.beginPath(); q.roundRect(x, y, 1, 0.96, n); q.fill(); q.strokeStyle = "rgba(255,255,255,.75)"; q.lineWidth = 0.05; q.beginPath(); q.moveTo(x + 0.2, y + 0.65); q.lineTo(x + 0.55, y + 0.25); q.moveTo(x + 0.5, y + 0.72); q.lineTo(x + 0.72, y + 0.46); q.stroke(); }
        if (F.g[c] === "2") { q.fillStyle = "rgba(255,70,30,.26)"; q.beginPath(); q.roundRect(x + 0.03, y + 0.02, 0.94, 0.9, n); q.fill(); q.strokeStyle = "#150b0e"; q.lineWidth = 0.075; q.lineJoin = "round"; q.beginPath(); q.moveTo(x + 0.1 + r * 0.2, y); q.lineTo(x + 0.45, y + 0.35 + r * 0.15); q.lineTo(x + 0.3 + r * 0.2, y + 0.6); q.lineTo(x + 0.55, y + 0.95); q.moveTo(x + 0.45, y + 0.38 + r * 0.12); q.lineTo(x + 0.75, y + 0.3); q.lineTo(x + 1, y + 0.45 + r * 0.2); q.stroke(); q.strokeStyle = "rgba(255,120,60,.55)"; q.lineWidth = 0.025; q.stroke(); }
      }
    }
    g.drawImage(this.c, -0.2, -0.2, w + 0.4, h + 1.3);
  }
}
// 奈落。底で赤い霧がゆっくり動く
export function abyss(g, w, h, time, [near, mid, fog] = ["#5a1a1c", "#2a0f16", "214,72,46"]) {
  g.fillStyle = "#08060a"; g.fillRect(0, 0, w, h); const q = g.createRadialGradient(w / 2, h * 0.56, 10, w / 2, h * 0.56, h * 0.62); q.addColorStop(0, near); q.addColorStop(0.5, mid); q.addColorStop(1, "rgba(8,6,10,0)"); g.fillStyle = q; g.fillRect(0, 0, w, h);
  for (let n = 0; n < 7; n++) { const x = w * (0.5 + 0.55 * Math.sin(time * 0.11 + n * 2.1)), y = h * (0.5 + 0.45 * Math.cos(time * 0.09 + n * 1.7)), r = 70 + 45 * rnd(n), m = g.createRadialGradient(x, y, 0, x, y, r); m.addColorStop(0, `rgba(${fog},.17)`); m.addColorStop(1, `rgba(${fog},0)`); g.fillStyle = m; g.fillRect(x - r, y - r, r * 2, r * 2); }
}
// 落ちていく床と魂
export function sink(g, L, dt, time) {
  return L.filter((o) => { if ((o.t += dt) > 0.95) return false; const k = o.t / 0.95, s = 1 - k * 0.75; g.globalAlpha = 1 - k * k; if (o.col) spirit(g, o.x, o.y + k * 0.9, o.r * 2.05 * s, o.col, time * 2, { dx: Math.sin(o.t * 22) }); else { g.save(); g.translate(o.x + 0.5, o.y + 0.5 + k * 0.8); g.rotate((rnd(o.x * 9 + o.y) - 0.5) * k * 2.5); g.scale(s, s); g.fillStyle = "#4b4654"; g.fillRect(-0.48, -0.48, 0.96, 0.96); g.fillStyle = "#2c2833"; g.fillRect(-0.48, 0.3, 0.96, 0.18); g.restore(); } g.globalAlpha = 1; return true; });
}
// 落ちた場所から立ちのぼる光
export function pillar(g, L, dt) { return L.filter((o) => { if ((o.t += dt) > 0.7) return false; const k = o.t / 0.7, w = 0.75 * (1 - k); g.globalAlpha = 1 - k; const q = g.createLinearGradient(0, o.y, 0, o.y - 14); q.addColorStop(0, o.col); q.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = q; g.fillRect(o.x - w, o.y - 14, w * 2, 14); const e = g.createLinearGradient(0, o.y, 0, o.y - 9); e.addColorStop(0, "#fff"); e.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = e; g.fillRect(o.x - w * 0.3, o.y - 9, w * 0.6, 9); g.globalAlpha = 1; return true; }); }
// S: {F: 床, floor, sk, who, cl, orb, cols, king, wait: 止まっているか}
export function paint(g, S, time, unit) {
  S.floor.draw(g, S.F, unit); const im = sprite();
  for (const [id, x, y] of S.sk) { const b = Math.sin(time * 3 + id) * 0.03; g.drawImage(im, x - 0.42, y - 0.4 + b, 0.84, 0.84); }
  for (const b of S.cl) { g.globalAlpha = 0.6; spirit(g, b.x, b.y - b.r * 0.3, b.r * 2.05, S.cols[b.own], time, { run: 1 }); g.globalAlpha = 1; }
  for (const o of S.orb) { g.fillStyle = S.cols[o.own]; g.beginPath(); g.arc(o.x, o.y, 0.2, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(o.x, o.y, 0.11, 0, 7); g.fill(); }
  for (const p of [...S.who].sort((a, b) => a.y - b.y)) {
    const v = p.v || 0, a = p.f || 0, s = p.r * 2.05; if (v > 5) for (let n = 3; n; n--) { g.globalAlpha = 0.12 * (4 - n) * Math.min(1, v / 12); spirit(g, p.x - Math.cos(a) * n * v * 0.028, p.y - p.r * 0.3 - Math.sin(a) * n * v * 0.028, s * (1 - n * 0.07), S.cols[p.i], time); } g.globalAlpha = 1;
    if (p.me) { g.strokeStyle = S.cols[p.i]; g.lineWidth = 0.07; g.globalAlpha = 0.75; g.beginPath(); g.ellipse(p.x, p.y + p.r * 0.62, p.r * 1.15, p.r * 0.5, 0, 0, 7); g.stroke(); g.globalAlpha = 1; }
    if (p.life) { g.strokeStyle = "#ffe9a8"; g.lineWidth = 0.06; g.beginPath(); g.ellipse(p.x, p.y - p.r * 1.55, p.r * 0.5, p.r * 0.17, 0, 0, 7); g.stroke(); }
    if (p.fire) flame(g, p.x, p.y - p.r * 0.2, p.r * 1.05, "#ff8a3d", 0.2, time);
    spirit(g, p.x, p.y - p.r * 0.3, s, p.rock ? "#8d8a94" : S.cols[p.i], time, { dx: v > 0.5 ? Math.cos(a) : 0, dy: v > 0.5 ? Math.sin(a) : 0, run: v > 0.5 ? 1 : 0 });
    if (p.spike) { g.strokeStyle = "#efe8d9"; g.lineWidth = 0.08; g.beginPath(); for (let n = 0; n < 10; n++) { const q = (n / 10) * 6.283 + time * 0.4; g.moveTo(p.x + Math.cos(q) * p.r * 1.08, p.y + Math.sin(q) * p.r * 1.08); g.lineTo(p.x + Math.cos(q) * p.r * 1.38, p.y + Math.sin(q) * p.r * 1.38); } g.stroke(); }
    if (p.i === S.king) crown(g, p.x, p.y - p.r * 1.75, p.r * 1.3);
  }
}
// 狙いの矢印。止まる場所まで点線を引く
export function arrow(g, x, y, a, d, r, col, time) {
  const n = Math.floor(d / 0.55); g.fillStyle = col; for (let k = 1; k <= n; k++) { const q = ((k + time * 2.2) % n) + 0.4; if (q * 0.55 > d) continue; g.globalAlpha = 0.35 + 0.6 * (q / n); g.beginPath(); g.arc(x + Math.cos(a) * (r + q * 0.55 - 0.2), y + Math.sin(a) * (r + q * 0.55 - 0.2), 0.11 + 0.07 * (q / n), 0, 7); g.fill(); } g.globalAlpha = 1;
  const X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d; g.save(); g.translate(X, Y); g.rotate(a); g.strokeStyle = "#07080a"; g.lineWidth = 0.22; g.lineJoin = "round"; g.beginPath(); g.moveTo(0.6, 0); g.lineTo(-0.2, -0.5); g.lineTo(0, 0); g.lineTo(-0.2, 0.5); g.closePath(); g.stroke(); g.fillStyle = col; g.fill(); g.restore();
}
