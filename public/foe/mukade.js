// 大百足。山を七巻き半する怪獣。体は一・二・三の3つの節、継ぎ目は毒の光る首。o.wari: 割れた節の数。下から順に割れる
import { INK, Rope, bend, clamp, curve, disc, tube } from "../paper.js";
import { C, D, S, blink, byou, dice, kiba, lit, medama, naka, oval, rip, round, sized } from "./kit.js";
const KO = "#1f5560", KL = "#6fd0c8", KD = "#0b2230", AK = "#e8401c", AD = "#8a1410", AS = "#ff8a1e", AY = "#ffd23a", DO = "#c8ff2e", DK = "#4a8a10", GO = "#ffc62e", CR = "#fff0d8", F = [-1, 1];
// 足の1本。付け根 (0,0)、外は +x
const asi = (p) => {
  p.s("M88 -40 C108 -44 126 -22 128 22 C116 6 104 -6 86 -12Z", "#2a1420", { lw: 4.4, sh: 6, hi: 5, light: 1 }); p.t("M100 -32 C114 -26 120 -10 123 6", AY, 4, "out");
  p.s("M46 -46 C64 -60 96 -54 102 -32 C100 -14 78 -8 58 -14 C44 -22 40 -36 46 -46Z", AY, { lw: 4.6, sh: 8, hi: 5, light: 1 }); p.s("M-10 -14 C6 -40 34 -60 58 -50 C72 -38 66 -16 50 -8 C34 -4 14 8 -2 18Z", AS, { lw: 4.8, sh: 9, hi: 5, light: 1 }); p.t("M6 -18 C20 -34 36 -42 50 -40", "#ffe0a0", 5, "both"); p.t("M60 -42 C74 -48 86 -44 92 -34", "#fff3c0", 4.4, "both");
};
// 節の甲羅。w: 幅の半分、h: 高さの半分、n: 何番目、x: 割れているか
const KAN = ["M-17 0 L17 0", "M-12 -9 L12 -9 M-18 9 L18 9", "M-14 -14 L14 -14 M-11 0 L11 0 M-18 14 L18 14"];
const setu = (w, h, n, x) => (p) => {
  const c0 = x ? "#3c474e" : KO, ita = (y, a, b, k) => { // 1枚の板。a: 上の幅、b: 下の幅
    const K = D`M${-a} ${y - k} C${-a * 0.5} ${y - k - 11} ${a * 0.5} ${y - k - 11} ${a} ${y - k} C${b + 2} ${y - k * 0.3} ${b + 8} ${y + k * 0.3} ${b + 26} ${y + k + 2} C${b * 0.9} ${y + k - 6} ${b * 0.84} ${y + k + 1} ${b * 0.72} ${y + k + 5} C${b * 0.3} ${y + k + 14} ${-b * 0.3} ${y + k + 14} ${-b * 0.72} ${y + k + 5} C${-b * 0.84} ${y + k + 1} ${-b * 0.9} ${y + k - 6} ${-b - 26} ${y + k + 2} C${-b - 8} ${y + k * 0.3} ${-b - 2} ${y - k * 0.3} ${-a} ${y - k}Z`;
    p.s(K, c0, { lw: 5.4, sh: 12, hi: 7, light: 1, grad: 0.2 }); round(p, K, -b - 26, b + 26, KD, 0.85); p.in(K, () => { p.t(D`M${-b * 0.84} ${y + k * 0.24} C${-b * 0.74} ${y - k * 0.5} ${-b * 0.5} ${y - k * 0.9} ${-b * 0.16} ${y - k * 0.96}`, x ? "#8a979c" : KL, 11, "both"); p.t(D`M${-b * 0.66} ${y + k * 0.34} C${-b * 0.6} ${y - k * 0.1} ${-b * 0.46} ${y - k * 0.4} ${-b * 0.3} ${y - k * 0.5}`, x ? "#a8b4b8" : "#d8fff4", 5, "both"); p.t(D`M${b * 0.86} ${y + k * 0.6} C${b * 0.84} ${y} ${b * 0.76} ${y - k * 0.4} ${b * 0.62} ${y - k * 0.6}`, x ? "#6a7a80" : "#3a9a9c", 6, "both"); });
    p.t(D`M${-b * 0.86} ${y + k - 6} C${-b * 0.8} ${y + k - 3} ${-b * 0.3} ${y + k + 7} 0 ${y + k + 7} C${b * 0.3} ${y + k + 7} ${b * 0.8} ${y + k - 3} ${b * 0.86} ${y + k - 6}`, x ? "#8a5a4a" : AK, 8, "flat"); p.l(K, INK, 5); };
  ita(h * 0.44, w * 0.8, w * 0.96, h * 0.46); ita(-h * 0.4, w * 0.64, w * 0.86, h * 0.5);
  for (const s of F) { byou(p, s * w * 0.52, -h * 0.5, 6.4, x ? "#9a8a6a" : GO); byou(p, s * w * 0.66, h * 0.5, 6.4, x ? "#9a8a6a" : GO); }
  if (x) { // 割れ: 毒の光がもれる
    const q = dice(n * 7 + 3); for (const [a, l, u, v] of [[-0.9, 1.05, -8, -6], [0.5, 0.9, 10, -4], [2.3, 0.95, 8, 8], [3.9, 0.9, -8, 8], [1.35, 0.6, 12, 4]]) { const Q = [[u, v]]; for (let i = 1; i < 5; i++) Q.push([u + C(a) * w * 0.25 * i * l + (q() - 0.5) * 26, v + S(a) * h * 0.3 * i * l + (q() - 0.5) * 22]); const d = "M" + Q.map(([a, b]) => D`${a} ${b}`).join(" L"); p.t(d, INK, 20, "out"); p.t(d, DO, 11, "out"); p.t(d, "#f8ffd0", 4, "out"); }
    const e = n % 2 ? 1 : -1, X = e * w * 0.56, Y = -h * 0.36, Z = `M${rip([[X - w * 0.15, Y + 2], [X - w * 0.06, Y - h * 0.34], [X + w * 0.1, Y - h * 0.24], [X + w * 0.19, Y + h * 0.1], [X + w * 0.04, Y + h * 0.36], [X - w * 0.12, Y + h * 0.26], [X - w * 0.15, Y + 2]], 4, 11 + n, 12)}Z`; p.s(Z, DK, { lw: 5.4, sh: 8, hi: 0 }); p.in(Z, () => { p.d(oval(X + 2, Y + 4, w * 0.13, h * 0.24), DO); p.d(oval(X, Y + 2, w * 0.06, h * 0.12), "#f8ffd0"); }); p.l(Z, INK, 5); }
  p.at(0, -h * 0.02, x ? 0.3 : 0, () => { p.s(oval(0, 0, 35), x ? "#8a7a5a" : GO, { lw: 5.2, sh: 9, hi: 5, light: 1 }); p.s(oval(0, 0, 26), x ? "#2a1a1a" : AD, { lw: 3.6, sh: 7, hi: 0 }); p.t(KAN[n], x ? "#b8ab8c" : "#fff3c8", 7, "flat"); if (x) { p.t("M12 -36 L2 -12 L14 2 L-2 20 L6 36", INK, 10, "flat"); p.t("M12 -36 L2 -12 L14 2 L-2 20 L6 36", DO, 4.4, "flat"); } });
};
// 節のあいだの首。毒の光る蛇腹と金の輪
const fusi = (w) => (p) => { const K = D`M${-w} -34 C${-w * 0.74} -14 ${-w * 0.74} 14 ${-w} 34 L${w} 34 C${w * 0.74} 14 ${w * 0.74} -14 ${w} -34Z`; p.s(K, DO, { lw: 5.4, sh: 0, hi: 0, grad: 0 }); p.in(K, (g) => { const k = g.createLinearGradient(-w, 0, w, 0); for (const [a, c] of [[0, "#2c6a0c"], [0.3, "#a8ee1e"], [0.5, "#f4ffb0"], [0.7, "#a8ee1e"], [1, "#2c6a0c"]]) k.addColorStop(a, c); g.fillStyle = k; g.fillRect(-w - 9, -44, w * 2 + 18, 88); for (const y of [-18, 0, 18]) p.t(D`M${-w} ${y - 5} C${-w * 0.4} ${y + 7} ${w * 0.4} ${y + 7} ${w} ${y - 5}`, "#2a5a10", 5.4, "flat"); }); p.l(K, INK, 5); };
// 踏まれる城
const siro = (p) => {
  const yane = (y, w, h) => { p.s(D`M${-w * 0.6} ${y - h} L${w * 0.6} ${y - h} C${w * 0.72} ${y - 8} ${w * 0.9} ${y - 2} ${w * 1.1} ${y - 9} L${w} ${y + 6} L${-w} ${y + 6} L${-w * 1.1} ${y - 9} C${-w * 0.9} ${y - 2} ${-w * 0.72} ${y - 8} ${-w * 0.6} ${y - h}Z`, "#4a5a8a", { lw: 3.8, sh: 5, hi: 4, light: 1 }); p.t(D`M${-w * 0.92} ${y + 2} L${w * 0.92} ${y + 2}`, GO, 3.4, "flat"); };
  p.s("M-44 0 L-36 -32 L36 -32 L46 0Z", "#8a8298", { lw: 4, sh: 6, hi: 3 }); p.t("M-38 -12 L40 -12 M-36 -22 L36 -22 M-20 -32 L-22 -22 M4 -22 L4 -12 M22 -32 L24 -22 M-12 -12 L-14 0 M26 -12 L28 0", "#4a4058", 2.6, "flat"); p.s("M-30 -32 L-27 -56 L27 -56 L30 -32Z", CR, { lw: 3.6, sh: 5, hi: 2 }); for (const x of [-16, 0, 16]) p.d(D`M${x - 4} -48 h8 v10 h-8Z`, AS); yane(-56, 40, 16); p.s("M-21 -72 L-19 -90 L19 -90 L21 -72Z", CR, { lw: 3.4, sh: 4, hi: 2 }); for (const x of [-8, 8]) p.d(D`M${x - 4} -86 h8 v9 h-8Z`, AS); yane(-90, 29, 18); for (const s of F) p.s(D`M${s * 15} -106 C${s * 18} -118 ${s * 24} -122 ${s * 27} -116 C${s * 25} -110 ${s * 22} -106 ${s * 20} -102Z`, GO, { lw: 2.8, sh: 3, hi: 2 });
};
export default sized({
  aim: [0, -394, 0.58],
  ropes: () => ({ hi: F.map((s) => Object.assign(new Rope(9, 164, 15, AS, { wind: 1.1, grav: 240, shape: (k) => 1.1 - k * 0.7 }), { s })) }),
  draw(p, o, R, t, dt) {
    const c = o.crouch, A = clamp(o.arm, -0.8, 1.7), up = Math.max(0, A), bk = Math.max(0, -A), m = o.mouth, rg = o.rage, W = o.wari || 0, lx = (o.lean - 0.1) * 9, w = (n) => S(t * 1.15 - n * 0.9);
    // 体のうねり。下から 三、二、一、頭
    const N = [[-12, -50 + c * 3, w(0) * 0.015 - 0.02], [28 + w(1) * 9 + lx * 0.4, -172 + c * 20 - o.br * 0.6, w(1) * 0.05 + 0.05], [-16 + w(2) * 13 + lx * 0.8 - bk * 8, -290 + c * 42 - o.br * 1.4 - up * 4, w(2) * 0.06 - 0.06]], [hx, hy] = [4 + w(3) * 13 + lx * 1.5, -402 + c * 76 - o.br * 2.4 + S(t * 1.7) * 2.4 - up * 2], H = [168, 142, 112], V = [39, 37, 35], KN = [2, 1, 0], X = [W > 0, W > 1, W > 2];
    if (!p.rim) { p.glow(0, -230, 240, "rgba(150,230,30,.5)", 0.34 + rg * 0.3 + S(t * 2) * 0.05); }
    // 足。節ごとに波うつ。割れた節の足はたれる
    const LEG = [[[-22, -0.06, 0.92], [12, 0.14, 0.86]], [[-18, -0.24, 0.96], [16, 0.06, 0.94]], [[-16, -0.62, 0.9], [14, -0.24, 0.9]]];
    LEG.forEach((Q, n) => Q.forEach(([y, a, k], i) => { for (const s of F) { const [x, v, r] = N[n], z = S(t * 2.6 - n * 1.3 - i * 1.1 + (s > 0 ? 0.5 : 0)) * 0.11 - up * 0.28 + bk * 0.2 + (X[n] ? [0.16, 0.6, 0.7][n] : 0), u = H[n] * 0.82; p.part("asi", x + C(r) * s * u - S(r) * y, v + S(r) * s * u + C(r) * y, s * (a + z), asi, s * k, k); } }));
    // 節のあいだの首
    const mid = (a, b, d) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + d, Math.atan2(b[0] - a[0], a[1] - b[1])]; for (const [i, a, b, d, u] of [[0, N[0], N[1], 0, 104], [1, N[1], N[2], 0, 86], [2, N[2], [hx, hy], 18, 62]]) { const [x, y, r] = mid(a, b, d); p.part("fusi" + i, x, y, r, fusi(u)); if (!p.rim) p.glow(x, y, 120 - i * 14, "rgba(190,255,50,.9)", 0.42 + S(t * 3.2 - i) * 0.14 + rg * 0.3); }
    // 節。下から順
    N.forEach(([x, y, r], n) => { const s = H[n]; p.part("setu" + n + (X[n] ? "x" : ""), x, y, r, setu(s, V[n], KN[n], X[n])); if (X[n] && !p.rim) p.glow(x, y, 110, "rgba(200,255,60,.9)", 0.35 + S(t * 6 + n) * 0.12); });
    // 頭
    p.at(hx, hy, o.lean * 0.04 + o.head * 0.1 + w(3.4) * 0.06, () => {
      // 触角
      R.hi.forEach((r) => { r.step(r.s * 52, -58, -1.57 + r.s * 1.02, dt, t * 1.3 + r.s); const T = r.path(0.3); p.s(T, AS, { lw: 4.4, sh: 4, hi: 4, light: 1 }); if (!p.rim) r.p.forEach(([x, y], i) => { if (i && i < 9) { const [u, v] = r.p[i - 1], a = Math.atan2(y - v, x - u); p.at(x, y, a, () => p.t(D`M0 ${-8 + i * 0.5} L0 ${8 - i * 0.5}`, INK, 3.4, "flat")); } }); const [x, y] = r.p[9]; if (!p.rim) p.glow(x, y, 26, "rgba(200,255,60,.95)", 0.8); });
      // 毒の顎
      const d = m ? 26 : 0, op = (m ? 0.34 : 0) + S(t * 1.9) * 0.04 + bk * 0.2;
      p.f(D`M-62 24 L62 24 L48 ${84 + d} L-48 ${84 + d}Z`, "#14240a", 4.4); if (!p.rim) p.glow(0, 64 + d * 0.5, 62, "rgba(190,255,40,.95)", 0.75 + rg * 0.3);
      naka(p, m ? "hamA" : "hamB", 0, 0, 0, (p) => { for (const [x, h] of [[-34, 18], [-12, 15], [12, 15], [34, 18]]) kiba(p, x, 84 + d, 17, -h, 0, { lw: 3.4, col: "#f4ffcf", st: "#8ab83a" }); p.s(D`M-56 ${66 + d} C-44 ${84 + d} 44 ${84 + d} 56 ${64 + d} C56 ${92 + d} 30 ${102 + d} 0 ${102 + d} C-30 ${102 + d} -56 ${92 + d} -56 ${64 + d}Z`, AK, { lw: 5, sh: 9, hi: 5, light: 1 }); p.t(D`M-26 ${88 + d} C-12 ${94 + d} 12 ${94 + d} 26 ${88 + d}`, AD, 5, "both"); });
      for (const s of F) p.part("ago", s * 84, 22, s * -op, (p) => { const K = "M-26 -18 C4 -34 40 -14 44 26 C48 66 20 104 -28 124 C-36 126 -40 120 -34 114 C-12 92 -4 70 -10 50 C-16 34 -32 20 -26 -18Z"; p.s(K, AS, { lw: 5.4, sh: 13, hi: 7, light: 1 }); p.in(K, () => { p.d("M60 60 L20 62 C4 76 -4 88 -18 98 L-60 110 L-40 150 L60 130Z", "#2a1420"); p.t("M26 66 C18 88 2 104 -22 116", "#b08ab0", 5, "both"); p.t("M6 -16 C26 -8 34 12 32 36", "#ffe6a8", 7, "both"); }); p.l(K, INK, 5); byou(p, 6, 6, 8, GO); }, s, 1);
      // 頭の甲
      p.part("kao", 0, 0, 0, (p) => {
        for (const s of F) for (const [x, y, a, l] of [[100, -18, 1.5, 40], [88, -48, 1.05, 46], [58, -70, 0.6, 44]]) p.at(s * x, y, s * a, () => { p.s(D`M-15 10 L0 ${-l} L15 10Z`, CR, { lw: 4.4, sh: 7, hi: 4 }); });
        const K = "M0 -88 C-58 -92 -108 -66 -114 -20 C-118 18 -92 42 -64 44 C-52 32 -30 28 0 30 C30 28 52 32 64 44 C92 42 118 18 114 -20 C108 -66 58 -92 0 -88Z"; p.s(K, AK, { lw: 6, sh: 0, hi: 8, light: 1 }); round(p, K, -120, 120, "#4a0828", 0.85); p.in(K, () => { p.t("M-92 -30 C-84 -58 -56 -74 -24 -78", "#ffb08a", 10, "both"); p.t("M-70 -36 C-62 -50 -50 -58 -36 -62", "#fff0e0", 5, "both"); p.s("M-24 -96 C-20 -60 -14 -40 0 -16 C14 -40 20 -60 24 -96Z", GO, { lw: 4.4, sh: 6, hi: 4 }); p.t("M0 -88 L0 -40 M-10 -74 L10 -74 M-8 -60 L8 -60", AD, 5, "flat"); p.t("M-104 14 C-92 24 -78 28 -64 26 M104 14 C92 24 78 28 64 26 M-96 0 C-90 8 -82 12 -74 12 M96 0 C90 8 82 12 74 12", AD, 6, "both"); p.t("M-22 20 C-10 14 10 14 22 20", AD, 6, "both"); }); p.l(K, INK, 5.2); for (const s of F) kiba(p, s * 42, 31, 20, 34, s * -4, { lw: 4, col: "#f4ffcf", st: "#8ab83a" }); for (const x of [-16, 16]) kiba(p, x, 29, 15, 18, 0, { lw: 3.4, col: "#f4ffcf", st: "#8ab83a" });
        for (const s of F) for (const [x, y, r] of [[92, -10, 9], [84, 12, 7]]) { p.s(oval(s * x, y, r), DO, { lw: 4, sh: 4, hi: 0 }); p.d(oval(s * x - 2, y - 3, r * 0.36), "#fff"); p.d(oval(s * x + 1, y + 1, r * 0.3), INK); }
      });
      const b = blink(t, 4), E = { r: 34, h: 0.84, size: 0.6 + rg * 0.1, slit: 0.34, iris: DO, rim: "#3a7a08", core: "#fbffd0", white: "#fff6cf", vein: "#e8401c", lid: AD, low: "#b02a14", up: 0.44, bag: 0.9, lw: 5 }, oe = b * (0.95 + rg * 0.05); for (const s of F) medama(p, s < 0 ? "meL" : "meR", { x: s * 46, y: -16, tilt: s * -0.34, open: oe, dx: S(t * 1.1) * 5, dy: 1, ...E }); if (!p.rim) for (const s of F) p.glow(s * 46, -16, 60, "rgba(200,255,60,.95)", (0.22 + rg * 0.7) * b);
      naka(p, "mayu", 0, rg * 3, 0, (p) => { for (const s of F) p.s(D`M${s * 8} -22 C${s * 26} -42 ${s * 54} -58 ${s * 92} -58 C${s * 98} -50 ${s * 94} -42 ${s * 84} -40 C${s * 58} -42 ${s * 34} -32 ${s * 14} -8Z`, AD, { lw: 4.6, sh: 6, hi: 4, light: 1 }); });
      // 毒のしずく
      if (!p.rim) for (const s of F) { const k = (t * 0.7 + (s > 0 ? 0.5 : 0)) % 1, x = s * (58 - S(op) * 90), y = 146 + k * k * 130; p.d(D`M${x} ${y - 13 * (1 - k * 0.4)} C${x + 9} ${y} ${x + 7} ${y + 9} ${x} ${y + 9} C${x - 7} ${y + 9} ${x - 9} ${y} ${x} ${y - 13 * (1 - k * 0.4)}Z`, D`rgba(200,255,46,${1 - k * k})`); }
    }, 0.88);
    // 踏みにじられる町
    p.part("siro", 178, 8, 0.1, siro, 0.94, 0.94); p.part("iwa", 0, 0, 0, (p) => { const q = dice(41); for (const [x, y, w, h, k] of [[-200, 8, 52, 46, 0], [-148, 12, 46, 30, 1], [-96, 12, 44, 26, 0], [-40, 14, 50, 22, 1], [24, 14, 52, 24, 0], [84, 12, 46, 30, 1], [224, 10, 34, 34, 0]]) { const u = (q() - 0.5) * 16, K = D`M${x - w * 0.62} ${y} L${x - w * 0.42} ${y - h * 0.7} L${x + u - 6} ${y - h} L${x + w * 0.3} ${y - h * 0.74} L${x + w * 0.6} ${y}Z`; p.s(K, k ? "#5a4a5e" : "#74607a", { lw: 4.4, sh: 9, hi: 5 }); p.t(D`M${x + u - 6} ${y - h} L${x - 4} ${y - h * 0.4} L${x + 8} ${y - 4}`, "#2c1e36", 4, "out"); } for (const [x, y, s] of [[-190, 12, 1], [-140, 16, 0.84]]) p.at(x, y, x < -150 ? -0.1 : 0.06, () => { p.s("M-17 0 L-17 -20 L17 -20 L17 0Z", CR, { lw: 3.4, sh: 4, hi: 2 }); p.d("M-6 0 v-13 h12 v13Z", AS); p.s("M-27 -17 L0 -40 L27 -17Z", "#8a5a34", { lw: 3.8, sh: 5, hi: 3 }); }, s); });
    // 城から上がる煙と、舞う毒
    if (!p.rim) { for (let i = 0; i < 4; i++) { const k = (t * 0.3 + i / 4) % 1; p.d(disc(186 + S(i * 3 + t) * 10 + k * 22, -98 - k * 90, 9 + k * 20), D`rgba(60,40,70,${0.6 * (1 - k)})`); } for (let i = 0; i < 7; i++) { const k = (t * 0.2 + i / 7) % 1; p.d(disc(S(i * 2.7 + t * 0.4) * 220, -30 - k * 380, 4.4 * (1 - k) + 1.6), D`rgba(200,255,70,${0.9 * S(k * Math.PI)})`); } }
  },
}, 0.83);
