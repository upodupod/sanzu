// 鬼札の台: 札の置き場、動き、火花、2人のリーダー、お守りの発動表示
// 画面はロビーと混ざらないよう、#oni の中の別の囲い(shadow root)に作る。見た目は oni.css
import { dress as dressed } from "./mark/pic.js";
import { MARK, MORE, WILD, TOP, bits, classOf, def, facing, lvOf, mkOf, sees, wt, CHARM, CLASS } from "./oni-core.js";
import { face } from "./oni-cards.js";
import { Fighter, eco, faceNode, tempo } from "./leaders.js";
import { CAST } from "./cast.js";
import { skin } from "./skin.js";
import { INK, RED, GOLD, brush, blot, seeded } from "./punk.js";
import { live, scenic } from "./oni-stage.js";
import { give, purge, shed, tend } from "./spare.js";
export const host = document.getElementById("oni"), root = host.attachShadow({ mode: "open" });
root.innerHTML = `<link rel="stylesheet" href="oni.css"><div id="app"><canvas id="bg"></canvas><canvas id="air"></canvas><div id="game" hidden>
<section class="side foe"><canvas class="hero"></canvas><button class="tap" aria-label="相手に話しかける"></button><button class="ofuda" aria-label="相手のお守り"></button><button class="lab" aria-label="役の一覧"></button><div class="plate"><b class="tn">相手の番</b><b class="nm"></b><div class="life"><b>0</b><i></i></div></div><div class="now"></div><div class="warn"></div></section>
<section class="side me"><canvas class="hero"></canvas><button class="tap" aria-label="ひとこと言う"></button><button class="ofuda" aria-label="自分のお守り"></button><button class="lab" aria-label="役の一覧"></button><div class="plate"><div class="life"><b>0</b><i></i></div><b class="tn">あなたの番</b><b class="nm"></b></div><div class="now"></div></section>
<button id="feed" aria-label="戦闘ログを開く"></button><button id="near" aria-label="役の一覧を開く"></button><div id="cards"></div><i id="burn"></i><div id="tip" role="status"></div><div class="calls foe"></div><div class="calls me"></div><div class="bits foe"></div><div class="bits me"></div>
<button id="bCharm">お守り</button><button id="bList">役</button><button id="bLog" aria-label="戦闘ログ">ログ</button><button id="bMenu">設定</button></div><canvas id="fx"></canvas><div id="pops"></div><div id="over"></div></div>`;
export const styled = new Promise((ok) => { const l = root.querySelector("link"); l.onload = l.onerror = ok; setTimeout(ok, 4000); });
tend(root); export const $ = (q, p = root) => p.querySelector(q), el = (tag, cls = "", html = "") => { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; };
export const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
export const S = { fast: 1, G: null, on: false }; // fast: 早送り、on: いま画面に出ているか、co: 道連れの間だけ入る。置き場と数字の見せ方をそちらに任せる
export const cast = (id) => { const k = id.split(":")[0]; return CAST[k] || S.co?.who(k); }; // 名前と色。リーダーか、道連れの敵
const naps = new Set(); export const wait = (ms) => new Promise((ok) => { const q = { ok, id: setTimeout(() => { naps.delete(q); ok(); }, ms / S.fast) }; naps.add(q); });
// 見せ場の待ち。画面を押して離したら e を消してすぐ先へ。ボタンを押した時は飛ばさない
export const glance = (ms, e) => new Promise((ok) => {
  let on = false; const at = (v) => v.composedPath()[0], end = () => { removeEventListener("pointerdown", down, true); removeEventListener("pointerup", up, true); ok(); }, down = (v) => (on = !at(v).closest?.("button,.ov:not(.dark)")), hush = (v) => at(v).closest?.("button") || v.stopPropagation();
  const up = () => { if (!on) return; e?.remove(); addEventListener("click", hush, { capture: true, once: true }); setTimeout(() => removeEventListener("click", hush, true), 300); setTimeout(end, 0); }; addEventListener("pointerdown", down, true); addEventListener("pointerup", up, true); wait(ms).then(end);
});
// 待っているものを全部すぐ終わらせる。途中でやめる時に使う
export const hurry = () => { for (const q of naps) { clearTimeout(q.id); q.ok(); } naps.clear(); bits_.forEach((b) => b.ok?.()); bits_ = []; pops.textContent = ""; side.forEach((e) => $(".bub", e)?.remove()); root.querySelectorAll(".calls,.bits").forEach((e) => (e.textContent = "")); };
// クラスの色。専用お守りの札もこの色
export const CC = { baku: "#ff3b52", noroi: "#c9a0ff", mori: "#8fc4ff", meki: "#8fe0c0", hori: "#ffa64d", igyo: "#f4f0e6" }, clan = (id, more = "") => { const k = classOf(id); return `<i class="cls" style="--c:${CC[k]}">${CLASS[k].n}${more}</i>`; };
export const FC = { カス: "#c8b9a0", 短冊: "#ff6a4a", タネ: "#b98a4a", 光: "#ffd21f", 酒: "#ff9db8", 月: "#b9c7ff", 備え: "#cfe3a0", 斬り: "#ff6f7f", 奥義: "#c9a6ff", 変わり札: "#5fe0c0" }, tint = (c) => CC[CHARM[c].k] || FC[CHARM[c].f], RAINBOW = "linear-gradient(100deg,#ff4d6d,#ffb31a,#fff27a,#5fe08a,#4db8ff,#b98aff,#ff4d6d)", RC = ["", "#6d5a50", "#2f7bff", RAINBOW];
export const GL = { chiri: "塵", fuki: "溜", kareki: "針", gomi: "山", tanza: "売", kusa: "草", shuzumi: "朱", obi: "帯", kemono: "道", kiba: "牙", tsukai: "獣", bake: "化", kagari: "篝", kasa: "傘", goko: "輝", iwato: "戸", sakana: "肴", hashigo: "梯", joren: "常", shuten: "呑", abura: "油", tsuna: "綱", sakasa: "逆", mie: "見", shiki: "季", nekoso: "根", mangetsu: "満", senri: "眼", nozoki: "覗", futokoro: "刀", oni: "鬼", hiroi: "拾", ushi: "丑", onsen: "湯", haisui: "背", niou: "仁", kaeri: "返", yaku: "厄", kachi: "祝", shunen: "執", dokuhai: "毒", shichu: "糸", ana: "穴", migawari: "代", kagami: "鏡", goraiko: "来", chohatsu: "挑", nami: "波", sasoi: "誘", shoki: "瘴", ochiba: "葉", mino: "蓑", oki: "起", michi: "潮", mukizu: "無", sente: "先", denko: "電", kuse: "癖", mikiri: "切", gekirin: "鱗", shichi: "質", urami: "恨", tatari: "祟", juso: "呪", kodoku: "蠱", takami: "高", uke: "流", nenrin: "輪", waki: "湧", mekuri: "手", nidomi: "二", kenbun: "聞", okifuda: "置", miyage: "土", zuan: "図", awase: "合", utsushi: "写", sumizome: "染", kokuin: "刻", naire: "名", soshin: "総", sumi: "墨", yokodori: "横", gofu: "護", kyomon: "経" };
export const MG = { haku: ["箔", "#e0a000"], nijo: ["重", "#ff6a1a"], rai: ["雷", "#7a3df0"], yakuso: ["薬", "#18a05a"], musubi: ["結", "#ff5a3c"], kage: ["獣", "#8a4b2a"], yobi: ["呼", "#1c8fd6"], bai: ["倍", "#e3142e"], hikari: ["光", "#ff4fd0"] };
// レベルの丸印。レベルのないお守りには付かない
export const pips = (c, lv) => (CHARM[c].v && lv ? `<i class="pp">${Array.from({ length: TOP }, (_, k) => (k < lv ? "<u></u>" : "<s></s>")).join("")}</i>` : "");
// 大きく見せる所では字の代わりに絵。置かれた場所で決まる
const BIG = [[".zoom", 132], [".pz2", 96], [".pick", 58], [".ln", 48], [".call", 44]], pict = (e, k) => (queueMicrotask(() => { const q = BIG.find(([s]) => e.closest(s)); if (q) dressed(e, k, q[1]); }), e);
export const ofu = (c, tag = "button", lv = 0) => { const e = el(tag, "of" + (CHARM[c].v && lv ? " lv" : ""), (GL[c] || CHARM[c].g) + pips(c, lv)); e.style.setProperty("--f", tint(c)); e.style.setProperty("--r", RC[CHARM[c].r]); e.dataset.c = c; if (tag === "button") e.setAttribute("aria-label", CHARM[c].n + (CHARM[c].v && lv ? " レベル" + lv : "")); return pict(e, c); };
// レア度。並・上・極の字と、極だけの虹の枠
// 入れかわる文をぜんぶ重ねて置く。高さはいちばん長い文のまま。どれを見せても下の並びが動かない。返すのは見せる文を変える口
export const stack = (e, L, now) => { const D = Object.entries(L).map(([k, s]) => Object.assign(el("span", "", s), { k })), show = (k) => D.forEach((s) => s.classList.toggle("on", s.k === k)); e.classList.add("stk"); e.replaceChildren(...D); show(now); return show; };
export const rank = (r, cls = "") => `<span class="rk r${r} ${cls}">${["", "並", "上", "極"][r]}</span>`, frame = () => el("span", "fr" + (eco.on ? " still" : ""));
export const relic = (k, tag = "span") => { const e = el(tag, "of rel", MORE[k].g); e.style.setProperty("--f", ["", "#d8c7b4", "#8fc4ff", "#ffd21f"][MORE[k].r]); e.dataset.c = k; if (tag === "button") e.setAttribute("aria-label", MORE[k].n); return pict(e, k); }; // 秘宝の印
export const seal = (k) => { const e = el("span", "of mark", MG[k][0]); e.style.setProperty("--f", MG[k][1]); return e; }; // 札効果の印
// お守り・札効果・リーダーの持ち味の印
export const emblem = (k, lv) => { if (k[0] !== "@") return CHARM[k] ? ofu(k, "span", lv) : MORE[k] ? relic(k) : seal(k); const e = el("span", "of led"), id = k.slice(1); if (CAST[id]) e.append(faceNode(id, 40, 44, 1, CAST[id].col)); else e.className = "of hel", (e.textContent = "主"); return e; };
// 道連れの2人の時だけ付く印。持った人の手札にだけ効くお守り(own 1)と、代償だけ持った人のもの(own 2)
export const lone = (D, n = 1, who = "自分") => (D.own === n && S.co?.two() ? `<span class="tagw me1">${who}だけ</span>` : "");
export const fee = (D, foe, who) => (D.b ? `<p class="cost"><i>代償</i>${facing(D.b, foe)}${lone(D, 2, who)}</p>` : ""), sign = (v) => (v > 0 ? "+" : "") + v;
// 札の下に付ける札効果の帯。自分の分は効きめ、相手の分は黒い帯に「敵の雷」。小さく置いた札では1字だけ
const band = (k, id, foe) => el("span", "st" + (foe ? " o" : ""), `<b>${MG[k][0]}</b><i>${foe ? "敵の" + MG[k][0] : def(k, id).s}</i>`);
const Q = $("#cards"), game = $("#game"), side = [$(".side.me"), $(".side.foe")];
export const L = {}; let K = [], dpr = 1, rough = 0;
export const fine = (top) => Math.min([top, 1.5, 1.2][rough], dpr); // 絵の細かさ。描くのに時間のかかるスマホだけ2段で下げる
export const sideOf = (i) => (S.co ? S.co.panel(i) : side[i]);
export function mini(c, cls = "") { const e = el("span", "mini " + cls), v = face(c, Math.round(Math.min(3, dpr) * 26)), k = el("canvas"); k.width = v.width; k.height = v.height; k.getContext("2d").drawImage(v, 0, 0); e.append(k); return e; }
export function big(c, w, mk, id) { const e = el("div", "k" + (mk ? " mk" : "")), i = el("div", "in"), v = face(c, Math.round(w * dpr)), k = el("canvas"); k.width = v.width; k.height = v.height; k.getContext("2d").drawImage(v, 0, 0); e.style.cssText = `position:relative;width:${w}px;height:${w * 1.6}px`; i.append(k); if (mk) { e.style.setProperty("--mc", MG[mk][1]); i.append(band(mk, id)); } e.append(i); return e; }

