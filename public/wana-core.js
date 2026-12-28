// 罠の道の中身。罠はすべて時刻だけで形が決まるので、サーバーとスマホで同じ瞬間に同じ形になる
import { made } from "./shared.js";
export const W = 10, H = 14, START = 12, GOAL = 10, BODY = 0.25, PACE = 3, AIR = 0.72, LIMIT = 30;
export const DIR = [[0, -1], [1, 0], [0, 1], [-1, 0]];
// turn: 向きを変えられる
export const TRAPS = {
  ha: { name: "回る刃", text: "とべばよけられる" }, noko: { name: "のこぎり", text: "行ったり来たりする", turn: 1 }, ya: { name: "矢", text: "くり返し飛んでくる", turn: 1 }, hi: { name: "火柱", text: "ときどき噴き出す。とんでもだめ" }, iwa: { name: "転がる岩", text: "はしまで転がる。とんでもだめ", turn: 1 }, ana: { name: "穴", text: "とんで越える", turn: 1 },
  kuzu: { name: "くずれる床", text: "乗ると、まとめて落ちる" }, kori: { name: "氷の床", text: "すべって止まれない" }, kaze: { name: "大風", text: "風下へ流される", turn: 1 }, te: { name: "亡者の手", text: "足が遅くなる" }, tama: { name: "追う火の玉", text: "近い人を追う。とべばよけられる" }, kowa: { name: "罠をこわす", text: "まわりの罠を消す" },
};
export const CARDS = Object.fromEntries(Object.entries({
  hashi: ["足が速い", 3], nidan: ["空中でもう一度とべる", 2], haba: ["長くとべる", 2], mi: ["一度だけ身代わり", 2], chi: ["体が小さくなる", 2], hayade: ["先に走り出せる", 2], ashi: ["走ったあとが燃える", 3], ushi: ["ぶつかると突き飛ばす", 2], shi: ["死ぬとまわりも道連れ", 2],
  dekai: ["自分の罠が大きい", 3], hayai: ["自分の罠が速い", 3], kiku: ["自分の罠が効かない", 1], futa: ["置ける罠が1つ増える", 1], fue: ["倒した罠が増える", 2],
}).map(([k, [name, max]]) => [k, { name, max }]));
export const COMBO = {
  tengu: { need: ["nidan", "haba"], name: "天狗", text: "空中で何度でもとべる" }, kasha: { need: ["hashi", "ashi"], name: "火車", text: "燃えるあとが2倍の幅" }, bai: { need: ["dekai", "hayai"], name: "倍々地獄", text: "自分の罠の刃や矢が2倍" }, shi2: { need: ["kiku", "futa"], name: "罠師", text: "自分の罠のそばで速く走る" },
  baku: { need: ["mi", "shi"], name: "身代わり爆弾", text: "身代わりになると爆発" }, kage: { need: ["chi", "hayade"], name: "影走り", text: "走り出して3秒は無敵" }, bousou: { need: ["ushi", "hashi"], name: "暴れ牛", text: "突き飛ばす力が2倍" }, zou: { need: ["fue", "dekai"], name: "増殖", text: "倒した罠が一気に3つ増える" },
};
export function stats(c) { const n = (k) => c[k] || 0, s = Object.fromEntries(Object.keys(CARDS).map((k) => [k, n(k)])); for (const k of made(COMBO, c)) s[k] = 1; s.v = PACE + 0.45 * n("hashi"); s.air = AIR + 0.13 * n("haba"); s.hops = s.tengu ? 9 : n("nidan"); s.r = BODY * 0.72 ** n("chi"); s.big = 1 + 0.35 * n("dekai"); s.fast = 1 + 0.35 * n("hayai"); return s; }
const hyp = Math.hypot, mod = (a, b) => ((a % b) + b) % b;

