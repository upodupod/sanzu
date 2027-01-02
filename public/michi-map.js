// 道連れの地図。下から上へ登る一枚絵。段の間は同じ高さ、横は親と子の真ん中へ寄せる。点線は丸い札の手前で止まる
import { FLOOR, YOKAI } from "./michi-gear.js";
import * as M from "./michi-core.js";
import * as R from "./michi-road.js";
import { faceNode } from "./leaders.js";
import { GOLD, INK, RED, seeded } from "./punk.js";
import { badge, icon } from "./scene/map.js";
import { alive, ground } from "./scene/map-ground.js";
import { $, calm, el } from "./oni-table.js";
import { colOf, tap } from "./michi-table.js";
import * as V from "./oni-sheets.js";
import { badge as depth, lines } from "./michi-deep.js";
import { law, rule } from "./michi-day.js";
import { sfx } from "./sound.js";

const USUAL = { M, R }; // 道の中身の表。ほかの遊びは o.way で自分の表を渡す
const ROW = 95, BY = 156, NECK = 184, GATE = 122, CREAM = "#f6dfc0", DEAD = "#4d3e4c"; // BY: 主の高さ、NECK: 主と最後の段の間、GATE: 入口の絵の高さ
const mean = (L) => L.reduce((a, b) => a + b, 0) / L.length, nameOf = (id) => YOKAI[id]?.name || "妖怪", seedOf = (T) => T.reduce((s, r, i) => r.reduce((a, q) => (a * 31 + q.x * 7 + i + (q.id || q.ev || q.k).charCodeAt(0)) % 1000003, s), 7);
// 行きたい横の位置 D に近いまま、間を gap より開けて lo から hi に並べる
function fit(D, gap, lo, hi) {
  const B = []; D.forEach((d, i) => { B.push([d - i * gap, 1]); while (B.length > 1 && B.at(-2)[0] > B.at(-1)[0]) { const [b, m] = B.pop(), a = B.at(-1); a[0] = (a[0] * a[1] + b * m) / (a[1] + m); a[1] += m; } });
  return B.flatMap(([v, n]) => Array(n).fill(v)).map((v, i) => Math.max(lo, Math.min(hi - (D.length - 1) * gap, v)) + i * gap);
}
// マスの場所
export function spots(T, W) {
  const n = T.length - 1, S = seedOf(T), lo = Math.min(Math.max(43, W * 0.12), (W - 198) / 2), gap = Math.min(96, Math.max(66, W * 0.21)), home = T.map((L) => L.map((q) => lo + ((W - lo * 2) * q.x) / (R.WIDE - 1))), up = T.map((L, s) => L.map((_, i) => (s ? T[s - 1].flatMap((q, k) => (q.to.includes(i) ? [k] : [])) : []))); home[n] = [W / 2]; let X = home;
  for (let k = 0; k < 30; k++) X = X.map((L, s) => (s === n ? L : fit(L.map((_, i) => { const A = [...(up[s][i].length ? [mean(up[s][i].map((j) => X[s - 1][j]))] : []), ...(s < n - 1 ? [mean(T[s][i].to.map((j) => X[s + 1][j]))] : [])]; return home[s][i] * 0.42 + mean(A.length ? A : [home[s][i]]) * 0.58; }), gap, lo, W - lo)));
  // 片側に寄った時は、地図全体を左右いっぱいに広げ直す
  const A = X.slice(0, n).flat(), a = Math.min(...A), b = Math.max(...A), k = Math.min(1.3, (W - lo * 2) / (b - a || 1)), c = (a + b) / 2; X = X.map((L, s) => (s === n ? L : L.map((x) => W / 2 + (x - c) * k)));
  return X.map((L, s) => { const r = seeded(S + s * 97); return L.map((x) => (s === n ? [x, BY] : [x + (r() - 0.5) * 3.5, BY + NECK + (n - 1 - s) * ROW + (r() - 0.5) * 7])); });
}

