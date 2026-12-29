// 清姫。大蛇に化けた姫。長い尾を引いて走り、触れた敵に傷。ぐるっと囲むと締め上げる
// z.L: 尾の点(新しいものほど前)、z.g: 尾の伸び具合(締付のあと縮み、また伸びる)、z.eat: 丸呑みにした相手
import { D, R, TAU, every, far, firm, foe, hold, seg, strike, to, within } from "./kin-lib.js";
const STEP = 0.24;
// 尾のいちばん近い所までの距離
const near = (L, o, from = 1) => { let b = 9; for (let k = from; k < L.length; k++) { const d = Math.hypot(L[k][0] - o.x, L[k][1] - o.y); if (d < b) b = d; } return b; };
// 頭が自分の尾に追いついていたら、囲んだ形を返す
const loop = (f) => { const L = f.z.L; for (let k = L.length - 1; k >= 8; k--) if (Math.hypot(L[k][0] - f.x, L[k][1] - f.y) < 0.95) return [[f.x, f.y], ...L.slice(0, k + 1)]; return null; };
const bell = (F, f, x, y, d, z) => { const r = z ? 2.2 : 1.4; F.say("hang", x, y, r, f.i, 0.55); F.late.push({ t: 0.55, x, y, r, d, by: f.i, look: "bell", v: 2, ice: 0.5 }); };
const swallow = (F, f, T, d) => { f.z.eat = { i: T.i, t: 0, d, n: 0 }; F.say("eat", f.i, T.i); };
const shell = (F, f, d) => { const L = f.z.L; for (const k of [L.length >> 1, L.length - 1]) if (L[k]) F.late.push({ t: 0.12 + (k ? 0.1 : 0), x: L[k][0], y: L[k][1], r: 1.35, d, by: f.i, look: "blast", v: 7 }); };
export const hebi = {
  cls: { name: "清姫", role: "尾", bars: [2, 4, 5], text: "長い尾で敵を囲んで締める", act: "締付", note: "尾をちぢめて敵をたぐり寄せる", hp: 132, spd: 5.1, rest: 2.6, want: 1.25, ult: ["八岐大蛇", "八つの首が地面から噛みつく"] },
  cards: { naga: ["尾が長い", 3], hio: ["尾が燃える", 2], shime: ["締めつけが強い", 2], haji: ["尾が弾をはじく", 1], toge: ["尾の棘が痛い", 2], sui: ["締めて命を吸う", 1], nuke2: ["締付でぬけ殻が爆発", 2] },
  combo: {
    hiwa: { need: ["hio", "naga"], name: "火の帯", text: "尾の通った道が燃える" }, kane: { need: ["shime", "haji"], name: "釣鐘", text: "囲んだ敵に鐘が落ちる" }, mata: { need: ["toge", "haya"], name: "二又の尾", text: "尾から蛇の首が噛みつく" },
    nomi: { need: ["sui", "chi"], name: "生き血", text: "締めるほど回復" }, shiro: { need: ["nuke2", "tame"], name: "脱皮", text: "ぬけ殻の爆発が増える" },
  },
  evo: {
    hiwa: ["炎の輪", "囲んだ中がまるごと爆発", "炎が2倍長く残る", "尾の代わりに、通った道が炎の壁に"], kane: ["道成寺", "敵の頭に鐘が落ち続ける", "鐘が巨大化", "攻撃が、空から落ちる釣鐘に"], mata: ["八つ首", "尾から蛇の首が噛みつき続ける", "首が2本ずつ伸びる", "尾のあちこちから蛇の首が伸びる"],
    nomi: ["丸呑み", "近くの敵を丸呑みに", "呑んだ敵の傷が2倍", "敵を丸呑みにして、尾の先から吐く"], shiro: ["白蛇", "締付で一直線に突っこむ", "締付が2倍早くたまる", "締付の連発。ぬけ殻も次々に爆発"],
  },
  set: (n, fast, dai) => ({ cd: 0.9 * fast, dmg: 21 * 1.2 ** dai * (1 + 0.28 * n("toge")), size: 0.2 * 1.3 ** dai, gap: 0.36 * fast, tail: 5.2 + 1.5 * n("naga"), hio: n("hio"), shime: n("shime"), haji: n("haji"), toge: n("toge"), sui: n("sui"), nuke2: n("nuke2") }),
  init: () => ({ L: [], g: 0.4, c: 0 }),
  each(F, f, s, dt) {
    const z = f.z, L = z.L; if (L.length && Math.hypot(L[0][0] - f.x, L[0][1] - f.y) > 1.4) L.length = 0; if (!L.length || Math.hypot(L[0][0] - f.x, L[0][1] - f.y) >= STEP) L.unshift([f.x, f.y]);
    z.g = Math.min(1, z.g + dt * 0.75); L.length = Math.min(L.length, Math.max(2, Math.round((s.tail * z.g) / STEP))); z.c -= dt; if (L.length < 4) return;
    const own = s.sty === "hiwa"; if (!own) { strike(F, f, (o) => near(L, o) < R * 0.75 + s.size, s.dmg, { key: "tail", gap: s.gap, k: 0.6, el: s.hio ? 1 : 0, men: 0.8 }); if (s.haji) for (const b of F.b) if (!b.dead && !firm(b) && !F.mate(b.by, f.i) && near(L, b) < 0.34) { b.dead = true; F.say("pop", b.x, b.y, b.by); } }
    if (s.hio && f.dash <= 0 && Math.hypot(f.vx, f.vy) > 1 && every(f.et, "fi", own ? 0.13 : s.hiwa ? 0.24 : 0.5, dt, 0) && L[3]) { const [x, y] = L[3], big = s.E.hiwa > 1; own ? F.fire(x, y, 0.56 * (s.size / 0.2) ** 0.5, (1.5 + 0.18 * s.tail) * (big ? 1.7 : 1), f, D(F, f, 0.62)) : F.fire(x, y, 0.42 + 0.06 * s.hio, s.hiwa ? 1.9 : 1.1, f, (2.5 + 1.5 * s.hio) * F.pw); }
    // 囲めたら締め上げる
    if (z.c <= 0) { const P = loop(f), J = P && F.foes(f.i).filter((o) => o.dash <= 0 && within(o, P)); if (J?.length) { z.c = 1.25 * s.fast ** 0.5; for (const o of J) hebi.squeeze(F, f, s, o, own ? D(F, f, 1.5) : s.dmg * 2.3); if (s.E.hiwa) { const q = Math.min(3, P.length * 0.075); F.blast(J[0].x, J[0].y, q, own ? D(F, f, 1.4) : 14 * F.pw, f, 2, 0, "lava"); } } }
    if (z.eat) hebi.gulp(F, f, s, dt);
  },
  squeeze(F, f, s, o, d) { const z = f.z; F.say("bind", o.i, f.i); if (o.inv <= 0) o.ice = Math.max(o.ice, 0.32 + 0.16 * s.shime); F.touch(o, d * (1 + 0.32 * s.shime), f, 0, 1, s.hio ? 1 : 0); if (s.sui) f.hp = Math.min(f.max, f.hp + f.max * (s.nomi ? 0.075 : 0.045)); if (s.kane && !(z.k > F.t)) { z.k = F.t + 0.9; bell(F, f, o.x, o.y, (s.sty === "kane" ? D(F, f, 0.8) : 15 * F.pw), s.E.kane > 1); } },
  // 丸呑み: 相手は尾の中を先まで運ばれ、吐き出される
  gulp(F, f, s, dt) {
    const e = f.z.eat, o = F.p[e.i], L = f.z.L; e.t += dt; if (!o.alive || e.t >= 1.05 || L.length < 4) { f.z.eat = null; if (o.alive) { [o.x, o.y] = F.open(o.x, o.y); o.ice = 0; const [x, y] = L.at(-1) || [f.x, f.y]; F.push(o, { x: f.x, y: f.y }, 99, 12); F.say("smoke", x, y, 1, f.i); } return; }
    const [x, y] = L[Math.min(L.length - 1, Math.floor((e.t / 1.05) * L.length))]; o.x += (x - o.x) * Math.min(1, dt * 20); o.y += (y - o.y) * Math.min(1, dt * 20); o.ice = Math.max(o.ice, 0.12); o.gt = 0.3; if (e.t > e.n * 0.25) { e.n++; if (o.inv <= 0) { F.touch(o, e.d, f, 0, 0.4); f.hp = Math.min(f.max, f.hp + e.d * 0.35); } }
  },
  go: () => 0,
  rush(F, f, s) {
    const L = f.z.L, a = f.a ?? f.f, P = [[f.x, f.y], ...L], J = F.foes(f.i).filter((o) => o.dash <= 0 && (near(L, o, 0) < 1.45 || far(o, f) < 1.5 || within(o, P))); F.say("squeeze", f.i); f.inv = Math.max(f.inv, 0.25); f.z.g = 0.25;
    for (const o of J) { F.push(o, f, 99, -9 * Math.max(0.2, far(o, f) - 1)); hebi.squeeze(F, f, s, o, 17); } for (const m of [...F.men]) if (!F.mate(m.by, f.i) && !m.dead && (near(L, m, 0) < 1.3 || far(m, f) < 1.4)) F.break(m, 30, f.i); for (const b of F.b) if (!b.dead && !firm(b) && !F.mate(b.by, f.i) && (near(L, b, 0) < 0.9 || far(b, f) < 1.5)) { b.dead = true; F.say("pop", b.x, b.y, b.by); }
    if (s.nuke2) shell(F, f, s.sty === "shiro" ? D(F, f, 1.15) : (9 + 6 * s.nuke2) * (s.shiro ? 1.35 : 1)); if (s.E.shiro) { f.kx = Math.cos(a) * 26; f.ky = Math.sin(a) * 26; f.inv = Math.max(f.inv, 0.32); f.z.dive = F.t + 0.3; }
  },
  burst(F, f) { f.ult = 12; f.uw = 0; },
  spill(F, f, s, dt) { f.uw -= dt; while (f.ult > 0 && f.uw <= 0) { f.ult--; f.uw += 0.11; const L = F.foes(f.i); if (!L.length) return void (f.ult = 0); const T = L[f.ult % L.length], a = F.r() * TAU, q = f.ult % 3 ? 0.5 + F.r() * 1.1 : 0, [x, y] = hold(F, T.x + T.vx * 0.35 + Math.cos(a) * q, T.y + T.vy * 0.35 + Math.sin(a) * q); F.say("aim", x, y, 1.15, f.i, 0.5); F.late.push({ t: 0.5, x, y, r: 1.15, d: 9.5 * F.tough, by: f.i, look: "maw", kind: 8, v: 4 }); } },
  style: {
    hiwa: { k: [5.72, 6.53, -0.02], want: 2, set: (s) => { s.spd *= 1.1; s.hio ||= 1; } },
    kane: { k: [0.79, 0.85, 0.59], cd: 1.75, want: 3, wild: 1, solo: 1, go: (F, f, s, z) => { const T = foe(F, f, 7.5); if (!T) return; const l = 0.55 * F.r(); f.aim = to(f, T); F.say("lob", f.i); bell(F, f, ...hold(F, T.x + T.vx * l, T.y + T.vy * l), D(F, f, 1.9), z); return 1; } },
    mata: { k: [0.46, 0.97, 0.8], cd: 0.62, want: 2.4, wild: 1, solo: 1, go: (F, f, s, z) => hebi.fang(F, f, D(F, f, 0.72), z ? 2 : 1) },
    nomi: { k: [0.24, 0.47, 1.16], abs: 2.7, want: 0.9, solo: 1, set: (s) => { s.spd *= 1.08; }, go: (F, f, s, z) => { const T = foe(F, f, 1.6, 1); if (!T || T.k || T.dash > 0 || T.inv > 0 || f.z.eat || f.z.L.length < 6) return; swallow(F, f, T, D(F, f, z ? 1.3 : 0.72)); return 1; } },
    shiro: { k: [0.12, 0.18, -0.03], want: 2, dash: 1, set: (s) => { s.ch++; s.rest *= 0.55; } },
  },
  // 尾から首をのばして噛む
  fang(F, f, d, n) { const L = [[f.x, f.y], ...f.z.L]; let hit = 0; for (const T of F.prey(f.i).sort((a, b) => far(a, f) - far(b, f))) { if (hit >= n + (n > 1 ? 0 : 0)) break; let b = null, bd = 3.7; for (const p of L) { const q = Math.hypot(p[0] - T.x, p[1] - T.y); if (q < bd) { bd = q; b = p; } } if (!b) continue; const m = n > 1 && F.foes(f.i).length < 2 ? 2 : 1; for (let k = 0; k < m; k++) { const x = T.x + T.vx * 0.14 + (k ? (F.r() - 0.5) * 1.2 : 0), y = T.y + T.vy * 0.14 + (k ? (F.r() - 0.5) * 1.2 : 0); F.say("fang", b[0], b[1], x, f.i, y); F.late.push({ t: 0.17 + k * 0.12, x, y, r: 0.55, d, by: f.i, look: "nip", v: 2 }); hit++; } } if (hit) { f.aim = f.f; F.say("shot", f.i); } return hit; },
  tick: {
    kane: (F, f, e, dt) => { if (!every(e, "ka", 3, dt)) return; const T = foe(F, f, 8); if (!T) return void (e.ka = 0.3); bell(F, f, ...hold(F, T.x + T.vx * 0.3, T.y + T.vy * 0.3), 17 * F.pw, f.s.E.kane > 1); },
    mata: (F, f, e, dt) => { if (every(e, "ma", 1.15, dt) && !hebi.fang(F, f, 8 * F.pw, f.s.E.mata > 1 ? 2 : 1)) e.ma = 0.15; },
    nomi: (F, f, e, dt) => { if ((e.no = (e.no ?? 2) - dt) > 0) return; const T = foe(F, f, 1.5, 1); if (!T || T.k || T.dash > 0 || T.inv > 0 || f.z.eat || f.z.L.length < 6) return; e.no = 6; swallow(F, f, T, 4 * F.pw * (f.s.E.nomi > 1 ? 2 : 1)); },
    shiro: (F, f, e, dt) => { if (f.z.dive > F.t) strike(F, f, (o) => far(o, f) < 0.95, f.s.sty === "shiro" ? D(F, f, 0.8) : 14 * F.pw, { key: "dive", gap: 0.4, push: 6 }); },
  },
  bot: { ult: 8, spin: 1, flip: 8, rush: (F, p, b, q) => q.scare ? q.r() < 0.5 : q.T.dash <= 0 && (near(p.z.L, q.T, 0) < 1.2 || q.d < 1.3) && p.z.L.length > 10 && q.r() < 0.3 || (q.s.E.shiro && q.d < 3.4 && q.d > 1.2 && q.r() < 0.35 && ((p.a = q.to), 1)) },
};
