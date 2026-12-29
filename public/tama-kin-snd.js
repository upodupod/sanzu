// あとから加わったリーダーの技の、音とゆれと文字。1行が1つの出来事で、絵は tama-kin-art.js
// q.s(音, x, y, だれの技, 大きさ, 高さ, 間隔, ゆれ)。q.p は、場所のかわりに人を渡す。q.w(人, 文字, 色, 大きさ) は頭の上の文字
const FORM = ["猿", "虎", "蛇"];
const SND = {
  smoke: (q, x, y, r, by) => q.s("poof", x, y, by, 0.8, 1.05, 90), swap: (q, i, x, y) => { q.p("poof", i, 1, 0.85, 60, 0.3); q.s("blast", x, y, i, 0.6, 1.2, 80); }, paw: (q, x, y, r, by) => { q.s("thud", x, y, by, 1, 0.8, 90, 0.5); q.s("blast", x, y, by, 0.5, 0.7); q.stain(x, y, r * 0.5); },
  hang: (q, x, y, r, by) => q.s("gust", x, y, by, 0.6, 0.6), bell: (q, x, y, r, by) => { q.s("bell", x, y, by, 1, 1, 200, 0.7); q.stain(x, y, r * 0.6); }, maw: (q, x, y, r, by) => { q.s("bite", x, y, by, 1, 0.62, 70, 0.4); q.s("rock", x, y, by, 0.7, 1, 110); }, nip: (q, x, y, r, by) => q.s("bite", x, y, by, 0.8, 1.1, 70, by === q.me ? 0.14 : 0), fang: (q, x, y, x1, by) => q.s("bite", x, y, by, 0.8, 1.2, 80),
  bind: (q, i, by) => { q.p("coil", i, 1, 1, 90, i === q.me || by === q.me ? 0.35 : 0); if (i === q.me) q.w(i, "締められた", "#ff8fb0"); }, squeeze: (q, i) => q.p("coil", i, 0.9, 0.8), eat: (q, i, o) => { q.p("bite", i, 1, 0.6, 90, 0.5); q.w(o, "丸のみ", "#ff8fb0", 1); },
  heave: (q, i) => q.p("swing", i, 0.7, 0.62), clang: (q, i) => q.p("block", i, 0.6, 1.2, 120), knock: (q, x, y) => { q.s("maul", x, y, -1, 0.9, 1.15, 90, 0.3); q.stain(x, y, 0.4); }, crumble: (q, x, y, by) => { q.s("rock", x, y, by, 0.7, 1.15, 80, 0.12); }, rise2: (q, x, y, r, by) => q.s("rock", x, y, by, 0.9, 0.85, 90, 0.2),
  hammer: (q, x, y, r, by) => q.s("gust", x, y, by, 1, 0.5), drop: (q, x, y, r, by) => q.s("gust", x, y, by, 0.7, 0.55), quake: (q, x, y, r, by) => { const big = r > 2.5; q.s("maul", x, y, by, big ? 1.2 : 0.75, big ? 0.72 : 1, 90, big ? 1 : 0.24); if (big) q.s("bolt", x, y, by, 0.6, 0.6); q.stain(x, y, r * 0.45); }, meteor: (q, x, y, r, by) => { q.s("blast", x, y, by, 1.1, 0.6, 90, 0.65); q.s("flame", x, y, by); q.stain(x, y, r * 0.6); },
  eye: (q, x, y, by) => q.s("eye", x, y, by, 0.7), glint: (q, i) => q.p("ray", i, 1, 0.9, 70, 0.2), gaze: (q, i) => { q.p("eye", i, 1, 0.55, 90); q.p("ray", i, 0.9, 0.55, 90, 0.3); }, ray: (q, x, y, r, by) => { q.s("ray", x, y, by, 0.9, 0.75, 55, 0.26); q.stain(x, y, 0.35); },
  draw: (q, i) => i === q.me && q.p("sip", i, 0.35, 1.25, 260), jet: (q, x, y, x1, by, y1, w) => q.s("jet", x, y, by, 0.6 + w * 0.7, 1.35 - w * 0.55, 70, w > 0.4 ? 0.34 : 0.08), dive: (q, x, y, by) => q.s("splash", x, y, by, 0.9, 0.9), splash: (q, x, y, r, by) => q.s("splash", x, y, by, 0.8, 1.1, 90, r > 1.2 ? 0.3 : 0.1), slam: (q, x, y, by) => q.s("ram", x, y, by, 1, 0.9, 90, 0.55), palm: (q, i) => q.p("thud", i, 0.9, 1.25, 60), tide: (q, side, gap, r, by) => { q.all("tide", 1); q.quake(0.7); },
  wave: (q, x, y, r, by, v, back, w, look) => look !== 1 && look !== 2 ? 0 : q.s("biwa", x, y, by, 0.4, look > 1 ? 0.5 : 1.33, 110), pluck: (q, i, good, n) => { if (good) { q.p("strum", i, 1, 1 + Math.min(5, n) * 0.06, 90, 0.3); if (i === q.me) q.w(i, n > 1 ? `${n}連拍` : "ぴったり", "#ffd21f", Math.min(1.1, 0.75 + n * 0.06)); } else { q.p("biwa", i, 0.8, 0.7); if (i === q.me) q.w(i, "ずれた", "#b9c4ff", 0.6); } },
  reach: (q, i) => q.p("swing", i, 0.55, 1.35, 90), lop: (q, x, y, by) => q.s("poof", x, y, by, 0.9, 1.2, 60), toss: (q, i, o, x, y) => { q.s("ram", x, y, i, 1, 0.8, 90, 0.5); q.stain(x, y, 0.7); },
  form: (q, i, m) => { q.p("morph", i, 1, [1.1, 0.9, 1.25][m], 60, i === q.me ? 0.25 : 0); }, claw: (q, x, y, a, by) => q.s("slash", x, y, by, 0.9, 0.85, 60), leap: (q, x, y, a, by) => q.s("dash", x, y, by, 0.8, 0.9), howl: (q, x, y, by) => { q.all("howl", 1); q.quake(0.6); }, arc: (q, x, y, x1, by) => q.s("bolt", x, y, by, 0.5, 1.5, 110, 0.12), zap: (q, i) => q.p("ray", i, 0.5, 1.5, 120),
};
export const ring = (e, q) => SND[e[0]]?.(q, ...e.slice(1));
// 出来事から、武器を振る人を引く
const HAND = { heave: 1, reach: 1, gaze: 1, palm: 1, pluck: 1, leap: 4, jet: 4, claw: 6 };
export const hand = (e) => { const k = HAND[e[0]]; return k && e[k] >= 0 ? e[k] : -1; };
// ふつうの攻撃の音。ここに無いリーダーは shot
export const VOICE = { ten: ["plume"], tanu: ["plume", 0.9], hebi: ["flame", 1.3, 0.5], kaji: ["maul", 1.3, 0.5], moku: ["ray", 1.15, 0.7], kapa: ["jet", 1.3, 0.6], biwa: ["biwa"], kubi: ["swing", 1.4, 0.5], nue: ["dash", 1.2, 0.8] };
export { FORM };
