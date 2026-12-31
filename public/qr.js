// QRコード。部屋のリンクを友達のカメラで読んでもらう。文字は106バイトまで(型番6、誤り訂正M)
const EXP = new Uint8Array(512), LOG = new Uint8Array(256); { let x = 1; for (let i = 0; i < 255; i++) { EXP[i] = EXP[i + 255] = x; LOG[x] = i; x = (x << 1) ^ (x > 127 ? 0x11d : 0); } }
const mul = (a, b) => (a && b ? EXP[LOG[a] + LOG[b]] : 0);
const SPEC = [[26, 10, 1], [44, 16, 1], [70, 26, 1], [100, 18, 2], [134, 24, 2], [172, 16, 4]]; // 型番ごとの [全部の数, 1組の訂正の数, 組の数]
const fix = (D, n) => { let G = [1]; for (let i = 0; i < n; i++) { const N = Array(G.length + 1).fill(0); G.forEach((c, j) => { N[j] ^= c; N[j + 1] ^= mul(c, EXP[i]); }); G = N; } const R = [...D, ...Array(n).fill(0)]; for (let i = 0; i < D.length; i++) { const c = R[i]; if (c) for (let j = 1; j <= n; j++) R[i + j] ^= mul(G[j], c); } return R.slice(-n); };
const MASK = [(x, y) => (x + y) % 2, (x, y) => y % 2, (x) => x % 3, (x, y) => (x + y) % 3, (x, y) => ((y >> 1) + ((x / 3) | 0)) % 2, (x, y) => ((x * y) % 2) + ((x * y) % 3), (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2, (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2];
// 読みにくさ。同じ色の長い並び、2×2の塊、白黒の偏り
const bad = (M, n) => { let s = 0, k = 0; for (let y = 0; y < n; y++) for (const f of [(x) => M[y][x], (x) => M[x][y]]) { let run = 0, was = -1; for (let x = 0; x < n; x++) { const v = f(x); run = v === was ? run + 1 : 1; was = v; if (run === 5) s += 3; else if (run > 5) s++; } } for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { k += M[y][x]; if (x && y && M[y][x] === M[y - 1][x] && M[y][x] === M[y][x - 1] && M[y][x] === M[y - 1][x - 1]) s += 3; } return s + Math.floor(Math.abs((k * 20) / (n * n) - 10)) * 10; };
export function qr(s) {
  const B = [...new TextEncoder().encode(s)], v = SPEC.findIndex(([a, e, g]) => a - e * g >= B.length + 2); if (v < 0) return null; const [all, ec, g] = SPEC[v], room = all - ec * g, n = 21 + v * 4;
  const bits = [4, 4, B.length, 8, ...B.flatMap((b) => [b, 8])].reduce((o, x, i, L) => (i % 2 ? o : o + x.toString(2).padStart(L[i + 1], "0")), "") + "0000", D = bits.padEnd(Math.ceil(bits.length / 8) * 8, "0").match(/.{8}/g).map((b) => parseInt(b, 2)).slice(0, room); for (let i = 0; D.length < room; i++) D.push(i % 2 ? 0x11 : 0xec);
  const size = room / g, G = Array.from({ length: g }, (_, i) => D.slice(i * size, (i + 1) * size)), X = G.map((q) => fix(q, ec)), W = []; for (let i = 0; i < size; i++) for (const q of G) W.push(q[i]); for (let i = 0; i < ec; i++) for (const q of X) W.push(q[i]);
  const F = Array.from({ length: n }, () => Array(n).fill(-1)), set = (x, y, c) => { if (x >= 0 && y >= 0 && x < n && y < n) F[y][x] = c; };
  const eye = (a, b) => { for (let y = -1; y < 8; y++) for (let x = -1; x < 8; x++) { const r = Math.max(Math.abs(x - 3), Math.abs(y - 3)); set(a + x, b + y, r === 3 || r < 2 ? 1 : 0); } }; eye(0, 0); eye(n - 7, 0); eye(0, n - 7);
  for (let i = 8; i < n - 8; i++) F[6][i] = F[i][6] = 1 - (i % 2); if (v) for (let y = -2; y < 3; y++) for (let x = -2; x < 3; x++) set(n - 7 + x, n - 7 + y, Math.max(Math.abs(x), Math.abs(y)) === 1 ? 0 : 1);
  const form = (M, m) => { let r = m << 10; for (let i = 14; i > 9; i--) if (r >> i & 1) r ^= 0x537 << (i - 10); const f = ((m << 10) | r) ^ 0x5412, b = (i) => (f >> i) & 1; for (let i = 0; i < 15; i++) { const p = i < 6 ? [8, i] : i < 8 ? [8, i + 1] : i === 8 ? [7, 8] : [14 - i, 8], q = i < 8 ? [n - 1 - i, 8] : [8, n - 15 + i]; M[p[1]][p[0]] = b(i); M[q[1]][q[0]] = b(i); } M[n - 8][8] = 1; };
  form(F, 0); let best = null, low = 1 / 0;
  for (let m = 0; m < 8; m++) { const M = F.map((r) => [...r]); let i = 0; for (let c = n - 1, up = 1; c > 0; c -= 2, up ^= 1) { if (c === 6) c--; for (let k = 0; k < n; k++) for (const x of [c, c - 1]) { const y = up ? n - 1 - k : k; if (F[y][x] >= 0) continue; const b = ((W[i >> 3] ?? 0) >> (7 - (i & 7))) & 1; i++; M[y][x] = b ^ (MASK[m](x, y) ? 0 : 1); } } form(M, m); const s2 = bad(M, n); if (s2 < low) { low = s2; best = M; } }
  return best;
}
// 絵にする。px: 1マスの大きさ。まわりに4マスの余白
export function plate(s, px = 8, ink = "#0b0507") { const M = qr(s); if (!M) return null; const n = M.length, c = Object.assign(document.createElement("canvas"), { width: (n + 8) * px, height: (n + 8) * px }), g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.fillStyle = ink; M.forEach((r, y) => r.forEach((v, x) => v && g.fillRect((x + 4) * px, (y + 4) * px, px, px))); return c; }
