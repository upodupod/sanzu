// お守りと秘宝の絵の小さな道具。箱は 100×100、まんなかが (50,50)
import { INK, TAU, curve, disc, tube } from "../paper.js";
import { D } from "../who/body.js";
export const WH = "#fff6ea", GO = "#ffcf2e", RE = "#e8203a", { sin, cos, PI, abs, max, min } = Math;
// 影と光のついた面。sh: 影の深さ
export const S = (p, d, c, sh = 6, lw = 3.6, o) => p.s(d, c, { lw, sh, dark: 0.46, deep: 0.26, hi: 2.4, light: 0.6, grad: 0.22, ...o });
// 墨のふちが付いた線
export const ln = (p, d, c, w = 4, e = 4.6) => { p.l(d, INK, w + e); p.l(d, c, w); };
const none = (c) => (c[0] === "#" ? `rgba(${[1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)).join()},0)` : c.replace(/[\d.]+\)$/, "0)"));
export const soft = (p, x, y, r, c, a = 1, q = 1) => { const { g } = p; r = min(r, x + 2, 102 - x, y + 2, 102 - y); g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(1, q); const k = g.createRadialGradient(0, 0, 0, 0, 0, r); k.addColorStop(0, c); k.addColorStop(1, none(c)); g.fillStyle = k; g.fillRect(-r, -r, r * 2, r * 2); g.restore(); };
// きらり。ink: 墨のふち
export const star = (p, x, y, r, c = "#fff", ink = 0) => { const d = D`M${x} ${y - r}Q${x + r * 0.12} ${y - r * 0.12} ${x + r} ${y}Q${x + r * 0.12} ${y + r * 0.12} ${x} ${y + r}Q${x - r * 0.12} ${y + r * 0.12} ${x - r} ${y}Q${x - r * 0.12} ${y - r * 0.12} ${x} ${y - r}Z`; if (ink) p.l(d, INK, ink * 2); p.d(d, c); };
export const fire = (p, x, y, s, c = ["#ff4a1f", "#ffb21f", "#fff3b0"], lw = 3) => [1, 0.66, 0.36].forEach((k, i) => { const w = s * k, d = D`M${x} ${y} C${x - w * 0.9} ${y} ${x - w * 0.9} ${y - w * 0.9} ${x - w * 0.42} ${y - w * 1.24} C${x - w * 0.34} ${y - w * 0.92} ${x - w * 0.16} ${y - w * 0.9} ${x - w * 0.1} ${y - w * 1.02} C${x - w * 0.16} ${y - w * 1.5} ${x + w * 0.1} ${y - w * 1.9} ${x + w * 0.34} ${y - w * 2.1} C${x + w * 0.3} ${y - w * 1.5} ${x + w * 0.98} ${y - w * 1.1} ${x + w * 0.8} ${y - w * 0.46} C${x + w * 0.7} ${y - w * 0.1} ${x + w * 0.4} ${y} ${x} ${y}Z`; if (!i && lw) p.l(d, INK, lw * 2); p.d(d, c[i]); });
// 四角い穴の古銭
export const coin = (p, x, y, r, c = GO, a = 0, q = 1) => p.at(x, y, a, () => { S(p, disc(0, 0, r), c, r * 0.24, max(2.4, r * 0.2)); p.l(disc(0, 0, r * 0.7), "rgba(90,40,0,.6)", r * 0.09); const h = r * 0.27; p.f(`M${-h} ${-h}H${h}V${h}H${-h}Z`, "#241018", r * 0.1); p.t(D`M${-r * 0.7} ${-r * 0.36}Q${-r * 0.44} ${-r * 0.74} ${-r * 0.02} ${-r * 0.8}`, "#fff", r * 0.16); }, 1, q);
// 札。まんなかが (x,y)、s: 大きさ(1で 28×44)。fn: 札の絵(28×44 の内がわ、まんなか (0,0))
export const card = (p, x, y, r, s, fn, edge = "#c8142a", base = "#fff2d8") => p.at(x, y, r, () => { const C = "M-14 -19Q-14 -22 -11 -22L11 -22Q14 -22 14 -19L14 19Q14 22 11 22L-11 22Q-14 22 -14 19Z", I = "M-10.5 -18.5H10.5V18.5H-10.5Z"; S(p, C, edge, 0, 3.4 / s, { grad: 0, deep: 0, hi: 0 }); if (fn) { p.d(I, base); p.in(I, () => fn(p)); } p.t("M-12.4 -17L-12.4 14", "rgba(255,255,255,.7)", 1.6); p.in(C, () => p.d("M14 -22L14 22L-14 22L-14 19L11 19L11 -22Z", "rgba(50,0,40,.34)")); }, s);
// 紋: 山と月、花、波。札の中に置く
export const pic = { tsuki: (p) => { p.d(disc(3, -8, 8), RE); p.d("M-12 8C-6 0 6 2 12 8V20H-12Z", INK); }, hana: (p) => { p.t("M-10 16C-4 6 -6 -4 4 -14", "#5a2a1a", 3); for (const [x, y] of [[-3, -4], [5, -12], [4, 5]]) for (let i = 0; i < 5; i++) p.at(x, y, i * 1.257, () => p.d("M0 0C-4 -2 -4 -6 0 -6C4 -6 4 -2 0 0Z", "#ff5a8a")); }, nami: (p) => { p.d("M-12 2C-6 -8 6 -8 4 2C10 -2 12 0 12 4V20H-12Z", "#1f6fc8"); p.t("M-12 10C-4 4 4 12 12 8M-12 16C-4 10 4 18 12 14", WH, 2); p.d(disc(5, -12, 4), GO); }, ura: null };
export const eyeb = (p, x, y, r, c = GO, slit = 0, dx = 0) => { p.f(disc(x, y, r), "#fffaf0", 2.6); p.d(disc(x + dx, y, r * 0.62), c); p.d(slit ? disc(x + dx, y, r * 0.16, r * 0.56) : disc(x + dx, y, r * 0.32), INK); p.d(disc(x + dx - r * 0.24, y - r * 0.26, r * 0.17), "#fff"); };
// 線の角を丸めてから描く。fit: 1つだけ縮める時の大きさ。export default に渡す
export const book = (A, fit = {}) => Object.fromEntries(Object.entries(A).map(([id, f]) => [id, (p) => { const { g } = p; g.save(); g.translate(50, 50); g.scale(fit[id] || 0.95, fit[id] || 0.95); g.translate(-50, -50); g.lineJoin = g.lineCap = "round"; f(p); g.restore(); }]));
export { D, INK, TAU, curve, disc, tube };
