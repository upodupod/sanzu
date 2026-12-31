// 大天狗の色と、立体に貼る絵
import { INK } from "../../paper.js";
import { eye } from "../../who/body.js";
const RE = "#e8233a", GO = "#ffcf2e", GS = [0.76, 0.5, 0.3], WS = [0.7, 0.66, 0.86], PS = [0.5, 0.46, 0.62];
export const look = {
  skin: { c: "#ee2c40", s: [0.56, 0.2, 0.42], gloss: 0.4, wide: 0.03 }, skinD: { c: "#c8172f", s: [0.52, 0.24, 0.44], gloss: 0.25 }, red2: "#8a0a20", shine: "#ff9a92", dark: "#5a0618", mouth: "#4a0412", bone: { c: "#fff6e2", s: [0.74, 0.62, 0.66], gloss: 0.4 }, fur: { c: "#ffffff", s: WS, hair: 1 }, white: { c: "#ffffff", s: WS }, robe: { c: "#46386a", s: PS }, red: { c: RE, s: [0.56, 0.24, 0.42] }, gold: { c: "#ffc926", s: GS, gloss: 0.8, wide: 0.07 }, goldl: { c: "#ffe9a0", s: GS, gloss: 0.6 }, black: { c: "#1f1830", s: PS, gloss: 0.5 }, hakama: { c: "#3f3458", s: PS }, wood: { c: "#a55a22", s: [0.62, 0.48, 0.5] }, nail: { c: "#2a0a14", gloss: 0.6 },
  feather: { c: "#2e2542", s: PS, hair: 1 }, featherP: { c: "#4c3f70", s: PS, hair: 1 }, featherD: { c: "#241d36", s: PS }, featherK: { c: "#2a2240", s: PS },
};
const ball = (p, s) => { p.d("M-40 -40 H40 V40 H-40Z", "#5a0618"); eye(p, { x: 0, y: 0.5, w: 30, h: 19, f: -s, r: -0.36 * s, iris: "#ffd21f", rim: "#8a3a00", white: "#fff6e2", slit: 0, size: 0.54, open: 0.82, lid: 0.5, crease: 0, dx: -s * 2 }); };
export const paint = {
  eyeA: (p) => ball(p, 1), eyeB: (p) => ball(p, -1),
  face(p) { for (const s of [-1, 1]) p.at(0, 0, 0, () => { p.d("M20.5 -254 C22 -268 35 -272 44 -262 C46 -248 38 -241 28 -241 C23 -242 20 -246 20.5 -254Z", "#5a0618"); p.t("M22 -238 C30 -234 38 -236 43 -243 M33 -226 C38 -220 39 -214 37 -206", "#8a0a20", 2.8, "out"); p.t("M18 -283 C24 -287 32 -286 36 -281 M20 -291 C25 -294 30 -293 34 -289", "#8a0a20", 2.4); p.d("M24 -230 a8 6 0 1 0 14 0 a8 6 0 1 0 -14 0", "rgba(255,140,110,.5)"); }, s, 1); },
  sleeve(p) { p.d("M-140 -128 H140 V-104 H-140Z", "#ffe6e8"); p.x("M-140 -127 H140 V-108 H-140Z", "seig", RE, 11, { a: 0.8, w: 1.6 }); p.t("M-140 -128 H140", "#b0122a", 2.2, "flat"); p.t("M-30 -154 C-24 -142 -22 -134 -26 -129 M18 -152 C10 -142 8 -136 10 -129 M60 -146 C54 -138 52 -134 54 -129 M-70 -148 C-66 -140 -66 -134 -68 -129", "#8f86a4", 2.8, "out"); },
  hakama(p) { for (let i = -5; i < 6; i++) p.t(`M${i * 20} -122 C${i * 20 + 3} -100 ${i * 20 - 3} -76 ${i * 20} -50`, i & 1 ? "#9a88cc" : "#77689e", 3, "flat"); },
  fan(p) { p.d("M-150 40 H150 V-160 H-150Z", "#2a2240"); for (let k = -4; k <= 4; k++) { const a = (k * 2.6) / 9, w = 0.144, P = (a, r) => `${Math.sin(a) * r} ${-20 - Math.cos(a) * r}`, r = 72; p.d(`M${P(a - w, r + 6)} L${P(a - w * 0.4, r - 4)} L${P(a, r + 5)} L${P(a + w * 0.4, r - 5)} L${P(a + w, r + 6)} L${P(a + w, 150)} L${P(a - w, 150)}Z`, k & 1 ? "#ffffff" : RE); p.t(`M${P(a, 16)} L${P(a, 108)}`, k & 1 ? "#8a7ab8" : "#6a5a92", 2, "out"); } },
};
// 堂々とした立ち姿。錫杖をつき、羽団扇を胸の横に立てる
export const stand = { chest: [-0.04, 0.05, 0], head: [0.03, -0.05, 0], armA: [0.11, -0.4, 0.52], foreA: [-0.02, -0.03, 0.13], handA: [-0.43, 1.78, -1.47], armB: [0.33, 0.36, -0.47], foreB: [-0.02, 0.03, -0.13], handB: [-0.83, -1.99, 1.71], wingA: [0, 0.05, 0.3], wingB: [0, -0.05, -0.3], legA: [0, 0.35, 0.14], legB: [0, -0.35, -0.14] };
