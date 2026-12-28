// 力を選ぶ画面。魂撃ち・奈落はじき・罠の道で共通
import { made } from "./shared.js";
import * as snd from "./sound.js";
export const $ = (id) => document.getElementById(id), el = (t, c, s) => { const e = document.createElement(t); if (c) e.className = c; if (s !== undefined) e.textContent = s; return e; };
export const plus = (c, k) => (k ? { ...c, [k]: (c[k] || 0) + 1 } : c);
export class Picker {
  // cards, combo: 力の一覧。demo(c, add, alone): 動く見本。tag(id): 札の左上の印。miss: 2つ取れる理由
  constructor(o) { Object.assign(this, o); this.close(); }
  close() { this.key = ""; this.demos = []; }
  draw(now) { for (const [cv, d] of this.demos) d.draw(cv, now); }
  // c: いまの力、m: 届いた選択肢、head: 自分の一覧の先頭に出す印
  show(key, col, c, m, pick, head) {
    const k = JSON.stringify([key, m.offer, m.picks]), box = $("pick"), { cards, combo } = this; if (k === this.key) return; this.key = k; this.demos = [];
    const list = el("div", "list"), title = el("h2", "", m.picks ? (m.two ? (m.picks === 2 ? `${this.miss}2つ取れる` : "あと1つ取る") : "1つ取って強くなる") : "いまのあなた"); box.style.setProperty("--c", col);
    const fresh = (id) => made(combo, plus(c, id)).find((q) => combo[q].need.includes(id) && !made(combo, c).includes(q));
    for (const [n, id] of m.offer.entries()) {
      const b = el("button"), cv = el("canvas"), tx = el("span"), f = fresh(id), t = this.tag?.(id); b.type = "button"; if (t) tx.append(el("i", ...t)); tx.append(el("b", "", cards[id].name)); if (c[id]) tx.append(el("small", "", `${c[id] + 1}つ目でもっと強く`)); if (f) { tx.append(el("u", "", `合体「${combo[f].name}」`), el("small", "", combo[f].text)); b.className = "gold"; } b.append(cv, tx); this.demos.push([cv, this.demo(c, id)]);
      b.onclick = () => { if (b.disabled) return; list.querySelectorAll("button").forEach((x) => (x.disabled = x !== b)); b.classList.add("got"); b.onclick = null; f ? snd.live() : snd.item(); navigator.vibrate?.(20); setTimeout(() => pick(n), 180); }; list.append(b);
    }
    if (!m.picks) { const cv = el("canvas", "wide"); list.append(cv, el("p", "", "ほかの人が選ぶのを待っています")); this.demos.push([cv, this.demo(c, null, true)]); }
    const mine = el("p", "mine"); if (head) mine.append(el("span", "cls", head)); for (const id in c) mine.append(el("span", "", cards[id].name + (c[id] > 1 ? `×${c[id]}` : ""))); for (const f of made(combo, c)) mine.append(el("span", "gold", combo[f].name)); box.replaceChildren(title, list, mine); box.hidden = false;
  }
}
