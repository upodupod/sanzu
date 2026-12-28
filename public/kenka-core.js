// 喧嘩札: リーダーどうしが、攻めと守りの札を同時に撃ち合う。サーバー・画面・CPU・テストで同じものを使う
// 撃った攻撃は相手の頭の上にたまり、次の番のおわりに当たる。それまでに盾で受ければいい
export const KI = 3, HAND = 5, GOAL = 3, ULT = 9, MOON = 7;
// 技の働き。a:攻撃 g:盾 d:札を引く k:気 i:怒り p:毒 b:命を払う h:命をもどす ac:使った枚数ぶんの攻撃 as:盾の数の攻撃 ap:毒の数の攻撃 gx:盾を倍 ix:怒りを倍 px:毒を倍
// hv:来る攻撃を半分 no:来る攻撃を無効 tw:次の札が2回 fr:手札が0気 ret:受けきれば攻撃 st:相手の札をへらす pw:構え x:使い切り
// w:風(ためておける) wr:風を全部放つ攻撃(風+数) wv:風を全部放つ攻撃(風の2倍) wg:風+数の盾(風は残る) wx:風を倍 bl:相手の盾と、自分の毒を半分に cl:自分の毒をへらす
// 決闘ごとの体力の伸び。LEADER の hp[1] に掛ける。札が育つ3戦目から大きく伸ばす
const GROW = [0, 1.3, 4.2, 6.6, 8.4, 9.5];
export const LEADER = {
  oni: { name: "羅刹", en: "RASETSU", bars: [5, 2, 3], hp: [55, 19], kana: "らせつ", col: "#ff2e2e", way: "怒り", line: "殴られて燃える鬼", trait: "傷を受けるたび怒り+1", yell: ["その程度か?", "もっと殴れ!", "ぬるいわ!", "次で潰す"], ult: { name: "阿修羅連撃", ops: "a4x5" }, start: ["otake", "otake", "rensen"] },
  kitsune: { name: "玉藻", en: "TAMAMO", bars: [3, 2, 5], hp: [60, 21], kana: "たまも", col: "#ff9a1f", way: "手数", line: "札を連ねて焼き払う", trait: "毎番3枚目の札が2回発動", yell: ["遅い遅い!", "燃えちゃえ", "まだやるの?", "化かしてあげる"], ult: { name: "九尾の狐火", ops: "d2 a9 cl3" }, start: ["kitsunebi", "kitsunebi", "obarai"] },
  mukuro: { name: "骸", en: "MUKURO", bars: [3, 5, 2], hp: [51, 27], kana: "むくろ", col: "#7fd6ff", way: "盾", line: "固めた盾で殴り倒す", trait: "盾が次の番も残る", yell: ["効かぬ", "墓は用意した", "骨身にしみたか", "ここは通さん"], ult: { name: "がしゃどくろ", ops: "g10 as" }, start: ["honetate", "honetate", "tateuchi"] },
  kumo: { name: "絡新婦", en: "JOROGUMO", bars: [2, 4, 3], hp: [60, 31], kana: "じょろうぐも", col: "#b7ff3c", way: "毒", line: "消えない毒でじわじわ殺す", trait: "与えた毒が弱まらない", yell: ["もう手遅れよ", "おいしそう", "逃げられないわ", "顔色が悪いね"], ult: { name: "奈落の巣", ops: "p5 hv" }, start: ["dokuga", "dokuga", "ito"] },
  tengu: { name: "鞍馬", en: "KURAMA", bars: [5, 3, 1], hp: [57, 24], kana: "くらま", col: "#19e0a8", way: "風", line: "ためた風を嵐に変える", trait: "ためた風が毎番1.5倍", yell: ["まだ、そよ風だ", "吹き飛べ!", "羽より軽いな", "嵐が来るぞ"], ult: { name: "天狗颪", ops: "wr12" }, start: ["hane", "hane", "kamaitachi"] },
};
const T = `kiru|斬る|-||1|a6
mamoru|守る|-||1|g6
niren|二連|-|n|1|a3x2 d1
iai|居合|-|n|0|a5
daijo|大上段|-|n|2|a16
uke|受け流し|-|n|1|g7 d1
teppeki|鉄壁|-|n|2|g16
iki|深く吸う|-|n|0|d2 x
ateme|当て身|-|n|1|a7 g7
hari|毒針|-|n|0|p2
katsu|一喝|-|n|1|i3
chiya|血の刃|-|n|0|b3 a10
tsuba|つばぜり|-|n|1|g7 ret8
ashi|足払い|-|n|1|a8 st1
midare|乱れ突き|-|r|2|a3x6
kiai|気合い|-|r|0|k1 d1 x
soude|総攻め|-|r|1|ac3
kaesu|倍返し|-|r|1|hv ret8
kyuketsu|吸血|-|r|2|a13 h8
hayate|疾風|-|r|1|d3 g3
kamae|不動の構え|-|r|1|pwg5
tsurugi|天叢雲|-|g|2|a38
tokidome|時止め|-|g|1|no d2 x
donten|曇天返し|-|g|1|tw d2
otake|雄叫び|oni|s|1|i1 g6
rensen|連撃|oni|s|1|a3x2 g2
kanabo|金棒|oni|n|2|a10x2
fumi|踏み鳴らす|oni|n|1|g9 i1
matsuri|血祭り|oni|n|0|b3 i2
renda|連打|oni|n|1|a2x5
zutsuki|頭突き|oni|n|1|b2 a13
hyaku|百裂|oni|r|2|a1x10
kurui|狂い咲き|oni|r|1|ix i1
kaeri|返り血|oni|r|1|a4x2 h4
gyakujo|逆上|oni|r|0|b5 k2 x
ikariha|怒りの構え|oni|r|1|pwi1
ashura|阿修羅|oni|g|3|a8x7
kishin|鬼神化|oni|g|2|i4 pwi1
kitsunebi|狐火|kitsune|s|0|a5
obarai|尾払い|kitsune|s|1|a6 d1
bakasu|化かす|kitsune|n|1|g9 d1
haneru|跳ねる|kitsune|n|0|g6
enrin|炎の輪|kitsune|n|1|a13
hitotsu|ひと舞い|kitsune|n|0|d1 g2
hibana|火花|kitsune|n|0|a1x4
kurenai|九連火|kitsune|r|1|ac3
kage|影分身|kitsune|r|0|tw
yoki|妖気|kitsune|r|0|k1 d1 x
mai|三の舞|kitsune|r|1|d3 g4
shippu|尾の構え|kitsune|r|1|pwd1
yomeiri|狐の嫁入り|kitsune|g|1|fr d1 x
kyubi|九尾開放|kitsune|g|3|a3x7
honetate|骨盾|mukuro|s|1|g6 a3
tateuchi|盾打ち|mukuro|s|1|as
toge|骨の棘|mukuro|n|1|g6 a6
tachi|立ち直る|mukuro|n|1|g7 h5
yoroi|骨鎧|mukuro|n|2|g17
oshi|押し返す|mukuro|n|1|g7 ret9
haka|墓石|mukuro|n|0|g4
baizo|盾がさね|mukuro|r|1|gx
shiro|骨の城|mukuro|r|2|g9 pwg5
harinezu|棘の構え|mukuro|r|1|g4 pwt6
homura|弔い火|mukuro|r|1|b2 g9 d1
gasha|餓者髑髏|mukuro|g|2|g8 as as
fushi|不死|mukuro|g|1|no h8 x
dokuga|毒牙|kumo|s|1|p3
ito|糸|kumo|s|1|g6 p1
kamu|噛みつく|kumo|n|1|a5 p3
nuru|毒塗り|kumo|n|0|p1 d1
su|巣|kumo|n|2|g11 p3
kiri|毒霧|kumo|n|2|p7
shibaru|縛る|kumo|n|1|g8 st1
moudoku|猛毒|kumo|r|2|px d1 x
tokasu|溶かす|kumo|r|1|ap g4
kodoku|蠱毒の構え|kumo|r|2|pwp3
dappi|脱皮|kumo|r|1|g7 h4 p1
yatsu|八つ脚|kumo|r|2|a3x4 p4
jogou|女王蜘蛛|kumo|g|2|p4 px x
naraku|奈落糸|kumo|g|2|no p4 x
hane|羽つぶて|tengu|s|1|a5 w6
kamaitachi|鎌鼬|tengu|s|1|wr4
oikaze|追い風|tengu|n|0|w5
tsumuji|つむじ風|tengu|n|1|g9 w6
habataki|羽ばたき|tengu|n|1|w8 d1
geta|一本歯|tengu|n|1|a12 w6
kazakiri|風切り|tengu|n|1|bl wr4
kasumi|霞隠れ|tengu|n|0|g4 w4
kazayoke|風の壁|tengu|n|1|wg4
tatsumaki|竜巻|tengu|r|2|wv
kazanami|風の構え|tengu|r|1|pww6
oroshi|山おろし|tengu|r|1|bl w12
yobi|風を呼ぶ|tengu|r|1|wx x
kakushi|神隠し|tengu|r|1|hv w8
fujin|風神|tengu|g|2|w14 pww8
taifu|嵐の目|tengu|g|1|bl wv`;
// r: 空は始めの札、s は始めから持つ得意技、n 並、r 珍、g 極
const cut = (s) => { const m = /^([a-z]+)(\d+)?(?:x(\d+))?$/.exec(s); return m[1] === "x" ? ["x"] : [m[1], +(m[2] || 0), +(m[3] || 1)]; };
export const read = (s) => s.split(" ").map((o) => (o === "ix" || o === "gx" || o === "px" ? [o, 0, 1] : cut(o)));
export const CARDS = Object.fromEntries(T.split("\n").map((l) => { const [id, name, cls, r, cost, ops] = l.split("|"), o = read(ops), K = o.map((q) => q[0]); return [id, { id, name, cls, r, cost: +cost, ops: o, kind: K.some((k) => ["a", "ac", "as", "ap", "wr", "wv"].includes(k)) ? "atk" : K.some((k) => ["g", "hv", "no", "gx", "wg"].includes(k)) ? "def" : "art" }]; }));
for (const k in LEADER) LEADER[k].ult.ops = read(LEADER[k].ult.ops);
// 合わせ技: 決まった2枚を同じ番に使うと起きる。順番はどちらからでもよく、1つの技は1番に1回。名|札|札|働き
export const WAZA = `鬼哭|otake|rensen|a5
地獄落とし|otake|kanabo|a9
滅多打ち|rensen|zutsuki|a2x4
千手|renda|hyaku|a1x6
仁王立ち|fumi|ikariha|g9
血の花|matsuri|kurui|i2
血煙|kaeri|gyakujo|h8
狐の提灯|kitsunebi|obarai|g4
大花火|enrin|hibana|a2x5
雲隠れ|bakasu|haneru|g5 d1
百火|kurenai|kage|a10
千本尾|mai|shippu|k1 d1
骨噛み|honetate|tateuchi|a5
針の山|honetate|toge|a8
黄泉がえり|tateuchi|tachi|h6
卒塔婆|haka|baizo|g8
城落とし|oshi|yoroi|a12
針地獄|harinezu|shiro|g10
毒の糸|dokuga|ito|p1
死の霧|dokuga|kiri|p3
生け捕り|ito|kamu|a8
金縛り|nuru|shibaru|g8
晩餐|su|tokasu|h8
八つ裂き|yatsu|dappi|a10
旋風|hane|kamaitachi|w5
天狗飛び|hane|geta|a9
八重鎌|kamaitachi|kazakiri|a9
舞い上がり|oikaze|habataki|w8
風の城|tsumuji|kazayoke|g9
大嵐|yobi|tatsumaki|w12
霧隠れ|kasumi|kakushi|g9
後の先|iai|kiru|a5
肩すかし|uke|mamoru|a6
組み討ち|ateme|mamoru|g5
三段崩し|niren|ashi|a9
兜割り|daijo|katsu|a12
毒の刃|hari|chiya|p3
乱舞|midare|kiai|a2x5
大乱戦|soude|hayate|k1
難攻不落|kaesu|teppeki|g10`.split("\n").map((l) => { const [name, a, b, o] = l.split("|"); return { name, need: [a, b], ops: read(o) }; });
// 札 id と、L にある札とで起きる合わせ技。[技の番号, 相方の id]
export const paired = (id, L) => WAZA.map((w, n) => (w.need.includes(id) ? [n, w.need[+(w.need[0] === id)]] : null)).filter((q) => q && L.includes(q[1]));
export const RELIC = {
  hiuchi: ["火打石", "開始時 怒り+2"], kame: ["亀の甲", "開始時 盾10"], tsubo: ["毒壺", "開始時 相手に毒3"], hyotan: ["瓢箪", "1番目だけ気+2"], ema: ["絵馬", "命+15"],
  taiko: ["陣太鼓", "3番ごとに気+2"], tabi: ["足袋", "1番目に引く札+3"], kote: ["籠手", "盾を出すたび+2"], toishi: ["砥石", "毎番 最初の攻撃が1発ごとに+3"], men: ["二つ面", "連続攻撃の回数+1"],
  shita: ["蛇の舌", "毎番 最初の毒が+1"], juzu: ["数珠", "毎番 4枚目の札で盾9"], kagami: ["割れ鏡", "攻撃を防ぎきって攻18"], kawa: ["河童の膏薬", "毎番おわりに命+3"], kozuchi: ["小槌", "奥義に要る札-2枚"],
  keppan: ["血判", "命を払うたび怒り+1"], kasa: ["破れ傘", "0気の攻撃が1発ごとに+2"], bokuto: ["木刀", "「斬る」「守る」が+7"],
  rokumon: ["六文銭", "死ぬ傷を命1で耐える。試合で1度だけ"], hannya: ["般若の面", "命が半分以下の間、1発ごとに+4"], soroban: ["算盤", "余った気を次の番へ持ちこす"], neko: ["猫の爪", "毎番 3度目の攻撃に攻8を追加"],
  tessen: ["鉄扇", "盾12以上の間、1発ごとに+4"], koro: ["香炉", "相手の毒10以上で毎番の気+1"], furin: ["風鈴", "毎番 風+2"], uchiwa: ["団扇", "放った風の3分の1が残る"],
};
export const BOON = { mamori: "護符", kitae: "鍛える", suteru: "捨てる", kiwami: "極" };
let uid = 1;
export const THIN = 8; // 手放しても、山札はこの枚数より細くならない
export const fresh = (id, up = 0) => ({ u: uid++, id, up });
// 鍛えた札。数が3割ほど増えるか、要る気がへる
const more = { a: (n, h) => n + (h > 1 ? 1 : Math.max(2, Math.round(n * 0.35))), g: (n) => n + Math.max(2, Math.round(n * 0.35)), p: (n) => n + (n > 2 ? 2 : 1), i: (n) => n + 1, d: (n) => n + 1, h: (n) => n + 2, ac: (n) => n + 2, ret: (n) => n + 4, k: (n) => n + 1, pwg: (n) => n + 2, pwt: (n) => n + 2, pwp: (n) => n + 1, w: (n) => n + (n > 7 ? 4 : 2), pww: (n) => n + 2, wr: (n) => n + 6, wg: (n) => n + 5 };
export const ops = (c) => { const L = CARDS[c.id].ops; if (!c.up) return L; const U = L.map(([k, n, h]) => [k, more[k] ? more[k](n, h) : n, h]); return CARDS[c.id].cost || L.some(([k]) => more[k]) ? U : [...U, ["d", 1, 1]]; }; // 気も数もない札は、1枚引けるようになる
export const cost = (c) => { const q = CARDS[c.id]; return Math.max(0, q.cost - (c.up && !q.ops.some(([k]) => more[k]) ? 1 : 0)); };
export const deck = (cls) => [...["kiru", "kiru", "kiru", "kiru", "mamoru", "mamoru", "mamoru"], ...LEADER[cls].start].map((id) => fresh(id));
// 札をもらうと、始めの札「斬る」「守る」が1枚出ていく。山札が太らないので、集めた札がすぐ回る
export const swap = (D, id) => { const k = CARDS[id].kind, has = (x) => D.filter((c) => c.id === x).length, a = has("kiru"), b = has("mamoru"), out = k === "atk" ? (a ? "kiru" : "mamoru") : k === "def" ? (b ? "mamoru" : "kiru") : a >= b ? "kiru" : "mamoru"; const n = D.findIndex((c) => c.id === out); return n < 0 ? null : out; };
export const gain = (D, id) => { const out = swap(D, id); if (out) D.splice(D.findIndex((c) => c.id === out), 1); D.push(fresh(id)); return D; };

