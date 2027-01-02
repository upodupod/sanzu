// 鬼札: 進行。スマホ2台の対戦(サーバーから届く出来事を順に見せる)と、1人用の6人抜き(このスマホの中だけで進む)
import { CHARM, GROUND, HOME, TOP, WILD, bits, deal, def, echo, facing, lvOf, mkOf, nameOf, player, reach, worth, yaku } from "./oni-core.js";
import { ahead, brain, plays } from "./oni-cpu.js";
import * as T_ from "./oni-trip.js";
import * as D_ from "./oni-day.js";
import { CAST } from "./cast.js";
import { skin } from "./skin.js";
import { dress as ink, GOLD, RED } from "./punk.js";
import { poster } from "./arena.js";
import { $, L, MG, S, awake, banner, bare, bit, bolt, burst, call, can, clear, deckAt, el, emblem, fire, flash, fresh, glance, hand, heart, host, hurry, labels, life, make, men, mini, node, ofudas, place, pop, sign, put, rays, ring, root, say, seat, seatMen, shake, size, slash, slots, spot, stain, styled, swap, thunder, tidy, under, wait, warm, whose } from "./oni-table.js";
import { closer, near, nm, options } from "./oni-assist.js";
import { feed } from "./oni-log.js";
import { tell } from "./oni-story.js";
import * as V from "./oni-sheets.js";
import { burn, crush, glow, impact, koiban, land, petals, tone, volley, yakuban } from "./oni-fx.js";
import * as F_ from "./feat.js";
import { round3 } from "./day3.js";
import { heat, music, ready, sfx } from "./sound.js";

const store = (v) => { try { return v === undefined ? JSON.parse(localStorage.getItem("sanzu-oni")) : localStorage.setItem("sanzu-oni", JSON.stringify(v)); } catch { return null; } };
const P = Object.assign({ me: "oni", lv: "futsu", help: true, fast: false, seen: false, won: {}, best: 0, run: null, drun: null, day: null }, store()), keep = () => store(P);
if (P.run) { const has = (L) => L.every((c) => CHARM[c]); P.run.ch = P.run.ch.map((c) => (c === "chochin" ? "kagari" : c)).filter((c, i, A) => CHARM[c] && A.indexOf(c) === i); if (typeof P.run.lv === "string") { const T = P.run, me = T_.LEVEL[T.lv].me; Object.assign(T, { lvl: T.lv, lv: {}, g: {}, life: Math.max(1, Math.round((T.life / T.max) * me)), max: me, gate: null }); for (let n = T.ch.length; n < 3 + T.s * 2; n += 2) T_.pocket(T, T_.choose(T, T_.charms(T, Math.random), Math.random, 2)); } P.run.lv ||= {}; P.run.g ||= {}; P.run.loot &&= P.run.loot.filter((c) => CHARM[c]); if (P.run.gate && !P.run.gate.every((F) => has(F.ch))) P.run.gate = null; } // 前の版の続き。無くなったお守りを外し、今の数に足りない分をおまかせで足す
// 画面を閉じていた間などに3番より多く溜まった時だけ、早送りで追いつく
export const pace = () => (S.fast = (P.fast < 0 ? 0.62 : P.fast ? 1.7 : 1) * (Q.filter((q) => q.t === "turn").length > 3 ? 2.5 : 1)); P.set = (k, v) => { P[k] = v; pace(); if (k === "help" && ask) ask.redraw(); keep(); };
const one = (a) => a[Math.floor(Math.random() * a.length)], buzz = (n) => { try { navigator.vibrate?.(n); } catch {} }, near0 = (a) => a.composedPath()[0];

// 途中でやめても、前の流れが残らないようにする。やめる時は out を投げて全部ほどく
const out = {}; let quit = null, ask = null, turn = 0, home = null, seated = 0, flow = null, Q = [], bell = null, link = null, told = {}, info = null, tut = 0;
// 読む時間。画面を押したら先へ進む
const read = async (ms) => { await glance(ms); stop(); };
const stop = () => { if (S.quit) throw out; }, race = (p) => Promise.race([p, new Promise((_, no) => { quit = () => no(out); })]), nap = async (ms) => { await wait(ms); stop(); };
function kill() { S.quit = true; ask?.off(); ask = null; quit?.(); hurry(); }
export async function run(f) { const t = ++turn; Q = []; bell = null; kill(); await Promise.race([flow, new Promise((ok) => setTimeout(ok, 1500))]); if (t !== turn) return; S.quit = false; quit = null; told = {}; pace(); let done; flow = new Promise((ok) => (done = ok)); try { await fonts(); stop(); awake(true); return await f(); } catch (e) { if (e !== out) { console.error(e); throw e; } } finally { S.G = null; guide(""); clock(0); V.over.textContent = ""; $("#game").hidden = true; calmly(); done(); } }
let prep; const fonts = () => (prep ||= Promise.all([styled, document.fonts.load("20px Fude", "鬼札"), document.fonts.load("20px Fude", "123"), document.fonts.load("700 20px Goth", "命")]).catch(() => {}).then(() => { ink(); warm(); }));

// 山場。だれかがこいこいしている間と、命が残り少ない時は曲に太鼓が重なる
export const post = (q) => { Q.push(q); bell?.(); }, queued = () => Q.length, halt = () => { turn++; kill(); link = null; awake(false); };
const mood = (G) => { const k = G.mult + Math.max(G.p[0].x, G.p[1].x) > 1; burn(k); heat(k ? 1 : G.p.some((p) => p.life <= p.max * 0.25) ? 0.6 : 0); }, calmly = () => { heat(0); burn(false); };
// 上がりで減る命に、すぐ後の蠱毒の分も足す
const after = (G, i, d) => { const h = reach(G, i, d), n = echo(G, i, h).find((q) => q[1] === "kodoku")?.[2] || 0; return { ...h, d: h.d + n, life: Math.max(0, h.life - n) }; };
// 画面の数字。いま上がれば相手の命がいくつ減るか。相手の分は、表になったお守りだけで計算する
function hud(G) {
  labels(); mood(G); for (const i of [0, 1]) { const w = worth(G, i), e = $(".now", $(i ? ".side.foe" : ".side.me")), m = G.mult + G.p[i].x, h = w.pts ? after(G, i, w.dmg) : null, o = G.p[1 - i], s = h ? `<small>${h.life ? "あがれば" : i ? "あがられたら負け" : "とどめ"}</small>${h.life || !i ? h.d : ""}` : m > 1 ? `<small>倍率</small>×${m}` : "", hot = h ? (!h.life ? " kill" : h.d * 4 >= o.max ? " hot" : "") : ""; e.className = "now" + (h ? "" : " x") + hot; if (e.innerHTML !== s) { e.innerHTML = s; if (s) e.animate([{ transform: "scale(1.3)" }, { transform: "none" }], 200); } }
  bar(G); const f = near(G, 1, 1)[0]; $(".warn").textContent = P.help && f && f.left === 1 && f.pts > 1 ? `相手 ${nm(f)}まで1枚` : "";
}
// もうすぐの役。まんなかの帯に3つまで
export function bar(G) {
  const n = $("#near"); n.textContent = ""; if (P.help) { const N = near(G, 0, 3); if (!N.length) n.append(el("div", "nr", `<div class="t">役の一覧<em>札を取ったら進みぐあいが出る</em></div>`)); for (const q of N) { const d = el("div", "nr l" + q.left, `<div class="t">${nm(q)}<em>あと${q.left}枚</em></div>`); if (q.ids && q.ids.length < 4) { const m = el("div", "m"); for (const c of q.ids) m.append(mini(c, q.have.includes(c) ? "" : q.gone.includes(c) ? "x" : "no")); d.append(m); } else if (N.length < 3 || !q.ids) d.append(el("div", "m", `<span style="font:400 ${15 * L.u}px Fude">${q.have.length || q.count}/${q.need}</span>`)); n.append(d); } } else n.append(el("div", "nr", `<div class="t">役の一覧</div>`));
}
const tip = (h) => { const e = $("#tip"); e.innerHTML = h || ""; while (e.children.length > 2 && e.scrollWidth > e.clientWidth) e.lastChild.remove(); }; // 入りきらない分は後ろから省く
let gd = null; function guide(h) { gd?.remove(); gd = null; if (!h) return; gd = el("div", "guide", h); gd.style.top = (L.wide && h === KOI ? 5 : Math.max(6 * L.u, 48)) + "px"; if (L.wide) { gd.style.left = L.ox + L.lx + L.lw / 2 + "px"; gd.style.width = L.lw * 0.98 + "px"; } $("#app").append(gd); } // 横持ちでは左の列に出す。場の札を隠さない
// 重ねた画面の上へ吹き出しを移す
function pin() { const o = V.over.lastElementChild; if (gd && o) o.append(gd); }
// 自分の番は残り15秒から数える。相手の番は8秒待ったら出す
let ck = 0; function clock(left, foe) { clearInterval(ck); $("#clock")?.remove(); if (!left) return; const t0 = performance.now(); ck = setInterval(() => { const t = (performance.now() - t0) / 1000, n = Math.ceil(left - t); if (foe ? t < 8 && n > 15 : n > 15) return; let e = $("#clock"); if (!e) { e = el("div", foe ? "foe" : ""); e.id = "clock"; e.style.top = L.fy0 - 4 * L.u + "px"; $("#game").append(e); } e.textContent = (foe ? "相手 " : "") + "あと" + Math.max(0, n) + "秒"; if (n < 6 && !foe) sfx("tick", { gap: 900 }); }, 500); }

