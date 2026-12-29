// 対戦の節目の画面: リーダーを選ぶ、並んでにらみ合う、決着、勝者。魂撃ちと喧嘩札で共通
import { Fighter, face } from "./leaders.js";
import { SOUL } from "./art.js";
import { GRADE, NEED, SKIN, look, put, rec, wear, wins, worn } from "./skin.js";
import { INK, RED, GOLD, text, slab, star, dark, ease, pop, frame, halftone, blot, stroke } from "./punk.js";
import * as snd from "./sound.js";
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), TILT = -0.09;

// 斜めに走る光の筋
export function rush(g, W, H, t, col, n = 14, a = -0.5) { g.save(); g.fillStyle = col; g.translate(W / 2, H / 2); g.rotate(a); const L = Math.hypot(W, H); for (let i = 0; i < n; i++) { const y = ((i * 0.618) % 1) * L - L / 2, v = 1.1 + ((i * 7) % 5) * 0.35, x = (((t * v + i * 0.37) % 1.4) - 0.7) * L, l = 60 + ((i * 53) % 140); g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y - 1.5 - (i % 3)); g.lineTo(x + l * 1.1, y); g.lineTo(x + l, y + 1.5 + (i % 3)); g.fill(); } g.restore(); }
// リーダーの色の地。うしろに大きな名前が流れる
export function den(g, q, x, y, w, h, t, big = 150) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = dark(q.col, 0.62); g.fillRect(x, y, w, h); g.save(); g.translate(x, y + h); g.scale(1, -1); g.drawImage(halftone(dark(q.col, 0.28), 13), 0, 0, Math.max(w, 480), h); g.restore();
  g.translate(x + w / 2, y + h * 0.42); g.rotate(TILT); g.font = `${big}px Fude,sans-serif`; g.textAlign = "left"; const s = q.en + "  ", W = g.measureText(s).width; for (const [n, yy, v, col] of [[0, -big * 0.42, 22, dark(q.col, 0.8)], [1, big * 0.52, -16, dark(q.col, 0.44)]]) { g.fillStyle = col; const o = (((t * v) % W) + W) % W; for (let u = -o - w; u < w; u += W) if (u + W > -w) g.fillText(s, u, yy + big * 0.36); } g.restore();
}
const seats = (n) => Array.from({ length: n }, (_, i) => i);

