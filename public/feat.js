// 実績と、そのごほうびの「札の裏」。3つのゲームで共通。記録はこのスマホの中だけに残る
// g: どのゲーム、n: 名前、t: 条件、b: もらえる札の裏
export const FEAT = {
  hatsu: { g: "oni", n: "初上がり", t: "1回上がる" },
  isc: { g: "oni", n: "猪鹿蝶", t: "猪鹿蝶で上がる" },
  nitan: { g: "oni", n: "赤と青", t: "赤短と青短を両方そろえて上がる" },
  hashi: { g: "oni", n: "花見と月見", t: "花見酒と月見酒を両方そろえて上がる", b: "sakura" },
  shiko: { g: "oni", n: "四光", t: "四光か雨四光で上がる" },
  goko: { g: "oni", n: "五光", t: "五光で上がる", b: "hyaku" },
  yon: { g: "oni", n: "役づくし", t: "役を4つ以上そろえて上がる" },
  koi3: { g: "oni", n: "欲張り", t: "こいこい3回のあとに上がる" },
  haya: { g: "oni", n: "早上がり", t: "手札を5枚以上残して上がる" },
  d50: { g: "oni", n: "大一番", t: "1回の上がりで50以上" },
  d120: { g: "oni", n: "一撃必殺", t: "1回の上がりで120以上" },
  noro: { g: "oni", n: "呪い殺し", t: "上がり以外の痛みでとどめ", b: "kumo" },
  kiri: { g: "oni", n: "崖っぷち", t: "命5以下で勝つ" },
  man: { g: "oni", n: "無傷", t: "命が満タンのまま勝つ" },
  lv: { g: "oni", n: "極めた一品", t: "お守り1つを一番上のレベルにして勝つ" },
  hako: { g: "oni", n: "お守り道楽", t: "お守り10個を持って勝つ" },
  duel: { g: "oni", n: "果たし合い", t: "スマホ2台の対戦で勝つ" },
  n1: { g: "oni", n: "六人抜き", t: "6人抜き「やさしい」を制す", b: "kitsune" },
  n2: { g: "oni", n: "六人抜き 弐", t: "6人抜き「ふつう」を制す", b: "dokuro" },
  n3: { g: "oni", n: "六人抜き 鬼", t: "6人抜き「鬼」を制す", b: "kabuto" },
  h3: { g: "oni", n: "地獄の三丁目", t: "6人抜き 地獄3丁目を制す" },
  h8: { g: "oni", n: "地獄の底", t: "6人抜き 地獄8丁目を制す" },
  hi: { g: "oni", n: "今日の主役", t: "今日の6人抜きを全員抜き", b: "nami" },
  roku: { g: "oni", n: "六人の顔役", t: "6人のリーダーで6人抜きを制す" },
  zen: { g: "oni", n: "十三の制", t: "13人全員で6人抜きを制す" },
  ka1: { g: "michi", n: "川を渡った", t: "3つの層を踏破する", b: "tengu" },
  hitori: { g: "michi", n: "一人旅", t: "1人で踏破する" },
  futari: { g: "michi", n: "道連れ", t: "2人で踏破する" },
  nushi: { g: "michi", n: "主狩り", t: "層の主を8体ぜんぶたおす" },
  c5: { g: "michi", n: "五丁目", t: "地獄の五丁目を越える" },
  c10: { g: "michi", n: "地獄の底", t: "地獄の十丁目を越える" },
  hana: { g: "michi", n: "大花火", t: "1回の放つで5000以上 2人の旅は20000以上" },
  mamo: { g: "michi", n: "鉄の守り", t: "1度も傷つかずに戦いに勝つ" },
  cho: { g: "michi", n: "妖怪博士", t: "妖怪帳をぜんぶ埋める" },
  t1: { g: "tama", n: "初勝利", t: "1回勝つ", s: (R) => R.w > 0 },
  t10: { g: "tama", n: "十人斬り", t: "合わせて10回勝つ", s: (R) => R.w >= 10 },
  t50: { g: "tama", n: "五十人斬り", t: "合わせて50回勝つ", s: (R) => R.w >= 50 },
  t3: { g: "tama", n: "止まらない", t: "同じリーダーで3連勝", s: (R) => R.b >= 3 },
  t6: { g: "tama", n: "六人の使い手", t: "6人のリーダーで1回ずつ勝つ", s: (R) => R.k >= 6 },
  tag: { g: "tama", n: "背中合わせ", t: "魂撃ちの2対2で勝つ" },
  o1: { g: "tama", n: "鬼退治", t: "CPU「鬼」に勝つ" },
  o4: { g: "tama", n: "鬼の四段", t: "鬼4に勝つ" },
  o8: { g: "tama", n: "鬼より強い", t: "鬼8に勝つ" },
  th: { g: "tama", n: "今日の一番", t: "今日の魂撃ちで勝つ" },
  san: { g: "tama", n: "三途参り", t: "今日の3つを同じ日に全部制す" },
  top: { g: "tama", n: "修羅の顔", t: "リーダー1人を段位「修羅」に", s: (R) => R.x >= 20 },
};
export const GAME = { oni: "鬼札", michi: "道連れ", tama: "対戦" }, LAST = 20; // LAST: 札の裏「極」に要る数
const get = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
export const got = () => { const o = get("sanzu-feat"); return o && typeof o === "object" ? o : {}; }, count = () => Object.keys(got()).filter((k) => FEAT[k]).length;
let tell = () => {}; export const onfeat = (f) => (tell = f);
// 達成。はじめての物だけ記録して知らせる
export function hit(...L) { const o = got(), N = [...new Set(L.flat())].filter((k) => FEAT[k] && !o[k]); if (!N.length) return []; const was = count(); for (const k of N) o[k] = 1; set("sanzu-feat", o); for (const k of N) tell(FEAT[k]); if (was < LAST && count() >= LAST) tell({ n: `実績${LAST}個`, t: "", b: "kiwami" }); return N; }
// 札の裏。どの実績でもらえるか
export const WHERE = { ...Object.fromEntries(Object.entries(FEAT).filter(([, q]) => q.b).map(([k, q]) => [q.b, k])), kiwami: LAST };
export const has = (b) => b === "oni" || (b === "kiwami" ? count() >= LAST : !!got()[WHERE[b]]);
export const worn = () => { const b = get("sanzu-ura"); return typeof b === "string" && has(b) ? b : "oni"; }, wear = (b) => has(b) && set("sanzu-ura", b);

