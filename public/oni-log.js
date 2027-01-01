// 戦闘ログの見せ方。場の下の帯(いまの番)と一覧(全部)で同じ記録を使う。記録は oni-story.js
import { def, facing } from "./oni-core.js";
import { $, el, emblem, mini } from "./oni-table.js";

const WHO = ["自分", "相手"], PAL = ["自分", "敵", "相棒"], names = (G) => (G?.co ? PAL : WHO), side = (i) => (i === 1 ? "foe" : i ? "pal" : "me");
const step = (s) => {
  if (s.c !== undefined) { const e = el("span", "fd" + (s.T ? " got" : ""), `<i>${s.deck ? "山札" : "手札"}</i>`); e.append(mini(s.c)); for (const c of s.T || []) e.append(mini(c)); if (s.T) e.append(el("i", "v", "取")); else if (s.to) e.append(el("i", "v", s.to)); return e; }
  if (s.e) { const e = el("span", "fe" + (s.b ? " bad" : "") + (s.i === 1 ? " foe" : "")); e.append(emblem(s.e, s.lv), el("span", /めくる/.test(s.v) ? "more" : "", facing(s.v, s.i === 1))); e.title = def(s.e).n; return e; }
  return el("span", "ft", s.t);
};
// 帯に入りきらない時は、見出しを省き、それでも余れば古いものから隠す
function fit(w) { const C = [...w.children], out = () => { const q = C.find((c) => !c.hidden); return q && q.getBoundingClientRect().left < w.getBoundingClientRect().left - 1; }; w.classList.remove("tight"); for (const c of C) c.hidden = false; if (out()) w.classList.add("tight"); for (const c of C.slice(0, -1)) { if (!out()) break; c.hidden = true; } }
// 場の下の帯。いちばん新しい番に起きたことを、次に誰かが動くまで出しておく
let shown = null; export function feed(G) {
  const e = $("#feed"), D = G?.story?.at(-1), R = D?.rows.findLast((r) => r.s.length); if (!R) { shown = null; e.textContent = ""; e.className = ""; return; }
  const again = shown?.R === R && e.firstChild, n = again ? shown.s : 0; let w = $(".fs", e); if (!again) { e.textContent = ""; e.className = side(R.i); w = el("span", "fs"); e.append(el("b", "", names(G)[R.i]), w); }
  // 途中の札の行き先が決まったら、その分だけ描き直す
  if (again) while (w.children.length > Math.max(0, n - 1)) w.lastChild.remove(); const from = w.children.length; R.s.slice(from).forEach((s, k) => { const x = step(s); w.append(x); if (from + k >= n) x.animate([{ transform: "scale(1.5)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 170, easing: "ease-out" }); }); fit(w); shown = { R, s: R.s.length };
}
// 一覧の中身。新しい局、新しい番から順に
export function pages(G) {
  const W = names(G), A = G.story || [], line = (R) => { const d = el("div", "lr " + side(R.i)), w = el("div", "ls"); if (R.h) w.append(el("small", "", R.h)); w.append(...R.s.map(step)); d.append(el("b", "", W[R.i]), w); for (const [k, a, b] of R.l) w.append(el("em", b < a ? "dn" : "up", `${G.co && !k ? "" : W[k] + "の"}命 ${a}→${b}`)); return d; };
  return A.map((D, k) => { const now = k === A.length - 1, d = el("details", "ld"), c = D.end, s = el("summary", "", `<b>${D.n}${G.co ? "番目" : "局目"}</b><small class="${c ? (c.i < 0 ? "" : c.i ? "foe" : "me") : ""}">${!c ? "いま" : c.i < 0 ? "流れ" : `${G.co ? "放った" : W[c.i] + "のあがり"} ${c.d}`}</small>`), fill = () => { if (d.children.length < 2) d.append(...D.rows.filter((r) => r.s.length || r.l.length).reverse().map(line)); }; d.append(s); d.ontoggle = fill; if (now) { d.open = true; fill(); } return d; }).reverse();
}
