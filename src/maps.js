// 魂撃ちの場所づくり。どの角から始めても同じ条件になるよう、上下左右を対称にする
import { SIZES } from "../public/tama-core.js";
const SHAPE = [[[0, 0]], [[0, 0], [1, 0]], [[0, 0], [0, 1]], [[0, 0], [1, 0], [0, 1]], [[0, 0], [0, 1], [0, 2]], [[0, 0], [1, 0], [1, 1]]];
export const spots = (n, w, h) => (n === 2 ? [[1.2, 1.4], [w - 1.2, h - 1.4]] : n === 3 ? [[1.2, 1.4], [w - 1.2, 1.4], [w / 2, h - 1.4]] : [[1.2, 1.4], [w - 1.2, h - 1.4], [w - 1.2, 1.4], [1.2, h - 1.4]]);
// 2人ずつの組は、上と下に分かれて始まる
export const camps = (team, n, w, h) => { const S = spots(4, w, h), side = [[S[0], S[2]], [S[3], S[1]]], c = [0, 0]; return team.map((t) => side[(t + n) % 2][(c[t]++ + (n >> 1)) % 2]); };
export function place(stage, size, n, r) {
  const { w, h } = SIZES[size], half = stage === "kawa" ? 1.5 + size * 0.5 : 0, river = half ? [h / 2 - half, h / 2 + half, (r() < 0.5 ? -1 : 1) * 2.1] : null, S = [...spots(n, w, h), ...spots(4, w, h)], used = new Set(), at = (x, y) => y * w + x, unit = [];
  const gate = stage === "torii" ? [[1.5, h / 2, w - 1.5, h / 2], ...(size ? [[w / 2, h * 0.29, w / 2, h * 0.71]] : [])] : null, pots = stage === "hozuki" ? [[w / 2, h / 2 - 2.75], [w / 2, h / 2 + 2.75]] : [], gem = [w / 2, h / 2]; if (gate) for (const [a, b, c, d] of gate) S.push([a, b], [c, d]);
  // 鬼灯は、まんなかの上下に2つと、左右と上下に対称な4つずつ
  if (stage === "hozuki") for (let k = 0, got = 0; k < 300 && got < size + 1; k++) { const x = 1.5 + Math.round(r() * (w - 3)) / 2, y = 1.5 + Math.round(r() * (h - 3)) / 2, L = [[x, y], [w - x, y], [x, h - y], [w - x, h - y]]; if (L.some(([a, b], i) => [...S, gem].some(([c, d]) => Math.hypot(a - c, b - d) < 2.6) || [...pots, ...L.slice(0, i)].some(([c, d]) => Math.hypot(a - c, b - d) < 2.4))) continue; pots.push(...L); got++; }
  const want = Math.round(((w * h) / 143) * { haka: 1.55, kawa: 1.1, goku: 0.9, torii: 1.15, hozuki: 0.9 }[stage] + r() * 0.8);
  for (let k = 0; k < 400 && unit.length < want; k++) {
    const x0 = 1 + Math.floor(r() * (w / 2 - 0.5)), y0 = 1 + Math.floor(r() * (h / 2 - 0.5)), cells = new Map();
    for (const [i, j] of SHAPE[Math.floor(r() * SHAPE.length)]) for (const x of [x0 + i, w - 1 - x0 - i]) for (const y of [y0 + j, h - 1 - y0 - j]) cells.set(at(x, y), [x, y]);
    const L = [...cells.values()], open = (x, y) => cells.has(at(x, y));
    if (L.some(([x, y]) => x < 1 || y < 1 || x > w - 2 || y > h - 2 || S.some(([a, b]) => Math.hypot(a - x - 0.5, b - y - 0.5) < 2.3) || Math.hypot(gem[0] - x - 0.5, gem[1] - y - 0.5) < 1.35 || pots.some(([a, b]) => Math.hypot(a - x - 0.5, b - y - 0.5) < 1.6) || (river && y + 1 > river[0] - 0.9 && y < river[1] + 0.9))) continue;
    // 1マスだけのすき間や、まんなかをふさぐ塊は作らない
    if (L.some(([x, y]) => (!open(x + 1, y) && open(x + 2, y)) || (!open(x, y + 1) && open(x, y + 2)) || (!open(x + 1, y) && !open(x, y + 1) && open(x + 1, y + 1)) || (!open(x - 1, y) && !open(x, y + 1) && open(x - 1, y + 1)))) continue;
    if (L.some(([x, y]) => { for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (used.has(at(x + i, y + j))) return true; return false; })) continue;
    if (L.length > 10 || (L.length > 4 && L.some(([x, y]) => Math.abs(x + 0.5 - w / 2) < 1 && Math.abs(y + 0.5 - h / 2) < 1.2) && L.length > 5)) continue;
    L.forEach(([x, y]) => used.add(at(x, y))); unit.push(L);
  }
  return { w, h, graves: unit.flat(), river, gem, hell: stage === "goku" ? 1 + Math.floor(r() * 9999) : 0, ...(gate && { gate }), ...(pots.length && { pots }) };
}
// 異変「鬼灯畑」: どの場所にも、鬼灯を左右と上下に対称に足す。墓、川、始まる所、宝珠はよける
export function sow(m, n, r) {
  const { w, h } = m, P = (m.pots = [...(m.pots || [])]), G = m.graves.map(([x, y]) => [x + 0.5, y + 0.5]), S = [...spots(n, w, h), ...spots(4, w, h)], D = (m.gate || []).flatMap(([a, b, c, d]) => [[a, b], [c, d]]), top = Math.min(22, P.length + Math.round((w * h) / 14)); // 22: スマホへは印1つずつで送るので、30より少なく
  for (let k = 0; k < 500 && P.length < top; k++) { const x = 1 + Math.round(r() * (w - 2) * 2) / 2, y = 1 + Math.round(r() * (h - 2) * 2) / 2, L = [[x, y], [w - x, y], [x, h - y], [w - x, h - y]].filter(([a, b], i, A) => !A.slice(0, i).some(([c, d]) => c === a && d === b)); if (L.some(([a, b], i) => S.some(([c, d]) => Math.hypot(a - c, b - d) < 2.4) || D.some(([c, d]) => Math.hypot(a - c, b - d) < 1.6) || G.some(([c, d]) => Math.hypot(a - c, b - d) < 0.95) || Math.hypot(m.gem[0] - a, m.gem[1] - b) < 1.8 || (m.river && b > m.river[0] - 0.4 && b < m.river[1] + 0.4) || [...P, ...L.slice(0, i)].some(([c, d]) => Math.hypot(a - c, b - d) < 1.6))) continue; P.push(...L); }
}
