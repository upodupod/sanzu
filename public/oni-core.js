// 鬼札: こいこいのルール、お守り、札効果。画面は持たない
export const PLANT = ["松", "梅", "桜", "藤", "菖蒲", "牡丹", "萩", "芒", "菊", "紅葉", "柳", "桐"];
export const KASU = 1, TAN = 2, TANE = 4, HIKARI = 8;
const T = [[8, 2, 1, 1], [4, 2, 1, 1], [8, 2, 1, 1], [4, 2, 1, 1], [4, 2, 1, 1], [4, 2, 1, 1], [4, 2, 1, 1], [8, 4, 1, 1], [4, 2, 1, 1], [4, 2, 1, 1], [8, 4, 2, 1], [8, 1, 1, 1]];
export const KIND = T.flat(), month = (c) => c >> 2;
const NAME = { 0: "松に鶴", 4: "梅に鶯", 8: "桜に幕", 12: "藤に不如帰", 16: "菖蒲に八橋", 20: "牡丹に蝶", 24: "萩に猪", 28: "芒に月", 29: "芒に雁", 32: "菊に盃", 36: "紅葉に鹿", 40: "柳に小野道風", 41: "柳に燕", 44: "桐に鳳凰" };
export const RED = [1, 5, 9], BLUE = [21, 33, 37], KUSA = [13, 17, 25], ISC = [24, 36, 20], LIGHT = [0, 8, 28, 40, 44], CUP = 32, RAIN = 40, WILD = 43;
// 月のない札(48から)の中身。道連れが入れる。{n 名前, t 効きめ}
export const ODD = [], oddOf = (c) => ODD[(c - 48) >> 3];
export const nameOf = (c) => NAME[c] || oddOf(c)?.n || PLANT[month(c)] + (KIND[c] === TAN ? (RED.includes(c) ? "に赤短" : BLUE.includes(c) ? "に青短" : "に短冊") : "のカス");
export const KN = { 1: "カス", 2: "短冊", 4: "タネ", 8: "光" };

// ステージ。絵は oni-stage.js、曲は audio/ の同じ名前のファイル。HOME: 6人抜きで相手が待つ場所
export const GROUND = { toba: "賭場", sanzu: "三途の川", yoko: "横丁", torii: "千本鳥居", goku: "地獄" };
export const HOME = { oni: "goku", kitsune: "torii", mukuro: "sanzu", kumo: "yoko", tengu: "torii", tanu: "toba", hebi: "goku", kaji: "goku", moku: "yoko", kapa: "sanzu", biwa: "sanzu", kubi: "yoko", nue: "torii" };

