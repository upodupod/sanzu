// 清姫。鱗の着物に黒と金の帯、とぐろを巻く白い蛇の体、火のともる尾、長い黒髪。手前の手に炎
import { INK, bend, disc, tube } from "../paper.js";
import { hi, kao, men, moe } from "./rig.js";
const SK = "#fff1ec", RE = "#f22d5e", DR = "#b81a44", BK = "#170b14", GO = "#ffcf2e", WH = "#fff2f1";
const SUSO = "M-14 -4 C-18 8 -28 20 -36 30 L-25 27 L-20 37 L-10 28 L-1 38 L9 28 L19 37 L25 27 L36 30 C28 20 19 8 15 -4Z", SODE = "M-9 -9 C0 -15 12 -10 16 0 L25 34 C12 43 -14 42 -25 33 C-22 14 -18 2 -9 -9Z";
// 三角の鱗。下ほど濃い
const uroko = (p, d, y0, y1) => p.in(d, (g) => { let r = 0; for (let y = y0; y < y1; y += 8, r++) { let s = ""; for (let x = -44 + (r % 2 ? 4.6 : 0); x < 44; x += 9.2) s += `M${x} ${y + 8} l4.6 -8 l4.6 8Z `; g.globalAlpha = 0.25 + 0.6 * ((y - y0) / (y1 - y0)); p.d(s, WH); } });
const hisi = (p, L) => { for (const [x, y, z] of L) p.d(`M${x - 5 * z} ${y} L${x} ${y - 4.6 * z} L${x + 5 * z} ${y} L${x} ${y + 4.6 * z}Z`, RE); };
export default {
  art: {
    kao: kao(0.7),
    hi,
    o: (p) => { const T = bend([12, 2], [-26, 8], [-32, -22], [-17, -62], 14), B = tube(T, (n) => 25 - n * 17); men(p, B, WH, { sh: 8 }); hisi(p, [[-10, -2, 0.9], [-20, -16, 0.8], [-23, -31, 0.7], [-20, -45, 0.6]]); },
    toguro: (p) => { men(p, "M-46 -6 C-48 -22 -26 -30 0 -30 C28 -30 48 -22 46 -6 C44 8 22 12 0 12 C-24 12 -44 8 -46 -6Z", WH, { sh: 10 }); hisi(p, [[-34, -4, 1], [-18, 2, 1.2], [0, 4, 1.3], [18, 2, 1.2], [34, -4, 1]]); p.t("M-42 2 C-22 10 22 10 42 2", "#d9a0b4", 2.4); men(p, "M-32 -22 C-32 -34 -16 -39 1 -39 C18 -39 33 -34 33 -22 C32 -12 16 -9 1 -9 C-16 -9 -31 -12 -32 -22Z", WH, { sh: 8 }); hisi(p, [[-21, -20, 0.8], [-8, -16, 0.95], [8, -16, 0.95], [21, -20, 0.8]]); },
    kami: (p) => { men(p, "M-14 -10 C-2 -16 12 -12 16 -4 C14 20 10 36 0 58 L-4 48 L-12 66 L-15 50 L-27 60 C-26 40 -26 10 -14 -10Z", BK, { sh: 8, light: 0.9 }); p.t("M-6 0 C-10 18 -12 32 -14 46 M4 0 C4 18 0 32 -4 44", "#6a3a5c", 3, "both"); },
    suso: (p) => { men(p, SUSO, RE, { sh: 8 }); uroko(p, SUSO, 4, 40); p.l(SUSO, INK, 2.6); p.f("M-5 -4 L8 -4 L13 30 L9 28 L2 36 L-6 30Z", WH, 2.4); p.t("M-4 6 L9 6 M-5 13 L10 13 M-5 20 L11 20", "#d98aa2", 2.2); },
    dou: (p) => { men(p, "M-16 6 C-17 -10 -24 -18 -20 -30 C-10 -38 12 -38 22 -30 C25 -18 18 -10 17 6Z", RE); p.f("M-9 -36 L5 -13 L16 -36 L10 -36 L5 -24 L-2 -36Z", SK, 2.2); p.t("M-13 -35 L5 -11 L19 -35", BK, 4, "flat"); men(p, "M-18 -12 L19 -13 L18 6 L-17 7Z", BK, { sh: 4 }); p.l("M-17 -8.4 L18 -9.4 M-16 3 L17 2", GO, 3); p.f(disc(1, -3, 7.6), GO, 2.6); p.d("M1 -7.5 L5 0 L-3 0Z", DR); },
    sode: (p) => { men(p, SODE, RE, { sh: 8 }); uroko(p, SODE, 4, 40); p.in(SODE, () => p.l("M-30 31 C-12 41 12 41 30 31", GO, 5.6)); p.l(SODE, INK, 2.6); },
    te: (p) => { men(p, "M0 -5.6 L20 -5.6 L20 6 L0 7Z", SK, { sh: 3 }); men(p, "M18 -7 C24 2 34 6 42 2 C44 8 36 14 26 12 C20 10 16 8 16 4Z", SK, { sh: 3 }); for (const [x, y, a] of [[42, 1, -0.9], [37, 5, -0.6], [31, 6, -0.4], [21, -6, -1.4]]) p.at(x, y, a, () => p.f("M-1 -2.8 L10 0 L-1 2.8Z", RE, 2)); },
  },
  draw(R, C) {
    const { wx, vy, go, k, time, w, bare, S } = C, A = C.a, u = Math.sin(w) * go, d = 38 + k * 18, te = () => { if (bare) return R.put("sode", 15, -64, -0.5 * u + wx * 0.4); R.put("te", 20 + Math.cos(A) * k * 14, -58 + Math.sin(A) * k * 14, A, 1.06); R.put("sode", 20, -63, -0.5 + A * 0.3 + wx * 0.3 - k * 0.3, 0.78, 0.8); moe(R, 20 + Math.cos(A) * d, -68 + Math.sin(A) * d, 1 + k * 0.7, time); };
    // 尾は体の後ろで波を打つ
    const r = wx * 0.3 - u * 0.1 + Math.sin(time * 3.2) * 0.09 - vy * 0.1, z = 1 + Math.sin(time * 3.2 + 1.2) * 0.07; R.at(-44, 0, r, () => { R.put("o", 0, 0, 0, z, 2 - z); moe(R, -17 * z, -72 * (2 - z), 0.85, time + 1); });
    R.put("toguro", u * 3, 0, u * 0.03, 1 + go * Math.abs(C.step) * 0.05, 1 - go * Math.abs(C.step) * 0.04); R.put("kami", -6 - u * 2, -92, 0.1 + wx * 0.75 + Math.sin(time * 2.6) * 0.05, 1, 1.05); if (C.back) te();
    R.at(-u * 3, 0, u * 0.05, () => { R.put("sode", -15, -64, 0.42 + wx * 0.35 + (bare ? u * 0.5 : Math.sin(time * 2) * 0.05), -0.95, 0.95, "奥"); R.put("suso", 0, -45, wx * 0.14, 1, 1); R.put("dou", 0, -44); R.put("kao", 2, -78, -C.lean * 0.4 + Math.sin(time * 2.4) * 0.03); }); if (!C.back) te();
  },
  hop: 0.3,
  solo: "o hi kami", inner: "dou",
};
