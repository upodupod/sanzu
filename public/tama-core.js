// 魂撃ちの中身。サーバーの本番、スマホの先読み、カードの見本は、すべてこの同じ計算で動く
import { AID, GUARD, TICK, chill, phoenix, ringOf, shardsOf } from "./tama-evo.js";
import { firm } from "./kin-lib.js";
import { STYLE, gust } from "./tama-style.js";
import { KIN, all } from "./kin.js";
export const GOAL = 5, R = 0.4, ORB = 1.25, SIZES = [{ name: "小", w: 11, h: 13 }, { name: "中", w: 15, h: 18 }, { name: "大", w: 19, h: 23 }];
export const STAGES = { haka: { name: "墓地", text: "墓に隠れられる" }, kawa: { name: "三途の川", text: "流れに乗って対岸へ" }, goku: { name: "地獄", text: "床から火柱がふき出す" }, torii: { name: "鳥居", text: "もう一つの鳥居へ抜ける" }, hozuki: { name: "鬼灯", text: "撃って爆破できる" } };
export const GEM = 6; // 宝珠: まんなかに現れる時刻。取ると奥義がすぐ打てる
export const GATE = { r: 0.5, shot: 0.42 }, POT = { r: 1.7, d: 27, back: 7 }; // 鳥居: 人と弾が入る広さ。鬼灯: 爆ぜる広さ、傷、また実るまでの秒
// 異変: 3戦目から2戦に1回。全員に同じ変化がかかる。[名前, ひとこと, 色, 床の一文字]
export const ODD = { ougi: ["奥義乱舞", "奥義が3倍の早さでたまる", "#ffc21f", "奥"], idaten: ["韋駄天", "全員が速い。技もすぐ打てる", "#2ee6a6", "速"], dai: ["巨大化", "全員の攻撃が大きい", "#ff7a2a", "巨"], chi: ["血の宴", "与えた傷で命が戻る", "#ff3b5c", "血"], hozuki: ["鬼灯畑", "鬼灯だらけ。撃って爆破", "#ff9d1f", "爆"], housu: ["宝珠祭り", "宝珠が何度も現れる", "#ff5ab4", "宝"] };
// リーダー。role は武器、bars は射程・威力・動きの目安。act はボタンの名前、dash は [秒, 速さ]
export const CLASS = {
  gun: { name: "玉藻", role: "狐火", bars: [5, 3, 3], text: "離れた所から撃ち抜く", act: "突進", note: "弾をすり抜けて体当たり", hp: 114, spd: 4.5, rest: 2.1, want: 3.8, dash: [0.2, 15], ult: ["九尾の狐火", "9つの狐火が追いかける"] },
  kama: { name: "骸", role: "太刀", bars: [1, 5, 5], text: "ふところへ飛びこんで斬る", act: "斬込", note: "遠くまで一気に斬りこむ", hp: 126, spd: 4.9, rest: 2.6, want: 1.1, dash: [0.23, 18], ult: ["がしゃどくろ", "巨大な骨の刀で一直線に斬る"] },
  bomb: { name: "羅刹", role: "爆弾", bars: [4, 5, 2], text: "壁の向こうまで投げて爆破", act: "爆風", note: "まわりを弾ごと吹き飛ばす", hp: 137, spd: 4.4, rest: 3.2, want: 4.4, ult: ["阿修羅連撃", "爆弾の雨を降らせる"] },
  rei: { name: "絡新婦", role: "子蜘蛛", bars: [4, 2, 3], text: "子蜘蛛の群れに襲わせる", act: "突撃", note: "子蜘蛛が一斉に突っこむ", hp: 104, spd: 4.5, rest: 4, want: 4.4, ult: ["奈落の巣", "巨大な巣で足を止めて食らう"] },
  ten: { name: "鞍馬", role: "羽", bars: [3, 3, 4], text: "投げた羽が手もとへ戻る", act: "飛翔", note: "墓を飛びこえて突風で着地", hp: 112, spd: 4.7, rest: 2.9, want: 3, dash: [0.42, 10, 1], ult: ["天狗颪", "3つの竜巻が追いかける"] },
  ...Object.fromEntries(Object.entries(KIN).map(([k, q]) => [k, q.cls])),
};
// 奥義。need: たまるまでの傷の量(体力の倍率をかける)。戦をまたいで持ち越す。n: 数、d: 1発の傷(体力の倍率をかける)、T: 予告の秒
// 戦が進んだ時の体力の伸び。近くで斬り合う骸ほどゆるやか
export const GROW = { gun: -0.154, kama: -0.217, bomb: -0.075, rei: 0.242, ten: -0.189, tanu: 0.2, hebi: -0.021, kaji: 0.144, moku: 0.232, kapa: 0.149, biwa: -0.227, kubi: -0.182, nue: -0.007 };
export const ULT = { need: 215, back: 0.45, gun: { n: 9, d: 11.5, v: 6.6, h: 3.1 }, kama: { d: 58, T: 0.55, w: 1.35 }, bomb: { n: 14, d: 15.5, r: 1.25, T: 0.68 }, rei: { d: 13, r: 2.7, t: 3.4, arm: 0.4, men: 4 }, ten: { n: 3, d: 7, r: 0.8, v: 3.7, h: 1.5, t: 3.2, tick: 0.36 } };
// 名前がそのまま説明になるようにする。max は重ねられる枚数、cls が無いものは全クラス共通
const of = (cls, o) => Object.fromEntries(Object.entries(o).map(([k, [name, max]]) => [k, { name, max, cls }]));
export const CARDS = {
  ...of(undefined, { haya: ["攻撃が速い", 3], dai: ["攻撃が大きい", 3], niku: ["体力が増える", 3], ashi: ["足が速い", 3], tame: ["必殺が早くたまる", 2], chi: ["命中で回復", 3], doku: ["攻撃に毒がつく", 3], koori: ["攻撃で凍らせる", 2], wa: ["火の玉が回る", 3], tate: ["盾が1回ふせぐ", 2], mi: ["一度だけ生き返る", 1] }),
  ...of("gun", { futa: ["弾が増える", 3], hane: ["弾がはね返る", 3], oi: ["弾が追いかける", 3], ware: ["弾が割れる", 2], nuke: ["弾が壁をすり抜ける", 1], maki: ["突進で弾をまく", 2], kaeshi: ["突進で弾を奪う", 1] }),
  ...of("kama", { nami: ["斬撃から刃が飛ぶ", 3], mawa: ["まわりを全部斬る", 1], hajiki: ["弾を斬って返す", 1], nibai: ["続けてもう一度斬る", 2], ikari: ["傷つくほど強い", 2], hiki: ["斬って引き寄せる", 1], tobi: ["斬込が続けて使える", 2] }),
  ...of("bomb", { kazu: ["爆弾が増える", 3], moe: ["火が床に残る", 3], ko: ["小さい爆弾が散る", 2], nido: ["2回爆発する", 1], hop: ["爆弾がはねて進む", 2], jirai: ["歩いた跡に地雷", 2], fuku: ["爆風が大きい", 2] }),
  ...of("rei", { fue: ["子蜘蛛が増える", 3], uchi: ["子蜘蛛が弾を撃つ", 2], sude: ["倒れた子蜘蛛が爆発", 2], hashi: ["子蜘蛛が速い", 2], modo: ["子蜘蛛がすぐ戻る", 2], mamo: ["子蜘蛛の数だけ固くなる", 1], bai: ["突撃の数が2倍", 1] }),
  ...of("ten", { mai: ["羽が増える", 3], todo: ["羽がその場で回る", 2], kaeri: ["戻る羽が強い", 2], harau: ["羽が弾を消す", 1], maku: ["飛翔で羽をまく", 2], oro: ["着地の風が大きい", 2], uke: ["羽を受けて早投げ", 2] }),
  ...Object.assign({}, ...Object.entries(KIN).map(([k, q]) => of(k, q.cards))),
};
// 2枚そろうと起きる合体技
export const COMBO = {
  hanabi: { need: ["hane", "ware"], name: "花火", text: "はね返るたびに割れる" }, nage: { need: ["oi", "wa"], name: "火の輪投げ", text: "回る火が飛んでいく" }, arashi: { need: ["futa", "haya"], name: "弾の嵐", text: "ときどき全方向に撃つ" },
  tatsu: { need: ["mawa", "nami"], name: "竜巻", text: "刃が8方向に飛ぶ" }, oni: { need: ["ikari", "chi"], name: "吸血鬼", text: "ピンチの時の回復が1.5倍" }, hyou: { need: ["hiki", "koori"], name: "氷の鎖", text: "引き寄せた相手が動けない" },
  umi: { need: ["moe", "dai"], name: "火の海", text: "床の火が大きく長く残る" }, kiri: { need: ["ko", "doku"], name: "毒の霧", text: "爆発のあとに毒が残る" }, hara: { need: ["jirai", "tame"], name: "地雷原", text: "地雷を3つずつ置く" },
  hyakki: { need: ["fue", "modo"], name: "百鬼夜行", text: "子蜘蛛がもう3体増える" }, michi: { need: ["sude", "bai"], name: "道連れ", text: "突撃した子蜘蛛が必ず爆発" }, onibi: { need: ["hashi", "wa"], name: "鬼火の群れ", text: "子蜘蛛が燃えて強くなる" },
  tsubame: { need: ["kaeri", "haya"], name: "燕返し", text: "戻った羽がもう一度飛ぶ" }, tsumuji: { need: ["todo", "dai"], name: "つむじ風", text: "回る羽が敵を吸いこむ" }, fubuki: { need: ["mai", "maku"], name: "羽吹雪", text: "着地でも羽をまく" },
  bourei: { need: ["nuke", "oi"], name: "亡霊弾", text: "どこまでも追いかける" }, yomeiri: { need: ["maki", "kaeshi"], name: "狐の嫁入り", text: "突進の弾が敵を追う" },
  shinsoku: { need: ["tobi", "nibai"], name: "神速", text: "斬込の締めに全方位斬り" }, kagami: { need: ["hajiki", "nami"], name: "鏡割り", text: "返した弾が3つに割れる" },
  raiko: { need: ["kazu", "haya"], name: "雷太鼓", text: "4投ごとに全方位へ爆弾" }, jiware: { need: ["fuku", "nido"], name: "地割れ", text: "爆風が敵へ走る" },
  issei: { need: ["uchi", "hashi"], name: "一斉射撃", text: "子蜘蛛が3方向に撃つ" }, mayu: { need: ["mamo", "tate"], name: "糸の繭", text: "割れた盾から子蜘蛛が2体" },
  kaza: { need: ["harau", "uke"], name: "風車", text: "受けた羽が突風を起こす" }, kogara: { need: ["oro", "koori"], name: "木枯らし", text: "着地の風で敵が凍る" },
  hiashi: { need: ["ashi", "wa"], name: "火の足あと", text: "走ったあとが燃える" }, niou: { need: ["tate", "niku"], name: "仁王立ち", text: "割れた盾が敵を吹き飛ばす" }, hyouzuke: { need: ["doku", "koori"], name: "氷漬け", text: "3発目で敵が凍りつく" }, fushi: { need: ["mi", "chi"], name: "不死鳥", text: "復活の炎がまわりを焼く" },
  ...all("combo"),
};
// いまの力 c には、札の枚数のほかに、合体技の育ち具合も入る。"*名": 1合体 2進化 3極。並びは進化した順
const grade = (n) => (c) => Object.keys(c).flatMap((k) => (k[0] === "*" && c[k] >= n ? [k.slice(1)] : []));
export const combos = grade(1), evos = grade(2), tops = grade(3);
// 進化: 合体技の材料を、合わせて4枚（少ないものは全部）まで重ねた時。最初の3つまで。[名前, ひとこと, 極, 流派]
// 極: 進化した札をもう1枚取った時。流派: リーダー専用の進化のうち、最初の1つで変わる基本の攻撃（中身は tama-style.js）
export const SLOT = 3, EVO = {
  hanabi: ["大花火", "はねて爆ぜる花火玉も飛ぶ", "大輪が2倍の大きさ", "壁ではねて爆ぜる花火玉を連発"], nage: ["太陽", "巨大な火の玉が焼きつくす", "太陽が3つ", "何でも貫く巨大な1発"], arashi: ["百狐", "狐火の群れが敵を追う", "狐火が2倍", "狐火を連射"], bourei: ["怨霊", "怨霊が敵を追い回す", "怨霊が巨大化", "どこまでも追う怨霊を放つ"], yomeiri: ["狐の大行列", "突進の道から狐火の列", "突進が2倍早くたまる", "撃たずに走る。足あとが狐火になる"],
  tatsu: ["大車輪", "巨大な刃が回り続ける", "刃が2枚増える", "刀を振り回したまま歩く"], oni: ["血の鬼神", "血の刃が飛び続ける", "血の刃が巨大化", "遠くまで飛ぶ血の刃"], hyou: ["氷地獄", "近くの敵をまとめて氷漬け", "遠くの敵まで凍る", "鎖で引き寄せ凍らせて斬る"], shinsoku: ["無間斬り", "斬込の道を何度も斬る", "斬込が2倍早くたまる", "斬込の連発。当たればもう1回"], kagami: ["千の鏡", "近づく弾をすべて斬り返す", "返した弾が3つに増える", "弾を全部斬り返す。鏡の刃も飛ぶ"],
  umi: ["灼熱地獄", "歩いた所が火の海", "炎が巨大化", "爆弾をやめて火炎放射"], kiri: ["瘴気", "毒の霧が敵を追いかける", "霧が2倍速い", "爆弾をやめて敵を追う毒の霧"], hara: ["連鎖地獄", "敵の足もとに地雷。次々と誘爆", "地雷が2倍", "爆弾をやめて地雷をばらまく"], raiko: ["雷神", "敵の頭上に雷が落ち続ける", "雷が2本ずつ落ちる", "どこにいる敵にも雷が落ちる"], jiware: ["大噴火", "爆風の先で溶岩が噴く", "噴火が3方向", "地面を走る噴火"],
  hyakki: ["女郎蜘蛛", "巨大な親蜘蛛が暴れる", "親蜘蛛が2匹", "子蜘蛛の代わりに巨大な親蜘蛛"], michi: ["不死の群れ", "爆ぜる子蜘蛛が湧き続ける", "湧く数が2倍", "子蜘蛛が大群に。当たって爆発"], onibi: ["火の車", "子蜘蛛が床を焼いて走る", "床の炎が巨大化", "燃える子蜘蛛がまわりを回る"], issei: ["蜘蛛の砲列", "子蜘蛛が休まず撃ち続ける", "糸玉が巨大化", "子蜘蛛がそばに並んで一斉射撃"], mayu: ["糸の城", "割れた盾がすぐ戻る。糸で縛る", "糸の巣が巨大化", "糸玉で縛って引き寄せる"],
  tsubame: ["千羽", "羽が敵から敵へ飛び続ける", "2倍長く飛び続ける", "羽が戻らず敵を襲い続ける"], tsumuji: ["大竜巻", "竜巻が敵を吸いこんで進む", "竜巻が2つ", "竜巻を投げて指の向きへ動かす"], fubuki: ["羽の嵐", "まわりに羽が舞い続ける", "舞う羽が2倍", "羽がまわりで渦を巻き続ける"], kaza: ["風神", "突風が弾も敵も吹き飛ばす", "突風が巨大化", "扇の突風で弾も敵も吹き飛ばす"], kogara: ["大寒波", "着地で一面が凍りつく", "凍る広さが2倍", "飛翔の連発。着地で凍らせる"],
  hiashi: ["火車", "走った道が燃えさかる", "炎の道が2倍の太さ"], niou: ["金剛", "割れた盾が弾の雨になる", "弾の雨が2倍"], hyouzuke: ["絶対零度", "凍った敵が砕け散る", "飛び散る氷が2倍"], fushi: ["鳳凰", "2度よみがえる。炎の翼つき", "3度よみがえる"],
  ...all("evo"),
};
export const full = (k) => Math.min(4, COMBO[k].need.reduce((a, q) => a + CARDS[q].max, 0)), sum = (k, c) => COMBO[k].need.reduce((a, q) => a + (c[q] || 0), 0);
// リーダーが使える合体技。専用(own)か、全員共通か
export const arts = (cls, own) => Object.keys(COMBO).filter((k) => { const L = COMBO[k].need.map((q) => CARDS[q].cls).filter(Boolean); return own ? L.includes(cls) : !L.length; });
// 試合ごとの顔ぶれ: 専用5種から3種、共通4種から2種。同じリーダーなら、だれが使っても同じ
export const OWN = 3, COMMON = 2;
export const roster = (mix) => { const any = mix(arts(null, false)).slice(0, COMMON); return Object.fromEntries(Object.keys(CLASS).map((c) => [c, [...mix(arts(c, true)).slice(0, OWN), ...any]])); };
// 合体技の材料でなくても、いつも出る基礎の力
const BASE = ["haya", "dai", "niku", "ashi", "tame", "chi", "hop"];
export const base = (cls, c = {}) => BASE.filter((k) => !CARDS[k].cls || (CARDS[k].cls === cls && !evos(c).some((e) => STYLE[e]))); // 爆弾がはねる力は、爆弾を投げているうちだけ
// 極が3つそろった人は、この5つを上限なしで重ねられる。上限の先は、1枚ごとの伸びが少しずつ小さくなる
const STEP = { haya: 0.44, dai: 0.34, niku: 0.66, ashi: 0.5, chi: 1.1 }; // 上限の先の1枚が、ふだんの何枚ぶんか。1つに全振りしても、散らしても同じくらいの強さに
export const FREE = Object.keys(STEP), beyond = (c) => tops(c).length >= SLOT;
const QUICK = 4.3; // 連射はここまで。その先の「攻撃が速い」は1発の威力に回す。弾が増えすぎて重くならないように
const stack = (k, n) => { const m = CARDS[k]?.max; return n > m && STEP[k] ? m + STEP[k] * (n - m) ** 0.9 : n; };
// 札を1枚取ったあとの力。id は "札"、"*合体技"(材料を1枚ずつ)、"!進化"(極にする)。menu はこの試合の顔ぶれ
export function gain(c, id, menu) {
  const o = { ...c }; if (id[0] === "!") { if (o[`*${id.slice(1)}`] === 2) o[`*${id.slice(1)}`] = 3; return o; } for (const k of id[0] === "*" ? COMBO[id.slice(1)].need : [id]) o[k] = Math.max(o[k] || 0, Math.min(k === id && FREE.includes(k) && beyond(c) ? 99 : CARDS[k].max, (o[k] || 0) + 1));
  for (const k of menu) { const q = `*${k}`; if (!COMBO[k].need.every((n) => o[n])) continue; o[q] ||= 1; if (o[q] === 1 && sum(k, o) >= full(k) && evos(o).length < SLOT) { delete o[q]; o[q] = 2; } } return o;
}
// 札の枚数だけから、育ち具合まで決める（見本とテスト用）
export const ripe = (cards, menu = Object.keys(COMBO)) => { let o = {}; for (const k in cards) if (k[0] !== "*") o[k] = cards[k]; for (const k of menu) if (COMBO[k].need.every((n) => o[n])) o[`*${k}`] = sum(k, o) >= full(k) ? 2 : 1; for (const k in cards) if (k[0] === "*") o[k] = cards[k]; return o; };
// 必殺を使ってから、次に使えるまでの最短。当たらない時間(飛んでいる間と着地の直後)と同じ長さだけ、必ず姿をさらす
// たまるのがいくら早くても、当たらない時間は半分まで。ないと、もぐりっぱなしの相手に何も当たらなくなる
const SAFE = { bomb: 0.25, kapa: 0.15, kaji: 0.15, moku: 0.2, nue: 0.18, tanu: 0.22, hebi: 0.25, biwa: 0.12 };
export const lockOf = (s) => 2 * ((CLASS[s.cls].dash?.[0] || 0) + (s.E.shiro ? 0.32 : SAFE[s.cls] || 0)) * (s.dlen || 1);
export function stats(cls, c, odd) {
  const n = (k) => stack(k, c[k] || 0), on = {}, K = CLASS[cls], quick = Math.min(QUICK, n("haya")), fast = 0.79 ** quick, dai = n("dai"); for (const k of combos(c)) on[k] = 1; const E = {}; for (const k of evos(c)) E[k] = c[`*${k}`] > 2 ? 2 : 1; const sty = evos(c).find((k) => STYLE[k] && arts(cls, true).includes(k)) || null, Y = STYLE[sty];
  const s = { ...on, E, evs: Object.keys(E).length, orb: E.nage ? 0.55 : 0.21, cls, hp: K.hp + 35 * n("niku"), spd: K.spd * (1 + 0.15 * n("ashi")), rest: K.rest * 0.62 ** n("tame") * 0.9 ** n("ashi"), ch: 1 + n("tobi") + (E.yomeiri ? 1 : 0), chi: n("chi"), sip: SIP * (1 + 0.3 * Math.max(0, n("chi") - 3)), doku: n("doku"), koori: n("koori"), wa: n("wa") ? (E.nage ? 2 : 1 + n("wa")) : 0, tate: n("tate"), mi: n("mi") + (E.fushi || 0), sty, fast, want: Y?.want, wild: Y?.wild, shots: 0, bounce: 0, home: 0, split: 0, nuke: 0, size: 0.17, v: 7.4, dmg: 0, men: 0 };
  if (cls === "gun") Object.assign(s, { shots: 1 + n("futa"), cd: 0.72 * fast, dmg: 21.6 * (n("nuke") ? 1.3 : 1) * 1.3 ** dai * 0.83 ** n("futa"), size: 0.17 * 1.42 ** dai, v: 7.4 * 0.95 ** dai, bounce: 2 * n("hane"), home: n("oi") ? (0.7 + 0.55 * n("oi")) * (on.bourei ? 1.4 : 1) : 0, split: n("ware") ? 3 + n("ware") : 0, nuke: n("nuke"), maki: n("maki") ? 6 + 4 * n("maki") : 0, kaeshi: n("kaeshi"), rest: s.rest * (n("kaeshi") ? 0.62 : 1), wild: s.wild || n("hane") || n("oi") || n("nuke") || n("ware") });
  if (cls === "kama") Object.assign(s, { cd: 0.78 * fast, dmg: 14.8 * (n("hiki") ? 1.1 : 1) * 1.18 ** dai, reach: 1.65 * 1.17 ** dai, size: 0.3 * 1.15 ** dai, v: 8.5, nami: n("nami"), mawa: n("mawa"), hajiki: n("hajiki"), nibai: n("nibai"), ikari: n("ikari"), hiki: n("hiki") });
  if (cls === "bomb") Object.assign(s, { cd: 1.2 * fast, dmg: 30.6 * 1.12 ** dai, blast: 1.36 * 1.17 ** dai, kazu: 1 + n("kazu"), moe: n("moe"), ko: n("ko") ? 2 + n("ko") : 0, nido: n("nido"), hop: n("hop"), jirai: n("jirai"), fuku: n("fuku") });
  if (cls === "rei") Object.assign(s, { cd: 9, men: 2 + n("fue") + (on.hyakki ? 3 : 0), mdmg: 6 * 0.86 ** n("fue") * 1.25 ** dai * (on.onibi ? 1.75 : 1) * (on.hyakki ? 0.7 : 1), mhp: 20 * 1.4 ** dai, msize: 1.15 ** dai, mcd: 0.62 * fast * 0.78 ** n("hashi"), mv: 5.1 * (1 + 0.34 * n("hashi") + 0.08 * n("haya")), back: 3 * 0.64 ** n("modo") * fast ** 0.6, uchi: n("uchi"), sude: n("sude"), mamo: n("mamo"), bai: n("bai") });
  if (cls === "ten") Object.assign(s, { shots: 2 + n("mai"), cd: 1.2 * fast, dmg: 11.5 * 1.17 ** dai * 0.9 ** n("mai"), size: 0.24 * 1.2 ** dai, v: 9, todo: n("todo"), kaeri: n("kaeri"), harau: n("harau"), maku: n("maku") ? 3 + 3 * n("maku") : 0, oro: n("oro"), uke: n("uke") });
  if (KIN[cls]) Object.assign(s, KIN[cls].set(n, fast, dai, s)); Y?.set?.(s, n); { const k = 0.79 ** (quick - n("haya")); s.dmg *= k; if (s.mdmg) s.mdmg *= k; } if (E.yomeiri > 1 || E.shinsoku > 1) s.rest *= 0.5;
  if (odd === "idaten") { s.spd *= 1.28; s.rest *= 0.4; if (s.mv) s.mv *= 1.05; } if (odd === "chi") s.chi += 1.5; if (odd === "dai") { s.size *= 1.7; if (s.reach) s.reach *= 1.2; if (s.blast) s.blast *= 1.32; if (s.msize) { s.msize *= 1.35; s.mdmg *= 1.6; s.mhp *= 1.7; } }
  KIN[cls]?.last?.(s); s.lock = lockOf(s); return s;
}
// 回る火の位置は、時間だけで決まる
export const orbs = (p, t, n, big) => Array.from({ length: n }, (_, k) => { const a = t * (big ? 2.7 : 3.4) + (k * Math.PI * 2) / n + p.i, q = big ? 1.6 : ORB; return [p.x + Math.cos(a) * q, p.y + Math.sin(a) * q]; });
// 大車輪の刃。[向き, 長さ]
export const blades = (p, t) => { const n = p.s.E.tatsu > 1 ? 4 : 2; return Array.from({ length: n }, (_, k) => [t * 4.4 + (k / n) * Math.PI * 2 + p.i, p.s.sty === "tatsu" ? 2.4 * (p.s.reach / 1.65) ** 0.7 : 2.35]); };
// 霧が出る時刻と、内側の半径
export const fogAt = (w) => (w.W <= 11 ? 20 : w.W <= 15 ? 24 : 28);
export const ring = (t, w) => { const F = fogAt(w), A = Math.hypot(w.W, w.H) / 2; return t < F ? 99 : Math.max(t > F + 18 ? 0 : 1.3, A + 0.1 - ((t - F) * A) / 13.8); };
// 地獄の火柱。時刻だけで決まるので、スマホ側でも同じ場所に描ける。[x, y, 半径, 進み] 進みは0〜1が予告、1以上で噴き出す
const EVERY = 3.2, WARN = 1.25;
export function vents(w, t) {
  if (!w.hell) return []; const n = Math.floor((t - 1.2) / EVERY), u = t - 1.2 - n * EVERY; if (n < 0 || u > WARN + 0.5) return [];
  if (w.vn !== n) { w.vn = n; let s = ((w.hell * 7919 + n * 104729) % 2147483646) + 1; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; r(); r(); w.vl = Array.from({ length: Math.round((w.W * w.H) / 55) + Math.min(3, n >> 1) }, () => [1 + r() * (w.W - 2), 1 + r() * (w.H - 2), 0.95 + r() * 0.35]); }
  return w.vl.map(([x, y, q]) => [x, y, q, u / WARN]);
}
// 命中で回復できる量のたまり。体力に対する割合。毎秒この2割ずつ戻る
const SIP = 0.09;
// 連れているものの、弾の当たる大きさ。目は床にはりついていて弾が当たらない
const girth = (w, m) => (!m.k ? 0.28 * w.p[m.by].s.msize : m.k === 1 ? (m.big ? 0.95 : 0.4) : m.k === 2 ? 0.55 : m.k === 3 ? -9 : 0.55);
const inRiver = (w, y) => w.river && y > w.river[0] && y < w.river[1], turn = (a) => Math.atan2(Math.sin(a), Math.cos(a)), far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const stone = (w, x, y) => w.g.has(Math.floor(y) * w.W + Math.floor(x));
export const shut = (w, x, y, nuke) => x < 0.08 || y < 0.08 || x > w.W - 0.08 || y > w.H - 0.08 || (!nuke && stone(w, x, y));
// 鳥居に入ったら、対になる鳥居の場所を返す
const warp = (w, o, r) => { for (const [a, b, c, d] of w.gate) { if (Math.hypot(o.x - a, o.y - b) < r) return [c, d]; if (Math.hypot(o.x - c, o.y - d) < r) return [a, b]; } return null; };
// 弾を進める。0:そのまま 1:はね返った 2:壁に当たって消える
export function fly(b, dt, w) {
  let hit = 0; const n = Math.max(1, Math.ceil((Math.hypot(b.vx, b.vy) * dt) / 0.2)), h = dt / n;
  for (let k = 0; k < n; k++) for (const [p, v] of [["x", "vx"], ["y", "vy"]]) {
    b[p] += b[v] * h; if (!shut(w, b.x, b.y, b.nuke)) continue;
    b[p] -= b[v] * h; if (b.bo <= 0) return 2; b.bo--; b[v] = -b[v]; hit = 1;
  }
  if (w.gate && !b.nuke) { const q = warp(w, b, GATE.shot), v = Math.hypot(b.vx, b.vy); if (q && v > 1) { b.x = q[0] + (b.vx / v) * 0.55; b.y = q[1] + (b.vy / v) * 0.55; } }
  return hit;
}
// 人を進める。壁には滑るように沿う。川では流され、端まで行くと反対側に出る。slow は 1:遅い 2:動けない
const stuck = (w, p) => stone(w, p.x, p.y), clear = (w, p) => { let b = [p.x, p.y], bd = 1e9; for (let y = 0; y < w.H; y++) for (let x = 0; x < w.W; x++) if (!w.g.has(y * w.W + x)) { const d = Math.hypot(x + 0.5 - p.x, y + 0.5 - p.y); if (d < bd) { bd = d; b = [x + 0.5, y + 0.5]; } } return b; };
export function stride(p, dt, w) {
  const up = p.dash > 0 && p.over; // over: 壁の上を飛ぶ。墓の真上には降りず、もう少し先まで飛ぶ
  let v = 0, a = p.a; if (p.dash > 0) { p.dash -= dt; if (p.wind && p.a !== null) p.da += Math.max(-p.wind * dt, Math.min(p.wind * dt, turn(p.a - p.da))); v = p.dv; a = p.da; } else if (a !== null) v = p.v * (p.slow === 2 ? 0 : p.slow ? 0.5 : 1);
  const vx = (v ? Math.cos(a) * v : 0) + (p.kx || 0) + (inRiver(w, p.y) && !(p.dash > 0) ? w.river[2] : 0), vy = (v ? Math.sin(a) * v : 0) + (p.ky || 0), n = Math.max(1, Math.ceil((Math.hypot(vx, vy) * dt) / 0.2));
  for (let k = 0; k < n; k++) {
    p.x += (vx * dt) / n; p.y += (vy * dt) / n;
    if (!up || (p.dash <= 0 && !stuck(w, p))) for (let j = Math.floor(p.y - R); j <= p.y + R; j++) for (let i = Math.floor(p.x - R); i <= p.x + R; i++) {
      if (i < 0 || i >= w.W || !w.g.has(j * w.W + i)) continue; const qx = Math.max(i, Math.min(i + 1, p.x)), qy = Math.max(j, Math.min(j + 1, p.y)), dx = p.x - qx, dy = p.y - qy, d = Math.hypot(dx, dy);
      if (d >= R) continue; if (d > 1e-6) { p.x = qx + (dx / d) * R; p.y = qy + (dy / d) * R; } else { const s = [[p.x - i, -1, 0], [i + 1 - p.x, 1, 0], [p.y - j, 0, -1], [j + 1 - p.y, 0, 1]].sort((q, r) => q[0] - r[0])[0]; p.x += s[1] * (s[0] + R); p.y += s[2] * (s[0] + R); }
    }
    if (inRiver(w, p.y)) { const L = w.W - 2 * R; if (p.x > w.W - R) p.x -= L; else if (p.x < R) p.x += L; }
    p.x = Math.max(R, Math.min(w.W - R, p.x)); p.y = Math.max(R, Math.min(w.H - R, p.y));
  }
  if (w.gate) { p.gt = Math.max(0, (p.gt || 0) - dt); const q = !up && warp(w, p, GATE.r); if (q) { const e = vx || vy ? Math.atan2(vy, vx) : p.a ?? 0; p.x = Math.max(R, Math.min(w.W - R, q[0] + Math.cos(e) * 0.85)); p.y = Math.max(R, Math.min(w.H - R, q[1] + Math.sin(e) * 0.85)); p.gt = 0.4; } } // gt: くぐったばかり
  if (up && p.dash <= 0) { if (!stuck(w, p)) p.xt = 0; else if ((p.xt = (p.xt || 0) + dt) < 0.3) p.dash = 1e-4; else { [p.x, p.y] = clear(w, p); p.xt = 0; } }
  if (p.kx || p.ky) { const f = Math.max(0, 1 - dt * 9); p.kx *= f; p.ky *= f; if (Math.hypot(p.kx, p.ky) < 0.3) p.kx = p.ky = 0; }
}
export function sees(w, a, b) { const d = far(a, b), n = Math.ceil(d / 0.25); for (let k = 1; k < n; k++) if (stone(w, a.x + ((b.x - a.x) * k) / n, a.y + ((b.y - a.y) * k) / n)) return false; return true; }