// クラス。リーダーごとに1つ。異形だけはどのクラスの専用も引ける
export const CLASS = {
  baku: { n: "博徒", t: "こいこいで伸ばす" },
  noroi: { n: "呪い師", t: "相手の動きを罰する" },
  mori: { n: "守り人", t: "耐えて勝つ" },
  meki: { n: "目利き", t: "手札と山札を操る" },
  hori: { n: "彫り師", t: "札効果の札が毎回1枚多い" },
  igyo: { n: "異形", t: "どのクラスの専用も引ける" },
};
// お守り。r: 1並 2上 3極、b: 代償、k: 専用のクラス。k の無いものは共通で、f はどの札に関わるか
// v: レベル1の数字。v のあるお守りは同じものを取るとレベルが上がり、# に v×レベル が入る。v の無いものはレベルなし
export const TOP = 3;
export const CHARM = {
  chiri: { n: "塵塚", f: "カス", r: 2, v: 1, t: "カス役が8枚で完成 +#文" },
  fuki: { n: "吹き溜まり", f: "カス", r: 1, v: 3, t: "カス役 +#文" },
  kareki: { n: "枯れ木の針", f: "カス", r: 1, t: "カスとカスを合わせて取るたび相手に1" },
  gomi: { n: "塵も山", f: "カス", r: 3, t: "カス役で上がれば倍率+5" },
  tanza: { n: "短冊売り", f: "短冊", r: 2, v: 2, t: "タン役が4枚で完成 +#文" },
  kusa: { n: "草短", f: "短冊", r: 1, v: 4, t: "藤・菖蒲・萩の短冊2枚で#文" },
  shuzumi: { n: "朱墨", f: "短冊", r: 2, v: 1, t: "短冊1枚ごとに+#文" },
  obi: { n: "血染めの帯", f: "短冊", r: 3, t: "どの短冊4枚でも赤短", b: "局の始めに命-1" },
  kemono: { n: "獣道", f: "タネ", r: 2, v: 2, t: "タネ役が4枚で完成 +#文" },
  kiba: { n: "牙", f: "タネ", r: 2, v: 2, t: "猪・鹿・蝶を取るたび相手に#" },
  tsukai: { n: "獣使い", f: "タネ", r: 2, v: 1, t: "タネ1枚ごとに+#文" },
  bake: { n: "化け比べ", f: "タネ", r: 3, t: "猪鹿蝶が2枚で完成 +2文" },
  kagari: { n: "篝火", f: "光", r: 2, v: 1, t: "手札で光を取った番は山札をもう#枚" },
  kasa: { n: "蛇の目傘", f: "光", r: 1, v: 2, t: "柳も光の役に数える。光の役+#文" },
  goko: { n: "後光", f: "光", r: 2, v: 2, t: "光1枚ごとに+#文" },
  iwato: { n: "天岩戸", f: "光", r: 3, t: "最初の手札に光が2枚", b: "局の始めに命-1" },
  sakana: { n: "酒の肴", f: "酒", r: 1, v: 4, t: "花見酒・月見酒などの酒の役 +#文" },
  hashigo: { n: "はしご酒", f: "酒", r: 2, v: 3, t: "鶴・鳳凰・道風でも一杯 各#文" },
  joren: { n: "常連", f: "酒", r: 3, t: "最初の手札に盃", b: "局の始めに命-2" },
  shuten: { n: "酒呑", f: "酒", r: 3, t: "酒の役1つにつき倍率+3" },
  shiki: { n: "四季", f: "月", r: 2, v: 1, t: "同じ月4枚で「月揃い」#文" },
  nekoso: { n: "根こそぎ", f: "月", r: 1, t: "場に同じ月が2枚なら両方取って相手に2" },
  mangetsu: { n: "満月", f: "月", r: 3, t: "同じ月4枚で「月揃い」2文と倍率+1", b: "手札が1枚少ない" },
  yaku: { n: "厄除け", f: "備え", r: 1, v: 3, t: "上がられた時の痛み -#" },
  onsen: { n: "湯治", f: "備え", r: 1, v: 2, t: "局の始めに命+#" },

  goraiko: { n: "御来光", k: "baku", r: 1, v: 3, t: "光を持ってこいこいすれば倍率+#" },
  chohatsu: { n: "挑発", k: "baku", r: 1, v: 8, t: "自分のこいこいで相手に#" },
  kuse: { n: "勝ち癖", k: "baku", r: 1, v: 7, t: "こいこいした局に上がるたび この先ずっと+#文 8回まで" },
  mikiri: { n: "見切り", k: "baku", r: 1, v: 14, t: "こいこいした局は上がられた時の痛み -#" },
  haisui: { n: "背水", k: "baku", r: 2, v: 10, t: "相手より命が少なければ+#文" },
  gekirin: { n: "逆鱗", k: "baku", r: 2, v: 4, t: "この局に命が減っていれば倍率+#" },
  nami: { n: "波に乗る", k: "baku", r: 2, v: 3, t: "こいこいの後の#番 山札をもう1枚" },
  shunen: { n: "執念", k: "baku", r: 1, t: "命が半分以下なら倍率+4" },
  tsuna: { n: "命綱", k: "baku", r: 1, t: "こいこいで命+8 その局は上がられても痛みなし" },
  abura: { n: "火に油", k: "baku", r: 2, t: "自分のこいこいで自分の倍率+3", b: "自分のこいこいで命-2" },
  shichi: { n: "質入れ", k: "baku", r: 2, t: "こいこいで 取ったカス2枚ごとに倍率+1" },
  mie: { n: "大見得", k: "baku", r: 3, t: "こいこいのたび今の点をそのまま相手に" },

  ana: { n: "落とし穴", k: "noroi", r: 1, v: 6, t: "相手のこいこいで相手に#" },
  dokuhai: { n: "毒盃", k: "noroi", r: 1, v: 5, t: "相手が盃を取ったら相手に#" },
  shichu: { n: "蜘蛛の糸", k: "noroi", r: 2, v: 2, t: "相手が光を取るたび相手に#" },
  kaeri: { n: "返り討ち", k: "noroi", r: 1, v: 1, t: "上がられた次の局は倍率+#" },
  urami: { n: "恨み帳", k: "noroi", r: 1, v: 1, t: "上がられるたび この先ずっと+#文 8回まで" },
  tatari: { n: "祟り目", k: "noroi", r: 2, v: 3, t: "局の途中で相手を痛めていれば+#文" },
  juso: { n: "呪詛", k: "noroi", r: 2, v: 3, t: "相手に役ができるたび相手に#" },
  shoki: { n: "瘴気", k: "noroi", r: 1, t: "相手が手札で取れなかった番は相手に1" },
  sakasa: { n: "逆恨み", k: "noroi", r: 1, t: "相手のこいこいで自分の倍率+3" },
  sasoi: { n: "誘い水", k: "noroi", r: 2, t: "局の途中で相手を痛めていれば倍率+2" },
  kodoku: { n: "蠱毒", k: "noroi", r: 2, t: "局の途中で与えた痛みの2倍を 次の自分の上がりに追加" },
  kagami: { n: "呪い鏡", k: "noroi", r: 3, t: "上がられて減った命の3割を相手にも 蠱毒の痛みも込み" },

  kachi: { n: "祝い酒", k: "mori", r: 1, v: 8, t: "上がるたび命を#回復" },
  ochiba: { n: "落ち葉布団", k: "mori", r: 1, v: 1, t: "カスとカスを合わせて取るたび命+#" },
  oki: { n: "起き上がり", k: "mori", r: 1, v: 5, t: "上がられた次の局の始めに命+#" },
  takami: { n: "高みの見物", k: "mori", r: 1, v: 8, t: "相手より命が多ければ上がられた時の痛み -#" },
  michi: { n: "満ち潮", k: "mori", r: 2, v: 5, t: "相手より命が多ければ+#文" },
  uke: { n: "受け流し", k: "mori", r: 2, v: 4, t: "上がられた次の局は+#文" },
  nenrin: { n: "年輪", k: "mori", r: 2, v: 1, t: "局が進むたび この先ずっと+#文 8回まで" },
  mino: { n: "蓑笠", k: "mori", r: 1, t: "上がり以外で受ける痛み半分" },
  migawari: { n: "身代わり", k: "mori", r: 2, t: "命が尽きる一撃を1度だけ命10で耐える" },
  waki: { n: "湧き水", k: "mori", r: 2, t: "命の回復が起きた局は+5文 満タンでも数える" },
  niou: { n: "仁王", k: "mori", r: 3, t: "上がられた時の痛み半分", b: "自分の上がり-2文" },
  mukizu: { n: "無傷", k: "mori", r: 3, t: "命が8割以上なら倍率+3" },

  sente: { n: "先手", k: "meki", r: 1, v: 3, t: "手札を4枚以上残して上がれば+#文" },
  mekuri: { n: "めくり上手", k: "meki", r: 1, v: 1, t: "山札の札で取るたび その局は+#文" },
  nidomi: { n: "二度見", k: "meki", r: 1, v: 1, t: "山札の札で取れなければもう1枚 1局に#回まで" },
  senri: { n: "千里眼", k: "meki", r: 2, v: 1, t: "山札の次の#枚が見える" },
  futokoro: { n: "懐刀", k: "meki", r: 2, v: 1, t: "手札が#枚多い" },
  kenbun: { n: "見聞録", k: "meki", r: 2, v: 1, t: "初めて上がった役1つにつき この先ずっと+#文 8つまで" },
  okifuda: { n: "置き札", k: "meki", r: 2, v: 1, t: "上がった時に残った手札1枚につき+#文" },
  nozoki: { n: "覗き見", k: "meki", r: 1, t: "相手の手札が丸見え" },
  hiroi: { n: "拾う神", k: "meki", r: 1, t: "手札で取れなかった番は山札をもう1枚" },
  oni: { n: "鬼札", k: "meki", r: 2, t: "最初の手札にどの月とも合う鬼札" },
  ushi: { n: "丑の刻", k: "meki", r: 3, t: "毎番 山札をもう1枚めくる", b: "局の始めに命-6" },
  denko: { n: "電光石火", k: "meki", r: 3, t: "手札を5枚以上残して上がれば倍率+2" },

  naire: { n: "名入れ", k: "hori", r: 1, v: 1, t: "取った札効果の札3枚ごとに+#文" },
  gofu: { n: "護符", k: "hori", r: 1, v: 1, t: "札効果の札を3枚取るごとに命+#" },
  sumi: { n: "墨の毒", k: "hori", r: 1, v: 2, t: "札効果の札を4枚取るごとに相手に#" },
  miyage: { n: "置き土産", k: "hori", r: 1, v: 1, t: "自分の札効果の札を取られるたび その局は+#文" },
  kokuin: { n: "刻印", k: "hori", r: 2, v: 1, t: "最初の手札に札効果の札が#枚" },
  zuan: { n: "図案帳", k: "hori", r: 2, v: 2, t: "違う札効果を3種類取れば+#文" },
  awase: { n: "合わせ彫り", k: "hori", r: 2, v: 2, t: "札効果の札を一度に2枚取るたび その局は+#文" },
  kyomon: { n: "経文", k: "hori", r: 1, t: "札効果の札を5枚取れば上がられた時の痛み半分" },
  utsushi: { n: "写し彫り", k: "hori", r: 1, t: "札効果の札を取るたび 同じ月の残りの札にも同じ効果 その局だけ" },
  yokodori: { n: "横取り", k: "hori", r: 2, t: "相手の札効果の札を取れば その効果が自分のものに 1局に2枚まで" },
  sumizome: { n: "墨染め", k: "hori", r: 3, t: "札効果の手札で 札効果の場札をどれでも取れる", b: "局の始めに命-6" },
  soshin: { n: "総身彫り", k: "hori", r: 2, t: "札効果の札を6枚取って上がれば倍率+3" },
};
export const COMMON = ["カス", "短冊", "タネ", "光", "酒", "月", "備え"]; // 共通のお守りの並べ方
export const FRESH = ["斬り", "奥義", "変わり札"]; // 道連れだけにある並び
// レベル。持っていなければ0。num はいま足される数、say は数字を入れた説明
export const lvOf = (p, k) => (p.ch.has(k) ? p.lv?.[k] || 1 : 0), num = (p, k) => (CHARM[k].v || 0) * lvOf(p, k);
export const say = (k, lv = 1) => (CHARM[k].v ? CHARM[k].t.replace("#", CHARM[k].v * (lv || 1)) : CHARM[k].t);
// リーダーの持ち味。1人に1つだけの小さな違い。印は "@oni" のように書く。k はクラス
export const TRAIT = {
  oni: { k: "baku", n: "羅刹", t: "上がるたび+2文" },
  kitsune: { k: "baku", n: "玉藻", t: "引き直しがいつも2回" },
  mukuro: { k: "mori", n: "骸", t: "上がられた時の痛み-1" },
  kumo: { k: "noroi", n: "絡新婦", t: "局の始めに相手に2" },
  tengu: { k: "meki", n: "鞍馬", t: "最初の番に合わなかった山札を底へ戻す" },
  tanu: { k: "mori", n: "隠神", t: "場にない月の札を出すたび命+1" },
  hebi: { k: "noroi", n: "清姫", t: "上がられるたび相手に3" },
  kaji: { k: "hori", n: "だたら", t: "雷・薬・金箔の数字+1" },
  moku: { k: "meki", n: "百目", t: "お守りがいつも1つ多く並ぶ" },
  kapa: { k: "mori", n: "河童", t: "局の始めに命+1" },
  biwa: { k: "hori", n: "芳一", t: "上がり以外で受ける痛み-1" },
  kubi: { k: "meki", n: "ろくろ首", t: "手札4枚の番は山札をもう1枚" },
  nue: { k: "igyo", n: "鵺", t: "山札で場のカス札を取るたび相手に1" },
};
export const classOf = (id) => TRAIT[id.split(":")[0]]?.k || "";
export const is = (p, id) => p.id === id || p.id.startsWith(id + ":");
// 名前と説明。id は持ち主のリーダー。だたらだけ札効果の数字が1つ大きい
const EDGE = { n: "地獄の主", s: "倍率+1", t: "倍率2から始まる" };
export const MORE = {}; // 道連れの間だけ入る、説明つきの持ち物(秘宝)
export const MODE = { co: 0 }; // co: 道連れの間は1。リーダーの持ち味の代わりに奥義を使う
const POW = ["rai", "yakuso", "haku"], pow = (p) => (is(p, "kaji") ? 4 : 3);
export const def = (k, id = "", lv = 1) => { if (k[0] === "@") return TRAIT[k.slice(1)] || EDGE; if (CHARM[k]) return { ...CHARM[k], t: say(k, lv) }; if (MORE[k]) return MORE[k]; const M = MARK[k]; return !MODE.co && POW.includes(k) && is({ id }, "kaji") ? { ...M, s: M.s.replace("3", "4"), t: M.t.replace("3", "4") } : M; };
const own = (p, k) => (k[0] === "@" ? is(p, k.slice(1)) : p.ch.has(k)), tag = (i, k, v, b) => ({ i, [k[0] === "@" ? "l" : CHARM[k] ? "c" : "m"]: k, v, ...(b && { b: 1 }) });
// 山札が上から何枚見えるか
export const sees = (G, i) => Math.min(G.deck.length, num(G.p[i], "senri"));
// 札効果。札につく印で、つけた人だけに効く。w: いつ効くか、s: 札の帯に出す短い字、t: 説明
export const MARK = {
  haku: { n: "金箔", r: 1, w: "上がり", s: "+3文", t: "取って上がれば+3文", ok: () => true, k: 2 },
  nijo: { n: "二重", r: 1, w: "数え方", s: "2枚分", t: "1枚で2枚ぶん", ok: (c) => KIND[c] !== HIKARI, k: 3 },
  rai: { n: "雷", r: 1, w: "取った時", s: "相手に3", t: "取るたび相手に3", ok: () => true, k: 2 },
  yakuso: { n: "薬", r: 1, w: "取った時", s: "命+3", t: "取るたび命+3", ok: () => true, k: 2 },
  musubi: { n: "結び", r: 1, w: "数え方", s: "短冊にも", t: "短冊1枚にも数える", ok: (c) => KIND[c] === KASU || KIND[c] === TANE, k: 3 },
  kage: { n: "獣の影", r: 1, w: "数え方", s: "タネにも", t: "タネ1枚にも数える", ok: (c) => KIND[c] === KASU || KIND[c] === TAN, k: 3 },
  yobi: { n: "呼び水", r: 2, w: "取った時", s: "もう1枚", t: "取るたび山札をもう1枚めくる", ok: () => true, k: 3 },
  bai: { n: "倍札", r: 2, w: "上がり", s: "倍率+1", t: "取って上がれば倍率+1", ok: (c) => KIND[c] !== KASU, k: 3 },
  hikari: { n: "螺鈿", r: 2, w: "数え方", s: "光にも", t: "光1枚にも数える", ok: (c) => KIND[c] === TANE || KIND[c] === TAN, k: 1 },
};
const PLUS = { musubi: TAN, kage: TANE, hikari: HIKARI };
// その札に付いた自分の札効果。tmp はその局だけの分
export const mkOf = (p, c) => p.mk[c] || p.tmp?.[c];
export const bits = (c, p) => KIND[c] | (PLUS[mkOf(p, c)] || 0), wt = (c, p) => (mkOf(p, c) === "nijo" ? 2 : 1);

