// 1月 松、2月 梅、3月 桜。番号は 0〜11
import { bend, curve, disc, INK, P, TAU, tube } from "../paper.js";
import { G, grad, ground, I, rays, sym, tan, W } from "./kit.js";
const { sin, cos, PI, abs } = Math, GL = "#fff0a0";
const once = (fn) => { let v; return () => (v ||= fn()); }, five = (fn) => once(() => { const q = new Path2D(); for (let i = 0; i < 5; i++) fn(q, (i / 5) * TAU, sin((i / 5) * TAU), -cos((i / 5) * TAU)); return q; });
const S1 = { lw: 2.7, sh: 3.6, hi: 1.5, dark: 0.36, light: 0.55, grad: 0.2 }, S2 = { lw: 2.1, sh: 2.2, hi: 0.9, dark: 0.34, light: 0.5, grad: 0.12 };
// 地の模様。1目ぶんを小さな絵に焼いて敷き詰める
const MON = { seig: once(() => { const q = new Path2D(); for (let y = 0, j = 0; y < 176; y += 7, j++) for (let x = j % 2 ? 0 : 7; x < 112; x += 14) for (const r of [7, 3.6]) { q.moveTo(x - r, y); q.arc(x, y, r, PI, TAU); } return q; }), kik: once(() => { const q = new Path2D(), s = 11, w = 19; for (let y = 0, j = 0; y < 176; y += s * 1.5, j++) for (let x = j % 2 ? w / 2 : 0; x < 112; x += w) for (const k of [1, 0.5]) for (let i = 0; i < 7; i++) q[i ? "lineTo" : "moveTo"](x + sin(i * PI / 3) * s * k, y + cos(i * PI / 3) * s * k); return q; }), sip: once(() => { const q = new Path2D(); for (let y = 0; y < 176; y += 15) for (let x = 2; x < 112; x += 15) { q.moveTo(x + 10.6, y); q.arc(x, y, 10.6, 0, TAU); } return q; }) };
const ME = { seig: [14, 14], kik: [19, 33], sip: [15, 15] }, TILE = {};
const mon = (p, k, c, w = 1) => {
  const [x, y] = ME[k], v = (TILE[k] ||= (() => { const v = Object.assign(document.createElement("canvas"), { width: x * 3, height: y * 3 }), g = v.getContext("2d"); g.scale(3, 3); g.translate(-x, -y); g.lineWidth = w; g.strokeStyle = c; g.stroke(MON[k]()); return v; })()), q = p.g.createPattern(v, "repeat");
  q.setTransform(new DOMMatrix().scale(1 / 3)); p.g.fillStyle = q; p.g.fillRect(0, 0, 100, 160);
};
// 同じ列の羽を1つの道にまとめる。L: [x, y, 向き, 長さ, 幅]
const hane = (L) => { const q = new Path2D(); for (const [x, y, a, l, w] of L) q.addPath(new Path2D(ha(l, w)), new DOMMatrix().translate(x, y).rotate((a * 180) / PI)); return q; };
const pts = (L) => "M" + L.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L");
// 幹と枝。P: 通る点、a→b: 太さ
const miki = (p, P, a, b, c = "#5e2b2e") => {
  const L = curve(P, 7), w = (k) => a + (b - a) * k + sin(k * 17) * a * 0.05, n = L.length;
  p.f(tube(L, w), c, 2.9); const off = (d) => L.map(([x, y], i) => { const [u, v] = L[Math.max(0, i - 1)], [e, f] = L[Math.min(n - 1, i + 1)], m = Math.hypot(e - u, f - v) || 1, q = w(i / (n - 1)) * d; return [x + ((f - v) / m) * q, y - ((e - u) / m) * q]; });
  const l = off(-0.26), r = off(0.28), k = l[n >> 1][0] + l[n >> 1][1] < r[n >> 1][0] + r[n >> 1][1]; p.t(pts(k ? r : l), "rgba(24,4,20,.55)", a * 0.36); p.t(pts(k ? l : r), "#c07a62", a * 0.24);
  if (a > 7) { let d = ""; for (let i = 2; i < n - 2; i += 2) { const [x, y] = L[i], q = w(i / (n - 1)) * 0.3; d += `M${(x - q).toFixed(1)} ${(y - 1).toFixed(1)}Q${x.toFixed(1)} ${(y + 2.6).toFixed(1)} ${(x + q).toFixed(1)} ${(y - 0.6).toFixed(1)}`; } p.l(d, "rgba(24,4,20,.6)", 1.2); }
};
/* ---- 松 ---- */
const PINE = once(() => { let d = "M-25 4"; for (let i = 0; i <= 18; i++) { const a = PI * (1 + i / 18), r = i % 2 ? 25.5 : 20.5; d += `L${(cos(a) * r).toFixed(1)} ${(sin(a) * r * 0.9 + 2).toFixed(1)}`; } return new Path2D(d + "L25 4C16 10 -16 10 -25 4Z"); });
const HARI = [0, 1, 2].map((k) => once(() => { let d = ""; for (let i = 0; i < 17; i++) { if ([i % 2, i % 2 ? 0 : i < 9 ? 0 : 1, i > 9 ? 1 : 0][k] !== (k === 0 ? 1 : 0)) continue; const a = PI * (1 + (i + 0.5) / 17), r = k === 2 ? 21 : 19; d += `M${(cos(a) * (k === 2 ? 11 : 6)).toFixed(1)} ${(sin(a) * (k === 2 ? 10 : 5) + 3).toFixed(1)}L${(cos(a) * r).toFixed(1)} ${(sin(a) * r * 0.9 + 2).toFixed(1)}`; } return new Path2D(d); }));
const matu = (p, x, y, r, a = 0, c = "#128058") => p.at(x, y, a, () => { p.at(1.6, 3.6, 0, () => p.d(PINE(), "rgba(8,30,34,.34)")); p.f(PINE(), c, 2.7); p.d("M-24 4C-14 -3 14 -3 24 4C15 9.4 -15 9.4 -24 4Z", "#06402f"); p.l(HARI[0](), "#0a5a40", 1.7); p.l(HARI[1](), "#7be0a0", 1.7); p.l(HARI[2](), "#d8ffb8", 1.3); }, r / 20);
const matuji = (p) => { ground(p, ["#d6f2d0", "#a9d9b4", "#7fbd9c"], 46, 62, 118); mon(p, "seig", "rgba(255,255,255,.32)"); p.d("M0 132C24 122 44 138 66 130C80 125 92 130 100 126L100 160L0 160Z", "rgba(36,110,96,.28)"); };
/* ---- 梅 ---- */
const UME = five((q, a, x, y) => { q.moveTo(x * 7.2 + 6.7, y * 7.2); q.arc(x * 7.2, y * 7.2, 6.7, 0, TAU); }), UMEH = five((q, a, x, y) => { q.moveTo(x * 9 - 1.6, y * 9 - 1.8); q.ellipse(x * 9 - 1.6, y * 9 - 1.8, 2.2, 1.7, -0.6, 0, TAU); }), UMEW = once(() => { const q = new Path2D(); for (let i = 0; i < 5; i++) { const a = ((i + 0.5) / 5) * TAU, x = sin(a), y = -cos(a); q.moveTo(x * 4, y * 4); q.lineTo(x * 9.4, y * 9.4); } return q; }), SIBE = once(() => { const q = new Path2D(); for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU, r = i % 2 ? 7.6 : 6; q.moveTo(cos(a) * 2, sin(a) * 2); q.lineTo(cos(a) * r, sin(a) * r); } return q; }), YAKU = once(() => { const q = new Path2D(); for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU, r = i % 2 ? 7.8 : 6.2; q.moveTo(cos(a) * r + 1.15, sin(a) * r); q.arc(cos(a) * r, sin(a) * r, 1.15, 0, TAU); } return q; });
const AKA = ["#ea1735", "#ff8088", "rgba(110,0,36,.5)", "#7c0626"], MOMO = ["#ff7590", "#ffd0d6", "rgba(200,14,64,.5)", "#b01c4c"];
const ume = (p, x, y, s, r = 0, c = AKA) => p.at(x, y, r, () => { p.at(1.3, 2.4, -r, () => p.d(UME(), "rgba(50,8,30,.3)")); p.l(UME(), INK, 4.8); p.d(UME(), c[0]); p.l(UMEW(), c[3], 1.5); p.d(disc(0, 0, 5.8), c[2]); p.d(UMEH(), c[1]); p.l(SIBE(), "#fff6e0", 1.1); p.d(YAKU(), "#fff6e0"); p.f(disc(0, 0, 2.5), G, 1.1); }, s);
// つぼみ。u, v があれば、そこから細い枝を引く
const tubomi = (p, x, y, s, c = AKA, u, v) => { if (u) { p.l(`M${u} ${v}L${x} ${y}`, INK, 5); p.l(`M${u} ${v}L${x} ${y}`, "#8a4a44", 2); } p.f(disc(x, y, 4.2 * s), c[0], 2.2); p.d(disc(x - 1.2 * s, y - 1.3 * s, 1.5 * s), c[1]); };
const umeji = (p) => { ground(p, ["#fffaf0", "#fbeedd", "#f2cfc0"], 46, 60, 120); mon(p, "kik", "rgba(232,170,124,.28)"); };
/* ---- 桜 ---- */
const rot = (a, L) => L.map(([x, y]) => [x * cos(a) - y * sin(a), x * sin(a) + y * cos(a)]), SAK = five((q, a) => { const [m, b, c, d, e, f, h, i, j, k] = rot(a, [[0, 0], [-9.6, -5], [-8.4, -13.4], [-3.4, -16.8], [0, -12.6], [3.4, -16.8], [8.4, -13.4], [9.6, -5], [0, 0], [0, 0]]); q.moveTo(...m); q.bezierCurveTo(...b, ...c, ...d); q.lineTo(...e); q.lineTo(...f); q.bezierCurveTo(...h, ...i, ...j); }), SAKS = five((q, a) => { const L = rot(a, [[-2.6, -6], [-3.4, -11], [2.6, -6], [3.4, -11], [0, -5], [0, -11.4]]); for (let i = 0; i < 6; i += 2) { q.moveTo(...L[i]); q.lineTo(...L[i + 1]); } });
const SAKW = once(() => { const q = new Path2D(); for (let i = 0; i < 5; i++) { const a = ((i + 0.5) / 5) * TAU, x = sin(a), y = -cos(a); q.moveTo(x * 3, y * 3); q.lineTo(x * 11, y * 11); } return q; }), SAKF = (g) => (g.saku ||= grad(g, 0, 0, 16.5, ["#ff4d8a", "#ffc0d6", "#ffffff", "#ffffff"])), SIBS = once(() => { const q = new Path2D(); for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU - PI / 2; q.moveTo(0, 0); q.lineTo(cos(a) * 8.4, sin(a) * 8.4); q.moveTo(cos(a + 0.36) * 2, sin(a + 0.36) * 2); q.lineTo(cos(a + 0.36) * 6, sin(a + 0.36) * 6); q.moveTo(cos(a - 0.36) * 2, sin(a - 0.36) * 2); q.lineTo(cos(a - 0.36) * 6, sin(a - 0.36) * 6); } return q; });
const sakura = (p, x, y, s, r = 0) => p.at(x, y, r, () => { p.at(1.6, 2.8, -r, () => p.d(SAK(), "rgba(120,10,64,.34)")); p.l(SAK(), INK, 4.2); p.d(SAK(), SAKF(p.g)); p.l(SAKW(), "#8c1650", 1.4); p.l(SIBS(), "#ff3d82", 1.2); p.f(disc(0, 0, 2.7), G, 1.2); }, s);
const tubos = (p, L) => { for (const [x, y, s] of L) { p.f(disc(x, y, 4.4 * s), "#ff8ab4", 2.2); p.d(disc(x - 1.2 * s, y - 1.3 * s, 1.7 * s), "#fff"); } };
const HANABIRA = "M0 0C-5 -3 -5 -10 -1.6 -11.4L0 -9.4L1.6 -11.4C5 -10 5 -3 0 0Z", tiru = (p, L) => { for (const [x, y, r, s = 0.8] of L) p.at(x, y, r, () => p.f(HANABIRA, "#ffe6ee", 2), s); };
const sakuha = (p, x, y, a, s = 1) => p.at(x, y, a, () => { p.f("M0 0C7 -4 7 -14 0 -20C-7 -14 -7 -4 0 0Z", "#a8402c", 2.2); p.t("M0 -2L0 -17", "#ffb08a", 1.3, "out"); }, s);
const sakuji = (p) => { ground(p, ["#ffd2dd", "#ff9fbb", "#f0739c"], 50, 62, 122); mon(p, "sip", "rgba(255,255,255,.3)"); };
const ha = (L, w) => `M0 3C${-w} ${-L * 0.3} ${-w} ${-L * 0.8} 0 ${-L}C${w} ${-L * 0.8} ${w} ${-L * 0.3} 0 3Z`;
export default {
  // 松に鶴
  0(p, g) {
    ground(p, ["#ff8a3a", "#f0532b", "#c62d14"], 56, 47, 130); rays(g, 56, 47, 18, grad(g, 56, 47, 120, ["#fff3a8", "#ffd23a", "#ffbe22"]));
    p.f(disc(56, 47, 30), G, 2.6); p.f(disc(56, 47, 26), "#e3142e", 2); p.d(disc(52, 42, 17), "rgba(255,110,80,.5)");
    // 広げた翼。黒い風切り羽の上に、白い羽を2段
    for (const s of [-1, 1]) {
      const A = bend([50 + s * 6, 98], [50 + s * 18, 96], [50 + s * 25, 86], [50 + s * 27, 71], 5), row = (l0, l1, w, a0, a1, m) => hane(A.map(([x, y], i) => [x, y, s * (a0 + (a1 - a0) * (i / 5)), l0 + (l1 - l0) * (i / 5), w * (m || 1)])), B = row(32, 38, 8, 2.35, 0.5), Q = tube([[50 + s * 3, 100], ...A], (k) => 17 - k * 6);
      p.at(2, 3, 0, () => p.d(B, "rgba(90,0,20,.35)")); p.f(B, "#1e1628", 2.4); A.forEach(([x, y], i) => p.at(x, y, s * (2.3 - 0.36 * i), () => { const d = P(ha(23 + i * 1.2, 7.6)); p.l(d, "#7d6e98", 2.8); p.d(d, "#fffaf0"); p.l(`M0 ${-8 - i}L0 ${-17 - i}`, "#cfc2de", 1.3); })); p.f(Q, "#fffaf0", 0); p.t(pts(A.map(([x, y]) => [x + s * 4.6, y + 2])), "#cfc2de", 2);
    }
    // 足、尾
    p.l("M45 118L42 148M55 118L58 148", INK, 4.8); p.l("M45 119L42 148M55 119L58 148", "#a894b4", 1.7); p.f(hane([[50, 108, PI - 0.5, 27, 5.4], [50, 108, PI + 0.5, 27, 5.4], [50, 108, PI, 30, 5.6]]), "#1e1628", 2.3);
    // 体と首
    p.at(50, 104, 0, () => { p.s(sym([0, -20], [10, -19, 17, -10, 17, 0], [17, 12, 8, 18, 0, 21]), "#fffaf0", S1); p.t("M-7 3Q-3 8 0 4Q3 8 7 3M-4 10.6Q-2 14 0 11Q2 14 4 10.6", "#b4a2c6", 1.7); });
    const N = bend([50, 104], [32, 80], [66, 70], [55, 45], 16), w = (k) => 17 - k * 7.4; p.f(tube(N, w), "#fffaf0", 2.9); p.f("M36 96C40 89 60 89 64 96C66 104 60 110 50 110C40 110 34 104 36 96Z", "#fffaf0", 0); p.t("M40 99Q45 104 50 100Q55 104 60 99", "#b4a2c6", 1.7); p.d(tube(N.slice(6).map(([x, y]) => [x + 1.7, y]), (k) => 1.6 + 5 * sin(PI * Math.min(1, k * 1.1 + 0.12))), "#1e1628");
    p.f("M62 38.4L85 42.8L63 46.6Z", "#ffd23a", 2.3); p.l("M65 42.8L79 42.8", "#a06a00", 1.1); p.f(disc(58, 42, 8, 7.2), "#fffaf0", 2.6); p.f("M50.4 39.6C49.6 30.6 60.6 28.4 65.6 36.4C60.6 38.4 56 38.8 50.4 39.6Z", "#ff2038", 2.2); p.t("M53 36C55.4 33 59 32.8 61.6 34.8", "#ffb0a8", 1.5); p.d(disc(60.6, 42, 2), I); p.d(disc(61.2, 41.2, 0.7), "#fff");
    matu(p, 17, 143, 20, -0.06); matu(p, 84, 143, 20, 0.06); matu(p, 50, 154, 22, 0, "#0f6e4c");
  },
  1(p) { matuji(p); miki(p, [[90, 164], [82, 132], [92, 104], [70, 78], [88, 50], [104, 44]], 13, 8); miki(p, [[76, 84], [50, 74], [20, 64]], 6, 3.4); miki(p, [[84, 126], [56, 134], [26, 144]], 6, 3.4); matu(p, 84, 50, 20, 0.06); matu(p, 22, 66, 21, -0.08); matu(p, 88, 104, 18, 0.08); matu(p, 15, 108, 17, 0, "#0f6e4c"); matu(p, 28, 146, 22, -0.05); matu(p, 86, 146, 17, 0.06, "#0f6e4c"); tan(p, 56, 90, 0.1, "aka", "あかよろし"); },
  // 右下から左上へ立つ松
  2(p) { matuji(p); miki(p, [[82, 166], [78, 136], [58, 116], [62, 88], [42, 66], [46, 44]], 15, 6); miki(p, [[62, 92], [78, 84], [90, 78]], 6, 3.4); miki(p, [[60, 116], [40, 112], [20, 110]], 6.4, 3.4); matu(p, 56, 42, 23, 0.04); matu(p, 20, 74, 20, -0.08); matu(p, 82, 80, 22, 0.08); matu(p, 22, 114, 22, -0.05); matu(p, 84, 122, 17, 0.06, "#0f6e4c"); matu(p, 36, 150, 20, 0, "#0f6e4c"); },
  // 右上から垂れる枝
  3(p) { matuji(p); miki(p, [[106, 26], [84, 46], [58, 52], [40, 74], [14, 82]], 13, 5); miki(p, [[60, 54], [70, 78], [62, 104], [72, 126]], 8, 4); matu(p, 58, 44, 19, 0.05, "#0f6e4c"); matu(p, 86, 62, 21, 0.1); matu(p, 22, 84, 23, -0.06); matu(p, 58, 104, 22, 0.04); matu(p, 74, 136, 25, 0.05); matu(p, 18, 132, 15, -0.05, "#0f6e4c"); },
  // 梅に鶯
  4(p) {
    umeji(p); p.d(disc(58, 60, 38), "rgba(255,214,120,.4)"); miki(p, [[106, 152], [80, 130], [64, 104], [36, 96], [-6, 88]], 13, 7); miki(p, [[68, 108], [86, 92], [86, 72], [102, 52]], 7, 4); miki(p, [[28, 96], [20, 118], [26, 140]], 5.4, 3);
    p.at(47, 64, -0.08, () => {
      p.f("M-14 6L-42 25L-37 31L-31 29.6L-6 17Z", "#4d7f1e", 2.6); p.t("M-14 12L-36 27", "#a8d05a", 1.8);
      p.l("M-2 17L-4 27M8 14L9 25", INK, 3.6); p.l("M-2 18L-4 26M8 15L9 24", "#d88a4a", 1.4);
      p.s("M-21 9C-25 -8 -12 -20 1 -20C4 -32 21 -36 28 -24C31 -14 27 -3 20 6C11 18 -6 21 -21 9Z", "#86b935", { ...S1, sh: 0 }); p.d("M-12 14C3 13 14 2 17 -13C22 -17 28 -17 28.2 -14C28 -2 15 16 -2 17.4C-6 17.6 -9 16.4 -12 14Z", "#f6f4d0"); p.t("M-6 16C8 14 20 4 26 -8", "#c9c890", 3);
      p.s("M7 -9C2 -17 -11 -17 -17 -7C-23 3 -28 10 -36 15C-19 19 2 12 7 -9Z", "#5f951f", S2); p.t("M-2 -2C-8 6 -16 11 -26 13M3 -4C-1 5 -8 11 -17 14.6M-6 -7C-12 1 -20 8 -29 12", "#d2ec86", 1.6); p.t("M-14 -8C-9 -13 -2 -13 3 -10", "#d2ec86", 2);
      p.f("M26 -28L42 -30L28 -22.6Z", G, 2.1); p.f("M27.4 -22L38 -18.4L26 -17.4Z", "#e08a10", 2); p.t("M9 -27C14 -31 20 -31 26 -28", "#f6f4d0", 2.6); p.f(disc(18.4, -23, 3.6), "#fff", 1.6); p.d(disc(19.2, -23, 2.3), I); p.d(disc(18.6, -24, 0.9), "#fff");
    }, 1.22);
    tubomi(p, 88, 84, 1.1); tubomi(p, 38, 112, 1, AKA, 42, 98); ume(p, 14, 104, 1.45, 0.3); ume(p, 80, 128, 1.55, 0.1); ume(p, 91, 58, 1.1, 0.6); ume(p, 50, 130, 1.3, 0.5, MOMO); ume(p, 24, 142, 1.15, 0.2, MOMO);
  },
  5(p) { umeji(p); miki(p, [[98, 166], [82, 134], [92, 100], [76, 66], [84, 36], [106, 18]], 12, 7); miki(p, [[86, 112], [56, 118], [16, 110]], 6.4, 3); miki(p, [[76, 66], [44, 66], [6, 58]], 6.4, 3); miki(p, [[82, 134], [60, 146], [34, 140]], 5, 3); tubomi(p, 34, 44, 1, AKA, 42, 64); tubomi(p, 10, 90, 0.9, MOMO, 16, 108); tubomi(p, 92, 72, 0.9, AKA, 78, 66); ume(p, 84, 46, 1.4, 0.5); ume(p, 24, 66, 1.4, 0.2); ume(p, 88, 98, 1.2, 0.1, MOMO); ume(p, 18, 112, 1.2, 0, MOMO); ume(p, 32, 140, 1.35, 0.4); ume(p, 84, 138, 1.35, 0.3); tan(p, 56, 90, 0.1, "aka", "あかよろし"); },
  // 右から左へのびる古木
  6(p) { umeji(p); miki(p, [[108, 146], [80, 130], [72, 100], [46, 88], [34, 60], [44, 26]], 16, 5); miki(p, [[74, 102], [88, 80], [80, 54], [90, 36]], 7, 3.4); miki(p, [[46, 88], [24, 98], [12, 128]], 7, 3.2); miki(p, [[80, 130], [54, 128], [40, 144]], 6, 3); tubomi(p, 18, 74, 1.1, AKA, 30, 94); tubomi(p, 90, 34, 1.1, MOMO); tubomi(p, 58, 34, 1.1, AKA, 40, 44); tubomi(p, 40, 144, 1.1, MOMO); tubomi(p, 92, 96, 1, AKA, 78, 92); ume(p, 42, 54, 1.4, 0.1); ume(p, 80, 60, 1.25, 0.5, MOMO); ume(p, 56, 96, 1.45, 0.3); ume(p, 18, 114, 1.2, 0, MOMO); ume(p, 84, 128, 1.3, 0.2); },
  // 左下からまっすぐ立つ若枝
  7(p) { umeji(p); miki(p, [[10, 168], [26, 130], [18, 96], [32, 66], [28, 44]], 13, 4.6); miki(p, [[25, 128], [50, 112], [58, 78], [52, 24]], 8.4, 3.2); miki(p, [[52, 106], [76, 98], [86, 70], [82, 42]], 6.4, 3); miki(p, [[25, 130], [52, 140], [86, 130]], 6, 3); tubomi(p, 82, 44, 1.1); tubomi(p, 52, 26, 1.1, MOMO); tubomi(p, 90, 112, 1, MOMO, 72, 98); tubomi(p, 10, 88, 0.9, AKA, 20, 104); ume(p, 55, 58, 1.4, 0.4, MOMO); ume(p, 26, 74, 1.3, 0.1); ume(p, 82, 84, 1.4, 0.2); ume(p, 28, 122, 1.4, 0.5, MOMO); ume(p, 72, 134, 1.3, 0);  },
  // 桜に幕
  8(p, g) {
    ground(p, ["#ff9ab8", "#ff6f9c", "#e63c78"], 50, 26, 130); rays(g, 50, 26, 16, grad(g, 50, 26, 120, ["#ff6a96", "#ff2f6d", "#e0124e"]));
    miki(p, [[106, 62], [78, 44], [50, 48], [22, 60], [-6, 62]], 9, 6);
    for (const [x, y, s, r] of [[14, 58, 1.2, 0.2], [88, 66, 1.15, 0.6], [43, 30, 1.35, 0.5], [70, 24, 1.35, 0.2], [92, 40, 1.1, 0.4], [36, 68, 1.25, 0], [62, 58, 1.5, 0.7]]) sakura(p, x, y, s, r);
    // 幕。ひだの影を縦に入れる
    const M = "M-6 90Q22 116 50 95Q78 116 106 90L106 166L-6 166Z"; p.at(0, -3, 0, () => p.d(M, "rgba(80,0,40,.4)")); p.in(M, () => { ["#e3142e", W, "#2a1650", W, "#e3142e", W, "#2a1650"].forEach((c, i) => { g.fillStyle = c; g.fillRect(-7 + i * 16.4, 80, 16.6, 90); }); const q = g.createLinearGradient(-7, 0, 9.4, 0); [["rgba(30,0,50,.34)", 0], ["rgba(255,255,255,.16)", 0.36], ["rgba(30,0,50,0)", 0.6], ["rgba(30,0,50,.34)", 1]].forEach(([c, k]) => q.addColorStop(k, c)); g.fillStyle = q; for (let i = 0; i < 7; i++) { g.save(); g.translate(i * 16.4, 0); g.fillRect(-7, 80, 16.6, 90); g.restore(); } g.fillStyle = "rgba(40,0,50,.24)"; g.fill(new Path2D("M-6 98Q22 126 50 104Q78 126 106 98L106 104Q78 136 50 112Q22 136 -6 104Z")); }); p.l(M, INK, 3.4); p.l("M-6 96Q22 122 50 101Q78 122 106 96", INK, 6); p.l("M-6 96Q22 122 50 101Q78 122 106 96", G, 3.4); p.l("M-6 95Q22 121 50 100Q78 121 106 95", GL, 1);
    p.f(disc(50, 134, 19), G, 2.6); p.d(disc(50, 134, 16.4), "#1b0c30"); p.at(50, 134, 0, () => { p.d(SAK(), "#fff2d8"); p.d(disc(0, 0, 2.6), "#e3142e"); p.l(SIBS(), "#e3142e", 1.2); }, 0.86);
    // 房
    p.l("M50 99C42 88 32 96 38 102C42 106 48 102 50 99C58 88 68 96 62 102C58 106 52 102 50 99Z", INK, 5.4); p.l("M50 99C42 88 32 96 38 102C42 106 48 102 50 99C58 88 68 96 62 102C58 106 52 102 50 99Z", G, 2.6); for (const x of [43, 57]) { p.s(`M${x - 2.6} 103L${x + 2.6} 103L${x + 4} 119L${x - 4} 119Z`, "#e3142e", S2); p.l(`M${x - 2.6} 105.4L${x + 2.6} 105.4`, G, 1.8); } p.s(disc(50, 98.6, 5), G, S2);
  },
  9(p) { sakuji(p); miki(p, [[-6, 124], [24, 112], [52, 122], [82, 104], [106, 108]], 11, 6); miki(p, [[24, 112], [28, 84], [16, 60]], 6, 3); miki(p, [[80, 104], [90, 74], [78, 44]], 6, 3); sakuha(p, 40, 46, -0.5); sakuha(p, 94, 132, 2.2); for (const [x, y, s, r] of [[76, 38, 1.2, 0.2], [22, 62, 1.35, 0], [88, 78, 1.3, 0.5], [22, 114, 1.35, 0.7], [84, 122, 1.3, 0.1]]) sakura(p, x, y, s, r); tubos(p, [[14, 88, 1], [92, 54, 0.9], [36, 82, 0.9]]); tiru(p, [[24, 146, 0.7, 1], [70, 148, 2, 1]]); tan(p, 56, 90, 0.1, "aka", "みよしの"); },
  // 横にのびる枝
  10(p) { sakuji(p); miki(p, [[-8, 104], [20, 96], [46, 104], [72, 82], [106, 74]], 13, 6); miki(p, [[44, 102], [48, 76], [62, 52], [58, 36]], 7, 3); miki(p, [[24, 98], [30, 122], [22, 146]], 6, 3); sakuha(p, 66, 74, 0.7); sakuha(p, 72, 96, 2.4); for (const [x, y, s, r] of [[58, 42, 1.4, 0.1], [20, 84, 1.25, 0.5], [84, 78, 1.35, 0.3], [48, 100, 1.45, 0], [22, 140, 1.2, 0.6]]) sakura(p, x, y, s, r); tubos(p, [[70, 100, 1], [34, 62, 1], [30, 116, 1]]); tiru(p, [[88, 120, 0.8, 1], [70, 140, 2.2, 1], [52, 134, 1.2, 0.8]]); },
  // 上から垂れるしだれ桜
  11(p) { sakuji(p); miki(p, [[106, 20], [76, 40], [46, 38]], 11, 5); for (const L of [[[52, 38], [36, 60], [32, 96], [22, 130]], [[72, 42], [62, 72], [68, 108], [58, 146]], [[92, 30], [92, 66], [88, 100], [92, 128]]]) miki(p, L, 4.6, 2.2); for (const [x, y, s, r] of [[54, 42, 1.2, 0.3], [86, 48, 1.3, 0], [32, 80, 1.3, 0.6], [68, 90, 1.4, 0.1], [23, 128, 1.15, 0.2], [60, 138, 1.15, 0.4]]) sakura(p, x, y, s, r); tubos(p, [[92, 76, 1], [87, 98, 1.05], [93, 124, 1.1], [29, 106, 1], [66, 116, 1], [63, 64, 0.9]]); tiru(p, [[44, 118, 0.6, 1], [82, 146, 1.7, 0.9], [46, 98, 2.6, 0.8]]); },
};
