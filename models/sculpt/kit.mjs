// 立体を彫る道具。形は「面までの距離」の式で持ち、足す・けずる・なめらかにつなぐ
// 向き: x 右、y 上(足もとが0)、z 手前(顔の向き)。目盛りは2Dの絵と同じ(背およそ330、顔のまんなか y=256)
const { abs, min, max, hypot, sin, cos, atan2, PI, ceil, floor, sqrt } = Math;
export const cl = (x, a = 0, b = 1) => max(a, min(b, x)), mix = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { const k = cl((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const smin = (a, b, k) => { if (!k) return a < b ? a : b; const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * 0.25; };
const far = (b, x, y, z) => hypot(max(b[0] - x, 0, x - b[3]), max(b[1] - y, 0, y - b[4]), max(b[2] - z, 0, z - b[5]));
const uniB = (L) => L.reduce((a, s) => [min(a[0], s.b[0]), min(a[1], s.b[1]), min(a[2], s.b[2]), max(a[3], s.b[3]), max(a[4], s.b[4]), max(a[5], s.b[5])], [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]);
const grow = (b, r) => [b[0] - r, b[1] - r, b[2] - r, b[3] + r, b[4] + r, b[5] + r];

export class Sol {
  constructor(f, b) { this.f = f; this.b = b; }
  add(k, ...L) { if (typeof k !== "number") { L.unshift(k); k = 0; } return uni(k, this, ...L); }          // 足す。k: つなぎ目のなめらかさ
  cut(o, k = 0) { const a = this.f, c = o.f, B = o.b; return new Sol((x, y, z) => { const d = a(x, y, z), q = far(B, x, y, z); return q > k && -q < d - k ? d : -smin(-d, c(x, y, z), k); }, this.b); } // けずる
  and(o, k = 0) { const a = this.f, c = o.f; return new Sol((x, y, z) => -smin(-a(x, y, z), -c(x, y, z), k), this.b); }   // 重なりだけ残す
  at(x, y, z, rx = 0, ry = 0, rz = 0, s = 1) { // 置く。回す順は z → x → y
    const [cx, sx, cy, sy, cz, sz] = [cos(rx), sin(rx), cos(ry), sin(ry), cos(rz), sin(rz)], M = [cy * cz + sy * sx * sz, -cy * sz + sy * sx * cz, sy * cx, cx * sz, cx * cz, -sx, -sy * cz + cy * sx * sz, sy * sz + cy * sx * cz, cy * cx], a = this.f, q = this.b, C = [];
    for (let i = 0; i < 8; i++) { const p = [q[i & 1 ? 3 : 0] * s, q[i & 2 ? 4 : 1] * s, q[i & 4 ? 5 : 2] * s]; C.push([0, 1, 2].map((r) => M[r * 3] * p[0] + M[r * 3 + 1] * p[1] + M[r * 3 + 2] * p[2] + [x, y, z][r])); }
    const R = new Sol((X, Y, Z) => { X -= x; Y -= y; Z -= z; return a((M[0] * X + M[3] * Y + M[6] * Z) / s, (M[1] * X + M[4] * Y + M[7] * Z) / s, (M[2] * X + M[5] * Y + M[8] * Z) / s) * s; }, [0, 1, 2].map((k) => min(...C.map((c) => c[k]))).concat([0, 1, 2].map((k) => max(...C.map((c) => c[k])))));
    const g = this.geo, rot = (p) => [0, 1, 2].map((k) => M[k * 3] * p[0] + M[k * 3 + 1] * p[1] + M[k * 3 + 2] * p[2]); if (g) R.geo = { ...g, D: g.D.map((p) => rot(p).map((v, k) => v * s + [x, y, z][k])), r: g.r.map((v) => v * s), up: rot(g.up) }; return R;
  }
  flip() { const a = this.f, b = this.b, R = new Sol((x, y, z) => a(-x, y, z), [-b[3], b[1], b[2], -b[0], b[4], b[5]]), g = this.geo, m = (p) => [-p[0], p[1], p[2]]; if (g) R.geo = { ...g, D: g.D.map(m), up: m(g.up) }; return R; } // 左右を返す
  mir(k = 0) { return uni(k, this, this.flip()); }   // 左右対称に2つ
  fat(r) { const a = this.f; return new Sol((x, y, z) => a(x, y, z) - r, grow(this.b, max(0, r))); } // 太らせる
  hollow(t) { const a = this.f; return new Sol((x, y, z) => { const d = a(x, y, z); return max(d, -d - t); }, this.b); } // 中をくりぬき、厚さ t の皮だけ残す
  bump(fn, r = 3) { const a = this.f; return new Sol((x, y, z) => { const d = a(x, y, z); return d > r * 4 || d < -r * 4 ? d : d - fn(x, y, z); }, grow(this.b, r)); } // 表面をふくらませる量(しわ、毛並み)
  warp(fn, pad = 0) { const a = this.f; return new Sol((x, y, z) => a(...fn(x, y, z)), grow(this.b, pad)); } // 曲げる。fn: いまの場所 → 元の場所
}
// まとめて足す。k: なめらかさ
export function uni(k, ...L) { if (typeof k !== "number") { L.unshift(k); k = 0; } L = L.flat(9).filter(Boolean); const n = L.length; return new Sol((x, y, z) => { let d = 1e9; for (let i = 0; i < n; i++) { const s = L[i], q = far(s.b, x, y, z); if (q > k && q > d + k) continue; if (d === 1e9 && q > 60) { d = min(d, q + 20); continue; } d = smin(d, s.f(x, y, z), k); } return d; }, grow(uniB(L), k * 0.3)); }
/* ---- もとの形 ---- */
// だ円の玉
export const ell = (x, y, z, a, b = a, c = a) => new Sol((X, Y, Z) => { X -= x; Y -= y; Z -= z; const k = hypot(X / a, Y / b, Z / c), q = hypot(X / (a * a), Y / (b * b), Z / (c * c)); return q < 1e-9 ? -min(a, b, c) : (k * (k - 1)) / q; }, [x - a, y - b, z - c, x + a, y + b, z + c]);
// 角の丸い箱。a b c は半分の長さ、r は角
export const box = (x, y, z, a, b, c, r = 2) => new Sol((X, Y, Z) => { const u = abs(X - x) - a + r, v = abs(Y - y) - b + r, w = abs(Z - z) - c + r; return hypot(max(u, 0), max(v, 0), max(w, 0)) + min(max(u, v, w), 0) - r; }, [x - a, y - b, z - c, x + a, y + b, z + c]);
const curve = (P, n) => { if (P.length === 2) return P.length && Array.from({ length: n + 1 }, (_, i) => P[0].map((v, k) => mix(v, P[1][k], i / n))); const L = [], m = P.length - 1; for (let i = 0; i <= n; i++) { const t = (i / n) * m, j = min(m - 1, floor(t)), u = t - j, a = P[j], b = P[j + 1], p = P[j - 1] || a.map((v, k) => 2 * v - b[k]), q = P[j + 2] || b.map((v, k) => 2 * v - a[k]); L.push(a.map((v, k) => 0.5 * (2 * v + (b[k] - p[k]) * u + (2 * p[k] - 5 * v + 4 * b[k] - q[k]) * u * u + (3 * v - p[k] - 3 * b[k] + q[k]) * u * u * u))); } return L; };
export { curve };
// 芯の線にそった、太さの変わる筒。腕、指、角、毛束、しっぽ、鼻、くちばし、首。
// P: 通る点、R: その場所の太さ(配列は等間隔、または t→太さ)。flat: 0〜1で平たく、up: 平たくする向き。n: 区切りの数
export function tube(P, R, { flat = 1, up = [0, 0, 1], n = P.length < 3 ? 1 : (P.length - 1) * 4, edge = 0, q = 0 } = {}) {
  const C = curve(P, n), r = typeof R === "function" ? R : (t) => { const a = Array.isArray(R) ? R : [R, R], u = t * (a.length - 1), j = min(a.length - 2, floor(u)); return mix(a[j], a[j + 1], u - j); }, m = P.length === 2 && Array.isArray(R) && R.length > 2 ? max(n, (R.length - 1) * 3) : n, D = m === n ? C : curve(P, m), S = [], rr = D.map((_, i) => max(0.05, r(i / m)));
  for (let i = 0; i < m; i++) { const a = D[i], b = D[i + 1], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l2 = max(1e-9, d[0] ** 2 + d[1] ** 2 + d[2] ** 2), l = sqrt(l2), t = d.map((v) => v / l), dt = up[0] * t[0] + up[1] * t[1] + up[2] * t[2]; let u = up.map((v, k) => v - t[k] * dt); const ul = hypot(...u) || 1; u = u.map((v) => v / ul); S.push([...a, ...d, l2, rr[i], rr[i + 1], ...u]); }
  const M = max(...rr), B = D.reduce((q, p) => [min(q[0], p[0]), min(q[1], p[1]), min(q[2], p[2]), max(q[3], p[0]), max(q[4], p[1]), max(q[5], p[2])], [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]), nS = S.length;
  const out = new Sol((x, y, z) => { let best = 1e9; for (let i = 0; i < nS; i++) { const s = S[i], px = x - s[0], py = y - s[1], pz = z - s[2], h = cl((px * s[3] + py * s[4] + pz * s[5]) / s[6]), dx = px - s[3] * h, dy = py - s[4] * h, dz = pz - s[5] * h, q = s[7] + (s[8] - s[7]) * h; let d; if (flat === 1) d = sqrt(dx * dx + dy * dy + dz * dz) - q; else { const v = dx * s[9] + dy * s[10] + dz * s[11], e = sqrt(max(0, dx * dx + dy * dy + dz * dz - v * v)), k = hypot(e, v / flat); d = k < 1e-6 ? -q * flat : (k - q) * (hypot(e, v) / k); } if (d < best) best = d; } return best; }, grow(B, M)); const K = max(6, m); const E = curve(P, K); out.geo = { D: E, r: E.map((_, i) => max(0.05, r(i / K))), up, flat, edge, q }; return out;
}
// 左右に1つずつ。配列で返す(部品に配列を渡せば、1本ずつ墨のふちがつく)
export const both = (...L) => L.flat(9).flatMap((s) => [s, s.flip()]);
// 高さごとの断面をつないだ形。顔、胴、すその広い服。L: [y, 横, 前, 後ろ, まんなかx, まんなかz, 角ばり(2=だ円、3〜4=四角ぎみ)]。r: 上下の端の丸み
export function loft(L, r = 6) {
  L = [...L].sort((a, b) => a[0] - b[0]).map((q) => [q[0], q[1], q[2] ?? q[1], q[3] ?? q[2] ?? q[1], q[4] || 0, q[5] || 0, q[6] || 2]); const n = L.length, y0 = L[0][0], y1 = L[n - 1][0];
  const T = 256, tab = []; for (let i = 0; i <= T; i++) { const y = mix(y0, y1, i / T); let j = 0; while (j < n - 2 && y > L[j + 1][0]) j++; const a = L[j], b = L[j + 1], h = b[0] - a[0], u = (y - a[0]) / h, p = L[j - 1], q = L[j + 2], o = []; for (let k = 1; k < 7; k++) { const sl = (b[k] - a[k]) / h, lim = (m, s) => (m * s <= 0 ? 0 : abs(m) > 3 * abs(s) ? 3 * s : m); let ma = p ? (b[k] - p[k]) / (b[0] - p[0]) : sl, mb = q ? (q[k] - a[k]) / (q[0] - a[0]) : sl; if (k < 4) { ma = p ? lim(ma, sl) : sl; mb = q ? lim(mb, sl) : sl; } const u2 = u * u, u3 = u2 * u; o.push((2 * u3 - 3 * u2 + 1) * a[k] + (u3 - 2 * u2 + u) * h * ma + (3 * u2 - 2 * u3) * b[k] + (u3 - u2) * h * mb); } tab.push(o); }
  let X = 0, F = 0, K = 0; for (const o of tab) { X = max(X, abs(o[3]) + o[0]); F = max(F, o[4] + o[1]); K = max(K, o[2] - o[4]); }
  const rad = (x, y, z) => { const v = cl((y - y0) / (y1 - y0)) * T, i = min(T - 1, floor(v)), u = v - i, a = tab[i], b = tab[i + 1], g = (k) => a[k] + (b[k] - a[k]) * u, dx = x - g(3), dz = z - g(4), rx = g(0), rz = dz > 0 ? g(1) : g(2), p = g(5), q = p < 2.02 ? hypot(dx / rx, dz / rz) : (abs(dx / rx) ** p + abs(dz / rz) ** p) ** (1 / p); return q < 1e-6 ? -min(rx, rz) : (1 - 1 / q) * hypot(dx, dz); };
  return new Sol((x, y, z) => { let d = rad(x, y, z); if (abs(d) < 40) { const s = (rad(x, min(y1, y + 1.5), z) - rad(x, max(y0, y - 1.5), z)) / 3; d /= sqrt(1 + s * s); } const e = max(y0 - y, y - y1), A = d + r, E = e + r; return hypot(max(A, 0), max(E, 0)) + min(max(A, E), 0) - r; }, [-X, y0, -K, X, y1, F]);
}
/* ---- 絵の線から ---- */
// 2Dの絵と同じ書き方の線(下向きがプラス)を、上向きがプラスの点の並びにする
export function path(d, step = 0) {
  const T = d.match(/[a-zA-Z]|-?[\d.]+(?:e-?\d+)?/g), P = []; let i = 0, c = "", x = 0, y = 0; const N = () => +T[i++], put = (a, b) => { P.push([a, -b]); x = a; y = b; };
  while (i < T.length) { if (/[a-zA-Z]/.test(T[i])) c = T[i++]; const r = c === c.toLowerCase(), ox = r ? x : 0, oy = r ? y : 0; switch (c.toUpperCase()) { case "M": case "L": put(ox + N(), oy + N()); if (c === "M") c = "L"; if (c === "m") c = "l"; break; case "H": put(ox + N(), y); break; case "V": put(x, oy + N()); break; case "Z": break;
    case "Q": case "C": { const q = c.toUpperCase() === "Q", a = [N(), N()], b = q ? null : [N(), N()], e = [N(), N()], S = [x, y], A = [ox + a[0], oy + a[1]], E = [ox + e[0], oy + e[1]], B = b ? [ox + b[0], oy + b[1]] : null, n = max(3, ceil(hypot(E[0] - S[0], E[1] - S[1]) / 5)); for (let k = 1; k <= n; k++) { const t = k / n, u = 1 - t; if (q) put(u * u * S[0] + 2 * u * t * A[0] + t * t * E[0], u * u * S[1] + 2 * u * t * A[1] + t * t * E[1]); else put(u ** 3 * S[0] + 3 * u * u * t * A[0] + 3 * u * t * t * B[0] + t ** 3 * E[0], u ** 3 * S[1] + 3 * u * u * t * A[1] + 3 * u * t * t * B[1] + t ** 3 * E[1]); } break; } default: throw new Error("線の記号 " + c); } }
  return P;
}
const poly = (P) => { const n = P.length; return (x, y) => { let d = 1e18, s = 1; for (let i = 0, j = n - 1; i < n; j = i++) { const a = P[i], b = P[j], ex = b[0] - a[0], ey = b[1] - a[1], wx = x - a[0], wy = y - a[1], h = cl((wx * ex + wy * ey) / (ex * ex + ey * ey || 1)), dx = wx - ex * h, dy = wy - ey * h; d = min(d, dx * dx + dy * dy); const c1 = y >= a[1], c2 = y < b[1], c3 = ex * wy > ey * wx; if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s; } return s * sqrt(d); }; };
// 線でかこった形に、厚み d(半分)をつけた板。r: ふちの丸み。飾り、刃、うちわ、葉、爪。体や顔には使わない
export function slab(d, h, r = 1.5) { const P = typeof d === "string" ? path(d) : d, f = poly(P), xs = P.map((p) => p[0]), ys = P.map((p) => p[1]); return new Sol((x, y, z) => { const a = f(x, y) + r, b = abs(z) - h + r; return hypot(max(a, 0), max(b, 0)) + min(max(a, b), 0) - r; }, [min(...xs), min(...ys), -h, max(...xs), max(...ys), h]); }
// 縦の軸で回した形。P: [軸からのきょり, 高さ] で輪かくを1周。皿、笠、つぼ、すそ。sx sz: 横と前後の伸び
export function lathe(P, { x = 0, z = 0, sx = 1, sz = 1, wave = 0, n = 0, at = 0 } = {}) { const Q = typeof P === "string" ? path(P) : P, f = poly(Q), R = max(...Q.map((p) => p[0])), ys = Q.map((p) => p[1]); return new Sol((X, Y, Z) => { X -= x; Z -= z; const q = hypot(X / sx, Z / sz), e = wave ? wave * cos(n * atan2(X, Z) + at) * cl(q / R) : 0; return f(q - e, Y) * min(sx, sz, 1); }, [x - (R + abs(wave)) * sx, min(...ys), z - (R + abs(wave)) * sz, x + (R + abs(wave)) * sx, max(...ys), z + (R + abs(wave)) * sz]); }
// 輪。軸は y。at で回して使う
export const ring = (R, r, { flat = 1 } = {}) => new Sol((x, y, z) => { const a = hypot(x, z) - R; return hypot(a, y / flat) * min(1, flat) - r * min(1, flat); }, [-R - r, -r * flat, -R - r, R + r, r * flat, R + r]);
// 平らな面。n の向きに d より先の側が「中」。cut で先を切り落とし、and で先だけ残す
export const plane = (nx, ny, nz, d) => { const l = hypot(nx, ny, nz); return new Sol((x, y, z) => d - (nx * x + ny * y + nz * z) / l, [-900, -900, -900, 900, 900, 900]); };
// 立方体の範囲で切る(and 用)
export const zone = (x0, y0, z0, x1, y1, z1) => box((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, (x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2, 0.01);

/* ---- 手。手首が (0,0,0)、指先は下(-y)、手の甲は z プラス、親指は x プラス ---- */
// grip: 0 開く、1 にぎる。にぎった手の穴は x 向き(棒は x 軸に平行に、y=-18 z=-9 のあたりを通す)
export function hand({ s = 1, grip = 0, claw = 0, spread = 0.16, f = 1, thumb = grip } = {}) {
  const L = [], N = [], F = [[-9.5, -15, 0.8, 5.0], [-3.2, -17.5, 1, 5.3], [3.4, -17.5, 1.04, 5.3], [9.6, -15.5, 0.92, 5.1]];
  F.forEach(([x, y, k, r], i) => { const a0 = 0.12 + grip * 1.35, a1 = 0.16 + grip * 1.55, a2 = 0.14 + grip * 1.2, sx = (i - 1.5) * spread * (1 - grip); let p = [x, y, 0], a = 0; const P = [p]; for (const [l, b] of [[13 * k, a0], [9 * k, a1], [7 * k, a2]]) { a += b; p = [p[0] + sin(sx) * l, p[1] - cos(a) * l, p[2] - sin(a) * l]; P.push(p); } L.push(tube(P, [r, r * 0.94, r * 0.86, r * 0.7], { n: 9 })); if (claw) { const d = [0, -cos(a + 0.2), -sin(a + 0.2)]; N.push(tube([[p[0], p[1] - d[1] * 3, p[2] - d[2] * 3], [p[0], p[1] + d[1] * claw * 0.55, p[2] + d[2] * claw * 0.55], [p[0], p[1] + d[1] * claw - 0.4, p[2] + d[2] * claw - claw * 0.24]], [r * 0.72, r * 0.5, 0.3], { n: 6 })); } });
  const g = thumb, T = [[7, -5, -1], [14 - g * 2, -11, -4 - g * 5], [15 - g * 9, -19, -8 - g * 9], [13 - g * 14, -26 + g * 5, -9 - g * 10]]; L.push(tube(T, [6.4, 5.8, 5, 4], { n: 9 })); if (claw) N.push(tube([T[3], [T[3][0] - 1 - g * claw * 0.6, T[3][1] - claw * 0.7 * (1 - g * 0.7), T[3][2] - 2]], [3.6, 0.3]));
  const palm = uni(5, tube([[-6, -4, 0], [-6, -15, 0]], [7.4, 6.6]), tube([[0, -2, 0], [0, -16, 0]], [7.8, 7]), tube([[6, -4, 0], [6, -15, 0]], [7.4, 6.6])), m = (q) => (f < 0 ? q.flip() : q).at(0, 0, 0, 0, 0, 0, s); return { hand: m(uni(2.2, palm, ...L)), nail: claw ? m(uni(0, ...N)) : null };
}

/* ---- 組み立て。部品、骨、色、絵の貼り方 ---- */
export class Model {
  constructor() { this.B = []; this.P = []; }
  // 骨。p: 回る中心
  bone(name, p, parent = null, spring = null) { this.B.push({ name, p, parent, spring }); return this; }
  // 部品。bone: 骨の名前、または [骨a, 骨b, [曲がる中心], [aからbへの向き], なじませる幅]。mat: 色の名前。res: 網の細かさ(小さいほど細かい)
  // sol に配列を渡せる。1つずつ別の形になり、重なりに墨の線が出る(毛束、羽、歯、爪、指、鱗はこれ)
  // paint: { name, proj: "front"|"cyl", o:[原点], x:[横の向き], y:[上の向き], k: 細かさ, both, R }。line: ふちどりの太さの倍率、soft: [x,y,z,a,b,c,k,far] 影をなめらかにする玉。far: 玉から出た鼻などには効かせない
  part(name, sol, bone, mat, o = {}) { if (sol) this.P.push({ name, sol, bone, mat, ...o }); return this; }
}
// 毛束・羽・葉。a 根もと、b 先、w 太さ、bow: まんなかのふくらむ向きと量
export function tuft(a, b, w, { bow = [0, 0, 0], flat = 0.5, up = null, n = 7, R = null, edge = 0.5 } = {}) { const m = a.map((v, k) => mix(v, b[k], 0.45) + bow[k]), u = up || [bow[0] || a[0] || 0.01, bow[1] || 0, bow[2] || a[2] || 0.01]; return tube([a, m, b], R || [w * 0.72, w, w * 0.8, w * 0.44, 0.12], { flat, up: u, n, edge }); }
// 骨の列(しっぽ、長い髪、帯)。names[i] は P[i] を中心に回る
export const along = (names, P) => (x, y, z) => { let best = 1e9, bi = 0, bu = 0; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], d = b.map((v, k) => v - a[k]), l = d[0] ** 2 + d[1] ** 2 + d[2] ** 2, u = cl(((x - a[0]) * d[0] + (y - a[1]) * d[1] + (z - a[2]) * d[2]) / l), q = hypot(x - a[0] - d[0] * u, y - a[1] - d[1] * u, z - a[2] - d[2] * u); if (q < best) { best = q; bi = i; bu = u; } } const N = (i) => names[max(0, min(names.length - 1, i))]; return bu < 0.5 ? [N(bi - 1), N(bi), bi ? 0.5 + bu : 1] : [N(bi), N(bi + 1), bu - 0.5]; };
