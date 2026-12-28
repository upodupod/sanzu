import { SOUL, Sparks } from "./art.js";
import { ULT, SIZES, STAGES, CLASS, CARDS, COMBO, R, combos, stats, fogAt, fly, stride } from "./tama-core.js";
import { GOLD, Floor, paint, slash, halo, crown, hud, feed } from "./tama-art.js";
import { LEAD } from "./chibi.js";
import { Select, Versus, Champion, shout, poster, cutin } from "./arena.js";
import { LEADER } from "./kenka-core.js";
import { INK, RED, text, slab, frame } from "./punk.js";
import { Demo } from "./tama-demo.js";
import { $ } from "./pick.js";
import { Grow } from "./tama-grow.js";
import { Ahead, Smooth } from "./ahead.js";
import { start, stop } from "./stage.js";
import * as snd from "./sound.js";
const still = (r) => r?.ph === "pick" || r?.ph === "class";
export const ROSTER = Object.entries(CLASS).map(([c, q]) => ({ c, id: LEAD[c], name: q.name, en: LEADER[LEAD[c]].en, col: LEADER[LEAD[c]].col, role: q.role, text: `${q.text}\nボタンで「${q.act}」 ${q.note}\n奥義「${q.ult[0]}」 ${q.ult[1]}`, bars: q.bars.map((n, i) => [["射程", "威力", "動き"][i], n]) }));
const lead = (c) => ROSTER.find((q) => q.c === c);

