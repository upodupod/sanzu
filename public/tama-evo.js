// 進化の中身。合体技の材料を重ねきった人に、戦いのあいだ勝手に起きること
// ev: 弾の見た目の番号。1狐火 2太陽 3怨霊 4血の刃 5鏡の欠片 6竜巻 7金の羽 8金剛の光 9氷の欠片 10糸玉 11火の鳥の羽（絵は tama-evo-art.js）
// F: 戦いの場(Field)、f: その人、e: 進化ごとの時計。強さは、体力の増え方に合わせて F.pw で伸びる
import { R, blades, firm } from "./tama-core.js";
const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), TAU = Math.PI * 2;
export const every = (e, k, T, dt, first = 0.6) => (e[k] = (e[k] ?? T * first) - dt) <= 0 && ((e[k] += T), true);
const ringOf = (F, f, n, o, a0 = 0, x = f.x, y = f.y) => { for (let k = 0; k < n; k++) F.shoot(f, x, y, a0 + (k / n) * TAU, 1, { ev: 1, kid: 1, bo: 0, ...o }); };
// 狐火: 壁も抜けて、敵を追う
const fox = (F, d, o = {}) => ({ d: d * F.pw, r: 0.21, h: 2.5, nuke: 1, v: 5.6, u0: 0.24, life: 1.5, el: 1, ...o });
export const wipe = (F, f, q) => { for (const b of F.b) if (!b.dead && !firm(b) && !F.mate(b.by, f.i) && far(b, f) < q + b.r) { b.dead = true; F.say("pop", b.x, b.y, b.by); } };
// まわりの敵をまとめて凍らせる
export const chill = (F, f, q, d, ice, pull = 0) => { F.say("chill", f.x, f.y, q, f.i); for (const o of F.foes(f.i)) if (o.dash <= 0 && o.inv <= 0 && far(o, f) < q + R) { if (pull) F.push(o, f, 99, -pull); F.touch(o, d * F.pw, f, 0, 0.5); o.ice = Math.max(o.ice, ice); } for (const m of [...F.men]) if (!F.mate(m.by, f.i) && far(m, f) < q) F.break(m, d * F.pw, f.i); };
// 流派でないほうの進化(添え技)の強さの調整
export const AID = { hanabi: 3, nage: 3, arashi: 1.94, bourei: 0.35, yomeiri: 3, tatsu: 2.67, oni: 2.17, hyou: 1.65, shinsoku: 2.69, kagami: 0.57, umi: 2.87, kiri: 3, hara: 0.35, raiko: 1.91, jiware: 3, hyakki: 3, michi: 2.77, onibi: 3, issei: 3, mayu: 0.38, tsubame: 0.35, tsumuji: 0.49, fubuki: 0.35, kaza: 3, kogara: 3 };
// f.s.E[名] は 1:進化 2:極。z: 極か
const top = (f, k) => f.s.E[k] > 1;
export const TICK = {
  // 玉藻。流派(tama-style.js)になっていない進化は、流派と関わりなく勝手に出る
  hanabi: (F, f, e, dt) => { if (!every(e, "h", 1.7, dt)) return; const T = F.near(f.i, f.x, f.y); if (T) F.shoot(f, f.x, f.y, Math.atan2(T.y - f.y, T.x - f.x) + (F.r() - 0.5) * 0.5, 1, { ev: 12, d: 6 * F.pw, r: 0.24, v: 6.2, bo: 4, life: 2.4, boom: [top(f, "hanabi") ? 2.1 : 1.3, 9 * F.pw] }); },
  bourei: (F, f, e, dt) => { if (!every(e, "g2", 1.8, dt) || F.b.filter((b) => b.soul && b.by === f.i && !b.dead).length > 2) return; const T = F.near(f.i, f.x, f.y), z = top(f, "bourei"); if (T) F.shoot(f, f.x, f.y, Math.atan2(T.y - f.y, T.x - f.x) + (F.r() - 0.5) * 2, 1, { ev: 3, iron: 1, soul: 1, kid: 1, d: (z ? 9.5 : 7) * F.pw, r: z ? 0.5 : 0.28, v: 4.6, h: 2.7, nuke: 1, bo: 0, hm: 0, tt: 0, beat: 0.5, life: 5 }); },
  arashi: (F, f, e, dt) => { if (every(e, "a", 1.7, dt) && F.near(f.i, f.x, f.y)) { ringOf(F, f, top(f, "arashi") ? 18 : 9, fox(F, 8), (e.o = (e.o || 0) + 0.35)); F.say("lob", f.i); } },
  nage: (F, f, e, dt) => { if (every(e, "n", 2.7, dt)) { const T = F.near(f.i, f.x, f.y); if (T) for (const w of top(f, "nage") ? [-0.55, 0, 0.55] : [0]) F.shoot(f, f.x, f.y, Math.atan2(T.y - f.y, T.x - f.x) + w, 1, { ev: 2, iron: 1, d: 13 * F.pw, r: 0.52, v: 3.3, h: 1.1, nuke: 1, kid: 1, bo: 0, life: 2.6, hm: 0, tt: 0, beat: 0.42, el: 1 }); } },
  yomeiri: (F, f, e, dt) => { const own = f.s.sty === "yomeiri"; if (f.dash > 0 && every(e, "y", own ? 0.05 : 0.034, dt, 0)) F.shoot(f, f.x, f.y, f.da + Math.PI, 1, fox(F, 18, { ...(own ? { d: f.s.dmg * F.pw * 0.13 } : 0), ev: 1, kid: 1, bo: 0, u0: 0.3, v: 5, h: 4, life: 2 })); },
  // 骸
  oni: (F, f, e, dt) => { if ((e.i = (e.i ?? 0.7) - dt) > 0) return; const T = F.near(f.i, f.x, f.y), z = top(f, "oni"); if (!T || far(T, f) > 6) return; e.i = 1.3; F.say("shot", f.i); for (const w of [-0.3, 0, 0.3]) F.shoot(f, f.x, f.y, Math.atan2(T.y - f.y, T.x - f.x) + w, 1, { kind: 1, kid: 1, ev: 4, d: (z ? 8 : 6.5) * F.pw, r: z ? 0.62 : 0.36, v: 8.5, life: 0.75 }); },
  tatsu: (F, f, e, dt) => {
    const own = f.s.sty === "tatsu", B = blades(f, F.t), hot = (e.h ||= {}), near = (o) => B.some(([a, L]) => { const x = o.x - f.x, y = o.y - f.y, u = x * Math.cos(a) + y * Math.sin(a); return u > 0.3 && u < L + 0.2 && Math.abs(y * Math.cos(a) - x * Math.sin(a)) < 0.62; });
    for (const o of F.foes(f.i)) if (o.dash <= 0 && !(hot[o.i] > F.t) && near(o)) { hot[o.i] = F.t + (own ? 0.34 * f.s.fast + 0.06 : 0.42); F.touch(o, (own ? f.s.dmg * 0.9 * (1 + 0.12 * f.s.nami) * (1 + 0.42 * f.s.ikari * (1 - f.hp / f.max)) : 11) * F.pw, f, 0, 0.5); } for (const m of [...F.men]) if (!F.mate(m.by, f.i) && !m.dead && near(m)) F.break(m, 2.2 * F.pw, f.i);
    if (own) for (const b of F.b) if (!b.dead && !firm(b) && !F.mate(b.by, f.i) && far(b, f) < 3 && near(b)) { b.dead = true; F.say("pop", b.x, b.y, b.by); }
  },
  hyou: (F, f, e, dt) => { if ((e.w = (e.w ?? 1.2) - dt) > 0) return; const T = F.near(f.i, f.x, f.y); const q = top(f, "hyou") ? 6.4 : 4.4; if (T && T.dash <= 0 && far(T, f) < q) { e.w = 2.8; chill(F, f, q, 7, 0.5, 10); } },
  shinsoku: (F, f, e, dt) => {
    if (f.dash > 0) { if (every(e, "s", 0.045, dt, 0)) (e.L ||= []).push([f.x, f.y]); } else if (e.L?.length) { e.L.forEach(([x, y], k) => { for (const n of [0, 1]) F.late.push({ t: 0.14 + k * 0.035 + n * 0.3, x, y, r: 0.95, d: 8 * F.pw, by: f.i, look: "rend", v: 1.5 }); }); e.L = []; e.s = 0; }
  },
  kagami: (F, f, e, dt) => { const own = f.s.sty === "kagami"; e.m = Math.min(own ? 5 : 3, (e.m ?? 3) + dt * (own ? 9 : 4)); for (const b of F.b) if (!b.dead && !firm(b) && !F.mate(b.by, f.i) && far(b, f) < (own ? 2.1 : 1.5) + b.r) { if (e.m < 1) break; e.m--; F.say("take", f.i); const T = F.near(f.i, b.x, b.y), v = Math.max(7, Math.hypot(b.vx, b.vy)) * 1.2, a = T ? Math.atan2(T.y - b.y, T.x - b.x) : Math.atan2(-b.vy, -b.vx); Object.assign(b, { by: f.i, fea: 0, kind: 0, h: 0, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1.4, d: Math.max(b.d * 0.7, 7 * F.pw), skip: undefined, hm: undefined, beat: 0, bo: 0, ev: 5, kid: 1, boom: 0, soul: 0, flock: 0, steer: 0, silk: 0, mute: 0 }); if (top(f, "kagami")) for (const w of [-0.3, 0.3]) F.shoot(f, b.x, b.y, a + w, 1, { ev: 5, kid: 1, bo: 0, d: b.d * 0.7, r: b.r, v, life: 1.4 }); } },
  // 羅刹
  umi: (F, f, e, dt) => { if (f.dash <= 0 && Math.hypot(f.vx, f.vy) > 1 && every(e, "u", 0.24, dt, 0)) F.fire(f.x, f.y, top(f, "umi") ? 1.15 : 0.72, 2.1, f, 9 * F.pw); },
  kiri: (F, f, e, dt) => { if (f.s.sty !== "kiri" && every(e, "k2", 2.4, dt)) { const T = F.near(f.i, f.x, f.y); if (T) F.lob(f, f.x, f.y, T.x, T.y, 1, { gas: 1, kid: 1, hop: 0, r: 1.2, d: 4.5 * F.pw }); } for (const c of F.pools) if (c.by === f.i && c.kind === 0) { const T = F.near(f.i, c.x, c.y); if (T && far(T, c) > 0.2) { const a = Math.atan2(T.y - c.y, T.x - c.x), v = (f.s.sty === "kiri" ? 1.5 : 1.25) * (top(f, "kiri") ? 2 : 1) * dt; c.x += Math.cos(a) * v; c.y += Math.sin(a) * v; } } },
  hara: (F, f, e, dt) => { if (!every(e, "m", 2.4, dt)) return; const T = F.near(f.i, f.x, f.y); if (!T) return; const z = top(f, "hara"); for (let k = 0; k < (z ? 6 : 3); k++) { const a = F.r() * TAU, q = 1 + F.r() * 1.7; F.mines.push({ by: f.i, x: Math.max(0.3, Math.min(F.W - 0.3, T.x + Math.cos(a) * q)), y: Math.max(0.3, Math.min(F.H - 0.3, T.y + Math.sin(a) * q)), t: 0 }); } const L = F.mines.filter((m) => m.by === f.i); for (const m of L.slice(0, Math.max(0, L.length - (z ? 30 : 18)))) F.mines.splice(F.mines.indexOf(m), 1); },
  raiko: (F, f, e, dt) => { if (!every(e, "r", 0.95, dt)) return; const L = F.foes(f.i); if (L.length) for (let n = top(f, "raiko") ? 2 : 1; n--; ) { const T = L[Math.floor(F.r() * L.length)], l = 0.5 * F.r(), x = Math.max(0.4, Math.min(F.W - 0.4, T.x + T.vx * l)), y = Math.max(0.4, Math.min(F.H - 0.4, T.y + T.vy * l)); F.say("aim", x, y, 1, f.i); F.late.push({ t: 0.5, x, y, r: 1, d: 14 * F.pw, by: f.i, look: "bolt", v: 4 }); } },
  // 絡新婦
  michi: (F, f, e, dt) => { if (every(e, "c2", 3, dt) && F.near(f.i, f.x, f.y)) F.spawn({ by: f.i, x: f.x, y: f.y }); },
  issei: (F, f, e, dt) => { if (!f.s.orbit && !f.s.brood) return; if (!every(e, "v", 1.5, dt)) return; for (const m of F.men) if (m.by === f.i && !m.dead && !m.kid) { const T = F.near(f.i, m.x, m.y); if (T) for (const w of m.big ? [-0.5, -0.25, 0, 0.25, 0.5] : [0]) F.shoot(f, m.x, m.y, Math.atan2(T.y - m.y, T.x - m.x) + w, 1, { ev: 10, kid: 1, bo: 0, d: 5.5 * F.pw, r: top(f, "issei") ? 0.28 : 0.15, v: 7, h: 1, life: 1.4 }); } },
  hyakki: (F, f, e, dt) => { const own = f.s.sty === "hyakki", T = own ? 2.4 : 5; if (F.men.filter((m) => m.big && m.by === f.i && !m.dead).length >= (top(f, "hyakki") ? 2 : 1)) return void (e.b = T); if ((e.b = (e.b ?? 0.5) - dt) <= 0) { e.b = T; F.raise(f); const m = F.men.at(-1); if (m?.by === f.i && !m.big) Object.assign(m, { big: 1, hp: 62 * F.pw * (own ? 2 * f.s.brood : 1), life: 40, j: 1.1, sh: 9 }); } },
  onibi: (F, f, e, dt) => { if (every(e, "o", 0.42, dt)) for (const m of F.men) if (m.by === f.i && !m.dead && F.r() < 0.75) F.fire(m.x, m.y, top(f, "onibi") ? 0.75 : 0.42, 1.15, f, (top(f, "onibi") ? 3.4 : 2.6) * F.pw); },
  // 鞍馬
  tsubame: (F, f, e, dt) => { if (!every(e, "b2", 1.5, dt) || F.b.filter((b) => b.flock && b.by === f.i && !b.dead).length > 1) return; const T = F.near(f.i, f.x, f.y); if (!T) return; const b = F.leaf(f, Math.atan2(T.y - f.y, T.x - f.x), 0, 0.5); if (b) Object.assign(b, { flock: 1, nuke: 1, ev: 7, life: top(f, "tsubame") ? 9 : 4.5, d: 7 * F.pw }); },
  tsumuji: (F, f, e, dt) => { if (every(e, "t", 2.9, dt)) { const T = F.near(f.i, f.x, f.y); if (T) for (const w of top(f, "tsumuji") ? [-0.4, 0.4] : [0]) F.shoot(f, f.x, f.y, Math.atan2(T.y - f.y, T.x - f.x) + w, 1, { ev: 6, d: 7 * F.pw, r: 0.8, v: 3.4, h: 1.4, u0: 0.2, life: 2.5, kind: 1, big: 1, kid: 1, nuke: 1, bo: 99, hm: 0, tt: 0 }); } },
  fubuki: (F, f, e, dt) => { if (every(e, "f", 1.25, dt) && F.near(f.i, f.x, f.y)) { e.o = (e.o || 0) + 0.4; const n = top(f, "fubuki") ? 12 : 6; for (let k = 0; k < n; k++) { const b = F.leaf(f, e.o + (k / n) * TAU, 2.2, 0.42, 0.56); if (b) b.r *= 0.72; } } },
  kaza: (F, f, e, dt) => { if ((e.k = (e.k ?? 0.9) - dt) > 0) return; const near = F.foes(f.i).some((o) => far(o, f) < 2.9) || F.b.some((b) => !firm(b) && !F.mate(b.by, f.i) && far(b, f) < 1.7); if (near) { const q = top(f, "kaza") ? 3.8 : 2.5; e.k = 1.75; wipe(F, f, q); F.blast(f.x, f.y, q, 11 * F.pw, f, 9, 2, "gale"); } },
};
// 盾が割れた時
export const GUARD = {
  mayu: (F, o) => { for (let k = 0; k < 2; k++) F.raise(o, 5); F.pools.push({ x: o.x, y: o.y, r: top(o, "mayu") ? 2.8 : 1.7, t: 1.9, by: o.i, kind: 2, d: 4 * F.pw }); },
  niou: (F, o) => { F.blast(o.x, o.y, 2.6, 11 * F.pw, o, 14, 2, "gale"); ringOf(F, o, top(o, "niou") ? 24 : 12, { ev: 8, d: 16 * F.pw, r: 0.2, v: 7.5, life: 1, nuke: 0 }); },
};
// 生き返った時の炎の翼
export const phoenix = (F, o) => { F.blast(o.x, o.y, 3.2, 12 * F.pw, o, 15, 2, "lava"); ringOf(F, o, 14, fox(F, 6, { life: 1.8, ev: 11 })); };
// 凍った敵が砕け散る
export const shardsOf = (F, o, f) => { F.blast(o.x, o.y, 1.6, 9 * F.pw, f, 3, 0, "ice"); ringOf(F, f, top(f, "hyouzuke") ? 16 : 8, { ev: 9, d: 5 * F.pw, r: 0.17, v: 8, life: 0.6, skip: o.i }, F.r() * TAU, o.x, o.y); };
export { ringOf, fox };
