// 奈落はじきの絵。赤い奈落に浮かぶ黒い床と、リーダーの顔のおはじき
import { SOUL, kin, flame } from "./art.js";
import { mug } from "./leaders.js";
import { crown } from "./tama-art.js";
import { INK, RED, TAU, dark, halftone, sprite as sheetOf, text } from "./punk.js";
const rnd = (n) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); }, sheet = (w, h) => Object.assign(document.createElement("canvas"), { width: Math.max(1, Math.ceil(w)), height: Math.max(1, Math.ceil(h)) });
export function skull(g, x, y, s, col = "#f6efdf") {
  g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = "rgba(11,5,7,.45)"; g.beginPath(); g.ellipse(0.04, 0.5, 0.46, 0.17, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(-0.27, 0.48); g.lineTo(-0.27, 0.25); g.bezierCurveTo(-0.62, 0.2, -0.62, -0.54, 0, -0.54); g.bezierCurveTo(0.62, -0.54, 0.62, 0.2, 0.27, 0.25); g.lineTo(0.27, 0.48); g.closePath(); g.lineJoin = "round"; g.lineWidth = 0.17; g.strokeStyle = INK; g.stroke(); g.fillStyle = col; g.fill();
  g.fillStyle = INK; g.beginPath(); g.moveTo(-0.36, -0.14); g.lineTo(-0.07, -0.02); g.lineTo(-0.12, 0.15); g.lineTo(-0.34, 0.1); g.moveTo(0.36, -0.14); g.lineTo(0.07, -0.02); g.lineTo(0.12, 0.15); g.lineTo(0.34, 0.1); g.fill(); for (const q of [-0.11, 0.04]) g.fillRect(q, 0.3, 0.07, 0.18); g.restore();
}
let bone; const sprite = () => { if (bone) return bone; bone = sheet(96, 96); const g = bone.getContext("2d"); g.translate(48, 44); skull(g, 0, 0, 68); return bone; };
// 床は変わったときだけ描き直す
export class Floor {
  constructor(p = { a: "#2c2231", b: "#372a3e", edge: "#fff", side: "#5c0a18", k: "落", n: "#4a3a53" }) { this.key = ""; this.p = p; }
  draw(g, F, S) {
    const k = [F.v, F.g, S.toFixed(2)].join(), U = Math.min(64, S * Math.min(2, devicePixelRatio || 1)), { w, h } = F, p = this.p, at = (x, y) => x >= 0 && y >= 0 && x < w && y < h && F.g[y * w + x] !== "0"; // S: 1マスの大きさ
    if (k !== this.key) {
      this.key = k; const c = (this.c = sheet((w + 0.6) * U, (h + 1.5) * U)), q = c.getContext("2d"), all = [], face = new Path2D(); q.setTransform(U, 0, 0, U, 0.3 * U, 0.3 * U); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (at(x, y)) { all.push([x, y]); face.rect(x, y, 1, 1); }
      for (const [o, col] of [[0.1, INK], [0, p.side]]) { q.fillStyle = col; for (const [x, y] of all) { if (at(x, y + 1)) continue; const r = rnd(x * 7 + y * 3), l = at(x - 1, y) && !at(x - 1, y + 1) ? 0 : 1, R = at(x + 1, y) && !at(x + 1, y + 1) ? 0 : 1; q.beginPath(); q.moveTo(x - o * l, y + 0.9); q.lineTo(x + 1 + o * R, y + 0.9); q.lineTo(x + 1 + o * R, y + 1.32 + o); q.lineTo(x + 0.74, y + 1.4 + r * 0.42 + o * 1.6); q.lineTo(x + 0.42, y + 1.3 + o); q.lineTo(x + 0.2, y + 1.46 + r * 0.24 + o * 1.4); q.lineTo(x - o * l, y + 1.3 + o); q.fill(); } }
      for (const [o, col] of [[0.2, INK], [0.1, p.edge]]) { q.fillStyle = col; for (const [x, y] of all) q.fillRect(x - o, y - o, 1 + o * 2, 1 + o * 2); }
      for (const [x, y] of all) { q.fillStyle = (x + y) % 2 ? p.a : p.b; q.fillRect(x - 0.01, y - 0.01, 1.02, 1.02); }
      q.save(); q.clip(face); q.globalAlpha = 0.55; for (let y = h - 9; y > -9; y -= 9) for (let x = 0; x < w; x += 9) q.drawImage(halftone(p.a, 12), x, y, 9, 9); q.globalAlpha = 1; if (p.k) { const z = Math.min(w, h) * 0.072; q.translate(w / 2, h / 2); q.rotate(-0.12); q.scale(z / 10, z / 10); text(q, p.k, 0, 37, 104, p.n, { al: "center" }); } q.restore();
      const ice = new Set(F.i); for (const [x, y] of all) {
        const c = y * w + x, r = rnd(c + 1);
        if (ice.has(c)) { q.fillStyle = (x + y) % 2 ? "#7fd4f5" : "#a4e4fb"; q.fillRect(x, y, 1, 1); q.fillStyle = "#fff"; q.beginPath(); q.moveTo(x + 0.12, y + 0.72); q.lineTo(x + 0.6, y + 0.12); q.lineTo(x + 0.76, y + 0.12); q.lineTo(x + 0.22, y + 0.8); q.moveTo(x + 0.5, y + 0.84); q.lineTo(x + 0.86, y + 0.4); q.lineTo(x + 0.92, y + 0.46); q.lineTo(x + 0.6, y + 0.88); q.fill(); }
        if (F.g[c] === "2") { q.fillStyle = (x + y) % 2 ? "#e2571b" : "#f06a24"; q.fillRect(x, y, 1, 1); q.strokeStyle = INK; q.lineWidth = 0.1; q.lineJoin = "miter"; q.beginPath(); q.moveTo(x + 0.1 + r * 0.2, y); q.lineTo(x + 0.45, y + 0.35 + r * 0.15); q.lineTo(x + 0.3 + r * 0.2, y + 0.6); q.lineTo(x + 0.55, y + 1); q.moveTo(x + 0.45, y + 0.38 + r * 0.12); q.lineTo(x + 0.75, y + 0.3); q.lineTo(x + 1, y + 0.45 + r * 0.2); q.stroke(); }
      }
    }
    g.drawImage(this.c, -0.3, -0.3, w + 0.6, h + 1.5);
  }
}
// 奈落。吸いこまれる向きに筋が走る
export function abyss(g, w, h, time, [bg, ray, dot] = ["#a30d22", "#8b0a1c", "#5d0512"]) {
  const c = sheetOf(`奈落${bg}`, 640, 640, (q) => { q.fillStyle = bg; q.fillRect(0, 0, 640, 640); q.fillStyle = ray; for (let n = 0; n < 22; n++) { const a = n * 0.2856 + rnd(n) * 0.12, b = 0.07 + rnd(n + 40) * 0.09; q.beginPath(); q.moveTo(320, 320); q.lineTo(320 + Math.cos(a) * 500, 320 + Math.sin(a) * 500); q.lineTo(320 + Math.cos(a + b) * 500, 320 + Math.sin(a + b) * 500); q.fill(); } q.drawImage(halftone(dot, 13), 0, 0, 640, 640); q.save(); q.translate(0, 640); q.scale(1, -1); q.globalAlpha = 0.6; q.drawImage(halftone(dot, 13), 0, 0, 640, 640); q.restore(); }), s = Math.max(w, h);
  g.drawImage(c, (w - s) / 2, (h - s) / 2, s, s); g.fillStyle = INK; const u = Math.min(w, h) / 390; for (let n = 0; n < 9; n++) { const k = (time * (0.1 + rnd(n) * 0.12) + rnd(n + 9)) % 1, x = w * rnd(n * 3 + 1) + Math.sin(time + n) * 8 * u, y = h * (1.1 - k * 1.2), r = (5 + rnd(n + 5) * 9) * u, a = time * (n % 2 ? 1.3 : -1) + n; g.beginPath(); for (let i = 0; i < 4; i++) g.lineTo(x + Math.cos(a + i * 1.7) * r * (i % 2 ? 0.5 : 1), y + Math.sin(a + i * 1.7) * r * (i % 2 ? 0.7 : 1)); g.fill(); }
}
// おはじき。リーダーの顔が、ふちから飛び出す
export function token(g, x, y, r, col, time, { rock = 0, tilt = 0, alpha = 1 } = {}) {
  const id = kin(col), c = rock ? "#8d8a94" : col, ball = (R, f, oy = 0) => { g.fillStyle = f; g.beginPath(); g.arc(0, oy, R, 0, TAU); g.fill(); }; g.save(); g.globalAlpha *= alpha; g.translate(x, y); g.rotate(tilt); g.scale(r, r); ball(1.1, "rgba(11,5,7,.5)", 0.26); ball(1.13, INK, 0.07); ball(1.13, INK); ball(1, dark(c, 0.62), 0.06); ball(1, c); ball(0.8, INK); ball(0.74, rock ? "#5c5963" : dark(c, 0.42));
  if (!id) { g.fillStyle = "#fff"; g.fillRect(-0.36, -0.28, 0.2, 0.26); g.fillRect(0.16, -0.28, 0.2, 0.26); g.fillRect(-0.32, 0.2, 0.64, 0.12); } else { g.beginPath(); g.rect(-3, -4, 6, 4); g.arc(0, 0, 0.8, 0, Math.PI); g.clip(); g.translate(0, 0.74 + Math.sin(time * 3 + x) * 0.02); g.scale(0.0142, 0.0142); g.drawImage(mug(id, "#fff"), -120, -180, 240, 230); if (rock) { g.globalAlpha *= 0.55; g.drawImage(mug(id, "#fff", "#8d8a94"), -120, -180, 240, 230); } }
  g.restore();
}
// 落ちていく床と魂
export function sink(g, L, dt, time) {
  return L.filter((o) => { if ((o.t += dt) > 0.95) return false; const k = o.t / 0.95, s = 1 - k * 0.75; g.globalAlpha = 1 - k * k; if (o.col) token(g, o.x, o.y + k * 0.9, o.r * s, o.col, time, { tilt: o.t * 9 }); else { g.save(); g.translate(o.x + 0.5, o.y + 0.5 + k * 0.8); g.rotate((rnd(o.x * 9 + o.y) - 0.5) * k * 2.5); g.scale(s, s); g.fillStyle = INK; g.fillRect(-0.56, -0.56, 1.12, 1.3); g.fillStyle = "#fff"; g.fillRect(-0.48, -0.48, 0.96, 0.96); g.fillStyle = "#372a3e"; g.fillRect(-0.4, -0.4, 0.8, 0.8); g.restore(); } g.globalAlpha = 1; return true; });
}
// 落ちた場所から立ちのぼる光
export function pillar(g, L, dt) { return L.filter((o) => { if ((o.t += dt) > 0.6) return false; const k = o.t / 0.6, w = 1.1 * (1 - k) ** 1.6; for (const [z, c] of [[1.3, INK], [1, o.col], [0.45, "#fff"]]) { g.fillStyle = c; g.beginPath(); g.moveTo(o.x - w * z, o.y); g.lineTo(o.x + w * z, o.y); g.lineTo(o.x + w * z * 0.5, o.y - 22); g.lineTo(o.x - w * z * 0.5, o.y - 22); g.fill(); } return true; }); }
// S: {F: 床, floor, sk, who, cl, orb, cols, king, wait: 止まっているか}
export function paint(g, S, time, unit) {
  S.floor.draw(g, S.F, unit); const im = sprite();
  for (const [id, x, y] of S.sk) { const b = Math.sin(time * 3 + id) * 0.03; g.drawImage(im, x - 0.42, y - 0.4 + b, 0.84, 0.84); }
  for (const b of S.cl) { token(g, b.x, b.y, b.r, S.cols[b.own], time, { alpha: 0.65 }); }
  for (const o of S.orb) { g.fillStyle = S.cols[o.own]; g.beginPath(); g.arc(o.x, o.y, 0.2, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(o.x, o.y, 0.11, 0, 7); g.fill(); }
  for (const p of [...S.who].sort((a, b) => a.y - b.y)) {
    const v = p.v || 0, a = p.f || 0; if (v > 5) for (let n = 3; n; n--) { g.globalAlpha = 0.18 * (4 - n) * Math.min(1, v / 12); g.fillStyle = S.cols[p.i]; g.beginPath(); g.arc(p.x - Math.cos(a) * n * v * 0.03, p.y - Math.sin(a) * n * v * 0.03, p.r * (1.05 - n * 0.12), 0, 7); g.fill(); } g.globalAlpha = 1;
    if (p.me) { g.strokeStyle = "#fff"; g.lineWidth = 0.1; g.setLineDash([p.r * 0.5, p.r * 0.29]); g.lineDashOffset = -time * 0.8; g.beginPath(); g.arc(p.x, p.y, p.r * 1.33, 0, 7); g.stroke(); g.setLineDash([]); }
    if (p.life) { g.strokeStyle = "#ffe9a8"; g.lineWidth = 0.06; g.beginPath(); g.ellipse(p.x, p.y - p.r * 1.55, p.r * 0.5, p.r * 0.17, 0, 0, 7); g.stroke(); }
    if (p.fire) flame(g, p.x, p.y - p.r * 0.2, p.r * 1.05, "#ff8a3d", 0.2, time);
    token(g, p.x, p.y, p.r, S.cols[p.i], time, { rock: p.rock, tilt: Math.cos(a) * Math.min(0.5, v * 0.05) });
    if (p.spike) { g.strokeStyle = "#ffffff"; g.lineWidth = 0.08; g.beginPath(); for (let n = 0; n < 10; n++) { const q = (n / 10) * 6.283 + time * 0.4; g.moveTo(p.x + Math.cos(q) * p.r * 1.08, p.y + Math.sin(q) * p.r * 1.08); g.lineTo(p.x + Math.cos(q) * p.r * 1.38, p.y + Math.sin(q) * p.r * 1.38); } g.stroke(); }
    if (p.i === S.king) crown(g, p.x, p.y - p.r * 1.95, p.r * 1.3);
  }
}
// 狙いの矢印。止まる場所まで点線を引く
export function arrow(g, x, y, a, d, r, col, time) {
  const n = Math.floor(d / 0.55); g.fillStyle = col; for (let k = 1; k <= n; k++) { const q = ((k + time * 2.2) % n) + 0.4; if (q * 0.55 > d) continue; g.globalAlpha = 0.35 + 0.6 * (q / n); g.beginPath(); g.arc(x + Math.cos(a) * (r + q * 0.55 - 0.2), y + Math.sin(a) * (r + q * 0.55 - 0.2), 0.11 + 0.07 * (q / n), 0, 7); g.fill(); } g.globalAlpha = 1;
  const X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d; g.save(); g.translate(X, Y); g.rotate(a); g.strokeStyle = "#0b0507"; g.lineWidth = 0.22; g.lineJoin = "round"; g.beginPath(); g.moveTo(0.6, 0); g.lineTo(-0.2, -0.5); g.lineTo(0, 0); g.lineTo(-0.2, 0.5); g.closePath(); g.stroke(); g.fillStyle = col; g.fill(); g.restore();
}
