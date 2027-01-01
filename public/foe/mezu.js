// 馬頭。地獄の追っ手。白い馬の頭に燃える鬣、はみを噛んで笑う。十文字槍を両手で構え、蹄で地面をかく
import { INK, Rope, bend, clamp, curve, tube } from "../paper.js";
import { C, D, S, blink, byou, dice, kaina, kobusi, lit, medama, naka, oval, rip, round, sized } from "./kit.js";
const FU = "#fffaff", FL = "#c3b2e6", FD = "#6a548f", MU = "#8c78b4", MG = "#ff2f78", MD = "#9c0f5c", MH = "#ff9ac0", BK = "#2a1f4e", BL = "#5a48a0", GO = "#ffcf2e", GD = "#9a5f08", CY = "#39e6ff", F = [-1, 1];
// 毛の房。a の向きへ l だけ伸びる
const fusa = (p, x, y, a, l, w, b, col = FU, hi = FL, lw = 4.2) => p.at(x, y, a, () => { const T = D`M${-w / 2} 10 C${-w * 0.7} ${-l * 0.34} ${b * 0.3 - w * 0.4} ${-l * 0.7} ${b} ${-l} C${b * 0.5 + w * 0.28} ${-l * 0.7} ${w * 0.78} ${-l * 0.36} ${w / 2} 10Z`; p.s(T, col, { lw, sh: w * 0.22, hi: 4, light: 0.9, dark: 0.34, grad: 0.16 }); p.t(D`M${-w * 0.16} 0 C${-w * 0.3} ${-l * 0.34} ${b * 0.3 - w * 0.08} ${-l * 0.6} ${b * 0.8} ${-l * 0.82}`, hi, w * 0.12, "out"); });
// 鬣の炎の1本。根もとは濃く、先は橙に燃える
const hono = (p, x, y, a, l, w, b) => p.at(x, y, a, () => { const T = D`M${-w / 2} 14 C${-w * 0.9} ${-l * 0.26} ${-w * 0.1 - b * 0.7} ${-l * 0.56} ${b} ${-l} C${b * 0.1 + w * 0.3} ${-l * 0.66} ${w * 0.95} ${-l * 0.44} ${w / 2} 14Z`; p.s(T, MG, { lw: 5, sh: w * 0.24, hi: 5, light: 1, dark: 0.36, grad: 0 }); p.in(T, (g) => { const k = g.createLinearGradient(0, 10, 0, -l); k.addColorStop(0, MD); k.addColorStop(0.42, MD + "00"); k.addColorStop(0.5, "#ffb03a00"); k.addColorStop(1, "#ffb03a"); g.fillStyle = k; g.fillRect(-200, -l - 20, 400, l + 60); p.t(D`M${w * 0.02} -2 C${-w * 0.34} ${-l * 0.3} ${-b * 0.4} ${-l * 0.56} ${b * 0.86} ${-l * 0.88}`, MH, w * 0.2, "both"); }); p.l(T, INK, 4.4); });
const kusari = (p, Q, k = 1) => { const N = curve(Q, 6); let z = 0; for (let i = 1; i < N.length; i++) { z += Math.hypot(N[i][0] - N[i - 1][0], N[i][1] - N[i - 1][1]); if (z < 13 * k) continue; z = 0; const a = Math.atan2(N[i][1] - N[i - 1][1], N[i][0] - N[i - 1][0]); p.at(N[i][0], N[i][1], a, () => { p.l(oval(0, 0, 10 * k, 6.4 * k), INK, 7.4 * k); p.l(oval(0, 0, 10 * k, 6.4 * k), "#cfd8ea", 3.4 * k); }); } };
// 腕
const ue = (p) => { const K = "M-24 -16 C-40 6 -40 42 -28 70 C-20 92 20 92 28 70 C40 42 38 6 24 -16Z"; p.s(K, FU, { lw: 5, sh: 11, hi: 5, light: 0.8 }); round(p, K, -44, 44, "#a890d8", 0.5); p.t("M-20 20 C-24 40 -18 58 -8 70 M-4 12 C-4 24 0 34 6 40", FL, 6, "both"); };
const mae = (p) => { const K = "M-24 -10 C-36 12 -30 44 -20 74 L20 74 C32 44 36 12 24 -10Z"; p.s(K, FU, { lw: 5, sh: 10, hi: 5 }); for (const [x, a, l] of [[-20, 5.7, 24], [0, 6.2, 28], [20, 0.5, 24]]) fusa(p, x, 2, a, l, 18, 2, FU, FL, 3.6); const Q = "M-30 14 C-16 6 16 6 30 14 L23 74 C10 82 -10 82 -23 74Z"; p.s(Q, BK, { lw: 5, sh: 10, hi: 5, light: 1 }); p.in(Q, () => { for (let y = 20; y < 84; y += 14) p.t(D`M-32 ${y + 5} L32 ${y - 7}`, MG, 5, "flat"); }); p.t("M-30 14 C-16 6 16 6 30 14", GO, 8, "flat"); p.l(Q, INK, 4.4); };
// 十文字槍。穂、柄の上半分、柄の下半分
const ho = (p) => {
  for (const [x, a, l] of [[-12, 3.56, 56], [12, 2.74, 56], [-5, 3.26, 68], [6, 3, 64]]) fusa(p, x, 12, a, l, 22, 4, MG, MH, 3.8);
  for (const s of F) p.at(0, 0, 0, () => { const K = "M6 -44 C40 -42 74 -58 96 -104 C104 -58 72 -12 6 -8Z"; p.s(K, "#8296c4", { lw: 5, sh: 0, hi: 0, grad: 0.1 }); p.in(K, () => { p.t("M4 -12 C60 -16 92 -54 99 -98", "#f6fcff", 17, "flat"); p.t("M8 -28 C48 -30 74 -46 90 -72", "#3f4d7a", 4, "both"); p.d("M40 -70 L54 -70 L74 0 L60 0Z", "rgba(255,255,255,.4)"); }); p.l(K, INK, 4.6); }, s, 1);
  const K = "M-17 -14 C-28 -58 -24 -96 0 -150 C24 -96 28 -58 17 -14Z"; p.s(K, "#8296c4", { lw: 5.2, sh: 0, hi: 0, grad: 0.1 }); p.in(K, () => { p.d("M0 -152 L0 0 L40 0 L40 -152Z", "#f6fcff"); p.t("M0 -142 L0 -14", "#3f4d7a", 5, "flat"); p.d("M-40 -70 L40 -112 L40 -96 L-40 -54Z", "rgba(255,255,255,.5)"); }); p.l(K, INK, 4.8); p.s("M-21 -20 L21 -20 L17 12 L-17 12Z", GO, { lw: 4.8, sh: 7, hi: 4 }); p.t("M-19 -5 L19 -5", GD, 4.4, "flat");
};
const yariA = (p) => { const e = "M-9 10 L-9 -198 L9 -198 L9 10Z"; p.s(e, BK, { lw: 4.8, sh: 5, hi: 4, light: 1 }); p.t("M-4 8 L-4 -194", BL, 3.4, "flat"); for (const y of [-44, -60, -146, -160]) p.t(D`M-10 ${y} L10 ${y}`, GO, 6.4, "flat"); };
const yariB = (p) => { const e = "M-8 -8 L8 -8 L8 190 L-8 190Z"; p.s(e, BK, { lw: 4.8, sh: 5, hi: 4, light: 1 }); p.t("M-4 -6 L-4 188", BL, 3, "flat"); for (const y of [34, 50, 132, 148]) p.t(D`M-9 ${y} L9 ${y}`, GO, 6, "flat"); p.s("M-12 184 L12 184 L9 206 L0 230 L-9 206Z", GO, { lw: 4.4, sh: 5, hi: 3 }); };
// 足。(0,0) が付け根、蹄の底が 142
const asi = (p) => {
  p.s("M-17 60 L17 60 L15 112 L-15 112Z", FU, { lw: 4.8, sh: 8, hi: 4 }); const W = "M-20 62 L20 62 L17 92 L-17 92Z"; p.s(W, BK, { lw: 4.4, sh: 6, hi: 4 }); p.in(W, () => { for (const y of [68, 80, 92]) p.t(D`M-24 ${y + 3} L24 ${y - 6}`, MG, 4.6, "flat"); });
  p.s("M-32 106 C-44 120 -50 132 -48 144 L48 144 C50 132 44 120 32 106 C12 100 -12 100 -32 106Z", BK, { lw: 5, sh: 8, hi: 5, light: 1 }); p.t("M-46 137 L46 137", GO, 7, "flat");
  const H = `M-18 84 C-26 96 -36 104 -42 118 L${rip([[-42, 118], [-20, 128], [0, 134], [20, 128], [42, 118]], 8, 31, 9)} C36 104 26 96 18 84Z`; p.s(H, FU, { lw: 4.6, sh: 7, hi: 4 }); for (const x of [-26, -14, -3, 8, 20]) p.t(D`M${x * 0.5} 94 C${x * 0.7} 104 ${x} 112 ${x * 1.1} 122`, FL, 4, "out");
  const K = "M-36 -24 C-62 6 -60 40 -44 62 C-26 76 26 76 44 62 C56 40 50 4 34 -24Z"; p.s(K, BK, { lw: 5.2, sh: 13, hi: 6, light: 1 }); p.in("M-70 34 L70 34 L70 90 L-70 90Z", () => p.x(K, "uro", MG, 20, { a: 0.95, ox: 0, oy: 6 })); p.t("M-58 34 C-20 42 20 42 54 34", GO, 5, "flat"); p.t("M-18 -14 C-28 6 -30 20 -28 32 M8 -14 C14 4 16 20 14 34", "rgba(6,2,30,.7)", 6, "both"); p.l(K, INK, 4.8);
};
export default sized({
  aim: [0, -292, 0.55],
  ropes: () => ({ ke: [0, 1, 2, 3].map((i) => Object.assign(new Rope(7, [150, 186, 180, 140][i], [62, 70, 64, 52][i], [MD, MG, "#ff5a86", MD][i], { wind: 2.6, grav: [-160, 20, 220, 420][i], shape: (k) => (0.5 + S(Math.min(1, k * 1.5) * Math.PI) * 0.62) * (1 - k ** 3) }), { a: [-2.5, -2.9, 2.9, 2.5][i] })), ta: F.map((s) => Object.assign(new Rope(6, 96, 9, INK, { wind: 1, grav: 520, shape: () => 1 }), { s })) }),
  draw(p, o, R, t, dt) {
    const c = o.crouch, A = clamp(o.arm, -0.8, 1.7), up = Math.max(0, A), bk = Math.max(0, -A), m = o.mouth, rg = o.rage, hop = Math.abs(S(t * 2.2)) * 3, by = c * 30 - o.br * 2 - hop * 0.6, hy = -322 + c * 58 - o.br * 3 - hop + S(t * 1.3) * 2, L = -0.05 + o.lean * 0.055 + S(t * 0.9) * 0.014, paw = S(t * 1.1) > 0.3 ? S(t * 7) * 0.1 : 0;
    // うしろへ流れる鬣
    R.ke.forEach((r, i) => { r.step(-14 - i * 12, hy - 50 + i * 26, r.a, dt, t * 1.5 + i); const T = r.path(0.02); p.s(T, r.col, { lw: 5, sh: 9, hi: 5, light: 1, dark: 0.36, grad: 0 }); if (!p.rim) { const q = r.p; let d = `M${q[1][0]} ${q[1][1]}`; for (let n = 2; n < 7; n++) d += ` L${q[n][0]} ${q[n][1]}`; p.l(new Path2D(d), i % 2 ? MH : MG, 4.4); } });
    // 足。左の蹄で地面をかく
    p.part("asi", 48, by * 0.3 - 142, -0.05, asi, 1, 1); p.part("asi", -62, by * 0.3 - 156, 0.3 + paw - up * 0.12, asi, 0.98, 0.98);
    if (!p.rim && paw) for (let i = 0; i < 3; i++) { const k = (t * 2.2 + i / 3) % 1; p.at(-116 - k * 40, -6 - S(k * 3.1) * 18, k * 3, () => p.d("M-5 -5 L6 -3 L3 6 L-6 4Z", D`rgba(255,207,46,${1 - k})`)); }
    p.at(0, 0, L, () => {
      p.part("dou", 0, by - 206, 0, (p) => {
        const K = "M-76 -84 C-102 -60 -94 -14 -74 14 C-62 34 -58 54 -58 78 L58 78 C58 54 62 34 74 14 C94 -14 102 -60 76 -84Z"; p.s(K, FU, { lw: 5.4, sh: 13, hi: 6, light: 0.8 }); round(p, K, -96, 96, "#a890d8", 0.6); p.in(K, () => { p.t("M0 -50 L0 66 M-70 -26 C-52 -4 -20 -4 -2 -16 M70 -26 C52 -4 20 -4 2 -16 M-34 16 C-20 22 -10 22 -3 18 M34 16 C20 22 10 22 3 18 M-32 40 C-20 46 -10 46 -3 42 M32 40 C20 46 10 46 3 42", FD, 6, "both"); p.t("M-46 -30 C-36 -44 -20 -46 -8 -36", MG, 8, "both"); p.t("M46 -30 C36 -44 20 -46 8 -36", MG, 8, "both"); });
        // 袖なしの羽織
        for (const s of F) p.at(0, 0, 0, () => { const V = `M34 -98 C78 -94 104 -72 104 -44 L${rip([[104, -44], [96, 30], [92, 92], [58, 98]], 4, s > 0 ? 9 : 14, 13)} C64 40 66 -10 48 -40 C42 -60 36 -80 34 -98Z`; p.s(V, BK, { lw: 5, sh: 11, hi: 6, light: 1 }); p.in(V, () => { p.x(V, "ya", BL, 16, { a: 0.55 }); p.t("M34 -98 C42 -60 46 -44 52 -34 C68 0 66 44 60 100", MG, 19, "flat"); p.t("M44 -98 C52 -60 56 -44 62 -34 C78 0 76 44 70 100", GO, 4, "flat"); }); p.l(V, INK, 4.8); }, s, 1);
        // 帯と鎖
        p.s("M-74 52 C-30 64 30 64 74 52 L78 88 C30 100 -30 100 -78 88Z", MG, { lw: 5, sh: 9, hi: 5, tex: (p) => p.x("M-74 52 C-30 64 30 64 74 52 L78 88 C30 100 -30 100 -78 88Z", "ichi", MD, 13, { a: 0.8 }) }); p.t("M-75 58 C-30 70 30 70 75 58 M-78 84 C-30 96 30 96 78 84", GO, 4.6, "flat");
      });
      naka(p, "kusari", 0, by - 122, S(t * 2.1) * 0.05, (p) => { kusari(p, [[-62, -6], [-30, 24], [6, 22], [40, 2], [66, -10]]); p.at(-14, 30, 0.1, () => { p.l(oval(0, 18, 18, 17), INK, 15); p.l(oval(0, 18, 18, 17), "#cfd8ea", 7.6); p.s("M-9 30 L9 30 L9 44 L-9 44Z", "#8fa4c8", { lw: 3.4, sh: 4, hi: 3 }); p.d(oval(0, 37, 3), INK); }); });
      // 首
      p.part("kubi", 0, by - 282, 0, (p) => { const K = "M-44 -60 C-40 -20 -56 6 -74 22 C-30 46 30 46 74 22 C56 6 40 -20 44 -60Z"; p.s(K, FU, { lw: 5, sh: 12, hi: 0 }); round(p, K, -70, 70, "#7a60a8", 0.8); p.s("M-50 -14 C-20 2 20 2 50 -14 L56 8 C20 26 -20 26 -56 8Z", BK, { lw: 4.8, sh: 7, hi: 5, light: 1 }); for (const x of [-36, -12, 12, 36]) p.at(x, 6 - Math.abs(x) * 0.14, x * -0.012, () => { p.s("M-9 5 L0 21 L9 5Z", "#e8f0fa", { lw: 3.4, sh: 4, hi: 2 }); byou(p, 0, 2, 7, GO); }); });
    });
    // 槍の位置。O: 柄のまんなか。A がマイナスで引き、プラスで突く
    const cl = C(L), sl = S(L), th = 1.04 - up * 0.34 + bk * 0.16 + S(t * 1.3) * 0.014, sd = up * 58 - bk * 34 + S(t * 1.3) * 2, ox = 14 + S(th) * sd, oy = by - 170 - C(th) * sd - up * 8, px = (k, n) => [ox - S(th) * k + C(th) * n, oy + C(th) * k + S(th) * n], ude = (U, V) => { const Y = by - 268 + c * 8, r = (x) => [x * cl - Y * sl, x * sl + Y * cl]; kaina(p, "ude", ...r(-90), ...px(86, -36), 84, 84, 1, U, V, -1); kaina(p, "ude", ...r(90), ...px(-102, 36), 84, 84, -1, U, V); };
    ude(ue);
    p.at(0, 0, L, () => { for (const s of F) p.part("kata", s * 92, by - 272 + c * 8, s * 0.1, (p) => { const K = "M-36 12 C-40 -22 -18 -38 6 -36 C32 -32 44 -8 40 22 C22 12 -12 6 -36 12Z"; for (const [x, y, a, l] of [[16, -32, 0.5, 34], [34, -12, 1, 32]]) p.at(x, y, a, () => p.s(D`M-10 6 L0 ${-l} L10 6Z`, "#e8f0fa", { lw: 3.8, sh: 5, hi: 3 })); p.s(K, BK, { lw: 5, sh: 9, hi: 6, light: 1 }); p.t("M-34 7 C-12 0 20 6 39 16", MG, 8, "flat"); for (const [x, y] of [[-14, -12], [10, -16]]) byou(p, x, y, 5.4, GO); }, s, 1); });
    // 頭
    p.at(-hy * S(L), hy, L * 0.6 + o.head * 0.1 + S(t * 1.1) * 0.025, () => {
      // 立った鬣
      p.part("tate", -4, -72, S(t * 1.7) * 0.03 - rg * 0.05, (p) => { for (const [x, y, a, l, w, b] of [[-52, 34, -1.9, 104, 38, 16], [-50, 18, -1.56, 138, 42, 24], [-42, 4, -1.24, 148, 46, 28], [34, 6, 0.3, 66, 34, -24], [-28, -6, -0.94, 142, 46, 30], [22, -2, 0, 88, 40, -28], [-12, -10, -0.62, 128, 46, 26], [6, -8, -0.3, 108, 44, -24]]) hono(p, x, y, a, l, w, b); });
      // 耳
      for (const s of F) p.part(s < 0 ? "mimiA" : "mimiB", s * 52, -70, s * (0.42 + (S(t * 3.1 + s * 2) > 0.9 ? 0.2 : 0)) + s * rg * 0.3, (p) => { const K = "M-22 18 C-30 -14 -20 -50 6 -78 C26 -46 30 -12 22 18Z"; p.s(K, FU, { lw: 5, sh: 10, hi: 5 }); p.s("M-11 10 C-16 -12 -8 -36 5 -56 C16 -34 18 -10 12 10Z", "#c0507e", { lw: 3.2, sh: 7, hi: 0 }); if (s > 0) for (const [x, y] of [[26, -24], [28, -4]]) { p.l(oval(x, y, 9), INK, 8); p.l(oval(x, y, 9), GO, 4.4); } }, s, 1);
      // 下あご
      const d = m ? 28 : 0;
      p.part(m ? "agoA" : "agoB", 0, 0, 0, (p) => { p.f(D`M-50 108 L50 108 L44 ${166 + d} L-44 ${166 + d}Z`, "#24041c", 4.4); if (m) { p.s("M-26 182 C-28 156 -10 150 0 158 C10 150 28 156 26 182Z", "#ff5a86", { lw: 3.4, sh: 6, hi: 4 }); } for (let i = 0; i < 6; i++) { const x = -32.5 + i * 13; p.s(D`M${x - 6.5} ${158 + d} L${x - 6} ${141 + d} Q${x} ${136 + d} ${x + 6} ${141 + d} L${x + 6.5} ${158 + d}Z`, "#ffeecb", { lw: 3, sh: 3, hi: 2, grad: 0.3 }); } p.s(D`M-54 ${118 + d * 0.7} C-58 ${164 + d} -32 ${184 + d} 0 ${184 + d} C32 ${184 + d} 58 ${164 + d} 54 ${118 + d * 0.7} C50 ${146 + d} 30 ${155 + d} 0 ${155 + d} C-30 ${155 + d} -50 ${146 + d} -54 ${118 + d * 0.7}Z`, MU, { lw: 5, sh: 9, hi: 5, light: 0.9 }); for (const x of [-12, 0, 12]) p.t(D`M${x} ${180 + d} L${x * 1.5} ${200 + d}`, FU, 8, "out"); });
      naka(p, "ueba", 0, 0, 0, (p) => { for (let i = 0; i < 6; i++) { const x = -35 + i * 14, y = 124 - Math.abs(x) * 0.12; p.s(D`M${x - 7} ${y - 12} L${x + 7} ${y - 12} L${x + 6.4} ${y + 12} Q${x} ${y + 17} ${x - 6.4} ${y + 12}Z`, i === 4 ? GO : "#fffaf0", { lw: 3, sh: 3, hi: 2, grad: 0.16 }); } });
      // 顔
      p.part("kao", 0, 0, 0, (p) => {
        const K = "M0 -100 C-40 -100 -72 -82 -76 -46 C-80 -14 -64 6 -52 34 C-44 56 -46 80 -44 100 L44 100 C46 80 44 56 52 34 C64 6 80 -14 76 -46 C72 -82 40 -100 0 -100Z"; p.s(K, FU, { lw: 5.6, sh: 0, hi: 7, light: 1, grad: 0.16 }); round(p, K, -84, 84, "#9a78d0", 0.6); p.in(K, () => { p.t("M-20 -36 C-16 10 -16 50 -24 84 M20 -36 C16 10 16 50 24 84", FL, 8, "both"); p.t("M-64 0 C-50 10 -42 30 -38 54 M64 0 C50 10 42 30 38 54", FD, 5, "both"); });
        // 隈取り
        for (const s of F) p.at(0, 0, 0, () => { p.t("M16 -68 C32 -68 54 -64 70 -76", MG, 11, "in"); p.t("M22 4 C36 18 52 14 68 -8", MG, 12, "both"); p.t("M17 22 C28 36 40 38 54 24", MG, 10, "both"); }, s, 1); p.d("M0 -80 C11 -62 13 -48 0 -26 C-13 -48 -11 -62 0 -80Z", MG); p.t("M0 -16 L0 46", MG, 9, "both"); p.l(K, INK, 5);
        // 鼻づら
        const N = "M0 72 C-26 68 -54 76 -60 102 C-64 122 -52 128 -34 122 C-20 117 -10 120 0 123 C10 120 20 117 34 122 C52 128 64 122 60 102 C54 76 26 68 0 72Z"; p.s(N, MU, { lw: 5.4, sh: 10, hi: 6, light: 1 }); for (const s of F) p.at(0, 0, 0, () => { p.s("M14 106 C12 90 24 76 42 80 C54 86 50 102 42 108 C32 104 26 114 20 114 C15 112 14 110 14 106Z", "#2a0c2c", { lw: 4.2, sh: 0, hi: 0 }); p.t("M21 106 C22 94 32 88 43 89", "#a03a7a", 4.4, "both"); p.t("M12 84 C20 74 34 71 46 74", "#e4d4ff", 4.6, "both"); }, s, 1); p.t("M0 88 L0 120", FD, 5, "both");
      });
      // 革の面繋と銜
      naka(p, "omo", 0, 0, 0, (p) => {
        for (const s of F) { const e = `M${s * 62} 116 C${s * 64} 66 ${s * 84} 10 ${s * 77} -58`; p.t(e, INK, 17, "flat"); p.t(e, "#4a3a8a", 9, "flat"); } p.t("M-58 62 C-24 70 24 70 58 62", INK, 19, "flat"); p.t("M-58 62 C-24 70 24 70 58 62", "#4a3a8a", 11, "flat"); for (const x of [-42, -21, 0, 21, 42]) byou(p, x, 67 - (x / 58) ** 2 * 4, 5.4, GO);
        p.t("M-62 127 C-24 136 24 136 62 127", INK, 15, "flat"); p.t("M-62 127 C-24 136 24 136 62 127", GO, 8, "flat"); p.t("M-40 128 C-20 133 10 134 30 132", "#fff3b0", 2.6); for (const s of F) { p.l(oval(s * 68, 124, 18), INK, 13.6); p.l(oval(s * 68, 124, 18), GO, 7.4); p.l(oval(s * 68, 124, 20), "#fff3b0", 1.6); }
      });
      R.ta.forEach((r) => { r.step(r.s * 70, 142, 1.57 - r.s * 0.4, dt, t + r.s); p.s(r.path(1), "#4a3a8a", { lw: 4, sh: 3, hi: 2 }); });
      const b = blink(t, 6), E = { r: 27, h: 0.74, size: 0.62 + rg * 0.1, iris: CY, rim: "#0a3a8a", core: "#f0ffff", vein: "#ff6a9a", lid: "#7a2a6a", low: "#c04a8a", up: 0.4, bag: 0.84, lw: 4.4, bar: 0.34 }, op = b * (0.94 + rg * 0.06); for (const s of F) medama(p, s < 0 ? "meL" : "meR", { x: s * 48, y: -32, tilt: s * -0.42, open: op, dx: S(t * 1.7) * 4, dy: 1, ...E }); if (!p.rim) for (const s of F) p.glow(s * 46, -32, 46, "rgba(57,230,255,.95)", (0.35 + rg * 0.65) * b);
      naka(p, "mayu", 0, rg * 3, 0, (p) => { for (const s of F) p.at(0, 0, 0, () => p.s("M12 -24 C26 -38 50 -58 78 -66 C84 -58 82 -50 76 -48 C54 -48 32 -36 18 -14Z", MD, { lw: 4.2, sh: 5, hi: 4, light: 1 }), s, 1); });
      p.part("mae", 0, -84, S(t * 1.9) * 0.03, (p) => { for (const [x, y, a, l, w, b] of [[20, 0, 2.5, 46, 26, 8], [-20, 2, 3.7, 50, 28, -8], [4, -4, 3.0, 62, 32, 8]]) hono(p, x, y, a, l, w, b); });
    }, 0.87);
    // 槍はいちばん手前。前腕、柄、こぶしの順
    ude(null, mae); p.part("yariB", ox, oy, th, yariB); p.part("yariA", ox, oy, th, yariA); p.part("ho", ...px(-196, 0), th, ho); for (const [k, n] of [[86, 1], [-102, -1]]) p.part("te", ...px(k, 0), th, (p) => kobusi(p, FU, { nail: BK, dark: "rgba(90,60,140,.7)", sh: 5, grad: 0.06 }), n * 0.94, 0.94);
    // 突きの光と、蹄の稲光
    if (!p.rim) { const [u, v] = px(-334, 0), z = clamp(up * 1.2) * 0.9 + 0.25 + S(t * 5) * 0.1; p.glow(u, v, 60, "rgba(160,240,255,.9)", z); if (up > 0.5) p.at(u, v, t * 4, () => p.d("M0 -30 L4 -4 L30 0 L4 4 L0 30 L-4 4 L-30 0 L-4 -4Z", "#fff"), up); if (rg > 0.3) for (const s of F) { const q = dice(1 + Math.floor(t * 14) * 7 + (s > 0 ? 3 : 0)); let d = D`M${s * 70} -8`, x = s * 70, y = -8; for (let i = 0; i < 5; i++) { x += s * (18 + q() * 16); y += (q() - 0.6) * 44; d += D` L${x} ${y}`; } p.t(d, CY, 9 * rg, "out"); p.t(d, "#fff", 4 * rg, "out"); } }
  },
}, 0.85);
