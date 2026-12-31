// 道連れの画面の部品: 敵の予告、相棒の札、放つかこいこいか、分かれ道、寄り道、結果
import { CHARM, HOME, def, facing, lvOf, nameOf } from "./oni-core.js";
import * as M from "./michi-core.js";
import * as R from "./michi-road.js";
import { CAST } from "./cast.js";
import { Fighter, faceNode } from "./leaders.js";
import { GOLD, INK, RED } from "./punk.js";
import { scenic } from "./oni-stage.js";
import { $, L, S, calm, clan, el, emblem, fee, mini, node, ofu, rank, sign, wait } from "./oni-table.js";
import * as V from "./oni-sheets.js";
import { sfx } from "./sound.js";

export const tap = (e, f) => { e.addEventListener("click", (v) => { v.stopPropagation(); f(v); }); return e; };
const who = (id) => CAST[id.split(":")[0]], KM = { 1: 2, 2: 13, 4: 4, 8: 0 }; // 防ぐ札の見本
export const HOWTO = [["目的", "命は2人で1つ。敵を3体たおして最後の羅刹に勝てば道の終わり"], ["1回の流れ", "2人が手札を1枚ずつ出す。順番は自由。声をかけ合って決める。1人の時は2枚出す"], ["敵の予告", "左上の数字が次の攻撃。「盾」の印の札を取るたび弱まる。0まで減らせば攻撃もおまけも起きない"], ["放つ", "取った札は2人の分。役ができたら放てる。文×倍率だけ敵の命が減る。敵の次の行動も止まる。放った人のお守りが効く"], ["こいこい", "倍率+1で続ける。敵は予告どおりに動く。次からの攻撃も強くなる。2人の時は両方が選んだら成立"], ["渡す", "1局に1回だけ手札を1枚相棒に渡せる。札を選んで「渡す」"], ["流れ", "役なしで手札が尽きたら配り直し。次の局は倍率+1から"], ["育てる", "敵をたおすたびお守りが増える。札効果は2人で共有。いらないカスを山札から外すこともできる"], ["続き", "分かれ道に着くたび記録。途中でやめてもロビーの「続きから」で再開"]];

