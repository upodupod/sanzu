// 道連れ・山札組の戦い以外の画面: 札選び、山札の一覧、捨てる、焚き火、闇市、出来事、役と敵の説明、結末
import { BLUE, CUP, HIKARI, ISC, KASU, KIND, RED, TAN, TANE, nameOf } from "./oni-core.js";
import * as M from "./kumi-core.js";
import * as R from "./kumi-road.js";
import { CAST } from "./cast.js";
import { faceNode } from "./leaders.js";
import { $, big, el, fee, mini, mix, ofu, rank, relic, wait } from "./oni-table.js";
import { HUE, tap } from "./michi-table.js";
import { colOf, kindOf, nmOf, pic } from "./kumi-table.js";
import { scene } from "./michi-scene.js";
import { seal2, tint, view } from "./michi-ui.js";
import * as V from "./oni-sheets.js";
import { sfx } from "./sound.js";

/* ---- 札とお守りの部品 ---- */
const short = (id) => id.split(":")[0], RC = ["", "#a8988c", "#6fb0ff", "#ffd21f"];
const thin = ([c, x]) => ({ c, x: x || "", m: c >> 2, b: 0, k: 0, v: 0 }); // 山札の1枚 [絵柄, 札効果] を戦いと同じ形へ
export function card(k, w) { const e = big(pic(k), w), F = k.x && k.x !== "nise" && M.FX[k.x]; e.style.setProperty("--u", w / 56 + "px"); if (w < 46) e.classList.add("sm"); if (F) { e.classList.add("mk"); e.style.setProperty("--mc", mix(F.c, 0.72)); $(".in", e).append(el("span", "st", `<b>${F.m}</b><i>${k.x === "tsumi" ? `斬+${F.v + k.v}` : F.s}</i>`)); } return e; }
export function amulet(k, tag = "span") { const C = M.CHARM[k], e = C.g ? el(tag, "of", C.g) : ofu(k, tag); if (C.g) { e.style.setProperty("--f", "#7dffd8"); e.dataset.c = k; } e.style.setProperty("--r", RC[C.r]); return e; }
const titleOf = M.titleOf, costs = (D) => (D.b ? `<p class="cost"><i>代償</i>${D.b}</p>` : "");
// この札の入る役
const SET = { isc: ISC, aka: RED, ao: BLUE, tsuki: [28, CUP], hana: [8, CUP] };
const rolesOf = (k) => { if (k.x === "nise") return []; const b = M.bitsOf(k), L = []; if (b & HIKARI) L.push("sanko"); for (const y in SET) if (SET[y].includes(k.c)) L.push(y); if (b & TANE) L.push("tane"); if (b & TAN) L.push("tan"); if (b & KASU) L.push("kasu"); return L.map((y) => M.YAKU[y].n); };
const about = (k) => { const F = M.FX[k.x]; return F ? `<p>${F.t}</p>${costs(F)}` : ""; };
// 短く押せば選ぶ、長く押せば大きく見る
function press2(e, pick, see) { let t = 0, long = 0; e.addEventListener("pointerdown", () => { long = 0; clearTimeout(t); t = setTimeout(() => { long = 1; see(); }, 430); }); for (const k of ["pointerup", "pointercancel", "pointerleave", "pointermove"]) e.addEventListener(k, (v) => (k !== "pointermove" || Math.hypot(v.movementX, v.movementY) > 6) && clearTimeout(t)); return tap(e, () => (long ? (long = 0) : pick())); }
// 札1枚を大きく見る
export function zoom(k, where = "") {
  const e = V.open("", true), z = el("div", "zoom"), w = Math.min(190, innerHeight * (innerWidth > innerHeight * 1.2 ? 0.46 : 0.27)), F = M.FX[k.x], r = rolesOf(k); z.append(card(k, w), el("h2", "", titleOf(k)));
  z.append(el("p", "tx", k.x === "nise" ? "どの札とも合わない<br>場に出せば消える" : `${k.m + 1}月の${kindOf(k)}${k.m !== k.c >> 2 ? "<br>月が化けている" : ""}${r.length ? `<br>入る役 ${r.join("・")}・月揃い` : ""}`)); if (F && k.x !== "nise") z.append(el("p", "tx", `札効果 <b style="font:400 22px Fude;color:${F.c}">${F.n}</b><br>${F.t}${k.v ? `<br>いま斬り+${F.v + k.v}` : ""}`), ...(F.b ? [el("div", "tx", costs(F))] : [])); if (k.k) z.append(el("p", "tx", `焼き入れ この戦いの間 斬り+${k.k}`)); if (where) z.append(el("p", "tx", where)); z.append(el("p", "dim", "画面を押して戻る")); e.append(z); sfx("pick"); tap(e, () => V.shut(e));
}
export const tools = (L) => { const r = el("div", "tools"); for (const [n, s, f] of L) { const b = el("button", "btn k", `${n}<small>${s}</small>`); tap(b, f); r.append(b); } return r; };
const hpOf = (K) => { const h = el("span", "hp2"); h.put = (K) => (h.innerHTML = `命 <b>${K.life}</b>/${K.max}`); h.put(K); return h; }, top = (s, K) => { const t = el("div", "top", `<h2>${s}</h2>`); if (K) { t.hp = hpOf(K); t.append(t.hp); } return t; };

