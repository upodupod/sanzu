// むくろ: 3つの魂が1つの体を動かす。サーバー側だけで動く、描画を持たないゲーム本体。
export const W = 360, WALL = 24, UNIT = 40, GOAL_M = 100;
const HW = 10, BH = 46;            // 体の半幅と高さ
const G = 900, JV = 520, VX = 150; // 重力・跳躍・横移動
export const ROLES = ["L", "R", "J"];

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const approach = (v, to, d) => (v < to ? Math.min(to, v + d) : Math.max(to, v - d));

export function stepBody(b, k, plats, dt) {
  const dir = (k.R ? 1 : 0) - (k.L ? 1 : 0);
  b.vx = approach(b.vx, dir * VX, (dir ? (b.g ? 1000 : 640) : b.g ? 1100 : 260) * dt);
  if (dir) b.f = dir;
  b.coy = b.g ? 0.12 : b.coy - dt;
  b.buf -= dt;
  if (b.buf > 0 && b.coy > 0) { b.vy = JV; b.g = false; b.buf = b.coy = 0; }
  const py = b.y;
  b.vy = Math.max(-620, b.vy - G * dt);
  b.x += b.vx * dt;
  b.y += b.vy * dt;
  const lo = WALL + HW, hi = W - WALL - HW;
  if (b.x < lo) { b.x = lo; b.vx = 0; }
  if (b.x > hi) { b.x = hi; b.vx = 0; }
  b.g = false;
  if (b.vy <= 0)
    for (const p of plats)
      if (py >= p.y - 0.01 && b.y <= p.y && b.x > p.x - HW + 3 && b.x < p.x + p.w + HW - 3) {
        b.y = p.y; b.vy = 0; b.g = true;
        break;
      }
}

// 見た目より少しだけ当たり判定を小さくする
const PAD = 4;
export const pricked = (b, t) =>
  b.x + HW > t.x + PAD && b.x - HW < t.x + t.w - PAD && b.y + BH > t.y + 2 && b.y < t.y + t.h - PAD;

// 1コマを2回に分けて進める。茨に触れたら true
function advance(b, k, plats, thorns, dt) {
  for (let i = 0; i < 2; i++) {
    stepBody(b, k, plats, dt / 2);
    if (thorns.some((t) => pricked(b, t))) return true;
  }
  return false;
}

const newBody = (x, y) => ({ x, y, vx: 0, vy: 0, g: true, f: 1, coy: 0.12, buf: 0 });

// 台の上で茨に触れずに立てる範囲
export function safeRange(p, thorns) {
  let lo = Math.max(p.x + 2, WALL + HW), hi = Math.min(p.x + p.w - 2, W - WALL - HW);
  for (const t of thorns) {
    if (t.y + t.h < p.y || t.y > p.y + BH) continue;
    const a = t.x + PAD - HW - 7, b = t.x + t.w - PAD + HW + 7;
    if (b <= lo || a >= hi) continue;
    if (a - lo > hi - b) hi = a; else lo = b;
  }
  return [lo, hi];
}

// from から to へ茨に触れずに跳べる手順を探す（なければ null）
export function findJump(from, to, plats, thorns) {
  const [a0, a1] = safeRange(from, thorns), [b0, b1] = safeRange(to, thorns);
  if (a1 - a0 < 4 || b1 - b0 < 26) return null;
  // 人が操作しても通れるよう、茨を一回り大きく見積もって探す
  const near = thorns.filter((t) => t.y < to.y + 200 && t.y + t.h > from.y - 20)
    .map((t) => (t.y === from.y || t.y === to.y ? { ...t, x: t.x - 5, w: t.w + 10 } : { x: t.x - 6, y: t.y - 6, w: t.w + 12, h: t.h + 12 }));
  const pl = plats.filter((p) => p.y < to.y + 200 && p.y > from.y - 160);
  const m = (b0 + b1) / 2, starts = [Math.min(a1, Math.max(a0, m)), (a0 + a1) / 2, a0, a1];
  for (const sx of starts)
    for (const wait of [0, 0.15, 0.3, 0.45, 0.6])
      for (const tx of [m, b0 + 9, b1 - 9]) {
        const b = newBody(sx, from.y);
        b.buf = 0.1;
        for (let t = 0; t < 1.7; t += 1 / 30) {
          if (advance(b, t < wait ? {} : steer(b, tx), pl, near, 1 / 30)) break;
          if (b.g) {
            if (b.y === to.y && b.x >= b0 && b.x <= b1) return { sx, wait, tx };
            break;
          }
        }
      }
  return null;
}
export function steer(b, tx) {
  const d = tx - b.x, stop = (b.vx * b.vx) / (2 * 640) + 4;
  if (Math.abs(d) < 5) return Math.abs(b.vx) < 30 ? {} : b.vx > 0 ? { L: 1 } : { R: 1 };
  if (Math.sign(b.vx) === Math.sign(d) && Math.abs(d) < stop) return d > 0 ? { L: 1 } : { R: 1 };
  return d > 0 ? { R: 1 } : { L: 1 };
}

