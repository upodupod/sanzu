// こっくりさん: 全員の指が1枚の硬貨を引く。ときどき、指のないところから力がかかる。
import { BW, BH, TORII, CELLS, near } from "../public/board.js";
import { rng } from "./mukuro.js";

const QUESTIONS = ["あなたの名前は？", "どこから来ましたか？", "いま、うしろにいるのは何？", "いちばん怖いものは？", "井戸の底にあるものは？", "押し入れの中にいるのは？", "開けてはいけないものは？", "今夜、来るのは何？", "鏡の向こうにいるのは？", "ほしいお供えは？", "夜中に鳴っているのは何？", "生まれ変わったら何になる？", "3人に足りないものは？", "冷蔵庫の奥にいるのは？", "呪われた食べ物は？", "あしたの朝、消えているものは？", "この中で一番早く寝るのは？", "いま、何を見ていますか？", "帰りたい場所は？", "あの日、埋めたものは？", "となりの部屋にいるのは？", "いちばん長く生きるのは何？", "最後に食べたものは？", "ドアの前に置いてあるのは？"];
const WHISPERS = ["うしろ", "みてる", "まだいる", "かえして", "さむい", "ここだよ", "あけて", "よにんめ"];
const LIMIT = 80, SPEED = 200, MAXLEN = 8;
const r1 = (v) => Math.round(v * 10) / 10;

export class Kokkuri {
  static id = "kokkuri";
  wait = 4.5; live = true;
  constructor({ n, seed, last }) {
    this.n = n; this.rand = rng(seed);
    do this.q = QUESTIONS[Math.floor(this.rand() * QUESTIONS.length)]; while (this.q === last?.q);
    this.word = [...WHISPERS[Math.floor(this.rand() * WHISPERS.length)]];
    this.x = TORII.x; this.y = TORII.y; this.vx = this.vy = 0;
    this.f = Array(n).fill(null); this.sum = Array(n + 1).fill(0);
    this.t = 0; this.k = 0; this.over = null; this.answer = []; this.trail = [];
    this.cell = TORII; this.dwell = 0; this.locked = true;
    this.next = 3.5 + this.rand() * 4; this.pull = null; this.whispered = []; this.alone = 0; this.agree = [0, 0];
  }
  roles() { return []; }
  intro() { return { q: this.q, limit: LIMIT }; }
  input(i, m) {
    if (m.t !== "finger") return;
    this.f[i] = Number.isFinite(m.x) && Number.isFinite(m.y) ? { x: Math.max(0, Math.min(BW, m.x)), y: Math.max(0, Math.min(BH, m.y)) } : null;
  }
  drop(i) { this.f[i] = null; }
  tick(dt) {
    if (this.over) return;
    this.t += dt; this.k++;
    // 四人目
    if (!this.pull && this.t > this.next && this.t < LIMIT - 6) {
      const ch = this.word[this.whispered.length], to = CELLS.find((c) => c.ch === ch);
      if (to) { this.pull = { to, end: this.t + 1.4 + this.rand() * 0.9 }; this.whispered.push(ch); }
      this.next = this.t + 6 + this.rand() * 7;
    }
    if (this.pull && this.t > this.pull.end) this.pull = null;
    const to = (p, w) => { const dx = p.x - this.x, dy = p.y - this.y, d = Math.hypot(dx, dy); if (d < 1) return [0, 0]; const s = Math.min(1, d / 46) * w; return [(dx / d) * s, (dy / d) * s]; };
    const fs = this.f.map((p) => (p ? to(p, 1) : [0, 0])), ghost = this.pull ? to(this.pull.to, 0.95) : [0, 0];
    const hx = fs.reduce((a, f) => a + f[0], 0), hy = fs.reduce((a, f) => a + f[1], 0);
    const e = 1 - Math.exp(-dt * 6);
    this.vx += ((hx / this.n + ghost[0] * 0.75) * SPEED - this.vx) * e;
    this.vy += ((hy / this.n + ghost[1] * 0.75) * SPEED - this.vy) * e;
    this.x = Math.max(14, Math.min(BW - 14, this.x + this.vx * dt));
    this.y = Math.max(24, Math.min(BH - 14, this.y + this.vy * dt));
    // 誰の力で動いたか
    const v = Math.hypot(this.vx, this.vy), part = [...fs, ghost].map(([a, b], i) => (v > 6 ? Math.max(0, (a * this.vx + b * this.vy) / v) * (i === this.n ? 0.75 * this.n : 1) : 0));
    part.forEach((p, i) => (this.sum[i] += p * dt));
    const top = part.indexOf(Math.max(...part)), who = part[top] > 0.02 ? top : -1;
    if (who === this.n) this.alone += dt;
    this.agree[0] += Math.hypot(hx, hy) * dt; this.agree[1] += fs.reduce((a, f) => a + Math.hypot(...f), 0) * dt;
    if (this.k % 3 === 0) this.trail.push([Math.round(this.x), Math.round(this.y), who]);
    this.read(dt, v);
    if (!this.over && this.t >= LIMIT) this.over = { end: "stay" };
  }
  // 硬貨が文字の上で止まると、その文字が選ばれる
  read(dt, v) {
    const c = near(this.x, this.y);
    if (c !== this.cell) { this.cell = c; this.dwell = 0; this.locked = false; }
    this.hit = null;
    if (!c || this.locked) return;
    this.dwell = v < 34 ? this.dwell + dt : Math.max(0, this.dwell - dt * 2);
    if (this.dwell < 0.85) return;
    this.locked = true; this.dwell = 0;
    if (c === TORII) { if (this.answer.length) this.over = { end: "home" }; return; }
    if (c.ch === "゛" || c.ch === "゜") {
      const a = this.answer.at(-1), b = a && a.length === 1 ? (a + (c.ch === "゛" ? "\u3099" : "\u309a")).normalize("NFC") : "";
      if (b.length !== 1) return;
      this.answer[this.answer.length - 1] = b;
    } else if (this.answer.length < MAXLEN) this.answer.push(c.ch);
  }
  frame() { return { n: this.k, x: r1(this.x), y: r1(this.y), a: this.answer.join(""), d: r1(this.dwell / 0.85), left: Math.max(0, r1(LIMIT - this.t)) }; }
  result() {
    const all = this.sum.reduce((a, b) => a + b, 0) || 1, pct = this.sum.map((s) => Math.round((s / all) * 100));
    return { ...this.over, q: this.q, a: this.answer.join(""), pct, whisper: this.whispered.join(""), alone: r1(this.alone), sync: this.agree[1] ? Math.round((this.agree[0] / this.agree[1]) * 100) : 0, trail: this.trail };
  }
}
