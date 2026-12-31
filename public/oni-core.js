// 鬼札: こいこいのルール、お守り、札効果。画面は持たない
export const PLANT = ["松", "梅", "桜", "藤", "菖蒲", "牡丹", "萩", "芒", "菊", "紅葉", "柳", "桐"];
export const KASU = 1, TAN = 2, TANE = 4, HIKARI = 8;
const T = [[8, 2, 1, 1], [4, 2, 1, 1], [8, 2, 1, 1], [4, 2, 1, 1], [4, 2, 1, 1], [4, 2, 1, 1], [4, 2, 1, 1], [8, 4, 1, 1], [4, 2, 1, 1], [4, 2, 1, 1], [8, 4, 2, 1], [8, 1, 1, 1]];
export const KIND = T.flat(), month = (c) => c >> 2;
const NAME = { 0: "松に鶴", 4: "梅に鶯", 8: "桜に幕", 12: "藤に不如帰", 16: "菖蒲に八橋", 20: "牡丹に蝶", 24: "萩に猪", 28: "芒に月", 29: "芒に雁", 32: "菊に盃", 36: "紅葉に鹿", 40: "柳に小野道風", 41: "柳に燕", 44: "桐に鳳凰" };
export const RED = [1, 5, 9], BLUE = [21, 33, 37], KUSA = [13, 17, 25], ISC = [24, 36, 20], LIGHT = [0, 8, 28, 40, 44], CUP = 32, RAIN = 40, WILD = 43;
export const nameOf = (c) => NAME[c] || PLANT[month(c)] + (KIND[c] === TAN ? (RED.includes(c) ? "に赤短" : BLUE.includes(c) ? "に青短" : "に短冊") : "のカス");
export const KN = { 1: "カス", 2: "短冊", 4: "タネ", 8: "光" };