// まれに行き止まりになるので、そのときは別の種で掘り直す
export function makeWell(seed) {
  for (let i = 0; ; i++) {
    const w = dig((seed + i * 7919) >>> 0);
    if (w) return w;
  }
}

function dig(seed) {
  const TOP = GOAL_M * UNIT, r = rng(seed), rr = (a, b) => a + r() * (b - a);
  const plats = [{ x: WALL - 24, y: 0, w: W, main: 0 }], thorns = [];
  let prev = plats[0], n = 0;
  while (prev.y < GOAL_M * UNIT) {
    n++;
    const hard = Math.min(1, prev.y / (GOAL_M * UNIT));
    for (let tries = 0; ; tries++) {
      const y = Math.round(prev.y + rr(92, 112 + hard * 10)), last = y >= TOP; // 100mを越えた最初の足場が頂上
      const w = Math.round(last ? 170 : rr(100, 128) - hard * 18);
      const x = Math.round(last ? (W - w) / 2 : rr(WALL, W - WALL - w));
      const p = { x, y, w, main: n }, ps = [p], ts = [];
      if (!last && tries < 30 && n > 1) {
        const q = r();
        if (q < 0.34 + hard * 0.26) {
          // にせの足場: 一面が茨。左には足場が2つ見え、右だけがどちらが危険か分かる
          const left = x - WALL, right = W - WALL - (x + w), room = Math.max(left, right);
          if (room > 96) {
            const dw = Math.round(Math.min(118, room - 14));
            const dx = Math.round(left > right ? rr(WALL, x - 12 - dw) : rr(x + w + 12, W - WALL - dw));
            const dy = y + Math.round(rr(-10, 10));
            ps.push({ x: dx, y: dy, w: dw });
            ts.push({ x: dx + 2, y: dy, w: dw - 4, h: 22 });
          }
        } else if (q < 0.72 + hard * 0.18) {
          const tw = Math.round(rr(30, w - 58));
          ts.push({ x: r() < 0.5 ? x : x + w - tw, y, w: tw, h: 20 });
        }
        if (r() < 0.25 + hard * 0.35) {
          const th = Math.round(rr(34, 62));
          ts.push({ x: r() < 0.5 ? WALL - 8 : W - WALL - 18, y: Math.round(y - rr(20, 80)), w: 26, h: th, v: 1 });
        }
      }
      if (tries < 60 && Math.abs(x + w / 2 - (prev.x + prev.w / 2)) < 40 && n > 1 && !last) continue;
      if (!findJump(prev, p, [...plats, ...ps], [...thorns, ...ts])) { if (tries < 200) continue; return null; }
      // 新しい茨が、ひとつ前の足場までの道をふさいでいないか
      if (n > 1 && ts.length) {
        const pp = plats.find((q) => q.main === n - 2);
        if (!findJump(pp, prev, [...plats, ...ps], [...thorns, ...ts])) { if (tries < 200) continue; return null; }
      }
      plats.push(...ps); thorns.push(...ts); prev = p;
      break;
    }
  }
  return { plats, thorns, summit: prev.y };
}

const r1 = (v) => Math.round(v * 10) / 10;

