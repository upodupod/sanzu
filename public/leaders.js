// 両方のゲームのリーダー5人。関節と、風になびく髪や布を持つ切り絵。白いふちを付けて、どの背景でも前に出す
// 座標: 足もとが (0,0)、上がマイナス、右を向いている。背の高さはおよそ330
import { dye, kin } from "./skin.js";
const P = (d) => new Path2D(d);
const TAU = Math.PI * 2, ease = (k) => 1 - (1 - k) ** 3, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const INK = "#0c0508";

// 布や髪。上の端を持って、ほかは揺れるにまかせる
class Rope {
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
class Pen {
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
const fire = (p, x, y, s, t, cols) => cols.forEach((c, i) => { const k = 1 - i * 0.3, w = s * k, q = new Path2D(), f = (n) => Math.sin(t * 13 + n * 2.1 + i) * s * 0.14; q.moveTo(x - w * 0.62, y); q.bezierCurveTo(x - w * 0.8, y - w * 0.7, x - w * 0.2 + f(1), y - w * 0.9, x + f(2), y - w * (1.75 + 0.2 * Math.sin(t * 17 + i))); q.bezierCurveTo(x + w * 0.3 + f(3), y - w * 0.9, x + w * 0.8, y - w * 0.6, x + w * 0.62, y); q.bezierCurveTo(x + w * 0.4, y + w * 0.5, x - w * 0.4, y + w * 0.5, x - w * 0.62, y); i ? p.d(q, c) : p.f(q, c, 0); });

// ---- 羅刹 ----
const oni = {
  ropes: () => ({ m: [[-34, 92, 40], [-14, 104, 44], [6, 92, 40], [24, 70, 32]].map(([, l, w], i) => new Rope(6, l, w, i % 2 ? "#fff" : "#e9e2dc", { grav: 260, wind: 1.3 })), s: [0, 1, 2].map((i) => new Rope(5, 78 - i * 8, 15, i % 2 ? "#fff" : "#ffcf2e", { wind: 1.5 })) }),
  draw(p, o, R, t, dt) {
    const { lean: L, arm: A, crouch: C, head: H, br } = o, hy = -118 + C * 26, sh = -96 - br * 2.5, back = L * 0.13;
    // 脚
    p.part("la", -26, hy + 6, 0.1 - L * 0.12 + C * 0.14, (p) => { p.f("M-34 -14 Q-52 50 -60 92 L6 96 Q14 40 22 -10Z", "#17090d"); p.d("M-58 84 L-60 92 L6 96 L8 78 L-8 86 L-18 70 L-30 87 L-42 72Z", "#e3122b"); p.f("M-54 92 L0 95 L6 112 L-62 110Z", "#c90f26"); });
    p.part("lb", 26, hy + 6, -0.16 - L * 0.1 - C * 0.14, (p) => { p.f("M-26 -14 Q-12 50 -8 96 L62 92 Q48 30 34 -14Z", "#1f0c11"); p.d("M-7 80 L-8 96 L62 92 L58 72 L46 84 L34 66 L22 86 L8 70Z", "#e3122b"); p.f("M-6 95 L58 92 L70 110 L-10 112Z", "#e3122b"); });
    p.at(0, hy, back, () => {
      const X = 0, S = sh; R.m.forEach((r, i) => { r.step(X - 14 + i * 7 + H * 6, S - 58 + i * 2, Math.PI * (0.9 + i * 0.09), dt, t); });
      // 奥の腕
      p.at(-50, S + 6, 0.5 + A * 0.5 + C * -0.9, () => { p.part("ua", 0, 0, 0, (p) => p.f("M-18 -10 Q-34 24 -22 56 L10 54 Q18 20 14 -10Z", "#a80d20")); p.part("ub", -6, 56, -0.9 - C * 0.7, (p) => { p.f("M-15 -4 Q-20 28 -12 48 L14 48 Q18 20 14 -6Z", "#a80d20"); p.f("M-15 44 Q-20 68 0 70 Q20 68 17 44Z", "#c90f26"); p.f("M-18 26 L18 24 L18 40 L-17 42Z", "#ffcf2e"); }); });
      R.m.forEach((r) => p.f(r.path(), r.col));
      // 胴
      const K = S / -96; p.part("body", 0, 0, 0, (p) => { const S = -96; p.f(`M-62 ${S + 4} Q-66 ${S + 46} -34 -4 L36 -4 Q64 ${S + 48} 58 ${S + 2} Q30 ${S - 18} -2 ${S - 16} Q-36 ${S - 18} -62 ${S + 4}Z`, "#e3122b");
      p.d(`M-2 ${S + 8} Q24 ${S + 2} 48 ${S + 14} Q46 ${S + 42} 4 ${S + 38}Z M-8 ${S + 8} Q-32 ${S + 2} -52 ${S + 14} Q-48 ${S + 42} -8 ${S + 38}Z`, "#ff4a4a");
      p.l(`M-4 ${S + 10} L-2 -10 M-24 ${S + 58} Q-4 ${S + 64} 18 ${S + 56} M-22 ${S + 74} Q-2 ${S + 80} 20 ${S + 72}`, "#7c0616", 4); p.l(`M26 ${S + 12} L44 ${S + 34} M34 ${S + 8} L50 ${S + 26}`, "#fff", 3.4);
      // 片はだぬぎの羽織
      p.f(`M-66 ${S - 2} Q-82 ${S + 50} -72 26 L-28 14 Q-40 ${S + 50} -16 ${S - 14} Q-44 ${S - 20} -66 ${S - 2}Z`, "#150a0d"); p.d(`M-70 -6 L-72 26 L-28 14 L-31 -4 L-42 6 L-52 -12 L-60 4Z`, "#ffcf2e"); p.l(`M-62 ${S + 22} Q-52 ${S + 34} -44 ${S + 20}`, "#fff", 3); }, 1, K);
      // 注連縄
      p.part("nawa", 0, 0, 0, (p) => { p.f("M-46 -14 Q0 6 48 -14 L50 6 Q2 26 -48 8Z", "#f3e6c8"); p.l("M-36 -8 L-28 10 M-20 -3 L-10 15 M-2 -1 L8 15 M16 -3 L24 12 M32 -8 L40 8", "#8c6a2c", 4); }); R.s.forEach((r, i) => { r.step(-26 + i * 26, 10, 1.57, dt, t); p.f(r.path(0.9), r.col, 2.4); });
      // 頭
      p.at(8 + H * 8, S - 24, H * 0.18 + L * 0.1, () => {
        p.part("mane", 0, 0, Math.sin(t * 2.2) * 0.03, (p) => { const w = 0; p.f(`M-30 -60 L${-58 - w} -92 L-50 -62 L${-88 - w} -70 L-60 -42 L${-96 - w} -34 L-60 -20 L${-88 - w} 4 L-52 4 L${-66 - w} 34 L-30 16 L-14 40 L4 18 L30 14 L46 -20 L62 ${-50 + w} L44 -52 L${56 + w} -84 L22 -70 L8 -96 L-6 -72Z`, "#fff"); p.l(`M-46 -48 L${-74 - w} -56 M-48 -28 L${-78 - w} -28 M-44 -8 L${-68 - w} 4 M-36 8 L-52 24`, "#c9c0ba", 4); }); p.part(o.mouth ? "hb" : "ha", 0, 0, 0, (p) => { p.f("M-26 10 L30 8 L26 -8 L-22 -8Z", "#a80d20");
        p.f("M-36 -36 Q-38 -64 0 -68 Q42 -66 42 -34 Q44 -14 30 6 Q14 22 -6 16 Q-34 6 -36 -36Z", "#f0182f"); p.d("M-36 -36 Q-34 6 -6 16 Q-22 -8 -20 -40Z", "#a80d20");
        p.f("M-40 -44 Q-20 -84 6 -74 Q34 -84 46 -42 L34 -52 L30 -34 L18 -54 L10 -38 L0 -56 L-10 -36 L-18 -52 L-28 -26Z", "#fff"); // 前髪
        for (const [q, u] of [["M-26 -50 Q-44 -82 -30 -122 Q-14 -92 0 -58 Q-14 -44 -26 -50Z", "M-34 -84 Q-26 -86 -20 -92 M-32 -70 Q-20 -72 -13 -78 M-28 -57 Q-14 -58 -6 -66"], ["M14 -58 Q30 -92 62 -114 Q60 -74 38 -46 Q22 -44 14 -58Z", "M46 -98 Q50 -90 57 -88 M36 -86 Q42 -76 51 -72 M24 -70 Q32 -60 43 -58"]]) { p.f(q, "#f6e7c4"); p.l(u, "#a5762c", 4); } p.d("M-22 -34 L9 -22 L6 -13 L-16 -21Z M20 -22 L46 -36 L41 -20 L22 -12Z", INK); p.d("M-10 -20 L7 -15 L2 -8 L-7 -11Z M23 -14 L37 -20 L35 -11 L26 -8Z", o.eye || "#ffe600");
        p.d(o.mouth ? "M-12 -2 Q14 -8 34 -4 Q36 14 14 18 Q-10 16 -12 -2Z" : "M-10 0 Q14 6 34 -2 Q30 12 14 12 Q-6 12 -10 0Z", INK); p.f("M-9 4 L1 6 L-7 -18Z M25 5 L35 2 L36 -20Z", "#fff", 2.4); p.d("M4 12 L8 4 L12 12Z M16 12 L20 4 L24 11Z", "#fff"); p.d("M-30 -14 L-14 -10 L-28 -4Z M42 -16 L34 -8 L40 -4Z", INK); p.l("M12 -14 L16 -6 L10 -4", "#7c0616", 3); }); p.glow(16, -14, 46, "rgba(255,190,0,.5)", 0.5 + o.rage);
      });
      // 手前の腕と金棒
      p.at(52, S + 6, -0.35 - A * 1.5 + C * -0.5, () => {
        p.part("fa", 0, 0, 0, (p) => { p.f("M-18 -14 Q-20 30 -10 54 L18 52 Q30 20 18 -12 Q0 -24 -18 -14Z", "#f0182f"); p.l("M4 -6 Q14 14 8 34", "#ff8a7a", 5); });
        p.at(6, 54, -1.5 + A * 1.15 + C * 0.9, () => {
          p.part("club", 2, 52, 2.2 + A * 2.4, (p) => { p.f("M-7 34 L7 34 L10 -40 L-10 -40Z", "#5a3414"); p.f("M-12 -38 L12 -38 L26 -150 Q0 -172 -26 -150Z", "#241318"); for (const [x, y] of [[-12, -62], [13, -74], [-16, -94], [16, -108], [-20, -128], [18, -142], [0, -84], [0, -118], [-2, -148]]) p.f(`M${x - 7} ${y + 5} L${x + (x < 0 ? -9 : x ? 9 : 0)} ${y - 9} L${x + 7} ${y + 5}Z`, "#ffcf2e", 2.4); p.l("M-13 -52 L-22 -146", "#fff", 3); });
          p.part("fb", 0, 0, 0, (p) => { p.f("M-14 -4 Q-20 26 -12 46 L14 46 Q20 20 14 -4Z", "#f0182f"); p.f("M-17 22 L17 20 L18 36 L-16 38Z", "#ffcf2e"); p.f("M-15 42 Q-20 66 2 68 Q22 66 17 42Z", "#f0182f"); p.l("M-10 54 L10 54 M-8 61 L9 61", "#7c0616", 3); });
        });
      });
    });
  },
};
// ---- 玉藻 ----
const TAIL = Array.from({ length: 9 }, (_, i) => i);
const kitsune = {
  ropes: () => ({ h: [0, 1, 2, 3].map((i) => new Rope(6, 104 - i * 6, 30, i % 2 ? "#1c0f16" : "#0f070b", { grav: 460, wind: 0.8, shape: (k) => 1 - k ** 4 * 0.8 })), r: [0, 1].map((i) => new Rope(6, 96, 15, i ? "#ff2747" : "#fff", { wind: 1.7, grav: 300 })) }),
  draw(p, o, R, t, dt) {
    const { lean: L, arm: A, crouch: C, head: H, br } = o, hy = -112 + C * 20, S = -84 - br * 2;
    // 九本の尾
    p.at(-14, hy + 12, L * 0.1, () => { for (const i of [0, 8, 1, 7, 2, 6, 3, 5, 4]) { const a = -Math.PI / 2 - 0.5 + (i - 4) * 0.33 + Math.sin(t * 1.5 + i * 0.8) * 0.07 - L * 0.2 + o.rage * Math.sin(t * 9 + i) * 0.05, l = 148 - Math.abs(i - 4) * 7 + o.rage * 22, b = Math.sin(t * 1.9 + i) * 16 + (i - 4) * 6; p.part("tail" + (i % 2), 0, 0, a + Math.PI / 2 + b * 0.004, (p) => { const l = 148, b = 10;  p.f(`M-7 0 C-30 ${-l * 0.4} ${-34 + b} ${-l * 0.72} ${b * 1.2} ${-l} C${36 + b} ${-l * 0.72} 28 ${-l * 0.4} 7 0Z`, i % 2 ? "#ff7a00" : "#ffa51f"); p.d(`M${-24 + b * 0.8} ${-l * 0.66} L${-10 + b} ${-l * 0.6} L${b} ${-l * 0.68} L${10 + b * 0.9} ${-l * 0.6} L${24 + b * 0.8} ${-l * 0.67} Q${20 + b} ${-l * 0.88} ${b * 1.2} ${-l + 3} Q${-18 + b} ${-l * 0.86} ${-24 + b * 0.8} ${-l * 0.66}Z`, "#fff"); p.l(`M0 -16 Q${b * 0.5} ${-l * 0.35} ${b * 0.8} ${-l * 0.56}`, "#d45c00", 3); }, 1, l / 148); } });
    p.at(0, hy, L * 0.14, () => {
      R.h.forEach((r, i) => r.step(-22 + i * 9 + H * 5, S - 62 + (i % 2) * 5, 1.9, dt, t));
      // 奥の袖
      p.part("sa", -28, S + 6, 0.75 + C * -1.2 + A * 0.3, (p) => { p.f("M-12 -8 Q-40 30 -46 88 L6 84 Q14 30 14 -4Z", "#b80f2c"); p.d("M-44 70 L-46 88 L6 84 L7 66Z", "#fff"); p.f("M-26 80 Q-24 98 -12 98 Q0 96 -4 78Z", "#ffe3cf"); });
      R.h.forEach((r) => p.f(r.path(0.5), r.col)); // うしろ髪
      // 着物のすそ
      const K = S / -84; p.part("body", 0, 0, 0, (p) => { p.f("M-32 -8 Q-54 56 -64 110 L-6 112 L6 40 L22 112 L66 106 Q46 50 32 -8Z", "#e8122f"); p.d("M-60 90 L-64 110 L-6 112 L-2 92Z M18 92 L22 112 L66 106 L60 86Z", INK); p.d("M-2 0 L-14 110 L8 112 L16 60Z", "#fff"); p.l("M-46 60 L-28 66 M-40 44 L-26 48 M44 60 L30 68 M40 42 L28 50", "#ffcf2e", 4);
      p.f("M-22 106 L-2 106 L0 118 L-26 118Z M26 106 L48 104 L54 116 L28 118Z", "#fff");
      }); p.part("top", 0, 0, 0, (p) => { const S = -84;
      // 胴
      p.f(`M-36 ${S + 4} Q-34 ${S + 40} -30 0 L32 0 Q34 ${S + 40} 34 ${S + 2} Q14 ${S - 12} 0 ${S - 10} Q-20 ${S - 12} -36 ${S + 4}Z`, "#e8122f"); p.f(`M-14 ${S - 10} L8 ${S + 34} L22 ${S - 10} L12 ${S - 12} L6 ${S + 4} L-4 ${S - 12}Z`, "#fff"); p.f("M-34 -34 L36 -36 L38 2 L-34 2Z", "#160a10"); p.d("M-34 -22 L37 -24 L37 -14 L-34 -12Z", "#ffcf2e"); }, 1, K); R.r.forEach((r, i) => { r.step(-30, -18 + i * 8, 2.4, dt, t); p.f(r.path(0.8), r.col, 2.4); });
      // 頭と狐面
      p.at(4 + H * 8, S - 20, H * 0.2 + L * 0.12, () => {
        p.part("head", 0, 0, 0, (p) => { p.f("M-12 12 L16 12 L14 -6 L-10 -6Z", "#ffe3cf"); p.f("M-40 -6 Q-54 -82 2 -84 Q56 -82 46 -8 L34 4 L-26 6Z", "#160a10");
        p.f("M-34 -54 L-44 -112 L-4 -76Z M14 -76 L52 -112 L46 -50Z", "#fff"); p.d("M-30 -62 L-37 -96 L-14 -74Z M24 -74 L46 -97 L41 -60Z", "#e8122f");
        p.f("M-28 -46 Q-26 -74 8 -74 Q42 -74 44 -44 Q44 -16 20 6 Q12 14 4 6 Q-26 -14 -28 -46Z", "#fff");
        p.d("M-20 -40 Q-8 -50 2 -34 Q-10 -30 -20 -40Z M18 -34 Q28 -50 40 -42 Q32 -30 18 -34Z", INK); p.d("M-12 -40 Q-6 -43 -1 -36 Q-8 -35 -12 -40Z M22 -36 Q28 -43 34 -41 Q30 -35 22 -36Z", o.eye || "#ffcf2e"); p.d("M-24 -56 L-4 -52 L-6 -47Z M20 -52 L42 -58 L26 -46Z M5 -72 L10 -72 L9 -56 L6 -56Z M-24 -26 L-8 -20 L-22 -20Z M-18 -14 L-4 -12 L-14 -8Z M42 -28 L28 -20 L40 -20Z M36 -14 L24 -12 L30 -8Z", "#e8122f"); p.d("M4 -14 L16 -14 L10 -7Z", INK); p.l("M10 -7 L10 -2 M0 2 Q10 -4 22 0", INK, 3);
        p.f("M-38 -50 Q-34 -84 4 -84 Q44 -86 48 -48 L40 -62 L26 -66 L20 -56 L10 -68 L-6 -66 L-14 -54 L-20 -64 L-30 -52 L-32 -30 L-40 -22Z", "#160a10"); p.l("M-22 -76 Q0 -84 22 -78", "#6a3a55", 4); }); p.glow(9, -36, 44, "rgba(255,160,0,.5)", 0.35 + o.rage);
      });
      // 手前の袖と扇
      p.at(32, S + 6, -0.5 - A * 1.3 - C * 0.5, () => {
        p.part("sb", 0, 0, 0, (p) => { p.f("M-14 -8 Q-22 40 -30 92 L30 98 Q26 40 14 -6Z", "#ff1f3f"); p.d("M-27 74 L-30 92 L30 98 L29 80Z", INK); p.l("M-10 30 L6 32 M-14 48 L8 52", "#ffcf2e", 4); p.f("M-8 90 Q-8 110 4 110 Q16 108 14 92Z", "#ffe3cf"); });
        p.part("fan", 4, 104, 2.3 + A * 1.2 + C * 0.4, (p) => { const w = 1.05, q = new Path2D(); q.moveTo(0, 0); q.arc(0, 0, 74, -Math.PI / 2 - w, -Math.PI / 2 + w); q.closePath(); p.f(q, "#fff"); const u = new Path2D(); u.arc(0, 0, 74, -Math.PI / 2 - w, -Math.PI / 2 + w); u.arc(0, 0, 50, -Math.PI / 2 + w, -Math.PI / 2 - w, true); p.d(u, "#e8122f"); const c = new Path2D(); c.arc(0, -56, 13, 0, TAU); p.d(c, "#ffcf2e"); for (let i = -3; i <= 3; i++) p.l(`M0 0 L${(Math.sin((i / 3.5) * w) * 74).toFixed(1)} ${(-Math.cos((i / 3.5) * w) * 74).toFixed(1)}`, INK, 2); });
      });
    });
    for (let i = 0; i < 3; i++) { const a = t * 1.3 + (i * TAU) / 3, x = Math.cos(a) * 128 + L * 40, y = hy - 118 + Math.sin(a * 1.4) * 30; fire(p, x, y, 13 + o.rage * 6, t + i, ["#ff6a00", "#ffd21f", "#fff"]); p.glow(x, y - 8, 40, "rgba(255,120,0,.7)", 0.6); }
  },
};
// ---- 骸 ----
const mukuro = {
  ropes: () => ({ c: [0, 1, 2, 3].map((i) => new Rope(6, 150 - i * 12, 40, i % 2 ? "#0e3a5c" : "#0a2a44", { wind: 1.4, grav: 380, shape: (k) => 1 - k * 0.45 })), h: [0, 1].map(() => new Rope(6, 88, 9, "#ff2747", { wind: 1.8, grav: 220 })) }),
  draw(p, o, R, t, dt) {
    const { lean: L, arm: A, crouch: C, head: H, br } = o, hy = -110 + C * 22, S = -94 - br * 2;
    p.part("la", -26, hy + 4, 0.1 - L * 0.1 + C * 0.12, (p) => { p.f("M-28 -10 L-40 62 L4 64 L16 -10Z", "#10263a"); p.f("M-42 50 L4 52 L6 98 L-46 98Z", "#0b141d"); p.d("M-34 56 L-24 56 L-24 94 L-36 94Z M-14 57 L-4 57 L-4 94 L-14 94Z", "#5fc9ff"); p.f("M-48 94 L8 96 L14 110 L-54 110Z", "#0b141d"); });
    p.part("lb", 28, hy + 4, -0.14 - L * 0.1 - C * 0.12, (p) => { p.f("M-18 -10 L-6 62 L42 60 L30 -10Z", "#173450"); p.f("M-8 50 L42 48 L46 98 L-8 98Z", "#0f1c28"); p.d("M2 55 L12 55 L12 94 L2 94Z M24 54 L34 53 L36 94 L25 94Z", "#5fc9ff"); p.f("M-12 95 L48 94 L58 110 L-14 110Z", "#0f1c28"); });
    p.at(0, hy, L * 0.12, () => {
      R.c.forEach((r, i) => { r.step(-40 + i * 16, S - 2, 2.3 - i * 0.1, dt, t); p.f(r.path(0.6), r.col); });
      // 奥の腕と刀
      p.at(-54, S + 14, 0.55 - A * 1.9 - C * 0.3, () => { p.part("sword", -8, 62, -1.05 + A * 4.2, (p) => { p.f("M-5 22 L5 22 L5 -20 L-5 -20Z", "#e8122f"); p.f("M-16 -18 L16 -18 L16 -26 L-16 -26Z", "#ffcf2e", 2.4); p.f("M-7 -26 L7 -26 Q16 -100 2 -178 Q-4 -100 -7 -26Z", "#e8f4ff"); p.l("M3 -34 Q8 -100 2 -160", "#7fd6ff", 3); }); p.part("ua", 0, 0, 0, (p) => { p.f("M-10 0 L-15 30 L-10 62 L6 62 L10 30 L8 0Z", "#f2f0e6"); p.l("M-2 6 L-4 56", "#8fa3b0", 3); p.f("M-20 -18 Q-34 10 -30 34 L18 30 Q20 0 14 -20Z", "#10263a"); p.d("M-30 8 L18 4 L18 10 L-31 14Z M-31 22 L18 18 L18 24 L-31 28Z", "#5fc9ff"); }); });
      // 草摺と胴
      const K = S / -94; p.part("body", 0, 0, 0, (p) => { const S = -94; p.f("M-44 -8 L-58 46 L-20 50 L-14 -4Z M-18 -6 L-20 54 L22 54 L18 -6Z M16 -4 L24 50 L62 44 L46 -8Z", "#122c44"); p.d("M-49 10 L-16 14 L-16 20 L-51 16Z M-54 28 L-18 32 L-18 38 L-56 34Z M-19 14 L19 14 L19 20 L-19 20Z M-20 32 L20 32 L21 38 L-20 38Z M20 14 L50 9 L52 15 L21 20Z M22 32 L56 27 L58 33 L23 38Z", "#5fc9ff");
      p.f(`M-50 ${S + 4} Q-52 ${S + 50} -42 0 L44 0 Q54 ${S + 50} 48 ${S + 2} Q22 ${S - 10} 0 ${S - 10} Q-28 ${S - 10} -50 ${S + 4}Z`, "#0f2032"); p.d(`M-50 ${S + 30} L50 ${S + 28} L50 ${S + 36} L-50 ${S + 38}Z M-48 ${S + 52} L49 ${S + 50} L48 ${S + 58} L-47 ${S + 60}Z M-45 ${S + 74} L46 ${S + 72} L45 ${S + 80} L-44 ${S + 82}Z`, "#5fc9ff"); p.f(`M-14 ${S + 24} L16 ${S + 24} L20 ${S + 48} L1 ${S + 64} L-18 ${S + 48}Z`, "#ffcf2e"); p.d(`M-7 ${S + 34} h7 v7 h-7Z M4 ${S + 34} h7 v7 h-7Z M-4 ${S + 47} h11 v5 h-11Z`, INK); p.f("M-46 -10 L48 -12 L50 4 L-46 6Z", "#e8122f"); }, 1, K);
      // 兜と髑髏
      p.at(4 + H * 8, S - 22, H * 0.18 + L * 0.1, () => {
        p.part("ha", 0, 0, 0, (p) => { p.f("M-10 16 L14 16 L12 -8 L-8 -8Z", "#d8d4c6"); p.f("M-48 6 Q-62 -28 -38 -56 L42 -56 Q64 -28 54 4 L36 -4 L34 -40 L-30 -40 L-30 -2Z", "#0f2032"); p.d("M-53 -10 L-31 -14 L-31 -20 L-53 -18Z M37 -14 L57 -12 L56 -20 L36 -20Z", "#5fc9ff"); }); R.h.forEach((r, i) => { r.step(-42, -30 + i * 8, 2.8, dt, t); p.f(r.path(0.7), r.col, 2.4); });
        p.part("hb", 0, 0, 0, (p) => { p.f("M-28 -34 Q-28 -58 6 -58 Q40 -58 40 -32 Q40 -14 30 -8 L28 8 Q8 16 -10 8 L-14 -8 Q-28 -14 -28 -34Z", "#f7f4e8"); p.d("M-28 -34 Q-28 -14 -14 -8 L-10 8 L-2 10 Q-16 -16 -14 -40Z", "#b9c4c4");
        p.d("M-18 -34 Q-6 -42 4 -28 Q2 -14 -8 -14 Q-20 -16 -18 -34Z M16 -28 Q26 -42 36 -33 Q38 -16 26 -14 Q16 -14 16 -28Z M8 -16 L14 -6 L4 -6Z M-10 0 L28 -2 L28 1 L-10 3Z", INK); p.l("M-2 -3 L-2 8 M7 -3 L7 9 M16 -4 L16 8", INK, 3);
        p.f("M-40 -38 Q-40 -86 4 -88 Q52 -86 52 -38 Q6 -56 -40 -38Z", "#132a40"); p.l("M-20 -78 L-24 -46 M4 -86 L4 -50 M30 -78 L34 -46", "#5fc9ff", 3.4); p.f("M-50 -34 Q4 -62 62 -34 L58 -44 Q6 -72 -46 -44Z", "#0b141d"); p.f("M4 -62 Q-46 -84 -48 -146 Q-24 -98 6 -92 Q38 -98 64 -146 Q58 -82 4 -62Z", "#ffcf2e"); p.l("M-36 -112 Q-18 -80 6 -76", "#fff", 3.4); p.f("M-6 -72 L14 -72 L10 -56 L-2 -56Z", "#e8122f"); });
        const e = o.eye || "#5fe0ff"; fire(p, -7, -22, 8 + o.rage * 5, t, [e, "#fff"]); fire(p, 27, -22, 8 + o.rage * 5, t + 2, [e, "#fff"]); p.glow(10, -26, 60, "rgba(60,190,255,.6)", 0.5 + o.rage * 0.5);
      });
      // 手前の腕と大盾
      p.at(50, S + 12, -0.55 - A * 0.4 - C * 0.35, () => { p.part("fa", 0, 0, 0, (p) => { p.f("M-8 0 L-12 30 L-6 60 L10 60 L14 30 L10 0Z", "#f2f0e6"); p.f("M-18 -20 Q-26 12 -22 36 L28 32 Q28 0 20 -20Z", "#173450"); p.d("M-24 6 L27 2 L28 8 L-24 12Z M-23 20 L28 16 L28 22 L-23 26Z", "#5fc9ff"); });
        p.part("shield", 8 + A * 22 + C * 10, 56, 0.5 + A * 0.35 + C * 0.35, (p) => { p.f("M-46 -66 L0 -84 L46 -66 L50 34 L0 78 L-50 34Z", "#0b141d"); p.f("M-36 -56 L0 -70 L36 -56 L39 28 L0 62 L-39 28Z", "#e8122f"); p.d("M-26 -26 Q-24 -48 0 -48 Q26 -48 26 -24 Q26 -8 17 -2 L15 16 L-15 16 L-17 -2 Q-26 -10 -26 -26Z", "#f7f4e8"); p.d("M-17 -26 Q-8 -30 -4 -20 Q-6 -10 -13 -12 Q-20 -16 -17 -26Z M17 -26 Q8 -30 4 -20 Q6 -10 13 -12 Q20 -16 17 -26Z M-3 -8 L3 -8 L0 -2Z M-9 4 h3 v12 h-3Z M-2 4 h3 v12 h-3Z M6 4 h3 v12 h-3Z", INK); p.l("M-30 -50 L-30 22", "#ff8a8a", 4); });
      });
    });
  },
};
// ---- 絡新婦 ----
const LEGS = [[-0.62, 1.0, 118], [-0.28, 1.12, 134], [0.06, 1.22, 140], [0.42, 1.2, 128]];
const kumo = {
  ropes: () => ({ h: [0, 1, 2, 3, 4].map((i) => new Rope(8, 176 - Math.abs(i - 2) * 14, 32, i % 2 ? "#23122e" : "#110818", { grav: 420, wind: 0.9, shape: (k) => 1 - k ** 3 * 0.85 })), t: [0, 1, 2].map(() => new Rope(5, 60, 3, "#d6ff7a", { wind: 1.2, grav: 160 })) }),
  draw(p, o, R, t, dt) {
    const { lean: L, arm: A, crouch: C, head: H, br } = o, hy = -108 + C * 18, S = -86 - br * 2;
    // 背中の脚
    const leg = (side, [a, b, l], i) => { const w = Math.sin(t * 2.2 + i * 1.3 + side) * 0.07, r = a + w + A * (side > 0 ? 0.45 : -0.1) - C * 0.25; p.at(-6 + side * 12, hy - 54 + i * 7, side > 0 ? r : -r, () => { const s = side, n = i + (s > 0 ? "R" : "L"); p.part("ga" + n, 0, 0, 0, (p) => { p.f(`M0 -8 Q${s * l * 0.5} ${-l * 0.52} ${s * l * 0.74} ${-l * 0.5} L${s * l * 0.8} ${-l * 0.42} Q${s * l * 0.5} ${-l * 0.36} 0 9Z`, i % 2 ? "#2c1440" : "#1b0c28"); p.d(`M${s * l * 0.3} ${-l * 0.32} l${s * 9} -9 l${s * 5} 12 l${s * -9} 8Z M${s * l * 0.52} ${-l * 0.45} l${s * 9} -4 l${s * 2} 13 l${s * -9} 3Z`, "#b7ff3c"); }); p.part("gb" + n, s * l * 0.77, -l * 0.46, s * (b - 1 + w - A * (side > 0 ? 1.1 : 0.2)), (p) => p.f(`M${-s * 6} -7 Q${s * 34} 10 ${s * 38} ${l * 0.95} Q${s * 10} 40 ${-s * 7} 8Z`, i % 2 ? "#3a1c54" : "#241036")); }); };
    LEGS.forEach((q, i) => leg(-1, q, i));
    p.at(0, hy, L * 0.14, () => {
      R.h.forEach((r, i) => r.step(-26 + i * 13 + H * 5, S - 60 - (2 - Math.abs(i - 2)) * 4, 1.9 - i * 0.14, dt, t)); R.h.forEach((r) => p.f(r.path(0.3), r.col));
    });
    LEGS.forEach((q, i) => leg(1, q, i));
    p.at(0, hy, L * 0.14, () => {
      p.part("sa", -30, S + 6, 0.7 - C * 0.9 + A * 0.4, (p) => { p.f("M-12 -8 Q-36 30 -42 84 L4 82 Q12 30 12 -4Z", "#3b1a5c"); p.d("M-40 68 L-42 84 L4 82 L5 66Z", "#b7ff3c"); p.f("M-22 78 Q-24 102 -12 104 L-2 80Z", "#f5ecff"); });
      const K = S / -86; p.part("skirt", 0, 0, 0, (p) => { p.f("M-30 -8 Q-52 60 -70 112 L70 112 Q50 56 32 -8Z", "#4a2170"); p.d("M-66 100 L-70 112 L70 112 L66 98 L44 104 L22 96 L0 105 L-22 96 L-44 104Z", "#b7ff3c"); p.l("M-14 10 L-34 96 M6 10 L4 98 M22 8 L44 94 M-24 40 Q4 52 34 38 M-32 66 Q4 80 44 64", "#8a55c4", 3); p.d("M-4 0 L-16 112 L16 112 L10 40Z", "#1a0b26"); });
      p.part("top", 0, 0, 0, (p) => { const S = -86; p.f(`M-34 ${S + 4} Q-32 ${S + 40} -28 0 L30 0 Q34 ${S + 40} 32 ${S + 2} Q14 ${S - 12} 0 ${S - 10} Q-20 ${S - 12} -34 ${S + 4}Z`, "#4a2170"); p.f(`M-20 ${S - 6} L4 ${S + 40} L22 ${S - 8} L10 ${S - 14} L-8 ${S - 14}Z`, "#f5ecff"); p.f(`M-26 ${S - 2} L0 ${S + 44} L6 ${S + 36} L-14 ${S - 10}Z M24 ${S - 4} L2 ${S + 46} L-2 ${S + 38} L14 ${S - 12}Z`, "#b7ff3c", 2.6);
      p.f("M-32 -34 L34 -36 L36 4 L-32 4Z", "#160a20"); p.l("M-32 -16 L35 -18", "#b7ff3c", 5); p.f("M-4 -26 L6 -34 L16 -26 L12 -8 L0 -8Z", "#e8122f", 2.6); }, 1, K);
      p.at(4 + H * 8, S - 20, H * 0.2 + L * 0.12, () => {
        const shut = Math.sin(t * 1.7) > 0.97; p.part((o.mouth ? "hb" : "ha") + (shut ? "-" : ""), 0, 0, 0, (p) => { p.f("M-10 14 L16 14 L13 -6 L-7 -6Z", "#e2d3f0"); p.f("M-42 10 Q-54 -86 4 -88 Q58 -86 50 8 L38 -4 L-28 -2Z", "#110818");
        p.f("M-26 -44 Q-24 -72 8 -72 Q40 -72 40 -42 Q40 -14 12 10 Q6 12 2 8 Q-24 -14 -26 -44Z", "#fbf5ff"); p.d("M-26 -44 Q-24 -14 2 8 L6 10 Q-12 -14 -12 -46Z", "#d5c2ea");
        const e = o.eye || "#9dff00"; p.d("M-18 -32 Q-6 -42 6 -28 Q-6 -22 -18 -32Z M18 -28 Q26 -42 38 -34 Q30 -22 18 -28Z", INK); p.d("M-9 -32 a4.5 4.5 0 1 0 9 0 a4.5 4.5 0 1 0 -9 0Z M23 -32 a4.5 4.5 0 1 0 9 0 a4.5 4.5 0 1 0 -9 0Z", e); for (const [x, y, s] of [[-12, -48, 4.4], [-1, -54, 5], [15, -54, 5], [27, -49, 4.4]]) { const b = shut ? 0.15 : 1, q = new Path2D(); q.ellipse(x, y, s, s * b, 0, 0, TAU); p.f(q, "#d4143a", 2); const u = new Path2D(); u.arc(x + 1, y - 1, s * 0.35, 0, TAU); if (b === 1) p.d(u, "#fff"); }
        p.d("M2 -8 Q12 -14 22 -9 Q12 2 2 -8Z", "#d4143a"); if (o.mouth) p.d("M3 -8 L7 6 L10 -6Z M14 -6 L18 6 L21 -9Z", "#fff"); p.l("M-20 -20 L-12 -14 M38 -22 L30 -14", "#d4143a", 3);
        p.f("M-40 -30 Q-44 -88 6 -90 Q54 -88 50 -28 L42 -52 L30 -66 L8 -70 L-14 -64 L-26 -48 L-30 -14 L-38 -4Z", "#160a20"); p.l("M-26 -74 Q0 -90 30 -78", "#7a4fae", 4); p.f("M-40 -70 L-58 -96 L-32 -84 L-30 -106 L-18 -80Z", "#ffcf2e", 2.6); }); p.glow(9, -32, 52, "rgba(150,255,0,.55)", 0.4 + o.rage * 0.6); R.t.forEach((r, i) => { r.step(-52 + i * 14, -92 + i * 2, 1.6, dt, t); p.f(r.path(1), r.col, 1.6); });
      });
      p.part("sb", 32, S + 6, -0.75 - A * 1.1 - C * 0.6, (p) => { p.f("M-14 -8 Q-24 36 -32 86 L26 92 Q24 40 14 -6Z", "#5b2a8a"); p.d("M-29 70 L-32 86 L26 92 L25 76Z", "#b7ff3c"); p.l("M-16 34 Q-2 44 14 36 M-20 52 Q0 62 18 54", "#8a55c4", 3); p.f("M-6 86 L-12 112 L-6 113 L-2 98 L-1 118 L5 118 L6 98 L12 115 L17 112 L13 88Z", "#fbf5ff", 2.6); p.l("M-9 112 L-60 176 M2 118 L-20 190 M15 113 L30 186", "rgba(214,255,122,.85)", 1.6); });
    });
  },
};
// ---- 鞍馬 ----
const WING = "M8 -8 Q-28 -84 -108 -108 Q-168 -118 -212 -90 L-170 -76 L-208 -44 L-160 -40 L-188 0 L-140 -8 L-156 38 L-110 18 L-116 64 L-76 32 L-74 72 L-40 34 L-28 60 L10 22Z", WINGI = "M-8 -16 Q-42 -76 -108 -92 Q-138 -98 -164 -90 L-126 -68 L-142 -40 L-100 -44 L-104 -8 L-66 -26 L-56 8 L-30 -12Z";
const BLADES = [-1.12, -0.74, -0.37, 0, 0.37, 0.74, 1.12];
const tengu = {
  ropes: () => ({ s: [0, 1, 2].map((i) => new Rope(7, 132 - i * 16, 22, ["#19c79a", "#fff", "#0f8a6c"][i], { wind: 2.1, grav: 210, shape: (k) => 0.75 + Math.sin(k * 5) * 0.2 })), c: [0, 1].map((i) => new Rope(5, 58, 5, "#ff8a1f", { wind: 1.2, grav: 300 })) }),
  draw(p, o, R, t, dt) {
    const { lean: L, arm: A, crouch: C, head: H, br } = o, hy = -118 + C * 22, S = -88 - br * 2, flap = Math.sin(t * 2.1) * 0.07 + o.rage * Math.sin(t * 11) * 0.12;
    // 翼。力むほど大きく広がる
    const wing = (k, x, r, sx) => p.part(k, x, hy + S + 20, r, (p) => { p.f(WING, k === "wa" ? "#0b2230" : "#0e2c3d"); p.d(WINGI, k === "wa" ? "#0d6f58" : "#12a07c"); p.l("M-20 -26 Q-58 -76 -120 -92 M-96 -62 L-148 -62 M-84 -44 L-128 -26 M-64 -34 L-94 2", "#5dffd0", 3); }, sx, 1.04 + o.rage * 0.06);
    wing("wa", 14, 0.16 - flap - L * 0.08 + C * 0.5 + A * 0.1, -0.92); wing("wb", -14, -0.1 + flap - L * 0.1 - C * 0.5 - A * 0.12, 1.06);
    // 脚と一本歯の下駄
    p.part("la", -24, hy + 4, 0.12 - L * 0.1 + C * 0.13, (p) => { p.f("M-10 62 L8 62 L8 100 L-12 100Z", "#fff"); p.d("M-11 72 L8 70 L8 76 L-11 78Z M-11 86 L8 84 L8 90 L-12 92Z", "#19c79a"); p.f("M-34 -12 Q-54 40 -44 74 Q-16 88 14 72 Q22 30 20 -12Z", "#0c3a38"); p.l("M-30 6 Q-40 40 -34 66 M-10 4 L-12 74 M8 6 L4 68", "#19c79a", 3.4); p.f("M-22 98 L18 98 L18 106 L-22 106Z M-8 106 L6 106 L3 120 L-5 120Z", "#8a4a1c"); });
    p.part("lb", 28, hy + 4, -0.2 - L * 0.1 - C * 0.13, (p) => { p.f("M-6 62 L14 62 L16 100 L-6 100Z", "#fff"); p.d("M-6 72 L15 70 L15 76 L-6 78Z M-6 86 L16 84 L16 90 L-6 92Z", "#19c79a"); p.f("M-22 -12 Q-24 40 -14 74 Q16 88 46 70 Q46 30 30 -12Z", "#0f4a47"); p.l("M-8 6 L-4 72 M12 4 L18 74 M26 6 Q36 36 34 66", "#19c79a", 3.4); p.f("M-16 98 L28 98 L28 106 L-16 106Z M-2 106 L13 106 L10 120 L1 120Z", "#a55a22"); });
    p.at(0, hy, L * 0.13, () => {
      // 奥の腕と錫杖
      p.at(-40, S + 8, 0.5 - A * 1.2 + C * -0.9, () => { p.part("rod", -20, 62, -0.32 + A * 1.6, (p) => { p.f("M-4 96 L4 96 L4 -112 L-4 -112Z", "#7a3d16"); p.f("M0 -112 Q-26 -124 -22 -150 Q-14 -172 0 -178 Q14 -172 22 -150 Q26 -124 0 -112Z M0 -126 Q-12 -134 -11 -150 Q-7 -160 0 -164 Q7 -160 11 -150 Q12 -134 0 -126Z", "#ffcf2e", 3.4); p.l("M-20 -136 q-10 4 -8 16 q8 6 12 -6 M20 -136 q10 4 8 16 q-8 6 -12 -6", "#ffcf2e", 5); }); p.part("sa", 0, 0, 0, (p) => { p.f("M-12 -10 Q-40 22 -44 74 L4 76 Q14 30 14 -6Z", "#cfdedb"); p.d("M-43 60 L-44 74 L4 76 L5 62Z", "#19c79a"); p.f("M-28 70 Q-28 90 -14 90 Q0 90 -4 72Z", "#122f3a"); }); });
      R.s.forEach((r, i) => { r.step(-16 + i * 4, S - 10 + i * 4, 2.9 + i * 0.08, dt, t); p.f(r.path(0.8), r.col); });
      // 胴。白い鈴懸に、袈裟と房
      const K = S / -88; p.part("body", 0, 0, 0, (p) => { const S = -88; p.f(`M-44 ${S + 4} Q-44 ${S + 48} -34 2 L36 2 Q44 ${S + 48} 42 ${S + 2} Q20 ${S - 14} 0 ${S - 12} Q-24 ${S - 14} -44 ${S + 4}Z`, "#fff"); p.d(`M-44 ${S + 4} Q-44 ${S + 48} -34 2 L-18 2 Q-30 ${S + 40} -24 ${S - 6}Z`, "#c3d6d2"); p.f(`M-10 ${S - 12} L6 ${S + 30} L22 ${S - 12} L12 ${S - 14} L5 ${S + 4} L-2 ${S - 14}Z`, "#19c79a", 2.6);
        p.f(`M-32 ${S - 4} L-20 ${S - 10} L-4 ${S + 62} L-16 ${S + 66}Z M36 ${S - 4} L25 ${S - 10} L14 ${S + 62} L26 ${S + 66}Z`, "#ffcf2e", 3); for (const [x, y] of [[-24, 20], [-16, 48], [30, 20], [24, 48]]) { const q = new Path2D(); q.arc(x, S + y, 10, 0, TAU); p.f(q, "#ff8a1f", 3.4); p.d(`M${x - 5} ${S + y - 5} l5 -3 l3 5 l-4 2Z`, "#ffd9a8"); }
        p.f("M-38 -16 L40 -18 L42 6 L-38 8Z", "#0b141d"); p.l("M-36 -8 L40 -10", "#19c79a", 4); p.f("M-8 -20 L12 -21 L16 2 L-6 4Z", "#ffcf2e", 3); }, 1, K);
      R.c.forEach((r, i) => { r.step(-2 + i * 10, 2, 1.6, dt, t); p.f(r.path(1), r.col, 2); });
      // 頭: 鴉の面、金のくちばし、白いたてがみ、頭襟
      p.at(6 + H * 8, S - 20, H * 0.2 + L * 0.12, () => {
        p.part(o.mouth ? "hb" : "ha", 0, 0, 0, (p) => {
          p.f("M-6 -70 L-52 -104 L-36 -72 L-88 -84 L-54 -52 L-98 -40 L-56 -28 L-84 2 L-46 -4 L-54 30 L-20 12 L0 26 L22 10Z", "#fff"); p.l("M-40 -62 L-66 -70 M-44 -42 L-74 -38 M-40 -22 L-62 -8 M-32 -4 L-40 14", "#b9cbc8", 4);
          p.f("M-38 -38 Q-38 -74 4 -76 Q36 -74 42 -44 Q44 -12 24 6 Q4 18 -14 8 Q-36 -6 -38 -38Z", "#123243"); p.d("M-38 -38 Q-36 -6 -14 8 Q-24 -12 -20 -44Z", "#0a1c28");
          p.f(o.mouth ? "M20 -6 Q50 4 70 14 Q48 24 22 12Z" : "M16 -4 Q46 2 66 0 Q44 16 18 10Z", "#d99a12"); if (o.mouth) p.d("M18 -14 L62 6 L22 6Z", "#e8122f");
          p.f(o.mouth ? "M8 -44 Q46 -58 82 -28 Q100 -12 98 12 Q84 -4 60 -6 Q34 -6 14 -4 Q2 -22 8 -44Z" : "M8 -40 Q46 -54 82 -24 Q100 -8 98 18 Q82 2 60 0 Q34 2 14 0 Q2 -18 8 -40Z", "#ffcf2e"); p.l(o.mouth ? "M26 -38 Q56 -42 78 -20" : "M26 -34 Q56 -38 78 -16", "#fff3b0", 5); p.d(o.mouth ? "M32 -26 l12 -3 l-5 8Z" : "M32 -22 l12 -3 l-5 8Z", INK);
          p.d("M-22 -36 Q-8 -52 14 -34 Q4 -20 -10 -22 Q-20 -26 -22 -36Z", INK); p.d("M-15 -35 Q-6 -44 7 -33 Q0 -26 -8 -27 Q-14 -30 -15 -35Z", o.eye || "#5dffd0"); p.d("M-4 -38 l5 3 l-4 6 l-4 -5Z", INK);
          p.f("M-34 -50 Q-10 -66 22 -42 L16 -36 Q-8 -52 -30 -40Z", "#fff", 3); p.l("M-28 -12 L-12 -6 M-24 -2 L-10 2", "#19c79a", 4);
          p.f("M-10 -72 L-6 -96 L8 -104 L24 -98 L28 -74 Q8 -84 -10 -72Z", "#0b141d"); p.l("M-4 -76 L-1 -94 M8 -80 L8 -101 M20 -77 L18 -96", "#ffcf2e", 3); p.l("M-12 -72 Q-32 -56 -34 -30 M28 -74 Q38 -64 40 -50", "#ff8a1f", 4);
        }); p.glow(-4, -34, 40, "rgba(40,255,190,.55)", 0.4 + o.rage * 0.7);
      });
      // 手前の腕と羽団扇
      p.at(40, S + 6, -0.95 - A * 1.0 - C * 0.3 + Math.sin(t * 1.3) * 0.03, () => {
        p.part("sb", 0, 0, 0, (p) => { p.f("M-16 -10 Q-26 36 -34 80 L28 86 Q26 36 16 -8Z", "#fff"); p.d("M-31 64 L-34 80 L28 86 L27 70Z", "#19c79a"); p.l("M-12 14 Q-16 38 -20 56 M6 16 L6 60", "#b9cbc8", 3.4); p.f("M-10 78 Q-12 100 2 102 Q18 100 16 80Z", "#123243"); });
        p.part("fan", 4, 96, 1.5 + A * 1.7 + C * 0.4 + Math.sin(t * 1.7) * 0.05, (p) => { p.f("M-5 26 L5 26 L6 -14 L-6 -14Z", "#7a3d16"); for (const i of [0, 6, 1, 5, 2, 4, 3]) p.at(0, -8, BLADES[i], () => { const l = 96 - Math.abs(i - 3) * 6; p.f(`M-5 0 Q-20 ${-l * 0.55} 0 ${-l} Q20 ${-l * 0.55} 5 0Z`, i % 2 ? "#12a07c" : "#19c79a", 3.4); p.d(`M-11 ${-l * 0.7} L0 ${-l * 0.62} L11 ${-l * 0.7} L0 ${-l + 3}Z`, "#fff"); p.l(`M0 -8 L0 ${-l * 0.6}`, "#0c3a38", 2.6); }); const c = new Path2D(); c.arc(0, -8, 10, 0, TAU); p.f(c, "#ffcf2e", 3.2); });
      });
    });
    // まわりを舞う羽
    if (!p.rim) for (let i = 0; i < 4; i++) { const k = (t * 0.33 + i / 4) % 1, x = Math.cos(t * 1.7 + i * 1.57) * (96 + i * 14) + L * 30, y = hy - 200 * k + 60; p.part("feather", x, y, t * 2 + i, (p) => { p.f("M-16 0 Q0 -10 18 0 Q0 10 -16 0Z", "#0e2c3d", 3); p.l("M-12 0 L14 0", "#5dffd0", 2); }, Math.sin(k * 3.14), Math.sin(k * 3.14)); }
  },
};
const WHO = { oni, kitsune, mukuro, kumo, tengu };

// 動き。act で始め、draw のたびに進む
const LONG = { atk: 0.42, guard: 0.6, hurt: 0.45, cast: 0.6, ult: 0.95, win: 9e9, die: 9e9 };
export class Fighter {
  constructor(id) { const cls = kin(id); this.id = id; this.cls = cls; this.R = WHO[cls].ropes(); this.t = Math.random() * 9; this.a = null; this.k = 0; this.low = 0; this.pose = { lean: 0, arm: 0, crouch: 0, head: 0, br: 0, rage: 0, dx: 0, dy: 0, rot: 0 }; }
  act(a) { if (this.a === "die" || (this.a === "win" && a !== "die")) return; if (this.a === "ult" && this.k < 0.7 && a !== "die") return; this.a = a; this.k = 0; }
  aim() {
    const k = this.k, o = { lean: 0, arm: 0, crouch: 0, head: 0, rage: this.low * 0.35, dx: 0, dy: 0, rot: 0, mouth: false, flash: null };
    if (this.a === "atk") { const w = clamp(k / 0.1), s = clamp((k - 0.1) / 0.07), b = clamp((k - 0.24) / 0.18); o.lean = (-0.5 * w + 2.2 * ease(s)) * (1 - ease(b)); o.arm = (-0.7 * w + 1.55 * ease(s)) * (1 - ease(b)); o.dx = (-8 * w + 54 * ease(s)) * (1 - ease(b)); o.mouth = true; o.rage = 0.6 * (1 - b); }
    else if (this.a === "guard") { const s = ease(clamp(k / 0.1)) * (1 - ease(clamp((k - 0.36) / 0.24))); o.crouch = s; o.lean = -0.6 * s; o.dx = -8 * s; }
    else if (this.a === "hurt") { const s = 1 - ease(clamp(k / 0.45)); o.lean = -2.2 * s; o.head = -1.4 * s; o.dx = -34 * s + Math.sin(k * 90) * 5 * s; o.flash = k < 0.07 ? "#fff" : null; o.mouth = true; }
    else if (this.a === "cast") { const s = Math.sin(clamp(k / 0.6) * Math.PI); o.dy = -14 * s; o.rage = s; o.head = 0.5 * s; o.arm = 0.35 * s; }
    else if (this.a === "ult") { const w = ease(clamp(k / 0.4)), s = ease(clamp((k - 0.5) / 0.1)), b = ease(clamp((k - 0.78) / 0.17)); o.rage = 1.3 * w * (1 - b); o.arm = (-0.8 * w + 1.75 * s) * (1 - b); o.lean = (-0.9 * w + 3 * s) * (1 - b); o.dy = -26 * w * (1 - s); o.dx = 60 * s * (1 - b); o.mouth = true; }
    else if (this.a === "win") { const s = ease(clamp(k / 0.5)); o.arm = 1.1 * s; o.head = 0.6 * s; o.dy = -Math.abs(Math.sin(k * 5)) * 10 * s; o.rage = 0.7 * s; o.mouth = true; }
    else if (this.a === "die") { const s = ease(clamp(k / 0.7)); o.crouch = 1.6 * s; o.lean = -2.6 * s; o.head = 2 * s; o.rot = -0.5 * s; o.dy = 40 * s; o.dx = -40 * s; }
    return o;
  }
  // x,y: 足もと。s: 大きさ(1で背が330)。flip: 左を向く。flat: 1色でぬる(影絵)
  draw(g, x, y, s, flip, dt, { rim = "#fff", rimw = 11, flat = null, drop = "rgba(0,0,0,.85)", cap = 9 } = {}) {
    this.t += dt; if (this.a) { this.k += dt; if (this.k > LONG[this.a]) this.a = null; } const o = this.aim(), q = this.pose, f = 1 - Math.exp(-dt * 34); for (const k of ["lean", "arm", "crouch", "head", "rage", "dx", "dy", "rot"]) q[k] += (o[k] - q[k]) * f; const t = this.t, hurt = this.low;
    // 別の紙に描いてから貼る。描き直しは1秒に25回まで
    const M = g.getTransform(), m = Math.min(cap, Math.hypot(M.a, M.b) * s) * (dt ? fine : 1), z = Math.max(0.25, Math.ceil(m * 5) / 5), W = 660, H = 540, c = (this.c ||= document.createElement("canvas")), w = Math.ceil(W * m), h = Math.ceil(H * m), key = [w, h, rim, rimw, flat, drop, flip, o.flash].join(); this.wait = (this.wait || 0) + dt;
    if (key !== this.key || this.wait > pace || !dt) {
      const dd = Math.min(0.05, this.key ? this.wait : dt); this.key = key; this.wait = 0; q.br = Math.sin(t * (2.1 + hurt * 2)) * (1 + hurt * 0.8); const v = { ...q, mouth: o.mouth, lean: q.lean - hurt * 0.35 + Math.sin(t * 1.05) * 0.12, head: q.head + Math.sin(t * 0.9 + 1) * 0.16 + hurt * 0.35, arm: q.arm + Math.sin(t * 1.4) * 0.05 };
      if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const e = c.getContext("2d"); e.setTransform(1, 0, 0, 1, 0, 0); e.globalCompositeOperation = "source-over"; e.clearRect(0, 0, w, h); const pose = () => { e.setTransform(m, 0, 0, m, 310 * m, 476 * m); e.translate(q.dx * 0.3, 0); e.rotate(q.rot); };
      pose(); e.lineJoin = e.lineCap = "round"; const p = new Pen(e, dye(this.id)); p.z = z; p.bank = bank(this.id + z); WHO[this.cls].draw(p, v, this.R, t, dd); e.globalCompositeOperation = "source-atop"; e.setTransform(1, 0, 0, 1, 0, 0); if (flat || o.flash) { e.fillStyle = flat || o.flash; e.fillRect(0, 0, w, h); } else e.drawImage(shade(w, h), 0, 0);
      if (rim) { e.globalCompositeOperation = "destination-over"; pose(); p.rim = rim + rimw; p.bank = bank(this.id + z + p.rim); e.lineWidth = rimw; e.strokeStyle = rim; WHO[this.cls].draw(p, v, this.R, t, 0); }
      if (drop) { const b = (shadow ||= document.createElement("canvas")), u = b.getContext("2d"), z9 = Math.round(9 * m), w2 = w >> 1, h2 = h >> 1; if (b.width < w2 || b.height < h2) { b.width = Math.max(w2, b.width); b.height = Math.max(h2, b.height); } u.globalCompositeOperation = "copy"; u.drawImage(c, 0, 0, w2, h2); u.globalCompositeOperation = "source-in"; u.fillStyle = drop; u.fillRect(0, 0, w2, h2); e.setTransform(1, 0, 0, 1, 0, 0); e.globalCompositeOperation = "destination-over"; e.drawImage(b, 0, 0, w2, h2, flip ? -z9 : z9, z9, w, h); }
    }
    g.save(); g.translate(x, y); g.scale(flip ? -s : s, s); g.drawImage(c, -310 + q.dx * 0.7, -476 + q.dy, W, H); g.restore();
  }
}
let shadow, tiny, pace = 1 / 25; const small = () => (tiny ||= Object.assign(document.createElement("canvas"), { width: 120, height: 120 }).getContext("2d", { willReadFrequently: true }));
// 部品の置き場。古いものから捨てる
const banks = new Map(), bank = (k) => { let b = banks.get(k); if (b) banks.delete(k); else b = new Map(); banks.set(k, b); if (banks.size > 14) banks.delete(banks.keys().next().value); return b; };
// 遅いスマホでは、描き直す回数をへらし、それでも遅ければ絵を少し粗くする(行ったり来たりしないよう、戻さない)
let slow = 0, held = 0, fine = 1; export function tempo(dt) { const q = dt > 0.045 ? 0.18 : 0.05; slow = slow * (1 - q) + (dt > 0.024 ? q : 0); pace = slow > 0.7 && fine <= 0.5 ? 1 / 6 : slow > 0.5 ? 1 / 14 : slow > 0.2 ? 1 / 18 : 1 / 25; held = slow > 0.6 ? held + 1 : 0; if (held > 12 && fine > 0.5) { fine = fine > 0.8 ? 0.72 : 0.5; held = 0; } }
// 左下ほど粒が大きくなる網点
const fits = new Map(); function shade(w, h) { const k = w * 9999 + h; let c = fits.get(k); if (!c) { c = Object.assign(document.createElement("canvas"), { width: w, height: h }); c.getContext("2d").drawImage(screen(), 0, 0, w, h); if (fits.size > 5) fits.clear(); fits.set(k, c); } return c; }
let dots; function screen() { if (dots) return dots; const c = (dots = Object.assign(document.createElement("canvas"), { width: 1320, height: 1080 })), g = c.getContext("2d"); g.fillStyle = "rgba(20,0,16,.34)"; for (let y = 0; y < 1090; y += 11) for (let x = (y / 11) % 2 ? 0 : 5.5; x < 1330; x += 11) { const k = Math.max(0, Math.min(1, ((640 - x) / 1000) + (y - 540) / 900)); if (k > 0.04) { g.beginPath(); g.arc(x, y, 7.4 * Math.sqrt(k), 0, 7); g.fill(); } } return c; }
// 顔のあたりを切り抜いた絵。選ぶ画面の札や、名前の横に使う
const faces = new Map(), AIM = { oni: [6, -256, 1], kitsune: [8, -246, 1], mukuro: [6, -262, 0.86], kumo: [8, -240, 1], tengu: [16, -254, 0.94] };
export function face(id, w, h, zoom = 1, bg = null) { const k = [id, w, h, zoom, bg].join(), old = faces.get(k); if (old) return old; const d = Math.min(2, globalThis.devicePixelRatio || 1), c = Object.assign(document.createElement("canvas"), { width: w * d, height: h * d }), g = c.getContext("2d"), f = new Fighter(id), [x, y, z] = AIM[kin(id)] || [6, -250, 1], s = (Math.min(w, h) / 105) * zoom * z; f.t = 2; const tmp = document.createElement("canvas").getContext("2d"); for (let i = 0; i < 30; i++) f.draw(tmp, 0, 0, 0.25, false, 0.034); g.scale(d, d); if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); } f.draw(g, w / 2 - x * s, h * 0.56 - y * s, s, false, 0, { rimw: 9 }); faces.set(k, c); return c; }
export const faceNode = (id, w, h, zoom, bg) => { const a = face(id, w, h, zoom, bg), c = Object.assign(document.createElement("canvas"), { width: a.width, height: a.height }); c.getContext("2d").drawImage(a, 0, 0); c.style.width = `${w}px`; c.style.height = `${h}px`; return c; };
// 頭だけの絵。首のつけ根が (0,0) に来る。魂撃ちの小さな姿で使う
const HEAD = { oni: ["mane", "ha"], kitsune: ["head"], mukuro: ["ha", "hb"], kumo: ["ha"], tengu: ["ha"] }, mugs = new Map();
export function mug(id, rim, flat = null, z = 0.8) {
  const k = [id, rim, flat, z].join(), old = mugs.get(k); if (old) return old; const tmp = document.createElement("canvas").getContext("2d"), f = new Fighter(id); f.t = 2; f.draw(tmp, 0, 0, z, false, 0, { rim, rimw: 17, drop: null });
  const c = Object.assign(document.createElement("canvas"), { width: 240 * z, height: 230 * z }), g = c.getContext("2d"), put = (B) => { for (const h of HEAD[kin(id)]) { const q = B.get(h) || B.get(h + "ふち"); g.drawImage(q.v, q.X, q.Y, q.w, q.h); } }; g.setTransform(z, 0, 0, z, 120 * z, 180 * z); put(bank(id + z + rim + 17)); put(bank(id + z)); if (kin(id) === "mukuro") { const p = new Pen(g, dye(id)); g.lineJoin = "round"; fire(p, -7, -20, 11, 1, ["#5fe0ff", "#fff"]); fire(p, 27, -20, 11, 3, ["#5fe0ff", "#fff"]); }
  if (flat) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = flat === "氷" ? "source-atop" : "source-in"; g.fillStyle = flat === "氷" ? "rgba(140,222,255,.55)" : flat; g.fillRect(0, 0, 999, 999); } mugs.set(k, c); return c;
}
