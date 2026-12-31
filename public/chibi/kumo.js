// 絡新婦。六本の蜘蛛の脚、糸の柄の紫の着物、砂時計の帯留め。手前の手に糸玉
import { INK, disc } from "../paper.js";
import { aruku, kao, men } from "./rig.js";
const PU = "#5b2a8a", PD = "#4a2175", LI = "#b7ff3c", BK = "#170b22", SK = "#fbf5ff", RD = "#d4143a", GO = "#ffcf2e";
const SUSO = "M-13 -4 C-16 14 -26 30 -37 42 C-20 50 20 50 35 42 C26 28 17 12 14 -4Z", SODE = "M-10 -9 C0 -15 12 -10 15 0 L23 36 C10 45 -14 44 -25 35 C-22 16 -18 2 -10 -9Z";
// 蜘蛛の巣。(x,y) を中心に放つ糸と、たるむ横糸
const ami = (p, d, x, y, a0, a1, n, R) => p.in(d, () => { let s = ""; const at = (i, r) => { const a = a0 + ((a1 - a0) * i) / n; return [x + Math.cos(a) * r, y + Math.sin(a) * r].map((v) => v.toFixed(1)).join(" "); }; for (let i = 0; i <= n; i++) s += `M${at(i, R[0] * 0.8)} L${at(i, R.at(-1) + 9)} `; for (const r of R) for (let i = 0; i < n; i++) s += `M${at(i, r)} Q${at(i + 0.5, r * 0.86)} ${at(i + 1, r)} `; p.l(s, LI, 2.2); });
// 蜘蛛の脚1本。(0,0) が付け根
const LEG = (p, a, z) => p.at(0, 0, a, () => { men(p, "M30 -40 C46 -46 58 -40 62 -26 L76 26 C62 10 52 -8 44 -24Z", PD, { sh: 5 }); p.t("M52 -30 C60 -14 66 4 71 16", LI, 3.4); men(p, "M-4 -7 L30 -45 C38 -52 50 -46 46 -36 L6 8Z", PU, { sh: 6 }); p.f("M14 -26 L20 -32 L28 -22 L22 -16Z", LI, 2.4); }, z);
export default {
  art: {
    kao: kao(0.68, "M-130 -190 L130 -190 L130 -20 L76 -30 L58 0 L36 10 L10 6 L-10 4 L-30 14 L-58 0 L-66 -30 L-130 -20Z"),
    // 上の2本はひと組、下の1本は別に動かす
    kyaku: (p) => { LEG(p, 0.12, 1.18); LEG(p, -0.62, 1.2); },
    kyaku2: (p) => LEG(p, 0, 1),
    asi: (p) => men(p, "M-8 -8 L6 -8 C16 0 20 6 18 12 L-9 12Z", SK, { sh: 4 }),
    suso: (p) => { men(p, SUSO, PU, { sh: 9 }); ami(p, SUSO, 0, -26, 0.5, 2.65, 9, [46, 58, 70]); p.in(SUSO, () => { p.d("M0 -4 L9 -4 L16 52 L-2 52Z", RD); p.d("M9 -4 L15 -4 L25 52 L16 52Z", BK); }); p.t("M0 -4 L-2 46 M15 -2 L24 44", INK, 2.6); p.in(SUSO, () => p.l("M-40 41 C-18 49 18 49 40 41", LI, 3.6)); },
    dou: (p) => { men(p, "M-16 6 C-17 -10 -24 -18 -20 -30 C-10 -38 12 -38 22 -30 C25 -18 18 -10 17 6Z", PU); p.f("M-7 -36 L5 -20 L14 -36Z", SK, 2); p.t("M-14 -35 L6 -11", LI, 5, "flat"); p.t("M17 -35 L4 -15", RD, 4, "flat"); men(p, "M-20 -13 L20 -14 L18 6 L-18 7Z", BK, { sh: 4 }); p.t("M-18 -10 L-8 -3 L-17 4 M19 -11 L10 -4 L17 3 M-13 -12 L-13 5 M14 -12 L14 5", LI, 2, "flat"); p.f("M-7 -14 L9 -14 L9 7 L-7 7Z", GO, 2.4); p.d("M-3.6 -11 L5.6 -11 L1.4 -3.5 L5.6 4 L-3.6 4 L0.6 -3.5Z", RD); },
    sode: (p) => { men(p, SODE, PU, { sh: 8 }); ami(p, SODE, 0, -10, 0.7, 2.5, 5, [28, 38, 48]); p.in(SODE, () => p.l("M-28 33 C-12 42 10 43 26 34", LI, 3.6)); },
    te: (p) => { men(p, "M-2 -6 L18 -6 L18 6 L-2 7Z", SK, { sh: 4 }); for (const [y, a] of [[-7, -0.34], [-2, -0.1], [3, 0.12], [7.5, 0.4]]) p.at(24, y, a, () => { p.f("M10 -2.4 L20 0 L10 2.4Z", LI, 1.8); p.f("M-2 -3 L10 -2.6 L10 2.6 L-2 3Z", SK, 2); }); men(p, "M14 -8 C22 -12 28 -9 28 0 C28 9 22 11 14 8Z", SK, { sh: 4 }); },
    mari: (p, col) => { p.f(disc(0, 0, 15), /^#f+$/i.test(col) ? "#9a86d8" : "#fff", 3); p.l("M-13 -5 C-4 -12 8 -8 14 2 M-14 3 C-4 -2 6 4 9 11 M-5 -13 C-9 -2 -6 8 2 14 M5 -13 C2 -4 6 4 13 5", col, 3.4); p.m(disc(0, 0, 15), 6, 8, 18, "#5a3a8a", 0.5); },
  },
  draw(R, C) {
    const { wx, go, k, time, w, bare } = C, A = C.a, te = () => { if (bare) return R.put("sode", 15, -65, -0.5 * go * Math.sin(w) + wx * 0.4); R.put("te", 20, -59, A + Math.sin(w * 2) * 0.05, 1 + k * 0.3, 1); R.put("sode", 20, -64, -0.5 + A * 0.3 + wx * 0.3 - k * 0.3, 0.78, 0.8); const d = 56 + k * 14; R.put("mari", 20 + Math.cos(A) * d, -59 + Math.sin(A) * d, time * 2, 1 - k * 0.4, 1 - k * 0.4, C.col); };
    for (const s of [-1, 1]) for (const n of [0, 1]) R.put(n ? "kyaku2" : "kyaku", s * 5, n ? -44 : -52, s * ((n ? 0.78 : 0) + Math.sin(w * 0.9 + n * 2.4 + (s > 0 ? 0 : 2.6)) * (0.06 + go * 0.17)) + wx * 0.1, s * (n ? 0.96 : 1), n ? 0.96 : 1, s < 0 ? "奥" : "");
    R.put("sode", -15, -65, 0.42 + wx * 0.35 + (bare ? Math.sin(w) * 0.5 * go : Math.sin(time * 2) * 0.05), -0.95, 0.95, "奥"); if (C.back) te();
    aruku(R, C, -9, -8, 8); R.put("suso", 0, -45, wx * 0.12, 1 + go * Math.abs(C.step) * 0.08, 1); R.put("dou", 0, -44); R.put("kao", 3, -75 + Math.sin(w * 2) * go * 1.5, -C.lean * 0.4 + Math.sin(time * 2.4) * 0.03); if (!C.back) te();
  },
  solo: "kyaku kyaku2 mari sode奥", inner: "dou asi",
};
