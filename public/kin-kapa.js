// 河童。止まると水をため、ためた分だけ太い水流を撃つ。水たまりにもぐって、別の水たまりから出る
// 水たまりの回復は、ほかの回復と同じ1戦ごとの上限(lick)から出す。ないと、もぐり続ける河童の傷が全部戻る
// z.c: ため具合、z.f: 発射の直前(向きはもう決まっている)。水たまりは pools の kind 3(当たらない)、渦は kind 4
import { D, R, TAU, every, fan, far, foe, hold, inside, lead, seg, strike, to, turn } from "./kin-lib.js";
const LONG = 9, wet = (F, f) => F.pools.filter((c) => c.by === f.i && c.kind === 3 && c.t > 0.3);
const puddle = (F, f, x, y, r = 0.85) => { const L = wet(F, f); if (L.length > 5) L[0].t = 0.3; [x, y] = F.open(x, y); F.pools.push({ x, y, r, t: 8, by: f.i, kind: 3 }); };
// 水流の届く先。墓で止まる(力で抜ける)
const end = (F, x, y, a, q, nuke) => { let d = 0.3; for (; d < q; d += 0.2) if (F.shut(x + Math.cos(a) * d, y + Math.sin(a) * d, nuke)) break; return [x + Math.cos(a) * d, y + Math.sin(a) * d]; };
const jet = (F, f, a, w, d, o = {}) => { const s = f.s, [x, y] = end(F, f.x, f.y, a, o.q || LONG, s.kabe); F.say("jet", f.x, f.y, x, f.i, y, w); strike(F, f, (q) => seg(q, f.x, f.y, x, y) < R * 0.75 + w, d, { key: "jet", gap: 0.12, k: 1, push: (o.push ?? 5) + 3.5 * s.oshi, from: { x: f.x - Math.cos(a) * 9, y: f.y - Math.sin(a) * 9 } }); if (!o.dry) puddle(F, f, x - Math.cos(a) * 0.5, y - Math.sin(a) * 0.5); };
const spray = (F, f, n, d, a0 = 0, o = {}) => { for (let k = 0; k < n; k++) F.shoot(f, f.x, f.y, a0 + (k / n) * TAU, 1, { ev: 19, kid: 1, bo: 0, r: 0.2, v: 7.5, life: 0.75, d, ...o }); };
const whirl = (F, f, x, y, r, t, d) => { F.pools.push({ x, y, r, t, by: f.i, kind: 4, d }); F.say("splash", x, y, r * 0.7, f.i); };
export const kapa = {
  cls: { name: "河童", role: "水鉄砲", bars: [5, 4, 3], text: "止まってためて、太い水流", act: "潜水", note: "水にもぐって水たまりから出る", hp: 118, spd: 4.6, rest: 2.6, want: 4.8, dash: [0.36, 0, 1], ult: ["大津波", "画面の端から大波が押し寄せる"] },
  cards: { futoi: ["水流が太い", 2], hayat: ["ためが速い", 3], kabe: ["水流が壁を抜ける", 1], eda: ["水流が枝分かれ", 2], uruo: ["水たまりで回復", 1], shibu: ["潜水から出て水をまく", 2], oshi: ["水が強く押し流す", 2] },
  combo: {
    bakufu: { need: ["futoi", "kabe"], name: "鉄砲水", text: "水流が2回続けて出る" }, tsurara: { need: ["hayat", "koori"], name: "つらら", text: "歩きながら撃つ水が氷に" }, uzu: { need: ["eda", "uruo"], name: "渦潮", text: "水流の先に渦が巻く" },
    nagare: { need: ["shibu", "tame"], name: "川流れ", text: "出た所から水柱が走る" }, sumo: { need: ["oshi", "niku"], name: "張り手", text: "近くの敵を突き飛ばす" },
  },
  evo: {
    bakufu: ["大瀑布", "ためるたび全方向へ水流", "水流が2倍の太さ", "止まっている間、巨大な滝を放つ"], tsurara: ["氷柱嵐", "氷の槍がまわりへ飛び続ける", "氷の槍が2倍", "攻撃が、敵を貫く氷の槍の連射に"], uzu: ["大渦", "敵を吸いこむ渦が湧き続ける", "渦が巨大化", "攻撃が、敵を吸いこむ大渦に"],
    nagare: ["河童の川流れ", "潜水のたび巨大な水柱", "潜水が2倍早くたまる", "潜水の連発。出た所に水柱"], sumo: ["河童大相撲", "近づく敵を突き飛ばす", "壁に当てた傷が2倍", "張り手の連打。壁に叩きつけて特大"],
  },
  set: (n, fast, dai) => ({ cd: 0.56 * fast, dmg: 29 * 1.17 ** dai, size: 0.2 * 1.24 ** dai * (1 + 0.32 * n("futoi")), chg: 1.05 * fast * 0.78 ** n("hayat"), kabe: n("kabe"), eda: n("eda"), uruo: n("uruo"), shibu: n("shibu"), oshi: n("oshi"), futoi: n("futoi"), wild: n("kabe"), v: 8.5 }),
  init: () => ({ c: 0, r: 0 }),
  each(F, f, s, dt) {
    const z = f.z, still = f.a === null, T = foe(F, f, LONG + 1), own = s.sty; if (s.uruo && wet(F, f).some((c) => far(c, f) < c.r + 0.3)) { const h = Math.min(f.lick, f.max * 0.028 * dt, f.max - f.hp); f.lick -= h; f.hp += h; }
    if (z.f) { if (f.ice > 0) z.f = null; else if ((z.f.t -= dt) <= 0) { const q = z.f; z.f = null; kapa.fire(F, f, s, q.a, q.c); if (s.bakufu && !q.n && q.c > 0.7) z.f = { a: q.a, c: 0.7, t: 0.16, n: 1 }; } }
    if (own === "tsurara" || own === "uzu" || own === "sumo" || own === "bakufu") { z.c = own === "bakufu" && still && T && f.ice <= 0 && f.dash <= 0 ? Math.min(1, z.c + dt / (0.42 * s.fast)) : 0; }
    else if (f.dash <= 0 && f.ice <= 0 && !z.f) { if (still && T) { z.c = Math.min(1.12, z.c + dt / s.chg); if (z.c >= 1.12) kapa.aim(F, f, 1, T); } else if (z.c > 0.22 && T) kapa.aim(F, f, Math.min(1, z.c), T); else z.c = 0; }
    // 渦: 吸いこんで削る
    for (const c of F.pools) if (c.kind === 4 && c.by === f.i) for (const o of F.foes(f.i)) if (o.dash <= 0) { const d = far(o, c); if (d < c.r * 1.25 && d > 0.25) F.push(o, c, 99, -Math.max(2, (o.kx || o.ky ? 3 : 2.7))); if (d < c.r && !(o.et.uz > F.t)) { o.et.uz = F.t + 0.26; F.touch(o, c.d, f, 0, 0.25); } }
    // 突き飛ばした敵が壁に当たったか
    if (z.S) for (const i in z.S) { const o = F.p[i], q = z.S[i], v = Math.hypot(o.kx || 0, o.ky || 0); if (F.t > q.t || !o.alive) { delete z.S[i]; continue; } if (v > 3 && F.shut(o.x + (o.kx / v) * 0.62, o.y + (o.ky / v) * 0.62)) { delete z.S[i]; o.kx = o.ky = 0; F.say("slam", o.x, o.y, f.i); F.touch(o, q.d, f, 2); o.ice = Math.max(o.ice, 0.35); } }
  },
  aim(F, f, c, T) { const z = f.z; z.c = 0; f.aim = Math.atan2(T.y + T.vy * 0.12 - f.y, T.x + T.vx * 0.12 - f.x); z.f = { a: f.aim, c, t: 0.14 }; F.say("draw", f.i, f.aim, c); },
  fire(F, f, s, a, c) { const w = s.size * (0.6 + 1.35 * c), d = s.dmg * (0.3 + 1.2 * c ** 1.35); F.say("shot", f.i); f.aim = a; jet(F, f, a, w, d, { push: 3 + 7 * c }); for (const o of fan(2 * s.eda, 0.42)) if (s.eda) jet(F, f, a + o + (o > 0 ? 0.21 : -0.21), w * 0.55, d * 0.42, { push: 4, dry: 1, q: 6.5 }); if (s.uzu) { const [x, y] = end(F, f.x, f.y, a, LONG, s.kabe); whirl(F, f, x - Math.cos(a) * 0.9, y - Math.sin(a) * 0.9, 1.25, 1.4, 3 * F.pw); } if (s.E.bakufu && s.sty !== "bakufu" && c > 0.7) for (let k = 1; k < 6; k++) jet(F, f, a + (k / 6) * TAU, (s.E.bakufu > 1 ? 0.62 : 0.3), 12 * F.pw, { dry: 1, q: 7 }); },
  // 動いている間は、細い水をこまめに撃つ
  go(F, f, s) { if (f.a === null || f.z.f) return; const T = F.aim(f); if (!T || far(T, f) > 7.5) return; const a = lead(F, f, T, 8.5), ice = s.tsurara; F.say("shot", f.i); F.shoot(f, f.x, f.y, a, ice ? 0.42 : 0.3, { ev: ice ? 20 : 19, life: 1, r: 0.17 * (s.size / 0.2) ** 0.5, bo: 0, kind: ice ? 1 : 0 }); return 1; },
  // 指の向きにある水たまり。なければ3ます先
  rush(F, f, s) { const a = f.a ?? f.f, L = wet(F, f).filter((c) => far(c, f) > 1.6 && Math.cos(to(f, c) - a) > 0.35).sort((p, q) => far(q, f) - far(p, f)), [x, y] = L[0] ? [L[0].x, L[0].y] : F.open(f.x + Math.cos(a) * 3.4, f.y + Math.sin(a) * 3.4); f.z.to = [x, y]; f.z.c = 0; f.z.f = null; puddle(F, f, f.x, f.y); F.say("dive", f.x, f.y, f.i); },
  land(F, f, s) {
    const [x, y] = F.open(...(f.z.to || [f.x, f.y])), own = s.sty === "nagare"; f.x = x; f.y = y; f.gt = 0.4; f.inv = Math.max(f.inv, 0.15 * (s.dlen || 1)); F.blast(x, y, 1.5 + 0.15 * s.shibu, own ? D(F, f, 0.62) : 17, f, 9, 2, "splash"); if (s.shibu) spray(F, f, 5 + 3 * s.shibu, own ? D(F, f, 0.16) : (5 + 2 * s.shibu)); puddle(F, f, x, y); if (s.sty !== "tsurara" && s.sty !== "uzu") f.z.c = 0.45;
    if (s.nagare) { const T = F.near(f.i, x, y), a = T ? Math.atan2(T.y - y, T.x - x) : f.f, big = s.E.nagare ? 1.35 : 0.85; for (const w of s.E.nagare > 1 ? fan(3, 0.6) : [0]) for (let k = 1; k < 5; k++) { const X = x + Math.cos(a + w) * (0.6 + k * 1.2), Y = y + Math.sin(a + w) * (0.6 + k * 1.2); if (inside(F, X, Y)) F.late.push({ t: 0.05 + k * 0.09, x: X, y: Y, r: big, d: own ? D(F, f, 0.42) : (s.E.nagare ? 15 : 9) * F.pw ** (s.E.nagare ? 1 : 0), by: f.i, look: "splash", v: 6 }); } }
  },
  // 大津波: いちばん遠い端から、すき間が1つだけある大波
  burst(F, f, T) { const q = T || f, d = [q.x, F.W - q.x, q.y, F.H - q.y], k = d.indexOf(Math.max(...d)), wide = k < 2 ? F.H : F.W, at = k < 2 ? q.y : q.x, gap = at > wide / 2 ? 1.2 + F.r() * (wide * 0.32) : wide - 1.2 - F.r() * (wide * 0.32); F.things.push({ k: "tide", by: f.i, x: k, y: gap, r: 1.25, a: -1.6, t: 0, hm: 0 }); F.say("tide", k, gap, 1.25, f.i); },
  thing(F, q, f, dt) {
    if (q.t < 0.75) return; const side = q.x, w = side < 2 ? F.W : F.H; q.a += 9.5 * dt; const at = side === 0 || side === 2 ? q.a : w - q.a, dir = side === 0 || side === 2 ? 1 : -1, hit = (o) => Math.abs((side < 2 ? o.x : o.y) - at) < 0.85 && Math.abs((side < 2 ? o.y : o.x) - q.y) > q.r;
    for (const o of F.foes(q.by)) if (o.dash <= 0 && !((q.hm >> o.i) & 1) && hit(o)) { q.hm |= 1 << o.i; F.touch(o, (F.p.length > 2 ? 34 : 50) * F.tough, f, 8); o[side < 2 ? "kx" : "ky"] = dir * 20; o[side < 2 ? "ky" : "kx"] = 0; } for (const m of F.men) if (!F.mate(m.by, q.by) && !m.dead && hit(m)) F.break(m, 60, q.by); for (const b of F.b) if (!b.dead && !b.big && !b.iron && !F.mate(b.by, q.by) && hit(b)) { b.dead = true; F.say("pop", b.x, b.y, b.by); } return q.a > w + 1.5;
  },
  // 張り手: 前の敵を突き飛ばす
  palm(F, f, T, d, slam, v = 15) { f.aim = to(f, T); F.say("palm", f.i, f.aim); F.push(T, f, 99, v + 3 * f.s.oshi); if (!T.k) (f.z.S ||= {})[T.i] = { t: F.t + 0.45, d: slam }; F.touch(T, d, f, 0); },
  style: {
    bakufu: { k: [1.04, 0.58, 0.8], want: 5, set: (s) => { s.wild = 1; }, each: (F, f, s, e, dt) => { const z = f.z; if (z.c < 1) { z.on = 0; return; } const T = foe(F, f, LONG + 1); if (!T) return; const a = to(f, T); if (!z.on) z.la = a; z.la += Math.max(-1.15 * dt, Math.min(1.15 * dt, turn(a - z.la))); z.on = 0.12; f.aim = z.la; z.w = s.size * (s.E.bakufu > 1 ? 4.4 : 2.6); const [x, y] = end(F, f.x, f.y, z.la, LONG, 1); strike(F, f, (o) => seg(o, f.x, f.y, x, y) < R * 0.7 + z.w, D(F, f, 0.2), { key: "la", gap: 0.12, k: 0.15, push: 2.4 + s.oshi, from: { x: f.x - Math.cos(z.la) * 9, y: f.y - Math.sin(z.la) * 9 } }); } },
    tsurara: { k: [1.26, 1.24, 0.91], cd: 1.15, want: 4.4, solo: 1, go: (F, f, s, z) => { const T = foe(F, f, 8.5, 1); if (!T) return; const a = lead(F, f, T, 12); F.say("shot", f.i); for (const w of fan((3 + 2 * (s.eda > 0)) * (z ? 1.7 : 1) | 0, 0.13)) F.shoot(f, f.x, f.y, a + w, 1, { ev: 20, kind: 1, kid: 1, bo: 0, r: 0.2 * (s.size / 0.2), v: 12, life: 0.85, d: D(F, f, 0.2) }); return 1; } },
    uzu: { k: [0.54, 0.43, 0.64], cd: 2.5, want: 4.6, wild: 1, solo: 1, go: (F, f, s, z) => { const T = foe(F, f, 9); if (!T) return; const l = 0.4 * F.r(); f.aim = to(f, T); F.say("lob", f.i); whirl(F, f, ...hold(F, T.x + T.vx * l, T.y + T.vy * l), (z ? 2.7 : 1.75) * (s.size / 0.2) ** 0.4, 2.7, D(F, f, 0.21 * (1 + 0.2 * s.eda))); puddle(F, f, T.x, T.y); return 1; } },
    nagare: { k: [0.52, 0.22, -0.4], want: 3.4, dash: 1, set: (s) => { s.ch++; s.rest *= 0.5; s.dlen = 0.6; } },
    sumo: { k: [1.75, 2.16, 1.2], cd: 0.62, want: 0.9, solo: 1, set: (s) => { s.spd *= 1.16; }, go: (F, f, s, z) => { const T = foe(F, f, 1.75, 1); if (!T || T.dash > 0) return; kapa.palm(F, f, T, D(F, f, 0.62), D(F, f, z ? 2 : 1), 11); f.kx = Math.cos(f.aim) * 5; f.ky = Math.sin(f.aim) * 5; return 1; } },
  },
  tick: {
    tsurara: (F, f, e, dt) => { if (every(e, "tr", 2.1, dt) && foe(F, f, 7)) { e.o = (e.o || 0) + 0.3; F.say("shot", f.i); spray(F, f, f.s.E.tsurara > 1 ? 16 : 8, 8 * F.pw, e.o, { ev: 20, kind: 1, v: 9, life: 0.8 }); } },
    uzu: (F, f, e, dt) => { if (!every(e, "uz2", 3.6, dt)) return; const T = foe(F, f, 9); if (!T) return void (e.uz2 = 0.3); whirl(F, f, T.x, T.y, f.s.E.uzu > 1 ? 2.6 : 1.6, 2, 4.5 * F.pw); },
    sumo: (F, f, e, dt) => { if ((e.sm = (e.sm ?? 1) - dt) > 0) return; const T = foe(F, f, 1.9, 1); if (!T || T.dash > 0) return; e.sm = 1.6; kapa.palm(F, f, T, 9 * F.pw, (f.s.E.sumo > 1 ? 22 : 11) * F.pw); },
  },
  bot: { ult: 14, sight: 1, still: (F, p, s) => (s.sty && !["bakufu", "nagare"].includes(s.sty) ? 0 : p.z.c > 0 || s.sty === "bakufu" ? 1.5 : 0.7), rush: (F, p, b, q) => { if (q.scare || (q.d < 1.7 && q.r() < 0.35)) { p.a = q.to + Math.PI + (q.r() - 0.5) * 2; return 1; } return q.s.sty === "nagare" && q.d < 4 && q.r() < 0.3 && ((p.a = q.to), 1); } },
};
