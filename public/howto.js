// 遊び方。文字は最小限にして、3つの場面を動く絵で見せる
import { SOUL, spirit, flame } from "./art.js";
import { face, back, cup } from "./doku.js";
import { crown } from "./tama-art.js";
import { Demo as Flick } from "./hajiki.js";
import { Demo as Trap } from "./wana.js";
import { fresh } from "./nie-core.js";
import { plate, scale } from "./nie-art.js";
import { sname } from "./nie.js";
const [A, B, Z] = SOUL, INK = "#1b1f27", ease = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, lerp = (a, b, k) => a + (b - a) * ease(k);
// 横12 × 縦8 の場面を描く
const floor = (g) => { g.fillStyle = INK; g.fillRect(0, 0, 12, 8); g.fillStyle = "#222732"; for (let y = -4; y < 12; y++) for (let x = (y & 1) - 4; x < 16; x += 2) g.fillRect(x, y, 1, 1); };
const finger = (g, x, y, dx, dy) => { g.fillStyle = "rgba(230,223,208,.16)"; g.beginPath(); g.arc(x, y, 1.45, 0, 7); g.fill(); g.strokeStyle = "rgba(230,223,208,.5)"; g.lineWidth = 0.1; g.stroke(); g.fillStyle = "#e6dfd0"; g.beginPath(); g.arc(x + dx, y + dy, 0.72, 0, 7); g.fill(); };
const button = (g, x, y, s, on, col) => { g.fillStyle = on ? "#fff" : col; g.beginPath(); g.arc(x, y, on ? 1.2 : 1.35, 0, 7); g.fill(); g.fillStyle = "#07080a"; g.font = "0.95px Zen,serif"; g.textAlign = "center"; g.fillText(s, x, y + 0.33); };
const land = (g, c, k, x, y, w, h) => { g.globalAlpha = k; g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, 0.3); g.fill(); g.globalAlpha = 1; };
const shot = (g, x, y, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, 0.36, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(x, y, 0.2, 0, 7); g.fill(); };
const loop = (path, t) => { let d = t; for (let i = 1; i < path.length; i++) { const [a, b] = [path[i - 1], path[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d <= l) return [a[0] + ((b[0] - a[0]) * d) / l, a[1] + ((b[1] - a[1]) * d) / l, i]; d -= l; } return [...path.at(-1), path.length]; };
const trail = (g, path, p, c) => { g.strokeStyle = c; g.globalAlpha = 0.6; g.lineWidth = 0.6; g.lineJoin = g.lineCap = "round"; g.beginPath(); path.slice(0, p[2]).forEach((q) => g.lineTo(...q)); g.lineTo(p[0], p[1]); g.stroke(); g.globalAlpha = 1; };
const RING = [[3, 6], [3, 2], [9.5, 2], [9.5, 6], [4, 6]];

// 奈落はじきは、力の見本と同じ本物の動きで見せる
function flick(scene, o) {
  let d; return (g, t, dt) => { if (!d) { d = new Flick(o.c, null, SOUL[0]); d.add = scene; d.reset(); } const f = d.f; if (o.crack && d.st < 2) { for (let y = 0; y < 5; y++) for (let x = 0; x < 7; x++) if (!x || !y || y > 3 || x > 5) f.cr[y * 8 + x] = 1; d.crack(); } for (let n = Math.min(4, Math.round(dt * 90)); n > 0; n--) d.step(1 / 90);
    const m = g.getTransform(), w = g.canvas.width, h = g.canvas.height; g.setTransform(1, 0, 0, 1, 0, 0); d.show(g, w, h, t, dt); if (o.pull && d.st === 0) { const k = Math.min(1, d.T / 0.45), u = w / 8.2; g.fillStyle = "#e6dfd0"; g.globalAlpha = 0.9; g.beginPath(); g.arc(w * 0.34 - k * u * 1.1, h * 0.78, u * 0.5, 0, 7); g.fill(); g.globalAlpha = 1; } g.setTransform(m); };
}
const trap = (scene, c = {}, over) => { let d; return (g, t, dt) => { if (!d) { d = new Trap(c, null, SOUL[0]); d.add = scene; d.reset(); } for (let n = Math.min(4, Math.round(dt * 90)); n > 0; n--) d.step(1 / 90); const m = g.getTransform(), w = g.canvas.width, h = g.canvas.height; g.setTransform(1, 0, 0, 1, 0, 0); d.show(g, w, h, t, dt); g.setTransform(m); over?.(g, d); }; };
export const HOW = {
  tama: [
    ["指で動く。\n攻撃は勝手に出る", (g, t) => { floor(g); const a = t * 1.7, x = 3.4 + Math.cos(a) * 1.2, y = 2.6 + Math.sin(a) * 1.2, T = [10, 2.6 + Math.sin(t) * 1.2]; for (let n = 0; n < 2; n++) { const k = (t * 1.2 + n * 0.5) % 1; shot(g, x + (T[0] - x) * k, y + (T[1] - y) * k, A); } spirit(g, ...T, 2, Z, t, { dx: -1 }); spirit(g, x, y, 2, A, t, { dx: 1, run: 1 }); finger(g, 6, 6.1, -Math.sin(a) * 0.8, Math.cos(a) * 0.8); }],
    ["ボタンで必殺技。\nクラスごとに違う", (g, t) => { floor(g); const k = t % 2.6, odd = Math.floor(t / 2.6) % 2;
      if (odd) { const b = k > 1 && k < 1.5 ? (k - 1) / 0.5 : 0; for (let n = 0; n < 5; n++) { const q = n * 1.25 + 0.4, d = 5 - ((k * 2.4 + n) % 3.6); if (k < 1.15 && d > 1.2) shot(g, 6 + Math.cos(q) * d, 3 + Math.sin(q) * d * 0.7, Z); } if (b) { g.globalAlpha = 1 - b; g.fillStyle = "#ff9b3d"; g.beginPath(); g.arc(6, 3, 1 + b * 2.4, 0, 7); g.fill(); g.globalAlpha = 1; } spirit(g, 6, 3, 2, A, t); button(g, 6, 6.4, "爆風", k > 0.95 && k < 1.35, A); }
      else { const d = ease((k - 1) / 0.35), x = 2 + d * 6.1, hit = k > 1.3 && k < 1.9; for (let n = 0; n < 3; n++) { const X = 9.4 - ((k * 2.6 + n * 1.5) % 5.4); if (X > 2.4) shot(g, X, 3, Z); } for (const q of d > 0 && d < 1 ? [2.2, 1.1] : []) { g.globalAlpha = 0.3; spirit(g, x - q, 3, 2, A, t); g.globalAlpha = 1; } spirit(g, 9.7 + (hit ? 0.7 : 0), 3, 2, hit && Math.sin(t * 60) > 0 ? "#fff" : Z, t, { dx: -1 }); spirit(g, x, 3, 2, A, t, { dx: 1, run: 1 }); button(g, 6, 6.4, "突進", k > 0.95 && k < 1.35, A); } }],
    ["1戦ごとに力を1つ\n倒せなければ2つ", (g, t) => { floor(g); for (let i = 0; i < 3; i++) { const on = i === Math.floor(t * 1.1) % 3; g.fillStyle = on ? "#e6dfd0" : "#3a404c"; g.beginPath(); g.roundRect(1 + i * 3.5, on ? 1.5 : 1.9, 3, 4.4, 0.35); g.fill(); g.fillStyle = INK; g.beginPath(); g.roundRect(1.3 + i * 3.5, on ? 1.8 : 2.2, 2.4, 3.8, 0.25); g.fill(); for (let q = 0; q <= i + 1; q++) { const a = i === 1 ? q * 2.1 + t * 3 : (q - (i + 1) / 2) * 0.55; shot(g, 2.5 + i * 3.5 + Math.cos(a) * 0.72, (on ? 3.7 : 4.1) + Math.sin(a) * 0.72, A); } } }],
    ["倒すと1点\n冠なら2点\n先に{n}点で勝ち", (g, t) => { floor(g); const k = t % 3, hit = k > 1.1, f = Math.max(0, 1 - (k - 1.1) * 1.6); for (const [x, c, w] of [[3.2, B, 0], [8.8, Z, 1]]) { g.globalAlpha = hit ? f : 1; spirit(g, x, 4.4, 2.6, hit && Math.sin(t * 60) > 0 ? "#fff" : c, t); if (w) crown(g, x, 2.15, 1.7); g.globalAlpha = 1; if (hit) { g.fillStyle = w ? "#ffd75e" : "#e6dfd0"; g.font = "1.7px Zen,serif"; g.textAlign = "center"; g.fillText(w ? "2点" : "1点", x, 4.6 - Math.min(1, (k - 1.1) * 2) * 1.2); } } }],
  ],
  hajiki: [
    ["引っぱって、はなす。\n全員が一斉に飛ぶ", flick("haya", { c: {}, pull: 1 })],
    ["髑髏を割るほど\n大きく、重くなる", flick("futo", { c: { futo: 1 } })],
    ["床はふちから落ちる。\nひびの上は危ない", flick("ana", { c: {}, crack: 1 })],
    ["落とすと1点\n残っても1点\n先に{n}点で勝ち", flick("omo", { c: { haya: 1 } })],
  ],
  wana: [
    ["罠を1つ選んで\n道に置く", trap("put")],
    ["指で走る。\n穴と刃は、とぶ", trap("solo", {}, (g, d) => button(g, 9.4, 6, "とぶ", d.f.p[0].air > 0.35, A))],
    ["自分の罠で倒すと\n1点。冠なら2点", trap("foe")],
    ["1着は2点\n着けば1点\n先に{n}点で勝ち", (g, t) => { floor(g); const k = t % 2.8; const q = g.createLinearGradient(0, 0, 0, 3); q.addColorStop(0, "#ffd75e"); q.addColorStop(1, "rgba(255,215,94,0)"); g.fillStyle = q; g.fillRect(0, 0, 12, 3); g.fillStyle = "#fff3cf"; g.font = "1.3px Zen,serif"; g.textAlign = "center"; g.fillText("出口", 6, 1.5); for (const [x, c, v, s] of [[3.6, A, 3.4, "2点"], [8.4, Z, 2.4, "1点"]]) { const y = Math.max(1.6, 7.2 - k * v); if (y > 1.6) spirit(g, x, y, 2.2, c, t, { dy: -1, run: 1 }); else { g.fillStyle = c; g.font = "1.9px Zen,serif"; g.fillText(s, x, 4.2); } } }],
  ],
  kage: [
    ["指の向きに進み続ける", (g, t) => { floor(g); const a = t * 1.3, x = 6 + Math.cos(a) * 3.4, y = 2.9 + Math.sin(a) * 1.5; spirit(g, x, y, 1.9, A, t, { dx: -Math.sin(a), dy: Math.cos(a), run: 1 }); finger(g, 6, 6.2, -Math.sin(a) * 0.8, Math.cos(a) * 0.8); }],
    ["線でぐるっと囲むと、自分の土地になる", (g, t) => { floor(g); const k = t % 3.6, p = loop(RING, k * 7.5), end = k > 2.75; land(g, A, 0.75, 1, 4.9, 3, 2.4); if (end) land(g, A, Math.min(0.75, (k - 2.75) * 4), 2.7, 1.7, 7.1, 5.6); else trail(g, RING, p, A); spirit(g, p[0], p[1], 1.8, A, t, { run: 1 }); }],
    ["相手の線を踏むと倒せる。\n自分の線は踏ませない", (g, t) => { floor(g); const k = t % 3, L = [[1, 2.4], [10, 2.4]], p = loop(L, Math.min(k, 1.75) * 4.6), hit = k > 1.75; if (!hit) trail(g, L, p, Z); else for (let n = 0; n < 9; n++) { g.fillStyle = Z; g.beginPath(); g.arc(p[0] + Math.cos(n * 0.7) * (k - 1.75) * 3, p[1] + Math.sin(n * 0.7) * (k - 1.75) * 3, Math.max(0, 0.4 - (k - 1.75) * 0.4), 0, 7); g.fill(); } if (!hit) spirit(g, p[0], p[1], 1.8, Z, t, { dx: 1, run: 1 }); spirit(g, 4.5, lerp(7, 1.9, k / 1.75), 1.8, A, t, { dy: -1, run: 1 }); }],
  ],
  doku: [
    ["お題と同じ絵の札を伏せて出す", () => `<span class="ask"><i>お題</i>${face(0)}</span><b></b>${back}${back}`],
    ["ちがう札を混ぜてもいい。\nあやしければ「嘘だ」", () => `${face(0)}${face(2)}<q>嘘だ</q>`],
    ["負けたら杯を1つ飲む。\n6つのうち1つが毒", () => `${cup("")}${cup("")}${cup("dead")}${cup("")}${cup("")}${cup("")}`],
  ],
};
// いけにえは、本物の札の絵で見せる
const fuda = (g, id, x, y, w, o) => plate(g, { ...fresh(id), ...o }, x, y, w, sname), slotAt = (g, x, y, w, on) => { g.strokeStyle = on ? "#ffd75e" : "rgba(230,223,208,.22)"; g.lineWidth = on ? 0.14 : 0.07; g.fillStyle = on ? "rgba(255,215,94,.18)" : "rgba(230,223,208,.05)"; g.beginPath(); g.roundRect(x, y, w, w / 0.72, 0.3); g.fill(); g.stroke(); }, big = (g, s, x, y, px, col, al = "center") => { g.font = `${px}px Zen,serif`; g.textAlign = al; g.lineWidth = px * 0.18; g.lineJoin = "round"; g.strokeStyle = "#07080a"; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y); };
HOW.nie = [
  ["札をさわって場に出す。\n強い札は味方を捧げて出す", (g, t) => { floor(g); const k = t % 3.6, gone = k > 1.5, m = ease((k - 1.7) / 0.45); for (let n = 0; n < 4; n++) slotAt(g, 0.9 + n * 2.65, 0.6, 2.2, k > 0.8 && k < 1.9 && n === 1); if (!gone) { fuda(g, "nezumi", 2.4, 4.35, 2.2); if (k > 0.7) { g.fillStyle = "rgba(150,24,12,.62)"; g.beginPath(); g.roundRect(2.4, 4.35, 2.2, 3.06, 0.3); g.fill(); big(g, "贄", 3.5, 6.35, 1.3, "#fff"); } } else for (let n = 0; n < 12; n++) { const q = k - 1.5; if (q > 0.7) break; g.fillStyle = "#c8321e"; g.beginPath(); g.arc(3.65 + Math.cos(n * 2.4) * q * 4, 6 + Math.sin(n * 2.4) * q * 4, 0.2 * (1 - q / 0.7), 0, 7); g.fill(); } fuda(g, "ookami", 6.2 - 2.65 * m, (k > 0.5 ? 4 : 4.35) - (k > 0.5 ? 3.4 : 3.75) * m, 2.2); if (k < 1.6) finger(g, 7.4 - ease((k - 0.9) / 0.5) * 2.75, 6.7 - ease((k - 0.9) / 0.5) * 4.5, 0, 0); }],
  ["両方が決めたら、\n前の札となぐり合う。\n赤が攻、白が体", (g, t) => { floor(g); const k = t % 3, b = k > 0.8 && k < 1.3 ? Math.sin(((k - 0.8) / 0.5) * Math.PI) : 0, hit = k > 1.05, dead = k > 1.4; for (const y of [0.6, 4.25]) for (let n = 0; n < 4; n++) slotAt(g, 0.9 + n * 2.65, y, 2.2); if (!dead) { g.globalAlpha = hit ? 1 - (k - 1.05) / 0.35 : 1; fuda(g, "inu", 3.55, 0.6 + b * 0.7, 2.2, { h: hit ? 0 : 1 }); g.globalAlpha = 1; } fuda(g, "ookami", 3.55, 4.25 - b * 0.9, 2.2, { h: hit ? 1 : 3 }); if (hit && k < 2.1) { big(g, "-3", 7.2, 2.4 - (k - 1.05) * 0.8, 1.3, "#ff8a70"); big(g, "-2", 7.2, 6.6 - (k - 1.05) * 0.8, 1.3, "#ff8a70"); } }],
  ["前が空けば秤が傾く。\n傾けきれば勝ち", (g, t) => { floor(g); const k = t % 3, b = k > 0.7 && k < 1.2 ? Math.sin(((k - 0.7) / 0.5) * Math.PI) : 0, hit = ease((k - 0.95) / 0.5); slotAt(g, 0.9, 0.6, 2.2); slotAt(g, 0.9, 4.25, 2.2); fuda(g, "ookami", 0.9, 4.25 - b * 2.2, 2.2); g.save(); g.translate(7.5, 1.7); g.scale(0.045, 0.045); scale(g, 0, 0, 150, 90, hit * 0.75, 0, k > 0.95 ? 3 : 0, [Z, A]); g.restore(); g.font = "0.8px Mincho,serif"; big(g, "相手 あと", 8.7, 7, 0.75, "#a39d90", "right"); big(g, k > 0.95 ? "4" : "7", 9.7, 7.15, 1.7, k > 0.95 && k < 1.6 ? "#fff" : Z); }],
  ["決闘のたびに\n札を育てる。\n先に{n}勝で勝ち", (g, t) => { floor(g); const k = t % 3.2, m = ease((k - 0.7) / 0.7), done = k > 1.4; g.globalAlpha = 1 - m * 0.8; fuda(g, "fukurou", 0.9, 1.5, 3.6, done ? { s: ["miha"] } : {}); g.globalAlpha = 1; fuda(g, "kuma", 7.4, 1.5, 3.6, done ? { s: ["tobu"], m: 1 } : {}); if (!done) { const x = 1.9 + m * 6.4, y = 4.7 - Math.sin(m * Math.PI) * 2.4; g.fillStyle = "#ffd75e"; g.beginPath(); g.roundRect(x - 0.9, y - 0.5, 1.8, 0.95, 0.25); g.fill(); g.font = "0.72px Zen,serif"; g.textAlign = "center"; g.fillStyle = "#07080a"; g.fillText("飛ぶ", x, y + 0.24); } else if (k < 2) { g.strokeStyle = "#ffd75e"; g.lineWidth = 0.2; g.globalAlpha = 1 - (k - 1.4) / 0.6; g.beginPath(); g.roundRect(7.4 - (k - 1.4), 1.5 - (k - 1.4), 3.6 + (k - 1.4) * 2, 5 + (k - 1.4) * 2, 0.5); g.stroke(); g.globalAlpha = 1; } big(g, "→", 5.95, 4.6, 1.3, "#e6dfd0"); }],
];
let raf = 0;
export function open(id, box, goal) {
  close(); const list = box.querySelector("ol"), draws = [];
  list.replaceChildren(...HOW[id].map(([s, d]) => { const li = document.createElement("li"), p = Object.assign(document.createElement("p"), { textContent: s.replace("{n}", goal) }); if (id === "doku") { const f = Object.assign(document.createElement("div"), { className: "still", innerHTML: d() }); li.append(f, p); } else { const c = document.createElement("canvas"); li.append(c, p); draws.push([c, d]); } return li; }));
  let was = 0; const t0 = performance.now(), run = (now) => { raf = requestAnimationFrame(run); const k = Math.min(2, devicePixelRatio || 1), dt = Math.min(0.05, was ? (now - was) / 1000 : 0); was = now; for (const [c, d] of draws) { const w = Math.round(c.clientWidth * k), h = Math.round(c.clientHeight * k); if (!w) continue; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const g = c.getContext("2d"), s = Math.min(w / 11.2, h / 7.4); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = INK; g.fillRect(0, 0, w, h); g.setTransform(s, 0, 0, s, (w - 12 * s) / 2, (h - 8 * s) / 2); d(g, (now - t0) / 1000, dt); } };
  if (draws.length) raf = requestAnimationFrame(run); box.hidden = false;
}
export function close() { cancelAnimationFrame(raf); raf = 0; }
