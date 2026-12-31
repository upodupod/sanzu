// 道連れの地図。下から上へ登る一枚絵。道は毎回ちがう形で、散らした点線でつながる
import { YOKAI } from "./michi-gear.js";
import * as M from "./michi-core.js";
import * as R from "./michi-road.js";
import { faceNode } from "./leaders.js";
import { GOLD, INK, RED, seeded } from "./punk.js";
import { alive, badge, ground, icon } from "./scene/map.js";
import { $, calm, el } from "./oni-table.js";
import { MINT, colOf, tap } from "./michi-table.js";
import * as V from "./oni-sheets.js";
import { badge as depth, lines } from "./michi-deep.js";
import { law, rule } from "./michi-day.js";
import { sfx } from "./sound.js";

const ROW = 104, PAD = [128, 268], CREAM = "#ffe9cf"; // PAD: 上と下の余白
const seedOf = (T) => T.reduce((s, r, i) => r.reduce((a, q) => (a * 31 + q.x * 7 + i + (q.id || q.ev || q.k).charCodeAt(0)) % 1000003, s), 7);
// マスの場所。段と列に、毎回決まったゆれを足す
export function spots(T, W) {
  const S = seedOf(T), n = T.length - 1, gap = Math.min(66, W * 0.19), lo = 34, hi = W - 34;
  return T.map((R0, s) => {
    if (s === n) return [[W / 2, PAD[0]]]; const r = seeded(S + s * 97), X = [], Y = R0.map(() => PAD[0] + 46 + (n - s) * ROW + (r() - 0.5) * 42); R0.forEach((q) => X.push(W * (0.13 + (0.74 * q.x) / (R.WIDE - 1)) + (r() - 0.5) * W * 0.1));
    for (let k = 0; k < 8; k++) { for (let i = 1; i < X.length; i++) { const d = gap - (X[i] - X[i - 1]); if (d > 0) { X[i - 1] -= d / 2; X[i] += d / 2; } } X.forEach((x, i) => (X[i] = Math.max(lo + i * gap, Math.min(hi - (X.length - 1 - i) * gap, x)))); } return X.map((x, i) => [x, Y[i]]);
  });
}

/* ---- 道の線 ---- */
const curve = (a, b, k) => { const mx = (a[0] + b[0]) / 2 + k * (b[1] - a[1]) * 0.16, my = (a[1] + b[1]) / 2 + k * (a[0] - b[0]) * 0.16; return (t) => [(1 - t) ** 2 * a[0] + 2 * t * (1 - t) * mx + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * my + t * t * b[1]]; };
const bend = (S, s, i, j) => (((S + s * 13 + i * 29 + j * 53) % 7) - 3) / 3;
// 点線。短い筆あとを、道にそって少しずつ向きを変えながら置く
function trail(g, f, len, col, w, solid) { const n = Math.max(4, Math.round(len / (solid ? 7 : 15))); g.strokeStyle = col; g.lineWidth = w; g.lineCap = "round"; for (let i = 0; i < n; i++) { const a = (i + 0.24) / n, b = (i + (solid ? 1.2 : 0.74)) / n, [x, y] = f(a), [p, q] = f(Math.min(1, b)); g.beginPath(); g.moveTo(x, y); g.lineTo(p, q); g.stroke(); } }

