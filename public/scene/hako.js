// 秘宝を選ぶ所の絵。蔵の大きな宝箱がきしんで開き、光の中から秘宝が浮かぶ。餞別の時は箱の代わりに大天狗
// 秘宝の置き場と大きさもここで決める。いまの様子は ids で受け取る: { L: 秘宝, R: 位, sel: 選んだ番号, pal: 相棒の番号, gone: 手に渡った番号, t0: 始まり, art(k, px), mid(g, x, y, h, t) }
import { D, INK, Kit, book, clamp, disc, seeded } from "./kit.js";
import { empty, shed } from "../spare.js";
const { sin, cos, PI, abs, min, max, exp } = Math;
const GO = "#ffc832", GD = "#c8801a", GL = "#fff0a8", RE = "#d8142e", UR = "#1a0d18", X = 180, seq = (n) => Array.from({ length: n }, (_, i) => i);
const back = (k) => 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2, soft = (k) => k * k * (3 - 2 * k);

/* ---- 金の山と、刺さっている宝 ---- */
const koban = (p, x, y, s, a, q = 1, c = GO) => p.at(x, y, a, () => { const d = disc(0, 0, 11, 7 * q); p.s(d, c, { lw: 2.4, sh: 2.4, hi: 1.8, light: 0.9 }); p.in(d, () => p.t("M-6 -7V7M-2 -7V7M2 -7V7M6 -7V7", "rgba(140,70,0,.5)", 1.2, "flat")); p.t(D`M-8 ${-2 * q}Q-5 ${-5.4 * q} 0 ${-5.6 * q}`, "#fffbe0", 1.7); }, s);
const zeni = (p, x, y, s, a, q = 1) => p.at(x, y, a, () => { p.s(disc(0, 0, 8, 8 * q), "#f0a52a", { lw: 2.4, sh: 2.4, light: 0.9 }); p.d(D`M-2.4 ${-2.4 * q}H2.4V${2.4 * q}H-2.4Z`, INK); p.t(D`M-5.6 ${-2 * q}Q-4 ${-5.4 * q} 0 ${-5.8 * q}`, "#fff3c0", 1.5); }, s);
// まんなか下が (x,y)。h: 高さ
const yama = (p, x, y, w, h, sd) => {
  const r = seeded(sd), top = (u) => h * max(0, 1 - abs(u) ** 1.7), P = seq(15).map((i) => { const u = i / 7 - 1; return [x + (u * w) / 2, y - top(u) - (r() - 0.5) * 5]; }), d = D`M${x - w / 2} ${y + 8}` + P.map((q) => D`L${q[0]} ${q[1]}`).join("") + D`L${x + w / 2} ${y + 8}Z`;
  p.s(d, GD, { lw: 3.6, sh: 12, dark: 0.6 }); const L = []; for (let i = 0; i < w * h * 0.0125; i++) { const u = r() * 2 - 1, v = r(); L.push([x + (u * w) / 2.15, y + 4 - top(u) * v, v, r()]); } L.sort((a, b) => a[1] - b[1]);
  for (const [a, b, v, n] of L) n < 0.3 ? zeni(p, a, b, 0.7 + n, n * 9, 0.55 + n) : koban(p, a, b, 0.66 + n * 0.4, (n - 0.6) * 2.4, 0.62 + n * 0.4, n > 0.8 ? "#ffdf6a" : v < 0.35 ? "#e09a22" : GO);
  p.in(d, () => p.soft(x + w * 0.3 * (x < X ? -1 : 1), y, w * 0.6, "rgba(30,4,40,.9)", 0.8));
};
const kabuto = (p) => { // 兜
  for (const f of [1, -1]) p.at(0, 0, 0, () => { p.s("M4 -40C18 -48 30 -66 26 -92C40 -74 36 -44 12 -28Z", GO, { lw: 3, sh: 4 }); p.s("M14 -16C30 -18 42 -8 46 8L34 12C30 2 22 -4 12 -4Z", RE, { lw: 3, sh: 4 }); p.t("M20 -12C30 -10 36 -2 40 8", GO, 2); }, f, 1);
  const d = "M-32 -8C-34 -38 -18 -54 0 -54C18 -54 34 -38 32 -8C12 -16 -12 -16 -32 -8Z"; p.s(d, "#2a2440", { lw: 3.6, sh: 8, light: 0.9 }); p.in(d, () => { p.t("M0 -56V-10M-14 -54C-20 -40 -22 -24 -20 -8M14 -54C20 -40 22 -24 20 -8", "#8a86b8", 2, "flat"); }); p.s("M-36 -6C-14 -20 14 -20 36 -6L33 3C12 -9 -12 -9 -33 3Z", "#3a3258", { lw: 3, sh: 3 }); p.s(disc(0, -26, 9), GO, { lw: 2.8, sh: 3 }); p.d(disc(0, -26, 3.6), RE);
};
const tsubo = (p) => { const d = "M-9 -58L9 -58C8 -50 12 -48 20 -42C34 -30 30 -8 16 0L-16 0C-30 -8 -34 -30 -20 -42C-12 -48 -8 -50 -9 -58Z"; p.s(d, "#eef0f4", { lw: 3.4, sh: 9 }); p.in(d, () => { p.x("M-34 -36H34V-10H-34Z", "seig", "#2a5ad0", 7, { w: 2 }); p.t("M-40 -38H40M-40 -8H40", "#2a5ad0", 3, "flat"); }); p.l(d, INK, 3); p.s("M-13 -64H13V-57H-13Z", "#dfe4f0", { lw: 2.8, sh: 2 }); p.t("M-20 -32C-24 -24 -23 -14 -18 -8", "#fff", 3.4); }; // 染付の壺
const sango = (p) => { const L = ["M0 0C-2 -20 4 -34 0 -62", "M0 -18C-12 -26 -20 -36 -22 -54", "M-15 -34C-24 -36 -32 -40 -36 -50", "M1 -30C12 -36 22 -46 22 -66", "M14 -42C24 -44 32 -50 34 -60"]; for (const d of L) p.t(d, INK, 13, "out"); for (const d of L) p.t(d, "#ff4a4a", 8, "out"); for (const d of L) p.t(d, "#ffb0a0", 2, "out"); p.s("M-20 0L-15 -9H15L20 0Z", "#3a2030", { lw: 2.8, sh: 2 }); }; // さんご
const katana = (p, c) => { p.s("M-4 -10H4V60H-4Z", UR, { lw: 2.8, sh: 2.4 }); p.s("M-9 -16H9V-10H-9Z", GO, { lw: 2.4, sh: 2 }); const d = "M-4 -16H4V-52H-4Z"; p.s(d, c, { lw: 2.8, sh: 2 }); p.in(d, () => p.t("M-5 -20L5 -28L-5 -36L5 -44L-5 -52M5 -20L-5 -28L5 -36L-5 -44L5 -52", "#fff2d8", 1.8, "flat")); p.s("M-5 -52H5V-58H-5Z", GO, { lw: 2.2, sh: 1.6 }); };
const maki = (p, c) => { p.s("M-26 -8H26V8H-26Z", c, { lw: 3, sh: 4 }); p.x("M-26 -8H26V8H-26Z", "sip", "rgba(255,220,130,.5)", 8, { w: 1.2 }); p.s("M-5 -9H5V9H-5Z", RE, { lw: 2, sh: 2 }); for (const f of [-1, 1]) p.s(D`M${f * 26} -5H${f * 32}V5H${f * 26}Z`, GO, { lw: 2.4, sh: 2 }); }; // 巻物

