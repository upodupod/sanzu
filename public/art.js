// 絵: 影絵と、魂の色の霧。座標はゲームの単位（井戸の幅が360）
export const C = { L: "#a9cbd9", R: "#e0523a", J: "#e0b84a", A: "#e6dfd0" };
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
let links;
const chain = (g) => {
  if (!links) {
    const c = sheet(30, 66), q = c.getContext("2d"); q.scale(3, 3); q.strokeStyle = "#0a0b0e"; q.lineWidth = 2.2;
    for (const [y, rx] of [[0, 4], [11, 1.4], [22, 4]]) { q.beginPath(); q.ellipse(5, y, rx, 7, 0, 0, 7); q.stroke(); }
    links = c;
  }
  return (x, y0, y1) => { for (let y = y1 - 22; y > y0 - 22; y -= 22) g.drawImage(links, x - 5, y, 10, 22); };
};

function slab(g, x, y, w, key, rim) {
  const r = seeded(key), top = [], bot = [];
  for (let i = 0; i <= 8; i++) {
    top.push([x + (w * i) / 8, y + r(-2, 2)]);
    bot.unshift([x + (w * i) / 8 + r(-4, 4), y + 11 + Math.sin((i / 8) * Math.PI) * r(12, 28)]);
  }
  const line = (ps) => ps.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p)));
  g.beginPath(); line([...top, ...bot]); g.closePath(); g.fillStyle = "#08090b"; g.fill();
  g.beginPath(); line(top); g.strokeStyle = rim; g.lineWidth = 3.2; g.lineJoin = "round"; g.stroke();
}

const brambles = new Map();
function bramble(w, h, key, rim) {
  const id = [w, h, key, rim].join();
  if (brambles.has(id)) return brambles.get(id);
  const M = 26, c = sheet((w + M * 2) * 2, (h + M * 2) * 2), g = c.getContext("2d"), r = seeded(key);
  g.scale(2, 2); g.translate(M, M); g.lineCap = g.lineJoin = "round";
  const tall = h > w, len = tall ? h : w, across = tall ? w : h;
  for (let n = 0; n < 2; n++) {
    const q = [], ph = r(0, 6), fr = r(0.09, 0.13);
    for (let s = 3; s <= len - 3; s += 3) {
      const o = across / 2 + Math.sin(s * fr + ph) * (across / 2 - 5) + r(-1.5, 1.5);
      q.push(tall ? [o, s] : [s, o]);
    }
    for (const [lw, col, off] of [[6, "#0a0708", 0], [1.5, rim, -2]]) {
      g.beginPath(); q.forEach(([x, y], i) => (i ? g.lineTo(x, y + off) : g.moveTo(x, y + off))); g.strokeStyle = col; g.lineWidth = lw; g.stroke();
    }
    for (let i = 1; i < q.length - 1; i += 2) {
      const a = Math.atan2(q[i + 1][1] - q[i - 1][1], q[i + 1][0] - q[i - 1][0]) + (i % 4 === 1 ? 1 : -1) * r(1.1, 1.8), L = r(9, 17), [x, y] = q[i];
      const cx = Math.cos(a), sy = Math.sin(a);
      g.beginPath(); g.moveTo(x - sy * 3.5, y + cx * 3.5); g.lineTo(x + cx * L, y + sy * L); g.lineTo(x + sy * 3.5, y - cx * 3.5); g.fillStyle = "#0a0708"; g.fill();
      g.beginPath(); g.moveTo(x + cx * 4, y + sy * 4); g.lineTo(x + cx * L, y + sy * L); g.strokeStyle = rim; g.lineWidth = 1.5; g.stroke();
    }
  }
  const o = { c, M }; brambles.set(id, o);
  return o;
}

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

