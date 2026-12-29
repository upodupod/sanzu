// 鵺(ぬえ)。猿・虎・蛇の合成獣。姿で攻撃が変わる。ボタンで次の姿へ
// z.m: いまの姿 0:猿 1:虎 2:蛇。影(k 4)と獣(k 5)は men で、m.fm が姿
import { D, R, TAU, every, fan, far, foe, lead, strike, to, turn } from "./kin-lib.js";
const SPAN = [1.5, 4.6, 8];
export const nue = {
  cls: { name: "鵺", role: "三つの姿", bars: [3, 4, 4], text: "猿の連打、虎の突進、蛇の毒", act: "変化", note: "猿、虎、蛇の順に化ける", hp: 122, spd: 4.7, rest: 1.7, want: 3, ult: ["百鬼の遠吠え", "三匹の獣が同時に暴れる"] },
  cards: { saru: ["猿の連打が速い", 2], tora: ["虎が続けて飛ぶ", 2], hebid: ["蛇の毒が濃い", 2], kumo2: ["変化で雷が落ちる", 2], hoe: ["変化の声で敵がすくむ", 1], takab: ["変化のあと強くなる", 2], kageb: ["前の姿が影で残る", 1] },
  combo: {
    hihi: { need: ["saru", "dai"], name: "大猿", text: "猿の拳が遠くまで届く" }, moko: { need: ["tora", "tame"], name: "人食い虎", text: "虎が噛むたび回復" }, orochi: { need: ["hebid", "doku"], name: "毒蛇", text: "蛇の毒液が2つ増える" },
    raiju: { need: ["kumo2", "hoe"], name: "黒雲", text: "変化の雷が増える" }, sanmi: { need: ["takab", "kageb"], name: "影の獣", text: "影が2倍長く残る" },
  },
  evo: {
    hihi: ["狒々", "巨大な拳が降り注ぐ", "拳が2倍", "猿のまま、巨大な拳を連打"], moko: ["猛虎", "虎の影が何度も飛びかかる", "虎が2匹", "虎のまま飛びかかり続ける"], orochi: ["蛇の海", "地を這う蛇が敵を追う", "蛇が2倍", "攻撃が、敵を追う毒蛇の群れに"],
    raiju: ["雷獣", "敵から敵へ雷が走る", "雷が2倍よく跳ねる", "攻撃が、敵へ跳ね回る雷に"], sanmi: ["三位一体", "影の獣が時々現れて暴れる", "影が2匹", "三つの姿が同時に戦う"],
  },
  set: (n, fast, dai) => ({ cd: 1, dmg: 18 * 1.18 ** dai, size: 0.22 * 1.28 ** dai, reach: 1.45 * 1.15 ** dai, saru: n("saru"), tora: n("tora"), hebid: n("hebid"), kumo2: n("kumo2"), hoe: n("hoe"), takab: n("takab"), kageb: n("kageb"), v: 8.4 }),
  init: () => ({ m: 0, u: 0, j: 0, re: 0 }),
  // その姿の攻撃を1回。q: 出どころ(自分か、影か、獣)、d: 1発の強さ。次までの秒を返す。打たなければ 0
  act(F, f, s, m, q, d, z = q, kind = 0) {
    const T = F.near(f.i, q.x, q.y); if (!T || T.dash > 0) return 0; const l = far(T, q), a = Math.atan2(T.y - q.y, T.x - q.x), me = q === f; if (me) f.aim = a; else q.f = a;
    if (m === 0) { const r = s.reach * (s.hihi ? 1.45 : 1) * (me ? 1 : 1.15); if (l > r + R * 0.6 || (l > 1.1 && !F.see(q, T))) return 0; F.say("claw", q.x, q.y, a, f.i, r, me ? f.i : -1); strike(F, f, (o) => far(o, q) < r + R * 0.6 && (far(o, q) < 0.7 || Math.abs(turn(Math.atan2(o.y - q.y, o.x - q.x) - a)) < 1), d * 0.47, { key: "c" + (me ? "" : q.id), gap: 0.05, k: 0.6, push: 1.5, kind, from: q }); return 0.37 * 0.8 ** s.saru; }
    if (m === 1) { const r = 4.3; if (l > r || !F.see(q, T)) return 0; const v = 9 * Math.min(l + 0.7, 4.4); if (me) { f.kx = Math.cos(a) * v; f.ky = Math.sin(a) * v; } else { q.vx = Math.cos(a) * v; q.vy = Math.sin(a) * v; } z.j = 0.3; z.d = d * 1.35; F.say("leap", q.x, q.y, a, f.i); if (z.re === undefined || z.re <= 0) { z.re = s.tora; return z.re ? 0.36 : 1.32; } z.re--; return z.re > 0 ? 0.36 : 1.32; }
    if (l > 8) return 0; const n = 2 + (s.orochi ? 2 : 0); F.say("shot", f.i); for (const w of fan(n, 0.2)) F.shoot(f, q.x, q.y, lead(F, me ? f : { ...q, aim: 0 }, T, 8.4) + w, 1, { ev: 22, kid: 1, bo: 0, r: s.size, v: 8.4, life: 1.1, d: d * 0.4, on: "nue", po: 1.6 + 1.1 * s.hebid, ult: kind === 8 }); return 0.86;
  },
  hit(F, b, f, o) { if (o.inv > 0) return; o.po = Math.min(12, o.po + (b.po || 1)); o.pby = f.i; },
  // 飛びかかっている間の当たり
  pounce(F, f, s, q, z, dt, kind = 0) { if (!(z.j > 0)) return; z.j -= dt; if (strike(F, f, (o) => far(o, q) < R * 2 + 0.3, z.d, { key: "p" + (q === f ? "" : q.id), gap: 0.3, push: 6, kind, from: q }) && s.moko && q === f) f.hp = Math.min(f.max, f.hp + f.max * 0.025); },
  each(F, f, s, dt) { const z = f.z; z.u = Math.max(0, z.u - dt); nue.pounce(F, f, s, f, z, dt); if (s.sty === "sanmi") { const n = s.E.sanmi > 1 ? 3 : 2, L = F.men.filter((m) => m.k === 4 && m.by === f.i && !m.dead); if (L.length < n) nue.shade(F, f, (z.m + 1 + L.length) % 3, 99); } },
  shade(F, f, fm, life, o = {}) { const a = F.r() * TAU, [x, y] = F.open(f.x + Math.cos(a) * 0.9, f.y + Math.sin(a) * 0.9); return F.put(f, 4, x, y, { fm, life, hp: 40 * F.pw, cd: 0.25, re: 0, ...o }); },
  go(F, f, s) { const z = f.z, c = nue.act(F, f, s, z.m, f, s.dmg * (z.u > 0 ? 1.18 + 0.27 * s.takab : 1), z); if (!c) return; f.n++; s.cd = c * s.fast; return 1; },
  man(F, m, f, s, dt) {
    const T = F.near(f.i, m.x, m.y), big = m.k === 5, own = s.sty === "sanmi"; if (m.vx || m.vy) { m.x += m.vx * dt; m.y += m.vy * dt; const e = Math.max(0, 1 - dt * 9); m.vx *= e; m.vy *= e; if (Math.hypot(m.vx, m.vy) < 0.5) m.vx = m.vy = 0; } nue.pounce(F, f, s, m, m, dt, big ? 8 : 0);
    if (T && !(m.j > 0)) { const d = far(T, m), w = [1, 2.6, 4.4][m.fm], a = to(m, T), home = !big && own && far(m, f) > 3.6, v = big ? 5.4 : 4.8, k = d > w ? 1 : d < w - 0.6 ? -0.7 : 0; const g = home ? to(m, f) : a; m.x += Math.cos(g) * v * (home ? 1.3 : k) * dt; m.y += Math.sin(g) * v * (home ? 1.3 : k) * dt; m.f = a; } m.x = Math.max(0.4, Math.min(F.W - 0.4, m.x)); m.y = Math.max(0.4, Math.min(F.H - 0.4, m.y));
    if (own && !big && m.fm === f.z.m) m.fm = (f.z.m + 1 + (m.id % 2)) % 3; if (m.cd > 0) return; const d = big ? 3.9 * F.tough : own ? D(F, f, 0.55) : m.aid ? m.aid : s.dmg * 0.5; m.cd = (nue.act(F, f, s, m.fm, m, d, m, big ? 8 : 0) || 0.06) * (big ? 0.85 : s.fast);
  },
  fall() {},
  rush(F, f, s) {
    const z = f.z, old = z.m, fix = { hihi: 0, moko: 1, orochi: 2 }[s.sty]; z.m = fix ?? (z.m + 1) % 3; z.u = 2.2; z.re = 0; f.inv = Math.max(f.inv, 0.18); f.cd = Math.min(f.cd, 0.1); F.say("form", f.i, z.m); F.blast(f.x, f.y, 1.35, 13, f, 8, 2, "gale");
    if (fix !== undefined) { const a = f.a ?? f.f; f.kx = Math.cos(a) * 22; f.ky = Math.sin(a) * 22; z.j = 0.3; z.d = 16 * F.pw; }
    if (s.kumo2) { const L = F.foes(f.i).sort((a, b) => far(a, f) - far(b, f)); for (let k = 0; k < s.kumo2 + (s.raiju ? 1 : 0) && L.length; k++) { const T = L[k % L.length], w = k ? 0.8 : 0, a = F.r() * TAU, x = T.x + T.vx * 0.25 + Math.cos(a) * w, y = T.y + T.vy * 0.25 + Math.sin(a) * w; F.say("aim", x, y, 0.95, f.i, 0.36 + k * 0.1); F.late.push({ t: 0.36 + k * 0.1, x, y, r: 0.95, d: (8 + 4 * s.kumo2) * F.pw ** 0.5, by: f.i, look: "bolt", v: 3 }); } }
    if (s.hoe) for (const o of F.foes(f.i)) if (o.dash <= 0 && o.inv <= 0 && far(o, f) < 3.4) o.ice = Math.max(o.ice, 0.32); if (s.kageb && s.sty !== "sanmi") nue.shade(F, f, old, s.sanmi ? 4.4 : 2.2);
  },
  burst(F, f, T, a) { for (let k = 0; k < 3; k++) { const w = a + (k - 1) * 0.9, [x, y] = F.open(f.x + Math.cos(w) * 1.1, f.y + Math.sin(w) * 1.1); F.put(f, 5, x, y, { fm: k, life: 5, hp: 90 * F.pw, big: 1, cd: 0.2, re: 0 }); } F.say("howl", f.x, f.y, f.i); },
  arc(F, f, d, q, jumps) { let from = f, last = -1, n = 0; for (; n < jumps; n++) { const L = F.prey(f.i).filter((o) => o.dash <= 0 && (o.k ? o.id + 9 : o.i) !== last && far(o, from) < (n ? 3.6 : q)).sort((a, b) => far(a, from) - far(b, from)), T = L[0] || (n && n < 3 ? (F.foes(f.i).find((o) => o.i === last && o.alive) || null) : null); if (!T) break; F.say("arc", from.x, from.y, T.x, f.i, T.y); last = T.k ? T.id + 9 : T.i; F.touch(T, d * (n ? 0.62 : 1), f, 0, 0.5, 2); from = { x: T.x, y: T.y }; } return n; },
  style: {
    hihi: { k: [0.73, 1.9, 0.91], abs: 0.13, want: 2, solo: 1, set: (s) => { s.spd *= 1.1; }, each: (F, f) => { f.z.m = 0; }, go: (F, f, s, z) => { const T = foe(F, f, 3.7); if (!T) return; const a = (f.aim = to(f, T)), w = (F.r() - 0.5) * 1.1; if (F.r() < 0.5) F.say("shot", f.i); F.shoot(f, f.x - Math.sin(a) * w, f.y + Math.cos(a) * w, a - w * 0.18, 1, { ev: 23, kid: 1, kind: 1, hm: 0, bo: 0, mute: 1, r: (z ? 0.52 : 0.36) * (s.size / 0.22) ** 0.5, v: 11, life: 0.34, d: D(F, f, 0.27 * (1 + 0.15 * s.saru)) }); return 1; } },
    moko: { k: [0.3, 1.69, 1.2], abs: 0.92, want: 2.6, solo: 1, set: (s) => { s.ch++; }, each: (F, f) => { f.z.m = 1; }, go: (F, f, s, z, e) => { const T = foe(F, f, 4.8); if (!T || T.dash > 0) return; const a = (f.aim = Math.atan2(T.y + T.vy * 0.12 - f.y, T.x + T.vx * 0.12 - f.x)), v = 9 * Math.min(4.8, far(T, f) + 0.9); f.kx = Math.cos(a) * v; f.ky = Math.sin(a) * v; f.z.j = 0.3; f.z.d = D(F, f, 1.05); F.say("leap", f.x, f.y, a, f.i); return { cd: (e.t = (e.t || 0) + 1) % (2 + s.tora) ? 0.5 : 1.5 }; } },
    orochi: { k: [0.36, 0.37, -0.55], cd: 1, abs: 0.95, want: 4.8, wild: 1, solo: 1, each: (F, f) => { f.z.m = 2; }, go: (F, f, s, z) => { const T = foe(F, f, 10); if (!T) return; f.aim = to(f, T); F.say("shot", f.i); for (const w of fan((2 + s.hebid) * (z ? 2 : 1), 0.55)) F.shoot(f, f.x, f.y, f.aim + w, 1, { ev: 24, kid: 1, bo: 3, r: 0.24 * (s.size / 0.22) ** 0.6, v: 5.2, h: 3, u0: 0.15, life: 3.2, d: D(F, f, 0.3), on: "nue", po: 2.4 }); return 1; } },
    raiju: { k: [0.48, 0.54, -0.27], abs: 0.88, want: 3.6, wild: 1, solo: 1, go: (F, f, s, z) => { const n = nue.arc(F, f, D(F, f, 0.62), 5.6, z ? 8 : 4); if (!n) return; F.say("zap", f.i); return 1; } },
    sanmi: { k: [0.62, 1.03, -0.31], cd: 1, want: 2.6, solo: 1, go: (F, f, s) => { const c = nue.act(F, f, s, f.z.m, f, D(F, f, 0.75), f.z); return c && { cd: c * s.fast }; } },
  },
  tick: {
    hihi: (F, f, e, dt) => { if (!every(e, "hi", 2, dt)) return; const T = foe(F, f, 7); if (!T) return void (e.hi = 0.3); for (let k = 0; k < (f.s.E.hihi > 1 ? 8 : 4); k++) { const x = T.x + T.vx * 0.3 + (F.r() - 0.5) * 2, y = T.y + T.vy * 0.3 + (F.r() - 0.5) * 2; F.late.push({ t: 0.3 + k * 0.09, x, y, r: 0.85, d: 7.5 * F.pw, by: f.i, look: "paw", v: 4 }); } },
    moko: (F, f, e, dt) => { if (every(e, "mo", 3.4, dt) && F.near(f.i, f.x, f.y)) for (let k = 0; k < (f.s.E.moko > 1 ? 2 : 1); k++) nue.shade(F, f, 1, 2.3, { aid: 8 * F.pw, cd: 0.1 + 0.3 * k }); },
    orochi: (F, f, e, dt) => { if (!every(e, "or", 2.3, dt)) return; const T = foe(F, f, 9.5); if (!T) return void (e.or = 0.3); for (const w of fan(f.s.E.orochi > 1 ? 6 : 3, 0.7)) F.shoot(f, f.x, f.y, to(f, T) + w, 1, { ev: 24, kid: 1, bo: 3, r: 0.24, v: 5, h: 2.8, u0: 0.15, life: 3, d: 6 * F.pw, on: "nue", po: 2 }); },
    raiju: (F, f, e, dt) => { if (every(e, "ra", 1.7, dt) && !nue.arc(F, f, 10 * F.pw, 5.6, f.s.E.raiju > 1 ? 7 : 3)) e.ra = 0.2; },
    sanmi: (F, f, e, dt) => { if (f.s.sty !== "sanmi" && every(e, "sa", 3.8, dt) && F.near(f.i, f.x, f.y)) for (let k = 0; k < (f.s.E.sanmi > 1 ? 2 : 1); k++) nue.shade(F, f, Math.floor(F.r() * 3), 2.6, { aid: 9 * F.pw }); },
  },
  // 姿ごとの間合い
  bot: { ult: 8, want: (p, s) => (s.sty && s.sty !== "sanmi" ? s.want : [1.1, 2.4, 4.4][p.z.m]), rush: (F, p, b, q) => { const m = p.z.m; if (["hihi", "moko", "orochi"].includes(q.s.sty)) return q.d < 4.2 && q.T.dash <= 0 && q.r() < 0.2 && ((p.a = q.to), 1); return q.d < 1.8 ? m !== 0 && q.r() < 0.3 : q.d < 4.4 ? m !== 1 && q.r() < 0.22 : m !== 2 && q.r() < 0.18; } },
};
