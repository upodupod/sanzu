// 喧嘩札: 2人が毎番1枚を伏せて出し、同時にめくってぶつける。サーバー・画面・CPU・テストで同じものを使う
// 赤(a)=攻め 青(d)=守り 黄(c)=溜め。大きい数の勝ちで、差がそのまま傷。黄は無防備
import { BEAT, EYE, FAKE, HEAVY, HEN, JOIN, MORE, SPIKE, TOP } from "./kenka-cast.js";
export const GOAL = 3, HAND = 5, KI = 2, KIMAX = 8, TAME = 2, MOON = 10, THIN = 8, ULT = 8, REN = 2, RENMAX = 5, MELT = 2;
// id|名前|リーダー|レア度|色|気|数|効き目。! は当たったとき、= は防ぎきったとき、x は使い切り
const LIST = `kiru|斬る|-||a|1|9|
mamoru|守る|-||d|0|8|
niren|二連|-|n|a|1|8|tw2
iai|居合|-|n|a|0|6|
daijo|大上段|-|n|a|2|17|
uke|受け流し|-|n|d|0|7|=nx8
teppeki|鉄壁|-|n|d|1|17|
iki|深く吸う|-|n|c|0|0|ki3 iy3
ateme|当て身|-|n|a|0|5|!nu1
hari|毒針|-|n|a|0|4|!po1
katsu|一喝|-|n|c|0|0|ki2 st1
chiya|血の刃|-|n|a|0|12|me4
tsuba|つばぜり|-|n|a|1|8|vs8
ashi|足払い|-|n|a|1|8|!ki1
midare|乱れ突き|-|r|a|2|13|tw3
kiai|気合い|-|r|c|0|0|ki3 st2
soude|総攻め|-|r|a|0|0|al8
kaesu|倍返し|-|r|d|1|13|=re0
kyuketsu|吸血|-|r|a|2|15|!su
hayate|疾風|-|r|d|0|10|ki1
kamae|不動の構え|-|r|c|0|0|ki1 ar9 st1
tsurugi|天叢雲|-|g|a|3|26|pi
tokidome|時止め|-|g|d|0|99|ki2 x
donten|曇天返し|-|g|c|0|0|ki3 st3 x
otake|雄叫び|oni|s|d|0|6|st1
rensen|連撃|oni|s|a|1|7|tw2
kanabo|金棒|oni|n|a|2|15|!st1
fumi|踏み鳴らす|oni|n|d|0|8|st1
matsuri|血祭り|oni|n|c|0|0|ki1 st3 me3
renda|連打|oni|n|a|1|8|tw2
zutsuki|頭突き|oni|n|a|0|11|me3
hyaku|百裂|oni|r|a|2|12|tw4
kurui|狂い咲き|oni|r|c|0|0|ki1 st3
kaeri|返り血|oni|r|a|1|11|!st2
gyakujo|逆上|oni|r|c|0|0|ki3 st2 me3
ikariha|怒りの構え|oni|r|d|1|13|=st3
ashura|阿修羅|oni|g|a|3|24|tw4
kishin|鬼神化|oni|g|c|0|0|ki2 st5 x
kitsunebi|狐火|kitsune|s|a|0|6|
obarai|尾払い|kitsune|s|a|1|9|
bakasu|化かす|kitsune|n|d|0|7|=ki1
haneru|跳ねる|kitsune|n|d|0|6|ke
enrin|炎の輪|kitsune|n|a|1|9|!ki1
hitotsu|ひと舞い|kitsune|n|c|0|0|ki3 ke
hibana|火花|kitsune|n|a|0|4|ki1
kurenai|九連火|kitsune|r|a|1|8|rn2
kage|影分身|kitsune|r|a|0|7|!ki1
yoki|妖気|kitsune|r|c|0|0|ki3 nx5 ke
mai|三の舞|kitsune|r|d|0|9|ki1 ke
shippu|尾の構え|kitsune|r|c|0|0|ki2 st2 ke
yomeiri|狐の嫁入り|kitsune|g|c|0|0|ki6 st1 ke x
kyubi|九尾開放|kitsune|g|a|2|18|rn3
honetate|骨盾|mukuro|s|d|0|9|
tateuchi|盾打ち|mukuro|s|a|1|6|yo1
toge|骨の棘|mukuro|n|d|0|8|=re8
tachi|立ち直る|mukuro|n|d|1|13|iy4
yoroi|骨鎧|mukuro|n|d|1|16|
oshi|押し返す|mukuro|n|a|1|8|ar5
haka|墓石|mukuro|n|c|0|0|ki2 ar5
baizo|盾がさね|mukuro|r|c|0|0|ki1 ax
shiro|骨の城|mukuro|r|d|1|24|
harinezu|棘の構え|mukuro|r|d|1|14|=re12
homura|弔い火|mukuro|r|a|1|12|iy5
gasha|餓者髑髏|mukuro|g|a|2|12|yo2
fushi|不死|mukuro|g|d|0|14|iy12 x
dokuga|毒牙|kumo|s|a|1|7|!po1
ito|糸|kumo|s|d|0|7|=po1
kamu|噛みつく|kumo|n|a|1|9|!po1
nuru|毒塗り|kumo|n|c|0|0|ki2 po1
su|巣|kumo|n|d|1|14|=po2
kiri|毒霧|kumo|n|c|0|0|ki1 po2
shibaru|縛る|kumo|n|d|0|7|=nu1
moudoku|猛毒|kumo|r|c|0|0|ki1 px x
tokasu|溶かす|kumo|r|a|1|7|pp2
kodoku|蠱毒の構え|kumo|r|d|0|7|po1
dappi|脱皮|kumo|r|d|0|10|iy4
yatsu|八つ脚|kumo|r|a|2|15|!po2
jogou|女王蜘蛛|kumo|g|c|0|0|ki2 po4 x
naraku|奈落糸|kumo|g|d|0|18|po2 x
hane|羽つぶて|tengu|s|a|0|6|
kamaitachi|鎌鼬|tengu|s|a|1|9|
oikaze|追い風|tengu|n|c|0|0|ki2 nx5
tsumuji|つむじ風|tengu|n|d|0|7|nx3
habataki|羽ばたき|tengu|n|c|0|0|ki1 nx9
geta|一本歯|tengu|n|a|1|9|!nx4
kazakiri|風切り|tengu|n|a|1|8|wx2
kasumi|霞隠れ|tengu|n|d|0|6|ki1
kazayoke|風の壁|tengu|n|d|1|14|nx5
tatsumaki|竜巻|tengu|r|a|2|15|ho
kazanami|風の構え|tengu|r|c|0|0|ki1 st2 nx6
oroshi|山おろし|tengu|r|c|0|0|ki3 nx6
yobi|風を呼ぶ|tengu|r|c|0|0|ki2 nn
kakushi|神隠し|tengu|r|d|0|10|=nx9
fujin|風神|tengu|g|c|0|0|ki3 nx18 x
taifu|嵐の目|tengu|g|a|2|17|wx3`;
const cut = (s) => { const [, w, k, n] = s.match(/^([!=]?)([a-z]+)(\d*)$/); return [k, n === "" ? 1 : +n, w]; };
export const CARDS = Object.fromEntries(`${LIST}\n${MORE}`.split("\n").map((l) => { const [id, name, cls, r, t, cost, n, ops] = l.split("|"); return [id, { id, name, cls, r, t, cost: +cost, n: +n, ops: ops ? ops.split(" ").map(cut) : [] }]; }));
let uid = 0;
export const fresh = (id, up = 0) => ({ u: ++uid, id, up });
// リーダー。hp は [1戦目, 1戦ごとの伸び]
export const LEADER = {
  oni: { name: "羅刹", en: "RASETSU", kana: "らせつ", col: "#ff2e2e", bars: [5, 2, 2], yell: ["その程度か?", "もっと殴れ!", "ぬるいわ!", "次で潰す"], hp: [39, 11], way: "力", line: "殴られるほど強くなる", trait: "傷を受けるたび力+1", start: ["otake", "otake", "rensen", "zutsuki"], ult: { name: "阿修羅連撃", t: "a", n: 16, ops: [["tw", 3, ""]] } },
  kitsune: { name: "玉藻", en: "TAMAMO", kana: "たまも", col: "#ff9a1f", bars: [4, 2, 3], yell: ["遅い遅い!", "燃えちゃえ", "まだやるの?", "化かしてあげる"], hp: [34, 9], way: "連", line: "攻めを続けて焼き払う", trait: "赤を続けるたび攻め+2（防がれたら切れる）", start: ["kitsunebi", "kitsunebi", "obarai", "haneru"], ult: { name: "九尾の狐火", t: "a", n: 18, ops: [["ki", 2, ""]] } },
  mukuro: { name: "骸", en: "MUKURO", kana: "むくろ", col: "#7fd6ff", bars: [3, 5, 2], yell: ["効かぬ", "墓は用意した", "骨身にしみたか", "ここは通さん"], hp: [53, 15], way: "鎧", line: "固めた鎧で殴り倒す", trait: "余った守りが鎧になる", start: ["honetate", "honetate", "tateuchi", "haka"], ult: { name: "がしゃどくろ", t: "a", n: 14, ops: [["yo", 1, ""], ["ar", 6, ""]] } },
  kumo: { name: "絡新婦", en: "JOROGUMO", kana: "じょろうぐも", col: "#b7ff3c", bars: [2, 4, 3], yell: ["もう手遅れよ", "おいしそう", "逃げられないわ", "顔色が悪いね"], hp: [35, 11], way: "毒", line: "毒でじわじわ殺す", trait: "赤を出すたび相手に毒+1", start: ["dokuga", "dokuga", "ito", "nuru"], ult: { name: "奈落の巣", t: "d", n: 18, ops: [["po", 3, ""]] } },
  tengu: { name: "鞍馬", en: "KURAMA", kana: "くらま", col: "#19e0a8", bars: [4, 2, 5], yell: ["まだ、そよ風だ", "吹き飛べ!", "羽より軽いな", "嵐が来るぞ"], hp: [43, 13], way: "溜め撃ち", line: "溜めた風で吹き飛ばす", trait: "溜めるたび次の攻め+4", start: ["hane", "hane", "kamaitachi", "oikaze"], ult: { name: "天狗颪", t: "a", n: 14, ops: [["wx", 2, ""]] } },
  ...JOIN,
};
export const deck = (cls) => ["kiru", "kiru", "kiru", "mamoru", "mamoru", "mamoru", ...LEADER[cls].start].map((id) => fresh(id));
// 札をもらうと、初めの札が1枚ずつ抜ける。同じ色が先
export const swap = (D, id) => { const has = (x) => D.some((c) => c.id === x), a = CARDS[id].t === "d" ? ["mamoru", "kiru"] : ["kiru", "mamoru"]; return a.find(has) || null; };
export const gain = (D, id) => { const out = swap(D, id); if (out) D.splice(D.findIndex((c) => c.id === out), 1); D.push(fresh(id)); return D; };
// 鍛えた札: 赤と青は数+4、黄は気+1と主な効き目+1
export const num = (c) => CARDS[c.id].n + (c.up && CARDS[c.id].t !== "c" && c.id !== "tokidome" && c.id !== "soude" ? 4 : 0);
export const ops = (c) => { const L = CARDS[c.id].ops; return !c.up || (CARDS[c.id].t !== "c" && c.id !== "tokidome" && c.id !== "soude") ? L : L.map(([k, n, w]) => [k, ["ki", "st", "po", "sm", "ey"].includes(k) ? n + 1 : k === "nx" ? n + 3 : k === "ar" ? n + 4 : k === "al" ? n + 2 : n, w]); };
// 護符
export const RELIC = {
  ema: ["絵馬", "命+14"], hyotan: ["瓢箪", "初めの気+2"], hiuchi: ["火打石", "初めから力+2"], kame: ["亀の甲", "初めに鎧12"], tsubo: ["毒壺", "相手に初めから毒1"], tessen: ["鉄扇", "青の数+3"], toishi: ["砥石", "赤の数+2"], taiko: ["陣太鼓", "「溜める」で力も+1"], hannya: ["般若の面", "命が半分以下で赤+5"], kawa: ["河童の膏薬", "防ぎきるたび命+4"], tabi: ["足袋", "手札が1枚多い"], rokumon: ["六文銭", "一度だけ命1で踏みとどまる"], kagami: ["割れ鏡", "防ぎきるたび8返す"], shita: ["蛇の舌", "毒を受けた相手に赤+3"], neko: ["猫の爪", "気0の赤+4"], soroban: ["算盤", "奥義が2番早くたまる"], furin: ["風鈴", "溜めるたび命+3"], bokuto: ["木刀", "「斬る」「守る」の数+5"],
};
// 言葉。short は札に書く短い印、word は1行の説明
const NAME = { ki: "気", st: "力", po: "毒", ar: "鎧", nx: "次の攻め", iy: "命", ni: "偽物", ey: "目", hn: "変化" };
export const SHORT = { ki: (n) => `気+${n}`, st: (n) => `力+${n}`, po: (n) => `毒${n}`, ar: (n) => `鎧+${n}`, nx: (n) => `次+${n}`, iy: (n) => `命+${n}`, me: (n) => `自傷${n}`, tw: (n) => `力×${n}`, vs: (n) => `赤に+${n}`, al: () => "気を全部", re: (n) => (n ? `${n}返す` : "倍返し"), su: () => "吸う", nu: () => "気を奪う", pi: () => "貫く", x: () => "1回きり", ke: () => "連を保つ", rn: (n) => `連×${n}`, yo: () => "鎧を足す", ax: () => "鎧×2", px: () => "毒×2", pp: (n) => `毒×${n}`, wx: (n) => `次×${n}`, ho: () => "次が残る", nn: () => "次×2", ni: (n) => `偽物+${n}`, nk: (n) => `偽物×${n}`, ns: () => "偽物を使い切る", sm: (n) => `締め${n}`, sk: (n) => `締め×${n}`, wr: () => "鎧を割る", kz: () => "守り半分", ey: (n) => `目+${n}`, ek: (n) => `目×${n}`, kx: (n) => `残り気×${n}`, bt: (n) => `拍へ${n}つ`, pr: (n) => `貫き+${n}`, hn: (n) => `変化+${n}`, hk: (n) => `変化×${n}`, hs: () => "変化を保つ" };
const WORD = { me: (n) => `自分の命-${n}`, tw: (n) => `力が${n}倍のる`, vs: (n) => `相手も赤なら+${n}`, al: (n) => `気を全部使い、1つにつき攻め${n}`, re: (n) => (n ? `相手に${n}の傷を返す` : "来た攻めをそのまま返す"), su: () => "与えた傷だけ命が戻る", nu: (n) => `相手の気を${n}奪う`, pi: () => "守りを貫く", x: () => "決闘で1回きり", ke: () => "連が切れない", rn: (n) => `連の数が${n}倍のる`, yo: (n) => `鎧の数${n > 1 ? `の${n}倍` : ""}を足す`, ax: () => "鎧が2倍", px: () => "相手の毒が2倍", pp: (n) => `相手の毒の${n}倍を足す`, wx: (n) => `次の攻めが${n}倍のる`, ho: () => "次の攻めが消えずに残る", nn: () => "次の攻めが2倍", nk: (n) => `偽物1体につき攻め+${n}`, ns: () => "偽物が全部消える", sm: (n) => `相手に締め${n}`, sk: (n) => `相手の締め1つにつき攻め+${n}`, wr: () => "相手の鎧を全部割る", kz: () => "相手の守りの数を半分にする", ek: (n) => `目1つにつき攻め+${n}`, kx: (n) => `残した気1つにつき、さらに攻め+${n}`, bt: (n) => `拍へ${n}つ進む`, pr: (n) => `防がれた時の傷+${n}`, hk: (n) => `変化1つにつき攻め+${n}`, hs: () => "同じ色でも変化が消えない" };
export const say = ([k, n, w]) => `${w === "!" ? "当たれば" : w === "=" ? "防ぎきれば" : ""}${WORD[k] ? WORD[k](n) : k === "po" ? `相手に毒${n}` : `${NAME[k]}+${n}`}`;
export const tell = (c) => ops(c).map(say);
// 言葉の意味。選んだ札に出てくるものだけ見せる
export const GLOSS = { ki: "気: 赤い札を使う元手", st: "力: 決闘の間、赤の数に足される", po: `毒: 毎番、その数だけ命がへる。鎧も${MELT}溶ける`, ar: "鎧: 受ける傷を肩代わり", nx: "次の攻め: 次に出す赤へ1回だけ足される", ren: `連: 赤を続けた回数（${RENMAX}まで）。1回につき攻め+${REN}。防ぎきられたら切れる`, ni: `偽物: 傷を受ける番、1体が消えて傷も毒も半分。傷は最低でも${FAKE}減る（${TOP.ni}体まで）`, sm: `締め: 1つにつき相手の赤と青の数-1（${TOP.sm}まで）`, ey: `目: 1つにつき赤+1。相手が同じ色を続けるたび、1つにつき${EYE}の傷（${TOP.ey}つまで）`, bt: `拍: ${BEAT}番ごと。赤と青の数が2倍`, hn: `変化: 前と違う色で+1（${TOP.hn}まで）。1つにつき赤と青+${HEN}。同じ色で0に` };
export const gloss = (c) => [...new Set(ops(c).map(([k]) => ({ tw: "st", yo: "ar", ax: "ar", px: "po", pp: "po", wx: "nx", ho: "nx", nn: "nx", ke: "ren", rn: "ren", nk: "ni", ns: "ni", sk: "sm", ek: "ey", hk: "hn", hs: "hn" }[k] || k)))].filter((k) => GLOSS[k]).map((k) => GLOSS[k]);
// 札の軸。山札と合うかの目印に使う
const AX = { st: "力", tw: "力", po: "毒", px: "毒", pp: "毒", ar: "鎧", yo: "鎧", ax: "鎧", nx: "溜め撃ち", wx: "溜め撃ち", ho: "溜め撃ち", nn: "溜め撃ち", ke: "連", rn: "連", re: "返し", ni: "偽物", nk: "偽物", sm: "締め", sk: "締め", kz: "大技", ey: "目", ek: "目", kx: "水", bt: "拍", pr: "貫き", pi: "貫き", hn: "変化", hk: "変化", hs: "変化" };
export const axis = (id, cls) => [...new Set([...CARDS[id].ops.map(([k]) => AX[k]), cls === "mukuro" && CARDS[id].t === "d" && "鎧", cls === "kaji" && (CARDS[id].t === "a" ? CARDS[id].cost > 1 : CARDS[id].ops.some(([k, n]) => k === "ki" && n > 2)) && "大技", cls === "kapa" && CARDS[id].ops.some(([k]) => k === "ki") && "水"].filter(Boolean))]; // 骸なら、青はどれも鎧になる
export const fit = (D, id, cls) => { const A = axis(id, cls); let best = null; for (const a of A) { const n = D.filter((c) => axis(c.id, cls).includes(a)).length + (LEADER[cls].way === a ? 1 : 0); if (n > 1 && (!best || n > best[1])) best = [a, n]; } return best; };
export const suits = (D, x, cls) => { const W = { hiuchi: "力", tsubo: "毒", shita: "毒", kame: "鎧", kagami: "返し" }[x]; return W ? D.filter((c) => axis(c.id, cls).includes(W)).length + (LEADER[cls].way === W ? 1 : 0) > 1 : x === "neko" ? D.filter((c) => CARDS[c.id].t === "a" && !CARDS[c.id].cost).length > 2 : x === "bokuto" ? D.filter((c) => c.id === "kiru" || c.id === "mamoru").length > 3 : false; };
const side = (p, n) => { const has = (k) => p.rel.includes(k), hp = LEADER[p.cls].hp[0] + LEADER[p.cls].hp[1] * (n - 1) + (has("ema") ? 14 : 0); return { cls: p.cls, rel: p.rel, max: hp, hp, ki: KI + (has("hyotan") ? 2 : 0), st: has("hiuchi") ? 2 : 0, po: 0, ar: has("kame") ? 12 : 0, nx: 0, ren: 0, ni: p.cls === "tanu" ? 1 : 0, sm: 0, ey: p.cls === "moku" ? 2 : 0, bt: 0, hn: 0, was: "", ult: 0, paid: 0, hand: [], deck: p.deck.map((c) => ({ ...c })), disc: [], act: null }; };
export class Bout {
  constructor(P, r, n = 1) {
    Object.assign(this, { r, n, turn: 1, over: -1, sd: P.map((p) => side(p, n)) }); this.need = P.map((p) => ULT - (p.rel.includes("soroban") ? 2 : 0)); for (const i of [0, 1]) if (P[i].rel.includes("tsubo")) this.sd[1 - i].po++;
    for (const x of this.sd) { this.mix(x.deck); const g = x.deck.filter((c) => CARDS[c.id].r === "g"); if (g.length) { x.deck = x.deck.filter((c) => !g.includes(c)); for (const c of g) x.deck.splice(Math.max(0, x.deck.length - Math.floor(r() * 9)), 0, c); } this.fill(x); }
  }
  mix(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(this.r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } }
  // 手札を戻す。赤と青がいつも1枚は手にあるように引く
  fill(x) {
    const top = HAND + (x.rel.includes("tabi") ? 1 : 0), T = (c) => CARDS[c.id].t; while (x.hand.length < top) {
      if (!x.deck.length) { if (!x.disc.length) break; x.deck = x.disc; x.disc = []; this.mix(x.deck); } const lack = ["a", "d"].filter((t) => !x.hand.some((c) => T(c) === t)); let k = -1;
      if (lack.length && x.hand.length >= top - lack.length) { const t = lack[0]; k = x.deck.findLastIndex((c) => T(c) === t); if (k < 0) { const z = x.disc.findIndex((c) => T(c) === t); if (z >= 0) { x.hand.push(...x.disc.splice(z, 1)); continue; } } } x.hand.push(...x.deck.splice(k < 0 ? x.deck.length - 1 : k, 1));
    }
  }
  can(i, a) { const x = this.sd[i]; if (this.over >= 0) return false; if (a === "tame") return true; if (a === "ult") return x.ult >= this.need[i]; const c = x.hand.find((c) => c.u === a); return !!c && CARDS[c.id].cost <= x.ki; }
  // 出すもの。a は札の番号、"tame"(溜める)、"ult"(奥義)
  what(i, a) { const x = this.sd[i]; if (a === "tame") return { t: "c", n: 0, cost: 0, ops: [["ki", TAME, ""], ...(x.rel.includes("taiko") ? [["st", 1, ""]] : [])] }; if (a === "ult") return { ...LEADER[x.cls].ult, cost: 0 }; const c = x.hand.find((c) => c.u === a); return { t: CARDS[c.id].t, n: num(c), cost: CARDS[c.id].cost, ops: ops(c), c }; }
  // その札の、いまの数の内わけ。vs は相手の色
  parts(i, w, vs) {
    const x = this.sd[i], o = this.sd[1 - i], has = (k) => x.rel.includes(k), v = (k, z = 0) => { const q = w.ops.find((q) => q[0] === k); return q ? q[1] : z; }, L = [["", w.n]], put = (s, n) => n && L.push([s, n]); if (w.t === "c") return []; if (has("bokuto") && ["kiru", "mamoru"].includes(w.c?.id)) put("木刀", 5); if (x.cls === "nue") put("変化", (x.was && x.was !== w.t ? Math.min(TOP.hn, x.hn + 1) : v("hs") ? x.hn : 0) * HEN); const bind = () => { if (x.sm) put("締め", -Math.min(x.sm, L.reduce((a, [, n]) => a + n, 0))); return L; }; if (w.t === "d") { if (has("tessen")) put("鉄扇", 3); return w.n > 98 ? L : bind(); }
    put("気", v("al") * x.ki); put("力", x.st * v("tw", 1)); put("次の攻め", x.nx * v("wx", 1)); if (x.cls === "kitsune") put("連", x.ren * REN * v("rn", 1)); put("鎧", x.ar * v("yo")); put("毒", o.po * v("pp")); put("偽物", x.ni * v("nk")); put("締めた分", o.sm * v("sk")); put("目", x.ey * (v("ek") + 1)); if (x.cls === "nue") put("変化の分", x.hn * v("hk")); if (x.cls === "kapa" || v("kx")) put("残り気", Math.max(0, x.ki - w.cost) * (v("kx") + (x.cls === "kapa" ? 1 : 0))); if (x.cls === "kaji" && w.cost > 1) put("大技", HEAVY); if (has("toishi")) put("砥石", 2); if (has("shita") && o.po) put("蛇の舌", 3); if (has("neko") && !w.cost) put("猫の爪", 4); if (has("hannya") && x.hp <= x.max / 2) put("般若", 5); if (vs === "a") put("赤", v("vs")); return bind();
  }
  power(i, w, vs) { const n = this.parts(i, w, vs).reduce((a, [, n]) => a + n, 0); const z = this.beat(i) && w.t !== "c" && n < 99 ? 2 : 1; return w.t === "a" ? Math.round(n * z * moon(this.turn)) : Math.round(n * z); }
  // 芳一の拍。3番ごと
  beat(i) { return this.sd[i].cls === "biwa" && this.sd[i].bt === BEAT - 1; }
  // 2人が出したものをぶつける。画面のために、何が起きたかを返す
  clash(A) {
    const S = this.sd, W = A.map((a, i) => this.what(i, a)), P = W.map((w, i) => this.power(i, w, W[1 - i].t)), R = [0, 1].map((i) => ({ a: typeof A[i] === "string" ? A[i] : "card", c: W[i].c ? { id: W[i].c.id, up: W[i].c.up } : null, t: W[i].t, n: P[i], dmg: 0, ar: 0, psn: 0, back: 0, block: false, ev: [] }));
    W.forEach((w, i) => { const x = S[i]; x.ki -= w.ops.some(([k]) => k === "al") ? x.ki : w.cost; if (w.c) { x.hand.splice(x.hand.indexOf(w.c), 1); if (!w.ops.some(([k]) => k === "x")) x.disc.push(w.c); } if (A[i] === "ult") x.ult = 0; else x.ult = Math.min(this.need[i], x.ult + 1); });
    const back = [0, 0]; for (const i of [0, 1]) {
      const o = 1 - i, x = S[i]; if (W[o].t === "a") { const op = (k) => W[o].ops.find((q) => q[0] === k)?.[1] || 0, half = W[i].t === "d" && op("kz") ? 0.5 : 1, g = W[i].t === "c" || (W[i].t === "d" && op("pi")) ? 0 : Math.round(P[i] * half), clean = Math.max(0, P[o] - g), poke = (W[i].t === "d" ? op("pr") : 0) + (S[o].cls === "kubi" ? Math.round(P[o] * SPIKE) : 0); let raw = P[i] > 98 ? clean : Math.max(clean, Math.min(P[o], poke)); if (raw && x.ni) { x.ni--; raw = Math.max(0, Math.min(Math.ceil(raw / 2), raw - FAKE)); R[i].ev.push(["fake"]); } const s = Math.min(x.ar, raw); x.ar -= s; R[i].ar = s; R[i].dmg = raw - s; R[i].block = W[i].t === "d" && clean === 0; if (R[i].block) back[o] += (x.rel.includes("kagami") ? 8 : 0) + W[i].ops.reduce((a, [k, n]) => a + (k === "re" ? n || P[o] : 0), 0); }
      if (x.cls === "mukuro" && W[i].t === "d") { const left = Math.min(20, Math.max(0, P[i] - (W[o].t === "a" ? P[o] : 0))); if (left) { x.ar += left; R[i].ev.push(["ar", left]); } }
    }
    // 色のならびで動く仕組み。百目の目、鵺の変化、芳一の拍
    W.forEach((w, i) => { const x = S[i], o = S[1 - i], same = o.was === W[1 - i].t; if (x.ey && same) { back[1 - i] += x.ey * EYE; R[i].ev.push(["gaze", x.ey * EYE]); } if (x.cls === "nue") { if (x.was && x.was !== w.t) x.hn = Math.min(TOP.hn, x.hn + 1); else if (x.was && !w.ops.some(([k]) => k === "hs")) x.hn = 0; } if (x.cls === "biwa") x.bt = (x.bt + 1) % BEAT; }); W.forEach((w, i) => { S[i].was = w.t; });
    const faked = R.map((r) => r.ev.some(([k]) => k === "fake")), psn = S.map((x, i) => (faked[i] ? Math.ceil(x.po / 2) : x.po)), add = (i, k, n) => { const x = S[i], o = S[1 - i], e = R[i].ev; if (k === "ki") { x.ki = Math.min(KIMAX, x.ki + n); e.push([k, n]); } else if (k === "st") { x.st += n; e.push([k, n]); } else if (k === "ar") { x.ar += n; e.push([k, n]); } else if (k === "nx") { x.nx += n; e.push([k, n]); } else if (k === "iy") { const h = Math.min(n, x.max - x.hp); if (h > 0) { x.hp += h; e.push([k, h]); } } else if (k === "me") { x.hp -= n; e.push([k, n]); } else if (k === "po") { o.po += n; e.push([k, n]); } else if (k === "nu") { const m = Math.min(n, o.ki); if (m) { o.ki -= m; x.ki = Math.min(KIMAX, x.ki + m); e.push([k, m]); } } else if (k === "su") { add(i, "iy", R[1 - i].dmg); } else if (["ni", "ey", "hn"].includes(k)) { const m = Math.min(n, TOP[k] - x[k]); if (m > 0) { x[k] += m; e.push([k, m]); } } else if (k === "sm") { const m = Math.min(n, TOP.sm - o.sm); if (m > 0) { o.sm += m; e.push([k, m]); } } else if (k === "ns") x.ni = 0; else if (k === "wr") { if (o.ar) { o.ar = 0; e.push([k, 1]); } } else if (k === "bt") { x.bt = Math.min(BEAT - 1, x.bt + n); e.push([k, n]); } else if (k === "ax") { if (x.ar) { e.push(["ar", x.ar]); x.ar *= 2; } } else if (k === "px") { if (o.po) { e.push(["po", o.po]); o.po *= 2; } } else if (k === "nn") { if (x.nx) { e.push(["nx", x.nx]); x.nx *= 2; } } };
    for (const i of [0, 1]) { const x = S[i], w = W[i], hit = R[1 - i].dmg + R[1 - i].ar > 0; if (w.t === "a" && !w.ops.some(([k]) => k === "ho")) x.nx = 0; x.ren = w.t === "a" ? (R[1 - i].block ? 0 : faked[1 - i] ? x.ren : Math.min(RENMAX, x.ren + 1)) : w.ops.some(([k]) => k === "ke") ? x.ren : 0; for (const [k, n, q] of w.ops) if (q === "" || (q === "!" && hit) || (q === "=" && R[i].block)) add(i, k, n); if (R[i].block) { add(i, "ki", 1); if (x.rel.includes("kawa")) add(i, "iy", 4); } if (w.t === "c") { if (x.cls === "tengu") add(i, "nx", 4); if (x.cls === "tanu") add(i, "ni", 1); if (x.rel.includes("furin")) add(i, "iy", 3); } if (x.cls === "kumo" && w.t === "a") add(i, "po", 1); if (x.cls === "hebi" && w.t === "a" && hit) add(i, "sm", 1); if (x.cls === "oni" && R[i].dmg) add(i, "st", 1); }
    for (const i of [0, 1]) { const x = S[i], q = R[i]; q.psn = psn[i]; q.back = back[i]; if (q.psn) x.ar = Math.max(0, x.ar - MELT); x.hp -= q.dmg + q.back + q.psn; if (x.hp <= 0 && x.rel.includes("rokumon") && !x.paid) { x.hp = 1; x.paid = 1; q.ev.push(["saved"]); } q.hp = Math.max(0, x.hp); }
    const [a, b] = S; if (a.hp <= 0 || b.hp <= 0) this.over = a.hp === b.hp ? +(this.r() < 0.5) : +(b.hp > a.hp); else { this.turn++; S.forEach((x) => this.fill(x)); } return R;
  }
}
export const moon = (t) => (t < MOON ? 1 : 1 + 0.25 * (t - MOON + 1));
export const mock = (d) => Object.assign(Object.create(Bout.prototype), { sd: [{ ...d.sd[0], hand: d.hand }, { ...d.sd[1], hand: [] }], turn: d.turn, need: d.need, over: -1 });
// 山札の軸ごとの枚数。多い順
export const tally = (D, cls) => { const N = {}; for (const c of D) for (const a of axis(c.id, cls)) N[a] = (N[a] || 0) + 1; return Object.entries(N).sort((a, b) => b[1] + (b[0] === LEADER[cls].way) * 0.5 - a[1] - (a[0] === LEADER[cls].way) * 0.5); };
