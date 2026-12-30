// 遊び方。文字は最小限にして、3つの場面を動く絵で見せる
import { SOUL } from "./art.js";
import { crown } from "./tama-art.js";
import { Demo as Fight, grown as evolved } from "./tama-demo.js";
import { CLASS, EVO } from "./tama-core.js";
import { chibi, wisp } from "./chibi.js";
import { text } from "./punk.js";
import { back, face } from "./oni-cards.js";
const [A, B, Z] = SOUL, INK = "#272b43", ease = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, lerp = (a, b, k) => a + (b - a) * ease(k);
// 横12 × 縦8 の場面を描く
const floor = (g) => { g.fillStyle = INK; g.fillRect(0, 0, 12, 8); g.fillStyle = "#353a56"; for (let y = -4; y < 12; y++) for (let x = (y & 1) - 4; x < 16; x += 2) g.fillRect(x, y, 1, 1); };
const finger = (g, x, y, dx, dy) => { g.fillStyle = "rgba(255,255,255,.16)"; g.beginPath(); g.arc(x, y, 1.45, 0, 7); g.fill(); g.strokeStyle = "rgba(255,255,255,.5)"; g.lineWidth = 0.1; g.stroke(); g.fillStyle = "#ffffff"; g.beginPath(); g.arc(x + dx, y + dy, 0.72, 0, 7); g.fill(); };
const button = (g, x, y, s, on, col) => { g.fillStyle = on ? "#fff" : col; g.beginPath(); g.arc(x, y, on ? 1.2 : 1.35, 0, 7); g.fill(); g.fillStyle = "#0b0507"; g.font = "0.95px Fude,Goth,sans-serif"; g.textAlign = "center"; g.fillText(s, x, y + 0.33); };
const gem = (g, x, y, k, on) => { const d = (r, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r, y); g.lineTo(x, y + r); g.lineTo(x - r, y); g.fill(); }; k = Math.max(0, Math.min(1, k)); if (k >= 1) d(on ? 1.5 : 1.75, "#fff"); d(1.5, "#33222a"); g.save(); g.beginPath(); g.rect(x - 2, y + 1.5 - 3 * k, 4, 4); g.clip(); d(1.5, k < 1 ? "#c98a00" : on ? "#fff" : "#ffd21f"); g.restore(); g.fillStyle = k < 1 ? "#cbb" : "#0b0507"; g.font = "0.95px Fude,Goth,sans-serif"; g.textAlign = "center"; g.fillText("奥義", x, y + 0.33); };

