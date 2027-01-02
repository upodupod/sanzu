// 道連れの戦い以外の画面: 寄り道、秘宝選び、待ち、旅の終わり
import { CHARM, MARK, def } from "./oni-core.js";
import * as M from "./michi-core.js";
import * as R from "./michi-road.js";
import { CAST } from "./cast.js";
import { Fighter, faceNode } from "./leaders.js";
import { GOLD } from "./punk.js";
import { $, calm, el, fee, lone, ofu, rank, rays, relic, ring, slip, wait } from "./oni-table.js";
import { colOf, nmOf, tap } from "./michi-table.js";
import * as V from "./oni-sheets.js";
import { sfx } from "./sound.js";
import { EVENT, apart, opts, words } from "./michi-event.js";
import { scene } from "./michi-scene.js";
import { badge, choose, plain } from "./michi-deep.js";
import { brag, rule, today } from "./michi-day.js";
import { DAI } from "./daitengu.js";
import { Kit } from "./scene/kit.js";
import { te } from "./scene/hako.js";
import { scenic } from "./oni-stage.js";
import { big } from "./mark/pic.js";
import { portrait } from "./cut.js";
import { give } from "./spare.js";

// 2人の返事の印。割れた時は、くじの札を出す
export const seal2 = (e, pick, two, send, free) => { // free: 別々に選べる
  for (const g of e.querySelectorAll("[data-v]")) { const v = +g.dataset.v; $(".vt", g)?.remove(); g.classList.toggle("sel", pick[0] === v); if (!two && pick[0] !== v) continue; const d = el("div", "vt"); if (pick[0] === v) d.append(el("i", "a", two ? "自分" : "決定")); if (two && pick[1] === v) d.append(el("i", "b", "相棒")); if (d.children.length) g.append(d); }
  const n = $(".nt2", e), split = two && !free && pick[0] >= 0 && pick[1] >= 0 && pick[0] !== pick[1]; if (!n) return; n.textContent = ""; if (split) { const b = el("button", "btn g s", "意見が割れた<small>くじで決める</small>"); tap(b, () => { if (b.done) return; b.done = 1; sfx("lift"); send({ t: "lot" }); }); n.append(b); } else n.append(el("p", "tx dim", !two ? "" : pick[0] >= 0 ? "相棒を待っている" : free ? (pick[1] >= 0 ? "相棒は決めた" : "1人ずつ選ぶ。別々でいい") : "2人が同じものを選んだら決まり"));
};
// くじ。2つの間を行ったり来たりして止まる
const lot = async (e, v, p) => { const A = p.map((x) => e.querySelector(`[data-v="${x}"]`)); for (let n = 0; n < 7; n++) { const w = n === 6 ? p.indexOf(v) : n % 2; A.forEach((b, k) => b?.classList.toggle("sel", k === w)); sfx("tick", { rate: 1 + n * 0.07, gap: 1 }); await wait(70 + n * 18); } sfx("lock"); await wait(200); };
const hpOf = (K) => { const h = el("span", "hp2"); h.put = (K) => (h.innerHTML = `命 <b>${K.life}</b>/${K.max}`); h.put(K); return h; };

