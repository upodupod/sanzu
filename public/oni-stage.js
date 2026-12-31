// 鬼札のステージの絵。中央を x=0、縦を844にそろえた升目で描く。広い画面でも左右のはしまで続く
// 遠景(far)と床(floor)を分けてある。あとから片方だけ動かせる
import { INK, TAU, seeded, sprite, halftone, waves } from "./punk.js";
export { GROUND, HOME } from "./oni-core.js";
const poly = (g, P, fill, lw = 0, rim = INK) => { g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.lineWidth = lw; g.strokeStyle = rim; g.stroke(); } };
const disc = (g, x, y, r, fill, lw = 0, rim = INK) => { g.beginPath(); g.arc(x, y, r, 0, TAU); if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.lineWidth = lw; g.strokeStyle = rim; g.stroke(); } };
const line = (g, P, c, lw) => { g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.strokeStyle = c; g.lineWidth = lw; g.stroke(); };
const word = (g, s, x, y, px, c) => { g.font = `400 ${px}px Fude,Goth,serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = c; g.fillText(s, x, y); };
const tile = (g, im, w, y0, y1, k = 1) => { g.save(); g.beginPath(); g.rect(-w, y0, w * 2, y1 - y0); g.clip(); for (let y = y0; y < y1; y += 480 * k) for (let x = -w; x < w; x += 480 * k) g.drawImage(im, x, y, 480 * k, 480 * k); g.restore(); };
const glow = (g, x, y, r, c, a = 1) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(0.35, `rgba(${c},${a * 0.38})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
// 提灯。字は1つ
const lantern = (g, x, y, s, c, t, tc = INK) => { g.save(); g.translate(x, y); g.scale(s, s); line(g, [[0, -60], [0, -24]], INK, 3); g.beginPath(); g.ellipse(0, 0, 19, 24, 0, 0, TAU); g.fillStyle = c; g.fill(); g.save(); g.clip(); g.fillStyle = "rgba(255,255,255,.28)"; g.fillRect(-13, -30, 9, 60); g.fillStyle = "rgba(11,5,7,.3)"; for (let i = -18; i < 24; i += 8) g.fillRect(-20, i, 40, 1.6); g.restore(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); for (const v of [-26, 20]) { g.fillStyle = INK; g.fillRect(-11, v, 22, 7); } if (t) word(g, t, 0, 1, 23, tc); g.restore(); };
// 彼岸花
const lily = (g, x, y, s, lean = 0) => { g.save(); g.translate(x, y); g.scale(s, s); g.rotate(lean); g.lineCap = "round"; line(g, [[0, 0], [0, -46]], "#07181a", 5); line(g, [[0, 0], [0, -46]], "#1f6a4c", 2.4); for (const [c, w] of [[INK, 5.4], ["#ff2440", 2.8]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (let i = 0; i < 11; i++) { const a = Math.PI * (1.02 + (i / 10) * 0.96); g.moveTo(0, -46); g.quadraticCurveTo(Math.cos(a) * 17, -48 + Math.sin(a) * 9, Math.cos(a) * 25, -58 + Math.sin(a) * 19 + Math.abs(5 - i) * 2.3); } g.stroke(); } line(g, [[-4, -47], [-9, -76]], "#ffb3b8", 1.4); line(g, [[4, -47], [10, -75]], "#ffb3b8", 1.4); g.restore(); };
const skull = (g, x, y, s, r = 0) => { g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s); g.lineJoin = "round"; g.beginPath(); g.moveTo(-15, 6); g.bezierCurveTo(-24, -26, 24, -26, 15, 6); g.lineTo(9, 9); g.lineTo(9, 18); g.lineTo(-9, 18); g.lineTo(-9, 9); g.closePath(); g.fillStyle = "#cdb9a2"; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); for (const v of [-7, 7]) disc(g, v, 0, 4.6, INK); line(g, [[-3, 11], [-3, 18]], INK, 2); line(g, [[3, 11], [3, 18]], INK, 2); g.restore(); };
const koban = (g, x, y, a) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.ellipse(0, 0, 19, 11, 0, 0, TAU); g.fillStyle = "#e8a51c"; g.fill(); g.lineWidth = 3.4; g.strokeStyle = INK; g.stroke(); g.strokeStyle = "#8a5408"; g.lineWidth = 1.6; g.beginPath(); for (let i = -10; i <= 10; i += 5) { g.moveTo(i, -6); g.lineTo(i, 6); } g.stroke(); g.restore(); };
const die = (g, x, y, a, n) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.roundRect(-12, -12, 24, 24, 5); g.fillStyle = "#fff6e4"; g.fill(); g.lineWidth = 3.6; g.strokeStyle = INK; g.stroke(); for (const [u, v] of n === 1 ? [[0, 0]] : [[-5, -5], [5, 5], [5, -5], [-5, 5]]) disc(g, u, v, n === 1 ? 5 : 2.6, n === 1 ? "#ee1230" : INK); g.restore(); };
// 奥行き。z が大きいほど遠い。消える点は (0, vy)
const deep = (vy) => (x, y, z) => [x / z, vy + y / z];

