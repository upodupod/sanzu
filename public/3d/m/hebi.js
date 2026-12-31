// 清姫の色と、立体に貼る絵
import { INK } from "../../paper.js";
import { eye } from "../../who/body.js";
const RE = "#f22d5e", DR = "#b81a44", BK = "#170b14", GO = "#ffcf2e", LIP = "#d3103c", SUJI = "rgba(196,104,128,.85)", BR = "#8a4a06", { PI, abs, cos, sin } = Math;
export const look = { skin: { c: "#fff1ec", s: [0.84, 0.66, 0.76], gloss: 0.12, wide: 0.03 }, snake: { c: "#fff2f1", s: [0.72, 0.6, 0.78], gloss: 0.3, wide: 0.03 }, hair: { c: "#2a1422", s: [0.5, 0.45, 0.62], hair: 1, gloss: 0.3, wide: 0.05 }, hair2: { c: "#4a1c36", s: [0.42, 0.4, 0.56], hair: 1, gloss: 0.2 }, gold: { c: GO, s: [0.72, 0.46, 0.26], gloss: 0.8, wide: 0.07 }, brown: "#8a5a08", red: { c: RE, s: [0.62, 0.3, 0.52] }, dark: { c: DR, s: [0.6, 0.34, 0.56] }, black: { c: "#1d0e19", s: [0.6, 0.5, 0.7], gloss: 0.2 }, white: { c: "#ffffff", s: [0.74, 0.66, 0.84] }, lip: { c: LIP, s: [0.6, 0.3, 0.4], gloss: 0.5, wide: 0.08 }, mouth: "#6a0620", bone: { c: "#fffaf0", s: [0.76, 0.66, 0.76], gloss: 0.4 }, fire: { c: "#ff2f5f", glow: 1 } };
const HISHI = "M-8.4 0 C-4 -3 -2 -5.4 0 -8 C2 -5.4 4 -3 8.4 0 C4 3 2 5.4 0 8 C-2 5.4 -4 3 -8.4 0Z", KATA = "M-5 -4.4 Q0 3.6 5 -4.4";
const hishi = (p, x, y, s = 1, r = 0) => p.at(x, y, r, () => { p.d(HISHI, RE); p.d("M-3.4 0 L0 -3.4 L3.4 0 L0 3.4Z", "#7a0c2c"); }, s), kata = (p, x, y, s = 1, r = 0) => p.at(x, y, r, () => p.t(KATA, SUJI, 2.2), s);
// とぐろの1段。W: 1周の長さ、y: 胴のまんなか、h: 胴の半分の高さ
const wa = (p, W, y, h, n) => { for (let i = 0; i < n; i++) { const x = -W / 2 + ((i + 0.5) / n) * W, s = h / 24; hishi(p, x, y - h * 0.2, s); kata(p, x + W / n / 2, y - h * 0.34, s); kata(p, x, y - h * 0.66, s * 0.9); kata(p, x + W / n / 2, y + h * 0.1, s); p.t(`M${x - 4} ${y + h * 0.86} Q${x + 3 * s} ${y + h * 0.62} ${x + 1} ${y + h * 0.34} M${x + W / n / 2 - 4} ${y + h * 0.86} Q${x + W / n / 2 + 3 * s} ${y + h * 0.62} ${x + W / n / 2 + 1} ${y + h * 0.4}`, SUJI, 2.8 * s, "both"); } };
// 炎の色。外は紅、中は橙、芯は黄
const hi = (p, W, H) => { for (const [c, k, n] of [["#ff9a2e", 0.74, 3], ["#fff3b0", 0.44, 3]]) { let d = `M${-W} 6 L${-W} ${-H * k * 0.6}`; const w = (W * 2) / n / 2; for (let i = 0; i < n * 2; i++) { const x = -W + i * w; d += ` Q${x + w * 0.2} ${-H * k * (i % 2 ? 0.62 : 0.5)} ${x + w * 0.5} ${-H * k * (i % 2 ? 1.2 : 0.9)} Q${x + w * 0.8} ${-H * k * 0.5} ${x + w} ${-H * k * 0.42}`; } p.d(d + ` L${W} 6Z`, c); } };
// 上から下へ色をうすくする。ky: 横へ行くほど下までかかる量
const usu = (p, c, [x, y, w, h], k0, ky = 0) => { const g = p.g; g.save(); g.fillStyle = p.dye ? p.dye(c) : c; for (let i = 0; i < 24; i++) { const u = i / 24; g.globalAlpha = Math.min(1, Math.max(0, 1 - (u - k0) / (1 - k0))) ** 1.2; g.beginPath(); const a = y + h * u, b = a + h / 24 + 0.4, d = ky * w * 0.4; g.moveTo(x, a - (i ? 0 : 40)); g.lineTo(x + w, a + d - (i ? 0 : 40)); g.lineTo(x + w, b + d); g.lineTo(x, b); g.fill(); } g.restore(); };
const uroko = (p, D, s, a = 0.95) => p.x(D, "uro", "#fff", s, { a });
export const paint = {
  coil1(p) { wa(p, 200 * PI, -25, 25, 26); }, coil2(p) { wa(p, 132 * PI, -57, 22, 18); },
  tail(p) { const P = [[-30, -26], [-70, -26], [-116, -25], [-160, -27], [-190, -42], [-204, -66], [-203, -96], [-190, -126], [-170, -150], [-150, -172], [-141, -192], [-140, -206]]; for (let i = 1; i < P.length - 1; i++) for (const u of [0, 0.5]) { const a = P[i], b = P[i + 1], x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u, r = Math.atan2(b[1] - a[1], b[0] - a[0]), s = 1.2 * (1 - 0.72 * ((i + u) / 11) ** 1.4); u ? (kata(p, x, y, s, r), kata(p, x + sin(r) * 12 * s, y - cos(r) * 12 * s, s, r)) : hishi(p, x, y, s, r); p.at(x, y, r, () => p.t("M-4 -20 Q4 -15 1 -8", SUJI, 3, "both"), s); } },
  fire(p) { hi(p, 13 * PI, 62); }, fire2(p) { hi(p, 13 * PI, 47); },
  trunk(p) { for (let y = -140; y < -44; y += 8) { p.t(`M-26 ${y - 5} Q0 ${y + 7} 26 ${y - 5}`, SUJI, 3.4, "both"); p.t(`M-22 ${y - 1} Q0 ${y + 10} 22 ${y - 1}`, "#fff", 1.8, "both"); } },
  face(p) {
    const F = "M-40 -310 H40 V-200 H-40Z"; p.d(F, "#fff1ec"); for (const s of [-1, 1]) { p.m(F, s * 21, -238, 12, "#ff7a9c", 0.42, "multiply", 0.7); p.m(F, s * 16, -262, 15, "#ff4a7c", 0.4, "multiply", 0.5); }
    for (const s of [-1, 1]) p.at(0, 0, 0, () => {
      p.d("M7 -259 C14 -266 26 -270 38 -272 C36 -262 34 -256 30 -250 C24 -262 14 -262 7 -259Z", "rgba(236,24,84,.86)"); p.d("M12 -246 C20 -243 28 -246 34 -254 C33 -245 29 -238 24 -236 C22 -241 18 -243 12 -246Z", "rgba(236,24,84,.8)");
      eye(p, { x: 15.5, y: -253, w: 21, h: 14.5, r: -0.2, iris: "#ffc21a", rim: "#8a3a04", slit: 1, size: 0.6, liner: RE, lid: 0.42, wing: 0.5 });
      p.t("M4.6 -265 C11 -272 20 -275.6 33 -275", BK, 4, "out"); p.t("M2.4 -262 L3.4 -257.5", "rgba(150,40,80,.6)", 1.3);
      for (const [x, y, k] of [[24.6, -240, 1], [20, -233.5, 0.8], [27.6, -247, 0.75], [27, -233, 0.7]]) p.at(x, y, 0, () => p.d("M0 -4 L4 2.6 L-4 2.6Z", "rgba(226,30,84,.9)"), k); p.d("M1.6 -237 q2.6 -1.6 4.6 .4 q-2.2 1.6 -4.6 -.4Z", "#a83a5a");
      p.t("M6 -226 C12 -226.4 18 -229 23.6 -235.6", "#6a0418", 1.9, "out");
    }, s, 1);
  },
  chinO(p) { p.t("M-29 -237 C-26 -221 -17 -207 0 -201.6 C17 -207 26 -221 29 -237", LIP, 3.4, "both"); p.t("M-28 -237 C-14 -230.6 14 -230.6 28 -237", LIP, 3, "both"); },
  horn(p) { for (const s of [-1, 1]) p.at(0, 0, 0, () => { p.t("M12 -294 C22 -296 32 -292 40 -286 M20 -306 C30 -306 40 -302 50 -296 M26 -317 C34 -316 46 -312 56 -308 M29 -328 C36 -327 46 -324 56 -320 M31 -339 C38 -338 46 -337 54 -334", BR, 3.8, "both"); p.m("M20 -374 H70 V-280 H20Z", 58, -362, 26, "#ff2a4a", 1, "source-over"); }, s, 1); },
  bell(p) { p.t("M-50 -4 H50 M-50 -9 H50 M-50 -24 H50", BR, 1.7, "flat"); for (let i = -4; i <= 4; i++) p.d(`M${i * 11} -21 L${i * 11 + 4} -12 L${i * 11 - 4} -12Z`, BR); },
  kosode(p) { p.t("M-34 -186 C-26 -178 -20 -168 -20 -158 M34 -186 C26 -178 20 -168 20 -158 M-37 -170 C-31 -166 -27 -162 -25 -157 M37 -170 C31 -166 27 -162 25 -157", INK, 2.6, "out"); },
  obi(p) { const D = "M-101 -160 H101 V-116 H-101Z"; p.x(D, "uro", "#6a1230", 14); p.t("M-101 -152.5 H101 M-101 -126 H101", GO, 3, "flat"); p.t("M-101 -139 H101", RE, 7, "flat"); p.t("M-101 -141.4 H101", "#ffb0c0", 1.4, "flat"); },
  suso(p) {
    const D = "M-252 -128 H252 V-44 H-252Z"; uroko(p, D, 15.7); p.m(D, 0, -260, 210, RE, 1, "source-over", 6); usu(p, RE, [-252, -128, 504, 80], 0.32);
    const H = (a) => 51 + 24 * abs((((a / PI) * 5 + 20.5) % 1) - 0.5) * 2; let d = ""; for (let i = -100; i <= 100; i++) { const a = (i / 100) * PI; d += `${d ? "L" : "M"}${(a * 80).toFixed(1)} ${(-H(a) - 1).toFixed(1)}`; } p.l(d, BK, 7); for (let i = -10; i < 10; i++) p.t(`M${(i + 0.5) * 25.13} -112 C${(i + 0.5) * 25.13 + 1} -96 ${(i + 0.5) * 25.13 - 1} -84 ${(i + 0.5) * 25.13} -${72 + (i & 1) * 6}`, INK, 3, "out");
  },
};
// 袖。横から貼る。x は後ろがプラス(たもと)、y は下がプラス
const sode = (c, dim) => (p) => { const D = "M-24 -206 H84 V-66 H-24Z"; uroko(p, D, 17, dim); usu(p, c, [-24, -206, 108, 130], 0.42, 0.5); p.l("M-24 -105 L84 -66", "#170b14", 40); p.l("M-24 -119 L84 -80", GO, 15); p.l("M-24 -129 L84 -90", "#170b14", 3.4); p.t("M-4 -176 C6 -160 14 -140 16 -122 M8 -170 C22 -152 34 -132 40 -112 M20 -150 C36 -138 52 -120 60 -104", INK, 3.4, "out"); };
paint.sodeA = sode(RE, 0.95); paint.sodeB = sode(DR, 0.6);
// いつもの立ち姿。口は閉じている(maw が開いた口)
export const stand = { maw: [0, 0, 0, 0, 0, 0, 0], chest: [0.02, 0.06, 0.02], head: [0.04, 0.02, 0.05], armA: [-0.35, 0.2, 0.42], foreA: [-1.25, 0.95, 0], handA: [-0.1, 1.5, 0], armB: [0.3, 1.0, 0], foreB: [-0.25, 0, 0], handB: [-0.2, -0.6, 0] };