/* ---- 蔵の中 ---- */
const kura = (p) => {
  p.sky(["#0e0410", "#260a1c", "#4a1226", "#2a0a16"], { y0: -150, y1: 240, seed: 4, streak: 0.3 }); p.x("M-170 -150H530V240H-170Z", "st", "rgba(6,1,6,.55)", 27, { w: 2.4 }); p.x("M-170 -150H530V240H-170Z", "st", "rgba(255,150,110,.06)", 27, { w: 1.4, ox: 3 });
  // 壁の大きな三つ巴
  p.op(0.85, () => { p.l(disc(X, 88, 104), "#6a1428", 9); p.l(disc(X, 88, 92), "#4a0e20", 3); for (let i = 0; i < 3; i++) p.at(X, 88, i * 2.094 + 0.5, () => p.d("M3 -6C28 -8 46 -34 30 -58C12 -76 -24 -70 -44 -42C-24 -52 -12 -46 -10 -32C-8 -18 -8 -10 3 -6Z", "#5c1124"), 1.12); });
  p.soft(X, 110, 210, "rgba(255,110,50,.34)");
  // 格子の窓。外は青い月夜
  for (const x of [-96, 456]) { p.s(`M${x - 40} -6H${x + 40}V92H${x - 40}Z`, "#3a5a9a", { lw: 6, sh: 0 }); p.soft(x + 10, 24, 46, "rgba(220,236,255,.95)"); for (const i of [-24, -8, 8, 24]) p.wood(`M${x + i - 4} -6H${x + i + 4}V92H${x + i - 4}Z`, "#2a1218", { dir: 0, gap: 3, lw: 2.4, sh: 2 }); p.l(`M${x - 42} -8H${x + 42}V94H${x - 42}Z`, "#2a1218", 7); p.l(`M${x - 46} -12H${x + 46}V98H${x - 46}Z`, INK, 3); }
  // 柱と梁
  for (const [x, w] of [[-30, 15], [390, 15]]) { p.wood(`M${x - w} -150H${x + w}V236H${x - w}Z`, "#571522", { dir: 0, gap: 6, lw: 4, sh: 9 }); for (const y of [60, 204]) { p.s(`M${x - w - 2} ${y}H${x + w + 2}V${y + 13}H${x - w - 2}Z`, GO, { lw: 3, sh: 4 }); for (const i of [-1, 0, 1]) p.d(disc(x + i * 9, y + 6.5, 2), "#7a3c08"); } }
  p.wood("M-172 -160H532V-14H-172Z", "#36101c", { gap: 13, lw: 4 }); p.wood("M-172 -16H532V4H-172Z", "#6a1a28", { gap: 6, lw: 4, sh: 5 }); for (let x = -140; x < 540; x += 64) { p.s(`M${x - 11} -16h22v20h-22Z`, GO, { lw: 2.8, sh: 4 }); p.d(disc(x, -6, 3), "#7a3c08"); }
  p.shime(28, 8, 332, 8, 11, 15, { n: 4, s: 0.78 });
  // 床と両わきの宝
  p.ground(216, "#3a1522", "plank", { seed: 7 }); p.soft(X, 262, 170, "rgba(0,0,0,.75)", 1, 0.3);
};
const takara = (p) => {
  yama(p, -52, 226, 190, 62, 3); yama(p, 412, 226, 190, 62, 8);
  p.at(-64, 190, -0.3, () => katana(p, "#2a4ac0"), 1.05); p.at(-6, 196, 0.34, () => katana(p, RE), 0.95); p.at(22, 214, 0, () => tsubo(p), 0.92); p.at(-38, 196, -0.06, () => kabuto(p), 0.84); p.at(420, 190, 0.3, () => katana(p, "#1f8a5a"), 1.05); p.at(394, 200, 0, () => sango(p), 1); p.at(336, 212, 0.1, () => tsubo(p), 0.7); p.at(360, 218, -0.3, () => maki(p, "#2a6a4a"), 0.9);
  yama(p, -26, 250, 168, 40, 21); yama(p, 388, 250, 168, 40, 33); p.at(44, 246, 0.24, () => maki(p, "#3a2a8a"), 0.86);
};