// 札を大きく見る
const look = (c) => { const [me, foe] = S.G.p; V.zoom(c, mkOf(me, c), c === WILD && me.ch.has("oni") && me.hand.includes(c), mkOf(foe, c), [me.id, foe.id]); };
// 手札を選ぶ。押すと上がって、合う札が光る。もう一度か、場の札で決まる
function askPlay(G) {
  tidy();
  return new Promise((ok) => {
    const H = G.p[0].hand, O = new Map(H.map((c) => [c, options(G, c)])), any = H.some((c) => O.get(c).length); let sel = null, drag = null;
    const tags = (o) => { const A = closer(G, 0, o.L), e = el("div", "tg"); for (const q of A.slice(0, 2)) if (q.done || q.left <= 2) e.append(el("span", q.done ? "d" : q.left === 1 ? "w" : "", q.done ? q.n + "!" : q.n)); return e.children.length ? e : null; };
    const draw = () => {
      clear(); for (const c of H) { const n = node(c), o = O.get(c); n.classList.add("hand"); can(c, o.length > 0); if (P.help && o.length && (sel === null || sel === c)) { const b = o.map((x) => [x, closer(G, 0, x.L)[0]?.v || 0]).sort((a, z) => z[1] - a[1])[0][0], t = tags(b); if (t) n.append(t); } if (sel !== null && sel !== c) n.classList.add("dim"); }
      hand(G, false, sel); if (sel === null) return void tip(any ? "" : "<span>合う札なし 1枚を場へ</span>");
      const o = O.get(sel); if (!o.length) return void tip(`<span>${nameOf(sel)}</span><span class="d">もう一度で場へ</span>`); for (const c of G.field) node(c).classList.add("dim"); for (const x of o) for (const c of x.L.slice(1)) { const n = node(c); n.classList.remove("dim"); n.classList.add("aim"); if (P.help && o.length > 1) { const t = tags(x); if (t) n.append(t); } }
      const q = closer(G, 0, o[0].L), M = o.length === 1 ? o[0].L.map((c) => mkOf(G.p[0], c)).filter(Boolean).slice(0, P.help && q.length ? 1 : 2) : []; tip(`<span>${o.length > 2 ? "どれを取る?" : o.length > 1 ? "どっちを取る?" : o[0].L.length > 2 ? "ぜんぶ取れる" : nameOf(o[0].f) + "を取る"}</span>` + M.map((k) => `<span class="m" style="--c:${MG[k][1]}">${def(k, G.p[0].id).s}</span>`).join("") + (o.length === 1 && P.help ? q.slice(0, M.length ? 1 : 2).map((x) => `<span class="${x.done ? "d" : "w"}">${x.n} ${x.done ? (x.more ? `+${x.more}文` : "完成") : "あと" + x.left}</span>`).join("") : ""));
    };
    const fin = (c, f) => { off(); ask = null; clear(); tip(""); G.want = f ?? null; ok(c); }, choose = (c, f) => { const o = O.get(c); if (f != null) { const x = o.find((q) => q.L.includes(f)); if (x) return fin(c, x.f); return; } if (o.length > 1) return void sfx("no"); fin(c, o[0]?.f); };
    const below = (e) => { const x = e.clientX - L.ox, y = e.clientY; let b = null, d = 1e9; for (const c of G.field) { const [p, q] = spot(c), k = Math.hypot(p - L.ox - x, q - y); if (k < d) { d = k; b = c; } } return d < L.fw * 0.95 ? b : null; };
    let lp = 0; const down = (e) => { const n = near0(e).closest?.(".k"); if (!n || e.button > 0 || (drag && !e.isPrimary)) return; clearTimeout(lp); const c = +n.dataset.c; if (H.includes(c)) { e.preventDefault(); drag = { id: e.pointerId, c, x: e.clientX, y: e.clientY, was: sel === c, on: false }; lp = setTimeout(() => { if (drag && !drag.on) { drag = null; look(c); } }, 480); if (sel !== c) { sel = c; sfx("card", { rate: 1.1 }); draw(); } } };
    const move = (e) => { if (drag?.id !== e.pointerId) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (!drag.on && Math.hypot(dx, dy) < 12) return; clearTimeout(lp); drag.on = true; put(drag.c, e.clientX - L.ox, e.clientY - 30 * L.u, 1.1, 0, 60, true, 0); };
    const up = (e) => { if (drag && drag.id !== e.pointerId) return; // 2本めの指は見ない
      clearTimeout(lp); const d = drag, t = near0(e); drag = null; if (d) { if (d.on) { if (e.clientY < L.drop) { const f = below(e), o = O.get(d.c); if (o.length > 1 && !(f != null && o.some((q) => q.L.includes(f)))) { sfx("no"); return draw(); } return choose(d.c, o.length === 1 ? o[0].f : o.length ? f : null); } return draw(); } if (d.was) return choose(d.c); return; }
      if (t.closest?.("button,.ov")) return; const n = t.closest?.(".k"), c = n ? +n.dataset.c : under(e.clientX, e.clientY); if (H.includes(c)) return; if (!G.field.includes(c)) { if (sel !== null) { sel = null; draw(); } else if (c !== null) look(c); return; } if (sel !== null && O.get(sel).some((q) => q.L.includes(c))) return choose(sel, c); const m = H.filter((h) => O.get(h).some((q) => q.L.includes(c))); if (m.length) { sel = m[0]; sfx("card", { rate: 1.1 }); draw(); } else if (sel !== null) { sel = null; draw(); } else look(c);
    };
    const A = $("#game"), cancel = (e) => { if (drag?.id !== e.pointerId) return; clearTimeout(lp); if (drag) { drag = null; draw(); } }, off = () => { clearTimeout(lp); A.removeEventListener("pointerdown", down); removeEventListener("pointermove", move); removeEventListener("pointerup", up); removeEventListener("pointercancel", cancel); };
    A.addEventListener("pointerdown", down); addEventListener("pointermove", move); addEventListener("pointerup", up); addEventListener("pointercancel", cancel); ask = { redraw: () => { hud(G); draw(); }, off }; draw();
  });
}
// 2枚のうち1枚を選ぶ
function askPick(G, q) {
  tidy();
  return new Promise((ok) => {
    const off = () => removeEventListener("pointerup", f), f = (e) => { const n = near0(e).closest?.(".k"), c = n && +n.dataset.c; if (!q.h.includes(c)) { const u = near0(e).closest?.("button,.ov") ? null : under(e.clientX, e.clientY); if (u !== null) look(u); return; } off(); ask = null; clear(); tip(""); ok(c); };
    const draw = () => { clear(); for (const c of G.field) node(c).classList.add(q.h.includes(c) ? "aim" : "dim"); if (P.help) for (const c of q.h) { const t = el("div", "tg"); for (const x of closer(G, 0, [q.c, c]).slice(0, 2)) if (x.left <= 2) t.append(el("span", x.done ? "d" : x.left === 1 ? "w" : "", x.done ? x.n + "!" : x.n)); if (t.children.length) node(c).append(t); } tip(`<span>${nameOf(q.c)}</span><span class="w">どっちを取る?</span>`); };
    const me = (ask = { redraw: () => { hud(G); draw(); }, off }); draw(); setTimeout(() => ask === me && addEventListener("pointerup", f), 60);
  });
}

