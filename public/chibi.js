// 戦場を走り回る、小さなリーダー。頭は大きな絵の切り抜き、体は chibi/ の部品を組んで動かす
import { Rig } from "./chibi/rig.js";
import { KIT } from "./chibi2.js";
import { mugging } from "./leaders.js";
import { kin } from "./skin.js";
export const LEAD = { gun: "kitsune", kama: "mukuro", bomb: "oni", rei: "kumo", ten: "tengu", ...Object.fromEntries(Object.keys(KIT).slice(5).map((k) => [k, k])) };
const K = 0.0124, INK = "#0b0507", TAU = 6.2832, P = (d) => new Path2D(d);
const tear = (g, x, y, r, a, col) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = col; g.beginPath(); g.moveTo(-r * 2.3, 0); g.quadraticCurveTo(-r * 0.7, -r * 1.05, 0, -r); g.arc(0, 0, r, -Math.PI / 2, Math.PI / 2); g.quadraticCurveTo(-r * 0.7, r * 1.05, -r * 2.3, 0); g.fill(); g.restore(); };
// 火の玉。同じ色は1回だけ描いて使い回す
const FR = 40, FX = FR * 3.2, FY = FR * 1.4, flames = new Map(), flame = (col) => { let c = flames.get(col); if (!c) { c = Object.assign(document.createElement("canvas"), { width: FR * 4.7, height: FY * 2 }); const g = c.getContext("2d"); tear(g, FX, FY, FR * 1.32, 0, INK); tear(g, FX, FY, FR, 0, col); tear(g, FX, FY, FR * 0.52, 0, "#fff"); flames.set(col, c); } return c; };
export const wisp = (g, x, y, r, col, time, a = -Math.PI / 2) => { const c = flame(col), k = r / FR; g.save(); g.translate(x, y); g.rotate(a + Math.sin(time * 14 + x) * 0.12); g.drawImage(c, -FX * k, -FY * k, c.width * k, c.height * k); g.restore(); };