// ---- リーダーを選ぶ ----
// roster: [{id,name,en,col,role,text,bars:[[名,1〜5]]}] inset: 動く見本を描く関数(なくてもよい) evo: この試合に出る進化 (id) => [{k,name,text,own}](なくてもよい)
export class Select {
  constructor(o) { Object.assign(this, { t: 0, in: 0, stamp: 9, sent: null, hot: null, wins: wins(), skin: worn(), mini: {}, book: {}, dye: 9, no: 9 }, o); const new1 = this.first && this.roster.every((q) => !rec(q.id).n); this.go(new1 ? this.roster.findIndex((q) => q.id === this.first) : Math.floor(Math.random() * this.roster.length)); } // first: まだ1度も戦っていない人に、最初に見せるリーダー
  id(r = this.roster[this.cur]) { return look(r.id, this.skin[r.id]); }
  go(n) { this.cur = n; this.in = 0; this.peek = null; this.f = new Fighter(this.id()); }
  // 色違いの札。縦にあきがなければ2列にする
  chips() { const o = this.room >= 198 ? 1 : 2; return [0, 1, 2, 3].map((k) => [12 + (k % o) * 50 - Math.floor(k / o) * 3, 82 + Math.floor(k / o) * 44, 46, 40]); }
  tint(k) { const { id } = this.roster[this.cur]; if (NEED[k] > this.wins) { this.no = 0; this.want = k; snd.sfx("no"); return; } if ((this.skin[id] || 0) === k) return; this.skin[id] = k; put(this.skin); this.f = new Fighter(this.id()); this.f.act("cast"); this.dye = 0; snd.sfx("pick", { rate: 1.3 }); if (this.sent === id) this.onpick(id, k); }
  tiles(W, H) { const n = this.roster.length, w = (W - 22) / n; return this.roster.map((_, i) => [8 + i * w, H - 162, w - 3, 84]); }
  // この試合の進化の札。押したものの中身を、説明の板と見本に出す
  evos() { const L = this.evo?.(this.roster[this.cur].id) || [], w = (this.W - 22) / (L.length || 1); return L.map((q, i) => ({ ...q, box: [10 + i * w, this.H - 205, w - 4, 29] })); }
  touch(k, x, y) {
    if (k !== "down" || !this.s) return true; x /= this.s; y /= this.s; const c = this.chips().findIndex(([a, b, w, h]) => x > a - 3 && x < a + w + 3 && y > b - 2 && y < b + h + 2); if (c >= 0) { this.tint(c); return true; } const e = this.evos().find(({ box: [a, b, w, h] }) => x > a - 2 && x < a + w + 2 && y > b - 9 && y < b + h + 3); if (e) { this.peek = this.peek === e.k ? null : e.k; this.look = 0; snd.sfx("tick"); return true; } const n = this.tiles(this.W, this.H).findIndex(([a, b, w, h]) => x > a - 2 && x < a + w + 4 && y > b - 8 && y < b + h + 6);
    if (n >= 0) { if (n !== this.cur) { this.go(n); snd.sfx("pick"); } else if (this.sent !== this.roster[n].id) this.lock(); return true; } if (y > this.H - 74) this.lock(); return true;
  }
  lock() { const q = this.roster[this.cur]; if (this.sent === q.id) return; this.sent = q.id; this.stamp = 0; this.f.act("ult"); snd.sfx("lock"); navigator.vibrate?.(25); this.onpick(q.id, this.skin[q.id] || 0); }
  // picks: 席ごとの、決めたリーダー
  draw(g, w, h, dt, { names, me, picks, left, hue = SOUL }) {
    this.t += dt; this.in += dt; this.stamp += dt; g.save(); const [W, H, s] = frame(g, w, h); Object.assign(this, { W, H, s }); this.dye += dt; this.no += dt; const q = wear(this.roster[this.cur], this.id()), own = this.roster[this.cur].id, t = this.t, k = ease(this.in / 0.22), top = 70, bot = H - 168, mine = this.sent === own;
    g.fillStyle = INK; g.fillRect(0, 0, W, H); g.save(); g.beginPath(); g.moveTo(0, top + 6); g.lineTo(W, top - 22); g.lineTo(W, bot - 20); g.lineTo(0, bot + 10); g.clip(); den(g, q, 0, 0, W, bot + 20, t, 165); g.globalAlpha = 0.9; g.drawImage(blot(INK, 6), W * 0.18, top - 30, 420, 420); g.globalAlpha = 1; rush(g, W, H, t * 0.5, "rgba(255,255,255,.35)", 9);
    const z = Math.min(1.42, (bot - top) / 285); this.f.draw(g, W * 0.655 + (1 - k) * 150, bot + z * 82, z, true, dt, { cap: 2.4 });
    g.restore();
    // 名前と強み
    const E = this.evos(), eye = E.find((e) => e.k === this.peek), base = this.wrap(g, q.text, W - 28), L = eye ? this.wrap(g, `「${eye.name}」\n${eye.text}`, W - 28) : base, Y = bot - (E.length ? 96 : 40) - 19 * (base.length - 1), y0 = Y - 72; this.room = y0 - 62 - 82; g.save(); g.translate(-(1 - k) * 120, 0); g.globalAlpha = k; g.save(); g.translate(14, y0 - 6); g.rotate(-0.07); text(g, this.skin[own] ? `${q.en} ${SKIN[own][this.skin[own]].name}` : q.en, 4, q.name.length > 2 ? -50 : -62, 19, GOLD, { rim: INK, w: 0.34 }); text(g, q.name, 0, 0, q.name.length > 2 ? 54 : 66, "#fff", { rim: INK, w: 0.26 }); g.restore();
    q.bars.forEach(([n, v], i) => { const y = y0 + 12 + i * 20; g.font = "15px Fude"; text(g, n, 14, y + 14, 15, "#fff", { rim: INK, w: 0.34 }); for (let j = 0; j < 5; j++) slab(g, 52 + j * 17, y + 2, 13, 12, 5, j < v * ease(this.in / 0.3 - j * 0.12) ? "#fff" : "rgba(11,5,7,.75)"); }); g.restore();
    // 説明の板
    g.fillStyle = INK; g.beginPath(); g.moveTo(0, Y + 8); g.lineTo(W, Y - 8); g.lineTo(W, H); g.lineTo(0, H); g.fill(); g.fillStyle = q.col; g.beginPath(); g.moveTo(0, Y + 4); g.lineTo(W, Y - 12); g.lineTo(W, Y - 7); g.lineTo(0, Y + 11); g.fill();
    slab(g, 12, Y + 14, text(g, q.role, -999, 0, 16, INK) + 18, 24, 5, "#fff"); text(g, q.role, 23, Y + 32, 16, INK); if (q.tag) { const w = text(g, q.tag, -999, 0, 15, INK) + 18; slab(g, W - 12 - w, Y + 14, w, 24, 5, q.tag[0] === "は" ? GOLD : "#5b3b44"); text(g, q.tag, W - 3 - w, Y + 31, 15, q.tag[0] === "は" ? INK : "#fff"); } g.font = "700 14px Goth,sans-serif"; g.textAlign = "left"; g.fillStyle = "#fff"; const rx = 23 + g.measureText("").width; L.forEach((l, i) => { g.font = "700 14px Goth,sans-serif"; g.fillStyle = l.startsWith("奥義") || (eye && !i) ? GOLD : "#fff"; g.fillText(l, i ? 14 : rx + this.rw + 14, Y + 32 + i * 19); });
    // この試合の進化
    if (E.length) { this.look = (this.look ?? 9) + dt; text(g, "この試合で狙える進化", 14, bot - 44, 14, GOLD); text(g, "押して見る", W - 14, bot - 44, 12, "#b79aa3", { al: "right" }); E.forEach((e, i) => { const [x, y, ww, hh] = e.box, on = e.k === this.peek, z = on && this.look < 0.16 ? 1.14 - this.look * 0.9 : 1; g.save(); g.translate(x + ww / 2, y + hh / 2); g.scale(z, z); g.translate(-ww / 2, -hh / 2); slab(g, 0, 0, ww, hh, 5, on ? "#fff" : e.own ? "#ff2e88" : "#5b3b44"); if (!on) slab(g, 2, 2, ww - 4, hh - 4, 4, e.own ? "#5c0f35" : "#2a191e"); text(g, e.name, ww / 2, hh / 2 + 6, 15, on ? INK : "#fff", { al: "center", max: ww - 10 }); g.restore(); }); }
    if (this.inset) { g.save(); g.translate(W - 142, top + 14); g.rotate(0.03); g.fillStyle = "#fff"; g.fillRect(-5, -5, 140, 89); this.inset(g, own, 0, 0, 130, 79, dt, this.skin[own] || 0, this.peek); g.restore(); }
    // このリーダーの段位と戦績
    { const c = (this.book[own] ||= rec(own)), x = W - 12, y = Y - 24, s = c.n ? `${c.w}勝${c.n - c.w}敗${c.s > 1 ? `　${c.s}連勝中` : ""}` : "まだ戦っていない", w = Math.max(text(g, GRADE[c.g][0], -999, 0, 25, INK), text(g, s, -999, 0, 13, INK)) + 24; g.save(); g.translate(x + (1 - k) * 160, y); g.rotate(-0.03); slab(g, -w, -34, w, 50, 9, INK); slab(g, -5, -34, 5, 50, 9, q.col); text(g, GRADE[c.g][0], -13, -9, 25, GOLD, { al: "right" }); text(g, s, -13, 9, 13, "#fff", { al: "right" }); g.restore(); }
    // 色違い。まだ使えないものは影で見せる
    const now = this.skin[own] || 0; let made = false; this.chips().forEach(([x, y, ww, hh], i) => { const id = look(own, i), lock = NEED[i] > this.wins, on = i === now, pic = (this.mini[id] ||= made ? null : ((made = true), face(id, 46, 44, 0.86))), z = on && this.dye < 0.2 ? 1.25 - this.dye * 1.25 : 1, sh = lock && this.no < 0.3 && this.want === i ? Math.sin(this.no * 60) * 3 : 0; g.save(); g.translate(x + ww / 2 + sh, y + hh / 2); g.scale(z, z); g.translate(-ww / 2, -hh / 2); slab(g, 3, 3, ww, hh, 7, INK); slab(g, 0, 0, ww, hh, 7, lock ? "#1c1115" : SKIN[own][i].col || q.col); g.save(); slab(g, 0, 0, ww, hh, 7); g.clip(); if (pic) { if (lock) g.globalAlpha = 0.22; g.drawImage(pic, 0, -2, 46, 44); } g.restore(); g.lineWidth = on ? 4 : 2; g.strokeStyle = on ? "#fff" : lock ? "#5b3b44" : INK; slab(g, 0, 0, ww, hh, 7); g.stroke(); if (lock) { text(g, `あと${NEED[i] - this.wins}勝`, ww / 2 + 1, hh / 2 + 5, 13, GOLD, { al: "center", rim: INK, w: 0.34, max: 42 }); } g.restore(); });
    // 下に並ぶ顔
    const T = this.tiles(W, H); T.forEach(([x, y, ww, hh], i) => { const r = wear(this.roster[i], this.id(this.roster[i])), raw = this.roster[i].id, on = i === this.cur, up = on ? 6 : 0, by = seats(names.length).filter((n) => (n === me ? this.sent : picks[n]) === raw); g.save(); slab(g, x - 1, y - up, ww, hh + up, 9); g.save(); g.clip(); g.fillStyle = on ? r.col : "#2a191e"; g.fillRect(x - 5, y - up - 5, ww + 22, hh + 20); g.globalAlpha = on ? 1 : 0.62; g.drawImage(face(r.id, 100, 96, 0.92), x + 4 + ww / 2 - 50, y - up - 2 + (hh - 84) / 2, 100, 96); g.globalAlpha = 1; g.fillStyle = "rgba(11,5,7,.78)"; g.fillRect(x - 5, y + hh - 19, ww + 22, 22); g.restore(); g.lineWidth = on ? 4 : 2; g.strokeStyle = on ? "#fff" : "#5b3b44"; slab(g, x - 1, y - up, ww, hh + up, 9); g.stroke(); text(g, r.name, x + ww / 2 - 1, y + hh - 4, 14, "#fff", { al: "center" }); by.forEach((n, j) => { const xx = x + 7 + j * 21; star(g, xx + 8, y - up + 4, 14, 9, INK); star(g, xx + 8, y - up + 4, 11.5, 9, hue[n]); text(g, `${n + 1}`, xx + 8, y - up + 9, 14, INK, { al: "center" }); }); g.restore(); });
    // 決定
    const by = H - 68, p = mine ? 0 : Math.sin(t * 5) * 1.5; slab(g, 20, by + 5, W - 42, 52, 12, "#fff"); slab(g, 14 - p, by - p * 0.5, W - 42 + p * 2, 52 + p, 12, mine ? "#33222a" : RED); const wait = names.filter((_, n) => n !== me && !picks[n]).length; text(g, mine ? (wait ? `あと${wait}人。選び直せる` : "はじまる") : "決定", W / 2, by + (mine ? 34 : 38), mine ? 21 : 32, "#fff", { al: "center", rim: INK, w: 0.22 });
    // 上の帯
    g.fillStyle = INK; g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0); g.lineTo(W, top - 22); g.lineTo(0, top + 6); g.fill(); text(g, "リーダーを選べ", 14, 34, 27, "#fff"); text(g, "LEADER SELECT", 206, 33, 11, RED); star(g, W - 38, 34, 35, 11, left <= 5 ? RED : "#fff", t * 0.3, 0.8); text(g, `${left}`, W - 38, 47, 34, left <= 5 ? "#fff" : INK, { al: "center" });
    seats(names.length).forEach((n) => { const cw = 68, x = 12 + n * (cw + 4), ok = n === me ? this.sent : picks[n]; slab(g, x, 43, cw, 20, 5, ok ? hue[n] : "#3a262e"); text(g, names[n], x + cw / 2 + 2, 58, 13, ok ? INK : "#fff", { al: "center", max: cw - 10 }); });
    // 決めた瞬間の印
    if (mine && this.stamp < 0.9) { const a = this.stamp, z = 1 + 2.2 * (1 - ease(a / 0.13)); if (a < 0.1) { g.fillStyle = `rgba(255,255,255,${0.8 - a * 8})`; g.fillRect(0, 0, W, H); } g.save(); g.globalAlpha = clamp((0.9 - a) * 5); g.translate(W * 0.5, bot * 0.52); g.rotate(-0.14); g.scale(z, z); g.drawImage(stroke(RED, 5), -230, -62, 460, 124); text(g, "出陣", 0, 27, 78, "#fff", { al: "center", rim: INK, w: 0.2 }); g.restore(); }
    g.restore();
  }
  wrap(g, s, max) { g.font = "16px Fude,sans-serif"; this.rw = g.measureText(this.roster[this.cur].role).width; g.font = "700 14px Goth,sans-serif"; const out = [""]; let lim = max - this.rw - 24; for (const c of s) { if (c === "\n") { out.push(""); lim = max; continue; } if (g.measureText(out.at(-1) + c).width > lim && !"。、".includes(c)) { out.push(""); lim = max; } out[out.length - 1] += c; } return out; }
}