const inset = (k) => parseFloat(getComputedStyle(host.shadowRoot.getElementById("app")).getPropertyValue(k)) || 0;
// 横持ちのスマホ。左に相手と自分、右に場と手札。置き場の座標は右の列の左端が0、左の列はマイナス
const lying = (iw, ih) => { if (S.co || iw < ih * 1.5 || ih > 520) return null; const sl = inset("--sl"), sb = inset("--sb") * 0.5, b = inset("--sr") + 29, a = Math.max(8, sl), u = Math.min((ih - sb) / 372, (iw - a - b) / 716), W = 352 * u, ox = iw - b - W, lw = Math.min(ox - a - 10 * u, 400 * u); return { W, u, ox, lw, lx: -10 * u - lw, sl, sb }; };
const fit = (iw, ih) => { const l = lying(iw, ih); if (l) return [l.W, l.u]; const W = Math.min(iw, ih * 0.64, 560); return [W, Math.min(W / 360, ih / 634)]; }, grain = (bw) => Math.round(bw * Math.min(Math.min(3, devicePixelRatio || 1), 2.5));
// 対局の前に札の絵を1枚ずつ用意しておく。始まりで止まらないように
export function warm() { const w = grain(56 * fit(innerWidth, innerHeight)[1]); let c = -1; const go = () => { face(c, w); if (++c < 48) setTimeout(go, 30); }; setTimeout(go, 200); }
export function size() {
  const iw = innerWidth, ih = innerHeight; dpr = Math.min(3, devicePixelRatio || 1); const [W, u] = fit(iw, ih), on = lying(iw, ih); Object.assign(L, { W, H: ih, u, ox: (iw - W) / 2, wide: !!on, lx: S.co ? undefined : 0, lw: W }, on); const lx = L.lx || 0, lw = L.lw, rt = W - lx - lw; host.style.setProperty("--u", u + "px"); game.style.width = W + "px"; game.style.left = on ? L.ox + W / 2 + "px" : ""; $("#bMenu").style.right = on ? "-29px" : ""; // rt: 左の列の右端までのへだたり
  const sp = Math.max(0, ih - 634 * u), g = sp / 6; L.bw = 56 * u; L.bh = L.bw * 1.6; L.foe = { y: 0, h: 130 * u + g }; L.me = { h: 122 * u + g }; L.hy = ih - 6 * u - L.bh / 2 - Math.min(12 * u, g * 0.4); L.me.y = L.hy - L.bh / 2 - 30 * u - L.me.h - g * 0.3; L.ny = L.me.y - 42 * u; L.fy0 = L.foe.h + 12 * u; L.fy1 = L.ny - 28 * u; L.drop = L.me.y + L.me.h * 0.6;
  if (on) { const h = ih - on.sb; L.hy = h - 6 * u - L.bh / 2; L.ny = L.hy - L.bh / 2 - 50 * u; L.fy0 = 10 * u; L.fy1 = L.ny - 28 * u; L.drop = L.ny + 6 * u; const m = h - 252 * u; L.foe.h = 130 * u + m * 0.4; L.me.h = 122 * u + m * 0.32; L.me.y = h - L.me.h - 4 * u; }
  const fh = Math.min((L.fy1 - L.fy0 - 7 * u) / 2, 96 * u), fw = Math.min(fh / 1.6, (W - 12 * u - 25 * u) / 6); L.fw = fw; L.fh = fw * 1.6; L.fs = fw / L.bw;
  for (const c of [$("#bg"), $("#fx")]) { c.width = iw * Math.min(2, dpr); c.height = ih * Math.min(2, dpr); } bg();
  const pw = [150 * u, 156 * u]; side.forEach((e, i) => { const q = i ? L.foe : L.me, hr = $(".hero", e), t = $(".tap", e); e.style.cssText = `top:${q.y}px;height:${q.h}px;` + (on ? `left:${lx}px;right:auto;width:${lw}px` : ""); const w = pw[i], h = q.h + (i ? 0 : 26 * u), x = i ? lw - w : 0; hr.style.cssText = `left:${x}px;top:${i ? 0 : -26 * u}px;width:${w}px;height:${h}px`; const z = fine(2); hr.width = w * z; hr.height = h * z; hr.z = z; t.style.cssText = `left:${i ? x + 10 * u : 0}px;top:0;width:${w - 10 * u}px;height:${q.h}px`; const pl = $(".plate", e); pl.style.cssText = i ? `right:${5 * u}px;bottom:${2 * u}px` : `left:${5 * u}px;bottom:${2 * u}px`; });
  // 取った札の置き場。[左, 上, 幅, 高さ]
  const gx = (i) => lx + (i ? 5 * u : 150 * u), gw = lw - 155 * u, rh = 37 * u; L.g = [0, 1].map((i) => { const y = i ? L.foe.y + 42 * u + (L.foe.h - 130 * u) * 0.7 : L.me.y + 40 * u + (L.me.h - 122 * u) * 0.7, x = gx(i); return { 8: [x, y, gw * 0.4, rh], 4: [x + gw * 0.42, y, gw * 0.58, rh], 2: [x, y + rh + 3 * u, gw * 0.5, rh], 1: [x + gw * 0.52, y + rh + 3 * u, gw * 0.48, rh] }; });
  // ex: 左上の「退出」の幅
  const ex = on ? Math.max(0, on.sl + 27 - L.ox - lx) : Math.max(0, 27 - L.ox); L.hh = { x: lx + 12 * u + ex, y: 21 * u, w: 117 * u - 12 * u - ex }; const bw = Math.max(41, 40 * u), out = !on && u < 0.9 && L.ox > 3 * bw + 60; // out: ボタンを台の右の空きに出す
  L.cs = 0; L.of = [{ x: 120 * u, y: L.g[0][8][1] - 35 * u - L.me.y, w: lw - 2 * bw - 62 * u - 120 * u }, { x: 131 * u, y: 5 * u, w: lw - 131 * u - 128 * u }]; side.forEach((e, i) => ($(".ofuda", e).style.cssText = `left:${L.of[i].x}px;top:${L.of[i].y}px;width:${L.of[i].w}px;height:${32 * u}px`));
  $(".now", side[1]).style.cssText = `right:${64 * u}px;bottom:${-13 * u}px`; $(".now", side[0]).style.cssText = `left:${60 * u}px;bottom:${32 * u}px`; $(".bits.foe").style.cssText = `right:${rt + 62 * u}px;bottom:${ih - L.foe.h + 40 * u}px`; $(".bits.me").style.cssText = `left:${lx + 60 * u}px;bottom:${ih - L.me.y - L.me.h + 62 * u}px`; $(".warn", side[1]).style.cssText = `left:${5 * u}px;bottom:${-12 * u}px`;
  $("#near").style.cssText = `left:${5 * u}px;right:${5 * u}px;top:${L.ny}px;height:${38 * u}px`; $("#tip").style.cssText = `left:${5 * u}px;right:${5 * u}px;top:${L.ny}px;height:${38 * u}px`; $(".calls.foe").style.cssText = `left:0;right:0;top:${L.fy0}px`; $(".calls.me").style.cssText = `left:0;right:0;bottom:${ih - L.ny + 28 * u}px`; $("#feed").style.cssText = `left:${5 * u}px;right:${5 * u}px;top:${L.ny - 26 * u}px;height:${23 * u}px`; [["#bLog", 0], ["#bList", 1], ["#bCharm", 2]].forEach(([k, n]) => ($(k).style.cssText = `right:${out ? -(3 - n) * bw - 8 : rt + 3 * u + n * bw}px;top:${L.g[0][8][1] - 42 * u}px`));
  for (const k of K) if (k) dress(k); if (S.G) { S.co?.layout?.(); labels(); place(S.G, true); }
}
// 背景。ステージの絵を敷き、札の置かれる所を暗く落とす。相手の側だけ相手の色をかぶせる
export function bg() {
  if (S.co && S.G) { const c = $("#bg"), g = c.getContext("2d"), z = c.width / innerWidth; g.setTransform(z, 0, 0, z, 0, 0); return S.co.scene(g, innerWidth, innerHeight); }
  const c = $("#bg"), g = c.getContext("2d"), z = c.width / innerWidth, W = innerWidth, H = innerHeight, u = L.u, y = L.foe.h; g.setTransform(z, 0, 0, z, 0, 0); scenic(g, S.G?.ground || "toba", W, H); if (L.wide) return lay(g, W, H);
  const q = g.createLinearGradient(0, 0, 0, H); [[0, 0], [(y - 10 * u) / H, 0.1], [L.fy0 / H + 0.04, 0.32], [L.fy1 / H, 0.34], [L.me.y / H, 0.52], [1, 0.62]].forEach(([k, a]) => q.addColorStop(Math.min(1, k), `rgba(9,3,9,${a})`)); g.fillStyle = q; g.fillRect(0, 0, W, H);
  const half = (d) => { g.beginPath(); g.moveTo(-10, y + d * u); g.lineTo(W + 10, y - (18 - d) * u); g.lineTo(W + 10, -10); g.lineTo(-10, -10); g.closePath(); };
  g.save(); half(-6); g.clip(); const f = g.createLinearGradient(L.ox, 0, L.ox + L.W, 0); f.addColorStop(0, "rgba(11,5,7,.74)"); f.addColorStop(0.5, "rgba(11,5,7,.6)"); f.addColorStop(0.72, "rgba(11,5,7,0)"); g.fillStyle = f; g.fillRect(0, 0, W, y + 20); g.restore();
  for (const [d, w, k] of [[-1, 13, INK], [-1, 5, S.fc || "#a80f26"]]) { g.beginPath(); g.moveTo(-10, y + d * u); g.lineTo(W + 10, y - (18 - d) * u); g.lineWidth = w * u; g.strokeStyle = k; g.stroke(); }
  g.save(); g.translate(0, L.me.y + 10 * u); g.rotate(-0.035); g.globalAlpha = 0.9; brush(g, -20, 18 * u, W + 60, 46 * u, S.mc || "#3a1520", 4, 0.3); g.restore();
}
// 横持ちの台。右は場と手札の盆、左は上に相手、下に自分
function lay(g, W, H) {
  const { u, ox } = L, x0 = ox + 1 * u, x1 = ox - 14 * u, y = L.foe.h + 6 * u, left = () => { g.beginPath(); g.moveTo(-10, -10); g.lineTo(x0, -10); g.lineTo(x1, H + 10); g.lineTo(-10, H + 10); g.closePath(); };
  g.fillStyle = "rgba(9,3,9,.4)"; g.fillRect(0, 0, W, H); g.save(); left(); g.clip(); const f = g.createLinearGradient(ox + L.lx, 0, ox, 0); f.addColorStop(0, "rgba(11,5,7,.7)"); f.addColorStop(0.5, "rgba(11,5,7,.5)"); f.addColorStop(0.8, "rgba(11,5,7,0)"); g.fillStyle = f; g.fillRect(0, 0, ox + 10, y); g.fillStyle = "rgba(11,5,7,.45)"; g.fillRect(0, y, ox + 10, H);
  g.save(); g.translate(0, L.me.y + 8 * u); g.rotate(-0.035); g.globalAlpha = 0.9; brush(g, -20, 18 * u, ox + 60, 46 * u, S.mc || "#3a1520", 4, 0.3); g.restore();
  for (const [w, k] of [[13, INK], [5, S.fc || "#a80f26"]]) { g.beginPath(); g.moveTo(-10, y); g.lineTo(ox + 10, y - 12 * u); g.lineWidth = w * u; g.strokeStyle = k; g.stroke(); } g.restore();
  for (const [w, k] of [[12, INK], [4, RED]]) { g.beginPath(); g.moveTo(x0, -10); g.lineTo(x1, H + 10); g.lineWidth = w * u; g.strokeStyle = k; g.stroke(); }
}
// 札。裏と表の2枚を持つ。表は初めて見せる時に描く。山に積んだままの札のぶんの記憶を使わない
export const real = (c) => S.co?.face?.(c) ?? c; // 台の番号から札の絵柄へ。山札を組む遊びでは同じ絵柄が何枚もある
const coat = (n, c, w) => { const v = face(real(c), w); n.width = v.width; n.height = v.height; n.getContext("2d").drawImage(v, 0, 0); }, open = (k) => { if (k.up && k.at !== k.w) { k.at = k.w; coat(k.f, k.c, k.w); } };
function dress(k) { k.e.style.width = L.bw + "px"; k.e.style.height = L.bh + "px"; const w = grain(L.bw); if (k.w !== w) { k.w = w; coat(k.b, -1, w); } open(k); }
// 変わり札は、いるものだけ台に足す。使い終えた札は消す
export function grow(ids) { const [x, y] = deckAt(); for (const c of ids) if (!K[c]) { K[c] = sheet(c); dress(K[c]); Q.append(K[c].e); put(c, x, y, L.fs, 0, 1, false, 0); } }
export const wipe = (c) => { if (c > 47 && K[c]) { K[c].e.remove(); delete K[c]; } }, every = () => K.flatMap((k) => (k ? [k.c] : []));
const sheet = (c) => { const e = el("div", "k dn"), i = el("div", "in"), f = el("canvas", "f"), b = el("canvas", "b"); i.append(f, b); e.append(i); e.dataset.c = c; return { c, e, i, f, b }; };
export const bare = () => { Q.textContent = ""; K = []; }; // 前の勝負の札を片づける
export function make(mk, mk2 = {}, id) { Q.textContent = ""; K = Array.from({ length: 48 }, (_, c) => { const k = sheet(c), { e, i } = k; if (mk[c]) { e.classList.add("mk"); e.style.setProperty("--mc", MG[mk[c]][1]); i.append(band(mk[c], id)); } if (mk2[c]) i.append(band(mk2[c], "", 1)); dress(k); Q.append(e); return k; }); }
export const node = (c) => K[c]?.e;
export function put(c, x, y, s, r = 0, z = 1, up = true, ms) { const k = K[c]; if (!k) return; Object.assign(k, { x, y, s, r, z, up }); open(k); k.e.style.zIndex = z; k.e.classList.toggle("dn", !up); k.e.classList.toggle("sm", s < 0.6); k.e.classList.toggle("hd", s >= 1); k.e.style.transitionDuration = ms === undefined ? "" : ms / S.fast + "ms"; k.e.style.transform = `translate(${x - L.bw / 2}px,${y - L.bh / 2}px) rotate(${r}deg) scale(${s})`; }
// 裏向きの2枚の場所を、見えないところで入れ替える。相手の札は番号が分からないので、めくれた時に中身を合わせる
export function swap(a, b) { if (a === b || !K[a] || !K[b]) return; const [p, q] = [a, b].map((c) => { const { x, y, s, r, z, up } = K[c]; return [x, y, s, r, z, up, 0]; }); if (p[0] === undefined || q[0] === undefined) return; put(a, ...q); put(b, ...p); void K[a].e.offsetWidth; void K[b].e.offsetWidth; }
export const spot = (c) => [K[c].x + L.ox, K[c].y];
// 指の下にある表向きの札。重なっていたら上のもの
export function under(x, y, near = 1) { let b = null; for (const k of K) { if (!k?.up || k.x === undefined) continue; const w = (L.bw * k.s) / 2 * near, h = (L.bh * k.s) / 2 * near; if (Math.abs(x - L.ox - k.x) <= w && Math.abs(y - k.y) <= h && (!b || k.z >= b.z)) b = k; } return b ? b.c : null; }
export const slots = []; // 場のどの升に、どの札があるか
export function seat(c) { let i = slots.indexOf(c); if (i < 0) { i = [2, 7, 1, 6, 3, 8, 0, 5, 4, 9].find((n) => slots[n] === undefined); if (i === undefined) { i = 10; while (slots[i] !== undefined) i++; } slots[i] = c; } return i; }
export function cell(i, n) { const u = L.u, col = Math.max(5, Math.ceil(n / 2)), x0 = 6 * u + L.fw + 9 * u, w = L.W - x0 - 6 * u - L.fw, k = i < 10 ? i % 5 : 5 + ((i - 10) >> 1), row = i < 10 ? Math.floor(i / 5) : (i - 10) & 1; return [x0 + L.fw / 2 + (w * k) / (col - 1), (L.fy0 + L.fy1) / 2 + (row ? 1 : -1) * (L.fh / 2 + 3 * u)]; }
export const deckAt = () => [6 * L.u + L.fw / 2, (L.fy0 + L.fy1) / 2];
export const shows = (G, i, c) => { const p = G.p[i]; const b = bits(c, p); return b & 8 ? 8 : b & 4 ? 4 : b & 2 ? 2 : 1; };
export function place(G, now) {
  if (S.co?.board) return S.co.board(now);
  const u = L.u, ms = now ? 0 : undefined, me = G.p[0], foe = G.p[1]; for (let i = 0; i < slots.length; i++) if (slots[i] !== undefined && !G.field.includes(slots[i])) slots[i] = undefined; while (slots.length > 10 && slots[slots.length - 1] === undefined) slots.pop();
  for (const c of G.field) seat(c); const n = Math.max(10, slots.length); G.field.forEach((c) => { const [x, y] = cell(slots.indexOf(c), n); put(c, x, y, L.fs, ((c * 37) % 7) - 3, 5, true, ms); });
  const [dx, dy] = deckAt(); const see3 = G.seen ?? sees(G, 0), sag = S.co ? 0 : (see3 - 1) * 9 * u, gap = S.co && see3 > 1 ? Math.min(19 * u, (dy - L.fh / 2 - L.fy0 + 7 * u) / (see3 - 1)) : 19 * u; // 千里眼。2枚め3枚めは上にずらして数字を見せる
  G.deck.forEach((c, i) => { const q = Math.min(5, G.deck.length - i - 1), v = i < see3; put(c, dx - q * 0.7 * u, dy - q * 0.9 * u + (v ? sag - i * gap : Math.max(0, sag)), L.fs, 0, 20 - i, v, ms); });
  if (K[WILD]) K[WILD].e.classList.toggle("wild", me.ch.has("oni") && me.hand.includes(WILD)); hand(G, now); const see = me.ch.has("nozoki"); S.co?.place?.(G, ms); foe.hand.forEach((c, i) => put(c, L.hh.x + i * Math.min((see ? 13.6 : 11.5) * u, L.hh.w / Math.max(1, foe.hand.length - 1)), L.hh.y, see ? 0.38 : 0.34, (i - (foe.hand.length - 1) / 2) * 1.5, 3 + i, see, ms));
  for (const i of [0, 1]) for (const b of [8, 4, 2, 1]) { const A = G.p[i].cap.filter((c) => shows(G, i, c) === b), [x, y, w, h] = L.g[i][b], s = L.cs || 0.385, mw = L.bw * s, x0 = x + 17 * u + mw / 2, st = Math.min(b === 1 ? 7 * u : 15 * u, (w - 19 * u - mw) / Math.max(1, A.length - 1)); A.forEach((c, k) => put(c, x0 + k * st, y + h / 2, s, 0, 3 + k, true, ms)); }
}
export function hand(G, now, sel = G.sel ?? null) { if (S.co?.board) return S.co.board(now); const H = G.p[0].hand, n = H.length, u = L.u, st = Math.min(L.bw * 0.92, (L.W - 8 * u - L.bw) / Math.max(1, n - 1)), x0 = L.W / 2 - (st * (n - 1)) / 2; H.forEach((c, i) => { const up = c === sel ? 22 * u : S.turn === 1 ? -9 * u : K[c].can ? (G.p[2] ? 3 : 7) * u : -3 * u; put(c, x0 + i * st, L.hy - up, c === sel ? 1.12 : 1, 0, c === sel ? 28 : 8 + i, true, now ? 0 : undefined); }); }
export const can = (c, v) => { K[c].can = v; K[c].e.classList.toggle("can", !!v); };
export function clear() { for (const k of K) { if (!k) continue; k.can = false; k.e.className = k.e.className.replace(/ ?\b(can|hand|aim|dim)\b/g, ""); $(".tg", k.e)?.remove(); } }
// 相手がいま取った札、場に出した札の目印。自分が動くまで残す
export const fresh = (L) => { for (const k of K) if (k) k.e.classList.toggle("new", !!L?.includes(k.c)); };
export function labels() { const G = S.G; if (S.co) return S.co.labels(); for (const i of [0, 1]) { const e = $(".lab", side[i]); e.textContent = ""; const p = G.p[i], q = i ? L.foe : L.me, ct = { 8: 0, 4: 0, 2: 0, 1: 0 }; for (const c of p.cap) for (const b of [8, 4, 2, 1]) if (bits(c, p) & b) ct[b] += b === 8 ? 1 : wt(c, p); for (const [b, n] of [[8, "光"], [4, "タネ"], [2, "短冊"], [1, "カス"]]) { const [x, y, , h] = L.g[i][b], s = el("span", ct[b] ? "go" : "", [...n].join("<br>") + `<b${ct[b] > 9 ? " class=w" : ""}>${ct[b]}</b>`); s.style.cssText = `left:${x - L.lx}px;top:${y - q.y + (b === 8 ? 5 : 0) * L.u}px;width:${16 * L.u}px`; e.append(s); } } }

