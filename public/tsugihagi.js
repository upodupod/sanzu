import { C } from "./art.js";
import * as snd from "./sound.js";

const $ = (id) => document.getElementById(id);
const PW = 360, PH = 220, NAMES = ["頭", "胴", "足"], INKS = ["#e6dfd0", "#0b0c0f", "#c93a26", "#e0b84a", "#7fb0c4"], INKN = ["骨", "墨", "血", "黄", "青"], WID = [3, 9, 24], CLOTH = ["#24353d", "#40331a", "#41201b"], SOUL = [C.L, C.J, C.R];
const el = (tag, s, cls) => Object.assign(document.createElement(tag), { textContent: s, className: cls || "" });
const mk = (w, h) => Object.assign(document.createElement("canvas"), { width: w, height: h });
const rnd = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;

function cloth(g, part) { // つぎはぎの布
  const r = rnd(91 + part * 57); g.fillStyle = CLOTH[part]; g.beginPath(); g.moveTo(8, part ? 0 : 14);
  for (let x = 8; x <= 352; x += 16) g.lineTo(x, part ? r() * 5 : 10 + r() * 9); for (let y = 10; y <= PH; y += 15) g.lineTo(347 + r() * 9, y);
  for (let x = 352; x >= 8; x -= 16) g.lineTo(x, part === 2 ? PH - 8 - r() * 9 : PH - r() * 5); for (let y = PH; y >= 10; y -= 15) g.lineTo(4 + r() * 9, y); g.closePath(); g.fill();
  g.save(); g.clip(); g.globalAlpha = 0.09; g.strokeStyle = "#fff"; g.lineWidth = 0.7; for (let i = -PH; i < PW; i += 5) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + (part - 1) * 40, PH); g.stroke(); } g.strokeStyle = "#000"; g.globalAlpha = 0.22; for (let y = 0; y < PH; y += 4) { g.beginPath(); g.moveTo(0, y); g.lineTo(PW, y); g.stroke(); } g.restore();
}
function ink(g, s, shake, r) {
  const j = () => (shake ? (r() - 0.5) * shake : 0), p = s.p; g.strokeStyle = g.fillStyle = INKS[s.c]; g.lineWidth = WID[s.w]; g.lineCap = g.lineJoin = "round";
  if (p.length < 4) { g.beginPath(); g.arc(p[0] + j(), p[1] + j(), WID[s.w] / 2, 0, 7); g.fill(); return; }
  g.beginPath(); g.moveTo(p[0] + j(), p[1] + j()); for (let i = 2; i < p.length - 2; i += 2) { const x = p[i] + j(), y = p[i + 1] + j(); g.quadraticCurveTo(x, y, (x + p[i + 2]) / 2, (y + p[i + 3]) / 2); } g.lineTo(p[p.length - 2], p[p.length - 1]); g.stroke();
}
// 首と腰: 隣の人の絵とつながる目印
function guides(g, part, label) {
  g.save(); g.setLineDash([5, 6]); g.strokeStyle = "rgba(230,223,208,.75)"; g.lineWidth = 2; g.fillStyle = "rgba(230,223,208,.85)"; g.font = '13px Mincho,serif'; g.textAlign = "center";
  const cut = (x0, x1, y, dir, t) => { for (const x of [x0, x1]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + dir * 24); g.stroke(); } if (label) g.fillText(t, 180, y + (dir > 0 ? 16 : -7)); };
  if (part === 0) cut(148, 212, PH, -1, "ここが首"); if (part === 1) { cut(148, 212, 0, 1, "ここが首"); cut(128, 232, PH, -1, "ここが腰"); } if (part === 2) cut(128, 232, 0, 1, "ここが腰"); g.restore();
}

