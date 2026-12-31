// ろくろ首。うねる長い首、金のかんざしを差した大きな髷、桜の着物、亀甲の大帯。手前の手に煙管
import { INK, disc } from "../paper.js";
import { aruku, kao, men } from "./rig.js";
const SK = "#fff1e8", PK = "#e8308f", BK = "#1b1020", GO = "#ffcf2e", RD = "#e8122f", MU = "#5a2a86";
const SUSO = "M-17 -8 C-22 10 -30 24 -48 34 C-52 42 -44 45 -34 43 C-14 40 16 40 36 43 C48 45 54 42 50 34 C32 24 24 10 19 -8Z", SODE = "M-10 -9 C0 -15 14 -10 17 0 L26 36 C12 46 -14 45 -27 36 C-24 16 -19 2 -10 -9Z";
const sakura = (p, x, y, r) => { for (let i = 0; i < 5; i++) p.at(x, y, i * 1.2566, () => p.d(`M0 0 C${-r * 0.7} ${-r * 0.4} ${-r * 0.5} ${-r} 0 ${-r * 0.82} C${r * 0.5} ${-r} ${r * 0.7} ${-r * 0.4} 0 0Z`, "#ffe3f1")); p.d(disc(x, y, r * 0.24), GO); };
const KAO = kao(0.72);
export default {
  art: {
    // 髷とかんざし、その手前に顔
    kao: (p, arg, wear) => { for (const [x, y, a] of [[-30, -84, -0.75], [-42, -70, -1.1], [-48, -54, -1.45], [34, -86, 0.62], [46, -72, 1], [52, -56, 1.35]]) p.at(x, y, a, () => { p.f("M-2.4 14 L2.4 14 L3 -16 L-3 -16Z", GO, 2.4); men(p, "M-6 -14 L6 -14 L8 -28 L0 -33 L-8 -28Z", GO, { sh: 3 }); }); for (const [x, s] of [[-27, -1], [32, 1]]) { men(p, disc(x, -48, 23, 25), "#2a1738", { sh: 7, light: 1 }); p.t(`M${x - 12 * s} -62 C${x + 2 * s} -68 ${x + 14 * s} -58 ${x + 14 * s} -44`, "#8a5ac0", 3.4); p.t(`M${x + 8 * s} -28 L${x + 6 * s} -6`, RD, 4, "flat"); p.d(disc(x + 6 * s, -5, 3.4), GO); } KAO(p, arg, wear); },
    asi: (p) => men(p, "M-8 -8 L6 -8 C16 0 20 6 18 12 L-9 12Z", SK, { sh: 4 }),
    suso: (p) => { men(p, SUSO, PK, { sh: 9 }); p.in(SUSO, () => { p.d("M-3 -8 L7 -8 L18 50 L-9 50Z", RD); p.d("M7 -8 L13 -8 L28 50 L18 50Z", BK); }); p.t("M-3 -8 L-9 42 M13 -8 L27 41", INK, 2.6); sakura(p, -23, 20, 10); sakura(p, 31, 25, 8); p.in(SUSO, () => { p.l("M-54 40 C-20 35 20 35 56 40", MU, 8); p.l("M-54 35 C-20 30 20 30 56 35", GO, 3); }); p.l(SUSO, INK, 2.6); },
    dou: (p) => {
      men(p, "M-18 8 C-19 -8 -30 -16 -27 -26 C-14 -30 18 -30 29 -26 C32 -16 21 -8 20 8Z", PK); men(p, "M-24 -27 C-14 -31 -8 -32 -7 -36 L10 -36 C11 -32 18 -31 27 -27 C16 -14 4 -11 2 -11 C-2 -11 -14 -14 -24 -27Z", SK, { sh: 5 }); p.t("M-27 -26 C-16 -13 -6 -9 2 -8 C10 -9 20 -13 30 -26", RD, 5, "flat"); p.t("M-28 -22 C-17 -9 -7 -5 2 -4 C11 -5 21 -9 31 -22", "#fff", 2.6, "flat");
      men(p, "M-20 -5 L22 -6 L21 11 L-19 12Z", BK, { sh: 4, light: 0.9 }); const B = "M0 2 C-10 -10 -30 -12 -31 -1 C-31 11 -12 13 0 7 C12 13 33 11 33 -1 C32 -12 12 -10 0 2Z M-5 6 L-13 34 L-1 36 L1 10 L5 36 L17 34 L8 6Z"; men(p, B, "#2c1a38", { sh: 5, light: 0.9 }); p.x(B, "kik", GO, 6, { w: 1.6, a: 0.75 }); p.t("M-13 32 L-1 34 M5 34 L17 32", GO, 3, "flat"); men(p, "M-6 -4 L8 -4 L8 10 L-6 10Z", RD, { sh: 4 });
    },
    sode: (p) => { men(p, SODE, PK, { sh: 8 }); p.t("M-6 -4 C-10 10 -14 20 -16 28", "#9a1460", 3, "in"); sakura(p, 3, 17, 11); p.in(SODE, () => { p.l("M-32 38 C-12 47 12 47 32 38", MU, 8); p.l("M-32 33 C-12 42 12 42 32 33", GO, 3); }); p.l(SODE, INK, 2.6); },
    kiseru: (p) => { p.f("M6 -2.6 L58 -2.6 L58 2.6 L6 2.6Z", BK, 2.4); p.f("M4 -3 L14 -3 L14 3 L4 3Z", GO, 2.2); men(p, "M52 -3.6 L64 -3.6 L66 -15 L79 -15 L77 2 C75 6 70 5 52 4Z", GO, { sh: 3 }); p.d("M67 -15 L78 -15 L77.4 -11 L66.6 -11Z", "#ff5a1f"); men(p, "M-2 -6 L18 -6 L18 6 L-2 7Z", SK, { sh: 4 }); men(p, "M15 -8 C22 -12 32 -9 32 0 C32 9 22 11 15 8Z", SK, { sh: 4 }); p.t("M22 -8 L23 -1 M27 -7 L28 -1", "#c08a98", 2, "flat"); },
  },
  draw(R, C) {
    const { q, wx, vy, go, k, time, w, bare } = C, A = C.a, te = () => { if (bare) return R.put("sode", 20, -58, -0.5 * go * Math.sin(w) + wx * 0.35); R.put("kiseru", 23, -52, A - 0.25 + k * 0.7 + Math.sin(w * 2) * 0.05, 1.04); R.put("sode", 25, -57, -0.46 + A * 0.3 + wx * 0.3 - k * 0.2, 0.82, 0.8); };
    const s = Math.sin(time * 2.6), u = Math.sin(time * 2.6 + 1.4), X = 4 + wx * 15 + s * 5 + C.a * 2, Y = -101 - Math.sin(w * 2) * go * 2 - u * 2 + Math.abs(wx) * 3, neck = () => {
      if (q.far) return; const d = `M1 -65 C${13 - wx * 6 + u * 4} ${-73} ${30 + s * 4} ${-80} ${4 + wx * 5} ${-82} C${-24 + wx * 10 + u * 5} ${-84} ${-18 + X * 0.6} ${Y + 5} ${X + 2} ${Y - 4}`; R.cord(d, [[13, SK], [12, "#ecc0c2", [2, 7]]]); R.raw((g, c) => { g.fillStyle = c(SK, true); g.beginPath(); g.moveTo(-6, -72); g.quadraticCurveTo(-11, -65, -18, -62.5); g.lineTo(2, -51); g.lineTo(22, -62.5); g.quadraticCurveTo(14, -65, 9, -72); g.fill(); });
    };
    R.put("sode", -20, -58, 0.42 + wx * 0.3 + (bare ? Math.sin(w) * 0.5 * go : Math.sin(time * 2) * 0.05), -0.95, 0.95, "奥"); if (C.back) te();
    aruku(R, C, -9, -8, 8); R.put("suso", 0, -39, wx * 0.12, 1 + go * Math.abs(C.step) * 0.07, 1); R.put("dou", 0, -37); neck(); if (!q.far) R.put("kao", X, Y, wx * 0.08 + s * 0.05 - C.lean * 0.4 + vy * 0.05); if (!C.back) te();
  },
  solo: "kiseru sode奥", inner: "dou asi",
};
