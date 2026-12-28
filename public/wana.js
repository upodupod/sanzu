// 罠の道の画面。自分の動きと罠は先に描き、当たったかどうかはサーバーが決める
import { SOUL, Sparks } from "./art.js";
import { sink } from "./hajiki-art.js";
import { GOLD, halo } from "./tama-art.js";
import { CARDS, COMBO, H, Race, START, TRAPS, W, World, fits, jump, runner, stats, stride } from "./wana-core.js";
import { floor, floorOf, mist, one, paint, plan } from "./wana-art.js";
import { Ahead, Smooth } from "./ahead.js";
import { made } from "./shared.js";
import { $, el, Picker, plus } from "./pick.js";
import { start, stop, board, say } from "./stage.js";
import * as snd from "./sound.js";
const rise = (air) => (air > 0 ? 1 - (1 - Math.min(1, air / 0.22)) ** 2 : 0), GRAY = "#8b93a3";

// 力の見本。横8 × 縦5 の道を、本物の計算で走らせる。men: [x, y, とぶ所(x), 止まる所(x)]
const T = (k, x, y, by = 0, d = 0, ph = 0) => ({ k, x, y: y + 4, by, d, ph }), RUN = [[0.6, 1.6], [0.6, 3.4]];
const SCENES = {
  hashi: { men: RUN }, hayade: { men: RUN }, nidan: { men: [[0.6, 1.6, [2.75, 4.4]], [0.6, 3.4, [2.75]]], gap: [3, 5] }, haba: { men: [[0.6, 1.6, [2.75]], [0.6, 3.4, [2.75]]], gap: [3, 4] },
  mi: { men: [[0.6, 2.5]], traps: [T("ha", 3, 2, 1)] }, chi: { men: [[0.6, 2.13], [0.6, 2.87]], traps: [T("ya", 7, 2, 2, 3, 0.05)] }, ashi: { men: [[1.7, 2.5], [0.2, 2.5]] }, ushi: { men: [[0.6, 2.5, [], 4.3], [3.9, 2.5, [], 0]], gap: [5, 6] },
  shi: { men: [[0.6, 2.5, [], 3], [3.2, 1.2, [], 0], [3.3, 3.8, [], 0]], traps: [T("ya", 7, 2, 1, 3, 0.1)] }, dekai: { men: [[0.7, 0.8, [], 0], [0.6, 4.3]], traps: [T("ha", 4, 2)] }, hayai: { men: [[0.7, 0.8, [], 0], [0.6, 2.6]], traps: [T("noko", 4, 2, 0, 0)] },
  kiku: { men: [[0.6, 2.5], [0.6, 4]], traps: [T("ha", 3, 2)] }, futa: { men: [[0.7, 2.5, [], 0], [0.6, 4.4]], late: [[0.3, T("ha", 3, 3)], [0.7, T("hi", 5, 1)]] }, fue: { men: [[0.7, 0.8, [], 0], [0.6, 2.5]], traps: [T("ha", 3, 2)], grow: [T("ha", 5, 3), T("ha", 5, 0), T("ha", 1, 3)] },
  solo: { men: [[1.6, 2.5, [2.8]], [0.2, 2.5, []]], gap: [3, 4] }, win: { men: [[0.8, 2.6, [2.85]], [0.2, 4.2, []]], gap: [3, 4], traps: [T("ha", 6, 2, 0, 0, 0.12), T("noko", 1, 0, 0, 1, 0.1)], late: [[-0.7, T("iwa", 6, 4, 0, 3, 0.02)]] }, put: { men: [], traps: [], late: [[1.3, T("ha", 3, 2)]] }, foe: { men: [[0.8, 0.8, [], 0], [0.6, 2.5]], traps: [T("ha", 4, 2)] },
};
export class Demo {
  constructor(c, add, col, big) { Object.assign(this, { c: plus(c, add), add: add || "solo", big, cols: [col, GRAY, GRAY, GRAY], acc: 0, last: 0, floor: floor() }); this.reset(); }
  reset() {
    const q = (this.q = SCENES[this.add]), st = [stats(this.c), ...[1, 2, 3].map(() => stats({}))], base = new Uint8Array(W * H); for (let y = 4; y < 9; y++) for (let x = 0; x < W; x++) base[y * W + x] = q.gap && x >= q.gap[0] && x <= q.gap[1] ? 0 : 1; if (this.add === "solo") st[0].hops = Math.max(1, st[0].hops);
    this.w = new World(base, (q.traps || []).map((t, id) => ({ ...t, id })), st); this.f = new Race(this.w, st.slice(0, Math.max(2, q.men.length)), q.men.map(([x, y]) => [x, y + 4]), -1, -0.8); this.f.st = st; this.f.gain = [0, 0, 0, 0]; this.f.kill = [0, 0, 0, 0]; this.done = q.men.map(() => 0); this.zs = []; this.fx = new Sparks(); this.rings = []; this.sinks = []; this.late = [...(q.late || [])]; this.more = [...(q.grow || [])]; this.F = { ...floorOf(this.w), v: 0 };
  }
  add1(t) { this.w.set([...this.w.traps, { ...t, id: this.w.traps.length }]); this.F = { ...floorOf(this.w), v: this.F.v + 1 }; this.fx.burst(t.x + 0.5, t.y + 0.5, this.cols[0], 16, 4, 0.12); }
  step(dt) {
    const f = this.f; if (f.time > 3.1) return this.reset(); f.p.forEach((p, i) => { const [, , J = [], S = 99] = this.q.men[i]; p.a = p.x >= S || f.time < p.from ? null : 0; if (J[this.done[i]] <= p.x) { f.hop(i); this.done[i]++; } }); while (this.late[0]?.[0] <= f.time) this.add1(this.late.shift()[1]); f.step(dt);
    for (const [k, a, b, c, d, how] of f.ev) { if (k === "die") { if (how === 1) this.sinks.push({ x: c, y: d, r: 0.3, col: this.cols[a], t: 0 }); else this.fx.burst(c, d, this.cols[a], 22, 5, 0.15); if (this.more.length && b === 0) for (const t of this.more.splice(0, 1 + this.c.fue * (made(COMBO, this.c).includes("zou") ? 3 : 1) - 1)) this.late.push([f.time + 0.35, t]); } if (k === "save") this.fx.burst(b, c, "#ffe9a8", 22, 5, 0.12); if (k === "blast") this.rings.push([a, b, c, 0.25]); if (k === "shove") this.fx.burst(f.p[b].x, f.p[b].y, "#fff", 10, 5, 0.1); } f.ev = [];
  }
  draw(cv, now, dpr = Math.min(2, devicePixelRatio || 1)) {
    const w = cv.clientWidth || cv.width, h = cv.clientHeight || cv.height; if (!w) return; if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); } const dt = Math.min(0.05, this.last ? (now - this.last) / 1000 : 0); this.last = now; this.acc += dt; while (this.acc > 1 / 90) { this.step(1 / 90); this.acc -= 1 / 90; }
    const g = cv.getContext("2d"); g.setTransform(1, 0, 0, 1, 0, 0); this.show(g, cv.width, cv.height, now / 1000, dt);
  }
  show(g, w, h, time, dt) {
    const k = Math.min(w / 7.6, h / 5.3), f = this.f; mist(g, w, h, time); g.save(); g.translate(0, (h - 5.1 * k) / 2); g.scale(k, k); g.translate(0, -4); this.sinks = sink(g, this.sinks, dt, time);
    paint(g, { w: this.w, floor: this.floor, F: this.F, unit: k, T: f.time, cols: this.cols, king: -1, bare: 1, fires: f.fires, ghosts: [], who: f.p.filter((p) => p.on).map((p) => { this.zs[p.i] = (this.zs[p.i] || 0) + (rise(p.air) - (this.zs[p.i] || 0)) * 0.4; return { i: p.i, x: p.x, y: p.y, a: p.a, r: p.r, me: !p.i, life: p.life, veil: f.veiled(p), z: this.zs[p.i] }; }) }, time);
    if (this.add === "put") { const t = f.time + 0.8, m = Math.min(1, Math.max(0, (t - 0.3) / 1)), x = 6.6 - 3.1 * m, y = 7.6 - 1.1 * m, on = t > 1.4; if (!on) plan(g, this.w, T("ha", 3, 2), this.w.st[0], f.time, this.cols[0], true); g.fillStyle = "rgba(255,255,255,.95)"; g.strokeStyle = "#0b0507"; g.lineWidth = 0.1; g.beginPath(); g.arc(x + 0.3, y + 0.5, on ? 0.42 : 0.5, 0, 7); g.fill(); g.stroke(); }
    this.rings = halo(g, this.rings, dt); this.fx.draw(g, dt); g.restore();
  }
}
// 手札の絵。罠ひとつを動かして見せる
const icon = (k, col, s) => { const w = new World(new Uint8Array(W * H).fill(1), [], [s]), t = { k, x: k === "ya" ? 3 : 4, y: k === "ana" || k === "kuzu" ? 7 : 6, d: 1, by: 0, ph: 0, id: 1 }; return { draw(cv, now) { const d = Math.min(2, devicePixelRatio || 1), a = Math.round(cv.clientWidth * d), b = Math.round(cv.clientHeight * d); if (!a) return; if (cv.width !== a || cv.height !== b) { cv.width = a; cv.height = b; } const g = cv.getContext("2d"), z = Math.min(a, b) / (k === "ha" || k === "noko" ? 4.6 * s.big : k === "kowa" ? 1.5 : 3.3); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = "#1d3540"; g.fillRect(0, 0, a, b); g.setTransform(z, 0, 0, z, a / 2 - (k === "ana" ? 5 : k === "kuzu" ? 5 : 4.5) * z, b / 2 - (k === "kuzu" ? 7 : k === "ana" ? 7.5 : 6.5) * z); one(g, w, t, s, now / 1000, col); } }; };

