import { SOUL, Sparks } from "./art.js";
import { SIZES, STAGES, CLASS, CARDS, COMBO, R, combos, stats, fogAt, fly, stride } from "./tama-core.js";
import { FLOOR, GOLD, paint, slash, halo, crown } from "./tama-art.js";
import { Demo, plus } from "./tama-demo.js";
import { Ahead, Smooth } from "./ahead.js";
import { start, stop, board, say } from "./stage.js";
import * as snd from "./sound.js";
const $ = (id) => document.getElementById(id), el = (t, c, s) => { const e = document.createElement(t); if (c) e.className = c; if (s !== undefined) e.textContent = s; return e; };
const fresh = (c, k) => combos(plus(c, k)).find((q) => COMBO[q].need.includes(k) && !combos(c).includes(q)), still = (r) => r?.ph === "pick" || r?.ph === "class";

export function tama(io) {
  let me, names, r, world, last, st, q, ang, fx, rings, cuts, bul, men, lobs, mines, pools, heart, t, z, over, flash, ch, rest, hold, beat, demos, key, seen, lastSnd = {}, left, off, cam, eye;
  const ahead = new Ahead((p, dt) => r?.ph === "fight" && stride(p, dt, world)), smooth = new Smooth(30, 70);
  const play = (k, gap, ...a) => { const n = performance.now(); if (n - (lastSnd[k] || 0) > gap) { lastSnd[k] = n; snd[k](...a); } };
  function stick(dx, dy) { let a = null; if (dx !== null) { if (Math.hypot(dx, dy) < 9) return; a = (Math.round((Math.atan2(dy, dx) / 6.28319) * 40) / 40) * 6.28319; } if (a === ang) return; ang = a; if (ahead.p) ahead.p.a = a; ahead.mark(++q); io.send({ t: "mv", a, q }); }
  function act() {
    const p = ahead.p; if (!p || r.ph !== "fight" || ch < 1 || p.dash > 0) return; ch--; if (rest <= 0) rest = st[me].rest; hold = performance.now() + 220 + (ahead.late || 0) * 1000; ahead.mark(++q); io.send({ t: "dash", q }); navigator.vibrate?.(12);
    const D = CLASS[r.cls[me]].dash; if (D) { [p.dash, p.dv] = D; p.da = ang ?? last[me][2]; snd.dash(); } else if (r.cls[me] === "rei") snd.horn();
  }
  const where = (i) => off[i] || (last ? [last[i][0], last[i][1]] : [0, 0]), near = (x, y) => Math.hypot(x - cam.x, y - cam.y) < 11;
  function hear([k, a, b, c, d, e]) {
    if (k === "shot") a === me && play("pew", 60); if (k === "lob") a === me && play("lob", 90); if (k === "cut") { const [x, y] = where(a); cuts.push({ i: a, x, y, a: b, q: c, full: d, col: SOUL[a], t: 0.2 }); if (a === me) play("slash", 70); }
    if (k === "hit") { flash[a] = 0.09; const [x, y] = where(a); if (a === me) { play("hurt", 90); navigator.vibrate?.(18); fx.shake = Math.max(fx.shake, 0.3); } else if (c === me) play("tick", 60); if (a === me || c === me) fx.word(x + Math.random() * 0.6 - 0.3, y - 0.9, b, a === me ? "#ff8a70" : "#fff", Math.min(0.85, 0.42 + b / 70)); }
    if (k === "guard") { const [x, y] = where(a); fx.burst(x, y, "#ffe9a8", 14, 5, 0.1); fx.word(x, y - 1.2, "ふせいだ", "#ffe9a8", 0.55); play("thud", 90); }
    if (k === "ping") fx.burst(a, b, "#fff", 2, 2, 0.05); if (k === "pop") fx.burst(a, b, SOUL[c], 4, 2.6, 0.08); if (k === "blast") { rings.push([a, b, c, 0.25]); fx.burst(a, b, "#ffb545", 8, 4.5, 0.12); if (near(a, b)) { play("boom", 110); fx.shake = Math.max(fx.shake, 0.2); } }
    if (k === "dash" && a !== me && CLASS[r.cls[a]].dash) play("dash", 80); if (k === "ram") { const [x, y] = where(b); fx.burst(x, y, "#fff", 16, 6, 0.12); if (a === me || b === me) { snd.thud(); fx.shake = Math.max(fx.shake, 0.6); } }
    if (k === "heart") { const [x, y] = where(a); fx.word(x, y - 1.1, "回復", "#ff9a9a", 0.7); if (a === me) snd.item(); } if (k === "take" && a === me) { fx.word(where(a)[0], where(a)[1] - 1.1, r.cls[me] === "kama" ? "返した" : "奪った", "#ffe08a", 0.7); play("grab", 90); }
    if (k === "live") { const [x, y] = where(a); fx.burst(x, y, "#fff", 40, 7, 0.16); fx.word(x, y - 1.2, "生き返った", SOUL[a], 0.85); snd.live(); fx.shake = 0.8; }
    if (k === "die") {
      const two = a === r.king && b >= 0, X = Math.max(cam.x - cam.w / 2 + 3.3, Math.min(cam.x + cam.w / 2 - 3.3, c)); fx.burst(c, d, SOUL[a], 46, 7, 0.22); fx.burst(c, d, "#efe8d9", 20, 5, 0.13); if (near(c, d)) fx.shake = 1; if (a === me) eye = b;
      fx.word(X, Math.max(1, d - 0.4), b < 0 ? ["", "", "", "", "霧にのまれた", "火柱に焼かれた", "抜けた"][e] || "力尽きた" : `${names[b]}が倒した`, b < 0 ? "#cdb4ff" : SOUL[b], 0.72); if (two) { fx.word(X, Math.max(1, d - 0.4) + 0.95, "賞金首 2点", GOLD, 0.85); fx.burst(c, d, GOLD, 40, 8, 0.2); snd.live(); }
      a === me ? snd.die() : snd.slay(); navigator.vibrate?.(a === me ? 220 : b === me ? 90 : 30);
    }
  }
  function draw(g, w, h, now, dt) {
    if (still(r)) { for (const [cv, d] of demos) d.draw(cv, now); return; } if (!world) return;
    const W = world.W, H = world.H, time = now / 1000, all = Math.min((w - 8) / (W + 0.3), (h - 6) / (H + 0.7)), S = all >= w / 17.5 ? all : w / 13.5, sh = fx.shake * fx.shake * 0.3, P = smooth.at(now), e = Math.exp(-dt * 11), f = Math.exp(-dt * 13);
    ahead.run(now); g.fillStyle = "#050607"; g.fillRect(0, 0, w, h); t += dt * z; if (r.ph === "fight" && rest > 0 && (rest -= dt) <= 0) ch = Math.min(st[me].ch, ch + 1);
    off = names.map((_, i) => { if (i === me && ahead.p) return [ahead.p.x, ahead.p.y]; if (!P) return last && [last[i][0], last[i][1]]; const a = P[0][i], b = P[1][i], k = Math.abs(a[0] - b[0]) > 3 ? 1 : P[2]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; }); for (const i in flash) flash[i] -= dt;
    // 大きい場所では自分を追う。倒れたら、倒した人か、残っている人を映す
    if (last) { if (last[me][5]) eye = me; else if (!(eye >= 0 && last[eye][5])) { const n = last.findIndex((p) => p[5]); if (n >= 0) eye = n; } } const [ex, ey] = where(eye >= 0 ? eye : me), vw = w / S, vh = h / S, lim = (v, half, L, a, b) => (half * 2 >= L + a + b ? (L - a + b) / 2 : Math.max(half - a, Math.min(L + b - half, v))), cx = lim(ex, vw / 2, W, 0.25, 0.25), cy = lim(ey, vh / 2, H, 0.65, 0.25), k = cam.w ? 1 - Math.exp(-dt * 7) : 1; cam.x += (cx - cam.x) * k; cam.y += (cy - cam.y) * k; cam.w = vw; cam.h = vh;
    g.save(); g.translate(w / 2 + (Math.random() - 0.5) * sh * S, h / 2 + (Math.random() - 0.5) * sh * S); g.scale(S, S); g.translate(-cam.x, -cam.y); g.fillStyle = FLOOR[r.stage][2]; g.fillRect(-0.14, -0.14, W + 0.28, H + 0.28);
    for (const b of bul.values()) { if (r.ph !== "ready" && !b.stuck && fly(b, dt * z, world) === 2) b.stuck = 1; b.ex *= e; b.ey *= e; } for (const m of men.values()) { m.x += (m.tx - m.x) * (1 - f); m.y += (m.ty - m.y) * (1 - f); } for (const b of lobs) b.t += dt * z; for (const c of pools) c.t -= dt * z; for (const c of cuts) [c.x, c.y] = where(c.i);
    const who = !last ? [] : names.map((_, i) => { const p = last[i], mine = i === me && ahead.p; if (!p[5]) return null; const c = cuts.findLast((q) => q.i === i); return { i, x: off[i][0], y: off[i][1], f: mine ? (ahead.p.dash > 0 ? ahead.p.da : ang ?? p[2]) : p[2], run: mine ? ang !== null : p[3], hp: p[4], max: p[10], dash: mine ? ahead.p.dash > 0 : p[6], po: p[7], slow: p[8], inv: p[9], sh: p[11], swing: c?.t || 0, flash: flash[i] || 0, s: st[i] }; }).filter(Boolean);
    paint(g, { w: W, h: H, world, stage: r.stage, cols: SOUL, t, me, king: r.king, graves: r.m.graves, pools, mines, lobs, heart, st, who, men: [...men.values()], b: [...bul.values()].filter((b) => !b.stuck).map((b) => ({ ...b, x: b.x + b.ex, y: b.y + b.ey })) }, time);
    cuts = slash(g, cuts, dt * Math.max(0.4, z)); rings = halo(g, rings, dt * Math.max(0.4, z)); if (r.ph === "ready") for (const p of who) { if (p.i === me) { g.fillStyle = "#fff"; const y = p.y - (me === r.king ? 1.9 : 1.3) + Math.sin(time * 7) * 0.1; g.beginPath(); g.moveTo(p.x, y); g.lineTo(p.x - 0.26, y - 0.42); g.lineTo(p.x + 0.26, y - 0.42); g.fill(); } }
    fx.draw(g, dt * Math.max(0.35, z)); g.restore();
    // 画面の外にいる相手の方向
    if (S !== all && r.ph !== "end") for (const p of who) { const x = (p.x - cam.x) * S, y = (p.y - cam.y) * S, X = w / 2 - 16, Y = h / 2 - 16; if (p.i === eye || (Math.abs(x) < w / 2 && Math.abs(y) < h / 2)) continue; const n = Math.max(Math.abs(x) / X, Math.abs(y) / Y), a = Math.atan2(y, x); g.save(); g.translate(w / 2 + x / n, h / 2 + y / n); if (p.i === r.king) crown(g, -Math.cos(a) * 24, -Math.sin(a) * 24, 17); g.rotate(a); g.beginPath(); g.moveTo(12, 0); g.lineTo(-8, -11); g.lineTo(-8, 11); g.closePath(); g.lineWidth = 4; g.strokeStyle = "#07080a"; g.stroke(); g.fillStyle = SOUL[p.i]; g.fill(); g.restore(); }
    if (ahead.p && last?.[me][4] < last[me][10] * 0.25) { const v = g.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, h * 0.7); v.addColorStop(0, "rgba(200,30,20,0)"); v.addColorStop(1, `rgba(200,30,20,${0.35 + Math.sin(time * 7) * 0.12})`); g.fillStyle = v; g.fillRect(0, 0, w, h); }
    $("bomb").style.setProperty("--k", ch >= 1 || !last?.[me][5] ? 0 : Math.max(0, Math.min(1, rest / st[me].rest))); hud();
  }
  const hud = () => { const l = world ? Math.ceil(fogAt(world) - t) : 0, p = r.ph, s = still(r); board(names.map((_, i) => [names[i], `${r.sc[i]}/${r.goal}`, Math.min(1, r.sc[i] / r.goal), last && p === "fight" ? !!last[i][5] : true, i === r.king && !s]), me, s ? left : p === "fight" ? (l > 0 ? l : "霧") : "", s ? left <= 5 : p === "fight" && l <= 5); };
  const clock = (m, wait) => { left = Math.max(0, Math.ceil(m.l)); hud(); if (left <= 5 && left !== beat && wait) { beat = left; snd.tick(); } };
  // クラスを選ぶ画面。始まるまでは選び直せる
  function classes(m) {
    const box = $("tmPick"), mine = r.cls[me]; clock(m, !mine); if (key !== "class") {
      key = "class"; demos = []; box.style.setProperty("--c", SOUL[me]); const grid = el("div", "grid"); for (const [id, c] of Object.entries(CLASS)) {
        const b = el("button"), cv = el("canvas"), tx = el("span"), a = el("small"); b.type = "button"; b.dataset.c = id; a.append(el("i", "", c.act), c.note); tx.append(el("b", "", c.name), el("em", "", c.text), a); b.append(cv, tx); demos.push([cv, new Demo(id, {}, null, SOUL[me], true)]); b.onclick = () => { if (r.cls[me] === id) return; snd.item(); navigator.vibrate?.(20); io.send({ t: "cls", c: id }); r.cls[me] = id; mark(); }; grid.append(b);
      } box.replaceChildren(el("h2", "", "クラスをえらぶ"), grid, el("p", "note")); box.hidden = false;
    } mark();
  }
  function mark() { const mine = r.cls[me], n = r.cls.filter((c) => !c).length; for (const b of document.querySelectorAll("#tmPick .grid button")) { b.classList.toggle("got", b.dataset.c === mine); b.setAttribute("aria-pressed", b.dataset.c === mine); } document.querySelector("#tmPick .note").textContent = !mine ? "右の丸いボタンは、クラスごとに違う" : n ? `あと${n}人。それまで選び直せる` : "はじまる"; }
  // 力を選ぶ画面
  function choose(m) {
    const k = JSON.stringify([r.n, m.offer, m.picks]), box = $("tmPick"); clock(m, m.picks); if (k === key) return; key = k; demos = []; const c = r.c[me], cls = r.cls[me], list = el("div", "list"), title = el("h2", "", m.picks ? (m.two ? (m.picks === 2 ? "倒せなかったので2つ取れる" : "あと1つ取る") : "1つ取って強くなる") : "いまのあなた"); box.style.setProperty("--c", SOUL[me]);
    for (const [n, id] of m.offer.entries()) {
      const b = el("button"), cv = el("canvas"), tx = el("span"), f = fresh(c, id), own = CARDS[id].cls; b.type = "button"; tx.append(el("i", own ? "own" : "", own ? `${CLASS[own].name}だけ` : "共通"), el("b", "", CARDS[id].name)); if (c[id]) tx.append(el("small", "", `${c[id] + 1}つ目でもっと強く`)); if (f) { const u = el("u", "", `合体「${COMBO[f].name}」`); tx.append(u, el("small", "", COMBO[f].text)); b.className = "gold"; } b.append(cv, tx); demos.push([cv, new Demo(cls, c, id, SOUL[me])]);
      b.onclick = () => { if (b.disabled) return; list.querySelectorAll("button").forEach((x) => (x.disabled = x !== b)); b.classList.add("got"); b.onclick = null; f ? snd.live() : snd.item(); navigator.vibrate?.(20); setTimeout(() => io.send({ t: "pick", n }), 180); }; list.append(b);
    }
    if (!m.picks) { const cv = el("canvas", "wide"); list.append(cv, el("p", "", "ほかの人が選ぶのを待っています")); demos.push([cv, new Demo(cls, c, null, SOUL[me], true)]); }
    const mine = el("p", "mine"); mine.append(el("span", "cls", CLASS[cls].name)); for (const id in c) mine.append(el("span", "", CARDS[id].name + (c[id] > 1 ? `×${c[id]}` : ""))); for (const f of combos(c)) mine.append(el("span", "gold", COMBO[f].name)); box.replaceChildren(title, list, mine); box.hidden = false;
  }
  function round(n) {
    const next = !r || n.n !== r.n, was = r?.ph; if (next) { if (n.m) world = { W: n.m.w, H: n.m.h, g: new Set(n.m.graves.map(([x, y]) => y * n.m.w + x)), river: n.m.river, hell: n.m.hell }; ahead.reset(null); smooth.clear(); bul = new Map(); men = new Map(); rings = []; cuts = []; pools = []; lobs = []; mines = []; fx = new Sparks(); hold = rest = 0; flash = {}; beat = 0; off = []; cam = { x: 0, y: 0, w: 0, h: 0 }; eye = me; last = null; }
    r = n; st = r.c.map((c, i) => r.cls[i] && stats(r.cls[i], c)); if (next) ch = st[me]?.ch || 1; const s = still(r); $("tmPick").hidden = !s; $("pads").style.visibility = $("view").style.visibility = s ? "hidden" : ""; if (!s) { key = ""; $("bomb").textContent = CLASS[r.cls[me]].act; } if (was !== r.ph && r.ph === "fight") { snd.go(); say(""); } if (s && was !== r.ph) say("");
  }
  function words() { // 戦いの始まりに、取った力を頭の上に出す
    if (seen === r.n || !last) return; seen = r.n; r.got.forEach((L, i) => { const c = { ...r.c[i] }, W = L.map((k) => CARDS[k].name); for (const k of L) c[k]--; const now = combos(r.c[i]), old = combos(Object.fromEntries(Object.entries(c).filter((x) => x[1] > 0))); for (const f of now) if (!old.includes(f)) W.push(`合体 ${COMBO[f].name}`); W.forEach((s, n) => { const [x, y] = last[i], X = Math.max(2.6, Math.min(world.W - 2.6, x)); fx.w.push({ x: X, y: y + (y > world.H / 2 ? -1.9 - n * 0.85 : 1.5 + n * 0.85), s, col: s.startsWith("合体") ? "#ffe08a" : SOUL[i], size: 0.62, t: 2.5 }); }); });
  }
  return {
    begin(m) { const Q = io.room(); me = Q.seat; names = Q.cast.map((p) => p.name); last = null; q = 0; ang = null; t = 0; z = 0; over = false; r = null; world = null; key = ""; seen = 0; heart = null; demos = []; left = 0; ahead.clear(); $("bomb").style.setProperty("--c", SOUL[me]); start({ id: "tama", draw, stick, act }); round(m.r); hud(); snd.hum(true); },
    snap(m) {
      if (m.r) round(m.r); if (r.ph === "class") return classes(m); z = m.z; last = m.p; if (r.ph === "pick") { if (m.offer) choose(m); return; } smooth.push(m.k, m.p); if (Math.abs(t - m.s) > 0.12) t = m.s;
      if (m.a) { heart = m.h; pools = (m.c || []).map(([x, y, r, t, by, kind]) => ({ x, y, r, t, by, kind })); mines = (m.w || []).map(([by, x, y, on]) => ({ by, x, y, on })); lobs = (m.g || []).map(([by, x0, y0, x, y, t, T, r]) => ({ by, x0, y0, x, y, t, T, r })); }
      for (const e of m.e || []) hear(e);
      const p = m.p[me], now = performance.now(); if (now > hold) { ch = p[12]; rest = p[13]; } if (!p[5]) ahead.reset(null); else { if (!ahead.p) ahead.reset({ x: p[0], y: p[1], a: ang, dash: 0 }); ahead.p.v = st[me].spd; ahead.p.slow = p[8]; ahead.fix(p[0], p[1], m.q, m.qk, 30, 1.8, world.river ? world.W - 2 * R : 0); }
      if (m.a) { const on = new Set(), L = m.m || []; for (let i = 0; i < L.length; i += 4) { const id = L[i], x = L[i + 1] / 50, y = L[i + 2] / 50, b = L[i + 3], o = men.get(id); on.add(id); if (o) { if (Math.hypot(x - o.tx, y - o.ty) > 0.04) o.f = Math.atan2(y - o.ty, x - o.tx); o.tx = x; o.ty = y; o.rush = b & 4; } else men.set(id, { id, x, y, tx: x, ty: y, by: b & 3, rush: b & 4, f: 0 }); } for (const id of men.keys()) if (!on.has(id)) men.delete(id); }
      if (m.b) { const on = new Set(), lead = Math.min(0.2, ahead.p ? ahead.late || 0 : 0) * z; for (let i = 0; i < m.b.length; i += 7) { const [id, x, y, vx, vy, R, by] = m.b.slice(i, i + 7), b = { x: x / 50, y: y / 50, vx: vx / 10, vy: vy / 10, r: R / 50, by: by & 3, bo: by & 4 ? 1 : 0, kind: by & 8, nuke: st[by & 3].nuke, ex: 0, ey: 0 }, o = bul.get(id); on.add(id); if (lead && fly(b, lead, world) === 2) b.stuck = 1; const s = o ? [o.x + o.ex, o.y + o.ey] : where(b.by); if (Math.hypot(s[0] - b.x, s[1] - b.y) < 2.6) { b.ex = s[0] - b.x; b.ey = s[1] - b.y; } bul.set(id, b); } for (const id of bul.keys()) if (!on.has(id)) bul.delete(id); }
      if (r.ph === "ready") { const n = Math.ceil(m.l), k = r.king; if (n !== beat) { beat = n; snd.tick(); } if (r.n > 1) words(); say(STAGES[r.stage].name, [k < 0 ? (r.n === 1 ? `先に${r.goal}点取った人の勝ち` : STAGES[r.stage].text) : k === me ? "あなたは賞金首。ねらわれる" : `${names[k]}は賞金首。倒すと2点`].join("\n"), k >= 0 ? GOLD : ""); }
      else if (r.ph === "end" && !over) { const w = r.won, done = r.sc.some((n) => n >= r.goal); say(done ? "決着" : w < 0 ? "相打ち" : w === me ? "生き残った" : `${names[w]}が残った`, "", w < 0 ? "" : SOUL[w]); }
      else if (r.ph === "fight") { const F = fogAt(world); if (t > F && t < F + 1.8) say("", "霧が迫ってくる。真ん中へ"); else if (!p[5]) say("", r.k[me] ? "やられた" : "やられた。次は2つ取れる"); else say(""); }
    },
    resume() { ahead.sent.clear(); smooth.clear(); },
    over() { over = true; say(""); snd.toll(); snd.hum(false); },
    stop() { stop(); snd.hum(false); $("tmPick").hidden = true; $("pads").style.visibility = $("view").style.visibility = ""; $("bomb").textContent = "置く"; $("bomb").style.removeProperty("--k"); demos = []; },
    // 結果の画像: 勝った人の仕上がりを、実際に動かして1コマ切り取る
    paint(g, x, y, w, end) { const d = new Demo(end.cls[end.win], end.cards[end.win], null, SOUL[end.win]); const kama = end.cls[end.win] === "kama"; for (let k = 0; k < 400 && (k < 170 || (kama && !d.cuts.length)); k++) { d.cuts = d.cuts.filter((c) => (c.t -= 1 / 60) > 0); d.step(1 / 60); } for (const c of d.cuts) c.t = 0.13; d.fx.a = []; d.fx.w = []; const h = (w * 5) / 7; g.save(); g.beginPath(); g.roundRect(x, y, w, h, 30); g.clip(); g.translate(x, y); g.scale(w / 7, w / 7); d.show(g, 1.3, 0); g.restore(); },
    peek: () => ({ me, r, last, p: ahead.p, t, left, bul, men, cam, ch, rest, late: ahead.late, picks: demos?.length }),
  };
}
export { SIZES, STAGES };