/* ---- 戦いの台に足すもの ---- */
const side = $(".side.foe"), box = el("div", "act"), bar = el("div", "ehp", "<i></i><u></u>"), pal = el("button", "palb"); side.append(box, bar); $("#game").append(pal); for (const e of [box, bar, pal]) e.hidden = true;
export const palTag = pal;
export function dressTable(on) { $("#game").classList.toggle("co", on); box.hidden = bar.hidden = !on; if (!on) { pal.hidden = true; $("#feed").style.right = ""; } }
export function layout() {
  const G = S.G; if (!G?.co) return; const u = L.u, ex = Math.max(0, 27 - L.ox), two = !!G.p[2] && !G.p[2].out; box.style.cssText = `left:${8 * u + ex}px;top:${6 * u}px;width:${206 * u - ex}px;height:${L.foe.h - 20 * u}px`; bar.style.cssText = `right:${64 * u}px;bottom:${5 * u}px;width:${84 * u}px;height:${8 * u}px`;
  L.mw = 128 * u; L.mh = [L.W - 5 * u - L.mw / 2, L.ny - 14.5 * u]; pal.hidden = !two; pal.style.cssText = `right:${5 * u}px;top:${L.ny - 29 * u}px;width:${L.mw}px;height:${29 * u}px`; $("#feed").style.right = (two ? 9 * u + L.mw : 5 * u) + "px";
}
export const nudge = (a) => pal.animate(a === "hurt" ? [{ transform: "none" }, { transform: "translateX(-7%)", offset: 0.25 }, { transform: "none" }] : [{ transform: "none" }, { transform: "scale(1.14)", offset: 0.3 }, { transform: "none" }], { duration: 300, easing: "ease-out" });
// 相棒の手札は見えない所に置く。千里の「覗き穴」があれば左上に並ぶ
export function placeMate(G, ms) {
  const p = G.p[2], u = L.u, [x, y] = L.mh || [0, 0], put = S.co.put, E = [L.W * 0.8, L.foe.h * 0.45]; for (const c of [...G.cut, ...G.gone]) put(c, ...E, 0.01, 0, 0, false, ms); if (!p) return;
  p.hand.forEach((c, i) => (G.see ? put(c, L.W * 0.5 - (p.hand.length - 1) * 8 * u + i * 16 * u, L.foe.h + 1 * u, 0.36, 0, 32 + i, true, ms) : put(c, x, y, 0.05, 0, 1, false, ms)));
}
// 敵の予告。攻撃の数字、防ぐ札、おまけ
let shown = ""; const say = (a) => `${M.DO[a.x].n}<em>${M.DO[a.x].s.replace("#", a.v)}</em>`;
export function forecast(G, state = "") {
  const a = G.act, f = G.foe; $("i", bar).style.width = (f.life / f.max) * 100 + "%"; $("u", bar).style.width = (f.life / f.max) * 100 + "%"; if (!a) { box.className = "act none"; box.textContent = ""; shown = ""; return; }
  const k = [a.n, a.was, a.k, a.x, state].join(), zero = !a.n, big = a.was >= 18 ? " big" : ""; if (k === shown) return; shown = k; box.className = "act" + (zero ? " zero" : big) + (state ? " " + state : ""); box.textContent = "";
  box.append(el("div", "h", `<b>${state === "off" ? "止めた" : zero ? "防いだ" : "次の攻撃"}</b><strong>${zero || state === "off" ? 0 : a.n}</strong>${a.was !== a.n || state === "off" ? `<s>${state === "off" ? a.n || a.was : a.was}</s>` : ""}`)); const d = el("div", "g", `<i>盾</i><span>${M.KD[a.k]}<em>1枚で-${a.per}</em></span>`); d.prepend(mini(KM[a.k])); box.append(d); if (a.x) box.append(el("div", "x", say(a))); if (f.bone) box.append(el("div", "bn", `骨の盾 次に放つ痛み-${f.bone}`));
}
export const boxAt = () => { const r = ($("strong", box) || box).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
export const boxHit = () => $("strong", box)?.animate([{ transform: "scale(1.9)", color: "#7dffd8" }, { transform: "none" }], { duration: 260, easing: "ease-out" });
// 防げる札と糸のかかった札の印
export function marks(G) { const a = G.act, on = new Set(a?.n && !G.over ? [...G.field, ...G.p[0].hand] : []); for (let c = 0; c < 48; c++) { const e = node(c); if (!e) return; e.classList.toggle("gd", on.has(c) && !!(S.co.bits(c, G.p[0]) & a.k)); e.classList.toggle("web", G.web.includes(c) && G.field.includes(c)); } }
// 相棒の札。いま何をしているか。手札を選んでいる間は「渡す」になる
export function tag(G, st, give) {
  const p = G.p[2]; if (!p) return; const k = [p.id, st, give].join(); if (pal.dataset.k === k) return; pal.dataset.k = k; pal.className = "palb p-" + (give ? "give" : st); pal.textContent = ""; pal.append(faceNode(p.id, 40, 36, 1, who(p.id).col), el("b", "", give ? "相棒に渡す" : { think: "考え中", done: "出した", pick: "選んでいる", talk: "相談中" }[st] || "相棒")); pal.setAttribute("aria-label", give ? "選んだ札を相棒に渡す" : "相棒の強化を見る");
}
export function bubble(s) { $("#game").querySelector(".bub.pal")?.remove(); const b = el("div", "bub pal", s); b.style.cssText = `right:${20 * L.u}px;top:${L.ny - 64 * L.u}px`; $("#game").append(b); setTimeout(() => b.remove(), 1700); }

// 放つか、こいこいか。2人とも同じ画面を見る。放つのは1人の決定でよい
export function decide(G, q, send) {
  const e = V.open("low deci"), p = el("div", "pan"), w = M.score(G, 0), m = G.p[2] && !G.p[2].out ? M.score(G, 2) : null, f = G.foe, a = G.act, left = Math.max(0, f.life - w.hit), kill = !left, ys = el("div", "chips"); for (const y of w.L) ys.append(el("div", "y", `<b>${y.n}</b> ${y.pts}文`));
  for (const [k, n, v] of [...w.plus.map(([n, v, k]) => [k, n, sign(v) + "文"]), ...w.xs.slice(1).map(([n, v, k]) => [k, n, "倍率+" + v])]) { const d = el("div", "z"); d.append(emblem(k, CHARM[k] ? lvOf(G.p[0], k) : 0), el("span", "", `${n} <b>${v}</b>`)); ys.append(d); }
  p.append(V.tools(e, G), ys, el("div", "sum", `${w.pts}文 × ${w.mul} ＝ <b>${w.dmg}</b>${f.bone ? `<small>骨の盾-${f.bone}</small>` : ""}`));
  if (m) { const d = el("div", "pals" + (m.hit > w.hit ? " more" : "")); d.append(faceNode(G.p[2].id, 40, 34, 1, who(G.p[2].id).col), el("span", "", `相棒が放てば <b>${m.hit}</b>${m.hit >= f.life && !kill ? " とどめ" : ""}`)); p.append(d); }
  const r = el("div", "row"), A = el("button", "btn t" + (kill ? " g" : ""), `${kill ? "とどめ" : "放つ"}<small>敵の命 ${f.life} ＞ ${left}</small>`), B = el("button", "btn w t"); r.append(A, ...(q.must ? [] : [B])); p.append(r); if (q.must) p.append(el("p", "tx dim", "手札が尽きた。ここで放つしかない"));
  const nod = (yes) => { const more = a?.n ? `敵の攻撃${a.n}のあと倍率+1` : "攻撃は防いだ 倍率+1"; B.classList.toggle("on", !!yes[0]); B.innerHTML = yes[0] ? "返事待ち<small>もう一度で取り消し</small>" : `こいこい<small>${yes[1] ? "相棒はこいこいしたい" : more}</small>`; }; nod(q.yes || []);
  tap(A, () => { if (e.done) return; e.done = 1; A.classList.add("on"); send({ t: "loose" }); }); tap(B, () => { sfx("tick"); send({ t: "hold" }); }); e.append(p); return { nod, el: e };
}

/* ---- 道 ---- */
const NODE = { foe: "戦", stop: "寄", boss: "主" };
const head = (T) => { const h = el("div", "pan rh"), r = el("div", "rd"); R.ROAD.forEach((k, i) => r.append(el("i", (i < T.step ? "ok" : i === T.step ? "cur" : "") + (k === "boss" ? " boss" : ""), NODE[k]))); h.append(r, el("span", "hp2", `命 <b>${T.life}</b>/${T.max}`)); return h; };
const blaze = (g, x, y, w, h, t, k) => { for (const [s, c] of [[1, "#c30d26"], [0.72, "#ff7a1a"], [0.42, "#ffd21f"]]) { const a = Math.sin(t * 5 + k) * w * 0.12, b = Math.sin(t * 7.3 + k * 2) * w * 0.1; g.fillStyle = c; g.beginPath(); g.moveTo(x - w * s, y); g.quadraticCurveTo(x - w * s * 1.1, y - h * s * 0.55, x + a * s, y - h * s * (1 + Math.sin(t * 6 + k) * 0.06)); g.quadraticCurveTo(x + w * s * 1.1 + b, y - h * s * 0.5, x + w * s, y); g.fill(); } };
// 寄り道の絵
const VIEW = {
  fire(g, W, H, t) { const x = W * 0.72, y = H * 0.86, s = Math.min(W * 0.3, H * 0.42), q = g.createRadialGradient(x, y - s * 0.6, 0, x, y - s * 0.6, s * 3); q.addColorStop(0, "rgba(255,140,40,.55)"); q.addColorStop(1, "rgba(60,8,16,0)"); g.fillStyle = "#1a070d"; g.fillRect(0, 0, W, H); g.fillStyle = q; g.fillRect(0, 0, W, H); g.save(); g.translate(x, y); for (const a of [-0.35, 0.3, -0.08]) { g.save(); g.rotate(a); g.fillStyle = INK; g.fillRect(-s * 0.8, -s * 0.12, s * 1.6, s * 0.22); g.fillStyle = "#5a2a14"; g.fillRect(-s * 0.74, -s * 0.08, s * 1.48, s * 0.13); g.restore(); } g.restore(); blaze(g, x, y - s * 0.08, s * 0.5, s * 1.7, t, 0); g.fillStyle = "#ffb31a"; for (let i = 0; i < 12; i++) { const k = (t * 0.35 + i / 12) % 1; g.globalAlpha = 1 - k; g.beginPath(); g.arc(x + Math.sin(i * 5 + t) * s * 0.5, y - k * s * 2.8, 2.6 * (1 - k) + 0.8, 0, 7); g.fill(); } g.globalAlpha = 1; },
  shop(g, W, H, t) { g.fillStyle = "#160a24"; g.fillRect(0, 0, W, H); const x = W * 0.72, y = H * 0.16, w = W * 0.5, h = H * 0.44; const q = g.createRadialGradient(x, H * 0.62, 0, x, H * 0.62, W * 0.55); q.addColorStop(0, "rgba(255,190,90,.62)"); q.addColorStop(1, "rgba(22,10,36,0)"); g.fillStyle = q; g.fillRect(0, 0, W, H); g.fillStyle = INK; g.fillRect(x - w * 0.56, y - 12, w * 1.12, 12); ["闇", "市", "", ""].forEach((s, i) => { const n = w / 4, a = x - w / 2 + i * n, d = Math.sin(t * 1.4 + i * 0.7) * 5; g.fillStyle = i % 2 ? "#5a2a8a" : "#6d35a6"; g.beginPath(); g.moveTo(a + 1, y); g.lineTo(a + n - 1, y); g.lineTo(a + n - 2 + d, y + h); g.lineTo(a + 2 + d, y + h); g.fill(); }); g.fillStyle = "#fff6e4"; g.textAlign = "center"; g.font = `${Math.min(h * 0.5, w * 0.34)}px Fude,Goth`; g.fillText("闇", x - w * 0.24, y + h * 0.66); g.fillText("市", x + w * 0.22, y + h * 0.66); for (const a of [-0.62, 0.62]) { const lx = x + w * a, ly = y + h * 0.4 + Math.sin(t * 1.2 + a) * 3; g.fillStyle = RED; g.beginPath(); g.ellipse(lx, ly, 15, 21, 0, 0, 7); g.fill(); g.fillStyle = GOLD; g.beginPath(); g.ellipse(lx, ly, 7, 12, 0, 0, 7); g.fill(); g.fillStyle = INK; g.fillRect(lx - 9, ly - 23, 18, 5); g.fillRect(lx - 9, ly + 18, 18, 5); } },
  event(g, W, H, t) { g.fillStyle = "#04130f"; g.fillRect(0, 0, W, H); const x = W * 0.72, y = H * 0.5; g.fillStyle = "#0b2a22"; for (let i = 0; i < 7; i++) { const a = W * (0.36 + i * 0.11); g.beginPath(); g.moveTo(a - 11, H); g.lineTo(a - 4, 0); g.lineTo(a + 5, 0); g.lineTo(a + 13, H); g.fill(); } const blink = t % 4.3 > 4.1 ? 0.12 : 1; for (const s of [-1, 1]) { g.save(); g.translate(x + s * 26, y); g.scale(1, blink); g.fillStyle = "#19e0a8"; g.beginPath(); g.ellipse(0, 0, 17, 11, s * 0.35, 0, 7); g.fill(); g.fillStyle = INK; g.beginPath(); g.ellipse(Math.sin(t * 0.8) * 5, 0, 4, 9, 0, 0, 7); g.fill(); g.restore(); } for (let i = 0; i < 5; i++) { const a = t * 0.5 + i * 1.7, px = x + Math.cos(a) * W * 0.24, py = y + Math.sin(a * 1.3) * H * 0.3; g.fillStyle = "rgba(25,224,168,.25)"; g.beginPath(); g.arc(px, py, 13, 0, 7); g.fill(); g.fillStyle = "#c8ffe9"; g.beginPath(); g.arc(px, py, 5, 0, 7); g.fill(); } },
};
const seal2 = (e, pick, two) => { for (const g of e.querySelectorAll("[data-v]")) { const v = +g.dataset.v; let d = $(".vt", g); d?.remove(); if (!two && pick[0] !== v) continue; d = el("div", "vt"); if (pick[0] === v) d.append(el("i", "a", two ? "自分" : "決定")); if (two && pick[1] === v) d.append(el("i", "b", "相棒")); if (d.children.length) g.append(d); g.classList.toggle("sel", pick[0] === v); } };
// 分かれ道。2人が同じ方を選んだら進む
export function road(q, T, two, bag, send) {
  const e = V.open("fork"); e.style.background = INK; const L2 = q.L, pair = L2.length > 1; L2.forEach((o, i) => {
    const g = el("button", "gate"), c = el("canvas"), n = el("div", "in"), up = i === 0; g.dataset.v = i; g.style.cssText = `${pair ? (up ? "top:9%" : "bottom:0") : "top:9%;height:91%"};${pair ? "height:45.5%" : ""};clip-path:${pair ? (up ? "polygon(0 0,100% 0,100% 90%,0 100%)" : "polygon(0 10%,100% 0,100% 100%,0 100%)") : "none"}`; n.style.cssText = `left:max(14px,calc(50% - 240px));${up ? "top:12%" : "top:20%"}`; g.append(c, n);
    if (o.foe) { const F = o.foe, D = M.FOE[F.id]; let bg = null; V.live(c, F.id, (x, W, H, t, d, f) => { if (!bg || bg.W !== W || bg.H !== H) { bg = Object.assign(document.createElement("canvas"), { width: W, height: H }); bg.W = W; bg.H = H; const b = bg.getContext("2d"); scenic(b, HOME[F.id], W, Math.max(H * (pair ? 1.7 : 1), W * 1.7)); const k = b.createLinearGradient(0, 0, W, 0); k.addColorStop(0, "rgba(11,5,7,.92)"); k.addColorStop(0.45, "rgba(11,5,7,.62)"); k.addColorStop(0.8, "rgba(11,5,7,0)"); b.fillStyle = k; b.fillRect(0, 0, W, H); } x.drawImage(bg, 0, 0); const z = F.id.startsWith("kubi") ? 0.74 : 1, s = H / (pair ? 250 : 340); f.draw(x, W * (pair ? 0.74 : 0.62), H + (pair ? 100 : 20) * s * z, s * z, true, d, { rimw: 9 }); }); n.append(el("div", "nm2", who(F.id).name), el("div", "hp", `命 ${F.life}${F.hard ? "<i>強敵</i>" : pair ? "" : "<i>道の主</i>"}`), el("div", "tr2", D.t), ...(pair ? [el("div", "tr2 pz", F.hard ? "ごほうび お守り3つ" : "ごほうび お守り2つ")] : [])); g.setAttribute("aria-label", who(F.id).name + "と戦う"); if (F.hard) g.classList.add("hard"); if (!pair) { const b = el("div", "btn go", "挑む"); g.append(b); } }
    else { const D = R.STOP[o.stop]; V.film(c, (x, W, H, t) => VIEW[o.stop](x, W, H, t)); n.append(el("div", "nm2", D.n), el("div", "tr2", D.t)); g.setAttribute("aria-label", D.n + "へ行く"); }
    tap(g, () => { sfx("lift"); send({ t: "vote", v: i }); }); e.append(g);
  });
  const h = head(T); e.append(h); if (pair) { const v = el("div", "mid", two ? "2人が同じ方を選んだら進む" : "どちらへ行く?"); e.append(v); } const k = el("button", "btn k s own2", "強化を見る"); tap(k, () => V.kit(bag)); e.append(k); const mark = (p) => seal2(e, p, two); mark(q.pick || []); return { mark };
}
// 寄り道
export function stop(q, T, me, two, bag, send) {
  const e = V.open("rew st"), c = el("canvas", "full"), p = el("div", "pan"), D = R.STOP[q.k], E = q.k === "event" && R.EVENT[q.ev], h = E || q.done ? 0.62 : 0.4; // h: 絵の高さ
  e.append(c, p); V.film(c, (g, W, H, t) => { g.save(); g.beginPath(); g.rect(0, 0, W, H * h); g.clip(); VIEW[q.k](g, W, H * h, t); const k = g.createLinearGradient(0, H * h * 0.6, 0, H * h); k.addColorStop(0, "rgba(11,5,7,0)"); k.addColorStop(1, "#0b0507"); g.fillStyle = k; g.fillRect(0, 0, W, H * h); g.restore(); g.fillStyle = "#0b0507"; g.fillRect(0, H * h - 1, W, H); });
  let sure = null; const hp = el("span", "hp2", `命 <b>${T.life}</b>/${T.max}`), top = el("div", "top", `<h2>${E ? E.n : D.n}</h2>`); top.append(hp); p.append(top); const list = el("div", "scr sl"), fin = (v) => { if (e.done) return; e.done = 1; sfx(v === "no" ? "tick" : "gold"); send({ t: "stop", v }); };
  const row = (v, a, b, c2, dis) => { const r = el("button", "pick r1"); r.append(...a, el("div", "", b), ...(c2 ? [el("em", "cst", c2)] : [])); r.disabled = !!dis; tap(r, () => { if (sure === r) return fin(v); sure = r; [...e.querySelectorAll(".pick")].forEach((x) => x.classList.toggle("on", x === r)); go.disabled = false; go.textContent = "これにする"; sfx("lift"); }); r.go = () => fin(v); return r; }, go = el("button", "btn", "選べ"); go.disabled = true; tap(go, () => sure?.go());
  const life = (T) => (hp.innerHTML = `命 <b>${T.life}</b>/${T.max}`); if (q.done) { p.append(el("p", "tx", "相棒を待っている"), V.tools(e, bag)); return { mark() {}, life }; }
  if (E) { p.append(el("p", "tx", E.s)); E.a.forEach(([a, b], i) => { const r = el("button", "pick r1 ev", ""); r.dataset.v = i; r.append(el("div", "", `<b>${a}</b><p>${b}</p>`)); tap(r, () => { sfx("lift"); send({ t: "stop", v: i }); }); p.append(r); }); p.append(el("p", "tx dim", two ? "2人が同じ方を選んだら決まり" : ""), V.tools(e, bag)); const mark = (k) => seal2(e, k, two); mark(q.pick || []); return { mark, life }; }
  const charm = (k, lv, up) => { const C = CHARM[k]; return `${rank(C.r)}<b>${C.n}${lv ? `<span class="tagw">Lv${lv}→${lv + 1}</span>` : ""}</b><p>${def(k, me.id, up).t}</p>${fee(C)}`; };
  if (q.k === "fire") { p.append(el("p", "tx", two ? "1人1つずつ。2人とも休んでもよい" : "どちらか1つ")); list.append(row("rest", [], `<b>休む</b><p>命+${two ? 8 : 14}</p>`)); for (const k of R.trains({ ch: [...me.ch], lv: me.lv })) { const lv = me.lv[k] || 1; list.append(row(k, [ofu(k, "span", lv + 1)], charm(k, lv, lv + 1))); } p.append(list, V.tools(e, bag), go); }
  else { p.append(el("p", "tx", two ? "お代は2人の命から。買いすぎに注意" : "お代は命で払う")); for (const k of q.L) { const lv = me.ch.has(k) ? me.lv[k] || 1 : 0, n = R.COST[CHARM[k].r], r = row(k, [ofu(k, "span", CHARM[k].v ? lv + 1 : 0)], charm(k, lv, lv + 1), "命-" + n, T.life <= n); r.className = "pick r" + CHARM[k].r; list.append(r); } const no = el("button", "btn k", "買わない"), r = el("div", "row"); tap(no, () => fin("no")); r.append(no, go); p.append(list, V.tools(e, bag), r); }
  return { mark() {}, life };
}
// 相棒を待つ間
export function idle(s, bag, sub = "") { const e = V.open("low"), p = el("div", "pan", `<h2>${s}</h2>${sub ? `<p class="tx">${sub}</p>` : ""}`); if (bag) p.append(V.tools(e, bag)); e.append(p); return e; }
// 旅の終わり
export function ending(m, me, names, send) {
  V.champ(m.won ? me : m.foe, m.won); const e = $(".ov", V.over), p = el("div", "pan end"), two = m.who.length > 1; p.append(el("h1", "", m.won ? "道の主を討った" : `${who(m.foe).name}に敗れた`)); if (two && m.won) { const f = el("div", "duo"); m.who.forEach((id, i) => { const d = el("div"); d.append(faceNode(id, 64, 60, 1, CAST[id].col), el("b", "", names[i] || "")); f.append(d); }); p.append(f); }
  p.append(el("p", "tx", `たおした敵 <b>${m.down}</b>　出した回数 <b>${m.rounds}</b>${m.won ? `　残りの命 <b>${m.left}</b>` : ""}<br>最大の一撃 <b>${m.big}</b>${m.bn ? `（${two ? (names[m.by] || "") + " " : ""}${m.bn}）` : ""}`)); const r = el("div", "row"), a = el("button", "btn", "もう一度"), b = el("button", "btn k", "部屋へ"); tap(a, () => { sfx("lock"); a.disabled = true; send({ t: "start", game: "michi" }); }); tap(b, () => { sfx("tick"); send({ t: "lobby" }); }); r.append(a, b); p.append(r, el("p", "tx dim", "この道は試作。感想をもとに敵と道を増やす")); e.append(p);
}
