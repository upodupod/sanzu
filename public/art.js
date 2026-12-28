// 絵: 影絵と、魂の色の霧。座標はゲームの単位（井戸の幅が360）
export const C = { L: "#a9cbd9", R: "#e0523a", J: "#e0b84a", V: "#d583e0", A: "#e6dfd0" }, SOUL = [C.L, C.J, C.R, C.V];
const INK = "#07080a", W = 360;
const rgba = (h, a) => `rgba(${[1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join()},${a})`;
const seeded = (s) => { s = (Math.abs(Math.round(s * 13)) % 2147483646) + 1; const f = () => (s = (s * 16807) % 2147483647) / 2147483647; f(); f(); return (a, b) => a + f() * (b - a); };
const sheet = (w, h) => Object.assign(document.createElement("canvas"), { width: Math.ceil(w), height: Math.ceil(h) });

// 井戸の壁。上下につながる帯を先に描いておき、縦にずらして使う
const TILE = 720;
const walls = [[78, 22, 0.42, 8, 91], [44, 13, 0.62, 3, 19], [15, 8, 1, 1, 7]].map(([base, amp, alpha, soft, seed]) => {
  const k = 2 / soft, c = sheet(W * k, TILE * k), g = c.getContext("2d");
  g.scale(k, k); g.fillStyle = INK; g.globalAlpha = alpha;
  for (const side of [0, 1]) {
    const r = seeded(seed + side * 40), pts = [];
    for (let y = 0; y < TILE - 14; y += r(12, 34)) pts.push([base + r(-amp, amp), y]);
    g.beginPath(); g.moveTo(side ? W : 0, 0);
    for (const [x, y] of [...pts, [pts[0][0], TILE]]) g.lineTo(side ? W - x : x, y);
    g.lineTo(side ? W : 0, TILE); g.fill();
  }
  return c;
});
export function arm(g, x0, y0, x1, y1, bend, w, rim, open = 1) {
  const mx = (x0 + x1) / 2 + bend, my = (y0 + y1) / 2, N = 18, L = [], R = []; let ang = -1.57;
  for (let i = 0; i <= N; i++) {
    const t = i / N, u = 1 - t, x = u * u * x0 + 2 * u * t * mx + t * t * x1, y = u * u * y0 + 2 * u * t * my + t * t * y1;
    ang = Math.atan2(2 * u * (my - y0) + 2 * t * (y1 - my), 2 * u * (mx - x0) + 2 * t * (x1 - mx));
    const ww = w * (1 - t * 0.72) * (1 + 0.22 * Math.exp(-((t - 0.52) ** 2) / 0.006));
    L.push([x + Math.sin(ang) * ww, y - Math.cos(ang) * ww]); R.unshift([x - Math.sin(ang) * ww, y + Math.cos(ang) * ww]);
  }
  const line = (ps) => ps.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p)));
  g.fillStyle = g.strokeStyle = "#070607"; g.lineCap = g.lineJoin = "round";
  g.beginPath(); line([...L, ...R]); g.closePath(); g.fill();
  const s = w * 0.3;
  g.beginPath(); g.ellipse(x1, y1, s * 2, s * 1.5, ang, 0, 7); g.fill();
  [-0.95, -0.42, -0.05, 0.32, 0.72].forEach((d, i) => {
    const a = ang + d * open, l = s * (i ? 3.3 : 2.2), a2 = a + (d < 0 ? 0.5 : -0.5), fx = x1 + Math.cos(a) * l, fy = y1 + Math.sin(a) * l;
    g.beginPath(); g.moveTo(x1, y1); g.lineTo(fx, fy); g.lineWidth = s * 0.95; g.stroke();
    g.beginPath(); g.moveTo(fx, fy); g.lineTo(fx + Math.cos(a2) * l * 0.95, fy + Math.sin(a2) * l * 0.95); g.lineWidth = s * 0.6; g.stroke();
  });
  g.beginPath(); line(L); g.strokeStyle = rim; g.lineWidth = 1.4; g.stroke();
}

