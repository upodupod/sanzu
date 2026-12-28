// 奈落はじきの中身。サーバーの本番、CPUの読み、力の見本は、すべてこの同じ計算で動く
import { made } from "./shared.js";
export const GOAL = 5, R0 = 0.5, VMAX = 17.5, DRAG = 15, WEAK = 0.12, LIMIT = 5, PUSH = 1.5;
export const SIZE = (n) => (n > 2 ? { w: 11, h: 16 } : { w: 9, h: 13 });
// 名前がそのまま説明になるようにする。max は重ねられる枚数
export const CARDS = Object.fromEntries(Object.entries({
  haya: ["強くはじける", 3], omo: ["重くなる", 3], baku: ["ぶつかると爆発", 3], bun: ["分身が出る", 3], kori: ["通った床が凍る", 2], hiki: ["止まると引き寄せる", 2], doka: ["割った髑髏が爆発", 3], kabe: ["ふちではね返る", 2],
  tsugi: ["当てると次へ飛ぶ", 3], ana: ["強く当てると床に穴", 2], toge: ["当てられると反撃", 2], iwa: ["動かない番は岩になる", 1], futo: ["髑髏でもっと大きくなる", 2], mi: ["一度だけ戻ってくる", 1], tama: ["止まると弾をまく", 3],
}).map(([k, [name, max]]) => [k, { name, max }]));
export const COMBO = {
  rensa: { need: ["bun", "baku"], name: "連鎖爆発", text: "分身も爆発する" }, kuro: { need: ["hiki", "baku"], name: "黒い穴", text: "引き寄せたあと大爆発" }, giri: { need: ["doka", "tsugi"], name: "百人斬り", text: "髑髏にも次々に飛ぶ" },
  inseki: { need: ["omo", "ana"], name: "隕石", text: "床の穴がとても大きい" }, usu: { need: ["kori", "ana"], name: "薄氷", text: "穴があくと、凍った床も落ちる" }, fudo: { need: ["iwa", "toge"], name: "不動", text: "岩のとき、3倍ではね返す" },
  senju: { need: ["tama", "bun"], name: "千手", text: "分身も弾をまく" }, abare: { need: ["kabe", "haya"], name: "暴れ玉", text: "ふちで何度でもはね返る" }, michi: { need: ["mi", "hiki"], name: "道連れ", text: "落ちるとき、近くの相手を引きずる" },
};
export function stats(c) {
  const n = (k) => c[k] || 0, s = { ...Object.fromEntries(Object.keys(CARDS).map((k) => [k, n(k)])) }; for (const k of made(COMBO, c)) s[k] = 1;
  s.v = 1 + 0.16 * n("haya"); s.m = 1.7 ** n("omo"); s.grow = 0.045 * 2 ** n("futo"); return s;
}
export const reach = (p, s) => { const v = VMAX * p * s.v; return (v * v) / 2 / DRAG; }; // 何もなければ、どこまで飛ぶか
const hyp = Math.hypot;

