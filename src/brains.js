// CPUの考え方。席の cpu が付いた人だけを動かす（テストでは全員をこれで戦わせる）
import { KAGE, ONI, PACE } from "../public/shared.js";
import { PARTS, tagsOf } from "../public/jar.js";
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
// 持っている系統に寄せて部位を選び、隣が大事な部位は真ん中に置く
export const kodoku = {
  worth(p, id, lv = 1) {
    const d = PARTS[id], own = p.parts.filter((q) => q && q.id !== id), T = tagsOf(own), gives = own.map((q) => PARTS[q.id].give || "").join("") + (p.head === "dango" ? "殻" : "");
    let x = 3 + (d.rare ? 1.2 : 0) + (d.src ? 1 : 0) + lv * 2.2; for (const t of d.tags) if (t !== "芯") { const n = T[t] || 0; x += n * 1.1 + (n === 2 || n === 4 ? 1.6 : 0); }
    if (d.need && ![...d.need].every((t) => gives.includes(t))) x -= 5; if (own.length > 1 && !own.some((q) => PARTS[q.id].src) && !d.src) x -= 3; return x;
  },
  place(p) { const a = p.parts, n = a.length, put = (x, y) => { if (x !== y) this.input(p.i, { t: "move", a: x, b: y }); }; const k = a.findIndex((q) => q && PARTS[q.id].adj); if (k >= 0) put(k, 2); if (p.head === "mukade") { const f = a.findIndex((q) => q && PARTS[q.id].cd && !PARTS[q.id].adj); if (f > 0) put(f, 0); } if (a.some((q) => !q) && n) { const m = a.map((q, i) => (q ? i : -1)).filter((i) => i >= 0); m.forEach((from, to) => from !== to && put(from, to)); } },
  choose(p, list, lv) { // いちばん良い部位と、置き換える場所
    let b = null, bs = -99; list.forEach((id, n) => { if (!id) return; const same = p.parts.find((q) => q?.id === id); if (same?.lv >= 3) return; const x = this.worth(p, id, same ? same.lv + 1.6 : lv) + this.r() * 5; if (x > bs) { bs = x; b = { t: "take", n, same }; } });
    if (b && !b.same && !p.parts.includes(null)) { let w = 99; p.parts.forEach((q, s) => { const x = this.worth(p, q.id, q.lv); if (x < w) { w = x; b.s = s; } }); if (w > bs - 0.5) return null; } return b;
  },
  drive(dt) {
    for (const p of this.p) {
      if (!this.seats[p.i].cpu) continue; const k = `${this.ph}${this.night}${this.ph === "snatch" ? this.queue[0] : ""}`, turn = this.ph !== "snatch" || this.queue[0] === p.i;
      if (p.bk !== k) { p.bk = k; p.bw = 1.2 + this.r() * 1.6; } p.bw -= dt; if (p.bw > 0 || !turn) continue; p.bw = 0.7 + this.r() * 0.9;
      if (this.ph === "head" && !p.head) this.input(p.i, { t: "head", id: p.heads[Math.floor(this.r() * 3)] });
      else if (this.ph === "snatch") { const b = this.choose(p, this.pool, 2); if (b) this.input(p.i, b); else this.t = Math.min(this.t, 0.1); }
      else if (this.ph === "draft" && !p.ready) { const b = p.picks > 0 && this.choose(p, p.offer, 1); if (b) this.input(p.i, b); else if (p.picks > 0 && p.free > 0) this.input(p.i, { t: "roll" }); else { this.place(p); this.input(p.i, { t: "ready" }); } }
    }
  },
};