// ---- にらみ合い ----
// L: [{id,name,col(席の色),lead(リーダーの情報),sub}] 先頭が自分
// 吹き出しのひとこと。x, y はしっぽの先
export function speech(g, x, y, s, t, T = 1.5, px = 19) { if (t > T) return; const e = pop(t / 0.16), o = t > T - 0.15 ? (T - t) / 0.15 : 1; g.save(); g.globalAlpha = o; g.translate(x, y); g.scale(e, e); g.rotate(-0.05); const w = text(g, s, -9999, 0, px, INK), h = px * 1.75; g.fillStyle = INK; for (const d of [3, 0]) { g.fillStyle = d ? INK : "#fff"; g.beginPath(); g.moveTo(-w / 2 - 12 - d, -h - 12 - d); g.lineTo(w / 2 + 14 + d, -h - 16 - d); g.lineTo(w / 2 + 10 + d, -13 + d); g.lineTo(9 + d, -12 + d); g.lineTo(0, d * 1.6); g.lineTo(-7 - d, -11 + d); g.lineTo(-w / 2 - 8 - d, -9 + d); g.closePath(); g.fill(); } text(g, s, 0, -12 - h * 0.27, px, INK, { al: "center" }); g.restore(); }
// 金の判。王手などの印を、たたきつける
export function seal(g, x, y, s, t = 9) { if (t < 0) return; const e = 1 + 2 * (1 - ease(t / 0.12)); g.save(); g.translate(x, y); g.rotate(0.14); g.scale(e, e); const w = text(g, s, -9999, 0, 22, INK); slab(g, -w / 2 - 13, -19, w + 24, 36, 7, INK); slab(g, -w / 2 - 10, -16, w + 18, 30, 6, GOLD); text(g, s, -1, 7, 22, INK, { al: "center" }); g.restore(); }
export class Versus {
  constructor(L) { this.L = L; this.f = L.map((q) => new Fighter(q.id)); this.t = 0; this.hit = false; }
  draw(g, w, h, dt, { left = 9, title = "" } = {}) {
    const t = (this.t += dt), L = this.L, n = L.length; g.save(); const [W, H] = frame(g, w, h), k = ease(t / 0.28), z = t > 0.3 ? Math.max(0, 1 - (t - 0.3) * 4) : 0; if (t > 0.3 && !this.hit) { this.hit = true; snd.sfx("vs"); navigator.vibrate?.(40); this.f.forEach((f) => f.act(n === 2 ? "ult" : "cast")); } if (z) g.translate((Math.random() - 0.5) * 14 * z, (Math.random() - 0.5) * 14 * z);
    g.fillStyle = INK; g.fillRect(-20, -20, W + 40, H + 40);
    if (n === 2) {
      const a = H * 0.6, b = H * 0.4, foe = () => { g.beginPath(); g.moveTo(-20, -20); g.lineTo(W + 20, -20); g.lineTo(W + 20, b - 6); g.lineTo(-20, a - 6); g.closePath(); }, own = () => { g.beginPath(); g.moveTo(-20, a + 6); g.lineTo(W + 20, b + 6); g.lineTo(W + 20, H + 20); g.lineTo(-20, H + 20); g.closePath(); };
      g.save(); g.translate((1 - k) * W, 0); g.save(); foe(); g.clip(); den(g, L[1].lead, -20, -20, W + 40, a + 20, t, 150); rush(g, W, H, t, "rgba(255,255,255,.4)", 10); this.f[1].draw(g, W * 0.69, H * 0.7, Math.min(1.3, H / 510), true, dt, { cap: 2.2 }); g.restore(); g.restore();
      g.save(); g.translate(-(1 - k) * W, 0); g.save(); own(); g.clip(); den(g, L[0].lead, -20, b, W + 40, H - b + 20, -t, 150); rush(g, W, H, t + 3, "rgba(255,255,255,.4)", 10); g.restore(); g.save(); g.beginPath(); g.rect(-20, 0, W + 40, H + 20); g.clip(); this.f[0].draw(g, W * 0.3, H * 1.13, Math.min(1.35, H / 490), false, dt, { cap: 2.2 }); g.restore(); g.restore();
      const plate = (q, x, y, al, d) => { g.save(); g.translate(x + d * (1 - k) * 300, y); g.rotate(-0.055); const s = al === "right" ? -1 : 1; g.fillStyle = INK; slab(g, al === "right" ? -216 : -16, -38, 232, 62, 12, INK); slab(g, al === "right" ? -216 : 208, -38, 8, 62, 12, q.col); text(g, q.name, s * 2, -7, 31, "#fff", { al, max: 196 }); text(g, [(q.dan ? `${q.dan}の` : "") + q.lead.name, q.sub].filter(Boolean).join("　"), s * 2, 15, 15, q.col, { al }); if (q.mark && t > 0.42) { g.translate(s * 178, -52); g.scale(1.6, 1.6); seal(g, 0, 0, q.mark, t - 0.42); } g.restore(); };
      plate(L[1], 14, 96, "left", 1); plate(L[0], W - 14, H - 62, "right", -1);
      if (t > 0.3) { const e = 1 + 1.8 * (1 - ease((t - 0.3) / 0.13)); g.save(); g.translate(W / 2, H / 2); g.scale(e, e); g.drawImage(blot(INK, 8), -170, -170, 340, 340); star(g, 0, 0, 78, 12, "#fff", 0.1, 0.72); star(g, 0, 0, 68, 12, RED, 0.1, 0.72); g.rotate(-0.12); text(g, "VS", -2, 27, 78, "#fff", { al: "center", rim: INK, w: 0.18 }); g.restore(); if (title && t > 0.42) { const o = ease((t - 0.42) / 0.12); g.save(); g.translate(W / 2 + (1 - o) * W, H / 2 + 96); g.rotate(TILT); slab(g, -W * 0.7, -27, W * 1.4, 50, 0, GOLD); text(g, title, 0, 11, 34, INK, { al: "center", max: W * 0.9 }); g.restore(); } }
    } else {
      const sk = 44, cw = W / n; L.forEach((q, i) => { const d = (i % 2 ? 1 : -1) * (1 - ease((t - i * 0.05) / 0.25)) * H, a = i ? i * cw + 2 : -60, b = i < n - 1 ? (i + 1) * cw - 2 : W + 60, at = (y) => (i + 0.5) * cw + sk * (0.5 - y / H), z = n === 3 ? 1.3 : 1.12; g.save(); g.translate(0, d); g.beginPath(); g.moveTo(a + sk / 2, 0); g.lineTo(b + sk / 2, 0); g.lineTo(b - sk / 2, H); g.lineTo(a - sk / 2, H); g.closePath(); g.clip(); den(g, q.lead, a - 30, 0, b - a + 60, H, i % 2 ? t : -t, 120); rush(g, W, H, t + i, "rgba(255,255,255,.35)", 9, -1.3); this.f[i].draw(g, at(H * 0.45) - (i >= n / 2 ? -6 : 6) * z, H * 0.46 + 250 * z, z, i >= n / 2, dt, { cap: 1.5 }); const Y = H * 0.75; g.fillStyle = INK; g.fillRect(a - 30, Y, b - a + 60, 60); g.fillStyle = q.col; g.fillRect(a - 30, Y - 7, b - a + 60, 7); const c = at(Y + 20); text(g, q.name, c, Y + 29, 23, "#fff", { al: "center", max: cw - 12 }); text(g, (q.dan ? `${q.dan}の` : "") + q.lead.name, c, Y + 49, 14, q.col, { al: "center", max: cw - 8 }); if (q.me || q.pal) { slab(g, c - 24, Y - 34, 44, 21, 5, q.me ? "#fff" : q.col); text(g, q.me ? "自分" : "味方", c, Y - 18, 14, INK, { al: "center" }); } g.restore(); });
      if (t > 0.3) { const e = 1 + 1.8 * (1 - ease((t - 0.3) / 0.13)); g.save(); g.translate(W / 2, H * 0.17); g.rotate(TILT); g.scale(e, e); g.drawImage(stroke(INK, 4), -240, -72, 480, 144); text(g, title || `${n}人 入り乱れ`, 0, 20, title ? 70 : 50, "#fff", { al: "center", max: 340, rim: RED, w: 0.12 }); g.restore(); if (title) { g.save(); g.translate(W / 2, H * 0.52); g.scale(e, e); star(g, 0, 0, 52, 12, "#fff", 0.1, 0.72); star(g, 0, 0, 44, 12, RED, 0.1, 0.72); g.rotate(-0.12); text(g, "VS", -1, 17, 48, "#fff", { al: "center", rim: INK, w: 0.18 }); g.restore(); } }
    }
    if (left < 0.22) { const e = 1 - left / 0.22; g.fillStyle = "#fff"; g.beginPath(); g.moveTo(-20, -20); g.lineTo(-20 + (W + 260) * e, -20); g.lineTo(-240 + (W + 260) * e, H + 20); g.lineTo(-20, H + 20); g.fill(); } g.restore();
  }
}

