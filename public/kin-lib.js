// 技の道具箱。どのファイルも取りこまない(計算の本体は、渡された戦いの場 F の中にある)
export const R = 0.4, TAU = Math.PI * 2;
export const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), to = (a, b) => Math.atan2(b.y - a.y, b.x - a.x), turn = (a) => Math.atan2(Math.sin(a), Math.cos(a));
// 斬っても風でも消せない弾
export const firm = (b) => b.big || b.iron;
// 強さは D(攻撃力 × 体力の伸びに合わせた倍率 F.pw)でそろえる
export const D = (F, f, k = 1) => f.s.dmg * F.pw * k;
// いちばん近い敵。q: 届く広さ、see: 壁ごしは無し
export const foe = (F, f, q, see) => { let b = null, bd = q; for (const o of F.prey(f.i)) { const d = far(o, f); if (d < bd && (!see || F.see(f, o))) { bd = d; b = o; } } return b; };
// 動く相手の先をねらう
export const lead = (F, f, T, v, m = 0.95) => { const l = (far(T, f) / v) * F.r() * m; return (f.aim = Math.atan2(T.y + T.vy * l - f.y, T.x + T.vx * l - f.x)); };
export const have = (F, f, k) => F.b.reduce((n, b) => n + (b.by === f.i && !b.dead && b[k] ? 1 : 0), 0), fan = (n, w) => Array.from({ length: n }, (_, k) => (k - (n - 1) / 2) * w);
export const inside = (F, x, y) => x > 0.2 && y > 0.2 && x < F.W - 0.2 && y < F.H - 0.2, hold = (F, x, y, m = 0.4) => [Math.max(m, Math.min(F.W - m, x)), Math.max(m, Math.min(F.H - m, y))];
export const every = (e, k, T, dt, first = 0.6) => (e[k] = (e[k] ?? T * first) - dt) <= 0 && ((e[k] += T), true);
export const ringOf = (F, f, n, o, a0 = 0, x = f.x, y = f.y) => { for (let k = 0; k < n; k++) F.shoot(f, x, y, a0 + (k / n) * TAU, 1, { ev: 1, kid: 1, bo: 0, ...o }); };
// 狐火: 壁も抜けて、敵を追う
export const fox = (F, d, o = {}) => ({ d: d * F.pw, r: 0.21, h: 2.5, nuke: 1, v: 5.6, u0: 0.24, life: 1.5, el: 1, ...o });
export const wipe = (F, f, q) => { for (const b of F.b) if (!b.dead && !firm(b) && !F.mate(b.by, f.i) && far(b, f) < q + b.r) { b.dead = true; F.say("pop", b.x, b.y, b.by); } };
// まわりの敵をまとめて凍らせる
export const chill = (F, f, q, d, ice, pull = 0) => { F.say("chill", f.x, f.y, q, f.i); for (const o of F.foes(f.i)) if (o.dash <= 0 && o.inv <= 0 && far(o, f) < q + R) { if (pull) F.push(o, f, 99, -pull); F.touch(o, d * F.pw, f, 0, 0.5); o.ice = Math.max(o.ice, ice); } for (const m of [...F.men]) if (!F.mate(m.by, f.i) && far(m, f) < q) F.break(m, d * F.pw, f.i); };
// 点と線分のへだたり
export const seg = (o, x0, y0, x1, y1) => { const u = x1 - x0, v = y1 - y0, l = u * u + v * v, k = l ? Math.max(0, Math.min(1, ((o.x - x0) * u + (o.y - y0) * v) / l)) : 0; return Math.hypot(o.x - x0 - u * k, o.y - y0 - v * k); };
// 当たっている敵すべてに傷。gap 秒は続けて当たらない。men: お供への効き
export const strike = (F, f, test, d, { key = "z", gap = 0.4, k = 0.5, el = 0, kind = 0, push = 0, from = f, ice = 0, cold = 0, po = 0, men = 1 } = {}) => {
  const hot = (f.et["_" + key] ||= {}); let n = 0;
  for (const o of F.foes(f.i)) if (o.dash <= 0 && !(hot[o.i] > F.t) && test(o)) { hot[o.i] = F.t + gap; if (push) F.push(o, from, 99, push); F.touch(o, d, f, kind, k, el); if (o.inv <= 0) { if (ice) o.ice = Math.max(o.ice, ice); if (cold) o.cold = Math.max(o.cold, cold); if (po) { o.po = Math.min(12, o.po + po); o.pby = f.i; } } n++; }
  if (men) for (const m of [...F.men]) if (!F.mate(m.by, f.i) && !m.dead && !(m.hz > F.t) && test(m)) { m.hz = F.t + gap; F.break(m, d * men, f.i); }
  for (const q of F.pots) if (q.t <= 0 && test(q)) F.light(q, f.i); return n;
};
// 多角形の内側か。L: [[x,y]…]
export const within = (o, L, n = L.length) => { let c = false; for (let i = 0, j = n - 1; i < n; j = i++) { const [x, y] = L[i], [u, v] = L[j]; if (y > o.y !== v > o.y && o.x < ((u - x) * (o.y - y)) / (v - y) + x) c = !c; } return c; };
