// 道連れ・山札組の道: 山札、札の候補、寄り道、出来事、敵の組。画面は持たない
import { BLUE, CUP, HIKARI, ISC, KASU, KIND, RED, TAN, TANE, month } from "./oni-core.js";
import { BOSS, CHARM, FOE, FOES, FX, GIFT, LIFE, RELIC, goodOf } from "./kumi-core.js";
import { LAST, chart as draw } from "./michi-road.js";
export { LAST };
export const LEADERS = Object.keys(GIFT);
export const start = (n) => ({ v: 1, step: 0, trail: [], map: null, life: LIFE, max: LIFE, rel: [], p: Array.from({ length: n }, () => ({ id: "", deck: [], ch: [], out: false })), rounds: 0, down: 0, big: 0, bn: "" });
export const alive = (T) => T.p.map((_, i) => i).filter((i) => !T.p[i].out), solo = (T) => alive(T).length < 2;
// 始めの山札。12か月のカスを2枚ずつと、得意札3枚
const BASIC = Array.from({ length: 12 }, (_, m) => [m * 4 + 2, m * 4 + 3]).flat().map((c) => (c === 42 ? 43 : c));
export const deckOf = (id) => [...BASIC.map((c) => [c, ""]), ...GIFT[id].map(([c, x]) => [c, x || ""])];

/* ---- 地図 ---- */
export const NODE = {
  foe: { n: "敵", m: "戦", t: "勝てば4枚の札から2枚もらえる", c: "#ee1230" }, hard: { n: "強敵", m: "強", t: "命も数字も多い 勝てばいい札とお守り", c: "#ff3b52" }, boss: { n: "層の主", m: "主", t: "討てばこの試作は終わり", c: "#ffd21f" },
  fire: { n: "焚き火", m: "火", t: "休んで命を戻すか いらない札を3枚まで焼く", c: "#ff7a1a" }, shop: { n: "闇市", m: "市", t: "命を払って札やお守りを買う 札も捨てられる", c: "#b98aff" }, event: { n: "怪しい気配", m: "？", t: "何が出るかは行ってから", c: "#19e0a8" }, chest: { n: "宝箱", m: "宝", t: "秘宝を1つもらえる", c: "#ffd21f" },
};
export function chart(r) { const M = draw(r), E = [], all = Object.keys(EVENT); for (const R of M) for (const q of R) if (q.k === "event") { if (!E.length) E.push(...all.sort(() => r() - 0.5)); q.ev = E.pop(); } return M; }
export const ways = (T) => (!T.step ? T.map[0].map((_, i) => i) : T.map[T.step - 1][T.trail.at(-1)].to);
// 中身も先の道も同じマスか
export const twins = (T, a, b) => { const L = T.map[T.step], [p, q] = [L[a], L[b]]; return !!p && !!q && p.k === q.k && !p.id && !p.ev && !q.ev && p.to.join() === q.to.join(); };

/* ---- 敵の強さ ---- */
// hp: 始めの段の命 [1人, 2人]、up: 1段ごとの増え方、at: 数字の倍率、more: 1段ごとの増え方
export const PACE = { hp: [145, 202], up: 1.13, at: [1.55, 1.07], more: 0.08, boss: [[570, 1.95], [820, 1.42]], hard: [1.45, 1.2] }, HEADS = [1, 0.58, 0.42];
const five = (n) => Math.max(5, Math.round(n / 5) * 5);
export function beast(T, s, q) { const F = FOE[q.id], d = solo(T) ? 0 : 1, boss = BOSS.includes(q.id), hard = q.k === "hard", hp = boss ? PACE.boss[d][0] : PACE.hp[d] * PACE.up ** s * (hard ? PACE.hard[0] : 1), at = boss ? PACE.boss[d][1] : (PACE.at[d] + PACE.more * s) * (hard ? PACE.hard[1] : 1); return { id: q.id, hard, at, L: Array.from({ length: F.heads }, () => ({ id: q.id, life: five(hp * F.hp * HEADS[F.heads - 1]) })) }; }
export const REST = 5, NAP = 0.3;
export const rest = (T) => REST + (T.rel.includes("neko") ? 6 : 0), nap = (T) => Math.round((T.max * NAP) / (solo(T) ? 1 : 2));