// クラス。リーダーごとに1つ。ax はそのクラスの4つの系統。異形だけはどのクラスの専用も引ける
export const CLASS = {
  baku: { n: "博徒", t: "こいこいで伸ばす", ax: ["倍率", "攻め", "賭け", "粘り"] },
  noroi: { n: "呪い師", t: "相手の動きを罰する", ax: ["待ち伏せ", "札の呪い", "仕返し", "じわじわ"] },
  mori: { n: "守り人", t: "耐えて勝つ", ax: ["回復", "軽減", "踏んばり", "余力"] },
  meki: { n: "目利き", t: "手札と山札を操る", ax: ["のぞき", "めくり", "手札", "早上がり"] },
  hori: { n: "彫り師", t: "札効果で戦う 1局目から1枚", ax: ["彫り足し", "稼ぎ", "毒墨", "護り"] },
  igyo: { n: "異形", t: "どのクラスの専用も引ける", ax: [] },
};
// お守り。f: 系統、r: 1並 2上 3極、b: 代償、k: 専用のクラス。k の無いものは共通
export const CHARM = {
  chiri: { n: "塵塚", f: "カス", r: 2, t: "カス役が8枚で完成" },
  fuki: { n: "吹き溜まり", f: "カス", r: 1, t: "カス役6文 加点は1枚3文" },
  kareki: { n: "枯れ木の針", f: "カス", r: 1, t: "カスとカスを合わせて取るたび相手に1" },
  gomi: { n: "塵も山", f: "カス", r: 3, t: "カス役で上がれば倍率+5" },
  tanza: { n: "短冊売り", f: "短冊", r: 2, t: "タン役が4枚で完成 +2文" },
  kusa: { n: "草短", f: "短冊", r: 1, t: "藤・菖蒲・萩の短冊2枚で5文" },
  shuzumi: { n: "朱墨", f: "短冊", r: 2, t: "短冊1枚ごとに+1文" },
  obi: { n: "血染めの帯", f: "短冊", r: 3, t: "どの短冊4枚でも赤短", b: "局の始めに命-1" },
  kemono: { n: "獣道", f: "タネ", r: 2, t: "タネ役が3枚で完成" },
  kiba: { n: "牙", f: "タネ", r: 2, t: "猪・鹿・蝶を取るたび相手に3" },
  tsukai: { n: "獣使い", f: "タネ", r: 2, t: "タネ1枚ごとに+1文" },
  bake: { n: "化け比べ", f: "タネ", r: 3, t: "猪鹿蝶が2枚で完成 +3文" },
  kagari: { n: "篝火", f: "光", r: 2, t: "光を取るたび山札をもう1枚めくる" },
  kasa: { n: "蛇の目傘", f: "光", r: 1, t: "柳も光の役に数える。光の役+3文" },
  goko: { n: "後光", f: "光", r: 2, t: "光1枚ごとに+2文" },
  iwato: { n: "天岩戸", f: "光", r: 3, t: "最初の手札に光が2枚", b: "局の始めに命-1" },
  sakana: { n: "酒の肴", f: "酒", r: 1, t: "花見酒・月見酒 +5文" },
  hashigo: { n: "はしご酒", f: "酒", r: 2, t: "鶴・鳳凰・道風でも一杯 各4文" },
  joren: { n: "常連", f: "酒", r: 3, t: "最初の手札に盃", b: "上がられた時の痛み+4" },
  shuten: { n: "酒呑", f: "酒", r: 3, t: "酒の役1つにつき倍率+3" },
  shiki: { n: "四季", f: "月", r: 2, t: "同じ月4枚で「月揃い」1文" },
  nekoso: { n: "根こそぎ", f: "月", r: 1, t: "場に同じ月が2枚なら両方取って相手に2" },
  mangetsu: { n: "満月", f: "月", r: 3, t: "同じ月4枚で「月揃い」2文と倍率+1", b: "手札が1枚少ない" },
  yaku: { n: "厄除け", f: "備え", r: 1, t: "上がられた時の痛み -4" },
  onsen: { n: "湯治", f: "備え", r: 1, t: "局の始めに命+3" },

  abura: { n: "火に油", k: "baku", f: "倍率", r: 2, t: "自分のこいこいで自分の倍率+2", b: "自分のこいこいで命-2" },
  goraiko: { n: "御来光", k: "baku", f: "倍率", r: 1, t: "光を持ってこいこいすれば倍率+2" },
  mie: { n: "大見得", k: "baku", f: "攻め", r: 3, t: "こいこいのたび今の点をそのまま相手に" },
  chohatsu: { n: "挑発", k: "baku", f: "攻め", r: 1, t: "自分のこいこいで相手に5" },
  shunen: { n: "執念", k: "baku", f: "賭け", r: 1, t: "命が半分以下なら倍率+3" },
  haisui: { n: "背水", k: "baku", f: "賭け", r: 2, t: "相手より命が少なければ+6文" },
  tsuna: { n: "命綱", k: "baku", f: "粘り", r: 1, t: "こいこいで命+5 その局は上がられても痛みなし" },
  nami: { n: "波に乗る", k: "baku", f: "粘り", r: 2, t: "こいこいした後は毎番 山札をもう1枚" },

  ana: { n: "落とし穴", k: "noroi", f: "待ち伏せ", r: 1, t: "相手のこいこいで相手に3 2回目からは5" },
  sakasa: { n: "逆恨み", k: "noroi", f: "待ち伏せ", r: 1, t: "相手のこいこいで自分の倍率+3" },
  dokuhai: { n: "毒盃", k: "noroi", f: "札の呪い", r: 1, t: "相手が盃を取ったら相手に6" },
  shichu: { n: "蜘蛛の糸", k: "noroi", f: "札の呪い", r: 1, t: "相手が光を取るたび相手に2" },
  kaeri: { n: "返り討ち", k: "noroi", f: "仕返し", r: 1, t: "上がられた次の局は倍率+3" },
  kagami: { n: "呪い鏡", k: "noroi", f: "仕返し", r: 3, t: "上がられて減った命の半分を相手にも" },
  shoki: { n: "瘴気", k: "noroi", f: "じわじわ", r: 1, t: "相手が手札で取れなかった番は相手に1" },
  sasoi: { n: "誘い水", k: "noroi", f: "じわじわ", r: 2, t: "上がり以外で相手を痛めるたび倍率+1" },

  kachi: { n: "祝い酒", k: "mori", f: "回復", r: 1, t: "上がるたび命を8回復" },
  ochiba: { n: "落ち葉布団", k: "mori", f: "回復", r: 1, t: "カスとカスを合わせて取るたび命+1" },
  niou: { n: "仁王", k: "mori", f: "軽減", r: 3, t: "上がられた時の痛み半分", b: "自分の上がり-2文" },
  mino: { n: "蓑笠", k: "mori", f: "軽減", r: 1, t: "上がり以外で受ける痛み半分" },
  migawari: { n: "身代わり", k: "mori", f: "踏んばり", r: 2, t: "命が尽きる一撃を1度だけ命10で耐える" },
  oki: { n: "起き上がり", k: "mori", f: "踏んばり", r: 1, t: "上がられた次の局の始めに命+6" },
  michi: { n: "満ち潮", k: "mori", f: "余力", r: 2, t: "相手より命が多ければ+4文" },
  mukizu: { n: "無傷", k: "mori", f: "余力", r: 3, t: "命が8割以上なら倍率+3" },

  senri: { n: "千里眼", k: "meki", f: "のぞき", r: 2, t: "山札の次の1枚が見える" },
  nozoki: { n: "覗き見", k: "meki", f: "のぞき", r: 1, t: "相手の手札が丸見え" },
  ushi: { n: "丑の刻", k: "meki", f: "めくり", r: 3, t: "毎番 山札をもう1枚めくる", b: "局の始めに命-5" },
  hiroi: { n: "拾う神", k: "meki", f: "めくり", r: 1, t: "手札で取れなかった番は山札をもう1枚" },
  futokoro: { n: "懐刀", k: "meki", f: "手札", r: 2, t: "手札が1枚多い" },
  oni: { n: "鬼札", k: "meki", f: "手札", r: 2, t: "最初の手札にどの月とも合う鬼札" },
  sente: { n: "先手", k: "meki", f: "早上がり", r: 1, t: "手札を4枚以上残して上がれば+4文" },
  denko: { n: "電光石火", k: "meki", f: "早上がり", r: 3, t: "手札を4枚以上残して上がれば倍率+3" },

  kasane: { n: "重ね彫り", k: "hori", f: "彫り足し", r: 1, t: "次からもらう札効果の札が1枚多い" },
  kokuin: { n: "刻印", k: "hori", f: "彫り足し", r: 2, t: "最初の手札に札効果の札が1枚" },
  naire: { n: "名入れ", k: "hori", f: "稼ぎ", r: 1, t: "取った札効果の札1枚ごとに+1文" },
  soshin: { n: "総身彫り", k: "hori", f: "稼ぎ", r: 3, t: "札効果の札を3枚取って上がれば倍率+3" },
  sumi: { n: "墨の毒", k: "hori", f: "毒墨", r: 1, t: "札効果の札を取るたび相手に1" },
  yokodori: { n: "横取り", k: "hori", f: "毒墨", r: 2, t: "相手の札効果の札を取るたび相手に2" },
  gofu: { n: "護符", k: "hori", f: "護り", r: 1, t: "札効果の札を取るたび命+1" },
  kyomon: { n: "経文", k: "hori", f: "護り", r: 2, t: "札効果の札を2枚取れば上がられた痛み半分" },
};
export const COMMON = ["カス", "短冊", "タネ", "光", "酒", "月", "備え"], FAM = [...COMMON, ...Object.values(CLASS).flatMap((q) => q.ax)]; // 共通の系統と全部の系統
// リーダーの持ち味。1人に1つだけの小さな違い。印は "@oni" のように書く。k はクラス
export const TRAIT = {
  oni: { k: "baku", n: "羅刹", t: "上がるたび+1文" },
  kitsune: { k: "baku", n: "玉藻", t: "引き直しがいつも2回" },
  mukuro: { k: "mori", n: "骸", t: "上がられた時の痛み-1" },
  kumo: { k: "noroi", n: "絡新婦", t: "局の始めに相手に2" },
  tengu: { k: "meki", n: "鞍馬", t: "最初の番に合わなかった山札を底へ戻す" },
  tanu: { k: "mori", n: "隠神", t: "場にない月の札を出すたび命+1" },
  hebi: { k: "noroi", n: "清姫", t: "上がられるたび相手に3" },
  kaji: { k: "hori", n: "だたら", t: "雷・薬・金箔の数字+1" },
  moku: { k: "meki", n: "百目", t: "お守りを4つから選べる" },
  kapa: { k: "mori", n: "河童", t: "局の始めに命+1" },
  biwa: { k: "hori", n: "芳一", t: "上がり以外で受ける痛み-1" },
  kubi: { k: "meki", n: "ろくろ首", t: "手札4枚の番は山札をもう1枚" },
  nue: { k: "igyo", n: "鵺", t: "山札で場のカス札を取るたび相手に1" },
};
export const classOf = (id) => TRAIT[id.split(":")[0]]?.k || "";
export const is = (p, id) => p.id === id || p.id.startsWith(id + ":");
// 名前と説明。id は持ち主のリーダー。だたらだけ札効果の数字が1つ大きい
const POW = ["rai", "yakuso", "haku"], pow = (p) => (is(p, "kaji") ? 4 : 3);
export const def = (k, id = "") => { if (k[0] === "@") return TRAIT[k.slice(1)]; if (CHARM[k]) return CHARM[k]; const M = MARK[k]; return POW.includes(k) && is({ id }, "kaji") ? { ...M, s: M.s.replace("3", "4"), t: M.t.replace("3", "4") } : M; };
const own = (p, k) => (k[0] === "@" ? is(p, k.slice(1)) : p.ch.has(k)), tag = (i, k, v, b) => ({ i, [k[0] === "@" ? "l" : CHARM[k] ? "c" : "m"]: k, v, ...(b && { b: 1 }) });
// 山札の一番上が見えるか
export const sees = (G, i) => G.deck.length > 0 && G.p[i].ch.has("senri");
// 札効果。札につく印で、つけた人だけに効く。w: いつ効くか、s: 札の帯に出す短い字、t: 説明
export const MARK = {
  haku: { n: "金箔", r: 1, w: "上がり", s: "+3文", t: "取って上がれば+3文", ok: () => true, k: 2 },
  nijo: { n: "二重", r: 1, w: "数え方", s: "2枚分", t: "1枚で2枚ぶん", ok: (c) => KIND[c] !== HIKARI, k: 3 },
  rai: { n: "雷", r: 1, w: "取った時", s: "相手に3", t: "取るたび相手に3", ok: () => true, k: 2 },
  yakuso: { n: "薬", r: 1, w: "取った時", s: "命+3", t: "取るたび命+3", ok: () => true, k: 2 },
  musubi: { n: "結び", r: 1, w: "数え方", s: "短冊にも", t: "短冊1枚にも数える", ok: (c) => KIND[c] === KASU || KIND[c] === TANE, k: 3 },
  kage: { n: "獣の影", r: 1, w: "数え方", s: "タネにも", t: "タネ1枚にも数える", ok: (c) => KIND[c] === KASU || KIND[c] === TAN, k: 3 },
  yobi: { n: "呼び水", r: 2, w: "取った時", s: "もう1枚", t: "取るたび山札をもう1枚めくる", ok: () => true, k: 2 },
  bai: { n: "倍札", r: 2, w: "上がり", s: "倍率+1", t: "取って上がれば倍率+1", ok: (c) => KIND[c] !== KASU, k: 1 },
  hikari: { n: "螺鈿", r: 2, w: "数え方", s: "光にも", t: "光1枚にも数える", ok: (c) => KIND[c] === TANE || KIND[c] === TAN, k: 1 },
};
const PLUS = { musubi: TAN, kage: TANE, hikari: HIKARI };
export const bits = (c, p) => KIND[c] | (PLUS[p.mk[c]] || 0), wt = (c, p) => (p.mk[c] === "nijo" ? 2 : 1);

