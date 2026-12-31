// 河童。とげの甲羅、波の法被、赤いふんどし、脚絆に水かき。鮫の口の竹の水鉄砲を両手でかかえる
import { INK, disc } from "../paper.js";
import { aruku, kao, men } from "./rig.js";
const GR = "#86dc3a", BE = "#ffe08a", BH = "#2a9ce0", NV = "#0f3550", CY = "#4fd2ff", WH = "#ffffff", RE = "#e8122f", BA = "#b9d63a", BD = "#7a9a1c", GO = "#ffcf2e";
const KOU = "M14 -36 C-10 -46 -36 -34 -42 -8 C-46 16 -30 36 -8 38 C6 38 14 30 16 20Z", ZUBON = "M-12 -10 L12 -10 L15 12 L-14 12Z";
export default {
  art: {
    kao: kao(0.66),
    kou: (p) => { for (const [x, y, a] of [[-14, -40, -0.35], [-33, -27, -0.9], [-43, -4, -1.5], [-38, 18, -2], [-22, 34, -2.6]]) p.at(x, y, a, () => men(p, "M-8 6 L0 -17 L8 6Z", GO, { sh: 3 })); men(p, KOU, "#1f7a5c", { sh: 9 }); p.in(KOU, () => { p.l("M-46 -20 L-26 -18 L-14 -44 M-26 -18 L-22 6 L-46 14 M-22 6 L-4 14 L-10 44 M-4 14 L18 8 M-26 -18 L-2 -22 L8 -40 M-2 -22 L18 -14", "#0c3a30", 4); p.d("M-20 -14 L-6 -17 L-4 -6 L-17 0Z", "#46b98a"); }); p.l(KOU, INK, 2.8); },
    asi: (p) => { men(p, "M-8 6 L9 6 L9 26 L-7 26Z", NV, { sh: 4 }); p.t("M-7 10 L9 18 M9 10 L-7 18 M-7 19 L8 26 M9 19 L-6 26", WH, 2.4, "flat"); men(p, "M-8 24 L9 24 C16 26 28 28 34 35 L24 34 L22 39 L13 35 L10 39 L-10 39Z", GR, { sh: 4 }); men(p, ZUBON, BH, { sh: 5 }); p.x(ZUBON, "seig", "#bfeaff", 7, { w: 1.8, a: 0.8 }); p.l(ZUBON, INK, 2.6); },
    dou: (p) => { men(p, "M-15 6 C-18 -10 -20 -22 -14 -34 L16 -34 C22 -22 20 -10 17 6Z", BE, { sh: 7 }); p.t("M-10 -20 L13 -20 M-11 -10 L14 -10", "#c79a3a", 2.6); const H = "M-12 -36 C-26 -30 -28 -8 -26 8 L-10 9 C-13 -8 -10 -24 -4 -36Z M16 -36 C29 -30 31 -8 28 8 L13 9 C16 -8 14 -24 8 -36Z"; men(p, H, BH, { sh: 5 }); p.in(H, () => p.l("M-32 4 Q-27 -3 -22 3 Q-17 -3 -12 4 Q-8 -2 -4 4 M10 4 Q15 -3 20 3 Q25 -3 32 4", WH, 4.4)); p.t("M-5 -36 C-11 -24 -14 -8 -11 9 M9 -36 C15 -24 17 -8 14 9", NV, 4, "flat"); men(p, "M-20 3 L22 2 L22 10 L-20 11Z", RE, { sh: 3 }); men(p, "M-7 9 L10 9 L11 24 L2 29 L-8 24Z", RE, { sh: 4 }); },
    sode: (p) => { men(p, "M-9 -8 C0 -14 12 -9 14 0 L14 18 C6 23 -8 23 -15 17Z", BH, { sh: 5 }); p.in("M-9 -8 C0 -14 12 -9 14 0 L14 18 C6 23 -8 23 -15 17Z", () => p.l("M-18 14 Q-13 7 -8 14 Q-3 7 2 14 Q7 7 12 14 Q15 9 18 14", WH, 4.6)); },
    tutu: (p) => {
      men(p, "M-22 -30 C-14 -36 -4 -36 2 -30 L4 -10 L-24 -10Z", CY, { sh: 6 }); p.f("M-12 -38 L-6 -38 L-6 -32 L-12 -32Z", RE, 2); p.d("M-18 -26 C-14 -30 -10 -31 -8 -30 L-14 -16 L-19 -15Z", "#d8f7ff"); const T = "M-34 -13 L56 -13 L56 13 L-34 13Z"; men(p, T, BA, { sh: 9 }); p.t("M-6 -12 L-6 12 M28 -12 L28 12", BD, 3.4, "flat"); p.f("M-26 -14.5 L-18 -14.5 L-18 14.5 L-26 14.5Z M12 -14.5 L20 -14.5 L20 14.5 L12 14.5Z", RE, 2.6);
      const M = "M48 -15 L74 -19 L78 -10 L78 10 L74 19 L48 15Z"; men(p, M, "#26343c", { sh: 6 }); p.d("M54 -2 L59 5 L64 -2 L69 5 L74 -2 L76 8 L56 9Z", WH); p.d("M55 9 L76 8 L74 13 L56 12Z", RE); p.d(disc(60, -9, 3.6), GO); p.d(disc(61, -9, 1.6), INK); p.f("M74 -14 C82 -12 82 12 74 14 C70 8 70 -8 74 -14Z", CY, 2.6);
      for (const [x, y] of [[-10, 12], [38, 11]]) p.at(x, y, 0, () => { men(p, "M-10 -4 C-8 -13 9 -13 11 -4 C12 5 6 9 0 9 C-7 9 -11 4 -10 -4Z", GR, { sh: 4 }); p.t("M-5 -11 L-4 -3 M0 -12 L0 -4 M5 -11 L5 -3", "#2c6a10", 2.2, "flat"); });
    },
  },
  draw(R, C) {
    const { q, wx, go, k, time, w, bare } = C, A = C.a, z = bare ? 0 : q.z?.c || 0, X = 13 - Math.cos(A) * k * 14 + (z > 0.12 ? Math.sin(time * 60) * z * 1.8 : 0), Y = -46 - Math.sin(A) * k * 14, B = Math.sin(w * 2) * go * 2, te = () => {
      if (bare) return R.put("sode", 18, -62, Math.sin(w) * -0.7 * go);
      if (z > 0.12) R.raw((g) => { g.globalAlpha *= 0.35 + z * 0.4; g.fillStyle = "#4fd2ff"; g.beginPath(); g.arc(X + Math.cos(A) * 84, Y + B + Math.sin(A) * 84, 10 + z * 20, 0, 7); g.fill(); });
      R.put("tutu", X, Y + B, A); if (z > 0.05) R.raw((g) => { g.translate(X, Y + B); g.rotate(A); g.fillStyle = z >= 1 && Math.sin(time * 40) > 0 ? "#fff" : "#8fe8ff"; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.rect(-14, -8, 40 * Math.min(1, z), 7); g.fill(); g.stroke(); }); R.put("sode", 19, -62, -0.75 + A * 0.4, 0.92);
    };
    R.put("kou", -10 + wx * 2, -52 + B * 0.6, wx * 0.08 + Math.sin(w * 2) * 0.03 * go, 1.04); if (C.back) te(); R.put("sode", -19, -62, 0.35 + (bare ? Math.sin(w) * 0.7 * go : A * 0.2), -0.95, 0.95, "奥"); aruku(R, C, -35, -10, 11); R.put("dou", 0, -38); R.put("kao", 3, -76 + Math.sin(w * 2) * go * 1.6, -C.lean * 0.4 + Math.sin(time * 2.4) * 0.03); if (!C.back) te();
  },
  solo: "kou tutu asi",
};