// 道を作る。横に走る裂け目と、そこに渡した橋。左右に振られながら上をめざす
export function path(r) {
  const fl = new Uint8Array(W * H).fill(1), side = r() < 0.5; let y = START - 2, k = 0;
  while (y >= 3) { const h = k ? 2 : 1 + (r() < 0.5 ? 1 : 0), left = side === (k % 2 === 0), n = 2, x = left ? Math.floor(r() * 2) : W - n - Math.floor(r() * 2); for (let j = 0; j < h; j++) for (let i = 0; i < W; i++) if (i < x || i >= x + n) fl[(y - j) * W + i] = 0; if (h === 1 && r() < 0.5) fl[y * W + Math.floor(W / 2)] = 1; y -= h + 2 + (r() < 0.35 ? 1 : 0); k++; }
  return fl;
}
// 罠がおおうマス
export function cells(t, s) {
  const [dx, dy] = DIR[t.d], g = Math.round((s.big - 1) * 4), L = []; if (t.k === "ana") { const n = t.small ? 2 : 2 + g; for (let i = 0; i < n; i++) L.push([t.x + dx * i, t.y + dy * i]); } else if (t.k === "kuzu") { const n = 2 + (g > 0) + (g > 2); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) L.push([t.x + i, t.y - j]); }
  else if (t.k === "kori" || t.k === "te") { const a = 1 + (g > 0), b = 1 + (g > 1); for (let j = -b; j <= b; j++) for (let i = -a; i <= a; i++) L.push([t.x + i, t.y + j]); } else if (t.k === "kaze") for (let i = 1; i <= 4 + g; i++) for (let q = g > 1 ? -1 : 0; q <= (g > 1 ? 1 : 0); q++) L.push([t.x + dx * i + dy * q, t.y + dy * i + dx * q]);
  return L.filter(([x, y]) => x >= 0 && x < W && y >= 1 && y < START).map(([x, y]) => y * W + x);
}
// 1マスの穴はとべるものとして、下から上まで行けるか
export function route(fl, far = 1) { const q = [], d = new Int16Array(W * H).fill(-1); for (let x = 0; x < W; x++) { const c = x; if (fl[c]) { d[c] = 0; q.push(c); } } for (let h = 0; h < q.length; h++) { const c = q[h], x = c % W, y = (c / W) | 0; for (const [i, j] of DIR) for (let n = 1; n <= far + 1; n++) { const X = x + i * n, Y = y + j * n; if (X < 0 || Y < 0 || X >= W || Y >= H) break; const o = Y * W + X; if (fl[o]) { if (d[o] < 0) { d[o] = d[c] + n; q.push(o); } break; } } } return d; } // 出口からの遠さ
export class World {
  constructor(base, traps, st) { this.base = base; this.st = st; this.broke = new Map(); this.set(traps); }
  // 罠の並びから、穴・氷・手・風のマスを作り直す
  set(traps) {
    this.traps = traps; const big = traps.filter((t) => t.k === "ana"); for (const t of big) t.small = 0; let f; const dig = () => { f = this.base.slice(); for (const t of big) for (const c of cells(t, this.st[t.by] || NONE)) f[c] = 0; return route(f).slice(START * W).some((v) => v >= 0); }; for (let n = big.length - 1; !dig() && n >= 0; n--) big[n].small = 1; dig();
    this.fl = f; this.own = new Map(); for (const t of big) for (const c of cells(t, this.st[t.by] || NONE)) this.own.set(c, t.by); this.ice = new Map(); this.te = new Map(); this.kuzu = new Map(); this.kaze = []; for (const t of traps) { const m = { kori: this.ice, te: this.te, kuzu: this.kuzu }[t.k]; if (m) for (const c of cells(t, this.st[t.by])) m.set(c, t); if (t.k === "kaze") this.kaze.push([new Set(cells(t, this.st[t.by])), t]); } this.way = route(this.fl); this.ver = (this.ver || 0) + 1;
  }
  cell(x, y) { return Math.max(0, Math.min(H - 1, Math.floor(y))) * W + Math.max(0, Math.min(W - 1, Math.floor(x))); }
  hole(c) { return !this.fl[c] || this.broke.get(c) <= 0; }
  mine(t, i) { return t.by === i && this.st[i]?.kiku; }
  // 触れると死ぬものの形。low はとべばよけられる
  shapes(t, time) {
    const s = this.st[t.by] || NONE, u = time * s.fast + t.ph * 9, x = t.x + 0.5, y = t.y + 0.5, [dx, dy] = DIR[t.d], two = s.bai ? 2 : 1, L = [];
    if (t.k === "ha") { const R = 1.75 * s.big, a = u * 2.1; for (let n = 0; n < 2 * two; n++) { const q = a + (n * Math.PI) / two; L.push({ x, y, x2: x + Math.cos(q) * R, y2: y + Math.sin(q) * R, r: 0.13, low: 1 }); } }
    if (t.k === "noko") for (let n = 0; n < two; n++) { const k = Math.sin(u * 2.4 + n * Math.PI) * 2.1; L.push({ x: Math.max(0.45, Math.min(W - 0.45, x + dx * k)), y: y + dy * k, r: 0.4 * s.big, low: 1, saw: 1 }); }
    if (t.k === "ya") for (let n = 0; n < two; n++) { const m = n ? -1 : 1, T = 1.7, k = mod(u, T) * 8.5 / s.fast * Math.min(1.4, s.fast), X = x + dx * m * (0.4 + k), Y = y + dy * m * (0.4 + k); if (k < 12 && X > -0.4 && X < W + 0.4 && Y > 0 && Y < START) L.push({ x: X, y: Y, r: 0.13 * s.big, low: 1, arrow: 1, a: Math.atan2(dy * m, dx * m) }); }
    if (t.k === "hi") { const T = 2.7, k = mod(u, T), on = s.bai ? 1.5 : 0.85; if (k < on) L.push({ x, y, r: 0.98 * s.big, fire: 1, k: k / on }); }
    if (t.k === "iwa") for (let n = 0; n < two; n++) { const m = n ? -1 : 1, T = 4, len = (dx ? W : H) + 3, k = mod(u + n * 2, T) * 5.2, v = -1.5 + k; if (v < len - 1.5) L.push({ x: dx ? (dx * m > 0 ? v : W - v) : x, y: dy ? (dy * m > 0 ? v : H - v) : y, r: 0.6 * s.big, rock: 1, a: k / 0.6 }); }
    return L.filter((q) => q.y < START + 0.1);
  }
  // その時刻の、触れると死ぬものすべて
  all(time) { if (this.tc !== time || this.tv !== this.ver) { this.tc = time; this.tv = this.ver; this.tl = this.traps.flatMap((t) => this.shapes(t, time).map((q) => [q, t])); } return this.tl; }
  // いま当たっている罠。出発点は安全
  hit(time, p, i, grow = 0) { if (p.y >= START) return null; const air = p.air > 0, r = p.r + grow; for (const [q, t] of this.all(time)) { if ((q.low && air) || this.mine(t, i)) continue; let X = q.x, Y = q.y; if (q.x2 !== undefined) { const ax = q.x2 - q.x, ay = q.y2 - q.y, k = Math.max(0, Math.min(1, ((p.x - q.x) * ax + (p.y - q.y) * ay) / (ax * ax + ay * ay))); X += ax * k; Y += ay * k; } if (hyp(p.x - X, p.y - Y) < q.r + r) return t; } return null; }
}
const NONE = stats({});
export const kindAt = (w, k, x, y, d) => ({ k, x, y, d, by: 0, ph: 0, id: 0 });
// 置いていい場所か
export function fits(w, k, x, y, d) { if (x < 0 || x >= W || y < 1 || y >= START - 1) return false; if (k === "kowa") return true; const c = y * W + x; if (!w.base[c] || w.traps.some((t) => t.x === x && t.y === y) || w.own.has(c)) return false; if (k !== "ana") return true; const f = w.base.slice(); for (const t of [...w.traps.filter((t) => t.k === "ana").map((t) => ({ ...t, small: 1 })), { k, x, y, d, small: 1 }]) for (const q of cells(t, NONE)) f[q] = 0; return route(f).slice(START * W).some((v) => v >= 0); }

