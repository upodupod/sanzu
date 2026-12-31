// 道連れの深さ「地獄の何丁目」。このスマホの記録と、ロビーで選ぶ所
import { BOSS, DEEP, DEEPS, DO, FOE, YOKAI, nth } from "./michi-gear.js";
import { best, label, law, record as todays, rule, today } from "./michi-day.js";
import { CAST } from "./cast.js";
import { faceNode } from "./leaders.js";
import { summon } from "./yokai.js";

const KEY = "sanzu-michi-deep", int = (v, a, b) => (Number.isInteger(v) ? Math.max(a, Math.min(b, v)) : a);
const node = (tag, cls, html = "") => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
// top: 選べるいちばん深い所、last: 前に選んだ所、seal: リーダーごとに主を討った深さ+1、n: 討った回数、foes: 会った妖怪とたおした数
export function record() {
  let o = null; try { o = JSON.parse(localStorage.getItem(KEY)); } catch {} o = o && typeof o === "object" ? o : {}; const top = int(o.top, 0, DEEPS), seal = {}; for (const id in CAST) if (int(o.seal?.[id], 0, DEEPS + 1)) seal[id] = int(o.seal[id], 0, DEEPS + 1); const foes = {}; for (const id in FOE) if (Number.isInteger(o.foes?.[id])) foes[id] = int(o.foes[id], 0, 99999); return { top, last: int(o.last, 0, top), seal, n: int(o.n, 0, 99999), foes };
}
const save = (r) => { try { localStorage.setItem(KEY, JSON.stringify(r)); } catch {} };
export const choose = (n) => { const r = record(); r.last = int(n, 0, r.top); save(r); };
// 主を討った。新しく開いた深さがあればその番号、なければ0を返す
export function clear(deep, who) {
  const r = record(), id = who.split(":")[0], was = r.top, best = r.seal[id] || 0; r.n++; r.top = Math.max(r.top, Math.min(DEEPS, deep + 1)); r.seal[id] = Math.max(best, deep + 1); if (r.top > was) r.last = r.top; save(r); return { open: r.top > was ? r.top : 0, seal: r.seal[id] > best, all: Object.keys(r.seal).length };
}
// 妖怪に会った。はじめてなら true
export function meet(id) { const r = record(); if (!FOE[id] || r.foes[id] !== undefined) return false; r.foes[id] = 0; save(r); return true; }
export function slay(id) { const r = record(); if (!FOE[id]) return; r.foes[id] = (r.foes[id] || 0) + 1; save(r); }
// 実績の条件。cho: 妖怪帳がぜんぶ埋まった、won: 主を討った時に満たした物(two: 2人の旅)
export const cho = () => Object.keys(FOE).every((id) => record().foes[id] !== undefined) && "cho";
export const won = (deep, two) => ["ka1", two ? "futari" : "hitori", BOSS.every((id) => record().foes[id] > 0) && "nushi", deep >= 5 && "c5", deep >= 10 && "c10"];
export const badge = (n, day, short) => `<span class="dpn" style="--k:${day ? 0.8 : n / DEEPS}">${day ? `今日${short ? "" : " " + label(day)}` : nth(n)}</span>`; // いまの深さの札。今日の道連れなら日付
export const lines = (n) => DEEP.slice(0, n).map((D) => `<li><i>${D.m}</i><span><b>${D.n}</b>${D.t}</span></li>`).join("");

