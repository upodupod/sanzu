// 道連れの戦い以外の画面: 寄り道、秘宝選び、待ち、旅の終わり
import { CHARM, def } from "./oni-core.js";
import * as M from "./michi-core.js";
import * as R from "./michi-road.js";
import { CAST } from "./cast.js";
import { faceNode } from "./leaders.js";
import { GOLD, INK, RED } from "./punk.js";
import { $, el, fee, ofu, rank, rays, relic, ring, wait } from "./oni-table.js";
import { colOf, nmOf, tap } from "./michi-table.js";
import * as V from "./oni-sheets.js";
import { sfx } from "./sound.js";

const blaze = (g, x, y, w, h, t, k) => { for (const [s, c] of [[1, "#c30d26"], [0.72, "#ff7a1a"], [0.42, "#ffd21f"]]) { const a = Math.sin(t * 5 + k) * w * 0.12, b = Math.sin(t * 7.3 + k * 2) * w * 0.1; g.fillStyle = c; g.beginPath(); g.moveTo(x - w * s, y); g.quadraticCurveTo(x - w * s * 1.1, y - h * s * 0.55, x + a * s, y - h * s * (1 + Math.sin(t * 6 + k) * 0.06)); g.quadraticCurveTo(x + w * s * 1.1 + b, y - h * s * 0.5, x + w * s, y); g.fill(); } };
// 寄り道の絵
const VIEW = {
  fire(g, W, H, t) { const x = W * 0.72, y = H * 0.86, s = Math.min(W * 0.3, H * 0.42), q = g.createRadialGradient(x, y - s * 0.6, 0, x, y - s * 0.6, s * 3); q.addColorStop(0, "rgba(255,140,40,.55)"); q.addColorStop(1, "rgba(60,8,16,0)"); g.fillStyle = "#1a070d"; g.fillRect(0, 0, W, H); g.fillStyle = q; g.fillRect(0, 0, W, H); g.save(); g.translate(x, y); for (const a of [-0.35, 0.3, -0.08]) { g.save(); g.rotate(a); g.fillStyle = INK; g.fillRect(-s * 0.8, -s * 0.12, s * 1.6, s * 0.22); g.fillStyle = "#5a2a14"; g.fillRect(-s * 0.74, -s * 0.08, s * 1.48, s * 0.13); g.restore(); } g.restore(); blaze(g, x, y - s * 0.08, s * 0.5, s * 1.7, t, 0); g.fillStyle = "#ffb31a"; for (let i = 0; i < 12; i++) { const k = (t * 0.35 + i / 12) % 1; g.globalAlpha = 1 - k; g.beginPath(); g.arc(x + Math.sin(i * 5 + t) * s * 0.5, y - k * s * 2.8, 2.6 * (1 - k) + 0.8, 0, 7); g.fill(); } g.globalAlpha = 1; },
  shop(g, W, H, t) { g.fillStyle = "#160a24"; g.fillRect(0, 0, W, H); const x = W * 0.72, y = H * 0.16, w = W * 0.5, h = H * 0.44; const q = g.createRadialGradient(x, H * 0.62, 0, x, H * 0.62, W * 0.55); q.addColorStop(0, "rgba(255,190,90,.62)"); q.addColorStop(1, "rgba(22,10,36,0)"); g.fillStyle = q; g.fillRect(0, 0, W, H); g.fillStyle = INK; g.fillRect(x - w * 0.56, y - 12, w * 1.12, 12); ["闇", "市", "", ""].forEach((s, i) => { const n = w / 4, a = x - w / 2 + i * n, d = Math.sin(t * 1.4 + i * 0.7) * 5; g.fillStyle = i % 2 ? "#5a2a8a" : "#6d35a6"; g.beginPath(); g.moveTo(a + 1, y); g.lineTo(a + n - 1, y); g.lineTo(a + n - 2 + d, y + h); g.lineTo(a + 2 + d, y + h); g.fill(); }); g.fillStyle = "#fff6e4"; g.textAlign = "center"; g.font = `${Math.min(h * 0.5, w * 0.34)}px Fude,Goth`; g.fillText("闇", x - w * 0.24, y + h * 0.66); g.fillText("市", x + w * 0.22, y + h * 0.66); for (const a of [-0.62, 0.62]) { const lx = x + w * a, ly = y + h * 0.4 + Math.sin(t * 1.2 + a) * 3; g.fillStyle = RED; g.beginPath(); g.ellipse(lx, ly, 15, 21, 0, 0, 7); g.fill(); g.fillStyle = GOLD; g.beginPath(); g.ellipse(lx, ly, 7, 12, 0, 0, 7); g.fill(); g.fillStyle = INK; g.fillRect(lx - 9, ly - 23, 18, 5); g.fillRect(lx - 9, ly + 18, 18, 5); } },
  event(g, W, H, t) { g.fillStyle = "#04130f"; g.fillRect(0, 0, W, H); const x = W * 0.72, y = H * 0.5; g.fillStyle = "#0b2a22"; for (let i = 0; i < 7; i++) { const a = W * (0.36 + i * 0.11); g.beginPath(); g.moveTo(a - 11, H); g.lineTo(a - 4, 0); g.lineTo(a + 5, 0); g.lineTo(a + 13, H); g.fill(); } const blink = t % 4.3 > 4.1 ? 0.12 : 1; for (const s of [-1, 1]) { g.save(); g.translate(x + s * 26, y); g.scale(1, blink); g.fillStyle = "#19e0a8"; g.beginPath(); g.ellipse(0, 0, 17, 11, s * 0.35, 0, 7); g.fill(); g.fillStyle = INK; g.beginPath(); g.ellipse(Math.sin(t * 0.8) * 5, 0, 4, 9, 0, 0, 7); g.fill(); g.restore(); } for (let i = 0; i < 5; i++) { const a = t * 0.5 + i * 1.7, px = x + Math.cos(a) * W * 0.24, py = y + Math.sin(a * 1.3) * H * 0.3; g.fillStyle = "rgba(25,224,168,.25)"; g.beginPath(); g.arc(px, py, 13, 0, 7); g.fill(); g.fillStyle = "#c8ffe9"; g.beginPath(); g.arc(px, py, 5, 0, 7); g.fill(); } },
};
// 2人の返事の印。割れた時は、くじの札を出す
const seal2 = (e, pick, two, send) => {
  for (const g of e.querySelectorAll("[data-v]")) { const v = +g.dataset.v; $(".vt", g)?.remove(); g.classList.toggle("sel", pick[0] === v); if (!two && pick[0] !== v) continue; const d = el("div", "vt"); if (pick[0] === v) d.append(el("i", "a", two ? "自分" : "決定")); if (two && pick[1] === v) d.append(el("i", "b", "相棒")); if (d.children.length) g.append(d); }
  const n = $(".nt2", e), split = two && pick[0] >= 0 && pick[1] >= 0 && pick[0] !== pick[1]; if (!n) return; n.textContent = ""; if (split) { const b = el("button", "btn g s", "意見が割れた<small>くじで決める</small>"); tap(b, () => { if (b.done) return; b.done = 1; sfx("lift"); send({ t: "lot" }); }); n.append(b); } else n.append(el("p", "tx dim", !two ? "" : pick[0] >= 0 ? "相棒を待っている" : "2人が同じものを選んだら決まり"));
};
// くじ。2つの間を行ったり来たりして止まる
const lot = async (e, v, p) => { const A = p.map((x) => e.querySelector(`[data-v="${x}"]`)); for (let n = 0; n < 7; n++) { const w = n === 6 ? p.indexOf(v) : n % 2; A.forEach((b, k) => b?.classList.toggle("sel", k === w)); sfx("tick", { rate: 1 + n * 0.07, gap: 1 }); await wait(70 + n * 18); } sfx("lock"); await wait(200); };
const hpOf = (K) => { const h = el("span", "hp2"); h.put = (K) => (h.innerHTML = `命 <b>${K.life}</b>/${K.max}`); h.put(K); return h; };