// 走る。サーバーとスマホの先読みで同じものを使う
export function stride(p, dt, w, i) {
  const c = w.cell(p.x, p.y), air = p.air > 0, held = !air && w.te.get(c), slip = !air && w.ice.get(c), s = p.s; let v = s.v; if (held && !w.mine(held, i)) v *= 0.42; if (s.shi2 && w.traps.some((t) => t.by === i && hyp(t.x + 0.5 - p.x, t.y + 0.5 - p.y) < 2.2)) v *= 1.35;
  const tx = p.a === null ? 0 : Math.cos(p.a) * v, ty = p.a === null ? 0 : Math.sin(p.a) * v, k = 1 - Math.exp(-dt * (slip && !w.mine(slip, i) ? 1.7 : air ? 9 : 30)); p.vx += (tx - p.vx) * k; p.vy += (ty - p.vy) * k; let wx = 0, wy = 0; for (const [S, t] of w.kaze) if (S.has(c) && !w.mine(t, i)) { wx += DIR[t.d][0] * 2.7; wy += DIR[t.d][1] * 2.7; }
  p.x = Math.max(0.3, Math.min(W - 0.3, p.x + (p.vx + wx + (p.kx || 0)) * dt)); p.y = Math.max(0.2, Math.min(H - 0.3, p.y + (p.vy + wy + (p.ky || 0)) * dt)); const e = Math.exp(-dt * 5); p.kx = (p.kx || 0) * e; p.ky = (p.ky || 0) * e; if (p.air > 0) p.air -= dt; if (p.air <= 0) p.hop = s.hops;
}
export function jump(p) { if (p.air > 0.04) { if (p.hop < 1) return false; p.hop--; } p.air = p.s.air; return true; }
export const runner = (i, s, x, y) => ({ i, s, x, y, vx: 0, vy: 0, kx: 0, ky: 0, a: null, air: 0, hop: 0, r: s.r, on: true, goal: 0, life: s.mi, inv: 0, from: -0.45 * s.hayade, over: 0, safe: null, last: null, blame: null });

