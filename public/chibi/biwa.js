// 芳一。藍の衣に金の継ぎ袈裟、経の紙が流れる。琵琶をかかえ、撃つたびに撥でかき鳴らす
import { INK, disc } from "../paper.js";
import { aruku, kao, men } from "./rig.js";
const SK = "#fff1e0", AI = "#4a45c8", KO = "#17133a", GO = "#ffc93a", GD = "#a3660e", SU = "#2b1c58", RD = "#e8122f";
const SUSO = "M-17 -6 C-20 8 -26 18 -30 27 C-14 33 14 33 31 27 C27 18 21 8 18 -6Z", SODE = "M-9 -9 C0 -15 12 -10 16 0 L25 32 C12 42 -12 41 -23 32 C-20 14 -17 2 -9 -9Z", KESA = "M-22 -34 L-8 -36 L22 4 L20 24 L-20 25 L-20 4Z";
export default {
  art: {
    kao: kao(0.84),
    asi: (p) => { p.f("M-6 4 L7 4 L8 22 L-7 22Z", SK, 2.6); p.t("M-3 9 L-2 18 M2 9 L2.6 18", SU, 2, "flat"); men(p, "M-9 18 L8 18 C16 19 20 23 21 28 L-10 28Z", "#e8e2f4", { sh: 4 }); p.t("M2 19 L13 27 M12 20 L5 27", RD, 3, "flat"); men(p, "M-13 27 L24 27 L24 32 L-13 32Z", "#7a4a20", { sh: 2 }); p.f("M-8 32 L-2 32 L-2 38 L-8 38Z M12 32 L18 32 L18 38 L12 38Z", "#7a4a20", 2.4); },
    kami: (p, red) => { const B = "M4 -7 C-16 -16 -34 -14 -50 -4 C-56 0 -62 0 -68 -4 L-72 9 C-62 14 -54 13 -46 8 C-32 0 -16 -1 2 7Z"; men(p, B, "#f6ecd2", { sh: 5 }); p.t("M-4 0 C-22 -8 -36 -6 -50 3 C-54 5 -58 6 -64 5", red ? RD : "#4a3a86", 7, "flat"); for (let i = 0; i < 9; i++) p.at(-8 - i * 6.6, [-1.6, -3.6, -4.6, -4, -2, 0.6, 3, 5, 5.4][i], [0.3, 0.2, 0.05, -0.1, -0.35, -0.4, -0.35, -0.2, 0][i], () => p.d("M-0.9 -6 L0.9 -6 L0.9 6 L-0.9 6Z", "#f6ecd2")); },
    suso: (p) => { men(p, SUSO, AI, { sh: 8 }); p.x(SUSO, "seig", "#8f8aff", 8, { w: 1.6, a: 0.5 }); p.in(SUSO, () => p.l("M-34 25 C-14 32 14 32 34 25", GO, 4)); p.l(SUSO, INK, 2.6); },
    dou: (p) => { men(p, "M-17 8 C-18 -8 -26 -18 -22 -30 C-12 -38 14 -38 24 -30 C28 -18 20 -8 19 8Z", AI, { sh: 7 }); p.f("M-7 -37 L4 -16 L15 -37Z", SK, 2.2); p.t("M-10 -37 L4 -13 L18 -37", KO, 5, "flat"); p.t("M2 -32 L3 -24 M6 -32 L6 -26", SU, 1.8, "flat"); men(p, KESA, GO, { sh: 7 }); p.in(KESA, () => p.l("M-26 -8 L26 -8 M-26 8 L26 8 M-26 20 L26 20 M-10 -40 L-10 30 M6 -40 L6 30", GD, 3)); p.l(KESA, INK, 2.6); p.f(disc(-13, -27, 6), "#fff6e0", 2.4); p.d(disc(-13, -27, 2.6), GD); },
    sode: (p) => { men(p, SODE, AI, { sh: 8 }); p.x(SODE, "seig", "#8f8aff", 8, { w: 1.6, a: 0.5 }); p.in(SODE, () => p.l("M-28 30 C-12 39 12 39 30 30", GO, 4.6)); p.l(SODE, INK, 2.6); },
    biwa: (p) => {
      men(p, "M-68 -5 L-30 -5 L-30 5 L-68 5Z", "#5a2410", { sh: 3 }); men(p, "M-66 -6 C-72 -8 -82 -8 -88 4 L-80 9 C-76 2 -72 6 -66 6Z", "#4a1c0c", { sh: 3 }); for (const [x, y] of [[-74, -11], [-66, -13], [-74, 14], [-66, 13]]) p.f(`M${x - 2} ${Math.sign(y) * 3} L${x + 2} ${Math.sign(y) * 3} L${x + 3} ${y} L${x - 3} ${y}Z`, GO, 2);
      const B = "M-42 -5 C-26 -8 -16 -30 14 -30 C36 -30 44 -16 44 0 C44 16 36 30 14 30 C-16 30 -26 8 -42 5Z"; men(p, B, "#e08a2c", { sh: 9 }); p.in(B, () => { p.d("M4 -40 L17 -40 L17 40 L4 40Z", INK); p.l("M4 -40 L4 40 M17 -40 L17 40", GO, 2.6); }); p.t("M-12 -12 C-8 -18 -4 -17 -2 -12 M-12 12 C-8 18 -4 17 -2 12", "#5a2410", 3, "both"); p.l(B, "#7a3410", 5); p.l(B, INK, 2.6); p.f("M28 -13 L34 -13 L34 13 L28 13Z", "#4a1c0c", 2); p.l("M-70 -2.6 L30 -8 M-70 0 L30 -2.8 M-70 1.6 L30 2.8 M-70 3.6 L30 8", "#fff8e8", 1.6);
      p.at(-46, 0, 0, () => { men(p, "M-9 -4 C-8 -12 9 -12 10 -4 C11 5 6 9 0 9 C-6 9 -10 4 -9 -4Z", SK, { sh: 4 }); p.t("M-4 -10 L-4 -2 M1 -11 L1 -3 M6 -10 L6 -2", "#8a6a8a", 2, "flat"); });
    },
    bati: (p) => { const B = "M-4 -4 L4 -4 L19 30 L-19 30Z"; men(p, B, "#fff", { sh: 5 }); p.t("M-6 18 L6 18 M0 13 L0 25 M-5 25 L6 22", RD, 3.4, "flat"); men(p, "M-9 -8 C-6 -14 8 -14 10 -6 C11 3 5 7 -1 6 C-8 6 -11 -1 -9 -8Z", SK, { sh: 4 }); p.t("M-4 -11 L-4 -4 M2 -12 L2 -4", "#8a6a8a", 2, "flat"); },
  },
  draw(R, C) {
    const { wx, vx, go, k, time, w, bare } = C, te = () => {
      if (bare) return R.put("sode", 17, -64, -0.5 * go * Math.sin(w) + wx * 0.3); const r = -0.42 + C.a * 0.16 + Math.sin(time * 50) * k * 0.05 + Math.sin(w * 2) * 0.03 * go; R.at(4, -44, r, () => { R.put("biwa"); R.put("bati", 22, -19 + k * 22, -0.35 + k * 0.7, 0.9); }); R.put("sode", 24, -62, -0.42 + wx * 0.2 + k * 0.25, 0.72, 0.8);
    };
    // 経の紙。走ると後ろへ流れる
    for (const n of [2, 0, 1]) { const t = time * 4.2 + n * 1.9; R.put("kami", -15, -64 + n * 9, 0.34 - n * 0.44 + Math.abs(vx) * 0.12 + Math.sin(t) * 0.1, 1.1 - n * 0.06, 1 + Math.sin(t + 1) * 0.35, n === 1 ? "紅" : ""); }
    R.put("sode", -17, -64, 0.5 + wx * 0.25 + (bare ? Math.sin(w) * 0.5 * go : 0), -0.85, 0.85, "奥"); 
    aruku(R, C, -34, -9, 10); R.put("suso", 0, -38, wx * 0.14, 1 + go * Math.abs(C.step) * 0.08, 1); R.put("dou", 0, -40); R.put("kao", 3, -74 + Math.sin(w * 2) * go * 1.5, -C.lean * 0.4 + Math.sin(time * 2.4) * 0.03); te();
  },
  solo: "kami biwa bati sode奥 asi", inner: "dou",
};
