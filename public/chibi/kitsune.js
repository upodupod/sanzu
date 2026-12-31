// 玉藻。五尾、菊の紅い着物、金の帯留め、大きな扇。奥の手に狐火
import { INK, disc } from "../paper.js";
import { aruku, hi, kao, men, moe } from "./rig.js";
const RD = "#e8122f", GO = "#ffcf2e", BK = "#1a0d14", SK = "#fff1e6", WH = "#fffaf4", OR = "#ff8a1a";
const O = "M0 6 C-12 -4 -26 -22 -23 -46 C-20 -64 -6 -72 2 -92 C16 -76 27 -62 25 -40 C23 -18 11 -4 0 6Z", SUSO = "M-14 -4 C-17 14 -26 30 -37 42 C-20 50 20 50 36 42 C27 28 18 12 15 -4Z", SODE = "M-10 -9 C0 -15 12 -10 15 0 L23 36 C10 45 -14 44 -25 35 C-22 16 -18 2 -10 -9Z";
const kiku = (p, x, y, r) => { for (let i = 0; i < 8; i++) p.at(x, y, i * 0.785, () => p.d(disc(0, -r * 0.62, r * 0.36, r * 0.5), GO)); p.d(disc(x, y, r * 0.34), OR); };
const TAIL = (p) => { men(p, O, WH, { sh: 9 }); p.in(O, () => { p.d("M-40 -56 L-16 -46 L-11 -62 L0 -46 L8 -64 L15 -46 L40 -58 L40 -110 L-40 -110Z", OR); p.d("M-7 -62 C-13 -72 -4 -80 2 -92 C3 -78 5 -72 -7 -62Z", GO); }); p.t("M-10 -8 C-16 -18 -16 -26 -14 -32 M2 -4 C4 -14 4 -22 2 -28", "#b9a6c8", 2.4, "out"); };
export default {
  art: {
    kao: kao(0.7, "M-130 -190 L130 -190 L130 60 L52 34 L48 12 L38 -6 L20 4 L-20 6 L-30 0 L-30 34 L-60 60Z"),
    o: (p) => TAIL(p),
    // 奥の4本はひとまとまり、手前の1本だけ別に揺れる
    oo(p) { for (const [a, z] of [[-1.72, 0.96], [-0.1, 1], [-1.22, 1.06], [-0.62, 1.1]]) p.at(0, 0, a, () => TAIL(p), z); },
    hi,
    asi: (p) => men(p, "M-8 -8 L6 -8 C16 0 20 6 18 12 L-9 12Z", WH, { sh: 4 }),
    suso: (p) => { men(p, SUSO, RD, { sh: 9 }); p.x(SUSO, "seig", "#ff5a5a", 9, { w: 1.6, a: 0.45 }); kiku(p, -17, 28, 10); kiku(p, 24, 24, 8); p.in(SUSO, () => { p.d("M1 -4 L11 -4 L19 52 L0 52Z", WH); p.d("M11 -4 L16 -4 L25 52 L19 52Z", "#d8c6e0"); }); p.t("M1 -4 L0 46 M15 -2 L24 44", INK, 2.6); p.in(SUSO, () => p.l("M-40 41 C-18 49 18 49 40 41", GO, 4)); },
    dou: (p) => { men(p, "M-16 6 C-17 -10 -24 -18 -20 -30 C-10 -38 12 -38 22 -30 C25 -18 18 -10 17 6Z", RD); p.f("M-9 -35 L5 -13 L16 -35 L10 -35 L5 -24 L-2 -35Z", WH, 2.2); p.t("M-14 -34 L4 -10", GO, 3); men(p, "M-18 -12 L19 -13 L18 5 L-17 6Z", BK, { sh: 4 }); p.l("M-17 -8.6 L18 -9.6 M-16 2 L17 1", GO, 2.6); p.f("M-6 -11 L9 -11 L9 4 L-6 4Z", GO, 2.2); p.d(disc(1.5, -3.5, 4), RD); },
    sode: (p) => { men(p, SODE, RD, { sh: 8 }); p.x(SODE, "seig", "#ff5a5a", 9, { w: 1.6, a: 0.45 }); kiku(p, 2, 24, 9); p.in(SODE, () => p.l("M-28 33 C-12 42 10 43 26 34", GO, 4)); },
    te2: (p) => { men(p, "M-6 -2 L-5 -18 C-13 -20 -14 -30 -8 -34 L8 -34 C13 -28 11 -20 5 -18 L6 -2Z", SK, { sh: 4 }); p.t("M-4 -34 L-4 -27 M2 -34 L2 -27", "#a8788a", 2); },
    ogi: (p) => { men(p, "M0 -6 L22 -6 L22 6 L0 7Z", SK, { sh: 4 }); const S = "M28 0 L62 -45 A56 56 0 0 1 62 45Z"; men(p, S, WH, { sh: 7 }); p.d("M50 -29.5 L62 -45 A56 56 0 0 1 62 45 L50 29.5 A37 37 0 0 0 50 -29.5Z", RD); p.d(disc(60, 4, 11), GO); p.t("M28 0 L71 -34 M28 0 L78 -17 M28 0 L82 0 M28 0 L78 17 M28 0 L71 34", "#5c0a1c", 2.2, "flat"); p.l("M62 -45 A56 56 0 0 1 62 45", GO, 2.6); p.l("M28 0 L62 -45 A56 56 0 0 1 62 45Z", INK, 2.6); men(p, "M17 -8 C25 -11 34 -8 35 -1 C36 7 28 10 18 8Z", SK, { sh: 4 }); },
  },
  draw(R, C) {
    const { wx, vy, go, k, time, w, bare } = C, A = C.a, r = A + k * 0.9, te = () => { if (bare) { R.put("sode", 15, -65, -0.5 * go * Math.sin(w) + wx * 0.4); return; } R.put("ogi", 20 + Math.cos(A) * k * 16, -59 + Math.sin(A) * k * 16, r + Math.sin(w * 2) * 0.05, 1.04); R.put("sode", 20, -64, -0.5 + A * 0.3 + wx * 0.3 - k * 0.3, 0.78, 0.8); if (k > 0.45) R.raw((g) => { g.translate(20 + Math.cos(A) * 108, -59 + Math.sin(A) * 108); g.fillStyle = "#fff"; g.beginPath(); for (let n = 0; n < 12; n++) { const q = n % 2 ? 12 : 30, b = n * 0.5236; g.lineTo(Math.cos(b) * q, Math.sin(b) * q); } g.fill(); }); };
    R.put("oo", -8, -40, wx * 0.36 + vy * 0.1 + Math.sin(time * 3.2) * 0.07, 1 + Math.sin(time * 2.1) * 0.03); R.put("o", -8, -40, -1.02 + wx * 0.52 + vy * 0.14 + Math.sin(time * 3.2 + 1.6) * 0.14, 0.98);
    const h = Math.sin(time * 2.6) * 3; if (!bare) { R.put("te2", -32, -58 + h, -0.72); moe(R, -58, -92 + h, 0.95, time); } R.put("sode", -15, -65, 0.42 + wx * 0.35 + (bare ? Math.sin(w) * 0.5 * go : 0), -0.95, 0.95, "奥"); if (C.back) te();
    aruku(R, C, -9, -8, 8); R.put("suso", 0, -45, wx * 0.12, 1 + go * Math.abs(C.step) * 0.08, 1); R.put("dou", 0, -44); R.put("kao", 3, -76 + Math.sin(w * 2) * go * 1.5, -C.lean * 0.4 + Math.sin(time * 2.4) * 0.03); if (!C.back) te();
  },
  solo: "oo o hi te2 ogi sode奥", inner: "dou asi",
};