/* ---- 札選びとお守り選び ---- */
// 4枚の中から n 枚まで。答えは選んだ番号の並び
export function draft(q, K, bar, o = {}) {
  return new Promise((ok) => {
    const e = V.open("rew many dr"), p = el("div", "pan"), on = []; p.append(top(q.first ? "旅のはじめに" : "札をもらう", K), el("p", "tx", `${o.heal ? `${o.heal}　` : ""}<b>${q.n}枚まで</b> 自分の山札に加わる`));
    const go = el("button", "btn", ""), rows = q.L.map((c, i) => { const k = thin(c), r = R.rareOf(...c), b = el("button", "pick r" + r); b.append(card(k, 50), el("div", "", `${rank(r)}<b>${titleOf(k)}</b><small class="kn">${k.m + 1}月 ${kindOf(k)}</small>${about(k) || `<p class="dim">${rolesOf(k).slice(0, 3).join("・")}に入る</p>`}`)); press2(b, () => { const n = on.indexOf(i); if (n >= 0) on.splice(n, 1); else { if (on.length >= q.n) on.shift(); on.push(i); } sfx("lift"); put(); }, () => zoom(k)); p.append(b); return b; });
    const put = () => { rows.forEach((b, i) => b.classList.toggle("on", on.includes(i))); go.textContent = on.length ? `${on.length}枚もらう` : "見送る"; go.classList.toggle("k", !on.length); }; put(); tap(go, () => { if (e.done) return; e.done = 1; sfx(on.length ? "up" : "tick"); go.disabled = true; ok([...on]); }); const foot = el("div", "row"); foot.append(go); p.append(bar(e), foot); e.append(p); sfx("deal");
  });
}
// お守りを1つ。答えはお守りの名か null
export function charm(q, K, bar) {
  return new Promise((ok) => {
    const e = V.open("rew"), p = el("div", "pan"); let on = null; p.append(top("お守りを1つ", K), el("p", "tx", "自分だけが持つ。この旅の間ずっと効く")); const go = el("button", "btn", ""), rows = q.L.map((k) => { const C = M.CHARM[k], b = el("button", "pick r" + C.r); b.append(amulet(k), el("div", "", `${rank(C.r)}<b>${C.n}</b><p>${C.t}</p>${fee(C)}`)); tap(b, () => { on = on === k ? null : k; sfx("lift"); put(); }); p.append(b); return [k, b]; }), put = () => { for (const [k, b] of rows) b.classList.toggle("on", on === k); go.textContent = on ? "これにする" : "見送る"; go.classList.toggle("k", !on); };
    put(); tap(go, () => { if (e.done) return; e.done = 1; sfx(on ? "up" : "tick"); go.disabled = true; ok(on); }); const foot = el("div", "row"); foot.append(go); p.append(bar(e), foot); e.append(p); sfx("find", { vol: 0.6 });
  });
}
/* ---- 山札から選ぶ。捨てる、札効果を付ける、写す ---- */
const WORK = { cut: ["札を捨てる", (q) => `${q.n}枚まで選ぶ`, (n) => `${n}枚捨てる`, "捨てない"], ink: [0, (q) => `${M.FX[q.x].t}　<b>${q.n}枚まで</b>`, (n) => `${n}枚に付ける`, "付けない"], dup: ["札を写す", () => "同じ札がもう1枚増える", () => "この札を写す", "写さない"] };
export function pick(q, K, bar, keep, o = {}) {
  return new Promise((ok) => {
    const [name, sub, yes, no] = WORK[q.k], D = K.p[0].deck, e = V.open("rew dk2", keep), p = el("div", "pan"), g = el("div", "scr dg"), on = [], most = q.k === "cut" ? Math.min(q.n, D.length - R.FEWEST) : q.n, go = el("button", "btn", ""), info = el("p", "tx un", ""); p.append(top(name || `「${M.FX[q.x].n}」を付ける`, K), el("p", "tx", most < 1 ? `山札は${R.FEWEST}枚より減らせない` : o.sub || sub(q)));
    const A = R.sorted(D), B = A.map(({ c, x, n }) => { const k = thin([c, x]), bad = q.k === "ink" && (!R.inkable(q.x, c) || x === "nise"), b = el("button", "dc"); b.append(card(k, 54)); b.disabled = bad; press2(b, () => { const i = on.indexOf(n); if (i >= 0) on.splice(i, 1); else { if (most < 1) return sfx("no"); if (on.length >= most) on.shift(); on.push(n); } sfx("lift"); put(k); }, () => zoom(k)); g.append(b); return [n, b]; });
    const put = (k) => { for (const [n, b] of B) b.classList.toggle("on", on.includes(n)); go.textContent = on.length ? yes(on.length) : o.no || no; go.classList.toggle("k", !on.length); info.innerHTML = k ? `<b>${titleOf(k)}</b>${k.x && k.x !== "nise" ? `「${M.FX[k.x].n}」${M.FX[k.x].t}` : `${k.m + 1}月 ${kindOf(k)}`}${q.k === "ink" && k.x ? "<i>札効果は入れかわる</i>" : ""}` : `山札 ${D.length}枚　長押しで大きく見る`; }; put();
    tap(go, () => { if (e.done) return; e.done = 1; sfx(on.length ? (q.k === "cut" ? "fire" : "up") : "tick"); if (keep) V.shut(e); ok([...on]); }); const foot = el("div", "row"); foot.append(go); p.append(g, info, ...(bar ? [bar(e)] : []), foot); e.append(p);
  });
}