// ---- 勝者 ----
export class Champion {
  // pal: 組で勝った時の、もう1人の姿
  constructor(q) { this.q = q; this.f = new Fighter(q.id); this.t = 0; this.f.act("ult"); if (q.pal) { this.pal = new Fighter(q.pal); this.pal.act("cast"); } }
  draw(g, w, h, dt) {
    const t = (this.t += dt), q = this.q; g.save(); const [W, H] = frame(g, w, h), k = ease(t / 0.3); if (t > 1 && this.f.a !== "win") this.f.act("win"); den(g, q.lead, 0, 0, W, H, t, 170); g.save(); g.translate(W * 0.5, H * 0.17); g.drawImage(blot("#fff", 6), -260, -240, 540, 540); g.restore(); rush(g, W, H, t * 0.7, "rgba(255,255,255,.4)", 12); const z = Math.min(1.12, H / 640); if (this.pal) { if (t > 1.15 && this.pal.a !== "win") this.pal.act("win"); this.pal.draw(g, W * 0.21 - (1 - ease((t - 0.12) / 0.3)) * 300, H * 0.58, z * 0.84, false, dt, { cap: 2.2 }); } this.f.draw(g, W * (this.pal ? 0.71 : 0.6) + (1 - k) * 300, H * 0.6 + 20, z * (this.pal ? 0.9 : 1), true, dt, { cap: 2.4 });
    g.save(); g.translate(-(1 - k) * 200, 0); g.save(); g.translate(14, 62); g.rotate(TILT); text(g, "WINNER", 0, 0, 50, GOLD, { rim: INK, w: 0.26 }); g.restore(); g.save(); g.translate(16, 104); g.rotate(TILT); const nw = Math.min(190, text(g, q.name, -999, 0, 34, INK)); slab(g, -30, -30, nw + 46, 42, 8, INK); text(g, q.name, 0, 1, 34, "#fff", { max: 190 }); g.restore(); g.restore(); if (t < 0.12) { g.fillStyle = `rgba(255,255,255,${1 - t * 8})`; g.fillRect(0, 0, W, H); } g.restore();
  }
}

