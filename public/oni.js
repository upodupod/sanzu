import { SOUL, spirit, flame, Sparks } from "./art.js";
import { ONI, walk, PACE } from "./shared.js";
import { Ahead, Smooth } from "./ahead.js";
import { start, stop, board, say, mix } from "./stage.js";
import * as snd from "./sound.js";
const { W, H, WIN, SUDDEN } = ONI, CARD = ["", "火", "数", "速", "蹴"], $ = (id) => document.getElementById(id), DIRS = [[0, 0], [0, -1], [1, 0], [0, 1], [-1, 0]];

export function oni(io) {
  let me, names, field, items, last, bombs, fire, dir, q, fx, t, won, ghosts, over, fell, beat, seenRound;
  const solid = (p) => (x, y) => x < 0 || y < 0 || x >= W || y >= H || field.g[y * W + x] !== "0" || (bombs.some((b) => Math.round(b[1]) === x && Math.round(b[2]) === y) && !(Math.round(p.x) === x && Math.round(p.y) === y));
  const ahead = new Ahead((p, dt) => t > 0 && walk(p, p.d, PACE(p.spd || 0), dt, solid(p))), smooth = new Smooth(30, 90);
  const turn = (d) => { if (d === dir) return; dir = d; if (ahead.p) ahead.p.d = d; ahead.mark(++q); io.send({ t: "dir", d, q }); };
  function stick(dx, dy) {
    if (dx === null) return turn(0); if (Math.hypot(dx, dy) < 11) return;
    const hor = Math.abs(dx) * (dir === 2 || dir === 4 ? 1.35 : 1) > Math.abs(dy) * (dir === 1 || dir === 3 ? 1.35 : 1); turn(hor ? (dx > 0 ? 2 : 4) : dy > 0 ? 3 : 1);
  }
  function put() {
    const p = ahead.p, s = last?.[me]; if (!p || !s?.[4] || t < 0 || won !== null) return; io.send({ t: "bomb" });
    const x = Math.round(p.x), y = Math.round(p.y); if (bombs.filter((b) => b[4] === me).length + ghosts.length < s[5] && !bombs.some((b) => Math.round(b[1]) === x && Math.round(b[2]) === y)) { ghosts.push({ x, y, t: 0.35 }); snd.put(); navigator.vibrate?.(12); }
  }
  function setField(f) { field = f; items = new Map(); for (let i = 0; i < f.it.length; i += 2) items.set(f.it[i], f.it[i + 1]); }
  function hear([k, i, a, x, y]) {
    if (k === "put" && i !== me) snd.put();
    if (k === "put" && i === me) ghosts.shift();
    if (k === "item" && i === me) { snd.item(); const p = ahead.p || { x: 0, y: 0 }; fx.word(p.x, p.y - 0.6, ["", "火力が上がった", "玉が増えた", "足が速くなった", "玉を蹴れる"][a], "#efe8d9", 0.62); }
    if (k === "kick") snd.thud();
    if (k === "boom") { snd.boom(); fx.shake = Math.max(fx.shake, 0.5); fx.burst(i, a, "#ffd98a", 12, 5, 0.12); }
    if (k === "fall") { fell.set(i, 1); snd.thud(); fx.shake = Math.max(fx.shake, 0.22); }
    if (k === "die") { fx.burst(x, y, SOUL[i], 40, 6, 0.2); fx.burst(x, y, "#efe8d9", 16, 4, 0.12); fx.shake = 1; if (i === me) { snd.die(); navigator.vibrate?.(200); } else snd.slay(); if (a >= 0 && a !== i) fx.word(x, y - 0.4, `${names[a]}が焼いた`, SOUL[a], 0.66); else if (a === i) fx.word(x, y - 0.4, "自爆", SOUL[i], 0.8); }
    if (k === "round" && i >= 0) snd.live();
  }
  const hud = () => { const l = Math.max(0, Math.ceil(SUDDEN - t)); board(names.map((n, i) => [n, `${field.w[i]}/${WIN}`, field.w[i] / WIN, last ? !!last[i][4] : true]), me, t < 0 ? SUDDEN : l || "崩", l <= 10); };
  function draw(g, w, h, now, dt) {
    const time = now / 1000, S = Math.min((w - 12) / (W + 0.5), (h - 8) / (H + 0.7)), ox = (w - W * S) / 2, oy = (h - H * S) / 2 + S * 0.1, P = smooth.at(now), sh = fx.shake * fx.shake * 0.22;
    ahead.run(now); g.fillStyle = "#050607"; g.fillRect(0, 0, w, h); g.save(); g.translate(ox, oy); g.scale(S, S); g.translate(0.5 + (Math.random() - 0.5) * sh, 0.5 + (Math.random() - 0.5) * sh);
    g.fillStyle = "#2a2d35"; g.fillRect(-0.72, -0.72, W + 0.44, H + 0.5); g.fillStyle = "#171a20"; g.fillRect(-0.5, -0.5, W, H);
    g.fillStyle = "#1e222a"; for (let y = 0; y < H; y++) for (let x = y % 2; x < W; x += 2) g.fillRect(x - 0.5, y - 0.5, 1, 1);
    for (const [c, k] of items) charm(g, c % W, (c / W) | 0, k, Math.sin(time * 4 + c) * 0.04);
    for (const c of fire) { const x = c % W, y = (c / W) | 0, f = 0.46 + Math.random() * 0.06; g.fillStyle = "#d8431f"; round(g, x - f, y - f, f * 2, f * 2, 0.16); g.fillStyle = "#ffb545"; round(g, x - 0.34, y - 0.34, 0.68, 0.68, 0.2); g.fillStyle = "#fff6d8"; round(g, x - 0.18, y - 0.18, 0.36, 0.36, 0.16); }
    ghosts = ghosts.filter((b) => (b.t -= dt) > 0); for (const b of ghosts) ball(g, b.x, b.y, 2.2, me, time);
    for (const b of bombs) ball(g, b[1], b[2], b[3], b[4], time);
    // 上から順に、壁と人を重ねて描く
    const who = names.map((_, i) => { if (i === me && ahead.p && last?.[me][4]) return { i, x: ahead.p.x, y: ahead.p.y, d: ahead.p.d, f: ahead.p.d || last[me][3] }; if (!P) return null; const [a, b, k] = P, p = a[i], r = b[i]; if (!r[4]) return null; const f = Math.hypot(r[0] - p[0], r[1] - p[1]) > 2 ? 1 : k; return { i, x: p[0] + (r[0] - p[0]) * f, y: p[1] + (r[1] - p[1]) * f, d: r[2], f: r[3] }; }).filter(Boolean);
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) { const c = y * W + x, v = field.g[c]; if (v === "0") continue; let dy = 0; if (fell.has(c)) { const k = fell.get(c) - dt * 5; if (k > 0) { fell.set(c, k); dy = -k * 3; } else fell.delete(c); } v === "1" ? grave(g, x, y + dy) : coffin(g, x, y); }
      for (const p of who) if (Math.round(p.y) === y) { spirit(g, p.x, p.y - 0.18, 1.12, SOUL[p.i], time, { dx: DIRS[p.f][0], dy: DIRS[p.f][1], run: p.d ? 1 : 0 }); if (p.i === me && t < 1.5) { g.fillStyle = "#fff"; g.beginPath(); g.moveTo(p.x, p.y - 0.95); g.lineTo(p.x - 0.18, p.y - 1.25); g.lineTo(p.x + 0.18, p.y - 1.25); g.fill(); } }
    }
    fx.draw(g, dt); g.restore(); if (!over && last) hud();
  }
  const round = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  const grave = (g, x, y) => { g.fillStyle = "#24272f"; round(g, x - 0.48, y - 0.3, 0.96, 0.8, 0.08); g.fillStyle = "#59606d"; round(g, x - 0.46, y - 0.64, 0.92, 0.84, [0.34, 0.34, 0.06, 0.06]); g.fillStyle = "#737b89"; round(g, x - 0.36, y - 0.55, 0.72, 0.1, 0.05); g.fillStyle = "#3a3f4a"; g.fillRect(x - 0.05, y - 0.36, 0.1, 0.42); g.fillRect(x - 0.18, y - 0.24, 0.36, 0.09); };
  const coffin = (g, x, y) => { g.fillStyle = "#2f2017"; round(g, x - 0.47, y - 0.2, 0.94, 0.68, 0.06); g.fillStyle = "#7c5637"; round(g, x - 0.47, y - 0.5, 0.94, 0.78, 0.07); g.fillStyle = "#94683f"; g.fillRect(x - 0.4, y - 0.44, 0.8, 0.08); g.fillStyle = "#573a25"; g.fillRect(x - 0.47, y - 0.24, 0.94, 0.05); g.fillRect(x - 0.47, y + 0.02, 0.94, 0.05); g.fillStyle = "#c9b48a"; for (const d of [-0.34, 0.34]) { g.fillRect(x + d - 0.03, y - 0.13, 0.06, 0.06); } };
  const charm = (g, x, y, k, r) => { g.save(); g.translate(x, y); g.rotate(r); g.fillStyle = "#0a0b0d"; round(g, -0.29, -0.36, 0.62, 0.82, 0.04); g.fillStyle = "#efe8d9"; round(g, -0.31, -0.42, 0.62, 0.82, 0.04); g.strokeStyle = "#c23a25"; g.lineWidth = 0.05; g.strokeRect(-0.25, -0.36, 0.5, 0.7); g.fillStyle = "#c23a25"; g.font = "0.48px Zen,serif"; g.textAlign = "center"; g.fillText(CARD[k], 0, 0.17); g.restore(); };
  const ball = (g, x, y, l, by, time) => { const k = 1 + Math.sin(time * (l < 0.8 ? 26 : 9)) * (l < 0.8 ? 0.16 : 0.07); g.fillStyle = "#07080a"; g.beginPath(); g.arc(x, y + 0.04, 0.37 * k, 0, 7); g.fill(); flame(g, x, y + 0.04, 0.3 * k, l < 0.5 ? "#fff1c9" : SOUL[by], 0.45, time); };
  $("bomb").addEventListener("pointerdown", (e) => { e.preventDefault(); put(); });
  return {
    begin(m) {
      const r = io.room(); me = r.you; names = r.players.slice(0, r.seats).map((p) => p.name); setField(m); last = null; bombs = []; fire = []; dir = q = 0; fx = new Sparks(); t = -2.6; won = null; ghosts = []; over = false; fell = new Map(); beat = seenRound = 0; ahead.clear(); smooth.clear(); $("bomb").style.setProperty("--c", SOUL[me]);
      start({ id: "oni", draw, stick, act: put }); hud(); snd.hum(true);
    },
    snap(m) {
      if (m.field) { const next = m.field.r !== field.r; setField(m.field); if (next) { ahead.reset(null); smooth.clear(); ghosts = []; fell.clear(); fx = new Sparks(); } }
      t = m.s; won = m.won; bombs = m.b; fire = m.f; last = m.p; smooth.push(m.k, m.p); for (const e of m.e || []) hear(e);
      const p = m.p[me]; if (!p[4]) ahead.reset(null); else { if (!ahead.p) ahead.reset({ x: p[0], y: p[1], d: dir }); ahead.p.spd = p[7]; ahead.fix(p[0], p[1], m.q, m.qk, 30, 1.3); }
      $("stat").textContent = `火${p[6]}　数${p[5]}　速${p[7]}${p[8] ? "　蹴" : ""}`;
      if (t < 0) { const n = Math.ceil(-t); if (n !== beat) { beat = n; snd.tick(); } say(`${field.r}本目`, field.r === 1 ? "火の玉を置いて、棺をこわす\nお札を拾うと、強くなる" : "", SOUL[me]); }
      else if (won !== null) say(won < 0 ? "相打ち" : `${names[won]}の勝ち`, won < 0 ? "この1本は、だれの勝ちでもない" : `${field.w.join(" - ")}`, won < 0 ? "" : SOUL[won]);
      else if (seenRound !== field.r) { seenRound = field.r; snd.go(); say(""); }
      else if (t > SUDDEN && t < SUDDEN + 1.6) say("", "墓場が崩れはじめた"); else say(p[4] ? "" : "", p[4] ? "" : names.length > 2 ? "死んだ。勝負を見届けよう" : "");
    },
    resume() { ahead.sent.clear(); smooth.clear(); },
    over() { over = true; say(""); snd.toll(); snd.hum(false); },
    stop() { stop(); snd.hum(false); },
    peek: () => ({ me, p: ahead.p, last, field, bombs, t, won, dir }),
  };
}