/* ---- 札の候補 ---- */
const FACE = { 1: [], 2: [], 4: [], 8: [] }; KIND.forEach((k, c) => FACE[k].push(c));
const LURE = [[KASU, 3], [TAN, 3], [TANE, 3], [HIKARI, 1.3]], SETS = [ISC, RED, BLUE, [28, CUP], [8, CUP]];
export const rareOf = (c, x) => Math.max(1, Math.min(3, x ? FX[x].r + (KIND[c] === HIKARI ? 1 : 0) : KIND[c] === HIKARI ? 2 : 1));
const pick = (L, r) => L[Math.floor(r() * L.length)];
const weigh = (L, r) => { let v = r() * L.reduce((n, q) => n + q[1], 0); return (L.find((q) => (v -= q[1]) < 0) || L[0])[0]; };
export const ODDS = { foe: [60, 33, 7], hard: [25, 50, 25], shop: [40, 42, 18], fine: [0, 65, 35], top: [0, 0, 100] };
const fxOf = (c, two) => Object.keys(FX).filter((x) => FX[x].r && FX[x].on & KIND[c] && (two || !FX[x].two));
// 札を n 枚見せる。1枚めはそろいかけの役の札、2枚めは山札に多い月から出やすい
export function offers(T, i, r, odds = ODDS.foe, n = 4) {
  const out = [], mine = T.p[i].deck, all = alive(T).flatMap((k) => T.p[k].deck.map((q) => q[0])), two = !solo(T), near = SETS.flatMap((S) => { const h = S.filter((c) => all.includes(c)).length; return h && h < S.length ? S.filter((c) => !all.includes(c)) : []; });
  for (let s = 0; s < n; s++) for (let t = 0; t < 400; t++) {
    const R = weigh(odds.map((w, k) => [k + 1, w]), r); let c = s === 0 && near.length && t < 200 ? pick(near, r) : pick(FACE[weigh(LURE, r)], r); if (s === 1 && t < 200) { const m = month(pick(mine, r)[0]); if (month(c) !== m) continue; } const X = fxOf(c, two), x = KIND[c] !== KASU && r() < 0.35 ? "" : pick(X, r);
    if (rareOf(c, x) !== R || out.some((q) => q[0] === c && q[1] === x)) continue; if (out.filter((q) => q[1] && q[1] === x).length) continue; out.push([c, x]); break;
  } return out;
}
const gem = (pool, own, odds, n, r, two) => { const out = []; for (let s = 0; s < n; s++) { let L = []; for (let t = 0; t < 12 && !L.length; t++) { const R = weigh(odds.map((w, k) => [k + 1, w]), r); L = Object.keys(pool).filter((k) => pool[k].r === R && !own.includes(k) && !out.includes(k) && (two || !pool[k].two)); } if (L.length) out.push(pick(L, r)); } return out; };
export const charms = (T, i, r, odds = [35, 45, 20], n = 3) => gem(CHARM, T.p[i].ch, odds, n, r, !solo(T)), relics = (T, r, n = 3, odds = [40, 40, 20]) => gem(RELIC, T.rel, odds, n, r, !solo(T));
export function hold(T, k) { if (!k || T.rel.includes(k)) return; T.rel.push(k); if (k === "sake") { T.max += 12; T.life += 12; } }
export const COST = [0, 3, 6, 10], COSTC = [0, 5, 8, 12], CUT = 3; // 闇市の値段。札、お守り、札を1枚捨てる
export const wares = (T, i, r) => ({ L: offers(T, i, r, ODDS.shop, 4), ch: charms(T, i, r, [30, 50, 20], 1) });
export const FEWEST = 12; // 山札はこれより減らせない