/* ---- 宝箱。ちょうつがいは奥のふち (180,176)。ふたは本物と同じに、奥を軸に立ち上がる ---- */
const YB = 176, OKU = 70, ATSU = 40, W = 102, ky = (z, h) => YB + z * 0.26 - h * 0.966;
const kazari = (p, x, y, fx, fy, s = 1) => p.at(x, y, 0, () => { p.s("M0 0H34C32 7 25 9 21 8C22 14 16 20 8 21C9 25 7 32 0 34Z", GO, { lw: 2.8, sh: 3.4 }); p.t("M6 24C6 14 14 6 24 5M6 12C10 12 12 9 12 6", "#8a4408", 1.8, "out"); p.d(disc(6, 6, 2.2), "#8a4408"); }, fx * s, fy * s); // すみの金具
const oni = (p) => { // 錠前の鬼
  for (const f of [1, -1]) p.at(0, 0, 0, () => p.s("M9 -20C14 -27 15 -34 12 -42C24 -36 28 -24 20 -12Z", "#fff0c8", { lw: 3, sh: 4 }), f, 1); const d = "M-25 -8C-26 -24 -12 -27 0 -23C12 -27 26 -24 25 -8C31 6 22 24 0 26C-22 24 -31 6 -25 -8Z"; p.s(d, GO, { lw: 3.6, sh: 7, deep: 0.3, light: 0.9 });
  p.d("M-23 -10C-14 -17 -6 -13 -2 -4L-5 4C-12 6 -19 3 -23 -2Z M23 -10C14 -17 6 -13 2 -4L5 4C12 6 19 3 23 -2Z", INK); for (const f of [-1, 1]) p.d(disc(f * 12, -1.6, 3.6, 2.8), "#ff3a1a"); p.t("M-24 -9C-15 -16 -7 -12 -1 -3M24 -9C15 -16 7 -12 1 -3", "#ffe27a", 4.4, "out"); p.s("M-8 7C-9 0 -4 -3 0 -3C4 -3 9 0 8 7C5 11 -5 11 -8 7Z", "#ffe27a", { lw: 2.2, sh: 2 }); const m = "M-18 11C-8 15 8 15 18 11C17 22 9 24 0 24C-9 24 -17 22 -18 11Z"; p.f(m, "#3a0410", 2.4); p.f("M-15 11.6L-8 13L-11 21Z M15 11.6L8 13L11 21Z", "#fff6e0", 1.6); p.t("M-20 -15C-14 -20 -8 -20 -4 -18", "#fffbe0", 2.4);
};
const hontai = (p) => { // 箱の手前
  const A = W, B = W - 7, d = `M${-A} -72H${A}L${B} 0H${-B}Z`; p.s(d, UR, { lw: 5, sh: 12, light: 0.9 });
  p.in(d, () => { for (const f of [-1, 1]) { const q = f < 0 ? `M${-A + 12} -60H-34V-10H${-B + 8}Z` : `M34 -60H${A - 12}L${B - 8} -10H34Z`; p.d(q, "#a8102a"); p.x(q, "asa", "rgba(255,196,80,.5)", 17, { w: 1.3 }); p.in(q, () => { p.soft(f * 70, -4, 50, "rgba(40,0,40,.85)"); p.soft(f * 62, -66, 50, "rgba(255,190,90,.5)"); }); p.l(q, GO, 5); p.l(q, INK, 2); } });
  p.l(d, INK, 4.6); p.s(`M${-A - 4} -78H${A + 4}V-64H${-A - 4}Z`, GO, { lw: 3.4, sh: 5, light: 0.9 }); for (let i = -4; i < 5; i++) if (abs(i) > 0) p.d(disc(i * 22, -71, 2.6), "#8a4408"); p.t(`M${-A} -75H${A}`, "#fffbe0", 1.8, "both");
  p.s(`M${-B - 5} -9H${B + 5}V4H${-B - 5}Z`, GO, { lw: 3.4, sh: 4 }); kazari(p, -A + 3, -62, 1, 1); kazari(p, A - 3, -62, -1, 1); kazari(p, -B + 1, -8, 1, -1, 0.9); kazari(p, B - 1, -8, -1, -1, 0.9);
  for (const f of [-1, 1]) { p.s(`M${f * (B + 2)} 2l${f * 8} 12H${f * (B - 16)}V2Z`, GD, { lw: 3, sh: 3 }); } p.at(0, -35, 0, () => oni(p), 1.1);
};
const mae = (p) => { const d = `M${-W} 0V${-ATSU}H${W}V0Z`; p.s(d, UR, { lw: 5, sh: 9, light: 0.9 }); p.in(d, () => { const q = `M${-W + 11} -9V${-ATSU + 9}H${W - 11}V-9Z`; p.d(q, "#a8102a"); p.x(q, "asa", "rgba(255,196,80,.5)", 17, { w: 1.3 }); p.l(q, GO, 5); p.l(q, INK, 2); }); p.l(d, INK, 4.6); for (const x of [-58, 0, 58]) { p.s(`M${x - 9} 2V${-ATSU - 2}H${x + 9}V2Z`, GO, { lw: 3, sh: 4 }); p.d(disc(x, -ATSU + 8, 2.4), "#8a4408"); p.d(disc(x, -9, 2.4), "#8a4408"); } p.s(`M${-W - 3} 5V-5H${W + 3}V5Z`, GO, { lw: 3.2, sh: 3 }); kazari(p, -W + 1, -ATSU + 1, 1, 1, 0.9); kazari(p, W - 1, -ATSU + 1, -1, 1, 0.9); }; // ふたの手前
const ue = (p) => { const d = `M${-W} 0C${-W} -14 ${-W + 12} -20 ${-W + 24} -20H${W - 24}C${W - 12} -20 ${W} -14 ${W} 0Z`; p.s(d, "#341a30", { lw: 5, sh: 4, light: 0.9 }); for (const x of [-58, 0, 58]) p.s(D`M${x - 9} 0L${x * 0.9 - 8} -20H${x * 0.9 + 8}L${x + 9} 0Z`, GO, { lw: 2.8, sh: 3 }); }; // ふたの上
const ura = (p) => { const d = `M${-W} 0V-70H${W}V0Z`; p.s(d, UR, { lw: 5, sh: 0 }); const q = `M${-W + 9} 0V-61H${W - 9}V0Z`; p.d(q, "#8a1020"); p.x(q, "seig", "rgba(255,190,70,.75)", 15, { w: 1.7 }); p.in(q, () => { p.soft(0, 6, 120, "rgba(255,220,110,.95)", 0.95, 0.6); p.soft(0, -74, 130, "rgba(40,0,30,.9)", 0.9, 0.34); }); p.l(q, GO, 3.4); p.l(d, INK, 4); p.s(`M${-W - 3} -66V-75H${W + 3}V-66Z`, GO, { lw: 3, sh: 3 }); }; // ふたの裏
const naka = (p) => { const d = D`M${-W * 0.9} ${YB - 262}L${-W} -68H${W}L${W * 0.9} ${YB - 262}Z`; p.s(d, "#ffdf7a", { lw: 4.4, sh: 0 }); p.in(d, () => p.soft(0, -74, 110, "#fffbe8", 1, 0.4)); const r = seeded(12); for (let i = 0; i < 34; i++) { const u = r() * 2 - 1; koban(p, u * 84, -74 - (1 - u * u) * 13 * r(), 0.74, (r() - 0.5) * 2, 0.7, r() > 0.6 ? "#ffe88a" : GO); } };
const hako = (k, th, lit) => {
  const c = cos(th), s = sin(th), y0 = ky(OKU * c, OKU * s), y1 = ky(OKU * c - ATSU * s, OKU * s + ATSU * c), y2 = ky(-ATSU * s, ATSU * c), w = 0.9 + 0.1 * c, up = (YB - y0) / 70;
  if (up > 0.02) k.part("裏", X, YB, 0, ura, (0.9 + w) / 2, up); if (th > 0.06) k.part("中", X, 262, 0, naka); if (y1 > y2 + 1) k.part("上", X, y1, 0, ue, w, (y1 - y2) / 20 + 0.05); k.part("前", X, y0, 0, mae, w, max(0.08, (y0 - y1) / ATSU));
  if (lit > 0.01) { k.soft(X, YB + 4, 150, "rgba(255,226,120,.95)", lit, 0.34, "lighter"); }
  k.part("箱", X, 262, 0, hontai); for (const f of [-1, 1]) if (lit > 0.01) k.light(X + f * 13, 262 - 37, 9, "rgba(255,90,30,1)", lit, 3); // 鬼の目
};