// 本番と同じ本物の動き。L のリーダーを T 秒ごとに入れ替える
const an = [], mock = (L, over, T = 0) => { let d, n = 0; return (g, t, dt) => { if (!d || (T && d.T > T)) { d = new Fight(L[n++ % L.length], {}, null, SOUL[0], !!T); d.T = T ? 0.9 : 0; } d.into(g, 12, 8, t, dt); over(g, d); }; };
// 進化の見本。材料を重ねきった姿を、4秒ごとに入れ替える
const grown = (L) => { let d, n = 0; return (g, t, dt) => { if (!d || d.T > 4.2) d = evolved(...L[n++ % L.length], SOUL[0]); d.into(g, 12, 8, t, dt); g.save(); g.scale(0.05, 0.05); text(g, EVO[d.add]?.[0] || "", 228, 34, 26, "#ffd21f", { al: "right", rim: "#0b0507", w: 0.26 }); g.restore(); }; };
// 鬼札の札、お守り、文字の帯
const mat = (g) => { g.fillStyle = "#1d0a10"; g.fillRect(0, 0, 12, 8); g.fillStyle = "#2a1018"; for (let y = 0; y < 9; y += 1.5) for (let x = (y / 1.5) & 1 ? -1 : 0; x < 13; x += 2) { g.beginPath(); g.arc(x, y + 1, 0.9, Math.PI, 0); g.fill(); } };
const hana = (g, c, x, y, w, r = 0, lit = 0) => { g.save(); g.translate(x, y); g.rotate(r); if (lit) { g.fillStyle = `rgba(255,210,31,${lit})`; g.fillRect(-w / 2 - 0.14, -w * 0.8 - 0.14, w + 0.28, w * 1.6 + 0.28); } g.drawImage(face(c, 150), -w / 2, -w * 0.8, w, w * 1.6); g.restore(); };
const strip = (g, s, x, y, k, bg = "#ffd21f", fg = "#0b0507", px = 1.05) => { if (k <= 0) return; g.save(); g.translate(x, y); g.rotate(-0.05); const z = 1 + Math.max(0, 0.5 - k * 3); g.scale(z, z); g.font = "20px Fude,Goth,sans-serif"; const w = (g.measureText(s).width / 20) * px + 0.8; g.fillStyle = bg; g.fillRect(-w / 2, -px * 0.78, w, px * 1.36); g.scale(0.05, 0.05); g.fillStyle = fg; g.font = `${px * 20}px Fude,Goth,sans-serif`; g.textAlign = "center"; g.fillText(s, 0, px * 5.4); g.restore(); };
const amulet = (g, x, y, s, col, ch, flip) => { const k = Math.cos(Math.PI * Math.min(1, flip)), up = flip > 0.5; g.save(); g.translate(x, y); g.scale(s * Math.max(0.06, Math.abs(k)), s); g.fillStyle = up ? col : "#6b1526"; g.beginPath(); g.moveTo(-0.8, -0.85); g.lineTo(0, -1.3); g.lineTo(0.8, -0.85); g.lineTo(0.8, 1.2); g.lineTo(-0.8, 1.2); g.fill(); g.scale(0.05, 0.05); g.fillStyle = up ? "#140a0e" : "#ffd9a8"; g.font = "24px Fude,Goth,sans-serif"; g.textAlign = "center"; g.fillText(up ? ch : "?", 0, 11); g.restore(); };
export const HOW = {
  oni: [
    ["同じ月の札を\n合わせて取る", (g, t) => { mat(g); const k = t % 3, a = ease(k / 0.7), b = ease((k - 1.3) / 0.6); hana(g, 13, 2.6, 2.7, 2.1, -0.06); hana(g, 36, 9.4, 2.7, 2.1, 0.05); const y = lerp(6.6, 2.9, a) + b * 7; if (k < 2) { hana(g, 24, 6 - 0.02, 2.7 + b * 7, 2.3, 0.03, k < 1.3 ? 0.9 : 0); hana(g, 25, 6.35, y, 2.3, 0.1); } if (k > 0.65 && k < 1.5) strip(g, "取った", 6, 6.4, k - 0.65); }],
    ["そろえば「役」\n近い役は画面に出る", (g, t) => { mat(g); const k = t % 3.2; [24, 36, 20].forEach((c, i) => { const a = ease((k - i * 0.4) / 0.35); if (k > i * 0.4) hana(g, c, 2.7 + i * 3.3, lerp(9.5, 3.3, a), 2.5, (i - 1) * 0.07, k > 1.35 ? 0.9 : 0); }); if (k > 1.35) strip(g, "猪鹿蝶 6文", 6, 6.6, k - 1.35, "#ffd21f", "#0b0507", 1.2); }],
    ["あがって削るか\nこいこいで倍率を\n上げるか", (g, t) => { mat(g); const k = t % 4, n = k < 1.2 ? 1 : k < 2.2 ? 2 : 3, hit = k > 3.1; strip(g, "こいこい", 3.4, 6.1, hit ? 1 : 1 + ((k > 1.2 && k < 1.4) || (k > 2.2 && k < 2.4) ? -0.85 : 0), hit ? "#5b4a4e" : "#fff6e4"); strip(g, "あがる", 9.1, 6.1, 1 - (k > 3 && k < 3.2 ? 0.85 : 0), k > 3 ? "#ffd21f" : "#ee1230", k > 3 ? "#0b0507" : "#fff"); g.save(); g.scale(0.05, 0.05); text(g, `6文 × ${n}`, 120, 62, 38, "#fff", { al: "center" }); if (hit) text(g, "18", 120, 98, 46, "#ffd21f", { al: "center", rim: "#0b0507" }); g.restore(); }],
    ["1局ごとにお守り\n相手の分は裏向き\n効いた時だけ表に", (g, t) => { mat(g); const k = t % 3.4, f = (k - 0.9) / 0.35; amulet(g, 2.9, 3.6, 1.5, "#ff6a4a", "", 0); amulet(g, 6, 3.6, 1.5, "#c9a0ff", "穴", f); amulet(g, 9.1, 3.6, 1.5, "#ff6a4a", "", 0); if (k > 1.4) strip(g, "落とし穴 相手に8", 6, 6.8, k - 1.4, "#c9a0ff", "#0b0507", 0.95); }],
  ],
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
