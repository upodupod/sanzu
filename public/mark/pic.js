// お守りと秘宝の絵。大きく見せる所だけで使う。小さい所は1字の印のまま。最初の表示を待たせないよう、あとから読む。読めなければ全部1字の印のまま
import { Pen } from "../paper.js";
import { empty, shed } from "../spare.js";
let A = null, busy = null; const bank = new Map(), late = new Set(); shed((hard) => hard && empty(bank));
export const load = () => (busy ||= Promise.all(["./a.js", "./b.js", "./rel.js"].map((f) => import(f).then((m) => m.default))).catch(() => []).then((L) => { A = Object.assign({}, ...L); for (const f of late) f(); late.clear(); }));
const draw = (k, px) => { const id = k + "/" + px; let v = bank.get(id); if (!v) { v = Object.assign(document.createElement("canvas"), { width: px, height: px }); const g = v.getContext("2d"); g.scale(px / 100, px / 100); try { A[k](new Pen(g)); } catch (e) { console.error(k, e); } bank.set(id, v); } return v; };
// 大きく見せる1枚。まだ読めていなければ null
export const big = (k, px) => (A ? A[k] && draw(k, px) : (load(), null));
// e: 印。絵が用意できたら字の代わりに入れる
export function dress(e, k, w) {
  if (!A) { load(); late.add(() => dress(e, k, w)); return e; } if (!A[k]) return e;
  const v = draw(k, Math.round(w * Math.min(3, globalThis.devicePixelRatio || 1))), c = document.createElement("canvas"); c.width = v.width; c.height = v.height; c.getContext("2d").drawImage(v, 0, 0); c.className = "pc"; if (e.firstChild?.nodeType === 3) e.firstChild.remove(); e.prepend(c); e.classList.add("art"); return e;
}