// 説明文。n は いまの数
const TELL = { a: (n, h) => (h > 1 ? `攻${n}を${h}回` : `攻${n}`), g: (n) => `盾${n}`, d: (n) => `札を${n}枚引く`, k: (n) => `気+${n}`, i: (n) => `怒り+${n}`, p: (n) => `毒${n}`, b: (n) => `命を${n}払う`, h: (n) => `命+${n}`, ac: (n) => `この番に使った札1枚につき攻${n}`, as: () => "いまの盾と同じ攻", ap: () => "相手の毒と同じ攻", gx: () => "盾を2倍", ix: () => "怒りを2倍", px: () => "相手の毒を2倍", w: (n) => `風+${n}`, wr: (n, h, raw) => (raw ? `風を全部放つ（攻 風+${n}）` : `風を全部放つ（攻${n}）`), wv: (n, h, raw) => (raw ? "風を全部放つ（攻 風の2倍）" : `風を全部放つ（攻${n}）`), wg: (n, h, raw) => `盾${raw ? ` 風+${n}` : n}（風を使わない）`, wx: () => "風を2倍", bl: () => "相手の盾と自分の毒を半減", cl: (n) => `自分の毒-${n}`, hv: () => "来る攻撃を半減", no: () => "来る攻撃を無効", tw: () => "次の札が2回発動", fr: () => "この番だけ手札が全部0気", ret: (n) => `防ぎきって攻${n}`, st: (n) => `相手の次の番の札-${n}枚`, pwg: (n) => `毎番 盾${n}`, pwi: (n) => `毎番 怒り+${n}`, pwd: (n) => `毎番 引く札+${n}枚`, pwp: (n) => `毎番 毒${n}`, pww: (n) => `毎番 風+${n}`, pwt: (n) => `攻撃を受けるたび攻${n}`, x: () => "使い切り" };
export const tell = (L, raw = true) => L.map(([k, n, h]) => TELL[k](n, h, raw));
// その札や護符が、いまの山札のどの札とかみ合うか。戻り値は [相手の名, わけ] か null。札をえらぶ時の目印に使う
const SRC = {
  i: (q) => q.ops.some(([k]) => k === "i" || k === "pwi"), p: (q) => q.ops.some(([k, n]) => (k === "p" && n > 1) || k === "pwp"), g: (q) => q.ops.some(([k, n]) => (k === "g" && n > 8) || k === "pwg") || q.id === "honetate",
  w: (q) => q.ops.some(([k, n]) => (k === "w" && n > 2) || k === "pww"),
  z: (q) => (!q.cost && !q.ops.some(([k]) => k === "x")) || q.ops.some(([k, n]) => k === "pwd" || (k === "d" && n > 1)),
}, PAY = {
  i: (q) => q.ops.some(([k, , h]) => k === "ix" || (k === "a" && h > 3)), p: (q) => q.ops.some(([k]) => k === "px" || k === "ap"), g: (q) => q.ops.some(([k, n]) => k === "as" || k === "gx" || (k === "ret" && n > 8)), z: (q) => q.ops.some(([k]) => k === "ac" || k === "tw"), w: (q) => q.ops.some(([k]) => k === "wr" || k === "wv" || k === "wx"),
}, WHY = { i: "怒りが1発ごとに乗る", p: "ためた毒が効く", g: "厚い盾が力になる", z: "使った枚数が力になる", w: "ためた風が力になる" };
const OWN = { oni: "i", kumo: "p", mukuro: "g", kitsune: "z", tengu: "w" }; // リーダーの持ち味も、1枚ぶんに数える。玉藻だけは決め手のほう
export function fit(D, id, cls) {
  const W = paired(id, D.map((c) => c.id))[0]; if (W) return [CARDS[W[1]].name, tell(WAZA[W[0]].ops).join("、"), WAZA[W[0]].name];
  const q = CARDS[id], L = [...new Set(D.map((c) => c.id))].map((k) => CARDS[k]).filter((c) => c.id !== id), pick = (f) => L.filter(f).sort((a, b) => "snrg".indexOf(b.r) - "snrg".indexOf(a.r))[0];
  for (const k in PAY) { if (PAY[k](q) && D.filter((c) => SRC[k](CARDS[c.id])).length + (OWN[cls] === k) > 2) { const o = pick(SRC[k]); if (o) return [o.name, WHY[k]]; } if (SRC[k](q)) { const o = pick((c) => PAY[k](c) && !SRC[k](c)); if (o) return [o.name, WHY[k]]; } } return null;
}
// 山札がどの型に育っているか。仕込み(ためる札)3つと決め手(ためた分を使う札)2つで満ちる。強い順
export function axes(D, cls) {
  const L = D.map((c) => CARDS[c.id]); return ["i", "z", "g", "p", "w"].map((k) => { const own = OWN[cls] === k, src = L.filter(SRC[k]).length + (own && k !== "z"), pay = L.filter(PAY[k]).length + (own && k === "z"); return { k, src, pay, on: Math.min(3, src) + Math.min(2, pay), full: src > 2 && pay > 1, lack: src > 2 ? (pay > 1 ? "" : pay ? "決め手がもう1枚" : "決め手がほしい") : "仕込みがほしい" }; }).sort((a, b) => b.on - a.on || (OWN[cls] === b.k) - (OWN[cls] === a.k) || b.src + b.pay - a.src - a.pay);
}
// 極意: 型が満ちた人が、決闘でもらえる力。[名, 説明, 構えの印か、始めからある物, 数]
export const GOKUI = { i: ["修羅の極意", "開始時 怒り+2", "ikari", 2], z: ["神速の極意", "毎番 引く札+1", "d", 1], g: ["不動の極意", "毎番 盾+3", "g", 3], p: ["蟲毒の極意", "毎番 相手に毒1", "p", 1], w: ["嵐の極意", "毎番 風+3", "w", 3] };
export const mastery = (D, cls) => { const A = axes(D, cls)[0]; return A.full ? A.k : null; };
const CHARMS = { hiuchi: [(q) => PAY.i(q), 1], tsubo: [(q) => PAY.p(q), 1], kote: [(q) => q.ops.some(([k]) => k === "g"), 7], toishi: [(q) => q.ops.some(([k, , h]) => k === "a" && h > 2), 2], men: [(q) => q.ops.some(([k, , h]) => k === "a" && h > 1), 3], shita: [(q) => q.ops.some(([k]) => k === "p"), 4], juzu: [(q) => SRC.z(q), 4], kagami: [(q) => SRC.g(q), 3], keppan: [(q) => q.ops.some(([k]) => k === "b"), 1], kasa: [(q) => !q.cost && q.ops.some(([k]) => k === "a"), 2], bokuto: [(q) => q.id === "kiru" || q.id === "mamoru", 5], neko: [(q) => q.ops.some(([k]) => k === "a"), 8], tessen: [(q) => SRC.g(q), 3], koro: [(q) => SRC.p(q), 3], furin: [(q) => PAY.w(q), 1], uchiwa: [(q) => q.ops.some(([k]) => k === "wr" || k === "wv"), 2] };
// 出す護符2つ。使い道のない物は出さず、1つはなるべく山札に合う物にする。L: まぜた護符
export function omens(D, L) { const F = L.filter((id) => !CHARMS[id] || D.some((c) => CHARMS[id][0](CARDS[c.id]))), a = F.find((id) => suits(D, id)) || F[0]; return [a, F.find((id) => id !== a)]; }
export function suits(D, id) { const [f, n] = CHARMS[id] || []; if (!f) return null; const L = D.map((c) => CARDS[c.id]).filter(f); return L.length >= n ? [L.sort((a, b) => "snrg".indexOf(b.r) - "snrg".indexOf(a.r))[0].name, `合う札${L.length}枚`] : null; }
export const WORD = { ikari: "怒り: 攻撃1発ごとに上乗せ", kaze: "風: 毎番1.5倍にふくらむ。「風を全部放つ」札で攻撃に変わる", w: "構え: 毎番 風がふえる", doku: "毒: 番のおわりに同じ数の傷。毎番1ずつ弱まる", tate: "盾: 同じ数の攻撃を防ぐ。番のおわりに消える", inc: "この番のおわりに来る攻撃。盾で防げ", next: "次の番のおわりに来る攻撃", ret: "返し: この番の攻撃を防ぎきって反撃", tw: "次の札が2回発動", free: "この番だけ手札が全部0気", g: "構え: 毎番 盾が出る", i: "構え: 毎番 怒りがふえる", d: "構え: 毎番 引く札がふえる", p: "構え: 毎番 相手に毒", t: "構え: 攻撃を受けるたび反撃" };

