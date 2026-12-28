// サーバーとスマホの両方で使う、移動の計算と定数。同じ式で先読みするので操作が遅れて見えない
export const KAGE = { N: 72, V: 13, TURN: 10, SEC: 100, RUSH: 20 };

// 影踏み: 向きをなめらかに変えながら進み続ける
export function glide(p, dt, mul = 1) {
  let d = p.ta - p.a;
  d = Math.atan2(Math.sin(d), Math.cos(d));
  p.a += Math.max(-KAGE.TURN * dt, Math.min(KAGE.TURN * dt, d));
  p.x = Math.max(1, Math.min(KAGE.N - 1.01, p.x + Math.cos(p.a) * KAGE.V * mul * dt));
  p.y = Math.max(1, Math.min(KAGE.N - 1.01, p.y + Math.sin(p.a) * KAGE.V * mul * dt));
}

// 力の組み合わせでできる合体技
export const made = (combo, c) => Object.keys(combo).filter((k) => combo[k].need.every((q) => c[q]));