const KS = { 1: "play", 2: "take2", 4: "take4", 8: "take8" }, KC = { 1: ["#c8b9a0", "#fff"], 2: ["#ff5a3c", "#fff", "#ee1230"], 4: ["#ffb31a", "#fff", "#8a4b2a"], 8: [GOLD, "#fff", RED] };
async function slam(G, i, LL) { // 重ねて、たたく
  const [c, ...T] = LL, [x, y] = spot(T[0]), u = L.u; node(c).style.zIndex = 45; put(c, x - L.ox + 5 * u, y + 7 * u, L.fs * 1.12, 6, 45, true, 150); await nap(150); const k = Math.max(...LL.map((q) => { const b = bits(q, G.p[i]); return b & 8 ? 8 : b & 4 ? 4 : b & 2 ? 2 : 1; })); sfx(KS[k], { rate: k === 1 ? 0.96 + Math.random() * 0.08 : 1 }); petals(c, k === 8 ? 22 : k > 1 ? 11 : 6, k === 8 ? 380 : 220); buzz(k === 8 ? 24 : 8);
  if (k === 8) { flash(GOLD, 0.35); rays(x, y, GOLD, 190, 0.65); ring(x, y, GOLD, 120, 16); burst(x, y, KC[8], 22, 460, "spark"); slash(x, y, -0.5, 190, "#fff", 18); shake(0.7); } else if (k === 4) { ring(x, y, "#fff", 66, 9); burst(x, y, KC[4], 18, 300); shake(0.35); } else if (k === 2) { slash(x, y, -0.7, 110, "#fff", 13); burst(x, y, KC[2], 10, 330, "spark"); shake(0.25); } else burst(x, y, KC[1], 7, 170);
  await nap(k === 8 ? 260 : 130);
}
function hurt(G, i, n, { heavy = 0, by = "" } = {}) { const [x, y] = heart(i); life(i, G.p[i].life, G.p[i].max); men[i].act("hurt"); pop(x + (i ? -26 : 34) * L.u, y - 34 * L.u, (by ? `<small>${by}</small>` : "") + "-" + n, { size: 30 + Math.min(44, n * 1.4), col: i ? "#fff" : "#ff8a9a" }); burst(x, y, [RED, "#fff", "#000"], 8 + Math.min(26, n), 260 + n * 8); impact(x, y, n); ring(x, y, RED, 60 + n * 2, 12); shake(Math.min(1.5, 0.35 + n * 0.03)); sfx(heavy > 1 ? "ult" : heavy ? "smash" : "hurt"); if (heavy) flash("#fff", Math.min(0.7, 0.2 + n * 0.015)); buzz(Math.min(60, 10 + n * 2)); }