export class Mukuro {
  constructor(seed) {
    this.seed = seed;
    this.rand = rng(seed ^ 0x5eed);
    Object.assign(this, makeWell(seed));
    this.b = newBody(W / 2, 0);
    this.keys = { L: 0, R: 0, J: 0 };
    this.t = 0; this.top = 0;
    this.chaser = -300;
    this.strikes = []; this.nextStrike = 0;
    this.log = []; this.over = null; this.n = 0;
  }
  key(k, down) {
    if (!ROLES.includes(k)) return;
    if (k === "J" && down && !this.keys.J) this.b.buf = 0.16;
    this.keys[k] = down ? 1 : 0;
  }
  get m() { return Math.min(GOAL_M, Math.max(0, Math.floor(this.top / UNIT))); }
  tick(dt = 1 / 30) {
    if (this.over) return;
    const b = this.b;
    this.t += dt; this.n++;
    if (advance(b, this.keys, this.plats, this.thorns, dt)) this.end("thorn");
    if (b.g) this.top = Math.max(this.top, b.y);
    // 追手: 最初は待ち、登るほど速くなる。離れすぎたら距離を詰める
    if (this.t > 7 || this.top > 0) {
      const v = 11 + (17 * Math.min(1, this.top / (GOAL_M * UNIT)));
      this.chaser = Math.max(this.chaser + v * dt, b.y - 430);
    }
    this.runStrikes(dt);
    if (b.y < this.chaser + 6) this.end("caught");
    if (!this.over && b.g && b.y >= this.summit) this.end("alive");
    this.log.push([r1(b.x), r1(b.y), b.f, b.g ? 1 : 0, this.keys.L | (this.keys.R << 1) | (this.keys.J << 2), r1(this.chaser), this.strikes.map((s) => [s.x, r1(s.top), s.a < 0 ? 0 : 1])]);
    if (this.log.length > 180) this.log.shift();
  }
  // 手が真下から伸びてくる。伸びる前の予兆は「跳」にだけ見える
  runStrikes(dt) {
    const b = this.b;
    if (!this.nextStrike && this.top > 12 * UNIT) this.nextStrike = this.t + 3;
    if (this.nextStrike && this.t > this.nextStrike && b.g && b.y - this.chaser < 420 && this.top < (GOAL_M - 3) * UNIT) {
      // 同じ足場の上に必ず逃げ場が残る位置を狙う
      const here = this.plats.find((p) => p.y === b.y && b.x > p.x - HW && b.x < p.x + p.w + HW);
      const [lo, hi] = here ? safeRange(here, this.thorns) : [b.x, b.x];
      if (hi - lo < 26) { this.nextStrike = this.t + 0.5; return; }
      const x = Math.max(hi - b.x, b.x - lo) >= 26 ? b.x : hi - b.x > b.x - lo ? hi - 26 : lo + 26;
      this.strikes.push({ x: Math.round(x), a: -1.9, top: this.chaser });
      this.nextStrike = this.t + 7 + this.rand() * 5;
    }
    for (const s of this.strikes) {
      const was = s.a;
      s.a += dt;
      if (was < 0 && s.a >= 0) s.to = b.y + 70;
      if (s.a < 0) s.top = this.chaser + 14;
      else {
        const e = s.a < 0.25 ? s.a / 0.25 : s.a < 0.75 ? 1 : Math.max(0, 1 - (s.a - 0.75) / 0.45);
        s.top = this.chaser + (s.to - this.chaser) * e;
        if (Math.abs(b.x - s.x) < 9 + HW && b.y < s.top - 6) this.end("hand");
      }
    }
    this.strikes = this.strikes.filter((s) => s.a < 1.2);
  }
  end(why) { if (!this.over) this.over = { why, m: why === "alive" ? GOAL_M : this.m, sec: Math.round(this.t) }; }
  // その役に見えるものだけを送る。隠した情報はスマホに届かない
  level(roles) {
    const o = { goal: GOAL_M };
    if (roles.includes("L")) o.plats = this.plats.map(({ x, y, w }) => [x, y, w]);
    if (roles.includes("R")) o.thorns = this.thorns.map(({ x, y, w, h }) => [x, y, w, h]);
    return o;
  }
  view(roles) {
    const b = this.b, k = this.keys;
    const o = { n: this.n, x: r1(b.x), y: r1(b.y), f: b.f, g: b.g ? 1 : 0, k: k.L | (k.R << 1) | (k.J << 2), m: this.m };
    if (roles.includes("J")) { o.c = r1(this.chaser); o.s = this.strikes.map((s) => [s.x, r1(s.top), s.a < 0 ? 0 : 1]); }
    return o;
  }
  replay() { return { ...this.level(ROLES), log: this.log }; }
}

// 部屋から呼ばれる形に合わせる
export class MukuroGame {
  static id = "mukuro";
  live = true;
  constructor({ n, round, seed }) {
    this.g = new Mukuro(seed); this.wait = round ? 3.5 : 6;
    this.seat = ROLES.map((_, r) => (r + round) % n); // 3人なら1役ずつ。毎回入れ替わる。足りなければ兼任
  }
  roles(i) { return ROLES.filter((_, r) => this.seat[r] === i); }
  intro(i) { return { roles: this.roles(i), ...this.g.level(this.roles(i)) }; }
  input(i, m) { if (m.t === "key" && this.roles(i).includes(m.k)) this.g.key(m.k, !!m.d); }
  drop(i) { for (const k of this.roles(i)) this.g.key(k, 0); }
  tick(dt) { this.g.tick(dt); }
  get over() { return this.g.over; }
  get score() { return this.g.over?.m; }
  frame(i) { return this.g.view(this.roles(i)); }
  result() { return { ...this.g.over, replay: this.g.replay() }; }
}
