// 鞍馬の色と、立体に貼る絵
import { INK } from "../../paper.js";
import { eye } from "../../who/body.js";
const TE = "#19c79a", TD = "#12a07c", MI = "#5dffd0", OR = "#ff8a1f";
const NS = [0.5, 0.52, 0.66], GS = [0.76, 0.5, 0.3];
export const look = {
  navy: { c: "#164054", s: NS, gloss: 0.18 }, skin: { c: "#205c74", s: NS, gloss: 0.25 }, dark: "#081820", fur: { c: "#ffffff", s: [0.7, 0.7, 0.86], hair: 1 }, cloth: { c: "#ffffff", s: [0.72, 0.74, 0.88] }, white: { c: "#ffffff", s: [0.72, 0.74, 0.88] }, beak: { c: "#ffcf2e", s: [0.86, 0.56, 0.24], gloss: 0.7, wide: 0.05 }, beaklow: { c: "#f0a81c", s: [0.74, 0.48, 0.3], gloss: 0.4 }, mouth: "#6a0816", tongue: { c: "#ff5a6a", s: [0.7, 0.4, 0.5], gloss: 0.4 },
  teal: { c: TE, s: [0.5, 0.6, 0.66] }, orange: { c: OR, s: [0.78, 0.5, 0.36] }, black: { c: "#161e2e", s: [0.6, 0.6, 0.7], gloss: 0.4 }, gold: { c: "#ffc926", s: GS, gloss: 0.8, wide: 0.07 }, goldl: { c: "#ffe9a0", s: GS, gloss: 0.6 }, kesa: { c: "#ffc02a", s: [0.78, 0.5, 0.32] }, obi: { c: "#152639", s: [0.6, 0.6, 0.7], gloss: 0.2 }, hakama: { c: "#135560", s: [0.5, 0.54, 0.66] }, wood: { c: "#a55a22", s: [0.62, 0.48, 0.5] },
  feather: { c: "#1b4a60", s: [0.42, 0.44, 0.58], hair: 1 }, featherT: { c: "#1cbb92", s: [0.44, 0.54, 0.6], hair: 1 }, featherD: { c: "#12303f", s: NS },
};
const ball = (p, s) => { p.d("M-40 -40 H40 V40 H-40Z", "#081820"); eye(p, { x: -s * 1, y: 0, w: 31, h: 19, f: -s, r: -0.36 * s, iris: MI, rim: "#0a5a4a", white: "#e9fff8", size: 0.62, open: 0.78, lid: 0.5, crease: 0, dx: -s * 2 }); };
const tri = (p, x0, x1, y0, h, w, c) => { for (let r = 0; r < 2; r++) for (let x = x0 - w; x < x1 + w; x += w) p.d(`M${x + (r * w) / 2} ${y0 + r * h} l${w / 2} ${h} h${-w}Z`, c); };
export const paint = {
  eyeA: (p) => ball(p, 1), eyeB: (p) => ball(p, -1),
  // 横から見た絵。右が後ろ(x = -z)
  beak(p) { p.d("M20 -219 C-16 -232 -50 -236 -80 -223 L-86 -190 L20 -190Z", "rgba(214,104,12,.5)"); p.d("M-39 -248 C-43 -252 -50 -251 -53 -246 C-49 -244 -43 -244 -39 -248Z", INK); p.t("M-24 -258 C-40 -262 -58 -260 -74 -250", "#fff6c0", 4); },
  torso(p) { p.t("M-44 -168 C-40 -150 -42 -134 -46 -120 M44 -168 C40 -150 42 -134 46 -120 M-30 -140 C-28 -130 -30 -122 -34 -116 M30 -140 C28 -130 30 -122 34 -116 M-70 -180 C-62 -166 -60 -150 -64 -134 M70 -180 C62 -166 60 -150 64 -134 M-110 -170 C-104 -150 -108 -136 -104 -122 M110 -170 C104 -150 108 -136 104 -122", "#8aa2b0", 2.6, "out"); },
  sleeve(p) { p.d("M-140 -126 H140 V-104 H-140Z", "#d8fff2"); tri(p, -110, 110, -125, 9, 12, "#2fb893"); p.t("M-140 -126 H140", TD, 2, "flat"); p.t("M-30 -154 C-24 -142 -22 -134 -26 -128 M18 -152 C10 -142 8 -136 10 -128 M60 -146 C54 -138 52 -134 54 -128 M-70 -148 C-66 -140 -66 -134 -68 -128", "#8aa2b0", 2.6, "out"); },
  hakama(p) { for (let i = -5; i < 6; i++) p.t(`M${i * 20} -122 C${i * 20 + 3} -100 ${i * 20 - 3} -76 ${i * 20} -50`, i & 1 ? TE : TD, 3.4, "flat"); },
  kyahan(p) { for (let i = -3; i < 4; i++) { p.t(`M${i * 24} -62 L${i * 24 + 24} -44 M${i * 24 + 24} -62 L${i * 24} -44`, TE, 3.6, "flat"); } p.d("M-60 -34 H60 V-26 H-60Z", "rgba(255,138,31,.8)"); },
  fan(p) { p.d("M-150 40 H150 V-150 H-150Z", "#ffffff"); let d = "", n = 27; for (let i = 0; i <= n; i++) { const a = -1.62 + (i / n) * 3.24, r = i % 3 ? 78 : 66; d += `${i ? "L" : "M"}${Math.sin(a) * r} ${-14 - Math.cos(a) * r}`; } p.d(d + "L0 20Z", TE); for (let k = -4; k <= 4; k++) { const a = (k * 2.6) / 9; p.t(`M${Math.sin(a) * 16} ${-18 - Math.cos(a) * 16} L${Math.sin(a) * 100} ${-20 - Math.cos(a) * 100}`, "#0a4a40", 2, "out"); } },
};
// いつもの立ち姿。錫杖をつき、羽団扇を立てる
export const stand = { chest: [0.02, 0.06, 0], head: [0.04, -0.06, 0], armA: [0, 0.3, 0.72], foreA: [-1.3, 0.8, 0], fan: [0.77, 0.66, -1.2], armB: [0, -0.2, -0.52], foreB: [-1.4, -0.5, 0], staff: [0.05, 0, 0.1], wingA: [0, 0.1, 0.22], wingB: [0, -0.1, -0.22], legA: [0, 0.3, 0.1], legB: [0, -0.3, -0.1] };