/* ---- 一覧 ---- */
// 山札とお守り。戦いの間は、札がいまどこにあるかで分ける
export function kit(o, i = 0) {
  const { K, G } = o, P = K.p[i], e = V.open("", true), p = el("div", "pan"), s = el("div", "scr"), b = el("button", "btn", "とじる"); p.style.maxHeight = "94%"; s.style.flex = "1"; p.append(el("h2", "", "山札とお守り"));
  if (K.p.filter((q) => q && !q.out).length > 1) { const g = el("div", "seg"); ["自分", "相棒"].forEach((n, k) => { const x = el("button", k === i ? "on" : "", n); tap(x, () => { if (k !== i) { V.shut(e); kit(o, k); } }); g.append(x); }); p.append(g); }
  const grid = (L) => { const g = el("div", "dg"); for (const k of L) { const c = el("button", "dc"); c.append(card(k, 48)); tap(c, () => zoom(k)); g.append(c); } return g; }, sec = (n, L, note = "") => L.length && s.append(el("h3", "sec", `${n} <small>${L.length}枚${note}</small>`), grid(L)), by = (L) => R.sorted(L.map((k) => [k.c, k.x])).map(({ n }) => L[n]);
  if (G) { const g = G.p[i], all = Object.keys(G.C).map(Number).filter((u) => G.C[u].i === i), busy = new Set([...g.hand, ...g.field, ...g.disc, ...G.cap, ...G.gone, ...G.p.flatMap((q) => [...q.hand, ...q.field])]), of = (L) => by(L.map((u) => G.C[u])); sec("山札に残り", of(all.filter((u) => !busy.has(u))), " 並びは分からない"); sec("使い終わり", of(g.disc), " 山札が尽きたらまぜ直し"); sec("取り札", of(G.cap), " 2人のもの".slice(0, K.p[1] && !K.p[1].out ? 9 : 0)); sec("手札", of(g.hand)); sec("場", of(g.field)); sec("もう戻らない", of(G.gone)); } else sec("山札", by(P.deck.map(thin)));
  const U = M.ULT[short(P.id)], d = el("div", "ln"); d.append(faceNode(P.id, 44, 50, 1, colOf(P.id)), el("div", "", `<b>奥義 ${U.n}</b><p>${U.t}</p>`)); s.append(el("h3", "sec", nmOf(P.id)), d);
  s.append(el("h3", "sec", `お守り <small>${P.ch.length}</small>`)); for (const k of P.ch) { const C = M.CHARM[k], d = el("div", "ln"); d.append(amulet(k), el("div", "", `<b>${C.n}${rank(C.r, "s")}</b><p>${C.t}</p>${fee(C)}`)); s.append(d); } if (!P.ch.length) s.append(el("p", "tx dim", "まだなし。強敵・主・宝箱・闇市で手に入る"));
  s.append(el("h3", "sec", `秘宝 <small>2人で1つ</small>`.replace("2人で1つ", K.p[1] && !K.p[1].out ? "2人で1つ" : K.rel.length))); for (const k of K.rel) { const D = M.RELIC[k], d = el("div", "ln"); d.append(relic(k), el("div", "", `<b>${D.n}${rank(D.r, "s")}</b><p>${D.t}</p>`)); s.append(d); } if (!K.rel.length) s.append(el("p", "tx dim", "まだなし"));
  tap(b, () => { sfx("tick"); V.shut(e); }); p.append(s, b); e.append(p); sfx("pick");
}
// 役と技。G があれば進み具合も出る
const FACES = { sanko: [0, 8, 28, 40, 44], isc: ISC, aka: RED, ao: BLUE, tsuki: [28, CUP], hana: [8, CUP], tane: [4, 12, 16, 20], tan: [5, 13, 17, 25], zoro: [24, 25, 26, 27], kasu: [2, 6, 10, 14, 18, 22] };
export function yaku(G, focus) {
  const e = V.open("", true), p = el("div", "pan"), s = el("div", "scr"), b = el("button", "btn", "とじる"), A = G && M.progress(G); p.style.maxHeight = "94%"; s.style.flex = "1"; p.append(el("h2", "", "役と技"), el("p", "tx", "そろった瞬間に技が出る。取り札は2人で1つ".replace("。取り札は2人で1つ", G?.p[1] ? "。取り札は2人で1つ" : ""))); let at = null;
  for (const y in M.YAKU) { const Y = M.YAKU[y], [n, m, L] = A?.[y] || [0, 0, []], own = L.map((u) => G.C[u].c), d = el("div", "yk y2" + (A && n === m - 1 ? " near" : "") + (y === focus ? " fc" : "")), set = ["isc", "aka", "ao", "tsuki", "hana"].includes(y), c = el("div", "c"); for (const f of set ? FACES[y] : own.length ? own.slice(0, 7) : FACES[y].slice(0, 4)) c.append(mini(f, A && !(set ? own.includes(f) : own.length) ? "no" : "")); d.append(el("div", "n", `${Y.n}<small>${m && y !== "sanko" ? Y.s.replace(/\d+(?=枚$)/, m) : Y.s}</small>`), c, el("div", "s", A ? `<b>${Math.min(n, m)}</b>/${m}` : ""), el("p", "w", `${G ? M.wordOf(G, y) : Y.t.replace("#", Y.v)}${Y.big ? "" : "<small>こいこい不可</small>"}`)); s.append(d); if (y === focus) at = d; }
  s.append(el("p", "tx dim", "2倍の時 青短は次の番の狙いも消す。花見酒の出せる札は+2")); tap(b, () => { sfx("tick"); V.shut(e); }); p.append(s, b); e.append(p); at?.scrollIntoView({ block: "center" }); sfx("pick");
}
// 敵1体の技と、いま続いている状態
const mark = (x) => { const D = M.DO[x]; return el("div", "ln dm2", `<i style="background:${D.c}">${D.m}</i><div><b>${D.n}</b><p>${D.s}</p><p class="ok">${D.ok}</p></div>`); };
const skills = (id) => [...new Set([...M.FOE[id].L, ...(M.FOE[id].R || [])].flat().map((q) => q[2]).filter(Boolean))];
export function foe(G, i, states) {
  const f = G.foes[i], F = M.FOE[f.id], e = V.open("", true), p = el("div", "pan"), s = el("div", "scr"), b = el("button", "btn", "とじる"), h = el("div", "ln"); p.style.maxHeight = "94%"; h.append(faceNode(f.id, 62, 66, 1, colOf(f.id)), el("div", "", `<b>${F.t}</b><p>${F.how}</p>`)); const t = top(nmOf(f.id)); t.append(el("span", "hp2", `命 <b>${f.life}</b>/${f.max}`)); p.append(t); s.append(h); const X = skills(f.id); if (X.length) s.append(el("h3", "sec", "赤い数字に付く印"), ...X.map(mark)); if (F.R) s.append(el("p", "tx", "命が半分を切ると狙いが重くなる"));
  const L = states(G).filter((q) => q[4] === i || q[4] === undefined); if (L.length) { s.append(el("h3", "sec", "いま")); for (const [m, , c, t] of L) s.append(el("div", "ln dm2", `<i style="background:${c}">${m}</i><div><p>${t}</p></div>`)); } tap(b, () => { sfx("tick"); V.shut(e); }); p.append(s, b); e.append(p); sfx("pick");
}
// はじめて会う妖怪
export async function greet(id) {
  const F = M.FOE[id], e = el("div", "nw"), p = el("div", "", `<small>はじめての妖怪</small><h2>${nmOf(id)}</h2>`); e.style.setProperty("--c", colOf(id)); for (const x of skills(id)) { const D = M.DO[x]; p.append(el("p", "ws", `<i style="background:${D.c}">${D.m}</i><span><b>${D.n}</b>${D.s}</span>`)); } p.append(el("p", "wh", `<b>戦い方</b>${F.how}`), el("p", "wt2", "画面を押して先へ")); const f = el("div", "wf"); f.append(faceNode(id, 116, 116, 1, colOf(id))); e.append(f, p); $("#game").parentNode.append(e); await Promise.race([wait(5200), new Promise((ok) => setTimeout(() => tap(e, () => { sfx("tick"); ok(); }), 250))]); e.style.pointerEvents = "none"; e.animate?.([{ opacity: 1 }, { opacity: 0 }], { duration: 150, fill: "forwards" }); setTimeout(() => e.remove(), 150);
}
// 戦闘ログ。D: 番ごとの {n, rows: [{i, s: [文], hp}]}
export function log(D) { D = D.map((d) => ({ n: d.n, rows: d.rows.filter((r) => r.s.length) })).filter((d) => d.rows.length); const e = V.open("", true), p = el("div", "pan"), s = el("div", "scr"), b = el("button", "btn", "とじる"); p.style.maxHeight = "94%"; s.style.flex = "1"; for (const d of [...D].reverse()) { s.append(el("h3", "sec", `${d.n}番`)); for (const r of d.rows) s.append(el("p", "lg2 i" + r.i, `<b>${r.i === 2 ? "敵" : r.i ? "相棒" : "自分"}</b><span>${r.s.join(" ")}</span>${r.hp ? `<em>${r.hp}</em>` : ""}`)); } if (!D.length) s.append(el("p", "tx dim", "まだ何も起きていない")); tap(b, () => { sfx("tick"); V.shut(e); }); p.append(el("h2", "", "戦闘ログ"), s, b); e.append(p); sfx("pick"); }