export class Field {
  constructor({ w, h, cards, spots, rnd, skulls = 16, demo = 0 }) {
    Object.assign(this, { W: w, H: h, r: rnd, turn: 0, t: 0, ev: [], id: 0, cl: [], orb: [], sk: [], later: [], full: skulls, demo, moving: false, out: [], v: 0 });
    this.fl = new Uint8Array(w * h); this.cr = new Uint8Array(w * h); this.ice = new Uint8Array(w * h); this.by = new Int8Array(w * h).fill(-1); this.edge = new Float32Array(w * h); // cr: 1なら次に落ちる。ice: 凍っている残りの番
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const q = demo ? 0 : (Math.abs((x + 0.5 - w / 2) / (w / 2)) ** 2.7 + Math.abs((y + 0.5 - h / 2) / (h / 2)) ** 2.7) ** (1 / 2.7), c = y * w + x; this.edge[c] = q + (demo ? 0 : rnd() * 0.05); this.fl[c] = q < 1.02 ? 1 : 0; }
    this.p = cards.map((c, i) => ({ i, own: i, s: stats(c), x: spots[i][0], y: spots[i][1], vx: 0, vy: 0, n: 0, alive: true, last: -1, aim: null, life: c.mi || 0, back: false, kills: 0 })); for (const p of this.p) this.size(p);
    this.sow(skulls);
  }
  size(p) { const k = Math.min(2.4, 1 + p.n * p.s.grow); p.r = R0 * k; p.m = k ** 2.8 * p.s.m; }
  cell(x, y) { return x < 0 || y < 0 || x >= this.W || y >= this.H ? -1 : Math.floor(y) * this.W + Math.floor(x); }
  on(x, y) { const c = this.cell(x, y); return c >= 0 && this.fl[c] > 0; }
  sow(n) { for (let k = 0; k < 200 && this.sk.length < n; k++) { const x = 0.5 + this.r() * (this.W - 1), y = 0.5 + this.r() * (this.H - 1), c = this.cell(x, y); if (!this.fl[c] || this.cr[c] || this.sk.some((s) => hyp(s[1] - x, s[2] - y) < 0.75) || this.p.some((p) => p.alive && hyp(p.x - x, p.y - y) < p.r + 1)) continue; this.sk.push([++this.id, x, y]); } }
  clone() { const f = Object.create(Field.prototype); Object.assign(f, this, { ev: [], fl: this.fl.slice(), cr: this.cr.slice(), ice: this.ice.slice(), by: this.by.slice(), p: this.p.map((p) => ({ ...p })), sk: this.sk.map((s) => s), cl: [], orb: [], later: [], out: [...this.out] }); return f; }
  alive() { return this.p.filter((p) => p.alive && !p.back); }
  foes(i) { return this.p.filter((p) => p.alive && !p.back && p.own !== i); }
  launch() {
    this.t = 0; this.moving = true; this.cl = []; this.orb = []; this.later = [];
    for (const p of this.p) {
      if (!p.alive) continue; const a = p.aim; Object.assign(p, { aim: null, last: -1, hop: p.s.tsugi, chain: p.s.giri ? 4 : 0, wall: p.s.abare ? 99 : p.s.kabe, hit: new Set(), rest: false, rock: 0, go: 0 });
      if (!a || a.p < WEAK) { p.rock = p.s.iwa; continue; }
      p.go = VMAX * a.p * p.s.v; p.vx = Math.cos(a.a) * p.go; p.vy = Math.sin(a.a) * p.go; this.ev.push(["go", p.i, a.a, a.p]);
      for (let k = 1; k <= p.s.bun; k++) for (const s of [-1, 1]) { const b = a.a + s * (0.16 + 0.16 * k); this.cl.push({ i: -1, own: p.i, s: p.s, x: p.x + Math.cos(b) * p.r, y: p.y + Math.sin(b) * p.r, vx: Math.cos(b) * p.go, vy: Math.sin(b) * p.go, r: p.r * 0.7, m: p.m * 0.5, wall: 0, hop: 0, chain: 0, hit: new Set(), rest: false, rock: 0, go: p.go }); }
    }
  }
  // 1コマ進める。全部止まったら false
  step(dt) {
    if (!this.moving) return false; this.t += dt; const B = [...this.p.filter((p) => p.alive && !p.back), ...this.cl];
    for (const b of B) {
      let v = hyp(b.vx, b.vy); if (v <= 0) continue; const c = this.cell(b.x, b.y), slip = c >= 0 && this.ice[c] && this.by[c] !== b.own ? 0.3 : 1, w = Math.max(0, v - DRAG * slip * dt); b.vx *= w / v; b.vy *= w / v; const nx = b.x + b.vx * dt, ny = b.y + b.vy * dt;
      if (b.wall > 0 && !this.on(nx, ny)) { let dx = this.W / 2 - b.x, dy = this.H / 2 - b.y; const d = hyp(dx, dy) || 1; dx /= d; dy /= d; const q = b.vx * dx + b.vy * dy; if (q < 0) { b.vx -= 2 * q * dx; b.vy -= 2 * q * dy; const k = b.s.abare ? 1.02 : 0.95; b.vx *= k; b.vy *= k; } else { b.vx = dx * 6; b.vy = dy * 6; } b.wall--; this.ev.push(["wall", b.x, b.y, b.own]); continue; }
      b.x = nx; b.y = ny;
      if (b.s.kori && b.go) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const q = this.cell(b.x + i, b.y + j); if ((i && j) || q < 0 || !this.fl[q] || (this.ice[q] && this.by[q] === b.own)) continue; this.ice[q] = b.s.kori * 3 - 1; this.by[q] = b.own; this.v++; }
    }
    this.sk = this.sk.filter(([id, x, y]) => { const b = B.find((b) => hyp(b.x - x, b.y - y) < b.r + 0.27); if (!b) return true; this.smash(id, x, y, b.own); return false; });
    for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) if (B[i].own !== B[j].own) this.bump(B[i], B[j]);
    for (const o of this.orb) { o.t -= dt; o.x += o.vx * dt; o.y += o.vy * dt; for (const b of B) if (b.own !== o.own && o.t > 0 && hyp(b.x - o.x, b.y - o.y) < b.r + 0.2) { this.push(b, Math.atan2(o.vy, o.vx), 5.2, o.own); this.ev.push(["ping", o.x, o.y]); o.t = 0; } this.sk = this.sk.filter(([id, x, y]) => { if (o.t <= 0 || hyp(o.x - x, o.y - y) > 0.45) return true; this.smash(id, x, y, o.own); return false; }); }
    this.orb = this.orb.filter((o) => o.t > 0);
    for (const l of this.later) if ((l.t -= dt) <= 0) l.f(); this.later = this.later.filter((l) => l.t > 0);
    this.cl = this.cl.filter((b) => { if (!this.on(b.x, b.y)) { this.ev.push(["poof", b.x, b.y, b.own]); return false; } if (hyp(b.vx, b.vy) < 0.05) { if (b.s.senju) this.scatter(b, 5); this.ev.push(["poof", b.x, b.y, b.own]); return false; } return true; });
    for (const p of this.p) if (p.alive && !p.back && !this.on(p.x, p.y)) this.fall(p);
    for (const p of this.p) if (p.alive && !p.back && p.go && !p.rest && hyp(p.vx, p.vy) < 0.05) this.halt(p);
    const busy = this.orb.length || this.later.length || this.cl.length || this.p.some((p) => p.alive && !p.back && hyp(p.vx, p.vy) > 0.05);
    if (!busy || this.t > LIMIT) { this.moving = false; for (const p of this.p) p.vx = p.vy = 0; this.cl = []; this.orb = []; this.later = []; }
    return this.moving;
  }
  smash(id, x, y, own) { const p = this.p[own]; if (p.alive) { p.n++; this.size(p); } this.ev.push(["skull", id, x, y, own]); if (p.s.doka) this.later.push({ t: 0.07, f: () => this.blast(x, y, 1.3 + 0.3 * p.s.doka, 7 + 1.4 * p.s.doka, own, 1) }); }
  push(b, a, v, own) { if (b.own === own) return; const k = v / Math.sqrt(b.m * (b.rock ? 6 : 1)); b.vx += Math.cos(a) * k; b.vy += Math.sin(a) * k; if (b.i >= 0) b.last = own; }
  bump(a, b) {
    let dx = b.x - a.x, dy = b.y - a.y; const d = hyp(dx, dy) || 0.01, o = a.r + b.r - d; if (o <= 0) return; dx /= d; dy /= d;
    const wa = a.m * (a.rock ? 6 : 1), wb = b.m * (b.rock ? 6 : 1), ka = wb / (wa + wb); a.x -= dx * o * ka; a.y -= dy * o * ka; b.x += dx * o * (1 - ka); b.y += dy * o * (1 - ka);
    const va = a.vx * dx + a.vy * dy, vb = b.vx * dx + b.vy * dy, vn = va - vb; if (vn <= 0.2) return;
    const j = (PUSH * vn) / (1 / wa + 1 / wb), hitter = va > -vb ? a : b, hurt = hitter === a ? b : a, th = hurt.s.toge, back = 1 + (hurt.rock && hurt.s.fudo ? 2 : 0.7 * th), soft = 0.72 ** th;
    a.vx -= (dx * j * (hitter === a ? back : soft)) / wa; a.vy -= (dy * j * (hitter === a ? back : soft)) / wa; b.vx += (dx * j * (hitter === b ? back : soft)) / wb; b.vy += (dy * j * (hitter === b ? back : soft)) / wb;
    if (a.i >= 0) a.last = b.own; if (b.i >= 0) b.last = a.own; const x = a.x + dx * a.r, y = a.y + dy * a.r; this.ev.push(["hit", x, y, vn, hitter.own, hurt.own]);
    for (const [q, z] of [[a, b], [b, a]]) {
      if (q.hit.has(z.own + (z.i < 0 ? 9 : 0))) continue; q.hit.add(z.own + (z.i < 0 ? 9 : 0)); if (q.s.baku && (q.i >= 0 || q.s.rensa) && q.go) this.blast(x, y, (1.3 + 0.55 * q.s.baku) * (q.i < 0 ? 0.75 : 1), 6.5 + q.s.baku, q.own);
      if (q.s.ana && q.i >= 0 && q === hitter && vn > 12.5 - 2 * q.s.ana && z.i >= 0) this.dig(z.x, z.y, (0.75 + 0.25 * q.s.ana) * (q.s.inseki ? 1.6 : 1), q);
      if (q.i >= 0 && q.go && q.hop > 0) { q.hop--; this.later.push({ t: 0.12, f: () => this.jump(q, z.own) }); }
    }
  }
  // 当てたあと、近くの別の相手へ飛ぶ
  jump(p, not) { if (!p.alive || p.back) return; const L = this.foes(p.own), T = L.filter((o) => o.own !== not).concat(L).slice(0, L.length > 1 ? L.length - 1 : 1).sort((a, b) => hyp(a.x - p.x, a.y - p.y) - hyp(b.x - p.x, b.y - p.y))[0]; if (T) this.fly(p, T.x, T.y, Math.sqrt(2 * DRAG * hyp(T.x - p.x, T.y - p.y) + 85)); }
  fly(p, x, y, v) { const a = Math.atan2(y - p.y, x - p.x); p.vx = Math.cos(a) * v; p.vy = Math.sin(a) * v; p.hit.clear(); this.ev.push(["go", p.i, a, 0.7]); }
  blast(x, y, R, v, own, small = 0) { this.ev.push(["blast", x, y, R, own, small]); for (const b of [...this.p, ...this.cl]) { if (b.own === own || (b.i >= 0 && (!b.alive || b.back))) continue; const d = hyp(b.x - x, b.y - y); if (d < R + b.r) this.push(b, Math.atan2(b.y - y, b.x - x), v * (1.15 - (0.6 * d) / (R + b.r)), own); } this.sk = this.sk.filter(([id, X, Y]) => { if (hyp(X - x, Y - y) > R) return true; this.smash(id, X, Y, own); return false; }); }
  dig(x, y, R, p) { let n = 0; for (let j = 0; j < this.H; j++) for (let i = 0; i < this.W; i++) { const c = j * this.W + i; if (this.fl[c] && hyp(i + 0.5 - p.x, j + 0.5 - p.y) > p.r + 0.4 && (hyp(i + 0.5 - x, j + 0.5 - y) < R || (p.s.usu && this.ice[c] && this.by[c] === p.own))) { this.fl[c] = 0; this.ev.push(["cell", c]); n++; } } if (n) this.v++; this.sk = this.sk.filter(([id, X, Y]) => this.on(X, Y) || (this.ev.push(["skull", id, X, Y, -1]), false)); }
  scatter(b, n) { const q = this.r() * 6.28; for (let k = 0; k < n; k++) { const a = q + (k / n) * 6.2832; this.orb.push({ own: b.own, x: b.x + Math.cos(a) * b.r, y: b.y + Math.sin(a) * b.r, vx: Math.cos(a) * 11, vy: Math.sin(a) * 11, t: 0.42 }); } this.ev.push(["scat", b.x, b.y, b.own]); }
  // 止まった瞬間に起きること
  halt(p) {
    if (p.chain > 0) { const T = this.sk.map((s) => [hyp(s[1] - p.x, s[2] - p.y), s]).filter((s) => s[0] < 6.5).sort((a, b) => a[0] - b[0])[0]; if (T) { p.chain--; return this.fly(p, T[1][1], T[1][2], Math.sqrt(2 * DRAG * T[0]) * 1.06); } }
    p.rest = true; const R = (2.6 + 1.1 * p.s.hiki) * (p.s.kuro ? 1.25 : 1);
    if (p.s.hiki) { let n = 0; for (const o of this.foes(p.own)) { const d = hyp(o.x - p.x, o.y - p.y), g = d - p.r - o.r - 0.1; if (d > R || g <= 0) continue; const a = Math.atan2(p.y - o.y, p.x - o.x), v = Math.sqrt(2 * DRAG * g) * (o.rock ? 0.3 : 1); o.vx = Math.cos(a) * v; o.vy = Math.sin(a) * v; o.last = p.own; n++; } this.ev.push(["pull", p.x, p.y, R, p.own]); if (p.s.kuro) this.later.push({ t: 0.5, f: () => p.alive && !p.back && this.blast(p.x, p.y, 2.9, 10, p.own) }); }
    if (p.s.tama) this.scatter(p, 3 + 3 * p.s.tama);
  }
  fall(p) {
    const by = p.last; p.vx = p.vy = 0; if (p.s.michi) for (const o of this.foes(p.own)) if (hyp(o.x - p.x, o.y - p.y) < 3) { const a = Math.atan2(p.y - o.y, p.x - o.x); o.vx = Math.cos(a) * 8; o.vy = Math.sin(a) * 8; o.last = p.own; this.moving = true; }
    if (p.s.michi) this.ev.push(["pull", p.x, p.y, 3, p.own]);
    if (p.life > 0) { p.life--; p.back = true; this.ev.push(["fall", p.i, by, p.x, p.y, 1]); return; }
    p.alive = false; p.by = by; this.out.unshift(p.i); if (by >= 0) this.p[by].kills++; this.ev.push(["fall", p.i, by, p.x, p.y, 0]);
  }
  // 全員が止まったあと: ひびの入った床が落ち、次に落ちる床にひびが入る
  settle() {
    this.turn++; const limit = 1 - 0.082 * (this.turn - 1), next = 1 - 0.082 * this.turn; let n = 0; const L = this.alive().map((p) => this.cell(p.x, p.y)), all = L.length > 1 && L.every((c) => this.cr[c] === 1); // 全員が同時に落ちるときは、足もとだけ残す
    for (let c = 0; c < this.fl.length; c++) { if (all && L.includes(c)) { this.cr[c] = 1; continue; } if (this.cr[c] && !--this.cr[c] && this.fl[c]) { this.fl[c] = 0; this.ev.push(["cell", c]); n++; } if (this.ice[c] && !--this.ice[c]) this.by[c] = -1; if (!this.demo && this.fl[c] && this.edge[c] > next) this.cr[c] = 1; }
    this.v++; this.sk = this.sk.filter(([id, x, y]) => this.on(x, y) || (this.ev.push(["skull", id, x, y, -1]), false));
    for (const p of this.p) if (p.alive && !p.back && !this.on(p.x, p.y)) this.fall(p);
    for (const p of this.p) if (p.alive && p.back) this.home(p);
    if (!this.demo) this.sow(Math.max(3, Math.round(this.full * Math.max(0.25, limit)))); return n;
  }
  // いちばん安全な床に戻る
  home(p) { p.back = false; let b = null, s = -1e9; for (let c = 0; c < this.fl.length; c++) { if (!this.fl[c] || this.cr[c]) continue; const x = (c % this.W) + 0.5, y = Math.floor(c / this.W) + 0.5, q = Math.min(4, ...this.foes(p.own).map((o) => hyp(o.x - x, o.y - y))) - this.edge[c] * 2; if (q > s) { s = q; b = [x, y]; } } if (b) { p.x = b[0]; p.y = b[1]; this.ev.push(["back", p.i, p.x, p.y]); } else { p.life = 0; this.fall(p); } }
}
