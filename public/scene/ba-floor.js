// 魂撃ちの床5つ。上から見た絵。人と弾が埋もれないように、暗く、色を抑えて描く
import { TAU } from "../paper.js";
import { crack, cracks, fadeTo, hexes, inset, lump, maple, mid, pick, rim, rough, rows, slabs, soft, stainAt, tuft } from "./ba-kit.js";
import { text } from "../punk.js";
const { sin, cos, PI, hypot, abs, max, min, floor, round, atan2 } = Math;
const area = (w, h) => (w * h) / 143;
// まんなかの輪。広さの3割。異変の時は、この輪と字が異変の色に光る
const ring = (w, h) => min(w, h) * 0.3;
const arcs = (g, x, y, r, lw, c) => { g.lineWidth = lw; g.strokeStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); };
// 彫りこんだ字。暗い字の右下に光のふちを出す
const carve = (g, s, x, y, px, dark, light, glow) => { g.save(); g.translate(x, y); g.scale(px / 100, px / 100); if (glow) { text(g, s, 3, 39, 100, "rgba(0,0,0,.5)", { al: "center" }); text(g, s, 0, 36, 100, glow, { al: "center" }); } else { text(g, s, 0.9, 37.2, 100, light, { al: "center" }); text(g, s, 0, 36, 100, dark, { al: "center" }); } g.restore(); };
const FLOOR = {
  // 墓地。苔むした敷石の辻。まわりは湿った土と枯れ草、うもれた墓の板
  haka(g, w, h, r, o) {
    const n = area(w, h), X = w / 2, Y = h / 2, R = ring(w, h); g.fillStyle = "#23273b"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 13 + 5 * n; i++) stainAt(g, r() * w, r() * h, 1 + r() * 1.9, 0.7 + r() * 1.3, pick(r, ["rgba(18,20,34,.5)", "rgba(50,56,82,.4)", "rgba(34,58,56,.42)"]));
    { const a = new Path2D(), b = new Path2D(); for (let i = 0; i < 150 * n; i++) { const q = r() < 0.5 ? a : b, x = r() * w, y = r() * h, s = 0.03 + r() * 0.07; q.moveTo(x + s, y); q.ellipse(x, y, s, s * 0.7, 0, 0, TAU); } g.fillStyle = "rgba(10,11,22,.55)"; g.fill(a); g.fillStyle = "rgba(98,106,142,.34)"; g.fill(b); }
    // うもれた墓の板
    for (let i = 0; i < 3 * n; i++) { const [x, y] = rim(r, w, h, 2.6); if (abs(x - X) < 1.9 || abs(y - Y) < 1.9 || x < 0.9 || x > w - 0.9 || y < 1 || y > h - 1) continue; g.save(); g.translate(x, y); g.rotate((r() - 0.5) * 0.7); slabs(g, [[[-0.42, -0.62], [0.4, -0.66], [0.46, 0.6], [-0.4, 0.64]]], { cols: ["#373c57"], hi: "#565d80", r }); g.globalAlpha = 0.75; carve(g, pick(r, ["無", "霊", "死"]), 0, 0, 0.6, "#1d2036", "#535a7c"); g.restore(); }
    const L = [...rows(-0.2, -0.2, w + 0.2, h + 0.2, r, { rh: [0.85, 1.2], lw: [0.95, 1.75], j: 0.13 })].filter((q) => { const [x, y] = mid(q), d = hypot(x - X, y - Y); return d < R + 0.25 || ((abs(x - X) < 1.25 || abs(y - Y) < 1.2) && r() < 0.93) || r() < 0.07; }).map((q) => inset(q, 0.07 + r() * 0.05));
    const all = slabs(g, L, { cols: ["#3b4160", "#343a56", "#41476a", "#393f5a"], hi: "#646c93", r, up: 0.04, down: 0.075 });
    // 石の欠けと苔
    g.save(); g.clip(all); for (let i = 0; i < 12 + 13 * n; i++) { const [x, y] = mid(pick(r, L)); stainAt(g, x + (r() - 0.5) * 1.1, y + 0.3 + r() * 0.3, 0.3 + r() * 0.5, 0.18 + r() * 0.24, "rgba(44,84,74,.62)"); } const S = []; for (let i = 0; i < 17 * n; i++) { const [x, y] = mid(pick(r, L)); crack(r, x - 0.4 + r() * 0.8, y - 0.3, 1.2 + (r() - 0.5) * 2, 0.4 + r() * 0.8, S, 0.16); } cracks(g, S, 0.075, "rgba(12,12,26,.75)"); g.translate(0.03, 0.035); cracks(g, S, 0.03, "rgba(140,150,196,.4)"); g.restore();
    seal(g, X, Y, R, o, "墓", "#22263c", "#5f678e", 12);
    { const G = [new Path2D(), new Path2D(), new Path2D()], D = new Path2D(); for (let i = 0; i < 42 * n; i++) { const [x, y] = r() < 0.75 ? rim(r, w, h, 2) : [r() * w, r() * h]; if (hypot(x - X, y - Y) < R + 0.3) continue; D.moveTo(x + 0.2, y); D.ellipse(x, y, 0.2, 0.07, 0, 0, TAU); for (let k = 0; k < 1 + r() * 2.4; k++) tuft(G[floor(r() * 3)], x + (r() - 0.5) * 0.3, y + (r() - 0.5) * 0.1, 0.26 + r() * 0.24, r); } g.fillStyle = "rgba(8,9,18,.5)"; g.fill(D); ["#3f5a50", "#58735f", "#4b5478"].forEach((c, i) => { g.fillStyle = c; g.fill(G[i]); }); }
    bones(g, w, h, r, 5 * n, "#8f96b4");
  },
  // 三途の川の河原。大きさのちがう玉石、濡れた砂、岸の彼岸花、小さな石積み
  kawa(g, w, h, r, o) {
    const n = area(w, h), half = 1.5 + (w > 17 ? 1 : w > 13 ? 0.5 : 0), Y = h / 2; g.fillStyle = "#17323b"; g.fillRect(0, 0, w, h); for (let i = 0; i < 20 * n; i++) stainAt(g, r() * w, r() * h, 0.9 + r() * 1.7, 0.5 + r(), pick(r, ["rgba(12,30,37,.55)", "rgba(40,78,88,.4)", "rgba(28,66,62,.45)"]));
    // 流れの跡がついた砂
    g.lineWidth = 0.035; for (let i = 0; i < 26 * n; i++) { const x = r() * w, y = r() * h, L = 1 + r() * 2.4; g.strokeStyle = i % 2 ? "rgba(110,164,174,.2)" : "rgba(6,18,24,.4)"; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + L * 0.3, y - 0.12, x + L * 0.6, y + 0.14, x + L, y); g.stroke(); }
    // 岸。水ぎわほど濡れて暗い
    for (const s of [-1, 1]) { const y0 = Y + s * half; fadeTo(g, 0, s < 0 ? y0 - 1.3 : y0, w, 1.3, s < 0 ? ["rgba(6,20,28,0)", "rgba(6,20,28,.7)"] : ["rgba(6,20,28,.7)", "rgba(6,20,28,0)"]); }
    const P = []; for (let i = 0; i < 1150 * n; i++) { const y = r() * h, d = abs(y - Y) - half; if (d < 0.1) continue; const near = max(0, 1 - d / 2.2), a = r() < 0.035 ? 0.28 + r() * 0.24 : 0.05 + r() ** 2 * 0.2; if (r() > 0.22 + near * 0.78) continue; P.push([r() * w, y, a, r() * 3]); }
    P.sort((a, b) => a[2] - b[2]); { const D = new Path2D(), H = new Path2D(), T = [0, 1, 2, 3].map(() => new Path2D()); for (const [x, y, a, t] of P) { D.moveTo(x + 0.05 + a * 1.06, y + 0.07); D.ellipse(x + 0.05, y + 0.07, a * 1.06, a * 0.74, 0, 0, TAU); }
      g.fillStyle = "rgba(5,16,22,.62)"; g.fill(D); for (const [x, y, a, t] of P) { const c = ["#2f5964", "#274b56", "#3b6975", "#33525c"][floor(t * 1.33)]; if (a < 0.26) { const q = T[floor(t * 1.33)]; q.moveTo(x + a, y); q.ellipse(x, y, a, a * 0.7, 0, 0, TAU); H.moveTo(x - a * 0.6, y - a * 0.1); H.quadraticCurveTo(x - a * 0.3, y - a * 0.62, x + a * 0.3, y - a * 0.5); } }
      T.forEach((q, i) => { g.fillStyle = ["#2f5964", "#274b56", "#3b6975", "#33525c"][i]; g.fill(q); }); g.lineWidth = 0.035; g.strokeStyle = "rgba(168,214,222,.36)"; g.stroke(H);
      for (const [x, y, a, t] of P) if (a >= 0.26) { const q = new Path2D(); lump(q, x, y, a * 1.1, a * 0.78, r, 8, 0.18); g.fillStyle = "#0d242c"; g.lineWidth = 0.045; g.strokeStyle = "rgba(5,14,20,.6)"; g.stroke(q); g.fillStyle = ["#24464f", "#203f49", "#29505a"][floor(t)]; g.fill(q); g.save(); g.clip(q); stainAt(g, x + a * 0.4, y + a * 0.5, a, a * 0.6, "rgba(10,26,34,.6)"); stainAt(g, x - a * 0.4, y - a * 0.35, a * 0.75, a * 0.38, "rgba(92,142,152,.34)"); if (t > 1.6) stainAt(g, x + a * 0.2, y - a * 0.3, a * 0.6, a * 0.3, "rgba(58,110,78,.7)"); g.restore(); } }
    // 石積み。上から見た小さな塔
    for (let i = 0; i < 7 * n; i++) { const [x, y] = rim(r, w, h, 1.6); if (abs(y - Y) < half + 0.7) continue; for (const [d, s, c] of [[0, 0.3, "#2c505b"], [-0.08, 0.22, "#3d6b77"], [-0.15, 0.14, "#578793"]]) { g.fillStyle = "rgba(5,16,22,.7)"; g.beginPath(); g.ellipse(x + 0.04, y + d + 0.06, s * 1.1, s * 0.8, 0, 0, TAU); g.fill(); g.fillStyle = c; g.beginPath(); g.ellipse(x, y + d, s, s * 0.7, r() * 0.6, 0, TAU); g.fill(); } }
    for (let i = 0; i < 26 * n; i++) { const [x, y] = rim(r, w, h, 1.2); if (abs(y - Y) < half + 0.5) continue; higan(g, x, y, 0.8 + r() * 0.35); }
    if (o) for (const y of [(Y - half) * 0.5, h - (Y - half) * 0.5]) carve(g, o[3], w / 2, y, min(3.2, (Y - half) * 0.7), "", "", o[2]);
  },
  // 地獄。六角に割れた黒い岩。ふちほど割れ目の奥が赤い
  goku(g, w, h, r, o) {
    const n = area(w, h), X = w / 2, Y = h / 2, R = ring(w, h), edge = (x, y) => max(abs(x - X) / X, abs(y - Y) / Y); g.fillStyle = "#1a060c"; g.fillRect(0, 0, w, h);
    // 割れ目の奥の溶岩
    { const q = g.createRadialGradient(X, Y, R * 0.9, X, Y, hypot(X, Y)); q.addColorStop(0, "#2c090e"); q.addColorStop(0.45, "#5e1610"); q.addColorStop(0.75, "#a03212"); q.addColorStop(1, "#c4541c"); g.fillStyle = q; g.fillRect(0, 0, w, h); }
    const L = hexes(w, h, 0.92, r() * 90), A = L.map((q) => { const [x, y] = mid(q), e = edge(x, y); return inset(q, 0.045 + max(0, e - 0.4) * 0.19 * (0.5 + r())); });
    slabs(g, A, { cols: ["#3d121b", "#35101a", "#45161f", "#2f0e17"], hi: "#752a30", lo: "rgba(14,2,6,.85)", r, k: 0.16, up: 0.045, down: 0.08, ink: "rgba(10,2,6,.8)", lw: 0.045 });
    // 岩の中の段と細いひび
    { const D = new Path2D(), U = new Path2D(), S = []; for (const q of A) { if (r() < 0.4) continue; const [x, y] = mid(q), I = q.map(([a, b]) => [x + (a - x) * 0.62 - 0.03, y + (b - y) * 0.6 - 0.03]); soft(r() < 0.5 ? D : U, I, 0.2); if (r() < 0.5) crack(r, ...pick(r, q).map((v, i) => v * 0.85 + [x, y][i] * 0.15), atan2(y - q[0][1], x - q[0][0]) + r() * 2, 0.5 + r() * 0.5, S, 0.17); } g.fillStyle = "rgba(20,3,9,.3)"; g.fill(D); g.fillStyle = "rgba(150,62,58,.13)"; g.fill(U); cracks(g, S, 0.08, "rgba(12,2,6,.8)"); }
    seal(g, X, Y, R, o, "獄", "#1b050c", "#8a3a36", 8); bones(g, w, h, r, 7 * n, "#a0686a");
    { const q = new Path2D(); for (let i = 0; i < 120 * n; i++) { const [x, y] = rim(r, w, h, 3), s = 0.02 + r() * 0.03; q.moveTo(x + s, y); q.arc(x, y, s, 0, TAU); } g.fillStyle = "rgba(255,132,60,.42)"; g.fill(q); }
  },
  // 鳥居の社。切石の参道と、筋をつけた砂利。散ったもみじ
  torii(g, w, h, r, o) {
    const n = area(w, h), X = w / 2, Y = h / 2, R = ring(w, h), hw = 1.55; g.fillStyle = "#2b2044"; g.fillRect(0, 0, w, h);
    // 砂利の筋。角の石をまわる波
    for (const [sx, sy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const x0 = sx ? X + hw : 0, y0 = sy ? Y + hw : 0, cx = sx ? w * 0.86 : w * 0.14, cy = sy ? h * 0.87 : h * 0.13; g.save(); g.beginPath(); g.rect(x0, y0, X - hw, Y - hw); g.clip(); for (let d = 0.7, k = 0; d < 10; d += 0.21, k++) arcs(g, cx, cy, d, 0.09, k % 2 ? "rgba(98,78,146,.34)" : "rgba(18,11,34,.42)"); g.restore(); }
    { const a = new Path2D(), b = new Path2D(); for (let i = 0; i < 620 * n; i++) { const x = r() * w, y = r() * h, s = 0.022 + r() * 0.035, q = r() < 0.5 ? a : b; q.moveTo(x + s, y); q.arc(x, y, s, 0, TAU); } g.fillStyle = "rgba(16,9,30,.45)"; g.fill(a); g.fillStyle = "rgba(154,132,204,.32)"; g.fill(b); }
    for (const [x, y] of [[0.14, 0.13], [0.86, 0.13], [0.14, 0.87], [0.86, 0.87]]) { const a = x * w, b = y * h; stainAt(g, a, b + 0.05, 0.8, 0.62, "rgba(40,66,58,.85)"); const q = new Path2D(); lump(q, a, b, 0.46, 0.34, r, 8, 0.2); g.lineWidth = 0.05; g.strokeStyle = "rgba(10,5,20,.6)"; g.stroke(q); g.fillStyle = "#3a2e58"; g.fill(q); g.save(); g.clip(q); stainAt(g, a - 0.14, b - 0.14, 0.34, 0.2, "rgba(110,94,156,.4)"); stainAt(g, a + 0.2, b + 0.2, 0.4, 0.24, "rgba(18,10,34,.6)"); g.restore(); }
    const L = []; const lay = (x0, y0, x1, y1, side) => { for (const q of side ? rows(y0, x0, y1, x1, r, { rh: [0.98, 1.06], lw: [1.2, 1.9], j: 0 }).map((q) => q.map(([a, b]) => [b, a])) : rows(x0, y0, x1, y1, r, { rh: [0.98, 1.06], lw: [1.2, 1.9], j: 0 })) L.push(inset(q, 0.035)); };
    lay(X - hw, 0, X + hw, Y - hw, 0); lay(X - hw, Y + hw, X + hw, h, 0); lay(0, Y - hw, X - hw, Y + hw, 1); lay(X + hw, Y - hw, w, Y + hw, 1); lay(X - hw, Y - hw, X + hw, Y + hw, 0);
    g.fillStyle = "#140c26"; g.fillRect(X - hw - 0.1, 0, hw * 2 + 0.2, h); g.fillRect(0, Y - hw - 0.1, w, hw * 2 + 0.2); slabs(g, L, { cols: ["#493a6b", "#403260", "#514274", "#453768"], hi: "#8671b4", r, k: 0.06, up: 0.035, down: 0.05 });
    // 縁石
    for (const s of [-1, 1]) for (const [a, b, c, d] of [[X + s * (hw + 0.1) - 0.1, 0, 0.2, Y - hw], [X + s * (hw + 0.1) - 0.1, Y + hw, 0.2, Y - hw], [0, Y + s * (hw + 0.1) - 0.1, X - hw, 0.2], [X + hw, Y + s * (hw + 0.1) - 0.1, X - hw, 0.2]]) { g.fillStyle = "#6d5a99"; g.fillRect(a, b, c, d); g.fillStyle = "rgba(190,170,232,.3)"; g.fillRect(a, b, c, 0.045); g.lineWidth = 0.045; g.strokeStyle = "rgba(12,6,24,.8)"; g.strokeRect(a, b, c, d); }
    { const S = []; for (let i = 0; i < 12 * n; i++) { const [x, y] = mid(pick(r, L)); crack(r, x, y, r() * 6, 0.5 + r() * 0.7, S, 0.17); } cracks(g, S, 0.06, "rgba(16,8,32,.7)"); for (let i = 0; i < 16 * n; i++) { const [x, y] = mid(pick(r, L)); stainAt(g, x + (r() - 0.5) * 1.4, y + 0.46, 0.4, 0.13, "rgba(48,84,70,.55)"); } }
    seal(g, X, Y, R, o, "", "#2a1e46", "#8f79bf", 0);
    for (let i = 0; i < 46 * n; i++) { const [x, y] = r() < 0.7 ? rim(r, w, h, 2.2) : [r() * w, r() * h]; g.save(); g.translate(x, y); g.rotate(r() * 6); const s = 0.42 + r() * 0.22; g.globalAlpha = 0.68; g.drawImage(maple(i % 3), -s / 2, -s / 2, s, s); g.restore(); }
  },
  // 祭りの舞台。まわりは磨いた板、中は畳。黒い縁に金の柄
  hozuki(g, w, h, r, o) {
    const n = area(w, h), X = w / 2, Y = h / 2, R = ring(w, h), m = 0.95; g.fillStyle = "#12150f"; g.fillRect(0, 0, w, h);
    const B = (x0, y0, x1, y1, up) => { const L = up ? rows(y0, x0, y1, x1, r, { rh: [m / 2, m / 2], lw: [2.2, 4], j: 0 }).map((q) => q.map(([a, b]) => [b, a])) : rows(x0, y0, x1, y1, r, { rh: [m / 2, m / 2], lw: [2.2, 4], j: 0 }); slabs(g, L.map((q) => inset(q, 0.02)), { cols: ["#3b3323", "#342d20", "#433a27"], hi: "#6a5a3a", r, k: 0.03, up: 0.028, down: 0.035 }); const N = new Path2D(), V = new Path2D(); for (const q of L) { const a = q[0], c = q[2], x0 = min(a[0], c[0]), x1 = max(a[0], c[0]), y0 = min(a[1], c[1]), y1 = max(a[1], c[1]); for (const [x, y] of up ? [[(x0 + x1) / 2, y0 + 0.14], [(x0 + x1) / 2, y1 - 0.14]] : [[x0 + 0.14, (y0 + y1) / 2], [x1 - 0.14, (y0 + y1) / 2]]) { N.moveTo(x + 0.05, y); N.arc(x, y, 0.05, 0, TAU); } for (const k of [0.3, 0.68]) if (up) { const x = x0 + (x1 - x0) * k; V.moveTo(x, y0 + 0.3); V.bezierCurveTo(x + 0.08, y0 + 0.9, x - 0.08, y1 - 0.9, x, y1 - 0.3); } else { const y = y0 + (y1 - y0) * k; V.moveTo(x0 + 0.3, y); V.bezierCurveTo(x0 + 0.9, y + 0.08, x1 - 0.9, y - 0.08, x1 - 0.3, y); } } g.lineWidth = 0.03; g.strokeStyle = "rgba(16,12,8,.55)"; g.stroke(V); g.fillStyle = "#15110b"; g.fill(N); };
    B(0, 0, w, m); B(0, h - m, w, h); B(0, m, m, h - m, 1); B(w - m, m, w, h - m, 1);
    const iw = w - m * 2, ih = h - m * 2, a = round(iw / 3), b = round(ih / 3), bw = iw / a, bh = ih / b, M = []; for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) { const x = m + i * bw, y = m + j * bh, up = (i + j) % 2; for (const k of [0, 1]) M.push(up ? [x + (k * bw) / 2, y, bw / 2, bh, 1] : [x, y + (k * bh) / 2, bw, bh / 2, 0]); }
    const E = new Path2D(), T = [new Path2D(), new Path2D()]; g.fillStyle = "#0c130e"; g.fillRect(m - 0.06, m - 0.06, iw + 0.12, ih + 0.12);
    for (const [x, y, u, v, up] of M) { const q = 0.03, k = r(); g.fillStyle = up ? pick(r, ["#2a4632", "#2d4a35"]) : pick(r, ["#325139", "#2f4d37"]); g.fillRect(x + q, y + q, u - q * 2, v - q * 2); if (up) for (let s = y + 0.1; s < y + v - 0.05; s += 0.1) { T[0].moveTo(x + 0.16, s); T[0].lineTo(x + u - 0.16, s); } else for (let s = x + 0.1; s < x + u - 0.05; s += 0.1) { T[1].moveTo(s, y + 0.16); T[1].lineTo(s, y + v - 0.16); } if (up) { E.rect(x + q, y + q, 0.13, v - q * 2); E.rect(x + u - q - 0.13, y + q, 0.13, v - q * 2); } else { E.rect(x + q, y + q, u - q * 2, 0.13); E.rect(x + q, y + v - q - 0.13, u - q * 2, 0.13); } }
    g.lineWidth = 0.035; g.strokeStyle = "rgba(10,24,16,.32)"; g.stroke(T[0]); g.stroke(T[1]); g.save(); g.translate(0.035, 0.035); g.strokeStyle = "rgba(150,190,130,.1)"; g.stroke(T[0]); g.stroke(T[1]); g.restore(); g.fillStyle = "#101a16"; g.fill(E);
    { const q = new Path2D(); for (const [x, y, u, v, up] of M) for (const s of [0.095, (up ? u : v) - 0.095]) for (let k = 0.3; k < (up ? v : u) - 0.2; k += 0.34) { const c = up ? x + s : x + k, d = up ? y + k : y + s; q.moveTo(c, d - 0.04); q.lineTo(c + 0.04, d); q.lineTo(c, d + 0.04); q.lineTo(c - 0.04, d); q.closePath(); } g.fillStyle = "rgba(186,150,66,.62)"; g.fill(q); }
    // すれた跡と、こぼれた紙吹雪
    for (let i = 0; i < 12 * n; i++) stainAt(g, m + r() * iw, m + r() * ih, 0.5 + r() * 1.1, 0.3 + r() * 0.6, pick(r, ["rgba(110,130,80,.16)", "rgba(10,20,14,.34)"])); for (let i = 0; i < 60 * n; i++) { const [x, y] = rim(r, w, h, 2.2); g.save(); g.translate(x, y); g.rotate(r() * 6); g.fillStyle = pick(r, ["rgba(170,52,48,.6)", "rgba(178,144,66,.6)", "rgba(168,170,150,.45)"]); g.fillRect(-0.06, -0.035, 0.12, 0.07); g.restore(); }
    seal(g, X, Y, R, o, "祭", "#1a2c20", "#7f9a68", 0, "rgba(150,40,40,.5)");
  },
};
// まんなかの紋。輪と、まわりの花びら(n枚)か巴、彫った字
let bare = false; // 力の見本では、紋を彫らない
function seal(g, x, y, R, o, s, dark, light, n, paint) {
  if (bare) return;
  g.save(); g.lineCap = "round"; const c = o?.[2], A = c ? 0.42 : 0.62; g.globalAlpha = A;
  if (paint && !c) { g.lineWidth = 0.34; g.strokeStyle = paint; g.beginPath(); g.arc(x, y, R, 0, TAU); g.stroke(); }
  arcs(g, x + 0.03, y + 0.05, R, 0.2, c ? "rgba(0,0,0,.5)" : light); arcs(g, x, y, R, 0.2, c || dark); for (let i = 0; i < n; i++) { const a = (i / n) * TAU, q = (u, v) => [x + cos(a + u) * v, y + sin(a + u) * v], d = new Path2D(); soft(d, [q(-0.08, R - 0.3), q(0.08, R - 0.3), q(0.05, R - 0.62), q(-0.05, R - 0.62)], 0.2); g.fillStyle = c || dark; g.fill(d); }
  if (!s && !c) { // 三つ巴
    for (const [dx, col] of [[0.05, light], [0, dark]]) for (let i = 0; i < 3; i++) { g.save(); g.translate(x + dx, y + dx * 1.2); g.rotate((i * TAU) / 3); const k = R * 0.36; g.beginPath(); g.arc(0, -k, k * 0.62, PI * 0.9, PI * 2.45); g.bezierCurveTo(k * 0.1, -k * 0.3, k * 1.1, -k * 0.1, k * 1.62, -k * 1.1); g.bezierCurveTo(k * 1.75, k * 0.55, k * 0.3, k * 0.75, -k * 0.59, -k * 0.82); g.closePath(); g.fillStyle = col; g.fill(); g.restore(); }
  } else carve(g, o?.[3] || s, x, y, R * (n ? 1.05 : 1.2), dark, light, c); g.restore();
}
function bones(g, w, h, r, n, c) { for (let i = 0; i < n; i++) { const [x, y] = rim(r, w, h, 1.4); g.save(); g.translate(x, y); g.rotate(r() * 6); for (const [d, col] of [[0.04, "rgba(8,4,12,.6)"], [0, c]]) { g.fillStyle = col; g.beginPath(); g.moveTo(-0.17, -0.035 + d); g.lineTo(0.17, -0.03 + d); g.lineTo(0.17, 0.035 + d); g.lineTo(-0.17, 0.03 + d); for (const s of [-1, 1]) for (const t of [-1, 1]) { g.moveTo(s * 0.19 + 0.06, t * 0.05 + d); g.arc(s * 0.19, t * 0.05 + d, 0.06, 0, TAU); } g.fill(); } g.restore(); } }
// 彼岸花
export function higan(g, x, y, s = 1, c = "#a82a3e", d = "#1e5440") { g.save(); g.translate(x, y); g.scale(s, s); g.lineCap = "round"; g.lineWidth = 0.055; g.strokeStyle = d; g.beginPath(); g.moveTo(0, 0.3); g.quadraticCurveTo(0.04, 0.1, 0, -0.1); g.stroke(); for (const [lw, k] of [[0.1, "rgba(8,6,12,.75)"], [0.045, c]]) { g.lineWidth = lw; g.strokeStyle = k; g.beginPath(); for (let i = 0; i < 9; i++) { const a = PI + (i / 8) * PI; g.moveTo(0, -0.1); g.quadraticCurveTo(cos(a) * 0.2, -0.1 + sin(a) * 0.06, cos(a) * 0.26, -0.2 + sin(a) * 0.2); } g.stroke(); } g.restore(); }
const GLOW = { haka: "150,172,255", kawa: "130,226,240", goku: "255,130,84", torii: "206,166,255", hozuki: "255,208,130" };
const GRAY = { haka: 0.1, kawa: 0.15, goku: 0.16, torii: 0.3, hozuki: 0.32 }; // 色を抜く量
// 床に焼きこむ。最後に、まんなかを明るく、ふちを暗くする。o: 異変 [名前, ひとこと, 色, 字]
export function floorOf(g, id, w, h, r, o, plain) {
  g.save(); g.lineCap = g.lineJoin = "round"; bare = plain; FLOOR[id](g, w, h, r, o); rough(g, 0, 0, w, h, 0.85); g.save(); g.globalCompositeOperation = "saturation"; g.globalAlpha = GRAY[id]; g.fillStyle = "#777"; g.fillRect(0, 0, w, h); g.restore(); if (o) { g.globalCompositeOperation = "soft-light"; g.globalAlpha = 0.5; g.fillStyle = o[2]; g.fillRect(0, 0, w, h); g.globalAlpha = 1; } g.restore();
  g.save(); const R = hypot(w, h) / 2, q = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, R); q.addColorStop(0, `rgba(${GLOW[id]},.13)`); q.addColorStop(0.5, `rgba(${GLOW[id]},.03)`); q.addColorStop(0.72, "rgba(9,4,10,.1)"); q.addColorStop(1, "rgba(9,4,10,.56)"); g.fillStyle = q; g.fillRect(0, 0, w, h);
  // 縁の内がわの落ち影
  for (const [x, y, u, v, L, s] of [[0, 0, w, 0.7, ["rgba(6,2,8,.55)", "rgba(6,2,8,0)"], 0], [0, 0, 0.5, h, ["rgba(6,2,8,.45)", "rgba(6,2,8,0)"], 1], [w - 0.3, 0, 0.3, h, ["rgba(6,2,8,0)", "rgba(6,2,8,.35)"], 1]]) fadeTo(g, x, y, u, v, L, s); g.restore();
}