/* ---- 寄り道 ---- */
const who = (K) => K.p.filter((x) => x && !x.out).map((x) => x.id), place = (key, K, cls, lo) => { const e = V.open("rew st evt " + cls), c = el("canvas", "full"), p = el("div", "pan"); e.append(c, p); const ids = who(K); view(c, p, (g, w, h, t) => scene(g, w, h, t, key, ids), lo); return [e, p]; };
// 1つ選んで「これにする」。row(値, 左の絵, 中身, 右の字, 押せない)
function chooser(e, fin) { let sure = null; const go = el("button", "btn", "選べ"); go.disabled = true; tap(go, () => sure && fin(sure.v)); const row = (v, a, b, c, dis) => { const r = el("button", "pick r1"); r.v = v; r.append(...a, el("div", "", b), ...(c ? [el("em", "cst", c)] : [])); r.disabled = !!dis; tap(r, () => { if (sure === r) return fin(v); sure = r; for (const x of e.querySelectorAll(".pick")) x.classList.toggle("on", x === r); go.disabled = false; go.textContent = "これにする"; sfx("lift"); }); return r; }; return { go, row }; }
export function fire(q, K, bar, send) {
  const [e, p] = place("takibi", K, "", 0.4), two = who(K).length > 1, fin = (v) => { if (e.done) return; e.done = 1; sfx(v === "rest" ? "heal" : "fire"); send({ t: "stop", v }); }, { go, row } = chooser(e, fin), nap = Math.min(K.max - K.life, R.nap({ ...K, p: K.p })), t = top("焚き火", K), n = K.p[0].deck.length, l = el("div", "scr sl"); p.append(t, el("p", "tx", two ? "1人1つずつ。2人とも休んでもよい" : "どちらか1つ")); l.append(row("rest", [el("span", "zz", "休")], `<b>休む</b><p>${nap ? `命${K.life}→${K.life + nap}` : "命はもう満タン"}</p>`), row("cut", [el("span", "zz", "焼")], `<b>札を焼く</b><p>${n > R.FEWEST ? "いらない札を3枚まで捨てる" : `山札は${R.FEWEST}枚より減らせない`}</p>`, "", n <= R.FEWEST)); p.append(l, bar(e), go); return { mark() {}, life: t.hp.put };
}
export function shop(q, K, bar, send) {
  const [e, p] = place("yami", K, "km", 0.3), w = q.w, D = K.p[0].deck, t = top("闇市", K), l = el("div", "scr sl"), fin = async (v) => { if (e.done) return; e.done = 1; if (v === "cut") { const a = await pick({ k: "cut", n: 1 }, K, null, true, { sub: `命-${R.CUT}で1枚捨てる`, no: "やめる" }); if (!a.length) return void (e.done = 0); sfx("coin"); return send({ t: "stop", v, a: a[0] }); } sfx(v === "no" ? "tick" : "coin"); send({ t: "stop", v: v === "no" ? v : v[0], ...(v !== "no" && { a: v[1] }) }); }, { go, row } = chooser(e, fin);
  p.append(t, el("p", "tx", `お代は${who(K).length > 1 ? "2人の" : ""}命。いくつでも買える`)); w.L.forEach((c, i) => { if (!c) return; const k = thin(c), r = R.rareOf(...c), n = R.COST[r], b = row(["card", i], [card(k, 42)], `${rank(r)}<b>${titleOf(k)}</b><small class="kn">${k.m + 1}月 ${kindOf(k)}</small>${about(k)}`, "命-" + n, K.life <= n); b.className = "pick r" + r; l.append(b); });
  for (const k of w.ch) { const C = M.CHARM[k], n = R.COSTC[C.r], b = row(["charm"], [amulet(k)], `${rank(C.r)}<b>${C.n}<span class="tagw">お守り</span></b><p>${C.t}</p>${fee(C)}`, "命-" + n, K.life <= n); b.className = "pick r" + C.r; l.append(b); }
  l.append(row("cut", [el("span", "zz", "捨")], `<b>札を1枚捨てる</b><p>${D.length > R.FEWEST ? "何度でも" : `山札は${R.FEWEST}枚より減らせない`}</p>`, "命-" + R.CUT, K.life <= R.CUT || D.length <= R.FEWEST)); const no = el("button", "btn k", "店を出る"), r = el("div", "row"); tap(no, () => fin("no")); r.append(no, go); p.append(l, bar(e), r); return { mark() {}, life: t.hp.put };
}
// 出来事の答えで起きることを文に
const ODD = { top: "極の札", fine: "上の札", foe: "札" }, half = (n, two) => (two ? Math.sign(n) * Math.round(Math.abs(n) / 2) : n), sgn = (n) => (n > 0 ? "+" : "") + n;
const words = (L, two) => L.map(([k, a, b, c]) => (k === "hp" ? `命${sgn(half(a, two))}` : k === "max" ? `命の上限${sgn(half(a, two))}` : k === "draft" ? `${ODD[a]} ${b}枚から${c}枚` : k === "charm" ? "お守り 3つから1つ" : k === "cut" ? `札を${a}枚まで捨てる` : k === "ink" ? `札${b}枚に「${M.FX[a].n}」` : k === "dup" ? "札を1枚写す" : k === "junk" ? `偽札${a}枚が山札に` : `${Math.round(a * 100)}%で ${words(b, two)}　外れ ${words(c, two)}`)).join("　"), hints = (L) => L.flatMap(([k, a]) => (k === "ink" ? [`${M.FX[a].n} ${M.FX[a].t}`] : k === "junk" ? [`偽札 ${M.FX.nise.t}`] : [])).map((s) => `<small class="aid">${s}</small>`).join("");
export function event(q, K, bar, send) {
  const E = R.EVENT[q.ev], two = who(K).length > 1, [e, p] = place(q.ev, K, "", 0.3), t = top(E.n, K); p.append(t, el("p", "tx sy", E.s)); E.a.forEach(([a, x], v) => { const d = el("button", "pick ev r1"); d.dataset.v = v; d.append(el("div", "", `<b>${a}</b><p>${tint(words(x, two))}</p>${hints(x)}`)); tap(d, () => { if (e.done) return; e.done = 1; d.classList.add("on"); sfx("lift"); send({ t: "stop", v }); }); p.append(d); }); p.append(el("div", "nt2"), bar(e)); seal2(e, [-1, -1], two, send, true); return { mark() {}, life: t.hp.put };
}
/* ---- 結末 ---- */
export function ending(m, me, names, send) {
  V.champ(m.won ? me : m.foe, m.won, 1); const e = $(".ov", V.over), p = el("div", "pan end"), two = m.who.length > 1; p.append(el("h1", "", m.won ? "一の層を突破" : `${nmOf(m.foe)}に敗れた`)); if (two) { const f = el("div", "duo"); m.who.forEach((id, i) => { const d = el("div"); d.append(faceNode(id, 64, 60, 1, CAST[short(id)].col), el("b", "", names[i] || "")); f.append(d); }); p.append(f); }
  p.append(el("p", "tx", `${m.won ? `残りの命 <b>${m.left}</b>` : `<b>${m.step + 1}</b>/${R.LAST + 1}マスまで登った`}　たおした敵 <b>${m.down}</b><br>最大の一撃 <b>${m.big}</b>${m.bn ? `（${m.bn}）` : ""}　山札 <b>${m.deck.join("・")}</b>枚`)); if (m.rel?.length) { const r = el("div", "rr"); for (const k of m.rel) r.append(relic(k)); p.append(r); }
  const r = el("div", "row"), a = el("button", "btn", "もう一度"), b = el("button", "btn k", "部屋へ"); tap(a, () => { sfx("lock"); a.disabled = true; send({ t: "start", game: "kumi" }); }); tap(b, () => { sfx("tick"); send({ t: "lobby" }); }); r.append(a, b); p.append(r); e.append(p);
}
export const say = (id) => { const U = M.ULT[id]; return `<b>${U.n}</b>${U.t}<br>得意札 ${M.GIFT[id].map(([c, x]) => nameOf(c) + (x ? `「${M.FX[x].n}」` : "")).join("・")}`; };
export { HUE, KIND };