/* ---- することの列 ---- */
// 1人ずつ片づける。draft: L から n 枚まで、charm: L から1つ、cut: 山札から n 枚まで捨てる、ink: 札 n 枚に札効果 x、dup: 札を1枚写す
export const prize = (T, i, r, hard) => [{ k: "draft", n: 2, L: offers(T, i, r, hard ? ODDS.hard : ODDS.foe) }, ...(hard ? [{ k: "charm", L: charms(T, i, r) }] : [])];
export const boon = (T, i, r) => [{ k: "draft", n: 2, first: 1, L: offers(T, i, r, [50, 42, 8]) }];
export const inkable = (x, c) => !!(FX[x].on & KIND[c]);
// 選んだ答え a を受けとれるか。受けとれたら山札とお守りを変える
export function settle(T, i, q, a) {
  const p = T.p[i], D = p.deck, set = (n) => Array.isArray(a) && a.length <= n && new Set(a).size === a.length && a.every((v) => Number.isInteger(v));
  if (q.k === "draft") { if (!set(q.n) || a.some((v) => !q.L[v])) return false; for (const v of a) D.push([...q.L[v]]); return true; }
  if (q.k === "charm") { if (a !== null && !q.L.includes(a)) return false; if (a) p.ch.push(a); return true; }
  if (!set(q.k === "dup" ? 1 : q.n) || a.some((v) => !D[v])) return false; if (q.k === "cut") { if (D.length - a.length < FEWEST) return false; p.deck = D.filter((_, n) => !a.includes(n)); return true; }
  if (q.k === "dup") { for (const v of a) D.push([...D[v]]); return true; } if (q.k === "ink") { if (a.some((v) => !inkable(q.x, D[v][0]) || D[v][1] === "nise")) return false; for (const v of a) D[v] = [D[v][0], q.x]; return true; } return false;
}