// 餞別をくれる大天狗。(x,y) は足もと、h は背の高さ。立体の用意ができるまでは2Dの絵。入れかわりは光で隠す
const giver = () => {
  const bank = new Map(), R = DAI.ropes(), { sin } = Math; let was, lit = -1; for (let i = 0; i < 30; i++) for (const q of [...R.h, ...R.b]) q.step(-24, -240, 2.6, 0.03, 0);
  return (g, x, y, h, t) => {
    const w = h * 1.34, z = h * 0.00214, on = portrait(g, x - w / 2, y - h * 0.964, w, h, t, 2); if (was === false && on) lit = t; was = on;
    if (!on) { const k = new Kit(g, bank, Math.min(2, z * 2)); k.time = t; k.at(x, y, 0, () => DAI.draw(k, { lean: sin(t * 0.6) * 0.05, arm: 0.1 + sin(t * 0.8) * 0.12, crouch: 0.12, head: sin(t * 0.7) * 0.12, br: sin(t * 1.6), rage: 0, mouth: t % 6 < 1.4 ? 1 : 0 }, R, t, 0.066), z); }
    const a = lit < 0 ? 0 : 1 - (t - lit) / 0.5; if (a > 0) { const c = g.createRadialGradient(x, y - h * 0.5, 0, x, y - h * 0.5, h * 0.7); c.addColorStop(0, `rgba(255,236,190,${a})`); c.addColorStop(1, "rgba(255,150,60,0)"); g.fillStyle = c; g.fillRect(x - h, y - h * 1.2, h * 2, h * 1.6); }
  };
};
// 短い動きの間だけ、毎こま描く。ふだんは film の秒15回
const dash = (c, ms, draw) => { const end = performance.now() + ms, go = (t) => { const w = c.clientWidth; if (!c.isConnected) return; if (w && c.width > 300) { const g = c.getContext("2d"), z = c.width / w; g?.setTransform(z, 0, 0, z, 0, 0); g.clearRect(0, 0, w, c.clientHeight); try { draw(g, w, c.clientHeight, t / 1000); } catch (e) { slip(e); } } if (t < end) requestAnimationFrame(go); }; requestAnimationFrame(go); };
// 秘宝を1つ選ぶ。2人で1つ。絵は scene/hako.js。浮いている秘宝を押しても選べる
export function trove(q, K, two, bag, send) {
  const e = V.open("rew st tv"), c = el("canvas", "full"), p = el("div", "pan"), hp = hpOf(K), top = el("div", "top", `<h2>${q.first ? "大天狗の餞別" : q.L.length > 1 ? "秘宝を1つ" : "秘宝"}</h2>`), S = { L: q.L, R: q.L.map((k) => def(k).r), sel: -1, pal: -1, gone: -1, still: calm, art: big, mid: q.first && giver() }, draw = (g, w, h, t) => ((S.w = w), scene(g, w, h, t, q.first ? "sen" : "hako", S)); e.append(c, p);
  const paint = view(c, p, draw), move = (ms) => (calm ? view(c, p, draw) : dash(c, ms, paint)), pick = (i) => { if (!q.L[i]) return; sfx("lift"); send({ t: "trove", v: i }); }, at = (i) => { const o = S.spot?.[i], r = c.getBoundingClientRect(), z = c.width / r.width; return o && [r.left + o[0] / z, r.top + o[1] / z, o[2] / z]; };
  top.append(hp); p.append(top, el("p", "tx", `${q.first ? "秘宝を1つ選ぶ。" : "秘宝は"}旅の終わりまで効く`));
  q.L.forEach((k, i) => { const D = def(k), b = el("button", "pick r" + D.r); b.dataset.v = i; b.style.animation = `gdr .3s ${i * 0.07}s both`; b.append(relic(k), el("div", "", `${rank(D.r)}<b>${D.n}</b><p>${D.t}</p>${fee(D)}`)); tap(b, () => pick(i)); p.append(b); });
  c.addEventListener("click", (v) => { S.t0 -= 1; let n = -1, m = 1.1; q.L.forEach((_, i) => { const o = at(i), d = o ? Math.hypot(v.clientX - o[0], v.clientY - o[1]) / (o[2] * 0.55) : 9; if (d < m) { m = d; n = i; } }); pick(n); });
  const mark = (k) => { seal2(e, k, two, send); S.sel = k[0]; S.pal = two && k[1] !== k[0] ? k[1] : -1; move(320); }; if (two) e.classList.add("tv2"); p.append(el("div", "nt2"), V.tools(e, bag)); mark(q.pick || [-1, -1]); move(900); if (!q.first) sfx("find", { vol: 0.5 });
  e.take = (k) => { const i = q.L.indexOf(k), o = at(i); S.gone = i; S.sel = -1; return o; }; return { mark, lot: async (v, k) => { await lot(e, v, k); S.sel = v; move(300); }, life: hp.put };
}
// 手に入れた秘宝の見せ場。選んだ時は箱の上から飛んでくる。押せば飛ばす
export async function prize(k) {
  const D = def(k), from = V.over.lastElementChild?.take?.(k), e = el("div", "pz2"), c = el("canvas", "full"), t = el("div", "", `<b>${D.n}</b><p>${D.t}</p>${D.b ? `<p class="bad">${D.b}</p>` : ""}`), S = { k, r: D.r, from, art: big, still: calm, end: from ? 0.72 : 1.3 }; e.append(c, t); $("#game").parentNode.append(e); sfx("find"); const ms = (S.end + 0.2) * 1000, z = Math.min(2, devicePixelRatio || 1); c.width = c.clientWidth * z; c.height = c.clientHeight * z; t.style.animation = calm ? "none" : `pzt ${ms}ms both`;
  dash(c, calm ? 0 : ms, (g, w, h, t) => te(g, w, h, t, S)); await Promise.race([wait(ms), new Promise((ok) => e.addEventListener("pointerup", ok, { once: true }))]); e.remove();
}

