// 道連れの中身の表: 敵、敵の技、秘宝、奥義。文と数字だけ。計算は michi-core.js
// 敵の技。m: 印の1字、s: 起きること、c: 印の色
export const DO = {
  moeru: { n: "火の粉", m: "火", c: "#ff7a1a", s: "印の札#枚が燃えて消える", ok: "先に取れば燃えない" },
  nuu: { n: "縫いとめ", m: "糸", c: "#ff6f9c", s: "印の札#枚が次の番だけ取れない", ok: "先に取れば縫われない" },
  yoroi: { n: "鎧", m: "鎧", c: "#b9c7dc", s: "次に放つ力-#", ok: "" },
  kuu: { n: "丸呑み", m: "喰", c: "#8fd04a", s: "敵の命+#", ok: "" },
  yure: { n: "地鳴り", m: "揺", c: "#6fb8e8", s: "取った札#枚が場へ落ちる", ok: "" },
  shibari: { n: "金縛り", m: "縛", c: "#b98aff", s: "次の番 @", ok: "" },
  doku: { n: "毒胞子", m: "毒", c: "#c86bff", s: "敵の番のたび命-2 #番つづく", ok: "" },
  tameru: { n: "力ため", m: "溜", c: "#ff5a6e", s: "次の攻撃が2倍", ok: "" },
  akumu: { n: "悪夢まぜ", m: "夢", c: "#8a5bff", s: "山札に悪夢札#枚 出すかめくれば命-3", ok: "" },
  nise: { n: "偽札まぜ", m: "偽", c: "#d9b46a", s: "山札に偽札#枚 何も取れない札", ok: "" },
  kawari: { n: "取りちがえ", m: "替", c: "#ff9a3c", s: "2人の手札がそっくり入れかわる", s1: "手札3枚が山札の札とすりかわる", ok: "" },
  ubau: { n: "渡し賃", m: "奪", c: "#ffd21f", s: "取った札から一番いい1枚を持っていく", ok: "" },
  hane: { n: "鏡がまえ", m: "鏡", c: "#8fe3ff", s: "この番に放てば跳ね返って命-#", ok: "0まで防げば割れる。とどめなら返らない" },
  tsuma: { n: "つまみ食い", m: "食", c: "#ffb36b", s: "印の手札を喰って命を戻す", ok: "先に出せば喰われない" },
  ikioi: { n: "轢きまわし", m: "轢", c: "#ff6a3c", s: "次からの攻撃+# 当たるたび増える", ok: "放つか0まで防げば止まる" },
  sui: { n: "精気吸い", m: "吸", c: "#c56bff", s: "2人の奥義のたまりが半分になる", s1: "奥義のたまりが半分になる", ok: "先に奥義を打てば吸われない" },
  saka: { n: "あべこべ", m: "逆", c: "#b6ff3c", s: "次の番 盾が逆さま 取るほど攻撃が増える", ok: "次の番は「逆」の印を避ける" },
  nagasu: { n: "さらい波", m: "波", c: "#4fb8ff", s: "場の札がぜんぶ入れかわる", ok: "狙う札は先に取る" },
  mizu: { n: "満ち潮", m: "潮", c: "#3fd0ff", s: "放たないまま3番たてば大波", ok: "放てば潮が引く" },
  fuu: { n: "お守り封じ", m: "封", c: "#ff8ab0", s: "お守りが1人1つ効かなくなる", ok: "放てば戻る" },
  togi: { n: "包丁研ぎ", m: "研", c: "#dfe6f2", s: "この戦いの間ずっと攻撃+#", ok: "長引くほど危ない" },
  yomu: { n: "読心", m: "読", c: "#8fa4ff", s: "印の手札を出すたび攻撃+#", ok: "印のない札を出す。0まで防いだあとなら何を出してもよい" },
  kabe: { n: "壁塗り", m: "壁", c: "#e8d6b4", s: "壁を#枚立てる 壁がある間は放つ力が半分", ok: "「崩」の印のタネか光を取れば1枚ずつ崩れる" },
  maku: { n: "巻きとり", m: "巻", c: "#ffd21f", s: "こいこいしても倍率が上がらない", ok: "敵の攻撃を1回0まで防げばほどける" },
  tsuno: { n: "角突き", m: "角", c: "#ff8f5a", s: "盾の札を#枚はじく", ok: "はじかれた分だけ多く取る" },
  oi: { n: "追い討ち", m: "追", c: "#ffb02e", s: "この番のこいこいは攻撃2倍", ok: "放つか0まで防ぐ" },
  sabaki: { n: "裁き", m: "罪", c: "#ff4d6a", s: "「罪」の印の$を取るたび攻撃+#", ok: "罪の印を避けて盾を取る" },
  shita: { n: "舌抜き", m: "舌", c: "#ff7f9c", s: "#番の間 奥義が打てない", ok: "先に奥義を打つか0まで防ぐ" },
  baka: { n: "月化かし", m: "化", c: "#ff7ad0", s: "印の手札の月が化ける 絵と役は元のまま", ok: "先に出せば化けない。化けた月に合う札があれば得" },
};
// n: 攻撃の強さ、x: いっしょに来る技、v: その数。home: 戦う場所
export const FOE = {
  susu: { hp: 0.95, home: "toba", t: "場の札を燃やす", how: "火の印の札を先に取る", x: "moeru", L: [{ n: 4, x: "moeru", v: 1 }, { n: 11 }, { n: 5, x: "moeru", v: 2 }, { n: 15 }] },
  nui: { hp: 1, home: "yoko", t: "場の札を縫いとめる", how: "縫われる前に取る", x: "nuu", L: [{ n: 4, x: "nuu", v: 3 }, { n: 10 }, { n: 6, x: "nuu", v: 3 }, { n: 16 }] },
  garan: { hp: 1.05, home: "sanzu", t: "鎧で受け止める", how: "鎧を着る番を0まで防ぐ", x: "yoroi", L: [{ n: 4 }, { n: 4, x: "yoroi", v: 12 }, { n: 17 }] },
  gama: { hp: 0.9, home: "torii", t: "喰って命を戻す", how: "丸呑みの番を0まで防ぐ", x: "kuu", L: [{ n: 6 }, { n: 3, x: "kuu", v: 0.09 }, { n: 19 }] },
  nama: { hp: 1, home: "sanzu", t: "取った札をゆすって落とす", how: "役ができたら欲ばらず放つ", x: "yure", L: [{ n: 5 }, { n: 4, x: "yure", v: 3 }, { n: 16 }] },
  yume: { hp: 0.95, home: "torii", t: "悪夢の札を混ぜ 手を止める", how: "悪夢札が増える前に決める", x: "akumu", L: [{ n: 4, x: "akumu", v: 3 }, { n: 8 }, { n: 4, x: "shibari", v: 1 }, { n: 15 }] },
  take: { hp: 0.95, home: "goku", t: "毒をばらまく", how: "毒の番を0まで防ぐ", x: "doku", L: [{ n: 4, x: "doku", v: 3 }, { n: 10 }, { n: 5, x: "doku", v: 3 }, { n: 14 }] },
  hibi: { hp: 1, home: "torii", t: "放った力を鏡で返す", how: "鏡の番に放たない。0まで防げば割れる", x: "hane", L: [{ n: 7, x: "hane", v: 5 }, { n: 10 }, { n: 8, x: "hane", v: 6 }, { n: 15 }] },
  futa: { hp: 0.95, home: "toba", t: "手札をつまみ食い", how: "「食」の印の手札を先に出す", x: "tsuma", L: [{ n: 5, x: "tsuma", v: 1 }, { n: 10 }, { n: 6, x: "tsuma", v: 1 }, { n: 15 }] },
  kuruma: { hp: 1, home: "goku", t: "当たるたび勢いづく", how: "0まで防いで勢いを止める", x: "ikioi", L: [{ n: 5, x: "ikioi", v: 3 }, { n: 7, x: "ikioi", v: 3 }, { n: 10 }] },
  busuma: { hp: 0.95, home: "torii", t: "奥義のたまりを吸う", how: "奥義をためこまない", x: "sui", L: [{ n: 5, x: "sui", v: 1 }, { n: 11 }, { n: 7 }, { n: 15 }] },
  amano: { hp: 0.95, home: "goku", t: "盾をあべこべにする", how: "「逆」の番は印の札を避ける", x: "saka", L: [{ n: 4, x: "saka", v: 1 }, { n: 9 }, { n: 13 }] },
  watashi: { hp: 1.04, home: "sanzu", t: "札を奪い 力をためて振り下ろす", how: "力ための次の番に盾の札を残す", x: "ubau", L: [{ n: 6 }, { n: 4, x: "ubau", v: 1 }, { n: 4, x: "tameru", v: 1 }, { n: 11 }], R: [{ n: 8 }, { n: 5, x: "ubau", v: 1 }, { n: 4, x: "tameru", v: 1 }, { n: 13 }] },
  nurari: { hp: 0.95, home: "toba", t: "偽札を混ぜ 2人の手札を入れかえる", how: "大事な札から先に出す", x: "nise", L: [{ n: 5, x: "nise", v: 3 }, { n: 8 }, { n: 5, x: "kawari", v: 1 }, { n: 12 }], R: [{ n: 6, x: "nise", v: 3 }, { n: 7, x: "kawari", v: 1 }, { n: 12 }] },
  // tide: 何番放たなければ大波が来るか、wave: 大波の強さ
  umi: { hp: 0.95, home: "sanzu", t: "潮が満ちれば大波 場の札もさらう", how: "3番たつ前に放つ", x: "nagasu", tide: 3, wave: 4.5, L: [{ n: 6 }, { n: 5, x: "nagasu", v: 1 }, { n: 10 }], R: [{ n: 7, x: "nagasu", v: 1 }, { n: 8 }, { n: 12 }] },
  yama: { hp: 0.9, home: "torii", t: "お守りを封じ 包丁を研ぐ", how: "こまめに放ってお守りを取り戻す", x: "fuu", L: [{ n: 5, x: "fuu", v: 1 }, { n: 9 }, { n: 4, x: "togi", v: 1.2 }, { n: 11 }], R: [{ n: 6, x: "fuu", v: 1 }, { n: 10 }, { n: 5, x: "togi", v: 1.2 }, { n: 12 }] },
  satori: { hp: 0.95, home: "cho", t: "手札の心を読む", how: "「読」の印の手札を出さない", x: "yomu", L: [{ n: 6, x: "yomu", v: 3 }, { n: 9 }, { n: 7, x: "yomu", v: 3 }, { n: 13 }] },
  nuri: { hp: 0.9, home: "yoko", t: "壁を立てて力を半分にする", how: "タネか光を取って壁を崩してから放つ", x: "kabe", L: [{ n: 5, x: "kabe", v: 2 }, { n: 9 }, { n: 15 }] },
  momen: { hp: 0.95, home: "sanzu", t: "倍率の札を巻きとる", how: "0まで防いで巻きをほどく", x: "maku", L: [{ n: 5, x: "maku", v: 1 }, { n: 9 }, { n: 7 }, { n: 15 }] },
  mata: { hp: 0.95, home: "toba", t: "手札の月を化かす", how: "化ける前に出すか 化けた月で合わせる", x: "baka", L: [{ n: 5, x: "baka", v: 1 }, { n: 10 }, { n: 6, x: "baka", v: 1 }, { n: 15 }] },
  gozu: { hp: 1.05, home: "cho", t: "角で盾をはじく", how: "盾の札を1枚多く取る", x: "tsuno", L: [{ n: 7, x: "tsuno", v: 1 }, { n: 9 }, { n: 8, x: "tsuno", v: 1 }, { n: 15 }] },
  mezu: { hp: 0.95, home: "cho", t: "こいこいの隙を突く", how: "「追」の番は欲ばらず放つ", x: "oi", L: [{ n: 6, x: "oi", v: 1 }, { n: 8 }, { n: 7, x: "oi", v: 1 }, { n: 13 }] },
  enma: { hp: 1, home: "cho", t: "罪の札を取るほど重い裁き", how: "「罪」の印を避けて盾を取る", x: "sabaki", L: [{ n: 6, x: "sabaki", v: 2 }, { n: 8 }, { n: 5, x: "shita", v: 2 }, { n: 11 }], R: [{ n: 7, x: "sabaki", v: 2.4 }, { n: 9 }, { n: 6, x: "shita", v: 2 }, { n: 8, x: "sabaki", v: 2.4 }, { n: 12 }] },
  // seg: 胴の数。一撃で割れる胴は1つまで
  mukade: { hp: 0.95, home: "goku", t: "3つの胴と毒の牙", how: "一撃で割れる胴は1つ。大技1回より こまめに3回", x: "doku", seg: 3, L: [{ n: 5, x: "doku", v: 3 }, { n: 9 }, { n: 4, x: "tameru", v: 1 }, { n: 8 }], R: [{ n: 6, x: "doku", v: 3 }, { n: 7, x: "ikioi", v: 2 }, { n: 10 }] },
};
// 旅の3つの層。一の層から順に登る。foe: 出る敵、boss: 奥で待つ主。どちらが待つかは旅ごとに変わる
export const FLOOR = [
  { n: "宵の横丁", no: "一", c: "#ff8a2a", foe: ["susu", "futa", "mata", "nui", "nuri", "gama"], boss: ["nurari", "yama"] },
  { n: "三途の川", no: "二", c: "#3fa8ff", foe: ["garan", "nama", "momen", "busuma", "yume", "hibi"], boss: ["watashi", "umi"] },
  { n: "閻魔の庁", no: "三", c: "#ff3b52", foe: ["take", "kuruma", "satori", "amano", "gozu", "mezu"], boss: ["enma", "mukade"] },
];
export const BOSS = FLOOR.flatMap((q) => q.boss), LASTS = FLOOR.at(-1).boss; // BOSS: 層の主、LASTS: 旅の終わりに待つ主
// 変わり札。月のない札。手札なら好きな時に出せる。山札ならめくれた時に効く。番号は48から8つずつ
export const KA = {
  ten: { n: "天狗札", m: "天", c: "#ff2e3e", good: 1, t: "場のいい札を3枚さらう" },
  fuku: { n: "福札", m: "福", c: "#ffd21f", good: 1, t: "この局の倍率+1" },
  kusu: { n: "薬札", m: "薬", c: "#3fd07a", good: 1, t: "命+6" },
  kaze: { n: "風神札", m: "風", c: "#5fd4ff", good: 1, t: "敵の攻撃と技を吹き飛ばす" },
  onibi: { n: "鬼火札", m: "炎", c: "#4fa8ff", good: 1, t: "敵の命を上限の5%焼く" },
  nise: { n: "偽札", m: "偽", c: "#b08a4a", t: "何も取れない" },
  akumu: { n: "悪夢札", m: "夢", c: "#8a5bff", t: "命-3" },
  bin: { n: "貧乏札", m: "貧", c: "#8b8f9c", t: "この局の倍率-1" },
};
const KAS = Object.keys(KA); export const kaOf = (c) => (c >= 48 ? KAS[(c - 48) >> 3] : null);
// L に変わり札を1枚足す。used: ほかで使っている番号。同じ札は8枚まで
export function addKa(L, k, used = []) { const n = 48 + KAS.indexOf(k) * 8; for (let i = 0; i < 8; i++) if (!L.includes(n + i) && !used.includes(n + i)) { L.push(n + i); return n + i; } return null; }
// 敵の名前と色。絵は yokai.js
export const YOKAI = {
  susu: { name: "煤提灯", en: "SUSUCHOCHIN", kana: "すすちょうちん", col: "#ff8a2a" },
  nui: { name: "縫い市松", en: "NUI-ICHIMATSU", kana: "ぬいいちまつ", col: "#ff4d6d" },
  garan: { name: "がらんどう", en: "GARANDO", kana: "がらんどう", col: "#8fa6c8" },
  gama: { name: "どぶ蝦蟇", en: "DOBUGAMA", kana: "どぶがま", col: "#8fd04a" },
  nama: { name: "地鳴り鯰", en: "JINARI NAMAZU", kana: "じなりなまず", col: "#5fa8d8" },
  yume: { name: "夢喰い", en: "YUMEKUI", kana: "ゆめくい", col: "#b98aff" },
  take: { name: "笑い茸", en: "WARAIDAKE", kana: "わらいだけ", col: "#ff5ab0" },
  hibi: { name: "ひび鏡", en: "HIBIKAGAMI", kana: "ひびかがみ", col: "#7fd8ff" },
  futa: { name: "二口女", en: "FUTAKUCHI", kana: "ふたくちおんな", col: "#ff7a9c" },
  kuruma: { name: "轢き車", en: "HIKIGURUMA", kana: "ひきぐるま", col: "#ff6a2a" },
  busuma: { name: "夜衾", en: "YOBUSUMA", kana: "よぶすま", col: "#a86bff" },
  amano: { name: "天邪鬼", en: "AMANOJAKU", kana: "あまのじゃく", col: "#a8e83c" },
  umi: { name: "海坊主", en: "UMIBOZU", kana: "うみぼうず", col: "#3fa8ff" },
  yama: { name: "山姥", en: "YAMANBA", kana: "やまんば", col: "#ff5a3c" },
  watashi: { name: "渡し守", en: "WATASHIMORI", kana: "わたしもり", col: "#2fe0b0" },
  nurari: { name: "ぬらりひょん", en: "NURARIHYON", kana: "ぬらりひょん", col: "#ff9a3c" },
  satori: { name: "さとり", en: "SATORI", kana: "さとり", col: "#8fa4ff" },
  nuri: { name: "塗り壁", en: "NURIKABE", kana: "ぬりかべ", col: "#e8d6b4" },
  momen: { name: "一反木綿", en: "ITTAN-MOMEN", kana: "いったんもめん", col: "#ffd21f" },
  mata: { name: "猫又", en: "NEKOMATA", kana: "ねこまた", col: "#ff7ad0" },
  enma: { name: "閻魔", en: "ENMA", kana: "えんま", col: "#ff3d1f" },
  mukade: { name: "大百足", en: "OMUKADE", kana: "おおむかで", col: "#c6f02a" },
  gozu: { name: "牛頭", en: "GOZU", kana: "ごず", col: "#c9963a" },
  mezu: { name: "馬頭", en: "MEZU", kana: "めず", col: "#ff3f86" },
};
// 秘宝。2人で1つずつ持つ。r: レア度、two: 2人の時だけ出る、b: 代償
export const RELIC = {
  tetsu: { n: "鉄傘", g: "傘", r: 1, t: "戦いの最初の攻撃が来ない" },
  neko: { n: "招き猫", g: "猫", r: 1, t: "戦いに勝つたび命+8" },
  magatama: { n: "勾玉", g: "玉", r: 1, t: "戦いの始めから奥義が半分たまっている" },
  megane: { n: "遠眼鏡", g: "遠", r: 1, t: "山札の次の2枚がいつも見える" },
  furoshiki: { n: "風呂敷", g: "包", r: 1, two: 1, t: "札を渡せる回数が1局に3回" },
  tegata: { n: "通行手形", g: "通", r: 1, t: "地図で線のない場所へも進める" },
  suzuri: { n: "夜泣き硯", g: "硯", r: 1, t: "札効果の付く札がいつも1枚多い" },
  hibachi: { n: "長火鉢", g: "鉢", r: 1, t: "焚き火で休んだ人のお守りが1つLv+1" },
  taiko: { n: "雷太鼓", g: "鼓", r: 2, t: "奥義に要る札が3枚少ない" },
  juzu: { n: "大数珠", g: "珠", r: 2, t: "戦いごとに敵の技を2回まで打ち消す" },
  kawara: { n: "鬼瓦", g: "瓦", r: 2, t: "盾の札の効きめ3割増し" },
  tawara: { n: "米俵", g: "俵", r: 2, t: "局の始めの手札が1枚多い" },
  chawan: { n: "夫婦茶碗", g: "碗", r: 2, t: "出した札が続けて2枚とも取れた番 敵の攻撃が3割下がる" },
  kane: { n: "除夜の鐘", g: "鐘", r: 2, t: "敵の番が5回に1回とばされる" },
  dango: { n: "月見団子", g: "月", r: 2, t: "局の始めの場に必ず光札がある" },
  kama: { n: "福茶釜", g: "釜", r: 2, t: "戦いのごほうびのお守りが1つ多い" },
  sake: { n: "大盃", g: "盃", r: 2, t: "命の上限+15 命も15戻る" },
  monme: { n: "六文銭", g: "銭", r: 3, t: "どの局も倍率+1から始まる" },
  tebako: { n: "玉手箱", g: "箱", r: 3, t: "放ったあとも一番いい札1枚が手元に残る" },
  kozuchi: { n: "打ち出の小槌", g: "槌", r: 3, t: "奥義を打つたびその局の倍率+1" },
  men: { n: "般若の面", g: "面", r: 3, t: "放つ力が4割増し", b: "敵の攻撃が2割増し" },
  keppan: { n: "血判状", g: "血", r: 3, t: "どの局も倍率+2から始まる", b: "焚き火で休めない" },
};
// 奥義。札を取った枚数でたまる。鬼札の持ち味の代わり。c: 要る枚数、s: 1人の時に要る枚数(1番に2枚出せるので多い)、ask: 場から選ぶ枚数
export const ULT = {
  oni: { n: "鬼神", c: 13, s: 15, t: "この局の倍率+3" },
  kitsune: { n: "狐の嫁入り", c: 8, s: 17, t: "場のカスがぜんぶタネ・短冊・光に化ける" },
  mukuro: { n: "不落の城", c: 16, s: 16, t: "3番の間 敵の攻撃が半分" },
  kumo: { n: "糸繰り", c: 8, s: 12, t: "場の好きな札を3枚取る 敵の攻撃も半分", ask: 3 },
  tengu: { n: "神速", c: 18, s: 33, t: "札を2枚引いて この番もう2枚出せる" },
  tanu: { n: "狸寝入り", c: 18, s: 16, t: "敵も寝る 次の攻撃と技が来ない" },
  hebi: { n: "紅蓮", c: 13, s: 17, t: "敵の命を上限の15%焼く" },
  kaji: { n: "焼き入れ", c: 7, s: 10, t: "2人の手札ぜんぶに金箔 この局だけ放つ時+3文ずつ" },
  moku: { n: "見通し", c: 14, s: 29, t: "山札から場と合う札を3枚めくって取る" },
  kapa: { n: "河童の妙薬", c: 18, s: 19, t: "命+10 毒も消える" },
  biwa: { n: "耳なしの経", c: 23, s: 8, t: "3番の間 敵の技が起きない 命+12" },
  kubi: { n: "長い首", c: 8, s: 34, t: "自分の手札のカスがぜんぶ山札のいい札に替わる 2枚引いて倍率+1" },
  nue: { n: "化けの皮", c: 7, s: 18, t: "カス14枚が短冊かタネにも数わる この局だけ" },
};
// 地獄の深さ。n丁目には1からnまでの変化がぜんぶ重なる。主を討つたび次の丁目が開く。m: 印の1字
export const DEEP = [
  { n: "強敵の群れ", m: "群", t: "地図に強敵が増える" },
  { n: "悪い夢", m: "夢", t: "山札に悪夢札が2枚混ざって始まる" },
  { n: "渇き", m: "渇", t: "戦いのあとと層の変わり目に戻る命が半分" },
  { n: "二つ芸", m: "芸", t: "強敵がほかの妖怪の技も使う" },
  { n: "消えかけの火", m: "火", t: "焚き火で戻る命が3分の2" },
  { n: "厚着", m: "鎧", t: "どの敵も鎧を着て出てくる" },
  { n: "逆上", m: "怒", t: "こいこいで上がる敵の攻撃が25%から40%に" },
  { n: "手負いの獣", m: "獣", t: "どの敵も命が半分を切ったら本気 攻撃+20%" },
  { n: "なまくら盾", m: "盾", t: "盾の札の効きめ2割引き" },
  { n: "死にきれぬ主", m: "甦", t: "三の層の主が一度だけ立ち上がる" },
];
// 今日の道連れの決まり。1日に1つ。hp と at は決まりに合わせた敵の強さ
export const DAY = {
  hi: { n: "花明かり", m: "光", t: "どの局も場に光札が2枚", lamp: 2, hp: 1.12, at: 1.08 },
  ta: { n: "宝の山", m: "宝", t: "闇市がない 代わりに宝箱が多い", lot: { shop: 0, chest: 30 }, hp: 1.03, at: 1 },
  ten: { n: "天狗の群れ", m: "天", t: "山札に天狗札が4枚", mix: ["ten", "ten", "ten"], hp: 1.12, at: 1.08 },
  kyo: { n: "百鬼夜行", m: "鬼", t: "どの敵も強敵 勝つたび秘宝", all: 1, hp: 1.15, at: 1.08 },
  ko: { n: "大宴会", m: "宴", t: "こいこいで敵の攻撃が上がらない", calm: 1, hp: 1.12, at: 1.12 },
  ou: { n: "奥義乱舞", m: "奥", t: "奥義が2倍早くたまる", ult: 2, hp: 1.26, at: 1.14 },
  ina: { n: "背水の旅", m: "命", t: "命30から始まり 勝つたび15戻る", life: 30, heal: 9, hp: 0.95, at: 0.92 },
  kiwa: { n: "家宝", m: "極", t: "極のお守りを1つ持って始まる", gem: 1, hp: 1.18, at: 1.1 },
  ka: { n: "化かし合い", m: "化", t: "山札に変わり札が10枚まざる", mix: ["fuku", "fuku", "kusu", "kusu", "kaze", "onibi", "bin", "bin", "akumu", "akumu"], hp: 1.32, at: 1.15 },
  hou: { n: "長者の旅", m: "秘", t: "秘宝を3つ持って始まる", rel: 2, hp: 1.2, at: 1.12 },
};
export const DEEPS = DEEP.length, nth = (n) => (n ? `${n}丁目` : "入口"); // 画面での呼び方