// q: x,y(当たりの中心) f(向き) run dash swing flash ghost slow col bare(1: 足もとの輪も武器もなし、2: 輪だけなし) far(首だけ離れている)
// an は前のコマの動きを覚えておく箱。an.kick を1にすると、撃った動き
const rig = new Rig(), lim = (v) => Math.max(-1, Math.min(1, v));
// 戦いの始まりに引っかからないよう、リーダーの部品を少しずつ先に作る。鵺は3つの姿、ほかは前向きと後ろ向き
export function* warm(wear, col) { yield* mugging(wear, "transparent", 1); for (const fm of kin(wear) === "nue" ? [0, 1, 2] : [0]) for (const f of fm ? [0.4] : [0.4, -1.5]) yield* rig.warm(() => chibi(null, wear, { x: 0, y: 0, f, run: 1, col, fm }, {}, 0, 0)); }
export function chibi(g, wear, q, an, time, dt) {
  const id = kin(wear), kit = KIT[id], fm = id === "nue" ? (q.fm ?? q.z?.m) || 0 : 0, dx = Math.cos(q.f), dy = Math.sin(q.f), mx = q.x - (an.x ?? q.x), my = q.y - (an.y ?? q.y), e = dt || 0, f = 1 - Math.exp(-(dt || 0.016) * 12), jump = Math.hypot(mx, my) > 1.5;
  an.x = q.x; an.y = q.y; an.vx = (an.vx || 0) + ((jump || !dt ? 0 : mx / dt) - (an.vx || 0)) * f; an.vy = (an.vy || 0) + ((jump || !dt ? 0 : my / dt) - (an.vy || 0)) * f; an.s = an.s || 1; if (Math.abs(dx) > 0.25) an.s = dx < 0 ? -1 : 1; an.kick = Math.max(0, (an.kick || 0) - e * 7); an.w = (an.w || 0) + e * (q.run ? 15 : 3.4); if (an.kick > 0.9 && !an.hot) an.alt = !an.alt; an.hot = an.kick > 0.9;
  const S = an.s, vx = lim(an.vx / 5), vy = lim(an.vy / 5), wx = -vx * S, up = (an.up = (an.up || 0) + ((q.dash && id === "tengu" ? 1 : 0) - (an.up || 0)) * f * 1.6) * 60;
  // 布や尾。体より少し遅れて、行きすぎて戻る
  an.nx ??= wx; an.nv = (an.nv || 0) + ((wx - an.nx) * 190 - (an.nv || 0) * 13) * Math.min(e, 0.034); an.nx = lim(an.nx + an.nv * Math.min(e, 0.034)); an.go = (an.go ?? (q.run ? 1 : 0)) + ((q.run ? 1 : 0) - (an.go ?? 0)) * f;
  if (g) foot(g, q, dx, dy); const step = Math.sin(an.w), beat = Math.abs(step), go = an.go, k = an.kick, dash = q.dash ? 1 : 0;
  // 走りは、踏むたびに縮んで、伸びて跳ねる
  const hop = go * beat ** 0.8 * 11 * (kit.hop ?? 1), sy = 1 + (go ? (beat - 0.42) * 0.17 * go : step * 0.018) - (q.flash > 0 ? 0.05 : 0), lean = vx * S * 0.2 + dash * vx * S * 0.16 + (q.swing > 0 ? 0.16 : 0) - k * 0.12 - (q.flash > 0 ? 0.14 : 0);
  const C = { q, an, time, dt: e, wx: an.nx, vx, vy, go, k, dash, up, hop, lean, step, S, fm, bare: q.bare === 1, back: dy < -0.35, a: Math.atan2(dy, dx * S) - lean, w: an.w, col: q.col, fire: wisp };
  rig.start(wear, kit, q.col, q.flash > 0 ? "白" : q.slow ? "氷" : ""); rig.at(0, -hop - up, lean, () => kit.draw(rig, C), 2 - sy, sy); if (!g) return; // 部品だけ作る時
  g.save(); g.translate(q.x, q.y + 0.42); g.scale(K * S, K); const gx = -dx * S / K, gy = -dy / K; if (q.dash) { g.save(); rig.trail(g, fm, [0.95, 0.62, 0.3].map((n) => [gx * n * 1.6, gy * n * 1.6 + up * n * 0.5, 0.6 - n * 0.5])); g.restore(); }
  if (q.ghost) rig.veil(g, 0.55 + Math.sin(time * 22) * 0.25); else { rig.paint(g, 1); rig.paint(g, 0); } g.restore();
}
// ろくろ首の、体から離れた頭だけ。(x,y) はあごの下
export function crown(g, wear, col, x, y) { rig.start(wear, KIT.kubi, col, ""); rig.put("kao", x, y); rig.paint(g, 0); }
// 足もとの印。席の色の輪と、向いている方の矢じり
function foot(g, q, dx, dy) {
  g.fillStyle = "rgba(11,5,7,.5)"; if (q.bare) { if (!q.air) { g.beginPath(); g.ellipse(q.x + 0.05, q.y + 0.45, 0.5, 0.2, 0, 0, TAU); g.fill(); } return; }
  g.save(); g.translate(q.x, q.y + 0.4); g.beginPath(); g.ellipse(0.05, 0.05, 0.56, 0.24, 0, 0, TAU); g.fill(); g.lineWidth = 0.085; g.strokeStyle = q.col; g.beginPath(); g.ellipse(0, 0, 0.55, 0.25, 0, 0, TAU); g.stroke(); g.fillStyle = q.col; const ex = dx * 0.74, ey = dy * 0.36; g.beginPath(); g.moveTo(ex + dx * 0.2, ey + dy * 0.12); g.lineTo(ex - dy * 0.13, ey + dx * 0.09); g.lineTo(ex + dy * 0.13, ey - dx * 0.09); g.fill(); g.restore();
}
// 爆弾。中心 (0,0)、半径およそ20
export function drum(g, col, time) { g.fillStyle = INK; g.beginPath(); for (let i = 0; i < 16; i++) { const r = i % 2 ? 20 : 30, a = (i / 16) * TAU + time * 1.5; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); g.fillStyle = col; g.beginPath(); g.arc(0, 0, 18, 0, TAU); g.fill(); g.fillStyle = INK; g.beginPath(); g.ellipse(-6, -2, 4, 5.5, 0, 0, TAU); g.ellipse(6, -2, 4, 5.5, 0, 0, TAU); g.fill(); g.fillRect(-7, 6, 14, 5); g.fillStyle = Math.sin(time * 34) > 0 ? "#fff" : "#ffd21f"; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 5 : 13, a = (i / 10) * TAU + time * 9; g.lineTo(14 + Math.cos(a) * r, -24 + Math.sin(a) * r); } g.fill(); }
// 子蜘蛛
export function mite(g, x, y, s, f, col, time, rush) { g.save(); g.translate(x, y); g.rotate(f); g.scale(s, s); g.lineCap = g.lineJoin = "round"; for (const [w, c] of [[0.2, INK], [0.09, rush ? "#fff" : col]]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); for (let i = 0; i < 6; i++) { const sd = i % 2 ? 1 : -1, m = (i >> 1) - 1, k = Math.sin(time * (rush ? 40 : 22) + i * 2) * 0.12; g.moveTo(m * 0.16, 0); g.lineTo(m * 0.38 + k, sd * 0.36); g.lineTo(m * 0.62 + k * 1.6, sd * 0.62); } g.stroke(); } g.fillStyle = INK; g.beginPath(); g.ellipse(-0.06, 0, 0.44, 0.36, 0, 0, TAU); g.fill(); g.fillStyle = rush ? "#fff" : col; g.beginPath(); g.ellipse(-0.06, 0, 0.35, 0.27, 0, 0, TAU); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(0.14, -0.11, 0.08, 0, TAU); g.arc(0.14, 0.11, 0.08, 0, TAU); g.fill(); g.restore(); }
// 見本で相手になる、わら人形
export function dummy(g, x, y, flash, time) { g.save(); g.translate(x, y + 0.42); g.scale(K, K); g.rotate(flash > 0 ? 0.25 : Math.sin(time * 2) * 0.03); g.lineJoin = "round"; for (const [d, c] of [["M-5 0 L5 0 L5 -40 L-5 -40Z", "#5a3414"], ["M-46 -64 L46 -64 L46 -52 L-46 -52Z", "#c99a4a"], ["M-20 -20 L-24 -78 L24 -78 L20 -20Z", "#e2b65c"], ["M-20 -76 Q-26 -118 0 -118 Q26 -118 20 -76Z", "#e2b65c"]]) { const p = P(d); g.lineWidth = 9; g.strokeStyle = INK; g.stroke(p); g.fillStyle = flash > 0 ? "#fff" : c; g.fill(p); } g.fillStyle = "#e8122f"; g.fillRect(-23, -56, 46, 7); g.fillStyle = INK; g.fillRect(-13, -98, 8, 8); g.fillRect(5, -98, 8, 8); g.restore(); }