// 出来事の答えの中身。命の増減に色、はじめて見る札には説明を添える
export const tint = (s) => s.replace(/次の敵の命-\d+%|命(?:の上限)?\+\d+/g, "<i class=gd>$&</i>").replace(/(?<!敵の)命(?:の上限)?-\d+/g, "<i class=bad>$&</i>");
const flat = (L) => L.flatMap((x) => (x[0] === "odds" ? flat([...x[2], ...x[3]]) : x[0] === "lots" ? [["mix", "fuku"], ["mix", "bin"]] : [x])), aid = (L) => [...new Set(flat(L).map((x) => (x[0] === "mix" ? `${M.KA[x[1]].n} ${M.KA[x[1]].t}` : x[0] === "mark" ? `${MARK[x[1]].n} ${MARK[x[1]].t}` : x[0] === "relic" ? "秘宝 旅の終わりまで効く" : "")).filter(Boolean))].map((s) => `<small class="aid">${s}</small>`).join("");
// 絵の置き場。縦は板の上まで、横は板の左まで
export const view = (c, p, draw, lo = 0.3) => { const paint = (g, W, H, t) => { const wide = W > H * 1.2, w = wide ? p.offsetLeft + 20 : W, h = wide ? H : Math.max(H * lo, p.offsetTop + 22); g.fillStyle = "#0b0507"; g.fillRect(0, 0, W, H); g.save(); g.beginPath(); g.rect(0, 0, w, h); g.clip(); draw(g, w, h, t); g.restore(); const k = wide ? g.createLinearGradient(w - 60, 0, w, 0) : g.createLinearGradient(0, Math.min(h - 56, p.offsetTop - 16), 0, h); k.addColorStop(0, "rgba(11,5,7,0)"); k.addColorStop(1, "#0b0507"); g.fillStyle = k; g.fillRect(0, 0, w + 1, h + 1); }; V.film(c, paint); return paint; };
function event(q, K, two, bag, send) {
  const E = EVENT[q.ev], ids = K.p.filter((x) => !x.out).map((x) => x.id), free = apart(q.ev, ids), all = two && !free, L = opts(q.ev, ids, q.n), e = V.open("rew st evt"), c = el("canvas", "full"), p = el("div", "pan"), hp = hpOf(K), top = el("div", "top", `<h2>${E.n}</h2>`); e.append(c, p);
  view(c, p, (g, w, h, t) => scene(g, w, h, t, q.ev, ids));
  top.append(hp); p.append(top, el("p", "tx sy", q.n ? `${q.n}回おわった。まだ続ける?` : E.s)); if (E.step) { const h = el("div", "stp"); E.step.forEach((_, i) => h.append(el("i", i < q.n ? "ok" : i === q.n ? "on" : "", i + 1))); p.append(h); } L.forEach(([a, x, , risk], v) => { const D = x.find((y) => y[0] === "lots"), own = E.who?.[1] === a && (free ? ids.slice(0, 1) : ids).find((id) => id.split(":")[0] === E.who[0]), d = el("button", "pick ev " + (own ? "own2" : "r1")); d.dataset.v = v; if (own) { d.append(faceNode(own, 46, 54, 0.9)); d.style.setProperty("--r", colOf(own)); } d.append(el("div", "", `<b>${a}</b><p>${q.n && !x.length ? "ここまでの分を持ち帰る" : tint(words(x, all))}</p>${risk ? `<p class="bad">${Math.round(risk * 100)}%で外れ ${words(E.lose[0], all)}</p>` : ""}${aid(x)}${D ? `<small class="aid">${D[1].map(([w, y]) => `${words(y, all)} ${w}%`).join(" / ")}</small>` : ""}`)); tap(d, () => { sfx("lift"); send({ t: "stop", v, n: q.n }); }); p.append(d); });
  p.append(el("div", "nt2"), V.tools(e, bag)); const mark = (k) => seal2(e, k, two, send, free); mark(q.pick || [-1, -1]); return { mark, lot: (v, k) => lot(e, v, k), life: hp.put };
}
// 出来事の結果。押すか少し待つと先へ進む
export async function result(q, K, scr) {
  scr?.life?.(K); const e = el("div", "rs " + (q.good < 0 ? "bad" : "")), d = el("div", "", `<h2>${q.s}</h2>`); q.W.forEach((w, i) => { const l = el("p", "", tint(w)); l.style.animationDelay = 0.16 + i * 0.13 + "s"; d.append(l); }); if (q.mate) { const m = el("div", "mt"); m.append(faceNode(K.p[1].id, 40, 46, 0.9), el("div", "", `<b>相棒 ${q.mate.a}</b><span>${tint(q.mate.W.join(" ") || "何も起きない")}</span>`)); d.append(m); } d.append(el("small", "", "画面を押して先へ")); e.append(d); V.over.append(e); sfx(q.good < 0 ? "nagare" : "gold");
  const x = innerWidth / 2, y = innerHeight * 0.4; if (q.good >= 0) { rays(x, y, GOLD, 240, 0.45); ring(x, y, GOLD, 120, 12); } await wait(260); await Promise.race([new Promise((r) => e.addEventListener("pointerdown", r, { once: true })), wait(1500 + (q.W.length + (q.mate ? 1.5 : 0)) * 700)]); e.remove();
}
// 寄り道。焚き火と闇市
export function stop(q, K, me, two, bag, send) {
  if (q.k === "event") return event(q, K, two, bag, send);
  const e = V.open("rew st evt"), c = el("canvas", "full"), p = el("div", "pan"), D = R.NODE[q.k]; e.append(c, p); const who = K.p.filter((x) => !x.out).map((x) => x.id); view(c, p, (g, w, h, t) => scene(g, w, h, t, q.k === "fire" ? "takibi" : "yami", who), 0.4);
  let sure = null; const hp = hpOf(K), top = el("div", "top", `<h2>${D.n}</h2>`); top.append(hp); p.append(top); const list = el("div", "scr sl"), fin = (v) => { if (e.done) return; e.done = 1; sfx(v === "no" ? "tick" : q.k === "shop" ? "coin" : v === "rest" ? "heal" : "up"); send({ t: "stop", v }); }, life = (K, rel) => { hp.put(K); if (rel === undefined) $(".rl", e)?.remove(); };
  const go = el("button", "btn", "選べ"); go.disabled = true; tap(go, () => sure?.go()); const row = (v, a, b, c2, dis) => { const r = el("button", "pick r1"); r.append(...a, el("div", "", b), ...(c2 ? [el("em", "cst", c2)] : [])); r.disabled = !!dis; tap(r, () => { if (sure === r) return fin(v); sure = r; [...e.querySelectorAll(".pick")].forEach((x) => x.classList.toggle("on", x === r)); go.disabled = false; go.textContent = "これにする"; sfx("lift"); }); r.go = () => fin(v); return r; };
  if (q.done) { p.append(el("p", "tx", "相棒を待っている"), V.tools(e, bag)); return { mark() {}, life: hp.put }; }
  const charm = (k, lv, up) => { const C = CHARM[k]; return `${rank(C.r)}<b>${C.n}${lv ? `<span class="tagw">Lv${lv}→${lv + 1}</span>` : ""}${lone(C)}</b><p>${def(k, me.id, up).t}</p>${fee(C)}`; };
  if (q.k === "fire") {
    const ban = K.rel.includes("keppan"), L = R.trains({ ch: [...me.ch], lv: me.lv }), nap = Math.min(K.max - K.life, R.nap({ max: K.max, deep: K.deep, p: two ? [{}, {}] : [{}] })); p.append(el("p", "tx", !L.length && !ban ? "鍛えられるお守りなし" : two ? "1人1つずつ。2人とも休んでもよい" : "休むか鍛えるか 1つだけ")); list.append(row("rest", [el("span", "zz", "火")], `<b>休む</b><p>${ban ? "血判状の代償で休めない" : nap ? `命${K.life}→${K.life + nap}` : "命はもう満タン"}${K.rel.includes("hibachi") && !ban ? " お守り1つLv+1" : ""}</p>`, "", ban));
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
// got: 討った時の記録 {open 新しく開いた深さ, seal 印が付いたか, top 今日の最高か}、host: 深さを選べる人か
export function ending(m, me, names, send, got, host) {
  V.champ(m.won ? me : m.foe, m.won, 1); const e = $(".ov", V.over), p = el("div", "pan end"), two = m.who.length > 1; p.append(el("h1", "", m.won ? "三途を踏破" : `${nmOf(m.foe)}に敗れた`), el("div", "dpw", badge(m.deep, m.day))); if (two) { const f = el("div", "duo"); m.who.forEach((id, i) => { const d = el("div"); d.append(faceNode(id, 64, 60, 1, CAST[id].col), el("b", "", names[i] || "")); f.append(d); }); p.append(f); }
  p.append(el("p", "tx", `${m.won ? `残りの命 <b>${m.left}</b>` : `<b>${R.place(m.step)}</b>まで登った`}　たおした敵 <b>${m.down}</b><br>最大の一撃 <b>${m.big}</b>${m.bn ? `（${m.bn}）` : ""}`)); if (m.rel?.length) { const r = el("div", "rr"); for (const k of m.rel) r.append(relic(k)); p.append(r); }
  if (got?.open) { const D = M.DEEP[got.open - 1], o = el("div", "dop", `<h3>${got.open}丁目が開いた</h3><p><i>${D.m}</i><b>${D.n}</b>${D.t}</p>`); p.append(o); setTimeout(() => o.isConnected && sfx("up"), 1900); } else if (got?.seal) p.append(el("p", "tx", `${CAST[me.split(":")[0]].name}に踏破の印`));
  if (m.day) p.append(el("ul", "dls dyl", rule(m.day)), ...(got?.top ? [el("p", "tx top1", "今日の最高記録")] : []));
  const on = !m.day && got && host && m.deep < M.DEEPS, r = el("div", "row"), a = el("button", "btn", on ? `${m.deep + 1}丁目へ` : "もう一度"), b = el("button", "btn k", "部屋へ"); tap(a, () => { sfx("lock"); a.disabled = true; if (on) { choose(m.deep + 1); send({ t: "set", deep: m.deep + 1 }); } if (m.day && host) send({ t: "set", day: today() }); send({ t: "start", game: "michi" }); }); tap(b, () => { sfx("tick"); send({ t: "lobby" }); }); r.append(a, b); if (m.day) { const c = el("button", "btn g", "結果を送る"); tap(c, async () => { sfx("tick"); const text = brag(m, location.origin); try { if (navigator.share) await navigator.share({ text }); else { await navigator.clipboard.writeText(text); c.textContent = "コピーした"; } } catch {} }); p.append(c); } p.append(r); e.append(p);
}
// 層の入口。場所の絵と、奥で待つ主。押せばすぐ消える。gift: 前の層を越えたごほうび
const DOOR = ["yoko", "sanzu", "cho"];
export async function floor(fl, boss, gift) {
  const F = M.FLOOR[fl], e = el("div", "fl"), c = el("canvas"), man = new Fighter(boss), t0 = performance.now(), over = () => { away(e); setTimeout(() => give(man.c), 400); }; e.style.setProperty("--c", F.c); e.append(c, el("div", "fn", `<small>${F.no}の層</small><h2>${F.n}</h2><p>奥で待つ主 <b>${nmOf(boss)}</b></p>${gift ? `<p class="g">${gift}</p>` : ""}`)); $("#game").parentNode.append(e); sfx("gate"); let last = t0;
  const draw = (t) => { if (!e.isConnected) return; requestAnimationFrame(draw); try { paint(t); } catch (x) { slip(x); } }, paint = (t) => { const W = e.clientWidth, H = e.clientHeight, z = Math.min(2, devicePixelRatio || 1), k = Math.min(1, (t - t0) / 420), q = 1 - (1 - k) ** 3, wide = W > H * 1.2, g = c.getContext("2d"), d = Math.min(0.05, (t - last) / 1000); last = t; if (c.width !== Math.round(W * z)) { c.width = Math.round(W * z); c.height = Math.round(H * z); } g.setTransform(z, 0, 0, z, 0, 0);
    g.save(); const s = 1.16 - 0.1 * q; g.translate(W / 2, H * 0.3); g.scale(s, s); g.translate(-W / 2, -H * 0.3); scenic(g, DOOR[fl], W, H); g.restore(); const S = wide ? H / 400 : Math.min(W / 400, H / 760); man.draw(g, W * (wide ? 0.72 : 0.5) + (1 - q) * W * 0.5, H * (wide ? 0.98 : 0.6), S, false, d, { rim: F.c, rimw: 8 }); };
  requestAnimationFrame(draw); setTimeout(() => man.act("cast"), 480); await Promise.race([wait(2100), new Promise((ok) => setTimeout(() => tap(e, () => { sfx("tick"); ok(); }), 200))]); over();
}
// 画面をふさぐ絵を消す。動きの終わりの合図に頼らず、時間で必ず外す
const away = (e, ms = 150) => { e.style.pointerEvents = "none"; e.animate?.([{ opacity: 1 }, { opacity: 0 }], { duration: ms, fill: "forwards" }); setTimeout(() => e.remove(), ms); };
// はじめて会う妖怪の紹介。技と戦い方の2つだけ。押せばすぐ消える
export async function greet(id, two) {
  const F = M.FOE[id], X = [F.x], e = el("div", "nw"), p = el("div", "", `<small>はじめての妖怪</small><h2>${nmOf(id)}</h2>`); e.style.setProperty("--c", colOf(id)); for (const x of X) { const D = M.DO[x]; p.append(el("p", "ws", `<i style="background:${D.c}">${D.m}</i><span><b>${D.n}</b>${plain(x, two)}</span>`)); }
  p.append(el("p", "wh", `<b>戦い方</b>${F.how}`), el("p", "wt2", "画面を押して先へ")); const f = el("div", "wf"); f.append(faceNode(id, 116, 116, 1, colOf(id))); e.append(f, p); $("#game").parentNode.append(e); await Promise.race([wait(5200), new Promise((ok) => setTimeout(() => tap(e, () => { sfx("tick"); ok(); }), 250))]); away(e);
}
