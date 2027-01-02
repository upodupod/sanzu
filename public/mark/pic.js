// お守りと秘宝の絵。大きく見せる所だけで使う。小さい所は1字の印のまま。最初の表示を待たせないよう、あとから読む。読めなければ1字の印のまま
import { Pen } from "../paper.js";
import { empty, shed } from "../spare.js";
// SETS: 鬼札でも使う絵、道連れだけの絵。道連れの分は要る時に初めて読む
const SETS = [["./a.js", "./b.js", "./rel.js"], ["./c.js", "./d.js", "./rel2.js"]], A = {}, state = [0, 0], busy = [], late = new Set(), bank = new Map(); shed((hard) => hard && empty(bank));
const read = (n) => (busy[n] ||= Promise.all(SETS[n].map((f) => import(f).then((m) => m.default, () => ({})))).then((L) => { Object.assign(A, ...L); state[n] = 1; const Q = [...late]; late.clear(); for (const f of Q) f(); }));
export const load = (co) => Promise.all([read(0), ...(co ? [read(1)] : [])]);
// まだ読めていない所を読む。全部読んでも無ければ false
const more = () => { const n = state.indexOf(0); if (n < 0) return false; read(n); return true; };
const draw = (k, px) => { const id = k + "/" + px; let v = bank.get(id); if (!v) { v = Object.assign(document.createElement("canvas"), { width: px, height: px }); const g = v.getContext("2d"); g.scale(px / 100, px / 100); try { A[k](new Pen(g)); } catch (e) { console.error(k, e); } bank.set(id, v); } return v; };
// 大きく見せる1枚。まだ読めていなければ null
export const big = (k, px) => (A[k] ? draw(k, px) : (more(), null));
// e: 印。絵が用意できたら字の代わりに入れる
export function dress(e, k, w) {
  if (!A[k]) { if (more()) late.add(() => dress(e, k, w)); return e; }
  const v = draw(k, Math.round(w * Math.min(3, globalThis.devicePixelRatio || 1))), c = document.createElement("canvas"); c.width = v.width; c.height = v.height; c.getContext("2d").drawImage(v, 0, 0); c.className = "pc"; if (e.firstChild?.nodeType === 3) e.firstChild.remove(); e.prepend(c); e.classList.add("art"); return e;
}