/* ---- 条件の見わけ ---- */
// 上がり。w: 役と点、koi: この局のこいこい、left: 残りの手札
export function agari({ w, koi = 0, left = 0 }) { const k = new Set(w.L.map((y) => y.k)), q = (c, id) => c && id; return ["hatsu", q(k.has("isc"), "isc"), q(k.has("aka") && k.has("ao"), "nitan"), q(k.has("sake8") && k.has("sake28"), "hashi"), q(k.has("shiko") || k.has("ame"), "shiko"), q(k.has("goko"), "goko"), q(k.size > 3, "yon"), q(koi > 2, "koi3"), q(left > 4, "haya"), q(w.dmg >= 50, "d50"), q(w.dmg >= 120, "d120")].filter(Boolean); }
// 勝負に勝った。me: 自分、top: お守りの一番上のレベル
export const win = ({ life, max, ch, lv }, top) => [life <= 5 && "kiri", life >= max && "man", [...ch].some((c) => lv[c] >= top) && "lv", [...ch].length > 9 && "hako"].filter(Boolean);
// 6人抜き。lvl: 強さの番号、deep: 地獄の深さ、crown: リーダーごとの制の印
export const trip = (lvl, crown = {}, deep = 0) => { const n = Object.keys(crown).length; return ["n1", lvl > 0 && "n2", lvl > 1 && "n3", deep > 2 && "h3", deep > 7 && "h8", n > 5 && "roku", n > 12 && "zen"].filter(Boolean); };
// 対戦(魂撃ちと鬼札のスマホ2台)の通算から。満たした物を返す
export const total = (B) => { const R = sums(B); return Object.keys(FEAT).filter((k) => FEAT[k].s?.(R)); };
const sums = (B) => { const L = Object.values(B || {}), sum = (k) => L.reduce((a, q) => a + (+q[k] || 0), 0), most = (k) => Math.max(0, ...L.map((q) => +q[k] || 0)); return { w: sum("w"), b: most("b"), k: L.filter((q) => +q.w > 0).length, x: most("x") }; };
