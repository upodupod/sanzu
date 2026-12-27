// 影踏み: 線で囲むと自分の土地になる。線を踏まれたら死に、土地は踏んだ相手のものになる。
import { KAGE, glide } from "../public/shared.js";
import { rng, r2 } from "./rng.js";
const { N, SEC, RUSH } = KAGE, A = N * N, TRIO = [[16, 18], [N - 16, 18], [N / 2, N - 16]], QUAD = [[16, 16], [N - 16, N - 16], [N - 16, 16], [16, N - 16]];

export class Kage {
  static id = "kage"; static fps = 30;
  wait = 3.5; over = null;
  constructor({ seats, seed }) {
    this.seats = seats; this.r = rng(seed); this.k = 0; this.left = SEC;
    this.own = new Uint8Array(A); this.tr = new Uint8Array(A); this.at = new Int32Array(A);
    this.dirty = new Set(); this.ev = []; this.orbs = []; this.nextOrb = 5;
    const S = seats.length > 3 ? QUAD : TRIO, turn = Math.floor(this.r() * S.length);
    this.p = seats.map((_, i) => { const p = { i, kills: 0, deaths: 0, q: 0, qk: 0 }; this.spawn(p, S[(i + turn) % S.length]); return p; });
  }
  idx(x, y) { return Math.floor(y) * N + Math.floor(x); }
  set(c, v) { if (this.own[c] !== v) { this.own[c] = v; this.dirty.add(c); } }
  spawn(p, at) {
    if (!at) { // 他の人からいちばん遠い場所
      let best = -1;
      for (let n = 0; n < 40; n++) {
        const x = 7 + this.r() * (N - 14), y = 7 + this.r() * (N - 14);
        const d = Math.min(...this.p.filter((o) => o !== p && o.alive).map((o) => Math.hypot(o.x - x, o.y - y)), 40) - (this.own[this.idx(x, y)] ? 8 : 0);
        if (d > best) { best = d; at = [x, y]; }
      }
    }
    const [x, y] = at;
    for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) if (i * i + j * j <= 18) { const c = this.idx(x + i, y + j); if (!this.tr[c]) this.set(c, p.i + 1); }
    Object.assign(p, { x, y, a: Math.atan2(N / 2 - y, N / 2 - x), alive: true, out: false, path: [], fast: 0, safe: 1.5, born: this.k });
    p.ta = p.a; p.cell = this.idx(x, y);
  }
  input(i, m) { const p = this.p[i]; if (m.t === "aim" && Number.isFinite(m.a)) { p.ta = m.a; p.q = m.q | 0; p.qk = 0; } }
  mul(p) { return (p.fast > 0 ? 1.4 : 1) * (this.left < RUSH ? 1.15 : 1); }
  tick(dt) {
    if (this.over) return;
    this.k++; this.left -= dt;
    for (let turn = 0; turn < this.p.length; turn++) {
      const p = this.p[(turn + this.k) % this.p.length]; // 同時に起きたとき、席の順で得をしないように
      p.qk++;
      if (this.seats[p.i].away) { if (p.alive) this.leave(p); continue; }
      if (!p.alive) { p.back -= dt; if (p.back <= 0 && this.left > 2) { this.spawn(p); this.ev.push(["born", p.i]); } continue; }
      p.fast -= dt; p.safe -= dt;
      const x0 = p.x, y0 = p.y;
      glide(p, dt, this.mul(p));
      const n = Math.max(1, Math.ceil(Math.hypot(p.x - x0, p.y - y0) / 0.45));
      for (let s = 1; s <= n && p.alive; s++) this.enter(p, x0 + ((p.x - x0) * s) / n, y0 + ((p.y - y0) * s) / n);
    }
    // 正面衝突: 自分の土地にいる側が勝つ
    for (let a = 0; a < this.p.length; a++) for (let b = a + 1; b < this.p.length; b++) {
      const p = this.p[a], q = this.p[b];
      if (!p.alive || !q.alive || p.safe > 0 || q.safe > 0 || Math.hypot(p.x - q.x, p.y - q.y) > 1.5) continue;
      const ph = this.own[p.cell] === a + 1, qh = this.own[q.cell] === b + 1;
      if (ph && !qh) this.kill(q, p); else if (qh && !ph) this.kill(p, q); else { this.kill(p, null); this.kill(q, null); }
    }
    this.nextOrb -= dt;
    if (this.nextOrb <= 0 && this.orbs.length < 3) { this.orbs.push([Math.round(6 + this.r() * (N - 12)), Math.round(6 + this.r() * (N - 12))]); this.nextOrb = 7; }
    for (const p of this.p) if (p.alive) this.orbs = this.orbs.filter(([x, y]) => { if (Math.hypot(p.x - x, p.y - y) > 1.9) return true; p.fast = 4; this.ev.push(["orb", p.i]); return false; });
    if (this.left <= 0) this.finish();
  }
  enter(p, x, y) {
    const c = this.idx(x, y);
    if (c === p.cell) return;
    const cx = c % N, cy = (c / N) | 0, ox = p.cell % N, oy = (p.cell / N) | 0;
    const steps = cx !== ox && cy !== oy ? [oy * N + cx, c] : [c]; // 線に斜めの隙間を作らない
    p.cell = c;
    for (const q of steps) {
      const t = this.tr[q];
      if (t && t !== p.i + 1) this.kill(this.p[t - 1], p);
      else if (t && this.k - this.at[q] > 9) return this.kill(p, p);
      const X = q % N, Y = (q / N) | 0;
      for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { // 他人の線は少し太く当たる
        if (X + i < 0 || X + i >= N || Y + j < 0 || Y + j >= N) continue;
        const u = this.tr[q + i + j * N]; if (u && u !== p.i + 1) this.kill(this.p[u - 1], p);
      }
      if (this.own[q] === p.i + 1) { if (p.out && q === c) this.capture(p); }
      else { p.out = true; this.tr[q] = p.i + 1; this.at[q] = this.k; p.path.push(q); }
    }
  }
  capture(p) {
    const me = p.i + 1, before = this.count();
    for (const c of p.path) { this.tr[c] = 0; this.set(c, me); }
    p.path = []; p.out = false;
    const seen = new Uint8Array(A), st = [];
    const add = (c) => { if (!seen[c] && this.own[c] !== me) { seen[c] = 1; st.push(c); } };
    for (let i = 0; i < N; i++) { add(i); add(A - 1 - i); add(i * N); add(i * N + N - 1); }
    while (st.length) { const c = st.pop(), x = c % N; if (x) add(c - 1); if (x < N - 1) add(c + 1); if (c >= N) add(c - N); if (c < A - N) add(c + N); }
    for (let c = 0; c < A; c++) if (!seen[c]) this.set(c, me);
    const now = this.count();
    this.ev.push(["cap", p.i, now[me] - before[me]]);
    for (const o of this.p) if (o !== p && o.alive && !now[o.i + 1]) this.kill(o, p);
  }
  count() { const n = [0, 0, 0, 0, 0]; for (let c = 0; c < A; c++) n[this.own[c]]++; return n; }
  // 接続が切れた人は、土地を残して場から消える
  leave(p) { for (const c of p.path) if (this.tr[c] === p.i + 1) this.tr[c] = 0; p.path = []; p.alive = p.out = false; p.back = 1; }
  kill(v, by) {
    if (!v.alive || (v.safe > 0 && by !== v)) return;
    v.alive = false; v.out = false; v.back = 2.6; v.deaths++;
    for (const c of v.path) if (this.tr[c] === v.i + 1) this.tr[c] = 0;
    v.path = [];
    const to = by && by !== v ? by.i + 1 : 0; let n = 0;
    for (let c = 0; c < A; c++) if (this.own[c] === v.i + 1) { this.set(c, to); n++; }
    if (to) by.kills++;
    this.ev.push(["die", v.i, to ? by.i : by ? -2 : -1, n, r2(v.x), r2(v.y)]);
  }
  finish() {
    const n = this.count(), rank = this.p.map((p) => ({ i: p.i, v: Math.round((n[p.i + 1] / A) * 1000) / 10, n: n[p.i + 1], kills: p.kills })).sort((a, b) => b.n - a.n || b.kills - a.kills);
    this.over = { win: rank[0].i, rank: rank.map(({ i, v, kills }) => ({ i, v: `${v}%`, sub: `${kills}人 踏んだ` })) };
  }
  runs(cells) { const o = []; let s = -2, l = 0, v = -1; for (const c of cells) { if (c === s + l && this.own[c] === v) l++; else { if (l) o.push(s, l, v); s = c; l = 1; v = this.own[c]; } } if (l) o.push(s, l, v); return o; }
  intro() { return { own: this.runs(Array.from({ length: A }, (_, c) => c)), paths: this.p.map((p) => p.path.filter((_, i) => i % 2 === 0)) }; }
  // 1コマ分。全員に同じ内容を送る
  shot() {
    const n = this.k % 6 === 0 ? this.count() : null;
    const o = { k: this.k, l: r2(Math.max(0, this.left)), p: this.p.map((p) => [r2(p.x), r2(p.y), r2(p.a), p.alive ? 1 : 0, p.out ? 1 : 0, p.fast > 0 ? 1 : 0, p.safe > 0 ? 1 : 0]), o: this.orbs };
    if (n) o.n = n.slice(1, this.p.length + 1).map((v) => Math.round((v / A) * 1000) / 10);
    if (this.dirty.size) { o.d = this.runs([...this.dirty].sort((a, b) => a - b)); this.dirty.clear(); }
    if (this.ev.length) { o.e = this.ev; this.ev = []; }
    return o;
  }
  frame(i) { if (i === 0 || !this.cache) this.cache = this.shot(); const p = this.p[i]; return { ...this.cache, q: p.q, qk: p.qk }; }
}
