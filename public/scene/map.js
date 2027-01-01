// 道連れの地図のマスの印。どれも同じ大きさの丸い札で、輪の色と中の絵だけがちがう。地の絵は map-ground.js、画面の組み立てと道の線は michi-map.js
import { face } from "../leaders.js";
import { YOKAI } from "../michi-gear.js";
import { INK, Pen, disc } from "../paper.js";
import { empty, shed } from "../spare.js";
const { sin, cos, PI, max, min } = Math, TAU = PI * 2, n1 = (v) => v.toFixed(1), seq = (n) => Array.from({ length: n }, (_, i) => i);
const mk = (w, h) => Object.assign(document.createElement("canvas"), { width: max(1, Math.ceil(w)), height: max(1, Math.ceil(h)) });
const glow = (g, x, y, r, c, a = 1, m = "lighter", q = 1) => { g.save(); g.globalCompositeOperation = m; g.globalAlpha *= a; g.translate(x, y); g.scale(1, q); const k = g.createRadialGradient(0, 0, 0, 0, 0, r); k.addColorStop(0, c); k.addColorStop(1, "transparent"); g.fillStyle = k; g.fillRect(-r, -r, r * 2, r * 2); g.restore(); };
const ring = (n, a, b, tw = 0) => "M" + seq(n * 2).map((i) => { const q = (i / (n * 2)) * TAU - PI / 2 + (i % 2 ? tw : 0), r = i % 2 ? a : b * (i % 4 ? 0.9 : 1); return `${n1(cos(q) * r)} ${n1(sin(q) * r)}`; }).join("L") + "Z";
const word = (g, s, x, y, px, c, o = 0) => { g.font = `${px}px Fude,Goth,serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; if (o) { g.lineWidth = o; g.strokeStyle = INK; g.strokeText(s, x, y); } g.fillStyle = c; g.fillText(s, x, y); };

/* ==== マスの印 ==== 中心が (0,0)。どれも半径27の丸、主だけ60 */
// 顔の寄り。角や笠の先から口もとまで入る [大きさ, 横, 下へのずれ, はみ出し]。表にない敵は [0.6, 0, 0]
const NEAR = { susu: [0.52, 0, 3], nui: [0.58, 0, 3], garan: [0.56, 0, 3], gama: [0.66, 0, 0], nama: [0.52, 0, 3], yume: [0.52, 0, 3], take: [0.56, 0, 3], hibi: [0.6, 0, 2], futa: [0.56, 0, 3], kuruma: [0.6, 0, 2], busuma: [0.68, 0, 2], amano: [0.62, 0, -5, 0], umi: [0.54, 0, 6], yama: [0.58, 0, 2], watashi: [0.56, 0, 3], nurari: [0.52, -2, 2], satori: [0.56, 0, 3], nuri: [0.52, 0, 3], momen: [0.58, 0, 3], mata: [0.54, 0, 3], gozu: [0.52, 0, 3], mezu: [0.52, 0, 3], enma: [0.5, 0, 0, 0], mukade: [0.48, 0, 2] };
// 額のふちから頭だけはみ出させる。下半分は額の中におさめる
const head = (p, id, r) => { const { g } = p; if (!YOKAI[id]) return word(g, "鬼", 0, 1, r * 1.3, "#ffe9cf"); const [zo, dx, dy, up = 1] = NEAR[id] || [0.6, 0, 0], S = 176, c = face(id, S, S, (zo * 120) / S), q = (r * 2.36) / 120, col = YOKAI[id].col, B = disc(0, 0, r); p.d(B, "#1a0a14"); p.in(B, () => { g.globalAlpha = 0.75; g.fillStyle = col; g.fillRect(-r, -r, r * 2, r * 2); g.globalAlpha = 1; glow(g, 0, r * 0.95, r * 1.7, "#12040e", 0.95, "source-over"); glow(g, 0, -r * 0.3, r, "#fff2d0", 0.35, "source-over"); }); g.save(); const k = new Path2D(B); if (up) k.addPath(new Path2D(`M${-r} ${r * 0.1} C${-r * 1.42} ${-r * 0.3} ${-r * 1.5} ${-r * 1.85} 0 ${-r * 1.85} C${r * 1.5} ${-r * 1.85} ${r * 1.42} ${-r * 0.3} ${r} ${r * 0.1}Z`)); g.clip(k); g.drawImage(c, (dx - S / 2) * q, (dy - S * 0.56) * q, S * q, S * q); g.restore(); };
const under = (r, a = 0.06) => `M${n1(cos(PI - a) * r)} ${n1(sin(a) * r)} A${r} ${r} 0 0 0 ${n1(cos(a) * r)} ${n1(sin(a) * r)}`;
// 丸い札。c: 輪の色、f: 中の色。pic は輪の内側、top は輪より手前
const coin = (p, c, f, pic) => { const { g } = p; p.d(disc(0, 0, 28.6), INK); p.d(disc(0, 0, 23.4), f); p.in(disc(0, 0, 23.4), () => { glow(g, 0, -6, 24, "#fff0d0", 0.16); glow(g, 0, 20, 30, "#0a0308", 0.7, "source-over"); pic(); }); hoop(p, c); };
const hoop = (p, c) => { p.l(disc(0, 0, 25.2), c, 3.6); p.l(disc(0, 0, 23.1), INK, 1.5); p.g.globalAlpha = 0.55; p.l(`M${n1(cos(3.5) * 26.4)} ${n1(sin(3.5) * 26.4)} A26.4 26.4 0 0 1 ${n1(cos(4.6) * 26.4)} ${n1(sin(4.6) * 26.4)}`, "#fff", 1.1); p.g.globalAlpha = 1; };
// 顔の札。下半分は輪が手前、頭は輪からはみ出る
const visage = (p, id, c) => { p.d(disc(0, 0, 28.6), INK); p.l(disc(0, 0, 25.2), c, 3.6); p.l(disc(0, 0, 23.1), INK, 1.5); head(p, id, 23); p.l(under(25.2), INK, 6.6); p.l(under(25.2), c, 3.6); };
const LOOK = {
  foe(p, q) { visage(p, q.id, "#e6cfae"); },
  hard(p, q) { p.s(ring(12, 26, 38, 0.13), "#ee1230", { lw: 3, sh: 3, a: 1.2 }); visage(p, q.id, "#ff2c48"); p.s("M-9 15.500 H9 L8 27 L0 31 L-8 27Z", "#ee1230", { lw: 2.6, sh: 2 }); word(p.g, "強", 0, 22.6, 11, "#fff6e4"); },
  fire(p) {
    coin(p, "#ff8a2a", "#3a1410", () => { glow(p.g, 0, 6, 26, "#ff6a1a", 0.75); for (const a of [-0.34, 0.34]) p.at(0, 15, a, () => p.s("M-17 -3 H17 V3 H-17Z", "#8a4b22", { lw: 2.2, sh: 2 })); });
    p.s("M1 -27 C3 -17 14 -11 14 2 C14 11 8 15 0 15 C-8 15 -14 11 -14 3 C-14 -3 -10 -6 -9 -12 C-6 -9 -4 -8 -4 -5 C-1 -11 -2 -19 1 -27Z", "#ff4a14", { lw: 2.8, sh: 3, a: 1.2 }); p.d("M1 -14 C3 -8 9 -5 9 3 C9 10 5 12 0 12 C-5 12 -9 10 -9 4 C-9 0 -7 -2 -6 -4 C-4 -2 -3 -1 -2 0 C0 -4 0 -9 1 -14Z", "#ffb21f"); p.d("M1 -2 C2 2 5 3 5 7 C5 11 3 12 0 12 C-3 12 -5 11 -5 8 C-5 5 -3 4 -3 3 C-1 4 0 1 1 -2Z", "#fff6cc");
  },
  shop(p) {
    coin(p, "#b98aff", "#241038", () => { glow(p.g, 0, 6, 20, "#ff9a3a", 0.7); p.d("M-7 14 C-7 5 -5 0 0 0 C5 0 7 5 7 14Z", "#0a0410"); for (const f of [-1, 1]) p.d(`M${f * 1.2} 7 L${f * 4.8} 5 L${f * 4} 8.200Z`, "#ffe24a"); p.s("M-25 12 H25 V26 H-25Z", "#8a4a22", { lw: 2.4, sh: 2 }); p.f(disc(-10, 10, 4, 3.4), "#ee1230", 1.8); p.f(disc(10, 10, 4, 3.4), "#ffd21f", 1.8); });
    const A = "M-25 -3 L-18 -19 H18 L25 -3Z"; p.s(A, "#6d35a6", { lw: 2.8, sh: 3 }); p.in(A, () => { for (const x of [-15, 0, 15]) p.d(`M${n1(x * 0.7 - 3)} -20 H${n1(x * 0.7 + 3)} L${x + 4} -2 H${x - 4}Z`, "#efe2ff"); }); p.l(A, INK, 2.4); for (let i = 0; i < 5; i++) p.f(`M${-25 + i * 10} -3.500 h10 v2.400 q-5 6.400 -10 0Z`, i % 2 ? "#efe2ff" : "#8f55cc", 1.7); p.s("M-9 -29 H9 V-15 H-9Z", "#f4e6c4", { lw: 2.4, sh: 2 }); word(p.g, "市", 0, -21.6, 12, "#5a1a8a");
  },
  event(p) { coin(p, "#19e0a8", "#0a302c", () => { glow(p.g, 0, 0, 22, "#19e0a8", 0.5); p.t("M-20 12 C-12 18 -4 14 -6 7 M20 -12 C12 -18 4 -14 6 -7 M-20 -6 C-17 -14 -10 -14 -11 -8 M20 6 C17 14 10 14 11 8", "#3fe8b8", 2); }); word(p.g, "？", 0, 0.500, 33, "#effff8", 7); word(p.g, "？", 0, 0.500, 33, "#effff8"); },
  chest(p) {
    coin(p, "#ffd21f", "#3a2408", () => glow(p.g, 0, -2, 24, "#ffd24a", 0.8));
    p.s("M-18 -6 C-19 -21 19 -21 18 -6 L17 -3 H-17Z", "#b01a2c", { lw: 2.6, sh: 3 }); p.s("M-19 -1 H19 L17.500 15 H-17.500Z", "#c8203a", { lw: 2.6, sh: 4 }); for (const x of [-14, 9]) p.s(`M${x} -1 h5 v16 h-5Z M${x} -14 q-1 4 -1 10 h6 q0 -6 0 -11Z`, "#ffcf2e", { lw: 1.7, sh: 1 }); p.s("M-19 -4 H19 V1.500 H-19Z", "#ffcf2e", { lw: 2, sh: 1 }); p.s("M-5 -5 H5 V5 L0 8 L-5 5Z", "#ffe27a", { lw: 2, sh: 1 }); p.d(disc(0, -0.5, 1.7) + "M-.9 -.5 h1.800 v4.200 h-1.800Z", INK);
  },
  boss(p, q) {
    p.s(ring(18, 56, 74, 0.09), "#c30d26", { lw: 4, sh: 6, a: 1.2 }); p.d(disc(0, 0, 60), INK); p.l(disc(0, 0, 55), "#c8861a", 7.500); p.l(disc(0, 0, 56.6), "#ffe06a", 2.4); head(p, q.id, 51); p.l(under(55), INK, 13); p.l(under(55), "#c8861a", 7.500); p.l(under(56.6), "#ffe06a", 2.4);
  },
};
const cards = new Map(); shed((hard) => hard && empty(cards));
// 印を (0,0) に置く。dim: 0〜1。もう行けないマスを暗くする分
export function icon(g, q, dim = 0, z = g.getTransform().a) {
  const R = q.k === "boss" ? 98 : 46, k = [q.k, q.id || "", dim, n1(z)].join(); let c = cards.get(k);
  if (!c) { c = mk(R * 2 * z, R * 2 * z); const e = c.getContext("2d"); e.setTransform(z, 0, 0, z, R * z, R * z); e.lineJoin = e.lineCap = "round"; const p = new Pen(e); p.bank = null; LOOK[q.k](p, q); if (dim) { e.setTransform(1, 0, 0, 1, 0, 0); e.globalCompositeOperation = "source-atop"; e.fillStyle = `rgba(18,10,22,${dim})`; e.fillRect(0, 0, c.width, c.height); } if (cards.size > 70) cards.clear(); cards.set(k, c); }
  g.drawImage(c, -R, -R, c.width / z, c.height / z);
}
// 札や一覧に置く小さな印
export const badge = (q, w = 24) => { const d = min(2, devicePixelRatio || 1), e = mk(w * d, w * d), g = e.getContext("2d"), s = (w * d) / (q.k === "boss" ? 158 : 76); g.setTransform(s, 0, 0, s, (w * d) / 2, (w * d) * 0.52); icon(g, q, 0, max(s, 1)); e.style.cssText = `width:${w}px;height:${w}px`; return e; };