// 傷の種類 kind 0:攻撃 1:毒 2:爆発 3:体当たり 4:霧 5:火柱 8:奥義
export const HELP = { r: 1.4, t: 1.6, hp: 0.45 }; // 助け起こし: 届く広さ、かかる秒、戻る命の割合
const THAW = [1.2, 1]; // 凍りっぱなしを防ぐ。合わせて1.2秒凍ったら解けて、そのあと1秒は凍らない
export class Field {
  constructor({ w = 11, h = 13, graves = [], river = null, hell = 0, gate = null, pots = [], gem = null, odd = null, who, spots, rnd = Math.random, hearts = true, tough = 1, king = -1, ou = [], team = null, rise = 1 }) {
    Object.assign(this, { team, W: w, H: h, g: new Set(graves.map(([x, y]) => y * w + x)), river, hell, gate, pots: pots.map(([x, y]) => ({ x, y, t: 0 })), r: rnd, hearts, king, tough, pw: (tough / 1.4) ** 0.5, lanes: [], waves: [], things: [], gone: [], t: 0, k: 0, ev: [], b: [], lobs: [], mines: [], pools: [], men: [], late: [], heart: null, gem: gem && [...gem], odd, gemT: odd === "housu" ? 3 : GEM, nh: 6, id: 0, kills: who.map(() => 0), pts: who.map(() => 0), out: [] });
    this.p = who.map(({ cls, cards, hard = 1 }, i) => { const s = stats(cls, cards, odd), [x, y] = spots[i]; s.hp = Math.round(s.hp * tough * hard * (tough / 1.4) ** GROW[cls]); const Q = STYLE[s.sty]?.k || [1, 1, 0], pow = hard * (Math.min(11, Math.max(5, tough)) / 8) ** Q[2] * (who.length === 2 ? Q[0] : who.length === 3 || team ? (Q[0] * Q[1]) ** 0.5 : Q[1]); s.dmg *= pow; if (s.mdmg) s.mdmg *= pow; return { i, s, x, y, a: null, f: Math.atan2(h / 2 - y, w / 2 - x), v: s.spd, max: s.hp, hp: s.hp, alive: true, dash: 0, z: KIN[cls]?.init?.() || {}, dv: CLASS[cls].dash?.[1] || 0, over: CLASS[cls].dash?.[2] || 0, wind: CLASS[cls].dash?.[3] || 0, rest: 0, lock: 0, next: false, ch: s.ch, cd: 0.5 + rnd() * 0.3, po: 0, pt: 0, pby: -1, cold: 0, ice: 0, icy: 0, thaw: 0, inv: 0, mi: s.mi, sh: s.tate ? 1 : 0, st: 0, by: -1, at: -9, vx: 0, vy: 0, n: 0, nage: 1, hi: 0, fz: 0, ft: 0, hot: {}, et: {}, rx: 0, born: 0, mine: 1.5, lick: s.hp * s.sip, burn: -1, ou: ou[i] || 0, ult: 0, uw: 0, ua: 0, up: team && rise ? 1 : 0, re: 0 }; });
    for (const f of this.p) for (let k = 0; k < f.s.men; k++) this.raise(f);
  }
  // 頭の中で先を試すための写し。元の戦いには何も起きない
  copy(r = () => 0.5) { const c = Object.create(Field.prototype); Object.assign(c, this, { r, ev: [], kills: [...this.kills], pts: [...this.pts], out: [...this.out], heart: this.heart && { ...this.heart } }); for (const k of ["b", "pots", "lobs", "mines", "pools", "men", "late", "lanes", "waves", "things", "gone"]) c[k] = this[k].map((o) => (o.L ? { ...o, L: [...o.L] } : { ...o })); const deep = (z) => Object.fromEntries(Object.entries(z).map(([k, v]) => [k, v && typeof v === "object" ? (Array.isArray(v) ? v.map((q) => (q && q.L ? { ...q, L: q.L.map((n) => [...n]) } : q)) : { ...v }) : v])); if (this.gone.length) c.g = new Set(this.g); c.p = this.p.map((f) => ({ ...f, hot: { ...f.hot }, et: deep(f.et), z: deep(f.z), ram: f.ram && new Set(f.ram) })); return c; }
  // 味方か(自分もふくむ)。組がない戦いでは、自分だけ
  mate(a, b) { return a === b || (!!this.team && a >= 0 && b >= 0 && this.team[a] === this.team[b]); }
  foes(i) { return this.p.filter((o) => o.alive && !this.mate(o.i, i)); }
  // ねらわれるもの: 敵と、敵の偽物(隠神)
  prey(i) { const L = this.foes(i); for (const m of this.men) if (m.k === 1 && !m.dead && !this.mate(m.by, i)) L.push(m); return L; }
  see(a, b) { return sees(this, a, b); }
  shut(x, y, nuke) { return shut(this, x, y, nuke); }
  // 墓や端にめりこまない、いちばん近い場所
  open(x, y) { const q = { x: Math.max(R, Math.min(this.W - R, x)), y: Math.max(R, Math.min(this.H - R, y)) }; return stone(this, q.x, q.y) ? clear(this, q) : [q.x, q.y]; }
  near(i, x, y) { let b = null, bd = 1e9; for (const o of this.prey(i)) { const d = Math.hypot(o.x - x, o.y - y); if (d < bd) { bd = d; b = o; } } return b; }
  aim(f) { let b = null, bd = 1e9; for (const o of this.prey(f.i)) { const d = far(o, f) + (sees(this, f, o) ? 0 : f.s.wild ? 30 : 1e9); if (d < bd) { bd = d; b = o; } } return b; }
  say(k, ...a) { this.ev.push([k, ...a]); }
  // 床の火。d: 触れた時の傷
  fire(x, y, r, t, f, d = 5) { this.pools.push({ x, y, r, t, by: f.i, kind: 1, d }); if (this.pools.length > 90) this.pools.shift(); }
  // 必殺ボタン。soon: 人の指。すき間が終わる直前に届いた分は、終わった瞬間に出す(拍に合わせる芳一は別。あとから出ると、ずれる)
  rush(i, soon) {
    const f = this.p[i], s = f.s, K = CLASS[s.cls]; if (!f.alive || f.ch < 1 || f.dash > 0) return false; if (f.lock > 0) { f.next = !!soon && s.cls !== "biwa" && f.lock < 0.25; return false; } f.lock = s.lock; f.next = false; f.ch--; if (f.rest <= 0) f.rest = s.rest; this.say("dash", i); f.ram = new Set();
    if (K.dash) { f.dash = K.dash[0] * (s.dlen || 1); f.da = f.a ?? f.f; for (let k = 0; k < (s.maki || 0); k++) this.shoot(f, f.x, f.y, (k / s.maki) * Math.PI * 2 + f.da, 0.75, s.yomeiri ? { life: 2, h: 3.4, u0: 0.22 } : { life: 1 }); }
    if (s.cls === "ten") this.fan(f);
    if (s.cls === "bomb") { const q = 2.3 * (1 + 0.32 * s.fuku); f.inv = Math.max(f.inv, 0.25); for (const b of this.b) if (!this.mate(b.by, i) && !firm(b) && far(b, f) < q + 0.3) { b.dead = true; this.say("pop", b.x, b.y, b.by); } this.blast(f.x, f.y, q, 22 * (1 + 0.4 * s.fuku), f, 13);
      if (s.jiware) for (const w of s.E.jiware > 1 ? [-0.6, 0, 0.6] : [0]) { const T = this.near(i, f.x, f.y), a = (T ? Math.atan2(T.y - f.y, T.x - f.x) : f.f) + w; for (let k = 1; k < 5; k++) { const x = f.x + Math.cos(a) * (q * 0.6 + k * 1.15), y = f.y + Math.sin(a) * (q * 0.6 + k * 1.15); if (x > 0 && y > 0 && x < this.W && y < this.H) this.late.push({ t: 0.08 + k * 0.11, x, y, r: 1.1, d: 15, by: i }); if (s.E.jiware && k === 4) { const X = Math.max(1, Math.min(this.W - 1, x)), Y = Math.max(1, Math.min(this.H - 1, y)); this.say("aim", X, Y, 2.1, i); this.late.push({ t: 0.62, x: X, y: Y, r: 2.1, d: 19 * this.pw, by: i, look: "lava", v: 9 }); for (let n = 0; n < 8; n++) { const w = (n / 8) * 6.28 + this.r(); this.late.push({ t: 0.62, x: X, y: Y, lob: [X + Math.cos(w) * 3, Y + Math.sin(w) * 3, 7 * this.pw], by: i }); } } } } }
    if (s.cls === "rei") { let n = s.men - this.men.filter((m) => m.by === i && m.life > 50).length; while (n-- > 0) this.raise(f); if (s.bai) for (let k = 0; k < s.men; k++) this.raise(f, 3.4); for (const m of this.men) if (m.by === i) { m.rush = 1.3; m.back = 0; m.cd = 0; if (m.big) m.j = 0; } }
    KIN[s.cls]?.rush(this, f, s); STYLE[s.sty]?.rush?.(this, f, f.et); return true;
  }
  // 奥義ボタン。ため切った時だけ出せる
  burst(i) {
    const f = this.p[i], U = ULT[f.s.cls], cls = f.s.cls; if (!f.alive || f.ou < 1) return false; f.ou = 0; f.inv = Math.max(f.inv, 0.3); this.say("ult", i); const T = this.near(i, f.x, f.y), a = T ? Math.atan2(T.y - f.y, T.x - f.x) : f.f;
    if (KIN[cls]) KIN[cls].burst(this, f, T, a); else if (cls === "kama") this.lanes.push({ by: i, x: f.x, y: f.y, a, w: U.w, t: 0, T: U.T }); else if (cls === "rei") { const [x, y] = T ? [T.x, T.y] : [f.x, f.y]; this.pools.push({ x, y, r: U.r, t: U.t, by: i, kind: 2 }); for (let k = 0; k < U.men; k++) { this.raise(f, 4); const m = this.men.at(-1), q = (k / U.men) * 6.28; if (m?.by === i) Object.assign(m, { x: Math.max(0.3, Math.min(this.W - 0.3, x + Math.cos(q) * 1.8)), y: Math.max(0.3, Math.min(this.H - 0.3, y + Math.sin(q) * 1.8)), rush: 0.9 }); } } else if (cls === "ten") for (let k = 0; k < U.n; k++) this.shoot(f, f.x, f.y, a + (k - (U.n - 1) / 2) * 0.8, 1, { d: U.d * this.tough, r: U.r, v: U.v, h: U.h, u0: 0.2, life: U.t, kind: 1, big: 1, ult: 1, kid: 1, nuke: 1, bo: 99, hm: 0, tt: 0 }); else { f.ult = U.n; f.uw = 0; f.ua = a; } return true;
  }
  // 続けて出る奥義の、1発ずつ
  spill(f, dt) {
    const U = ULT[f.s.cls]; f.uw -= dt; while (f.ult > 0 && f.uw <= 0) {
      const k = U.n - f.ult--; if (f.s.cls === "gun") { f.uw += 0.07; this.shoot(f, f.x, f.y, f.ua + Math.PI + (k - (U.n - 1) / 2) * 0.42, 1, { d: U.d * this.tough, r: 0.24, h: U.h, nuke: 1, ult: 1, kid: 1, bo: 0, life: 2.5, u0: 0.28, v: U.v }); }
      else { f.uw += 0.1; const T = this.near(f.i, f.x, f.y); if (!T) { f.ult = 0; return; } const a = this.r() * 6.28, q = k % 3 ? 0.7 + this.r() * 1.6 : this.r() * 0.5; this.lob(f, f.x, f.y, T.x + Math.cos(a) * q, T.y + Math.sin(a) * q, 1, { d: U.d * this.tough, r: U.r, T: U.T, kid: 1, hop: 0, ult: 1 }); }
    }
  }
  // 連れているもの。k 1:偽物 2:岩 3:目 4:影 5:獣。動きと倒れた時は、それぞれのリーダーのファイルにある
  put(f, k, x, y, o = {}) { if (this.men.length >= 60) return; const m = { id: ++this.id, by: f.i, k, x, y, hp: 20, life: 99, t: 0, cd: 0.4, rush: 0, vx: 0, vy: 0, dash: 0, inv: 0, ice: 0, cold: 0, po: 0, ...o }; this.men.push(m); return m; }
  // 広がる音の輪。壁を抜け、輪のふちが通った敵に1度ずつ当たる。back: 端まで行ったら戻ってくる回数
  wave(f, x, y, q, d, o = {}) { if (this.waves.length > 40) return; const w = { by: f.i, x, y, r: 0.2, q, d, v: 6.5, hm: 0, w: 0.3, push: 3, k: 0.6, kind: 0, back: 0, ...o }; this.waves.push(w); this.say("wave", x, y, q, f.i, w.v, w.back, w.w, o.look || 0); return w; }
  ripple(w, dt) {
    const f = this.p[w.by]; w.r += w.v * dt; if (w.v > 0 && w.r >= w.q) { if (w.back <= 0) return (w.dead = true); w.back--; w.v = -w.v; w.hm = 0; } else if (w.v < 0 && w.r <= 0.15) { if (w.back <= 0) return (w.dead = true); w.back--; w.v = -w.v; w.hm = 0; }
    const at = (o, m) => Math.abs(far(o, w) - w.r) < w.w + m; for (const o of this.foes(w.by)) if (!((w.hm >> o.i) & 1) && o.dash <= 0 && at(o, R * 0.6)) { w.hm |= 1 << o.i; if (w.push) this.push(o, w, 99, w.push); this.touch(o, w.d, f, w.kind, w.k); KIN[f.s.cls].rung?.(this, w, f, o); } for (const m of this.men) if (!this.mate(m.by, w.by) && !m.dead && !(m.hz > this.t) && at(m, 0.2)) { m.hz = this.t + 0.3; this.break(m, w.d, w.by); } for (const o of this.pots) if (o.t <= 0 && at(o, 0.2)) this.light(o, w.by);
    if (w.wipe) for (const b of this.b) if (!b.dead && !firm(b) && !this.mate(b.by, w.by) && at(b, 0.15)) { b.dead = true; this.say("pop", b.x, b.y, b.by); }
  }
  // 骸の奥義。予告の線のとおりに、壁も越えて斬る
  reap(L) {
    const f = this.p[L.by], c = Math.cos(L.a), n = Math.sin(L.a), hit = (o, q) => { const x = o.x - L.x, y = o.y - L.y; return x * c + y * n > -0.6 && Math.abs(y * c - x * n) < L.w + q; }; this.say("reap", L.by, L.x, L.y, L.a);
    for (const o of this.pots) if (o.t <= 0 && hit(o, 0.3)) this.light(o, L.by); for (const o of this.foes(L.by)) if (o.dash <= 0 && hit(o, R * 0.6)) { this.touch(o, ULT.kama.d * this.tough, f, 8); const s = (o.y - L.y) * c - (o.x - L.x) * n < 0 ? -1 : 1; o.kx = -n * s * 9 + c * 4; o.ky = c * s * 9 + n * 4; } for (const m of [...this.men]) if (!this.mate(m.by, L.by) && !m.dead && hit(m, 0.1)) this.break(m, 60, L.by); for (const b of this.b) if (!this.mate(b.by, L.by) && !b.dead && !firm(b) && hit(b, 0)) { b.dead = true; this.say("pop", b.x, b.y, b.by); }
  }
  shoot(f, x, y, a, k, o = {}) { if (this.b.reduce((n, b) => n + (b.by === f.i), 0) >= 60) return; const s = f.s, b = { id: ++this.id, by: f.i, x, y, vx: Math.cos(a) * (o.v || s.v), vy: Math.sin(a) * (o.v || s.v), r: s.size, d: s.dmg * k, bo: s.bounce, nuke: s.nuke, life: (1.6 + 0.35 * s.bounce) * (s.bourei ? 1.8 : 1), kind: 0, ...(s.E.bourei && !o.kid ? { hm: 0, tt: 0, beat: 0.5, ev: 3, iron: 1, d: s.dmg * k * (s.E.bourei > 1 ? 1.3 : 1), r: s.size * (s.E.bourei > 1 ? 2 : 1) } : 0), ...o }; this.b.push(b); return b; }
  volley(f, T, k) {
    const s = f.s, l = (far(T, f) / s.v) * this.r() * 0.95, a = Math.atan2(T.y + T.vy * l - f.y, T.x + T.vx * l - f.x);
    for (let n = 0; n < s.shots; n++) this.shoot(f, f.x, f.y, a + (n - (s.shots - 1) / 2) * 0.17, k); return a;
  }
  // 鬼灯に火がつく。爆風は、当てた人の敵にだけ効く
  light(q, by) { if (q.t > 0) return; q.t = this.odd === "hozuki" ? 4 : POT.back; this.late.push({ t: 0.09, x: q.x, y: q.y, r: POT.r, d: POT.d, by }); this.say("pot", q.x, q.y); }
  // 鞍馬の羽を1枚投げる。w: 曲がる速さ、T: 行きの秒
  leaf(f, a, w, T, k = 1) { return this.shoot(f, f.x, f.y, a, k, { kind: 1, fea: 1, st: 0, tt: 0, w, T, v0: f.s.v, hm: 0, life: 9, again: 0 }); }
  fan(f, z = 0.8) { const n = f.s.maku; for (let k = 0; k < n; k++) this.leaf(f, f.f + ((k + 0.5) / n) * Math.PI * 2, 0, 0.36, z); }
  // 羽の動き。st 0:行き 1:その場で回る 2:帰り。帰りは壁も抜けて、投げた人の手へ戻る。手に戻ったら true
  wing(b, dt) {
    const f = this.p[b.by], s = f.s, go = (a, v) => { b.vx = Math.cos(a) * v; b.vy = Math.sin(a) * v; }, next = (st) => { b.st = st; b.tt = 0; b.hm = 0; }; if (!f.alive) { this.pop(b); return true; } b.tt += dt;
    if (b.st === 0) { const u = Math.min(1, b.tt / b.T); go(Math.atan2(b.vy, b.vx) + b.w * dt, b.v0 * (1 - 0.7 * u * u)); if (u >= 1) { const T = s.E.tsubame && ((b.hop = (b.hop || 0) + 1) < (s.E.tsubame > 1 ? 10 : 5) || b.flock) && this.near(b.by, b.x, b.y); if (T && (far(T, b) < 7 || b.flock)) { next(0); b.w = 0; b.ev = 7; b.T = Math.max(0.3, Math.min(b.flock ? 0.8 : 0.6, (far(T, b) + 0.9) / (b.v0 * 0.77))); go(Math.atan2(T.y - b.y, T.x - b.x), b.v0); } else next(s.todo ? 1 : 2); } }
    else if (b.st === 1) { go(b.tt * 20, 0.05); if (Math.floor(b.tt / 0.26) !== Math.floor((b.tt - dt) / 0.26)) b.hm = 0; if (s.tsumuji) for (const o of this.foes(b.by)) if (o.dash <= 0 && far(o, b) < 2.4 && far(o, b) > 0.3) this.push(o, b, 99, -2.6); if (b.tt > 0.15 + 0.4 * s.todo) next(2); }
    if (b.st === 2) {
      const d = far(f, b), v = Math.min(14, 4.5 + 22 * b.tt); b.nuke = 1; go(Math.atan2(f.y - b.y, f.x - b.x), v); if (d > 0.45 + v * dt) return false;
      if (s.tsubame && !b.again) { const T = this.near(b.by, f.x, f.y); b.again = 1; b.nuke = 0; next(0); b.w = 0; go(T ? Math.atan2(T.y - f.y, T.x - f.x) + (this.r() - 0.5) * 0.3 : f.f, b.v0); b.x = f.x; b.y = f.y; return false; }
      b.dead = true; f.cd -= 0.13 * s.uke; this.say("catch", f.i); if (s.kaza && !(f.kz > this.t)) { f.kz = this.t + 0.8; for (const q of this.b) if (!q.dead && !firm(q) && !this.mate(q.by, f.i) && far(q, f) < 1.7) { q.dead = true; this.say("pop", q.x, q.y, q.by); } this.blast(f.x, f.y, 1.6, 8, f, 7, 2, "gale"); } return true;
    } return false;
  }
  // 大鎌のひと振り
  cut(f, a, k, all = f.s.mawa) {
    const s = f.s, q = s.reach, rage = 1 + 0.42 * s.ikari * (1 - f.hp / f.max), hit = (o) => { const d = far(o, f); return d < q + R * 0.6 && (all || d < 0.7 || Math.abs(turn(Math.atan2(o.y - f.y, o.x - f.x) - a)) < 1.25); };
    this.say("cut", f.i, a, q, all ? 1 : 0);
    for (const o of this.foes(f.i)) { if (o.dash > 0) continue; if (s.hiki && far(o, f) < q * 2 && far(o, f) > 0.9) { this.push(o, f, 99, -8); if (s.hyou && o.inv <= 0) o.ice = 0.6; } if (hit(o)) this.touch(o, s.dmg * k * rage, f, 0); }
    for (const m of this.men) if (!this.mate(m.by, f.i) && hit(m)) this.break(m, s.dmg * k * rage, f.i);
    for (const o of this.pots) if (o.t <= 0 && hit(o)) this.light(o, f.i);
    for (const b of this.b) if (!this.mate(b.by, f.i) && !b.dead && !firm(b) && hit(b)) { if (s.hajiki) { this.say("take", f.i); Object.assign(b, { by: f.i, fea: 0, vx: -b.vx * 1.2, vy: -b.vy * 1.2, life: 1.3, d: Math.max(b.d, 12), skip: undefined, bo: 0 }); if (s.kagami) for (const w of [-0.35, 0.35]) this.shoot(f, b.x, b.y, Math.atan2(b.vy, b.vx) + w, 1, { v: Math.hypot(b.vx, b.vy), d: b.d * 0.6, r: b.r, life: 1.3 }); } else { b.dead = true; this.say("pop", b.x, b.y, b.by); } }
    const n = s.tatsu ? 8 : s.nami; for (let j = 0; j < n; j++) this.shoot(f, f.x, f.y, s.tatsu ? a + (j / 8) * Math.PI * 2 : a + (j - (n - 1) / 2) * 0.3, s.tatsu ? 0.44 : 0.4, { kind: 1, life: 0.62 });
    if (s.E.kagami && k > 0.5) ringOf(this, f, 5, { ev: 5, d: 2.8 * this.pw, r: 0.2, v: 8, life: 0.75 }, a);
  }
  // 爆弾を投げる。T 秒かけて (x, y) に落ちる
  lob(f, x0, y0, x, y, k, o = {}) { if (this.lobs.length > 60) return; x = Math.max(0.3, Math.min(this.W - 0.3, x)); y = Math.max(0.3, Math.min(this.H - 0.3, y)); this.lobs.push({ by: f.i, x0, y0, x, y, t: 0, T: 0.42 + Math.hypot(x - x0, y - y0) * 0.075, r: f.s.blast, d: f.s.dmg * k, hop: f.s.hop, ...o }); }
  land(b) {
    const f = this.p[b.by], s = f.s, own = (L) => L.filter((q) => q.by === b.by);
    if (b.gas) { const L = own(this.pools).filter((c) => c.kind === 0); if (L.length > 6) L[0].t = 0; this.pools.push({ x: b.x, y: b.y, r: b.r, t: 4.4, by: b.by, kind: 0, d: b.d }); this.say("pop", b.x, b.y, b.by); return; }
    if (b.trap) { const L = own(this.mines); if (L.length > (s.E.hara > 1 ? 30 : 18)) this.mines.splice(this.mines.indexOf(L[0]), 1); this.mines.push({ by: b.by, x: b.x, y: b.y, t: 0.2, d: b.d }); return; }
    this.blast(b.x, b.y, b.r, b.d, f, 5, b.ult ? 8 : 2);
    if (s.moe && !b.kid) this.pools.push({ x: b.x, y: b.y, r: b.r * (s.umi ? 1.25 : 0.85), t: (1.3 + 0.7 * s.moe) * (s.umi ? 1.7 : 1), by: b.by, kind: 1 }); if (s.nido && !b.kid) this.late.push({ t: 0.4, x: b.x, y: b.y, r: b.r * 1.15, d: b.d * 0.6, by: b.by });
    if (s.ko && !b.kid && !b.jump) for (let k = 0; k < s.ko; k++) { const a = (k / s.ko) * Math.PI * 2 + this.r(); this.lob(f, b.x, b.y, b.x + Math.cos(a) * 1.6, b.y + Math.sin(a) * 1.6, 0.42, { kid: 1, hop: 0, r: b.r * 0.62, T: 0.34 }); }
    if (b.hop > 0 && !b.kid) { const d = Math.hypot(b.x - b.x0, b.y - b.y0) || 1; this.lob(f, b.x, b.y, b.x + ((b.x - b.x0) / d) * 1.9, b.y + ((b.y - b.y0) / d) * 1.9, 0.7, { hop: b.hop - 1, jump: 1, T: 0.36 }); }
  }
  blast(x, y, q, d, f, v, kind = 2, look = "blast") {
    this.say(look, x, y, q, f.i); const c = { x, y }; if (look === "gale") for (const p of this.pools) if (p.kind === 1 && !p.fan && this.mate(p.by, f.i) && far(p, c) < q + p.r) { p.fan = 1; p.r = Math.min(1.7, p.r * 1.5 + 0.1); p.t += 1; p.d = (p.d || 5) * 1.3; } // 風で火が広がる
    for (const o of this.foes(f.i)) if (o.dash <= 0 && far(o, c) < q + R * 0.7) { this.touch(o, d, f, kind, 1, look === "gale" || look === "rend" || look === "ice" ? 0 : look === "lava" ? 1 : 2); this.push(o, c, 99, v); }
    for (const m of [...this.men]) if (!this.mate(m.by, f.i) && !m.dead && far(m, c) < q + 0.2) this.break(m, d, f.i);
    for (const o of this.pots) if (o.t <= 0 && far(o, c) < q + 0.3) this.light(o, f.i);
    if (f.s.kiri) { this.pools.push({ x, y, r: q * 0.95, t: f.s.E.kiri ? 3.2 : 1.7, by: f.i, kind: 0 }); if (this.pools.length > 60) this.pools.shift(); }
  }
  // 子蜘蛛
  raise(f, life = 99) { const a = this.r() * 6.28; if (this.men.length < 60) this.men.push({ id: ++this.id, by: f.i, x: f.x + Math.cos(a) * 0.8, y: f.y + Math.sin(a) * 0.8, hp: f.s.mhp, cd: 0.3, sh: 0.8 + this.r(), rush: 0, back: 0, life }); }
  spawn(m) { const f = this.p[m.by]; if (m.kid || !f.alive || this.men.length > 40) return; for (let k = 0; k < (f.s.E.michi > 1 ? 4 : 2); k++) { this.raise(f, 2.4); const o = this.men.at(-1); Object.assign(o, { x: m.x + ((k & 1) - 0.5) * 0.4, y: m.y, kid: 1, rush: 0.5, cd: 0.15 }); } }
  break(m, d, by) { if (m.dead) return; m.hp -= d; if (m.hp > 0) return; m.dead = true; this.say("pop", m.x, m.y, m.by); const f = this.p[m.by]; if (m.k) return void (f.alive && KIN[f.s.cls].fall?.(this, m, f)); if (f.s.swarm) this.spawn(m); if (f.s.sude && f.alive) this.blast(m.x, m.y, 0.95 + 0.2 * f.s.sude, f.s.swarm ? f.s.mdmg * this.pw : 7 + 3.5 * f.s.sude, f, 4); }
  // 女郎蜘蛛: のしのし歩いて、敵の上へ跳ぶ
  boss(m, f, dt) {
    const T = this.near(m.by, m.x, m.y), a = T ? Math.atan2(T.y - m.y, T.x - m.x) : 0, d = T ? far(T, m) : 0; if (m.air > 0) { m.x += m.vx * dt; m.y += m.vy * dt; m.rush = 0.1; if ((m.air -= dt) <= 0) { this.blast(m.x, m.y, 1.55, f.s.brood ? f.s.mdmg * 5 * f.s.brood * this.pw : 15 * this.pw, f, 9); m.j = f.s.brood ? 1.1 * f.s.fast : 1.5; } } else { if (T && d > 0.9) { const v = f.s.brood ? 3.8 : 2.1; m.x += Math.cos(a) * v * dt; m.y += Math.sin(a) * v * dt; } if (T && (m.j -= dt) <= 0) { const l = Math.min(5.5, d); m.air = 0.42; m.vx = (Math.cos(a) * l) / 0.42; m.vy = (Math.sin(a) * l) / 0.42; this.say("aim", m.x + Math.cos(a) * l, m.y + Math.sin(a) * l, 1.55, f.i); } }
    m.x = Math.max(0.6, Math.min(this.W - 0.6, m.x)); m.y = Math.max(0.6, Math.min(this.H - 0.6, m.y));
  }
  herd(dt) {
    for (const f of this.p) if (f.alive && f.s.men) { const n = this.men.filter((m) => m.by === f.i && m.life > 50 && !m.big).length; if (n >= f.s.men) f.born = f.s.back; else if ((f.born -= dt) <= 0) { f.born = f.s.back; this.raise(f); } }
    for (const m of this.men) {
      const f = this.p[m.by], s = f.s; if (m.dead) continue; if (!f.alive || (m.life -= dt) <= 0) { m.dead = true; if (m.k && f.alive) KIN[s.cls].fall?.(this, m, f, 1); continue; } m.cd -= dt; if (m.k) { m.t += dt; KIN[s.cls].man(this, m, f, s, dt); continue; } m.back -= dt; m.rush -= dt; if (m.big) { this.boss(m, f, dt); continue; } if ((s.orbit || s.guns) && !m.kid) { this.stand(m, f, dt); continue; }
      let T = this.near(m.by, m.x, m.y); if (T && far(T, f) > (m.rush > 0 ? 14 : 7.5)) T = null;
      let tx, ty; if (T) { tx = T.x; ty = T.y; } else { const a = this.t * 1.2 + m.id * 2.4; tx = f.x + Math.cos(a) * 1.1; ty = f.y + Math.sin(a) * 1.1; }
      let dx = tx - m.x, dy = ty - m.y; const d = Math.hypot(dx, dy) || 1, v = s.mv * (m.rush > 0 ? 2.2 : m.back > 0 ? -0.75 : 1) * Math.min(1, d * 1.6); dx = (dx / d) * v; dy = (dy / d) * v;
      for (const o of this.men) if (o !== m && o.by === m.by) { const q = far(o, m); if (q < 0.55 && q > 0) { dx += ((m.x - o.x) / q) * 2.2; dy += ((m.y - o.y) / q) * 2.2; } }
      m.x = Math.max(0.2, Math.min(this.W - 0.2, m.x + dx * dt)); m.y = Math.max(0.2, Math.min(this.H - 0.2, m.y + dy * dt)); if (m.rush > 0) for (const o of this.pots) if (o.t <= 0 && far(o, m) < 0.6) this.light(o, m.by); if (!T) continue;
      if (m.cd <= 0 && T.dash <= 0 && far(m, T) < R + 0.27 * s.msize) { m.cd = s.mcd; m.back = 0.28; if ((m.rush > 0 && s.michi) || s.swarm || (m.kid && s.E.michi)) { m.dead = true; f.born = Math.min(f.born, 0.4); this.say("pop", m.x, m.y, m.by); if (s.swarm) this.spawn(m); s.swarm ? this.blast(m.x, m.y, 1.05 + 0.15 * s.sude, s.mdmg * (m.kid ? 0.6 : 1.3) * this.pw, f, 3) : this.blast(m.x, m.y, 1.35 + 0.2 * s.sude, 12 + 4 * s.sude, f, 6); } else this.touch(T, s.mdmg * (m.rush > 0 ? 1.8 : 1), f, 0, 0.4, s.onibi ? 1 : 0); m.rush = 0; }
      if (s.uchi && (m.sh -= dt) <= 0) { m.sh = s.E.issei ? 0.8 : 1.7; for (const w of s.issei ? [-0.3, 0, 0.3] : [0]) this.shoot(f, m.x, m.y, Math.atan2(T.y - m.y, T.x - m.x) + w, 1, { d: (6 + 3 * s.uchi) * (w ? 0.45 : 1) * (s.E.issei ? this.pw * 1.05 : 1), r: s.E.issei > 1 ? 0.28 : s.E.issei ? 0.15 : 0.12, v: 6.4, ev: s.E.issei ? 10 : 0, h: s.E.issei ? 1.1 : 0 }); }
    }
    this.men = this.men.filter((m) => !m.dead);
  }
  // 持ち場につく子蜘蛛。orbit: 燃えながらまわりを回る、guns: 女王のそばに並ぶ
  stand(m, f, dt) {
    const s = f.s, L = this.men.filter((o) => o.by === f.i && !o.dead && !o.big && !o.kid), n = L.length, k = L.indexOf(m), T = this.near(f.i, f.x, f.y), a = s.orbit ? this.t * 3.3 + (k / n) * 6.283 : (T ? Math.atan2(T.y - f.y, T.x - f.x) : f.f) + (n > 1 ? (k / (n - 1) - 0.5) * 3.4 : 0), q = s.orbit ? (m.rush > 0 ? 3.8 : 2.1) : 1.15, e = Math.min(1, dt * 11);
    m.x = Math.max(0.2, Math.min(this.W - 0.2, m.x + (f.x + Math.cos(a) * q - m.x) * e)); m.y = Math.max(0.2, Math.min(this.H - 0.2, m.y + (f.y + Math.sin(a) * q - m.y) * e)); if (!s.orbit || m.cd > 0) return;
    for (const o of this.foes(f.i)) if (o.dash <= 0 && far(o, m) < R + 0.3 * s.msize) { m.cd = 0.4 * s.fast * 0.9 ** s.hashi; this.touch(o, s.mdmg * 1.7 * this.pw, f, 0, 0.5, 1); break; } for (const o of this.pots) if (o.t <= 0 && far(o, m) < 0.6) this.light(o, f.i);
  }
  // el: 1:火 2:爆発。凍った敵は砕け、毒の敵には火が回る。だれが凍らせたか、毒にしたかは問わない
  touch(o, d, f, kind, k = 1, el = 0) {
    if (o.k) return void this.break(o, d, f.i);
    const iced = o.ice > 0 || o.cold >= 1.45, sick = o.po >= 4; if (!this.hurt(o, d, f.i, kind)) return; this.taint(o, f.s, f.i, k); if (!o.alive || o.rx > this.t) return;
    if (iced && f.s.E.hyouzuke && kind !== 1) { o.rx = this.t + 0.9; o.ice = o.cold = 0; shardsOf(this, o, f); } else if (el && iced) { o.rx = this.t + 0.9; o.ice = o.cold = 0; this.say("crack", o.x, o.y, 1.1, f.i); this.hurt(o, 9 * this.pw, f.i, 0); }
    else if (el === 1 && sick) { const n = o.po; o.rx = this.t + 0.9; o.po = 0; this.blast(o.x, o.y, 1.35, (4 + n) * this.pw, f, 2, 0, "flare"); }
  }
  hurt(o, d, by, kind) {
    if (!o.alive || o.inv > 0) return false; const f = this.p[by];
    if (o.sh > 0 && kind !== 1 && kind !== 4) { o.sh = 0; o.st = o.s.E.mayu ? 2.6 : o.s.E.niou ? 1.8 : 7.5 - 2.5 * o.s.tate; this.say("guard", o.i); for (const k in GUARD) if (o.s.E[k]) GUARD[k](this, o); if (o.s.mayu) for (let k = 0; k < 2; k++) this.raise(o, 4); if (o.s.niou && !o.s.E.niou) this.blast(o.x, o.y, 1.9, 15, o, 12, 2, "gale"); return false; }
    if (kind !== 4 && KIN[o.s.cls]?.ward) d *= KIN[o.s.cls].ward(this, o); if (o.s.mamo && kind !== 4) d *= 1 - Math.min(0.42, 0.07 * this.men.reduce((n, m) => n + (m.by === o.i && !m.dead), 0)); d = Math.max(1, Math.round(d)); o.hp -= d;
    if (f && by !== o.i) { o.by = by; o.at = this.t; const n = (d / (ULT.need * this.tough)) * (this.odd === "ougi" ? 3 : 1); if (kind !== 8) f.ou = Math.min(1, f.ou + n); o.ou = Math.min(1, o.ou + n * ULT.back); if (f.alive && f.s.chi && kind !== 1) { const low = f.s.oni && f.hp < f.max * 0.45 ? 1.5 : 1, h = Math.min(f.lick, f.max * 0.05, d * 0.22 * f.s.chi ** 0.6 * low); f.lick -= h / low ** 0.5; f.hp = Math.min(f.max, f.hp + h); } }
    this.say("hit", o.i, d, by, kind); if (o.hp > 0) return true;
    if (o.mi > 0) { o.mi--; o.hp = o.max * 0.28; o.inv = 1.2; o.po = 0; for (const q of this.foes(o.i)) this.push(q, o, 3, 9); this.say("live", o.i); if (o.s.fushi) { o.hp = o.max * (o.s.E.fushi ? 0.12 : 0.5); if (o.s.E.fushi) phoenix(this, o); else this.blast(o.x, o.y, 2.6, 30, o, 14); } return false; }
    o.alive = false; o.hp = 0; const k = this.t - o.at < 6 ? o.by : -1; if (k >= 0) { this.kills[k]++; this.pts[k] += o.i === this.king ? 2 : 1; } this.out.push(o.i); this.say("die", o.i, k, o.x, o.y, kind); return true;
  }
  // 組の戦い: 倒れた味方のそばに立つと、1戦に1人1回だけ生き返る
  help(dt) {
    for (const o of this.p) {
      if (o.alive || !o.up) continue; const m = this.p.find((q) => q.alive && q.dash <= 0 && this.mate(q.i, o.i) && far(q, o) < HELP.r); o.re = m ? o.re + dt / HELP.t : Math.max(0, o.re - dt * 0.35); if (o.re < 1) continue;
      Object.assign(o, { up: 0, re: 0, alive: true, hp: Math.round(o.max * HELP.hp), inv: 1.4, po: 0, cold: 0, ice: 0, dash: 0, ult: 0, vx: 0, vy: 0, kx: 0, ky: 0 }); this.out = this.out.filter((i) => i !== o.i); this.say("rise", o.i, m.i);
    }
  }
  push(o, from, max, v) { const dx = o.x - from.x, dy = o.y - from.y, d = Math.hypot(dx, dy) || 1; if (d < max) { o.kx = (dx / d) * v; o.ky = (dy / d) * v; } }
  taint(o, s, by, k = 1) { if (o.inv > 0) return; if (s.doku) { o.po = Math.min(12, o.po + s.doku * (s.cls === "bomb" ? 2.2 : 1.5) * k); o.pby = by; } if (s.koori) o.cold = Math.min(1.8, o.cold + 0.8 * s.koori * k); if (s.hyouzuke && (o.fz += k) >= (s.E.hyouzuke ? 2 : 3)) { o.fz = 0; o.ice = Math.max(o.ice, 0.8); } }
  pop(b, o) { b.dead = true; if (b.on) KIN[b.on].pop?.(this, b, this.p[b.by], o); this.say("pop", b.x, b.y, b.by); const s = this.p[b.by].s; if (b.mute) this.ev.pop(); if (s.split && !b.kid && !b.boom) this.shatter(b, s.split, o?.i); if (s.E.hanabi && !b.kid) this.bloom(b); }
  bloom(b) { const f = this.p[b.by]; if (f.et.g > this.t) return; f.et.g = this.t + (b.boom ? 0.05 : 0.16); this.blast(b.x, b.y, ...(b.boom || [f.s.E.hanabi > 1 ? 2.1 : 1.3, 9 * this.pw]), f, 2, 0, "bloom"); }
  shatter(b, n, skip) { const s = this.p[b.by].s, a = Math.atan2(b.vy, b.vx); for (let k = 0; k < n; k++) this.shoot(this.p[b.by], b.x, b.y, a + ((k + 0.5) / n) * Math.PI * 2, 0.66, { kid: 1, life: 0.7, r: b.r * 0.78, skip, bo: Math.min(1, s.bounce) }); }
  // クラスごとの、勝手に出る攻撃
  attack(f, dt) {
    const s = f.s, Y = STYLE[s.sty], K = KIN[s.cls]; f.cd -= dt; K?.each?.(this, f, s, dt); Y?.each?.(this, f, s, f.et, dt); if (f.dash > 0 || f.ice > 0) return;
    if (f.more > 0 && (f.wait -= dt) <= 0) { f.more--; f.wait = 0.15; this.cut(f, f.aim, 0.32); } if (f.cd > 0) return;
    if (Y) { const g = Y.go?.(this, f, s, s.E[s.sty] > 1, f.et); return void (f.cd = g ? (Y.abs ? Y.abs * s.fast : s.cd * Y.cd) * (g.cd ?? 1) * (0.94 + this.r() * 0.12) : 0.05); } // 流派があれば、基本の攻撃はそちら
    if (K) return void (f.cd = K.go?.(this, f, s) ? s.cd * (0.94 + this.r() * 0.12) : 0.05);
    if (s.cls === "gun") { const T = this.aim(f); if (!T) return void (f.cd = 0.05); f.n++; f.aim = this.volley(f, T, 1); this.say("shot", f.i); if (s.arashi && f.n % 5 === 0) for (let k = 0; k < 12; k++) this.shoot(f, f.x, f.y, (k / 12) * Math.PI * 2, 0.6); }
    else if (s.cls === "kama") {
      let T = null, bd = 1e9; for (const o of [...this.foes(f.i), ...this.men.filter((m) => !this.mate(m.by, f.i))]) { const d = far(o, f), foe = o.alive !== undefined; if (d < (s.nami && foe ? 5.4 : s.hiki && foe ? s.reach * 1.9 : s.reach + R * 0.5) && d + (foe ? 0 : 1) < bd && (d < 1.2 || sees(this, f, o))) { bd = d + (foe ? 0 : 1); T = o; } }
      if (!T && s.hajiki) T = this.b.find((b) => !this.mate(b.by, f.i) && !b.dead && far(b, f) < s.reach); if (!T) return void (f.cd = 0.03); f.aim = Math.atan2(T.y - f.y, T.x - f.x); f.more = s.nibai; f.wait = 0.15; this.cut(f, f.aim, 1);
    } else if (s.cls === "bomb") {
      const T = this.near(f.i, f.x, f.y); if (!T || far(T, f) > 9.5) return void (f.cd = 0.1); const l = (0.42 + far(T, f) * 0.075) * this.r() * 1.1, x = T.x + T.vx * l, y = T.y + T.vy * l; f.aim = Math.atan2(y - f.y, x - f.x); this.say("lob", f.i);
      for (let k = 0; k < s.kazu; k++) { const a = this.r() * 6.28, q = k ? 1.3 + this.r() * 0.7 : 0; this.lob(f, f.x, f.y, x + Math.cos(a) * q, y + Math.sin(a) * q, k ? 0.62 : 1); }
      if (s.raiko && ++f.n % 4 === 0) for (let k = 0; k < 8; k++) this.lob(f, f.x, f.y, f.x + Math.cos(k * 0.785) * 2.2, f.y + Math.sin(k * 0.785) * 2.2, 0.75, { kid: 1, hop: 0, r: s.blast * 0.8 });
    } else if (s.cls === "ten") {
      const T = this.aim(f), d = T ? far(T, f) : 99; if (d > 5.2) return void (f.cd = 0.05); const t = Math.max(0.3, Math.min(0.66, (d + 0.7) / (s.v * 0.77))), l = t * 0.7 * this.r(), a = Math.atan2(T.y + T.vy * l - f.y, T.x + T.vx * l - f.x); f.aim = a; this.say("shot", f.i);
      for (let n = 0; n < s.shots; n++) { const o = (n - (s.shots - 1) / 2) * (s.shots > 3 ? 0.34 : 0.46); this.leaf(f, a + o, (-o * 2) / t, t); } // 左右へ開いて投げ、相手の所で交わる
    } else return; f.cd = s.cd * (0.94 + this.r() * 0.12);
  }
  // 連鎖地獄: 近くの地雷へ火が回る
  chain(m) { if (this.p[m.by].s.E.hara) for (const o of this.mines) if (o !== m && o.by === m.by && !o.dead && !o.lit && far(o, m) < 2.3) { o.lit = 1; this.late.push({ t: 0.12, x: o.x, y: o.y, by: o.by, mine: o }); } }
  step(dt) {
    this.t += dt; this.k++; const N = this.p.length, fog = ring(this.t, this), fire = vents(this, this.t).filter((q) => q[3] >= 1);
    for (let q = 0; q < N; q++) {
      const f = this.p[(q + this.k) % N], s = f.s; if (!f.alive) continue; const x0 = f.x, y0 = f.y, was = f.dash > 0, gt = f.gt || 0; // 席の順で得をしないよう、順番を回す
      f.cold = Math.max(0, f.cold - dt); if (f.thaw > 0) { f.thaw -= dt; f.ice = 0; } f.ice = Math.max(0, f.ice - dt); if ((f.icy = Math.max(0, f.icy + (f.ice > 0 ? dt : -dt * 0.6))) > THAW[0]) { f.ice = f.icy = 0; f.thaw = THAW[1]; } f.slow = f.ice > 0 ? 2 : f.cold > 0 ? 1 : 0; f.inv = Math.max(0, f.inv - dt); f.lock = Math.max(0, f.lock - dt); if (f.rest > 0 && (f.rest -= dt) <= 0) { f.ch++; f.rest = f.ch < s.ch ? s.rest : 0; } if (f.next && f.lock <= 0) this.rush(f.i); if (s.tate && !f.sh && (f.st -= dt) <= 0) f.sh = 1; if (f.a !== null) f.f = f.a; stride(f, dt, this); if (f.gt > gt) this.say("gate", f.i, x0, y0);
      const e = Math.min(1, dt * 10), jump = far(f, { x: x0, y: y0 }) > 2; f.vx += ((was || jump ? 0 : (f.x - x0) / dt) - f.vx) * e; f.vy += ((was || jump ? 0 : (f.y - y0) / dt) - f.vy) * e;
      if (was && KIN[s.cls]) { if (f.dash <= 0) KIN[s.cls].land?.(this, f, s); } else if (was && f.over) { if (f.dash <= 0) { this.blast(f.x, f.y, 1.35 * (1 + 0.4 * s.oro), 15 * (1 + 0.7 * s.oro), f, 10, 2, "gale"); if (s.E.kogara) chill(this, f, (s.E.kogara > 1 ? 5.3 : 3.7) * (s.sty === "kogara" ? 0.8 : 1), ...(s.sty === "kogara" ? [s.dmg * 0.8, 0.4] : [12, 0.95])); else if (s.kogara) for (const o of this.foes(f.i)) if (o.dash <= 0 && o.inv <= 0 && far(o, f) < 1.35 * (1 + 0.4 * s.oro) + R * 0.7) o.ice = Math.max(o.ice, 0.8); if (s.fubuki) this.fan(f, 1.3); } }
      else if (was) { const kama = s.cls === "kama"; for (const o of this.foes(f.i)) if (!f.ram.has(o.i) && o.dash <= 0 && far(o, f) < R * 2 + (kama ? 0.55 : 0.25)) { f.ram.add(o.i); this.say("ram", f.i, o.i); this.push(o, f, 9, kama ? 5 : 11); this.touch(o, kama ? 15 : 18, f, 3); STYLE[s.sty]?.ram?.(this, f, o, f.et); } for (const m of this.men) if (!this.mate(m.by, f.i) && far(m, f) < 0.95) this.break(m, 40, f.i); for (const o of this.pots) if (o.t <= 0 && far(o, f) < 0.9) this.light(o, f.i); if (s.shinsoku && f.dash <= 0) this.cut(f, f.f, 0.9, 1); }
      if (f.po > 0 && (f.pt -= dt) <= 0) { f.pt = 0.5; const d = f.po * 0.9; f.po = Math.max(0, f.po - 1); this.hurt(f, d, f.pby, 1); }
      if (fog < 90 && Math.hypot(f.x - this.W / 2, f.y - this.H / 2) > fog && (f.ft -= dt) <= 0) { f.ft = 0.4; const u = this.t - fogAt(this); this.hurt(f, 6 + Math.max(0, u - 14) * 2 + Math.max(0, u - 18) * f.max * 0.004, -1, 4); } // 閉じきった霧の傷は命の割合。後半の戦でも長引かない
      if (fire.length && f.burn !== this.vn && f.dash <= 0 && fire.some(([x, y, r]) => Math.hypot(f.x - x, f.y - y) < r + 0.1)) { f.burn = this.vn; this.hurt(f, 17, -1, 5); }
      if (!f.alive) continue; if (s.chi) f.lick = Math.min(f.max * s.sip, f.lick + f.max * s.sip * 0.18 * dt);
      if (s.wa) { const O = orbs(f, this.t, s.wa, s.E.nage), sun = s.E.nage; for (const o of this.foes(f.i)) if (o.dash <= 0 && !(f.hot[o.i] > this.t) && O.some(([x, y]) => Math.hypot(o.x - x, o.y - y) < R + s.orb + 0.05)) { f.hot[o.i] = this.t + 0.4; this.touch(o, sun ? 8.5 * this.pw : 9, f, 0, 1, 1); } for (const m of this.men) if (!this.mate(m.by, f.i) && O.some(([x, y]) => Math.hypot(m.x - x, m.y - y) < 0.19 + s.orb)) this.break(m, 6, f.i);
        if (s.nage && !sun && (f.nage -= dt) <= 0) { const T = this.near(f.i, f.x, f.y); if (T) { f.nage = 1.3; for (const [x, y] of O) if (!shut(this, x, y)) this.shoot(f, x, y, Math.atan2(T.y - y, T.x - x), 0.45); } } }
      if (s.hiashi && f.dash <= 0 && (f.hi -= dt) <= 0 && Math.hypot(f.vx, f.vy) > 1) { f.hi = 0.26; s.E.hiashi ? this.fire(f.x, f.y, s.E.hiashi > 1 ? 1.5 : 0.8, 2.3, f, 14 * this.pw) : this.fire(f.x, f.y, 0.5, 1.6, f); }
      if (s.jirai && (f.mine -= dt) <= 0 && Math.hypot(f.vx, f.vy) > 1) { f.mine = 3.6 / s.jirai; for (let k = 0; k < (s.hara ? 3 : 1); k++) { const a = k * 2.1 + this.r(), q = s.hara ? 0.75 : 0; this.mines.push({ by: f.i, x: Math.max(0.3, Math.min(this.W - 0.3, f.x + Math.cos(a) * q)), y: Math.max(0.3, Math.min(this.H - 0.3, f.y + Math.sin(a) * q)), t: 0 }); } const L = this.mines.filter((m) => m.by === f.i); if (L.length > (s.hara ? 15 : 6)) this.mines.splice(this.mines.indexOf(L[0]), 1); }
      if (f.ult) KIN[s.cls] ? KIN[s.cls].spill?.(this, f, s, dt) : this.spill(f, dt); if (s.evs) for (const k in TICK) if (s.E[k] && !(k === s.sty && STYLE[k].solo)) { const w = this.pw; if (k !== s.sty) this.pw *= AID[k] ?? 1; TICK[k](this, f, f.et, dt); this.pw = w; } this.attack(f, dt);
    }
    if (this.team) this.help(dt); for (const q of this.pots) q.t -= dt;
    for (const w of [...this.waves]) this.ripple(w, dt); this.waves = this.waves.filter((w) => !w.dead); for (const q of [...this.things]) { q.id ??= ++this.id; q.t += dt; if (KIN[this.p[q.by].s.cls].thing(this, q, this.p[q.by], dt)) q.dead = true; } this.things = this.things.filter((q) => !q.dead);
    for (const q of this.gone) if ((q.t -= dt) <= 0) { const x = (q.c % this.W) + 0.5, y = Math.floor(q.c / this.W) + 0.5; if (this.p.some((p) => p.alive && Math.hypot(p.x - x, p.y - y) < 1)) q.t = 0.3; else { this.g.add(q.c); q.dead = true; } } this.gone = this.gone.filter((q) => !q.dead);
    for (const L of this.lanes) { const was = L.t < L.T; L.t += dt; if (was && L.t >= L.T) this.reap(L); } this.lanes = this.lanes.filter((L) => L.t < L.T + 0.4);
    this.herd(dt); if (fire.length) for (const m of this.men) if (fire.some(([x, y, r]) => Math.hypot(m.x - x, m.y - y) < r)) this.break(m, 1.5, -1);
    for (const b of [...this.lobs]) if ((b.t += dt) >= b.T) { b.dead = true; this.land(b); } this.lobs = this.lobs.filter((b) => !b.dead);
    for (const b of [...this.late]) if ((b.t -= dt) <= 0) { b.dead = true; const f = this.p[b.by]; if (b.lob) this.lob(f, b.x, b.y, b.lob[0], b.lob[1], 1, { d: b.lob[2], r: 1, kid: 1, hop: 0, T: 0.5 }); else if (b.mine) { if (this.mines.includes(b.mine)) { b.mine.dead = true; this.blast(b.x, b.y, 1.2, b.mine.d ?? 27 * this.pw, f, 6); this.chain(b.mine); } } else { this.blast(b.x, b.y, b.r, b.d, f, b.v ?? 4, b.kind ?? 2, b.look); if (b.ice) for (const o of this.foes(b.by)) if (o.dash <= 0 && o.inv <= 0 && far(o, b) < b.r + R * 0.7) o.ice = Math.max(o.ice, b.ice); if (b.from) gust(this, b); if (b.on) KIN[b.on].late?.(this, b, f); } } this.late = this.late.filter((b) => !b.dead);
    for (const m of [...this.mines]) { m.t += dt; if (m.t > 16) m.dead = true; else if (m.t > 0.7 && this.foes(m.by).some((o) => o.dash <= 0 && far(o, m) < 0.8)) { m.dead = true; this.blast(m.x, m.y, 1.2, m.d ?? 27 * this.pw, this.p[m.by], 6); this.chain(m); } } this.mines = this.mines.filter((m) => !m.dead && this.p[m.by].alive);
    for (const b of [...this.b]) {
      if (b.dead) continue; const s = this.p[b.by].s; b.life -= dt; if (b.fea && this.wing(b, dt)) continue; if ((b.big || b.beat) && (b.tt += dt) > (b.beat || ULT.ten.tick)) { b.tt = 0; b.hm = 0; }
      if (b.steer) { const w = this.p[b.by].a; if (w !== null) { const a = Math.atan2(b.vy, b.vx), n = a + Math.max(-6.5 * dt, Math.min(6.5 * dt, turn(w - a))), v = Math.hypot(b.vx, b.vy); b.vx = Math.cos(n) * v; b.vy = Math.sin(n) * v; } } // 大竜巻の流派: 指の向きへ曲がる
      const home = b.h || (b.kid ? 0 : s.home); if (home && !((b.u0 -= dt) > 0)) { const T = this.near(b.by, b.x, b.y); if (T && far(T, b) < (b.h || s.bourei ? 30 : 6.5)) { const a = Math.atan2(b.vy, b.vx), d = turn(Math.atan2(T.y - b.y, T.x - b.x) - a), n = a + Math.max(-home * dt, Math.min(home * dt, d)), v = Math.hypot(b.vx, b.vy); b.vx = Math.cos(n) * v; b.vy = Math.sin(n) * v; } }
      const hit = fly(b, dt, this); if (hit === 1) { this.say("ping", b.x, b.y, b.by); if (s.hanabi && !b.kid && !b.boom) this.shatter(b, 4); if (s.E.hanabi && !b.kid) this.bloom(b); b.skip = undefined; } if (hit === 2 && b.fea) { if (!b.st) { b.st = 2; b.tt = 0; b.hm = 0; } } else if (hit === 2 || b.life <= 0) { this.pop(b); continue; }
      if (this.pots.length) { const q = this.pots.find((q) => q.t <= 0 && far(q, b) < 0.4 + b.r); if (q) { this.light(q, b.by); if (!b.kind && !b.nuke) { this.pop(b); continue; } } }
      if (b.big || (b.fea && s.harau)) for (const q of this.b) if (!q.dead && !firm(q) && !this.mate(q.by, b.by) && far(q, b) < b.r + q.r + 0.12) { q.dead = true; this.say("pop", q.x, q.y, q.by); }
      for (const o of this.p) { if (!o.alive || this.mate(o.i, b.by) || o.i === b.skip || (b.hm >> o.i) & 1) continue; const d = far(o, b); if (o.dash > 0) { if (o.s.kaeshi && d < 1.35 && !firm(b)) { Object.assign(b, { by: o.i, fea: 0, vx: b.vx * -1.25, vy: b.vy * -1.25, life: 1.4, skip: undefined }); this.say("take", o.i); break; } continue; } if (o.inv > 0 || d > R * 0.92 + b.r) continue; this.touch(o, b.d * (b.fea && b.st === 2 ? 1 + 0.5 * s.kaeri : 1), this.p[b.by], b.ult ? 8 : 0, b.kind || b.kid ? 0.5 : 1, b.el || 0); if (b.big) this.push(o, b, 99, -4); if (b.on && o.alive) KIN[b.on].hit?.(this, b, this.p[b.by], o); if (b.silk && o.alive && o.inv <= 0) STYLE.mayu.bind(this, this.p[b.by], o); if (b.hm !== undefined) b.hm |= 1 << o.i; else if (b.kind) b.skip = o.i; else this.pop(b, o); break; }
      if (!b.dead) for (const m of this.men) if (!this.mate(m.by, b.by) && !m.dead && far(m, b) < girth(this, m) + b.r) { this.break(m, b.d, b.by); if (!b.kind) this.pop(b); break; }
    }
    this.b = this.b.filter((b) => !b.dead);
    this.pools = this.pools.filter((c) => (c.t -= dt) > 0); if (this.k % 12 === 0) for (const o of this.p) if (o.alive && o.dash <= 0) for (const kind of [0, 1, 2]) { const c = this.pools.find((q) => !this.mate(q.by, o.i) && q.kind === kind && far(q, o) < q.r + 0.15 && (kind < 2 || q.d || q.t < ULT.rei.t - ULT.rei.arm)); if (!c) continue; if (kind === 2) { this.touch(o, c.d ?? ULT.rei.d * this.tough, this.p[c.by], c.d ? 0 : 8, 0.3); o.cold = Math.max(o.cold, 0.55); } else if (kind) this.touch(o, c.d || 5, this.p[c.by], 0, 0.3, 1); else { o.po = Math.min(12, o.po + (this.p[c.by].s.E.kiri ? 2.6 : 1.4)); o.pby = c.by; if (c.d) this.hurt(o, c.d, c.by, 1); } }
    if (this.gem && this.t >= this.gemT) for (const f of this.p) if (f.alive && Math.hypot(f.x - this.gem[0], f.y - this.gem[1]) < 0.75) { f.ou = 1; if (this.odd === "housu") this.gemT = this.t + 4; else this.gem = null; this.say("gem", f.i); break; }
    if (this.hearts) { if (!this.heart && this.t > this.nh) for (let k = 0; k < 30; k++) { const x = 2 + this.r() * (this.W - 4), y = 3 + this.r() * (this.H - 6); if (shut(this, x, y) || inRiver(this, y) || [...this.g].some((c) => Math.hypot((c % this.W) + 0.5 - x, Math.floor(c / this.W) + 0.5 - y) < 1.1)) continue; this.heart = { x, y }; break; }
      if (this.heart) for (const f of this.p) if (f.alive && far(f, this.heart) < 0.8) { f.hp = Math.min(f.max, f.hp + 30); this.say("heart", f.i); this.heart = null; this.nh = this.t + 6; break; } }
  }
}
