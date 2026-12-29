// あとから加わった8人の、小さな姿の部品。体の作りは chibi.js と同じで、ここには違う所だけ書く
// back: 体より後ろ、front: 体より前、gear: 手に持つもの、head: [首の高さ, 大きさ]
const INK = "#0b0507", TAU = 6.2832, P = (d) => new Path2D(d);
const oval = (x, y, r, q = r) => { const p = new Path2D(); p.ellipse(x, y, r, q, 0, 0, TAU); return p; };
const ink = (g, p, c, w = 6) => { g.lineWidth = w; g.strokeStyle = INK; g.stroke(p); g.fillStyle = c; g.fill(p); };
const LEAF = P("M0 5 Q-15 -8 -10 -24 Q-6 -36 0 -44 Q6 -36 10 -24 Q15 -8 0 5Z"), BELLY = oval(3, -26, 19, 20), HAO = P("M-19 -51 Q-33 -24 -36 -5 L-20 -3 Q-20 -28 -9 -51Z M20 -51 Q34 -24 37 -5 L22 -3 Q22 -28 12 -51Z");
const COIL = P("M-34 -6 Q-36 11 0 12 Q36 11 35 -6 Q32 -15 0 -13 Q-32 -15 -34 -6Z"), SCALES = P("M-27 -4 l10 3 l-7 8Z M-10 -1 l10 1 l-5 9Z M8 -1 l10 -1 l-4 9Z M24 -4 l8 -3 l-2 9Z");
const FOOT1 = P("M-15 -8 L15 -8 Q22 -2 22 5 L-18 5 Q-20 -3 -15 -8Z"), GETA = P("M-23 4 L26 4 L26 9 L-23 9Z"), ARMS = P("M-17 -53 Q-38 -46 -37 -24 L-24 -15 L-17 -25 Q-22 -36 -12 -49Z M18 -53 Q38 -46 38 -26 L26 -17 L19 -26 Q23 -37 14 -49Z"), APRON = P("M-13 -44 L16 -44 L21 -5 L-18 -5Z");
const MAUL = P("M-5 24 L5 24 L5 -44 L-5 -44Z"), IRON = P("M-34 -84 L34 -84 L40 -76 L40 -48 L34 -40 L-34 -40 L-40 -48 L-40 -76Z"), HOT = P("M-40 -76 L-29 -76 L-29 -48 L-40 -48Z M29 -76 L40 -76 L40 -48 L29 -48Z M-12 -78 L-4 -64 L-11 -58 L-3 -46 L-8 -46 L-17 -57 L-10 -64 L-17 -78Z M12 -76 L18 -62 L11 -54 L14 -46 L9 -46 L5 -55 L11 -62 L7 -76Z");
const SHELL = P("M8 -62 Q-34 -66 -45 -34 Q-50 -10 -30 2 Q-10 8 8 0Z"), SHELLIN = P("M4 -54 Q-26 -58 -36 -32 Q-39 -14 -24 -6 Q-8 0 4 -7Z"), GUN = P("M-26 -9 L56 -8 L56 8 L-26 9Z"), MUZZ = P("M52 -12 L62 -12 L62 12 L52 12Z"), TANK = P("M-4 -10 Q-7 -28 7 -29 Q22 -28 18 -10Z");
const BIWA = P("M-18 -5 Q4 -28 34 -22 Q50 -16 50 0 Q50 16 34 22 Q4 28 -18 5Z"), BIWAIN = P("M-9 -4 Q8 -20 32 -16 Q43 -12 43 0 Q43 12 32 16 Q8 20 -9 4Z"), NECK = P("M-52 -5 L-16 -6 L-16 6 L-52 5 L-62 16 L-68 11 L-58 -4Z");
const BOW = P("M-31 -40 Q-41 -30 -32 -20 Q-14 -16 3 -24 Q20 -16 38 -20 Q46 -30 37 -40 Q18 -42 3 -33 Q-13 -42 -31 -40Z M-15 -22 L-20 0 L0 3 L3 -20 L8 3 L27 0 L21 -22Z"), BOWL = P("M-27 -33 Q-14 -34 -3 -29 M33 -33 Q20 -34 9 -29 M-16 -10 L0 -8 M24 -10 L7 -8");
const PAW = P("M-14 -13 Q6 -18 18 -12 Q30 -4 28 4 Q24 14 8 14 L-14 12Z"), CLAWS = P("M18 -13 L42 -17 L26 -5Z M26 -4 L50 0 L27 5Z M20 12 L43 17 L26 5Z"), STRIPE = P("M-12 -13 L-4 -2 L-6 -15Z M-12 12 L-2 4 L-4 13Z M2 -15 L8 -5 L9 -15Z M4 14 L9 6 L11 13Z"), FANGS = P("M-14 -9 Q10 -18 34 -6 Q40 0 34 5 Q10 16 -14 9Z");
const eye = (g, x, y, r, col, open = 1) => { const p = new Path2D(); p.moveTo(x - r, y); p.quadraticCurveTo(x, y - r * 1.25 * open, x + r, y); p.quadraticCurveTo(x, y + r * 1.25 * open, x - r, y); g.lineWidth = r * 0.5; g.strokeStyle = INK; g.stroke(p); g.fillStyle = "#fff"; g.fill(p); if (open > 0.4) { g.fillStyle = col; g.beginPath(); g.arc(x, y, r * 0.5, 0, TAU); g.fill(); g.fillStyle = INK; g.beginPath(); g.ellipse(x, y, r * 0.17, r * 0.42, 0, 0, TAU); g.fill(); } };
const stream = (x, y, l, w, wx, vx, time, n) => { const e = Math.sin(time * 6 + n) * 5, X = x + wx * 40 - 8 - Math.abs(vx) * 4, Y = y + l - Math.abs(vx) * 22 + e; return P(`M${x - w} ${y} Q${x - w * 1.4 + wx * 10} ${y + l * 0.5} ${X - w * 0.6} ${Y} L${X + w * 0.7} ${Y + 4} Q${x + w * 1.1 + wx * 8} ${y + l * 0.5} ${x + w} ${y}Z`); };
export const KIT = {
  tanu: {
    suit: { body: "#9a5420", trim: "#a8e63a", belt: "#f3e6c8", foot: "#3a1c0c" }, lapel: "#ffe7bd", head: [-44, 0.88],
    back: ({ add, wx, time, vy }) => { const r = -2.55 + Math.sin(time * 3) * 0.1 + wx * 0.4 - vy * 0.2, C = Math.cos(r), S = Math.sin(r), q = (u, v) => `${(-12 + C * u - S * v).toFixed(1)} ${(-16 + S * u + C * v).toFixed(1)}`; add(P(`M${q(0, -7)} Q${q(28, -23)} ${q(66, 0)} Q${q(28, 23)} ${q(0, 7)}Z`), "#9a5420"); add(P(`M${q(24, -15)} L${q(35, -15)} L${q(35, 15)} L${q(24, 15)}Z M${q(46, -11)} L${q(66, 0)} L${q(46, 11)}Z`), "#3a1c0c", 0); },
    front: ({ add }) => { add(BELLY, "#ffe7bd", 2.4); add(HAO, "#17140f", 2.6); },
    gear: (g, q, an, up, c) => { g.translate(0.34 + an.kick * 0.2, 0); g.scale(0.0124, 0.0124); g.rotate(an.kick * 2.4 * up); for (const r of [0.95, 1.57, 2.2]) { g.save(); g.rotate(r); rimmed(g, LEAF, q.col, c("#a8e63a", 1)); g.restore(); } },
  },
  hebi: {
    suit: { body: "#ff3f6c", trim: "#160a10", belt: "#ffcf2e", foot: null }, head: [-51, 0.98],
    back: ({ add, wx, vx, time }) => add(stream(-10, -58, 50, 13, wx, vx, time, 0), "#1b0c13"), front: ({ add }) => { add(COIL, "#fff0f2"); add(SCALES, "#ff3f6c", 0); },
    gear: (g, q, an, up, c, time, wisp) => { const k = 0.44 + an.kick * 0.3; wisp(g, k, 0, 0.13 + an.kick * 0.09, c("#ff7a2e"), time, Math.PI); },
  },
  kaji: {
    suit: { body: "#33495f", trim: "#22344a", belt: "#e9d7b0", foot: null }, lapel: null, head: [-45, 0.98],
    front: ({ add }) => { add(FOOT1, "#33495f"); add(GETA, "#12161c", 2); add(APRON, "#7a3d1c", 2.6); add(P("M-26 -31 L28 -31 L28 -23 L-27 -23Z"), "#ffcf2e", 2); add(ARMS, "#3d5770"); },
    gear: (g, q, an, up, c, time, wisp, dt) => { const w = q.z?.w; if (an.wound && !w) an.slam = 0.2; an.wound = !!w; const to = w ? -1.9 : an.slam > 0 ? 1.35 : 0.35; an.slam = Math.max(0, (an.slam || 0) - dt); an.h = (an.h ?? 0.35) + (to - (an.h ?? 0.35)) * Math.min(1, dt * (w ? 16 : 26)); g.scale(0.0124, 0.0124 * up); g.rotate(an.h + 0.6); g.translate(14, 0); g.rotate(1.571); g.scale(1.06, 1.06); rimmed(g, MAUL, q.col, c("#7a3d1c", 1)); rimmed(g, IRON, q.col, c("#2b333d", 1)); g.fillStyle = c(w || an.slam > 0 ? "#ffe27a" : "#ff7a1a"); g.fill(HOT); },
  },
  moku: {
    suit: { body: "#16111a", trim: "#e8122f", belt: "#ffd91a", foot: "#e8122f" }, head: [-48, 0.92],
    back: ({ add, wx, vx, time, g, col, pass }) => { for (let k = 0; k < 5; k++) add(null, (ps) => { if (ps) return; const a = -2.7 + k * 0.56; eye(g, 4 + Math.cos(a) * 62, -78 + Math.sin(a) * 58, 11, col("#ffd91a"), (time * 0.7 + k * 0.37) % 1 > 0.94 ? 0.1 : 1); }); add(stream(-12, -60, 62, 15, wx, vx, time, 0), "#17111b"); },
    front: ({ add, g, col, time }) => add(null, (ps) => { if (!ps) for (const [x, y, k] of [[-20, -13, 0], [19, -14, 1], [1, -13, 2]]) eye(g, x, y, 7.6, col("#ffd91a"), (time * 0.5 + k * 0.31) % 1 > 0.95 ? 0.1 : 1); }),
    gear: (g, q, an, up, c, time) => { g.translate(0.52 + an.kick * 0.25, 0); g.scale(0.0124, 0.0124); g.fillStyle = q.col; g.beginPath(); g.arc(0, 0, 21, 0, TAU); g.fill(); eye(g, 0, 0, 16, c("#ffd91a"), 1); },
  },
  kapa: {
    suit: { body: "#1f86c8", trim: "#fff", belt: "#e8122f", foot: "#86dc3a" }, lapel: "#ffe58a", head: [-44, 0.98],
    back: ({ add }) => { add(SHELL, "#1c5a4a"); add(SHELLIN, "#2f8a5c", 0); add(P("M-34 -30 L-14 -34 L-9 -54 M-14 -34 L-10 -12 L-28 -6 M-10 -12 L4 -8"), "line:#0c3a30", 4); },
    gear: (g, q, an, up, c, time) => { const k = an.kick, z = q.z?.c || 0; g.translate(0.2 - k * 0.14, 0); g.scale(0.0124, 0.0124 * up); if (z > 0.12) { g.translate(Math.sin(time * 60) * z * 1.6, 0); g.globalAlpha = 0.35 + z * 0.4; g.fillStyle = "#4fd2ff"; g.beginPath(); g.arc(66, 0, 10 + z * 19, 0, TAU); g.fill(); g.globalAlpha = 1; } rimmed(g, GUN, q.col, c("#b9d63a", 1)); rimmed(g, TANK, null, c("#4fd2ff", 1)); g.fillStyle = c("#e8122f"); g.fillRect(-14, -10, 7, 20); g.fillRect(28, -9, 7, 18); rimmed(g, MUZZ, null, INK); g.fillStyle = "#4fd2ff"; g.beginPath(); g.ellipse(62, 0, 3.4, 8, 0, 0, TAU); g.fill(); if (z > 0.05) { g.fillStyle = z >= 1 && Math.sin(time * 40) > 0 ? "#fff" : "#8fe8ff"; g.fillRect(-6, -7, 32 * Math.min(1, z), 5); } },
  },
  biwa: {
    suit: { body: "#4a45c8", trim: "#14102e", belt: "#ffc93a", foot: "#d9b25a" }, lapel: "#fff1e0", head: [-45, 0.98],
    back: ({ add, wx, vx, time }) => { for (const n of [0, 1]) add(stream(-14 + n * 7, -46, 46 + n * 6, 6, wx * 1.5 - 0.4, vx, time, n * 2), n ? "#f6ecd2" : "#e8dab4", 2.4); },
    gear: (g, q, an, up, c, time) => { const k = an.kick, S = an.s || 1; g.rotate(an.turn || 0); g.translate(0.05 * S, 0.08); g.scale(0.0118 * S, 0.0118); g.rotate(-0.42 + Math.sin(time * 50) * k * 0.05); rimmed(g, NECK, q.col, c("#4a1c0c", 1)); rimmed(g, BIWA, q.col, c("#a34a1c", 1)); g.fillStyle = c("#e0913a"); g.fill(BIWAIN); g.fillStyle = INK; g.fillRect(12, -17, 11, 34); g.strokeStyle = "#fff"; g.lineWidth = 1.8; g.beginPath(); for (let n = -1.5; n < 2; n++) { g.moveTo(-54, n * 2.4); g.lineTo(38, n * 4 + Math.sin(time * 90 + n) * k * 4); } g.stroke(); g.translate(30, -14 + k * 24); g.rotate(-0.5 + k * 0.9); ink(g, P("M-3 -18 L3 -18 L12 8 L-12 8Z"), "#fff", 4); },
  },
  kubi: {
    suit: { body: "#e4288e", trim: "#17101a", belt: "#17101a", foot: "#17101a" }, lapel: "#fff3ec", head: [-62, 0.78],
    front: ({ add, q }) => { add(P(q.far ? "M-8 -48 L-7 -56 L10 -56 L12 -48Z" : "M-8 -48 Q-13 -60 -5 -72 L11 -72 Q5 -60 12 -48Z"), "#fff3ec", 3); add(P("M-11 -52 Q2 -44 14 -52 L14 -46 Q2 -38 -11 -46Z"), "#e8122f", 2); add(BOW, "#2a1c2e", 3); add(BOWL, "line:#ffcf2e", 3.4); },
    gear: (g, q, an, up, c) => { g.translate(0.3, 0.04); g.scale(0.0124, 0.0124 * up); g.rotate(-0.35 + an.kick * 0.7); rimmed(g, P("M-6 -3 L40 -3 L40 3 L-6 3Z"), q.col, INK); rimmed(g, P("M38 -4 L52 -5 L54 -14 L64 -14 L62 4 L38 4Z"), q.col, c("#ffcf2e", 1)); },
  },
  nue: {
    suit: { body: "#2a2648", trim: "#e0353a", belt: "#fff04a", foot: "#ffae1c" }, lapel: "#e0353a", head: [-44, 0.92],
    back: ({ add, wx, time, vy }) => { const w = Math.sin(time * 3.4) * 5, X = -46 + wx * 16, Y = -58 + vy * -8 + w; add(P(`M-8 -12 Q-54 -4 -52 -34 Q-52 -52 ${X} ${Y} L${X + 11} ${Y + 6} Q-38 -44 -36 -30 Q-34 -18 -8 -24Z`), "#4fc23a"); add(P(`M${X - 10} ${Y + 6} Q${X - 14} ${Y - 14} ${X + 6} ${Y - 14} Q${X + 24} ${Y - 10} ${X + 28} ${Y - 1} Q${X + 12} ${Y + 12} ${X - 10} ${Y + 6}Z`), "#4fc23a"); add(P(`M${X + 4} ${Y - 7} l9 1 l-6 5Z`), "#fff04a", 0); },
    front: ({ add }) => add(P("M-20 -4 l-7 -9 l9 1 l1 -12 l8 9 l6 -10 l6 10 l9 -9 l1 12 l9 -1 l-7 9Z"), "#2a2648", 0),
    gear: (g, q, an, up, c, time) => { const m = q.fm ?? q.z?.m ?? 0, k = an.kick; g.rotate(an.turn || 0); g.translate(0, 0.16); g.rotate(-(an.turn || 0)); for (const s of [-1, 1]) { g.save(); g.translate(0.36 + (s === (an.alt ? 1 : -1) ? k * 0.42 : 0), s * 0.2); g.scale(0.0112, 0.0112); if (m === 2) { rimmed(g, FANGS, q.col, c("#4fc23a", 1)); g.fillStyle = "#fff04a"; g.beginPath(); g.arc(12, s * -4, 4, 0, TAU); g.fill(); } else { if (m === 1) { g.lineWidth = 5; g.strokeStyle = INK; g.stroke(CLAWS); g.fillStyle = "#fff"; g.fill(CLAWS); } rimmed(g, PAW, q.col, c(m ? "#ffae1c" : "#8a4a2a", 1)); if (m) { g.fillStyle = INK; g.fill(STRIPE); } else for (const y of [-9, 0, 9]) ink(g, oval(23, y, 9, 5.5), c("#d9905c"), 4); } g.restore(); } },
  },
};
// 席の色のふち、墨の線、色
function rimmed(g, p, rim, c) { if (rim) { g.lineWidth = 15; g.strokeStyle = rim; g.stroke(p); } g.lineWidth = 6; g.strokeStyle = INK; g.stroke(p); g.fillStyle = c; g.fill(p); }
