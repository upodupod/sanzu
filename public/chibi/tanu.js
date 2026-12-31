// 隠神。黒い羽織に萌黄の裏、丸い腹、しめ縄と赤いふんどし、縞のしっぽ、八の徳利。手前の手に木の葉
import { INK, disc } from "../paper.js";
import { aruku, kao, men } from "./rig.js";
const BR = "#9a5420", BD = "#5a2c10", CR = "#ffe7bd", BK = "#1b1813", LI = "#a8e63a", RE = "#e8122f", GO = "#ffcf2e", RP = "#efe0ba";
const O = "M4 8 C-16 14 -42 2 -52 -18 C-60 -38 -52 -58 -54 -80 L-43 -68 L-36 -84 L-28 -68 L-17 -78 C-12 -58 -18 -40 -4 -14Z", SODE = "M-9 -10 C2 -16 14 -10 18 0 L26 30 C14 40 -12 40 -23 32 C-22 14 -18 2 -9 -10Z";
const uroko = (p, d, y, x0 = -34) => p.in(d, () => { let s = ""; for (let r = 0; r < 2; r++) for (let x = x0 + (r ? 5 : 0); x < 36; x += 10) s += `M${x} ${y + r * 9 + 9} l5 -9 l5 9Z `; p.d(s, "#6f9a2c"); });
export default {
  art: {
    kao: kao(0.64, "M-130 -190 L130 -190 L130 60 L46 34 L34 24 L18 34 L4 26 L-14 36 L-26 20 L-46 22 L-130 40Z"),
    o: (p) => { men(p, O, BR, { sh: 9 }); p.in(O, () => { p.d("M-70 -62 L-48 -52 L-36 -60 L-26 -50 L-8 -60 L-8 -100 L-70 -100Z M-70 -34 L-46 -24 L-34 -34 L-22 -22 L-6 -28 L-4 -14 L-20 -6 L-32 -16 L-44 -6 L-66 -18Z M-46 14 L-34 -2 L-22 4 L-14 -10 L6 0 L-4 20Z", BD); }); p.l(O, INK, 2.6); },
    asi: (p) => { men(p, "M-10 -8 L11 -8 L12 18 L-10 18Z", BD); men(p, "M-11 16 L12 16 C21 18 27 22 27 29 L-13 29Z", "#3a1c0c", { sh: 5 }); p.t("M3 17 L18 26 M14 18 L6 28", RE, 3.6, "flat"); p.f("M-14 28 L28 28 L28 33 L-14 33Z", "#8a5a2c", 2.4); },
    haori: (p) => { const H = "M-22 -32 C-36 -16 -42 10 -40 30 C-24 36 24 36 42 30 C44 8 38 -16 25 -32Z"; men(p, H, BK, { sh: 7 }); uroko(p, H, 11, -44); p.l(H, INK, 2.6); },
    dou: (p) => {
      men(p, "M-24 6 C-30 -8 -28 -24 -18 -34 L20 -34 C32 -24 34 -8 28 6 C16 14 -12 14 -24 6Z", CR, { sh: 9 }); p.t("M-12 -26 C-6 -22 -4 -22 0 -24 M14 -26 C10 -22 8 -22 4 -24", "#c08a50", 2.4); p.l("M4 -6 Q8 -2 5 1", "#a86a3a", 2.4);
      men(p, "M-20 -36 C-34 -22 -38 0 -36 12 L-22 12 C-24 -6 -20 -22 -8 -36Z M22 -36 C36 -22 42 0 40 12 L27 12 C30 -6 24 -22 12 -36Z", BK, { sh: 5 }); p.t("M-9 -36 C-20 -22 -24 -6 -22 12 M13 -36 C24 -22 30 -6 27 12", LI, 5, "flat"); p.t("M-11.6 -36 C-22.6 -22 -26.6 -6 -24.6 12 M15.6 -36 C26.6 -22 32.6 -6 29.6 12", INK, 2, "flat");
      men(p, "M-29 2 C-10 10 14 10 33 2 L34 13 C14 21 -12 21 -29 13Z", RP, { sh: 5 }); p.t("M-20 6 L-22 15 M-9 9 L-11 18 M2 10 L1 19 M13 9 L13 18 M24 6 L25 15", "#9a7a44", 2.4); men(p, "M-7 15 L11 15 L12 32 L2 39 L-8 32Z", RE, { sh: 4 }); p.t("M-8 31 L2 37.6 L12 31", GO, 3.4, "flat"); p.f("M16 15 L27 13 L29 31 L18 33Z", "#fff6e6", 2.4); p.t("M21 19 L19.6 28 M23.4 18.6 L26 27", INK, 2.6, "out");
    },
    sode: (p) => { men(p, SODE, BK, { sh: 8 }); uroko(p, SODE, 16); p.in(SODE, () => p.l("M-28 30 C-12 39 12 39 30 29", LI, 5)); p.l(SODE, INK, 2.6); },
    happa: (p) => { men(p, "M0 -7 L22 -7 L22 7 L0 8Z", BD, { sh: 4 }); for (const a of [-0.72, 0.72, 0]) p.at(30, 0, a, () => { const L = "M0 0 C6 -17 26 -21 48 0 C26 21 6 17 0 0Z"; men(p, L, LI, { sh: 6 }); p.t("M0 0 L42 0 M12 0 L22 -8 M12 0 L22 8 M24 0 L32 -6 M24 0 L32 6", "#4c7a10", 2.4, "out"); }); men(p, "M16 -10 C26 -13 36 -9 36 0 C36 9 26 13 16 10Z", BD, { sh: 4 }); p.t("M30 -5 L38 -6 M31 0 L40 0 M30 5 L38 6", "#1b0a04", 3.4, "out"); },
    tokkuri: (p) => { p.f("M-5 -16 L5 -16 L5 -6 L-5 -6Z", BR, 2.4); const T = "M-6 -7 C-24 -2 -27 18 -20 27 C-12 35 12 35 20 27 C27 18 24 -2 6 -7Z"; men(p, T, BR, { sh: 7 }); p.in(T, () => p.d("M-30 10 C-22 4 -16 12 -10 7 C-4 3 4 3 10 7 C16 12 22 4 30 10 L30 44 L-30 44Z", CR)); p.l(T, INK, 2.6); p.t("M-4 12 C-6 19 -9 23 -14 26", INK, 5, "both"); p.t("M4 12 C6 20 10 24 15 26", INK, 5, "both"); p.f("M-8 -11 L8 -11 L8 -6 L-8 -6Z", RE, 2); men(p, disc(0, -20, 9, 8), BD, { sh: 3 }); },
  },
  draw(R, C) {
    const { wx, vy, go, k, time, w, bare } = C, A = C.a, te = () => { if (!bare) R.put("happa", 25 + Math.cos(A) * k * 12, -54 + Math.sin(A) * k * 12, A + k * 2 + Math.sin(w * 2) * 0.05); R.put("sode", 26, -60, -0.62 + (bare ? Math.sin(w) * -0.6 * go : A * 0.35 - k * 0.3) + wx * 0.2, 0.76, 0.8); };
    R.put("o", -18, -22, -0.06 + wx * 0.34 - vy * 0.14 + Math.sin(time * 3) * 0.08, 0.98); R.put("sode", -20, -63, 0.55 + wx * 0.2 + (bare ? Math.sin(w) * 0.6 * go : 0), -0.9, 0.9, "奥"); if (C.back) te();
    R.put("haori", 0, -40, wx * 0.14, 1 + go * Math.abs(C.step) * 0.08, 1); aruku(R, C, -29, -13, 14); R.put("dou", 0, -38); if (!bare) R.put("tokkuri", -37 + wx * 5, -36 + Math.sin(w * 2 + 1) * go * 3, 0.1 + wx * 0.5 + Math.sin(time * 2.2) * 0.07, 0.86); R.put("kao", 3, -76 + Math.sin(w * 2) * go * 1.8, -C.lean * 0.4 + Math.sin(time * 2.4) * 0.03); if (!C.back) te();
  },
  solo: "o tokkuri happa sode奥 asi", inner: "dou",
};