// 番が移った。自分の番だけ小さな音と短いふるえ
function turnTo(i) { if (whose(i) && !i) { sfx("ding", { vol: 0.45 }); buzz(18); } }
// 相手の伏せたお守りが表になった
function open(G, i, k) { if (!CHARM[k] || !i || !link || G.p[1].ch.has(k)) return false; G.p[1].ch.add(k); G.hid = Math.max(0, G.hid - 1); return true; }
// お守りが効いた。相手の伏せ札が表になった時と、初めて見る時だけ説明つきの大きな札。あとは印と数字だけ小さく出す
// quiet: 数字のほうに名前を付けて出すので、小さい知らせはいらない
const note = (G, f, k) => { (G.log ||= []).push({ i: f.i, k, v: f.v, b: f.b }); return (told[f.i + k] = (told[f.i + k] || 0) + 1); };
function face(G, f) { const k = f.c || f.m || f.l || f.r, up = !f.gone && open(G, f.i, k), n = note(G, f, k); if (f.c) { if (f.gone && link) { if (f.i) G.hid = Math.max(0, G.hid - 1); else G.p[0].ch.delete(k); } ofudas(G); fire(f.i, k); glow(f.i, k); } return { k, n, up: up || (f.gone && f.i), big: up || f.gone || n < 2 }; }
async function omen(G, F = [], quiet) {
  for (const f of F) { const { k, up, big } = face(G, f), more = /めくる/.test(f.v); if (big) call(f.i ? 1 : 0, k, f.v, { who: f.i, up, bad: f.b, ms: up || f.gone ? 3000 : 2500 }); else if (!quiet) { const [x, y] = deckAt(); bit(f.i ? 1 : 0, k, more ? "もう1枚" : facing(f.v, f.i === 1), lvOf(G.p[f.i], k), more ? [x + L.ox - L.fw * 0.5, y - L.fh * 0.95] : null); } if (big || !quiet) sfx(up || f.gone ? "reveal" : f.b ? "thud" : tone(k), { vol: big ? 0.85 : 0.5 }); await nap(up || f.gone ? 620 : big ? 360 : quiet ? 0 : 150); }
}
// 局の始めに効いたものを、2人分まとめて1枚の板に出す。札の配り方が変わるだけのものは初めの1回だけ
async function dawn(G, F = []) {
  const A = F.map((f) => ({ ...f, ...face(G, f) })).filter((f) => f.big || /^命|^痛み|文|倍率|相手に|負けた/.test(f.v)); if (!A.length) return;
  const e = el("div", "dawn"); for (const i of [1, 0, 2, 3]) { const M = A.filter((f) => (f.r ? 3 : f.i) === i); if (!M.length) continue; const r = el("div", "r " + ["me", "foe", "pal", "rel"][i], `<b>${G.co ? ["自分", "敵", "相棒", "秘宝"][i] : i ? "相手" : "自分"}</b>`), w = el("div", "w"); M.forEach((f, n) => { const q = el("div", "it" + (f.b ? " bad" : "") + (f.up ? " up" : "")); q.append(emblem(f.k, lvOf(G.p[f.i], f.k)), el("span", "", `${def(f.k).n}<em>${facing(f.v, i === 1)}</em>`)); q.style.animationDelay = n * 70 / S.fast + "ms"; w.append(q); }); r.append(w); e.append(r); }
  $("#pops").append(e); sfx(A.some((f) => f.up) ? "reveal" : "item", { vol: 0.6 }); await read(Math.min(3400, 900 + A.length * 230 + A.filter((f) => f.big).length * 170)); G.p.slice(0, 2).forEach((p, i) => life(i, p.life, p.max)); await nap(260); e.animate([{ opacity: 1 }, { opacity: 0, transform: "translateY(-50%) scaleY(.2)" }], { duration: 140 }).onfinish = () => e.remove();
}
// 上がり。役の点に、お守りと札効果を足していく。足したものは残るので、最後に全部見比べられる
async function tally(G, i, w, q) {
  const e = el("div", "tally"), b = (v) => `<b>${v}</b>`, n = el("div", "n"), box = el("div", "ad"), S_ = [...w.plus.map(([, v, k]) => [k, v, 0]), ...w.xs.slice(1).map(([, v, k]) => [k, 0, v])].filter((x) => x[0]); let pts = w.sum, mul = w.xs[0][1]; if (i === 1) e.style.setProperty("--tc", "#ff5a6e"); for (const c of root.querySelectorAll(".calls,.bits")) c.textContent = "";
  const show = () => (n.innerHTML = `${b(pts)}文 × ${b(mul)}`); show(); const ys = el("div", "ys"); for (const y of w.L) ys.append(el("span", "", `${y.n} ${y.pts}文`)); e.append(el("h4", "", q.head || (i ? "相手の上がり" : q.last ? "最後の札であがり" : "あがり")), ys, ...(S_.length ? [box] : []), n); $("#pops").append(e); e.animate([{ transform: "translateY(-50%) scaleY(0)" }, { transform: "translateY(-50%) scaleY(1)" }], { duration: 130 }); sfx("agari", { vol: i ? 0.85 : 1 }); await nap(S_.length ? 420 : 340);
  let k = 0; const beat = Math.max(90, Math.min(210, 1700 / Math.max(1, S_.length))); for (const [c, a, m] of S_) { const up = open(G, i, c); if (CHARM[c]) { ofudas(G); fire(i, c); } pts += a; mul += m; show(); const t = n.children[a ? 0 : 1], q = el("div", "it" + (up ? " up" : "") + (a < 0 ? " bad" : "") + (m ? " x" : "")); q.append(emblem(c, lvOf(G.p[i], c)), el("span", "", `${def(c).n}<em>${a ? sign(a) + "文" : "倍率+" + m}</em>`)); box.append(q); t.animate([{ transform: "scale(1.7) rotate(-6deg)", color: GOLD }, { transform: "none" }], { duration: 200, easing: "ease-out" }); sfx("add", { rate: 2 ** ([0, 2, 3, 7, 8, 12, 14, 15][Math.min(7, k++)] / 12), gap: 1 }); shake(0.18 + k * 0.04); await nap(up ? beat + 200 : beat); }
  n.innerHTML = `${b(pts)}文 × ${b(mul)} ＝ <b class="o">${w.dmg}</b>`; n.lastChild.animate([{ transform: "scale(2.4)", opacity: 0 }, { transform: "scale(.92)", opacity: 1, offset: 0.6 }, { transform: "none" }], { duration: 200 }); sfx("smash", { vol: 0.8 }); shake(0.5); if (w.dmg >= 12) { const r = n.lastChild.getBoundingClientRect(); rays(r.left + r.width / 2, r.top + r.height / 2, i ? RED : GOLD, 90 + Math.min(70, w.dmg) * 3, 0.5); } await read(S_.length ? 800 : 560);
  if (q.over || q.cap) { e.append(el("div", "cap", q.cap || `一度に減る命は半分まで <b>${q.d}</b>`)); sfx("block", { vol: 0.7 }); await read(700); } return () => e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150 }).onfinish = () => e.remove();
}
const mark = []; // 相手がこの番に動かした札
const AFTER = ["kagami", "@hebi"]; // 上がりのあとに返ってくるもの
const best = (i, n, s) => { if (!i && n > info.big) { info.big = n; info.bn = s; } };
async function show(G, q) {
  const { i } = q, u = L.u, log = () => { tell(G, q, link ? G.n + 1 : G.n); feed(G); if (G.no) save(G); }; if (q.t !== "agari") log();
  if (q.t === "play" && !i) fresh(); if (q.t === "turn" && i) fresh((mark.length = 0, mark));
  if (q.t === "deal") { make(G.p[0].mk, G.p[1].mk, G.p[0].id); slots.length = 0; G.log = []; fresh(); G.prev = [new Map(), new Map()]; const [dx, dy] = deckAt(); for (let c = 0; c < 48; c++) put(c, dx, dy, L.fs, 0, 1, false, 0); hud(G); ofudas(G); whose(-1); tip(""); await nap(60); const all = [...G.field, ...G.p[0].hand, ...G.p[1].hand]; all.forEach((c, n) => (node(c).style.transitionDelay = n * 18 / S.fast + "ms")); place(G); for (let n = 0; n < 6; n++) sfx("deal", { at: n * 0.075, rate: 0.95 + n * 0.03, gap: 1 }); await nap(720); for (const c of all) node(c).style.transitionDelay = ""; if (G.mult > 1) await banner("倍率 ×" + G.mult, "流れのつづき", "k", 700); stop(); await dawn(G, q.fx); G.p.forEach((p, i) => life(i, p.life, p.max)); return; }
  if (q.t === "turn") { turnTo(i); await nap(i ? 320 : 140); return; }
  if (q.t === "play") { if (i) { put(q.c, L.W * 0.4, L.fy0 + 6 * u, L.fs * 1.12, -4, 44, true); sfx("card"); await nap(430); } return; }
  if (q.t === "draw") { const [x, y] = deckAt(); put(q.c, x + 6 * u, y - 14 * u, L.fs * 1.2, 0, 44, true); sfx("flip"); await nap(i ? 390 : 290); return; }
  if (q.t === "lay") { seat(q.c); place(G); sfx("put", { vol: 0.8 }); if (i) fresh((mark.push(q.c), mark)); await nap(i ? 300 : 210); hud(G); return; }
  if (q.t === "take") { await slam(G, i, q.L); if (q.ink) stain(G); place(G); hud(G); if (i) fresh((mark.push(...q.L), mark)); await nap(i ? 330 : 210); return omen(G, q.fx); }
  if (q.t === "zap") { if (!i && !G.p[1].life && !G.co) F_.hit("noro"); const p = omen(G, q.fx.slice(0, 1), true).then(() => omen(G, q.fx.slice(1))), [x0, y0] = q.c !== undefined ? spot(q.c) : heart(i), [x1, y1] = heart(1 - i), col = q.by === "rai" ? "#b98aff" : q.by === "mie" ? GOLD : ["ana", "dokuhai", "shichu", "kagami", "shoki", "juso", "kodoku", "sumi", "@nue", "@hebi"].includes(q.by) ? "#c9a0ff" : "#ff8a3c"; sfx(q.by === "rai" ? "bolt" : q.by === "mie" ? "rage" : "shot", { vol: 0.8 }); if (q.c === undefined) men[i].act("cast"); await (q.by === "rai" ? thunder(x0, y0, x1, y1, col) : bolt(x0, y0, x1, y1, col)); stop(); hurt(G, 1 - i, q.n, { heavy: q.n > 5 ? 1 : 0, by: def(q.by).n }); info.zap += i ? 0 : q.n; best(i, q.n, def(q.by).n); await p; await nap(q.n > 5 ? 260 : 60); hud(G); return; }
  if (q.t === "heal") { const p = omen(G, q.fx.slice(0, 1), true).then(() => omen(G, q.fx.slice(1))), k = q.fx[0] && (q.fx[0].c || q.fx[0].m || q.fx[0].l), [x0, y0] = spot(q.c), [x, y] = heart(i); sfx("heal", { vol: 0.7 }); await bolt(x0, y0, x, y, "#5fe08a"); stop(); life(i, G.p[i].life, G.p[i].max); pop(x + 30 * u, y - 24 * u, (k ? `<small>${def(k).n}</small>` : "") + "+" + q.n, { col: "#7dff9e", size: 30 }); ring(x, y, "#5fe08a", 56, 7); burst(x, y, ["#5fe08a", "#d9ffd0"], 12, 200, "wisp"); return p; }
  if (q.t === "up") return omen(G, q.fx);
  if (q.t === "blow") { const [x, y] = spot(q.c), k = i ? -1 : 1; sfx("swing", { vol: 0.6 }); ring(x, y, "#7dffd8", 80, 8); slash(x, y, -0.4 * k, 130, "#7dffd8", 9); put(q.c, x - L.ox + 60 * u, y - 46 * u, L.fs * 0.9, 200, 44, true, 190); await nap(190); place(G); hud(G); return omen(G, q.fx); }
  if (q.t === "yobi") { const [x, y] = deckAt(); ring(x + L.ox, y, "#5fc8ff", 70, 10); sfx("splash"); return omen(G, q.fx); }
  if (q.t === "yaku") { const was = G.prev?.[i] || new Map(), N = q.w.L.filter((y) => (was.get(y.k) || 0) < y.pts); if (G.prev) G.prev[i] = new Map(q.w.L.map((y) => [y.k, y.pts])); for (const f of q.fx || []) open(G, f.i, f.c); const t = (N.length ? N : q.w.L).map((y) => y.n).slice(0, 2).join("・"); hud(G); men[i].act("cast"); guide(""); const M = N.length ? N : q.w.L, ids = [...new Set(M.flatMap((y) => y.ids.slice(-5)))].slice(0, 5), more = M.reduce((a, y) => a + y.pts - (was.get(y.k) || 0), 0); await yakuban(G, i, t, i ? "相手の役 " + q.w.sum + "文" : "", ids, more >= 8 ? 3 : more >= 4 ? 2 : 1); stop(); return omen(G, q.fx); }
  if (q.t === "koi") { const m = G.mult + G.p[i].x; if (!i) info.koi++; men[i].act("cast"); hud(G); await koiban(i, m); if (i && !link) say(1, one(CAST[G.p[1].id].yell)); stop(); await omen(G, q.fx); G.p.forEach((p, i) => life(i, p.life, p.max)); return; }
  if (q.t === "agari") {
    const w = q.w, heavy = q.d >= 25 ? 2 : 1; guide(""); G.prev = null; if (!i && !G.co) F_.hit(F_.agari({ w, koi: G.p[0].koi, left: G.p[0].hand.length })); const shut = await tally(G, i, w, q); log(); men[i].act(heavy > 1 ? "ult" : "atk"); sfx(heavy > 1 ? "kiwami" : "swing"); shut(); if (heavy > 1) await nap(140); await volley(i, [...new Set(w.L.flatMap((y) => y.ids.slice(-5)))].slice(0, 6), heavy > 1); if (q.d) { const [x, y] = heart(1 - i); await land(G.p[i].id, x + (i ? 52 : -34) * L.u, y - 44 * L.u, q.d); } stop();
    if (q.d) hurt(G, 1 - i, q.d, { heavy }); else { men[1 - i].act("cast"); sfx("block"); } best(i, q.d, w.L.map((y) => y.n).slice(0, 2).join("・")); await nap(heavy > 1 ? 480 : 260); place(G); await omen(G, q.fx); life(i, G.p[i].life, G.p[i].max); life(1 - i, G.p[1 - i].life, G.p[1 - i].max); await nap(260); return;
  }
  if (q.t === "nagare") { sfx("nagare"); await banner("流れ", "次の局は倍率+1から", "k", 900); return; }
}
async function ko(G, word) { const i = G.p[0].life ? 1 : 0, [x, y] = heart(i); men[i].act("die"); men[1 - i].act("win"); music(null); burn(false); sfx("ko"); await wait(110); flash("#fff", 0.8); shake(1.7); crush(x, y); ring(x, y, GOLD, 220, 26); burst(x, y, [RED, GOLD, "#fff", "#000"], 40, 620, "shard"); whose(-1); await banner(i ? "撃破" : "敗北", word || (i ? CAST[G.p[1].id.split(":")[0]].name + "を倒した" : ""), i ? "g" : "k", 1500); await nap(250); }
// 勝負の台を出す
function table(G, me, foe) { S.G = G; G.hp = G.p.map((p) => p.life); $("#game").hidden = false; V.over.textContent = ""; bare(); seatMen(me, foe); G.p.forEach((p, i) => life(i, p.life, p.max, true)); ofudas(G); hud(G); feed(G); whose(-1); }
const stuck = (G) => !G.p[0].hand.some((c) => options(G, c).length);
function coach(G) { if (!tut || tut > 2) return tut; if (stuck(G)) return guide("<b>合う札がない番</b><br>手札を1枚 場に置く<br>同じ札を2回タップで決まり"), tut; if (tut === 1) guide("<b>光る手札を1枚</b><br>同じ月の場札と2枚セットで自分のもの<br>左上の数字が月"); else if (tut === 2) guide("<b>役をそろえる</b><br>手札の上の名前がねらえる役<br>進みぐあいはまんなかの帯"); return tut + 1; }
const KOI = "<b>役ができた</b><br>「あがる」で相手の命を削る<br>「こいこい」で続けて倍率アップ<br>ただし先に上がられたら相手の点";