/* ---- 画面 ---- */
// いまの深さで重なっている変化の一覧
function deepBox(n, day) { const e = V.open("", true), p = el("div", "pan"), s = el("div", "scr", day ? `<ul class="dls">${rule(day)}</ul>` : n ? `<ul class="dls">${lines(n)}</ul>` : '<p class="tx">変化なし。道の主を討つたび深い所が開く</p>'), b = el("button", "btn", "とじる"); p.append(el("h2", "", day ? "今日の道連れ" : n ? `地獄の${M.nth(n)}` : "地獄の入口"), s, b); tap(b, () => { sfx("tick"); V.shut(e); }); e.append(p); }
// q: いまの段と行けるマス。o: {T 地図, trail 通ったマス, K 持ち物, two, send, ids [自分, 相棒], bag}。send がなければ見るだけ
export function chart(q, o) {
  const T = o.T, read = !o.send, e = V.open("map", read), W = Math.min(innerWidth, 540), P = spots(T, W), H = PAD[0] + 46 + (T.length - 1) * ROW + PAD[1], z = Math.min(2, devicePixelRatio || 1), S = seedOf(T), ms = el("div", "ms"), mw = el("div", "mw"), base = el("canvas"), lay = el("canvas"), wing = Math.max(0, Math.ceil((innerWidth - W) / 2)), cur = o.trail.length, K = { ...o.K, p: o.K.p };
  mw.style.cssText = `width:${W}px;height:${H}px`; for (const c of [base, lay]) { const m = c === base ? wing : 0; c.width = (W + m * 2) * z; c.height = H * z; c.style.cssText = `width:${W + m * 2}px;height:${H}px;left:${-m}px`; } const g = base.getContext("2d"); g.setTransform(z, 0, 0, z, wing * z, 0);
  const line = (s, i, j) => { const a = P[s][i], b = P[s + 1][j]; return [curve(a, b, bend(S, s, i, j)), Math.hypot(a[0] - b[0], a[1] - b[1])]; }, went = (s, i, j) => o.trail[s] === i && o.trail[s + 1] === j;
  const land = ground(g, W, H, T, P, (s, i, j) => line(s, i, j)[0], wing);
  // まだ通れる所だけ明るく、もう行けない道は暗く
  const live = T.map((R0) => R0.map(() => false)); (cur ? T[cur - 1][o.trail.at(-1)].to : T[0].map((_, i) => i)).concat(q.W || []).forEach((i) => (live[cur][i] = true)); for (let s = cur; s < T.length - 1; s++) T[s].forEach((n, i) => live[s][i] && n.to.forEach((j) => (live[s + 1][j] = true)));
  T.forEach((R0, s) => R0.forEach((n, i) => n.to.forEach((j) => { const [f, len] = line(s, i, j), on = s >= cur ? live[s][i] : s === cur - 1 && o.trail[s] === i, w = went(s, i, j); trail(g, f, len, INK, w ? 13 : 10, w); trail(g, f, len, w ? RED : on ? CREAM : "#6a5560", w ? 7 : 4.6, w); })));
  T.forEach((R0, s) => R0.forEach((n, i) => { const [x, y] = P[s][i], done = o.trail[s] === i && s < cur, dim = !done && !live[s][i] && s < T.length - 1; g.save(); g.translate(x, y); if (done) { g.strokeStyle = RED; g.lineWidth = 5; g.lineCap = "round"; g.beginPath(); g.arc(0, 0, 33, -0.9, 4.9); g.stroke(); g.lineWidth = 2.5; g.beginPath(); g.arc(2, -1, 36, 0.4, 4.2); g.stroke(); } icon(g, n, dim); g.restore(); }));
  mw.append(base); alive(ms, mw, land, T.flatMap((R0, s) => R0.flatMap((n, i) => (live[s][i] && (n.k === "fire" || n.k === "chest") ? [[...P[s][i], n.k]] : [])))); mw.append(lay); ms.append(mw); e.append(ms); let sel = null, pick = q.pick || [-1, -1], eye = null, lots = false; const nd = new Map();
  T.forEach((R0, s) => R0.forEach((n, i) => { const [x, y] = P[s][i], b = el("button", "nd" + (s === cur && q.W?.includes(i) ? " go" : "")), d = n.k === "boss" ? 116 : 56; b.style.cssText = `left:${x}px;top:${y}px;width:${d}px;height:${d}px`; b.setAttribute("aria-label", n.id ? YOKAI[n.id].name : R.NODE[n.k].n); tap(b, () => { sfx("pick"); show(s, i); if (o.two && !read) o.send({ t: "look", s, v: i }); }); nd.set(s + ":" + i, b); mw.append(b); }));
  // 選んだマスへ行ける道を金色に
  const routes = (s, i) => { const G = lay.getContext("2d"); G.setTransform(z, 0, 0, z, 0, 0); G.clearRect(0, 0, W, H); if (s === undefined || s < cur) return; const ok = T.map(() => new Set()); ok[s].add(i); for (let k = s - 1; k >= cur; k--) T[k].forEach((n, a) => { if (live[k][a] && n.to.some((j) => ok[k + 1].has(j))) ok[k].add(a); }); for (let k = Math.max(cur - 1, 0); k < s; k++) T[k].forEach((n, a) => { if (k < cur ? o.trail[k] !== a : !ok[k].has(a)) return; for (const j of n.to) if (ok[k + 1].has(j)) { const [f, len] = line(k, a, j); trail(G, f, len, GOLD, 5.5); } }); G.globalCompositeOperation = "destination-out"; P.forEach((R0, k) => R0.forEach(([x, y]) => { G.beginPath(); G.arc(x, y, k === T.length - 1 ? 62 : 31, 0, 7); G.fill(); })); G.globalCompositeOperation = "source-over"; };
  const bar = el("div", "mb"), head = el("div", "mh"); const hp = (K2) => { head.innerHTML = `<h2>${read ? "地図" : cur ? "次の行き先" : "どこから登る?"}</h2><button class="dpb">${depth(K2.deep || 0, K2.day, 1)}</button><span class="hp2">命 <b>${K2.life}</b>/${K2.max}</span>`; tap($(".dpb", head), () => { sfx("pick"); deepBox(K2.deep || 0, K2.day); }); }; hp(K); e.append(head, bar);
  const legend = () => { const L = el("div", "lg"); for (const k of ["foe", "hard", "fire", "shop", "event", "chest"]) { const n = T.flat().find((x) => x.k === k), d = el("span"); if (!n) continue; d.append(badge(n), R.NODE[k].n); L.append(d); } return L; };
  const face2 = (i, w = 30) => faceNode(o.ids[i], w, w, 1, colOf(o.ids[i])), foot = () => { const r = el("div", "row"), a = el("button", "btn k s", read ? "とじる" : "強化を見る"); tap(a, () => (read ? V.shut(e) : V.kit(o.bag))); r.append(a); return r; };
  function draw() {
    bar.textContent = ""; for (const [k, b] of nd) { $(".vf.a", b)?.remove(); $(".vf.b", b)?.remove(); $(".eye", b)?.remove(); const [s, i] = k.split(":").map(Number); b.classList.toggle("sel", sel?.s === s && sel.i === i); if (s === cur) pick.forEach((v, n) => { if (v !== i || (!o.two && n)) return; const f = el("div", "vf " + "ab"[n]); f.append(face2(n)); b.append(f); }); if (eye?.s === s && eye.i === i && !(s === cur && pick[1] === i)) { const y = el("div", "eye", "相棒が見ている"), x = P[s][i][0]; y.style.marginLeft = Math.max(0, 48 - x) - Math.max(0, x + 48 - W) + "px"; b.append(y); } }
    const [a, b] = pick, split = o.two && a >= 0 && b >= 0 && a !== b;
    if (split) { const r = el("div", "row"), y = el("button", "btn k s", "相棒に合わせる"), l = el("button", "btn g s", "くじで決める"), d = el("div", "sp2"); [0, 1].forEach((n) => { const x = el("div"), v = T[cur][pick[n]]; x.append(face2(n), badge(v, 38), v.id ? YOKAI[v.id].name : R.NODE[v.k].n); d.append(x); }); tap(y, () => { sfx("lift"); o.send({ t: "vote", v: pick[1] }); }); tap(l, () => { if (lots) return; sfx("lift"); o.send({ t: "lot" }); }); r.append(y, l); return void bar.append(el("div", "tx", "意見が割れた"), d, r); }
    if (!sel) return void bar.append(...(read ? [] : [el("div", "tx", o.two && b >= 0 ? "相棒は決めた。同じマスを選べば出発" : "光るマスから選ぶ。先のマスも押して見られる"), ...(K.day && !cur ? [el("div", "tx dl1", `<b>${law(K.day).n}</b>${law(K.day).t}`)] : [])]), legend(), foot());
    const n = T[sel.s][sel.i], D = R.NODE[n.k], d = el("div", "nf"), t = el("div"), can = !read && sel.s === cur && q.W.includes(sel.i), B = n.id && R.beast({ ...K, p: K.p, rel: K.rel, map: T }, sel.s, n), X = n.id && M.FOE[n.id], tk = X && M.DO[X.x], X2 = B?.also && M.FOE[B.also], tk2 = X2 && M.DO[X2.x]; d.append(badge(n, 72), t);
    t.innerHTML = `<b>${n.id ? YOKAI[n.id].name : D.n}${n.k === "hard" || n.k === "boss" ? `<small>${D.n}</small>` : ""}</b>` + (B ? `<p>命 ${B.life}　${n.k === "boss" ? X.t : ""}</p>${n.k === "boss" ? "" : `<p><i style="background:${tk.c}">${tk.m}</i>${tk.n} ${X.t}</p>${tk2 ? `<p><i style="background:${tk2.c}">${tk2.m}</i>${tk2.n} ${X2.t}</p>` : ""}`}` : "") + `<p class="${n.id ? "pz" : ""}">${n.k === "fire" ? `休めば1人につき命+${R.nap({ ...K, p: K.p })} か お守りを鍛える` : D.t}</p>`; const mine = pick[0] === sel.i && sel.s === cur, go = el("button", "btn", can ? (mine ? (o.two ? "相棒を待っている<small>押せば取り消し</small>" : "出発") : pick[1] === sel.i && o.two ? "相棒とここへ行く" : "ここへ行く") : `いまの場所へ戻る<small>${sel.s < cur ? "もう通りすぎた" : live[sel.s][sel.i] ? `あと${sel.s - cur + 1}マス先` : "この道からは行けない"}</small>`); if (!can) go.className = "btn k"; tap(go, () => { if (!can) { sfx("tick"); sel = null; routes(); draw(); return ms.scrollTo({ top: to(), behavior: "smooth" }); } sfx("lock"); o.send({ t: "vote", v: sel.i }); });
    bar.append(d); if (!read) bar.append(go); else bar.append(foot());
  }
  function show(s, i) { sel = { s, i }; routes(s, i); draw(); }
  const to = () => Math.max(0, P[Math.min(cur, T.length - 1)][0][1] - (innerHeight - bar.offsetHeight) * (cur > T.length - 3 ? 0.62 : 0.8)); draw(); ms.scrollTop = to(); requestAnimationFrame(() => (ms.scrollTop = to()));
  if (!cur && !read && !calm) { let t0 = 0, run = true; const f = (t) => { if (!run || !e.isConnected) return; t0 ||= t; const k = Math.max(0, Math.min(1, (t - t0 - 420) / 900)); ms.scrollTop = to() * (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); ms.addEventListener("pointerdown", () => (run = false), { once: true }); } // 初めは山の上から下りてきて、目的地を見せる
  return {
    el: e, life: hp, mark(p) { pick = p; const s = pick[0] >= 0 ? pick[0] : -1; if (s >= 0 && !sel) show(cur, s); else draw(); },
    look(s, v) { eye = { s, i: v }; draw(); },
    // くじ。2つの行き先を行ったり来たりして止まる
    async lot(v, p, wait) { lots = true; const A = p.map((x) => nd.get(cur + ":" + x)); for (let n = 0; n < 7; n++) { const w = n === 6 ? p.indexOf(v) : n % 2; A.forEach((b, k) => b?.classList.toggle("hop", k === w)); sfx("tick", { rate: 1 + n * 0.07, gap: 1 }); await wait(70 + n * 18); } sfx("lock"); await wait(180); },
  };
}
