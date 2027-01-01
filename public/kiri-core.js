// 新しい戦い(試し)の決まり。画面はここに書かない
// 芯: 敵が場の札を狙う。赤い数字の札。取れば敵に、残せば自分に
import { HIKARI, KASU, KIND, TAN, month, yaku } from "./oni-core.js";

export const C = { hand: 7, field: 8, plays: 2, cut: 2, mon: 3, peek: 1, reach: 0.85, ult: 16, rest: 14, kn: 1, kv: 3 }; // cut: 1連めの斬り、mon: 1文の重さ
export const shuffle = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// 敵。L: 番ごとの狙い [枚数, 1枚の数字]、more: こいこいで増えた分の数字、like: 好んで狙う札、mad: 命が半分を切ったあとの狙い
export const FOE = {
  kozo: { id: "susu", hp: 30, more: 3, L: [[1, 3], [1, 4], [1, 6]] },
  onna: { id: "futa", hp: 34, more: 3, L: [[1, 4], [2, 3], [1, 6]] },
  neko: { id: "mata", hp: 38, more: 3, L: [[1, 5], [1, 3], [2, 3]] },
  kabe: { id: "garan", hp: 128, more: 4, L: [[2, 8], [1, 20], [3, 7]] },
  gama: { id: "gama", hp: 88, more: 4, like: KASU, L: [[2, 6], [2, 8], [1, 18]] },
  yume: { id: "busuma", hp: 80, more: 4, like: HIKARI, L: [[1, 10], [2, 6], [1, 12]] },
  nushi: { id: "nurari", hp: 350, more: 5, L: [[3, 8], [1, 24], [2, 12], [4, 6]], mad: [[4, 8], [2, 16], [3, 10]] },
};
// 道のり。群れ、大物、2体組、主
export const ROAD = [["kozo", "onna", "neko"], ["kabe"], ["gama", "yume"], ["nushi"]], TITLE = ["三匹の群れ", "がらんどう", "夜道の二匹", "ぬらりひょん"];

// お守り。絵と名前は鬼札と同じもの。t: この戦いでの効きめ
export const AMU = {
  kaeri: "取り返した札の数字を2倍で敵に",
  kareki: "カスを取るたび敵ぜんぶに1枚1",
  nami: "3連めから敵ぜんぶを斬る",
  gekirin: "命が減った次の番 斬りが2倍",
  tanza: "短冊で封じるたび敵ぜんぶに8",
  gofu: "短冊で封じるたび命+3",
  abura: "こいこい1回で倍率+2",
  mie: "こいこいするたび いまの役の半分を敵ぜんぶに",
  kachi: "放つたび命+7",
  ushi: "毎番 山札をもう1枚めくる",
  senri: "山札の次の3枚が見える",
  futokoro: "手札が2枚多い",
  niou: "敵から受ける数字が1枚につき2減る",
  nekoso: "場に同じ月が2枚 どちらも取る",
  goko: "取った光1枚につき役に+2文",
  chiri: "カス役が8枚で完成 +2文",
  kemono: "タネ役が4枚で完成 +2文",
  hiroi: "手札で取れなかった時 山札をもう1枚",
};
export const AMUS = Object.keys(AMU);

