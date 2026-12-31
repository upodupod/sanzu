// ロビーに並ぶ、ゲームの絵。1回だけ描いて使い回す
import { chibi } from "./chibi.js";
import { INK, GOLD, halftone, star } from "./punk.js";
import { face } from "./oni-cards.js";
import { face as bust } from "./leaders.js";
import { summon } from "./yokai.js";
const memo = new Map();
const back = (g, w, h, a, b, k) => { g.fillStyle = a; g.fillRect(0, 0, w, h); g.fillStyle = b; g.beginPath(); g.moveTo(w * (k + 0.12), 0); g.lineTo(w, 0); g.lineTo(w, h); g.lineTo(w * (k - 0.12), h); g.fill(); g.globalAlpha = 0.5; g.drawImage(halftone("rgba(11,5,7,.55)", 12), 0, 0, 260, 260, 0, 0, w, w); g.globalAlpha = 1; };
const fig = (g, id, x, y, s, f, col, flash = 0) => { const an = {}, t = document.createElement("canvas").getContext("2d"), q = { x: 0, y: 0, f, col, flash }; for (let i = 0; i < 12; i++) chibi(t, id, q, an, 2 + i / 30, 0.033); g.save(); g.translate(x, y); g.scale(s, s); chibi(g, id, q, an, 2.4, 0.016); g.restore(); };
const ART = {
  // 光札の扇と赤鬼
  oni(g, w, h) {
    back(g, w, h, "#16402f", "#c30d26", 0.46); [44, 40, 28, 8, 0].forEach((c, i) => { const s = h * 0.0052; g.save(); g.translate(w * 0.3, h * 1.12); g.rotate((i - 2) * 0.29 + 0.05); g.translate(0, -h * 0.66); g.scale(s, s); g.fillStyle = INK; g.fillRect(-54, -84, 108, 168); g.drawImage(face(c, 200), -50, -80, 100, 160); g.restore(); });
    fig(g, "oni", w * 0.8, h * 0.56, h * 0.31, 2.8, "#ff2e4a");
  },
  // 道の先で待つ渡し守へ、2人が札を持って向かう
  michi(g, w, h) {
    back(g, w, h, "#2a1450", "#c30d26", 0.62); g.fillStyle = INK; g.beginPath(); g.moveTo(-5, h); g.lineTo(w * 0.7, h * 0.52); g.lineTo(w * 0.78, h * 0.52); g.lineTo(w * 0.62, h); g.fill(); g.fillStyle = GOLD; for (let i = 0; i < 6; i++) { const k = i / 6, x = w * (0.2 + k * 0.5), y = h * (0.98 - k * 0.42), r = 4.6 * (1 - k * 0.6); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    summon(); { const s = h * 1.12; g.fillStyle = "#ee1230"; g.beginPath(); g.arc(w * 0.83, h * 0.5, h * 0.47, 0, 7); g.fill(); g.drawImage(bust("watashi", s, s, 0.92), w * 0.83 - s / 2, h * 0.52 - s / 2, s, s); } [[13, 0.4, -0.12], [0, 0.46, 0.1]].forEach(([c, x, r]) => { g.save(); g.translate(w * x, h * 0.36); g.rotate(r); g.fillStyle = INK; g.fillRect(-h * 0.2, -h * 0.31, h * 0.4, h * 0.62); g.drawImage(face(c, 120), -h * 0.18, -h * 0.288, h * 0.36, h * 0.576); g.restore(); }); fig(g, "kitsune", w * 0.12, h * 0.6, h * 0.34, -0.1, "#2ec4ff"); fig(g, "kapa", w * 0.26, h * 0.66, h * 0.31, -0.1, "#5fe08a");
  },
  // 撃ち合う2人。狐火が飛び、鬼の手前ではじける
  tama(g, w, h) {
    back(g, w, h, "#17406a", "#7a1022", 0.52); g.save(); g.translate(w * 0.52, h * 0.4); g.rotate(-0.1); g.fillStyle = INK; g.fillRect(-w * 0.34, -8, w * 0.5, 16); g.fillStyle = GOLD; g.fillRect(-w * 0.32, -4.5, w * 0.48, 9); g.fillStyle = "#fff"; g.fillRect(-w * 0.2, -2, w * 0.36, 4); g.restore();
    star(g, w * 0.66, h * 0.34, h * 0.3, 11, INK, 0.2, 0.6); star(g, w * 0.66, h * 0.34, h * 0.24, 11, "#ff5a1f", 0.2, 0.6); star(g, w * 0.66, h * 0.34, h * 0.14, 11, "#ffe07a", 0.5, 0.6); fig(g, "oni", w * 0.82, h * 0.5, h * 0.27, 2.9, "#ff2e4a"); fig(g, "kitsune", w * 0.2, h * 0.5, h * 0.29, -0.15, "#2ec4ff");
  },
};
export function cover(id, w, h) { const k = [id, w, h].join(); let c = memo.get(k); if (!c) { const d = Math.min(2, globalThis.devicePixelRatio || 1); c = Object.assign(document.createElement("canvas"), { width: w * d, height: h * d }); const g = c.getContext("2d"); g.scale(d, d); ART[id](g, w, h); memo.set(k, c); } const n = Object.assign(document.createElement("canvas"), { width: c.width, height: c.height }); n.getContext("2d").drawImage(c, 0, 0); return n; }
