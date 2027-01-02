// 鬼札の見せ場。役がそろった、こいこい、上がり、とどめ。どれも1秒より短く、次の操作を待たせない
import { $, L, S, bolt, burst, calm, drawn, el, flash, glance, heart, heroOf, line, place, put, rays, ring, shake, real, sideOf, spot, wait } from "./oni-table.js";
import { CHARM, month } from "./oni-core.js";
import { INK, RED, GOLD, blot, brush } from "./punk.js";
import { sfx } from "./sound.js";
import { strike } from "./strike.js";

const pops = $("#pops"); // i: 0 自分、1 相手(敵)、2 相棒
// 月の花の色。取った札の花びらが散る
export const BLOOM = [["#2f9a5c", "#bfe0b0"], ["#ff5a7a", "#fff"], ["#ffb3cb", "#fff", "#ff7fa6"], ["#9a6bff", "#d9c6ff"], ["#4a63ff", "#a9d0ff"], ["#ff4d8d", "#ffd21f"], ["#d63a68", "#7ac06a"], ["#ffe9a8", "#ff8a3c", "#fff"], ["#ffc21f", "#fff27a"], ["#ff6a1a", "#ee1230", "#ffb31a"], ["#7ac06a", "#ffd21f"], ["#a37bff", "#ffd21f"]];
export const petals = (c, n, v) => { const [x, y] = spot(c); burst(x, y, BLOOM[month(real(c))], n, v, "petal"); };
// クラスごとの光り方。音と粒の形で、どの系統が効いたか分かる
const AURA = { baku: ["#ff3b52", GOLD, "ember"], noroi: ["#c9a0ff", "#6a3dff", "wisp"], mori: ["#8fc4ff", "#fff", "shard"], meki: ["#8fe0c0", "#fff", "spark"], hori: ["#ffa64d", INK, "ink"] };
export const tone = (k) => "f_" + (CHARM[k]?.k || "all");
export function glow(i, k) { const o = $(`.of[data-c="${k}"]`, sideOf(i)); if (!o) return; const r = o.getBoundingClientRect(), [a, b, kind] = AURA[CHARM[k]?.k] || [GOLD, "#fff", "petal"], x = r.left + r.width / 2, y = r.top + r.height / 2; ring(x, y, a, 46, 7); burst(x, y, [a, b], 12, 210, kind); }

