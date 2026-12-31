// 道連れの深さ「地獄の何丁目」。このスマホの記録と、ロビーで選ぶ所
import { DEEP, DEEPS, nth } from "./michi-gear.js";
import { CAST } from "./cast.js";
import { faceNode } from "./leaders.js";

const KEY = "sanzu-michi-deep", int = (v, a, b) => (Number.isInteger(v) ? Math.max(a, Math.min(b, v)) : a);
const node = (tag, cls, html = "") => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
// top: 選べるいちばん深い所、last: 前に選んだ所、seal: リーダーごとに主を討った深さ+1、n: 討った回数
export function record() {
  let o = null; try { o = JSON.parse(localStorage.getItem(KEY)); } catch {} o = o && typeof o === "object" ? o : {}; const top = int(o.top, 0, DEEPS), seal = {}; for (const id in CAST) if (int(o.seal?.[id], 0, DEEPS + 1)) seal[id] = int(o.seal[id], 0, DEEPS + 1); return { top, last: int(o.last, 0, top), seal, n: int(o.n, 0, 99999) };
}
const save = (r) => { try { localStorage.setItem(KEY, JSON.stringify(r)); } catch {} };
export const choose = (n) => { const r = record(); r.last = int(n, 0, r.top); save(r); };
// 主を討った。新しく開いた深さがあればその番号、なければ0を返す
export function clear(deep, who) {
  const r = record(), id = who.split(":")[0], was = r.top, best = r.seal[id] || 0; r.n++; r.top = Math.max(r.top, Math.min(DEEPS, deep + 1)); r.seal[id] = Math.max(best, deep + 1); if (r.top > was) r.last = r.top; save(r); return { open: r.top > was ? r.top : 0, seal: r.seal[id] > best, all: Object.keys(r.seal).length };
}
export const badge = (n) => `<span class="dpn" style="--k:${n / DEEPS}">${nth(n)}</span>`; // いまの深さの札
export const lines = (n) => DEEP.slice(0, n).map((D) => `<li><i>${D.m}</i><span><b>${D.n}</b>${D.t}</span></li>`).join("");

/* ---- ロビー ---- */
// e: 置く所、n: 部屋の深さ、host: 選べる人か、set: 送る口
let open = null; // 説明を開いている変化
export function lobby(e, n, host, set) {
  const r = record(), top = host ? r.top : n, D = DEEP[open ?? n - 1], go = (d) => () => { open = null; choose(n + d); set(n + d); };
  const head = node("div", "dt"), less = node("button", "dl"), more = node("button", "dm"), name = node("b", "", n ? `<small>地獄の</small>${n}<small>丁目</small>` : "地獄の入口"); less.type = more.type = "button"; less.ariaLabel = "浅くする"; more.ariaLabel = "深くする"; less.disabled = !host || n < 1; more.disabled = !host || n >= top; less.onclick = go(-1); more.onclick = go(1); head.append(...(host ? [less, name, more] : [name]));
  const say = node("p", "ds", D ? `<b>${D.n}</b>${D.t}` : "はじめての旅はここから"), row = node("div", "dk"); DEEP.slice(0, n).forEach((q, i) => { const b = node("button", (open ?? n - 1) === i ? "on" : "", q.m); b.type = "button"; b.ariaLabel = q.n; b.onclick = () => { open = i; lobby(e, n, host, set); }; row.append(b); });
  const next = node("p", "dx", !host ? "深さは部屋を作った人が選ぶ" : n < top ? "" : top >= DEEPS ? "ここが地獄の底" : `道の主を討てば${top + 1}丁目が開く`), men = node("div", "df");
  for (const id in CAST) { const k = r.seal[id], d = node("div", k ? "on" : ""); d.append(faceNode(id, 34, 32, 1, k ? CAST[id].col : "#3a2a30")); if (k) d.append(node("i", "", k > 1 ? String(k - 1) : "済")); men.append(d); }
  e.replaceChildren(head, say, ...(n > 1 ? [row] : []), ...(next.textContent ? [next] : []), men, node("small", "dn", `主を討ったリーダー ${Object.keys(r.seal).length}/${Object.keys(CAST).length}`));
}
