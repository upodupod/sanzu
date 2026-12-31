// 鞍馬。黒と翠の翼、白衣に梵天、縞の袴、一本歯の下駄、金の錫杖。手前の手に羽うちわ
import { INK, disc } from "../paper.js";
import { aruku, kao, men } from "./rig.js";
const NV = "#12303f", N2 = "#0c2230", TE = "#19c79a", TD = "#12a07c", WH = "#ffffff", GO = "#ffcf2e", OR = "#ff8a1f", GT = "#8a4a1c";
const HANE = "M4 6 C-2 -18 -24 -44 -62 -62 C-74 -68 -92 -70 -104 -64 L-90 -57 L-106 -48 L-90 -43 L-104 -30 L-86 -28 L-97 -13 L-78 -14 L-84 3 L-65 -3 L-67 15 L-49 6 L-47 24 L-32 13 L-26 28 L-12 16Z", HAKA = "M-10 -10 L11 -10 C19 2 20 14 14 21 L-12 21 C-18 14 -17 2 -10 -10Z", SODE = "M-9 -9 C0 -15 12 -10 16 0 L25 32 C12 42 -12 41 -22 33 C-20 14 -17 2 -9 -9Z";
export default {
  art: {
    kao: kao(0.68),
    hane: (p) => { men(p, HANE, N2, { sh: 9 }); p.d("M-6 2 C-16 -18 -34 -32 -58 -40 L-52 -28 L-66 -22 L-52 -16 L-58 -4 L-44 -8 L-42 6 L-30 -2 L-24 12 L-14 4Z", TE); p.t("M-10 2 L-24 10 M-16 -8 L-42 4 M-26 -20 L-58 -6 M-36 -28 L-66 -22", N2, 2.4, "flat"); p.t("M-4 -8 C-20 -34 -44 -50 -84 -60", "#5d8fa0", 3.4, "in"); p.l(HANE, INK, 2.6); },
    asi: (p) => { p.f("M-7 18 L8 18 L10 30 L-8 30Z", WH, 2.4); p.t("M-7 22 L1 28 L9 22", OR, 3, "flat"); men(p, "M-14 29 L19 29 L19 34.5 L-14 34.5Z", GT, { sh: 2 }); men(p, "M-3 34 L7 34 L5 44 L-1 44Z", GT, { sh: 2 }); men(p, HAKA, NV); p.in(HAKA, () => p.l("M-6 -12 C-12 0 -12 12 -8 24 M1 -12 L1 24 M8 -12 C13 0 13 12 9 24", TE, 2.6)); },
    dou: (p) => { const D = "M-19 6 C-21 -8 -28 -18 -24 -31 C-12 -39 14 -39 26 -31 C30 -18 22 -8 20 6Z"; men(p, D, WH, { sh: 9 }); p.in(D, () => { p.l("M-14 -38 L-7 8 M19 -38 L10 8", INK, 11); p.l("M-14 -38 L-7 8 M19 -38 L10 8", GO, 6.5); }); p.l(D, INK, 2.6); for (const x of [-10, 13]) p.f(disc(x, -17, 6), OR, 2.4); men(p, "M-22 -2 L23 -3 L24 9 L-22 10Z", NV, { sh: 4 }); p.t("M-21 4 L23 3", TE, 2.6, "flat"); p.f("M-6 -5 L8 -5 L8 11 L-6 11Z", GO, 2.4); },
    sode: (p) => { men(p, SODE, WH, { sh: 8 }); p.in(SODE, () => { p.d("M-30 22 C-12 31 14 32 32 20 L32 50 L-30 50Z", TE); let s = ""; for (let x = -26; x < 28; x += 9) s += `M${x} 34 l4.5 -8 l4.5 8Z M${x + 4.5} 42 l4.5 -8 l4.5 8Z `; p.d(s, "#d8fff2"); }); p.l(SODE, INK, 2.6); },
    uti: (p) => { men(p, "M0 -6 L20 -6 L20 6 L0 7Z", NV, { sh: 3 }); for (const a of [-1.05, 1.05, -0.7, 0.7, -0.35, 0.35, 0]) p.at(32, 0, a, () => { const F = "M0 -4 C14 -13 34 -12 50 0 C34 12 14 13 0 4Z"; men(p, F, TE, { sh: 4, lw: 2.6 }); p.in(F, () => p.d("M36 -20 L32 -4 L38 0 L32 4 L36 20 L60 20 L60 -20Z", WH)); p.t("M2 0 L46 0", TD, 2.2, "out"); p.l(F, INK, 2.2); }); p.f(disc(32, 0, 7.5), GO, 2.6); men(p, "M14 -8 C22 -11 30 -8 30 0 C30 8 22 11 14 8Z", NV, { sh: 4 }); },
    syaku: (p) => { p.f("M-2.6 62 L2.6 62 L2.6 -50 L-2.6 -50Z", GT, 2.4); p.f("M-3 60 L3 60 L0 72Z", GO, 2); men(p, "M0 -92 C10 -82 17 -74 14 -62 C12 -54 5 -50 0 -48 C-5 -50 -12 -54 -14 -62 C-17 -74 -10 -82 0 -92Z M0 -78 C-5 -72 -8 -68 -7 -63 C-6 -58 -3 -57 0 -57 C3 -57 6 -58 7 -63 C8 -68 5 -72 0 -78Z", GO, { sh: 3 }); for (const s of [-1, 1]) p.l(`M${s * 13} -64 A6 6 0 1 1 ${s * 12} -56`, INK, 5), p.l(`M${s * 13} -64 A6 6 0 1 1 ${s * 12} -56`, GO, 2.6); men(p, disc(0, 2, 8.5, 9), NV, { sh: 3 }); },
  },
  draw(R, C) {
    const { wx, vx, go, k, time, w, up, bare } = C, A = C.a, fly = up > 8, te = () => { if (!bare) R.put("uti", 22 + Math.cos(A) * k * 14, -58 + Math.sin(A) * k * 14, A + k * 1.5 - 0.15 + Math.sin(w * 2) * 0.05); R.put("sode", 22, -61, -0.5 + (bare ? Math.sin(w) * -0.5 * go : A * 0.3 - k * 0.3) + wx * 0.25, 0.7, 0.72); };
    const f = fly ? 0.35 + Math.sin(time * 34) * 0.6 : 0.16 + Math.sin(w * 0.5) * 0.1 - Math.abs(vx) * 0.22 - go * Math.abs(C.step) * 0.16, z = fly ? 1.02 : 0.84; for (const s of [-1, 1]) R.put("hane", s * 10, -62, -s * f + wx * 0.1, -s * z, z, s > 0 ? "奥" : "");
    if (!bare) R.put("syaku", -31 + wx * 2, -46 + Math.sin(w * 2) * go * 2, -0.12 + wx * 0.1 + Math.sin(w) * 0.05 * go, 0.96); R.put("sode", -16, -66, 0.4 + wx * 0.25 + (bare ? Math.sin(w) * 0.5 * go : 0), -0.9, 0.9, "奥"); if (C.back) te();
    aruku(R, C, -39, -10, 11); R.put("dou", 0, -42); R.put("kao", 0, -80 + Math.sin(w * 2) * go * 1.5, -C.lean * 0.4 + Math.sin(time * 2.4) * 0.03); if (!C.back) te();
  },
  solo: "hane syaku uti sode奥 asi",
};