/* ---- 道の線 ---- */
// 上り坂の形はどの線も同じ。並び順が同じなら交わらない
const climb = (k) => 0.4 * k + 0.6 * k * k * (3 - 2 * k);
// a から b までの点の並び。丸い札の外側だけ。主へは先に上がってから寄せる(となりの札をまたがない)
function course(a, b, boss) {
  const q = boss ? [b[0] + (a[0] - b[0]) * 0.2, b[1] + 103] : b, L = []; for (let i = 0; i <= 48; i++) { const k = i / 48, p = [a[0] + (q[0] - a[0]) * (boss ? k ** 1.7 : climb(k)), a[1] + (q[1] - a[1]) * k]; if (Math.hypot(p[0] - a[0], p[1] - a[1]) > 32.5 && (boss || Math.hypot(p[0] - q[0], p[1] - q[1]) > 32.5)) L.push(p); } return L;
}
// 筆あとの点線。両はしがちょうど筆あとで終わる間かくにする。入りが太く、抜けが細い
function dashes(g, L, col, w, rim = 0) {
  const S = [0]; for (let i = 1; i < L.length; i++) S.push(S[i - 1] + Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1])); const all = S.at(-1), gap = 5.5, n = Math.max(2, Math.round((all + gap) / 13)), step = (all + gap) / n, at = (d) => { let i = 1; while (i < S.length - 1 && S[i] < d) i++; const k = (d - S[i - 1]) / (S[i] - S[i - 1] || 1); return [L[i - 1][0] + (L[i][0] - L[i - 1][0]) * k, L[i - 1][1] + (L[i][1] - L[i - 1][1]) * k]; };
  const d = new Path2D(); for (let i = 0; i < n; i++) { const [x, y] = at(i * step), [u, v] = at(i * step + step - gap), l = Math.hypot(u - x, v - y) || 1, a = ((y - v) / l) * w * 0.5, b = ((u - x) / l) * w * 0.5, m = 0.62; d.moveTo(x - a, y - b); d.lineTo(x + a * 0.7, y + b * 0.7); d.lineTo(u + a * m, v + b * m); d.lineTo(u - a * m * 0.5, v - b * m * 0.5); d.closePath(); }
  g.lineJoin = g.lineCap = "round"; if (rim) { g.lineWidth = rim * 2 + 1.8; g.strokeStyle = INK; g.stroke(d); } g.lineWidth = 1.8; g.strokeStyle = g.fillStyle = col; g.fill(d); g.stroke(d);
}
// 通った道。切れ目のない朱の一筆
function inked(g, L) { const d = new Path2D(); L.forEach(([x, y]) => d.lineTo(x, y)); g.lineJoin = g.lineCap = "round"; for (const [w, c] of [[11, INK], [6.5, RED], [1.4, "#ff8a92"]]) { g.lineWidth = w; g.strokeStyle = c; if (w < 2) g.translate(-1.4, 0); g.stroke(d); if (w < 2) g.translate(1.4, 0); } }
// 通ったマスの朱の輪。入りが太く、抜けがかすれる
function enso(g, a0) { for (const [c, m] of [[INK, 2.4], [RED, 0]]) { g.fillStyle = c; g.beginPath(); const N = 40, A = [], B = []; for (let i = 0; i <= N; i++) { const k = i / N, a = a0 + k * 5.9, r = 33.5 + Math.sin(k * 5) * 0.9, w = 1 + 4 * Math.sin(Math.PI * (0.14 + k * 0.82)) ** 0.6 * (1 - k * 0.35) + m; A.push([Math.cos(a) * (r + w / 2), Math.sin(a) * (r + w / 2)]); B.unshift([Math.cos(a) * (r - w / 2), Math.sin(a) * (r - w / 2)]); } [...A, ...B].forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); g.fill(); } g.strokeStyle = INK; g.lineWidth = 0.9; g.beginPath(); g.arc(0, 0, 34, a0 + 3.6, a0 + 5.6); g.stroke(); }