// 結果の画像に出す、大きなリーダー
export function poster(g, x, y, w, id, pal) { const tmp = document.createElement("canvas").getContext("2d"), one = (id, X, z, flip) => { const F = new Fighter(id); F.act("win"); for (let i = 0; i < 60; i++) F.draw(tmp, 0, 0, 0.1, false, 1 / 60); F.draw(g, X, y + 790, z, flip, 0.016); }; if (pal) { one(pal, x + w * 0.28, 1.75, false); one(id, x + w * 0.68, 1.95, true); } else one(id, x + w * 0.5, 2.05, false); }
// 画面いっぱいの一言。t: 出てからの秒、T: 出ている長さ
export function shout(g, W, H, t, T, big, { sub = "", col = "#fff", band = RED, y = 0.36, px = 120 } = {}) {
  if (t < 0 || t > T) return; const e = 1 + 2.4 * (1 - ease(t / 0.11)), out = ease((t - T + 0.14) / 0.14); g.save(); if (t < 0.08) { g.fillStyle = `rgba(255,255,255,${0.7 - t * 8})`; g.fillRect(0, 0, W, H); } g.translate(W / 2 + out * W * 1.2, H * y); g.rotate(TILT); g.save(); const u = ease(t / 0.14); g.drawImage(stroke(band, 5), 0, 0, 900, 220, -W * 0.68, -px * 0.78, W * 1.36 * u, px * 1.55); g.restore(); g.scale(e, e); text(g, big, 0, px * 0.36, px, col, { al: "center", rim: INK, w: 0.16, max: W * 0.86 }); if (sub) { g.scale(1 / e, 1 / e); const w = text(g, sub, -9999, 0, 19, INK); slab(g, -w / 2 - 14, px * 0.52, w + 24, 30, 6, INK); text(g, sub, 0, px * 0.52 + 22, 19, "#fff", { al: "center" }); } g.restore();
}
// 奥義の割りこみ。斜めの帯に、顔と技の名前。side: 0は左に顔、1は右に顔。label は小さい字
export function cutin(g, W, H, { t: q, side, lead, name, label, T = 0.78 }, { y = H * 0.36, h = 118, px = 46, part = 3 } = {}) { // part: 1=帯だけ 2=名前だけ 3=両方
  const a = ease(q / 0.12), b = ease((q - T + 0.16) / 0.16), dir = side ? -1 : 1, z = h / 118; g.save(); g.translate(dir * (b - (1 - a)) * W * 1.1, 0); if (part & 1) { const band = new Path2D(`M-60 ${y + 26} L${W + 60} ${y - 26} L${W + 60} ${y + h - 26} L-60 ${y + h + 26}Z`); g.save(); g.clip(band); g.fillStyle = lead.col; g.fillRect(-60, y - 40, W + 120, h + 80); g.globalAlpha = 0.6; g.drawImage(halftone(INK, 13), -60, y - 40, W + 120, h + 80); g.globalAlpha = 1; rush(g, W, H, q * 3, "#fff", 20, -0.13 * dir); g.save(); g.translate(side ? W - 92 : 92, y + h / 2 + 4); g.scale(side ? -z : z, z); g.drawImage(face(lead.id, 190, 150, 1.05), -95 + q * 14, -75, 190, 150); g.restore(); g.restore();
  g.lineWidth = 6; g.strokeStyle = "#fff"; g.stroke(band); } if (part & 2) { g.save(); g.translate(side ? 18 : W - 18, y + h / 2 + 14); g.rotate(-0.13); const al = side ? "left" : "right"; text(g, label, 0, -38 * z, 20 * z, INK, { al, rim: "#fff", w: 0.3 }); text(g, name, 0, 14 * z, px, "#fff", { al, rim: INK, w: 0.22, max: W * 0.56 }); g.restore(); } g.restore();
}
export { pop };