// リーダー
export const men = [null, null, null]; const lifeEl = side.map((e) => $(".life", e)), shown = [0, 0];
export function seatMen(a, b, c, ...more) { [a, b, c, ...more].forEach((id, i) => { men[i] = id ? new Fighter(id) : null; if (!id) return; const m = men[i], f = m.act; m.who = id.split(":")[0]; m.act = (k) => { f.call(m, k); kick(); }; }); const hue = (id) => skin(id)?.col || cast(id).col; S.fc = mix(hue(b), 0.62); S.mc = mix(hue(a), 0.42); if (S.co) return S.co.seated([a, b, c, ...more], hue); [a, b].forEach((id, i) => { $(".nm", side[i]).textContent = cast(id).name; lifeEl[i].style.setProperty("--c", mix(hue(id), 0.72)); }); bg(); }
export const mix = (h, k) => `rgb(${[1, 3, 5].map((i, n) => Math.round(parseInt(h.slice(i, i + 2), 16) * k + [11, 5, 7][n] * (1 - k))).join()})`;
export function life(i, v, max, now) { if (S.co) return S.co.life(i, v, max, now); const e = lifeEl[i], b = $("b", e); e.classList.toggle("low", v <= max * 0.3); e.classList.toggle("hun", max > 99); if (men[i]) men[i].low = v <= max * 0.3 ? 1 : 0; const from = shown[i]; shown[i] = v; if (now || from === v) { b.textContent = v; return; } const t0 = performance.now(); const f = (t) => { if (shown[i] !== v) return; const k = Math.min(1, (t - t0) / 380); b.textContent = Math.round(from + (v - from) * k); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); e.animate([{ transform: "scale(1.5) rotate(-8deg)" }, { transform: "none" }], { duration: 380, easing: "ease-out" }); }
export const heart = (i) => { if (S.co) return S.co.heart(i); const r = lifeEl[i].getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
// どちらの番か。番の人は明るく、名前が「〜の番」に変わる。待つ人は暗く、自分の手札は下がって暗くなる
export function whose(i) { const was = S.turn; S.turn = i; side.forEach((e, k) => { e.classList.toggle("on", k === i); e.classList.toggle("off", i >= 0 && k !== i); }); Q.classList.toggle("wait", i === 1); if (was !== i && S.G && K.length) hand(S.G); return was !== i; }
export function say(i, s, hold) { $(".bub", side[i])?.remove(); if (!s) return; const b = el("div", "bub" + (hold ? " hold" : ""), s); b.style.cssText = i ? `right:${84 * L.u}px;top:${46 * L.u}px` : `left:${62 * L.u}px;top:${-8 * L.u}px`; side[i].append(b); if (!hold) setTimeout(() => b.remove(), 1700); }
// お守りの並び。同じお守りは1つにまとまって丸印が増える。相手の分は、効くまで裏向き。入りきらない分は「+3」
export function ofudas(G) { if (S.co) return S.co.ofudas(G); side.forEach((e, i) => { const o = $(".ofuda", e), p = G.p[i], m = Object.keys(p.mk).length, room = (i ? 6 : 5) - (m ? 1 : 0), all = [...p.ch, ...Array(i ? G.hid || 0 : 0).fill("")], A = all.length > room ? all.slice(0, room - 1) : all, more = all.length - A.length, n = A.length + (more ? 1 : 0) + (m ? 1 : 0), w = 22 * L.u, st = Math.min(25 * L.u, (L.of[i].w - w) / Math.max(1, n - 1)); o.textContent = ""; [...A.map((c) => (c ? ofu(c, "span", lvOf(p, c)) : el("span", "of back", "?"))), ...(more ? [el("span", "of plus", "+" + more)] : []), ...(m ? [el("span", "of mark cnt", `<i>札</i>${m}`)] : [])].forEach((q, k) => { q.style.left = k * st + "px"; o.append(q); }); }); }
// その局だけ増えた札効果の帯
export function stain(G) { G.p.slice(0, 2).forEach((p, i) => { for (const c in p.tmp) { const k = K[c]; if (!k || p.mk[c] || k.tmp?.[i]) continue; (k.tmp ||= {})[i] = 1; if (i) k.i.append(band(p.tmp[c], "", 1)); else { k.e.classList.add("mk"); k.e.style.setProperty("--mc", MG[p.tmp[c]][1]); k.i.append(band(p.tmp[c], p.id)); } } }); }
// 発動の札。名前と効果と、起きたことの数字をその場で読めるように出す
export function plate(k, v, up, foe, bad, who = foe ? 1 : 0) { const p = S.G?.p[who], lv = (p && CHARM[k] && lvOf(p, k)) || 1, D = def(k, p?.id, lv), e = el("div", "call" + (who > 1 ? " pal" : "") + (up ? " up" : "") + (bad ? " bad" : "")); e.style.setProperty("--k", CHARM[k] ? tint(k) : MORE[k] ? GOLD : MARK[k] ? MG[k][1] : CAST[k.slice(1)].col); if (D.r === 3) e.append(frame()); e.append(emblem(k, lv), el("div", "", `<b>${D.n}${D.r === 3 ? rank(3, "s") : ""}</b>${bad ? fee(D, foe) : `<p>${facing(D.t, foe)}</p>`}`), el("em", "", facing(v, foe))); return e; }
export function call(i, k, v, { up, bad, ms = 1900, who } = {}) { const box = $(i ? ".calls.foe" : ".calls.me"); while (box.children.length > 1) box.firstChild.remove(); const e = plate(k, v, up, who > 1 ? 0 : i, bad, who), d = i ? 1 : -1; box.append(e); e.animate([{ transform: `translateX(${d * 105}%)` }, { transform: `translateX(${d * -2}%)`, offset: 0.09 }, { transform: "none", offset: 0.13 }, { transform: "none", opacity: 1, offset: 0.9 }, { transform: `translateX(${d * 18}%)`, opacity: 0 }], { duration: ms / Math.sqrt(S.fast), easing: "ease-out" }).onfinish = () => e.remove(); }
// 札を選ぶ番になったら、場に重なっている板をしまう。出てすぐの板は読む時間だけ残す
export const tidy = () => { for (const e of root.querySelectorAll(".calls .call")) { const a = e.getAnimations()[0], end = a?.effect.getTiming().duration * 0.9; if (a) setTimeout(() => a.playState === "running" && a.currentTime < end && (a.currentTime = end), Math.max(0, 1300 / S.fast - a.currentTime)); } };
// 小さな知らせ。印と数字だけ。文と倍率が増えた時など、手を止めずに出す
export function bit(i, k, v, lv, at) { const e = el("div", "bit"), box = $(i ? ".bits.foe" : ".bits.me"); e.append(emblem(k, lv), el("span", "", v)); if (at) { e.classList.add("at"); e.style.left = at[0] + "px"; e.style.top = at[1] + "px"; pops.append(e); } else { while (box.children.length > 2) box.firstChild.remove(); box.append(e); } e.animate([{ transform: "scale(.4)", opacity: 0 }, { transform: "scale(1.18)", opacity: 1, offset: 0.1 }, { transform: "none", offset: 0.18 }, { transform: "none", opacity: 1, offset: 0.82 }, { transform: "translateY(-30%)", opacity: 0 }], { duration: 1500 / Math.sqrt(S.fast) }).onfinish = () => e.remove(); }
export function fire(i, c) { const E = sideOf(i); if (!E) return; const o = $(`.of[data-c="${c}"]`, E); if (!o) return void $(".of.plus", E)?.animate([{ transform: "scale(1.6)" }, { transform: "none" }], 400); o.classList.remove("fire"); void o.offsetWidth; o.classList.add("fire"); }
// 描く順番。動きがある間だけ毎コマ、待っている間は1秒に12回だけ起きる
const own = side.map((e) => $(".hero", e)), at = [0, 0, 0, 0, 0]; let lg = own;
// 立ち絵を描く紙。道連れでは5枚まで(自分、敵、相棒、敵、敵)使う。fit に足もとの場所と大きさを入れておく
export const heroOf = (i) => lg[i], easels = (C) => { lg = C || own; for (const r of reel) r.key = ""; }; let last = 0, raf = 0, nap = 0, busy = false, cost = 0;
const kick = () => { if (!S.on || raf) return; clearTimeout(nap); busy = false; raf = requestAnimationFrame(loop); };
export function awake(on) { S.on = on; host.hidden = !on; cancelAnimationFrame(raf); clearTimeout(nap); raf = 0; if (on) { size(); kick(); } else shelve(); }
const shelve = () => reel.forEach((r) => { give(r.c); r.key = ""; }); shed(() => game.hidden && shelve());
// 絵の失敗で動きを止めない。続く時は置き場を全部空けてやり直す
let miss = 0; export const slip = (e) => { if (!(miss++ % 60)) console.error(e?.stack || e); if (miss % 60 === 20) purge(true); };
function loop(t) {
  raf = 0; if (!S.on) return; try { onFrame(t); } catch (e) { slip(e); busy = false; } if (busy) raf = requestAnimationFrame(loop); else nap = setTimeout(() => (raf = requestAnimationFrame(loop)), eco.on ? 78 : 22);
}
function onFrame(t) {
  const dt = Math.max(0, Math.min(0.05, (t - last) / 1000)); last = t; if (busy) tempo(dt); busy = false;
  if (!game.hidden && men[0]) for (let i = 0; i < men.length; i++) { const m = men[i]; if (!m || !lg[i]?.width) continue; const rest = !m.a && m.rest > 0.9; if (!rest) busy = true; if (t - at[i] > (rest ? (eco.on ? 78 : 30) : cost > 12 ? 95 : cost > 5.5 ? 55 : 30)) { const d = Math.min(0.1, (t - at[i]) / 1000); at[i] = t; rest ? still(i, m, d) : act(i, m, d); } }
  air(t); spark(dt); if (bits_.length || dirty || shk > 0) busy = true;
}
// g, X, Y: 描きため用の紙と、その中のマス
function man(i, m, d, g = lg[i].getContext("2d"), X = 0, Y = 0) { const c = lg[i], z = c.z, w = c.width / z, h = c.height / z, s = h / 246; g.setTransform(z, 0, 0, z, X, Y); g.clearRect(0, 0, w, h); if (c.fit) { m.draw(g, c.fit.x, c.fit.y, c.fit.s, !!i, d, { rimw: 9 }); c.now = -1; return; } m.draw(g, w * (i ? 0.55 : 0.43), h + 100 * s, s, !!i, d, { rimw: 9 }); c.now = -1; }
// 背景の動き(灯り、水面、火の粉)。1秒に14回。「長もち」と時間のかかるスマホでは回数を減らす
const veil = $("#over"); let when = 0, heavy = 0, clean = true; function air(t) {
  if (t - when < (eco.on ? 190 : heavy > 40 || rough ? 130 : 66)) return; when = t; const c = $("#air"), W = innerWidth, H = innerHeight, g = c.getContext("2d"), off = !S.G?.ground || game.hidden || veil.firstChild; if (off) { if (!clean) g.clearRect(0, 0, c.width, c.height); clean = true; return; }
  if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } else g.clearRect(0, 0, W, H); clean = false; const t0 = performance.now(); live(g, S.G.ground, W, H, t / 1000); heavy = Math.max(0, Math.min(60, heavy + (performance.now() - t0 > 4 ? 3 : -1)));
}
// リーダーの絵に時間がかかるスマホでは、描く回数と細かさを減らして札の動きをなめらかに保つ
function act(i, m, d) { const t0 = performance.now(); man(i, m, d); cost += (performance.now() - t0 - cost) * 0.05; if (cost > 10 && rough < 2) { rough++; cost = 6; const z = fine(9); for (const c of lg) if (c.z > z) { const k = z / c.z; c.width *= k; c.height *= k; c.z = z; } } }
// 待っている間の絵。吸って吐くまでの1息を描きため、あとは往復で使い回す。描き直しがほぼいらない
// 描きためた絵は足もとを支えにゆっくり揺らす。1枚を貼るだけなので毎秒30回でも軽く、止まって見えない
const sway = (g, r, x, y, W, H, m) => { const k = Math.min(1, (m.rest - 0.9) / 1.4) * (m.low ? 1.5 : 1), t = m.sw || 0; g.setTransform(1, 0, k * (0.017 * Math.sin(t * 1.15) + 0.008 * Math.sin(t * 2.3 + 1)), 1 + k * 0.011 * Math.sin(t * 2.1), -k * (0.017 * Math.sin(t * 1.15) + 0.008 * Math.sin(t * 2.3 + 1)) * H, -k * 0.011 * Math.sin(t * 2.1) * H); g.drawImage(r.c, x, y, W, H, 0, 0, W, H); };
const reel = [0, 1, 2, 3, 4].map(() => ({ c: document.createElement("canvas"), key: "", has: [], on: false }));
function still(i, m, s) {
  const c = lg[i], r = reel[i], W = c.width, H = c.height, v = 2.1 + m.low * 2, N = Math.round(37.7 / v), key = [m.id, m.low, W, H].join(); if (r.key !== key) { r.key = key; r.has = []; r.on = false; r.c.width = W * 6; r.c.height = H * Math.ceil(N / 6); }
  m.rest += s; m.sw = (m.sw || 0) + s; const a = (((m.t + s) * v + Math.PI / 2) / 6.28319) % 1, j = Math.min(N - 1, Math.floor((a < 0.5 ? a * 2 : 2 - a * 2) * N)), x = (j % 6) * W, y = Math.floor(j / 6) * H;
  const g = c.getContext("2d"), put = () => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); sway(g, r, x, y, W, H, m); };
  if (r.has[j]) { m.t += s; return put(); }
  if (j === 0 || j === N - 1) r.on = true; m.rest -= s; if (!r.on) return man(i, m, s);
  // 紙のマスへ直接描く。画面に描いてから写すと、iPhone系のブラウザでは写しが空のまま残ることがある
  const q = r.c.getContext("2d"); m.wait = 1; q.save(); q.setTransform(1, 0, 0, 1, 0, 0); q.beginPath(); q.rect(x, y, W, H); q.clip(); man(i, m, s, q, x, y); q.restore(); r.has[j] = true; put();
}