// 画面が持っている情報だけで同じ計算をするための写し。札に出す数や、使ったあとの見こみに使う
export const mock = (v, hand) => { const d = Object.create(Duel.prototype); Object.assign(d, { r: () => 0.5, turn: v.turn, over: -1, need: v.need, sd: v.sd.map((x, i) => ({ ...x, pw: { ...x.pw }, hand: i ? [] : hand.map((c) => ({ ...c })), deck: [], disc: [] })) }); return d; };
// 札に出す、いまの数。[働き, 数, 回数, 始めの数より強いか]
export const live = (d, i, c) => { const x = d.sd[i], o = d.sd[1 - i], n1 = x.used + 1; return ops(c).map(([k, n, h]) => { const at = { a: n, ac: n * n1, as: x.tate, ap: o.doku, wr: x.kaze + n, wv: x.kaze * 2 }[k]; if (at !== undefined) { const [m, q] = d.blow(i, at, h, c); return [k, m, q, m > at || q > h]; } if (k === "g") { const m = n + (x.rel.includes("kote") ? 2 : 0) + (c.id === "mamoru" && x.rel.includes("bokuto") ? 7 : 0); return [k, m, 1, m > n]; } if (k === "wg") return [k, x.kaze + n + (x.rel.includes("kote") ? 2 : 0), 1, x.kaze > 9]; if (k === "p") { const m = (n + (x.rel.includes("shita") && !x.sip ? 1 : 0)) * (d.turn >= MOON ? 2 : 1); return [k, m, 1, m > n]; } return [k, n, h, false]; }); };

