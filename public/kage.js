import { SOUL, spirit, flame, Sparks } from "./art.js";
import { KAGE, glide } from "./shared.js";
import { Ahead, Smooth } from "./ahead.js";
import { start, stop, board, say } from "./stage.js";
import { INK, GOLD, dark, halftone, waves } from "./punk.js";
import * as snd from "./sound.js";
const { N, RUSH, SEC } = KAGE, A = N * N, TOP = SOUL.map((c) => dark(c, 0.78)), LIT = SOUL.map((c) => dark(c, 0.92)), SIDE = SOUL.map((c) => dark(c, 0.36));

export function kage(io) {
  let own, me, names, trails, share, left, orbs, last, held, sent, sentAt, q, cam, flash, dead, t0, map, stale, over, beat;
  const ahead = new Ahead((p, dt) => glide(p, dt, p.mul || 1)), smooth = new Smooth(30, 90);
  let fx = new Sparks();
  const runs = (d) => { for (let i = 0; i < d.length; i += 3) own.fill(d[i + 2], d[i], d[i] + d[i + 1]); stale = true; };
  function pump(now) {
    if (held === null || !ahead.p || held === sent || now - sentAt < 45) return;
    sent = held; sentAt = now; ahead.p.ta = held; ahead.mark(++q); io.send({ t: "aim", a: Math.round(held * 1000) / 1000, q });
  }
  function hear([k, i, a, b, x, y]) {
    const mine = i === me;
    if (k === "cap") { trails[i] = []; if (mine) { snd.grab(Math.min(20, a / 20)); if (a > 25) fx.word(cam.x, cam.y - 2, `+${Math.round((a / A) * 1000) / 10}%`, SOUL[i], 1.5); } }
    if (k === "orb" && mine) snd.item();
    if (k === "born") { trails[i] = []; if (mine) { dead = null; say(""); } }
    if (k === "die") {
      trails[i] = []; fx.burst(x, y, SOUL[i], 44, 15, 0.45); fx.burst(x, y, "#ffffff", 14, 9, 0.3);
      if (mine) { fx.shake = 1; snd.die(); navigator.vibrate?.(180); dead = true; say(a >= 0 ? `${names[a]}に踏まれた` : a === -2 ? "自分の線を踏んだ" : "相打ち", b > 0 ? (a >= 0 ? "土地をすべて奪われた" : "土地をすべて失った") : "", a >= 0 ? SOUL[a] : ""); }
      else if (a === me) { fx.shake = 0.5; snd.slay(); navigator.vibrate?.(50); fx.word(x, y - 1, b > 0 ? `奪った +${Math.round((b / A) * 1000) / 10}%` : "踏んだ", SOUL[me], 1.8); }
    }
  }
  const hud = () => { const l = Math.ceil(left); board(names.map((n, i) => [n, `${(share[i] || 0) < 10 ? share[i] || 0 : Math.round(share[i])}%`, (share[i] || 0) / 100, last ? !!last[i][3] : true]), me, l, l <= RUSH); };
  function draw(g, w, h, now, dt) {
    const time = now / 1000, S = Math.max(14, w / 25), P = smooth.at(now);
    ahead.run(now); pump(now);
    const pos = names.map((_, i) => { if (!P) return null; const [a, b, k] = P, p = a[i], r = b[i]; if (!r[3]) return null; const f = Math.hypot(r[0] - p[0], r[1] - p[1]) > 3 ? 1 : k; return { x: p[0] + (r[0] - p[0]) * f, y: p[1] + (r[1] - p[1]) * f, a: r[2], out: r[4], fast: r[5], safe: r[6] }; });
    if (ahead.p) { const c = own[Math.floor(ahead.p.y) * N + Math.floor(ahead.p.x)]; pos[me] = { ...ahead.p, out: c !== me + 1, fast: last?.[me][5], safe: last?.[me][6] }; } else if (P) pos[me] = null;
    if (pos[me]) { const z = Math.min(1, dt * 9); cam.x += (pos[me].x + Math.cos(pos[me].a) * 2 - cam.x) * z; cam.y += (pos[me].y + Math.sin(pos[me].a) * 2 - cam.y) * z; }
    pos.forEach((p, i) => { if (!p) return; const t = trails[i]; if (!p.out) { if (t.length) trails[i] = []; return; } const e = t[t.length - 1]; if (!e || Math.hypot(e[0] - p.x, e[1] - p.y) > 0.35) t.push([p.x, p.y]); });
    // 画面の外は描かない
    const q = fx.shake * fx.shake * 0.7, vx = cam.x + (Math.random() - 0.5) * q, vy = cam.y + (Math.random() - 0.5) * q, x0 = Math.max(0, Math.floor(vx - w / 2 / S) - 1), x1 = Math.min(N, Math.ceil(vx + w / 2 / S) + 1), y0 = Math.max(0, Math.floor(vy - h / 2 / S) - 1), y1 = Math.min(N, Math.ceil(vy + h / 2 / S) + 1);
    g.fillStyle = "#7d0a1c"; g.fillRect(0, 0, w, h); g.fillStyle = "#5f0615"; for (let x = -h; x < w; x += 56) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + 28, h); g.lineTo(x + 28 + h, 0); g.lineTo(x + h, 0); g.fill(); } g.save(); g.translate(w / 2, h / 2); g.scale(S, S); g.translate(-vx, -vy);
    g.fillStyle = INK; g.fillRect(-1.6, -1.6, N + 3.2, N + 3.2); g.fillStyle = GOLD; for (let k = -1.2; k < N + 1; k += 2.4) { g.fillRect(k, -1.1, 1.2, 0.9); g.fillRect(k, N + 0.2, 1.2, 0.9); g.fillRect(-1.1, k, 0.9, 1.2); g.fillRect(N + 0.2, k, 0.9, 1.2); } g.fillStyle = "#1f1826"; g.fillRect(0, 0, N, N); g.fillStyle = "#292031"; for (let y = y0 - (y0 % 4); y < y1; y += 4) for (let x = x0 - (x0 % 4); x < x1; x += 4) if ((x + y) % 8) g.fillRect(x, y, 4, 4);
    const land = names.map(() => []); for (let y = y0; y < y1; y++) for (let x = x0; x < x1; ) { const v = own[y * N + x]; let e = x + 1; while (e < x1 && own[y * N + e] === v) e++; if (v) land[v - 1]?.push([x, y, e - x]); x = e; }
    g.fillStyle = INK; for (const l of land) for (const [x, y, n] of l) g.fillRect(x - 0.5, y - 0.5, n + 1, 2.7); land.forEach((l, i) => { g.fillStyle = SIDE[i]; for (const [x, y, n] of l) g.fillRect(x - 0.12, y + 0.3, n + 0.24, 1.32); });
    g.lineJoin = "round"; land.forEach((l, i) => { if (!l.length) return; g.save(); g.fillStyle = g.strokeStyle = "#fff"; g.lineWidth = 0.42; g.beginPath(); for (const [x, y, n] of l) g.rect(x, y, n, 1); g.stroke(); g.fillStyle = TOP[i]; g.fill(); g.clip(); const d = waves(LIT[i]); for (let y = y0 - (y0 % 12); y < y1; y += 12) for (let x = x0 - (x0 % 12); x < x1; x += 12) g.drawImage(d, x, y, 12, 12); g.restore(); });
    flash = flash.filter((f) => (f.t -= dt * 2.2) > 0); for (const f of flash) { g.fillStyle = `rgba(255,248,230,${f.t * 0.6})`; for (let i = 0; i < f.d.length; i += 3) { const x = f.d[i] % N, y = (f.d[i] / N) | 0; if (f.d[i + 2] && y >= y0 && y < y1) g.fillRect(x, y, f.d[i + 1], 1); } }
    trails.forEach((t, i) => { const p = pos[i]; if (!p || !t.length) return; g.lineCap = g.lineJoin = "round"; const path = () => { g.beginPath(); t.forEach((c, n) => (n ? g.lineTo(...c) : g.moveTo(...c))); g.lineTo(p.x, p.y); g.stroke(); }; for (const [lw, c] of [[1.5, INK], [1, SOUL[i]], [0.3, "#fff"]]) { g.strokeStyle = c; g.lineWidth = lw; path(); } });
    for (const [x, y] of orbs) flame(g, x, y, 0.75, "#8fe3bd", 0.5, time);
    pos.forEach((p, i) => { if (!p) return; if (p.fast && Math.random() < 0.5) fx.burst(p.x, p.y, "#8fe3bd", 1, 2, 0.3); spirit(g, p.x, p.y - 0.4, 2.5, SOUL[i], time, { dx: Math.cos(p.a), dy: Math.sin(p.a), run: 1, ghost: p.safe }); if (i !== me) { g.font = "1px Goth,sans-serif"; g.textAlign = "center"; g.lineWidth = 0.22; g.strokeStyle = "#0b0507"; g.strokeText(names[i], p.x, p.y - 3.5); g.fillStyle = "#ffffff"; g.fillText(names[i], p.x, p.y - 3.5); } });
    fx.draw(g, dt); g.restore();
    // 全体の地図
    if (stale) { stale = false; paint(map.getContext("2d")); }
    const m = 84, mx = w - m - 12, my = 12; g.fillStyle = INK; g.fillRect(mx - 5, my - 5, m + 10, m + 10); g.fillStyle = "#fff"; g.fillRect(mx - 3, my - 3, m + 6, m + 6); g.imageSmoothingEnabled = false; g.drawImage(map, mx, my, m, m); g.imageSmoothingEnabled = true;
    pos.forEach((p, i) => { if (!p) return; g.fillStyle = i === me ? "#fff" : SOUL[i]; g.beginPath(); g.arc(mx + (p.x / N) * m, my + (p.y / N) * m, i === me ? 3.4 : 3, 0, 7); g.fill(); g.strokeStyle = "#0b0507"; g.stroke(); });
    if (!over && last) hud();
    if (t0) { const l = (t0 - now) / 1000; if (l > 0) { const n = Math.min(3, Math.ceil(l)); if (n !== beat) { beat = n; snd.tick(); } say(String(n), "指をすべらせて進む\n線で囲んだ土地が、自分のものになる\n途中の線を踏まれると、死ぬ", SOUL[me]); } else { t0 = 0; say(""); snd.go(); } }
  }
  function paint(g) { const im = g.createImageData(N, N), c = SOUL.map((s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16))); for (let i = 0; i < A; i++) { const v = own[i] ? c[own[i] - 1] : [31, 24, 38]; im.data.set([...v, 255], i * 4); } g.putImageData(im, 0, 0); }
  return {
    begin(m) {
      own = new Uint8Array(A); map ||= Object.assign(document.createElement("canvas"), { width: N, height: N }); const r = io.room(); me = r.seat; names = r.cast.map((p) => p.name);
      trails = names.map((_, i) => (m.paths[i] || []).map((c) => [(c % N) + 0.5, ((c / N) | 0) + 0.5])); runs(m.own); share = []; left = SEC; orbs = []; last = null; held = sent = null; sentAt = q = 0; flash = []; dead = false; over = false; beat = 0; fx = new Sparks(); ahead.clear(); smooth.clear();
      let sx = 0, sy = 0, n = 0; own.forEach((v, c) => { if (v === me + 1) { sx += c % N; sy += (c / N) | 0; n++; } }); cam = n ? { x: sx / n + 0.5, y: sy / n + 0.5 } : { x: N / 2, y: N / 2 };
      const cnt = names.map(() => 0); own.forEach((v) => v && cnt[v - 1]++); share = cnt.map((v) => Math.round((v / A) * 1000) / 10);
      t0 = m.wait ? performance.now() + m.wait * 1000 : 0; hud(); snd.music("fight");
      start({ id: "kage", draw, stick(dx, dy) { if (dx === null) return void (held = held === sent ? null : held); if (Math.hypot(dx, dy) < 7) return; held = Math.atan2(dy, dx); pump(performance.now()); } });
      // 始まる前は、自分の姿だけ見せておく
      if (m.wait) { const at = names.map((_, i) => { let x = 0, y = 0, n = 0; own.forEach((v, c) => { if (v === i + 1) { x += c % N; y += (c / N) | 0; n++; } }); return [x / n + 0.5, y / n + 0.5, Math.PI / 2, 1, 0, 0, 0]; }); smooth.push(0, at); last = at; }
    },
    snap(m) {
      if (t0) { t0 = 0; say(""); snd.go(); smooth.clear(); }
      if (Math.ceil(m.l) !== Math.ceil(left) && m.l < 6) snd.tick(); left = m.l; orbs = m.o; if (m.n) share = m.n;
      if (m.d) { runs(m.d); flash.push({ d: m.d, t: 1 }); }
      smooth.push(m.k, m.p); last = m.p; for (const e of m.e || []) hear(e);
      const p = m.p[me]; if (!p[3]) return ahead.reset(null);
      if (!ahead.p) { ahead.reset({ x: p[0], y: p[1], a: p[2], ta: p[2] }); sent = null; }
      ahead.p.mul = (p[5] ? 1.4 : 1) * (left < RUSH ? 1.15 : 1); ahead.fix(p[0], p[1], m.q, m.qk, 30, 5);
    },
    resume() { ahead.sent.clear(); smooth.clear(); },
    over() { over = true; say(""); hud(); snd.sfx("fanfare"); snd.music("win"); ahead.reset(null); },
    stop() { stop(); snd.music(null); },
    paint(g, x, y, s) { paint(map.getContext("2d")); g.imageSmoothingEnabled = false; g.drawImage(map, x, y, s, s); g.strokeStyle = "#8a8272"; g.lineWidth = 3; g.strokeRect(x, y, s, s); },
    peek: () => ({ me, p: ahead.p, last, left, share, own, trails, held }),
  };
}
