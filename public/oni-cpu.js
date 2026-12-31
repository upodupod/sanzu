// 相手の頭。見えている札だけで考える
import { KIND, KASU, bet, month, road, bits, grabs, inked, mkOf, num, reach, worth, deal, is, sees, CUP, RAIN, ISC, RED, BLUE, shuffle } from "./oni-core.js";
// v から見て、j がそれぞれの札を取れそうな割合
const A = new Float64Array(48);
export const K = { hb: 0.86, hu: 0.5, fb: 0.8, un: 0.3, um: 0.42, end: 3.2, foe: 0.85, over: 1.2 };
function odds(G, j, v) {
  const me = G.p[v], T = G.p[j].hand.length, tk = Math.min(1, T / 8), onF = Array(12).fill(0), inH = Array(12).fill(0), unk = Array(12).fill(4), where = new Int8Array(48); let U = 48;
  for (const L of [G.p[0].cap, G.p[1].cap, G.out || []]) for (const c of L) { where[c] = 3; unk[c >> 2]--; U--; } for (const c of G.field) { where[c] = 1; onF[c >> 2]++; unk[c >> 2]--; U--; } for (const c of me.hand) { where[c] = 2; inH[c >> 2]++; unk[c >> 2]--; U--; } U = Math.max(1, U);
  const see = j !== v && me.ch.has("nozoki") ? new Set(G.p[j].hand.map(month)) : null, un = K.un * (G.p[j].ch.has("ushi") ? 1.7 : 1), um = K.um * (G.p[j].ch.has("ushi") ? 1.5 : 1); // 覗き見、丑の刻
  for (let c = 0; c < 48; c++) { const m = c >> 2, w = where[c]; if (w === 3) { A[c] = 0; continue; }
    if (j === v) A[c] = w === 2 ? (onF[m] ? K.hb : unk[m] ? K.hu * tk + 0.12 : inH[m] > 1 ? 0.5 : 0) : w === 1 ? (inH[m] ? K.fb - (onF[m] === 2 ? 0.12 : 0) : 1 - (1 - unk[m] / U) ** T) * (T ? 1 : 0) : (inH[m] ? um : onF[m] ? un + 0.06 : un * 0.8) * tk;
    else A[c] = w === 2 ? 0.1 * tk : w === 1 ? (see ? (see.has(m) ? 0.88 : 0.12) : (1 - (1 - unk[m] / U) ** (T * 1.6)) * 0.82) : (onF[m] ? un + 0.06 : inH[m] ? un * 0.6 : un) * tk; }
  return A;
}
const tail = (need, mu, va) => { if (need <= 0) return 1; const z = (need - 0.5 - mu) / Math.sqrt(va + 0.05); return 1 / (1 + Math.exp(1.7 * z)); };
// 場の値打ち。できそうな役の合計に、先に上がれそうな分を足す
export function pot(G, j, v) {
  const a = odds(G, j, v), p = G.p[j], ch = p.ch, done = p.koi ? p.base : 0; let s = 0, none = 1, sum = 0;
  for (const q of road(G, j)) { if (q.k === "shiko" || q.k === "ame" || q.k === "goko") { if (q.left > 1) continue; } let P; if (q.done) { P = 1; sum += q.pts; } else if (q.dead) continue; else if (q.count !== undefined) { let mu = 0, va = 0; for (let c = 0; c < 48; c++) if (a[c] && bits(c, p) & q.kind) { mu += a[c]; va += a[c] * (1 - a[c]); } P = tail(q.left, mu, va); s += P * Math.max(0, mu - q.left) * 0.5; } else { const L = q.miss.map((c) => a[c]).sort((x, y) => y - x); P = 1; for (let k = 0; k < q.left; k++) P *= L[k] || 0; if (q.left < L.length && q.left) P = 1 - (1 - P) ** (1 + (L.length - q.left) * 0.5); } s += q.pts * P; if (!q.done) none *= 1 - P * 0.9; }
  const o = G.p[1 - j], per = num(p, "naire") * 0.35 + num(p, "sumi") * 0.25 + num(p, "gofu") * 0.25 + ch.has("soshin") * 1.2 + ch.has("kyomon") * 0.8 + ch.has("utsushi") * 1.2 + num(p, "awase") * 0.5 + num(p, "zuan") * 0.25, [w1, w2, w4, w8] = [num(p, "ochiba") * 0.5 + ch.has("kareki") * 0.9 + ch.has("shichi") * 0.6, num(p, "shuzumi") * 1.1, num(p, "tsukai") * 1.1, num(p, "goko") * 0.8 + num(p, "goraiko") * 0.8], kb = num(p, "kiba") * 0.85, their = num(o, "miyage") * 0.5;
  for (const c of p.cap) { const m = mkOf(p, c); if (m === "haku") s += 1.6; else if (m === "bai") s += 3; if (m === "rai" || m === "yakuso" || m === "yobi") s += 2; if (m) s += per; if (mkOf(o, c)) s += ch.has("yokodori") * 2 - their; const b = bits(c, p); if (b & 1) s += w1; if (b & 2) s += w2; if (b & 4) s += w4; if (b & 8) s += w8 - num(o, "shichu") * 0.7; if (ISC.includes(c)) s += kb; if (c === CUP) s -= num(o, "dokuhai") * 0.7; }
  return s + K.end * (1 - none) + (sum > done ? K.over * sum : 0);
}
const look = (G, i, w, f) => { const p = G.p[i], h = p.hand, c = p.cap, F = G.field; f(); if (h !== p.hand && sees(G, i)) { const d = G.deck[0], A = grabs(G, d, i, false); if (A.length) { p.cap = [...p.cap, d, ...A[0]]; G.field = G.field.filter((q) => !A[0].includes(q)); } else G.field = [...G.field, d]; } const v = pot(G, i, i) - w * pot(G, 1 - i, i); p.hand = h; p.cap = c; G.field = F; return v; };
export function plays(G, i, w = K.foe) {
  const p = G.p[i], out = [];
  for (const c of p.hand) { const A = grabs(G, c, i, true), rest = p.hand.filter((q) => q !== c); if (!A.length) out.push({ c, f: null, v: look(G, i, w, () => { p.hand = rest; G.field = [...G.field, c]; }) }); else for (const L of A) out.push({ c, f: L[0], v: look(G, i, w, () => { p.hand = rest; p.cap = [...p.cap, c, ...L]; G.field = G.field.filter((q) => !L.includes(q)); }) }); }
  return out.sort((a, b) => b.v - a.v);
}
export const pickBest = (G, i, h, c) => h.map((f) => [f, look(G, i, K.foe, () => { const p = G.p[i]; p.cap = [...p.cap, c, f]; G.field = G.field.filter((q) => q !== f); })]).sort((x, y) => y[1] - x[1])[0][0];
// 先を何度も試して、こいこいの見込みを出す。win: もう一役できて上がる割合、lose: 先に上がられる割合
const Q = (c) => (KIND[c] === 8 ? 9 : c === CUP ? 9 : KIND[c] === 4 ? (ISC.includes(c) ? 6 : 4.5) : KIND[c] === 2 ? (RED.includes(c) || BLUE.includes(c) ? 5.5 : 3.5) : 1);
// こいこいで増える倍率
const more = (p, L) => { const by = { ...p.by }; let x = p.x; for (const k in L) if (p.ch.has(k)) { by[k] = (by[k] || 0) + L[k]; x += L[k]; } return { x, by }; };
export function ahead(G, i, r, N = 60) {
  const p = G.p[i], o = G.p[1 - i], hid = [...o.hand, ...G.deck], now = worth(G, i); let win = 0, lose = 0, get = 0, pay = 0;
  for (let k = 0; k < N; k++) {
    const d = shuffle([...hid], r), H = { ...G, deck: d.slice(o.hand.length), field: [...G.field], mult: G.mult + 1, turn: 1 - i, p: [null, null] }; H.p[i] = { ...p, cap: p.ch.has("shichi") ? p.cap.filter((c) => KIND[c] !== KASU) : [...p.cap], hand: [...p.hand], koi: 1, st: { ...p.st, wave: num(p, "nami") }, base: now.sum, ...more(p, bet(p)) }; H.p[1 - i] = { ...o, cap: [...o.cap], hand: d.slice(0, o.hand.length), ...more(o, { sakasa: 3 }) };
    const res = quick(H, r); if (res.win === i) { win++; get += res.d; } else if (res.win === 1 - i) { lose++; pay += res.d; }
  }
  return { win: win / N, lose: lose / N, get: win ? get / win : 0, pay: lose ? pay / lose : 0, ev: (get - pay) / N, now: now.dmg };
}
function quick(H, r) {
  for (;;) { const i = H.turn, p = H.p[i]; if (!p.hand.length) return { win: -1 }; let b = -1, bc = 0, bf = null; for (const c of p.hand) { const h = H.field.filter((f) => month(f) === month(c)); let v, f = null; if (!h.length) v = -Q(c) * 0.3; else { f = h.reduce((a, q) => (Q(q) > Q(a) ? q : a)); v = Q(c) * 0.6 + Q(f) + 1; } v += r() * 1.5; if (b === -1 || v > b) { b = v; bc = c; bf = f; } }
    p.hand.splice(p.hand.indexOf(bc), 1); const put = (c, f) => { if (f == null) H.field.push(c); else { const h = H.field.filter((q) => month(q) === month(c)), L = h.length === 3 ? h : [f]; H.field = H.field.filter((q) => !L.includes(q)); p.cap.push(c, ...L); } }; put(bc, bf);
    for (let n = 1 + p.ch.has("ushi") + (p.st.wave > 0 && p.st.wave-- > 0); n-- > 0 && H.deck.length; ) { const d = H.deck.shift(), h = H.field.filter((f) => month(f) === month(d)); put(d, h.length ? h.reduce((a, q) => (Q(q) > Q(a) ? q : a)) : null); }
    const w = worth(H, i); if (w.sum > p.base) return { win: i, d: w.dmg }; H.turn = 1 - i; }
}
// skill 0〜1: 低いほど、うっかりする
export function brain(skill = 1, N = 40, bold = 1) {
  return (G, q, r) => { if (q.ask === "play") { const L = plays(G, q.i, K.foe * skill); if (r() > skill) { const m = L.filter((x) => x.f !== null); return (m.length ? m : L)[Math.floor(r() * (m.length || L.length))].c; } G.want = L[0].f; return L[0].c; }
    if (q.ask === "pick") return q.hand && q.h.includes(G.want) ? G.want : pickBest(G, q.i, q.h, q.c);
    const o = G.p[1 - q.i], me = G.p[q.i]; if (q.w.dmg >= o.life) return false; const a = ahead(G, q.i, r, N), pay = me.ch.has("tsuna") ? 0 : reach({ p: [{ ...me, koi: 1 }, o] }, 1, a.pay).d, fear = pay >= me.life ? 1.6 : 1, now = (me.ch.has("mie") ? q.w.dmg : 0) + num(me, "chohatsu") - (me.ch.has("abura") ? 1 : 0); return now + a.win * a.get * bold * 1.15 - a.lose * pay * fear > q.w.dmg + 1.5; };
}
export function run(G, r, minds) { const g = deal(G, r); let a = g.next(); while (!a.done) { const q = a.value; a = q.ask ? g.next(minds[q.i](G, q, r)) : g.next(); } return G.over; }
