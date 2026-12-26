// 魂撃ちの中身。サーバーの本番、スマホの先読み、カードの見本は、すべてこの同じ計算で動く
export const W = 11, H = 13, GOAL = 5, FOG = 20, R = 0.4, DASH = 0.2, RUSH = 15, ORB = 1.25;
// 名前がそのまま説明になるようにする。max は重ねられる枚数
export const CARDS = {
  futa: { name: "弾が増える", max: 3 }, haya: { name: "連射が速い", max: 3 }, dai: { name: "弾が大きい", max: 3 }, hane: { name: "弾がはね返る", max: 3 },
  oi: { name: "弾が追いかける", max: 3 }, ware: { name: "弾が割れる", max: 2 }, baku: { name: "弾が爆発する", max: 3 }, soda: { name: "弾が飛ぶほど育つ", max: 2 },
  nuke: { name: "弾が墓をすり抜ける", max: 1 }, doku: { name: "弾に毒がつく", max: 3 }, koori: { name: "弾が凍らせる", max: 2 }, chi: { name: "当てると回復", max: 3 },
  niku: { name: "体力が増える", max: 3 }, ashi: { name: "足が速い", max: 3 }, wa: { name: "火の玉が回る", max: 3 }, tomo: { name: "お供も撃つ", max: 2 },
  maki: { name: "突進で弾をまく", max: 2 }, kage: { name: "突進で分身", max: 2 }, kaeshi: { name: "突進で弾を奪う", max: 1 }, mi: { name: "一度だけ生き返る", max: 1 },
};
// 2枚そろうと起きる合体技
export const COMBO = {
  hanabi: { need: ["hane", "baku"], name: "花火", text: "はね返るたびに爆発" }, kiri: { need: ["doku", "baku"], name: "毒の霧", text: "爆発のあとに毒が残る" },
  hyou: { need: ["koori", "ware"], name: "氷のつぶて", text: "倍の数に割れる" }, nage: { need: ["wa", "oi"], name: "火の輪投げ", text: "回る火が飛んでいく" },
  kui: { need: ["dai", "nuke"], name: "弾喰い", text: "相手の弾を消しながら飛ぶ" }, musha: { need: ["kage", "tomo"], name: "影武者", text: "分身も撃つ" },
  arashi: { need: ["futa", "haya"], name: "弾の嵐", text: "ときどき全方向に撃つ" }, chika: { need: ["chi", "maki"], name: "血祭り", text: "突進の弾が2倍" },
};
export const combos = (c) => Object.keys(COMBO).filter((k) => COMBO[k].need.every((q) => c[q]));
export function stats(c) {
  const n = (k) => c[k] || 0, on = {}; for (const k of combos(c)) on[k] = 1;
  return { ...on, hp: 105 + 35 * n("niku"), spd: 4.5 * (1 + 0.13 * n("ashi")), rest: 2.1 * 0.75 ** n("ashi"), shots: 1 + n("futa"), cd: 0.82 * 0.76 ** n("haya"), dmg: 14 * 1.33 ** n("dai") * 0.72 ** n("futa"), size: 0.17 * 1.42 ** n("dai"), v: 7.4 * 0.93 ** n("dai"),
    bounce: 2 * n("hane"), home: n("oi") ? 0.6 + 0.5 * n("oi") : 0, split: n("ware") ? 3 + n("ware") : 0, blast: n("baku") ? 0.75 + 0.35 * n("baku") : 0, grow: 0.95 * n("soda"), nuke: n("nuke"), doku: n("doku"), koori: n("koori"), chi: n("chi"), wa: n("wa") ? 1 + n("wa") : 0, tomo: n("tomo"), maki: n("maki") ? (6 + 4 * n("maki")) * (on.chika ? 2 : 1) : 0, kage: n("kage"), kaeshi: n("kaeshi"), mi: n("mi"),
    wild: n("hane") || n("oi") || n("nuke") || n("baku") || n("ware") };
}
// 回る火とお供の位置は、時間だけで決まる
export const orbs = (p, t, n) => Array.from({ length: n }, (_, k) => { const a = t * 3.4 + (k * Math.PI * 2) / n + p.i; return [p.x + Math.cos(a) * ORB, p.y + Math.sin(a) * ORB]; });
export const pals = (p, t, n) => Array.from({ length: n }, (_, k) => { const a = t * 1.1 + k * Math.PI + p.i; return [p.x + Math.cos(a) * 0.95, p.y - 0.15 + Math.sin(a) * 0.6]; });
export const ring = (t) => (t < FOG ? 99 : Math.max(t > FOG + 18 ? 0 : 1.3, 8.6 - (t - FOG) * 0.62)); // 霧の内側の半径