/* ---- スマホ2台の対戦 ---- */
// 届いた「自分から見た台」を手元の台に写す。相手の手札と山札の中身は分からないので、見えていない札を仮に割り当てておく
function sync(G, v, fly) {
  Object.assign(G, { field: v.f, mult: v.m, carry: v.c }); v.p.forEach((q, i) => Object.assign(G.p[i], { cap: q.cap, life: q.life, x: q.x, by: q.by, koi: q.koi, base: q.base, st: q.st, g: q.g, tmp: q.tmp })); G.p[0].hand = v.h;
  const seen = new Set([...v.f, ...v.h, ...v.p[0].cap, ...v.p[1].cap, fly]), A = [...new Set([...G.p[1].hand, ...G.deck, ...Array(48).keys()])].filter((c) => !seen.has(c)), top = v.top || [], foe = v.o || A.filter((c) => !top.includes(c)).slice(0, v.p[1].n); G.p[1].hand = foe; G.deck = [...top, ...A.filter((c) => !foe.includes(c) && !top.includes(c))]; G.seen = top.length;
}
// 相手の札や山札がめくれた。仮に置いていた札と、中身をそっと入れ替える
function guess(G, q) { const c = q.c, H = G.p[1].hand, D = G.deck; if (q.t === "play" && q.i && !H.includes(c)) { const n = Math.floor(Math.random() * H.length), h = H[n]; swap(c, h); H[n] = c; const k = D.indexOf(c); if (k >= 0) D[k] = h; } if (q.t === "draw" && D[0] !== c) { const h = D[0], k = D.indexOf(c), m = H.indexOf(c); swap(c, h); D[0] = c; if (k >= 0) D[k] = h; else if (m >= 0) H[m] = h; } }
function wearing(G, k) { k.ch.forEach((A, i) => (G.p[i].ch = new Set(A))); k.mk.forEach((m, i) => (G.p[i].mk = m)); k.lv.forEach((m, i) => (G.p[i].lv = m)); G.hid = k.hid; G.n = k.n; G.p.forEach((p, i) => { p.id = k.who[i] || "oni"; p.max = k.max; }); if (G.p[0].id === G.p[1].id) G.p[1].id += ":1"; }
const rest = (q) => Math.max(0, q.left - (performance.now() - (q.at ??= performance.now())) / 1000), due = () => { const q = Q.find((q) => q.left && !q.done && (q.t === "gift" || (q.t === "ask" && !q.i))); return q ? rest(q) : 1e9; }, idle = (s, G, q) => { const e = el("div", "ov low"), p = el("div", "pan", `<h2>${s}</h2>`), c = el("p", "tx cd"), show = () => { if (id && !e.isConnected) return clearInterval(id); c.innerHTML = `あと<b>${Math.ceil(rest(q))}</b>秒`; }; let id = 0; if (q?.left) { show(); id = setInterval(show, 500); p.append(c); } if (G) p.append(V.tools(e, G)); e.append(p); V.over.append(e); }, late = () => { if (Q[0]?.t !== "over") pop(innerWidth / 2, innerHeight * 0.42, "時間切れ おまかせで進めた", { size: 21, ms: 2200, up: 8 }); };
export const next = () => (Q.length ? Q.shift() : race(new Promise((ok) => (bell = ok))).then(() => Q.shift())), arrive = () => (Q.length ? Promise.resolve(out) : new Promise((ok) => (bell = () => ok(out))));
// きいている間に次の出来事が届いたら、時間切れ。画面を片づけて先へ進む
async function until(p) { const a = await race(Promise.race([p, arrive()])); bell = null; if (a !== out) return a; ask?.off(); ask = null; clear(); tip(""); V.over.textContent = ""; guide(""); return out; }
// 戦闘ログはこの端末だけの記録。読みこみ直しても、つなぎ直しても、同じ試合なら戻す
const LOG = "sanzu-oni-log", save = (G) => { try { sessionStorage[LOG] = JSON.stringify([G.no, G.story]); } catch {} }, recall = (G) => { try { const [no, A] = JSON.parse(sessionStorage[LOG]); if (no === G.no && A.length) { G.story = A; G.gap = true; } } catch {} };
async function duel(m) {
  const G = { no: m.no, ground: m.ground, n: 0, turn: 0, mult: 1, carry: 0, field: [], deck: [], hid: 0, p: [player("oni", 60), player("oni", 60)] }, send = link.send; info = { big: 0, bn: "", koi: 0, zap: 0 }; tut = P.seen ? 0 : 1; wearing(G, m.kit); if (m.ph === "play") G.n--; // n は終わった局の数。配った後に入り直した時は1つ多く届く
  if (m.ph === "lead" && !m.set[m.me]) { music("select"); const id = await until(V.lead(P, m.left || 60)); if (id !== out) { keep(); send({ t: "lead", id }); } ready(G.ground); } else if (m.ph === "lead") idle("相手が選んでいる", null, { left: m.left });
  if (m.ph !== "lead") { recall(G); sync(G, m.v); G.p.forEach((p) => (p.life = Math.max(0, p.life))); table(G, G.p[0].id, G.p[1].id); make(G.p[0].mk, G.p[1].mk, G.p[0].id); stain(G); place(G, true); G.prev = [0, 1].map((i) => new Map(yaku(G.p[i]).L.map((y) => [y.k, y.pts]))); music(G.ground); if (m.gift) Q.unshift(m.gift); if (m.ask) { if (m.ask.c !== undefined) { const [x, y] = deckAt(); G.fly = m.ask.c; sync(G, m.v, G.fly); put(G.fly, x + 6 * L.u, y - 14 * L.u, L.fs * 1.2, 0, 44, true, 0); } Q.unshift(m.ask); } }
  for (;;) {
    const q = await next(); pace(); stop();
    if (q.t === "who") { V.over.textContent = ""; wearing(G, q.kit); G.p.forEach((p) => (p.life = p.max)); await V.versus(G.p[0].id, G.p[1].id); stop(); table(G, G.p[0].id, G.p[1].id); music(G.ground, { soft: true }); continue; }
    if (q.t === "gift") { if (q.done || Q.length) { if (q.done) { G.rest = 1; idle("相手が選んでいる", G, q); } else if (Q[0].t === "got") G.late = true; continue; } await gift(G, q); continue; }
    if (q.t === "got") { V.over.textContent = ""; const had = G.p.map((p) => p.mk); G.rest = 0; wearing(G, q.kit); ofudas(G); music(G.ground); for (const c of q.c) fire(0, c); sfx("item"); const n = G.n + 1; await banner(n + "局目", G.p[0].life <= 15 || G.p[1].life <= 15 ? "決着が近い" : n === 1 ? GROUND[G.ground] : "", "k", 720); stop(); G.p.forEach((p, i) => { const L = Object.keys(p.mk).filter((c) => !had[i][c]); if (L.length) call(i, p.mk[L[0]], "札効果 " + L.length + "枚", { ms: 2600 }); }); if (G.late) late(); G.late = false; continue; }
    if (q.t === "ask") {
      sync(G, q.v, G.fly); if (q.i) { turnTo(1); const t = setTimeout(() => S.G === G && !Q.length && say(1, q.a === "koi" ? "こいこいか…" : "考え中…", true), 1100); if (!Q.length) { clock(rest(q), true); await race(arrive()); clock(0); } clearTimeout(t); say(1, ""); continue; }
      if (Q.length) continue;
      turnTo(0); clock(rest(q)); let a, f; if (q.a === "play") { const step = coach(G); a = await until(askPlay(G)); f = G.want; if (a !== out) tut = step; guide(""); } else if (q.a === "pick") a = await until(askPick(G, q)); else { if (tut) { guide(KOI); tut = 0; P.seen = true; keep(); } const h = P.help && reach(G, 0, q.w.dmg).life ? ahead(G, 0, Math.random, 90) : null; const k = V.koi(G, q.w, h, P.help, () => rest(q)); pin(); a = await until(k); guide(""); if (a !== out) sfx(a ? "lock" : "go", { vol: 0.8 }); }
      clock(0); if (a === out) late(); else { send({ t: "a", n: q.n, v: a, f }); if (q.a === "play") { const t = f != null ? spot(f) : null; if (t) put(a, t[0] - L.ox + 5 * L.u, t[1] + 7 * L.u, L.fs * 1.12, 6, 45, true, 150); sfx("card", { vol: 0.6 }); } } continue;
    }
    if (q.t === "end") { if (q.win < 0) G.n++; whose(-1); clear(); tip(""); calmly(); const F = G.fx; G.fx = null; await race(V.closing(G, { ...q, fx: F }, q.win < 0 ? "" : "お守りを選ぶ", due)); if (tut > 2) { tut = 0; P.seen = true; keep(); } continue; }
    if (q.t === "over") { if (m.ph !== "end" && S.G) { if (q.give) { const mine = q.win === m.me; G.p[mine ? 1 : 0].life = 0; await ko(G, mine ? (q.left ? "相手が抜けた" : "相手が降参") : "降参"); } else if (G.p.some((p) => !p.life)) await ko(G); } $("#game").hidden = true; const won = q.win === m.me; if (won && S.G) F_.hit("duel", q.give ? [] : F_.win(G.p[0], TOP)); V.champ(won ? G.p[0].id : G.p[1].id, won, -1); won ? music("win") : music(G.ground, { soft: true }); if (won) sfx("fanfare"); q.ok(); await race(new Promise(() => {})); }
    if (q.v) { if (q.t === "play" || q.t === "draw") { guess(G, q); G.fly = q.c; } else if (q.t !== "yaku") G.fly = undefined; if (q.up) G.p[1].lv = q.up; sync(G, q.v, G.fly); G.turn = q.i ?? G.turn; await show(G, q); stop(); if (q.t === "agari") G.fx = q.fx; if (q.t === "zap" && AFTER.includes(q.by) && G.fx) G.fx = [...G.fx, ...q.fx]; if (q.t !== "agari") G.p.forEach((p, i) => q.t === "slay" || life(i, p.life, p.max)); if (q.hid !== undefined && q.hid !== G.hid) { G.hid = q.hid; ofudas(G); } }
  }
}
// 局のあいだのお守りと札効果選び
async function gift(G, q) {
  music(G.ground, { soft: true }); G.rest = 1; const T = { me: G.p[0].id, ch: [...G.p[0].ch], lv: G.p[0].lv }, left = () => rest(q); let c = await until(V.reward(T, "ch", q.ch[0], { again: (_, n) => q.ch[n], times: q.ch.length - 1, n: q.n, hid: true, left: left(), G })), m = 0; if (c === out) return void (G.late = true);
  if (q.mk) { link.send({ t: "got", c }); const k = await until(V.reward(T, "mk", q.mk[0], { again: (_, n) => q.mk[n], times: q.mk.length - 1, left: left(), G })); if (k === out) return void (G.late = true); m = q.mk.flat().indexOf(k); } link.send({ t: "got", c, m }); V.over.textContent = ""; if (!Q.length) idle("相手が選んでいる", G, q);
}

