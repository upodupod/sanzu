// クラスと力の見本。取ったらどうなるかを、本物の計算でそのまま動かして見せる
import { Sparks } from "./art.js";
import { STYLE } from "./tama-style.js";
import { CARDS, CLASS, COMBO, Field, evos, gain } from "./tama-core.js";
import { Evo } from "./tama-evo-art.js";
import { paint, halo, slash, swirl, Floor } from "./tama-art.js";
import { KIN } from "./kin.js";
import { beat } from "./kin-biwa.js";
import { hand } from "./tama-kin-snd.js";
const floors = new Map(), HIT = ["tate", "mi", "niku", "kaeshi", "hajiki", "mamo", "harau", "niou", "fushi", "kagami", "mayu", "kab", "haji", "keshi", "okyo", "kata"], RUSH = ["maki", "kaeshi", "tobi", "fuku", "bai", "tame", "maku", "oro", "fubuki", "michi", "yomeiri", "shinsoku", "jiware", "kogara", "kie", "shime", "sui", "nuke2", "iwa", "nikai", "uruo", "shibu", "nori", "nagat", "tora", "hebid", "kumo2", "hoe", "takab", "kageb"], Q = { gun: 6, kama: 4.15, bomb: 5.6, rei: 5.1, ten: 5.5, tanu: 5.6, hebi: 4.3, kaji: 3.9, moku: 5.6, kapa: 5.7, biwa: 4, kubi: 5.3, nue: 3.7 }, NEAR = { kaji: 1.9, biwa: 1.5, nue: 2, hebi: 2.2 };
// 進化した姿の見本。材料を重ねきったところから始める
export const grown = (cls, k, col) => { const [a, b] = COMBO[k].need; return new Demo(cls, { [a]: CARDS[a].max, [b]: CARDS[b].max - 1 }, b, col, false, 0, [k]); };
export class Demo {
  // act: クラスの紹介。必殺も見せる
  constructor(cls, c, add, col, act, skin = 0, menu = Object.keys(COMBO)) { Object.assign(this, { skin: [skin], cls, c: add ? gain(c, add, menu) : c, add: /^[*!]/.test(add) ? add.slice(1) : add, act, evo: new Evo(), cols: [col, "#8b93a3"], acc: 0, last: 0, fx: new Sparks(), an: [], hurt: 0 }); { const old = evos(c), now = evos(this.c).find((k) => !old.includes(k)); if (now || add?.[0] === "!") this.add = this.up = now || add.slice(1); } this.reset(); }
  reset() {
    const a = this.add, k = this.cls; let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    this.x0 = a === "wa" ? 2.2 : k === "kama" ? (a === "tobi" || a === "nami" ? 1.1 : 2.45) : k === "ten" ? 1.4 : NEAR[k] || 1; this.x1 = a === "wa" ? 4.1 : a === "nami" ? 5.4 : a === "tobi" ? 5.7 : a === "hiki" ? 5.1 : HIT.includes(a) ? 6 : a === "jirai" ? 4.4 : Q[k]; if (this.up) { this.x0 = k === "kama" ? 2.7 : 2; this.x1 = Math.min(5.9, Math.max(this.x1, k === "kama" ? 4.5 : 5.4)); if (KIN[k]) { this.x0 = 2; this.x1 = 2 + Math.max(1.3, Math.min(3.6, STYLE[a]?.want || 3)); } }
    this.f = new Field({ w: 7, h: 5, graves: a === "nuke" ? [[3, 1], [3, 2], [3, 3]] : [], who: [{ cls: k, cards: this.c }, { cls: "gun", cards: a === "sude" ? { wa: 3 } : a === "modo" && !this.c.fue ? { wa: 1 } : {} }], spots: [[this.x0, 2.5], [this.x1, 2.5]], rnd, hearts: false });
    const [p, q] = this.f.p; q.cd = a === "tate" ? 0.9 : HIT.includes(a) ? 0.4 : 1e9; q.s.dmg = 9; p.cd = 0.15; if (["chi", "ikari"].includes(a)) p.hp = p.max * 0.25; if (a === "mi" || a === "fushi") p.hp = 14; this.did = 0; this.T = 0; this.nx = this.act ? 1.7 : 0.7; this.rings = []; this.gales = []; this.cuts = [];
  }
  step(dt) {
    const f = this.f, [p, q] = f.p, t = (this.T += dt), a = this.add, k0 = this.cls, wind = k0 === "hebi", still = ["wa", "mi", "chi"].includes(a) || (this.cls === "kama" && a !== "ashi" && a !== "hiashi"); if (t > (a === "mi" || a === "fushi" ? 4 : this.act ? 7.2 : 6) || !p.alive) return this.reset();
    const sw = (o, r) => (o.y > 2.5 + r ? (o.up = 1) : o.y < 2.5 - r ? (o.up = 0) : 0, (o.a = o.up ? -Math.PI / 2 : Math.PI / 2)); if (still) p.a = null; else if (a === "jirai") { p.lf = p.x > 5 ? 1 : p.x < 1.4 ? 0 : p.lf; p.a = p.lf ? Math.PI : 0; } else if ((a === "ashi" || a === "hiashi")) { p.lf = p.x > 4.2 ? 1 : p.x < 1.4 ? 0 : p.lf; p.a = p.lf ? Math.PI : 0; } else if (k0 === "hebi" && a !== "nuke2") { const w = Math.atan2(q.y - p.y, q.x - p.x), d = Math.hypot(q.x - p.x, q.y - p.y); p.a = w + 1.57 * Math.min(1.12, 1.55 / d); } else if (k0 === "kapa" && !(this.up && !["bakufu"].includes(a)) && t % 2.6 < 1.7) p.a = null; else sw(p, 0.8);
    sw(q, a === "oi" || a === "hane" ? 1.7 : 1.1); q.v = a === "wa" || this.cls === "kama" ? 1.2 : 2.2; if (a !== "ashi" && a !== "hiashi") p.v = wind ? 4.4 : 2; if (wind) q.v = 0.8; if (a === "jirai") { p.cd = 9; p.mine = Math.min(p.mine, 0.75); }
    if ((this.act || (RUSH.includes(a) && (!this.up || !STYLE[a] || STYLE[a].dash)) || (this.up && STYLE[a]?.dash)) && t > this.nx && (k0 !== "biwa" || beat(f.t, p.s) * p.s.beat < 0.03)) { this.nx = t + (this.act ? 9 : a === "tame" ? 0.05 : a === "tobi" ? 0.45 : 1.8); const y = p.a; p.a = Math.atan2(q.y - p.y, q.x - p.x); if (f.rush(0) && this.act) this.fx.word(3.5, 1.05, CLASS[this.cls].act, "#fff", 0.72); p.a = y; }
    if (this.act && !this.did && t > 4) { this.did = 1; p.ou = 1; f.burst(0); this.fx.word(3.5, 1.05, `奥義 ${CLASS[this.cls].ult[0]}`, "#ffd21f", 0.66); }
    q.hp = q.max; q.po = Math.min(q.po, 5); q.alive = true; f.step(dt); if (q.kx && this.cls !== "bomb" && a !== "hiki") q.kx *= 0.8; q.x += (this.x1 - q.x) * dt * 2; if (p.dash <= 0 && !wind && !(k0 === "nue" && t < 3.6) && !["jirai", "ashi", "hiashi"].includes(a)) { p.x += (this.x0 - p.x) * dt * (this.cls === "kama" ? 3 : 1.5); if (still) p.y += (2.5 - p.y) * dt * 3; }
    for (const e of f.ev) { const w = hand(e); if (w >= 0) (this.an[w] ||= {}).kick = 1; this.evo.kin.hear(e, this.cols) || this.evo.hear(e, this.cols); }
    for (const [k, x, y, r, z] of f.ev) {
      if (k === "blast") { this.fx.burst(x, y, "#ffb545", 9, 4, 0.12); this.rings.push([x, y, r, 0.25]); } if (k === "gale") { this.gales.push({ x, y, r, t: 0, col: this.cols[z] }); this.fx.burst(x, y, "#fff", 8, 6, 0.1); } if (k === "reap") for (let n = 0; n < 5; n++) this.fx.burst(this.x0 + n * 1.2, 2.5, "#fff", 5, 5, 0.12); if (k === "pop") this.fx.burst(x, y, this.cols[r], 4, 2.4, 0.07); if (k === "live") this.fx.burst(p.x, p.y, "#fff", 22, 5, 0.13); if (k === "guard" && x === 0) this.fx.burst(p.x, p.y, "#ffe9a8", 12, 4, 0.1);
      if (k === "cut") this.cuts.push({ x: f.p[x].x, y: f.p[x].y, a: y, q: r, full: z, col: this.cols[x], t: 0.2 }); if (k === "shot" || k === "lob") (this.an[x] ||= {}).kick = 1; if (k === "hit" && x === 1) this.hurt = 0.08; if (k === "hit" && x === 1 && ["dai", "ikari"].includes(a)) this.fx.word(q.x + 0.3, q.y - 0.8, y, "#fff", 0.35 + y / 60);
    } f.ev = [];
  }
  draw(cv, now, dpr = Math.min(2, devicePixelRatio || 1)) {
    const w = cv.clientWidth || cv.width, h = cv.clientHeight || cv.height; if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); } const dt = Math.min(0.05, this.last ? (now - this.last) / 1000 : 0); this.last = now; this.acc += dt; while (this.acc > 1 / 60) { this.step(1 / 60); this.acc -= 1 / 60; }
    const g = cv.getContext("2d"), k = Math.max(cv.width / 7, cv.height / 5); g.setTransform(k, 0, 0, k, (cv.width - 7 * k) / 2, (cv.height - 5 * k) / 2); this.show(g, now / 1000, dt);
  }
  // 別の絵の中に、小さな画面として描く
  into(g, w, h, now, dt) { this.acc = Math.min(0.1, this.acc + dt); while (this.acc > 1 / 60) { this.step(1 / 60); this.acc -= 1 / 60; } const k = Math.max(w / 7, h / 5); g.save(); g.beginPath(); g.rect(0, 0, w, h); g.clip(); g.translate((w - 7 * k) / 2, (h - 5 * k) / 2); g.scale(k, k); this.show(g, now, dt); g.restore(); }
  show(g, time, dt) {
    const f = this.f, sc = Math.max(12, Math.ceil(g.getTransform().a / 12) * 12), key = sc; let floor = floors.get(key); if (!floor) floors.set(key, (floor = new Floor(7, 5, "haka", sc, true))); this.hurt -= dt; const bar = ["chi", "niku", "mi", "ikari", "mamo"].includes(this.add); this.evo.step(dt); paint(g, { demo: 1, evo: this.evo, floor, an: this.an, w: 7, h: 5, world: f, cols: this.cols, skin: this.skin, t: f.t, me: 0, king: -1, graves: [...f.g].map((c) => [c % 7, Math.floor(c / 7)]), things: f.things, pools: f.pools, mines: f.mines.map((m) => ({ ...m, on: m.t > 0.7 })), lobs: f.lobs, lanes: f.lanes, men: f.men.map((m) => { const q = f.p[1 - m.by]; return { ...m, rush: m.rush > 0, h: m.air > 0 ? 4 * (m.air / 0.42) * (1 - m.air / 0.42) * 1.7 : 0, f: Math.atan2(q.y - m.y, q.x - m.x) }; }), st: f.p.map((p) => p.s), b: f.b, who: f.p.map((p) => ({ i: p.i, x: p.x, y: p.y, dummy: p.i === 1 && p.cd > 1e6, flash: p.i ? this.hurt : 0, f: p.i ? Math.PI : p.dash > 0 ? p.da : ["ashi", "hiashi", "jirai"].includes(this.add) ? p.f : 0, run: p.a !== null, dash: p.dash > 0, z: p.z, po: p.po > 0, slow: p.slow, inv: p.inv > 0, sh: p.sh, s: p.s, max: p.max, swing: this.cuts.reduce((n, c) => (p.i === 0 ? Math.max(n, c.t) : n), 0), hp: bar && !p.i ? p.hp : undefined })) }, time, dt);
    this.cuts = slash(g, this.cuts, dt); this.gales = swirl(g, this.gales, dt); this.rings = halo(g, this.rings, dt); this.fx.draw(g, dt);
  }
}
