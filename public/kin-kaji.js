// だたら。一つ目の鍛冶。重い大槌で、墓石や立てた岩をなぐって飛ばす
// 岩は men の k 2。z.w: 振りかぶり中の一撃、z.heat: 百連打の熱、z.k: 宙に浮かせた刀の数
import { D, R, TAU, every, fan, far, foe, have, hold, inside, lead, to, turn } from "./kin-lib.js";
const rocks = (F, f, ok = () => true) => F.men.filter((m) => m.k === 2 && m.by === f.i && !m.dead && ok(m));
const stones = (F, f, q) => { const L = []; for (let j = Math.floor(f.y - q); j <= f.y + q; j++) for (let i = Math.floor(f.x - q); i <= f.x + q; i++) if (i >= 0 && i < F.W && F.g.has(j * F.W + i) && Math.hypot(i + 0.5 - f.x, j + 0.5 - f.y) < q) L.push({ x: i + 0.5, y: j + 0.5, c: j * F.W + i }); return L; };
const boulder = (F, f, x, y, a, o = {}) => F.shoot(f, x, y, a, 1, { ev: 15, iron: 1, r: 0.42, v: 11, d: f.s.dmg * 1.05, bo: 2 * f.s.han, life: 1.5 + 0.7 * f.s.han, on: "kaji", ...o });
const shards = (F, f, x, y, n, d, o = {}) => { const a = F.r() * TAU; for (let k = 0; k < n; k++) F.shoot(f, x, y, a + (k / n) * TAU, 1, { ev: 25, kid: 1, bo: 0, r: 0.17, v: 7.5, life: 0.55, d, ...o }); };
const meteor = (F, f, x, y, r, d, n) => { F.say("drop", x, y, r, f.i, 0.7); F.late.push({ t: 0.7, x, y, r, d, by: f.i, look: "meteor", v: 9, on: "kaji", n }); };
export const kaji = {
  cls: { name: "だたら", role: "大槌", bars: [3, 5, 1], text: "岩も墓石もなぐって飛ばす", act: "立岩", note: "目の前に岩。盾にも弾にもなる", hp: 141, spd: 4.3, rest: 2.1, want: 2, ult: ["天地崩し", "巨大な槌で地面ごと揺らす"] },
  cards: { iwa: ["立つ岩が増える", 2], han: ["飛ぶ岩がはね返る", 2], war: ["岩が割れて飛び散る", 2], hib: ["槌から火花が飛ぶ", 2], jihi: ["槌の当たりが広い", 2], kata: ["岩のそばで固くなる", 1], ren: ["続けてもう一度叩く", 1] },
  combo: {
    haneiwa: { need: ["han", "iwa"], name: "玉突き", text: "飛ぶ岩が敵を追う" }, renda: { need: ["hib", "haya"], name: "早打ち", text: "当てるほど槌が速い" }, inseki: { need: ["war", "dai"], name: "岩雨", text: "割れた岩がさらに飛び散る" },
    katana: { need: ["ren", "tame"], name: "刀打ち", text: "3回叩くごとに刀が飛ぶ" }, yoroi2: { need: ["kata", "jihi"], name: "岩の衣", text: "岩がゆっくりまわりを回る" },
  },
  evo: {
    haneiwa: ["暴れ岩", "壁をはね回る岩が出続ける", "岩が2倍", "攻撃が、壁をはね回る大岩に"], renda: ["百連打", "槌から火花がふき出し続ける", "火花が2倍", "叩くほど、槌がどこまでも速く"], inseki: ["隕石", "空から大岩が落ち続ける", "大岩が2つ", "攻撃が、空から落とす巨大な岩に"],
    katana: ["百本刀", "打った刀が敵へ飛び続ける", "刀が2倍", "叩くたび刀が宙に浮き、一斉に飛ぶ"], yoroi2: ["岩の鎧", "岩がまわりを回って守る", "回る岩が2倍", "回る岩で身を守り、1つずつ投げる"],
  },
  set: (n, fast, dai) => ({ cd: 1.45 * fast, dmg: 17.2 * 1.15 ** dai, reach: 1.35 * 1.13 ** dai * (1 + 0.2 * n("jihi")), size: 0.42 * 1.12 ** dai, han: n("han"), rock: 1 + n("iwa"), war: n("war"), hib: n("hib"), jihi: n("jihi"), kata: n("kata"), ren: n("ren") }),
  init: () => ({ heat: 0, k: 0, more: 0 }),
  ward: (F, o) => (o.s.kata && (o.s.sty === "yoroi2" || rocks(F, o, (m) => far(m, o) < 2.4).length) ? 0.78 : 1),
  each(F, f, s, dt) {
    const z = f.z; z.heat = Math.max(0, z.heat - dt * 0.28); if (z.w) { if (f.ice > 0) z.w = null; else if ((z.w.t -= dt) <= 0) { const w = z.w; z.w = null; kaji.slam(F, f, s, w); if (w.n > 0) z.w = { ...w, t: 0.24, n: w.n - 1, k: w.k * 0.5 }; } }
    if (s.yoroi2) { const L = rocks(F, f, (m) => m.orb); if (s.sty === "yoroi2" || s.E.yoroi2) { const z2 = s.E.yoroi2 > 1, own = s.sty === "yoroi2", n = (own ? 3 + s.jihi : 2) * (z2 ? 2 : 1); if (L.length >= n) f.et.or = own ? 0.75 * s.fast : 2; else if ((f.et.or = (f.et.or ?? 0) - dt) <= 0) { f.et.or = own ? 0.75 * s.fast : 2; F.put(f, 2, f.x, f.y, { orb: 1, hp: 34 * F.pw, r: 0.45 }); } } }
  },
  // 振りおろし。前の円に大きな傷。届く所の岩と墓石は飛んでいく
  slam(F, f, s, w) {
    const q = s.reach, x = f.x + Math.cos(w.a) * q * 0.72, y = f.y + Math.sin(w.a) * q * 0.72, d = s.dmg * w.k; f.aim = w.a; F.blast(x, y, q, d, f, 10, 0, "quake"); f.n++; if (s.renda || s.sty === "renda") f.z.heat = Math.min(1, f.z.heat + (s.sty === "renda" ? 0.15 : 0.1));
    const T = F.near(f.i, f.x, f.y), go = (p) => (T ? Math.atan2(T.y + T.vy * (far(T, p) / 11) * F.r() - p.y, T.x + T.vx * (far(T, p) / 11) * F.r() - p.x) : w.a);
    for (const m of F.men) if (m.k === 2 && !m.dead && !m.orb && far(m, f) < q + 1) { m.dead = true; boulder(F, f, m.x, m.y, go(m), { d: d * 1.05, h: s.haneiwa ? 1.3 : 0 }); F.say("knock", m.x, m.y); }
    const G = stones(F, f, q + 0.75).sort((p, o) => Math.abs(turn(to(f, p) - w.a)) - Math.abs(turn(to(f, o) - w.a)))[0]; if (G) { F.g.delete(G.c); F.gone.push({ c: G.c, t: 9 }); boulder(F, f, G.x, G.y, go(G), { d: d * 1.05, h: s.haneiwa ? 1.3 : 0 }); F.say("knock", G.x, G.y); }
    if (s.hib) for (const o of fan(1 + 2 * s.hib, 0.3)) F.shoot(f, x, y, w.a + o, 1, { ev: 16, kid: 1, el: 1, bo: 1, r: 0.13, v: 8, life: 0.7, d: d * 0.14 }); if (s.katana && !s.E.katana && f.n % 3 === 0 && T) for (const o of fan(3, 0.3)) kaji.blade(F, f, go(f) + o, 9);
  },
  blade: (F, f, a, d, o = {}) => F.shoot(f, f.x + Math.cos(a) * 0.3, f.y + Math.sin(a) * 0.3, a, 1, { ev: 17, kid: 1, bo: 0, r: 0.2, v: 12, h: 2.2, life: 1.3, d, ...o }),
  swing(F, f, s, a, k = 1, t = 0.24) { f.aim = a; f.z.w = { a, t, k, n: s.ren }; F.say("heave", f.i, a, s.reach); return 1; },
  go(F, f, s) {
    if (f.z.w) return; const T = foe(F, f, s.reach * 1.55 + 0.25); if (s.renda) s.cd = (s.cd0 ??= s.cd) * (1 - 0.45 * f.z.heat); if (T && (far(T, f) < 1.2 || F.see(f, T))) return kaji.swing(F, f, s, Math.atan2(T.y + T.vy * 0.2 - f.y, T.x + T.vx * 0.2 - f.x)); if (!foe(F, f, 11)) return;
    const L = [...F.men.filter((m) => m.k === 2 && !m.dead && !m.orb && far(m, f) < s.reach + 0.95), ...stones(F, f, s.reach + 0.7)].sort((p, q) => far(p, f) - far(q, f)); if (L[0]) return kaji.swing(F, f, s, to(f, L[0]));
  },
  man(F, m, f, s, dt) {
    if (m.orb) { const L = rocks(F, f, (o) => o.orb), k = L.indexOf(m), a = F.t * 2.6 + (k / L.length) * TAU, e = Math.min(1, dt * 12), q = 1.35; m.x += (f.x + Math.cos(a) * q - m.x) * e; m.y += (f.y + Math.sin(a) * q - m.y) * e; if (m.cd <= 0) for (const o of F.foes(f.i)) if (o.dash <= 0 && far(o, m) < R + 0.42) { m.cd = 0.45; F.push(o, f, 99, 5); F.touch(o, s.sty === "yoroi2" ? D(F, f, 0.42) : 8 * F.pw, f, 0, 0.5); break; } }
    else if (s.yoroi2 && far(m, f) < 3) { const a = to(f, m) + dt * 1.4, d = far(m, f); m.x = f.x + Math.cos(a) * d; m.y = f.y + Math.sin(a) * d; }
  },
  fall(F, m, f, old) { if (f.s.war && !old) shards(F, f, m.x, m.y, 3 + 2 * f.s.war, (3 + 2 * f.s.war) * F.pw); },
  pop(F, b, f) { F.say("crumble", b.x, b.y, f.i); if (f.s.war && b.ev === 15) shards(F, f, b.x, b.y, (3 + 2 * f.s.war) * (f.s.inseki ? 1.6 : 1), b.d * (0.16 + 0.05 * f.s.war)); },
  late(F, b, f) { if (b.n) shards(F, f, b.x, b.y, b.n, b.d * 0.24); },
  rush(F, f, s) { const a = f.a ?? f.f, L = rocks(F, f, (m) => !m.orb); for (const m of L.slice(0, Math.max(0, L.length + s.rock - 6))) m.dead = true; f.inv = Math.max(f.inv, 0.15); for (const w of fan(s.rock, 0.85)) { const x = f.x + Math.cos(a + w) * 1.25, y = f.y + Math.sin(a + w) * 1.25; if (!inside(F, x, y)) continue; F.put(f, 2, x, y, { hp: 46 * F.pw, life: 9 }); F.blast(x, y, 0.95, 14, f, 9, 2, "rise2"); } if (!f.z.w) f.cd = Math.min(f.cd, 0.12); },
  burst(F, f, T, a) { const [x, y] = T ? hold(F, T.x + T.vx * 0.35, T.y + T.vy * 0.35, 0.5) : [f.x, f.y]; F.say("hammer", x, y, 3.1, f.i, 0.72); F.late.push({ t: 0.72, x, y, r: 3.1, d: 45 * F.tough, by: f.i, look: "quake", kind: 8, v: 14 }); F.things.push({ k: "quake", by: f.i, x, y, t: 0 }); },
  // 奥義のあとの大揺れ: 飛んでいる人のほかは、全員の足が止まる
  thing(F, q, f) { if (q.t < 0.74) return; for (const o of F.foes(q.by)) if (o.dash <= 0 && o.inv <= 0) { F.touch(o, 7 * F.tough, f, 8, 0.3); o.ice = Math.max(o.ice, 0.5); } return 1; },
  style: {
    haneiwa: { k: [1.63, 1.27, -1.2], cd: 1.15, want: 4.4, wild: 1, solo: 1, go: (F, f, s, z) => { const T = foe(F, f, 11); if (!T || have(F, f, "roll") >= (z ? 9 : 5)) return; const a = lead(F, f, T, 8.5); F.say("lob", f.i); for (const w of fan(z ? 2 : 1, 0.4)) boulder(F, f, f.x, f.y, a + w, { roll: 1, d: D(F, f, 0.62), v: 8.5, h: 0.9, bo: 5 + s.han, life: 3.6, r: s.size }); return 1; } },
    renda: { k: [1.67, 2.94, 0.28], cd: 1, want: 1.3, set: (s) => { s.spd *= 1.14; }, go: (F, f, s, z) => { if (f.z.w) return; const T = foe(F, f, s.reach * 1.6 + 0.3), k = 1 - 0.74 * f.z.heat; s.cd = (s.cd0 ??= s.cd) * k; if (T) return kaji.swing(F, f, s, to(f, T), 0.6 * F.pw, 0.18 * k); f.z.heat = Math.min(1, f.z.heat + 0.01); } },
    inseki: { k: [0.96, 0.55, -1.2], cd: 1.5, want: 4.6, wild: 1, solo: 1, go: (F, f, s, z) => { const T = foe(F, f, 9.5); if (!T) return; f.aim = to(f, T); F.say("lob", f.i); for (let k = 0; k < (z ? 2 : 1); k++) { const l = 0.7 * F.r(), a = F.r() * TAU, q = k * 1.5; meteor(F, f, ...hold(F, T.x + T.vx * l + Math.cos(a) * q, T.y + T.vy * l + Math.sin(a) * q), 1.55 * (s.size / 0.42), D(F, f, 1), 5 + 2 * s.war); } return 1; } },
    katana: { k: [2.2, 2.1, 0.5], cd: 0.34, want: 4, wild: 1, solo: 1, go: (F, f, s, z) => { const T = foe(F, f, 9.5), max = z ? 14 : 8; if (f.z.fly > 0) { if (!T) return; const n = f.z.k--, a = lead(F, f, T, 12); f.z.fly--; F.say("shot", f.i); kaji.blade(F, f, a + (n % 2 ? 1 : -1) * Math.min(0.5, far(T, f) * 0.06), D(F, f, 0.42 * (1 + 0.15 * s.ren)), { r: 0.2 * (s.size / 0.42) }); if (z && f.z.k > 0) { f.z.k--; f.z.fly--; kaji.blade(F, f, a, D(F, f, 0.42)); } if (f.z.fly > 0) { f.cd = 0.05; return; } return 1; } if (f.z.k < max) { f.z.k++; F.say("clang", f.i); } if (f.z.k >= max && T) f.z.fly = f.z.k; return 1; } },
    yoroi2: { k: [0.81, 0.69, -1.05], cd: 0.95, want: 2.8, solo: 1, go: (F, f, s, z) => { const T = foe(F, f, 9, 1), L = rocks(F, f, (m) => m.orb); if (!T || !L.length) return; const m = L.sort((a, b) => far(a, T) - far(b, T))[0]; m.dead = true; F.say("shot", f.i); boulder(F, f, m.x, m.y, Math.atan2(T.y + T.vy * 0.25 - m.y, T.x + T.vx * 0.25 - m.x), { d: D(F, f, 0.85), v: 12, r: 0.4 * (s.size / 0.42) }); f.aim = to(f, T); return 1; } },
  },
  tick: {
    haneiwa: (F, f, e, dt) => { if (!every(e, "ha", 2.6, dt) || have(F, f, "roll") > (f.s.E.haneiwa > 1 ? 5 : 2)) return; const T = foe(F, f, 11); if (T) for (const w of fan(f.s.E.haneiwa > 1 ? 2 : 1, 0.5)) boulder(F, f, f.x, f.y, to(f, T) + w + (F.r() - 0.5) * 0.4, { roll: 1, d: 10 * F.pw, v: 8, h: 0.9, bo: 5, life: 3.4, r: 0.36 }); },
    renda: (F, f, e, dt) => { if (!every(e, "re", 0.5, dt)) return; const T = foe(F, f, 6.5); if (T) for (let k = 0; k < (f.s.E.renda > 1 ? 4 : 2); k++) F.shoot(f, f.x, f.y, to(f, T) + (F.r() - 0.5) * 0.8, 1, { ev: 16, kid: 1, el: 1, bo: 1, r: 0.15, v: 8 + F.r() * 2, life: 0.8, d: 3.6 * F.pw }); },
    inseki: (F, f, e, dt) => { if (!every(e, "in", 2.8, dt)) return; const T = foe(F, f, 9); if (!T) return void (e.in = 0.3); for (let k = 0; k < (f.s.E.inseki > 1 ? 2 : 1); k++) meteor(F, f, ...hold(F, T.x + T.vx * 0.35 + (k ? 1.4 : 0), T.y + T.vy * 0.35), 1.4, 16 * F.pw, 6); },
    katana: (F, f, e, dt) => { if (!every(e, "kt", 2.1, dt)) return; const T = foe(F, f, 9); if (!T) return void (e.kt = 0.3); for (const w of fan(f.s.E.katana > 1 ? 8 : 4, 0.35)) kaji.blade(F, f, to(f, T) + w, 6.5 * F.pw); },
  },
  bot: { ult: 9, rush: (F, p, b, q) => { if (q.d < 9 && !F.men.some((m) => m.k === 2 && m.by === p.i && !m.orb && far(m, p) < 2) && q.r() < 0.35) { p.a = q.to; return 1; } return q.scare; } },
};
