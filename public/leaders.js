// 両方のゲームのリーダー。はじめの5人の絵と、動かし方。関節と、風になびく髪や布を持つ切り絵。白いふちを付けて、どの背景でも前に出す
// 座標: 足もとが (0,0)、上がマイナス、右を向いている。背の高さはおよそ330
import { dye, kin } from "./skin.js";
import { Pen, Dry, clamp, ease } from "./paper.js";
import { empty, give, shed } from "./spare.js";
import { oni } from "./who/oni.js";
import { kitsune } from "./who/kitsune.js";
import { mukuro } from "./who/mukuro.js";
import { kumo } from "./who/kumo.js";
import { tengu } from "./who/tengu.js";
import { tanu } from "./who/tanu.js";
import { hebi } from "./who/hebi.js";
import { kaji } from "./who/kaji.js";
import { moku } from "./who/moku.js";
import { kapa } from "./who/kapa.js";
import { biwa } from "./who/biwa.js";
import { kubi } from "./who/kubi.js";
import { nue, FORM } from "./who/nue.js";
const WHO = { oni, kitsune, mukuro, kumo, tengu, tanu, hebi, kaji, moku, kapa, biwa, kubi, nue };
// リーダーではない者の絵を足す。正面を向いているので、踏みこみは前後の大きさで見せる
export const enlist = (art, aim) => { for (const k in art) if (!WHO[k]) { WHO[k] = Object.assign(art[k], { front: 1 }); AIM[k] = aim[k]; } };