const ART = {
  // 賭場: 金のふすまと盆ござ
  toba: {
    far(g, w) {
      g.fillStyle = "#b5781a"; g.fillRect(-w, 0, w * 2, 214); g.globalAlpha = 0.5; tile(g, halftone("#6d3d06", 11), w, 0, 214, 0.5); g.globalAlpha = 1;
      const r = seeded(5); for (let i = -Math.ceil(w / 130) - 1; i <= w / 130 + 1; i++) { const x = i * 130 - 65; // 金雲と松
        g.fillStyle = "#e9b234"; for (let k = 0; k < 3; k++) { const y = 46 + k * 52 + r() * 18, a = 40 + r() * 46, X = x + 14 + r() * 40; g.beginPath(); g.roundRect(X, y, a, 15, 8); g.roundRect(X + 18, y + 11, a * 0.8, 13, 7); g.fill(); }
        if (i % 2) { line(g, [[x + 30, 214], [x + 44, 160], [x + 82, 122], [x + 74, 74]], INK, 11); g.fillStyle = "#143c2e"; for (const [a, b, c] of [[74, 72, 34], [98, 112, 30], [38, 128, 28], [58, 158, 24]]) { g.beginPath(); g.ellipse(x + a, b, c, c * 0.42, 0, Math.PI, TAU); g.closePath(); g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); } } else { disc(g, x + 66, 104, 33, "#d3162c", 5); }
        g.fillStyle = INK; g.fillRect(x - 5, 0, 10, 214); g.fillStyle = "#4a1018"; g.fillRect(x - 2, 0, 4, 214); disc(g, x + 17, 168, 7, "#4a1018", 4); }
      g.fillStyle = INK; g.fillRect(-w, 0, w * 2, 26); g.fillStyle = "#8c1224"; g.fillRect(-w, 5, w * 2, 13); g.fillStyle = INK; g.fillRect(-w, 206, w * 2, 12);
      for (let i = -Math.ceil(w / 98); i <= w / 98; i++) { glow(g, i * 98 + 20, 62, 62, "255,90,40", 0.55); lantern(g, i * 98 + 20, 60, 0.92, "#ff4a2e", i % 2 ? "半" : "丁"); }
    },
    floor(g, w) {
      const at = deep(96); g.fillStyle = "#4b4a22"; g.fillRect(-w, 214, w * 2, 640); // 畳
      for (let i = -14; i < 14; i++) { const a = i * 190, P = [at(a, 118, 1), at(a, 760, 1)]; line(g, [[P[0][0] * 1, 214], [a * 6.4, 860]], INK, 9); line(g, [[P[0][0], 214], [a * 6.4, 860]], "#6b4a16", 3); }
      g.save(); g.globalAlpha = 0.25; for (let y = 218, d = 3; y < 860; y += d, d *= 1.035) { g.fillStyle = "#1c1b0a"; g.fillRect(-w, y, w * 2, 1.4); } g.restore();
      const cloth = (d) => [[-168 + d, 226 + d * 0.8], [168 - d, 226 + d * 0.8], [236 - d * 1.2, 506 - d], [-236 + d * 1.2, 506 - d]]; poly(g, [[-172, 234], [172, 234], [246, 520], [-246, 520]], "rgba(11,5,7,.55)"); poly(g, cloth(0), "#0e3b2f", 6); g.save(); poly(g, cloth(0)); g.clip(); tile(g, waves("rgba(120,220,170,.10)"), 260, 220, 520, 0.7); g.restore(); poly(g, cloth(11), null, 3, "#d79a22"); poly(g, cloth(18), null, 1.4, "#d79a22");
      for (const [x, y, a] of [[-150, 474, 0.2], [-132, 462, -0.4], [-164, 452, 0.9], [150, 462, -0.2], [168, 478, 0.5], [132, 480, 0.1], [150, 446, 1.1]]) koban(g, x, y, a); die(g, -96, 474, 0.3, 1); die(g, -66, 466, -0.35, 4);
      for (const s of [-1, 1]) for (let i = 0; i < 1 + (w - 200) / 170; i++) { const x = s * (262 + i * 170); poly(g, [[x - 46, 420], [x + 46, 420], [x + 58, 470], [x - 58, 470]], "#7a1226", 6); poly(g, [[x - 30, 430], [x + 30, 430], [x + 36, 458], [x - 36, 458]], null, 2.4, "#d79a22"); }
    },
  },
  // 三途の川: 大きな月、渡し舟、彼岸花
  sanzu: {
    far(g, w) {
      [["#0a1033", 0], ["#131c4b", 54], ["#26286a", 104], ["#51306f", 150], ["#8a3a63", 184]].forEach(([c, y]) => { g.fillStyle = c; g.fillRect(-w, y, w * 2, 230 - y); }); const r = seeded(8); g.fillStyle = "#fff"; for (let i = 0; i < w / 4; i++) { g.globalAlpha = 0.3 + r() * 0.6; g.fillRect((r() * 2 - 1) * w, r() * 120, 2, 2); } g.globalAlpha = 1;
      glow(g, -26, 112, 210, "255,196,140", 0.55); disc(g, -26, 112, 92, "#ffe3a8", 6); g.save(); disc(g, -26, 112, 89); g.clip(); g.globalAlpha = 0.55; g.drawImage(halftone("#e58a5a", 10), -130, 20, 210, 210); g.restore();
      for (const [x, y, a, c] of [[-150, 62, 150, "#3a3a86"], [-96, 74, 170, "#2b2d70"], [40, 128, 190, "#5d3a80"], [4, 141, 150, "#3f2f70"], [-240, 150, 150, "#5d3a80"], [230, 70, 150, "#3a3a86"], [-420, 90, 170, "#3a3a86"], [420, 130, 190, "#5d3a80"], [620, 60, 170, "#2b2d70"], [-640, 120, 170, "#5d3a80"]]) { g.beginPath(); g.roundRect(x, y, a, 13, 7); g.fillStyle = c; g.fill(); g.lineWidth = 3.4; g.strokeStyle = INK; g.stroke(); }
      const hill = (n, y, h, c) => { const q = seeded(n), P = [[-w - 20, 240]]; for (let x = -w - 20; x < w + 90; x += 42 + q() * 46) P.push([x, y - q() * h]); P.push([w + 90, 240]); poly(g, P, c, 5); }; hill(3, 196, 62, "#2a1c4e"); hill(9, 214, 34, "#140f2e");
    },
    floor(g, w) {
      g.fillStyle = "#0b2f40"; g.fillRect(-w, 212, w * 2, 640); g.fillStyle = "#082532"; g.fillRect(-w, 330, w * 2, 520); line(g, [[-w, 213], [w, 213]], INK, 6); const r = seeded(21);
      for (let y = 222, d = 9; y < 860; y += d, d *= 1.07) { const e = d * 2.6; for (let i = 0; i < (w * 2) / (e * 1.7); i++) { const x = (r() * 2 - 1) * w; g.strokeStyle = r() < 0.3 ? "rgba(150,222,232,.5)" : "rgba(58,136,158,.6)"; g.lineWidth = 1 + d * 0.07; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + e * 0.5, y - d * 0.5, x + e, y); g.quadraticCurveTo(x + e * 1.5, y + d * 0.34, x + e * 2, y - 1); g.stroke(); } const m = 26 + (y - 212) * 0.2; for (let k = 0; k < 2; k++) { const a = m * (0.5 + r() * 0.9), x = -26 + (r() - 0.5) * m; g.globalAlpha = 0.6; g.fillStyle = "#ffcf8e"; g.beginPath(); g.roundRect(x - a / 2, y, a, 2 + d * 0.1, 2); g.fill(); g.globalAlpha = 1; } }
      // 渡し舟
      g.save(); g.translate(-142, 226); glow(g, 44, -16, 58, "255,170,60", 0.8); g.beginPath(); g.moveTo(-58, -12); g.quadraticCurveTo(-34, 12, 12, 11); g.quadraticCurveTo(48, 10, 64, -16); g.quadraticCurveTo(30, 0, 0, 0); g.quadraticCurveTo(-36, 0, -58, -12); g.fillStyle = "#26121c"; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); poly(g, [[-22, 0], [-30, -30], [-16, -44], [-4, -32], [2, 0]], INK); poly(g, [[-36, -36], [-16, -56], [6, -38]], "#3b2a3f", 3); line(g, [[2, -34], [30, 26]], INK, 4); line(g, [[44, -10], [44, -34]], INK, 3); disc(g, 44, -20, 8, "#ffc95a", 3); g.restore();
      // 岸
      g.beginPath(); g.moveTo(-w - 10, 398); g.quadraticCurveTo(-196, 414, -158, 470); g.quadraticCurveTo(-120, 536, 0, 548); g.quadraticCurveTo(120, 536, 158, 470); g.quadraticCurveTo(196, 414, w + 10, 398); g.lineTo(w + 10, 870); g.lineTo(-w - 10, 870); g.closePath(); g.fillStyle = "#190f1e"; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
      for (let i = 0; i < 90 + w / 4; i++) { const x = (r() * 2 - 1) * w, y = 560 + r() * 290; g.fillStyle = r() < 0.5 ? "#2c1f36" : "#3a2a44"; g.beginPath(); g.ellipse(x, y, 7 + r() * 11, 4 + r() * 6, 0, 0, TAU); g.fill(); g.lineWidth = 2.4; g.strokeStyle = INK; g.stroke(); }
      [[176, 470, 25, 11], [178, 453, 19, 10], [175, 438, 14, 8], [177, 426, 9, 6]].forEach(([x, y, a, b], i) => { g.beginPath(); g.ellipse(x, y, a, b, 0, 0, TAU); g.fillStyle = i % 2 ? "#7b7391" : "#5c5573"; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); });
      const f = []; for (let i = 0; i < 9; i++) f.push([-196 + i * 15 + r() * 8, 452 + i * 9 + r() * 14]); for (let i = 0; i < 5; i++) f.push([196 - i * 17, 506 + i * 8 + r() * 10]); for (let x = 214; x < w; x += 26) for (const s of [-1, 1]) f.push([s * (x + r() * 16), 430 + r() * 90]); for (let i = 0; i < 14 + w / 26; i++) f.push([(r() * 2 - 1) * w, 700 + r() * 60]); f.sort((a, b) => a[1] - b[1]).forEach(([x, y]) => lily(g, x, y, 0.62 + (y - 430) * 0.0016, (r() - 0.5) * 0.4));
    },
  },
  // 横丁: 妖怪の飲み屋街。看板の光が濡れた石畳に映る
  yoko: {
    far(g, w) {
      g.fillStyle = "#160a2c"; g.fillRect(-w, 0, w * 2, 860); glow(g, 0, 176, 210, "255,70,150", 0.75);
      g.fillStyle = "#0c0618"; const r = seeded(31); for (let x = -90; x < 90; x += 18) { const h = 40 + r() * 70; g.fillRect(x, 190 - h, 19, h); g.fillStyle = "#ffcf5a"; for (let k = 0; k < 3; k++) if (r() < 0.6) g.fillRect(x + 4 + r() * 8, 190 - h + 8 + r() * h * 0.7, 3, 4); g.fillStyle = "#0c0618"; }
    },
    floor(g, w) {
      const at = deep(178), r = seeded(17); poly(g, [at(-150, 330, 14), at(150, 330, 14), [w + 700, 860], [-w - 700, 860]], "#120a20"); // 石畳
      for (let z = 9; z > 0.35; z *= 0.84) { const y = 178 + 330 / z; line(g, [[-w, y], [w, y]], "#2a1a44", 2.4 / Math.sqrt(z)); } for (let i = -12; i <= 12; i++) line(g, [at(i * 60, 330, 12), at(i * 60, 330, 0.36)], "#2a1a44", 2);
      const S = [["酒", "#ff2f7a"], ["鬼", "#ffd21f"], ["占", "#28e0d0"], ["湯", "#ff6a2a"], ["麺", "#7d5bff"], ["宿", "#ff2f7a"], ["団子", "#4fd8ff"], ["質", "#ffd21f"]];
      const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(); let n = 0;
      for (const z of [6.4, 4.4, 3.1, 2.25, 1.66, 1.24, 0.94]) for (const s of [-1, 1]) {
        const [t, c] = S[n++ % S.length], [x0, yb] = at(s * 205, 330, z), [x1] = at(s * 205, 0, z * 0.78), y1 = 178 + 330 / (z * 0.78), top = 178 - 420 / z, k = 1 / z; // 軒を連ねた店
        poly(g, [[x0, yb], [x0, top], [s * (w + 40), top - 60], [s * (w + 40), yb]], ["#24123c", "#1b0e30", "#2b1238"][n % 3], 5 * Math.min(1, k * 1.4)); poly(g, [[x0, yb], [x1, y1], [x1, 178 - 420 / (z * 0.78)], [x0, top]], "#140a24", 4 * Math.min(1, k * 1.4));
        const dw = [x0 + (x1 - x0) * 0.2, x0 + (x1 - x0) * 0.8], ya = (u) => yb + (y1 - yb) * u; poly(g, [[dw[0], ya(0.2)], [dw[1], ya(0.8)], [dw[1], ya(0.8) - 190 * k * 1.15], [dw[0], ya(0.2) - 190 * k]], "#ffab3d", 3 * k); poly(g, [[dw[0], ya(0.2) - 190 * k], [dw[1], ya(0.8) - 218 * k], [dw[1], ya(0.8) - 150 * k], [dw[0], ya(0.2) - 136 * k]], c, 3 * k); // 戸口とのれん
        // 看板と、床への映りこみ
        const bw = 50 * k, bh = (t.length > 1 ? 104 : 62) * k, bx = x0 - s * (bw * 0.5 + 6 * k), by = 178 - (250 - (n % 3) * 46) * k; glow(g, bx, by + bh / 2, 118 * k, rgb(c), 0.75); g.globalAlpha = 0.34; const q = g.createLinearGradient(0, yb, 0, yb + 210 * k); q.addColorStop(0, c); q.addColorStop(1, `rgba(${rgb(c)},0)`); g.fillStyle = q; for (let i = 0; i < 5; i++) g.fillRect(bx - bw * 0.7 + i * bw * 0.3 + r() * 4 * k, yb + r() * 20 * k, bw * 0.2, (120 + r() * 90) * k); g.globalAlpha = 1;
        g.beginPath(); g.rect(bx - bw / 2, by, bw, bh); g.fillStyle = "#12071f"; g.fill(); g.lineWidth = 4.6 * k; g.strokeStyle = c; g.stroke(); [...t].forEach((q, i) => word(g, q, bx, by + bh / 2 + (i - (t.length - 1) / 2) * 42 * k, 38 * k, "#fff"));
      }
      for (const [z, y] of [[3.6, -150], [2, -168], [1.2, -150]]) { const a = at(-205, y, z), b = at(205, y, z), P = []; for (let i = 0; i <= 12; i++) { const u = i / 12; P.push([a[0] + (b[0] - a[0]) * u, a[1] + Math.sin(u * Math.PI) * (34 / z)]); } line(g, P, INK, 3.4 / z); P.forEach(([x, v], i) => { if (i % 2 || !i || i === 12) return; glow(g, x, v + 15 / z, 40 / z, "255,120,40", 0.6); lantern(g, x, v + 20 / z, 0.66 / z, i % 4 ? "#ff5a2e" : "#ffe3a0", ""); }); }
      // 人ごみの影
      for (const [x, h, k] of [[-34, 44, 0], [-16, 34, 1], [6, 50, 2], [27, 38, 0], [44, 46, 1]]) { const y = 236; g.beginPath(); g.ellipse(x, y - h * 0.42, 9, h * 0.44, 0, 0, TAU); g.fillStyle = "#07030e"; g.fill(); disc(g, x, y - h * 0.86, 7.5, "#07030e"); if (k === 1) poly(g, [[x - 8, y - h * 0.9], [x - 4, y - h * 1.24], [x, y - h]], "#07030e"), poly(g, [[x + 8, y - h * 0.9], [x + 4, y - h * 1.24], [x, y - h]], "#07030e"); if (k === 2) poly(g, [[x - 13, y - h * 0.88], [x, y - h * 1.2], [x + 13, y - h * 0.88]], "#07030e"); g.fillStyle = k ? "#ffd21f" : "#ff3a5a"; g.fillRect(x - 4, y - h * 0.88, 2.6, 2.6); g.fillRect(x + 2, y - h * 0.88, 2.6, 2.6); }
    },
  },
  // 千本鳥居: 奥へ続く朱の列と青い狐火
  torii: {
    far(g, w) { g.fillStyle = "#04161a"; g.fillRect(-w, 0, w * 2, 860); const r = seeded(14); for (let i = 0; i < w / 7; i++) { const x = (r() * 2 - 1) * w, a = 6 + r() * 13; g.fillStyle = r() < 0.5 ? "#08262a" : "#0b3136"; g.fillRect(x, 0, a, 540); } glow(g, 0, 206, 190, "120,230,255", 0.85); },
    floor(g, w) {
      const at = deep(206), r = seeded(4); poly(g, [[-w, 430], [-30, 232], [30, 232], [w, 430], [w, 860], [-w, 860]], "#06201c"); poly(g, [at(-118, 330, 12), at(118, 330, 12), at(118, 330, 0.36), at(-118, 330, 0.36)], "#2a3a48", 4);
      for (let z = 9, n = 0; z > 0.4; z *= 0.87, n++) { const y = 206 + 330 / z, y2 = 206 + 330 / (z * 0.87), a = 118 / z, b = 118 / (z * 0.87); poly(g, [[-a, y], [a, y], [b, y2], [-b, y2]], ["#33475a", "#2b3c4d", "#3b5063"][n % 3], 3.4 / Math.sqrt(z)); for (let i = -2; i < 3; i++) { const u = (i + (n % 2) * 0.5) * 48; if (Math.abs(u) < 112) line(g, [[u / z, y], [u / (z * 0.87), y2]], INK, 2.4 / Math.sqrt(z)); } }
      const Z = []; for (let z = 0.86; z < 11; z *= 1.2) Z.push(z); Z.reverse().forEach((z) => {
        const k = 1 / z, fog = Math.max(0, Math.min(1, (z - 1) / 8)), c = `rgb(${[222, 44, 26].map((v, i) => Math.round(v * (1 - fog * 0.35) + [120, 210, 235][i] * fog * 0.35)).join()})`, d = `rgb(${[126, 14, 18].map((v, i) => Math.round(v * (1 - fog * 0.3) + [80, 160, 190][i] * fog * 0.3)).join()})`, o = 5 * Math.min(1, Math.sqrt(k)), X = 172, t = 23, top = -232, fl = 338;
        for (const s of [-1, 1]) { const x = (s * X) / z; poly(g, [[x - t * k * 0.5, 206 + top * k], [x + t * k * 0.5, 206 + top * k], [x + t * k * 0.58, 206 + fl * k], [x - t * k * 0.58, 206 + fl * k]], c, o); g.fillStyle = d; g.fillRect(x + (s < 0 ? t * k * 0.12 : -t * k * 0.5), 206 + top * k, t * k * 0.36, (fl - top) * k); poly(g, [[x - t * k * 0.66, 206 + (fl - 62) * k], [x + t * k * 0.66, 206 + (fl - 62) * k], [x + t * k * 0.7, 206 + fl * k], [x - t * k * 0.7, 206 + fl * k]], INK); if (k > 0.55) [..."奉納"].forEach((q, i) => word(g, q, x, 206 + (-60 + i * 26) * k, 18 * k, INK)); }
        const bar = (y, h, e, f) => { g.beginPath(); g.moveTo((-X - e) * k, 206 + (y - 9) * k); g.quadraticCurveTo(0, 206 + (y + 9) * k, (X + e) * k, 206 + (y - 9) * k); g.lineTo((X + e - 5) * k, 206 + (y + h - 5) * k); g.quadraticCurveTo(0, 206 + (y + h + 9) * k, (-X - e + 5) * k, 206 + (y + h - 5) * k); g.closePath(); g.fillStyle = f; g.fill(); g.lineWidth = o; g.strokeStyle = INK; g.stroke(); }; bar(-196, 17, 14, c); bar(-250, 21, 44, c); bar(-264, 13, 52, "#1b1216"); });
      const fire = (x, y, s) => { glow(g, x, y, 58 * s, "60,190,255", 0.9); g.save(); g.translate(x, y); g.scale(s, s); for (const [k, c] of [[1, "#39c0ff"], [0.6, "#e8fbff"]]) { g.beginPath(); g.moveTo(0, 15 * k); g.bezierCurveTo(-17 * k, 12 * k, -12 * k, -6 * k, -3 * k, -24 * k); g.bezierCurveTo(0, -9 * k, 15 * k, -7 * k, 11 * k, 6 * k); g.bezierCurveTo(9 * k, 13 * k, 4 * k, 15 * k, 0, 15 * k); g.fillStyle = c; g.fill(); if (k === 1) { g.lineWidth = 3.4; g.strokeStyle = INK; g.stroke(); } } g.restore(); };
      const fox = (x, y, s) => { g.save(); g.translate(x, y); g.scale(s, Math.abs(s)); g.lineJoin = "round"; poly(g, [[-26, 40], [-24, 4], [-10, -14], [-14, -34], [-22, -58], [-8, -48], [4, -62], [6, -42], [22, -30], [6, -20], [10, 10], [16, 40]], "#aab8c4", 5); poly(g, [[-13, -20], [7, -20], [2, 2], [-8, 0]], "#d3162c", 4); line(g, [[5, -34], [12, -32]], INK, 3); poly(g, [[-34, 40], [24, 40], [28, 60], [-38, 60]], "#46586a", 5); g.restore(); };
      fox(-150, 452, 0.86); fox(150, 452, -0.86); for (const [x, y, s] of [[-108, 446, 0.62], [104, 452, 0.55], [-52, 232, 0.34], [48, 236, 0.3], [170, 380, 0.5], [-176, 210, 0.5]]) fire(x, y, s); for (let x = 250; x < w; x += 120) for (const s of [-1, 1]) fire(s * (x + r() * 50), 330 + r() * 160, 0.6);
    },
  },
  // 地獄: 針の山と血の池
  goku: {
    far(g, w) {
      [["#2a0410", 0], ["#560a12", 60], ["#9a1a10", 116], ["#e2470f", 164]].forEach(([c, y]) => { g.fillStyle = c; g.fillRect(-w, y, w * 2, 240 - y); }); const flame = (y, h, st, c, n) => { const r = seeded(n); g.beginPath(); g.moveTo(-w - 20, 250); for (let x = -w - 20; x < w + 40; x += st) { const a = h * (0.5 + r() * 0.7), m = x + st * (0.35 + r() * 0.3); g.bezierCurveTo(x + st * 0.1, y - a * 0.3, m - st * 0.4, y - a * 0.5, m, y - a); g.bezierCurveTo(m - st * 0.05, y - a * 0.4, x + st * 0.8, y - a * 0.5, x + st, y); } g.lineTo(w + 40, 250); g.closePath(); g.fillStyle = c; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); };
      flame(170, 120, 74, "#c22a0e", 5); flame(196, 92, 58, "#ff6a12", 12); flame(212, 54, 44, "#ffc22e", 23);
      const r = seeded(6); for (let i = 0; i < w / 15; i++) { const x = (r() * 2 - 1) * w, h = 50 + r() * 118, a = 12 + r() * 13; poly(g, [[x - a, 236], [x - a * 0.2 + (r() - 0.5) * 12, 226 - h], [x + a, 236]], r() < 0.5 ? "#1c060e" : "#32101a", 4); }
    },
    floor(g, w) {
      g.fillStyle = "#4a0714"; g.fillRect(-w, 226, w * 2, 640); line(g, [[-w, 227], [w, 227]], INK, 7); const r = seeded(19);
      for (let y = 240, d = 11; y < 860; y += d, d *= 1.1) for (let i = 0; i < (w * 2) / (d * 4.4); i++) { const x = (r() * 2 - 1) * w, e = d * 2.2; g.strokeStyle = r() < 0.35 ? "rgba(255,86,60,.55)" : "rgba(156,22,34,.75)"; g.lineWidth = 1.4 + d * 0.06; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + e / 2, y - d * 0.45, x + e, y); g.stroke(); }
      const rock = (x, y, a, b, n) => { const q = seeded(n), P = [], T = []; for (let i = 0; i < 11; i++) { const u = (i / 11) * TAU, k = 0.78 + q() * 0.34; P.push([x + Math.cos(u) * a * k, y + Math.sin(u) * b * k]); } T.push(...P.map(([X, Y]) => [X, Y + b * 0.34])); poly(g, T, "#120408", 6); poly(g, P, "#2b0f18", 5); g.lineCap = "round"; for (let i = 0; i < 5; i++) { const u = (i + q() * 0.7) * 1.26, L = [[x + Math.cos(u) * a * 0.96, y + Math.sin(u) * b * 0.96]]; for (let k = 1; k < 5; k++) { const d = 0.96 - k * 0.13, v = u + (q() - 0.5) * 0.5; L.push([x + Math.cos(v) * a * d, y + Math.sin(v) * b * d]); if (k === 2) { const F = [L[2], [x + Math.cos(v + 0.34) * a * (d - 0.04), y + Math.sin(v + 0.34) * b * (d - 0.04)], [x + Math.cos(v + 0.5) * a * (d - 0.16), y + Math.sin(v + 0.5) * b * (d - 0.16)]]; line(g, F, INK, 5); line(g, F, "#c93c12", 1.8); } } line(g, L, INK, 8); line(g, L, "#ff5a16", 3.4); line(g, L.slice(0, 3), "#ffc85a", 1.4); } };
      rock(10, 356, 214, 118, 7); rock(-178, 470, 66, 24, 12); rock(186, 236, 60, 15, 5); for (let x = 300; x < w + 60; x += 170) for (const s of [-1, 1]) rock(s * x, 330 + r() * 130, 74, 26, x);
      const P = [[-w - 10, 860], [-w - 10, 566]]; for (let x = -w; x < w; x += 34) P.push([x, 548 + r() * 26 + Math.abs(x) * -0.02]); P.push([w + 10, 560], [w + 10, 860]); poly(g, P, "#1a070d", 7); for (const [x, y, s, a] of [[-176, 456, 0.9, -0.2], [160, 474, 1, 0.25], [186, 486, 0.72, -0.5], [-60, 712, 0.9, 0.3], [90, 706, 0.8, -0.2], [168, 716, 1, 0.1], [-168, 720, 1, -0.3]]) skull(g, x, y, s, a); for (let x = 260; x < w; x += 110) for (const s of [-1, 1]) skull(g, s * (x + r() * 40), 540 + r() * 30, 0.9 + r() * 0.3, r() - 0.5);
      for (let i = 0; i < 40 + w / 8; i++) { g.fillStyle = r() < 0.4 ? "#ffd25a" : "#ff7a1e"; g.globalAlpha = 0.5 + r() * 0.5; const a = 1.4 + r() * 2.4; g.beginPath(); g.arc((r() * 2 - 1) * w, 60 + r() * 640, a, 0, TAU); g.fill(); } g.globalAlpha = 1;
    },
  },
};
export const scenic = (g, id, W, H) => { const s = H / 844, w = W / 2 / s; g.save(); g.translate(W / 2, 0); g.scale(s, s); g.lineJoin = "round"; ART[id].far(g, w); ART[id].floor(g, w); g.restore(); };
// 選ぶ所などの小さな絵。見どころだけを切り出す
export function thumb(id, w, h, z = 2) { return sprite(`台${id}${w}x${h}`, w * z, h * z, (g) => { const H = 844 * ((w * z) / 390), y = (id === "torii" || id === "yoko" ? 0.19 : 0.15) * H; g.translate(0, h * z * 0.5 - y); scenic(g, id, w * z, H); }); }
