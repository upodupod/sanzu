// 魂撃ちの上の帯。顔、点、名前、命、奥義のたまり
// L: [{name,id,col,sc,hp(0〜1),ou(0〜1),on,king,me}] clock: 残り。hot: 急ぎ
import { crown } from "./tama-art.js";
import { face } from "./leaders.js";
import { INK, RED, GOLD, text, slab } from "./punk.js";
const H = 58, CW = 58, DIM = "#8d7a80";
const spike = (g, x, y, r, n, k, a) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const q = a + (i * Math.PI) / n, d = i % 2 ? r * k : r * (0.86 + ((i * 37) % 7) / 24); g.lineTo(x + Math.cos(q) * d, y + Math.sin(q) * d); } g.closePath(); };
const blink = (t) => Math.sin(t * 12) > 0;
const timer = (g, cx, clock, hot, time) => { const on = blink(time), s = `${clock}`, long = s.length > 2; g.fillStyle = hot && !on ? RED : "#fff"; spike(g, cx, 31, 33, 12, 0.82, 0.1); g.fill(); text(g, s, cx, long ? 39 : 43, long ? 20 : 31, hot && !on ? "#fff" : INK, { al: "center" }); };
// 顔の板。背が低くても額からあごまで入れる
const bust = (g, p, x, y, w, h, k) => { g.fillStyle = p.on ? p.col : "#4a3a40"; g.fillRect(x, y, w, h); if (!p.id) return; const q = Math.max(w, h) + 4; g.globalAlpha = p.on ? 1 : 0.4; g.drawImage(face(p.id, q, q, k), x + w / 2 - q / 2, y + h / 2 - q / 2, q, q); g.globalAlpha = 1; };
// 帯に出る顔の大きさ。先に作っておく時に使う。W: 帯の幅、n: 人数
export const bustOf = (W, n, team) => { const t = (W - CW) / (team ? 2 : n), w = team ? (t - Math.min(46, t * 0.28)) / 2 + 6 : Math.min(40, (t - 4) * 0.52), q = Math.max(w, 33) + 4; return !team && n === 2 ? [58, 58, 0.96] : [q, q, 0.9]; };
// 命と奥義の棒。flip: 右から左へ減る
const bars = (g, p, x, w, y, time, flip) => {
  const put = (y, h, v, c, b, sl) => { slab(g, x, y, w, h, sl, b); const q = w * Math.min(1, v); if (q > 0) slab(g, flip ? x + w - q : x, y, q, h, sl, c); };
  put(y, 6.5, p.on ? p.hp : 0, p.hp < 0.25 ? RED : p.col, "#5a2632", 2); if (p.ou !== undefined) put(y + 8, 3, p.ou, p.ou < 1 ? "#c98a00" : blink(time) ? "#fff" : GOLD, "#33222a", 1);
};
const ready = (g, x, y, time, k = 1) => { for (const [r, c] of [[12.5, INK], [10.5, GOLD]]) { g.fillStyle = c; spike(g, x, y, r * k, 10, 0.72, time); g.fill(); } text(g, "奥", x, y + 4.6 * k, 12.5 * k, INK, { al: "center" }); };
const out = (g, x, y, x1, y1, col = RED) => { g.lineCap = "round"; for (const [w, c] of [[8, INK], [4.5, col]]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(x, y); g.lineTo(x1, y1); g.stroke(); } g.lineCap = "butt"; };
const tile = (g, p, x, w, fn) => { g.save(); slab(g, x, 3, w, H - 14, 6, p.king ? "#6b4c00" : p.me ? "#55404a" : "#26161b"); g.clip(); fn(); g.restore(); };
export function hud(g, W, L, goal, clock, hot, time) {
  const n = L.length, tw = n === 2 ? (W - CW) / 2 : (W - CW) / n; g.fillStyle = INK; g.fillRect(0, 0, W, H);
  if (n === 2) L.forEach((p, i) => {
    const R = i === 1, x = R ? W / 2 + CW / 2 : 0, w = tw - 4, fw = 52, s = R ? -1 : 1, al = R ? "right" : "left", a = R ? x + w - fw - 4 : x + fw + 7, room = w - fw - 14; tile(g, p, x + 2, w - 2, () => bust(g, p, R ? x + w - fw : x, 0, fw + 2, H - 10, 0.96));
    text(g, p.name, a, 18, 15, p.on ? "#fff" : DIM, { al, max: room });
    if (goal <= 7) { const d = Math.min(16, room / goal), z = Math.min(5, d * 0.35); for (let k = 0; k < goal; k++) { g.save(); g.translate(a + s * (6 + k * d), 31); g.rotate(0.785); g.fillStyle = k < p.sc ? GOLD : "#5b444c"; g.fillRect(-z, -z, z * 2, z * 2); g.restore(); } } else { const q = text(g, `${p.sc}`, a, 39, 23, GOLD, { al }); text(g, `/${goal}`, a + s * (q + 1), 39, 12, "#c9b9bd", { al }); }
    bars(g, p, R ? x + 6 : x + fw + 4, w - fw - 10, 41, time, R); if (p.ou >= 1 && p.on) ready(g, R ? x + w - 9 : x + 13, 14, time); if (!p.on) out(g, x + 10, H - 16, x + w - 8, 10); if (p.king) crown(g, R ? x + w - 28 : x + 30, 9, 19); if (p.me) { g.fillStyle = "#fff"; g.fillRect(x + 4, H - 4, w - 8, 3); }
  });
  else L.forEach((p, i) => {
    const x = i * tw, w = tw - 4, fw = Math.min(40, w * 0.52), v = p.on ? GOLD : "#a08a40"; tile(g, p, x + 2, w - 2, () => bust(g, p, x, 0, fw, 33, 0.9));
    slab(g, x + 1, 33, w - 3, 12, 1.5, "rgba(11,5,7,.78)"); text(g, p.name, x + w / 2, 42.6, 11, p.on ? "#fff" : DIM, { al: "center", max: w - 8 });
    const c = x + fw + (w - fw) / 2 + 1; text(g, `${p.sc}`, c - 4, 29, p.sc > 9 ? 21 : 27, v, { al: "center", rim: INK, w: 0.2 }); text(g, `/${goal}`, c + (p.sc > 9 ? 8 : 5), 30, 9.5, "#c9b9bd");
    bars(g, p, x + 2, w - 5, 45.5, time); if (p.ou >= 1 && p.on) ready(g, x + 5, 9, time, 0.8); if (!p.on) out(g, x + 9, H - 18, x + w - 8, 10); if (p.king) crown(g, x + fw / 2 + 4, 8, 18); if (p.me) { g.fillStyle = "#fff"; g.fillRect(x + 1, H - 1.5, w - 3, 1.5); g.fillRect(x + 8, 1, w - 7, 2); }
  });
  timer(g, n === 2 ? W / 2 : W - CW / 2, clock, hot, time); return H;
}
// 2対2。左が自分の組、右が相手の組。まん中寄りに組の点
export function hud2(g, W, L, sums, goal, clock, hot, time) {
  const tw = (W - CW) / 2, sw = Math.min(46, tw * 0.28), fw = (tw - sw) / 2; g.fillStyle = INK; g.fillRect(0, 0, W, H);
  L.forEach((p, i) => {
    const R = i > 1, x = R ? W / 2 + CW / 2 + sw + (i - 2) * fw : i * fw, w = fw - 2; tile(g, p, x + 1, w - 2, () => bust(g, p, x - 2, 0, fw + 6, 33, 0.9));
    slab(g, x + 1, 32, w - 3, 13, 1.5, p.me ? "#fff" : "rgba(11,5,7,.82)"); text(g, p.name, x + w / 2 - 1, 42.4, 11.5, p.me ? INK : p.on ? "#fff" : DIM, { al: "center", max: w - 9 }); bars(g, p, x + 2, w - 6, 45.5, time); if (p.ou >= 1 && p.on) ready(g, x + 5, 9, time, 0.8);
    if (!p.on) out(g, x + 8, 38, x + w - 9, 9, p.re >= 0 && !R && Math.sin(time * 9) > 0 ? "#fff" : RED); if (p.king) crown(g, x + w - 15, 9, 18); if (p.me) { g.fillStyle = "#fff"; g.fillRect(x + 8, 1, w - 10, 2); }
  });
  sums.forEach((n, i) => { const x = i ? W / 2 + CW / 2 + sw / 2 - 1 : W / 2 - CW / 2 - sw / 2 - 1; text(g, `${n}`, x, 36, n > 9 ? 29 : 34, L[i * 2].col, { al: "center", max: sw }); text(g, `/${goal}`, x, 51, 13, "#c9b9bd", { al: "center" }); });
  timer(g, W / 2, clock, hot, time);
}
