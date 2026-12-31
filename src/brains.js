// CPUの考え方。席の cpu が付いた人だけを動かす（テストでは全員をこれで戦わせる）
import { KIN } from "../public/kin.js";
import { CLASS, COMBO, R, combos, evos, gain, ring, shut, sees, vents } from "../public/tama-core.js";
import { STYLE } from "../public/tama-style.js";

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
      if (this.ph === "class") { if (!this.cls[i] && (b.wait -= dt) <= 0) { const K = Object.keys(CLASS), F = K.filter((k) => !this.cls.includes(k)), L = F.length ? F : K; this.input(i, { t: "cls", c: L[Math.floor(this.r() * L.length)], k: Math.floor(Math.random() * 4), g: Math.min(6, (seat.wit ?? 1) * 2 + Math.floor(Math.random() * 2)) }); } return; }
      if (this.ph === "pick" && u.picks > 0) { if (b.n !== this.n * 9 + u.picks) { b.n = this.n * 9 + u.picks; b.wait = 0.8 + this.r() * 1.8; } if ((b.wait -= dt) <= 0) { const c = this.c[i], w = u.offer.map((k) => { const d = gain(c, k, this.menu[this.cls[i]]), up = (f) => f(d).length - f(c).length, on = combos(c).some((q) => c[`*${q}`] < 2 && COMBO[q].need.includes(k)); return (k[0] === "*" ? 1.2 : k[0] === "!" ? 1.4 : 0) + this.r() * 1.6 + (up(combos) > 0 ? 0.6 : 0) + (up(evos) > 0 ? 1.6 : 0) + (on ? 0.45 : 0) + (up(combos) + up(evos) > 0 || on ? b.wise || 0 : 0); }); this.input(i, { t: "pick", n: w.indexOf(Math.max(...w)) }); } }
      const p = this.f.p[i], ks = this.f.kills[i]; if (b.kn !== this.n) { b.kn = this.n; b.ks = 0; } if (ks > b.ks) { b.ks = ks; if (this.r() < 0.4) this.input(i, { t: "yell" }); } if (this.ph !== "fight" || !p.alive) return; if ((b.w -= dt) <= 0) { b.w = b.slow * (1 + this.r() * 0.66); if (this.r() < b.lazy) p.a = null; else this.think(p, b); }
    });
  },
};
// 強さ。弱い、ふつう、強い、鬼。反応の間隔(秒)、弾を避けたがる度合い、必殺でよける確率、奥義の使いそびれ、棒立ちになる確率
export const CPU = [{ slow: 0.62, wary: 0.08, nerve: 0, late: 0.3, lazy: 0.3 }, { slow: 0.3, wary: 0.45, nerve: 0.05, late: 1, lazy: 0 }, { slow: 0.1, wary: 0.7, nerve: 0.4, late: 1.6, lazy: 0, wise: 1.6, look: 6 }, { slow: 0.075, wary: 0.8, nerve: 0.55, late: 2.2, lazy: 0, wise: 2.4, look: 7 }];