/* ---- 台 ---- */
export function battle(run, names, r) {
  const G = { r, life: run.life, max: run.max, ch: new Set(run.ch), u: run.u || 0, foes: names.map((n, i) => ({ i, n, ...FOE[n], life: FOE[n].hp, max: FOE[n].hp, k: 0, turns: 0 })), hand: [], field: [], deck: [], out: [], cap: [], aim: {}, mult: 1, koi: 0, turn: 0, chain: 0, left: 0, target: 0, hurt: 0, over: null, sum: 0 };
  do { G.deck = shuffle([...Array(48).keys()], r); G.hand = G.deck.splice(0, room(G)); G.field = G.deck.splice(0, C.field); } while (crowd(G)); return G;
}
const room = (G) => C.hand + (G.ch.has("futokoro") ? 2 : 0), crowd = (G) => { const n = {}; for (const c of G.field) n[month(c)] = (n[month(c)] || 0) + 1; return Object.values(n).some((k) => k > 2); };
export const alive = (G) => G.foes.filter((f) => f.life > 0), sees = (G) => Math.min(G.deck.length, G.ch.has("senri") ? 3 : C.peek);
export const clone = (G, blind) => ({ ...G, foes: G.foes.map((f) => ({ ...f })), hand: [...G.hand], field: [...G.field], deck: blind ? G.deck.slice(0, sees(G)) : [...G.deck], out: [...G.out], cap: [...G.cap], aim: { ...G.aim }, blind });
// 取り方。1枚、3枚まとめて、根こそぎ。なければ場へ
export function options(G, c) { const S = G.field.filter((f) => month(f) === month(c)); return !S.length ? [] : S.length === 3 || (S.length === 2 && G.ch.has("nekoso")) ? [S] : S.map((f) => [f]); }
export const canSeal = (G, c) => KIND[c] === TAN && Object.keys(G.aim).length > 0;
export const score = (G) => { const y = yaku({ cap: G.cap, ch: G.ch, lv: LV, mk: {}, tmp: {} }); let sum = y.sum; if (sum && G.ch.has("goko")) sum += y.nl * 2; return { ...y, pts: sum, dmg: sum * G.mult * C.mon }; }, LV = { chiri: 1, kemono: 1 };
export const due = (G) => Object.entries(G.aim).reduce((s, [, a]) => s + ache(G, a.v), 0), ache = (G, v) => Math.max(1, v - (G.ch.has("niou") ? 2 : 0));
export const ready = (G) => !G.over && (G.left < 1 || !G.hand.length), mark = (G) => alive(G).find((f) => f.i === G.target) || alive(G)[0];
// 1連の斬り
export const edge = (G, n) => C.cut * n * (G.hurt && G.ch.has("gekirin") ? 2 : 1);

