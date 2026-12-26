import { scene, C } from "./art.js";
import * as snd from "./sound.js";

const $ = (id) => document.getElementById(id);
const KANJI = { L: "左", R: "右", J: "跳" }, SEES = { L: "足場", R: "茨", J: "追手" }, ORDER = ["L", "J", "R"], BIT = { L: 1, R: 2, J: 4 };
const TURN = { L: 180, R: 0, J: -90 };
const WHY = { thorn: "茨に刺さった", hand: "手につかまれた", caught: "追手に呑まれた", alive: "生きて、井戸を出た" };
const FR = 1000 / 30, LAG = 70;
const text = (tag, s, cls) => Object.assign(document.createElement(tag), { textContent: s, className: cls || "" });

export function mukuro({ send, room }) {
  const cv = $("view"), g = cv.getContext("2d");
  let roles = [], lv = {}, buf = [], base = null, cam = null, mode = "off", raf = 0, over = null, rp = 0, held = 0, wasG = 1, last = 0, H = 600, warned = 0, countdown = 0, pose = null;

  const size = () => {
    const r = cv.getBoundingClientRect(); if (!r.width) return;
    const d = Math.min(2, devicePixelRatio || 1), w = Math.round(r.width * d), h = Math.round(r.height * d);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    H = (h / w) * 360; g.setTransform(w / 360, 0, 0, w / 360, 0, 0);
  };
  new ResizeObserver(size).observe(cv);

  function press(k, d) {
    if (!roles.includes(k) || !!(held & BIT[k]) === !!d) return;
    held ^= BIT[k];
    $("pads").querySelector(`[data-k=${k}]`)?.classList.toggle("down", !!d);
    if (mode !== "play") return;
    send({ t: "key", k, d: d ? 1 : 0 });
    if (d) navigator.vibrate?.(12);
  }
  const KEYS = { ArrowLeft: "L", ArrowRight: "R", ArrowUp: "J", " ": "J" };
  addEventListener("keydown", (e) => { if (mode === "play" && KEYS[e.key]) { e.preventDefault(); if (!e.repeat) press(KEYS[e.key], 1); } });
  addEventListener("keyup", (e) => KEYS[e.key] && press(KEYS[e.key], 0));
  const release = () => ORDER.forEach((k) => press(k, 0));
  addEventListener("blur", release);

  function pads() {
    const el = $("pads"), mine = ORDER.filter((k) => roles.includes(k)); el.replaceChildren(); el.classList.toggle("many", mine.length > 1);
    for (const k of mine) {
      const b = text("button", KANJI[k]); b.type = "button"; b.dataset.k = k; b.style.setProperty("--c", C[k]);
      b.insertAdjacentHTML("beforeend", `<svg viewBox="-12 -12 24 24" aria-hidden="true"><path transform="rotate(${TURN[k]})" d="M-9 0H7M0-8L8 0L0 8" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`);
      b.onpointerdown = (e) => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch {} press(k, 1); };
      b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => press(k, 0);
      b.oncontextmenu = (e) => e.preventDefault();
      el.append(b);
    }
  }
  const tint = () => (roles.length === 1 ? C[roles[0]] : C.A);

  function begin(m) {
    release(); roles = m.roles; lv = { plats: m.plats, thorns: m.thorns }; buf = []; base = cam = over = pose = null; held = 0; warned = 0; wasG = 1;
    $("result").hidden = $("names").hidden = true; $("pads").hidden = false; pads();
    $("play").style.setProperty("--c", tint());
    $("role").textContent = roles.length === 1 ? `${KANJI[roles[0]]}の魂` : "むくろ"; $("danger").textContent = ""; $("meter").textContent = "0m";
    clearInterval(countdown); $("ready").hidden = true; mode = "play"; snd.hum(true);
    if (m.wait) {
      mode = "ready"; const r = $("ready"), n = text("i", ""); let left = Math.ceil(m.wait);
      if (roles.length === 1) {
        const s = SEES[roles[0]], rest = Object.values(SEES).filter((x) => x !== s);
        r.replaceChildren(text("p", "おまえは"), text("b", `${KANJI[roles[0]]}の魂`), text("p", `見えるのは ${s}だけ。`), text("p", `${rest[0]}と${rest[1]}は、仲間に聞け。`), n);
      } else r.replaceChildren(text("b", "登れ", "s"), text("p", roles.length === 3 ? "練習では、ぜんぶ見える。" : "2人で3つの魂を分けあう。"), n);
      r.hidden = false;
      const step = () => { n.textContent = left > 0 ? left : ""; if (left > 0) snd.tick(); if (left-- <= 0) { clearInterval(countdown); r.hidden = true; if (mode === "ready") mode = "play"; } };
      step(); countdown = setInterval(step, (m.wait * 1000) / Math.ceil(m.wait));
    }
    size(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
  }

  function snap(s) {
    if (mode === "ready") { mode = "play"; $("ready").hidden = true; clearInterval(countdown); }
    const d = performance.now() - s.n * FR;
    if (base === null || d < base || d - base > 350) base = d; else base += (d - base) * 0.02;
    buf.push(s); if (buf.length > 24) buf.shift();
    $("meter").textContent = `${s.m}m`;
  }
  const mix = (a, b, t) => a + (b - a) * t;
  const between = (a, b, t) => ({
    body: { x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), vx: (b.x - a.x) * 30, vy: (b.y - a.y) * 30, f: b.f, g: b.g, k: b.k },
    chaser: b.c === undefined ? undefined : mix(a.c, b.c, t),
    strikes: b.s === undefined ? [] : b.s.map((q) => { const p = a.s.find((o) => o[0] === q[0]); return p ? [q[0], mix(p[1], q[1], t), q[2]] : q; }),
  });

  function loop(now) {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016), time = now / 1000; last = now;
    if (mode === "replay" || mode === "done") return replay(now, dt, time);
    let v;
    if (buf.length) {
      const n = (now - base - LAG) / FR; let i = buf.length - 1; while (i > 0 && buf[i - 1].n > n) i--;
      const b = buf[i], a = buf[Math.max(0, i - 1)], t = b.n === a.n ? 1 : Math.max(0, Math.min(1, (n - a.n) / (b.n - a.n)));
      v = between(a, b, t);
      if (mode === "play") v.body.k = (v.body.k & ~roles.reduce((q, r) => q | BIT[r], 0)) | held;
    } else v = { body: { x: 180, y: 0, vx: 0, vy: 0, f: 1, g: 1, k: held }, chaser: roles.includes("J") ? -300 : undefined, strikes: [] };
    if (v.body.g && !wasG) snd.land(); if (!v.body.g && wasG && v.body.vy > 60) snd.jump(); wasG = v.body.g;
    if (v.chaser !== undefined) {
      const gap = v.body.y - v.chaser; $("danger").textContent = `追手まで ${Math.max(0, Math.round(gap / 40))}m`; snd.heart(1 - gap / 330);
      const w = v.strikes.filter((s) => !s[2]).length; if (w > warned) { snd.warn(); navigator.vibrate?.([40, 40, 40]); } warned = w;
    }
    follow(v.body.y - H * (lv.plats ? 0.4 : lv.thorns ? 0.4 : 0.52), dt);
    pose = v; scene(g, H, { ...v, ...lv, cam, tint: tint() }, time);
  }
  function follow(to, dt) { to = Math.max(-70, to); cam = cam === null ? to : cam + (to - cam) * (1 - Math.exp(-dt * 7)); }

  // 死ぬと、三人の見えていたものが重なる。最後の瞬間はゆっくり
  function finish(m) {
    release(); over = m; mode = "replay"; clearInterval(countdown); $("ready").hidden = true; snd.hum(false); $("danger").textContent = "";
    lv = { plats: m.replay.plats, thorns: m.replay.thorns }; rp = Math.max(0, m.replay.log.length - 125);
    if (m.why === "alive") snd.live(); else { snd.die(); navigator.vibrate?.([200, 60, 300]); }
    $("pads").hidden = true; $("role").textContent = m.why === "alive" ? "生還" : "死んで、見えた"; $("play").style.setProperty("--c", C.A);
    const ps = room().players, who = $("names"); who.replaceChildren();
    for (const k of ORDER) { const d = document.createElement("div"); d.dataset.k = k; d.style.setProperty("--c", C[k]); d.append(text("b", KANJI[k]), ps.find((p) => p.roles.includes(k))?.name || ""); who.append(d); }
    who.hidden = false; size(); cam = null;
  }
  const frame = (i) => { const [x, y, f, gr, k, c, s] = over.replay.log[i]; return { x, y, f, g: gr, k, c, s }; };
  function replay(now, dt, time) {
    const end = over.replay.log.length - 1;
    if (mode === "replay") {
      rp += dt * 30 * (over.why !== "alive" && end - rp < 24 ? 0.32 : 1);
      if (rp >= end) { rp = end; mode = "done"; showResult(); }
    }
    const i = Math.floor(rp), v = between(frame(i), frame(Math.min(end, i + 1)), rp - i);
    if (mode === "done" && over.why !== "alive") v.body.vx = v.body.vy = 0;
    for (const d of $("names").children) d.classList.toggle("down", !!(v.body.k & BIT[d.dataset.k]));
    follow(v.body.y - H * (mode === "done" ? 0.66 : 0.45), dt); v.strikes = v.strikes || [];
    scene(g, H, { ...v, ...lv, cam, tint: C.A }, time); pose = v;
  }
  function showResult() {
    const w = over.why === "alive"; $("names").hidden = true; $("why").textContent = WHY[over.why]; $("score").textContent = `${over.m}m`;
    $("best").textContent = w ? `${over.sec}秒で登りきった` : over.m >= over.best && over.m > 0 ? "この部屋の最高記録" : `この部屋の最高 ${over.best}m`;
    $("result").hidden = false;
  }

  // SNSに出せる1枚絵（名前は入れない）
  async function image() {
    const c = Object.assign(document.createElement("canvas"), { width: 1080, height: 1350 }), q = c.getContext("2d"), h = 450; q.scale(3, 3);
    const v = between(frame(over.replay.log.length - 1), frame(over.replay.log.length - 1), 1); v.body.vx = v.body.vy = 0;
    scene(q, h, { ...v, ...lv, cam: v.body.y - h * 0.5, tint: C.A }, 3.1);
    const f = q.createLinearGradient(0, h - 170, 0, h); f.addColorStop(0, "rgba(7,8,10,0)"); f.addColorStop(0.7, "rgba(7,8,10,.94)"); q.fillStyle = f; q.fillRect(0, h - 170, 360, 170);
    q.fillStyle = C.A; q.textBaseline = "alphabetic"; q.font = '46px Zen,"Hiragino Mincho ProN",serif'; q.fillText("むくろ", 20, 54);
    q.font = '72px Zen,"Hiragino Mincho ProN",serif'; q.fillText(`${over.m}m`, 20, h - 24);
    q.font = '22px Zen,"Hiragino Mincho ProN",serif'; q.textAlign = "right"; q.fillText(WHY[over.why], 340, h - 28);
    return { canvas: c, name: `mukuro-${over.m}m.png` };
  }
  const stop = () => { release(); mode = "off"; cancelAnimationFrame(raf); clearInterval(countdown); snd.hum(false); $("result").hidden = $("names").hidden = $("ready").hidden = true; };
  return { begin, snap, over: finish, stop, image, debug: () => ({ mode, roles, lv, last: buf[buf.length - 1], pose, over }) };
}
