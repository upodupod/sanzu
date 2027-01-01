// 焚き火の絵。三途の川べりで、旅の2人が火にあたる。k は kit.js の道具箱
import { D, INK, book, clamp, disc } from "./kit.js";
import { Fighter } from "../leaders.js";
import { give, shed } from "../spare.js";
const { sin, PI, max, min } = Math, GO = "#ffcf2e", LIT = "#ff9a3a", X = 184, Y = 184;

/* ---- 火。5つの舌が、別々の速さで揺れる ---- */
const SITA = [[-0.78, 0.44], [-0.42, 0.75], [0, 1], [0.42, 0.8], [0.8, 0.5]];
const honoo = (x, y, w, h, t, n) => {
  const q = new Path2D(), tip = SITA.map(([u, v], i) => { const s = sin(t * (3.1 + i * 0.6) + i * 2.1 + n), e = sin(t * (6.3 + i) + i * 1.3 + n); return [x + w * (u * 0.72 + s * 0.1 * (0.5 + v)), y - h * v * (1 + e * 0.06 + s * 0.05), s]; }); let a = x - w * 0.52, b = y; q.moveTo(a, b);
  tip.forEach(([u, v, s], i) => {
    const d = b - v; q.bezierCurveTo(a - w * (i ? 0.1 : 0.42), b - d * 0.34, u - w * (0.13 + s * 0.05), v + d * 0.4, u, v); if (i === 4) return q.bezierCurveTo(u + w * 0.02, v + (y - v) * 0.4, x + w * 0.94, y - h * 0.16, x + w * 0.52, y);
    const [m, k] = tip[i + 1], c = (u + m) / 2 + w * 0.02, e = y - (y - max(v, k)) * 0.56; q.bezierCurveTo(u - w * 0.02 + s * w * 0.04, v + (e - v) * 0.5, c - w * 0.1, e + (v - e) * 0.04, c, e); a = c; b = e;
  });
  q.quadraticCurveTo(x, y + h * 0.12, x - w * 0.52, y); return q;
};
// 火の中にうかぶ顔
const KAO = [(p) => { p.d("M-14 -8C-10 -15 -3 -11 -3 -4C-6 2 -13 0 -14 -8Z M14 -8C10 -15 3 -11 3 -4C6 2 13 0 14 -8Z M-7 8C-6 1 6 1 7 8C8 20 -8 20 -7 8Z", "#8a0c04"); p.t("M-16 -14C-11 -20 -6 -18 -2 -13M16 -14C11 -20 6 -18 2 -13", "#8a0c04", 3); }, (p) => { p.t("M-15 -5C-12 -12 -5 -10 -3 -4M15 -5C12 -12 5 -10 3 -4", "#8a0c04", 4.6); p.d("M-13 5C-5 10 5 10 13 5C10 20 -10 20 -13 5Z", "#8a0c04"); p.d("M-8 8L-5 13L-2 9Z M8 8L5 13L2 9Z", "#ffe27a"); }];

/* ---- 旅の2人。腰から下は丸太のかげ ---- */
// 髪や布の揺れは重い。1こまに1人だけ描いて、落ち着いたあとの12枚を貯める。その先は12枚を行ったり来たり
const tabi = new Map(), KO = 12, NARE = 5; let turn = -1; const away = () => { for (const q of tabi.values()) { give(q.c); give(q.L); give(q.f.c); } tabi.clear(); }; shed(away);
const hito = (k, id, x, y, s, f) => {
  const { g, z, time: t } = k, W = 300, H = 200, w = Math.ceil(W * z), h = Math.ceil(H * z), key = [id, f, w].join(); let q = tabi.get(key);
  if (!q) { if (tabi.size > 3) away(); q = { f: new Fighter(id), c: Object.assign(document.createElement("canvas"), { width: w, height: h }), L: null, a: 0, n: 0, at: -9 }; tabi.set(key, q); }
  if (!q.a && (q.at < -8 || t < q.at || (t - q.at > 0.08 && turn !== t))) {
    const e = q.c.getContext("2d"), dt = q.at < -8 ? 0 : clamp(t - q.at, 0, 0.1); q.at = turn = t; e.setTransform(1, 0, 0, 1, 0, 0); e.globalCompositeOperation = "source-over"; e.clearRect(0, 0, w, h); e.setTransform(z, 0, 0, z, 0, 0); q.f.draw(e, W / 2, H + 104 * s, s, f < 0, dt, { rim: LIT, rimw: 9, drop: null });
    // 火の側は明るく、背中は夜の色
    e.setTransform(z, 0, 0, z, 0, 0); e.globalCompositeOperation = "source-atop"; const l = e.createLinearGradient(W / 2 - f * 74, 0, W / 2 + f * 62, 40); l.addColorStop(0, "rgba(14,4,38,.86)"); l.addColorStop(0.45, "rgba(30,6,40,.42)"); l.addColorStop(0.75, "rgba(120,30,20,.06)"); l.addColorStop(1, "rgba(255,150,40,.34)"); e.fillStyle = l; e.fillRect(0, 0, W, H);
    const i = q.n++ - NARE; if (i >= 0) { q.L ||= Object.assign(document.createElement("canvas"), { width: w * 3, height: h * 4 }); q.L.getContext("2d").drawImage(q.c, (i % 3) * w, (i / 3 | 0) * h); if (i === KO - 1) q.a = 1; }
  }
  if (!q.a) return g.drawImage(q.c, x - W / 2, y - H, W, H);
  const m = (KO - 1 + Math.floor(Math.abs(t - q.at) * 9)) % (KO * 2 - 2), i = m < KO ? m : KO * 2 - 2 - m; g.drawImage(q.L, (i % 3) * w, (i / 3 | 0) * h, w, h, x - W / 2, y - H, W, H);
};

