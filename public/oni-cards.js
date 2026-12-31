// 48枚の札と変わり札。絵は fuda/ の中。ここでは枠と月の数字をのせる。1枚は 100×160 の紙
import { KIND, month, WILD } from "./oni-core.js";
import { BACK } from "./oni-back.js";
import { worn } from "./feat.js";
import { Pen } from "./paper.js";
import A from "./fuda/a.js";
import B from "./fuda/b.js";
import C from "./fuda/c.js";
import D from "./fuda/d.js";
const I = "#160a10", R0 = "#e3142e", W = "#fff6e4", G0 = "#ffc21a", ART = { ...A, ...B, ...C, ...D };
// 道連れの変わり札。並びは michi-gear.js の KA と同じ。[印の1字, 枠の色]。5枚目までがよい札
const EX = [["天", "#ff2e3e"], ["福", "#fff27a"], ["薬", "#6dffb0"], ["風", "#8fe8ff"], ["炎", "#7fd0ff"], ["偽", "#8a6a3a"], ["夢", "#a274ff"], ["貧", "#c5cad6"]];
const tab = (g, x, y, a, b) => { g.beginPath(); g.moveTo(0, 0); g.lineTo(x, 0); g.lineTo(a, y); g.lineTo(0, b); g.fill(); };
export function paint(g, c) {
  const e = c > 47 ? (c - 48) >> 3 : -1, X = EX[e], lit = !X && KIND[c] === 8; g.save(); g.lineJoin = g.lineCap = "round"; g.beginPath(); g.rect(0, 0, 100, 160); g.clip(); g.save(); ART[X ? "e" + e : c](new Pen(g), g); g.restore();
  g.textAlign = "center"; g.textBaseline = "alphabetic"; g.font = "26px Fude,serif"; g.strokeStyle = I; g.lineWidth = X ? 10 : lit ? 9 : 6; g.strokeRect(0, 0, 100, 160);
  if (X) { const [m, rim] = X; g.lineWidth = 3.4; g.strokeStyle = rim; if (e > 4) g.setLineDash([9, 7]); g.strokeRect(4.4, 4.4, 91.2, 151.2); g.setLineDash([]); g.fillStyle = rim; tab(g, 38, 37, 32, 41); g.fillStyle = I; tab(g, 35, 34, 29.6, 37.6); g.fillStyle = rim; g.fillText(m, 15.6, 27.5); return g.restore(); }
  if (lit) { g.lineWidth = 3; g.strokeStyle = G0; g.strokeRect(4, 4, 92, 152); }
  // 月の数字
  const n = month(c) + 1; g.fillStyle = c === WILD ? R0 : I; tab(g, 31, 31, 26, 34); g.fillStyle = lit ? G0 : W; if (n > 9) { g.translate(13.4, 25); g.scale(0.74, 1); g.fillText(n, 0, 0); } else g.fillText(n, 13, 25); g.restore();
}
// 札の裏。着せ替えは oni-back.js、どれを使うかは feat.js
export const back = (g, ura = worn()) => (BACK[ura] || BACK.oni).d(g);
// 大きさごとに1回だけ描く。大きい絵が先にあれば縮めて使う
const bank = new Map(), sizes = new Map();
export function face(c, w, ura = worn()) {
  const id = c < 0 ? ura : c, k = id + "/" + w; let v = bank.get(k); if (v) return v;
  v = Object.assign(document.createElement("canvas"), { width: w, height: Math.round(w * 1.6) }); const g = v.getContext("2d"), top = sizes.get(id);
  if (top && top.width > w) { g.imageSmoothingQuality = "high"; let q = top; while (q.width > w * 2) { const n = Object.assign(document.createElement("canvas"), { width: q.width >> 1, height: q.height >> 1 }); n.getContext("2d").drawImage(q, 0, 0, n.width, n.height); q = n; } g.drawImage(q, 0, 0, w, v.height); } else { g.scale(w / 100, w / 100); c < 0 ? back(g, ura) : paint(g, c); sizes.set(id, v); }
  bank.set(k, v); return v;
}
