// 道連れの出来事。文、答え、起きることの表と計算。画面は持たない
// a: 答え [名前, 起きること, 結果の文]。2人で同じ答えを選ぶ。each: 1人ずつ別々に選び、自分のお守りにだけ効く。命と札の数は1人あたり半分。one: 1人の時の答え。who: そのリーダーがいる時だけ出る答え
// step: 続けるかやめるか。[外れる割合, 起きること] を順に。go 続ける、end やめる、lose 外れ
// 起きること: ["hp",±n] ["max",±n] ["lv",n] ["charm",レア度] ["drop"] ["mark",札効果,どの札,枚数] ["cut",n] ["relic"] ["mix",変わり札,n] ["ult"] ["soft",割合] ["odds",確率,当たり,外れ] ["lots",[[重み,中身]..]] ["fight"] ["copy"] ["swap"]
import { CHARM, HIKARI, KASU, KIND, MARK, TAN, TANE, TOP, gain, shuffle } from "./oni-core.js";
import { KA, RELIC, addKa } from "./michi-gear.js";
const BALLS = [[15, [["relic"]]], [30, [["lv", 1]]], [25, [["mix", "fuku", 1]]], [20, [["hp", 10]]], [10, [["mix", "bin", 1]]]];
export const EVENT = {
  jizo: { each: 1, n: "首なし地蔵", s: "道ばたの地蔵。首がない", a: [["手を合わせる", [["hp", 10]], "地蔵が うなずいた気がした"], ["首を探してやる", [["max", -8], ["charm", 3]], "首が礼を言って消えた"]], who: ["mukuro", "頭蓋を貸してやる", [["charm", 3], ["hp", 5]], "「軽くてよい首だ」"] },
  cho: { each: 1, n: "丁半の鬼", s: "「張るかい?」 鬼が壺を振る", a: [["張る", [["odds", 0.5, [["lv", 2]], [["hp", -8]]]]], ["見物する", [["hp", 6]], "鬼が酒をおごってくれた"]], who: ["oni", "鬼どうしで飲む", [["hp", 10], ["lv", 1]], "勝負はどこかへ消えた"] },
  sumi: { n: "墨入れの婆", s: "「その札 わしに彫らせな」", a: [["札を差し出す", [["hp", -5], ["mark", "bai", HIKARI, 5]], "婆の針が光った"], ["いらない札を売る", [["cut", 4]], "山札が軽くなった"]], who: ["moku", "目利きを見せる", [["mark", "bai", HIKARI, 5], ["hp", 5]], "「ほう わかる目だね。百もあるのに」"] },
  fune: { n: "沈みかけの舟", s: "「荷を捨てりゃ助かる!」 船頭が叫ぶ", a: [["荷を拾ってやる", [["hp", -7], ["relic"]], "荷の底に光るもの"], ["舟を押してやる", [["hp", 5], ["lv", 1]], "船頭が櫂を振って去った"]], who: ["kapa", "もぐって引き上げる", [["relic"], ["hp", 5]], "水の中なら負けない"] },
  ido: { n: "古井戸の声", s: "底から誰かが呼んでいる", a: [["手を伸ばす", [["odds", 0.5, [["relic"]], [["hp", -9]]]]], ["札を落とす", [["mark", "nijo", TAN, 4]], "落とした札が増えて戻った"]], who: ["kubi", "首をのばしてのぞく", [["relic"]], "底の誰かが悲鳴をあげた"] },
  ten: { each: 1, n: "大天狗の試し", s: "「ほう ここまで来たか。わしの力 使ってみるか」", big: 1, a: [["さらう力を借りる", [["mix", "ten", 2]], "「困ったら札をめくれ」"], ["風の力を借りる", [["mix", "kaze", 2]], "羽団扇がひとあおぎ"], ["組み手を願う", [["hp", -8], ["lv", 2]], "「筋は悪くない」"]], who: ["tengu", "弟子だと名乗る", [["mix", "ten", 2], ["mix", "kaze", 1]], "「羽の使い方がなっとらん。持っていけ」"] },
  bin: { n: "貧乏神", s: "「すまんが しばらく憑いていってもいいかね」", a: [["連れていく", [["mix", "bin", 2], ["relic"]], "「宿賃がわりじゃ」"], ["飯をおごる", [["hp", -7], ["mix", "fuku", 2]], "食い終わったら福の神の顔になった"], ["塩をまく", [["cut", 2]], "「けちじゃのう」"]] },
  warashi: { each: 1, n: "座敷童", s: "「遊んでくれるまで どかないよ」", a: [["手まりで遊ぶ", [["ult"], ["hp", 4]], "体の奥から力がわく"], ["寝かしつける", [["hp", 13]], "つられて2刻ほど眠った"]] },
  neko: { each: 1, n: "猫又の酒場", s: "「いらっしゃい。お代は明日でいいニャ」", a: [["一杯だけ", [["hp", 8]], "いい酒だった"], ["朝まで飲む", [["hp", 22], ["mix", "bin", 2]], "ふところが空っぽ"], ["皿洗いをする", [["hp", -4], ["lv", 1]], "「筋がいいニャ」"]] },
  ame: { each: 1, n: "雨宿りの社", s: "祠が2つ。片方だけ灯りがついている", a: [["薬師さまに祈る", [["mix", "kusu", 2]], "薬の匂いのする札が2枚"], ["福の神に賽銭", [["hp", -5], ["mix", "fuku", 2]], "鈴が2回鳴った"]] },
  onibi: { n: "鬼火の群れ", s: "青い火が ふらふら寄ってくる", a: [["札に封じる", [["hp", -4], ["mix", "onibi", 3]], "札の中で火が笑っている"], ["道案内を頼む", [["hp", 8]], "近道を抜けて足が軽い"]], who: ["kitsune", "狐火と踊らせる", [["mix", "onibi", 3], ["hp", 6]], "朝まで輪になって踊った"] },
  inu: { n: "送り犬", s: "後ろの足音が止まらない", a: [["握り飯をやる", [["hp", -3], ["soft", 0.3]], "次の敵に先に噛みついてくれるらしい"], ["振り返らずに走る", [["hp", 5]], "朝の匂いがした"]] },
  soba: { n: "のっぺらぼうの蕎麦屋", s: "「お客さん こんな顔を見ませんでしたか」", a: [["黙ってすする", [["odds", 0.7, [["hp", 18]], [["hp", -8]]]]], ["顔を描いてやる", [["mark", "kage", KASU, 5]], "「男前になりやした」"]] },
  retsu: { n: "夜の葬列", s: "提灯の列。棺がやけに軽そうだ", a: [["列に加わる", [["hp", -5], ["cut", 6]], "余計なものを置いてきた"], ["手を合わせて見送る", [["max", 6], ["hp", 6]], "棺の中から礼の声"]] },
  tsuji: { n: "辻斬り", s: "「その首 置いていけ」", a: [["受けて立つ", [["fight"]], "刀が鳴る"], ["逃げる", [["hp", -5]], "背中がすこし寒い"]], who: ["nue", "化けておどかす", [["charm", 2], ["lv", 1]], "刀も荷物も置いて逃げた"] },
  kagami: { n: "合わせ鏡", s: "鏡の中の2人が 先に動いた", a: [["のぞきこむ", [["copy"]], "鏡の向こうと持ち物が混ざった"], ["叩き割る", [["hp", -4], ["mark", "hikari", TANE, 1]], "かけらが札に刺さった"]], one: [["のぞきこむ", [["lv", 2]], "鏡の自分が笑った"], ["叩き割る", [["hp", -4], ["mark", "hikari", TANE, 1]], "かけらが札に刺さった"]] },
  mono: { each: 1, n: "付喪神の物々交換", s: "古道具たちが店を広げている", a: [["取りかえる", [["swap"]], "「いい目をしとる」"], ["茶だけもらう", [["hp", 6]], "急須が照れている"]], who: ["kaji", "叩き直してやる", [["lv", 2]], "古道具たちが列を作った"] },
  enma: { each: 1, n: "閻魔の帳簿", s: "「旅の者。道中で嘘をついたな?」", a: [["正直に言う", [["hp", -6], ["lv", 2]], "「罰は受けろ。だが気に入った」"], ["しらを切る", [["odds", 0.5, [["charm", 3]], [["hp", -11]]]]]], who: ["hebi", "嘘つきの名を告げる", [["charm", 3]], "「その男の舌なら もう抜いた」"] },
  gake: { n: "崖の上の宝", s: "綱が1本。上で何か光っている", a: [["登る", [["hp", -9], ["relic"]], "爪が割れた。それでも届いた"], ["下で落とし物を拾う", [["charm", 1], ["hp", 4]], "先に登った誰かの荷物らしい"]], who: ["kumo", "糸で登る", [["relic"]], "あくびしながら着いた"] },
  bake: { each: 1, n: "狸の店じまい", s: "「どれでも持ってけ。化けてても文句なしだ」", a: [["茶釜", [["hp", 12]], "尻尾が生えていた。茶はうまかった"], ["葛籠", [["charm", 3], ["mix", "nise", 4]], "半分は葉っぱだった"], ["屏風", [["hp", -6], ["mark", "yobi", KASU, 3]], "屏風の虎が札に飛びうつった"]], who: ["tanu", "昔なじみの値段で", [["charm", 3], ["hp", 6]], "腹つづみで見送られた"] },
  kimo: { n: "三本の抜け道", s: "どの道からも誰かの声がする", a: [["竹やぶ", [["hp", -6], ["cut", 4]], "枝に荷を引っかけて身軽になった"], ["墓場", [["mix", "akumu", 2], ["charm", 3]], "墓の主が土産をくれた"], ["滝", [["hp", 9]], "打たれたら目がさめた"]] },
  seki: { n: "赤鬼と青鬼の関所", s: "「通りたきゃ どっちかの言うことを聞け」", a: [["赤鬼と腕ずもう", [["hp", -8], ["charm", 2], ["lv", 1]], "「骨のあるやつだ」"], ["青鬼の荷を運ぶ", [["mix", "nise", 3], ["lv", 2]], "「中身は聞くな」"]] },
  hyaku: { n: "百物語", s: "1話ごとにろうそくが1本消える", go: ["もう1話 語る", "ろうそくが ふっと消えた"], end: ["ここでやめる", "残りの火を見て手を合わせた"], step: [[0.12, [["hp", 6]]], [0.25, [["lv", 1]]], [0.4, [["relic"]]]], lose: [[["hp", -10]], "最後の火が消えた。青い行灯の女が笑っている"], who: ["biwa", "琵琶で弾き語る", [["relic"], ["hp", 4]], "青い行灯の女まで泣いている"] },
  fuku: { n: "福引きの化け猫", s: "「1回 命3つだニャ。3回まで」", go: ["ガラガラを回す", "カラン。玉が出た"], end: ["帰る", "「また来るニャ」"], step: Array.from({ length: 3 }, () => [0, [["hp", -3], ["lots", BALLS]]]) },
  baba: { each: 1, n: "奪衣婆", s: "「その重い荷 ここに置いていきな」", a: [["衣を脱ぐ", [["max", -6], ["lv", 2]], "寒い。そのぶん身が軽い"], ["お守りを差し出す", [["drop"], ["lv", 3]], "「釣りをやるよ」"], ["走って逃げる", [["hp", -4]], "爪が背中をかすめた"]] },
  mochi: { each: 1, n: "月の兎の餅つき", s: "「手が足りないの。ついてく?」", a: [["杵を取る", [["lv", 1], ["hp", 3]], "ぺったん。いい音が鳴った"], ["餅をもらう", [["hp", 11]], "のどに詰まらせかけた"], ["月をかじる", [["hp", -6], ["mark", "hikari", TAN, 2]], "兎が真っ青になった"]] },
};
const halve = (L) => L.map((q) => { const [k, a, b, c] = q, h = (x) => Math.sign(x) * Math.ceil(Math.abs(x) / 2); return k === "hp" || k === "max" ? [k, h(a)] : k === "mix" ? [k, a, h(b)] : k === "mark" ? [k, a, b, h(c)] : k === "cut" ? [k, h(a)] : k === "odds" ? [k, a, halve(b), halve(c)] : q; });
export const apart = (ev, ids) => !!EVENT[ev].each && ids.length > 1;
// その場で選べる答え。ids: いまいるリーダー。別々に選ぶ時は選ぶ本人が先頭。n: 何回続けたか。4つめは外れる割合(続ける時だけ)
export const opts = (ev, ids, n = 0) => { if (apart(ev, ids)) return opts(ev, [ids[0]]).map(([a, L, s]) => [a, halve(L), s]); const E = EVENT[ev], w = !n && E.who, a = E.step ? [[E.go[0], E.step[n][1], E.go[1], E.step[n][0]], [E.end[0], [], E.end[1]]] : (ids.length < 2 && E.one) || E.a; return [...a, ...(w && ids.some((id) => id.split(":")[0] === w[0]) ? [w.slice(1)] : [])]; };
const SUIT = { [KASU]: "カス", [TAN]: "短冊", [TANE]: "タネ", [HIKARI]: "光" }, RARE = { 1: "並", 2: "上", 3: "極" }, TENTH = { 0.5: "半々", 0.7: "7割" };
// 起きることを文にする。画面の説明はぜんぶここから作るので、中身とずれない
export function word(q, two) {
  const [k, a, b, c] = q; if (k === "hp") return `命${a > 0 ? "+" : ""}${a}`; if (k === "max") return `命の上限${a > 0 ? "+" : ""}${a}`; if (k === "lv") return `${two ? "2人とも" : ""}お守り${a}つLv+1`; if (k === "charm") return `${two ? "2人とも" : ""}${RARE[a]}のお守り1つ`; if (k === "drop") return `${two ? "2人とも" : ""}一番下のお守りを1つ失う`; if (k === "lots") return "何か1つ当たる";
  if (k === "mark") return `${SUIT[b]}${c}枚に${MARK[a].n}`; if (k === "cut") return `カス${a}枚を山札から外す`; if (k === "relic") return "秘宝1つ"; if (k === "mix") return `山札に${KA[a].n}${b}枚`; if (k === "ult") return "奥義が満タン"; if (k === "soft") return `次の敵の命-${Math.round(a * 100)}%`; if (k === "fight") return "強敵と戦う 勝てば秘宝"; if (k === "copy") return "おたがいの一番いいお守りを写しあう"; if (k === "swap") return `${two ? "2人とも" : ""}一番下のお守りが1つ上のレア度に化ける`;
  if (k === "odds") return `${TENTH[a] || Math.round(a * 100) + "%"}で${words(b, two)} 外れたら${words(c, two)}`; return "";
}
export const words = (L, two) => L.map((q) => word(q, two)).filter(Boolean).join(" ") || "何も起きない";

