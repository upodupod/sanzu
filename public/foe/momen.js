// 一反木綿。黄八丈の布がしぼられて人の形になったもの。裂け目から目玉がのぞき、口は安全ピンで留まる
import { INK, Rope, bend, clamp, tube } from "../paper.js";
import { C, D, S, blink, kiba, lit, medama, naka, oval, rip, round, sized } from "./kit.js";
const KI = "#ffc62a", KC = "#4a2010", RE = "#dc2440", RD = "#7a0e2a", CR = "#fff3d8", GI = "#dfe8f6", GD = "#7f8ca8", WO = "#c98a4a", F = [-1, 1];
// 黄八丈の格子。a: 布目の傾き
const gara = (p, K, a, ox = 0, oy = 0) => p.in(K, (g) => { g.translate(ox, oy); g.rotate(a); let b = "", r = "", w = ""; for (let i = -5; i < 6; i++) { const k = i * 62; b += D`M${k} -300 h15 v600 h-15Z M-300 ${k} v15 h600 v-15Z `; r += D`M${k + 32} -300 h5 v600 h-5Z M-300 ${k + 32} v5 h600 v-5Z `; w += D`M${k + 45} -300 h4 v600 h-4Z M-300 ${k + 45} v4 h600 v-4Z `; } g.globalAlpha = 0.46; p.d(b, KC); g.globalAlpha = 0.85; p.d(r, RE); g.globalAlpha = 0.8; p.d(w, CR); });
const nuno = (p, K, a, ox, oy, o = {}) => { p.s(K, KI, { lw: 0, sh: 0, hi: 0, grad: 0 }); gara(p, K, a, ox, oy); p.s(K, "rgba(255,198,42,0)", { lw: 4.8, sh: 12, hi: 5, light: 0.9, dark: 0.34, grad: 0.18, ...o }); };
// 動く帯。まんなかの線 B に沿って布目を引く
const obi = (p, B, w, lw = 4.8) => { const T = tube(B, w), n = B.length - 1; p.s(T, KI, { lw, sh: 9, hi: 4, light: 0.9, dark: 0.38, grad: 0 }); if (p.rim) return; const b = new Path2D(), r = new Path2D(), l = new Path2D(); for (let i = 1; i < n; i++) { const [x, y] = B[i], dx = B[i + 1][0] - B[i - 1][0], dy = B[i + 1][1] - B[i - 1][1], d = Math.hypot(dx, dy) || 1, q = w(i / n) * 0.47, u = (-dy / d) * q, v = (dx / d) * q, P = i % 3 === 0 ? b : i % 3 === 1 ? r : null; if (P) { P.moveTo(x - u, y - v); P.lineTo(x + u, y + v); } l[i === 1 ? "moveTo" : "lineTo"](x + u * 0.36, y + v * 0.36); } p.g.save(); p.g.globalAlpha *= 0.62; p.l(b, KC, 12); p.l(l, KC, 9); p.g.restore(); p.l(r, RE, 3.4); };
// 安全ピン。上が留め金、下が輪
const pin = (l) => (p) => { p.t(D`M-6 0 L-6 ${l} M6 0 L6 ${l}`, INK, 8.4, "flat"); p.l(oval(0, l + 3, 7.4), INK, 8.4); p.t(D`M-6 0 L-6 ${l} M6 0 L6 ${l}`, GI, 4, "flat"); p.l(oval(0, l + 3, 7.4), GI, 4); p.s("M-12 -13 C-12 -20 12 -20 12 -13 L12 4 L-12 4Z", GI, { lw: 3.4, sh: 5, hi: 3 }); p.t("M-6 -12 L-6 0", "#ffffff", 3, "both"); };
// しぼり目の1段。w: 半分の幅、h: 厚み、d: 傾き
const siwa = (w, h, d) => D`M${-w} ${d - h * 0.3} C${-w * 0.4} ${d - h * 1.1} ${w * 0.3} ${-d - h} ${w} ${-d - h * 0.45} C${w + 9} ${-d - h * 0.1} ${w + 9} ${-d + h * 0.2} ${w} ${-d + h * 0.4} C${w * 0.3} ${-d + h * 1.15} ${-w * 0.4} ${d + h * 1.1} ${-w} ${d + h * 0.5} C${-w - 9} ${d + h * 0.2} ${-w - 9} ${d - h * 0.1} ${-w} ${d - h * 0.3}Z`;
const DAN = [[78, 32, 20, 0], [56, 28, 17, 1], [48, 26, 16, 0], [66, 32, 20, 1], [84, 34, 22, 0]]; // 下から順に [半分の幅, 厚み, 傾き, 裏地か]
export default sized({
  aim: [0, -244, 0.56],
  ropes: () => ({ o: F.map((s) => new Rope(8, 190, 34, s < 0 ? RE : "#b81a36", { wind: 2.4, grav: 60, shape: (k) => 0.8 + k * 0.5 })), be: new Rope(7, 100, 30, RE, { grav: 700, wind: 0.6, shape: (k) => 0.9 + k * 0.2 }) }),
  draw(p, o, R, t, dt) {
    const c = o.crouch, m = o.mouth, rg = o.rage, A = clamp(o.arm, -0.7, 1.6), up = Math.max(0, A), fu = S(t * 1.5) * 6, hy = -246 + c * 50 + fu * 1.1 - o.br, sw = S(t * 1.1) * 7 + o.lean * 9, L = o.lean * 0.04;
    // うしろになびく裏地の帯
    R.o.forEach((r, i) => { const s = F[i]; r.step(s * 26 + sw, hy + 60, s > 0 ? -0.5 : Math.PI + 0.5, dt, t + i * 1.7); const T = r.path(1); p.s(T, r.col, { lw: 4.4, sh: 8, hi: 4, grad: 0 }); });
    // 反物。ここから布がほどけて立ち上がる
    p.part("tan", 0, -44, 0, (p) => {
      const K = "M-150 -40 L96 -40 C124 -40 140 -22 140 2 C140 28 122 42 96 42 L-150 42Z"; nuno(p, K, 0, -20, 4, { sh: 16 }); p.in(K, () => { p.t("M-150 -28 L130 -28", "rgba(255,255,255,.55)", 6, "both"); p.t("M-150 34 L130 34", "rgba(60,8,40,.55)", 18, "flat"); }); p.l(K, INK, 5);
      p.s(oval(-150, 1, 34, 42), CR, { lw: 5, sh: 8, hi: 4 }); { let d = ""; for (let i = 0; i <= 54; i++) { const a = i * 0.36, q = 0.16 + (i / 54) * 0.78; d += (i ? "L" : "M") + D`${-150 + C(a) * 34 * q} ${1 + S(a) * 42 * q} `; } p.t(d, RE, 5, "flat"); } p.s(oval(-150, 1, 9, 11), WO, { lw: 3.6, sh: 4, hi: 3 }); p.d(oval(-150, 1, 4, 5), "#5a2a10");
      // 帯紙。「一反」
      p.at(32, 0, 0, () => { p.s("M6 -46 L78 -46 L82 46 L10 46Z", CR, { lw: 4.4, sh: 9, hi: 3 }); p.t("M8 -34 L80 -34 M11 34 L81 34", RE, 5, "flat"); p.t("M25 -20 L63 -21", INK, 6, "flat"); p.t("M27 -5 L62 -6 M32 -5 C32 12 30 22 24 30 M36 7 L58 6 C54 18 46 26 36 30 M38 10 C46 20 54 27 64 30", INK, 4.8, "flat"); });
      p.s(`M96 40 C120 42 140 26 142 6 C160 20 196 26 226 22 L${rip([[226, 22], [232, 34], [224, 42]], 3, 4, 6)} C190 46 140 48 96 42Z`, KI, { lw: 4.6, sh: 6, hi: 4 }); for (const x of [148, 172, 196]) p.t(D`M${x} 20 L${x - 2} 44`, KC, 8, "flat"); p.t("M150 34 L224 33", RE, 3.4, "flat");
    });
    // しぼられた胴。下から積む
    DAN.forEach(([w, h, d, u], i) => { const k = i / 4, y = -92 - i * 23 + c * i * 6 + fu * k, x = sw * k * 0.7 + S(t * 1.5 - i * 0.6) * 4 * (1 - k * 0.4), q = 1 + S(t * 1.5 - i * 0.7) * 0.03; p.part("dan" + i, x, y, 0, (p) => { const K = siwa(w, h, d), a = -Math.atan2(d * 1.6, w); if (u) { p.s(K, RE, { lw: 4.8, sh: 11, hi: 5, light: 0.9, dark: 0.46 }); p.in(K, () => { for (const v of [-0.5, 0.1, 0.62]) p.t(D`M${-w} ${d + h * v} C${-w * 0.3} ${d + h * (v - 0.2)} ${w * 0.3} ${-d + h * (v - 0.1)} ${w} ${-d + h * v}`, v > 0.4 ? RD : v < 0 ? "#ff8a96" : "#a81430", 5, "both"); }); } else { nuno(p, K, a, i * 13, 4); p.t(D`M${-w * 0.8} ${d + h * 0.1} C${-w * 0.3} ${d - h * 0.3} ${w * 0.3} ${-d - h * 0.2} ${w * 0.8} ${-d}`, "rgba(60,8,30,.5)", 6, "both"); } round(p, K, -w - 14, w + 14, "#5a1430", 0.6); }, q, 1); });
    // 腕。左は倍率の札を巻きとり、右は刃のようにとがる
    const nx = sw * 0.8, ny = hy + 92;
    { const x = -188 - up * 16, y = -166 - up * 26 + S(t * 1.3) * 7, B = bend([nx - 40, ny + 4], [nx - 104, ny - 84], [x - 10, y - 116], [x - 6, y - 40], 16); 
      p.part("bai", x, y, -0.1 + S(t * 1.3) * 0.06, (p) => { p.s("M0 -82 L50 -54 L50 72 L-50 72 L-50 -54Z", WO, { lw: 5, sh: 10, hi: 5, light: 1 }); p.l("M0 -71 L42 -47 L42 64 L-42 64 L-42 -47Z", "#8a4a1a", 3); p.s(oval(0, -62, 6), GD, { lw: 3, sh: 2, hi: 2 }); p.at(-2, 6, 0, () => { p.t("M-18 -28 C-22 -14 -28 -4 -36 4 M-25 -10 L-25 30 M8 -30 L10 -20 M-10 -18 L30 -19 M-2 -13 L2 -4 M22 -14 L18 -4 M-14 1 L34 0 M-5 9 L-5 30 M-7 9 L25 9 L25 30 M-5 28 L25 28", RE, 6, "flat"); }, 1.14); });
      obi(p, B, (k) => 44 - k * 8 + S(k * Math.PI) * 6);
      for (const [y0, y1, w] of [[-52, -20, 25], [44, 60, 24]]) p.part("maki" + w, x, y, -0.1 + S(t * 1.3) * 0.06, (p) => { const K = D`M-61 ${y0 + 6} C-20 ${y0 + 2} 20 ${y0 - 10} 59 ${y0 - 14} C67 ${y0 - 10} 67 ${y0 + w - 16} 59 ${y0 + w - 14} C20 ${y0 + w - 8} -20 ${y0 + w + 4} -61 ${y0 + w + 6} C-67 ${y0 + w} -67 ${y0 + 10} -61 ${y0 + 6}Z`; nuno(p, K, -0.22, 0, y1, { sh: 6, lw: 4.4 }); }); 
      p.part("hasi", x + 52, y + 52, 0.3 + S(t * 2.2) * 0.12, (p) => { const K = `M-10 -14 C10 -18 26 -4 30 16 C34 38 26 56 30 74 L${rip([[30, 74], [16, 80], [2, 76]], 3, 9, 7)} C0 52 8 40 4 22 C2 12 -4 10 -12 10Z`; p.s(K, KI, { lw: 4.4, sh: 7, hi: 4 }); p.in(K, () => { for (const y of [4, 34, 64]) p.t(D`M-14 ${y} L44 ${y + 4}`, KC, 9, "flat"); p.t("M-12 0 C12 -6 20 20 18 80", RE, 4, "flat"); }); }); }
    { const sg = A < 0 ? A * 0.5 : A, x = 236 + sg * 10, y = -292 + sg * 150 + S(t * 1.4 + 1) * 8 + c * 30, B = bend([nx + 34, ny + 6], [nx + 150, ny + 52 - sg * 70], [x - 96, y + 150 - sg * 120], [x, y], 20); obi(p, B, (k) => (44 + S(k * Math.PI) * 14) * Math.min(1, (1 - k) * 4.6) + 2); const [ax, ay] = B[13], a = Math.atan2(B[14][1] - B[12][1], B[14][0] - B[12][0]); p.part("pinL", ax, ay, a + 0.5, (p) => p.at(0, -26, 0, () => pin(46)(p)), 1.05, 1.05);
      if (!p.rim) { const k = (t * 0.6) % 1; if (k < 0.3) { const z = S((k / 0.3) * Math.PI); p.glow(x, y + 8, 26, "rgba(255,250,220,1)", z); p.at(x, y + 8, t, () => p.d("M0 -15 L2.6 -2.6 L15 0 L2.6 2.6 L0 15 L-2.6 2.6 L-15 0 L-2.6 -2.6Z", "#fff"), z); } } }
    // 頭
    p.at(sw, hy, L + o.head * 0.08 + S(t * 0.9) * 0.04, () => {
      // 頭のてっぺん。しぼり上げて横へ流した布の先
      { const w1 = S(t * 1.6) * 0.05 + rg * 0.06, w2 = S(t * 1.6 - 0.7) * 0.07; p.part("saki", 62 + w1 * 60, -118 + w2 * 30, 1.02 + w1 * 2 + w2, (p) => { const K = `M-15 8 C-22 -14 -30 -32 -46 -52 L${rip([[-46, -52], [-26, -64], [-6, -54], [12, -68], [34, -56], [54, -62]], 4, 6, 9)} C36 -34 24 -12 18 8Z`; nuno(p, K, 0.1, -10, -30, { sh: 9 }); p.s(`M4 8 C6 -14 12 -34 22 -60 L${rip([[22, -60], [34, -56], [54, -62]], 3, 9, 9)} C36 -34 24 -12 18 8Z`, RE, { lw: 4, sh: 7, hi: 3 }); p.t("M-8 6 C-12 -12 -18 -30 -28 -46", "rgba(60,8,30,.45)", 5, "in"); });
      [[50, -112, 25, 17, 9, 1, 0.8], [25, -98, 44, 21, 11, 0, 0.36]].forEach(([x, y, w, h, d, u, a], i) => p.part("neji" + i, x + w1 * (60 - i * 20), y, a + w1, (p) => { const K = siwa(w, h, d); if (u) { p.s(K, RE, { lw: 4.6, sh: 9, hi: 5, light: 0.9 }); p.t(D`M${-w * 0.8} ${d} C${-w * 0.3} ${d - h * 0.3} ${w * 0.3} ${-d - h * 0.2} ${w * 0.8} ${-d}`, RD, 5, "both"); } else { nuno(p, K, -0.36, 8, 2, { sh: 9 }); p.t(D`M${-w * 0.8} ${d} C${-w * 0.3} ${d - h * 0.3} ${w * 0.3} ${-d - h * 0.2} ${w * 0.8} ${-d}`, "rgba(60,8,30,.45)", 5, "both"); } })); }
      if (m) { R.be.step(8, 60, 1.4, dt, t); }
      p.part("kao", 0, 0, 0, (p) => {
        const K = "M0 -88 C-56 -88 -98 -56 -96 -4 C-94 46 -56 80 0 82 C56 80 94 46 96 -4 C98 -56 56 -88 0 -88Z"; nuno(p, K, 0.16, 4, 0, { lw: 5.4, sh: 0, hi: 6 });
        const b1 = "M-94 18 C-30 54 44 50 95 6 C97 20 94 34 86 46 C52 92 -48 96 -84 48 C-90 38 -94 28 -94 18Z"; nuno(p, b1, 0.1, 10, 6, { lw: 4.4, sh: 0 }); p.t("M-88 34 C-40 74 40 74 88 28", "rgba(60,8,30,.45)", 6, "both");
        const b2 = "M-95 -22 C-52 -62 40 -84 88 -48 C78 -78 40 -96 0 -96 C-52 -94 -92 -64 -95 -22Z"; nuno(p, b2, -0.34, -6, -30, { lw: 4.4, sh: 0 }); p.t("M-84 -40 C-44 -74 30 -88 76 -62", "rgba(255,255,255,.5)", 5, "both"); round(p, K, -112, 112, "#8a2a20", 0.6); lit(p, K, -34, -50, 90, "#fff8d8", 0.5, "source-over", 0.8);
        // 目の裂け目
        for (const [x, y, w, h, n] of [[-42, -14, 46, 38, 3], [46, -16, 40, 32, 12]]) { const Q = `M${rip([[x - w, y + 4], [x - w * 0.5, y - h], [x + w * 0.5, y - h * 0.96], [x + w, y - 2], [x + w * 0.5, y + h * 0.9], [x - w * 0.5, y + h], [x - w, y + 4]], 4, n, 10)}Z`; p.f(Q, "#2a0614", 4.4); p.l(Q, RE, 5); p.l(Q, INK, 1.6); }
      });
      const b = blink(t, 8), E = { slit: 0, iris: "#18d8c4", rim: "#06403c", core: "#d8fff4", vein: "#e0304a", lid: "#d89a1a", low: "#c8203a", up: 0.76, bag: 0.86, lw: 3.6 }; medama(p, "meL", { x: -42, y: -14, r: 32, tilt: 0.12, open: b * (0.92 + rg * 0.08), dx: S(t * 1.2) * 7, dy: S(t * 0.7) * 3, size: 0.52, ...E }); medama(p, "meR", { x: 46, y: -16, r: 26, tilt: -0.2, open: b * (0.62 + rg * 0.38), dx: S(t * 1.2) * 5, dy: S(t * 0.7) * 2, size: 0.5, ...E }); if (rg > 0.02 && !p.rim) for (const s of F) p.glow(s * 44, -15, 56, "rgba(40,255,220,.9)", Math.min(1, rg));
      // 口。布の裂け目
      naka(p, m ? "kutiA" : "kutiB", 0, 0, 0, (p) => { const d = m ? 40 : 0, Q = `M${rip([[-64, 26], [-30, 40], [6, 45], [40, 36], [72, 16], [58, 40 + d * 0.8], [24, 58 + d], [-16, 58 + d], [-50, 42 + d * 0.8], [-64, 26]], 3, 21, 9)}Z`; p.f(Q, "#2a0414", 4.4); p.in(Q, () => { if (m) p.d(oval(0, 100, 44, 26), RD); for (const [x, w, h] of [[-42, 14, 16], [-22, 13, 13], [-2, 14, 18], [18, 13, 13], [38, 14, 18], [54, 12, 13]]) kiba(p, x, 35 + (1 - ((x - 4) / 64) ** 2) * 10, w, m ? h * 1.5 : h); if (m) for (const [x, h] of [[-34, 18], [-8, 16], [18, 18], [42, 17]]) kiba(p, x, 98 - ((x - 4) / 60) ** 2 * 16, 14, -h); }); p.l(Q, RE, 5.4); p.l(Q, INK, 1.8); });
      if (m) { const T = R.be.path(1); p.s(T, RE, { lw: 4.4, sh: 8, hi: 4, light: 0.9, grad: 0 }); const q = R.be.p; if (!p.rim && q) { let d = new Path2D(); q.forEach(([x, y], i) => i && i < 7 && d[i === 1 ? "moveTo" : "lineTo"](x, y)); p.l(d, RD, 4); } }
      // 口を留めるピン。まゆにも1本
      for (const [i, x, y, a] of [[0, -36, 28, 0.16], [1, 4, 34, -0.04], [2, 44, 24, -0.26]]) p.part("pin", x, y + (m ? 8 : 0), a + (m ? [0.5, 0.2, -0.6][i] : 0) + S(t * 2 + i) * 0.03, pin(26), 0.72, m ? 0.9 : 0.72);
      p.part("pinM", 62, -58, -1.1, pin(34), 0.76, 0.76);
    });
    // まわりの風
    if (!p.rim) for (let i = 0; i < 3; i++) { const k = (t * 0.42 + i / 3) % 1, y = -70 - k * 180, w = 120 + S(k * 3) * 50; p.g.save(); p.g.globalAlpha *= S(k * Math.PI) * 0.32; const d = new Path2D(); d.ellipse(sw * k, y, w, 20, 0, 0.3 + i, 2.5 + i); p.l(d, "#fff3c8", 4); p.g.restore(); }
  },
}, 0.94);
