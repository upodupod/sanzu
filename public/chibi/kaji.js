// だたら。溶けた鉄の走る青い体、革の前かけ、しめ縄、一本足に下駄、やっとこ。ひびの光る大槌をふるう
import { INK, disc } from "../paper.js";
import { kao, kobusi, men } from "./rig.js";
const SK = "#344d6b", IR = "#2a323d", IL = "#4d5a68", LE = "#8a4520", LD = "#52260f", OR = "#ff7a1a", YE = "#ffe27a", GO = "#ffcf2e", RP = "#ead9b4";
const HIBI = "M52 -30 L62 -20 L56 -10 L68 0 L60 10 M62 -20 L72 -24 M68 0 L78 -5 M96 -28 L88 -16 L98 -6 L88 6 L98 18 L92 30 M98 -6 L108 -2 M60 10 L68 20 L62 32";
const tuti = (hot) => (p) => {
  men(p, "M-4 -9 C6 -13 14 -11 20 -8 L20 8 C12 12 4 12 -4 9Z", SK, { sh: 5 }); p.f("M-10 -4.4 L74 -4.4 L74 4.4 L-10 4.4Z", LE, 2.6); p.at(13, 0, 0, () => { const H = "M46 -40 L108 -40 L112 -34 L112 34 L108 40 L46 40 L42 34 L42 -34Z"; men(p, H, IR, { sh: 11, light: 0.8 }); p.in(H, () => { p.d("M40 -42 L114 -42 L114 -30 L40 -30Z M40 42 L114 42 L114 30 L40 30Z", IL); p.d("M40 -44 L114 -44 L114 -36 L40 -36Z M40 44 L114 44 L114 36 L40 36Z", hot ? YE : OR); });
  p.l(HIBI, hot ? "#ff5a00" : "#a83a08", hot ? 10 : 7); p.l(HIBI, hot ? "#fff6c0" : YE, hot ? 5 : 3); for (const x of [52, 78, 102]) for (const y of [-33, 33]) p.d(disc(x, y, 2.6), GO); p.l(H, INK, 3); }); p.at(26, 0, 0, () => { p.f("M-12 -9 L-5 -9 L-5 9 L-12 9Z", "#141a20", 2.4); kobusi(p, SK, 1.05); });
};
export default {
  art: {
    kao: kao(0.7),
    asi: (p) => { men(p, "M-11 -8 L12 -8 L13 16 L-11 16Z", RP, { sh: 5 }); p.t("M-11 0 L12 -3 M-11 8 L13 5", "#a8895a", 2.6, "flat"); men(p, "M-14 14 L14 14 C24 16 30 20 30 26 L-16 26Z", SK, { sh: 5 }); p.t("M4 15 L16 24 M18 16 L10 24", "#e8122f", 3.4, "flat"); men(p, "M-24 25 L36 25 L36 31 L-24 31Z", "#1d2733", { sh: 2 }); men(p, "M-6 31 L16 31 L13 39 L-3 39Z", "#1d2733", { sh: 2 }); },
    dou: (p) => {
      men(p, "M-22 8 C-24 -6 -36 -12 -36 -27 C-34 -42 -14 -44 0 -43 C16 -44 36 -42 38 -27 C38 -12 26 -6 24 8Z", SK, { sh: 9 }); p.t("M-31 -30 L-24 -23 L-29 -18 L-22 -11 M34 -30 L28 -22 L33 -16", OR, 4.4, "flat"); p.t("M-31 -30 L-24 -23 L-29 -18 L-22 -11 M34 -30 L28 -22 L33 -16", YE, 1.8, "flat");
      const M = "M-15 -26 C-4 -21 8 -21 19 -26 L24 2 C31 14 33 22 33 32 L24 29 L15 36 L4 31 L-8 36 L-18 29 L-28 32 C-29 20 -26 12 -20 2Z"; p.t("M-14 -26 L-22 -42 M18 -26 L26 -42", LD, 6.5, "flat"); men(p, M, LE, { sh: 9 }); p.t("M-11 -21 C-3 -17 7 -17 15 -21", LD, 2.4); p.d(disc(-12, -23, 2.8), GO); p.d(disc(16, -23, 2.8), GO);
      men(p, "M-25 -3 C-8 3 12 3 29 -3 L30 8 C12 14 -8 14 -25 8Z", RP, { sh: 5 }); p.t("M-18 -1 L-21 9 M-10 1 L-13 11 M14 1 L12 11 M23 -1 L21 9", "#9a7a44", 2.4); p.f("M-7 -5 L11 -5 L11 13 L-7 13Z", "#14181e", 2.6); p.d("M2 -3 C9 3 9 10 2 11 C-5 10 -4 3 0 2 C0 0 1 -1 2 -3Z", OR); p.d("M2 4 C5 7 5 10 2 10.6 C-1 10 -1 7 2 4Z", YE); for (const x of [-20, 17]) p.f(`M${x - 2} 11 l8 0 l-2 7 l5 0 l-8 11 l2 -8 l-5 0Z`, "#fff", 2.2);
    },
    kata: (p) => { men(p, "M-13 -3 C-12 -17 9 -18 15 -8 C18 0 16 11 8 14 C-3 17 -13 10 -13 -3Z", SK, { sh: 6 }); p.t("M-6 -7 L1 -2 L-3 3 L4 8", OR, 4, "flat"); p.t("M-6 -7 L1 -2 L-3 3 L4 8", YE, 1.6, "flat"); },
    hasami: (p) => { men(p, "M-10 -4 C-10 -14 6 -14 10 -6 L14 22 L-4 24Z", SK, { sh: 6 }); p.f("M-6 18 L15 16 L16 26 L-4 28Z", "#141a20", 2.4); p.at(7, 34, 1.4, () => { p.t("M4 -4 L34 -10 M4 4 L34 10", INK, 9, "flat"); p.t("M4 -4 L34 -10 M4 4 L34 10", IL, 4.6, "flat"); men(p, "M30 -9 L54 -9 L54 9 L30 9Z", OR, { sh: 3 }); p.d("M33 -5 L51 -5 L51 3 L33 3Z", YE); kobusi(p, SK, 1); }); },
    tuti: tuti(false), tuti2: tuti(true),
  },
  draw(R, C) {
    const { q, an, dt, wx, go, k, time, w, bare } = C, on = q.z?.w; if (an.wound && !on) an.slam = 0.2; an.wound = !!on; const to = on ? -2.3 : an.slam > 0 ? 0.95 : -1.05; an.slam = Math.max(0, (an.slam || 0) - dt); an.h = (an.h ?? -1.05) + (to - (an.h ?? -1.05)) * Math.min(1, dt * (on ? 16 : an.slam > 0 ? 30 : 9)); const r = C.a + an.h + Math.sin(w * 2) * 0.05 * (0.4 + go);
    const te = () => { if (!bare) R.put(on || an.slam > 0 ? "tuti2" : "tuti", 24, -54, r); R.put("kata", 28, -60, bare ? 0 : r * 0.2); };
    if (!bare) R.put("hasami", -31, -60, 0.5 + wx * 0.24 + Math.sin(w * 2) * 0.1 * go); R.put("kata", -28, -61, 0.1, -1, 1, "奥"); if (C.back) te(); R.put("asi", 0, -34, C.dash ? 0.5 : -Math.sin(w) * 0.16 * go, 1, 1 - go * Math.max(0, Math.cos(w * 2)) * 0.16); R.put("dou", 0, -41); R.put("kao", 3, -80 + Math.sin(w * 2) * go * 1.8, -C.lean * 0.4 + Math.sin(time * 2.4) * 0.03); if (!C.back) te();
  },
  hop: 1.5,
  solo: "hasami tuti tuti2 asi",
};