/* ---- 計算 ---- */
const alive = (T) => T.p.map((_, i) => i).filter((i) => !T.p[i].out), give = (p, c) => { const s = { ch: new Set(p.ch), lv: p.lv, g: p.g }; gain(s, c); p.ch = [...s.ch]; };
const worth = (p, c) => CHARM[c].r * 10 + (p.lv[c] || 1), low = (p) => p.ch.filter((c) => c !== "kenbun").sort((x, y) => worth(p, x) - worth(p, y)), toss = (p, o) => { p.ch = p.ch.filter((c) => c !== o); delete p.lv[o]; delete p.g[o]; };
// L を順に起こす。who: 効く人。tool: 秘宝やお守りの並べ方を michi-road.js から受けとる。返すのは {W: 起きたことの文, fight}
export function happen(T, L, r, tool, who = alive(T)) {
  const W = [], A = who, two = A.length > 1; let fight = 0, good = 0; const nm = (c) => CHARM[c].n, train = (p) => { const L = p.ch.filter((c) => CHARM[c].v && (p.lv[c] || 1) < TOP), c = L[Math.floor(r() * L.length)]; if (c) { p.lv[c] = (p.lv[c] || 1) + 1; return nm(c); } return ""; };
  const run = (L) => { for (const q of L) { const [k, a, b, c] = q;
    if (k === "hp") { const was = T.life; T.life = Math.max(1, Math.min(T.max, T.life + a)); good += a; W.push(a > 0 && T.life === was ? "命はもう満タン" : word(q, two)); }
    else if (k === "max") { T.max += a; T.life = Math.min(T.life, T.max); W.push(word(q, two)); }
    else if (k === "lv") { const S = []; for (const i of A) for (let n = 0; n < a; n++) { const s = train(T.p[i]); if (s) S.push(s); } good += 9; W.push(S.length ? [...new Set(S)].map((s) => `${s}がLv+1`).join(" ") : "鍛えられるお守りがなかった"); }
    else if (k === "charm") { const S = []; for (const i of A) { const c = tool.charm(T, i, r, a); if (c) { give(T.p[i], c); S.push(nm(c)); } } good += 20; W.push(S.length ? `お守り ${S.join("と")}` : ""); }
    else if (k === "drop") { const S = []; for (const i of A) { const p = T.p[i], o = low(p)[0]; if (p.ch.length < 2 || !o) continue; toss(p, o); S.push(nm(o)); } W.push(S.length ? `${S.join("と")}を失った` : "手放せるお守りがなかった"); }
    else if (k === "mark") { const C = shuffle(Array.from({ length: 48 }, (_, x) => x).filter((x) => KIND[x] === b && !T.cut.includes(x) && T.mk[x] !== a && MARK[a].ok(x)), r).sort((x, y) => !!T.mk[x] - !!T.mk[y]).slice(0, c); for (const x of C) T.mk[x] = a; good += 9; W.push(`${SUIT[b]}${C.length}枚に${MARK[a].n}`); }
    else if (k === "cut") { let n = 0; for (let t = 0; t < a / 2; t++) { const S = tool.spare(T, r); if (!S || T.cut.length > 10) break; for (const x of S) { T.cut.push(x); delete T.mk[x]; n++; } } good += 6; W.push(n ? `カス${n}枚を外した` : "もう外せるカスがなかった"); }
    else if (k === "relic") { const x = tool.relic(T, r); good += 20; W.push(x ? `秘宝 ${RELIC[x].n}` : "箱は空だった"); }
    else if (k === "mix") { for (let n = 0; n < b; n++) addKa(T.mix, a); good += KA[a].good ? 9 : -9; W.push(word(q, two)); }
    else if (k === "ult") { for (const i of A) T.p[i].u = 30; good += 9; W.push(word(q, two)); }
    else if (k === "soft") { T.soft = a; good += 9; W.push(word(q, two)); } else if (k === "fight") fight = 1;
    else if (k === "copy") { const B = A.map((i) => [...T.p[i].ch].sort((x, y) => worth(T.p[i], y) - worth(T.p[i], x))), S = []; A.forEach((i, n) => { const c = B[1 - n]?.find((x) => !T.p[i].ch.includes(x)) || B[1 - n]?.[0]; if (c) { give(T.p[i], c); S.push(nm(c)); } }); good += 15; W.push(S.join("と")); }
    else if (k === "swap") { const S = []; for (const i of A) { const p = T.p[i], o = low(p).find((c) => CHARM[c].r < 3), x = o && tool.charm(T, i, r, CHARM[o].r + 1); if (!x) continue; toss(p, o); give(p, x); S.push(`${nm(o)}→${nm(x)}`); } good += 9; W.push(S.join(" ") || "取りかえるものがなかった"); }
    else if (k === "odds") run(r() < a ? b : c); else if (k === "lots") { let v = r() * a.reduce((s, x) => s + x[0], 0); run((a.find((x) => (v -= x[0]) < 0) || a[0])[1]); }
  } }; run(L); return { W: W.filter(Boolean), fight, good };
}