/* ---- 1人用 6人抜き ---- */
const TUT = [8, 34, 24, 37, 2, 13, 46, 20, 5, 17, 29, 30, 14, 41, 47, 22, 10, 32, 26, 38, 6, 16, 45, 42, 25, 31, 21, 3];
async function fight(T, F) {
  const G = { ground: HOME[F.id], lead: T.lead || 0, n: 1, turn: 0, mult: 1, field: [], deck: [], hid: 0, p: [player(T.me, T.life, T.ch, T.mk, T.lv, T.g), player(F.id, F.life, F.ch, F.mk || {}, F.lv)] }; G.p[0].max = T.max; G.p[1].free = true; told = {}; table(G, T.me, F.id); const mind = brain(F.sk, 40, F.bo), boss = T.s === 5; if (boss && T.edge) G.p[1].edge = T.edge; music(boss ? "fight" : G.ground); calmly(); await banner(CAST[F.id].name, `${T.s + 1}人目${boss ? " 最後の相手" : ""} ${GROUND[G.ground]}`, boss ? "" : "k", 1000); stop(); if (P.seen) say(1, one(CAST[F.id].yell));
  while (G.p[0].life && G.p[1].life) {
    const first = !P.seen && T.s === 0 && G.n === 1; G.fix = first ? [...TUT, ...Array.from({ length: 48 }, (_, c) => c).filter((c) => !TUT.includes(c)).sort(() => Math.random() - 0.5)] : null; tut = first ? 1 : 0; const g = deal(G, T.day ? D_.dice(T.day, T.s, G.n) : Math.random); let a = g.next(), fx = [];
    while (!a.done) { const q = a.value; let ans; if (q.ask) { if (q.i) { if (q.ask === "koi") await nap(250); ans = mind(G, q, Math.random); } else if (q.ask === "play") { const step = coach(G); ans = await race(askPlay(G)); guide(""); tut = step; } else if (q.ask === "pick") ans = q.hand && q.h.includes(G.want) ? G.want : await race(askPick(G, q)); else { if (tut) guide(KOI); const h = P.help && reach(G, 0, q.w.dmg).life ? ahead(G, 0, Math.random, 90) : null; const k = V.koi(G, q.w, h, P.help); pin(); ans = await race(k); guide(""); sfx(ans ? "lock" : "go", { vol: 0.8 }); } } else { if (q.t === "agari" || (q.t === "zap" && AFTER.includes(q.by))) fx.push(...q.fx); await show(G, q); } stop(); a = g.next(ans); }
    info.deals++; whose(-1); clear(); tip(""); if (tut) { P.seen = true; keep(); tut = 0; } const o = G.over; calmly(); if (!G.p[0].life || !G.p[1].life) { await ko(G); break; } if (o.win >= 0) G.turn = o.win; await race(V.closing(G, { ...o, fx })); G.n++;
  }
  T.life = G.p[0].life; T.ch = [...G.p[0].ch]; T.lv = G.p[0].lv; T.g = G.p[0].g; info.by = F.id; if (!G.p[1].life && G.p[0].life) F_.hit(F_.win(G.p[0], TOP)); S.G = null; $("#game").hidden = true; return G.p[1].life <= 0;
}
const copy = (o) => JSON.parse(JSON.stringify(o)); // 途中の記録。いま動いている分とつながらないように写しで残す
const bag = (T) => ({ rest: 1, p: [player(T.me, T.life, T.ch, T.mk, T.lv, T.g)] }); // 相手のいない場面で自分の強化を見る時
// 今日の記録。抜いた人数の多い方、全員抜きなら局数の少ない方を残す
const score = (day, got, deals) => { if (P.day?.d > day) return; const q = P.day?.d === day ? P.day : { d: day, n: 0, got: -1, deals: 0 }; if (got > q.got || (got > 5 && deals < q.deals)) Object.assign(q, { got, deals }); q.n++; P.day = q; };
let lane = "run"; // 今どちらを遊んでいるか。ふつうの6人抜き(run)か今日の6人抜き(drun)
async function trip(o) {
  const day = o.day, slot = day ? "drun" : "run", T = day && !o.run ? D_.open(day) : o.run ? copy(o.run) : T_.begin(o.me, o.lv, o.deep), rookie = !P.seen && !day; info = T.info || { deals: 0, big: 0, bn: "", koi: 0, zap: 0 }; const save = () => { P[slot] = copy({ ...T, info }); keep(); }, R = (k) => (T.day ? D_.dice(T.day, T.s, 50 + k) : k < 3 && T.loot ? D_.dice(T.luck, T.s, 50 + k) : Math.random), H = T.heal || T_.HEAL; lane = slot;
  const get = async (spoil = [], o = {}, r = R(1)) => T_.pocket(T, await race(V.reward(T, "ch", T_.charms(T, r, spoil), { from: spoil, again: (L) => T_.charms(T, r, spoil, L), times: T_.redo(T.me), n: T_.take(T), ...o })));
  const ink = async (r = R(2)) => { const L = () => T_.marks(T, r), A = L(); if (!A.length) return; const m = await race(V.reward(T, "mk", A, { again: L, times: T_.redo(T.me), G: bag(T) })); for (const k of m.C) T.mk[k] = m.k; };
  if (day && !o.run && P.drun?.day === day) { score(day, T_.nth(P.drun) - 1, P.drun.info?.deals || 0); P.drun = null; keep(); } // やり直し。途中までの分も記録に入れる
  let near = HOME[T.met.at(-1)] || HOME[T.me]; const hush = () => music(near, { soft: true }); // 選ぶ間は、さっきまでいたステージの曲が奥で鳴る
  if (!rookie && !o.run) { hush(); await get(); if (T_.early(T.me)) await ink(); }
  for (; T.s < 6; T.s++) {
    if (T.loot) { hush(); await get(T.loot, { G: bag(T) }); await ink(); T.loot = null; continue; } // 勝った後のごほうび。途中でやめてもここから
    if (!rookie || T.s) { T.gate ||= T_.gates(T, R(3)); save(); } hush(); let F; if (rookie && !T.s) { F = T_.foe(T.me === "tanu" ? "kapa" : "tanu", 0, T.lvl, Math.random); F.ch = ["chiri"]; F.lv = {}; await race(V.gate(T, [F])); } else F = await race(V.gate(T, T.gate)); T.gate = null; T.met.push(F.id); near = HOME[F.id]; const spoil = [...F.ch], won = await fight(T, F); if (!day) P.best = Math.max(P.best, T.s + (won ? 1 : 0)); if (!won) { P[slot] = null; keep(); break; } if (T.s === 5) { T.s = 6; break; }
    T.life = Math.min(T.max, T.life + H); T.loot = spoil; T.luck = Math.floor(Math.random() * 1e9); save(); T.s--;
  }
  const won = T.s === 6, got = T.s; P[slot] = null; if (day) { score(day, got, info.deals); if (won) { F_.hit("hi"); setTimeout(() => F_.hit(round3(day)), 900); } T.brag = D_.brag(T, got, info.deals, location.origin); } if (won) { if (!day) { P.won = { ...P.won, [T.lvl]: (P.won[T.lvl] || 0) + 1 }; P.crown = { ...P.crown, [T.me]: Math.max(P.crown?.[T.me] || 0, Object.keys(T_.LEVEL).indexOf(T.lvl) + 1) }; const H = (P.hell ||= { top: 0, seal: {} }), D = T.deep || 0, next = Math.min(T_.DEPTH, D + 1); if (D) H.seal[T.me] = Math.max(H.seal[T.me] || 0, D); if (T.lvl !== "yasashii" && next > H.top) { H.top = T.open = next; } F_.hit(F_.trip(Object.keys(T_.LEVEL).indexOf(T.lvl), P.crown, D)); } T.s = 5; music("win"); sfx("fanfare"); } else hush(); keep(); return race(V.ending(T, won, info));
}

