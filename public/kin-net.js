// あとから加わったリーダーの状態を、短い数の並びで送り、受け取る。サーバーとスマホの両方で使う
const n = (x) => Math.round(x * 20);
// 人ごと。[ため・姿・拍など]
const PACK = {
  tanu: () => [], hebi: (p) => [n(p.z.g)],
  kaji: (p) => [p.s.sty === "katana" ? p.z.k : n(p.z.heat), p.z.w ? n(p.z.w.a) : -999],
  moku: (p) => (p.z.on > 0 ? [Math.round(p.z.la * 100), n(p.z.w)] : []), kapa: (p) => (p.z.on > 0 ? [n(p.z.c), Math.round(p.z.la * 100), n(p.z.w)] : p.z.c > 0 ? [n(p.z.c)] : []),
  biwa: (p) => [p.z.n], kubi: (p) => [p.z.W ? Math.round(p.z.W[0] * 100) : 0, p.z.W ? n(p.z.W[1]) : 0, ...p.z.N.flatMap((q) => [n(q.u), (q.fire ? 1 : 0) + q.L.length * 2, ...q.L.slice(1).flatMap(([x, y]) => [n(x), n(y)])])], nue: (p) => [p.z.m, p.z.u > 0 ? 1 : 0],
};
export const pack = (p) => PACK[p.s.cls]?.(p) || [];
export const unpack = (cls, a) => {
  const m = (k) => (a[k] || 0) / 20;
  if (cls === "hebi") return { g: m(0) }; if (cls === "kaji") return { k: a[0] || 0, heat: m(0), w: a.length > 1 && a[1] > -999 ? { a: m(1) } : null }; if (cls === "moku") return a.length ? { on: 1, la: a[0] / 100, w: m(1) } : {}; if (cls === "kapa") return a.length > 1 ? { c: m(0), on: 1, la: a[1] / 100, w: m(2) } : { c: m(0) }; if (cls === "biwa") return { n: a[0] || 0 }; if (cls === "nue") return { m: a[0] || 0, u: a[1] || 0 };
  if (cls === "kubi") { const N = []; for (let k = 2; k < a.length; ) { const c = a[k + 1] >> 1, L = [[0, 0]]; for (let j = 0; j < c - 1; j++) L.push([m(k + 2 + j * 2), m(k + 3 + j * 2)]); N.push({ u: m(k), fire: a[k + 1] & 1, L }); k += c * 2; } return { W: a[1] ? [a[0] / 100, m(1)] : null, N }; } return {};
};
// 連れているものの、細かい違い
export const sub = (m) => (m.k === 1 ? (m.run || m.kami ? 1 : 0) : m.k === 2 ? (m.orb ? 1 : 0) : m.k === 3 ? (m.t > 0.45 ? 1 : 0) + (m.orb ? 2 : 0) + (m.fly ? 4 : 0) : m.fm || 0);
export const kind = (v) => { const k = (v >> 8) & 7, q = v >> 11; return k ? { k, ...(k === 1 ? { run: q } : k === 2 ? { orb: q } : k === 3 ? { t: q & 1 ? 9 : 0, orb: q & 2, fly: q & 4 } : { fm: q }) } : 0; };
