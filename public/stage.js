// 動き回るゲームで共通の、画面・指の操作・点数の表示
import { KIN, SOUL } from "./art.js";
import { chore, face, tempo } from "./leaders.js";
const $ = (id) => document.getElementById(id), R = 44, KEYS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] };
let cur = null, finger = null, ox = 0, oy = 0, last = 0, seen = "", held = [], beat = false;
export const mix = (h, k) => `rgb(${[1, 3, 5].map((i) => Math.round(parseInt(h.slice(i, i + 2), 16) * k + 10 * (1 - k))).join()})`;

export function start(o) { stop(); cur = o; $("play").dataset.game = o.id; last = 0; seen = ""; requestAnimationFrame(loop); }
export function stop() { cur = null; finger = null; held = []; $("stick").hidden = true; say(""); }
function loop(now) {
  if (!cur) return; requestAnimationFrame(loop);
  const c = $("view"), d = Math.min(2, devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight, dt = Math.min(0.05, last ? (now - last) / 1000 : 0); last = now; tempo(dt);
  if (!w || !h) return; if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
  const g = c.getContext("2d"); g.setTransform(d, 0, 0, d, 0, 0); cur.draw(g, w, h, now, dt); if ((beat = !beat)) chore();
}
const pics = {}, pic = (id) => (pics[id] ||= `url(${face(id, 44, 48, 0.72).toDataURL()})`);
// 上の点数。rows: [名前, 表示, 0〜1の棒, 生きているか, 賞金首か]
export function board(rows, you, clock, hot) {
  const k = JSON.stringify([rows, you, clock, hot]); if (k === seen) return; seen = k;
  const best = Math.max(...rows.map((r) => r[2]));
  $("rank").replaceChildren(...rows.map(([n, v, w, on, king], i) => {
    const li = document.createElement("li"); li.style.setProperty("--c", SOUL[i]); li.style.setProperty("--w", w); li.style.setProperty("--f", pic(KIN[i])); li.className = [i === you && "me", w === best && w > 0 && "top", !on && "out", king && "king"].filter(Boolean).join(" ");
    li.append(Object.assign(document.createElement("span"), { textContent: n }), Object.assign(document.createElement("b"), { textContent: v }), document.createElement("i")); return li;
  }));
  $("clock").textContent = clock; $("clock").className = hot ? "hot" : "";
}
// 中央の大きな文字
export function say(big, small = "", col = "") {
  const el = $("say"), k = big + "|" + small; if (el.dataset.k === k) return; el.dataset.k = k; el.hidden = !big && !small;
  const b = Object.assign(document.createElement("b"), { textContent: big }); if (col) b.style.color = col; el.replaceChildren(b, ...small.split("\n").filter(Boolean).map((s) => Object.assign(document.createElement("p"), { textContent: s })));
}

const el = $("play"), st = $("stick"), nub = st.firstElementChild;
el.addEventListener("pointerdown", (e) => {
  if (!cur || finger !== null || e.target.closest("button,#pick")) return;
  finger = e.pointerId; if (cur.touch && cur.touch("down", ...spot(e)) !== false) return; const r = el.getBoundingClientRect(); ox = e.clientX; oy = e.clientY; el.ox = r.left; el.oy = r.top; place(0, 0); st.hidden = false;
});
// touch を持つゲームには、画面の左上からの位置をそのまま渡す
const spot = (e) => { const r = $("view").getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
const place = (dx, dy) => { st.style.transform = `translate(${ox - el.ox}px,${oy - el.oy}px)`; nub.style.transform = `translate(${dx}px,${dy}px)`; };
addEventListener("pointermove", (e) => {
  if (e.pointerId !== finger || !cur) return; if (cur.touch && st.hidden) return cur.touch("move", ...spot(e));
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
function keys() { if (!held.length) return cur.stick(null); const v = held.reduce((a, k) => [a[0] + KEYS[k][0], a[1] + KEYS[k][1]], [0, 0]); if (v[0] || v[1]) cur.stick(v[0] * R, v[1] * R); }