/* ---- 画面 ---- */
// いまの深さで重なっている変化の一覧
function deepBox(n, day) { const e = V.open("", true), p = el("div", "pan"), s = el("div", "scr", day ? `<ul class="dls">${rule(day)}</ul>` : n ? `<ul class="dls">${lines(n)}</ul>` : '<p class="tx">変化なし。3つの層を越えるたび深い所が開く</p>'), b = el("button", "btn", "とじる"); p.append(el("h2", "", day ? "今日の道連れ" : n ? `地獄の${M.nth(n)}` : "地獄の入口"), s, b); tap(b, () => { sfx("tick"); V.shut(e); }); e.append(p); }
// q: いまの段と行けるマス。o: {T 地図, trail 通ったマス, K 持ち物, two, send, ids [自分, 相棒], bag}。K.fl は何層目か。send がなければ見るだけ
export function chart(q, o) {
  const { M, R } = o.way || USUAL, kit = () => (o.kit ? o.kit() : V.kit(o.bag));
  const T = o.T, read = !o.send, e = V.open("map", read), ms = el("div", "ms"), mw = el("div", "mw"), bar = el("div", "mb"), head = el("div", "mh"); e.append(ms, head, bar);
  const room = ms.clientWidth || innerWidth, W = Math.min(room, 540), P = spots(T, W), n = T.length - 1, H = P[0][0][1] + 30 + GATE, z = Math.min(2, devicePixelRatio || 1), base = el("canvas"), lay = el("canvas"), wing = Math.max(0, Math.ceil((room - W) / 2)), cur = o.trail.length, K = { ...o.K, p: o.K.p }, fl = K.fl || 0, F = FLOOR[fl] || FLOOR[0];
  e.style.setProperty("--fl", F.c); mw.style.cssText = `width:${W}px;height:${Math.ceil(H)}px`; for (const c of [base, lay]) { const m = c === base ? wing : 0; c.width = (W + m * 2) * z; c.height = H * z; c.style.cssText = `width:${W + m * 2}px;height:${Math.ceil(H)}px;left:${-m}px`; } const g = base.getContext("2d"); g.setTransform(z, 0, 0, z, wing * z, 0);
  const line = (s, i, j) => course(P[s][i], P[s + 1][j], s === n - 1), went = (s, i, j) => o.trail[s] === i && o.trail[s + 1] === j, E = T.flatMap((L, s) => L.flatMap((q, i) => q.to.map((j) => [s, i, j, line(s, i, j)])));
  const land = ground(g, { W, H, wing, fl, F, P, E: E.map((q) => q[3]), seed: seedOf(T), boss: nameOf(T[n][0].id) });
  // まだ通れる所だけ明るく、もう行けない道は暗く
  const live = T.map((L) => L.map(() => false)); (cur ? T[cur - 1][o.trail.at(-1)].to : T[0].map((_, i) => i)).concat(q.W || []).forEach((i) => cur <= n && (live[cur][i] = true)); for (let s = cur; s < n; s++) T[s].forEach((q, i) => live[s][i] && q.to.forEach((j) => (live[s + 1][j] = true)));
  const lit = (s, i) => (s >= cur ? live[s][i] : s === cur - 1 && o.trail[s] === i); for (const [s, i, j, L] of [...E].sort((a, b) => lit(a[0], a[1]) - lit(b[0], b[1]))) if (went(s, i, j)) inked(g, L); else dashes(g, L, lit(s, i) ? CREAM : DEAD, lit(s, i) ? 4.6 : 3.8, 2);
  // マスの印。顔を初めて描く時は重いので、いまの段に近い順に少しずつ。2回目からは一度に全部
  const plot = (s, i) => { const [x, y] = P[s][i], done = o.trail[s] === i && s < cur; g.save(); g.translate(x, y); icon(g, T[s][i], s < n && !live[s][i] && (done ? 0.3 : 0.64)); if (done) enso(g, -2.2 + ((s * 5 + i) % 7) * 0.5); g.restore(); };
  const far = ([s]) => (s === n && !cur ? -1 : Math.abs(s - cur - 1)), rest = T.flatMap((L, s) => L.map((_, i) => [s, i])).sort((a, b) => far(a) - far(b)), step = () => { const t = performance.now(); while (rest.length && performance.now() - t < 14) plot(...rest.shift()); if (rest.length && e.isConnected) requestAnimationFrame(step); }; step();
    const sign = (c, y, s) => { const d = el("div", c, s); d.style.top = y + "px"; return d; }; mw.append(base, lay, sign("ent", H - 62, `<b>${F.no}の層</b>${F.n}`), sign("bn", P[n][0][1] + 87, nameOf(T[n][0].id))); ms.append(mw); alive(ms, mw, land, T.flatMap((L, s) => L.flatMap((q, i) => (live[s][i] && (q.k === "fire" || q.k === "chest") ? [[...P[s][i], q.k]] : [])))); let sel = null, pick = q.pick || [-1, -1], eye = null, lots = false; const nd = new Map();
  T.forEach((L, s) => L.forEach((q2, i) => { const [x, y] = P[s][i], b = el("button", "nd" + (s === cur && q.W?.includes(i) ? " go" : "") + (s === n ? " big" : "")); b.style.cssText = `left:${x}px;top:${y}px`; b.setAttribute("aria-label", q2.id ? nameOf(q2.id) : R.NODE[q2.k].n); tap(b, () => { sfx("pick"); show(s, i); if (o.two && !read) o.send({ t: "look", s, v: i }); }); nd.set(s + ":" + i, b); mw.append(b); }));
  const face2 = (i, w = 30) => faceNode(o.ids[i], w, w, 1, colOf(o.ids[i]));
  if (cur) { const f = el("div", "here"); o.ids.forEach((id, i) => id && f.append(face2(i, 24))); nd.get(cur - 1 + ":" + o.trail.at(-1)).append(f); } // いまいる所
  // 選んだマスへ行ける道を金色に
  const routes = (s, i) => { const G = lay.getContext("2d"); G.setTransform(z, 0, 0, z, 0, 0); G.clearRect(0, 0, W, H); if (s === undefined || s < cur) return; const ok = T.map(() => new Set()); ok[s].add(i); for (let k = s - 1; k >= cur; k--) T[k].forEach((q, a) => { if (live[k][a] && q.to.some((j) => ok[k + 1].has(j))) ok[k].add(a); }); if (cur) ok[cur - 1].add(o.trail.at(-1)); for (const [k, a, j, L] of E) if (k >= cur - 1 && k < s && ok[k].has(a) && ok[k + 1].has(j)) dashes(G, L, GOLD, 5.8, 2.2); };
  const hp = (K2) => { head.innerHTML = `<h2>${F.n}</h2>${o.way ? `<span class="flr" style="margin-right:auto">${o.way.tag}</span>` : `<span class="flr">${fl + 1}/${FLOOR.length}層</span><button class="dpb">${depth(K2.deep || 0, K2.day, 1)}</button>`}<span class="hp2">命 <b>${K2.life}</b>/${K2.max}</span>`; $(".dpb", head) && tap($(".dpb", head), () => { sfx("pick"); deepBox(K2.deep || 0, K2.day); }); }; hp(K);
  const legend = () => { const L = el("div", "lg"); for (const k of ["foe", "hard", "fire", "shop", "event", "chest"]) { const q = T.flat().find((x) => x.k === k), d = el("span"); if (!q) continue; d.append(badge(q, 28), R.NODE[k].n); L.append(d); } return L; };
  const foot = () => { const r = el("div", "row"), a = el("button", "btn k s", read ? "とじる" : o.way?.kit || "強化を見る"); tap(a, () => (read ? V.shut(e) : kit())); r.append(a); return r; };
  // 下の欄。上の文の箱と下のボタンはいつも同じ高さ。選んでも地図が動かない
  const put = (L, row) => { const t = el("div", "mbt"); t.append(...L); bar.replaceChildren(t, row); };
  function draw() {
    for (const [k, b] of nd) { $(".vf.a", b)?.remove(); $(".vf.b", b)?.remove(); $(".eye", b)?.remove(); const [s, i] = k.split(":").map(Number); b.classList.toggle("sel", sel?.s === s && sel.i === i); if (s === cur) pick.forEach((v, n) => { if (v !== i || (!o.two && n)) return; const f = el("div", "vf " + "ab"[n]); f.append(face2(n)); b.append(f); }); if (eye?.s === s && eye.i === i && !(s === cur && pick[1] === i)) { const y = el("div", "eye", "相棒が見ている"), x = P[s][i][0]; y.style.marginLeft = Math.max(0, 48 - x) - Math.max(0, x + 48 - W) + "px"; b.append(y); } }
    const [a, b] = pick, split = o.two && a >= 0 && b >= 0 && a !== b;
    if (split) { const r = el("div", "row"), y = el("button", "btn k s", "相棒に合わせる"), l = el("button", "btn g s", "くじで決める"), d = el("div", "sp2"); [0, 1].forEach((n) => { const x = el("div"), v = T[cur][pick[n]]; x.append(face2(n), badge(v, 42), el("span", "", v.id ? nameOf(v.id) : R.NODE[v.k].n)); d.append(x); }); tap(y, () => { sfx("lift"); o.send({ t: "vote", v: pick[1] }); }); tap(l, () => { if (lots) return; sfx("lift"); o.send({ t: "lot" }); }); r.append(y, l); return put([el("div", "tx", "意見が割れた"), d], r); }
    if (!sel) return put([...(read ? [] : K.day && !cur ? [el("div", "tx dl1", `<b>${law(K.day).n}</b>${law(K.day).t}`)] : [el("div", "tx", o.two && b >= 0 ? "<span>相棒は決めた。</span><span>同じマスを選べば出発</span>" : "<span>光るマスから選ぶ。</span><span>先のマスも押して見られる</span>")]), legend()], foot());
    const n = T[sel.s][sel.i], D = R.NODE[n.k], d = el("div", "nf"), t = el("div"), can = !read && sel.s === cur && q.W.includes(sel.i), B = n.id && M.FOE[n.id] && R.beast({ ...K, p: K.p, rel: K.rel, map: T }, sel.s, n), gang = B ? [...new Set(B.L.map((f) => f.id))] : [], all = B ? B.L.reduce((a, f) => a + f.life, 0) : 0; d.append(badge(n, 64), t);
    const art = (id) => { const Y = M.FOE[id], D = M.DO[Y.x], n = B.L.filter((f) => f.id === id).length; return `<p><i style="background:${D.c}">${D.m}</i>${gang.length > 1 ? nameOf(id) + " " : ""}${Y.t}${n > 1 ? ` <b>${n}体</b>` : ""}</p>`; }; t.innerHTML = `<h3>${n.id ? nameOf(n.id) : D.n}${n.k === "hard" || n.k === "boss" ? `<small>${D.n}</small>` : ""}${B ? `<em>命 ${all}</em>` : ""}</h3>${B ? gang.map(art).join("") : ""}<p class="${n.id ? "pz" : ""}">${n.k === "fire" ? `休めば1人につき命+${R.nap({ ...K, p: K.p })} か ${o.way?.fire || "お守りを鍛える"}` : R.word(n.k, fl)}${n.k === "foe" || n.k === "hard" ? ` <b class="nao">命+${R.rest(K)}</b>` : ""}</p>`;
    const mine = pick[0] === sel.i && sel.s === cur, go = el("button", "btn", can ? (mine ? (o.two ? "相棒を待っている<small>押せば取り消し</small>" : "出発") : pick[1] === sel.i && o.two ? "相棒とここへ行く" : "ここへ行く") : `いまの場所へ戻る<small>${sel.s < cur ? "もう通りすぎた" : live[sel.s][sel.i] ? `あと${sel.s - cur + 1}マス先` : "この道からは行けない"}</small>`); if (!can) go.className = "btn k"; tap(go, () => { if (!can) { sfx("tick"); sel = null; routes(); draw(); return ms.scrollTo({ top: to(), behavior: "smooth" }); } sfx("lock"); o.send({ t: "vote", v: sel.i }); }); put([d], read ? foot() : go);
  }
  function show(s, i) { sel = { s, i }; routes(s, i); draw(); }
  // いまいるマスを下の端に置いて、先の段をできるだけ見せる
  const to = () => (cur ? Math.max(0, P[cur - 1][0][1] + 62 - ms.clientHeight) : H); draw(); ms.scrollTop = to(); requestAnimationFrame(() => (ms.scrollTop = to()));
  if (!cur && !read && !calm) { let t0 = 0, run = true; const f = (t) => { if (!run || !e.isConnected) return; t0 ||= t; const k = Math.max(0, Math.min(1, (t - t0 - 420) / 900)); ms.scrollTop = (H - ms.clientHeight) * (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); ms.addEventListener("pointerdown", () => (run = false), { once: true }); } // 初めは山の上から下りてきて、目的地を見せる
  return {
    el: e, life: hp, mark(p) { pick = p; const s = pick[0] >= 0 ? pick[0] : -1; if (s >= 0 && !sel) show(cur, s); else draw(); },
    look(s, v) { eye = { s, i: v }; draw(); },
    // くじ。2つの行き先を行ったり来たりして止まる
    async lot(v, p, wait) { lots = true; const A = p.map((x) => nd.get(cur + ":" + x)); for (let n = 0; n < 7; n++) { const w = n === 6 ? p.indexOf(v) : n % 2; A.forEach((b, k) => b?.classList.toggle("hop", k === w)); sfx("tick", { rate: 1 + n * 0.07, gap: 1 }); await wait(70 + n * 18); } sfx("lock"); await wait(180); },
  };
}
