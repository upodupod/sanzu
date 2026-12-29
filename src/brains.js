// CPUの考え方。席の cpu が付いた人だけを動かす（テストでは全員をこれで戦わせる）
import { KIN } from "../public/kin.js";
import { KAGE } from "../public/shared.js";
import { DRAG, VMAX } from "../public/hajiki-core.js";
import { DIR, H, START, TRAPS, W, fits, jump, route, stride } from "../public/wana-core.js";
import { CLASS, COMBO, R, combos, evos, gain, ring, shut, sees, vents } from "../public/tama-core.js";
import { STYLE } from "../public/tama-style.js";
const { N } = KAGE, A = N * N;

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
// 狙いを20通りためし打ちして、いちばん良いものを選ぶ。相手の動きは分からないので、よく外れる
export const hajiki = {
  think(p) {
    const f = this.f, foes = f.foes(p.i), L = [], add = (x, y, k) => { const d = Math.hypot(x - p.x, y - p.y), a = Math.atan2(y - p.y, x - p.x), w = Math.sqrt(2 * DRAG * d) / VMAX / p.s.v; for (const q of k) L.push({ a: a + (this.r() - 0.5) * 0.12, p: Math.max(0.2, Math.min(1, w * q)) }); };
    for (const o of foes) add(o.x, o.y, [1, 1.35, 2]); for (let n = 0; n < 5 && f.sk.length; n++) { const s = f.sk[Math.floor(this.r() * f.sk.length)]; add(s[1], s[2], [1.15]); } add(f.W / 2, f.H / 2, [0.9]); for (let n = 0; n < 5; n++) L.push({ a: this.r() * 6.28, p: 0.3 + this.r() * 0.6 }); if (p.s.iwa) L.push({ a: 0, p: 0 });
    const guess = foes.map((o) => (this.r() < 0.5 ? { a: Math.atan2(p.y - o.y, p.x - o.x) + (this.r() - 0.5) * 0.2, p: 0.5 + this.r() * 0.5 } : null)); // 相手は半分くらい、こちらをねらってくる
    const at = (g, o) => g.edge[g.cell(o.x, o.y)], trial = (a, aims) => {
      const g = f.clone(), me = g.p[p.i], n = me.n; g.r = Math.random; foes.forEach((o, k) => (g.p[o.i].aim = aims?.[k])); me.aim = a; g.launch(); while (g.step(1 / 60)); g.settle(); let v = (me.n - n) * 0.14;
      if (!me.alive) v -= 7; else v -= at(g, me) * 1.6 + (g.cr[g.cell(me.x, me.y)] ? 1 : 0) + (me.life < p.life ? 3 : 0); for (const o of foes) { const q = g.p[o.i]; v += !q.alive ? 4.5 : (at(g, q) - at(f, o)) * 1.4; } return v;
    }; let best = L[0], bs = -1e9; for (const a of L) { const v = this.r() * 1.1 + (trial(a) + trial(a, guess)) / 2; if (v > bs) { bs = v; best = a; } } return best;
  },
  drive(dt) {
    this.seats.forEach((seat, i) => {
      if (!seat.cpu) return; const u = this.u[i], b = (u.b ||= { w: 0 }), p = this.f.p[i];
      if (this.ph === "pick") return choose.call(this, i, b, dt); if (this.ph !== "aim" || !p.alive || this.set[i]) return; if (b.v !== this.f.turn + this.n * 99) { b.v = this.f.turn + this.n * 99; b.w = 0.7 + this.r() * 1.8; } if ((b.w -= dt) <= 0) this.input(i, { t: "aim", ...this.think(p) });
    });
  },
};
// 力を選ぶ。合体技になるものを好む
function choose(i, b, dt) {
  const u = this.u[i]; if (!u.picks) return; if (b.n !== this.n * 9 + u.picks) { b.n = this.n * 9 + u.picks; b.wait = 0.8 + this.r() * 1.8; } if ((b.wait -= dt) > 0) return; const c = this.c[i], w = u.offer.map((k) => this.r() * 1.6 + (c[k] ? 0.25 : 0) + (Object.values(this.combo).some((q) => q.need.includes(k) && !c[k] && q.need.some((o) => o !== k && c[o])) ? 0.5 : 0)); this.input(i, { t: "pick", n: w.indexOf(Math.max(...w)) });
}
// 少し先までためし走りして、生きて出口に近づく道を選ぶ。時間を読みちがえるので、ときどき引っかかる
export const wana = {
  think(p, b) {
    const f = this.f, w = this.w, i = p.i, s = p.s, far = Math.max(1, Math.min(4, Math.floor(s.v * s.air * (1 + Math.min(2, s.hops) * 0.85) - 0.35))); if (b.ver !== w.ver) { b.ver = w.ver; const g = w.fl.slice(); for (const [c, t] of w.broke) if (t <= 0) g[c] = 0; b.way = route(g, far); }
    const near = (x, y) => { let v = 99; const X = Math.floor(x), Y = Math.floor(y); for (let j = Y - 1; j <= Y + 1; j++) for (let k = X - 1; k <= X + 1; k++) if (k >= 0 && j >= 0 && k < W && j < H && b.way[j * W + k] >= 0) v = Math.min(v, b.way[j * W + k] + Math.hypot(k + 0.5 - x, j + 0.5 - y)); return v; }, T = f.time + b.slip, dt = 1 / 15, N = 12 + Math.round(s.air * 6); // slip: 読みちがい
    const here = near(p.x, p.y); if (!(here > b.far - 0.7) || b.run !== this.n) { b.far = here; b.run = this.n; b.stay = f.time; } const z = Math.max(0, Math.min(0.95, (f.time - b.stay - 1.2) / 3.5)); // z: 進めないまま待つほど、思いきって突っこむ
    const trial = (a, when) => { const q = { ...p, a }; let n = 0, soft = 0; for (let k = 0; k < N; k++) { if (k === when) jump(q); stride(q, dt, w, i); const c = w.cell(q.x, q.y); if (q.y < 1) return 60 - k; if (q.air <= 0 && (w.hole(c) || (w.kuzu.has(c) && !w.mine(w.kuzu.get(c), i) && ++soft > 5))) n = 1; else if (!f.veiled(p) && (w.hit(T + k * dt, q, i, b.shy) || (q.air <= 0 && q.y < START && f.ghosts.some((g) => !w.mine(g.t, i) && Math.hypot(g.x - q.x, g.y - q.y) < 0.7)) || (q.air <= 0 && f.fires.some((g) => g.by !== i && g.t > k * dt && Math.hypot(g.x - q.x, g.y - q.y) < g.r + 0.25)))) n = 1; if (n) return (k * 1.6 - 30) * (1 - z) - 2 * z - near(q.x, q.y) * (0.3 + 0.7 * z); } return -near(q.x, q.y); };
    let best = null, bs = -1e9, now = false; const air = p.air > 0; for (let n = 0; n <= 12; n++) { const a = n === 12 ? null : (n / 12) * 6.28319; for (const when of n === 12 ? [-1] : air && p.hop < 1 ? [-1] : [-1, 0, 3]) { const v = trial(a, when) + this.r() * 0.35 - (when === 0 ? 0.25 : 0); if (v > bs) { bs = v; best = a; now = when === 0; } } }
    p.a = best; if (now) f.hop(i);
  },
  // 人が通りそうな道の上に置く
  lay(i) {
    const u = this.u[i], w = this.w, n = Math.floor(this.r() * u.hand.length), k = u.hand[n]; if (k === "kowa") { const t = this.traps.filter((t) => t.by !== i)[0]; if (t) return { n, x: t.x, y: t.y, d: 0 }; }
    for (let q = 0; q < 60; q++) { let c = START * W + Math.floor(this.r() * W); const L = []; for (let m = 0; m < 60 && c >= W; m++) { let nb = -1; for (const [x, y] of this.mix(DIR)) for (const e of [1, 2]) { const X = (c % W) + x * e, Y = ((c / W) | 0) + y * e, o = Y * W + X; if (X >= 0 && Y >= 0 && X < W && Y < H && w.way[o] >= 0 && w.way[o] < w.way[c] && nb < 0) nb = o; } if (nb < 0) break; c = nb; L.push(c); } const o = L[Math.floor(this.r() * L.length)]; if (o === undefined) continue; const x = o % W, y = (o / W) | 0, d = TRAPS[k].turn ? Math.floor(this.r() * 4) : 0; if (fits(w, k, x, y, d)) return { n, x, y, d }; }
    return null;
  },
  drive(dt) {
    this.seats.forEach((seat, i) => {
      if (!seat.cpu) return; const u = this.u[i], b = (u.b ||= { w: 0, slip: 0, shy: 0.1 }), p = this.f?.p[i]; if (this.ph === "pick") return choose.call(this, i, b, dt);
      if (this.ph === "place") { if (!u.left) return; if (b.v !== this.n * 9 + u.left) { b.v = this.n * 9 + u.left; b.w = 1.5 + this.r() * 3.5; } if ((b.w -= dt) <= 0) { const m = this.lay(i); if (m) this.input(i, { t: "trap", ...m }); b.w = 0.5; } return; }
      if (!p?.on || (this.ph !== "run" && this.ph !== "ready") || !this.f.ready(p)) return; if ((b.w -= dt) <= 0) { b.w = RUN.slow + this.r() * 0.12; if (this.r() < 0.3) { b.slip = (this.r() - 0.5) * RUN.slip; b.shy = this.r() * 0.16; } this.think(p, b); }
    });
  },
};
export const RUN = { slow: 0.13, slip: 0.5 }; // 考える間隔(秒)と、時間の読みちがいの幅(秒)
// 弾や爆弾をよけながら、クラスに合った間合いを保つ。角度を12個ためして、いちばん良いほうへ動く
export const tama = {
  // 強いCPUだけ: a へ動いた(act なら必殺も使った)あとの約0.6秒を頭の中で試し、おたがいの命の変わり方で比べる
  dream(p, a, act) {
    const g = this.f.copy(), q = g.p[p.i], sum = () => { let v = q.alive ? q.hp / q.max : -0.5; for (const o of g.p) if (o.i !== p.i) { if (g.mate(o.i, p.i)) v += (o.alive ? o.hp / o.max : o.re * 0.8 - 0.4) * 0.7; else v -= (o.alive ? o.hp / o.max : -0.4) / (g.p.length > 2 ? 2 : 1); } return v; }, was = sum(); q.a = a; if (act) g.rush(p.i); for (let n = 0; n < 9; n++) g.step(1 / 15); return sum() - was;
  },
  think(p, b) {
    const f = this.f, foes = f.foes(p.i), s = p.s, cls = s.cls; if (!foes.length) return (p.a = null);
    let T = null, bd = 1e9; for (const o of foes) { const d = Math.hypot(o.x - p.x, o.y - p.y) + o.hp * 0.02 - (o.i === f.king ? 1.5 : 0); if (d < bd) { bd = d; T = o; } }
    const d = Math.hypot(T.x - p.x, T.y - p.y), to = Math.atan2(T.y - p.y, T.x - p.x), open = sees(f, p, T), fog = ring(f.t + 1.2, f), cx = f.W / 2, cy = f.H / 2, fire = vents(f, f.t + 0.25).filter((v) => v[3] > 0.35), low = p.hp < p.max * 0.35;
    const K = KIN[cls]?.bot, want = K?.want ? K.want(p, s) + (low ? 0.6 : 0) : s.want ? s.want + (low && s.want > 2 ? 1 : 0) : cls === "kama" ? (low && !s.ikari ? 2.6 : s.nami ? 1.6 : 1) : s.wa ? Math.min(1.7, CLASS[cls].want) : low ? CLASS[cls].want + 1 : CLASS[cls].want, wall = (cls === "gun" || cls === "ten" || K?.sight) && !s.wild ? open : true;
    if ((b.flip -= 1) <= 0) { b.side = this.r() < 0.5 ? 1 : -1; b.flip = (3 + this.r() * 9) * (K?.flip || 1); }
    const near = f.b.filter((q) => !f.mate(q.by, p.i) && Math.hypot(q.x - p.x, q.y - p.y) < 4), lobs = f.lobs.filter((q) => !f.mate(q.by, p.i) && Math.hypot(q.x - p.x, q.y - p.y) < q.r + 1.6), men = f.men.filter((m) => !f.mate(m.by, p.i) && Math.hypot(m.x - p.x, m.y - p.y) < 2.6), kama = foes.filter((o) => o.s.cls === "kama" && cls !== "kama");
    // その場所にいたら、すぐ当たりそうな弾の数
    const risk = (x, y) => near.reduce((n, q) => { const rx = x - q.x, ry = y - q.y, v = q.vx * q.vx + q.vy * q.vy, t = Math.max(0, Math.min(0.7, (rx * q.vx + ry * q.vy) / v)), m = Math.hypot(rx - q.vx * t, ry - q.vy * t); return n + (m < R + q.r + 0.12 ? 1.3 - t : 0); }, 0) + lobs.reduce((n, q) => n + Math.max(0, 1 - Math.hypot(q.x - x, q.y - y) / (q.r + R)) * 2, 0) + men.reduce((n, m) => n + Math.max(0, 1.3 - Math.hypot(m.x - x, m.y - y)) * 0.8, 0);
    // 倒れた味方がいたら、敵が近すぎないかぎり助けに行き、起きるまでそばで粘る
    const down = f.team && f.p.find((o) => !o.alive && o.up && f.mate(o.i, p.i)), safe = down && !low && foes.every((o) => Math.hypot(o.x - down.x, o.y - down.y) > 1.6) ? 1.5 + b.wary : 0, sd = (x, y) => Math.max(0.7, Math.hypot(down.x - x, down.y - y));
    let best = null, bs = -1e9; const all = [];
    for (let k = 0; k <= 12; k++) {
      const a = k === 12 ? null : (k / 12) * Math.PI * 2, x = p.x + (a === null ? 0 : Math.cos(a) * 0.9), y = p.y + (a === null ? 0 : Math.sin(a) * 0.9); let v = this.r() * 0.5;
      if (a !== null) { v += (cls === "kama" ? 0.3 : K?.spin || 0.6) * Math.cos(a - to - (b.side * Math.PI) / 2) + (wall ? Math.max(-1, Math.min(1, (d - want) * 0.6)) : 1.1) * Math.cos(a - to); if (x < R || y < R || x > f.W - R || y > f.H - R || shut(f, x, y)) v -= 2.5; if (d > 2 && shut(f, p.x + Math.cos(a) * 1.7, p.y + Math.sin(a) * 1.7)) v -= 0.7; } else v += K?.still ? K.still(f, p, s) : -0.4;
      for (const o of kama) v -= Math.max(0, 2.3 - Math.hypot(o.x - x, o.y - y)) * 0.8;
      if (Math.hypot(x - cx, y - cy) > fog - 0.6) v -= 3 + Math.hypot(x - cx, y - cy) - fog; v -= risk(x, y) * b.wary * (cls === "kama" ? 0.7 : 1); if (f.pools.some((c) => !f.mate(c.by, p.i) && Math.hypot(c.x - x, c.y - y) < c.r + 0.3)) v -= 1.5; if (f.mines.some((c) => !f.mate(c.by, p.i) && Math.hypot(c.x - x, c.y - y) < 0.9)) v -= 1.2; if (f.pots.some((c) => c.t <= 0 && Math.hypot(c.x - x, c.y - y) < 1.6)) v -= b.wary * 0.8; if (fire.some((c) => Math.hypot(c[0] - x, c[1] - y) < c[2] + 0.35)) v -= 2.2; for (const L of f.lanes) if (!f.mate(L.by, p.i) && L.t < L.T && b.wary > 0.2) { const c = Math.cos(L.a), n = Math.sin(L.a), q = Math.abs((y - L.y) * c - (x - L.x) * n); if ((x - L.x) * c + (y - L.y) * n > -0.6 && q < L.w + R) v -= 3 * (1.4 - q / (L.w + R)); }
      if (f.gem && p.ou < 1 && f.t > f.gemT - 1.6) v += (Math.hypot(f.gem[0] - p.x, f.gem[1] - p.y) - Math.hypot(f.gem[0] - x, f.gem[1] - y)) * (f.t > f.gemT ? 1.3 : 0.6); if (f.heart && p.hp < p.max - 20) v += (Math.hypot(f.heart.x - p.x, f.heart.y - p.y) - Math.hypot(f.heart.x - x, f.heart.y - y)) * 1.6; if (safe) v += (sd(p.x, p.y) - sd(x, y)) * safe; all.push([v, a]); if (v > bs) { bs = v; best = a; }
    }
    if (b.look) { all.sort((x, y) => y[0] - x[0]); const L = all.slice(0, b.look).map(([v, a]) => [v * 0.12 + this.dream(p, a) * 6, a, 0]), top = L.reduce((x, y) => (y[0] > x[0] ? y : x)); if (p.ch >= 1 && p.dash <= 0) for (const a of new Set([top[1], to, to + Math.PI / 2, to - Math.PI / 2])) L.push([bs * 0.12 - 0.35 + this.dream(p, a, 1) * 6, a, 1]); const go = L.reduce((x, y) => (y[0] > x[0] ? y : x)); p.a = go[1]; if (go[2]) f.rush(p.i); if (p.ou >= 1 && T.dash <= 0 && this.r() < (T.slow ? 0.8 : 0.3) && d < ({ gun: 7, kama: 4.5, bomb: 7, rei: 7, ten: 5.5 }[cls] ?? K.ult)) f.burst(p.i); if (!K?.always || p.ch < 1) return; }
    p.a = best; if (p.ou >= 1 && T.dash <= 0 && this.r() < (T.slow ? 0.6 : 0.22) * b.late && d < ({ gun: 8, kama: 5.5, bomb: 8, rei: 8, ten: 6 }[cls] ?? K.ult)) f.burst(p.i); if (p.ch < 1) return; if (STYLE[s.sty]?.dash && T.dash <= 0 && d < 6 && this.r() < 0.4) { p.a = s.sty === "yomeiri" ? to + b.side * (d < 3 ? 1.9 : 1.2) : to; return void f.rush(p.i); } const scare = this.r() < b.nerve && near.some((q) => Math.hypot(q.x - p.x, q.y - p.y) < 1.5) && risk(p.x, p.y) > 0.9, clear = open && T.dash <= 0;
    if (K) { if (K.rush(f, p, b, { d, to, T, s, scare, clear, open, r: () => this.r() })) f.rush(p.i); return; }
    if (cls === "gun") { if (scare) f.rush(p.i); else if (d < 2.6 && clear && (T.hp < 26 ? this.r() < 0.35 : this.r() < 0.04)) { p.a = to; f.rush(p.i); } else if (s.maki && d < 5 && this.r() < 0.06) f.rush(p.i); }
    else if (cls === "kama") { if (clear && d > 1.7 && d < 4.6 && this.r() < 0.42) { p.a = to; f.rush(p.i); } else if (scare) f.rush(p.i); }
    else if (cls === "bomb") { if (d < 2 * (1 + 0.3 * s.fuku) ? this.r() < 0.5 : scare) f.rush(p.i); }
    else if (cls === "ten") { if (scare) f.rush(p.i); else if (T.dash <= 0 && d > 3 && d < 5.2 && this.r() < 0.3) { p.a = to; f.rush(p.i); } } // 相手の足もとに降りる
    else if (d < 6.5 && this.r() < 0.35) f.rush(p.i);
  },
  drive(dt) { if (this.ph === "side") return;
    this.seats.forEach((seat, i) => {
      if (!seat.cpu) return; const u = this.u[i], b = (u.b ||= { w: 0, flip: 0, side: 1, ...CPU[seat.wit ?? 1], wait: 0.7 + this.r() * 1.6 });
      if (this.ph === "class") { if (!this.cls[i] && (b.wait -= dt) <= 0) { const K = Object.keys(CLASS), F = K.filter((k) => !this.cls.includes(k)), L = F.length ? F : K; this.input(i, { t: "cls", c: L[Math.floor(this.r() * L.length)], k: Math.floor(Math.random() * 4), g: (seat.wit ?? 1) * 2 + Math.floor(Math.random() * 2) }); } return; }
      if (this.ph === "pick" && u.picks > 0) { if (b.n !== this.n * 9 + u.picks) { b.n = this.n * 9 + u.picks; b.wait = 0.8 + this.r() * 1.8; } if ((b.wait -= dt) <= 0) { const c = this.c[i], w = u.offer.map((k) => { const d = gain(c, k, this.menu[this.cls[i]]), up = (f) => f(d).length - f(c).length, on = combos(c).some((q) => c[`*${q}`] < 2 && COMBO[q].need.includes(k)); return (k[0] === "*" ? 1.2 : k[0] === "!" ? 1.4 : 0) + this.r() * 1.6 + (up(combos) > 0 ? 0.6 : 0) + (up(evos) > 0 ? 1.6 : 0) + (on ? 0.45 : 0) + (up(combos) + up(evos) > 0 || on ? b.wise || 0 : 0); }); this.input(i, { t: "pick", n: w.indexOf(Math.max(...w)) }); } }
      const p = this.f.p[i], ks = this.f.kills[i]; if (b.kn !== this.n) { b.kn = this.n; b.ks = 0; } if (ks > b.ks) { b.ks = ks; if (this.r() < 0.4) this.input(i, { t: "yell" }); } if (this.ph !== "fight" || !p.alive) return; if ((b.w -= dt) <= 0) { b.w = b.slow * (1 + this.r() * 0.66); if (this.r() < b.lazy) p.a = null; else this.think(p, b); }
    });
  },
};
// 強さ。弱い、ふつう、強い。反応の間隔(秒)、弾を避けたがる度合い、必殺でよける確率、奥義の使いそびれ、棒立ちになる確率
export const CPU = [{ slow: 0.62, wary: 0.08, nerve: 0, late: 0.3, lazy: 0.3 }, { slow: 0.3, wary: 0.45, nerve: 0.05, late: 1, lazy: 0 }, { slow: 0.1, wary: 0.7, nerve: 0.4, late: 1.6, lazy: 0, wise: 1.6, look: 6 }];
