// 残り火: 命のろうそくを出し合う。約束した数と、本当に出した数の差だけがばれる
import { R, cl, any, sum, seq, mix, grid, best, tally, spat } from "../base.js";
export const K2 = { life: 14, need: [1.7, 1.9, 2.1, 2.3, 2.5], cheat: { honest: 0.04, stingy: 0.27, rogue: 0.55 }, last: 0.12, slack: 0.38, sweat: 0.5, cold: 0.05, see: 0.55 };
export async function nokoribi(io) {
  const n = 6, N = seq(n), life = N.map(() => K2.life), alive = N.map(() => true), live = () => N.filter((i) => alive[i]), kind = [null, ...mix(["honest", "honest", "stingy", "stingy", "rogue"])], sus = grid(n, () => R() * 0.25), log = [], notes = []; let me = true, nights = K2.need.length, first = Math.floor(R() * n);
  const blame = (j, d, no = -1) => { for (const i of live()) if (i && i !== j && i !== no) sus[i][j] += d; };
  for (let r = 0; r < nights && live().length > 2; r++) {
    const A = live(), need = Math.round(A.length * K2.need[r]), say = N.map(() => 0), pay = N.map(() => 0), cap = (i) => Math.min(5, life[i] - 1); io.top({ 夜: `${r + 1}/${nights}`, 取り立て: need, 自分の命: life[0] }); const board = (hot = [], f = (i) => (say[i] || told0[i] ? `約束${say[i]}` : "…")) => io.strip(N.map((i) => (alive[i] ? f(i) : "消")), hot), told0 = {}; board(); await io.fx("night", need, A);
    const order = [...A.slice(A.indexOf(A.find((i) => i >= first % n) ?? A[0])), ...A].slice(0, A.length); first++; const told = () => sum(say);
    
    // 約束
    for (let q = 0; q < order.length; q++) { const i = order[q], rest = order.length - q; if (!i) say[0] = await io.number({ q: "いくつ出すと約束する?", sub: `取り立て${need}まで、あと${Math.max(0, need - told())}。約束待ち${rest}人`, max: cap(0), tag: "claim", need, told: told(), rest }); else { const fair = need / A.length; say[i] = Math.round(cl(fair + K2.slack + (R() - 0.5) * 1.3 + (kind[i] === "stingy" ? -0.35 : kind[i] === "rogue" ? 0.25 : 0.2) + (rest < 3 ? (need - told()) / rest - fair : 0) * 0.6, 0, cap(i))); } told0[i] = 1; board([i]); await io.say(i, `${say[i]}つ出す`, {}, { keep: say[i], quick: true }); io.top({ 夜: `${r + 1}/${nights}`, 取り立て: need, 約束: told(), 自分の命: life[0] }); }
    // 足りない約束をうめる相談
    for (let t = 0; t < 4; t++) {
      const lack = need - told(), O = A.filter((i) => i), low = best(A.filter((i) => cap(i) > say[i]), (i) => -say[i] + R() * 0.3)[0]; if (!t && lack < -1 && R() < 0.7) await io.say(any(O), "spare", { a: io.name(best(A, (i) => -say[i])[0]) }); if (lack > 0 && t < 2) { const c = any(O.filter((i) => i !== low)); if (c && low != null) { await io.say(c, "low", { a: io.name(low) }, { point: low }); if (!low) sus[c][0] += 0.05; else if (R() < 0.7) { say[low]++; await io.say(low, "raise", {}, { keep: say[low] }); } else await io.say(low, "stop"); } }
      board(); const L2 = need - told(); io.top({ 夜: `${r + 1}/${nights}`, 取り立て: need, 約束: told(), 自分の命: life[0] });
      const v = await io.choose({ q: L2 > 0 ? `約束があと${L2}足りない` : `約束${told()}。足りている`, sub: L2 > 0 ? "だれかに増やさせるか、自分が増やすか" : "約束どおりなら全員助かる", tag: "deal", opts: [{ t: "もっと出せ", v: "push" }, ...(cap(0) > say[0] ? [{ t: "自分が1つ足す", v: "add" }] : []), { t: "火を出す", v: "end", hot: true }] }); if (v === "end") break;
      if (v === "add") { say[0]++; await io.say(0, `${say[0]}つにする`, {}, { keep: say[0] }); } else { const [x] = await io.pick({ q: "だれに増やさせる?", sub: "", who: O, n: 1, tag: "push" }); await io.say(0, `${io.name(x)}、もう1つ出せ`); if (cap(x) > say[x] && R() < 0.62 - say[x] * 0.06) { say[x]++; sus[x][0] += 0.06; await io.say(x, "raise", {}, { keep: say[x] }); } else { sus[x][0] += 0.15; await io.say(x, "stop"); } }
    }
    // こっそり出す
    const heat = (i) => { const O = A.filter((j) => j !== i && j); return O.length ? sum(O.map((j) => sus[j][i])) / O.length : 0; };
    pay[0] = await io.number({ q: "本当はいくつ出す?", sub: `約束した数 ${say[0]}。だれにも見えない`, max: cap(0), mark: say[0], tag: "pay", need, told: told() });
    for (const i of A) if (i) { const last = r === nights - 1 ? K2.last : 0, p = K2.cheat[kind[i]], cheat = R() < p + last - cl(heat(i) - 0.4, 0, 0.5) * 0.7; pay[i] = Math.min(cap(i), cheat ? Math.max(0, say[i] - (kind[i] === "rogue" ? 2 + (R() < 0.4) : 1 + (R() < 0.35))) : say[i]); }
    const sw = N.map((i) => alive[i] && R() < (pay[i] < say[i] ? K2.sweat : K2.cold)); if (sw[0]) blame(0, 0.25); for (const j of A) if (j && sw[j]) for (const i of A) if (i && i !== j && R() < K2.see) sus[i][j] += 0.45;
    await io.fx("pay", A, sw, pay); const got = sum(pay), lie = sum(A.map((i) => Math.max(0, say[i] - pay[i]))); for (const i of A) { life[i] -= pay[i]; if (pay[i] < say[i]) notes.push(`${r + 1}夜 ${io.name(i)}、約束${say[i]}で本当は${pay[i]}`); } const row = { need, say, pay, A, out: null }; log.push(row);
    await io.fx("total", { need, told: told(), got, lie }); io.top({ 夜: `${r + 1}/${nights}`, 取り立て: need, 約束: told(), 自分の命: life[0] });
    if (got >= need) { await io.step(got > need ? `足りた。余った${got - need}は死神のもの` : "ぴったり足りた", lie ? `嘘が${lie}まじっていた` : "だれも嘘をつかなかった", 1); await io.say(any(A.filter((i) => i)), lie ? "taint" : "relief"); for (const i of A) if (i) for (const j of A) sus[i][j] *= 0.85; await io.fx("calm"); continue; }
    // 足りない。だれの火を消すか
    const o1 = any(A.filter((i) => i)); await io.say(o1, "short"); const T = mix(A.filter((i) => i)).slice(0, 3); for (const i of T) { const x = best(A.filter((j) => j !== i), (j) => sus[i][j] + R() * 0.15)[0], s = sw[x] && x && R() < 0.8; if (s || R() < 0.75) await spat(io, i, s ? "eye" : say[x] < need / A.length - 0.6 && R() < 0.6 ? "low" : "sus", x, A, { third: 0.3, side: (z) => sus[z][x] > 0.4 }); else await io.say(i, "paid"); blame(x, 0.1, i); }
    for (let t = 0; t < 4; t++) {
      const O = A.filter((i) => i), v = await io.choose({ q: `足りない。嘘、合わせて${lie}`, sub: "話してから、火を消す1人を指さす", tag: "blame", opts: [{ t: "疑う", v: "sus" }, { t: "自分は出した", v: "deny" }, { t: "かばう", v: "save" }, { t: "指をさす", v: "end", hot: true }] }); if (v === "end") break;
      if (v === "deny") { await io.say(0, `約束どおり${say[0]}つ出した。嘘じゃない`); const c = pay[0] < say[0] ? 0.1 : 0.22; for (const i of O) sus[i][0] -= c * R(); const w = best(O, (i) => sus[i][0])[0]; await io.say(w, sus[w][0] > 0.55 ? "no" : "agree"); }
      else { const [x] = await io.pick({ q: v === "sus" ? "だれを疑う?" : "だれをかばう?", sub: "", who: O, n: 1, tag: v }); await io.say(0, v === "sus" ? `${io.name(x)}、少なく出しただろ` : `${io.name(x)}じゃない`); blame(x, v === "sus" ? 0.24 : -0.24); if (v === "sus") sus[x][0] += 0.3; else sus[x][0] -= 0.3; await io.say(x, v === "sus" ? (R() < 0.6 ? "paid" : "back") : "agree"); }
    }
    const pt = {}; [pt[0]] = await io.pick({ q: "だれの火を消す?", sub: "いちばん多く指された1人が死ぬ", who: A.filter((i) => i), n: 1, tag: "vote" }); for (const i of mix(A)) if (i) { const seen = tally(pt, n).c; pt[i] = best(A.filter((j) => j !== i), (j) => sus[i][j] + seen[j] * 0.09 + R() * 0.28)[0]; }
    await io.fx("vote", pt); const { top } = tally(pt, n), out = any(top); row.out = out; row.tie = top.length > 1; const liar = pay[out] < say[out], rest = life[out]; if (out) await io.say(out, "dying"); await io.fx("snuff", out); alive[out] = false; const B = live(), plus = Math.floor(rest / B.length); for (const i of B) life[i] += plus; for (const i of B) if (i && !liar) sus[i][pt[out] ?? 0] += 0.05;
    if (!liar) for (const i of A) if (i !== out && pt[i] === out) blame(i, 0.08, i);
    await io.step(out ? `${io.name(out)}、${liar ? "嘘つき" : "正直者"}` : liar ? "嘘がばれた" : "無実だった", `約束${say[out]}、出した数${pay[out]}。${plus ? `残した命を分けて、全員に+${plus}` : ""}`, 1, liar ? "good" : "bad");
    if (!out) { me = false; break; }
  }
  const L = best(live(), (i) => life[i] + (i ? 0 : 0.5)), rank = L.indexOf(0) + 1, cheat = N.map((i) => sum(log.map((g) => (g.A.includes(i) ? Math.max(0, g.say[i] - g.pay[i]) : 0))));
  return { win: rank === 1, title: !me ? "火を消された" : rank === 1 ? "最後の灯" : `${rank}番目の灯`, sub: !me ? `${log.length}つ目の夜` : `残った命 ${life[0]}`, head: ["", "ごまかし", "残りの命"], rows: [...L, ...N.filter((i) => !alive[i])].map((i) => [i, cheat[i], alive[i] ? life[i] : "消"]), log, notes, alive, life, rank, dead: N.filter((i) => !alive[i]).length, cheat, kind };
}
