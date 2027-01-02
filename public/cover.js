// ロビーに並ぶゲームの看板。1回だけ描いて使い回す
// 魂撃ちと鬼札は 176×140、道連れは 352×84 の升目で描く。縦の短い画面では下が切れる(道連れは上下が切れる)
// 左下に題字、右上に小さい札がのる。顔はそこを外す
import { INK, TAU, halftone, seeded } from "./punk.js";
import { aimOf, artOf } from "./leaders.js";
import { paint } from "./oni-cards.js";
import { Pen, tube } from "./paper.js";
import { Kit } from "./scene/kit.js";
import { summon } from "./yokai.js";
const { sin, cos, PI, hypot } = Math, node = (w, h) => Object.assign(document.createElement("canvas"), { width: Math.ceil(w), height: Math.ceil(h) });
// 部品を紙に取っておかず、見える所だけじかに描く。1回きりの大きい絵はこの方が速い
// にじむ光だけ後でのせる。先に描くと白いふちに混ざる
class Once extends Pen { late = []; glow(...a) { this.late.push([this.g.getTransform(), a]); }
  part(k, x, y, r, fn, sx = 1, sy = 1) { this.at(x, y, r, () => { const b = this.bank; this.bank = null; fn(this); this.bank = b; }, sx, sy); } }
