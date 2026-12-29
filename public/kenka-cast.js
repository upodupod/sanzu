// 喧嘩札の、あとから加わった8人。札と、専用の仕組み。名前や色は cast.js
import { CAST } from "./cast.js";
// 書き方は kenka-core.js の LIST と同じ
export const MORE = `konoha|木の葉打ち|tanu|s|a|0|6|
bunshin|葉分身|tanu|s|c|0|0|ki1 ni1
migawari|身代わり|tanu|s|d|0|7|=ni1
hayashi|狸囃子|tanu|n|c|0|0|ki2 nx4
haraudo|腹鼓|tanu|n|a|1|9|!ni1
bakekawa|化けの皮|tanu|n|d|0|6|ni1
sougaka|総がかり|tanu|n|a|1|6|nk3
dorobune|泥舟|tanu|n|d|1|14|=ni1
tsubute|石つぶて|tanu|n|a|0|5|nk1
jibaku|自爆狸|tanu|r|a|1|9|nk7 ns
kakure|隠れ蓑|tanu|r|c|0|0|ki2 ni1 iy3
sandan|三段化け|tanu|r|d|1|12|ni2
chagama|茶釜|tanu|r|a|2|14|nk3
machi808|八百八町|tanu|g|c|0|0|ki3 ni3 nx6 x
nyudo|大入道|tanu|g|a|2|17|nk5
maki|巻きつく|hebi|s|a|0|6|!sm1
obane|尾打ち|hebi|s|a|1|10|
uroko|鱗|hebi|s|d|0|7|=sm1
nijiri|にじり寄る|hebi|n|c|0|0|ki2 sm1
shimeko|締め殺し|hebi|n|a|1|7|sk2
toguro|とぐろ|hebi|n|d|0|7|=sm2
hoiki|炎の息|hebi|n|a|1|11|
kanekaku|鐘隠れ|hebi|n|d|1|14|sm1
marunomi|丸呑み|hebi|n|a|2|14|!iy7
koibumi|恋文|hebi|r|c|0|0|ki2 sm2
yakubi|八つの首|hebi|r|a|2|12|sk3
nuke|ぬけ殻|hebi|r|d|0|9|iy4
nigasan|逃がさぬ|hebi|r|a|0|7|!sm2
dojo|道成寺|hebi|g|c|0|0|ki2 sm4 st1 x
karin|火輪|hebi|g|a|3|21|sk4
tsuchi|槌打ち|kaji|s|a|0|6|
otsuchi|大槌|kaji|s|a|2|13|
fuigo|ふいご|kaji|s|c|0|0|ki3
iwaoko|岩おこし|kaji|n|d|0|8|=ki1
yakiire|焼き入れ|kaji|n|c|0|0|ki2 st1
uchiwari|打ち割り|kaji|n|a|1|9|!wr
iwakabe|岩壁|kaji|n|d|1|16|
hinoko|火の粉|kaji|n|a|0|5|ki1
jigane|地金|kaji|n|c|0|0|ki2 ar4
jinari|地鳴り|kaji|r|a|2|12|kz
uchikita|打ち鍛え|kaji|r|c|0|0|ki2 st2
hyakuren|百連打|kaji|r|a|2|11|tw3
iwayoroi|岩の鎧|kaji|r|d|1|13|ar5
inseki|隕石|kaji|g|a|3|24|kz
katana100|百本刀|kaji|g|c|0|0|ki5 nx10 x
nirami|睨み|moku|s|a|0|6|
okime|目を置く|moku|s|c|0|0|ki2 ey1
mikiri|見切り|moku|s|d|0|7|=ey1
kousen|光線|moku|n|a|1|7|ek1
ganriki|眼力|moku|n|a|0|5|!nu1
mimawa|見回す|moku|n|c|0|0|ki3
mabuta|まぶた|moku|n|d|0|8|=ki1
yokome|横目|moku|n|a|1|8|!ey1
mekura|目くらまし|moku|n|d|1|15|
hyakume|百の目|moku|r|c|0|0|ki1 ey2
taba|束ね光線|moku|r|a|2|12|ek2
senri|千里眼|moku|r|d|0|8|ey1
ishime|石の眼|moku|r|a|1|10|!nu2
tenme|天眼|moku|g|c|0|0|ki2 ey4 x
mandara|曼荼羅|moku|g|a|3|21|ek3
mizude|水鉄砲|kapa|s|a|0|5|
sara|皿に水|kapa|s|c|0|0|ki3
koura|甲羅|kapa|s|d|0|8|
suiryu|水流|kapa|n|a|1|8|!ki1
nagasu|押し流す|kapa|n|a|1|9|!nu1
uzu|渦|kapa|n|d|0|7|=ki2
kyuri|胡瓜|kapa|n|c|0|0|ki2 iy4
harite|張り手|kapa|n|a|0|6|
taki|滝|kapa|n|d|1|14|ki1
tameike|ため池|kapa|r|c|0|0|ki4
teppou|鉄砲水|kapa|r|a|2|11|kx2
shiriko|尻子玉|kapa|r|a|1|9|!nu2
sumou|大相撲|kapa|r|a|0|8|
bakufu|大瀑布|kapa|g|a|2|15|kx3
ryujin|竜神の皿|kapa|g|c|0|0|ki6 iy6 x
bachi|撥|biwa|s|a|0|6|
kyomon|経文|biwa|s|d|0|7|
choushi|調子取り|biwa|s|c|0|0|ki2 bt1
kakinara|かき鳴らし|biwa|n|a|1|9|
hibiki|響き|biwa|n|a|1|8|!st1
aima|間|biwa|n|c|0|0|ki2 nx3
mimifusa|耳ふさぎ|biwa|n|d|0|8|=ki1
hayabiki|早弾き|biwa|n|a|0|5|bt1
okyo|お経|biwa|n|d|1|13|iy3
dankyoku|段の曲|biwa|r|a|2|15|
ranjo|乱声|biwa|r|c|0|0|ki2 st1 bt1
shingyo|般若心経|biwa|r|d|0|8|bt1
zankyo|残響|biwa|r|a|1|9|bt2
daion|大音声|biwa|g|a|3|23|
dannoura|壇ノ浦|biwa|g|c|0|0|ki3 st2 bt2 x
nobasu|首をのばす|kubi|s|a|0|7|pr2
nameru|なめる|kubi|s|a|1|9|!iy2
sodetate|袖の盾|kubi|s|d|0|7|
kubimaki|首を巻く|kubi|n|d|0|8|=ki1
togariha|とがり歯|kubi|n|a|1|10|!iy4
yofuke|夜ふかし|kubi|n|c|0|0|ki2 st2
tokubi|遠首|kubi|n|a|1|10|pr4
andon|行灯|kubi|n|c|0|0|ki2 iy3
kubifuri|首ふり|kubi|n|a|0|7|pr3
byobu|屏風|kubi|n|d|1|15|
futakubi|二つ首|kubi|r|a|2|16|pr7
nukekubi|抜け首|kubi|r|a|1|11|pr3 su
nekubi|寝首かき|kubi|r|a|0|8|pr3 !nu1
kubinage|首投げ|kubi|r|d|1|13|=re10
nanakubi|七つ首|kubi|g|a|3|22|pr12 su
tsukiyo|月夜|kubi|g|c|0|0|ki3 st3 iy6 x
sarutsume|猿の爪|nue|s|a|0|6|
torakiba|虎の牙|nue|s|a|1|9|
hebikawa|蛇の皮|nue|s|d|0|7|
kemuri|化け煙|nue|n|c|0|0|ki2 hn1
kurokumo|黒雲|nue|n|c|0|0|ki3
tobikaka|飛びかかる|nue|n|a|1|7|hk1
hebio|蛇の尾|nue|n|a|0|4|!po1
kegawa|獣の毛皮|nue|n|d|0|7|hn1
toboe|遠吠え|nue|n|c|0|0|ki1 st1 hn1
torakama|虎の構え|nue|n|d|1|14|hs
raiju|雷獣|nue|r|a|2|12|hk2
sanmi|三位一体|nue|r|a|1|9|hn1
kan|獣の勘|nue|r|d|0|9|hs ki1
yonaki|夜鳴き|nue|r|c|0|0|ki2 st2 hs
inazuma|稲妻|nue|g|a|3|21|hk3
anun|暗雲|nue|g|c|0|0|ki4 hn3 nx6 x`;
const LEAD = {
  tanu: { bars: [3, 4, 3], hp: [45, 14], way: "偽物", line: "偽物に傷を押しつける", trait: "黄を出すたび偽物+1（3体まで）。傷を受ける番、1体が消えて傷が半分。初めに1体", start: ["konoha", "konoha", "bunshin", "migawari"], ult: ["八百八狸", "a", 13, "nk4"] },
  hebi: { bars: [3, 3, 3], hp: [55, 16], way: "締め", line: "締めつけて攻めを弱らせる", trait: "当てるたび相手に締め+1。締め1つで相手の赤と青-1（6まで）", start: ["maki", "maki", "uroko", "obane"], ult: ["八岐大蛇", "a", 13, "sk2"] },
  kaji: { bars: [5, 3, 3], hp: [44, 13], way: "大技", line: "重い一撃で叩きつぶす", trait: "気を2つ以上使う赤の数+10", start: ["tsuchi", "otsuchi", "otsuchi", "fuigo"], ult: ["天地崩し", "a", 17, "kz"] },
  moku: { bars: [3, 3, 4], hp: [49, 14], way: "目", line: "同じ手を続けた相手を射抜く", trait: "目1つにつき赤+1。相手が同じ色を続けるたび、1つにつき2の傷", start: ["nirami", "nirami", "okime", "mikiri"], ult: ["千の眼", "a", 13, "ey1"] },
  kapa: { bars: [4, 3, 4], hp: [41, 12], way: "水", line: "気をためこむほど強い", trait: "使わずに残した気1つにつき赤+1", start: ["mizude", "mizude", "sara", "koura"], ult: ["大津波", "a", 16, "kx1"] },
  biwa: { bars: [4, 4, 2], hp: [38, 12], way: "拍", line: "3番ごとの大当たり", trait: "3番ごとの「拍」で、赤と青の数が2倍", start: ["bachi", "bachi", "kyomon", "choushi"], ult: ["平家の亡霊", "a", 17, "bt2"] },
  kubi: { bars: [4, 2, 3], hp: [58, 17], way: "貫き", line: "止められても噛みつく", trait: "赤を止められても、数の半分が必ず傷", start: ["nobasu", "nobasu", "nameru", "sodetate"], ult: ["うねり首", "a", 16, "pr8"] },
  nue: { bars: [4, 4, 3], hp: [48, 15], way: "変化", line: "毎番、色を変えて強くなる", trait: "前と違う色で変化+1（3まで）。変化1つで赤と青+3。同じ色で0に", start: ["sarutsume", "torakiba", "hebikawa", "kemuri"], ult: ["百鬼の遠吠え", "a", 15, "hn3"] },
};
const cut = (s) => { const [, k, n] = s.match(/^([a-z]+)(\d*)$/); return [k, n === "" ? 1 : +n, ""]; };
export const JOIN = Object.fromEntries(Object.entries(LEAD).map(([k, q]) => [k, { ...CAST[k], ...q, ult: { name: q.ult[0], t: q.ult[1], n: q.ult[2], ops: q.ult[3].split(" ").map(cut) } }]));
// 専用の仕組みの上限
export const TOP = { ni: 3, sm: 6, ey: 5, hn: 3 }, EYE = 2, HEN = 3, BEAT = 3, SPIKE = 0.5, HEAVY = 10, FAKE = 8;