// 骸。p.y は足もと。k は押されているボタン（1=左 2=右 4=跳）
export function corpse(g, x, y, p, time) {
  const run = p.g && Math.abs(p.vx) > 25, st = Math.sin(time * 15), up = !p.g && p.vy > 0, bob = p.g && !run ? Math.sin(time * 3) * 0.8 : 0;
  g.save(); g.translate(x, y - 2); g.scale(0.56 * p.f, 0.56); g.rotate(run ? 0.12 : up ? 0.1 : p.g ? 0 : -0.06);
  const limb = (q, w) => { g.beginPath(); q.forEach((a, i) => (i ? g.lineTo(...a) : g.moveTo(...a))); g.strokeStyle = "#d3cbb9"; g.lineWidth = w; g.stroke(); };
  g.lineCap = g.lineJoin = "round";
  if (p.g) { const a = run ? st * 13 : 0; limb([[-6, -32], [-7 + a * 0.6, -16], [-8 + a, 0 - Math.max(0, -st * a) * 0.02]], 4.4); limb([[7, -32], [8 - a * 0.6, -16], [8 - a, 0]], 4.4); }
  else if (up) { limb([[-6, -32], [-16, -16], [-30, -6]], 4.4); limb([[7, -32], [17, -18], [12, 2]], 4.4); }
  else { limb([[-6, -32], [-14, -18], [-9, 0]], 4.4); limb([[7, -32], [18, -20], [16, -2]], 4.4); }
  g.translate(0, bob);
  const ay = p.g ? (run ? st * 7 : 0) : up ? -40 : -56;
  limb([[10, -72], [26, -64 + ay * 0.35], [34, -54 + ay]], 4); limb([[-10, -72], [-26, -62 + ay * 0.35], [-36, -50 + ay * 0.8]], 4);
  const tr = -p.vx * p.f * 0.05, lift = p.g ? 0 : p.vy * 0.018, j = (n) => Math.sin(time * 7 + n) * 2;
  g.beginPath(); g.moveTo(-3, -90); g.bezierCurveTo(-21, -80, -22, -50, -27 + tr, -24 + lift);
  [[-19, -8], [-13, -22], [-7, -5], [0, -20], [7, -6], [12, -21], [20, -10]].forEach(([a, b], i) => g.lineTo(a + tr * (1 - i / 8) + j(i), b + lift));
  g.bezierCurveTo(21, -46, 20, -80, 5, -90); g.closePath(); g.fillStyle = "#0c0b0e"; g.fill(); g.strokeStyle = "rgba(230,223,208,.6)"; g.lineWidth = 1.6; g.stroke();
  [["L", -8, -54], ["R", 8, -54], ["J", 0, -71]].forEach(([r, fx, fy], i) => flame(g, fx * p.f, fy, 7, C[r], p.k & (1 << i) ? 1 : 0, time + i));
  g.fillStyle = "#e6dfd0"; g.beginPath(); g.ellipse(0, -106, 16, 17, 0, 0, 7); g.fill(); g.fillRect(-9, -97, 18, 13);
  g.fillStyle = "#0c0b0e"; g.beginPath(); g.ellipse(-4, -105, 4.8, 5.8, 0.15, 0, 7); g.ellipse(9, -105, 4.8, 5.8, -0.15, 0, 7); g.fill();
  g.beginPath(); g.moveTo(3, -99); g.lineTo(0.4, -94.5); g.lineTo(5.6, -94.5); g.fill();
  g.strokeStyle = "#0c0b0e"; g.lineWidth = 1.2; for (const q of [-5, -1.6, 1.8, 5.2]) { g.beginPath(); g.moveTo(q, -90); g.lineTo(q, -84); g.stroke(); }
  g.restore();
}

function backdrop(g, H, cam, x, y, tint, low) {
  g.fillStyle = INK; g.fillRect(0, 0, W, H);
  const f = g.createRadialGradient(x, y, 8, x, y, low ? 330 : 300);
  f.addColorStop(0, rgba(tint, 0.74)); f.addColorStop(0.35, rgba(tint, 0.4)); f.addColorStop(0.75, rgba(tint, 0.13)); f.addColorStop(1, rgba(tint, 0.03));
  g.fillStyle = f; g.fillRect(0, 0, W, H);
  walls.forEach((c, i) => { const o = ((cam * [0.45, 0.75, 1][i]) % TILE + TILE) % TILE; for (let q = o - TILE; q < H; q += TILE) g.drawImage(c, 0, q, W, TILE); });
}

