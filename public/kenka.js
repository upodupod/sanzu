// 喧嘩札の画面。全部を1枚の絵として描く。勝ち負けの計算はサーバーと同じ式で、使ったあとの見こみまで見せる
import { CARDS, HAND, LEADER, MOON, RELIC, cost, fresh, live, mock, moon, ops, swap, tell } from "./kenka-core.js";
import { Fighter, face } from "./leaders.js";
import { plate, icon, charm, RAINBOW, TONE } from "./kenka-card.js";
import { Select, Versus, Champion, shout, den, rush, poster, cutin as band } from "./arena.js";
import { INK, RED, GOLD, text, slab, star, dark, ease, pop, frame, blot, stroke, halftone, focus, negative } from "./punk.js";
import { SOUL } from "./art.js";
import { start, stop } from "./stage.js";
import * as snd from "./sound.js";
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), GOTH = "Goth,sans-serif", CW = 100, CH = 156;
export const ROSTER = Object.entries(LEADER).map(([id, q]) => ({ id, name: q.name, en: q.en, col: q.col, role: q.way, text: `${q.trait}\n「${q.line}」`, bars: q.bars.map((n, i) => [["攻め", "守り", "手数"][i], n]) }));
const lead = (id) => ROSTER.find((r) => r.id === id), POW = { g: "盾", i: "怒り", d: "札", p: "毒", t: "棘" };
// 角ばった日本語の文を、幅に合わせて折る
function para(g, s, x, y, max, px, col, lh = 1.4, al = "left") { g.font = `700 ${px}px ${GOTH}`; g.textAlign = al; g.fillStyle = col; let l = "", n = 0; for (const c of s + "\n") { if (c === "\n" || (g.measureText(l + c).width > max && !"。、」".includes(c))) { g.fillText(l, x, y + n++ * px * lh); l = c === "\n" ? "" : c; } else l += c; } return n * px * lh; }

