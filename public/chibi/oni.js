// 羅刹。白いたてがみ、しめ縄、炎のすそ、金棒と数珠。手前の手に爆弾
import { drum } from "../chibi.js";
import { disc } from "../paper.js";
import { aruku, kao, kobusi, men } from "./rig.js";
const RD = "#e2182e", LT = "#ff5a55", DK = "#7c0616", BK = "#1b0e14", GO = "#ffcf2e", OR = "#ff7a1a", FU = "#fff", RP = "#ead9b4";
const HAKA = "M-13 -8 L13 -8 L18 19 L12 15 L7 22 L1 16 L-5 22 L-10 15 L-16 20Z";
export default {
  art: {
    kao: kao(0.7, "M-130 -190 L130 -190 L130 60 L20 60 L-6 8 L-24 14 L-34 2 L-52 10 L-58 -4 L-80 2 L-130 -20Z"),
    asi: (p) => { men(p, "M-9 12 L9 12 L10 25 C19 25 25 30 25 37 L-10 37 C-12 30 -11 20 -9 12Z", RD); for (const x of [10, 16.5, 23]) p.f(`M${x - 3} 31 Q${x} 27 ${x + 3} 32 L${x + 2} 38 L${x - 3} 38Z`, "#f6e7c4", 1.8); men(p, HAKA, BK); p.in(HAKA, () => { p.d("M-18 24 L-13 2 L-8 12 L-4 -1 L1 11 L6 1 L10 12 L15 3 L20 24Z", OR); p.d("M-16 24 L-12 9 L-8 17 L-3 7 L1 17 L6 8 L10 17 L14 10 L18 24Z", GO); }); },
    dou: (p) => {
      men(p, "M-17 8 C-20 -8 -31 -16 -31 -30 C-28 -43 -12 -45 0 -44 C15 -45 29 -43 32 -30 C32 -16 21 -8 18 8Z", RD, { sh: 8 }); p.d("M-20 -34 C-12 -39 -3 -37 -1 -30 C-6 -24 -16 -24 -20 -34Z M8 -32 C14 -38 22 -37 26 -31 C22 -25 12 -24 8 -32Z", LT); p.t("M-24 -24 C-14 -17 0 -18 3 -25 C8 -17 20 -17 27 -25", DK, 3.4); p.t("M3 -24 L3 2 M-9 -11 L-2 -10 M8 -10 L15 -11 M-8 -4 L-2 -3 M8 -3 L14 -4", DK, 2.6);
      men(p, "M-22 -2 C-8 4 10 4 23 -3 L23 9 C10 15 -10 15 -22 10Z", RP, { sh: 5 }); p.t("M-15 0 L-19 9 M-7 2 L-11 12 M1 3 L-3 13 M9 2 L5 13 M17 0 L13 11", "#8a6a3a", 2.4); for (const x of [-13, 12]) p.f(`M${x - 4} 10 l9 0 l-2 7 l5 0 l-9 12 l2 -9 l-5 0Z`, FU, 2.4);
    },
    ke: (p) => { men(p, "M18 -12 L4 -16 L-14 -16 L-30 -14 L-38 -4 L-50 -4 L-43 6 L-56 14 L-43 18 L-50 32 L-35 29 L-36 44 L-23 34 L-17 46 L-9 30 L-2 36 L0 20 L12 14 L8 4 L22 0Z", FU, { sh: 9 }); p.t("M-10 -4 L-34 8 M-10 2 L-30 24 M-6 6 L-20 30 M-2 6 L-8 22", "#8d7fae", 2.8, "in"); },
    kana: (p) => { p.f("M-5 14 L5 14 L6 -14 L-6 -14Z", "#6b3a1c"); men(p, "M-9 -12 L9 -12 L16 -78 C12 -92 -12 -92 -16 -78Z", "#3a2a34", { sh: 9 }); p.f("M-10 -10 L10 -10 L11 -19 L-11 -19Z M-15.6 -70 L15.6 -70 L16 -79 L-16 -79Z", GO, 2.4); for (const [x, y, a] of [[-6, -30, 0], [7, -38, 0], [-6, -48, 0], [6, -57, 0], [-13, -40, -1.4], [13, -28, 1.4], [15, -48, 1.4], [-14, -60, -1.4], [15, -64, 1.4], [-11, -26, -1.4]]) p.at(x, y, a, () => p.f("M-5 4 L0 -8 L5 4Z", GO, 2.2)); men(p, disc(0, 2, 10, 9), RD, { sh: 3 }); },
    ude: (p) => { men(p, "M-11 -4 C-9 -15 8 -16 14 -8 L31 -8 L31 8 L14 10 C6 16 -8 13 -11 -4Z", RD); p.d("M-5 -9 C0 -12 7 -11 9 -7 C5 -4 -3 -4 -5 -9Z", LT); p.f("M17 -9 L28 -9 L28 9 L17 10Z", GO, 2.6); p.t("M22.5 -8 L22.5 8", "#8a5a08", 2); p.at(38, 0, 0, () => kobusi(p, RD, 1.05)); for (let i = 0; i < 7; i++) p.f(disc(30 + Math.sin(i * 0.52) * 4, 6 + i * 2.6 - (i > 4 ? (i - 4) * 4 : 0) + i, 3.4), i === 5 ? "#e8122f" : "#4a2c6a", 1.8); },
  },
  draw(R, C) {
    const { wx, go, k, time, w, bare } = C, A = C.a, te = () => { if (bare) return R.put("ude", 20, -60, 0.9 + Math.sin(w) * 0.9 * go, 0.9); R.put("ude", 22 - k * 9, -56, A * 0.9 + Math.sin(w * 2) * 0.05); const X = 22 + Math.cos(A * 0.9) * (62 - k * 26), Y = -58 + Math.sin(A * 0.9) * (62 - k * 26), z = 1 - k * 0.8; R.raw((g) => { g.translate(X, Y); g.scale(z, z); drum(g, C.col, time); }); };
    R.put("kana", -22 - wx * 3, -52, -0.62 + wx * 0.16 + Math.sin(w * 2) * 0.05); if (C.back) te(); aruku(R, C, -35, -11, 11); R.put("dou", 0, -36); R.put("ke", -9, -68, wx * 0.12 + Math.sin(w * 2) * 0.03, 0.8); R.put("kao", 3, -75 + Math.sin(w * 2) * go * 1.5, -C.lean * 0.4 + Math.sin(time * 2.4) * 0.03); if (!C.back) te();
  },
  solo: "kana asi",
};