/* ---- 出来事 ---- */
// a: 答え [名前, 起きること, 結果の文]。1人ずつ別々に選ぶ。起きること: ["hp",±n] ["max",±n] ["draft",出やすさ,見せる枚数,もらえる枚数] ["charm",出やすさ] ["cut",n] ["ink",札効果,n] ["dup"] ["junk",n] ["odds",確率,当たり,外れ]
const GOOD = [0, 60, 40];
export const EVENT = {
  jizo: { n: "首なし地蔵", s: "道ばたの地蔵。首がない", a: [["手を合わせる", [["hp", 9]], "地蔵が うなずいた気がした"], ["首を探してやる", [["max", -7], ["charm", GOOD]], "首が礼を言って消えた"]] },
  sumi: { n: "墨入れの婆", s: "「その札 わしに彫らせな」", a: [["札に雷を彫らせる", [["hp", -4], ["ink", "rai", 3]], "婆の針が光った"], ["札に守りを彫らせる", [["hp", -4], ["ink", "mamo", 3]], "婆の針が光った"], ["いらない札を売る", [["cut", 3]], "山札が軽くなった"]] },
  retsu: { n: "夜の葬列", s: "提灯の列。棺がやけに軽そうだ", a: [["列に加わる", [["hp", -5], ["cut", 6]], "余計なものを置いてきた"], ["手を合わせて見送る", [["max", 4], ["hp", 6]], "棺の中から礼の声"]] },
  kagami: { n: "合わせ鏡", s: "鏡の中の自分が 先に動いた", a: [["のぞきこむ", [["dup"]], "鏡の向こうから札を1枚 渡された"], ["叩き割る", [["hp", -6], ["ink", "hika", 1]], "かけらが札に刺さった"]] },
  bake: { n: "狸の店じまい", s: "「どれでも持ってけ。化けてても文句なしだ」", a: [["茶釜", [["hp", 10]], "尻尾が生えていた。茶はうまかった"], ["葛籠", [["junk", 2], ["draft", "top", 3, 1]], "半分は葉っぱだった"]] },
  bin: { n: "貧乏神", s: "「すまんが しばらく憑いていってもいいかね」", a: [["連れていく", [["junk", 2], ["charm", GOOD]], "「宿賃がわりじゃ」"], ["飯をおごる", [["hp", -6], ["draft", "fine", 4, 1]], "食い終わったら福の神の顔になった"], ["塩をまく", [["cut", 2]], "「けちじゃのう」"]] },
  neko: { n: "猫又の酒場", s: "「いらっしゃい。お代は明日でいいニャ」", a: [["一杯だけ", [["hp", 7]], "いい酒だった"], ["朝まで飲む", [["hp", 20], ["junk", 2]], "ふところに葉っぱが2枚"], ["皿洗いをする", [["hp", -3], ["draft", "foe", 4, 1]], "「筋がいいニャ」"]] },
  cho: { n: "丁半の鬼", s: "「張るかい?」 鬼が壺を振る", a: [["張る", [["odds", 0.5, [["draft", "top", 3, 1]], [["hp", -9]]]]], ["見物する", [["hp", 5]], "鬼が酒をおごってくれた"]] },
  warashi: { n: "座敷童", s: "「遊んでくれるまで どかないよ」", a: [["手まりで遊ぶ", [["ink", "haya", 2]], "手がよく回る"], ["寝かしつける", [["hp", 11]], "つられて2刻ほど眠った"]] },
  onibi: { n: "鬼火の群れ", s: "青い火が ふらふら寄ってくる", a: [["札に封じる", [["hp", -4], ["ink", "okibi", 3]], "札の中で火が笑っている"], ["道案内を頼む", [["hp", 7]], "近道を抜けて足が軽い"]] },
  kimo: { n: "三本の抜け道", s: "どの道からも誰かの声がする", a: [["竹やぶ", [["hp", -5], ["cut", 5]], "枝に荷を引っかけて身軽になった"], ["墓場", [["junk", 2], ["draft", "fine", 4, 2]], "墓の主が土産をくれた"], ["滝", [["hp", 8]], "打たれたら目がさめた"]] },
  ten: { n: "大天狗の試し", s: "「ほう ここまで来たか。力を貸してやろうか」", big: 1, a: [["組み手を願う", [["hp", -8], ["draft", "top", 3, 1]], "「筋は悪くない」"], ["風の術を習う", [["ink", "yobi", 3]], "羽団扇がひとあおぎ"]] },
};
// 起きることを1つずつ。命の増減は2人なら1人ぶんずつ。W: 見せる言葉
export function happen(T, i, L, r) {
  const todo = [], W = [], p = T.p[i], half = solo(T) ? 1 : 0.5; let good = 1;
  for (const [k, a, b, c] of L) {
    if (k === "hp") { const n = a > 0 ? Math.round(a * half) : -Math.round(-a * half), was = T.life; T.life = Math.max(1, Math.min(T.max, T.life + n)); W.push(`命${T.life - was >= 0 ? "+" : ""}${T.life - was}`); if (a < 0) good = Math.min(good, 0); }
    else if (k === "max") { const n = Math.round(a * half); T.max += n; T.life = Math.max(1, Math.min(T.max, T.life + Math.max(0, n))); W.push(`命の上限${n > 0 ? "+" : ""}${n}`); } else if (k === "junk") { for (let n = 0; n < a; n++) p.deck.push([43, "nise"]); W.push(`偽札${a}枚が山札に`); }
    else if (k === "odds") { const win = r() < a, q = happen(T, i, win ? b : c, r); W.push(...q.W); todo.push(...q.todo); good = win ? 1 : -1; } else if (k === "draft") todo.push({ k, n: c, L: offers(T, i, r, ODDS[a], b) }); else if (k === "charm") todo.push({ k, L: charms(T, i, r, a) }); else if (k === "ink") todo.push({ k, x: a, n: b }); else if (k === "cut") todo.push({ k, n: a }); else if (k === "dup") todo.push({ k, n: 1 });
  } return { todo, W, good };
}
// 続きの保存
export const pack = (T) => JSON.parse(JSON.stringify(T));
export function revive(o, n) {
  try { if (!o || o.v !== 1 || o.p.length !== n || !Array.isArray(o.map) || o.map.length !== LAST + 1 || !(o.step >= 0 && o.step <= LAST) || o.trail.length !== o.step || !(o.life > 0 && o.life <= o.max && o.max < 200)) return null;
    for (const p of o.p) if (!LEADERS.includes(p.id) || p.deck.length < 1 || p.deck.length > 120 || !p.deck.every(([c, x]) => KIND[c] && (x === "" || FX[x])) || !p.ch.every((k) => CHARM[k])) return null; if (!o.rel.every((k) => RELIC[k])) return null;
    for (const R of o.map) for (const q of R) if (!NODE[q.k] || (q.id && !FOES.includes(q.id) && !BOSS.includes(q.id)) || (q.ev && !EVENT[q.ev])) return null; return { ...start(n), ...pack(o), p: o.p.map((p) => ({ id: p.id, deck: p.deck.map(([c, x]) => [c, x]), ch: [...new Set(p.ch)], out: !!p.out })) };
  } catch { return null; }
}
export const sorted = (D) => D.map((q, n) => ({ c: q[0], x: q[1], n })).sort((a, b) => month(a.c) - month(b.c) || goodOf(b) - goodOf(a));
