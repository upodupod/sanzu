// 試合の戦績と称号。人ごとに、いちばん目立ったところから称号を1つずつつける。同じ称号は2人につかない
// L: [称号, 値を返す関数, これより少ないとつかない値] order: 選ぶ順(勝った人から)
export function honor(n, L, order) {
  const out = Array(n).fill(null), left = [...L];
  for (const i of order) { let best = null, top = 0; for (const q of left) { const v = q[1](i); if (!(v >= q[2])) continue; let o = 0; for (let j = 0; j < n; j++) if (j !== i) o = Math.max(o, q[1](j)); const s = v / (o + q[2] * 0.5); if (s > top) { top = s; best = q; } } if (best) { out[i] = best[0]; left.splice(left.indexOf(best), 1); } }
  return out;
}
// 戦績の列。[名前, 人ごとの数]
export const table = (L, n) => L.map(([k, f]) => [k, Array.from({ length: n }, (_, i) => Math.round(f(i)))]);
