// 奈落はじきの画面。計算はすべてサーバーなので、届いた動きをなめらかにつないで見せる
import { SOUL, Sparks } from "./art.js";
import { CARDS, COMBO, WEAK, Field, reach, stats } from "./hajiki-core.js";
import { Floor, abyss, arrow, paint, pillar, sink } from "./hajiki-art.js";
import { halo, GOLD } from "./tama-art.js";
import { Smooth } from "./ahead.js";
import { made } from "./shared.js";
import { $, Picker, plus } from "./pick.js";
import { start, stop, board, say } from "./stage.js";
import * as snd from "./sound.js";
const PULL = 135; // いっぱいまで引く指の長さ
const floorOf = (f) => ({ v: f.v + ":" + f.turn, w: f.W, h: f.H, g: [...f.fl].map((v, c) => (!v ? "0" : f.cr[c] === 1 ? "2" : "1")).join(""), i: [...f.ice].flatMap((v, c) => (v && f.fl[c] ? [c] : [])) });
const looks = (s) => ({ spike: s.toge > 0, fire: s.baku > 0 });

// 力の見本。本物の計算で飛ばして見せる
export class Demo {
  constructor(c, add, col, big) { Object.assign(this, { c: plus(c, add), add, big, cols: [col, "#8b93a3", "#8b93a3", "#8b93a3"], acc: 0, last: 0, floor: new Floor() }); this.reset(); }
  reset() {
    let s = 5; const a = this.add, rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, hurt = ["toge", "iwa", "mi"].includes(a), L = a === "mi" ? [[6.1, 2.5], [2, 2.5]] : a === "toge" ? [[2.8, 2.5], [6, 2.5]] : a === "iwa" ? [[2, 2.5], [6, 2.5]] : a === "bun" ? [[1, 2.5], [4.3, 1.1], [4.6, 2.5], [4.3, 3.9]] : a === "baku" ? [[1, 2.5], [4, 2.5], [5, 1.6], [5, 3.5]] : a === "hiki" ? [[1, 2.5], [5.6, 0.9], [5.8, 3.9]] : a === "tsugi" ? [[1, 2.9], [4, 2.7], [4.6, 0.8]] : a === "tama" ? [[1, 2.5], [4.6, 1.3], [5.2, 3.2]] : a === "kabe" ? [[1.4, 3.7], [5.9, 3]] : a === "kori" ? [[1, 2.5], [4.6, 2.5]] : ["futo", "doka"].includes(a) ? [[0.9, 2.5], [6, 2.5]] : [[1, 2.5], [4.4, 2.5]];
    this.f = new Field({ w: 8, h: 5, cards: L.map((_, i) => (i ? {} : this.c)), spots: L, rnd, skulls: 0, demo: 1 }); const f = this.f; for (let y = 0; y < 5; y++) f.fl[y * 8 + 7] = 0;
    const row = a === "futo" || a === "doka" ? [[2, 2.2], [2.5, 2.9], [3, 2.1], [3.4, 2.8], [3.9, 2.3], [2.6, 1.4], [3.5, 3.7], [4.5, 1.7], [4.4, 3.2], [5.2, 2.6]] : a === "tama" ? [[3.2, 0.8], [2.4, 3.8]] : hurt || a === "kabe" ? [] : [[2.2, 2.4], [2.9, 2.6]]; f.sk = row.map(([x, y], n) => [n + 1, x, y]);
    this.T = 0; this.st = 0; this.fx = new Sparks(); this.rings = []; this.sinks = []; this.lights = []; this.hurt = hurt; this.F = floorOf(f);
  }
  crack() { this.F = floorOf(this.f); }
  step(dt) {
    const f = this.f, a = this.add; this.T += dt; if (this.st === 0 && this.T > 0.55) { this.st = 1; const me = f.p[0]; if (this.hurt) f.p[1].aim = { a: a === "mi" ? 0 : Math.PI, p: a === "mi" ? 0.75 : 0.8 }; else { const o = f.p[1]; me.aim = a === "kabe" ? { a: -0.92, p: 0.86 } : { a: a === "hiki" || a === "tama" ? 0 : Math.atan2(o.y - me.y, o.x - me.x), p: a === "haya" || a === "ana" ? 1 : a === "hiki" ? 0.68 : a === "tama" ? 0.62 : ["futo", "doka"].includes(a) ? 0.8 : 0.78 }; } f.launch(); if (a === "tsugi" || a === "haya") for (const p of f.p) p.wall = p.i ? 0 : p.wall; this.T = 0; }
    if (this.st === 1 && !f.step(dt)) { this.st = 2; this.T = 0; } if (this.st === 2 && this.T > 0.35) { f.settle(); this.st = 3; this.T = 0; } if (this.st === 3 && this.T > 0.9) return this.reset();
    if (f.ev.length) this.F = floorOf(f); for (const [k, x, y, r, own] of f.ev) { if (k === "blast") { this.rings.push([x, y, r, 0.25]); this.fx.burst(x, y, "#ffb545", 8, 4, 0.12); } if (k === "skull") this.fx.burst(y, r, "#e9e1cf", 5, 3, 0.09); if (k === "hit") this.fx.burst(x, y, "#fff", 8, 5, 0.09); if (k === "cell") this.sinks.push({ x: x % 8, y: Math.floor(x / 8), t: 0 }); if (k === "fall") { this.sinks.push({ x: r, y: own, r: f.p[x].r, col: this.cols[x], t: 0 }); this.lights.push({ x: r, y: own, col: this.cols[x], t: 0 }); } if (k === "pull") this.fx.burst(x, y, this.cols[own] || "#fff", 16, 7, 0.1); if (k === "back") this.fx.burst(y, r, "#fff", 18, 5, 0.12); } f.ev = [];
  }
  draw(cv, now, dpr = Math.min(2, devicePixelRatio || 1)) {
    const w = cv.clientWidth || cv.width, h = cv.clientHeight || cv.height; if (!w) return; if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); } const dt = Math.min(0.05, this.last ? (now - this.last) / 1000 : 0); this.last = now; this.acc += dt; while (this.acc > 1 / 90) { this.step(1 / 90); this.acc -= 1 / 90; }
    const g = cv.getContext("2d"); g.setTransform(1, 0, 0, 1, 0, 0); this.show(g, cv.width, cv.height, now / 1000, dt);
  }
  show(g, w, h, time, dt) {
    const k = Math.min(w / 8.2, h / 5.3), f = this.f; abyss(g, w, h, time); g.save(); g.translate((w - 7.9 * k) / 2, (h - 5.2 * k) / 2 + 0.05 * k); g.scale(k, k); this.sinks = sink(g, this.sinks, dt, time);
    paint(g, { floor: this.floor, F: this.F, sk: f.sk, cl: f.cl, orb: f.orb, cols: this.cols, king: -1, who: f.p.filter((p) => p.alive && !p.back).map((p) => ({ i: p.i, x: p.x, y: p.y, r: p.r, v: Math.hypot(p.vx, p.vy), f: Math.atan2(p.vy, p.vx), rock: p.rock, me: !p.i, life: p.life, ...looks(p.s) })) }, time, k);
    if (!this.st && !this.hurt) arrow(g, f.p[0].x, f.p[0].y, this.add === "kabe" ? -0.92 : Math.atan2(f.p[1].y - f.p[0].y, f.p[1].x - f.p[0].x) * (["hiki", "tama"].includes(this.add) ? 0 : 1), 2.4, 0.5, this.cols[0], time); this.lights = pillar(g, this.lights, dt); this.rings = halo(g, this.rings, dt); this.fx.draw(g, dt); g.restore();
  }
}

