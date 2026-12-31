// 百目。腕は横に広げた形で彫る(袖が腕からまっすぐ下がる)。光背の目玉は1つずつ回る
import { Sol, uni, both, ell, box, tube, tuft, loft, slab, lathe, ring, plane, ss, mix } from "./kit.mjs";
const { sin, cos, atan2, asin, hypot, PI, abs, max } = Math, ALL = [-900, -900, -900, 900, 900, 900], cutf = (f) => new Sol(f, ALL);
const hit = (s, x, y, z = 90, w = -1) => { for (let i = 0; i < 400; i++) { const d = s.f(x, y, z); if (d < 0.05) return z; z += w * max(0.2, d * 0.35); if (abs(z) > 140) return 0; } return z; };
// 面の上の点と、そこの向き。w: -1 前から 1 後ろから
const on = (s, x, y, w = -1, lift = 0) => { const z = hit(s, x, y, -w * 130, w), e = 1.5, g = [s.f(x + e, y, z) - s.f(x - e, y, z), s.f(x, y + e, z) - s.f(x, y - e, z), s.f(x, y, z + e) - s.f(x, y, z - e)], l = hypot(...g) || 1, n = g.map((v) => v / l); return { p: [x + n[0] * lift, y + n[1] * lift, z + n[2] * lift], rx: -asin(n[1]), ry: atan2(n[0], n[2]) }; };
const axes = (rx, ry, rz, s) => { const [cx, sx, cy, sy, cz, sz] = [cos(rx), sin(rx), cos(ry), sin(ry), cos(rz), sin(rz)]; return { x: [(cy * cz + sy * sx * sz) / s, (cx * sz) / s, (-sy * cz + cy * sx * sz) / s], y: [(-cy * sz + sy * sx * cz) / s, (cx * cz) / s, (sy * sz + cy * sx * cz) / s] }; };
// 細く長い指。手首が (0,0,0)、指先は下、甲は z プラス、親指は x プラス
function te(g, claw, spread, f = 1) {
  const L = [], N = []; [[-7.4, -13, 0.84, 3.7], [-2.6, -15, 1, 4], [2.6, -15, 1.04, 4], [7.4, -13.4, 0.94, 3.9]].forEach(([x, y, k, r], i) => { const sx = (i - 1.5) * spread; let p = [x, y, 0], a = -0.1; const P = [p]; for (const [l, b] of [[15 * k, 0.1 + g * 0.5], [12 * k, 0.12 + g * 0.7], [9 * k, 0.1 + g * 0.5]]) { a += b; p = [p[0] + sin(sx) * l, p[1] - cos(a) * l, p[2] - sin(a) * l]; P.push(p); } L.push(tube(P, [r, r * 0.84, r * 0.86, r * 0.62], { n: 9 })); const d = [sin(sx), -cos(a + 0.1), -sin(a + 0.1)]; N.push(tube([p.map((v, j) => v - d[j] * 3.5), p.map((v, j) => v + d[j] * claw * 0.5), p.map((v, j) => v + d[j] * claw - (j === 2 ? claw * 0.16 : 0))], [r * 0.6, r * 0.62, 0.25], { n: 6 })); });
  const T = [[5, -3, -1], [12, -9, -3], [19, -17, -5 - g * 6], [23, -25, -7 - g * 9]]; L.push(tube(T, [4.6, 4.4, 3.6, 2.5], { n: 9 })); N.push(tube([T[3].map((v, j) => mix(v, T[2][j], 0.3)), [T[3][0] + 2, T[3][1] - claw * 0.5, T[3][2] - 2], [T[3][0] + 3, T[3][1] - claw, T[3][2] - 4]], [2.4, 2.4, 0.25], { n: 6 }));
  const palm = uni(4, tube([[-4.6, -2, 0], [-5, -13, 0]], [5, 5.4]), tube([[0, 2, 0], [0, -14, 0]], [5.4, 5.8]), tube([[4.4, -2, 0], [5, -13, 0]], [5, 5.6])), m = (q) => (f < 0 ? q.flip() : q); return { hand: m(uni(1.6, palm, ...L)), nail: N.map(m) };
}
export const KW = Array.from({ length: 9 }, (_, i) => 3.5 - i * 0.4825); // 光背の目の角度(上が PI/2)
export default (M) => {
  const HC = [0, 250, -76];
  M.bone("root", [0, 116, 0]).bone("chest", [0, 136, 0], "root").bone("neck", [0, 204, -4], "chest").bone("head", [0, 218, 0], "neck").bone("jaw", [0, 236, 6], "head").bone("maw", [0, 236, 6], "head").bone("mana", [0, 267, 32], "head").bone("ake", [0, 267, 40], "head").bone("toji", [0, 267, 40], "head")
    .bone("armA", [36, 193, -2], "chest").bone("foreA", [86, 191, -2], "armA").bone("handA", [128, 190, 0], "foreA").bone("sodeA", [66, 186, -2], "armA", [80, 70, -2, 110, 16])
    .bone("armB", [-36, 193, -2], "chest").bone("foreB", [-86, 191, -2], "armB").bone("handB", [-128, 190, 0], "foreB").bone("sodeB", [-66, 186, -2], "armB", [-80, 70, -2, 110, 16])
    .bone("kami", [0, 262, -30], "head", [-14, 160, -48, 120, 40]).bone("kami2", [-14, 160, -48], "kami", [-44, 50, -56, 80, 60]).bone("susoL", [-20, 104, 0], "root", [-84, 6, 14, 110, 26]).bone("susoR", [20, 104, 0], "root", [84, 6, 14, 110, 26]).bone("himo", [-26, 132, 24], "root", [-84, 60, 62, 60, 50])
    .bone("fusaL", [-45, 292, 10], "head", [-47, 238, 12, 160, 40]).bone("fusaR", [45, 292, 10], "head", [47, 238, 12, 160, 40]).bone("kou", HC, "chest");
  KW.forEach((a, i) => M.bone("k" + i, [cos(a) * 101, HC[1] + sin(a) * 101, HC[2] + 6], "kou"));

  /* 目。レンズの形に、本物の目の絵を貼る。どれも同じ絵を使い回す */
  const RL = [0.5, 8, 13.5, 16.4, 16.6, 14, 8.4, 0.5], lens = (fl = 0.44) => tube([[-24, -2.4, -1], [-9, 0.4, 0], [8, 1.6, 0], [26, 3.8, -1]], RL, { flat: fl, up: [0, 0, 1], n: 12, q: 14 });
  let nE = 0; const me = (bone, { p, rx, ry }, s, rz = 0, c = 0, fl = 0.44) => { s /= 20; M.part("me" + nE++, [lens(fl).at(...p, rx, ry, rz, s)], bone, "lid", { line: 0.8, flatao: 1, paint: { name: c ? "meR" : "meG", proj: "front", k: 8, o: p, ...axes(rx, ry, rz, s) } }); };

  /* 顔。布の下に白いあごと紅い口 */
  const skull = loft([[213, 6, 9, 9, 0, 22], [218, 11.5, 16, 17, 0, 17], [226, 17.8, 26, 26, 0, 9], [237, 24, 33, 33, 0, 2], [249, 29, 35.5, 37], [262, 31, 36, 39], [276, 31, 37, 40], [290, 28, 33, 37], [303, 18, 21, 26], [310, 7, 8, 11]], 5).add(6, ell(16, 249, 24, 9.5, 7, 8).mir(), ell(0, 218, 32, 7, 5, 6)), soft = [0, 256, -10, 44, 62, 50, 0.86];
  const nose = uni(3, ell(0, 246, 43, 4.4, 3.8, 5), ell(4, 245, 40, 3, 2.6, 3.8).mir()), base = skull.add(3, nose), lips = uni(1.2, tube([[-10, 232.4, 32.4], [-3.4, 233, 37.8], [0, 232.2, 38.4], [3.4, 233, 37.8], [10, 232.4, 32.4]], [0.6, 1.8, 1.5, 1.8, 0.6]), tube([[-8, 230.6, 33.4], [0, 228.4, 37.8], [8, 230.6, 33.4]], [0.6, 2.3, 0.6]));
  const below = cutf((x, y) => y - 240), above = cutf((x, y) => 239 - y), FP = { name: "face", proj: "front", k: 7 };
  M.part("face", skull.and(above), "head", "skin", { res: 2.4, soft }); M.part("chin", base.and(below), "jaw", "skin", { res: 1.4, err: 0.08, fine: 1, soft, paint: FP }); M.part("lips", lips, "jaw", "lip", { res: 0.9, err: 0.06, line: 0.2, soft });
  // ひらいた口。中にも目がある
  const wide = base.warp((x, y, z) => (y < 240 ? [x * mix(1, 0.9, ss(240, 226, y)), 240 - (240 - y) * 0.72, z * 0.98] : [x, y, z]), 16), kuchi = slab([[-19, 238], [-9, 239.6], [0, 238.4], [9, 239.6], [19, 238], [17.6, 227], [12, 216.4], [5, 211.4], [-5, 211.4], [-12, 216.4], [-17.6, 227]], 40, 0.5).at(0, 0, 46);
  M.part("chinO", wide.and(below).cut(kuchi, 1), "maw", "skin", { res: 1.4, err: 0.08, fine: 1, soft, air: 1, paint: { name: "chinO", proj: "front", k: 5 } }); M.part("gum", wide.fat(-6).and(below), "maw", "mouth", { res: 2.2, air: 1 });
  const TT = []; for (const [x, l, r] of [[0, 6, 2.8], [5.4, 7.4, 2.9], [10.6, 9.6, 3], [15, 6, 2.4]]) for (const s of x ? [1, -1] : [1]) TT.push(tube([[s * x, 239.6, hit(wide, x, 238) - 1.6], [s * x * 0.96, 238 - l, hit(wide, x, 238 - l) + 0.4]], [r, 0.2], { flat: 0.6 })); M.part("teeth", TT, "maw", "bone", { line: 0.5, air: 1 });
  { const s = 0.62, p = [0, 223, hit(wide, 0, 223) + 1.6], A = axes(-0.1, 0, 0, s); M.part("meK", [lens(0.6).at(...p, -0.1, 0, 0, s)], "maw", "lid", { line: 0.8, air: 1, paint: { name: "meR", proj: "front", k: 8, o: p, ...A } }); }
  M.part("ear", tube([[29, 254, -2], [33, 262, -5], [34, 270, -9]], [5, 5.6, 1], { flat: 0.5, up: [1, 0, 0.4] }).mir(), "head", "skin", { res: 2 });
  // 顔をかくす布。目の所がふくらむ
  const sheet = loft([[232, 38, 47, 30, 0, 3], [244, 37, 46, 32], [262, 36.5, 45.6, 34], [282, 37, 45, 36], [300, 36, 42, 36]], 1).bump((x, y, z) => 1.6 * cos(x * 0.33 + 0.5) * ss(262, 236, y), 3), veil = sheet.hollow(3).and(cutf((x, y, z) => (238.6 + 2.6 * cos(x * 0.29 + 0.6) - y) * 0.9), 1).and(cutf((x, y, z) => 4 - z), 1).cut(ell(0, 267, 46, 23, 13, 14), 1);
  M.part("veil", veil, "head", "cloth", { res: 1.9, err: 0.14, fine: 1, paint: { name: "veil", proj: "front", k: 7 } });
  { const W = []; for (let i = 0; i <= 16; i++) { const a = mix(-1.45, 1.45, i / 16), x = 37 * sin(a), y = 239 + 2.6 * cos(x * 0.29 + 0.6); W.push([x, y, 3 + 43.4 * cos(a) + 0.4 + 1.2 * cos(x * 0.33 + 0.5)]); } M.part("suso0", [tube(W, [1.9, 1.9], { n: 32, q: 7 })], "head", "cloth", { line: 0.8 }); }
  const LA = []; for (const [a, l] of [[-2.86, 8], [-2.42, 10], [-2.0, 13], [-1.57, 15], [-1.14, 13], [-0.72, 10], [-0.28, 8], [2.6, 8], [2.1, 9], [1.57, 10], [1.04, 9], [0.54, 8]]) { const q = (k) => { const x = cos(a) * (27 + l * k), y = 267 - sin(a) * (16 + l * k); return [x, y, hit(sheet, x, y) + 0.5]; }; LA.push(tube([q(0), q(0.5), q(1)], [2.1, 1.7, 0.3], { n: 4, q: 7 })); }
  M.part("kin", LA, "head", "gold", { line: 0.45 });
  // 大きな一つ目。まぶたの奥で玉が動く
  const EK = 0.86, E = (q) => q.at(0, 267 * (1 - EK), 46 * (1 - EK) + 1.6, 0, 0, 0, EK), EO = [0, 267, 28 * EK + 46 * (1 - EK) + 1.6];
  M.part("mana", E(ell(0, 267, 28, 25, 19, 21)), "mana", "white", { res: 1.4, err: 0.06, fine: 1, line: 0.3, flatao: 1, paint: { name: "mana", proj: "front", k: 10, o: EO, ...axes(0, 0, 0, EK) } });
  M.part("fuchi", [tube([[-33, 263.5, 34], [-10, 266, 37], [10, 268, 37], [34, 271.5, 33]], RL.map((v) => v * 1.28), { flat: 0.3, up: [0, 0, 1], n: 12, q: 16 })].map(E), "head", "lid", { line: 0.6 });
  M.part("mabuta", [tube([[-33, 262, 38], [-21, 274.6, 44], [-4, 282.6, 47], [12, 282, 46.6], [25, 275.4, 43.6], [37, 273, 37]], [0.6, 2.4, 3.3, 3.3, 2.6, 0.6], { n: 18, q: 10 }), tube([[-33, 262, 38], [-19, 254, 43.6], [-2, 250.4, 46.4], [14, 252.6, 45.6], [26, 261, 42.6], [37, 273, 37]], [0.6, 1.9, 2.4, 2.4, 1.9, 0.6], { n: 18, q: 10 })].map(E), "ake", "lid", { line: 0.9 });
  M.part("matsuge", [[-19, 277, -26, 288], [-8, 283, -11, 296], [6, 285, 8, 298], [19, 281, 26, 291]].map(([a, b, c, d]) => tube([[a, b, 47], [mix(a, c, 0.5), mix(b, d, 0.5), 51], [c, d, 52]], [2.3, 1.7, 0.2], { n: 4, q: 6 })).map(E), "ake", "black", { line: 0.5 });
  { const p = [0, 267, 45], s = 1.26; M.part("toji", [lens(0.3).at(...p, 0, 0, 0, s)], "toji", "lid", { air: 1, paint: { name: "tojiru", proj: "front", k: 6, o: p, ...axes(0, 0, 0, s) } }); }

  /* 金の冠。まんなかの高い山、反った角、玉 */
  const obiK = loft([[289, 40.5, 46.5, 40], [306, 41.5, 45.5, 41]], 1.5), wak = (y, r, fl, d) => tube(Array.from({ length: 33 }, (_, i) => { const a = (i / 32) * 2 * PI + PI, c = cos(a); return [sin(a) * (39.5 + d), y, c * ((c > 0 ? 44.5 : 39.5) + d)]; }), [r, r], { flat: fl, up: [0, 1, 0], n: 44, q: 8 }); M.part("kan", [wak(297.5, 2.4, 3.2, 0), wak(291, 2.1, 1, 1.4), wak(304.6, 2.1, 1, 1.4)], "head", "gold", { line: 0.8 });
  const peak = tube([[0, 296, 40], [0, 318, 41], [0, 338, 38], [0, 366, 32]], [23, 17.5, 8.6, 0.3], { flat: 0.34, up: [0, 0, 1], n: 14, q: 14 }), kado = tube([[27, 300, 34], [33, 314, 35], [42, 328, 32], [57, 341, 26]], [10, 9.4, 6.4, 0.3], { flat: 0.45, up: [0.5, 0, 1], n: 14 }), kado2 = tube([[42, 300, 0], [47, 313, -2], [56, 325, -6], [70, 334, -12]], [9, 8, 5, 0.3], { flat: 0.45, up: [1, 0, 0.3], n: 12 }), kado3 = tube([[22, 302, -36], [25, 316, -40], [30, 334, -46]], [9, 7, 0.3], { flat: 0.45, up: [0.3, 0, -1], n: 10 });
  M.part("yama", [peak, ...both(kado, kado2, kado3)], "head", "gold", { paint: { name: "yama", proj: "front", both: 1, k: 4 } }); me("head", { p: [0, 315, 47], rx: -0.04, ry: 0 }, 12.6, 0, 1, 0.5);
  const TM = []; for (const x of [9, 21, 32]) TM.push(...both(ell(x, 298, hit(obiK, x, 298) + 0.6, 3.1))); M.part("tama", TM, "head", "red", { res: 1, line: 0.6 });
  for (const [n, s] of [["fusaL", -1], ["fusaR", 1]]) { M.part(n + "r", [tube([[s * 43, 294, 14], [s * 45, 270, 16], [s * 45, 246, 16]], [1.7, 1.7, 1.7], { n: 6, q: 7 }), ell(s * 45, 241, 16, 4.4)], n, s < 0 ? "red" : "gold", { res: 1.2, line: 0.7 }); M.part(n + "g", [tube([[s * 45, 294, 4], [s * 48, 276, 5], [s * 48.4, 259, 5]], [1.7, 1.7, 1.7], { n: 6, q: 7 }), ell(s * 48.4, 254, 5, 4.4)], n, s < 0 ? "gold" : "red", { res: 1.2, line: 0.7 }); }

  /* 髪。顔の横にまっすぐ、後ろは裾まで */
  const cap = ell(0, 272, -8, 42, 43, 45).cut(ell(0, 246, 54, 33, 60, 50), 3), H = [], L = (s, P, r, up) => H.push(tube(P.map(([x, y, z]) => [s * x, y, z]), r, { flat: 0.42, up: up || [s * 0.8, 0.4, 0.5], n: 14 }));
  for (const s of [1, -1]) { L(s, [[2, 313, -2], [20, 311, 12], [38, 292, 18], [43.6, 262, 14], [44, 230, 14], [49, 198, 20]], [4, 13, 14, 12, 10, 0.4]); L(s, [[2, 314, -14], [22, 311, -6], [41, 288, 0], [46, 254, -4], [48, 216, -4], [57, 182, 4]], [4, 14, 16, 15, 12, 0.4]); }
  M.part("bangs", [cap, ...H], "head", "hair", { res: 2.3 });
  const B = [], B2 = []; [[-1.5, -96, 92, 12], [-1.1, -92, 60, 14], [-0.66, -70, 40, 15], [-0.24, -40, 30, 16], [0.2, -6, 28, 16], [0.62, 26, 34, 15], [1.05, 52, 50, 14], [1.45, 66, 84, 12]].forEach(([a, x, y, w], i) => { const X = sin(a), Z = -cos(a); (i % 2 ? B : B2).push(tube([[X * 20, 302, Z * 20 - 8], [X * 43, 268, Z * 40 - 8], [X * 46 + x * 0.12, 214, Z * 36 - 18], [mix(X * 48, x, 0.62), 136, Z * 26 - 32], [x, y, Z * 14 - 46]], [6, w + 4, w + 4, w + 1, 0.4], { flat: 0.42, up: [X * 0.6, 0.1, Z], n: 20 })); });
  const hb = (x, y) => (y > 208 ? ["head", "kami", ss(276, 214, y)] : ["kami", "kami2", ss(204, 130, y)]); M.part("back", [...B, ell(0, 250, -20, 42, 50, 28)], hb, "hair", { res: 2.8 }); M.part("back2", B2, hb, "hair2", { res: 2.8 });
  me("kami", { p: [-60, 178, -20], rx: 0, ry: -0.3 }, 11, 1.1, 0, 0.5); me("kami2", { p: [-82, 120, -31], rx: 0, ry: -0.3 }, 11, 0.9, 1, 0.5);

  /* 目玉の光背 */
  const at = (q) => q.at(...HC, PI / 2), maru = (R, w, z, q) => tube(Array.from({ length: 41 }, (_, i) => [sin((i / 40) * 2 * PI) * R, HC[1] + cos((i / 40) * 2 * PI) * R, HC[2] + z]), [w, w], { flat: 0.8, up: [0, 0, 1], n: 56, q }); M.part("wa", [maru(91.5, 8, 0, 11), maru(91.5, 3, 6.4, 7), maru(79, 2.6, 0, 7)], "kou", "gold", { res: 2.4, line: 0.9 });
  M.part("ban", at(lathe([[0, -1.4], [78, -1.4], [78, 1.4], [0, 1.4]])), "kou", "ban", { res: 3, paint: { name: "ban", proj: "front", both: 1, k: 2.4, o: HC } });
  const TG = []; KW.forEach((a, i) => { for (const [b, l, w] of [[a - 0.241, 130, 8], [a, 148, 6.6]]) if (i < 8 || b === a) { const p = (r, z = 0) => [cos(b) * r, HC[1] + sin(b) * r, HC[2] + z]; TG.push(tube([p(90), p(mix(96, l, 0.45)), p(l)], [w, w * 0.62, 0.3], { n: 5, q: 8 })); } }); M.part("toge", TG, "kou", "gold", { line: 0.9 });
  KW.forEach((a, i) => { const s = (18 + (i % 2) * 3) / 20, p = [cos(a) * 101, HC[1] + sin(a) * 101, HC[2] + 6], rz = a - PI / 2, q = (g) => g.at(...p, 0, 0, rz, s), n = "k" + i;
    M.part("kb" + i, ell(0, 0, 0.6, 15.6, 14.4, 14.4).at(...p, 0, 0, rz, s), n, "white", { res: 1.8, err: 0.12, line: 0.3, flatao: 1, paint: { name: i % 2 ? "tamaR" : "tamaG", proj: "front", k: 7, o: p, ...axes(0, 0, rz, s) } });
    M.part("kl" + i, [lens(0.96).at(0, 0, -4), tube([[-26, -3, 2], [-13, 10.6, 9], [0, 16.4, 10.6], [13, 14, 9.6], [28, 4.6, 2]], [0.6, 2.9, 3.7, 3.1, 0.6], { n: 12, q: 8 }), tube([[-26, -3, 2], [-12, -11.4, 9], [0, -14.8, 10.2], [14, -10.6, 9], [28, 4.6, 2]], [0.6, 2.2, 2.8, 2.3, 0.6], { n: 12, q: 8 })].map(q), "kou", "lid", { line: 0.8 });
    M.part("km" + i, [[-12, 14, -19, 24], [-2, 18.6, -4, 30], [9, 17.6, 14, 28]].map(([a0, b0, c0, d0]) => q(tube([[a0, b0, 10], [c0, d0, 13]], [2.4, 0.2], { n: 3, q: 6 }))), "kou", "black", { line: 0.5 }); });

  /* 上半身。細い首、5枚重ねの襟 */
  const tor = loft([[112, 32, 27, 27], [136, 29, 25, 26], [150, 30, 27, 28], [166, 36, 31, 30], [181, 42, 31, 30], [193, 43, 26, 28], [203, 34, 19, 23, 0, -2], [210, 18, 14, 17, 0, -3]], 5).add(6, ell(13, 173, 18, 15, 13, 12).mir()), V = slab([[-16, 219], [16, 219], [9, 186], [2, 164], [0, 160], [-2, 164], [-9, 186]], 40, 0.4).at(0, 0, 44), CH = ["root", "chest", [0, 136, 0], [0, 1, 0], 24];
  M.part("neck", uni(5, tube([[0, 194, -6], [0, 230, 0]], [11.4, 10.4]), tor.fat(-2.6).and(cutf((x, y) => 156 - y))), ["chest", "neck", [0, 212, 0], [0, 1, 0], 16], "skin", { res: 1.8 });
  M.part("kosode", tor.cut(V, 1).cut(tube([[0, 202, -6], [0, 226, -2]], [16, 17]), 1), CH, "robe", { res: 2.1, paint: { name: "kosode", proj: "front", k: 3 } });
  const eri = (o, w, y0, lift) => { const Q = []; for (const [x, y] of [[13, 200], [10, 188], [6.4, 176], [2.2, 165], [-1.4, y0]]) Q.push([x + o, y, hit(tor, max(0, x + o), y) + lift]); return tube([[2, 218 + o * 0.4, -20 - o * 0.5], [12 + o * 0.5, 215 + o * 0.4, -12], [15 + o, 209, 2], ...Q], [w, w, w, w, w, w * 0.94, w * 0.84, w * 0.7], { flat: 0.34, up: [0.35, 0.2, 1], n: 24, q: 9 }); };
  [["white", 0], ["orange", 4.4], ["gold2", 8.8], ["white", 13.2], ["red", 17.6]].forEach(([m, o], i) => M.part("eri" + i, both(eri(o, 3.1, 157, 0.6 + i * 0.35)), CH, m, { line: 0.7 }));
  const obi = loft([[114, 36, 31, 32], [136, 33, 29.5, 31], [158, 35.5, 34, 33]], 3); M.part("obi", obi, CH, "red", { res: 2, paint: { name: "obi", proj: "cyl", o: [0, 0, 0], R: 33, k: 4.4 } });
  { const p = [0, 135, 31.4]; M.part("obidome", [lens(0.34).at(0, 135, 29.6, 0, 0, 0, 1.12)], CH, "gold", { line: 0.8 }); me("chest", { p, rx: 0, ry: 0 }, 17, 0, 1, 0.5); }
  M.part("himoG", [tube([[-22, 134, 28], [-42, 116, 44], [-66, 90, 58], [-88, 56, 62]], [4.6, 6.4, 7.4, 7], { flat: 0.42, up: [-0.5, 0.6, 0.6], n: 12 })], ["root", "himo", [-24, 130, 26], [-0.5, -0.7, 0.5], 24], "gold2"); M.part("himoR", [tube([[-20, 128, 30], [-36, 108, 48], [-54, 82, 64], [-70, 46, 72]], [4.6, 6.4, 7.6, 7.2], { flat: 0.42, up: [-0.5, 0.6, 0.6], n: 12 })], ["root", "himo", [-24, 130, 26], [-0.5, -0.7, 0.5], 24], "red");

  /* 裾。黒い衣を引き、まんなかに紅の袴。重ねのふちが4色 */
  const sb = (x, y, z) => [x < 0 ? "root" : "root", x < 0 ? "susoL" : "susoR", ss(112, 30, y) * (z > 0 ? 1 : ss(0, 46, abs(x)))], ow = (y) => 9 + (126 - y) * 0.3;
  const sk = loft([[8, 112, 62, 100], [18, 107, 59, 95], [34, 94, 53, 82], [54, 74, 45.5, 64], [80, 54, 39, 48], [108, 39, 32.5, 35], [124, 34, 30, 32]], 4).bump((x, y, z) => 2.4 * cos(atan2(x, z) * 11) * ss(124, 70, y), 4), open = cutf((x, y, z) => (z > 0 ? ow(y) - abs(x) : -9));
  M.part("suso", sk.and(open, 0.8), sb, "robe", { res: 2.7, err: 0.4, paint: { name: "suso", proj: "cyl", o: [0, 0, 0], R: 80, k: 3 } });
  const hk = loft([[1, 62, 56, 60], [30, 50, 47, 46], [70, 38, 37, 36], [112, 30, 28, 28]], 4).bump((x, y, z) => 1.8 * cos(x * 0.42 * (60 / (60 + (112 - y) * 0.4))) * ss(116, 80, y), 3); M.part("hakama", hk, "root", "red", { res: 2.4, paint: { name: "hakama", proj: "front", k: 4 } });
  ["orange", "gold2", "white", "wine"].forEach((m, i) => { const e = [], q = 3.1; for (const y of [120, 100, 78, 54, 30, 10 - i * 2.4]) { const x = ow(y) - 0.6 - (i + 0.35) * 3.9 * ss(130, 96, y); e.push([x, y, hit(sk, x, y) - 1.4 - i * 0.7]); } M.part("tsuma" + i, both(tube(e, [1.6, 2.9, 3, 3, 3, 3], { flat: 0.4, up: [0.2, 0.2, 1], n: 18, q: 8 })), sb, m, { line: 0.6 });
    const R = [], x0 = ow(8) - (i + 0.35) * 3.9, d = 2.4 + i * 2.6; for (let k = 0; k <= 26; k++) { const a = mix(0.42, 2 * PI - 0.42, k / 26), c = cos(a), w = [(112 + d) * sin(a), 9 - i * 2.4, (c > 0 ? 62 + d : 100 + d) * c]; R.push(w); } M.part("fuki" + i, [tube([[x0, 9 - i * 2.4, 56 - i], ...R, [-x0, 9 - i * 2.4, 56 - i]], (t) => 3.2, { flat: 0.8, up: [0, 1, 0], n: 56, q: 7 })], sb, m, { line: 0.6 }); });
  for (const [x, y, s, r, c, w] of [[-62, 40, 15, 0.5, 0, -1], [66, 44, 14, -0.5, 1, -1], [-41, 78, 10.5, 0.7, 1, -1], [44, 82, 9.5, -0.6, 0, -1], [-50, 44, 15, -0.4, 1, 1], [46, 60, 14, 0.4, 0, 1], [4, 30, 17, 0, 0, 1]]) me(x < 0 ? "susoL" : x > 10 ? "susoR" : "root", on(sk, x, y, w, 0.4), s, w > 0 ? -r : r, c);

  /* 腕と大きな袖。袖は腕からまっすぐ下がる */
  const SODE = "M26 -207 C42 -213 72 -207 104 -204 C111 -200 113 -186 114 -168 C118 -130 116 -96 108 -64 C88 -52 62 -56 42 -70 C48 -106 48 -140 44 -160 C38 -168 30 -174 24 -178Z", FC = [[107, 176], [112.6, 150], [114, 122], [112.6, 94], [106, 66], [88, 58], [64, 60], [44, 71]];
  const sodeS0 = uni(9, slab(SODE, 13, 12.4).bump((x, y, z) => 1.8 * cos(x * 0.2 - y * 0.03) * ss(190, 140, y), 3).warp((x, y, z) => [x, y, z + 7 * ss(170, 60, y) * cos((x - 76) * 0.03)], 9), tube([[30, 193, -2], [66, 193, -2]], [17, 13])), sodeS = sodeS0.cut(ell(109, 200, 0, 21, 18, 24), 1.4);
  for (const s of [1, -1]) {
    const f = (q) => (s > 0 ? q : q.flip()), n = s > 0 ? "A" : "B", dz = (y) => -7 * ss(170, 60, y), bk = (x, y) => { x *= s; return y > 176 && x < 56 ? ["chest", "arm" + n, ss(24, 50, x)] : ["arm" + n, "sode" + n, ss(188, 150, y)]; };
    M.part("sode" + n, f(sodeS), bk, "robe", { res: 2.2, paint: { name: "sode", proj: "front", both: 1, x: [s, 0, 0], k: 5 } });
    M.part("ura" + n, f(sodeS0.fat(-0.5).and(ell(109, 200, 0, 23, 20, 26)).cut(ell(109, 200, 0, 20.3, 17.3, 23.3))), ["arm" + n, "arm" + n, [0, 0, 0], [1, 0, 0], 1], "wine", { res: 2, line: 0.4 });
    ["red", "gold2", "white", "wine"].forEach((m, i) => { const o = 1.6 + i * 3.1; M.part("kasane" + n + i, [f(tube(FC.map(([x, y], j) => { const u = j / 7, ax = [1, 1, 1, 1, 0.75, 0.2, -0.1, -0.2][j], ay = [0, 0, 0, -0.1, -0.7, -1, -1, -1][j]; return [x + ax * o, y + ay * o, dz(y)]; }), (t) => 3.1 * ss(0, 0.06, t) * ss(1.02, 0.9, t) + 0.4, { flat: (10.4 - i * 1.7) / 3.1, up: [0, 0, 1], n: 26, q: 10 }))], bk, m, { line: 0.6 }); });
    M.part("ude" + n, f(tube([[50, 192, -2], [86, 191, -2], [108, 190.4, -1], [130, 190, 0]], [8, 8, 7, 5.4], { n: 14, q: 12 })), (x) => (abs(x) < 100 ? ["arm" + n, "fore" + n, ss(76, 96, abs(x))] : ["fore" + n, "hand" + n, ss(122, 134, abs(x))]), "skin", { res: 1.8 });
    const h = te(s > 0 ? 0.08 : 0.3, 13, s > 0 ? 0.2 : 0.13, -1), k = s > 0 ? 1.12 : 1, g = (q) => f(q.at(129, 190, 0, 0, PI, -PI / 2, k)); M.part("te" + n, g(h.hand), "hand" + n, "skin", { res: 1.3 }); M.part("tsume" + n, h.nail.map(g), "hand" + n, "red", { line: 0.7 });
    for (const [x, y, sz, r, c] of s > 0 ? [[72, 136, 18, -0.35, 0], [96, 118, 13.5, 0.3, 1], [74, 88, 16, -0.05, 0]] : [[74, 138, 17, 0.6, 0], [92, 102, 14, 0.3, 1], [62, 92, 13, 0.2, 0]]) for (const w of [-1, 1]) if (w < 0 || sz > 14) me("sode" + n, on(f(sodeS), s * x, y, w, 0.4), sz, r, c);
  }
  { const s = 0.62, p = [141, 190, 6.4]; M.part("meT", [lens(0.4).at(...p, 0, 0, -PI / 2, s)], "handA", "lid", { line: 0.7, paint: { name: "meR", proj: "front", k: 8, o: p, ...axes(0, 0, -PI / 2, s) } }); }
};