/* ---- 出来事を順に出しながら進める ---- */
function* harm(G, f, n, by, c) { if (!f || f.life <= 0 || n <= 0) return; const d = Math.min(f.life, n); f.life -= d; G.sum += d; yield { t: "harm", f: f.i, n, by, c }; if (f.life <= 0) { const L = Object.keys(G.aim).filter((k) => G.aim[k].f === f.i).map(Number); for (const k of L) delete G.aim[k]; yield { t: "slay", f: f.i, L }; if (!alive(G).length) { G.over = { win: true }; yield { t: "win" }; } } else if (f.mad && !f.rage && f.life * 2 <= f.max) { f.rage = 1; f.k = 0; yield { t: "rage", f: f.i }; } }
function* wave(G, n, by, c) { for (const f of alive(G)) yield* harm(G, f, n, by, c); }
function* heal(G, n, by) { const d = Math.min(G.max - G.life, n); if (d > 0) { G.life += d; yield { t: "heal", n: d, by }; } }
// 取った札を足す。狙われた札の数字は持ち主の敵へ返る
function* seize(G, L, by) {
  G.field = G.field.filter((c) => !L.includes(c)); G.cap.push(...L); G.chain++; G.u = Math.min(C.ult, G.u + L.length); const hot = L.filter((c) => G.aim[c]), owner = hot.length ? G.foes[G.aim[hot[0]].f] : mark(G), n = edge(G, G.chain), back = hot.map((c) => [G.foes[G.aim[c].f], G.aim[c].v * (G.ch.has("kaeri") ? 2 : 1), c]); for (const c of hot) delete G.aim[c];
  yield { t: "take", L, by, chain: G.chain, hot, n, f: owner?.i }; for (const [f, v, c] of back) yield* harm(G, f, v, "back", c); if (G.over) return; if (G.chain > 2 && G.ch.has("nami")) yield* wave(G, n, "nami"); else yield* harm(G, owner?.life > 0 ? owner : mark(G), n, "cut"); if (G.over) return;
  const k = L.filter((c) => KIND[c] === KASU).length; if (k && G.ch.has("kareki")) yield* wave(G, k, "kareki");
}
function* flip(G, pick) {
  if (!G.deck.length) { if (G.blind) return; yield* remix(G); } const c = G.deck.shift(); if (c === undefined) return; yield { t: "draw", c }; const O = options(G, c); let g = O[0]; if (O.length > 1) { const ans = pick ? pick(O) : yield { t: "ask", ask: 1, c, O }; g = O.find((q) => q.includes(ans)) || O[0]; } if (g) { yield* seize(G, [c, ...g], "deck"); return true; } G.field.push(c); yield { t: "lay", c }; return false;
}
function* remix(G) { if (!G.out.length) return; G.deck = shuffle(G.out, G.r); G.out = []; yield { t: "mix" }; }
// 手札を1枚。f: 取る場札。seal: 短冊で封じる狙い
export function* play(G, c, f, seal, pick) {
  G.hand = G.hand.filter((q) => q !== c); G.left--; let got = true; yield { t: "play", c, f, seal: !!seal };
  if (seal) { const a = G.aim[f]; delete G.aim[f]; G.out.push(c); yield { t: "seal", c, to: f, f: a.f, v: a.v }; if (G.ch.has("gofu")) yield* heal(G, 3, "gofu"); if (G.ch.has("tanza")) yield* wave(G, 8, "tanza"); }
  else { const O = options(G, c), g = O.find((q) => q.includes(f)) || O[0]; if (g) yield* seize(G, [c, ...g], "hand"); else { G.field.push(c); got = false; yield { t: "lay", c }; } }
  let n = 1 + (!got && G.ch.has("hiroi") ? 1 : 0) + (G.ch.has("ushi") && ready(G) ? 1 : 0); while (n-- > 0 && !G.over) yield* flip(G, pick); if (!G.over && !(G.blind && !ready(G))) yield { t: "sum" };
}
// 奥義 総取り。狙われた札をぜんぶ横取り
export const canUlt = (G) => !G.over && G.u >= C.ult && Object.keys(G.aim).length > 0 && !ready(G);
export function* ult(G) { G.u = 0; yield { t: "ult" }; for (const c of Object.keys(G.aim).map(Number)) { if (G.over) return; if (G.aim[c]) yield* seize(G, [c], "ult"); } G.u = 0; }
export function* loose(G) { const y = score(G); G.out.push(...G.cap); yield { t: "loose", d: y.dmg, pts: y.pts, m: G.mult, L: y.L, cap: G.cap }; G.cap = []; G.mult = 1; G.koi = 0; if (G.ch.has("kachi")) yield* heal(G, 7, "kachi"); yield* wave(G, y.dmg, "loose"); if (!G.over) yield* close(G); }
export function* hold(G) { const y = score(G); G.koi++; G.mult += G.ch.has("abura") ? 2 : 1; yield { t: "koi", m: G.mult }; if (G.ch.has("mie")) yield* wave(G, Math.ceil(y.pts * (G.mult - 1) * C.mon / 2), "mie"); if (!G.over) yield* close(G); }
// 番の終わり。残った狙いを受ける。札は敵に奪われる
export function* close(G) {
  const L = Object.keys(G.aim).map(Number), by = {}; for (const c of L) (by[G.aim[c].f] ||= []).push(c); G.hurt = 0; if (!L.length) yield { t: "safe" };
  for (const i in by) { const d = by[i].reduce((s, c) => s + ache(G, G.aim[c].v), 0); G.life = Math.max(0, G.life - d); G.hurt += d; for (const c of by[i]) { delete G.aim[c]; G.out.push(c); } G.field = G.field.filter((c) => !by[i].includes(c)); yield { t: "hit", f: +i, d, L: by[i] }; if (!G.life) { G.over = { win: false }; yield { t: "lose" }; return; } }
  yield* open(G);
}
// 番の始まり。手札を補い、敵が狙いを付ける
export function* open(G) {
  G.turn++; G.chain = 0; G.left = C.plays; const got = [], lay = []; while (G.hand.length < room(G)) { if (!G.deck.length) yield* remix(G); if (!G.deck.length) break; const c = G.deck.pop(); G.hand.push(c); got.push(c); } while (G.field.length < 6) { if (!G.deck.length) yield* remix(G); if (!G.deck.length) break; const c = G.deck.pop(); G.field.push(c); lay.push(c); }
  yield { t: "turn", got, lay }; G.aim = {}; const H = new Set(G.hand.map(month)), free = shuffle([...G.field], G.r), take = (f, v) => { if (!free.length || Object.keys(G.aim).length >= G.field.length - 1) return; const want = G.r() < C.reach, w = (c) => (H.has(month(c)) === want ? 2 : 0) + (f.like && KIND[c] === f.like ? 1 : 0); free.sort((a, b) => w(b) - w(a)); const c = free.shift(); G.aim[c] = { f: f.i, v }; };
  const A = alive(G); for (const f of A) { const L = f.rage ? f.mad : f.L, [n, v] = L[f.k++ % L.length]; for (let i = 0; i < n; i++) take(f, v); } for (let i = 0; i < G.koi * C.kn; i++) { const f = A[i % A.length]; take(f, f.more); } for (const c in G.aim) G.aim[c].v += G.koi * C.kv; yield { t: "aim", aim: { ...G.aim } };
}
// 勝ったあと
export const offer = (run, r) => shuffle(AMUS.filter((k) => !run.ch.includes(k)), r).slice(0, 3);
