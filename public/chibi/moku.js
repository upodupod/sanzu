// 百目。目の並ぶ金の光輪、亀甲と目玉の黒い着物、五つ重ねの襟と袖口。手前の手のひらに大目玉
import { INK, disc } from "../paper.js";
import { aruku, kao, me, men } from "./rig.js";
const SK = "#ffeee2", BK = "#1a121f", RD = "#e8122f", GO = "#ffd91a", WH = "#fff6ea";
const SUSO = "M-14 -4 C-17 14 -27 30 -40 42 C-22 50 22 50 39 42 C28 28 18 12 15 -4Z", SODE = "M-9 -10 C2 -16 14 -10 17 0 L28 36 C12 46 -14 45 -28 36 C-24 16 -18 2 -9 -10Z";
const kasane = (p, d, y) => p.in(d, () => { for (const [k, c] of [[0, WH], [4.6, RD], [9, GO]]) p.l(`M-44 ${y - k - 2} C-18 ${y + 8 - k} 18 ${y + 8 - k} 44 ${y - k - 2}`, c, 4); });
export default {
  art: {
    kao: kao(0.72),
    kou: (p) => { for (let i = 0; i < 14; i++) p.at(0, 0, i * 0.4488 + 0.22, () => p.f("M-6 -44 L0 -66 L6 -44Z", GO, 2.4)); const W = "M-50 0 A50 50 0 1 1 50 0 A50 50 0 1 1 -50 0Z M-33 0 A33 33 0 1 0 33 0 A33 33 0 1 0 -33 0Z"; men(p, W, GO, { sh: 5 }); p.d(disc(0, 0, 33), "#5a1226"); p.l(disc(0, 0, 33), INK, 3); for (let i = 0; i < 8; i++) me(p, Math.sin(i * 0.785) * 42, -Math.cos(i * 0.785) * 42, 12, i % 2 ? GO : RD, i * 0.785); },
    kami: (p) => { men(p, "M-20 -10 C-4 -18 18 -14 22 -4 C26 20 22 40 18 58 L8 50 L0 62 L-10 52 L-22 60 C-30 38 -30 8 -20 -10Z", "#170d1c", { sh: 8, light: 0.9 }); p.t("M-12 0 C-16 20 -16 36 -14 48 M8 0 C12 20 12 36 8 46", "#5a3a6c", 3, "both"); },
    asi: (p) => men(p, "M-8 -8 L6 -8 C16 0 20 6 18 12 L-9 12Z", RD, { sh: 4 }),
    suso: (p) => { men(p, SUSO, BK, { sh: 8, light: 0.8 }); p.x(SUSO, "kik", "#c9971a", 8, { w: 1.5, a: 0.5 }); p.in(SUSO, () => { p.d("M-2 -4 L8 -4 L15 52 L-7 52Z", RD); p.l("M-2 -4 L-7 52 M8 -4 L15 52", WH, 4); }); p.t("M-4.4 -4 L-9.6 46 M10.4 -4 L17.6 46", INK, 2, "flat"); p.in(SUSO, () => p.l("M-44 40 C-18 49 18 49 44 40", GO, 4.4)); p.l(SUSO, INK, 2.6); me(p, -21, 25, 8.5, GO, -0.3); me(p, 26, 23, 8.5, RD, 0.3); },
    dou: (p) => { men(p, "M-16 6 C-17 -10 -24 -18 -20 -30 C-10 -38 12 -38 22 -30 C25 -18 18 -10 17 6Z", BK, { light: 0.8 }); p.f("M-7 -36 L4 -18 L14 -36Z", SK, 2); for (const [k, c] of [[10, GO], [5, RD], [0, WH]]) p.t(`M${-12 - k * 0.7} -36 L4 ${-14 + k} L${18 + k * 0.7} -36`, c, 4.4, "flat"); men(p, "M-19 -10 L20 -11 L19 7 L-18 8Z", RD, { sh: 4 }); p.l("M-18 -7 L19 -8 M-17 5 L18 4", GO, 2.6); me(p, 1, -1.5, 13, RD); },
    sode: (p) => { men(p, SODE, BK, { sh: 7, light: 0.8 }); p.x(SODE, "kik", "#c9971a", 8, { w: 1.5, a: 0.5 }); kasane(p, SODE, 37); p.l(SODE, INK, 2.6); me(p, 1, 14, 9, GO); },
    te: (p) => { men(p, "M-2 -6 L18 -6 L18 6 L-2 7Z", SK, { sh: 4 }); for (const [y, a] of [[-8, -0.42], [-3, -0.14], [3, 0.12], [8, 0.4]]) p.at(24, y, a, () => p.f("M-2 -3.2 L11 -2.8 Q14.5 0 11 2.8 L-2 3.2Z", SK, 2)); men(p, "M14 -9 C22 -14 31 -10 31 0 C31 10 22 14 14 9Z", SK, { sh: 4 }); },
    ome: (p, col) => { p.f(disc(0, 0, 21), col, 3); p.d(disc(0, 0, 16.5), INK); p.d(disc(0, 0, 14.5), "#fff6ea"); p.d(disc(1, 0, 9.4), GO); p.d(disc(1, 0, 7), "#ff8a1a"); p.d("M1 -8 L4 0 L1 8 L-2 0Z", INK); p.d(disc(-3, -5, 2.6), "#fff"); },
  },
  draw(R, C) {
    const { wx, go, k, time, w, bare } = C, A = C.a, te = () => { if (bare) return R.put("sode", 17, -65, -0.5 * go * Math.sin(w) + wx * 0.4); R.put("te", 20, -59, A + Math.sin(w * 2) * 0.05); R.put("sode", 21, -64, -0.5 + A * 0.3 + wx * 0.3 - k * 0.3, 0.8, 0.82); const d = 60 + k * 20; R.put("ome", 20 + Math.cos(A) * d, -59 + Math.sin(A) * d, 0, 0.9 + Math.sin(time * 5) * 0.05 + k * 0.2, undefined, C.col); }, y = -76 + Math.sin(w * 2) * go * 1.5;
    R.put("kou", 1 - C.lean * 20 + wx * 4, y - 40, time * 0.5, 1.08); R.put("kami", -4, -92, 0.05 + wx * 0.5 + Math.sin(time * 2.6) * 0.04, 1, 1.02); R.put("sode", -17, -65, 0.42 + wx * 0.35 + (bare ? Math.sin(w) * 0.5 * go : Math.sin(time * 2) * 0.05), -0.95, 0.95, "奥"); if (C.back) te();
    aruku(R, C, -9, -8, 8); R.put("suso", 0, -45, wx * 0.14, 1 + go * Math.abs(C.step) * 0.08, 1); R.put("dou", 0, -44); R.put("kao", 2, y, -C.lean * 0.4 + Math.sin(time * 2.4) * 0.03); if (!C.back) te();
  },
  solo: "kou ome sode奥", inner: "dou asi kami",
};
