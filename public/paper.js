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
  path(tip = 0) { const q = this.p, A = [], B = [], p = new Path2D(); for (let i = 0; i < q.length; i++) { const a = q[Math.max(0, i - 1)], b = q[Math.min(q.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, k = i / (q.length - 1), w = this.w * (this.shape ? this.shape(k) : 1 - k * (1 - tip)) * 0.5; A.push([q[i][0] - (dy / d) * w, q[i][1] + (dx / d) * w]); B.unshift([q[i][0] + (dy / d) * w, q[i][1] - (dx / d) * w]); } const L = [...A, ...B]; p.moveTo(...L[0]); for (let i = 1; i < L.length; i++) { const [x, y] = L[i], [u, v] = L[(i + 1) % L.length]; p.quadraticCurveTo(x, y, (x + u) / 2, (y + v) / 2); } p.closePath(); p.band = L; return p; }
}
// SVGの道(M L H V Q C S T A Z)を点の並びにする。何度も使うので覚えておく
const flats = new Map(); export function flat(d) {
  let R = flats.get(d); if (R) return R; R = []; const T = d.match(/[a-zA-Z]|-?(?:\d*\.\d+|\d+)(?:e-?\d+)?/g) || []; let i = 0, x = 0, y = 0, sx = 0, sy = 0, c = "", px = 0, py = 0, L = null; const n = () => +T[i++], cub = (a, b, e, f, u, v) => { const N = 14, X = x, Y = y; for (let k = 1; k <= N; k++) { const t = k / N, w = 1 - t; L.push([w ** 3 * X + 3 * w * w * t * a + 3 * w * t * t * e + t ** 3 * u, w ** 3 * Y + 3 * w * w * t * b + 3 * w * t * t * f + t ** 3 * v]); } x = u; y = v; };
  while (i < T.length) {
    if (/[a-zA-Z]/.test(T[i])) c = T[i++]; const r = c === c.toLowerCase() ? 1 : 0, ox = r * x, oy = r * y, C = c.toUpperCase();
    if (C === "M") { x = ox + n(); y = oy + n(); sx = x; sy = y; R.push((L = [[x, y]])); c = r ? "l" : "L"; } else if (C === "Z") { L.closed = true; x = sx; y = sy; } else if (C === "L") { x = ox + n(); y = oy + n(); L.push([x, y]); } else if (C === "H") { x = ox + n(); L.push([x, y]); } else if (C === "V") { y = oy + n(); L.push([x, y]); }
    else if (C === "Q" || C === "T") { let a, b; if (C === "Q") { a = ox + n(); b = oy + n(); } else { a = 2 * x - px; b = 2 * y - py; } const u = ox + n(), v = oy + n(); cub(x + (a - x) * 2 / 3, y + (b - y) * 2 / 3, u + (a - u) * 2 / 3, v + (b - v) * 2 / 3, u, v); px = a; py = b; continue; }
    else if (C === "C" || C === "S") { let a, b; if (C === "C") { a = ox + n(); b = oy + n(); } else { a = 2 * x - px; b = 2 * y - py; } const e = ox + n(), f = oy + n(), u = ox + n(), v = oy + n(); cub(a, b, e, f, u, v); px = e; py = f; continue; }
    else if (C === "A") { const a = n(); n(); n(); const la = n(), sw = n(), u = ox + n(), v = oy + n(), dx = u - x, dy = v - y, q = Math.hypot(dx, dy) || 1, rr = Math.max(a, q / 2), h = Math.sqrt(rr * rr - q * q / 4) * (la === sw ? -1 : 1), cx = (x + u) / 2 - dy / q * h * -1 * -1, cy = (y + v) / 2 + dx / q * h, a0 = Math.atan2(y - cy, x - cx); let a1 = Math.atan2(v - cy, u - cx) - a0; if (sw && a1 < 0) a1 += TAU; if (!sw && a1 > 0) a1 -= TAU; for (let k = 1; k <= 20; k++) L.push([cx + Math.cos(a0 + a1 * k / 20) * rr, cy + Math.sin(a0 + a1 * k / 20) * rr]); x = u; y = v; }
    px = x; py = y;
  }
  if (flats.size > 6000) flats.clear(); flats.set(d, R); return R;
}
const boxes = new Map(), boxOf = (d) => { if (d.box) return d.box; if (d.disc) { const [x, y, a, b] = d.disc; return (d.box = [x - a, y - b, x + a, y + b]); } let b = typeof d === "string" && boxes.get(d); if (b) return b; const L = d.band || flat(d).flat(); b = [1e9, 1e9, -1e9, -1e9]; for (const [x, y] of L) { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); } if (typeof d === "string") boxes.set(d, b); else d.box = b; return b; };
// 筆の線。両はし、または片はしが細くなる。k: both(両はし) out(先細り) in(入りが細い) lash(まつげ。まんなかより先が太い)
const PRO = { both: (k) => Math.sin(Math.PI * Math.min(1, Math.max(0, k))) ** 0.75, out: (k) => (1 - k) ** 0.75, in: (k) => k ** 0.75, lash: (k) => Math.min(1, k * 2.4) * (1 - k ** 5) ** 0.8, flat: () => 1 }, strokes = new Map();
export const brush = (d, w, k = "both") => { const key = `${d}|${w}|${k}`; let q = strokes.get(key); if (q) return q; q = new Path2D(); for (const L of flat(d)) { const S = [0]; for (let i = 1; i < L.length; i++) S.push(S[i - 1] + Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1])); const A = [], B = [], all = S.at(-1) || 1; L.forEach(([x, y], i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1, r = (w / 2) * PRO[k](S[i] / all); A.push([x - (dy / m) * r, y + (dx / m) * r]); B.unshift([x + (dy / m) * r, y - (dx / m) * r]); }); const Q = [...A, ...B]; q.moveTo(...Q[0]); for (const p of Q) q.lineTo(...p); q.closePath(); } if (strokes.size > 5000) strokes.clear(); strokes.set(key, q); return q; };
// 和柄。s: 1つの大きさ
const PAT = {
  seig(g, [x0, y0, x1, y1], s) { let r = 0; for (let y = y0; y < y1 + s * 2; y += s * 0.5, r++) for (let x = x0 - s + (r % 2 ? s : 0); x < x1 + s * 2; x += s * 2) for (const k of [1, 0.68, 0.36]) { g.beginPath(); g.arc(x, y + s * 0.5, s * k, Math.PI, TAU); g.stroke(); } },
  asa(g, [x0, y0, x1, y1], s) { const h = s * 0.866; let r = 0; g.beginPath(); for (let y = y0 - h; y < y1 + h; y += h, r++) for (let x = x0 - s + (r % 2 ? s / 2 : 0); x < x1 + s; x += s) for (const u of [1, -1]) { const A = [[x, y], [x + s, y], [x + s / 2, y + h * u]], c = [x + s / 2, y + (h / 3) * u]; g.moveTo(...A[0]); g.lineTo(...A[1]); g.lineTo(...A[2]); g.closePath(); for (const a of A) { g.moveTo(...a); g.lineTo(...c); } } g.stroke(); },
  uro(g, [x0, y0, x1, y1], s) { const h = s * 0.866; let r = 0; g.beginPath(); for (let y = y0; y < y1 + h; y += h, r++) for (let x = x0 - s + (r % 2 ? s / 2 : 0); x < x1 + s; x += s) { g.moveTo(x, y + h); g.lineTo(x + s / 2, y); g.lineTo(x + s, y + h); g.closePath(); } g.fill(); },
  kik(g, [x0, y0, x1, y1], s) { const w = s * 1.732; let r = 0; for (let y = y0 - s; y < y1 + s * 2; y += s * 1.5, r++) for (let x = x0 - w + (r % 2 ? w / 2 : 0); x < x1 + w; x += w) for (const k of [1, 0.55]) { g.beginPath(); for (let i = 0; i < 7; i++) g.lineTo(x + Math.sin(i * 1.0472) * s * k, y + Math.cos(i * 1.0472) * s * k); g.stroke(); } },
  sip(g, [x0, y0, x1, y1], s) { for (let y = y0 - s; y < y1 + s * 2; y += s) for (let x = x0 - s; x < x1 + s * 2; x += s) { g.beginPath(); g.arc(x, y, s * 0.7071, 0, TAU); g.stroke(); } },
  ya(g, [x0, y0, x1, y1], s) { let r = 0; g.beginPath(); for (let x = x0; x < x1 + s; x += s, r++) for (let y = y0 - s * 3 + (r % 2 ? s : 0); y < y1 + s * 2; y += s * 2) { g.moveTo(x, y); g.lineTo(x + s / 2, y + s * 0.45); g.lineTo(x + s, y); g.lineTo(x + s, y + s); g.lineTo(x + s / 2, y + s * 1.45); g.lineTo(x, y + s); g.closePath(); } g.fill(); },
  st(g, [x0, y0, x1, y1], s) { g.beginPath(); for (let x = x0; x < x1 + s; x += s) { g.moveTo(x, y0); g.lineTo(x, y1); } g.stroke(); },
  ichi(g, [x0, y0, x1, y1], s) { let r = 0; g.beginPath(); for (let y = y0; y < y1 + s; y += s, r++) for (let x = x0 + (r % 2 ? s : 0); x < x1 + s; x += s * 2) g.rect(x, y, s, s); g.fill(); },
  dot(g, [x0, y0, x1, y1], s) { let r = 0; g.beginPath(); for (let y = y0; y < y1 + s; y += s * 0.7, r++) for (let x = x0 + (r % 2 ? s / 2 : 0); x < x1 + s; x += s) { g.moveTo(x + s * 0.16, y); g.arc(x, y, s * 0.16, 0, TAU); } g.fill(); },
};
// 1回目は白いふちだけ、2回目に色をぬる
export class Pen {
  constructor(g, dye = null) { this.g = g; this.rim = 0; this.flash = null; this.dye = dye; }
  f(d, col, lw = 3.2) { if (!this.rim && this.bank === null && lw > 2.5) { const b = boxOf(d), k = Math.min(b[2] - b[0], b[3] - b[1]); if (k > 16) return this.s(d, col, { lw, sh: Math.min(8, 2 + k * 0.07), dark: 0.32, hi: 2.2, light: 0.34, grad: 0.16 }); } const { g } = this, p = typeof d === "string" ? P(d) : d; if (this.rim) return g.stroke(p); g.fillStyle = this.dye ? this.dye(col, lw > 3) : col; g.fill(p); if (lw) { g.lineWidth = lw; g.strokeStyle = this.flash || INK; g.stroke(p); } }
  // ふちには出ない細かい絵
  d(d, col) { if (this.rim) return; const { g } = this; g.fillStyle = this.dye ? this.dye(col) : col; g.fill(typeof d === "string" ? P(d) : d); }
  l(d, col, w = 3) { if (this.rim) return; const { g } = this; g.lineWidth = w; g.strokeStyle = this.dye ? this.dye(col) : col; g.stroke(typeof d === "string" ? P(d) : d); }
  /* ---- 塗りこみ。s: 影と光のついた面、t: 筆の線、x: 和柄、h: 斜線の影、m: ぼかした影や赤み ---- */
  // 光は左上から。sh: 影のずらし(0で影なし)、hi: 光のふち、grad: 下ほど暗く、deep: 2段目の影
  s(d, col, { lw = 3, sh = 7, dark = 0.42, hi = 3, light = 0.45, grad = 0.3, deep = 0, ink = INK, a = 0.9, tex } = {}) {
    const { g } = this, p = typeof d === "string" ? P(d) : d; if (this.rim) return g.stroke(p); const [x0, y0, x1, y1] = boxOf(d), cx = Math.cos(a), cy = Math.sin(a); if (lw) { g.lineWidth = lw * 1.15; g.strokeStyle = this.flash || ink; g.translate(cx * lw * 0.3, cy * lw * 0.42); g.stroke(p); g.translate(-cx * lw * 0.3, -cy * lw * 0.42); }
    g.fillStyle = this.dye ? this.dye(col, lw > 2) : col; g.fill(p); g.save(); g.clip(p); if (tex) tex(this);
    const cut = (k, c, m) => { const q = new Path2D(); q.rect(x0 - 40, y0 - 40, x1 - x0 + 80, y1 - y0 + 80); q.addPath(p, { e: -cx * k, f: -cy * k }); g.globalCompositeOperation = m; g.fillStyle = c; g.fill(q, "evenodd"); };
    if (grad) { const q = g.createLinearGradient(x0, y0, x0 + (x1 - x0) * 0.25, y1); q.addColorStop(0.15, "rgba(74,18,92,0)"); q.addColorStop(1, `rgba(74,18,92,${grad})`); g.globalCompositeOperation = "multiply"; g.fillStyle = q; g.fillRect(x0 - 4, y0 - 4, x1 - x0 + 8, y1 - y0 + 8); }
    if (sh) cut(sh, `rgba(70,16,92,${dark})`, "multiply"); if (deep) cut(sh * 0.42, `rgba(50,8,70,${deep})`, "multiply"); if (hi) cut(-hi, `rgba(255,244,226,${light})`, "soft-light"), cut(-hi * 0.55, `rgba(255,248,236,${light * 0.7})`, "source-atop"); g.restore();
    if (lw) { g.lineWidth = lw * 0.82; g.strokeStyle = this.flash || ink; g.stroke(p); }
  }
  // 顔からつき出た所(鼻、くちばし、長い首)。平らな絵では fn を描くだけ。立体にする時は q の芯と太さから本物の筒を作る。q: { col, L: [[x, y, z, 横の太さ, たての太さ]…] }
  vol(q, fn) { fn(); }
  t(d, col = INK, w = 3, k = "both") { if (this.rim) return; const { g } = this; g.fillStyle = this.dye ? this.dye(col) : col; g.fill(brush(d, w, k)); }
  in(d, fn, mode = "source-over") { if (this.rim) return; const { g } = this; g.save(); g.clip(typeof d === "string" ? P(d) : d); g.globalCompositeOperation = mode; fn(g); g.restore(); }
  x(d, kind, col, s = 12, { r = 0, w = 1.6, a = 1, m = "source-over", ox = 0, oy = 0 } = {}) { this.in(d, (g) => { const b = boxOf(d), X = (b[0] + b[2]) / 2, Y = (b[1] + b[3]) / 2, R = Math.hypot(b[2] - b[0], b[3] - b[1]) / 2; g.translate(X + ox, Y + oy); g.rotate(r); g.globalAlpha = a; g.lineWidth = w; g.strokeStyle = g.fillStyle = this.dye ? this.dye(col) : col; PAT[kind](g, r ? [-R, -R, R, R] : [b[0] - X - s, b[1] - Y - s, b[2] - X + s, b[3] - Y + s], s); }, m); }
  h(d, col = INK, r = -0.7, gap = 5, w = 1.5, a = 0.75) { this.in(d, (g) => { const b = boxOf(d), R = Math.hypot(b[2] - b[0], b[3] - b[1]) / 2; g.translate((b[0] + b[2]) / 2, (b[1] + b[3]) / 2); g.rotate(r); g.globalAlpha = a; g.fillStyle = this.dye ? this.dye(col) : col; g.beginPath(); for (let y = -R; y < R; y += gap) { g.moveTo(-R, y); g.lineTo(R, y - w / 2); g.lineTo(R, y + w / 2); } g.fill(); }); }
  m(d, x, y, r, col, a = 0.5, mode = "multiply", q = 1) { this.in(d, (g) => { g.translate(x, y); g.scale(1, q); const k = g.createRadialGradient(0, 0, 0, 0, 0, r); k.addColorStop(0, this.dye ? this.dye(col) : col); k.addColorStop(1, mode === "multiply" ? "#fff" : "transparent"); g.globalAlpha = a; g.fillStyle = k; g.fillRect(-r, -r, r * 2, r * 2); }, mode); }
  // 形の変わらない部品は、1回だけ描いて紙にしておき、動かして貼る。fn の中に、時間で変わるものを入れないこと
  part(k, x, y, r, fn, sx = 1, sy = 1) {
    if (this.only && !this.only.includes(k)) return; // only: この部品だけ描く
    const { g, bank: B, z } = this, key = this.rim ? k + "ふち" : k; let c = B.get(key);
    if (!c) { const t = small(), pen = (e) => { const p = new Pen(e, this.dye); p.rim = this.rim; p.bank = null; e.lineJoin = e.lineCap = "round"; e.lineWidth = g.lineWidth; e.strokeStyle = g.strokeStyle; return p; }; t.setTransform(1, 0, 0, 1, 0, 0); t.clearRect(0, 0, 120, 120); t.setTransform(0.25, 0, 0, 0.25, 60, 60); fn(pen(t)); const d = t.getImageData(0, 0, 120, 120).data; let x0 = 120, y0 = 120, x1 = 0, y1 = 0; for (let n = 3; n < d.length; n += 4) if (d[n]) { const q = (n >> 2) % 120, u = Math.floor(n / 480); x0 = Math.min(x0, q); x1 = Math.max(x1, q); y0 = Math.min(y0, u); y1 = Math.max(y1, u); }
      const X = (x0 - 61) * 4, Y = (y0 - 61) * 4, w = Math.max(4, (x1 - x0 + 3) * 4), h = Math.max(4, (y1 - y0 + 3) * 4), v = Object.assign(document.createElement("canvas"), { width: Math.ceil(w * z), height: Math.ceil(h * z) }), e = v.getContext("2d"); e.setTransform(z, 0, 0, z, -X * z, -Y * z); fn(pen(e)); c = { v, X, Y, w: v.width / z, h: v.height / z }; B.set(key, c); }
    this.at(x, y, r, () => g.drawImage(c.v, c.X, c.Y, c.w, c.h), sx, sy);
  }
  at(x, y, r, fn, sx = 1, sy = sx) { const { g } = this; g.save(); g.translate(x, y); if (r) g.rotate(r); if (sx !== 1 || sy !== 1) g.scale(sx, sy); fn(); g.restore(); }
  glow(x, y, r, col, a = 1) { if (this.rim) return; const { g } = this; g.save(); g.globalCompositeOperation = "lighter"; const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, this.dye ? this.dye(col) : col); q.addColorStop(1, "transparent"); g.globalAlpha = a; g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); }
}
// 描かない筆。布や髪だけを先へ進める時と、部品を1枚ずつ先に作る時に使う。few: 作ってよい枚数、made: 作ったか
const nil = () => new Proxy({ lineWidth: 1, strokeStyle: INK }, { get: (o, k) => (k in o ? o[k] : () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0, width: 0, addColorStop() {} })) });
export class Dry extends Pen {
  constructor(dye, few = 0) { super(nil(), dye); this.few = few; this.made = false; this.bank = new Map(); }
  f() {} d() {} l() {} s() {} t() {} in() {} x() {} h() {} m() {} glow() {}
  part(k, ...a) { if (!this.few || this.bank.has(this.rim ? k + "ふち" : k)) return; this.few--; this.made = true; super.part(k, ...a); }
}
// 炎。kは大きさ
export const fire = (p, x, y, s, t, cols) => (p.blaze ? p.blaze(x, y, s, t, cols) : cols.forEach((c, i) => { const k = 1 - i * 0.3, w = s * k, q = new Path2D(), f = (n) => Math.sin(t * 13 + n * 2.1 + i) * s * 0.14; q.moveTo(x - w * 0.62, y); q.bezierCurveTo(x - w * 0.8, y - w * 0.7, x - w * 0.2 + f(1), y - w * 0.9, x + f(2), y - w * (1.75 + 0.2 * Math.sin(t * 17 + i))); q.bezierCurveTo(x + w * 0.3 + f(3), y - w * 0.9, x + w * 0.8, y - w * 0.6, x + w * 0.62, y); q.bezierCurveTo(x + w * 0.4, y + w * 0.5, x - w * 0.4, y + w * 0.5, x - w * 0.62, y); i ? p.d(q, c) : p.f(q, c, 0); }));
// まる
export const disc = (x, y, r, q = r) => { const p = new Path2D(); p.ellipse(x, y, r, q, 0, 0, TAU); p.disc = [x, y, r, q]; return p; };
// 太さのある、うねる筒。pts: 通る点、w(k): 太さ
export const tube = (pts, w) => { const n = pts.length, A = [], B = [], p = new Path2D(); for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, r = w(i / (n - 1)) / 2; A.push([pts[i][0] - (dy / d) * r, pts[i][1] + (dx / d) * r]); B.unshift([pts[i][0] + (dy / d) * r, pts[i][1] - (dx / d) * r]); } const L = [...A, ...B]; p.moveTo(...L[0]); for (let i = 1; i < L.length; i++) { const [x, y] = L[i], [u, v] = L[(i + 1) % L.length]; p.quadraticCurveTo(x, y, (x + u) / 2, (y + v) / 2); } p.closePath(); p.band = L; return p; };
// 4つの点をなめらかにつなぐ
export const bend = (a, b, c, d, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const k = i / n, u = 1 - k; return [0, 1].map((j) => u * u * u * a[j] + 3 * u * u * k * b[j] + 3 * u * k * k * c[j] + k * k * k * d[j]); });
// 点を順に通るなめらかな線。n: 点と点の間の細かさ
export const curve = (Q, n = 6) => { const R = [Q[0]]; for (let i = 0; i < Q.length - 1; i++) { const a = Q[Math.max(0, i - 1)], b = Q[i], c = Q[i + 1], d = Q[Math.min(Q.length - 1, i + 2)]; for (let j = 1; j <= n; j++) { const t = j / n, u = t * t, w = u * t; R.push([0, 1].map((m) => 0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * u + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * w))); } } return R; };
