// サーバーとスマホの両方で使う、移動の計算と定数。同じ式で先読みするので操作が遅れて見えない
export const KAGE = { N: 72, V: 13, TURN: 10, SEC: 100, RUSH: 20 };
export const ONI = { W: 11, H: 13, WIN: 2, FUSE: 2.2, SUDDEN: 45 };

// 影踏み: 向きをなめらかに変えながら進み続ける
export function glide(p, dt, mul = 1) {
  let d = p.ta - p.a;
  d = Math.atan2(Math.sin(d), Math.cos(d));
  p.a += Math.max(-KAGE.TURN * dt, Math.min(KAGE.TURN * dt, d));
  p.x = Math.max(1, Math.min(KAGE.N - 1.01, p.x + Math.cos(p.a) * KAGE.V * mul * dt));
  p.y = Math.max(1, Math.min(KAGE.N - 1.01, p.y + Math.sin(p.a) * KAGE.V * mul * dt));
}

// 鬼火: マス目に沿って歩く。角では少しずれていても曲がれる。d: 0止 1上 2右 3下 4左
export function walk(p, d, speed, dt, solid) {
  if (!d) return;
  let m = speed * dt;
  const hor = d === 2 || d === 4, s = d === 2 || d === 3 ? 1 : -1, A = hor ? "x" : "y", B = hor ? "y" : "x";
  const wall = (a, b) => (hor ? solid(a, b) : solid(b, a));
  const cur = Math.round(p[A]), row = Math.round(p[B]), off = p[B] - row, ahead = (cur - p[A]) * s;
  const shut = wall(cur + s, row);
  if (shut && ahead <= 0.001) {
    const alt = row + Math.sign(off);
    if (Math.abs(off) > 0.08 && !wall(cur + s, alt) && !wall(cur, alt)) p[B] += Math.sign(off) * Math.min(m, 1 - Math.abs(off));
    return;
  }
  if (Math.abs(off) > 0.001) {
    const q = Math.min(m, Math.abs(off));
    p[B] -= Math.sign(off) * q; m -= q * 0.7;
    if (Math.abs(p[B] - row) > 0.3) return;
  }
  p[A] += s * (shut ? Math.min(m, Math.max(0, ahead)) : m);
}
export const PACE = (n) => 3.7 + n * 0.45;