/* ---- 餞別の時の夜の社 ---- */
const yashiro = (p) => {
  p.sky(["#0a0618", "#1e0d3a", "#571838", "#c2402a"], { y0: -150, y1: 236, seed: 9, streak: 0.5 }); p.moon(X, 92, 96, "#ffcf8a", { halo: 2, seed: 5 }); for (const [x, y, w, c, s] of [[-70, 120, 190, "#4a1838", 3], [420, 132, 200, "#4a1838", 5], [70, 190, 170, "#351030", 8], [310, 196, 180, "#351030", 2]]) p.cloud(x, y, w, c, { seed: s, curl: "#ff8a4a" });
  for (const [x, w, s] of [[-96, 50, 2], [-20, 30, 5], [386, 32, 7], [452, 52, 9]]) p.cedar(x, w, "#1a0c1c", { hi: "#5a2440", seed: s, y1: 250 }); p.shime(-20, 22, 380, 22, 12, 20, { n: 5, s: 0.9 }); p.ground(232, "#2a1224", "stone", { seed: 5 });
};
// 紅葉
const momiji = (p) => p.d("M0 9L-1 3L-7 5L-5 1L-10 -2L-5 -3L-6 -8L-2 -5L0 -11L2 -5L6 -8L5 -3L10 -2L5 1L7 5L1 3Z", "#ff5a2a");

