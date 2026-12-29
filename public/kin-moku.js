// 百目。袖にも髪にも目のある女。床に「目」を置き、目と目、目と自分の間に光線を張る。自分が動けば光線も動く
// 目は men の k 3。z.q: 開眼の残り、z.la: 天眼光の向き
import { D, R, TAU, every, far, foe, hold, lead, seg, strike, to, turn } from "./kin-lib.js";
const OPEN = 0.45, REACH = 7.6;
// 開いている目を新しい順に
const eyes = (men, i) => men.filter((m) => m.k === 3 && m.by === i && !m.dead).sort((a, b) => b.id - a.id);
// いま張られている光線 [x0, y0, x1, y1]。絵も当たりも、この同じ線。自分から新しい目、その前の目へとつながる
const link = (a, b, out) => { if (Math.hypot(a.x - b.x, a.y - b.y) < REACH) out.push([a.x, a.y, b.x, b.y]); };
export const rays = (men, f, s) => { const L = eyes(men, f.i).filter((m) => m.t > OPEN && !m.orb && !m.fly), out = []; if (s.sty !== "tenme") L.forEach((m, k) => link(k ? L[k - 1] : f, m, out)); return out; };
// 曼荼羅の光の輪。極は星の形
export const halo2 = (men, f, s) => { const L = eyes(men, f.i).filter((m) => m.orb && m.t > OPEN), n = L.length, out = []; if (n > 2) for (let k = 0; k < n; k++) { link(L[k], L[(k + 1) % n], out); if (s.E.mandara > 1 && n > 4) link(L[k], L[(k + 2) % n], out); } return out; };
const place = (F, f, x, y, o = {}) => { const L = eyes(F.men, f.i).filter((m) => !m.orb && !m.fly); for (const m of L.slice(Math.max(0, f.s.eyes - 1))) { m.dead = true; moku.fall(F, m, f, 1); } [x, y] = hold(F, x, y, 0.35); F.say("eye", x, y, f.i); return F.put(f, 3, x, y, { hp: 24 * F.pw, life: 9, ...o }); };
const glare = (F, f, q, T, d, o = {}) => F.shoot(f, q.x, q.y, Math.atan2(T.y + T.vy * 0.3 * F.r() - q.y, T.x + T.vx * 0.3 * F.r() - q.x), 1, { ev: 18, kid: 1, bo: 0, nuke: 1, r: 0.17, v: 9.5, life: 1.1, d, ...o });
export const moku = {
  cls: { name: "百目", role: "目", bars: [5, 3, 2], text: "床の目と自分を光線でつなぐ", act: "開眼", note: "置いた目が一斉に撃つ", hp: 112, spd: 4.4, rest: 3.1, want: 4.1, ult: ["千の眼", "空いっぱいの目から光の雨"] },
  cards: { fuem: ["置ける目が増える", 3], ugo: ["目が敵ににじり寄る", 1], futo: ["光線が太い", 2], niram: ["光線で敵が遅くなる", 1], nikai: ["開眼で続けて撃つ", 2], utsum: ["目が勝手に撃つ", 2], haretsu: ["消える目が爆発", 2] },
  combo: {
    mandara: { need: ["fuem", "ugo"], name: "目の輪", text: "目がもう2つ増える" }, tenme: { need: ["futo", "haya"], name: "照射", text: "光線の当たる間隔が短い" }, jagan: { need: ["niram", "koori"], name: "金縛り", text: "光線に触れた敵が一瞬止まる" },
    senri: { need: ["nikai", "tame"], name: "千里眼", text: "開眼の弾が敵を追う" }, tobime: { need: ["utsum", "haretsu"], name: "飛び目", text: "目の爆発から弾が散る" },
  },
  evo: {
    mandara: ["曼荼羅", "光の輪がまわりを回る", "光の輪が星の形に", "目が自分を囲み、光線ごと回る"], tenme: ["天眼光", "極太の光線が出続ける", "光線が2倍の太さ", "攻撃が、焼き続ける極太の光線に"], jagan: ["邪眼", "巨大な目に見られた敵が固まる", "見える広さが2倍", "攻撃が、敵を石にする巨大な目に"],
    senri: ["千里眼・乱", "開眼のたび全方向へ光の弾", "開眼が2倍早くたまる", "開眼の連発。目が撃ち続ける"], tobime: ["飛び目の群れ", "目が羽ばたいて敵に群がる", "群れが2倍", "置く目が飛び立ち、敵を囲んで撃つ"],
  },
  set: (n, fast, dai) => ({ cd: 1.02 * fast, dmg: 3.5 * 1.18 ** dai, size: 0.13 * 1.28 ** dai * (1 + 0.5 * n("futo")), eyes: 3 + n("fuem") + (n("fuem") && n("ugo") ? 2 : 0), gap: 0.46 * fast ** 0.7 * (n("futo") && n("haya") ? 0.8 : 1), ugo: n("ugo"), futo: n("futo"), niram: n("niram"), nikai: n("nikai"), utsum: n("utsum"), haretsu: n("haretsu") }),
  init: () => ({ a: 0, q: 0, la: 0, on: 0 }),
  each(F, f, s, dt) {
    const z = f.z, own = s.sty === "mandara", hit = (L, d, key) => L.length && strike(F, f, (o) => L.some((l) => seg(o, ...l) < R * 0.7 + s.size), d, { key, gap: s.gap, k: 0.5, cold: s.niram ? 0.5 : 0, ice: s.jagan ? 0.18 : 0, men: 0.8 }); hit(rays(F.men, f, s), s.dmg, "ray"); if (s.E.mandara) hit(halo2(F.men, f, s), own ? D(F, f, 0.8) : 9 * F.pw, "md");
    if (z.q > 0 && (z.t -= dt) <= 0) { z.q--; z.t = 0.12; const E = [f, ...eyes(F.men, f.i)]; F.say("shot", f.i); for (const q of E) { const T = F.near(f.i, q.x, q.y); if (T) glare(F, f, q, T, s.sty === "senri" ? D(F, f, 0.42) : 7.5, { h: s.senri ? 1.6 : 0 }); } if (s.E.senri && z.q % 2 === 0) for (let k = 0; k < 8; k++) F.shoot(f, f.x, f.y, (k / 8) * TAU + z.q, 1, { ev: 18, kid: 1, bo: 0, r: 0.17, v: 7, life: 0.8, d: (s.sty === "senri" ? D(F, f, 0.3) : 5 * F.pw) }); }
    z.on = Math.max(0, z.on - dt); if (s.E.mandara) { const n = own ? Math.min(9, s.eyes) : s.E.mandara > 1 ? 6 : 4; if (eyes(F.men, f.i).filter((m) => m.orb).length < n && every(f.et, "md", 0.35, dt, 0)) F.put(f, 3, f.x, f.y, { orb: 1, hp: 30 * F.pw }); }
  },
  go(F, f, s, d = 1.75) { const T = F.near(f.i, f.x, f.y); if (!T || far(T, f) > 9.5) return; const z = f.z; z.a += 2.25; const l = 0.4 * F.r(), a = to(f, T) + z.a; f.aim = to(f, T); place(F, f, T.x + T.vx * l + Math.cos(a) * d, T.y + T.vy * l + Math.sin(a) * d); F.say("lob", f.i); return 1; },
  man(F, m, f, s, dt) {
    const T = F.near(f.i, m.x, m.y); if (m.orb) { const L = eyes(F.men, f.i).filter((o) => o.orb), k = L.indexOf(m), a = F.t * 1.7 + (k / L.length) * TAU, q = s.sty === "mandara" ? 2.5 : 2, e = Math.min(1, dt * 10); m.x += (f.x + Math.cos(a) * q - m.x) * e; m.y += (f.y + Math.sin(a) * q - m.y) * e; m.life = 99; }
    else if (m.fly && T) { const L = eyes(F.men, f.i).filter((o) => o.fly), a = F.t * 1.3 + (L.indexOf(m) / L.length) * TAU, q = 2.3, e = Math.min(1, dt * 3.2); m.x += (T.x + Math.cos(a) * q - m.x) * e; m.y += (T.y + Math.sin(a) * q - m.y) * e; if (m.cd <= 0) { m.cd = 0.85 * s.fast; glare(F, f, m, T, s.sty === "tobime" ? D(F, f, 0.36) : 5 * F.pw, { nuke: 0, v: 7, life: 0.7 }); } if (m.life < 0.25 && far(m, T) > 0.4) { m.x += Math.cos(to(m, T)) * 9 * dt; m.y += Math.sin(to(m, T)) * 9 * dt; } }
    else if (s.ugo && T && m.t > OPEN && far(T, m) > 0.8) { const a = to(m, T); m.x += Math.cos(a) * 0.95 * dt; m.y += Math.sin(a) * 0.95 * dt; } if (s.utsum && !m.fly && T && m.t > OPEN && m.cd <= 0 && far(T, m) < 8) { m.cd = 1.7 / (0.6 + 0.4 * s.utsum); glare(F, f, m, T, (4 + 2 * s.utsum) * F.pw ** 0.5, { nuke: 0, v: 7.5 }); }
  },
  fall(F, m, f) { const s = f.s; if (m.fly || (s.haretsu && !m.orb)) { F.blast(m.x, m.y, 1.05 + 0.12 * s.haretsu, s.sty === "tobime" ? D(F, f, 0.7) : (7 + 4 * s.haretsu) * F.pw ** 0.6, f, 4); if (s.tobime && !m.fly) for (let k = 0; k < 5; k++) F.shoot(f, m.x, m.y, (k / 5) * TAU, 1, { ev: 18, kid: 1, bo: 0, r: 0.15, v: 6.5, life: 0.5, d: 4 * F.pw }); } },
  rush(F, f, s) { f.z.q = 3 + 2 * s.nikai; f.z.t = 0; f.inv = Math.max(f.inv, 0.2); F.say("glint", f.i); for (const m of eyes(F.men, f.i)) m.life = Math.max(m.life, 1.2); },
  burst(F, f) { f.ult = 26; f.uw = 0; },
  spill(F, f, s, dt) { f.uw -= dt; while (f.ult > 0 && f.uw <= 0) { f.ult--; f.uw += 0.09; const L = F.foes(f.i); if (!L.length) return void (f.ult = 0); const T = L[f.ult % L.length], a = F.r() * TAU, q = f.ult % 3 ? 0.7 + F.r() * 1.7 : F.r() * 0.4, [x, y] = hold(F, T.x + T.vx * 0.3 + Math.cos(a) * q, T.y + T.vy * 0.3 + Math.sin(a) * q); F.say("aim", x, y, 0.85, f.i, 0.42); F.late.push({ t: 0.42, x, y, r: 0.85, d: 5.4 * F.tough, by: f.i, look: "ray", kind: 8, v: 1 }); } },
  // 極太の光線: 敵の方へゆっくり向きを変えながら焼き続ける
  laser(F, f, s, dt, d, w, turnv) { const z = f.z, T = foe(F, f, 9); if (!T || f.ice > 0 || f.dash > 0) return void (z.on = 0); const a = to(f, T); if (!z.on) z.la = a + 0.7 * (F.r() < 0.5 ? -1 : 1); const v = turnv * dt; z.la += Math.max(-v, Math.min(v, turn(a - z.la))); z.on = 0.12; f.aim = z.la; const x = f.x + Math.cos(z.la) * REACH, y = f.y + Math.sin(z.la) * REACH; z.w = w; strike(F, f, (o) => seg(o, f.x, f.y, x, y) < R * 0.7 + w, d, { key: "la", gap: 0.13 * s.fast ** 0.8, k: 0.12, cold: s.niram ? 0.3 : 0, men: 1 }); },
  gaze(F, f, a, q, w, d, ice) { F.say("gaze", f.i, a, q, w); F.things.push({ k: "gaze", by: f.i, a, q, w, d, ice, t: 0 }); },
  thing(F, g, f) { if (g.t < 0.42) return; if (f.alive) strike(F, f, (o) => far(o, f) < g.q && Math.abs(turn(to(f, o) - g.a)) < g.w, g.d, { key: "gz", gap: 0.2, ice: g.ice, k: 1 }); return 1; },
  style: {
    mandara: { k: [4.05, 4.47, -0.3], want: 2.4, wild: 1, set: (s) => { s.spd *= 1.12; } },
    tenme: { k: [3.72, 3.37, 0.26], want: 4.4, wild: 1, solo: 1, each: (F, f, s, e, dt) => moku.laser(F, f, s, dt, D(F, f, 0.17), (s.E.tenme > 1 ? 0.62 : 0.3) * (s.size / 0.13) ** 0.5, 1.5) },
    jagan: { k: [4.09, 3.92, -0.08], cd: 1.7, want: 3.4, wild: 1, solo: 1, go: (F, f, s, z) => { const q = z ? 8 : 5.8, T = foe(F, f, q); if (!T) return; f.aim = Math.atan2(T.y + T.vy * 0.3 - f.y, T.x + T.vx * 0.3 - f.x); moku.gaze(F, f, f.aim, q, z ? 0.85 : 0.5, D(F, f, 1.5), 0.55); return 1; } },
    senri: { k: [0.48, 0.46, -0.9], cd: 0.8, want: 4.4, wild: 1, dash: 1, set: (s) => { s.ch++; s.rest *= 0.5; }, go: (F, f, s) => moku.go(F, f, s) },
    tobime: { k: [2.33, 0.72, -1.2], cd: 0.85, want: 4.8, wild: 1, solo: 1, go: (F, f, s, z) => { const T = foe(F, f, 9.5), L = eyes(F.men, f.i); if (!T || L.length >= s.eyes * (z ? 2 : 1)) return; f.aim = to(f, T); F.say("lob", f.i); for (let k = 0; k < (z ? 2 : 1); k++) F.put(f, 3, f.x, f.y, { fly: 1, life: 5, hp: 24 * F.pw, cd: 0.6 }); return 1; } },
  },
  tick: {
    tenme: (F, f, e, dt) => { if ((e.tn = (e.tn ?? 1) - dt) > 0) return; if (e.tn < -1.2) { e.tn = 2.2; f.z.on = 0; return; } moku.laser(F, f, f.s, dt, 3.2 * F.pw, f.s.E.tenme > 1 ? 0.55 : 0.26, 1.4); },
    jagan: (F, f, e, dt) => { if (!every(e, "jg", 3.2, dt)) return; const q = f.s.E.jagan > 1 ? 8 : 5.4, T = foe(F, f, q); if (!T) return void (e.jg = 0.3); moku.gaze(F, f, to(f, T), q, f.s.E.jagan > 1 ? 0.8 : 0.45, 14 * F.pw, 0.5); },
    tobime: (F, f, e, dt) => { if (every(e, "tb", 1.9, dt) && F.men.filter((m) => m.fly && m.by === f.i).length < (f.s.E.tobime > 1 ? 6 : 3) && F.near(f.i, f.x, f.y)) F.put(f, 3, f.x, f.y, { fly: 1, life: 5, hp: 20 * F.pw, cd: 0.6 }); },
  },
  bot: { ult: 9, rush: (F, p, b, q) => { const n = eyes(F.men, p.i).length; return q.T.dash <= 0 && n >= Math.min(3, q.s.eyes) && q.r() < 0.3; } },
};