/* ---- 置いてある物 ---- */
// 腰かけの丸太。f: 火の側
const maruta = (p, x, y, w, f, seed) => p.at(x, y, 0, () => { const a = w / 2; p.wood(D`M${-a} -11 C${-a * 0.4} -14 ${a * 0.4} -14 ${a} -11 L${a} 10 C${a * 0.4} 13 ${-a * 0.4} 13 ${-a} 10Z`, "#5a3024", { gap: 5, lw: 3.4, sh: 6, seed }); p.t(D`M${-a * 0.7} -10 Q0 -13 ${a * 0.96} -9`, LIT, 3.4, "in"); p.s(disc(a, 0, 7, 11), "#d8945a", { lw: 3, sh: 3 }); p.l(disc(a, 0, 4, 6.6), "#8a4a24", 1.5); p.l(disc(a, 0, 1.6, 2.8), "#8a4a24", 1.4); p.t(D`M${a - 5} -7 C${a - 2} -11 ${a + 3} -11 ${a + 5} -6`, "#ffe0a0", 1.8); p.s(D`M${-a * 0.3} -12 l-5 -10 l7 -3 l5 12Z`, "#4a261c", { lw: 2.6, sh: 2 }); }, f, 1);
// 串の魚
const sakana = (p, x, y, a, s, f) => p.at(x, y, a, () => {
  p.t("M0 6L0 -74", INK, 5, "flat"); p.t("M0 6L0 -74", "#d8a45a", 2.2, "flat"); p.s("M0 -66C10 -60 12 -44 8 -30C6 -22 3 -18 1 -15L10 -5C4 -4 -4 -4 -10 -5L-1 -15C-6 -20 -10 -30 -9 -42C-9 -54 -6 -62 0 -66Z", "#8fa0a8", { lw: 2.8, sh: 4, hi: 1.6 }); p.d("M1 -62C8 -56 9 -42 6 -31C4 -25 2 -21 1 -19Z", "#e8a04a"); p.t("M-7 -46L5 -42M-8 -38L6 -34M-6 -30L5 -26", "#4a1c10", 2.8); p.t("M-7 -53C-3 -50 3 -50 7 -53", INK, 1.8); p.f(disc(-1, -57, 2.6), "#fff", 1.5); p.d(disc(-0.6, -57, 1.1), INK); p.t("M7 -56C10 -48 10 -38 7 -28", "#ffe9a8", 2.2);
}, s * f, s);
const tetsubin = (p, x, y, s) => p.at(x, y, 0, () => { p.l("M-13 -20C-14 -42 14 -42 13 -20", INK, 6); p.l("M-13 -20C-14 -42 14 -42 13 -20", "#6a4a4a", 2.6); p.s("M-15 -17L-28 -26L-31 -21L-18 -7Z", "#2c2430", { lw: 2.8, sh: 3 }); p.s("M-14 -20C-22 -16 -23 -3 -14 0L14 0C23 -3 22 -16 14 -20Z", "#362c3c", { lw: 3, sh: 5, light: 0.9 }); p.x("M-14 -20C-22 -16 -23 -3 -14 0L14 0C23 -3 22 -16 14 -20Z", "dot", "#6a5a72", 6, { a: 0.8 }); p.s("M-11 -20C-9 -26 9 -26 11 -20Z", "#362c3c", { lw: 2.6, sh: 2 }); p.f(disc(0, -26, 3), GO, 2); p.t("M-17 -4C-20 -9 -18 -15 -14 -18M-10 -1L8 -1", LIT, 2.6); }, s);
const dokuro = (p, x, y, s, a) => p.at(x, y, a, () => { p.s("M-13 -10C-15 -26 -6 -30 0 -30C8 -30 15 -24 13 -10C12 -6 8 -6 8 -3L7 1L-7 1L-8 -3C-8 -6 -12 -6 -13 -10Z", "#e6d8b8", { lw: 3, sh: 4 }); p.d("M-10 -13C-10 -19 -3 -19 -2 -13C-3 -8 -9 -8 -10 -13Z M10 -13C10 -19 3 -19 2 -13C3 -8 9 -8 10 -13Z", "#1a0610"); p.d(disc(-6, -13, 1.7), "#ff5a1a"); p.d(disc(6, -13, 1.7), "#ff5a1a"); p.d("M0 -9L2 -5L-2 -5Z", "#1a0610"); p.t("M-4 -2L-4 1M0 -2L0 1M4 -2L4 1", INK, 1.5, "flat"); p.t("M-9 -22C-6 -27 -1 -28 4 -27", "#fff", 2.4); }, s);
// ふろしきの荷、笠、杖
const ni = (p, x, y) => p.at(x, y, 0, () => {
  p.t("M30 8L-8 -112", INK, 9, "flat"); p.t("M30 8L-8 -112", "#a8703a", 5, "flat"); p.t("M26 0L-9 -110", "#ffd08a", 1.6, "flat"); p.l(disc(-11, -120, 9, 10), INK, 6.4); p.l(disc(-11, -120, 9, 10), GO, 3); p.l(disc(-18, -112, 3.4), INK, 3.6); p.l(disc(-18, -112, 3.4), GO, 1.6); p.l(disc(-4, -110, 3.4), INK, 3.6); p.l(disc(-4, -110, 3.4), GO, 1.6);
  const F = "M-34 0C-42 -20 -30 -38 -6 -42C22 -44 42 -26 36 -2C30 6 -28 8 -34 0Z"; p.cloth(F, "#1f7a5a", "seig", "rgba(210,255,220,.5)", 9, { sh: 9 }); p.t("M-4 -40C-14 -28 -24 -20 -34 -14M2 -40C12 -30 24 -22 35 -18M-2 -38C-4 -24 -8 -10 -12 2", "rgba(4,20,24,.6)", 3.2, "out"); p.s("M-4 -40C-20 -58 -32 -50 -28 -42C-24 -36 -12 -36 -4 -40Z", "#2a9a70", { lw: 2.8, sh: 3 }); p.s("M0 -40C10 -60 28 -56 26 -46C24 -38 10 -36 0 -40Z", "#2a9a70", { lw: 2.8, sh: 3 }); p.f(disc(-2, -41, 5, 4.4), "#2a9a70", 2.6); p.t("M-35 -6C-38 -20 -30 -32 -14 -38", LIT, 3.2);
  p.at(-26, -9, -0.34, () => { p.s("M-37 9C-27 -8 -9 -24 0 -26C9 -24 27 -8 37 9C24 19 -24 19 -37 9Z", "#d8a45a", { lw: 3.2, sh: 7 }); p.t("M-2 -24L-29 11M-1 -24L-16 15M0 -24L0 16M1 -24L16 15M2 -24L29 11", "#7a4418", 1.7); p.t("M-11 -16C-5 -12 5 -12 11 -16M-21 -6C-9 1 9 1 21 -6M-30 3C-14 12 14 12 30 3", "#7a4418", 1.6); p.t("M-33 7C-24 -8 -10 -20 -2 -23", "#fff0c0", 3.2); p.s("M-5 -25C-4 -31 4 -31 5 -25C3 -22 -3 -22 -5 -25Z", "#c8142a", { lw: 2.4, sh: 2 }); });
});
// 目と口のある古木
const furuki = (p) => {
  const T = "M-120 214C-84 200 -66 176 -62 130C-58 80 -74 30 -96 -150L-14 -150C-22 -70 -18 -20 -2 12C14 -8 40 -26 84 -34L88 -26C54 -14 26 10 14 46C8 84 16 130 30 158C40 178 56 188 76 196L30 200L8 186L-10 214Z";
  p.s(T, "#2a1622", { lw: 3.8, sh: 14, dark: 0.6, light: 0.5 }); p.in(T, () => { for (let i = 0; i < 15; i++) { const x = -92 + i * 8; p.t(D`M${x - 14} -150C${x - 4} -60 ${x + 10} 20 ${x * 0.72 + 6} 90 C${x * 0.7 + 4} 130 ${x * 0.8 + 6} 170 ${x * 1.3 + 14} 210`, i % 3 ? "#160a14" : "#4e2c38", 2 + (i % 4)); } p.soft(26, 130, 74, "#ff7a1e", 0.5, 1.4); });
  p.t("M-8 -40C-10 -10 0 14 8 30C6 70 8 110 22 148C30 168 42 182 62 192", LIT, 4.6); p.t("M12 26C28 4 52 -14 84 -26", LIT, 3); for (const [d, w] of [["M58 -26C70 -48 92 -54 112 -50", 6], ["M34 -10C36 -40 54 -62 80 -80", 7], ["M58 -50C54 -66 60 -80 70 -92", 4], ["M84 -31C104 -30 118 -20 126 -6", 5]]) { p.t(d, INK, w + 4, "out"); p.t(d, "#2a1622", w, "out"); }
  p.d("M-34 74C-26 56 -10 56 -6 70C-10 84 -28 88 -34 74Z M2 70C8 58 16 56 18 66C18 78 6 84 2 70Z", "#0a0308"); p.t("M-40 64C-30 46 -12 46 -4 58M0 58C6 48 14 46 20 52", INK, 5); p.d("M-30 112C-18 100 4 98 16 104C18 120 10 138 -6 140C-20 138 -30 126 -30 112Z", "#0a0308"); p.d("M-24 109L-18 119L-13 105Z M-8 103L-3 115L2 102Z M8 103L10 112L14 104Z M-14 138L-9 126L-4 140Z", "#8a5a4a"); p.t("M-34 110C-20 94 6 92 20 100M-28 122C-24 136 -12 146 0 144", INK, 3.4); p.t("M-14 86C-18 94 -14 98 -8 97", INK, 3.4);
};

