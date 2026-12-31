// 戦闘ログの記録。起きたことを順に書き残す。画面には触らない
// G.story: 局ごとの [{ n 何局目, rows: [{ i だれの番, h 見出し, s 出来事, l 命のうごき [だれ, 前, 後] }], end 決着 }]
import { CHARM, lvOf } from "./oni-core.js";

const key = (f) => f.c || f.m || f.l, sign = (v) => (v > 0 ? "+" : "") + v;
export function tell(G, q, n = G.n) {
  const A = (G.story ||= []), { i } = q; if (q.t === "deal" || !A.length) A.push({ n, rows: [], end: null });
  if (G.gap) { G.gap = false; if (A.at(-1).n !== n) A.push({ n, rows: [], end: null }); else if (i !== undefined && q.t !== "turn" && q.t !== "deal" && A.at(-1).rows.at(-1)?.i !== i) A.at(-1).rows.push({ i, s: [], h: "", l: [] }); } // 入り直した直後。見ていない間に局や番が進んだかもしれない
  const D = A.at(-1), life = G.p.map((p) => p.life), was = G.hp || life; G.hp = life;
  const row = (i, s = "") => { D.rows.push({ i, s: [], h: s, l: [] }); return D.rows.at(-1); }, fx = (R, F = []) => { for (const f of F) R.s.push({ e: key(f), i: f.i, v: f.v, b: f.b, lv: CHARM[key(f)] ? lvOf(G.p[f.i], key(f)) : 0 }); };
  if (q.t === "deal") { for (const k of [0, 1]) { const F = (q.fx || []).filter((f) => f.i === k); if (F.length || was[k] !== life[k]) { const R = row(k, "局の始め"); fx(R, F); if (was[k] !== life[k]) R.l.push([k, was[k], life[k]]); } } return; }
  if (q.t === "nagare") { D.end = { i: -1 }; return; }
  if (q.t === "turn") { row(i); return; }
  const R = D.rows.at(-1) || row(i ?? 0), last = R.s.findLast((s) => s.c !== undefined);
  if (q.t === "play" || q.t === "draw") R.s.push({ c: q.c, deck: q.t === "draw" });
  else if (q.t === "take") { const s = last?.c === q.L[0] ? last : (R.s.push({ c: q.L[0] }), R.s.at(-1)); s.T = q.L.slice(1); }
  else if (q.t === "lay" && last) last.to = "場へ"; else if (q.t === "blow" && last) last.to = "底へ";
  else if (q.t === "yaku") { const y = q.w.L.map((y) => y.n), old = new Set(R.y || D.rows.filter((r) => r.i === i).flatMap((r) => r.y || [])); R.y = y; const N = y.filter((n) => !old.has(n)); R.s.push({ t: (N.length ? N : y).slice(0, 2).join("・"), g: 1 }); }
  else if (q.t === "koi") R.s.push({ t: "こいこい", g: 1 });
  else if (q.t === "agari") { const w = q.w; D.end = { i, d: q.d, y: w.L.map((y) => y.n) }; R.s.push({ t: `あがり ${w.pts}文×${w.mul}`, g: 1 }); for (const [, v, k] of w.plus) if (k) R.s.push({ e: k, i, v: sign(v) + "文", b: v < 0, lv: CHARM[k] ? lvOf(G.p[i], k) : 0 }); for (const [, v, k] of w.xs) if (k) R.s.push({ e: k, i, v: "倍率+" + v, lv: CHARM[k] ? lvOf(G.p[i], k) : 0 }); }
  if (q.fx) fx(R, q.fx); for (const k of [0, 1]) if (was[k] !== life[k]) { const o = R.l.find((x) => x[0] === k); if (o) o[2] = life[k]; else R.l.push([k, was[k], life[k]]); }
}