// 何も描かないペン。髪や布を風になじませる時に使う
const hush = () => {}, mute = new Proxy(hush, { get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : mute), set: () => true, apply: () => mute });
class Ghost extends Pen { constructor() { super(mute); this.bank = new Map(); } at(x, y, r, fn) { fn(); } }
for (const k of ["part", "f", "d", "l", "s", "t", "in", "x", "h", "m", "glow", "blaze"]) Ghost.prototype[k] = hush;
// 花札を1枚ずつ置く。d: 1の長さの画素数
const cards = (g, d) => (c, x, y, r, W, o = 0) => { const n = node(W * d, W * d * 1.6), e = n.getContext("2d"); e.scale((W * d) / 100, (W * d) / 100); paint(e, c); g.save(); g.translate(x, y); g.rotate(r); g.fillStyle = "rgba(10,0,8,.5)"; g.fillRect(-W / 2 - 2.4, -W * 1.6 - o + 1, W + 2, W * 1.6 + 1.6); g.fillStyle = INK; g.fillRect(-W / 2 - 1, -W * 1.6 - o - 1, W + 2, W * 1.6 + 2); g.drawImage(n, -W / 2, -W * 1.6 - o, W, W * 1.6); g.restore(); };
// リーダーを決まった形で止めて描く。(x, y) は顔のまんなか、w は白いふちの太さ
const hero = (g, id, x, y, s, { flip = false, rim = "#fff", w = 1.15, rot = 0, ...pose } = {}) => {
  const A = artOf(id), [ax, ay] = aimOf(id), S = A.ropes(), v = { lean: 0, arm: 0, crouch: 0, head: 0, rage: 1, dx: 0, dy: 0, br: 0.3, mouth: false, ...pose }, G = new Ghost(); for (let i = 0; i < 40; i++) A.draw(G, v, S, 2 + i * 0.034, 0.034);
  const M = g.getTransform(), { width: W, height: H } = g.canvas, L = node(W, H), e = L.getContext("2d"), p = new Once(e); e.setTransform(M); e.translate(x, y); if (flip) e.scale(-1, 1); e.scale(s, s); e.rotate(rot); e.translate(-ax, -ay); e.lineJoin = e.lineCap = "round"; p.bank = new Map(); p.z = M.a * s; A.draw(p, v, S, 3.4, 0);
  const q = e.createLinearGradient(-80, -330, 40, 0); q.addColorStop(0, "rgba(255,236,206,.16)"); q.addColorStop(0.4, "rgba(255,236,206,0)"); q.addColorStop(0.5, "rgba(38,4,50,0)"); q.addColorStop(1, "rgba(38,4,50,.45)"); e.globalCompositeOperation = "source-atop"; e.fillStyle = q; e.fillRect(-900, -900, 1800, 1800);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); if (rim) { const F = node(W, H), f = F.getContext("2d"), r = w * M.a; f.drawImage(L, 0, 0); f.globalCompositeOperation = "source-in"; f.fillStyle = rim; f.fillRect(0, 0, W, H); for (let i = 0; i < 8; i++) g.drawImage(F, cos(i * PI / 4) * r, sin(i * PI / 4) * r); } g.drawImage(L, 0, 0); const z = new Pen(g); for (const [m, a] of p.late) { g.setTransform(m); z.glow(...a); } g.restore();
};
const glow = (g, x, y, r, c, a = 1, q = 1, mode = "lighter") => { g.save(); g.globalCompositeOperation = mode; g.globalAlpha *= a; g.translate(x, y); g.scale(1, q); const k = g.createRadialGradient(0, 0, 0, 0, 0, r); k.addColorStop(0, c); k.addColorStop(0.4, c + "70"); k.addColorStop(1, c + "00"); g.fillStyle = k; g.fillRect(-r, -r, r * 2, r * 2); g.restore(); };
const round = (g, x, y, r, C) => { const k = g.createRadialGradient(x, y, 0, x, y, r); C.forEach((c, i) => k.addColorStop(i / (C.length - 1), c)); return k; };
const poly = (g, P, col) => { g.beginPath(); for (const p of P) g.lineTo(p[0], p[1]); g.closePath(); if (col) { g.fillStyle = col; g.fill(); } };
// (x, y) から外へ走る線。先が太い
const rush = (g, x, y, col, { n = 26, r0 = 30, r1 = 220, w = 0.03, sd = 1, a = 0, b = TAU } = {}) => { const q = seeded(sd); g.fillStyle = col; g.beginPath(); for (let i = 0; i < n; i++) { const u = a + ((b - a) * (i + q() * 0.8)) / n, d = w * (0.3 + q() ** 2 * 1.6), k = r0 * (0.8 + q() * 0.9); g.moveTo(x + cos(u) * k, y + sin(u) * k); g.lineTo(x + cos(u - d) * r1, y + sin(u - d) * r1); g.lineTo(x + cos(u + d) * r1, y + sin(u + d) * r1); } g.fill(); };
// 両はしの細い筋
const streak = (g, x, y, l, w, a, col) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = col; g.beginPath(); g.moveTo(-l / 2, 0); g.quadraticCurveTo(l * 0.2, -w, l / 2, 0); g.quadraticCurveTo(l * 0.2, w, -l / 2, 0); g.fill(); g.restore(); };
// 尾をひく弾。a の向きへ飛ぶ
const shot = (g, x, y, r, a, l, [c0, c1, c2]) => { glow(g, x, y, r * 3.4, c0, 0.8); g.save(); g.translate(x, y); g.rotate(a); for (const [c, k] of [[INK, 1.24], [c0, 1], [c1, 0.68], [c2, 0.36]]) { const q = r * k, L = l * (k > 1 ? 1.03 : 0.35 + k * 0.65); g.fillStyle = c; g.beginPath(); g.moveTo(-L, 0); g.bezierCurveTo(-L * 0.5, -q * 0.3, -q * 0.9, -q * 1.02, 0, -q); g.arc(0, 0, q, -PI / 2, PI / 2); g.bezierCurveTo(-q * 0.9, q * 1.02, -L * 0.5, q * 0.3, -L, 0); g.fill(); } g.restore(); };
const burst = (g, x, y, r, n, k, col, sd, rot = 0) => { const q = seeded(sd); g.fillStyle = col; g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = rot + (i * PI) / n, d = i % 2 ? r * k : r * (0.62 + q() * 0.6); g.lineTo(x + cos(a) * d, y + sin(a) * d); } g.closePath(); g.fill(); };
const sparks = (g, x, y, n, r0, r1, cols, sd) => { const q = seeded(sd); for (let i = 0; i < n; i++) { const a = q() * TAU, d = r0 + (r1 - r0) * q(), l = 3 + q() * 9; streak(g, x + cos(a) * d, y + sin(a) * d, l, 0.5 + q() * 0.9, a, cols[i % cols.length]); } };
const tone = (g, x, w, col, a, up) => { g.save(); if (up) { g.translate(0, 140); g.scale(1, -1); } g.globalAlpha = a; g.drawImage(halftone(col, 14), x, 0, w, w); g.restore(); };
const ART = {
  // 割れた画面をはさんで撃ち合う、河童の大筒と玉藻の狐火
  *tama(g, x0, W) {
    const Z = [[132, -6], [108, 17], [119, 25], [95, 54], [108, 63], [88, 92], [102, 100], [74, 148]], X = 108, Y = 58, BL = ["#1f6bff", "#5fe6ff", "#f6ffff"], FX = ["#ff3a1c", "#ffb52e", "#fffbe0"];
    g.fillStyle = round(g, 40, 46, 124, ["#ffd23a", "#ff7a1c", "#c0141f", "#3a0312"]); g.fillRect(x0, 0, W, 140);
    rush(g, X, Y, "rgba(255,244,170,.5)", { n: 22, r0: 22, sd: 4, a: PI * 0.45, b: PI * 1.6 }); tone(g, x0, W, "#4a0212", 0.8);
    g.save(); poly(g, [...Z, [x0 + W + 9, 148], [x0 + W + 9, -6]]); g.clip(); g.fillStyle = round(g, 142, 46, 108, ["#8a7bff", "#3a2ad0", "#150a52", "#05031a"]); g.fillRect(x0, 0, W, 140); rush(g, X, Y, "rgba(140,220,255,.4)", { n: 24, r0: 22, sd: 9, a: -PI * 0.6, b: PI * 0.55 }); tone(g, x0, W, "#04021a", 0.75);
    yield; hero(g, "kitsune", 150, 42, 0.52, { flip: true, arm: 0.1, lean: 1.2, head: -0.3, rage: 1, mouth: true }); g.restore();
    // 裂け目
    glow(g, X - 8, Y, 44, "#ffb21f", 0.5); for (const [w, c] of [[8.4, INK], [5.4, "#ffb21f"], [2.8, "#fff"]]) { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = "miter"; g.beginPath(); for (const q of Z) g.lineTo(...q); g.stroke(); } g.lineJoin = "round";
    for (const [x, y, r, a, l] of [[70, 11, 6, PI + 0.14, 46], [90, 34, 3.2, PI - 0.06, 26], [38, 5, 2.8, PI + 0.05, 24]]) shot(g, x, y, r, a, l, FX);
    yield; hero(g, "kapa", 41, W > 200 ? 38 : 44, 0.47, { lean: 0.4, rot: -0.16, rage: 1, mouth: true });
    // 大筒の火
    const x = 134, y = 79; glow(g, x + 4, y + 8, 34, "#2f9bff", 0.6); for (const [r, k, c] of [[25, 0.46, INK], [22, 0.46, "#1f7bff"], [16, 0.48, "#7ff0ff"], [10.5, 0.5, "#fff"]]) burst(g, x, y, r, 12, k, c, 6, 0.2); shot(g, 167, 86, 7, 0.16, 38, BL); shot(g, 156, 106, 4.2, 0.85, 34, BL); sparks(g, x, y + 8, 24, 20, 46, ["#fff", "#ffe27a", "#8ff0ff"], 8);
  },
  // 光の札を扇に構えた羅刹
  *oni(g, x0, W, d) {
    g.fillStyle = round(g, 90, 46, 130, ["#ff3a30", "#b80c22", "#48061c", "#12030e"]); g.fillRect(x0, 0, W, 140); rush(g, 90, 44, "rgba(16,2,12,.6)", { n: 20, r0: 40, w: 0.08, sd: 3 }); tone(g, x0, W, "#12030e", 0.85); tone(g, x0, W, "#12030e", 0.6, 1);
    glow(g, 92, 44, 92, "#ff8a1e", 0.9); g.fillStyle = INK; g.beginPath(); g.arc(92, 44, 60, 0, TAU); g.fill(); g.fillStyle = round(g, 80, 26, 80, ["#fff6c0", "#ffd21f", "#ff8a12"]); g.beginPath(); g.arc(92, 44, 57.6, 0, TAU); g.fill();
    if (W > 200) g.translate(18, -4);
    const card = cards(g, d);
    card(20, 13, 40, -0.42, 25); card(4, 158, 62, 0.42, 17); card(16, 34, 6, 0.5, 12);
    yield; hero(g, "oni", 55, 48, 0.76, { arm: 0.6, lean: 1.2, rage: 1, mouth: true });
    for (const [i, c] of [0, 8, 28, 40, 44].entries()) { yield; card(c, 130, 134, -0.46 + i * 0.36, 37, 16); }
    // 札をはさむ指
    const p = new Kit(g, null, 1); for (let i = 0; i < 4; i++) p.at(131, 137, -0.56 + i * 0.37, () => { p.s(tube([[0, 2], [0.6, -10], [0, -21 + Math.abs(i - 1.5) * 1.6]], (k) => 9.4 - k * 1.6), "#e2182e", { lw: 1.7, sh: 2.4, hi: 1.2 }); p.f("M-2.6 -19 C-3 -24 -1 -28 1.4 -30 C2.6 -26 3.2 -22 2.8 -19Z", "#2a1018", 1.2); });
    const q = seeded(5); for (let i = 0; i < 16; i++) { const x = q() * 176, y = q() * 100, r = 1.6 + q() ** 3 * 5; if (hypot(x - 62, y - 50) < 48) continue; p.at(x, y, q() * 6, () => p.d("M0 1 C-.8 .4 -.9 -.5 -.35 -1 L0 -.7 L.35 -1 C.9 -.5 .8 .4 0 1Z", i % 3 ? "#ffb3c4" : "#ffe27a"), r, r); }
  },
  // 2人の行く手に、川の主
  *michi(g) {
    const k = new Kit(g, null, 1), r = seeded(4), q = g.createLinearGradient(0, 0, 0, 84); [["#07071c", 0], ["#1a1038", 0.2], ["#6a1440", 0.44], ["#d8344a", 0.5], ["#123a44", 0.505], ["#0a2430", 0.7], ["#031014", 1]].forEach(([c, o]) => q.addColorStop(o, c)); g.fillStyle = q; g.fillRect(0, 0, 352, 84);
    g.fillStyle = "#fff"; for (let i = 0; i < 40; i++) { g.globalAlpha = 0.25 + r() * 0.6; g.fillRect(r() * 200, r() * 20, 0.8, 0.8); } g.globalAlpha = 1;
    glow(g, 62, 25, 70, "#ff2a3a", 0.8); g.fillStyle = round(g, 56, 14, 38, ["#fff0c0", "#ff6a3a", "#e0142c"]); g.beginPath(); g.arc(62, 25, 24, 0, TAU); g.fill();
    // 遠い山と、水に立つ鳥居
    for (const [y, c, P] of [[42.4, "#3a0c30", [0, 30, 14, 24, 30, 34, 44, 28, 58, 37, 84, 30, 100, 22, 118, 34, 140, 26, 160, 36]], [42.4, "#1c0a22", [0, 37, 10, 34, 24, 40, 80, 40, 96, 33, 112, 37, 130, 31, 150, 38, 160, 36]]]) { const Q = [[0, y]]; for (let i = 0; i < P.length; i += 2) Q.push([P[i], P[i + 1]]); poly(g, [...Q, [170, y]], c); }
    for (const [y, w, a] of [[45, 40, 0.9], [49, 32, 0.75], [54, 24, 0.6], [60, 16, 0.5]]) { streak(g, 62, y, w * 1.5, 0.9, 0, "#ffb27a"); streak(g, 62 + w * 0.2, y + 2, w, 0.7, PI, "#ff4a4a"); }
    k.torii(62, 47, 40, { h: 37, col: "#c8142c", lw: 1.5, plate: 0 }); k.torii(20, 44, 15, { h: 14, col: "#5a1028", lw: 0.9, plate: 0 }); k.torii(102, 44, 13, { h: 12, col: "#5a1028", lw: 0.9, plate: 0 });
    // 主。目の光が水と霧を照らす
    glow(g, 288, 40, 120, "#12c8a0", 0.9); rush(g, 289, 44, "rgba(120,255,220,.14)", { n: 18, r0: 30, w: 0.05, sd: 7 });
    yield; hero(g, "watashi", 292, 47, 0.62, { rim: "#7dffd8", w: 0.9 });
    k.soft(262, 84, 70, "#0a3a3c", 0.8, 0.36); k.soft(330, 86, 60, "#0a3a3c", 0.8, 0.4);
    yield; hero(g, "tanu", 191, 42, 0.4, { rage: 0.3 }); yield; hero(g, "nue", 135, 42, 0.4, { rage: 0.3 });
    // 流れてくる灯籠
    for (const [x, y, s] of [[243, 69, 0.7], [229, 78, 1.1]]) { glow(g, x, y, 26 * s, "#ff9a2a", 0.9); k.at(x, y, 0.06, () => { k.s("M-6 -9 L6 -9 L5 4 L-5 4Z", "#ffd27a", { lw: 1.2, sh: 1.6 }); k.d("M-1 -7 L1 -7 L1 2 L-1 2Z", "#fff6d8"); k.f("M-8 4 L8 4 L6 8 L-6 8Z", "#6a2a1c", 1.2); k.f("M-7.4 -11 L7.4 -11 L6 -8.6 L-6 -8.6Z", "#c8142c", 1); }, s); streak(g, x, y + 10 * s, 20 * s, 0.9, 0, "#ffd27a"); }
  },
  // 山札から札を引く2人。向こうに山の主
  *kumi(g, x0, w, d) {
    const card = cards(g, d), k = new Kit(g, null, 1), r = seeded(11), q = g.createLinearGradient(0, 0, 0, 84); [["#12061c", 0], ["#3a0c34", 0.35], ["#a81c3a", 0.62], ["#ff8a3a", 0.74], ["#2a0a16", 0.76], ["#0b0507", 1]].forEach(([c, o]) => q.addColorStop(o, c)); g.fillStyle = q; g.fillRect(0, 0, 352, 84);
    rush(g, 176, 62, "rgba(255,210,90,.16)", { n: 26, r0: 20, w: 0.05, sd: 5 }); glow(g, 176, 58, 110, "#ff7a1a", 0.7); poly(g, [[0, 63], [0, 44], [34, 30], [70, 46], [112, 26], [150, 50], [206, 48], [246, 24], [286, 44], [322, 30], [352, 42], [352, 63]], "#1c0716");
    yield; hero(g, "kumo", 117, 40, 0.46, { rage: 0.3 }); yield; hero(g, "tengu", 236, 40, 0.46, { rage: 0.3 });
    // 札の束と、そこから扇に開く札
    for (let i = 7; i >= 0; i--) k.at(176 + i * 0.9, 74 - i * 1.5, 0, () => { k.s("M-15 -10 L15 -10 L15 12 L-15 12Z", i ? "#c8142c" : "#e2182e", { lw: 1.2, sh: 1 }); });
    for (const [i, c] of [[0, 29], [1, 4], [2, 0], [3, 28], [4, 32], [5, 41]]) { yield; card(c, 176, 74, -0.95 + i * 0.38, 50, 13.5); }
    for (let i = 0; i < 20; i++) { const x = 110 + r() * 132, y = r() * 66, z = 1 + r() ** 2 * 3.4; k.at(x, y, r() * 6, () => k.d("M0 1 C-.8 .4 -.9 -.5 -.35 -1 L0 -.7 L.35 -1 C.9 -.5 .8 .4 0 1Z", i % 3 ? "#ffb3c4" : "#ffe27a"), z, z); }
  },
};
const memo = new Map();
// 描きかけを返す。横に長い時は、下を切って左右の背景を広げる
const begin = (id, w, h) => {
  const d = Math.min(3, globalThis.devicePixelRatio || 1), k = [id, w, h, d, document.fonts?.check("20px Fude") ?? 1].join(); let q = memo.get(k); if (q) return q;
  summon(); const c = node(w * d, h * d), g = c.getContext("2d"), co = id === "michi" || id === "kumi", s = co ? Math.max(w / 352, h / 84) : w / h > 1.6 ? h / 104 : Math.max(w / 176, h / 140), W = w / s, x0 = co ? 0 : (176 - W) / 2; g.scale(d * s, d * s); g.translate(co ? (W - 352) / 2 : -x0, co ? (h / s - 84) * 0.6 : 0); g.lineJoin = g.lineCap = "round"; q = { c, go: ART[id](g, x0, W, d * s) }; memo.set(k, q); return q;
};
export function cover(id, w, h) { const q = begin(id, w, h); while (!q.go.next().done); const n = node(q.c.width, q.c.height); n.getContext("2d").drawImage(q.c, 0, 0); return n; }
// 入口にいる間に少しずつ描いておく。手の空いた時だけ進む。L: cover に渡す物の並び
export function prime(L) { const idle = globalThis.requestIdleCallback || ((f) => setTimeout(f, 90)), step = () => { while (L.length) { if (!begin(...L[0]).go.next().done) return idle(step); L = L.slice(1); } }; (document.fonts?.load("20px Fude") || Promise.resolve()).then(() => setTimeout(step, 600), () => {}); }
