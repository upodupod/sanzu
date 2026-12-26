import { SOUL, spirit, flame, Sparks } from "./art.js";
import { W, H, GOAL, FOG, DASH, CARDS, COMBO, combos, stats, orbs, pals, ring, fly, stride, Field } from "./tama-core.js";
import { Ahead, Smooth } from "./ahead.js";
import { start, stop, board, say } from "./stage.js";
import * as snd from "./sound.js";
const $ = (id) => document.getElementById(id), el = (t, c, s) => { const e = document.createElement(t); if (c) e.className = c; if (s !== undefined) e.textContent = s; return e; };
const plus = (c, k) => (k ? { ...c, [k]: (c[k] || 0) + 1 } : c), fresh = (c, k) => combos(plus(c, k)).find((q) => COMBO[q].need.includes(k) && !combos(c).includes(q));

// ---- 絵。本番もカードの見本も、同じものを描く
const disc = (g, x, y, r) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, 7); g.fill(); };
function grave(g, x, y) { const r = (a, b, w, h, q) => { g.beginPath(); g.roundRect(x + a, y + b, w, h, q); g.fill(); }; g.fillStyle = "rgba(0,0,0,.4)"; r(0.02, 0.3, 1, 0.8, 0.1); g.fillStyle = "#3b4250"; r(0.02, 0.1, 0.96, 0.88, 0.08); g.fillStyle = "#6d7686"; r(0.04, -0.28, 0.92, 1.02, [0.4, 0.4, 0.06, 0.06]); g.fillStyle = "#8a94a6"; r(0.16, -0.18, 0.68, 0.1, 0.05); g.fillStyle = "#454c5a"; r(0.45, 0.02, 0.1, 0.5, 0.02); r(0.3, 0.14, 0.4, 0.1, 0.02); }
export function paint(g, S, time) {
  const { w, h, cols } = S; g.fillStyle = "#1b1f27"; g.fillRect(0, 0, w, h); g.fillStyle = "#222732"; for (let y = 0; y < h; y++) for (let x = y % 2; x < w; x += 2) g.fillRect(x, y, Math.min(1, w - x), Math.min(1, h - y));
  for (const [x, y, r, t] of S.clouds) { g.globalAlpha = Math.min(0.5, t * 0.6); g.fillStyle = "#5fae3f"; for (let k = 0; k < 5; k++) disc(g, x + Math.cos(k * 1.26 + time) * r * 0.42, y + Math.sin(k * 1.26 + time * 1.3) * r * 0.42, r * 0.58); g.globalAlpha = 1; }
  if (S.heart) { const [x, y] = S.heart, k = 0.36 * (1 + Math.max(0, Math.sin(time * 6)) * 0.16); g.fillStyle = "rgba(255,90,90,.2)"; disc(g, x, y, k * 2.1); g.fillStyle = "#ff5a5a"; g.beginPath(); g.moveTo(x, y + k); g.bezierCurveTo(x - k * 2, y - k * 0.2, x - k * 0.9, y - k * 1.5, x, y - k * 0.45); g.bezierCurveTo(x + k * 0.9, y - k * 1.5, x + k * 2, y - k * 0.2, x, y + k); g.fill(); }
  const all = [...S.graves.map(([x, y]) => ({ y: y + 0.55, d: () => grave(g, x, y) })), ...S.fakes.map(([by, x, y]) => ({ y, d: () => { if (by === S.me) g.globalAlpha = 0.5; spirit(g, x, y - 0.1, 1.15, cols[by], time); g.globalAlpha = 1; } }))];
  for (const p of S.who) all.push({ y: p.y, d: () => {
    const dx = Math.cos(p.f), dy = Math.sin(p.f); for (const [x, y] of pals(p, S.t, p.s.tomo)) spirit(g, x, y, 0.62, cols[p.i], time + 1, { dx, dy });
    if (p.dash) for (const k of [0.75, 0.5, 0.25]) { g.globalAlpha = 0.45 - k * 0.4; spirit(g, p.x - dx * k * 1.5, p.y - 0.1 - dy * k * 1.5, 1.15, cols[p.i], time); g.globalAlpha = 1; }
    spirit(g, p.x, p.y - 0.1, 1.15, p.flash > 0 ? "#ffffff" : p.cold ? "#9fe3ff" : cols[p.i], time, { dx, dy, run: p.run ? 1 : 0, ghost: p.inv || p.dash });
    if (p.po) { g.fillStyle = "#7fdc4f"; for (let k = 0; k < 3; k++) disc(g, p.x + Math.sin(time * 3 + k * 2.1) * 0.35, p.y - ((time * 0.9 + k * 0.33) % 1) * 0.9, 0.07); } } });
  all.sort((a, b) => a.y - b.y).forEach((q) => q.d());
  for (const p of S.who) for (const [x, y] of orbs(p, S.t, p.s.wa)) flame(g, x, y, 0.23, cols[p.i], 0.35, time);
  for (const b of S.b) {
    const s = S.st[b.by], c = cols[b.by], v = Math.hypot(b.vx, b.vy) || 1, l = Math.min(0.8, b.r * 3.2); g.strokeStyle = s.doku ? "#7fdc4f" : s.koori ? "#c5f0ff" : c; g.globalAlpha = 0.42; g.lineWidth = b.r * 1.5; g.lineCap = "round"; g.beginPath(); g.moveTo(b.x, b.y); g.lineTo(b.x - (b.vx / v) * l, b.y - (b.vy / v) * l); g.stroke(); g.globalAlpha = 1;
    g.fillStyle = "#07080a"; disc(g, b.x, b.y, b.r + 0.07); g.fillStyle = c; disc(g, b.x, b.y, b.r + 0.02); g.fillStyle = s.blast && Math.sin(time * 26 + b.x) > 0 ? "#ff7a2e" : "#fff"; disc(g, b.x, b.y, b.r * 0.55);
  }
  if (S.t > FOG - 3 && !S.demo) { const r = Math.max(0.01, S.t < FOG ? 9.4 : ring(S.t)); g.fillStyle = "rgba(96,74,128,.62)"; g.beginPath(); g.rect(0, 0, w, h); g.moveTo(w / 2 + r, h / 2); g.arc(w / 2, h / 2, r, 0, 7, true); g.fill(); g.strokeStyle = "rgba(208,176,255,.85)"; g.lineWidth = 0.07; g.beginPath(); for (let k = 0; k <= 60; k++) { const a = (k / 60) * 6.2832, q = r + Math.sin(a * 9 + time * 3) * 0.08; g.lineTo(w / 2 + Math.cos(a) * q, h / 2 + Math.sin(a) * q); } g.stroke(); }
  for (const p of S.who) if (p.hp !== undefined) { const L = Math.min(1.7, 1.05 * Math.sqrt(p.max / 100)), x = p.x - L / 2, y = p.y - 1.02; g.fillStyle = "#07080a"; g.fillRect(x - 0.05, y - 0.05, L + 0.1, 0.25); g.fillStyle = "#53202a"; g.fillRect(x, y, L, 0.15); g.fillStyle = p.po ? "#7fdc4f" : cols[p.i]; g.fillRect(x, y, (L * Math.max(0, p.hp)) / p.max, 0.15); }
}