// 押せるところ
$("#bLog").onclick = $("#feed").onclick = () => S.G && V.log(S.G);
$("#bCharm").onclick = () => S.G && V.charms(S.G);
// 一覧を開いている間と表紙では、左上の「退出」を隠す。部屋から開いた一覧は、とじたら部屋に戻る
const unbook = () => { if (!host.dataset.book) return; delete host.dataset.book; V.over.textContent = ""; host.hidden = !S.on; };
new MutationObserver(() => { host.toggleAttribute("data-cover", !!$(".ref,.home", V.over)); if (!V.over.firstChild) unbook(); }).observe(V.over, { childList: true });
$("#bList").onclick = $("#near").onclick = () => S.G && V.list(S.G); $("#bMenu").onclick = () => V.menu(P, () => { V.over.textContent = ""; if (S.co) S.co.quit(); else if (link) link.send({ t: "give" }); else alone(home); }, link ? "降参" : "やめる");
[".side.me", ".side.foe"].forEach((s, i) => { const e = $(s); $(".tap", e).onclick = () => { const G = S.G; if (!G) return; if ((link || S.co) && i) return; const n = Math.floor(Math.random() * 4), y = CAST[G.p[i].id.split(":")[0]].yell; say(i, y[n % y.length]); sfx("call", { vol: 0.4 }); men[i].act(i ? "cast" : "atk"); (S.co || link)?.send({ t: "yell", n }); }; $(".ofuda", e).onclick = () => S.G && V.kit(S.G, i); $(".lab", e).onclick = () => S.G && V.list(S.G, i); });
// 自分の番でない時も、押した札を大きく見られる
let free = false; $("#game").addEventListener("pointerdown", () => (free = !ask && !S.co?.busy())); $("#game").addEventListener("click", (e) => { if (!free || ask || !S.G || near0(e).closest?.("button")) return; const c = under(e.clientX, e.clientY); if (c !== null) look(c); });
host.addEventListener("contextmenu", (e) => e.preventDefault());

