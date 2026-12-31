// 隠神の色と、立体に貼る絵
import { INK } from "../../paper.js";
import { eye } from "../../who/body.js";
const BR = "#a35a24", BD = "#6e3812", BL = "#cf8038", DK = "#3a1c0c", CR = "#ffe7bd", LI = "#a8e63a", ST = "#ecc76e", RE = "#e8122f", GO = "#ffcf2e", FS = [0.56, 0.42, 0.5], CS = [0.76, 0.6, 0.62];
export const look = {
  fur: { c: BR, s: FS, hair: 1 }, furL: { c: BL, s: FS, hair: 1 }, furD: { c: BD, s: FS, hair: 1 }, dark: { c: "#472412", s: FS, gloss: 0.3 }, cream: { c: CR, s: CS }, creamO: { c: "#f9efd6", s: CS }, white: { c: "#fff3d8", s: CS, hair: 1 }, nose: { c: "#1f1110", gloss: 0.9, wide: 0.08 }, mouth: "#5a0614", tongue: "#ff5a6a", bone: { c: "#fff6e0", s: CS, gloss: 0.4 }, gold: { c: GO, s: [0.76, 0.5, 0.3], gloss: 0.8, wide: 0.06 }, eye: { c: "#fff8b8", glow: 1 }, lid: { c: BD, s: FS }, claw: { c: CR, s: CS, gloss: 0.4 },
  red: { c: RE, s: [0.56, 0.24, 0.42], gloss: 0.3 }, straw: { c: ST, s: [0.72, 0.52, 0.5] }, strawD: { c: "#a8752c", s: [0.66, 0.5, 0.5] }, strawS: { c: "#8a5a24", s: [0.6, 0.48, 0.52] }, pink: { c: "#ffb48a", s: [0.76, 0.5, 0.56] }, leaf: { c: LI, s: [0.46, 0.62, 0.42], gloss: 0.3 }, leafD: "#4d7d12", lime: { c: LI, s: [0.46, 0.62, 0.42] }, black: { c: "#2a2622", s: [0.46, 0.44, 0.56], gloss: 0.2 }, paper: { c: "#fff8e6", s: CS }, clay: { c: "#eddab2", s: [0.68, 0.54, 0.54], gloss: 0.6, wide: 0.05 }, glaze: { c: "#8a4619", s: FS, gloss: 0.9, wide: 0.07 },
};
const ball = (p, s) => { p.d("M-40 -40 H40 V40 H-40Z", "#2a1208"); eye(p, { x: 0, y: 0.5, w: 31, h: 20, f: -s, r: -0.3 * s, iris: "#fff04a", rim: "#c08a00", white: "#fff8b8", size: 0.52, open: 0.86, lid: 0.46, crease: 0, dx: -s * 2 }); };
const veins = (p, k = 1) => p.at(0, 0, 0, () => { p.t("M0 0 C1 -20 0 -40 2 -60", "#4d7d12", 2.8, "out"); p.t("M0 -12 C-6 -16 -12 -20 -17 -27 M0 -12 C6 -16 12 -20 17 -27 M1 -28 C-4 -32 -9 -37 -12 -43 M1 -28 C6 -32 10 -37 13 -43", "#4d7d12", 2, "out"); }, k);
export const paint = {
  eyeA: (p) => ball(p, 1), eyeB: (p) => ball(p, -1), leaf: (p) => p.at(0, 0, 0, () => veins(p, 1.24), 1, 1), leafh: (p) => p.at(0, 0, 1.0, () => veins(p, 0.94)),
  lid(p) { p.t("M-16 1 C-8 9 8 9 16 -1", INK, 4.4, "flat"); p.t("M12 5 L17 9 M5 8 L8 13", INK, 2.8, "out"); },
  face(p) {
    p.d("M-80 -300 H80 V-246 C40 -238 -40 -238 -80 -246Z", "rgba(50,14,24,.4)"); for (const s of [-1, 1]) p.at(0, 0, 0, () => { p.d("M5 -242 C14 -254 40 -254 50 -242 C58 -226 54 -204 44 -196 C38 -204 30 -208 22 -212 C14 -218 6 -228 5 -242Z", "#2a1208"); p.t("M14 -222 C22 -216 34 -218 42 -228", BL, 2.6); p.t("M56 -214 L46 -212 M54 -204 L44 -203", BD, 3, "out"); }, s, 1);
  },
  muz(p) { p.t("M-13 -206 L-13 -205 M-20 -202 L-20 -201 M-11 -198 L-11 -197 M13 -206 L13 -205 M20 -202 L20 -201 M11 -198 L11 -197", BD, 2.8, "flat"); },
  hat(p) { let r = "", c = ""; for (let i = 0; i < 36; i++) { const a = (i / 36) * Math.PI * 2, s = Math.sin(a), k = Math.cos(a); r += `M${s * 22} ${k * 22} L${s * 104} ${k * 104} `; } for (const q of [34, 48, 62, 76, 89]) c += `M${-q} 0 A${q} ${q} 0 0 1 ${q} 0 A${q} ${q} 0 0 1 ${-q} 0 `; p.l(r, "rgba(120,70,20,.55)", 1.8); p.l(c, "rgba(120,70,20,.75)", 2.4); },
  belly(p) { p.t("M-6 -126 C-2 -131 4 -130 7 -126 M-4 -120 C0 -123 4 -122 6 -119", "#a56a30", 3); p.t("M-36 -150 l-4 9 M-26 -158 l-3 9 M26 -158 l3 9 M36 -150 l4 9 M-44 -124 C-46 -114 -44 -104 -38 -98 M44 -124 C46 -114 44 -104 38 -98", "#c98f4e", 3, "out"); },
  coat(p) { p.d("M-300 -108 H300 V-50 H-300Z", "#26231c"); p.x("M-300 -110 H300 V-50 H-300Z", "uro", "#6f9a2a", 15, { a: 0.9, w: 1.6 }); p.t("M-250 -190 C-240 -160 -244 -140 -238 -118 M-150 -180 C-140 -160 -140 -140 -146 -118 M150 -180 C140 -160 140 -140 146 -118 M250 -190 C240 -160 244 -140 238 -118", "#6a6250", 3, "out"); for (const x of [-251, 251]) { p.l(`M${x - 34} -156 A34 34 0 0 1 ${x + 34} -156 A34 34 0 0 1 ${x - 34} -156`, LI, 4); p.t(`M${x - 6} -174 C${x - 6} -160 ${x - 12} -148 ${x - 24} -141 M${x + 6} -176 C${x + 8} -160 ${x + 14} -148 ${x + 25} -143`, LI, 8.5, "out"); } },
  trim(p) { for (const s of [-1, 1]) p.t(`M${20 * s} -196 C${30 * s} -176 ${50 * s} -150 ${54 * s} -120 L${55 * s} -58`, "#5a8a14", 2.2, "flat"); },
  sleeve(p) { p.x("M-140 -134 H140 V-90 H-140Z", "uro", "#6f9a2a", 14, { a: 0.9, w: 1.6 }); p.t("M-20 -166 C-14 -154 -14 -146 -20 -138 M24 -164 C18 -154 18 -146 24 -138", "#6a6250", 3, "out"); },
  obi(p) { p.t("M-300 -98 H300 M-300 -86 H300", "#c09a5e", 2.6, "flat"); },
  book(p) { p.t("M-10.5 -24 V24", RE, 3, "flat"); p.t("M1 -11 C1 -2 -2 6 -7 12 M5 -12 C6 -3 9 5 14 10", INK, 4.6, "out"); },
  sole(p) { let d = ""; for (let i = -10; i < 11; i++) d += `M-34 ${i * 6} L34 ${i * 6 + 3} `; p.l(d, "rgba(120,70,20,.6)", 1.8); },
  jug(p) { for (const u of [0]) p.t(`M${u - 7} 82 C${u - 8} 94 ${u - 14} 104 ${u - 25} 111 M${u + 7} 80 C${u + 9} 93 ${u + 16} 104 ${u + 28} 109`, INK, 9, "out"); },
  // 縞。芯にそったぎざぎざの帯
  tail(p) {
    const P = [[-14, 92], [-52, 70], [-100, 66], [-138, 100], [-152, 152], [-130, 228]], at = (t) => { const u = t * 5, i = Math.min(4, u | 0), f = u - i, q = (k) => P[Math.max(0, Math.min(5, k))], c = (j) => { const [a, b, d, e] = [q(i - 1)[j], q(i)[j], q(i + 1)[j], q(i + 2)[j]]; return 0.5 * (2 * b + (d - a) * f + (2 * a - 5 * b + 4 * d - e) * f * f + (3 * b - a - 3 * d + e) * f ** 3); }; return [c(0), c(1)]; };
    const row = (t, z) => { const o = []; for (let i = 0; i <= 8; i++) { const k = t + (i % 2 ? z : -z), [x, y] = at(k), [u, v] = at(k + 0.01), [a, b] = at(k - 0.01), l = Math.hypot(u - a, v - b) || 1, w = (i / 8 - 0.5) * 116; o.push([x - ((v - b) / l) * w, -(y + ((u - a) / l) * w)]); } return o; };
    for (const [a, b] of [[0.2, 0.3], [0.42, 0.53], [0.64, 0.75], [0.85, 1]]) { const A = row(a, 0.016), B = row(b, b > 0.95 ? 0 : 0.016).reverse(); p.d("M" + [...A, ...B].map((q) => q.map((v) => v.toFixed(1)).join(" ")).join(" L") + "Z", DK); }
  },
};
// にやりと構える。徳利をさげ、葉を指にはさむ
export const stand = { chest: [-0.05, 0.04, 0], head: [0, -0.04, 0.04], lidA: [0, 0, 0, 0, 0, 0, 0.02], lidB: [0, 0, 0, 0, 0, 0, 0.02], armA: [-1.12, 1.04, -0.44], foreA: [-0.58, -0.5, 0.46], handA: [-0.66, -0.91, 0.97], armB: [-0.25, 0.66, -1.51], foreB: [0.09, 0.02, -0.3], handB: [0.29, 0.35, 1.82], jug: [-0.06, -0.13, 0.05], legA: [0, 0.3, 0.06], legB: [0, -0.3, -0.06] };
