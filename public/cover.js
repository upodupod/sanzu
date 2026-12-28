// ロビーに並ぶ、2つの看板ゲームの絵。1回だけ描いて使い回す
import { chibi } from "./chibi.js";
import { face } from "./leaders.js";
import { plate } from "./kenka-card.js";
import { CARDS } from "./kenka-core.js";
import { INK, RED, GOLD, focus, halftone, star } from "./punk.js";
const memo = new Map();
const back = (g, w, h, a, b, k) => { g.fillStyle = a; g.fillRect(0, 0, w, h); g.fillStyle = b; g.beginPath(); g.moveTo(w * (k + 0.12), 0); g.lineTo(w, 0); g.lineTo(w, h); g.lineTo(w * (k - 0.12), h); g.fill(); g.globalAlpha = 0.5; g.drawImage(halftone("rgba(11,5,7,.55)", 12), 0, 0, 260, 260, 0, 0, w, w); g.globalAlpha = 1; };
const fig = (g, id, x, y, s, f, col, flash = 0) => { const an = {}, t = document.createElement("canvas").getContext("2d"), q = { x: 0, y: 0, f, col, flash }; for (let i = 0; i < 12; i++) chibi(t, id, q, an, 2 + i / 30, 0.033); g.save(); g.translate(x, y); g.scale(s, s); chibi(g, id, q, an, 2.4, 0.016); g.restore(); };
const ART = {
  // 撃ち合う2人。狐火が飛び、鬼の手前ではじける
  tama(g, w, h) {
    back(g, w, h, "#17406a", "#7a1022", 0.52); g.save(); g.translate(w * 0.52, h * 0.4); g.rotate(-0.1); g.fillStyle = INK; g.fillRect(-w * 0.34, -8, w * 0.5, 16); g.fillStyle = GOLD; g.fillRect(-w * 0.32, -4.5, w * 0.48, 9); g.fillStyle = "#fff"; g.fillRect(-w * 0.2, -2, w * 0.36, 4); g.restore();
    star(g, w * 0.66, h * 0.34, h * 0.3, 11, INK, 0.2, 0.6); star(g, w * 0.66, h * 0.34, h * 0.24, 11, "#ff5a1f", 0.2, 0.6); star(g, w * 0.66, h * 0.34, h * 0.14, 11, "#ffe07a", 0.5, 0.6); fig(g, "oni", w * 0.82, h * 0.5, h * 0.27, 2.9, "#ff2e4a"); fig(g, "kitsune", w * 0.2, h * 0.5, h * 0.29, -0.15, "#2ec4ff");
  },
  // にらみ合う2人と、手札
  kenka(g, w, h) {
    back(g, w, h, "#8c1226", "#1d4f8c", 0.5); focus(g, w, h, w / 2, h * 0.4, 0.35); const z = h * 0.8; g.drawImage(face("oni", 160, 160, 0.86), -z * 0.1, -h * 0.03, z, z); g.save(); g.translate(w, 0); g.scale(-1, 1); g.drawImage(face("mukuro", 160, 160, 0.86), -z * 0.1, -h * 0.03, z, z); g.restore();
    for (const [id, x, a] of [["mamoru", 0.36, -0.26], ["renda", 0.64, 0.26], ["tsurugi", 0.5, 0]]) { const c = CARDS[id] ? id : "kiru", s = (h * 0.56) / 160; g.save(); g.translate(w * x, h * (a ? 0.56 : 0.47)); g.rotate(a); g.scale(s, s); g.translate(-50, -78); plate(g, { id: c, up: 0 }); g.restore(); }
  },
};
export function cover(id, w, h) { const k = [id, w, h].join(); let c = memo.get(k); if (!c) { const d = Math.min(2, globalThis.devicePixelRatio || 1); c = Object.assign(document.createElement("canvas"), { width: w * d, height: h * d }); const g = c.getContext("2d"); g.scale(d, d); ART[id](g, w, h); if (id !== "kenka" || !document.fonts || (document.fonts.check("20px Fude", "天") && document.fonts.check("20px Fude", "3"))) memo.set(k, c); } const n = Object.assign(document.createElement("canvas"), { width: c.width, height: c.height }); n.getContext("2d").drawImage(c, 0, 0); return n; }
