// 遊び方。文字は最小限にして、3つの場面を動く絵で見せる
import { SOUL } from "./art.js";
import { crown } from "./tama-art.js";
import { Demo as Fight, grown as evolved } from "./tama-demo.js";
import { CLASS, EVO } from "./tama-core.js";
import { chibi, wisp } from "./chibi.js";
import { text } from "./punk.js";
const [A, B, Z] = SOUL, INK = "#272b43", ease = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, lerp = (a, b, k) => a + (b - a) * ease(k);
// 横12 × 縦8 の場面を描く
const floor = (g) => { g.fillStyle = INK; g.fillRect(0, 0, 12, 8); g.fillStyle = "#353a56"; for (let y = -4; y < 12; y++) for (let x = (y & 1) - 4; x < 16; x += 2) g.fillRect(x, y, 1, 1); };
const finger = (g, x, y, dx, dy) => { g.fillStyle = "rgba(255,255,255,.16)"; g.beginPath(); g.arc(x, y, 1.45, 0, 7); g.fill(); g.strokeStyle = "rgba(255,255,255,.5)"; g.lineWidth = 0.1; g.stroke(); g.fillStyle = "#ffffff"; g.beginPath(); g.arc(x + dx, y + dy, 0.72, 0, 7); g.fill(); };
const button = (g, x, y, s, on, col) => { g.fillStyle = on ? "#fff" : col; g.beginPath(); g.arc(x, y, on ? 1.2 : 1.35, 0, 7); g.fill(); g.fillStyle = "#0b0507"; g.font = "0.95px Fude,sans-serif"; g.textAlign = "center"; g.fillText(s, x, y + 0.33); };
const gem = (g, x, y, k, on) => { const d = (r, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r, y); g.lineTo(x, y + r); g.lineTo(x - r, y); g.fill(); }; k = Math.max(0, Math.min(1, k)); if (k >= 1) d(on ? 1.5 : 1.75, "#fff"); d(1.5, "#33222a"); g.save(); g.beginPath(); g.rect(x - 2, y + 1.5 - 3 * k, 4, 4); g.clip(); d(1.5, k < 1 ? "#c98a00" : on ? "#fff" : "#ffd21f"); g.restore(); g.fillStyle = k < 1 ? "#cbb" : "#0b0507"; g.font = "0.95px Fude,sans-serif"; g.textAlign = "center"; g.fillText("奥義", x, y + 0.33); };

// 本番と同じ本物の動き。L のリーダーを T 秒ごとに入れ替える
const an = [], mock = (L, over, T = 0) => { let d, n = 0; return (g, t, dt) => { if (!d || (T && d.T > T)) { d = new Fight(L[n++ % L.length], {}, null, SOUL[0], !!T); d.T = T ? 0.9 : 0; } d.into(g, 12, 8, t, dt); over(g, d); }; };
// 進化の見本。材料を重ねきった姿を、4秒ごとに入れ替える
const grown = (L) => { let d, n = 0; return (g, t, dt) => { if (!d || d.T > 4.2) d = evolved(...L[n++ % L.length], SOUL[0]); d.into(g, 12, 8, t, dt); g.save(); g.scale(0.05, 0.05); text(g, EVO[d.add]?.[0] || "", 228, 34, 26, "#ffd21f", { al: "right", rim: "#0b0507", w: 0.26 }); g.restore(); }; };
export const HOW = {
  tama: [
    ["指で動く。\n自動で攻撃", mock(["gun"], (g, d) => { const a = d.f.p[0].a; finger(g, 6, 6.1, 0, a === null ? 0 : Math.sin(a) * 0.85); })],
    ["ボタンで必殺技。\n戦って力をためて\n「奥義」を放つ", mock(["kama", "tanu", "ten", "kubi", "bomb", "moku", "gun", "nue", "rei", "kapa", "hebi", "kaji", "biwa"], (g, d) => { button(g, 8, 6.4, CLASS[d.cls].act, d.T > 1.62 && d.T < 2, A); gem(g, 4.4, 6.4, d.T / 3.7, d.T > 3.92 && d.T < 4.3); }, 6.3)],
    ["1戦ごとに強化\n重ねて「進化」\n攻撃ごと変わる", grown([["bomb", "umi"], ["tanu", "nyudo"], ["gun", "arashi"], ["kubi", "nanakubi"], ["kapa", "bakufu"], ["moku", "mandara"], ["rei", "hyakki"], ["ten", "tsumuji"], ["kama", "tatsu"]])],
    ["撃破で1点\n冠つきで2点\n先に{n}点で勝ち", (g, t, dt) => { floor(g); const k = t % 3, hit = k > 1.1; for (const [n, x, c, id] of [[0, 3.2, B, "kumo"], [1, 8.8, Z, "mukuro"]]) { if (!hit || k < 1.22) { g.save(); g.translate(x, 5.4); g.scale(1.9, 1.9); chibi(g, id, { x: 0, y: 0, f: n ? 2.6 : 0.5, col: c, flash: hit ? 1 : 0 }, (an[n] ||= {}), t, dt || 0.016); if (n) crown(g, 0, -2.25, 0.95); g.restore(); } else { g.fillStyle = c; for (let q = 0; q < 14; q++) { const d = (k - 1.2) * (3 + (q % 4)), a = q * 0.9, z = Math.max(0, 0.4 - (k - 1.2) * 0.35); g.beginPath(); g.moveTo(x + Math.cos(a) * d + z, 4.4 + Math.sin(a) * d); g.lineTo(x + Math.cos(a) * d, 4.4 + Math.sin(a) * d + z); g.lineTo(x + Math.cos(a) * d - z, 4.4 + Math.sin(a) * d - z * 0.4); g.fill(); } g.save(); g.scale(0.05, 0.05); text(g, n ? "2点" : "1点", x * 20, 104 - Math.min(1, (k - 1.1) * 2) * 24, 42, n ? "#ffd21f" : "#fff", { al: "center", rim: "#0b0507", w: 0.24 }); g.restore(); } } }],
  ],
};
let raf = 0;
export function open(id, box, goal) {
  close(); const list = box.querySelector("ol"), draws = [];
  list.replaceChildren(...HOW[id].map(([s, d]) => { const li = document.createElement("li"), p = Object.assign(document.createElement("p"), { textContent: s.replace("{n}", goal) }); { const c = document.createElement("canvas"); li.append(c, p); draws.push([c, d]); } return li; }));
  let was = 0; const t0 = performance.now(), run = (now) => { raf = requestAnimationFrame(run); const k = Math.min(2, devicePixelRatio || 1), dt = Math.min(0.05, was ? (now - was) / 1000 : 0); was = now; for (const [c, d] of draws) { const w = Math.round(c.clientWidth * k), h = Math.round(c.clientHeight * k); if (!w) continue; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const g = c.getContext("2d"), s = Math.min(w / 11.2, h / 7.4); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = INK; g.fillRect(0, 0, w, h); g.setTransform(s, 0, 0, s, (w - 12 * s) / 2, (h - 8 * s) / 2); d(g, (now - t0) / 1000, dt); } };
  if (draws.length) raf = requestAnimationFrame(run); box.hidden = false;
}
export function close() { cancelAnimationFrame(raf); raf = 0; }
