// 勝負の画面と、指の操作
import { chore, eco, tempo } from "./leaders.js";
const $ = (id) => document.getElementById(id), R = 44, KEYS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] };
let cur = null, finger = null, ox = 0, oy = 0, last = 0, held = [], beat = false, felt = 0, raf = 0, nap = 0;

export function start(o) { stop(); cur = o; $("play").dataset.game = o.id; last = 0; felt = performance.now(); raf = requestAnimationFrame(loop); }
export function stop() { cancelAnimationFrame(raf); clearTimeout(nap); cur = null; finger = null; held = []; $("stick").hidden = true; }
// 描く間隔。戦いは1秒に60回まで(120Hzの画面でも)。選ぶだけの画面はゲームが pace で広げて電池を持たせる
function loop(now) {
  if (!cur) return; const gap = Math.max(eco.on ? 28 : 10.5, cur.pace?.(now - felt > 3000) || 0), due = !last || now - last >= gap;
  if (due && gap > 20) nap = setTimeout(() => (raf = requestAnimationFrame(loop)), gap - 12); else raf = requestAnimationFrame(loop); if (!due) return;
  const c = $("view"), d = Math.min(2, devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight, dt = Math.min(0.05, last ? (now - last) / 1000 : 0); last = now; tempo((dt * 10.5) / gap);
  if (!w || !h) return; if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
  const g = c.getContext("2d"); g.setTransform(d, 0, 0, d, 0, 0); cur.draw(g, w, h, now, dt); if ((beat = !beat) || gap > 20) chore();
}
const el = $("play"), st = $("stick"), nub = st.firstElementChild;
el.addEventListener("pointerdown", (e) => {
  felt = performance.now(); if (!cur || (finger !== null && !e.isPrimary) || e.target.closest("button")) return; // isPrimary: ほかに指がない。離した知らせが届かなかった前の指は忘れる
  finger = e.pointerId; if (cur.touch && cur.touch("down", ...spot(e)) !== false) return; grip(e);
});
const grip = (e) => { const r = el.getBoundingClientRect(); ox = e.clientX; oy = e.clientY; el.ox = r.left; el.oy = r.top; place(0, 0); st.hidden = false; };
// touch を持つゲームには、画面の左上からの位置をそのまま渡す
const spot = (e) => { const r = $("view").getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
const place = (dx, dy) => { st.style.transform = `translate(${ox - el.ox}px,${oy - el.oy}px)`; nub.style.transform = `translate(${dx}px,${dy}px)`; };
addEventListener("pointermove", (e) => {
  if (e.pointerId !== finger || !cur) return; if (cur.touch && st.hidden) { if (cur.touch("move", ...spot(e)) === false && cur.stick) grip(e); return; } // 選ぶ画面やVSの間から置いたままの指でも、始まったら動ける
  let dx = e.clientX - ox, dy = e.clientY - oy; const l = Math.hypot(dx, dy);
  if (l > R) { const k = 1 - R / l; ox += dx * k; oy += dy * k; dx -= dx * k; dy -= dy * k; } // 指についてくるので、切り返しが速い
  place(dx, dy); cur.stick(dx, dy);
});
for (const t of ["pointerup", "pointercancel"]) addEventListener(t, (e) => { if (e.pointerId === finger) { finger = null; if (cur?.touch && st.hidden) return cur.touch(t === "pointerup" ? "up" : "cancel", ...spot(e)); st.hidden = true; cur?.stick(null); } });
$("bomb").addEventListener("pointerdown", (e) => { e.preventDefault(); cur?.act?.(); });
$("ougi").addEventListener("pointerdown", (e) => { e.preventDefault(); cur?.ult?.(); });
$("yell").addEventListener("pointerdown", (e) => { e.preventDefault(); e.stopPropagation(); cur?.yell?.(); });
// パソコンで遊ぶとき
addEventListener("keydown", (e) => { if (!cur?.stick || e.repeat) return; if (KEYS[e.key]) { held = [e.key, ...held.filter((k) => k !== e.key)]; keys(); e.preventDefault(); } else if (e.key === "e" || e.key === "Enter") cur.ult?.(); else if (e.key === "q") cur.yell?.(); else if (e.key === " ") { cur.act?.(); e.preventDefault(); } });
addEventListener("keyup", (e) => { if (cur && held.includes(e.key)) { held = held.filter((k) => k !== e.key); keys(); } });
// 押したまま別の窓へ移ると、離した知らせが来ない
addEventListener("blur", () => { if (held.length) { held = []; cur?.stick?.(null); } });
function keys() { if (!held.length) return cur.stick(null); const v = held.reduce((a, k) => [a[0] + KEYS[k][0], a[1] + KEYS[k][1]], [0, 0]); if (v[0] || v[1]) cur.stick(v[0] * R, v[1] * R); }