export function tama(io) {
  let me, names, r, world, last, st, q, ang, fx, rings, cuts, bul, men, lobs, mines, pools, heart, t, z, over, flash, ch, rest, hold, beat, key, seen, lastSnd = {}, left, off, cam, eye, sel, vs, champ, floor, an, log, froze, chain, call, was, mock, dead, lanes = [], cut = null, told = 0, taught = 0, sentU = 0;
  let grow = null;
  const ahead = new Ahead((p, dt) => r?.ph === "fight" && stride(p, dt, world)), smooth = new Smooth(30, 70);
  const play = (k, gap, ...a) => { const n = performance.now(); if (n - (lastSnd[k] || 0) > gap) { lastSnd[k] = n; snd[k](...a); } };
  function stick(dx, dy) { let a = null; if (dx !== null) { if (Math.hypot(dx, dy) < 9) return; a = (Math.round((Math.atan2(dy, dx) / 6.28319) * 40) / 40) * 6.28319; } if (a === ang) return; ang = a; if (ahead.p) ahead.p.a = a; ahead.mark(++q); io.send({ t: "mv", a, q }); }
  function act() {
    const p = ahead.p; if (!p || r.ph !== "fight" || ch < 1 || p.dash > 0) return; ch--; if (rest <= 0) rest = st[me].rest; hold = performance.now() + 220 + (ahead.late || 0) * 1000; ahead.mark(++q); io.send({ t: "dash", q }); navigator.vibrate?.(12);
    const D = CLASS[r.cls[me]].dash; if (D) { [p.dash, p.dv] = D; p.da = ang ?? last[me][2]; snd.dash(); } else if (r.cls[me] === "rei") snd.horn();
  }
  function ougi() { if (!ahead.p || r.ph !== "fight" || !(last?.[me][14] >= 1) || performance.now() - sentU < 500) return void ($("ougi").hidden || snd.sfx("no", { gap: 200 })); sentU = performance.now(); io.send({ t: "ult", q }); navigator.vibrate?.(30); }
  const where = (i) => off[i] || (last ? [last[i][0], last[i][1]] : [0, 0]), near = (x, y) => Math.hypot(x - cam.x, y - cam.y) < 11;
  const KO = { 4: "霧にのまれた", 5: "火柱で焼けた", 6: "抜けた" };
  function hear([k, a, b, c, d, e]) {
    const kick = (i) => ((an[i] ||= {}).kick = 1);
    if (k === "shot") { kick(a); snd.sfx("shot", { gap: 55, vol: a === me ? 1 : 0.35, rate: 0.94 + Math.random() * 0.12 }); } if (k === "lob") { kick(a); snd.sfx("lob", { gap: 90, vol: a === me ? 1 : 0.4 }); }
    if (k === "cut") { const [x, y] = where(a); cuts.push({ i: a, x, y, a: b, q: c, full: d, col: SOUL[a], t: 0.2 }); snd.sfx("slash", { gap: 70, vol: a === me ? 1 : 0.45, rate: 0.92 + Math.random() * 0.16 }); }
    if (k === "hit") { flash[a] = 0.09; const [x, y] = where(a); fx.burst(x, y - 0.2, SOUL[a], 3, 4, 0.1); if (a === me) { snd.sfx("hurt", { gap: 90 }); navigator.vibrate?.(18); fx.shake = Math.max(fx.shake, Math.min(0.7, 0.28 + b / 90)); } else if (c === me) snd.sfx("tick2", { gap: 60, rate: 0.9 + b / 120 }); if (a === me || c === me) fx.word(x + Math.random() * 0.6 - 0.3, y - 1, b, a === me ? "#ff5a5a" : d === 8 ? GOLD : "#fff", Math.min(1.25, 0.5 + b / 62)); }
    if (k === "guard") { const [x, y] = where(a); fx.burst(x, y, "#8fe0ff", 14, 5, 0.12); fx.word(x, y - 1.2, "防いだ", "#8fe0ff", 0.6); snd.sfx("guard", { gap: 90 }); }
    if (k === "ping") fx.burst(a, b, "#fff", 2, 2, 0.05); if (k === "pop") fx.burst(a, b, SOUL[c], 4, 3, 0.09); if (k === "blast") { rings.push([a, b, c, 0.25]); fx.burst(a, b, "#ffd21f", 8, 5, 0.13); floor?.stain(a, b, c * 0.5, INK, Math.round(a * 9), 0.3); if (near(a, b)) { snd.sfx("blast", { gap: 80, vol: d === me ? 1 : 0.7, rate: 0.9 + Math.random() * 0.2 }); fx.shake = Math.max(fx.shake, 0.24); } }
    if (k === "dash") { if (a !== me && CLASS[r.cls[a]].dash) snd.sfx("dash", { gap: 80, vol: 0.4 }); } if (k === "ram") { const [x, y] = where(b); fx.burst(x, y, "#fff", 16, 7, 0.14); if (a === me || b === me) { snd.sfx("ram"); fx.shake = Math.max(fx.shake, 0.6); } }
    if (k === "ult") { const s = names.length === 2 ? (a === me ? 0 : 1) : a % 2; cut = { t: 0, T: 0.9, side: s, lead: lead(r.cls[a]), name: CLASS[r.cls[a]].ult[0], label: a === me ? "奥義" : `${names[a]}の奥義` }; const [x, y] = where(a); fx.burst(x, y, GOLD, 26, 8, 0.18); rings.push([x, y, 1.2, 0.25]); snd.sfx("ult", { vol: a === me ? 1 : 0.8 }); fx.shake = Math.max(fx.shake, 0.55); if (a === me) froze = performance.now() + 60; navigator.vibrate?.(a === me ? 60 : 25); }
    if (k === "reap") { const c0 = Math.cos(d), s0 = Math.sin(d); for (let n = 0; n < 12; n++) { const X = b + c0 * n * 1.3, Y = c + s0 * n * 1.3; if (X < 0 || Y < 0 || X > world.W || Y > world.H) break; fx.burst(X, Y, n % 2 ? "#fff" : "#5fe0ff", 6, 8, 0.14); floor?.stain(X, Y, 0.4, INK, n * 3 + r.n, 0.35); } snd.sfx("break"); snd.sfx("slash", { rate: 0.7 }); fx.shake = 1; }
    if (k === "heart") { const [x, y] = where(a); fx.word(x, y - 1.1, "回復", "#7dff9a", 0.75); if (a === me) snd.sfx("heal"); } if (k === "take" && a === me) { fx.word(where(a)[0], where(a)[1] - 1.1, r.cls[me] === "kama" ? "返した" : "奪った", GOLD, 0.75); snd.sfx("block", { gap: 90 }); }
    if (k === "live") { const [x, y] = where(a); fx.burst(x, y, "#fff", 40, 8, 0.18); fx.word(x, y - 1.2, "生き返った", SOUL[a], 0.95); snd.sfx("live"); fx.shake = 0.8; }
    if (k === "die") {
      const two = a === r.king && b >= 0, X = Math.max(cam.x - cam.w / 2 + 2, Math.min(cam.x + cam.w / 2 - 2, c)), Y = Math.max(cam.y - cam.h / 2 + 2, d - 0.5); fx.burst(c, d, SOUL[a], 46, 9, 0.26); fx.burst(c, d, "#fff", 20, 6, 0.15); rings.push([c, d, 1.5, 0.25]); floor?.stain(c, d, 0.75, SOUL[a], a * 5 + r.n, 0.8); if (near(c, d)) fx.shake = 1; if (a === me) { eye = b; dead = performance.now(); }
      log.push({ a: b < 0 ? "" : names[b], ca: SOUL[Math.max(0, b)], b: names[a], cb: SOUL[a], how: b < 0 ? KO[e] || "力尽きた" : "", me: a === me || b === me, t: 0 }); if (log.length > 4) log.shift();
      fx.word(X, Y, b < 0 ? KO[e] || "力尽きた" : "撃破", b < 0 ? "#cdb4ff" : SOUL[b], 1.1); if (two) { fx.word(X, Y + 1.1, "賞金首 2点", GOLD, 0.95); fx.burst(c, d, GOLD, 40, 8, 0.2); }
      if (b === me) { const n = performance.now(); chain = n - (was || -9e9) < 6000 ? chain + 1 : 1; was = n; if (chain > 1) snd.sfx("v_multi", { at: 0.15 }); if (chain > 1) call = { t: 0, big: ["", "", "二連撃破", "三連撃破"][Math.min(3, chain)], sub: "", col: GOLD }; } snd.sfx(a === me ? "down" : "kill", { vol: a === me || b === me ? 1 : 0.7 }); if (a === me || b === me) froze = performance.now() + 75; navigator.vibrate?.(a === me ? 220 : b === me ? 90 : 30);
    }
  }
  function draw(g, w, h, now, dt) {
    if (champ) return champ.draw(g, w, h, dt); if (!r) return;
    if (r.ph === "class") return sel?.draw(g, w, h, dt, { names, me, picks: r.cls.map((c) => c && LEAD[c]), left: Math.max(0, Math.ceil(left)) });
    if (still(r)) { g.fillStyle = INK; g.fillRect(0, 0, w, h); const u = grow?.m; if (u) grow.draw(g, w, h, dt, { top: 58, c: r.c[me], title: u.picks ? (r.gold && u.offer[0]?.[0] === "*" ? "金の夜! 合体技を1つ" : u.two ? (u.picks === 2 ? "倒せなかったので2つ" : "もう1つ取る") : "力を1つ取る") : names.length > 2 ? "ほかの人を待っている" : "相手がえらんでいる", who: names.map((n, i) => ({ name: n, id: LEAD[r.cls[i]], col: SOUL[i], c: r.c[i], wait: r.wait[i], me: i === me })) }); return bar(g, w, now / 1000); } if (!world) return;
    if (vs) { if (r.ph === "ready" && left > 1.9) return vs.draw(g, w, h, dt, { left: left - 1.9 }); vs = null; }
    if (froze > now) return void ahead.run(now); g.save(); const HH = h, z0 = Math.max(0.35, z); h -= 58; g.translate(0, 58); g.beginPath(); g.rect(0, 0, w, h); g.clip();
    const dpr = g.canvas.width / w, W = world.W, H = world.H, time = now / 1000, all = Math.min((w - 8) / (W + 0.3), (h - 4) / (H + 1.95)), S = all >= w / 17.5 ? all : w / 13.5, sh = fx.shake * fx.shake * 0.3, P = smooth.at(now), e = Math.exp(-dt * 11), f = Math.exp(-dt * 13);
    ahead.run(now); g.fillStyle = INK; g.fillRect(0, 0, w, h); t += dt * z; if (r.ph === "fight" && rest > 0 && (rest -= dt) <= 0) ch = Math.min(st[me].ch, ch + 1);
    off = names.map((_, i) => { if (i === me && ahead.p) return [ahead.p.x, ahead.p.y]; if (!P) return last && [last[i][0], last[i][1]]; const a = P[0][i], b = P[1][i], k = Math.abs(a[0] - b[0]) > 3 ? 1 : P[2]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; }); for (const i in flash) flash[i] -= dt;
    // 大きい場所では自分を追う。倒れたら、倒した人か、残っている人を映す
    if (last) { if (last[me][5]) eye = me; else if (!(eye >= 0 && last[eye][5])) { const n = last.findIndex((p) => p[5]); if (n >= 0) eye = n; } } const [ex, ey] = where(eye >= 0 ? eye : me), vw = w / S, vh = h / S, lim = (v, half, L, a, b) => (half * 2 >= L + a + b ? (L - a + b) / 2 : Math.max(half - a, Math.min(L + b - half, v))), cx = lim(ex, vw / 2, W, 0.25, 0.25), cy = lim(ey, vh / 2, H, 1.35, 0.6), k = cam.w ? 1 - Math.exp(-dt * 7) : 1; cam.x += (cx - cam.x) * k; cam.y += (cy - cam.y) * k; cam.w = vw; cam.h = vh;
    g.save(); g.translate(w / 2 + (Math.random() - 0.5) * sh * S, h / 2 + (Math.random() - 0.5) * sh * S); g.scale(S, S); g.translate(-cam.x, -cam.y); 
    for (const b of bul.values()) { if (r.ph !== "ready" && !b.stuck && fly(b, dt * z, world) === 2) b.stuck = 1; b.ex *= e; b.ey *= e; } for (const m of men.values()) { m.x += (m.tx - m.x) * (1 - f); m.y += (m.ty - m.y) * (1 - f); } for (const b of lobs) b.t += dt * z; for (const L of lanes) L.t += dt * z; lanes = lanes.filter((L) => L.t < L.T + 0.4); if (cut && (cut.t += dt) > cut.T) cut = null; for (const c of pools) c.t -= dt * z; for (const c of cuts) [c.x, c.y] = where(c.i);
    const who = !last ? [] : names.map((_, i) => { const p = last[i], mine = i === me && ahead.p; if (!p[5]) return null; const c = cuts.findLast((q) => q.i === i); return { i, x: off[i][0], y: off[i][1], f: mine ? (ahead.p.dash > 0 ? ahead.p.da : ang ?? p[2]) : p[2], run: mine ? ang !== null : p[3], hp: p[4], max: p[10], dash: mine ? ahead.p.dash > 0 : p[6], po: p[7], slow: p[8], inv: p[9], sh: p[11], ou: p[14], swing: c?.t || 0, flash: flash[i] || 0, s: st[i] }; }).filter(Boolean);
    paint(g, { floor, an, w: W, h: H, world, stage: r.stage, cols: SOUL, t, me, king: r.king, graves: r.m.graves, pools, mines, lobs, lanes, under: cut && (() => { g.save(); g.setTransform(dpr, 0, 0, dpr, 0, 58 * dpr); const [FW, FH] = frame(g, w, h); cutin(g, FW, FH, cut, { y: FH * 0.2, h: 104 }); g.restore(); }), heart, st, who, men: [...men.values()], b: [...bul.values()].filter((b) => !b.stuck).map((b) => ({ ...b, x: b.x + b.ex, y: b.y + b.ey })) }, time, dt * (r.ph === "ready" ? 1 : z0));
    cuts = slash(g, cuts, dt * Math.max(0.4, z)); rings = halo(g, rings, dt * Math.max(0.4, z)); if (r.ph === "ready") for (const p of who) { if (p.i === me) { g.fillStyle = "#fff"; const y = p.y - (me === r.king ? 1.9 : 1.3) + Math.sin(time * 7) * 0.1; g.beginPath(); g.moveTo(p.x, y); g.lineTo(p.x - 0.26, y - 0.42); g.lineTo(p.x + 0.26, y - 0.42); g.fill(); } }
    fx.draw(g, dt * Math.max(0.35, z)); g.restore();
    // 画面の外にいる相手の方向
    if (S !== all && r.ph !== "end") for (const p of who) { const x = (p.x - cam.x) * S, y = (p.y - cam.y) * S, X = w / 2 - 16, Y = h / 2 - 16; if (p.i === eye || (Math.abs(x) < w / 2 && Math.abs(y) < h / 2)) continue; const n = Math.max(Math.abs(x) / X, Math.abs(y) / Y), a = Math.atan2(y, x); g.save(); g.translate(w / 2 + x / n, h / 2 + y / n); if (p.i === r.king) crown(g, -Math.cos(a) * 24, -Math.sin(a) * 24, 17); g.rotate(a); g.beginPath(); g.moveTo(12, 0); g.lineTo(-8, -11); g.lineTo(-8, 11); g.closePath(); g.lineWidth = 4; g.strokeStyle = "#0b0507"; g.stroke(); g.fillStyle = SOUL[p.i]; g.fill(); g.restore(); }
    // 命が少ないと、ふちから赤い刃が迫る
    if (ahead.p && last?.[me][4] < last[me][10] * 0.25) { g.fillStyle = RED; g.globalAlpha = 0.75; const B = 1 + Math.sin(time * 9) * 0.3; for (let n = 0; n < 34; n++) { const q = ((n * 0.618) % 1), side = n % 4, L = (18 + ((n * 37) % 30)) * B; g.beginPath(); if (side < 2) { const y = q * h, x = side ? w : 0, d = side ? -L : L; g.moveTo(x, y - 9); g.lineTo(x + d, y); g.lineTo(x, y + 9); } else { const x = q * w, y = side === 2 ? 0 : h, d = side === 2 ? L : -L; g.moveTo(x - 9, y); g.lineTo(x, y + d); g.lineTo(x + 9, y); } g.fill(); } g.globalAlpha = 1; }
    words2(g, w, h, time, dt); g.restore(); h = HH; bar(g, w, time); log = feed(g, w, 66, log, dt);
    { const u = last?.[me][5] ? last[me][14] || 0 : 0, o = $("ougi"), full = u >= 1 && performance.now() - sentU > 500; o.style.setProperty("--u", u.toFixed(2)); o.classList.toggle("full", full); if (full && !told && r.ph === "fight") { told = time; taught++; snd.sfx("gold"); navigator.vibrate?.([20, 30, 20]); } if (!full) told = 0; }
    $("bomb").style.setProperty("--k", ch >= 1 || !last?.[me][5] ? 0 : Math.max(0, Math.min(1, rest / st[me].rest)));
  }
  // 大きな掛け声。始まり、連続撃破、決着
  function words2(g, w, h, time, dt) {
    g.save(); const [W, H] = frame(g, w, h), k = r.king, foot = (s, col = "#fff", ink = INK) => { const q = text(g, s, -9999, 0, 18, INK), x = W / 2 - q / 2 - 14, y = H - 46; slab(g, x, y, q + 28, 32, 7, ink); text(g, s, W / 2 + 4, y + 23, 18, col, { al: "center" }); };
    if (r.ph === "ready") { const n = Math.ceil(left / 0.6), T = 0.6 - (left - (n - 1) * 0.6); if (n <= 3 && n > 0) shout(g, W, H, T, 0.62, `${n}`, r.n > 1 ? { px: 84, y: 0.52 } : { px: 120, y: 0.4 }); else { const e = Math.min(1, (2.4 - left) * 9), p = STAGES[r.stage]; if (left < 2.45 || r.n === 1) { g.save(); g.translate((1 - e) * W, H * 0.34); g.rotate(-0.09); slab(g, -40, -62, W + 90, 104, 0, RED); text(g, p.name, W / 2, 6, 62, "#fff", { al: "center", rim: INK, w: 0.2 }); text(g, p.text, W / 2, 32, 17, "#fff", { al: "center" }); text(g, `第${r.n}戦`, 24, -74, 24, "#fff", { rim: INK, w: 0.3 }); g.restore(); } } if (k >= 0) foot(k === me ? "あなたは賞金首。全員にねらわれる" : `${names[k]}は賞金首。倒すと2点`, INK, GOLD); else foot(r.n === 1 ? `倒すと1点。先に${r.goal}点で勝ち` : "指で動く。攻撃は勝手に出る"); }
    if (call) { call.t += dt; if (call.t > (call.T || 1)) call = null; else shout(g, W, H, call.t, call.T || 1, call.big, { sub: call.sub, col: call.col || "#fff", band: call.band || RED, px: call.px || 82, y: call.y || 0.3 }); }
    if (r.ph === "fight") { const F = fogAt(world); if (t > F && t < F + 2) foot("霧が迫ってくる。真ん中へ!", "#fff", "#7a1a9c"); else if (told > 0 && time - told < 2 && taught < 4 && last?.[me][5]) foot("奥義がたまった! 光るボタンをおせ", INK, GOLD); else if (last && !last[me][5]) foot(r.k[me] ? "やられた" : "やられた。次は力を2つ取れる", "#fff", RED); }
    g.restore();
  }
  const bar = (g, w, time) => { const l = world ? Math.ceil(fogAt(world) - t) : 0, s = still(r), o = names.length === 2 ? [me, 1 - me] : names.map((_, i) => i), f = r.ph === "fight"; hud(g, w, o.map((i) => ({ name: names[i], id: r.cls[i] && LEAD[r.cls[i]], col: SOUL[i], sc: r.sc[i], ou: last?.[i][14] || 0, hp: s || !last ? 1 : last[i][4] / last[i][10], on: s || !last || !!last[i][5], king: i === r.king && !s, me: i === me })), r.goal, s ? Math.max(0, Math.ceil(left)) : f ? (l > 0 ? l : "霧") : "撃", s ? left <= 5 : f && l <= 5, time); };
  const clock = (m, wait) => { left = m.l; const n = Math.ceil(left); if (n <= 5 && n !== beat && wait) { beat = n; snd.sfx("tick"); } };
  const full = (on) => { const s = $("play").dataset; if (on) s.full = 1; else delete s.full; };
  // リーダーを選ぶ画面。始まるまでは選び直せる。右上で、実際の戦い方を動かして見せる
  function classes(m) {
    clock(m, !r.cls[me]); if (sel) return; mock = {}; full(true); snd.music("select"); snd.sfx("v_choose"); snd.ready("fight");
    sel = new Select({ roster: ROSTER, onpick: (id) => { const c = ROSTER.find((q) => q.id === id).c; r.cls[me] = c; io.send({ t: "cls", c }); }, inset: (g, id, x, y, w, h, dt) => { const c = ROSTER.find((q) => q.id === id).c; (mock[c] ||= new Demo(c, {}, null, SOUL[me], true)).into(g, w, h, performance.now() / 1000, dt); } }); if (r.cls[me]) sel.sent = LEAD[r.cls[me]];
  }
  function round(n) {
    const next = !r || n.n !== r.n, old = r?.ph; if (next) { if (n.m) { floor = new Floor(n.m.w, n.m.h, n.stage, 56); } an = names.map(() => ({})); log = []; froze = 0; chain = 0; call = null; dead = 0; if (n.m) world = { W: n.m.w, H: n.m.h, g: new Set(n.m.graves.map(([x, y]) => y * n.m.w + x)), river: n.m.river, hell: n.m.hell }; ahead.reset(null); smooth.clear(); bul = new Map(); men = new Map(); rings = []; cuts = []; pools = []; lobs = []; mines = []; lanes = []; cut = null; fx = new Sparks(); hold = rest = 0; flash = {}; beat = 0; off = []; cam = { x: 0, y: 0, w: 0, h: 0 }; eye = me; last = null; }
    r = n; st = r.c.map((c, i) => r.cls[i] && stats(r.cls[i], c)); if (next) ch = st[me]?.ch || 1; const s = still(r); $("pads").style.visibility = s ? "hidden" : ""; if (!s) { grow = null; $("bomb").textContent = CLASS[r.cls[me]].act; sel = null; }
    if (old !== r.ph) { if (r.ph === "ready" && r.n === 1 && old === "class") { full(true); const o = names.length === 2 ? [me, 1 - me] : names.map((_, i) => i); vs = new Versus(o.map((i) => ({ id: LEAD[r.cls[i]], name: names[i], col: SOUL[i], lead: lead(r.cls[i]), sub: lead(r.cls[i]).role, me: i === me }))); } if (r.ph === "ready") snd.music("fight"); if (r.ph === "fight") { full(false); snd.sfx("go"); snd.sfx("v_fight"); call = { t: 0, big: "撃て!", T: 0.7, px: 130, y: 0.4 }; } if (r.ph === "pick") { full(true); snd.music("grow"); if (r.gold) snd.sfx("gold"); } if (r.ph === "end" && old === "fight") { const w = r.won, done = r.sc.some((n) => n >= r.goal); snd.sfx(done || w === me ? "ko" : "end"); if (w < 0) snd.sfx("v_tie", { at: 0.4 }); call = { t: -0.25, T: done ? 2.4 : 1.9, big: done ? "決着" : w < 0 ? "相打ち" : w === me ? "生き残った" : "K.O.", sub: done || w < 0 ? "" : w === me ? "" : `${names[w]}が残った`, px: 116, y: 0.36, col: w === me ? GOLD : "#fff" }; } }
  }
  function words() { // 戦いの始まりに、取った力を頭の上に出す
    if (seen === r.n || !last) return; seen = r.n; r.got.forEach((L, i) => { const c = { ...r.c[i] }, W = L.map((k) => CARDS[k].name); for (const k of L) c[k]--; const now = combos(r.c[i]), old = combos(Object.fromEntries(Object.entries(c).filter((x) => x[1] > 0))); for (const f of now) if (!old.includes(f)) W.push(`合体 ${COMBO[f].name}`); W.forEach((s, n) => { const [x, y] = last[i], X = Math.max(2.6, Math.min(world.W - 2.6, x)); fx.w.push({ k: 0, a: 0, x: X, y: y + (y > world.H / 2 ? -1.9 - n * 0.85 : 1.5 + n * 0.85), s, col: s.startsWith("合体") ? "#ffe08a" : SOUL[i], size: 0.62, t: 2.5 }); }); });
  }
  return {
    begin(m) { const Q = io.room(); me = Q.seat; names = Q.cast.map((p) => p.name); last = null; q = 0; ang = null; t = 0; z = 0; over = false; r = null; world = null; seen = 0; heart = null; left = 0; sel = vs = champ = null; log = []; an = []; was = 0; beat = 0; froze = 0; ahead.clear(); $("bomb").style.setProperty("--c", SOUL[me]); $("ougi").hidden = false; start({ id: "tama", draw, stick, act, ult: ougi, touch: (k, x, y) => (r?.ph === "class" && sel ? sel.touch(k, x, y) : r?.ph === "pick" ? void grow?.touch(k, x, y) : champ || vs ? true : false) }); round(m.r); if (r.ph === "fight" || r.ph === "end") { full(false); snd.music("fight"); } },
    snap(m) {
      if (m.r) round(m.r); if (r.ph === "class") return classes(m); left = m.l; z = m.z; last = m.p; if (r.ph === "pick") { if (m.offer) { clock(m, m.picks); grow ||= new Grow({ cls: r.cls[me], lead: lead(r.cls[me]), demo: (id) => new Demo(r.cls[me], r.c[me], id, SOUL[me]), onpick: (n, id) => { snd.sfx(id[0] === "*" ? "kiwami" : "item"); navigator.vibrate?.(20); setTimeout(() => io.send({ t: "pick", n }), 200); } }); if (grow.show({ ...m, gold: r.gold }) && m.picks) snd.sfx("deal"); } return; } smooth.push(m.k, m.p); if (Math.abs(t - m.s) > 0.12) t = m.s;
      if (m.a) { heart = m.h; pools = (m.c || []).map(([x, y, r, t, by, kind]) => ({ x, y, r, t, by, kind })); mines = (m.w || []).map(([by, x, y, on]) => ({ by, x, y, on })); lobs = (m.g || []).map(([by, x0, y0, x, y, t, T, r, ult]) => ({ by, x0, y0, x, y, t, T, r, ult })); lanes = (m.n || []).map(([by, x, y, a, t, T, w]) => ({ by, x, y, a, t, T, w })); }
      for (const e of m.e || []) hear(e);
      const p = m.p[me], now = performance.now(); if (now > hold) { ch = p[12]; rest = p[13]; } if (!p[5]) ahead.reset(null); else { if (!ahead.p) ahead.reset({ x: p[0], y: p[1], a: ang, dash: 0 }); ahead.p.v = st[me].spd; ahead.p.slow = p[8]; ahead.fix(p[0], p[1], m.q, m.qk, 30, 1.8, world.river ? world.W - 2 * R : 0); }
      if (m.a) { const on = new Set(), L = m.m || []; for (let i = 0; i < L.length; i += 4) { const id = L[i], x = L[i + 1] / 50, y = L[i + 2] / 50, b = L[i + 3], o = men.get(id); on.add(id); if (o) { if (Math.hypot(x - o.tx, y - o.ty) > 0.04) o.f = Math.atan2(y - o.ty, x - o.tx); o.tx = x; o.ty = y; o.rush = b & 4; } else men.set(id, { id, x, y, tx: x, ty: y, by: b & 3, rush: b & 4, f: 0 }); } for (const id of men.keys()) if (!on.has(id)) men.delete(id); }
      if (m.b) { const on = new Set(), lead = Math.min(0.2, ahead.p ? ahead.late || 0 : 0) * z; for (let i = 0; i < m.b.length; i += 7) { const [id, x, y, vx, vy, R, by] = m.b.slice(i, i + 7), b = { x: x / 50, y: y / 50, vx: vx / 10, vy: vy / 10, r: R / 50, by: by & 3, bo: by & 4 ? 1 : 0, kind: by & 8, ult: by & 16, nuke: by & 16 || st[by & 3].nuke, ex: 0, ey: 0 }, o = bul.get(id); on.add(id); if (lead && fly(b, lead, world) === 2) b.stuck = 1; const s = o ? [o.x + o.ex, o.y + o.ey] : where(b.by); if (Math.hypot(s[0] - b.x, s[1] - b.y) < 2.6) { b.ex = s[0] - b.x; b.ey = s[1] - b.y; } bul.set(id, b); } for (const id of bul.keys()) if (!on.has(id)) bul.delete(id); }
      if (r.ph === "ready") { const n = Math.ceil(m.l / 0.6); if (n !== beat && n <= 3 && n > 0) { beat = n; snd.sfx("count", { rate: 1.24 - n * 0.08 }); if (r.n === 1) snd.sfx(`v_${n}`); } if (r.n > 1) words(); if (left < 1.9) full(false); }
    },
    resume() { ahead.sent.clear(); smooth.clear(); },
    over(m) { over = true; full(true); $("pads").style.visibility = "hidden"; const q = lead(m.cls[m.win]); champ = new Champion({ id: q.id, name: names[m.win], lead: q }); snd.music("win"); snd.sfx("fanfare"); },
    stop() { stop(); $("ougi").hidden = true; snd.music(null); full(false); champ = vs = sel = null; r = null; $("pads").style.visibility = ""; $("bomb").textContent = ""; $("bomb").style.removeProperty("--k"); }, wide: true,
    who: (end, i) => LEAD[end.cls[i]], paint(g, x, y, w, end) { poster(g, x, y, w, LEAD[end.cls[end.win]]); },
    peek: () => ({ me, r, last, p: ahead.p, t, left, bul, men, cam, ch, rest, late: ahead.late, grow, sel, vs, champ, log, floor }),
  };
}
export { SIZES, STAGES };