export function hajiki(io) {
  let me, names, r, F, sk, last, st, fx, rings, sinks, lights, pull, sent, t, l, z, over, beat, view, floor, cl, orb, combo, seen, gone, once, fast;
  const smooth = new Smooth(30, 60), ui = new Picker({ cards: CARDS, combo: COMBO, miss: "落とせなかったので", demo: (c, add, big) => new Demo(c, add, SOUL[me], big) });
  const lim = () => stats(r.c[me]), where = (i) => (last ? [last[i][0], last[i][1]] : [0, 0]);
  function touch(k, x, y) {
    if (r.ph !== "aim" || !last?.[me][4]) return (pull = null); if (k === "down") return void (pull = { x, y, dx: 0, dy: 0 }); if (!pull) return;
    if (k === "cancel") return void (pull = null); pull.dx = pull.x - x; pull.dy = pull.y - y; if (k !== "up") return; const d = Math.hypot(pull.dx, pull.dy), p = Math.min(1, d / PULL), a = Math.atan2(pull.dy, pull.dx); pull = null;
    sent = { a, p: p < WEAK ? 0 : p }; once = true; io.send({ t: "aim", a: Math.round(a * 1000) / 1000, p: Math.round(sent.p * 1000) / 1000 }); navigator.vibrate?.(14); snd.put();
  }
  function hear([k, a, b, c, d, e]) {
    if (k === "go") { if (a === me) { snd.dash(); combo = 0; } else snd.lob(); fast[a] = b; }
    if (k === "hit") { fx.burst(a, b, "#fff", Math.min(20, 5 + c), 3 + c * 0.35, 0.11); fx.shake = Math.max(fx.shake, Math.min(0.9, c / 18)); snd.thud(); if (c > 9) snd.slay(); if (d === me || e === me) navigator.vibrate?.(Math.min(60, c * 4)); }
    if (k === "skull") { sk = sk.filter((s) => s[0] !== a); fx.burst(b, c, "#e9e1cf", 6, 3.4, 0.09); if (d === me) { snd.grab(++combo * 2); if (combo > 2) { fx.w = fx.w.filter((w) => !w.n); fx.word(b, c - 0.6, `${combo}連`, "#fff", Math.min(1.1, 0.5 + combo * 0.04)); fx.w.at(-1).n = 1; } } }
    if (k === "blast") { rings.push([a, b, c, 0.25]); fx.burst(a, b, "#ffb545", e ? 5 : 14, 5, 0.13); if (!e) { snd.boom(); fx.shake = Math.max(fx.shake, 0.55); } else snd.tick(); }
    if (k === "wall") { fx.burst(a, b, SOUL[c], 14, 5, 0.12); snd.item(); } if (k === "pull") { rings.push([a, b, c * 0.8, 0.25]); fx.burst(a, b, SOUL[d], 26, 9, 0.12); snd.horn(); } if (k === "scat") snd.pew(); if (k === "poof") fx.burst(a, b, SOUL[c], 8, 2.4, 0.09); if (k === "ping") fx.burst(a, b, "#fff", 4, 3, 0.07);
    if (k === "cell") { sinks.push({ x: a % F.w, y: Math.floor(a / F.w), t: -Math.random() * 0.25 }); if (!gone) { gone = 1; snd.thud(); fx.shake = Math.max(fx.shake, 0.3); } }
    if (k === "back") { fx.burst(b, c, "#fff", 34, 6, 0.15); fx.word(b, c - 1.1, "戻ってきた", SOUL[a], 0.7); snd.live(); smooth.clear(); }
    if (k === "fall") {
      const X = Math.max(2.6, Math.min(F.w - 2.6, c)), Y = Math.max(1.4, Math.min(F.h - 1, d)), two = a === r.king && b >= 0 && !e; sinks.push({ x: c, y: d, r: last[a][3], col: SOUL[a], t: 0 }); lights.push({ x: c, y: d, col: SOUL[a], t: 0 }); fx.burst(c, d, SOUL[a], 40, 8, 0.2); fx.shake = 1; a === me ? snd.die() : snd.slay(); navigator.vibrate?.(a === me ? 220 : 50);
      if (!e) { fx.word(X, Y - 0.5, b < 0 ? "落ちた" : `${names[b]}が落とした`, b < 0 ? "#ffffff" : SOUL[b], 0.74); if (two) { fx.word(X, Y + 0.45, "賞金首 2点", GOLD, 0.85); snd.live(); } }
    }
  }
  function draw(g, w, h, now, dt) {
    if (r.ph === "pick") return ui.draw(now); if (!F || !last) return; const time = now / 1000, S = Math.min((w - 10) / F.w, (h - 34) / (F.h + 1.1)), ox = (w - F.w * S) / 2, oy = (h - (F.h + 0.5) * S) / 2, sh = fx.shake * fx.shake * 0.32, q = r.ph === "fly" ? Math.max(0.3, z) : 1; view = { S, ox, oy };
    abyss(g, w, h, time); g.save(); g.translate(ox + (Math.random() - 0.5) * sh * S, oy + (Math.random() - 0.5) * sh * S); g.scale(S, S); sinks = sink(g, sinks, dt * q, time);
    const P = smooth.at(now), who = names.map((_, i) => { const p = last[i]; if (!p[4]) return null; let x = p[0], y = p[1], v = p[2]; if (P) { const A = P[0][i], B = P[1][i], k = Math.hypot(A[0] - B[0], A[1] - B[1]) > 2.5 || !A[4] ? 1 : P[2]; x = A[0] + (B[0] - A[0]) * k; y = A[1] + (B[1] - A[1]) * k; v = B[2]; if (Math.hypot(B[0] - A[0], B[1] - A[1]) > 0.02) fast[i] = Math.atan2(B[1] - A[1], B[0] - A[0]); } return { i, x, y, v: r.ph === "fly" ? v : 0, f: fast[i] || 0, r: p[3], rock: p[5], life: p[7], me: i === me, ...looks(st[i]) }; }).filter(Boolean);
    paint(g, { floor, F, sk, cl, orb, cols: SOUL, king: r.king, who }, time, S); lights = pillar(g, lights, dt * q); rings = halo(g, rings, dt * q);
    if (r.ph === "aim") {
      const m = who.find((p) => p.me), a = pull && Math.hypot(pull.dx, pull.dy) / PULL >= WEAK ? { a: Math.atan2(pull.dy, pull.dx), p: Math.min(1, Math.hypot(pull.dx, pull.dy) / PULL) } : pull ? null : sent;
      if (m && a?.p) arrow(g, m.x, m.y, a.a, reach(a.p, lim()), m.r, pull ? "#fff" : SOUL[me], time);
      for (const p of who) { g.font = "0.5px Goth,sans-serif"; g.textAlign = "center"; g.lineWidth = 0.13; g.lineJoin = "round"; g.strokeStyle = "#0b0507"; const s = r.set[p.i] ? (p.me && sent && !sent.p ? "動かない" : "決めた") : p.me ? "" : names[p.i]; if (!s) continue; const y = p.y + p.r * 1.5 + 0.42; g.strokeText(s, p.x, y); g.fillStyle = r.set[p.i] ? SOUL[p.i] : "#ffffff"; g.fillText(s, p.x, y); }
      if (m && !once && !pull) { const k = (time * 0.8) % 1, d = Math.min(1, k * 1.5) * 1.9, X = m.x, Y = Math.min(F.h - 2.2, m.y + 1.1); g.globalAlpha = k > 0.85 ? (1 - k) / 0.15 : 1; g.strokeStyle = "rgba(255,255,255,.6)"; g.lineWidth = 0.12; g.beginPath(); g.moveTo(X, Y); g.lineTo(X - d * 0.45, Y + d); g.stroke(); g.fillStyle = "#ffffff"; g.beginPath(); g.arc(X - d * 0.45, Y + d, 0.42, 0, 7); g.fill(); g.globalAlpha = 1; }
    }
    if (r.ph === "ready") for (const p of who) if (p.me) { g.fillStyle = "#fff"; const y = p.y - p.r * (r.king === me ? 2.7 : 2) + Math.sin(time * 7) * 0.1; g.beginPath(); g.moveTo(p.x, y); g.lineTo(p.x - 0.26, y - 0.42); g.lineTo(p.x + 0.26, y - 0.42); g.fill(); }
    fx.draw(g, dt * q); g.restore(); hud();
  }
  const hud = () => { const p = r.ph, s = p === "pick"; board(names.map((n, i) => [n, `${r.sc[i]}/${r.goal}`, Math.min(1, r.sc[i] / r.goal), last && !s && p !== "end" ? !!last[i][4] : true, i === r.king && !s]), me, p === "aim" || s ? Math.max(0, Math.ceil(l)) : "", (p === "aim" || s) && l <= 3.5); };
  function round(n) {
    const next = !r || n.n !== r.n, was = r?.ph; r = n; st = r.c.map(stats); if (next) { smooth.clear(); last = null; fx = new Sparks(); rings = []; sinks = []; lights = []; cl = []; orb = []; fast = []; floor = new Floor(); beat = 0; }
    const s = r.ph === "pick"; $("pick").hidden = !s; $("view").style.visibility = s ? "hidden" : ""; if (!s) ui.close(); if (was !== r.ph) { pull = null; if (r.ph === "aim") { sent = null; beat = 0; } if (r.ph === "fly") { combo = 0; gone = 0; snd.go(); } if (r.ph === "aim" || r.ph === "fly" || s) say(""); }
  }
  function words() { // 戦いの始まりに、取った力を頭の上に出す
    if (seen === r.n || !last) return; seen = r.n; r.got.forEach((L, i) => { const c = { ...r.c[i] }, W = L.map((k) => CARDS[k].name); for (const k of L) c[k]--; const old = made(COMBO, c); for (const f of made(COMBO, r.c[i])) if (!old.includes(f)) W.push(`合体 ${COMBO[f].name}`); W.forEach((s, n) => { const [x, y] = last[i]; fx.w.push({ x: Math.max(2.5, Math.min(F.w - 2.5, x)), y: y + (y > F.h / 2 ? -1.9 - n * 0.8 : 1.6 + n * 0.8), s, col: s.startsWith("合体") ? "#ffe08a" : SOUL[i], size: 0.5, t: 2.5 }); }); });
  }
  return {
    begin(m) { const Q = io.room(); me = Q.seat; names = Q.cast.map((p) => p.name); r = null; F = null; sk = []; last = null; over = false; seen = 0; once = false; l = 0; ui.close(); round(m.r); hud(); snd.music("fight"); start({ id: "hajiki", draw, touch }); },
    snap(m) {
      if (m.r) round(m.r); l = m.l; z = m.z; if (r.ph === "pick") { last = m.p; if (m.offer) { ui.show(r.n, SOUL[me], r.c[me], m, (n) => io.send({ t: "pick", n })); const n = Math.ceil(l); if (n <= 5 && n !== beat && m.picks) { beat = n; snd.tick(); } } return hud(); }
      if (m.f) { F = { ...m.f, v: (F?.v || 0) + 1 }; sk = m.f.s; } last = m.p; smooth.push(m.k, m.p); cl = (m.c || []).map(([x, y, r, own]) => ({ x, y, r, own })); orb = (m.o || []).map(([x, y, own]) => ({ x, y, own })); for (const e of m.e || []) hear(e);
      if (r.ph === "ready") { const n = Math.ceil(l), k = r.king; if (n !== beat) { beat = n; snd.tick(); } if (r.n > 1) words(); say("", [k < 0 ? (r.n === 1 ? `先に${r.goal}点取った人の勝ち\n落とすと1点、最後まで残ると1点` : "") : k === me ? "あなたは賞金首。ねらわれる" : `${names[k]}は賞金首。落とすと2点`].join("\n"), k >= 0 ? GOLD : ""); }
      else if (r.ph === "aim") { const n = Math.ceil(l); if (n <= 3 && n !== beat && !r.set[me]) { beat = n; snd.tick(); } say("", !last[me][4] ? "" : !once ? "引っぱって、はなす\n全員が決めたら、一斉に飛ぶ" : r.turn === 1 && r.n === 1 && !sent && !pull ? "髑髏を割るほど、大きく重くなる" : ""); }
      else if (r.ph === "end" && !over) { const w = r.won, done = r.sc.some((n) => n >= r.goal); say(done ? "決着" : w < 0 ? "相打ち" : w === me ? "生き残った" : `${names[w]}が残った`, "", w < 0 ? "" : SOUL[w]); }
    },
    resume() { smooth.clear(); },
    over() { over = true; say(""); snd.sfx("fanfare"); snd.music("win"); },
    stop() { stop(); snd.music(null); $("pick").hidden = true; $("view").style.visibility = ""; ui.close(); },
    // 結果の画像: 勝った人の力で、群れに突っこむところ
    paint(g, x, y, w, end) { const h = (w * 5) / 8, d = new Demo(end.cards[end.win], null, SOUL[end.win]); d.add = "doka"; d.reset(); for (let k = 0; k < 400 && !(d.st === 1 && d.T > 0.2); k++) d.step(1 / 90); d.fx.w = []; g.save(); g.beginPath(); g.roundRect(x, y, w, h, 30); g.clip(); g.translate(x, y); d.show(g, w, h, 1.3, 0.02); g.restore(); },
    peek: () => ({ me, r, last, F, sk, l, sent, view, once, picks: ui.demos.length }),
  };
}
