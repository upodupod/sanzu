// 死札: 自分の札だけ見えない。2人に耳打ちで聞き、だれの言葉を信じるかを決める
import { R, cl, any, seq, mix, grid, best, spat } from "../base.js";
export const SUIT = ["雪", "月", "花", "鬼"], POT = 120, ROUNDS = 4;
export const K1 = { honest: 0.06, plain: 0.2, sly: 0.46, late: 0.06, sweat: 0.6, cold: 0.1, voice: -0.75, heed: 0.75 };
export async function shifuda(io) {
  const n = 6, N = seq(n), alive = N.map(() => true), live = () => N.filter((i) => alive[i]), kind = [null, ...mix(["honest", "plain", "plain", "sly", any(["honest", "sly"])])], tr = grid(n, () => (R() - 0.5) * 0.3), pact = {}, lies = Array(n).fill(0), out = Array(n).fill(0), log = [], notes = [], board = (hot = []) => io.strip(N.map((i) => (!alive[i] ? "死" : out[i] ? `嘘${out[i]}` : "")), hot);
  const feel = (i, j, d) => (tr[i][j] = cl(tr[i][j] + d, -1, 1)), hear = (j, d, no = -1) => { for (const i of live()) if (i && i !== j && i !== no) feel(i, j, d); };
  let me = true, foe = null, drag = false, fell = 0;
  for (let r = 1; r <= ROUNDS && live().length > 1 && !(foe && !alive[foe]); r++) {
    const card = N.map(() => Math.floor(R() * 4)), got = N.map(() => []), A = live(); io.top({ 番: `${r}/${ROUNDS}`, 生き残り: `${A.length}人`, ...(me ? { 取り分: `${Math.floor(POT / A.length)}枚` } : { 恨み: io.name(foe) }) });
    board(); await io.fx("deal", card, A);
    const cnt = Math.min(2, A.length - 1);
    // 自分が聞く
    const who = !me ? [] : await io.pick({ q: `${cnt}人に聞け`, sub: r === 1 ? "自分の札だけ見えない。答えが本当とは限らない" : "嘘がばれた回数も見て選べ", who: A.filter((i) => i), n: cnt, tag: "ask" });
    const lieP = (j, i) => { const p = pact[j] === i ? (kind[j] === "sly" ? 0.3 : 0.03) : K1[kind[j]] + (r - 1) * K1.late - tr[j][i] * 0.45; return cl(p, 0.02, 0.92); };
    const answer = (j, i) => { const lie = R() < lieP(j, i), c = lie ? any([0, 1, 2, 3].filter((x) => x !== card[i])) : card[i], sw = R() < (lie ? K1.sweat : K1.cold); if (lie) lies[j]++; return { j, c, lie, sw }; };
    for (const j of who) { const a = answer(j, 0); got[0].push(a); await io.fx("whisper", j, a.c, a.sw); }
    // ほかの人どうしの耳打ち。自分にも聞きにくる
    const asks = {}; for (const i of A) if (i) asks[i] = best(A.filter((j) => j !== i), (j) => tr[i][j] + (pact[i] === j ? 2 : 0) + R() * 1.1).slice(0, cnt);
    if (me && !Object.values(asks).some((a) => a.includes(0))) { const i = any(A.filter((x) => x)); asks[i][asks[i].length - 1] = 0; } let k = 0; for (const i of A) if (i && asks[i].includes(0) && ++k > 2) { const o = A.filter((j) => j && j !== i && !asks[i].includes(j)); if (o.length) asks[i][asks[i].indexOf(0)] = any(o); }
    for (const i of A) if (i) for (const j of asks[i]) if (j) got[i].push(answer(j, i)); else { await io.say(i, "ask", {}, { near: true }); const c = await io.cards({ q: `${io.name(i)}に耳打ち`, sub: "本当を言うか、だますか", true: card[i], tag: "tell", who: i }); const lie = c !== card[i]; if (lie) lies[0]++; got[i].push({ j: 0, c, lie, sw: R() < (lie ? 0.35 : 0.05) }); }
    if (!me) { const c = await io.cards({ q: `${io.name(foe)}に吹きこむ札`, sub: "嘘で殺せ。本当を教えて信用をためるのも手", true: card[foe], tag: "haunt", who: foe }); await io.fx("haunt", foe, c); got[foe].push({ j: 0, c, lie: c !== card[foe], sw: false }); }
    await io.fx("asks", { 0: who, ...asks });
    // 話し合い。札の名だけは口に出せない
    const split = (i) => got[i].length > 1 && got[i][0].c !== got[i][1].c && got[i][1].j, talk = mix(A.filter((i) => i)); let said = me ? 0 : 2; if (!me) await io.say(foe, "ghost");
    for (const i of talk) { const sw = got[i].find((g) => g.sw); if (split(i) && said < 3) { said++; await io.say(i, "split", { a: io.name(got[i][0].j), b: io.name(got[i][1].j) }); for (const g of got[i]) hear(g.j, -0.12, i); } else if (sw && said < 3 && R() < 0.8) { said++; await spat(io, i, "eye", sw.j, talk, { side: (z) => tr[z][sw.j] < 0 }); hear(sw.j, -0.15, i); } }
    if (!said) await io.say(talk[0], "same", {});
    for (let t = me ? 0 : 9; t < 4; t++) {
      const O = A.filter((i) => i), v = await io.choose({ q: "話し合い", sub: "札の名を口に出すな", tag: "talk", opts: [...(split(0) ? [{ t: "どっちを信じる?", v: "which" }] : []), { t: "疑う", v: "sus" }, { t: "手を組む", v: "pact" }, { t: "札を答える", v: "end", hot: true }] }); if (v === "end") break;
      if (v === "which") { const [a, b] = got[0].map((g) => g.j); await io.say(0, `${io.name(a)}と${io.name(b)}、答えがちがう。どっちを信じる?`); for (const g of got[0]) hear(g.j, -0.08); for (const i of mix(O.filter((x) => x !== a && x !== b)).slice(0, 3)) await io.say(i, "trust", { a: io.name(tr[i][a] + R() * 0.2 > tr[i][b] ? a : b) }); if (R() < 0.7) { const x = got[0].find((g) => g.lie)?.j ?? a; await io.say(x, R() < 0.5 ? "deny" : "back"); } }
      else { const [x] = await io.pick({ q: v === "sus" ? "だれを疑う?" : "だれと組む?", sub: v === "sus" ? "みんなの見る目が変わる" : "次の番から本当を教え合う約束", who: O, n: 1, tag: v }); if (v === "sus") { await io.say(0, `${io.name(x)}の答え、嘘だと思う`); hear(x, -0.22); feel(x, 0, -0.4); await io.say(x, R() < 0.6 ? "deny" : "back"); const o = any(O.filter((i) => i !== x)); if (o) await io.say(o, tr[o][x] < -0.1 ? "agree" : "no"); } else { await io.say(0, `${io.name(x)}、組まないか。本当だけ教え合おう`); if (tr[x][0] + (kind[x] === "sly" ? 0.5 : 0.2) > R() * 0.5 - 0.05) { pact[x] = 0; feel(x, 0, 0.45); await io.say(x, "pact"); } else await io.say(x, "nopact"); } }
    }
    // 答え合わせ
    const mine = !me ? null : await io.cards({ q: "自分の札を答えろ", sub: got[0].map((g) => `${io.name(g.j)}「${SUIT[g.c]}」${g.sw ? "（汗）" : ""}`).join("　"), tag: "answer", got: got[0] }), ans = N.map(() => null); ans[0] = mine;
    for (const i of A) if (i) { const w = [0, 0, 0, 0]; for (const g of got[i]) { const c = cl(0.72 + tr[i][g.j] * 0.4 - (g.sw ? 0.3 : 0), 0.04, 0.97); for (let s = 0; s < 4; s++) w[s] += Math.log(s === g.c ? c : (1 - c) / 3); } ans[i] = best([0, 1, 2, 3], (s) => w[s] + R() * 0.1)[0]; }
    const dead = A.filter((i) => ans[i] !== card[i]); log.push({ r, card, ans, got, A });
    await io.fx("reveal", ans, card, dead, foe);
    for (const i of dead) { alive[i] = false; const l = got[i].filter((g) => g.lie).map((g) => g.j); if (i) { await io.say(i, l.length ? "last" : "lost", { a: l.length ? io.name(l[0]) : "" }, { point: l[0] }); for (const j of l) out[j]++; } else { me = false; for (const j of l) out[j]++; if (l.length) await io.fx("betray", l[0], 0); fell = r; } await io.fx("die", i); for (const j of l) { hear(j, -0.5); } }
    for (const i of A) for (const g of got[i]) if (g.lie) notes.push(`${r}番 ${io.name(g.j)}が${io.name(i)}に「${SUIT[g.c]}」と嘘。本当は「${SUIT[card[i]]}」`); board();
    if (me) for (const g of got[0]) if (g.lie) out[g.j]++; if (foe && !alive[foe]) drag = got[foe].some((g) => !g.j && g.lie); for (const i of live()) for (const g of got[i]) { if (!i) continue; feel(i, g.j, g.lie ? -0.7 : g.j || me ? 0.25 : K1.heed); if (g.lie && g.j) { hear(g.j, -0.18, i); if (R() < 0.75 && alive[g.j]) { out[g.j]++; board(); await spat(io, i, "lied", g.j, live(), { third: 0.25, back: 0.6 }); } } } board();
    if (!me && foe == null) { const B = live(); if (!B.length || r === ROUNDS) break; const l = got[0].filter((g) => g.lie && alive[g.j]).map((g) => g.j); [foe] = await io.pick({ q: "死んだ。だれを道連れにする?", sub: l.length ? `${l.map((j) => io.name(j)).join("と")}の嘘で死んだ` : "毎番1枚、耳もとに吹きこめる", who: B, n: 1, tag: "foe" }); tr[foe][0] = K1.voice; await io.fx("ghost", foe); }
  }
  const L = live(), share = L.length ? Math.floor(POT / L.length) : 0;
  return { win: me, drag, title: me ? (L.length === 1 ? "ひとり勝ち" : "生き残った") : drag ? "道連れ" : "死亡", sub: me ? `${L.length}人で山分け。小判${share}枚` : drag ? `${io.name(foe)}を吹きこみで仕留めた` : foe && !alive[foe] ? `${io.name(foe)}が勝手に死んだ` : `${fell}番目で札を外した`, head: ["", "嘘", "取り分"], rows: best(N, (i) => (alive[i] ? 100 : 0) - lies[i]).map((i) => [i, `${lies[i]}回`, alive[i] ? `${share}枚` : "死"]), log, lies, left: L.length, notes };
}