export const SAKE = { 0: "鶴見酒", 8: "花見酒", 28: "月見酒", 40: "雨見酒", 44: "鳳見酒" };
// いまの持ち札でできている役
export function yaku(p) {
  const L = [], cap = p.cap, ch = p.ch; let nk = 0, nt = 0, nn = 0, nl = 0, dry = 0, rain = 0; const has = new Set(cap);
  for (const c of cap) { const b = bits(c, p), w = wt(c, p); if (b & KASU) nk += w; if (b & TAN) nt += w; if (b & TANE) nn += w; if (b & HIKARI) { nl++; if (c === RAIN) rain = 1; else dry++; } }
  const add = (k, n, pts, ids) => L.push({ k, n, pts, ids }), hs = (ids) => ids.every((c) => has.has(c)), of = (b) => cap.filter((c) => bits(c, p) & b);
  const um = ch.has("kasa"), u = num(p, "kasa"); if (um) { dry = nl; rain = 0; }
  if (dry + rain >= 5) add("goko", "五光", 15 + u, of(8)); else if (dry >= 4) add("shiko", "四光", 10 + u, of(8)); else if (dry === 3 && rain) add("ame", "雨四光", 8 + u, of(8)); else if (dry === 3) add("sanko", "三光", 6 + u, of(8));
  if (has.has(CUP)) for (const c of LIGHT) if (has.has(c) && (c === 8 || c === 28 || ch.has("hashigo"))) add("sake" + c, SAKE[c], (c === 8 || c === 28 ? 5 : num(p, "hashigo")) + num(p, "sakana"), [c, CUP]);
  if (hs(RED)) add("aka", "赤短", 6, RED); else if (ch.has("obi") && nt >= 4) add("aka", "赤短", 6, of(2));
  if (hs(BLUE)) add("ao", "青短", 6, BLUE); const ks = KUSA.filter((c) => has.has(c)); if (ch.has("kusa") && ks.length > 1) add("kusa", "草短", num(p, "kusa"), ks);
  const isc = ISC.filter((c) => has.has(c)); if (isc.length >= (ch.has("bake") ? 2 : 3)) add("isc", "猪鹿蝶", ch.has("bake") ? 8 : 6, isc);
  if (ch.has("shiki") || ch.has("mangetsu")) for (let m = 0; m < 12; m++) if (has.has(m * 4) && has.has(m * 4 + 1) && has.has(m * 4 + 2) && has.has(m * 4 + 3)) add("tsuki" + m, PLANT[m] + "揃い", (ch.has("mangetsu") ? 2 : 0) + num(p, "shiki"), [0, 1, 2, 3].map((i) => m * 4 + i));
  const a = ch.has("kemono") ? 4 : 5, b = ch.has("tanza") ? 4 : 5, c = ch.has("chiri") ? 8 : 10;
  if (nn >= a) add("tane", "タネ", nn - a + 1 + num(p, "kemono"), of(4)); if (nt >= b) add("tan", "タン", nt - b + 1 + num(p, "tanza"), of(2)); if (nk >= c) add("kasu", "カス", nk - c + 1 + num(p, "chiri") + num(p, "fuki"), of(1));
  let sum = 0; for (const y of L) sum += y.pts; return { L, sum, nk, nt, nn, nl };
}
// 取った札のうち、自分の札効果が付いた枚数
export const inked = (p) => p.cap.filter((c) => mkOf(p, c)).length;
// この先ずっと増える分の回数。8回まで。g に残して、レベルが上がったら前の分も増える
const GROW = ["kuse", "urami", "nenrin", "kenbun"], times = (p, k) => Math.min(8, (k === "kenbun" ? p.g?.kenbun?.length : p.g?.[k]) || 0);
export const grown = (p, k) => (GROW.includes(k) ? num(p, k) * times(p, k) : k === "kodoku" ? p.g?.brew || 0 : 0);
// こいこいした時のお守りの加点と倍率を覚えておく。その局の間は手札や命が減ってもここから下がらない
export const note = (p, w) => { const T = (p.st.top ||= { p: {}, x: {} }); for (const [L, o] of [[w.plus, T.p], [w.xs, T.x]]) for (const [, v, k] of L) if (k && v > (o[k] || 0)) o[k] = v; };
export const firm = (p, plus, xs, nm) => { const T = p.st?.top; if (T) for (const [L, o] of [[plus, T.p], [xs, T.x]]) for (const k in o) if (p.ch.has(k)) { const q = L.find((q) => q[2] === k); if (!q) L.push([nm(k), o[k], k]); else if (q[1] < o[k]) q[1] = o[k]; } };
// 上がりの計算。文の合計 × 倍率
export function worth(G, i) {
  const p = G.p[i], o = G.p[1 - i], y = yaku(p), ch = p.ch, st = p.st || {}, plus = [], xs = [["こいこい", G.mult]]; let pts = y.sum; if (!pts) return { ...y, pts: 0, mul: G.mult + p.x, dmg: 0, plus, xs };
  const add = (k, v) => { if (v) { plus.push([def(k).n, v, k]); pts += v; } }, per = (k, n) => ch.has(k) && add(k, num(p, k) * n), x = (k, v) => { if (v) xs.push([def(k).n, v, k]); }, ink = inked(p), own = p.cap.map((c) => mkOf(p, c)).filter(Boolean), cnt = (m) => own.filter((q) => q === m).length;
  per("shuzumi", y.nt); per("tsukai", y.nn); per("goko", y.nl); add("haku", cnt("haku") * pow(p)); per("haisui", p.life < o?.life); per("michi", p.life > o?.life); per("naire", Math.floor(ink / 3)); per("zuan", new Set(own).size > 2); per("miyage", st.lost || 0); per("mekuri", st.flip || 0); per("awase", st.pair || 0); per("sente", p.hand.length >= 4); per("okifuda", p.hand.length); per("tatari", !!st.hurt); for (const k of GROW) if (ch.has(k)) add(k, grown(p, k)); if (ch.has("waki") && st.heal) add("waki", 5); per("uke", !!st.sore); if (is(p, "oni")) add("@oni", 2); if (ch.has("niou")) add("niou", -Math.min(2, pts - 1));
  for (const k in p.by) x(k, p.by[k]); if (st.cut) x("gekirin", num(p, "gekirin")); if (ch.has("sasoi") && st.hurt) x("sasoi", 2); if (ch.has("gomi") && y.L.some((q) => q.k === "kasu")) x("gomi", 5); if (ch.has("shuten")) x("shuten", y.L.filter((q) => q.k.startsWith("sake")).length * 3); if (ch.has("mangetsu")) x("mangetsu", y.L.filter((q) => q.k.startsWith("tsuki")).length); if (ch.has("shunen") && p.life * 2 <= p.max) x("shunen", 4); if (ch.has("mukizu") && p.life * 10 >= p.max * 8) x("mukizu", 3); if (ch.has("denko") && p.hand.length >= 5) x("denko", 2); if (ch.has("soshin") && ink >= 6) x("soshin", 3); x("bai", cnt("bai"));
  firm(p, plus, xs, (k) => def(k).n); pts = plus.reduce((s, q) => s + q[1], y.sum); const mul = xs.reduce((s, q) => s + q[1], 0); return { ...y, pts, mul, dmg: pts * mul, plus, xs };
}
// 役までの道のり。have/miss は札の番号、left はあと何枚、dead は相手に取られて無理なもの
export function road(G, i) {
  const p = G.p[i], o = G.p[1 - i], has = new Set(p.cap), lost = new Set(o.cap), ch = p.ch, y = yaku(p), done = new Map(y.L.map((q) => [q.k, q.pts])), R = [];
  const set = (k, n, pts, ids, need = ids.length) => { const have = ids.filter((c) => has.has(c)), open = ids.filter((c) => !has.has(c) && !lost.has(c)); R.push({ k, n, pts, ids, have, miss: ids.filter((c) => !has.has(c)), gone: ids.filter((c) => lost.has(c)), left: Math.max(0, need - have.length), dead: have.length + open.length < need, done: done.has(k), need }); };
  const cnt = (k, n, pts, b, need, have) => { const L = p.cap.filter((c) => bits(c, p) & b); let open = 0; for (let c = 0; c < 48; c++) if (!has.has(c) && !lost.has(c) && bits(c, p) & b) open += wt(c, p); R.push({ k, n, pts, kind: b, have: L, miss: [], gone: [], left: Math.max(0, need - have), dead: have + open < need, done: done.has(k), need, count: have }); };
  const u = num(p, "kasa"), sk = num(p, "sakana"), dry = ch.has("kasa") ? LIGHT : [0, 8, 28, 44], xl = p.cap.filter((c) => KIND[c] !== 8 && bits(c, p) & 8);
  const lit = (k, n, pts, pool, need) => { const have = [...pool.filter((c) => has.has(c)), ...xl], open = pool.filter((c) => !has.has(c) && !lost.has(c)); R.push({ k, n, pts, ids: [...pool, ...xl], have, miss: pool.filter((c) => !has.has(c)), gone: pool.filter((c) => lost.has(c)), left: Math.max(0, need - have.length), dead: have.length + open.length < need, done: done.has(k), need }); };
  lit("goko", "五光", 15 + u, LIGHT, 5); lit("shiko", "四光", 10 + u, dry, 4); if (!u) { const q = { k: "ame", n: "雨四光", pts: 8, ids: [40, 0, 8, 28, 44], have: [...LIGHT.filter((c) => has.has(c)), ...xl], miss: [], gone: LIGHT.filter((c) => lost.has(c)), need: 4 }, d = q.have.filter((c) => c !== RAIN).length; q.ids = [...q.ids, ...xl]; q.miss = q.ids.filter((c) => !has.has(c)); q.left = Math.max(0, 3 - d) + (has.has(RAIN) ? 0 : 1); q.dead = lost.has(RAIN) || q.gone.length > 1; q.done = done.has("ame"); R.push(q); }
  lit("sanko", "三光", 6 + u, dry, 3);
  set("sake8", "花見酒", 5 + sk, [8, CUP]); set("sake28", "月見酒", 5 + sk, [28, CUP]); if (ch.has("hashigo")) for (const c of [0, 40, 44]) set("sake" + c, SAKE[c], num(p, "hashigo") + sk, [c, CUP]);
  if (ch.has("obi") && (RED.some((c) => lost.has(c)) || 4 - y.nt <= RED.filter((c) => !has.has(c)).length)) cnt("aka", "赤短", 6, TAN, 4, y.nt); else set("aka", "赤短", 6, RED); set("ao", "青短", 6, BLUE); if (ch.has("kusa")) set("kusa", "草短", num(p, "kusa"), KUSA, 2);
  set("isc", "猪鹿蝶", ch.has("bake") ? 8 : 6, ISC, ch.has("bake") ? 2 : 3); if (ch.has("shiki") || ch.has("mangetsu")) for (let m = 0; m < 12; m++) set("tsuki" + m, PLANT[m] + "揃い", (ch.has("mangetsu") ? 2 : 0) + num(p, "shiki"), [0, 1, 2, 3].map((q) => m * 4 + q));
  cnt("tane", "タネ", 1 + num(p, "kemono"), TANE, ch.has("kemono") ? 4 : 5, y.nn); cnt("tan", "タン", 1 + num(p, "tanza"), TAN, ch.has("tanza") ? 4 : 5, y.nt); cnt("kasu", "カス", 1 + num(p, "chiri") + num(p, "fuki"), KASU, ch.has("chiri") ? 8 : 10, y.nk); return R;
}