// v: 描く内容 {tint, plats, thorns, chaser, strikes, body, cam}
export function scene(g, H, v, time) {
  const Y = (y) => H - (y - v.cam), by = Y(v.body.y), low = v.chaser !== undefined && !v.plats;
  const cy = v.chaser !== undefined ? Y(v.chaser) : 0;
  backdrop(g, H, v.cam, v.body.x, low ? Math.max(by - 20, Math.min(cy - 30, by + 220)) : by - 24, v.tint, low);
  if (v.plats) {
    const seen = v.plats.filter((p) => Y(p[1]) > -20 && Y(p[1]) < H + 40), hang = chain(g), rim = v.thorns ? C.L : "#dcebf1";
    for (const [x, y, w] of seen) if (y > 0) { hang(x + 13, -22, Math.min(Y(y), H + 22)); hang(x + w - 13, -22, Math.min(Y(y), H + 22)); }
    for (const [x, y, w] of seen) slab(g, x, Y(y), w, x + y * 3, rim);
  } else if (v.cam < 60) { g.fillStyle = "#08090b"; g.fillRect(0, Y(0), W, H); }
  if (v.thorns) for (const [x, y, w, h] of v.thorns) {
    const ty = Y(y + h); if (ty > H + 40 || ty + h < -40) continue;
    const { c, M } = bramble(w, h, x + y * 7, v.plats ? C.R : "#ff8a6e"); g.drawImage(c, x - M, ty - M, w + M * 2, h + M * 2);
  }
  if (v.chaser !== undefined) {
    const rim = v.plats ? C.J : "#ffd76a";
    for (const [x, top, out] of v.strikes) {
      if (!out) {
        const a = 0.32 + 0.22 * Math.sin(time * 16), q = g.createLinearGradient(0, H, 0, 0); q.addColorStop(0, rgba(C.J, a)); q.addColorStop(1, rgba(C.J, a * 0.2));
        g.fillStyle = q; g.fillRect(x - 13, 0, 26, H); arm(g, x, cy + 70, x + Math.sin(time * 30) * 2, Math.min(cy, H) - 34, 4, 17, rim, 0.5);
      } else arm(g, x, cy + 60, x, Y(top) + 26, Math.sin(time * 20) * 7, 21, rim, 0.75);
    }
    horde(g, cy, H, time, v.body.x, rim);
  }
  corpse(g, v.body.x, by, v.body, time);
  g.fillStyle = rgba(C.A, 0.35);
  for (let i = 0; i < 34; i++) { const s = 0.5 + (i % 5) * 0.22; g.beginPath(); g.arc((i * 97.3 + Math.sin(time * 0.4 + i) * 9) % W, (((i * 61.7 + v.cam * 0.8 - time * (5 + (i % 4) * 3)) % H) + H) % H, s, 0, 7); g.fill(); }
  const t = g.createLinearGradient(0, 0, 0, 90); t.addColorStop(0, rgba(INK, 0.9)); t.addColorStop(1, rgba(INK, 0)); g.fillStyle = t; g.fillRect(0, 0, W, 90);
}

// 表紙と部屋の背景
export function title(g, H, time, lit) {
  g.fillStyle = INK; g.fillRect(0, 0, W, H);
  const f = g.createRadialGradient(W / 2, H * 0.8, 10, W / 2, H * 0.8, H * 0.62); f.addColorStop(0, rgba(C.J, 0.34)); f.addColorStop(1, rgba(C.J, 0));
  g.fillStyle = f; g.fillRect(0, 0, W, H);
  walls.forEach((c) => { for (let q = -(TILE - (time * 0) % TILE); q < H; q += TILE) g.drawImage(c, 0, q, W, TILE); });
  horde(g, H - 92, H, time, W / 2, C.J);
  if (lit) [["L", -46], ["J", 0], ["R", 46]].forEach(([k, dx], i) => flame(g, W / 2 + dx, H * lit + Math.sin(time * 1.3 + i * 2) * 5 - (k === "J" ? 12 : 0), 11, C[k], 0.35, time + i));
}
export function grain() {
  const c = sheet(160, 160), g = c.getContext("2d"), im = g.createImageData(160, 160);
  for (let i = 0; i < im.data.length; i += 4) { const v = Math.random() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 20; }
  g.putImageData(im, 0, 0); return `url(${c.toDataURL()})`;
}