// いまのリーダーの姿を写して、帯の上に大きく立たせる
function art(i) { const s = heroOf(i), c = el("canvas", "art"); if (s?.width) { c.height = Math.min(s.height, 320); c.width = Math.round((c.height * s.width) / s.height); c.getContext("2d").drawImage(s, 0, 0, c.width, c.height); } return c; }
export const letters = (s) => [...s].map((c, k) => `<span style="--k:${k}">${c}</span>`).join("");
export function band(cls, i, html, chars, ms) {
  const e = el("div", `cut ${cls} ${i === 1 ? "foe" : "me"}`, html), d = i === 1 ? 1 : -1; e.style.setProperty("--n", Math.min(54, 224 / Math.max(3, chars)) * L.u + "px"); e.append(art(i)); pops.append(e);
  e.animate([{ transform: `translateX(${d * 110}%) rotate(-7deg)` }, { transform: "rotate(-7deg)", offset: 0.14 }, { transform: `translateX(${d * -1.5}%) rotate(-7deg)`, offset: 0.86 }, { transform: `translateX(${d * -1.5}%) rotate(-7deg) scaleY(0)` }], { duration: ms / S.fast, easing: "cubic-bezier(.2,.8,.3,1)" }).onfinish = () => e.remove(); return e;
}
// 役がそろった。使った札が台のまんなかに集まる。level 1〜3 は点の大きさ
export async function yakuban(G, i, title, sub, ids, level) {
  const n = ids.length, foe = i === 1, ms = foe ? Math.max(1000, 760 + level * 90) : 700 + level * 110, y = innerHeight * 0.42 - L.fh * 0.62, st = Math.min(L.bw * 0.86, (L.W * 0.74) / Math.max(1, n - 1)), lead = [0, 40, 160, 220][level];
  sfx("yaku" + level, { vol: foe ? 0.85 : 1 }); ids.forEach((c, k) => put(c, L.W * (n > 3 ? 0.56 : 0.5) + (k - (n - 1) / 2) * st, y + Math.abs(k - (n - 1) / 2) * 5 * L.u, L.fs * 1.08, (k - (n - 1) / 2) * 5, 46 + k, true, 150)); await wait(lead);
  const e = band("t" + level, i, `<i></i><b>${letters(title)}</b>${sub ? `<small>${sub}</small>` : ""}`, [...title].length, ms); const [X, Y] = [L.ox + L.W / 2, y]; if (level > 1) { rays(X, Y, foe ? RED : GOLD, 150 + level * 50, 0.55); ring(X, Y, "#fff", 90 + level * 25, 12); } flash(foe ? RED : GOLD, 0.16 + level * 0.1); shake(0.25 + level * 0.2); for (const c of ids) petals(c, 3 + level * 2, 170 + level * 60);
  await glance(ms * 0.8 - lead, e); place(G);
}
// こいこい。朱の筆が走って、台のふちが燃え残る
let stroke = null; const paint = () => { if (stroke) return stroke; const c = (stroke = document.createElement("canvas")), g = c.getContext("2d"); c.width = 900; c.height = 300; g.globalAlpha = 0.9; g.drawImage(blot(RED, 6), 620, 10, 280, 280); g.drawImage(blot(RED, 9), -40, 40, 220, 220); g.globalAlpha = 1; brush(g, 10, 162, 880, 180, INK, 8, 0.4); brush(g, 0, 146, 890, 158, RED, 4, 0.35); return c; };
export async function koiban(i, mul, pal) { // pal: 相棒もいっしょに見得を切る
  const ms = 950, e = el("div", "koi " + (i ? "foe" : "me")), s = paint(), c = el("canvas", "st"); c.width = s.width; c.height = s.height; c.getContext("2d").drawImage(s, 0, 0); e.append(c, el("b", "", letters("こいこい")), el("em", "", "×" + mul), art(i)); if (pal) { const a = art(2); a.classList.add("p2"); e.append(a); e.classList.add("duo2"); } sfx("koi", { vol: i ? 0.9 : 1 }); await wait(130); pops.append(e);
  e.animate([{ opacity: 1 }, { opacity: 1, offset: 0.84 }, { opacity: 0, transform: "scale(1.12)" }], { duration: ms / S.fast }).onfinish = () => e.remove(); const y = innerHeight * 0.44; flash(RED, 0.45); shake(0.9); line(L.ox + L.W / 2, y, -0.12, "#fff"); burst(L.ox + L.W / 2, y, [RED, GOLD, "#ff8a3c"], 34, 380, "ember"); await glance(ms * 0.8 - 130, e);
}
// 役の札が相手に向かって次々に飛ぶ
export async function volley(i, ids, big) {
  const [x, y] = heart(1 - i), n = ids.length, fly = 190; if (!n) return bolt(...heart(i), x, y, i ? RED : GOLD, 0.3); if (big) band("ult", i, "<i></i>", 4, 620);
  ids.forEach((c, k) => setTimeout(() => { if (!S.G) return; put(c, x - L.ox, y, L.fs * 0.62, 200 + k * 50, 48 + k, true, fly); setTimeout(() => { if (!S.G) return; put(c, x - L.ox, y, 0.02, 0, 1, true, 0); burst(x, y, [i ? RED : GOLD, "#fff"], 6, 300, "spark"); sfx("play", { rate: 0.9 + k * 0.07, vol: 0.7, gap: 1 }); }, fly / S.fast); }, (k * 45) / S.fast)); await wait(fly + (n - 1) * 45 + 10);
}
// リーダーごとの一撃。形が見えてから数字が出る。at: 重ねる所、col: 敵の爪の色
export function land(id, x, y, n, col) { return S.G ? wait(strike(drawn, id.split(":")[0], x, y, n, L.u, col)) : wait(0); }
// 当たった瞬間。大きいほど光の筋と傷が増える
export function impact(x, y, n) { if (n >= 8) burst(x, y, ["#fff", GOLD], Math.min(26, n), 480, "spark"); if (n >= 12) { slash2(x, y, n); rays(x, y, "#fff", 120 + n * 2, 0.5); } if (n >= 25) { line(x, y, -0.5, "#fff"); rays(x, y, RED, 260, 0.7); } }
const slash2 = (x, y, n) => { line(x, y, 0.7, GOLD, 70 + n * 3); line(x, y, -0.6, "#fff", 90 + n * 3); };
export function crush(x, y) { line(innerWidth / 2, innerHeight * 0.45, -0.32, "#fff"); rays(x, y, GOLD, 420, 0.8); burst(x, y, [GOLD, "#ff8a3c", RED], 40, 520, "ember"); burst(x, y, ["#fff", GOLD], 30, 760, "spark"); }
// 山場の間、台のふちが赤く光る
export const burn = (on) => $("#game").classList.toggle("burn", !!on && !calm);