// ---- カードの見本。取ったらどうなるかを、本物の計算でそのまま動かして見せる
export class Demo {
  constructor(c, add, col, foe = "#8b93a3") { Object.assign(this, { c: plus(c, add), add, cols: [col, foe], acc: 0, last: 0, fx: new Sparks() }); this.reset(); }
  reset() {
    const a = this.add, near = a === "wa", wall = a === "nuke"; let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    this.f = new Field({ w: 7, h: 5, graves: wall ? [[3, 1], [3, 2], [3, 3]] : [], cards: [this.c, {}], spots: [[near ? 2.3 : 1, 2.5], [near ? 4.2 : 6, 2.5]], rnd, hearts: false }); const [p, q] = this.f.p; q.max = q.hp = 1e6; q.cd = ["chi", "niku", "mi", "kaeshi", "kage"].includes(a) ? 0.4 : 1e9; p.cd = 0.15; if (a === "chi") p.hp = p.max * 0.3; if (a === "mi") p.hp = 20; this.T = 0; this.nx = 0.7;
  }
  step(dt) {
    const f = this.f, [p, q] = f.p, t = (this.T += dt), a = this.add; if (t > (a === "mi" ? 4 : 6) || !p.alive) return this.reset();
    const sw = (o, sp, r) => (o.y > 2.5 + r ? (o.up = 1) : o.y < 2.5 - r ? (o.up = 0) : 0, (o.a = o.up ? -Math.PI / 2 : Math.PI / 2)); if (a === "wa") { p.a = null; sw(q, 1, 1.1); } else { a === "mi" || a === "chi" ? (p.a = null) : sw(p, 1, 0.8); sw(q, 1, a === "oi" || a === "hane" ? 1.7 : 1.1); } q.v = a === "wa" ? 1.2 : 2.2; if (a !== "ashi") p.v = 2;
    if (["maki", "kage", "kaeshi", "ashi"].includes(a) && t > this.nx) { this.nx = t + (a === "ashi" ? 1.3 : 1.7); p.rest = 0; p.a = p.x > 3 ? Math.PI : 0; f.rush(0); }
    q.hp = 1e6; q.po = Math.min(q.po, 5); if (p.kx || q.kx) q.kx = q.ky = 0; q.x += (this.f.W - (a === "wa" ? 2.8 : 1) - q.x) * dt * 2; f.step(dt);
    for (const e of f.ev) { if (e[0] === "blast") this.fx.burst(e[1], e[2], "#ffb545", 9, 4, 0.12); if (e[0] === "pop") this.fx.burst(e[1], e[2], this.cols[e[3]], 4, 2.4, 0.07); if (e[0] === "live") this.fx.burst(p.x, p.y, "#fff", 22, 5, 0.13); if (e[0] === "blast") (this.rings ||= []).push([e[1], e[2], e[3], 0.25]); } f.ev = [];
  }
  draw(cv, now, dpr = Math.min(2, devicePixelRatio || 1)) {
    const w = cv.clientWidth || cv.width, h = cv.clientHeight || cv.height; if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); } const dt = Math.min(0.05, this.last ? (now - this.last) / 1000 : 0); this.last = now; this.acc += dt; while (this.acc > 1 / 60) { this.step(1 / 60); this.acc -= 1 / 60; }
    const g = cv.getContext("2d"), k = Math.min(cv.width / 7, cv.height / 4.2); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = "#1b1f27"; g.fillRect(0, 0, cv.width, cv.height); g.setTransform(k, 0, 0, k, (cv.width - 7 * k) / 2, (cv.height - 5 * k) / 2); this.show(g, now / 1000, dt);
  }
  show(g, time, dt) {
    const f = this.f, bar = ["chi", "niku", "mi"].includes(this.add); paint(g, { demo: 1, w: 7, h: 5, cols: this.cols, t: f.t, me: 0, graves: [...f.g].map((c) => [c % 7, Math.floor(c / 7)]), clouds: f.clouds.map((c) => [c.x, c.y, c.r, c.t]), fakes: f.fakes.map((q) => [q.by, q.x, q.y]), st: f.p.map((p) => p.s), b: f.b.map((b) => ({ ...b, r: b.r * b.g })), who: f.p.map((p) => ({ i: p.i, x: p.x, y: p.y, f: p.i ? Math.PI : p.dash > 0 ? p.da : 0, run: p.a !== null, dash: p.dash > 0, po: p.po > 0, cold: p.cold > 0, inv: p.inv > 0, s: p.s, max: p.max, hp: bar && !p.i ? p.hp : undefined })) }, time);
    this.rings = halo(g, this.rings || [], dt); this.fx.draw(g, dt);
  }
}
const halo = (g, L, dt) => L.filter((q) => { q[3] -= dt; if (q[3] <= 0) return false; const k = q[3] / 0.25; g.globalAlpha = k * 0.75; g.fillStyle = "#ff9b3d"; disc(g, q[0], q[1], q[2] * (1.05 - k * 0.45)); g.fillStyle = "#fff2c4"; disc(g, q[0], q[1], q[2] * (0.62 - k * 0.2)); g.globalAlpha = 1; return true; });

