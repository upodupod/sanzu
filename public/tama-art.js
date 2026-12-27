// 魂撃ちの絵。本番も、カードやクラスの見本も、同じものを描く
import { spirit, flame } from "./art.js";
import { fogAt, orbs, ring, vents } from "./tama-core.js";
export const GOLD = "#ffd75e", FLOOR = { haka: ["#1b1f27", "#222732", "#39404d"], kawa: ["#17232a", "#1c2b33", "#35505c"], goku: ["#271918", "#31201d", "#5d342a"] };
export const disc = (g, x, y, r) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, 7); g.fill(); };
const box = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const WALL = {
  haka(g, x, y) { g.fillStyle = "rgba(0,0,0,.4)"; box(g, x + 0.02, y + 0.3, 1, 0.8, 0.1); g.fillStyle = "#3b4250"; box(g, x + 0.02, y + 0.1, 0.96, 0.88, 0.08); g.fillStyle = "#6d7686"; box(g, x + 0.04, y - 0.28, 0.92, 1.02, [0.4, 0.4, 0.06, 0.06]); g.fillStyle = "#8a94a6"; box(g, x + 0.16, y - 0.18, 0.68, 0.1, 0.05); g.fillStyle = "#454c5a"; box(g, x + 0.45, y + 0.02, 0.1, 0.5, 0.02); box(g, x + 0.3, y + 0.14, 0.4, 0.1, 0.02); },
  // 河原の石積み
  kawa(g, x, y) { g.fillStyle = "rgba(0,0,0,.4)"; box(g, x + 0.02, y + 0.3, 1, 0.8, 0.2); for (const [a, b, w, h, c] of [[0, 0.46, 1, 0.52, "#4d5b62"], [0.08, 0.12, 0.84, 0.46, "#6b7b83"], [0.18, -0.18, 0.62, 0.4, "#8898a0"], [0.32, -0.38, 0.34, 0.28, "#a9b8bf"]]) { g.fillStyle = "#0d1418"; box(g, x + a, y + b, w, h, 0.22); g.fillStyle = c; box(g, x + a + 0.03, y + b + 0.03, w - 0.06, h - 0.09, 0.2); } },
  // 針の山
  goku(g, x, y) { g.fillStyle = "rgba(0,0,0,.45)"; box(g, x + 0.02, y + 0.3, 1, 0.8, 0.1); g.fillStyle = "#3a2320"; box(g, x + 0.01, y + 0.3, 0.98, 0.68, 0.1); for (const [a, h, c] of [[0.22, 0.75, "#8b6a62"], [0.78, 0.7, "#8b6a62"], [0.5, 1.1, "#b08d82"], [0.35, 0.5, "#6e4e47"], [0.65, 0.5, "#6e4e47"]]) { g.fillStyle = c; g.beginPath(); g.moveTo(x + a, y + 0.75 - h); g.lineTo(x + a + 0.19, y + 0.82); g.lineTo(x + a - 0.19, y + 0.82); g.fill(); } },
};
function ground(g, S, time) {
  const { w, h } = S, [a, b] = FLOOR[S.stage || "haka"]; g.fillStyle = a; g.fillRect(0, 0, w, h); g.fillStyle = b; for (let y = 0; y < h; y++) for (let x = y % 2; x < w; x += 2) g.fillRect(x, y, Math.min(1, w - x), Math.min(1, h - y));
  if (S.world.river) {
    const [y0, y1, v] = S.world.river, q = y1 - y0; g.fillStyle = "#0b1a20"; g.fillRect(0, y0 - 0.12, w, q + 0.24); g.fillStyle = "#174657"; g.fillRect(0, y0, w, q); g.lineCap = "round"; g.save(); g.beginPath(); g.rect(0, y0, w, q); g.clip();
    for (let k = 0; k < w * 1.6; k++) { const y = y0 + 0.2 + ((k * 0.618) % 1) * (q - 0.4), l = 0.5 + (k % 3) * 0.35, x = ((((k * 1.37 + time * v * (0.85 + (k % 4) * 0.1)) % (w + 3)) + w + 3) % (w + 3)) - 1.5; g.strokeStyle = k % 3 ? "rgba(120,190,205,.4)" : "rgba(210,240,245,.6)"; g.lineWidth = 0.06; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y); g.stroke(); }
    g.strokeStyle = "rgba(210,240,245,.3)"; g.lineWidth = 0.16; g.lineJoin = "round"; for (let k = 0; k < Math.ceil(w / 3); k++) { const x = ((((k * 3 + time * v) % (w + 1)) + w + 1) % (w + 1)) - 0.5, y = (y0 + y1) / 2, d = Math.sign(v) * 0.32; g.beginPath(); g.moveTo(x - d, y - 0.45); g.lineTo(x + d, y); g.lineTo(x - d, y + 0.45); g.stroke(); } g.restore();
  }
  for (const [x, y, r, k] of S.world.hell ? vents(S.world, S.t) : []) {
    if (k < 1) { g.fillStyle = `rgba(255,110,40,${0.14 + k * 0.2})`; disc(g, x, y, r); g.fillStyle = `rgba(255,150,60,${0.2 + k * 0.35})`; disc(g, x, y, r * k); g.strokeStyle = k > 0.65 && Math.sin(time * 40) > 0 ? "#fff" : "#ff8a3d"; g.lineWidth = 0.08; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); }
    else { g.fillStyle = "#d8431f"; disc(g, x, y, r); g.fillStyle = "#ffb545"; disc(g, x, y, r * 0.75); g.fillStyle = "#fff6d8"; disc(g, x, y, r * 0.42); }
  }
}
// 手に持っているもので、クラスが見分けられるようにする
function gear(g, p, time) {
  const c = p.s.cls, a = p.f; g.save(); g.translate(p.x, p.y); g.lineCap = g.lineJoin = "round"; const line = (w, col, ...q) => { g.lineWidth = w; g.strokeStyle = col; g.beginPath(); q.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
  if (c === "gun") { g.rotate(a); line(0.3, "#07080a", [0.3, 0], [0.82, 0]); line(0.17, "#9aa3b2", [0.3, 0], [0.82, 0]); line(0.2, "#5b4636", [0.24, 0], [0.4, 0]); }
  if (c === "kama") { g.rotate(a + (p.swing > 0 ? 1.5 - p.swing * 15 : 0.95)); line(0.18, "#07080a", [-0.25, 0], [1.02, 0]); line(0.09, "#a58362", [-0.25, 0], [1.02, 0]); g.beginPath(); g.moveTo(1.06, 0.1); g.quadraticCurveTo(1.12, -0.62, 0.42, -0.82); g.quadraticCurveTo(0.82, -0.48, 0.86, 0.06); g.closePath(); g.fillStyle = "#e9eef5"; g.fill(); g.lineWidth = 0.06; g.strokeStyle = "#07080a"; g.stroke(); }
  if (c === "bomb") { const x = Math.cos(a) * 0.5, y = Math.sin(a) * 0.42 + 0.08; g.fillStyle = "#07080a"; disc(g, x, y, 0.27); g.fillStyle = "#4a4f5b"; disc(g, x, y, 0.21); g.fillStyle = "#8d94a3"; disc(g, x - 0.07, y - 0.07, 0.06); line(0.07, "#c9b48a", [x + 0.08, y - 0.2], [x + 0.18, y - 0.36]); g.fillStyle = Math.sin(time * 30) > 0 ? "#fff1c0" : "#ff8a3d"; disc(g, x + 0.19, y - 0.38, 0.08); }
  if (c === "rei") { const x = Math.cos(a) * 0.46, y = Math.sin(a) * 0.4; line(0.13, "#07080a", [x, y + 0.36], [x, y - 0.5]); line(0.07, "#a58362", [x, y + 0.36], [x, y - 0.5]); flame(g, x, y - 0.62, 0.17, "#fff1c0", 0.35, time); }
  g.restore();
}
export function crown(g, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.moveTo(-0.42, 0.2); g.lineTo(-0.48, -0.26); g.lineTo(-0.2, -0.02); g.lineTo(0, -0.38); g.lineTo(0.2, -0.02); g.lineTo(0.48, -0.26); g.lineTo(0.42, 0.2); g.closePath(); g.lineJoin = "round"; g.lineWidth = 0.18; g.strokeStyle = "#07080a"; g.stroke(); g.fillStyle = GOLD; g.fill(); g.restore(); }
// 振った鎌の跡
export const slash = (g, L, dt) => L.filter((c) => { if ((c.t -= dt) <= 0) return false; const k = c.t / 0.2, w = c.full ? 3.15 : 1.25, to = -w + 2 * w * Math.min(1, (1 - k) * 2.4); g.save(); g.translate(c.x, c.y); g.rotate(c.a); g.globalAlpha = Math.min(1, k * 1.5) * 0.55; g.fillStyle = c.col; g.beginPath(); g.arc(0, 0, c.q, -w, to); g.arc(0, 0, c.q * 0.5, to, -w, true); g.fill(); g.globalAlpha = Math.min(1, k * 1.8); g.strokeStyle = "#fff"; g.lineWidth = 0.13; g.lineCap = "round"; g.beginPath(); g.arc(0, 0, c.q - 0.06, Math.max(-w, to - 1.5), to); g.stroke(); g.restore(); return true; });
export const halo = (g, L, dt) => L.filter((q) => { q[3] -= dt; if (q[3] <= 0) return false; const k = q[3] / 0.25; g.globalAlpha = k * 0.75; g.fillStyle = "#ff9b3d"; disc(g, q[0], q[1], q[2] * (1.05 - k * 0.45)); g.fillStyle = "#fff2c4"; disc(g, q[0], q[1], q[2] * (0.62 - k * 0.2)); g.globalAlpha = 1; return true; });
// S: 場の全部。who は人、men はお供、b は弾、lobs は投げた爆弾、mines は地雷、pools は床に残るもの
export function paint(g, S, time) {
  const { w, h, cols } = S; ground(g, S, time);
  for (const c of S.pools) { g.globalAlpha = Math.min(0.55, c.t * 0.7); if (c.kind) { g.fillStyle = "#b8361a"; disc(g, c.x, c.y, c.r); g.globalAlpha = Math.min(0.9, c.t); for (let k = 0; k < 6; k++) { const a = k * 2.4 + c.x, q = c.r * (0.25 + (k % 3) * 0.27), f = 0.24 + Math.sin(time * 9 + k * 2) * 0.07; g.fillStyle = "#ff8a2e"; disc(g, c.x + Math.cos(a) * q, c.y + Math.sin(a) * q, f); g.fillStyle = "#ffe08a"; disc(g, c.x + Math.cos(a) * q, c.y + Math.sin(a) * q - 0.03, f * 0.5); } } else { g.fillStyle = "#5fae3f"; for (let k = 0; k < 5; k++) disc(g, c.x + Math.cos(k * 1.26 + time) * c.r * 0.42, c.y + Math.sin(k * 1.26 + time * 1.3) * c.r * 0.42, c.r * 0.58); } g.globalAlpha = 1; }
  for (const m of S.mines) { g.globalAlpha = (m.by === S.me ? 1 : 0.6) * (m.on ? 1 : 0.5); g.fillStyle = "#07080a"; disc(g, m.x, m.y, 0.3); g.fillStyle = cols[m.by]; disc(g, m.x, m.y, 0.22); g.fillStyle = m.on && Math.sin(time * 9 + m.x) > 0 ? "#fff" : "#2a1512"; disc(g, m.x, m.y, 0.1); g.globalAlpha = 1; }
  // 爆弾が落ちる場所は、投げた瞬間から床に見える
  for (const b of S.lobs) { const k = Math.min(1, b.t / b.T); g.fillStyle = b.by === S.me ? "rgba(255,255,255,.07)" : "rgba(255,80,50,.13)"; disc(g, b.x, b.y, b.r); g.fillStyle = b.by === S.me ? "rgba(255,255,255,.1)" : "rgba(255,80,50,.24)"; disc(g, b.x, b.y, b.r * k); g.strokeStyle = cols[b.by]; g.globalAlpha = 0.75; g.lineWidth = 0.06; g.beginPath(); g.arc(b.x, b.y, b.r, 0, 7); g.stroke(); g.globalAlpha = 1; }
  if (S.heart) { const [x, y] = S.heart, k = 0.36 * (1 + Math.max(0, Math.sin(time * 6)) * 0.16); g.fillStyle = "rgba(255,90,90,.2)"; disc(g, x, y, k * 2.1); g.fillStyle = "#ff5a5a"; g.beginPath(); g.moveTo(x, y + k); g.bezierCurveTo(x - k * 2, y - k * 0.2, x - k * 0.9, y - k * 1.5, x, y - k * 0.45); g.bezierCurveTo(x + k * 0.9, y - k * 1.5, x + k * 2, y - k * 0.2, x, y + k); g.fill(); }
  const wall = WALL[S.stage || "haka"], all = S.graves.map(([x, y]) => ({ y: y + 0.55, d: () => wall(g, x, y) }));
  for (const m of S.men) all.push({ y: m.y, d: () => { const s = S.st[m.by], z = 0.62 * s.msize; if (s.onibi) flame(g, m.x, m.y - 0.1, 0.3 * s.msize, "#ff9b3d", 0.4, time + m.id); if (m.rush) { g.globalAlpha = 0.35; spirit(g, m.x - Math.cos(m.f) * 0.4, m.y - Math.sin(m.f) * 0.4, z, cols[m.by], time); g.globalAlpha = 1; } spirit(g, m.x, m.y, z, m.rush ? "#fff" : cols[m.by], time + m.id, { dx: Math.cos(m.f), dy: Math.sin(m.f), run: 1 }); } });
  for (const p of S.who) all.push({ y: p.y, d: () => {
    const dx = Math.cos(p.f), dy = Math.sin(p.f), back = dy < -0.3; if (p.i === S.king) { g.fillStyle = "rgba(255,215,94,.2)"; disc(g, p.x, p.y + 0.3, 0.95 + Math.sin(time * 4) * 0.08); }
    if (p.dash) for (const k of [0.75, 0.5, 0.25]) { g.globalAlpha = 0.45 - k * 0.4; spirit(g, p.x - dx * k * 1.5, p.y - 0.1 - dy * k * 1.5, 1.15, cols[p.i], time); g.globalAlpha = 1; }
    if (back) gear(g, p, time); spirit(g, p.x, p.y - 0.1, 1.15, p.flash > 0 ? "#ffffff" : p.slow ? "#b9ecff" : cols[p.i], time, { dx, dy, run: p.run ? 1 : 0, ghost: p.inv || p.dash }); if (!back) gear(g, p, time);
    if (p.slow === 2) { g.fillStyle = "rgba(190,236,255,.45)"; box(g, p.x - 0.6, p.y - 0.85, 1.2, 1.35, 0.2); g.strokeStyle = "#e8fbff"; g.lineWidth = 0.06; g.stroke(); }
    if (p.sh) { g.strokeStyle = "rgba(255,240,190,.9)"; g.lineWidth = 0.08; g.beginPath(); g.arc(p.x, p.y - 0.1, 0.82, time * 2, time * 2 + 5.2); g.stroke(); }
    if (p.po) { g.fillStyle = "#7fdc4f"; for (let k = 0; k < 3; k++) disc(g, p.x + Math.sin(time * 3 + k * 2.1) * 0.35, p.y - ((time * 0.9 + k * 0.33) % 1) * 0.9, 0.07); } } });
  all.sort((a, b) => a.y - b.y).forEach((q) => q.d());
  for (const [x, y, r, k] of S.world.hell ? vents(S.world, S.t) : []) if (k >= 1) for (let n = 0; n < 5; n++) flame(g, x + Math.cos(n * 1.26) * r * 0.5, y + Math.sin(n * 1.26) * r * 0.4, r * 0.55, n % 2 ? "#ff7a2e" : "#ffcf5e", 0.8, time + n);
  for (const p of S.who) for (const [x, y] of orbs(p, S.t, p.s.wa)) flame(g, x, y, 0.23, cols[p.i], 0.35, time);
  for (const b of S.b) {
    const s = S.st[b.by], c = cols[b.by], v = Math.hypot(b.vx, b.vy) || 1, l = Math.min(0.8, b.r * 3.2), tail = s.doku ? "#7fdc4f" : s.koori ? "#c5f0ff" : c;
    if (b.kind) { g.save(); g.translate(b.x, b.y); g.rotate(Math.atan2(b.vy, b.vx)); g.lineCap = "round"; for (const [q, col] of [[0.24, "#07080a"], [0.16, tail], [0.07, "#fff"]]) { g.lineWidth = q; g.strokeStyle = col; g.beginPath(); g.arc(-b.r * 0.6, 0, b.r * 1.35, -0.95, 0.95); g.stroke(); } g.restore(); continue; }
    g.strokeStyle = tail; g.globalAlpha = 0.42; g.lineWidth = b.r * 1.5; g.lineCap = "round"; g.beginPath(); g.moveTo(b.x, b.y); g.lineTo(b.x - (b.vx / v) * l, b.y - (b.vy / v) * l); g.stroke(); g.globalAlpha = 1;
    g.fillStyle = "#07080a"; disc(g, b.x, b.y, b.r + 0.07); g.fillStyle = c; disc(g, b.x, b.y, b.r + 0.02); g.fillStyle = "#fff"; disc(g, b.x, b.y, b.r * 0.55);
  }
  for (const b of S.lobs) { const k = Math.min(1, b.t / b.T), x = b.x0 + (b.x - b.x0) * k, y = b.y0 + (b.y - b.y0) * k, u = Math.sin(k * Math.PI) * Math.min(1.7, 0.6 + b.T), s = (b.r < 1 ? 0.17 : 0.25) * (1 + u * 0.18); g.fillStyle = "rgba(0,0,0,.35)"; disc(g, x, y, s * 0.8); g.fillStyle = "#07080a"; disc(g, x, y - u, s + 0.07); g.fillStyle = cols[b.by]; disc(g, x, y - u, s); g.fillStyle = Math.sin(time * 30) > 0 ? "#fff" : "#ff7a2e"; disc(g, x, y - u, s * 0.45); }
  const F = fogAt(S.world); if (S.t > F - 3 && !S.demo) { const r = Math.max(0.01, S.t < F ? Math.hypot(w, h) / 2 + 0.9 : ring(S.t, S.world)); g.fillStyle = "rgba(96,74,128,.62)"; g.beginPath(); g.rect(0, 0, w, h); g.moveTo(w / 2 + r, h / 2); g.arc(w / 2, h / 2, r, 0, 7, true); g.fill(); g.strokeStyle = "rgba(208,176,255,.85)"; g.lineWidth = 0.07; g.beginPath(); for (let k = 0; k <= 60; k++) { const a = (k / 60) * 6.2832, q = r + Math.sin(a * 9 + time * 3) * 0.08; g.lineTo(w / 2 + Math.cos(a) * q, h / 2 + Math.sin(a) * q); } g.stroke(); }
  for (const p of S.who) { if (p.hp !== undefined) { const L = Math.min(1.9, 1.05 * Math.sqrt(p.max / 130)), x = p.x - L / 2, y = p.y - 1.06; g.fillStyle = "#07080a"; g.fillRect(x - 0.05, y - 0.05, L + 0.1, 0.27); g.fillStyle = "#53202a"; g.fillRect(x, y, L, 0.17); g.fillStyle = p.po ? "#7fdc4f" : cols[p.i]; g.fillRect(x, y, (L * Math.max(0, p.hp)) / p.max, 0.17); } if (p.i === S.king) crown(g, p.x, p.y - 1.42 + Math.sin(time * 4) * 0.05, 0.85); }
}