// 秘宝を1つ選ぶ。2人で1つ
export function trove(q, K, two, bag, send) {
  const e = V.open("rew st tv"), c = el("canvas", "full"), p = el("div", "pan"), hp = hpOf(K), top = el("div", "top", `<h2>${q.L.length > 1 ? "秘宝を1つ" : "秘宝"}</h2>`); e.append(c, p); V.film(c, (g, W, H, t) => { g.fillStyle = "#0b0507"; g.fillRect(0, 0, W, H); g.save(); g.translate(W / 2, H * 0.2); g.rotate(t * 0.12); for (let i = 0; i < 14; i++) { g.rotate((Math.PI * 2) / 14); g.fillStyle = i % 2 ? "#4a0b18" : "#6b1020"; g.beginPath(); g.moveTo(0, 0); g.lineTo(-W * 0.16, -W * 1.2); g.lineTo(W * 0.16, -W * 1.2); g.fill(); } g.restore(); const k = g.createLinearGradient(0, H * 0.16, 0, H * 0.46); k.addColorStop(0, "rgba(11,5,7,0)"); k.addColorStop(1, "#0b0507"); g.fillStyle = k; g.fillRect(0, 0, W, H); });
  top.append(hp); p.append(top, el("p", "tx", `${q.first ? "旅のはじまりの餞別。" : ""}秘宝は2人で1つ。旅の終わりまで効く`.replace("2人で1つ。", two ? "2人で1つ。" : "")));
  q.L.forEach((k, i) => { const D = def(k), b = el("button", "pick r" + D.r); b.dataset.v = i; b.style.animation = `gdr .3s ${i * 0.07}s both`; b.append(relic(k), el("div", "", `${rank(D.r)}<b>${D.n}</b><p>${D.t}</p>${fee(D)}`)); tap(b, () => { sfx("lift"); send({ t: "trove", v: i }); }); p.append(b); });
  p.append(el("div", "nt2"), V.tools(e, bag)); const mark = (k) => seal2(e, k, two, send); mark(q.pick || [-1, -1]); return { mark, lot: (v, k) => lot(e, v, k), life: hp.put };
}
// 手に入れた秘宝の見せ場
export async function prize(k) { const D = def(k), e = el("div", "pz2"); e.append(relic(k), el("b", "", D.n), el("p", "", D.t)); if (D.b) e.append(el("p", "bad", D.b)); $("#game").parentNode.append(e); sfx("reveal"); const x = innerWidth / 2, y = innerHeight * 0.42; rays(x, y, GOLD, 260, 0.6); ring(x, y, GOLD, 130, 14); await wait(1150); e.animate([{ opacity: 1 }, { opacity: 0 }], 160).onfinish = () => e.remove(); }

