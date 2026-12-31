// 骸武者。小札の大鎧、髑髏の盾、紅い緒、えび茶の外套、太刀
import { INK, disc } from "../paper.js";
import { aruku, kao, men } from "./rig.js";
const LC = "#3789c4", NV = "#173a5a", ND = "#0f2236", CY = "#5fc9ff", RD = "#e8122f", GO = "#ffcf2e", BN = "#f6f1e2";
// 小札の段。[上の高さ, 色]
const zane = (p, d, rows, h = 7.4) => p.in(d, () => { for (const [y, c] of rows) { p.d(`M-40 ${y} L40 ${y} L40 ${y + h - 2} L-40 ${y + h - 2}Z`, c); let s = ""; for (let x = -34; x < 40; x += 6.4) s += `M${x} ${y} L${x} ${y + h - 2} `; p.l(s, ND, 1.8); } });
const SODE = "M-16 -5 C-10 -14 10 -14 16 -5 L21 27 L-21 27Z", KUSA = "M-21 -3 L22 -3 L31 23 L-30 23Z", DOU = "M-19 8 C-23 -8 -27 -20 -23 -32 C-10 -40 14 -40 26 -32 C29 -20 24 -8 21 8Z";
export default {
  art: {
    kao: kao(0.7),
    asi: (p) => { const H = "M-11 -8 L12 -8 L14 20 L-13 20Z"; men(p, "M-9 18 L10 18 L11 26 C20 26 26 31 26 38 L-11 38Z", ND, { sh: 5 }); p.t("M8 27 L15 32", GO, 3); men(p, H, LC); p.in(H, () => p.l("M-6 -10 L-7 24 M1 -10 L1 24 M8 -10 L9 24", ND, 3)); p.f("M-13 17 L14 17 L14 22 L-13 22Z", GO, 2.2); },
    manto: (p) => { men(p, "M-16 -4 L16 -4 C22 22 24 40 18 60 L8 52 L-2 64 L-13 53 L-26 63 C-30 38 -24 16 -16 -4Z", "#8a1230", { sh: 10 }); p.t("M-8 4 C-12 24 -14 38 -14 50 M4 4 C6 24 6 38 2 52", "#3c0618", 3, "in"); },
    kusa: (p) => { men(p, KUSA, NV); zane(p, KUSA, [[0, LC], [8, LC], [16, RD]], 8); p.t("M-30 22 L31 22", GO, 4, "flat"); p.l(KUSA, INK, 2.6); },
    dou: (p) => { men(p, DOU, NV, { sh: 8 }); zane(p, DOU, [[-18, LC], [-10, LC], [-2, LC]], 8); p.in(DOU, () => p.l("M-30 -20 L32 -20", GO, 3)); p.t("M-17 -35 C-6 -27 12 -27 20 -35", GO, 4); p.l(DOU, INK, 2.6); men(p, "M-21 1 L22 0 L22 8 L-21 9Z", RD, { sh: 3 }); p.t("M4 -24 L-2 -8 M6 -24 L12 -6", RD, 4.4, "in"); p.f("M4 -28 C-6 -36 -12 -26 4 -23 C20 -26 14 -36 4 -28Z", RD, 2.2); },
    sode: (p) => { men(p, SODE, NV); zane(p, SODE, [[0, LC], [8, LC], [16, RD]], 8); p.in(SODE, () => p.l("M-30 25.5 L30 25.5", GO, 4)); p.l(SODE, INK, 2.6); p.f("M-16 -4 C-10 -15 10 -15 16 -4 C8 0 -8 0 -16 -4Z", GO, 2.4); },
    tate: (p) => { const T = "M-14 -34 L16 -34 L27 -14 L25 16 L10 34 L-14 32 L-26 12 L-25 -16Z"; men(p, T, ND, { sh: 6 }); p.at(0, 0, 0, () => men(p, T, "#b3142c", { sh: 8 }), 0.78); for (const [x, y] of [[-12, -30], [14, -30], [23, -12], [22, 14], [9, 29], [-12, 28], [-22, 10], [-21, -14]]) p.d(disc(x, y, 2.4), GO); men(p, "M-14 -4 C-16 -22 16 -22 14 -4 C14 4 10 6 9 9 L8 17 L-8 17 L-9 9 C-10 6 -14 4 -14 -4Z", BN, { sh: 4 }); p.d("M-10 -5 L-2 -2 L-4 4 L-10 3Z M10 -5 L2 -2 L4 4 L10 3Z M0 5 L2 9 L-2 9Z", INK); p.d(disc(-6, 0, 1.6), CY); p.d(disc(6, 0, 1.6), CY); p.t("M-4 11 L-4 17 M0 11 L0 17 M4 11 L4 17", INK, 1.8, "flat"); },
    tati: (p) => { men(p, "M-4 -7 L22 -7 L22 7 L-4 8Z", NV, { sh: 4 }); p.f("M15 -8 L22 -8 L22 8 L15 8Z", GO, 2); p.f("M16 -3.6 L40 -3.6 L40 3.6 L16 3.6Z", RD, 2.4); p.t("M20 -3 L25 3 M27 -3 L32 3", "#fff", 1.8, "flat"); const B = "M42 -5 C74 -13 104 -17 134 -12 C112 -3 78 5 42 5Z"; men(p, B, "#e8f4ff", { sh: 3, hi: 0 }); p.t("M44 -3 C76 -10 104 -14 128 -12", CY, 4, "flat"); p.l(B, INK, 2.4); p.f("M37 -11 L44 -11 L44 11 L37 11Z", GO, 2.4); men(p, "M23 -7 C30 -9 36 -7 36 0 C36 7 30 9 23 7Z", BN, { sh: 3 }); p.t("M27 -6 L27 6 M31 -6 L31 6", "#5a4a5a", 1.8, "flat"); },
  },
  draw(R, C) {
    const { q, an, dt, wx, vx, go, time, w, bare } = C, on = q.swing > 0, to = on ? 1.7 - q.swing * 17 : -0.5; an.kt = on ? to : (an.kt ?? to) + (to - (an.kt ?? to)) * (1 - Math.exp(-dt * 9)); const r = C.a + an.kt + (on ? 0 : Math.sin(w * 2) * 0.06);
    const te = () => { if (!bare) R.put("tati", 23, -54, r); R.put("sode", 26, -60, -0.22 + (bare ? -Math.sin(w) * 0.5 * go : Math.max(-0.7, Math.min(0.5, -r * 0.3))) + wx * 0.12); };
    R.put("manto", -5, -66, 0.12 + wx * 0.85 + Math.sin(time * 7) * 0.05 * (0.4 + Math.abs(vx)), 1, 1 + Math.abs(vx) * 0.1); if (C.back) te(); aruku(R, C, -36, -11, 12); R.put("kusa", 0, -42, wx * 0.08, 1 + go * Math.abs(C.step) * 0.08, 1); R.put("dou", 0, -40); R.put("sode", -22, -66, 0.24 + wx * 0.16 + Math.sin(w * 2) * 0.05 * go, -1, 1, "奥"); R.put("tate", -31 + wx * 3, -39 + Math.sin(w * 2 + 1) * 1.6, 0.1 + wx * 0.16 + (bare ? 0 : Math.sin(w) * 0.06 * go), 0.86); R.put("kao", 3, -77 + Math.sin(w * 2) * go * 1.5, -C.lean * 0.4 + Math.sin(time * 2.4) * 0.03); if (!C.back) te();
  },
  solo: "manto tate tati asi", inner: "dou",
};