/* ---- 浮かぶ秘宝 ---- */
const IRO = ["", ["#ffe9c4", "rgba(255,214,150,.9)"], ["#7cc0ff", "rgba(70,150,255,.95)"], ["#ffd84a", "rgba(255,190,40,1)"]];
// うしろの光。位で色と本数が違う
const gokou = (r) => (p) => { const { g } = p, n = [0, 10, 13, 18][r], [a] = IRO[r], q = seeded(r * 31), C = ["#ff5a7a", "#ffb31a", "#fff27a", "#5fe08a", "#4db8ff", "#b98aff"]; for (let i = 0; i < n; i++) { const u = (i / n) * PI * 2 + q() * 0.2, l = 66 + q() * 16 + (i % 2) * 14, w = 0.07 + q() * 0.05, c = r === 3 ? C[i % 6] : a, k = g.createRadialGradient(0, 0, 24, 0, 0, l); k.addColorStop(0, c); k.addColorStop(0.5, c + "b0"); k.addColorStop(1, c + "00"); p.d(D`M0 0L${cos(u - w) * l} ${sin(u - w) * l}L${cos(u + w) * l} ${sin(u + w) * l}Z`, k); } };
// 手前に来た物のうしろの墨のはね
const sumi = (p) => { const q = seeded(77), P = seq(44).map((i) => { const u = (i / 44) * PI * 2, l = i % 2 ? 55 + q() * 3 : 60 + q() * (i % 3 ? 7 : 22); return D`${cos(u) * l} ${sin(u) * l * 0.95}`; }), o = disc(0, 0, 51); p.d("M" + P.join("L") + "Z", INK); for (let i = 0; i < 11; i++) { const u = q() * 6.3, l = 74 + q() * 16; p.d(disc(cos(u) * l, sin(u) * l, 1.4 + q() * 3.4), INK); } p.d(o, "#a80c28"); p.in(o, () => { p.rays(0, 0, "#e8183a", { n: 14, r: 60, a: 0.9 }); p.soft(0, 0, 44, "rgba(255,190,90,.8)"); p.tone("#2a0410", { x: -56, y: -56, w: 112, h: 112, step: 5, a: 0.5 }); }); p.t("M-47 -19C-38 -46 -6 -57 20 -47", "#ffd0a0", 3); };
// 並ぶ所。3つなら左、上、右
// half: まんなかから見えるはしまで
const place = (n, i, gift, half) => { const w = min(gift ? 130 : n === 2 ? 88 : max(112, half * 0.52), half - 62), x = X + (n === 1 ? 0 : n === 2 ? (i * 2 - 1) * w : (i - 1) * w); return n === 1 ? [x, 96, 132] : n === 2 ? [x, 88, 122] : gift ? [x, i === 1 ? 212 : 176, 92] : [x, i === 1 ? 72 : 100, 104 + (i === 1 ? 4 : 0)]; };
const ukabu = (g, t, k, S, T) => {
  const n = S.L.length, dt = clamp(t - (S.was ?? t), 0, 0.1); S.was = t; S.v ||= S.L.map(() => 0); S.spot ||= []; const any = S.sel >= 0, M = g.getTransform(), half = ((S.w || 390) * g.canvas.width) / (g.canvas.clientWidth || g.canvas.width) / M.a / 2, run = 1 - exp(-dt * 15);
  for (const i of S.L.map((_, i) => i).sort((a, b) => S.v[a] - S.v[b])) {
    const to = i === S.sel ? 1 : any ? -1 : 0; S.v[i] += (to - S.v[i]) * (S.still ? 1 : run); const v = S.v[i], hot = max(0, v), dim = max(0, -v), e = S.still ? 1 : clamp((T - (S.mid ? 0.1 : 0.3) - i * 0.06) / 0.34), [a, b, s0] = place(n, i, !!S.mid, half); if (e <= 0) continue;
    const b0 = back(e), bob = sin(t * 1.9 + i * 2.1) * 3.4, x0 = a + (X - a) * 0.3 * hot + (a - X) * 0.05 * dim, y0 = b + bob * (1 - hot * 0.6) + ((S.mid ? 190 : 122) - b) * hot, x = X + (x0 - X) * b0, y = 170 + (y0 - 170) * b0, s = s0 * (1 + hot * 0.56 - dim * 0.2) * (0.25 + 0.75 * b0); S.spot[i] = [M.a * x + M.e, M.d * y + M.f, M.a * s];
    if (S.gone === i) continue; const r = S.R[i] || 1, z = s / 100; if (hot < 0.02) k.soft(x, y, s * 0.52, "rgba(10,2,10,.8)", 0.8 * (1 - dim * 0.4));
    k.op((1 - dim * 0.8) * min(1, e * 2) * (S.mid ? 0.7 : 1), () => k.at(x, y, t * (r === 3 ? 0.5 : 0.28), () => k.part("光" + r, 0, 0, 0, gokou(r)), z * (1 + hot * 0.12 + sin(t * 3 + i) * 0.03))); if (hot > 0.02) k.at(x, y, sin(t * 0.7) * 0.05, () => k.part("墨", 0, 0, 0, sumi), z * (0.6 + 0.32 * hot)); k.light(x, y, s * 0.64, IRO[r][1], (S.mid ? 0.3 : 0.5) * (1 - dim * 0.8) * (1 - hot * 0.4), i);
    if (S.pal === i) k.l(disc(x, y, s * 0.55), "#7dffc8", 4); // 相棒の選んだ物
    const c = S.art?.(S.L[i], Math.round(s0 * 1.56 * k.z)); if (c) k.op(1 - dim * 0.45, () => k.at(x, y, sin(t * 1.3 + i * 1.7) * 0.05, () => g.drawImage(c, -s / 2, -s / 2, s, s)));
    if (hot > 0.5) k.op(hot, () => { for (let j = 0; j < 4; j++) { const u = (t * 0.8 + j / 4) % 1, w = j * 1.9 + Math.floor(t * 0.8 + j / 4) * 2.3, q = 7 * sin(u * PI); k.at(x + cos(w) * s * 0.52, y + sin(w) * s * 0.48, 0, () => k.d("M0 -1Q.1 -.1 1 0Q.1 .1 0 1Q-.1 .1 -1 0Q-.1 -.1 0 -1Z", "#fff"), q); } });
  }
};
export default book({
  hako(g, t, k) {
    const S = k.ids, T = S.still ? 9 : t - (S.t0 ??= t), a = clamp(T / 0.14), b = clamp((T - 0.14) / 0.26), th = 0.16 * soft(a) + 1.64 * (1 - (1 - b) ** 2.4) + (b >= 1 ? sin(clamp((T - 0.4) / 0.3) * PI * 2) * 0.05 * (1 - clamp((T - 0.4) / 0.3)) : 0), lit = clamp((T - 0.06) / 0.3), fl = clamp(1 - abs(T - 0.36) / 0.16), q = T < 0.14 ? sin(T * 150) * 1.6 : 0;
    k.layer("蔵", kura); k.layer("宝", takara); if (lit < 1) k.op(0.62 * (1 - lit), () => k.d("M-400 -400H900V400H-400Z", "#06020a"));
    k.op(lit, () => { k.light(X, 150, 250, "rgba(255,150,40,.42)", 1, 2); k.rays(X, YB, "#ffd25a", { n: 15, r: 430, a: 0.17 + fl * 0.4, rot: t * 0.07, w: 0.44 }); });
    for (const [x, y] of [[-8, 214], [368, 214]]) k.light(x, y, 54, "rgba(255,170,60,.3)", 1, x);
    k.at(q, 0, 0, () => hako(k, th, lit)); // 開いた口からのぼる光
    if (lit > 0.01) { g.save(); g.globalCompositeOperation = "lighter"; g.globalAlpha = 0.34 * lit + fl * 0.4; const u = g.createLinearGradient(0, YB + 10, 0, 10); u.addColorStop(0, "rgba(255,214,100,1)"); u.addColorStop(1, "rgba(255,120,30,0)"); g.fillStyle = u; g.beginPath(); g.moveTo(X - 88, YB + 8); g.lineTo(X + 88, YB + 8); g.lineTo(X + 170, 10); g.lineTo(X - 170, 10); g.fill(); g.restore(); }
    k.motes(14, "#ffd66e", { y0: 10, y1: 190, r: 1.5 }); ukabu(g, t, k, S, T); if (fl > 0) k.light(X, 150, 300, "rgba(255,240,190,.9)", fl * 0.7);
  },
  sen(g, t, k) { // 大天狗の餞別
    const S = k.ids, T = S.still ? 9 : t - (S.t0 ??= t); k.layer("社", yashiro); k.rays(X, 110, "#ff9a3a", { n: 14, r: 420, a: 0.12, rot: t * 0.06 }); for (let i = 0; i < 7; i++) { const u = (t * 0.09 + i / 7) % 1; k.part("葉", -60 + ((i * 97) % 480) + sin(t + i * 2) * 20, -10 + u * 260, t * 0.9 + i, momiji, 0.7 + (i % 3) * 0.2); }
    S.mid?.(g, X, 286, 292, t); ukabu(g, t, k, S, T);
  },
});