const stone = (w, x, y) => w.g.has(Math.floor(y) * w.W + Math.floor(x));
export const shut = (w, x, y, nuke) => x < 0.08 || y < 0.08 || x > w.W - 0.08 || y > w.H - 0.08 || (!nuke && stone(w, x, y));
// 弾を進める。0:そのまま 1:はね返った 2:壁に当たって消える
export function fly(b, dt, w) {
  let hit = 0; const n = Math.max(1, Math.ceil((Math.hypot(b.vx, b.vy) * dt) / 0.2)), h = dt / n;
  for (let k = 0; k < n; k++) for (const [p, v] of [["x", "vx"], ["y", "vy"]]) {
    b[p] += b[v] * h; if (!shut(w, b.x, b.y, b.nuke)) continue;
    b[p] -= b[v] * h; if (b.bo <= 0) return 2; b.bo--; b[v] = -b[v]; hit = 1;
  }
  return hit;
}
// 人を進める。墓には滑るように沿う
export function stride(p, dt, w) {
  let v = 0, a = p.a; if (p.dash > 0) { p.dash -= dt; v = RUSH; a = p.da; } else if (a !== null) v = p.v * (p.slow ? 0.5 : 1);
  const vx = (v ? Math.cos(a) * v : 0) + (p.kx || 0), vy = (v ? Math.sin(a) * v : 0) + (p.ky || 0), n = Math.max(1, Math.ceil((Math.hypot(vx, vy) * dt) / 0.2));
  for (let k = 0; k < n; k++) {
    p.x += (vx * dt) / n; p.y += (vy * dt) / n;
    for (let j = Math.floor(p.y - R); j <= p.y + R; j++) for (let i = Math.floor(p.x - R); i <= p.x + R; i++) {
      if (!w.g.has(j * w.W + i) || i < 0 || i >= w.W) continue; const qx = Math.max(i, Math.min(i + 1, p.x)), qy = Math.max(j, Math.min(j + 1, p.y)), dx = p.x - qx, dy = p.y - qy, d = Math.hypot(dx, dy);
      if (d >= R) continue; if (d > 1e-6) { p.x = qx + (dx / d) * R; p.y = qy + (dy / d) * R; } else { const s = [[p.x - i, -1, 0], [i + 1 - p.x, 1, 0], [p.y - j, 0, -1], [j + 1 - p.y, 0, 1]].sort((q, r) => q[0] - r[0])[0]; p.x += s[1] * (s[0] + R); p.y += s[2] * (s[0] + R); }
    }
    p.x = Math.max(R, Math.min(w.W - R, p.x)); p.y = Math.max(R, Math.min(w.H - R, p.y));
  }
  if (p.kx || p.ky) { const f = Math.max(0, 1 - dt * 9); p.kx *= f; p.ky *= f; if (Math.hypot(p.kx, p.ky) < 0.3) p.kx = p.ky = 0; }
}
export function sees(w, a, b) { const d = Math.hypot(b.x - a.x, b.y - a.y), n = Math.ceil(d / 0.25); for (let k = 1; k < n; k++) if (stone(w, a.x + ((b.x - a.x) * k) / n, a.y + ((b.y - a.y) * k) / n)) return false; return true; }