const EYES = [[52, 26, 14, 0.2], [104, 46, 9, -0.1], [142, 14, 11, 0.3], [194, 34, 20, -0.06], [246, 12, 10, -0.3], [286, 42, 14, -0.2], [324, 24, 9, 0.1], [24, 58, 8, 0], [226, 62, 8, 0.2], [70, 78, 10, 0.1], [160, 74, 12, -0.2], [300, 80, 10, 0.2]];
function eye(g, x, y, s, a, open, look, col) {
  if (open < 0.08) return;
  g.save(); g.translate(x, y); g.rotate(a); g.scale(1, open);
  const glow = g.createRadialGradient(0, 0, 0, 0, 0, s * 2.2); glow.addColorStop(0, rgba(col, 0.42)); glow.addColorStop(1, rgba(col, 0)); g.fillStyle = glow; g.fillRect(-s * 2.2, -s * 2.2, s * 4.4, s * 4.4);
  g.beginPath(); g.moveTo(-s, 0); g.quadraticCurveTo(0, -s * 0.85, s, 0); g.quadraticCurveTo(0, s * 0.85, -s, 0); g.fillStyle = col; g.fill();
  g.beginPath(); g.ellipse(look * s * 0.35, 0, s * 0.14, s * 0.38, 0, 0, 7); g.fillStyle = "#070607"; g.fill(); g.restore();
}
export function horde(g, y, H, time, lookX, rim) {
  if (y > H + 150) return;
  [[30, 78, -30, 19], [104, 50, 20, 15], [330, 82, 32, 20], [268, 46, -18, 15], [186, 64, -24, 18]].forEach(([x, h, bend, w], i) => {
    const s = Math.sin(time * (0.9 + i * 0.17) + i * 2.1);
    arm(g, x, y + 80, x + s * 13, y - h - Math.cos(time * 1.3 + i) * 11, bend + s * 9, w, rim, 0.85 + s * 0.2);
  });
  g.beginPath(); g.moveTo(-4, H + 8);
  for (let x = -4; x <= W + 8; x += 8) g.lineTo(x, y - Math.sin(((x + 4) / W) * Math.PI) * 16 + Math.sin(x * 0.7 + time * 1.7) * 3 + Math.sin(x * 0.23 - time) * 5);
  g.lineTo(W + 8, H + 8); g.fillStyle = "#070607"; g.fill();
  EYES.forEach(([x, dy, s, a], i) => {
    const b = (time * 0.31 + i * 0.37) % 1;
    eye(g, x, y + dy, s, a, b > 0.95 ? Math.abs(b - 0.975) * 40 : 1, Math.max(-1, Math.min(1, (lookX - x) / 120)), rim);
  });
}

export function flame(g, x, y, s, col, power, time) {
  const w = Math.sin(time * 9 + x) * s * 0.12, h = s * (1.15 + power * 0.5);
  const q = g.createRadialGradient(x, y, 0, x, y, s * (2 + power * 2)); q.addColorStop(0, rgba(col, 0.5 + power * 0.4)); q.addColorStop(1, rgba(col, 0));
  g.fillStyle = q; g.fillRect(x - s * 4, y - s * 4, s * 8, s * 8);
  g.fillStyle = col; g.beginPath(); g.moveTo(x + w, y - h); g.quadraticCurveTo(x + s * 0.95, y + s * 0.1, x, y + s * 0.72); g.quadraticCurveTo(x - s * 0.95, y + s * 0.1, x + w, y - h); g.fill();
}