export const moon = (turn) => (turn < MOON ? 1 : turn - MOON + 2);
// ひとりぶんの戦い
const side = (p, r) => ({ cls: p.cls, rel: p.rel || [], hp: 0, max: 0, ki: 0, tate: 0, ikari: 0, doku: 0, kaze: 0, inc: 0, next: 0, hits: 0, nhits: 0, used: 0, atk: 0, ult: 0, tw: 0, free: false, ret: 0, st: 0, paid: p.paid || 0, sip: 0, pw: {}, gok: null, did: [], wz: [], hand: [], deck: p.deck.map((c) => ({ ...c })), disc: [], done: false, r });
export class Duel {
  // P: [{cls, deck, rel}] r: 乱数。sd[i].inc が、i の頭の上にある「この番のおわりに当たる攻撃」。sd[i].next は次の番に当たるぶん
  // n: 何回目の決闘か。あとの決闘ほど、おたがいの命が多い
  constructor(P, r, n = 1) {
    this.r = r; this.turn = 0; this.over = -1; this.log = []; this.sd = P.map((p) => side(p, r)); this.need = this.sd.map((x) => ULT - (x.rel.includes("kozuchi") ? 2 : 0));
    for (const [i, x] of this.sd.entries()) { x.max = x.hp = LEADER[x.cls].hp[0] + LEADER[x.cls].hp[1] * GROW[Math.min(5, n - 1)] + (x.rel.includes("ema") ? 15 : 0); this.mix(x.deck); const o = this.sd[1 - i]; x.gok = mastery(P[i].deck, x.cls); if (x.gok) { const [, , k, v] = GOKUI[x.gok]; if (k === "ikari") x.ikari += v; else x.pw[k] = (x.pw[k] || 0) + v; } if (x.rel.includes("hiuchi")) x.ikari += 2; if (x.rel.includes("tsubo")) o.doku += 3; const G = x.deck.filter((c) => CARDS[c.id].r === "g"); if (G.length) { x.deck = x.deck.filter((c) => !G.includes(c)); for (const c of G) x.deck.splice(Math.max(0, x.deck.length - Math.floor(r() * 8)), 0, c); } } // 極の札は2番目までに必ず来る
    this.open(); for (const x of this.sd) if (x.rel.includes("kame")) x.tate += 10;
  }
  mix(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(this.r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } }
  draw(x, n) { let k = 0; while (n-- > 0 && x.hand.length < 9) { if (!x.deck.length) { if (!x.disc.length) break; x.deck = x.disc; x.disc = []; this.mix(x.deck); } x.hand.push(x.deck.pop()); k++; } return k; }
  open() {
    this.turn++; for (const [i, x] of this.sd.entries()) {
      const f = this.turn === 1, save = !f && x.rel.includes("soroban") ? x.ki : 0; Object.assign(x, { ki: KI, used: 0, atk: 0, free: false, tw: 0, ret: 0, sip: 0, did: [], wz: [], done: false }); if (x.rel.includes("hyotan") && this.turn < 2) x.ki += 2; if (x.rel.includes("taiko") && this.turn % 3 === 0) x.ki += 2; x.ki += save; if (x.rel.includes("koro") && this.sd[1 - i].doku > 9) x.ki++;
      if (x.pw.g) this.guard(x, x.pw.g); if (x.pw.i) x.ikari += x.pw.i; if (x.pw.w) x.kaze += x.pw.w; if (x.rel.includes("furin")) x.kaze += 2; if (x.pw.p) this.venom(i, x.pw.p); this.draw(x, Math.max(1, HAND + (x.pw.d || 0) + (f && x.rel.includes("tabi") ? 3 : 0) - x.st)); x.st = 0;
    }
  }
  guard(x, n) { x.tate += n + (x.rel.includes("kote") ? 2 : 0); }
  venom(i, n) { const x = this.sd[i], s = x.rel.includes("shita") && !x.sip; x.sip = 1; this.sd[1 - i].doku += (n + (s ? 1 : 0)) * (this.turn >= MOON ? 2 : 1); }
  // 攻撃1発の強さと回数。札に出る数もこれ
  blow(i, n, h, c) { const x = this.sd[i], R = x.rel; let m = n + x.ikari; if (R.includes("toishi") && !x.atk) m += 3; if (c && R.includes("kasa") && cost(c) === 0) m += 2; if (c?.id === "kiru" && R.includes("bokuto")) m += 7; if (R.includes("hannya") && x.hp * 2 <= x.max) m += 4; if (R.includes("tessen") && x.tate > 11) m += 4; return [m * moon(this.turn), h > 1 && R.includes("men") ? h + 1 : h]; }
  hit(i, n, h, c) { const [m, k] = this.blow(i, n, h, c), x = this.sd[i], o = this.sd[1 - i]; o.next += m * k; o.nhits += k; x.atk++; return [m, k]; }
  price(i, c) { return this.sd[i].free ? 0 : cost(c); }
  can(i, u) { const x = this.sd[i], c = x.hand.find((c) => c.u === u); return !!c && !x.done && this.over < 0 && this.price(i, c) <= x.ki; }
  // 札を使う。画面のために、何が起きたかを返す
  use(i, u) {
    if (!this.can(i, u)) return null; const x = this.sd[i], c = x.hand.find((c) => c.u === u); x.ki -= this.price(i, c); x.hand.splice(x.hand.indexOf(c), 1); x.used++; x.ult = Math.min(this.need[i], x.ult + 1);
    const b0 = x.atk; let k = 1; if (x.tw) { k++; x.tw--; } if (x.cls === "kitsune" && x.used === 3) k++; const ev = []; for (let j = 0; j < k; j++) this.run(i, ops(c), c, ev); if (x.used === 4 && x.rel.includes("juzu")) { this.guard(x, 9); ev.push(["g", 9]); } this.claw(i, b0, ev);
    const wz = paired(c.id, x.did).map(([n]) => n).filter((n) => !x.wz.includes(n)); for (const n of wz) this.run(i, WAZA[n].ops, null, ev); x.wz = [...x.wz, ...wz]; x.did = [...x.did, c.id];
    if (!CARDS[c.id].ops.some(([k]) => k === "x" || k.startsWith("pw"))) x.disc.push(c); return { i, c, k, ev, ...(wz.length && { wz }) };
  }
  run(i, L, c, ev) {
    const x = this.sd[i], o = this.sd[1 - i];
    for (const [k, n, h] of L) {
      if (k === "a") ev.push(["a", ...this.hit(i, n, h, c)]); else if (k === "ac") ev.push(["a", ...this.hit(i, n * x.used, 1, c)]); else if (k === "as") ev.push(["a", ...this.hit(i, x.tate, 1, c)]); else if (k === "ap") ev.push(["a", ...this.hit(i, o.doku, 1, c)]);
      else if (k === "wr" || k === "wv") { ev.push(["wr", x.kaze]); ev.push(["a", ...this.hit(i, k === "wv" ? x.kaze * 2 : x.kaze + n, 1, c)]); x.kaze = x.rel.includes("uchiwa") ? Math.ceil(x.kaze / 3) : 0; } else if (k === "w") { x.kaze += n; ev.push(["w", n]); } else if (k === "bl") { ev.push(["bl", Math.ceil(o.tate / 2), Math.ceil(x.doku / 2)]); o.tate = Math.floor(o.tate / 2); x.doku = Math.floor(x.doku / 2); } else if (k === "cl") { const m = Math.min(n, x.doku); if (m) ev.push(["bl", 0, m]); x.doku -= m; } else if (k === "wx") { ev.push(["w", x.kaze]); x.kaze *= 2; } else if (k === "wg") { this.guard(x, x.kaze + n); ev.push(["g", x.kaze + n]); }
      else if (k === "g") { const v = n + (c?.id === "mamoru" && x.rel.includes("bokuto") ? 7 : 0); this.guard(x, v); ev.push(["g", v]); } else if (k === "gx") { ev.push(["g", x.tate]); x.tate *= 2; }
      else if (k === "d") ev.push(["d", this.draw(x, n)]); else if (k === "k") { x.ki += n; ev.push(["k", n]); } else if (k === "i") { x.ikari += n; ev.push(["i", n]); } else if (k === "ix") { ev.push(["i", x.ikari]); x.ikari *= 2; }
      else if (k === "p") { const b = o.doku; this.venom(i, n); ev.push(["p", o.doku - b]); } else if (k === "px") { ev.push(["p", o.doku]); o.doku *= 2; } else if (k === "b") { x.hp = Math.max(1, x.hp - n); if (x.rel.includes("keppan")) x.ikari++; ev.push(["b", n]); } else if (k === "h") { const v = Math.min(n, x.max - x.hp); x.hp += v; ev.push(["h", v]); }
      else if (k === "hv") { ev.push(["hv", Math.ceil(x.inc / 2)]); x.inc = Math.floor(x.inc / 2); } else if (k === "no") { ev.push(["hv", x.inc]); x.inc = 0; x.hits = 0; } else if (k === "tw") { x.tw++; ev.push(["tw"]); } else if (k === "fr") { x.free = true; ev.push(["fr"]); } else if (k === "ret") { x.ret += n; ev.push(["ret", n]); } else if (k === "st") { o.st += n; ev.push(["st", n]); } else if (k.startsWith("pw")) { x.pw[k[2]] = (x.pw[k[2]] || 0) + n; if (k[2] === "g") this.guard(x, n); if (k[2] === "w") x.kaze += n; ev.push(["pw", k[2], n]); }
    }
  }
  burst(i) { const x = this.sd[i]; if (x.done || this.over >= 0 || x.ult < this.need[i]) return null; x.ult = 0; const ev = [], b0 = x.atk; this.run(i, LEADER[x.cls].ult.ops, null, ev); this.claw(i, b0, ev); return { i, ult: true, ev }; }
  // 猫の爪。その番の3度目の攻撃に続けて、もう1発。b0: 直前までの攻撃の回数
  claw(i, b0, ev) { const x = this.sd[i]; if (b0 < 3 && x.atk > 2 && x.rel.includes("neko")) ev.push(["a", ...this.hit(i, 8, 1, null)]); }
  // まだ使える札があるか
  idle(i) { const x = this.sd[i]; return x.ult < this.need[i] && !x.hand.some((c) => this.price(i, c) <= x.ki); }
  // 番のおわり。たまった攻撃がおたがいに当たる
  land() {
    const out = this.sd.map((x, i) => {
      const o = this.sd[1 - i], stop = Math.min(x.inc, x.tate), hurt = x.inc - stop, full = x.inc > 0 && !hurt, r = { inc: x.inc, hits: x.hits, stop, hurt, doku: x.doku, back: 0, heal: 0 };
      x.tate -= stop; x.hp -= hurt + x.doku; if (full) r.back += x.ret + (x.rel.includes("kagami") ? 18 : 0); if (x.pw.t && x.inc > 0) r.back += x.pw.t; if (hurt > 0 && x.cls === "oni") x.ikari++; if (x.hp > 0 && x.rel.includes("kawa")) { r.heal = Math.min(3, x.max - x.hp); x.hp += r.heal; } if (x.doku && o.cls !== "kumo") x.doku--; if (x.hp <= 0 && !x.paid && x.rel.includes("rokumon")) { x.paid = r.save = x.hp = 1; } return r;
    });
    out.forEach((r, i) => { if (r.back) { this.sd[1 - i].next += r.back * moon(this.turn); this.sd[1 - i].nhits++; } });
    for (const x of this.sd) { if (x.cls !== "mukuro") x.tate = 0; if (x.cls === "tengu") x.kaze = Math.ceil(x.kaze * 1.5); x.inc = x.next; x.hits = x.nhits; x.next = x.nhits = 0; x.disc.push(...x.hand); x.hand = []; }
    const [a, b] = this.sd; if (a.hp <= 0 || b.hp <= 0) this.over = a.hp === b.hp ? (this.r() < 0.5 ? 0 : 1) : a.hp > b.hp ? 0 : 1; return out;
  }
}