export function kenka(io) {
  let me, names, r, sel, vs, champ, t, left, f, fx, hand, seen, land, W, H, S, down, pick, chosen, deckAt, over, cut, turn0, shown, tips, wall, ko, gone, quake, froze, scroll, jab = null, punch = 0;
  const col = (i) => SOUL[i ? 1 - me : me], leadOf = (i) => lead(r.cls[i]) || ROSTER[0], sfx = (...a) => snd.sfx(...a);
  // 場所。i: 0が自分、1が相手
  const L = { hand: () => H - 78, foot: () => H - 214, x: (i) => (i ? W * 0.755 : W * 0.245), size: () => clamp((H - 214 - 150) / 330, 0.6, 0.92), head: (i) => [L.x(i), L.foot() - 262 * L.size()], bub: (i) => [i ? W - 60 : 60, 136] };
  const D = () => r?.duel, busy = () => r.ph !== "play" || D().sd[0].done;
  const spark = (x, y, n, c, v = 260, size = 5) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, q = v * (0.3 + Math.random()); fx.push({ k: "bit", x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q - 80, s: size * (0.4 + Math.random()), c, a: Math.random() * 6, t: 0, T: 0.35 + Math.random() * 0.35 }); } };
  const num = (x, y, s, c, px = 40, T = 0.9) => fx.push({ k: "num", x, y, s, c, px, t: 0, T }), slashAt = (i, n, c = "#fff", big = 1) => { const [x, y] = L.head(i); for (let k = 0; k < Math.min(8, n); k++) fx.push({ k: "slash", x: x + (Math.random() - 0.5) * 60, y: y + 80 + (Math.random() - 0.5) * 90, a: (i ? -0.7 : 0.7) + (Math.random() - 0.5) * 1.1, c, l: (120 + Math.random() * 60) * big, t: -k * 0.055, T: 0.2 }); };

  // ---- 届いた知らせ ----
  function take(n, l) {
    const old = r, was = r?.ph; r = n; left = l;
    if (r.ph === "class") { if (!sel) { sfx("v_choose"); snd.ready("duel"); } sel ||= new Select({ roster: ROSTER, onpick: (id) => io.send({ t: "cls", c: id }) }); if (r.cls[0] && !sel.sent) sel.sent = r.cls[0]; return; }
    if (r.ph === "vs") { if (was !== "vs" || !vs) { snd.music("duel"); sfx(r.wins[0] === r.goal - 1 && r.wins[1] === r.goal - 1 ? "v_final" : `v_r${Math.min(5, r.n)}`, { at: 0.75 }); vs = new Versus([0, 1].map((i) => ({ id: r.cls[i], name: names[i ? 1 - me : me], col: col(i), lead: leadOf(i), sub: r.n > 1 ? `${r.wins[i]}勝` : "" }))); f = [0, 1].map((i) => new Fighter(r.cls[i])); ko = null; seen = 0; fx = []; hand = []; land = null; wall = null; turn0 = 0; shown = null; gone = new Set(); champ = null; } }
    if (!f && D()) f = [0, 1].map((i) => new Fighter(r.cls[i])); if (!shown && D()) shown = D().sd.map((q) => ({ hp: q.hp, inc: q.inc, next: q.next, tate: q.tate }));
    const d = D(); if (d) {
      if (r.ph === "play") { if (was !== "play" || d.turn !== old?.duel?.turn) { gone.clear(); turn0 = t; land = null; pick = null; if (d.turn === 1) { sfx("go"); sfx("v_fight", { at: 0.05 }); } else sfx("deal"); } for (const e of d.act) if (e.n > seen) { seen = e.n; acted(e); } }
      if (r.ph === "land" && was !== "land") { land = { t: 0, hit: d.hit, k: 0, from: old?.duel?.sd || d.sd }; pick = null; }
      if (r.ph === "end" && was !== "end") { ko = { t: 0, w: d.over }; f[1 - d.over].act("die"); f[d.over].act("win"); sfx("ko"); navigator.vibrate?.([60, 40, 160]); froze = 0.16; punch = 1; quake = 1; }
      sync(d);
    }
    if (r.ph === "grow") { if (was !== "grow") { snd.music("grow"); } const k = r.st + r.n; if (k !== deckAt) { deckAt = k; chosen = []; pick = null; shown = null; scroll = 0; seen = 0; turn0 = t; if (r.gold && r.st === "card") sfx("gold"); } }
  }
  // 手札を、画面の札と合わせる
  function sync(d) { const N = r.ph === "play" ? d.hand : r.ph === "vs" ? [] : []; hand = N.map((c, i) => hand.find((h) => h.u === c.u) || { ...c, x: W ? W + 60 : 400, y: H ? L.hand() : 600, a: 0.4, z: 0.6, born: t + (i % 5) * 0.045 }); for (const u of gone) if (!N.some((c) => c.u === u)) gone.delete(u); if (pick && !N.some((c) => c.u === pick)) pick = null; }
  function acted({ i, c, ev, ult, k }) {
    const o = 1 - i, F = f[i], q = c && CARDS[c.id], A = ev.filter((e) => e[0] === "a"), [hx, hy] = L.head(i), [ox, oy] = L.bub(o), n = A.reduce((a, e) => a + e[1] * e[2], 0);
    if (ult || q.r === "g") { cut = { i, t: 0, name: ult ? LEADER[r.cls[i]].ult.name : q.name, ult }; F.act("ult"); sfx(ult ? "ult" : "kiwami"); navigator.vibrate?.(60); quake = Math.max(quake, 0.7); } else F.act(A.length ? "atk" : ev.some((e) => e[0] === "g" || e[0] === "hv") ? "guard" : "cast");
    if (c && i) fx.push({ k: "card", c: { id: c.id, up: c.up }, x: hx, y: hy + 60, t: 0, T: 0.95 }); if (k > 1) num(hx, hy + 20, "2回!", GOLD, 34);
    if (A.length) { const hits = A.reduce((a, e) => a + e[2], 0); for (let j = 0; j < Math.min(7, hits); j++) fx.push({ k: "shot", x0: hx + (i ? -40 : 40), y0: hy + 80, x1: ox, y1: oy, c: LEADER[r.cls[i]].col, t: -j * 0.05, T: 0.24, last: j === Math.min(7, hits) - 1 ? n : 0 }); sfx("swing", { rate: clamp(1.25 - n / 60, 0.75, 1.2) }); }
    for (const [e, a] of ev) { if (e === "g") { fx.push({ k: "ward", i, t: 0, T: 0.5 }); num(hx, hy + 120, `盾+${a}`, TONE.g, 28); sfx("guard"); } if (e === "p") { spark(...L.head(o).map((v, z) => v + z * 70), 14, "#b7ff3c", 160); num(L.head(o)[0], L.head(o)[1] + 90, `毒+${a}`, "#b7ff3c", 28); sfx("venom"); } if (e === "i") { fx.push({ k: "aura", i, c: "#ff8a2b", t: 0, T: 0.5 }); num(hx, hy + 60, `怒り+${a}`, "#ff8a2b", 26); sfx("rage"); } if (e === "k") num(hx, hy + 90, `気+${a}`, GOLD, 28); if (e === "h") { num(hx, hy + 40, `+${a}`, "#7dff9a", 32); sfx("heal"); } if (e === "b") { num(hx, hy + 40, `-${a}`, "#ff6b6b", 28); f[i].act("hurt"); } if (e === "hv") { num(hx, hy + 120, "半減!", TONE.g, 32); fx.push({ k: "ward", i, t: 0, T: 0.6 }); sfx("guard"); } if (e === "d" && a) sfx("deal"); if (e === "pw") { fx.push({ k: "aura", i, c: GOLD, t: 0, T: 0.7 }); num(hx, hy + 60, "構え", GOLD, 32); sfx("rage"); } if (e === "st") num(L.head(o)[0], L.head(o)[1] + 60, "札-1", "#fff", 26); if (e === "tw") num(hx, hy + 60, "次は2回", GOLD, 28); if (e === "fr") num(hx, hy + 60, "全部0気", GOLD, 30); }
  }
  // 番のおわり。自分の攻撃、相手の攻撃、毒の順に、短く見せる
  function crash(dt) {
    const h = land.hit, at = [0.12, 0.82, 1.42]; land.t += dt; const go = (n) => land.k === n && land.t >= at[n] && ++land.k;
    for (const n of [0, 1]) if (go(n)) {
      const i = 1 - n, q = h[i], [x, y] = L.head(i); if (!q.inc) continue; f[1 - i].act("atk"); if (q.stop) { fx.push({ k: "ward", i, t: 0, T: 0.45, crack: q.hurt > 0 }); num(x + (i ? -54 : 54), y + 150, `防${q.stop}`, TONE.g, 26); sfx(q.hurt ? "break" : "block"); }
      slashAt(i, Math.max(1, q.hits), q.hurt ? "#fff" : TONE.g, 1 + Math.min(0.8, q.hurt / 40)); if (q.hurt) { f[i].act("hurt"); sfx("hit", { rate: clamp(1.2 - q.hurt / 80, 0.7, 1.15) }); num(x, y + 70, `${q.hurt}`, i ? "#fff" : "#ff5a5a", clamp(44 + q.hurt, 48, 92), 1.05); spark(x, y + 90, 16 + Math.min(30, q.hurt), i ? GOLD : RED, 380, 7); quake = Math.max(quake, clamp(q.hurt / 26, 0.25, 1)); froze = clamp(q.hurt / 260, 0.03, 0.12); jab = { i, k: clamp(q.hurt / 60, 0.15, 1), t: 0 }; navigator.vibrate?.(i ? 20 : 60); fx.push({ k: "ring", x, y: y + 90, c: "#fff", t: 0, T: 0.25, r: 60 + q.hurt * 1.5 }); } else { f[i].act("guard"); num(x, y + 60, "防いだ!", TONE.g, 34); }
      shown[i].hp = Math.max(0, shown[i].hp - q.hurt); shown[i].tate = Math.max(0, shown[i].tate - q.stop);
    }
    if (go(2)) for (const i of [0, 1]) { const q = h[i], [x, y] = L.head(i); if (q.doku) { num(x, y + 100, `毒${q.doku}`, "#b7ff3c", 36); spark(x, y + 90, 18, "#b7ff3c", 200); sfx("venom"); shown[i].hp = Math.max(0, shown[i].hp - q.doku); } if (q.back) { num(L.head(1 - i)[0], L.head(1 - i)[1] + 60, `返し${q.back}`, GOLD, 30); } if (q.heal) shown[i].hp += q.heal; }
  }

  // ---- 指 ----
  const slot = (n, i) => { const w = Math.min(76, (W - 20) / Math.max(5, n)), z = 0.74; return { x: W / 2 + (i - (n - 1) / 2) * w, y: L.hand() + Math.abs(i - (n - 1) / 2) ** 2 * 1.6, a: (i - (n - 1) / 2) * 0.03, z }; };
  const shownHand = () => hand.filter((c) => !gone.has(c.u)), inBox = (x, y, [a, b, w, h]) => x >= a && x <= a + w && y >= b && y <= b + h;
  const BTN = { end: () => [W - 112, H - 204, 106, 46], ult: () => [W / 2 - 58, H - 204, 116, 46] };
  function touch(k, X, Y) {
    if (!r) return; if (r.ph === "class") return sel?.touch(k, X, Y); if (!W) return; const x = X / S, y = Y / S; if (over) return; if (r.ph === "grow") return growTouch(k, x, y); if (r.ph !== "play") return;
    const d = D(), Hn = shownHand();
    if (k === "down") {
      down = { x, y, x0: x, y0: y, u: null, t }; if (inBox(x, y, BTN.end())) { if (!busy()) { io.send({ t: "done" }); d.sd[0].done = true; pick = null; sfx("end"); navigator.vibrate?.(15); } return; }
      if (inBox(x, y, BTN.ult()) && !busy() && d.sd[0].ult >= d.need[0]) { io.send({ t: "ult" }); d.sd[0].ult = 0; return; }
      if (pick && y > H * 0.2 && y < H - 215 && x > W * 0.2 && x < W * 0.8) { down.u = pick; down.big = true; return; } if (y > H - 152) { let b = null, m = 1e9; Hn.forEach((c, i) => { const q = slot(Hn.length, i), e = Math.abs(q.x - x); if (e < m) { m = e; b = c; } }); if (b && m < 60) { down.u = b.u; down.again = pick === b.u; if (pick !== b.u) { pick = b.u; sfx("card"); } } else pick = null; } else pick = null; return;
    }
    if (!down) return; if (k === "move") { down.x = x; down.y = y; if (down.u && !down.drag && Math.hypot(x - down.x0, y - down.y0) > 14) { down.drag = true; } if (down.drag && y > H - 152 && Math.abs(x - down.x0) > 26 && down.y0 - y < 40) { let b = null, m = 1e9; Hn.forEach((c, i) => { const e = Math.abs(slot(Hn.length, i).x - x); if (e < m) { m = e; b = c; } }); if (b && b.u !== pick) { pick = down.u = b.u; down.x0 = x; sfx("card"); } } return; }
    const q = down; down = null; if (k === "cancel" || !q.u) return; if ((q.drag && q.y0 - q.y > 56) || (!q.drag && (q.again || q.big))) play(q.u, q); else if (q.drag && q.y0 - q.y > 56) pick = null;
  }
  function play(u, at) { const d = D(), c = hand.find((c) => c.u === u); if (!c || busy()) return; if (!mock(d, d.hand).can(0, u)) { c.no = t; sfx("no"); navigator.vibrate?.(30); return; } gone.add(u); pick = null; io.send({ t: "use", u }); sfx("play"); navigator.vibrate?.(12); fx.push({ k: "mine", c: { id: c.id, up: c.up }, x: at?.drag ? at.x : W / 2, y: at?.drag ? at.y : H * 0.45, t: 0, T: 0.26 }); d.sd[0].ki -= mock(d, d.hand).price(0, c); tips.used = true; }

  // ---- 戦い ----
  function backdrop(g) { // 斜めに割れた舞台。重いので1回だけ描いておく
    if (!wall || wall.w !== W || wall.h !== H) { const c = document.createElement("canvas"), z = Math.min(2, S * (devicePixelRatio || 1)); c.width = W * z; c.height = H * z; const q = c.getContext("2d"); q.scale(z, z); den(q, leadOf(1), 0, 0, W, H, 3, 130); q.save(); q.beginPath(); q.moveTo(0, 0); q.lineTo(W * 0.62, 0); q.lineTo(W * 0.38, H); q.lineTo(0, H); q.clip(); den(q, leadOf(0), 0, 0, W, H, 9, 130); q.restore(); q.fillStyle = "#fff"; q.beginPath(); q.moveTo(W * 0.62 - 3, 0); q.lineTo(W * 0.62 + 3, 0); q.lineTo(W * 0.38 + 3, H); q.lineTo(W * 0.38 - 3, H); q.fill(); q.globalAlpha = 0.85; q.drawImage(blot(INK, 7), W / 2 - 230, L.foot() - 330, 460, 460); q.globalAlpha = 1; q.drawImage(stroke(INK, 6), -60, L.foot() - 52, W + 120, 130); q.fillStyle = INK; q.beginPath(); q.moveTo(0, L.foot() + 22); q.lineTo(W, L.foot() + 8); q.lineTo(W, H); q.lineTo(0, H); q.fill(); wall = { c, w: W, h: H }; }
    g.drawImage(wall.c, 0, 0, W, H);
  }
  function bars(g, dt) { // 上: 格闘ゲームのように、左が自分、右が相手
    const d = D(); g.fillStyle = INK; g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0); g.lineTo(W, 60); g.lineTo(W / 2 + 40, 66); g.lineTo(W / 2, 74); g.lineTo(W / 2 - 40, 66); g.lineTo(0, 60); g.fill();
    for (const i of [0, 1]) {
      const q = d.sd[i], s = shown[i], hp = r.ph === "land" ? s.hp : q.hp; s.hp = r.ph === "land" ? s.hp : q.hp; s.ghost = s.ghost === undefined ? hp : s.ghost + (hp - s.ghost) * (1 - Math.exp(-dt * 3)); const loss = r.ph === "play" ? Math.max(0, q.inc - q.tate) + q.doku : 0, bw = W / 2 - 46, sx = i ? -1 : 1, x0 = i ? W - 8 : 8, bar = (a, b, c) => { const u = x0 + sx * bw * a, v = x0 + sx * bw * b; g.beginPath(); g.moveTo(u + 5, 28); g.lineTo(v + 5, 28); g.lineTo(v - 5, 48); g.lineTo(u - 5, 48); g.fillStyle = c; g.fill(); }, k = clamp(hp / q.max);
      bar(-0.01, 1.01, "#fff"); bar(0, 1, "#3a1820"); bar(0, clamp(s.ghost / q.max), "#fff3b0"); bar(0, k, hp / q.max < 0.3 ? RED : i ? "#ff8a1f" : "#2ee66b"); if (loss) { g.globalAlpha = 0.55 + Math.sin(t * 9) * 0.35; bar(Math.max(0, k - loss / q.max), k, "#ff1f3f"); g.globalAlpha = 1; }
      text(g, `${Math.max(0, hp)}`, x0 + sx * 8, 47, 23, "#fff", { al: i ? "right" : "left", rim: INK, w: 0.32 }); text(g, names[i ? 1 - me : me], x0 + sx * 2, 21, 16, col(i), { al: i ? "right" : "left", max: bw - 56 }); for (let n = 0; n < r.goal; n++) { const x = W / 2 + (i ? 1 : -1) * (44 + n * 15); g.save(); g.translate(x, 15); g.rotate(0.785); g.fillStyle = n < r.wins[i] ? GOLD : "#3a262e"; g.fillRect(-5, -5, 10, 10); g.restore(); }
    }
    star(g, W / 2, 38, 33, 12, left <= 5 && r.ph === "play" ? RED : "#fff", 0.1, 0.84); text(g, r.ph === "play" ? `${Math.ceil(left)}` : "撃", W / 2, 50, 32, left <= 5 && r.ph === "play" ? "#fff" : INK, { al: "center" });
  }
  function chips(g, i) { // 顔の下に出る、いまの状態
    const q = d2(i), out = []; if (q.ikari) out.push(["i", q.ikari]); if (q.doku) out.push(["p", q.doku]); for (const k in q.pw) out.push(["w", `${POW[k]}${q.pw[k]}`]); if (q.ret) out.push(["w", `返し${q.ret}`]); if (q.tw) out.push(["w", "次は2回"]); if (q.free) out.push(["w", "全部0気"]);
    let x = i ? W - 8 : 8; const y = L.foot() - 24; for (const [k, v] of out) { const ic = k !== "w", s = `${v}`; g.font = "17px Fude"; const w = g.measureText(s).width + (ic ? 32 : 16); if (i) x -= w + 3; slab(g, x, y, w, 23, 4, k === "p" ? "#3c5c0c" : k === "i" ? "#7a2c00" : "#4a3a00"); if (ic) icon(g, k, x + 5, y + 2, 19); text(g, s, x + (ic ? 26 : 9), y + 18, 17, "#fff"); if (!i) x += w + 3; }
    q.rel.forEach((id, n) => { charms[id] ||= charm(id, 24); g.drawImage(charms[id], i ? W - 8 - (n + 1) * 23 : 8 + n * 23, 66, 24, 24); });
  }
  const charms = {}, d2 = (i) => D().sd[i];
  // 頭の上の「この番に当たる攻撃」と「次の番に当たる攻撃」
  function bursts(g, i, ghost) {
    if (r.ph === "end") return; const q = d2(i), s = shown[i], [x, y] = L.bub(i), dead = r.ph === "land", inc = dead && land && land.k > 1 - i ? 0 : dead ? land.hit[i].inc : q.inc, next = dead ? 0 : q.next, dir = i ? -1 : 1; if (inc !== s.inc) { s.ti = t; s.inc = inc; } if (next !== s.next) { s.tn = t; s.next = next; }
    const zi = 1 + 0.5 * (1 - ease((t - (s.ti || 0)) / 0.2)), zn = 1 + 0.7 * (1 - ease((t - (s.tn || 0)) / 0.2)), tate = dead ? s.tate : q.tate, open = Math.max(0, inc - tate);
    if (inc) { g.save(); g.translate(x, y); g.scale(zi, zi); star(g, 0, 0, 43, 11, INK, t * 0.5); star(g, 0, 0, 37, 11, open ? RED : "#5a6a78", t * 0.5); text(g, `${inc}`, 0, 13, inc > 99 ? 28 : 36, "#fff", { al: "center", rim: INK, w: 0.2 }); slab(g, -31, -46, 60, 18, 4, INK); text(g, "この番", 1, -32, 14, "#fff", { al: "center" }); g.restore(); }
    if (tate) { const sx = x + dir * 58; g.save(); g.translate(sx, y + 2); if (s.tate0 !== tate) { s.tate0 = tate; s.tt = t; } const z = 1 + 0.4 * (1 - ease((t - (s.tt || 0)) / 0.2)); g.scale(z, z); icon(g, "g", -23, -23, 46, "#1f8cff"); text(g, `${tate}`, 0, 9, tate > 99 ? 20 : 25, "#fff", { al: "center", rim: INK, w: 0.26 }); g.restore(); }
    if (next || ghost) { const nx = x + dir * 2, ny = y + (inc ? 70 : 12); g.save(); g.translate(nx, ny); g.scale(zn, zn); star(g, 0, 0, 34, 10, INK, -t * 0.3); star(g, 0, 0, 29, 10, GOLD, -t * 0.3); text(g, `${next + (ghost || 0)}`, 0, 10, next + (ghost || 0) > 99 ? 22 : 28, ghost ? "#c4001f" : INK, { al: "center" }); slab(g, -28, -36, 54, 16, 4, INK); text(g, "次の番", 0, -23, 12.5, GOLD, { al: "center" }); g.restore(); }
    if (r.ph === "play") { const loss = open + q.doku, s = inc || q.doku ? (loss ? `このままだと -${loss}` : "防ぎきれる") : ""; if (s && !i) { const w = 126, bx = 8, by = L.foot() - 52; slab(g, bx, by, w, 24, 5, loss ? RED : "#0f6fd6"); text(g, s, bx + w / 2 + 2, by + 18, 16, "#fff", { al: "center", max: w - 12 }); } }
  }
  function fight(g, dt) {
    const d = D(), z = L.size(); // 大きな傷とK.O.では、受けた人へ寄る
    if (jab && (jab.t += dt) > 0.32) jab = null; const loser = ko ? 1 - ko.w : 0, ki = ko ? loser : jab?.i ?? 0, kz = ko ? ease(ko.t / 0.13) * (1 - ease((ko.t - 0.9) / 0.35)) : 0, zoom = Math.max(kz * 0.62, jab ? jab.k * 0.16 * (1 - ease(jab.t / 0.32)) : 0), [zx, zy] = [L.x(ki), L.foot() - 150 * z];
    g.save(); g.beginPath(); g.rect(-20, -20, W + 40, L.foot() + 44); if (zoom || ko) g.clip(); if (zoom) { g.translate(zx + (W / 2 - zx) * kz * 0.8, zy); g.rotate((ki ? 0.09 : -0.09) * kz); g.scale(1 + zoom, 1 + zoom); g.translate(-zx, -zy); } backdrop(g); rush(g, W, L.foot(), t * 0.4, "rgba(255,255,255,.22)", 7);
    const low = (i) => clamp(1 - shown[i].hp / (d.sd[i].max * 0.4)); for (const i of [1, 0]) { f[i].low = low(i); f[i].draw(g, L.x(i), L.foot(), z, !!i, dt, { cap: 1.7 }); }
    const card = pick && hand.find((c) => c.u === pick), can = card && r.ph === "play" && mock(d, d.hand).can(0, pick); let after = null; if (can) { after = mock(d, d.hand); after.use(0, pick); }
    paintFx(g, dt, 0); g.restore(); if (kz) { g.save(); g.beginPath(); g.rect(-20, -20, W + 40, L.foot() + 44); g.clip(); focus(g, W, H * 0.7, W / 2 + (zx - W / 2) * (1 - 0.8 * kz), zy, kz, ko.t); g.restore(); } if (zoom || ko) { g.fillStyle = INK; g.fillRect(-20, L.foot() + 22, W + 40, H); } bursts(g, 1, after ? after.sd[1].next - d.sd[1].next : 0); bursts(g, 0); bars(g, dt); chips(g, 0); chips(g, 1); table(g, dt, d, card, can, after); paintFx(g, dt, 1);
    if (r.ph === "play" && t - turn0 < 0.75) shout(g, W, H, t - turn0, 0.75, d.turn >= MOON ? `攻撃${moon(d.turn)}倍` : d.turn === 1 ? "始め!" : `第${d.turn}番`, { y: 0.4, px: d.turn === 1 ? 104 : 74, band: d.turn >= MOON ? GOLD : RED, sub: d.turn === 1 ? "" : d.sd[0].inc ? `${d.sd[0].inc}の攻撃が来る` : "" });
    if (cut) { cut.t += dt; cutin(g); if (cut.t > 0.78) cut = null; } tip(g, d);
    if (ko) { if (ko.t > 0.1) shout(g, W, H, ko.t - 0.1, 1, "K.O.", { y: 0.42, px: 150 }); if (ko.t > 1.12) shout(g, W, H, ko.t - 1.12, 1.6, ko.w ? "敗北" : "勝利", { y: 0.42, px: 120, band: ko.w ? "#3a262e" : RED, sub: `${r.wins[0]} 対 ${r.wins[1]}　先に${r.goal}勝` }); }
  }
  // 極の札と奥義の割りこみ。操作は止めない
  const cutin = (g) => band(g, W, H, { t: cut.t, side: cut.i, lead: leadOf(cut.i), name: cut.name, label: cut.ult ? "奥義" : "極" });
  // 手札と、下の道具
  function table(g, dt, d, card, can, after) {
    // 決着: この決闘の戦績を、左右でくらべる
    if (r.ph === "end") { if (!d.sum || !(ko?.t > 0.5)) return; const [a, b] = d.sum, y0 = H - 188; [["与えた傷", 0], ["最大の一撃", 1], ["防いだ傷", 2], ["使った札", 3]].forEach(([s, n], j) => { const e = ease((ko.t - 0.5 - j * 0.09) / 0.22), y = y0 + j * 44, top = Math.max(1, a[n], b[n]), hw = W / 2 - 62; if (!e) return; for (const i of [0, 1]) { const v = [a, b][i][n], w = (hw - 46) * (v / top) * e, win = v >= [b, a][i][n] && v > 0, x = i ? W / 2 + 56 : W / 2 - 56 - w; slab(g, i ? W / 2 + 56 : W / 2 - 56 - (hw - 46), y + 7, hw - 46, 18, i ? 5 : -5, "#2a191e"); if (w > 1) slab(g, x, y + 7, w, 18, i ? 5 : -5, win ? col(i) : "#6b4a54"); text(g, `${Math.round(v * e)}`, i ? W - 8 : 8, y + 26, 26, win ? GOLD : "#c9b9bd", { al: i ? "right" : "left", rim: INK, w: 0.2 }); } text(g, s, W / 2, y + 22, 16, "#fff", { al: "center" }); }); return; }
    const q = d.sd[0], on = r.ph === "play" && !q.done, y = H - 204; // 気
    g.save(); for (let n = 0, m = Math.max(3, q.ki); n < m; n++) { const x = 58 + n * Math.min(24, 74 / m), use = card && can && n >= q.ki - mock(d, d.hand).price(0, card), k = n < q.ki; star(g, x, y + 28, 15, 8, INK, 0.2, 0.7); star(g, x, y + 28, 12, 8, k ? (use && Math.sin(t * 12) > 0 ? "#fff" : GOLD) : "#4a363e", 0.2, 0.7); } text(g, `気${q.ki}`, 9, y + 35, 21, GOLD, { rim: INK, w: 0.26 }); g.restore();
    { const [x, yy, w, h] = BTN.ult(), k = clamp(q.ult / d.need[0]), full = k >= 1; g.save(); if (full && on) { const p = 1 + Math.sin(t * 8) * 0.03; g.translate(x + w / 2, yy + h / 2); g.scale(p, p); g.translate(-x - w / 2, -yy - h / 2); slab(g, x - 3, yy - 3, w + 6, h + 6, 10, "#fff"); } slab(g, x, yy, w, h, 10, "#33222a"); g.save(); slab(g, x, yy, w, h, 10); g.clip(); g.fillStyle = full ? RED : "#8d1a2c"; g.fillRect(x, yy, (w + 10) * k, h); if (full) rush(g, W * 2, H, t, "rgba(255,255,255,.5)", 16, 0); g.restore(); text(g, "奥義", x + w / 2 + 4, yy + 26, 22, full ? "#fff" : "#c9b9bd", { al: "center", rim: INK, w: 0.2 }); text(g, full ? LEADER[q.cls].ult.name : `あと${d.need[0] - q.ult}枚`, x + w / 2 + 2, yy + 41, 12, "#fff", { al: "center", max: w - 14 }); g.restore(); }
    { const [x, yy, w, h] = BTN.end(), dry = on && !hand.some((c) => !gone.has(c.u) && mock(d, d.hand).can(0, c.u)); slab(g, x + 3, yy + 4, w - 8, h, 10, INK); slab(g, x, yy, w - 8, h, 10, on ? (dry ? RED : "#fff") : "#33222a"); text(g, q.done ? "相手の番待ち" : "終える", x + w / 2 + 1, yy + 31, q.done ? 14 : 23, on ? (dry ? "#fff" : INK) : "#fff", { al: "center", max: w - 22 }); if (d.sd[1].done && on) { slab(g, x - 8, yy - 24, 112, 19, 4, GOLD); text(g, "相手は終えた", x + 50, yy - 9, 14, INK, { al: "center" }); } }
    const Hn = shownHand(), lift = down?.drag && down.u ? hand.find((c) => c.u === down.u) : null, dm = mock(d, d.hand); if (!Hn.length && r.ph === "play") text(g, q.done ? "" : "札を使いきった", W / 2, H - 70, 19, "#c9b9bd", { al: "center" });
    Hn.forEach((c, i) => { const s = slot(Hn.length, i), sel = c.u === pick, up = c === lift; let tx = s.x, ty = s.y - (sel ? 16 : 0), z = s.z, a = s.a; if (up) { tx = down.x; ty = down.y - 20; z = 0.8; a = 0; } if (t < c.born) return; const k = 1 - Math.exp(-dt * (up ? 40 : 16)); c.x += (tx - c.x) * k; c.y += (ty - c.y) * k; c.z += (z - c.z) * k; c.a += (a - c.a) * k; });
    for (const c of [...Hn].sort((a, b) => (a.u === pick) - (b.u === pick))) { if (t < c.born) continue; const shake = c.no && t - c.no < 0.3 ? Math.sin((t - c.no) * 60) * 5 : 0; g.save(); g.translate(c.x + shake, c.y); g.rotate(c.a); g.scale(c.z, c.z); g.translate(-CW / 2, -CH / 2); if (c.u === pick) { g.fillStyle = GOLD; g.fillRect(-7, -5, 114, 166); } plate(g, c, { duel: dm, i: 0, ok: on && dm.can(0, c.u), t }); g.restore(); }
    // 選んだ札は、大きく出して言葉でも説明する
    if (card && !lift && r.ph === "play") {
      const y = L.foot() - 74, z = 1.12, L1 = tell(live(dm, 0, card)), k = CARDS[card.id], s = L1.filter((x) => x !== "使い切り").join("、") + (k.ops.some(([o]) => o === "x") ? "（1回きり）" : ""), a = d.sd[0], o = d.sd[1], hurt = (e) => Math.max(0, e.inc - e.tate); g.save(); g.translate(W / 2, y - 92); g.scale(z, z); g.translate(-CW / 2, -CH / 2); g.fillStyle = "#fff"; g.fillRect(-5, -4, 110, 164); plate(g, card, { duel: dm, i: 0, t }); g.restore();
      slab(g, 10, y + 5, W - 24, 62, 8, INK); slab(g, 8, y, W - 24, 62, 8, "#fff"); para(g, s, 24, y + 19, W - 52, 14, INK, 1.25); let res = ""; if (after) { const b = after.sd[0], n = after.sd[1].next - o.next, p = after.sd[1].doku - o.doku; res = [n > 0 && `次の番 相手に${o.next + n}`, a.inc && hurt(b) !== hurt(a) && `受ける傷 ${hurt(a)}→${hurt(b)}`, p > 0 && `相手の毒 ${o.doku}→${o.doku + p}`].filter(Boolean).slice(0, 2).join("　"); } text(g, res || (can ? "もう一度おすと使う" : q.done ? "この番は終えた" : "気が足りない"), 24, y + 54, 17, can ? "#c4001f" : "#7a666c", { max: W - 52 });
    }
    if (r.ph === "land") for (const i of [0, 1]) { const h = land.hit[i], x = i ? W / 2 + 6 : 8, w = W / 2 - 18, k = ease((land.t - (i ? 0.12 : 0.82)) / 0.15); if (!k) continue; g.save(); g.globalAlpha = k; g.translate(0, (1 - k) * 30); slab(g, x, H - 138, w, 104, 8, i ? "#fff" : "#2a191e"); const c = i ? INK : "#fff"; text(g, i ? "与えた" : "受けた", x + 16, H - 114, 17, c); text(g, `${h.hurt + h.doku}`, x + w - 8, H - 62, 58, h.hurt + h.doku ? (i ? "#c4001f" : "#ff5a5a") : "#1f8cff", { al: "right" }); text(g, [h.inc ? `攻${h.inc}` : "", h.stop ? `盾-${h.stop}` : "", h.doku ? `毒${h.doku}` : ""].filter(Boolean).join(" ") || "攻撃なし", x + 10, H - 44, 14, c, { max: w - 20 }); g.restore(); }
    if (lift) { const ready = down.y0 - down.y > 56; text(g, !can ? "気が足りない" : ready ? "はなすと使う" : "上へ", down.x, down.y - 96, 20, ready && can ? GOLD : "#fff", { al: "center", rim: INK, w: 0.3 }); }
  }
  // はじめての人へ。1回目の決闘のあいだだけ、いま見る所を指す
  function tip(g, d) {
    if (r.n > 1 || r.ph !== "play" || pick || t - turn0 < 0.8) return; const q = d.sd[0], o = d.sd[1], B = BTN.ult(); let s, at = null;
    if (d.turn === 1 && !tips.used) s = "札を上へすべらせると使える"; else if (q.ult >= d.need[0]) [s, at] = ["奥義が打てる", [B[0] + 60, B[1] + 23, 62]]; else if (q.inc > q.tate && d.turn < 5) [s, at] = ["赤い数が、この番に来る攻撃。青い札で防ぐ", [...L.bub(0), 50]]; else if (o.next && d.turn < 3) [s, at] = ["攻撃は、次の番のおわりに当たる", [L.bub(1)[0], L.bub(1)[1] + (o.inc ? 70 : 12), 42]]; else return;
    g.font = "17px Fude"; const w = Math.min(W - 20, g.measureText(s).width + 32), y = L.foot() - 92, x = W / 2; if (at) { const k = (t * 1.4) % 1; g.lineWidth = 5 * (1 - k); g.strokeStyle = GOLD; g.beginPath(); g.arc(at[0], at[1], at[2] * (0.9 + k * 0.5), 0, 7); g.stroke(); } else { const k = (t * 0.8) % 1, yy = H - 90 - ease(k * 1.5) * 90; g.globalAlpha = 1 - clamp((k - 0.6) / 0.4); star(g, W * 0.24, yy, 17, 9, INK); star(g, W * 0.24, yy, 13, 9, GOLD); g.globalAlpha = 1; } g.save(); g.translate(0, Math.sin(t * 5) * 2); slab(g, x - w / 2 + 4, y + 4, w, 32, 6, INK); slab(g, x - w / 2, y, w, 32, 6, GOLD); text(g, s, x + 3, y + 23, 17, INK, { al: "center", max: w - 18 }); g.restore();
  }
  function paintFx(g, dt, top) {
    for (const e of fx) { const front = e.k === "num" || e.k === "card" || e.k === "mine" || e.k === "shot"; if (front !== !!top) continue; e.t += dt; if (e.t < 0) continue; const k = clamp(e.t / e.T); g.save();
      if (e.k === "bit") { e.x += e.vx * dt; e.y += e.vy * dt; e.vy += 700 * dt; g.translate(e.x, e.y); g.rotate(e.a + e.t * 8); g.fillStyle = e.c; const s = e.s * (1 - k); g.fillRect(-s, -s * 0.5, s * 2, s); }
      if (e.k === "slash") { g.translate(e.x, e.y); g.rotate(e.a); const u = ease(e.t / 0.07), w = 13 * (1 - ease((k - 0.35) / 0.65)); for (const [m, c] of [[1.7, INK], [1, e.c]]) { g.fillStyle = c; g.beginPath(); g.moveTo(-e.l / 2, 0); g.quadraticCurveTo(-e.l / 2 + (e.l * u) / 2, -w * m, -e.l / 2 + e.l * u, 0); g.quadraticCurveTo(-e.l / 2 + (e.l * u) / 2, w * m, -e.l / 2, 0); g.fill(); } }
      if (e.k === "ring") { g.lineWidth = 16 * (1 - k); g.strokeStyle = e.c; g.beginPath(); g.arc(e.x, e.y, e.r * (0.3 + ease(k)), 0, 7); g.stroke(); }
      if (e.k === "shot") { const u = k * k, x = e.x0 + (e.x1 - e.x0) * u, y = e.y0 + (e.y1 - e.y0) * u - Math.sin(k * 3.14) * 46, v = Math.max(0, u - 0.22), X = e.x0 + (e.x1 - e.x0) * v, Y = e.y0 + (e.y1 - e.y0) * v - Math.sin(Math.sqrt(v) * 3.14) * 46, a = Math.atan2(y - Y, x - X); for (const [w, c] of [[11, INK], [7, e.c], [3, "#fff"]]) { g.fillStyle = c; g.beginPath(); g.moveTo(X, Y); g.lineTo(x - Math.sin(a) * w, y + Math.cos(a) * w); g.arc(x, y, w, a + 1.57, a - 1.57, true); g.fill(); } if (k >= 1 && !e.done) { e.done = 1; spark(e.x1, e.y1, 5, GOLD, 200, 4); if (e.last) { sfx("stack"); num(e.x1, e.y1 + 26, `+${e.last}`, "#fff", 34, 0.6); } } }
      if (e.k === "ward") { const [x, y] = L.head(e.i), z = 0.75 + 0.35 * ease(k * 2.4); g.globalAlpha = 1 - ease((k - 0.4) / 0.6); g.translate(x + (e.i ? -34 : 34), y + 100); g.scale(z * 4.6, z * 4.6); icon(g, "g", -12, -12, 24, "rgba(80,190,255,.55)", "#fff"); if (e.crack) { g.strokeStyle = INK; g.lineWidth = 1; g.beginPath(); g.moveTo(-3, -11); g.lineTo(2, -3); g.lineTo(-3, 2); g.lineTo(3, 10); g.moveTo(2, -3); g.lineTo(8, -5); g.stroke(); } }
      if (e.k === "aura") { const [x, y] = L.head(e.i), z = L.size(); g.globalAlpha = 1 - k; g.fillStyle = e.c; for (let n = 0; n < 9; n++) { const X = x + (n - 4) * 20 * z, h = (90 + ((n * 47) % 70)) * ease(k * 2), Y = L.foot() - ease(k) * 130 * z; g.beginPath(); g.moveTo(X - 7, Y); g.lineTo(X + 7, Y); g.lineTo(X, Y - h); g.fill(); } }
      if (e.k === "num") { const z = e.t < 0.1 ? 1.9 - e.t * 9 : 1; g.globalAlpha = 1 - ease((k - 0.65) / 0.35); g.translate(clamp(e.x, 40, W - 40), e.y - ease(k) * 34); g.rotate(-0.1); g.scale(z, z); text(g, e.s, 0, e.px * 0.36, e.px, e.c, { al: "center", rim: INK, w: 0.24 }); }
      if (e.k === "card") { const z = 0.62 * pop(e.t / 0.16); g.globalAlpha = 1 - ease((k - 0.75) / 0.25); g.translate(e.x - 78, e.y - 20); g.rotate(-0.08); g.scale(z, z); g.translate(-CW / 2, -CH / 2); plate(g, e.c, { t }); }
      if (e.k === "mine") { g.globalAlpha = 1 - k; g.translate(e.x + (L.x(0) - e.x) * ease(k), e.y + (L.foot() - 120 - e.y) * ease(k)); const z = 0.8 * (1 - k * 0.75); g.scale(z, z); g.rotate(k * -0.8); g.translate(-CW / 2, -CH / 2); g.fillStyle = "#fff"; if (k < 0.3) g.fillRect(-6, -6, 112, 168); else plate(g, e.c, { t }); }
      g.restore(); } fx = fx.filter((e) => e.t < e.T);
  }

  // ---- 決闘のあいだ: 札をもらう ----
  const spots = () => { const n = r.offer?.length || 0, z = Math.min(1.12, (H - 262) / 332), w = 118 * z, h = 168 * z, y = 92; return Array.from({ length: n }, (_, i) => { const row = i < 3 ? 0 : 1, m = row ? n - 3 : 3, j = row ? i - 3 : i; return { x: W / 2 + (j - (m - 1) / 2) * w, y: y + h * (row + 0.5), z }; }); };
  const boons = () => (r.boon || []).map((b, i) => [14, 100 + i * Math.min(172, (H - 130) / 3), W - 28, Math.min(158, (H - 166) / 3)]), OK = () => [20, H - 62, W - 46, 50];
  const forge = () => { const L = r.me.deck.map((c, n) => [c, n]).filter(([c]) => !c.up), per = 4, z = 0.84; return L.map(([c, n], i) => ({ c, n, x: W / 2 + ((i % per) - (per - 1) / 2) * 92, y: 170 + Math.floor(i / per) * 142 - scroll, z })); };
  function growTouch(k, x, y) {
    const box = OK(); if (k === "move" && down) { if (chosen[0] === "kitae") { scroll = clamp(scroll - (y - down.y), 0, Math.max(0, Math.ceil(r.me.deck.filter((c) => !c.up).length / 4) * 142 - (H - 250))); if (Math.abs(y - down.y0) > 10) down.drag = true; } down.y = y; return; }
    if (k === "down") { down = { x, y, y0: y }; if (chosen[0] === "kitae" && r.st === "boon") return; } else if (k !== "up") { down = null; return; }
    if (r.st === "boon" && chosen[0] === "kitae") { const q = down; down = null; if (k !== "up" || !q || q.drag) return; if (inBox(x, y, [W - 90, 14, 90, 50])) { chosen = []; pick = null; sfx("card"); return; } if (inBox(x, y, box) && pick !== null) { io.send({ t: "boon", n: r.boon.findIndex((b) => b[0] === "kitae"), a: pick }); sfx("lock"); return; } const c = forge().find((c) => Math.abs(c.x - x) < 45 && Math.abs(c.y - y) < 68 && y < H - 72); if (c) { pick = c.n; sfx("card"); } return; }
    if (k !== "down") return;
    if (r.st === "card") { const n = spots().findIndex((q) => Math.abs(q.x - x) < 56 * q.z && Math.abs(q.y - y) < 82 * q.z); if (n >= 0) { pick = n; if (chosen.includes(n)) chosen = chosen.filter((m) => m !== n); else { chosen.push(n); if (chosen.length > r.picks) chosen.shift(); } sfx(CARDS[r.offer[n]].r === "r" ? "gold" : "card"); navigator.vibrate?.(8); } else if (inBox(x, y, box) && chosen.length === Math.min(r.picks, r.offer.length)) { io.send({ t: "take", n: chosen }); sfx("lock"); } }
    else if (r.st === "boon") { const n = boons().findIndex((b) => inBox(x, y, b)); if (n < 0) return; const b = r.boon[n]; if (b[0] === "kitae") { chosen = ["kitae"]; pick = null; scroll = 0; sfx("card"); return; } if (pick === n) { io.send({ t: "boon", n, a: 0 }); sfx(b[0] === "kiwami" ? "kiwami" : "lock"); pick = null; } else { pick = n; sfx("card"); } }
  }
  function button(g, s, ok) { const [x, y, w, h] = OK(); slab(g, x + 6, y + 5, w, h, 12, "#fff"); slab(g, x, y, w, h, 12, ok ? RED : "#33222a"); text(g, s, x + w / 2 + 6, y + 36, 27, ok ? "#fff" : "#c9b9bd", { al: "center", rim: INK, w: 0.2, max: w - 30 }); }
  function grow(g, dt) {
    const q = leadOf(0), a = t - turn0; g.fillStyle = INK; g.fillRect(0, 0, W, H); den(g, r.gold && r.st === "card" ? { ...q, col: "#c98a00", en: "GOLD" } : q, 0, 0, W, H, t, 170); g.fillStyle = "rgba(11,5,7,.72)"; g.fillRect(0, 0, W, H); rush(g, W, H, t * 0.3, "rgba(255,255,255,.18)", 8);
    const head = (s, sub) => { g.save(); g.translate(-(1 - ease(a / 0.2)) * W, 0); g.drawImage(stroke(r.gold && r.st === "card" ? GOLD : RED, 5), -40, 0, W + 20, 78); g.save(); g.translate(16, 46); g.rotate(-0.04); text(g, s, 0, 0, 33, "#fff", { rim: INK, w: 0.22, max: W - 100 }); g.restore(); text(g, sub, 18, 82, 14, "#fff"); g.restore(); if (left > 0) { star(g, W - 34, 34, 29, 11, left <= 5 ? RED : "#fff", t * 0.3, 0.8); text(g, `${Math.ceil(left)}`, W - 34, 44, 27, left <= 5 ? "#fff" : INK, { al: "center" }); } };
    if (r.st === "card") {
      head(r.gold ? `金の夜  ${r.picks}枚` : `札を${r.picks}枚もらう`, r.won ? `勝者は2枚。${r.wins[0]}対${r.wins[1]}` : `敗者は3枚取れる。${r.wins[0]}対${r.wins[1]}`); const O = spots(); r.offer.forEach((id, i) => { const s = O[i], on = chosen.includes(i), k = pop((a - 0.08 - i * 0.05) / 0.22), c = { id, up: 0 }; g.save(); g.translate(s.x, s.y + (1 - Math.min(1, k)) * 80 - (on ? 5 : 0)); g.scale(s.z * k, s.z * k); g.rotate(on ? -0.03 : 0); g.translate(-CW / 2, -CH / 2); if (on) { g.fillStyle = "#fff"; g.fillRect(-8, -6, 116, 168); } plate(g, c, { t, ok: on || chosen.length < r.picks || pick === i }); if (CARDS[id].cls !== "-") { slab(g, 58, -9, 44, 17, 4, q.col); text(g, q.role, 82, 4, 13, INK, { al: "center", max: 38 }); } if (on) { star(g, 88, 78, 19, 10, INK); star(g, 88, 78, 15.5, 10, "#4dff7a"); text(g, `${chosen.indexOf(i) + 1}`, 88, 85, 19, INK, { al: "center" }); } g.restore(); });
      const y = H - 132; slab(g, 8, y, W - 22, 58, 6, "#fff"); if (pick !== null && r.offer[pick]) { const id = r.offer[pick], o = swap(r.me.deck, id); text(g, CARDS[id].name, 22, y + 20, 17, "#c4001f"); para(g, tell(ops({ id })).join("、") + (o ? `（${CARDS[o].name}と入れかわる）` : ""), 22, y + 37, W - 50, 13, INK, 1.25); } else { text(g, "おすと、くわしく見られる", W / 2, y + 27, 18, INK, { al: "center" }); text(g, `いまの山札 ${r.me.deck.length}枚。弱い札と入れかわる`, W / 2, y + 47, 13, "#7a4a55", { al: "center" }); } const n = r.picks - chosen.length; button(g, n > 0 ? `あと${n}枚えらぶ` : "もらう", n <= 0);
    } else if (r.st === "boon" && chosen[0] === "kitae") {
      head("鍛える札をえらぶ", "数が大きくなるか、気が1へる"); g.save(); g.beginPath(); g.rect(0, 92, W, H - 92 - 74); g.clip(); for (const c of forge()) { if (c.y < 0 || c.y > H + 90) continue; const on = pick === c.n; g.save(); g.translate(c.x, c.y); g.scale(c.z, c.z); g.translate(-CW / 2, -CH / 2); if (on) { g.fillStyle = "#4dff7a"; g.fillRect(-8, -6, 116, 168); } plate(g, on ? { ...c.c, up: 1 } : c.c, { t }); g.restore(); } g.restore(); g.save(); slab(g, W - 86, 66, 74, 24, 5, "#fff"); text(g, "もどる", W - 47, 84, 17, INK, { al: "center" }); g.restore(); button(g, pick !== null ? "鍛える" : "札をえらぶ", pick !== null);
    } else if (r.st === "boon") {
      const kiwami = r.boon[0][0] === "kiwami"; head(kiwami ? "極の札を1枚" : "1つえらぶ", kiwami ? "2人とも、ここで1枚取れる" : "もう一度おすと決まる"); boons().forEach(([x, y, w, h], n) => { const [k, id] = r.boon[n], on = pick === n, e = ease((a - 0.05 - n * 0.06) / 0.2), X = x + (1 - e) * W; if (k === "kiwami") { const u = g.createLinearGradient(X, y, X + w, y + h), v = (t * 0.4) % 1; for (let j = 0; j <= 12; j++) u.addColorStop(j / 12, RAINBOW[Math.floor((((j / 12) * 2 + v) % 1) * 6.99)]); slab(g, X - 4, y - 4, w - 4, h + 8, 12, u); } else if (on) slab(g, X - 5, y - 5, w - 2, h + 10, 12, RED); slab(g, X, y, w - 12, h, 12, on ? "#fff" : k === "kiwami" ? "#16080c" : "#2a191e"); const c = on ? INK : "#fff"; let name, tx; g.save(); if (k === "mamori") { [name, tx] = RELIC[id]; bigCharm[id] ||= charm(id, 84); g.drawImage(bigCharm[id], X + 14, y + h / 2 - 38, 76, 76); tx = `護符: ${tx}`; } else if (k === "kitae") { name = "鍛える"; tx = "山札の1枚を強くする"; star(g, X + 52, y + h / 2, 36, 12, GOLD); icon(g, "k", X + 32, y + h / 2 - 20, 40, INK, null); } else { name = CARDS[id].name; tx = tell(ops({ id })).join("、"); const z = (h + 6) / CH; g.translate(X + 14, y - 3); g.scale(z, z); plate(g, { id, up: 0 }, { t }); } g.restore(); const lx = X + (k === "kiwami" ? 22 + ((h + 6) / CH) * 100 : 104); text(g, name, lx, y + 36, 27, on ? "#c4001f" : GOLD, { max: X + w - lx - 24 }); para(g, tx, lx, y + 58, X + w - lx - 26, 14, c, 1.35); if (on) { slab(g, X + w - 118, y + h - 24, 92, 21, 5, RED); text(g, "これにする", X + w - 70, y + h - 8, 15, "#fff", { al: "center" }); } });
    } else {
      head("つぎの決闘へ", "相手がえらんでいる"); foeF ||= new Fighter(r.cls[1]); if (foeF.cls !== r.cls[1]) foeF = new Fighter(r.cls[1]); text(g, `あなたの山札 ${r.me.deck.length}枚`, W / 2, 116, 19, "#fff", { al: "center" }); const D = [...r.me.deck].sort((a, b) => CARDS[a.id].kind.localeCompare(CARDS[b.id].kind) || a.id.localeCompare(b.id)), per = 6, z = Math.min(0.58, (H - 150) / (Math.ceil(D.length / per) * 172)); D.forEach((c, i) => { g.save(); g.translate(W / 2 + ((i % per) - (per - 1) / 2) * 106 * z, 134 + (Math.floor(i / per) + 0.5) * 166 * z); g.scale(z, z); g.translate(-CW / 2, -CH / 2); plate(g, c, { t }); g.restore(); });
    }
  }
  const bigCharm = {}; let foeF, flip = false;

  function draw(g, w, h, now, dt) {
    if (!r) return; t += dt; left = Math.max(0, left - dt); g.save(); if (over) { champ ||= new Champion({ id: over.cls[over.win], name: names[over.win], lead: lead(over.cls[over.win]) }); champ.draw(g, w, h, dt); return g.restore(); }
    if (r.ph === "class") { const K = names.map((_, n) => r.cls[n === me ? 0 : 1]); if (Math.ceil(left) !== seen && left <= 5 && !r.cls[0]) { seen = Math.ceil(left); sfx("tick"); } sel.draw(g, w, h, dt, { names, me, picks: K, left: Math.ceil(left) }); return g.restore(); }
    if (r.ph === "vs") { vs.draw(g, w, h, dt, { left }); [W, H, S] = frame(g, w, h); return g.restore(); }
    if (quake > 0) { const q = quake * quake * 12; g.translate((Math.random() - 0.5) * q, (Math.random() - 0.5) * q); quake = Math.max(0, quake - dt * 2.6); } [W, H, S] = frame(g, w, h);
    if (ko) ko.t += dt; if (froze > 0) { if (punch) { punch = 0; flip = true; } froze -= dt; dt *= 0.05; } if (ko && ko.t < 0.8) dt *= 0.45;
    if (r.ph === "grow") grow(g, dt); else { if (r.ph === "land" && land) crash(dt); if (r.ph === "play") { const s = Math.ceil(left); if (s <= 5 && s !== seen2 && !D().sd[0].done) { seen2 = s; sfx("tick"); } } fight(g, dt); } g.restore(); if (flip) { flip = false; negative(g, w, h); }
  }
  let seen2 = 0;
  return {
    wide: true,
    begin(m) { const Q = io.room(); me = Q.seat; names = Q.cast.map((p) => p.name); t = 0; r = null; sel = vs = champ = over = null; f = null; fx = []; hand = []; gone = new Set(); seen = 0; quake = froze = 0; cut = ko = land = shown = wall = jab = null; tips = {}; chosen = []; pick = null; deckAt = ""; scroll = 0; turn0 = 0; down = null; start({ id: "kenka", draw, touch }); snd.music("select"); take(m.r, m.l); if (r.ph !== "vs" && r.ph !== "class") { snd.music(r.ph === "grow" ? "grow" : "duel"); if (D()?.act.length) seen = D().act.at(-1).n; } },
    snap(m) { if (m.r) take(m.r, m.l); else if (Math.abs(left - m.l) > 0.6) left = m.l; },
    resume() {}, over(m) { over = m; snd.music("win"); sfx("fanfare"); }, stop() { stop(); snd.music(null); r = null; },
    who: (end, i) => end.cls[i], paint(g, x, y, w, end) { poster(g, x, y, w, end.cls[end.win]); end.decks[end.win].forEach((c, i) => { g.save(); g.translate(x + w * 0.79 + (i % 2) * 40, y + 170 + i * 205); g.rotate(0.1 - i * 0.07); g.scale(1.25, 1.25); g.translate(-CW / 2, -CH / 2); plate(g, c, { t: 0.4 }); g.restore(); }); },
    peek: () => ({ cut, land, ko, r, W, H, S, hand, pick, chosen, fx, t, left, me, L, slot, BTN, spots, boons, forge, OK, over }),
  };
}

