// 鵺。虎の手足、紫の胸毛、蛇の尾。頭と手は、猿・虎・蛇で変わる
import { INK, bend, tube } from "../paper.js";
import { aruku, kao, men } from "./rig.js";
const TO = "#f59a1e", FU = "#3a2e6e", SN = "#3fae34", SD = "#1f6a1c", LI = "#b8e84a", W = "#fbf6f0", YE = "#ffe04a";
const sima = (p, d, s, w = 5) => { p.in(d, () => p.t(s, INK, w, "in")); p.l(d, INK, 2.8); }, tume = (p, L, z = 1) => { for (const [x, y, a] of L) p.at(x, y, a, () => p.f(`M-3 ${-3.6 * z} L${14 * z} 0 L-3 ${3.6 * z}Z`, W, 2.2)); };
const ke = "M-6 0 L-10 -6 L-3 -7 L0 -13 L5 -7 L11 -9 L10 -2 L16 2 L9 5 L8 12 L2 7 L-5 11 L-5 4 L-12 3Z", UDE = "M-12 -4 C-10 -16 8 -17 15 -9 L36 -11 L36 11 L15 12 C4 16 -11 12 -12 -4Z", MOMO = "M-13 -10 C-4 -16 12 -14 14 -6 C17 8 13 18 9 24 L-9 24 C-13 16 -17 4 -13 -10Z";
export default {
  art: {
    kao: kao(0.62),
    asi: (p) => { tume(p, [[12, 31, 0.5], [19, 30, 0.4], [25, 28, 0.3]], 0.8); men(p, "M-9 20 L9 20 C20 22 27 26 27 32 L20 35 L-12 35Z", TO, { sh: 4 }); men(p, MOMO, TO, { sh: 7 }); sima(p, MOMO, "M-18 -3 L-3 1 M20 0 L5 4 M-18 10 L-4 13"); men(p, "M-12 16 L-7 13 L-4 18 L1 13 L5 18 L10 13 L14 17 L11 25 L6 22 L2 27 L-3 22 L-7 27 L-10 22Z", "#c8701a", { sh: 3 }); },
    dou: (p) => { const D = "M-21 10 C-27 -6 -34 -18 -29 -32 C-14 -43 16 -43 32 -32 C36 -18 29 -6 23 10 C10 15 -8 15 -21 10Z"; men(p, D, TO, { sh: 9 }); sima(p, D, "M-36 -22 L-16 -18 M-34 -10 L-16 -8 M-30 2 L-14 3 M38 -22 L20 -18 M36 -10 L20 -8 M32 2 L17 3"); men(p, "M-20 -36 L-8 -42 L12 -42 L23 -36 L19 -28 L26 -22 L18 -16 L22 -7 L13 -6 L12 4 L5 0 L1 10 L-3 0 L-10 5 L-10 -6 L-20 -6 L-15 -15 L-23 -20 L-16 -27Z", FU, { sh: 7, light: 0.9 }); p.t("M-10 -30 C-2 -34 8 -34 14 -28 M-8 -20 C-2 -14 6 -14 12 -20 M-3 -10 L1 -4 L5 -10", "#8a78d8", 3, "both"); },
    te0: (p) => { tume(p, [[45, -8, -0.3], [48, -1, 0], [46, 7, 0.3]], 0.95); men(p, UDE, TO, { sh: 6 }); sima(p, UDE, "M-2 -20 L2 -4 M10 -18 L12 -4 M4 18 L8 5 M22 -14 L23 -3 M20 15 L20 5"); p.at(30, 0, 0, () => men(p, ke, "#c8701a", { sh: 3 }), 0.9); men(p, "M32 -10 C42 -13 50 -8 50 0 C50 9 42 12 33 10 C30 5 30 -5 32 -10Z", TO, { sh: 4 }); p.t("M50 -4 L42 -4 M50 4 L42 4", INK, 2.4, "in"); },
    te1: (p) => { tume(p, [[45, -11, -0.35], [49, -4, -0.1], [49, 4, 0.1], [45, 11, 0.35]], 1.7); men(p, UDE, TO, { sh: 6 }); sima(p, UDE, "M-2 -20 L2 -4 M10 -18 L12 -4 M4 18 L8 5 M22 -14 L23 -3 M20 15 L20 5"); p.at(30, 0, 0, () => men(p, ke, "#c8701a", { sh: 3 }), 0.9); men(p, "M32 -12 C44 -16 53 -10 53 0 C53 10 44 15 33 12 C30 5 30 -5 32 -12Z", TO, { sh: 4 }); p.t("M34 -8 L44 -5 M34 8 L44 5", INK, 4, "in"); },
    te2: (p) => { const N = "M-12 -8 C2 -14 16 -10 30 -9 L30 9 C16 10 2 14 -12 8Z"; men(p, N, SN, { sh: 5 }); p.in(N, () => p.l("M-12 6 L32 6", LI, 5)); p.l(N, INK, 2.8); men(p, "M26 -3 L58 6 C52 14 38 14 28 9Z", SN, { sh: 3 }); p.d("M32 0 L56 6 L44 10 L32 7Z", "#c01838"); tume(p, [[50, -1, 1.5], [40, -2, 1.5]], 0.6); men(p, "M22 -10 C30 -19 50 -16 62 -5 C64 0 60 3 56 2 L28 1 C22 0 20 -6 22 -10Z", SN, { sh: 4 }); p.f("M38 -11 L47 -8 L40 -4Z", YE, 2); },
    o: (p) => {
      const T = bend([10, 2], [-46, 20], [-74, -28], [-42, -64], 16), B = tube(T, (n) => 23 - n * 9); men(p, B, SN, { sh: 0 }); p.in(B, () => { p.d(tube(T.map(([x, y]) => [x + 7, y - 2]), (n) => 11 - n * 4), LI); let s = ""; for (let i = 1; i < 16; i++) s += `M${T[i][0] - 14} ${T[i][1] - 3} L${T[i][0] - 3} ${T[i][1] + 1} `; p.l(s, SD, 3); }); p.l(B, INK, 2.8);
      p.at(-40, -68, 0.05, () => { p.t("M24 3 L36 5 M31 4 L38 0 M31 4 L37 9", "#e8122f", 3, "flat"); men(p, "M-12 -8 C-6 -17 12 -16 26 -4 C30 1 26 7 18 8 C6 10 -8 10 -13 5Z", SN, { sh: 5 }); p.t("M26 2 L4 5", INK, 2.6, "in"); p.f("M4 -8 L13 -5 L6 -1Z", YE, 2.2); p.t("M-8 -8 L-2 -5 M-9 -2 L-4 0", SD, 3.4, "in"); }, 1.05);
    },
  },
  draw(R, C) {
    const { an, wx, vy, go, k, time, w, bare, fm } = C, A = C.a, u = Math.sin(time * 3.2), n = `te${fm}`, hit = an.alt ? 1 : -1, te = (s) => {
      const near = s > 0; if (bare) return R.put("te0", near ? 22 : -20, -60, (near ? 0.9 : 1.6) + Math.sin(w + (near ? 0 : 3.14)) * 0.8 * go, 0.9, 0.9, near ? "" : "奥"); const j = s === hit ? k * 30 : -k * 6, r = A + s * (0.16 - (s === hit ? k * 0.5 : 0)) + Math.sin(w * 2 + s) * 0.07; R.put(n, (near ? 20 : 0) + Math.cos(A) * j, (near ? -54 : -62) + Math.sin(A) * j, r, 1, 1, near ? "" : "奥");
    };
    // 蛇の尾。太い根もとから、頭をもたげる
    const z = 1 + Math.sin(time * 3.2 + 1.2) * 0.07; R.put("o", -30, -22, -0.4 + wx * 0.26 - vy * 0.1 + u * 0.08, z, 2 - z);
    if (!C.back) te(-1); else te(1), te(-1); aruku(R, C, -33, -13, 14); R.put("dou", 0, -38); R.put("kao", 3, -74 + Math.sin(w * 2) * go * 1.8, -C.lean * 0.4 + Math.sin(time * 2.4) * 0.03, 1, 1, fm ? "#" + fm : ""); if (!C.back) te(1);
  },
  solo: "o asi",
};
