// 進化の中身。合体技の材料を重ねきった人に、戦いのあいだ勝手に起きること
// ev: 弾の見た目の番号。1狐火 2太陽 3怨霊 4血の刃 5鏡の欠片 6竜巻 7金の羽 8金剛の光 9氷の欠片 10糸玉 11火の鳥の羽（絵は tama-evo-art.js）
// F: 戦いの場(Field)、f: その人、e: 進化ごとの時計。強さは、体力の増え方に合わせて F.pw で伸びる
import { R, blades, firm } from "./tama-core.js";
const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), TAU = Math.PI * 2;
const every = (e, k, T, dt, first = 0.6) => (e[k] = (e[k] ?? T * first) - dt) <= 0 && ((e[k] += T), true);
const ringOf = (F, f, n, o, a0 = 0, x = f.x, y = f.y) => { for (let k = 0; k < n; k++) F.shoot(f, x, y, a0 + (k / n) * TAU, 1, { ev: 1, kid: 1, bo: 0, ...o }); };
// 狐火: 壁も抜けて、敵を追う
const fox = (F, d, o = {}) => ({ d: d * F.pw, r: 0.21, h: 2.5, nuke: 1, v: 5.6, u0: 0.24, life: 1.5, el: 1, ...o });
const wipe = (F, f, q) => { for (const b of F.b) if (!b.dead && !firm(b) && !F.mate(b.by, f.i) && far(b, f) < q + b.r) { b.dead = true; F.say("pop", b.x, b.y, b.by); } };
// まわりの敵をまとめて凍らせる
export const chill = (F, f, q, d, ice, pull = 0) => { F.say("chill", f.x, f.y, q, f.i); for (const o of F.foes(f.i)) if (o.dash <= 0 && o.inv <= 0 && far(o, f) < q + R) { if (pull) F.push(o, f, 99, -pull); F.touch(o, d * F.pw, f, 0, 0.5); o.ice = Math.max(o.ice, ice); } for (const m of [...F.men]) if (!F.mate(m.by, f.i) && far(m, f) < q) F.break(m, d * F.pw, f.i); };
export const TICK = {
  // 玉藻
  arashi: (F, f, e, dt) => { if (every(e, "a", 1.7, dt) && F.near(f.i, f.x, f.y)) { ringOf(F, f, 9, fox(F, 8), (e.o = (e.o || 0) + 0.35)); F.say("lob", f.i); } },
  nage: (F, f, e, dt) => { if (every(e, "n", 2.7, dt)) { const T = F.near(f.i, f.x, f.y); if (T) F.shoot(f, f.x, f.y, Math.atan2(T.y - f.y, T.x - f.x), 1, { ev: 2, iron: 1, d: 13 * F.pw, r: 0.52, v: 3.3, h: 1.1, nuke: 1, kid: 1, bo: 0, life: 2.6, hm: 0, tt: 0, beat: 0.42, el: 1 }); } },
  yomeiri: (F, f, e, dt) => { if (f.dash > 0 && every(e, "y", 0.034, dt, 0)) F.shoot(f, f.x, f.y, f.da + Math.PI, 1, fox(F, 10, { ev: 1, kid: 1, bo: 0, u0: 0.3, v: 5, h: 4, life: 2 })); },
  // 骸
  tatsu: (F, f, e, dt) => {
    const B = blades(f, F.t), hot = (e.h ||= {}), near = (o) => B.some(([a, L]) => { const x = o.x - f.x, y = o.y - f.y, u = x * Math.cos(a) + y * Math.sin(a); return u > 0.3 && u < L + 0.2 && Math.abs(y * Math.cos(a) - x * Math.sin(a)) < 0.62; });
    for (const o of F.foes(f.i)) if (o.dash <= 0 && !(hot[o.i] > F.t) && near(o)) { hot[o.i] = F.t + 0.42; F.touch(o, 5.4 * F.pw, f, 0, 0.5); } for (const m of [...F.men]) if (!F.mate(m.by, f.i) && !m.dead && near(m)) F.break(m, 2.2 * F.pw, f.i);
  },
  hyou: (F, f, e, dt) => { if ((e.w = (e.w ?? 1.2) - dt) > 0) return; const T = F.near(f.i, f.x, f.y); if (T && T.dash <= 0 && far(T, f) < 4.4) { e.w = 2.8; chill(F, f, 4.4, 7, 0.5, 10); } },
  shinsoku: (F, f, e, dt) => {
    if (f.dash > 0) { if (every(e, "s", 0.045, dt, 0)) (e.L ||= []).push([f.x, f.y]); } else if (e.L?.length) { e.L.forEach(([x, y], k) => { for (const n of [0, 1]) F.late.push({ t: 0.14 + k * 0.035 + n * 0.3, x, y, r: 0.95, d: 3.8 * F.pw, by: f.i, look: "rend", v: 1.5 }); }); e.L = []; e.s = 0; }
  },
  kagami: (F, f) => { let n = 0; for (const b of F.b) if (!b.dead && !firm(b) && !F.mate(b.by, f.i) && far(b, f) < 1.5 + b.r) { if (++n > 4) break; F.say("take", f.i); const T = F.near(f.i, b.x, b.y), v = Math.max(7, Math.hypot(b.vx, b.vy)) * 1.2, a = T ? Math.atan2(T.y - b.y, T.x - b.x) : Math.atan2(-b.vy, -b.vx); Object.assign(b, { by: f.i, fea: 0, kind: 0, h: 0, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1.4, d: Math.max(b.d * 0.7, 7 * F.pw), skip: undefined, hm: undefined, beat: 0, bo: 0, ev: 5, kid: 1 }); } },
  // 羅刹
  umi: (F, f, e, dt) => { if (f.dash <= 0 && Math.hypot(f.vx, f.vy) > 1 && every(e, "u", 0.24, dt, 0)) F.fire(f.x, f.y, 0.72, 2.1, f, 9 * F.pw); },
  kiri: (F, f, e, dt) => { for (const c of F.pools) if (c.by === f.i && c.kind === 0) { const T = F.near(f.i, c.x, c.y); if (T && far(T, c) > 0.2) { const a = Math.atan2(T.y - c.y, T.x - c.x); c.x += Math.cos(a) * 1.25 * dt; c.y += Math.sin(a) * 1.25 * dt; } } },
  hara: (F, f, e, dt) => { if (!every(e, "m", 1.5, dt)) return; const T = F.near(f.i, f.x, f.y); if (!T) return; for (let k = 0; k < 3; k++) { const a = F.r() * TAU, q = 1 + F.r() * 1.7; F.mines.push({ by: f.i, x: Math.max(0.3, Math.min(F.W - 0.3, T.x + Math.cos(a) * q)), y: Math.max(0.3, Math.min(F.H - 0.3, T.y + Math.sin(a) * q)), t: 0 }); } const L = F.mines.filter((m) => m.by === f.i); for (const m of L.slice(0, Math.max(0, L.length - 18))) F.mines.splice(F.mines.indexOf(m), 1); },
  raiko: (F, f, e, dt) => { if (!every(e, "r", 0.95, dt)) return; const L = F.foes(f.i); if (!L.length) return; const T = L[Math.floor(F.r() * L.length)], l = 0.5 * F.r(), x = Math.max(0.4, Math.min(F.W - 0.4, T.x + T.vx * l)), y = Math.max(0.4, Math.min(F.H - 0.4, T.y + T.vy * l)); F.say("aim", x, y, 1, f.i); F.late.push({ t: 0.5, x, y, r: 1, d: 14 * F.pw, by: f.i, look: "bolt", v: 4 }); },
  // 絡新婦
  hyakki: (F, f, e, dt) => { if (F.men.some((m) => m.big && m.by === f.i && !m.dead)) return void (e.b = 5); if ((e.b = (e.b ?? 0.5) - dt) <= 0) { e.b = 5; F.raise(f); const m = F.men.at(-1); if (m?.by === f.i && !m.big) Object.assign(m, { big: 1, hp: 62 * F.pw, life: 40, j: 1.1, sh: 9 }); } },
  onibi: (F, f, e, dt) => { if (every(e, "o", 0.42, dt)) for (const m of F.men) if (m.by === f.i && !m.dead && F.r() < 0.75) F.fire(m.x, m.y, 0.42, 1.15, f, 3.4); },
  // 鞍馬
  tsumuji: (F, f, e, dt) => { if (every(e, "t", 2.9, dt)) { const T = F.near(f.i, f.x, f.y); if (T) F.shoot(f, f.x, f.y, Math.atan2(T.y - f.y, T.x - f.x), 1, { ev: 6, d: 7 * F.pw, r: 0.8, v: 3.4, h: 1.4, u0: 0.2, life: 2.5, kind: 1, big: 1, kid: 1, nuke: 1, bo: 99, hm: 0, tt: 0 }); } },
  fubuki: (F, f, e, dt) => { if (every(e, "f", 1.25, dt) && F.near(f.i, f.x, f.y)) { e.o = (e.o || 0) + 0.4; for (let k = 0; k < 6; k++) { const b = F.leaf(f, e.o + (k / 6) * TAU, 2.2, 0.42, 0.56); if (b) b.r *= 0.72; } } },
  kaza: (F, f, e, dt) => { if ((e.k = (e.k ?? 0.9) - dt) > 0) return; const near = F.foes(f.i).some((o) => far(o, f) < 2.9) || F.b.some((b) => !firm(b) && !F.mate(b.by, f.i) && far(b, f) < 1.7); if (near) { e.k = 1.75; wipe(F, f, 2.5); F.blast(f.x, f.y, 2.5, 11 * F.pw, f, 9, 2, "gale"); } },
};
// 盾が割れた時
export const GUARD = {
  mayu: (F, o) => { for (let k = 0; k < 2; k++) F.raise(o, 5); F.pools.push({ x: o.x, y: o.y, r: 1.7, t: 1.9, by: o.i, kind: 2, d: 4 * F.pw }); },
  niou: (F, o) => { F.blast(o.x, o.y, 2.6, 11 * F.pw, o, 14, 2, "gale"); ringOf(F, o, 12, { ev: 8, d: 6 * F.pw, r: 0.2, v: 7.5, life: 1, nuke: 0 }); },
};
// 生き返った時の炎の翼
export const phoenix = (F, o) => { F.blast(o.x, o.y, 3.2, 20 * F.pw, o, 15, 2, "lava"); ringOf(F, o, 14, fox(F, 6, { life: 1.8, ev: 11 })); };
// 凍った敵が砕け散る
export const shardsOf = (F, o, f) => { F.blast(o.x, o.y, 1.6, 9 * F.pw, f, 3, 0, "ice"); ringOf(F, f, 8, { ev: 9, d: 5 * F.pw, r: 0.17, v: 8, life: 0.6, skip: o.i }, F.r() * TAU, o.x, o.y); };
export { ringOf, fox };
