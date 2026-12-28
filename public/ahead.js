// 自分の動きは待たずに先に描き、サーバーの答えとのずれを少しずつ直す
export class Ahead {
  constructor(step) { this.step = step; this.reset(null); }
  reset(p) { this.p = p && { ...p }; this.h = []; this.sent ??= new Map(); this.acc = 0; this.last = 0; }
  clear() { this.sent = new Map(); this.reset(null); }
  mark(q) { this.sent.set(q, performance.now()); if (this.sent.size > 80) this.sent.delete(this.sent.keys().next().value); }
  run(now) {
    if (!this.p) return; if (!this.last) this.last = now;
    this.acc = Math.min(0.1, this.acc + (now - this.last) / 1000); this.last = now;
    while (this.acc >= 1 / 60) { this.step(this.p, 1 / 60); this.acc -= 1 / 60; this.h.push([now - this.acc * 1000, this.p.x, this.p.y]); } if (this.h.length > 70) this.h.splice(0, this.h.length - 70);
  }
  // 「入力 q から qk コマ後」に自分がどこにいたかを思い出して比べる
  fix(x, y, q, qk, fps, far, loop = 0) { // loop: 川の端から反対側へ出る距離
    const now = performance.now(); if (!this.p) return;
    if (!this.sent.has(q)) this.sent.set(q, now - (qk * 1000) / fps - 40);
    const T = this.sent.get(q) + (qk * 1000) / fps; let b = null; for (let i = this.h.length - 1; i >= 0; i--) { b = this.h[i]; if (b[0] <= T) break; }
    const late = Math.max(0, Math.min(0.3, (now - T) / 1000)); this.late = this.late === undefined ? late : this.late * 0.9 + late * 0.1; // 通信の遅れ
    if (!b) return; let ex = x - b[1]; const ey = y - b[2]; if (loop && Math.abs(ex) > loop / 2) ex -= Math.sign(ex) * loop;
    if (Math.hypot(ex, ey) > far) { if (this.p.gt > 0) return; /* 鳥居をくぐった直後。サーバーが追いつくのを待つ */ this.p.x = x; this.p.y = y; this.h = []; return; }
    const k = 0.16; this.p.x += ex * k; this.p.y += ey * k; for (const s of this.h) { s[1] += ex * k; s[2] += ey * k; }
  }
}
// 他の人は、届いた位置の間をなめらかにつなぐ
export class Smooth {
  constructor(fps, lag) { this.f = 1000 / fps; this.lag = lag; this.clear(); }
  clear() { this.b = []; this.base = null; }
  push(k, v) { const d = performance.now() - k * this.f; if (this.base === null || d < this.base || d - this.base > 350) this.base = d; else this.base += (d - this.base) * 0.02; this.b.push([k, v]); if (this.b.length > 20) this.b.shift(); }
  at(now) { const b = this.b; if (!b.length) return null; const n = (now - this.base - this.lag) / this.f; let i = b.length - 1; while (i > 0 && b[i - 1][0] > n) i--; const B = b[i], A = b[Math.max(0, i - 1)]; return [A[1], B[1], B[0] === A[0] ? 1 : Math.max(0, Math.min(1, (n - A[0]) / (B[0] - A[0])))]; }
}