// 遊び方の絵。12×8 の升目に描く
const say = (g, s, x, y, px, col, o = {}) => { g.save(); g.scale(0.05, 0.05); text(g, s, x * 20, y * 20, px * 20, col, { al: "center", rim: INK, w: 0.22, ...o }); g.restore(); }, small = (g, id, x, y, z) => { g.save(); g.translate(x, y); g.scale(z, z); g.translate(-CW / 2, -CH / 2); plate(g, { id, up: 0 }, { t: 0 }); g.restore(); };
const pal = {}, act = (g, id, x, y, s, flip, a, dt) => { const k = id + flip; pal[k] ||= new Fighter(id); if (a && !pal[k].a) pal[k].act(a); pal[k].draw(g, x, y, s, flip, dt || 0.016, { cap: 1 }); };
export const HOWTO = [
  ["札を使って攻める。\n2人が同時に動く", (g, t, dt) => { const k = t % 2.2, q = k < 1.2 ? 8 - ease(k / 0.5) * 3.4 : 4.6; act(g, "kitsune", 9.4, 8, 0.02, true, null, dt); act(g, "oni", 2.8, 8, 0.02, false, k > 0.5 && k < 0.6 ? "atk" : null, dt); if (k < 0.6) small(g, "kiru", 6, q, 0.028); if (k > 0.75) { star(g, 9.4, 1.9, 1.7, 11, INK); star(g, 9.4, 1.9, 1.4, 11, GOLD); say(g, "6", 9.4, 2.5, 1.6, INK, { rim: null }); say(g, "次の番", 9.4, 4.2, 0.85, GOLD); } }],
  ["攻撃は次の番に当たる。\nその前に青い札で防ぐ", (g, t, dt) => { const k = t % 2.8, a = k > 1; act(g, "mukuro", 3.2, 8, 0.02, false, a && k < 1.1 ? "guard" : null, dt); star(g, 7.6, 2.4, 2, 11, INK); star(g, 7.6, 2.4, 1.65, 11, a ? "#5a6a78" : RED); say(g, "14", 7.6, 3.1, 1.9, "#fff"); if (a) { icon(g, "g", 8.7, 1.2, 2.6, "#1f8cff"); say(g, "16", 10, 3, 1.35, "#fff"); } say(g, a ? "防いだ!" : "-14", 8.3, 6.6, 1.5, a ? TONE.g : "#ff5a5a"); }],
  ["決闘のあと、札を集めて\n強くする。先に{n}勝", (g, t) => { const L = ["kanabo", "kurui", "ashura"]; L.forEach((id, i) => { const k = pop(((t % 3) - 0.2 - i * 0.3) / 0.25); if (k > 0) { g.save(); g.translate(2.4 + i * 3.6, 4); g.scale(k, k); g.translate(-(2.4 + i * 3.6), -4); small(g, id, 2.4 + i * 3.6, 4, 0.034); g.restore(); } }); }],
];
