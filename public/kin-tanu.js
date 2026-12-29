// 隠神(いぬがみ)。化け狸の大将。葉っぱの手裏剣を、自分そっくりの偽物といっしょに撃つ
// 偽物は敵の攻撃を引きつける(near や aim が、本物と偽物のうち近い方をねらう)。m.run: 走り回る偽物、m.kami: 自爆役、m.big: 大入道
import { D, R, TAU, every, fan, far, foe, have, lead, to, turn } from "./kin-lib.js";
const mine = (F, f, ok = (m) => !m.run) => F.men.filter((m) => m.by === f.i && m.k === 1 && !m.dead && ok(m)), LEAF = { ev: 14, life: 1.15 };
const body = (F, f, o = {}) => { const a = F.r() * TAU, [x, y] = F.open(f.x + Math.cos(a) * 0.7, f.y + Math.sin(a) * 0.7); return F.put(f, 1, x, y, { hp: 26 * F.pw * (1 + 1.3 * f.s.kab), max: 1, ...o }); };
const slide = (F, m, x, y, v, dt) => { const d = Math.hypot(x - m.x, y - m.y), l = Math.min(1, (v * dt) / (d || 1)), ox = m.x, oy = m.y; [m.x, m.y] = F.open(m.x + (x - m.x) * l, m.y + (y - m.y) * l); m.vx = (m.x - ox) / dt; m.vy = (m.y - oy) / dt; };
const volley = (F, f, q, T, d, k = 1, o = {}) => { const l = (far(T, q) / f.s.v) * F.r() * 0.95, a = Math.atan2(T.y + T.vy * l - q.y, T.x + T.vx * l - q.x); for (const w of fan(f.s.shots, 0.2)) F.shoot(f, q.x, q.y, a + w, k, { ...LEAF, h: f.s.oi, d: d ?? f.s.dmg * k, r: f.s.size, ...(f.s.thaze ? { on: "tanu" } : 0), ...o }); return a; };
export const tanu = {
  cls: { name: "隠神", role: "木の葉", bars: [4, 3, 3], text: "偽物といっしょに撃つ", act: "入替", note: "偽物と入れ替わり、元の場所を爆破", hp: 114, spd: 4.5, rest: 2.8, want: 3.9, ult: ["八百八狸", "偽物8人が走って自爆"] },
  cards: { bun: ["偽物が増える", 3], sen: ["葉っぱが増える", 3], modo2: ["偽物がすぐ戻る", 2], baku: ["倒れた偽物が爆発", 2], kab: ["偽物が弾をかばう", 1], kie: ["入替の爆発が大きい", 2], oiha: ["葉っぱが追いかける", 2] },
  combo: {
    jibaku: { need: ["bun", "baku"], name: "道連れ狸", text: "偽物の爆発が大きい" }, arashi2: { need: ["sen", "haya"], name: "木枯れ", text: "4回ごとに全方向へ葉っぱ" }, shinshutsu: { need: ["kie", "tame"], name: "雲隠れ", text: "入替の爆発から葉っぱが散る" },
    nyudo: { need: ["kab", "modo2"], name: "仁王狸", text: "偽物が3倍しぶとい" }, haze: { need: ["oiha", "dai"], name: "化け葉", text: "刺さった葉っぱが爆ぜる" },
  },
  evo: {
    jibaku: ["自爆隊", "自爆する偽物が走り続ける", "爆発が2倍の広さ", "偽物が全員、敵を追う自爆役に"], arashi2: ["木の葉嵐", "葉っぱの渦が広がり続ける", "渦が2倍", "全員で葉っぱの渦をまき散らす"], shinshutsu: ["神出鬼没", "入替で偽物が全員爆発", "入替が2倍早くたまる", "入替の連発。消えた所が次々と爆発"],
    nyudo: ["大入道", "巨大な手が敵をつぶす", "手が2倍の大きさ", "偽物が合体。巨大な狸が前に立つ"], haze: ["葉隠れの術", "葉っぱが刺さるほど大爆発", "爆発が2倍の広さ", "葉っぱを刺しためて、一気に爆破"],
  },
  set: (n, fast, dai) => ({ shots: 1 + n("sen"), cd: 0.86 * fast, dmg: 19 * 1.24 ** dai * 0.84 ** n("sen"), size: 0.2 * 1.32 ** dai, v: 8, oi: n("oiha") ? 0.5 + 0.7 * n("oiha") : 0, dolls: 1 + n("bun"), back2: 5.2 * 0.6 ** n("modo2"), baku: n("baku"), kab: n("kab") * (n("modo2") ? 2 : 1), kie: n("kie"), wild: n("oiha") > 1 }),
  init: () => ({ b: 0, m: 0 }),
  each(F, f, s, dt) {
    const L = mine(F, f); if (L.length < s.dolls) { if ((f.z.b -= dt) <= 0) { f.z.b = s.back2; body(F, f, s.kami ? { kami: 1, life: 14 } : {}); } } else f.z.b = s.back2; if (F.t < 0.1) while (mine(F, f).length < s.dolls && body(F, f, s.kami ? { kami: 1, life: 14 } : {})); // 始まった時からそろっている
    if (f.z.st) for (const i in f.z.st) { const q = f.z.st[i], o = F.p[i]; if ((q.t -= dt) <= 0 || q.n >= 9) { delete f.z.st[i]; if (o.alive) { const own = s.sty === "haze", z = s.E.haze > 1; F.blast(o.x, o.y, (0.95 + 0.07 * q.n) * (z ? 1.7 : 1), (own ? D(F, f, 0.42) : (s.E.haze ? 4.5 : 2.6) * F.pw) * q.n, f, 5, 0, "smoke"); } } }
  },
  hit(F, b, f, o) { const q = ((f.z.st ||= {})[o.i] ||= { n: 0, t: 0 }); q.n++; q.t = 0.75; },
  go(F, f, s) {
    const T = F.aim(f); if (!T || far(T, f) > 8.4) return; f.aim = volley(F, f, f, T); F.say("shot", f.i); f.n++; for (const m of mine(F, f, () => true)) { const q = F.near(f.i, m.x, m.y); if (q && far(q, m) < 8.4) { volley(F, f, m, q, undefined, 1, { d: s.dmg * 0.42 }); m.kick = 1; } }
    if (s.arashi2 && f.n % 4 === 0) for (let k = 0; k < 10; k++) F.shoot(f, f.x, f.y, (k / 10) * TAU, 0.55, { ...LEAF, kid: 1 }); return 1;
  },
  man(F, m, f, s, dt) {
    const T = F.near(f.i, m.x, m.y); if (m.run || m.kami) {
      if (!T) return; const d = far(T, m), a = to(m, T) + Math.sin(F.t * 7 + m.id) * (d > 2 ? 0.7 : 0.2), v = m.run ? 6.6 : 5.4 + (s.E.jibaku ? 0.6 : 0); slide(F, m, m.x + Math.cos(a), m.y + Math.sin(a), m.t < 0.25 && m.run ? 9 : v, dt); m.f = a;
      if (d < 0.85 && T.dash <= 0) { m.dead = true; tanu.fall(F, m, f); } return;
    }
    const a = T ? to(f, T) : f.f, L = mine(F, f), k = L.indexOf(m), g = m.big ? [Math.min(1.7, T ? far(T, f) * 0.6 : 1.7), 0] : s.kab ? [1.15, (k - (L.length - 1) / 2) * 0.85] : [-0.15, (k % 2 ? -1 : 1) * (1.15 + 0.95 * (k >> 1))]; m.f = a;
    slide(F, m, f.x + Math.cos(a) * g[0] - Math.sin(a) * g[1], f.y + Math.sin(a) * g[0] + Math.cos(a) * g[1], m.big ? 5.5 : 8, dt);
  },
  fall(F, m, f) {
    const s = f.s; f.z.b = Math.min(f.z.b, s.back2); if (m.run) return F.blast(m.x, m.y, 1.25, 6.3 * F.tough, f, 6, 8, "smoke"); if (m.kami) return F.blast(m.x, m.y, 1.2 * (s.E.jibaku > 1 ? 1.7 : 1), s.sty === "jibaku" ? D(F, f, 1.1) : 12 * F.pw * (m.aid || 1), f, 6, 2, "smoke");
    if (s.baku) F.blast(m.x, m.y, 1.05 + 0.15 * s.baku + (s.jibaku ? 0.35 : 0), (6 + 5 * s.baku) * (s.jibaku ? 1.35 : 1), f, 5, 2, "smoke");
  },
  // 入れ替わる相手: 指の向きにいる偽物。いなければ3ます先へ化けて出る
  rush(F, f, s) {
    const a = f.a ?? f.f, L = mine(F, f, (m) => !m.big), m = L.sort((p, q) => Math.cos(to(f, q) - a) * far(q, f) - Math.cos(to(f, p) - a) * far(p, f))[0], x = f.x, y = f.y, ok = m && far(m, f) > 2.2 && Math.cos(to(f, m) - a) > 0.3, q = 1.45 * (1 + 0.32 * s.kie), boom = (x, y, k) => F.blast(x, y, q * k, 20 * (1 + 0.38 * s.kie) * k, f, 9, 2, "smoke");
    [f.x, f.y] = ok ? [m.x, m.y] : F.open(f.x + Math.cos(a) * 3.3, f.y + Math.sin(a) * 3.3); f.inv = Math.max(f.inv, 0.22); f.gt = 0.4; F.say("swap", f.i, x, y); if (ok) { m.dead = true; f.z.b = Math.min(f.z.b, 1); } boom(x, y, 1);
    if (s.shinshutsu) for (let k = 0; k < 8; k++) F.shoot(f, x, y, (k / 8) * TAU, 1, { ...LEAF, kid: 1, d: 5 * F.pw }); if (s.E.shinshutsu) for (const m of mine(F, f)) { if (m.big) continue; m.dead = true; f.z.b = Math.min(f.z.b, 0.5); F.blast(m.x, m.y, 1.5, s.sty === "shinshutsu" ? D(F, f, 0.8) : 11 * F.pw, f, 6, 2, "smoke"); }
  },
  burst(F, f, T, a) { for (let k = 0; k < 8; k++) { const w = a + (k / 8) * TAU, [x, y] = F.open(f.x + Math.cos(w) * 0.8, f.y + Math.sin(w) * 0.8); F.put(f, 1, x, y, { run: 1, life: 4.5, hp: 40 * F.pw, t: 0 }); } F.say("smoke", f.x, f.y, 2, f.i); },
  style: {
    jibaku: { k: [0.76, 0.44, -0.15], want: 4.6, set: (s) => { s.dolls += 1; s.kami = 1; s.back2 *= 0.24; } },
    arashi2: { k: [4.22, 2.21, -0.27], cd: 0.17, want: 2.7, go: (F, f, s, z, e) => { if (!foe(F, f, 6.4)) return; e.o = (e.o || 0) + 0.47; if (F.r() < 0.4) F.say("shot", f.i); for (const q of [f, ...mine(F, f)]) for (let k = 0; k < (z ? 2 : 1); k++) F.shoot(f, q.x, q.y, e.o * (q === f ? 1 : -1) + k * Math.PI, 1, { ...LEAF, kid: 1, h: 0.4 * s.oi, d: D(F, f, (q === f ? 0.34 : 0.17) * s.shots ** 0.5), r: s.size, v: 6.8, life: 0.95 }); return 1; } },
    shinshutsu: { k: [0.24, 0.15, 1.2], cd: 1.1, want: 3, dash: 1, set: (s) => { s.ch++; s.rest *= 0.52; s.back2 *= 0.5; }, go: (F, f, s) => tanu.go(F, f, s) },
    nyudo: { k: [0.89, 1.24, 1.2], cd: 1.05, want: 3, set: (s) => { s.dolls = 0; }, each: (F, f, s, e, dt) => { const m = mine(F, f, (m) => m.big)[0]; if (m) { e.b = 3.2; return; } if ((e.b = (e.b ?? 0) - dt) <= 0) body(F, f, { big: 1, hp: 150 * F.pw }); }, go: (F, f, s, z) => { const m = mine(F, f, (m) => m.big)[0], T = m && F.near(f.i, m.x, m.y); if (!T || far(T, m) > (z ? 4.4 : 3.3)) return; F.say("lob", f.i); F.late.push({ t: 0.2, x: T.x + T.vx * 0.12, y: T.y + T.vy * 0.12, r: (z ? 2 : 1.25) * (s.size / 0.2) ** 0.4, d: D(F, f, 1.15 * s.shots ** 0.4), by: f.i, look: "paw", v: 10 }); return 1; } },
    haze: { k: [0.47, 0.6, 0.49], cd: 0.62, want: 4, go: (F, f, s) => { const T = foe(F, f, 8, 1); if (!T) return; const a = lead(F, f, T, 10); F.say("shot", f.i); for (const q of [f, ...mine(F, f)]) for (const w of fan(s.shots, 0.13)) F.shoot(f, q.x, q.y, (q === f ? a : to(q, T)) + w, 1, { ...LEAF, d: D(F, f, 0.12), r: s.size, v: 10, h: s.oi, on: "tanu" }); return 1; } },
  },
  tick: {
    jibaku: (F, f, e, dt) => { if (f.s.sty !== "jibaku" && every(e, "j", 2.5, dt) && F.near(f.i, f.x, f.y)) body(F, f, { kami: 1, life: 6, run: 0, aid: F.pw / ((F.tough / 1.4) ** 0.5) }); },
    arashi2: (F, f, e, dt) => { if (f.s.sty === "arashi2" || !every(e, "a", 0.3, dt) || !foe(F, f, 6)) return; e.w = (e.w || 0) + 0.7; for (let k = 0; k < (f.s.E.arashi2 > 1 ? 4 : 2); k++) F.shoot(f, f.x, f.y, e.w + (k * TAU) / (f.s.E.arashi2 > 1 ? 4 : 2), 1, { ...LEAF, kid: 1, h: 0, d: 5 * F.pw, r: 0.2, v: 6.5, life: 0.9 }); },
    nyudo: (F, f, e, dt) => { if (f.s.sty === "nyudo" || !every(e, "n", 2.5, dt)) return; const T = foe(F, f, 6), z = f.s.E.nyudo > 1; if (!T) return void (e.n = 0.2); const x = T.x + T.vx * 0.25, y = T.y + T.vy * 0.25; F.say("aim", x, y, z ? 2 : 1.3, f.i, 0.45); F.late.push({ t: 0.45, x, y, r: z ? 2 : 1.3, d: 16 * F.pw, by: f.i, look: "paw", v: 9 }); },
  },
  bot: { ult: 9, sight: 1, rush: (F, p, b, q) => { if (q.scare || (q.d < 1.8 && q.r() < 0.4)) { p.a = q.to + Math.PI + (q.r() - 0.5) * 1.6; return 1; } return q.s.sty === "shinshutsu" && q.d < 3 && q.r() < 0.3; } },
};
