// 骸武者の色と、立体に貼る絵
import { INK, disc } from "../../paper.js";
import { hue } from "../base.js";
const LC = "#3789c4", CY = "#5fc9ff", RD = "#e8122f", GO = "#ffcf2e", HOLE = "#120a18";
// 大きな面(毛、髪、骨)の色。色違いの時は2Dと同じように、白と黒の面も染める
export const look = { bone: { get c() { return hue("#f6f1e2", true); }, s: [0.68, 0.64, 0.82], gloss: 0.12 }, tooth: { c: "#fffaf0", s: [0.72, 0.68, 0.84], gloss: 0.3 }, hole: { c: "#120a18", s: [0.8, 0.8, 0.8] }, navy: { c: "#173a5a", s: [0.46, 0.42, 0.56], gloss: 0.35, wide: 0.06 }, navyD: { c: "#122a42", s: [0.46, 0.42, 0.56], gloss: 0.45, wide: 0.06 }, cape: { c: "#15324e", s: [0.44, 0.4, 0.56] }, wine: { c: "#4a1224", s: [0.5, 0.4, 0.55] }, red: { c: "#e8122f", s: [0.54, 0.24, 0.42], gloss: 0.15 }, tate: { c: "#a30c22", s: [0.52, 0.3, 0.46], gloss: 0.3 }, gold: { c: "#ffc51f", s: [0.68, 0.4, 0.24], gloss: 0.85, wide: 0.07 }, blade: { c: "#dff0ff", s: [0.56, 0.7, 0.9], gloss: 1, wide: 0.1 }, mune: { c: "#4f86b8", s: [0.5, 0.5, 0.66], gloss: 0.6 }, fire: { c: "#1c7dff", glow: 1 }, fire2: { c: "#6fe6ff", glow: 1 }, fire3: { c: "#ffffff", glow: 1 } };
// 小札の縅。y0 から下へ h ずつ rows 段。g: 糸の間。最後の段は赤、下に金のふち
const lace = (p, r, y0, h, rows, { g = 9.4, last = RD, gold = 1 } = {}) => { const n = Math.round(r.c / g), w = r.c / n; for (let k = 0; k < rows; k++) { let a = "", b = ""; for (let i = 0; i < n; i++) { const x = -r.c / 2 + (i + 0.5) * w; a += `M${x} ${y0 + k * h + 1.8} V${y0 + k * h + h * 0.7}`; b += `M${x + w / 2} ${y0 + k * h + h * 0.74} V${y0 + k * h + h}`; } p.t(a, k === rows - 1 ? last : LC, w * 0.5, "flat"); p.t(b, "rgba(4,10,20,.7)", 1.3, "flat"); if (k < rows - 1) p.t(`M${-r.c / 2} ${y0 + k * h + h - 0.4} H${r.c / 2}`, "rgba(150,200,240,.45)", 1.2, "flat"); else if (gold) p.t(`M${-r.c / 2} ${y0 + k * h + h - 0.2} H${r.c / 2}`, GO, 3.4, "flat"); } };
const shima = (p, r, y0, y1, n) => { let d = ""; for (let i = 0; i < n; i++) d += `M${-r.c / 2 + ((i + 0.5) * r.c) / n} ${y0} V${y1}`; p.t(d, CY, 3, "flat"); };
export const paint = {
  face(p) {
    for (const s of [-1, 1]) p.at(0, 0, 0, () => { p.d("M4 -244 C2 -250 8 -257 18 -264 C26 -270 34 -274 38 -271 C40 -262 36 -252 28 -247 C20 -242 8 -240 4 -244Z", HOLE); p.d(disc(18, -254, 7), "#1c7dff"); p.d(disc(18, -254, 4), "#9ff0ff"); p.d("M0.4 -247 C4 -245 8 -236 7.4 -230 C5 -228 2 -229 0.4 -233Z", HOLE); p.t("M38 -250 C33 -246 30 -243 27 -239 M12 -292 L15 -284 L10 -280 M30 -238 L24 -233", "rgba(74,70,96,.75)", 1.7, "out"); p.t("M4 -231 V-226 M11 -232 V-227 M17.6 -233 V-229", "#8d93a6", 1.5); }, s, 1);
  },
  bowl(p, r) { p.t("M-34 -286 C-30 -302 -20 -314 -10 -320", "rgba(170,220,255,.6)", 3, "both"); },
  fuki(p) { for (const s of [-1, 1]) p.at(0, 0, 0, () => { const D = "M52 -263 C57 -270 59 -278 59 -290 C59 -297 62 -302 68 -301 C81 -299 89 -290 89 -277 C88 -266 79 -259 67 -259 C60 -259 55 -260 52 -263Z"; p.d(D, "#173a5a"); p.x(D, "asa", CY, 13, { a: 0.7, w: 1.4 }); p.t(D, INK, 1.8, "flat"); }, s, 1); },
  date(p) { for (let i = 0; i < 3; i++) p.at(0, -294, i * 2.094, () => p.d("M0 -1 C-4 -1 -6 -5 -3 -8 C1 -10 6 -7 6 -1 C5 -4 3 -4 2 -3 C2 -2 1 -1 0 -1Z", GO), 1.05, 1.05); p.t("M-12.4 -304.6 H12.4 L8.6 -287 L0 -278 L-8.6 -287Z", GO, 1.6, "flat"); },
  shikoro(p, r) { lace(p, r, -268, 15, 4, { g: 9 }); },
  dou(p, r) { const D = `M${-r.c / 2} -212 H${r.c / 2} V-160 H${-r.c / 2}Z`; p.x(D, "kik", CY, 18, { a: 0.55, w: 1.8 }); },
  munadan(p, r) { lace(p, r, -164, 14.5, 3, { last: LC, gold: 0 }); },
  kusa(p, r) { lace(p, r, -113, 14, 4, { g: 9.6 }); },
  suneA(p, r) { shima(p, r, -52, -20, 11); }, suneB(p, r) { shima(p, r, -52, -20, 11); },
  koteA(p, r) { shima(p, r, -143, -115, 8); }, koteB(p, r) { shima(p, r, -143, -115, 8); },
  sodeA(p, r) { lace(p, r, -198, 12.4, 5, { g: 8.4 }); }, sodeB(p, r) { lace(p, r, -198, 12.4, 5, { g: 8.4 }); },
  cape(p, r) { const w = r.c / 2; p.t(`M${-w} -26 H${w}`, GO, 4, "flat"); p.t(`M${-w} -34 H${w}`, RD, 3, "flat"); for (const s of [-1, 1]) p.at(s * w, -112, 0, () => { p.d(disc(0, 0, 33), GO); p.d(disc(0, 0, 29.6), RD); for (let i = 0; i < 3; i++) p.at(0, 0, i * 2.094, () => p.d("M0 -1 C-4 -1 -6 -5 -3 -8 C1 -10 6 -7 6 -1 C5 -4 3 -4 2 -3 C2 -2 1 -1 0 -1Z", GO), 2.5, 2.5); }); },
  tsuka(p) { for (let i = -2; i < 3; i++) p.f(`M${i * 8 - 3.4} 0 L${i * 8} -3.6 L${i * 8 + 3.4} 0 L${i * 8} 3.6Z`, GO, 1.2); },
  tate(p) { p.x("M-42 -62 H42 V62 H-42Z", "uro", "#ff5a5a", 15, { a: 0.5, w: 1.6 }); },
  mini(p) { for (const s of [-1, 1]) p.at(0, 0, 0, () => { p.d("M3 -3 C5 -10 14 -19 24 -20 C25 -10 20 -2 12 -1 C8 0 4 0 3 -3Z", HOLE); p.d("M8 -6 C12 -12 17 -15 21 -15.4 C19 -10 15 -5 8 -6Z", "#1c7dff"); p.d("M10 -7.4 C13 -11.6 16 -13.4 18.6 -13.8 C17 -10 14 -7 10 -7.4Z", "#bff4ff"); p.d("M0.4 -3 C2 -2 5 3 4.4 6 C3 7 1 6 0.4 4Z", HOLE); }, s, 1); },
};
// いつもの立ち姿。刀を右下から上へ、盾は左に低く
export const stand = { chest: [0, 0, 0], head: [0.04, 0.06, 0], armA: [-0.35, 0, 0.5], foreA: [-0.55, 0, 0.1], handA: [0, 0, 0], katana: [-0.35, 1.15, 0], sodeA: [0.25, 0, -0.1], armB: [-0.15, 0, -0.3], foreB: [-0.25, 0, 0.15], tate: [0.38, 0.09, 0.24], sodeB: [0.1, 0, 0.12], legA: [0, 0.3, 0.12], legB: [0, -0.3, -0.12] };
