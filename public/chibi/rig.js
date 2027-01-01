// ちびの体を組む道具。部品は1回だけ絵にして、あとは動かして貼る
// 部品の絵は Pen で描く。(0,0) が付け根。墨の太いふちと、席の色のふちはここで付ける
import { INK, P, Pen, TAU } from "../paper.js";
import { mug } from "../leaders.js";
import { dye, read } from "../skin.js";
import { empty, give, shed } from "../spare.js";
const Z = 1.5, SUMI = 2, FUCHI = 5.4, PAD = 2.2, ICE = "rgba(140,222,255,.55)";
const sheet = (w, h) => Object.assign(document.createElement("canvas"), { width: Math.ceil(w), height: Math.ceil(h) });
const store = new Map(), tone0 = (c) => c; let mini; shed((hard) => { if (hard) { for (const s of store.values()) { give(s.c); if (s.alt) empty(s.alt); } store.clear(); } });
// 絵のまわりを r だけ太らせて、1色で塗る
const fat = (v, r, col) => { const c = sheet(v.width, v.height), g = c.getContext("2d"); for (let i = 0; i < 20; i++) g.drawImage(v, Math.cos((i / 20) * TAU) * r, Math.sin((i / 20) * TAU) * r); g.drawImage(v, 0, 0); g.globalCompositeOperation = "source-in"; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); return c; };
function bake(wear, fn, arg) {
  const D = dye(wear), pen = (g, z, x, y) => { g.setTransform(z, 0, 0, z, x, y); g.lineJoin = g.lineCap = "round"; const p = new Pen(g, D); p.bank = null; return p; }, N = 240;
  mini ||= sheet(N, N).getContext("2d", { willReadFrequently: true }); mini.setTransform(1, 0, 0, 1, 0, 0); mini.clearRect(0, 0, N, N); fn(pen(mini, 0.5, N / 2, N / 2), arg, wear);
  const d = new Uint32Array(mini.getImageData(0, 0, N, N).data.buffer); let x0 = N, y0 = N, x1 = 0, y1 = 0; for (let n = 0; n < d.length; n++) if (d[n]) { const x = n % N, y = (n / N) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < x0) x0 = y0 = x1 = y1 = N / 2; const x = (x0 - N / 2) * 2 - PAD, y = (y0 - N / 2) * 2 - PAD, v = sheet(((x1 - x0 + 1) * 2 + PAD * 2) * Z, ((y1 - y0 + 1) * 2 + PAD * 2) * Z), g = v.getContext("2d"); fn(pen(g, Z, -x * Z, -y * Z), arg, wear); if (arg === "奥") { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-atop"; g.fillStyle = "rgba(28,4,48,.34)"; g.fillRect(0, 0, v.width, v.height); }
  const c = fat(v, SUMI * Z, INK); c.getContext("2d").drawImage(v, 0, 0); return { c, x, y, w: c.width / Z, h: c.height / Z, alt: new Map() };
}
// how: 席の色(ふち。ひとまわり大きい紙)、"白"(被弾)、"氷"(凍り)
const RIM = Math.ceil(FUCHI + 0.6), other = (s, how) => {
  let c = s.alt.get(how); if (c) return c; if (how === "白" || how === "氷") { c = sheet(s.c.width, s.c.height); const g = c.getContext("2d"); g.drawImage(s.c, 0, 0); g.globalCompositeOperation = "source-atop"; g.fillStyle = how === "白" ? "rgba(255,255,255,.94)" : ICE; g.fillRect(0, 0, c.width, c.height); }
  else { const v = sheet(s.c.width + RIM * 2 * Z, s.c.height + RIM * 2 * Z); v.getContext("2d").drawImage(s.c, RIM * Z, RIM * Z); c = fat(v, FUCHI * Z, how); } s.alt.set(how, c); return c;
};
const cold = {}, chill = (c) => (cold[c] ||= `rgb(${read(c).slice(0, 3).map((v, n) => Math.round(v * 0.45 + [140, 222, 255][n] * 0.55)).join()})`);
// ふち込みの1枚。奥の部品と、頭と、持ち物に使う。neck: 首まわりのふちを消す(体とつながって見えるように)
const whole = (s, col, mode, neck) => { const k = `込${col}${mode}`; let c = s.alt.get(k); if (!c) { const rim = other(s, col); c = sheet(rim.width, rim.height); const g = c.getContext("2d"); g.drawImage(rim, 0, 0); if (neck) { g.globalCompositeOperation = "destination-out"; g.setTransform(Z, 0, 0, Z, (RIM - s.x) * Z, (RIM - s.y) * Z); g.fillRect(-200, 2, 400, 200); g.fillRect(-24, -10, 50, 40); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-over"; } g.drawImage(mode ? other(s, mode) : s.c, RIM * Z, RIM * Z); s.alt.set(k, c); } return c; };
let air; // 透けている時に、いちど全身を描く紙

export class Rig {
  // art: 部品の描き方。solo: ふち込みで貼る部品、inner: ふちの要らない部品(まわりに隠れる)、mode: ""(ふつう) "白" "氷"
  start(wear, kit, col, mode) { const D = dye(wear) || tone0; this.wear = wear; this.kit = kit; this.how = kit.how ||= Object.fromEntries([["kao", 3], ...(kit.solo || "").split(" ").map((k) => [k, 2]), ...(kit.inner || "").split(" ").map((k) => [k, 1])]); this.col = col; this.mode = mode; this.ink = mode === "白" ? "#f0eef0" : mode === "氷" ? "#50809a" : INK; this.L = []; this.m = [1, 0, 0, 1, 0, 0]; this.c = (c, main) => (mode === "白" ? "#fdfbfd" : mode === "氷" ? chill(D(c, main)) : D(c, main)); return this; }
  turn(x, y, r, sx, sy) { const [a, b, c, d, e, f] = this.m, C = Math.cos(r), S = Math.sin(r); return [(a * C + c * S) * sx, (b * C + d * S) * sx, (c * C - a * S) * sy, (d * C - b * S) * sy, a * x + c * y + e, b * x + d * y + f]; }
  // 中のものを、まとめて動かす
  at(x, y, r, fn, sx = 1, sy = sx) { const m = this.m; this.m = this.turn(x, y, r, sx, sy); fn(); this.m = m; }
  sprite(name, arg = "") { const k = `${this.wear}|${name}|${arg}`; let s = store.get(k); if (!s) { if (this.few !== undefined && this.few-- <= 0) return null; store.set(k, (s = bake(this.wear, this.kit.art[name], arg))); } return s; }
  put(name, x = 0, y = 0, r = 0, sx = 1, sy = sx, arg = "") { const s = this.sprite(name, arg); if (s) this.L.push([this.turn(x, y, r, sx, sy), s, this.how[name + arg] || this.how[name] || 0]); }
  // 部品の絵を、1回に1枚ずつ先に作る。pose(): 体を組む。few: いま作っていい枚数。足りない部品は飛ばす
  *warm(pose) {
    const need = []; for (;;) { this.few = 1; pose(); const short = this.few < 0, made = this.few < 1; this.few = undefined; if (!short) { need.push(...this.L); if (made) yield; break; } yield; }
    const col = this.col; for (const [, s, d] of need) if (s) { for (const how of d === 1 ? ["白"] : [col, "白"]) if (!s.alt.has(how)) { other(s, how); yield; } if (d > 1) for (const how of ["", "白"]) if (!s.alt.has(`込${col}${how}`)) { whole(s, col, how, d === 3); yield; } }
  }
  // うねるひも。d: 道、lays: [太さ, 色, 点線]を太い順に。先頭の太さに墨とふちが付く
  cord(d, lays) { this.L.push([this.m, null, typeof d === "string" ? P(d) : d, lays]); }
  // ふちの付かない絵
  raw(fn) { this.L.push([this.m, null, null, null, fn]); }
  // pass: 1 で席の色のふち、0 で絵、2 で影(ぜんぶの形)
  paint(g, pass) {
    const { col, mode } = this, { a: A, b: B, c: C, d: D, e: E, f: F } = g.getTransform(); g.lineJoin = g.lineCap = "round";
    for (const [m, s, d, lays, fn] of this.L) {
      if (pass && !s && !d || (s && pass === 1 && d)) continue; const [a, b, c1, d1, e, f] = m; g.setTransform(A * a + C * b, B * a + D * b, A * c1 + C * d1, B * c1 + D * d1, A * e + C * f + E, B * e + D * f + F);
      if (s) { if (pass || d > 1) g.drawImage(pass ? other(s, col) : whole(s, col, mode, d === 3), s.x - RIM, s.y - RIM, s.w + RIM * 2, s.h + RIM * 2); else g.drawImage(mode ? other(s, mode) : s.c, s.x, s.y, s.w, s.h); continue; }
      g.save(); if (lays) { const w = lays[0][0]; if (pass) { g.lineWidth = w + 7 + FUCHI * 2; g.strokeStyle = col; g.stroke(d); } else { g.lineWidth = w + 7; g.strokeStyle = this.ink; g.stroke(d); for (const [w, c, dash] of lays) { g.lineWidth = w; g.strokeStyle = this.c(c); if (dash) { g.lineCap = "butt"; g.setLineDash(dash); } g.stroke(d); } } }
      else fn(g, this.c);
      g.restore();
    }
    g.setTransform(A, B, C, D, E, F);
  }
  // 突進の残像。はじめの1コマの形を影にしておく
  trail(g, key, spots) {
    const k = `${this.wear}|影${key}|${this.col}`; let c = store.get(k); if (!c) { let x0 = 0, x1 = 0, y0 = 0, y1 = 0; for (const [[a, b, c, d, e, f], s] of this.L) if (s) for (const X of [s.x, s.x + s.w]) for (const Y of [s.y, s.y + s.h]) { x0 = Math.min(x0, a * X + c * Y + e); x1 = Math.max(x1, a * X + c * Y + e); y0 = Math.min(y0, b * X + d * Y + f); y1 = Math.max(y1, b * X + d * Y + f); } c = { x: x0 - 6, y: y0 - 6, w: Math.ceil(x1 - x0 + 12), h: Math.ceil(y1 - y0 + 12) }; c.c = sheet(c.w, c.h); const e = c.c.getContext("2d"); e.translate(-c.x, -c.y); this.paint(e, 2); store.set(k, c); }
    for (const [x, y, a] of spots) { g.globalAlpha = a; g.drawImage(c.c, x + c.x, y + c.y, c.w, c.h); }
  }
  // 半分透けた姿。重なりが透けないよう、紙に描いてから貼る
  veil(g, a) { air ||= sheet(450, 435); const e = air.getContext("2d"); e.setTransform(1, 0, 0, 1, 0, 0); e.clearRect(0, 0, 450, 435); e.setTransform(1.5, 0, 0, 1.5, 225, 345); this.paint(e, 1); this.paint(e, 0); g.globalAlpha *= a; g.drawImage(air, -150, -230, 300, 290); }
}
// 大きな絵の顔。z: 大きさ、cut: 残す所(大きな絵の座標)。arg: 鵺の顔の番号
export const kao = (z, cut) => (p, arg, wear) => { const { g } = p; g.save(); g.scale(z, z); if (cut) g.clip(P(cut)); g.drawImage(mug(wear + arg, "transparent", null, 1), -120, -180, 240, 230); g.restore(); };

// 2本の足。奥の足は少し暗い。x0 x1: 奥と手前の付け根
export const aruku = (R, C, y, x0, x1, name = "asi", big = 1) => { for (const [x, o, far] of [[x0, Math.PI, "奥"], [x1, 0]]) { const t = C.w + o; R.put(name, x, y, C.dash ? 0.5 + (o ? 0.35 : 0) : -Math.sin(t) * 0.72 * big * C.go * (0.3 + 0.7 * Math.abs(C.vx)), 1, 1 - C.go * Math.max(0, Math.cos(t)) * 0.34, far); } };

/* ---- 絵の下ごしらえ ---- */
// 大きな面。影と光を強めに付ける
export const men = (p, d, c, o) => p.s(d, c, { lw: 3, sh: 6, hi: 2.8, light: 0.6, dark: 0.5, grad: 0.24, ...o });
// こぶし。(0,0) がまんなか、先が +x
export const kobusi = (p, c, s = 1) => p.at(0, 0, 0, () => { men(p, "M-9 -7 C-4 -11 5 -10 9 -6 C12 -2 12 4 9 8 C4 11 -5 11 -9 8 C-12 3 -12 -3 -9 -7Z", c, { sh: 4 }); p.t("M8 -3 L1 -2 M9 2 L2 3", "rgba(40,4,30,.7)", 2, "in"); }, s);
// 炎。まんなかが (0,0)
export const hi = (p) => { men(p, "M0 14 C-12 15 -16 4 -11 -5 C-8 -11 -4 -13 -5 -25 C4 -19 6 -13 7 -8 C9 -11 10 -13 9 -18 C16 -9 17 7 11 12 C8 14 4 14 0 14Z", "#ff7a1a", { sh: 0, grad: 0, hi: 0 }); p.d("M0 13 C-9 13 -10 5 -7 -1 C-4 -6 -1 -7 -2 -14 C5 -8 5 -2 6 0 C8 0 8 -3 8 -5 C12 2 10 13 0 13Z", "#ffcf2e"); p.d("M0 12 C-5 12 -6 7 -3 3 C-1 0 1 0 1 -4 C5 1 7 5 5 9 C4 11 2 12 0 12Z", "#fffbe8"); };
export const moe = (R, x, y, z, t) => R.put("hi", x, y, Math.sin(t * 11) * 0.13, z * (1 + Math.sin(t * 17) * 0.07), z * (1 + Math.sin(t * 13 + 1) * 0.12));
// 目玉。r: 横の半分
export const me = (p, x, y, r, c, a = 0) => p.at(x, y, a, () => { p.f("M-10 0 C-5 -8 5 -8 10 0 C5 8 -5 8 -10 0Z", "#fff6ea", 2.4); p.d("M-4.6 0 A4.6 4.6 0 1 1 4.6 0 A4.6 4.6 0 1 1 -4.6 0Z", c); p.d("M0 -4 L1.6 0 L0 4 L-1.6 0Z", INK); }, r / 10);