/* ---- ロビー ---- */
// e: 置く所、n: 部屋の深さ、host: 選べる人か、set: 送る口、day: 今日の道連れを選んでいる日付、run: 今日の続きを調べる口
let open = null; // 説明を開いている変化
export function lobby(e, n, host, set, day, run) {
  const now = today(); if (host && day && day !== now) return set({ day: now }); // 日付が変わった
  const foot = node("div", "do"), book = node("button", "dy", `妖怪帳<small>${Object.keys(record().foes).length}/${Object.keys(FOE).length}</small>`), swap = node("button", "dy" + (day ? "" : " hot"), day ? "ふつうの旅" : `今日の道連れ<small>${run(now) ? "続き" : label(now)}</small>`); book.type = swap.type = "button"; book.onclick = () => yokai(); swap.onclick = () => { open = null; set({ day: day ? 0 : now }); }; foot.append(book, ...(host ? [swap] : []));
  if (day) { const r = todays(day), D = law(day), L = [["1人", r.solo], ["2人", r.duo]].filter((q) => q[1]); return e.replaceChildren(node("div", "dt", `<b><small>${label(day)}</small>今日の道連れ</b>`), node("p", "ds", `<b>${D.n}</b>${D.t}`), node("p", "dx", L.length ? "今日の最高 " + L.map(([k, q]) => `${k} ${best(q)}`).join("　") : "だれが遊んでも同じ地図と山札"), foot); }
  const r = record(), top = host ? r.top : n, D = DEEP[open ?? n - 1], go = (d) => () => { open = null; choose(n + d); set({ deep: n + d }); };
  const head = node("div", "dt"), less = node("button", "dl"), more = node("button", "dm"), name = node("b", "", n ? `<small>地獄の</small>${n}<small>丁目</small>` : "地獄の入口"); less.type = more.type = "button"; less.ariaLabel = "浅くする"; more.ariaLabel = "深くする"; less.disabled = !host || n < 1; more.disabled = !host || n >= top; less.onclick = go(-1); more.onclick = go(1); head.append(...(host ? [less, name, more] : [name]));
  const say = node("p", "ds", D ? `<b>${D.n}</b>${D.t}` : "はじめての旅はここから"), row = node("div", "dk"); DEEP.slice(0, n).forEach((q, i) => { const b = node("button", (open ?? n - 1) === i ? "on" : "", q.m); b.type = "button"; b.ariaLabel = q.n; b.onclick = () => { open = i; lobby(e, n, host, set, day, run); }; row.append(b); });
  const next = node("p", "dx", !host ? "深さは部屋を作った人が選ぶ" : n < top ? "" : top >= DEEPS ? "ここが地獄の底" : `道の主を討てば${top + 1}丁目が開く`), men = node("div", "df");
  for (const id in CAST) { const k = r.seal[id], d = node("div", k ? "on" : ""); d.append(faceNode(id, 34, 32, 1, k ? CAST[id].col : "#3a2a30")); if (k) d.append(node("i", "", k > 1 ? String(k - 1) : "済")); men.append(d); }
  e.replaceChildren(head, say, ...(n > 1 ? [row] : []), ...(next.textContent ? [next] : []), men, node("small", "dn", `主を討ったリーダー ${Object.keys(r.seal).length}/${Object.keys(CAST).length}`), foot);
}

/* ---- 妖怪帳 ---- */
// 技の説明を、数の決まっていない場面でも読める文に
export const plain = (k, two = true) => [["#枚", ""], ["命-#", "命が減る"], ["攻撃+# 当たるたび増える", "攻撃が上がる 当たるたび増える"], ["ずっと攻撃+#", "ずっと攻撃が上がる"], ["敵の命+#", "敵の命が戻る"], ["力-#", "力が減る"], ["#番つづく", "何番かつづく"], ["@", "札を出せなくなる"], ["攻撃+#", "攻撃が上がる"]].reduce((s, [a, b]) => s.replace(a, b), (!two && DO[k].s1) || DO[k].s);
// 会った妖怪の技とこう動く。まだ会っていない妖怪は影だけ
export function yokai() {
  summon(); const r = record(), box = node("div", "yb"), top = node("div", "yt", `<h2>妖怪帳</h2>`), end = node("button", "", "とじる"), grid = node("div", "yg"), info = node("div", "yi"), L = Object.keys(FOE).sort((a, b) => BOSS.includes(a) - BOSS.includes(b)); end.type = "button"; end.onclick = () => box.remove(); top.append(end); let on = null;
  const pick = (id, b) => { on?.classList.remove("on"); on = b; b.classList.add("on"); const Y = YOKAI[id], F = FOE[id], X = [...new Set([...F.L, ...(F.R || [])].map((m) => m.x).filter(Boolean)), ...(F.tide ? ["mizu"] : [])]; info.style.setProperty("--c", Y.col); info.replaceChildren(faceNode(id, 96, 96, 1, Y.col), node("div", "", `<h3>${Y.name}<small>${Y.kana}</small></h3><p class="yk">${BOSS.includes(id) ? "道の主　" : ""}たおした数 ${r.foes[id]}</p><p class="yh"><b>こう動く</b>${F.how}</p>`), node("ul", "", X.map((k) => `<li><i style="background:${DO[k].c}">${DO[k].m}</i><span><b>${DO[k].n}</b>${plain(k)}</span></li>`).join(""))); info.scrollTop = 0; };
  let first = null; for (const id of L) { const met = r.foes[id] !== undefined, b = node("button", met ? "" : "un"); b.type = "button"; b.ariaLabel = met ? YOKAI[id].name : "まだ会っていない妖怪"; b.append(faceNode(id, 66, 66, 1, met ? YOKAI[id].col : "#2a1a22"), node("span", "", met ? YOKAI[id].name : "？")); if (BOSS.includes(id)) b.append(node("i", "", "主")); if (met) { b.onclick = () => pick(id, b); first ||= [id, b]; } else b.disabled = true; grid.append(b); }
  box.append(top, grid, info); if (first) pick(...first); else info.append(node("p", "ye", "まだ1体も会っていない。旅に出れば増える")); document.body.append(box); return box;
}