// 1局。yield で「見せる出来事」か「きく」を渡す。きくときは {ask, i, ...} で、答えが返る
// fx: その出来事で効いたお守り(c)と札効果(m)。i は持ち主、v は起きたこと、me は持ち主にだけ見せるもの、b は代償。リーダーの持ち味は l
// lv: お守りのレベル、g: 局をまたいで残るもの(増えた回数、ためた分)、st: その局だけの数、tmp: その局だけの札効果
export const fresh = () => ({ flip: 0, lost: 0, pair: 0, took: 0, nd: 0, wave: 0, hurt: 0, cut: 0, heal: 0, sore: 0 });
export const player = (id, life, ch = [], mk = {}, lv = {}, g = {}) => ({ id, life, max: life, ch: new Set(ch), lv: { ...lv }, mk, g: { ...g }, st: fresh(), tmp: {}, hand: [], cap: [], x: 0, by: {}, koi: 0, base: 0, sore: 0 });
// お守りを1つ取る。持っていればレベルが上がる
export function gain(p, k) { if (!p.ch.has(k)) { p.ch.add(k); p.lv[k] = 1; if (k === "kenbun") p.g.kenbun = []; else if (GROW.includes(k)) p.g[k] = 0; } else if (CHARM[k].v) p.lv[k] = Math.min(TOP, (p.lv[k] || 1) + 1); return p.lv[k]; }
// 倍率を足す。by に、どのお守りの分かを残す
const lift = (p, k, n) => { p.x += n; p.by[k] = (p.by[k] || 0) + n; };
// 命が減った局のしるし。逆鱗が見る
const sting = (p, i, fx) => { if (!p.st.cut && p.life && p.ch.has("gekirin")) fx.push(tag(i, "gekirin", "倍率+" + num(p, "gekirin"))); p.st.cut = 1; };
// 命を戻す。戻せた分を返す。湧き水は、満タンで戻せなくても数える
const fill = (p, i, n, fx) => { const v = Math.max(0, Math.min(n, p.max - p.life)); p.life += v; if (n > 0 && !p.st.heal) { p.st.heal = 1; if (p.ch.has("waki")) fx.push(tag(i, "waki", "この局+5文")); } return v; };
export function shuffle(a, r) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
export function setup(G, r) {
  for (const p of G.p) { p.cap = []; p.x = p.edge || 0; p.by = p.edge ? { "@edge": p.edge } : {}; p.tmp = {}; p.st = fresh(); p.st.sore = p.sore ? 1 : 0; if (p.sore && p.ch.has("kaeri")) lift(p, "kaeri", num(p, "kaeri")); if (p.ch.has("nenrin")) p.g.nenrin = (p.g.nenrin || 0) + 1; p.up = p.sore && p.ch.has("oki"); p.sore = 0; p.koi = 0; p.base = 0; p.told = new Set(); } G.mult = 1 + (G.carry || 0) + (G.lead || 0); G.over = null;
  for (;;) {
    const d = shuffle(Array.from({ length: 48 }, (_, i) => i), r); if (G.fix) { d.length = 0; d.push(...G.fix); }
    const pull = (f) => { const k = d.findIndex(f); return k < 0 ? [] : d.splice(k, 1); };
    // 約束の札を先に2人とも抜いてから配る。1枚しかない札を2人とも約束されていたら、どちらに行くかは毎回半々
    const h = [[], []], both = (k) => [0, 1].filter((i) => G.p[i].ch.has(k)); for (const p of G.p) p.lack = ""; for (const i of both("iwato")) h[i].push(...pull((c) => KIND[c] === 8), ...pull((c) => KIND[c] === 8));
    for (const [k, card] of [["joren", CUP], ["oni", WILD]]) { const w = both(k); if (!w.length) continue; const i = w.length > 1 && r() < 0.5 ? 1 : w[0]; h[i].push(...pull((c) => c === card)); if (w.length > 1) G.p[1 - i].lack += k + " "; }
    for (const i of both("kokuin")) for (let n = num(G.p[i], "kokuin"); n-- > 0; ) h[i].push(...pull((c) => G.p[i].mk[c]));
    G.p.forEach((p, i) => { while (h[i].length < 8 + num(p, "futokoro") - (p.ch.has("mangetsu") ? 1 : 0)) h[i].push(d.shift()); p.hand = h[i].sort((a, b) => a - b); });
    G.field = d.splice(0, 8); G.deck = d; const m = Array(12).fill(0); for (const c of G.field) m[month(c)]++; if (G.fix || m.every((v) => v < 4)) break;
  }
}
// 局の始めに増減する命。減る分が先
function dawn(G) {
  const fx = [], cost = (p, i, n) => { const v = Math.min(n, p.life - 1); p.life -= v; if (v) sting(p, i, fx); return v; };
  G.p.forEach((p, i) => { if (!is(p, "kumo")) return; const o = G.p[1 - i], { n, by } = soft(o, 2), v = cost(o, 1 - i, n); if (v) fx.push(tag(i, "@kumo", "相手に" + (by.length ? 2 : v)), ...by.map(([k, q]) => tag(1 - i, k, q))); });
  G.p.forEach((p, i) => { for (const [k, n] of [["obi", 1], ["ushi", 6], ["iwato", 1], ["sumizome", 6], ["joren", 2]]) if (own(p, k)) { const v = cost(p, i, n); if (v) fx.push(tag(i, k, "命-" + v, 1)); } for (const [k, n] of [["onsen", num(p, "onsen")], ["oki", p.up ? num(p, "oki") : 0], ["@kapa", 1]]) if (n && own(p, k)) { const v = fill(p, i, n, fx); if (v) fx.push(tag(i, k, "命+" + v)); } if (p.by.kaeri) fx.push(tag(i, "kaeri", "倍率+" + p.by.kaeri)); if (p.st.sore && p.ch.has("uke")) fx.push(tag(i, "uke", `この局+${num(p, "uke")}文`)); }); return fx;
}
const START = { futokoro: ["手札+#枚"], mangetsu: ["手札-1枚", 0, 1], iwato: ["光が2枚きた", 1], joren: ["盃がきた", 1], oni: ["鬼札がきた", 1], kokuin: ["札効果の札がきた", 1] };
// 役を作るのに効いたお守り。外してみて点が下がるもの
const MAKE = ["chiri", "fuki", "tanza", "kusa", "obi", "kemono", "bake", "kasa", "sakana", "hashigo", "shiki", "mangetsu"];
// 相手のお守りの説明は、読む側から見た言い方にする
export const facing = (s, foe) => (foe ? s.replace(/相手|自分/g, (q) => (q === "相手" ? "自分" : "相手")) : s);
function made(p, sum) { const out = []; for (const c of MAKE) if (p.ch.has(c)) { p.ch.delete(c); const d = sum - yaku(p).sum; p.ch.add(c); if (d > 0) out.push([c, d]); } return out; }
// 札を合わせる時の月。bake: 道連れの猫又に月を化かされた札
export const moon = (G, c) => G.bake?.[c] ?? month(c);
export const hits = (G, c, i, hand) => (hand && c === WILD && G.p[i].ch.has("oni") ? [...G.field] : G.field.filter((f) => moon(G, f) === moon(G, c)));
// 手札や山札の1枚で取れる組。選べる時は2つ以上
export function grabs(G, c, i, hand) {
  const p = G.p[i], h = hits(G, c, i, hand), m = h.filter((f) => moon(G, f) === moon(G, c)), far = h.filter((f) => !m.includes(f)); if (hand && p.ch.has("sumizome") && mkOf(p, c)) for (const f of G.field) if (mkOf(p, f) && !h.includes(f)) far.push(f);
  return m.length === 3 || (m.length === 2 && p.ch.has("nekoso")) ? [m, ...far.map((f) => [f])] : [...m, ...far].map((f) => [f]);
}
// 一度に減る命は最大でも半分まで。どんな大技でも、半分より多く残っていれば必ず耐える。free の人(6人抜きの相手)には上限がない
export const most = (p) => (p.free ? 1e9 : Math.ceil(p.max / 2));
// 上がり以外の痛みがどう届くか。by は軽くした持ち味とお守り
export function soft(o, n) { const by = [], cut = (k, q) => { if (q < n) by.push([k, "痛み-" + (n - q)]); n = Math.min(n, q); }, top = most(o); if (is(o, "biwa")) cut("@biwa", Math.max(1, n - 1)); if (o.ch.has("mino")) cut("mino", Math.ceil(n / 2)); return n > top ? { n: top, by: [], over: 1 } : { n, by }; }
// 上がりのあとに続く痛みの予告。hit は reach の答え。[持ち主, 何が, 数]
export function echo(G, i, hit) { const p = G.p[i], o = G.p[1 - i], R = []; let { life } = hit; if (life && p.ch.has("kodoku") && p.g.brew) { const { n } = soft(o, p.g.brew); R.push([i, "kodoku", n]); life = Math.max(0, life - n) || (o.ch.has("migawari") && !hit.by.some(([k]) => k === "migawari") ? Math.min(10, o.max) : 0); } if (life) for (const [k, n] of [["kagami", Math.ceil((o.life - life) * 0.3)], ["@hebi", 3]]) if (n > 0 && own(o, k)) R.push([1 - i, k, soft(p, n).n]); return R; }
// 上がりの痛みが相手にどう届くか。over は上限で消えた分。by は痛みを変えた相手のお守りと持ち味
export function reach(G, i, d) { const o = G.p[1 - i], by = []; if (o.koi && o.ch.has("tsuna")) { by.push(["tsuna", "痛みなし"]); d = 0; } else if (d) { const set = (k, q, b) => { if (q !== d) by.push([k, "痛み" + (q > d ? "+" : "") + (q - d), b]); d = q; }, less = (n) => Math.min(d, Math.max(1, d - n)); if (o.ch.has("niou")) set("niou", Math.ceil(d / 2)); if (o.ch.has("kyomon") && inked(o) > 4) set("kyomon", Math.ceil(d / 2)); if (o.ch.has("yaku")) set("yaku", less(num(o, "yaku"))); if (o.koi && o.ch.has("mikiri")) set("mikiri", less(num(o, "mikiri"))); if (o.life > G.p[i].life && o.ch.has("takami")) set("takami", less(num(o, "takami"))); if (is(o, "mukuro")) set("@mukuro", less(1)); } const over = Math.max(0, d - most(o)); d -= over; let life = Math.max(0, o.life - d); if (!life && o.ch.has("migawari")) { life = Math.min(10, o.max); by.push(["migawari", `命${life}で耐える`]); } return { d, by, life, over }; }
export function* deal(G, r) {
  setup(G, r); yield { t: "deal", fx: [0, 1].flatMap((i) => Object.keys(START).filter((c) => G.p[i].ch.has(c) && (c !== "kokuin" || G.p[i].hand.some((q) => G.p[i].mk[q]))).map((c) => ({ i, c, v: G.p[i].lack.includes(c) ? "取り合いで負けた" : START[c][0].replace("#", num(G.p[i], c)), me: START[c][1], ...(START[c][2] && { b: 1 }) }))).concat(dawn(G)) };
  while (true) {
    const i = G.turn, p = G.p[i], o = G.p[1 - i]; if (!p.hand.length) { if (!o.hand.length) { G.over = { win: -1 }; G.carry = (G.carry || 0) + 1; yield { t: "nagare" }; return; } G.turn = 1 - i; continue; }
    yield { t: "turn", i }; const first = !p.told.has("turn"); p.told.add("turn"); const c = yield { ask: "play", i }; p.hand.splice(p.hand.indexOf(c), 1); yield { t: "play", i, c };
    const had = p.cap.length; let n = 1 + (yield* drop(G, i, c, true)); if (G.over) return; const got = p.cap.length > had; if (!got && is(p, "tanu")) yield* mend(G, i, 1, "@tanu", c);
    if (!got && o.ch.has("shoki")) { yield* zap(G, 1 - i, 1, "shoki"); if (G.over) return; }
    const X = ["ushi", ...(p.st.wave > 0 && p.st.wave-- ? ["nami"] : []), ...(got ? [] : ["hiroi"]), ...(p.hand.length === 3 ? ["@kubi"] : [])].filter((k) => own(p, k)).slice(0, Math.max(0, G.deck.length - n)); n += X.length; const F = X.filter((k) => !["ushi", "nami"].includes(k) || (!p.told.has(k) && p.told.add(k))); if (F.length) yield { t: "yobi", i, fx: F.map((k) => tag(i, k, "もう1枚めくる")) };
    while (n-- > 0 && G.deck.length) { const d = G.deck.shift(); yield { t: "draw", i, c: d }; if (first && is(p, "tengu") && G.deck.length && !grabs(G, d, i, false).length) { G.deck.push(d); yield { t: "blow", i, c: d, fx: [tag(i, "@tengu", "底へ戻す")] }; continue; } const was = p.cap.length; n += yield* drop(G, i, d, false, n); if (G.over) return; if (p.cap.length > was) { if (p.ch.has("mekuri")) { p.st.flip++; yield { t: "up", i, c: d, fx: [tag(i, "mekuri", `この局+${p.st.flip * num(p, "mekuri")}文`)] }; } } else if (p.st.nd < num(p, "nidomi") && G.deck.length > n) { p.st.nd++; n++; yield { t: "yobi", i, fx: [tag(i, "nidomi", "もう1枚めくる")] }; } if (is(p, "nue") && p.cap.slice(was).some((q) => q !== d && KIND[q] === KASU)) { yield* zap(G, i, 1, "@nue", d); if (G.over) return; } }
    let w = worth(G, i); if (w.sum > p.base) {
      yield { t: "yaku", i, w, fx: made(p, w.sum).filter(([c]) => !p.told.has(c) && p.told.add(c)).map(([c, v]) => ({ i, c, v: `+${v}文` })) }; if (o.ch.has("juso")) { yield* zap(G, 1 - i, num(o, "juso"), "juso"); if (G.over) return; w = worth(G, i); }
      const go = p.hand.length ? yield { ask: "koi", i, w } : false;
      if (go) { yield* again(G, i, w); if (G.over) return; } else return yield* agari(G, i);
    }
    G.turn = 1 - i;
  }
}
// こいこいで自分のお守りから足される倍率
export const bet = (p) => ({ abura: p.ch.has("abura") ? 3 : 0, goraiko: p.cap.some((c) => bits(c, p) & HIKARI) ? num(p, "goraiko") : 0, shichi: p.ch.has("shichi") ? Math.floor(p.cap.reduce((s, c) => s + (KIND[c] === KASU ? wt(c, p) : 0), 0) / 2) : 0 });
// こいこい。倍率を上げて続ける
function* again(G, i, w) {
  const p = G.p[i], o = G.p[1 - i], fx = [], up = (q, j, k, n) => { if (n) { lift(q, k, n); fx.push(tag(j, k, "倍率+" + n)); } }; note(p, w); p.base = w.sum; p.koi++; G.mult++; const B = bet(p);
  if (B.abura) { up(p, i, "abura", B.abura); const v = Math.min(2, p.life - 1); p.life -= v; if (v) { fx.push(tag(i, "abura", "命-" + v, 1)); sting(p, i, fx); } } up(p, i, "goraiko", B.goraiko); up(p, i, "shichi", B.shichi);
  if (p.ch.has("tsuna")) { const v = fill(p, i, 8, fx); if (v) fx.push(tag(i, "tsuna", "命+" + v)); } p.st.wave = num(p, "nami"); if (o.ch.has("sakasa")) up(o, 1 - i, "sakasa", 3); yield { t: "koi", i, fx };
  for (const [j, n, k] of [[i, p.ch.has("mie") ? w.dmg : 0, "mie"], [i, num(p, "chohatsu"), "chohatsu"], [1 - i, num(o, "ana"), "ana"]]) if (n) { yield* zap(G, j, n, k); if (G.over) return; }
}
// 上がり。痛みを届けて、局が終わる
function* agari(G, i) {
  const p = G.p[i], o = G.p[1 - i], v = worth(G, i), was = p.life, foe = o.life, { d, by, over } = reach(G, i, v.dmg), fx = by.filter(([c]) => c !== "migawari").map(([c, v, b]) => tag(1 - i, c, v, b)); v.by = made(p, v.sum); o.sore = 1;
  o.life = Math.max(0, o.life - d); save(G, 1 - i, fx); const h = num(p, "kachi"), got = h ? fill(p, i, h, fx) : 0; if (got) fx.push({ i, c: "kachi", v: "命+" + got });
  if (p.ch.has("kuse") && p.koi) { p.g.kuse = (p.g.kuse || 0) + 1; fx.push(tag(i, "kuse", `この先+${grown(p, "kuse")}文`)); } if (o.ch.has("urami") && o.life) { o.g.urami = (o.g.urami || 0) + 1; fx.push(tag(1 - i, "urami", `この先+${grown(o, "urami")}文`)); }
  if (p.ch.has("kenbun")) { const S = (p.g.kenbun ||= []), N = [...new Set(v.L.map((q) => (q.k.startsWith("tsuki") ? "tsuki" : q.k)))].filter((k) => !S.includes(k)); if (N.length) { p.g.kenbun = [...S, ...N]; fx.push(tag(i, "kenbun", `この先+${grown(p, "kenbun")}文`)); } }
  G.carry = 0; G.over = { win: i, d, w: v, over }; yield { t: "agari", i, d, w: v, fx, over, last: !p.hand.length };
  const won = G.over, after = function* (j, n, k) { if (n > 0 && p.life && o.life) { G.over = null; yield* zap(G, j, n, k); G.over ||= won; } };
  if (p.g.brew) { const n = p.g.brew; p.g.brew = 0; yield* after(i, n, "kodoku"); } if (own(o, "kagami")) yield* after(1 - i, Math.ceil((foe - o.life) * 0.3), "kagami"); if (own(o, "@hebi")) yield* after(1 - i, 3, "@hebi");
}
// 身代わり。命が尽きるところを10で残して、なくなる
function save(G, i, fx) { const p = G.p[i]; if (p.life || !p.ch.has("migawari")) return; p.life = Math.min(10, p.max); p.ch.delete("migawari"); fx.push({ i, c: "migawari", v: `命${p.life}で耐えた`, gone: 1 }); }
function* drop(G, i, c, hand, owe = 1) { // owe: このあとめくると決まっている枚数
  const A = grabs(G, c, i, hand); if (!A.length) { G.field.push(c); yield { t: "lay", i, c }; return 0; }
  let got = A[0]; if (A.length > 1) { const f = yield { ask: "pick", i, c, h: A.flat(), hand }; got = A.find((q) => q.includes(f)); } G.field = G.field.filter((f) => !got.includes(f)); return yield* take(G, i, [c, ...got], got.length === 2 ? "nekoso" : month(got[0]) === month(c) ? "" : hand && c === WILD && G.p[i].ch.has("oni") ? "oni" : "sumizome", hand, owe);
}
function* take(G, i, L, by, hand, owe) {
  const p = G.p[i], o = G.p[1 - i]; let more = 0; const left = (n) => Math.max(0, Math.min(n, G.deck.length - more - owe)); // 山札に残っている分だけ
  const pre = [], sent = L.filter((c) => mkOf(o, c)).length; p.cap.push(...L); if (by) pre.push({ i, c: by, v: by === "sumizome" ? "札効果どうし" : "どの月とも合う" });
  // 横取りと写し彫りで、その局だけの札効果が増える
  const ink = {}, put = (c, m) => { if (!mkOf(p, c)) p.tmp[c] = ink[c] = m; }; if (p.ch.has("yokodori")) for (const c of L) { const m = mkOf(o, c); if (m && !mkOf(p, c) && p.st.took < 2) { p.st.took++; put(c, m); pre.push(tag(i, "yokodori", MARK[m].s)); } }
  if (p.ch.has("utsushi")) for (const c of L) { const m = mkOf(p, c); if (m) { const R = [0, 1, 2, 3].map((k) => month(c) * 4 + k).filter((q) => !mkOf(p, q) && !p.cap.includes(q) && !o.cap.includes(q) && MARK[m].ok(q)); if (R.length) { for (const q of R) put(q, m); pre.push(tag(i, "utsushi", `${PLANT[month(c)]}の札に${MARK[m].n}`)); } } }
  yield { t: "take", i, L, fx: pre.filter((f) => f.c !== "nekoso"), ...(Object.keys(ink).length && { ink }) }; if (by === "nekoso") { yield* zap(G, i, 2, by, L[0]); if (G.over) return 0; }
  for (const c of L) { const m = mkOf(p, c); if (m === "rai") { yield* zap(G, i, pow(p), "rai", c); if (G.over) return 0; } if (m === "yakuso") yield* mend(G, i, pow(p), m, c); if (m === "yobi" && left(1)) { more++; yield { t: "yobi", i, c, fx: [{ i, m, v: "もう1枚めくる" }] }; } }
  if (hand && p.ch.has("kagari") && L.some((c) => bits(c, p) & HIKARI)) { const n = left(num(p, "kagari")); more += n; if (n) yield { t: "yobi", i, fx: [{ i, c: "kagari", v: `もう${n}枚めくる` }] }; }
  const cnt = (f) => L.filter(f).length, my = cnt((c) => mkOf(p, c)), tot = inked(p), step = (n) => Math.floor(tot / n) - Math.floor((tot - my) / n), kk = cnt((c) => bits(c, p) & KASU) > 1; if (kk && p.ch.has("ochiba")) yield* mend(G, i, num(p, "ochiba"), "ochiba", L[0]); if (step(3) && p.ch.has("gofu")) yield* mend(G, i, step(3) * num(p, "gofu"), "gofu", L[0]);
  const fx = []; if (my > 1 && p.ch.has("awase")) { p.st.pair++; fx.push(tag(i, "awase", `この局+${p.st.pair * num(p, "awase")}文`)); } if (sent && o.ch.has("miyage")) { o.st.lost += sent; fx.push(tag(1 - i, "miyage", `この局+${o.st.lost * num(o, "miyage")}文`)); } if (fx.length) yield { t: "up", i, c: L[0], fx };
  const S = [[i, "kiba", cnt((c) => ISC.includes(c)) * num(p, "kiba")], [i, "kareki", kk && p.ch.has("kareki") ? 1 : 0], [i, "sumi", step(4) * num(p, "sumi")], [1 - i, "dokuhai", L.includes(CUP) ? num(o, "dokuhai") : 0], [1 - i, "shichu", cnt((c) => KIND[c] === HIKARI) * num(o, "shichu")]];
  for (const [k, by, n] of S) if (n) { yield* zap(G, k, n, by, k === i ? L[0] : undefined); if (G.over) return 0; } return more;
}
// 命を戻す。満タンなら何も起きない
function* mend(G, i, n, k, c) { const p = G.p[i], fx = [], v = fill(p, i, n, fx); if (v) yield { t: "heal", i, n: v, c, fx: [tag(i, k, "命+" + v), ...fx] }; else if (fx.length) yield { t: "up", i, c, fx }; }
// 上がり以外の痛み。誘い水と蠱毒は局の途中の痛みだけに乗る
function* zap(G, i, n, by, c) {
  const p = G.p[i], o = G.p[1 - i], fx = [], late = ["kodoku", "kagami", "@hebi"].includes(by), hot = () => { if (late) return; if (!p.st.hurt && p.ch.has("sasoi")) fx.push(tag(i, "sasoi", "倍率+2")); p.st.hurt = 1; if (p.ch.has("kodoku")) p.g.brew = (p.g.brew || 0) + n * 2; };
  const s = soft(o, n); fx.push(tag(i, by, "相手に" + (s.over ? s.n : n)), ...s.by.map(([k, v]) => tag(1 - i, k, v))); n = s.n; hot();
  o.life = Math.max(0, o.life - n); save(G, 1 - i, fx); if (!late) sting(o, 1 - i, fx); yield { t: "zap", i, n, by, c, fx }; if (!o.life) { G.over = { win: i, d: n, zap: true }; yield { t: "slay", i }; }
}
