// 切り絵の道具。布や髪(Rope)、ふちつきの筆(Pen)、炎。リーダーの絵がすべてこれで描かれている
let tiny; const small = () => (tiny ||= Object.assign(document.createElement("canvas"), { width: 120, height: 120 }).getContext("2d", { willReadFrequently: true }));
export const P = (d) => new Path2D(d);
export const TAU = Math.PI * 2, ease = (k) => 1 - (1 - k) ** 3, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const INK = "#0c0508";

// 布や髪。上の端を持って、ほかは揺れるにまかせる
export class Rope {
  constructor(n, len, w, col, o = {}) { Object.assign(this, { n, len, w, col, grav: 520, drag: 0.9, wind: 1, ...o }); this.p = null; }
  // (x,y) が持つ所、dir は生える向き
  step(x, y, dir, dt, t) {
    const L = this.len / this.n; if (!this.p) this.p = Array.from({ length: this.n + 1 }, (_, i) => { const a = [x + Math.cos(dir) * L * i, y + Math.sin(dir) * L * i]; return [...a, ...a]; });
    const q = this.p, h = Math.min(dt, 0.034); q[0][0] = x; q[0][1] = y;
    for (let i = 1; i < q.length; i++) { const p = q[i], vx = (p[0] - p[2]) * this.drag, vy = (p[1] - p[3]) * this.drag; p[2] = p[0]; p[3] = p[1]; const k = 1 - i / q.length; p[0] += vx + (this.wind * (-150 + Math.sin(t * 2.3 + i * 0.7 + this.len) * 190) + Math.cos(dir) * 900 * k * k) * h * h; p[1] += vy + (this.grav * (0.4 + i / q.length) + Math.sin(dir) * 900 * k * k + Math.sin(t * 3.1 + i) * 120 * this.wind) * h * h; }
    for (let r = 0; r < 4; r++) for (let i = 1; i < q.length; i++) { const a = q[i - 1], b = q[i], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, f = (d - L) / d; if (i > 1) { a[0] += dx * f * 0.5; a[1] += dy * f * 0.5; b[0] -= dx * f * 0.5; b[1] -= dy * f * 0.5; } else { b[0] -= dx * f; b[1] -= dy * f; } }
  }
  path(tip = 0) { const q = this.p, A = [], B = [], p = new Path2D(); for (let i = 0; i < q.length; i++) { const a = q[Math.max(0, i - 1)], b = q[Math.min(q.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, k = i / (q.length - 1), w = this.w * (this.shape ? this.shape(k) : 1 - k * (1 - tip)) * 0.5; A.push([q[i][0] - (dy / d) * w, q[i][1] + (dx / d) * w]); B.unshift([q[i][0] + (dy / d) * w, q[i][1] - (dx / d) * w]); } const L = [...A, ...B]; p.moveTo(...L[0]); for (let i = 1; i < L.length; i++) { const [x, y] = L[i], [u, v] = L[(i + 1) % L.length]; p.quadraticCurveTo(x, y, (x + u) / 2, (y + v) / 2); } p.closePath(); return p; }
}
// 1回目は白いふちだけ、2回目に色をぬる
export class Pen {
  constructor(g, dye = null) { this.g = g; this.rim = 0; this.flash = null; this.dye = dye; }
  f(d, col, lw = 3.2) { const { g } = this, p = typeof d === "string" ? P(d) : d; if (this.rim) return g.stroke(p); g.fillStyle = this.dye ? this.dye(col, lw > 3) : col; g.fill(p); if (lw) { g.lineWidth = lw; g.strokeStyle = this.flash || INK; g.stroke(p); } }
  // ふちには出ない細かい絵
  d(d, col) { if (this.rim) return; const { g } = this; g.fillStyle = this.dye ? this.dye(col) : col; g.fill(typeof d === "string" ? P(d) : d); }
  l(d, col, w = 3) { if (this.rim) return; const { g } = this; g.lineWidth = w; g.strokeStyle = this.dye ? this.dye(col) : col; g.stroke(typeof d === "string" ? P(d) : d); }
  // 形の変わらない部品は、1回だけ描いて紙にしておき、動かして貼る。fn の中に、時間で変わるものを入れないこと
  part(k, x, y, r, fn, sx = 1, sy = 1) {
    const { g, bank: B, z } = this, key = this.rim ? k + "ふち" : k; let c = B.get(key);
    if (!c) { const t = small(), pen = (e) => { const p = new Pen(e, this.dye); p.rim = this.rim; p.bank = null; e.lineJoin = e.lineCap = "round"; e.lineWidth = g.lineWidth; e.strokeStyle = g.strokeStyle; return p; }; t.setTransform(1, 0, 0, 1, 0, 0); t.clearRect(0, 0, 120, 120); t.setTransform(0.25, 0, 0, 0.25, 60, 60); fn(pen(t)); const d = t.getImageData(0, 0, 120, 120).data; let x0 = 120, y0 = 120, x1 = 0, y1 = 0; for (let n = 3; n < d.length; n += 4) if (d[n]) { const q = (n >> 2) % 120, u = Math.floor(n / 480); x0 = Math.min(x0, q); x1 = Math.max(x1, q); y0 = Math.min(y0, u); y1 = Math.max(y1, u); }
      const X = (x0 - 61) * 4, Y = (y0 - 61) * 4, w = Math.max(4, (x1 - x0 + 3) * 4), h = Math.max(4, (y1 - y0 + 3) * 4), v = Object.assign(document.createElement("canvas"), { width: Math.ceil(w * z), height: Math.ceil(h * z) }), e = v.getContext("2d"); e.setTransform(z, 0, 0, z, -X * z, -Y * z); fn(pen(e)); c = { v, X, Y, w: v.width / z, h: v.height / z }; B.set(key, c); }
    this.at(x, y, r, () => g.drawImage(c.v, c.X, c.Y, c.w, c.h), sx, sy);
  }
  at(x, y, r, fn, sx = 1, sy = sx) { const { g } = this; g.save(); g.translate(x, y); if (r) g.rotate(r); if (sx !== 1 || sy !== 1) g.scale(sx, sy); fn(); g.restore(); }
  glow(x, y, r, col, a = 1) { if (this.rim) return; const { g } = this; g.save(); g.globalCompositeOperation = "lighter"; const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, this.dye ? this.dye(col) : col); q.addColorStop(1, "transparent"); g.globalAlpha = a; g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); }
}
// 炎。kは大きさ
export const fire = (p, x, y, s, t, cols) => cols.forEach((c, i) => { const k = 1 - i * 0.3, w = s * k, q = new Path2D(), f = (n) => Math.sin(t * 13 + n * 2.1 + i) * s * 0.14; q.moveTo(x - w * 0.62, y); q.bezierCurveTo(x - w * 0.8, y - w * 0.7, x - w * 0.2 + f(1), y - w * 0.9, x + f(2), y - w * (1.75 + 0.2 * Math.sin(t * 17 + i))); q.bezierCurveTo(x + w * 0.3 + f(3), y - w * 0.9, x + w * 0.8, y - w * 0.6, x + w * 0.62, y); q.bezierCurveTo(x + w * 0.4, y + w * 0.5, x - w * 0.4, y + w * 0.5, x - w * 0.62, y); i ? p.d(q, c) : p.f(q, c, 0); });
// まる
export const disc = (x, y, r, q = r) => { const p = new Path2D(); p.ellipse(x, y, r, q, 0, 0, TAU); return p; };
// 太さのある、うねる筒。pts: 通る点、w(k): 太さ
export const tube = (pts, w) => { const n = pts.length, A = [], B = [], p = new Path2D(); for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, r = w(i / (n - 1)) / 2; A.push([pts[i][0] - (dy / d) * r, pts[i][1] + (dx / d) * r]); B.unshift([pts[i][0] + (dy / d) * r, pts[i][1] - (dx / d) * r]); } const L = [...A, ...B]; p.moveTo(...L[0]); for (let i = 1; i < L.length; i++) { const [x, y] = L[i], [u, v] = L[(i + 1) % L.length]; p.quadraticCurveTo(x, y, (x + u) / 2, (y + v) / 2); } p.closePath(); return p; };
// 4つの点をなめらかにつなぐ
export const bend = (a, b, c, d, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const k = i / n, u = 1 - k; return [0, 1].map((j) => u * u * u * a[j] + 3 * u * u * k * b[j] + 3 * u * k * k * c[j] + k * k * k * d[j]); });
