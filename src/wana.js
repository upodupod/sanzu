// 罠の道: 全員が罠を置いてから、同時に出口へ走る。罠は残るので、道はどんどんひどくなる
import { CARDS, COMBO, GOAL, H, LIMIT, Race, START, TRAPS, W, World, fits, path, stats } from "../public/wana-core.js";
import { Rogue } from "./rogue.js";
import { r2 } from "./rng.js";
const PLACE = 25, MOST = 26, KIND = Object.keys(TRAPS), hyp = Math.hypot; // MOST: 罠の数の上限。こえたら古いものから消える
export class Wana extends Rogue {
  static id = "wana"; static fps = 30;
  constructor(o) { super({ goal: GOAL, ...o }, CARDS, COMBO); this.traps = []; this.tid = 0; this.w = new World(path(this.r), this.traps, this.c.map(stats)); this.plan(); }
  // 罠を選んで置く時間。ほかの人が置いた場所は、走る直前まで見えない
  plan() { this.n++; this.crown(); this.st = this.c.map(stats); this.w.st = this.st; this.w.broke = new Map(); this.w.set(this.traps); this.f = null; this.new = []; this.u.forEach((u, i) => { u.left = (this.seats.length < 3 ? 2 : 1) + this.st[i].futa; u.hand = this.draw(); }); this.to("place", PLACE + (this.n === 1 ? 10 : 0)); }
  draw() { return this.mix(KIND.filter((k) => k !== "kowa" || this.traps.length > 7)).slice(0, 3); }
  input(i, m) {
    const u = this.u[i], p = this.f?.p[i]; if (m.t === "pick") return this.take(i, m.n);
    if (m.t === "trap" && this.ph === "place" && u.left > 0 && u.hand[m.n | 0]) { const k = u.hand[m.n | 0], x = m.x | 0, y = m.y | 0, d = (m.d | 0) & 3; if (!fits(this.w, k, x, y, d) || this.new.some((t) => t.by === i && t.x === x && t.y === y)) return; this.new.push({ k, x, y, d, by: i }); u.left--; u.hand = u.left ? this.draw() : []; this.v++; }
    else if (m.t === "mv" && p) { p.a = Number.isFinite(m.a) ? m.a : null; u.q = m.q | 0; u.qk = 0; } else if (m.t === "jump" && p) { u.q = m.q | 0; u.qk = 0; this.f.hop(i); }
  }
  // 全員の罠をいっせいに道へ出す
  reveal() {
    for (const t of this.new) if (t.k === "kowa") { this.traps = this.traps.filter((o) => hyp(o.x - t.x, o.y - t.y) > 1.6); this.w.set(this.traps); } this.put = this.new.filter((t) => t.k === "kowa").map((t) => [t.x, t.y, t.by]); this.fresh = this.tid; for (const t of this.mix(this.new)) if (t.k !== "kowa") this.add(t, 3);
    const S = this.seats.length; this.f = new Race(this.w, this.st, this.seats.map((_, i) => [W / 2 + ((((i + this.n) % S) - (S - 1) / 2) * 6.4) / Math.max(2, S - 1), H - 0.9]), this.king, -2.6); this.seats.forEach((s, i) => (this.f.p[i].on = !s.away)); this.left = LIMIT; this.to("ready", 2.6);
  }
  // 罠を加える。ふさがっていれば、近くの空いた所へ
  add(t, far) { for (let R = 0; R <= far; R++) for (const [i, j] of this.mix([-R, 0, R].flatMap((a) => [-R, 0, R].map((b) => [a, b])))) if (fits(this.w, t.k, t.x + i, t.y + j, t.d)) { if (this.traps.length >= MOST) this.traps.shift(); this.traps.push({ k: t.k, d: t.d, by: t.by, x: t.x + i, y: t.y + j, id: ++this.tid, ph: r2(this.r()) }); this.w.set(this.traps); this.v++; return true; } return false; }
  tick(dt) {
    if (this.over) return; this.k++; this.t -= dt; for (const u of this.u) u.qk++; const f = this.f;
    if (this.ph === "pick") { if (this.picked()) this.plan(); return; }
    if (this.ph === "place") { if (this.u.every((u, i) => !u.left || this.seats[i].away)) this.t = Math.min(this.t, 0.4); if (this.t <= 0) this.reveal(); return; }
    if (this.ph === "ready" || this.ph === "run") {
      const go = this.ph === "run"; if (!go && this.t <= 0) this.to("run", LIMIT); if (go) this.left -= dt; f.p.forEach((p, i) => p.on && this.seats[i].away && f.die(p, -1, 6)); f.step(dt); const live = f.live();
      if (go && f.rank) this.left = Math.min(this.left, 10); if (go && this.seats.some((s) => !s.cpu && !s.away) && live.every((p) => this.seats[p.i].cpu)) this.left = Math.min(this.left, 6); // CPUだけが残ったら、見ている人を待たせない
      if (go && (!live.length || this.left <= 0)) { for (const p of live) f.die(p, -1, 5); f.gain.forEach((n, i) => (this.sc[i] += n)); for (const t of f.grow) this.add({ ...t, x: t.x + (this.r() < 0.5 ? -1 : 1) * (1 + Math.floor(this.r() * 2)), y: t.y + Math.floor(this.r() * 3) - 1 }, 3); this.won = f.p.find((p) => p.goal === 1)?.i ?? -1; this.to("end", 3.2); } return;
    }
    if (this.ph === "end" && this.t <= 0) { const w = this.top((i) => f.gain[i]); if (w >= 0) this.finish(w); else this.offer((i) => !f.gain[i]); }
  }
  round() { return { ...super.round(), base: [...this.w.base].join(""), traps: this.traps.map((t) => [t.id, t.k, t.x, t.y, t.d, t.by, t.ph]), fresh: this.fresh || 0, put: this.ph === "ready" ? this.put : [], gain: this.f?.gain || [], wait: this.u.map((u) => u.left > 0) }; }
  shot() {
    const o = { k: this.k, l: r2(this.ph === "run" ? this.left : this.t) }, f = this.f; if (this.v !== this.sent) { this.sent = this.v; o.r = this.round(); }
    if (f) { o.s = r2(f.time); o.p = f.p.map((p) => [r2(p.x), r2(p.y), p.a === null ? 9 : r2(p.a), p.air > 0 ? r2(p.air) : 0, p.on ? 1 : 0, p.goal, p.life, p.on && f.veiled(p) ? 1 : 0, p.warp || 0]); for (const p of f.p) p.warp = 0; if (this.k % 3 === 0) o.f = f.fires.flatMap((f) => [r2(f.x), r2(f.y), r2(f.t), f.by, f.r]); if (f.ghosts.length) o.g = f.ghosts.map((g) => [r2(g.x), r2(g.y), g.t.by]); if (this.w.broke.size) o.b = [...this.w.broke].flatMap(([c, t]) => [c, t > 0 ? 1 : 0]); if (f.ev.length) { o.e = f.ev; f.ev = []; } }
    return o;
  }
  frame(i) { const u = this.u[i]; if (this.ph === "place") { if (i === 0 || !this.cache) this.cache = this.k % 6 && this.v === this.sent ? null : this.shot(); return this.cache && { ...this.cache, hand: u.hand, more: u.left, mine: this.new.filter((t) => t.by === i).map((t) => [t.k, t.x, t.y, t.d]) }; } return super.frame(i); }
}