// 1回の競走。本番も力の見本も、これで動く
export class Race {
  constructor(w, st, spots, king = -1, time = 0) { Object.assign(this, { w, st, king, time, k: 0, rank: 0, ev: [], fires: [], grow: [] }); this.p = spots.map(([x, y], i) => runner(i, st[i], x, y)); this.gain = st.map(() => 0); this.kill = st.map(() => 0); this.ghosts = w.traps.filter((t) => t.k === "tama").map((t) => ({ t, x: t.x + 0.5, y: t.y + 0.5 })); }
  live() { return this.p.filter((p) => p.on); }
  ready(p) { return p.on && this.time >= p.from; }
  hop(i) { const p = this.p[i]; if (this.ready(p) && jump(p)) this.ev.push(["jump", i]); }
  veiled(p) { return p.inv > 0 || (p.s.kage && this.time >= p.from && this.time < p.from + 3); }
  step(dt) {
    const w = this.w; this.k++; this.time += dt; for (const [c, t] of w.broke) { w.broke.set(c, t - dt); if (t > 0 && t - dt <= 0) { this.ev.push(["drop", c]); w.ver++; } else if (t < -2.5) { w.broke.delete(c); w.ver++; } } this.fires = this.fires.filter((f) => (f.t -= dt) > 0);
    for (let k = 0; k < this.p.length; k++) {
      const p = this.p[(k + this.k) % this.p.length], i = p.i; if (!this.ready(p)) continue; // 見る順番を毎回ずらして、席で有利にならないようにする
      p.inv -= dt; stride(p, dt, w, i); const c = w.cell(p.x, p.y), air = p.air > 0, t = w.te.get(c) || w.ice.get(c) || w.kaze.find(([S]) => S.has(c))?.[1]; if (t && t.by !== i) p.blame = { by: t.by, t: this.time };
      if (p.y < 1 && !w.hole(c)) { this.score(p); continue; }
      if (!air && w.hole(c)) { p.over += dt; if (p.over > 0.08) { const q = w.own.get(c) ?? w.kuzu.get(c)?.by ?? (p.blame && this.time - p.blame.t < 1 ? p.blame.by : -1); this.hurt(p, q, 1, w.traps.find((o) => o.by === q && (o.k === "ana" || o.k === "kuzu"))); } } else { p.over = 0; if (!air) p.safe = [p.x, p.y]; }
      if (!p.on) continue; if (!air && w.kuzu.has(c) && !w.broke.has(c) && !w.mine(w.kuzu.get(c), i)) { const t = w.kuzu.get(c); for (const [q, o] of w.kuzu) if (o === t) w.broke.set(q, 0.4); this.ev.push(["crack", c]); }
      if (p.s.ashi && !air && p.y < START && !w.hole(c) && (!p.last || hyp(p.last[0] - p.x, p.last[1] - p.y) > 0.45)) { p.last = [p.x, p.y]; this.fires.push({ x: p.x, y: p.y, t: 1.6 + p.s.ashi, by: i, r: p.s.kasha ? 0.72 : 0.4, z: this.time }); if (this.fires.length > 70) this.fires.shift(); }
      if (this.veiled(p)) continue; const h = w.hit(this.time, p, i); if (h) { this.hurt(p, h.by, 0, h); continue; } if (!air) { const f = this.fires.find((f) => f.by !== i && this.time - f.z > 0.25 && hyp(f.x - p.x, f.y - p.y) < f.r + p.r * 0.7); if (f) { this.hurt(p, f.by, 3); continue; } }
      const g = !air && p.y < START && this.ghosts.find((g) => !w.mine(g.t, i) && hyp(g.x - p.x, g.y - p.y) < 0.3 * this.st[g.t.by].big + p.r); if (g) this.hurt(p, g.t.by, 0, g.t);
    }
    for (const g of this.ghosts) { const s = this.st[g.t.by]; let b = null, d = 4.5 * s.big; for (const p of this.p) if (p.on && p.y < START && !w.mine(g.t, p.i)) { const q = hyp(p.x - g.x, p.y - g.y); if (q < d) { d = q; b = p; } } if (b && d > 0.05) { const v = 1.35 * s.fast * (s.bai ? 1.4 : 1) * dt; g.x += ((b.x - g.x) / d) * v; g.y += ((b.y - g.y) / d) * v; } }
    for (const p of this.p) if (this.ready(p) && p.s.ushi) for (const o of this.p) if (o !== p && this.ready(o) && hyp(o.x - p.x, o.y - p.y) < 0.75 && !(o.shoved > this.time)) { const a = hyp(p.vx, p.vy) > 1 ? Math.atan2(p.vy, p.vx) : Math.atan2(o.y - p.y, o.x - p.x), v = (6 + 3.5 * p.s.ushi) * (p.s.bousou ? 1.7 : 1); o.kx = Math.cos(a) * v; o.ky = Math.sin(a) * v; o.shoved = this.time + 0.6; o.blame = { by: p.i, t: this.time + 0.5 }; this.ev.push(["shove", p.i, o.i, a, v]); }
  }
  score(p) { p.on = false; p.goal = ++this.rank; const n = p.goal === 1 ? 2 : 1; this.gain[p.i] += n; this.ev.push(["goal", p.i, p.goal, n]); }
  // how: 0 罠 1 落ちた 3 火のあと 4 道連れ 5 時間切れ 6 抜けた
  hurt(p, by, how, trap) {
    if (!p.on) return; if (p.life > 0) { p.life--; p.inv = 1.3; if (how === 1) { [p.x, p.y] = p.safe && !this.w.hole(this.w.cell(...p.safe)) ? p.safe : [W / 2, H - 0.9]; p.vx = p.vy = p.kx = p.ky = 0; p.over = 0; p.warp = 1; } this.ev.push(["save", p.i, r2(p.x), r2(p.y)]); if (p.s.baku) this.burst(p); return; }
    this.die(p, by, how, trap);
  }
  burst(p) { const R = 1.3 + 0.5 * p.s.shi; this.ev.push(["blast", r2(p.x), r2(p.y), R, p.i]); for (const o of this.p) if (o !== p && this.ready(o) && !this.veiled(o) && hyp(o.x - p.x, o.y - p.y) < R + o.r) this.hurt(o, p.i, 4); }
  die(p, by, how, trap) {
    p.on = false; const kill = by >= 0 && by !== p.i, n = kill ? (p.i === this.king ? 2 : 1) : 0; if (kill) { this.gain[by] += n; this.kill[by]++; if (trap) for (let k = this.st[by].zou ? 3 : this.st[by].fue; k > 0; k--) this.grow.push(trap); } const h = p.blame; if (h && how < 5 && h.by !== by && h.by !== p.i && this.time - h.t < 1.2) { this.gain[h.by] += 1; this.ev.push(["help", h.by, r2(p.x), r2(p.y)]); } this.ev.push(["die", p.i, by, r2(p.x), r2(p.y), how, n, trap?.k || ""]); if (p.s.shi && how < 5) this.burst(p);
  }
}
const r2 = (v) => Math.round(v * 100) / 100;
