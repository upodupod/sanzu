// 遊び方。文字は最小限にして、3つの場面を動く絵で見せる
import { SOUL, spirit, flame } from "./art.js";
import { face, back, cup } from "./doku.js";
import { crown } from "./tama-art.js";
import { Demo as Flick } from "./hajiki.js";
import { Demo as Trap } from "./wana.js";
import { HOWTO } from "./kenka.js";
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
const land = (g, c, k, x, y, w, h) => { g.globalAlpha = k; g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, 0.3); g.fill(); g.globalAlpha = 1; };
const shot = (g, x, y, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, 0.36, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(x, y, 0.2, 0, 7); g.fill(); };
const loop = (path, t) => { let d = t; for (let i = 1; i < path.length; i++) { const [a, b] = [path[i - 1], path[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d <= l) return [a[0] + ((b[0] - a[0]) * d) / l, a[1] + ((b[1] - a[1]) * d) / l, i]; d -= l; } return [...path.at(-1), path.length]; };
const trail = (g, path, p, c) => { g.strokeStyle = c; g.globalAlpha = 0.6; g.lineWidth = 0.6; g.lineJoin = g.lineCap = "round"; g.beginPath(); path.slice(0, p[2]).forEach((q) => g.lineTo(...q)); g.lineTo(p[0], p[1]); g.stroke(); g.globalAlpha = 1; };
const RING = [[3, 6], [3, 2], [9.5, 2], [9.5, 6], [4, 6]];

// 奈落はじきは、力の見本と同じ本物の動きで見せる
function flick(scene, o) {
  let d; return (g, t, dt) => { if (!d) { d = new Flick(o.c, null, SOUL[0]); d.add = scene; d.reset(); } const f = d.f; if (o.crack && d.st < 2) { for (let y = 0; y < 5; y++) for (let x = 0; x < 7; x++) if (!x || !y || y > 3 || x > 5) f.cr[y * 8 + x] = 1; d.crack(); } for (let n = Math.min(4, Math.round(dt * 90)); n > 0; n--) d.step(1 / 90);
    const m = g.getTransform(), w = g.canvas.width, h = g.canvas.height; g.setTransform(1, 0, 0, 1, 0, 0); d.show(g, w, h, t, dt); if (o.pull && d.st === 0) { const k = Math.min(1, d.T / 0.45), u = w / 8.2; g.fillStyle = "#ffffff"; g.globalAlpha = 0.9; g.beginPath(); g.arc(w * 0.34 - k * u * 1.1, h * 0.78, u * 0.5, 0, 7); g.fill(); g.globalAlpha = 1; } g.setTransform(m); };
}
// 魂撃ちも、本物の動き。L のリーダーを T 秒ごとに入れ替える
const an = [], mock = (L, over, T = 0) => { let d, n = 0; return (g, t, dt) => { if (!d || (T && d.T > T)) { d = new Fight(L[n++ % L.length], {}, null, SOUL[0], !!T); d.T = T ? 0.9 : 0; } d.into(g, 12, 8, t, dt); over(g, d); }; };
// 進化の見本。材料を重ねきった姿を、4秒ごとに入れ替える
const grown = (L) => { let d, n = 0; return (g, t, dt) => { if (!d || d.T > 4.2) d = evolved(...L[n++ % L.length], SOUL[0]); d.into(g, 12, 8, t, dt); g.save(); g.scale(0.05, 0.05); text(g, EVO[d.add]?.[0] || "", 228, 34, 26, "#ffd21f", { al: "right", rim: "#0b0507", w: 0.26 }); g.restore(); }; };
const trap = (scene, c = {}, over) => { let d; return (g, t, dt) => { if (!d) { d = new Trap(c, null, SOUL[0]); d.add = scene; d.reset(); } for (let n = Math.min(4, Math.round(dt * 90)); n > 0; n--) d.step(1 / 90); const m = g.getTransform(), w = g.canvas.width, h = g.canvas.height; g.setTransform(1, 0, 0, 1, 0, 0); d.show(g, w, h, t, dt); g.setTransform(m); over?.(g, d); }; };
export const HOW = {
  kenka: HOWTO,
  tama: [
    ["指で動く。\n自動で攻撃", mock(["gun"], (g, d) => { const a = d.f.p[0].a; finger(g, 6, 6.1, 0, a === null ? 0 : Math.sin(a) * 0.85); })],
    ["ボタンで必殺技。\n戦って力をためて\n「奥義」を放つ", mock(["kama", "tanu", "ten", "kubi", "bomb", "moku", "gun", "nue", "rei", "kapa", "hebi", "kaji", "biwa"], (g, d) => { button(g, 8, 6.4, CLASS[d.cls].act, d.T > 1.62 && d.T < 2, A); gem(g, 4.4, 6.4, d.T / 3.7, d.T > 3.92 && d.T < 4.3); }, 6.3)],
    ["1戦ごとに強化\n重ねて「進化」\n攻撃ごと変わる", grown([["bomb", "umi"], ["tanu", "nyudo"], ["gun", "arashi"], ["kubi", "nanakubi"], ["kapa", "bakufu"], ["moku", "mandara"], ["rei", "hyakki"], ["ten", "tsumuji"], ["kama", "tatsu"]])],
    ["撃破で1点\n冠つきで2点\n先に{n}点で勝ち", (g, t, dt) => { floor(g); const k = t % 3, hit = k > 1.1; for (const [n, x, c, id] of [[0, 3.2, B, "kumo"], [1, 8.8, Z, "mukuro"]]) { if (!hit || k < 1.22) { g.save(); g.translate(x, 5.4); g.scale(1.9, 1.9); chibi(g, id, { x: 0, y: 0, f: n ? 2.6 : 0.5, col: c, flash: hit ? 1 : 0 }, (an[n] ||= {}), t, dt || 0.016); if (n) crown(g, 0, -2.25, 0.95); g.restore(); } else { g.fillStyle = c; for (let q = 0; q < 14; q++) { const d = (k - 1.2) * (3 + (q % 4)), a = q * 0.9, z = Math.max(0, 0.4 - (k - 1.2) * 0.35); g.beginPath(); g.moveTo(x + Math.cos(a) * d + z, 4.4 + Math.sin(a) * d); g.lineTo(x + Math.cos(a) * d, 4.4 + Math.sin(a) * d + z); g.lineTo(x + Math.cos(a) * d - z, 4.4 + Math.sin(a) * d - z * 0.4); g.fill(); } g.save(); g.scale(0.05, 0.05); text(g, n ? "2点" : "1点", x * 20, 104 - Math.min(1, (k - 1.1) * 2) * 24, 42, n ? "#ffd21f" : "#fff", { al: "center", rim: "#0b0507", w: 0.24 }); g.restore(); } } }],
  ],
  hajiki: [
    ["引っぱって放つ。\n全員が一斉に飛ぶ", flick("haya", { c: {}, pull: 1 })],
    ["髑髏を割って\n大きく重くなる", flick("futo", { c: { futo: 1 } })],
    ["ふちが崩れる。\nひびの上が危ない", flick("ana", { c: {}, crack: 1 })],
    ["落として1点\n残って1点\n先に{n}点で勝ち", flick("omo", { c: { haya: 1 } })],
  ],
  wana: [
    ["罠を1つ選んで\n道に置く", trap("put")],
    ["指で走る。\n穴と刃をとびこえる", trap("solo", {}, (g, d) => button(g, 9.4, 6, "とぶ", d.f.p[0].air > 0.35, A))],
    ["自分の罠で1点\n冠つきで2点", trap("foe")],
    ["1着で2点\n完走で1点\n先に{n}点で勝ち", (g, t) => { floor(g); const k = t % 2.8; const q = g.createLinearGradient(0, 0, 0, 3); q.addColorStop(0, "#ffd21f"); q.addColorStop(1, "rgba(255,210,31,0)"); g.fillStyle = q; g.fillRect(0, 0, 12, 3); g.fillStyle = "#fff3cf"; g.font = "1.3px Fude,sans-serif"; g.textAlign = "center"; g.fillText("出口", 6, 1.5); for (const [x, c, v, s] of [[3.6, A, 3.4, "2点"], [8.4, Z, 2.4, "1点"]]) { const y = Math.max(1.6, 7.2 - k * v); if (y > 1.6) spirit(g, x, y, 2.2, c, t, { dy: -1, run: 1 }); else { g.fillStyle = c; g.font = "1.9px Fude,sans-serif"; g.fillText(s, x, 4.2); } } }],
  ],
  kage: [
    ["指の向きに進み続ける", (g, t) => { floor(g); const a = t * 1.3, x = 6 + Math.cos(a) * 3.4, y = 2.9 + Math.sin(a) * 1.5; spirit(g, x, y, 1.9, A, t, { dx: -Math.sin(a), dy: Math.cos(a), run: 1 }); finger(g, 6, 6.2, -Math.sin(a) * 0.8, Math.cos(a) * 0.8); }],
    ["線で囲んだ所が自分の土地", (g, t) => { floor(g); const k = t % 3.6, p = loop(RING, k * 7.5), end = k > 2.75; land(g, A, 0.75, 1, 4.9, 3, 2.4); if (end) land(g, A, Math.min(0.75, (k - 2.75) * 4), 2.7, 1.7, 7.1, 5.6); else trail(g, RING, p, A); spirit(g, p[0], p[1], 1.8, A, t, { run: 1 }); }],
    ["相手の線を踏め。\n自分の線を守れ", (g, t) => { floor(g); const k = t % 3, L = [[1, 2.4], [10, 2.4]], p = loop(L, Math.min(k, 1.75) * 4.6), hit = k > 1.75; if (!hit) trail(g, L, p, Z); else for (let n = 0; n < 9; n++) { g.fillStyle = Z; g.beginPath(); g.arc(p[0] + Math.cos(n * 0.7) * (k - 1.75) * 3, p[1] + Math.sin(n * 0.7) * (k - 1.75) * 3, Math.max(0, 0.4 - (k - 1.75) * 0.4), 0, 7); g.fill(); } if (!hit) spirit(g, p[0], p[1], 1.8, Z, t, { dx: 1, run: 1 }); spirit(g, 4.5, lerp(7, 1.9, k / 1.75), 1.8, A, t, { dy: -1, run: 1 }); }],
  ],
  doku: [
    ["お題と同じ絵の札を伏せて出す", () => `<span class="ask"><i>お題</i>${face(0)}</span><b></b>${back}${back}`],
    ["嘘の札も出せる。\nあやしい相手に\n「嘘だ」", () => `${face(0)}${face(2)}<q>嘘だ</q>`],
    ["負けたら1杯飲む。\n6つのうち1つが毒", () => `${cup("")}${cup("")}${cup("dead")}${cup("")}${cup("")}${cup("")}`],
  ],
};
let raf = 0;
export function open(id, box, goal) {
  close(); const list = box.querySelector("ol"), draws = [];
  list.replaceChildren(...HOW[id].map(([s, d]) => { const li = document.createElement("li"), p = Object.assign(document.createElement("p"), { textContent: s.replace("{n}", goal) }); if (id === "doku") { const f = Object.assign(document.createElement("div"), { className: "still", innerHTML: d() }); li.append(f, p); } else { const c = document.createElement("canvas"); li.append(c, p); draws.push([c, d]); } return li; }));
  let was = 0; const t0 = performance.now(), run = (now) => { raf = requestAnimationFrame(run); const k = Math.min(2, devicePixelRatio || 1), dt = Math.min(0.05, was ? (now - was) / 1000 : 0); was = now; for (const [c, d] of draws) { const w = Math.round(c.clientWidth * k), h = Math.round(c.clientHeight * k); if (!w) continue; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const g = c.getContext("2d"), s = Math.min(w / 11.2, h / 7.4); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = INK; g.fillRect(0, 0, w, h); g.setTransform(s, 0, 0, s, (w - 12 * s) / 2, (h - 8 * s) / 2); d(g, (now - t0) / 1000, dt); } };
  if (draws.length) raf = requestAnimationFrame(run); box.hidden = false;
}
export function close() { cancelAnimationFrame(raf); raf = 0; }