// 寄り道。焚き火、闇市、怪しい気配
export function stop(q, K, me, two, bag, send) {
  const e = V.open("rew st"), c = el("canvas", "full"), p = el("div", "pan"), D = R.NODE[q.k], E = q.k === "event" && R.EVENT[q.ev], h = E || q.done ? 0.62 : 0.4; // h: 絵の高さ
  e.append(c, p); V.film(c, (g, W, H, t) => { g.save(); g.beginPath(); g.rect(0, 0, W, H * h); g.clip(); VIEW[q.k](g, W, H * h, t); const k = g.createLinearGradient(0, H * h * 0.6, 0, H * h); k.addColorStop(0, "rgba(11,5,7,0)"); k.addColorStop(1, "#0b0507"); g.fillStyle = k; g.fillRect(0, 0, W, H * h); g.restore(); g.fillStyle = "#0b0507"; g.fillRect(0, H * h - 1, W, H); });
  let sure = null; const hp = hpOf(K), top = el("div", "top", `<h2>${E ? E.n : D.n}</h2>`); top.append(hp); p.append(top); const list = el("div", "scr sl"), fin = (v) => { if (e.done) return; e.done = 1; sfx(v === "no" ? "tick" : "gold"); send({ t: "stop", v }); }, life = (K, rel) => { hp.put(K); if (rel === undefined) $(".rl", e)?.remove(); };
  const go = el("button", "btn", "選べ"); go.disabled = true; tap(go, () => sure?.go()); const row = (v, a, b, c2, dis) => { const r = el("button", "pick r1"); r.append(...a, el("div", "", b), ...(c2 ? [el("em", "cst", c2)] : [])); r.disabled = !!dis; tap(r, () => { if (sure === r) return fin(v); sure = r; [...e.querySelectorAll(".pick")].forEach((x) => x.classList.toggle("on", x === r)); go.disabled = false; go.textContent = "これにする"; sfx("lift"); }); r.go = () => fin(v); return r; };
  if (q.done) { p.append(el("p", "tx", "相棒を待っている"), V.tools(e, bag)); return { mark() {}, life: hp.put }; }
  if (E) { p.append(el("p", "tx", E.s)); E.a.forEach(([a, b], i) => { const r = el("button", "pick r1 ev", ""); r.dataset.v = i; r.append(el("div", "", `<b>${a}</b><p>${b}</p>`)); tap(r, () => { sfx("lift"); send({ t: "stop", v: i }); }); p.append(r); }); p.append(el("div", "nt2"), V.tools(e, bag)); const mark = (k) => seal2(e, k, two, send); mark(q.pick || [-1, -1]); return { mark, lot: (v, k) => lot(e, v, k), life: hp.put }; }
  const charm = (k, lv, up) => { const C = CHARM[k]; return `${rank(C.r)}<b>${C.n}${lv ? `<span class="tagw">Lv${lv}→${lv + 1}</span>` : ""}</b><p>${def(k, me.id, up).t}</p>${fee(C)}`; };
  if (q.k === "fire") {
    const ban = K.rel.includes("keppan"), L = R.trains({ ch: [...me.ch], lv: me.lv }), nap = Math.min(K.max - K.life, R.nap({ max: K.max, p: two ? [{}, {}] : [{}] })); p.append(el("p", "tx", two ? "1人1つずつ。2人とも休んでもよい" : "どちらか1つ")); list.append(row("rest", [el("span", "zz", "火")], `<b>休む</b><p>${ban ? "血判状の代償で休めない" : nap ? `命${K.life}→${K.life + nap}` : "命はもう満タン"}${K.rel.includes("hibachi") && !ban ? " お守り1つLv+1" : ""}</p>`, "", ban));
    for (const k of L) { const lv = me.lv[k] || 1; list.append(row(k, [ofu(k, "span", lv + 1)], charm(k, lv, lv + 1))); } if (ban && !L.length) list.append(row("no", [], "<b>先へ進む</b><p>鍛えられるお守りもない</p>")); p.append(list, V.tools(e, bag), go);
  } else {
    p.append(el("p", "tx", two ? "お代は2人の命から。1人1つまで" : "お代は命で払う")); for (const k of q.L) { const lv = me.ch.has(k) ? me.lv[k] || 1 : 0, n = R.COST[CHARM[k].r], r = row(k, [ofu(k, "span", CHARM[k].v ? lv + 1 : 0)], charm(k, lv, lv + 1), "命-" + n, K.life <= n); r.className = "pick r" + CHARM[k].r; list.append(r); }
    if (q.rel) { const D = def(q.rel), n = R.COSTR[D.r], r = row("rel", [relic(q.rel)], `${rank(D.r)}<b>${D.n}<span class="tagw">秘宝</span></b><p>${D.t}</p>${fee(D)}`, "命-" + n, K.life <= n); r.className = "pick rl r" + D.r; list.prepend(r); } const no = el("button", "btn k", "買わない"), r = el("div", "row"); tap(no, () => fin("no")); r.append(no, go); p.append(list, V.tools(e, bag), r);
  }
  return { mark() {}, life };
}
// 相棒を待つ間
export function idle(s, bag, sub = "") { const e = V.open("low"), p = el("div", "pan", `<h2>${s}</h2>${sub ? `<p class="tx">${sub}</p>` : ""}`); if (bag) p.append(V.tools(e, bag)); e.append(p); return { el: e }; }
// 旅の終わり
export function ending(m, me, names, send) {
  V.champ(m.won ? me : m.foe, m.won); const e = $(".ov", V.over), p = el("div", "pan end"), two = m.who.length > 1; p.append(el("h1", "", m.won ? "道の主を討った" : `${nmOf(m.foe)}に敗れた`)); if (two) { const f = el("div", "duo"); m.who.forEach((id, i) => { const d = el("div"); d.append(faceNode(id, 64, 60, 1, CAST[id].col), el("b", "", names[i] || "")); f.append(d); }); p.append(f); }
  p.append(el("p", "tx", `${m.won ? `残りの命 <b>${m.left}</b>` : `<b>${m.step + 1}</b>段目まで登った`}　たおした敵 <b>${m.down}</b><br>最大の一撃 <b>${m.big}</b>${m.bn ? `（${m.bn}）` : ""}`)); if (m.rel?.length) { const r = el("div", "rr"); for (const k of m.rel) r.append(relic(k)); p.append(r); }
  const r = el("div", "row"), a = el("button", "btn", "もう一度"), b = el("button", "btn k", "部屋へ"); tap(a, () => { sfx("lock"); a.disabled = true; send({ t: "start", game: "michi" }); }); tap(b, () => { sfx("tick"); send({ t: "lobby" }); }); r.append(a, b); p.append(r); e.append(p);
}