export const artOf = (cls) => WHO[cls]; // 立体に起こす時に使う
// 動き。act で始め、draw のたびに進む
const LONG = { atk: 0.42, guard: 0.6, hurt: 0.45, cast: 0.6, ult: 0.95, win: 9e9, die: 9e9 };
export class Fighter {
  constructor(id) { const cls = kin(id); this.id = id; this.cls = cls; this.R = WHO[cls].ropes(); this.t = Math.random() * 9; this.a = null; this.k = 0; this.low = 0; this.was = 0; this.rest = 0; this.pose = { lean: 0, arm: 0, crouch: 0, head: 0, br: 0, rage: 0, dx: 0, dy: 0, rot: 0 }; }
  get wide() { return WHO[this.cls].wide; } // 長い持ち物のあるリーダーだけ。大きく写す画面での置き方
  act(a) { if (this.a === "die" || (this.a === "win" && a !== "die")) return; if (this.a === "ult" && this.k < 0.7 && a !== "die") return; this.a = a; this.k = 0; }
  aim() {
    const k = this.k, o = { lean: 0, arm: 0, crouch: 0, head: 0, rage: this.low * 0.35, dx: 0, dy: 0, rot: 0, mouth: false, flash: null };
    if (this.a === "atk") { const w = clamp(k / 0.1), s = clamp((k - 0.1) / 0.07), b = clamp((k - 0.24) / 0.18); o.lean = (-0.5 * w + 2.2 * ease(s)) * (1 - ease(b)); o.arm = (-0.7 * w + 1.55 * ease(s)) * (1 - ease(b)); o.dx = (-8 * w + 54 * ease(s)) * (1 - ease(b)); o.mouth = true; o.rage = 0.6 * (1 - b); }
    else if (this.a === "guard") { const s = ease(clamp(k / 0.1)) * (1 - ease(clamp((k - 0.36) / 0.24))); o.crouch = s; o.lean = -0.6 * s; o.dx = -8 * s; }
    else if (this.a === "hurt") { const s = 1 - ease(clamp(k / 0.45)); o.lean = -2.2 * s; o.head = -1.4 * s; o.dx = -34 * s + Math.sin(k * 90) * 5 * s; o.flash = k < 0.07 ? "#fff" : null; o.mouth = true; }
    else if (this.a === "cast") { const s = Math.sin(clamp(k / 0.6) * Math.PI); o.dy = -14 * s; o.rage = s; o.head = 0.5 * s; o.arm = 0.35 * s; }
    else if (this.a === "ult") { const w = ease(clamp(k / 0.4)), s = ease(clamp((k - 0.5) / 0.1)), b = ease(clamp((k - 0.78) / 0.17)); o.rage = 1.3 * w * (1 - b); o.arm = (-0.8 * w + 1.75 * s) * (1 - b); o.lean = (-0.9 * w + 3 * s) * (1 - b); o.dy = -26 * w * (1 - s); o.dx = 60 * s * (1 - b); o.mouth = true; }
    else if (this.a === "win") { const s = ease(clamp(k / 0.5)); o.arm = 1.1 * s; o.head = 0.6 * s; o.dy = -Math.abs(Math.sin(k * 5)) * 10 * s; o.rage = 0.7 * s; o.mouth = true; }
    else if (this.a === "die") { const s = ease(clamp(k / 0.7)); o.crouch = 1.6 * s; o.lean = -2.6 * s; o.head = 2 * s; o.rot = -0.5 * s; o.dy = 40 * s; o.dx = -40 * s; }
    return o;
  }
  // x,y: 足もと。s: 大きさ(1で背が330)。flip: 左を向く。flat: 1色でぬる(影絵)。dry: 描かずに、髪や布だけを進める
  draw(g, x, y, s, flip, dt, { rim = "#fff", rimw = 11, flat = null, drop = "rgba(10,0,14,.6)", cap = 9, only, dry } = {}) {
    this.t += dt; if (this.a) { this.k += dt; if (this.k > LONG[this.a]) this.a = null; }
    // rest: 何も起きていない秒数。立っているだけの間は描き直しを1秒に20回までに減らす。「長もち」でも止めない
    if ((this.a && this.k < 2.5) || this.low !== this.was) { this.rest = 0; this.was = this.low; } else this.rest += dt; const beat = this.rest <= 0.9 ? pace : Math.max(pace, eco.on ? 1 / 11 : 1 / 20); const o = this.aim(), q = this.pose, f = 1 - Math.exp(-dt * 34); for (const k of ["lean", "arm", "crouch", "head", "rage", "dx", "dy", "rot"]) q[k] += (o[k] - q[k]) * f; const t = this.t, hurt = this.low;
    // 別の紙に描いてから貼る。描き直しは1秒に25回まで
    rimw *= THIN; const M = g.getTransform(), m = Math.min(cap, Math.hypot(M.a, M.b) * s) * (dt ? fine : 1), z = step(m), W = 660, H = 540, c = (this.c ||= document.createElement("canvas")), front = WHO[this.cls].front, k = front ? s * (1 + q.dx * 0.005) : s, kx = flip && !front ? -k : k, ox = -310 + (front ? 0 : q.dx * 0.7), oy = -476 + q.dy + (front ? Math.max(0, q.dx) * 0.7 : 0), cut = (this.cut = crop(this.cut, g.canvas, M, x + kx * ox, y + k * oy, kx, k)), X = Math.round(cut[0] * m), Y = Math.round(cut[1] * m), w = Math.ceil(cut[2] * m) - X, h = Math.ceil(cut[3] * m) - Y, key = [X, Y, w, h, rim, rimw, flat, drop, flip, o.flash].join(); this.wait = (this.wait || 0) + dt;
    if (key !== this.key || this.wait > beat || !dt) {
      const dd = Math.min(0.05, this.key ? this.wait : dt); this.key = key; this.wait = 0; q.br = Math.sin(t * (2.1 + hurt * 2)) * (1 + hurt * 0.8); const v = { ...q, mouth: o.mouth, lean: q.lean - hurt * 0.35 + Math.sin(t * 1.05) * 0.12, head: q.head + Math.sin(t * 0.9 + 1) * 0.16 + hurt * 0.35, arm: q.arm + Math.sin(t * 1.4) * 0.05 };
      if (dry) return WHO[this.cls].draw(new Dry(dye(this.id)), v, this.R, t, dd); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const e = c.getContext("2d"); e.setTransform(1, 0, 0, 1, 0, 0); e.globalCompositeOperation = "source-over"; e.clearRect(0, 0, w, h); const pose = () => { e.setTransform(m, 0, 0, m, 310 * m - X, 476 * m - Y); e.translate(q.dx * 0.3, 0); e.rotate(q.rot); };
      pose(); e.lineJoin = e.lineCap = "round"; const p = new Pen(e, dye(this.id)); p.z = z; p.only = only; p.bank = bank(this.id + z); WHO[this.cls].draw(p, v, this.R, t, dd); e.globalCompositeOperation = "source-atop"; e.setTransform(1, 0, 0, 1, 0, 0); if (flat || o.flash) { e.fillStyle = flat || o.flash; e.fillRect(0, 0, w, h); } else e.drawImage(shade(), -X, -Y, Math.ceil(W * m), Math.ceil(H * m));
      if (rim) { e.globalCompositeOperation = "destination-over"; pose(); p.rim = rim + rimw; p.bank = bank(this.id + z + p.rim); e.lineWidth = rimw; e.strokeStyle = rim; WHO[this.cls].draw(p, v, this.R, t, 0); }
      if (drop) { const b = (shadow ||= document.createElement("canvas")), u = b.getContext("2d"), z9 = Math.round(9 * m), w2 = w >> 1, h2 = h >> 1; if (b.width < w2 || b.height < h2) { b.width = Math.max(w2, b.width); b.height = Math.max(h2, b.height); } u.globalCompositeOperation = "copy"; u.drawImage(c, 0, 0, w2, h2); u.globalCompositeOperation = "source-in"; u.fillStyle = drop; u.fillRect(0, 0, w2, h2); e.setTransform(1, 0, 0, 1, 0, 0); e.globalCompositeOperation = "destination-over"; e.drawImage(b, 0, 0, w2, h2, flip ? -z9 : z9, z9, w, h); }
    }
    g.save(); g.translate(x, y); g.scale(kx, k); g.drawImage(c, ox + X / m, oy + Y / m, w / m, h / m); g.restore();
  }
}
// 紙 660×540 のうち画面に入る範囲 [左, 上, 右, 下]。はみ出す所まで描かない。[x, y] は紙の左上の置き場。前の範囲で足りていれば変えない
const ALL = [0, 0, 660, 540], snap = 48;
function crop(old, c, M, x, y, kx, ky) {
  if (M.b || M.c || !M.a || !M.d || !kx || !ky || !(c?.width > 0)) return ALL; const at = (p, a, e, o, k) => ((p - e) / a - o) / k, a = at(0, M.a, M.e, x, kx), b = at(c.width, M.a, M.e, x, kx), u = at(0, M.d, M.f, y, ky), v = at(c.height, M.d, M.f, y, ky), lim = (n, most) => Math.max(0, Math.min(most, n));
  const need = [lim(Math.min(a, b) - 14, 612), lim(Math.min(u, v) - 14, 492), lim(Math.max(a, b) + 14, 660), lim(Math.max(u, v) + 14, 540)], area = (q) => (q[2] - q[0]) * (q[3] - q[1]); if (old && old !== ALL && old[0] <= need[0] && old[1] <= need[1] && old[2] >= need[2] && old[3] >= need[3] && area(old) < area(need) * 1.6) return old;
  const q = [Math.floor(need[0] / snap) * snap, Math.floor(need[1] / snap) * snap, 0, 0]; q[2] = Math.min(660, Math.max(q[0] + snap, Math.ceil(need[2] / snap) * snap)); q[3] = Math.min(540, Math.max(q[1] + snap, Math.ceil(need[3] / snap) * snap)); return area(q) < 660 * 540 * 0.85 ? q : ALL;
}
const THIN = 0.62, step = (m) => Math.max(0.25, Math.ceil(m * 5) / 5); // 白いふちの細さ、部品の絵の細かさ
let shadow, pace = 1 / 25;
// 電池「長もち」。戦いを1秒に30回にして、待っている間のリーダーも少ない枚数で動かす。このスマホだけの設定
export const eco = { on: false, set(v) { this.on = v; try { localStorage["sanzu-eco"] = v ? "1" : ""; } catch {} } }; try { eco.on = localStorage["sanzu-eco"] === "1"; } catch {}
// 部品の置き場。古いものから捨てる
const banks = new Map(), BULK = 44e6, now = () => performance.now(), bank = (k) => { let b = banks.get(k); if (b) banks.delete(k); else { b = new Map(); trim(); } b.at = now(); banks.set(k, b); return b; };
// 合わせた大きさが BULK をこえたら、しばらく使っていないものから捨てる。idle: 何ミリ秒使っていなければ捨てるか
const weigh = (b) => { let n = 0; for (const c of b.values()) n += c.v.width * c.v.height * 4; return n; };
function trim(most = BULK, idle = 2500, all = false) { let n = 0; for (const b of banks.values()) n += weigh(b); for (const [k, b] of [...banks]) { if (n <= most && banks.size < 14) return; if ((!all && keep.has(k)) || now() - b.at < idle) continue; n -= weigh(b); empty(b, (c) => c.v); banks.delete(k); } }
shed((hard) => { trim(hard ? 0 : BULK / 2, hard ? 400 : 2500, hard); if (!hard) return; keep.clear(); chores.length = 0; faces.clear(); mugs.clear(); give(shadow); });
// 部品を1枚ずつ作る。z: 絵の細かさ、rimw: ふちの太さ
function* sew(f, z, rim, rimw, mouth) { for (const q of ["", rim + rimw]) for (let B = bank(f.id + z + q), more = true; more; ) { const p = new Dry(dye(f.id), 1); p.z = z; p.rim = q; p.bank = B; if (q) { p.g.lineWidth = rimw; p.g.strokeStyle = rim; } WHO[f.cls].draw(p, { ...f.pose, mouth }, f.R, f.t, 0); if ((more = p.made)) yield; } }
// 全身の部品を、1回に1枚ずつ先に作る。s: 描く時の大きさ×画面の細かさ。作ったものは release まで捨てない
const keep = new Set(); let turn = 0; export const release = () => { turn++; keep.clear(); }; // 途中のものも止める
export function* fit(id, s, { rim = "#fff", rimw = 11, cap = 9 } = {}) {
  const now = turn; if (keep.size > 9) keep.clear(); rimw *= THIN; const z = step(Math.min(cap, s) * fine), f = new Fighter(id); f.t = 2;
  for (const key of [id + z, id + z + rim + rimw]) keep.add(key);
  for (const mouth of [true, false]) for (const _ of sew(f, z, rim, rimw, mouth)) { yield; if (now !== turn) return; }
}
// 遅いスマホでは、描き直す回数をへらし、それでも遅ければ絵を少し粗くする(行ったり来たりしないよう、戻さない)
// beat: 画面が書きかわる間隔。低電力モードのスマホは初めから1秒に30回。それを遅さと見まちがえない
let slow = 0, held = 0, fine = 1, beat = 1 / 60; export function tempo(dt) { if (dt > 0.004) beat = dt < beat ? beat * 0.8 + dt * 0.2 : Math.min(1 / 29, beat + (dt - beat) * 0.06); const q = dt > 0.045 ? 0.18 : 0.05; slow = slow * (1 - q) + (dt > Math.max(0.024, beat * 1.3) ? q : 0); pace = slow > 0.7 && fine <= 0.5 ? 1 / 6 : slow > 0.5 ? 1 / 14 : slow > 0.2 ? 1 / 18 : 1 / 25; held = slow > 0.6 ? held + 1 : 0; if (held > 12 && fine > 0.5) { fine = fine > 0.8 ? 0.72 : 0.5; held = 0; } }
// 全身にかける光。左上は明るく、足もとは紫に沈む
let lit = null; function shade() { if (lit?.width) return lit; const w = 165, h = 135, c = Object.assign(document.createElement("canvas"), { width: w, height: h }), g = c.getContext("2d"), a = g.createLinearGradient(w * 0.3, h * 0.1, w * 0.52, h); a.addColorStop(0, "rgba(255,236,206,.13)"); a.addColorStop(0.4, "rgba(255,236,206,0)"); a.addColorStop(0.55, "rgba(38,4,50,0)"); a.addColorStop(1, "rgba(38,4,50,.4)"); g.fillStyle = a; g.fillRect(0, 0, w, h); return (lit = c); } // 小さく1枚だけ描いて引きのばす
// 顔のあたりを切り抜いた絵。選ぶ画面の札や、名前の横に使う
const faces = new Map(), AIM = Object.fromEntries(Object.entries(WHO).map(([k, v]) => [k, v.aim]));
export const aimOf = (id) => AIM[kin(id)] || [6, -250, 1]; // 顔のまんなかと、切り抜く時の大きさ
const nameOf = (...a) => a.join();
function* bake(id, w, h, zoom, bg) { const k = nameOf(id, w, h, zoom, bg); if (faces.has(k)) return; const d = Math.min(2, globalThis.devicePixelRatio || 1), c = Object.assign(document.createElement("canvas"), { width: w * d, height: h * d }), g = c.getContext("2d"), f = new Fighter(id), [x, y, z] = AIM[kin(id)] || [6, -250, 1], s = (Math.min(w, h) / 105) * zoom * z; f.t = 2; const tmp = document.createElement("canvas").getContext("2d"); for (let i = 0; i < 30; i++) { if (i % 5 === 4) yield; f.draw(tmp, 0, 0, 0.25, false, 0.034, { rim: null, drop: null, dry: 1 }); } g.scale(d, d); if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); } yield* sew(new Fighter(id), step(Math.min(9, d * s)), "#fff", 9 * THIN, false); f.draw(g, w / 2 - x * s, h * 0.56 - y * s, s, false, 0, { rimw: 9 }); if (!faces.has(k)) faces.set(k, c); }
export function face(id, w, h, zoom = 1, bg = null) { const k = nameOf(id, w, h, zoom, bg); if (!faces.has(k)) for (const _ of bake(id, w, h, zoom, bg)); return faces.get(k); }
// このあと使う顔を、すき間に少しずつ作っておく(奥義の瞬間に引っかからないように)
// ms: このくらいの時間なら、続けて何枚か作る
const chores = []; export const later = (it) => { chores.push(it); }, brew = (id, w, h, zoom = 1, bg = null) => later(bake(id, w, h, zoom, bg)), chore = (ms = 0) => { const t = performance.now(); do if (chores.length && chores[0].next().done) chores.shift(); while (chores.length && performance.now() - t < ms); };
export const faceNode = (id, w, h, zoom, bg) => { const a = face(id, w, h, zoom, bg), c = Object.assign(document.createElement("canvas"), { width: a.width, height: a.height }); c.getContext("2d").drawImage(a, 0, 0); c.style.width = `${w}px`; c.style.height = `${h}px`; return c; };
// 頭だけの絵。首のつけ根が (0,0) に来る。魂撃ちの小さな姿で使う
// mugging: 頭の部品を、1回に1つずつ先に作る
const mugs = new Map(); export function* mugging(id, rim, z) { const g = document.createElement("canvas").getContext("2d"), f = new Fighter(id); f.t = 2; if (!mugs.has([id, rim, null, z].join())) for (const h of WHO[kin(id)].mug) { f.draw(g, 0, 0, z, false, 0, { rim, rimw: 17, drop: null, only: [h] }); yield; } }
export function mug(id, rim, flat = null, z = 0.8) {
  const k = [id, rim, flat, z].join(), old = mugs.get(k); if (old) return old; const [own, fm] = id.split("#"); id = own; const tmp = document.createElement("canvas").getContext("2d"), f = new Fighter(id); f.t = 2; f.draw(tmp, 0, 0, z, false, 0, { rim, rimw: 17, drop: null, only: WHO[kin(id)].mug });
  const c = Object.assign(document.createElement("canvas"), { width: 240 * z, height: 230 * z }), g = c.getContext("2d"), put = (B) => { for (const h of WHO[kin(id)].mug) { const q = B.get(h) || B.get(h + "ふち"); g.drawImage(q.v, q.X, q.Y, q.w, q.h); } }; g.setTransform(z, 0, 0, z, 120 * z, 180 * z); g.lineJoin = g.lineCap = "round"; const pen = Object.assign(new Pen(g, dye(id)), { bank: null }), A = WHO[kin(id)], edge = (fn) => { pen.rim = 1; g.lineWidth = 17 * THIN; g.strokeStyle = rim; fn(); pen.rim = 0; }; if (fm) { edge(() => FORM[fm](pen)); FORM[fm](pen); } else { if (A.under) edge(() => A.under(pen)); put(bank(id + step(z) + (rim + 17 * THIN))); A.under?.(pen); put(bank(id + step(z))); } if (!fm) A.over?.(pen);
  if (flat) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = flat === "氷" ? "source-atop" : "source-in"; g.fillStyle = flat === "氷" ? "rgba(140,222,255,.55)" : flat; g.fillRect(0, 0, 999, 999); } mugs.set(k, c); return c;
}