// 魂の姿。頭巾の中に髑髏。col は席の色
export function spirit(g, x, y, s, col, time, o = {}) {
  const { dx = 0, dy = 0, run = 0, ghost = 0 } = o, sw = Math.sin(time * (run ? 13 : 3) + x) * (run ? 0.07 : 0.02), up = run ? Math.abs(Math.sin(time * 13)) * 0.07 : 0;
  g.save(); g.translate(x, y); if (!o.air) { g.fillStyle = "rgba(0,0,0,.45)"; g.beginPath(); g.ellipse(0, s * 0.52, s * 0.46, s * 0.16, 0, 0, 7); g.fill(); }
  if (ghost) g.globalAlpha *= 0.45 + Math.sin(time * 18) * 0.2;
  g.translate(0, -up * s); g.rotate(sw + dx * 0.08); g.scale(s, s);
  g.beginPath(); g.moveTo(0, -0.62); g.bezierCurveTo(0.5, -0.62, 0.5, -0.1, 0.52, 0.42); // 頭巾から裾
  for (let i = 0; i < 4; i++) { const a = 0.52 - i * 0.26; g.quadraticCurveTo(a - 0.065, 0.6 + Math.sin(time * 9 + i) * 0.03, a - 0.13, 0.46); g.quadraticCurveTo(a - 0.195, 0.4, a - 0.26, 0.46 - (i === 3 ? 0.04 : 0)); }
  g.bezierCurveTo(-0.5, -0.1, -0.5, -0.62, 0, -0.62); g.fillStyle = col; g.fill(); g.lineWidth = 0.055; g.strokeStyle = "#07080a"; g.stroke();
  g.fillStyle = "#0b0c0f"; g.beginPath(); g.ellipse(dx * 0.05, -0.16 + dy * 0.04, 0.33, 0.33, 0, 0, 7); g.fill();
  if (dy > -0.6) { g.translate(dx * 0.1, dy * 0.06); g.fillStyle = "#efe8d9"; g.beginPath(); g.ellipse(0, -0.2, 0.235, 0.225, 0, 0, 7); g.fill(); g.fillRect(-0.12, -0.08, 0.24, 0.16);
    g.fillStyle = "#0b0c0f"; g.beginPath(); g.ellipse(-0.09 + dx * 0.04, -0.18, 0.065, 0.08, 0, 0, 7); g.ellipse(0.09 + dx * 0.04, -0.18, 0.065, 0.08, 0, 0, 7); g.fill(); g.fillRect(-0.045, 0, 0.022, 0.08); g.fillRect(0.024, 0, 0.022, 0.08); }
  g.restore();
}

// 飛び散る粒と、浮かぶ文字
export class Sparks {
  constructor() { this.a = []; this.w = []; this.shake = 0; }
  burst(x, y, col, n, v, size) { for (let i = 0; i < n && this.a.length < 260; i++) { const a = Math.random() * 6.28, q = v * (0.3 + Math.random()); this.a.push({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q, t: 0.35 + Math.random() * 0.5, col, s: size * (0.4 + Math.random()) }); } }
  word(x, y, s, col, size) { this.w.push({ x, y, s, col, size, t: 1.2 }); }
  draw(g, dt) {
    this.shake = Math.max(0, this.shake - dt * 2.6);
    this.a = this.a.filter((p) => (p.t -= dt) > 0); for (const p of this.a) { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - dt * 3; p.vy *= 1 - dt * 3; g.globalAlpha = Math.min(1, p.t * 2.4); g.fillStyle = p.col; g.beginPath(); g.arc(p.x, p.y, p.s * Math.min(1, p.t * 2.4), 0, 7); g.fill(); }
    this.w = this.w.filter((p) => (p.t -= dt) > 0); g.textAlign = "center"; for (const p of this.w) { p.y -= dt * p.size * 1.1; g.globalAlpha = Math.min(1, p.t * 2.2); g.font = `${p.size}px Zen,serif`; g.lineWidth = p.size * 0.16; g.lineJoin = "round"; g.strokeStyle = "#07080a"; g.strokeText(p.s, p.x, p.y); g.fillStyle = p.col; g.fillText(p.s, p.x, p.y); }
    g.globalAlpha = 1;
  }
}

// 表紙と部屋の背景
export function title(g, H, time, lit) {
  g.fillStyle = INK; g.fillRect(0, 0, W, H);
  const f = g.createRadialGradient(W / 2, H * 0.8, 10, W / 2, H * 0.8, H * 0.62); f.addColorStop(0, rgba(C.J, 0.34)); f.addColorStop(1, rgba(C.J, 0));
  g.fillStyle = f; g.fillRect(0, 0, W, H);
  walls.forEach((c) => { for (let q = -(TILE - (time * 0) % TILE); q < H; q += TILE) g.drawImage(c, 0, q, W, TILE); });
  horde(g, H - 92, H, time, W / 2, C.J);
  if (lit) [["L", -66], ["J", -22], ["R", 22], ["V", 66]].forEach(([k, dx], i) => flame(g, W / 2 + dx, H * lit + Math.sin(time * 1.3 + i * 2) * 5 - (i % 3 ? 12 : 0), 11, C[k], 0.35, time + i));
}
export function grain() {
  const c = sheet(160, 160), g = c.getContext("2d"), im = g.createImageData(160, 160);
  for (let i = 0; i < im.data.length; i += 4) { const v = Math.random() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 20; }
  g.putImageData(im, 0, 0); return `url(${c.toDataURL()})`;
}
