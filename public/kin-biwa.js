// 芳一(ほういち)。全身にお経を書いた琵琶法師。拍ごとに、壁を抜ける音の輪が広がる。ボタンを拍に合わせると特大
// 拍は時計だけで決まるので、スマホ側でも同じ拍を描ける。z.k: 数えた拍、z.n: 続けて合った数、z.H: 少し前にいた場所
import { D, TAU, every, far, foe, lead, to } from "./kin-lib.js";
// s.beat: 輪の間隔。s.tap: 叩く合図の間隔。輪がどれだけ速くなっても、合図は人の指で追える速さのまま(輪2つか3つに1回)
export const beat = (t, s) => (t / s.tap) % 1, HITW = 0.2; // HITW: ボタンが金色の間。判定はさらに0.05秒長い(光が消える瞬間に押した分も合ったことに)
const HAND = 0.66, MANY = 7; // MANY: おまけの輪は1人7本まで。あふれた分は次の輪の痛さに足す
const RING = 3.3, ghosts = (F, f, live) => F.things.filter((q) => q.k === "ghost" && q.by === f.i && !q.dead && (live === undefined || !!q.live === live));
export const biwa = {
  cls: { name: "芳一", role: "琵琶", bars: [3, 3, 3], text: "壁を抜ける音の輪。拍に乗れ", act: "一撥", note: "ボタンに輪が重なった瞬間に押して特大", hp: 122, spd: 4.45, rest: 2, want: 2.7, ult: ["平家の亡霊", "亡霊たちが四方で合奏"] },
  cards: { futae: ["音の輪が2重", 2], hiro: ["輪が遠くまで届く", 3], keshi: ["輪が弾を消す", 1], nori: ["拍が続くほど強い", 2], koda: ["当たった敵からも輪", 1], okyo: ["お経が体を守る", 2], nokor: ["歩いた跡からも輪", 2] },
  combo: {
    yama: { need: ["koda", "futae"], name: "こだま", text: "輪が端で折り返す" }, kyomon: { need: ["okyo", "haya"], name: "読経", text: "お経の字が敵へ飛ぶ" }, midare: { need: ["nori", "tame"], name: "早弾き", text: "拍に合わせるほど輪が増える" },
    gakudan: { need: ["nokor", "keshi"], name: "残響", text: "跡の輪がもう1つ増える" }, daion: { need: ["hiro", "dai"], name: "大音響", text: "4拍ごとに特大の輪" },
  },
  evo: {
    yama: ["山びこ", "輪が何度も往復", "往復が2倍", "音の輪が、端まで行って戻ってくる"], kyomon: ["般若心経", "お経の列が敵を追い続ける", "お経が2倍", "攻撃が、敵を追うお経の列に"], midare: ["乱れ弾き", "拍の間にも輪が出る", "輪が2倍", "輪が2倍の速さ。合図ごとに打てる"],
    gakudan: ["亡霊楽団", "亡霊がついてきて弾く", "亡霊が2倍", "歩いた跡に亡霊。いっしょに弾く"], daion: ["大音声", "特大の輪が響き続ける", "特大の輪が2重", "攻撃が、場を丸ごと揺らす一撃に"],
  },
  set: (n, fast, dai) => ({ cd: 1, beat: 1.12 * fast, dmg: 7 * 1.17 ** dai, size: 0.3 * 1.2 ** dai, far2: RING * (1 + 0.24 * n("hiro")), wave2: n("futae"), keshi: n("keshi"), nori: n("nori"), koda: n("koda"), okyo: n("okyo"), nokor: n("nokor") }),
  last: (s) => { s.many = Math.ceil(HAND / s.beat - 0.02); s.tap = s.beat * s.many; },
  init: () => ({ k: -1, n: 0, H: [], x: 0 }),
  ward: (F, o) => 1 - 0.13 * o.s.okyo,
  ring(F, f, x, y, q, d, o = {}) { const s = f.s, z = f.z; if (o.look === 1) { if (F.waves.reduce((n, w) => n + (w.by === f.i && w.sub ? 1 : 0), 0) >= MANY) return void (z.x = Math.min(z.x + d * 0.5, s.dmg * F.pw * 3)); o.sub = 1; } else { d += z.x; z.x = 0; } return F.wave(f, x, y, q * (s.size / 0.3) ** 0.35, d, { w: s.size, wipe: s.keshi, back: s.sty === "yama" ? (s.E.yama > 1 ? 4 : 2) : s.E.yama ? (s.E.yama > 1 ? 2 : 1) : s.yama ? 1 : 0, echo: s.koda, ...o }); },
  each(F, f, s, dt) {
    const z = f.z, k = Math.floor(F.t / s.beat), own = s.sty; if (every(f.et, "hh", 0.12, dt, 0)) { z.H.unshift([f.x, f.y]); if (z.H.length > 26) z.H.pop(); } if (k === z.k) return; const go = z.k >= 0; z.k = k; if (!go) return; f.n++;
    if (own === "kyomon") return; const d = own ? D(F, f, { yama: 0.62, midare: 0.6, gakudan: 0.62, daion: 1.9 }[own] || 1) : s.dmg, q = own === "daion" ? 9 : own === "midare" ? s.far2 * 0.92 : s.far2; F.say("shot", f.i); f.aim = f.f;
    biwa.ring(F, f, f.x, f.y, q, d, own === "daion" ? { v: 8, w: s.size * 1.7, push: 13, look: 2 } : {}); for (let n = 1; n <= s.wave2 + (own === "daion" && s.E.daion > 1 ? 1 : 0); n++) F.things.push({ k: "after", by: f.i, t: -0.2 * n, x: f.x, y: f.y, q: q * 0.95, d: d * 0.42, me: 1 });
    for (let n = 1; n <= s.nokor + (s.nokor && s.gakudan ? 1 : 0); n++) { const h = z.H[Math.min(z.H.length - 1, n * 8)]; if (h) biwa.ring(F, f, h[0], h[1], 2.3, d * 0.5, { back: 0, look: 1 }); }
    if (s.daion && own !== "daion" && f.n % (s.E.daion ? 2 : 4) === 0) for (let n = 0; n < (s.E.daion > 1 ? 2 : 1); n++) F.things.push({ k: "after", by: f.i, t: -0.25 * n, x: f.x, y: f.y, q: s.E.daion ? 9 : s.far2 * 1.6, d: s.E.daion ? 15 * F.pw : d * 0.8, big: 1, me: 1 }); if (s.kyomon && !s.E.kyomon && f.n % 2 === 0) biwa.word(F, f, 3, 5);
  },
  // お経の字を続けて飛ばす
  word(F, f, n, d, o = {}) { const T = foe(F, f, 9.5); if (!T) return; for (let k = 0; k < n; k++) { const a = to(f, T) + (k % 2 ? 1 : -1) * (0.5 + 0.35 * (k >> 1)); F.shoot(f, f.x, f.y, a, 1, { ev: 21, kid: 1, bo: 0, nuke: 1, r: 0.2, v: 6.4, h: 3.2, u0: 0.12, life: 1.7, d, ...o }); } return 1; },
  // 輪が当たった相手からの、こだま
  rung(F, w, f, o) { if (w.echo && !w.kid && f.s.koda) F.things.push({ k: "after", by: f.i, t: -0.18, x: o.x, y: o.y, q: 2.4, d: w.d * 0.4, kid: 1 }); },
  go: () => 0,
  rush(F, f, s) {
    const now = Math.min(F.t, Math.max(F.t - 0.35, f.z.tap ?? F.t)), p = beat(now, s) * s.tap, off = Math.min(p, s.tap - p), own = s.sty; f.z.tap = undefined; const good = off < Math.min(HITW, s.tap * 0.3) + 0.05, z = f.z, d = own ? D(F, f, own === "midare" ? 0.75 : 1) : s.dmg; f.inv = Math.max(f.inv, 0.12);
    if (good) { z.n = Math.min(6, z.n + 1); z.nt = F.t; const up = s.many ** 0.8 + (0.1 + 0.13 * s.nori) * Math.min(5, z.n - 1); F.say("pluck", f.i, 1, z.n); biwa.ring(F, f, f.x, f.y, s.far2 * 1.75, d * 1.5 * up, { push: 8, w: s.size * 1.25, look: 2 }); if (s.midare) for (let k = 0; k < Math.min(3, z.n); k++) F.things.push({ k: "after", by: f.i, t: -0.13 * (k + 1), x: f.x, y: f.y, q: s.far2 * 1.2, d: d * 0.35, me: 1 }); f.rest = Math.min(f.rest, s.tap * (own === "midare" ? 0.45 : 0.55)); }
    else { z.n = Math.max(0, z.n - 2); F.say("pluck", f.i, 0, 0); biwa.ring(F, f, f.x, f.y, 2.3, d * 0.55, { push: 6 }); }
  },
  burst(F, f) { const cx = F.W / 2, cy = F.H / 2; for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU + 0.3; F.things.push({ k: "ghost", by: f.i, x: cx + Math.cos(a) * F.W * 0.34, y: cy + Math.sin(a) * F.H * 0.36, t: 0, m: 0, end: 4.6, live: 1, n: k * 0.09 }); } },
  thing(F, q, f, dt) {
    const s = f.s; if (q.k === "after") { if (q.t < 0) return; const [x, y] = q.me && f.alive ? [f.x, f.y] : [q.x, q.y]; biwa.ring(F, f, x, y, q.q, q.d, { kid: 1, echo: 0, look: q.big ? 2 : 1, ...(q.kid || q.big ? { back: 0 } : {}), ...(q.big ? { v: 8, w: 0.5, push: 10 } : {}) }); return 1; }
    if (!f.alive) return 1; const b = q.live ? 0.92 : s.beat; q.n = (q.n || 0) + dt; if (q.n >= b) { q.n -= b; q.m = F.t; if (q.live) F.wave(f, q.x, q.y, 3.4, 5.6 * F.tough, { kind: 8, push: 4, w: 0.34, look: 1 }); else biwa.ring(F, f, q.x, q.y, s.sty === "gakudan" ? s.far2 * 0.8 : 2.6, s.sty === "gakudan" ? D(F, f, 0.42) : 7.5 * F.pw, { back: 0, look: 1 }); } return q.t > q.end;
  },
  style: {
    yama: { k: [0.87, 0.91, -0.52], want: 2.8 },
    kyomon: { k: [1.17, 1.42, -0.04], abs: 0.34, want: 4, wild: 1, solo: 1, go: (F, f, s, z, e) => { const T = foe(F, f, 9.5); if (!T) return; e.w = (e.w || 0) + 1; F.r() < 0.5 && F.say("shot", f.i); for (let k = 0; k < (z ? 2 : 1); k++) F.shoot(f, f.x, f.y, to(f, T) + Math.sin(e.w * 0.9 + k * 2.4) * 1.15, 1, { ev: 21, kid: 1, bo: 0, nuke: 1, r: 0.22 * (s.size / 0.3), v: 6.6, h: 2.6, u0: 0.1, life: 1.8, d: D(F, f, 0.46 * (1 + 0.15 * s.wave2)) }); return 1; } },
    midare: { k: [2.34, 2.12, 0.07], want: 2.6, dash: 0, set: (s) => { s.beat *= 0.52; s.ch++; s.rest *= 0.5; } },
    gakudan: { k: [1.16, 1.17, -1.2], want: 3, solo: 1, each: (F, f, s, e, dt) => { const n = (2 + s.nokor) * (s.E.gakudan > 1 ? 2 : 1), L = ghosts(F, f, false); if (every(e, "gh", 0.75, dt, 0)) { if (L.length >= n) L[0].dead = true; F.things.push({ k: "ghost", by: f.i, x: f.x, y: f.y, t: 0, m: 0, end: 30, n: s.beat - (((Math.floor(F.t / s.beat) + 1) * s.beat - F.t) % s.beat) }); } } },
    daion: { k: [1.52, 1.25, -0.19], want: 4.4, set: (s) => { s.beat *= 2; } },
  },
  tick: {
    kyomon: (F, f, e, dt) => { if (every(e, "ky", 1.5, dt) && !biwa.word(F, f, f.s.E.kyomon > 1 ? 8 : 4, 6.5 * F.pw)) e.ky = 0.2; },
    midare: (F, f, e, dt) => { const s = f.s; if (s.sty === "midare") return; const k = Math.floor(F.t / s.beat + 0.5); if (e.mk === undefined) e.mk = k; if (k !== e.mk) { e.mk = k; F.wave(f, f.x, f.y, s.far2 * 0.9, 8 * F.pw, { w: s.size, wipe: s.keshi, look: 1 }); if (s.E.midare > 1) F.things.push({ k: "after", by: f.i, t: -0.16, x: f.x, y: f.y, q: s.far2 * 1.2, d: 8 * F.pw, me: 1 }); } },
    gakudan: (F, f, e, dt) => { const n = f.s.E.gakudan > 1 ? 4 : 2, L = ghosts(F, f, false); if (!every(e, "gg", 1.1, dt)) return; if (L.length >= n) L[0].dead = true; F.things.push({ k: "ghost", by: f.i, x: f.x, y: f.y, t: 0, m: 0, end: 30, n: 0 }); },
  },
  bot: { ult: 9, always: 1, rush: (F, p, b, q) => { const f = beat(F.t, q.s) * q.s.tap, off = Math.min(f, q.s.tap - f); if (q.d > q.s.far2 * 1.9) return 0; if (off < 0.15) return q.r() < 0.35 + 0.5 * (b.wary ?? 0.5); return q.scare && q.r() < 0.15; } },
};
