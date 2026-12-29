// 魂撃ちの、力を選ぶ画面。動く見本つきの札を3枚並べ、下に自分のリーダーと、いまの力を出す
import { CARDS, COMBO, EVO, combos, evos } from "./tama-core.js";
import { Fighter, face } from "./leaders.js";
import { den, rush } from "./arena.js";
import { INK, RED, GOLD, text, slab, star, ease, pop, frame, stroke, blot } from "./punk.js";
const GOTH = "Goth,sans-serif", RAINBOW = ["#ff2e55", "#ff9a1f", "#ffe81f", "#3dff7a", "#28c8ff", "#a45bff", "#ff2e55"];
export const parts = (id) => (id[0] === "*" ? COMBO[id.slice(1)].need : [id]);
const add = (c, id) => { const o = { ...c }; for (const k of parts(id)) o[k] = Math.min(CARDS[k].max, (o[k] || 0) + 1); return o; };
// 言葉の切れ目で折り返し、行の長さをそろえる。助詞だけの短い言葉は、前の言葉につける
const seg = globalThis.Intl?.Segmenter ? new Intl.Segmenter("ja", { granularity: "word" }) : null, bits = new Map();
const words = (s) => { let b = bits.get(s); if (!b) { b = []; for (const q of s.split(/(子蜘蛛|はねて|全方向)/).flatMap((r) => (/^(子蜘蛛|はねて|全方向)$/.test(r) || !seg ? [r] : [...seg.segment(r)].map((v) => v.segment))).filter(Boolean)) { if (b.length && (/^[ぁ-ん。、!」…]{1,3}$/.test(q) && !/^(もう|まわ|ほか|すり|はね)/.test(q) || /[「0-9]$/.test(b.at(-1)))) b[b.length - 1] += q; else b.push(q); } bits.set(s, b); } return b; };
const fold = (g, s, max) => { const W = words(s), pack = (m) => { const L = [""]; for (const q of W) { if (L.at(-1) && g.measureText(L.at(-1) + q).width > m) L.push(q); else L[L.length - 1] += q; } return L; }; let best = pack(max); for (let m = max - 6; m > max * 0.4; m -= 6) { const L = pack(m); if (L.length > best.length) break; best = L; } return best; };
const lines = (g, s, max, px) => { for (const [n, low] of [[2, 20], [3, 15], [9, 14]]) for (let z = px; z >= low; z--) { g.font = `${z}px Fude,sans-serif`; const L = fold(g, s, max); if (L.length <= n && L.every((q) => g.measureText(q).width <= max)) return L; } return [s]; };
export class Grow {
  // lead: リーダーの情報、demo(id): 動く見本を作る、onpick(番号, 札, 進化の名前)、onredo(): 引き直し
  constructor(o) { Object.assign(this, o); this.boom = null; this.most = 0; this.f = new Fighter(this.lead.id); this.t = 0; this.key = ""; this.demos = {}; this.got = null; }
  show(m) { const k = JSON.stringify([m.offer, m.picks]); this.m = m; if (k === this.key) return false; this.key = k; this.in = 0; this.got = null; this.wait = 0; this.most = Math.max(this.most, m.picks); this.demos = Object.fromEntries(m.offer.map((id) => [id, this.demo(id)])); return true; }
  box(i, H) { const w = 119, h = Math.min(272, H * 0.46); return [10 + i * (w + 4.5), 92, w, h]; }
  redoBox(H) { const [, y, , h] = this.box(0, H); return [246, y + h + 13, 132, 34]; }
  touch(k, x, y) { if (k !== "down" || !this.S || !this.m.picks || this.got || this.wait > 0) return; x /= this.S; y = (y - this.top) / this.S; if (this.m.redo && this.in > 0.25) { const [a, b, w, h] = this.redoBox(this.H); if (x > a - 8 && x < a + w + 10 && y > b - 5 && y < b + h + 10) { this.wait = 1; return this.onredo(); } } const n = this.m.offer.findIndex((_, i) => { const [a, b, w, h] = this.box(i, this.H); return x > a - 2 && x < a + w + 3 && y > b - 6 && y < b + h + 8; }); if (n < 0 || this.in < 0.25) return; const id = this.m.offer[n], up = this.fresh(this.c, id)[0]; this.got = { n, t: 0 }; if (up) this.boom = { t: 0, s: EVO[up][0] }; this.f.act("ult"); this.onpick(n, id, up); }
  // この札で新しく決まる [進化, 合体技]
  fresh(c, id) { const o = add(c, id), a = evos(c), b = combos(c); return [evos(o).find((k) => !a.includes(k)), combos(o).find((k) => !b.includes(k))]; }
  // 色のついた短い札を、左から詰めて並べる。戻り値は使った高さ
  chips(g, L, x, y, max, px = 13) { let X = x, Y = y; const h = px + 9; for (const [s, bg, fg = "#fff"] of L) { g.font = `700 ${px}px ${GOTH}`; const w = g.measureText(s).width + 15; if (X + w > x + max && X > x) { X = x; Y += h + 4; } slab(g, X, Y, w, h, 4, bg); g.font = `700 ${px}px ${GOTH}`; g.textAlign = "left"; g.fillStyle = fg; g.fillText(s, X + 9, Y + px + 3.5); X += w + 3; } return Y + h - y; }
  build(c, dim) { const E = evos(c); return [...E.map((k) => [EVO[k][0], "#ff2e88"]), ...combos(c).filter((k) => !E.includes(k)).map((k) => [COMBO[k].name, GOLD, INK]), ...Object.keys(c).map((k) => [CARDS[k].name + (c[k] > 1 ? ` ×${c[k]}` : ""), dim || "#3f222b"])]; }
  // who: [{name,id,col,c,wait,me}] top: 上の表示の高さ
  draw(g, w, h, dt, { who, c, top, title }) {
    this.c = c; this.wait -= dt; this.t += dt; this.in += dt; if (this.got) this.got.t += dt; const t = this.t, m = this.m, gold = m.gold && m.offer[0]?.[0] === "*", q = gold ? { ...this.lead, col: "#c98a00", en: "GOLD" } : this.lead; g.save(); g.translate(0, top); g.beginPath(); g.rect(0, 0, w, h - top); g.clip(); const [W, H, S] = frame(g, w, h - top); Object.assign(this, { S, H, top });
    den(g, q, 0, 0, W, H, t, 170); g.fillStyle = "rgba(11,5,7,.62)"; g.fillRect(0, 0, W, H); rush(g, W, H, t * 0.35, "rgba(255,255,255,.2)", 9);
    // 下: 自分のリーダーと、いまの力
    const b = this.box(0, H), y0 = m.picks ? b[1] + b[3] + (m.redo ? 58 : 22) : H * 0.52, z = Math.min(1.12, (H - y0 + 50) / 270); g.globalAlpha = 0.95; g.drawImage(blot(INK, 6), -70, y0 - 30, 380, 380); g.globalAlpha = 1; g.save(); g.beginPath(); g.rect(0, y0 - 34, W, H); g.clip(); this.f.draw(g, 84, H + z * 74, z, false, dt, { cap: 2 }); g.restore();
    const mine = this.build(c); if (mine.length) { let px = 13, X = 188, hh; g.save(); g.globalAlpha = 0; while ((hh = this.chips(g, mine, X, y0 + 30, W - X - 12, px)) > H - y0 - 40) { if (px > 11) px -= 1; else if (X > 90) X -= 14; else if (px > 9) px -= 1; else break; } g.restore(); slab(g, X - 12, y0 - 4, W - X + 8, hh + 44, 8, "rgba(11,5,7,.86)"); this.chips(g, mine, X, y0 + 30, W - X - 12, px); text(g, `${this.lead.name}の力`, X + 2, y0 + 20, 22, GOLD, { rim: INK, w: 0.3 }); }
    // 上の帯
    const e = ease(this.in / 0.2); g.save(); g.translate(-(1 - e) * W, 0); g.drawImage(stroke(gold ? GOLD : RED, 5), -40, -2, W + 30, 82); g.save(); g.translate(16, 50); g.rotate(-0.045); const up = this.boom; if (up && (up.t += dt) > 1.15) this.boom = null; if (this.boom) { const z = 1 + 0.5 * (1 - ease(up.t / 0.16)), j = Math.floor(t * 14) % 6; g.scale(z, z); text(g, `進化 ${up.s}`, 0, 2, 40, up.t < 0.5 ? RAINBOW[j] : "#fff", { rim: INK, w: 0.24, max: W - 34 }); } else text(g, title, 0, 0, 34, "#fff", { rim: INK, w: 0.22, max: W - 34 }); g.restore(); g.restore();
    if (m.picks && m.redo) { const [a, y, w2, h2] = this.redoBox(H); g.save(); g.globalAlpha = e * (this.wait > 0 ? 0.5 : 1); slab(g, a + 2, y + 4, w2, h2, 7, INK); slab(g, a, y, w2, h2, 7, "#fff"); slab(g, a + 2, y + 2, w2 - 4, h2 - 4, 6, "#2a1218"); g.translate(a + 25, y + h2 / 2); g.lineWidth = 3; g.strokeStyle = GOLD; g.beginPath(); g.arc(0, 0, 7.5, -0.5, 4.6); g.stroke(); g.fillStyle = GOLD; g.beginPath(); g.moveTo(-3.5, -12.5); g.lineTo(5.5, -8); g.lineTo(-2, -2.5); g.fill(); text(g, "引き直し", 15, 6.5, 19, "#fff"); g.restore(); }
    if (m.picks) m.offer.forEach((id, i) => this.card(g, id, i, c, dt, H));
    else { // 待つあいだは、相手の力を見せる
      const L = who.filter((p) => !p.me), hh = Math.min(L.length > 1 ? 118 : 160, (y0 - 100) / L.length); L.forEach((p, i) => { const y = 90 + i * hh, k = ease((this.in - i * 0.07) / 0.2), x = 8 + (1 - k) * W; slab(g, x, y, W - 24, hh - 8, 10, "rgba(11,5,7,.86)"); g.save(); slab(g, x, y, 78, hh - 8, 10); g.clip(); g.fillStyle = p.col; g.fillRect(x - 2, y, 96, hh); const fs = Math.max(96, Math.round(hh)); g.drawImage(face(p.id, fs, fs, 0.95), x + 38 - fs / 2, y + (hh - 8) / 2 - fs / 2, fs, fs); g.restore(); text(g, p.name, x + 90, y + 20, 18, p.col, { max: 170 }); text(g, p.wait ? "えらんでいる" : "決めた", W - 24, y + 19, 14, p.wait ? "#c9b9bd" : "#7dff9a", { al: "right" }); const B = this.build(p.c, "#4b2a34"); g.save(); g.beginPath(); g.rect(x, y, W, hh - 9); g.clip(); if (B.length) this.chips(g, B, x + 88, y + 27, W - 128, L.length > 1 ? 11 : 13); else text(g, "まだ力は無い", x + 90, y + 44, 15, "#c9b9bd"); g.restore(); });
    }
    g.restore();
  }
  card(g, id, i, c, dt, H) {
    const [x, y, w, h] = this.box(i, H), k = pop((this.in - 0.06 - i * 0.07) / 0.24), got = this.got, on = got?.n === i, off = got && !on ? ease(got.t / 0.2) : 0; if (k <= 0) return; const t = this.t, whole = id[0] === "*", C = whole ? COMBO[id.slice(1)] : CARDS[id], [up, made] = this.fresh(c, id), shine = whole || made || up, own = whole || CARDS[id].cls;
    g.save(); g.globalAlpha = 1 - off; g.translate(x + w / 2, y + h / 2 + off * 60 + (1 - Math.min(1, k)) * 60); const s = k * (on ? 1 + 0.12 * Math.sin(Math.min(1, got.t / 0.22) * 3.14) : 1); g.scale(s, s); g.rotate([-0.022, 0.012, 0.026][i]); g.translate(-w / 2, -h / 2);
    let rim = own ? this.lead.col : "#fff"; if (shine && !up) rim = Math.sin(t * 6 + i) > 0.7 ? "#fff" : GOLD; if (up) { rim = g.createLinearGradient(0, 0, w, h); const v = (t * 0.5) % 1; for (let j = 0; j <= 12; j++) rim.addColorStop(j / 12, RAINBOW[Math.floor((((j / 12) * 2 + v) % 1) * 6.99)]); }
    slab(g, 1, 6, w, h, 9, INK); slab(g, -6, -3, w + 3, h + 6, 9, on ? "#fff" : rim); slab(g, -1, 1, w - 6, h - 2, 8, "#160a0e"); const dh = Math.min(92, h * 0.38);
    g.save(); slab(g, 1, 3, w - 9, dh, 5); g.clip(); g.translate(0, 3); this.demos[id].into(g, w, dh, performance.now() / 1000, dt); g.restore();
    // 名前の帯
    const by = dh + 3; slab(g, -1, by, w - 6, 21, 2, up ? (Math.sin(t * 9) > 0 ? "#fff" : "#ff9ac8") : shine ? GOLD : own ? this.lead.col : "#fff"); text(g, up ? "進化!" : whole ? "合体技" : made ? "合体!" : own ? "専用" : "共通", w / 2 - 3, by + 16, 15, INK, { al: "center" });
    const name = whole ? C.name : C.name, L = lines(g, name, w - 18, whole ? 29 : 24), px = +/^\d+/.exec(g.font.replace(/^.*?(\d+)px.*$/, "$1"))[0], lh = px * 1.12, room = h - by - 21 - 46, yy = by + 21 + (room - L.length * lh) / 2 + px * 0.86; L.forEach((l, n) => text(g, l, w / 2 - 4, yy + n * lh, px, shine ? GOLD : "#fff", { al: "center" }));
    // 下: 重ねた数、合体の進み
    const fy = h - 42; if (shine) { const s2 = up ? `「${EVO[up][0]}」${EVO[up][1]}` : whole ? C.text : `「${COMBO[made].name}」${COMBO[made].text}`; g.font = `700 11px ${GOTH}`; g.fillStyle = "#fff"; g.textAlign = "center"; const L = fold(g, s2, w - 16); L.forEach((q, j) => g.fillText(q, w / 2 - 4, fy + 8 + j * 13.5 - (L.length > 2 ? 8 : 0), w - 14)); }
    else { const max = C.max, n = (c[id] || 0) + 1; for (let j = 0; j < max; j++) { g.save(); g.translate(w / 2 - 4 + (j - (max - 1) / 2) * 15, fy + 4); g.rotate(0.785); g.fillStyle = INK; g.fillRect(-6, -6, 12, 12); g.fillStyle = j < n - 1 ? "#fff" : j === n - 1 ? (Math.sin(t * 7) > -0.2 ? GOLD : "#fff") : "#4a2f37"; g.fillRect(-4.5, -4.5, 9, 9); g.restore(); } }
    if (on) { const e = pop(got.t / 0.16); star(g, w / 2 - 4, h * 0.52, 36 * e, 12, INK); star(g, w / 2 - 4, h * 0.52, 31 * e, 12, "#4dff7a"); g.save(); g.translate(w / 2 - 4, h * 0.52); g.scale(e, e); text(g, "取", 0, 13, 36, INK, { al: "center" }); g.restore(); } g.restore();
  }
}
