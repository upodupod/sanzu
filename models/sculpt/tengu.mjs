// 鞍馬。烏天狗。頭からひと続きの鉤のくちばし、1枚ずつの羽の翼。翼、羽団扇、錫杖は大天狗と共用
import { Sol, uni, both, ell, box, tube, tuft, loft, slab, lathe, ring, plane, zone, hand, ss, mix, cl } from "./kit.mjs";
const { sin, cos, atan2, hypot, PI, abs, max, min, sign } = Math, ALL = [-900, -900, -900, 900, 900, 900];
export const seq = (n) => Array.from({ length: n }, (_, i) => i), un = (v) => { const l = hypot(...v) || 1; return v.map((x) => x / l); }, sol = (f) => new Sol(f, ALL);
// 房。a 根もと、b 先。q で面の数をおさえる
export const tf = (a, b, w, { bow = [0, 0, 0], flat = 0.5, up = [0, 0, 1], q = 8, n = 6, R = null, edge = 0.5 } = {}) => tube([a, a.map((v, k) => mix(v, b[k], 0.45) + bow[k]), b], (R || [0.72, 0.98, 1, 0.82, 0.52, 0.12 / w]).map((r) => r * w), { flat, up, n, q, edge });
/* ---- 羽 ---- */
const VANE = [0.34, 0.62, 0.84, 0.96, 1, 0.98, 0.86, 0.56, 0.08];
// 羽1枚。a 根もと、d のびる向き、l 長さ、w 半分の幅、N 羽の面の向き、bend 面の中での曲がり、cup 裏へのそり
export const plume = (a, d, l, w, N, { bend = 0, cup = 0, tw = 0, flat = 0.2, q = 8 } = {}) => { d = un(d); const S = un([N[1] * d[2] - N[2] * d[1], N[2] * d[0] - N[0] * d[2], N[0] * d[1] - N[1] * d[0]]), P = [0, 0.33, 0.68, 1].map((k) => a.map((v, i) => v + d[i] * l * k + S[i] * bend * l * k * k - N[i] * cup * l * k * k)), up = N.map((v, i) => v * cos(tw) + S[i] * sin(tw)); return tube(P, VANE.map((r) => max(0.25, r * w)), { flat, up, n: 8, q, edge: 0.55 }); };
// 翼。s: 1=右、-1=左。o: 肩、back: 後ろへの引き、up: 骨の立ちあがり、big: 大きさ。面の上の場所(u 外、v 上、w 手前)で並べる
export function wing({ s = 1, o = [24, 194, -26], back = 0.34, big = 1, np = 8, ns = 8, len = 1 } = {}) {
  const cb = cos(back), sb = sin(back), at = (u, v, w = 0) => [s * (o[0] + (u * cb + w * sb) * big), o[1] + v * big, o[2] + (w * cb - u * sb) * big], dir = (u, v, w = 0) => [s * (u * cb + w * sb), v, w * cb - u * sb], N = dir(0, 0, 1);
  const bone = (k) => (k < 0.5 ? [46 * k * 2, 60 * k * 2] : [46 + 58 * (k - 0.5) * 2, 60 + 48 * (k - 0.5) * 2]), F = (u, v, w, a, l, h, op = {}) => plume(at(u, v, w), dir(-cos(a), -sin(a), op.lean || 0), l * big, h * big, op.side < 0 ? N.map((x) => -x) : N, { ...op, bend: (op.bend || 0) * s, tw: (op.tw ?? 0.24) * s });
  const prim = seq(np).map((i) => { const k = i / (np - 1); return F(96 + k * 28, 100 + k * 12, -3 - k * 1.5, 1.86 + k * 1.86, (118 + sin(k * PI) * 26 - k * 4) * len, 14.5, { cup: 0.1, bend: 0.05 }); });
  const sec = seq(ns).map((i) => { const k = i / (ns - 1), [u, v] = bone(k * 0.95); return F(u, v + 2, 0.5, 1.4 + k * 0.48, (74 + k * 38) * len, 13.5, { cup: 0.07 }); });
  const cp = [1, -1].flatMap((f) => seq(6).map((i) => { const k = i / 5; return F(92 + k * 28, 101 + k * 11, f > 0 ? 4 : -8, 1.92 + k * 1.74, 58, 11.5, { cup: 0.05 * f, side: f }); }));
  const cs = [1, -1].flatMap((f) => seq(7).map((i) => { const k = i / 6, [u, v] = bone(k * 0.96); return F(u, v + 1, f > 0 ? 5 : -5, 1.44 + k * 0.5, 42 + k * 10, 11.5, { cup: 0.04 * f, side: f }); }));
  const sm = [1, -1].flatMap((f) => seq(11).map((i) => { const k = i / 10, [u, v] = k < 0.8 ? bone(k / 0.8) : [104 + (k - 0.8) * 90, 108 + (k - 0.8) * 34]; return F(u, v + 3, f > 0 ? 8.5 : -8.5, 1.5 + k * 0.98, 36, 11.5, { side: f, q: 6 }); }));
  const arm = tube([at(-14, -14), at(22, 32), at(50, 62, 1), at(80, 88), at(108, 108), at(136, 113)], [12, 9.5, 8.6, 8, 8, 4.5].map((r) => r * big), { q: 12 }), claw = tube([at(128, 113, 2), at(142, 120, 4), at(152, 120, 6)], [5.4 * big, 4 * big, 0.3], { q: 9 });
  return { prim, sec, cov: [...cp], covs: cs, small: sm, arm, claw, wrist: at(104, 106), dir: un(dir(1, 0.5)), tip: at(190, 40), out: at(120, 60) };
}
// 翼を部品にする。骨 b(肩)と t(手首)。mats: [風切, 次列, 雨覆, 小雨覆, 骨, 爪]
export function wingPart(M, n, W, b, t, m) {
  const J = [b, t, W.wrist, W.dir, 24]; M.part(n + "1", W.prim, t, m[0]); M.part(n + "2", W.sec, b, m[1]); M.part(n + "3", W.cov, t, m[2]); M.part(n + "4", W.covs, b, m[2]); M.part(n + "5", W.small, J, m[3]); M.part(n + "6", W.arm, J, m[4], { res: 2.2 }); M.part(n + "7", W.claw, t, m[5]);
}
/* ---- 道具。にぎりのまんなかが (0,0,0)、上へのびる ---- */
// 羽団扇
export function uchiwa({ n = 9, l = 98, w = 14, sweep = 2.6 } = {}) {
  const F = seq(n).map((i) => { const k = i - (n - 1) / 2, a = (k * sweep) / n; return plume([k * 1.6, 20, (i % 2 ? 1.2 : -1.2)], [sin(a), cos(a), 0], l - abs(k) * 4.5, w, [0, 0, 1], { tw: 0.2, flat: 0.16, bend: -a * 0.05 }); });
  return { feather: F, tie: uni(1, slab("M-10 -16 C-14 -24 -11 -34 0 -37 C11 -34 14 -24 10 -16 C5 -11 -5 -11 -10 -16Z", 6, 2.5), box(0, -30, 0, 6.4, 6, 6.4, 2)), stick: tube([[0, -32, 0], [0, 22, 0]], [4.6, 5]) };
}
// 錫杖。剣の形の輪と、小さな輪
export function shaku({ up = 160, dn = 110, k = 1, rings = 4 } = {}) {
  const at = (P) => P.map(([x, y, z = 0]) => [x * k, up + y * k, z * k]), O = at([[0, -3], [17, 5], [28, 20], [28, 38], [16, 54], [0, 74], [-16, 54], [-28, 38], [-28, 20], [-17, 5], [0, -3]]);
  const small = seq(rings).map((i) => { const s = i % 2 ? 1 : -1, y = i < 2 ? 16 : 38, c = [s * 33, y], L = seq(13).map((j) => { const a = (j / 12) * PI * 2; return [c[0] + cos(a) * 8.6 * 0.72, c[1] - 5 + sin(a) * 9.4, cos(a) * 8.6 * 0.7 * s]; }); return tube(at(L), 2.1 * k, { q: 7, n: 24 }); });
  return { rod: tube([[0, -dn, 0], [0, up, 0]], [4.3, 4.6], { q: 10 }), loop: [tube(O, 6 * k, { q: 11, n: 34 }), tube(at([[0, 2], [0, 34], [0, 48]]), [4.4 * k, 3.6 * k, 0.4], { q: 8 }), tube(at([[0, -15], [0, 2]]), [7.4 * k, 9 * k], { q: 12 })], small, tail: tube([[0, -dn - 14, 0], [0, -dn + 2, 0], [0, -dn + 12, 0]], [0.6, 5.6, 6], { q: 10 }) };
}
// 手。指は1本ずつ別の形。手首が0、指先は下、甲は z プラス。にぎった手の穴は x 向き
export function fingers({ s = 1, grip = 0, claw = 0, spread = 0.16, f = 1, thumb = grip, thick = 1 } = {}) {
  const L = [], N = [], m = (q) => (f < 0 ? q.flip() : q).at(0, 0, 0, 0, 0, 0, s); [[-10, -13, 0.84, 5.2], [-3.4, -15.5, 1, 5.7], [3.6, -15.5, 1.04, 5.7], [10.4, -13.5, 0.94, 5.5]].forEach(([x, y, k, r], i) => { r *= thick; const sx = (i - 1.5) * spread * (1 - grip); let p = [x, y + 5, 1], a = 0; const P = [p]; for (const [l, b] of [[17 * k, 0.12 + grip * 1.05], [10 * k, 0.16 + grip * 1.6], [7.5 * k, 0.14 + grip * 1.35]]) { a += b; p = [p[0] + sin(sx) * l, p[1] - cos(a) * l, p[2] - sin(a) * l]; P.push(p); } L.push(tube(P, [r * 0.92, r, r * 0.92, r * 0.74], { n: 10, q: 9 })); if (claw) { const d = [0, -cos(a + 0.3), -sin(a + 0.3)]; N.push(tube([[p[0], p[1] - d[1] * 2, p[2] - d[2] * 2], [p[0], p[1] + d[1] * claw * 0.55, p[2] + d[2] * claw * 0.55], [p[0], p[1] + d[1] * claw, p[2] + d[2] * claw - claw * 0.2]], [r * 0.66, r * 0.48, 0.25], { n: 5, q: 7 })); } });
  const g = thumb, T = [[8, -4, 0], [15 - g * 2, -11, -4 - g * 5], [14 - g * 8, -19, -9 - g * 10], [11 - g * 12, -26 + g * 5, -11 - g * 9]]; L.push(tube(T, [6.6, 6.2, 5.6, 4.4].map((v) => v * thick), { n: 9, q: 9 })); if (claw) N.push(tube([T[3], [T[3][0] - 1 - g * claw * 0.6, T[3][1] - claw * 0.7 * (1 - g * 0.7), T[3][2] - 2]], [3.4, 0.3], { q: 7 }));
  return { hand: [uni(5, tube([[-6, -3, 0], [-6, -13, 0]], [7.8, 7]), tube([[0, 0, 0], [0, -14, 0]], [8.4, 7.4]), tube([[6, -3, 0], [6, -13, 0]], [7.8, 7])), ...L].map(m), nail: N.map(m) };
}
// 梵天
const BALL = seq(34).map((i) => { const t = Math.acos(1 - (2 * (i + 0.5)) / 34), a = i * 2.399; return [sin(t) * cos(a), cos(t), sin(t) * sin(a)]; });
export const bon = (x, y, z, r) => ell(x, y, z, r * 0.92).bump((X, Y, Z) => { const v = un([X - x, Y - y, Z - z]); let m = -1; for (const b of BALL) m = max(m, v[0] * b[0] + v[1] * b[1] + v[2] * b[2]); return r * 0.3 * ss(0.9, 1, m); }, r * 0.34);
// 一本歯の下駄と、足
export function geta(M, s, b, m) {
  const f = (q) => (Array.isArray(q) ? q.map(f) : s > 0 ? q : q.flip());
  M.part("getaplate" + s, f(loft([[22, 16, 32, 26, 37, 4, 2.6], [30.5, 17, 33, 27, 37, 4, 2.6]], 2)), b, m.wood, { res: 2 }); M.part("getatooth" + s, f(loft([[0, 13, 5.5, 5.5, 37, 3, 3.6], [24, 15.5, 8, 8, 37, 3, 3.6]], 1.5)), b, m.wood, { res: 2 });
  M.part("foot" + s, f(uni(6, tube([[36, 60, -2], [37, 44, -3], [37, 38, 0]], [15, 13, 13]), loft([[30, 13.5, 26, 14, 37, 4, 2.3], [38, 13, 24, 13, 37, 3, 2.2], [47, 10, 12, 11, 37, 0]], 4)).cut(tube([[32.5, 40, 38], [33, 36, 18]], [1.6, 1.2]), 2)), b, m.tabi, { res: 1.8, paint: m.kyahan ? { name: "kyahan", proj: "cyl", o: [s * 37, 0, 0], R: 15, k: 3.6 } : undefined });
  M.part("strap" + s, f([tube([[33, 31, 24], [33, 44, 17]], [2.8, 3], { q: 8 }), tube([[33, 44, 17], [44, 42, 14], [52, 31, 0]], [3.2, 3.4, 2.8], { q: 8 }), tube([[33, 44, 17], [27, 41, 14], [22, 31, 0]], [3.2, 3.4, 2.8], { q: 8 })]), b, m.strap);
}
// 頭襟。六角の小冠。c: 置く場所、k: 大きさ
export function tokin(c, k = 1) {
  const hex = (x, z) => { let d = -1e9; for (let i = 0; i < 6; i++) { const a = (i / 6) * PI * 2; d = max(d, x * sin(a) + z * cos(a)); } return d; }, rad = (y) => (y < 17 ? mix(13, 16.5, y / 17) : mix(16.5, 7, (y - 17) / 13)), cap = new Sol((x, y, z) => { const d = hex(x, z) - rad(cl(y, 0, 30)), e = max(-y, y - 30); return max(d * 0.86, e); }, [-20, 0, -20, 20, 30, 20]), C = (q) => q.at(...c, 0.16, 0, 0, k), edge = [];
  for (let i = 0; i < 6; i++) { const a = (i / 6) * PI * 2 + PI / 6, p = (y) => [sin(a) * rad(y) * 1.155, y, cos(a) * rad(y) * 1.155]; edge.push(C(tube([p(1), p(17)], 1.3, { q: 6 })), C(tube([p(17), p(30)], 1.3, { q: 6 }))); }
  return { cap: C(cap), edge, gem: C(slab("M0 -7 L5 0 L0 7 L-5 0Z", 1.6, 0.6).at(0, 10.5, 15.4, 0.2, 0, 0)) };
}
// 裁着袴、脚絆、下駄。片足ぶん。fat: 太さ
export function legSet(M, s, m) {
  const k = m.fat || 0, leg = uni(8, tube([[20, 112, 0], [30, 90, 1], [36, 70, 2], [37, 56, 1]], [22, 30 + k, 33 + k, 22 + k * 0.6]), ell(18, 104, 0, 24, 16, 27)).bump((x, y, z) => { const a = atan2(x - 34, z); return 1.5 * sin(a * 8) * ss(112, 70, y); }, 3), b = "leg" + (s > 0 ? "A" : "B");
  M.part("hakama" + s, s > 0 ? leg : leg.flip(), ["root", b, [s * 24, 108, 0], [0, -1, 0], 22], m.hakama, { res: 2.4, paint: { name: "hakama", proj: "cyl", o: [s * 34, 0, 0], R: 32, k: 2.4 } }); geta(M, s, b, m);
}
// 袖と腕と、にぎった手。ひじから先の袖は後ろへ長く、腕を上げれば下へたれる。dx: 肩の広がり
export function armSet(M, s, m) {
  const n = s > 0 ? "A" : "B", dx = m.dx || 0, f = (q) => { if (Array.isArray(q)) return q.map(f); if (dx) q = q.at(dx, 0, 0); return s > 0 ? q : q.flip(); }, J = (x, y, z) => { const k = ss(158, 144, y), d = ss(-14, -58, z); return k < 1 ? ["arm" + n, "fore" + n, k] : ["fore" + n, "slv" + n, d]; };
  M.part("sleeveup" + s, f(uni(8, ell(45, 189, -3, 20, 19, 22), tube([[48, 186, -3], [56, 164, -3], [61, 148, -4]], [19, 20, 21]))), (x, y, z) => (y > 168 ? ["chest", "arm" + n, ss(30 + dx, 52 + dx, s * x)] : ["arm" + n, "fore" + n, ss(158, 142, y)]), m.cloth, { res: 2.3 });
  const out = loft([[100, 23, 24, 70, 71, -6, 2.2], [112, 23, 23, 62, 70, -6, 2.2], [128, 22, 22, 46, 66, -5, 2.1], [144, 21, 21, 28, 62, -4], [158, 18, 18, 20, 59, -3]], 5), ins = loft([[90, 19.5, 20.5, 66, 71, -6, 2.2], [112, 19.5, 19.5, 58, 70, -6, 2.2], [128, 18, 18, 40, 66, -5, 2.1], [140, 14, 14, 20, 63, -4]], 4), hem = sol((x, y, z) => 103 + max(0, -z - 6) * -0.16 - y), slv = out.cut(ins, 1).and(hem, 1.5);
  M.part("sleeve" + s, f(slv), J, m.cloth, { res: 2.1, paint: { name: "sleeve", proj: "cyl", o: [s * (70 + dx), 0, -22], R: 34, k: 3.2 } }); M.part("cuff" + s, f(out.fat(1.4).cut(ins.fat(-1.2)).and(hem.fat(1.5)).and(sol((x, y, z) => y - 111 + max(0, -z - 6) * 0.16), 0.5)), J, m.cuff, { res: 1.9 });
  M.part("wrist" + s, f(tube([[66, 128, -2], [69, 106, 0]], [9.5, 9.5])), "fore" + n, m.wrist, { res: 2 });
  const h = fingers({ s: 1.3, grip: 1, claw: 5, f: -1 }), g = (L) => L.map((q) => f(q.at(69, 109, 0, 0, PI / 2, 0))); M.part("hand" + s, g(h.hand), "hand" + n, m.skin, { res: 1.9 }); M.part("nail" + s, g(h.nail), "hand" + n, m.nail, { res: 1.1 });
}
// 表面にはりつく帯。体の皮をひと回り太らせ、線にそった幅だけ残す。P: [x, y] の線、w: 半分の幅
export const strip = (body, P, w, t = 2.6, back = 0) => { const L = P.slice(1).map((b, i) => [P[i], b]); return body.fat(t).hollow(t + 2).and(new Sol((x, y, z) => { let d = 1e9; for (const [a, b] of L) { const ex = b[0] - a[0], ey = b[1] - a[1], h = cl(((x - a[0]) * ex + (y - a[1]) * ey) / (ex * ex + ey * ey)); d = min(d, hypot(x - a[0] - ex * h, y - a[1] - ey * h)); } return max(d - w, back ? z + 4 : -z - 4); }, ALL), 1.5); };

