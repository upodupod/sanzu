// CPUの考え方。席の cpu が付いた人だけを動かす（テストでは全員をこれで戦わせる）
import { KAGE, ONI, PACE } from "../public/shared.js";
import { CLASS, COMBO, R, ring, shut, sees, vents } from "../public/tama-core.js";
const { N } = KAGE, A = N * N, { W, H, FUSE, SUDDEN } = ONI, DIRS = [[0, 0], [0, -1], [1, 0], [0, 1], [-1, 0]], at = (x, y) => y * W + x, inside = (x, y) => x >= 0 && y >= 0 && x < W && y < H;

export const kage = {
  // 欲張りすぎず囲み、隙のある線は踏みに行く
  think(p, dt) {
    const b = p.brain; b.wait = (b.wait ?? 0) - dt;
    const to = (x, y) => (p.ta = Math.atan2(y - p.y, x - p.x));
    if (b.wait <= 0) {
      b.wait = 0.16 + this.r() * 0.14; b.prey = null;
      let hd = 1e9; b.home = null;
      for (let c = 0; c < A; c += 1) if (this.own[c] === p.i + 1) { const x = (c % N) + 0.5, y = ((c / N) | 0) + 0.5, d = Math.hypot(x - p.x, y - p.y); if (d < hd) { hd = d; b.home = [x, y]; } }
      let threat = 1e9;
      for (const o of this.p) {
        if (o === p || !o.alive) continue;
        if (p.path.length) for (let i = 0; i < p.path.length; i += 3) threat = Math.min(threat, Math.hypot((p.path[i] % N) - o.x, ((p.path[i] / N) | 0) - o.y));
        if (o.path.length > 4 && o.safe <= 0) {
          let best = 1e9, at = null; for (let i = 0; i < o.path.length; i += 2) { const x = o.path[i] % N, y = (o.path[i] / N) | 0, d = Math.hypot(x - p.x, y - p.y); if (d < best) { best = d; at = [x + 0.5, y + 0.5]; } }
          if (best < 17 && (!b.prey || best < b.pd)) { b.prey = at; b.pd = best; }
        }
      }
      b.flee = p.out && (threat < hd * 1.25 + 3 || p.path.length > b.max || this.left < hd / KAGE.V + 1.5);
      if (b.prey && p.out && threat < b.pd) b.prey = null;
    }
    if (b.flee && b.home) { b.plan = null; return to(...b.home); }
    if (b.prey) { b.plan = null; return to(...b.prey); }
    if (!b.plan || !b.plan.length) {
      if (p.out && b.home) return to(...b.home);
      const L = 7 + this.r() * 11, a = this.r() * 6.28, s = this.r() < 0.5 ? 1 : -1, cl = (v) => Math.max(3, Math.min(N - 3, v));
      const P = (d, e) => [cl(p.x + Math.cos(a) * d + Math.cos(a + (s * Math.PI) / 2) * e), cl(p.y + Math.sin(a) * d + Math.sin(a + (s * Math.PI) / 2) * e)];
      b.plan = [P(L, 0), P(L, L * 0.9), P(0, L * 0.9)]; b.max = 34 + this.r() * 30;
    }
    if (Math.hypot(b.plan[0][0] - p.x, b.plan[0][1] - p.y) < 1.8) { b.plan.shift(); if (!b.plan.length) return; }
    to(...b.plan[0]);
  },
  drive(dt) { for (const p of this.p) if (this.seats[p.i].cpu && p.alive) { p.brain ||= {}; this.think(p, dt); } },
};
export const oni = {
  // 何秒後に燃えるか（燃えないマスは Infinity）
  danger(extra) {
    const t = new Float32Array(W * H).fill(Infinity), bs = (extra ? [...this.bombs, extra] : this.bombs).map((b) => ({ x: Math.round(b.x), y: Math.round(b.y), t: b.t, r: b.r }));
    for (const c of this.fire.keys()) t[c] = 0;
    for (let n = 0; n < bs.length; n++) for (const b of bs) for (const o of bs) if (o !== b && o.t > b.t && ((o.x === b.x && Math.abs(o.y - b.y) <= b.r) || (o.y === b.y && Math.abs(o.x - b.x) <= b.r))) o.t = b.t;
    for (const b of bs) { t[at(b.x, b.y)] = Math.min(t[at(b.x, b.y)], b.t); for (let d = 1; d <= 4; d++) for (let n = 1; n <= b.r; n++) { const x = b.x + DIRS[d][0] * n, y = b.y + DIRS[d][1] * n; if (!inside(x, y) || this.grid[at(x, y)]) break; t[at(x, y)] = Math.min(t[at(x, y)], b.t); } }
    if (this.t > SUDDEN - 3) for (let n = this.fell; n < Math.min(this.spiral.length, this.fell + 14); n++) t[this.spiral[n]] = Math.min(t[this.spiral[n]], Math.max(0.05, SUDDEN + n * 0.24 - this.t));
    return t;
  },
  // 安全に通れる道を広げる。from からの距離と最初の一歩
  reach(p, danger, extra) {
    const sx = Math.round(p.x), sy = Math.round(p.y), v = PACE(p.spd), first = new Int8Array(W * H).fill(-1), dist = new Int16Array(W * H).fill(-1), q = [at(sx, sy)]; dist[q[0]] = 0; first[q[0]] = 0;
    for (let h = 0; h < q.length; h++) { const c = q[h], x = c % W, y = (c / W) | 0; for (let d = 1; d <= 4; d++) { const X = x + DIRS[d][0], Y = y + DIRS[d][1], n = at(X, Y); if (!inside(X, Y) || dist[n] >= 0 || this.grid[n] || this.bombAt(X, Y) || (extra && extra.x === X && extra.y === Y)) continue; const t = (dist[c] + 1) / v; if (danger[n] < t + 0.32 && danger[n] > t - 0.75) continue; dist[n] = dist[c] + 1; first[n] = first[c] || d; q.push(n); } }
    return { dist, first, q };
  },
  think(p, dt) {
    if (!p.d) for (const k of ["x", "y"]) { const e = Math.round(p[k]) - p[k]; p[k] += Math.sign(e) * Math.min(Math.abs(e), PACE(p.spd) * dt); } // マスの中央で止まる
    const b = p.brain; b.wait -= dt; if (b.wait > 0) return; b.wait = 0.07 + this.r() * 0.08;
    const here = at(Math.round(p.x), Math.round(p.y)), D = this.danger(), R = this.reach(p, D), centred = Math.abs(p.x - Math.round(p.x)) + Math.abs(p.y - Math.round(p.y)) < 0.22;
    if (D[here] < Infinity) { const s = R.q.find((c) => D[c] === Infinity); p.d = s === undefined ? 0 : R.first[s]; return; }
    const foe = this.p.filter((o) => o !== p && o.alive), lines = (c, n) => { const o = []; for (let d = 1; d <= 4; d++) for (let k = 1; k <= n; k++) { const x = (c % W) + DIRS[d][0] * k, y = ((c / W) | 0) + DIRS[d][1] * k; if (!inside(x, y) || this.grid[at(x, y)] === 1) break; o.push(at(x, y)); if (this.grid[at(x, y)] === 2) break; } return o; };
    const worth = (c) => { const l = lines(c, p.rng); return l.filter((q) => this.grid[q] === 2).length * 1.1 + foe.filter((o) => { const q = at(Math.round(o.x), Math.round(o.y)); return q === c || l.includes(q); }).length * 4; };
    if (centred && this.bombs.filter((q) => q.by === p.i).length < p.cnt && worth(here) >= 1 && this.r() < 0.75) {
      const e = { x: here % W, y: (here / W) | 0, t: FUSE, r: p.rng }, D2 = this.danger(e), R2 = this.reach(p, D2, e);
      if (R2.q.some((c) => D2[c] === Infinity && R2.dist[c] / PACE(p.spd) < FUSE - 0.55)) { this.put(p); b.wait = 0; return; }
      (b.bad ||= new Map()).set(here, this.t + 2.5);
    }
    let best = null, bs = -1e9;
    for (const c of R.q) { if (D[c] < Infinity) continue; const s = (this.items.has(c) ? 7 : 0) + worth(c) * 1.3 - R.dist[c] * 0.55 - (foe.length ? Math.min(...foe.map((o) => Math.abs(o.x - (c % W)) + Math.abs(o.y - ((c / W) | 0)))) * 0.16 : 0) + (c === b.goal ? 0.8 : 0) - (b.bad?.get(c) > this.t ? 12 : 0); if (s > bs) { bs = s; best = c; } }
    b.goal = best; const step = best === null ? 0 : R.first[best], n = best === null ? here : at((here % W) + DIRS[step][0], ((here / W) | 0) + DIRS[step][1]);
    p.d = D[n] < Infinity ? 0 : step;
  },
  drive(dt) { if (this.t > 0) for (const p of this.p) if (this.seats[p.i].cpu && p.alive) { p.brain ||= { wait: 0 }; this.think(p, dt); } },
};
export const doku = {
  // 手札から計算し、ときどき勘で動く
  think(p) {
    if (this.ph === "drink") { const left = [0, 1, 2, 3, 4, 5].filter((n) => !p.drunk.includes(n)); return this.sip(left[Math.floor(this.r() * left.length)]); }
    const good = p.hand.map((c, x) => [c, x]).filter(([c]) => c === this.table || c === 3).map(([, x]) => x), bad = p.hand.map((c, x) => [c, x]).filter(([c]) => c !== this.table && c !== 3).map(([, x]) => x);
    if (this.last) {
      const n = this.last.n, empty = !this.p[this.last.by].hand.length;
      if (this.mustCall() || good.length + n > 8) return this.call();
      const fear = p.drunk.length * 0.035;
      if (0.05 + 0.15 * (n - 1) + 0.085 * good.length + (empty ? 0.22 : 0) - fear + this.r() * 0.42 > 0.5) return this.call();
    }
    const pick = (a, n) => a.sort(() => this.r() - 0.5).slice(0, n);
    if (good.length && (this.r() < 0.72 || !bad.length)) this.lay(pick(good, this.r() < 0.35 ? 2 : 1)); else this.lay(pick(bad, this.r() < 0.28 && bad.length > 1 ? 2 : 1));
  },
  drive(dt) {
    if (this.ph !== "play" && this.ph !== "drink") return; const s = this.ph === "play" ? this.turn : this.loser; if (!this.seats[s].cpu) return;
    if (this.bv !== this.v) { this.bv = this.v; this.bt = this.seats.some((s) => !s.cpu) && this.p.every((p) => !p.alive || this.seats[p.i].cpu) ? 0.6 : 1.3 + this.r() * 2.4; if (this.r() < 0.12) this.input(s, { t: "say", n: Math.floor(this.r() * 4) }); if (this.bv !== this.v) this.bv = this.v; }
    this.bt -= dt; if (this.bt <= 0) this.think(this.p[s]);
  },
};
// 弾や爆弾をよけながら、クラスに合った間合いを保つ。角度を12個ためして、いちばん良いほうへ動く
export const tama = {
  think(p, b) {
    const f = this.f, foes = f.foes(p.i), s = p.s, cls = s.cls; if (!foes.length) return (p.a = null);
    let T = null, bd = 1e9; for (const o of foes) { const d = Math.hypot(o.x - p.x, o.y - p.y) + o.hp * 0.02 - (o.i === f.king ? 1.5 : 0); if (d < bd) { bd = d; T = o; } }
    const d = Math.hypot(T.x - p.x, T.y - p.y), to = Math.atan2(T.y - p.y, T.x - p.x), open = sees(f, p, T), fog = ring(f.t + 1.2, f), cx = f.W / 2, cy = f.H / 2, fire = vents(f, f.t + 0.25).filter((v) => v[3] > 0.35), low = p.hp < p.max * 0.35;
    const want = cls === "kama" ? (low && !s.ikari ? 2.6 : s.nami ? 1.6 : 1) : s.wa ? Math.min(1.7, CLASS[cls].want) : low ? CLASS[cls].want + 1 : CLASS[cls].want, wall = cls === "gun" ? open : true;
    if ((b.flip -= 1) <= 0) { b.side = this.r() < 0.5 ? 1 : -1; b.flip = 3 + this.r() * 9; }
    const near = f.b.filter((q) => q.by !== p.i && Math.hypot(q.x - p.x, q.y - p.y) < 4), lobs = f.lobs.filter((q) => q.by !== p.i && Math.hypot(q.x - p.x, q.y - p.y) < q.r + 1.6), men = f.men.filter((m) => m.by !== p.i && Math.hypot(m.x - p.x, m.y - p.y) < 2.6), kama = foes.filter((o) => o.s.cls === "kama" && cls !== "kama");
    // その場所にいたら、すぐ当たりそうな弾の数
    const risk = (x, y) => near.reduce((n, q) => { const rx = x - q.x, ry = y - q.y, v = q.vx * q.vx + q.vy * q.vy, t = Math.max(0, Math.min(0.7, (rx * q.vx + ry * q.vy) / v)), m = Math.hypot(rx - q.vx * t, ry - q.vy * t); return n + (m < R + q.r + 0.12 ? 1.3 - t : 0); }, 0) + lobs.reduce((n, q) => n + Math.max(0, 1 - Math.hypot(q.x - x, q.y - y) / (q.r + R)) * 2, 0) + men.reduce((n, m) => n + Math.max(0, 1.3 - Math.hypot(m.x - x, m.y - y)) * 0.8, 0);
    let best = null, bs = -1e9;
    for (let k = 0; k <= 12; k++) {
      const a = k === 12 ? null : (k / 12) * Math.PI * 2, x = p.x + (a === null ? 0 : Math.cos(a) * 0.9), y = p.y + (a === null ? 0 : Math.sin(a) * 0.9); let v = this.r() * 0.5;
      if (a !== null) { v += (cls === "kama" ? 0.3 : 0.6) * Math.cos(a - to - (b.side * Math.PI) / 2) + (wall ? Math.max(-1, Math.min(1, (d - want) * 0.6)) : 1.1) * Math.cos(a - to); if (x < R || y < R || x > f.W - R || y > f.H - R || shut(f, x, y)) v -= 2.5; if (d > 2 && shut(f, p.x + Math.cos(a) * 1.7, p.y + Math.sin(a) * 1.7)) v -= 0.7; } else v -= 0.4;
      for (const o of kama) v -= Math.max(0, 2.3 - Math.hypot(o.x - x, o.y - y)) * 0.8;
      if (Math.hypot(x - cx, y - cy) > fog - 0.6) v -= 3 + Math.hypot(x - cx, y - cy) - fog; v -= risk(x, y) * b.wary * (cls === "kama" ? 0.7 : 1); if (f.pools.some((c) => c.by !== p.i && Math.hypot(c.x - x, c.y - y) < c.r + 0.3)) v -= 1.5; if (f.mines.some((c) => c.by !== p.i && Math.hypot(c.x - x, c.y - y) < 0.9)) v -= 1.2; if (fire.some((c) => Math.hypot(c[0] - x, c[1] - y) < c[2] + 0.35)) v -= 2.2;
      if (f.heart && p.hp < p.max - 20) v += (Math.hypot(f.heart.x - p.x, f.heart.y - p.y) - Math.hypot(f.heart.x - x, f.heart.y - y)) * 1.6; if (v > bs) { bs = v; best = a; }
    }
    p.a = best; if (p.ch < 1) return; const scare = this.r() < b.nerve && near.some((q) => Math.hypot(q.x - p.x, q.y - p.y) < 1.5) && risk(p.x, p.y) > 0.9, clear = open && T.dash <= 0;
    if (cls === "gun") { if (scare) f.rush(p.i); else if (d < 2.6 && clear && (T.hp < 26 ? this.r() < 0.35 : this.r() < 0.04)) { p.a = to; f.rush(p.i); } else if (s.maki && d < 5 && this.r() < 0.06) f.rush(p.i); }
    else if (cls === "kama") { if (clear && d > 1.7 && d < 4.6 && this.r() < 0.42) { p.a = to; f.rush(p.i); } else if (scare) f.rush(p.i); }
    else if (cls === "bomb") { if (d < 2 * (1 + 0.3 * s.fuku) ? this.r() < 0.5 : scare) f.rush(p.i); }
    else if (d < 6.5 && this.r() < 0.35) f.rush(p.i);
  },
  drive(dt) {
    this.seats.forEach((seat, i) => {
      if (!seat.cpu) return; const u = this.u[i], b = (u.b ||= { w: 0, flip: 0, side: 1, wary: CPU.wary, nerve: CPU.nerve, wait: 0.7 + this.r() * 1.6 });
      if (this.ph === "class") { if (!this.cls[i] && (b.wait -= dt) <= 0) { const K = Object.keys(CLASS), F = K.filter((k) => !this.cls.includes(k)), L = F.length ? F : K; this.input(i, { t: "cls", c: L[Math.floor(this.r() * L.length)] }); } return; }
      if (this.ph === "pick" && u.picks > 0) { if (b.n !== this.n * 9 + u.picks) { b.n = this.n * 9 + u.picks; b.wait = 0.8 + this.r() * 1.8; } if ((b.wait -= dt) <= 0) { const c = this.c[i], w = u.offer.map((k) => this.r() * 1.6 + (c[k] ? 0.25 : 0) + (Object.values(COMBO).some((q) => q.need.includes(k) && !c[k] && q.need.some((o) => o !== k && c[o])) ? 0.5 : 0)); this.input(i, { t: "pick", n: w.indexOf(Math.max(...w)) }); } }
      const p = this.f.p[i]; if (this.ph !== "fight" || !p.alive) return; if ((b.w -= dt) <= 0) { b.w = CPU.slow + this.r() * 0.2; this.think(p, b); }
    });
  },
};
// 強さ。反応の間隔(秒)、弾を避けたがる度合い、必殺でよける確率
export const CPU = { slow: 0.3, wary: 0.45, nerve: 0.05 };