// 1人用。表紙で「部屋へ」を押したら back を呼ぶ
function alone(back) { home = back; link = null; run(async () => { for (let again = null; ;) { $("#game").hidden = true; let o = again; if (!o) { music("select"); o = await race(V.title(P)); keep(); if (!o) return back(); } const r = await trip(o), me = o.run?.me || o.me; again = !r ? null : o.day ? { day: D_.today() } : { me, lv: o.run?.lvl || o.lv, deep: r === true ? o.run?.deep || o.deep : (P.deep = r) }; if (again?.deep) again.lv = "futsu"; } }).catch(() => {}); }
export const oni = (io) => ({
  begin(m) { link = { send: io.send }; seated = m.me; run(() => duel(m)).catch(() => {}); },
  snap(m) { for (const q of m.q) { q.at = performance.now(); if (q.t !== "yell") Q.push(q); else if (S.G) { const y = CAST[S.G.p[1].id.split(":")[0]].yell; say(1, y[q.n % y.length]); sfx("call", { vol: 0.4 }); men[1]?.act("cast"); } } if (Q.length) bell?.(); },
  over: (m) => new Promise((ok) => { Q.push({ ...m, t: "over", ok }); bell?.(); }), // 最後の一撃を見せ終えたら結果を出す
  // 部屋から見る一覧。charms はお守り、list は役
  async book(k) { host.dataset.book = 1; await fonts(); if (!host.dataset.book || S.on) return; size(); host.hidden = false; V.over.textContent = ""; V[k](null); }, unbook,
  kinds: Object.keys(CHARM).filter((c) => !CHARM[c].co).length, early: () => !S.G, front: () => alone(home), fold: () => { const e = V.over.lastElementChild; if (!e?.matches(".ref")) return false; V.shut(e); return true; },
  hint() { const d = D_.today(), r = P.drun?.day === d ? P.drun : null; return P.run ? `続き ${T_.nth(P.run)}人目` : !P.seen ? "" : r ? `今日の続き ${T_.nth(r)}人目` : P.day?.d === d ? `今日の記録 ${P.day.got}人抜き` : "今日の6人抜き 未挑戦"; }, // ロビーのボタンに添える一言
  saved: () => (lane === "drun" && P.drun && P.drun.day !== D_.today() ? "日付が変わった。続きは残らない" : P[lane] ? `${T_.nth(P[lane])}人目の${P[lane].loot ? "前" : "最初"}から再開できる` : "ここまでの分は残らない"),
  stop: halt, resume() {}, solo: alone,
  note(s) { if (S.on) pop(innerWidth / 2, 70, s, { size: 20, ms: 2600, up: 10 }); }, // 遊んでいる最中の知らせ
  who: (m, i) => (i !== seated && m.who[0] === m.who[1] ? m.who[i] + ":1" : m.who[i]), hue: (m, i) => (i !== seated && m.who[0] === m.who[1] ? skin(m.who[i] + ":1") : CAST[m.who[i]]).col, paint: (g, x, y, w, m) => poster(g, x, y, w, m.who[m.win]),
  peek: () => ({ show, turnTo, S, P, L, Q, V, T_, spot, plays, info, ask, G: S.G }),
});
export { P, pin, keep, out, stop, race, nap, read, buzz, one, guide, tip, slam, hurt, omen, dawn, tally, fonts, calmly, near0, look };
