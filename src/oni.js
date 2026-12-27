// 鬼火: 火の玉を置いて壁と相手を焼く。2本先取。
import { ONI, walk, PACE } from "../public/shared.js";
import { rng, r2 } from "./rng.js";
const { W, H, WIN, FUSE, SUDDEN } = ONI, DIRS = [[0, 0], [0, -1], [1, 0], [0, 1], [-1, 0]];
const TRIO = [[0, 0], [W - 1, 0], [(W - 1) / 2 | 0, H - 1]], DUO = [[0, 0], [W - 1, H - 1]], QUAD = [[0, 0], [W - 1, 0], [W - 1, H - 1], [0, H - 1]];
const at = (x, y) => y * W + x, inside = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
// 外側から渦を巻く順番
const SPIRAL = (() => { const o = [], s = new Set(); let x = 0, y = 0, d = 2; while (o.length < W * H) { o.push(at(x, y)); s.add(at(x, y)); let [i, j] = DIRS[d]; if (!inside(x + i, y + j) || s.has(at(x + i, y + j))) { d = (d % 4) + 1; [i, j] = DIRS[d]; } x += i; y += j; } return o; })();

export class Oni {
  static id = "oni"; static fps = 30;
  wait = 0.1; over = null;
  constructor({ seats, seed }) { this.seats = seats; this.r = rng(seed); this.wins = seats.map(() => 0); this.spiral = SPIRAL; this.round = 0; this.k = 0; this.ev = []; this.setup(); }
  setup() {
    const STARTS = [DUO, TRIO, QUAD][this.seats.length - 2];
    this.round++; this.t = -2.6; this.end = 0; this.fell = 0; this.bombs = []; this.fire = new Map(); this.items = new Map(); this.grid = new Uint8Array(W * H); this.won = null;
    const clear = new Set(STARTS.flatMap(([x, y]) => [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].map(([i, j]) => `${x + i},${y + j}`)));
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) this.grid[at(x, y)] = x % 2 && y % 2 ? 1 : !clear.has(`${x},${y}`) && this.r() < 0.68 ? 2 : 0;
    for (const [x, y] of STARTS) for (const [i, j] of DIRS) if (inside(x + i, y + j) && this.grid[at(x + i, y + j)] === 2) this.grid[at(x + i, y + j)] = 0;
    this.p = this.seats.map((_, i) => { const [x, y] = STARTS[(i + this.round) % STARTS.length]; return { i, x, y, d: 0, f: 3, alive: !this.seats[i].away, cnt: 1, rng: 2, spd: 0, kick: 0, q: this.p?.[i].q || 0, qk: this.p?.[i].qk || 0 }; });
    this.ver = (this.ver || 0) + 1;
  }
  bombAt(x, y) { return this.bombs.find((b) => Math.round(b.x) === x && Math.round(b.y) === y); }
  solid(p) { return (x, y) => !inside(x, y) || this.grid[at(x, y)] > 0 || (!!this.bombAt(x, y) && !(Math.round(p.x) === x && Math.round(p.y) === y)); }
  input(i, m) {
    const p = this.p[i];
    if (m.t === "dir" && m.d >= 0 && m.d <= 4) { p.d = m.d | 0; p.q = m.q | 0; p.qk = 0; }
    else if (m.t === "bomb") this.put(p);
  }
  put(p) {
    if (!p.alive || this.t < 0 || this.won !== null) return false;
    const x = Math.round(p.x), y = Math.round(p.y);
    if (this.bombAt(x, y) || this.bombs.filter((b) => b.by === p.i).length >= p.cnt) return false;
    this.bombs.push({ x, y, t: FUSE, r: p.rng, by: p.i, vx: 0, vy: 0, id: ++this.k0 || (this.k0 = 1) }); this.ev.push(["put", p.i]);
    return true;
  }
  tick(dt) {
    if (this.over) return;
    this.k++; this.t += dt; for (const p of this.p) p.qk++;
    if (this.t < 0) return;
    for (let turn = 0; turn < this.p.length; turn++) {
      const p = this.p[(turn + this.k) % this.p.length]; // 同時に起きたとき、席の順で得をしないように
      if (!p.alive) continue;
      if (this.seats[p.i].away) { this.die(p, -1); continue; }
      if (p.d) p.f = p.d;
      const x0 = p.x, y0 = p.y;
      walk(p, p.d, PACE(p.spd), dt, this.solid(p));
      if (p.kick && p.d && Math.abs(p.x - x0) + Math.abs(p.y - y0) < 0.001) { // 玉を蹴る
        const [i, j] = DIRS[p.d], b = this.bombAt(Math.round(p.x) + i, Math.round(p.y) + j);
        if (b && !b.vx && !b.vy && this.free(Math.round(b.x) + i, Math.round(b.y) + j)) { b.vx = i * 7; b.vy = j * 7; this.ev.push(["kick", p.i]); }
      }
      const c = at(Math.round(p.x), Math.round(p.y)), it = this.items.get(c);
      if (it) { this.items.delete(c); this.ver++; if (it === 1) p.rng = Math.min(8, p.rng + 1); if (it === 2) p.cnt = Math.min(6, p.cnt + 1); if (it === 3) p.spd = Math.min(5, p.spd + 1); if (it === 4) p.kick = 1; this.ev.push(["item", p.i, it]); }
    }
    for (const b of this.bombs) {
      b.t -= dt;
      if (b.vx || b.vy) { const i = Math.sign(b.vx), j = Math.sign(b.vy), cx = Math.round(b.x), cy = Math.round(b.y), left = (cx - b.x) * i + (cy - b.y) * j; if (left <= 0 && !this.free(cx + i, cy + j, b)) { b.x = cx; b.y = cy; b.vx = b.vy = 0; } else { b.x += b.vx * dt; b.y += b.vy * dt; } }
    }
    for (const [c, f] of this.fire) { f.t -= dt; if (f.t <= 0) this.fire.delete(c); }
    for (let b; (b = this.bombs.find((q) => q.t <= 0)); ) this.blow(b);
    // CPUだけが残ったら、見ている人を待たせないよう、すぐに崩しはじめる
    if (this.won === null && this.seats.some((s) => !s.cpu && !s.away) && this.p.every((p) => !p.alive || this.seats[p.i].cpu)) this.t = Math.max(this.t, SUDDEN);
    if (this.won === null && this.t > SUDDEN) while (this.fell < SPIRAL.length && this.t > SUDDEN + this.fell * 0.24) {
      const c = SPIRAL[this.fell++]; if (this.grid[c] === 1) continue;
      this.grid[c] = 1; this.items.delete(c); this.bombs = this.bombs.filter((b) => at(Math.round(b.x), Math.round(b.y)) !== c); this.ver++; this.ev.push(["fall", c]);
      for (const p of this.p) if (p.alive && at(Math.round(p.x), Math.round(p.y)) === c) this.die(p, -1);
    }
    for (const p of this.p) if (p.alive) { const f = this.fire.get(at(Math.round(p.x), Math.round(p.y))); if (f) this.die(p, f.by); }
    const live = this.p.filter((p) => p.alive);
    if (live.length <= 1 && this.won === null) { this.end += dt; if (!live.length || this.end > 0.9) { this.won = live.length ? live[0].i : -1; if (live.length) this.wins[live[0].i]++; this.end = 0; this.ev.push(["round", this.won]); } }
    else if (this.won !== null) { this.end += dt; if (this.end > 2.4) { if (this.won >= 0 && this.wins[this.won] >= WIN) this.finish(); else this.setup(); } }
  }
  free(x, y, self) { return inside(x, y) && !this.grid[at(x, y)] && !this.items.has(at(x, y)) && !this.bombs.some((b) => b !== self && Math.round(b.x) === x && Math.round(b.y) === y) && !this.p.some((p) => p.alive && Math.round(p.x) === x && Math.round(p.y) === y); }
  blow(b) {
    this.bombs = this.bombs.filter((q) => q !== b);
    const x = Math.round(b.x), y = Math.round(b.y); this.ev.push(["boom", x, y, b.r]);
    const burn = (c) => this.fire.set(c, { t: 0.42, by: b.by });
    burn(at(x, y));
    for (let d = 1; d <= 4; d++) for (let n = 1; n <= b.r; n++) {
      const X = x + DIRS[d][0] * n, Y = y + DIRS[d][1] * n, c = at(X, Y);
      if (!inside(X, Y) || this.grid[c] === 1) break;
      const hit = this.bombAt(X, Y); burn(c);
      if (hit) { hit.t = Math.min(hit.t, 0.04); break; }
      if (this.grid[c] === 2) { this.grid[c] = 0; this.ver++; const q = this.r(); if (q < 0.42) this.items.set(c, q < 0.14 ? 1 : q < 0.27 ? 2 : q < 0.37 ? 3 : 4); break; }
      if (this.items.delete(c)) { this.ver++; break; }
    }
  }
  die(p, by) { p.alive = false; p.d = 0; this.ev.push(["die", p.i, by, r2(p.x), r2(p.y)]); }
  finish() { const rank = this.p.map((p) => ({ i: p.i, n: this.wins[p.i] })).sort((a, b) => b.n - a.n); this.over = { win: rank[0].i, rank: rank.map(({ i, n }) => ({ i, v: `${n}本`, sub: "" })) }; }
  field() { return { g: [...this.grid].join(""), it: [...this.items].flat(), w: this.wins, r: this.round, v: this.ver }; }
  intro() { return this.field(); }
  shot() {
    const o = { k: this.k, s: r2(this.t), won: this.won, p: this.p.map((p) => [r2(p.x), r2(p.y), p.d, p.f, p.alive ? 1 : 0, p.cnt, p.rng, p.spd, p.kick]), b: this.bombs.map((b) => [b.id, r2(b.x), r2(b.y), r2(b.t), b.by]), f: [...this.fire.keys()] };
    if (this.sent !== this.ver || this.ev.some((e) => e[0] === "round")) { this.sent = this.ver; o.field = this.field(); }
    if (this.ev.length) { o.e = this.ev; this.ev = []; }
    return o;
  }
  frame(i) { if (i === 0 || !this.cache) this.cache = this.shot(); return { ...this.cache, q: this.p[i].q, qk: this.p[i].qk }; }
}
