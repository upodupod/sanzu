// 芳一。琵琶は弾く向きで胸の前に置いてある(骨 biwa)。目と口は、閉じた形とひらいた形を入れかえる
import { Sol, uni, both, ell, box, tube, loft, slab, ring, hand, plane, along, ss, mix } from "./kit.mjs";
const { sin, cos, atan2, hypot, PI, abs, max } = Math, ALL = [-900, -900, -900, 900, 900, 900], cutf = (f) => new Sol(f, ALL);
const hit = (s, x, y, z = 90, w = -1) => { for (let i = 0; i < 400; i++) { const d = s.f(x, y, z); if (d < 0.05) return z; z += w * max(0.2, d * 0.35); if (abs(z) > 140) return 0; } return z; };
export const axes = (rx, ry, rz) => { const [cx, sx, cy, sy, cz, sz] = [cos(rx), sin(rx), cos(ry), sin(ry), cos(rz), sin(rz)]; return { x: [cy * cz + sy * sx * sz, cx * sz, -sy * cz + cy * sx * sz], y: [-cy * sz + sy * sx * cz, cx * cz, sy * sz + cy * sx * cz] }; };
export default (M) => {
  const LO = [5, 143, 51], LR = [0.04, -0.13, 1.08], Lt = (q) => q.at(...LO, ...LR), LA = axes(...LR);
  M.bone("root", [0, 118, 0]).bone("chest", [0, 134, 0], "root").bone("neck", [0, 202, -4], "chest").bone("head", [0, 216, 0], "neck").bone("jaw", [0, 236, 6], "head").bone("maw", [0, 236, 6], "head").bone("toji", [0, 254, 30], "head").bone("hiraku", [0, 254, 30], "head").bone("mimi", [-40, 262, -4], "head", [-45, 306, -6, 60, 90])
    .bone("armA", [38, 190, -2], "chest").bone("foreA", [47, 148, -3], "armA").bone("handA", [50, 98, 0], "foreA").bone("bachi", [41, 81, 0], "handA")
    .bone("armB", [-38, 190, -2], "chest").bone("foreB", [-47, 148, -3], "armB").bone("handB", [-50, 98, 0], "foreB").bone("biwa", LO, "chest")
    .bone("legA", [18, 96, 0], "root").bone("legB", [-18, 96, 0], "root").bone("suso", [0, 100, 0], "root", [0, 30, 6, 130, 26]);
  const FP = [[[-14, 186, -30], [-62, 206, -42], [-112, 204, -40], [-164, 214, -30]], [[-14, 178, -31], [-60, 180, -46], [-108, 172, -48], [-158, 176, -36]], [[-12, 168, -31], [-54, 156, -48], [-98, 138, -52], [-144, 134, -40]], [[-10, 158, -31], [-44, 134, -48], [-78, 108, -54], [-116, 94, -44]]];
  FP.forEach((P, i) => { M.bone("fu" + i, P[0], "chest", [...P[1], 60, 60]).bone("fv" + i, P[1], "fu" + i, [...P[3], 34, 130]); });

  /* 頭。長い頭、しずかな眠り目、すっとした鼻 */
  const skull = loft([[212, 5, 8, 8, 0, 21], [218, 12, 17, 16, 0, 16], [227, 19.4, 28, 28, 0, 7], [239, 26, 35, 35, 0, 1], [252, 31, 37, 39], [264, 35.4, 38.4, 42], [278, 38.6, 39.4, 44.5], [292, 37, 37, 42.6], [303, 29, 28.6, 33.6], [310.5, 17, 16.6, 20], [315, 6, 6, 7]], 5);
  const nose = uni(2.4, tube([[0, 264, 36], [0, 254, 39.4], [0, 243.6, 45]], [2.6, 2.8, 3.6]), ell(0, 242.4, 45, 4.2, 3.5, 4.6), ell(4.2, 241.6, 41, 3.1, 2.6, 3.8).mir()), brow = tube([[4, 267, 37], [15, 271.6, 35.5], [28, 269, 25]], [3, 3.6, 2.6]).mir(), face0 = skull.add(6, brow, ell(18.5, 243, 24.5, 10, 7, 8.6).mir(), ell(0, 217, 31, 7.4, 5, 6)).add(3, nose).cut(ell(15, 257, 43.5, 13, 7.6, 8.4).mir(), 5);
  const base = face0.add(3, ell(15, 253.4, 28.6, 10.6, 6.6, 8.4).mir()), lips = uni(1.2, tube([[-9.4, 231, 33.4], [-3.2, 231.8, 37.6], [0, 231.2, 38], [3.2, 231.8, 37.6], [9.4, 231, 33.4]], [0.5, 1.5, 1.4, 1.5, 0.5]), tube([[-7.6, 229.6, 33.8], [0, 227.6, 37.5], [7.6, 229.6, 33.8]], [0.5, 2.1, 0.5]));
  const below = cutf((x, y) => y - 238), above = cutf((x, y) => 236.6 - y), AT = { name: "atama", proj: "cyl", o: [0, 0, 0], R: 38, k: 7.4 }, soft = [0, 256, -8, 46, 62, 52, 0.8];
  M.part("face", base.and(above), "head", "skin", { res: 1.6, err: 0.1, fine: 1, soft, paint: AT }); M.part("chin", base.and(below), "jaw", "skin", { res: 1.5, err: 0.08, fine: 1, soft, paint: AT }); M.part("lips", lips, "jaw", "lip", { res: 0.9, err: 0.06, line: 0.15, soft });
  // 叫ぶ口と、白く光る目
  const wide = base.warp((x, y, z) => (y < 238 ? [x * mix(1, 0.95, ss(238, 222, y)), 238 - (238 - y) * 0.74, z * 0.98] : [x, y, z]), 16), kuchi = slab([[-12, 233], [-8, 238], [0, 239.4], [8, 238], [12, 233], [13.6, 224], [11, 214.6], [5, 209.6], [-5, 209.6], [-11, 214.6], [-13.6, 224]], 40, 0.5).at(0, 0, 47);
  M.part("chinO", wide.and(below).cut(kuchi, 1.4), "maw", "skin", { res: 1.5, err: 0.08, fine: 1, soft, air: 1, paint: { name: "chinO", proj: "front", k: 5 } }); M.part("gum", wide.fat(-6).and(below), "maw", "mouth", { res: 2.2, air: 1 });
  M.part("ha", [tube([[-10, 235, 29], [0, 235.4, 36], [10, 235, 29]], [2.6, 3, 2.6], { n: 8, q: 8 }), tube([[-7.6, 212.6, 29.6], [0, 211.4, 33], [7.6, 212.6, 29.6]], [1.8, 2, 1.8], { n: 8, q: 8 })], "maw", "white", { line: 0.4, air: 1 }); M.part("shita", tube([[0, 219, 16], [0, 219.6, 26], [0, 215, 33]], [7, 7, 4.6], { flat: 0.5, up: [0, 1, 0.3] }), "maw", "lip", { line: 0.4, air: 1 });
  const RL = [0.4, 7, 11, 12, 10.6, 6.2, 0.4], EY = tube([[2.4, 250, 34.5], [15, 253.6, 32.8], [30, 259.6, 23.4]], RL, { flat: 0.4, up: [0.36, 0, 1], n: 12, q: 14 }); M.part("me", both(EY), "hiraku", "shiro", { line: 1.1, air: 1, paint: { name: "me", proj: "front", k: 8 } });
  const mayu = (P, R) => tube(P.map(([x, y]) => [x, y, hit(base, x, y) + 0.4]), R, { flat: 0.4, up: [0.3, 0.1, 1], n: 12, q: 8 }); M.part("mayu", both(mayu([[4.6, 270], [12, 273.6], [21, 273.8], [31, 269.4]], [0.4, 1.35, 1.45, 0.3])), "toji", "black", { line: 0.3, flatao: 1 }); M.part("mayuO", both(mayu([[3.4, 262.6], [11, 268.6], [21, 275], [32, 279]], [1.6, 2.8, 2.4, 0.4])), "hiraku", "black", { line: 0.3, air: 1 });
  const nm = []; for (const [x, y0, y1] of [[8, 246, 226], [13.6, 243, 234], [21, 243, 230]]) { const P = [0, 0.4, 1].map((u) => { const y = mix(y0, y1, u), X = x + u * 0.8; return [X, y, hit(base, X, y) + 0.5]; }); nm.push(tube(P, [1.1, 1.5, 0.3], { n: 6, q: 6 })); } M.part("namida", both(nm), "hiraku", "black", { line: 0.3, air: 1 });
  // 耳。左の耳だけ経がなく、青く燃える
  const ear = uni(2, tube([[0, 13, -1], [3, 15, -4], [5.4, 9, -7], [4.6, 0, -6], [1.6, -8, -2], [0, -12, 1]], [3.6, 4.2, 4, 3.6, 3.8, 3], { n: 20 }), ell(1.4, 3, -3, 3, 11, 5)); M.part("earR", ear.at(37, 254, -1, 0, 0.1, 0.06), "head", "skin", { res: 1.5 }); M.part("earL", ear.flip().at(-37, 254, -1, 0, -0.1, -0.06, 1.12), "head", "ao", { res: 1.4, paint: { name: "ear", proj: "front", x: [0, 0, 1], y: [0, 1, 0], o: [-38, 254, -4], both: 1, k: 6 } });
  M.part("hi", [tube([[-42, 262, -5], [-46, 276, -5], [-42, 290, -6], [-46, 312, -7]], [3, 10.4, 7.4, 0.3], { n: 14, q: 14 })], "mimi", "fire", { line: 0.8, paint: { name: "hi", proj: "cyl", o: [-44, 262, -5], R: 10, k: 5 } });

  /* 上半身。開いた胸もとに経。白と紺の襟。左肩からの袈裟 */
  const tor = loft([[112, 36, 31, 31], [134, 34, 29, 29], [150, 34.6, 30, 30], [168, 39, 31, 31], [184, 43.6, 29, 30], [193, 43, 25, 27], [202, 33, 19, 22, 0, -2], [209, 18, 14, 17, 0, -3]], 5), V = slab([[-15, 220], [15, 220], [9, 188], [2, 166], [0, 162], [-2, 166], [-9, 188]], 40, 0.4).at(0, 0, 44), CH = ["root", "chest", [0, 134, 0], [0, 1, 0], 24];
  M.part("neck", uni(5, tube([[0, 194, -5], [0, 228, 0]], [12, 11]), tor.fat(-2.6).and(cutf((x, y) => 150 - y)), tube([[2, 201, 12], [17, 203, 8]], [2.6, 2.2]).mir()), ["chest", "neck", [0, 210, 0], [0, 1, 0], 16], "skin", { res: 1.8, paint: { name: "neck", proj: "cyl", o: [0, 0, -3], R: 13, k: 5 } });
  M.part("koromo", tor.cut(V, 1).cut(tube([[0, 200, -6], [0, 226, -2]], [16, 17]), 1), CH, "ai", { res: 2.1 });
  const eri = (o, w, y0, lift) => { const Q = []; for (const [x, y] of [[13.4, 199], [10.4, 187], [6.8, 175], [2.6, 164], [-1.4, y0]]) Q.push([x + o, y, hit(tor, max(0, x + o), y) + lift]); return tube([[2, 217 + o * 0.4, -20 - o * 0.4], [12 + o * 0.5, 214 + o * 0.4, -12], [15.4 + o, 208, 2], ...Q], [w, w, w, w, w, w * 0.94, w * 0.84, w * 0.7], { flat: 0.34, up: [0.35, 0.2, 1], n: 24, q: 9 }); };
  M.part("eriW", both(eri(0, 4, 152, 0.8)), CH, "white", { line: 0.8 }); M.part("eriK", both(eri(6.4, 4.6, 148, 1.6)), CH, "kon", { line: 0.8 });
  const kata = cutf((x, y) => (y - 183 + 0.97 * x) * 0.72); M.part("kesa", tor.fat(3).and(kata, 1.6), CH, "kesa", { res: 2.1, paint: { name: "kesa", proj: "front", both: 1, k: 4 } });
  { const x = -24, y = 178, z = hit(tor, x, y) + 5; M.part("wa", ring(9.4, 2.6).at(x, y, z, PI / 2 - 0.3, -0.3, 0), "chest", "white", { res: 1.3 }); M.part("himo", [tube([[-39, 203, 2], [-34, 199, 18], [-29, 188, z - 1]], [2.8, 2.8, 2.6], { n: 8 }), tube([[-20, 170, z], [-12, 160, hit(tor, -12, 160) + 5], [-2, 150, hit(tor, -2, 150) + 4]], [2.6, 2.8, 2.4], { n: 8 })], "chest", "white", { line: 0.8 }); }
  M.part("obi", loft([[114, 39.6, 34.6, 35], [124, 38.4, 33.6, 34], [133, 38, 33, 33.6]], 3), CH, "kon", { res: 2.2 });

  /* すそ。前と左に袈裟の下がり */
  const sb = ["root", "suso", [0, 90, 0], [0, -1, 0], 50], fo = (x, y, z) => 2.4 * cos(atan2(x, z) * 10 + 0.6) * ss(122, 60, y), sk = loft([[33, 59, 50, 54], [46, 57, 48, 52], [76, 48, 41, 44], [104, 39.6, 34, 36], [122, 36, 31, 32]], 4).bump(fo, 4);
  M.part("suso", sk, sb, "a3", { res: 2.3, paint: { name: "suso", proj: "cyl", o: [0, 0, 0], R: 48, k: 4.4 } }); M.part("shita0", loft([[27, 50, 42, 46], [40, 51, 43, 47]], 3).bump(fo, 4), sb, "white", { res: 2.8 });
  const ge = cutf((x, y, z) => { const a = atan2(x, z), r = hypot(x, z); return max((a > 2.4 ? a - 2 * PI : a) - 0.16, -2.9 - (a > 2.4 ? a - 2 * PI : a)) * r * 0.8; }); M.part("sagari", sk.fat(3).and(cutf((x, y) => 50 + 2.4 * cos(x * 0.1) - y), 1.4).and(ge, 1.4).and(cutf((x, y) => y - 121), 1), sb, "kesa", { res: 2.2, paint: { name: "sagari", proj: "cyl", o: [0, 0, 0], R: 48, k: 4 } });

  /* 腕と袖。たもとは腕の後ろがわ(-z)。ひじを曲げると下に垂れる */
  for (const s of [1, -1]) {
    const f = (q) => (s > 0 ? q : q.flip()), n = s > 0 ? "A" : "B", bag = (d) => loft([[78, 14 - d, 18 - d, 62 - d, 50, 0, 2.6], [104, 15.4 - d, 18 - d, 62 - d, 50, 0, 2.6], [126, 16 - d, 18 - d, 56 - d, 49, -2, 2.4], [150, 17 - d, 18 - d, 38 - d, 46.6, -3, 2.2], [174, 17 - d, 17 - d, 23 - d, 42.6, -2], [191, 15.5 - d, 16 - d, 17 - d, 37, -2], [202, 8, 9, 9, 31, -3]], 5), kiri = cutf((x, y, z) => (114 + (z - 16) * 0.3 - y) * 0.95), fold = (x, y, z) => 1.6 * cos(z * 0.24 + y * 0.05) * ss(188, 130, y) * ss(18, -10, z);
    const bk = (x, y) => (y > 168 ? ["chest", "arm" + n, ss(-14, 16, (s * x - 33) - (y - 191) * 0.5)] : ["arm" + n, "fore" + n, ss(164, 132, y)]);
    M.part("sode" + n, f(bag(0).bump(fold, 2).and(kiri, 1).cut(bag(4).and(cutf((x, y) => y - 142)), 1)), bk, s > 0 ? "a2" : "a3", { res: 2, air: 1, paint: { name: s > 0 ? "sodeA" : "sodeB", proj: "front", both: 1, x: [0, 0, -1], y: [0, 1, 0], k: 4.6 } });
    { const Q = [], pw = (v) => Math.sign(v) * abs(v) ** (2 / 2.6); for (let i = 0; i <= 30; i++) { const a = (i / 30) * 2 * PI, z0 = sin(a) > 0 ? 17 * pw(sin(a)) : 61 * pw(sin(a)); Q.push([50 + 14 * pw(cos(a)), 114 + (z0 - 16) * 0.3 + 0.6, z0]); } M.part("fuchi" + n, [f(tube(Q, [2.6, 2.6], { n: 48, q: 8 }))], bk, "kin", { line: 0.8, air: 1 }); M.part("ura" + n, [f(tube(Q.map(([x, y, z]) => [50 + (x - 50) * 1.03, y + 4.6, z * 1.02]), [2, 2], { n: 48, q: 7 }))], bk, "kon", { line: 0.6, air: 1 }); }
    M.part("ude" + n, f(tube([[44, 170, -3], [48, 144, -2], [50, 118, 0], [50, 95, 0]], [8.4, 8.2, 7.6, 6], { n: 14, q: 14 })), ["arm" + n, "fore" + n, [s * 47, 148, -3], [0, -1, 0], 20], "skin", { air: 1, paint: { name: "ude", proj: "cyl", o: [s * 50, 98, 0], R: 7, k: 6 } });
    const h = hand({ s: 0.94, grip: s > 0 ? 1 : 0.7, thumb: s > 0 ? 1 : 0.45, f: -1 }); M.part("te" + n, f(h.hand.at(50, 98, 0, 0, PI / 2, 0)), "hand" + n, "skin", { res: 1.4, air: 1, paint: { name: "te", proj: "front", both: 1, x: [0, 0, -1], y: [0, 1, 0], o: [s * 50, 98, 0], k: 6 } });
  }
  // 大きなばち。にぎりは +z 向き、先が扇にひらく
  const BO = [41.6, 81, 0], BP = "M-20 -4.6 L16 -4.6 C34 -8 48 -18 62 -30 C70 -12 70 14 62 32 C48 20 34 9 16 5.6 L-20 5.6 C-23 3 -23 -2 -20 -4.6Z"; M.part("bachi", slab(BP, 3.6, 1.4).cut(plane(0.036, 0, 1, 3.7), 0.6).cut(plane(0.036, 0, -1, 3.7), 0.6).at(...BO, 0, -PI / 2, 0), "bachi", "kiba", { res: 1.6, air: 1, paint: { name: "bachi", proj: "front", both: 1, x: [0, 0, 1], y: [0, 1, 0], o: BO, k: 5 } });

  /* 琵琶。ふくらんだ背、平らな表、後ろへ折れた頭 */
  const bowl = loft([[-60, 15, 8, 9], [-55, 27, 12, 14], [-42, 40, 16, 19], [-22, 47, 19, 23], [-6, 47.4, 19, 23], [12, 41, 18, 21], [30, 28, 15, 17], [44, 17, 12, 13], [56, 11, 9, 10], [64, 9, 8, 8]], 4).and(cutf((x, y, z) => z - 8), 1.6);
  M.part("bowl", Lt(bowl), "biwa", "bowl", { res: 2 }); M.part("ita", Lt(slab("M-6 -54 C-10 -38 -34 -20 -39 11 C-42 37 -23 51 0 51 C23 51 42 37 39 11 C34 -20 10 -38 6 -54Z", 2, 0.8).at(0, 0, 8.6)), "biwa", "ita", { res: 1.6, err: 0.1, line: 0.8, paint: { name: "ita", proj: "front", o: LO, ...LA, k: 7 } });
  const pt = (t) => { const P = [[0, 108, 1], [4, 120, -5], [16, 128, -16], [36, 131, -26]], u = t * 3, i = Math.min(2, u | 0); return P[i].map((v, k) => mix(v, P[i + 1][k], u - i)); };
  M.part("kubi", [Lt(tube([[0, 48, 2], [0, 82, 1.4], [0, 114, 0.6]], [9.4, 8, 7], { flat: 0.8, up: [0, 0, 1], q: 12 })), Lt(tube([[0, 106, 0], [4, 120, -5], [16, 128, -16], [36, 131, -26], [44, 129, -28]], [7, 7, 6.4, 5.4, 4.4], { n: 14, q: 12 }))], "biwa", "wood", { line: 0.9 });
  const PG = []; [0.36, 0.56, 0.76, 0.95].forEach((t, i) => { const c = pt(t), s = i % 2 ? -1 : 1, d = [0.47, -0.88, 0.1], q = (k) => c.map((v, j) => v + d[j] * s * k); PG.push(Lt(tube([q(-10), q(6), q(12), q(20), q(27), q(30)], [1.6, 2.2, 2, 3.8, 3.4, 1.2], { n: 14, q: 9 }))); }); M.part("peg", PG, "biwa", "peg", { line: 0.8 });
  M.part("ji", [66, 76, 97, 107].map((y) => Lt(box(0, y, 8.6 - (y - 66) * 0.024, 8.4, 2, 2.4, 1))), "biwa", "peg", { res: 1.3, line: 0.7 }); M.part("fukuju", Lt(box(0, -37, 11.4, 17, 4, 2.6, 1.8)), "biwa", "wood", { res: 1.5, line: 0.8 });
  M.part("ito", [0, 1, 2, 3].map((i) => { const x = -7 + i * 4.7; return Lt(tube([[x, -36, 14.6], [x * 0.5 + 0.4, 109, 10.6]], [0.75, 0.75], { q: 5, n: 1 })); }), "biwa", "white", { line: 0.5 });

  /* 足。経と下駄 */
  for (const s of [1, -1]) {
    const f = (q) => (s > 0 ? q : q.flip()), b = s > 0 ? "legA" : "legB"; M.part("sune" + b, f(tube([[18, 60, -4], [18.6, 40, -4], [19, 20, -5]], [11, 10, 8], { n: 10, q: 14 })), b, "skin", { paint: { name: "sune", proj: "cyl", o: [s * 18.6, 40, -4], R: 9, k: 5 } });
    const toe = [[12.6, 14.4, 28, 3.9], [18.4, 14.2, 29, 3.2], [22.8, 14, 27, 3], [26.6, 13.8, 24, 2.8], [29.6, 13.6, 20, 2.6]].map(([x, y, z, r]) => ell(x, y, z, r, r * 0.9, r * 1.5)); M.part("ashi" + b, f(uni(5, ell(19, 17, -7, 9, 8, 10), tube([[19, 19, -4], [20, 16, 8], [21, 14.4, 19]], [9, 9.4, 8.6], { flat: 0.7, up: [0, 1, 0] })).add(1.6, ...toe)), b, "skin", { res: 1.7 });
    M.part("hanao" + b, [f(tube([[15.6, 13, 27], [14, 21.6, 14], [10.6, 14, -1]], [2, 2.6, 2.2], { n: 10 })), f(tube([[15.6, 13, 27], [23, 21, 13], [30, 13, 0]], [2, 2.6, 2.2], { n: 10 }))], b, "red", { line: 0.8 });
    M.part("geta" + b, f(box(19.6, 10.4, 6, 13.6, 2.6, 28, 2.4)), b, "geta", { res: 2.2 }); M.part("ba" + b, [f(box(19.6, 4.4, -8, 12.4, 4.6, 3.6, 1)), f(box(19.6, 4.4, 18, 12.4, 4.6, 3.6, 1))], b, "geta2", { res: 2.2 });
  }
  // 経の紙。胸の後ろから左へ舞う
  FP.forEach((P, i) => M.part("fuda" + i, [tube(P, [8.6, 8.6, 8.6, 8.4], { flat: 0.12, up: [0.1, 0.25, 1], n: 20, q: 10 })], along(["chest", "fu" + i, "fv" + i, "fv" + i], [[0, P[0][1], -20], P[0], P[1], P[3]]), "kami", { line: 0.8, paint: { name: "fuda", proj: "front", both: 1, k: 4 } }));
};