// 火花
const fx = $("#fx"), fg = fx.getContext("2d"); let bits_ = [], dirty = false;
// 粒の種類: ink 墨、shard かけら、petal 花びら、spark 光の筋、ember 火の粉、wisp 人魂
const SPAN = { petal: [0.6, 0.6], spark: [0.16, 0.24], ember: [0.45, 0.6], wisp: [0.4, 0.5] };
export function burst(x, y, col, n = 14, v = 260, kind = "ink") { kick(); if (calm) n = Math.min(5, n); const [d0, d1] = SPAN[kind] || [0.3, 0.45]; for (let i = 0; i < n && bits_.length < 260; i++) { const a = Math.random() * 6.283, q = v * (0.35 + Math.random()); bits_.push({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q - 60, r: (kind === "ink" ? 2 + Math.random() * 6 : kind === "petal" ? 4 + Math.random() * 4 : kind === "spark" ? 2 + Math.random() * 2.5 : 3 + Math.random() * 5) * L.u, t: 0, d: d0 + Math.random() * d1, col: Array.isArray(col) ? col[i % col.length] : col, kind, a: Math.random() * 6, w: (Math.random() - 0.5) * 16 }); } }
export const ring = (x, y, col, r = 70, w = 10) => kick(bits_.push({ x, y, t: 0, d: 0.36, col, kind: "ring", R: r * L.u, w: w * L.u }));
export const slash = (x, y, a, len, col, w = 12) => kick(bits_.push({ x, y, t: 0, d: 0.26, a, len: len * L.u, col, kind: "slash", w: w * L.u }));
export const rays = (x, y, col, r = 180, al = 0.6) => calm || kick(bits_.unshift({ x, y, t: 0, d: 0.42, col, kind: "rays", R: r * L.u, al, a: Math.random() * 6 }));
export const line = (x, y, a, col, len = 0) => calm || kick(bits_.push({ x, y, t: 0, d: len ? 0.22 : 0.34, col, kind: "line", a, len: len ? len * L.u : 0 })); // 画面を断ち切る一筋。len を入れたら短い傷
export const thunder = (x0, y0, x1, y1, col) => new Promise((ok) => kick(bits_.push({ x: x0, y: y0, x1, y1, t: 0, d: 0.26 / S.fast, col, kind: "thunder", ok })));
export const bolt = (x0, y0, x1, y1, col, d = 0.24) => new Promise((ok) => kick(bits_.push({ x: x0, y: y0, x1, y1, t: 0, d: d / S.fast, col, kind: "bolt", ok })));
export const flash = (col = "#fff", a = 0.5) => { if (!calm) kick(), bits_.unshift({ t: 0, d: 0.2, col, kind: "flash", al: a, x: 0, y: 0 }); };
export const drawn = (f, d) => kick(bits_.push({ t: 0, d: d / S.fast, col: "#fff", kind: "draw", f })); // 自分で描く演出。f(g, k)
let shk = 0; export const shake = (v = 1) => { if (!calm) shk = Math.max(shk, v), kick(); };
function spark(dt) {
  if (shk > 0) { shk = Math.max(0, shk - dt * 3.4); const q = shk * shk * 11 * L.u; game.style.marginLeft = (Math.random() - 0.5) * q + "px"; game.style.marginTop = (Math.random() - 0.5) * q + "px"; if (!shk) game.style.marginLeft = game.style.marginTop = ""; }
  if (!bits_.length) { if (dirty) { fg.setTransform(1, 0, 0, 1, 0, 0); fg.clearRect(0, 0, fx.width, fx.height); dirty = false; } return; } dirty = true; const z = fx.width / innerWidth, g = fg; g.setTransform(z, 0, 0, z, 0, 0); g.clearRect(0, 0, innerWidth, innerHeight);
  bits_ = bits_.filter((b) => { b.t += dt; const k = b.t / b.d; if (k >= 1) { b.ok?.(); return false; } g.fillStyle = g.strokeStyle = b.col; g.globalAlpha = 1;
    if (b.kind === "ring") { g.lineWidth = b.w * (1 - k); g.beginPath(); g.arc(b.x, b.y, b.R * (0.2 + 0.8 * (1 - (1 - k) ** 3)), 0, 7); g.stroke(); }
    else if (b.kind === "slash") { const e = 1 - (1 - k) ** 3, w = b.w * (1 - k); g.save(); g.translate(b.x, b.y); g.rotate(b.a); g.beginPath(); g.moveTo(-b.len * e, 0); g.quadraticCurveTo(0, -w, b.len * e, 0); g.quadraticCurveTo(0, w, -b.len * e, 0); g.fill(); g.restore(); }
    else if (b.kind === "bolt") { for (let j = 8; j >= 0; j--) { const q = k - j * 0.035; if (q < 0) continue; const e = q * q * (3 - 2 * q), x = b.x + (b.x1 - b.x) * e, y = b.y + (b.y1 - b.y) * e - Math.sin(q * 3.14) * 40 * L.u; g.fillStyle = j ? b.col : "#fff"; g.beginPath(); g.arc(x, y, (j ? 11 - j : 6) * L.u, 0, 7); g.fill(); } }
    else if (b.kind === "rays") { g.globalAlpha = b.al * (1 - k); g.beginPath(); const R = b.R * (0.45 + 0.75 * (1 - (1 - k) ** 2)); for (let j = 0; j < 11; j++) { const a = b.a + k * 0.35 + j * 0.5712, w = 0.09 + (j % 3) * 0.04; g.moveTo(b.x, b.y); g.lineTo(b.x + Math.cos(a - w) * R, b.y + Math.sin(a - w) * R); g.lineTo(b.x + Math.cos(a + w) * R, b.y + Math.sin(a + w) * R); g.closePath(); } g.fill(); }
    else if (b.kind === "line") { const l = b.len || innerWidth + innerHeight, h = (b.len ? 9 : 26) * L.u * (1 - k) ** 2, e = Math.min(1, k * 5); g.save(); g.translate(b.x, b.y); g.rotate(b.a); if (!b.len) { g.fillStyle = INK; g.fillRect(-l * e, -h * 1.5, l * 2 * e, h * 3); } g.fillStyle = b.col; g.beginPath(); g.moveTo(-l * e, 0); g.lineTo(0, -h / 2); g.lineTo(l * e, 0); g.lineTo(0, h / 2); g.fill(); g.restore(); }
    else if (b.kind === "thunder") { const f = Math.floor(b.t / 0.045), q = seeded(f * 7 + 3), nx = -(b.y1 - b.y), ny = b.x1 - b.x, m = Math.hypot(nx, ny) || 1; g.beginPath(); g.moveTo(b.x, b.y); for (let j = 1; j < 9; j++) { const w = ((q() - 0.5) * 46 * L.u) / m; g.lineTo(b.x + ((b.x1 - b.x) * j) / 9 + nx * w, b.y + ((b.y1 - b.y) * j) / 9 + ny * w); } g.lineTo(b.x1, b.y1); g.lineJoin = "bevel"; g.lineWidth = 11 * L.u * (1 - k * 0.6); g.stroke(); g.strokeStyle = "#fff"; g.lineWidth = 4 * L.u * (1 - k * 0.6); g.stroke(); }
    else if (b.kind === "petal") { b.vx *= 1 - 2.4 * dt; b.vy += (150 - b.vy * 1.6) * dt; b.x += (b.vx + Math.sin(b.t * 7 + b.a) * 40) * dt; b.y += b.vy * dt; b.a += b.w * 0.25 * dt; g.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1; g.save(); g.translate(b.x, b.y); g.rotate(b.a); g.scale(1, 0.3 + 0.7 * Math.abs(Math.cos(b.t * 6 + b.w))); g.beginPath(); g.moveTo(-b.r, 0); g.quadraticCurveTo(0, -b.r, b.r, 0); g.quadraticCurveTo(0, b.r, -b.r, 0); g.fill(); g.restore(); }
    else if (b.kind === "spark") { const q = 1 - 3 * dt; b.vx *= q; b.vy *= q; b.x += b.vx * dt; b.y += b.vy * dt; g.lineWidth = b.r * (1 - k); g.beginPath(); g.moveTo(b.x, b.y); g.lineTo(b.x - b.vx * 0.05, b.y - b.vy * 0.05); g.stroke(); }
    else if (b.kind === "ember" || b.kind === "wisp") { const q = 1 - 2 * dt; b.vx = b.vx * q + Math.sin(b.t * 9 + b.a) * 14; b.vy = b.vy * q - (b.kind === "wisp" ? 150 : 260) * dt; b.x += b.vx * dt; b.y += b.vy * dt; g.globalAlpha = 1 - k * k; g.beginPath(); g.arc(b.x, b.y, b.r * (b.kind === "wisp" ? 0.9 + k : 0.75) * (1 - k), 0, 7); g.fill(); }
    else if (b.kind === "draw") b.f(g, k);
    else if (b.kind === "flash") { g.globalAlpha = b.al * (1 - k); g.fillRect(0, 0, innerWidth, innerHeight); }
    else { b.vy += 520 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.w * dt; const r = b.r * (1 - k * k); if (b.kind === "ink") { g.beginPath(); g.arc(b.x, b.y, r, 0, 7); g.fill(); } else { g.save(); g.translate(b.x, b.y); g.rotate(b.a); g.fillRect(-r, -r * 0.45, r * 2, r * 0.9); g.restore(); } } return true; }); g.globalAlpha = 1;
}
// 飛び出す字
const pops = $("#pops");
export function pop(x, y, s, { col = "#fff", size = 40, ms = 900, up = 40 } = {}) { const e = el("div", "pop", s), hw = Math.min(innerWidth / 2, [...String(s).replace(/<small>.*<\/small>|<[^>]*>/g, "")].reduce((n, c) => n + (c < "\x7f" ? 0.3 : 0.5), 0) * size * L.u + 8); x = Math.min(innerWidth - hw, Math.max(hw, x)); e.style.cssText = `left:${x}px;top:${y}px;color:${col};font-size:${size * L.u}px`; pops.append(e); e.animate([{ transform: "translate(-50%,-50%) scale(.3)", opacity: 0 }, { transform: "translate(-50%,-50%) scale(1.35) rotate(-4deg)", opacity: 1, offset: 0.16 }, { transform: "translate(-50%,-50%) scale(1)", offset: 0.3 }, { transform: `translate(-50%,calc(-50% - ${up * 0.4}px)) scale(1)`, opacity: 1, offset: 0.75 }, { transform: `translate(-50%,calc(-50% - ${up}px)) scale(.9)`, opacity: 0 }], { duration: ms, easing: "ease-out" }).onfinish = () => e.remove(); }
export function banner(s, sub = "", cls = "", ms = 780) { const e = el("div", "ban " + cls, `<span>${s}</span>${sub ? `<small>${sub}</small>` : ""}`); e.style.fontSize = Math.min(50, 330 / Math.max(4, [...s].length)) * L.u + "px"; pops.append(e); e.animate([{ transform: "translateX(-110%) rotate(-7deg)" }, { transform: "translateX(0) rotate(-7deg)", offset: 0.18 }, { transform: "translateX(1.5%) rotate(-7deg)", offset: 0.78 }, { transform: "translateX(112%) rotate(-7deg)" }], { duration: ms / S.fast, easing: "cubic-bezier(.3,.7,.3,1)" }).onfinish = () => e.remove(); return glance(ms * 0.8, e); }
addEventListener("resize", () => S.on && size());
