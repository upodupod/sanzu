// ろくろ首。首がのびて、壁を回りこんで噛む。ボタンで首だけ飛び、指の向きへ曲がる
// z.N: のびている首 { L: 通り道, u: のびた長さ, st 1:行き 2:帰り, i: ねらう相手 }
import { D, R, TAU, every, far, foe, hold, lead, seg, strike, to, turn } from "./kin-lib.js";
const V = 13, BACK = 21, len = (L) => L.reduce((a, p, k) => (k ? a + Math.hypot(p[0] - L[k - 1][0], p[1] - L[k - 1][1]) : 0), 0);
// 道のりの途中の点。絵でも使う
export const along = (L, u) => { for (let k = 1; k < L.length; k++) { const d = Math.hypot(L[k][0] - L[k - 1][0], L[k][1] - L[k - 1][1]); if (u <= d || k === L.length - 1) { const q = d ? Math.min(1, u / d) : 1; return [L[k - 1][0] + (L[k][0] - L[k - 1][0]) * q, L[k - 1][1] + (L[k][1] - L[k - 1][1]) * q]; } u -= d; } return L[0]; };
// 首が通る線。根もとから頭まで
export const neck = (n) => { const out = [n.L[0]]; let u = n.u; for (let k = 1; k < n.L.length && u > 0; k++) { const d = Math.hypot(n.L[k][0] - n.L[k - 1][0], n.L[k][1] - n.L[k - 1][1]); out.push(u >= d ? n.L[k] : along(n.L, n.u)); u -= d; } return out; };
// 墓をよけた道。ます目を広がりながら探し、見通せる所はまっすぐつなぐ
const route = (F, a, b) => {
  if (F.see(a, b)) return [[a.x, a.y], [b.x, b.y]]; const W = F.W, S = Math.floor(a.y) * W + Math.floor(a.x), G = Math.floor(b.y) * W + Math.floor(b.x), from = new Map([[S, -1]]), Q = [S]; for (let h = 0; h < Q.length && !from.has(G); h++) { const c = Q[h], x = c % W, y = Math.floor(c / W); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + i, Y = y + j, n = Y * W + X; if (X >= 0 && Y >= 0 && X < W && Y < F.H && !from.has(n) && !F.g.has(n)) { from.set(n, c); Q.push(n); } } } if (!from.has(G)) return null;
  const P = [{ x: b.x, y: b.y }]; for (let c = from.get(G); c >= 0; c = from.get(c)) P.unshift({ x: (c % W) + 0.5, y: Math.floor(c / W) + 0.5 }); P[0] = { x: a.x, y: a.y }; const out = [P[0]]; for (let k = 0; k < P.length - 1; ) { let n = P.length - 1; while (n > k + 1 && !F.see(P[k], P[n])) n--; out.push(P[n]); k = n; } return out.map((q) => [q.x, q.y]);
};
const stretch = (F, f, T, o = {}) => { const L = route(F, f, T); if (!L || len(L) > (o.q ?? f.s.reach)) return; f.aim = Math.atan2(L[1][1] - f.y, L[1][0] - f.x); (f.z.N ||= []).push({ L, u: 0.3, st: 1, i: T.i ?? -1, m: T.k ? T.id : 0, t: 0, b: 1 + f.s.kami, w: 0, d: f.s.dmg, ...o }); return 1; };
const flame = (F, f, x, y, a, d, r) => F.shoot(f, x, y, a, 1, { ev: 13, kind: 1, kid: 1, mute: 1, hm: 0, el: 1, d, r, v: 5.5 + F.r() * 2, life: 0.42, bo: 0 });
export const kubi = {
  cls: { name: "ろくろ首", role: "首", bars: [4, 3, 4], text: "首がのびて、壁の裏まで噛む", act: "飛頭", note: "首だけ飛ぶ。指の向きへ曲がる", hp: 114, spd: 4.6, rest: 2.9, want: 3.9, dash: [0.6, 11, 1, 5.5], ult: ["うねり首", "巨大な首が場を泳ぎ回る"] },
  cards: { nobi: ["首が遠くまでのびる", 3], futak: ["首が2本になる", 2], kami: ["続けてもう一度噛む", 2], karami: ["首が敵にからみつく", 1], taguri: ["噛んで引き寄せる", 2], fure: ["のびた首に触れても傷", 2], nagat: ["飛頭が長く飛ぶ", 2] },
  combo: {
    nanakubi: { need: ["futak", "kami"], name: "三つ首", text: "首がもう1本増える" }, kubiwa: { need: ["fure", "dai"], name: "首の鞭", text: "帰りの首でも噛む" }, kubinage: { need: ["karami", "taguri"], name: "首がらみ", text: "引き寄せた敵がしばらく動けない" },
    nukekubi: { need: ["nagat", "tame"], name: "抜け首", text: "飛頭で噛むたび回復" }, hibuki: { need: ["nobi", "wa"], name: "行灯なめ", text: "噛んだ所が燃える" },
  },
  evo: {
    nanakubi: ["七つ首", "短い首が勝手に噛みつく", "首が2倍", "七つの首が、次々に噛みつく"], kubiwa: ["首車", "首が大きく円をえがいて回る", "首が2本", "首をぶん回す。敵の所までのびる"], kubinage: ["首投げ", "噛んだ敵を投げ飛ばす", "投げた爆発が2倍", "敵に巻きつき、反対側へぶん投げる"],
    nukekubi: ["飛び首", "飛んだ跡に小さな首が残って噛む", "飛頭が2倍早くたまる", "飛頭の連発。噛むたびもう1回"], hibuki: ["火吹き首", "首の先から炎", "炎が2倍の広さ", "首がのびた先で、炎を吹きつける"],
  },
  set: (n, fast, dai) => ({ cd: 0.98 * fast, dmg: 9.2 * 1.18 ** dai, size: 0.3 * 1.22 ** dai, reach: 5.6 + 1.25 * n("nobi"), heads: 1 + n("futak") + (n("futak") && n("kami") ? 1 : 0), kami: n("kami"), karami: n("karami"), taguri: n("taguri"), fure: n("fure"), dlen: 1 + 0.32 * n("nagat"), wild: 1 }),
  init: () => ({ N: [] }),
  each(F, f, s, dt) {
    const z = f.z; if (f.dash > 0) { strike(F, f, (o) => far(o, f) < R + 0.42, s.sty === "nukekubi" ? D(F, f, 0.95) : 19, { key: "fly", gap: 0.32, push: 4 }) && kubi.flew(F, f, s); z.N.length = 0; return; }
    for (const n of z.N) {
      n.L[0] = [f.x, f.y]; n.t += dt; const E = n.L.at(-1), T = n.i >= 0 ? F.p[n.i] : F.men.find((m) => m.id === n.m && !m.dead); if (f.ice > 0) continue;
      if (n.st === 1) {
        if (T && (T.alive || T.k)) { const d = Math.hypot(T.x - E[0], T.y - E[1]), v = Math.min(d, 5.2 * dt); if (d > 0.01) n.L[n.L.length - 1] = [E[0] + ((T.x - E[0]) / d) * v, E[1] + ((T.y - E[1]) / d) * v]; } const l = len(n.L); if (n.w > 0) { if ((n.w -= dt) <= 0) kubi.bite(F, f, s, n); continue; } n.u = Math.min(l, n.u + V * dt); const [hx, hy] = along(n.L, n.u), o = F.prey(f.i).find((o) => o.dash <= 0 && Math.hypot(o.x - hx, o.y - hy) < R * 0.8 + s.size);
        if (n.fire) { if (T && (l - n.u < 1.9 || n.lit)) { n.lit = (n.lit || 0) + dt; n.u = Math.max(0.5, l - 1.9); if (every(n, "e", 0.07, dt, 0)) { const a = Math.atan2(T.y - hy, T.x - hx); flame(F, f, hx, hy, a + (F.r() - 0.5) * (n.z ? 1.1 : 0.55), n.d, (n.z ? 0.5 : 0.34) * (s.size / 0.3) ** 0.5); if (F.r() < 0.12) F.fire(hx + Math.cos(a) * 1.6, hy + Math.sin(a) * 1.6, 0.6, 1.4, f, 4 * F.pw); } if (n.lit > 0.95) n.st = 2; } }
        else if (o) { n.hit = o.k ? null : o.i; n.hm = o.k ? o.id : 0; kubi.bite(F, f, s, n); } if (n.u >= l - 0.02 && !n.fire && n.st === 1 && !(n.w > 0)) n.st = 2; if (n.t > 2.2) n.st = 2;
      } else { n.u -= BACK * dt; if (s.kubiwa && !n.r) { const [hx, hy] = along(n.L, Math.max(0, n.u)); strike(F, f, (o) => Math.hypot(o.x - hx, o.y - hy) < R + s.size, n.d * 0.5, { key: "bk", gap: 0.5 }) && (n.r = 1); } }
      if (s.fure) { const P = neck(n); strike(F, f, (o) => P.some((p, k) => k && seg(o, ...P[k - 1], ...p) < R * 0.6 + 0.15), (3 + 3.5 * s.fure) * F.pw ** 0.6, { key: "nk", gap: 0.45, k: 0.3 }); }
    }
    z.N = z.N.filter((n) => n.u > 0);
  },
  bite(F, f, s, n) {
    const o = n.hm ? F.men.find((m) => m.id === n.hm && !m.dead) : F.p[n.hit]; n.b--; if (!o || (o.alive === false) || o.dash > 0) return void (n.st = 2); F.say("nip", o.x, o.y, 0.5, f.i); if (n.throw && !o.k) { kubi.toss(F, f, s, o, n); n.st = 2; return; }
    F.touch(o, n.d * (n.again ? 0.55 : 1), f, 0, n.k ?? 1, s.hibuki ? 1 : 0); if (!o.k && o.inv <= 0) { if (s.karami && !n.again) o.ice = Math.max(o.ice, s.kubinage && s.taguri ? 0.6 : 0.36); if (s.taguri) F.push(o, f, 99, -(4 + 4.5 * s.taguri) * Math.min(1, far(o, f) / 3)); if (s.hibuki && !n.again) F.fire(o.x, o.y, 0.6, 1.5, f, 4 * F.pw); if (s.E.kubinage && s.sty !== "kubinage" && !(f.et.kn > F.t)) { f.et.kn = F.t + 2.2; kubi.toss(F, f, s, o, { d: 14 * F.pw }); } } n.again = 1; if (n.b > 0) n.w = 0.17; else n.st = 2;
  },
  // 首投げ: 自分をはさんで反対側へ
  toss(F, f, s, o, n) { const a = to(o, f), d = far(o, f), l = Math.min(6, d + 2.6), [x, y] = F.open(o.x + Math.cos(a) * l, o.y + Math.sin(a) * l), q = Math.hypot(x - o.x, y - o.y), b = Math.atan2(y - o.y, x - o.x); o.kx = Math.cos(b) * q * 9.4; o.ky = Math.sin(b) * q * 9.4; o.ice = Math.max(o.ice, 0.42); F.say("toss", f.i, o.i, x, y); F.touch(o, n.d * 0.4, f, 0); F.late.push({ t: 0.34, x, y, r: 1.35 * (s.E.kubinage > 1 ? 1.7 : 1), d: n.d, by: f.i, look: "quake", v: 5 }); },
  go(F, f, s) { let n = f.z.N.length, on = 0; for (const T of F.prey(f.i).sort((a, b) => far(a, f) - far(b, f))) for (let k = F.foes(f.i).length > 1 ? 1 : 2; k--; ) if (n < s.heads && T.dash <= 0 && stretch(F, f, T, on ? { d: s.dmg * 0.6 } : {})) { n++; on = 1; const L = f.z.N.at(-1).L; if (n > 1 && L.length === 2) L.splice(1, 0, [(L[0][0] + L[1][0]) / 2 + (L[1][1] - L[0][1]) * 0.35 * (n % 2 ? 1 : -1), (L[0][1] + L[1][1]) / 2 - (L[1][0] - L[0][0]) * 0.35 * (n % 2 ? 1 : -1)]); } if (on) F.say("reach", f.i); return on; },
  rush(F, f) { f.z.N.length = 0; F.say("lop", f.x, f.y, f.i); },
  flew(F, f, s) { if (s.nukekubi) f.hp = Math.min(f.max, f.hp + f.max * 0.03); if (s.sty === "nukekubi" && !(f.et.fk > F.t)) { f.et.fk = F.t + 0.6; f.ch = Math.min(s.ch, f.ch + 1); } },
  burst(F, f, T, a) { F.things.push({ k: "neck", by: f.i, x: f.x, y: f.y, a, L: [], t: 0 }); },
  thing(F, q, f, dt) {
    // 敵のそばを通りすぎたら、しばらくまっすぐ抜けてから大きく向き直る(まわりを回り続けない)
    const T = F.near(q.by, q.x, q.y); if (T) { const d = Math.hypot(T.x - q.x, T.y - q.y), e = turn(Math.atan2(T.y - q.y, T.x - q.x) + Math.sin(q.t * 5) * 0.45 * Math.min(1, d / 4) - q.a), v = d < 2.4 && Math.abs(e) > 1.1 ? 0.4 : 4; q.a += Math.max(-v * dt, Math.min(v * dt, e)); } q.x += Math.cos(q.a) * 8 * dt; q.y += Math.sin(q.a) * 8 * dt; if (q.x < 0.3 || q.x > F.W - 0.3) q.a = Math.PI - q.a; if (q.y < 0.3 || q.y > F.H - 0.3) q.a = -q.a; [q.x, q.y] = hold(F, q.x, q.y, 0.3);
    if (!q.L.length || Math.hypot(q.L[0][0] - q.x, q.L[0][1] - q.y) > 0.3) q.L.unshift([q.x, q.y]); if (q.L.length > 34) q.L.pop(); strike(F, f, (o) => q.L.some((p) => Math.hypot(p[0] - o.x, p[1] - o.y) < R * 0.7 + 0.42), 7 * F.tough, { key: "ul", gap: 0.36, kind: 8, push: 5, from: q }); return q.t > 3.9;
  },
  style: {
    nanakubi: { k: [3.17, 7, 0.75], cd: 0.26, want: 3, wild: 1, solo: 1, go: (F, f, s, z) => { if (f.z.N.length >= (z ? 9 : 5)) return; const L = F.prey(f.i).filter((o) => o.dash <= 0 && far(o, f) < 4.6 + 0.4 * (s.reach - 5.6)); if (!L.length) return; const T = L[Math.floor(F.r() * L.length)]; if (!stretch(F, f, T, { d: D(F, f, 0.4), b: 1, k: 0.5, q: 9 })) return; const P = f.z.N.at(-1).L, w = (F.r() - 0.5) * 1.6; if (P.length === 2) P.splice(1, 0, [(P[0][0] + P[1][0]) / 2 + (P[1][1] - P[0][1]) * w, (P[0][1] + P[1][1]) / 2 - (P[1][0] - P[0][0]) * w]); F.say("shot", f.i); return 1; } },
    kubiwa: { k: [2.03, 2.68, -0.21], want: 2.8, wild: 1, solo: 1, each: (F, f, s, e, dt) => kubi.whirl(F, f, s, e, dt, D(F, f, 1), 5.4 / s.fast ** 0.6, 4.6 + 0.6 * (s.reach - 5.6)) },
    kubinage: { k: [1.91, 5.82, 0.4], cd: 1.6, want: 3.4, wild: 1, solo: 1, go: (F, f, s) => { const T = foe(F, f, 30); if (!T || T.k || T.dash > 0 || f.z.N.length) return; if (!stretch(F, f, T, { throw: 1, d: D(F, f, 1.35), b: 1 })) return; F.say("reach", f.i); return 1; } },
    nukekubi: { k: [1.37, 0.46, -0.3], cd: 1.1, want: 2.8, wild: 1, dash: 1, set: (s) => { s.ch++; s.rest *= 0.55; s.dlen *= 0.75; }, go: (F, f, s) => kubi.go(F, f, s) },
    hibuki: { k: [2.6, 5.46, 0.33], cd: 1.25, want: 4, wild: 1, solo: 1, go: (F, f, s, z) => { const T = foe(F, f, 30); if (!T || f.z.N.filter((n) => n.fire).length >= s.heads) return; if (!stretch(F, f, T, { fire: 1, z, d: D(F, f, 0.17), q: s.reach + 1.5 })) return; F.say("reach", f.i); return 1; } },
  },
  // 首車: 近い敵の所までのびて回る。e.wa: 向き、e.wq: 長さ
  whirl(F, f, s, e, dt, d, v, max) {
    e.wa = (e.wa || 0) + v * dt; const T = foe(F, f, max + 1), q = Math.max(1.4, Math.min(max, T ? far(T, f) : 1.6)); e.wq = (e.wq || 1.4) + (q - (e.wq || 1.4)) * Math.min(1, dt * 6); f.z.W = [e.wa % TAU, e.wq, s.E.kubiwa > 1 ? 2 : 1]; if (f.dash > 0) return;
    for (let k = 0; k < f.z.W[2]; k++) { const a = e.wa + k * Math.PI, x = f.x + Math.cos(a) * e.wq, y = f.y + Math.sin(a) * e.wq; strike(F, f, (o) => Math.hypot(o.x - x, o.y - y) < R + s.size * 1.35, d, { key: "wh", gap: 0.36, push: 5 }); if (s.fure) strike(F, f, (o) => seg(o, f.x, f.y, x, y) < R * 0.7, d * 0.3, { key: "wn", gap: 0.36 }); }
  },
  tick: {
    nanakubi: (F, f, e, dt) => { if (!every(e, "nk2", 1, dt)) return; const T = foe(F, f, 4.6), n = f.s.E.nanakubi > 1 ? 2 : 1; if (!T) return void (e.nk2 = 0.2); for (let k = 0; k < n; k++) stretch(F, f, T, { d: 8 * F.pw, b: 1, k: 0.4, q: 9 }); },
    kubiwa: (F, f, e, dt) => kubi.whirl(F, f, f.s, e, dt, 8.5 * F.pw, 4.4, 3.2),
    nukekubi: (F, f, e, dt) => { if (f.dash > 0 && every(e, "nu", 0.13, dt, 0)) for (let k = 0; k < 2; k++) F.shoot(f, f.x, f.y, f.da + Math.PI + (F.r() - 0.5) * 2, 1, { ev: 26, kid: 1, bo: 0, nuke: 1, r: 0.24, v: 5.5, h: 3.6, u0: 0.25, life: 2, d: f.s.sty === "nukekubi" ? D(F, f, 0.3) : 9 * F.pw }); },
    hibuki: (F, f, e, dt) => { if ((e.hb = (e.hb ?? 1) - dt) > 0) return; const T = foe(F, f, 5.2); if (!T) return void (e.hb = 0.2); if (e.hb < -0.8) return void (e.hb = 1.6); if (every(e, "hc", 0.08, dt, 0)) { const n = f.z.N.find((q) => q.u > 1), [x, y] = n ? along(n.L, n.u) : [f.x, f.y]; flame(F, f, x, y, Math.atan2(T.y - y, T.x - x) + (F.r() - 0.5) * (f.s.E.hibuki > 1 ? 1.1 : 0.6), 2.6 * F.pw, f.s.E.hibuki > 1 ? 0.5 : 0.32); } },
  },
  bot: { ult: 9, rush: (F, p, b, q) => { if (q.scare) { p.a = q.to + Math.PI * 0.6 * b.side; return 1; } return q.T.dash <= 0 && q.d < 6 && q.d > 1.2 && q.r() < (q.s.sty === "nukekubi" ? 0.35 : 0.14) && ((p.a = q.to), 1); } },
};