export class Field {
  constructor({ w = W, h = H, graves = [], cards, spots, rnd = Math.random, hearts = true, tough = 1 }) {
    Object.assign(this, { W: w, H: h, g: new Set(graves.map(([x, y]) => y * w + x)), r: rnd, hearts, t: 0, k: 0, ev: [], b: [], clouds: [], fakes: [], heart: null, nh: 7, id: 0, kills: cards.map(() => 0), out: [] });
    this.p = cards.map((c, i) => { const s = stats(c), [x, y] = spots[i]; s.hp = Math.round(s.hp * tough); return { i, s, x, y, a: null, f: Math.atan2(h / 2 - y, w / 2 - x), v: s.spd, max: s.hp, hp: s.hp, alive: true, dash: 0, rest: 0, cd: 0.5 + rnd() * 0.3, po: 0, pt: 0, pby: -1, cold: 0, inv: 0, mi: s.mi, by: -1, at: -9, vx: 0, vy: 0, n: 0, nage: 1, ft: 0, hot: {} }; });
  }
  foes(i) { return this.p.filter((o) => o.i !== i && o.alive); }
  near(i, x, y) { let b = null, bd = 1e9; for (const o of [...this.foes(i), ...this.fakes.filter((q) => q.by !== i)]) { const d = Math.hypot(o.x - x, o.y - y); if (d < bd) { bd = d; b = o; } } return b; }
  aim(f) { let b = null, bd = 1e9; for (const o of [...this.foes(f.i), ...this.fakes.filter((q) => q.by !== f.i)]) { const d = Math.hypot(o.x - f.x, o.y - f.y) + (sees(this, f, o) ? 0 : f.s.wild ? 30 : 1e9); if (d < bd) { bd = d; b = o; } } return b; }
  rush(i) {
    const f = this.p[i]; if (!f.alive || f.rest > 0.1 || f.dash > 0) return false; f.dash = DASH; f.da = f.a ?? f.f; f.rest = f.s.rest; f.ram = new Set(); this.ev.push(["dash", i]);
    if (f.s.kage) { this.fakes = this.fakes.filter((q) => q.by !== i || this.fakes.length < 6); this.fakes.push({ by: i, x: f.x, y: f.y, t: 1.6 + f.s.kage * 0.8, hp: 30 * f.s.kage, cd: 0.3 }); }
    for (let k = 0; k < f.s.maki; k++) this.shoot(f, f.x, f.y, (k / f.s.maki) * Math.PI * 2 + f.da, 0.75, { life: 1 }); return true;
  }
  shoot(f, x, y, a, k, o = {}) { if (this.b.reduce((n, b) => n + (b.by === f.i), 0) >= 70) return; const s = f.s, b = { id: ++this.id, by: f.i, x, y, vx: Math.cos(a) * s.v, vy: Math.sin(a) * s.v, r: s.size, d: s.dmg * k, bo: s.bounce, nuke: s.nuke, life: 1.6 + 0.35 * s.bounce, age: 0, g: 1, ...o }; this.b.push(b); return b; }
  volley(f, x, y, T, k) {
    const s = f.s, d = Math.hypot(T.x - x, T.y - y), l = (d / s.v) * this.r() * 0.95, a = Math.atan2(T.y + (T.vy || 0) * l - y, T.x + (T.vx || 0) * l - x);
    for (let n = 0; n < s.shots; n++) this.shoot(f, x, y, a + (n - (s.shots - 1) / 2) * 0.17, k); return a;
  }
  hurt(o, d, by, kind) {
    if (!o.alive || o.inv > 0) return; d = Math.max(1, Math.round(d)); o.hp -= d; const f = this.p[by];
    if (f && by !== o.i) { o.by = by; o.at = this.t; if (f.alive && f.s.chi && kind !== 1) f.hp = Math.min(f.max, f.hp + d * 0.24 * f.s.chi); }
    this.ev.push(["hit", o.i, d, by, kind]); if (o.hp > 0) return;
    if (o.mi > 0) { o.mi--; o.hp = o.max * 0.45; o.inv = 1.3; o.po = 0; for (const q of this.foes(o.i)) this.push(q, o, 3, 9); this.ev.push(["live", o.i]); return; }
    o.alive = false; o.hp = 0; const k = this.t - o.at < 6 ? o.by : -1; if (k >= 0) this.kills[k]++; this.out.push(o.i); this.ev.push(["die", o.i, k, Math.round(o.x * 100) / 100, Math.round(o.y * 100) / 100]);
  }
  push(o, from, far, v) { const dx = o.x - from.x, dy = o.y - from.y, d = Math.hypot(dx, dy) || 1; if (d < far) { o.kx = (dx / d) * v; o.ky = (dy / d) * v; } }
  taint(o, s, by, k = 1) { if (o.inv > 0) return; if (s.doku) { o.po = Math.min(12, o.po + s.doku * 1.5 * k); o.pby = by; } if (s.koori) o.cold = Math.min(1.8, o.cold + 0.8 * s.koori * k); }
  blast(b, k, skip) {
    const s = this.p[b.by].s, q = s.blast * (b.kid ? 0.62 : 1) * Math.sqrt(b.g); this.ev.push(["blast", b.x, b.y, q, b.by]);
    for (const o of this.foes(b.by)) if (o.dash <= 0 && Math.hypot(o.x - b.x, o.y - b.y) < q + R * 0.7) { this.hurt(o, b.d * b.g * (o === skip ? 0.3 : 0.7) * k, b.by, 2); if (o !== skip) this.taint(o, s, b.by, 0.6); this.push(o, b, 9, 4); }
    if (s.kiri) { this.clouds.push({ x: b.x, y: b.y, r: q * 1.05, t: 1.6, by: b.by }); if (this.clouds.length > 24) this.clouds.shift(); }
  }
  pop(b, o) {
    b.dead = true; const s = this.p[b.by].s; if (s.blast) this.blast(b, 1, o); else this.ev.push(["pop", b.x, b.y, b.by]);
    if (s.split && !b.kid) { const n = s.split * (s.hyou ? 2 : 1), a = Math.atan2(b.vy, b.vx); for (let k = 0; k < n; k++) this.shoot(this.p[b.by], b.x, b.y, a + ((k + 0.5) / n) * Math.PI * 2, 0.55, { kid: 1, life: 0.7, r: b.r * 0.78, skip: o?.i, bo: Math.min(1, s.bounce) }); }
  }
  step(dt) {
    this.t += dt; this.k++; const N = this.p.length, fog = ring(this.t);
    for (let q = 0; q < N; q++) {
      const f = this.p[(q + this.k) % N], s = f.s; if (!f.alive) continue; const x0 = f.x, y0 = f.y, was = f.dash > 0; // 席の順で得をしないよう、順番を回す
      f.cold = Math.max(0, f.cold - dt); f.slow = f.cold > 0; f.inv = Math.max(0, f.inv - dt); f.rest = Math.max(0, f.rest - dt); if (f.a !== null) f.f = f.a; stride(f, dt, this);
      const e = Math.min(1, dt * 10); f.vx += ((was ? 0 : (f.x - x0) / dt) - f.vx) * e; f.vy += ((was ? 0 : (f.y - y0) / dt) - f.vy) * e;
      if (was) for (const o of this.foes(f.i)) if (!f.ram.has(o.i) && o.dash <= 0 && Math.hypot(o.x - f.x, o.y - f.y) < R * 2 + 0.25) { f.ram.add(o.i); this.ev.push(["ram", f.i, o.i]); this.push(o, f, 9, 11); this.hurt(o, 18, f.i, 3); this.taint(o, s, f.i); }
      if (f.po > 0 && (f.pt -= dt) <= 0) { f.pt = 0.5; const d = f.po * 0.9; f.po = Math.max(0, f.po - 1); this.hurt(f, d, f.pby, 1); }
      if (fog < 90 && Math.hypot(f.x - this.W / 2, f.y - this.H / 2) > fog && (f.ft -= dt) <= 0) { f.ft = 0.4; this.hurt(f, 6 + Math.max(0, this.t - FOG - 14) * 2, -1, 4); }
      if (!f.alive) continue;
      if (s.wa) { const O = orbs(f, this.t, s.wa); for (const o of this.foes(f.i)) if (o.dash <= 0 && !(f.hot[o.i] > this.t) && O.some(([x, y]) => Math.hypot(o.x - x, o.y - y) < R + 0.26)) { f.hot[o.i] = this.t + 0.4; this.hurt(o, 9, f.i, 0); this.taint(o, s, f.i); }
        if (s.nage && (f.nage -= dt) <= 0 && this.near(f.i, f.x, f.y)) { f.nage = 1.3; for (const [x, y] of O) if (!shut(this, x, y)) { const T = this.near(f.i, x, y); this.shoot(f, x, y, Math.atan2(T.y - y, T.x - x), 0.6); } } }
      if ((f.cd -= dt) <= 0 && f.dash <= 0) { const T = this.aim(f); if (T) { f.cd = s.cd * (0.94 + this.r() * 0.12); f.n++; f.aim = this.volley(f, f.x, f.y, T, 1); this.ev.push(["shot", f.i]); for (const [x, y] of pals(f, this.t, s.tomo)) if (!shut(this, x, y)) this.volley(f, x, y, T, 0.45); if (s.arashi && f.n % 5 === 0) for (let k = 0; k < 12; k++) this.shoot(f, f.x, f.y, (k / 12) * Math.PI * 2, 0.6); } else f.cd = 0.05; }
    }
    this.fakes = this.fakes.filter((q) => (q.t -= dt) > 0 && q.hp > 0); for (const q of this.fakes) { const f = this.p[q.by]; if (f.s.musha && f.alive && (q.cd -= dt) <= 0) { const T = this.near(q.by, q.x, q.y); q.cd = f.s.cd; if (T) this.volley(f, q.x, q.y, T, 0.6); } }
    for (const b of [...this.b]) {
      if (b.dead) continue; const s = this.p[b.by].s; b.life -= dt; b.age += dt; if (s.grow) b.g = 1 + s.grow * Math.min(1.6, b.age * 1.5); const rad = b.r * b.g;
      if (s.home) { const T = this.near(b.by, b.x, b.y); if (T && Math.hypot(T.x - b.x, T.y - b.y) < 6.5) { const a = Math.atan2(b.vy, b.vx), w = Math.atan2(T.y - b.y, T.x - b.x) - a, d = Math.atan2(Math.sin(w), Math.cos(w)), n = a + Math.max(-s.home * dt, Math.min(s.home * dt, d)) , v = Math.hypot(b.vx, b.vy); b.vx = Math.cos(n) * v; b.vy = Math.sin(n) * v; } }
      const hit = fly(b, dt, this); if (hit === 1) { this.ev.push(["ping", b.x, b.y, b.by]); if (s.hanabi) this.blast(b, 0.6); b.skip = undefined; } if (hit === 2 || b.life <= 0) { this.pop(b); continue; }
      if (s.kui) for (const q of this.b) if (q.by !== b.by && !q.dead && Math.hypot(q.x - b.x, q.y - b.y) < rad + q.r + 0.12) { q.dead = true; this.ev.push(["pop", q.x, q.y, q.by]); }
      for (const o of this.p) { if (!o.alive || o.i === b.by || o.i === b.skip) continue; const d = Math.hypot(o.x - b.x, o.y - b.y); if (o.dash > 0) { if (o.s.kaeshi && d < 1.35) { b.by = o.i; b.vx *= -1.25; b.vy *= -1.25; b.life = 1.4; b.skip = undefined; this.ev.push(["take", o.i]); break; } continue; } if (o.inv > 0 || d > R * 0.92 + rad) continue; this.hurt(o, b.d * b.g, b.by, 0); this.taint(o, s, b.by); this.pop(b, o); break; }
      if (!b.dead) for (const q of this.fakes) if (q.by !== b.by && Math.hypot(q.x - b.x, q.y - b.y) < R + rad) { q.hp -= b.d; this.pop(b); break; }
    }
    this.b = this.b.filter((b) => !b.dead);
    this.clouds = this.clouds.filter((c) => (c.t -= dt) > 0); if (this.k % 12 === 0) for (const o of this.p) if (o.alive) { const c = this.clouds.find((q) => q.by !== o.i && Math.hypot(q.x - o.x, q.y - o.y) < q.r + 0.2); if (c) { o.po = Math.min(12, o.po + 1.4); o.pby = c.by; } }
    if (this.hearts) { if (!this.heart && this.t > this.nh) for (let k = 0; k < 30; k++) { const x = 2 + this.r() * (this.W - 4), y = 3 + this.r() * (this.H - 6); if (shut(this, x, y) || [...this.g].some((c) => Math.hypot((c % this.W) + 0.5 - x, Math.floor(c / this.W) + 0.5 - y) < 1.1)) continue; this.heart = { x, y }; break; }
      if (this.heart) for (const f of this.p) if (f.alive && Math.hypot(f.x - this.heart.x, f.y - this.heart.y) < 0.8) { f.hp = Math.min(f.max, f.hp + 30); this.ev.push(["heart", f.i]); this.heart = null; this.nh = this.t + 7; break; } }
  }
}