const takibi = (g, t, k) => {
  const yu = 0.5 + 0.5 * sin(t * 7.3) * sin(t * 3.1), ids = k.ids, two = ids.length > 1;
  k.layer("奥", (p) => {
    p.sky(["#05030d", "#120a2c", "#2c1450", "#6a1f52", "#c8463a"], { y1: 142, seed: 23, streak: 0.7 }); for (let i = 0; i < 46; i++) p.d(disc(-160 + ((i * 97.3) % 680), -140 + ((i * 57.7) % 180), 0.7 + (i % 3) * 0.45), i % 4 ? "rgba(255,240,220,.75)" : "#ffb0a0"); p.moon(236, 40, 30, "#ffe6a8", { halo: 3.4, seed: 5 });
    p.cloud(322, 72, 150, "#2a1444", { seed: 4, curl: "#7a3a6a" }); p.cloud(104, 20, 170, "#1c0e34", { seed: 7, curl: "#5a2a5a" }); p.cloud(430, 26, 190, "#1c0e34", { seed: 9, curl: "#5a2a5a" }); p.cloud(-70, 60, 200, "#22103c", { seed: 6, curl: "#5a2a5a" });
    p.ridge(122, 74, "#4a1a4c", 12, { fog: "#a83a4a", fh: 40, hatch: "#6a2a5a" }); p.ridge(126, 44, "#241036", 6, { fog: "#6a2448", fh: 26, n: 12 }); p.torii(150, 126, 34, { lw: 2.2, col: "#e8203a", plate: 0 }); p.d("M-170 123C0 118 220 121 530 122L530 130L-170 130Z", "#160920");
  });
  k.water(124, ["#4a2058", "#331a50", "#241240"], { amp: 1.8, gap: 9, foam: "rgba(255,180,150,.6)", sp: 0.7 }); k.gleam(236, 126, 26, "rgba(255,214,140,.9)", { n: 5, h: 20, a: 0.55 });
  // 流し灯籠
  for (let i = 0; i < 4; i++) { const x = ((t * 5 + i * 133) % 560) - 90, y = 133 + (i % 2) * 9 + sin(t * 1.4 + i) * 1; k.light(x, y - 5, 17, "rgba(255,150,50,.8)", 0.8, i); k.part("灯", x, y, sin(t * 1.2 + i) * 0.06, (p) => { p.f("M-5 0L-4 -11L4 -11L5 0Z", "#ffd27a", 2); p.d("M-2 -1L-1.6 -8L1.6 -8L2 -1Z", "#fffbe0"); p.t("M-8 1L8 1", INK, 3.6, "flat"); }, 0.9 + (i % 2) * 0.4); }
  k.layer("岸", (p) => {
    p.ground(152, "#3a1a26", "earth", { top: "#5a2a30", hi: "rgba(255,170,90,.34)", lo: "rgba(16,3,18,.6)", seed: 14 }); for (const [x, y, h, i] of [[96, 156, 20, 1], [238, 155, 22, 2], [272, 157, 16, 3], [206, 154, 14, 4], [-10, 160, 24, 5], [330, 156, 26, 6], [430, 158, 30, 7]]) p.grass(x, y, h, i % 2 ? "#1c0c1c" : "#2a1222", i); p.soft(X, 190, 190, "#ff7a1e", 0.62, 0.3); p.soft(X, 188, 96, "#ffd27a", 0.6, 0.26);
    p.tree(388, 196, 250, { seed: 8, w: 30, a: -0.16, col: "#2a1622", hi: "#7a3a30" }); p.at(-8, 0, 0, () => furuki(p));
    for (const [x, y, s, a] of [[414, 178, 60, 0.08], [446, 184, 74, -0.05]]) p.tomb(x, y, s, { col: "#4a3450", a, seed: x });
  });
  // 古木の目。火を見ている
  if (!k.shut(2, 5.1)) { k.light(-28, 72, 24, "rgba(255,140,30,.7)", 0.9, 5); for (const [x, y, r] of [[-26, 72, 5.4], [3, 69, 4.2]]) { k.d(disc(x, y, r), GO); k.d(disc(x + 1.6 + sin(t * 0.7) * 1.4, y + 0.8, r * 0.34, r * 0.8), "#1a0408"); } }
  k.part("提灯", 352, 6, sin(t * 1.1) * 0.07, (p) => { p.at(0, 0, 0, () => p.lamp(15, { col: "#e8203a" })); }); k.light(352, 32, 56, "rgba(255,80,40,.55)", 0.8, 2);
  k.light(X, 140, 190, "rgba(255,110,24,.34)", 1, 1); k.mist(150, "rgba(150,70,120,.5)", 0.34, 4, 6, 16);
  // 2人と、腰かけ。1人旅の時は荷だけが向かいにある
  if (ids[0]) hito(k, ids[0], 84, 164, 0.44, 1); if (two) hito(k, ids[1], 286, 164, 0.44, -1);
  k.layer("腰かけ", (p) => { maruta(p, 82, 166, 104, 1, 3); maruta(p, 288, 166, 100, -1, 6); p.rock(17, 180, 42, 34, "#5a3a3a", { seed: 9, lw: 3.2, moss: "#3a5a3a" }); p.t("M22 149C30 152 35 160 37 170", LIT, 3); });
  // 火の奥の石と薪
  k.layer("薪奥", (p) => { for (const [x, y, w, h, i] of [[134, 180, 24, 15, 1], [154, 174, 24, 14, 2], [214, 174, 24, 14, 3], [236, 180, 24, 15, 4]]) p.rock(x, y, w, h, "#7a4a44", { seed: i, lw: 2.8 }); for (const [a, c] of [[-0.42, "#4a2018"], [0.44, "#3c1a16"]]) p.at(X, 180, a, () => p.wood("M-50 -6L50 -6L50 6L-50 6Z", c, { gap: 4, lw: 3.2, sh: 3 })); }, { box: [100, 130, 170, 80] });
  k.haze(X + 4, 72, 120, "rgba(150,110,140,.5)", { n: 6, r: 15, a: 0.4, sp: 0.13, wind: 34 });
  // 炎。外から赤、橙、金、白
  k.light(X, 128, 96 + yu * 8, "rgba(255,120,20,.75)", 0.8); const f0 = honoo(X, Y, 52, 122, t, 0); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(f0); g.fillStyle = "#d81c0c"; g.fill(f0); for (const [w, h, c, n, d] of [[45, 104, "#ff5a10", 0.4, 0], [36, 83, "#ff9a18", 0.9, 1], [27, 60, "#ffd23a", 1.5, 2], [17, 36, "#fff4b8", 2.2, 2]]) { g.fillStyle = c; g.fill(honoo(X, Y - d, w, h, t * 1.06, n)); }
  for (let i = 0; i < 2; i++) { const q = (t * 0.2 + i / 2) % 1; k.op(min(1, sin(q * PI) * 3), () => k.part("顔" + i, X + (i ? 15 : -15) * (1 - q * 0.6) + sin(t * 1.7 + i * 2) * 2, 169 - q * 50, sin(t * 1.2 + i) * 0.2, KAO[i], 0.98 - q * 0.26)); }
  // ちぎれて飛ぶ炎
  for (let i = 0; i < 5; i++) { const q = (t * 0.8 + i * 0.2) % 1, x = X + sin(i * 2.4) * 30 + sin(t * 3 + i) * 5, y = 108 - (i % 3) * 14 - q * 46, s = (1 - q) * (5 + (i % 3) * 1.6); g.beginPath(); g.moveTo(x, y - s * 2.2); g.quadraticCurveTo(x + s * 1.2, y, x, y + s); g.quadraticCurveTo(x - s * 1.3, y, x, y - s * 2.2); g.lineWidth = 2.4; g.strokeStyle = INK; g.stroke(); g.fillStyle = i % 2 ? "#ff7a14" : "#ffb31e"; g.fill(); }
  k.embers(26, "#ffb84a", { x: X, w: 170, y0: 170, h: 190, r: 1.8, sp: 0.24 });
  // 手前の薪、石、魚、鉄瓶、荷
  k.layer("手前", (p) => {
    p.at(X, 188, 0.1, () => { p.wood("M-46 -7L44 -7L44 6L-46 6Z", "#4a2018", { gap: 4, lw: 3.4, sh: 4 }); p.t("M-30 -2L-14 1L2 -3L18 1L34 -2M-12 1L-8 5M18 1L22 5", "#ff5a10", 3); p.t("M-28 -2L-14 1L2 -3L18 1L32 -2", "#ffe07a", 1.2); p.s(disc(-46, -0.5, 5, 7), "#ff8a2a", { lw: 3, sh: 2 }); p.d(disc(-46, -0.5, 2.6, 4), "#fff0a0"); });
    for (const [x, y, w, h, i] of [[126, 196, 30, 20, 5], [152, 204, 34, 20, 6], [218, 204, 34, 20, 8], [244, 196, 28, 19, 9]]) { p.rock(x, y, w, h, "#6a4a52", { seed: i, lw: 3.2 }); p.t(D`M${x - w * 0.34} ${y - h * 0.78} Q${x} ${y - h * 1.02} ${x + w * 0.34} ${y - h * 0.76}`, "#ffb45a", 3); } dokuro(p, 185, 207, 0.84, 0.06);
    sakana(p, 118, 200, 0.24, 0.86, 1); sakana(p, 99, 204, 0.2, 0.78, 1); sakana(p, 254, 200, -0.24, 0.86, -1); tetsubin(p, 284, 200, 0.92); p.rock(284, 208, 40, 11, "#5a3a42", { seed: 12, lw: 3 });
    ni(p, 344, 200); p.at(48, 204, 0, () => p.jug(38, { col: "#e8dcc8", band: "#c8142a" })); p.at(70, 206, 0, () => p.bowl(24, { col: "#d8182c" }));
    p.higan(18, 262, 44, {}); p.higan(-14, 268, 60, { lean: 0.1 }); p.higan(352, 266, 50, { lean: -0.1 }); p.higan(384, 268, 38, {}); for (let i = 0; i < 9; i++) p.grass(-150 + i * 82, 290, 40 + (i % 3) * 12, "#0e0510", i + 20); p.vig("#05020a", 0.8, { x: 184, y: 128, r: 350, q: 0.78 });
  });
  k.smoke(262, 178, 44, "rgba(255,240,230,.75)", { n: 3, w: 5, sp: 0.4 }); k.light(X, 176, 120, "rgba(255,130,30,.3)", 0.6 + yu * 0.4, 3);
};
export default book({ takibi });