export function tama(io) {
  let me, names, r, world, last, st, q, ang, fx, rings, bul, clouds, fakes, heart, t, z, over, flash, ready, beat, demos, key, seen, lastSnd = {}, left, off, first;
  const ahead = new Ahead((p, dt) => r?.ph === "fight" && stride(p, dt, world)), smooth = new Smooth(30, 70);
  const play = (k, gap, ...a) => { const n = performance.now(); if (n - (lastSnd[k] || 0) > gap) { lastSnd[k] = n; snd[k](...a); } };
  function stick(dx, dy) { let a = null; if (dx !== null) { if (Math.hypot(dx, dy) < 9) return; a = (Math.round((Math.atan2(dy, dx) / 6.28319) * 40) / 40) * 6.28319; } if (a === ang) return; ang = a; if (ahead.p) ahead.p.a = a; ahead.mark(++q); io.send({ t: "mv", a, q }); }
  function act() { const p = ahead.p, now = performance.now(); if (!p || r.ph !== "fight" || now < ready) return; p.dash = DASH; p.da = ang ?? last[me][2]; ready = now + st[me].rest * 1000; ahead.mark(++q); io.send({ t: "dash", q }); snd.dash(); navigator.vibrate?.(12); }
  const where = (i) => off[i] || (last ? [last[i][0], last[i][1]] : [0, 0]);
  function hear([k, a, b, c, d]) {
    if (k === "shot") a === me && play("pew", 60); if (k === "hit") { flash[a] = 0.09; const [x, y] = where(a); if (a === me) { play("hurt", 90); navigator.vibrate?.(18); fx.shake = Math.max(fx.shake, 0.3); } else if (c === me) play("tick", 60); if (a === me || c === me) fx.word(x + Math.random() * 0.6 - 0.3, y - 0.9, b, a === me ? "#ff8a70" : "#fff", Math.min(0.85, 0.42 + b / 70)); }
    if (k === "ping") fx.burst(a, b, "#fff", 2, 2, 0.05); if (k === "pop") fx.burst(a, b, SOUL[c], 4, 2.6, 0.08); if (k === "blast") { rings.push([a, b, c, 0.25]); fx.burst(a, b, "#ffb545", 8, 4.5, 0.12); play("boom", 110); fx.shake = Math.max(fx.shake, 0.22); }
    if (k === "dash" && a !== me) play("dash", 80); if (k === "ram") { const [x, y] = where(b); fx.burst(x, y, "#fff", 16, 6, 0.12); snd.thud(); fx.shake = Math.max(fx.shake, 0.6); }
    if (k === "heart") { const [x, y] = where(a); fx.word(x, y - 1.1, "回復", "#ff9a9a", 0.7); if (a === me) snd.item(); } if (k === "take" && a === me) { fx.word(where(a)[0], where(a)[1] - 1.1, "奪った", "#ffe08a", 0.7); play("grab", 90); }
    if (k === "live") { const [x, y] = where(a); fx.burst(x, y, "#fff", 40, 7, 0.16); fx.word(x, y - 1.2, "生き返った", SOUL[a], 0.85); snd.live(); fx.shake = 0.8; }
    if (k === "die") { if (a === me) first = last.filter((p) => !p[5]).length < 2; fx.burst(c, d, SOUL[a], 46, 7, 0.22); fx.burst(c, d, "#efe8d9", 20, 5, 0.13); fx.shake = 1; fx.word(Math.max(2.8, Math.min(W - 2.8, c)), Math.max(1, d - 0.4), b < 0 ? "霧にのまれた" : `${names[b]}が倒した`, b < 0 ? "#cdb4ff" : SOUL[b], 0.72); a === me ? snd.die() : snd.slay(); navigator.vibrate?.(a === me ? 220 : b === me ? 90 : 30); }
  }
  function draw(g, w, h, now, dt) {
    if (r.ph === "pick") { for (const [cv, d] of demos) d.draw(cv, now); return; } const time = now / 1000, S = Math.min((w - 8) / (W + 0.3), (h - 6) / (H + 0.7)), sh = fx.shake * fx.shake * 0.3, P = smooth.at(now), e = Math.exp(-dt * 11);
    ahead.run(now); g.fillStyle = "#050607"; g.fillRect(0, 0, w, h); g.save(); g.translate((w - W * S) / 2 + (Math.random() - 0.5) * sh * S, (h - (H - 0.4) * S) / 2 + (Math.random() - 0.5) * sh * S); g.scale(S, S); g.fillStyle = "#39404d"; g.fillRect(-0.14, -0.14, W + 0.28, H + 0.28); t += dt * z;
    off = names.map((_, i) => { if (i === me && ahead.p) return [ahead.p.x, ahead.p.y]; if (!P) return last && [last[i][0], last[i][1]]; const a = P[0][i], b = P[1][i], k = P[2]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; }); for (const i in flash) flash[i] -= dt;
    for (const b of bul.values()) { if (r.ph !== "ready" && !b.stuck && fly(b, dt * z, world) === 2) b.stuck = 1; b.ex *= e; b.ey *= e; }
    const who = !last ? [] : names.map((_, i) => { const p = last[i], mine = i === me && ahead.p; if (!p[5]) return null; return { i, x: off[i][0], y: off[i][1], f: mine ? (ahead.p.dash > 0 ? ahead.p.da : ang ?? p[2]) : p[2], run: mine ? ang !== null : p[3], hp: p[4], max: p[10], dash: mine ? ahead.p.dash > 0 : p[6], po: p[7], cold: p[8], inv: p[9], flash: flash[i] || 0, s: st[i] }; }).filter(Boolean);
    paint(g, { w: W, h: H, cols: SOUL, t, me, graves: r.g, clouds, fakes, heart, st, who, b: [...bul.values()].filter((b) => !b.stuck).map((b) => ({ ...b, x: b.x + b.ex, y: b.y + b.ey })) }, time);
    rings = halo(g, rings, dt * Math.max(0.4, z)); if (r.ph === "ready") for (const p of who) { if (p.i === me) { g.fillStyle = "#fff"; const y = p.y - 1.25 + Math.sin(time * 7) * 0.1; g.beginPath(); g.moveTo(p.x, y); g.lineTo(p.x - 0.26, y - 0.42); g.lineTo(p.x + 0.26, y - 0.42); g.fill(); } }
    fx.draw(g, dt * Math.max(0.35, z)); if (ahead.p && last?.[me][4] < 30) { g.restore(); g.save(); const v = g.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, h * 0.7); v.addColorStop(0, "rgba(200,30,20,0)"); v.addColorStop(1, `rgba(200,30,20,${0.35 + Math.sin(time * 7) * 0.12})`); g.fillStyle = v; g.fillRect(0, 0, w, h); }
    g.restore(); $("bomb").style.setProperty("--k", Math.max(0, Math.min(1, (ready - now) / (st[me].rest * 1000)))); hud();
  }
  const hud = () => { const l = Math.ceil(FOG - t), p = r.ph; board(names.map((_, i) => [names[i], `${r.sc[i]}/${GOAL}`, r.sc[i] / GOAL, last && p === "fight" ? !!last[i][5] : true]), me, p === "pick" ? left : p === "fight" ? (l > 0 ? l : "霧") : "", p === "pick" ? left <= 5 : p === "fight" && l <= 5); };
  // カードを選ぶ画面
  function choose(m) {
    const k = JSON.stringify([r.n, m.offer, m.picks]), box = $("tmPick"); left = Math.max(0, Math.ceil(m.l)); hud(); if (left <= 5 && left !== beat && m.picks) { beat = left; snd.tick(); } if (k === key) return; key = k; demos = []; const c = r.c[me], list = el("div", "list"), title = el("h2", "", m.picks ? (m.two ? (m.picks === 2 ? "先に倒されたので2つ取れる" : "あと1つ取る") : "1つ取って強くなる") : "いまのあなた"); box.style.setProperty("--c", SOUL[me]);
    for (const [n, id] of m.offer.entries()) {
      const b = el("button"), cv = el("canvas"), tx = el("span"), f = fresh(c, id); b.type = "button"; tx.append(el("b", "", CARDS[id].name)); if (c[id]) tx.append(el("small", "", `${c[id] + 1}つ目でもっと強く`)); if (f) { const u = el("u", "", `合体「${COMBO[f].name}」`); tx.append(u, el("small", "", COMBO[f].text)); b.className = "gold"; } b.append(cv, tx); demos.push([cv, new Demo(c, id, SOUL[me])]);
      b.onclick = () => { if (b.disabled) return; list.querySelectorAll("button").forEach((x) => (x.disabled = x !== b)); b.classList.add("got"); b.onclick = null; f ? snd.live() : snd.item(); navigator.vibrate?.(20); setTimeout(() => io.send({ t: "pick", n }), 180); }; list.append(b);
    }
    if (!m.picks) { const cv = el("canvas", "wide"); list.append(cv, el("p", "", "ほかの人が選ぶのを待っています")); demos.push([cv, new Demo(c, null, SOUL[me])]); }
    const mine = el("p", "mine"); for (const id in c) mine.append(el("span", "", CARDS[id].name + (c[id] > 1 ? `×${c[id]}` : ""))); for (const f of combos(c)) mine.append(el("span", "gold", COMBO[f].name)); box.replaceChildren(title, list, mine); box.hidden = false;
  }
  function round(n) { const next = !r || n.n !== r.n, was = r?.ph; if (next) { world = { W, H, g: new Set(n.g.map(([x, y]) => y * W + x)) }; ahead.reset(null); smooth.clear(); bul = new Map(); rings = []; clouds = []; fakes = []; fx = new Sparks(); ready = 0; flash = {}; beat = 0; off = []; } r = n; st = r.c.map(stats); $("tmPick").hidden = r.ph !== "pick"; $("pads").style.visibility = $("view").style.visibility = r.ph === "pick" ? "hidden" : ""; if (r.ph !== "pick") key = ""; if (was !== r.ph && r.ph === "fight") { snd.go(); say(""); } if (r.ph === "pick" && was !== "pick") say(""); }
  function words() { // 戦いの始まりに、取った力を頭の上に出す
    if (seen === r.n || !last) return; seen = r.n; r.got.forEach((L, i) => { const c = { ...r.c[i] }, W = [...L.map((k) => CARDS[k].name)]; for (const k of L) c[k]--; const now = combos(r.c[i]), old = combos(Object.fromEntries(Object.entries(c).filter((x) => x[1] > 0))); for (const f of now) if (!old.includes(f)) W.push(`合体 ${COMBO[f].name}`); W.forEach((s, n) => { const [x, y] = last[i], X = Math.max(2.6, Math.min(8.4, x)); fx.w.push({ x: X, y: y + (y > 6 ? -1.7 - n * 0.85 : 1.5 + n * 0.85), s, col: s.startsWith("合体") ? "#ffe08a" : SOUL[i], size: 0.62, t: 2.3 }); }); });
  }
  return {
    begin(m) { const R = io.room(); me = R.seat; names = R.cast.map((p) => p.name); last = null; q = 0; ang = null; t = 0; z = 0; over = false; r = null; key = ""; seen = 0; heart = null; demos = []; ahead.clear(); round(m.r); $("bomb").textContent = "突進"; $("bomb").style.setProperty("--c", SOUL[me]); start({ id: "tama", draw, stick, act }); hud(); snd.hum(true); },
    snap(m) {
      if (m.r) round(m.r); z = m.z; last = m.p; clouds = m.c || []; fakes = m.d || []; heart = m.h; if (r.ph === "pick") { if (m.offer) choose(m); return; } smooth.push(m.k, m.p); if (Math.abs(t - m.s) > 0.12) t = m.s; for (const e of m.e || []) hear(e);
      const p = m.p[me]; if (!p[5]) ahead.reset(null); else { if (!ahead.p) ahead.reset({ x: p[0], y: p[1], a: ang, dash: 0 }); ahead.p.v = st[me].spd; ahead.p.slow = p[8]; ahead.fix(p[0], p[1], m.q, m.qk, 30, 1.7); }
      if (m.b) { const on = new Set(), lead = Math.min(0.2, ahead.p ? ahead.late || 0 : 0) * z; for (let i = 0; i < m.b.length; i += 7) { const [id, x, y, vx, vy, R, by] = m.b.slice(i, i + 7), b = { x: x / 50, y: y / 50, vx: vx / 10, vy: vy / 10, r: R / 50, by: by & 3, bo: by & 4 ? 1 : 0, nuke: st[by & 3].nuke, ex: 0, ey: 0 }, o = bul.get(id); on.add(id); if (lead && fly(b, lead, world) === 2) b.stuck = 1; const s = o ? [o.x + o.ex, o.y + o.ey] : where(b.by); if (Math.hypot(s[0] - b.x, s[1] - b.y) < 2.6) { b.ex = s[0] - b.x; b.ey = s[1] - b.y; } bul.set(id, b); } for (const id of bul.keys()) if (!on.has(id)) bul.delete(id); }
      if (r.ph === "ready") { const n = Math.ceil(m.l); if (n !== beat) { beat = n; snd.tick(); } if (r.n === 1) say("", `先に${GOAL}人たおした人の勝ち`); else words(); }
      else if (r.ph === "end" && !over) { const w = r.won, done = r.sc.some((n) => n >= GOAL); say(done ? "決着" : w < 0 ? "相打ち" : w === me ? "生き残った" : `${names[w]}が残った`, "", w < 0 ? "" : SOUL[w]); }
      else if (r.ph === "fight") { if (t > FOG && t < FOG + 1.8) say("", "霧が迫ってくる。真ん中へ"); else if (!p[5]) say("", first ? "やられた。次は2つ取れる" : "やられた"); else say(""); }
    },
    resume() { ahead.sent.clear(); smooth.clear(); },
    over() { over = true; say(""); snd.toll(); snd.hum(false); },
    stop() { stop(); snd.hum(false); $("tmPick").hidden = true; $("pads").style.visibility = $("view").style.visibility = ""; $("bomb").textContent = "置く"; $("bomb").style.removeProperty("--k"); demos = []; },
    // 結果の画像: 勝った人の仕上がりを、実際に動かして1コマ切り取る
    paint(g, x, y, w, end) { const d = new Demo(end.cards[end.win], null, SOUL[end.win]); for (let k = 0; k < 170; k++) { d.step(1 / 60); } d.fx.a = []; d.fx.w = []; const h = (w * 5) / 7; g.save(); g.beginPath(); g.roundRect(x, y, w, h, 30); g.clip(); g.translate(x, y); g.scale(w / 7, w / 7); d.show(g, 1.3, 0); g.restore(); },
    peek: () => ({ me, r, last, p: ahead.p, t, left, bul, late: ahead.late, picks: demos?.length }),
  };
}