export const SAKE = { 0: "鶴見酒", 8: "花見酒", 28: "月見酒", 40: "雨見酒", 44: "鳳見酒" };
// いまの持ち札でできている役
export function yaku(p) {
  const L = [], cap = p.cap, ch = p.ch; let nk = 0, nt = 0, nn = 0, nl = 0, dry = 0, rain = 0; const has = new Set(cap);
  for (const c of cap) { const b = bits(c, p), w = wt(c, p); if (b & KASU) nk += w; if (b & TAN) nt += w; if (b & TANE) nn += w; if (b & HIKARI) { nl++; if (c === RAIN) rain = 1; else dry++; } }
  const add = (k, n, pts, ids) => L.push({ k, n, pts, ids }), hs = (ids) => ids.every((c) => has.has(c)), of = (b) => cap.filter((c) => bits(c, p) & b);
  const um = ch.has("kasa"), u = um ? 3 : 0; if (um) { dry = nl; rain = 0; }
  if (dry + rain >= 5) add("goko", "五光", 15 + u, of(8)); else if (dry >= 4) add("shiko", "四光", 10 + u, of(8)); else if (dry === 3 && rain) add("ame", "雨四光", 8 + u, of(8)); else if (dry === 3) add("sanko", "三光", 6 + u, of(8));
  if (has.has(CUP)) for (const c of LIGHT) if (has.has(c) && (c === 8 || c === 28 || ch.has("hashigo"))) add("sake" + c, SAKE[c], (c === 8 || c === 28 ? 5 : 4) + (ch.has("sakana") ? 5 : 0), [c, CUP]);
  if (hs(RED)) add("aka", "赤短", 6, RED); else if (ch.has("obi") && nt >= 4) add("aka", "赤短", 6, of(2));
  if (hs(BLUE)) add("ao", "青短", 6, BLUE); const ks = KUSA.filter((c) => has.has(c)); if (ch.has("kusa") && ks.length > 1) add("kusa", "草短", 5, ks);
  const isc = ISC.filter((c) => has.has(c)); if (isc.length >= (ch.has("bake") ? 2 : 3)) add("isc", "猪鹿蝶", ch.has("bake") ? 9 : 6, isc);
  if (ch.has("shiki") || ch.has("mangetsu")) for (let m = 0; m < 12; m++) if (has.has(m * 4) && has.has(m * 4 + 1) && has.has(m * 4 + 2) && has.has(m * 4 + 3)) add("tsuki" + m, PLANT[m] + "揃い", ch.has("mangetsu") ? 2 : 1, [0, 1, 2, 3].map((i) => m * 4 + i));
  const a = ch.has("kemono") ? 3 : 5, b = ch.has("tanza") ? 4 : 5, c = ch.has("chiri") ? 8 : 10;
  if (nn >= a) add("tane", "タネ", nn - a + 1, of(4)); if (nt >= b) add("tan", "タン", nt - b + (ch.has("tanza") ? 3 : 1), of(2)); if (nk >= c) add("kasu", "カス", ch.has("fuki") ? 6 + (nk - c) * 3 : 1 + nk - c, of(1));
  let sum = 0; for (const y of L) sum += y.pts; return { L, sum, nk, nt, nn, nl };
}
// 取った札のうち、自分の札効果が付いた枚数
export const inked = (p) => p.cap.filter((c) => p.mk[c]).length;
// 上がりの計算。文の合計 × 倍率
export function worth(G, i) {
  const p = G.p[i], y = yaku(p), ch = p.ch, plus = [], xs = [["こいこい", G.mult]]; let pts = y.sum; if (!pts) return { ...y, pts: 0, mul: G.mult + p.x, dmg: 0, plus, xs };
  const add = (k, v) => { if (v) { plus.push([def(k).n, v, k]); pts += v; } }, x = (k, v) => { if (v) xs.push([def(k).n, v, k]); }; let hk = 0, bx = 0; for (const c of p.cap) { if (p.mk[c] === "haku") hk++; if (p.mk[c] === "bai") bx++; }
  if (ch.has("shuzumi")) add("shuzumi", y.nt); if (ch.has("tsukai")) add("tsukai", y.nn); if (ch.has("goko")) add("goko", y.nl * 2); add("haku", hk * pow(p)); if (ch.has("haisui") && p.life < G.p[1 - i].life) add("haisui", 6); if (ch.has("michi") && p.life > G.p[1 - i].life) add("michi", 4); if (ch.has("naire")) add("naire", inked(p)); if (ch.has("sente") && p.hand.length >= 4) add("sente", 4); if (is(p, "oni")) add("@oni", 1); if (ch.has("niou")) add("niou", -Math.min(2, pts - 1));
  for (const k in p.by) x(k, p.by[k]); if (ch.has("gomi") && y.L.some((q) => q.k === "kasu")) x("gomi", 5); if (ch.has("shuten")) x("shuten", y.L.filter((q) => q.k.startsWith("sake")).length * 3); if (ch.has("mangetsu")) x("mangetsu", y.L.filter((q) => q.k.startsWith("tsuki")).length); if (ch.has("shunen") && p.life * 2 <= p.max) x("shunen", 3); if (ch.has("mukizu") && p.life * 10 >= p.max * 8) x("mukizu", 3); if (ch.has("denko") && p.hand.length >= 4) x("denko", 3); if (ch.has("soshin") && inked(p) >= 3) x("soshin", 3); x("bai", bx);
  const mul = xs.reduce((s, q) => s + q[1], 0); return { ...y, pts, mul, dmg: pts * mul, plus, xs };
}
// 役までの道のり。have/miss は札の番号、left はあと何枚、dead は相手に取られて無理なもの
export function road(G, i) {
  const p = G.p[i], o = G.p[1 - i], has = new Set(p.cap), lost = new Set(o.cap), ch = p.ch, y = yaku(p), done = new Map(y.L.map((q) => [q.k, q.pts])), R = [];
  const set = (k, n, pts, ids, need = ids.length) => { const have = ids.filter((c) => has.has(c)), open = ids.filter((c) => !has.has(c) && !lost.has(c)); R.push({ k, n, pts, ids, have, miss: ids.filter((c) => !has.has(c)), gone: ids.filter((c) => lost.has(c)), left: Math.max(0, need - have.length), dead: have.length + open.length < need, done: done.has(k), need }); };
  const cnt = (k, n, pts, b, need, have) => { const L = p.cap.filter((c) => bits(c, p) & b); let open = 0; for (let c = 0; c < 48; c++) if (!has.has(c) && !lost.has(c) && bits(c, p) & b) open += wt(c, p); R.push({ k, n, pts, kind: b, have: L, miss: [], gone: [], left: Math.max(0, need - have), dead: have + open < need, done: done.has(k), need, count: have }); };
  const u = ch.has("kasa") ? 3 : 0, sk = ch.has("sakana") ? 5 : 0, dry = ch.has("kasa") ? LIGHT : [0, 8, 28, 44], xl = p.cap.filter((c) => KIND[c] !== 8 && bits(c, p) & 8);
  const lit = (k, n, pts, pool, need) => { const have = [...pool.filter((c) => has.has(c)), ...xl], open = pool.filter((c) => !has.has(c) && !lost.has(c)); R.push({ k, n, pts, ids: [...pool, ...xl], have, miss: pool.filter((c) => !has.has(c)), gone: pool.filter((c) => lost.has(c)), left: Math.max(0, need - have.length), dead: have.length + open.length < need, done: done.has(k), need }); };
  lit("goko", "五光", 15 + u, LIGHT, 5); lit("shiko", "四光", 10 + u, dry, 4); if (!u) { const q = { k: "ame", n: "雨四光", pts: 8, ids: [40, 0, 8, 28, 44], have: [...LIGHT.filter((c) => has.has(c)), ...xl], miss: [], gone: LIGHT.filter((c) => lost.has(c)), need: 4 }, d = q.have.filter((c) => c !== RAIN).length; q.ids = [...q.ids, ...xl]; q.miss = q.ids.filter((c) => !has.has(c)); q.left = Math.max(0, 3 - d) + (has.has(RAIN) ? 0 : 1); q.dead = lost.has(RAIN) || q.gone.length > 1; q.done = done.has("ame"); R.push(q); }
  lit("sanko", "三光", 6 + u, dry, 3);
  set("sake8", "花見酒", 5 + sk, [8, CUP]); set("sake28", "月見酒", 5 + sk, [28, CUP]); if (ch.has("hashigo")) for (const c of [0, 40, 44]) set("sake" + c, SAKE[c], 4 + sk, [c, CUP]);
  if (ch.has("obi") && (RED.some((c) => lost.has(c)) || 4 - y.nt <= RED.filter((c) => !has.has(c)).length)) cnt("aka", "赤短", 6, TAN, 4, y.nt); else set("aka", "赤短", 6, RED); set("ao", "青短", 6, BLUE); if (ch.has("kusa")) set("kusa", "草短", 5, KUSA, 2);
  set("isc", "猪鹿蝶", ch.has("bake") ? 9 : 6, ISC, ch.has("bake") ? 2 : 3); if (ch.has("shiki") || ch.has("mangetsu")) for (let m = 0; m < 12; m++) set("tsuki" + m, PLANT[m] + "揃い", ch.has("mangetsu") ? 2 : 1, [0, 1, 2, 3].map((q) => m * 4 + q));
  cnt("tane", "タネ", 1, TANE, ch.has("kemono") ? 3 : 5, y.nn); cnt("tan", "タン", ch.has("tanza") ? 3 : 1, TAN, ch.has("tanza") ? 4 : 5, y.nt); cnt("kasu", "カス", ch.has("fuki") ? 6 : 1, KASU, ch.has("chiri") ? 8 : 10, y.nk); return R;
}