export function wana(io) {
  let me, names, r, st, world, F, ground, last, fx, sinks, rings, fires, ghosts, t, left, q, ang, over, beat, seen, view, hand, more, mine, sel, spot, dir, want, zs, key, icons, ran, moved, pressed, tip;
  const now0 = () => t + (ahead.p ? ahead.late || 0 : 0), ahead = new Ahead((p, dt) => { if (!racing() || now0() < p.from) return; if (want && p.air <= 0) { if (performance.now() - want < 170) leap(); want = 0; } stride(p, dt, world, me); }), smooth = new Smooth(30, 70), racing = () => r?.ph === "ready" || r?.ph === "run";
  const ui = new Picker({ cards: CARDS, combo: COMBO, miss: "点が取れなかったので", demo: (c, add, big) => new Demo(c, add, SOUL[me], big) });
  function stick(dx, dy) { let a = null; if (dx !== null) { if (Math.hypot(dx, dy) < 9) return; a = (Math.round((Math.atan2(dy, dx) / 6.28319) * 48) / 48) * 6.28319; } if (a === ang) return; ang = a; if (a !== null) moved = 1; if (ahead.p) ahead.p.a = a; ahead.mark(++q); io.send({ t: "mv", a, q }); }
  const leap = () => { if (!jump(ahead.p)) return false; tip = 1; ahead.mark(++q); io.send({ t: "jump", q }); snd.hop(); navigator.vibrate?.(10); return true; };
  function act() { if (!ahead.p || !racing() || now0() < ahead.p.from) return; if (!leap()) want = performance.now(); } // 着地の直前に押したら、着地と同時にとぶ
  // 罠を置く
  const kind = () => hand?.[sel], can = () => spot && kind() && fits(world, kind(), spot[0], spot[1], dir) && !mine.some((m) => m[1] === spot[0] && m[2] === spot[1]);
  function guess() { for (let n = 0; n < 200; n++) { spot = [Math.floor(Math.random() * W), 3 + Math.floor(Math.random() * 6)]; if (can()) return; } }
  function choose(n) { sel = n; if (!TRAPS[kind()].turn) dir = 0; if (!spot || !can()) guess(); tray(); }
  const turn = () => { if (!TRAPS[kind()]?.turn) return; dir = (dir + 1) % (kind() === "noko" ? 2 : 4); pressed = 1; snd.tick(); };
  function lay() { if (!can()) return snd.thud(); io.send({ t: "trap", n: sel, x: spot[0], y: spot[1], d: dir }); snd.put(); navigator.vibrate?.(20); mine = [...mine, [kind(), ...spot, dir]]; more--; sel = -1; hand = []; key = ""; pressed = 1; tray(); }
  function touch(k, x, y) {
    if (r?.ph !== "place") return false; if (!view || sel < 0 || k === "cancel") return; const X = Math.floor((x - view.ox) / view.S), Y = Math.floor((y - view.oy) / view.S); if (k === "down") { touch.same = spot?.[0] === X && spot?.[1] === Y; touch.on = Y < H; } if (!touch.on) return;
    if (k === "up") return void (touch.same && turn()); if (X < 0 || Y < 0 || X >= W || Y >= H || (spot[0] === X && spot[1] === Y)) return; spot = [X, Y]; touch.same = false; pressed = 1; mark();
  }
  const mark = () => { const b = document.querySelector("#tray .ok"); if (b) b.disabled = !can(); };
  function tray() {
    const box = $("tray"), k = JSON.stringify([r.n, hand, more]); box.style.setProperty("--c", SOUL[me]); if (k !== key) {
      key = k; icons = []; box.classList.toggle("done", !more || !hand.length); if (!more || !hand.length) return box.replaceChildren(el("p", "", more ? "" : "ほかの人が置くのを待っています")); if (sel < 0) { sel = 0; dir = 0; if (!spot || !can()) guess(); }
      const cards = hand.map((id, n) => { const b = el("button", "t"), cv = el("canvas"); b.type = "button"; b.append(cv, TRAPS[id].name); b.onclick = () => { if (sel === n) return; snd.tick(); choose(n); }; icons.push([cv, icon(id, SOUL[me], st[me])]); return b; }), act = el("div", "do"), rot = el("button", "rot", "まわす"), ok = el("button", "ok", "置く"); rot.type = ok.type = "button"; rot.onclick = turn; ok.onclick = lay; act.append(rot, ok); box.replaceChildren(el("p"), ...cards, act);
    }
    if (sel < 0 || !hand.length) return; const id = kind(); box.querySelectorAll(".t").forEach((b, n) => b.setAttribute("aria-checked", n === sel)); box.querySelector(".rot").disabled = !TRAPS[id].turn; box.querySelector("p").replaceChildren(el("b", "", TRAPS[id].name), TRAPS[id].text); mark();
  }
  const where = (i) => (i === me && ahead.p ? [ahead.p.x, ahead.p.y] : [last[i][0], last[i][1]]);
  function hear([k, a, b, c, d, how, n, trap]) {
    if (k === "jump" && a !== me) { const [x, y] = where(a); fx.burst(x, y + 0.3, "#cfe3e6", 5, 2, 0.07); } if (k === "crack") snd.tick(); if (k === "drop") { sinks.push({ x: a % W, y: Math.floor(a / W), t: 0 }); snd.thud(); }
    if (k === "save") { fx.burst(b, c, "#ffe9a8", 30, 6, 0.14); fx.word(b, c - 0.9, "身代わり", "#ffe9a8", 0.62); snd.live(); if (a === me) navigator.vibrate?.(60); } if (k === "blast") { rings.push([a, b, c, 0.25]); fx.burst(a, b, "#ffb545", 16, 6, 0.14); snd.boom(); fx.shake = Math.max(fx.shake, 0.6); }
    if (k === "shove") { const [x, y] = where(b); fx.burst(x, y, "#fff", 14, 6, 0.11); snd.thud(); if (b === me && ahead.p) { ahead.p.kx = Math.cos(c) * d; ahead.p.ky = Math.sin(c) * d; navigator.vibrate?.(50); } }
    if (k === "help") fx.word(Math.max(2, Math.min(W - 2, b)), Math.min(H - 1, c + 0.9), `手助け ${names[a]} 1点`, SOUL[a], 0.52);
    if (k === "goal") { const [x] = where(a); fx.burst(x, 0.6, GOLD, 40, 7, 0.16); fx.word(Math.max(2, Math.min(W - 2, x)), 1.9, `${b}着 ${c}点`, SOUL[a], b === 1 ? 1 : 0.75); a === me || b === 1 ? snd.live() : snd.item(); if (a === me) navigator.vibrate?.(120); }
    if (k === "die") {
      const X = Math.max(2.4, Math.min(W - 2.4, c)), Y = Math.max(1.6, Math.min(H - 0.8, d)), foe = b >= 0 && b !== a, what = how === 4 ? "道連れ" : how === 3 ? "火のあと" : TRAPS[trap]?.name || (foe ? "しわざ" : ""), col = foe ? SOUL[b] : "#ffffff"; if (how === 1) sinks.push({ x: c, y: d, r: 0.32, col: SOUL[a], t: 0 }); else fx.burst(c, d, SOUL[a], 40, 7, 0.18); fx.shake = Math.max(fx.shake, a === me ? 1 : 0.45); a === me ? snd.die() : snd.slay(); navigator.vibrate?.(a === me ? 220 : 30); if (how === 6) return;
      fx.word(X, Y - 0.5, how === 5 ? "時間切れ" : foe ? `${names[b]}の${what}` : how === 1 ? "落ちた" : "自分の罠", col, 0.58); if (foe) { fx.word(X, Y + 0.2, n > 1 ? "賞金首 2点" : "1点", n > 1 ? GOLD : col, n > 1 ? 0.8 : 0.66); if (b === me) snd.live(); }
    }
  }
  function draw(g, w, h, now, dt) {
    if (r.ph === "pick") return ui.draw(now); if (!world) return; const time = now / 1000, S = Math.min((w - 4) / (W + 0.1), (h - 4) / (H + 0.35)), ox = (w - W * S) / 2, oy = (h - (H + 0.35) * S) / 2 + 0.12 * S, sh = fx.shake * fx.shake * 0.3; view = { S, ox, oy }; t += dt; for (const [cv, d] of icons) d.draw(cv, now); ahead.run(now);
    const T1 = r.ph === "place" ? time : now0(); mist(g, w, h, time); g.save(); g.translate(ox + (Math.random() - 0.5) * sh * S, oy + (Math.random() - 0.5) * sh * S); g.scale(S, S); sinks = sink(g, sinks, dt, time); for (const f of fires) f.t -= dt;
    const P = smooth.at(now), who = r.ph === "place" || !last ? [] : names.map((_, i) => { const p = last[i]; if (!p[4] && !p[5]) return null; let [x, y, a, air] = p; if (i === me && ahead.p) ({ x, y, air } = ahead.p), (a = ang); else { if (P) { const A = P[0][i], B = P[1][i], k = Math.hypot(A[0] - B[0], A[1] - B[1]) > 2 ? 1 : P[2]; x = A[0] + (B[0] - A[0]) * k; y = A[1] + (B[1] - A[1]) * k; } a = a === 9 ? null : a; } if (p[5]) { y = 0.62; a = null; air = 0; } zs[i] = (zs[i] || 0) + (rise(air) - (zs[i] || 0)) * (1 - Math.exp(-dt * 20)); return { i, x, y, a: r.ph === "ready" && i !== me ? null : a, r: st[i].r, z: zs[i], life: p[6], veil: p[7], me: i === me }; }).filter(Boolean);
    paint(g, { w: world, floor: ground, F, unit: S, T: T1, cols: SOUL, king: r.king, who, fires: r.ph === "place" ? [] : fires.filter((f) => f.t > 0), ghosts: r.ph === "place" ? world.traps.filter((o) => o.k === "tama").map((o) => ({ x: o.x + 0.5, y: o.y + 0.5, by: o.by })) : ghosts, fresh: r.ph === "ready" ? r.fresh : undefined, ghost: r.ph !== "place" ? null : (g) => { for (const [k, x, y, d] of mine) one(g, world, { k, x, y, d, by: me, ph: 0, id: 99 }, st[me], time, SOUL[me]); if (spot && kind()) { plan(g, world, { k: kind(), x: spot[0], y: spot[1], d: dir, by: me, ph: 0, id: 98 }, st[me], time, SOUL[me], can()); } } }, time);
    rings = halo(g, rings, dt); if (r.ph === "ready") for (const p of who) { const s = p.r * 3.1; if (p.me) { g.fillStyle = "#fff"; const y = p.y - s * (r.king === me ? 1.5 : 1.05) + Math.sin(time * 7) * 0.08; g.beginPath(); g.moveTo(p.x, y); g.lineTo(p.x - 0.2, y - 0.32); g.lineTo(p.x + 0.2, y - 0.32); g.fill(); } }
    fx.draw(g, dt); g.restore(); hud();
  }
  const hud = () => { const p = r.ph, s = p === "pick", tm = p === "run" || p === "place" || s; board(names.map((n, i) => [n, `${r.sc[i]}/${r.goal}`, Math.min(1, r.sc[i] / r.goal), last && p === "run" ? !!(last[i][4] || last[i][5]) : true, i === r.king && !s]), me, tm ? Math.max(0, Math.ceil(left)) : "", tm && left <= 5.5); };
  function round(n) {
    const was = r?.ph; r = n; st = r.c.map(stats); const T0 = r.traps.map(([id, k, x, y, d, by, ph]) => ({ id, k, x, y, d, by, ph })); world = new World(Uint8Array.from(r.base, Number), T0, st); shape(); const s = r.ph === "pick", place = r.ph === "place"; $("pick").hidden = !s; $("pads").style.visibility = $("view").style.visibility = s ? "hidden" : ""; $("tray").hidden = !place; $("bomb").hidden = place; if (!s) ui.close(); if (was === r.ph) return;
    say(""); beat = 0; if (place) { sel = -1; key = ""; hand = []; mine = []; spot = null; dir = 0; last = null; pressed = 0; } else icons = [];
    if (r.ph === "ready" || !fx) { smooth.clear(); ahead.reset(null); fx = new Sparks(); sinks = []; rings = []; fires = []; ghosts = []; zs = []; last = null; want = 0; } if (r.ph === "ready") { t = -2.6; snd.thud(); for (const [x, y, by] of r.put) { rings.push([x + 0.5, y + 0.5, 1.7, 0.25]); fx.burst(x + 0.5, y + 0.5, SOUL[by], 26, 6, 0.14); fx.word(Math.max(2.5, Math.min(W - 2.5, x + 0.5)), y, "罠をこわした", SOUL[by], 0.55); } } if (r.ph === "run") snd.go();
  }
  const shape = () => { F = { ...floorOf(world), v: (F?.v || 0) + 1 }; };
  function words() { // 走り出す前に、取った力を頭の上に出す
    if (seen === r.n || !last) return; seen = r.n; const row = [...names.keys()].sort((a, b) => last[a][0] - last[b][0]), n2 = (r.got[row[1]] || []).length; r.got.forEach((L, i) => { const c = { ...r.c[i] }, X = L.map((k) => CARDS[k].name); for (const k of L) c[k]--; const old = made(COMBO, c); for (const f of made(COMBO, r.c[i])) if (!old.includes(f)) X.push(`合体 ${COMBO[f].name}`); X.forEach((s, n) => fx.w.push({ x: Math.max(2.2, Math.min(W - 2.2, last[i][0])), y: last[i][1] - 1.5 - n * 0.55 - [0, 1.2, 0, 1.8 + n2 * 0.55][row.indexOf(i)], s, col: s.startsWith("合体") ? "#ffe08a" : SOUL[i], size: 0.44, t: 2.4 })); });
  }
  return {
    begin(m) { const Q = io.room(); me = Q.seat; names = Q.cast.map((p) => p.name); r = null; last = null; fx = null; over = false; seen = 0; moved = 0; tip = 0; pressed = 0; t = 0; left = 35; q = 0; ang = null; F = null; ground = floor(); icons = []; hand = []; mine = []; ahead.clear(); ui.close(); $("bomb").style.setProperty("--c", SOUL[me]); $("bomb").textContent = "とぶ"; start({ id: "wana", draw, stick, act, touch }); round(m.r); hud(); snd.music("fight"); },
    snap(m) {
      if (m.r) round(m.r); left = m.l; const n = Math.ceil(left);
      if (r.ph === "pick") { last = m.p || last; if (m.offer) { ui.show(r.n, SOUL[me], r.c[me], m, (n) => io.send({ t: "pick", n })); if (n <= 5 && n !== beat && m.picks) { beat = n; snd.tick(); } } return hud(); }
      if (r.ph === "place") { if (!m.hand) return; const same = JSON.stringify([m.hand, m.more, m.mine]) === JSON.stringify([hand, more, mine]); if (!same) { hand = m.hand; more = m.more; mine = m.mine; if (sel >= hand.length || !hand.length) sel = -1; tray(); } if (n <= 5 && n !== beat && more) { beat = n; snd.tick(); } if (left < 0.4 && more && sel >= 0 && can()) lay(); say("", r.n === 1 && more && !pressed ? "相手をはめる罠を置く\n道をさわると場所が変わる" : ""); return hud(); }
      if (!m.p) return; last = m.p; smooth.push(m.k, m.p); if (Math.abs(t - m.s) > 0.12) t = m.s; else t += (m.s - t) * 0.1; if (m.f) { fires = []; for (let i = 0; i < m.f.length; i += 5) { const [x, y, z, by, R] = m.f.slice(i, i + 5); fires.push({ x, y, t: z, by, r: R }); } } ghosts = (m.g || []).map(([x, y, by]) => ({ x, y, by }));
      const B = JSON.stringify(m.b || []); if (B !== shape.b) { shape.b = B; world.broke = new Map(); for (let i = 0; i < (m.b || []).length; i += 2) world.broke.set(m.b[i], m.b[i + 1] ? 1 : -1); shape(); } for (const e of m.e || []) hear(e);
      const p = m.p[me]; if (!p[4]) ahead.reset(null); else { if (!ahead.p || p[8]) { ahead.reset(runner(me, st[me], p[0], p[1])); ahead.p.a = ang; } ahead.fix(p[0], p[1], m.q, m.qk, 30, 1.6); }
      if (r.ph === "ready") { const k = r.king; if (n !== beat) { beat = n; snd.tick(); } words(); say("", k < 0 ? (r.n === 1 ? "罠をよけて、上の出口へ走る" : "") : k === me ? "あなたは賞金首。ねらわれる" : `${names[k]}は賞金首。倒すと2点`, ""); }
      else if (r.ph === "run") say("", !p[4] ? "" : !moved && m.s > 0.6 ? "指をすべらせて走る" : r.n === 1 && !tip && m.s > 1.2 && m.s < 6 ? "穴と刃は「とぶ」でこえる" : "");
      else if (r.ph === "end" && !over) { const w = r.won, done = r.sc.some((n) => n >= r.goal); say(done ? "決着" : w < 0 ? "全員、倒れた" : w === me ? "1着" : `${names[w]}が1着`, r.gain.map((n, i) => (n ? `${names[i]}　+${n}点` : "")).filter(Boolean).join("\n"), w < 0 ? "" : SOUL[w]); }
    },
    resume() { ahead.sent.clear(); smooth.clear(); },
    over() { over = true; say(""); snd.sfx("fanfare"); snd.music("win"); },
    stop() { stop(); snd.music(null); $("pick").hidden = $("tray").hidden = true; $("bomb").hidden = false; $("bomb").textContent = ""; $("pads").style.visibility = $("view").style.visibility = ""; icons = []; ui.close(); },
    // 結果の画像: 勝った人が、穴をとびこえるところ
    paint(g, x, y, w, end) { const h = (w * 5) / 8, d = new Demo(end.cards[end.win], null, SOUL[end.win]); d.add = "win"; d.reset(); for (let k = 0; k < 400 && !(d.f.p[0].x > 3.9); k++) d.step(1 / 90); d.fx.w = []; d.fx.a = []; d.zs = [0.9]; g.save(); g.beginPath(); g.roundRect(x, y, w, h, 30); g.clip(); g.translate(x, y); d.show(g, w, h, 1.3, 0.01); g.restore(); },
    peek: () => ({ me, r, last, p: ahead.p, late: ahead.late, t, left, view, sel, spot, dir, hand, more, mine, ok: r?.ph === "place" && !!can(), world }),
  };
}