export function tsugihagi({ send, room }) {
  const pad = $("tgPad"), g = pad.getContext("2d"), cv = $("tgView"), v = cv.getContext("2d");
  let todo = [], cur = null, strokes = [], live = null, colour = 0, width = 1, left = 0, timer = 0, raf = 0, over = null, sheets = [], t0 = 0, thud = 0, name = "", shown = false, mode = "off", room4 = 0.94;

  function redraw() { const d = pad.width / PW; g.setTransform(d, 0, 0, d, 0, 0); g.fillStyle = "#07080a"; g.fillRect(0, 0, PW, PH); if (!cur) return; cloth(g, cur.part); for (const s of strokes) ink(g, s); if (live) ink(g, live); guides(g, cur.part, !strokes.length && !live); }
  function size() { const r = pad.getBoundingClientRect(); if (r.width) { const w = Math.round(r.width * Math.min(2, devicePixelRatio || 1)); if (pad.width !== w) { pad.width = w; pad.height = Math.round((w * PH) / PW); redraw(); } } const q = cv.getBoundingClientRect(); if (q.width) { const d = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(q.width * d); cv.height = Math.round(q.height * d); } }
  new ResizeObserver(size).observe(pad); new ResizeObserver(size).observe(cv);
  const at = (e) => { const r = pad.getBoundingClientRect(); return [Math.round(((e.clientX - r.left) / r.width) * PW), Math.round(((e.clientY - r.top) / r.height) * PH)]; };
  pad.onpointerdown = (e) => { if (!cur || live) return; e.preventDefault(); try { pad.setPointerCapture(e.pointerId); } catch {} live = { id: e.pointerId, c: colour, w: width, p: at(e) }; redraw(); };
  pad.onpointermove = (e) => { if (!live || e.pointerId !== live.id || live.p.length > 1600) return; for (const q of e.getCoalescedEvents?.() || [e]) { const [x, y] = at(q), n = live.p.length; if (Math.hypot(x - live.p[n - 2], y - live.p[n - 1]) >= 2.5) live.p.push(x, y); } redraw(); };
  pad.onpointerup = pad.onpointercancel = () => { if (live) { strokes.push({ c: live.c, w: live.w, p: live.p }); live = null; redraw(); tools(); } };
  function tools() {
    $("tgInks").replaceChildren(...INKS.map((c, i) => { const b = el("button", ""); b.type = "button"; b.style.setProperty("--c", c); b.setAttribute("aria-label", INKN[i]); b.setAttribute("aria-pressed", i === colour); b.onclick = () => { colour = i; tools(); }; return b; }));
    $("tgPens").replaceChildren(...WID.map((w, i) => { const b = el("button", ""); b.type = "button"; b.style.setProperty("--w", `${Math.min(26, w + 2)}px`); b.setAttribute("aria-label", ["細い", "ふつう", "太い"][i]); b.setAttribute("aria-pressed", i === width); b.onclick = () => { width = i; tools(); }; return b; }), Object.assign(el("button", "もどす", "undo"), { type: "button", disabled: !strokes.length, onclick: () => { strokes.pop(); redraw(); tools(); } }));
  }
  function next() {
    cur = todo.shift() || null; strokes = []; live = null; clearInterval(timer);
    $("tgDraw").hidden = !cur; $("tgIdle").hidden = !!cur; if (!cur) return;
    $("tgPart").textContent = `${NAMES[cur.part]}を描け`; $("tgClue").textContent = `「${cur.clue}」`; tools(); size(); redraw();
    const end = performance.now() + left * 1000; const step = () => { const s = Math.max(0, Math.ceil((end - performance.now()) / 1000)); $("tgTime").textContent = s; $("tgTime").classList.toggle("hot", s <= 10); if (s <= 5 && s > 0) snd.tick(); if (!s) submit(); }; step(); timer = setInterval(step, 1000);
  }
  function submit() { if (!cur) return; if (live) { strokes.push({ c: live.c, w: live.w, p: live.p }); live = null; } send({ t: "draw", part: cur.part, s: strokes }); snd.land(); next(); }
  $("tgDone").onclick = submit;
  function begin(m) { stop(); mode = "draw"; name = m.name; over = null; shown = false; left = m.sec; todo = m.parts.slice(); $("tgName").textContent = name; $("tgStage").hidden = true; $("tgWork").hidden = false; state(m); next(); snd.hum(true); }
  function state(m) { const ps = room().players; $("tgWho").replaceChildren(...NAMES.map((n, i) => { const d = el("li", `${n} ${ps[m.who[i]]?.name || ""}`, m.done[i] ? "done" : ""); d.append(el("small", m.done[i] ? "描けた" : "思い出し中")); return d; })); }

  // 縫い合わせ → 暗転 → 動き出す
  function finish(m) {
    stop(); over = m; mode = "over"; $("tgWork").hidden = true; $("tgStage").hidden = false; $("tgResult").hidden = true; size(); thud = 0; shown = false; room4 = 0.94;
    sheets = m.parts.map((ss, part) => [0, 1, 2].map((n) => { const c = mk(PW * 2, PH * 2), q = c.getContext("2d"), r = rnd(5 + n * 31 + part); q.scale(2, 2); cloth(q, part); for (const s of ss) ink(q, s, n ? 1.7 : 0, r); return c; }));
    t0 = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
  }
  const ease = (x) => { x = Math.max(0, Math.min(1, x)); return 1 - (1 - x) ** 3; };
  function thread(q, y, p, sway) { const n = 19, to = n * p; q.strokeStyle = "#d9402a"; q.lineWidth = 3; q.lineCap = "round"; for (let i = 0; i < to; i++) { const x = 24 + i * 17.3 + sway; q.beginPath(); q.moveTo(x, y - 9 + (i % 3)); q.lineTo(x + 7, y + 9 - (i % 2) * 2); q.stroke(); } if (p > 0 && p < 1) { const x = 24 + to * 17.3; q.strokeStyle = "#e6dfd0"; q.lineWidth = 2.5; q.beginPath(); q.moveTo(x, y); q.lineTo(x + 34, y - 20); q.stroke(); } }
  function beast(q, t) { // 幅360・高さ660 の座標
    const alive = t > 4.9, a = alive ? t - 4.9 : 0, n = alive ? Math.floor(a * 7) % 3 : 0, tw = alive && Math.sin(a * 1.9) > 0.93 ? 0.09 : 0, br = alive ? Math.sin(a * 2.3) : 0, st = alive ? Math.sin(a * 3.1) : 0;
    const put = (i, dy, f) => { const p = ease((t - 0.5 - i * 0.8) / 0.35); if (p <= 0) return; q.save(); q.translate(180, dy); if (p < 1) { q.translate((i % 2 ? 1 : -1) * 300 * (1 - p), 0); q.rotate((1 - p) * 0.3); } f(); q.drawImage(sheets[i][n], -180, 0, PW, PH); q.restore(); };
    put(2, 440, () => q.transform(1, 0, st * 0.05, 1 + Math.abs(st) * 0.02, 0, 0));
    put(1, 220, () => { q.translate(0, 220); q.rotate(st * 0.018); q.scale(1 + br * 0.018, 1 + br * 0.022); q.translate(0, -220); });
    put(0, 0, () => { q.translate(0, 220 - br * 4.5); q.rotate(Math.sin(a * 1.3) * 0.06 + tw + st * 0.018); q.translate(0, -220); });
    thread(q, 220 - br * 4, Math.max(0, Math.min(1, (t - 2.9) / 0.85)), 0); thread(q, 440, Math.max(0, Math.min(1, (t - 3.5) / 0.85)), 0);
  }
  function loop(now) {
    raf = requestAnimationFrame(loop); const t = (now - t0) / 1000, w = cv.width, h = cv.height; v.setTransform(1, 0, 0, 1, 0, 0); v.fillStyle = "#07080a"; v.fillRect(0, 0, w, h);
    while (thud < 3 && t > 0.8 + thud * 0.8) { thud++; snd.land(); navigator.vibrate?.(25); } if (thud === 3 && t > 4.9) { thud = 4; snd.warn(); navigator.vibrate?.([120, 60, 200]); }
    const f = v.createRadialGradient(w / 2, h * 0.42, 10, w / 2, h * 0.42, h * 0.62), glow = t > 4.9 ? 0.24 + Math.sin(t * 7) * 0.02 : 0.13; f.addColorStop(0, `rgba(230,223,208,${glow})`); f.addColorStop(1, "rgba(230,223,208,0)"); v.fillStyle = f; v.fillRect(0, 0, w, h);
    const goal = shown ? 1 - Math.max(0, $("tgResult").offsetHeight - 58) / Math.max(1, cv.clientHeight) - 0.03 : 0.94; room4 += (goal - room4) * 0.12; const s = Math.min((w * 0.94) / 360, (h * room4) / 660), z = t > 4.9 && t < 5.5 ? 1 + (1 - ease((t - 4.9) / 0.6)) * 0.5 : 1; v.setTransform(s * z, 0, 0, s * z, w / 2 - 180 * s * z, h * 0.03 + (h * room4 - 660 * s) / 2 - 330 * s * (z - 1)); beast(v, t);
    if (t > 4.45 && t < 4.9) { v.setTransform(1, 0, 0, 1, 0, 0); v.fillStyle = "#07080a"; v.fillRect(0, 0, w, h); }
    if (t > 7 && !shown) { shown = true; $("tgBeast").textContent = over.name; const ps = room().players; $("tgSaid").replaceChildren(...over.clues.map((c, i) => { const p = el("li", c); p.style.setProperty("--c", SOUL[i]); p.prepend(el("b", `${ps[over.who[i]]?.name || ""}`)); return p; })); $("tgResult").hidden = false; }
  }
  async function image() { const c = mk(1080, 1350), q = c.getContext("2d"); q.fillStyle = "#07080a"; q.fillRect(0, 0, 1080, 1350); const f = q.createRadialGradient(540, 560, 20, 540, 560, 760); f.addColorStop(0, "rgba(230,223,208,.26)"); f.addColorStop(1, "rgba(230,223,208,0)"); q.fillStyle = f; q.fillRect(0, 0, 1080, 1350); q.save(); const s = 1130 / 660; q.translate(540 - 180 * s, 34); q.scale(s, s); beast(q, 6.1); q.restore(); q.fillStyle = C.A; q.textAlign = "center"; q.font = `${Math.min(76, 980 / over.name.length)}px Zen,"Hiragino Mincho ProN",serif`; q.fillText(over.name, 540, 1264); q.font = '34px Zen,"Hiragino Mincho ProN",serif'; q.globalAlpha = 0.75; q.fillText("ツギハギ", 540, 1322); return { canvas: c, name: "tsugihagi.png" }; }
  function stop() { mode = "off"; cancelAnimationFrame(raf); clearInterval(timer); cur = null; snd.hum(false); }
  return { begin, state, over: finish, stop, image, debug: () => ({ mode, cur, strokes: strokes.length, over, shown }) };
}