// 1局。yield で「見せる出来事」か「きく」を渡す。きくときは {ask, i, ...} で、答えが返る
// fx: その出来事で効いたお守り(c)と札効果(m)。i は持ち主、v は起きたこと、me は持ち主にだけ見せるもの、b は代償。リーダーの持ち味は l
export const player = (id, life, ch = [], mk = {}) => ({ id, life, max: life, ch: new Set(ch), mk, hand: [], cap: [], x: 0, by: {}, koi: 0, base: 0, sore: 0 });
// 倍率を足す。by に、どのお守りの分かを残す
const lift = (p, k, n) => { p.x += n; p.by[k] = (p.by[k] || 0) + n; };
export function shuffle(a, r) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
export function setup(G, r) {
  for (const p of G.p) { p.cap = []; p.x = 0; p.by = {}; if (p.sore && p.ch.has("kaeri")) lift(p, "kaeri", 3); p.up = p.sore && p.ch.has("oki"); p.sore = 0; p.koi = 0; p.base = 0; p.told = new Set(); } G.mult = 1 + (G.carry || 0); G.over = null;
  for (;;) {
    const d = shuffle(Array.from({ length: 48 }, (_, i) => i), r); if (G.fix) { d.length = 0; d.push(...G.fix); }
    const pull = (f) => { const k = d.findIndex(f); return k < 0 ? [] : d.splice(k, 1); };
    // 約束の札を先に2人とも抜いてから配る。1枚しかない札を2人とも約束されていたら、どちらに行くかは毎回半々
    const h = [[], []], both = (k) => [0, 1].filter((i) => G.p[i].ch.has(k)); for (const p of G.p) p.lack = ""; for (const i of both("iwato")) h[i].push(...pull((c) => KIND[c] === 8), ...pull((c) => KIND[c] === 8));
    for (const [k, card] of [["joren", CUP], ["oni", WILD]]) { const w = both(k); if (!w.length) continue; const i = w.length > 1 && r() < 0.5 ? 1 : w[0]; h[i].push(...pull((c) => c === card)); if (w.length > 1) G.p[1 - i].lack += k + " "; }
    for (const i of both("kokuin")) h[i].push(...pull((c) => G.p[i].mk[c]));
    G.p.forEach((p, i) => { while (h[i].length < 8 + (p.ch.has("futokoro") ? 1 : 0) - (p.ch.has("mangetsu") ? 1 : 0)) h[i].push(d.shift()); p.hand = h[i].sort((a, b) => a - b); });
    G.field = d.splice(0, 8); G.deck = d; const m = Array(12).fill(0); for (const c of G.field) m[month(c)]++; if (G.fix || m.every((v) => v < 4)) break;
  }
}
// 局の始めに増減する命。減る分が先
function dawn(G) {
  const fx = [], move = (p, n) => { const v = Math.min(p.max, Math.max(1, p.life + n)) - p.life; p.life += v; return v; };
  G.p.forEach((p, i) => { if (is(p, "kumo") && move(G.p[1 - i], -2)) fx.push(tag(i, "@kumo", "相手に2")); });
  G.p.forEach((p, i) => { for (const [k, n] of [["obi", -1], ["ushi", -5], ["iwato", -1], ["onsen", 3], ["oki", 6], ["@kapa", 1]]) if (own(p, k) && (k !== "oki" || p.up)) { const v = move(p, n); if (v) fx.push(tag(i, k, "命" + (v > 0 ? "+" : "") + v, n < 0)); } if (p.by.kaeri) fx.push(tag(i, "kaeri", "倍率+3")); }); return fx;
}
const START = { futokoro: ["手札+1枚"], mangetsu: ["手札-1枚", 0, 1], iwato: ["光が2枚きた", 1], joren: ["盃がきた", 1], oni: ["鬼札がきた", 1], kokuin: ["札効果の札がきた", 1] };
// 役を作るのに効いたお守り。外してみて点が下がるもの
const MAKE = ["chiri", "fuki", "tanza", "kusa", "obi", "kemono", "bake", "kasa", "sakana", "hashigo", "shiki", "mangetsu"];
// 相手のお守りの説明は、読む側から見た言い方にする
export const facing = (s, foe) => (foe ? s.replace(/相手|自分/g, (q) => (q === "相手" ? "自分" : "相手")) : s);
function made(p, sum) { const out = []; for (const c of MAKE) if (p.ch.has(c)) { p.ch.delete(c); const d = sum - yaku(p).sum; p.ch.add(c); if (d > 0) out.push([c, d]); } return out; }
export const hits = (G, c, i, hand) => (hand && c === WILD && G.p[i].ch.has("oni") ? [...G.field] : G.field.filter((f) => month(f) === month(c)));
// 手札や山札の1枚で取れる組。選べる時は2つ以上
export function grabs(G, c, i, hand) { const h = hits(G, c, i, hand), m = h.filter((f) => month(f) === month(c)); return m.length === 3 || (m.length === 2 && G.p[i].ch.has("nekoso")) ? [m, ...h.filter((f) => !m.includes(f)).map((f) => [f])] : h.map((f) => [f]); }
// 上がりの痛みが相手にどう届くか。by は痛みを変えた相手のお守りと持ち味
export function reach(G, i, d) { const o = G.p[1 - i], by = []; if (o.koi && o.ch.has("tsuna")) { by.push(["tsuna", "痛みなし"]); d = 0; } else if (d) { const set = (k, q, b) => { if (q !== d) by.push([k, "痛み" + (q > d ? "+" : "") + (q - d), b]); d = q; }, less = (n) => Math.min(d, Math.max(1, d - n)); if (o.ch.has("joren")) set("joren", d + 4, 1); if (o.ch.has("niou")) set("niou", Math.ceil(d / 2)); if (o.ch.has("kyomon") && inked(o) > 1) set("kyomon", Math.ceil(d / 2)); if (o.ch.has("yaku")) set("yaku", less(4)); if (is(o, "mukuro")) set("@mukuro", less(1)); } let life = Math.max(0, o.life - d); if (!life && o.ch.has("migawari")) { life = Math.min(10, o.max); by.push(["migawari", `命${life}で耐える`]); } return { d, by, life }; }
export function* deal(G, r) {
  setup(G, r); yield { t: "deal", fx: [0, 1].flatMap((i) => Object.keys(START).filter((c) => G.p[i].ch.has(c) && (c !== "kokuin" || G.p[i].hand.some((q) => G.p[i].mk[q]))).map((c) => ({ i, c, v: G.p[i].lack.includes(c) ? "取り合いで負けた" : START[c][0], me: START[c][1], ...(START[c][2] && { b: 1 }) }))).concat(dawn(G)) };
  while (true) {
    const i = G.turn, p = G.p[i], o = G.p[1 - i]; if (!p.hand.length) { if (!o.hand.length) { G.over = { win: -1 }; G.carry = (G.carry || 0) + 1; yield { t: "nagare" }; return; } G.turn = 1 - i; continue; }
    yield { t: "turn", i }; const first = !p.told.has("turn"); p.told.add("turn"); const c = yield { ask: "play", i }; p.hand.splice(p.hand.indexOf(c), 1); yield { t: "play", i, c };
    const had = p.cap.length; let n = 1 + (yield* drop(G, i, c, true)); if (G.over) return; const got = p.cap.length > had; if (!got && is(p, "tanu") && p.life < p.max) { p.life++; yield { t: "heal", i, n: 1, c, fx: [tag(i, "@tanu", "命+1")] }; }
    if (!got && o.ch.has("shoki")) { yield* zap(G, 1 - i, 1, "shoki"); if (G.over) return; }
    const X = ["ushi", ...(p.koi ? ["nami"] : []), ...(got ? [] : ["hiroi"]), ...(p.hand.length === 3 ? ["@kubi"] : [])].filter((k) => own(p, k)).slice(0, Math.max(0, G.deck.length - n)); n += X.length; const F = X.filter((k) => !["ushi", "nami"].includes(k) || (!p.told.has(k) && p.told.add(k))); if (F.length) yield { t: "yobi", i, fx: F.map((k) => tag(i, k, "もう1枚めくる")) };
    while (n-- > 0 && G.deck.length) { const d = G.deck.shift(); yield { t: "draw", i, c: d }; if (first && is(p, "tengu") && G.deck.length && !grabs(G, d, i, false).length) { G.deck.push(d); yield { t: "blow", i, c: d, fx: [tag(i, "@tengu", "底へ戻す")] }; continue; } const was = p.cap.length; n += yield* drop(G, i, d, false); if (G.over) return; if (is(p, "nue") && p.cap.slice(was).some((q) => q !== d && KIND[q] === KASU)) { yield* zap(G, i, 1, "@nue", d); if (G.over) return; } }
    const w = worth(G, i); if (w.sum > p.base) {
      yield { t: "yaku", i, w, fx: made(p, w.sum).filter(([c]) => !p.told.has(c) && p.told.add(c)).map(([c, v]) => ({ i, c, v: `+${v}文` })) }; const go = p.hand.length ? yield { ask: "koi", i, w } : false;
      if (go) {
        const fx = []; p.base = w.sum; p.koi++; G.mult++; if (p.ch.has("abura")) { lift(p, "abura", 2); fx.push(tag(i, "abura", "倍率+2")); const v = Math.min(2, p.life - 1); p.life -= v; if (v) fx.push(tag(i, "abura", "命-" + v, 1)); } if (p.ch.has("goraiko") && p.cap.some((c) => bits(c, p) & HIKARI)) { lift(p, "goraiko", 2); fx.push(tag(i, "goraiko", "倍率+2")); } if (p.ch.has("tsuna") && p.life < p.max) { const v = Math.min(5, p.max - p.life); p.life += v; fx.push(tag(i, "tsuna", "命+" + v)); } if (o.ch.has("sakasa")) { lift(o, "sakasa", 3); fx.push(tag(1 - i, "sakasa", "倍率+3")); } yield { t: "koi", i, fx };
        if (p.ch.has("mie")) { yield* zap(G, i, w.dmg, "mie"); if (G.over) return; } if (p.ch.has("chohatsu")) { yield* zap(G, i, 5, "chohatsu"); if (G.over) return; } if (o.ch.has("ana")) { yield* zap(G, 1 - i, p.koi > 1 ? 5 : 3, "ana"); if (G.over) return; }
      } else {
        const v = worth(G, i), was = p.life, foe = o.life, { d, by } = reach(G, i, v.dmg), fx = by.filter(([c]) => c !== "migawari").map(([c, v, b]) => tag(1 - i, c, v, b)); v.by = made(p, v.sum); o.sore = 1;
        o.life = Math.max(0, o.life - d); save(G, 1 - i, fx); if (p.ch.has("kachi")) p.life = Math.min(p.max, p.life + 8); if (p.life > was) fx.push({ i, c: "kachi", v: "命+" + (p.life - was) }); G.carry = 0; G.over = { win: i, d, w: v }; yield { t: "agari", i, d, w: v, fx, last: !p.hand.length };
        const won = G.over; for (const [k, n] of [["kagami", Math.ceil((foe - o.life) / 2)], ["@hebi", 3]]) if (n > 0 && own(o, k) && o.life && p.life) { G.over = null; yield* zap(G, 1 - i, n, k); G.over ||= won; } return;
      }
    }
    G.turn = 1 - i;
  }
}
// 身代わり。命が尽きるところを10で残して、なくなる
function save(G, i, fx) { const p = G.p[i]; if (p.life || !p.ch.has("migawari")) return; p.life = Math.min(10, p.max); p.ch.delete("migawari"); fx.push({ i, c: "migawari", v: `命${p.life}で耐えた`, gone: 1 }); }
function* drop(G, i, c, hand) {
  const A = grabs(G, c, i, hand); if (!A.length) { G.field.push(c); yield { t: "lay", i, c }; return 0; }
  let got = A[0]; if (A.length > 1) { const f = yield { ask: "pick", i, c, h: A.flat(), hand }; got = A.find((q) => q.includes(f)); } G.field = G.field.filter((f) => !got.includes(f)); return yield* take(G, i, [c, ...got], got.length === 2 ? "nekoso" : month(got[0]) !== month(c) ? "oni" : "");
}
function* take(G, i, L, by) {
  const p = G.p[i], o = G.p[1 - i]; let more = 0; p.cap.push(...L); yield { t: "take", i, L, fx: by === "oni" ? [{ i, c: by, v: "どの月とも合う" }] : [] }; if (by === "nekoso") { yield* zap(G, i, 2, by, L[0]); if (G.over) return 0; }
  for (const c of L) { const m = p.mk[c]; if (m === "rai") { yield* zap(G, i, pow(p), "rai", c); if (G.over) return 0; } if (m === "yakuso") yield* mend(G, i, pow(p), m, c); if (m === "yobi") { more++; yield { t: "yobi", i, c, fx: [{ i, m, v: "もう1枚めくる" }] }; } }
  if (p.ch.has("kagari") && L.some((c) => bits(c, p) & HIKARI)) { more++; yield { t: "yobi", i, fx: [{ i, c: "kagari", v: "もう1枚めくる" }] }; }
  const cnt = (f) => L.filter(f).length, my = cnt((c) => p.mk[c]), kk = cnt((c) => bits(c, p) & KASU) > 1; if (kk && p.ch.has("ochiba")) yield* mend(G, i, 1, "ochiba", L[0]); if (my && p.ch.has("gofu")) yield* mend(G, i, my, "gofu", L[0]);
  const S = [[i, "kiba", cnt((c) => ISC.includes(c)) * 3], [i, "kareki", kk ? 1 : 0], [i, "sumi", my], [i, "yokodori", cnt((c) => o.mk[c]) * 2], [1 - i, "dokuhai", L.includes(CUP) ? 6 : 0], [1 - i, "shichu", cnt((c) => KIND[c] === HIKARI) * 2]];
  for (const [k, by, n] of S) if (n && G.p[k].ch.has(by)) { yield* zap(G, k, n, by, k === i ? L[0] : undefined); if (G.over) return 0; } return more;
}
// 命を戻す。満タンなら何も起きない
function* mend(G, i, n, k, c) { const p = G.p[i]; n = Math.min(n, p.max - p.life); if (n > 0) { p.life += n; yield { t: "heal", i, n, c, fx: [tag(i, k, "命+" + n)] }; } }
// 上がり以外の痛み。誘い水は局の途中の痛みだけに乗る
function* zap(G, i, n, by, c) {
  const p = G.p[i], o = G.p[1 - i], fx = [tag(i, by, "相手に" + n)], cut = (k, q) => { if (q < n) fx.push(tag(1 - i, k, "痛み-" + (n - q))); n = Math.min(n, q); }; if (is(o, "biwa")) cut("@biwa", Math.max(1, n - 1)); if (o.ch.has("mino")) cut("mino", Math.ceil(n / 2));
  if (p.ch.has("sasoi") && !["kagami", "@hebi"].includes(by)) { lift(p, "sasoi", 1); fx.push(tag(i, "sasoi", "倍率+1")); }
  o.life = Math.max(0, o.life - n); save(G, 1 - i, fx); yield { t: "zap", i, n, by, c, fx }; if (!o.life) { G.over = { win: i, d: n, zap: true }; yield { t: "slay", i }; }
}
