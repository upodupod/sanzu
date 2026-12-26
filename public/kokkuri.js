import { BW, BH, TORII, CELLS, near } from "./board.js";
import { C } from "./art.js";
import * as snd from "./sound.js";

const $ = (id) => document.getElementById(id);
const SOUL = [C.L, C.J, C.R], FR = 1000 / 30, LAG = 80;
const el = (tag, s, cls) => Object.assign(document.createElement(tag), { textContent: s, className: cls || "" });
const FONT = (n) => `${n}px Zen,"Hiragino Mincho ProN","Noto Serif JP",serif`;

let paper;
function drawPaper(k) {
  if (paper?.k === k) return paper.c;
  const c = Object.assign(document.createElement("canvas"), { width: BW * k, height: BH * k }), g = c.getContext("2d"); g.scale(k, k);
  g.fillStyle = "#c9b58c"; g.fillRect(0, 0, BW, BH);
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 1500; i++) { g.strokeStyle = r() < 0.5 ? "rgba(92,62,24,.10)" : "rgba(255,240,205,.12)"; const x = r() * BW, y = r() * BH, a = r() * 7, l = 3 + r() * 14; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  for (const [x, y, q] of [[52, 420, 70], [320, 120, 54], [200, 300, 90]]) { const f = g.createRadialGradient(x, y, q * 0.3, x, y, q); f.addColorStop(0, "rgba(88,48,16,.2)"); f.addColorStop(0.9, "rgba(88,48,16,.13)"); f.addColorStop(1, "rgba(88,48,16,0)"); g.fillStyle = f; g.fillRect(0, 0, BW, BH); }
  g.strokeStyle = "rgba(40,20,10,.25)"; g.lineWidth = 1; for (const [a, b, d, e] of [[0, 236, BW, 231], [181, 0, 176, BH]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(d, e); g.stroke(); }
  g.strokeStyle = g.fillStyle = "#a02a1c"; g.lineCap = "round"; // 鳥居
  g.lineWidth = 6; g.beginPath(); g.moveTo(146, 32); g.quadraticCurveTo(180, 40, 214, 32); g.stroke();
  g.lineWidth = 4; g.beginPath(); g.moveTo(154, 47); g.lineTo(206, 47); g.stroke(); g.lineWidth = 5;
  for (const x of [162, 198]) { g.beginPath(); g.moveTo(x, 38); g.lineTo(x + (x < 180 ? -3 : 3), 84); g.stroke(); }
  g.fillStyle = "#22140c"; g.textAlign = "center"; g.textBaseline = "middle";
  for (const q of CELLS) { g.save(); g.translate(q.x, q.y); g.rotate((r() - 0.5) * 0.09); g.font = FONT(q.ch.length > 1 ? 30 : 27); g.fillText(q.ch, "゛゜".includes(q.ch) ? 7 : 0, "゛゜".includes(q.ch) ? 9 : 0); g.restore(); }
  paper = { k, c }; return c;
}
function coin(g, x, y) {
  g.save(); g.translate(x, y); g.shadowColor = "rgba(0,0,0,.6)"; g.shadowBlur = 10; g.shadowOffsetY = 4;
  g.fillStyle = "#8a5327"; g.beginPath(); g.arc(0, 0, 15, 0, 7); g.fill(); g.shadowColor = "transparent";
  g.strokeStyle = "#d59a5c"; g.lineWidth = 1.6; g.beginPath(); g.arc(0, 0, 13.6, 3.4, 5.4); g.stroke(); g.strokeStyle = "#5b3214"; g.beginPath(); g.arc(0, 0, 11.4, 0, 7); g.stroke();
  g.fillStyle = "#d9a066"; g.font = FONT(12); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("十", 0, 0.5); g.restore();
}

export function kokkuri({ send, room }) {
  const cv = $("kkView"), g = cv.getContext("2d");
  let mode = "off", raf = 0, buf = [], base = null, q = "", limit = 80, finger = null, sent = null, sentAt = 0, last = "", over = null, tp = 0, k = 1, scaleY = 1, timer = 0, H = BH;
  function size() {
    const r = cv.getBoundingClientRect(); if (!r.width) return; const d = Math.min(2, devicePixelRatio || 1), w = Math.round(r.width * d), h = Math.round(r.height * d);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } k = Math.min(w / BW, h / BH); H = h / k; scaleY = (h - BH * k) / 2 / k;
  }
  new ResizeObserver(size).observe(cv);
  const pos = (e) => { const r = cv.getBoundingClientRect(), s = (cv.width / r.width) / k; return { x: Math.round((e.clientX - r.left) * s - (cv.width / k - BW) / 2), y: Math.round((e.clientY - r.top) * s - scaleY) }; };
  const put = (p) => { finger = p; push(true); };
  // 指の位置は、動いたときだけ1秒に最大10回送る
  function push(now) {
    if (mode !== "play") return; const t = performance.now();
    if (!now && t - sentAt < 100) return; if (finger && sent && Math.hypot(finger.x - sent.x, finger.y - sent.y) < 3) return; if (!finger && !sent) return;
    sent = finger; sentAt = t; send({ t: "finger", ...(finger || {}) });
  }
  cv.onpointerdown = (e) => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch {} put(pos(e)); };
  cv.onpointermove = (e) => { if (finger) finger = pos(e); };
  cv.onpointerup = cv.onpointercancel = () => put(null);
  cv.oncontextmenu = (e) => e.preventDefault();

  function begin(m) {
    q = m.q; limit = m.limit; buf = []; base = null; over = null; finger = sent = null; last = ""; $("kkResult").hidden = true; $("kkQ").textContent = q; $("kkA").textContent = ""; $("kkHint").textContent = "硬貨に指を置く。声は出さない。";
    mode = "play"; clearTimeout(timer); const r = $("kkReady"); r.hidden = !m.wait; $("candle").style.setProperty("--left", 1);
    if (m.wait) { mode = "ready"; r.replaceChildren(el("p", "こっくりさん、こっくりさん"), el("b", q, "s"), el("p", "相談せずに、指だけで答えを綴る。\n終わったら、鳥居へ帰す。")); timer = setTimeout(() => { r.hidden = true; if (mode === "ready") mode = "play"; }, m.wait * 1000); }
    snd.hum(true); size(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
  }
  function snap(s) {
    if (mode === "ready") { mode = "play"; $("kkReady").hidden = true; }
    const d = performance.now() - s.n * FR; if (base === null || d < base || d - base > 350) base = d; else base += (d - base) * 0.02;
    buf.push(s); if (buf.length > 24) buf.shift();
    if (s.a !== last) { last = s.a; $("kkA").textContent = s.a; snd.toll(); navigator.vibrate?.(30); $("kkHint").textContent = "終わるときは、鳥居へ帰す。"; }
    $("candle").style.setProperty("--left", s.left / limit);
  }
  function table(x, y, time, dim) {
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = "#07080a"; g.fillRect(0, 0, cv.width, cv.height);
    const ox = (cv.width / k - BW) / 2; g.setTransform(k, 0, 0, k, ox * k, scaleY * k);
    g.drawImage(drawPaper(Math.round(k * 4) / 4), 0, 0, BW, BH);
    const fl = 1 + Math.sin(time * 11) * 0.015 + Math.sin(time * 6.3) * 0.02, R = (dim ? 400 : 330) * fl, f = g.createRadialGradient(x, y, 20, x, y, R);
    f.addColorStop(0, "rgba(255,190,90,.10)"); f.addColorStop(0.35, "rgba(30,14,4,.22)"); f.addColorStop(0.72, "rgba(9,6,4,.72)"); f.addColorStop(1, "rgba(7,8,10,.95)"); g.fillStyle = f; g.fillRect(-ox - 1, -scaleY - 1, cv.width / k + 2, cv.height / k + 2);
  }
  function loop(now) {
    raf = requestAnimationFrame(loop); const time = now / 1000; push();
    if (over) return reveal(time);
    let x = TORII.x, y = TORII.y, d = 0;
    if (buf.length) { const n = (now - base - LAG) / FR; let i = buf.length - 1; while (i > 0 && buf[i - 1].n > n) i--; const b = buf[i], a = buf[Math.max(0, i - 1)], t = b.n === a.n ? 1 : Math.max(0, Math.min(1, (n - a.n) / (b.n - a.n))); x = a.x + (b.x - a.x) * t; y = a.y + (b.y - a.y) * t; d = b.d; }
    table(x, y, time); coin(g, x, y);
    if (d > 0.05) { g.strokeStyle = "#f3d9a0"; g.lineWidth = 3; g.lineCap = "round"; g.beginPath(); g.arc(x, y, 20, -1.57, -1.57 + d * 6.28); g.stroke(); }
    const c = near(x, y); if (c && c !== TORII && finger) bubble(c.ch, x, y - 62);
    if (finger) { g.strokeStyle = SOUL[room().you % 3]; g.globalAlpha = 0.75; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(finger.x, finger.y); g.stroke(); g.beginPath(); g.arc(finger.x, finger.y, 30, 0, 7); g.stroke(); g.globalAlpha = 1; }
  }
  // 指で隠れるので、いまの文字を上に大きく出す
  function bubble(ch, x, y) { y = Math.max(26, y); x = Math.max(34, Math.min(BW - 34, x)); g.fillStyle = "rgba(7,8,10,.88)"; g.beginPath(); g.arc(x, y, ch.length > 1 ? 34 : 25, 0, 7); g.fill(); g.fillStyle = C.A; g.font = FONT(ch.length > 1 ? 21 : 30); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(ch, x, y + 1); }

  function finish(m) {
    over = m; mode = "over"; tp = 0; finger = null; clearTimeout(timer); $("kkReady").hidden = true; snd.hum(false); m.end === "home" ? snd.toll() : snd.die();
    $("kkA").textContent = m.a || "……"; $("kkHint").textContent = "だれが、動かしていたか"; $("candle").style.setProperty("--left", 0);
  }
  const colour = (w, n) => (w === n ? "#fff" : w < 0 ? "rgba(0,0,0,.4)" : SOUL[w % 3]);
  function trail(q2, tr, to, n) {
    q2.lineCap = "round";
    for (let i = 1; i <= to; i++) { const [a, b] = tr[i - 1], [c, d, w] = tr[i]; if (a === c && b === d) continue; const gh = w === n; q2.strokeStyle = "rgba(0,0,0,.5)"; q2.lineWidth = gh ? 10 : 5; q2.beginPath(); q2.moveTo(a, b); q2.lineTo(c, d); q2.stroke(); q2.strokeStyle = colour(w, n); q2.lineWidth = gh ? 6 : 3; q2.beginPath(); q2.moveTo(a, b); q2.lineTo(c, d); q2.stroke(); }
  }
  function reveal(time) {
    const tr = over.trail, n = over.pct.length - 1, end = tr.length - 1; if (tp < end) { tp = Math.min(end, tp + Math.max(1, end / 170)); if (tp >= end) setTimeout(result, 500); } else if (end < 1 && $("kkResult").hidden) result();
    const i = Math.max(0, Math.floor(tp)), p = tr[i] || [TORII.x, TORII.y]; table(BW / 2, BH / 2, time, true); trail(g, tr, i, n); coin(g, p[0], p[1]);
  }
  function result() {
    if (!over || !$("kkResult").hidden) return; const ps = room().players, n = over.pct.length - 1, bars = $("kkBars"); bars.replaceChildren();
    over.pct.forEach((v, i) => { const gh = i === n, d = el("div", "", gh ? "ghost" : ""); d.style.setProperty("--c", gh ? "#fff" : SOUL[i % 3]); d.style.setProperty("--w", v / Math.max(1, ...over.pct)); d.append(el("span", gh ? "？？？" : ps[i]?.name || ""), el("i", ""), el("b", `${v}%`)); bars.append(d); });
    $("kkEnd").textContent = over.end === "home" ? "こっくりさんは、お帰りになった" : "こっくりさんは、まだここにいる";
    $("kkGhost").textContent = over.alone >= 0.3 ? `だれも動かしていない時間 ${over.alone}秒${over.whisper ? `\n指のない力が綴りかけた文字「${over.whisper}」` : ""}` : "今回は、3人だけだった。たぶん。"; $("kkResult").hidden = false;
  }
  async function image() {
    const c = Object.assign(document.createElement("canvas"), { width: 1080, height: 1350 }), q2 = c.getContext("2d"), n = over.pct.length - 1; q2.scale(3, 3);
    const old = [k]; q2.drawImage(drawPaper(Math.round(old[0] * 4) / 4), 0, 0, BW, BH); q2.fillStyle = "rgba(7,8,10,.62)"; q2.fillRect(0, 0, 360, 450); trail(q2, over.trail, over.trail.length - 1, n);
    q2.fillStyle = "rgba(7,8,10,.9)"; q2.fillRect(0, 0, 360, 62); q2.fillRect(0, 296, 360, 154); q2.fillStyle = C.A; q2.textAlign = "center"; q2.font = FONT(23); q2.fillText(over.q, 180, 40);
    const a = `「${over.a || "……"}」`; q2.font = FONT(Math.min(58, 330 / a.length)); q2.fillText(a, 180, 362); q2.font = FONT(18); q2.fillText(over.alone >= 0.3 ? `だれも動かしていない時間 ${over.alone}秒` : "動かしたのは、だれ？", 180, 404); q2.font = FONT(14); q2.globalAlpha = 0.75; q2.fillText("こっくりさん", 180, 434); return { canvas: c, name: "kokkuri.png" };
  }
  const stop = () => { mode = "off"; over = null; finger = null; cancelAnimationFrame(raf); clearTimeout(timer); snd.hum(false); $("kkResult").hidden = $("kkReady").hidden = true; };
  return { begin, snap, over: finish, stop, image, debug: () => ({ mode, last: buf.at(-1), over, q, k, scaleY }) };
}
