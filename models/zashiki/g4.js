// 百物語: 1〜100の怖さを「たとえ」だけで伝え、怖くない順に灯を消す。1人だけ、狂わせたい青行燈
import { R, cl, any, sum, seq, mix, best } from "../base.js";
import { TOPICS } from "./lines.js";
export const K4 = { rounds: 3, limit: 5, asks: 3, noise: 10, quirk: 0.14, lie: [22, 40], calm: 0.25 };
const near = (L, v, used) => best(L.filter((e) => !used.has(e[1])), (e) => -Math.abs(e[0] - v))[0];
export async function hyaku(io, { role } = {}) {
  const n = 6, N = seq(n), ghost = role === 1 ? 0 : role === 0 ? 1 + Math.floor(R() * 5) : Math.floor(R() * n), tops = mix(TOPICS).slice(0, K4.rounds), odd = N.map(() => 0), log = [], notes = []; let miss = 0;
  await io.role(ghost ? { t: "語り手", d: "1人、青行燈がまじっている", s: `狂い${K4.limit}回で全滅。3話のあと、青行燈を当てたら勝ち` } : { t: "青行燈", d: "たとえで嘘をつき、順番を狂わせる", s: `狂い${K4.limit}回か、最後まで隠しきって勝ち`, bad: 1 });
  for (let r = 0; r < K4.rounds; r++) {
    const [title, L] = tops[r], num = N.map(() => 0), ns = mix(seq(20)).slice(0, n); N.forEach((i) => (num[i] = ns[i] * 5 + 1 + Math.floor(R() * 5))); const used = new Set(), ex = N.map(() => null), sham = N.map((i) => num[i]), seen = N.map(() => null), rel = N.map(() => []), show = () => io.tales(N.map((i) => (ex[i] ? [ex[i][1], seen[i], rel[i].join("、")] : null)));  show();
    io.top({ お題: `${r + 1}/${K4.rounds}`, 狂い: `${miss}/${K4.limit}`, 自分の数: num[0] }); await io.fx("theme", title, num[0]);
    const order = mix(N); for (const i of order) {
      if (!i) { const near4 = best(L.filter((e) => !used.has(e[1])), (e) => -Math.abs(e[0] - num[0])).slice(0, ghost ? 4 : 2), far = ghost ? [] : mix(L.filter((e) => !used.has(e[1]) && !near4.includes(e))).slice(0, 2); const v = await io.choose({ q: `${num[0]}くらい怖いのは?`, sub: `お題「${title}」`, tag: "say", num: num[0], opts: [...near4, ...far].sort((a, b) => a[0] - b[0]).map((e) => ({ t: e[1], v: e })), list: 1 }); ex[0] = v; }
      else { let v = num[i] + (R() - 0.5) * 2 * K4.noise + (R() < K4.quirk ? any([-22, 22]) : 0); if (i === ghost && R() > K4.calm) { const d = K4.lie[0] + R() * (K4.lie[1] - K4.lie[0]); v = num[i] > 50 ? num[i] - d : num[i] + d; sham[i] = cl(v, 1, 100); } ex[i] = near(L, v, used); }
      used.add(ex[i][1]); show(); await io.say(i, ex[i][1], {}, { tale: ex[i][1] });
    }
    // くわしく聞く
    const more = N.map(() => []), vs = async (x, y) => { const d = sham[x] - ex[y][0]; more[x].push(y); rel[x].push(`${io.name(y)}${d > 9 ? "より上" : d < -9 ? "より下" : "と同じくらい"}`); show(); await io.say(x, d > 9 ? "more" : d < -9 ? "less" : "near", { a: io.name(y) }); };
    for (const x of mix(N.filter((i) => i)).slice(0, 2)) await vs(x, best(N.filter((j) => j !== x), (j) => -Math.abs(ex[j][0] - ex[x][0]) + R() * 14)[0]); { const z = any(N.filter((i) => i)), [a, b] = mix(N.filter((j) => j && j !== z)), up = ex[a][0] > ex[b][0]; await io.say(z, "cmp", { a: io.name(up ? a : b), b: io.name(up ? b : a) }); }
    for (let t = 0; t < K4.asks; t++) { const v = await io.choose({ q: "話し合い", sub: `くわしく聞く、残り${K4.asks - t}回`, tag: "ask4", tales: ex.map((e) => e[1]), opts: [{ t: "くわしく聞く", v: "ask" }, { t: "順番を決める", v: "end", hot: true }] }); if (v === "end") break; const [x] = await io.pick({ q: "だれに聞く?", sub: "", who: N.filter((i) => i), n: 1, tag: "more", tales: ex.map((e) => e[1]) }); await io.say(0, `${ex[x][1]}って、どのくらい?`); const y = best(N.filter((j) => j !== x && !more[x].includes(j)), (j) => -Math.abs(ex[j][0] - ex[x][0]) + R() * 8)[0], _ = await vs(x, y); }
    let ord; const est = (i) => (j) => (j === i ? num[i] : ex[j][0] + (R() - 0.5) * 10);
    if (ghost) ord = await io.order({ q: "怖くない順に並べろ", sub: "上から順に灯が消える", tales: ex.map((e) => e[1]), tag: "order", num: num[0], hint: ex.map((e) => e[0]) });
    else { const b = any(N.filter((i) => i)), e = est(b); ord = best(N, (j) => -e(j)); await io.step(`${io.name(b)}が並べた`, ord.map((j) => io.name(j)).join(" ＞ "), 1); const v = await io.choose({ q: "順番に口を出す?", sub: "自分の位置をずらせる", tag: "bend", opts: [{ t: "自分を前へ", v: -2 }, { t: "自分を後ろへ", v: 2 }, { t: "だまっておく", v: 0, hot: true }] }); if (v) { const p = ord.indexOf(0), q = cl(p + v, 0, n - 1); ord.splice(p, 1); ord.splice(q, 0, 0); await io.say(0, v < 0 ? "自分のは、もっと手前だと思う" : "自分のは、もっと怖いよ"); } }
    let hi = 0, bad = []; for (let q = 0; q < n; q++) { const i = ord[q], ng = num[i] < hi; if (ng) { miss++; bad.push(i); } seen[i] = [num[i], ng]; show(); await io.fx("blow", { i, num: num[i], ng, tale: ex[i][1], left: n - 1 - q }); io.top({ お題: `${r + 1}/${K4.rounds}`, 狂い: `${miss}/${K4.limit}`, 自分の数: num[0] }); hi = num[i]; }
    N.forEach((i) => { if (Math.abs(ex[i][0] - num[i]) > 14) notes.push(`${r + 1}話 ${io.name(i)}「${ex[i][1]}」、数は${num[i]}`); }); N.forEach((i) => (odd[i] += Math.max(0, Math.abs(ex[i][0] - num[i]) - 9))); log.push({ title, num, ex: ex.map((e) => e[1]), rate: ex.map((e) => e[0]), ord, bad });
    const w = best(N, (i) => Math.abs(ex[i][0] - num[i]))[0]; if (Math.abs(ex[w][0] - num[w]) > 14) { const o = any(N.filter((i) => i && i !== w)); await io.say(o, "odd", { a: io.name(w) }, { point: w }); if (w) await io.say(w, "excuse"); }
    await io.step(bad.length ? `${bad.length}回狂った` : "ひとつも狂わず", `合わせて${miss}回。${K4.limit}回で青行燈の勝ち`, 1, bad.length ? "bad" : "good"); await io.fx("relight"); if (miss >= K4.limit) break;
  }
  // 最後に、青行燈を指さす
  const pt = {}; if (miss < K4.limit) { io.tales(null); if (ghost) for (const i of mix(N.filter((i) => i)).slice(0, 2)) { const x = best(N.filter((j) => j !== i), (j) => (i === ghost ? (j ? R() * 20 : 8) : odd[j] + R() * 12))[0]; await io.say(i, "sus", { a: io.name(x) }, { point: x }); }
  [pt[0]] = await io.pick({ q: ghost ? "青行燈を指させ" : "だれかに罪をかぶせろ", sub: "数と話がいちばん合わなかったのは?", who: N.filter((i) => i), n: 1, tag: "vote", odd, tales: N.map((i) => { const g = best(log, (g) => Math.abs(g.rate[i] - g.num[i]))[0]; return `${g.ex[i]}　${g.num[i]}`; }) }); for (const i of N) if (i) pt[i] = best(N.filter((j) => j !== i), (j) => (i === ghost ? (j ? R() * 40 + odd[j] : 10) : odd[j] + R() * 22 + (pt[0] === j ? 6 : 0)))[0]; await io.fx("vote", pt); }
  const c = N.map((j) => Object.values(pt).filter((x) => x === j).length), m = Math.max(...c), hit = c[ghost] === m && c.filter((x) => x === m).length === 1, safe = miss < K4.limit, human = safe && hit;
  return { win: ghost ? human : !human, title: human ? "夜が明けた" : "百話目が終わった", sub: `青行燈の正体 ${io.name(ghost)}。狂い${miss}回`, head: ["", "数とのずれ", "正体"], rows: best(N, (i) => (i === ghost ? 999 : odd[i])).map((i) => [i, Math.round(odd[i]), i === ghost ? "青行燈" : "語り手"]), miss, human, hit, safe, log, notes, ghost };
}
