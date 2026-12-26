// ツギハギ: 同じ化け物の、覚えている所だけを描く。最後に縫い合わせる。
import { rng } from "./mukuro.js";
const BEASTS = [
  ["冷蔵庫の奥にいるもの", "目が、多すぎた", "卵をだいじに抱いていた", "霜で床にくっついていた"],
  ["終電のあとの車掌", "顔が時計だった", "腕が4本、ぜんぶ吊り革をにぎっていた", "線路をはいていた"],
  ["押し入れの先に住む人", "口の中に、もうひとつ顔があった", "布団でできていた", "足が、うしろ向きだった"],
  ["夜だけの隣人", "首が窓まで伸びていた", "ゴミ袋を着ていた", "靴が、6つあった"],
  ["既読をつけるもの", "顔が画面のように光っていた", "指が、ひじより長かった", "コードの根が生えていた"],
  ["傘立てに残ったもの", "頭が傘で、目はひとつ", "びしょぬれの毛だらけ", "長靴は片方だけ"],
  ["給食室の最後の当番", "鍋をかぶっていた", "おなかに大きな口があった", "足がお玉だった"],
  ["呼んでいない誕生日の客", "三角帽子の下に、何もなかった", "体からろうそくが生えていた", "ケーキを踏んでいた"],
  ["13階のボタンを押すもの", "天井に頭がめりこんでいた", "おなかにボタンが並んでいた", "足が、床の下まで続いていた"],
  ["洗濯機の中のもの", "耳が靴下だった", "ぐるぐるにねじれていた", "泡から爪だけ出ていた"],
  ["田んぼに立っていたもの", "口が縫ってあった", "腕をまっすぐ横に伸ばしていた", "一本足で、根が生えていた"],
  ["閉店後の着ぐるみ", "笑ったまま、目だけ動いた", "背中のチャックから手が出ていた", "中の人の足が見えていた"],
  ["観覧車から降りない客", "髪が風もないのに横へ流れていた", "シートベルトが体に刺さっていた", "足が、風船だった"],
  ["写真にだけ写る人", "顔が、ぶれていた", "肩に、だれかの手がのっていた", "足が、うすくなっていた"],
];
const SEC = 75, COLORS = 5, WIDTHS = 3, PW = 360, PH = 220;

export function cleanStrokes(a) {
  if (!Array.isArray(a)) return [];
  let left = 9000; const out = [];
  for (const s of a.slice(0, 500)) {
    if (!s || !Array.isArray(s.p) || !(s.c >= 0 && s.c < COLORS) || !(s.w >= 0 && s.w < WIDTHS)) continue;
    const p = s.p.slice(0, Math.min(3000, left, s.p.length) & ~1);
    if (p.length < 2 || !p.every(Number.isFinite)) continue;
    left -= p.length;
    out.push({ c: s.c | 0, w: s.w | 0, p: p.map((v, i) => Math.round(Math.max(-20, Math.min((i % 2 ? PH : PW) + 20, v)))) });
    if (left < 2) break;
  }
  return out;
}

export class Tsugihagi {
  static id = "tsugihagi";
  wait = 0; live = false; over = null;
  constructor({ n, round, seed, last }) {
    const r = rng(seed);
    do this.b = BEASTS[Math.floor(r() * BEASTS.length)]; while (this.b === last?.b);
    this.who = [0, 1, 2].map((i) => (i + round) % n); // 頭・胴・足を描く人
    this.parts = [null, null, null];
    this.most = Math.max(...Array.from({ length: n }, (_, i) => this.mine(i).length));
    this.began = Date.now(); this.deadline = (SEC + 4) * this.most + 4;
  }
  mine(i) { return [0, 1, 2].filter((p) => this.who[p] === i); }
  roles() { return []; }
  intro(i) {
    const rest = this.mine(i).filter((p) => !this.parts[p]), left = this.deadline - 4 - (Date.now() - this.began) / 1000;
    return { name: this.b[0], sec: Math.max(3, Math.min(SEC, Math.floor(left / (rest.length || 1)))), parts: rest.map((p) => ({ part: p, clue: this.b[p + 1] })), ...this.state() };
  }
  state() { return { who: this.who, done: this.parts.map((p) => !!p) }; }
  input(i, m) {
    if (m.t !== "draw" || this.over || this.who[m.part] !== i || this.parts[m.part]) return false;
    this.parts[m.part] = cleanStrokes(m.s);
    if (this.parts.every(Boolean)) this.over = {};
    return true;
  }
  drop() {}
  expire() { this.parts = this.parts.map((p) => p || []); this.over = {}; }
  result() { return { name: this.b[0], clues: this.b.slice(1), who: this.who, parts: this.parts }; }
}