export default (M) => {
  const WA = wing({ s: 1 }), WB = wing({ s: -1 });
  M.bone("root", [0, 104, 0]).bone("chest", [0, 122, 0], "root").bone("neck", [0, 200, -2], "chest").bone("head", [0, 214, 0], "neck").bone("jaw", [0, 225, 4], "head");
  for (const [n, s, W] of [["A", 1, WA], ["B", -1, WB]]) M.bone("arm" + n, [s * 46, 190, -2], "chest").bone("fore" + n, [s * 60, 150, -3], "arm" + n).bone("hand" + n, [s * 69, 108, 0], "fore" + n).bone(n === "A" ? "fan" : "staff", [s * 57, 85, 0], "hand" + n).bone("slv" + n, [s * 64, 140, -10], "fore" + n, [s * 72, 118, -70, 90, 26]).bone("wing" + n, [s * 24, 194, -26], "chest").bone("tip" + n, W.wrist, "wing" + n, [...W.tip, 240, 20]).bone("leg" + n, [s * 24, 112, 0], "root");
  M.bone("mane", [0, 236, -20], "head", [0, 210, -80, 90, 30]).bone("cord", [6, 112, 34], "root", [6, 60, 44, 60, 50]);
  /* 頭。目のくぼみ、まゆの出っぱり */
  const skull = loft([[200, 22, 22, 24, 0, 0], [214, 30, 28, 32], [232, 37, 31, 38], [250, 39, 32, 40], [268, 38, 31, 40], [282, 31, 27, 35], [293, 21, 19, 25], [299, 9, 9, 11]], 8);
  const sock = ell(28, 253, 25, 16, 11, 12).mir(), ridge = tube([[6, 270, 31], [24, 274, 27], [42, 269, 6]], [5.5, 5.5, 3], { q: 0 }).mir(2), head = skull.add(5, ridge).cut(sock, 4).add(5, ell(27, 236, 18, 12, 9, 12).mir());
  M.part("head", head, "head", "navy", { res: 1.9 });
  /* くちばし。上は頭の中から太く出て、峰がまるく下りて鉤になる */
  const F = (q) => q.at(0, 223, 0, PI / 2, 0, 0); // 高さ方向 → 手前
  const upper = F(loft([[2, 25, 4, 40], [16, 26, 4, 43], [32, 23.5, 3, 45], [54, 18.5, 2.5, 43.5], [74, 13.5, 2.5, 36], [90, 9.5, 3.5, 25, 0, 1], [101, 6.5, 5, 14, 0, 4]], 6));
  const hook = tube([[0, 246, 76], [0, 239, 94], [0, 222, 105], [0, 196, 104]], [11, 11.5, 8.5, 1.1], { n: 14 }), ridgeB = tube([[0, 264, 20], [0, 265, 46], [0, 257, 72], [0, 243, 92]], [8, 6.5, 6, 6]);
  const beak = uni(7, upper, hook, ridgeB).cut(tube([[-40, 214, 30], [40, 214, 30]], [10, 10]), 3).cut(ell(18, 248, 46, 7.5, 3.4, 8).at(0, 0, 0).mir(), 2.5);
  M.part("beak", beak, "head", "beak", { res: 1.7, err: 0.12, paint: { name: "beak", proj: "front", x: [0, 0, -1], both: 1, k: 5 } });
  const lower = F(loft([[2, 23, 20, 1], [18, 23.5, 21, 1], [36, 20.5, 20, 1], [56, 15.5, 17, 1.5], [74, 10, 11, 2], [88, 4.5, 5, 2.5]], 4)).at(0, -2, 0).cut(F(loft([[8, 18, 9, 9], [36, 15.5, 9, 9], [58, 10.5, 7, 9], [78, 4.5, 3, 9]], 2)).at(0, -1, 0), 2);
  M.part("beaklow", lower, "jaw", "beaklow", { res: 1.8 });
  M.part("gape", F(loft([[0, 21, 6, 26], [22, 20, 5, 26], [44, 16, 5, 24], [66, 10, 4, 20]], 3)).at(0, 2.5, 0), "head", "mouth", { res: 2.4 }); M.part("throat", F(loft([[4, 18, 10, 6], [30, 16.5, 10, 3], [58, 10, 8, 2]], 3)).at(0, -4, 0), "jaw", "mouth", { res: 2.4 });
  M.part("tongue", tube([[0, 212, 10], [0, 216, 34], [0, 217, 62]], [11, 10, 1.5], { flat: 0.4, up: [0, 1, 0], n: 10 }), "jaw", "tongue", { res: 1.8 });
  // くちばしのつけ根にかぶさる短い羽
  const R0 = []; for (const s of [-1, 1]) for (const [x, y, z, u, v, w, r] of [[4, 278, 24, 3.5, 269, 54, 4.6], [12, 270, 28, 10, 263, 52, 4.4], [15, 261, 29, 14.5, 254, 47, 4], [18, 247, 28, 18.5, 242, 45, 4], [24, 238, 25, 21.5, 233, 43, 4.6], [30, 230, 20, 24.5, 225, 38, 4.6]]) R0.push(tf([s * x, y, z], [s * u, v, w], r, { bow: [s * 3, 3, 0], up: [s * 0.8, 0.4, 0.5], q: 7 })); M.part("root", R0, "head", "navy");
  M.part("mark", both(tube([[17, 242, 32], [25, 239, 30], [36, 242, 20], [42, 250, 6]], [0.6, 2.1, 2.1, 0.5], { q: 7 }), tube([[34, 229, 21], [40, 233, 4]], [2.2, 0.5], { q: 7 }), tube([[32, 220, 19], [38, 224, 3]], [2.2, 0.5], { q: 7 })), "head", "teal", { line: 0.5 });
  for (const s of [1, -1]) M.part("eye" + s, ell(s * 23.5, 254, 17, 15, 12, 11.5), "head", "dark", { res: 1.3, err: 0.1, line: 0.5, paint: { name: "eye" + (s > 0 ? "A" : "B"), proj: "front", o: [s * 29, 254, 25], x: [cos(0.56), 0, -s * sin(0.56)], k: 9 } });
  M.part("brow", both(tf([8, 260, 41], [61, 281, -8], 7.2, { bow: [3, 0, 10], up: [0.35, 0.9, 0.5], flat: 0.55, n: 8 }), tf([12, 268, 38], [55, 299, 4], 6.4, { bow: [3, -1, 7], up: [0.3, 0.8, 0.6], flat: 0.55 }), tf([28, 270, 30], [65, 268, -18], 5.6, { bow: [5, 2, 6], up: [0.6, 0.7, 0.4], flat: 0.55 })), "head", "fur");
  /* 白いたてがみ。後ろへ流れる */
  const H = [], N0 = []; for (const [y, r0, L, dy, a0, n, w] of [[290, 22, 42, 22, 0.95, 4, 10.5], [277, 31, 50, 8, 1.2, 4, 12], [261, 35, 56, -6, 1.3, 4, 13], [244, 35, 56, -20, 1.34, 4, 13], [227, 32, 56, -34, 1.3, 4, 13]]) for (let i = 0; i < n * 2; i++) { const s = i % 2 ? 1 : -1, j = i >> 1, a = s * mix(a0, PI * 0.98, j / (n - 0.6)), c = [sin(a), cos(a)], l = L * (1 + 0.1 * sin(i * 3 + y)); H.push(tf([c[0] * r0 * 0.92, y, c[1] * r0 - 4], [c[0] * (r0 + l * 0.72), y + dy, c[1] * (r0 + l * 0.72) - 4 - l * 0.42], w, { bow: [c[0] * 5, 5, c[1] * 5], up: [c[0], 0.3, c[1]] })); }
  M.part("mane", H, (x, y, z) => ["head", "mane", ss(0, -60, z) * 0.9], "fur");
  /* 首まわりの羽。前は胸へ下がる */
  for (const [y, r0, n, L, w, ph] of [[207, 30, 13, 40, 11.5, 0], [218, 27, 12, 34, 11, 0.5]]) for (let i = 0; i < n; i++) { const a = ((i + ph) / n) * PI * 2, c = [sin(a), cos(a)], f = ss(-0.2, 1, c[1]); N0.push(tf([c[0] * r0 * 0.8, y, c[1] * r0 * 0.7], [c[0] * (r0 + 20 - f * 8), y - L * (0.8 + f * 0.24), c[1] * (r0 + 16) + 1], w, { bow: [c[0] * 9, 6, c[1] * 9], up: [c[0], 0.35, c[1]] })); }
  M.part("neck", tube([[0, 184, -4], [0, 222, -2]], [27, 24]), ["chest", "neck", [0, 200, 0], [0, 1, 0], 20], "navy", { res: 2.6 }); M.part("ruff", N0, ["chest", "neck", [0, 188, 0], [0, 1, 0], 40], "fur");
  /* 頭襟。六角の黒い小冠 */
  const T0 = tokin([0, 295, 13], 1.12); M.part("tokin", T0.cap, "head", "black", { res: 1.5 }); M.part("tokinline", [...T0.edge, T0.gem], "head", "gold", { line: 0.5 });
  M.part("tokincord", both(tube([[8, 296, 30], [22, 291, 23], [34, 278, 4], [35, 262, -12]], [3, 3.4, 3.4, 2.4], { q: 8 })), "head", "orange");
  /* 胴。白い鈴懸 */
  const body = loft([[104, 41, 29, 27], [124, 40, 30, 28], [150, 45, 32, 32], [174, 50, 32, 35, 0, -1, 2.2], [192, 47, 28, 33, 0, -3, 2.2], [206, 31, 22, 26, 0, -4], [216, 20, 17, 18, 0, -3]], 7), torso = body.bump((x, y, z) => 1.1 * sin(x * 0.24 + (y - 120) * 0.05 * sign(x)) * ss(190, 130, y), 3);
  M.part("torso", torso, ["root", "chest", [0, 122, 0], [0, 1, 0], 30], "cloth", { res: 2.3, paint: { name: "torso", proj: "cyl", o: [0, 0, 0], R: 40, k: 2.4 } }); const TC = ["root", "chest", [0, 122, 0], [0, 1, 0], 30];
  M.part("collarT", uni(0, strip(body, [[-34, 212], [2, 146]], 9, 3), strip(body, [[34, 212], [-2, 146]], 9, 3)), TC, "teal", { res: 2 }); M.part("collarN", uni(0, strip(body, [[-23, 214], [1, 160]], 6, 5), strip(body, [[23, 214], [-1, 160]], 6, 5)), TC, "navy", { res: 2 });
  // 結袈裟と梵天
  M.part("kesa", uni(0, strip(body, [[-37, 214], [-30, 180], [-11, 120]], 8.5, 6), strip(body, [[37, 214], [30, 180], [11, 120]], 8.5, 6), strip(body, [[-30, 214], [0, 150], [0, 120]], 8, 6, 1), strip(body, [[30, 214], [0, 150]], 8, 6, 1)), TC, "kesa", { res: 1.9 });
  M.part("bonten", [bon(-28, 172, 40, 10), bon(28, 172, 40, 10), bon(-17, 140, 40, 10), bon(17, 140, 40, 10), bon(0, 150, -42, 10)], TC, "orange");
  M.part("obi", loft([[102, 45, 34, 32], [116, 43.5, 33.5, 31.5], [131, 44.5, 35, 33]], 4), "root", "obi", { res: 2.2 }); const hoop = (y, a, b) => tube(seq(25).map((i) => { const t = (i / 24) * PI * 2; return [sin(t) * a, y, cos(t) * b + 1]; }), 2, { q: 6, n: 40 }); M.part("obiline", [hoop(124, 44.6, 33.8), hoop(109, 44.8, 33.6)], "root", "teal", { line: 0.5 });
  M.part("buckle", box(0, 116.5, 37, 13, 13, 4, 2.5).cut(box(0, 116.5, 42, 7.5, 7.5, 3, 1), 0.5), "root", "gold", { res: 1.4 }); M.part("cord", [tube([[-3, 106, 38], [-6, 82, 48], [-10, 56, 47]], [4, 4.2, 3.4], { q: 9 }), tube([[4, 106, 38], [6, 86, 49], [3, 48, 52]], [4, 4.2, 3.4], { q: 9 }), ell(-10, 53, 47, 5, 6, 5), ell(3, 45, 52, 5, 6, 5)], ["root", "cord", [0, 98, 40], [0, -1, 0], 20], "orange");
  /* 裁着袴、脚絆、下駄 */
  for (const s of [1, -1]) legSet(M, s, { hakama: "hakama", wood: "wood", tabi: "cloth", strap: "orange", kyahan: 1 });
  for (const s of [1, -1]) armSet(M, s, { cloth: "cloth", cuff: "teal", skin: "skin", wrist: "navy", nail: "gold" });
  /* 羽団扇(手前)と錫杖(奥)。にぎった手の中を z 向きに通る */
  const K = (s) => (q) => (Array.isArray(q) ? q.map(K(s)) : q.at(s * 57, 85, 0, PI / 2, 0, 0)), U = uchiwa(), Z = shaku({ up: 168, dn: 96, k: 1.05 });
  M.part("fan", K(1)(U.feather), "fan", "white", { paint: { name: "fan", proj: "front", o: [57, 85, 0], x: [1, 0, 0], y: [0, 0, 1], both: 1, k: 3.4 } }); M.part("fantie", K(1)(U.tie), "fan", "gold", { res: 1.5 }); M.part("fanstick", K(1)(U.stick), "fan", "wood", { res: 1.8 });
  M.part("rod", K(-1)(Z.rod), "staff", "wood"); M.part("loop", K(-1)(Z.loop), "staff", "gold"); M.part("rings", K(-1)(Z.small), "staff", "goldl"); M.part("rodend", K(-1)(Z.tail), "staff", "gold");
  /* 翼 */
  wingPart(M, "wa", WA, "wingA", "tipA", ["feather", "featherT", "feather", "featherT", "featherD", "gold"]); wingPart(M, "wb", WB, "wingB", "tipB", ["feather", "featherT", "feather", "featherT", "featherD", "gold"]);
};
