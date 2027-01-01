// 道連れの地図の地の絵。層ごとに 宵の横丁(夜の町)、三途の川(霧の岸)、閻魔の庁(針の山と門)
// マスと線の後ろは静かな一色に近い地。絵は左右の空いている所、いちばん下の入口、主のまわりだけに置く。道に見える物は描かない
// 描くのは最初の1回だけ。2回目からは同じ絵の使い回し。灯り、霧、火の粉だけ alive が軽く動かす
import { eco } from "../leaders.js";
import { INK, Pen, disc, fire } from "../paper.js";
import { Kit, seeded } from "./kit.js";
import { give, shed } from "../spare.js";
const { sin, cos, PI, max, min, floor } = Math, n1 = (v) => v.toFixed(1), seq = (n) => Array.from({ length: n }, (_, i) => i);
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches, mk = (w, h) => Object.assign(document.createElement("canvas"), { width: max(1, Math.ceil(w)), height: max(1, Math.ceil(h)) });
const box = (x, y, w, h) => `M${n1(x)} ${n1(y)}h${n1(w)}v${n1(h)}h${n1(-w)}Z`;
// 面を上から下へぼかして塗る。C: 色の並び
const wash = (g, x, y, w, h, C) => { const q = g.createLinearGradient(0, y, 0, y + h); C.forEach((c, i) => (Array.isArray(c) ? q.addColorStop(c[0], c[1]) : q.addColorStop(i / (C.length - 1), c))); g.fillStyle = q; g.fillRect(x, y, w, h); };
const word = (g, s, x, y, px, c, o = 0, oc = INK) => { g.font = `${px}px Fude,Goth,serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; if (o) { g.lineWidth = o; g.strokeStyle = oc; g.strokeText(s, x, y); } g.fillStyle = c; g.fillText(s, x, y); };

/* ---- 置く物。足もとのまんなかが (0,0)。A へ灯りの場所を返す ---- */
// 町家。w: はば、h: 壁の高さ
const ie = (k, r, w, h, lit) => {
  const a = w / 2, col = ["#3a2742", "#33243f", "#412a3e"][floor(r() * 3)], two = h > 62; k.s(box(-a, -h, w, h), col, { lw: 2.6, sh: 6, grad: 0.4 });
  const win = (x, y, u, v, on) => { k.f(box(x, y, u, v), on ? "#f2a33a" : "#1a1020", 2.2); if (on) k.d(box(x + 1, y + v * 0.45, u - 2, v * 0.55 - 1), "#ffd27a"); for (let i = 1; i < 3; i++) k.l(`M${n1(x + (u * i) / 3)} ${n1(y)}v${n1(v)}`, "#2a1420", 1.6); k.l(`M${n1(x)} ${n1(y + v / 2)}h${n1(u)}`, "#2a1420", 1.4); };
  const n = max(1, floor(w / 30)), u = (w - 10) / n; if (two) for (let i = 0; i < n; i++) win(-a + 7 + i * u, -h + 12, u - 6, 17, r() > 0.45);
  const y0 = two ? -h + 42 : -h + 16; for (let i = 0; i < n; i++) win(-a + 7 + i * u, y0 + 6, u - 6, -y0 - 10, i === lit || r() > 0.55); if (two) k.s(`M${n1(-a - 7)} ${n1(y0)}L${n1(-a + 2)} ${n1(y0 - 9)}H${n1(a - 2)}L${n1(a + 7)} ${n1(y0)}Z`, "#4a3a5c", { lw: 2.4, sh: 3 });
  k.roof(-a, a, -h, 20 + w * 0.09, { col: "#4d4268", edge: "#8a76b0", over: 9, lw: 2.6 });
};
// 竿に下がる提灯。m: 数、s: 字
const sao = (k, r, m, A, S = "宵祭夜市") => { const h = 34 + m * 31; k.l(`M0 2V${-h}`, INK, 6); k.l(`M0 2V${-h}`, "#8a5a3a", 3); k.l(`M-13 ${-h + 4}H13`, INK, 5); k.l(`M-13 ${-h + 4}H13`, "#a8703f", 2.4); for (let i = 0; i < m; i++) { const y = -h + 10 + i * 31, c = (i + m) % 2 ? "#ff7a2a" : "#e8203a"; k.at(0, y, 0, () => k.lamp(10.500, { col: c, s: S[(i + m) % 4], long: 1.1 })); A.li.push([...k.to(0, y + 18), 34, 0]); } };
const taru = (k) => { for (const [x, y, s] of [[-13, 0, 1], [13, 0, 1], [0, -25, 1]]) k.at(x, y, 0, () => { k.s("M-11 0C-15 -8 -15 -17 -11 -25H11C15 -17 15 -8 11 0Z", "#8a5a34", { lw: 2.4, sh: 4 }); for (const v of [-6, -19]) k.l(`M-13 ${v}H13`, "#3a2418", 2.6); k.f(disc(0, -12.500, 6.500), "#f2e2c0", 1.8); word(k.g, "酒", 0, -12, 9, "#b01a2c"); }, s); };
const jizo = (k, r) => { k.s("M-13 0 C-16 -18 -12 -30 0 -30 C12 -30 16 -18 13 0Z", "#6c7a92", { lw: 2.8, sh: 5 }); k.s(disc(0, -38, 11.500), "#8492a8", { lw: 2.8, sh: 4 }); k.s("M-13 -29 C-6 -24 6 -24 13 -29 L10 -13 C4 -9 -4 -9 -10 -13Z", "#c8203a", { lw: 2.4, sh: 3 }); k.t("M-6.500 -38 q2.600 2.600 5 0 M2 -38 q2.600 2.600 5 0 M-2 -33 q2 1.500 4 0", INK, 1.8); k.s("M-17 0 H17 V6 H-17Z", "#4a566c", { lw: 2.6, sh: 2 }); k.l("M20 4 L23 -30", INK, 3.2); k.l("M20 4 L23 -30", "#a88a6a", 1.4); k.at(23, -32, r() * 2, () => { for (let i = 0; i < 4; i++) k.at(0, 0, i * 1.571, () => k.f("M0 0 L0 -12 L8 -7Z", i % 2 ? "#7ac8ff" : "#ff4a5e", 1.8)); }); };
// 積み石
const tsumi = (k, r, n = 6) => { let y = 2, x = 0; for (let i = 0; i < n; i++) { const w = 21 - i * (17 / n) + r() * 3, h = 6.500 - i * 0.5; k.s(disc(x, y - h * 0.6, w, h), ["#61728c", "#526078", "#74849c"][i % 3], { lw: 2.6, sh: 4, hi: 2 }); y -= h * 1.62; x += (r() - 0.5) * 5; } };
// 葦
const ashi = (k, r, w = 40, c = "#2f6a7c") => { const n = max(5, floor(w / 5)); for (let i = 0; i < n; i++) { const x = (i / (n - 1) - 0.5) * w, h = 30 + r() * 38, b = (r() - 0.35) * 22; k.t(`M${n1(x)} 3 Q${n1(x + b * 0.2)} ${n1(-h * 0.6)} ${n1(x + b)} ${n1(-h)}`, i % 3 ? c : "#1d4a5e", 3.4, "out"); if (i % 2) { k.t(`M${n1(x + b)} ${n1(-h - 7)}L${n1(x + b - 1)} ${n1(-h + 6)}`, "#a8c8c8", 4.4, "both"); } } };
const haka = (k, r) => { k.sotoba(-17, 0, 62, -0.1, "#5c6478"); k.sotoba(15, 0, 54, 0.12, "#525a70"); k.tomb(0, 0, 46, { a: (r() - 0.5) * 0.16, col: "#56647e", word: 0 }); };
const kareki = (k, r) => k.tree(0, 2, 84, { seed: 2 + floor(r() * 8), col: "#1c2c40", hi: "#557a94", lw: 2.2 });
// 針の山の峰
const hari = (k, r, w = 60, h = 92) => { const n = max(3, floor(w / 15)); for (const b of [1, 0]) for (let i = 0; i < n + b; i++) { const x = ((i + 0.5 - b * 0.5) / n - 0.5) * w, H = h * (b ? 1 : 0.68) * (0.62 + 0.38 * sin(((i + 0.5) / (n + b)) * PI)) * (0.85 + r() * 0.3), a = 7 + r() * 4; k.s(`M${n1(x - a)} 3L${n1(x - a * 0.3)} ${n1(-H * 0.55)}L${n1(x + (r() - 0.5) * 3)} ${n1(-H)}L${n1(x + a * 0.42)} ${n1(-H * 0.5)}L${n1(x + a)} 3Z`, b ? "#5a2030" : ["#7c3040", "#6c2838"][i % 2], { lw: 2.5, sh: 5, hi: 2.4, light: 0.6 }); } };
// 篝火。鉄の籠
const kagari = (k, r, A, s = 1) => k.at(0, 0, 0, () => { k.l("M-13 2L0 -26L13 2M0 -26V2", INK, 6.5); k.l("M-13 2L0 -26L13 2M0 -26V2", "#6a5560", 2.8); k.s("M-16 -44L-11 -24H11L16 -44Z", "#40303c", { lw: 2.8, sh: 3 }); k.l("M-9 -43L-6 -25M0 -43V-25M9 -43L6 -25M-14 -35H14", "#8a6a74", 2); A.fi.push([...k.to(0, -42), 15 * s]); A.li.push([...k.to(0, -52), 58 * s, 1]); }, s);
const dokuro = (k) => { for (const [x, y, s, a] of [[-15, 0, 0.9, -0.15], [14, 0, 0.94, 0.14], [0, -17, 1, 0.05]]) k.at(x, y, a, () => { k.s("M-13 -14C-13 -27 13 -27 13 -14C13 -8 9 -8 8 -5V1H-8V-5C-9 -8 -13 -8 -13 -14Z", "#c4a89c", { lw: 2.6, sh: 5 }); k.d(disc(-5, -12, 3.6, 4) + disc(5, -12, 3.6, 4) + "M-1.500 -7L1.500 -7L0 -10Z", INK); k.l("M-3.500 -3V1M0 -3V1M3.500 -3V1", INK, 1.6); }, s); };
// 罪をはかる天秤
const hakari = (k, t = 0.12, s = 1) => k.at(0, 0, 0, () => { k.s("M-16 2H16L11 -6H-11Z", "#8a5a1a", { lw: 2.6, sh: 3 }); k.s("M-3.500 -5H3.500L2.500 -66H-2.500Z", "#c8861a", { lw: 2.6, sh: 2 }); k.at(0, -64, t, () => { k.s("M-38 -2.500Q0 -8 38 -2.500V2.500Q0 -2 -38 2.500Z", "#e0a02a", { lw: 2.6, sh: 2 }); }); k.s(disc(0, -67, 5.5), "#ffd24a", { lw: 2.4, sh: 2 }); for (const f of [-1, 1]) { const x = f * 37 * cos(t), y = -64 + f * 37 * sin(t); k.l(`M${n1(x)} ${n1(y)}L${n1(x - 11)} ${n1(y + 27)}M${n1(x)} ${n1(y)}L${n1(x + 11)} ${n1(y + 27)}`, "#8a6a3a", 1.5); if (f > 0) k.s(`M${n1(x - 7)} ${n1(y + 27)}V${n1(y + 15)}H${n1(x + 7)}V${n1(y + 27)}Z`, "#3a3040", { lw: 2.2, sh: 3 }); else k.s(disc(x, y + 20, 6.5), "#ff4a5e", { lw: 2.2, sh: 3 }); k.s(`M${n1(x - 14)} ${n1(y + 26)}H${n1(x + 14)}Q${n1(x)} ${n1(y + 40)} ${n1(x - 14)} ${n1(y + 26)}Z`, "#c8861a", { lw: 2.4, sh: 3 }); } }, s);
// 渡し舟
const fune = (k) => { k.s("M-62 -17C-54 -2 -40 4 -18 5H26C44 4 56 -6 66 -24L58 -23C50 -14 42 -12 28 -12H-30C-44 -12 -52 -14 -62 -17Z", "#4c4252", { lw: 3, sh: 6, hi: 2.4 }); k.t("M-50 -8C-30 -3 20 -3 50 -14", "rgba(190,220,240,.35)", 2, "both"); k.l("M-22 10L-2 -74", INK, 5); k.l("M-22 10L-2 -74", "#a08a72", 2.2); k.s("M-22 -12C-26 -32 -20 -44 -9 -45C3 -44 7 -30 6 -12Z", "#2c3a52", { lw: 2.8, sh: 5 }); k.s("M-29 -43Q-9 -66 12 -43Q-9 -36 -29 -43Z", "#b89a62", { lw: 2.8, sh: 4 }); k.d(disc(-11, -40, 1.5) + disc(-5, -40, 1.5), "#9ff0ff"); k.l("M44 -18V-44", INK, 4); k.l("M44 -18V-44", "#8a7a6a", 1.8); };

// 主の後ろの月や日。まだらと、ふちの明かり
const tsuki = (k, x, y, r, c, d) => { const q = seeded(5), m = disc(x, y, r); k.soft(x, y, r * 1.9, c, 0.42); k.d(m, c); k.in(m, () => { for (let i = 0; i < 8; i++) k.soft(x + (q() - 0.5) * r * 1.5, y + (q() - 0.5) * r * 1.5, r * (0.2 + q() * 0.3), d, 0.5); k.soft(x, y + r * 0.9, r * 1.1, d, 0.6); }); };
// すやり霞。端の丸い段を重ねた雲。置いた物の足もとを包む
const kasumi = (k, r, x, y, w, f, c, li) => { const { g } = k, B = seq(3).map((i) => { const l = w * (0.62 + r() * 0.5) * (i === 1 ? 1.18 : 0.9); return [f < 0 ? x - 30 : x + 30 - l, y + (i - 1) * 9.5, l]; }), go = (d) => { g.beginPath(); for (const [u, v, l] of B) g.roundRect(u - d, v - 5 - d, l + d * 2, 10 + d * 2, 5 + d); }; go(1.3); g.fillStyle = li; g.fill(); go(0); g.fillStyle = c; g.fill(); };

/* ---- 層ごとの絵 ---- */
const mon = (k, x, y, w, h, col = "#8a1a28") => { k.s(box(x - w / 2, y - h, w, h), col, { lw: 3, sh: w * 0.28, hi: 2.4 }); k.s(box(x - w / 2 - 5, y - 13, w + 10, 14), "#3c2430", { lw: 2.8, sh: 3 }); for (const v of [0.34, 0.66]) k.s(box(x - w / 2 - 2, y - h * v, w + 4, 6), "#d69a2c", { lw: 2, sh: 1 }); };
const SORA = [
  { // 宵の横丁
    field: ["#2a1b40", "#22173a", "#1b1330", "#160f28"], pat: ["asa", "#a78ae0", 30, 0.055], fog: "#ff9a5a", cloud: ["#2c1f48", "#5a4684"], put: [[92, 74, (k, r, w) => ie(k, r, w, 56 + r() * 26, 0)], [96, 30, (k, r, w, A) => sao(k, r, 2, A)], [92, 84, (k, r, w) => ie(k, r, w, 70, 1)], [56, 54, (k) => taru(k)], [66, 34, (k, r, w, A) => { k.toro(0, 0, 60, { col: "#6e6484" }); A.li.push([...k.to(0, -36), 34, 0]); }]],
    top(k, o, r, A) { const { W, M, by, cx } = o, y = by + 92; wash(k.g, -M, 0, W + M * 2, y, ["#120c2c", "#2a1a52", "#6a2f62", "#c85a4a"]); for (let i = 0; i < 46; i++) { k.g.globalAlpha = 0.3 + r() * 0.6; k.d(disc(-M + r() * (W + M * 2), 30 + r() * 90, 0.6 + r() * 0.9), "#ffe9c8"); } k.g.globalAlpha = 1; tsuki(k, cx, by - 4, 104, "#ffdf9a", "#e8a860");
      for (const f of [-1, 1]) { const at = (d, v, s, fn) => k.at(cx + f * d, v, 0, fn, s); k.op(0.75, () => { for (let i = 0; i < 2 + M / 60; i++) at(92 + i * 62, by + 34, 0.74, () => ie(k, r, 70, 70, 0)); }); for (let i = 0; i < 2 + M / 80; i++) at(128 + i * 84, y + 6, 0.98, () => ie(k, r, 78, 64 + (i % 2) * 14, i % 2)); }
      for (const f of [-1, 1]) { const x0 = cx + f * (W / 2 + 4), x1 = cx + f * 92, q = (t) => [x0 + (x1 - x0) * t, by - 86 + t * 8 + sin(t * PI) * 24]; k.t("M" + seq(9).map((i) => q(i / 8).map(n1).join(" ")).join("L"), INK, 3.4, "flat"); for (let i = 1; i < 4; i++) { const [u, v] = q(i / 4); k.at(u, v + 3, 0, () => k.lamp(7.500, { col: i % 2 ? "#ff7a2a" : "#e8203a", long: 1.15 })); A.li.push([u, v + 18, 27, 0]); } } },
    gate(k, o, r, A) { const { W, M, y, H } = o; for (const f of [-1, 1]) { for (let i = 0; i < 1 + M / 76; i++) k.at(o.cx + f * (W * 0.5 - 20 + i * 82), H + 8, 0, () => ie(k, r, 76, 50 + (i % 2) * 18, 0)); k.at(o.cx + f * (W * 0.5 - 78), H + 4, 0, () => sao(k, r, 2, A)); } },
  },
  { // 三途の川
    field: ["#16283c", "#122236", "#0e1b2c", "#0b1524"], pat: ["seig", "#7ac0ea", 26, 0.06], fog: "#a8d8f0", cloud: ["#1a3048", "#3f6a88"], put: [[62, 44, (k, r, w) => ashi(k, r, w)], [44, 42, (k, r) => tsumi(k, r)], [66, 52, (k, r) => haka(k, r)], [58, 46, (k, r) => jizo(k, r)], [62, 44, (k, r, w) => { ashi(k, r, w); k.at(4, 4, 0, () => tsumi(k, r, 4), 0.7); }], [90, 60, (k, r) => kareki(k, r)]],
    top(k, o, r, A) { const { W, M, by, cx } = o, y = by + 92; wash(k.g, -M, 0, W + M * 2, y, ["#060d1c", "#10243c", "#2c5670", "#8ab8c4"]); tsuki(k, cx, by - 4, 104, "#cfeaf2", "#8ab4c6"); k.ridge(by + 46, 74, "#2c5068", 5, { x0: -M - 20, x1: W + M + 20, n: 9 }); k.ridge(by + 64, 52, "#1d3c54", 11, { x0: -M - 20, x1: W + M + 20, n: 8 }); wash(k.g, -M, by + 58, W + M * 2, 40, ["#5f97aa", "#1a3850"]);
      for (let i = 0; i < 26 + M / 8; i++) { const x = -M + r() * (W + M * 2), v = by + 62 + r() * 30, w = 12 + r() * 30; k.t(`M${n1(x)} ${n1(v)}h${n1(w)}`, r() > 0.5 ? "rgba(214,242,250,.5)" : "rgba(10,30,50,.4)", 1.8, "both"); }
      k.at(cx - W * 0.5 + 50, by + 72, 0, () => fune(k), 0.86); for (const f of [-1, 1]) { k.at(cx + f * (W / 2 - 14), by + 94, 0, () => ashi(k, r, 54)); if (M > 60) k.at(cx + f * (W / 2 + M * 0.6), by + 92, 0, () => kareki(k, r), 1.3); } k.at(cx + W / 2 - 34, by + 90, 0, () => haka(k, r), 1); k.at(cx + W / 2 - 76, by + 92, 0, () => tsumi(k, r), 0.8); A.wi.push([cx + W / 2 - 56, by + 20, 1], [cx - W / 2 + 26, by - 30, 0.8]); },
    gate(k, o, r, A) { const { W, M, H, cx } = o; wash(k.g, -M, H - 34, W + M * 2, 34, ["rgba(58,112,138,0)", "#3a708a", "#1c4460"]); for (let i = 0; i < 20 + M / 10; i++) { const x = -M + r() * (W + M * 2), v = H - 22 + r() * 20; k.t(`M${n1(x)} ${n1(v)}h${n1(12 + r() * 30)}`, "rgba(214,242,250,.4)", 1.8, "both"); } k.at(cx + W / 2 - 46, H - 14, 0, () => fune(k), 0.9, 0.9); k.at(cx - W / 2 + 62, H - 12, 0, () => tsumi(k, r)); k.at(cx - W / 2 + 22, H + 2, 0, () => ashi(k, r, 60)); k.at(cx + W / 2 - 4, H + 4, 0, () => ashi(k, r, 36)); if (M > 60) for (const f of [-1, 1]) k.at(cx + f * (W / 2 + M * 0.5), H, 0, () => haka(k, r), 1.2); A.wi.push([cx - W / 2 + W * 0.17, H - 84, 0.9]); },
  },
  { // 閻魔の庁
    field: ["#3a1220", "#30101c", "#260c18", "#1d0912"], pat: ["uro", "#ff8a7a", 24, 0.055], fog: "#ff6a3a", ember: 1, cloud: ["#3c1422", "#8a3040"], put: [[104, 62, (k, r, w) => hari(k, r, w, 96)], [70, 36, (k, r, w, A) => kagari(k, r, A)], [84, 52, (k, r, w) => hari(k, r, w, 74)], [50, 56, (k) => dokuro(k)], [98, 84, (k, r) => hakari(k, r() > 0.5 ? 0.16 : -0.16)]],
    top(k, o, r, A) { const { W, M, by, cx } = o, y = by + 92, a = min(W * 0.5 - 26, 190); wash(k.g, -M, 0, W + M * 2, y, ["#16040c", "#4a0c1a", "#a8201e", "#f0642a"]); k.in(box(-M, 0, W + M * 2, y), () => k.rays(cx, by, "#ffb04a", { n: 20, r: W + M, a: 0.13 })); tsuki(k, cx, by - 4, 104, "#ffb43a", "#f07a24");
      for (const f of [-1, 1]) for (let i = 0; i < 1 + M / 60; i++) k.at(cx + f * (W / 2 + 4 + i * 56), by + 94, 0, () => hari(k, r, 90, 128 - (i % 2) * 30));
      for (const f of [-1, 1]) { mon(k, cx + f * a, by + 96, 27, 176); k.at(cx + f * (a - 44), by + 96, 0, () => kagari(k, r, A, 0.86)); }
      k.s(box(cx - a - 22, by - 66, a * 2 + 44, 11), "#a81e2e", { lw: 3, sh: 3 }); k.s(box(cx - a - 8, by - 50, a * 2 + 16, 6), "#d69a2c", { lw: 2.4, sh: 2 }); k.roof(cx - a - 14, cx + a + 14, by - 68, 40, { col: "#3a2a44", edge: "#d69a2c", over: 22, inset: 0.16 }); },
    gate(k, o, r, A) { const { W, M, H, cx } = o; for (const f of [-1, 1]) { k.at(cx + f * (W / 2 - 6), H + 4, 0, () => hari(k, r, 84, 92)); if (M > 60) k.at(cx + f * (W / 2 + M * 0.55), H + 4, 0, () => hari(k, r, 110, 124)); k.at(cx + f * (W / 2 - 62), H + 2, 0, () => kagari(k, r, A, 0.96)); } },
  },
];

const store = { k: null, c: null, A: null }; shed((hard) => { if (hard) { give(store.c); store.k = store.c = null; } });
// 地の絵を置く。返すのは動かす物の場所。o: {W, H, wing 左右の余り, fl 何層目か, P マスの場所, E 線の点の並び, seed, boss 主の名前}
export function ground(g, o) {
  const z = g.getTransform().a, { W, H, wing: M } = o, k = [W, H, M, n1(z * 10), o.fl, o.seed, o.boss].join("|");
  if (store.k !== k) { give(store.c); store.k = store.c = null; const c = mk((W + M * 2) * z, H * z), e = c.getContext("2d"); e.setTransform(z, 0, 0, z, M * z, 0); e.lineJoin = e.lineCap = "round"; store.A = paint(e, z, o); store.c = c; store.k = k; } g.drawImage(store.c, -M, 0, store.c.width / z, store.c.height / z); return store.A;
}
function paint(g, z, { W, H, wing: M, fl, P, E, seed, boss }) {
  const k = new Kit(g, null, z), S = SORA[fl] || SORA[0], r = seeded(seed + fl * 31 + 1), [cx, by] = P.at(-1)[0], A = { W, H, M, li: [], fi: [], wi: [], mi: [], ember: S.ember, fog: S.fog }, gy = H - 122, o = { W, H, M, by, cx, y: gy };
  // (x,y) を地図の座標に直す
  k.to = (x, y) => { const q = g.getTransform().transformPoint({ x, y }); return [q.x / z - M, q.y / z]; };
  wash(g, -M, by + 111, W + M * 2, H - by - 111, S.field); S.top(k, o, r, A);
  // 主の空から静かな地へとける
  const [c0] = S.field, no = c0 + "00"; wash(g, -M, by + 20, W + M * 2, 92, [no, c0]); k.x(box(-M, by + 92, W + M * 2, H), S.pat[0], S.pat[1], S.pat[2], { a: S.pat[3], w: 1.3 });
  // 左右の空いている所。マスと線にかからない幅だけ
  const dots = [...P.flat().map(([x, y], i, L) => [x, y, i === L.length - 1 ? 84 : 42]), ...E.flatMap((L) => L.filter((_, i) => i % 3 === 0).map(([x, y]) => [x, y, 13]))], room = (f, y0, y1) => dots.reduce((m, [x, y, q]) => (y + q > y0 && y - q < y1 ? min(m, (f < 0 ? x : W - x) - q) : m), W * 0.4) + M, L = [];
  for (const f of [-1, 1]) { let y = gy - 6 - (f > 0 ? 34 : 0), n = floor(r() * S.put.length); while (y > by + 176) { const [h, w, fn] = S.put[n % S.put.length], q = room(f, y - h, y + 6); if (q > w * 0.42) { const u = min(w, q * 1.5), x = min(u / 2, q - u / 2 - 2) + (q > w * 1.7 ? (q - w) * 0.3 * r() : 0); L.push([f < 0 ? x - M : W + M - x, y, u, fn]); y -= h * 0.8 + 20 + r() * 16; } else y -= 26; n++; } }
  g.globalAlpha = 0.9; L.sort((a, b) => a[1] - b[1]).forEach(([x, y, w, fn]) => { k.soft(x, y + 2, w * 0.7, "#05020a", 0.55, 0.22); k.at(x, y, 0, () => fn(k, r, w, A)); g.globalAlpha = 1; const f = x < cx ? -1 : 1; kasumi(k, r, f < 0 ? -M : W + M, y + 6, max(38, (f < 0 ? x + M : W + M - x) + w * 0.5), f, S.cloud[0], S.cloud[1]); g.globalAlpha = 0.9; }); g.globalAlpha = 1;
  // まんなかへ向かって静かに暗く。上のはしは少しずつ
  { const q = g.createLinearGradient(0, 0, W, 0), d = S.field[3]; for (const [v, a] of [[0, "00"], [0.24, "78"], [0.76, "78"], [1, "00"]]) q.addColorStop(v, d + a); g.fillStyle = q; for (let i = 0; i < 16; i++) { g.globalAlpha = (i + 1) / 17; g.fillRect(0, by + 111 + i * 8, W, 8); } g.globalAlpha = 1; g.fillRect(0, by + 239, W, gy - by - 239); }
  // 入口。層の名前の後ろを暗く
  S.gate(k, o, r, A); k.soft(cx, gy + 62, 130, INK, 0.75, 0.46); 
  // 主の名札の板。字は michi-map.js
  const bw = [...boss].length * 23 + 36; k.at(cx, by + 87, -0.012, () => { k.s(`M${-bw / 2} -14L${bw / 2 - 4} -16L${bw / 2} 13L${-bw / 2 + 5} 15Z`, "#1a0a10", { lw: 3.4, sh: 2, hi: 0 }); k.l(`M${-bw / 2 + 5} -10L${bw / 2 - 8} -12L${bw / 2 - 5} 9L${-bw / 2 + 9} 11Z`, "#ffd24a", 1.6); });
  A.mi = [by + 84, ...seq(3).map((i) => by + 260 + i * 210), gy + 20].filter((y) => y < H); return A;
}

/* ---- 軽く動く分 ---- */
const puff = new Map(), ball = (key, w, h, C) => { let c = puff.get(key); if (!c) { c = mk(w, h); const e = c.getContext("2d"), q = e.createRadialGradient(0, 0, 0, 0, 0, 1); C.forEach(([s, v]) => q.addColorStop(s, v)); e.setTransform(w / 2, 0, 0, h / 2, w / 2, h / 2); e.fillStyle = q; e.fillRect(-1, -1, 2, 2); puff.set(key, c); } return c; };
const LIT = [["#ffb04a", "#ff6a1a"], ["#ffd890", "#ff8a2a"], ["#fff0a0", "#ffc83a"]], glow = (n) => ball("灯" + n, 96, 96, [[0, LIT[n][0]], [0.4, LIT[n][1] + "88"], [1, LIT[n][1] + "00"]]), fogOf = (c) => ball("霧" + c, 200, 40, [[0, c], [1, c + "00"]]);
// ms: たてに動く箱、mw: 地図の箱、A: ground が返した物、N: 光らせるマス [x, y, 種類]。見えている所だけ1秒に12回、省電力と動きを減らす設定では5回
export function alive(ms, mw, A, N = []) {
  const { W, H, M } = A, li = [...A.li, ...N.map(([x, y, k]) => (k === "fire" ? [x, y - 4, 50, 1] : [x, y - 4, 40, 2]))], c = mk(W + M * 2, H), g = c.getContext("2d"), p = new Pen(g), X = W + M * 2; p.bank = null; g.lineCap = g.lineJoin = "round"; c.style.cssText = `width:${X}px;height:${H}px;left:${-M}px`; mw.append(c); let last = -999, a0 = 0, a1 = 0;
  const draw = (t, y0, y1) => {
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, a0, c.width, a1 - a0); a0 = max(0, floor(y0)); a1 = min(H, Math.ceil(y1)); g.save(); g.beginPath(); g.rect(0, a0, c.width, a1 - a0); g.clip(); g.translate(M, 0); const see = (y, r) => y > a0 - r && y < a1 + r;
    A.mi.forEach((y, b) => { if (see(y, 46)) for (let i = 0; i < 3; i++) { const x = (((t * (6 + i * 3) * (b % 2 ? 1 : -1) + i * X * 0.42 + b * 90) % (X + 280)) + X + 280) % (X + 280) - 260 - M; g.globalAlpha = 0.13; g.drawImage(fogOf(A.fog), x, y - 28 + i * 13, 260, 44); } });
    g.globalCompositeOperation = "lighter"; li.forEach(([x, y, r, n], h) => { if (see(y, r)) { g.globalAlpha = 0.3 + 0.1 * sin(t * 6 + h * 2) + 0.07 * sin(t * 11 + h); g.drawImage(glow(n), x - r, y - r, r * 2, r * 2); } });
    if (A.ember) { g.fillStyle = "#ffae5a"; for (let i = 0; i < 26; i++) { const k = (t * (0.05 + (i % 4) * 0.014) + i * 0.618) % 1, y = a1 + 10 - k * (a1 - a0 + 20), x = -M + ((i * 0.382) % 1) * X + sin(t * 1.3 + i) * 10; g.globalAlpha = 0.65 * sin(k * PI); g.beginPath(); g.arc(x, y, 1.1 + (i % 3) * 0.5, 0, 7); g.fill(); } } g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
    A.fi.forEach(([x, y, s], h) => see(y, 40) && fire(p, x, y, s, t + h * 1.7, ["#ff4a1a", "#ffa21f", "#fff0a8"]));
    A.wi.forEach(([x, y, s], h) => { if (!see(y, 50)) return; const v = y + sin(t * 1.4 + h * 2) * 6; g.globalAlpha = 0.34; g.globalCompositeOperation = "lighter"; g.fillStyle = "#1f5af0"; g.beginPath(); g.arc(x, v - 4, 16 * s, 0, 7); g.fill(); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1; fire(p, x + sin(t * 0.9 + h) * 5, v, 9 * s, t + h, ["#1f5af0", "#62c8ff", "#f0feff"]); });
    g.restore();
  };
  const f = (t) => { if (!c.isConnected) return; requestAnimationFrame(f); if (t - last < (calm || eco.on ? 195 : 80)) return; last = t; draw(t / 1000, ms.scrollTop - 30, ms.scrollTop + ms.clientHeight + 30); }; requestAnimationFrame(f); return c;
}