/* ---- 手に入った1つ。画面いっぱいに描く。from: [x, y, 大きさ] から飛んでくる。S: { k, r, t0, end, art } end: 手元へ引く時 ---- */
let bank = null, bz = 0; shed(() => { if (bank) empty(bank, (c) => c.v || c); bank = null; });
export function te(g, W, H, t, S) {
  const z = min(3, g.getTransform().a), T = S.still ? 0.5 : t - (S.t0 ??= t); if (!bank || bz !== z) { bank = new Map(); bz = z; } const k = new Kit(g, bank, z); k.time = t; g.lineJoin = g.lineCap = "round";
  const Y = H * (W > H ? 0.36 : 0.38), s1 = min(210, W * 0.56, H * 0.52), F = S.from, a = clamp(T / (F ? 0.24 : 0.26)), e = F ? soft(a) : back(a), u = S.still ? 0 : clamp((T - S.end) / 0.2), m = u * u, [fx, fy, fs] = F || [W / 2, Y, s1 * 0.3];
  const x = fx + (W / 2 - fx) * e, y = fy + (Y - fy) * e - sin(a * PI) * (F ? 26 : 0) + (H + 60 - Y) * m, s = (fs + (s1 - fs) * e) * (F ? 1 + sin(clamp((a - 0.55) / 0.45) * PI) * 0.14 : 1) * (1 - m * 0.62), q = s / 100;
  g.globalAlpha = 0.84 * min(1, a * 2) * (1 - m); g.fillStyle = "#08020a"; g.fillRect(0, 0, W, H); g.globalAlpha = 1;
  k.op(a * (1 - m), () => { k.rays(x, y, IRO[S.r][0], { n: 16, r: max(W, H), a: 0.16, rot: t * 0.25, w: 0.42 }); k.at(x, y, t * 0.5, () => k.part("光" + S.r, 0, 0, 0, gokou(S.r)), q * 1.3); k.at(x, y, 0, () => k.part("墨", 0, 0, 0, sumi), q * 0.86); });
  const c = S.art(S.k, Math.round(s1 * 1.1 * z)); if (c) k.at(x, y, sin(t * 2) * 0.04 - m * 0.5, () => g.drawImage(c, -s / 2, -s / 2, s, s));
  const f = clamp(1 - abs(T - 0.24) / 0.14); if (f) k.light(x, y, s * 1.3, "rgba(255,244,210,.95)", f * 0.9);
}
